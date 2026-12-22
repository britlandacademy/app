/* Leo IA. "Dúvidas da escola" (todos os alunos) + modos de estudo do plano VIP. Chama a função leo-chat. */
(function(){
'use strict';
function getLang(){
  var g='';
  try{
    if(window.I18N&&I18N.lang&&/^(en|pt|es)$/.test(I18N.lang))return I18N.lang;
    var LK=(window.BL_COURSE&&BL_COURSE.langKey)||'callan-lang';
    g=localStorage.getItem(LK+'-ui')||localStorage.getItem(LK)||'en';
  }catch(e){}
  return /^(en|pt|es)$/.test(g)?g:'en';
}
var LG=getLang();
var T={
 sub:{en:'Your assistant',pt:'Seu assistente',es:'Tu asistente'},
 hi:{en:'Hi! Have a question about the school or the app? Just ask.',pt:'Oi! Tem alguma dúvida sobre a escola ou o app? Pode perguntar.',es:'¡Hola! ¿Tienes alguna duda sobre la escuela o la app? Pregúntame.'},
 left:{en:'{n} messages left today',pt:'{n} mensagens restantes hoje',es:'Te quedan {n} mensajes hoy'},
 left1:{en:'1 message left today',pt:'1 mensagem restante hoje',es:'Te queda 1 mensaje hoy'},
 qleft:{en:'{n} questions left today',pt:'{n} perguntas restantes hoje',es:'Te quedan {n} preguntas hoy'},
 qleft1:{en:'1 question left today',pt:'1 pergunta restante hoje',es:'Te queda 1 pregunta hoy'},
 ph:{en:'Ask Leo…',pt:'Pergunte ao Leo…',es:'Pregunta a Leo…'},
 back:{en:'Back',pt:'Voltar',es:'Volver'},
 send:{en:'Send',pt:'Enviar',es:'Enviar'},
 modeLbl:{en:'Mode: ',pt:'Modo: ',es:'Modo: '},
 dots:{en:'Leo is thinking…',pt:'Leo está pensando…',es:'Leo está pensando…'},
 nolimit:{en:'You have used all your messages for today. Leo will be back tomorrow!',pt:'Você usou todas as mensagens de hoje. O Leo volta amanhã!',es:'Usaste todos tus mensajes de hoy. ¡Leo vuelve mañana!'},
 noq:{en:'You have asked all your questions for today. Leo will answer again tomorrow!',pt:'Você já fez todas as perguntas de hoje. Amanhã o Leo responde de novo!',es:'Ya hiciste todas tus preguntas de hoy. ¡Mañana Leo responde de nuevo!'},
 noplan:{en:'This mode is part of the VIP Intensive plan. Talk to your teacher to learn more.',pt:'Este modo faz parte do plano VIP Intensive. Fale com o seu professor para saber mais.',es:'Este modo forma parte del plan VIP Intensive. Habla con tu profesor para saber más.'},
 err:{en:'I could not reply right now. Please try again in a moment.',pt:'Não consegui responder agora. Tente de novo em instantes.',es:'No pude responder ahora. Inténtalo de nuevo en unos instantes.'},
 yay:{en:'Your answer has arrived! Have a look here.',pt:'Sua resposta chegou! Dá uma olhada aqui.',es:'¡Tu respuesta llegó! Échale un vistazo aquí.'},
 team:{en:'Team answer',pt:'Resposta da equipe',es:'Respuesta del equipo'},
 wait:{en:'Waiting for the team',pt:'Aguardando a equipe',es:'Esperando al equipo'},
 start:{
  escola:{en:'Hi! Have a question about the school or the app? Just ask.',pt:'Oi! Tem alguma dúvida sobre a escola ou o app? Pode perguntar.',es:'¡Hola! ¿Tienes alguna duda sobre la escuela o la app? Pregúntame.'},
  duvida:{en:'Go ahead! What is your language question?',pt:'Pode perguntar! Qual é a sua dúvida de idioma?',es:'¡Adelante! ¿Cuál es tu duda de idioma?'},
  conversa:{en:'Let\u2019s practise chatting! Write your first sentence and I will reply.',pt:'Vamos praticar conversação! Escreva a primeira frase e eu respondo.',es:'¡Practiquemos conversación! Escribe tu primera frase y te respondo.'},
  corrigir:{en:'Paste your text or exercise here and I will correct it for you.',pt:'Cole aqui o seu texto ou exercício e eu corrijo para você.',es:'Pega aquí tu texto o ejercicio y lo corrijo para ti.'},
  objetivo:{en:'What is your goal? Let\u2019s build a study path together.',pt:'Qual é o seu objetivo? Eu monto um caminho de estudo com você.',es:'¿Cuál es tu meta? Armamos un camino de estudio juntos.'},
  warmup:{en:'Ready for your 2-minute warm-up? Tap below and I will ask 3 quick review questions!',pt:'Pronto para o aquecimento de 2 minutos? Toque abaixo e eu faço 3 perguntas rápidas de revisão!',es:'¿Listo para tu calentamiento de 2 minutos? ¡Toca abajo y te haré 3 preguntas rápidas de repaso!'}
 }
};
var SEC={financeiro:{en:'Finance team',pt:'Setor financeiro',es:'Departamento financiero'},pedagogico:{en:'Teaching team',pt:'Setor pedagógico',es:'Departamento pedagógico'},
 secretaria:{en:'School office',pt:'Secretaria',es:'Secretaría'},suporte:{en:'Technical support',pt:'Suporte técnico',es:'Soporte técnico'},
 comercial:{en:'Sales team',pt:'Setor comercial',es:'Departamento comercial'},marketing:{en:'Marketing team',pt:'Setor de marketing',es:'Departamento de marketing'},
 ouvidoria:{en:'Feedback team',pt:'Ouvidoria',es:'Defensoría del alumno'}};
var GO_MAP={
 payments:{en:'account.html#payments',es:'espanol/account.html#payments',lbl:{en:'Open Payments',pt:'Abrir Pagamentos',es:'Abrir Pagos'}},
 home:{en:'index.html',es:'espanol/index.html',lbl:{en:'Open Home & Schedule',pt:'Abrir Início e Agenda',es:'Abrir Inicio y Agenda'}},
 'class':{en:'class.html',es:'espanol/class.html',lbl:{en:'Open Live Class',pt:'Abrir Sala de Aula',es:'Abrir Clase en Vivo'}},
 lessons:{en:'lessons.html',es:'espanol/lessons.html',lbl:{en:'Open Lessons',pt:'Abrir Lições',es:'Abrir Lecciones'}},
 audio:{en:'lessons.html',es:'espanol/lessons.html',lbl:{en:'Open Audio',pt:'Abrir Áudios',es:'Abrir Audios'}},
 exercises:{en:'exercises.html',es:'espanol/exercicios.html',lbl:{en:'Open Exercises',pt:'Abrir Exercícios',es:'Abrir Ejercicios'}},
 grammar:{en:'grammar-units.html',es:'espanol/gramatica.html',lbl:{en:'Open Grammar',pt:'Abrir Gramática',es:'Abrir Gramática'}},
 workbook:{en:'workbook.html',es:'espanol/workbook.html',lbl:{en:'Open Workbook',pt:'Abrir Workbook',es:'Abrir Workbook'}},
 exam:{en:'exam.html',es:'espanol/exam.html',lbl:{en:'Open Exams',pt:'Abrir Provas',es:'Abrir Exámenes'}},
 account:{en:'account.html',es:'espanol/account.html',lbl:{en:'Open Account',pt:'Abrir Minha Conta',es:'Abrir Mi Cuenta'}},
 check:{en:'check.html',es:'espanol/check.html',lbl:{en:'Open Lesson Checks',pt:'Abrir Lesson Checks',es:'Abrir Ejercicios de Repaso'}},
 dele:{en:'espanol/dele.html',es:'espanol/dele.html',lbl:{en:'Open DELE Prep',pt:'Abrir Preparação DELE',es:'Abrir Preparación DELE'}},
 ambassador:{en:'https://www.britlandacademy.co.uk/ambassador.html',es:'https://www.britlandacademy.co.uk/ambassador.html',lbl:{en:'Open Ambassador Program',pt:'Abrir Programa Embaixador',es:'Abrir Programa Embajador'}},
 tips:{en:'index.html#dicas',es:'espanol/index.html#dicas',lbl:{en:'Open Weekly Tips',pt:'Abrir Dicas da Semana',es:'Abrir Consejos de la Semana'}}
};
var IC_GO='<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>';
var ESC=['escola',{en:'School questions',pt:'Dúvidas da escola',es:'Dudas sobre la escuela'},{en:'Lessons, payments, the app and exams',pt:'Aulas, pagamentos, app e provas',es:'Clases, pagos, la app y exámenes'},'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>'];
var MODES=[
 ['duvida',{en:'Ask a question',pt:'Tirar dúvida',es:'Resolver duda'},{en:'Grammar, words, anything',pt:'Gramática, palavras, tudo',es:'Gramática, palabras, todo'},'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1-1.5 2"/><path d="M12 17h.01"/>'],
 ['warmup',{en:'2-min Warm-up',pt:'Aquecimento 2 min',es:'Calentamiento 2 min'},{en:'3 quick review questions before class',pt:'3 perguntas rápidas antes da aula',es:'3 preguntas rápidas antes de clase'},'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'],
 ['conversa',{en:'Chat',pt:'Conversar',es:'Conversar'},{en:'Practice talking with Leo',pt:'Praticar com o Leo',es:'Practica con Leo'},'<path d="M4 5h16v11H9l-5 4z"/>'],
 ['corrigir',{en:'Fix my text',pt:'Corrigir texto',es:'Corregir texto'},{en:'Texts and exercises',pt:'Textos e exercícios',es:'Textos y ejercicios'},'<path d="M4 20l1-4L16 5a2 2 0 013 3L8 19z"/><path d="M14 7l3 3"/>'],
 ['objetivo',{en:'My goal',pt:'Meu objetivo',es:'Mi objetivo'},{en:'A plan for what you need',pt:'Um plano para o seu objetivo',es:'Un plan para tu meta'},'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>']
];
var QUICK={
 escola:[
  {en:'Where did I stop?',pt:'Onde parei?',es:'¿Dónde me quedé?'},
  {en:'Next lesson',pt:'Minha próxima aula',es:'Mi próxima clase'},
  {en:'Payments',pt:'Pagamentos',es:'Pagos'},
  {en:'My exam',pt:'Minha prova',es:'Mi examen'},
  {en:'When is the school break?',pt:'Quando é o recesso?',es:'¿Cuándo es el receso?'},
  {en:'How do I pay the monthly fee?',pt:'Como pago a mensalidade?',es:'¿Cómo pago la mensualidad?'}
 ],
 warmup:[
  {en:'Start 3-question warm-up',pt:'Começar aquecimento de 3 perguntas',es:'Empezar calentamiento de 3 preguntas'}
 ],
 duvida:[
  {en:'Explain my current lesson',pt:'Explicar minha lição atual',es:'Explicar mi lección actual'},
  {en:'Difference between two words',pt:'Diferença entre duas palavras',es:'Diferencia entre dos palabras'}
 ],
 conversa:[
  {en:'Start a simple conversation',pt:'Começar uma conversa simples',es:'Empezar una conversación sencilla'}
 ]
};
var PED_QUICK={
 escola:{en:'What should I review?',pt:'O que devo revisar?',es:'¿Qué debo repasar?'},
 warmup:{en:'Warm-up on my recent mistakes',pt:'Aquecer meus erros recentes',es:'Calentar mis errores recientes'},
 duvida:{en:'Explain my recent mistakes',pt:'Explicar meus erros recentes',es:'Explicar mis errores recientes'},
 conversa:{en:'Practise my weak points in chat',pt:'Praticar meus pontos fracos conversando',es:'Practicar mis puntos débiles conversando'}
};
var ALL_MODES=[ESC].concat(MODES);
var IC_FW='<path d="M14 5l6 6-6 6"/><path d="M20 11H9a5 5 0 00-5 5v3"/>',IC_WAIT='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',IC_TEAM='<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4a3 3 0 010 6"/><path d="M18 14c1.8.8 3 2.6 3 6"/>';
function $(i){return document.getElementById(i);}
function tx(k,n){var o=T[k],s=o[LG]||o.pt||o.en;return n!=null?s.replace('{n}',n):s;}
function L(o){return (o&&(o[LG]||o.pt||o.en))||'';}
function modeObj(m){for(var i=0;i<ALL_MODES.length;i++)if(ALL_MODES[i][0]===m)return ALL_MODES[i];return ESC;}
var mode=null,busy=false,sb=null,vip=false,freeModes={duvida:true,warmup:true},vipLeft=null,warmupLeft=null,qLeft=null,pedFocus=null;
function canUse(m){return m==='escola'||vip||!!freeModes[m];}
function getGoStore(){try{return JSON.parse(localStorage.getItem('leo-go-map')||'{}');}catch(e){return {};}}
function saveGo(id,d){if(!id||!d||!d.go)return;try{var m=getGoStore();m[String(id)]={go:d.go,mock:!!d.mock,unit:d.unit||null,unitTitle:d.unitTitle||null,tab:d.tab||null,lesson:d.lesson||null,course:d.course||null};var ks=Object.keys(m);if(ks.length>80)ks.slice(0,ks.length-80).forEach(function(k){delete m[k];});localStorage.setItem('leo-go-map',JSON.stringify(m));}catch(e){}}
function showCount(){var c=$('count'),n=mode==='escola'?qLeft:(mode==='warmup'&&!vip?warmupLeft:vipLeft);if(!c)return;if(n==null){c.hidden=true;return;}c.hidden=false;
  var mob=window.innerWidth<=540,lg=lang();
  if(mob){c.textContent=n+' '+(lg==='pt'?'rest.':lg==='es'?'rest.':'left');}
  else{c.textContent=mode==='escola'?(n===1?tx('qleft1'):tx('qleft',n)):(n===1?tx('left1'):tx('left',n));}}
function note(s){var n=$('note');if(!n)return;n.textContent=s;n.hidden=!s;}
function scrollChat(){var c=$('chat');if(c)c.scrollTop=c.scrollHeight;}
/* reações do Leo: pose grande no palco + carinha ao lado de cada resposta */
var IMG='img/leo/',FACE={faq:'f-proud',novo:'f-proud',pessoal:'f-wow',professor:'f-think',team:'open',err:'sad',vip:'open',dots:'f-think'};
var POSE={faq:'c-thumb',novo:'c-thumb',pessoal:'c-wow',professor:'c-side',err:'c-worry',sleep:'c-sleep',wake:'c-wake',busy:'c-think',hi:'c-wave',idle:'c-think'};
var ES_VARIANTS={'c-book':1,'c-crown':1,'c-sleep':1,'c-think':1,'c-thumb':1,'c-worry':1,'c-wake':1,'c-drag':1};
function isEsLeo(){return /[?&]es=1/.test(location.search)||(window.Gate&&Gate.profile&&/^es/i.test(String(Gate.profile.course||'')));}
function poseSrc(n){return IMG+(isEsLeo()&&ES_VARIANTS[n]?n+'-es':n)+'.webp';}
function still(){var h=document.documentElement;return h.classList.contains('low')||h.classList.contains('fx-off')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
var jt=[],curPoseName='c-wave',typeT=0,petT=0;
function getTailEl(){
  var wr=document.querySelector('.lbig-wrap');if(!wr)return null;
  var tl=wr.querySelector('.lbig-tail');
  if(!tl){tl=document.createElement('img');tl.className='lbig-tail';tl.alt='';tl.src=IMG+'c-wave-tail.webp';wr.insertBefore(tl,wr.firstChild);}
  return tl;
}
function setStageMood(m){
  var wr=document.querySelector('.lbig-wrap');if(!wr)return;
  wr.classList.remove('listening','thinking','happy');
  if(m&&!still()){void wr.offsetWidth;wr.classList.add(m);}
}
function pose(n,say){jt.forEach(clearTimeout);jt=[];var im=document.querySelector('.lbig');if(!im)return;
  curPoseName=n;
  if(say)$('hi').textContent=say;
  var useTail=(n==='c-wave'&&!isEsLeo());
  var tl=getTailEl();
  if(tl)tl.style.display=useTail?'block':'none';
  var next=useTail?(IMG+'c-wave-body.webp'):poseSrc(n);
  if(im.getAttribute('src')!==next){im.src=next;if(!still()){var cls=n==='c-wake'?'wake':'pop';im.classList.remove('pop','wake');void im.offsetWidth;im.classList.add(cls);}}}
/* Hide duplicate inner back button whenever gate.js renders the global top bar */
(function(){function syncBar(){if(document.querySelector('.g-bar,.g-back,.g-nav'))document.body.classList.add('leo-has-gbar');}
  syncBar();setTimeout(syncBar,300);setTimeout(syncBar,1000);})();
function jump(say){if(say)$('hi').textContent=say;
  if(still()){pose('j3-air');return;}
  pose('j2-crouch');var im=document.querySelector('.lbig');im.classList.remove('pop');
  jt=[setTimeout(function(){im.src=IMG+'j3-air.webp';},120),setTimeout(function(){im.src=IMG+'j4-land.webp';},400),
      setTimeout(function(){im.src=IMG+'j2-crouch.webp';},540),setTimeout(function(){im.src=IMG+'j3-air.webp';},640),setTimeout(function(){im.src=IMG+'j4-land.webp';},900)];}
function add(cls,t,face){var d=document.createElement('div');d.className='msg '+cls;d.textContent=t;var el=d;
  if(face){el=document.createElement('div');el.className='lrow';var im=document.createElement('img');im.className='lav';im.src=IMG+face+'.webp';im.alt='';im.width=40;im.height=40;el.appendChild(im);el.appendChild(d);d._row=el;}
  $('chat').appendChild(el);scrollChat();return d;}
function kill(d){(d._row||d).remove();}
function badge(d,ic,t,cls){var b=document.createElement('span');b.className='fw'+(cls?' '+cls:'');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg>';b.appendChild(document.createTextNode(t));d.appendChild(b);}
function addTeam(t){var d=add('leo team','',FACE.team);var h=document.createElement('b');h.className='tm';h.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC_TEAM+'</svg>';h.appendChild(document.createTextNode(tx('team')));d.appendChild(h);d.appendChild(document.createTextNode(t));}
function addForward(t,sector,open){var d=add('leo',t,FACE.professor);if(sector&&SEC[sector])badge(d,IC_FW,L(SEC[sector]));if(open)badge(d,IC_WAIT,tx('wait'),'wt');return d;}
function addGo(d,k,crs,ex){var g=k&&GO_MAP[k];if(!g||!d)return;var es=crs==='es'||(window.Gate&&Gate.profile&&/^es/i.test(String(Gate.profile.course||'')));var href=es?g.es:g.en,lbl=L(g.lbl);if(k==='grammar'&&ex&&ex.unit){var tb=ex.tab==='th'?'th':'ex';href=es?'espanol/gramatica.html?unit='+encodeURIComponent(ex.unit)+'&tab='+(tb==='th'?'t':'e'):'grammar-units.html?unit='+encodeURIComponent(ex.unit)+'&tab='+tb;var uLbl={en:'Unit '+ex.unit+(tb==='th'?' · Theory':' · Exercises'),pt:'Unidade '+ex.unit+(tb==='th'?' · Teoria':' · Exercícios'),es:'Unidad '+ex.unit+(tb==='th'?' · Teoría':' · Ejercicios')};lbl=L(uLbl)+(ex.unitTitle?' ('+ex.unitTitle+')':'');}else if(k==='exam'&&ex&&ex.mock){href=es?'espanol/exam.html?mock=1':'exam.html?mock=1';lbl=L({en:'Practice Mock Exam',pt:'Treinar no Simulado',es:'Practicar Simulacro'});}else if(ex&&ex.lesson&&(k==='lessons'||k==='workbook'||k==='check'||(k==='exercises'&&!es))){href=href.split('?')[0]+'?lesson='+encodeURIComponent(ex.lesson);var lmap={lessons:{en:'Lessons · Lesson ',pt:'Lições · Lição ',es:'Lecciones · Lección '},exercises:{en:'Exercises · Lesson ',pt:'Exercícios · Lição ',es:'Ejercicios · Lección '},workbook:{en:'Workbook · Lesson ',pt:'Workbook · Lição ',es:'Workbook · Lección '},check:{en:'Lesson Check · Lesson ',pt:'Lesson Check · Lição ',es:'Repaso · Lección '}};lbl=L(lmap[k])+ex.lesson;}var a=document.createElement('a');a.className='lgo';a.href=href;if(/^https?:/i.test(href)){a.target='_blank';a.rel='noopener';}a.appendChild(document.createTextNode(lbl));a.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true">'+IC_GO+'</svg>');d.appendChild(a);}
function clearChat(){$('chat').innerHTML='';}
function loadEscola(){
  if(window.LeoActs&&LeoActs.active())return;
  sb.from('faq_questions').select('id,q,a,kind,status,sector,teacher_answer,created_at').order('id',{ascending:false}).limit(30).then(function(h){var m=h&&h.data&&h.data.slice().reverse();if(mode!=='escola'||(window.LeoActs&&LeoActs.active()))return;
    clearChat();var fresh=false,seen=[];try{seen=JSON.parse(localStorage.getItem('leo-seen-team')||'[]');}catch(e){}
    var gm=getGoStore();
    (m||[]).forEach(function(x){add('me',x.q||'');var b=null;
      if(x.kind==='professor'){b=addForward(x.a||'',x.sector,x.status==='aberta');if(x.status==='respondida'&&x.teacher_answer){addTeam(x.teacher_answer);if(seen.indexOf(x.id)<0){fresh=true;seen.push(x.id);}}}
      else b=add('leo',window.LeoActs?LeoActs.fix(x.a||''):x.a||'',FACE[x.kind]||FACE.faq);
      var sg=gm[String(x.id)];if(sg&&sg.go&&!(window.LeoActs&&LeoActs.fix(x.a||'')!==(x.a||'')))addGo(b,sg.go,sg.course,sg);});
    scrollChat();
    if(fresh){try{localStorage.setItem('leo-seen-team',JSON.stringify(seen.slice(-60)));}catch(e){}jump(tx('yay'));}},function(){});}
function loadVip(){var m=mode;sb.functions.invoke('leo-chat',{body:{action:'history',mode:m}}).then(function(h){var xs=h&&h.data&&h.data.items;if(mode!==m)return;
  clearChat();(xs||[]).forEach(function(x){if(x.role==='user')add('me',x.content||'');else add('leo',x.content||'',FACE.vip);});scrollChat();},function(){});}
function drawQuick(){var q=$('quick');if(!q)return;q.classList.toggle('wrap',mode==='escola');var base=(QUICK[mode]||[]).slice(),pq=(pedFocus&&pedFocus.hasMemory)?PED_QUICK[mode]:null;if(pq){if(mode==='warmup')base.push(pq);else base.unshift(pq);}q.innerHTML='';var acts=(mode==='escola'&&window.LeoActs)?LeoActs.chips():[];acts.forEach(function(a){var b=document.createElement('button');b.type='button';b.className='qchip qact';b.textContent=a.label;b.onclick=function(){if(!busy){a.run();foldQuick(false);}};q.appendChild(b);});if(!base.length&&!acts.length){q.hidden=true;return;}q.hidden=false;base.forEach(function(it){var b=document.createElement('button');b.type='button';b.className='qchip';b.textContent=L(it);b.onclick=function(){askText(b.textContent);foldQuick(false);};q.appendChild(b);});foldQuick(false);}
/* Celular, "Duvidas da escola": cinco atalhos principais em duas linhas; o resto abre no "Mais". No computador ficam todos. */
var QMORE={en:['More','Less'],pt:['Mais','Menos'],es:['Más','Menos']},QNARROW=window.matchMedia?matchMedia('(max-width:640px)'):{matches:false};
function foldQuick(open){var q=$('quick');if(!q||q.hidden)return;
  var old=q.querySelector('.qmore'),had=old&&document.activeElement===old;if(old)old.remove();
  var all=[].slice.call(q.children);all.forEach(function(b,i){if(!b.dataset.i)b.dataset.i=i;b.hidden=false;});
  all.sort(function(a,b){return a.dataset.i-b.dataset.i;}).forEach(function(b){q.appendChild(b);});
  if(mode!=='escola'||!QNARROW.matches||all.length<6)return;
  var acts=q.querySelectorAll('.qact'),find=function(o){return all.filter(function(b){return b.textContent===L(o);})[0];},Q=QUICK.escola;
  var main=[acts[0],find(Q[0]),find(Q[2]),find(Q[1]),acts[1]].filter(Boolean);
  main.concat(all.filter(function(b){return main.indexOf(b)<0;})).forEach(function(b){q.appendChild(b);b.hidden=!open&&main.indexOf(b)<0;});
  var m=document.createElement('button');m.type='button';m.className='qchip qmore';m.setAttribute('aria-expanded',open?'true':'false');
  m.innerHTML='<span>'+(QMORE[LG]||QMORE.pt)[open?1:0]+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(open?'M6 9l6 6 6-6':'M6 15l6-6 6 6')+'"/></svg>';
  m.onclick=function(){foldQuick(!open);};q.appendChild(m);
  /* palavras mais longas em outro idioma: tira do fim ate caber em duas linhas */
  if(!open)while(main.length>2&&m.offsetTop-main[0].offsetTop>main[0].offsetHeight*1.8)main.pop().hidden=true;
  if(had)m.focus();}
if(QNARROW.addEventListener)QNARROW.addEventListener('change',function(){foldQuick(false);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){var m=document.querySelector('#quick .qmore');if(!m||m.getAttribute('aria-expanded')==='false')foldQuick(false);});
function updatePoseTag(){var pt=$('poseTag');if(pt&&mode)pt.textContent=tx('modeLbl')+L(modeObj(mode)[1]);}
function applyChrome(){
  LG=getLang();
  $('sub').textContent=tx('sub');$('inp').placeholder=tx('ph');
  $('back').setAttribute('aria-label',tx('back'));$('send').setAttribute('aria-label',tx('send'));
  drawModes();drawQuick();
  if(mode){
    [].forEach.call(document.querySelectorAll('.mpill'),function(b){var on=b.dataset.m===mode;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
    $('hi').textContent=L(T.start[mode]);
    updatePoseTag();
  }else{$('hi').textContent=tx('hi');}
  showCount();
}
function pick(m){
  if(!canUse(m)){note(tx('noplan'));pose('c-side');return;}
  var was=mode;mode=m;note('');if(window.LeoActs)LeoActs.end();
  [].forEach.call(document.querySelectorAll('.mpill'),function(b){var on=b.dataset.m===m;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
  if(m==='escola'&&!still()){pose('c-wake',L(T.start[m]));jt.push(setTimeout(function(){pose('c-wave');},780));}
  else{pose(m==='escola'?'c-wave':'c-think',L(T.start[m]));}
  updatePoseTag();drawQuick();
  $('bar').hidden=false;showCount();
  if(m==='escola'){if(was!=='escola')loadEscola();if(qLeft===0)note(tx('noq'));}
  else{if(was!==m)loadVip();var lf=(m==='warmup'&&!vip)?warmupLeft:vipLeft;if(lf===0){note(tx('nolimit'));$('bar').hidden=true;}}
  $('inp').focus();}
function askText(t){t=String(t||'').trim();if(!t||busy)return;if(!mode)pick('escola');
  var act=mode==='escola'&&window.LeoActs&&LeoActs.intent(t);if(act){add('me',t);LeoActs.start(act);scrollChat();return;}if(window.LeoActs)LeoActs.end();
  var m=mode,esc=m==='escola';
  busy=true;$('send').disabled=true;clearTimeout(typeT);add('me',t);var w=add('leo dots',tx('dots'),FACE.dots);pose(POSE.busy,L(T.start[m]));setStageMood('thinking');
  sb.functions.invoke('leo-chat',{body:esc?{action:'escola',text:t}:{text:t,mode:m}}).then(function(r){
    kill(w);var d=r&&r.data,er=r&&r.error;
    if(d&&d.ok){
      if(esc){var rt=window.LeoActs?LeoActs.fix(d.reply):d.reply,fixed=rt!==d.reply;var b=d.kind==='professor'?addForward(rt,d.sector,true):add('leo',rt,FACE[d.kind]||FACE.faq);if(d.go&&!fixed){addGo(b,d.go,d.course,d);saveGo(d.id,d);}qLeft=d.left;pose(POSE[d.kind]||POSE.faq);}
      else{add('leo',d.reply,FACE.vip);if(m==='warmup'&&!vip)warmupLeft=d.left;else vipLeft=d.left;pose(POSE.idle);}
      showCount();setStageMood('happy');clearTimeout(petT);petT=setTimeout(function(){setStageMood('');},850);return;}
    var st=er&&er.context&&er.context.status;
    if(st===429){pose(POSE.sleep);if(esc){qLeft=0;note(tx('noq'));}else{if(m==='warmup'&&!vip)warmupLeft=0;else vipLeft=0;note(tx('nolimit'));$('bar').hidden=true;}showCount();}
    else if(st===403&&!esc){pose(POSE.idle);note(tx('noplan'));$('bar').hidden=true;}
    else{add('leo',tx('err'),FACE.err);pose(POSE.err);}
  }).catch(function(){kill(w);add('leo',tx('err'),FACE.err);pose(POSE.err);}).then(function(){busy=false;$('send').disabled=false;var wr=document.querySelector('.lbig-wrap');if(wr&&wr.classList.contains('thinking'))setStageMood('');});}
function send(e){e.preventDefault();var t=$('inp').value.trim();if(!t||busy)return;$('inp').value='';askText(t);}
function card(m,locked){return '<button type="button" role="tab" class="mpill'+(locked?' lock':'')+'" data-m="'+m[0]+'"'+(locked?' aria-disabled="true"':'')+' aria-selected="false" title="'+L(m[2])+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+m[3]+'</svg><span>'+L(m[1])+'</span>'+(locked?'<i class="vp">VIP</i>':'')+'</button>';}
function drawModes(){$('modes').innerHTML=card(ESC,false)+MODES.map(function(m){return card(m,!canUse(m[0]));}).join('');}
function init(){sb=Gate.sb;
  if(window.LeoActs)LeoActs.init({sb:sb,add:add,scroll:scrollChat,pose:pose,lang:function(){return LG;}});
  applyChrome();
  $('modes').addEventListener('click',function(e){var b=e.target.closest('.mpill');if(b){pick(b.dataset.m);try{b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});}catch(x){}}});
  ['modes','quick'].forEach(function(id){
    var el=$(id);if(!el)return;
    el.addEventListener('wheel',function(e){
      if(el.scrollWidth<=el.clientWidth)return;
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){el.scrollLeft+=e.deltaY;e.preventDefault();}
    },{passive:false});
  });
  $('bar').addEventListener('submit',send);
  $('inp').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('bar').requestSubmit();}});
  $('inp').addEventListener('input',function(){
    if(busy||still())return;
    clearTimeout(typeT);
    if(this.value.trim()){
      if(curPoseName!=='c-think')pose('c-think');
      setStageMood('listening');
      typeT=setTimeout(function(){if(!busy){setStageMood('');pose(mode==='escola'?'c-wave':'c-think');}},1700);
    }else{setStageMood('');pose(mode==='escola'?'c-wave':'c-think');}
  });
  var _wr=document.querySelector('.lbig-wrap');
  if(_wr){_wr.addEventListener('click',function(){
    if(busy||still())return;
    clearTimeout(petT);clearTimeout(typeT);
    pose('c-wave');setStageMood('happy');
    petT=setTimeout(function(){setStageMood('');},950);
  });}
  window.addEventListener('langchange',applyChrome);
  window.addEventListener('uilang',applyChrome);
  if(!still())['j1-calm','j2-crouch','j3-air','j4-land','c-thumb','c-wow','c-side'].forEach(function(n){new Image().src=IMG+n+'.webp';});
  var qMode='';try{qMode=new URLSearchParams(location.search).get('mode')||'';}catch(e){}
  pick(qMode&&ALL_MODES.some(function(x){return x[0]===qMode;})&&canUse(qMode)?qMode:'escola');
  if(window.LeoActs&&/[?&]act=makeup/.test(location.search)){LeoActs.start('makeup');try{history.replaceState(null,'','leo.html');}catch(e){}}
  // ao voltar para o app (por exemplo, pelo aviso de resposta), recarrega as dúvidas
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&mode==='escola'&&!busy)loadEscola();});
  sb.functions.invoke('leo-chat',{body:{action:'status'}}).then(function(r){var d=r&&r.data;
    if(!d||d.ok===false)return;
    if(d.free){freeModes={};(d.freeModes||['duvida','warmup']).forEach(function(k){freeModes[k]=true;});}else{vip=true;}vipLeft=d.left!=null?d.left:Math.max(0,(d.limit||0)-(d.used||0));pedFocus=(d.focus&&d.focus.hasMemory)?d.focus:null;drawModes();drawQuick();
    if(qMode&&mode!==qMode&&ALL_MODES.some(function(x){return x[0]===qMode;})&&canUse(qMode))pick(qMode);
    else{ [].forEach.call(document.querySelectorAll('.mpill'),function(b){var on=b.dataset.m===mode;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');}); showCount(); }
  },function(){});}
Gate.start({kinds:[],attempts:[]},init);
})();
