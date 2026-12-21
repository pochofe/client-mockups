/* JL Auto Body & Repair — sample concept */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var nav = $("#nav");
  var btn = $("#menuBtn"), menu = $("#menu");
  function onScrollNav() { nav.classList.toggle("solid", window.scrollY > 16 || document.body.classList.contains("menu-open")); }
  function setMenu(open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.classList.toggle("menu-open", open);
    onScrollNav();
  }
  btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); } });

  /* reveal */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    rvs.forEach(function (el) {
      var sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(sibs, 4) * 0.1 + "s";
      io.observe(el);
    });
    /* safety: anything still hidden after load gets shown when near viewport via scroll check */
  } else { rvs.forEach(function (el) { el.classList.add("in"); }); }

  /* dock */
  var dock = $(".dock");
  function onDock() {
    if (!dock) return;
    var hero = $(".hero") || $(".phead");
    var y = hero ? hero.offsetTop + hero.offsetHeight * 0.55 : 300;
    dock.classList.toggle("show", window.scrollY > y);
  }
  var ticking = false;
  function frame() { onScrollNav(); onDock(); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame);
  frame();

  /* hours (Yahoo Local): Mon–Fri 8–17, Sat 8–12, Sun closed. Pacific time */
  var HOURS = { 0: null, 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 12] };
  function pacificNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day: day, h: (parseInt(get("hour"), 10) % 24) + parseInt(get("minute"), 10) / 60 };
    } catch (e) { var d = new Date(); return { day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 }; }
  }
  function fmt(h) { var ap = h >= 12 ? "PM" : "AM"; var x = h % 12 || 12; return x + " " + ap; }
  var now = pacificNow();
  var today = HOURS[now.day];
  var isOpen = !!today && now.h >= today[0] && now.h < today[1];
  var label;
  if (isOpen) label = "Open now · until " + fmt(today[1]);
  else if (today && now.h < today[0]) label = "Closed · opens " + fmt(today[0]);
  else {
    var d = now.day, n = 0;
    do { d = (d + 1) % 7; n++; } while (!HOURS[d] && n < 7);
    label = "Closed · opens " + fmt(HOURS[d][0]) + (n === 1 ? " tomorrow" : " " + ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]);
  }
  $$("[data-status]").forEach(function (el) { el.setAttribute("data-open", isOpen ? "1" : "0"); $("span", el).textContent = label; });
  var th = $("[data-today-hours]");
  if (th) th.textContent = today ? fmt(today[0]) + " – " + fmt(today[1]) : "Closed";
  var st = $("[data-status-text]");
  if (st) st.textContent = label;
  $$("#hours tr").forEach(function (tr) { if (parseInt(tr.getAttribute("data-day"), 10) === now.day) tr.classList.add("today"); });

  /* before/after slider */
  $$(".ba").forEach(function (ba) {
    var range = $("input[type=range]", ba);
    function set(v) { v = Math.max(0, Math.min(100, v)); ba.style.setProperty("--x", v + "%"); if (parseFloat(range.value) !== v) range.value = v; }
    range.addEventListener("input", function () { set(parseFloat(range.value)); });
    var dragging = false;
    function fromEvent(e) { var r = ba.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); }
    ba.addEventListener("pointerdown", function (e) { dragging = true; fromEvent(e); });
    window.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    window.addEventListener("pointerup", function () { dragging = false; });
    window.addEventListener("pointercancel", function () { dragging = false; });
    /* gentle intro sweep, once, when scrolled into view */
    if (!reduce && "IntersectionObserver" in window) {
      var done = false;
      var bio = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting || done) return;
        done = true; bio.disconnect();
        var t0 = performance.now(), dur = 2600, stopped = false;
        ba.addEventListener("pointerdown", function () { stopped = true; }, { once: true });
        range.addEventListener("keydown", function () { stopped = true; }, { once: true });
        (function step(t) {
          if (stopped) return;
          var k = Math.min(1, (t - t0) / dur);
          var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          var v = 50 + Math.sin(e * Math.PI * 2) * 22 * (1 - e * 0.0) * (k < 1 ? 1 : 0);
          set(v);
          if (k < 1) requestAnimationFrame(step); else set(50);
        })(t0);
      }, { threshold: 0.5 });
      bio.observe(ba);
    }
    set(50);
  });

  /* damage inspector / quote builder */
  var ticket = $("#ticket");
  if (ticket) {
    var zones = $$(".zone");
    var picked = $("#picked");
    var preview = $("#msgPreview");
    var sms = $("#smsBtn");
    var order = [];
    function toggle(z) {
      var on = z.getAttribute("aria-pressed") !== "true";
      z.setAttribute("aria-pressed", on ? "true" : "false");
      var k = z.getAttribute("data-zone");
      if (on) order.push(k); else order = order.filter(function (x) { return x !== k; });
      render();
    }
    zones.forEach(function (z) {
      z.addEventListener("click", function () { toggle(z); });
      z.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(z); } });
    });
    function zoneByKey(k) { return zones.filter(function (z) { return z.getAttribute("data-zone") === k; })[0]; }
    function names() { return order.map(function (k) { return zoneByKey(k).getAttribute("data-name"); }); }
    function message() {
      var type = ($('input[name="dtype"]:checked', ticket) || {}).value || "";
      var year = ticket.elements.year.value.trim(), model = ticket.elements.model.value.trim();
      var notes = ticket.elements.notes.value.trim();
      var veh = [year, model].filter(Boolean).join(" ");
      var lines = ["Hi JL Auto Body & Repair, I'd like a quote."];
      lines.push("Damage: " + (names().length ? names().join(", ") : "(areas not marked yet)"));
      if (type) lines.push("Type: " + type);
      if (veh) lines.push("Vehicle: " + veh);
      if (notes) lines.push("Notes: " + notes);
      return lines.join("\n");
    }
    function render() {
      picked.innerHTML = "";
      if (!order.length) { var p = document.createElement("p"); p.className = "empty-note"; p.textContent = "Tap the car to mark where the damage is."; picked.appendChild(p); }
      order.forEach(function (k) {
        var lab = document.createElement("label"); lab.className = "chip rm";
        var inp = document.createElement("input"); inp.type = "checkbox"; inp.checked = true; inp.setAttribute("aria-label", "Remove " + zoneByKey(k).getAttribute("data-name"));
        var sp = document.createElement("span"); sp.textContent = zoneByKey(k).getAttribute("data-name");
        inp.addEventListener("change", function () { toggle(zoneByKey(k)); });
        lab.appendChild(inp); lab.appendChild(sp); picked.appendChild(lab);
      });
      var msg = message();
      preview.textContent = msg;
      var isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      sms.href = "sms:+19093207547" + (isiOS ? "&" : "?") + "body=" + encodeURIComponent(msg);
    }
    ticket.addEventListener("input", render);
    ticket.addEventListener("change", render);
    ticket.addEventListener("submit", function (e) { e.preventDefault(); });
    render();

    var toast = $("#toast"), tt;
    function showToast(t) { toast.textContent = t; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 2200); }
    $("#copyBtn").addEventListener("click", function () {
      var msg = message();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(function () { showToast("Message copied"); }, function () { fallback(msg); });
      else fallback(msg);
    });
    function fallback(msg) {
      var ta = document.createElement("textarea"); ta.value = msg; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); showToast("Message copied"); } catch (e) { showToast("Copy not available"); }
      document.body.removeChild(ta);
    }
    var share = $("#shareBtn");
    if (navigator.share) {
      share.hidden = false;
      share.addEventListener("click", function () { navigator.share({ text: message() }).catch(function () {}); });
    }
  }

  /* gallery filters */
  var filters = $$(".filters button");
  if (filters.length) {
    var items = $$("#gal .g");
    filters.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-f");
        filters.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (g) { g.classList.toggle("hide", f !== "all" && g.getAttribute("data-cat") !== f); g.classList.add("in"); });
      });
    });
  }
})();
