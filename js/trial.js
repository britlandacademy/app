/* Painel do professor · cartao da aula experimental (evento "TN" na agenda), opcao A: quem e + roteiro + decisao.
   BL_TRIAL.is(titulo) · render(box,ev,deps,opts) · load(sb) · closed(aula) · mount(box,o) = retornos em Inicio > Pendencias. */
(function(W){
'use strict';
var D=document,TZ='America/Sao_Paulo',DAY=864e5,T={},LOADED=null,ZOOM='https://us06web.zoom.us/j/2447679341?pwd=U0xuSmU0ek15MGlEd0phWHdoMllUUT09';
var RECESS=[['2026-12-18','2027-01-10'],['2027-07-01','2027-07-11']]; /* manter igual a supabase/functions/gcal-trial */
var WD=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
/* Fluency e VIP primeiro; o Essential so entra em aula que ja existe com alunos de mensalidade baixa (seats); preco: tabela do app (pricing), menos o Fluency de 1 pessoa, que ainda nao esta nela */
var PL={'vip-intensive':{n:'VIP Intensive',k:3,vip:1,t:'3 aulas individuais por semana'},'fluency-1':{n:'Fluency Club',o:'Fluency Club · 1 pessoa',k:2,vip:1,t:'2 aulas individuais por semana'},'fluency-2':{n:'Fluency Club em dupla',o:'Fluency Club · 2 pessoas',k:2,t:'2 aulas por semana, você e mais 1 aluno do mesmo nível'},essential:{n:'Essential',o:'Essential · em turma que já existe',k:1,join:1,t:'1 aula por semana, em turma de até 4 alunos'}};
function priceOf(k,P){P=P||{};return k==='fluency-1'?(P.fluency1||{BRL:760,EUR:126,xfer:6.1}):k==='fluency-2'?P.dupla:(P.plans||{})[k];}
var S1=[[5,'Conversar em português','Objetivo, prazo e o que já tentou'],[5,'Explicar o método','Perguntas rápidas, ajuda na resposta e correção na hora'],[25,'Aula de verdade','Comece um pouco abaixo do teste e suba até travar'],[10,'Leitura e ditado','Curtos, para conhecer o ritmo da aula'],[5,'Fechar a aula 1','Diga o que vai bem, o que falta e confirme a aula 2']];
var S2=[[10,'Revisar a aula 1','Mostre que as respostas já saem mais rápido'],[20,'Conteúdo novo',''],[5,'Mostrar o app','Abram juntos a lição de hoje'],[15,'Fechar o plano','Caminho até o objetivo, um plano só e horários fixos']];
var I={ok:'<path d="M5 12l5 5 9-10"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',usr:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6 7-6M17 13v7M13.5 16.5h7"/>',pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>'};
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i]!=null)p.appendChild(typeof arguments[i]==='string'?D.createTextNode(arguments[i]):arguments[i]);return p;}
function ico(k,s){var e=el('span','tn-ic');e.innerHTML='<svg viewBox="0 0 24 24" width="'+(s||16)+'" height="'+(s||16)+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>';return e;}
function btn(t,go,fn,ic){var b=el('button','tn-b'+(go?' go':''));b.type='button';if(ic)b.appendChild(ico(ic));b.appendChild(D.createTextNode(t));b.onclick=fn;return b;}
function css(){if(D.getElementById('tn-css'))return;var s=el('style');s.id='tn-css';s.textContent=
'.tn-ic{display:inline-flex}.tn-tag{display:inline-block;vertical-align:3px;margin-left:6px;background:color-mix(in srgb,#c9a13b 18%,var(--surface));border:1px solid #c9a13b;border-radius:99px;padding:1px 11px;font-size:.78rem;font-weight:800}'+
'.tn-b.tn-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:2px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}.tn-b.tn-b.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.tn-b.tn-b.sm{min-height:32px;padding:0 12px;font-size:.78rem;letter-spacing:0;text-transform:none}.tn-b.tn-b:disabled{opacity:.6}'+
'.tn-s{display:flex;gap:12px;align-items:center;padding:8px 10px;border-radius:10px;margin-top:4px}.tn-s i{font-style:normal;width:28px;height:28px;border-radius:50%;border:2px solid #c9a13b;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.85rem;flex:none}.tn-s>div{flex:1;min-width:0}.tn-s b,.tn-s small{display:block}.tn-s small{color:var(--muted);font-size:.86rem}.tn-s em{font-style:normal;font-weight:700;font-size:.86rem;color:var(--muted);white-space:nowrap}.tn-s.done i{background:var(--ok);border-color:var(--ok);color:var(--card)}.tn-s.done>div,.tn-s.done em{opacity:.75}.tn-s.cur{background:color-mix(in srgb,#c9a13b 20%,transparent)}.tn-s.cur i{background:#c9a13b;color:#1a1405}'+
'.tn-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.tn-f .w{grid-column:1/-1}@media(max-width:560px){.tn-f{grid-template-columns:minmax(0,1fr)}}.tn-f label{display:grid;gap:3px;font-size:.8rem;color:var(--muted);font-weight:700;text-align:left}.tn-f input,.tn-f select,.tn-f textarea{width:100%;box-sizing:border-box;min-height:44px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:16px;font-weight:400}.tn-f textarea{min-height:210px;line-height:1.45;resize:vertical}'+
'.tn-sl{display:flex;gap:8px;align-items:center;margin-bottom:8px}.tn-sl select{flex:1.4}.tn-sl input{flex:1}.tn-a{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;margin-top:14px}.tn-m{color:var(--muted);font-size:.88rem;margin:8px 0 0;text-align:left;white-space:pre-line}.tn-m.bad{color:var(--bad)}'+
'.tn-ov{position:fixed;inset:0;z-index:9990;display:flex;align-items:flex-start;justify-content:center;padding:24px 14px;overflow:auto;background:rgba(5,10,24,.66)}.tn-d{box-sizing:border-box;width:min(600px,100%);margin:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:16px;padding:22px}.tn-d h3{margin:0 0 12px;font-size:1.25rem}'+
'.tn-l{border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:14px;background:var(--card);padding:12px 14px;margin:8px 0}.tn-l .tn-a{justify-content:flex-start;margin-top:10px}@media(max-width:560px){.tn-foot .tn-b{flex:1 1 100%}}';D.head.appendChild(s);}
function is(t){return /\bTN\b/.test(String(t||''));}
function nameOf(t){return String(t||'').replace(/[-–\s]*\bTN\b.*$/,'').replace(/[^\p{L}\p{M}'’.\- ]/gu,'').replace(/\s+/g,' ').trim()||'Aluno';}
function nrm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();}
function keyOf(t){return nrm(nameOf(t));}
function first(n){return String(n||'').trim().split(/\s+/)[0];}
function brDay(d){return new Date(d).toLocaleDateString('en-CA',{timeZone:TZ});}
function dm(d){return new Date(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:TZ});}
function hm(d,tz){return new Date(d).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:tz||TZ});}
function ek(l){return W.NextClass&&NextClass.evKey?NextClass.evKey(l.id,l.start_at):String(l.id).split(':')[0];}
function sw(c){return c==='es'?'Etapa ':'Estágio ';}
function split(s){return String(s||'').split(',').map(function(x){return x.trim();}).filter(Boolean);}
function join(a){return a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0]||'';}
function rows(q){return Promise.resolve(q).then(function(r){return r&&!r.error?r.data||[]:[];},function(){return [];});}
function load(sb,force){if(LOADED&&!force)return LOADED;return LOADED=Promise.resolve(sb.from('trials').select('*').order('updated_at',{ascending:false}).limit(300)).then(function(r){if(r&&r.error){LOADED=null;return T;}T={};((r&&r.data)||[]).forEach(function(x){T[x.key]=x;});return T;},function(){LOADED=null;return T;});}
function closed(l){if(!is(l.title))return false;var t=T[keyOf(l.title)];return !!(t&&t.closed&&t.closed[ek(l)]);}
function save(sb,t,v){var o=Object.assign({},v,{updated_at:new Date().toISOString()});
  var q=t.id?sb.from('trials').update(o).eq('id',t.id):sb.from('trials').upsert(Object.assign({key:t.key,name:t.name,title:t.title,course:t.course,user_id:t.user_id||null,placement_id:t.placement_id||null},o),{onConflict:'key'});
  return Promise.resolve(q.select('*').single()).then(function(r){if(r.error)throw r.error;Object.assign(t,r.data);T[t.key]=t;return t;});}
