/* Britland Academy: "Leo meets the student". Leo asks, one question per screen, only for what is missing in the student record
   (name, city, goal, WhatsApp, make-up times, classmates, social media, photo), saves each answer at once (rpc set_my_intro) and
   then opens the real record (account.html#leo) and shows its back. Leo's sentences are always in Portuguese; buttons and fields
   follow the chosen language. The face check runs on the device (js/vendor/face-api.js, MIT, loaded only at the photo step). */
(function(){
'use strict';
var W=window,D=document,R=D.documentElement,B=W.BL_BASE||'',V='?v='+(W.BL_VERSION||'1'),IMG=B+'img/leo/';
function lg(){var l=(W.I18N&&W.I18N.lang)||'';if(!l)try{l=localStorage.getItem('callan-lang-ui');}catch(e){}return l==='pt'?1:l==='es'?2:0;}
function t(a){return a[lg()];}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});}
function still(){return R.classList.contains('low')||R.classList.contains('gx-lite')||R.classList.contains('fx-off')||!!(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}
var IC={cam:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 gal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3.5-4 4.5 5"/></svg>',
 x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
var CSS='.lm{--bg:#0f1c38;--cd:#182a52;--ink:#f3f4f6;--mu:#bcc6da;--ln:#2c4274;--gd:#C59B38;position:fixed;inset:0;z-index:99960;background:rgba(8,16,36,.82);display:flex;align-items:center;justify-content:center;font-family:FreeSet,Arial,sans-serif}'
+':root[data-theme="light"] .lm,:root[data-theme="light"] .lmd{--bg:#FBF6EA;--cd:#fff;--ink:#14223B;--mu:#3c4658;--ln:#E8DFCE}'
+'.lm *,.lmd *{box-sizing:border-box}.lm-p{position:relative;width:100%;max-width:460px;height:100%;max-height:820px;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;gap:10px;overflow:auto;padding:calc(10px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));animation:lm-in .3s ease-out}'
+'@media(min-width:520px) and (min-height:640px){.lm-p{border-radius:26px;height:calc(100% - 32px);box-shadow:0 24px 70px rgba(0,0,0,.45)}}@keyframes lm-in{from{opacity:0;transform:translateY(24px)}}'
+'.lm svg,.lmd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round;flex:none}'
+'.lm-x{align-self:flex-end;flex:none;width:44px;height:44px;padding:0!important;border-radius:50%!important;border:1px solid var(--ln)!important;background:var(--cd)!important;color:var(--ink)!important;display:grid;place-items:center;cursor:pointer}'
+'.lm-b{position:relative;flex:none;background:var(--cd);border:1px solid var(--ln);border-radius:22px;padding:16px 18px;font:700 1.34rem/1.32 BLSerif,Georgia,serif;box-shadow:0 4px 18px rgba(0,0,0,.08)}.lm-b small{display:block;font:400 1.06rem/1.4 FreeSet,Arial,sans-serif;color:var(--mu);margin-top:6px}.lm-b i{font-style:normal;opacity:0}'
+'.lm-p .lm-b:before{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-7px;width:14px;height:14px;background:var(--cd);border:solid var(--ln);border-width:0 1px 1px 0;transform:rotate(45deg)}'
+'.lm-a{flex:1 0 104px;display:flex;align-items:flex-end;justify-content:center;overflow:visible}.lm-l{transform-origin:50% 100%;animation:lm-br 3s ease-in-out infinite;display:flex;align-items:flex-end;justify-content:center}.lm-l img{display:block;max-width:none;transform-origin:50% 100%}'
+'.lm-c{flex:none;display:flex;flex-direction:column;gap:9px}.lm-c .lm-g,.lmd .lm-g,.lm-c .lm-o{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:48px;margin:0;padding:8px 18px!important;border-radius:999px!important;border:1.5px solid var(--gd)!important;background:var(--gd)!important;color:#fff!important;font:700 1rem/1.2 FreeSet,Arial,sans-serif!important;cursor:pointer}.lm-c .lm-o{background:transparent!important;color:var(--ink)!important}.lm-c button:disabled{opacity:.45;cursor:default}'
+'.lm-h{display:flex;flex-wrap:wrap;gap:7px}.lm-h button{min-height:44px;margin:0;padding:7px 14px!important;border-radius:999px!important;border:1.5px solid var(--gd)!important;background:var(--cd)!important;color:var(--ink)!important;font:700 1rem/1.2 FreeSet,Arial,sans-serif!important;cursor:pointer}.lm-h button[aria-pressed=true]{background:#C59B38!important;color:#fff!important}.lm-h.d{flex-wrap:nowrap;gap:5px}.lm-h.d button{flex:1;min-width:0;padding:7px 0!important}'
+'.lm-i{width:100%;min-height:48px;margin:0;border-radius:999px!important;border:1.5px solid var(--gd)!important;background:var(--cd)!important;color:var(--ink)!important;padding:0 18px!important;font:400 16px/1.2 FreeSet,Arial,sans-serif}.lm-m{margin:0;text-align:center;font-size:.9rem;line-height:1.35;color:var(--mu)}'
+'.lm-v{width:88px;height:88px;border-radius:50%;object-fit:cover;border:3px solid var(--gd);display:block;margin:0 auto}.lm button:focus-visible,.lmd button:focus-visible,.lm-i:focus-visible{outline:3px solid #6f9be8!important;outline-offset:2px}.lm-on .pc-ov{z-index:99980!important}.lm-on .mdb{visibility:hidden}'
+'.lmd{--bg:#0f1c38;--cd:#182a52;--ink:#f3f4f6;--mu:#bcc6da;--ln:#2c4274;--gd:#C59B38;position:fixed;left:0;right:0;bottom:0;z-index:99960;background:var(--bg);color:var(--ink);border-top:1.5px solid var(--gd);box-shadow:0 -10px 34px rgba(0,0,0,.28);font-family:FreeSet,Arial,sans-serif;padding:12px 14px calc(14px + env(safe-area-inset-bottom));animation:lm-in .35s ease-out}.lmd-i{max-width:680px;margin:0 auto;display:grid;grid-template-columns:112px minmax(0,1fr);gap:10px 12px;align-items:end}.lmd .lm-b{font-size:1.14rem;padding:12px 14px;border-radius:18px;align-self:center}.lmd .lm-b small{font-size:1rem}.lmd .lm-a{height:128px;flex:none}.lmd .lm-g{grid-column:1/-1}'
+'.lm-st{position:fixed;width:74px;z-index:99961;pointer-events:none;animation:lm-st 1.1s ease-in both}@keyframes lm-st{0%{opacity:0;transform:translateY(-130px) rotate(20deg)}25%{opacity:1}55%,68%{opacity:1;transform:rotate(-4deg)}100%{opacity:0;transform:translateY(-90px) rotate(14deg)}}'
+'@keyframes lm-br{50%{transform:scale(1.012,.98)}}.lm-pop{animation:lm-pop .3s ease-out}@keyframes lm-pop{0%{transform:scale(.93,1.06)}55%{transform:scale(1.05,.95)}}.lm-tilt{animation:lm-tl .42s ease-in-out infinite alternate}@keyframes lm-tl{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}.lm-hop{animation:lm-hp .42s ease-in-out infinite}@keyframes lm-hp{50%{transform:translateY(-14px)}}.lm-up{animation:lm-up .46s ease-out both}@keyframes lm-up{50%{transform:translateY(-26px)}100%{transform:translateY(-4px)}}'
+'.lm-walk{animation:lm-wk .9s linear both}@keyframes lm-wk{0%{transform:translateX(-190px) rotate(-3deg)}25%{transform:translate(-140px,-7px) rotate(3deg)}50%{transform:translateX(-92px) rotate(-3deg)}75%{transform:translate(-45px,-7px) rotate(3deg)}}.lm-bye{animation:lm-by 1s ease-in both}@keyframes lm-by{to{transform:translateX(340px)}}'
+'.lm-q *,.lm-q{animation:none!important;transition:none!important}.lm-q .lm-b i{opacity:1}';
function css(){if(D.getElementById('lm-css'))return;var s=D.createElement('style');s.id='lm-css';s.textContent=CSS;D.head.appendChild(s);}

/* ---------- Leo's movements: [drawing, ms, movement]; the last drawing stays, breathing ---------- */
var A={chega:[['c-side',900,'walk'],['c-34',170],['c-front',260,'pop'],['c-wave2',950,'tilt'],['c-front',0]],
 acena:[['c-front',250],['c-wave2',900,'tilt'],['c-front',200],['c-wave',800,'tilt'],['c-front',0,'pop']],
 pula:[['j1-calm',170],['j2-crouch',230],['j3-air',460,'up'],['j4-land',240],['c-thumb',0,'pop']],
 festeja:[['j2-crouch',200],['c-joy',1300,'hop'],['c-thumb',0,'pop']],
 pensa:[['c-34',450],['c-think',1700,'pop'],['c-front',0,'pop']],pensa1:[['c-34',250],['c-think',0,'pop']],
 le:[['c-34',300],['c-book',0,'pop']],espanta:[['c-34',350],['c-wow',0,'pop']],calma:[['c-wow',450],['j1-calm',0,'pop']],
 duvida:[['c-think',700,'pop'],['c-worry',0,'pop']],duvida2:[['c-34',300],['c-worry',1500,'pop'],['c-thumb',0,'pop']],
 coroa:[['j2-crouch',200],['j3-air',460,'up'],['j4-land',200],['c-joy',1300,'hop'],['c-crown',0,'pop']],
 acorda:[['c-sleep',1100],['c-wake',950,'pop'],['c-front',300],['c-wave2',800,'tilt'],['c-front',0]],
 verso:[['c-front',250],['c-side',200],['c-back',900],['c-side',200],['c-front',250],['c-wave2',900,'tilt'],['c-front',0]],
 mostra:[['c-34',300],['c-wave2',1200,'tilt'],['c-front',0,'pop']],sai:[['c-wave2',900,'tilt'],['c-34',160],['c-side',1000,'bye']]};
var tm=[],K=1;
function later(f,ms){tm.push(setTimeout(f,ms));}
function clear(){tm.forEach(clearTimeout);tm=[];}
function draw(box,n,m){var h=/^j\d/.test(n)?174:n==='c-joy'?142:140;box.innerHTML='<img alt="" src="'+IMG+n+'.webp" class="'+(m?'lm-'+m:'')+'" style="'+(n==='c-sleep'?'width:'+Math.round(130*K):'height:'+Math.round(h*K))+'px">';}
function play(box,k){var s=A[k],at=0;if(still()){draw(box,k==='sai'?'c-wave2':s[s.length-1][0]);return;}
 s.forEach(function(x){later(function(){draw(box,x[0],x[2]);},at);at+=x[1];});}
function say(b,txt,wait){var p=txt.split('|');b.innerHTML=esc(p[0])+(p[1]?'<small>'+esc(p[1])+'</small>':'');if(still())return;
 var w=D.createTreeWalker(b,4),ns=[],sp=[];while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(function(n){var f=D.createDocumentFragment();(n.data.match(/\S+\s*/g)||[]).forEach(function(x){var i=D.createElement('i');i.textContent=x;f.appendChild(i);sp.push(i);});n.parentNode.replaceChild(f,n);});
 b.setAttribute('aria-label',txt.replace('|',' '));sp.forEach(function(s,i){later(function(){s.style.opacity=1;},(wait||250)+i*70);});}
function first(n){return String(n||'').trim().split(/\s+/)[0]||'';}

/* ---------- what is missing ---------- */
var COLS='name,city,phone,goal_text,pref_times,instagram,linkedin,makeup_peer,avatar,leo_meet,is_admin,status';
function missing(p){var m=[],lm=p.leo_meet||{};
 if(!/\S\s+\S/.test(String(p.name||'').trim()))m.push('nome');
 if(!p.city)m.push('cidade');if(!p.goal_text)m.push('objetivo');if(!p.phone)m.push('whats');if(!p.pref_times)m.push('horas');
 if(p.makeup_peer===null||p.makeup_peer===undefined)m.push('colega');if(!p.instagram&&!p.linkedin&&!lm.nosocial)m.push('redes');
 if(String(p.avatar||'').indexOf('photo:')!==0)m.push('foto');return m;}
/* resolves with {profile, missing, text} when the strip must show today (first time, then once a week), or null */
function due(sb,uid,now){return sb.from('profiles').select(COLS).eq('id',uid).maybeSingle().then(function(r){
 var p=r&&!r.error&&r.data;if(!p||p.is_admin||p.status!=='approved')return null;var m=missing(p),lm=p.leo_meet||{};if(!m.length)return null;
 if(lm.last&&now-new Date(lm.last)<6.5*864e5)return null;
 return {profile:p,missing:m,n:lm.n||0,text:!lm.last?'Você já me conhece, mas eu ainda não conheço você. Vamos nos apresentar?':back(m,lm.n||1)};},function(){return null;});}
function back(m,n){return m.length===1&&m[0]==='foto'?'Só falta a sua foto! Posso ver quem está aí?':n%2?'Nossa apresentação ficou pela metade. Vamos continuar?':'Ainda faltam algumas coisas para eu te conhecer. Vamos lá?';}

/* ---------- face check, on the device ---------- */
var net=0;
function js(u){return new Promise(function(y,n){var e=D.createElement('script');e.src=u;e.onload=y;e.onerror=n;D.head.appendChild(e);});}
function load(){return net||(net=js(B+'js/vendor/face-api.js'+V).then(function(){return js(B+'js/vendor/face-model.js'+V);}).then(function(){return faceapi.tf.ready();}).then(function(){
 var b=Uint8Array.from(atob(FACE_MODEL.b),function(c){return c.charCodeAt(0);});faceapi.nets.tinyFaceDetector.loadFromWeightMap(faceapi.tf.io.decodeWeights(b.buffer,FACE_MODEL.w));}).catch(function(e){net=0;throw e;}));}
function faces(url){return load().then(function(){var im=new Image();im.src=url;return im.decode().then(function(){
 function pass(pad){var k=640/pad/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,c=D.createElement('canvas');c.width=w*pad;c.height=h*pad;var x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,c.width,c.height);x.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);
  return faceapi.detectAllFaces(c,new faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.5})).then(function(d){return d.map(function(q){return q.box.height/h;}).sort(function(a,b){return b-a;});});}
 return pass(1).then(function(d){return d.length?d:pass(1.6);});});});}

