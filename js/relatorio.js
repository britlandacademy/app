/* Relatorio de estudo do aluno (ficha > Relatorio). So o professor ve.
   BLRel.mount(caixa,{sb,uid,es,nome}) busca student_report e desenha; BLRel.calc(dados,agora) so faz as contas (testavel).
   Regra: sem dados suficientes, o cartao diz isso e nada e concluido. Nada aqui usa IA. */
(function(W){
'use strict';
var D=document,DAY=864e5,H=36e5,JAN=90;
var TIPO={check:'Lesson Check',mc:'Múltipla escolha',cloze:'Completar a frase',order:'Ordenar palavras',fix:'Corrigir a frase',type:'Escrever',lmc:'Ouvir e escolher',lnum:'Ouvir e escolher',ldict:'Ditado curto',gram:'Gramática',dele:'DELE',
 'wb:match':'Ligar imagem e palavra','wb:pics':'Ligar imagem e palavra','wb:pic':'Ligar imagem e palavra','wb:body':'Ligar imagem e palavra','wb:A':'Ligar imagem e palavra','wb:choice':'Múltipla escolha','wb:B':'Múltipla escolha','wb:C':'Ligar imagem e palavra','wb:mistake':'Corrigir a frase','wb:D':'Corrigir a frase','wb:order':'Ordenar palavras','wb:gap':'Completar a frase','wb:bank':'Completar a frase','wb:H':'Completar a frase','wb:E':'Múltipla escolha','wb:F':'Verdadeiro ou falso','wb:G':'Verdadeiro ou falso','wb:tf':'Verdadeiro ou falso','wb:free':'Escrever','wb:I':'Escrever','wb:dict':'Ditado','wb:J':'Ditado','wb:mkq':'Montar perguntas','wb:kw':'Reescrever a frase','wb:wf':'Formar palavras','wb:hd':'Escolher títulos'};
var DIAS=['seg','ter','qua','qui','sex','sáb','dom'],PER=[['manhã',5,12],['tarde',12,18],['noite',18,24],['madrugada',0,5]],DE={'manhã':'de manhã','tarde':'à tarde','noite':'à noite','madrugada':'de madrugada'};
function pc(s,t){return t?Math.round(s/t*100):null;}
function soma(L){var s=0,t=0;L.forEach(function(a){s+=a.s;t+=a.t;});return {s:s,t:t,p:pc(s,t),n:L.length};}
function loc(d,tz){var p={};new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',weekday:'short',hourCycle:'h23'}).formatToParts(d).forEach(function(x){p[x.type]=x.value;});
  return {dia:p.year+'-'+p.month+'-'+p.day,h:+p.hour,w:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday)};}
function pl(n,a,b){return n+' '+(n===1?a:b);}
function min(L){L=L.slice().sort(function(a,b){return a-b;});return L.length?L[Math.floor(L.length/2)]:0;}
function tempo(s){return s<60?Math.round(s)+' s':(Math.round(s/30)/2+' min').replace('.',',');}
function calc(d,agora){
  agora=agora||Date.now();var tz=d.tz||'America/Sao_Paulo';try{loc(new Date(),tz);}catch(e){tz='America/Sao_Paulo';}
  var A=(d.att||[]).map(function(a){var t=+new Date(a.at),x=loc(new Date(t),tz);return {k:a.k,l:a.l,e:a.e,s:Math.min(a.s||0,a.t||0),t:a.t||0,m:/^l\d+a/.test(a.e)?'listening':a.m,y:/^l\d+a/.test(a.e)?'lmc':a.y,at:t,dia:x.dia,h:x.h,w:x.w};}).filter(function(a){return a.t>0&&a.at<=agora;}),
    R=A.filter(function(a){return a.at>agora-JAN*DAY;}),o={tz:tz,total:A.length,rec:R.length};
  function dias(L){var m={};L.forEach(function(a){m[a.dia]=1;});return Object.keys(m).sort();}
  /* mes: 30 dias e os 30 anteriores */
  var m1=A.filter(function(a){return a.at>agora-30*DAY;}),m0=A.filter(function(a){return a.at<=agora-30*DAY&&a.at>agora-60*DAY;});
  o.mes={ok:m1.length+m0.length>=5&&A.length&&A[0].at<=agora-45*DAY,a:{d:dias(m1).length,n:m1.length,p:soma(m1).p},b:{d:dias(m0).length,n:m0.length,p:soma(m0).p}};
  o.ult=A.length?Math.floor((agora-A[A.length-1].at)/DAY):null;
  /* horarios */
  var g=PER.map(function(){return [0,0,0,0,0,0,0];}),hs={},pp=PER.map(function(){return [];});
  R.forEach(function(a){PER.forEach(function(p,i){if(a.h>=p[1]&&a.h<p[2]){g[i][a.w]++;pp[i].push(a);}});hs[a.h]=(hs[a.h]||0)+1;});
  var pic=Object.keys(hs).sort(function(x,y){return hs[y]-hs[x];})[0],ac=PER.map(function(p,i){var s=soma(pp[i]);return {n:p[0],q:s.n,p:s.p};}).filter(function(x){return x.q>=5;}).sort(function(x,y){return y.p-x.p;});
  o.hora={ok:R.length>=10,grade:g,pico:pic===undefined?null:+pic,hs:hs,ac:ac};
  /* aulas */
  var pv=(d.pv||[]).map(function(x){return +new Date(x);}).concat(R.map(function(a){return a.at;})),p0=+new Date(d.pv0||0),C=(d.cls||[]).map(function(x){return +new Date(x);}).filter(function(c){return c>=p0+DAY&&c<=agora-DAY;}).sort(function(a,b){return a-b;});
  function tem(a,b){return pv.some(function(t){return t>=a&&t<b;});}
  var au={n:C.length,antes:0,dur:0,dep:0};C.forEach(function(c){if(tem(c-DAY,c-20*6e4))au.antes++;if(tem(c-20*6e4,c+50*6e4))au.dur++;if(tem(c+50*6e4,c+DAY))au.dep++;});au.ok=C.length>=4;o.aula=au;
  /* erros por assunto e erros repetidos */
  var E=d.err||[],as={},rep={},sem=0;
  E.forEach(function(e){var L=!d.es&&W.BLTema?W.BLTema.assuntos(e):[],k=L.length?W.BLTema.T[L[0]].n:e.g||null;if(k){(as[k]=as[k]||{n:0,ex:[]}).n++;if(e.given&&as[k].ex.length<3&&!as[k].ex.some(function(z){return z.expected===e.expected;}))as[k].ex.push(e);}else sem++;
    if(!e.expected||!e.given)return;var q=[e.k,e.l,e.e,e.expected].join('|'),r=rep[q]=rep[q]||{e:e,dias:{}};r.dias[loc(new Date(e.at),tz).dia]=1;r.e=e;});
  o.erro={ok:E.length>=5,n:E.length,sem:sem,top:Object.keys(as).map(function(k){return {n:k,q:as[k].n,ex:as[k].ex};}).sort(function(a,b){return b.q-a.q;}).slice(0,5)};
  o.volta={ok:E.length>=5,L:Object.keys(rep).map(function(k){return {e:rep[k].e,d:Object.keys(rep[k].dias).length};}).filter(function(x){return x.d>1;}).sort(function(a,b){return b.d-a.d;})};
  /* refazer depois de nota baixa (menos de 70%) */
  var by={};R.forEach(function(a){var k=a.k+'|'+a.l+'|'+a.e;(by[k]=by[k]||[]).push(a);});var lo=0,re=[],falta=[];
  Object.keys(by).forEach(function(k){var L=by[k],i=L.findIndex(function(a){return a.s/a.t<.7;});if(i<0)return;lo++;if(L.length>i+1)re.push([L[i],L[L.length-1]]);else falta.push(L[i]);});
  o.refaz={ok:lo>=3,baixas:lo,re:re.length,de:soma(re.map(function(x){return x[0];})).p,para:soma(re.map(function(x){return x[1];})).p,falta:falta.sort(function(a,b){return b.at-a.at;})};
  /* constancia */
  var dd=dias(R),mx=0,de=null,i;for(i=1;i<=dd.length;i++){var z=i<dd.length?dd[i]:loc(new Date(agora),tz).dia,df=Math.round((new Date(z)-new Date(dd[i-1]))/DAY)-1;if(df>mx){mx=df;de=[dd[i-1],i<dd.length?z:null];}}
  var ves=R.filter(function(a){return C.some(function(c){return a.at>=c-DAY&&a.at<c;});}).length,desde=R.filter(function(a){return a.at>=p0;}).length;
  o.const={ok:dd.length>=4,pausa:mx,de:de,dias:dd.length,ves:C.length>=4&&desde?pc(ves,desde):null};
  /* leitura e escuta */
  var le=soma(R.filter(function(a){return a.m!=='listening';})),es=soma(R.filter(function(a){return a.m==='listening';}));o.lo={ok:le.n>=5&&es.n>=5,le:le,es:es};
  /* efeito do estudo: metade das semanas com mais atividades e metade com menos */
  var sm={};A.forEach(function(a){var s=Math.floor((a.at/DAY+3)/7);(sm[s]=sm[s]||[]).push(a);});
  var S=Object.keys(sm).map(function(k){return sm[k];}).filter(function(L){return L.length>=2;}).sort(function(a,b){return b.length-a.length;}),mt=Math.floor(S.length/2),
    f=function(L){return L.reduce(function(x,y){return x.concat(y);},[]);},mais=f(S.slice(0,mt)),men=f(S.slice(S.length-mt));
  o.efeito={ok:S.length>=6&&mais.length/mt>=1.5*men.length/mt,sem:S.length,mais:mais.length?100-soma(mais).p:null,menos:men.length?100-soma(men).p:null,qm:mt?Math.round(mais.length/mt):0,qn:mt?Math.round(men.length/mt):0};
  /* preferidos */
  var ty={};R.forEach(function(a){var n=TIPO[a.y]||'Outros';(ty[n]=ty[n]||[]).push(a);});
  o.pref={ok:R.length>=10,L:Object.keys(ty).map(function(k){var s=soma(ty[k]);return {n:k,q:s.n,p:s.p};}).sort(function(a,b){return b.q-a.q;})};
  /* tempo e saidas */
  var T=d.tm||[],jg=T.filter(function(t){return t.g;}).length;
  o.conc={ok:T.length>=5,n:T.length,med:min(T.map(function(t){return t.s;})),sai:T.reduce(function(a,t){return a+t.n;},0),com:T.filter(function(t){return t.n>0;}).length,fora:T.reduce(function(a,t){return a+t.w;},0),jogo:pc(jg,T.length)};
  o.conc.seq=T.slice(-40).map(function(t){return t.n>0;});
  /* calendario de 13 semanas (segunda a domingo) e atividades por semana */
  var hj=loc(new Date(agora),tz),nd={},cd={};A.forEach(function(a){nd[a.dia]=(nd[a.dia]||0)+1;});C.forEach(function(c){cd[loc(new Date(c),tz).dia]=1;});
  var z0=+new Date(hj.dia+'T12:00:00Z')-(hj.w+84)*DAY,ini=A.length?A[0].dia:hj.dia;o.cal=[];for(i=0;i<91;i++){var dx=new Date(z0+i*DAY).toISOString().slice(0,10);o.cal.push(dx>hj.dia?null:{d:dx,n:nd[dx]||0,c:!!cd[dx],a:dx<ini});}
  o.sem=[];for(i=0;i<13;i++){var W0=o.cal.slice(i*7,i*7+7).filter(Boolean).map(function(x){return x.d;}),La=A.filter(function(a){return W0.indexOf(a.dia)>=0;});o.sem.push({n:La.length,p:soma(La).p,d:W0[0]});}
  o.nota={ask:+d.ask||0,words:+d.words||0,n:+d.notes||0};
  /* frases do resumo */
  var F=[];
  if(o.ult===null)F.push('Ainda não fez nenhuma atividade no app.');
  else if(o.ult>=14)F.push('Está há '+o.ult+' dias sem fazer atividades.');
  if(o.mes.ok){var df1=o.mes.a.d-o.mes.b.d;F.push('Estudou '+pl(o.mes.a.d,'dia','dias')+' nos últimos 30'+(df1?', '+Math.abs(df1)+(df1>0?' a mais':' a menos')+' que nos 30 anteriores.':', igual aos 30 anteriores.'));}
  else if(m1.length)F.push('Estudou '+pl(o.mes.a.d,'dia','dias')+' nos últimos 30.');
  if(o.hora.ok)F.push('Estuda mais por volta das '+o.hora.pico+'h'+(ac.length>1&&ac[0].p-ac[ac.length-1].p>=5?' e acerta mais '+DE[ac[0].n]+'.':'.'));
  if(au.ok){var a1=au.antes/au.n>=.5,b1=au.dep/au.n>=.5;F.push(a1&&b1?'Abre o app antes e depois da maioria das aulas.':a1?'Costuma abrir o app antes da aula, e menos depois.':b1?'Costuma abrir o app depois da aula, e menos antes.':'Quase sempre passa pela aula sem abrir o app na véspera nem no dia seguinte.');}
  if(o.erro.ok&&o.erro.top.length)F.push('O assunto com mais erros é: '+o.erro.top[0].n+'.');
  o.frases=F.slice(0,5);
  /* o que fazer: no maximo 3 */
  var G=[];
  if(o.nota.ask)G.push('Responder '+(o.nota.ask===1?'à dúvida anotada':'às '+o.nota.ask+' dúvidas anotadas')+' pelo aluno.');
  if(o.ult===null)G.push('Mostrar um exercício do app na aula e fazer o primeiro junto.');else if(o.ult>=14)G.push('Perguntar como está a rotina e combinar um dia fixo para o app.');
  if(o.erro.ok&&o.erro.top.length)G.push('Retomar: '+o.erro.top[0].n+'.');
  if(o.volta.L.length)G.push('Conferir '+(o.volta.L.length===1?'o erro que se repetiu':'os '+o.volta.L.length+' erros que se repetiram')+' em dias diferentes.');
  if(o.lo.ok&&o.lo.le.p-o.lo.es.p>=10)G.push('Indicar mais exercícios de escuta.');
  if(o.refaz.ok&&o.refaz.falta.length){var q=o.refaz.falta[0];G.push('Pedir para refazer o exercício da lição '+(q.l>1000?q.l-1000:q.l)+' (acertou '+pc(q.s,q.t)+'%).');}
  if(au.ok&&au.antes/au.n<.5)G.push('Sugerir 10 minutos no app antes da aula.');
  o.fazer=G.slice(0,3);
  return o;
}
/* ----- graficos (SVG) ----- */
var AZ='#1f3b6e',OU='#b98a1e',TR='#e6dabb';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function svg(w,al,b,x){return '<svg class="gr" viewBox="0 0 '+w+' '+al+'" role="img" aria-label="'+esc(x)+'">'+b+'</svg>';}
function tx(x,y,t,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.s||13)+'" text-anchor="'+(o.a||'middle')+'" fill="'+(o.c||'#4d4535')+'"'+(o.b?' font-weight="700"':'')+'>'+esc(t)+'</text>';}
function anel(cx,cy,R,p,cor,fundo,g){var L=2*Math.PI*R,v=Math.max(0,Math.min(1,p));return '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="'+fundo+'" stroke-width="'+g+'"/>'+(v?'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="'+cor+'" stroke-width="'+g+'" stroke-linecap="round" stroke-dasharray="'+(L*v).toFixed(1)+' '+L.toFixed(1)+'" transform="rotate(-90 '+cx+' '+cy+')"/>':'');}
function col(x,y,w,al,cor){return al<=0?'':'<path d="M'+x+' '+(y+al)+'V'+(y+Math.min(4,al))+'q0-'+Math.min(4,al)+' 4-'+Math.min(4,al)+'h'+(w-8)+'q4 0 4 '+Math.min(4,al)+'V'+(y+al)+'z" fill="'+cor+'"/>';}
function lin(x,y,w,v,cor,g){g=g||12;return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+g+'" rx="4" fill="'+TR+'"/>'+(v>0?'<rect x="'+x+'" y="'+y+'" width="'+Math.max(6,w*v)+'" height="'+g+'" rx="4" fill="'+cor+'"/>':'');}
function corta(t,n){t=String(t);return t.length>n?t.slice(0,n-1).trim()+'…':t;}
function calend(o,q){var b='',mx=Math.max.apply(null,o.cal.map(function(x){return x?x.n:0;}).concat(1));o.cal.forEach(function(x,i){if(!x)return;var X=24+Math.floor(i/7)*20.5,Y=(i%7)*16+2,k=x.n?Math.max(1,Math.ceil(x.n/mx*5)):0;b+='<rect x="'+X+'" y="'+Y+'" width="17.5" height="13" rx="3" fill="'+(k?COR[k]:'#efe6cc')+'"'+(x.c?' stroke="'+OU+'" stroke-width="2.2"':'')+(x.a?' opacity=".45"':'')+'/>';});
  ['S','T','Q','Q','S','S','D'].forEach(function(d,i){b+=tx(9,i*16+13,d,{s:11.5});});return svg(292,q?116:116,b,'Dias de estudo nas últimas 13 semanas');}
