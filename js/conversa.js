/* Painel > Inicio > Pendencias: "Vale uma conversa". Mostra fatos recentes (nunca uma nota de risco) que pedem uma conversa com o aluno:
   disse que voltaria neste mes, nota baixa, faltou as 2 ultimas aulas, 14 dias sem aula e nada marcado, parou de estudar, mensalidade atrasada. O recesso nao conta.
   So o professor ve; nada e enviado ao aluno. "Ja conversei" silencia por 30 dias (tabela student_care).
   BLConversa.mount(caixa,{sb,el,profiles:fn,onCount}) · BLConversa.sinais(aluno,dados,hoje) */
(function(W){
'use strict';
var D=document,DAY=864e5,X,el,BOX,C=null;
var REC=[['2026-12-18','2027-01-10'],['2027-07-01','2027-07-11']]; /* manter igual a js/trial.js */
var IC={volta:'<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',nota:'<path d="M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.900z"/>',falta:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',aula:'<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',estudo:'<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',pag:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.500h18"/>'};
function css(){if(D.getElementById('cv-css'))return;var s=D.createElement('style');s.id='cv-css';s.textContent=
'.cv{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:0 0 14px}.cv h2{margin:0 0 6px;border:0;padding:0}.cv .m{color:var(--muted);font-size:.9rem;line-height:1.45;margin:0}'+
'.cv-p{border-top:1px solid var(--line);padding:14px 0 12px;margin-top:12px}.cv-p+.cv-p{margin-top:0}.cv-p:last-child{padding-bottom:0}.cv-p h3{margin:0;font-size:1.05rem}.cv-f{display:grid;gap:7px;margin:10px 0 12px;padding:0;list-style:none}.cv-f li{display:flex;gap:9px;align-items:flex-start;font-size:.95rem;line-height:1.35;margin:0;padding:0;border:0}.cv-f svg{width:18px;height:18px;flex:none;fill:none;stroke:var(--warn);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;margin-top:1px}'+
'.cv-r{display:flex;flex-wrap:wrap;gap:8px}.cv-r button{border-radius:99px!important;min-height:42px;padding:6px 18px}';D.head.appendChild(s);}
function dia(t){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));}
function num(d){return Math.floor(Date.parse(d+'T12:00:00Z')/DAY);}
function dm(d){return d.slice(8,10)+'/'+d.slice(5,7);}
/* dias corridos de a (exclusive) ate b (inclusive), sem contar o recesso */
function uteis(a,b){var n=0;for(var i=num(a)+1;i<=num(b);i++){var d=new Date(i*DAY).toISOString().slice(0,10);if(!REC.some(function(r){return d>=r[0]&&d<=r[1];}))n++;}return n;}
function recesso(d){return REC.some(function(r){return d>=r[0]&&d<=r[1];});}

function sinais(p,d,hoje){
  var o=[],me=function(l){return (l||[]).filter(function(x){return x.user_id===p.id;});},c=d.care[p.id];
  if(c&&num(hoje)-num(dia(c))<30)return o;
  if(p.status==='blocked'){var b=d.volta&&d.volta[p.id];if(b&&b<=hoje)o.push(['volta','Disse que voltaria em '+W.BLSaida.mes(b,true)]);return o;}
  if(p.confirm_paused_until&&p.confirm_paused_until>=hoje)return o;
  var log=me(d.log).filter(function(x){return x.class_start&&/^(given|missed)$/.test(x.status);}).sort(function(a,b){return Date.parse(b.class_start)-Date.parse(a.class_start);}),fut=me(d.lessons).length,dadas=log.filter(function(x){return x.status==='given';});
  var r=me(d.ratings).sort(function(a,b){return Date.parse(b.created_at)-Date.parse(a.created_at);})[0];
  if(r&&r.rating<=2&&num(hoje)-num(dia(r.created_at))<=21)o.push(['nota','Deu nota '+r.rating+' de 5 à aula de '+dm(dia(r.class_start||r.created_at))+(r.reason?': "'+r.reason+'"':'')]);
  if(log.length>1&&log[0].status==='missed'&&log[1].status==='missed'&&uteis(dia(log[1].class_start),hoje)<=30)o.push(['falta','Faltou às 2 últimas aulas ('+dm(dia(log[1].class_start))+' e '+dm(dia(log[0].class_start))+')']);
  if(dadas.length&&!fut){var n=uteis(dia(dadas[0].class_start),hoje);if(n>=14)o.push(['aula','Última aula em '+dm(dia(dadas[0].class_start))+' e nenhuma marcada']);}
  if(!recesso(hoje)&&uteis(new Date((num(hoje)-14)*DAY).toISOString().slice(0,10),hoje)===14){
    var a=me(d.activity).map(function(x){return num(hoje)-num(x.day);}),sem={};a.forEach(function(k){if(k>=14&&k<42)sem[Math.floor((k-14)/7)]=1;});
    if(Object.keys(sem).length>=3&&!a.some(function(k){return k<14;}))o.push(['estudo','Estudava toda semana e parou há '+Math.min.apply(null,a)+' dias']);}
  var ab=(d.charges||[]).filter(function(x){return x.user_id===p.id&&num(hoje)-num(x.due_date)>5;}).sort(function(x,y){return x.due_date<y.due_date?-1:1;})[0];
  if(ab)o.push(['pag','Mensalidade de '+dm(ab.due_date)+' ainda em aberto']);
  return o;}

