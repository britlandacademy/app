/* Britland: "what comes next" - one rule for Game Mode and the normal app (English app only).
   L = the lesson of the class. Old gaps (from the start of the current Stage, or profile.catchup_stage, up to L-1) and the
   activities of L are offered in turns, starting each day with the oldest gap (one-line map: a whole lesson each turn).
   Without a class plan there is no class lesson: the oldest gap always comes first, so the three lines move together. An activity is done when every part was tried
   (right or wrong). In Game Mode the free-writing parts do not count, because the game does not show them.
   NextUp.load(ctx,{stages}) -> Promise of {L, pick(), tasks(), done(k,l), today(..)} or null. Keys: lc, gr, wb. */
(function(){
'use strict';
var W=window,ORD={lc:0,gr:1,wb:2},ORD1={wb:0,gr:1,lc:2},QUOTA=3;
/* one-line route (js/legs.js): Workbook, Grammar, Lesson Check */
function one(){return !!W.BL_ONE;}
function oneOn(pf){try{var q=/[?&]one=([01])\b/.exec(W.location.search||'');if(q)localStorage.setItem('bl-one',q[1]);var v=localStorage.getItem('bl-one');return !W.BL_COURSE&&(v==='1'||(v!=='0'&&(!!W.BL_ONE_ALL||!!pf.is_test)));}catch(e){return !!W.BL_ONE_ALL||!!pf.is_test;}}
var PAGE={lc:'check.html',gr:'exercises.html',wb:'workbook.html'},NAME={lc:'Lesson Check',gr:'Grammar Exercises',wb:'Workbook'};
function day(t){var d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();}
function kindOf(a){var e=String(a.e);if(a.k==='check'||/^c\d+$/.test(e))return 'lc';if(/^wb/.test(e))return 'wb';return /^l\d+a\d/.test(e)?null:'gr';}
/* pure rule, no network: o={att,parts,stages,L,upto,lcUp,floor,missed,game,now} */
function make(o){
  var ST=o.stages,L=o.L;
  function stOf(l){for(var i=0;i<ST.length;i++)if(l>=ST[i][0]&&l<=ST[i][1])return i;return 0;}
  function need(k,l){if(k==='lc')return ['c'+l];var p=o.parts&&o.parts[l];if(!p)return null;
    if(k==='gr'){var g=p.gr.filter(function(e){return !/^l\d+b\d/.test(e);});return g.length?g:p.gr;}   /* l4b1, l12b1: extra exercises added later, not charged */var fr=o.game?(p.free||[]):[];return p.wb.filter(function(s){return fr.indexOf(s)<0;}).map(function(s){return 'wb'+l+s;});}
  function index(){var ix={},last=null;o.att.forEach(function(a){var k=kindOf(a);if(!k)return;var l=+a.l,q=k+l,t=+a.at||0,m=ix[q]||(ix[q]={});
    if(m[a.e]===undefined||t<m[a.e])m[a.e]=t;if(!last||t>=last.t)last={k:k,l:l,t:t};});return {ix:ix,last:last};}
  /* time the activity was completed (0 = not completed) */
  function when(X,k,l){var m=X.ix[k+l],n=need(k,l),t=0,i;if(n&&!n.length)return 1;if(!m)return 0;
    if(!n){for(i in m)t=Math.max(t,m[i]);return t||1;}
    var old=[];for(i in m)if(n.indexOf(i)<0&&!/^l\d+b\d/.test(i)&&!(k==='wb'&&o.parts[l].wb.indexOf(i.slice(-1))>=0))old.push(m[i]);
    if(old.length>=n.length)return Math.max.apply(null,old)||1;   /* the lesson was done with exercises that were replaced since */
    for(i=0;i<n.length;i++){if(m[n[i]]===undefined)return 0;t=Math.max(t,m[n[i]]);}return t||1;}
  var lo=ST[stOf(L)][0];if(o.floor>=1&&ST[o.floor-1]&&ST[o.floor-1][0]<lo)lo=ST[o.floor-1][0];
  function act(k,l,old,miss){return {k:k,l:l,old:!!old,miss:!!miss,name:NAME[k]+' · Lesson '+l,
    href:PAGE[k]+'?'+(k==='lc'||W.Covers?'stage='+(stOf(l)+1)+'&':'')+'lesson='+l};}
  function olds(){var r=[],seen={},add=function(k,l,m){if(l<1||l>=L||l>o.upto||seen[k+l]||(k==='lc'&&l>o.lcUp))return;seen[k+l]=1;r.push(act(k,l,true,m));};
    (o.missed||[]).forEach(function(l){add('gr',l,true);add('wb',l,true);});
    for(var l=lo;l<L;l++){add('lc',l);add('gr',l);add('wb',l);}
    add('lc',L-1);
    return r.sort(function(a,b){var R=neu()?ORD1:ORD;return a.l-b.l||R[a.k]-R[b.k];});}
  /* Workbook, Grammar, Lesson Check for everyone in the normal app and on the one-line map; the three-line Game Mode keeps the old order */
  function neu(){return one()||!o.game;}
  function curs(){var r=[];if(neu()){r.push(act('wb',L),act('gr',L));if(L<=o.lcUp)r.push(act('lc',L));return r;}if(L<=o.lcUp)r.push(act('lc',L));r.push(act('gr',L),act('wb',L));return r;}
  function calc(){
    var X=index(),nd=function(a){return !when(X,a.k,a.l);},O=olds(),C=curs(),op=O.filter(nd),cp=C.filter(nd),now=o.now||Date.now(),td=day(now),p=null;
    /* a Lesson Check only opens after the ones before it in the Stage */
    if(op.some(function(a){return a.k==='lc'&&stOf(a.l)===stOf(L);}))cp=cp.filter(function(a){return a.k!=='lc';});
    var la=X.last&&day(X.last.t)===td?X.last:null,turnOld=true;
    if(la){p=op.concat(cp).filter(function(a){return a.k===la.k&&a.l===la.l;})[0]||null;   /* half-done activity: finish it first */
      /* one-line map: whole lessons take turns, so the lesson of the last activity is finished first and Leo does not travel at every activity */
      if(!p&&o.game&&one())p=op.concat(cp).filter(function(a){return a.l===la.l;})[0]||null;
      turnOld=la.l===L;}
    /* no class plan: L is only the next lesson not tried, so it runs ahead with every Lesson Check; the oldest gap always comes first */
    if(o.noPlan)turnOld=true;
    if(!p)p=turnOld?(op[0]||cp[0]||null):(cp[0]||op[0]||null);
    return {X:X,O:O,C:C,op:op,cp:cp,p:p,td:td};
  }
  function tasks(){
    var r=calc(),od=r.O.filter(function(a){var t=when(r.X,a.k,a.l);return t>1&&day(t)===r.td;}),room=o.noPlan?QUOTA:Math.max(0,QUOTA-od.length),
      cd=r.C.filter(function(a){return when(r.X,a.k,a.l);}),cu=r.C.filter(function(a){return !when(r.X,a.k,a.l);}),ol=r.op.slice(0,room),p=r.p;
    if(p&&p.old&&!room)p=r.cp[0]||null;
    if(o.noPlan&&r.op.length)cu=[];   /* no class plan: today's tasks follow the same order as the map */
    if(!p)cu=ol=[];
    else if(p.old&&!ol.some(function(a){return a.k===p.k&&a.l===p.l;}))ol=ol.slice(0,room-1).concat([p]);
    var rest=cu.concat(ol).filter(function(a){return !(p&&a.k===p.k&&a.l===p.l);}),mk=function(d){return function(a){a.done=d;return a;};};
    return cd.concat(od).map(mk(true)).concat((p?[p]:[]).concat(rest).map(mk(false)));
  }
  var DC=null,DN=-1;function done(k,l){var a=o.att;if(!DC||a.length!==DN){DC=index();DN=a.length;}return !!when(DC,k,l);}
  /* first activity not done in lessons a..b, in order (a Lesson Check not released yet is skipped) */
  function first(a,b){for(var l=a;l<=Math.min(b,o.upto);l++)for(var i=0;i<3;i++){var k=['wb','gr','lc'][i];if((k!=='lc'||l<=o.lcUp)&&!done(k,l))return act(k,l,l<L);}return null;}
  /* the ONE activity open now in Stage n (1..12): the pick when it is in that Stage, or the first one not done there.
     ahead: with everything done up to the class, the student may go on through the lessons already released */
  var NC={},ND='';
  function nextIn(n,ahead){var q=o.att.length+'|'+day(Date.now());if(q!==ND){NC={};ND=q;}var c=n+(ahead?'a':'');if(NC[c]!==undefined)return NC[c];
    var r=ST[n-1],p,x=null;if(r){p=calc().p;if(p&&stOf(p.l)===n-1)x=p;else{x=first(r[0],stOf(L)===n-1?Math.min(L,r[1]):r[1]);if(!x&&ahead)x=first(r[0],r[1]);}}
    return NC[c]=x;}
  /* can this activity be opened in the normal app? done or started before, or the next one */
  function open(k,l){if(done(k,l)||DC.ix[k+l])return true;var x=nextIn(stOf(l)+1,true);return !!x&&x.k===k&&x.l===l;}
  return {L:L,lo:lo,nextIn:nextIn,open:open,stageOf:function(l){return stOf(l)+1;},cls:o.noPlan?0:L,pick:function(){return calc().p;},tasks:tasks,done:done,
    left:function(){var r=calc(),n={lc:0,gr:0,wb:0},f={};r.op.concat(r.C.filter(function(a){return !when(r.X,a.k,a.l);})).forEach(function(a){n[a.k]++;if(!f[a.k])f[a.k]=a.l;});return {n:n,first:f};}};
}
function parts(sb,uid,lo,hi){
  var K='bl-parts:'+uid+':'+lo+'-'+hi,c=null;try{c=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}
  if(c&&Date.now()-c.t<864e5)return Promise.resolve(c.d);
  return Promise.resolve(sb.rpc('lesson_parts',{p_from:lo,p_to:hi})).then(function(r){if(!r||r.error||!r.data)return c&&c.d;
    try{for(var i=localStorage.length-1;i>=0;i--){var q=localStorage.key(i);if(q&&q.indexOf('bl-parts:')===0)localStorage.removeItem(q);}localStorage.setItem(K,JSON.stringify({t:Date.now(),d:r.data}));}catch(e){}
    return r.data;},function(){return c&&c.d;});
}
function game(){try{return localStorage.getItem('bl-game')==='1';}catch(e){return false;}}
function load(ctx,o){
  var sb=W.Gate&&Gate.sb,pf=(ctx&&ctx.profile)||{},up=(ctx&&ctx.upto)||0,ST=o.stages;
  W.BL_ONE=oneOn(pf);
  if(!sb||W.CBUS||up<1||pf.is_admin)return Promise.resolve(null);
  var auto=pf.auto_release!==false,lcUp=auto&&pf.lc_auto!=null?Math.min(up,pf.lc_auto):up,att=ctx.attempts||[],
    other=o.have==='check'?'ex':o.have==='ex'?'check':'';
  return Promise.all([
    Promise.resolve(sb.from('plan_progress').select('lesson,data').eq('user_id',ctx.user.id).maybeSingle()).then(function(r){return r&&r.data;},function(){return null;}),
    other?Promise.resolve(sb.from('attempts').select('lesson,ex,created_at').eq('kind',other).eq('user_id',ctx.user.id).lte('lesson',206).limit(5000)).then(function(r){if(!r||r.error)throw 0;return (r.data||[]).map(function(a){return {k:other,l:a.lesson,e:a.ex,at:Date.parse(a.created_at)};});}):[]
  ]).then(function(v){
    var row=v[0],extra=v[1],d=row&&row.data,L=0,planL=false,ms=[];
    if(d&&d.currentPosition){L=(auto&&pf.lessons_auto)||row.lesson||0;planL=L>0;ms=((d.me&&d.me.missed)||[]).filter(function(m){return m&&m.lesson&&!m.conversation;}).map(function(m){return +m.lesson;});}
    if(!L){var h={};att.concat(extra).forEach(function(a){if(kindOf(a)==='lc')h[a.l]=1;});for(var l=1;l<=lcUp;l++)if(!h[l]){L=l;break;}
      /* no class plan: a student placed in a later Stage starts from the last lesson tried */
      var mx=0;att.concat(extra).forEach(function(a){if(kindOf(a)&&a.l>mx&&a.l<=up)mx=+a.l;});if(mx>L)L=mx;L=L||up;}
    L=Math.max(1,Math.min(L,up));
    return parts(sb,ctx.user.id,1,up).then(function(P){
      var base={parts:P,stages:ST,L:L,upto:up,lcUp:lcUp,floor:+pf.catchup_stage||0,missed:ms,noPlan:!planL};
      function mk(g){var q={};for(var k in base)q[k]=base[k];q.game=g;Object.defineProperty(q,'att',{get:function(){return extra.length?extra.concat(att):att;}});return make(q);}
      var N=mk(game());N.plan=!!row;return N;});
  }).catch(function(){return null;});
}
/* "Next" button at the end of a lesson (normal pages): text in the student's language */
function label(p){var l=(W.I18N&&I18N.lang)||'en',T={en:['Next: ','Lesson'],pt:['Próxima: ','Lição'],es:['Siguiente: ','Lección']}[l]||['Next: ','Lesson'];
  return T[0]+NAME[p.k].replace(' Exercises','')+' · '+T[1]+' '+p.l;}
/* Lock of the lesson pages (check, exercises, workbook), normal app only: one activity at a time, in order.
   o={k,box (panels),load (promise of NextUp),cur() -> lesson on screen or 0,panel(l),redraw()}. Anything that fails leaves everything open. */
var LK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function icon(){var s=document.createElement('span');s.innerHTML=LK;return s;}
function guard(o){
  var nu=null,off=game()||/[?&](rev|lt)=/.test(W.location.search||''),late=false,free=0,card=null;
  function ok(l){return off||!nu||l===free||nu.open(o.k,l);}
  function view(){
    var l=o.cur();if(card){card.remove();card=null;}if(!l||ok(l))return true;
    var pn=o.panel(l);if(pn)pn.hidden=true;
    var p=nu.nextIn(nu.stageOf(l),true)||nu.pick();
    card=document.createElement('section');card.className='card';card.setAttribute('data-noi18n','1');card.style.cssText='text-align:center;padding:28px 18px;max-width:560px;margin:18px auto';
    card.innerHTML='<div style="display:grid;place-items:center;width:64px;height:64px;margin:0 auto 12px;border-radius:50%;border:2px solid var(--hl,#f5c542);color:var(--hl,#f5c542)">'+LK.replace('width="16" height="16"','width="32" height="32"')+'</div><h2 style="margin:0 0 8px">'+NAME[o.k].replace(' Exercises','')+' \u00b7 Lição '+l+'</h2><p style="font-size:1.05rem;margin:0 0 18px">Esta atividade ainda está bloqueada. Faça primeiro a sua próxima atividade.</p>';
    var a=document.createElement('a');a.className='btn primary';a.style.cssText='display:inline-block;text-decoration:none';a.href=p?p.href:'index.html';a.textContent=p?label(p):'Início';card.append(a);o.box.append(card);
    return false;}
  if(!off){o.box.style.visibility='hidden';
    var show=function(){o.box.style.visibility='';},tm=setTimeout(function(){late=true;show();},2500);
    o.load.then(function(n){clearTimeout(tm);nu=n;if(n&&late)free=o.cur();if(n)o.redraw();show();},function(){clearTimeout(tm);show();});}
  return {ok:ok,view:view,icon:icon};
}
W.NextUp={icon:icon,guard:guard,load:load,make:make,label:label,NAME:NAME};
})();
