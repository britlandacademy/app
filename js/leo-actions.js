/* Britland Academy: Leo acts for the student (reschedule, cancel, book a make-up lesson) inside the school chat.
   Same server rules as the Agenda (edge function gcal-book); nothing is changed without the student pressing a button.
   Buttons follow the chosen language; warnings and instructions are always in Portuguese. */
(function(){
var W=window,H2=7200000,api=null,box=null,busyEl=null,run=0,active=false;
var L={
 resc:{en:'Reschedule a lesson',pt:'Remarcar aula',es:'Cambiar una clase'},
 canc:{en:'Cancel a lesson',pt:'Cancelar aula',es:'Cancelar una clase'},
 make:{en:'Book a make-up lesson',pt:'Marcar reposição',es:'Reservar recuperación'},
 confirm:{en:'Confirm',pt:'Confirmar',es:'Confirmar'},
 yesc:{en:'Yes, cancel',pt:'Sim, cancelar',es:'Sí, cancelar'},
 back:{en:'Back',pt:'Voltar',es:'Volver'},
 quit:{en:'Never mind',pt:'Deixa pra lá',es:'Déjalo'},
 more:{en:'More days',pt:'Mais dias',es:'Más días'}
};
var P={
 which:'Qual aula?',day:'Escolha o dia:',time:'Escolha o horário:',
 none:'Você não tem aulas marcadas nos próximos dias.',
 noslot:'Não encontrei horário livre agora. Fale com o professor.',
 nocred:'Você não tem aula a repor no momento.',
 group:'Aula em turma não dá para alterar por aqui. Fale com o professor.',
 late:'Faltam menos de 2 horas para essa aula, por isso ela não pode mais ser remarcada.',
 busy:'Um momento...',
 quit:'Tudo bem, não mudei nada.',
 fail:'Não consegui fazer isso agora. Nada foi alterado. Tente pela Agenda, no Início.'
};
var ERR={slot_taken:'Esse horário acabou de ser ocupado. Escolha outro.',too_late:P.late,already_pending:'Essa aula já tem um pedido esperando resposta.',too_many:'Você já tem pedidos demais esperando resposta.',max_booked:'Você já tem o máximo de aulas avulsas marcadas.',group:P.group,no_credit:P.nocred,day_full:'Você já tem aula nesse dia. É só uma aula por dia: escolha outro dia.',week_full:'Você já tem todas as aulas dessa semana. Para marcar mais, precisa de uma aula a repor.',after_limit:'Essa reposição tem prazo: escolha um dia antes do vencimento.',not_approved:'Seu cadastro ainda não foi aprovado.'};
function tx(k){var o=L[k];return o[api.lang()]||o.en;}
function loc(){return {en:'en-GB',pt:'pt-BR',es:'es'}[api.lang()]||'en-GB';}
function f(iso,o){return new Intl.DateTimeFormat(loc(),o).format(new Date(iso));}
function full(iso){return f(iso,{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}
function dkey(iso){return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));}
function drop(){if(box&&box.parentNode)box.parentNode.removeChild(box);box=null;}
function unwait(){if(busyEl&&busyEl.parentNode)busyEl.parentNode.removeChild(busyEl);busyEl=null;}
function wait(){busyEl=say(P.busy);return run;}
function end(){drop();unwait();run++;active=false;}
function say(t){drop();unwait();var d=api.add('leo',t,'f-proud');api.scroll();return d;}
function stop(t,pose){active=false;say(t);api.pose(pose||'c-thumb');}
/* buttons under Leo's last message; each: [label, fn, class] */
function ask(text,btns,cls){var d=say(text);box=document.createElement('div');box.className='lacts'+(cls?' '+cls:'');
  btns.forEach(function(b){var e=document.createElement('button');e.type='button';e.className='lact'+(b[2]?' '+b[2]:'');e.textContent=b[0];e.onclick=function(){if(b[2]!=='ghost'&&b[2]!=='more')api.add('me',b[0]);b[1]();};box.appendChild(e);});
  d.appendChild(box);api.scroll();return d;}
function quitBtn(){return [tx('quit'),function(){stop(P.quit);},'ghost'];}
function call(body){return api.sb.functions.invoke('gcal-book',{body:body}).then(function(r){return (r&&r.data)||{ok:false};},function(){return {ok:false};});}
function lessons(){return api.sb.auth.getSession().then(function(s){var uid=s.data.session.user.id;
  return api.sb.from('lessons').select('id,start_at,end_at,is_group').eq('user_id',uid).gte('start_at',new Date().toISOString()).order('start_at').limit(5);}).then(function(r){if(!r||r.error)throw 1;return r.data||[];});}
function fail(){stop(P.fail,'c-worry');}
function pickLesson(next){var me=wait();lessons().then(function(rows){
  if(me!==run)return;
  if(!rows.length)return stop(P.none,'c-think');
  if(rows.length===1)return next(rows[0],null);
  var again=function(){ask(P.which,rows.map(function(x){return [full(x.start_at),function(){next(x,again);}];}).concat([quitBtn()]),'col');};again();
 }).catch(function(){if(me===run)fail();});}
function slots(kind,head,onPick,onBack,lid){var me=wait();call({action:'slots',kind:kind,lesson_id:lid}).then(function(d){
  if(me!==run)return;
  if(!d.ok)return d.error&&ERR[d.error]?stop(ERR[d.error],'c-worry'):fail();
  var list=d.slots||[];if(!list.length)return stop(kind==='makeup'?P.nocred:P.noslot,'c-think');
  var days=[],by={};list.forEach(function(s){var k=dkey(s);if(!by[k]){by[k]=[];days.push(k);}by[k].push(s);});
  function showDays(n){var bs=days.slice(0,n).map(function(k){return [f(by[k][0],{weekday:'short',day:'2-digit',month:'2-digit'}),function(){showTimes(k);}];});
    if(days.length>n)bs.push([tx('more'),function(){showDays(n+12);},'more']);
    if(onBack)bs.push([tx('back'),onBack,'ghost']);bs.push(quitBtn());ask((head?head+'\n':'')+P.day,bs);api.pose('c-book');}
  function showTimes(k){ask(P.time,by[k].map(function(s){return [f(s,{hour:'2-digit',minute:'2-digit'}),function(){onPick(s,function(){showTimes(k);});}];}).concat([[tx('back'),function(){showDays(6);},'ghost'],quitBtn()]));}
  showDays(6);});}
function send(body,okText,retry){wait();call(body).then(function(d){
  if(d.ok){active=false;say(okText(d));api.pose('c-thumb');return;}
  if(d.error==='slot_taken'&&retry){return ask(ERR.slot_taken,[[tx('back'),retry,'ghost'],quitBtn()]);}
  return d.error&&ERR[d.error]?stop(ERR[d.error],'c-worry'):fail();});}
function confirm(text,label,go,back){ask(text,[[label,go,'gold'],[tx('back'),back,'ghost'],quitBtn()],'col');api.pose('c-think');}
function reschedule(){pickLesson(function(x,backL){
  if(x.is_group)return stop(P.group,'c-think');
  if(new Date(x.start_at)-Date.now()<=H2)return stop(P.late,'c-worry');
  slots('reschedule','Aula de '+full(x.start_at)+'.',function(s,backT){
    confirm('Remarcar a aula de '+full(x.start_at)+' para '+full(s)+'?',tx('confirm'),function(){send({action:'request',kind:'reschedule',lesson_id:x.id,start:s},function(){return 'Pronto! Sua aula agora é '+full(s)+'.';},reschedule);},backT);},backL,x.id);});}
function cancel(){pickLesson(function(x,backL){
  if(x.is_group)return stop(P.group,'c-think');
  var late=new Date(x.start_at)-Date.now()<=H2;
  confirm('Cancelar a aula de '+full(x.start_at)+'?\n'+(late?'Atenção: faltam menos de 2 horas. A aula vai contar como dada, sem direito a reposição.':'Você ganha uma aula a repor.'),tx('yesc'),
    function(){send({action:'cancel',lesson_id:x.id},function(d){return d.credit?'Aula cancelada. Você ganhou uma aula a repor.':'Aula cancelada. Como foi em cima da hora, ela conta como dada.';});},backL||function(){stop(P.quit);});});}
function makeup(){slots('makeup','',function(s,backT){
  confirm('Marcar a reposição para '+full(s)+'?',tx('confirm'),function(){send({action:'request',kind:'makeup',start:s},function(){return 'Pronto! Reposição marcada para '+full(s)+'.';},makeup);},backT);});}
var RUN={reschedule:reschedule,cancel:cancel,makeup:makeup};
/* "how / where do I reschedule?": answered here with the button that does it, instead of sending the student to the Agenda */
var HOW={reschedule:'Posso remarcar com você aqui mesmo. É preciso faltar mais de 2 horas para a aula.',cancel:'Posso cancelar com você aqui mesmo. Com mais de 2 horas de antecedência, você ganha uma aula a repor; em cima da hora, ela conta como dada.',makeup:'Posso marcar a sua reposição aqui mesmo.'};
var BT={reschedule:'resc',cancel:'canc',makeup:'make'};
function how(k){active=true;ask(HOW[k],[[tx(BT[k]),RUN[k],'gold'],[tx('quit'),function(){stop(P.quit);},'ghost']],'col');api.pose('c-thumb');}
function howIntent(s){
  var m=s.match(/^(como|onde|how|where|donde)\b[^?]{0,20}?(?:posso|faco|se faz|do i|can i|to|puedo|puede|hago)?\s*(?:para |pra )?(remarc\w*|reagend\w*|reschedul\w*|reprogram\w*|desmarc\w*|cancel\w*|(?:marc|agend|book|reserv|schedul)\w*(?=.*(?:reposic|make[- ]?up|recuperac)))/);
  if(!m||/matricul|plano|\bplan\b|assinatura|subscri|pagamento|payment|mensalidade/.test(s))return null;
  return /^(remarc|reagend|reschedul|reprogram)/.test(m[2])?'reschedule':/^(desmarc|cancel)/.test(m[2])?'cancel':'makeup';}
/* a typed request for an action; questions about the rules still go to the AI */
function intent(t){var s=String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
  if(s.length>90)return null;
  var h=howIntent(s);if(h)return 'how:'+h;
  if(/^(como|how|o que|qual|quando|quanto|por ?que|why|what|when|que pasa|cuando|se eu|if i|si )/.test(s))return null;
  if(/matricul|plano|\bplan\b|assinatura|subscri|pagamento|payment|mensalidade/.test(s))return null;
  var les=/(aula|lesson|class\b|clase|horario)/.test(s);
  if(/(remarcar|reagendar|reschedule|reprogramar|(mudar|trocar|change|cambiar|move)\b)/.test(s)&&les)return 'reschedule';
  if(/(cancelar|desmarcar|cancel)\b/.test(s)&&les)return 'cancel';
  if(/(marcar|agendar|book|schedule|reservar|quero|want|quiero).*(reposic|make[- ]?up|recuperac)/.test(s))return 'makeup';
  return null;}
/* the server's ready-made answer about make-up lessons still points to the Agenda: point to the button here instead */
var FIX=[['Para marcar, abra a Agenda na tela inicial.','Para marcar, toque em Marcar reposição, aqui embaixo.'],
 ['To book it, open the Schedule on the home screen.','To book it, tap Book a make-up lesson below.'],
 ['Para reservar, abre la Agenda en la pantalla de inicio.','Para reservar, toca Reservar recuperación, aquí abajo.']];
/* only for the "lessons to make up" answer; booking a brand new lesson is still done in the Agenda */
function fix(t){var s=String(t||'');if(!/(a repor|to make up|por recuperar)/.test(s))return s;FIX.forEach(function(f){s=s.replace(f[0],f[1]);});return s;}
W.LeoActs={
  fix:fix,
  init:function(a){api=a;},
  chips:function(){return [['resc','reschedule'],['canc','cancel'],['make','makeup']].map(function(c){return {label:tx(c[0]),run:function(){api.add('me',tx(c[0]));end();active=true;RUN[c[1]]();}};});},
  intent:intent,
  start:function(k){end();active=true;if(k.indexOf('how:')===0)how(k.slice(4));else RUN[k]();},
  active:function(){return active;},
  end:end
};
})();
