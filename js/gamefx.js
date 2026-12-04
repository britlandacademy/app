/* Britland Academy - Game Mode visual layer (behaviour part).
   Cosmetic only: it WATCHES the DOM that duo.js / metro.js already build and adds light effects.
   It never reads or changes scores, questions, answers, storage or navigation.
   - practice screen: particle burst + edge glow on a right answer, red edge flash on a wrong one,
     pulse on the combo / XP counters
   - map screen: parallax scenery behind the metro map (scroll + pointer), desktop sides
   Respects html.fx-off and prefers-reduced-motion; flat fallback class html.gx-lite on weak phones. */
(function(){
'use strict';
var W=window,D=document;
if(W.__blGameFx)return;W.__blGameFx=true;

var RM=W.matchMedia?W.matchMedia('(prefers-reduced-motion:reduce)'):null;
function motionOff(){return D.documentElement.classList.contains('fx-off')||!!(RM&&RM.matches);}

/* weak phone = few cores or little memory on a touch device -> flat visuals */
(function(){try{
  var weak=((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4))&&(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches);
  if(weak)D.documentElement.classList.add('gx-lite');
}catch(e){}})();
function lite(){return D.documentElement.classList.contains('gx-lite');}

/* ---------- particles (Web Animations API: transform + opacity only) ---------- */
function burst(cx,cy,colors,n){
  if(motionOff()||!D.body||!D.body.animate)return;
  n=lite()?Math.min(n,6):n;
  for(var i=0;i<n;i++){
    var p=D.createElement('span');p.className='gx-p'+(i%3===0?' s':'');p.setAttribute('aria-hidden','true');
    p.style.background=colors[i%colors.length];
    D.body.appendChild(p);
    var a=Math.random()*Math.PI*2,d=36+Math.random()*70,dx=Math.cos(a)*d,dy=Math.sin(a)*d-18,rot=(Math.random()*540-270)|0;
    var an=p.animate([
      {transform:'translate('+cx+'px,'+cy+'px) scale(1) rotate(0deg)',opacity:1},
      {transform:'translate('+(cx+dx)+'px,'+(cy+dy+26)+'px) scale(.2) rotate('+rot+'deg)',opacity:0}
    ],{duration:560+Math.random()*340,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
    (function(node){an.onfinish=an.oncancel=function(){if(node.parentNode)node.parentNode.removeChild(node);};})(p);
  }
}
function pulse(node,amp){
  if(!node||motionOff()||!node.animate)return;
  node.animate([{transform:'scale(1)'},{transform:'scale('+(amp||1.16)+')'},{transform:'scale(1)'}],{duration:380,easing:'cubic-bezier(.3,1.5,.5,1)'});
}
function flash(root,cls){
  root.classList.remove('bl-hit','bl-okflash');
  void root.offsetWidth;
  root.classList.add(cls);
  setTimeout(function(){root.classList.remove(cls);},760);
}
function center(n){var r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}

/* ---------- practice screen ---------- */
var watched=null;
function watchDuo(root){
  if(watched===root)return;watched=root;
  var seen='';
  var mo=new MutationObserver(function(list){
    for(var i=0;i<list.length;i++){
      var m=list[i],t=m.target;
      if(m.type==='attributes'){
        if(t.classList&&t.classList.contains('dz-foot')){
          var st=t.classList.contains('ok')?'ok':t.classList.contains('bad')?'bad':'';
          if(st&&st!==seen){
            seen=st;
            if(st==='ok'){
              var hit=root.querySelector('.dz-right');var c=hit?center(hit):[W.innerWidth/2,W.innerHeight*.55];
              burst(c[0],c[1],['#58cc02','#9bee47','#f5c542','#ffffff','#4fc3f7'],16);flash(root,'bl-okflash');
            }else flash(root,'bl-hit');
          }else if(!st)seen='';
        }
      }else{
        var el=t.nodeType===1?t:t.parentNode;
        if(el&&el.closest){
          var tgt=el.closest('.dz-combo,.dz-hud-xp');
          if(tgt&&tgt.textContent)pulse(tgt,tgt.classList.contains('dz-combo')?1.14:1.2);
        }
      }
    }
  });
  mo.observe(root,{attributes:true,attributeFilter:['class'],subtree:true,childList:true,characterData:true});
}

/* ---------- map parallax ---------- */
var px=null,pxSy=0,pxX=0,raf=0;
function buildPx(){
  if(px&&px.parentNode)return;
  px=D.createElement('div');px.className='gx-px';px.setAttribute('aria-hidden','true');
  px.innerHTML='<div class="l l1"><i></i></div><div class="l l2"><i></i></div><div class="l l3"><i></i></div>';
  D.body.insertBefore(px,D.body.firstChild);
}
function applyPx(){
  raf=0;if(!px)return;
  px.style.setProperty('--gx-y',(-pxSy*.06).toFixed(2));
  px.style.setProperty('--gx-x',pxX.toFixed(2));
}
function schedule(){if(!raf)raf=W.requestAnimationFrame(applyPx);}
function syncMap(){
  var on=D.body&&D.body.classList.contains('bl-mg');
  if(on&&!motionOff())buildPx();
  else if(px&&px.parentNode&&(!on||motionOff())){px.parentNode.removeChild(px);px=null;}
}
D.addEventListener('scroll',function(e){
  var t=e.target;if(!px||!t||!t.classList||!t.classList.contains('mapscroll'))return;
  pxSy=t.scrollTop;schedule();
},true);
W.addEventListener('scroll',function(){if(!px)return;pxSy=W.pageYOffset||0;schedule();},{passive:true});
D.addEventListener('pointermove',function(e){
  if(!px||e.pointerType==='touch'||lite())return;
  pxX=(e.clientX/Math.max(1,W.innerWidth)-.5)*-26;schedule();
},{passive:true});

/* ---------- boot: watch the body for the game screens ---------- */
function scan(){
  var d=D.getElementById('bl-duo');
  if(d&&d.classList.contains('game'))watchDuo(d);else watched=null;
  syncMap();
}
function boot(){
  scan();
  var q=0;
  new MutationObserver(function(){if(q)return;q=W.requestAnimationFrame(function(){q=0;scan();});})
    .observe(D.body,{childList:true,attributes:true,attributeFilter:['class']});
}
if(D.body)boot();else D.addEventListener('DOMContentLoaded',boot);
})();
