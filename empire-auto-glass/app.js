(function(){
  'use strict';
  var $=function(s){return document.querySelector(s);}, $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.1});
  $$('.rv').forEach(function(el){io.observe(el);});
  var nav=$('#nav'); var sc=function(){nav.classList.toggle('solid',window.scrollY>10);}; window.addEventListener('scroll',sc,{passive:true}); sc();

  // Sample pricing model (illustration only)
  var S={veh:'sedan',pos:'wind',svc:'replace',pay:'cash'};
  var LABEL={sedan:'Sedan / Coupe',suv:'SUV / Crossover',truck:'Truck / Van',lux:'Luxury / Exotic',wind:'Windshield',side:'Side window',rear:'Rear glass'};
  var BASE={wind:320,side:220,rear:360}; var MULT={sedan:1,suv:1.2,truck:1.15,lux:2.2};
  var $$opts=$$('.opts');
  function money(n){return '$'+Math.round(n).toLocaleString('en-US');}
  function calc(){
    var chip=S.svc==='chip';
    var chipBtn=document.querySelector('[data-g=svc] [data-v=chip]');
    if(S.pos!=='wind'){ if(chip){S.svc='replace';chip=false;} chipBtn.disabled=true;chipBtn.style.opacity=.4;chipBtn.title='Chip repair applies to windshields'; }
    else {chipBtn.disabled=false;chipBtn.style.opacity=1;chipBtn.title='';}
    $$('[data-g=svc] button').forEach(function(b){b.classList.toggle('on',b.dataset.v===S.svc);});
    var mobile=$('#mobile').checked, adas=$('#adas').checked&&S.pos==='wind'&&!chip;
    var lines=[], lo=0, hi=0;
    if(chip){lo=79;hi=129;lines.push(['Rock-chip repair','$79 \u2013 $129']);}
    else{var b=BASE[S.pos]*MULT[S.veh];lo=b*.9;hi=b*1.25;lines.push([LABEL[S.pos]+' replacement \u00b7 '+LABEL[S.veh],money(lo)+' \u2013 '+money(hi)]);}
    if(adas){lo+=180;hi+=320;lines.push(['ADAS camera recalibration','$180 \u2013 $320']);}
    lines.push([mobile?'Mobile service':'In-studio service',mobile?'Included*':'\u2014']);
    $('#lines').innerHTML=lines.map(function(l){return '<li><span>'+l[0]+'</span><span>'+l[1]+'</span></li>';}).join('');
    var p=$('#price'), n=$('#note');
    if(S.pay==='ins'){p.textContent=chip?'Often $0':'Deductible';n.textContent=chip?'Many comprehensive policies waive the deductible for chip repair. We help you file the claim. Cash reference: '+money(lo)+' \u2013 '+money(hi)+'.':'With insurance you typically pay your comprehensive deductible. We help you file the claim. Cash reference: '+money(lo)+' \u2013 '+money(hi)+'.';}
    else{p.textContent=money(lo)+' \u2013 '+money(hi);n.textContent=(mobile?'*Mobile availability depends on your location in the Inland Empire. ':'')+'Ask about financing through Snap Finance.';}
  }
  $$opts.forEach(function(g){var k=g.dataset.g;Array.prototype.forEach.call(g.querySelectorAll('button'),function(b){b.addEventListener('click',function(){if(b.disabled)return;Array.prototype.forEach.call(g.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});S[k]=b.dataset.v;calc();});});});
  $('#mobile').addEventListener('change',calc); $('#adas').addEventListener('change',calc);
  calc();
})();(function(){function f(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}setTimeout(f,60);window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);})();
