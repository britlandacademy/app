/* Britland home 2.1 (Editorial 2D Hybrid — shared by EN and ES): injects Nano Banana editorial art + subtle gold FX layer, Student ID profile card, and light-reflex effect. */
(function(){
'use strict';
var IS_ES=/\/espanol(\/|$)/.test(location.pathname);
var BASE=IS_ES?'../img/cards/':'img/cards/';
var KEYS={book:1,gram:1,gu:1,wb:1,ck:1,gres:1,dele:1,exam:1,prof:1};

function fxSvg(k){
  if(k==='prof')return '';
  var w='<path class="wg" d="M 38 118 Q 75 56, 128 74 T 212 34" stroke-width="1.5"/>'+
        '<path class="wg w2" d="M 54 134 Q 96 76, 146 86 T 216 58" stroke-width="1.1"/>';
  var s='<path class="st" d="M 156 36 L 158 41.5 L 163.5 43.5 L 158 45.5 L 156 51 L 154 45.5 L 148.5 43.5 L 154 41.5 Z"/>'+
        '<path class="st s2" d="M 192 68 L 193.5 71.5 L 197 73 L 193.5 74.5 L 192 78 L 190.5 74.5 L 187 73 L 190.5 71.5 Z"/>'+
        '<circle class="sp" cx="72" cy="54" r="2.0"/>'+
        '<circle class="sp d2" cx="144" cy="28" r="1.6"/>'+
        '<circle class="sp d3" cx="198" cy="46" r="2.0"/>';
  return '<svg class="art-fx" viewBox="0 0 220 184" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">'+w+s+'</svg>';
}

function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function art(k){
  if(!KEYS[k])return '';
  return '<span class="art-ed" aria-hidden="true"><span class="art-bg" style="background-image:url(\''+BASE+k+'.webp?v=3.0.1\')"></span>'+fxSvg(k)+'</span>';
}

function buildIdCard(card){
  if(card.querySelector('.idcard'))return;
  var ph=card.querySelector('.ph');
  if(!ph)return;
  var tag=IS_ES?'ESTUDIANTE':'STUDENT ID';
  var wrap=document.createElement('div');
  wrap.className='idcard';
  wrap.setAttribute('aria-hidden','true');
  wrap.innerHTML=
    '<div class="id-top"><span class="id-brand">&#9733; BRITLAND</span><span class="id-tag">'+tag+'</span></div>'+
    '<div class="id-body"><div class="id-slot"></div><div class="id-meta"><div class="id-name"></div><div class="id-stage"></div><div class="id-bar"><i></i></div></div></div>'+
    '<div class="id-foot"><div class="id-chip"></div><div class="id-barcode"><span style="width:2px"></span><span style="width:1px"></span><span style="width:3px"></span><span style="width:1px"></span><span style="width:2px"></span><span style="width:1px"></span><span style="width:2px"></span><span style="width:3px"></span><span style="width:1px"></span><span style="width:2px"></span><span style="width:1px"></span><span style="width:2px"></span></div></div>';
  var slot=wrap.querySelector('.id-slot');
  slot.parentNode.replaceChild(ph,slot);
  card.appendChild(wrap);
}

function enhance(){
  qa('.grid a.card[data-art]').forEach(function(a){
    if(a.getAttribute('data-on'))return;
    a.setAttribute('data-on','1');
    a.classList.add('hc');
    var k=a.getAttribute('data-art');
    if(KEYS[k]){
      a.classList.add('ed-card');
      a.insertAdjacentHTML('afterbegin',art(k));
    }
    if(k==='prof'&&a.classList.contains('hp'))buildIdCard(a);
    a.insertAdjacentHTML('beforeend','<i class="rfx" aria-hidden="true"></i>');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('hc-off',!e.isIntersecting);});},{rootMargin:'80px'});
    qa('a.card.hc').forEach(function(a){io.observe(a);});
  }
}

/* light reflex: one soft diagonal band, on press (pointer or Enter/Space) */
function fire(el){
  if(document.documentElement.classList.contains('fx-off')||document.documentElement.classList.contains('gx-lite'))return;
  if(!el.querySelector(':scope>.rfx')){el.classList.add('rfb');el.insertAdjacentHTML('beforeend','<i class="rfx" aria-hidden="true"></i>');}
  el.classList.remove('fire');void el.offsetWidth;el.classList.add('fire');
  clearTimeout(el._rf);el._rf=setTimeout(function(){el.classList.remove('fire');},750);
}
var SEL='a.card.hc,.btn,.tcta,.ag-btn,.hchip';
function tgt(e){var t=e.target&&e.target.closest?e.target.closest(SEL):null;return t;}
document.addEventListener('pointerdown',function(e){var t=tgt(e);if(t)fire(t);},true);
document.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){var t=tgt(e);if(t)fire(t);}},true);

