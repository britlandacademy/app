/* Game Mode: the map and the exercise screens are built after sign-in. Until then the plain page (home, lesson list) used to flash.
   Hide the page body while the game takes over; Metro.mount and Duo.start call BLPre.off(), and a timer makes sure it never stays blank. */
(function(){try{
  var W=window,D=document,ls=localStorage,b=location.pathname.split('/').pop();
  if(ls.getItem('bl-game')!=='1'||Date.now()-(+ls.getItem('bl-seen')||0)>=30*60e3)return;
  if(!(b===''||/^(index|check|exercises|workbook)(\.html)?$/.test(b)||/\/(app|espanol)$/.test(location.pathname)))return;
  var st=D.createElement('style');st.id='bl-pre-css';st.textContent='html.bl-pre body>*:not(.g-ov):not(script):not(style):not(link){visibility:hidden!important}';
  D.head.appendChild(st);D.documentElement.classList.add('bl-pre');
  var tm=setTimeout(off,9000);
  function off(){clearTimeout(tm);D.documentElement.classList.remove('bl-pre');}
  W.BLPre={off:off,later:function(ms){clearTimeout(tm);tm=setTimeout(off,ms);}};
}catch(e){}})();
/* Visual "passaporte": o professor liga no próprio menu e libera por aluno no painel (guia Alunos, profiles.passport).
   Aluno liberado já abre com ele e pode desligar no menu. Escolha neste aparelho: bl-skin = 'passaporte' | 'off' | vazio (= padrão da conta).
   Não entra no exame, no painel do professor nem no Modo Jogo. Desligado, nenhum arquivo extra é baixado. */
window.BLSkin=(function(){
  var D=document,H=D.documentElement,b=location.pathname.split('/').pop(),lk=null;
  var no=/^(exam|mock|admin|payments|pagamentos|placement|class|verify)/i.test(b),home=b===''||/^index(\.html)?$/.test(b)||/^(app|espanol)$/.test(b);
  function get(){try{return localStorage.getItem('bl-skin')||'';}catch(e){return '';}}
  function set(on){try{localStorage.setItem('bl-skin',on?'passaporte':'off');}catch(e){}}
  function game(){try{return localStorage.getItem('bl-game')==='1';}catch(e){return false;}}
  function put(){
    if(lk||no||game())return;
    var B=window.BL_BASE||'',v='?v='+(window.BL_VERSION||'1');
    H.classList.add('pp');if(/\/espanol(\/|$)/.test(location.pathname))H.classList.add('pp-es');
    lk=D.createElement('link');lk.rel='stylesheet';lk.href=B+'js/passport.css'+v;D.head.appendChild(lk);
    if(!home)return;
    var s=D.createElement('script');s.src=B+'js/passport.js'+v;s.charset='utf-8';
    if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',function(){D.head.appendChild(s);});else D.head.appendChild(s);
  }
  function drop(){H.classList.remove('pp','pp-es');if(lk){lk.remove();lk=null;}}
  function can(p){return !!(p&&(p.is_admin||p.passport));}
  /* com o perfil em mãos: quem não tem liberação nunca vê, mesmo com o endereço ?passaporte=1 */
  function sync(p){
    if(!can(p)){drop();try{localStorage.removeItem('bl-skin');}catch(e){}return;}
    if(!p.is_admin&&!get())set(true);   /* liberado agora: abre já com o passaporte */
    if(get()==='passaporte')put();else drop();
  }
  function on(p){return can(p)&&(get()==='passaporte'||(!p.is_admin&&get()!=='off'));}
  try{var q=/[?&]passaporte=([01])/.exec(location.search);if(q)set(q[1]==='1');if(get()==='passaporte')put();}catch(e){}
  return {can:can,on:on,set:set,sync:sync};
})();
window.BLLow=window.BLLow||function(){try{if(localStorage.getItem('bl-low')==='1')return true;if(localStorage.getItem('bl-low')==='0')return false;}catch(e){}var n=navigator,c=n.connection||{};return !!(c.saveData||(n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4));};try{if(window.BLLow())document.documentElement.classList.add('gx-lite');}catch(e){}
/* Callan site: sign-in gate (Supabase). Each page calls Gate.start(options, callback).
   The callback runs only after the student is signed in and approved, and after the content
   that the teacher released to this student has been loaded from the server. */
