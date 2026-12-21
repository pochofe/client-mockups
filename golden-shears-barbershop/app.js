/* Golden Shears Barbershop — sample concept */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) document.documentElement.classList.add("fine");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* nav background */
  var nav = $("#nav");
  function onScrollNav() { nav.classList.toggle("solid", window.scrollY > 24 || document.body.classList.contains("menu-open")); }
  onScrollNav();

  /* mobile menu */
  var btn = $("#menuBtn"), menu = $("#menu");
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

  /* reveal on scroll */
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el, i) {
      var sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(sibs, 4) * 0.12 + "s";
      io.observe(el);
    });
  } else { rvs.forEach(function (el) { el.classList.add("in"); }); }

  /* mobile dock appears after the hero */
  var dock = $(".dock");
  function onDock() {
    if (!dock) return;
    var hero = $(".hero") || $(".phead");
    var y = hero ? hero.offsetTop + hero.offsetHeight * 0.6 : 300;
    dock.classList.toggle("show", window.scrollY > y || !hero || hero.classList.contains("phead"));
  }

  /* scroll-driven blade cut */
  var cut = $("#cut"), pct = $("#cutPct"), passes = $$(".passes li");
  // seam fades away as the frame finishes opening, so it never strikes through the revealed text
  function seamFade(p) {
    var f = Math.min(1, Math.max(0, (0.86 - p) / 0.30));
    return f * f * (3 - 2 * f);
  }
  function onCut() {
    if (!cut || reduce) return;
    var r = cut.getBoundingClientRect();
    var total = cut.offsetHeight - window.innerHeight;
    var raw = Math.min(1, Math.max(0, -r.top / total));
    // ease: hold closed briefly, open smoothly, hold open at the end so it can be read
    var t = Math.min(1, Math.max(0, (raw - 0.12) / 0.66));
    var p = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    cut.style.setProperty("--p", p.toFixed(4));
    cut.style.setProperty("--bladeo", (raw > 0.02 ? Math.min(1, p * 4 + 0.2) * seamFade(p) : 0).toFixed(3));
    if (pct) pct.textContent = String(Math.round(p * 100)).padStart(2, "0");
    passes.forEach(function (li, i) { li.classList.toggle("on", p >= (i + 0.5) / passes.length); });
  }

  /* hero blade follows scroll slightly (parallax on the image) */
  var heroImg = $(".hero-media img");
  function onHero() {
    if (!heroImg || reduce) return;
    var y = Math.min(window.scrollY, window.innerHeight);
    heroImg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0) scale(1)";
  }

  var ticking = false;
  function frame() { onScrollNav(); onDock(); onCut(); onHero(); ticking = false; }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", frame);
  frame();

  /* open / closed status from listed hours (Yahoo Local): Mon–Sat 10–19, Sun 10–16, Fontana = Pacific */
  var HOURS = { 0: [10, 16], 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [10, 19] };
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
  var isOpen = now.h >= today[0] && now.h < today[1];
  var label;
  if (isOpen) label = "Open now · until " + fmt(today[1]);
  else if (now.h < today[0]) label = "Closed · opens " + fmt(today[0]);
  else label = "Closed · opens " + fmt(HOURS[(now.day + 1) % 7][0]) + " tomorrow";
  $$("[data-status]").forEach(function (el) { el.setAttribute("data-open", isOpen ? "1" : "0"); $("span", el).textContent = label; });
  $$("#hours tr").forEach(function (tr) { if (parseInt(tr.getAttribute("data-day"), 10) === now.day) tr.classList.add("today"); });

  /* magnetic buttons + cursor ring (desktop pointers only) */
  if (fine && !reduce) {
    $$("[data-magnet]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transition = "transform .3s cubic-bezier(.22,.61,.21,1)";
        el.style.transform = "translate(" + (x * 0.18).toFixed(1) + "px," + (y * 0.28).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transition = "transform .8s cubic-bezier(.22,.61,.21,1)"; el.style.transform = ""; });
    });
    var cur = $("#cursor"), cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; cur.classList.add("on");
      var t = e.target.closest && e.target.closest("a,button,summary,label,.lcard");
      cur.classList.toggle("hov", !!t);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    (function loop() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      requestAnimationFrame(loop);
    })();
  }

  /* lookbook cards: tilt + sheen (desktop pointers only) */
  if (fine && !reduce) {
    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - py) * 6).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 8).toFixed(2) + "deg)";
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* horizontal galleries: drag to scroll with mouse */
  $$("[data-hscroll]").forEach(function (track) {
    var down = false, startX = 0, startL = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startL = track.scrollLeft; track.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = startL - dx;
    });
    window.addEventListener("pointerup", function () { if (down) { down = false; track.classList.remove("drag"); } });
    track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener("keydown", function (e) {
      var card = track.querySelector(".lcard");
      var step = card ? card.getBoundingClientRect().width + 20 : 300;
      if (e.key === "ArrowRight") { track.scrollBy({ left: step, behavior: reduce ? "auto" : "smooth" }); e.preventDefault(); }
      if (e.key === "ArrowLeft") { track.scrollBy({ left: -step, behavior: reduce ? "auto" : "smooth" }); e.preventDefault(); }
    });
  });

  /* lookbook progress + arrows */
  var lt = $("#lookTrack");
  if (lt) {
    var idx = $("#lookIdx"), prog = $("#lookProg"), cards = $$(".lcard", lt);
    function upd() {
      var max = lt.scrollWidth - lt.clientWidth;
      var p = max > 0 ? lt.scrollLeft / max : 0;
      var card = cards[0].getBoundingClientRect().width + 20;
      var i = Math.min(cards.length, Math.round(lt.scrollLeft / card) + 1);
      idx.textContent = String(i).padStart(2, "0");
      prog.style.transform = "scaleX(" + (0.14 + p * 0.86).toFixed(3) + ")";
    }
    lt.addEventListener("scroll", upd, { passive: true });
    function go(dir) {
      var card = cards[0].getBoundingClientRect().width + (window.innerWidth >= 980 ? 24 : 16);
      lt.scrollBy({ left: dir * card, behavior: reduce ? "auto" : "smooth" });
    }
    $("#lookPrev").addEventListener("click", function () { go(-1); });
    $("#lookNext").addEventListener("click", function () { go(1); });
    upd();
  }

  /* service builder (sample) */
  var opts = $$('input[name="svc"]');
  if (opts.length) {
    var people = 1, out = $("#people");
    var list = $("#tkList"), timeEl = $("#tkTime"), priceEl = $("#tkPrice"), bar = $("#tkBar"), copyBtn = $("#tkCopy");
    var shownTime = 0, shownPrice = 0, anim;
    function animateNumbers(t, p) {
      if (reduce) { timeEl.textContent = t + " min"; priceEl.textContent = "$" + p; shownTime = t; shownPrice = p; return; }
      cancelAnimationFrame(anim);
      var st = shownTime, sp = shownPrice, t0 = performance.now(), dur = 700;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        timeEl.textContent = Math.round(st + (t - st) * e) + " min";
        priceEl.textContent = "$" + Math.round(sp + (p - sp) * e);
        if (k < 1) anim = requestAnimationFrame(step); else { shownTime = t; shownPrice = p; }
      })(t0);
    }
    function picked() { return opts.filter(function (o) { return o.checked; }); }
    function update() {
      var sel = picked();
      var mins = sel.reduce(function (a, o) { return a + parseInt(o.getAttribute("data-min"), 10); }, 0) * people;
      var price = sel.reduce(function (a, o) { return a + parseInt(o.getAttribute("data-price"), 10); }, 0) * people;
      list.innerHTML = "";
      if (!sel.length) { var li = document.createElement("li"); li.className = "empty"; li.textContent = "Select a service to begin."; list.appendChild(li); }
      sel.forEach(function (o) {
        var li = document.createElement("li");
        var a = document.createElement("span"), b = document.createElement("span");
        a.textContent = o.value + (people > 1 ? " × " + people : "");
        b.textContent = o.getAttribute("data-min") * people + " min · $" + o.getAttribute("data-price") * people;
        li.appendChild(a); li.appendChild(b); list.appendChild(li);
      });
      animateNumbers(mins, price);
      bar.style.transform = "scaleX(" + Math.min(1, mins / 180).toFixed(3) + ")";
    }
    opts.forEach(function (o) { o.addEventListener("change", update); });
    $("#minus").addEventListener("click", function () { people = Math.max(1, people - 1); out.textContent = people; update(); });
    $("#plus").addEventListener("click", function () { people = Math.min(6, people + 1); out.textContent = people; update(); });
    function summaryText() {
      var sel = picked();
      if (!sel.length) return "Golden Shears Barbershop — no services selected yet.";
      var mins = sel.reduce(function (a, o) { return a + parseInt(o.getAttribute("data-min"), 10); }, 0) * people;
      return "Golden Shears Barbershop visit (sample): " + sel.map(function (o) { return o.value; }).join(", ") + " · " + people + " person(s) · about " + mins + " min (sample estimate). Call (909) 367-9832.";
    }
    copyBtn.addEventListener("click", function () {
      var txt = summaryText();
      var done = function () { copyBtn.textContent = "Copied"; setTimeout(function () { copyBtn.textContent = "Copy my list"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done); else done();
    });
    update();
  }
})();