/* encerra a aula: vale para quem ainda nao tem conta; com conta, entra tambem no historico do aluno */
function close(sb,t,ev,st){if(new Date(ev.start_at)>Date.now())return Promise.resolve(t);var k=ek(ev),c=Object.assign({},t.closed||{});c[k]={s:st,at:ev.start_at};
  return save(sb,t,{closed:c}).then(function(){if(!t.user_id)return;return Promise.resolve(sb.from('class_log').upsert({event_key:k,user_id:t.user_id,class_start:ev.start_at,status:st,stage:t.stage||null,paragraph:t.par?String(t.par):null,last_word:t.last_word||null,note:'Aula experimental',updated_at:new Date().toISOString()})).then(function(r){if(r&&r.error)throw r.error;return sb.from('class_attendance').upsert({event_key:k,user_id:t.user_id,status:st==='missed'?'ns':'came',late_min:null,class_start:ev.start_at,updated_at:new Date().toISOString()});});})
  .then(function(){D.dispatchEvent(new CustomEvent('bl-class-closed'));return t;});}
function dlg(title){css();var o=el('div','tn-ov'),b=el('div','tn-d'),pv=D.activeElement;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',title);b.appendChild(el('h3','',title));o.appendChild(b);
  /* cc-ed: o painel nao redesenha nem recarrega com a janela aberta */
  var g=el('div','cc-ed');g.style.cssText='border:0;padding:0;display:block';b.appendChild(g);D.body.appendChild(o);
  function shut(){D.removeEventListener('keydown',esc);o.remove();if(pv&&pv.focus)try{pv.focus();}catch(e){}}function esc(e){if(e.key==='Escape'&&!D.querySelector('.bld-ov'))shut();}D.addEventListener('keydown',esc);
  setTimeout(function(){var f=b.querySelector('input,select,textarea,button');if(f)f.focus();},30);return {b:g,close:shut};}