(function(){
'use strict';
var CFG=window.CALLAN_CFG||{};
(function(){try{var B=window.BL_BASE||'',h=document.head,l=document.createElement('link');l.rel='stylesheet';l.href=B+'js/fx.css';h.appendChild(l);var sc=document.createElement('script');sc.src=B+'js/fx.js';h.appendChild(sc);try{var fd=JSON.parse(sessionStorage.getItem('bl-fly')||'null'),R=document.documentElement;if(fd&&Date.now()-fd.t<8000&&fd.p===location.pathname&&!R.classList.contains('fx-off')&&localStorage.getItem('bl-game')!=='1'&&localStorage.getItem('bl-fx')!=='0'&&!/(^|\/)(exam|mock)/i.test(location.pathname)){R.classList.add('bl-fly-in');var s3=document.createElement('script');s3.src=B+'js/cardfly.js';h.appendChild(s3);}else{sessionStorage.removeItem('bl-fly');}}catch(e){}var s2=document.createElement('script');s2.src=B+'js/loadfx.js';s2.onload=function(){try{ldMount();}catch(e){}};h.appendChild(s2);}catch(e){}})();
var COURSE=window.BL_COURSE||{};
try{if(/(^|\/)((exam|mock)[^\/]*?)(\.html)?$/i.test(location.pathname)){document.documentElement.classList.add('bl-exam');}}catch(e){}
try{if(/(^|\/)admin(\.html)?\/?$/i.test(location.pathname)){document.documentElement.classList.add('bl-admin');}}catch(e){}
try{var _u=document.createElement('link');_u.rel='stylesheet';_u.href=(window.BL_BASE||'')+'js/ui.css?v='+(window.BL_VERSION||'1');document.head.appendChild(_u);}catch(e){} /* per-course settings (Spanish sets its own in espanol/js/config.js) */
/* Logotipo vetorial: CSS compartilhado + gerador das letras oficiais (img/britland-wordmark.svg) */
try{if(!document.querySelector('link[data-blwm]')){var _bm=document.createElement('link');_bm.rel='stylesheet';_bm.setAttribute('data-blwm','1');_bm.href=(window.BL_BASE||'')+'js/brandmark.css?v='+(window.BL_VERSION||'1');document.head.appendChild(_bm);}}catch(e){}
window.BLWordmark=function(o){o=o||{};var B=o.base!=null?o.base:(window.BL_BASE||''),NS='http://www.w3.org/2000/svg';
  function word(tag,cls,id){var e=document.createElement(tag),s=document.createElementNS(NS,'svg'),u=document.createElementNS(NS,'use');e.className=cls;s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');u.setAttribute('href',B+'img/britland-wordmark.svg#'+id);s.appendChild(u);e.appendChild(s);return e;}
  var w=document.createElement(o.tag||'span'),b=word('b','blw-b','bl-britland'),a=word('i','blw-a','bl-academy');
  w.className=((o.cls||'')+' blwm'+(o.center?' blwm-c':'')).trim();w.setAttribute('role','img');w.setAttribute('aria-label','Britland Academy');
  if(o.k)b.style.setProperty('--blk',String(o.k));if(o.style)w.setAttribute('style',o.style);w.appendChild(b);w.appendChild(a);return w;};
window.BLWordmark.html=function(o){return window.BLWordmark(o).outerHTML;};
var LIB=['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js',
         'https://unpkg.com/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
var sb=null,prof=null,user=null,overlay=null,bar=null;
var SIZES=[0.9,1,1.15,1.3,1.5],SKEY='callan-fs',fsIdx=1;
try{var sv=parseInt(localStorage.getItem(SKEY),10);if(sv>=0&&sv<SIZES.length)fsIdx=sv;}catch(e){}
function applySize(){document.documentElement.style.setProperty('--fs',String(SIZES[fsIdx]));}
function setSize(i){fsIdx=Math.max(0,Math.min(SIZES.length-1,i));applySize();try{localStorage.setItem(SKEY,String(fsIdx));}catch(e){}updateSizeUi();}
var sizeUi=null;
function updateSizeUi(){
  if(!sizeUi)return;
  sizeUi.minus.disabled=fsIdx===0;sizeUi.plus.disabled=fsIdx===SIZES.length-1;
  sizeUi.lab.textContent='Text size '+(fsIdx+1)+'/'+SIZES.length;
}
applySize();
var TKEY='callan-theme',theme='auto',themeSw=null;
/* "auto" = the real hour: light from sunrise to sunset in the student's town (profiles.city_lat / city_lon), from 6h to 18h when the town is not known. Everybody starts on auto (v3.38); who wants it fixed chooses in the profile */
try{if(!localStorage.getItem('bl-theme-clock')){localStorage.setItem('bl-theme-clock','1');localStorage.setItem(TKEY,'auto');}}catch(e){}
function sunUp(ms,la,lo){var R=Math.PI/180,d=ms/864e5+2440587.5-2451545,m=(357.53+.98560028*d)*R,l=(280.46+.98564736*d+1.915*Math.sin(m)+.02*Math.sin(2*m))*R,ob=.40909,dec=Math.asin(Math.sin(ob)*Math.sin(l)),ra=Math.atan2(Math.cos(ob)*Math.sin(l),Math.cos(l)),h=(280.46062+360.98564737*d+lo)*R-ra;
  return Math.asin(Math.sin(la*R)*Math.sin(dec)+Math.cos(la*R)*Math.cos(dec)*Math.cos(h))/R>-.83;}
function nightNow(la,lo){var n=new Date(),q=null;if(la==null)try{q=(localStorage.getItem('bl-sun')||'').split(',');if(q.length===2&&q[0]!==''){la=+q[0];lo=+q[1];}}catch(e){}if(la!=null&&isFinite(la)&&isFinite(lo))return !sunUp(+n,la,lo);return n.getHours()<6||n.getHours()>=18;}
try{var tv=localStorage.getItem(TKEY);if(tv==='light'||tv==='dark'||tv==='auto')theme=tv;}catch(e){}
function shownTheme(){return theme==='auto'?(nightNow()?'dark':'light'):theme;}
function applyTheme(){document.documentElement.setAttribute('data-theme',shownTheme());if(themeSw){themeSw.setAttribute('aria-checked',String(shownTheme()==='dark'));themeSw.classList.toggle('on',shownTheme()==='dark');}}
function setTheme(t,fromServer){theme=t;applyTheme();try{localStorage.setItem(TKEY,t);}catch(e){}if(!fromServer&&sb&&user){try{sb.rpc('set_my_prefs',{p_theme:t}).then(function(){},function(){});}catch(e){}}}
function themeTick(){if(theme==='auto'&&document.documentElement.getAttribute('data-theme')!==shownTheme())applyTheme();}
setInterval(themeTick,60000);document.addEventListener('visibilitychange',function(){if(!document.hidden)themeTick();});
applyTheme();

function el(tag,props){
  var e=document.createElement(tag),k,i,c;
  props=props||{};
  for(k in props){var v=props[k];
    if(v===null||v===undefined||v===false)continue;
    if(k==='class')e.className=v;
    else if(k==='text')e.textContent=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else if(v===true)e.setAttribute(k,'');
    else e.setAttribute(k,v);}
  for(i=2;i<arguments.length;i++){c=arguments[i];
    (Array.isArray(c)?c:[c]).forEach(function(x){if(x===null||x===undefined||x===false)return;e.append(x.nodeType?x:document.createTextNode(x));});}
  return e;
}

var CSS=
'html{font-size:calc(16px*var(--fs,1))}body{font-size:calc(17px*var(--fs,1))}'+
'.g-ov{position:fixed;inset:0;z-index:9999;overflow:auto;background:var(--bg,#fff);color:var(--ink,#111);padding:24px max(16px,env(safe-area-inset-right)) 40px max(16px,env(safe-area-inset-left));box-sizing:border-box}'+
'.g-ov{--bg:#0A1626;--card:#102038;--surface:#142848;--ink:#F2F5FA;--muted:#A9B6CA;--mut:#A9B6CA;--line:#2A3F63;--chip:#1A3156;--accent:#F5C542;--accent-ink:#0B1B33;--acc:#F5C542;--hl:#F5C542;--hli:#0B1B33;--link:#7DB2F5;--band1:#12376B;--band2:#0A1B33}'+'html[data-theme="light"] .g-ov{--bg:#F4F6FA;--card:#FFFFFF;--surface:#FFFFFF;--ink:#0B1B33;--muted:#475671;--mut:#475671;--line:#D3DAE6;--chip:#E6ECF5;--accent:#F5C542;--accent-ink:#0B1B33;--acc:#F5C542;--hl:#F5C542;--hli:#0B1B33;--link:#1F4E99;--band1:#12376B;--band2:#0A1B33}html[data-theme="light"] .g-land .eyebrow,html[data-theme="light"] .g-land h2 em,html[data-theme="light"] .g-btn.ghost{color:var(--gold-ink,#6f5209)}'+
'.g-ov *{box-sizing:border-box}'+
'.g-logo{display:block;width:min(100%,300px);height:auto;margin:0 auto 14px}.g-logo.l{display:none}html[data-theme="light"] .g-logo.d{display:none}html[data-theme="light"] .g-logo.l{display:block}'+
'.g-box{max-width:460px;margin:6vh auto 0;background:var(--card,#ececec);border:1px solid var(--line,#b8b8b8);border-radius:3px;padding:22px 20px}'+
'.g-box h1{font-size:1.5rem;line-height:1.2;margin:0 0 6px}'+
'.g-box p{margin:8px 0}'+
'.g-hint{color:var(--muted,#4d4d4d);font-size:.92rem}'+
'.g-forgot{margin:8px 0 0}.g-forgot a{display:inline-flex;align-items:center;min-height:44px;color:inherit;font-weight:600}'+
'.g-pwrap{position:relative}.g-pwrap input{padding-right:56px}.g-eye{position:absolute;top:0;right:0;width:44px;height:100%;min-width:44px;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:3px;background:none;color:var(--muted,#4d4d4d);cursor:pointer}.g-eye:hover,.g-eye[aria-pressed="true"]{color:var(--ink,#111)}.g-eye svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.g-eye:focus-visible{outline:3px solid var(--accent,#111);outline-offset:-3px}'+
'.g-btn.g-submit{width:100%;min-height:48px;font-size:1.05rem}'+
/* sign-in screen scrolls with the page: no inner scrollbar */
'html.g-open,html.g-open body{overflow-x:hidden;height:auto;min-height:100dvh}html.g-open body{padding:0!important;margin:0}html.g-open body>*:not(.g-ov):not(script):not(style):not(link){display:none!important}html.g-open .g-ov{position:relative;inset:auto;min-height:100dvh;overflow:visible}'+
'.g-land{max-width:720px;margin-inline:auto;margin-block:0 28px;text-align:center}.g-land .eyebrow{font:700 .78rem system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--accent,#F5C542);margin:6px 0 10px}.g-land h2{font:700 clamp(1.7rem,6vw,2.5rem)/1.15 BLSerif,Georgia,serif;margin:0 0 12px;color:var(--ink,#fff)}.g-land h2 em{font-style:normal;color:var(--accent,#F5C542)}.g-land .lead{font-size:1.05rem;color:var(--muted,#ccc);max-width:36em;margin:0 auto 18px}.g-land .acts{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:26px}.g-land .acts a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:99px;font-weight:700;text-decoration:none;border:2px solid var(--accent,#F5C542)}.g-land .acts a.pri{background:var(--accent,#F5C542);color:var(--accent-ink,#111)}.g-land .acts a.sec{color:var(--ink,#fff)}.g-land h3{font:700 1.15rem system-ui,sans-serif;margin:26px 0 12px;color:var(--ink,#fff)}.g-land .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;text-align:left}.g-land .cd{background:var(--card,#222);border:1px solid var(--line,#444);border-radius:14px;padding:16px}.g-land .cd b{display:block;margin-bottom:4px}.g-land .cd p{margin:0;color:var(--muted,#ccc);font-size:.95rem}.g-land .cd.vip{border:2px solid var(--accent,#F5C542)}.g-land .amt{font:800 1.9rem system-ui,sans-serif;color:var(--ink,#fff)}.g-land .amt small{font-size:.9rem;font-weight:600;color:var(--muted,#ccc)}.g-land .curbar{display:inline-flex;gap:6px;margin:0 auto 14px;padding:4px;border-radius:99px;border:1px solid var(--line,#612C31);background:var(--card,#361215)}.g-land .curbar button{min-height:44px;padding:6px 14px;border:0;border-radius:99px;background:transparent;color:var(--ink,#fff);font-weight:700;cursor:pointer}.g-land .curbar button[aria-pressed="true"]{background:var(--accent,#F5C542);color:var(--accent-ink,#310D10)}.g-land .cd{display:flex;flex-direction:column;gap:8px}.g-land .cd p{flex:1}.g-land .cd a.ccta{margin-top:6px;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:99px;font-weight:700;font-size:.92rem;text-decoration:none;border:1.5px solid var(--accent,#F5C542);color:var(--ink,#fff)}.g-land .cd.vip a.ccta{background:var(--accent,#F5C542);color:var(--accent-ink,#310D10)}.g-land .plbox{margin-top:16px;padding:16px;border-radius:14px;border:1px solid var(--accent,#F5C542);background:var(--card,#361215);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;text-align:left}.g-land .plbox a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:99px;font-weight:700;background:var(--accent,#F5C542);color:var(--accent-ink,#310D10);text-decoration:none}'+
'.g-box label{display:block;font-weight:700;margin:14px 0 4px}'+
'.g-box input{width:100%;min-height:46px;padding:8px 10px;font:inherit;font-size:16px;color:var(--ink,#111);background:var(--surface,var(--bg,#fff));border:2px solid var(--line,#b8b8b8);border-radius:3px}'+
'html input:not([type=checkbox]):not([type=radio]):not([type=range]),html select,html textarea{border-color:var(--muted,#6b7280)}'+
'@media (pointer:coarse){html button,html .btn,html .g-btn,html a.card{min-height:44px}html button.small{min-height:40px;padding-inline:14px}}'+
'.g-box input:focus-visible,.g-btn:focus-visible,.g-tab:focus-visible{outline:3px solid var(--accent,#111);outline-offset:2px}'+
'.g-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}'+
'.g-btn{min-height:46px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer;border-radius:3px;border:2px solid var(--accent,#111);background:var(--accent,#111);color:var(--accent-ink,#fff)}'+
'html[data-theme="light"] .g-btn.g-cta,html[data-theme="light"] a.g-btn.g-cta:not(.ghost){border:2px solid #0f2a50!important}'+
'.g-btn.g-cta,a.g-btn.g-cta:not(.ghost){background:#fff;border-color:#fff;color:#0f2a50;font-weight:700;flex:1 1 100%;font-size:1.05rem;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;text-align:center;box-shadow:0 2px 0 rgba(0,0,0,.25)}.g-btn.g-cta:hover{filter:brightness(1.08)}'+
'.g-btn.ghost{background:transparent;color:var(--accent,#111)}'+
'.g-btn[disabled]{opacity:.6;cursor:default}'+
'.g-tabs{display:flex;gap:8px;margin:14px 0 4px}'+
'.g-tab{flex:1;min-height:44px;font:inherit;font-weight:700;cursor:pointer;border:2px solid var(--line,#b8b8b8);background:transparent;color:var(--ink,#111);border-radius:3px}'+
'.g-tab[aria-pressed="true"]{background:var(--accent,#111);color:var(--accent-ink,#fff);border-color:var(--accent,#111)}'+
'.g-err{color:var(--bad,#9c2a22);font-weight:700;min-height:1.3em;margin:10px 0 0}'+
'.g-ok{color:var(--ok,#1d5e2e);font-weight:700}'+
'.g-stagebox{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:14px 0;padding:12px 14px;border:2px solid var(--accent,#111);border-radius:3px;background:var(--surface,var(--bg,#fff))}'+
'.g-stagebox label{font-weight:700;margin:0}.g-stagebox select{min-height:46px;min-width:9em;padding:6px 10px;font:inherit;font-size:1.05rem;color:var(--ink,#111);background:var(--bg,#fff);border:2px solid var(--line,#b8b8b8);border-radius:3px}'+
'.g-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px 14px;max-width:1120px;margin:0 auto 10px;padding:6px 16px 0;box-sizing:border-box;font-size:.92rem;color:var(--muted,#4d4d4d)}'+
'.g-bar b{color:var(--ink,#111)}'+
'.g-sz{display:inline-flex;align-items:center;gap:6px}.g-sz button{border:2px solid var(--line,#b8b8b8);border-radius:3px;padding:2px 10px;min-width:44px;min-height:44px;font-weight:700;color:var(--ink,#111);background:none;cursor:pointer;text-decoration:none}.g-sz button[disabled]{opacity:.4;cursor:default}.g-sz span{min-width:7.5em;text-align:center}.g-bar a,.g-bar button{font:inherit;font-size:.92rem;color:var(--ink,#111);background:none;border:0;border-bottom:1px solid currentColor;padding:6px 2px;cursor:pointer;text-decoration:none;min-height:36px}';

var CSS2=
'.g-top{position:sticky;top:10px;z-index:60;display:flex;align-items:center;gap:10px;max-width:calc(100% - 24px);margin:10px auto 12px}.g-top .g-bar:not(.gp){position:static!important;margin:0!important;max-width:none!important;flex:1;min-width:0}'+
'.g-back{width:54px;height:54px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--nav-bg,rgba(11,23,51,.93));border:1px solid var(--nav-line,#27407a);color:var(--accent,#e4c06a)!important;box-shadow:0 8px 24px rgba(0,0,0,.35);text-decoration:none}.g-back svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.g-back:active{transform:scale(.95)}@media(max-width:480px){.g-top .g-logoc span{display:none}}'+
'.g-bar .g-home{display:inline-flex;align-items:center;gap:6px;border-bottom:0;min-height:44px}.g-bar .g-home svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'+
'.g-bar{align-items:center}.g-name{font-weight:700;color:var(--ink,#111);max-width:40vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.g-um{position:relative;display:inline-flex}.g-bar .g-avbtn{border:2px solid var(--accent,#c9a13b);border-bottom:2px solid var(--accent,#c9a13b);width:44px;height:44px;min-height:44px;padding:0;border-radius:50%}'+
'.g-mn{display:none;position:absolute;right:0;top:calc(100% + 8px);width:300px;max-width:92vw;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--line,#999);border-top:4px solid var(--accent,#c9a13b);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.4);padding:6px;z-index:9000;text-align:left}.g-mn.on{display:block}'+
'.g-mn-h{display:flex;align-items:center;gap:12px;padding:10px 10px 12px;border-bottom:1px solid var(--line,#999);margin-bottom:4px}.g-mn-h b{display:block}.g-mn-h small{display:block;color:var(--muted,#555);overflow:hidden;text-overflow:ellipsis}'+
'.g-bar .g-mi,.g-bar .g-mr{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:6px 10px;border:0;background:transparent;color:var(--ink,#111);text-align:left;border-radius:10px;font:inherit;font-size:1rem;text-decoration:none;box-sizing:border-box;cursor:pointer}.g-bar .g-mi:hover{background:var(--chip,#eee)}'+
'.g-bar .g-amb svg{color:var(--accent,#f5c542)}.g-bar .g-mi-s{display:block;font-size:.78rem;line-height:1.2;color:var(--muted,#666);margin-top:2px}.g-bar .g-amb:after{content:"";width:7px;height:7px;border-top:2px solid var(--muted,#999);border-right:2px solid var(--muted,#999);transform:rotate(45deg);margin-right:4px;flex:none}'+
'.bla{position:relative}.bla-h{display:flex;align-items:center;gap:12px;min-height:46px;padding:6px 10px;box-sizing:border-box;color:var(--ink,#111);font-size:1rem}.bla-h>span{flex:1}.bla svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}.bla img{width:22px;height:15px;object-fit:cover;border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.15);flex:none;margin:0}'+
'.bla .bla-b.bla-b{display:inline-flex;align-items:center;gap:8px;width:auto;min-height:38px;height:38px;margin:0;padding:0 10px 0 12px;border:2px solid var(--accent,#c9a13b);border-radius:999px;background:transparent;color:var(--ink,#111);font:700 .88rem/1 system-ui,sans-serif;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer}.bla-c{display:inline-flex;align-items:center;gap:8px}.bla-b>svg{width:16px!important;height:16px!important;transition:transform .15s}.bla-b[aria-expanded=true]>svg{transform:rotate(180deg)}html.fx-off .bla-b>svg{transition:none}'+
'.bla .bla-l{position:absolute;right:4px;top:calc(100% - 2px);z-index:30;display:flex;flex-direction:column;gap:2px;width:min(300px,84vw);max-height:min(66vh,510px);overflow:auto;box-sizing:border-box;padding:6px;border:2px solid var(--accent,#c9a13b);border-radius:16px;background:var(--card,#fff);box-shadow:0 14px 34px rgba(0,0,0,.45)}.bla .bla-l[hidden]{display:none}'+
'.bla .bla-o.bla-o{display:flex;align-items:center;gap:12px;width:100%;min-height:42px;height:auto;flex:none;margin:0;padding:7px 10px;border:0;border-radius:10px;background:transparent;color:var(--ink,#111);font:600 .95rem/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none;text-align:left;box-shadow:none;cursor:pointer}.bla-o>span{flex:1;min-width:0}.bla-o small{display:block;margin-top:3px;font:500 .76rem/1.25 system-ui,sans-serif;color:var(--muted,#666)}.bla-o small:empty,.bla-o i{display:none}.bla-o>svg:first-child{width:22px}'+
'.bla-o>svg:nth-last-child(-n+3){display:none}.bla-o.on>svg:nth-last-child(3),.bla-o.lock:not(.play)>svg:nth-last-child(2),.bla-o.lock.play>svg:last-child{display:block}.bla-o.lock>img{filter:grayscale(1);opacity:.55}.bla-o.lock>svg{color:var(--accent,#c9a13b)}.bla-o.lock i{display:block;height:4px;margin-top:6px;border-radius:9px;background:linear-gradient(var(--accent,#c9a13b),var(--accent,#c9a13b)) 0/calc(var(--p,0)*100%) 100% no-repeat,var(--line,#ccc)}'+
'.bla .bla-o.bla-o:hover{background:rgba(127,127,127,.18)}.bla .bla-o.bla-o.on{background:var(--accent,#c9a13b);color:var(--accent-ink,#14213d)}.bla-o.on small{color:inherit;opacity:.85}.bla button:focus-visible{outline:3px solid var(--focus,var(--accent,#c9a13b));outline-offset:2px}'+
'.g-mr>span:first-of-type{flex:1}.g-mi svg,.g-mr svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}'+
'.g-bar .g-mi.out{border-top:1px solid var(--line,#999);border-radius:0 0 10px 10px;margin-top:4px}'+
'.g-bar .g-sw{width:46px;height:26px;min-height:26px;border-radius:13px;border:0;background:#8a8f99;position:relative;padding:0;flex:none}.g-sw u{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}.g-bar .g-sw.on{background:var(--accent,#c9a13b)}.g-sw.on u{left:23px}'+
'.g-mn .g-sz button{min-width:44px;min-height:44px;padding:0 10px}.g-mn-g{font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#666);padding:8px 10px 2px;margin-top:4px;border-top:1px solid var(--line,#999)}.g-mn-g:first-of-type{border-top:0;margin-top:0}.g-mn .lang-sel{gap:6px}'+
'.g-nav{position:fixed;left:0;right:0;bottom:0;z-index:5000;display:flex;background:var(--card,#fff);border-top:1px solid var(--line,#999);padding-bottom:env(safe-area-inset-bottom,0px)}.g-nav .gn-i{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;min-height:56px;box-sizing:border-box;color:var(--muted,#666);text-decoration:none;font-size:.8rem;font-weight:700}.g-nav .gn-i.on{color:var(--accent,#c9a13b)}.g-nav .gn-e{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;line-height:1}.g-nav .gn-e svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.gp{display:block!important;max-width:none!important;margin:8px 0 0!important;padding:0!important}.g-gamebody{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}'+
'.g-ig{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid var(--line,#999);color:var(--accent,#c9a13b);text-decoration:none}.g-ig svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.g-ig:hover{background:var(--chip,#eee)}.g-hov{position:fixed;inset:0;z-index:10000;background:rgba(5,10,25,.65);display:flex;align-items:center;justify-content:center;padding:16px}.g-hdlg{background:var(--card,#fff);color:var(--ink,#111);border-top:6px solid var(--accent,#c9a13b);border-radius:14px;max-width:480px;width:100%;padding:20px;box-sizing:border-box;max-height:90vh;overflow:auto}'+
'@media(max-width:560px){.g-mn{position:fixed;left:8px;right:8px;top:auto;bottom:8px;width:auto;max-width:none;border-radius:18px;max-height:85vh;overflow:auto}.g-name{max-width:34vw}}body.bl-mg #bl-off{top:0!important;bottom:auto!important}';
var LDCSS='.g-ov.bl-ld-ov{padding:0!important;background:var(--bg,#0b1633)!important;overflow:hidden}'+'.g-ov.bl-ld-gm{background:#070b14!important}'+'.g-ld{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:100vh;min-height:100dvh}'+'.bl-nld{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px}'+'.bl-nst{position:relative;width:158px;height:158px;display:grid;place-items:center;transform:translate3d(0,0,0) scale(.36);opacity:0;will-change:transform,opacity;backface-visibility:hidden;transition:transform .56s cubic-bezier(.22,1,.36,1),opacity .42s ease}.bl-nld.bl-n-in .bl-nst{transform:translate3d(0,0,0) scale(1);opacity:1}.bl-nld.bl-vanish .bl-nst{transition:transform 1.15s cubic-bezier(.22,1,.36,1),opacity 1.05s ease;transform:translate3d(0,0,0) scale(.34);opacity:0}.bl-nb{display:none!important}'+'.bl-rt,.bl-rs{position:absolute;inset:0;width:100%;height:100%}'+'.bl-rs{will-change:transform;animation:blSpin 1.35s linear infinite}'+'.bl-rt circle{fill:none;stroke:rgba(217,177,95,.2);stroke-width:2}'+'.bl-rs circle{fill:none;stroke:url(#blGoldG);stroke-width:2.6;stroke-linecap:round;stroke-dasharray:125 330}'+'@keyframes blSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}'+'.bl-sw{position:relative;width:96px;height:112px;display:grid;place-items:center;transform:translateZ(0)}'+'.bl-sw img{width:96px;height:112px;object-fit:contain;display:block;animation:none!important;filter:none!important}'+'.bl-sm{position:absolute;inset:0;pointer-events:none;-webkit-mask-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 116%22%3E%3Cpath fill=%22%23000%22 d=%22M50 3 C68 3 86 8 95 14 L95 56 C95 85 75 104 50 113 C25 104 5 85 5 56 L5 14 C14 8 32 3 50 3 Z%22/%3E%3C/svg%3E");mask-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 116%22%3E%3Cpath fill=%22%23000%22 d=%22M50 3 C68 3 86 8 95 14 L95 56 C95 85 75 104 50 113 C25 104 5 85 5 56 L5 14 C14 8 32 3 50 3 Z%22/%3E%3C/svg%3E");-webkit-mask-size:100% 100%;mask-size:100% 100%;overflow:hidden;transition:opacity .2s ease}'+'.bl-sb{position:absolute;inset:-20%;background:linear-gradient(115deg,transparent 40%,rgba(255,250,232,.42) 50%,transparent 60%);will-change:transform;animation:blSheen 2.2s ease-in-out infinite}'+'@keyframes blSheen{0%,20%{transform:translate3d(-130%,0,0)}70%,100%{transform:translate3d(130%,0,0)}}'+'.bl-nb{width:108px;height:2.5px;border-radius:999px;background:rgba(128,128,128,.22);overflow:hidden;transition:opacity .35s ease,transform .35s ease;will-change:transform,opacity}'+'.bl-nb i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#b88b35,#f7df9c);transform-origin:left center;transform:scaleX(.08);transition:transform .18s linear;will-change:transform}'+'.bl-vanish .bl-nst{transition:transform 1.15s cubic-bezier(.22,1,.36,1),opacity 1.15s cubic-bezier(.22,1,.36,1);transform:translate3d(0,0,0) scale(.34);opacity:0}'+'.bl-vanish .bl-sm{opacity:0}'+'.bl-vanish .bl-nb{opacity:0;transform:scaleX(.4)}'+'.bl-gld{position:fixed;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#141b2c;will-change:transform,opacity}'+'.bl-gld.bl-gexit{transition:transform .55s cubic-bezier(.22,1,.36,1),opacity .55s ease;transform:scale(1.06);opacity:0}'+'.bl-ctop{height:112px;background:linear-gradient(180deg,#1b2438,#26324d);border-bottom:3px solid #101624;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px;position:relative;z-index:4}'+'.bl-led{background:#070a10;border:2px solid #3c4866;border-radius:8px;padding:6px 14px;display:flex;align-items:center;gap:8px}'+'.bl-ldot{width:8px;height:8px;border-radius:50%;background:var(--bl-lc,#dc241f);box-shadow:0 0 8px var(--bl-lc,#dc241f);animation:blBlink 1s ease-in-out infinite}'+'@keyframes blBlink{0%,100%{opacity:1}50%{opacity:.4}}'+'.bl-ltxt{font-family:"Courier New",monospace;font-size:12px;font-weight:700;letter-spacing:.1em;color:#ffd06b}'+'.bl-rail{position:absolute;top:108px;left:0;right:0;height:6px;background:linear-gradient(180deg,#cfd8ea,#7b88a6);z-index:6}'+'.bl-stp{position:absolute;top:112px;width:24px;height:62px;z-index:5;transform-origin:top center;will-change:transform;animation:blSway 1.7s ease-in-out infinite}'+'.bl-stp.s1{left:min(10vw,44px)}.bl-stp.s2{right:min(10vw,44px);animation-delay:-.55s}'+'.bl-stp b{display:block;width:4px;height:36px;background:#232c42;margin:0 auto}'+'.bl-stp u{display:block;width:22px;height:22px;border-radius:50%;border:4px solid #d9b15f;margin:-2px auto 0;text-decoration:none}'+'@keyframes blSway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(7deg)}}'+'.bl-cmid{flex:1;background:linear-gradient(180deg,#27324b,#1d263b);padding:18px 18px 0;display:flex;flex-direction:column;align-items:center;position:relative}'+'.bl-win{position:relative;width:100%;max-width:440px;height:min(44vh,300px);border-radius:20px;border:7px solid #121826;background:#060912;overflow:hidden}'+'.bl-tw{position:absolute;inset:0;background:linear-gradient(180deg,#0b1020,#131c33 52%,#090d19)}'+'.bl-ts{position:absolute;top:48%;left:0;right:0;height:6px;background:var(--bl-lc,#dc241f);opacity:.5}'+'.bl-tl{position:absolute;top:16%;left:0;width:200%;height:12px;display:flex;justify-content:space-around;will-change:transform;animation:blRush .75s linear infinite}'+'.bl-tl i{display:block;width:48px;height:7px;border-radius:99px;background:#fff3c4;box-shadow:0 0 16px 4px rgba(255,220,120,.5)}'+'.bl-tp{position:absolute;inset:0;width:200%;display:flex;justify-content:space-around;will-change:transform;animation:blRush .95s linear infinite}'+'.bl-tp i{display:block;width:18px;height:100%;background:linear-gradient(90deg,#070a12,#1b2438 50%,#070a12);opacity:.9}'+'@keyframes blRush{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}'+'.bl-wg{position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,.11),transparent 35%,transparent 72%,rgba(255,255,255,.06));pointer-events:none;z-index:3}'+'.bl-leo{position:absolute;bottom:102px;left:50%;width:min(58vw,230px);z-index:6;display:flex;justify-content:center;will-change:transform;animation:blRumble .65s ease-in-out infinite;pointer-events:none}'+'.bl-leo img{width:100%;height:auto;object-fit:contain;display:block}'+'@keyframes blRumble{0%,100%{transform:translate3d(-50%,0,0)}35%{transform:translate3d(-50%,-2.5px,0)}70%{transform:translate3d(-50%,1px,0)}}'+'.bl-cbot{height:118px;background:linear-gradient(180deg,#1b2438,#111726);border-top:3px solid #2f3d5e;position:relative;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:0 28px}'+'.bl-glbl{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(235,241,255,.78)}'+'.bl-gb{width:100%;max-width:220px;height:5px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}'+'.bl-gb i{display:block;height:100%;width:100%;background:var(--bl-lc,#dc241f);transform-origin:left center;transform:scaleX(.08);transition:transform .18s linear;will-change:transform}'+'.bl-sk{display:block;border-radius:10px;background:linear-gradient(90deg,rgba(128,128,128,.16),rgba(128,128,128,.30),rgba(128,128,128,.16));background-size:200% 100%;animation:gSk 1.4s ease-in-out infinite}'+'@keyframes gSk{0%{background-position:200% 0}100%{background-position:-200% 0}}'+'@media(prefers-reduced-motion:reduce){.bl-rs,.bl-sb,.bl-stp,.bl-tl,.bl-tp,.bl-leo,.bl-sk{animation:none!important}}';
var LD=null,LDP=0;
function ldOn(){try{return localStorage.getItem('bl-tfx')!=='0';}catch(e){return true;}}
function ldProg(p){if(p>LDP)LDP=p;if(LD)LD.progress(LDP);}
function ldMount(){
  if(LD||!overlay)return;
  var box=overlay.querySelector('.g-ld');if(!box)return;
  var base=window.BL_BASE||'',isEs=COURSE.id==='es',gm=false,rm=false;
  try{gm=localStorage.getItem('bl-game')==='1';}catch(e){}
  try{rm=matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){}
  box.textContent='';
  overlay.classList.add('bl-ld-ov');
  if(gm){
    overlay.classList.add('bl-ld-gm');
    var act='';try{act=localStorage.getItem('bl-metro-act')||'';}catch(e){}
    var lm=isEs?{c:'#2DBEF0',t:'PR\u00d3XIMA: MADRID'}:act==='grammar'?{c:'#169B62',t:'NEXT STOP: IRELAND'}:act==='workbook'?{c:'#1f5fd0',t:'NEXT STOP: NEW YORK'}:{c:'#dc241f',t:'NEXT STOP: LONDON'};
    var wrap=document.createElement('div');wrap.className='bl-gld';wrap.style.setProperty('--bl-lc',lm.c);
    wrap.innerHTML='<div class="bl-ctop"><div class="bl-led"><span class="bl-ldot"></span><span class="bl-ltxt">'+lm.t+'</span></div></div><div class="bl-rail"></div><div class="bl-stp s1"><b></b><u></u></div><div class="bl-stp s2"><b></b><u></u></div><div class="bl-cmid"><div class="bl-win"><div class="bl-tw"></div><div class="bl-ts"></div><div class="bl-tl"><i></i><i></i><i></i><i></i></div><div class="bl-tp"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="bl-wg"></div></div></div><div class="bl-leo"><img src="'+base+'img/leo/'+(isEs?'back-es.webp':'back.webp')+'" alt=""></div><div class="bl-cbot"><div class="bl-glbl">'+(isEs?'LLEGANDO A LA ESTACI\u00d3N\u2026':'APPROACHING STATION\u2026')+'</div><div class="bl-gb"><i></i></div></div>';
    box.appendChild(wrap);
    var bar=wrap.querySelector('.bl-gb i');
    LD={progress:function(p){if(bar)bar.style.transform='scaleX('+Math.max(.08,Math.min(1,p))+')';},finish:function(cb){if(bar)bar.style.transform='scaleX(1)';if(rm){cb();return;}requestAnimationFrame(function(){wrap.classList.add('bl-gexit');});setTimeout(cb,560);},destroy:function(){overlay&&overlay.classList.remove('bl-ld-ov','bl-ld-gm');}};
  }else{
    var wrap=document.createElement('div');wrap.className='bl-nld';
    var shSrc=base+(isEs?'img/britland-shield-es.svg':'img/britland-shield.svg');
    wrap.innerHTML='<div class="bl-nst"><svg class="bl-rt" viewBox="0 0 158 158"><circle cx="79" cy="79" r="72"/></svg><svg class="bl-rs" viewBox="0 0 158 158"><defs><linearGradient id="blGoldG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b88b35"/><stop offset="50%" stop-color="#fff0c2"/><stop offset="100%" stop-color="#d9b15f"/></linearGradient></defs><circle cx="79" cy="79" r="72"/></svg><div class="bl-sw"><img src="'+shSrc+'" alt=""><div class="bl-sm"><div class="bl-sb"></div></div></div></div>';
    box.appendChild(wrap);
    var warm=false;try{warm=sessionStorage.getItem('bl-booted')==='1';sessionStorage.setItem('bl-booted','1');}catch(e){}
    var shown=false,slowT=null;
    function showShield(){if(shown)return;shown=true;requestAnimationFrame(function(){requestAnimationFrame(function(){wrap.classList.add('bl-n-in');});});}
    if(document.documentElement.classList.contains('bl-fly-in')){/* the card from the home is the loading view */}else if(!warm){showShield();}else{slowT=setTimeout(showShield,1000);}
    LD={
      progress:function(){},
      finish:function(cb){
        clearTimeout(slowT);
        if(!shown||rm||!ldOn()){cb();return;}
        requestAnimationFrame(function(){wrap.classList.remove('bl-n-in');wrap.classList.add('bl-vanish');});
        setTimeout(cb,1180);
      },
      destroy:function(){clearTimeout(slowT);overlay&&overlay.classList.remove('bl-ld-ov','bl-ld-gm');}
    };
  }
  LD.progress(LDP);
}
function ldEnd(cb){if(!LD){cb();return;}var d=false,go=function(){if(d)return;d=true;try{LD.destroy();}catch(e){}LD=null;cb();};LD.finish(go);setTimeout(go,1800);}
function loadingView(){
  var o=showOverlay();o.setAttribute('aria-label','Loading');o.setAttribute('aria-busy','true');
  o.append(el('div',{class:'g-ld',role:'status'}));
  ldProg(.08);try{ldMount();}catch(e){}
}
var LOGINCSS=
'.g-ov{background:radial-gradient(circle at 50% 28%,rgba(212,173,66,.12),transparent 58%),var(--bg,#0b1733)!important}'+
'.g-box{max-width:420px!important;margin:4vh auto 0!important;border-radius:24px!important;border:1px solid rgba(245,211,108,.3)!important;padding:20px 22px 24px!important;box-shadow:0 20px 50px rgba(0,0,0,.42)!important;animation:blLoginIn .34s cubic-bezier(.22,1,.36,1)}'+
'[data-theme="light"] .g-box{box-shadow:0 18px 44px rgba(14,31,74,.12)!important;border-color:rgba(184,140,30,.32)!important}'+
'@keyframes blLoginIn{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}'+
'.g-box .g-langrow{display:flex;justify-content:flex-end;margin:0 0 6px!important}'+
'.g-box .bl-lock{flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;gap:8px!important;margin:0 auto 4px!important}'+
'.g-box .bl-lock img{height:56px!important;width:auto!important}'+
'.g-box .g-hint{text-align:center;font-size:.82rem!important;margin:6px 0 12px!important}'+
'.g-box#g-login>h1{display:none!important}'+
'.g-box .g-tabs{display:grid!important;grid-template-columns:1fr 1fr;gap:4px!important;padding:4px;border-radius:999px;background:var(--surface,rgba(255,255,255,.06));border:1px solid var(--line,rgba(255,255,255,.14));margin:10px 0 16px!important}'+
'.g-box .g-tab{border:0!important;min-height:38px!important;border-radius:999px!important;background:transparent!important;color:var(--mut,inherit)!important;font-weight:700!important;box-shadow:none!important}'+
'.g-box .g-tab[aria-pressed="true"]{background:#c9a23a!important;color:#171204!important}'+
'.g-box input:not([type="checkbox"]):not([type="radio"]){border-radius:14px!important;border:1px solid var(--line,rgba(255,255,255,.16))!important;min-height:46px!important;padding:0 14px!important;transition:border-color .16s,box-shadow .16s}'+
'.g-box input:not([type="checkbox"]):not([type="radio"]):focus{outline:none!important;border-color:#c9a23a!important;box-shadow:0 0 0 3px rgba(201,162,58,.22)!important}'+
'.g-box .g-pwrap input{padding-right:48px!important}'+
'.g-box .g-eye{border-radius:999px!important}'+
'.g-box .g-btn:not(.ghost){min-height:48px!important;width:100%;border-radius:999px!important;border:0!important;border-bottom:0!important;background:linear-gradient(180deg,#d8b24c 0%,#c9a23a 100%)!important;color:#171204!important;box-shadow:0 8px 20px rgba(201,162,58,.3),inset 0 1px 0 rgba(255,255,255,.32)!important}';
function injectCss(){var s=document.createElement('style');s.textContent=CSS+CSS2+LDCSS+LOGINCSS+(COURSE.css||'');document.head.append(s);}

function showOverlay(){
  if(!overlay){if(window.I18N&&I18N.def)I18N.def(COURSE.loginLang||'pt');overlay=el('div',{class:'g-ov',role:'dialog','aria-modal':'true','aria-label':'Sign in'});document.body.append(overlay);}
  if(LD){try{LD.destroy();}catch(e){}LD=null;}overlay.textContent='';overlay.removeAttribute('aria-busy');overlay.setAttribute('aria-label','Sign in');document.documentElement.classList.remove('g-open');return overlay;
}
function hideOverlay(){document.documentElement.classList.remove('g-open','bl-boot','bl-boot-gm');if(LD){try{LD.destroy();}catch(e){}LD=null;}if(overlay){overlay.remove();overlay=null;if(window.I18N){if(I18N.after)I18N.after();else if(I18N.def)I18N.def(COURSE.uiLang||'en');}}}
function langRow(){return window.I18N?el('div',{class:'g-langrow'},window.I18N.selector(true)):null;}
function brand(){return el('p',{class:'g-hint'},COURSE.id==='es'?'Área del alumno · Prof. Paulo Cruz':'Student Area - Teacher Paulo Cruz');}

function box(title){
  var o=showOverlay(),b=el('div',{class:'g-box'},langRow(),el('div',{class:'bl-lock','aria-label':'Britland Academy'},el('img',{src:(window.BL_BASE||'')+(COURSE.id==='es'?'img/britland-shield-es.svg':'img/britland-shield.svg'),alt:''}),BLWordmark({cls:'bl-name'})),brand(),el('h1',{},title));
  o.append(b);document.documentElement.classList.remove('bl-boot','bl-boot-gm');document.documentElement.classList.add('g-open');return b;
}
/* /espanol: show the value proposition before the closed sign-in screen */
function landing(){
  var WA='https://wa.me/5511914881274?text='+encodeURIComponent('¡Hola! Quiero agendar mis 2 clases gratis en Britland Academy.');
  var waPlan=function(nm){return 'https://wa.me/5511914881274?text='+encodeURIComponent('¡Hola! Quiero probar las 2 clases gratis de español en el plan '+nm+' de Britland Academy.');};
  var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  var cur=/^America\/(Sao_Paulo|Fortaleza|Recife|Bahia|Manaus|Belem|Cuiaba|Campo_Grande|Rio_Branco|Porto_Velho|Boa_Vista|Maceio|Araguaina|Noronha)/.test(tz)?'BRL':'EUR';
  var P={essential:{EUR:55,BRL:239},'fluency-club':{EUR:105,BRL:441},'vip-intensive':{EUR:279,BRL:1290}},fxUsd=1.08;
  var fmtP=function(k){var x=P[k];if(cur==='BRL')return 'R$ '+x.BRL;if(cur==='USD')return 'US$ '+Math.round(x.EUR*fxUsd);return '€'+x.EUR;};
  var pE=el('span',{'data-plan':'essential'},fmtP('essential')),pF=el('span',{'data-plan':'fluency-club'},fmtP('fluency-club')),pV=el('span',{'data-plan':'vip-intensive'},fmtP('vip-intensive'));
  var paintP=function(){pE.textContent=fmtP('essential');pF.textContent=fmtP('fluency-club');pV.textContent=fmtP('vip-intensive');};
  var curBtns=[['EUR','EUR €'],['BRL','BRL R$'],['USD','USD US$']].map(function(x){
    var b=el('button',{type:'button','aria-pressed':String(cur===x[0])},x[1]);
    b.onclick=function(){cur=x[0];curBtns.forEach(function(q,i){q.setAttribute('aria-pressed',String(['EUR','BRL','USD'][i]===cur));});paintP();};
    return b;
  });
  var L=el('section',{class:'g-land','aria-labelledby':'g-land-h'},
    el('p',{class:'eyebrow'},'Britland Academy · Español · Preparación DELE A1–C2'),
    el('h2',{id:'g-land-h'},'Hable español ',el('em',{},'sin trabarse')),
    el('p',{class:'lead'},'Clases en vivo por videollamada con el Prof. Paulo Cruz. Hablas desde el primer minuto, te corrigen al instante y avanzas a tu ritmo.'),
    el('div',{class:'acts'},el('a',{class:'pri',href:WA,target:'_blank',rel:'noopener'},'Agendar 2 clases gratis →'),el('a',{class:'sec',href:'#g-login',onclick:function(ev){ev.preventDefault();var t=document.getElementById('g-login');if(!t)return;var rm=false;try{rm=matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){}t.scrollIntoView({behavior:rm?'auto':'smooth',block:'center'});setTimeout(function(){var i=document.getElementById('g-email');if(i)i.focus({preventScroll:true});},rm?0:550);}},'Ya soy alumno: acceder al panel ↓')),
    el('h3',{},'Cómo son las clases'),
    el('div',{class:'cards'},
      el('div',{class:'cd'},el('b',{},'Hablas todo el tiempo'),el('p',{},'Preguntas y respuestas cortas, en ritmo constante. La mayor parte de la clase es tu voz, no la del profesor.')),
      el('div',{class:'cd'},el('b',{},'Corrección al instante'),el('p',{},'Cada error se corrige en el momento en que ocurre y repites hasta que suene natural.')),
      el('div',{class:'cd'},el('b',{},'Estudia también fuera de clase'),el('p',{},'Un área en línea con textos, audios y ejercicios corregidos automáticamente para practicar entre clases.'))),
    el('h3',{},'Planes'),
    el('div',{class:'curbar',role:'group','aria-label':'Moneda'},curBtns),
    (function(){
      var g=el('div',{class:'cards'},
        el('div',{class:'cd vip'},el('b',{},'Fluency Club · 1 o 2 alumnos'),el('div',{class:'amt'},el('small',{},'desde '),pF,el('small',{},' /mes')),el('p',{},'2 clases en vivo por semana (50 min). Solo tú o con un compañero de tu nivel.'),el('a',{class:'ccta',href:waPlan('Fluency Club'),target:'_blank',rel:'noopener'},'Empezar 2 clases gratis →')),
        el('div',{class:'cd'},el('b',{},'VIP Intensive · individual'),el('div',{class:'amt'},pV,el('small',{},' /mes')),el('p',{},'3 clases particulares por semana (50 min), enfocadas en tu objetivo.'),el('a',{class:'ccta',href:waPlan('VIP Intensive'),target:'_blank',rel:'noopener'},'Probar 2 clases gratis →')),
        el('div',{class:'cd'},el('b',{},'Essential · hasta 4 alumnos'),el('div',{class:'amt'},pE,el('small',{},' /mes')),el('p',{},'1 clase en vivo por semana (50 min), solo en los horarios con plaza.'),el('a',{class:'ccta',href:waPlan('Essential'),target:'_blank',rel:'noopener'},'Probar 2 clases gratis →')));
      try{if(CFG&&CFG.url&&CFG.key){
        fetch(CFG.url+'/rest/v1/pricing?id=eq.1&select=data',{headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key}}).then(function(r){return r.ok?r.json():null;}).then(function(j){var D=j&&j[0]&&j[0].data&&j[0].data.plans;if(!D)return;['essential','fluency-club','vip-intensive'].forEach(function(k){if(D[k]){if(D[k].EUR)P[k].EUR=D[k].EUR;if(D[k].BRL)P[k].BRL=D[k].BRL;}});var du=j[0].data.dupla;if(du&&du.EUR&&du.BRL)P['fluency-club']={EUR:+du.EUR,BRL:+du.BRL};paintP();}).catch(function(){});
        fetch(CFG.url+'/rest/v1/rpc/intl_fx',{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():null;}).then(function(a){if(Array.isArray(a))a.forEach(function(x){if(x.cur==='USD'&&+x.per_eur>0)fxUsd=+x.per_eur;});paintP();}).catch(function(){});
      }}catch(e){}
      return g;
    })(),
    el('div',{class:'plbox'},el('div',{},el('b',{},'¿Cuál es tu nivel de español?'),el('p',{class:'g-hint',style:'margin:2px 0 0'},'Haz el test gratuito en 5 minutos y descubre tu etapa ideal.')),el('a',{href:'placement.html'},'Hacer test de nivel →')));
  return L;
}
function message(title,lines,buttons){
  var b=box(title);
  lines.forEach(function(t){b.append(el('p',{},t));});
  if(buttons&&buttons.length)b.append(el('div',{class:'g-row'},buttons));
  var h=b.querySelector('h1');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});
  return b;
}
function btn(label,fn,ghost){return el('button',{type:'button',class:'g-btn'+(ghost?' ghost':''),onclick:fn},label);}

function niceError(e){
  var m=(e&&e.message)||String(e||'');
  if(/invalid login/i.test(m))return 'Wrong e-mail or password.';
  if(/already registered|already been registered/i.test(m))return 'This e-mail is already registered. Use "Log in".';
  if(/email not confirmed/i.test(m))return 'This e-mail is not confirmed yet. Ask your teacher.';
  if(/password/i.test(m)&&/(least|short|weak)/i.test(m))return 'Choose a longer password (at least 6 characters).';
  if(/rate limit|too many/i.test(m))return 'Too many attempts. Wait a few minutes and try again.';
  if(/failed to fetch|network/i.test(m))return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Try again.'+(m?' ('+String(m).slice(0,140)+')':'');
}

/* ---------- login / request access ---------- */
function showLogin(mode){
  mode=mode||'in';
  var b=box(mode==='in'?'Sign in':'Create account');
  b.id='g-login';
  if(COURSE.id==='es'&&b.parentNode)b.parentNode.insertBefore(landing(),b);
  b.append(el('div',{class:'g-tabs',role:'group','aria-label':'Sign in or create account'},
    el('button',{type:'button',class:'g-tab','aria-pressed':String(mode==='in'),onclick:function(){showLogin('in');}},'Log in'),
    el('button',{type:'button',class:'g-tab','aria-pressed':String(mode==='up'),onclick:function(){showLogin('up');}},'Create account')));
  if(mode==='up')b.append(el('p',{class:'g-hint'},'First time here? Fill in the form. Your teacher will approve your access.'));
  var name=el('input',{id:'g-name',type:'text',autocomplete:'name',maxlength:'60',enterkeyhint:'next'});
  var email=el('input',{id:'g-email',name:'email',type:'email',autocomplete:mode==='in'?'username':'email',inputmode:'email',autocapitalize:'none',spellcheck:'false',enterkeyhint:'next',placeholder:'name@example.com'});
  var bday=mode==='up'?bdPick(''):null;if(bday)bday.row.setAttribute('aria-labelledby','g-bd-l');
  var pass=el('input',{id:'g-pass',name:'password',type:'password',autocomplete:mode==='in'?'current-password':'new-password',enterkeyhint:'go',placeholder:'Your password'});
  var EYE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYE0='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.1A10.4 10.4 0 0112 6c6.400 0 10 6 10 6a17 17 0 01-3.200 3.800M6.600 6.700C3.700 8.500 2 12 2 12s3.600 7 10 7c1.700 0 3.200-.4 4.500-1"/><path d="M9.900 9.900a3 3 0 004.200 4.200"/></svg>';
  var eye=el('button',{type:'button',class:'g-eye','aria-pressed':'false','aria-label':'Show password',title:'Show password',onclick:function(){var show=pass.type==='password';pass.type=show?'text':'password';eye.setAttribute('aria-pressed',String(show));var l=show?'Hide password':'Show password';var t=window.I18N&&I18N.t?I18N.t(l):l;eye.setAttribute('aria-label',t);eye.title=t;eye.innerHTML=show?EYE0:EYE;pass.focus();}});
  eye.innerHTML=EYE;
  var passWrap=el('div',{class:'g-pwrap'},pass,eye);
  var err=el('p',{class:'g-err','aria-live':'polite'});
  var go=el('button',{type:'submit',class:'g-btn g-submit'},mode==='in'?'Access my dashboard':'Create account');
  var form=el('form',{novalidate:true},
    mode==='up'?[el('label',{for:'g-name'},'Your name'),name,el('label',{id:'g-bd-l'},'Date of birth'),bday.row]:null,
    el('label',{for:'g-email'},'E-mail'),email,
    el('label',{for:'g-pass'},mode==='in'?'Password':'Choose a password (at least 6 characters)'),passWrap,
    mode==='in'?el('p',{class:'g-forgot'},el('a',{href:'#',onclick:function(ev){ev.preventDefault();showForgot(email.value.trim());}},'Forgot my password')):null,
    err,el('div',{class:'g-row'},go));
  form.addEventListener('submit',function(ev){
    ev.preventDefault();err.textContent='';
    var em=email.value.trim().toLowerCase(),pw=pass.value,nm=name.value.trim().replace(/\s+/g,' ');
    if(mode==='up'&&!nm){err.textContent='Type your name.';name.focus();return;}
    if(mode==='up'&&!bday.get()){err.textContent=bday.why();bday.focus();return;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.textContent='Type a valid e-mail.';email.focus();return;}
    if(mode==='up'&&pw.length<6){err.textContent='The password needs at least 6 characters.';pass.focus();return;}
    if(!pw){err.textContent='Type your password.';pass.focus();return;}
    go.disabled=true;
    var p=mode==='in'?sb.auth.signInWithPassword({email:em,password:pw})
                     :sb.auth.signUp({email:em,password:pw,options:{data:{name:nm,course:(COURSE.id==='es'?'es':'en')}}});
    p.then(function(r){
      go.disabled=false;
      if(r.error){err.textContent=niceError(r.error);return;}
      if(mode==='up'){try{localStorage.setItem('bl-pending-bd',bday.get());}catch(e){}}
      if(mode==='up'&&!r.data.session){
        message('Check your e-mail',['We sent a link to confirm your e-mail. After that, your teacher will approve your access.'],[btn('Back',function(){showLogin('in');})]);
        return;
      }
      route();
    },function(e){go.disabled=false;err.textContent=niceError(e);});
  });
  b.append(form);
  (mode==='up'?name:email).focus({preventScroll:true});
}

/* ---------- forgot / reset password ---------- */
function dirUrl(){return location.origin+location.pathname.replace(/[^\/]*$/,'');}
function showForgot(prefill){
  var b=box('Recover password');
  b.append(el('p',{class:'g-hint'},'Type your e-mail. We will send a link so you can create a new password.'));
  var email=el('input',{id:'g-femail',type:'email',autocomplete:'email',inputmode:'email',autocapitalize:'none',spellcheck:'false',enterkeyhint:'go'});
  if(prefill)email.value=prefill;
  var err=el('p',{class:'g-err','aria-live':'polite'});
  var go=el('button',{type:'submit',class:'g-btn'},'Send link');
  var form=el('form',{novalidate:true},el('label',{for:'g-femail'},'E-mail'),email,err,
    el('div',{class:'g-row'},go,btn('Back',function(){showLogin('in');},true)));
  form.addEventListener('submit',function(ev){
    ev.preventDefault();err.textContent='';
    var em=email.value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.textContent='Type a valid e-mail.';email.focus();return;}
    go.disabled=true;
    sb.auth.resetPasswordForEmail(em,{redirectTo:dirUrl()}).then(function(r){
      go.disabled=false;
      if(r.error&&/rate limit|too many|seconds/i.test(r.error.message||'')){err.textContent='Wait a few minutes before asking for another link.';return;}
      if(r.error&&isNet(r.error)){err.textContent=niceError(r.error);return;}
      message('Check your e-mail',['If this e-mail has an account, we sent a link to create a new password.','Not there? Look in the spam folder too. The link works for 1 hour.'],[btn('Back to sign in',function(){showLogin('in');})]);
    },function(e){go.disabled=false;err.textContent=niceError(e);});
  });
  b.append(form);email.focus({preventScroll:true});
}
function showNewPass(){
  var b=box('Create new password');
  b.append(el('p',{class:'g-hint'},'Choose a password with at least 6 characters.'));
  var p1=el('input',{id:'g-np1',type:'password',autocomplete:'new-password',enterkeyhint:'next'});
  var p2=el('input',{id:'g-np2',type:'password',autocomplete:'new-password',enterkeyhint:'go'});
  var err=el('p',{class:'g-err','aria-live':'polite'});
  var go=el('button',{type:'submit',class:'g-btn'},'Save and sign in');
  var form=el('form',{novalidate:true},el('label',{for:'g-np1'},'New password'),p1,el('label',{for:'g-np2'},'Repeat the new password'),p2,err,el('div',{class:'g-row'},go));
  form.addEventListener('submit',function(ev){
    ev.preventDefault();err.textContent='';
    if(p1.value.length<6){err.textContent='The password needs at least 6 characters.';p1.focus();return;}
    if(p1.value!==p2.value){err.textContent='The two passwords are different.';p2.focus();return;}
    go.disabled=true;
    sb.auth.updateUser({password:p1.value}).then(function(r){
      go.disabled=false;
      if(r.error){err.textContent=/same|different from the old/i.test(r.error.message||'')?'Choose a password different from the old one.':niceError(r.error);return;}
      route();
    },function(e){go.disabled=false;err.textContent=niceError(e);});
  });
  b.append(form);p1.focus({preventScroll:true});
}
function expiredLink(){message('Link expired',['This link is no longer valid. Ask for a new one.'],[btn('Ask for a new link',function(){showForgot('');}),btn('Back to sign in',function(){showLogin('in');},true)]);}
/* link from the e-mail: #access_token=...&type=recovery (or #error_code=otp_expired) */
function handleRecovery(){
  var h=location.hash||'';if(h.length<2||!/type=recovery|error_code=/.test(h))return false;
  var q={};h.slice(1).split('&').forEach(function(x){var i=x.indexOf('=');if(i>0)q[x.slice(0,i)]=decodeURIComponent(x.slice(i+1).replace(/\+/g,' '));});
  try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
  if(q.error||q.error_code){expiredLink();return true;}
  if(q.type==='recovery'&&q.access_token&&q.refresh_token){
    sb.auth.setSession({access_token:q.access_token,refresh_token:q.refresh_token}).then(function(r){if(r.error)expiredLink();else showNewPass();},function(){expiredLink();});
    return true;
  }
  return false;
}

