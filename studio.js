(function(){
  var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
  if (!window.matchMedia('(pointer:fine) and (min-width:761px)').matches) return;
  var box = document.querySelector('.cursor-preview'), img = box.querySelector('img');
  var x=0,y=0,cx=0,cy=0;
  document.addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;});
  (function loop(){cx+=(x-cx)*.12;cy+=(y-cy)*.12;box.style.left=cx+'px';box.style.top=cy+'px';requestAnimationFrame(loop);})();
  document.querySelectorAll('.proj').forEach(function(p){
    p.addEventListener('mouseenter',function(){img.src=p.dataset.img;box.classList.add('on');box.style.transform='translate(-50%,-50%) scale(1)';});
    p.addEventListener('mouseleave',function(){box.classList.remove('on');box.style.transform='translate(-50%,-50%) scale(.85)';});
  });
})();(function(){function f(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}setTimeout(f,60);window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);})();
