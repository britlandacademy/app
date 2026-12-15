/* Britland: botao "Perguntar ao Leo" ao errar uma questao em Lesson Check ou Grammar Exercises. */
(function(){
'use strict';
var T={
  btn:{en:'Ask Leo why',pt:'Perguntar ao Leo',es:'Preguntar a Leo'},
  load:{en:'Leo is checking…',pt:'Leo está analisando…',es:'Leo está revisando…'},
  limit:{en:'Daily tip limit reached. Try again tomorrow!',pt:'Limite diário de dicas atingido. Volte amanhã!',es:'¡Límite diario alcanzado. Vuelve mañana!'},
  err:{en:'Could not load Leo’s tip right now.',pt:'Não foi possível carregar a dica do Leo agora.',es:'No se pudo cargar el consejo de Leo ahora.'}
};
var CSS=
  '.lwhy{margin-top:8px}'+
  '.lwhy-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:4px 11px;border-radius:999px;border:1.5px solid var(--line,#32457a);background:var(--surface,#fff);color:var(--ink,#111);font:700 .8rem/1 var(--font-body,system-ui,sans-serif);cursor:pointer;transition:border-color .15s}'+
  '.lwhy-btn:hover,.lwhy-btn:focus-visible{border-color:var(--accent,#c9a13b);outline:none}'+
  '.lwhy-btn img{width:18px;height:18px;border-radius:50%;object-fit:cover;flex:none}'+
  '.lwhy-txt{margin:6px 0 0;padding:10px 12px;border-radius:12px;background:var(--surface,#f5f1e4);border-left:3px solid var(--accent,#c9a13b);font-size:.9rem;line-height:1.45;color:var(--ink,#111);white-space:pre-wrap;overflow-wrap:anywhere}';

function langOf(){
  var g=(window.I18N&&(I18N.hint||I18N.lang))||'pt';
  return /^(en|pt|es)$/.test(g)?g:'pt';
}
function css(){
  if(document.getElementById('lwhy-css'))return;
  var s=document.createElement('style');s.id='lwhy-css';s.textContent=CSS;document.head.appendChild(s);
}
window.LeoWhy={button:function(o){
  css();
  var lg=langOf();
  var wrap=document.createElement('div');wrap.className='lwhy';wrap.setAttribute('data-noi18n','1');
  var b=document.createElement('button');b.type='button';b.className='lwhy-btn';b.setAttribute('aria-expanded','false');
  var im=document.createElement('img');im.src=(o&&o.base||'')+'img/leo/icon.png';im.alt='';im.width=18;im.height=18;
  var lb=document.createElement('span');lb.textContent=T.btn[lg];
  b.append(im,lb);
  var box=document.createElement('div');box.className='lwhy-txt';box.hidden=true;
  var loaded=false,busy=false;
  b.onclick=function(){
    if(window.LeoCompanion&&typeof window.LeoCompanion.openForItem==='function'&&window.BL_LEO_CTX&&BL_LEO_CTX.hasContext&&BL_LEO_CTX.hasContext()){
      var itNode=wrap.closest('.gu-it, li.item, .pcell');
      window.LeoCompanion.openForItem(itNode,'Por que errei essa questão?');
      return;
    }
    lg=langOf();lb.textContent=T.btn[lg];
    if(loaded){
      var open=box.hidden;box.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');
      return;
    }
    if(busy||!o||!o.sb)return;
    busy=true;b.disabled=true;box.hidden=false;box.textContent=T.load[lg];b.setAttribute('aria-expanded','true');
    o.sb.functions.invoke('leo-chat',{body:{action:'explain',lesson:o.lesson||null,prompt:o.prompt||'',given:o.given||'',expected:o.expected||'',lang:lg}}).then(function(r){
      busy=false;b.disabled=false;
      var d=r&&r.data,er=r&&r.error;
      if(d&&d.ok&&d.reply){loaded=true;box.textContent=d.reply;return;}
      var st=er&&er.context&&er.context.status;
      box.textContent=(st===429||(d&&d.reason==='limit'))?T.limit[lg]:T.err[lg];
    },function(){
      busy=false;b.disabled=false;box.textContent=T.err[lg];
    });
  };
  wrap.append(b,box);
  return wrap;
}};
})();
