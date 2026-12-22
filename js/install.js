/* Britland Academy: "install the app" invitation for iPhone and iPad (Leo, bottom sheet with 3 steps).
   On the iPhone, notifications only work after the app is on the Home Screen. Loaded by gate.js only in that case.
   Tutorial text: always Portuguese in the English app; Spanish app follows the language chosen in the menu. */
(function(){
'use strict';
var W=window,D=document,ES=/\/espanol\//.test(location.pathname),DAY=864e5;
var PT={a:'Instalar o app',h:'Quer que eu te lembre das aulas?',s:'Primeiro, instale o app:',n:['Toque em <b>Compartilhar</b>','Escolha <b>Adicionar à Tela de Início</b>','Abra o app pelo ícone novo e ative as notificações'],
  t:'Não achou o Compartilhar? Toque antes nos três pontinhos do navegador.',no:'Agora não',ok:'Entendi'},
 SP={a:'Instalar la app',h:'¿Quieres que te recuerde las clases?',s:'Primero, instala la app:',n:['Toca <b>Compartir</b>','Elige <b>Añadir a pantalla de inicio</b>','Abre la app desde el icono nuevo y activa las notificaciones'],
  t:'¿No encuentras Compartir? Toca antes los tres puntos del navegador.',no:'Ahora no',ok:'Entendido'};
function lang(){try{return (W.I18N&&W.I18N.lang)||localStorage.getItem('callan-lang-ui')||'';}catch(e){return '';}}
function svg(d){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';}
var IC=['<path d="M12 15V3M8 7l4-4 4 4"/><path d="M7 10H5v11h14V10h-2"/>','<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>','<path d="M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0"/>'];
function css(){if(D.getElementById('bl-inst-css'))return;var s=D.createElement('style');s.id='bl-inst-css';
  s.textContent='#bl-inst{position:fixed;inset:0;z-index:99970;display:flex;align-items:flex-end;justify-content:center;background:rgba(9,16,34,.58);animation:bli-f .2s ease-out}'
  +'#bl-inst .p{box-sizing:border-box;width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--card,#fff);color:var(--ink,#17202f);border-radius:22px 22px 0 0;border-top:2px solid var(--accent,#c9a13b);padding:16px 18px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.3);animation:bli-u .28s ease-out;line-height:1.35;outline:0}'
  +'#bl-inst .hd{display:flex;gap:12px;align-items:center;margin-bottom:6px}#bl-inst .hd img{width:84px;height:84px;object-fit:contain;flex:none}#bl-inst h2{font:inherit;font-weight:800;font-size:1.12rem;margin:0 0 3px;color:inherit;text-transform:none;letter-spacing:0}#bl-inst p{margin:0}'
  +'#bl-inst ol{list-style:none;margin:0;padding:0}#bl-inst li{display:flex;align-items:center;gap:12px;padding:8px 0;margin:0}#bl-inst li>i{font-style:normal;font-weight:800;font-size:.88rem;width:26px;height:26px;border-radius:50%;background:var(--accent,#c9a13b);color:var(--accent-ink,#14223b);display:grid;place-items:center;flex:none}#bl-inst li>span{flex:1;min-width:0}'
  +'#bl-inst li>em{width:40px;height:40px;border-radius:11px;border:1px solid var(--line,#ddd);display:grid;place-items:center;flex:none;color:inherit}#bl-inst svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
  +'#bl-inst .tip{font-size:.88rem;opacity:.8;margin-top:4px}#bl-inst .b{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px}#bl-inst .b button{border-radius:99px;margin:0}#bl-inst .b .no{background:transparent!important;box-shadow:none!important;color:inherit!important;border:1.5px solid var(--line,#ccc)!important}'
  +'@media(max-height:430px){#bl-inst .p{padding-top:8px;padding-bottom:10px;max-height:98vh}#bl-inst .hd{margin-bottom:0}#bl-inst .hd img{width:54px;height:54px}#bl-inst li{padding:3px 0}#bl-inst .b{margin-top:6px}}'
  +'#bl-inst.out{opacity:0;transition:opacity .16s}@keyframes bli-f{from{opacity:0}}@keyframes bli-u{from{transform:translateY(60px);opacity:.3}}html.fx-off #bl-inst,html.fx-off #bl-inst .p{animation:none}@media(prefers-reduced-motion:reduce){#bl-inst,#bl-inst .p{animation:none}}';
  D.head.appendChild(s);}
function snd(k){try{if(W.BLFX&&W.BLFX.snd)W.BLFX.snd(k);}catch(e){}}
function open(done){
  if(D.getElementById('bl-inst'))return;css();
  var T=ES&&lang()!=='pt'?SP:PT,prev=D.activeElement,b=D.createElement('div');
  b.id='bl-inst';b.setAttribute('role','dialog');b.setAttribute('aria-modal','true');b.setAttribute('aria-label',T.a);b.setAttribute('data-noi18n','1');b.lang=T===SP?'es':'pt-BR';
  b.innerHTML='<div class="p" tabindex="-1"><div class="hd"><img alt="Leo" src="'+(W.BL_BASE||'')+'img/leo/c-wave.webp"><div><h2>'+T.h+'</h2><p>'+T.s+'</p></div></div><ol>'
    +T.n.map(function(x,i){return '<li><i>'+(i+1)+'</i><span>'+x+'</span><em>'+svg(IC[i])+'</em></li>';}).join('')
    +'</ol><p class="tip">'+T.t+'</p><div class="b"><button type="button" class="g-btn ghost no">'+T.no+'</button><button type="button" class="g-btn ok">'+T.ok+'</button></div></div>';
  function bye(days){D.removeEventListener('keydown',kd,true);b.classList.add('out');snd('close');setTimeout(function(){b.remove();},170);if(done)done(days);if(prev&&prev.focus)try{prev.focus({preventScroll:true});}catch(e){}}
  function kd(e){if(e.key==='Escape'){e.preventDefault();return bye(7);}
    if(e.key==='Tab'){var f=b.querySelectorAll('button'),a=D.activeElement;if(e.shiftKey&&a!==f[1]){e.preventDefault();f[1].focus();}else if(!e.shiftKey&&a!==f[0]){e.preventDefault();f[0].focus();}}}
  b.querySelector('.no').onclick=function(){bye(7);};b.querySelector('.ok').onclick=function(){bye(3);};
  b.onclick=function(e){if(e.target===b)bye(7);};D.addEventListener('keydown',kd,true);
  D.body.appendChild(b);snd('open');try{b.querySelector('.p').focus({preventScroll:true});}catch(e){}
}
function shown(sel){return [].some.call(D.querySelectorAll(sel),function(e){return e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';});}
function busy(){return D.hidden||shown('[role="dialog"],#bl-tour,.g-ov,.g-hov,.dz-pop,div.ln,.lf-wrap:not(.hidden)');}
W.BLInstall={open:open,
  /* o: {sb, uid, key}; waits for other windows to close; not shown to who already uses the installed app on an iPhone */
  invite:function(o){
    if(/Instagram|FBAN|FBAV|Line\/|TikTok|Twitter/i.test(navigator.userAgent))return; /* these inner browsers cannot install */
    var k=o.key+'-inst',n=0;function until(){try{return parseInt(localStorage.getItem(k),10)||0;}catch(e){return 0;}}
    if(Date.now()<until())return;
    o.sb.from('app_devices').select('platform,mode,last_seen').eq('user_id',o.uid).then(function(r){
      var lim=new Date(Date.now()-60*DAY).toISOString();
      if(((r&&r.data)||[]).some(function(d){return d.mode==='pwa'&&/iPhone|iPad/.test(d.platform||'')&&d.last_seen>lim;}))return;
      (function go(){if(busy()){if(++n<40)setTimeout(go,3000);return;}open(function(days){try{localStorage.setItem(k,String(Date.now()+days*DAY));}catch(e){}});})();
    },function(){});
  }};
})();
