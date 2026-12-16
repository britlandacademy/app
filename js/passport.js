/* Britland: visual "passaporte", tela inicial. Carregado por js/gate.js (BLSkin) só quando o visual está ligado neste aparelho.
   Ligar: abrir qualquer página com ?passaporte=1 · Ou pelo menu do perfil (conta do professor). Desligar: ?passaporte=0, o menu ou o botão no fim da tela inicial.
   Usa só dados que a página já tem (window.BL_CTX) ou já pede (my_streak, lessons, level_tests, certificates). */
(function(){
'use strict';
var H=document.documentElement,ES=/\/espanol(\/|$)/.test(location.pathname),B=window.BL_BASE||'';
var hi=document.getElementById('hi'),main=document.getElementById('main');
if(!hi||!main||!document.getElementById('streak'))return;
var TX={
 en:{stage:'Stage',lesson:'Lesson',streak:'Streak',d1:'{n} day',dn:'{n} days',next:'Next class',none:'Not booked',stamps:'Your stamps',passed:'Passed',fin:'Finished',skip:'Skipped',of:'{a} of {b}',start:'Start {x}',all:'Read the lessons',up:'Next',test:'You are using the passport look.',off:'Back to the current look'},
 pt:{stage:'Stage',lesson:'Lição',streak:'Ofensiva',d1:'{n} dia',dn:'{n} dias',next:'Próxima aula',none:'Não marcada',stamps:'Seus carimbos',passed:'Aprovado',fin:'Concluído',skip:'Pulado',of:'{a} de {b}',start:'Começar {x}',all:'Ler as lições',up:'Próximo',test:'Você está usando o visual passaporte.',off:'Voltar ao visual atual'},
 es:{stage:'Etapa',lesson:'Lección',streak:'Racha',d1:'{n} día',dn:'{n} días',next:'Próxima clase',none:'Sin reservar',stamps:'Tus sellos',passed:'Aprobado',fin:'Terminado',skip:'Saltado',of:'{a} de {b}',start:'Empezar {x}',all:'Leer las lecciones',up:'Siguiente',test:'Estás usando el diseño de pasaporte.',off:'Volver al diseño actual'}};
function lang(){if(ES)return 'es';var l=(window.I18N&&I18N.lang)||'en';return TX[l]?l:'en';}
function t(k,o){var s=TX[lang()][k];for(var x in (o||{}))s=s.replace('{'+x+'}',o[x]);return s;}
function loc(){return {en:'en-GB',pt:'pt-BR',es:'es'}[lang()];}
function el(g,c,x){var e=document.createElement(g);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function day(d){try{return new Date(d).toLocaleDateString(loc(),{day:'numeric',month:'short',year:'numeric'}).replace(/ de /g,' ').replace(/\./g,'');}catch(e){return '';}}
var D={streak:null,next:undefined,lt:[],cert:[],plan:null},C=null,first=true;

var cover=el('section','pp-cover'),sh=new Image(),id=el('section','pp-id'),stamps=el('section','pp-st'),off=el('div','pp-off'),ph=el('div','pp-ph');
sh.src=B+(ES?'img/britland-shield-es.svg':'img/britland-shield.svg');sh.alt='';cover.append(sh);
if(window.BLWordmark)cover.append(BLWordmark({center:true}));
[id,stamps,off].forEach(function(x){x.setAttribute('data-noi18n','1');});
ph.setAttribute('aria-hidden','true');

function stages(){return window.STAGES||[];}
function realSt(){var r=1;stages().forEach(function(s,i){if(Math.max(C.upto,1)>=s[0])r=i+1;});return r;}
function task(){try{var k=window.BL_TASK&&BL_TASK(D.plan);return k&&k.items?k:null;}catch(e){return null;}}
function taskName(n){var m=/^(.*?)\s*·\s*(?:Lesson|Lecci[oó]n)\s+(\d+)$/.exec(String(n||''));return m?m[1]+' '+m[2]:String(n||'').replace(/\s*·\s*/g,' ');}

function drawId(){
  var k=task(),nx=k&&k.items.filter(function(x){return !x.done;})[0],p=C.profile||{},dl=el('dl');
  var nextTx=D.next===undefined?'…':t('none');
  if(D.next)try{nextTx=new Date(D.next).toLocaleString(loc(),{weekday:'short',hour:'2-digit',minute:'2-digit'}).replace(/\./g,'');nextTx=nextTx.charAt(0).toUpperCase()+nextTx.slice(1);}catch(e){}
  [[t('stage'),C.upto?realSt():'—'],[t('lesson'),(k&&k.L)||C.upto||'—'],[t('streak'),D.streak==null?'…':t(D.streak===1?'d1':'dn',{n:D.streak})],[t('next'),nextTx]].forEach(function(f){
    var d=el('div');d.append(el('dt','',f[0]),el('dd','',f[1]));dl.append(d);});
  var go=el('a','pp-go',nx?t('start',{x:taskName(nx.name)}):t('all'));go.href=nx?nx.href:((k&&k.allHref)||'lessons.html');
  var r=el('div','pp-idr'),tx=el('div','pp-idt');tx.append(el('h2','',p.name||''),dl);r.append(ph,tx);
  id.textContent='';id.append(r);
  if(window.matchMedia&&matchMedia('(min-width:720px)').matches)tx.append(go);else id.append(go);
}

/* --- carimbos: só os Stages liberados (regra da casa), mais o próximo, apagado --- */
var INK=['--pp-s1','--pp-s2','--pp-s3','--pp-s4'],ROT=[-9,6,-5,8,-7,5];
var FR=['<circle cx="75" cy="75" r="70" stroke-width="4"/><circle cx="75" cy="75" r="62" stroke-width="1.5"/>',
 '<rect x="6" y="18" width="138" height="114" rx="10" stroke-width="4"/><rect x="13" y="25" width="124" height="100" rx="6" stroke-width="1.5"/>',
 '<path d="M44 6h62l38 38v62l-38 38H44L6 106V44z" stroke-width="4" stroke-linejoin="round"/><path d="M47 14h56l33 33v56l-33 33H47L14 103V47z" stroke-width="1.5" stroke-linejoin="round"/>'];
function tx(y,z,s,c){return '<text x="75" y="'+y+'" font-size="'+z+'"'+(c?' class="'+c+'"':'')+'>'+s+'</text>';}
function svg(i){return '<svg viewBox="0 0 150 150" aria-hidden="true">'+i+'</svg>';}
function info(n){
  var ats=(C.attempts||[]),r=stages()[n-1],last=0,any=false,L={},cl=(window.BL_COURSE&&BL_COURSE.checkLessons)||null;
  ats.forEach(function(a){if(a.l<r[0]||a.l>r[1])return;any=true;if(a.k==='check'){L[a.l]=1;if(a.at>last)last=a.at;}});
  var c=D.cert.filter(function(x){return +x.stage===n;})[0],l=D.lt.filter(function(x){return +x.stage===n&&x.passed&&x.taken_at;})[0];
  return {done:Object.keys(L).length,total:cl?cl.filter(function(x){return x>=r[0]&&x<=r[1];}).length:(r[1]-r[0]+1),last:last,any:any,pass:c?c.completed_on:(l?l.taken_at:null)};
}
function drawStamps(){
  if(!D.ready)return;   /* espera provas e certificados, para o carimbo cair uma vez só e já certo */
  stamps.textContent='';if(!C.upto||!stages().length){stamps.hidden=true;return;}
  stamps.hidden=false;
  var real=realSt(),g=el('div','pp-sg'),mk=0,tot=Math.min(stages().length,real+1);
  if(tot>4)g.classList.add('many');
  for(var n=1;n<=tot;n++){
    var ghost=n>real,a=el(ghost?'div':'a','pp-s'),st='',lab=t('stage')+' '+n+': ',fz=n>9?40:44;
    if(ghost){a.classList.add('ghost');lab+=t('up');
      a.innerHTML=svg('<rect x="13" y="25" width="124" height="100" rx="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 6"/>'+tx(58,14,t('stage'))+tx(102,40,n,'n'));}
    else{
      a.href='check.html?stage='+n;var f=info(n),isDone=f.pass||(n<real&&f.done>=f.total);
      a.style.setProperty('--c','var('+INK[(n-1)%4]+')');
      if(isDone){st=t(f.pass?'passed':'fin');var dt=day(f.pass?(String(f.pass).length===10?f.pass+'T12:00:00':f.pass):f.last);lab+=st+' '+dt;
        a.classList.add('mk');a.style.setProperty('--r',ROT[(n-1)%6]+'deg');a.style.setProperty('--i',mk++);
        a.innerHTML=svg('<g fill="none" stroke="currentColor">'+FR[(n-1)%3]+'</g>'+tx(46,14,t('stage'))+tx(86,fz,n,'n')+tx(104,12.5,st)+tx(118,11,dt));}
      else if(n<real&&!f.any){lab+=t('skip');a.classList.add('ghost');a.style.removeProperty('--c');
        a.innerHTML=svg('<circle cx="75" cy="75" r="62" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 6"/>'+tx(48,14,t('stage'))+tx(90,fz,n,'n')+tx(109,13,t('skip')));}
      else{st=t('of',{a:f.done,b:f.total});lab+=st;a.style.setProperty('--c','var(--pp-ink)');
        var L=2*Math.PI*62,q=Math.max(0,Math.min(1,f.total?f.done/f.total:0));
        a.innerHTML=svg('<circle cx="75" cy="75" r="62" fill="none" stroke="currentColor" opacity=".45" stroke-width="2" stroke-dasharray="5 6"/>'+(q?'<circle cx="75" cy="75" r="62" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="'+(L*q).toFixed(1)+' '+L.toFixed(1)+'" transform="rotate(-90 75 75)"/>':'')+tx(48,14,t('stage'))+tx(90,fz,n,'n')+tx(109,13,st));}
    }
    if(ghost){a.setAttribute('role','img');}a.setAttribute('aria-label',lab);g.append(a);
  }
  if(first&&mk){var seen=false;try{seen=sessionStorage.getItem('pp-land')==='1';sessionStorage.setItem('pp-land','1');}catch(e){}if(!seen){g.classList.add('land');setTimeout(function(){g.classList.remove('land');},2600);}first=false;}
  stamps.append(el('h2','pp-h',t('stamps')),g);
}
/* números à direita de cada linha: só "30 de 70", tirado do texto que a página já calculou */
function drawRows(){
  var R={};Array.prototype.forEach.call(main.querySelectorAll('.grid a.card .pr small'),function(sm){
    var raw=sm.dataset.raw||'',m=/(\d+) (?:of|de) (\d+)/.exec(raw)||/^(\d+)/.exec(raw),art=sm.closest('a.card').getAttribute('data-art');
    if(!m)return;if(/checks done|repaso/i.test(raw))art='ck';else if(/sections done/i.test(raw))art='wb';   /* o rótulo diz de qual atividade é o número */
    R[art]=m[2]?t('of',{a:m[1],b:m[2]}):m[1];});
  if(!R.wb&&main.querySelector('.grid a.card[data-art="wb"]')&&C.upto){var W={},w;(C.attempts||[]).forEach(function(x){if(x.k==='ex'&&/^wb/.test(x.e))W[x.e]=1;});w=Object.keys(W).length;R.wb=t('of',{a:w,b:Math.max(C.upto*4,w)});}
  Array.prototype.forEach.call(main.querySelectorAll('.grid a.card[data-art]'),function(a){var k=a.getAttribute('data-art'),n=a.querySelector('.pp-n');
    if(!R[k]){if(n)n.remove();return;}if(!n){n=el('i','pp-n');n.setAttribute('data-noi18n','1');a.querySelector('.tt').append(n);}n.textContent=R[k];});
}
function drawOff(){off.textContent='';var b=el('button','',t('off'));b.type='button';b.addEventListener('click',function(){BLSkin.set(false);location.href=location.pathname;});off.append(el('span','',t('test')),b);}
function draw(){if(!C)return;drawId();drawStamps();drawRows();drawOff();}
function ready(){if(D.ready)return;D.ready=true;drawStamps();}

function place(){
  H.classList.add('pp-home');
  var q=function(s){return main.querySelector(s);},head=q('.head'),grid=q('.grid');
  main.prepend(cover,id,stamps);
  if(head)stamps.after(head);
  if(grid)(head||stamps).after(grid);            /* atividades logo depois da ofensiva */
  main.append(off);
}
function once(k,fn){return (Gate.once?Gate.once(k,fn):fn());}
function data(){
  var sb=Gate.sb,uid=C.user&&C.user.id,ok=function(f){return function(r){if(r&&!r.error)f(r.data);drawId();};},no=function(){},left=2,
    got=function(f){return function(r){if(f&&r&&!r.error)f(r.data);if(D.ready)drawStamps();else if(--left<=0)ready();};};
  setTimeout(ready,1500);
  try{once('my_streak',function(){return sb.rpc('my_streak');}).then(ok(function(d){D.streak=(d&&d.cur)||0;}),no);}catch(e){}
  try{once('level_tests',function(){return sb.from('level_tests').select('stage,taken_at,score,total,passed').eq('user_id',uid);}).then(got(function(d){D.lt=d||[];}),got());}catch(e){}
  try{sb.from('certificates').select('stage,completed_on').eq('user_id',uid).then(got(function(d){D.cert=d||[];}),got());}catch(e){}
  try{sb.from('lessons').select('start_at').eq('user_id',uid).gte('end_at',new Date().toISOString()).order('start_at').limit(1).then(function(r){D.next=(r&&r.data&&r.data[0]&&r.data[0].start_at)||null;drawId();},function(){D.next=null;drawId();});}catch(e){D.next=null;}
  try{sb.from('plan_progress').select('lesson,data').eq('user_id',uid).maybeSingle().then(ok(function(d){D.plan=d;}),no);}catch(e){}
  var n=0;(function go(){if(window.Profile&&Profile.ready)Profile.ready().then(function(){Profile.paint(ph,(C.profile&&C.profile.avatar)||'',uid);});else if(n++<40)setTimeout(go,150);})();
}
function start(){if(C||!window.BL_CTX||!H.classList.contains('pp'))return;C=window.BL_CTX;if(H.classList.contains('bl-mg')||document.body.classList.contains('bl-mg'))return;place();draw();data();}
/* o voo animado do cartão até a página seguinte não combina com linhas: navegação direta */
window.addEventListener('click',function(e){if(H.classList.contains('pp')&&e.target&&e.target.closest&&e.target.closest('.grid a.card'))e.stopImmediatePropagation();},true);
window.addEventListener('langchange',draw);window.addEventListener('uilang',draw);
if(window.BL_CTX)start();else window.addEventListener('bl:ctx',start);
})();
