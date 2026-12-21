/* Taqueria Mexico — sample concept. Pickup list is stored on this device only. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page");

  requestAnimationFrame(function () { document.documentElement.classList.add("loaded"); });

  /* ---------- sample menu (dishes and prices set by the restaurant) ---------- */
  var MENU = [
    { id: "tacos", name: "Tacos", items: [
      { id: "t1", n: "Carne asada taco", p: 3.25 },
      { id: "t2", n: "Chicken taco", p: 3.25 },
      { id: "t3", n: "Carnitas taco", p: 3.25 },
      { id: "t4", n: "Al pastor taco", p: 3.25 },
      { id: "t5", n: "Mulita", d: "Two tortillas with melted cheese and meat", p: 5.5 }
    ]},
    { id: "burritos", name: "Burritos", items: [
      { id: "b1", n: "Carne asada burrito", p: 10.5 },
      { id: "b2", n: "Bean & cheese burrito", p: 7.5 },
      { id: "b3", n: "Breakfast burrito", p: 8.5 }
    ]},
    { id: "quesadillas", name: "Quesadillas", items: [
      { id: "q1", n: "Cheese quesadilla", p: 6.5 },
      { id: "q2", n: "Carne asada quesadilla", p: 9.5 }
    ]},
    { id: "drinks", name: "Drinks", items: [
      { id: "d1", n: "Horchata", p: 3.5 },
      { id: "d2", n: "Agua fresca", d: "Ask about today's flavors", p: 3.5 },
      { id: "d3", n: "Canned soda", p: 2.0 }
    ]}
  ];
  var ITEMS = {};
  MENU.forEach(function (c) { c.items.forEach(function (it) { it.cat = c.name; ITEMS[it.id] = it; }); });
  var KEY = "tm-pickup-list-v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  Object.keys(state).forEach(function (k) { if (!ITEMS[k] || !(state[k] > 0)) delete state[k]; });
  var money = function (n) { return "$" + n.toFixed(2); };
  function count() { return Object.keys(state).reduce(function (a, k) { return a + state[k]; }, 0); }
  function total() { return Object.keys(state).reduce(function (a, k) { return a + state[k] * ITEMS[k].p; }, 0); }

  var toastEl = $("#toast"), toastT;
  /* Confirmation replaces the "Copy list" label itself, so no floating toast covers the receipt. */
  var copyBtn = $("#copyList"), copyLabel = copyBtn ? copyBtn.textContent : "", copyT;
  function toast(msg) {
    if (toastEl) toastEl.textContent = msg;
    if (!copyBtn) return;
    copyBtn.textContent = msg === "List copied" ? "Copied \u2713" : msg;
    clearTimeout(copyT); copyT = setTimeout(function () { copyBtn.textContent = copyLabel; }, 1800);
  }

  function setQty(id, q) {
    if (q <= 0) delete state[id]; else state[id] = Math.min(q, 30);
    save(state); renderAll();
  }

  function qtyCtl(id) {
    var q = state[id] || 0, it = ITEMS[id];
    return '<div class="qty' + (q ? " has" : "") + '" data-id="' + id + '">' +
      '<button type="button" class="minus" data-act="-1" aria-label="Remove one ' + it.n + '">&minus;</button>' +
      '<output aria-live="polite" aria-label="' + it.n + ' quantity">' + q + '</output>' +
      '<button type="button" class="add" data-act="1" aria-label="Add one ' + it.n + '">+</button></div>';
  }

  function renderCounts() {
    var c = count();
    $$("[data-count]").forEach(function (el) { el.textContent = c; });
  }

  /* ---------- menu page ---------- */
  var menuBody = $("#menuBody"), chips = $("#chips");
  function renderMenu() {
    if (!menuBody) return;
    if (!menuBody.children.length) {
      chips.innerHTML = MENU.map(function (c, i) {
        return '<button type="button" class="chip" role="tab" data-target="' + c.id + '" aria-selected="' + (i === 0) + '">' + c.name + ' <b>' + c.items.length + '</b></button>';
      }).join("");
      menuBody.innerHTML = MENU.map(function (c) {
        return '<section class="msec" id="' + c.id + '" aria-labelledby="h-' + c.id + '">' +
          '<div class="msec-head"><h2 class="display" id="h-' + c.id + '">' + c.name + '</h2><span class="mono">Sample</span></div>' +
          c.items.map(function (it) {
            return '<div class="mitem"><div class="mitem-name">' + it.n + (it.d ? '<small>' + it.d + '</small>' : '') + '</div>' +
              '<div class="mitem-price">' + money(it.p) + '</div>' + qtyCtl(it.id) + '</div>';
          }).join("") + '</section>';
      }).join("");
    } else {
      $$(".mitem .qty", menuBody).forEach(function (box) {
        var id = box.getAttribute("data-id"), q = state[id] || 0;
        box.classList.toggle("has", q > 0); $("output", box).textContent = q;
      });
    }
  }

  if (chips) {
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      var t = document.getElementById(b.getAttribute("data-target"));
      if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    var secs = function () { return $$(".msec"); };
    var spy = function () {
      var y = window.scrollY + 68 + 64 + 40, cur = secs()[0];
      secs().forEach(function (s) { if (s.offsetTop <= y) cur = s; });
      if (!cur) return;
      $$(".chip", chips).forEach(function (c) {
        var on = c.getAttribute("data-target") === cur.id;
        c.setAttribute("aria-selected", on ? "true" : "false");
        if (on) { var l = c.offsetLeft - 20; if (l < chips.scrollLeft || l + c.offsetWidth > chips.scrollLeft + chips.clientWidth) chips.scrollTo({ left: Math.max(0, l), behavior: reduce ? "auto" : "smooth" }); }
      });
    };
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("load", function () {
      var h = location.hash.replace("#", "");
      var t = h && document.getElementById(h);
      if (t && t.classList.contains("msec")) setTimeout(function () { t.scrollIntoView({ behavior: "auto", block: "start" }); }, 60);
      spy();
    });
  }

  /* ---------- pickup page ---------- */
  var receiptBody = $("#receiptBody");
  function renderReceipt() {
    if (!receiptBody) return;
    var ids = Object.keys(state);
    if (!ids.length) {
      receiptBody.innerHTML = '<div class="rempty"><p>Your pickup list is empty.</p><a class="btn line" href="./menu.html">Browse the sample menu</a></div>';
    } else {
      receiptBody.innerHTML = '<ul class="rlines">' + ids.map(function (id) {
        var it = ITEMS[id];
        return '<li class="rline">' + qtyCtl(id).replace('class="qty', 'class="qty has') + '<span class="rline-name">' + it.n + '</span><span class="rline-price">' + money(it.p * state[id]) + '</span></li>';
      }).join("") + '</ul><div class="rtotal"><span>Sample total<small>' + count() + (count() === 1 ? " item" : " items") + ' &middot; sample prices</small></span><span>' + money(total()) + '</span></div>';
    }
    var clr = $("#clearList"); if (clr) clr.hidden = !ids.length;
  }
  function listText() {
    var lines = ["Pickup list for Taqueria Mexico (sample menu)"];
    Object.keys(state).forEach(function (id) { lines.push(state[id] + " x " + ITEMS[id].n); });
    lines.push("Sample total: " + money(total()) + " (sample prices)");
    return lines.join("\n");
  }
  copyBtn = $("#copyList");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    if (!count()) { toast("Your list is empty"); return; }
    var txt = listText();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast("List copied"); }, function () { toast("Could not copy"); });
    else toast("Copy not supported here");
  });
  var clearBtn = $("#clearList");
  if (clearBtn) clearBtn.addEventListener("click", function () { state = {}; save(state); renderAll(); toast("List cleared"); });

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".qty button"); if (!b) return;
    var box = b.parentNode, id = box.getAttribute("data-id"), act = parseInt(b.getAttribute("data-act"), 10);
    var before = state[id] || 0;
    setQty(id, before + act);
    
    // keep focus sensible when a control disappears
    var again = $('.qty[data-id="' + id + '"] ' + (act > 0 ? ".add" : (state[id] ? ".minus" : ".add")));
    if (again && document.activeElement === document.body) again.focus({ preventScroll: true });
  });

  function renderAll() { renderMenu(); renderReceipt(); renderCounts(); }
  renderAll();

  /* ---------- nav ---------- */
  var nav = $("#nav");
  function onScrollNav() { nav.classList.toggle("solid", window.scrollY > 24 || document.body.classList.contains("menu-open")); }
  var btn = $("#menuBtn"), menu = $("#menu");
  function setMenu(open) {
    if (!btn) return;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("menu-open", open);
    onScrollNav();
  }
  if (btn) {
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); } });
  }

  /* ---------- reveal ---------- */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el) {
      var sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(sibs, 4) * 0.1 + "s";
      io.observe(el);
    });
  } else { rvs.forEach(function (el) { el.classList.add("in"); }); }

  /* ---------- dock ---------- */
  var dock = $(".dock");
  function onDock() {
    if (!dock) return;
    var hero = $(".hero") || $(".phead");
    var y = hero ? hero.offsetTop + hero.offsetHeight * 0.55 : 300;
    dock.classList.toggle("show", window.scrollY > y || !hero);
  }

  /* ---------- tortilla flip ---------- */
  var flip = $("#flip"), tortilla = $("#tortilla"), steps = $$(".flip-steps li");
  if (flip && reduce) document.documentElement.classList.add("no-flip");
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function onFlip() {
    if (!flip || reduce) return;
    var r = flip.getBoundingClientRect();
    var totalS = flip.offsetHeight - window.innerHeight;
    var raw = Math.min(1, Math.max(0, -r.top / totalS));
    // hold the front, turn slowly, hold the back so it can be read
    var t = Math.min(1, Math.max(0, (raw - 0.14) / 0.56));
    var p = ease(t);
    tortilla.style.setProperty("--p", p.toFixed(4));
    var s = raw < 0.3 ? 0 : raw < 0.62 ? 1 : 2;
    steps.forEach(function (li, i) { li.classList.toggle("on", i <= s); });
  }

  var ticking = false;
  function frame() { onScrollNav(); onDock(); onFlip(); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame);
  frame();

  /* ---------- hours: MapQuest listing. Mon–Thu 10–22, Fri–Sun 8–22, Pacific ---------- */
  var HOURS = { 0: [8, 22], 1: [10, 22], 2: [10, 22], 3: [10, 22], 4: [10, 22], 5: [8, 22], 6: [8, 22] };
  function pacificNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: day, h: (parseInt(get("hour"), 10) % 24) + parseInt(get("minute"), 10) / 60 };
    } catch (e) { var d = new Date(); return { day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 }; }
  }
  function fmt(h) { var ap = h >= 12 ? "PM" : "AM"; var x = h % 12 || 12; return x + " " + ap; }
  var now = pacificNow(), today = HOURS[now.day];
  var isOpen = now.h >= today[0] && now.h < today[1];
  var label;
  if (isOpen) label = "Open now · until " + fmt(today[1]);
  else if (now.h < today[0]) label = "Closed · opens " + fmt(today[0]);
  else label = "Closed · opens " + fmt(HOURS[(now.day + 1) % 7][0]) + " tomorrow";
  $$("[data-status]").forEach(function (el) { el.setAttribute("data-open", isOpen ? "1" : "0"); $("span", el).textContent = label; });
  $$("#hours tr").forEach(function (tr) { if (parseInt(tr.getAttribute("data-day"), 10) === now.day) tr.classList.add("today"); });
  $$("[data-today-hours]").forEach(function (el) { el.innerHTML = (today[0] % 12 || 12) + "&ndash;" + (today[1] % 12 || 12); });

  /* ---------- horizontal strip: drag with mouse ---------- */
  $$("[data-hscroll]").forEach(function (track) {
    var down = false, startX = 0, startL = 0;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; startX = e.clientX; startL = track.scrollLeft; track.classList.add("drag"); });
    window.addEventListener("pointermove", function (e) { if (!down) return; track.scrollLeft = startL - (e.clientX - startX); });
    window.addEventListener("pointerup", function () { down = false; track.classList.remove("drag"); });
  });
})();
