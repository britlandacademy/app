/* Britland: "My Profile" as the student's paper record (ficha escolar), shared by EN and ES. v3.3.0
   Front: letterhead, photo 3x4 with stamp, typed name, and tabs Data / Payments / Settings inside the record.
   Back: the history (stages, exam grades and teacher comments in blue pen, certificates) plus the old Overview,
   Journey and Mistakes tabs. Built on top of account.html + profile2.js: the old panels are moved inside the record,
   so payments, receipts, grades and the journey keep working exactly as before.
   Data: rpc my_ficha (record number, exam grades, comments, make-up credits, ambassador code) and set_my_details. */
(function(){
'use strict';
if(!window.Gate||!Gate.start)return;
var ES=/\/espanol\//.test(location.pathname);
var $=function(id){return document.getElementById(id);};
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined&&x!==null)n.textContent=x;return n;}
function lg(){var l=(window.I18N&&I18N.lang)||((window.BL_COURSE&&BL_COURSE.uiLang)||(ES?'es':'en'));return l==='pt'||l==='es'?l:'en';}
var TX={
 rec:['Student record · Britland Academy · Reg. #','Ficha escolar · Britland Academy · Reg. #','Ficha escolar · Britland Academy · Reg. #'],
 back:['Back of the record · History','Verso da ficha · Histórico','Reverso de la ficha · Historial'],
 toBack:['My history','Meu histórico','Mi historial'],toFront:['Front','Frente','Frente'],
 fullName:["Student's full name",'Nome completo do aluno','Nombre completo del alumno'],
 stage:['Stage','Stage','Etapa'],lesson:['Lesson','Lição','Lección'],tz:['Time zone','Fuso horário','Huso horario'],
 photo:['Change photo','Trocar foto','Cambiar foto'],
 calT:['My lessons in my calendar','Minhas aulas no calendário','Mis clases en el calendario'],calTx:['Lessons show up there by themselves.','As aulas aparecem lá sozinhas.','Las clases aparecen allí solas.'],calDone:['Confirm in your calendar app.','Confirme no app de calendário.','Confirma en tu calendario.'],calFail:['Something went wrong. Try again.','Algo deu errado. Tente de novo.','Algo salió mal. Inténtalo de nuevo.'],
tData:['Data','Dados','Datos'],tPay:['Payments','Pagamentos','Pagos'],tSet:['Settings','Configurações','Ajustes'],
 tHist:['History','Histórico','Historial'],tOver:['Overview','Visão geral','Resumen'],tJour:['Journey','Jornada','Trayectoria'],tMis:['Mistakes','Erros','Errores'],
 curStage:['Current stage','Stage atual','Etapa actual'],makeup:['Make-up lessons','Aulas a repor','Clases por recuperar'],book:['Book in the Schedule','Marcar na Agenda','Reservar en la Agenda'],
 streak:['Streak','Ofensiva','Racha'],day:['day','dia','día'],days:['days','dias','días'],keep:['Keep it going','Continue assim','Sigue así'],
 since:['Student since','Aluno desde','Alumno desde'],
 contact:['Contact and social','Contato e redes sociais','Contacto y redes sociales'],
 wa:['WhatsApp','WhatsApp','WhatsApp'],city:['City / country','Cidade / país','Ciudad / país'],ig:['Instagram','Instagram','Instagram'],li:['LinkedIn','LinkedIn','LinkedIn'],bd:['Birthday','Aniversário','Cumpleaños'],
 goalSec:['My goal and preferred times','Meu objetivo e horários preferidos','Mi objetivo y horarios preferidos'],
 goal:[ES?'My Spanish goal':'My English goal',ES?'Meu objetivo com o espanhol':'Meu objetivo com o inglês',ES?'Mi objetivo con el español':'Mi objetivo con el inglés'],
 goalPh:['What do you want to achieve?','O que você quer alcançar?','¿Qué quieres lograr?'],
 times:['Best times for make-up lessons','Melhores horários para repor aulas','Mejores horarios para recuperar clases'],timesPh:['Days and times','Dias e horários','Días y horarios'],
 edit:['Edit my details','Editar meus dados','Editar mis datos'],save:['Save my details','Salvar meus dados','Guardar mis datos'],cancel:['Cancel','Cancelar','Cancelar'],
 saved:['Saved.','Salvo.','Guardado.'],
 /* avisos e erros ficam em portugues no app de ingles */
 failSave:['Não consegui salvar. Verifique a conexão e tente de novo.','Não consegui salvar. Verifique a conexão e tente de novo.','No se pudo guardar. Revisa la conexión e inténtalo de nuevo.'],
 amb:['Ambassador','Ambassador','Embajador'],code:['Your code','Seu código','Tu código'],friends:['Friends who joined','Amigos que entraram','Amigos que se unieron'],
 ambTx:['Share your code, follow your invites and rewards','Compartilhe seu código e acompanhe convites e recompensas','Comparte tu código y sigue tus invitaciones y recompensas'],
 ambOpen:['Open my Ambassador page','Abrir minha página Ambassador','Abrir mi página de Embajador'],
 appear:['Appearance','Aparência','Apariencia'],light:['Light','Claro','Claro'],dark:['Dark','Escuro','Oscuro'],auto:['Automatic (time of day)','Automático (pelo horário)','Automático (según la hora)'],
 size:['Text size','Tamanho do texto','Tamaño del texto'],sS:['Small','Pequeno','Pequeño'],sM:['Normal','Normal','Normal'],sL:['Large','Grande','Grande'],sX:['Extra large','Muito grande','Muy grande'],
 lang:['App language','Idioma do app','Idioma de la app'],
 priv:['Privacy and effects','Privacidade e efeitos','Privacidad y efectos'],rank:['Show me in the class ranking','Aparecer no ranking da turma','Aparecer en el ranking de la clase'],fx:['Sounds and animations','Sons e animações','Sonidos y animaciones'],
 tzSec:['Time zone','Fuso horário','Huso horario'],tzUse:['Lessons and notices use','Aulas e avisos usam','Clases y avisos usan'],
 acc:['Account','Conta','Cuenta'],test:['Test account','Conta de teste','Cuenta de prueba'],remeet:['Restart the chat with Leo','Recomeçar a conversa com o Leo','Reiniciar la charla con Leo'],email:['E-mail','E-mail','Correo'],
 journey:['My journey','Minha jornada','Mi trayectoria'],
 written:['Written exam','Prova escrita','Examen escrito'],cert:['Download certificate','Baixar certificado','Descargar certificado'],
 inprog:['In progress','Em andamento','En curso'],completed:['Completed','Concluído','Completado'],hours:['hours','horas','horas'],
 noHist:['Your stages will appear here as you finish them.','Seus estágios aparecem aqui conforme você os conclui.','Tus etapas aparecerán aquí a medida que las termines.'],
 stamp1:['STUDENT','ALUNO','ALUMNO'],stamp2:['ACTIVE','ATIVO','ACTIVO'],stamp3:['SINCE','DESDE','DESDE']
};
function t(k){var a=TX[k]||[k,k,k],l=lg();return l==='pt'?a[1]:l==='es'?a[2]:a[0];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function loc(){return {en:'en-GB',pt:'pt-BR',es:'es'}[lg()];}
function dt(s){if(!s)return '';var d=new Date(String(s).length<=10?s+'T12:00:00':s);return d.toLocaleDateString(loc(),{day:'2-digit',month:'short',year:'numeric'});}
var IC={
 flip:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7"/></svg>',
 cam:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 ext:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
 tick:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.8c1.6 1.4 3 3.2 4.3 5.3 2.6-5.3 6-9.6 10.7-13"/></svg>'
};
var WM='<span class="wmr" role="img" aria-label="Britland Academy"><span class="b"><svg style="aspect-ratio:1460.8/199.7"><use href="img/britland-wordmark.svg#bl-britland"/></svg></span><span class="a"><svg style="aspect-ratio:1090/139.9"><use href="img/britland-wordmark.svg#bl-academy"/></svg></span></span>';
function stampSVG(year){
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="fzpt" d="M 16,50 A 34,34 0 1,1 84,50"/><path id="fzpb" d="M 84,50 A 34,34 0 1,1 16,50"/></defs>'+
  '<circle cx="50" cy="50" r="46" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width="2.6" stroke-dasharray="18 1.4 26 1.1"/><circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" stroke-width="1.1"/>'+
  '<text font-family="Courier New,monospace" font-size="7.4" font-weight="900" letter-spacing="1.2" fill="currentColor"><textPath href="#fzpt" startOffset="50%" text-anchor="middle">BRITLAND · '+esc(t('stamp1'))+'</textPath></text>'+
  '<text x="50" y="54" text-anchor="middle" font-family="Courier New,monospace" font-size="11" font-weight="900" fill="currentColor">'+esc(t('stamp2'))+'</text>'+
  '<text font-family="Courier New,monospace" font-size="6.8" font-weight="800" letter-spacing="1" fill="currentColor"><textPath href="#fzpb" startOffset="50%" text-anchor="middle">'+esc(t('stamp3'))+' '+esc(year)+'</textPath></text></svg>';
}
var STG=((window.BL_COURSE&&BL_COURSE.stages)||(ES?[[1,16],[17,32],[33,52],[53,72],[73,92],[93,112]]:[[1,12],[13,27],[28,44],[45,63],[64,82],[83,101],[102,120],[121,138],[139,156],[157,174],[175,190],[191,206]])).filter(function(r){return r[0]<1000;});
function stageOf(l){l=+l||1;for(var i=0;i<STG.length;i++)if(l<=STG[i][1])return i+1;return STG.length;}

var S={me:null,sb:null,F:null,certs:[],streak:null,side:'front',ft:'data',bt:'hist',edit:false,built:false};
function low(){try{return document.documentElement.classList.contains('gx-lite')||document.documentElement.classList.contains('fx-off')||(window.BLLow&&BLLow())||matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}

/* ---------- build the record around the existing panels ---------- */
function build(){
  if(S.built)return;var main=$('main'),pp=$('p-p'),pg=$('p-g');if(!main||!pp||!pg)return;S.built=true;
  var wrap=el('div','fz'+(ES?' is-es':''));wrap.id='fz';
  wrap.innerHTML=
   '<div class="fz-flip" id="fz-flip">'+
    '<section class="fc fz-face" id="fz-fr" aria-labelledby="fz-name">'+
     '<div class="fz-tim" data-noi18n="1"><img src="img/britland-shield.svg" alt="" width="58" height="69">'+WM+'</div>'+
     '<div class="fz-meta" data-noi18n="1"><span id="fz-reg"></span><button type="button" class="fz-mini" data-flip="back"></button></div>'+
     '<div class="fz-hd" data-noi18n="1"><div class="fz-phw" id="fz-phw"><span class="fz-stg" id="fz-stg"></span><div class="fz-stamp" id="fz-stamp"></div></div>'+
      '<div class="fz-nm"><span class="fz-lbl" id="fz-lname"></span><div class="fz-nmr"><h2 id="fz-name"></h2></div><small id="fz-sl"></small><small id="fz-tz"></small></div></div>'+
     '<div class="fz-tabs" role="tablist" id="fz-ft" data-noi18n="1"></div>'+
     '<div class="fz-pane" id="fz-data" role="tabpanel" data-noi18n="1"></div>'+
     '<div class="fz-pane" id="fz-pay" role="tabpanel" hidden></div>'+
     '<div class="fz-pane" id="fz-set" role="tabpanel" data-noi18n="1" hidden></div>'+
    '</section>'+
    '<section class="fc fz-face" id="fz-bk" hidden>'+
     '<div class="fz-meta" data-noi18n="1"><span id="fz-bkt"></span><button type="button" class="fz-mini" data-flip="front"></button></div>'+
     '<div class="fz-tabs" role="tablist" id="fz-bt" data-noi18n="1"></div>'+
     '<div class="fz-pane" id="fz-hist" role="tabpanel" data-noi18n="1"></div>'+
     '<div class="fz-pane" id="fz-g" role="tabpanel" hidden></div>'+
     '<div class="fz-pane" id="fz-j" role="tabpanel" hidden></div>'+
     '<div class="fz-pane" id="fz-m" role="tabpanel" hidden></div>'+
    '</section>'+
   '</div>';
  main.insertBefore(wrap,main.firstChild);
  /* the real photo button (opens the existing picture picker) goes into the 3x4 frame */
  var ed=$('edav');if(ed){ed.setAttribute('aria-label',t('photo'));var cam=ed.querySelector('.cam');if(cam)cam.innerHTML=IC.cam;$('fz-phw').insertBefore(ed,$('fz-phw').firstChild);}
  /* the old panels move inside the record and keep working */
  $('fz-pay').appendChild(pp);$('fz-g').appendChild(pg);
  ['j','m'].forEach(function(k){var p=$('p-'+k);if(p)$('fz-'+k).appendChild(p);});
  main.classList.add('fz-on');
  /* display name pencil (same editor as before) */
  try{if(window.DisplayName)DisplayName.mount({sb:S.sb,me:S.me,el:$('fz-name')});}catch(e){}
  wrap.addEventListener('click',onClick);
  wrap.addEventListener('keydown',onKey);
  window.addEventListener('langchange',function(){paint();});
  if(location.hash==='#payments'||/^#recibo-\d+$/.test(location.hash))S.ft='pay';
  if(location.hash==='#journey'){S.side='back';S.bt='j';}
  paint();showSide(S.side,true);
  load();
}
function load(){
  var crs=ES?'es':'en';
  S.sb.rpc('my_ficha',{p_course:crs}).then(function(r){if(r&&!r.error&&r.data){S.F=r.data;paint();}},function(){});
  S.sb.from('certificates').select('id,student_name,stage,hours,exam_pct,distinction,completed_on,revoked').order('stage',{ascending:true}).then(function(r){if(r&&!r.error){S.certs=(r.data||[]).filter(function(c){return !c.revoked;});paintHist();}},function(){});
  (Gate.once?Gate.once('my_streak',function(){return S.sb.rpc('my_streak');}):S.sb.rpc('my_streak')).then(function(r){var s=r&&r.data;if(s){S.streak=s.cur||0;paintData();}},function(){});
}

/* ---------- painting ---------- */
function paint(){paintHead();paintTabs();paintData();paintSet();paintHist();}
function paintHead(){
  var me=S.me,F=S.F||{},l=+me.lessons_upto||1,st=stageOf(l);
  $('fz-reg').textContent=t('rec')+String(F.reg||'').padStart(4,'0');
  $('fz-bkt').textContent=t('back');
  document.querySelector('#fz-fr [data-flip]').innerHTML=IC.flip+'<span>'+esc(t('toBack'))+'</span>';
  document.querySelector('#fz-bk [data-flip]').innerHTML=IC.flip+'<span>'+esc(t('toFront'))+'</span>';
  $('fz-lname').textContent=t('fullName');
  var nm=$('fz-name');if(!nm.firstChild||nm.firstChild.nodeType===3){nm.textContent='';nm.appendChild(document.createTextNode(me.display_name||me.name||''));}
  else nm.firstChild.textContent=me.display_name||me.name||'';
  $('fz-sl').textContent=t('stage')+' '+st+' · '+t('lesson')+' '+l;
  $('fz-tz').textContent=t('tz')+': '+(me.tz||'—');
  $('fz-stg').textContent=st;
  var y=me.created_at?new Date(me.created_at).getFullYear():'';
  $('fz-stamp').innerHTML=me.status==='approved'||me.is_admin?stampSVG(y):'';
}
function tabBtns(box,list,cur,side){
  box.textContent='';list.forEach(function(x){var b=el('button','',x[1]);b.type='button';b.setAttribute('role','tab');b.setAttribute('data-'+side,x[0]);b.id='fz-tab-'+x[0];
    b.setAttribute('aria-selected',String(cur===x[0]));b.tabIndex=cur===x[0]?0:-1;box.appendChild(b);});
}
var FT=function(){return [['data',t('tData')],['pay',t('tPay')],['set',t('tSet')]];};
var BT=function(){return [['hist',t('tHist')],['g',t('tOver')],['j',t('tJour')],['m',t('tMis')]];};
function paintTabs(){
  tabBtns($('fz-ft'),FT(),S.ft,'ft');tabBtns($('fz-bt'),BT(),S.bt,'bt');
  ['data','pay','set'].forEach(function(k){$('fz-'+k).hidden=k!==S.ft;$('fz-'+k).setAttribute('aria-labelledby','fz-tab-'+k);});
  ['hist','g','j','m'].forEach(function(k){$('fz-'+k).hidden=k!==S.bt;$('fz-'+k).setAttribute('aria-labelledby','fz-tab-'+k);});
  /* the moved sections are always visible inside their pane */
  ['g','j','m','p'].forEach(function(k){var p=$('p-'+k);if(p)p.hidden=false;});
}
function fld(k,v,lab,ph,type){
  var ta=k==='goal_text'||k==='pref_times',mx=k==='goal_text'?300:k==='pref_times'?200:k==='linkedin'?160:80;
  var at=' id="fz-f-'+k+'" data-k="'+k+'" placeholder="'+esc(S.edit?ph:'—')+'" maxlength="'+mx+'"'+(S.edit?'':' readonly')+
    (k==='phone'?' inputmode="tel" autocomplete="tel"':'')+(k==='city'?' autocomplete="address-level2"':'');
  return '<div class="fz-fld"><label class="fz-lbl" for="fz-f-'+k+'">'+esc(lab)+'</label>'+
    (ta?'<textarea rows="2"'+at+'>'+esc(v)+'</textarea>':'<input type="'+(type||'text')+'" value="'+esc(v)+'"'+at+'>')+'</div>';
}
function paintData(){
  var box=$('fz-data');if(!box)return;var me=S.me,F=S.F||{},l=+me.lessons_upto||1,st=stageOf(l),rg=STG[st-1]||[1,1];
  var pc=Math.max(0,Math.min(100,Math.round((l-rg[0]+1)/(rg[1]-rg[0]+1)*100)));
  var since=me.created_at?new Date(me.created_at).toLocaleDateString(loc(),{month:'short',year:'numeric'}):'—';
  var cr=F.credits!=null?F.credits:'—',sk=S.streak;
  var h='<div class="fz-stats">'+
   '<div><span class="fz-lbl">'+esc(t('curStage'))+'</span><b>'+esc(t('stage'))+' '+st+' · L'+l+'</b><div class="fz-bar"><i style="width:'+pc+'%"></i></div></div>'+
   '<div><span class="fz-lbl">'+esc(t('makeup'))+'</span><b>'+esc(cr)+'</b>'+(+cr>0?'<a class="fz-go" href="index.html#agenda">'+esc(t('book'))+'</a>':'')+'</div>'+
   '<div><span class="fz-lbl">'+esc(t('streak'))+'</span><b>'+(sk==null?'—':sk+' '+(sk===1?t('day'):t('days')))+'</b>'+(sk?'<small>'+esc(t('keep'))+'</small>':'')+'</div>'+
   '<div><span class="fz-lbl">'+esc(t('since'))+'</span><b>'+esc(since)+'</b></div></div>'+
   '<div class="fz-sec"><h3>'+esc(t('contact'))+'</h3>'+
    fld('phone',me.phone||'',t('wa'),'+00 00 0000-0000','tel')+fld('city',me.city||me.ref_city||'',t('city'),t('city'))+fld('instagram',me.instagram||'',t('ig'),'@')+fld('linkedin',me.linkedin||'',t('li'),'linkedin.com/in/…')+
    fld('birthday',me.birthday?String(me.birthday).slice(0,10):'',t('bd'),'',S.edit?'date':'text')+'</div>'+
   '<div class="fz-sec"><h3>'+esc(t('goalSec'))+'</h3>'+fld('goal_text',me.goal_text||'',t('goal'),t('goalPh'))+fld('pref_times',me.pref_times||'',t('times'),t('timesPh'))+'</div>'+
   '<div class="fz-edit">'+(S.edit?'<button type="button" class="fz-mini" data-act="cancel">'+esc(t('cancel'))+'</button><button type="button" class="fz-mini gold" data-act="save">'+esc(t('save'))+'</button>':'<button type="button" class="fz-mini" data-act="edit">'+esc(t('edit'))+'</button>')+'</div>'+
   '<p class="fz-msg" id="fz-msg" role="status" aria-live="polite"></p>';
  var nb=+String(me.birthday||'').slice(0,4)===1920;   /* the year was not given (Gate.BD_NOYEAR) */
  if(!S.edit&&me.birthday){h=h.replace('value="'+esc(String(me.birthday).slice(0,10))+'"','value="'+esc(nb?new Date(String(me.birthday).slice(0,10)+'T12:00:00').toLocaleDateString(loc(),{day:'2-digit',month:'long'}):dt(me.birthday))+'"');}
  box.innerHTML=h;S.bd=null;var bi=$('fz-f-birthday');
  if(S.edit&&bi&&window.Gate&&Gate.bdPick){S.bd=Gate.bdPick(String(me.birthday||'').slice(0,10));bi.replaceWith(S.bd.row);}
}
function ck(group,val,label,on,radio){return '<button type="button" role="'+(radio?'radio':'checkbox')+'" aria-checked="'+(!!on)+'" data-g="'+group+'" data-v="'+val+'"><span class="box">'+(on?IC.tick:'')+'</span>'+esc(label)+'</button>';}
/* same subscription feed as the calendar card shown after booking (js/agenda.js) */
var CAL={google:'Google',apple:'Apple',outlook:'Outlook'},FEED='https://isrvmwebubjcvzxkorpf.supabase.co/functions/v1/cal-feed?t=';
function calK(){try{return localStorage.getItem('bl-cal-sub')==='1'?localStorage.getItem('bl-cal'):'';}catch(e){return '';}}
function subCal(k){
  var msg=$('fz-calmsg');function fail(){if(msg)msg.textContent=t('calFail');}
  S.sb.rpc('my_cal_feed').then(function(r){var tk=r&&r.data;if(!tk)return fail();
    var h=FEED+tk,w=h.replace(/^https:/,'webcal:');
    var u=k==='google'?'https://calendar.google.com/calendar/r?cid='+encodeURIComponent(w):k==='outlook'?'https://outlook.live.com/calendar/0/addfromweb?url='+encodeURIComponent(h)+'&name=Britland%20Academy':w;
    try{localStorage.setItem('bl-cal-sub','1');localStorage.setItem('bl-cal',k);}catch(e){}
    if(k==='apple'||!window.open(u,'_blank','noopener'))location.href=u;
    if(msg)msg.textContent=t('calDone');},fail);
}
function paintSet(drawn){
  var box=$('fz-set');if(!box)return;var me=S.me,th=Gate.theme?Gate.theme():'auto',sz=Gate.sizeIdx?Gate.sizeIdx():1,L=lg();
  var fxOn=window.BLFX?BLFX.on():true,rk=me.show_in_ranking!==false;
  var langs=ES?[['es','Español'],['pt','Português'],['en','English']]:[['en','English'],['pt','Português'],['es','Español']];
  box.innerHTML=
   '<div class="fz-sec"><h3>'+esc(t('appear'))+'</h3><div class="fz-ck" role="radiogroup" aria-label="'+esc(t('appear'))+'">'+ck('theme','light',t('light'),th==='light',1)+ck('theme','dark',t('dark'),th==='dark',1)+ck('theme','auto',t('auto'),th==='auto',1)+'</div></div>'+
   '<div class="fz-sec"><h3>'+esc(t('size'))+'</h3><div class="fz-ck" role="radiogroup" aria-label="'+esc(t('size'))+'">'+ck('size','0',t('sS'),sz===0,1)+ck('size','1',t('sM'),sz===1,1)+ck('size','2',t('sL'),sz===2,1)+ck('size','3',t('sX'),sz>=3,1)+'</div></div>'+
   (window.I18N&&I18N.setUi?'<div class="fz-sec"><h3>'+esc(t('lang'))+'</h3><div class="fz-ck" role="radiogroup" aria-label="'+esc(t('lang'))+'">'+langs.map(function(x){return ck('lang',x[0],x[1],L===x[0],1);}).join('')+'</div></div>':'')+
   '<div class="fz-sec"><h3>'+esc(t('priv'))+'</h3><div class="fz-ck">'+ck('rank','1',t('rank'),rk)+ck('fx','1',t('fx'),fxOn)+'</div></div>'+
   (ES?'':'<div class="fz-sec"><h3>'+esc(t('calT'))+'</h3><div class="fz-fld">'+esc(t('calTx'))+'<div class="fz-cal">'+['google','apple','outlook'].map(function(k){return '<button type="button" data-cal="'+k+'" aria-pressed="'+(calK()===k)+'">'+CAL[k]+'</button>';}).join('')+'</div><small id="fz-calmsg" role="status"></small></div></div>')+
   '<div class="fz-sec"><h3>'+esc(t('tzSec'))+'</h3><div class="fz-fld r"><span>'+esc(t('tzUse'))+'</span><b>'+esc(me.tz||'—')+'</b></div></div>'+
   '<div class="fz-sec"><h3>'+esc(t('acc'))+'</h3><div class="fz-fld r"><span>'+esc(t('email'))+'</span><b style="overflow-wrap:anywhere">'+esc(me.email||'')+'</b></div></div>'+
   (me.is_test&&!ES?'<div class="fz-sec"><h3>'+esc(t('test'))+'</h3><button type="button" class="fz-mini gold" style="margin:11px" data-act="remeet">'+esc(t('remeet'))+'</button></div>':'');
  Array.prototype.forEach.call(box.querySelectorAll('[data-cal]'),function(b){b.onclick=function(){subCal(b.getAttribute('data-cal'));};});
  if(drawn){var b=box.querySelector('[data-g="'+drawn[0]+'"][data-v="'+drawn[1]+'"] .box svg');if(b)b.classList.add('drawn');}
}
function paintHist(){
  var box=$('fz-hist');if(!box||!S.me)return;var me=S.me,F=S.F||{},l=+me.lessons_upto||1,cur=stageOf(l),first=Math.max(1,Math.min(cur,+me.start_stage||1));
  var ex={},cm={},ce={};(F.exams||[]).forEach(function(x){ex[x.stage]=x;});(F.comments||[]).forEach(function(x){cm[x.stage]=x.comment;});S.certs.forEach(function(c){ce[c.stage]=c;});
  var bar='';for(var s=first;s<=cur;s++)bar+='<span class="'+(s<cur||ce[s]?'done':'now')+'">'+esc(t('stage'))+' '+s+'</span>';
  var since=me.created_at?new Date(me.created_at).toLocaleDateString(loc(),{month:'short',year:'numeric'}):'';
  var h='<div class="fz-tl"><span class="fz-lbl">'+esc(t('journey'))+'</span><div class="fz-tlbar">'+bar+'</div>'+(since?'<small>'+esc(t('since'))+' '+esc(since)+'</small>':'')+'</div>';
  for(var k=cur;k>=first;k--){
    var e=ex[k],c=ce[k],now=k===cur&&!c,sub=[];
    if(c&&c.completed_on)sub.push(t('completed')+' '+dt(c.completed_on)+(c.hours?' · '+c.hours+' '+t('hours'):''));
    else if(now)sub.push(t('inprog')+' · '+t('lesson')+' '+l);
    var g=e&&e.max>0?'<span class="g"><span class="fz-bic">'+Math.round(e.pts)+'/'+Math.round(e.max)+'</span><small>'+esc(t('written'))+'</small></span>':(c&&c.exam_pct!=null?'<span class="g"><span class="fz-bic">'+Math.round(c.exam_pct)+'%</span></span>':'');
    h+='<div class="fz-st'+(now?' now':'')+'"><span class="n">'+k+'</span><span class="t"><b>'+esc(t('stage'))+' '+k+'</b>'+(sub.length?'<small>'+esc(sub.join(' · '))+'</small>':'')+
     (c?'<button type="button" class="fz-go" data-cert="'+k+'">'+esc(t('cert'))+'</button>':'')+(cm[k]?'<span class="tc fz-bic">'+esc(cm[k])+'</span>':'')+'</span>'+g+'</div>';
  }
  box.innerHTML=h;
}
function paintAmb(){
  var pay=$('fz-pay');if(!pay)return;var a=(S.F&&S.F.ambassador)||null,old=$('fz-amb');if(old)old.remove();
  var d=el('div','fz-sec');d.id='fz-amb';d.setAttribute('data-noi18n','1');
  d.innerHTML='<h3>'+esc(t('amb'))+'</h3>'+(a&&a.code?'<div class="fz-fld r"><span>'+esc(t('code'))+'</span><b style="letter-spacing:.08em">'+esc(a.code)+'</b></div><div class="fz-fld r"><span>'+esc(t('friends'))+'</span><span class="fz-bic" style="font-size:22px">'+esc(a.friends||0)+'</span></div>':'')+
   '<div class="fz-fld r"><span>'+esc(t('ambTx'))+'</span><a class="fz-go" href="https://www.britlandacademy.co.uk/ambassador" target="_blank" rel="noopener">'+esc(t('ambOpen'))+' ↗</a></div>';
  pay.appendChild(d);
}

/* ---------- flip ---------- */
function showSide(side,instant){
  var fr=$('fz-fr'),bk=$('fz-bk'),fl=$('fz-flip');S.side=side;
  function swap(){fr.hidden=side!=='front';bk.hidden=side!=='back';if(side==='back')openBack(S.bt);}
  if(instant||low()||!fl.animate){swap();if(!instant){var f=side==='back'?bk:fr,b=f.querySelector('[data-flip]');if(b)b.focus();}return;}
  var a=fl.animate([{transform:'perspective(1600px) rotateY(0deg)'},{transform:'perspective(1600px) rotateY(90deg)'}],{duration:230,easing:'cubic-bezier(.55,0,.75,.4)'});
  a.onfinish=function(){swap();var b=fl.animate([{transform:'perspective(1600px) rotateY(-90deg)'},{transform:'perspective(1600px) rotateY(0deg)'}],{duration:300,easing:'cubic-bezier(.22,.82,.26,1)'});
    b.onfinish=function(){var f=side==='back'?bk:fr,x=f.querySelector('[data-flip]');if(x)x.focus({preventScroll:true});};};
  var top=$('fz').getBoundingClientRect().top;if(top<0)window.scrollBy({top:top-12,behavior:low()?'auto':'smooth'});
}
function openBack(k){
  S.bt=k;
  /* Journey and Mistakes are drawn by profile2.js the first time their old tab is clicked */
  if(k==='j'||k==='m'){var ob=$('t-'+k);if(ob)ob.click();}
  paintTabs();
}

/* ---------- events ---------- */
function onClick(e){
  var b=e.target.closest('button,a');if(!b||!$('fz').contains(b))return;
  if(b.hasAttribute('data-flip')){showSide(b.getAttribute('data-flip'));return;}
  if(b.hasAttribute('data-ft')){S.ft=b.getAttribute('data-ft');if(S.ft==='pay')paintAmb();paintTabs();return;}
  if(b.hasAttribute('data-bt')){openBack(b.getAttribute('data-bt'));return;}
  var act=b.getAttribute('data-act');
  if(act==='edit'){S.edit=true;paintData();var f=$('fz-data').querySelector('[data-k]');if(f)f.focus();return;}
  if(act==='cancel'){S.edit=false;paintData();return;}
  if(act==='save'){save(b);return;}
  if(act==='remeet'){b.disabled=true;S.sb.rpc('reset_my_intro').then(function(r){if(r&&r.error){b.disabled=false;if(window.BL_DLG)BL_DLG.alert(t('failSave'),{title:'Não salvo'});return;}location.href='index.html?meet=1';},function(){b.disabled=false;});return;}
  if(b.hasAttribute('data-cert')){var c=S.certs.filter(function(x){return String(x.stage)===b.getAttribute('data-cert');})[0];
    if(c&&window.Certificate&&!b.disabled){b.disabled=true;Promise.resolve(Certificate.download({cert:c,lang:ES?'es':'en',base:ES?'../':''})).then(function(){b.disabled=false;},function(){b.disabled=false;});}return;}
  var g=b.getAttribute('data-g');if(g)setOpt(g,b.getAttribute('data-v'));
}
function onKey(e){
  var tl=e.target.closest('[role=tablist]');if(!tl||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
  var bs=[].slice.call(tl.querySelectorAll('[role=tab]')),i=bs.indexOf(e.target);if(i<0)return;e.preventDefault();
  var n=bs[(i+(e.key==='ArrowRight'?1:bs.length-1))%bs.length];n.click();var m=$(n.id);if(m)m.focus();
}
function setOpt(g,v){
  var me=S.me;
  if(g==='theme'&&Gate.setTheme)Gate.setTheme(v);
  else if(g==='size'&&Gate.setSize)Gate.setSize(+v);
  else if(g==='lang'&&window.I18N&&I18N.setUi){I18N.setUi(v);try{window.dispatchEvent(new CustomEvent('uilang',{detail:v}));}catch(e){}}
  else if(g==='fx'&&window.BLFX){BLFX.set(!BLFX.on());}
  else if(g==='rank'){var nv=me.show_in_ranking===false;me.show_in_ranking=nv;
    S.sb.rpc('set_my_ranking',{p_show:nv}).then(function(r){if(r&&r.error){me.show_in_ranking=!nv;paintSet();if(window.BL_DLG)BL_DLG.alert(t('failSave'),{title:'Não salvo'});}},function(){me.show_in_ranking=!nv;paintSet();});}
  paintSet([g,v]);
}
function save(btn){
  var box=$('fz-data'),me=S.me,v={};box.querySelectorAll('[data-k]').forEach(function(i){v[i.getAttribute('data-k')]=i.value.trim();});
  if(S.bd)v.birthday=S.bd.get();
  if(S.bd&&!v.birthday&&!S.bd.empty()){var mp=$('fz-msg');if(mp){mp.className='fz-msg';mp.textContent=S.bd.why();}S.bd.focus();return;}
  var bd=v.birthday&&/^\d{4}-\d{2}-\d{2}$/.test(v.birthday)?v.birthday:null;
  if(bd&&bd!==String(me.birthday||'').slice(0,10)&&window.Gate&&Gate.bdOk&&!Gate.bdOk(bd)){var mb=$('fz-msg'),ib=$('fz-f-birthday');if(mb){mb.className='fz-msg';mb.textContent=ES?'Revisa la fecha de nacimiento.':'Confira a data de nascimento.';}if(ib)ib.focus();return;}
  btn.disabled=true;
  S.sb.rpc('set_my_details',{p_phone:v.phone,p_city:v.city,p_instagram:v.instagram,p_linkedin:v.linkedin,p_birthday:bd,p_goal:v.goal_text,p_times:v.pref_times}).then(function(r){
    if(r&&r.error)throw r.error;
    ['phone','city','instagram','linkedin','goal_text','pref_times'].forEach(function(k){me[k]=v[k]||null;});me.birthday=bd;
    S.edit=false;paintData();var m=$('fz-msg');if(m){m.className='fz-msg ok';m.textContent=t('saved');}
  }).catch(function(){btn.disabled=false;var m=$('fz-msg');if(m){m.className='fz-msg';m.textContent=t('failSave');}});
}

/* ---------- Leo shows the record at the end of his conversation (js/leo-meet.js) ---------- */
function leoTour(){
  try{history.replaceState(null,'',location.pathname);}catch(e){}
  var s=document.createElement('script'),n=0;s.src='js/leo-meet.js?v='+(window.BL_VERSION||'1');
  s.onload=function(){(function wait(){if(!S.F&&++n<20)return setTimeout(wait,250);
    var l=+S.me.lessons_upto||1;LeoMeet.tour({name:S.me.name,fresh:stageOf(l)===1&&!((S.F||{}).exams||[]).length&&!S.certs.length,ficha:{show:showSide,tab:openBack}});})();};
  document.head.appendChild(s);
}
/* ---------- boot: after account.html and profile2.js have drawn their panels ---------- */
var st0=Gate.start;
Gate.start=function(o,cb){return st0.call(Gate,o,function(ctx){
  var r=cb(ctx);
  S.sb=Gate.sb;S.me=ctx.profile||{};
  setTimeout(function(){try{build();}catch(e){console.error('ficha',e);}if(location.hash==='#leo'&&!ES)leoTour();},0);
  return r;});};
})();