function semanas(o,cor){var b='',mx=Math.max.apply(null,o.sem.map(function(x){return x.n;}).concat(1));o.sem.forEach(function(x,i){var al=Math.round(x.n/mx*62);b+='<rect x="'+(4+i*22)+'" y="80" width="18" height="2" fill="'+TR+'"/>'+col(4+i*22,80-al,18,al,i>8?cor:'#9fb0cf');if(x.n===mx||i===12)b+=tx(13+i*22,74-al,x.n,{s:12.5,b:1});});return svg(292,100,b+tx(4,97,'há 3 meses',{a:'start',s:12})+tx(288,97,'agora',{a:'end',s:12}),'Atividades por semana nas últimas 13 semanas');}
var VIZ={
'Horário preferido':function(o){var b='',h=[],i;for(i=0;i<24;i++)h.push(o.hora.hs[i]||0);var mx=Math.max.apply(null,h);h.forEach(function(v,i){var al=Math.round(v/mx*58);b+=col(3+i*12,72-al,10,al,i===o.hora.pico?OU:AZ)+'<rect x="'+(3+i*12)+'" y="73" width="10" height="2" fill="'+TR+'"/>';});[0,6,12,18].forEach(function(i){b+=tx(8+i*12,91,i+'h',{s:12});});return svg(292,96,b+tx(291,91,'23h',{s:12,a:'end'}),'Atividades por hora do dia');},
'Antes ou depois da aula':function(o){var a=o.aula,b='<path d="M46 40H246" stroke="'+TR+'" stroke-width="4"/>';[['antes',a.antes,46],['na aula',a.dur,146],['depois',a.dep,246]].forEach(function(z){b+='<circle cx="'+z[2]+'" cy="40" r="38" fill="#fffdf6"/>'+anel(z[2],40,31,z[1]/a.n,AZ,TR,10)+tx(z[2],46,z[1]+'/'+a.n,{b:1,s:16,c:'#0b1733'})+tx(z[2],94,z[0],{s:14});});return svg(292,100,b,'Aulas em que abriu o app antes, durante e depois');},
'Mais erros':function(o){var T=o.erro.top.slice(0,4),b='';T.forEach(function(y,i){b+=tx(0,i*34+13,corta(y.n,34),{a:'start',s:14})+lin(0,i*34+18,258,y.q/T[0].q,i?AZ:OU)+tx(290,i*34+29,y.q,{a:'end',b:1,s:14});});return svg(292,T.length*34,b,'Erros por assunto');},
'Erros que voltam':function(o){var L=o.volta.L.slice(0,3),b='';if(!L.length)return '';L.forEach(function(y,i){b+=tx(0,i*40+14,corta(y.e.expected,34),{a:'start',s:14,b:1});for(var k=0;k<Math.min(12,y.d);k++)b+='<circle cx="'+(8+k*22)+'" cy="'+(i*40+27)+'" r="7" fill="'+OU+'"/>';});return svg(292,L.length*40,b,'Dias em que cada erro se repetiu');},
'Refaz nota baixa':function(o){var q=o.refaz,b='',i;for(i=0;i<Math.min(12,q.baixas);i++)b+='<circle cx="'+(11+i*24)+'" cy="13" r="9" fill="'+(i<q.re*Math.min(12,q.baixas)/q.baixas?AZ:'none')+'" stroke="'+AZ+'" stroke-width="2"/>';
  if(q.re){var X=function(p){return 8+p*2.76;};b+='<rect x="8" y="64" width="276" height="5" rx="2.5" fill="'+TR+'"/><path d="M'+X(q.de)+' 66.500H'+X(q.para)+'" stroke="'+AZ+'" stroke-width="5"/><circle cx="'+X(q.de)+'" cy="66.5" r="9" fill="#fffdf6" stroke="'+AZ+'" stroke-width="3"/><circle cx="'+X(q.para)+'" cy="66.5" r="10" fill="'+OU+'"/>'+tx(X(q.de),50,q.de+'%',{b:1,s:14,a:Math.abs(q.de-q.para)<14?(q.de<q.para?'end':'start'):'middle'})+tx(X(q.para),50,q.para+'%',{b:1,s:14,a:Math.abs(q.de-q.para)<14?(q.de<q.para?'start':'end'):'middle'})+tx(8,92,'0%',{a:'start',s:12})+tx(284,92,'100%',{a:'end',s:12});}
  return svg(292,q.re?96:26,b,'Notas baixas refeitas e mudança no acerto');},
'Maior pausa':function(o){return calend(o)+'<span class="lg"><i style="background:'+AZ+'"></i>estudou<i style="background:#fffdf6;border:2px solid '+OU+'"></i>dia de aula</span>';},
'Leitura e escuta':function(o){var b='';[['Leitura',o.lo.le.p,78,AZ],['Escuta',o.lo.es.p,214,OU]].forEach(function(z){b+=anel(z[2],50,40,z[1]/100,z[3],TR,13)+tx(z[2],57,z[1]+'%',{b:1,s:20,c:'#0b1733'})+tx(z[2],116,z[0],{s:15});});return svg(292,122,b,'Acerto em leitura e em escuta');},
'Efeito do estudo':function(o){var q=o.efeito,mx=Math.max(q.mais,q.menos,1),b='<rect x="20" y="100" width="252" height="2" fill="'+TR+'"/>';[['mais estudo',q.mais,52,AZ],['menos estudo',q.menos,176,OU]].forEach(function(z){var al=Math.max(3,Math.round(z[1]/mx*72));b+=col(z[2],100-al,64,al,z[3])+tx(z[2]+32,94-al,z[1]+'%',{b:1,s:16,c:'#0b1733'})+tx(z[2]+32,118,z[0],{s:14});});return svg(292,124,b,'Porcentagem de erros nas semanas com mais e com menos estudo');},
'Exercício preferido':function(o){var T=o.pref.L.slice(0,4),b='';T.forEach(function(y,i){b+=tx(0,i*34+13,corta(y.n,34),{a:'start',s:14})+lin(0,i*34+18,258,y.q/T[0].q,i?AZ:OU)+tx(290,i*34+29,y.q,{a:'end',b:1,s:14});});return svg(292,T.length*34,b,'Tipos de exercício mais feitos');},
'Concentração':function(o){var q=o.conc,b='';q.seq.forEach(function(f,i){b+='<rect x="'+(i%14*20.8)+'" y="'+(Math.floor(i/14)*21)+'" width="17" height="17" rx="4" fill="'+(f?OU:AZ)+'"/>';});return svg(292,Math.ceil(q.seq.length/14)*21,b,'Exercícios com e sem saída do app')+'<span class="lg"><i style="background:'+AZ+'"></i>ficou no app<i style="background:'+OU+'"></i>saiu no meio</span>';},
'Comparação de 30 dias':function(o){return semanas(o,OU);},
'Anotações':function(o){var b='',n=Math.min(8,o.nota.ask),w=Math.min(18,o.nota.words),i;for(i=0;i<n;i++)b+='<path transform="translate('+(i*36)+' 0)" d="M3 3h26v19H15l-7 6v-6H3z" fill="'+OU+'"/>'+tx(16+i*36,19,'?',{b:1,s:16,c:'#fff'});for(i=0;i<w;i++)b+='<rect x="'+(i%9*32+1)+'" y="'+((n?40:0)+Math.floor(i/9)*24)+'" width="27" height="17" rx="4" fill="'+AZ+'"/>';var al=(n?40:0)+Math.ceil(w/9)*24;return al?svg(292,al,b,'Dúvidas e palavras guardadas')+'<span class="lg">'+(n?'<i style="background:'+OU+'"></i>dúvida':'')+(w?'<i style="background:'+AZ+'"></i>palavra':'')+'</span>':'';}
};
function topo(o){ /* painel do resumo: acerto, dias de estudo e atividades por semana */
  var m=o.mes.a,W0='#fff',b='',mx=Math.max.apply(null,o.sem.map(function(x){return x.n;}).concat(1)),G='#e4c06a',F='#33456f';
  b+=anel(58,56,44,(m.p||0)/100,G,F,13)+tx(58,64,m.p===null?'–':m.p+'%',{b:1,s:23,c:W0})+tx(58,126,'acerto',{s:15,c:W0});
  b+=anel(178,56,44,m.d/30,G,F,13)+tx(178,64,m.d,{b:1,s:23,c:W0})+tx(178,126,'dias de estudo',{s:15,c:W0});
  o.sem.forEach(function(x,i){var al=Math.round(x.n/mx*76);b+='<rect x="'+(262+i*17)+'" y="100" width="13" height="2" fill="'+F+'"/>'+col(262+i*17,100-al,13,al,i>8?G:'#7f93bf');if(x.n===mx&&x.n)b+=tx(268.5+i*17,94-al,x.n,{b:1,s:14,c:W0});});
  var bb=b.indexOf('<rect');
  return '<div class="pn">'+svg(236,134,b.slice(0,bb),'Últimos 30 dias: acerto '+(m.p===null?'sem nota':m.p+'%')+', '+m.d+' dias de estudo')+'<svg class="gr" viewBox="250 0 236 134" role="img" aria-label="Atividades por semana">'+b.slice(bb)+tx(368,126,'atividades por semana',{s:15,c:W0})+'</svg></div>';}
