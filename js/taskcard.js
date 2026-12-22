/* Britland: "Your task for today" (English and Spanish sites).
   Option B (9 Dec 2026): a section inside the "Your next class" card (classday.js), in the same style:
   header "YOUR TASK FOR TODAY  ·  1 OF 3 DONE" and ONE row with the next activity not done yet (tap to open).
   Students with no upcoming class get the same section in a card of its own (#today), same look.
   The page defines window.BL_TASK(row) -> {L, es, allHref, items:[{k:'lc'|'gr'|'wb'|'rp', name, sub, href, done}]}. */
(function(){
'use strict';
var SV='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={
  gr:SV+'<path d="M4 5h11a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3z"/><path d="M8 9h6M8 13h6"/></svg>',
  wb:SV+'<path d="M5 4h10l4 4v12H5z"/><path d="M9 13l2 2 4-4"/></svg>',
  lc:SV+'<circle cx="12" cy="12" r="8"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
  ok:SV+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
IC.rp=IC.lc;
var AR='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-left:auto;flex:none;color:#d9ae3a"><path d="M5 12h13M13 7l5 5-5 5"/></svg>';
var TX={
  en:{head:'YOUR TASK FOR TODAY',of:'{0} OF {1} DONE',tap:'Tap to start',all:'All done for today!',allp:'You did every activity of Lesson {0}.',toRf:'TO REINFORCE',u1:'1 UNIT',uN:'{0} UNITS',uSub:'Unit {0} · level {1} of 3 · 5 exercises',about:'about {0} min',total:'Total for today: about {0} min',missed:'Missed class',old:'To catch up',ls:'Lesson '},
  pt:{head:'SUA TAREFA DE HOJE',of:'{0} DE {1} FEITAS',tap:'Toque para começar',all:'Tudo feito por hoje!',allp:'Você fez todas as atividades da Lição {0}.',toRf:'PARA REFORÇAR',u1:'1 UNIDADE',uN:'{0} UNIDADES',uSub:'Unidade {0} · nível {1} de 3 · 5 exercícios',about:'cerca de {0} min',total:'Total de hoje: cerca de {0} min',missed:'Aula perdida',old:'Para colocar em dia',ls:'Lição '},
  es:{head:'TU TAREA DE HOY',of:'{0} DE {1} HECHAS',tap:'Toca para empezar',all:'¡Todo hecho por hoy!',allp:'Hiciste todos los repasos hasta la Lección {0}.',toRf:'PARA REFORZAR',u1:'1 UNIDAD',uN:'{0} UNIDADES',uSub:'Unidad {0} · nivel {1} de 3 · 5 ejercicios',about:'unos {0} min',total:'Total de hoy: unos {0} min',missed:'Clase perdida',old:'Para ponerte al día',ls:'Lección '}};
function langOf(es){if(es)return 'es';var l=(window.I18N&&I18N.lang)||'en';return TX[l]?l:'en';}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function itemName(name,T){return String(name||'').replace(/^(Lesson Check|Grammar Exercises|Workbook)\s*·\s*Lesson\s+(\d+)$/,function(_,a,n){return a+' · '+T.ls+n;});}
/* inner HTML of the section (header + one row) */
function html(task){
  if(!task||!task.items)return '';
  var lg=langOf(task.es),T=TX[lg],it=task.items,dn=it.filter(function(x){return x.done;}).length,nx=it.filter(function(x){return !x.done;})[0];
  var h='<div class="k" style="display:flex;justify-content:space-between;gap:10px"><span>'+T.head+'</span>'+(nx&&it.length>1?'<span style="color:#d9ae3a">'+T.of.replace('{0}',dn).replace('{1}',it.length)+'</span>':'')+'</div>';
  var MIN={lc:5,gr:10,wb:10,rp:5};
  var sub=nx?(nx.sub==='Missed class'?T.missed:nx.sub==='Catch up'?T.old:(nx.sub||T.tap)):'';
  var nm=nx?(task.es?nx.name:itemName(nx.name,T)):'';
  if(nx)h+='<a class="song" href="'+esc(nx.href)+'"><span class="ic2">'+(IC[nx.k]||IC.lc)+'</span><span><b>'+esc(nm)+'</b><small>'+esc(sub)+'</small>'+(task.es?'':'<small class="tc-min" data-min="'+(MIN[nx.k]||5)+'" style="display:block;color:#d9ae3a">'+CK+'<span>'+esc(T.about.replace('{0}',MIN[nx.k]||5))+'</span></small>')+'</span>'+AR+'</a>';
  else h+='<a class="song" href="'+esc(task.allHref||'lessons.html')+'"><span class="ic2">'+IC.ok+'</span><span><b>'+T.all+'</b><small>'+T.allp.replace('{0}',task.L)+'</small></span>'+AR+'</a>';
  if(!task.es){h+='<div class="tc-rf" data-min="'+(nx?(MIN[nx.k]||5):0)+'"></div>';setTimeout(function(){loadRf();},500);}
  return h;
}
/* English only: units the student is reinforcing (grammar_my_reinforce) - written into every .tc-rf slot */
var CK='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
var RFI=SV+'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>';
var rfRows=null,rfBusy=false;
function minOf(lv){return lv>=3?4:lv===2?4:3;}
function fillRf(){
  var slots=document.querySelectorAll('.tc-rf');if(!slots.length||!rfRows)return;
  var lg=langOf(false),T=TX[lg];
  Array.prototype.forEach.call(slots,function(el){
    if(el.getAttribute('data-rf-lang')===lg||!rfRows.length)return;el.setAttribute('data-rf-lang',lg);
    var base=+el.getAttribute('data-min')||0,tot=base,h='<div class="k" style="margin-top:14px;display:flex;justify-content:space-between"><span>'+T.toRf+'</span><span style="color:#d9ae3a">'+(rfRows.length===1?T.u1:T.uN.replace('{0}',rfRows.length))+'</span></div>';
    rfRows.forEach(function(r){var m=minOf(r.level);tot+=m;
      h+='<a class="song" href="grammar-units.html?unit='+r.unit_number+'&tab=ex"><span class="ic2">'+RFI+'</span><span><b>'+esc(r.title)+'</b><small>'+T.uSub.replace('{0}',r.unit_number).replace('{1}',r.level)+'</small><small style="display:block;color:#d9ae3a">'+CK+'<span>'+T.about.replace('{0}',m)+'</span></small></span>'+AR+'</a>';});
    h+='<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px;font-size:.82rem;color:var(--muted)">'+CK+'<span>'+T.total.replace('{0}',tot)+'</span></div>';
    el.innerHTML=h;});
}
function loadRf(){
  if(rfRows){fillRf();return;}if(rfBusy)return;rfBusy=true;
  try{Promise.resolve(Gate.sb.rpc('grammar_my_reinforce')).then(function(r){rfRows=(r&&!r.error&&r.data)||[];fillRf();},function(){rfRows=[];});}catch(e){rfRows=[];}
}
/* stand-alone card (no upcoming class): same look as the next-class card */
function mount(box,task){
  if(!box||!task||window.BL_TASK_IN_CARD)return;
  try{if(window.ClassDay&&ClassDay.css)ClassDay.css();}catch(e){}
  box.setAttribute('data-noi18n','1');
  box.className='cd';box.innerHTML=html(task);box.hidden=false;loadRf();
  if(!box._tcBound){
    box._tcBound=1;
    function onLg(){if(!box.isConnected||window.BL_TASK_IN_CARD){window.removeEventListener('langchange',onLg);window.removeEventListener('uilang',onLg);return;}
      box.innerHTML=html(task);loadRf();}
    window.addEventListener('langchange',onLg);window.addEventListener('uilang',onLg);
  }
}
/* called by classday.js when the task goes inside the next-class card */
function inCard(){window.BL_TASK_IN_CARD=true;var b=document.getElementById('today');if(b){b.hidden=true;b.textContent='';}}
window.TaskCard={loadRf:loadRf,fillRf:fillRf,html:html,mount:mount,inCard:inCard};
})();
