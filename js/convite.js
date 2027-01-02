/* Convite para indicar um amigo (programa Ambassador). Dois lugares, regra unica no servidor (rpc invite_offer: 1 vez a cada 30 dias; "Agora nao" esconde 60 dias):
   1) Convite.aula(box,oferta,fecha): dentro do "Obrigado" da avaliacao da aula, com nota 4 ou 5 (js/classday.js);
   2) Convite.stage(): bilhete ao terminar um Stage (js/covers.js). O pedido fica guardado no aparelho e espera a tela ficar livre, tambem na pagina seguinte. */
(function(){
'use strict';
var W=window,D=document,ES=((W.BL_COURSE||{}).id==='es'),KEY='bl-inv-stg',open=null,tm=null,calm=0,opener=null;
var T={k:['Invitation','Convite','Invitación'],h:['For a friend of yours','Para um amigo seu','Para un amigo tuyo'],
 d:['{0}% off the first monthly fee','{0}% de desconto na primeira mensalidade','{0} % de descuento en la primera mensualidad'],
 y:['You get {0}','Você ganha {0}','Tú ganas {0}'],w:['when they pay the 2nd monthly fee','quando ele pagar a 2ª mensalidade','cuando pague la 2.ª mensualidad'],
 call:['Invite a friend to study too','Chame um amigo para estudar também','Invita a un amigo a estudiar también'],
 he:['They get','Ele ganha','Él gana'],you:['You get','Você ganha','Tú ganas'],he2:['on the 1st fee','na 1ª mensalidade','en la 1.ª mensualidad'],you2:['when they pay the 2nd','quando ele pagar a 2ª','cuando pague la 2.ª'],
 go:['Send invitation','Enviar convite','Enviar invitación'],no:['Not now','Agora não','Ahora no'],
 msg:['There is a gift from Britland Academy for you: {0}% off the first monthly fee. Open your invitation: ','Tem um presente da Britland Academy para você: {0}% de desconto na 1ª mensalidade. Abra o convite: ','Hay un regalo de Britland Academy para ti: {0} % de descuento en la 1.ª mensualidad. Abre la invitación: ']};
var FL=null; /* idioma da avaliacao, para nao misturar */
function L(){if(FL!=null)return FL;var l=W.I18N&&W.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:ES?2:0;}
function t(k,v){return T[k][L()].replace('{0}',v==null?'':v);}
function h(n,c,x){var e=D.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function B(){return W.BL_BASE||(ES?'../':'');}
function sb(){return W.Gate&&Gate.sb;}
function rpc(a,c){c=c||sb();return c?Promise.resolve(c.rpc('invite_offer',{p_act:a})).then(function(r){return r&&!r.error?r.data:null;},function(){return null;}):Promise.resolve(null);}
function money(o){var s={BRL:'R$ ',EUR:'€ ',GBP:'£ ',USD:'US$ '}[o.cur]||o.cur+' ';return s+(Math.round(o.credit*100)/100).toLocaleString(L()?(L()===1?'pt-BR':'es-ES'):'en-GB',{maximumFractionDigits:2});}
function url(o){return 'https://wa.me/?text='+encodeURIComponent(t('msg',o.disc)+'https://www.britlandacademy.co.uk/?ref='+encodeURIComponent(o.code));}
var IC='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;flex:none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>';
function css(){if(D.getElementById('inv-css'))return;var s=h('style');s.id='inv-css';var K=ES?'#5b161b':'#0b1733';s.textContent=
'.inv{position:fixed;inset:0;z-index:99970;display:flex;align-items:safe center;justify-content:center;overflow:auto;padding:16px;background:rgba(5,10,25,.72);color:#17202f;font-size:18px;line-height:1.35;color-scheme:light;text-align:left}.inv *{box-sizing:border-box}.inv p,.inv h2{margin:0;color:#17202f}'+
'.inv-t{width:min(380px,100%);filter:drop-shadow(0 16px 26px rgba(0,0,0,.5));animation:invin .45s cubic-bezier(.2,.9,.3,1.1) both}.inv-a{background:#fdf6e0;border-radius:18px 18px 0 0;padding:18px 20px 16px}'+
'.inv-k{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 12px;font-weight:700;font-size:16px;letter-spacing:.05em;text-transform:uppercase;color:#6f5209}.inv-m{display:flex;align-items:center;gap:10px;margin-top:12px}.inv-m>div:first-child{flex:1;min-width:0}'+
'.inv h2{font:700 clamp(27px,8vw,33px)/1.12 BLSerif,Georgia,serif;color:'+K+'}.inv-m p{margin-top:8px}.inv-s{flex:none;width:clamp(82px,24vw,96px);aspect-ratio:1;border:4px double #b03a32;color:#b03a32;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:25px;transform:rotate(-12deg);animation:invst .35s .55s ease-in both}'+
'.inv-c{height:26px;position:relative;margin:-1px 0;background:radial-gradient(circle at 0 50%,transparent 12px,#fdf6e0 12.5px) left/51% 100% no-repeat,radial-gradient(circle at 100% 50%,transparent 12px,#fdf6e0 12.5px) right/51% 100% no-repeat}.inv-c:after{content:"";position:absolute;left:22px;right:22px;top:12px;border-top:3px dashed #cdb676}'+
'.inv-b{background:#fdf6e0;border-radius:0 0 18px 18px;padding:8px 20px 12px}.inv-i{display:flex;align-items:center;gap:14px}.inv-i img{height:96px;width:auto;flex:none}.inv-i b{display:block;font-size:21px;line-height:1.25;margin-bottom:3px}'+
'.inv a,.inv button{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:52px;padding:0 18px;border-radius:99px;border:2px solid transparent;background:none;color:'+K+'!important;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.inv a{background:'+K+';color:#fff!important;margin-top:14px}.inv button{margin-top:4px}.inv :focus-visible,.inv-w :focus-visible{outline:3px solid #1f6fd6;outline-offset:2px}'+
'.inv-w{border-top:1px solid rgba(255,255,255,.2);margin-top:14px;padding-top:14px;text-align:center}.inv-w>b{display:block;font-size:1.2rem;line-height:1.3}.inv-g{display:flex;gap:10px;margin:12px 0 0}.inv-g>div{flex:1;min-width:0;border:2px solid rgba(255,255,255,.2);border-radius:16px;padding:10px 6px;background:rgba(255,255,255,.06);font-size:.95rem;line-height:1.3}.inv-g strong{display:block;font:700 1.55rem/1.3 BLSerif,Georgia,serif;color:#f0c75a}'+
'.cdr a.btn.inv-go{gap:10px;text-decoration:none;color:#12234a!important}.inv-no{display:block;width:100%;min-height:48px;margin-top:4px;border:0;background:none;color:inherit;font:inherit;font-weight:700;font-size:1rem;cursor:pointer}'+
'@keyframes invin{from{transform:translateY(60px);opacity:0}}@keyframes invst{from{transform:rotate(-12deg) scale(2.2);opacity:0}}.inv.static *,html.fx-off .inv *{animation:none!important}@media(prefers-reduced-motion:reduce){.inv *{animation:none!important}}';D.head.append(s);}
function botao(o,c,depois){var a=h('a',c);a.href=url(o);a.target='_blank';a.rel='noopener';a.innerHTML=IC;a.append(h('span','',t('go')));a.addEventListener('click',function(){rpc('sent');setTimeout(depois,300);});return a;}
/* 1) depois da avaliacao da aula */
function aula(box,o,fecha,lg){css();FL=lg;var w=h('div','inv-w'),g=h('div','inv-g');
 [['he',o.disc+'%','he2'],['you',money(o),'you2']].forEach(function(x){var d=h('div');d.append(h('span','',t(x[0])),h('strong','',x[1]),h('span','',t(x[2])));g.append(d);});
 w.append(h('b','',t('call')),g);var n=h('button','inv-no',t('no'));n.type='button';n.addEventListener('click',function(){rpc('no');fecha();});
 box.append(w,botao(o,'btn inv-go',fecha),n);FL=null;if(!o._v){o._v=1;rpc('shown');}}
/* 2) bilhete ao terminar um Stage */
function livre(){if(D.hidden||D.getElementById('bl-duo')||D.documentElement.classList.contains('bl-boot'))return false;
 if([].some.call(D.querySelectorAll('[role=dialog],[role=alertdialog],.mdb,.ln,.lmd,.tr,#bl-tour,.bld-ov,.bln,.blw,body>div>canvas'),function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight;}))return false;
 var a=D.activeElement;return !(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}
function pend(v){try{if(v===undefined){var x=+localStorage.getItem(KEY);return x&&Date.now()-x<3*864e5;}if(v)localStorage.setItem(KEY,String(Date.now()));else localStorage.removeItem(KEY);}catch(e){}}
function espera(){clearTimeout(tm);if(open||!pend())return;tm=setTimeout(function(){calm=sb()&&livre()?calm+1:0;if(calm<2)return espera();calm=0;rpc('get').then(function(o){if(!o)return;if(!o.ok)return pend(0);if(livre())mostra(o);else espera();});},1200);}
function fecha(){if(!open)return;open.remove();open=null;D.removeEventListener('keydown',tecla,true);try{if(opener&&opener.focus)opener.focus();}catch(e){}try{if(W.BLFX)BLFX.snd('close');}catch(e){}}
function tecla(e){if(!open)return;if(e.key==='Escape'){e.stopPropagation();fecha();}else if(e.key==='Tab'){var f=open.querySelectorAll('a,button'),a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus();}}}
function mostra(o){if(open)return;pend(0);css();var st=false;try{st=D.documentElement.classList.contains('gx-lite')||(W.BLLow&&W.BLLow());}catch(e){}
 open=h('div','inv'+(st?' static':''));open.setAttribute('role','dialog');open.setAttribute('aria-modal','true');open.setAttribute('aria-label',t('k')+': '+t('h'));open.setAttribute('data-noi18n','1');
 var tk=h('div','inv-t'),a=h('div','inv-a'),k=h('div','inv-k'),m=h('div','inv-m'),x=h('div'),b=h('div','inv-b'),i=h('div','inv-i'),g=h('img'),y=h('div'),n=h('button','',t('no'));
 k.append(h('span','',t('k')),h('span','','Britland Academy'));x.append(h('h2','',t('h')),h('p','',t('d',o.disc)));m.append(x,h('div','inv-s',o.disc+'%'));a.append(k,m);
 g.src=B()+'img/leo/c-thumb'+(ES?'-es':'')+'.webp';g.alt='';y.append(h('b','',t('y',money(o))),h('p','',t('w')));i.append(g,y);n.type='button';n.addEventListener('click',function(){rpc('no');fecha();});
 var go=botao(o,'',fecha);b.append(i,go,n);tk.append(a,h('div','inv-c'),b);open.append(tk);opener=D.activeElement;D.body.append(open);D.addEventListener('keydown',tecla,true);go.focus({preventScroll:true});rpc('shown');try{if(W.BLFX)BLFX.snd('open');}catch(e){}}
W.Convite={get:function(c){return rpc('get',c).then(function(o){return o&&o.ok?o:null;});},aula:aula,stage:function(){pend(1);espera();},volta:espera};
})();