function signOut(){
  function wipe(){try{Object.keys(localStorage).forEach(function(k){if(/^sb-.*-auth-token/.test(k)||/^bl-off-/.test(k))localStorage.removeItem(k);});}catch(e){}location.reload();}
  return sb.auth.signOut({scope:'local'}).then(wipe,wipe);
}

/* ---------- top bar ---------- */
var SVG={lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',snd:'<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.500 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',chev:'<path d="M6 9l6 6 6-6"/>',voice:'<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M9 10.500h.01M12 10.500h.01M15 10.500h.01"/>',pass:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10.500" r="3.500"/><path d="M9 17.500h6"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.3 7.8-8 9-4.7-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>',back:'<path d="M15 5l-7 7 7 7"/>',home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',user:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',game:'<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',tsize:'<path d="M3 19l5-13 5 13M5 14h6M15 19l3.5-8 3.5 8M16.5 16h4"/>',insta:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17.3v.2"/>',out:'<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',panel:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8"/>',cake:'<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7z"/><path d="M8 11V8M12 11V8M16 11V8M4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 2 1.5 4 0"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8c-1-3-5-3.500-5-1.500S10 8 12 8zM12 8c1-3 5-3.500 5-1.500S14 8 12 8z"/>'};
function ico(k){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=SVG[k];return s;}
function paintAvatars(){
  if(!window.Profile||!prof)return;
  Array.prototype.forEach.call(document.querySelectorAll('[data-pf-av]'),function(n){window.Profile.paint(n,prof.avatar,prof.id||user.id);});
}
function setAvatar(id){if(prof)prof.avatar=id;try{if(user&&id!==localStorage.getItem('bl-pic-rand-'+user.id))localStorage.removeItem('bl-pic-rand-'+user.id);}catch(e){}paintAvatars();}
function firstName(){return String((prof&&prof.name)||'').trim().split(/\s+/)[0]||'';}
function thanksPay(){
  if(!sb||!prof||prof.is_admin||BUS)return;
  sb.from('charges').select('id,due_date,paid_on').not('paid_on','is',null).order('paid_on',{ascending:false}).limit(3).then(function(r){
    var rows=(r&&r.data)||[],lim=new Date();lim.setDate(lim.getDate()-14);var cut=lim.toISOString().slice(0,10),c=null;
    rows.forEach(function(x){if(c||x.paid_on<cut)return;try{if(!localStorage.getItem('bl-thanks-'+x.id))c=x;}catch(e){}});
    if(!c)return;
    try{localStorage.setItem('bl-thanks-'+c.id,'1');}catch(e){}
    var L=(function(){var l=window.I18N&&window.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:gLang();})(),mi=+String(c.due_date).slice(5,7)-1,
      MN=[['January','February','March','April','May','June','July','August','September','October','November','December'],
          ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],
          ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']][L],
      AB=[['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'],['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC']][L],
      T3=[['Thank you for your payment!','Your {m} payment is confirmed. We’re glad to have you at Britland Academy.','Continue'],
          ['Obrigado pelo seu pagamento!','O pagamento de {m} está confirmado. Que bom ter você na Britland Academy.','Continuar'],
          ['¡Gracias por tu pago!','Tu pago de {m} está confirmado. Nos alegra tenerte en Britland Academy.','Continuar']][L],
      late=Math.round((Date.parse(c.paid_on)-Date.parse(c.due_date))/864e5),tone=late<=0?'gold':late<=7?'silver':'bronze',
      ES=COURSE.id==='es',B=window.BL_BASE||'';
    var ov=el('div',{class:'g-hov'}),close=function(){document.removeEventListener('keydown',kd);try{if(ctl)ctl.destroy();}catch(e){}ov.remove();},kd=function(e){if(e.key==='Escape')close();},ctl=null;
    if(!document.getElementById('g-coin-css')){var st=document.createElement('style');st.id='g-coin-css';st.textContent='.g-pay{position:relative;background:var(--card,#10224a);color:var(--ink,#f2f5fa);border:1px solid var(--line,#27407a);border-top:4px solid var(--accent,#c9a13b);border-radius:16px;max-width:420px;width:100%;margin-top:70px;padding:78px 22px 22px;text-align:center;box-sizing:border-box}.g-pay .g-ch{position:absolute;left:0;right:0;top:-72px;height:140px;display:grid;place-items:center}.g-pay h2{margin:0 0 8px;font-family:Georgia,serif;font-size:1.3rem}.g-pay p{margin:0 0 16px;color:var(--muted,#b4bfd6);line-height:1.45}.g-pay .g-btn{border-radius:999px;min-width:150px}';document.head.append(st);}
    var host=el('div',{class:'g-ch'}),d=el('div',{class:'g-pay',role:'dialog','aria-modal':'true','aria-label':T3[0]},host,el('h2',{},T3[0]),el('p',{},T3[1].replace('{m}',MN[mi]||'')),el('button',{type:'button',class:'g-btn',onclick:close},T3[2]));
    ov.append(d);ov.addEventListener('click',function(e){if(e.target===ov)close();});document.addEventListener('keydown',kd);document.body.append(ov);
    var RM=false;try{RM=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('fx-off');}catch(e){}
    function coin(){
      if(!window.BLCoin||!host.isConnected)return;
      try{ctl=BLCoin.make(host,{size:112,tone:tone,intensity:'med',front:{text:AB[mi]||''},back:{src:B+'img/britland-shield'+(ES?'-es':'')+'.png',gold:true}});}catch(e){return;}
      if(RM){return;}
      try{host.animate([{transform:'translateY(150px) scale(.45)',opacity:0},{transform:'translateY(0) scale(1)',opacity:1}],{duration:750,easing:'cubic-bezier(.2,.9,.25,1)'});
        var sp=ctl.coin.animate([{transform:'rotateY(-900deg)'},{transform:'rotateY(0deg)'}],{duration:1400,easing:'cubic-bezier(.15,.7,.2,1)'});
        sp.onfinish=function(){try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}try{BLCoin.sound('spin',.7);}catch(e){}if(ctl)ctl.live(true);};
      }catch(e){if(ctl)ctl.live(true);}
    }
    if(window.BLCoin)coin();else{
      var lk=document.createElement('link');lk.rel='stylesheet';lk.href=B+'js/coin.css?v='+(window.BL_VERSION||'1');document.head.append(lk);
      var sc=document.createElement('script');sc.src=B+'js/coin.js?v='+(window.BL_VERSION||'1');sc.onload=coin;document.head.append(sc);}
  }).catch(function(){});
}
function pushInfo(text){
  var ov=el('div',{class:'g-hov'}),close=function(){document.removeEventListener('keydown',kd);ov.remove();},kd=function(e){if(e.key==='Escape')close();};
  var d=el('div',{class:'g-hdlg',role:'dialog','aria-modal':'true','aria-label':'Notifications'},el('h2',{style:'margin:0 0 10px'},'Notifications'),el('p',{},text),el('div',{class:'g-row',style:'justify-content:flex-end'},el('button',{type:'button',class:'g-btn',onclick:close},'Close')));
  ov.append(d);ov.addEventListener('click',function(e){if(e.target===ov)close();});document.addEventListener('keydown',kd);document.body.append(ov);
}
function pushRow(closeMenu){
  var P=function(){return window.BLPush;};
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent),can='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  if(!can&&!ios)return document.createComment('');
  var sw=el('button',{type:'button',class:'g-sw',role:'switch','aria-checked':'false','aria-label':'Notifications'},el('u'));
  var set=function(on){sw.setAttribute('aria-checked',on?'true':'false');sw.classList.toggle('on',!!on);};
  sw.addEventListener('click',function(){
    var p=P();
    if(!p){if(sw._ld)return;sw._ld=1;var ld=document.createElement('script');ld.src=(window.BL_BASE||'')+'js/push.js?v='+(window.BL_VERSION||'1');ld.onload=function(){sw._ld=0;sw.click();};ld.onerror=function(){sw._ld=0;closeMenu(false);pushInfo('Could not load the notifications module. Check your connection and try again. (push.js)');};document.head.append(ld);return;}
    if(!can){closeMenu(false);pushInfo('To get notifications on iPhone, first add the app to your Home Screen: tap Share, then Add to Home Screen. Open the app from there and turn Notifications on again.');return;}
    if(sw.getAttribute('aria-checked')==='true'){p.disable(sb).then(function(){set(false);},function(){});return;}
    if(Notification.permission==='denied'){closeMenu(false);pushInfo('Notifications are blocked for this app. Open your phone settings, find Britland, and allow notifications.');return;}
    p.enable(sb).then(function(){set(true);},function(e){if(e&&e.message==='denied'){closeMenu(false);pushInfo('Notifications were not allowed. You can allow them later in your phone settings.');}else{closeMenu(false);pushInfo('Could not turn notifications on. Try again in a moment. ('+String((e&&(e.message||e.details||e.code))||e).slice(0,120)+')');}});
  });
  if(can&&Notification.permission==='granted'){var t=setInterval(function(){var p=P();if(!p)return;clearInterval(t);p.current().then(function(s){set(!!s);if(s)p.sync(sb);}).catch(function(){});},300);setTimeout(function(){clearInterval(t);},6000);}
  return el('div',{class:'g-mr'},ico('bell'),el('span',{},'Notifications'),sw);
}
function helpCtx(){return {prof:prof,user:user,course:COURSE.id==='es'?'es':'en',getSb:function(){return window.Gate&&window.Gate.sb;},insta:function(){return ico('insta');},tour:function(){var M=document.getElementById('bl-metro');if(M&&M.getClientRects().length){var hb=M.querySelector('.tab[data-t="home"]');if(!gameShown()&&hb)hb.click();var k=0;(function w(){if(gameShown())return gameTour(true);if(k++<20)setTimeout(w,150);})();}else if(document.getElementById('today'))startTour(true);else location.href='index.html#tour';}};}
function loadHelp(cb,fail){if(window.BLHelp)return cb();var s=document.createElement('script');s.src=(window.BL_BASE||'')+'js/help.js';s.onload=function(){window.BLHelp?cb():fail();};s.onerror=fail;document.head.appendChild(s);}
function showHelp(){loadHelp(function(){window.BLHelp.open(helpCtx());},showHelpOld);}
function showHelpOld(){
  var ov=el('div',{class:'g-hov'}),close=function(){document.removeEventListener('keydown',kd);ov.remove();},kd=function(e){if(e.key==='Escape')close();};
  var nm=(prof&&prof.name)||'';
  var wa=el('a',{class:'g-btn',href:'https://wa.me/5511914881274?text='+encodeURIComponent('Hello! This is '+nm+', a Britland Academy student. I need help.'),target:'_blank',rel:'noopener',style:'text-decoration:none;display:inline-flex;align-items:center'},'Talk to the school');
  var d=el('div',{class:'g-hdlg',role:'dialog','aria-modal':'true','aria-label':'Help'},
    el('h2',{style:'margin:0 0 10px'},'Help'),
    el('p',{},el('b',{},'Grades and payments:'),' open My Profile in the menu on your picture.'),
    el('p',{},el('b',{},'Change picture, theme, language or text size:'),' use the menu on your picture, or Settings in My Profile.'),
    el('p',{},el('b',{},'Need more help?'),' Write to your teacher on WhatsApp.'),
    el('p',{class:'g-hint',style:'font-size:.82rem;margin-bottom:6px'},gT(['Follow us','Siga a escola','Síguenos'])),
    el('p',{style:'margin:0 0 10px'},el('a',{class:'g-ig',href:'https://www.instagram.com/britlandacademy/',target:'_blank',rel:'noopener','aria-label':'Instagram @britlandacademy',title:'@britlandacademy'},ico('insta'))),
    el('p',{class:'g-hint',style:'font-size:.82rem'},'App version '+(window.BL_VERSION||'')),el('div',{class:'g-row',style:'justify-content:flex-end'},el('button',{type:'button',class:'g-btn ghost',onclick:close},'Close'),el('button',{type:'button',class:'g-btn ghost',onclick:function(){close();if(document.getElementById('today'))startTour(true);else location.href='index.html#tour';}},'See the tour'),wa));
  ov.append(d);ov.addEventListener('click',function(e){if(e.target===ov)close();});document.addEventListener('keydown',kd);document.body.append(ov);
}

