(function(){
  var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
  function f(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}
  setTimeout(f,60);window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);

  var btn = document.getElementById('copy'), label = document.getElementById('copy-label'), status = document.getElementById('copy-status');
  if(!btn) return;
  function done(ok){ label.textContent = ok ? 'Link copied' : 'Copy failed — use the address bar'; status.textContent = ok ? 'Offer link copied to clipboard.' : 'Could not copy automatically.'; setTimeout(function(){label.textContent='Copy offer link';}, 2200); }
  function fallback(text){ var t=document.createElement('textarea'); t.value=text; t.setAttribute('readonly',''); t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); var ok=false; try{ok=document.execCommand('copy');}catch(e){} document.body.removeChild(t); done(ok); }
  btn.addEventListener('click', function(){
    var url = btn.dataset.url || location.href.split('#')[0];
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(url).then(function(){done(true);}, function(){fallback(url);}); }
    else fallback(url);
  });
})();
