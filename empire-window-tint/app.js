(function(){
  'use strict';
  var $=function(s){return document.querySelector(s);}, $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s));};
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12});
  $$('.rv').forEach(function(el){io.observe(el);});
  var nav=$('#nav'); var sc=function(){nav.classList.toggle('solid',window.scrollY>40);}; window.addEventListener('scroll',sc,{passive:true}); sc();

  // VLT simulator
  var OP={70:.22,50:.42,35:.58,20:.74,5:.92}; var v=35, pos='front';
  function legal(){
    if(pos==='rear') return {ok:true,t:'Legal in California',d:'Rear side and back windows may use any darkness when the vehicle has outside mirrors on both sides (CVC \u00a7 26708).'};
    if(v>=70) return {ok:true,t:'Legal in California',d:'Front side windows must let in at least 70% of light. This is the lightest film \u2014 confirm combined glass + film reading with our team.'};
    return {ok:false,t:'Not street-legal in California',d:'Front side windows need at least 70% VLT under CVC \u00a7 26708. '+v+'% is too dark here unless you hold a medical exemption.'};
  }
  function upd(){
    $('#pane').style.background='rgba(4,4,6,'+OP[v]+')';
    $('#vltNum').textContent=v;
    $('#stageTag').textContent=(pos==='front'?'Front side window':'Rear side & back glass')+' \u00b7 '+v+'% VLT';
    var l=legal(); $('#legal').classList.toggle('ok',l.ok); $('#legalT').textContent=l.t; $('#legalD').textContent=l.d;
  }
  function seg(sel,cb){$$(sel+' button').forEach(function(b){b.addEventListener('click',function(){$$(sel+' button').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);});cb(b);upd();});});}
  seg('#shades',function(b){v=+b.dataset.v;}); seg('#pos',function(b){pos=b.dataset.p;}); upd();

  // Quote estimator (sample pricing only)
  var S={veh:'coupe',film:'std',cov:'full',vlt:'35'};
  var BASE={front:{std:89,cc:149},full:{std:199,cc:349},strip:{std:49,cc:69}};
  var MULT={coupe:1,sedan:1.1,suv:1.25,truck:1.15};
  function est(){
    var b=BASE[S.cov][S.film]*(S.cov==='strip'?1:MULT[S.veh]);
    var lo=Math.round(b*.9/5)*5, hi=Math.round(b*1.15/5)*5;
    $('#est').textContent='$'+lo+' \u2013 $'+hi;
    var w=$('#qWarn'); if(S.cov==='front'&&+S.vlt<70){w.hidden=false;w.textContent='Heads up: '+S.vlt+'% on front side windows is darker than California allows (70% minimum).';} else w.hidden=true;
  }
  $$('.chips').forEach(function(g){var k=g.dataset.group;Array.prototype.forEach.call(g.querySelectorAll('button'),function(b){b.addEventListener('click',function(){Array.prototype.forEach.call(g.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b);});S[k]=b.dataset.v;est();});});});
  est();
  var dr=$('#drawer'), sm=$('#scrim');
  function open(){dr.classList.add('on');sm.classList.add('on');dr.setAttribute('aria-hidden','false');document.body.classList.add('lock');}
  function close(){dr.classList.remove('on');sm.classList.remove('on');dr.setAttribute('aria-hidden','true');document.body.classList.remove('lock');}
  $$('[data-open-quote]').forEach(function(b){b.addEventListener('click',open);}); $('#closeQ').addEventListener('click',close); sm.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
})();(function(){function f(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}setTimeout(f,60);window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);})();
