/* Britland Academy: Leo shows the student the front and the back of the record (account.html#leo). His sentences are always in Portuguese;
   the button follows the chosen language. The questions about missing data are in js/leo-ask.js. */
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
W.LeoMeet={tour:tour};
})();