window.Home2={
  rings:function(v){qa('#stats .st').forEach(function(st,i){if(st.querySelector('.rg'))return;var p=Math.max(0,Math.min(100,Math.round(v[i]||0)));st.insertAdjacentHTML('afterbegin','<div class="rg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle class="rt" cx="32" cy="32" r="26"/><circle class="rv rv'+i+'" cx="32" cy="32" r="26" stroke-dasharray="163.4" stroke-dashoffset="'+(163.4*(1-p/100)).toFixed(1)+'" transform="rotate(-90 32 32)"/></svg><i>'+p+'%</i></div>');});},
  art:art,enhance:enhance,fire:fire,
  /* profile card: photo, name, stage line + dynamic Britland Student ID card */
  profile:function(card,o){
    if(!card)return;
    buildIdCard(card);
    var n=card.querySelector('.hn'),s=card.querySelector('.hs'),ph=card.querySelector('.ph');
    if(n&&o.name)n.textContent=o.name;
    if(s&&o.line)s.textContent=o.line;
    var idn=card.querySelector('.id-name'),ids=card.querySelector('.id-stage'),idb=card.querySelector('.id-bar i');
    if(idn&&o.name)idn.textContent=o.name;
    if(ids&&o.line){
      var parts=String(o.line).split('\u00b7').map(function(x){return x.trim();});
      ids.textContent=parts.length>1?parts.slice(1).join(' \u00b7 '):o.line;
    }
    if(idb&&o.line){
      var m=/(\d+)\s*%/.exec(String(o.line));
      if(m)idb.style.width=Math.max(6,Math.min(100,parseInt(m[1],10)))+'%';
    }
    if(ph&&o.uid!==undefined){var tries=0;(function go(){if(window.Profile&&Profile.ready){Profile.ready().then(function(){Profile.paint(ph,o.avatar||'',o.uid);});}else if(tries++<40)setTimeout(go,150);})();}
  }
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
})();

