(function(){
var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* curtain / page transitions */
var cur=$('.curtain');
function ready(){root.classList.add('ready');if(cur){cur.classList.add('gone');}}
window.addEventListener('load',function(){setTimeout(ready,reduce?0:250)});
setTimeout(ready,1800);
window.addEventListener('pageshow',function(e){if(e.persisted&&cur){cur.classList.remove('in');cur.classList.add('gone');}});
$$('a[href]').forEach(function(a){var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||h.indexOf('tel:')===0||h.indexOf('http')===0||a.target==='_blank')return;
a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey||reduce)return;e.preventDefault();var label=a.getAttribute('data-label')||'';var b=$('b',cur);if(b)b.textContent=label;cur.classList.remove('gone');cur.classList.add('in');setTimeout(function(){location.href=a.href},850)})});
/* menu */
var mb=$('.menu-btn');if(mb){mb.addEventListener('click',function(){var o=d.body.classList.toggle('menu-open');mb.setAttribute('aria-expanded',o)});$$('.sheet a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('menu-open')})})}
/* reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(function(el){io.observe(el)});
function sweep(){var h=innerHeight;$$('.rv:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<h*.95&&r.bottom>0)el.classList.add('in')})}
setTimeout(sweep,80);addEventListener('scroll',sweep,{passive:true});addEventListener('resize',sweep);
/* count up */
var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,to=parseFloat(el.dataset.count),dec=parseInt(el.dataset.dec||'0',10),t0=null,dur=reduce?1:2600;function f(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),v=to*(1-Math.pow(1-p,3));el.firstChild.nodeValue=v.toFixed(dec);if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)})},{threshold:.4});
$$('[data-count]').forEach(function(el){cio.observe(el)});
/* sound check */
var cv=$('#wave');
if(cv){
var data={
loud:{n:'Louder than it used to be',h:'Muffler & Exhaust',p:'A louder or deeper exhaust note can point to a worn muffler or an exhaust leak. An inspection on the lift shows where.',amp:.85,f:2.6,nz:.35,svc:'muffler-exhaust'},
rattle:{n:'A rattle underneath',h:'Exhaust Inspection',p:'Rattles from under the car are often loose or damaged exhaust parts. Worth a look before a small issue grows.',amp:.55,f:6,nz:.6,svc:'muffler-exhaust'},
light:{n:'Check-engine light is on',h:'Diagnostics',p:'Computer diagnostics read what the car is reporting, so the repair starts from facts rather than guesses.',amp:.4,f:3.4,nz:.15,svc:'diagnostics'},
smog:{n:'Smog check is due',h:'Smog Inspection',p:'The shop is listed as a smog inspection station. Ask about timing, and about getting the vehicle ready.',amp:.3,f:2,nz:.05,svc:'smog'},
rough:{n:'Rough idle or low power',h:'Engine Repair',p:'Shaky idle, hesitation or less power can come from many systems. Diagnostics narrows it down before any repair.',amp:.7,f:4.4,nz:.45,svc:'engine'},
shift:{n:'Slipping or hard shifts',h:'Transmission',p:'Shifting that feels off deserves attention early. The shop lists transmission service and repair.',amp:.5,f:1.8,nz:.2,svc:'transmission'},
diesel:{n:'Diesel truck trouble',h:'Diesel Engine Repair',p:'The shop lists diesel engine repair and maintenance for trucks and heavier-duty vehicles.',amp:.6,f:3,nz:.3,svc:'diesel'}};
var cur2=data.loud,tgt=data.loud,ctx=cv.getContext('2d'),W,H,ph=0,A=.85,F=2.6,N=.35;
function size(){var r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);W=cv.width=r.width*dpr;H=cv.height=r.height*dpr}
size();addEventListener('resize',size);
function draw(){A+=(tgt.amp-A)*.015;F+=(tgt.f-F)*.015;N+=(tgt.nz-N)*.015;ph+=reduce?0:.012;ctx.clearRect(0,0,W,H);
for(var l=0;l<3;l++){ctx.beginPath();for(var x=0;x<=W;x+=3){var u=x/W,env=Math.sin(Math.PI*u);var y=H/2+Math.sin(u*Math.PI*2*F*(1+l*.5)+ph*(1+l*.3))*H*.38*A*env*(l?0.45:1)+Math.sin(u*90+ph*6+l)*H*.1*N*env*(l?.5:1);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
ctx.strokeStyle=l?'rgba(236,231,220,'+(.25-l*.08)+')':'#FF5A1F';ctx.lineWidth=(l?1.2:2.6)*(W/900+.6);ctx.stroke()}
requestAnimationFrame(draw)}
draw();
var chips=$$('.chip'),oh=$('#o-h'),op=$('#o-p'),ol=$('#o-l'),ob=$('#o-b');
function pick(k){var o=data[k];tgt=o;chips.forEach(function(c){c.setAttribute('aria-pressed',c.dataset.k===k)});
[oh,op].forEach(function(e){e.style.opacity=0});setTimeout(function(){oh.textContent=o.h;op.textContent=o.p;ol.textContent='Your car says: '+o.n;ob.href='contact.html?service='+o.svc;[oh,op].forEach(function(e){e.style.opacity=1})},450)}
chips.forEach(function(c){c.addEventListener('click',function(){pick(c.dataset.k)})});
}
/* services accordion + filter */
$$('.item>button').forEach(function(b){b.addEventListener('click',function(){var it=b.parentNode,o=it.classList.toggle('open');b.setAttribute('aria-expanded',o)})});
$$('.tab').forEach(function(t){t.addEventListener('click',function(){var c=t.dataset.c;$$('.tab').forEach(function(x){x.setAttribute('aria-pressed',x===t)});$$('.item').forEach(function(it){var show=c==='all'||it.dataset.c===c;it.classList.toggle('hide',!show)})})});
var hash=location.hash.replace('#','');if(hash){var tg=$('#'+hash);if(tg&&tg.classList.contains('item')){setTimeout(function(){tg.classList.add('open');tg.scrollIntoView({block:'center'})},900)}}
/* today hours */
var dn=new Date().getDay();$$('.hrs div').forEach(function(r){if(parseInt(r.dataset.d,10)===dn)r.classList.add('today')});
/* quote form */
var fm=$('#qf');
if(fm){var sp=new URLSearchParams(location.search).get('service');if(sp){var sel=$('#svc');$$('option',sel).forEach(function(o){if(o.dataset.slug===sp)sel.value=o.value})}
fm.addEventListener('submit',function(e){e.preventDefault();var g=function(i){return $('#'+i).value.trim()||'-'};
var t='Name: '+g('nm')+'\nPhone: '+g('ph')+'\nVehicle: '+g('veh')+'\nService: '+g('svc')+'\nBest day: '+g('day')+'\nNotes: '+g('nt');
$('#tk-pre').textContent=t;var tk=$('#tk');tk.classList.add('show');tk.scrollIntoView({behavior:'smooth',block:'center'})});
var cp=$('#copy');if(cp)cp.addEventListener('click',function(){var t=$('#tk-pre').textContent;if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){cp.textContent='Copied'})}else{cp.textContent='Select and copy above'}})}
/* parallax-lite on hero badge */
})();