function fld(l,i,w){var x=el('label',w?'w':'');x.appendChild(D.createTextNode(l));x.appendChild(i);return x;}
function inp(v,ty,ph){var i=el('input');i.type=ty||'text';i.value=v==null?'':v;if(ph)i.placeholder=ph;return i;}
function sel(o,v){var s=el('select');o.forEach(function(x){var q=el('option','',x[1]);q.value=x[0];s.appendChild(q);});s.value=v==null?'':String(v);if(s.selectedIndex<0)s.selectedIndex=0;return s;}
function stages(c){var a=[['','Escolher…']];for(var i=1;i<=(c==='es'?6:12);i++)a.push([String(i),sw(c)+i]);return a;}
function plans(){return [['','Escolher…']].concat(Object.keys(PL).map(function(k){return [k,PL[k].o||PL[k].n];}));}
function err(m,t){m.textContent=t;m.className='tn-m bad';}
function digits(c){var d=/@/.test(String(c||''))?'':String(c||'').replace(/\D/g,'');if(d.length<10)return '';return (d.length===10||d.length===11)&&!/^\s*\+/.test(c)?'55'+d:d;}
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);return Promise.reject();}

function notes(sb,t,ev,cands,done){
  var d=dlg('Anotações da aula'),f=el('div','tn-f'),past=new Date(ev.start_at)<=Date.now();
  var st=sel(stages(t.course),t.stage),pl=sel(plans(),t.plan),pa=inp(t.par,'number'),lw=inp(t.last_word),g=inp(t.goal,'text','Ex.: falar no trabalho'),s=inp(t.strengths,'text','Separe com vírgula'),n=inp(t.needs,'text','Separe com vírgula'),c=inp(t.contact,'text','Com código do país'),pt=null;
  if(cands.length){pt=sel([['','Sem teste vinculado']].concat(cands.map(function(p){return [p.id,p.name+' · '+(p.cefr||'?')+' · '+dm(p.created_at)];})),t.placement_id);f.appendChild(fld('Teste de nível',pt,1));}
  add(f,fld('Objetivo',g,1),fld('Vai bem em',s,1),fld('Precisa melhorar',n,1),fld(sw(t.course).trim()+' certo',st),fld('Plano a recomendar',pl),fld('Parou no parágrafo',pa),fld('Última palavra',lw),fld('WhatsApp',c,1));
  d.b.appendChild(f);var m=el('p','tn-m');m.setAttribute('role','status');d.b.appendChild(m);var a=el('div','tn-a');
  function go(stt){m.className='tn-m';m.textContent='Salvando…';var v={goal:g.value.trim()||null,strengths:s.value.trim()||null,needs:n.value.trim()||null,stage:+st.value||null,plan:pl.value||null,par:+pa.value||null,last_word:lw.value.trim()||null,contact:c.value.trim()||null};if(pt)v.placement_id=pt.value||null;
    save(sb,t,v).then(function(){return stt?close(sb,t,ev,stt):t;}).then(function(){d.close();done();},function(){err(m,'Não consegui salvar. Tente de novo.');});}
  a.appendChild(btn('Voltar',0,d.close));if(past&&!closed(ev)){a.appendChild(btn('Faltou',0,function(){go('missed');}));a.appendChild(btn('Salvar',0,function(){go();}));a.appendChild(btn('Salvar e fechar a aula',1,function(){go('given');}));}else a.appendChild(btn('Salvar',1,function(){go();}));
  d.b.appendChild(a);}