/* section headers (Lessons / Grammar Exercises / Workbook / Lesson Checks): cream card + tilted illustrated card */
(function(){
var pg=(location.pathname.split('/').pop()||'').replace(/\.html$/,''),K={lessons:'book',exercises:'gram',workbook:'wb',check:'ck'};
if(!K[pg]||!window.Gate||!Gate.start)return;
var chips=null;
function build(){
  var band=document.querySelector('header .band');if(!band||band.classList.contains('sh'))return;
  band.classList.add('sh');
  var c=document.createElement('div');c.className='shc';c.setAttribute('aria-hidden','true');c.innerHTML=window.Home2.art(K[pg]);band.appendChild(c);
  chips=document.createElement('div');chips.className='shch';chips.hidden=true;
  var d=band.querySelector('.intro');if(d&&d.parentNode)d.parentNode.appendChild(chips);else band.appendChild(chips);
}
function data(ctx){
  build();if(!chips)return;
  var up=ctx.upto||0,A=ctx.attempts||[],set={},n=0,tot=0,lab='done';
  if(pg==='lessons'){n=up;tot=(window.BL_COURSE&&BL_COURSE.total)||(/\/espanol\//.test(location.pathname)?112:206);lab='released';}
  else{A.forEach(function(a){if(pg==='check'){if(a.k==='check')set[a.l]=1;}else if(a.k==='ex'&&!/^l\d+a\d/.test(String(a.e))){var w=/^wb/.test(a.e);if((pg==='workbook')===w)set[a.e]=1;}});
    n=Object.keys(set).length;tot=pg==='exercises'?up*2:pg==='workbook'?up*4:up;}
  var left=Math.max(0,tot-n);
  chips.innerHTML='';[[n+' '+lab],[left+' to go']].forEach(function(t){var s=document.createElement('span');s.textContent=t[0];chips.appendChild(s);});
  chips.hidden=false;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
var st=Gate.start;Gate.start=function(o,cb){return st.call(Gate,o,function(ctx){try{data(ctx);}catch(e){}return cb(ctx);});};

/* v2.1.24: subtle 3D parallax tilt for Estilo 3 (Híbrido Editorial) */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(window.matchMedia&&matchMedia('(pointer: coarse)').matches)return;
  function bindTilt(){
    document.querySelectorAll('a.card.ed-card').forEach(function(c){
      if(c.getAttribute('data-tilt'))return;
      c.setAttribute('data-tilt','1');
      c.addEventListener('pointermove',function(e){
        if(document.documentElement.classList.contains('fx-off'))return;
        if(c.classList.contains('ed-hero-pick'))return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-0.5,y=(e.clientY-r.top)/r.height-0.5;
        c.style.transform='translateY(-3px) rotateX('+(-y*6.5).toFixed(2)+'deg) rotateY('+(x*6.5).toFixed(2)+'deg)';
      });
      c.addEventListener('pointerleave',function(){c.style.transform='';});
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindTilt);else bindTilt();
  setTimeout(bindTilt,600);
})();

})();
/* BL_V307_HOME_ALL_ASM: zero-fade random assembly for ALL student Home blocks + prefetch + haptic + Hero Card-to-Activity */
(function(){
  var STYLES=['ed-st-puzzle','ed-st-bottom','ed-st-deal'];
  var lastStyle='';try{lastStyle=sessionStorage.getItem('bl-last-asm')||'';}catch(e){}
  var hasEntered=false;
  var SEC_SEL='#classday:not([hidden]),#reviewcard:not([hidden]),#plan:not([hidden]),#agenda:not([hidden]),#cont:not([hidden]),#tips:not([hidden]),#today:not([hidden]),#stats:not([hidden])';
  function fxDisabled(){
    try{return document.documentElement.classList.contains('fx-off')||matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}
  }
  function getCards(){return Array.prototype.slice.call(document.querySelectorAll('.grid a.card')).filter(function(c){return c.offsetParent!==null;});}
  function getSections(){return Array.prototype.slice.call(document.querySelectorAll(SEC_SEL)).filter(function(s){return s.offsetParent!==null&&s.children.length>0;});}
  function pickStyle(){
    var pool=STYLES.filter(function(s){return s!==lastStyle;});
    var st=pool[Math.floor(Math.random()*pool.length)]||STYLES[0];
    lastStyle=st;try{sessionStorage.setItem('bl-last-asm',st);}catch(e){}return st;
  }
  function playEnter(force){
    if(hasEntered&&!force)return;
    var g=document.querySelector('.grid');
    var secs=getSections(),cards=getCards();
    if(!secs.length&&!cards.length)return;
    hasEntered=true;
    var st=pickStyle();
    STYLES.forEach(function(s){document.body.classList.remove(s);if(g)g.classList.remove(s);});
    document.body.classList.add(st);if(g)g.classList.add(st);
    var idx=0;
    secs.forEach(function(s){
      s.classList.add('bl-asm-item');s.style.setProperty('--ci',idx);
      s.classList.remove('ed-exit','ed-enter');
      if(!fxDisabled()){void s.offsetWidth;s.classList.add('ed-enter');clearTimeout(s._edInT);s._edInT=setTimeout(function(){s.classList.remove('ed-enter');},820+idx*75);}
      idx++;
    });
    cards.forEach(function(c){
      c.style.setProperty('--ci',idx);
      c.classList.remove('ed-exit','ed-picked','ed-enter','ed-hero-pick');
      c.style.transform='';c.style.transition='';c.style.opacity='';
      if(!fxDisabled()){void c.offsetWidth;c.classList.add('ed-enter');clearTimeout(c._edInT);c._edInT=setTimeout(function(){c.classList.remove('ed-enter');},820+idx*90);}
      idx++;
    });
  }
  window.addEventListener('bl:ld-done',function(){playEnter(false);});
  window.addEventListener('bl:agenda-ready',function(){
    var ag=document.getElementById('agenda');
    if(!ag||ag.hidden||fxDisabled()||ag.dataset.blAsmed)return;
    ag.dataset.blAsmed='1';ag.classList.add('bl-asm-item');ag.style.setProperty('--ci',0);
    if(!STYLES.some(function(s){return document.body.classList.contains(s);})){document.body.classList.add(pickStyle());}
    ag.classList.remove('ed-enter');void ag.offsetWidth;ag.classList.add('ed-enter');
    setTimeout(function(){ag.classList.remove('ed-enter');},780);
  });

  var prefetched={};
  document.addEventListener('pointerdown',function(e){
    var card=e.target&&e.target.closest?e.target.closest('.grid a.card'):null;
    if(!card||!card.href)return;
    try{if(navigator.vibrate)navigator.vibrate(10);}catch(err){}
    if(!prefetched[card.href]){
      prefetched[card.href]=1;
      try{var l=document.createElement('link');l.rel='prefetch';l.href=card.href;document.head.appendChild(l);}catch(err){}
    }
  },{passive:true});

  var leaving=false,heroState=null;
  function resetHero(){
    if(!heroState)return;
    var hs=heroState;heroState=null;
    try{
      hs.card.classList.remove('ed-hero-pick');
      hs.card.style.cssText=hs.origStyle;
      if(hs.ph&&hs.ph.parentNode){hs.ph.parentNode.removeChild(hs.ph);}
      var gr=hs.card.closest('.grid');if(gr)gr.classList.remove('ed-hero-active');
    }catch(e){}
  }
  document.addEventListener('click',function(e){
    if(leaving||fxDisabled()||e.defaultPrevented)return;
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var card=e.target&&e.target.closest?e.target.closest('.grid a.card'):null;
    if(!card)return;
    var href=card.getAttribute('href');
    if(!href||href.charAt(0)==='#'||/^javascript:/i.test(href)||card.target==='_blank')return;
    if(/(^|\/)(exam|mock)[^\/]*$/i.test(card.pathname||'')||document.body.classList.contains('bl-mg')||document.body.classList.contains('bl-gm'))return;
    e.preventDefault();leaving=true;
    var r=card.getBoundingClientRect();
    var secs=getSections(),cards=getCards();
    secs.forEach(function(s){s.classList.remove('ed-enter');s.classList.add('ed-exit');});
    cards.forEach(function(c,i){
      c.style.setProperty('--ci',i);c.classList.remove('ed-enter');
      if(c!==card)c.classList.add('ed-exit');
    });
    var ph=document.createElement('div');
    ph.style.cssText='width:'+r.width+'px;height:'+r.height+'px;visibility:hidden;pointer-events:none;';
    var origStyle=card.style.cssText;
    var gr=card.closest('.grid');if(gr)gr.classList.add('ed-hero-active');
    if(card.parentNode)card.parentNode.insertBefore(ph,card);
    heroState={card:card,ph:ph,origStyle:origStyle};
    card.style.position='fixed';
    card.style.left=r.left+'px';
    card.style.top=r.top+'px';
    card.style.width=r.width+'px';
    card.style.height=r.height+'px';
    card.style.margin='0';
    card.style.transition='none';card.style.transform='none';
    /* .grid has perspective, so 'fixed' is relative to the grid, not the screen: measure and compensate */
    var fr=card.getBoundingClientRect();
    if(Math.abs(fr.left-r.left)>.5||Math.abs(fr.top-r.top)>.5){card.style.left=(2*r.left-fr.left)+'px';card.style.top=(2*r.top-fr.top)+'px';}
    card.style.zIndex='99999';
    card.style.opacity='1';
    card.style.transition='transform .34s cubic-bezier(.22,1,.36,1)';
    card.style.transform='translate3d(0,0,0) scale(1)';
    card.classList.add('ed-hero-pick');
    var dx=Math.round((window.innerWidth/2)-(r.left+r.width/2));
    var dy=Math.round((window.innerHeight/2)-(r.top+r.height/2));
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        card.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale(1.06)';
      });
    });
    saveFly(card,r);
    setTimeout(function(){window.location.href=card.href;},380);
  },true); /* capture: must run before the generic page exit of js/fx.js, whatever order the files loaded in */
  /* v3.1.0: hand the card over to the next page (js/cardfly.js draws it in the centre until the page has loaded) */
  function saveFly(card,r){
    try{
      var cs=getComputedStyle(card),bg=card.querySelector('.art-bg'),leo=card.querySelector('img.leo-art'),tt=card.querySelector('.tt'),ic=card.querySelector('.ic');
      var d={t:Date.now(),p:card.pathname,w:Math.round(r.width),h:Math.round(r.height),
        bg:cs.backgroundImage&&cs.backgroundImage!=='none'?cs.backgroundImage:'',bc:cs.backgroundColor,
        art:bg?bg.style.backgroundImage:'',leo:leo?leo.getAttribute('src'):'',tt:tt?tt.innerHTML:'',ic:ic&&getComputedStyle(ic).display!=='none'?ic.outerHTML:'',
        cls:['hl','hp','hx'].filter(function(c){return card.classList.contains(c);}).join(' ')};
      sessionStorage.setItem('bl-fly',JSON.stringify(d));
    }catch(e){}
  }
  function tryInitialEnter(){
    if(hasEntered)return;
    var booting=document.documentElement.classList.contains('bl-boot')||!!document.querySelector('.bl-ld-ov');
    if(!booting){playEnter(false);}else{setTimeout(function(){playEnter(false);},4600);}
  }
  window.addEventListener('pageshow',function(ev){leaving=false;resetHero();if(ev.persisted){hasEntered=false;playEnter(true);}});
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',tryInitialEnter);}else{tryInitialEnter();}
})();
