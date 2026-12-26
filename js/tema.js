/* Painel > Inicio > Visao geral: "Tema da semana". Junta os erros recentes dos exercicios por assunto (sem nomes), escolhe um tema por semana
   e entrega a revisao de 5 minutos e o post pronto. So o professor ve. Tabela class_theme (uma linha por semana, segunda-feira).
   As imagens dos posts ficam em img/temas/<assunto>-1..5.jpg e saem dos mesmos textos daqui: mudou "titulo" ou os 3 primeiros "fix", gerar de novo.
   O post e um video do Leo na lousa ou, sem video, o carrossel. Ele e um EXTRA (autor "Tema da semana", 13h): nao ocupa a data do post diario. So o Paulo aprova.
   BLTema.mount(caixa,{sb,el,profiles:fn,go:fn}) · BLTema.assuntos(erro) */
(function(W){
'use strict';
var D=document,DAY=864e5,AUTOR='Tema da semana',LIMPO='2026-12-16',X,el,BOX,C=null,LISTA=false,ABERTO=null;
var REC=[['2026-12-18','2027-01-10'],['2027-07-01','2027-07-11']]; /* manter igual a js/trial.js */
var SITE='https://www.britlandacademy.co.uk/app/img/temas/',VID='https://isrvmwebubjcvzxkorpf.supabase.co/storage/v1/object/public/voz/instagram/2027-01-01-tema-',TEM={};
/* o video (Leo na lousa) vale mais que o carrossel; basta existir voz/instagram/2027-01-01-tema-<assunto>.mp4 (a data e so parte do nome) */
function temVideo(k){return TEM[k]||(TEM[k]=fetch(VID+k+'.mp4',{method:'HEAD'}).then(function(r){return r.ok;},function(){TEM[k]=null;return false;}));}
/* fix: [errado, certo, por que] · falas: [o que o professor diz, resposta esperada] */
var T={
perguntas:{n:'Montar perguntas',regra:'Na pergunta, is, are ou am vem antes da pessoa ou da coisa. Com os outros verbos, a pergunta usa do ou does.',
 fix:[['You are sitting on a chair?','Are you sitting on a chair?','Are vem antes de you.'],['How many books there are?','How many books are there?','Na pergunta, are vem antes de there.'],['What you like?','What do you like?','Com like, a pergunta precisa de do.'],['Is the book is on the table?','Is the book on the table?','Is aparece uma vez só.']],
 tarefa:'Diga a resposta. O aluno faz a pergunta.',falas:[["Yes, the pen's on the table.",'Is the pen on the table?'],['There are four chairs in this room.','How many chairs are there in this room?'],["Her name's Anna.","What's her name?"],["Yes, I'm sitting on a chair.",'Are you sitting on a chair?']],
 titulo:'3 erros ao fazer perguntas em inglês',leg:'Como fazer perguntas em inglês sem errar a ordem das palavras.\n\nCom o verbo to be, ele vem antes da pessoa: Are you...?\nCom os outros verbos, entra o do ou does: What do you like?\n\nSalve para revisar antes da próxima conversa.\n\nQue pergunta em inglês você gostaria de saber fazer?',tags:'#perguntaseminglês #gramaticainglesa #aprenderingles #britlandacademy'},
be:{n:'Is, are e am',regra:'A frase em inglês precisa do verbo e de quem faz a ação: I am, you are, he is, she is, it is, we are, they are.',
 fix:[['Is a book.','It is a book.','Em inglês, a frase precisa do it.'],['They is students.','They are students.','They sempre pede are.'],['I reading a book.','I am reading a book.','Antes do verbo com -ing entra am, is ou are.'],['It a pen.','It is a pen.','Faltou o is.']],
 tarefa:'Diga a palavra. O aluno faz uma frase com is, are ou am.',falas:[['we, students','We are students.'],['the pen, on the table','The pen is on the table.'],['I, sit, now','I am sitting now.'],['these boots, black','These boots are black.']],
 titulo:'O verbo que some das frases em inglês',leg:'Verbo to be em inglês: os 3 erros mais fáceis de corrigir.\n\nEm português dizemos "É um livro". Em inglês, a frase precisa do it: It is a book.\nE com ação acontecendo agora: I am reading a book.\n\nSalve e releia amanhã.\n\nQual destas frases mais confunde você?',tags:'#verbotobe #gramaticainglesa #aprenderingles #britlandacademy'},
dem:{n:'This, that, these e those',regra:'Perto de quem fala: this (um) e these (mais de um). Longe: that (um) e those (mais de um).',
 fix:[['This are my shoes.','These are my shoes.','Mais de um, perto: these.'],['That books are red.','Those books are red.','Mais de um, longe: those.'],['These is a pen.','This is a pen.','Um só, perto: this.'],['This boxes are big.','These boxes are big.','Boxes é plural: these.']],
 tarefa:'Aponte ou mostre um objeto e pergunte. O aluno responde.',falas:[["What's this? (um livro na sua mão)","It's a book."],['What are these? (duas canetas na sua mão)','They are pens.'],['Diga no plural: This is a chair.','These are chairs.'],['Diga no plural: That is a box.','Those are boxes.']],
 titulo:'This, that, these ou those?',leg:'Quando usar this, that, these e those em inglês.\n\nPerto: this para um, these para mais de um.\nLonge: that para um, those para mais de um.\n\nSalve para consultar quando a dúvida aparecer.\n\nComo você diria "estes são meus sapatos" em inglês?',tags:'#thisthatthesethose #gramaticainglesa #aprenderingles #britlandacademy'},
poss:{n:'Possessivos',regra:'His = dele. Her = dela. Their = deles ou delas. Quem manda é o dono, e não o objeto.',
 fix:[['There umbrellas are black.','Their umbrellas are black.','Their = deles. There = lá.'],['Jack is reading her book. (dele)','Jack is reading his book.','O dono é Jack: his.'],['Jack and Anna are in her room. (deles)','Jack and Anna are in their room.','Os donos são dois: their.'],['We are sitting on ours chairs.','We are sitting on our chairs.','Antes do objeto, our não leva s.']],
 tarefa:'Pergunte. O aluno responde com a frase completa.',falas:[["What's his name? (Jack)","His name's Jack."],["What's her name? (Anna)","Her name's Anna."],['Diga em inglês: o livro deles.','their book'],['Diga em inglês: nossa sala.','our room']],
 titulo:'His, her ou their?',leg:'His, her e their: a diferença em inglês, explicada em 3 frases.\n\nHis = dele. Her = dela. Their = deles ou delas.\nE cuidado com there, que tem quase o mesmo som e significa lá.\n\nSalve e envie para quem também confunde.\n\nQual dos três é o mais difícil para você?',tags:'#hisher #possessivos #gramaticainglesa #britlandacademy'},
plural:{n:'Plural',regra:'Quase todo plural leva -s. Alguns mudam: man, men; woman, women; child, children; person, people. A cor e o tamanho nunca vão para o plural.',
 fix:[['Two mans are here.','Two men are here.','Man no plural é men.'],['The reds pens are on the table.','The red pens are on the table.','Red não muda no plural.'],['How many clock are there?','How many clocks are there?','Depois de how many, sempre plural.'],['Three womans are doctors.','Three women are doctors.','Woman no plural é women.']],
 tarefa:'Diga no singular. O aluno diz no plural.',falas:[['one man','two men'],['one child','two children'],['a red book','red books'],['The box is big.','The boxes are big.']],
 titulo:'3 plurais que confundem em inglês',leg:'Plural em inglês: 3 erros comuns e como corrigir.\n\nMan vira men, e woman vira women.\nA cor não muda: the red pens.\nDepois de how many, sempre plural: how many clocks.\n\nSalve para revisar.\n\nQue plural em inglês já pegou você de surpresa?',tags:'#pluraleminglês #gramaticainglesa #aprenderingles #britlandacademy'},
prep:{n:'In, on, with e outras preposições',regra:'In = dentro. On = em cima ou encostado na superfície. With = com. In front of tem três palavras.',
 fix:[['The picture is in the wall.','The picture is on the wall.','Encostado na parede: on.'],['I write in a pen.','I write with a pen.','O instrumento pede with.'],['I am in front the door.','I am in front of the door.','Faltou o of.'],['Translate this word in English.','Translate this word into English.','Passar de uma língua para outra: into.']],
 tarefa:'Pergunte. O aluno responde com a frase completa.',falas:[["Where's the picture? (na parede)","It's on the wall."],["Where's the pen? (dentro da caixa)","It's in the box."],['What do you write with?','I write with a pen.'],["Where's the chair? (atrás da mesa)","It's behind the table."]],
 titulo:'In, on ou with?',leg:'In, on e with em inglês: 3 frases para não errar mais.\n\nNa parede: on the wall.\nCom uma caneta: with a pen.\nNa frente da porta: in front of the door.\n\nSalve para consultar.\n\nQual preposição em inglês mais confunde você?',tags:'#preposicoeseminglês #gramaticainglesa #aprenderingles #britlandacademy'},
art:{n:'A, an e the',regra:'A ou an = um, uma, qualquer um. An vem antes de som de vogal. The = o, a, um que os dois já conhecem.',
 fix:[['She is teacher.','She is a teacher.','Profissão no singular pede a ou an.'],['It is a umbrella.','It is an umbrella.','Umbrella começa com som de vogal: an.'],['Z is last letter of the alphabet.','Z is the last letter of the alphabet.','Só existe uma última letra: the.'],['There are sixty minutes in hour.','There are sixty minutes in an hour.','O h de hour não tem som: an.']],
 tarefa:'Diga a palavra. O aluno repete com a ou an e faz uma frase.',falas:[['book',"a book. It's a book."],['umbrella',"an umbrella. It's an umbrella."],['hour','an hour. There are sixty minutes in an hour.'],['doctor','a doctor. She is a doctor.']],
 titulo:'A, an ou the?',leg:'Quando usar a, an e the em inglês.\n\nProfissão pede artigo: She is a teacher.\nAntes de som de vogal: an umbrella.\nQuando só existe um: the last letter.\n\nSalve e teste com uma palavra nova hoje.\n\nQual profissão você colocaria na frase "I am a..."?',tags:'#artigoseminglês #gramaticainglesa #aprenderingles #britlandacademy'},
orto:{n:'Palavras parecidas',regra:'Compare letra por letra: write (escrever) e white (branco); which (qual) e with (com); sitting tem dois t.',
 fix:[['They white numbers.','They write numbers.','Write = escrever. White = branco.'],['With is the last letter?','Which is the last letter?','Which = qual. With = com.'],['I read a good boot.','I read a good book.','Book = livro. Boot = bota.'],['The students are siting.','The students are sitting.','Sitting tem dois t.']],
 tarefa:'Dite a frase. O aluno escreve e soletra a palavra difícil.',falas:[['They write numbers.','W, R, I, T, E'],['The wall is white.','W, H, I, T, E'],['Which is the first letter?','W, H, I, C, H'],['I am sitting on a chair.','S, I, T, T, I, N, G']],
 titulo:'3 pares de palavras que confundem em inglês',leg:'Palavras parecidas em inglês: uma letra muda tudo.\n\nWrite é escrever, e white é branco.\nWhich é qual, e with é com.\nBook é livro, e boot é bota.\n\nSalve para treinar a escrita.\n\nQue outro par de palavras confunde você?',tags:'#palavraseminglês #vocabularioingles #aprenderingles #britlandacademy'}
};
var ORD=Object.keys(T);

/* ---- assunto de cada erro (aproximado) ---- */
function S(t){var o={};t.split(' ').forEach(function(x){o[x]=1;});return o;}
var POSS=S('my your his her our their mine yours hers ours theirs'),PREP=S('in on under behind at to into from with of between above below by near'),BE=S("is are am isn't aren't i'm you're he's she's it's we're they're"),DEM=S('this that these those'),ART=S('a an the'),INI=S("what which who whose where where's what's when why how is are am do does did have has can"),IRR={man:'men',woman:'women',person:'people',child:'children',foot:'feet',tooth:'teeth',mans:'men',womans:'women'};
function pal(s){return String(s||'').toLowerCase().replace(/[’`´]/g,"'").match(/[a-z0-9]+(?:'[a-z]+)?/g)||[];}
function plu(a,b){return a!==b&&!/ss?ess$|sess$/.test(a)&&(a+'s'===b||b+'s'===a||a+'es'===b||b+'es'===a||IRR[a]===b||IRR[b]===a);}
/* palavras fora da maior sequencia em comum */
function dif(g,x){var n=g.length,m=x.length,L=[],i,j;for(i=n;i>=0;i--){L[i]=[];for(j=m;j>=0;j--)L[i][j]=i===n||j===m?0:g[i]===x[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);}
  var a=[],b=[];i=j=0;while(i<n&&j<m){if(g[i]===x[j]){i++;j++;}else if(L[i+1][j]>=L[i][j+1])a.push(g[i++]);else b.push(x[j++]);}return {g:a.concat(g.slice(i)),x:b.concat(x.slice(j)),c:L[0][0]};}
function lev(a,b){var p=[],i,j,q,t;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){q=p[0];p[0]=i;for(j=1;j<=b.length;j++){t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,q+(a[i-1]===b[j-1]?0:1));q=t;}}return p[b.length];}
function perto(b,l){var m=null,k=99;l.forEach(function(a){var d=lev(a,b);if(d<k){k=d;m=a;}});return m&&k<=Math.max(1,Math.floor(Math.max(m.length,b.length)*.4))&&b.length>2?m:null;}
function assuntos(e){
  var ex=String(e.expected||''),gv=String(e.given||'').trim(),g=pal(gv),x=pal(ex),q=/\?\s*$/.test(ex),o={};
  if(!x.length||/^(true|false|yes|no|right|wrong)\b/i.test(ex)&&(x.length===1||/^wrong:/i.test(ex)))return [];
  if(/^[A-E][).]\s/.test(ex))return [];
  if(g.length&&gv.toLowerCase().replace(/[^a-z0-9]/g,'')===ex.toLowerCase().replace(/[^a-z0-9]/g,''))return []; /* so espaco, acento ou pontuacao */
  if(!g.length||/^[0-9a-z]$/i.test(gv)||(g.length===1&&x.length>3&&q)){ /* sem a resposta: so o exercicio diz o assunto */
    if(q&&x.length>2)return ['perguntas'];
    if(x.length<=2&&x.some(function(w){return POSS[w];}))return ['poss'];
    if(x.length<=4&&x.some(function(w){return PREP[w];})&&/front|behind|under/.test(ex))return ['prep'];
    return [];}
  if(g.length===1&&x.length>3){var v=g[0];return BE[v]?['be']:POSS[v]?['poss']:DEM[v]?['dem']:ART[v]?['art']:PREP[v]?['prep']:[];} /* lacuna: so conta quando a troca e de gramatica */
  if(g.slice().sort().join(' ')===x.slice().sort().join(' '))return q&&g.join(' ')!==x.join(' ')?['perguntas']:[];
  var d=dif(g,x);if(d.c/Math.max(g.length,x.length)<.3&&!q)return [];
  if(q&&(g[0]!==x[0]&&!perto(x[0],[g[0]])||d.x.concat(d.g).some(function(w){return INI[w];})))o.perguntas=1;
  d.x.forEach(function(b){
    var fora=d.g.filter(function(a){return x.indexOf(a)<0;}),c=fora.filter(function(a){return plu(a,b);})[0];
    if(c){o.plural=1;return;}
    if(DEM[b]){o.dem=1;return;}if(POSS[b]){o.poss=1;return;}if(BE[b]){if(!q)o.be=1;return;}if(PREP[b]){o.prep=1;return;}if(ART[b]){o.art=1;return;}
    if(perto(b,fora))o.orto=1;});
  return ORD.filter(function(k){return o[k];});}

/* ---- datas ---- */
function hoje(){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function mais(d,n){return new Date(Date.parse(d+'T12:00:00Z')+n*DAY).toISOString().slice(0,10);}
function seg(d){return mais(d,-((new Date(d+'T12:00:00Z').getUTCDay()+6)%7));}
function dm(d){return d.slice(8,10)+'/'+d.slice(5,7);}
function semana(h){var r=REC.filter(function(x){return h>=x[0]&&h<=x[1];})[0];return r?{d:seg(mais(r[1],1)),volta:true}:{d:seg(h)};}
function diaPost(h,s){var t=mais(s,1),a=mais(h,1);return t<a?a:t;}

/* ---- dados ---- */
function tudo(f){var o=[],n=1000;return (function p(i){return f().range(i,i+n-1).then(function(r){if(r.error)throw r.error;o=o.concat(r.data||[]);return (r.data||[]).length===n&&i<2e4?p(i+n):o;});})(0);}
function resume(){
  var ok={},h=hoje(),de=mais(h,-45);X.profiles().forEach(function(p){if(!p.is_admin&&!p.is_test&&p.status==='approved')ok[p.id]=1;});
  C.E=C.erros.filter(function(e){return ok[e.user_id];}).map(function(e){return {u:e.user_id,d:e.created_at,g:e.given,x:e.expected,k:assuntos(e)};});
  C.A=C.tent.filter(function(a){return ok[a.user_id];});
  var al={},R={};ORD.forEach(function(k){R[k]={k:k,u:{},n:0,ex:[]};});
  C.E.forEach(function(e){if(e.d.slice(0,10)<de)return;al[e.u]=1;e.k.forEach(function(k){var r=R[k];r.u[e.u]=1;r.n++;var g=pal(e.g),x=pal(e.x);
    if(e.k.length===1&&g.length>2&&x.length>2&&x.length<11&&dif(g,x).g.length<3&&dif(g,x).x.length<3&&!/[=<>]|->/.test(e.g))r.ex.push([e.g.trim(),e.x.trim()]);});});
  C.de=de;C.al=Object.keys(al).length;
  C.R=ORD.map(function(k){var r=R[k],v={};r.a=Object.keys(r.u).length;r.ex=r.ex.reverse().filter(function(q){var z=pal(q[1]).join(' ');if(v[z])return false;v[z]=1;return true;}).slice(0,3);return r;}).sort(function(a,b){return b.a-a.a||b.n-a.n;});}
function carrega(){
  var s=X.sb,ini=new Date(Date.now()-62*DAY).toISOString();
  return Promise.all([
    tudo(function(){return s.from('attempt_errors').select('user_id,given,expected,created_at').gte('created_at',ini).order('id');}),
    tudo(function(){return s.from('attempts').select('user_id,total,created_at').gte('created_at',ini).order('id');}),
    s.from('class_theme').select('week_start,topic').order('week_start',{ascending:false}).limit(12),
    s.from('instagram_posts').select('id,data,status,publicado_em,url_feed,url_video').eq('autor',AUTOR).neq('status','cancelado').order('id',{ascending:false}).limit(60)
  ]).then(function(r){if(r[2].error)throw r[2].error;if(r[3].error)throw r[3].error;C={erros:r[0],tent:r[1],temas:r[2].data||[],posts:r[3].data||[]};resume();return escolhe();});}
/* um tema por semana: o assunto com mais alunos que nao foi tema nas 4 semanas anteriores */
function escolhe(){
  var w=semana(hoje());C.w=w;C.t=C.temas.filter(function(x){return x.week_start===w.d;})[0];if(C.t)return;
  var us={};C.temas.forEach(function(x){if(x.week_start<w.d&&x.week_start>=mais(w.d,-28))us[x.topic]=1;});
  var r=C.R.filter(function(x){return !us[x.k]&&x.a>1;})[0];if(!r)return;
  C.t={week_start:w.d,topic:r.k};C.temas.unshift(C.t);
  return X.sb.from('class_theme').upsert(C.t,{onConflict:'week_start',ignoreDuplicates:true}).then(function(){},function(){});}
/* erros do assunto a cada 100 respostas, 4 semanas antes e 3 semanas depois; antes de 16/12/2026 o registro era falho */
function taxa(k,a,b){var u={},n=0,q=0;C.A.forEach(function(x){var d=x.created_at.slice(0,10);if(d>=a&&d<b){n+=x.total||0;u[x.user_id]=1;}});C.E.forEach(function(e){var d=e.d.slice(0,10);if(d>=a&&d<b&&e.k.indexOf(k)>=0)q++;});return n>=100&&Object.keys(u).length>2?q/n*100:null;}
function compara(){var h=hoje(),t=C.temas.filter(function(x){return mais(x.week_start,21)<=h&&mais(x.week_start,42)>h;})[0];if(!t)return null;
  var i=mais(t.week_start,-28);if(i<LIMPO)i=LIMPO;var a=taxa(t.topic,i,t.week_start),b=taxa(t.topic,t.week_start,mais(t.week_start,21));return {k:t.topic,a:a,b:b};}
function num(v){return v.toFixed(1).replace('.',',');}

/* ---- tela ---- */
function css(){if(D.getElementById('tm-css'))return;var s=D.createElement('style');s.id='tm-css';s.textContent=
'.tm{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:0 0 14px;max-width:720px}.tm h2{margin:0 0 6px;border:0;padding:0}.tm h3{margin:0;font-size:1.05rem}.tm .m,.tm-d .m{color:var(--muted);font-size:.92rem;line-height:1.45;margin:0}.tm button,.tm-d button{border-radius:99px!important;min-height:44px;padding:6px 18px}'+
'.tm-s{display:flex;gap:12px;border-top:1px solid var(--line);padding:14px 0}.tm .m+.tm-s{margin-top:12px}.tm-s>b{width:28px;height:28px;border-radius:50%;background:#C9A24B;color:#142040;display:grid;place-items:center;flex:none;font-size:.95rem}.tm-s>div{flex:1;min-width:0}.tm-r{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}'+
'.tm-x{display:flex;gap:8px;align-items:flex-start;line-height:1.35;margin:6px 0;overflow-wrap:anywhere}.tm-x svg{width:18px;height:18px;flex:none;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;margin-top:2px;stroke:var(--ok)}.tm-x.no svg{stroke:var(--bad)}'+
'.tm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.tm-l{border-top:1px solid var(--line);padding:12px 0}.tm button.tm-h{display:grid!important;grid-template-columns:1fr auto 20px;gap:4px 12px;align-items:center;width:100%;text-align:left;background:none!important;border:0!important;box-shadow:none!important;color:inherit!important;padding:4px 0;border-radius:8px!important;font:inherit}.tm-h h3{overflow-wrap:anywhere}.tm-h small{color:var(--muted)}.tm-h svg{width:20px;height:20px;fill:none;stroke:var(--muted);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.tm-h[aria-expanded=true] svg{transform:rotate(90deg)}.tm-b{grid-column:1/3;height:8px;border-radius:9px;background:var(--line);overflow:hidden}.tm-b i{display:block;height:100%;background:#C9A24B;border-radius:9px}.tm-o{background:var(--surface);border-radius:12px;padding:12px 14px;margin-top:12px}'+
'.tm-d{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--card);color:var(--ink)}.tm-d>div{max-width:820px;margin:0 auto;padding:18px 18px 60px;font-size:1.15rem}.tm-d header{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;background:none;padding:0;margin:0 0 12px;position:static}.tm-d h2{margin:0;border:0;padding:0;font-size:1.6rem;line-height:1.2}.tm-d h3{margin:26px 0 6px;font-size:1.2rem}.tm-d .rg{border-left:3px solid #C9A24B;padding:2px 0 2px 14px;margin:0;line-height:1.5}.tm-d ol{list-style:none;margin:0;padding:0}.tm-d li{border-top:1px solid var(--line);padding:14px 0;margin:0}.tm-d li>p{margin:0;font-size:1.3rem;line-height:1.35}.tm-d li button{margin-top:10px}.tm-d .tm-x{font-size:1.3rem;margin:10px 0 0}.tm-d .tm-x svg{width:24px;height:24px}';D.head.appendChild(s);}
var IC={no:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',seta:'<path d="M9 5l7 7-7 7"/>'};
function svg(k){var d=D.createElement('div');d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';return d.firstChild;}
function linha(ok,t){return el('div',{class:'tm-x'+(ok?'':' no')},svg(ok?'ok':'no'),el('span',{},el('span',{class:'tm-sr'},ok?'Certo: ':'Errado: '),t));}
function par(q){return el('div',{},linha(0,q[0]),linha(1,q[1]));}
function bt(t,f,c){var b=el('button',{type:'button',class:c||''},t);b.onclick=function(){f(b);};return b;}
function passo(n){return el.apply(null,['div',{class:'tm-s'},el('b',{'aria-hidden':'true'},String(n))].concat(el.apply(null,['div',{}].concat([].slice.call(arguments,1)))));}
function dado(k){return C.R.filter(function(r){return r.k===k;})[0];}
function quantos(r){return r.a+' de '+C.al+' alunos';}
function postDe(k){return C.posts.filter(function(p){return (String((p.url_feed||[])[0]||'')+' '+(p.url_video||'')).search('(/temas/|-tema-)'+k+'[-.]')>=0;})[0];}

function desenha(){
  BOX.textContent='';BOX.hidden=!C.t;if(!C.t)return;
  var c=el('section',{class:'tm','aria-label':'Tema da semana'});BOX.append(c);
  if(LISTA){lista(c);return;}
  var k=C.t.topic,t=T[k],r=dado(k),p=postDe(k),st=p?p.status:'',tp=el('span',{},'Post pronto');
  temVideo(k).then(function(v){tp.textContent=(p?p.url_video:v)?'Vídeo do Leo na lousa':'Carrossel de 5 imagens';});
  c.append(el('h2',{},(C.w.volta?'Tema da volta às aulas: ':'Tema da semana: ')+(/^\w+,/.test(t.n)?t.n:t.n.charAt(0).toLowerCase()+t.n.slice(1))),
    el('p',{class:'m'},(C.w.volta?'Para a semana de '+dm(C.w.d)+'. ':'')+(r.a?quantos(r)+' erraram isto nos exercícios desde '+dm(C.de)+'.':'Nenhum erro deste assunto desde '+dm(C.de)+'.')),
    passo(1,el('h3',{},'Revisão de 5 minutos'),el('p',{class:'m'},'Para o começo das aulas. Pode compartilhar a tela: não aparece nada de aluno.'),par(t.fix[0]),el('div',{class:'tm-r'},bt('Abrir revisão',function(){revisao(k);}))),
    passo(2,el('h3',{},'Post para o Instagram'),el('p',{class:'m'},tp,': "'+t.titulo+'". '+(st==='publicado'?'Já publicado'+(p.publicado_em?' em '+dm(p.publicado_em.slice(0,10)):'')+'.':st==='aprovado'||st==='publicando'?'Aprovado por você.':'Só sai com o seu okay.')),el('div',{class:'tm-r'},bt('Ver post',function(b){post(k,p,b);}))));
  var q=compara(),x='Três semanas depois do tema, o app compara os erros de antes e de depois.';
  if(q)x=q.a==null||q.b==null?T[q.k].n+': ainda há poucos exercícios para comparar.':T[q.k].n+': de '+num(q.a)+' para '+num(q.b)+' erros a cada 100 respostas. '+(q.b<q.a*.85?'Melhorou.':q.b>q.a*1.15?'Ainda precisa de atenção.':'Ficou parecido.');
  c.append(passo(3,el('h3',{},'Conferir se melhorou'),el('p',{class:'m'},x)),el('div',{class:'tm-r',style:'margin-top:0'},bt('Trocar o tema',function(){LISTA=true;ABERTO=null;desenha();foca('h2');},'ghost')));}
function foca(s){var h=BOX.querySelector(s);if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});BOX.scrollIntoView({block:'nearest'});}}
function lista(c){
  c.append(el('h2',{},'O que os alunos mais erram'),el('p',{class:'m',style:'margin-bottom:12px'},'Exercícios desde '+dm(C.de)+', sem nomes. A separação por assunto é aproximada.'));
  C.R.forEach(function(r){
    var on=ABERTO===r.k,at=C.t.topic===r.k,i=el('i');i.style.width=(C.al?r.a/C.al*100:0)+'%';
    var h=el('button',{type:'button',class:'tm-h','aria-expanded':on?'true':'false','data-k':r.k},el('h3',{},T[r.k].n),el('small',{},quantos(r)),svg('seta'),el('span',{class:'tm-b'},i));
    h.onclick=function(){ABERTO=on?null:r.k;desenha();var b=BOX.querySelector('[data-k="'+r.k+'"]');if(b)b.focus();};
    var l=el('div',{class:'tm-l'},h);
    if(on){var o=el('div',{class:'tm-o'});if(r.ex.length)r.ex.forEach(function(q){o.append(par(q));});else o.append(el('p',{class:'m'},'Exemplo:'),par(T[r.k].fix[0]));
      o.append(at?el('p',{class:'m',style:'margin-top:10px'},'É o tema atual.'):el('div',{class:'tm-r'},bt('Usar este tema',function(b){troca(r.k,b);})));l.append(o);}
    c.append(l);});
  c.append(el('div',{class:'tm-r'},bt('Voltar',function(){LISTA=false;desenha();foca('h2');},'ghost')));}
function erro(){W.BL_DLG.alert('Não consegui salvar. Verifique a conexão e tente de novo.');}
function troca(k,b){b.disabled=true;
  Promise.resolve(X.sb.from('class_theme').upsert({week_start:C.w.d,topic:k,updated_at:new Date().toISOString()},{onConflict:'week_start'})).then(function(r){if(r&&r.error)throw r.error;C.t.topic=k;LISTA=false;desenha();foca('h2');}).catch(function(){b.disabled=false;erro();});}

function revisao(k){
  var t=T[k],d=el('dialog',{class:'tm-d','aria-labelledby':'tm-rt','data-noi18n':'1'}),fecha=function(){d.close();};
  function item(p,r,n){var li=el('li',{},p),b=bt('Mostrar resposta',function(){b.replaceWith(el('div',{},linha(1,r),n?el('p',{class:'m'},n):null));});li.append(b);return li;}
  var a=el('ol'),f=el('ol');
  t.fix.forEach(function(q){a.append(item(el('p',{},q[0]),q[1],q[2]));});t.falas.forEach(function(q){f.append(item(el('p',{},q[0]),q[1]));});
  d.append(el('div',{},el('header',{},el('h2',{id:'tm-rt'},t.n),bt('Fechar',fecha,'ghost')),el('p',{class:'rg'},t.regra),el('h3',{},'Corrija a frase'),a,el('h3',{},'Fale'),el('p',{class:'m',style:'margin-bottom:10px'},t.tarefa),f));
  d.addEventListener('close',function(){D.documentElement.style.overflow='';d.remove();});
  D.body.append(d);D.documentElement.style.overflow='hidden';d.showModal();}

/* o post so entra na fila quando o professor abre; continua dependendo do "Okay, pode postar" */
function post(k,p,b){
  function abre(id){W.PostDia.abrir=id;X.go('social');}
  if(p){abre(p.id);return;}
  var t=T[k],fotos=[1,2,3,4,5].map(function(i){return SITE+k+'-'+i+'.jpg';});b.disabled=true;
  temVideo(k).then(function(v){return X.sb.from('instagram_posts').insert({data:diaPost(hoje(),C.w.d),formato:v?'reel':'carrossel',url_video:v?VID+k+'.mp4':null,idioma_foco:'ingles',tema_palavras:t.n+' ('+t.fix.slice(0,3).map(function(q){return q[1];}).join(' / ')+')',titulo:t.titulo,autor:AUTOR,legenda:t.leg+'\n\n'+t.tags,url_feed:v?null:fotos,texto_slides:[t.titulo].concat(t.fix.slice(0,3).map(function(q){return q[0]+' > '+q[1];})),status:'pronto_para_publicar',obs:'EXTRA do tema da semana, 13h. Não ocupa a data do post diário.'}).select('id,data,status,publicado_em,url_feed,url_video').single();}).then(function(r){if(r.error)throw r.error;C.posts.unshift(r.data);b.disabled=false;desenha();abre(r.data.id);}).catch(function(){b.disabled=false;erro();});}

function mount(box,o){X=o;el=o.el;BOX=box;css();return carrega().then(desenha,function(){/* sem conexao: o cartao nao aparece */});}
W.BLTema={mount:mount,assuntos:assuntos,T:T,recarrega:function(){if(X&&!LISTA)return carrega().then(desenha,function(){});}};
})(window);