function gLang(){var h=window.I18N&&window.I18N.hint;return h==='pt'?1:h==='es'?2:0;}
function gT(a){return a[gLang()];}
function gameIsOn(){try{return localStorage.getItem('bl-game')==='1';}catch(e){return false;}}
function gameConfirm(turnOn){
  var tt=turnOn?['Turn Game Mode on','Ativar o Modo Jogo','Activar el Modo Juego']:['Turn Game Mode off','Desativar o Modo Jogo','Desactivar el Modo Juego'];
  var no=['Cancel','Cancelar','Cancelar'],yes=['OK','OK','OK'];
  var ov=el('div',{class:'g-hov',role:'dialog','aria-modal':'true'});
  var close=function(){ov.remove();};
  var okb=el('button',{type:'button',class:'btn primary',onclick:function(){try{localStorage.setItem('bl-game',turnOn?'1':'0');}catch(e){}if(turnOn){try{localStorage.setItem('bl-tfx','in:'+Date.now());}catch(e){}}if(turnOn&&prof&&prof.is_admin&&/\/admin(\.html)?\/?$/.test(location.pathname)){location.href='index.html?aluno=1';return;}if(!turnOn&&window.Metro&&Metro.exitFx){close();Metro.exitFx(function(){location.reload();});return;}location.reload();}},gT(yes));
  var nob=el('button',{type:'button',class:'btn',onclick:close},gT(no));
  ov.append(el('div',{class:'g-hdlg','data-noi18n':'1'},el('h2',{style:'margin:0 0 16px'},gT(tt)),el('div',{style:'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap'},nob,okb)));
  ov.addEventListener('click',function(e){if(e.target===ov)close();});
  document.body.append(ov);okb.focus();
}
function gameSwitch(){
  var on=gameIsOn();
  var sw=el('button',{type:'button',class:'g-sw'+(on?' on':''),role:'switch','aria-checked':String(on),'aria-label':'Game mode',onclick:function(){gameConfirm(!gameIsOn());}},el('u'));
  return sw;
}
function settingsBlock(){
  var w=el('div',{class:'g-bar gp'});
  var row=function(ic,lab,ctl){return el('div',{class:'g-mr'},typeof ic==='string'?ico(ic):ic,el('span',{},lab),ctl);};
  var ds=el('button',{type:'button',class:'g-sw'+(shownTheme()==='dark'?' on':''),role:'switch','aria-checked':String(shownTheme()==='dark'),'aria-label':'Dark mode',onclick:function(){setTheme(shownTheme()==='dark'?'light':'dark');var d=shownTheme()==='dark';ds.classList.toggle('on',d);ds.setAttribute('aria-checked',String(d));}},el('u'));
  var mn=el('button',{type:'button','aria-label':'Smaller text',onclick:function(){setSize(fsIdx-1);}},'A\u2212'),pl=el('button',{type:'button','aria-label':'Larger text',onclick:function(){setSize(fsIdx+1);}},'A+');
  w.append(birthdayField(),row('moon','Dark mode',ds),row('tsize','Text size',el('span',{class:'g-sz',role:'group'},mn,pl)),row('game','Game mode',gameSwitch()));
  if(COURSE.push!==false){var pr=pushRow(function(){});if(pr&&pr.nodeType===1)w.append(pr);}
  if(window.I18N)w.append(el('div',{class:'g-mr'},ico('globe'),el('span',{},'Language'),I18N.selector('ui')));
  var hb=el('button',{type:'button',class:'g-mi'},ico('help'),el('span',{},'Help'));hb.addEventListener('click',function(){showHelp();});w.append(hb);
  if(prof&&prof.is_admin)w.append(el('a',{class:'g-mi',href:'admin.html'},ico('panel'),el('span',{},'Teacher panel')));
  var ob=el('button',{type:'button',class:'g-mi out'},ico('out'),el('span',{},'Sign out'));ob.addEventListener('click',signOut);w.append(ob);
  return w;
}
/* ---------- birthday: field in the Profile + celebration on the first visit of the day ---------- */
function isoToday(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
/* Game Mode, one line: the party is a surprise after an activity (js/bday.js), on the day or up to 3 days late, once a year. Until then nothing says that it is the birthday. */
function bdTest(){try{if(/[?&]bday=1\b/.test(location.search))sessionStorage.setItem('bl-bday-test','1');return !!(prof&&(prof.is_admin||prof.is_test)&&sessionStorage.getItem('bl-bday-test')==='1');}catch(e){return false;}}
function birthdayDue(){
  if(!prof||!user)return null;if(bdTest())return {year:new Date().getFullYear(),late:false,test:true};
  for(var n=0;n<4;n++){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);if(!bdOn(d))continue;
    var y=d.getFullYear(),iso=y+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
    if((prof.bday_trips||[]).some(function(t){return t.y===y;}))return null;
    try{if(localStorage.getItem('bl-bday-trip-'+user.id)===String(y)||localStorage.getItem('bl-bday-'+user.id)===iso)return null;}catch(e){}
    return {year:y,late:n>0};}
  return null;}
function birthdayDone(b,city){try{if(b.test)sessionStorage.removeItem('bl-bday-test');else localStorage.setItem('bl-bday-trip-'+user.id,String(b.year));}catch(e){}if(b.test)return;
  prof.bday_trips=(prof.bday_trips||[]).concat([{y:b.year,c:city||''}]);try{sb.rpc('mark_bday_trip',{p_year:b.year,p_city:city||''}).then(function(){},function(){});}catch(e){}}
/* kept secret for who plays: Game Mode on now, or used in the last 30 days (it turns itself off after half an hour away). Who does the activity in the normal app today gets the old party at home */
function bdPlays(){if(gameIsOn())return true;try{var t=+localStorage.getItem('bl-gm-last')||0;return t?Date.now()-t<30*864e5:!!localStorage.getItem('bl-metro-act');}catch(e){return false;}}
function bdSecret(){return COURSE.id!=='es'&&!!window.BL_ONE_ALL&&bdPlays()&&!!birthdayDue()&&(gameIsOn()||!bdAtt);}
var bdAtt=false;
function birthdayToday(){return bdOn(new Date())&&!bdSecret();}
function bdOn(d){
  var b=prof&&prof.birthdate;if(!b||!/^\d{4}-\d\d-\d\d$/.test(b))return false;
  var m=d.getMonth()+1,dd=d.getDate(),bm=+b.slice(5,7),bd=+b.slice(8,10);
  var leap=(d.getFullYear()%4===0&&d.getFullYear()%100!==0)||d.getFullYear()%400===0;
  if(bm===2&&bd===29&&!leap)return m===2&&dd===28;
  return bm===m&&bd===dd;
}
/* data de nascimento em tres campos vazios (dia, mes, ano). O calendario do celular abria no dia de hoje e muita gente so confirmava.
   Vale de 1920 ate 5 anos atras; o banco confere igual (sync_birthday). */
var BD_MIN=5;
function bdOk(iso){if(!/^\d{4}-\d\d-\d\d$/.test(iso||''))return false;var y=+iso.slice(0,4),m=+iso.slice(5,7),d=+iso.slice(8,10),t=new Date(y,m-1,d),n=new Date();
  return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d&&y>=1920&&t<=new Date(n.getFullYear()-BD_MIN,n.getMonth(),n.getDate());}
function bdPick(cur){
  if(!bdOk(cur))cur='';
  var PH=[['Day','Month','Year'],['Dia','Mês','Ano'],['Día','Mes','Año']],LC=['en-GB','pt-BR','es-ES'],days=[],months=[],years=[],i,S=[];
  var sty='font:inherit;font-size:1rem;min-height:48px;min-width:0;width:100%;padding:0 6px;border-radius:14px;border:2px solid var(--line,#999);background:var(--card,#fff);color:var(--ink,#111);text-align:center;text-align-last:center;appearance:auto';
  function mName(k,L){var n=new Date(2000,k,1).toLocaleDateString(LC[L],{month:'long'});return n.charAt(0).toUpperCase()+n.slice(1);}
  for(i=1;i<=31;i++)days.push([i,String(i)]);for(i=0;i<12;i++)months.push([i+1,'']);for(i=new Date().getFullYear()-BD_MIN;i>=1920;i--)years.push([i,String(i)]);
  function sel(opts,val,fl){var x=el('select',{style:sty+';flex:'+fl});x.append(el('option',{value:'',disabled:true,selected:!val},''));opts.forEach(function(p){var op=el('option',{value:p[0]},p[1]);if(String(p[0])===String(val))op.selected=true;x.append(op);});S.push(x);return x;}
  var sd=sel(days,cur?+cur.slice(8,10):'','.8 1 0'),sm=sel(months,cur?+cur.slice(5,7):'','1.5 1 0'),sy=sel(years,cur?+cur.slice(0,4):'','1.1 1 0');
  function lang(){var L=gLang();S.forEach(function(x,k){x.setAttribute('aria-label',PH[L][k]);x.options[0].textContent=PH[L][k];});for(var k=0;k<12;k++)sm.options[k+1].textContent=mName(k,L);}
  lang();function re(){if(!row.isConnected){window.removeEventListener('langchange',re);window.removeEventListener('uilang',re);return;}lang();}
  var row=el('div',{style:'display:flex;gap:8px;width:100%','data-noi18n':'1',role:'group'},sd,sm,sy);
  window.addEventListener('langchange',re);window.addEventListener('uilang',re);
  return {row:row,focus:function(){(S.filter(function(x){return !x.value;})[0]||sy).focus();},
    get:function(){if(!sd.value||!sm.value||!sy.value)return '';var iso=sy.value+'-'+('0'+sm.value).slice(-2)+'-'+('0'+sd.value).slice(-2);return bdOk(iso)?iso:'';},
    why:function(){var v=S.every(function(x){return x.value;});return COURSE.id==='es'?(v?'Revisa la fecha de nacimiento.':'Elige el día, el mes y el año.'):(v?'Confira a data de nascimento.':'Escolha o dia, o mês e o ano.');}};
}
function birthdayField(o){
  /* 2.0: three fields (day, month, year) + Save; o.bare = no emoji/label row (the Profile page already has a "Birthday" heading) */
  o=o||{};var L=gLang(),lab=['Birthday','Aniversário','Cumpleaños'][L],sv=['Save','Salvar','Guardar'][L],ok=['Saved ✓','Salvo ✓','Guardado ✓'][L];
  var pk=bdPick((prof&&prof.birthdate)||'');
  var msg=el('small',{style:'display:block;text-align:center;margin-top:8px;min-height:1.2em;opacity:.85',role:'status'},'');
  var b=el('button',{type:'button',style:'display:flex;align-items:center;justify-content:center;width:100%;margin-top:10px;min-height:48px;border-radius:14px;border:0;background:var(--accent,#c9a23a);color:var(--accent-ink,#1a1405);font:inherit;font-weight:700;cursor:pointer;padding:0 22px',onclick:function(){
    var iso=pk.get();if(!iso){msg.textContent=pk.why();return;}
    if(!sb)return;msg.textContent='';
    sb.rpc('set_my_birthdate',{p_date:iso}).then(function(r){if(r.error){msg.textContent=niceError(r.error);return;}if(prof)prof.birthdate=iso;msg.textContent=ok;},function(){});
  }},sv);
  var box=el('div',{style:'flex:1 0 100%;width:100%'},pk.row,b,msg);
  if(o.bare)return el('div',{class:'g-bd',style:'width:100%'},box);
  return el('div',{class:'g-mr',style:'flex-wrap:wrap;cursor:default'},ico('cake'),el('span',{style:'white-space:nowrap'},lab),box);
}
/* livro de presente (só no app em inglês): sorteia um reader Penguin do nível do aluno; o professor envia o PDF */
function bdLevels(){var n=stageOf(Math.max((prof&&prof.lessons_upto)||1,1));return n<=2?[0,1]:n<=4?[2]:n<=6?[3]:n<=8?[4]:n<=10?[5]:[6];}
function bdBook(ov,done){
  if(/\/espanol\//.test(location.pathname)){ov.append(done);return;}
  var sc=document.createElement('script');sc.charset='utf-8';sc.src=(window.BL_BASE||'')+'js/readers.js?v='+(window.BL_VERSION||'');
  var fin=function(){
    var lv=bdLevels(),all=(window.BL_READERS||[]).filter(function(b){return lv.indexOf(b.level)>=0;});
    if(!all.length){ov.append(done);return;}
    var pick=all[Math.floor(Math.random()*all.length)];
    var show=function(b){
      ov.classList.add('bk');
      var n=function(x){return String(x).replace(/\B(?=(\d{3})+(?!\d))/g,'.');};
      var card=el('div',{class:'bd-card'},
        el('div',{class:'bd-k'},'Seu presente é um livro 📖'),
        b.cover?el('img',{class:'bd-cv',src:(window.BL_BASE||'')+b.cover,alt:'Capa de '+b.title}):'',
        el('div',{class:'bd-tt'},b.title),
        el('div',{class:'bd-au'},b.author+' · '+b.year+' · Level '+b.level),
        el('p',{class:'bd-tx'},b.text),
        el('div',{class:'bd-ch'},el('span',{},'≈ '+n(Math.round(b.words/100)*100)+' palavras'),el('span',{},'≈ '+n(Math.round(b.uniq/10)*10)+' diferentes'),el('span',{},'≈ '+b.min+' min')),
        el('div',{class:'bd-nt'},'🎁 Seu professor vai enviar este livro para você.'));
      ov.append(card,done);
    };
    var ret=null;
    try{ret=sb.rpc('set_my_birthday_book',{p_title:pick.title,p_level:pick.level});}catch(e){}
    if(ret&&ret.then)ret.then(function(r){var t=r&&r.data,f=all.filter(function(b){return b.title===t})[0];show(f||pick);},function(){show(pick);});else show(pick);
  };
  sc.onload=fin;sc.onerror=function(){ov.append(done);};document.head.append(sc);
}
function birthdayParty(cb){
  if(!cb&&(!birthdayToday()||!/(^|\/)(index\.html)?$/.test(location.pathname)||document.getElementById('bl-bd')))return;
  var key='bl-bday-'+(user&&user.id);if(!cb)try{if(localStorage.getItem(key)===isoToday())return;}catch(e){}
  var first=((prof.name||'').split(' ')[0])||'';
  var st=document.createElement('style');st.textContent='#bl-bd{position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 30%,#1b2f66,#070d22);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;overflow:hidden;font-family:inherit}'+
  '#bl-bd .bd-b{position:absolute;bottom:-90px;width:46px;height:58px;border-radius:50% 50% 48% 48%;animation:bd-up linear infinite;opacity:.95}#bl-bd .bd-b:after{content:"";position:absolute;left:50%;top:100%;width:1px;height:40px;background:#fff8}'+
  '@keyframes bd-up{to{transform:translateY(-130vh) rotate(8deg)}}'+
  '#bl-bd>:not(.bd-b){position:relative;z-index:2}#bl-bd .bd-l{position:relative;width:150px;height:150px;animation:bd-bob 1.2s ease-in-out infinite}#bl-bd .bd-l img{width:150px;height:150px;object-fit:contain}'+
  '#bl-bd .bd-h{position:absolute;left:80px;top:-24px;width:46px;height:54px;transform:rotate(16deg)}#bl-bd .bd-h svg{width:46px;height:54px}'+
  '#bl-bd.bk{justify-content:flex-start;overflow-y:auto;padding-top:18px}#bl-bd.bk .bd-l{zoom:.62}#bl-bd.bk h1{font-size:1.5rem;margin:4px 0 0}#bl-bd.bk>p{margin:2px 0 8px;font-size:1rem}'+
  '#bl-bd .bd-card{max-width:340px;background:#10224a;border:1px solid #c9a13b;border-radius:16px;padding:12px 14px;margin:6px 0 14px;animation:bd-in .9s both}#bl-bd .bd-k{font:700 11px/1 system-ui;letter-spacing:2px;text-transform:uppercase;color:#ec4654;margin-bottom:8px}'+
  '#bl-bd .bd-cv{width:110px;border-radius:6px;box-shadow:0 5px 14px #000a;animation:bd-in .9s .3s both}#bl-bd .bd-tt{font-weight:700;color:#e4c06a;font-size:1.05rem;margin-top:8px}#bl-bd .bd-au{color:#b4bfd6;font-size:.8rem}#bl-bd .bd-tx{font-size:.85rem;line-height:1.45;color:#dfe6f3;margin:8px 0 6px;text-align:left}'+
  '#bl-bd .bd-ch{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}#bl-bd .bd-ch span{background:#1a3366;border-radius:999px;padding:2px 9px;font-size:.7rem;color:#b4bfd6}#bl-bd .bd-nt{margin-top:8px;font-size:.8rem;font-weight:600;color:#e4c06a}'+
  '@keyframes bd-in{from{opacity:0;transform:translateY(24px) scale(.85)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){#bl-bd .bd-card,#bl-bd .bd-cv{animation:none}}'+
  '@keyframes bd-bob{50%{transform:translateY(-10px)}}#bl-bd h1{font-size:2rem;margin:14px 0 4px}#bl-bd p{margin:4px 0 18px;font-size:1.1rem}#bl-bd .btn{font-size:1.1rem}#bl-bd .bd-gift{font-size:6rem;animation:bd-bob 1s ease-in-out infinite;background:none;border:0;cursor:pointer;color:inherit}';
  document.head.append(st);
  var ov=el('div',{id:'bl-bd',role:'dialog','aria-modal':'true','data-noi18n':'1'});
  var close=function(){if(!cb)try{localStorage.setItem(key,isoToday());}catch(e){}ov.remove();st.remove();if(cb)cb();};
  var gift=el('button',{type:'button',class:'bd-gift','aria-label':'Presente'},'🎁');
  ov.append(gift,el('p',{},'Toque para abrir seu presente'));
  gift.addEventListener('click',function(){
    ov.textContent='';
    var cols=['#ff5d73','#ffd54a','#46c37b','#4aa8ff','#b36bff','#ff9a3c'],i;
    for(i=0;i<22;i++){var b=el('i',{class:'bd-b',style:'left:'+(Math.random()*92)+'%;background:'+cols[i%6]+';animation-duration:'+(5+Math.random()*5)+'s;animation-delay:-'+(Math.random()*8)+'s'});ov.append(b);}
    var lion=el('div',{class:'bd-l'},el('img',{src:(window.BL_BASE||'')+'img/lion-gold.png',alt:''}),(function(){var s=el('span',{class:'bd-h'});s.innerHTML='<svg viewBox="0 0 44 52"><path d="M22 4 L40 48 L4 48Z" fill="#ff5d73"/><path d="M4 48 L40 48" stroke="#ffd54a" stroke-width="6"/><circle cx="22" cy="5" r="5" fill="#ffd54a"/></svg>';return s;})());
    var done=el('button',{type:'button',class:'btn primary',onclick:close},'Continuar');
    ov.append(lion,el('h1',{},'Parabéns'+(first?', '+first:'')+'! 🎂'),el('p',{},'Feliz aniversário!'));
    bdBook(ov,done);
    if(!cb)try{localStorage.setItem(key,isoToday());}catch(e){}
    if(!cb)try{var a=new Audio((window.BL_BASE||'')+'js/sfx/roar.mp3');a.volume=.7;a.play().catch(function(){});}catch(e){}
    if(!cb)birthdayTune();done.focus();
  });
  document.body.append(ov);if(cb){ov.style.zIndex=2147482460;gift.click();}
}
/* ---------- on the home page after login: ask for the birth date once, and the picture after a few visits ---------- */
function askBirthdate(done){
  var L=gLang(),T={t:['When is your birthday?','Qual é a sua data de nascimento?','¿Cuál es tu fecha de nacimiento?'],m:['So we can celebrate with you!','Para comemorarmos com você!','¡Para celebrar contigo!'],s:['Save','Salvar','Guardar'],x:['Close','Fechar','Cerrar']};
  var ov=el('div',{class:'g-hov',role:'dialog','aria-modal':'true','data-noi18n':'1'});
  var pk=bdPick('');pk.row.setAttribute('aria-label',T.t[L]);
  var err=el('p',{class:'g-err','aria-live':'polite',style:'margin:8px 0 0'});
  var cl=el('button',{type:'button',class:'btn',style:'display:none',onclick:function(){ov.remove();done();}},T.x[L]);
  var sv=el('button',{type:'button',class:'btn primary',onclick:function(){
    var iso=pk.get();err.textContent='';if(!iso){err.textContent=pk.why();pk.focus();return;}sv.disabled=true;
    sb.rpc('set_my_birthdate',{p_date:iso}).then(function(r){
      if(r.error){sv.disabled=false;err.textContent=niceError(r.error);cl.style.display='';return;}
      prof.birthdate=iso;ov.remove();done();
    },function(){sv.disabled=false;cl.style.display='';});
  }},T.s[L]);
  ov.append(el('div',{class:'g-hdlg'},el('h2',{style:'margin:0 0 6px'},T.t[L]),el('p',{style:'margin:0 0 12px'},T.m[L]),pk.row,err,el('div',{style:'display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap'},cl,sv)));
  document.body.append(ov);pk.focus();
}
/* the student's town, when the record has none: asked at most 3 times, one week apart (English app). Nominatim (OpenStreetMap) finds the point of the town; the position of the phone is never kept */
function cityFind(q){var u='https://nominatim.openstreetmap.org/'+(q.lat!=null?'reverse?format=jsonv2&zoom=10&lat='+q.lat.toFixed(2)+'&lon='+q.lon.toFixed(2):'search?format=jsonv2&limit=1&featureType=city&addressdetails=1&q='+encodeURIComponent(q.t))+'&accept-language=pt';
  return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){var h=Array.isArray(j)?j[0]:j,a=h&&h.address;if(!a)return null;var n=a.city||a.town||a.village||a.municipality||h.name;if(!n)return null;
    var uf=a.country_code==='br'&&/^BR-(..)$/.exec(a['ISO3166-2-lvl4']||'');return {name:n,place:[n,uf?uf[1]:'',a.country].filter(Boolean).join(', '),lat:+h.lat,lon:+h.lon,cc:(a.country_code||'').toUpperCase()};});}
function askCityMaybe(){
  if(COURSE.id==='es'||prof.is_admin||prof.ref_city||prof.city||/[?&]gm=1\b/.test(location.search)||document.querySelector('.bl-cel'))return false;
  var k='bl-city-ask-'+user.id,s={n:0,at:0};try{if(sessionStorage.getItem('bl-cel'))return false;s=JSON.parse(localStorage.getItem(k))||s;}catch(e){}
  if(s.n>=3||Date.now()-s.at<7*864e5)return false;s.n++;s.at=Date.now();try{localStorage.setItem(k,JSON.stringify(s));}catch(e){}
  setTimeout(askCity,900);return true;}
