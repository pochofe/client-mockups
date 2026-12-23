/* Connect Modo AI — story player: tap, swipe, keyboard, hash deep-links */
(function(){
  var slides=[].slice.call(document.querySelectorAll('.slide'));
  var prog=document.querySelector('.progress');
  var count=document.querySelector('.count');
  var prevBtn=document.querySelector('.nav .p');
  var nextBtn=document.querySelector('.nav .n');
  var deck=document.querySelector('.deck');
  var i=0, n=slides.length;
  slides.forEach(function(_,k){var s=document.createElement('i');prog.appendChild(s);});
  var segs=[].slice.call(prog.children);
  function pad(x){return (x<10?'0':'')+x;}
  function show(k,updateHash){
    k=Math.max(0,Math.min(n-1,k));
    slides.forEach(function(s,j){
      s.classList.toggle('active',j===k);
      s.classList.toggle('prev',j<k);
      s.setAttribute('aria-hidden',j===k?'false':'true');
    });
    segs.forEach(function(s,j){s.classList.toggle('done',j<k);s.classList.toggle('on',j===k);});
    if(count)count.textContent=pad(k+1)+' / '+pad(n);
    if(prevBtn)prevBtn.disabled=(k===0);
    i=k;
    if(updateHash!==false){try{history.replaceState(null,'','#'+(k+1));}catch(e){}}
    fitPhone();
  }
  function next(){ if(i<n-1) show(i+1); }
  function prev(){ if(i>0) show(i-1); }
  document.querySelector('.zone.r').addEventListener('click',next);
  document.querySelector('.zone.l').addEventListener('click',prev);
  if(nextBtn)nextBtn.addEventListener('click',next);
  if(prevBtn)prevBtn.addEventListener('click',prev);
  document.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();next();}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();prev();}
    else if(e.key==='Home'){show(0);} else if(e.key==='End'){show(n-1);}
  });
  var sx=0,sy=0,st=0,tracking=false;
  deck.addEventListener('touchstart',function(e){var t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;st=Date.now();tracking=true;},{passive:true});
  deck.addEventListener('touchend',function(e){
    if(!tracking)return;tracking=false;
    var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3&&Date.now()-st<900){ if(dx<0)next(); else prev(); }
  },{passive:true});
  // preview screen tabs
  document.querySelectorAll('.tabs').forEach(function(tb){
    var btns=[].slice.call(tb.querySelectorAll('button'));
    var screens=[].slice.call(tb.parentNode.querySelectorAll('.ps'));
    btns.forEach(function(b,k){b.addEventListener('click',function(){
      btns.forEach(function(x,j){x.setAttribute('aria-selected',j===k?'true':'false');});
      screens.forEach(function(s,j){s.classList.toggle('on',j===k);});
    });});
  });
  function fitPhone(){
    var wrap=document.querySelector('.slide.active .phonewrap');
    var ph=document.querySelector('.slide.active .phone');
    if(!wrap||!ph)return;
    ph.style.transform='none';
    var s=Math.min(1,wrap.clientHeight/524,(wrap.clientWidth)/262);
    ph.style.transform='scale('+s.toFixed(4)+')';
  }
  window.addEventListener('resize',fitPhone);
  var h=parseInt((location.hash||'').replace('#',''),10);
  show(isNaN(h)?0:h-1,false);
  window.addEventListener('hashchange',function(){var k=parseInt((location.hash||'').replace('#',''),10);if(!isNaN(k))show(k-1,false);});
  window.addEventListener('load',fitPhone);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitPhone);
})();
