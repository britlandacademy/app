/* Britland v3.1.0: card-to-page transition (option C).
   The home (js/home2.js) flies the tapped card to the centre and stores it in sessionStorage 'bl-fly'.
   gate.js sees it on the next page, adds html.bl-fly-in (no loading shield, no main slide) and loads this file.
   Here the card is drawn again in the centre and pulses while the page loads (it is the loading view).
   When gate.js fires 'bl:ld-done', the card grows into the page header and the rest of the page rises.
   Weak phones (html.gx-lite): movement only, no glow and no fade. Never used in Game Mode or exams (see gate.js). */
(function(){
'use strict';
var R=document.documentElement,d=null;
try{d=JSON.parse(sessionStorage.getItem('bl-fly')||'null');sessionStorage.removeItem('bl-fly');}catch(e){}
if(!d||!R.classList.contains('bl-fly-in')||window.__BL_FLY)return;
window.__BL_FLY=1;
var lite=function(){return R.classList.contains('gx-lite');};
var Z=2147483000;
var css='.bl-fly{position:fixed;z-index:'+Z+';box-sizing:border-box;overflow:hidden;margin:0;padding:22px;border-radius:22px;color:#fff;background-color:#142342;border:1px solid rgba(255,255,255,.11);box-shadow:0 24px 60px rgba(0,0,0,.58);pointer-events:none;will-change:transform;text-align:left;font-family:FreeSet,Arial,sans-serif;line-height:1.35}'+
'.bl-fly .fa{position:absolute;inset:0;z-index:0;background-size:cover;background-position:right center;background-repeat:no-repeat;transform:scale(1.05)}'+
'.bl-fly.art:after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(92deg,#142342 0%,rgba(20,35,66,.92) 34%,rgba(20,35,66,.12) 66%,transparent 100%)}'+
'.bl-fly .fl{position:absolute;right:16px;bottom:14px;width:138px;height:138px;border-radius:50%;object-fit:cover;z-index:1}'+
'.bl-fly .ic,.bl-fly .tt{position:relative;z-index:2}.bl-fly .tt{max-width:62%}'+
'.bl-fly .ic{width:44px;height:44px;border-radius:13px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#f0cf6b;margin:0 0 12px;display:flex;align-items:center;justify-content:center}'+
'.bl-fly .ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.bl-fly b{display:block;font-family:BLSerif,Georgia,serif;font-weight:700;font-size:1.3rem;margin:0 0 2px;color:#fff}'+
'.bl-fly .tt span{display:block;color:#c5d0ea;font-size:.92rem;line-height:1.2}'+
'.bl-fly .tt .hk{font:700 11px/1.2 FreeSet,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#f0cf6b;margin-bottom:4px}'+
'.bl-fly [hidden],.bl-fly .tag,.bl-fly .lbadge{display:none!important}'+
'.bl-fly .pr{margin-top:14px;width:150px;max-width:100%}.bl-fly .bar{height:7px;border-radius:9px;background:rgba(255,255,255,.18)}'+
'.bl-fly .bar div{height:100%;border-radius:9px;background:linear-gradient(90deg,#c9a23a,#f0cf6b)}.bl-fly .pr small{display:block;margin-top:6px;color:#e3e9f7;font-size:.8rem}'+
'.bl-fly .hchip{font-style:normal;display:inline-block;margin-top:12px;padding:6px 16px;border-radius:99px;background:#c9a23a;color:#111;font-weight:700;font-size:.9rem}'+
'.bl-fly.wait{animation:blFlyPulse .9s ease-in-out infinite}'+
'@keyframes blFlyPulse{0%,100%{box-shadow:0 24px 60px rgba(0,0,0,.58),0 0 0 2px rgba(245,211,108,.55)}50%{box-shadow:0 28px 70px rgba(0,0,0,.6),0 0 0 4px rgba(245,211,108,.95),0 0 30px rgba(245,211,108,.35)}}'+
'html.gx-lite .bl-fly{box-shadow:0 18px 40px rgba(0,0,0,.5)}html.gx-lite .bl-fly.wait{animation:none}'+
'html.gx-lite .bl-fly.wait .tt{animation:blFlyBob 1s ease-in-out infinite}@keyframes blFlyBob{50%{transform:translateY(-4px)}}'+
'.bl-fly-bar{position:fixed;z-index:'+Z+';height:4px;border-radius:9px;background:rgba(255,255,255,.15);overflow:hidden;pointer-events:none;transition:opacity .2s}'+
'.bl-fly-bar i{display:block;height:100%;width:100%;background:#d9ae3a;transform-origin:0 50%;transform:scaleX(.06);transition:transform 7s cubic-bezier(.1,.6,.2,1)}'+
'@media(prefers-reduced-motion:reduce){.bl-fly,.bl-fly *{animation:none!important}}';
var st=document.createElement('style');st.textContent=css;(document.head||R).appendChild(st);

/* the card, in the same place the home left it: centre of the screen, scale 1.06 */
var W=window.innerWidth,H=window.innerHeight,w=Math.min(d.w||320,W-16),h=d.h||200;
var x0=Math.round((W-w)/2),y0=Math.round((H-h)/2),SC='scale(1.06)';
var fly=document.createElement('div');fly.className='bl-fly wait'+(d.art?' art':'');fly.setAttribute('aria-hidden','true');
if(d.bc)fly.style.backgroundColor=d.bc;
if(d.bg)fly.style.backgroundImage=d.bg;
fly.innerHTML=(d.art?'<div class="fa"></div>':'')+(d.leo?'<img class="fl" alt="">':'')+(d.ic||'')+'<div class="tt">'+(d.tt||'')+'</div>';
if(d.art)fly.querySelector('.fa').style.backgroundImage=d.art;
if(d.leo)fly.querySelector('.fl').setAttribute('src',d.leo);
fly.style.cssText+=';left:'+x0+'px;top:'+y0+'px;width:'+w+'px;height:'+h+'px;transform:'+SC;
R.appendChild(fly);
var bar=document.createElement('div');bar.className='bl-fly-bar';bar.innerHTML='<i></i>';
bar.style.cssText='left:'+Math.round(x0+w*.2)+'px;top:'+Math.round(y0+h*1.03+16)+'px;width:'+Math.round(w*.6)+'px';
R.appendChild(bar);
requestAnimationFrame(function(){requestAnimationFrame(function(){bar.firstChild.style.transform='scaleX(.9)';});});

var done=false,poll=null,cap=null;
function clean(){clearInterval(poll);clearTimeout(cap);window.removeEventListener('bl:ld-done',land);}
/* something else took the screen (sign-in, "no lessons" message, error): just remove the card */
function abort(){if(done)return;done=true;clean();bar.remove();
  if(lite()){fly.remove();return;}
  var a=fly.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});a.onfinish=function(){fly.remove();};}
