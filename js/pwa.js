/* Britland Academy: registers the service worker and tells the student when a new version is ready. */
(function(){
'use strict';
/* o app abre no modo normal: o Modo Jogo desliga se o app ficou parado por mais de 30 min; ligar vale enquanto o app estiver em uso
   (nao usa sessionStorage: alguns navegadores/PWAs zeram a cada pagina e o jogo "voltava" para Lesson Checks) */
try{var __n=Date.now(),__s=+localStorage.getItem('bl-seen')||0;if(!__s||__n-__s>30*60e3)localStorage.setItem('bl-game','0');localStorage.setItem('bl-seen',String(__n));
  var __t=function(){try{localStorage.setItem('bl-seen',String(Date.now()));}catch(e){}};setInterval(__t,60000);addEventListener('pagehide',__t);document.addEventListener('visibilitychange',__t);}catch(e){}
window.BL_VERSION='3.39.1';
window.BL_ONE_ALL=1;   /* Game Mode with one line for every English student (js/legs.js). 0 = back to the three lines for everyone but the test account */
/* recorded sound effects: js/sfx.js; calls made before it arrives wait in a queue */
try{if(!window.BLSfx){var __sq=[],__sf={q:__sq};['play','seq','stop','load'].forEach(function(m){__sf[m]=function(){__sq.push([m,[].slice.call(arguments),performance.now()]);};});window.BLSfx=__sf;
  var __ss=document.createElement('script');__ss.src=((document.currentScript||{}).src||'js/pwa.js').replace(/pwa\.js(\?.*)?$/,'sfx.js?v='+window.BL_VERSION);__ss.async=true;(document.head||document.documentElement).appendChild(__ss);}}catch(e){}
try{document.documentElement.setAttribute('translate','no');document.documentElement.classList.add('notranslate');}catch(e){} /* the app has its own language menu: the browser must not translate the page (it turned the school name into Gra-Bretanha Academia and would translate the test questions) */
/* leaving Game Mode: the empty platform stays over the page (and the loading screen) until the normal home is ready */
try{var __o=localStorage.getItem('bl-tfx')||'';if(/^out:\d+$/.test(__o)){localStorage.removeItem('bl-tfx');if(Date.now()-(+__o.slice(4))<20000){
  var __v=document.createElement('div'),__h=Math.max(640,390*innerHeight/innerWidth),__f=((470+(__h-640)/2)/__h*100).toFixed(2);__v.style.cssText='position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:#f1ead6 linear-gradient(180deg,transparent 0 '+__f+'%,#e4dcc3 '+__f+'%);';
  __v.innerHTML='<div style="position:absolute;left:0;right:0;top:calc('+__f+'% + '+(16/__h*innerHeight).toFixed(1)+'px);height:'+(10/__h*innerHeight).toFixed(1)+'px;background:#e8b923"></div>';
  document.documentElement.appendChild(__v);var __t0=Date.now(),__iv=setInterval(function(){var ld=document.querySelector('.g-ld');if((Date.now()-__t0>700&&!ld&&document.body&&document.body.children.length>1)||Date.now()-__t0>7000){clearInterval(__iv);__v.style.transition='opacity .5s';__v.style.opacity='0';setTimeout(function(){__v.remove();},600);}},120);}}}catch(e){}
 /* keep equal to VERSION in sw.js */
/* ---- error codes: erros são gravados em silêncio em app_errors (aba Estatísticas); o aluno não vê nada ---- */
(function(){
var V=window.BL_VERSION,seen={},sent=0,queue=[];
function hash(str){var h=5381,i;for(i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return ('0000'+(h>>>0).toString(16)).slice(-4);}
function flush(){
  var sb=window.Gate&&window.Gate.sb;if(!sb||!queue.length)return false;
  while(queue.length){var e=queue.shift();try{sb.from('app_errors').insert(e).then(function(){},function(){});}catch(x){}}
  return true;
}
function report(kind,detail,ref,show){
  var code=kind+'-'+V+'-'+(ref||hash(String(detail)));
  if(seen[code])return code;seen[code]=1;
  if(sent<10){sent++;queue.push({code:code,kind:kind,message:String(detail).slice(0,500),page:location.pathname+location.search.slice(0,80),version:V,ua:navigator.userAgent.slice(0,200)});
    var n=0,iv=setInterval(function(){if(flush()||++n>20)clearInterval(iv);},1500);}
  return code;
}
window.BL_ERR=report;
window.addEventListener('error',function(e){
  if(e.target&&e.target!==window&&(e.target.src||e.target.href)){var u=e.target.src||e.target.href;if(u.indexOf(location.origin)===0)report('RES',u.replace(location.origin,''));return;}
  var m=e.message||'';if(/ResizeObserver|^Script error/.test(m))return;
  if(e.filename&&e.filename.indexOf('http')!==0)return;
  report('JS',m+' '+(e.filename||'').split('/').pop()+':'+e.lineno);
},true);
window.addEventListener('unhandledrejection',function(e){
  var r=e.reason,m=r&&(r.message||r.toString&&r.toString())||'rejection';
  if(/AbortError|NotAllowedError|play\(\)/.test(m+(r&&r.name||'')))return;
  if(/view ?transition|^transition was (aborted|skipped)/i.test(m))return;   // o navegador desistiu so da animacao entre paginas; a pagina abre normalmente
  report('JS',m);
});
if(window.fetch){var of=window.fetch;window.fetch=function(u,o){
  var url=typeof u==='string'?u:(u&&u.url)||'';
  var mine=url.indexOf('app_errors')>=0||String((o&&o.method)||(u&&u.method)||'').toUpperCase()==='HEAD'; /* HEAD = so pergunta se o arquivo existe; a resposta 'nao' e normal */
  return of.apply(this,arguments).then(function(res){
    if(!mine&&res&&res.status>=400&&/supabase\.co/.test(url)&&!/\/auth\/v1\/(token|user)/.test(url)){
      res.clone().json().then(function(j){report('DB',(j&&(j.message||j.msg||j.error_description))||res.status,(j&&j.code)||String(res.status));},function(){report('DB',res.status,String(res.status));});}
    return res;
  },function(err){
    if(!mine&&/supabase\.co/.test(url))report('NET',(err&&err.message)||'fetch failed',undefined,false);
    throw err;});
};}
})();

/* ---- registro de uso (aparelho, PWA/navegador, notificações, telas) para a aba Estatísticas do professor ---- */
try{var cs=document.currentScript||{},st=document.createElement('script');st.src=(cs.src||'js/pwa.js').replace(/pwa\.js(\?.*)?$/,'stats.js');st.async=true;(document.head||document.documentElement).appendChild(st);}catch(e){}

if(!('serviceWorker' in navigator))return;
var had=!!navigator.serviceWorker.controller,shown=false;
function banner(){
  return; /* o app atualiza em silêncio: sem faixa de "nova versão" (o professor pediu). Recarrega sozinho quando é seguro ou quando o app sai da tela. */
  if(shown||!had)return;shown=true;
  var b=document.createElement('div');b.setAttribute('role','status');
  b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:10001;background:#0b1733;color:#fff;border:1px solid #c9a13b;border-radius:12px;padding:10px 14px;display:flex;gap:12px;align-items:center;justify-content:space-between;font:16px/1.4 system-ui,sans-serif;max-width:520px;margin:0 auto;box-shadow:0 8px 30px rgba(0,0,0,.4)';
  var P=location.pathname,Lg=/\/espanol\//.test(P)?'es':(/(admin|payments)\.html/.test(P)?'pt':((window.I18N&&window.I18N.lang)||'en')),TXT={pt:['Há uma nova versão do app.','Atualizar'],es:['Hay una nueva versión de la app.','Actualizar'],en:['A new version is ready.','Update']}[Lg]||['A new version is ready.','Update'];
  var tb=document.querySelector('.tp-tabs');if(tb&&tb.offsetParent)b.style.bottom='calc(env(safe-area-inset-bottom,0px) + 96px)';
  var t=document.createElement('span');t.textContent=TXT[0];
  var r=document.createElement('button');r.type='button';r.textContent=TXT[1];r.style.cssText='font:inherit;font-weight:700;background:#c9a13b;color:#1a1405;border:0;border-radius:8px;padding:8px 16px;min-height:40px;cursor:pointer';
  r.onclick=function(){location.reload();};
  b.append(t,r);document.body.append(b);
}
/* ---- atualização automática: recarrega sozinho quando há versão nova, sem interromper o aluno ---- */
var upd=false;
function safeNow(){try{if(document.getElementById('bl-duo'))return false;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.value)return false;return !/\/(exercises|check|workbook|exam|dele|gramatica|placement)\.html$/.test(location.pathname);}catch(e){return false;}}
/* o professor esta editando a aula (js/closeclass.js): espera ele concluir */
function busy(){try{return !!(window.BL_BUSY&&window.BL_BUSY());}catch(e){return false;}}
function applyUpdate(v){
  if(upd||!had)return;upd=true;
  try{var k='bl-upd';if(sessionStorage.getItem(k)===String(v||'x')){banner();return;}if(v)sessionStorage.setItem(k,String(v));}catch(e){}
  if(!busy()&&(document.visibilityState==='hidden'||safeNow())){location.reload();return;}
  banner();
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&!busy())location.reload();});
}
var swVer=null;
function askSwVer(){try{if(navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage('version');}catch(e){}}
askSwVer();
function checkVersion(){
  try{
    if(!navigator.serviceWorker.controller)return;
    if(!swVer){askSwVer();return;}
    fetch((window.BL_BASE||'')+'sw.js',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){
      var m=/VERSION\s*=\s*'([^']+)'/.exec(t);
      if(m&&swVer&&m[1]!==swVer){try{navigator.serviceWorker.getRegistration().then(function(g){if(g)g.update();});}catch(e){}}
    }).catch(function(){});
  }catch(e){}
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')checkVersion();});
setInterval(checkVersion,30*60*1000);
window.addEventListener('load',function(){askSwVer();setTimeout(checkVersion,4000);});
navigator.serviceWorker.addEventListener('controllerchange',function(){askSwVer();applyUpdate('sw');});
navigator.serviceWorker.addEventListener('message',function(e){
  if(e.data&&e.data.version){swVer=e.data.version;window.BL_VERSION=swVer;return;}
  if(e.data&&e.data.type==='bl-roar'){try{var a=new Audio((window.BL_BASE||'')+'js/sfx/leao_7dias.mp3');a.volume=.8;a.play().catch(function(){});}catch(x){}}
});
window.addEventListener('load',function(){
  navigator.serviceWorker.register((window.BL_BASE||'')+'sw.js',{updateViaCache:'none'}).then(function(reg){
    try{reg.update();}catch(e){}
  }).catch(function(){});
});
})();
