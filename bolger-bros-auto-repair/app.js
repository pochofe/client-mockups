/* Bolger Bro's Auto Repair — sample concept */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* nav background */
  var nav = $("#nav");
  function onScrollNav() { if (nav) nav.classList.toggle("solid", window.scrollY > 24); }
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  /* mobile menu */
  var btn = $("#menuBtn"), menu = $("#menu");
  function setMenu(open) {
    if (!btn || !menu) return;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("menu-open", open);
    nav.classList.toggle("menu-solid", open);
  }
  if (btn) {
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); } });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* reveal on scroll */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
    /* masks inside rv parents */
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }
  /* safety: reveal anything still hidden after load (e.g. anchors) */
  window.addEventListener("load", function () {
    setTimeout(function () {
      $$(".rv:not(.in)").forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in"); });
    }, 2500);
  });

  /* open / closed status — Mon–Fri 8am–5pm Pacific, from the shop's current website */
  function laNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { day: days[o.weekday], mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() }; }
  }
  function updateStatus() {
    var t = laNow();
    var weekday = t.day >= 1 && t.day <= 5;
    var open = weekday && t.mins >= 480 && t.mins < 1020;
    var label;
    if (open) label = "Open now · until 5pm";
    else if (weekday && t.mins < 480) label = "Closed · opens 8am";
    else if (t.day >= 1 && t.day <= 4) label = "Closed · opens 8am tomorrow";
    else label = "Closed · opens Monday 8am";
    $$("[data-status]").forEach(function (el) {
      el.classList.toggle("open", open); el.classList.toggle("closed", !open);
      var s = $("span", el); if (s) s.textContent = label;
    });
    $$("#hours [data-day]").forEach(function (row) { row.classList.toggle("today", parseInt(row.getAttribute("data-day"), 10) === t.day); });
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* mobile dock hides over footer */
  var dock = $("#dock"), foot = $(".foot");
  if (dock && foot && "IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { dock.classList.toggle("hide", en[0].isIntersecting); }, { threshold: 0.05 }).observe(foot);
  }

  /* ---------- symptom guide (general information only) ---------- */
  var opts = $("#opts");
  if (!opts) return;
  var PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
  var ICONS = {
    noise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.1 1 1.8l.1.3h4.8l.1-.3c.1-.7.4-1.3 1-1.8A6 6 0 0 0 12 3z"/></svg>',
    feel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4v5.5M4.6 15l5-2.2M19.4 15l-5-2.2"/></svg>'
  };
  var DATA = {
    noise: [
      { id: "brake-squeal", t: "Squeal or squeak when braking", h: "A squeal when braking",
        p: "A high-pitched squeal when you press the brake pedal is a common reason drivers call a repair shop. Brakes are safety equipment, so a new or persistent noise is worth having checked rather than ignored.",
        note: ["When it happens: light braking, hard stops, only when cold or wet", "Where it seems to come from: front or rear, left or right", "Whether the pedal feels different than usual"],
        flag: "If braking feels weaker, the pedal sinks, or you hear grinding, have the car checked promptly." },
      { id: "brake-grind", t: "Grinding when braking", h: "A grinding sound when braking",
        p: "Grinding while braking is generally treated as more urgent than a light squeak. It can mean parts are worn past their normal range, which is something only an inspection can confirm.",
        note: ["Whether the noise started suddenly or built up over time", "Any change in stopping distance", "Any vibration through the pedal"],
        flag: "Consider limiting driving and calling the shop to describe what you hear." },
      { id: "knock", t: "Knocking or ticking from the engine", h: "Knocking or ticking from the engine",
        p: "Engine noises vary a lot: some change with engine speed, some with temperature, and some come and go. Describing the rhythm and when it happens helps a technician decide what to inspect.",
        note: ["Does it change as you accelerate?", "Is it louder when the engine is cold?", "Check whether the oil or temperature warning light is on"],
        flag: "If the oil pressure light is on, it is generally advised to stop safely and turn off the engine." },
      { id: "rumble", t: "Rumble or roar from underneath", h: "A rumble or roar from underneath",
        p: "A low rumble or roar that gets louder with speed can come from several areas underneath the car, including the exhaust. A shop can inspect it on a lift.",
        note: ["Does it get louder as you speed up?", "Any smell of exhaust inside the cabin?", "Any rattling over bumps?"],
        flag: "If you smell exhaust inside the car, ventilate and have it checked soon." },
      { id: "click-turn", t: "Clicking when turning", h: "Clicking when turning",
        p: "A rhythmic clicking while turning is a sound some drivers notice in parking lots or tight turns. Only an inspection can tell what is causing it.",
        note: ["Does it happen turning left, right, or both?", "Is it louder at low speed?", "Any vibration while turning?"],
        flag: "" },
      { id: "squeal-start", t: "Squeal on startup or acceleration", h: "A squeal on startup or acceleration",
        p: "A squeal from under the hood, especially on a cold start or when the air conditioning turns on, is a common complaint. Belts and related parts are among the things a technician may look at.",
        note: ["Is it worse on cold mornings or in damp weather?", "Does it happen when the A/C is on?", "Does it fade after a few seconds?"],
        flag: "" }
    ],
    light: [
      { id: "check-engine", t: "Check engine light", h: "The check engine light",
        p: "The check engine light is a general signal from the car's computer. It can relate to many different systems, so the light alone does not say what is wrong. A diagnostic scan is how a shop reads what the computer recorded.",
        note: ["Is the light steady or flashing?", "Any change in how the car drives, sounds or smells?", "When did it first come on?"],
        flag: "A flashing check engine light is generally treated as more serious than a steady one." },
      { id: "oil", t: "Oil pressure light", h: "The oil pressure light",
        p: "The oil pressure warning light (often shaped like an oil can) is different from a low-oil reminder. It is generally treated as urgent because the engine depends on oil pressure.",
        note: ["Did it come on while driving or at idle?", "Any new engine noise?", "When was the oil last changed?"],
        flag: "General guidance is to pull over safely when it is safe to do so, turn off the engine, and call for advice." },
      { id: "battery", t: "Battery / charging light", h: "The battery or charging light",
        p: "A battery-shaped warning light while driving generally relates to the charging system rather than only the battery itself. The car may keep running for a while on battery power alone.",
        note: ["Did the lights dim or accessories act strangely?", "Any trouble starting recently?", "Any burning smell?"],
        flag: "Plan to have it checked soon, since the car can stall once the battery runs down." },
      { id: "overheat", t: "Temperature warning or gauge high", h: "A temperature warning",
        p: "A temperature warning light or a gauge reading high means the engine may be running hotter than normal. Continuing to drive an overheating engine can lead to more damage.",
        note: ["Any steam or sweet smell from under the hood?", "Is the heater blowing cold air?", "Any visible fluid under the car?"],
        flag: "General guidance is to stop safely, turn off the engine and let it cool. Never open a hot radiator cap." },
      { id: "brake-light", t: "Brake warning light", h: "The brake warning light",
        p: "A brake warning light can relate to the parking brake, brake fluid level or other parts of the brake system. Because brakes are safety equipment, it is worth having checked.",
        note: ["Is the parking brake fully released?", "Does the pedal feel soft or sink?", "Any warning message on the dash?"],
        flag: "If the pedal feels soft or braking is weaker, avoid driving and call the shop." },
      { id: "tpms", t: "Tire pressure light", h: "The tire pressure light",
        p: "The tire pressure light usually means one or more tires are low, though cold weather can also trigger it. Checking pressures with a gauge is a simple first step.",
        note: ["Does the light stay on or flash?", "Any tire that looks visibly low?", "Any recent temperature drop?"],
        flag: "If a tire is flat or losing air quickly, avoid driving on it." }
    ],
    feel: [
      { id: "vibration", t: "Vibration while driving", h: "Vibration while driving",
        p: "Vibration can be felt in the steering wheel, the seat or the brake pedal, and it often depends on speed or on braking. Where and when you feel it is useful information for the shop.",
        note: ["Is it in the wheel, seat or pedal?", "Does it start at a certain speed?", "Does it happen only when braking?"],
        flag: "" },
      { id: "pulling", t: "Pulls to one side", h: "Pulling to one side",
        p: "A car that drifts or pulls to one side on a straight, level road can be related to tires, alignment or brakes, among other things. An inspection is needed to tell.",
        note: ["Does it pull when braking, or all the time?", "Any recent pothole or curb hit?", "Are the tires wearing unevenly?"],
        flag: "" },
      { id: "soft-pedal", t: "Soft or spongy brake pedal", h: "A soft brake pedal",
        p: "A brake pedal that feels soft, spongy or sinks toward the floor is generally treated as a safety concern.",
        note: ["Does the pedal sink slowly while held?", "Is the brake warning light on?", "Any fluid under the car?"],
        flag: "Avoid driving and call the shop for advice." },
      { id: "ac-warm", t: "A/C blowing warm", h: "Air conditioning blowing warm",
        p: "Air conditioning that blows warm or weak can have several causes. A shop can test the system and check for leaks.",
        note: ["Is it warm all the time or only at idle?", "Any unusual smell or noise when the A/C is on?", "How long has it been since it blew cold?"],
        flag: "" },
      { id: "slow-start", t: "Slow or hard starting", h: "Slow or hard starting",
        p: "A slow crank, a clicking sound, or an engine that turns over but does not start are different symptoms, and describing which one you hear helps.",
        note: ["Does it crank slowly, click, or crank normally without starting?", "Are the dash lights dim?", "Is it worse in cold weather?"],
        flag: "" },
      { id: "smell", t: "Unusual smell", h: "An unusual smell",
        p: "Smells can be a clue: sweet, burning, fuel-like or exhaust smells each point a technician toward different areas to inspect.",
        note: ["Sweet, burning, fuel-like or exhaust?", "Inside the cabin or outside the car?", "Any smoke or warning lights?"],
        flag: "If you smell fuel or see smoke, stop safely and turn off the engine." }
    ]
  };

  var tabs = $$(".tab");
  var body = $("#ticketBody");
  var count = $("#optCount");
  var current = null;
  var cat = "noise";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function renderOpts() {
    opts.innerHTML = DATA[cat].map(function (s) {
      return '<button class="opt" type="button" data-id="' + s.id + '" aria-pressed="' + (current === s.id ? "true" : "false") + '"><span class="ic">' + ICONS[cat] + '</span><span>' + esc(s.t) + '</span><span class="arr" aria-hidden="true">&rarr;</span></button>';
    }).join("");
    if (count) count.textContent = DATA[cat].length + " to choose from";
    $$(".opt", opts).forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-id"), true); });
    });
  }

  function findSymptom(id) {
    for (var k in DATA) { for (var i = 0; i < DATA[k].length; i++) { if (DATA[k][i].id === id) return { cat: k, s: DATA[k][i] }; } }
    return null;
  }

  function renderTicket(s) {
    var html;
    if (!s) {
      html = '<h2>Pick a symptom<br><em>to start.</em></h2><p class="empty">Your note will appear here with general information, details worth mentioning on the phone, and a button to call the shop.</p>';
    } else {
      html = '<h2>' + esc(s.h) + '</h2><p class="body">' + esc(s.p) + '</p>' +
        '<h3>Helpful to mention when you call</h3><ul>' + s.note.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + '</ul>' +
        (s.flag ? '<p class="flag"><b>Good to know:</b> ' + esc(s.flag) + '</p>' : '') +
        '<div class="ticket-cta"><a class="btn primary" href="tel:+19093501114">' + PHONE + 'Call (909) 350-1114</a><a class="btn light" href="./services.html">See services</a></div>';
    }
    html += '<p class="disc src">General information only, not a diagnosis. Symptoms can have many causes; only an inspection can determine the cause. In an emergency, call 911.</p>';
    body.innerHTML = html;
    if (!reduce) { body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap"); }
  }

  function setCat(c, keepSelection) {
    cat = c;
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-cat") === c;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on) opts.setAttribute("aria-labelledby", t.id);
    });
    renderOpts();
  }

  function select(id, scroll) {
    var f = findSymptom(id);
    if (!f) return;
    current = id;
    if (f.cat !== cat) setCat(f.cat);
    $$(".opt", opts).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
    renderTicket(f.s);
    try { history.replaceState(null, "", "?s=" + encodeURIComponent(id)); } catch (e) {}
    if (scroll && window.innerWidth < 760) {
      var tk = $("#ticket");
      var top = tk.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    }
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { setCat(t.getAttribute("data-cat")); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var n = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
        tabs[n].focus(); setCat(tabs[n].getAttribute("data-cat"));
      }
    });
  });

  var q = new URLSearchParams(location.search).get("s");
  var init = q ? findSymptom(q) : null;
  setCat(init ? init.cat : "noise");
  if (init) { current = init.s.id; renderOpts(); renderTicket(init.s); } else { renderTicket(null); }
})();