poll=setInterval(function(){if(document.querySelector('.g-ov .g-box'))abort();},250);
cap=setTimeout(abort,12000);

function visible(el){var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
function pick(){
  var sel=['header .band','.band','header.lh','header','main > :first-child'];
  for(var i=0;i<sel.length;i++){var el=document.querySelector(sel[i]);if(!el)continue;var r=el.getBoundingClientRect();
    if(r.width>120&&r.height>=60&&r.height<H*.7&&r.top>=0&&r.top<H*.6)return el;}
  return null;
}
function riseList(target){
  var out=[];[].forEach.call(document.querySelectorAll('header > *, main > *'),function(el){
    if(el===target||el.contains(target)||target.contains(el)||!visible(el))return;
    if(el.getBoundingClientRect().top>H*1.2)return;out.push(el);});
  return out.slice(0,8);
}
function land(){
  if(done)return;done=true;clean();
  var target=pick(),rs=target?riseList(target):[];
  var lt=lite(),ease='cubic-bezier(.22,1,.36,1)';
  if(target)target.style.visibility='hidden';
  rs.forEach(function(el){el.style.transform='translateY(26px)';if(!lt)el.style.opacity='0';});
  bar.style.opacity='0';bar.firstChild.style.transition='transform .2s';bar.firstChild.style.transform='scaleX(1)';setTimeout(function(){bar.remove();},250);
  fly.classList.remove('wait');
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    var a;
    if(target){
      var t=target.getBoundingClientRect(),rad=getComputedStyle(target).borderTopLeftRadius||'22px';
      a=fly.animate([{left:x0+'px',top:y0+'px',width:w+'px',height:h+'px',transform:SC,borderRadius:'22px'},
                     {left:t.left+'px',top:t.top+'px',width:t.width+'px',height:t.height+'px',transform:'none',borderRadius:rad}],
                    {duration:520,easing:ease,fill:'forwards'});
    }else{
      a=fly.animate([{transform:SC},{transform:'translateY('+(-(y0+h+60))+'px) scale(.9)'}],{duration:460,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'});
    }
    a.onfinish=function(){
      if(target)target.style.visibility='';
      rs.forEach(function(el,i){
        var k=lt?[{transform:'translateY(26px)'},{transform:'none'}]:[{transform:'translateY(26px)',opacity:0},{transform:'none',opacity:1}];
        el.animate(k,{duration:480,delay:i*70,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
        el.style.transform='';el.style.opacity='';
      });
      if(lt||!target){fly.remove();return;}
      var f=fly.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});f.onfinish=function(){fly.remove();};
    };
  });});
}
window.addEventListener('bl:ld-done',land);
})();