function askCity(){
  if(document.querySelector('.g-hov,.bl-cel,#bl-duo'))return;var found=null,busy=false,ov=el('div',{class:'g-hov g-city',role:'dialog','aria-modal':'true','aria-labelledby':'g-ct','data-noi18n':'1'});
  if(!document.getElementById('g-city-css')){var st=document.createElement('style');st.id='g-city-css';st.textContent='.g-city .bx{width:min(100%,370px);background:#fffaf0;color:#14203f;border-radius:22px;padding:20px 20px 18px;text-align:center;box-shadow:0 16px 36px rgba(0,0,0,.4);font-family:system-ui,sans-serif;margin-top:70px}.g-city .bx>img{height:118px;width:auto;margin:-92px auto 0;display:block}.g-city h2{font:700 1.45rem/1.2 Georgia,serif;margin:6px 0;color:#14203f}.g-city p{margin:0 0 14px;font-size:.95rem;line-height:1.45;color:#4b5b7c}.g-city input{width:100%;min-height:50px;border:2px solid #c9a13b;border-radius:14px;background:#fff;color:#14203f;font:600 1rem system-ui;padding:0 14px}.g-city button{width:100%;min-height:48px;border-radius:99px;font:700 .98rem system-ui;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;border:2px solid #14203f;background:transparent;color:#14203f}.g-city button.pr{background:#14203f;color:#fff}.g-city button.no{border:0;min-height:44px;margin-top:4px;color:#4b5b7c}.g-city small{display:block;font-size:.8rem;line-height:1.4;color:#5a6b8c;margin:7px 4px 4px}.g-city .er{min-height:0;color:#9c2a22;font-weight:700;margin:8px 0 0}.g-city button[disabled]{opacity:.6}';document.head.append(st);}
  var inp=el('input',{type:'text',autocomplete:'address-level2',placeholder:'Cidade e país','aria-labelledby':'g-ct',maxlength:'90'}),er=el('p',{class:'er','aria-live':'polite'}),loc=el('button',{type:'button'}),sv=el('button',{type:'button',class:'pr'},'Salvar'),no=el('button',{type:'button',class:'no',onclick:function(){ov.remove();}},'Agora não');
  loc.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/></svg>';loc.append(el('span',{},'Usar minha localização'));
  function wait(x){busy=x;loc.disabled=sv.disabled=x;}
  inp.addEventListener('input',function(){found=null;er.textContent='';});inp.addEventListener('keydown',function(e){if(e.key==='Enter')sv.click();});
  loc.addEventListener('click',function(){if(busy)return;er.textContent='';if(!navigator.geolocation){er.textContent='Este aparelho não informa a localização. Escreva a sua cidade.';return;}wait(true);
    navigator.geolocation.getCurrentPosition(function(p){cityFind({lat:p.coords.latitude,lon:p.coords.longitude}).then(function(r){if(!r)throw 0;return cityFind({t:r.place}).then(function(c){return c||r;});}).then(function(c){wait(false);found=c;inp.value=c.place;},function(){wait(false);er.textContent='Não encontrei a sua cidade. Escreva o nome dela.';});},
      function(){wait(false);er.textContent='Sem a permissão, escreva o nome da sua cidade.';},{maximumAge:36e5,timeout:12000});});
  function save(c){return sb.rpc('set_my_city',{p_name:c.name,p_place:c.place,p_lat:c.lat,p_lon:c.lon,p_cc:c.cc}).then(function(r){if(r.error)throw r.error;prof.ref_city=c.place;prof.city_name=c.name;prof.city_lat=c.lat;prof.city_lon=c.lon;if(c.cc)prof.country=c.cc;sunSave();ov.remove();});}
  sv.addEventListener('click',function(){if(busy)return;var t=inp.value.trim();er.textContent='';if(t.length<2){er.textContent='Escreva a sua cidade.';inp.focus();return;}wait(true);
    (found?Promise.resolve(found):cityFind({t:t}).then(function(c){if(c){found=c;if(plainT(c.name)!==plainT(t.split(',')[0])||t.indexOf(',')<0){wait(false);inp.value=c.place;er.textContent='É esta a sua cidade? Confira e toque em Salvar.';throw 'ok';}}return c;})).then(function(c){if(!c){wait(false);er.textContent='Não encontrei essa cidade. Confira o nome e escreva também o país.';return;}return save(c);}).catch(function(e){if(e==='ok')return;wait(false);er.textContent='Não consegui salvar agora. Tente de novo.';});});
  ov.append(el('div',{class:'bx'},el('img',{src:(window.BL_BASE||'')+'img/leo/c-front.webp',alt:''}),el('h2',{id:'g-ct'},'Em que cidade você mora?'),el('p',{},'Assim, o Leo marca a sua cidade no globo do Modo Jogo.'),inp,loc,el('small',{},'O celular pede sua permissão. Só o nome da cidade é guardado. Busca: © OpenStreetMap.'),er,sv,no));document.body.append(ov);}
function plainT(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function sunSave(){try{if(prof&&prof.city_lat!=null)localStorage.setItem('bl-sun',(+prof.city_lat).toFixed(2)+','+(+prof.city_lon).toFixed(2));else localStorage.removeItem('bl-sun');}catch(e){}themeTick();}
function randomAvatar(cb){
  loadProfile(function(){
    var A=(window.BL_AVATARS_ALL||window.BL_AVATARS||[]).filter(function(a){return a.cat!=='flags';});
    if(!A.length)return;var id=A[Math.floor(Math.random()*A.length)].id;
    window.Profile.savePrefs(sb,{avatar:id}).then(function(){try{localStorage.setItem('bl-pic-rand-'+user.id,id);}catch(e){}setAvatar(id);if(cb)cb();},function(){});
  });
}
function profilePrompts(){
  if(!prof||!user||OFF||!/(^|\/)(index\.html)?$/.test(location.pathname))return;
  var fresh=!prof.avatar;
  if(fresh)randomAvatar();   /* first login: the student gets a random picture */
  var pend=null;try{pend=localStorage.getItem('bl-pending-bd');}catch(e){}
  if(pend&&!bdOk(pend)){pend=null;try{localStorage.removeItem('bl-pending-bd');}catch(e){}}
  if(!prof.birthdate&&pend){
    try{sb.rpc('set_my_birthdate',{p_date:pend}).then(function(r){if(!r.error){prof.birthdate=pend;try{localStorage.removeItem('bl-pending-bd');}catch(e){}}},function(){});}catch(e){}
    return;
  }
  if(!prof.birthdate){askBirthdate(function(){});return;}
  if(fresh||birthdayToday())return;
  if(askCityMaybe())return;
  /* still on the random picture after a few visits: open the picture chooser (3rd visit, then once more after 7 visits, then never) */
  var rv=null;try{rv=localStorage.getItem('bl-pic-rand-'+user.id);}catch(e){}
  if(!rv||prof.avatar!==rv)return;
  var k='bl-pic-'+user.id,s={n:0,last:'',asked:0,at:0};
  try{s=Object.assign(s,JSON.parse(localStorage.getItem(k)||'{}'));}catch(e){}
  var today=isoToday();if(s.last===today)return;
  s.last=today;s.n++;
  var ask=(s.asked===0&&s.n>=3)||(s.asked===1&&s.n-s.at>=7);
  if(ask){s.asked++;s.at=s.n;}
  try{localStorage.setItem(k,JSON.stringify(s));}catch(e){}
  if(!ask)return;
  setTimeout(function(){loadProfile(function(){window.Profile.openPicker({sb:sb,uid:prof.id||user.id,current:prof.avatar,lang:COURSE.uiLang||'en',onSaved:function(id){setAvatar(id);}});});},1200);
}
function birthdayTune(){
  try{
    var AC=window.AudioContext||window.webkitAudioContext,ctx=new AC(),F={G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99};
    var S=[['G4',.75],['G4',.25],['A4',1],['G4',1],['C5',1],['B4',2],['G4',.75],['G4',.25],['A4',1],['G4',1],['D5',1],['C5',2],['G4',.75],['G4',.25],['G5',1],['E5',1],['C5',1],['B4',1],['A4',2],['F5',.75],['F5',.25],['E5',1],['C5',1],['D5',1],['C5',3]];
    var t=ctx.currentTime+.6,beat=.42;
    S.forEach(function(n){var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=F[n[0]];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+n[1]*beat*.95);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+n[1]*beat);t+=n[1]*beat;});
  }catch(e){}
}
function gameNav(){
  var L=(function(){var l=window.I18N&&window.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:gLang();})(),onProf=false;
  var a=function(href,ico,lab,act){return el('a',{href:href,class:'gn-i'+(act?' on':''),'data-noi18n':'1'},el('span',{class:'gn-e'},ico),el('span',{},lab));};
  var nav=el('nav',{class:'g-nav','aria-label':'Game'},a('index.html',ico('map'),['Map','Mapa','Mapa'][L],!onProf));
  if(COURSE.profile!==false)nav.append(a('account.html',ico('user'),['Profile','Perfil','Perfil'][L],onProf));
  if(!/(^|\/)exam(\.html)?$/.test(location.pathname)){var nb=a('#',ico('edit'),['Notes','Anotar','Anotar'][L]);nb.setAttribute('role','button');nb.addEventListener('click',function(e){e.preventDefault();if(window.BLNotes)window.BLNotes.toggle();});nav.append(nb);}
  document.body.append(nav);document.body.classList.add('g-gamebody');
}
/* sotaque do Game Mode: 'all' (cada questao sorteia um dos liberados) ou um pais so; fica no aparelho e na conta do aluno (profiles.accents).
   Escada de sotaques: alguns comecam com cadeado e abrem com medalhas do Modo Jogo ou com estacoes da linha do pais (js/medals.js manda o progresso). */
