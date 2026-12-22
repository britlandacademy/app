/* Britland: escolha e troca de plano (aba Pagamentos). Lista de planos, periodo de pagamento,
   dupla/indicacao, resumo e botao de assinar. Os descontos nunca acumulam: vale sempre o maior. */
(function(){
'use strict';

var ORDER=['essential','fluency-club','vip-intensive'];

var TX={
  p1:{en:'1 pessoa',es:'1 persona'},p2:{en:'2 pessoas',es:'2 personas'},
  p1s:{en:'A aula é só sua',es:'La clase es solo tuya'},p2s:{en:'Por pessoa, com um colega',es:'Por persona, con un compañero'},
  from:{en:'a partir de ',es:'desde '},
  tq:{en:'Prefere uma turma?',es:'¿Prefieres un grupo?'},
  tv1:{en:' horário com vaga',es:' horario con plaza'},tvn:{en:' horários com vaga',es:' horarios con plaza'},
  tpick:{en:'Escolha o seu horário (no fuso do seu aparelho)',es:'Elige tu horario (en la hora de tu dispositivo)'},
  tnote:{en:'O professor confirma a vaga antes de qualquer cobrança.',es:'Tu profesor confirma la plaza antes de cualquier cobro.'},
  tneed:{en:'Escolha um horário para continuar.',es:'Elige un horario para continuar.'},
  goT:{en:'Pedir esta vaga',es:'Pedir esta plaza'},
  goD:{en:'Pedir a minha dupla',es:'Pedir mi pareja'},
  dnote:{en:'Nada é cobrado agora. O professor confirma um colega do seu nível e só então você paga.',es:'No se cobra nada ahora. Tu profesor confirma un compañero de tu nivel y solo entonces pagas.'},
  dname:{en:'Nome do seu colega, se já tiver um',es:'Nombre de tu compañero, si ya lo tienes'},
  stg:{en:'Estágio ',es:'Etapa '},
  pick:{en:'Escolha seu plano',es:'Elige tu plan'},
  change:{en:'Trocar de plano',es:'Cambiar de plan'},
  cur:{en:'Plano atual',es:'Plan actual'},
  month:{en:'/mês',es:'/mes'},
  xfer:{en:'Com desconto por Wise, Revolut ou IBAN: ',es:'Con descuento por Wise, Revolut o IBAN: '},
  main:{en:'Mais escolhido',es:'Más elegido'},
  how:{en:'Como pagar',es:'Forma de pago'},
  best:{en:'Melhor custo-benefício',es:'Mejor relación calidad-precio'},
  save:{en:'Economize ',es:'Ahorra '},
  once1:{en:'Pagamento único de ',es:'Pago único de '},
  almost:{en:'Quase 1 mês de aulas grátis',es:'Casi 1 mes de clases gratis'},
  others:{en:'Outras formas',es:'Otras formas'},
  title:{en:'Escolha o plano ideal para a sua rotina',es:'Elige el plan ideal para tu rutina'},
  subt:{en:'Aulas ao vivo de 50 minutos pelo método direto, com acompanhamento individual e acesso completo ao aplicativo.',
        es:'Clases en vivo de 50 minutos con el método directo, con seguimiento individual y acceso completo a la aplicación.'},
  gq1:{en:'Quer constância leve?',es:'¿Quieres constancia suave?'},
  gq2:{en:'Busca falar com confiança no dia a dia?',es:'¿Buscas hablar con confianza en el día a día?'},
  gq3:{en:'Tem entrevista, prova ou mudança marcada?',es:'¿Tienes entrevista, examen o mudanza en fecha?'},
  freeintro:{en:'Todo aluno novo faz 2 aulas de teste grátis. A cobrança começa apenas na 3ª aula.',
             es:'Todo alumno nuevo hace 2 clases de prueba gratis. El cobro empieza solo en la 3.ª clase.'},
  xs:{en:'Economize cerca de ',es:'Ahorra cerca de '},
  xs2:{en:'% pagando por transferência em euros',es:'% pagando por transferencia en euros'},
  duplaH:{en:'Dupla e indicação',es:'Pareja y recomendación'},
  legal0:{en:'Você pode desistir sem custo em até 7 dias corridos (Brasil) ou 14 dias corridos (outros países).',
          es:'Puedes desistir sin coste en un plazo de 7 días naturales (Brasil) o 14 días naturales (otros países).'},
  legal1:{en:'Ao assinar um plano com fidelidade no cartão (6 ou 12 meses), o valor da sua mensalidade fica congelado durante todo o compromisso. Se cancelar antes do fim, há multa de 20% sobre as mensalidades restantes.',
          es:'Al suscribir un plan con permanencia en tarjeta (6 o 12 meses), el valor de tu mensualidad queda congelado durante todo el compromiso. Si cancelas antes del final, hay una multa del 20% sobre las mensualidades restantes.'},
  faqH:{en:'Perguntas frequentes',es:'Preguntas frecuentes'},
  promo:{en:'Dupla ou indicação',es:'Pareja o recomendación'},
  code:{en:'Código (opcional)',es:'Código (opcional)'},
  sum:{en:'Resumo do pedido',es:'Resumen del pedido'},
  total:{en:'Total por mês',es:'Total por mes'},
  once:{en:'Cobrança única',es:'Cobro único'},
  nostack:{en:'Os descontos não acumulam: aplicamos sempre o maior.',
           es:'Los descuentos no se acumulan: siempre aplicamos el mayor.'},
  first:{en:'A cobrança começa na sua 3ª aula, a primeira regular. As 2 aulas de teste são grátis.',
         es:'El cobro empieza en tu 3.\u00AA clase, la primera regular. Las 2 clases de prueba son gratis.'},
  plan:{en:'Plano',es:'Plano'},
  free:{en:'2 aulas grátis antes de pagar',es:'2 clases gratis antes de pagar'},
  go:{en:'Assinar',es:'Suscribirme'},
  goc:{en:'Pedir a troca',es:'Pedir el cambio'},
  same:{en:'Este é o seu plano atual',es:'Este es tu plan actual'},
  up:{en:'A subida de plano vale na hora e é cobrada proporcional ao resto do mês.',
      es:'La subida de plan empieza enseguida y se cobra proporcional al resto del mes.'},
  down:{en:'A descida de plano vale na próxima data de cobrança. Este mês nada muda.',
        es:'La bajada de plan empieza en tu próxima fecha de cobro. Este mes no cambia nada.'},
  sent:{en:'Pedido enviado',es:'Pedido enviado'},
  sentb:{en:'O professor recebeu e vai deixar tudo pronto. Você verá aqui quando estiver feito.',
         es:'Tu profesor lo recibió y lo dejará listo. Lo verás aquí cuando esté hecho.'},
  pend:{en:'Pedido enviado. Aguardando o professor.',es:'Pedido enviado. Esperando a tu profesor.'},
  cancel:{en:'Cancelar pedido',es:'Cancelar pedido'},
  close:{en:'Fechar',es:'Cerrar'},
  err:{en:'Não foi possível enviar. Tente de novo.',es:'No se pudo enviar. Inténtalo de nuevo.'},
  usd:{en:'Cobrado em dólar (US$) por transferência Wise. O valor em moeda local é uma referência do dia.',es:'Se cobra en dólares (US$) por transferencia Wise. El valor en moneda local es una referencia del día.'},
  nop:{en:'Os planos não estão disponíveis agora.',es:'Los planes no están disponibles ahora.'}
};

/* o que cada plano entrega; o tamanho da turma e o que separa um plano do outro */
var META={
  'essential':{
    tag:{en:'Até 4 alunos',es:'Hasta 4 alumnos'},
    line:{en:'1 aula por semana, ritmo leve',es:'1 clase por semana, ritmo suave'},
    sub:{en:'Prática semanal constante, em ritmo mais leve.',es:'Práctica semanal constante, a un ritmo más suave.'},
    li:[{en:'1 aula ao vivo por semana (50 min), em grupo de até 4 alunos do seu nível',
         es:'1 clase en vivo por semana (50 min), grupo reducido de hasta 4 alumnos de tu nivel'},
        {en:'1 sessão de conversação em grupo por mês',es:'1 sesión de conversación en grupo al mes'},
        {en:'Acesso completo ao app: lições, áudios, revisão inteligente e progresso',
         es:'Acceso completo a la app: lecciones, audios, repaso inteligente y progreso'}],
    pace:{en:'1 estágio completo (25 aulas) em cerca de 6 meses',es:'1 etapa completa (25 clases) en unos 6 meses'}},
  'fluency-club':{
    tag:{en:'1 ou 2 alunos',es:'1 o 2 alumnos'},
    line:{en:'2 aulas por semana, para falar com confiança',es:'2 clases por semana, para hablar con confianza'},
    sub:{en:'Para falar com confiança de verdade no trabalho e em viagens.',
         es:'Para hablar con confianza en el trabajo y en los viajes.'},
    li:[{en:'2 aulas ao vivo por semana (50 min)',es:'2 clases en vivo por semana (50 min)'},
        {en:'Só você ou com 1 colega do seu nível',es:'Solo tú o con 1 compañero de tu nivel'},
        {en:'2 sessões de conversação em grupo por mês',es:'2 sesiones de conversación en grupo al mes'},
        {en:'Acesso completo ao app, mais acompanhamento dos seus erros recorrentes',
         es:'Acceso completo a la app, más seguimiento de tus errores recurrentes'}],
    pace:{en:'1 estágio completo em cerca de 3 meses',es:'1 etapa completa en unos 3 meses'}},
  'vip-intensive':{
    tag:{en:'Individual',es:'Individual'},
    line:{en:'3 aulas por semana, para quem tem prazo',es:'3 clases por semana, para quien tiene plazo'},
    sub:{en:'Para um prazo definido: uma entrevista, uma mudança para o exterior ou uma prova.',
         es:'Para un plazo concreto: una entrevista, una mudanza o un examen.'},
    li:[{en:'3 aulas particulares por semana (50 min), feitas em torno do seu objetivo',
         es:'3 clases particulares por semana (50 min), centradas en tu objetivo'},
        {en:'Acesso livre às sessões de conversação em grupo do seu nível',
         es:'Acceso libre a las sesiones de conversación de tu nivel'},
        {en:'Acesso completo ao app, mais plano por estágio e suporte prioritário',
         es:'Acceso completo a la app, más un plan por etapa y soporte prioritario'}],
    pace:{en:'1 estágio completo em cerca de 2 meses',es:'1 etapa completa en unos 2 meses'}}
};

var FAQ=[
 {q:{en:'O preço pode subir?',es:'¿Puede subir el precio?'},
  a:{en:'Fora de um compromisso, o valor é reajustado a cada 12 meses pelo IPCA (Brasil) ou pelo HICP (Europa e outros países). Nos planos com compromisso, o valor fica congelado até o fim.',
     es:'Fuera de un compromiso, el valor se reajusta cada 12 meses según el IPCA (Brasil) o el HICP (Europa y otros países). En los planes con permanencia, el valor queda congelado hasta el final.'}},
 {q:{en:'O que acontece quando o compromisso termina?',es:'¿Qué pasa cuando termina el compromiso?'},
  a:{en:'O plano continua mês a mês pelo valor de tabela. A escola avisa você 30 dias antes do fim.',
     es:'El plan continúa mes a mes al valor de tabla. La escuela te avisa 30 días antes del final.'}},
 {q:{en:'Por que o pagamento antecipado não é no cartão?',es:'¿Por qué el pago anticipado no es con tarjeta?'},
  a:{en:'Os planos semestral e anual são pagos por transferência (Pix ou Wise em reais; Wise, Revolut ou IBAN em euros; Wise nas demais moedas). Sem taxa de cartão, o desconto pode ser maior.',
     es:'Los planes semestral y anual se pagan por transferencia (Pix o Wise en reales; Wise, Revolut o IBAN en euros; Wise en las demás monedas). Sin comisión de tarjeta, el descuento puede ser mayor.'}},
 {q:{en:'Posso trocar de plano?',es:'¿Puedo cambiar de plan?'},
  a:{en:'Sim. A subida de plano vale na hora, com cobrança proporcional ao resto do mês. A descida vale a partir da próxima cobrança.',
     es:'Sí. La subida de plan empieza enseguida, con cobro proporcional al resto del mes. La bajada empieza en el próximo cobro.'}},
 {q:{en:'Como faço para cancelar?',es:'¿Cómo cancelo?'},
  a:{en:'Você pode desistir sem custo em até 7 dias corridos (Brasil) ou 14 dias corridos (outros países). Depois disso, no mês a mês, cancela quando quiser. Nos planos de 6 ou 12 meses no cartão, há multa de 20% sobre as mensalidades restantes.',
     es:'Puedes desistir sin coste en 7 días naturales (Brasil) o 14 días naturales (otros países). Después, en el mes a mes, cancelas cuando quieras. En los planes de 6 o 12 meses con tarjeta, hay una multa del 20% sobre las mensualidades restantes.'}},
 {q:{en:'Existe cashback?',es:'¿Hay cashback?'},
  a:{en:'Sim. Pagando a mensalidade com pelo menos 7 dias de antecedência, você recebe 3% de cashback, desde que não haja outro desconto ativo.',
     es:'Sí. Pagando la mensualidad con al menos 7 días de antelación, recibes un 3% de cashback, siempre que no haya otro descuento activo.'}}
];

/* periodos de pagamento. off = desconto em %; months = ciclos cobrados de uma vez */
function periods(cur,L){
  var intl=cur!=='BRL'&&cur!=='EUR';
  var via=intl?{en:' por transferência Wise',es:' por transferencia Wise'}:cur==='BRL'?{en:' por Pix ou Wise',es:' por Pix o Wise'}:{en:' por Wise, Revolut ou IBAN',es:' por Wise, Revolut o IBAN'};
  var P=[{k:'mensal',off:0,months:1,fid:0,
      t:{en:'Mês a mês',es:'Mes a mes'},s:{en:'Sem compromisso, cancele quando quiser',es:'Sin permanencia, cancela cuando quieras'}}];
  P.push({k:'cartao6',off:cur==='BRL'?promoCard():PR.disc.cartao6_EUR,months:1,fid:6,
      t:{en:'Plano 6 meses no cartão',es:'Plan 6 meses con tarjeta'},
      s:{en:'Compromisso de 6 meses, cobrado todo mês',es:'Permanencia de 6 meses, cobrado cada mes'}});
  P.push({k:'cartao12',off:cur==='BRL'?PR.disc.cartao12_BRL:PR.disc.cartao12_EUR,months:1,fid:12,
      t:{en:'Plano 12 meses no cartão',es:'Plan 12 meses con tarjeta'},
      s:{en:'Compromisso de 12 meses, cobrado todo mês',es:'Permanencia de 12 meses, cobrado cada mes'}});
  P.push({k:'avista6',off:promo6(),months:6,fid:0,
      t:{en:'Plano semestral',es:'Plan semestral'},s:via});
  P.push({k:'avista12',off:PR.disc.avista12,months:12,fid:0,
      t:{en:'Plano anual',es:'Plan anual'},s:via});
  if(promoOn()){var tp={en:promoTip('en'),es:promoTip('es')};P[3].tip=tp;
    if(cur==='BRL')P[1].tip=tp;}
  if(intl)P=P.filter(function(x){return x.k==='mensal'||x.k==='avista6'||x.k==='avista12';});
  P.forEach(function(p){p.label=p.t[L]||p.t.en;p.note=p.s[L]||p.s.en;});
  return P;
}

/* Precos e descontos vem da tabela public.pricing (editavel na aba Precos do painel); estes valores so valem se a leitura falhar */
var PR={disc:{cartao6_BRL:6,cartao6_EUR:6,cartao12_BRL:10,cartao12_EUR:10,avista3:5,avista6:12,avista12:15},promo:{until:'2026-12-01T03:00:00Z',cartao6_BRL:20,avista6:30},plans:{},dupla:{BRL:441,EUR:105,xfer:5.1}};
function promoOn(){return PR.promo&&PR.promo.until&&Date.now()<Date.parse(PR.promo.until);}
function promo6(){return promoOn()?PR.promo.avista6:PR.disc.avista6;}
function promoCard(){return promoOn()?PR.promo.cartao6_BRL:PR.disc.cartao6_BRL;}
function promoTip(L){var d=new Date(Date.parse(PR.promo.until)-4*3600e3),t=('0'+d.getUTCDate()).slice(-2)+'/'+('0'+(d.getUTCMonth()+1)).slice(-2);return L==='es'?'Hasta el '+t:'Até '+t;}
/* dupla: preco fixo por aluno, so no Fluency Club (tabela pricing, campo dupla). EUR: cartao e cartao - xfer (Wise, Revolut, IBAN) */
function duplaVal(cur,card){var d=PR.dupla||{};
  if(cur==='BRL')return d.BRL!=null?+d.BRL:null;
  if(INTL&&INTL.cur===cur){var b=INTL.basis==='local'?(d.BRL!=null?+d.BRL*INTL.fx[cur]/INTL.fx.BRL:null):INTL.basis==='brl'?(d.BRL!=null?+d.BRL/INTL.brlPerUsd:null):(d.EUR!=null?(+d.EUR-(+d.xfer||0))*INTL.fx[cur]:null);return b==null?null:INTL.basis==='local'?nice(b):p9(b);}
  if(d.EUR==null)return null;return card?+d.EUR:+d.EUR-(+d.xfer||0);}
function pc1(n){return String(n).replace('.',',');}
function fidTx(n,L){return (L==='es'?'Permanencia de ':'Compromisso de ')+n+' meses';}
/* EUR: valor_centavos do banco e o preco por transferencia (cartao - desconto). O cartao tem o preco cheio da tabela pricing. */
function cardUp(cur,v){
  if(cur!=='EUR')return v;
  for(var k in PR.plans){var q=PR.plans[k];if(q&&q.EUR!=null&&Math.abs(q.EUR-q.xfer-v)<0.005)return q.EUR;}
  return Math.ceil((v+0.25)/0.9485);
}
function cardPer(k){return k==='mensal'||k==='cartao6'||k==='cartao12';}


/* ---------- moedas internacionais (so transferencia Wise) ----------
   GBP, CAD e USD fora da America Latina: preco por transferencia em euro x cambio do dia.
   America Latina: preco em real convertido para dolar. Sempre termina em ,90. */
var INTL=null;
/* moedas locais da America Latina: simbolo mais usado no pais, e nome para o aviso */
var LOCALS={MXN:{s:'$ ',pt:'pesos mexicanos',es:'pesos mexicanos'},ARS:{s:'$ ',pt:'pesos argentinos',es:'pesos argentinos'},CLP:{s:'$ ',pt:'pesos chilenos',es:'pesos chilenos'},COP:{s:'$ ',pt:'pesos colombianos',es:'pesos colombianos'},UYU:{s:'$ ',pt:'pesos uruguaios',es:'pesos uruguayos'},PEN:{s:'S/ ',pt:'soles peruanos',es:'soles'},BOB:{s:'Bs ',pt:'bolivianos',es:'bolivianos'},PYG:{s:'₲ ',pt:'guaranis',es:'guaraníes'},CRC:{s:'₡ ',pt:'colones costarriquenhos',es:'colones'},GTQ:{s:'Q ',pt:'quetzales',es:'quetzales'},HNL:{s:'L ',pt:'lempiras',es:'lempiras'},NIO:{s:'C$ ',pt:'córdobas',es:'córdobas'},DOP:{s:'RD$ ',pt:'pesos dominicanos',es:'pesos dominicanos'},VES:{s:'Bs.S ',pt:'bolívares',es:'bolívares'}};
/* arredonda para cima mantendo 2 algarismos significativos (ex.: 626 -> 630, 51.700 -> 52.000) */
function nice(n){var d=Math.pow(10,Math.max(String(Math.floor(n)).length-2,0));return Math.ceil(n/d)*d;}
var EURO={AT:1,BE:1,BG:1,CH:1,CY:1,CZ:1,DE:1,DK:1,EE:1,ES:1,FI:1,FR:1,GR:1,HR:1,HU:1,IE:1,IS:1,IT:1,LI:1,LT:1,LU:1,LV:1,MC:1,MT:1,NL:1,NO:1,PL:1,PT:1,RO:1,SE:1,SI:1,SK:1,SM:1,VA:1,AD:1};
var LATAM={AR:'ARS',BO:'BOB',CL:'CLP',CO:'COP',CR:'CRC',CU:'',DO:'DOP',EC:'',SV:'',GT:'GTQ',HN:'HNL',MX:'MXN',NI:'NIO',PA:'',PY:'PYG',PE:'PEN',UY:'UYU',VE:'VES',HT:'',PR:''};
function p9(x){return Math.max(Math.ceil(x)-0.10,0.90);}
function zone(cc){
  if(!cc||cc==='BR')return{cur:'BRL'};
  if(EURO[cc])return{cur:'EUR'};
  if(cc==='GB'||cc==='UK')return{cur:'GBP',basis:'eur'};
  if(cc==='CA')return{cur:'CAD',basis:'eur'};
  if(LATAM.hasOwnProperty(cc))return LATAM[cc]?{cur:LATAM[cc],basis:'local'}:{cur:'USD',basis:'brl'};
  return{cur:'USD',basis:'eur'};
}
function intlRows(rows,z,fx){
  if(!fx||!fx.USD||!fx.BRL||((z.basis==='eur'||z.basis==='local')&&!fx[z.cur]))return null;
  var brlPerUsd=fx.BRL/fx.USD,out=[];
  ORDER.forEach(function(f){
    var src=rows.filter(function(x){return x.moeda===(z.basis==='brl'||z.basis==='local'?'BRL':'EUR')&&fam(x.slug)===f;})[0];
    if(!src)return;
    var base=src.valor_centavos/100,loc=z.basis==='local',v=z.basis==='brl'?base/brlPerUsd:loc?base*fx[z.cur]/fx.BRL:base*fx[z.cur];
    out.push({slug:f+'-'+z.cur.toLowerCase(),nome:src.nome,moeda:z.cur,valor_centavos:Math.round((loc?nice(v):p9(v))*100),ativo:false,intl:true});
  });
  INTL=out.length?{cur:z.cur,basis:z.basis,fx:fx,brlPerUsd:brlPerUsd}:null;
  return out.length?out:null;
}
/* referencia em moeda local (so America Latina), arredondada para parecer aproximada */
function locRef(v){
  if(!INTL||!INTL.loc||!INTL.fx[INTL.loc])return '';
  var n=v/INTL.fx.USD*INTL.fx[INTL.loc];
  n=n>=10000?Math.round(n/100)*100:n>=1000?Math.round(n/10)*10:Math.round(n);
  return '≈ '+INTL.loc+' '+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
}
function money(cur,v){
  var s=Number(v||0).toFixed(2),i=s.split('.')[0],d=s.split('.')[1];
  i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  if(LOCALS[cur]){var w=String(Math.round(Number(v||0))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');return LOCALS[cur].s+w;}
  return ({BRL:'R$ ',EUR:'€ ',GBP:'£ ',USD:'US$ ',CAD:'CA$ '}[cur]||(cur+' '))+i+','+d;
}
function el(t,a,c){var n=document.createElement(t);if(a)Object.keys(a).forEach(function(k){
  if(a[k]!=null)n.setAttribute(k,a[k]);});
  (Array.isArray(c)?c:[c]).forEach(function(x){if(x==null||x===false)return;
    n.append(x.nodeType?x:document.createTextNode(String(x)));});return n;}
function tx(k,L){return (TX[k]||{})[L]||(TX[k]||{}).en||k;}
function fam(slug){return String(slug||'').replace(/-[a-z]{3}$/,'');}

function css(){
  if(document.getElementById('pp-css'))return;
  var s=document.createElement('style');s.id='pp-css';s.textContent=[
  '.pp{margin:0 0 18px}',
  '.pp-pl{display:block;width:100%;text-align:left;position:relative;padding:12px 14px;',
    'margin:0 0 8px;border-radius:14px!important;border:2px solid var(--line);background:var(--surface);',
    'color:var(--ink);font-weight:400;min-height:0}',
  '.pp-pl[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}',
  '.pp-pl .t{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
  '.pp-pl b{font-size:1.05rem}',
  '.pp-pl .pr{font-weight:700;white-space:nowrap}',
  '.pp-pl small{display:block;color:var(--muted);font-size:.86rem;margin-top:2px;padding-right:34px}',
  '.pp-pl .tg{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:0 9px;',
    'font-size:.74rem;color:var(--muted);margin-top:6px}',
  '.pp-pl .rd{position:absolute;right:14px;bottom:14px;width:22px;height:22px;border-radius:50%;',
    'border:2px solid var(--line);box-sizing:border-box}',
  '.pp-pl[aria-pressed=true] .rd{border-color:var(--accent);background:var(--accent);',
    'box-shadow:inset 0 0 0 4px var(--surface)}',
  '.pp-star{display:inline-block;background:var(--accent);color:var(--accent-ink);border-radius:999px;',
    'padding:0 8px;font-size:.72rem;font-weight:700;margin-left:6px;vertical-align:1px}',
  '.pp-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px;margin:0 0 12px}',
  '.pp-h{font-weight:700;margin:14px 0 8px}',
  '.pp-per{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
  '.pp-per button{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:14px!important;',
    'border:2px solid var(--line);background:var(--surface);color:var(--ink);font-weight:400;min-height:0}',
  '.pp-per button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}',
  '.pp-per b{display:block;font-size:1rem}',
  '.pp-per small{display:block;color:var(--muted);font-size:.82rem;margin-top:2px}',
  '.pp-off{display:inline-block;background:var(--ok-bg);color:var(--ok);border-radius:999px;',
    'padding:0 8px;font-size:.78rem;font-weight:700;margin-left:6px;vertical-align:1px}',
  '.pp-link{display:block;width:100%;margin:10px 0 0;background:transparent;border:0;color:var(--ink);',
    'text-decoration:underline;font-weight:700;font-size:.92rem;padding:6px;min-height:0;cursor:pointer}',
  '.pp-in{width:100%;margin-top:6px}',
  '.pp-sum .r{display:flex;justify-content:space-between;gap:10px;padding:3px 0}',
  '.pp-sum .r.d{color:var(--ok);font-weight:700}',
  '.pp-sum .r.t{font-weight:700;font-size:1.15rem;border-top:1px solid var(--line);margin-top:6px;padding-top:8px}',
  '.pp-note{color:var(--muted);font-size:.85rem;margin:8px 0 0}',
  '.pp-go{width:100%;min-height:50px;justify-content:center;border-radius:99px!important;font-weight:700;margin:4px 0 0}',
  '.pp-go[disabled]{opacity:.55}',
  '.pp-gd{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;gap:2px;margin:6px 0 0;padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:inherit;min-height:48px;font:inherit}',
  '.pp-gd small{color:var(--muted);font-size:.8rem}',
  '.pp-gd[aria-pressed="true"]{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset}',
  '.pp-q{border-top:1px solid var(--line);padding:10px 0}',
  '.pp-q summary{font-weight:700;cursor:pointer}',
  '.pp-q p{margin:6px 0 0;color:var(--muted);font-size:.9rem}',
  '.pp-free{text-align:center;color:var(--muted);font-size:.86rem;margin:8px 0 0}',
  '.pp-rule{margin:10px 0 0;padding:10px 12px;border-left:3px solid var(--accent);background:var(--card);',
    'border-radius:0 14px 14px 0;font-size:.9rem}',
  '.pp-feat{display:block;width:100%;text-align:left;position:relative;padding:14px 16px;margin:0 0 4px;border-radius:16px!important;',
    'border:2px solid var(--accent);background:var(--surface);color:var(--ink);font-weight:400;min-height:0}',
  '.pp-feat[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--accent)}',
  '.pp-ft{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}',
  '.pp-best{background:var(--accent);color:var(--accent-ink);border-radius:999px;padding:2px 10px;font-size:.74rem;font-weight:700}',
  '.pp-sv{color:var(--ok);font-weight:700;font-size:.85rem}',
  '.pp-fn{display:block;font-size:1.12rem;margin-top:8px}',
  '.pp-fp{margin-top:2px}.pp-fp s{color:var(--muted);margin-right:6px;font-size:.95rem}',
  '.pp-fp .v{font-size:1.6rem;font-weight:700}.pp-fp .m{color:var(--muted);font-size:.9rem}',
  '.pp-feat small,.pp-row small{display:block;color:var(--muted);font-size:.85rem;margin-top:2px;padding-right:34px}',
  '.pp-feat .rd{position:absolute;right:14px;bottom:14px;width:22px;height:22px;border-radius:50%;border:2px solid var(--line);box-sizing:border-box}',
  '.pp-feat[aria-pressed=true] .rd{border-color:var(--accent);background:var(--accent);box-shadow:inset 0 0 0 4px var(--surface)}',
  '.pp-gift{display:inline-block;background:var(--ok-bg);color:var(--ok);border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700;margin-top:8px}',
  '.pp-oth{color:var(--muted);font-size:.88rem;margin:14px 2px 6px}',
  '.pp-row{display:block;width:100%;text-align:left;padding:10px 14px;margin:0 0 6px;border-radius:14px!important;',
    'border:2px solid var(--line);background:var(--surface);color:var(--ink);font-weight:400;min-height:0}',
  '.pp-row[aria-pressed=true]{border-color:var(--accent)}',
  '.pp-row .t{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.pp-row .p{font-weight:700;white-space:nowrap}',
  '.pp-pl:focus-visible,.pp-per button:focus-visible,.pp-feat:focus-visible,.pp-row:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
  '.pp-big{border:2px solid var(--line);border-radius:18px;background:var(--surface);padding:14px 16px;margin:10px 0 0;cursor:pointer}.pp-big.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--surface))}',
  '.pp-bh{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px;width:100%;padding:0;border:0!important;border-radius:8px!important;background:transparent!important;color:var(--ink)!important;font:inherit;text-align:left;min-height:44px}.pp-bh b{font:700 1.25rem var(--font-serif,Georgia,serif)}.pp-bh .v{font-weight:700;font-size:1.2rem;white-space:nowrap}.pp-bh .v small{font-weight:400;font-size:.8rem;color:var(--muted)}',
  '.pp-big .pp-star{margin:0 0 6px;padding:2px 11px}.pp-big ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px;font-size:.94rem}.pp-big li{display:flex;gap:8px;align-items:flex-start}.pp-big li svg{flex:none;margin-top:3px;color:var(--accent)}',
  '.pp-q2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.pp-q2 button{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;padding:11px 12px;border-radius:14px!important;border:2px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;min-height:0}.pp-q2 button[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 20%,var(--surface))}.pp-q2 b,.pp-q2 span,.pp-q2 small{display:block}.pp-q2 span{font-weight:700;font-size:1.1rem;margin:2px 0}.pp-q2 small{color:var(--muted);font-size:.82rem;line-height:1.3}',
  '.pp-tq{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;margin:14px 0 0;padding:6px 4px;border:0!important;background:transparent!important;color:var(--ink)!important;font:inherit;text-align:left;min-height:48px}.pp-tq small{display:block;color:var(--muted);font-size:.86rem}.pp-tq svg{flex:none;transition:transform .2s}.pp-tq[aria-expanded=true] svg{transform:rotate(180deg)}html.fx-off .pp-tq svg{transition:none}',
  '.pp-th{color:var(--muted);font-size:.84rem;font-weight:700;margin:10px 4px 6px}.pp-tv{display:flex;flex-wrap:wrap;gap:8px}.pp-tv button{min-height:44px;padding:0 14px;border-radius:99px!important;border:2px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:700;font-size:.92rem}.pp-tv button[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 20%,var(--surface))}',
  '.pp-bh:focus-visible,.pp-q2 button:focus-visible,.pp-tq:focus-visible,.pp-tv button:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
  '.pp-msg{font-weight:700;min-height:1.3em;color:var(--bad);margin:6px 0 0}'
  ].join('');document.head.append(s);
}

function mount(box,o){
  o=o||{};css();
  var sb=o.sb,L=(window.I18N&&window.I18N.lang==='es')||o.es?'es':'en';
  var wrap=el('div',{class:'pp','aria-busy':'true'});box.append(wrap);
  wrap.append(el('span',{class:'bl-sk',style:'height:78px;margin:0 0 10px'}),el('span',{class:'bl-sk',style:'height:78px;margin:0 0 10px'}),el('span',{class:'bl-sk',style:'height:78px'}));

  sb.from('pricing').select('data').eq('id',1).maybeSingle().then(function(x){if(x&&x.data&&x.data.data){var d=x.data.data;PR={disc:Object.assign({},PR.disc,d.disc||{}),promo:d.promo||PR.promo,plans:d.plans||{},dupla:d.dupla||PR.dupla};}},function(){})
  .then(function(){return sb.from('billing_plans').select('slug,nome,moeda,valor_centavos,checkout_url,ativo');})
    .then(function(r){
      var rows=(r&&r.data)||[];
      if(r&&r.error||!rows.length){wrap.removeAttribute('aria-busy');wrap.textContent='';wrap.append(el('p',{class:'bl-empty'},tx('nop',L)));return;}
      Promise.all([duplaCheck(sb),fxLoad(sb),seatLoad(sb)]).then(function(a){wrap.removeAttribute('aria-busy');o.duplaOk=a[0];o.fx=a[1];o.seats=a[2];draw(wrap,rows,sb,L,o);});
    },function(){wrap.removeAttribute('aria-busy');wrap.textContent='';wrap.append(el('p',{class:'bl-empty'},tx('nop',L)));});
}

/* a dupla so vale para quem o professor ligou em Pagamentos ("estuda junto com"); a tabela fica no schema public (vale para o app ES) */
function fxLoad(sb){
  return new Promise(function(done){
    try{var q=sb.rpc('intl_fx');if(!q||!q.then){done(null);return;}q.then(function(r){var m={EUR:1};((r&&r.data)||[]).forEach(function(x){m[x.cur]=+x.per_eur;});done(m.USD?m:null);},function(){done(null);});}catch(e){done(null);}
  });
}
/* turmas com vaga (Essential): dia, hora e nivel, sem nome de ninguem; sem vaga, o plano nao aparece */
function seatLoad(sb){
  return new Promise(function(done){
    try{var q=(sb.schema?sb.schema('public'):sb).rpc('essential_slots');if(!q||!q.then){done([]);return;}q.then(function(r){done((r&&!r.error&&r.data)||[]);},function(){done([]);});}catch(e){done([]);}
  });
}
function seatLbl(s,L){var t=new Date(s.at),p=new Intl.DateTimeFormat(L==='es'?'es':'pt-BR',{weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(t),g=function(k){return (p.filter(function(x){return x.type===k;})[0]||{}).value||'';};
  var d=g('weekday').replace('.','');return d.charAt(0).toUpperCase()+d.slice(1)+' '+g('hour').replace(/^0/,'')+'h'+(g('minute')==='00'?'':g('minute'));}
function duplaCheck(sb){
  return new Promise(function(done){
    try{(sb.schema?sb.schema('public'):sb).from('promo_links').select('id').eq('kind','dupla').eq('active',true).limit(1)
      .then(function(r){done(!!(r&&r.data&&r.data.length));},function(){done(false);});}catch(e){done(false);}
  });
}

function draw(wrap,rows,sb,L,o){
  wrap.textContent='';
  /* moeda: a do plano atual; se nao houver, Brasil paga em real e o resto em euro */
  var cc=String((o.profile&&o.profile.country)||'').toUpperCase();
  INTL=null;
  var cur=o.currency;
  if(cur&&cur!=='BRL'&&cur!=='EUR')cur=null;
  if(!cur){var z=zone(cc);cur=z.cur;
    if(z.basis){var ir=intlRows(rows,z,o.fx);if(ir)rows=rows.concat(ir);else cur=(z.basis==='brl'?'BRL':'EUR');}}
  if(!rows.some(function(x){return x.moeda===cur;}))cur=rows[0].moeda;

  var plans=ORDER.map(function(f){
    return rows.filter(function(x){return x.moeda===cur&&fam(x.slug)===f;})[0];
  }).filter(Boolean);
  if(!plans.length){wrap.append(el('p',{class:'hint'},TX.nop[L]||TX.nop.en));return;}

  var curFam=o.current?fam(o.current):null;
  /* plano atual com nome antigo (VIP, Grupo...) nao existe na tabela: abre no Fluency */
  var i=0,i0=0,hit=false;plans.forEach(function(p,k){var f=fam(p.slug);if(f==='fluency-club')i0=k;if(curFam&&f===curFam){i=k;hit=true;}});if(!hit)i=i0;
  var sel=i,per='mensal',code='',busy=false,refMsg='',seat=null,tOpen=false,mate='',SE=o.seats||[];
  if(!SE.length&&curFam!=='essential'){var keep=fam(plans[sel].slug);plans=plans.filter(function(p){return fam(p.slug)!=='essential';});sel=0;plans.forEach(function(p,k){if(fam(p.slug)===keep)sel=k;});}
  /* no Fluency a tela abre em 2 pessoas (dupla) para quem ainda nao tem plano */
  var dupla=!curFam&&!!plans[sel]&&fam(plans[sel].slug)==='fluency-club'&&duplaVal(cur,true)!=null;
  function isF(p){return fam(p.slug)==='fluency-club';}
  function isE(p){return fam(p.slug)==='essential';}
  function pick(k){if(sel===k)return;sel=k;per='mensal';dupla=isF(plans[k])&&!curFam&&duplaVal(cur,true)!=null;render();}
  /* periodos do plano escolhido: a dupla e a turma sao mes a mes; os outros seguem a tabela (campo per) */
  function PS(){var P=periods(cur,L),p=plans[sel],w=(PR.plans[fam(p.slug)]||{}).per;
    if(dupla&&isF(p)||isE(p))w=['mensal'];return Array.isArray(w)?P.filter(function(x){return w.indexOf(x.k)>-1;}):P;}
  try{if(!code)code=(localStorage.getItem('bl_ref')||'').slice(0,20);}catch(e){}

  var body=el('div',{});
  var h3=el('h3',{class:'sec'},tx(o.current?'change':'title',L));
  wrap.append(h3,body);

  function pct(){
    var P=PS(),p=P.filter(function(x){return x.k===per;})[0]||P[0];per=p.k;
    var q=plans[sel],full=q.valor_centavos/100,card=cardPer(p.k),bf=card?cardUp(cur,full):full;
    if(dupla&&isF(q)){var dv=duplaVal(cur,card);if(dv!=null)return{off:0,via:'dupla',p:p,val:dv,bf:dv};}
    return{off:p.off,via:'periodo',p:p,val:Math.round(bf*(1-p.off/100)*100)/100,bf:bf};
  }
  function render(){
    body.textContent='';
    var p=plans[sel],m=META[fam(p.slug)]||{},full=p.valor_centavos/100;

    /* guia: tres botoes que escolhem o plano (so para quem ainda nao tem plano) */
    if(!o.current){
      var ic=el('div',{class:'pp-card'});
      ic.append(el('p',{style:'margin:0 0 4px'},tx('subt',L)));
      [['gq2','fluency-club'],['gq3','vip-intensive']].forEach(function(g){
        var k=-1;plans.forEach(function(q,j){if(fam(q.slug)===g[1])k=j;});if(k<0)return;
        var gb=el('button',{type:'button',class:'pp-gd','aria-pressed':k===sel?'true':'false'},[el('small',{},tx(g[0],L)),el('b',{},plans[k].nome)]);
        gb.addEventListener('click',function(){pick(k);});
        ic.append(gb);});
      ic.append(el('p',{class:'pp-free',style:'margin-top:10px'},tx('freeintro',L)));
      body.append(ic);}

    /* Fluency e VIP em cartoes grandes; o Essential fica em "Prefere uma turma?", so com os horarios que tem vaga */
    var lc=el('div',{class:'pp-card'}),CK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
    lc.append(el('div',{class:'pp-h',style:'margin-top:0'},tx('plan',L)));
    ['fluency-club','vip-intensive'].forEach(function(f){
      var k=-1;plans.forEach(function(q,j){if(fam(q.slug)===f)k=j;});if(k<0)return;
      var q=plans[k],mq=META[f],on=k===sel,one=cardUp(cur,q.valor_centavos/100),two=isF(q)?duplaVal(cur,true):null;
      var c=el('div',{class:'pp-big'+(on?' on':'')});
      if(isF(q))c.append(el('span',{class:'pp-star'},tx(curFam===f?'cur':'main',L)));else if(curFam===f)c.append(el('span',{class:'pp-star'},tx('cur',L)));
      var h=el('button',{type:'button',class:'pp-bh','aria-pressed':on?'true':'false'},[el('b',{},q.nome),el('span',{class:'v'},[two!=null?el('small',{},tx('from',L)):null,money(cur,two!=null?Math.min(one,two):one),el('small',{},tx('month',L))])]);
      c.addEventListener('click',function(){pick(k);});c.append(h);
      var ul=el('ul',{});mq.li.concat([mq.pace]).forEach(function(x){var li=el('li',{});li.innerHTML=CK;li.append(el('span',{},x[L]||x.en));ul.append(li);});c.append(ul);
      if(two!=null){var w=el('div',{class:'pp-q2'});
        [[false,'p1','p1s',one],[true,'p2','p2s',two]].forEach(function(x){var b=el('button',{type:'button','aria-pressed':on&&dupla===x[0]?'true':'false'},[el('b',{},tx(x[1],L)),el('span',{},money(cur,x[3])),el('small',{},tx(x[2],L))]);
          b.addEventListener('click',function(ev){ev.stopPropagation();sel=k;dupla=x[0];per='mensal';render();});w.append(b);});c.append(w);}
      lc.append(c);});
    var ek=-1;plans.forEach(function(q,j){if(isE(q))ek=j;});
    if(ek>-1){var eq=plans[ek],opn=tOpen||ek===sel;
      var tb=el('button',{type:'button',class:'pp-tq','aria-expanded':opn?'true':'false'},el('span',{},[el('b',{},tx('tq',L)),el('small',{},eq.nome+' · '+money(cur,cardUp(cur,eq.valor_centavos/100))+tx('month',L)+(SE.length?' · '+SE.length+tx(SE.length>1?'tvn':'tv1',L):''))]));
      tb.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
      tb.addEventListener('click',function(){tOpen=!opn;if(!tOpen&&sel===ek){seat=null;var fk=0;plans.forEach(function(q,j){if(isF(q))fk=j;});pick(fk);}else render();});lc.append(tb);
      if(opn){lc.append(el('div',{class:'pp-note',style:'margin:0 4px'},META.essential.li[0][L]||META.essential.li[0].en),el('div',{class:'pp-th'},tx('tpick',L)));
        var by={};SE.forEach(function(x){(by[x.stage||0]=by[x.stage||0]||[]).push(x);});
        Object.keys(by).forEach(function(st){if(+st)lc.append(el('div',{class:'pp-th'},tx('stg',L)+st));var v=el('div',{class:'pp-tv'});
          by[st].forEach(function(x){var b=el('button',{type:'button','aria-pressed':seat===x?'true':'false'},seatLbl(x,L));b.addEventListener('click',function(){seat=x;sel=ek;dupla=false;per='mensal';render();});v.append(b);});lc.append(v);});
        lc.append(el('p',{class:'pp-note',style:'margin:8px 4px 0'},tx('tnote',L)));}}
    body.append(lc);

    /* como pagar: o plano semestral em destaque, as outras formas compactas embaixo.
       A economia e sempre contra o "mes a mes" (no euro, o preco do cartao). */
    var hc=el('div',{class:'pp-card'});
    hc.append(el('div',{class:'pp-h',style:'margin-top:0'},tx('how',L)));
    var P=PS(),solo=P.length<2,ref=pct().via==='dupla'?pct().bf:cardUp(cur,full);if(pct().via==='dupla')full=duplaVal(cur,false);
    function priceOf(x){return Math.round((cardPer(x.k)?ref:full)*(1-x.off/100)*100)/100;}
    function saveOf(x){return x.k==='mensal'?0:(ref-priceOf(x))*(x.fid||x.months);}
    var F=P[P.length-1],fv=priceOf(F),fs=saveOf(F);
    var fb=el('button',{type:'button',class:'pp-feat','aria-pressed':per===F.k?'true':'false'});
    var top=el('div',{class:'pp-ft'},[el('span',{class:'pp-best'},tx('best',L))]);
    if(fs>0.004)top.append(el('span',{class:'pp-sv'},tx('save',L)+money(cur,fs)));
    fb.append(top,el('b',{class:'pp-fn'},F.label));
    if(F.tip)fb.lastChild.append(el('span',{class:'pp-off'},F.tip[L]||F.tip.en));
    var pr=el('div',{class:'pp-fp'});
    if(fv<ref-0.004)pr.append(el('s',{},money(cur,ref)));
    pr.append(el('span',{class:'v'},money(cur,fv)),el('span',{class:'m'},tx('month',L)));
    fb.append(pr,el('small',{},tx('once1',L)+money(cur,fv*F.months)+F.note));
    var mf=fs/ref;
    if(mf>=1){var n=Math.floor(mf);fb.append(el('span',{class:'pp-gift'},n+(L==='es'?(n>1?' meses de clases gratis':' mes de clases gratis'):(n>1?' meses de aulas grátis':' mês de aulas grátis'))));}
    else if(mf>=0.8)fb.append(el('span',{class:'pp-gift'},tx('almost',L)));
    fb.append(el('span',{class:'rd'}));
    fb.addEventListener('click',function(){per=F.k;render();});
    if(!solo){hc.append(fb);hc.append(el('div',{class:'pp-oth'},tx('others',L)));}
    (solo?P:P.slice(1,-1).concat([P[0]])).forEach(function(x){
      var v=priceOf(x),sv=saveOf(x);
      var b=el('button',{type:'button',class:'pp-row','aria-pressed':x.k===per?'true':'false'});
      var nm=el('span',{class:'n'},x.label);
      if(x.tip)nm.append(el('span',{class:'pp-off'},x.tip[L]||x.tip.en));
      b.append(el('div',{class:'t'},[nm,el('span',{class:'p'},money(cur,v)+tx('month',L))]));
      if(x.k==='mensal'&&cur==='EUR'&&ref-full>0.004)b.append(el('small',{style:'color:var(--ok);font-weight:700'},tx('xs',L)+pc1(Math.round((ref-full)/ref*1000)/10)+tx('xs2',L)));
      if(x.k===per)b.append(el('small',{},(x.months>1?tx('once1',L)+money(cur,v*x.months)+x.note:x.note)+(sv>0.004?' · '+tx('save',L)+money(cur,sv):'')));
      b.addEventListener('click',function(){per=x.k;render();});
      hc.append(b);});

    /* dupla e indicacao: a dupla so existe no Fluency Club, que e o plano de ate 2 alunos */
    var pc=el('div',{class:'pp-card'});
    pc.append(el('div',{class:'pp-h',style:'margin-top:0'},tx('duplaH',L)));
    /* sem dupla ligada pelo professor: vira pedido, nada e cobrado antes de haver um colega */
    var ask=isE(p)||(dupla&&isF(p)&&!o.duplaOk);
    if(ask&&isF(p)){var mi=el('input',{type:'text',class:'pp-in',maxlength:'80',placeholder:tx('dname',L),'aria-label':tx('dname',L),value:mate});mi.addEventListener('input',function(){mate=mi.value;});pc.append(el('p',{class:'pp-note'},tx('dnote',L)),mi);}
    var inp=el('input',{type:'text',class:'pp-in',placeholder:tx('code',L),'aria-label':tx('code',L),value:code});
    var rm=el('div',{style:'font-size:.9rem;margin-top:6px;color:#1f7a3a'},refMsg);
    function chk(){var c=String(code||'').trim().toUpperCase();
      if(!c){refMsg='';rm.textContent='';return;}
      sb.rpc('ref_check',{p_code:c}).then(function(x){var d=x&&x.data;
        refMsg=d&&d.ok?(L==='es'?'Invitación de '+d.who+': '+d.disc+'% en la 1.ª mensualidad (si eres alumno nuevo).':'Convite de '+d.who+': '+d.disc+'% na 1ª mensalidade (para novos alunos).'):'';
        rm.textContent=refMsg;},function(){});}
    inp.addEventListener('change',function(){code=inp.value;chk();});
    pc.append(inp,rm);if(code&&!refMsg)chk();
    var gv=cur==='BRL'||cur==='EUR'?(cur==='BRL'?money('BRL',150):money('EUR',30)):null;
    pc.append(el('p',{class:'pp-note'},L==='es'
      ?'Quien entra con un código gana descuento en la primera mensualidad, y quien recomienda recibe crédito'+(gv?' de '+gv:'')+'.'
      :'Quem entra com um código ganha desconto na primeira mensalidade, e quem indica recebe crédito'+(gv?' de '+gv:'')+'.'));
    body.append(pc,hc);

    /* resumo */
    var r=pct(),P2=r.p,bf=r.bf,val=r.val,cut=bf-val,nome=p.nome+(isF(p)&&duplaVal(cur,true)!=null?' · '+tx(dupla?'p2':'p1',L):'');
    var sm=el('div',{class:'pp-card pp-sum'});
    sm.append(el('div',{class:'pp-h',style:'margin-top:0'},tx('sum',L)));
    sm.append(el('div',{class:'r'},[el('span',{},nome),el('span',{},money(cur,bf))]));
    if(cut>0.004)sm.append(el('div',{class:'r d'},[
      el('span',{},P2.label+' ('+P2.off+'%)'),
      el('span',{},'−'+money(cur,cut))]));
    sm.append(el('div',{class:'r t'},[el('span',{},tx('total',L)),el('span',{},money(cur,val))]));
    if(P2.fid)sm.append(el('div',{class:'r'},[el('span',{},fidTx(P2.fid,L)),el('span',{},money(cur,val*P2.fid))]));
    if(P2.months>1)sm.append(el('div',{class:'r'},[
      el('span',{},tx('once',L)+' ('+P2.months+(L==='es'?' meses':' meses')+')'),
      el('span',{},money(cur,val*P2.months))]));
    if(cur==='EUR'&&cardPer(P2.k))sm.append(el('p',{class:'pp-note'},tx('xfer',L)+money(cur,r.via==='dupla'?duplaVal(cur,false):full*(1-P2.off/100))+tx('month',L)));
    if(LOCALS[cur])sm.append(el('p',{class:'pp-note'},(L==='es'?'Precios en ':'Preços em ')+LOCALS[cur][L==='es'?'es':'pt']+(L==='es'?'. Pago por transferencia Wise.':'. Pagamento por transferência Wise.')));
    if(seat&&isE(p))sm.append(el('div',{class:'r'},[el('span',{},seatLbl(seat,L)),el('span',{},seat.stage?tx('stg',L)+seat.stage:'')]));
    sm.append(el('p',{class:'pp-note'},tx('nostack',L)));
    sm.append(el('p',{class:'pp-note'},tx('first',L)));
    body.append(sm);

    /* troca de plano: subir vale na hora, descer vale no proximo ciclo */
    var same=curFam&&fam(p.slug)===curFam&&!(isF(p)&&dupla),upg=null;
    if(curFam&&!same){
      var ci=ORDER.indexOf(curFam),ni=ORDER.indexOf(fam(p.slug));
      upg=ni>ci;body.append(el('div',{class:'pp-rule'},tx(upg?'up':'down',L)));}

    if(!o.current)body.append(el('p',{class:'pp-note'},(cardPer(per)&&per!=='mensal'?tx('legal1',L)+' ':'')+tx('legal0',L)));
    var msg=el('p',{class:'pp-msg','aria-live':'polite'});body.append(msg);
    var go=el('button',{type:'button'});
    if(same||busy)go.setAttribute('disabled','disabled');
    go.addEventListener('click',function(){if(isE(p)&&!seat){msg.textContent=tx('tneed',L);return;}send(p,r,val,msg,go,ask,nome);});
    go.className='pp-go';
    go.textContent=(same?tx('same',L):(ask?tx(isE(p)?'goT':'goD',L):tx(o.current?'goc':'go',L)+' '+p.nome.split(' ')[0])+' · '+money(cur,val)+tx('month',L));
    body.append(go);
    if(!o.current)body.append(el('p',{class:'pp-free'},tx('free',L)));
    var fq=el('div',{class:'pp-card',style:'margin-top:14px'});
    fq.append(el('div',{class:'pp-h',style:'margin-top:0'},tx('faqH',L)));
    FAQ.forEach(function(f){fq.append(el('details',{class:'pp-q'},[el('summary',{},f.q[L]||f.q.en),el('p',{},f.a[L]||f.a.en)]));});
    body.append(fq);
  }

  function send(p,r,val,msg,go,ask,nome){
    if(busy)return;busy=true;go.setAttribute('disabled','disabled');msg.textContent='';
    var P2=r.p;
    /* aluno sem plano: segue para o checkout dentro do app (js/checkout.js), passo a passo */
    if(!o.current&&window.Checkout&&!ask){
      busy=false;go.removeAttribute('disabled');h3.hidden=true;
      window.Checkout.open(body,{sb:sb,L:L,plan:Object.assign({},p,{nome:nome,valor_centavos:Math.round(r.bf*100)}),per:per,period:P2,val:val,off:r.off,
        offLabel:P2.label,
        dupla:!!dupla&&fam(p.slug)==='fluency-club',code:code,desc:r.via==='dupla'?'dupla':r.off?P2.k+'-'+P2.off:null,
        profile:o.profile,base:o.base!=null?o.base:(L==='es'?'../':''),
        onBack:function(){h3.hidden=false;render();},
        onDone:function(){h3.hidden=false;if(o.onDone)o.onDone();}});
      return;}
    /* se o gateway ja estiver ligado, o aluno vai direto para o checkout */
    if(!ask&&p.ativo&&p.checkout_url&&per==='mensal'){
      try{window.open(p.checkout_url,'_blank','noopener');}catch(e){location.href=p.checkout_url;}
      busy=false;go.removeAttribute('disabled');return;}
    sb.from('plan_requests').insert({
      slug:p.slug,plano:nome,periodo:per,moeda:cur,
      obs:isE(p)&&seat?'Turma: '+seatLbl(seat,'pt')+(seat.stage?', Estágio '+seat.stage:'')+' (horário do aluno)':ask?'Precisa de dupla'+(mate.trim()?': '+mate.trim().slice(0,80):''):null,
      slot:isE(p)&&seat?{wd:seat.wd,hm:seat.hm,stage:seat.stage||null}:null,
      valor_centavos:Math.round(val*100),
      desconto:r.via==='dupla'?'dupla':r.off?P2.k+'-'+P2.off:null,
      codigo:code?String(code).slice(0,40):null,
      tipo:o.current?'troca':'novo'
    }).then(function(q){
      busy=false;
      if(q&&q.error){go.removeAttribute('disabled');msg.textContent=tx('err',L);return;}
      done(L,o);
    },function(){busy=false;go.removeAttribute('disabled');msg.textContent=tx('err',L);});
  }
  render();
}

/* a caixa segue o padrao do app (js/dialog.js), nunca o alert do navegador */
function done(L,o){
  var fin=function(){if(o.onDone)o.onDone();};
  if(window.BL_DLG&&BL_DLG.alert){
    try{BL_DLG.alert(tx('sentb',L),{title:tx('sent',L)}).then(fin,fin);return;}catch(e){}}
  var ov=el('div',{class:'g-hov',role:'dialog','aria-modal':'true'});
  var b=el('button',{type:'button'},tx('close',L));
  var cl=function(){ov.remove();fin();};
  b.addEventListener('click',cl);
  ov.append(el('div',{class:'g-hdlg'},[el('h2',{style:'margin:0 0 6px'},tx('sent',L)),
    el('p',{style:'margin:0 0 10px'},tx('sentb',L)),el('div',{class:'row'},b)]));
  ov.addEventListener('click',function(e){if(e.target===ov)cl();});
  document.body.append(ov);
}

window.PlanPick={mount:mount,TX:TX,META:META,periods:periods,ORDER:ORDER};
})();
