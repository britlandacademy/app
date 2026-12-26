/* Painel > Acessos > Interessados: do teste de nivel ate virar aluno. Mostra onde mais se perde gente, o caminho completo, as origens
   e a lista de quem precisa de uma mensagem. Entradas anonimas: admin_placement_steps (js/passos.js); pessoas: placement, trials, profiles.
   BLInteressados.view(caixa,{sb,el,card},dias) */
(function(W){
'use strict';
var D=document,DAY=864e5,X,el,C=null,BOX,DAYS,TAB='meus',LISTA=false,SEQ=0;
var IC={back:'<path d="M15 5l-7 7 7 7"/>',al:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'};
function css(){if(D.getElementById('in-css'))return;var s=D.createElement('style');s.id='in-css';s.textContent=
'.in-b{border-radius:99px!important;min-height:42px;padding:6px 18px}.in-b svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px;margin-right:6px}'+
'.in-h{border:1.5px solid #C9A24B;border-radius:14px;padding:16px;margin:12px 0}.in-h small{color:var(--muted);display:block;font-size:.88rem}.in-h .g{font-family:var(--font-serif,Georgia,serif);font-size:1.35rem;line-height:1.25;font-weight:700;margin:4px 0 8px}.in-h p{margin:0 0 10px;line-height:1.45}'+
'.in-w h3{margin:20px 0 8px}.in-c{display:grid;gap:10px;margin:0;padding:0;list-style:none}.in-c li{display:grid;grid-template-columns:132px minmax(0,1fr) 34px;gap:10px;align-items:center;font-size:.9rem}.in-c u{display:block;height:9px;border-radius:5px;background:#C9A24B;min-width:4px;text-decoration:none}.in-c em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums;font-weight:700}.in-c .w{color:var(--warn);font-weight:700}.in-c .w u{background:var(--warn)}.in-c .z u{visibility:hidden}'+
'.in-p{border-top:1px solid var(--line);padding:12px 0}.in-p .h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;font-weight:700}.in-p .h small{font-weight:400;color:var(--muted);text-align:right}.in-d{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0 6px}.in-d i{height:7px;border-radius:4px;background:var(--line)}.in-d i.on{background:#C9A24B}.in-d.ok i.on{background:var(--ok)}.in-p p{margin:0;font-size:.9rem;color:var(--muted);line-height:1.4}.in-p p.w{color:var(--warn)}.in-r{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'+
'@media(min-width:760px){.in-c li{grid-template-columns:180px minmax(0,1fr) 44px}}';D.head.appendChild(s);}
function b(t,ghost,fn,k){var x=el('button',{type:'button',class:'in-b'+(ghost?' ghost':''),onclick:fn});if(k){var s=D.createElement('span');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';x.append(s.firstChild);}x.append(t);return x;}
function pl(n,a,c){return n+' '+(n===1?a:c);}
function dig(s){return String(s||'').replace(/\D/g,'');}
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();}
function chave(c){var d=dig(c);return /@/.test(c)?norm(c):d.length>=8?d.slice(-9):norm(c);}
function origem(o,r){o=String(o||'').toLowerCase();r=String(r||'').toLowerCase().replace(/^https?:\/\/(www\.)?/,'').split('/')[0];var t=o||r;
  if(!t)return 'Não informada';if(t==='x'||/^t\.co$|twitter|(^|\.)x\.com$/.test(t))return 'X';if(t==='ig'||/instagram/.test(t))return 'Instagram';if(t==='fb'||/facebook/.test(t))return 'Facebook';if(/whatsapp|wa\.me/.test(t)||t==='wa')return 'WhatsApp';if(/google/.test(t))return 'Google';if(t==='site'||/britlandacademy/.test(t))return 'Site da escola';if(/mail/.test(t))return 'E-mail';return t.charAt(0).toUpperCase()+t.slice(1);}
function ha(t){var d=Math.floor((Date.now()-Date.parse(t))/DAY);return d<1?'hoje':d===1?'há 1 dia':'há '+d+' dias';}
function ddmm(t){return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}).format(new Date(t));}

/* junta tudo numa lista de pessoas; etapa: 1 terminou, 2 abriu o mapa, 3 pediu ou marcou a aula experimental, 4 fez a aula, 5 virou aluno */
function pessoas(d){
  var per={},pf={},ja=0,usados={};d.profiles.forEach(function(p){pf[p.id]=p;});
  d.placement.forEach(function(p){ /* do mais novo para o mais antigo: fica o teste mais recente de cada contato */
    var u=pf[p.user_id],k=p.user_id||chave(p.contact)||p.id;if(per[k])return;
    var t=d.trials.filter(function(t){return !usados[t.id]&&(t.placement_id===p.id||(p.user_id&&t.user_id===p.user_id)||(!t.placement_id&&dig(t.contact).length>=8&&chave(t.contact)===chave(p.contact))||(!t.placement_id&&norm(p.name).indexOf(' ')>0&&norm(t.name)===norm(p.name)));})[0]||null;
    if(t)usados[t.id]=1;
    var e=1;if(p.opened_at)e=2;if(p.booked_at||t)e=3;
    if(t&&(/^(thinking|won|lost)$/.test(t.status)||Object.keys(t.closed||{}).some(function(c){return t.closed[c]&&t.closed[c].s==='given';})))e=4;
    if(p.user_id||(t&&t.status==='won'))e=5;
    per[k]={p:p,t:t,e:e,fora:!!(u&&Date.parse(u.created_at)<Date.parse(p.created_at)),perdeu:!!(t&&t.status==='lost'&&e<5)};});
  var l=Object.keys(per).map(function(k){return per[k];}).filter(function(x){if(x.fora&&dentro(x.p.created_at))ja++;return !x.fora;});
  var soltas=d.trials.filter(function(t){return !usados[t.id]&&dentro(t.created_at);}).length;
  return {l:l.filter(function(x){return dentro(x.p.created_at);}).sort(function(a,b){return Date.parse(b.p.created_at)-Date.parse(a.p.created_at);}),ja:ja,soltas:soltas};}
function dentro(t){return Date.parse(t)>=Date.now()-DAYS*DAY;}
function parado(x){var p=x.p;
  if(x.e===5)return 'Virou aluno';if(x.perdeu)return 'Fez a aula experimental e não vai continuar';
  if(x.e===4)return 'Fez a aula experimental e não decidiu';
  if(x.e===3)return x.t?'Está com a aula experimental marcada':'Pediu a aula experimental e espera a sua resposta';
  if(x.e===2)return 'Abriu o mapa e não marcou a aula experimental';
  return p.sent_at?'Recebeu o mapa e ainda não abriu':'Terminou o teste e ainda não recebeu o mapa';}
function precisa(x){return x.e<5&&!x.perdeu&&!(x.e===3&&x.t)&&(!x.p.contacted_at||Date.now()-Date.parse(x.p.contacted_at)>7*DAY);}

function carrega(){
  var s=X.sb;return Promise.all([
    Promise.resolve(s.rpc('placement_link')).catch(function(){}).then(function(){return s.from('placement').select('*').order('created_at',{ascending:false}).limit(500);}),
    s.from('trials').select('id,name,contact,user_id,placement_id,status,closed,created_at').limit(500),
    s.from('profiles').select('id,created_at'),
    s.rpc('admin_placement_steps',{days:90})
  ]).then(function(r){r.forEach(function(x){if(x.error)throw x.error;});return C={placement:r[0].data||[],trials:r[1].data||[],profiles:r[2].data||[],steps:r[3].data||[]};});}

function view(box,ctx,dias){
  X=ctx;el=ctx.el;BOX=box;DAYS=dias;css();box.className='in-w';var n=++SEQ;
  if(C){desenha();}else box.append(el('p',{class:'hint'},'Carregando…'));
  carrega().then(function(){if(n===SEQ&&BOX.isConnected)desenha();},function(e){if(n!==SEQ||!BOX.isConnected||C)return;box.textContent='';box.append(el('p',{class:'msg bad'},'Não consegui carregar os interessados. Verifique a conexão.'),b('Tentar de novo',false,function(){box.textContent='';view(box,ctx,dias);}));});}
function desenha(){BOX.textContent='';LISTA?lista():resumo();}

function conta(){
  var P=pessoas(C),st=C.steps.filter(function(s){return dentro(s.created_at);}),ge=function(k){return P.l.filter(function(x){return x.e>=k;}).length;},pg=function(k){return st.filter(function(s){return s.step>=k;}).length;};
  var prim=C.steps.length?Math.min.apply(null,C.steps.map(function(s){return Date.parse(s.created_at);})):0;
  return {P:P,st:st,prim:prim,abriu:pg(1),comecou:pg(4),fim:pg(5),n:[ge(1),ge(2),ge(4),ge(5)]};}
function moda(a){var m={},k=null;a.forEach(function(v){m[v]=(m[v]||0)+1;if(k===null||m[v]>m[k])k=v;});return k===null?null:{v:k,n:m[k]};}
/* maior perda, em proporcao; so compara etapas com 5 pessoas ou mais, para um caso isolado nao virar conclusao */
function maior(K){
  var c=[['entrada',K.abriu,K.comecou],['meio',K.comecou,K.fim],['mapa',K.n[0],K.n[1]],['aula',K.n[1],K.n[2]],['aluno',K.n[2],K.n[3]]].filter(function(x){return x[1]>=5&&x[1]>x[2];});
  c.sort(function(a,b){return (b[1]-b[2])/b[1]-(a[1]-a[2])/a[1]||(b[1]-b[2])-(a[1]-a[2]);});return c[0]||null;}
function em10(de,ate){var n=de-ate;return de<10?'De '+de+' pessoas, '+pl(n,'parou','pararam')+' aqui.':'De cada 10 pessoas, cerca de '+Math.round(10*n/de)+' param aqui.';}

function resumo(){
  var K=conta(),L=K.P.l,M=maior(K),h=el('div',{class:'in-h'}),T={entrada:'Na entrada do teste de nível',meio:'No meio do teste de nível',mapa:'Entre o teste e o mapa do nível',aula:'Entre o mapa e a aula experimental',aluno:'Depois da aula experimental'};
  if(!M)h.append(el('small',{},'Onde você mais perde'),el('div',{class:'g'},'Ainda há poucos interessados neste período'),el('p',{},'Preciso de pelo menos 5 pessoas numa etapa para apontar a maior perda.'));
  else{
    h.append(el('small',{},'Onde você mais perde'),el('div',{class:'g'},T[M[0]]),el('p',{},em10(M[1],M[2])));
    var faz='',q=function(f){return L.filter(function(x){return !x.perdeu&&f(x);}).length;};
    if(M[0]==='entrada'){var s=[0,0,0,0];K.st.forEach(function(x){if(x.step<4)s[x.step===1&&x.lang?2:x.step]++;});var i=s.indexOf(Math.max.apply(null,s));faz='a maioria para '+['','antes de escolher o idioma','antes de dizer o nome','na hora de deixar o contato'][i]+' ('+s[i]+' de '+(M[1]-M[2])+').';}
    if(M[0]==='meio'){var m=moda(K.st.filter(function(x){return x.step===4;}).map(function(x){return x.q;}));if(m)faz='o ponto em que mais param é a pergunta '+m.v+' ('+m.n+' de '+(M[1]-M[2])+').';}
    if(M[0]==='mapa'){var a=q(function(x){return x.e===1&&!x.p.sent_at;}),r=q(function(x){return x.e===1&&x.p.sent_at;});faz=[a?pl(a,'pessoa ainda não recebeu','pessoas ainda não receberam')+' o mapa':'',r?pl(r,'recebeu e não abriu','receberam e não abriram'):''].filter(Boolean).join(', ')+'.';}
    if(M[0]==='aula')faz=pl(q(function(x){return x.e===2;}),'pessoa abriu o mapa e ainda não marcou','pessoas abriram o mapa e ainda não marcaram')+'.';
    if(M[0]==='aluno')faz=pl(q(function(x){return x.e===4;}),'pessoa fez a aula e ainda não decidiu','pessoas fizeram a aula e ainda não decidiram')+'.';
    if(faz)h.append(el('p',{},[el('b',{},(M[0]==='entrada'||M[0]==='meio'?'O que se sabe: ':'O que fazer agora: ')),faz]));
  }
  if(L.length)h.append(b('Ver quem são',false,function(){LISTA=true;desenha();BOX.scrollIntoView({block:'start'});}));
  BOX.append(h);
  var lin=[['Abriram o teste',K.abriu],['Começaram',K.comecou],['Terminaram',K.n[0]],['Abriram o mapa',K.n[1]],['Aula experimental',K.n[2]],['Viraram alunos',K.n[3]]],mx=Math.max.apply(null,lin.map(function(x){return x[1];}))||1,al={entrada:1,meio:2,mapa:3,aula:4,aluno:5}[M&&M[0]];
  BOX.append(el('h3',{},'Caminho completo'),el('ul',{class:'in-c'},lin.map(function(x,i){return el('li',{class:(i===al?'w':'')+(x[1]?'':' z')},[el('span',{},x[0]),el('u',{style:'width:'+Math.round(100*x[1]/mx)+'%'}),el('em',{},(i<2&&!K.prim)?'–':String(x[1]))]);})));
  var nt=[];if(!K.prim)nt.push('As duas primeiras etapas começam a ser contadas a partir de agora.');else if(K.prim>Date.now()-DAYS*DAY)nt.push('As duas primeiras etapas são contadas desde '+ddmm(K.prim)+', por isso podem ser menores que as outras.');
  if(L.some(function(x){return x.e===5&&!(x.p.opened_at&&x.t);}))nt.push('Quem virou aluno conta em todas as etapas, mesmo que tenha pulado alguma.');
  if(K.P.ja)nt.push(pl(K.P.ja,'teste de quem já era aluno ficou','testes de quem já era aluno ficaram')+' de fora.');
  if(K.P.soltas)nt.push(pl(K.P.soltas,'aula experimental não tem','aulas experimentais não têm')+' teste ligado e não '+(K.P.soltas===1?'entra':'entram')+' na conta.');
  if(nt.length)BOX.append(el('p',{class:'hint'},nt.join(' ')));
  if(L.length){var o={};L.forEach(function(x){var g=x.p.geo||{},n=origem(g.origin,g.ref);o[n]=(o[n]||0)+1;});var ks=Object.keys(o).sort(function(a,b){return o[b]-o[a];}).slice(0,7),mo=o[ks[0]];
    BOX.append(el('h3',{},'De onde vieram os que terminaram'),el('ul',{class:'in-c'},ks.map(function(k){return el('li',{},[el('span',{},k),el('u',{style:'width:'+Math.round(100*o[k]/mo)+'%'}),el('em',{},String(o[k]))]);})));}
}

function lista(){
  var K=conta(),L=K.P.l,me=L.filter(precisa),v=TAB==='meus'?me:L;
  BOX.append(b('Voltar ao resumo',true,function(){LISTA=false;desenha();},'back'));
  var t=el('div',{class:'ac-pills',role:'tablist',style:'margin-top:12px'});[['meus','Precisam de você ('+me.length+')'],['todos','Todos ('+L.length+')']].forEach(function(o){t.append(el('button',{type:'button',role:'tab',class:TAB===o[0]?'':'ghost','aria-selected':String(TAB===o[0]),onclick:function(){TAB=o[0];desenha();}},o[1]));});BOX.append(t);
  if(!v.length)BOX.append(el('p',{class:'hint'},TAB==='meus'?'Ninguém esperando por você. Quem você chamou volta para cá depois de 7 dias sem avançar.':'Ninguém terminou o teste neste período.'));
  v.forEach(function(x){BOX.append(cartao(x));});
  var a=K.abriu-K.comecou,c=K.comecou-K.fim;
  if(a>0||c>0)BOX.append(el('h3',{},'Pararam antes de terminar o teste'),el('p',{class:'hint'},[a>0?pl(a,'abriu e não começou','abriram e não começaram'):'',c>0?pl(c,'começou e não terminou','começaram e não terminaram'):''].filter(Boolean).join(', ')+'. São anônimos: o app não sabe quem são.'));}
function cartao(x){
  var p=x.p,g=p.geo||{},o=origem(g.origin,g.ref),d=el('div',{class:'in-d'+(x.e===5?' ok':''),'aria-hidden':'true'}),r=el('div',{class:'in-r'});for(var i=0;i<5;i++)d.append(el('i',{class:i<x.e?'on':''}));
  if(x.e<5&&!x.perdeu)r.append(b('Chamar',false,function(){chamar(x);}));
  r.append(b('Ver o teste',true,function(){W.BLPlace.open(p,X,function(){desenha();});}));
  return el('article',{class:'in-p'},[el('div',{class:'h'},[el('span',{},p.name||'Sem nome'),el('small',{},ha(p.created_at)+(o==='Não informada'?'':' · '+o)+(p.cefr?' · '+p.cefr:''))]),d,el('p',{class:precisa(x)?'w':''},parado(x)),p.contacted_at&&x.e<5?el('p',{},'Chamado '+ha(p.contacted_at)):'',r]);}

/* 7 dias depois do mapa, sem aula marcada: um exercicio do nivel, uma unica vez (teste de ingles, em portugues).
   Os mesmos textos do e-mail automatico: supabase/functions/nivel-semana. Mudou aqui, mude la. */
var SEMANA={A1:['Diga em voz alta quem você é e onde mora.','My name is Ana. I live in Franca.','com frases novas','se apresentar sem ler e sem traduzir'],
 A2:['Conte em voz alta três coisas que você fez ontem.','Yesterday I went to the market.','com frases novas','contar o seu dia sem parar a cada frase'],
 B1:['Dê a sua opinião sobre três assuntos e diga o motivo.',"I prefer working from home because it's quieter.",'com outros assuntos','defender uma ideia sem voltar para o português'],
 B2:['Troque o "very" por uma palavra mais forte.','very tired: exhausted. very cold: freezing.','com outras palavras','escolher a palavra certa, não a primeira que vem'],
 C1:['Ouça 10 minutos de uma entrevista sem legenda e anote 5 expressões.','','com outra entrevista','falar de assunto difícil com palavras simples'],
 C2:['Ouça o mesmo assunto em dois sotaques e compare a pronúncia.','','com outro assunto','ter o mesmo domínio em qualquer situação']};
function semana(x){var p=x.p,d=p.sent_at||p.contacted_at;return !p.week_sent_at&&p.test_lang==='en'&&p.map&&p.map.t!=='en'&&p.map_code&&(x.e===1||x.e===2)&&d&&Date.now()-Date.parse(d)>=7*DAY?SEMANA[String(p.cefr||'').slice(0,2)]||null:null;}
/* a mensagem abre pronta no aplicativo; quem envia e o professor */
function texto(x){
  var p=x.p,n=String(p.name||'').trim().split(/\s+/)[0],pt=p.map?p.map.t!=='en':(p.test_lang!=='pt'),lk=p.map_code&&(p.sent_at||p.contacted_at)?'https://www.britlandacademy.co.uk/app/mapa.html#c='+p.map_code:'';
  if(!pt){var a='Hi '+n+'! This is teacher Paulo, from Britland Academy. ';
    if(x.e===4)return a+'How did you feel about the trial lesson? I am happy to answer any questions.';
    if(x.e===3)return a+'I got your request for the two trial lessons. Which days and times suit you best?';
    if(x.e===2)return a+'I saw you opened your level map. Would you like to try two free lessons to see how the method works?';
    return a+(lk?'I prepared your level map: '+lk:'I am looking at your level test and will send you your level map soon.');}
  var s='Oi, '+n+'! Aqui é o Professor Paulo, da Britland Academy. ';
  if(x.e===4)return s+'O que você achou da aula experimental? Se tiver alguma dúvida, é só me perguntar.';
  if(x.e===3)return s+'Recebi o seu pedido das duas aulas experimentais. Quais dias e horários ficam melhores para você?';
  var w=semana(x);if(w){var z=/^(X|Instagram) @/.test(String(p.contact||''))&&!p.whatsapp?'':'*';
    return s+(Date.now()-Date.parse(p.sent_at||p.contacted_at)<11*DAY?'Faz uma semana que te mandei o seu mapa de nível.':'Há alguns dias te mandei o seu mapa de nível.')+' Hoje quero deixar só um exercício, para fazer agora mesmo:\n\n'+z+w[0]+z+(w[1]?'\n'+w[1]:'')+'\n\nRepita amanhã, '+w[2]+'. O objetivo da semana é '+w[3]+'.\n\nSe quiser fazer isso comigo, tenho duas aulas experimentais, sem compromisso. É só me responder aqui.';}
  if(x.e===2)return s+'Vi que você abriu o seu mapa de nível. Quer fazer duas aulas experimentais, sem compromisso, para conhecer o método?';
  return s+(lk?'Preparei o seu mapa de nível: '+lk:'Estou analisando o seu teste e logo te mando o seu mapa de nível.');}
function chamar(x){
  var p=x.p,sw=!!semana(x),c=String(p.contact||''),m=texto(x),wa=p.whatsapp||(/@/.test(c)?'':c),u,copia=false,k;
  if(dig(wa).length>=8){var n=dig(wa);if(!/\+/.test(wa)&&(n.length===10||n.length===11))n='55'+n;u='https://wa.me/'+n+'?text='+encodeURIComponent(m);}
  else if(k=c.match(/^Instagram @([A-Za-z0-9._]+)/)){u='https://ig.me/m/'+k[1];copia=true;}
  else if(k=c.match(/^X @([A-Za-z0-9_]+)/)){u='https://x.com/'+k[1];copia=true;}
  else if(k=c.match(/[^\s@·]+@[^\s@·]+\.[a-z]{2,}/i))u='mailto:'+k[0]+'?subject='+encodeURIComponent('Britland Academy')+'&body='+encodeURIComponent(m);
  if(!u){W.BL_DLG.alert('Não há um contato que eu consiga abrir: '+(c||'vazio')+'.');return;}
  if(copia)try{navigator.clipboard.writeText(m);}catch(e){}
  W.open(u,'_blank','noopener');
  W.BL_DLG.confirm(copia?'A mensagem foi copiada: cole na conversa e envie. Depois, marque aqui.':'Confira a mensagem e envie. Depois, marque aqui.',{title:'Você chamou '+String(p.name||'').trim().split(/\s+/)[0]+'?',ok:'Já chamei',cancel:'Ainda não'}).then(function(ok){if(!ok)return;var now=new Date().toISOString(),up={contacted_at:now};if(sw)up.week_sent_at=now;
    X.sb.from('placement').update(up).eq('id',p.id).then(function(r){if(r.error){W.BL_DLG.alert('Não consegui marcar. Verifique a conexão e tente de novo.');return;}C.placement.concat([p]).forEach(function(q){if(q.id===p.id){q.contacted_at=now;if(sw)q.week_sent_at=now;}});if(BOX.isConnected)desenha();});});}
W.BLInteressados={view:view,_t:{origem:origem,texto:texto}};
})(window);
