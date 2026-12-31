/* Britland Academy: book banner on the student home (shared by the English and Spanish sites).
   Switches the "working book" in place (no navigation), shows progress rings per activity and the Stage test medal. */
(function(){
'use strict';
var CSS='.bk{display:block!important}'+
'.bk .bkn{display:flex;flex-wrap:wrap;gap:16px 20px;align-items:center;justify-content:space-between}'+
'.bk .bkcw{position:relative;flex:none;display:block;line-height:0}.bk .bkrib{position:absolute;left:-6px;right:-6px;bottom:14px;border:0;background:linear-gradient(90deg,#a67c1a,#e6c56a,#a67c1a);color:#1a1405;font:700 10.5px system-ui,sans-serif;line-height:1.2;text-align:center;padding:4px 0;box-shadow:0 3px 8px rgba(0,0,0,.5);transform:rotate(-4deg);letter-spacing:.03em;cursor:pointer}.bk .bkrib:focus-visible{outline:2px solid #fff;outline-offset:1px}.bk .bkrib:disabled{opacity:.6}'+
'.bk .bkcv{width:90px;height:auto;border-radius:4px;box-shadow:0 6px 16px rgba(0,0,0,.4);flex:none}@media(max-width:560px){.bk .bkcv{width:70px}}'+
'.bk .bkg{text-align:center;font-size:.72rem;color:var(--mut);min-width:0;flex:1}.bk .bkg strong{display:block;color:var(--ink);font-size:.78rem;margin-top:4px}'+
'.bk .bkr{width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative;margin:0 auto;background:var(--line)}'+
'.bk .bkr:before{content:"";position:absolute;inset:16%;border-radius:50%;background:var(--card)}.bk .bkr b{position:relative;font-size:.66rem;color:var(--ink)}'+
'.bk .bkr.dash{border:2px dashed var(--mut);background:transparent!important;opacity:.7}.bk .bkr.dash:before{display:none}'+
'.bk .bkm{width:76px;height:82px;margin:-6px auto -2px;position:relative;filter:drop-shadow(0 3px 6px #0009)}.bk .bkm svg{width:100%;height:100%;display:block;overflow:visible}'+
'.bk .bktt{display:inline-block;margin-top:2px;padding:3px 10px;border-radius:999px;background:var(--hl);color:var(--hli);font-weight:700;font-size:.7rem;text-decoration:none}'+
'.bk .bkb{display:flex;flex-direction:column;gap:8px;align-items:stretch}'+
'.bk .bkb a{text-align:center;text-decoration:none;border-radius:999px;padding:12px 26px;font-weight:700;font-size:.95rem}'+
'.bk .bkb .bkgo{background:var(--hl);color:var(--hli);box-shadow:0 4px 0 rgba(0,0,0,.35)}'+
'.bk .bkb .bkback{border:2px solid var(--hl);color:var(--hl);padding:9px 22px}'+
'.bk .bknote{flex:1 1 100%;background:var(--chip,rgba(255,255,255,.06));border-radius:10px;padding:8px 12px;font-size:.8rem;color:var(--mut)}'+
'.bk .cstrip{margin-top:14px;border-top:1px solid var(--line);padding-top:16px}'+
'.bk .cv-p{cursor:pointer}.bk .cv-p.sel .cv-img{outline:3px solid var(--hl);outline-offset:2px;border-radius:3px}'+
'.bk .cv-p.bksk .cv-img{filter:grayscale(.85) brightness(.75)}.bk .cv-p .bkskt.ico{font-size:0;padding:0;width:15px;height:15px;display:grid;place-items:center;right:-4px;top:-5px;background:#46506a url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%23e5e9f5%27%20stroke-width=%273%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M5%206l6%206-6%206M13%206l6%206-6%206%27/%3E%3C/svg%3E) center/70% no-repeat}.bk .cv-p .bkskt{white-space:nowrap;position:absolute;right:-3px;top:-4px;background:#46506a;color:#e5e9f5;border-radius:999px;font-size:9px;font-weight:700;padding:1px 5px;pointer-events:none}'+
'@keyframes bksh{0%,60%{transform:translateX(-120%) rotate(20deg)}100%{transform:translateX(220%) rotate(20deg)}}.bk .bkshine{transform-box:fill-box;animation:bksh 3.2s ease-in-out infinite}'+
'@media(prefers-reduced-motion:reduce){.bk .bkshine{animation:none}}'+
'.bk .bks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 10px;align-items:start;flex:1 1 220px;max-width:340px}'+
'@media(max-width:560px){.bk .bkn{flex-wrap:wrap}.bk .bkcv{width:84px}.bk .bks{flex:1 1 0;min-width:0}.bk .bkb{flex:1 1 100%}.bk .bkg strong{font-size:.74rem}}';
CSS+='.bk .bkl{flex:1 1 0;min-width:0;max-width:340px;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;align-self:center}'+
'.bk .bknh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px}.bk .bknh b{font-size:1.2rem;color:var(--ink)}.bk .bknh span{font-size:.88rem;color:var(--mut);font-weight:600;white-space:nowrap}'+
'.bk .bknr{display:flex;align-items:center;gap:10px;min-height:46px;color:var(--ink);text-decoration:none;border-radius:12px;margin:0 -8px;padding:0 8px;white-space:nowrap}.bk .bknr strong{font-size:1rem;color:var(--ink)!important;line-height:1.2}.bk .bknr strong small{display:block;font-size:.82rem;font-weight:600;color:var(--mut);text-transform:none;letter-spacing:0}.bk .bknr img{width:30px;height:32px;object-fit:contain;flex:none}.bk .bknr i{margin-left:auto;font-style:normal;font-size:.88rem;font-weight:700;color:var(--mut);display:flex}'+
'.bk .bknr.todo{background:rgba(245,197,66,.14)}.bk .bknr.todo i{color:var(--hl)}.bk .bknr.lk strong{color:var(--mut)!important}.bk .bknr.lk img{opacity:.45}.bk a.bknr:focus-visible{outline:2px solid var(--hl);outline-offset:2px}'+
'.bk .bkx{margin-left:18px;flex:1 1 260px;min-width:0;max-width:440px;align-self:center}.bk .bkx svg{width:100%;height:auto;display:block;overflow:visible;font-family:system-ui,sans-serif}.bk .bkleg{font-size:.9rem;color:var(--mut);font-weight:600;margin-top:4px}@media(min-width:561px){.bk .bkl{flex:1 0 236px}}@media(max-width:940px){.bk .bkx{flex:1 1 100%;max-width:520px;margin:0 auto;order:3}}@media(max-width:560px){.bk .bkx{order:0}}@media(max-width:350px){.bk .bkcv{width:62px!important}.bk .bkn{gap:14px 14px}.bk .bknr{gap:7px}.bk .bknr strong{font-size:.92rem}.bk .bknr img{width:24px}}.bk .bkb a.bkgo{color:#1a1405!important}'+
'.bk .bkfl{stroke-dasharray:1 1.2;animation:bkfl .9s ease-out}@keyframes bkfl{from{stroke-dashoffset:1}}.bk .still .bkfl,.bk .still.bkx .bkfl,html.fx-off .bk .bkfl{animation:none}@media(prefers-reduced-motion:reduce){.bk .bkfl{animation:none}}'+
'.bk .bktr{display:flex;align-items:center;gap:10px;font-size:.88rem;color:var(--ink);text-decoration:none;padding-left:40px}.bk .bktr b{color:var(--hl)}.bk .bktr .bktt{margin:0}';
var COL={check:'#7fd29a',ex:'#f2c94c',wb:'#6aa8ff'};
var K={b:{r:'mdrb',g:'mdgb',st:'#a8672a',tx:'#fff3df'},s:{r:'mdrs',g:'mdgs',st:'#76839a',tx:'#fff'},g:{r:'mdrg',g:'mdgg',st:'#a67c1a',tx:'#fff9d6'}};
var UID=0;
var SV='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ',ICO={ok:SV+'stroke="var(--ok,#7fd29a)" stroke-width="3"><path d="M5 12.5l5 5L19.5 7"/></svg>',lk:SV+'stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function T(s){try{return window.I18N&&I18N.t?I18N.t(s):s;}catch(e){return s;}}
function F(s,a){var r=T(s);return r.replace(/\{(\d+)\}/g,function(m,i){return a[+i];});}
function css(){if(document.getElementById('bk-css'))return;var s=el('style');s.id='bk-css';s.textContent=CSS;document.head.append(s);}
function defs(){try{if(window.Medals&&Medals.cat&&Medals.cat[0])Medals.svg(Medals.cat[0].id);}catch(e){}}
function medal(t,n){var k=K[t],id='bkc'+(++UID);return '<div class="bkm"><svg viewBox="0 0 100 108" aria-hidden="true"><defs><clipPath id="'+id+'"><circle cx="50" cy="46" r="42"/></clipPath></defs>'+
'<path d="M34 78l-8 18 12-4 6 9 8-24z" fill="url(#'+k.r+')" opacity=".9"/><path d="M66 78l8 18-12-4-6 9-8-24z" fill="url(#'+k.r+')" opacity=".75"/>'+
'<circle cx="50" cy="46" r="42" fill="url(#'+k.r+')"/><circle cx="50" cy="46" r="42" fill="url(#mdsh)"/>'+
'<circle cx="50" cy="46" r="35" fill="url(#mdnv)" stroke="'+k.st+'" stroke-width="1.5"/><circle cx="50" cy="46" r="31" fill="none" stroke="url(#'+k.g+')" stroke-width="1" stroke-dasharray="1.5 3.2" opacity=".8"/>'+
'<text x="50" y="52" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="25" fill="url(#'+k.g+')">'+n+'<tspan font-size="13">%</tspan></text>'+
'<g clip-path="url(#'+id+')"><rect class="bkshine" x="10" y="0" width="14" height="100" fill="#fff" opacity=".35"/></g>'+
'<path d="M80 18v10M75 23h10M20 70v8M16 74h8" stroke="'+k.tx+'" stroke-width="1.6" stroke-linecap="round" opacity=".8"/></svg></div>';}
function ash(n){var id='bka'+(++UID);return '<div class="bkm" style="opacity:.9"><svg viewBox="0 0 100 108" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d96a8"/><stop offset=".5" stop-color="#4b5569"/><stop offset="1" stop-color="#2b3345"/></linearGradient></defs><circle cx="50" cy="46" r="42" fill="url(#'+id+')"/><circle cx="50" cy="46" r="35" fill="#101a38" stroke="#5b6680" stroke-width="1.5"/><text x="50" y="53" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="'+(n==null?26:25)+'" fill="#9aa5bd">'+(n==null?'—':n+'<tspan font-size="13">%</tspan>')+'</text></svg></div>';}
function fillRing(box,pct,color,delay,still){
  var r=box.querySelector('.bkr'),b=r.querySelector('b'),full=still||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  function set(v){r.style.background='conic-gradient('+color+' '+v+'%,var(--line) 0)';b.textContent=Math.round(v)+'%';}
  if(full||!pct){set(pct);return;}
  set(0);var t0=null,dur=800;
  function step(t){if(t0==null)t0=t+delay;var q=Math.max(0,Math.min(1,(t-t0)/dur));q=1-Math.pow(1-q,3);set(pct*q);if(q<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
function mount(o){
  css();defs();
  var box=o.box,ctx=o.ctx,upto=o.upto,ST=o.stages,att=ctx.attempts||[],prof=ctx.profile||{},es=!!o.es;
  var real=1;ST.forEach(function(r,i){if(Math.max(upto,1)>=r[0])real=i+1;});
  var key=o.key||'callan-stage',chosen=real;
  try{var sv=parseInt(sessionStorage.getItem('bl-book'),10);if(sv>=1&&sv<=real)chosen=sv;}catch(e){}
  var startSt=+prof.start_stage||0,LT=null,CERTS=null,uid=(prof.id)||(ctx.user&&ctx.user.id)||'';
  var KINDS=o.acts;
  function st(kind,n){return o.stat?o.stat(kind,n):Covers.stats(att,kind,n,upto);}
  function active(n){return KINDS.some(function(a){return st(a.kind,n).done>0;});}
  function skipped(n){return n<real&&!active(n)&&(!startSt||n<startSt);}
  function nextL(kind,n){if(o.nextL)return o.nextL(kind,n);if(!ST[n-1])return 0;var lo=ST[n-1][0],hi=Math.min(ST[n-1][1],upto),done={},i;
    att.forEach(function(a){if(a.k==='ex'&&/^l\d+a\d/.test(String(a.e)))return;var k=a.k==='check'?'check':(/^wb/.test(a.e)?'wb':'ex');if(k===kind)done[a.l]=1;});
    for(i=lo;i<=hi;i++)if(!done[i])return i;return lo;}
  function href(a,n){var l=nextL(a.kind,n);return a.href+(a.href.indexOf('?')<0?'?':'&')+'lesson='+l;}
  function lt(n){if(!LT)return null;for(var i=0;i<LT.length;i++)if(LT[i].stage===n)return LT[i];return null;}
  function stageTest(n){
    var r=lt(n),d=el('div','bkg'),tk=!!(r&&r.taken_at&&r.total),stLbl=es?T('Stage test'):'Stage test';if(tk){d=el('a','bkg');d.href='account.html#journey';d.setAttribute('aria-label',stLbl);d.style.cssText='text-decoration:none;color:inherit;display:block';}
    if(r&&r.taken_at&&r.total){var p=Math.round(100*r.score/r.total);
      d.innerHTML=(p>=90?medal('g',p):p>=80?medal('s',p):p>=70?medal('b',p):ash(p));
      var ul=(window.I18N&&I18N.lang)||(es?'es':'en'),lc=ul==='pt'?'pt-BR':(ul==='es'?'es':'en-GB');
      var dt='';try{dt=new Date(r.taken_at).toLocaleDateString(lc,{day:'numeric',month:'short'});}catch(e){}
      d.append(el('strong','',stLbl),el('span','',dt));}
    else{d.innerHTML=ash(null);d.append(el('strong','',stLbl));
      if(r&&!r.taken_at){var a=el('a','bktt',T('Take test'));a.href='check.html?lt='+n;d.append(a);}else d.append(el('span','','—'));}
    return d;}
  /* English app: ONE lesson at a time. The lesson shown is always the one the "Continue" button opens; its three activities come in
     order (Workbook, Grammar, Lesson Check) and only the next one, or one already done, can be opened. The line below has a dot per
     lesson of the Stage (gold = the three activities done); "Class" marks the lesson of the class when it is not the one shown. */
  var ORDK=['wb','ex','check'];
  function actOf(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i].kind===k)return KINDS[i];return null;}
  function opened(k,l){return l<=(o.lineTop?o.lineTop(k):upto);}
  function full(l){return ORDK.every(function(k){return o.lineDone(k,l);});}
  function count(n){var d=0,f=0,t=ST[n-1][1]-ST[n-1][0]+1;for(var l=ST[n-1][0];l<=ST[n-1][1];l++){var c=0;if(l<=upto)ORDK.forEach(function(k){if(o.lineDone(k,l))c++;});d+=c;if(c===3)f++;}return {done:d,all:t*3,full:f,total:t};}
  function hrefOf(k,l,n){var a=actOf(k);return a.href+(a.href.indexOf('?')<0?'?':'&')+'stage='+n+'&lesson='+l;}
  /* {l: lesson shown, k: next activity or ''} for Stage n */
  function where(n){
    var lo=ST[n-1][0],hi=Math.min(ST[n-1][1],upto),nx=o.next&&o.next(n),lim=hi,l,i;if(hi<lo)return null;
    if(nx)return {l:nx.l,k:nx.k,href:nx.href||'lessons.html?stage='+n};
    for(l=lo;l<=lim;l++)for(i=0;i<3;i++)if(opened(ORDK[i],l)&&!o.lineDone(ORDK[i],l))return {l:l,k:ORDK[i],href:hrefOf(ORDK[i],l,n)};
    return {l:lim,k:'',href:'lessons.html?stage='+n};}
  function lesson(n,w){
    var box=el('div','bkl'),hd=el('div','bknh');hd.append(el('b','',T('Lesson '+w.l)),el('span','',T('Stage '+n)));box.append(hd);
    ORDK.forEach(function(k){var a=actOf(k),d=o.lineDone(k,w.l),nx=k===w.k,wait=!d&&!opened(k,w.l),lk=!d&&!nx,r=el(lk?'div':'a','bknr'+(nx?' todo':lk?' lk':'')),im=new Image(),s=el('i');
      if(!lk)r.href=nx?w.href:hrefOf(k,w.l,n);
      im.src='img/leo/p-'+({check:'stamp',ex:'bulb',wb:'book'}[k])+'.webp';im.alt='';im.decoding='async';
      var st=d?T('Finished'):nx?T('To do'):wait?T('After class'):T('Locked');
      if(d)s.innerHTML=ICO.ok;else if(nx)s.textContent=st;else s.innerHTML=ICO.lk;
      r.setAttribute('aria-label',a.label+' \u00b7 '+T('Lesson '+w.l)+' \u00b7 '+st);if(lk)r.setAttribute('role','group');
      var nm=el('strong','',a.label);if(wait)nm.append(el('small','',st));r.append(im,nm,s);box.append(r);});
    return box;}
  function track(n,w,still){
    var lo=ST[n-1][0],hi=ST[n-1][1],N=hi-lo+1,X=function(l){return N<2?14:14+(l-lo)*(312/(N-1));},c=o.lineClass?o.lineClass():0,cx=c>=lo&&c<=hi&&c!==w.l,x=X(w.l),l,ct=count(n),b=el('div','bkx'+(still?' still':'')),y=cx?34:18,
      s='<svg viewBox="0 0 340 '+(y+26)+'" aria-hidden="true"><path d="M14 '+y+'H326" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/><path class="bkfl" pathLength="1" d="M14 '+y+'H'+(x+.01)+'" stroke="var(--hl)" stroke-width="5" stroke-linecap="round"/>';
    for(l=lo;l<=hi;l++){if(l===w.l)continue;var f=l<=upto&&full(l);s+='<circle cx="'+X(l)+'" cy="'+y+'" r="5.6" fill="'+(f?'var(--hl)':'var(--card)')+'" stroke="'+(f||(cx&&l===c)?'var(--hl)':'var(--mut)')+'" stroke-width="'+(cx&&l===c?3:2)+'"/>';}
    s+='<circle cx="'+x+'" cy="'+y+'" r="14" fill="#fff" stroke="var(--hl)" stroke-width="3.5"/><text x="'+x+'" y="'+(y+5)+'" font-size="'+(w.l>99?12:14)+'" font-weight="800" text-anchor="middle" fill="#12234a">'+w.l+'</text>';
    if(cx){var tx=T('Your class')+' \u00b7 '+c,tl=X(c),an=tl<70?'start':tl>270?'end':'middle';s+='<text class="bkct" x="'+(an==='start'?Math.max(4,tl-8):an==='end'?Math.min(336,tl+8):tl)+'" y="13" font-size="13" font-weight="700" text-anchor="'+an+'" fill="var(--ink)">'+tx+'</text><path d="M'+tl+' 17v'+(y-24)+'" stroke="var(--hl)" stroke-width="2.5"/>';}
    s+='<text x="14" y="'+(y+25)+'" font-size="12" font-weight="700" text-anchor="middle" fill="var(--mut)">'+(w.l===lo?'':lo)+'</text><text x="326" y="'+(y+25)+'" font-size="12" font-weight="700" text-anchor="middle" fill="var(--mut)">'+(w.l===hi?'':hi)+'</text>';
    b.innerHTML=s+'</svg>';b.append(el('div','bkleg',T(ct.full+' of '+ct.total+' lessons complete')));return b;}
  /* Stage test under the lines: result, or the button when the teacher has opened it */
  function testRow(n,r){var d=el(r.taken_at?'a':'div','bktr'),lb=es?T('Stage test'):'Stage test';
    if(r.taken_at){d.href='account.html#journey';d.append(el('strong','',lb),el('b','',r.total?Math.round(100*r.score/r.total)+'%':'\u2014'));}
    else{var a=el('a','bktt',T('Take test'));a.href='check.html?lt='+n;d.append(el('strong','',lb),a);}
    return d;}
  function certOf(n){if(!CERTS)return null;for(var i=0;i<CERTS.length;i++)if(+CERTS[i].stage===n)return CERTS[i];return null;}
  function loadJs(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s);});}
  function ribbon(row){var b=el('button','bkrib','\ud83c\udfc5 '+T('Certificate'));b.type='button';b.setAttribute('aria-label',T('Download certificate'));
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(b.disabled)return;b.disabled=true;var px=es?'../js/':'js/';
      Promise.resolve(window.QR||loadJs(px+'qr.js')).then(function(){return window.Certificate||loadJs(px+'certificate.js');})
        .then(function(){return Certificate.download({cert:row,lang:es?'es':'en',base:es?'../':''});}).catch(function(){}).then(function(){b.disabled=false;});});
    return b;}
  function render(still){
    if(!ST[chosen-1])chosen=real;var n=chosen,sk=skipped(n);box.textContent='';box.classList.add('bk');
    var top=el('div','bkn'),stk=el('div','bks'),rings=[],cv=new Image();cv.src=Covers.src(n,es);cv.alt=es?'Libro del Estudiante \u00b7 Etapa '+n:"Student's Book \u00b7 Stage "+n;cv.width=90;cv.height=128;cv.className='cvr bkcv';cv.decoding='async';var cw=cv,cr=certOf(n);if(cr){cw=el('div','bkcw');cw.append(cv,ribbon(cr));}top.append(cw);
    var wh=!sk&&o.lineDone&&ST[n-1]?where(n):null,ln=wh?lesson(n,wh):null;
    if(!ln)KINDS.forEach(function(a){var s=st(a.kind,n),d=el('a','bkg'),r=el('div','bkr'+(sk?' dash':'')),b=el('b','',sk?'—':'0%');r.append(b);d.append(r);
      d.href=href(a,n);d.setAttribute('aria-label',a.label);d.style.cssText='text-decoration:none;color:inherit;display:block';d.append(el('strong','',a.label));
      d.append(el('span','',sk?T('not done'):(s.avail?F('{0} of {1}',[Math.min(s.doneAv==null?s.done:s.doneAv,s.avail),s.avail]):'—')));stk.append(d);
      if(!sk&&s.avail)rings.push([d,Math.min(100,Math.round(100*Math.min(s.doneAv==null?s.done:s.doneAv,s.avail)/s.avail)),COL[a.kind]]);});
    if(ln){top.append(ln);var tr=lt(n);if(tr&&(tr.taken_at||!es))ln.append(testRow(n,tr));top.append(track(n,wh,still));}
    else{stk.append(stageTest(n));top.append(stk);}
    var bt=el('div','bkb'),go=el('a','bkgo',!wh?T('Continue'):wh.k?T('Continue')+': '+actOf(wh.k).label:T('Lessons'));go.href=wh?wh.href:href(KINDS[0],n);bt.append(go);
    top.append(bt);
    if(sk)top.append(el('div','bknote','⏭ '+F('Skipped: you started at Stage {0}. You can still practise this book.',[startSt||real])));
    box.append(top);
    var sb=el('div','cstrip');
    sb.append(Covers.path({es:es,href:function(){return '#';},state:function(i){var open=ST[i-1][0]<=upto,s;if(o.lineDone){s=open?count(i):{done:0,all:1};s.total=s.all;s.complete=s.done===s.all;}else s=st(KINDS[0].kind,i);return {cls:!open?'lock':(s.complete?'done':''),pct:s.total?100*s.done/s.total:0};}}));
    Array.prototype.forEach.call(sb.querySelectorAll('.cv-p'),function(p,i){var m=i+1;
      if(m===n)p.classList.add('sel');
      if(m<real&&skipped(m)){p.classList.add('bksk');var bt2=el('span','bkskt',T('skipped'));bt2.title=T('skipped');if(window.innerWidth<720||sb.querySelectorAll('.cv-p').length>6)bt2.classList.add('ico');p.append(bt2);}
      var a=p.querySelector('.cv-a');if(a)a.addEventListener('click',function(e){e.preventDefault();pick(m);});});
    (function(){var pa=sb.querySelector('.cv-path');if(!pa)return;
      Array.prototype.forEach.call(pa.querySelectorAll('.cv-p.lock'),function(p){p.remove();});
      var ps=pa.querySelectorAll('.cv-p'),c=ps.length,z=c<=2?170:c<=4?130:c<=6?100:c<=9?76:60;
      if(window.innerWidth<720&&c>6){pa.style.cssText='display:grid;grid-template-columns:repeat('+Math.ceil(c/2)+',minmax(0,1fr));gap:18px 10px;justify-items:center';
        Array.prototype.forEach.call(ps,function(p){p.style.cssText='width:100%;max-width:64px;min-width:0';});}
      else{pa.style.cssText='display:flex;justify-content:center;gap:12px;flex-wrap:nowrap';
        Array.prototype.forEach.call(ps,function(p){p.style.cssText='flex:0 1 '+z+'px;min-width:0';});}})();
    box.append(sb);
    rings.forEach(function(r,i){fillRing(r[0],r[1],r[2],i*120,still);});
    if(window.I18N&&I18N.after)try{I18N.after();}catch(e){}
  }
  function pick(n){chosen=n;
    try{sessionStorage.setItem('bl-book',String(n));}catch(e){}
    try{localStorage.setItem(key,String(n));}catch(e){}
    render();if(o.onChange)o.onChange(n);}
  render();
  if(!es){function onLg(){if(!box.isConnected){window.removeEventListener('langchange',onLg);window.removeEventListener('uilang',onLg);return;}render(true);}
    window.addEventListener('langchange',onLg);window.addEventListener('uilang',onLg);}
  if(o.sb){try{o.sb.from('certificates').select('id,student_name,stage,hours,exam_pct,distinction,completed_on').then(function(r){CERTS=(r&&!r.error&&r.data)||[];if(CERTS.length)render(true);},function(){});}catch(e){}
  try{var q=(window.Gate&&Gate.once)?Gate.once('level_tests',function(){var x=o.sb.from('level_tests').select('stage,taken_at,score,total,passed');return uid?x.eq('user_id',uid):x;}):o.sb.from('level_tests').select('stage,taken_at,score,total,passed');
    q.then(function(r){LT=(r&&!r.error&&r.data)||[];render(true);},function(){});}catch(e){}}
  return {start:function(n){var sv=0;try{sv=parseInt(sessionStorage.getItem('bl-book'),10);}catch(e){}if(!(sv>=1&&sv<=real)&&n>=1&&n<=real)chosen=n;render(true);},refresh:function(){render(true);},chosen:function(){return chosen;},real:real,hrefFor:function(a,n){return href(a,n||chosen);}};
}
window.Book={mount:mount};
})();
