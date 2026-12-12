(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // Pacific "now"
  var pt={dow:1,h:12,mi:0,date:new Date()};
  try{
    var f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',hour:'numeric',minute:'numeric',hour12:false,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());
    var g=function(t){return f.filter(function(p){return p.type===t})[0].value};
    pt.dow={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[g('weekday')];pt.h=+g('hour')%24;pt.mi=+g('minute');
    pt.date=new Date(+g('year'),+g('month')-1,+g('day'));
  }catch(e){}
  var li=$('#hoursList [data-d="'+pt.dow+'"]');if(li)li.classList.add('today');
  // next date for each weekday chip
  $$('input[name=day]').forEach(function(inp){
    var dow=+inp.dataset.dow,delta=(dow-pt.dow+7)%7;
    var closed=pt.dow>=1&&pt.dow<=5?pt.h*60+pt.mi>=1020:(pt.dow===6?pt.h*60+pt.mi>=900:true);
    if(delta===0&&closed)delta=7;
    var d=new Date(pt.date.getFullYear(),pt.date.getMonth(),pt.date.getDate()+delta);
    inp.dataset.label=DAYS[dow]+', '+MON[d.getMonth()]+' '+d.getDate();
    var sm=$('small',inp.parentNode);if(sm)sm.textContent=MON[d.getMonth()]+' '+d.getDate();
  });
  var year=$('#year'),make=$('#make'),model=$('#model'),notes=$('#notes');
  function val(name){var r=$('input[name='+name+']:checked');return r}
  function vehicle(){return [year.value.trim(),make.value.trim(),model.value.trim()].filter(Boolean).join(' ')}
  function text(el,s,fallback){el.textContent=s||fallback||'\u2014'}
  function update(){
    text($('#sVeh'),vehicle());
    var s=val('svc'),d=val('day');
    text($('#sSvc'),s?s.value:'');
    text($('#sDay'),d?d.dataset.label+(d.dataset.dow==='6'?' (8 AM \u2013 3 PM)':' (8 AM \u2013 5 PM)'):'');
    text($('#sNotes'),notes.value.trim(),'None');
    var y=year.value.trim(),err=$('#vehErr');
    if(y&&!(/^\d{4}$/.test(y)&&+y>=1980&&+y<=2027)){err.hidden=false;err.textContent='Enter a 4-digit model year (1980\u20132027).';}else{err.hidden=true;}
  }
  function summaryText(){
    return 'Service request \u2014 Jalisco Auto Repair\nVehicle: '+(vehicle()||'(not entered)')+'\nService: '+val('svc').value+'\nPreferred drop-off: '+val('day').dataset.label+'\nNotes: '+(notes.value.trim()||'None')+'\nShop: (909) 874-7777';
  }
  $('#estForm').addEventListener('input',update);
  $('#estForm').addEventListener('change',update);
  $('#estForm').addEventListener('submit',function(e){e.preventDefault()});
  $('#copyReq').addEventListener('click',function(){
    var m=$('#copyMsg'),t=summaryText();
    function ok(){m.textContent='Summary copied. Paste it in a text or read it when you call.'}
    function fail(){m.textContent='Could not copy. Read the summary aloud when you call.'}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,fail)}else{fail()}
  });
  // service cards preselect
  $$('[data-pick]').forEach(function(a){a.addEventListener('click',function(){
    var r=$('input[name=svc][data-key="'+a.dataset.pick+'"]');if(r){r.checked=true;update();}
  });});
  update();
})();
