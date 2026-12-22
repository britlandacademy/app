/* Britland UI animations and sounds. Public API: window.BLFX */
(function(){
var W=window,D=document,R=D.documentElement,B=W.BL_BASE||'',KEY='bl-fx';
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
/* the app's own switch wins: '1' = the user turned effects on here, even if the system asks for less motion */
function forced(){return lsGet(KEY)==='1';}
function on(){var v=lsGet(KEY);return v==='1'||(v!=='0'&&!reduced());}
var MM0=W.matchMedia?W.matchMedia.bind(W):null;
function reduced(){try{return !!(MM0&&MM0('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
var unlocked=false;
function unlock(){
  if(unlocked||!forced()||!reduced())return;unlocked=true;
  /* scripts that ask the system directly get "no preference" */
  try{W.matchMedia=function(q){var m=MM0(q);if(/prefers-reduced-motion\s*:\s*reduce/i.test(String(q))){var nop=function(){};return {matches:false,media:m.media,onchange:null,addListener:nop,removeListener:nop,addEventListener:nop,removeEventListener:nop,dispatchEvent:function(){return false;}};}return m;};}catch(e){}
  /* stylesheet rules written for reduced motion are switched off, also in sheets added later */
  function strip(list){try{for(var i=list.length-1;i>=0;i--){var r=list[i];if(r.media&&/prefers-reduced-motion\s*:\s*reduce/i.test(r.media.mediaText)){try{r.media.mediaText='not all';}catch(e){}}else if(r.cssRules)strip(r.cssRules);}}catch(e){}}
  function all(){for(var i=0;i<D.styleSheets.length;i++){var sh=D.styleSheets[i];try{if(sh.cssRules)strip(sh.cssRules);}catch(e){}}}
  all();
  var pend=0;function later(){if(pend)return;pend=setTimeout(function(){pend=0;all();},60);}
  try{var mo=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeName==='STYLE')later();else if(n.nodeName==='LINK'){n.addEventListener('load',later);later();}}}});
    mo.observe(D.head||D.documentElement,{childList:true});if(D.body)mo.observe(D.body,{childList:true});else D.addEventListener('DOMContentLoaded',function(){mo.observe(D.body,{childList:true});});}catch(e){}
  W.addEventListener('load',all);
}
function apply(){R.classList.toggle('fx-off',!on());unlock();}
apply();
try{var nv=performance.getEntriesByType('navigation')[0];if(nv&&nv.type==='back_forward')R.classList.add('fx-back');}catch(e){}
var cache={};
function snd(n,vol,rate){
  if(!on()||lsGet('callan-mute')==='1')return;
  try{var a=cache[n]||(cache[n]=new Audio(B+'js/sfx/fx-'+n+'.mp3'));a=a.paused?a:a.cloneNode();a.volume=vol||.4;a.playbackRate=rate||1;a.currentTime=0;var p=a.play();if(p&&p.catch)p.catch(function(){});}catch(e){}
}
/* sparks */
function sparks(box,colors,n){
  if(R.classList.contains('fx-off'))return;
  var r=box.getBoundingClientRect();
  for(var i=0;i<n;i++){var s=D.createElement('i');s.className='fx-spark';var a=Math.random()*Math.PI*2,d=30+Math.random()*60;
    s.style.cssText='left:'+(r.left+r.width*(.2+Math.random()*.6))+'px;top:'+(r.top+r.height/2)+'px;--dx:'+Math.cos(a)*d+'px;--dy:'+(Math.sin(a)*d-20)+'px;background:'+colors[i%colors.length]+';--t:'+(.6+Math.random()*.5)+'s';
    D.body.appendChild(s);setTimeout(function(x){x.remove();}.bind(null,s),1300);}
}
/* fireworks: 3 soft bursts */
function fireworks(){
  var fxOn=!R.classList.contains('fx-off');
  var cv=D.createElement('canvas');cv.className='fx-fw';cv.setAttribute('aria-hidden','true');
  var dpr=Math.min(W.devicePixelRatio||1,2),w=W.innerWidth,h=W.innerHeight;cv.width=w*dpr;cv.height=h*dpr;D.body.appendChild(cv);
  var x=cv.getContext('2d');x.scale(dpr,dpr);
  var cols=['#E4C06A','#ffffff','#EC4654','#6FA8FF','#3DB37A'],P=[],t0=performance.now();
  var bursts=[0,.9,1.8].map(function(d,i){return {t:d*1000,x:w*(.2+Math.random()*.6),y:h*(.15+Math.random()*.3),done:false,c:cols[i%cols.length],rate:[1,.96,1.06][i],n:['win','win2','win'][i]};});
  function go(b){b.done=true;snd(b.n,.45,b.rate);for(var i=0;i<46;i++){var a=Math.PI*2*i/46+Math.random()*.2,v=2+Math.random()*3.2;P.push({x:b.x,y:b.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:i%3?b.c:cols[(i+1)%cols.length]});}}
  if(!fxOn){snd('win',.45,1);setTimeout(function(){snd('win2',.45,.96);},900);setTimeout(function(){snd('win',.45,1.06);},1800);cv.remove();return;}
  (function f(now){var t=now-t0;x.clearRect(0,0,w,h);
    bursts.forEach(function(b){if(!b.done&&t>=b.t)go(b);});
    P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy=p.vy*.985+.045;p.l-=.011;if(p.l>0){x.globalAlpha=Math.max(p.l,0);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,2.3,0,7);x.fill();}});
    P=P.filter(function(p){return p.l>0;});
    if(t<3600||P.length)requestAnimationFrame(f);else cv.remove();})(t0);
}
/* feedback on answers (.item gains ok/bad right after the user acts) */
var armed=0,pend=null;
['click','keydown','submit'].forEach(function(ev){D.addEventListener(ev,function(){armed=Date.now();},true);});
function flush(){var p=pend;pend=null;if(!p)return;snd(p.bad?'no':'ok',p.bad?.35:.4);}
new MutationObserver(function(ms){
  if(Date.now()-armed>1500)return;
  ms.forEach(function(m){var t=m.target;if(!t.classList||!t.classList.contains('item'))return;
    var s=t.classList.contains('ok')?'ok':t.classList.contains('bad')?'bad':'';
    if(!s||new RegExp('(^|\\s)'+s+'(\\s|$)').test(m.oldValue||''))return;
    if(!pend){pend={bad:false};setTimeout(flush,90);}
    if(s==='bad')pend.bad=true;
    else if(s==='ok'){sparks(t,['#3DB37A','#E4C06A','#fff'],14);}
  });
}).observe(D.documentElement,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
/* menu and ranking sounds */
new MutationObserver(function(ms){ms.forEach(function(m){var t=m.target;
  if(t.classList&&t.classList.contains('g-mn')){var was=/(^|\s)on(\s|$)/.test(m.oldValue||''),now=t.classList.contains('on');if(was!==now)snd(now?'open':'close',.3);}
  else if(t.classList&&t.classList.contains('sk-hr')){var wasH=m.oldValue!==null;if(wasH!==t.hidden)snd(t.hidden?'close':'open',.3);}
});}).observe(D.documentElement,{subtree:true,attributes:true,attributeFilter:['class','hidden'],attributeOldValue:true});
/* screen transition (exit) */
D.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||/^(javascript|mailto|tel|sms):/i.test(h)||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
  if(a.origin!==location.origin||R.classList.contains('fx-off'))return;
  if(a.pathname===location.pathname&&a.search===location.search)return;
  e.preventDefault();snd('go',.3);R.classList.add('fx-out');
  setTimeout(function(){location.href=a.href;},200);
},false);
W.addEventListener('pageshow',function(e){if(e.persisted)R.classList.remove('fx-out');});
try{MM0('(prefers-reduced-motion: reduce)').addEventListener('change',apply);}catch(e){}
W.BLFX={on:on,set:function(v){lsSet(KEY,v?'1':'0');apply();if(v)snd('ok',.3);},snd:snd,sparks:sparks,
  celebrate:function(frac){if(frac>=.6)setTimeout(fireworks,350);}};
})();