function carrega(){
  var s=X.sb,now=Date.now(),de=function(n){return new Date(now-n*DAY).toISOString();};
  return Promise.all([
    s.from('class_log').select('user_id,class_start,status').gte('class_start',de(150)).lte('class_start',new Date(now).toISOString()).limit(1000),
    s.from('lessons').select('user_id,start_at').gte('start_at',new Date(now).toISOString()).limit(1000),
    s.from('class_ratings').select('user_id,rating,reason,class_start,created_at').gte('created_at',de(30)).limit(300),
    s.from('activity').select('user_id,day').gte('day',de(43).slice(0,10)).limit(1000),
    s.from('subs').select('id,user_id').eq('active',true),
    s.from('charges').select('sub_id,due_date').is('paid_on',null).lte('due_date',dia(now)).limit(500),
    s.from('student_care').select('user_id,talked_at'),
    s.from('student_exit').select('user_id,back_month').is('returned_at',null).lte('back_month',dia(now)).order('at',{ascending:true}).limit(200)
  ]).then(function(r){r.forEach(function(x){if(x.error)throw x.error;});var sub={},care={},vt={};(r[7].data||[]).forEach(function(v){vt[v.user_id]=v.back_month;});(r[4].data||[]).forEach(function(b){sub[b.id]=b.user_id;});(r[6].data||[]).forEach(function(c){care[c.user_id]=c.talked_at;});
    return C={log:r[0].data||[],lessons:r[1].data||[],ratings:r[2].data||[],activity:r[3].data||[],charges:(r[5].data||[]).map(function(c){return {user_id:sub[c.sub_id],due_date:c.due_date};}).filter(function(c){return c.user_id;}),care:care,volta:vt};});}

function nome(p){return String(p.display_name||p.name||'').trim().split(/\s+/)[0]||'aluno';}
/* a conversa abre com um texto curto; o professor confere, muda o que quiser e envia. Pagamento nunca entra no texto */
function texto(p,s){var k=s.map(function(x){return x[0];}),o='Oi, '+nome(p)+'! Tudo bem? ';
  if(k.indexOf('volta')>=0)return o+'Você comentou que pensava em voltar às aulas neste mês. Quer que eu veja um horário para você?';
  if(k.indexOf('nota')>=0)return o+'Vi a sua avaliação da última aula e quero entender o que posso melhorar. O que você achou?';
  if(k.indexOf('falta')>=0)return o+'Senti a sua falta nas últimas aulas. Está tudo certo por aí?';
  if(k.indexOf('aula')>=0)return o+'Faz um tempinho que não temos aula. Quer que eu te ajude a achar um horário?';
  if(k.indexOf('estudo')>=0)return o+'Como estão os estudos? Se algo estiver difícil, me conta que eu te ajudo.';
  return o+'Passando para saber como você está.';}
function desenha(){
  var hj=dia(Date.now()),L=X.profiles().filter(function(p){return !p.is_admin&&!p.is_test&&(p.status==='approved'||p.status==='blocked');}).map(function(p){return {p:p,s:sinais(p,C,hj)};}).filter(function(x){return x.s.length;}).sort(function(a,b){return b.s.length-a.s.length||nome(a.p).localeCompare(nome(b.p));});
  BOX.textContent='';BOX.hidden=!L.length;if(X.onCount)X.onCount(L.length);if(!L.length)return;
  var c=el('div',{class:'cv'},el('h2',{},'Vale uma conversa ('+L.length+')'),el('p',{class:'m'},'Algo mudou com '+(L.length>1?'estes alunos':'este aluno')+'. Só você vê.'));BOX.append(c);
  L.forEach(function(x){
    var u=el('ul',{class:'cv-f'});x.s.forEach(function(s){var li=el('li',{});li.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[s[0]]+'</svg>';li.append(el('span',{},s[1]));u.append(li);});
    var r=el('div',{class:'cv-r'}),a=el('button',{type:'button'},'Chamar'),j=el('button',{type:'button',class:'ghost'},'Já conversei');a.onclick=function(){chamar(x);};j.onclick=function(){marca(x.p,j);};r.append(a,j);
    c.append(el('div',{class:'cv-p'},el('h3',{},x.p.name||nome(x.p)),u,r));});}
function marca(p,b){if(b)b.disabled=true;var now=new Date().toISOString();
  return Promise.resolve(X.sb.from('student_care').upsert({user_id:p.id,talked_at:now})).then(function(r){if(r&&r.error)throw r.error;C.care[p.id]=now;desenha();}).catch(function(){if(b)b.disabled=false;W.BL_DLG.alert('Não consegui marcar. Verifique a conexão e tente de novo.');});}
function chamar(x){
  var p=x.p,f=String(p.phone||'').replace(/\D/g,''),m=encodeURIComponent(texto(p,x.s));if(f&&!/\+/.test(p.phone)&&(f.length===10||f.length===11))f='55'+f;
  W.open(f.length>=10?'https://wa.me/'+f+'?text='+m:'https://wa.me/?text='+m,'_blank','noopener');
  W.BL_DLG.confirm((f.length>=10?'Confira a mensagem e envie.':'Escolha a conversa no WhatsApp'+(p.wa_group?', grupo "'+p.wa_group+'"':'')+', confira a mensagem e envie.')+' Ao marcar, '+nome(p)+' sai desta lista por 30 dias.',{title:'Você falou com '+nome(p)+'?',ok:'Já falei',cancel:'Ainda não'}).then(function(ok){if(ok)marca(p);});}
function mount(box,o){X=o;el=o.el;BOX=box;css();return carrega().then(desenha,function(){/* sem conexao: o cartao nao aparece, o resto do painel segue */});}
W.BLConversa={mount:mount,sinais:sinais,texto:texto,atualiza:function(){if(X&&C)desenha();},recarrega:function(){if(X)carrega().then(desenha,function(){});}};
})(window);