function money(v,c){return (c==='EUR'?'€ ':'R$ ')+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});}
/* horarios do Essential: aulas fixas em que todos os alunos pagam ate R$ 450 ou € 100 (0,01 = isento, nao conta) e ainda ha lugar */
function seats(sb,course){return Promise.all([rows(sb.from('subs').select('user_id,amount,currency,active')),rows(sb.from('lessons').select('id,user_id,title,start_at').gte('start_at',new Date(new Date(startDay()+'T00:00:00-03:00')).toISOString()).order('start_at').limit(400)),rows(sb.from('plan_progress').select('user_id,stage')),rows(sb.from('profiles').select('id,course'))]).then(function(a){
  var low={},st={},cr={},ev={},out={};a[0].forEach(function(x){if(x.active===false||!(x.amount>1))return;low[x.user_id]=x.amount<=(x.currency==='EUR'?100:x.currency==='BRL'?450:0);});a[2].forEach(function(x){st[x.user_id]=x.stage;});a[3].forEach(function(x){cr[x.id]=x.course==='es'?'es':'en';});
  a[1].forEach(function(l){var id=String(l.id).split(':')[0];if(!l.user_id||!/_\d{8}T\d{6}Z$/.test(id))return;(ev[id]=ev[id]||{t:l.title,at:l.start_at,u:[]}).u.push(l.user_id);});
  Object.keys(ev).forEach(function(id){var e=ev[id];if(e.u.length>3||cr[e.u[0]]!==course||!e.u.every(function(u){return low[u];}))return;var h=hm(e.at),w=new Date(brDay(e.at)+'T12:00:00Z').getUTCDay(),b=id.replace(/_\d{8}T\d{6}Z$/,''),k=b+w+h;
    if(!out[k])out[k]={id:b,wd:w,hm:h,n:e.u.length,at:e.at,stage:+st[e.u[0]]||0,who:String(e.t).replace(/\s*(VIP)?\s*-\s*(Stg|Stage|Etapa).*$/i,'').replace(/[^\p{L}\p{M}\d'’. ]/gu,'').trim()};});
  return Object.keys(out).map(function(k){return out[k];}).sort(function(x,y){return x.wd-y.wd||x.hm.localeCompare(y.hm);});});}
function seatTxt(L,t,tz){var x=L.filter(function(s){return s.stage===t.stage;}).map(function(s){return new Date(s.at).toLocaleDateString('pt-BR',{weekday:'long',timeZone:tz})+' às '+hm(s.at,tz);});return x.length?'\nHorários com vaga: '+join(x)+(tz===TZ?' (horário de Brasília)':' (no seu horário)')+'.':'';}
function txtResumo(t,nx){var s=split(t.strengths),n=split(t.needs);return 'Oi, '+first(t.name)+'! Gostei muito da nossa primeira aula.'+(s.length?'\n\nO que já vai bem: '+join(s)+'.':'')+(n.length?'\nO que vamos trabalhar: '+join(n)+'.':'')+(nx?'\n\nNossa segunda aula é '+nx+'. Você vai notar que as respostas já saem mais rápido.':'\n\nQual dia fica bom para a nossa segunda aula?')+'\n\nAté lá!';}
function txtProp(t,cur,P,L,tz){var p=PL[t.plan],q=priceOf(t.plan,P),s=split(t.strengths),n=split(t.needs),v='';
  if(q&&q[cur])v='\nValor: '+money(q[cur],cur)+' por mês'+(t.plan==='fluency-2'?' para cada um':'')+(cur==='EUR'&&q.xfer?' no cartão, ou '+money(q.EUR-q.xfer,cur)+' por transferência (Wise)':'')+'.';
  return 'Oi, '+first(t.name)+'! Obrigado pelas nossas aulas experimentais.'+(s.length?' O que já vai bem: '+join(s)+'.':'')+(n.length?' O que vamos trabalhar: '+join(n)+'.':'')+
   '\n\n'+(t.goal?'Para o seu objetivo ('+t.goal+'), eu recomendo':'Eu recomendo')+' o plano '+(p?p.n:'[escolha o plano]')+(p?': '+p.t+', de 50 minutos, com acesso completo ao app.':'.')+v+(p&&p.join?seatTxt(L||[],t,tz||TZ):'')+'\n\nQuer que eu reserve os seus horários?';}
function txtBack(t){return 'Oi, '+first(t.name)+'! Aqui é o professor Paulo, da Britland Academy. Ficou alguma dúvida sobre as aulas ou sobre o plano'+(PL[t.plan]?' '+PL[t.plan].n:'')+'? Se quiser, já deixo os seus horários reservados.';}
/* a mensagem so sai quando o professor toca em enviar no WhatsApp */
function message(title,t,build,o){o=o||{};var d=dlg(title),f=el('div','tn-f'),ta=el('textarea'),cur=null;ta.setAttribute('aria-label','Mensagem');
  if(o.price){cur=sel([['BRL','Real'],['EUR','Euro']],o.cur);cur.onchange=function(){ta.value=build(cur.value);};f.appendChild(fld('Moeda',cur,1));}
  ta.value=build(o.cur);f.appendChild(fld('Mensagem (pode editar)',ta,1));d.b.appendChild(f);var m=el('p','tn-m'),w=digits(t.contact);m.setAttribute('role','status');m.textContent=w?'':'Sem WhatsApp anotado: copie o texto e cole na conversa.';d.b.appendChild(m);
  var a=el('div','tn-a');a.appendChild(btn('Voltar',0,d.close));function sent(){if(o.sent)o.sent();}
  a.appendChild(btn('Copiar',!w,function(){copy(ta.value).then(function(){m.className='tn-m';m.textContent='Texto copiado.';sent();},function(){ta.select();err(m,'Não consegui copiar. O texto está selecionado: use Ctrl+C.');});},'copy'));
  if(w)a.appendChild(btn('Abrir no WhatsApp',1,function(){W.open('https://wa.me/'+w+'?text='+encodeURIComponent(ta.value),'_blank','noopener');sent();d.close();},'msg'));
  d.b.appendChild(a);}

function startDay(){var d=brDay(Date.now()+DAY);RECESS.forEach(function(r){if(d>=r[0]&&d<=r[1])d=brDay(new Date(r[1]+'T12:00:00Z').getTime()+DAY);});return d;}
function won(sb,t,ev,done){
  var d=dlg('Virou aluno: '+t.name),f=el('div','tn-f'),st=sel(stages(t.course),t.stage),pl=sel(plans(),t.plan),sd=inp(t.start_on||startDay(),'date'),box=el('div','w'),L=[],force=false,sheet=el('input');
  sheet.type='checkbox';sheet.checked=true;sheet.style.cssText='width:20px;min-height:20px;height:20px';
  function line(s){var r=el('div','tn-sl'),w=sel(WD.map(function(x,i){return [String(i),x];}),s?s.wd:1),h=inp(s?s.hm:'','time'),x=btn('Tirar',0,function(){L=L.filter(function(y){return y.r!==r;});r.remove();force=false;});w.setAttribute('aria-label','Dia da semana');h.setAttribute('aria-label','Horário de Brasília');x.classList.add('sm');add(r,w,h,x);L.push({r:r,w:w,h:h});box.insertBefore(r,more);w.onchange=h.oninput=function(){force=false;ok.lastChild.textContent='Criar as aulas';};}
  var more=btn('Mais um horário',0,function(){line();});more.classList.add('sm');box.appendChild(el('div','tn-m','Aulas fixas (horário de Brasília)'));box.appendChild(more);
  var ck=el('label','w');ck.style.cssText='display:flex;gap:10px;align-items:center;color:var(--ink)';add(ck,sheet,'Criar a aba na planilha de Planos de Aula');
  add(f,fld(sw(t.course).trim(),st),fld('Plano',pl),fld('Primeira semana a partir de',sd,1),box,ck);d.b.appendChild(f);
  var m=el('p','tn-m');m.setAttribute('role','status');d.b.appendChild(m);var a=el('div','tn-a'),ok=btn('Criar as aulas',1,go,'usr'),bk=btn('Voltar',0,d.close);add(a,bk,ok);d.b.appendChild(a);
  var jb=el('div','w'),SL=null,pick=null;jb.hidden=true;f.insertBefore(jb,ck);
  function joinUI(){jb.textContent='';pick=null;jb.appendChild(el('div','tn-m','Turmas com vaga (horário de Brasília)'));if(!SL){jb.appendChild(el('div','tn-m','Procurando horários…'));seats(sb,t.course).then(function(x){SL=x;joinUI();},function(){SL=[];joinUI();});return;}
    if(!SL.length)jb.appendChild(el('div','tn-m','Nenhuma turma desse tipo com horário fixo na agenda.'));
    SL.forEach(function(s){var l=el('label'),i=el('input');l.style.cssText='display:flex;gap:10px;align-items:center;color:var(--ink);padding:6px 0';i.type='radio';i.name='tnseat';i.style.cssText='width:20px;min-height:20px;height:20px;flex:none';i.onchange=function(){pick=s;};var d=s.stage&&+st.value&&s.stage!==+st.value;add(l,i,add(el('span'),WD[s.wd]+' '+s.hm+' · '+s.who+(s.stage?' · '+sw(t.course)+s.stage:'')+' · '+s.n+(s.n>1?' alunos ':' aluno '),d?el('span','nc-pill warn','nível diferente'):null));jb.appendChild(l);});}
  st.onchange=function(){if(PL[pl.value]&&PL[pl.value].join)joinUI();};
  (t.slots||[]).filter(function(x){return !x.join;}).forEach(line);function fill(){var J=!!(PL[pl.value]&&PL[pl.value].join);jb.hidden=!J;box.hidden=J;ok.lastChild.textContent=J?'Colocar na turma':'Criar as aulas';if(J){joinUI();return;}var k=PL[pl.value]?PL[pl.value].k:1;while(L.length<k)line({wd:(k===1?[1]:k===2?[2,4]:[1,3,5])[L.length]||1,hm:''});}fill();pl.onchange=fill;
  function fail(x){ok.disabled=bk.disabled=false;err(m,x);}
  function goJoin(){if(!st.value)return err(m,'Escolha o '+sw(t.course).trim().toLowerCase()+'.');if(!pick)return err(m,'Escolha a turma.');if(!sd.value)return err(m,'Preencha a data.');ok.disabled=bk.disabled=true;var p=pick;
    save(sb,t,{status:'won',stage:+st.value,plan:pl.value,slots:[{wd:p.wd,hm:p.hm,join:p.id}],start_on:sd.value,events:[],follow_at:null,due_at:null}).then(function(){return finish({first:null},[t.name+' entra na turma de '+WD[p.wd].toLowerCase()+' às '+p.hm+' ('+p.who+') a partir de '+dm(sd.value+'T12:00:00Z')+'.','Avise a turma: o app não manda mensagem sobre o novo colega.'],false);}).catch(function(){fail('Não consegui salvar. Tente de novo.');});}
  function go(){if(PL[pl.value]&&PL[pl.value].join)return goJoin();var s=L.map(function(x){return {wd:+x.w.value,hm:x.h.value};});
    if(!st.value)return err(m,'Escolha o '+sw(t.course).trim().toLowerCase()+'.');if(!pl.value)return err(m,'Escolha o plano.');if(!sd.value||!s.length||s.some(function(x){return !x.hm;}))return err(m,'Preencha a data e todos os horários.');
    ok.disabled=bk.disabled=true;m.className='tn-m';m.textContent='Criando as aulas na agenda…';var vip=!!PL[pl.value].vip;
    save(sb,t,{stage:+st.value,plan:pl.value,slots:s,start_on:sd.value}).then(function(){return sb.functions.invoke('gcal-trial',{body:{id:t.id,stage:+st.value,plan:pl.value,vip:vip,slots:s,start:sd.value,force:force}});}).then(function(r){var q=r&&r.data;
      if(!q||!q.ok){var e=q&&q.error;
        if(e==='conflict'){force=true;ok.lastChild.textContent='Criar mesmo assim';return fail('Já existe aula nesses horários:\n'+q.hits.map(function(h){return WD[h.wd]+' '+h.hm+' · '+h.title+' ('+dm(h.at)+')';}).join('\n')+'\nMude o horário ou toque em "Criar mesmo assim".');}
        return fail({already:'As aulas deste aluno já foram criadas.',not_connected:'A Google Agenda não está conectada.',same_slot:'Há dois horários iguais.'}[e]||'Não consegui criar as aulas. Nada ficou na agenda. Tente de novo.');}
      t.status='won';return finish(q,[q.n+(q.n>1?' aulas fixas criadas':' aula fixa criada')+', começando em '+dm(q.first)+' às '+hm(q.first)+'.'],vip);
    }).catch(function(){fail('Não consegui salvar. Confira a internet e tente de novo.');});}
  function finish(q,out,vip){
      var c=ev&&!closed(ev)?close(sb,t,ev,'given').catch(function(){out.push('Não consegui fechar a aula de hoje: feche por "Anotar".');}):Promise.resolve();
      return c.then(function(){return t.user_id?rows(sb.from('plan_links').select('sheet_name').eq('user_id',t.user_id)):[];}).then(function(lk){
        if(!sheet.checked||lk.length||!(W.BL_NS&&BL_NS.create))return;m.textContent='Aulas criadas. Criando a aba na planilha…';
        return new Promise(function(res){BL_NS.create(sb,{uid:t.user_id||undefined,name:t.name,vip:vip,stage:+st.value,course:t.course,start_at:q.first||new Date(sd.value+'T12:00:00Z').toISOString(),fee:''},function(e,tab){if(e){out.push('A aba na planilha não foi criada: '+e);return res();}out.push('Aba criada: '+tab+'.');save(sb,t,{sheet_name:tab}).then(res,res);});});
      }).then(function(){try{sb.functions.invoke('gcal-sync',{body:{force:true}}).then(function(){if(W.Agenda&&Agenda.refresh)Agenda.refresh();},function(){});}catch(e){}
        if(!t.user_id)out.push('Ainda sem conta no app: quando a conta for criada com este nome, as aulas serão ligadas sozinhas.');
        d.close();done();if(W.BL_DLG)BL_DLG.alert(out.join('\n'),{title:'Bem-vindo à Britland'});});}
}
function think(sb,t,ev,done){var at=Date.now()+2*DAY,go=function(y){if(!y)return;save(sb,t,{status:'thinking',follow_n:0,follow_at:new Date(at).toISOString(),due_at:null}).then(function(){return ev&&!closed(ev)?close(sb,t,ev,'given'):t;}).then(done,function(){if(W.BL_DLG)BL_DLG.alert('Não consegui salvar. Tente de novo.');});};
  BL_DLG.confirm('Você recebe um lembrete para chamar em '+dm(at)+' e outro em '+dm(at+5*DAY)+'. Se cair em domingo ou feriado, vem no dia seguinte.',{title:'Ainda vai pensar?',ok:'Criar lembretes',cancel:'Voltar',danger:false}).then(go);}

function render(box,ev,deps,opts){opts=opts||{};css();if(W.NextClass)NextClass.css();var sb=deps.sb,k=keyOf(ev.title),tk=box._tn=(box._tn||0)+1;box.textContent='';var w=el('div','nc tn');box.appendChild(w);w.appendChild(el('div','nc-sub','Carregando a aula experimental…'));
  Promise.all([load(sb,true),rows(sb.from('lessons').select('id,user_id,title,start_at,end_at').ilike('title','%TN%').gte('start_at',new Date(Date.now()-60*DAY).toISOString()).order('start_at').limit(200)),
    rows(sb.from('placement').select('id,name,cefr,contact,whatsapp,suggested_stage,level,test_lang,user_id,created_at,geo').order('created_at',{ascending:false}).limit(100)),
    rows(sb.from('pricing').select('data').eq('id',1)),seats(sb,/\uD83C\uDDEA\uD83C\uDDF8/.test(ev.title)?'es':'en').catch(function(){return [];})]).then(function(a){if(box._tn!==tk)return;
    var ls=[],seen={},adm={};deps.profiles().forEach(function(p){if(p.is_admin)adm[p.id]=1;});var uid=null;
    a[1].forEach(function(l){if(!is(l.title)||keyOf(l.title)!==k)return;var q=ek(l);if(l.user_id&&!adm[l.user_id])uid=uid||l.user_id;if(!seen[q]){seen[q]=1;ls.push(l);}});
    var t=T[k]||{key:k,name:nameOf(ev.title),title:ev.title,course:/\uD83C\uDDEA\uD83C\uDDF8/.test(ev.title)?'es':'en',closed:{},slots:[],status:'open'},pf=deps.profiles().filter(function(p){return p.id===(t.user_id||uid);})[0]||null;
    if(pf&&!t.user_id)t.user_id=pf.id;if(pf&&pf.course==='es'&&!t.id)t.course='es';
    /* falta nao conta como aula dada: a proxima continua sendo a mesma */
    var n=1,prev=null,next=null;ls.forEach(function(l){var c=(t.closed||{})[ek(l)];if(l.start_at<ev.start_at){if(!(c&&c.s==='missed')){n++;prev=l;}}else if(l.start_at>ev.start_at&&!next)next=l;});
    var pl=a[2].filter(function(p){return t.placement_id?p.id===t.placement_id:(pf&&p.user_id===pf.id)||nrm(p.name)===k;})[0]||null;if(pl&&!t.placement_id)t.placement_id=pl.id;
    if(!t.contact&&pl)t.contact=pl.whatsapp||pl.contact;if(!t.contact&&pf)t.contact=pf.phone||null;if(!t.goal&&pf)t.goal=pf.goal_text||null;
    var cands=a[2].filter(function(p){return !p.user_id||(pl&&p.id===pl.id);}).slice(0,40),P=a[3][0]&&a[3][0].data,SE=a[4],two=n>1,tz=(pf&&pf.tz)||(pl&&pl.geo&&pl.geo.tz)||TZ,start=new Date(ev.start_at),end=new Date(ev.end_at||+start+3e6);
    var cur=/^Europe\//.test(tz)&&tz!=='Europe/London'||/\uD83C\uDDEE\uD83C\uDDEA|\uD83C\uDDF5\uD83C\uDDF9/.test(ev.title)?'EUR':'BRL',again=function(){render(box,ev,deps,opts);};
    draw();
    function draw(){w.textContent='';
      if(opts.pending){w.classList.add('nc-pend');var pb=el('div','nc-pb');add(pb,el('b',null,'Aula terminada · falta fechar'),el('span',null,two?'Anote o que ficou ou escolha a decisão abaixo.':'Toque em "Anotar e fechar a aula" para liberar a próxima.'));w.appendChild(pb);}
      var top=el('div','nc-top'),hd=el('div'),who=el('div','nc-who',t.name);who.appendChild(el('span','tn-tag','Aula experimental '+n+(n<3?' de 2':'')));
      add(hd,el('div','mu',(opts.pending?'AULA ATUAL · ':start<=Date.now()?'AULA ATUAL · ':'PRÓXIMA AULA · ')+start.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:TZ}).toUpperCase()+' · '+hm(start)),who);
      var sub=[t.course==='es'?'Espanhol':'Inglês'];if(tz!==TZ&&hm(start,tz)!==hm(start))sub.push('no horário do aluno: '+hm(start,tz));if(t.goal)sub.push(t.goal);hd.appendChild(el('div','nc-sub',sub.join(' · ')));add(top,hd,el('span','sp'));
      var tm=el('span','nc-tm'),tw=el('span'),ts=el('small'),tb=el('b');add(tw,ts,tb);tm.appendChild(tw);tm.setAttribute('role','timer');top.appendChild(tm);
      var cp=el('a','nc-btn ic');cp.href='#';cp.setAttribute('role','button');cp.setAttribute('aria-label','Copiar convite da aula');cp.title='Copiar convite da aula';cp.appendChild(ico('copy',18));
      cp.onclick=function(e){e.preventDefault();var x='Oi, '+first(t.name)+'! Nossa '+(two?'segunda aula experimental':'primeira aula experimental')+' é '+start.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',timeZone:tz})+' às '+hm(start,tz)+(tz===TZ?' (horário de Brasília)':' (no seu horário)')+'.\n\nEntre por aqui: '+ZOOM+'\n\nNão precisa preparar nada. Se puder, use fone e fique em um lugar tranquilo.';message('Convite da aula',t,function(){return x;});};
      var za=el('a','nc-btn go','Entrar na aula');za.href=ZOOM.replace(/^https:\/\/us06web\.zoom\.us\/j\/(\d+)\?pwd=/,'zoommtg://zoom.us/join?confno=$1&pwd=');add(top,cp,za);w.appendChild(top);

      var g=el('div','nc-grid nc-g2'),l=el('div','nc-box c-blue'),r=el('div','nc-box c-gold'),h=el('div','nc-k nc-kh');
      var pen=btn('Anotar',0,function(){notes(sb,t,ev,cands,again);},'pen');pen.classList.add('sm');add(h,el('span',null,'Quem é'),pen);l.appendChild(h);
      var tst=pl?'Teste: '+(pl.cefr||'sem nível'):'Sem teste de nível',sg=pl&&(pl.suggested_stage!=null?pl.suggested_stage:(pl.test_lang==='es'?Math.min(6,Math.ceil(pl.level/2)):pl.level));
      add(l,el('div','nc-v',tst+(t.stage?' · '+(two?'começa no ':'')+sw(t.course)+t.stage:'')),el('div','nc-m',t.stage?'Confirmado por você':sg?'O teste sugere '+sw(t.course)+sg+'. Confirme na aula 1.':pl?'Confirme o nível na aula 1.':'Se fez o teste com outro nome, toque em Anotar para vincular.'));
      var o=el('div','nc-ow'),ss=split(t.strengths),nn=split(t.needs);o.appendChild(el('div','nc-k',two&&prev?'Aula 1 · '+dm(prev.start_at):'O que você notou'));var ch=el('div');ch.style.marginTop='5px';
      ss.forEach(function(x){ch.appendChild(el('span','nc-pill ok',x));});nn.forEach(function(x){ch.appendChild(el('span','nc-pill warn',x));});o.appendChild(ss.length+nn.length?ch:el('div','nc-m','Nada anotado ainda'));if(t.par||t.last_word)o.appendChild(el('div','nc-m','Parou '+[t.par?'no par. '+t.par:'',t.last_word?'na palavra "'+t.last_word+'"':''].filter(Boolean).join(', ')));l.appendChild(o);
      var q=el('div','nc-ow'),pp=PL[t.plan];add(q,el('div','nc-k','Plano a recomendar'),pp?el('div','nc-v',pp.o||pp.n):el('div','nc-m','Ainda não escolhido'),pp?el('div','nc-m',pp.t):null);l.appendChild(q);
      var sc=(two?S2:S1).map(function(x){return x.slice();});if(two)sc[1][2]=(t.stage?sw(t.course)+t.stage:'Já no nível certo')+(t.par?' · a partir do par. '+(t.par+1):'');
      add(r,add(el('div','nc-k nc-kh'),el('span',null,'Roteiro da aula '+(two?2:1)),el('span',null,'50 min')));var sr=sc.map(function(x,i){var e=el('div','tn-s'),c=el('i',null,String(i+1)),b=el('div');add(b,el('b',null,x[1]),el('small',null,x[2]));add(e,c,b,el('em',null,x[0]+' min'));r.appendChild(e);return {e:e,c:c,k:-1};});
      add(g,l,r);w.appendChild(g);
      /* o passo atual acompanha o relogio da aula */
      var iv=null;function tick(){if(iv&&!w.isConnected){clearInterval(iv);return;}var now=Date.now(),m=(now-start)/6e4,ac=0;
        sr.forEach(function(x,i){var a0=ac;ac+=sc[i][0];var s=now>=end||m>=ac?2:m>=a0?1:0;if(s===x.k)return;x.k=s;x.e.className='tn-s'+(s===2?' done':s===1?' cur':'');x.c.textContent='';if(s===2)x.c.appendChild(ico('ok',14));else x.c.textContent=String(i+1);});
        if(start-now>DAY||now-end>3*36e5){tm.style.display='none';return;}tm.style.display='';
        if(now<start){var z=Math.floor((start-now)/1000),p2=function(v){return v<10?'0'+v:v;};tm.className='nc-tm';ts.textContent='Começa em';tb.textContent=(z>=3600?Math.floor(z/3600)+':':'')+p2(Math.floor(z%3600/60))+':'+p2(z%60);}
        else if(now<end){tm.className='nc-tm run';ts.textContent='Em andamento · '+hm(start)+' às '+hm(end);tb.textContent='faltam '+Math.ceil((end-now)/6e4)+' min';}
        else{tm.className='nc-tm extra';ts.textContent='Tempo extra';tb.textContent='+'+Math.floor((now-end)/6e4)+' min';}}
      tick();iv=setInterval(tick,1000);

      var ft=el('div','nc-foot tn-foot'),sm={open:'Depois da aula',thinking:'Ainda vai pensar'+(t.follow_at?' · lembrete em '+dm(t.follow_at):''),won:'Já virou aluno'+(t.start_on?' · começa em '+dm(t.start_on+'T12:00:00Z'):''),lost:'Não vai continuar'}[t.status];add(ft,el('span','nc-msg',sm),el('span','sp'));
      if(t.status!=='won'){
        if(!two){ft.appendChild(btn('Virou aluno',0,function(){won(sb,t,ev,again);},'usr'));ft.appendChild(btn('Enviar resumo',0,function(){var nx=next&&new Date(next.start_at);message('Resumo da aula 1',t,function(){return txtResumo(t,nx?nx.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',timeZone:tz})+' às '+hm(nx,tz):'');});},'msg'));ft.appendChild(btn(start<=Date.now()?'Anotar e fechar a aula':'Anotar',1,function(){notes(sb,t,ev,cands,again);},'pen'));}
        else{ft.appendChild(btn('Ainda vai pensar',0,function(){think(sb,t,ev,again);}));ft.appendChild(btn('Enviar proposta',0,function(){message('Proposta para '+first(t.name),t,function(c){return txtProp(t,c||cur,P,SE,tz);},{price:1,cur:cur});},'msg'));ft.appendChild(btn('Virou aluno',1,function(){won(sb,t,ev,again);},'usr'));}
      }
      w.appendChild(ft);}
  }).catch(function(){w.textContent='';w.appendChild(el('div','nc-sub','Não consegui carregar a aula experimental. Atualize a página.'));});}

/* Inicio > Pendencias: quem ainda vai pensar */
var MB=null,MO=null;
function mount(box,o){MB=box;MO=o;return reload();}
function reload(){if(!MB)return Promise.resolve();return load(MO.sb,true).then(function(){css();var L=Object.keys(T).map(function(k){return T[k];}).filter(function(t){return t.status==='thinking';}).sort(function(a,b){return String(a.due_at||'9'+a.follow_at).localeCompare(String(b.due_at||'9'+b.follow_at));});
  MB.textContent='';MB.hidden=!L.length;if(L.length){var h=el('h2','','Retornos de aula experimental ('+L.length+')');h.id='tnRet';MB.appendChild(h);}
  L.forEach(function(t){var c=el('div','tn-l'),a=el('div','tn-a'),back=function(){reload();};add(c,el('b',null,t.name),el('div','nc-sub',(t.due_at?'Chamar agora · '+(t.follow_n>1?'2º':'1º')+' retorno':'Próximo retorno em '+(t.follow_at?dm(t.follow_at):'breve'))+(PL[t.plan]?' · '+(PL[t.plan].o||PL[t.plan].n):'')));
    a.appendChild(btn('Chamar',!!t.due_at,function(){message('Retorno para '+first(t.name),t,function(){return txtBack(t);},{sent:function(){save(MO.sb,t,{due_at:null}).then(back,back);}});},'msg'));a.appendChild(btn('Virou aluno',!t.due_at,function(){won(MO.sb,t,null,back);},'usr'));
    a.appendChild(btn('Não vai continuar',0,function(){BL_DLG.confirm('Os lembretes de '+t.name+' param. As anotações continuam guardadas.',{title:'Não vai continuar?',ok:'Sim, encerrar',cancel:'Voltar',danger:false}).then(function(y){if(y)save(MO.sb,t,{status:'lost',follow_at:null,due_at:null}).then(back,back);});}));c.appendChild(a);MB.appendChild(c);});
  if(MO.onCount)MO.onCount(L.filter(function(t){return t.due_at;}).length);});}
W.BL_TRIAL={is:is,render:render,load:load,closed:closed,mount:mount,reload:reload,nameOf:nameOf,_t:{txtProp:txtProp,txtResumo:txtResumo,digits:digits,startDay:startDay}};
})(window);