/* ---------- the conversation ---------- */
function open(o){
 /* o: {sb, uid, profile, missing, n, again} */
 css();var sb=o.sb,me=o.profile,left=o.missing.slice(),tries=0,ES=!!o.es,lng=ES?'espanhol':'inglês',prev=D.activeElement,busy=false;
 var ov=D.createElement('div');ov.className='lm'+(still()?' lm-q':'');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Leo');ov.setAttribute('data-noi18n','1');
 ov.innerHTML='<div class="lm-p"><button type="button" class="lm-x" aria-label="'+t(['Close','Fechar','Cerrar'])+'">'+IC.x+'</button><div class="lm-b" aria-live="polite"></div><div class="lm-a"><div class="lm-l"></div></div><div class="lm-c"></div></div>';
 D.body.appendChild(ov);R.classList.add('lm-on');var of=D.body.style.overflow;D.body.style.overflow='hidden';
 var $=function(q){return ov.querySelector(q);},box=$('.lm-l'),bal=$('.lm-b'),ctl=$('.lm-c');
 function rpc(p){return sb.rpc('set_my_intro',{p:p}).then(function(r){if(r.error)throw r.error;});}
 rpc({seen:1}).catch(function(){});
 function close(){clear();D.removeEventListener('keydown',key,true);R.classList.remove('lm-on');D.body.style.overflow=of;if(ov.parentNode)ov.parentNode.removeChild(ov);try{prev&&prev.focus();}catch(e){}}
 function bye(){if($('.lm-x').disabled)return;$('.lm-x').disabled=true;show('Tudo bem, eu guardo o que você já me contou. Até logo!','sai',function(){});setTimeout(close,still()?1600:2600);}
 function key(e){if(D.querySelector('.pc-ov'))return;if(e.key==='Escape'){e.stopPropagation();bye();return;}
  if(e.key!=='Tab')return;var f=[].filter.call(ov.querySelectorAll('button,input'),function(x){return !x.disabled&&x.offsetParent;});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus();}}
 D.addEventListener('keydown',key,true);$('.lm-x').onclick=bye;
 function show(txt,mv,ui){clear();busy=false;ctl.innerHTML='';bal.textContent='';var p=txt.split('|');bal.innerHTML=esc(p[0])+(p[1]?'<small>'+esc(p[1])+'</small>':'');ui(ctl);K=Math.max(.6,Math.min(1.85,($('.lm-a').clientHeight-30)/142));play(box,mv);say(bal,txt,mv==='chega'?1100:250);}
 function btn(c,label,f,cls,ic){var b=D.createElement('button');b.type='button';b.className=cls||'lm-g';b.innerHTML=(ic||'')+'<span>'+esc(label)+'</span>';b.onclick=f;c.appendChild(b);return b;}
 function inp(c,ph,type,ac){var i=D.createElement('input');i.className='lm-i';i.type=type||'text';i.placeholder=ph;i.setAttribute('aria-label',ph);i.maxLength=80;i.autocomplete=ac||'off';i.addEventListener('keydown',function(e){if(e.key==='Enter'){var g=c.querySelector('.lm-g');if(g&&!g.disabled)g.click();}});c.appendChild(i);return i;}
 function note(c,x){var p=D.createElement('p');p.className='lm-m';p.textContent=x;c.appendChild(p);}
 var CONT=['Continue','Continuar','Continuar'],TELL=['Tell Leo','Contar para o Leo','Contárselo a Leo'];
 function react(txt,mv){show(txt,mv||'pula',function(c){btn(c,t(CONT),next).focus({preventScroll:true});});}
 function next(){if(!left.length)return finish();Q[left[0]]();}
 /* saves, then Leo reacts; if it fails the question stays and he says so */
 function save(p,txt,mv){if(busy)return;busy=true;[].forEach.call(ctl.querySelectorAll('button'),function(b){b.disabled=true;});
  rpc(p).then(function(){var k=left.shift();if(k==='nome')me.name=p.name;react(txt,mv);},function(){var q=left[0];show('Não consegui salvar. Confere a sua conexão e tenta de novo.','duvida',function(c){btn(c,t(['Try again','Tentar de novo','Intentar de nuevo']),function(){Q[q]();});});});}
 function need(i,g){g.disabled=true;i.addEventListener('input',function(){g.disabled=i.value.trim().length<2;});}
 var GOALS=[[['Work','Trabalho','Trabajo'],'Adoro gente com planos!|Quero saber da promoção em primeira mão.','festeja'],[['Travel','Viagens','Viajes'],'Já pode separar um lugar na mala para mim!','festeja'],[['Living abroad','Morar fora','Vivir fuera'],'Que coragem! Vou torcer por você em cada aula.','pula'],[['Studies','Estudos','Estudios'],'Então somos dois: eu não largo o meu livro!','le'],[['Personal goal','Realização pessoal','Meta personal'],'Esse é o meu motivo preferido: fazer por você.','pula']];
 var Q={
 nome:function(){show((first(me.name)||'Esse')+' é como os amigos te chamam, certo?|E o seu nome completo, qual é? É ele que vai no certificado.','acena',function(c){var i=inp(c,t(['Full name','Nome completo','Nombre completo']),'text','name'),g=btn(c,t(TELL),function(){save({name:i.value.trim()},'Que nome bonito! Vou caprichar na hora de escrever.');});g.disabled=true;i.addEventListener('input',function(){g.disabled=!/\S{2,}\s+\S{2,}/.test(i.value.trim());});});},
 cidade:function(){show('E você, mora em que cidade?|Eu moro aqui no app, com vista para as lições.','acena',function(c){var i=inp(c,t(['City and country','Cidade e país','Ciudad y país'])),g=btn(c,t(TELL),function(){var v=i.value.trim();save({city:v},/bra[sz]il/i.test(v)?'Brasil! Aí tem calor até para leão.':'Que lugar! Já quero um cartão-postal daí.');});need(i,g);});},
 objetivo:function(){show('Por que você decidiu aprender '+lng+'?|Todo mundo tem um motivo. Quero saber o seu.','le',function(c){var h=D.createElement('div');h.className='lm-h';c.appendChild(h);GOALS.forEach(function(x){btn(h,t(x[0]),function(){save({goal:x[0][1]},x[1],x[2]);},' ');});
  btn(h,t(['Another reason','Outro motivo','Otro motivo']),function(){show('Fiquei curioso! Me conta com as suas palavras.','pensa',function(c2){var i=inp(c2,t(['Your reason','Seu motivo','Tu motivo'])),g=btn(c2,t(TELL),function(){save({goal:i.value.trim()},'Gostei! Vou me lembrar disso.');});need(i,g);});},' ');});},
 whats:function(){ask('Qual é o seu WhatsApp?|Amigo que é amigo troca número.','acena');function ask(x,mv){show(x,mv,function(c){var i=inp(c,'+351 912 000 000','tel','tel'),g=btn(c,t(['Share my number','Passar meu número','Dar mi número']),function(){var n=i.value.replace(/\D/g,'').length;if(n<10||n>15)return ask('Esse número não fechou. Confere para mim?|Não esqueça o código do país.','duvida');save({phone:i.value.trim()},'Anotado! E prometo: nada de áudio de cinco minutos.');});need(i,g);note(c,'A escola usa para falar das suas aulas.');});}},
 horas:function(){show('Se uma aula precisar ser reposta, quando é melhor para você?|Leão também tem hora para tudo.','pensa',function(c){var dy=[['Mon','Seg','Lun'],['Tue','Ter','Mar'],['Wed','Qua','Mié'],['Thu','Qui','Jue'],['Fri','Sex','Vie'],['Sat','Sáb','Sáb']],pr=[['Morning','Manhã','Mañana'],['Afternoon','Tarde','Tarde'],['Evening','Noite','Noche']],s=[[],[]],g;
  [dy,pr].forEach(function(L,k){var h=D.createElement('div');h.className='lm-h'+(k?'':' d');c.appendChild(h);L.forEach(function(x,n){var b=btn(h,t(x),function(){var a=s[k].indexOf(n);if(a<0)s[k].push(n);else s[k].splice(a,1);b.setAttribute('aria-pressed',String(a<0));g.disabled=!s[0].length||!s[1].length;},' ');b.setAttribute('aria-pressed','false');});});
  g=btn(c,t(['Agree with Leo','Combinar com o Leo','Acordar con Leo']),function(){function j(L,a){return a.sort().map(function(n){return L[n][1];}).join(', ');}save({times:j(dy,s[0])+' · '+j(pr,s[1]).toLowerCase()},'Combinado! Vou guardar esses horários.');});g.disabled=true;});},
 colega:function(){show('Topa repor a aula junto com um colega?|Só se houver alguém do seu nível com aula nesse horário.','acena',function(c){btn(c,t(['Sure!','Topo, claro!','¡Claro!']),function(){save({peer:true},'Boa! Leão também gosta de andar em bando.','festeja');});btn(c,t(['I prefer no classmate','Prefiro sem colega','Prefiero sin compañero']),function(){save({peer:false},'Sem problema! Vou procurar um horário só seu.');},'lm-o');});},
 redes:function(){show('E fora daqui, onde a Britland Academy encontra você?','espanta',function(c){var i=inp(c,'Instagram'),l=inp(c,'LinkedIn'),g=btn(c,t(TELL),function(){var p={};if(i.value.trim())p.instagram=i.value.trim();if(l.value.trim())p.linkedin=l.value.trim();save(p,'Boa! A gente se vê por lá.','festeja');});g.disabled=true;[i,l].forEach(function(x){x.addEventListener('input',function(){g.disabled=(i.value+l.value).trim().length<2;});});btn(c,t(['I don’t use them','Não uso','No uso']),function(){save({nosocial:1},'Sem problema. Sobra mais tempo para o '+lng+'!');},'lm-o');});},
 foto:function(x,mv){load().catch(function(){});show(x||(me.avatar?'Deixa eu ver o seu rosto?|Seu desenho é ótimo, mas quem estuda aqui é você.':'Eu ainda não vi o seu rosto!|Minha juba você já conhece de cor. Agora é a sua vez.'),mv||(me.avatar?'pensa':'espanta'),function(c){
  var f=[1,0].map(function(cam){var i=D.createElement('input');i.type='file';i.accept='image/*';i.hidden=true;if(cam)i.setAttribute('capture','user');i.onchange=function(){if(i.files[0])crop(i.files[0]);};i.addEventListener('cancel',later0);c.appendChild(i);return i;});
  btn(c,t(['Take a photo','Tirar uma foto','Hacer una foto']),function(){f[0].click();},'lm-g',IC.cam);btn(c,t(['Choose from gallery','Escolher da galeria','Elegir de la galería']),function(){f[1].click();},'lm-o',IC.gal);note(c,'A foto vai para a sua ficha e para o ranking da turma.');});}};
 function later0(){Q.foto('Sem pressa. Respira, ajeita a juba e tenta de novo.','calma');}
 function crop(file){(W.Profile&&Profile.square?Promise.resolve():js(B+'js/profile.js'+V)).then(function(){return Profile.square(file);}).then(check,function(e){if(e&&e.message==='cancel')later0();else Q.foto('Não consegui abrir essa foto. Escolhe outra?','duvida');});}
 function check(blob){var url=URL.createObjectURL(blob),t0=Date.now(),bad=0;
  show('Deixa eu ver quem está aí...','pensa1',function(c){c.innerHTML='<img class="lm-v" alt="" src="'+url+'">';});
  faces(url).catch(function(){bad=1;return [];}).then(function(d){setTimeout(function(){if(!ov.parentNode)return;
   if(bad||(d.length&&d[0]>=.16&&!(d[1]>d[0]*.55)))return send(blob,false);
   if(++tries>=3)return send(blob,true);
   Q.foto(!d.length?'Procurei, procurei e não achei o seu rosto!|Tenta de frente e com bastante luz.':d[0]<.16?'Achei você, mas lá longe! Chega mais perto?':'Opa, tem mais gente aí! Nesta foto eu quero só você.',d.length?'espanta':'duvida');},Math.max(0,1400-(Date.now()-t0)));});}
 function send(blob,doubt){var nm=(W.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2)).toLowerCase()+'.jpg';
  sb.storage.from('avatars').upload(o.uid+'/'+nm,blob,{contentType:'image/jpeg',upsert:false}).then(function(r){if(r.error)throw r.error;return sb.rpc('set_my_prefs',{p_avatar:'photo:'+nm,p_theme:null,p_lang:null});}).then(function(r){if(r.error)throw r.error;if(doubt)return rpc({check_photo:1}).catch(function(){});}).then(function(){me.avatar='photo:'+nm;left.shift();
   if(doubt)react('Não enxerguei direito, mas confio em você.|O professor dá uma olhada na foto depois.');else react('Olha só quem apareceu! O ranking da turma ficou mais bonito.','festeja');},function(){Q.foto('Não consegui salvar a foto. Confere a sua conexão e tenta de novo.','duvida');});}
 function finish(){rpc({done:1}).catch(function(){}).then(function(){close();location.href='account.html#leo';});}
 if(o.n)show(back(left,o.n),'acorda',function(c){btn(c,t(CONT),next);});
 else show('Oi, '+(first(me.name)||'tudo bem')+'! Eu sou o Leo, o mascote da Britland Academy.|A gente se vê no app, mas nunca se apresentou direito.','chega',function(c){btn(c,t(['Nice to meet you, Leo!','Prazer, Leo!','¡Encantado, Leo!']),next);});
}

