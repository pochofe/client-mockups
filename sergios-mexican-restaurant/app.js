(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var panel = document.getElementById('navPanel');
  function setNav(open){
    body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if(open){ panel.hidden = false; requestAnimationFrame(function(){ panel.classList.add('show'); }); }
    else { setTimeout(function(){ if(!body.classList.contains('nav-open')) panel.hidden = true; }, reduce ? 0 : 600); }
  }
  if(toggle && panel){
    toggle.addEventListener('click', function(){ setNav(!body.classList.contains('nav-open')); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && body.classList.contains('nav-open')) setNav(false); });
    window.addEventListener('resize', function(){ if(window.innerWidth >= 900 && body.classList.contains('nav-open')) setNav(false); });
  }

  /* ---------- reveal on scroll ---------- */
  var rvs = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function(el){ io.observe(el); });
  } else {
    rvs.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- Fontana local time ---------- */
  function laNow(){
    try{
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hour12: false, weekday: 'short' }).formatToParts(new Date());
      var o = {}; parts.forEach(function(p){ o[p.type] = p.value; });
      var h = parseInt(o.hour, 10) % 24;
      var days = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 };
      return { minutes: h * 60 + parseInt(o.minute, 10), day: days[o.weekday] };
    }catch(e){ var d = new Date(); return { minutes: d.getHours()*60 + d.getMinutes(), day: d.getDay() }; }
  }
  var now = laNow();
  var OPEN = 7*60, CLOSE = 21*60;
  var isOpen = now.minutes >= OPEN && now.minutes < CLOSE;

  document.querySelectorAll('#status, #status2').forEach(function(st){
    st.hidden = false;
    st.classList.toggle('closed', !isOpen);
    st.querySelector('span').textContent = isOpen ? 'Open now \u00b7 until 9:00 PM' : 'Closed now \u00b7 opens 7:00 AM';
  });
  var hours = document.getElementById('hours');
  if(hours){
    var row = hours.querySelector('tr[data-day="' + now.day + '"]');
    if(row){ row.classList.add('today'); var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = 'Today'; row.querySelector('th').appendChild(tag); }
  }

  /* ---------- time-of-day hero ---------- */
  var hero = document.getElementById('hero');
  if(hero){
    var lines = {
      breakfast: 'Morning light, breakfast on the table.',
      lunch: 'Midday sun, tacos and burritos.',
      dinner: 'Evening glow, soups and house specialties.'
    };
    var sunPos = { breakfast: 0.12, lunch: 0.5, dinner: 0.88 };
    var dot = document.getElementById('sunDot'), halo = document.getElementById('sunHalo');
    var todLine = document.getElementById('todLine');
    var buttons = hero.querySelectorAll('.dial-labels button');
    var shots = hero.querySelectorAll('.frame .shot');
    var current = null, userPicked = false, timer = null;

    function arcPoint(t){
      // point on arc M20 84 A190 190 0 0 1 380 84 (circle centered 200,84 r180) from angle 180deg to 0deg
      var a = Math.PI - t * Math.PI;
      return { x: 200 + 180 * Math.cos(a), y: 84 - 180 * Math.sin(a) };
    }
    function setTod(tod){
      if(tod === current) return;
      current = tod;
      body.setAttribute('data-tod', tod);
      shots.forEach(function(s){ s.classList.toggle('on', s.getAttribute('data-tod') === tod); });
      buttons.forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-tod') === tod ? 'true' : 'false'); });
      var p = arcPoint(sunPos[tod]);
      [dot, halo].forEach(function(c){
        c.style.transition = reduce ? 'none' : 'cx 2.2s cubic-bezier(.22,.61,.36,1), cy 2.2s cubic-bezier(.22,.61,.36,1), fill 1.6s';
        c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1));
      });
      hero.style.setProperty('--sun-x', (10 + sunPos[tod] * 80) + '%');
      hero.style.setProperty('--sun-y', (tod === 'lunch' ? '-18%' : '8%'));
      if(todLine){
        if(reduce){ todLine.textContent = lines[tod]; }
        else { todLine.style.opacity = 0; setTimeout(function(){ todLine.textContent = lines[tod]; todLine.style.opacity = 1; }, 450); }
      }
    }
    function autoTod(){
      var m = laNow().minutes;
      if(m >= OPEN && m < 11*60) return 'breakfast';
      if(m >= 11*60 && m < 16*60) return 'lunch';
      if(m >= 16*60 && m < CLOSE) return 'dinner';
      return m < OPEN ? 'breakfast' : 'dinner';
    }
    // start from breakfast, then settle on the current time of day (slow, readable)
    body.setAttribute('data-tod', 'breakfast');
    var start = autoTod();
    if(start === 'breakfast'){ current = null; setTod('breakfast'); }
    else { current = 'breakfast'; setTimeout(function(){ if(!userPicked) setTod(start); }, reduce ? 0 : 900); }

    buttons.forEach(function(b){
      b.addEventListener('click', function(){ userPicked = true; stopCycle(); setTod(b.getAttribute('data-tod')); });
    });

    // gentle cycle until the visitor interacts
    var order = ['breakfast', 'lunch', 'dinner'];
    function cycle(){
      if(userPicked) return;
      var i = order.indexOf(current);
      setTod(order[(i + 1) % 3]);
    }
    function stopCycle(){ if(timer){ clearInterval(timer); timer = null; } }
    if(!reduce){
      timer = setInterval(cycle, 7000);
      ['wheel','touchstart','keydown'].forEach(function(ev){ window.addEventListener(ev, function(){ userPicked = true; stopCycle(); }, { passive: true, once: true }); });
      document.addEventListener('visibilitychange', function(){ if(document.hidden) stopCycle(); });
    }
  }

  /* ---------- menu: sticky tabs + search ---------- */
  var tabs = document.getElementById('tabs');
  if(tabs){
    var tools = document.getElementById('menuTools');
    var tabLinks = Array.prototype.slice.call(tabs.querySelectorAll('a'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('.mcat'));
    var input = document.getElementById('q');
    var count = document.getElementById('qCount');
    var noRes = document.getElementById('noResults');
    var items = Array.prototype.slice.call(document.querySelectorAll('.mitem'));
    var total = items.length;

    function offset(){
      var h = document.getElementById('siteHead').offsetHeight;
      return h + tools.offsetHeight + 12;
    }
    function setActive(id){
      tabLinks.forEach(function(a){
        var on = a.getAttribute('data-cat') === id;
        if(on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        if(on){
          var left = a.getBoundingClientRect().left - tabs.getBoundingClientRect().left + tabs.scrollLeft - (tabs.clientWidth - a.offsetWidth) / 2;
          tabs.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    }
    function spy(){
      if(input.value.trim()) return;
      var y = offset() + 4, cur = sections[0];
      for(var i=0;i<sections.length;i++){ if(sections[i].getBoundingClientRect().top <= y) cur = sections[i]; }
      if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = sections[sections.length - 1];
      var id = cur.getAttribute('data-cat');
      var active = tabs.querySelector('a[aria-current="true"]');
      if(!active || active.getAttribute('data-cat') !== id) setActive(id);
    }
    var ticking = false;
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(function(){ spy(); ticking = false; }); } }, { passive: true });

    tabLinks.forEach(function(a){
      a.addEventListener('click', function(e){
        e.preventDefault();
        if(input.value){ input.value = ''; filter(); }
        var id = a.getAttribute('data-cat');
        var sec = document.getElementById(id);
        var top = sec.getBoundingClientRect().top + window.scrollY - offset() + 2;
        window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
        setActive(id);
        history.replaceState(null, '', '#' + id);
      });
    });

    function clearMarks(el){
      el.querySelectorAll('mark').forEach(function(m){ m.replaceWith(document.createTextNode(m.textContent)); });
      el.normalize();
    }
    function markText(el, q){
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
      while((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function(node){
        var text = node.nodeValue, low = text.toLowerCase(), idx = low.indexOf(q);
        if(idx < 0) return;
        var frag = document.createDocumentFragment(), pos = 0;
        while(idx >= 0){
          frag.appendChild(document.createTextNode(text.slice(pos, idx)));
          var m = document.createElement('mark'); m.textContent = text.slice(idx, idx + q.length); frag.appendChild(m);
          pos = idx + q.length; idx = low.indexOf(q, pos);
        }
        frag.appendChild(document.createTextNode(text.slice(pos)));
        node.parentNode.replaceChild(frag, node);
      });
    }
    function filter(){
      var q = input.value.trim().toLowerCase();
      items.forEach(clearMarks);
      var shown = 0;
      sections.forEach(function(sec){
        var vis = 0;
        sec.querySelectorAll('.mitem').forEach(function(li){
          var hit = !q || li.textContent.toLowerCase().indexOf(q) >= 0;
          li.hidden = !hit;
          if(hit){ vis++; if(q) markText(li, q); }
        });
        sec.hidden = vis === 0;
        var c = sec.querySelector('.mcat-head .c');
        c.textContent = q ? vis + ' of ' + sec.querySelectorAll('.mitem').length : sec.querySelectorAll('.mitem').length + ' items';
        var tab = tabs.querySelector('a[data-cat="' + sec.getAttribute('data-cat') + '"]');
        tab.classList.toggle('dim', vis === 0);
        shown += vis;
      });
      count.textContent = q ? shown + ' found' : total + ' items';
      noRes.hidden = shown !== 0;
      if(q){ tabLinks.forEach(function(a){ a.removeAttribute('aria-current'); }); tabs.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' }); }
      else spy();
    }
    input.addEventListener('input', filter);
    input.addEventListener('search', filter);

    // deep link on load
    if(location.hash){
      var target = document.getElementById(location.hash.slice(1));
      if(target && target.classList.contains('mcat')){
        setTimeout(function(){
          var top = target.getBoundingClientRect().top + window.scrollY - offset() + 2;
          window.scrollTo({ top: top, behavior: 'auto' });
          setActive(target.getAttribute('data-cat'));
        }, 60);
      }
    } else { spy(); }
  }

  /* ---------- mobile call bar: hide over footer ---------- */
  var bar = document.querySelector('.callbar');
  var foot = document.querySelector('.site-foot');
  if(bar && foot && 'IntersectionObserver' in window){
    new IntersectionObserver(function(en){ bar.classList.toggle('hide', en[0].isIntersecting); }, { threshold: 0.05 }).observe(foot);
  }
})();
