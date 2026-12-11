(function(){
  'use strict';
  var MENU = [
    {id:'pep',cat:'pizza',name:'Pepperoni Pizza',desc:'Large 14-inch with our famous marinara, cheese and pepperoni.',price:11.69},
    {id:'cheese',cat:'pizza',name:'Cheese Pizza',desc:'Large 14-inch with marinara sauce and cheese.',price:null},
    {id:'one',cat:'pizza',name:'1-Topping Pizza',desc:'Large pizza with marinara, cheese and a topping of your choice.',price:null},
    {id:'haw',cat:'pizza',name:'Hawaiian Pizza',desc:'Marinara, cheese, ham and pineapple.',price:14.99},
    {id:'fiesta',cat:'pizza',name:'Fiesta Pizza',desc:'Marinara, cheese, beans, chorizo, jalape\u00f1os, bell peppers and onions.',price:17.49},
    {id:'bbq',cat:'pizza',name:'BBQ Chicken Pizza',desc:'Barbecue sauce, cheese, chicken, bacon and pineapple.',price:null},
    {id:'plus',cat:'pizza',name:'Pizza Plus',desc:'Pepperoni, ham, bacon, mushrooms and diced jalape\u00f1os.',price:null},
    {id:'meat',cat:'pizza',name:'Meat Lover\u2019s Pizza',desc:'Pepperoni, sausage, beef, ham and bacon.',price:20.99},
    {id:'veg',cat:'pizza',name:'Veggie Pizza',desc:'Mushrooms, olives, bell peppers, onions and tomatoes.',price:17.69},
    {id:'sup',cat:'pizza',name:'Supreme Pizza',desc:'Pepperoni, beef, sausage, mushrooms, bell peppers, onions and olives.',price:null},
    {id:'cbread',cat:'pizza',name:'Cheesy Bread Pizza',desc:'Cheese, garlic sauce around the crust and parmesan.',price:null},
    {id:'fm1',cat:'family',name:'Family Meal #1 \u2014 Wings',desc:'1 large pepperoni, 8 buffalo wings (ranch) and a 2-liter drink.',price:28.19},
    {id:'fm2',cat:'family',name:'Family Meal #2 \u2014 Breadsticks',desc:'1 large pepperoni, 8 breadsticks (marinara) and a 2-liter drink.',price:null},
    {id:'fm3',cat:'family',name:'Party Bundle',desc:'1 large pepperoni, 8 buffalo wings, 8 breadsticks and a 2-liter drink.',price:32.39},
    {id:'wings',cat:'sides',name:'Buffalo Wings',desc:'Saucy, crispy wings with a side of ranch.',price:null},
    {id:'sticks',cat:'sides',name:'Breadsticks',desc:'Golden parmesan breadsticks with marinara.',price:null}
  ];
  var byId = {}; MENU.forEach(function(m){byId[m.id]=m;});
  var $ = function(s,c){return (c||document).querySelector(s);};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};
  var money = function(n){return '$'+n.toFixed(2);};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  // render menu rows
  var rows = $('#rows');
  rows.innerHTML = MENU.map(function(m,i){
    var n = (i+1<10?'0':'')+(i+1);
    var p = m.price==null ? '<span class="price mono ask">Ask in store</span>' : '<span class="price mono">from '+money(m.price)+'</span>';
    return '<li class="row rv" data-cat="'+m.cat+'"><span class="n mono">'+n+'</span><h3>'+esc(m.name)+'</h3><p>'+esc(m.desc)+'</p>'+p+'<button class="add" data-add="'+m.id+'" aria-label="Add '+esc(m.name)+' to bag">+ Add</button></li>';
  }).join('');

  // tabs
  $$('#tabs button').forEach(function(b){
    b.addEventListener('click',function(){
      $$('#tabs button').forEach(function(x){x.classList.toggle('on',x===b);});
      var c=b.dataset.cat;
      $$('.row').forEach(function(r){r.classList.toggle('hide',c!=='all'&&r.dataset.cat!==c);});
    });
  });

  // reveal
  var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
  $$('.rv').forEach(function(el){io.observe(el);});

  // nav
  var nav=$('#nav'); var onScroll=function(){nav.classList.toggle('solid',window.scrollY>40);};
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  var burger=$('#burger'), links=$('#links');
  burger.addEventListener('click',function(){var on=!links.classList.contains('on');links.classList.toggle('on',on);burger.setAttribute('aria-expanded',on);document.body.classList.toggle('lock',on);});
  $$('#links a').forEach(function(a){a.addEventListener('click',function(){links.classList.remove('on');burger.setAttribute('aria-expanded','false');document.body.classList.remove('lock');});});

  // bag
  var bag = {}; var mode='Pickup';
  try{ bag = JSON.parse(localStorage.getItem('f5bag')||'{}')||{}; }catch(e){ bag={}; }
  Object.keys(bag).forEach(function(k){ if(!byId[k]) delete bag[k]; });
  var drawer=$('#drawer'), scrim=$('#scrim');
  function save(){ try{localStorage.setItem('f5bag',JSON.stringify(bag));}catch(e){} }
  function openBag(){drawer.classList.add('on');scrim.classList.add('on');drawer.setAttribute('aria-hidden','false');document.body.classList.add('lock');}
  function closeBag(){drawer.classList.remove('on');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');document.body.classList.remove('lock');$('#summary').hidden=true;}
  $$('[data-open-bag]').forEach(function(b){b.addEventListener('click',openBag);});
  $('#closeBag').addEventListener('click',closeBag); scrim.addEventListener('click',closeBag);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeBag();});
  var toastT; function toast(t){var el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('on');},1800);}
  function totals(){var s=0,ask=0,c=0;Object.keys(bag).forEach(function(k){var q=bag[k];c+=q;if(byId[k].price==null)ask+=q;else s+=byId[k].price*q;});return {s:s,ask:ask,c:c};}
  function render(){
    var keys=Object.keys(bag), t=totals(), ul=$('#items');
    var cnt=$('#bagCount'); cnt.textContent=t.c; cnt.classList.add('pop'); setTimeout(function(){cnt.classList.remove('pop');},300);
    if(!keys.length){ul.innerHTML='<li class="empty">Your bag is empty — start with a pepperoni.</li>';}
    else ul.innerHTML=keys.map(function(k){var m=byId[k],q=bag[k];
      return '<li class="it"><b>'+esc(m.name)+'</b><span class="p">'+(m.price==null?'Ask':money(m.price*q))+'</span><div class="qty"><button data-dec="'+k+'" aria-label="Decrease">&minus;</button><span>'+q+'</span><button data-inc="'+k+'" aria-label="Increase">+</button></div><button class="rm" data-rm="'+k+'">Remove</button></li>';}).join('');
    $('#subtotal').textContent=money(t.s);
    $('#sumNote').textContent=(t.ask?t.ask+' item(s) priced in store. ':'')+(mode==='Delivery'?'Delivery fees set by the delivery platform. ':'')+'Reference prices; tax calculated at checkout.';
    $('#preview').disabled=!keys.length; $('#preview').style.opacity=keys.length?1:.4;
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-add]'); if(a){var id=a.dataset.add;bag[id]=(bag[id]||0)+1;save();render();toast('Added \u2014 '+byId[id].name);return;}
    var i=e.target.closest('[data-inc]'); if(i){bag[i.dataset.inc]++;save();render();return;}
    var d=e.target.closest('[data-dec]'); if(d){var k=d.dataset.dec;bag[k]--;if(bag[k]<=0)delete bag[k];save();render();return;}
    var r=e.target.closest('[data-rm]'); if(r){delete bag[r.dataset.rm];save();render();}
  });
  $$('.mode button').forEach(function(b){b.addEventListener('click',function(){mode=b.dataset.mode;$$('.mode button').forEach(function(x){x.classList.toggle('on',x===b);});render();});});
  $('#preview').addEventListener('click',function(){
    var t=totals(); $('#sumTitle').textContent=mode==='Pickup'?'Pickup at Merrill Ave':'Delivery in Fontana';
    var li=Object.keys(bag).map(function(k){var m=byId[k];return '<li><span>'+bag[k]+' \u00d7 '+esc(m.name)+'</span><span class="mono">'+(m.price==null?'Ask':money(m.price*bag[k]))+'</span></li>';}).join('');
    li+='<li><b>Reference subtotal</b><b>'+money(t.s)+(t.ask?' +':'')+'</b></li>';
    $('#sumList').innerHTML=li; $('#summary').hidden=false;
  });
  $('#backBag').addEventListener('click',function(){$('#summary').hidden=true;});
  render();

  // open / closed (Pacific time)
  var H={0:[10,22],1:[11,21],2:[11,21],3:[11,21],4:[11,21],5:[10,22],6:[10,22]};
  function fmt(h){var s=h>=12?'PM':'AM';var x=h%12||12;return x+' '+s;}
  function status(){
    var parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var o={};parts.forEach(function(p){o[p.type]=p.value;});
    var day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday); var h=(parseInt(o.hour,10)%24)+parseInt(o.minute,10)/60;
    var t=H[day], b=$('#openBadge');
    $$('#hours li').forEach(function(li){li.classList.toggle('today',+li.dataset.d===day);});
    if(h>=t[0]&&h<t[1]){b.className='badge open';b.querySelector('b').textContent='Open now \u00b7 until '+fmt(t[1])+' PT';}
    else{var nd=h<t[0]?day:(day+1)%7;b.className='badge closed';b.querySelector('b').textContent='Closed \u00b7 opens '+(nd===day?'today ':'tomorrow ')+fmt(H[nd][0])+' PT';}
  }
  status(); setInterval(status,60000);
})();(function(){function f(){var h=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.rv:not(.in)'),function(el){var r=el.getBoundingClientRect();if(r.top<h*0.95&&r.bottom>0)el.classList.add('in');});}setTimeout(f,60);window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);})();
