(function(){
  var root = document.documentElement;
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.1,rootMargin:'0px 0px -5% 0px'}) : null;
  var rv = document.querySelectorAll('.rv');
  Array.prototype.forEach.call(rv,function(el,i){ if(io) io.observe(el); else el.classList.add('in'); });
  function sweep(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}
  setTimeout(sweep,60);window.addEventListener('scroll',sweep,{passive:true});window.addEventListener('resize',sweep);

  /* interactive steps: click/tap/keyboard, gentle auto-advance while visible until the visitor interacts */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var cur = 0, touched = false, visible = false, timer = null;
  function setStep(i){cur=i;steps.forEach(function(s,k){s.classList.toggle('is-on',k===i);});}
  steps.forEach(function(s,i){
    s.addEventListener('click',function(){touched=true;setStep(i);});
    s.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover)').matches){touched=true;setStep(i);}});
    s.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();touched=true;setStep(i);}});
  });
  var stepsEl = document.getElementById('steps');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(stepsEl && io && !reduce){
    var vio = new IntersectionObserver(function(es){visible=es[0].isIntersecting;},{threshold:.3});
    vio.observe(stepsEl);
    timer = setInterval(function(){ if(visible && !touched) setStep((cur+1)%steps.length); }, 4200);
  }

  /* subtle pointer parallax on the hero showcase (desktop only) */
  var sc = document.querySelector('.showcase');
  if(sc && !reduce && window.matchMedia('(hover:hover) and (min-width:1000px)').matches){
    sc.addEventListener('mousemove',function(e){var r=sc.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;sc.style.setProperty('--px',(x*14).toFixed(1)+'px');sc.style.setProperty('--py',(y*10).toFixed(1)+'px');
      Array.prototype.forEach.call(sc.querySelectorAll('.frame'),function(f,i){var d=(i+1)*.6;f.style.translate=(x*14*d).toFixed(1)+'px '+(y*10*d).toFixed(1)+'px';});});
    sc.addEventListener('mouseleave',function(){Array.prototype.forEach.call(sc.querySelectorAll('.frame'),function(f){f.style.translate='0 0';});});
  }

  /* copy offer link */
  var btn = document.getElementById('copy'), label = document.getElementById('copy-label'), status = document.getElementById('copy-status');
  if(!btn) return;
  function done(ok){ label.textContent = ok ? 'Link copied' : 'Copy failed — use the address bar'; status.textContent = ok ? 'Offer link copied to clipboard.' : 'Could not copy automatically.'; setTimeout(function(){label.textContent='Copy Offer Link';}, 2400); }
  function fallback(text){ var t=document.createElement('textarea'); t.value=text; t.setAttribute('readonly',''); t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); var ok=false; try{ok=document.execCommand('copy');}catch(e){} document.body.removeChild(t); done(ok); }
  btn.addEventListener('click', function(){
    var url = btn.dataset.url || location.href.split('#')[0];
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(url).then(function(){done(true);}, function(){fallback(url);}); }
    else fallback(url);
  });
})();
