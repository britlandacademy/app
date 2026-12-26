/* Bilhete de sotaque: tela que aparece quando o aluno libera um sotaque do Modo Jogo (regras em js/gate.js, BLAccent; chamada em js/medals.js).
   Bilhete.add(['nz'],convite,uid) guarda no aparelho e mostra quando nao houver exercicio nem outra janela aberta. Um bilhete guardado e nao visto volta na proxima pagina.
   convite=true (so no primeiro sotaque do aluno) mostra "Proxima parada: Instagram". Seguir e so um convite: nada depende disso. */
(function(){
'use strict';
var W=window,D=document,ES=((W.BL_COURSE||{}).id==='es'),open=null,tm=null,calm=0,uid='',opener=null;
var P={nz:['New Zealand','Nova Zelândia','Nueva Zelanda'],au:['Australia','Austrália','Australia'],ie:['Ireland','Irlanda','Irlanda'],ca:['Canada','Canadá','Canadá'],in:['India','Índia','India'],mx:['Mexico','México','México'],ar:['Argentina','Argentina','Argentina'],co:['Colombia','Colômbia','Colombia']};
var T={k:['Accent ticket','Bilhete de sotaque','Billete de acento'],st:['Unlocked','Liberado','Liberado'],n:['new accents','sotaques novos','acentos nuevos'],use:['Use now','Usar agora','Usar ahora'],on:['In use','Em uso','En uso'],hear:['Listen','Ouvir','Escuchar'],
 it:['Next stop: Instagram','Próxima parada: Instagram','Próxima parada: Instagram'],ib:['See the school’s tips at @britlandacademy.','Veja as dicas da escola em @britlandacademy.','Mira los consejos de la escuela en @britlandacademy.'],fo:['Follow the school','Seguir a escola','Seguir a la escuela'],no:['Not now','Agora não','Ahora no'],cl:['Close','Fechar','Cerrar']};
function L(){var l=W.I18N&&W.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:ES?2:0;}
function B(){return W.BL_BASE||(ES?'../':'');}
function K(){return 'bl-bilhete-'+(ES?'es-':'en-')+uid;}
function get(){try{return JSON.parse(localStorage.getItem(K())||'null');}catch(e){return null;}}
function put(v){try{if(v)localStorage.setItem(K(),JSON.stringify(v));else localStorage.removeItem(K());}catch(e){}}
function h(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var IC={snd:'<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.01"/>'};
function ico(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';}
function lite(){var c=D.documentElement.classList;try{return c.contains('fx-off')||c.contains('gx-lite')||(W.BLLow&&W.BLLow())||matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}}
function css(){if(D.getElementById('blt-css'))return;var s=h('style');s.id='blt-css';s.textContent=
'.blt{--k:'+(ES?'#5b161b':'#0b1733')+';position:fixed;inset:0;z-index:99970;display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:16px;background:rgba(5,10,25,.72);color:#17202f;font-size:18px;line-height:1.35;color-scheme:light;text-align:left}.blt *{box-sizing:border-box}.blt p,.blt h2{margin:0}'+
'.blt-t{width:min(380px,100%);filter:drop-shadow(0 16px 26px rgba(0,0,0,.5));animation:bltin .45s cubic-bezier(.2,.9,.3,1.1) both}.blt-a{background:#fdf6e0;border-radius:18px 18px 0 0;padding:18px 20px 20px}'+
'.blt-k{display:flex;justify-content:space-between;align-items:center;min-height:36px;font-weight:700;font-size:16px;letter-spacing:.06em;text-transform:uppercase;color:#6f5209}.blt img.fl{display:block;border-radius:5px;box-shadow:0 0 0 1px rgba(0,0,0,.15),0 3px 9px rgba(0,0,0,.28)}'+
'.blt-m{display:flex;align-items:center;gap:10px;min-height:104px;margin-top:8px}.blt-m>div:first-child{flex:1;min-width:0}.blt h2{font:700 clamp(27px,8.4vw,34px)/1.12 BLSerif,Georgia,serif;color:var(--k);overflow-wrap:anywhere}.blt-m p{margin-top:5px}'+
'.blt-s{flex:none;width:clamp(86px,25vw,98px);height:clamp(86px,25vw,98px);border:4px double #b03a32;color:#b03a32;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;letter-spacing:0;text-transform:uppercase;transform:rotate(-14deg);animation:bltst .35s .55s ease-in both}'+
'.blt-r{display:flex;gap:10px;margin-top:14px}.blt button,.blt a{display:flex;align-items:center;justify-content:center;gap:9px;min-height:52px;padding:0 18px;border-radius:99px;border:2px solid var(--k);background:transparent;color:var(--k)!important;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.blt .p{flex:1;border-color:#c9a13b;background:#c9a13b;color:#1a1405!important}.blt .p:disabled{opacity:1;background:#efe0b0;cursor:default}.blt .q{flex:none;width:62px;padding:0}.blt .q.play{background:var(--k);color:#fff!important}.blt .w{width:100%;margin-top:14px}.blt .x{width:100%;border-color:transparent;color:#4a4a4a!important;margin-top:4px}.blt :focus-visible{outline:3px solid #1f6fd6;outline-offset:2px}'+
'.blt svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}'+
'.blt-l{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #e2d3a4}.blt-l b{flex:1;min-width:0;font-size:19px}.blt-l button{min-height:46px;padding:0 14px}.blt-l .p{flex:none}.blt-l .q{width:46px}'+
'.blt-c{height:26px;position:relative;margin:-1px 0;background:radial-gradient(circle at 0 50%,transparent 12px,#fdf6e0 12.5px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 12px,#fdf6e0 12.5px) right/51% 100% no-repeat}.blt-c:after{content:"";position:absolute;left:22px;right:22px;top:12px;border-top:3px dashed #cdb676}'+
'.blt-b{background:#fdf6e0;border-radius:0 0 18px 18px;padding:8px 20px 12px}.blt-i{display:flex;align-items:center;gap:14px}.blt-i img{height:96px;width:auto;flex:none}.blt-i b{display:block;font-size:20px;line-height:1.25;margin-bottom:3px}'+
'@media(max-width:359px){.blt-i{gap:9px}.blt-i img{height:78px}.blt-a,.blt-b{padding-left:16px;padding-right:16px}}'+
'@keyframes bltin{from{transform:translateY(60px);opacity:0}}@keyframes bltst{from{transform:rotate(-14deg) scale(2.2);opacity:0}}.blt.static *{animation:none!important}';D.head.append(s);}
function flag(v,w){var i=h('img','fl');i.src=B()+'img/flags/'+v+'.svg';i.alt='';i.width=w;i.height=Math.round(w*.75);return i;}
function livre(){ /* nada aberto por cima da pagina */
  if(D.hidden||D.getElementById('bl-duo'))return false;
  if([].some.call(D.querySelectorAll('[role=dialog],[role=alertdialog],.mdb,.ln,.lmd,.tr,#bl-tour,.bld-ov,.bln,.blw,body>div>canvas'),function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight;}))return false;
  var a=D.activeElement;return !(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}
function espera(){clearTimeout(tm);if(open||!get())return;tm=setTimeout(function(){calm=livre()?calm+1:0;if(calm>=2){calm=0;mostra();}else espera();},1200);}
function fecha(){if(!open)return;open.remove();open=null;D.removeEventListener('keydown',tecla,true);try{if(opener&&opener.focus)opener.focus();}catch(e){}try{if(W.BLFX)BLFX.snd('close');}catch(e){}}
function tecla(e){if(!open)return;if(e.key==='Escape'){e.stopPropagation();fecha();}else if(e.key==='Tab'){var f=open.querySelectorAll('button:not(:disabled),a'),a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus();}}}
function botoes(v,box){
  var l=L(),u=h('button','p'),s=h('button','q');u.type=s.type='button';s.innerHTML=ico('snd');
  function pinta(){var on=W.BLAccent.get()===v;u.disabled=on;u.innerHTML=on?ico('ok'):'';u.append(h('span','',T[on?'on':'use'][l]));}
  u.setAttribute('aria-label',T.use[l]+': '+P[v][l]);s.setAttribute('aria-label',T.hear[l]+': '+P[v][l]);
  u.addEventListener('click',function(){W.BLAccent.set(v);u.removeAttribute('aria-label');});W.addEventListener('bl-accent',function f(){if(!u.isConnected)return W.removeEventListener('bl-accent',f);pinta();});
  s.addEventListener('click',function(){W.BLAccent.sample(v,s);});pinta();box.append(u,s);return u;}
function mostra(){
  var d=get();if(!d||!W.BLAccent)return;var V=(d.v||[]).filter(function(v){return P[v];}),l=L();put(null);if(!V.length)return;css();
  open=h('div','blt'+(lite()?' static':''));open.setAttribute('role','dialog');open.setAttribute('aria-modal','true');open.setAttribute('data-noi18n','1');
  var t=h('div','blt-t'),a=h('div','blt-a'),k=h('div','blt-k'),b=h('div','blt-b'),m=h('div','blt-m'),x=h('div'),um=V.length===1,h2=h('h2','',um?P[V[0]][l]:V.length+' '+T.n[l]);
  open.setAttribute('aria-label',T.k[l]+': '+h2.textContent);k.append(h('span','',T.k[l]));if(um)k.append(flag(V[0],46));x.append(h2);if(um){var y0=((d.w||{})[V[0]]||[])[l];if(y0)x.append(h('p','',y0));}
  m.append(x,h('div','blt-s',T.st[l]));a.append(k,m);
  if(um){var r=h('div','blt-r');botoes(V[0],r);a.append(r);}else V.forEach(function(v){var r=h('div','blt-l');r.append(flag(v,34),h('b','',P[v][l]));botoes(v,r);a.append(r);});
  if(d.i){var i=h('div','blt-i'),g=h('img'),y=h('div'),f=h('a','w');g.src=B()+'img/leo/'+(ES?'c-thumb-es':'c-joy')+'.webp';g.alt='';y.append(h('b','',T.it[l]),h('p','',T.ib[l]));i.append(g,y);f.href='https://www.instagram.com/britlandacademy/';f.target='_blank';f.rel='noopener';f.innerHTML=ico('ig');f.append(h('span','',T.fo[l]));f.addEventListener('click',function(){setTimeout(fecha,300);});b.append(i,f);}
  var c=h('button','x',T[d.i?'no':'cl'][l]);c.type='button';c.addEventListener('click',fecha);b.append(c);
  t.append(a,h('div','blt-c'),b);open.append(t);opener=D.activeElement;D.body.append(open);D.addEventListener('keydown',tecla,true);
  var p=open.querySelector('button:not(:disabled)');if(p)p.focus({preventScroll:true});
  try{if(localStorage.getItem('bl-medal-snd')!=='0'&&W.BLSfx)BLSfx.play('harpa',{v:.5});}catch(e){}
}
W.Bilhete={add:function(v,i,u){uid=u||uid;var d=get()||{v:[],i:false};d.w=d.w||{};v.forEach(function(x){if(d.v.indexOf(x)<0)d.v.push(x);d.w[x]=[0,1,2].map(function(l){return W.BLAccent.why(x,l);});});d.i=d.i||!!i;put(d);espera();},volta:function(u){uid=u;espera();},_agora:mostra};
})();
