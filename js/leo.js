/* Leo IA. "Dúvidas da escola" (todos os alunos) + modos de estudo do plano VIP. Chama a função leo-chat. */
(function(){
'use strict';
var LG='en';try{var LK=(window.BL_COURSE&&BL_COURSE.langKey)||'callan-lang';LG=localStorage.getItem(LK+'-ui')||localStorage.getItem(LK)||'en';}catch(e){} /* idioma escolhido no menu (i18n.js grava em <chave>-ui) */
if(!/^(en|pt|es)$/.test(LG))LG='en';
var T={
 sub:{en:'Your assistant',pt:'Seu assistente',es:'Tu asistente'},
 hi:{pt:'Oi! Tem alguma dúvida sobre a escola ou o app? Pode perguntar.'},
 left:{en:'{n} messages left today',pt:'{n} mensagens restantes hoje',es:'Te quedan {n} mensajes hoy'},
 left1:{en:'1 message left today',pt:'1 mensagem restante hoje',es:'Te queda 1 mensaje hoy'},
 qleft:{en:'{n} questions left today',pt:'{n} perguntas restantes hoje',es:'Te quedan {n} preguntas hoy'},
 qleft1:{en:'1 question left today',pt:'1 pergunta restante hoje',es:'Te queda 1 pregunta hoy'},
 ph:{en:'Ask Leo…',pt:'Pergunte ao Leo…',es:'Pregunta a Leo…'},
 back:{en:'Back',pt:'Voltar',es:'Volver'},
 dots:{pt:'Leo está pensando…'},
 nolimit:{pt:'Você usou todas as mensagens de hoje. O Leo volta amanhã!'},
 noq:{pt:'Você já fez todas as perguntas de hoje. Amanhã o Leo responde de novo!'},
 noplan:{pt:'Este modo faz parte do plano VIP Intensive. Fale com o seu professor para saber mais.'},
 err:{pt:'Não consegui responder agora. Tente de novo em instantes.'},
 yay:{pt:'Sua resposta chegou! Dá uma olhada aqui embaixo.'},
 team:{en:'Team answer',pt:'Resposta da equipe',es:'Respuesta del equipo'},
 wait:{en:'Waiting for the team',pt:'Aguardando a equipe',es:'Esperando al equipo'},
 start:{escola:'Oi! Tem alguma dúvida sobre a escola ou o app? Pode perguntar.',duvida:'Pode perguntar! Qual é a sua dúvida de inglês?',conversa:'Vamos conversar em inglês! Escreva a primeira frase e eu respondo.',corrigir:'Cole aqui o seu texto ou exercício e eu corrijo para você.',objetivo:'Qual é o seu objetivo com o inglês? Eu monto um caminho de estudo com você.'}
};
var SEC={financeiro:{en:'Finance team',pt:'Setor financeiro',es:'Departamento financiero'},pedagogico:{en:'Teaching team',pt:'Setor pedagógico',es:'Departamento pedagógico'},
 secretaria:{en:'School office',pt:'Secretaria',es:'Secretaría'},suporte:{en:'Technical support',pt:'Suporte técnico',es:'Soporte técnico'},
 comercial:{en:'Sales team',pt:'Setor comercial',es:'Departamento comercial'},marketing:{en:'Marketing team',pt:'Setor de marketing',es:'Departamento de marketing'},
 ouvidoria:{en:'Feedback team',pt:'Ouvidoria',es:'Defensoría del alumno'}};
var ESC=['escola',{en:'School questions',pt:'Dúvidas da escola',es:'Dudas sobre la escuela'},{en:'Lessons, payments, the app and exams',pt:'Aulas, pagamentos, app e provas',es:'Clases, pagos, la app y exámenes'},'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>'];
var MODES=[
 ['duvida',{en:'Ask a question',pt:'Tirar dúvida',es:'Resolver duda'},{en:'Grammar, words, anything',pt:'Gramática, palavras, tudo',es:'Gramática, palabras, todo'},'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1-1.5 2"/><path d="M12 17h.01"/>'],
 ['conversa',{en:'Chat',pt:'Conversar',es:'Conversar'},{en:'Practice talking with Leo',pt:'Praticar com o Leo',es:'Practica con Leo'},'<path d="M4 5h16v11H9l-5 4z"/>'],
 ['corrigir',{en:'Fix my text',pt:'Corrigir texto',es:'Corregir texto'},{en:'Texts and exercises',pt:'Textos e exercícios',es:'Textos y ejercicios'},'<path d="M4 20l1-4L16 5a2 2 0 013 3L8 19z"/><path d="M14 7l3 3"/>'],
 ['objetivo',{en:'My goal',pt:'Meu objetivo',es:'Mi objetivo'},{en:'A plan for what you need',pt:'Um plano para o seu objetivo',es:'Un plan para tu meta'},'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>']
];
var IC_FW='<path d="M14 5l6 6-6 6"/><path d="M20 11H9a5 5 0 00-5 5v3"/>',IC_WAIT='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',IC_TEAM='<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4a3 3 0 010 6"/><path d="M18 14c1.8.8 3 2.6 3 6"/>';
function $(i){return document.getElementById(i);}
function tx(k,n){var o=T[k],s=o[LG]||o.pt||o.en;return n!=null?s.replace('{n}',n):s;}
function L(o){return o[LG]||o.pt||o.en;}
var mode=null,busy=false,sb=null,vip=false,vipLeft=null,qLeft=null,histDone={};
function showCount(){var c=$('count'),n=mode==='escola'?qLeft:vipLeft;if(n==null){c.hidden=true;return;}c.hidden=false;
  c.textContent=mode==='escola'?(n===1?tx('qleft1'):tx('qleft',n)):(n===1?tx('left1'):tx('left',n));}
function note(s){var n=$('note');n.textContent=s;n.hidden=!s;}
/* reações do Leo: pose grande no topo + carinha ao lado de cada resposta */
var IMG='img/leo/',FACE={faq:'f-proud',novo:'f-proud',pessoal:'f-wow',professor:'f-think',team:'open',err:'sad',vip:'open',dots:'f-think'};
var POSE={faq:'c-thumb',novo:'c-thumb',pessoal:'c-wow',professor:'c-side',err:'c-worry',sleep:'c-sleep',busy:'j1-calm',hi:'c-wave',idle:'c-think'};
function still(){var h=document.documentElement;return h.classList.contains('low')||h.classList.contains('fx-off')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
var jt=[];
function pose(n,say){jt.forEach(clearTimeout);jt=[];var im=document.querySelector('.lbig');if(!im)return;
  if(say)$('hi').textContent=say;
  if(im.getAttribute('src')!==IMG+n+'.webp'){im.src=IMG+n+'.webp';if(!still()){im.classList.remove('pop');void im.offsetWidth;im.classList.add('pop');}}}
function jump(say){if(say)$('hi').textContent=say;
  if(still()){pose('j3-air');return;}
  pose('j2-crouch');var im=document.querySelector('.lbig');im.classList.remove('pop');
  jt=[setTimeout(function(){im.src=IMG+'j3-air.webp';},120),setTimeout(function(){im.src=IMG+'j4-land.webp';},400),
      setTimeout(function(){im.src=IMG+'j2-crouch.webp';},540),setTimeout(function(){im.src=IMG+'j3-air.webp';},640),setTimeout(function(){im.src=IMG+'j4-land.webp';},900)];}
function add(cls,t,face){var d=document.createElement('div');d.className='msg '+cls;d.textContent=t;var el=d;
  if(face){el=document.createElement('div');el.className='lrow';var im=document.createElement('img');im.className='lav';im.src=IMG+face+'.webp';im.alt='';im.width=44;im.height=44;el.appendChild(im);el.appendChild(d);d._row=el;}
  $('chat').appendChild(el);$('chat').hidden=false;el.scrollIntoView({block:'end',behavior:'smooth'});return d;}
function kill(d){(d._row||d).remove();}
function badge(d,ic,t,cls){var b=document.createElement('span');b.className='fw'+(cls?' '+cls:'');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg>';b.appendChild(document.createTextNode(t));d.appendChild(b);}
function addTeam(t){var d=add('leo team','',FACE.team);var h=document.createElement('b');h.className='tm';h.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC_TEAM+'</svg>';h.appendChild(document.createTextNode(tx('team')));d.appendChild(h);d.appendChild(document.createTextNode(t));}
function addForward(t,sector,open){var d=add('leo',t,FACE.professor);if(sector&&SEC[sector])badge(d,IC_FW,L(SEC[sector]));if(open)badge(d,IC_WAIT,tx('wait'),'wt');}
function clearChat(){$('chat').innerHTML='';$('chat').hidden=true;}
function loadEscola(){
  sb.from('faq_questions').select('id,q,a,kind,status,sector,teacher_answer,created_at').order('id',{ascending:false}).limit(30).then(function(h){var m=h&&h.data&&h.data.slice().reverse();if(mode!=='escola')return;
    clearChat();var fresh=false,seen=[];try{seen=JSON.parse(localStorage.getItem('leo-seen-team')||'[]');}catch(e){}
    (m||[]).forEach(function(x){add('me',x.q||'');
      if(x.kind==='professor'){addForward(x.a||'',x.sector,x.status==='aberta');if(x.status==='respondida'&&x.teacher_answer){addTeam(x.teacher_answer);if(seen.indexOf(x.id)<0){fresh=true;seen.push(x.id);}}}
      else add('leo',x.a||'',FACE[x.kind]||FACE.faq);});
    if(fresh){try{localStorage.setItem('leo-seen-team',JSON.stringify(seen.slice(-60)));}catch(e){}jump(tx('yay'));}},function(){});}
function loadVip(){sb.functions.invoke('leo-chat',{body:{action:'history'}}).then(function(h){var m=h&&h.data&&h.data.items;if(mode==='escola'||!mode)return;
  clearChat();(m||[]).forEach(function(x){if(x.role==='user')add('me',x.content||'');else add('leo',x.content||'',FACE.vip);});},function(){});}
function pick(m){
  if(m!=='escola'&&!vip){note(tx('noplan'));return;}
  var was=mode;mode=m;note('');
  [].forEach.call(document.querySelectorAll('.mode'),function(b){b.classList.toggle('on',b.dataset.m===m);});
  pose(m==='escola'?'c-wave':'c-think',T.start[m]);$('bar').hidden=false;showCount();
  if(m==='escola'){if(was!=='escola')loadEscola();if(qLeft===0)note(tx('noq'));}
  else{if(!was||was==='escola')loadVip();if(vipLeft===0){note(tx('nolimit'));$('bar').hidden=true;}}
  $('inp').focus();}
function send(e){e.preventDefault();var t=$('inp').value.trim();if(!t||busy)return;if(!mode)pick('escola');
  var m=mode,esc=m==='escola';
  busy=true;$('send').disabled=true;$('inp').value='';add('me',t);var w=add('leo dots',tx('dots'),FACE.dots);pose(POSE.busy,T.start[m]);
  sb.functions.invoke('leo-chat',{body:esc?{action:'escola',text:t}:{text:t,mode:m}}).then(function(r){
    kill(w);var d=r&&r.data,er=r&&r.error;
    if(d&&d.ok){
      if(esc){if(d.kind==='professor')addForward(d.reply,d.sector,true);else add('leo',d.reply,FACE[d.kind]||FACE.faq);qLeft=d.left;pose(POSE[d.kind]||POSE.faq);}
      else{add('leo',d.reply,FACE.vip);vipLeft=d.left;pose(POSE.idle);}
      showCount();return;}
    var st=er&&er.context&&er.context.status;
    if(st===429){pose(POSE.sleep);if(esc){qLeft=0;note(tx('noq'));}else{vipLeft=0;note(tx('nolimit'));$('bar').hidden=true;}showCount();}
    else if(st===403&&!esc){pose(POSE.idle);note(tx('noplan'));$('bar').hidden=true;}
    else{add('leo',tx('err'),FACE.err);pose(POSE.err);}
  }).catch(function(){kill(w);add('leo',tx('err'),FACE.err);pose(POSE.err);}).then(function(){busy=false;$('send').disabled=false;});}
function card(m,locked,wide){return '<button type="button" class="mode'+(wide?' wide':'')+(locked?' lock':'')+'" data-m="'+m[0]+'"'+(locked?' aria-disabled="true"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+m[3]+'</svg><b>'+L(m[1])+(locked?' <i class="vp">VIP</i>':'')+'</b><span>'+L(m[2])+'</span></button>';}
function drawModes(){$('modes').innerHTML=card(ESC,false,true)+MODES.map(function(m){return card(m,!vip);}).join('');}
function init(){sb=Gate.sb;
  $('sub').textContent=tx('sub');$('hi').textContent=tx('hi');$('inp').placeholder=tx('ph');$('back').setAttribute('aria-label',tx('back'));
  drawModes();
  $('modes').addEventListener('click',function(e){var b=e.target.closest('.mode');if(b)pick(b.dataset.m);});
  $('bar').addEventListener('submit',send);
  $('inp').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('bar').requestSubmit();}});
  if(!still())['j1-calm','j2-crouch','j3-air','j4-land','c-thumb'].forEach(function(n){new Image().src=IMG+n+'.webp';});
  pick('escola');
  // ao voltar para o app (por exemplo, pelo aviso de resposta), recarrega as dúvidas
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&mode==='escola'&&!busy)loadEscola();});
  sb.functions.invoke('leo-chat',{body:{action:'status'}}).then(function(r){var d=r&&r.data;
    if(!d||d.ok===false)return;
    vip=true;vipLeft=d.left!=null?d.left:Math.max(0,(d.limit||0)-(d.used||0));drawModes();
    [].forEach.call(document.querySelectorAll('.mode'),function(b){b.classList.toggle('on',b.dataset.m===mode);});
  },function(){});}
Gate.start({kinds:[],attempts:[]},init);
})();
