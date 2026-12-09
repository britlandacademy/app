/* Leo IA: tutor escrito para o plano VIP (fase 1). Chama a função leo-chat. */
(function(){
'use strict';
var LG='en';try{LG=localStorage.getItem((window.BL_COURSE&&BL_COURSE.langKey)||'callan-lang')||'en';}catch(e){}
if(!/^(en|pt|es)$/.test(LG))LG='en';
var T={
 sub:{en:'Your AI tutor',pt:'Seu tutor de IA',es:'Tu tutor de IA'},
 hi:{pt:'Oi! O que vamos fazer hoje?'},
 left:{en:'{n} messages left today',pt:'Você tem {n} mensagens restantes hoje',es:'Te quedan {n} mensajes hoy'},
 left1:{en:'1 message left today',pt:'Você tem 1 mensagem restante hoje',es:'Te queda 1 mensaje hoy'},
 ph:{en:'Write to Leo…',pt:'Escreva para o Leo…',es:'Escribe a Leo…'},
 back:{en:'Back',pt:'Voltar',es:'Volver'},
 dots:{pt:'Leo está pensando…'},
 nolimit:{pt:'Você usou todas as mensagens de hoje. O Leo volta amanhã!'},
 noplan:{pt:'O Leo está disponível no plano VIP Intensive. Fale com o seu professor para saber mais.'},
 err:{pt:'Não consegui responder agora. Tente de novo em instantes.'},
 start:{duvida:'Pode perguntar! Qual é a sua dúvida de inglês?',conversa:'Vamos conversar em inglês! Escreva a primeira frase e eu respondo.',corrigir:'Cole aqui o seu texto ou exercício e eu corrijo para você.',objetivo:'Qual é o seu objetivo com o inglês? Eu monto um caminho de estudo com você.'}
};
var MODES=[
 ['duvida',{en:'Ask a question',pt:'Tirar dúvida',es:'Resolver duda'},{en:'Grammar, words, anything',pt:'Gramática, palavras, tudo',es:'Gramática, palabras, todo'},'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1-1.5 2"/><path d="M12 17h.01"/>'],
 ['conversa',{en:'Chat',pt:'Conversar',es:'Conversar'},{en:'Practice talking with Leo',pt:'Praticar com o Leo',es:'Practica con Leo'},'<path d="M4 5h16v11H9l-5 4z"/>'],
 ['corrigir',{en:'Fix my text',pt:'Corrigir texto',es:'Corregir texto'},{en:'Texts and exercises',pt:'Textos e exercícios',es:'Textos y ejercicios'},'<path d="M4 20l1-4L16 5a2 2 0 013 3L8 19z"/><path d="M14 7l3 3"/>'],
 ['objetivo',{en:'My goal',pt:'Meu objetivo',es:'Mi objetivo'},{en:'A plan for what you need',pt:'Um plano para o seu objetivo',es:'Un plan para tu meta'},'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>']
];
function $(i){return document.getElementById(i);}
function tx(k,n){var o=T[k],s=o[LG]||o.pt||o.en;return n!=null?s.replace('{n}',n):s;}
var mode=null,busy=false,sb=null,left=null;
function setCount(n){left=n;var c=$('count');c.hidden=false;c.textContent=n===1?tx('left1'):tx('left',n);}
function note(s){var n=$('note');n.textContent=s;n.hidden=!s;}
function add(cls,t){var d=document.createElement('div');d.className='msg '+cls;d.textContent=t;$('chat').appendChild(d);$('chat').hidden=false;d.scrollIntoView({block:'end',behavior:'smooth'});return d;}
function pick(m){mode=m;[].forEach.call(document.querySelectorAll('.mode'),function(b){b.classList.toggle('on',b.dataset.m===m);});
  $('hi').textContent=T.start[m];$('bar').hidden=false;$('inp').focus();}
function send(e){e.preventDefault();var t=$('inp').value.trim();if(!t||busy)return;if(!mode)pick('duvida');
  busy=true;$('send').disabled=true;$('inp').value='';add('me',t);var w=add('leo dots',tx('dots'));
  sb.functions.invoke('leo-chat',{body:{text:t,mode:mode}}).then(function(r){
    w.remove();var d=r&&r.data,er=r&&r.error;
    if(d&&d.ok){add('leo',d.reply);setCount(d.left);return;}
    var st=er&&er.context&&er.context.status;
    if(st===429){setCount(0);note(tx('nolimit'));$('bar').hidden=true;}
    else if(st===403){note(tx('noplan'));$('bar').hidden=true;}
    else add('leo',tx('err'));
  }).catch(function(){w.remove();add('leo',tx('err'));}).then(function(){busy=false;$('send').disabled=false;});}
function init(ctx){sb=Gate.sb;
  $('sub').textContent=tx('sub');$('hi').textContent=tx('hi');$('inp').placeholder=tx('ph');$('back').setAttribute('aria-label',tx('back'));
  $('modes').innerHTML=MODES.map(function(m){return '<button type="button" class="mode" data-m="'+m[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+m[3]+'</svg><b>'+(m[1][LG])+'</b><span>'+(m[2][LG])+'</span></button>';}).join('');
  $('modes').addEventListener('click',function(e){var b=e.target.closest('.mode');if(b)pick(b.dataset.m);});
  $('bar').addEventListener('submit',send);
  $('inp').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('bar').requestSubmit();}});
  sb.functions.invoke('leo-chat',{body:{action:'status'}}).then(function(r){var d=r&&r.data;
    if(!d||d.ok===false){note(tx('noplan'));$('modes').hidden=true;return;}
    setCount(d.left!=null?d.left:Math.max(0,(d.limit||0)-(d.used||0)));
    if(left<=0){note(tx('nolimit'));return;}
    sb.functions.invoke('leo-chat',{body:{action:'history'}}).then(function(h){var m=h&&h.data&&h.data.items;
      if(m&&m.length){m.forEach(function(x){add(x.role==='user'?'me':'leo',x.content||'');});$('bar').hidden=false;mode='conversa';}});
  },function(){note(tx('err'));});}
Gate.start({kinds:[],attempts:[]},init);
})();
