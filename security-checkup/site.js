(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  /* reveal */
  var io = hasIO ? new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08,rootMargin:'0px 0px -4% 0px'}) : null;
  var rv = document.querySelectorAll('.rv');
  Array.prototype.forEach.call(rv,function(el){ if(io && !reduce) io.observe(el); else el.classList.add('in'); });
  function sweep(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h && r.bottom>0)el.classList.add('in');});}
  setTimeout(sweep,2500); window.addEventListener('load',function(){setTimeout(sweep,400);});

  /* print: show final dial numbers and every finding */
  function setAllForPrint(on){ Array.prototype.forEach.call(document.querySelectorAll('.dial'),function(d){ var n=d.querySelector('[data-num]'); if(n && on) n.textContent=d.dataset.value; d.classList.add('on'); }); }
  window.addEventListener('beforeprint',function(){ setAllForPrint(true); Array.prototype.forEach.call(document.querySelectorAll('.f'),function(f){ f.dataset.was = f.open?'1':'0'; f.open=true; }); });
  window.addEventListener('afterprint',function(){ Array.prototype.forEach.call(document.querySelectorAll('.f'),function(f){ if(f.dataset.was) f.open = f.dataset.was==='1'; }); });

  /* mobile menu */
  var b = document.querySelector('.burger'), m = document.getElementById('menu');
  if(b && m){
    function setOpen(o){b.setAttribute('aria-expanded',o?'true':'false');m.classList.toggle('open',o);m.setAttribute('aria-hidden',o?'false':'true');document.body.classList.toggle('locked',o);}
    b.addEventListener('click',function(){setOpen(b.getAttribute('aria-expanded')!=='true');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape' && b.getAttribute('aria-expanded')==='true'){setOpen(false);b.focus();}});
    window.addEventListener('resize',function(){if(window.innerWidth>=1000)setOpen(false);});
  }

  /* score dials */
  Array.prototype.forEach.call(document.querySelectorAll('.dial'),function(d){
    var v = parseFloat(d.dataset.value||'0'), num = d.querySelector('[data-num]'), prog = d.querySelector('.prog');
    var R = 52; var c = 2*Math.PI*R; d.style.setProperty('--c', c.toFixed(2)); d.style.setProperty('--v', v);
    if(prog){ prog.setAttribute('r',R); prog.setAttribute('cx',60); prog.setAttribute('cy',60); }
    var tr = d.querySelector('.track'); if(tr){ tr.setAttribute('r',R); tr.setAttribute('cx',60); tr.setAttribute('cy',60); }
    function run(){
      d.classList.add('on');
      if(!num) return;
      if(reduce){ num.textContent = v; return; }
      var t0 = null, dur = 2400;
      function tick(t){ if(!t0) t0=t; var p=Math.min(1,(t-t0-300)/dur); if(p<0)p=0; var e=1-Math.pow(1-p,3); num.textContent=Math.round(v*e); if(p<1) requestAnimationFrame(tick); }
      requestAnimationFrame(tick);
    }
    if(hasIO && !reduce){ var dio=new IntersectionObserver(function(es){if(es[0].isIntersecting){run();dio.disconnect();}},{threshold:.4}); dio.observe(d); }
    else run();
  });

  /* report: expand/collapse + filter */
  var finds = Array.prototype.slice.call(document.querySelectorAll('.f'));
  var all = document.getElementById('toggle-all');
  function syncAll(){ if(!all) return; var open = finds.every(function(f){return f.open;}); all.textContent = open ? 'Collapse all' : 'Expand all'; all.setAttribute('aria-pressed', open?'true':'false'); }
  if(all){ all.addEventListener('click',function(){ var open = !finds.every(function(f){return f.open;}); finds.forEach(function(f){f.open=open;}); syncAll(); }); finds.forEach(function(f){f.addEventListener('toggle',syncAll);}); syncAll(); }
  var filters = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  filters.forEach(function(btn){ btn.addEventListener('click',function(){
    var k = btn.dataset.filter;
    filters.forEach(function(x){x.setAttribute('aria-pressed', x===btn?'true':'false');});
    finds.forEach(function(f){ f.classList.toggle('hide', !(k==='all' || f.dataset.rating===k)); });
  }); });
  var pr = document.getElementById('print');
  if(pr){ pr.addEventListener('click',function(){ var st = finds.map(function(f){return f.open;}); finds.forEach(function(f){f.open=true;f.classList.remove('hide');}); window.print(); setTimeout(function(){finds.forEach(function(f,i){f.open=st[i];});},500); }); }
})();
