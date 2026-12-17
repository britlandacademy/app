/* Painel do professor > Inicio > Pendencias: respostas da confirmacao semanal (weekly_confirm) e sugestoes dos alunos (class_suggestions).
   PendingAdmin.mount(box,{sb,profiles,go,onCount}) desenha; PendingAdmin.reload() busca de novo e devolve uma Promise. */
(function(){
'use strict';
var O=null,BOX=null,R=[],S=[],L={},SEL={},BUSY=false,MSG='',TZ='America/Sao_Paulo',SEQ=0;
var IC={song:'<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',video:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M10.2 9.4v5.2l4.4-2.6z"/>',
 film:'<rect x="3.5" y="9.5" width="17" height="10" rx="2"/><path d="M3.8 9.5l-.6-3.8 15.4-2.4.6 3.8M8 7.1l1.6 2.4M12.6 6.3l1.6 2.4"/>',series:'<rect x="3" y="5.5" width="18" height="12" rx="2.5"/><path d="M8 21h8M12 17.5V21"/>',
 podcast:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',text:'<path d="M6 3.5h9l3 3v14H6z"/><path d="M9 8h3M9 11.5h6M9 15h6"/>',
 game:'<rect x="3" y="8" width="18" height="9" rx="4.5"/><path d="M8 10.8v3.4M6.3 12.5h3.4"/>',activity:'<path d="M4 20.5h16"/><path d="M4 18l1-3.5L15.5 4a2 2 0 013 3L8 17.5z"/>'};
var KN={song:'Música',video:'Vídeo',film:'Filme',series:'Série',podcast:'Podcast',text:'Leitura',game:'Jogo',activity:'Atividade'};
var CSS='.pd-a .ag-row{flex-direction:column;align-items:stretch!important;gap:8px;flex-wrap:nowrap!important}.pd-a h2{margin:18px 0 8px;scroll-margin-top:70px}'+
'.pd-a .hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pd-a .hd b{font-size:1.06rem}.pd-a .tm{margin-left:auto;color:var(--muted);font-size:.82rem}'+
'.pd-a .tag{border-radius:99px;padding:3px 10px;font-size:.76rem;font-weight:700}.pd-a .no{background:var(--bad-bg);color:var(--bad)}.pd-a .un{background:var(--warn-bg);color:var(--warn)}'+
'.pd-a .q{white-space:pre-line;overflow-wrap:anywhere;max-height:200px;overflow:auto;padding:4px 12px;border-left:3px solid #c9a23a;line-height:1.45}.pd-a .sl{color:var(--muted);font-size:.88rem;overflow-wrap:anywhere}'+
'.pd-a .bt{display:flex;gap:8px;flex-wrap:wrap}.pd-a .bt .ag-btn{flex:0 1 auto;min-height:44px;line-height:1.2;padding:8px 18px;border-radius:99px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}'+
'.pd-a .lk{display:flex;align-items:center;gap:12px;min-width:0}.pd-a .lk>div{min-width:0}.pd-a .ic{width:42px;height:42px;border-radius:12px;background:rgba(201,162,58,.18);color:var(--warn);display:grid;place-items:center;flex:none}.pd-a .ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.pd-a .ch{display:flex;gap:8px;flex-wrap:wrap}.pd-a .ch button{min-height:44px;padding:6px 14px;border-radius:99px;border:1px solid var(--line);background:transparent;color:inherit;font:inherit;cursor:pointer}.pd-a .ch button[aria-pressed="true"]{border:2px solid #c9a23a;background:rgba(201,162,58,.18);font-weight:700}'+
'.pd-a .ms{margin:12px 0 0;font-weight:600}';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function fmt(iso){var p=new Intl.DateTimeFormat('pt-BR',{timeZone:TZ,weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(iso)),g=function(t){return (p.filter(function(x){return x.type===t;})[0]||{}).value||'';};return g('weekday').replace('.','')+' '+g('day')+'/'+g('month')+', '+g('hour')+':'+g('minute');}
function brDay(d){return new Date(d).toLocaleDateString('en-CA',{timeZone:TZ});}
function names(ids){var P=O.profiles();return ids.map(function(i){var p=P.filter(function(x){return x.id===i;})[0];return p?(p.name||p.email||'Aluno').split(' ')[0]:'Aluno';}).join(' e ');}
function ask(t,o){return window.BL_DLG?BL_DLG.confirm(t,o):Promise.resolve(false);}
function btn(t,alt,fn){var b=el('button','ag-btn'+(alt?' alt':''),t);b.type='button';b.disabled=BUSY;b.onclick=fn;return b;}
function say(t){MSG=t;draw();}
function fail(e){var k=e&&(e.error||e.message||e);BUSY=false;
 var T={resolved:'Esse item já foi resolvido.',gone:'Essa aula não está mais na agenda.',past:'Essa aula já começou.',not_found:'Essa resposta não existe mais.',not_connected:'A Google Agenda não está conectada.'};
 return load().then(function(){say(T[k]||'Não deu certo. Tente de novo.');});}
function done(t){BUSY=false;return load().then(function(){say(t);if(O.onDone)O.onDone();});}
function call(body,ok){BUSY=true;draw();return Promise.resolve(O.sb.functions.invoke('weekly-resolve',{body:body})).then(function(r){var d=r&&r.data;if(d&&d.ok)return done(ok(d));return fail(d||r&&r.error);},fail);}
function upd(t,id,v,txt){BUSY=true;draw();return Promise.resolve(O.sb.from(t).update(v).eq('id',id)).then(function(r){return r&&r.error?fail(r.error):done(txt);},fail);}

/* aulas futuras da semana da resposta, uma por evento da agenda */
function lessonsOf(c){return L[c.id]||[];}
function askNew(c){var ev=lessonsOf(c),x=null;
 if(ev.length){x=ev.length===1?ev[0]:ev.filter(function(e){return e.k===SEL[c.id];})[0];if(!x){say('Escolha qual aula não vai acontecer.');return;}}
 var t=x?'A aula de '+fmt(x.at)+' ('+names(x.ids)+') sai da agenda. '+(x.ids.length>1?'Cada aluno ganha':'O aluno ganha')+' 1 aula a repor e recebe um aviso para escolher outro horário.':'Essa aula ainda não está na agenda. '+names(c.uids)+' vai receber um aviso para escolher o horário no app.';
 ask(t,{title:'Pedir novo horário?',ok:'Pedir novo horário',cancel:'Voltar'}).then(function(y){if(y)call({action:'ask',id:c.id,event:x?x.k:undefined},function(){return x?'Aula retirada da agenda e aviso enviado.':'Aviso enviado.';});});}
function confirmIt(c){var n=newSlots(c),t=n.length?'As aulas propostas vão para a agenda: '+n.map(function(s){return fmt(s.start);}).join('; ')+'.':'A resposta fica registrada como confirmada.';
 ask(t,{title:'O aluno confirmou?',ok:'Sim, confirmou',cancel:'Voltar'}).then(function(y){if(y)call({action:'confirm',id:c.id},function(d){var m=(d.made||[]).length,b=d.busy||[];
  return (m?(m>1?m+' aulas criadas na agenda.':'Aula criada na agenda.'):b.length?'':'Confirmação registrada.')+(b.length?' Não criei '+b.join('; ')+', porque já existe aula nesse horário.':'');});});}
function newSlots(c){return c.kind==='none'&&!c.created_lessons?(c.slots||[]).filter(function(s){return new Date(s.start)>new Date();}):[];}

function replyCard(c){var no=c.reply_class==='declined',r=el('div','ag-row'),h=el('div','hd');
 h.appendChild(el('b','',c.target));h.appendChild(el('span','tag '+(no?'no':'un'),no?'Não vai poder':'Não entendi'));h.appendChild(el('span','tm',fmt(c.replied_at||c.created_at)));r.appendChild(h);
 r.appendChild(el('div','q',c.reply_text||'Sem texto'));
 var ev=lessonsOf(c),ns=newSlots(c);
 if(ev.length>1&&no){r.appendChild(el('div','sl','Qual aula não vai acontecer?'));var w=el('div','ch');ev.forEach(function(e){var b=el('button','',fmt(e.at));b.type='button';b.setAttribute('aria-pressed',String(SEL[c.id]===e.k));b.onclick=function(){SEL[c.id]=e.k;MSG='';draw();};w.appendChild(b);});r.appendChild(w);}
 else r.appendChild(el('div','sl',ev.length?(ev.length>1?'Aulas da semana: ':'Aula da semana: ')+ev.map(function(e){return fmt(e.at);}).join(' · '):ns.length?'Horário proposto, ainda fora da agenda: '+ns.map(function(s){return fmt(s.start);}).join(' · '):'Nenhuma aula futura nessa semana'));
 var b=el('div','bt');
 if(no){b.appendChild(btn('Pedir novo horário',false,function(){askNew(c);}));b.appendChild(btn('Abrir a agenda',true,function(){O.go('agenda');}));}
 else{b.appendChild(btn('Confirmou',false,function(){confirmIt(c);}));b.appendChild(btn('Não vai poder',true,function(){upd('weekly_confirm',c.id,{reply_class:'declined',status:'declined'},'Marcado como "não vai poder".');}));}
 b.appendChild(btn('Já resolvi',true,function(){upd('weekly_confirm',c.id,{resolved_at:new Date().toISOString()},'Item resolvido.');}));
 r.appendChild(b);return r;}
function sugUrl(x){if(/^https?:\/\//i.test(x.title))return x.title;if(x.kind==='activity')return '';return (/^(song|video|film|series)$/.test(x.kind)?'https://www.youtube.com/results?search_query=':'https://www.google.com/search?q=')+encodeURIComponent(x.title);}
function sugCard(x){var r=el('div','ag-row'),k=el('div','lk'),i=el('span','ic'),t=el('div'),lk=/^https?:\/\//i.test(x.title),host='';
 if(lk)try{host=new URL(x.title).hostname.replace(/^www\./,'');}catch(e){}
 i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[x.kind]||IC.activity)+'</svg>';
 t.appendChild(el('b','',lk?(KN[x.kind]||'Link')+(/youtu/.test(host)?' do YouTube':host?' de '+host:''):x.title));
 t.appendChild(el('div','sl',(x.by_name||'Aluno')+' · '+(lk?'':(KN[x.kind]||'')+' · ')+'par. '+x.par_from+(x.par_to!==x.par_from?' a '+x.par_to:'')));
 k.appendChild(i);k.appendChild(t);r.appendChild(k);var b=el('div','bt');
 b.appendChild(btn('Aprovar',false,function(){upd('class_suggestions',x.id,{status:'approved'},'Sugestão aprovada. Os alunos já podem ver.');}));
 b.appendChild(btn('Recusar',true,function(){upd('class_suggestions',x.id,{status:'rejected'},'Sugestão recusada.');}));
 var u=sugUrl(x);if(u){var a=el('a','ag-btn alt',lk?'Abrir':'Procurar');a.href=u;a.target='_blank';a.rel='noopener';b.appendChild(a);}
 r.appendChild(b);return r;}
function draw(){if(!BOX)return;BOX.textContent='';BOX.className='pd-a';
 var m=el('p','ms',MSG);m.setAttribute('role','status');m.hidden=!MSG;BOX.appendChild(m);
 if(R.length){var h=el('h2','','Respostas da confirmação semanal ('+R.length+')');h.id='pdResp';BOX.appendChild(h);R.forEach(function(c){BOX.appendChild(replyCard(c));});}
 if(S.length){var g=el('h2','','Sugestões dos alunos ('+S.length+')');g.id='pdSug';BOX.appendChild(g);S.forEach(function(x){BOX.appendChild(sugCard(x));});}
 BOX.hidden=!R.length&&!S.length&&!MSG;}
function load(){var my=++SEQ,wk=new Date(Date.now()-6*864e5);
 var q=function(p){return Promise.resolve(p).then(function(r){return r&&!r.error?r.data||[]:null;},function(){return null;});};
 return Promise.all([
  q(O.sb.from('weekly_confirm').select('id,week_start,target,uids,kind,slots,reply_text,reply_class,replied_at,created_at,created_lessons').in('reply_class',['declined','unclear']).is('resolved_at',null).gte('week_start',brDay(wk)).order('replied_at',{ascending:false}).limit(40)),
  q(O.sb.from('class_suggestions').select('id,kind,title,by_name,par_from,par_to,created_at').eq('status','pending').eq('source','student').order('created_at',{ascending:false}).limit(60)),
  q(O.sb.from('lessons').select('id,user_id,start_at').gt('start_at',new Date().toISOString()).lt('start_at',new Date(Date.now()+21*864e5).toISOString()).order('start_at').limit(500))
 ]).then(function(v){if(my!==SEQ)return;if(v[0])R=v[0];if(v[1])S=v[1];
  if(v[2]){var by={};v[2].forEach(function(l){if(!l.user_id)return;var k=String(l.id).split(':')[0],e=by[k]||(by[k]={k:k,at:l.start_at,ids:[]});if(e.ids.indexOf(l.user_id)<0)e.ids.push(l.user_id);});
   L={};R.forEach(function(c){var a=c.week_start,z=brDay(new Date(a+'T12:00:00Z').getTime()+7*864e5);
    L[c.id]=Object.keys(by).map(function(k){return by[k];}).filter(function(e){var d=brDay(e.at);return d>=a&&d<z&&e.ids.some(function(i){return (c.uids||[]).indexOf(i)>-1;});}).sort(function(x,y){return x.at<y.at?-1:1;});});}
  draw();if(O.onCount)O.onCount(R.length+S.length);});}
window.PendingAdmin={mount:function(box,o){BOX=box;O=o;if(!document.getElementById('pd-css')){var s=el('style');s.id='pd-css';s.textContent=CSS;document.head.appendChild(s);}return load();},
 reload:function(){if(!BOX)return Promise.resolve();if(BUSY)return Promise.resolve();MSG='';return load();},
 empty:function(t){if(BOX&&!R.length&&!S.length)say(t);}};
})();