/* ----- tela ----- */
function h(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.append(arguments[i]);return p;}
function css(){if(D.getElementById('blrel-css'))return;var s=h('style');s.id='blrel-css';s.textContent=
'.blr{font-size:1.02rem;line-height:1.42;color:#1d1a14;color-scheme:light}.blr p{margin:0}.blr .mu{color:#5c5341;font-size:.96rem}'+
'.blr-s{background:#0b1733;border-radius:8px;padding:16px 18px;margin:0 0 12px}.blr-s h4{margin:0 0 6px;font:700 1.25rem var(--font-display,Georgia,serif);color:#fff}.blr-s p{color:#fff;margin:7px 0 0;padding-left:17px;position:relative}.blr-s p.nb{padding:0;margin:-4px 0 10px;font-size:.94rem;color:#cfd8ea}.blr-s p.nb:before{display:none}.blr-s p:before{content:"";position:absolute;left:0;top:.52em;width:7px;height:7px;border-radius:50%;background:#d9ae3a}'+
'.blr-d{border-left:5px solid #d9ae3a;background:#fff8e0;padding:12px 16px;border-radius:0 8px 8px 0;margin:0 0 12px}.blr-d b{display:block;font-size:1.06rem;margin-bottom:4px}.blr-d ol{margin:0;padding-left:22px}'+
'.blr-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;grid-auto-flow:dense}@media(max-width:560px){.blr-g{grid-template-columns:minmax(0,1fr)}}'+
'.blr-c{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;opacity:1!important;width:100%;height:100%;box-sizing:border-box;text-align:left;font:inherit;color:inherit;background:#fffdf6;border:1px solid #bfb398;border-radius:10px;padding:12px 14px 14px;position:relative;cursor:pointer}.blr-c span{display:block;max-width:100%}.blr-c .t{padding-right:26px;font-weight:700;font-size:.98rem;color:#5c5341}.blr-c .v{font:700 1.65rem/1.2 var(--font-display,Georgia,serif);color:#0b1733;margin:3px 0;overflow-wrap:anywhere}.blr-c .v.s{font-size:1.2rem}.blr-c[disabled]{cursor:default;background:#f7f1e0;border-style:dashed}'+
'.blr .gr{display:block;width:100%;height:auto;margin-top:10px;font-family:inherit}.blr-c .g{width:100%;margin-top:auto;padding-top:2px}.blr .lg{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 7px;margin-top:8px;font-size:.92rem;color:#4d4535}.blr .lg i{width:14px;height:14px;border-radius:4px;box-sizing:border-box}.blr .lg i:not(:first-child){margin-left:10px}.blr-s .pn{display:flex;flex-wrap:wrap;gap:6px 18px;margin:4px 0 12px}.blr-s .gr{flex:1 1 215px;width:auto;min-width:0;max-width:300px;margin:0}.blr-c>svg{position:absolute;right:12px;top:13px;width:19px;height:19px;fill:none;stroke:#5c5341;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}.blr-c[aria-expanded=true]{border:2px solid #0b1733;padding:11px 13px 13px}.blr-c[aria-expanded=true]>svg{transform:rotate(90deg)}.blr-c:focus-visible{outline:3px solid #1f3b9c;outline-offset:2px}'+
'.blr-x{grid-column:1/-1;background:#fffdf6;border:2px solid #0b1733;border-radius:10px;padding:14px 16px}.blr-x h5{margin:0 0 8px;font-size:1.06rem;color:#0b1733}.blr-x p+p,.blr-x .r+p,.blr-x .ht+p{margin-top:8px}'+
'.blr .r{display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:10px;align-items:center;margin-top:8px}.blr .r u{display:block;height:12px;background:#eee4cb;border-radius:4px;text-decoration:none}.blr .r u i{display:block;height:12px;background:#1f3b6e;border-radius:0 4px 4px 0}'+
'.blr .ht{display:grid;grid-template-columns:auto repeat(7,minmax(0,1fr));gap:3px;text-align:center;align-items:center;font-size:.94rem}.blr .ht b{text-align:left;padding-right:6px;font-weight:600}.blr .ht i{display:flex;align-items:center;justify-content:center;height:30px;border-radius:4px;font-style:normal;font-weight:700}'+
'.blr table{border-collapse:collapse;width:100%}.blr th,.blr td{text-align:right;padding:5px 4px;border-bottom:1px solid #e3d8bd;font-size:1rem}.blr th:first-child,.blr td:first-child{text-align:left}.blr-e{padding:8px 0;border-bottom:1px solid #e3d8bd;overflow-wrap:anywhere}.blr-e:last-child{border:0}.blr-e s{color:#8a1c22}.blr-f{margin-top:12px!important}@media(prefers-reduced-motion:reduce){.blr-c>svg{transition:none}}';
D.head.append(s);}
function barra(n,v,mx,t){var r=h('div','r'),u=h('u'),i=h('i');i.style.width=Math.max(v?3:0,Math.round(v/mx*100))+'%';u.append(i);return add(r,h('span','',n),u,h('b','',t));}
function erro(e,x){var d=h('div','blr-e');if(e.given)add(d,h('s','',e.given),D.createTextNode(' → '));add(d,h('b','',e.expected));if(x)add(d,h('div','mu',x));return d;}
function ddmm(s){return s.slice(8,10)+'/'+s.slice(5,7);}
var COR=['#f1e9d3','#cdd6e6','#9fb0cf','#6d86b3','#3f5d92','#1f3b6e'];
function cartoes(o,x){
  var L=[],c=function(t,ok,v,m,det,nao){L.push({q:q,t:t,ok:ok,v:v,m:m,d:det,nao:nao});},a=o.aula,q;
  c('Horário preferido',o.hora.ok,o.hora.pico+'h',o.hora.ac.length>1?'Acerta mais '+DE[o.hora.ac[0].n]+': '+o.hora.ac[0].p+'%':'Horário com mais atividades',function(b,q){
    var t=h('div','ht'),mx=Math.max.apply(null,[].concat.apply([],o.hora.grade));t.append(h('b'));var cur=W.innerWidth<560;DIAS.forEach(function(d){var z=h('span','',cur?d.charAt(0).toUpperCase():d);z.setAttribute('aria-label',d);t.append(z);});
    PER.forEach(function(p,i){if(i===3&&!o.hora.grade[3].some(Boolean))return;t.append(h('b','',p[0]));o.hora.grade[i].forEach(function(v){var k=v?Math.max(1,Math.ceil(v/mx*5)):0,z=h('i','',v||'');z.style.background=COR[k];z.style.color=k>2?'#fff':'#1d1a14';t.append(z);});});
    add(b,t,h('p','mu','Número de atividades em cada período, no horário de onde o aluno está.'));if(o.hora.ac.length)b.append(h('p','','Acerto em cada período:'));o.hora.ac.forEach(function(y){b.append(barra(y.n,y.p,100,y.p+'%'));});});
  q=a.antes>a.dep?'Antes':a.dep>a.antes?'Depois':a.antes?'Antes e depois':'Só na aula';
  c('Antes ou depois da aula',a.ok,q,'Antes de '+a.antes+' e depois de '+a.dep+' das '+a.n+' aulas',function(b,q){add(b,barra('24 horas antes',a.antes,a.n,a.antes+' de '+a.n),barra('Durante',a.dur,a.n,a.dur+' de '+a.n),barra('24 horas depois',a.dep,a.n,a.dep+' de '+a.n),h('p','mu','Conta quando o aluno abriu o app, mesmo sem fazer exercício.'));},'Precisa de 4 aulas dadas.');
  q=o.erro.top[0];c('Mais erros',o.erro.ok&&!!q,q&&q.n,q&&pl(q.q,'erro','erros')+' em 90 dias',function(b,q){o.erro.top.forEach(function(y){b.append(barra(y.n,y.q,o.erro.top[0].q,String(y.q)));});if(q.ex.length)b.append(h('p','','Exemplos de "'+q.n+'":'));q.ex.forEach(function(e){b.append(erro(e));});b.append(h('p','mu','O assunto é aproximado.'+(o.erro.sem?' '+(o.erro.sem===1?'1 erro ficou':o.erro.sem+' erros ficaram')+' sem assunto definido.':'')));},'Precisa de 5 erros registrados.');
  q=o.volta.L;c('Erros que voltam',o.volta.ok,q.length?String(q.length):'Nenhum',q.length?'Errou de novo em outro dia':'Nenhum erro se repetiu em outro dia',q.length?function(b,q){q.slice(0,8).forEach(function(y){b.append(erro(y.e,'Lição '+(y.e.l>1000?y.e.l-1000:y.e.l)+' · em '+y.d+' dias diferentes'));});}:null,'Precisa de 5 erros registrados.');
  q=o.refaz;c('Refaz nota baixa',q.ok,q.re+' de '+q.baixas,q.re?'De '+q.de+'% para '+q.para+'% de acerto':'Ainda não refez nenhuma',function(b,q){add(b,h('p','',q.re+' de '+q.baixas+' exercícios com menos de 70% foram refeitos.'));if(q.falta.length){b.append(h('p','','Ainda não refeitos:'));q.falta.slice(0,6).forEach(function(y){b.append(h('div','blr-e',(TIPO[y.y]||'Exercício')+' · lição '+(y.l>1000?y.l-1000:y.l)+' · '+pc(y.s,y.t)+'%'));});}},'Precisa de 3 notas abaixo de 70%.');
  q=o.const;c('Maior pausa',q.ok,pl(q.pausa,'dia','dias'),q.ves===null?'Sem fazer atividades':q.ves+'% das atividades na véspera da aula',function(b,q){if(q.pausa)b.append(h('p','','Maior pausa: '+(q.de[1]?'entre '+ddmm(q.de[0])+' e '+ddmm(q.de[1]):'desde '+ddmm(q.de[0])+', ainda em andamento')+'.'));b.append(h('p','','Estudou em '+q.dias+' dos últimos 90 dias.'));if(q.ves!==null)b.append(h('p','',q.ves+'% das atividades foram feitas nas 24 horas antes de uma aula.'));},'Precisa de 4 dias de estudo.');
  q=o.lo;c('Leitura e escuta',q.ok,q.le.p+'% e '+q.es.p+'%',Math.abs(q.le.p-q.es.p)<5?'Notas parecidas':q.es.p<q.le.p?'Acerta menos na escuta':'Acerta menos na leitura',function(b,q){add(b,barra('Leitura',q.le.p,100,q.le.p+'%'),barra('Escuta',q.es.p,100,q.es.p+'%'),h('p','mu',pl(q.le.n,'atividade','atividades')+' de leitura e '+q.es.n+' de escuta.'));},'Precisa de 5 atividades de cada. Tem '+q.le.n+' de leitura e '+q.es.n+' de escuta.');
  q=o.efeito;c('Efeito do estudo',q.ok,q.mais+'% e '+q.menos+'%','Erros nas semanas com mais e com menos estudo',function(b,q){add(b,barra('Mais estudo',q.mais,Math.max(q.mais,q.menos,1),q.mais+'%'),barra('Menos estudo',q.menos,Math.max(q.mais,q.menos,1),q.menos+'%'),h('p','mu','Porcentagem de erros, em todo o histórico. Nas semanas de mais estudo, cerca de '+q.qm+' atividades. Nas de menos, '+q.qn+'. É uma comparação: não prova que o estudo causou a diferença.'));},'Precisa de 6 semanas com atividades, umas com bem mais que outras.');
  q=o.pref.L;c('Exercício preferido',o.pref.ok,q[0]&&q[0].n,q[0]&&pl(q[0].q,'vez','vezes')+' em 90 dias',function(b,q){q.slice(0,8).forEach(function(y){b.append(barra(y.n,y.q,q[0].q,String(y.q)));});b.append(h('p','mu','É o que ele mais fez. Alguns tipos aparecem mais vezes nas lições.'));});
  q=o.conc;c('Concentração',q.ok,tempo(q.med),'Por exercício. '+(q.sai?'Saiu do app '+pl(q.sai,'vez','vezes'):'Não saiu do app no meio'),function(b,q){add(b,h('p','','Metade dos exercícios levou até '+tempo(q.med)+'.'),h('p','',q.sai?'Saiu do app '+pl(q.sai,'vez','vezes')+', em '+q.com+' de '+q.n+' exercícios. Ficou fora '+tempo(q.fora)+' no total.':'Em '+q.n+' exercícios, não saiu do app nenhuma vez.'),h('p','',q.jogo+'% dos exercícios foram no Modo Jogo.'),h('p','mu','Bloquear a tela, atender uma ligação ou abrir um dicionário também conta como sair.'));},'A contagem começou em 26/12/2026. Precisa de 5 exercícios.');
  q=o.mes;c('Comparação de 30 dias',q.ok,(q.a.d>=q.b.d?'+':'−')+pl(Math.abs(q.a.d-q.b.d),'dia','dias'),q.a.p!==null&&q.b.p!==null?'Acerto de '+q.b.p+'% para '+q.a.p+'%':'Comparado aos 30 dias anteriores',function(b,q){var t=h('table'),r=function(z,g){var l=h('tr');z.forEach(function(v){l.append(h(g||'td','',v));});t.append(l);},v=function(p){return p===null?'sem nota':p+'%';};r(['','30 anteriores','Últimos 30'],'th');r(['Dias de estudo',q.b.d,q.a.d]);r(['Atividades',q.b.n,q.a.n]);r(['Acerto',v(q.b.p),v(q.a.p)]);b.append(t);},'Precisa de mais tempo de uso.');
  q=o.nota;c('Anotações',q.n>0,q.ask?pl(q.ask,'dúvida','dúvidas'):pl(q.n,'anotação','anotações'),q.words?pl(q.words,'palavra guardada','palavras guardadas'):'Nenhuma palavra guardada',W.BLNotes?function(b,q){var z=h('div');b.append(z);W.BLNotes.list(z,{sb:x.sb,uid:x.uid,es:x.es}).catch(function(){z.textContent='Não consegui abrir as anotações. Tente de novo.';});}:null,'O aluno ainda não anotou nada.');
  return L;
}
function desenha(box,o,x){
  box.textContent='';var r=h('div','blr'),s=h('div','blr-s'),g=h('div','blr-g'),ab=null;s.append(h('h4','','Resumo'));if(o.total)s.insertAdjacentHTML('beforeend',topo(o)+'<p class="nb">Acerto e dias: últimos 30 dias. Atividades: últimas 13 semanas.</p>');(o.frases.length?o.frases:['Ainda há poucos dados para um resumo.']).forEach(function(f){s.append(h('p','',f));});r.append(s);
  if(o.fazer.length){var f=h('div','blr-d'),l=h('ol');f.append(h('b','','O que fazer na próxima aula'));o.fazer.forEach(function(y){l.append(h('li','',y));});f.append(l);r.append(f);}
  function fecha(){if(ab){ab.b.setAttribute('aria-expanded','false');ab.p.remove();ab=null;}}
  cartoes(o,x).forEach(function(c){var w=h('div'),b=h('button','blr-c');b.type='button';b.append(h('span','t',c.t));
    if(!c.ok){b.disabled=true;add(b,h('span','v s','Ainda sem dados'),h('span','mu',c.nao||'Precisa de 10 atividades.'));}
    else{add(b,h('span','v'+(String(c.v).length>13?' s':''),c.v),h('span','mu',c.m));if(VIZ[c.t]){var gz=h('span','g');gz.innerHTML=VIZ[c.t](o);b.append(gz);}
      if(c.d){b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');b.setAttribute('aria-expanded','false');b.addEventListener('click',function(){var era=ab&&ab.b===b;fecha();if(era)return;var p=h('div','blr-x');p.append(h('h5','',c.t));c.d(p,c.q);w.after(p);b.setAttribute('aria-expanded','true');ab={b:b,p:p};});}else b.disabled=true;}
    w.append(b);g.append(w);});
  r.append(g,h('p','mu blr-f','Dados dos últimos 90 dias, até agora.'));box.append(r);
}
function mount(box,x){css();box.textContent='';box.append(h('p','blr','Preparando o relatório…'));
  return Promise.resolve(x.sb.rpc('student_report',{p_user:x.uid,p_es:!!x.es})).then(function(r){if(!r||r.error||!r.data)throw 0;r.data.es=!!x.es;desenha(box,calc(r.data),x);}).catch(function(){box.textContent='';var d=h('div','blr'),b=h('button','mini-act','Tentar de novo');b.type='button';b.addEventListener('click',function(){mount(box,x);});add(d,h('p','','Não consegui montar o relatório.'),b);box.append(d);});}
W.BLRel={mount:mount,calc:calc};
})(window);
