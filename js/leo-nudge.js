/* Britland Academy: Leo starts a conversation. A strip at the top of the home screen (his face, one sentence, one button),
   about one subject only, at most once a day, and never after the student has sent him to sleep that day.
   The sentence is always in Portuguese; the button follows the chosen language. */
(function(){
var W=window,D=document;
function key(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function put(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function dm(s){return s.slice(8,10)+'/'+s.slice(5,7);}
function rows(q){return Promise.resolve(q).then(function(r){return (r&&!r.error&&r.data)||[];},function(){return [];});}
var BTN={meet:['Let’s go!','Vamos!','¡Vamos!'],warm:['Warm up','Aquecer','Calentar'],pay:['View','Ver','Ver'],make:['Book','Marcar','Reservar'],go:['Practise','Praticar','Practicar']};
function btn(k){var l=(W.I18N&&W.I18N.lang)||get('callan-lang-ui')||'en';return BTN[k][l==='pt'?1:l==='es'?2:0];}
/* subjects in order of importance; the first one that applies wins */
function lesson(sb,uid,now){var end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+2);
  return rows(sb.from('lessons').select('start_at').eq('user_id',uid).gte('start_at',now.toISOString()).lt('start_at',end.toISOString()).order('start_at').limit(1)).then(function(r){
    if(!r.length)return null;var d=new Date(r[0].start_at),h=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
    return {text:'Sua aula é <b>'+(key(d)===key(now)?'hoje':'amanhã')+' às '+h+'</b>. Quer aquecer antes?',btn:'warm',url:'leo.html?mode=warmup'};});}
function payment(sb,uid,now){var t=key(now),lim=key(new Date(now.getFullYear(),now.getMonth(),now.getDate()+3));
  return rows(sb.from('subs').select('id').eq('user_id',uid).eq('active',true)).then(function(s){
    if(!s.length)return null;
    return rows(sb.from('charges').select('due_date').in('sub_id',s.map(function(x){return x.id;})).is('paid_on',null).lte('due_date',lim).order('due_date').limit(1)).then(function(c){
      if(!c.length)return null;var d=c[0].due_date;
      return {text:d<t?'Sua mensalidade de <b>'+dm(d)+'</b> está em aberto.':'Sua mensalidade vence <b>'+(d===t?'hoje':'em '+dm(d))+'</b>.',btn:'pay',url:'account.html#payments'};});});}
function makeup(sb,uid,now){var t=key(now);
  return rows(sb.from('class_credits').select('use_until').eq('user_id',uid).is('made_up_at',null).is('used_event',null)).then(function(r){
    var n=r.filter(function(c){return !c.use_until||c.use_until>=t;}).length;
    return n?{text:'Você tem <b>'+(n===1?'uma aula a repor':n+' aulas a repor')+'</b>. Vamos marcar?',btn:'make',url:'leo.html?act=makeup'}:null;});}
function practice(sb,uid,now){
  return rows(sb.from('activity').select('day').eq('user_id',uid).order('day',{ascending:false}).limit(1)).then(function(r){
    if(!r.length)return null;var n=Math.round((new Date(key(now)+'T12:00:00')-new Date(r[0].day+'T12:00:00'))/86400000);
    return n>=3?{text:'Faz <b>'+n+' dias</b> que você não pratica. Vamos fazer um exercício rápido?',btn:'go',url:'exercises.html'}:null;});}
/* Leo wants to meet the student: asks for what is missing in the record (js/leo-meet.js); first time, then once a week */
function meet(sb,uid,now){return new Promise(function(y){
  function go(){W.LeoMeet.due(sb,uid,now).then(function(m){if(!m)return y(null);y({text:m.text,btn:'meet',stay:1,run:function(){W.LeoMeet.open({sb:sb,uid:uid,profile:m.profile,missing:m.missing,n:m.n});}});},function(){y(null);});}
  if(W.LeoMeet)return go();var s=D.createElement('script');s.src=(W.BL_BASE||'')+'js/leo-meet.js?v='+(W.BL_VERSION||'1');s.onload=go;s.onerror=function(){y(null);};D.head.appendChild(s);});}
function pick(sb,uid,now){return [meet,lesson,payment,makeup,practice].reduce(function(p,f){return p.then(function(m){return m||f(sb,uid,now);});},Promise.resolve(null));}
function shown(sel){return Array.prototype.some.call(D.querySelectorAll(sel),function(e){if(!e.getClientRects().length)return false;var s=getComputedStyle(e);return s.visibility!=='hidden'&&s.opacity!=='0';});}
function busy(){return D.hidden||shown('#bl-pn,.dz-pop,[role="dialog"],.lf-wrap:not(.hidden),.lf-bub:not(.closed)');}
function css(){if(D.getElementById('leo-nudge-css'))return;var s=D.createElement('style');s.id='leo-nudge-css';
  s.textContent='.ln{position:fixed;left:12px;right:12px;margin:0 auto;max-width:460px;z-index:99955;display:flex;align-items:center;gap:9px;background:#132a5a;color:#fff;border:1.5px solid #c59b38;border-radius:999px;padding:8px 8px 8px 8px;font:600 0.9688rem/1.35 FreeSet,Arial,sans-serif;box-shadow:0 10px 28px rgba(19,42,90,.28);animation:ln-in .35s ease-out both;transition:opacity .25s,transform .25s}'
  +'.ln img{width:42px;height:42px;border-radius:50%;flex:none}.ln span{flex:1;min-width:0}.ln b{font-weight:800;color:inherit}'
  +'.ln a{flex:none;background:#c59b38;color:#fff!important;text-decoration:none!important;border-radius:999px;padding:9px 14px;font-weight:700}'
  +'.ln button{flex:none;width:28px;height:28px;padding:6px;border:0;border-radius:50%;background:transparent;color:#aebbd8;cursor:pointer}.ln button svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}'
  +'.ln.out{opacity:0;transform:translateY(-12px)}@keyframes ln-in{from{opacity:0;transform:translateY(-12px)}}@media(prefers-reduced-motion:reduce){.ln{animation:none;transition:none}}html.fx-off .ln{animation:none}';
  D.head.appendChild(s);}
function show(m,o){css();var n=D.createElement('div');n.className='ln';n.setAttribute('role','status');n.setAttribute('data-noi18n','1');
  n.innerHTML='<img alt="Leo" src="'+(W.BL_BASE||'')+'img/leo/icon.png"><span>'+m.text+'</span><a href="'+(m.url||'#')+'">'+btn(m.btn)+'</a><button type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  var r=o.bell&&o.bell.getBoundingClientRect();n.style.top=Math.max(12,r?r.bottom+10:12)+'px';
  var tm=0;function bye(){clearTimeout(tm);if(!n.parentNode)return;n.classList.add('out');setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n);},260);}
  n.querySelector('button').onclick=bye;if(m.run)n.querySelector('a').onclick=function(e){e.preventDefault();bye();m.run();};if(o.bell)o.bell.addEventListener('click',bye,{once:true});
  D.body.appendChild(n);if(!m.stay)tm=setTimeout(bye,15000);}
W.LeoNudge={
  /* o: {sb, bell} */
  init:function(o){
    if(!/(^|\/)(index\.html)?$/.test(location.pathname)||!o.sb||!o.sb.auth)return;
    o.sb.auth.getSession().then(function(s){
      var u=s&&s.data&&s.data.session&&s.data.session.user;if(!u)return;
      var mine='bl-leo-nudge-'+u.id,tries=0;
      function ok(){var t=key(new Date());return get(mine)!==t&&get('bl-leo-slept')!==t;}
      function run(){
        if(!ok())return;
        if(busy()){if(++tries<6)setTimeout(run,6000);return;}
        pick(o.sb,u.id,new Date()).then(function(m){if(!m||!ok()||busy())return;put(mine,key(new Date()));show(m,o);});
      }
      /* test account: the record's button opens the conversation straight away */
      if(/[?&]meet=1/.test(location.search)){try{history.replaceState(null,'',location.pathname);}catch(e){}setTimeout(function(){meet(o.sb,u.id,new Date()).then(function(m){if(m)m.run();});},1200);return;}
      setTimeout(run,o.delay!=null?o.delay:4000);
    },function(){});
  },
  day:key
};
})();