window.BLAccent=(function(){
  var c=COURSE.id==='es'?'es':'en',K='bl-voice-'+c,L=function(){var l=window.I18N&&window.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:gLang();};
  var LIST=c==='es'?['es','mx','ar','co']:['gb','us','ie','ca','au','nz','in'];
  var NM={all:['All','Todos','Todos'],gb:['British','Britânico','Británico'],us:['American','Americano','Estadounidense'],au:['Australian','Australiano','Australiano'],ie:['Irish','Irlandês','Irlandés'],ca:['Canadian','Canadense','Canadiense'],nz:['New Zealand','Neozelandês','Neozelandés'],in:['Indian','Indiano','Indio'],
    es:['Spain','Espanha','España'],mx:['Mexico','México','México'],ar:['Argentina','Argentina','Argentina'],co:['Colombia','Colômbia','Colombia']};
  /* regras: basta cumprir uma. v = valor atual nas estatisticas das medalhas, n = meta */
  var ln=function(city){return function(S){return (S.lines||{})[city]||0;};},
    LV={v:function(S){return S.lvl||0;},n:5,t:['Level 5','Nível 5','Nivel 5']},CB={v:function(S){return (S.g||{}).mc||0;},n:10,t:['Combo ×10','Combo ×10','Combo ×10']},
    ST={v:function(S){return S.stN||0;},n:10,t:['10 stations','10 estações','10 estaciones']};
  var RULE=c==='es'?{mx:[LV,{v:ln('Ciudad de México'),n:5,t:['5 stations in Mexico City','5 estações da Cidade do México','5 estaciones de Ciudad de México']}],ar:[CB,{v:ln('Buenos Aires'),n:5,t:['5 stations in Buenos Aires','5 estações de Buenos Aires','5 estaciones de Buenos Aires']}],co:[ST]}:
    {ie:[LV,{v:ln('Ireland'),n:5,t:['5 stations in Ireland','5 estações da Irlanda','5 estaciones de Irlanda']}],ca:[{v:function(S){return (S.g||{}).rv?1:0;},n:1,t:['Perfect review','Revisão perfeita','Repaso perfecto']}],
     au:[CB,{v:ln('Australia'),n:5,t:['5 stations in Australia','5 estações da Austrália','5 estaciones de Australia']}],nz:[ST],in:[{v:function(S){return S.maxRun||0;},n:7,t:['7 days in a row','7 dias seguidos','7 días seguidos']}]};
  var SAMPLE=c==='es'?['w','lluvia']:['s','64ac826485'],now=null,au=null;
  function UK(){return K+'-open-'+((user&&user.id)||'');}
  function cache(){try{return JSON.parse(localStorage.getItem(UK())||'[]')||[];}catch(e){return [];}}
  function gifts(){return ((prof&&prof.accents)||{}).gift||[];}
  function met(v,S){return !RULE[v]||RULE[v].some(function(r){return r.v(S)>=r.n;});}
  function isOpen(v){return !RULE[v]||!!(prof&&prof.is_admin)||gifts().indexOf(v)>=0||cache().indexOf(v)>=0;}
  function opened(){return LIST.filter(isOpen);}
  /* chamado por js/medals.js a cada conferencia; devolve os sotaques que acabaram de abrir */
  function progress(S){now=S;var was=cache(),nw=LIST.filter(function(v){return RULE[v]&&was.indexOf(v)<0&&(met(v,S)||gifts().indexOf(v)>=0);});
    if(nw.length)try{localStorage.setItem(UK(),JSON.stringify(was.concat(nw)));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('bl-accent-open'));}catch(e){}
    return prof&&prof.is_admin?[]:nw;}
  function sample(v,b){try{if(au)au.pause();au=new Audio('https://britland-audio.pscenesp.workers.dev/'+SAMPLE[0]+'/'+c+'-'+v+'/'+SAMPLE[1]+'.mp3');b.classList.add('play');
    au.onended=au.onpause=au.onerror=function(){b.classList.remove('play');};var p=au.play();if(p&&p.catch)p.catch(function(){b.classList.remove('play');});}catch(e){}}
  function ok(v){return v==='all'||LIST.indexOf(v)>=0;}
  function get(){var v=null;try{v=localStorage.getItem(K);}catch(e){}return ok(v)&&(v==='all'||isOpen(v))?v:'all';}
  function set(v,fromServer){if(!ok(v))v='all';var was=get();try{localStorage.setItem(K,v);}catch(e){}
    if(!fromServer&&sb&&user){if(prof){prof.accents=Object.assign({},prof.accents);prof.accents[c]=v;}try{sb.rpc('set_my_accent',{p_course:c,p_accent:v}).then(function(){},function(){});}catch(e){}}
    if(was!==v)try{window.dispatchEvent(new CustomEvent('bl-accent',{detail:v}));}catch(e){}}
  function mark(v){return v==='all'?ico('globe'):el('img',{src:(window.BL_BASE||'')+'img/flags/'+v+'.svg',alt:'',width:'22',height:'15'});}
  /* linha de menu com lista suspensa */
  function row(){
    var l=L(),lab=['Accent','Sotaque','Acento'][l],w=el('div',{class:'bla','data-noi18n':'1'}),cur=el('span',{class:'bla-c'});
    var b=el('button',{type:'button',class:'bla-b','aria-haspopup':'listbox','aria-expanded':'false'},cur,ico('chev')),ls=el('div',{class:'bla-l',role:'listbox','aria-label':lab});ls.hidden=true;
    var open=function(o){ls.hidden=!o;b.setAttribute('aria-expanded',String(o));if(o)try{ls.scrollIntoView({block:'nearest'});}catch(e){}};
    var paint=function(){var v=get();cur.textContent='';cur.append(mark(v),el('b',{},NM[v][l]));b.setAttribute('aria-label',lab+': '+NM[v][l]);
      [].forEach.call(ls.children,function(o){var on=o.getAttribute('data-v')===v;o.classList.toggle('on',on);o.setAttribute('aria-selected',String(on));
      var k=o.getAttribute('data-v'),lock=k!=='all'&&!isOpen(k),sm=o.querySelector('small'),br=o.querySelector('i');o.classList.toggle('lock',lock);
      if(k==='all')sm.textContent=[opened().length+' of '+LIST.length+' unlocked',opened().length+' de '+LIST.length+' liberados',opened().length+' de '+LIST.length+' desbloqueados'][l];
      else{sm.textContent=lock?RULE[k].map(function(r){return r.t[l]+(now?' ('+Math.min(r.n,r.v(now))+'/'+r.n+')':'');}).join([' or ',' ou ',' o '][l]):'';
        br.style.setProperty('--p',lock&&now?Math.max.apply(null,RULE[k].map(function(r){return Math.min(1,r.v(now)/r.n);})):0);}
      o.setAttribute('aria-label',NM[k][l]+(sm.textContent?', '+(lock?['locked','bloqueado','bloqueado'][l]+': ':'')+sm.textContent:''));});};
    ['all'].concat(LIST).forEach(function(v){ls.append(el('button',{type:'button',class:'bla-o',role:'option','data-v':v,onclick:function(){if(v!=='all'&&!isOpen(v)){sample(v,this);return;}set(v);open(false);b.focus();}},mark(v),el('span',{},NM[v][l],el('small',{}),el('i',{})),ico('check'),ico('lock'),ico('snd')));});
    b.addEventListener('click',function(){open(ls.hidden);});
    w.addEventListener('click',function(e){e.stopPropagation();});
    w.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ls.hidden){e.stopPropagation();open(false);b.focus();}});
    window.addEventListener('bl-accent',paint);window.addEventListener('bl-accent-open',paint);
    w.append(el('div',{class:'bla-h'},ico('voice'),el('span',{},lab),b),ls);paint();w.shut=function(){open(false);};return w;}
  /* por que abriu (texto do bilhete, js/bilhete.js) */
  function why(v,l){var r=(RULE[v]||[]).filter(function(x){return now&&x.v(now)>=x.n;})[0];return r?r.t[l]:gifts().indexOf(v)>=0?['A gift from your teacher','Presente do professor','Regalo del profesor'][l]:'';}
  return {had:function(){return cache();},locked:function(){return LIST.filter(function(v){return RULE[v];});},sample:sample,why:why,get:get,set:set,row:row,course:c,isOpen:isOpen,progress:progress,count:function(S){return LIST.filter(function(v){return met(v,S)||isOpen(v);}).length;},total:LIST.length,name:function(v,i){return NM[v][i];}};
})();
function addBar(){
  try{var pf=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');if(prof&&prof.is_admin&&!OPTS.admin&&pf!=='index'&&pf!=='admin'&&pf!=='payments'&&pf!=='pagamentos'&&pf!=='loadtest')localStorage.setItem('bl-stay-student',String(Date.now()));}catch(e){}
  if(bar){if(bar.parentNode&&bar.parentNode.classList&&bar.parentNode.classList.contains('g-top'))bar.parentNode.remove();else bar.remove();}
  var kids=[];
  var tabsNav=document.getElementById('tabs');
  if(OPTS.noStageBox){}
  else if(tabsNav&&OPTS.kinds&&OPTS.kinds.length){var sb2=stageBox();if(sb2)tabsNav.parentNode.insertBefore(sb2,tabsNav);}
  else{var ss=stageSelect();if(ss)kids.push(ss);}
  kids.push(el('a',{href:'index.html',class:'g-home'},ico('home'),'Home'));
  kids.push(el('span',{class:'g-name'},prof.display_name||prof.name||user.email));
  var av=el('button',{type:'button',class:'pf-av g-avbtn','data-pf-av':'1','aria-haspopup':'true','aria-expanded':'false','aria-label':'Menu'});
  var mn=el('div',{class:'g-mn',role:'menu'});
  var open=function(o){mn.classList.toggle('on',o);av.setAttribute('aria-expanded',String(o));};
  av.addEventListener('click',function(e){e.stopPropagation();open(!mn.classList.contains('on'));});
  var head=el('div',{class:'g-mn-h'},el('span',{class:'pf-av','data-pf-av':'1'}),el('div',{},el('b',{},prof.display_name||prof.name||user.email),el('small',{},user.email||'')));
  var mi=function(k,label,props){var b=el(props.href?'a':'button',Object.assign({class:'g-mi',role:'menuitem'},props),ico(k),el('span',{},label));return b;};
  themeSw=el('button',{type:'button',class:'g-sw',role:'switch','aria-checked':'false','aria-label':'Dark mode',onclick:function(){setTheme(shownTheme()==='dark'?'light':'dark');}},el('u'));applyTheme();
  var minus=el('button',{type:'button','aria-label':'Smaller text',onclick:function(){setSize(fsIdx-1);}},'A−');
  var plus=el('button',{type:'button','aria-label':'Larger text',onclick:function(){setSize(fsIdx+1);}},'A+');
  var gameSw=gameSwitch();
  var fxOn=function(){return window.BLFX?window.BLFX.on():(function(){try{return localStorage.getItem('bl-tfx')!=='0';}catch(e){return true;}})();};
  var fxSw=el('button',{type:'button',class:'g-sw'+(fxOn()?' on':''),role:'switch','aria-checked':String(fxOn()),'aria-label':'Animations and sounds',onclick:function(){var v=!fxOn();if(window.BLFX)window.BLFX.set(v);else{try{localStorage.setItem('bl-tfx',v?'1':'0');}catch(e){}document.documentElement.classList.toggle('fx-off',!v);}fxSw.classList.toggle('on',v);fxSw.setAttribute('aria-checked',String(v));}},el('u'));
  var lab=el('span',{style:'display:none','aria-live':'polite'});
  sizeUi={minus:minus,plus:plus,lab:lab};updateSizeUi();
  var mgl=gLang();
  mn.append(head,
    el('div',{class:'g-mn-g','data-noi18n':'1'},['Account','Conta','Cuenta'][mgl]),
    COURSE.profile===false?document.createComment(''):mi('user','My Profile',{href:'account.html'}),
    COURSE.profile===false?document.createComment(''):mi('edit','Change picture',{href:'account.html#picture'}),
    el('div',{class:'g-mn-g','data-noi18n':'1'},['Preferences','Preferências','Preferencias'][mgl]),
    el('div',{class:'g-mr'},ico('moon'),el('span',{},'Dark mode'),themeSw),
    el('div',{class:'g-mr'},ico('game'),el('span',{},'Game mode'),gameSw),
    window.BLAccent.row(),
    el('div',{class:'g-mr'},ico('spark'),el('span',{},'Animations and sounds'),fxSw),
    COURSE.push===false?document.createComment(''):pushRow(open),
    el('div',{class:'g-mr'},ico('tsize'),el('span',{},'Text size'),el('span',{class:'g-sz',role:'group','aria-label':'Text size'},minus,plus,lab)));
  if(window.I18N)mn.append(el('div',{class:'g-mr'},ico('globe'),el('span',{},'Language'),window.I18N.selector('ui')));
  (function(){try{localStorage.setItem(COURSE.id==='es'?'bl-has-es':'bl-has-en','1');}catch(e){}})();
  if(prof.is_admin)mn.append(el('div',{class:'g-mn-g','data-noi18n':'1'},'Admin'));
  if(prof.is_admin&&/\/admin(\.html)?\/?$/.test(location.pathname))mn.append(mi('home','Student home',{href:'index.html?aluno=1'}));
  if(prof.is_admin)(function(){var es=COURSE.id==='es',sw=el('button',{type:'button',class:'g-sw'+(es?' on':''),role:'switch','aria-checked':String(es),'aria-label':'Spanish app'},el('u'));
    sw.addEventListener('click',function(){var to=!sw.classList.contains('on');sw.classList.toggle('on',to);sw.setAttribute('aria-checked',String(to));setTimeout(function(){location.href=to?(es?'index.html?aluno=1':'espanol/index.html?aluno=1'):(es?'../index.html?aluno=1':'index.html?aluno=1');},220);});
    mn.append(el('div',{class:'g-mr'},ico('globe'),el('span',{},'Spanish app'),sw));})();
  /* visual passaporte: conta do professor (grupo Admin) e alunos liberados no painel (Preferências) */
  (function(){if(!BLSkin.can(prof))return;var on=BLSkin.on(prof);
    var nm=['Passport look','Visual passaporte','Diseño pasaporte'][mgl],sw=el('button',{type:'button',class:'g-sw'+(on?' on':''),role:'switch','aria-checked':String(on),'aria-label':nm},el('u'));
    sw.addEventListener('click',function(){on=!on;BLSkin.set(on);if(on)try{localStorage.setItem('bl-game','0');}catch(e){}
      sw.classList.toggle('on',on);sw.setAttribute('aria-checked',String(on));
      setTimeout(function(){if(on&&OPTS.admin){location.href='index.html?aluno=1';return;}
        var u=new URL(location.href);u.searchParams.delete('passaporte');if(u.href===location.href)location.reload();else location.replace(u.href);},220);});
    mn.append(el('div',{class:'g-mr','data-noi18n':'1'},ico('pass'),el('span',{},nm),sw));})();
  if(prof.is_admin)mn.append(mi('panel','Teacher panel',{href:COURSE.id==='es'?'../admin.html':'admin.html'}));
  mn.append(el('div',{class:'g-mn-g','data-noi18n':'1'},['Support','Ajuda','Ayuda'][mgl]));
  /* Ambassador: every approved student has access (site /ambassador) */
  if(!prof.is_admin)(function(){var a=mi('gift','Ambassador',{href:'https://britlandacademy.co.uk/ambassador',target:'_blank',rel:'noopener'});
    var sp=a.querySelector('span');sp.append(el('small',{class:'g-mi-s'},'Invite friends, earn a month'));a.classList.add('g-amb');mn.append(a);})();
  mn.append(mi('shield','Privacy',{onclick:function(){var L=(window.I18N&&window.I18N.lang)||(COURSE.id==='es'?'es':'en'),R=COURSE.id==='es'?'../':'';location.href=L==='pt'?R+'privacidade.html':(L==='es'?(COURSE.id==='es'?'':'espanol/')+'privacidad.html':R+'privacy.html');}}));
  mn.append(mi('help','Help',{onclick:function(){open(false);showHelp();}}),mi('out','Sign out',{class:'g-mi out',onclick:signOut}));
  mn.querySelectorAll('a.g-mi').forEach(function(a){a.addEventListener('click',function(){open(false);});});
  document.addEventListener('click',function(e){if(!mn.contains(e.target)&&e.target!==av)open(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});
  kids.push(el('span',{class:'g-um'},av,mn));
  bar=el('div',{class:'g-bar'},kids);
  bar.appendChild(el('span',{class:'g-logoc','aria-label':'Britland Academy'},el('img',{src:(window.BL_BASE||'')+'img/britland-shield.svg',alt:''}),BLWordmark()));
  var isHome=/(^|\/)(index\.html)?$/.test(location.pathname),top=bar;
  if(!isHome){var lg=(window.I18N&&I18N.lang)||'en',bt=el('a',{class:'g-back',href:'index.html','aria-label':{en:'Back',pt:'Voltar',es:'Atrás'}[lg]||'Back'},ico('back'));
    bt.addEventListener('click',function(e){try{if(history.length>1&&document.referrer&&new URL(document.referrer).origin===location.origin&&document.referrer.split('#')[0]!==location.href.split('#')[0]){e.preventDefault();history.back();}}catch(x){}});
    top=el('div',{class:'g-top'},bt,bar);}
  document.body.insertBefore(top,document.body.firstChild);
  if(gameIsOn()){top.style.display='none';bar.style.display='none';if(!/(^|\/)(index\.html)?$/.test(location.pathname))gameNav();}
  paintAvatars();
  if(!OPTS.admin)try{var ns=document.createElement('script');ns.src=(window.BL_BASE||'')+'js/notif.js?v='+(window.BL_VERSION||'3.0.1');ns.onload=function(){try{window.Notif.init(bar,sb,{es:COURSE.id==='es'});}catch(e){}};document.head.appendChild(ns);}catch(e){}
  if(!OPTS.admin&&!/(^|\/)exam(\.html)?$/.test(location.pathname))try{var nt=document.createElement('script');nt.src=(window.BL_BASE||'')+'js/notes.js?v='+(window.BL_VERSION||'3.28.0');nt.onload=function(){try{window.BLNotes.init({sb:sb,user:user,bar:bar,es:COURSE.id==='es'});}catch(e){}};document.head.appendChild(nt);if(!prof.is_admin){var rt=document.createElement('script');rt.src=(window.BL_BASE||'')+'js/ritmo.js?v='+(window.BL_VERSION||'3.28.0');rt.onload=function(){try{window.BLRitmo.init({sb:sb,es:COURSE.id==='es'});}catch(e){}};document.head.appendChild(rt);}}catch(e){}
  if(BUS)fixLinks();
}
function fixLinks(){
  Array.prototype.forEach.call(document.querySelectorAll('a[href]'),function(a){
    var h=a.getAttribute('href')||'';
    if(/^(lessons|check|exercises)\.html/.test(h)&&h.indexOf('course=')<0)a.setAttribute('href',h+(h.indexOf('?')<0?'?':'&')+'course=business');
  });
}

/* ---------- content ---------- */
var BUS=/[?&]course=business/.test(location.search);window.CBUS=BUS;
var GATES=null;
function gateCap(){return (GATES&&GATES.cap)||99999;}
function loadGates(){if(BUS||prof.is_admin||OPTS.admin||OFF)return Promise.resolve();return sb.rpc('my_stage_gates').then(function(r){if(r&&!r.error&&r.data&&r.data.cap)GATES=r.data;},function(){});}
function autoCap(){var u=prof.lessons_upto||0;return(prof.auto_release!==false&&prof.lessons_auto!=null)?Math.min(u,prof.lessons_auto):u;}
function lcCap(){var u=upto();return(!BUS&&!prof.is_admin&&prof.auto_release!==false&&prof.lc_auto!=null)?Math.min(u,prof.lc_auto):u;}
function upto(){if(BUS)return prof.is_admin?17:(prof.status==='approved'?(prof.business_upto||0):0);return prof.is_admin?MAXL:(prof.status==='approved'?Math.min(autoCap(),gateCap()):0);}
var STG=COURSE.stages||[[1,12],[13,27],[28,44],[45,63],[64,82],[83,101],[102,120],[121,138],[139,156],[157,174],[175,190],[191,206]];
var MAXL=COURSE.maxLesson||206,SKEYST=COURSE.stageKey||'callan-stage';
function stageOf(n){var i;for(i=0;i<STG.length;i++)if(n>=STG[i][0]&&n<=STG[i][1])return i+1;return 1;}
function curStage(){
  var top=Math.max(BUS?mainUpto():upto(),1),mx=stageOf(top),v=0;
  try{v=parseInt(new URLSearchParams(location.search).get('stage')||localStorage.getItem(SKEYST),10);}catch(e){}
  return (v>=1&&v<=mx)?v:mx;
}
function setStage(n){try{localStorage.setItem(SKEYST,String(n));}catch(e){}
  try{var u=new URL(location.href);u.searchParams.delete('stage');location.href=u.toString();}catch(e){location.reload();}}

/* ---------- offline support: lessons keep working without internet ---------- */
var OFF=false;
function okey(){return 'bl-off-'+String(CFG.url||'').replace(/[^a-z0-9]/gi,'').slice(-16);}
function isNet(e){var m=String((e&&e.message)||e||'');return navigator.onLine===false||/failed to fetch|networkerror|network request|load failed|timeout|offline/i.test(m);}
function idb(){return new Promise(function(res,rej){try{var q=indexedDB.open('bl-offline',1);q.onupgradeneeded=function(){q.result.createObjectStore('c',{keyPath:'k'});};q.onsuccess=function(){res(q.result);};q.onerror=function(){rej(q.error);};}catch(e){rej(e);}});}
function idbPut(rows){return idb().then(function(d){return new Promise(function(res){var t=d.transaction('c','readwrite'),st=t.objectStore('c');rows.forEach(function(r){st.put(r);});t.oncomplete=function(){res();};t.onerror=function(){res();};});}).catch(function(){});}
function idbAll(pre){return idb().then(function(d){return new Promise(function(res){var out=[],q=d.transaction('c').objectStore('c').openCursor();q.onsuccess=function(){var c=q.result;if(c){if(String(c.key).indexOf(pre)===0)out.push(c.value);c.continue();}else res(out);};q.onerror=function(){res([]);};});}).catch(function(){return [];});}
function offBanner(on){
  var b=document.getElementById('bl-off');
  if(!on){if(b)b.remove();return;}
  if(b)return;
  b=el('div',{id:'bl-off',role:'status',style:'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#7a4b00;color:#fff;padding:8px 14px;text-align:center;font:600 .92rem system-ui,sans-serif'},window.I18N?I18N.t('Offline mode · your results will be sent when you are back online.'):'Offline mode · your results will be sent when you are back online.');
  document.body.append(b);
  if(window.I18N&&I18N.after)try{I18N.after();}catch(e){}
}
function pq(){try{return JSON.parse(localStorage.getItem(okey()+'-q')||'[]');}catch(e){return [];}}
function pqSet(a){try{localStorage.setItem(okey()+'-q',JSON.stringify(a));}catch(e){}}
function flushQ(){
  var q=pq();if(!q.length||!sb||!user||navigator.onLine===false)return Promise.resolve();
  var left=[],chain=Promise.resolve();
  q.forEach(function(a){chain=chain.then(function(){return sb.from('attempts').insert(a).then(function(r){if(r.error&&isNet(r.error))left.push(a);},function(){left.push(a);});});});
  return chain.then(function(){pqSet(left);if(!left.length&&!OFF)offBanner(false);});
}
window.addEventListener('online',function(){flushQ();});
function cacheAcct(){try{localStorage.setItem(okey()+'-acct',JSON.stringify({user:{id:user.id,email:user.email},prof:prof}));}catch(e){}}
function cachedAcct(){try{var c=JSON.parse(localStorage.getItem(okey()+'-acct'));return c&&c.user&&c.prof?c:null;}catch(e){return null;}}
function prefetch(lo,hi){
  /* while online, quietly store the whole released stage (text, checks, exercises) and the shared files for offline use */
  var tag=okey()+'-pf-'+lo+'-'+hi,now=Date.now(),last=0;
  try{last=parseInt(localStorage.getItem(tag),10)||0;}catch(e){}
  if(now-last<864e5||navigator.onLine===false)return;
  setTimeout(function(){
    sb.from('content').select('lesson,kind,body').in('kind',['text','check','ex']).gte('lesson',lo).lte('lesson',hi).then(function(r){
      if(r.error||!r.data)return;
      idbPut(r.data.map(function(x){return {k:okey()+':'+x.kind+':'+x.lesson,lesson:x.lesson,kind:x.kind,body:x.body};}));
      try{localStorage.setItem(tag,String(now));}catch(e){}
    },function(){});
    var b=window.BL_BASE||'',own=window.BL_COURSE?['dele.html','gramatica.html']:['exercises.html','workbook.html'];
    ['index.html','lessons.html','check.html'].concat(own,['js/gate.js','js/config.js','js/i18n.js','js/theme.css','js/wm.css','js/fonts.css','js/brand.css','js/ui.css','js/protect.js','js/lsearch.js','js/paranums.js','js/covers.js','js/profile.js','js/push.js','js/streak.js','js/avatars.js','js/facts.js','js/facts_i18n.js','js/pwa.js']).forEach(function(u){try{fetch(b+u,{credentials:'same-origin'}).catch(function(){});}catch(e){}});
  },2500);
}
function loadContent(kinds){
  window.CHECKS=[];window.LESSON_TEXT={};window.EXLESSONS=[];
  window.LESSONS_UPTO=upto();
  if(!kinds||!kinds.length)return Promise.resolve();
  var LTs=0;try{LTs=BUS?0:(parseInt(new URLSearchParams(location.search).get('lt'),10)||0);}catch(e){}
  if(LTs&&kinds.indexOf('check')>=0){window.CALLAN_STAGE=LTs;return sb.rpc('level_test_items',{p_stage:LTs}).then(function(r){if(r.error)throw r.error;(r.data||[]).forEach(function(b){window.CHECKS.push(b);});});}
  var st=BUS?1:curStage(),lo=BUS?1001:STG[st-1][0],hi=BUS?1000+Math.max(upto(),1):Math.min(STG[st-1][1],Math.max(upto(),1));
  window.CALLAN_STAGE=st;
  function one(tries){
    return sb.from('content').select('lesson,kind,body').in('kind',kinds).gte('lesson',lo).lte('lesson',hi).order('lesson',{ascending:true}).then(function(r){
      if(r.error)throw r.error;return r.data||[];
    }).catch(function(e){if(tries>0)return one(tries-1);throw e;});
  }
  var pre=okey()+':';
  return one(2).then(function(rows){
    idbPut(rows.map(function(x){return {k:pre+x.kind+':'+x.lesson,lesson:x.lesson,kind:x.kind,body:x.body};}));
    prefetch(lo,hi);
    return rows;
  },function(e){
    return idbAll(pre).then(function(all){
      var rows=all.filter(function(x){return kinds.indexOf(x.kind)>=0&&x.lesson>=lo&&x.lesson<=hi;}).sort(function(a,b){return a.lesson-b.lesson;});
      if(!rows.length||!isNet(e))throw e;
      OFF=true;return rows;
    });
  }).then(function(rows){
    rows.forEach(function(row){
      if(row.kind==='check'){if(row.lesson>lcCap())return;window.CHECKS.push(row.body);}
      else if(row.kind==='text')window.LESSON_TEXT[BUS?row.lesson-1000:row.lesson]=row.body;
      else if(row.kind==='ex')window.EXLESSONS.push(row.body);
    });
  });
}
function mainUpto(){return prof.is_admin?MAXL:(prof.status==='approved'?Math.min(autoCap(),gateCap()):0);}
function bizUpto(){return prof.is_admin?17:(prof.status==='approved'?(prof.business_upto||0):0);}
function goStage(v){
  try{
    if(v===13){var u=new URL(location.href);u.searchParams.set('course','business');u.searchParams.delete('stage');location.href=u.toString();return;}
    if(BUS){try{localStorage.setItem(SKEYST,String(v));}catch(e){}var w=new URL(location.href);w.searchParams.delete('course');w.searchParams.delete('stage');location.href=w.toString();return;}
  }catch(e){}
  setStage(v);
}
function stageOpts(sel,disableLocked){
  var mx=stageOf(Math.max(mainUpto(),1)),cur=BUS?13:curStage(),i,o;
  for(i=1;i<=STG.length;i++){if(!disableLocked&&i>mx)break;o=el('option',{value:String(i)},'Stage '+i);if(i>mx)o.disabled=true;if(i===cur)o.selected=true;sel.append(o);}
  if(bizUpto()>0||disableLocked){o=el('option',{value:'13'},'Business');if(bizUpto()<1)o.disabled=true;if(cur===13)o.selected=true;sel.append(o);}
}
function stageSelect(){
  if(!OPTS.kinds||!OPTS.kinds.length)return null;
  if(stageOf(Math.max(mainUpto(),1))<2&&bizUpto()<1)return null;
  var sel=el('select',{'aria-label':'Stage',onchange:function(){goStage(parseInt(sel.value,10));}});
  stageOpts(sel,false);
  return sel;
}
function stageBox(){
  var sel=el('select',{id:'g-stage','aria-label':'Stage',onchange:function(){goStage(parseInt(sel.value,10));}});
  stageOpts(sel,true);
  return el('div',{class:'g-stagebox'},el('label',{for:'g-stage'},'Choose the Stage to load'),sel,el('span',{class:'g-hint'},'Only this Stage is downloaded, to save data.'));
}
function fetchAttempts(kind){
  var q=sb.from('attempts').select('lesson,ex,score,total,created_at').eq('kind',kind).eq('user_id',user.id);
  q=BUS?q.gte('lesson',1001):q.lte('lesson',MAXL);
  var key=okey()+':att:'+kind+(BUS?':b':'');
  function pend(){return pq().filter(function(a){return a.kind===kind;}).map(function(a){return {l:BUS?a.lesson-1000:a.lesson,e:a.ex,s:a.score,t:a.total,at:Date.parse(a.created_at),k:kind};});}
  return q
    .order('created_at',{ascending:true}).limit(5000).then(function(r){
      if(r.error)throw r.error;
      var rows=(r.data||[]).map(function(a){return {l:BUS?a.lesson-1000:a.lesson,e:a.ex,s:a.score,t:a.total,at:Date.parse(a.created_at),k:kind};});
      idbPut([{k:key,rows:rows}]);
      return rows.concat(pend());
    }).catch(function(e){
      if(!isNet(e))throw e;
      return idbAll(key).then(function(all){OFF=true;return ((all[0]&&all[0].rows)||[]).concat(pend());});
    });
}
function saveAttempt(kind,a){
  if(window.BL_DUO_ERRS){var de=window.BL_DUO_ERRS;window.BL_DUO_ERRS=null;logErrors(kind,a,de);} /* erros do Modo Jogo (js/duo.js) */
  var row={kind:kind,lesson:BUS?a.l+1000:a.l,ex:a.e,score:a.s,total:a.total!==undefined?a.total:a.t,mode:a.mode==='listening'?'listening':'reading'};
  var stamp=null,settled=false;
  function later(){var q=pq();stamp=new Date().toISOString();q.push({kind:row.kind,lesson:row.lesson,ex:row.ex,score:row.score,total:row.total,mode:row.mode,created_at:stamp});pqSet(q);offBanner(true);}
  if(navigator.onLine===false){later();return Promise.resolve();}
  /* if the request never answers (stuck connection or session), keep the result in the offline queue after 12 s instead of leaving "saving…" on screen */
  var guard=new Promise(function(res){setTimeout(function(){if(!settled){later();res();}},12000);});
  var req=sb.from('attempts').insert(row).then(function(r){
    if(r.error){if(isNet(r.error)){if(!stamp)later();settled=true;return;}settled=true;throw r.error;}
    if(stamp){pqSet(pq().filter(function(x){return x.created_at!==stamp;}));}   /* it did arrive after all: drop the queued copy */
    settled=true;
    if(!OPTS.admin){try{sb.rpc('ping_activity').then(function(){},function(){});}catch(e){}}
    /* guarda o fuso do aparelho do aluno (o professor vê no painel quando é diferente do Brasil) */
    if(!OPTS.admin&&!prof.is_admin){try{var tzv=Intl.DateTimeFormat().resolvedOptions().timeZone;if(tzv&&tzv!==prof.tz){sb.rpc('set_my_tz',{p_tz:tzv}).then(function(){prof.tz=tzv;},function(){});}}catch(e){}}
  },function(e){if(isNet(e)){if(!stamp)later();settled=true;return;}settled=true;throw e;});
  return Promise.race([req,guard]);
}
function logErrors(kind,a,rows){
  if(!rows||!rows.length||!sb||(prof&&prof.is_admin)||navigator.onLine===false)return;
  try{sb.from('attempt_errors').insert(rows.slice(0,20).map(function(r){return {kind:kind,lesson:BUS?a.l+1000:a.l,ex:String(a.e).slice(0,40),item:String(r.item||'').slice(0,40),given:String(r.given||'').slice(0,200),expected:String(r.expected||'').slice(0,200)};})).then(function(){},function(){});}catch(e){}
}
var RDA=null;
/* Listening dos readings do Workbook: lista (lesson, secao, sotaque, arquivo) dos audios ja gerados; falha silenciosa = sem Listening */
function readingAudio(){
  if(RDA)return RDA;
  RDA=sb.from('reading_audio').select('lesson,sec,accent,path').eq('status','done').then(function(r){
    var m={};(r.data||[]).forEach(function(x){m['wb'+x.lesson+x.sec]=x;});return m;
  },function(){return {};});
  return RDA;
}
/* Audios: primeiro o R2 (Worker da escola, que confere no banco se o aluno pode ouvir); se falhar ou o arquivo ainda nao estiver la, o Supabase */
var AUDIO_W='https://britland-audio.pscenesp.workers.dev',AUC={};
function audioToken(){return sb.auth.getSession().then(function(s){var t=s&&s.data&&s.data.session&&s.data.session.access_token;if(!t)throw new Error('no session');return t;});}
function audioKey(path){return path.split('/').map(encodeURIComponent).join('/');}
function r2AudioUrl(path){
  var ac=window.AbortController?new AbortController():null,tm=ac&&setTimeout(function(){ac.abort();},15000);
  return audioToken().then(function(t){return fetch(AUDIO_W+'/a/'+audioKey(path),{headers:{authorization:'Bearer '+t},signal:ac?ac.signal:undefined});})
    .then(function(r){if(!r.ok)throw new Error('r2 '+r.status);return r.blob();})
    .then(function(b){clearTimeout(tm);return URL.createObjectURL(b);},function(e){clearTimeout(tm);throw e;});
}
function sbAudioUrl(path){
  return sb.storage.from('audio').createSignedUrl(path,7200).then(function(r){
    if(r.error||!r.data)throw (r.error||new Error('no url'));
    return r.data.signedUrl;
  });
}
function audioUrl(path){
  if(!AUC[path])AUC[path]=r2AudioUrl(path).catch(function(){delete AUC[path];return sbAudioUrl(path);});
  return AUC[path];
}
/* painel do professor: enviar, listar e copiar do Supabase o que ainda nao esta no R2 */
function audioCall(url,opt){return audioToken().then(function(t){opt=opt||{};opt.headers=Object.assign({authorization:'Bearer '+t},opt.headers||{});return fetch(AUDIO_W+url,opt);})
  .then(function(r){if(!r.ok)throw new Error('erro '+r.status);return r.json();});}
var audioAdmin={
  list:function(){return Promise.all(['Stage ','Etapa ','Business'].map(function(p){return audioCall('/list?prefix='+encodeURIComponent(p));})).then(function(a){return [].concat.apply([],a.map(function(j){return j.files;}));});},/* por pasta: a lista inteira (vozes do Game Mode) estoura o Worker */
  put:function(path,file){delete AUC[path];return audioCall('/a/'+audioKey(path),{method:'PUT',headers:{'content-type':'audio/mpeg'},body:file});},
  copy:function(names){return audioCall('/migrate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({names:names})}).then(function(j){return j.results;});}
};

function applyServerPrefs(){
  try{
    if('accents' in prof)window.BLAccent.set((prof.accents||{})[window.BLAccent.course]||'all',true);
    if(prof.theme&&prof.theme!==theme&&/^(light|dark|auto)$/.test(prof.theme))setTheme(prof.theme,true);
    if(prof.lang&&window.I18N&&I18N.mode==='free'&&I18N.def)I18N.def(prof.lang);
    if(prof.lang&&/^(en|pt|es)$/.test(prof.lang)&&window.I18N&&I18N.mode!=='free'&&I18N.setUi&&!I18N.hasPref&&prof.lang!==I18N.lang)I18N.setUi(prof.lang);
  }catch(e){}
}
if(!window.__uilangBound){window.__uilangBound=true;window.addEventListener('uilang',function(e){try{if(sb&&user)sb.rpc('set_my_prefs',{p_avatar:null,p_theme:null,p_lang:e.detail}).then(function(){},function(){});}catch(x){}});}
function loadProfile(cb){
  function go(){window.Profile.css();window.Profile.ready().then(cb||function(){});}
  if(window.Profile){go();return;}
  var sc=document.createElement('script');sc.charset='utf-8';sc.src=(window.BL_BASE||'')+'js/profile.js';sc.onload=go;document.head.append(sc);var sp=document.createElement('script');sp.src=(window.BL_BASE||'')+'js/push.js';document.head.append(sp);
}
/* ---------- routing ---------- */
var OPTS={kinds:[],attempts:null,admin:false},CB=null;
/* ---------- small helpers: skip link, icon-button labels, gentle notification reminder ---------- */
function a11yPass(){
  try{
    var m=document.querySelector('main')||document.querySelector('[role=main]');
    if(m&&!document.querySelector('.skip,.bl-skip')){if(!m.id)m.id='bl-main';var a=el('a',{class:'bl-skip',href:'#'+m.id},window.I18N?I18N.t('Skip to content'):'Skip to content');document.body.prepend(a);
      var st=document.createElement('style');st.textContent='.bl-skip{position:absolute;left:8px;top:-60px;z-index:100000;padding:10px 14px;background:#111;color:#fff;border-radius:8px;font-weight:700}.bl-skip:focus{top:8px}';document.head.append(st);}
    Array.prototype.forEach.call(document.querySelectorAll('button,a[href]'),function(b){
      if(b.getAttribute('aria-label')||(b.textContent||'').trim()||b.getAttribute('aria-labelledby'))return;
      var t=b.getAttribute('title');if(t)b.setAttribute('aria-label',t);});
  }catch(e){}
}
function pushLoad(cb){if(window.BLPush)return cb(window.BLPush);var sc=document.createElement('script');sc.charset='utf-8';sc.src=(window.BL_BASE||'')+'js/push.js';sc.onload=function(){cb(window.BLPush);};document.head.append(sc);}
function pushNudge(){
  try{
    if(OPTS.admin||OPTS.bare||OFF||!/(^|\/)(index\.html)?$/.test(location.pathname))return;
    /* iPhone fora do app instalado: la as notificacoes nao existem, entao o Leo convida a instalar */
    if((/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))&&!((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true)){
      if(prof&&prof.is_admin)return;
      var ij=document.createElement('script');ij.charset='utf-8';ij.src=(window.BL_BASE||'')+'js/install.js?v='+(window.BL_VERSION||'1');ij.onload=function(){window.BLInstall.invite({sb:sb,uid:user.id,key:okey()});};document.head.append(ij);return;
    }
    if(!('Notification' in window)||!('PushManager' in window))return;
    if(Notification.permission==='default')return pushBar();
    if(Notification.permission!=='granted'||!('serviceWorker' in navigator))return;
    /* permitido, mas o aparelho perdeu o cadastro: refaz sozinho se ele ja recebia; se nao se sabe, mostra o convite; se o aluno desligou, respeita */
    pushLoad(function(P){
      if(!P||!P.supported()||(P.ios()&&!P.standalone())||P.state()==='off')return;
      P.current().then(function(sub){if(sub)return P.save(sb,sub);if(P.state()==='on')return P.enable(sb).catch(pushBar);pushBar();}).catch(function(){});
    });
  }catch(e){}
}
function pushBar(){
  try{
    var k=okey()+'-pn',last=parseInt(localStorage.getItem(k),10)||0;if(Date.now()-last<3*864e5)return;
    if(document.getElementById('bl-pn'))return;
    var bar=el('div',{id:'bl-pn',role:'region','aria-label':'Notifications',style:'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 14px;padding:10px 14px;border:2px solid var(--accent,#c9a13b);border-radius:12px;background:var(--card,#fff);color:var(--ink,#111)'},
      el('span',{style:'flex:1;min-width:180px'},'Turn on notifications to get your class reminders.'));
    var on=btn('Turn on',function(){
      on.disabled=true;
      pushLoad(function(P){if(!P||!P.supported()||(P.ios()&&!P.standalone())){bar.remove();return;}P.enable(sb).then(function(){bar.remove();},function(){bar.remove();});});
    });
    var no=btn('Not now',function(){try{localStorage.setItem(k,String(Date.now()));}catch(e){}bar.remove();},true);
    bar.append(on,no);
    var host=document.querySelector('main')||document.body;host.prepend(bar);
    if(window.I18N&&I18N.after)try{I18N.after();}catch(e){}
  }catch(e){}
}
/* ---------- guided tour: spotlight on the real home page, shown once to every student; "See the tour" in Help runs it again ---------- */
/* the tour is always shown in Portuguese */
function tourPt(root){
  if(!root||!window.I18N||!I18N.pt)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,l=[];while(n=w.nextNode())l.push(n);
  l.forEach(function(x){var s=x.nodeValue,c=s.trim();if(!c)return;var r=I18N.pt(c);if(r!==c)x.nodeValue=s.replace(c,r);});
}
function tourSeenKey(){return 'bl-tour2-'+user.id;}
/* Game Mode tour (Leo on the metro map): once per student, the first time the map opens; again from Help > See tutorial */
function gameTourKey(){return 'bl-gtour1-'+user.id;}
function gameShown(){var r=document.querySelector('#bl-metro .rkhome');return !!(r&&r.getClientRects().length);}
function gameTour(force){
  var R=document.getElementById('bl-metro');if(!R||!gameShown()||document.getElementById('bl-tour'))return;
  var sg=R.querySelector('.sign.on');if(sg)sg.classList.remove('on');
  function cur(){var p=R.querySelector('.stg .pulse');return p&&p.closest('.stg');}
  function rv(){var l=[].slice.call(R.querySelectorAll('.stg')).filter(function(g){return g.querySelector('.in > rect[transform="rotate(45)"]');}),c=cur(),ci=c?+c.getAttribute('data-i'):0;
    for(var k=0;k<l.length;k++)if(+l[k].getAttribute('data-i')>=ci)return l[k];return l[l.length-1]||null;}
  function into(e){if(e&&e.scrollIntoView)try{e.scrollIntoView({block:'center',inline:'nearest'});}catch(x){e.scrollIntoView();}}
  var S=[];
  S.push({h:'Welcome to Game Mode!',p:['Here your lessons become a metro line. I will show you around in 30 seconds.']});
  S.push({h:'Three activities, three cities',p:['Each activity is a metro line in a different city. Tap a card to change line.'],sel:['#bl-metro .acts']});
  S.push({h:'One line around the world',p:['Workbook, Grammar and Lesson Check are now on one line. Every 2 or 3 lessons Leo takes a plane, a train or a ship to another city. Tap the globe to see the whole journey.'],sel:['#bl-metro .trip']});
  S.push({h:'Your next station',p:['The pulsing station is where you stopped. Tap it to see the exercise and start.'],sel:[cur],pre:function(){into(cur());}});
  S.push({h:'Stars',p:['Each station gives up to 3 stars: 60% right = 2 stars, 90% = 3 stars. You can redo a station to get more.'],sel:['#bl-metro .sum']});
  S.push({h:'Review stations',p:['Every 4 lessons there is a Review at a famous landmark, with questions from those lessons.'],sel:[rv],pre:function(){into(rv());}});
  S.push({h:'Back to the normal app',p:['The red button takes you back to the normal app. You can turn Game Mode on again in the menu on your picture.'],sel:['#bl-metro .tab.q']});
  S.push({h:'Your turn!',p:['During the practice I will give you tips at the right moment. To see this tour again, tap Profile and then Help.']});
  runTour(S,{seen:function(){try{localStorage.setItem(gameTourKey(),'1');}catch(e){}},onClose:function(){into(cur());}});
}
/* Game Mode: a metro-carriage cover (Leo looking out of the window at the real next station) hides the plain page until the practice opens; if none opens, back to the map */
function gameCover(){
  if(!gameIsOn()||OPTS.admin||OPTS.bare||document.getElementById('bl-gcov'))return;
  var pg=(location.pathname.split('/').pop()||'').replace(/\.html$/,''),ES=COURSE.id==='es',BS=window.BL_BASE||'';
  var city={check:ES?'Madrid':'London',exercises:'Ireland',workbook:'New York'}[pg];if(!city)return;
  var q=new URLSearchParams(location.search),ls=parseInt(q.get('lesson'),10)||0,L=(function(){var l=window.I18N&&window.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:gLang();})();
  var inf=null,sc=null;try{if(window.Metro&&Metro.info){inf=Metro.info(city,ls||1);sc=Metro.scene?Metro.scene(city,ls||1):null;}}catch(e){}
  var col=(inf&&inf.color)||'#dc241f',sub,rv=q.get('rev'),lt=q.get('lt');
  if(rv)sub=['Review','Revisão','Repaso'][L];else if(lt)sub=['Level test','Teste de nível','Prueba de nivel'][L];else if(ls)sub=['Lesson ','Lição ','Lección '][L]+ls;else sub='';
  var stn=(ls&&!rv&&!lt&&inf&&inf.station)||'',title=stn||(inf&&inf.line)||sub;
  if(!document.getElementById('bl-gcov-css')){var st=document.createElement('style');st.id='bl-gcov-css';st.textContent=
  '#bl-gcov{position:fixed;inset:0;z-index:99995;background:linear-gradient(180deg,#1b2f63,#12214a 60%,#0b1733);color:#f4f1e8;overflow:hidden;transition:opacity .3s}#bl-gcov.out{opacity:0}'+
  '#bl-gcov .gc-in{position:relative;width:min(100%,440px);height:100%;margin:0 auto;animation:gcBob 1.1s ease-in-out infinite}'+
  '#bl-gcov .gc-a{position:absolute}'+
  '#bl-gcov .gc-map{left:18px;right:18px;top:calc(env(safe-area-inset-top,0px) + 2.5%);height:46px;border-radius:12px;background:#fffaf0;display:flex;align-items:center;padding:0 20px;box-sizing:border-box;z-index:3}'+
  '#bl-gcov .gc-l{position:relative;flex:1;height:5px;border-radius:3px;background:var(--gc)}'+
  '#bl-gcov .gc-d{position:absolute;top:-5px;width:10px;height:10px;border-radius:50%;background:#fff;border:3px solid var(--gc);transform:translateX(-50%)}'+
  '#bl-gcov .gc-d.on{top:-7px;width:14px;height:14px;background:#e8b923;border-color:#7d5800;animation:gcP 1.2s ease-in-out infinite}'+
  '#bl-gcov .gc-led{left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 2.5% + 58px);max-width:calc(100% - 60px);overflow:hidden;background:#0a0a0a;border-radius:8px;padding:6px 14px;box-shadow:0 0 0 3px #2b4070;z-index:3;box-sizing:border-box}'+
  '#bl-gcov .gc-led span{display:block;white-space:nowrap;font:700 13px/1.2 ui-monospace,Menlo,Consolas,monospace;color:#ffb020;letter-spacing:.06em;text-shadow:0 0 6px rgba(255,176,32,.6)}#bl-gcov .gc-led.mq span{animation:gcM 7s linear infinite}'+
  '#bl-gcov .gc-rail{left:0;right:0;top:15.5%;height:8px;background:#9aa7c0;z-index:2}'+
  '#bl-gcov .gc-st{top:calc(15.5% + 4px);width:4px;height:40px;background:#c9bd9c;z-index:2;transform-origin:50% 0;animation:gcS 1.1s ease-in-out infinite alternate}#bl-gcov .gc-st:after{content:"";position:absolute;left:-9px;bottom:-18px;width:22px;height:22px;border:4px solid #e8b923;border-radius:50%;box-sizing:border-box}'+
  '#bl-gcov .gc-win{left:22px;right:22px;top:24%;height:26%;border-radius:22px;overflow:hidden;background:#0b1733;box-shadow:inset 0 0 0 8px #c9bd9c}'+
  '#bl-gcov .gc-ph{position:absolute;top:0;bottom:0;left:0;width:300%;background-size:33.334% 100%;background-repeat:repeat-x;background-position:0 50%;filter:blur(1.2px) brightness(.85);animation:gcW 6s linear infinite}'+
  '#bl-gcov .gc-art{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#9fd0ec,#e6f3fa 70%,#fffaf0)}#bl-gcov .gc-art svg{height:78%;width:auto;animation:gcA 6s linear infinite}'+
  '#bl-gcov .gc-mo{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 6px,transparent 6px 46px);animation:gcR .5s linear infinite}#bl-gcov .gc-fr{position:absolute;inset:0;border-radius:22px;box-shadow:inset 0 0 0 8px #c9bd9c}'+
  '#bl-gcov .gc-back{left:14px;right:14px;top:44.5%;height:14%;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--gc) 0 14px,rgba(0,0,0,.2) 14px 28px),var(--gc)}'+
  '#bl-gcov .gc-seat{left:0;right:0;top:56.5%;height:16.5%;background:#12214a;border-top:10px solid #1b2f63}'+
  '#bl-gcov .gc-leo{left:50%;top:40%;height:31%;max-height:240px;width:auto;transform:translateX(-50%);z-index:5;transform-origin:50% 100%;animation:gcL 2.2s ease-in-out infinite}'+
  '#bl-gcov .gc-fl{left:0;right:0;top:73%;height:24px;background:#e8b923;color:#1d2a48;font:900 12px/24px system-ui,sans-serif;letter-spacing:.2em;text-align:center}'+
  '#bl-gcov .gc-cap{left:16px;right:16px;top:79%;text-align:center}#bl-gcov .gc-cap b{display:block;font-size:1.25rem}#bl-gcov .gc-cap span{color:#9fb0d0;font-size:.9rem}'+
  '@keyframes gcW{to{transform:translateX(-33.334%)}}@keyframes gcA{from{transform:translateX(70%)}to{transform:translateX(-70%)}}@keyframes gcR{to{background-position:-46px 0}}'+
  '@keyframes gcP{50%{transform:translateX(-50%) scale(1.25)}}@keyframes gcS{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}@keyframes gcBob{50%{transform:translateY(1.5px)}}'+
  '@keyframes gcL{50%{transform:translateX(-50%) rotate(.8deg) scaleY(1.012)}}@keyframes gcM{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--mq,0))}}'+
  'html.fx-off #bl-gcov *,html.fx-off #bl-gcov *:after,html.fx-off #bl-gcov .gc-in{animation:none!important}@media(prefers-reduced-motion:reduce){#bl-gcov *,#bl-gcov .gc-in{animation:none!important}}';
  document.head.appendChild(st);}
  var d=function(x,on){var e=el('span',{class:'gc-d'+(on?' on':'')});e.style.left=x;return e;};
  var win=el('div',{class:'gc-a gc-win'});
  var art=function(){var a=el('div',{class:'gc-art'});a.innerHTML='<svg viewBox="0 0 150 150" aria-hidden="true">'+((sc&&sc.art)||'')+'</svg>';return a;};
  if(sc&&sc.photo&&!rv&&!lt){var ph=el('div',{class:'gc-ph'}),pi=new Image(),pu=/^https:/.test(sc.photo)?sc.photo:BS+sc.photo;pi.onload=function(){ph.style.backgroundImage='url("'+pu+'")';};pi.onerror=function(){if(ph.parentNode)ph.parentNode.replaceChild(art(),ph);};pi.src=pu;win.append(ph);}
  else win.append(art());
  win.append(el('div',{class:'gc-mo'}),el('div',{class:'gc-fr'}));
  var led=el('div',{class:'gc-a gc-led'},el('span',{},(stn?['NEXT STOP','PRÓXIMA ESTAÇÃO','PRÓXIMA ESTACIÓN'][L]+' · '+stn:title||'').toUpperCase()));
  var kids=[el('div',{class:'gc-a gc-map'},el('div',{class:'gc-l'},d('0'),d('25%'),d('50%',1),d('75%'),d('100%'))),led,el('div',{class:'gc-a gc-rail'})];
  ['12%','37%','62%','87%'].forEach(function(x,i){var s0=el('div',{class:'gc-a gc-st'});s0.style.left=x;s0.style.animationDelay=(-i*.27)+'s';kids.push(s0);});
  kids.push(win,el('div',{class:'gc-a gc-back'}),el('div',{class:'gc-a gc-seat'}),el('img',{class:'gc-a gc-leo',alt:'',src:BS+'img/leo/back'+(ES?'-es':'')+'.webp'}),
    el('div',{class:'gc-a gc-fl'},ES?'CUIDADO CON EL HUECO':'MIND THE GAP'),
    el('div',{class:'gc-a gc-cap'},el('b',{},title||''),el('span',{},[inf&&inf.line,title!==sub?sub:''].filter(Boolean).join(' · '))));
  var cv=el('div',{id:'bl-gcov',role:'status','aria-label':['Loading','Carregando','Cargando'][L],'data-noi18n':'1'},el('div',{class:'gc-in'},kids));
  cv.style.setProperty('--gc',col);document.body.append(cv);
  requestAnimationFrame(function(){var sp=led.firstChild,ov=sp.scrollWidth-led.clientWidth+28;if(ov>0){led.classList.add('mq');sp.style.setProperty('--mq',(-ov)+'px');}});
  var gone=false,mo=null,tm=null,bye=function(){if(gone)return;gone=true;if(mo)mo.disconnect();clearTimeout(tm);requestAnimationFrame(function(){requestAnimationFrame(function(){cv.classList.add('out');setTimeout(function(){cv.remove();},320);});});};
  var chk=function(){if(document.getElementById('bl-duo'))bye();};
  try{mo=new MutationObserver(chk);mo.observe(document.body,{childList:true});}catch(e){}
  tm=setTimeout(function(){if(gone)return;chk();if(!gone){gone=true;if(mo)mo.disconnect();location.href='index.html?gm=1';}},7000);
}
function gameTourMaybe(){
  try{if(localStorage.getItem(gameTourKey())||localStorage.getItem('bl-game')!=='1')return;}catch(e){return;}
  var n=0;(function wait(){
    if(n++>60)return;
    if(!gameShown()||document.getElementById('bl-tour')||document.querySelector('.sk-ov,.g-hov,.dz-pop')||document.getElementById('bl-fx')||document.getElementById('bl-xfer')){setTimeout(wait,500);return;}
    setTimeout(function(){if(gameShown()&&!document.getElementById('bl-tour'))gameTour(false);},700);})();
}
function tourMaybe(){
  var force=location.hash==='#tour';
  if(!force){try{if(localStorage.getItem(tourSeenKey()))return;}catch(e){return;}}
  var n=0;(function wait(){
    var t=document.getElementById('today');
    if(document.querySelector('.sk-ov,.g-hov')&&n<200){n++;setTimeout(wait,500);return;}
    if(t&&(!t.hidden||n>12)||n>16){if(force)try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}startTour(force);return;}
    n++;setTimeout(wait,350);})();
}
/*LAY*/
function tourLay(o){
  var LH=o.LH,LW=o.LW,vw=o.vw,vh=o.vh,H=o.sh,R=o.R;
  function lx(x){return Math.max(6,Math.min(vw-LW-6,x));}
  if(R){
    var st=R.bottom+LH*.9+4;
    if(st+H<=vh-8)return {mode:'below',sheetTop:st,leoLeft:lx(R.left+6),leoTop:st-LH+8};
    var lt=R.top-LH+8,sa=lt-H+16;
    if(sa>=6)return {mode:'above',sheetTop:sa,leoLeft:lx(R.left+6),leoTop:lt,tailLeft:lx(R.left+6)+LW/2-11,tailTop:sa+H-12};
  }
  return {mode:'fix'};
}
/*ENDLAY*/
function startTour(force){
  if(!document.getElementById('today')||document.getElementById('bl-tour'))return;
  var SP=!!window.BL_COURSE,base=(window.BL_BASE||'');
  function seen(){try{localStorage.setItem(tourSeenKey(),'1');}catch(e){}}
  function $(s){return document.querySelector(s);}
  function vis(e){return e&&e.getClientRects().length>0;}
  var S=[];
  S.push({h:'Hi! I am Leo',p:['I am the Britland Academy mascot and I will show you the app in 1 minute. Tap Next to start.']});
  S.push({h:'Your study streak',p:['Studied today? The Lion lights up and your streak goes up. The more days in a row, the better.','Try it: tap the button below.'],sel:['#streak'],lion:1});
  S.push({h:'7 days in a row: the golden Lion',p:['After a full week the Lion turns gold, glows and roars to celebrate. Then come more weeks, the month and the year.','You have 1 freeze per week, so a missed day does not break your streak.'],sel:['#streak'],lion:7});
  S.push({h:'Class ranking',p:['See who is studying every day. Tap “Class ranking” to open the list. Your name appears highlighted.'],sel:['#streak .sk-r','#streak']});
  S.push({h:'What to do today',p:['This is your path for the day. The bar shows your progress and the Continue button goes straight to what is most behind.'].concat(SP?[]:['If you only do one kind of activity, the app warns you.']),sel:['#today']});
  S.push({h:'Lessons',p:['Read each lesson and listen to the audio. It also works offline after you open a lesson once.'],sel:['a.card[href^="lessons.html"]']});
  if(SP){
    S.push({h:'Review exercises',p:['Do the review exercises from the book. When you get one wrong, the app explains why.'],sel:['a.card[href^="check.html"]']});
    S.push({h:'Gramática',p:['Read the theory of each unit and do its exercises.'],sel:['a.card[href="gramatica.html"]']});
    S.push({h:'DELE',p:['Prepare for the DELE exam, levels A1 to C2.'],sel:['a.card[href="dele.html"]']});
  }else{
    S.push({h:'The three activities',p:['Always do all three: Lesson Checks (the questions from the book), Grammar Exercises and Workbook (pictures, matching, reading and dictation). When you get one wrong, the app explains why.'],sel:['a.card[href^="exercises.html"]','a.card[href^="workbook.html"]','a.card[href^="check.html"]']});
    S.push({h:'Stage Exam',p:['When your teacher opens it, the exam appears here. It is only visible while it is open.'],sel:['#examCard']});
  }
  S.push({h:'My Profile',p:['Your grades, exam history and payments are here. This is also where you turn on reminder notifications.'],sel:['a.card[href="account.html"]']});
  S.push({h:'The menu on your picture',p:['Tap your picture to change it, use dark mode, change the language, make the text larger, get help or sign out. To see this tour again, open Help.'],sel:['.g-avbtn'],menu:1});
  S.push({h:'Game Mode',p:['Prefer to play? Game Mode turns your lessons into a metro line: every station is an activity, and every 4 lessons you reach a Review at a famous landmark.','Questions come one at a time, with three lion lives, sounds and stars. Try one now.'],demo:1});
  S.push({h:'All set!',p:['Turn on notifications to get class reminders.'],last:1});
  runTour(S,{seen:seen});
}
/* generic Leo tour engine: steps {h,p,sel:[css|fn],pre,menu,lion,demo,last}; used by the home tour and the Game Mode tour */
function runTour(S,o){
  if(document.getElementById('bl-tour'))return;o=o||{};
  var SP=!!window.BL_COURSE,base=(window.BL_BASE||'');
  function seen(){if(o.seen)o.seen();}
  function $(s){return document.querySelector(s);}
  function vis(e){return e&&e.getClientRects().length>0;}
  function fnd(q){try{return typeof q==='function'?q():$(q);}catch(e){return null;}}
  S=S.filter(function(s){return !s.sel||s.sel.some(function(q){return vis(fnd(q));});});if(!S.length)return;
  var i=0,ov=el('div',{id:'bl-tour',class:'tr','data-noi18n':'1'}),blk=el('div',{class:'tr-b'}),spot=el('div',{class:'tr-s'}),sheet=el('div',{class:'tr-sh',role:'dialog','aria-modal':'true','aria-label':'Tour','aria-live':'polite'}),conf=el('div',{class:'tr-c'});
  var tl=el('div',{class:'tr-tl'}),lo=el('div',{class:'tr-lo'}),li=el('img',{alt:'',draggable:'false'});lo.append(li);ov.append(blk,spot,conf,lo,sheet,tl);
  if(!document.getElementById('bl-tour-css')){var st=el('style',{id:'bl-tour-css'});st.textContent=
   '.tr{position:fixed;inset:0;z-index:9990;font-family:inherit}.tr-b{position:absolute;inset:0}'+
   '.tr-s{position:absolute;left:50%;top:50%;width:0;height:0;border-radius:8px;box-shadow:0 0 0 2px #F5C542,0 0 0 9999px rgba(3,8,16,.82);pointer-events:none;transition:left .3s,top .3s,width .3s,height .3s}.tr-s.off{box-shadow:0 0 0 9999px rgba(3,8,16,.82)}'+
   '.tr{--trb:calc(132px + env(safe-area-inset-bottom))}.tr-sh{position:absolute;left:12px;right:12px;bottom:var(--trb);max-height:calc(100vh - var(--trb) - 16px);overflow:auto;background:#fff;color:#0B1B33;padding:16px 18px;border:3px solid #F5C542;border-radius:20px;box-sizing:border-box;max-width:536px;margin:0 auto;box-shadow:0 6px 24px rgba(3,8,16,.35)}'+
   '.tr-tl{position:absolute;left:70px;bottom:calc(var(--trb) - 12px);width:22px;height:22px;background:#fff;border-right:3px solid #F5C542;border-bottom:3px solid #F5C542;transform:rotate(45deg);border-radius:0 0 5px 0;pointer-events:none}'+
   '.tr-lo{position:absolute;left:6px;bottom:max(4px,env(safe-area-inset-bottom));height:122px;pointer-events:none;transition:left .85s cubic-bezier(.4,0,.2,1),top .85s cubic-bezier(.4,0,.2,1)}.tr-lo img{display:block;height:100%;width:auto;animation:trlo .45s cubic-bezier(.3,1.4,.5,1) both;transform-origin:50% 100%}.tr-lo.wk img{animation:trwk .26s ease-in-out infinite alternate}@keyframes trwk{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-5px) rotate(3deg)}}@keyframes trlo{from{transform:translateY(40%) scale(.85);opacity:0}to{transform:none;opacity:1}}.tr-sh{transition:top .5s cubic-bezier(.4,0,.2,1)}html.fx-off .tr-lo,html.gx-lite .tr-lo,html.fx-off .tr-sh,html.gx-lite .tr-sh{transition:none}html.fx-off .tr-lo img,html.gx-lite .tr-lo img{animation:none!important}'+
   '.tr-sh h2{margin:0 0 6px;font-size:1.15rem;line-height:1.25}.tr-sh p{margin:0 0 8px;color:#475671;font-size:.95rem}'+
   '.tr-d{display:flex;gap:5px;margin:0 0 10px}.tr-d i{height:4px;flex:1;border-radius:2px;background:#D3DAE6}.tr-d i.on{background:#0B1B33}'+
   '.tr-f{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}.tr-f .sp{margin-left:auto}'+
   '.tr .tb{min-height:44px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer;border-radius:3px;border:2px solid #0B1B33;background:#0B1B33;color:#fff}.tr .tb.gh{background:transparent;color:#0B1B33;border-color:transparent}.tr .tb.dm{background:#F5C542;border-color:#F5C542;color:#0B1B33}.tr .tb.out{background:transparent;color:#0B1B33}'+
   '.tr .tb:focus-visible{outline:3px solid #1F4FA0;outline-offset:2px}.tr .tb[disabled]{opacity:.7;cursor:default}'+
   '.tr-m{font-weight:700;color:#14733a;min-height:1.3em}.tr-l{display:flex;gap:12px;align-items:center;margin:6px 0}.tr-lw{position:relative;width:54px;height:64px;flex:none}.tr-lw img{position:relative;width:100%;height:100%;object-fit:contain}.tr-lw i{position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,rgba(255,215,110,.7),transparent 68%);opacity:0}.tr-lw.g i{opacity:1;animation:trp 2s ease-in-out infinite}.tr-lw.pop img{animation:trpop .7s}'+
   '@keyframes trp{50%{transform:scale(1.15);opacity:.7}}@keyframes trpop{30%{transform:scale(1.25) rotate(-4deg)}}'+
   '.tr-c{position:absolute;inset:0;pointer-events:none;overflow:hidden}.tr-c i{position:absolute;top:-10px;width:7px;height:12px;animation:trf 2.2s linear forwards}@keyframes trf{to{transform:translateY(110vh) rotate(540deg)}}'+
   '@media (prefers-reduced-motion:reduce){.tr-lo,.tr-sh{transition:none}.tr-lo img{animation:none!important}.tr-s{transition:none}.tr-c i,.tr-lw.g i{animation:none}}';document.head.append(st);}
  function fx(n){if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;var cs=['#F5C542','#fff','#d33','#3b5bdb'];for(var k=0;k<46;k++){var c=el('i',{style:'left:'+Math.random()*100+'%;background:'+cs[k%4]+';animation-delay:'+(Math.random()*.6)+'s'});conf.append(c);}setTimeout(function(){conf.textContent='';},3200);}
  function snd(n){try{if(localStorage.getItem('callan-mute')==='1')return;}catch(e){}try{var a=new Audio('js/sfx/'+n+'.mp3');a.volume=n==='crepitar'?.3:.4;var p=a.play();if(p&&p.catch)p.catch(function(){});}catch(e){}}
  function targets(s){return (s.sel||[]).map(fnd).filter(vis);}
  var lastL=null,wkT=0;
  function lay(rect){
    var vw=window.innerWidth,vh=window.innerHeight,lr=lo.getBoundingClientRect(),H=sheet.offsetHeight;
    var o=tourLay({R:rect,vw:vw,vh:vh,sh:H,LH:122,LW:Math.max(70,lr.width||100)});
    if(o.mode==='fix'){sheet.style.top='';sheet.style.bottom='';lo.style.top='';lo.style.left='';lo.style.bottom='';tl.style.cssText='';lastL=null;return;}
    sheet.style.bottom='auto';sheet.style.top=o.sheetTop+'px';
    lo.style.bottom='auto';
    var mv=lastL!==null&&Math.abs(lastL-o.leoLeft)>12;lastL=o.leoLeft;
    if(mv){lo.classList.add('wk');clearTimeout(wkT);wkT=setTimeout(function(){lo.classList.remove('wk');},900);}
    lo.style.left=o.leoLeft+'px';lo.style.top=o.leoTop+'px';
    if(o.mode==='below')tl.style.cssText='display:none';
    else tl.style.cssText='bottom:auto;left:'+o.tailLeft+'px;top:'+o.tailTop+'px';
  }
  function place(s){
    var t=s.menu?[$('.g-avbtn'),$('.g-mn')].filter(vis):targets(s);
    if(!t.length){spot.className='tr-s off';spot.style.cssText='left:50%;top:50%;width:0;height:0';lay(null);return;}
    spot.className='tr-s';
    var r=t[0].getBoundingClientRect(),L=r.left,T=r.top,R=r.right,B=r.bottom;
    t.forEach(function(e){var q=e.getBoundingClientRect();L=Math.min(L,q.left);T=Math.min(T,q.top);R=Math.max(R,q.right);B=Math.max(B,q.bottom);});
    spot.style.cssText='left:'+(L-5)+'px;top:'+(T-5)+'px;width:'+(R-L+10)+'px;height:'+(B-T+10)+'px';
    lay({left:L,right:R,top:T,bottom:B});
  }
  function show(){
    var s=S[i],mn=$('.g-mn');if(s.pre)try{s.pre();}catch(e){}if(mn){mn.classList.toggle('on',!!s.menu);setTimeout(function(){if(S[i]===s)mn.classList.toggle('on',!!s.menu);},0);}
    sheet.textContent='';
    (function(){var pz=i===0?'thumb':s.last?'crown':['book','think','thumb'][(i-1)%3],u=base+'img/leo/c-'+pz+(SP?'-es':'')+'.webp';if(lo.getAttribute('data-p')!==pz){lo.setAttribute('data-p',pz);li.src=u;li.style.animation='none';void li.offsetWidth;li.style.animation='';}})();
    var dots=el('div',{class:'tr-d'});S.forEach(function(x,k){dots.append(el('i',{class:k<=i?'on':''}));});
    sheet.append(dots,el('h2',{},s.h));
    s.p.forEach(function(t){sheet.append(el('p',{},t));});
    function TB(l,c,fn){return el('button',{type:'button',class:'tb '+c,onclick:fn},l);}
    var msg=el('div',{class:'tr-m',role:'status'},'');
    if(s.lion){
      var lw=el('div',{class:'tr-lw'},el('i'),el('img',{alt:'',src:'img/lion-off.png'})),im=lw.querySelector('img');
      function setL(n){im.src='img/lion-'+(n>=7?'gold':n>0?'on':'off')+'.png';lw.className='tr-lw'+(n>=7?' g':'');void lw.offsetWidth;lw.classList.add('pop');}
      var b=TB(s.lion===1?'Study today':'Reach 7 days','dm',function(){
        if(s.lion===1){setL(1);snd('crepitar');msg.textContent='The Lion lit up! 1 day in a row.';}
        else{setL(7);snd('leao_7dias');fx();msg.textContent='Week complete! 7 days in a row.';}
        tourPt(document.getElementById('bl-tour'));});
      sheet.append(el('div',{class:'tr-l'},lw,b),msg);
    }
    if(s.demo){
      var dm=el('div',{style:'margin:8px 0;padding:10px 12px;border:2px solid #F5C542;border-radius:10px;background:#FFF9E6'}),lv=el('div',{style:'display:flex;gap:6px;margin-bottom:8px','aria-label':'Lives: 3'}),lis=[];
      for(var q=0;q<3;q++){var lf=el('img',{src:'img/lion-gold.png',alt:'',width:'26',height:'30'});lis.push(lf);lv.append(lf);}
      var dq=el('p',{style:'font-weight:700;margin:0 0 8px;color:#0B1B33'},'She ___ a teacher.'),dr=el('div',{class:'tr-f',style:'margin:0'}),dfb=el('p',{role:'status',class:'tr-m',style:'margin:6px 0 0'},''),lost=0,fin=false;
      ['am','is','are'].forEach(function(w){dr.append(TB(w,'dm',function(){
        if(fin)return;
        if(w==='is'){fin=true;dfb.textContent='\u2713 Correct! Right answers build combos and win stars.';snd('crepitar');dr.remove();}
        else{if(lost<2){lis[lost].src='img/lion-off.png';lost++;}dfb.textContent='\u2717 Not quite. You lose a lion life. Try again.';}
        tourPt(document.getElementById('bl-tour'));}));});
      dm.append(lv,dq,dr,dfb);sheet.append(dm);
      var ga=el('div',{class:'tr-f'});
      ga.append(TB('Activate Game Mode','dm',function(){try{localStorage.setItem('bl-game','1');localStorage.setItem('bl-tfx','in:'+Date.now());}catch(e){}seen();location.reload();}),el('span',{style:'font-size:.85rem;color:#475671'},'You can switch it any time in the menu on your picture.'));
      sheet.append(ga);
    }
    if(s.last){
      var box=el('div',{});sheet.append(box);tourPush(box,TB);
      sb.from('attempts').select('id',{count:'exact',head:true}).eq('user_id',user.id).then(function(r){
        if(r.error||(r.count||0)>0)return;
        box.append(el('h2',{style:'margin-top:12px'},'Try your first question'),el('p',{},SP?'Choose the correct word: Yo ___ estudiante.':'Choose the correct word: I ___ a student.'));
        var row=el('div',{class:'tr-f'}),fb=el('p',{role:'status',class:'tr-m'},'');
        (SP?['soy','eres','es']:['am','is','are']).forEach(function(w,k){row.append(TB(w,'dm',function(){
          if(k===0){fb.textContent='Correct! Every Lesson Check works like this.';row.remove();}
          else fb.textContent='Not yet. Try again.';
          tourPt(document.getElementById('bl-tour'));}));});
        box.append(row,fb);tourPt(document.getElementById('bl-tour'));});
    }
    var f=el('div',{class:'tr-f'});
    if(s.last||i===S.length-1){if(i>0)f.append(TB('Back','gh',function(){i--;show();}));f.append(TB('Done','sp dm',function(){close(true);}));}
    else{if(i>0)f.append(TB('Back','gh',function(){i--;show();}));if(i===0)f.append(TB('Skip','gh',function(){close(false);}));f.append(TB('Next','sp',function(){i++;show();}));}
    f.querySelectorAll('.sp').forEach(function(x){x.style.marginLeft='auto';});
    sheet.append(f);
    var t=s.menu?[$('.g-avbtn')].filter(vis):targets(s);
    if(t.length){var tp=t[0].getBoundingClientRect().top+window.pageYOffset,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;try{window.scrollTo({top:Math.max(0,tp-14),behavior:rm?'auto':'smooth'});}catch(e){window.scrollTo(0,Math.max(0,tp-14));}}
    else if(s.menu||i===0)window.scrollTo(0,0);
    tourPt(document.getElementById('bl-tour'));
    setTimeout(function(){place(s);},60);setTimeout(function(){if(S[i]===s)place(s);},450);setTimeout(function(){if(S[i]===s)place(s);},900);
    var fb0=sheet.querySelector('.tb');if(fb0)fb0.focus({preventScroll:true});
  }
  function close(done){seen();var mn=$('.g-mn');if(mn)mn.classList.remove('on');document.removeEventListener('keydown',kd);window.removeEventListener('resize',rs);window.removeEventListener('scroll',sc);ov.remove();if(o.onClose)try{o.onClose(done);}catch(e){}}
  function kd(e){if(e.key==='Escape')close(false);}
  var _rsT=0;function rs(){clearTimeout(_rsT);_rsT=setTimeout(function(){place(S[i]);},120);}
  var _scT=0;function sc(){clearTimeout(_scT);_scT=setTimeout(function(){place(S[i]);},140);}
  document.addEventListener('keydown',kd);window.addEventListener('resize',rs);window.addEventListener('scroll',sc,{passive:true});
  document.body.append(ov);show();
}
function tourPush(box,TB){
  function Pp(s){return window.I18N&&I18N.pt?I18N.pt(s):s;}
  function ready(cb){if(window.BLPush)return cb();var sc=document.createElement('script');sc.charset='utf-8';sc.src=(window.BL_BASE||'')+'js/push.js';sc.onload=cb;document.head.append(sc);}
  var note=el('p',{},'');
  var b=TB('Turn on notifications','dm',function(){
    b.disabled=true;
    ready(function(){var P=window.BLPush;
      if(!P||!P.supported()){note.textContent=Pp('This device cannot receive notifications here. Install the app first.');b.disabled=false;return;}
      if(P.ios()&&!P.standalone()){note.textContent=Pp('On iPhone: tap Share, then “Add to Home Screen”, open the app from there and turn on notifications.');b.disabled=false;return;}
      P.enable(sb).then(function(){b.textContent=Pp('Notifications on ✓');},function(){note.textContent=Pp('Notifications are off. You can turn them on later in My Profile.');b.disabled=false;});
      tourPt(document.getElementById('bl-tour'));
    });
  });
  box.append(el('div',{class:'tr-f'},b),note);
}
function enter(){
    if(prof.status==='pending'){
      message('Waiting for approval',['Your request was sent, '+(prof.name||prof.email||'student')+'. Your teacher needs to approve your access.','Come back later and press "Check again".'],
        [btn('Check again',route),btn('Sign out',signOut,true)]);return;
    }
    if(prof.status==='blocked'){
      message('Access closed',['Your access is not active. Talk to your teacher.'],[btn('Sign out',signOut,true)]);return;
    }
    if(OPTS.admin&&!prof.is_admin){
      message('Teachers only',['This page is for the teacher.'],[el('a',{class:'g-btn',href:'index.html',style:'text-decoration:none;display:inline-flex;align-items:center'},'Home'),btn('Sign out',signOut,true)]);return;
    }
    if(!OPTS.admin&&upto()<1&&!(!BUS&&(prof.business_upto||0)>0&&(location.pathname.split('/').pop()||'index.html')==='index.html')){
      message('No lessons yet',['Your access is approved, but no lesson has been released to you yet. Talk to your teacher.'],[btn('Check again',route),btn('Sign out',signOut,true)]);return;
    }
    try{sb.from('app_settings').select('value').eq('key','loading_fx').maybeSingle().then(function(r){if(r&&!r.error&&r.data&&r.data.value){try{localStorage.setItem('bl-fxcfg',JSON.stringify(r.data.value));}catch(e){}if(window.BLLoad)BLLoad.cfg=r.data.value;}},function(){});}catch(e){}
    BLSkin.sync(prof);sunSave();
    return loadGates().then(function(){ldProg(.68);return loadContent(OPTS.kinds);}).then(function(){ldProg(.82);
      return OPTS.attempts?(Array.isArray(OPTS.attempts)?Promise.all(OPTS.attempts.map(fetchAttempts)).then(function(x){return [].concat.apply([],x);}):fetchAttempts(OPTS.attempts)):[];
    }).then(function(att){
      ldProg(.94);try{bdAtt=(att||[]).some(function(a){return new Date(a.at).toDateString()===new Date().toDateString();});}catch(e){}
      function fin(){ldEnd(fin2);}
      function fin2(){
        try{gameCover();}catch(e){}hideOverlay();try{window.dispatchEvent(new CustomEvent('bl:ld-done'));}catch(e){}applyServerPrefs();if(OFF)offBanner(true);else flushQ();if(!OPTS.bare){addBar();loadProfile(paintAvatars);try{thanksPay();}catch(e){}try{birthdayParty();}catch(e){}try{profilePrompts();}catch(e){}}
        /* the streak counts finished activities only (see saveAttempt) */
        var cx={user:user,profile:prof,attempts:att,upto:upto()};CB(cx);try{window.BL_CTX=cx;window.dispatchEvent(new CustomEvent('bl:ctx'));}catch(e){}try{if(window.BLPre)BLPre.later(6000);}catch(e){}
        setTimeout(function(){a11yPass();if(!(OPTS.admin||OPTS.bare||OFF||prof.is_admin)&&document.getElementById('today'))tourMaybe();if(!(OPTS.admin||OPTS.bare||OFF||prof.is_admin))gameTourMaybe();pushNudge();loadHelp(function(){window.BLHelp.whatsNew(helpCtx());},function(){});},600);
      }
      fin();
    });
}
function route(){
  if(navigator.onLine===false){var c0=cachedAcct();if(c0){user=c0.user;prof=c0.prof;OFF=true;Promise.resolve().then(enter).catch(function(e){message('Could not load',[niceError(e)],[btn('Try again',route)]);});return;}}
  sb.auth.getSession().then(function(r){
    ldProg(.35);var s=r.data&&r.data.session;
    if(!s){showLogin('in');return;}
    user=s.user;
    return sb.from('profiles').select('*').eq('id',user.id).maybeSingle().then(function(pr){
      if(pr.error&&isNet(pr.error)){var c1=cachedAcct();if(c1&&c1.user.id===user.id){prof=c1.prof;OFF=true;return enter();}}
      if(pr.error||!pr.data){
        message('Account not ready',['We could not read your account. Try again in a moment.'],[btn('Try again',route),btn('Sign out',signOut,true)]);return;
      }
      /* um so login: o aluno e levado ao site do curso dele (ingles na raiz, espanhol em /espanol/); o professor (admin) entra nos dois */
      if(!pr.data.is_admin&&pr.data.course&&(pr.data.course==='es')!==(COURSE.id==='es')){
        try{var ES1=COURSE.id==='es',u1=new URL(location.href);u1.pathname=ES1?u1.pathname.replace(/\/espanol\//,'/'):u1.pathname.replace(/\/([^\/]*)$/,'/espanol/$1');location.replace(u1.toString());return;}catch(e){}
      }
      prof=pr.data;cacheAcct();ldProg(.55);
      return enter();
    });
  }).catch(function(e){
    if(isNet(e)){var c2=cachedAcct();if(c2){user=c2.user;prof=c2.prof;OFF=true;return Promise.resolve().then(enter).catch(function(e2){message('Could not load',[niceError(e2)],[btn('Try again',route)]);});}}
    message('Could not load',[niceError(e)],[btn('Try again',route),btn('Sign out',signOut,true)]);
  });
}

function loadLib(i,cb){
  if(window.supabase&&window.supabase.createClient)return cb(null);
  if(i>=LIB.length)return cb(new Error('lib'));
  var s=document.createElement('script');s.src=LIB[i];
  s.onload=function(){loadLib(i+1,cb);};
  s.onerror=function(){loadLib(i+1,cb);};
  document.head.append(s);
}

function start(opts,cb){
  OPTS=opts||OPTS;CB=cb;
  injectCss();
  loadingView();
  loadLib(0,function(err){
    ldProg(.2);
    if(err){message('No connection',['Could not load the sign-in system. Check your internet and reload the page.'],[btn('Reload',function(){location.reload();})]);return;}
    sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false},db:{schema:CFG.schema||'public'}});
    window.Gate.sb=sb;
    if(!handleRecovery())route();
  });
}

function skel(box,n,h){if(!box)return;box.setAttribute('aria-busy','true');for(var i=0;i<(n||3);i++){var d=document.createElement('span');d.className='bl-sk';d.style.height=(h||52)+'px';d.style.marginBottom='10px';box.append(d);}}
function unskel(box){if(!box)return;box.removeAttribute('aria-busy');Array.prototype.slice.call(box.querySelectorAll(':scope>.bl-sk')).forEach(function(n){n.remove();});}
var _ONCE={};function once(k,fn,ttl){var n=Date.now(),e=_ONCE[k];if(e&&n-e.t<(ttl||15000))return e.p;var p=Promise.resolve().then(fn);_ONCE[k]={t:n,p:p};return p;}
window.Gate={once:once,audioAdmin:audioAdmin,readingAudio:readingAudio,gates:function(){return GATES;},rawUpto:function(){return prof.lessons_upto||0;},birthdayField:birthdayField,bdOk:bdOk,birthdayToday:birthdayToday,birthdayDue:birthdayDue,birthdayDone:birthdayDone,birthdayGift:function(cb){birthdayParty(cb);},birthdayTune:birthdayTune,nightAt:nightNow,askCity:askCity,settingsBlock:settingsBlock,gameSwitch:gameSwitch,gameConfirm:gameConfirm,gameOn:gameIsOn,pushRow:pushRow,help:function(){showHelp();},skel:skel,unskel:unskel,profile:function(){return prof;},start:start,signOut:signOut,setSize:setSize,setTheme:function(t){setTheme(t);},theme:function(){return theme;},shownTheme:shownTheme,setAvatar:setAvatar,loadProfile:loadProfile,sizeIdx:function(){return fsIdx;},sizeMax:function(){return SIZES.length-1;},saveAttempt:saveAttempt,logErrors:logErrors,audioUrl:audioUrl,el:el,
  get profile(){return prof;},bizUpto:function(){return bizUpto();},mainUpto:function(){return mainUpto();},get user(){return user;},sb:null};
})();


