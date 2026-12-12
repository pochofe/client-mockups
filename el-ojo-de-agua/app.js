(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var bag={},order=[];
  var rows=$$('#rows .item'),tabs=$$('#tabs button');
  var drawer=$('#bag'),scrim=$('#scrim'),lastFocus=null;
  // add buttons
  rows.forEach(function(li){
    var b=document.createElement('button');b.type='button';b.className='add';b.textContent='+ Add';
    b.setAttribute('aria-label','Add '+li.dataset.name+' to call-ahead list');
    b.addEventListener('click',function(){add(li.dataset.id);});
    $('.act',li).appendChild(b);
  });
  function name(id){return rows.filter(function(l){return l.dataset.id===id})[0].dataset.name}
  function add(id){if(!bag[id]){bag[id]=0;order.push(id);}bag[id]++;render();bump();}
  function dec(id){bag[id]--;if(bag[id]<=0){delete bag[id];order=order.filter(function(x){return x!==id});}render();}
  function total(){return order.reduce(function(a,id){return a+bag[id]},0)}
  function bump(){var c=$('#bagCount');c.animate([{transform:'scale(1.5)'},{transform:'scale(1)'}],{duration:260});}
  function render(){
    var ul=$('#bagItems');ul.innerHTML='';
    order.forEach(function(id){
      var li=document.createElement('li');
      var n=document.createElement('span');n.textContent=name(id);
      var q=document.createElement('span');q.className='qty';
      var m=document.createElement('button');m.type='button';m.textContent='\u2212';m.setAttribute('aria-label','Remove one '+name(id));m.addEventListener('click',function(){dec(id)});
      var c=document.createElement('span');c.textContent=bag[id];
      var p=document.createElement('button');p.type='button';p.textContent='+';p.setAttribute('aria-label','Add one '+name(id));p.addEventListener('click',function(){add(id)});
      q.appendChild(m);q.appendChild(c);q.appendChild(p);li.appendChild(n);li.appendChild(q);ul.appendChild(li);
    });
    var t=total();$('#bagCount').textContent=t;$('#bagCount2').textContent=t;
    $('#bagEmpty').hidden=t>0;ul.hidden=t===0;
    rows.forEach(function(li){var b=$('.add',li);var on=!!bag[li.dataset.id];b.classList.toggle('in',on);b.textContent=on?'\u2713 Added ('+bag[li.dataset.id]+')':'+ Add';});
  }
  function listText(){
    if(!order.length)return '';
    return 'Order for pickup \u2014 El Ojo De Agua Taqueria:\n'+order.map(function(id){return bag[id]+' x '+name(id)}).join('\n');
  }
  function open(){lastFocus=document.activeElement;drawer.classList.add('on');drawer.setAttribute('aria-hidden','false');scrim.hidden=false;requestAnimationFrame(function(){scrim.classList.add('on')});document.body.classList.add('lock');$('#bagClose').focus();}
  function close(){drawer.classList.remove('on');drawer.setAttribute('aria-hidden','true');scrim.classList.remove('on');setTimeout(function(){scrim.hidden=true},300);document.body.classList.remove('lock');if(lastFocus)lastFocus.focus();}
  $$('[data-open-bag]').forEach(function(b){b.addEventListener('click',open)});
  $('#bagClose').addEventListener('click',close);scrim.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&drawer.classList.contains('on'))close();});
  $('#clearList').addEventListener('click',function(){bag={};order=[];render();});
  $('#copyList').addEventListener('click',function(){
    var t=listText(),m=$('#copyMsg');
    if(!t){m.textContent='Add something first.';return;}
    function ok(){m.textContent='List copied. Now tap call and read it to the cashier.';}
    function fail(){m.textContent='Could not copy. Read your list from the screen when you call.';}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,fail);}else{fail();}
  });
  var cta=$('[data-open-list]');if(cta){cta.addEventListener('click',function(){/* scrolls to menu via href */});}
  // tabs
  tabs.forEach(function(b){b.addEventListener('click',function(){
    tabs.forEach(function(x){x.classList.toggle('on',x===b)});
    rows.forEach(function(li){li.hidden=!(b.dataset.cat==='all'||li.dataset.cat===b.dataset.cat)});
  });});
  // today's hours (Pacific time)
  try{
    var parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var wd=parts.filter(function(p){return p.type==='weekday'})[0].value,h=+parts.filter(function(p){return p.type==='hour'})[0].value%24,mi=+parts.filter(function(p){return p.type==='minute'})[0].value;
    var idx={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[wd];
    var li=$('#hoursList [data-d="'+idx+'"]');if(li)li.classList.add('today');
    var now=h*60+mi,openAt=(idx===0||idx===6)?420:480,isOpen=now>=openAt&&now<900;
    $('#openNow').textContent=(isOpen?'Open now \u2014 until 3:00 PM. ':'Closed right now. ')+'Hours from public listings \u2014 confirm by phone.';
  }catch(e){}
  render();
})();