/* ---------- the real record: Leo shows the front and the back (account.html#leo) ---------- */
function tour(o){
 /* o: {name, fresh, ficha:{show,tab}} */
 css();var d=D.createElement('div');d.className='lmd'+(still()?' lm-q':'');d.setAttribute('role','region');d.setAttribute('aria-label','Leo');d.setAttribute('data-noi18n','1');
 d.innerHTML='<div class="lmd-i"><div class="lm-a"><div class="lm-l"></div></div><div class="lm-b" aria-live="polite"></div><button type="button" class="lm-g"></button></div>';D.body.appendChild(d);var pb=D.body.style.paddingBottom;D.body.style.paddingBottom=d.offsetHeight+60+'px';
 var F=o.ficha,b=d.querySelector('button'),C=['Continue','Continuar','Continuar'],i=0;
 var S=[['Prazer em te conhecer, '+(first(o.name)||'aluno')+'!|Esta é a sua ficha, completa e carimbada.','coroa',['See the back','Ver o verso da ficha','Ver el reverso'],function(){F.show('front',true);stamp();}],
  ['Aqui atrás fica a sua história!|'+(o.fresh?'Está em branco por enquanto, mas vamos preencher juntos.':'Cada Stage, a nota das provas e os recados do professor.'),'verso',C,function(){F.tab('hist');F.show('back');}],
  ['Estes são os dias em que você estudou.|Aqui você também escolhe a sua meta da semana.','mostra',C,function(){F.tab('g');}],
  ['Esta é a sua jornada, livro por livro.|Dá até para ver quantas palavras você já aprendeu.','le',C,function(){F.tab('j');}],
  ['E aqui ficam os seus erros, para treinar de novo.|Até leão tropeça. O segredo é tentar outra vez!','duvida2',['Back to the front','Voltar para a frente','Volver al frente'],function(){F.tab('m');}],
  ['A ficha é sua! Ela fica no menu, em Meu perfil.|Mudou de cidade ou de telefone? É só editar.','festeja',['Got it','Entendi','Entendido'],function(){F.tab('hist');F.show('front');}]];
 function stamp(){var s=D.getElementById('fz-stamp');if(!s||still())return;setTimeout(function(){var r=s.getBoundingClientRect(),m=D.createElement('img');m.src=IMG+'p-stamp.webp';m.alt='';m.className='lm-st';m.style.left=r.left+r.width/2-30+'px';m.style.top=r.top-30+'px';s.style.opacity=0;D.body.appendChild(m);setTimeout(function(){s.style.opacity='';},620);setTimeout(function(){m.remove();},1150);},700);}
 function go(){if(i>=S.length){clear();d.remove();D.body.style.paddingBottom=pb;return;}clear();var s=S[i++];K=.84;s[3]();b.textContent=t(s[2]);play(d.querySelector('.lm-l'),s[1]);say(d.querySelector('.lm-b'),s[0]);}
 b.onclick=go;try{W.scrollTo(0,0);}catch(e){}go();b.focus({preventScroll:true});}
W.LeoMeet={due:due,missing:missing,open:open,tour:tour,COLS:COLS};
})();