/* BL_V307_AUDIO_UPGRADER: Unified Britland Audio Player for all Normal Mode screens */
(function(){
  var SPEEDS=[1,1.25,0.75,0.9];
  var PLAY_SVG='<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE_SVG='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  function fmt(s){if(!isFinite(s)||s<0)return '0:00';var n=Math.floor(s);return Math.floor(n/60)+':'+('0'+(n%60)).slice(-2);}
  function inGameMode(){try{return document.documentElement.classList.contains('bl-exam')||(document.body&&(document.body.classList.contains('bl-mg')||document.body.classList.contains('bl-gm')));}catch(e){return false;}}
  function upgrade(aud){
    if(!aud||aud.dataset.blAp==='1'||inGameMode())return;
    aud.dataset.blAp='1';
    aud.style.display='none';
    var wrap=document.createElement('div');wrap.className='bl-ap';
    var pBtn=document.createElement('button');pBtn.type='button';pBtn.className='bl-ap-play';pBtn.setAttribute('aria-label','Play / Pause');pBtn.innerHTML=PLAY_SVG;
    var rw=document.createElement('button');rw.type='button';rw.className='bl-ap-rw';rw.textContent='-5s';rw.setAttribute('aria-label','Back 5 seconds');
    var mid=document.createElement('div');mid.className='bl-ap-mid';
    var hit=document.createElement('div');hit.className='bl-ap-hit';
    var bg=document.createElement('div');bg.className='bl-ap-bg';
    var fill=document.createElement('div');fill.className='bl-ap-fill';
    bg.appendChild(fill);hit.appendChild(bg);
    var tm=document.createElement('div');tm.className='bl-ap-tm';
    var tCur=document.createElement('span');tCur.textContent='0:00';
    var tTot=document.createElement('span');tTot.textContent=fmt(aud.duration);
    tm.appendChild(tCur);tm.appendChild(tTot);
    mid.appendChild(hit);mid.appendChild(tm);
    var spdIdx=0,spd=document.createElement('button');spd.type='button';spd.className='bl-ap-spd';spd.textContent='1.0×';spd.setAttribute('aria-label','Playback speed');
    wrap.appendChild(pBtn);wrap.appendChild(rw);wrap.appendChild(mid);wrap.appendChild(spd);
    aud.parentNode.insertBefore(wrap,aud);
    var sibSpd=aud.parentNode.querySelector('.spd');
    if(sibSpd)sibSpd.classList.add('bl-spd-hidden');

    function sync(){
      var dur=aud.duration||0,cur=aud.currentTime||0;
      tCur.textContent=fmt(cur);
      if(dur>0){tTot.textContent=fmt(dur);fill.style.width=Math.min(100,(cur/dur)*100).toFixed(2)+'%';}
      var on=!aud.paused&&!aud.ended;
      pBtn.classList.toggle('on',on);
      pBtn.innerHTML=on?PAUSE_SVG:PLAY_SVG;
    }
    pBtn.addEventListener('click',function(){
      if(aud.paused){
        document.querySelectorAll('audio').forEach(function(o){if(o!==aud&&!o.paused){try{o.pause();}catch(e){}}});
        try{aud.play();}catch(e){}
      }else{try{aud.pause();}catch(e){}}
    });
    rw.addEventListener('click',function(){try{aud.currentTime=Math.max(0,(aud.currentTime||0)-5);}catch(e){}sync();});
    spd.addEventListener('click',function(){
      spdIdx=(spdIdx+1)%SPEEDS.length;
      var r=SPEEDS[spdIdx];
      try{aud.playbackRate=r;}catch(e){}
      spd.textContent=r.toFixed(r===0.75||r===1.25?2:1)+'×';
    });
    function seek(ev){
      var rect=hit.getBoundingClientRect();
      var x=(ev.touches?ev.touches[0].clientX:ev.clientX)-rect.left;
      var ratio=Math.max(0,Math.min(1,x/rect.width));
      if(aud.duration)aud.currentTime=ratio*aud.duration;
      sync();
    }
    hit.addEventListener('click',seek);
    ['play','pause','ended','timeupdate','loadedmetadata','durationchange'].forEach(function(ev){aud.addEventListener(ev,sync);});
    sync();
  }
  function scan(){
    if(inGameMode())return;
    document.querySelectorAll('audio[controls]').forEach(upgrade);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
  try{
    var mo=new MutationObserver(function(){scan();});
    if(document.body)mo.observe(document.body,{childList:true,subtree:true});
    else document.addEventListener('DOMContentLoaded',function(){if(document.body)mo.observe(document.body,{childList:true,subtree:true});});
  }catch(e){}
})();
