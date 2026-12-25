/* Britland: lesson agenda (Google Calendar). Student card on the home page + teacher box in admin.
   Data comes from table `lessons`, filled by the edge function `gcal-sync`. Needs Gate.sb (Supabase client). */
(function(){
'use strict';
var C=window.BL_COURSE||{},KEY=C.langKey||'callan-lang';
var forced='';
function lang(){
  if(forced)return forced;
  if(/\/espanol(\/|$)/.test(location.pathname)||(C&&C.id==='es'))return 'es';
  var l=(window.I18N&&I18N.lang)||'';
  if(/^(en|pt|es)$/.test(l))return l;
  try{l=localStorage.getItem(KEY+'-ui')||localStorage.getItem(KEY)||'';}catch(e){}
  return /^(en|pt|es)$/.test(l)?l:(C.uiLang||'en');
}
var S={
 title:{en:'My lessons',pt:'Minhas aulas',es:'Mis clases'},
 tz:{en:'Times shown in your time zone',pt:'Horários no seu fuso horário',es:'Horarios en tu zona horaria'},
 soon:{en:'Your lesson starts in {0} min',pt:'Sua aula começa em {0} min',es:'Tu clase empieza en {0} min'},
 now:{en:'Your lesson is happening now',pt:'Sua aula está acontecendo agora',es:'Tu clase está en curso'},
 join:{en:'Join lesson',pt:'Entrar na aula',es:'Entrar a la clase'},
 upc:{en:'{0} upcoming',pt:'{0} próxima(s)',es:'{0} próximas'},
 next:{en:'Upcoming lessons',pt:'Próximas aulas',es:'Próximas clases'},
 more:{en:'Show {0} more scheduled lessons ▾',pt:'Ver mais {0} aula(s) agendada(s) ▾',es:'Ver {0} clase(s) más programada(s) ▾'},
 less:{en:'Show only next lesson ▴',pt:'Mostrar só a próxima aula ▴',es:'Mostrar solo la próxima clase ▴'},
 none:{en:'No lessons scheduled yet.',pt:'Nenhuma aula agendada ainda.',es:'Aún no hay clases programadas.'},
 aTitle:{en:'Lesson agenda (Google Calendar)',pt:'Agenda de aulas (Google Agenda)',es:'Agenda de clases (Google Calendar)'},
 aOff:{en:'Not connected yet.',pt:'Ainda não conectada.',es:'Aún no conectada.'},
 aOn:{en:'Connected to calendar: {0}',pt:'Conectada à agenda: {0}',es:'Conectada al calendario: {0}'},
 conn:{en:'Connect Google Calendar',pt:'Conectar Google Agenda',es:'Conectar Google Calendar'},
 reconn:{en:'Reconnect',pt:'Reconectar',es:'Reconectar'},
 sync:{en:'Sync now',pt:'Sincronizar agora',es:'Sincronizar ahora'},
 last:{en:'Last sync: {0}',pt:'Última sincronização: {0}',es:'Última sincronización: {0}'},
 err:{en:'Last error: {0}',pt:'Último erro: {0}',es:'Último error: {0}'},
 ok:{en:'Google Calendar connected.',pt:'Google Agenda conectada.',es:'Google Calendar conectado.'},
 nm:{en:'no student matched',pt:'nenhum aluno identificado',es:'ningún alumno identificado'},
 rs:{en:'Reschedule',pt:'Remarcar',es:'Reprogramar'},cal:{en:'Add to calendar',pt:'Adicionar à agenda',es:'Añadir al calendario'},calH:{en:'Choose where to save this lesson. Your phone will ask you to confirm.',pt:'Escolha onde salvar esta aula. O celular vai pedir para você confirmar.',es:'Elige dónde guardar esta clase. El teléfono te pedirá confirmar.'},calI:{en:'Phone calendar (.ics file)',pt:'Agenda do celular (arquivo .ics)',es:'Calendario del teléfono (archivo .ics)'},calG:{en:'Google Calendar',pt:'Google Agenda',es:'Google Calendar'},calOk:{en:'File created. Open it to add the lesson.',pt:'Arquivo criado. Abra-o para adicionar a aula.',es:'Archivo creado. Ábrelo para añadir la clase.'},rsT:{en:'Reschedule lesson',pt:'Remarcar aula',es:'Reprogramar clase'},rsSoon:{en:'Rescheduling inside the app is coming soon. For now, message your teacher.',pt:'Remarcar pelo app chega em breve. Por enquanto, fale com o professor.',es:'Reprogramar desde la app llegará pronto. Por ahora, habla con tu profesor.'},

 bNew:{en:'Book a new lesson',pt:'Marcar nova aula',es:'Reservar una clase nueva'},
 bCur:{en:'Current lesson',pt:'Aula atual',es:'Clase actual'},
 bPick:{en:'Choose a new time',pt:'Escolha um novo horário',es:'Elige un nuevo horario'},
 bSelDate:{en:'Select a date:',pt:'Selecione uma data:',es:'Selecciona una fecha:'},
 bSelNote:{en:'Times are shown for this month and the next.',pt:'Os horários aparecem para este mês e o próximo.',es:'Los horarios se muestran para este mes y el siguiente.'},
 bDur:{en:'Lesson length:',pt:'Duração da aula:',es:'Duración de la clase:'},
 bPickN:{en:'Choose a time',pt:'Escolha o horário',es:'Elige el horario'},
 bNote:{en:'Only free times are shown, in your time zone. You can reschedule up to 2 hours before the lesson.',pt:'Só aparecem horários livres, no seu fuso. Dá para remarcar até 2 horas antes da aula.',es:'Solo se muestran horarios libres, en tu zona horaria. Puedes reprogramar hasta 2 horas antes de la clase.'},
 bNew2:{en:'New time',pt:'Novo horário',es:'Nuevo horario'},
 bAsk:{en:'CONFIRM NEW TIME',pt:'CONFIRMAR NOVO HORÁRIO',es:'CONFIRMAR NUEVO HORARIO'},
 bAskN:{en:'BOOK LESSON',pt:'MARCAR AULA',es:'RESERVAR CLASE'},
 bAskM:{en:'BOOK MAKE-UP',pt:'MARCAR REPOSIÇÃO',es:'RESERVAR REPOSICIÓN'},
 bAskW:{en:'REQUEST WEEKLY LESSON',pt:'PEDIR AULA SEMANAL',es:'PEDIR CLASE SEMANAL'},
 bHint:{en:'Days with free times are in gold.',pt:'Os dias com horário livre ficam em dourado.',es:'Los días con horario libre aparecen en dorado.'},
 bPickD:{en:'Choose a day to see the times.',pt:'Escolha um dia para ver os horários.',es:'Elige un día para ver los horarios.'},
 bRep:{en:'Repeat every week',pt:'Repetir toda semana',es:'Repetir cada semana'},
 bRepS:{en:'Every {0}, until you cancel',pt:'Toda {0}, até você cancelar',es:'Cada {0}, hasta que canceles'},
 bRepP:{en:'Pick a day and time first',pt:'Escolha antes o dia e o horário',es:'Elige antes el día y el horario'},
 bRepL:{en:'You have already used all fixed weekly slots of your plan ({0} per week).',pt:'Você já usou todos os horários fixos do seu plano ({0} por semana).',es:'Ya usaste todos los horarios fijos de tu plan ({0} por semana).'},
 eWkL:{en:'You have already used all fixed weekly slots of your plan.',pt:'Você já usou todos os horários fixos do seu plano.',es:'Ya usaste todos los horarios fijos de tu plan.'},
 bWkN:{en:'Weekly lessons need your teacher\u2019s approval. Single lessons are confirmed right away.',pt:'Toda semana: o professor precisa aprovar. Aulas avulsas são confirmadas na hora.',es:'Cada semana: el profesor debe aprobar. Las clases sueltas se confirman al instante.'},
 sOkT:{en:'Lesson booked!',pt:'Aula marcada!',es:'¡Clase reservada!'},
 sOkN:{en:'Your lesson on {0} is confirmed. It is already in your agenda.',pt:'Sua aula em {0} está confirmada. Ela já está na sua agenda.',es:'Tu clase del {0} está confirmada. Ya está en tu agenda.'},
 sOkR:{en:'Your lesson was moved to {0}.',pt:'Sua aula foi movida para {0}.',es:'Tu clase se movió al {0}.'},
 sConf:{en:'Confirmed',pt:'Confirmada',es:'Confirmada'},
 sBodyW:{en:'I asked your teacher to approve your weekly lesson: every {0}. You will see the answer here in the app.',pt:'Pedi ao professor para aprovar sua aula semanal: toda {0}. Você recebe a resposta aqui no app.',es:'Le pedí al profesor aprobar tu clase semanal: cada {0}. Verás la respuesta aquí en la app.'},
 wkB:{en:'Weekly',pt:'Semanal',es:'Semanal'},
 wkReq:{en:'Weekly lesson',pt:'Aula semanal',es:'Clase semanal'},
 wkStop:{en:'Stop repeating',pt:'Parar de repetir',es:'Dejar de repetir'},
 wkQ:{en:'Stop repeating this weekly lesson?',pt:'Parar de repetir esta aula semanal?',es:'¿Dejar de repetir esta clase semanal?'},
 wkN:{en:'Any lesson starting in less than 2 hours remains scheduled. Later ones are removed with no make-up credit. To cancel just one lesson, use Cancel lesson.',pt:'Uma aula que começa em menos de 2 horas continua. As seguintes são removidas, sem aulas a repor. Para cancelar só uma aula, use Cancelar aula.',es:'Una clase que empieza en menos de 2 horas continúa. Las siguientes se eliminan, sin clases por reponer. Para cancelar solo una clase, usa Cancelar clase.'},
 wkYes:{en:'YES, STOP REPEATING',pt:'SIM, PARAR DE REPETIR',es:'SÍ, DEJAR DE REPETIR'},
 bNoSlots:{en:'No free times right now. Please message your teacher.',pt:'Nenhum horário livre agora. Fale com o professor.',es:'No hay horarios libres ahora. Habla con tu profesor.'},
 bBack:{en:'Back',pt:'Voltar',es:'Volver'},
 sTitle:{en:'Request sent!',pt:'Pedido enviado!',es:'¡Pedido enviado!'},
 sBodyR:{en:'I asked your teacher to move your lesson to {0}. You will see the answer here in the app.',pt:'Pedi ao professor para mover sua aula para {0}. Você recebe a resposta aqui no app.',es:'Le pedí al profesor mover tu clase a {0}. Verás la respuesta aquí en la app.'},
 sBodyN:{en:'I asked your teacher for a lesson on {0}. You will see the answer here in the app.',pt:'Pedi ao professor uma aula em {0}. Você recebe a resposta aqui no app.',es:'Le pedí al profesor una clase el {0}. Verás la respuesta aquí en la app.'},
 clT:{en:'Take it to my calendar',pt:'Levar para a minha agenda',es:'Llevar a mi calendario'},clSug:{en:'Suggested',pt:'Sugerido',es:'Sugerido'},clAll:{en:'Always add all my lessons',pt:'Sempre colocar todas as aulas',es:'Añadir siempre todas mis clases'},clAllS:{en:'New, moved and cancelled lessons update by themselves',pt:'Aulas novas, remarcadas e canceladas atualizam sozinhas',es:'Las clases nuevas, cambiadas y canceladas se actualizan solas'},clPend:{en:'Pick your calendar: once approved, this lesson and the next ones show up there by themselves.',pt:'Escolha seu calendário: quando for aprovada, esta aula e as próximas aparecem lá sozinhas.',es:'Elige tu calendario: cuando se apruebe, esta clase y las siguientes aparecerán allí solas.'},clOn:{en:'Your lessons already show in your calendar.',pt:'Suas aulas já aparecem na sua agenda.',es:'Tus clases ya aparecen en tu calendario.'},clOpen:{en:'Opening {0}…',pt:'Abrindo o {0}…',es:'Abriendo {0}…'},clDone:{en:'Confirm it in {0} and you are all set.',pt:'Confirme no {0} e pronto.',es:'Confírmalo en {0} y listo.'},
 sHold:{en:'Meanwhile the new time is held for you. With no answer in 24 h it becomes free again.',pt:'Enquanto isso, o horário novo fica reservado para você. Se não houver resposta em 24 h, ele volta a ficar livre.',es:'Mientras tanto el horario nuevo queda reservado. Sin respuesta en 24 h vuelve a quedar libre.'},
 sSit:{en:'Status',pt:'Situação',es:'Situación'},
 pend:{en:'Waiting for answer',pt:'Aguardando resposta',es:'Esperando respuesta'},
 sBackL:{en:'BACK TO LESSONS',pt:'VOLTAR ÀS AULAS',es:'VOLVER A LAS CLASES'},
 sWith:{en:'Withdraw request',pt:'Cancelar pedido',es:'Retirar pedido'},
 cx:{en:'Cancel lesson',pt:'Cancelar aula',es:'Cancelar clase'},
 cxQ:{en:'Cancel the lesson on {0}?',pt:'Cancelar a aula de {0}?',es:'¿Cancelar la clase del {0}?'},
 cxN:{en:'The time becomes free again and you earn 1 make-up lesson credit.',pt:'O horário volta a ficar livre e você ganha 1 aula a repor.',es:'El horario vuelve a quedar libre y ganas 1 clase por reponer.'},
 cxYes:{en:'YES, CANCEL LESSON',pt:'SIM, CANCELAR AULA',es:'SÍ, CANCELAR CLASE'},
 cxLT:{en:'Sorry you can\u2019t make it to class',pt:'Que pena que você não pode participar da aula',es:'Qué pena que no puedas participar en la clase'},
 cxLB:{en:'No worries, things happen. How about using that time to review the last lesson and listen to the audio? That way you arrive ready for your next class.',pt:'Tudo bem, imprevistos acontecem. Que tal aproveitar o horário para rever a última lição e ouvir o Listening? Assim você chega bem na próxima aula.',es:'No pasa nada, los imprevistos ocurren. ¿Y si aprovechas el rato para repasar la última lección y escuchar el Listening? Así llegas bien a la próxima clase.'},
 cxLN:{en:'Cancelling now counts this lesson as taken and does not generate a make-up credit.',pt:'Cancelando agora, esta aula conta como dada e não gera reposição.',es:'Si cancelas ahora, esta clase cuenta como dada y no genera reposición.'},
 cxKeep:{en:'Keep the lesson',pt:'Manter a aula',es:'Mantener la clase'},
 cxAny:{en:'Cancel anyway',pt:'Cancelar mesmo assim',es:'Cancelar de todos modos'},
 mkBook:{en:'Book a make-up',pt:'Marcar reposição',es:'Reservar una reposición'},
 mkCnt:{en:'{0} to make up',pt:'{0} aula(s) a repor',es:'{0} por reponer'},
 mkReq:{en:'Make-up',pt:'Reposição',es:'Reposición'},
 rcT:{en:'Break make-up',pt:'Reposição do recesso',es:'Reposición del receso'},
 rcS:{en:'{0} lessons · book them before or after the break',pt:'{0} aulas · escolha antes ou depois da pausa',es:'{0} clases · elige antes o después de la pausa'},
 rcS1:{en:'{0} lesson · book it before or after the break',pt:'{0} aula · escolha antes ou depois da pausa',es:'{0} clase · elige antes o después de la pausa'},
 rcP:{en:'{0} lessons · book them by 10/02',pt:'{0} aulas · marque até 10/02',es:'{0} clases · resérvalas hasta el 10/02'},
 rcP1:{en:'{0} lesson · book it by 10/02',pt:'{0} aula · marque até 10/02',es:'{0} clase · resérvala hasta el 10/02'},
 rcG1:{en:'{0} lesson · group booking: one books for everyone',pt:'{0} aula · em turma: um marca e vale para todos',es:'{0} clase · en grupo: uno reserva y vale para todos'},
 rcG:{en:'{0} lessons · group booking: one books for everyone',pt:'{0} aulas · em turma: um marca e vale para todos',es:'{0} clases · en grupo: uno reserva y vale para todos'},
 rcCo:{en:'Agree on this lesson with {0} and find the best time for the make-up.',pt:'Combine com {0} essa aula e veja qual é o melhor horário para reposição.',es:'Ponte de acuerdo con {0} para esta clase y busca el mejor horario para la recuperación.'},
 rcQ:{en:'Book this make-up?',pt:'Marcar esta reposição?',es:'¿Reservar esta recuperación?'},
 rcV:{en:'It counts for you and {0}.',pt:'Vale para você e para {0}.',es:'Vale para ti y para {0}.'},
 rcY:{en:'Book',pt:'Marcar',es:'Reservar'},
 rcN:{en:'Back',pt:'Voltar',es:'Volver'},
 rcB:{en:'Before',pt:'Antes',es:'Antes'},rcO:{en:'Break',pt:'Recesso',es:'Receso'},rcA:{en:'After',pt:'Depois',es:'Después'},
 rcU:{en:'until 17/12',pt:'até 17/12',es:'hasta 17/12'},rcR:{en:'18/12 to 10/01',pt:'18/12 a 10/01',es:'18/12 al 10/01'},rcL:{en:'11/01 to 10/02',pt:'11/01 a 10/02',es:'11/01 al 10/02'},
 rcC:{en:'{0} of {1} booked',pt:'{0} de {1} marcadas',es:'{0} de {1} reservadas'},
 eDay:{en:'You already have a lesson on this day. Only one lesson per day: please choose another day.',pt:'Você já tem aula nesse dia. É só uma aula por dia: escolha outro dia.',es:'Ya tienes clase ese día. Solo una clase por día: elige otro día.'},
 eWkF:{en:'You already have all lessons for this week. Extra lessons are only available as make-ups.',pt:'Você já tem todas as aulas desta semana. Aulas extras só como reposição.',es:'Ya tienes todas las clases de esta semana. Las clases extra solo como reposición.'},
 eAfter:{en:'This break make-up is valid until 10/02. Please choose a date up to that day.',pt:'Esta reposição do recesso vale até 10/02. Escolha uma data até esse dia.',es:'Esta reposición del receso vale hasta el 10/02. Elige una fecha hasta ese día.'},
 eCred:{en:'You have no make-up lessons available.',pt:'Você não tem aulas a repor.',es:'No tienes clases por reponer.'},
 newReq:{en:'New lesson',pt:'Aula nova',es:'Clase nueva'},
 dis:{en:'Dismiss',pt:'Dispensar',es:'Descartar'},
 okMsg:{en:'Your request for {0} was approved.',pt:'Seu pedido para {0} foi aprovado.',es:'Tu pedido para {0} fue aprobado.'},
 noMsg:{en:'Your request for {0} was declined. Pick another time or message your teacher.',pt:'Seu pedido para {0} foi recusado. Escolha outro horário ou fale com o professor.',es:'Tu pedido para {0} fue rechazado. Elige otro horario o habla con tu profesor.'},
 eTaken:{en:'That time was just taken. Pick another one.',pt:'Esse horário acabou de ser ocupado. Escolha outro.',es:'Ese horario acaba de ocuparse. Elige otro.'},
 eLate:{en:'Less than 2 hours are left, so this lesson can no longer be rescheduled.',pt:'Faltam menos de 2 horas, então esta aula não pode mais ser remarcada.',es:'Faltan menos de 2 horas, así que esta clase ya no se puede reprogramar.'},
 ePend:{en:'This lesson already has a pending request.',pt:'Esta aula já tem um pedido aguardando resposta.',es:'Esta clase ya tiene un pedido pendiente.'},
 eMax:{en:'You have reached the limit of booked classes. Take or cancel one first.',pt:'Você atingiu o limite de aulas marcadas. Faça ou cancele uma antes de marcar outra.',es:'Has alcanzado el límite de clases reservadas. Toma o cancela una antes de reservar otra.'},
 eMany:{en:'You already have 3 pending requests. Wait for an answer first.',pt:'Você já tem 3 pedidos aguardando resposta. Espere uma resposta antes.',es:'Ya tienes 3 pedidos pendientes. Espera una respuesta antes.'},
 eGroup:{en:'Group lessons are changed by your teacher only.',pt:'Aulas em turma só o professor altera.',es:'Las clases en grupo solo las cambia el profesor.'},
 gT:{en:'Groups',pt:'Turmas',es:'Grupos'},
 gH:{en:'Use the group name as it appears in the event title (e.g. BTS). All members then see the lesson.',pt:'Use o nome da turma como aparece no título do evento (ex.: BTS). Todos os membros passam a ver a aula.',es:'Usa el nombre del grupo como aparece en el título del evento (ej.: BTS). Todos los miembros verán la clase.'},
 gNew:{en:'New group',pt:'Nova turma',es:'Nuevo grupo'},gNm:{en:'Group name',pt:'Nome da turma (como no título)',es:'Nombre del grupo'},
 gSave:{en:'Save',pt:'Salvar',es:'Guardar'},gCan:{en:'Cancel',pt:'Cancelar',es:'Cancelar'},gEdit:{en:'Edit',pt:'Editar',es:'Editar'},
 gDel:{en:'Delete',pt:'Excluir',es:'Eliminar'},gSure:{en:'Sure? Tap again',pt:'Certeza? Toque de novo',es:'¿Seguro? Toca otra vez'},
 gNone:{en:'No groups yet.',pt:'Nenhuma turma ainda.',es:'Aún no hay grupos.'},gNoM:{en:'no members',pt:'sem alunos',es:'sin alumnos'},
 gErr:{en:'Enter a name and pick at least one student.',pt:'Informe o nome e marque ao menos um aluno.',es:'Escribe un nombre y marca al menos un alumno.'},
 busy:{en:'Working…',pt:'Aguarde…',es:'Espera…'},
 nk:{en:'NEXT LESSON',pt:'PRÓXIMA AULA',es:'PRÓXIMA CLASE'},
 st1:{en:'Date & time',pt:'Dia e hor\u00e1rio',es:'D\u00eda y horario'},
 st2:{en:'Review',pt:'Revis\u00e3o',es:'Revisi\u00f3n'},
 pM:{en:'Morning',pt:'Manh\u00e3',es:'Ma\u00f1ana'},
 pA:{en:'Afternoon',pt:'Tarde',es:'Tarde'},
 pE:{en:'Evening',pt:'Noite',es:'Noche'},
 chT:{en:'Change date or time',pt:'Alterar dia ou hor\u00e1rio',es:'Cambiar d\u00eda u horario'},
 avN:{en:'{0} free',pt:'{0} livres',es:'{0} libres'},
 jnBan:{en:'The green dot marks days with a lesson of a classmate at your level. Those times come first.',pt:'O ponto verde marca os dias com aula de um colega do seu nível. Esses horários aparecem primeiro.',es:'El punto verde marca los días con clase de un compañero de tu nivel. Esos horarios aparecen primero.'},
 jnSec:{en:'With a classmate at your level',pt:'Com colega do seu nível',es:'Con un compañero de tu nivel'},
 jnR:{en:'Make-up',pt:'Reposição',es:'Recuperación'},
 jnWith:{en:'In the lesson of',pt:'Na aula de',es:'En la clase de'},
 jnLvl:{en:'Level',pt:'Nível',es:'Nivel'},
 jnStg:{en:'Stage',pt:'Stage',es:'Etapa'},
 jnDif:{en:'{0} paragraphs apart',pt:'{0} parágrafos de diferença',es:'{0} párrafos de diferencia'},
 jnDif1:{en:'same paragraph',pt:'mesmo parágrafo',es:'mismo párrafo'},
 jnN:{en:'O pedido vai para o professor. Quando ele aprovar, a aula aparece na sua agenda e usa 1 aula a repor.',pt:'O pedido vai para o professor. Quando ele aprovar, a aula aparece na sua agenda e usa 1 aula a repor.',es:'La solicitud va al profesor. Cuando la apruebe, la clase aparecerá en tu agenda y usará 1 clase por recuperar.'},
 jnAsk:{en:'Ask to join this lesson',pt:'Pedir para entrar nesta aula',es:'Pedir entrar en esta clase'},
 jnReq:{en:'Make-up in a classmate\'s lesson · waiting for the teacher',pt:'Reposição na aula de colega · aguardando o professor',es:'Recuperación en la clase de un compañero · esperando al profesor'},
 jnBody:{en:'You asked to join the lesson of {0}. The teacher will confirm.',pt:'Você pediu para entrar na aula de {0}. O professor vai confirmar.',es:'Pediste entrar en la clase de {0}. El profesor lo confirmará.'},
 eFull:{en:'That lesson is already full. Pick another time.',pt:'Essa aula já está cheia. Escolha outro horário.',es:'Esa clase ya está llena. Elige otro horario.'},
 tzL:{en:'Time zone',pt:'Fuso hor\u00e1rio',es:'Zona horaria'},
 fail:{en:'Something went wrong. Try again.',pt:'Algo deu errado. Tente de novo.',es:'Algo salió mal. Inténtalo de nuevo.'}
};
function T(k,a){var s=(S[k]||{})[lang()]||(S[k]||{}).en||k;if(a!==undefined)s=s.replace('{0}',a);return s;}
function loc(){return {en:'en-GB',pt:'pt-BR',es:'es'}[lang()]||'en-GB';}
function fmt(iso){try{return new Intl.DateTimeFormat(loc(),{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(iso));}catch(e){return iso;}}
function fmtT(iso){try{return new Intl.DateTimeFormat(loc(),{hour:'2-digit',minute:'2-digit'}).format(new Date(iso));}catch(e){return '';}}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n;}
var CSS='.ag{margin:14px 0;font:inherit}.ag h2{font-size:1.05rem;margin:0 0 4px}.ag-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:3px solid #c9a23a;padding-bottom:8px;margin:0 0 8px}.ag .ag-hd h2{margin:0;font:700 1.35rem Georgia,serif}.ag-up{background:#0b1733;color:#f0c36a;border-radius:99px;padding:3px 12px;font:800 .75rem system-ui;white-space:nowrap}.ag-empty{background:#fbf3dc;border:1px solid #e3cf94;border-radius:16px;padding:20px;text-align:center;color:#0b1733;margin:0 0 12px;display:flex;flex-direction:column;align-items:center;gap:6px}.ag-empty svg{color:#c9a23a}.ag .ag-s{font-size:.82rem;opacity:.75;margin:0 0 10px}'+
'.ag-ban{background:#10224a;color:#fff;border-radius:14px;padding:14px;margin:0 0 10px;border-bottom:4px solid #c9a23a;display:flex;flex-direction:column;gap:8px}'+
'.ag-ban b{font-size:1.05rem}.ag-ban span{font-size:.9rem;opacity:.9}'+
'.ag a.ag-btn,.ag .ag-btn{color:#1b1400!important}.ag .ag-btn.alt{color:inherit!important}.ag-btn{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:44px;line-height:1.1;padding:0 18px;border:0;border-radius:12px;background:#c9a23a;color:#1b1400;font:inherit;font-weight:700;letter-spacing:.5px;text-decoration:none;text-align:center;cursor:pointer;border-bottom:3px solid #8a6a14}'+
'.ag-btn.alt{background:transparent;color:inherit;border:2px solid #c9a23a;line-height:40px}.ag-btn:disabled{opacity:.6}'+
'.ag-row{display:flex;align-items:center;gap:12px;padding:14px;margin:0 0 8px;border-radius:14px;background:var(--card,rgba(127,127,127,.1));border:1px solid var(--line,rgba(127,127,127,.25));border-left:5px solid #c9a23a}.ag-date{width:52px;text-align:center;display:flex;flex-direction:column;flex:none}.ag-wd{font-size:.7rem;letter-spacing:1px;text-transform:uppercase;font-weight:700;opacity:.75}.ag-dn{font:700 1.6rem Georgia,serif;line-height:1.1}.ag h2{letter-spacing:2px;text-transform:uppercase;font-size:.8rem;opacity:.85}.ag-soon{padding:10px 12px;border-radius:10px;background:rgba(201,162,58,.18)}'+
'.ag-row b{display:block}.ag-row small{opacity:.75}.ag-acts{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}'+
'.ag-in{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(127,127,127,.5);background:rgba(127,127,127,.12);color:inherit;font:inherit;margin:0 0 6px}.ag-ck{display:block;padding:8px 0;font-size:.95rem}.ag-g{margin-top:18px}.ag-row .ag-btn{min-height:44px;padding:0 14px}'+
'.ag-row{flex-wrap:wrap}.ag-racts{display:flex;gap:8px;flex-wrap:wrap;flex:1 1 100%}.ag-racts:empty{display:none}.ag-dim{opacity:.8}.ag-pill{display:inline-block;padding:6px 10px;border-radius:999px;background:rgba(201,162,58,.22);font-size:.78rem;font-weight:700;text-align:center}'+
'.ag-ov{position:fixed;inset:0;z-index:2147483000;overflow-y:auto;background:var(--bg,#0f1115);color:var(--ink,#f3f4f6);font:inherit;padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(24px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}'+
'.ag-ovt{display:flex;align-items:center;gap:12px;margin:0 0 14px}.ag-ovt h1,.ag-ovb h1{margin:0;font:700 1.5rem Georgia,serif}.ag-back{width:44px;height:44px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.4));background:var(--card,transparent);color:inherit;font-size:1.6rem;line-height:1;cursor:pointer}'+
'.ag-ovb{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px}.ag-ovb h2{margin:8px 0 0;font:700 .78rem system-ui,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:var(--mut,inherit);opacity:.9}.ag-ovb .ag-s{font-size:.8rem;line-height:1.4;color:var(--mut,inherit)}.ag-sp{flex:1}.ag-ov{display:flex;flex-direction:column}.ag-ovb{flex:1;width:100%;box-sizing:border-box}.ag-center{align-items:center;text-align:center;padding-top:40px;gap:16px}.ag-center h1{font-size:1.75rem}.ag-center .ag-lead{color:var(--mut,inherit)}.ag-center .ag-lead b{color:var(--ink,inherit)}.ag-center .ag-alt2{background:transparent;border:0;color:#b4532f!important;min-height:48px;line-height:1.1;box-shadow:none}[data-theme="light"] .ag-center .ag-go{background:#10224a;color:#fff!important;border-bottom-color:#050c1f;letter-spacing:1.5px}.ag-lead{margin:0;font-size:1rem;line-height:1.45}'+
'.ag-info{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;background:var(--card,rgba(127,127,127,.1));border:1px solid var(--line,rgba(127,127,127,.25));display:flex;flex-direction:column;gap:2px;text-align:left}.ag-lbl{font-size:.7rem;letter-spacing:2px;text-transform:uppercase;font-weight:700;opacity:.75}'+
'.ag-sum{gap:10px}.ag-sr{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:.9rem}'+
'.ag-check{width:92px;height:92px;border-radius:50%;background:rgba(88,204,2,.2);color:#3f9a00;font-size:3rem;display:flex;align-items:center;justify-content:center;border-bottom:4px solid rgba(88,204,2,.5)}'+
'.ag-ov{padding-top:0!important}.ag-fbar{position:sticky;top:10px;z-index:5;display:flex;align-items:center;justify-content:space-between;margin:10px 0 16px;padding:6px 10px;border-radius:999px;background:rgba(11,23,51,.95);border:1px solid #27407a;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ag-fbar .ag-back{width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff}.ag-fsp{width:44px}.ag-flogo{display:flex;align-items:center;gap:8px}.ag-flogo img{height:34px}.ag-flogo span{display:flex;flex-direction:column;line-height:1}.ag-flogo b{font:700 18px/1 BLSerif,Georgia,serif;color:#fff}.ag-flogo i{font:500 9.5px/1 BLSans,Arial,sans-serif;font-style:normal;letter-spacing:.12em;margin-top:4px;color:#ec4654}'+
'.ag-ovt h1{text-transform:uppercase;letter-spacing:.03em}.ag-dh{display:flex;align-items:center;gap:8px}.ag-dl{flex:1}.ag-sq{width:44px;height:44px;border-radius:999px;border:1px solid var(--line,#27407a);background:var(--card,#10224a);color:var(--ink,inherit);font-size:1.4rem;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.ag-sq:first-of-type{color:#c9a13b}.ag-sq.on{background:#c9a13b;color:#1a1405;border-color:#c9a13b}.ag-sq:disabled{opacity:.4}'+
'.ag-cols{display:flex;gap:10px;align-items:flex-start}.ag-col{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}.ag-dcard{border:1px solid var(--line,#27407a);background:var(--card,#10224a);border-radius:20px;text-align:center;padding:10px 0;line-height:1.35}.ag-dcard small{display:block;font-size:.8rem;opacity:.85}.ag-dcard b{display:block;font:700 1.5rem BLSerif,Georgia,serif;color:#c9a13b}.ag-hrs{display:flex;flex-direction:column;gap:10px;max-height:300px;overflow-y:auto}.ag-hrs .ag-chip{width:100%;padding:0}'+
'.ag-dur{font-size:.9rem!important}.ag-sh{position:absolute;inset:0;z-index:10;background:rgba(0,0,0,.6);display:flex;align-items:flex-end}.ag-shb{width:100%;box-sizing:border-box;background:var(--card,#10224a);color:var(--ink,inherit);border-radius:24px 24px 0 0;border-top:2px solid #c9a13b;padding:18px 16px 24px;max-width:560px;margin:0 auto}.ag-shh{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--line,#27407a);font:700 1.25rem BLSerif,Georgia,serif}.ag-shx{background:none;border:0;color:inherit;font-size:1.2rem;cursor:pointer;opacity:.7}.ag-shn{display:flex;justify-content:space-between;align-items:center;margin:12px 4px 6px}.ag-sht{font:700 1.05rem BLSerif,Georgia,serif;color:#e4c06a}.ag-shv{background:none;border:0;color:#e4c06a;font-size:1.5rem;cursor:pointer}.ag-shv:disabled{opacity:.3}'+
'.ag-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px 0;text-align:center}.ag-gw{font-size:.8rem;opacity:.7;padding:4px 0}.ag-gd{border:0;background:none;color:inherit;font:inherit;padding:9px 0;margin:1px;border-radius:12px}.ag-gd.off{opacity:.3}.ag-gd.has{border:1px solid #c9a13b;cursor:pointer}.ag-gd.has:hover{background:rgba(201,161,59,.3)}.ag-shnote{text-align:center}'+
'.ag-day{display:flex;flex-direction:column;gap:8px}.ag-chips{display:flex;gap:8px;flex-wrap:wrap}.ag-grp{flex:1 1 100%;display:flex;flex-direction:column;gap:8px}.ag-grp:empty{display:none}.ag-grp .ag-chip{width:auto;padding:0 12px}.ag-fix{position:fixed!important;z-index:1200!important}.ag-fix .ag-shh{justify-content:flex-start}.ag-chip{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.4));background:var(--card,transparent);color:inherit;font:inherit;font-weight:600;cursor:pointer}.ag-chip.on{border:2px solid #c9a23a;background:rgba(201,162,58,.25);font-weight:700}'+
'.ag-tap{width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer}.ag-chev{font-size:1.6rem;opacity:.6}.ag-two{flex-wrap:nowrap}.ag-two .ag-btn{flex:1;min-height:46px}.ag-rej{color:#b4532f!important;border-color:var(--line,#c9a23a)!important}.ag-ln{font-size:.9rem}.ag-go{width:100%;min-height:54px;font-size:.95rem}.ag-m{min-height:1.2em}.ag-ok{background:#58cc02;border-bottom-color:#3f9a00}.ag-row .ag-m{min-height:0;margin:0}';
var CSS2='.ag-tl{display:flex;gap:6px;flex:1 1 100%}.ag-tl div{flex:1;min-width:0;border-radius:12px;padding:10px 4px;text-align:center;display:flex;flex-direction:column;gap:3px;font-size:.8rem;border:2px solid var(--line,rgba(127,127,127,.35))}.ag-tl .on{border-color:#c9a23a}.ag-tl .past{opacity:.45}.ag-tl .off{background:repeating-linear-gradient(45deg,rgba(127,127,127,.22) 0 6px,transparent 6px 12px)}.ag-dots{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex:1 1 100%}.ag-dots s{width:14px;height:14px;box-sizing:border-box;border-radius:50%;border:2px solid #c9a23a}.ag-dots s.on{background:#c9a23a}.ag-mn{display:flex;align-items:center;justify-content:space-between;gap:8px}.ag-mn b{font:700 1.05rem Georgia,serif}.ag-gd.has{background:rgba(201,162,58,.16);color:#f0c36a;font-weight:700}.ag-gd.on{background:#c9a23a;color:#1b1400!important;border-color:#c9a23a}.ag-gd.td{box-shadow:inset 0 0 0 2px rgba(201,162,58,.6)}.ag-hg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.ag-hg .ag-chip{padding:0;width:100%}.ag-rep{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid var(--line,rgba(127,127,127,.3));background:var(--card,rgba(127,127,127,.1));border-radius:16px;padding:12px 14px;cursor:pointer;text-align:left;color:inherit;font:inherit;width:100%}.ag-rep[disabled]{opacity:.5;cursor:default}.ag-rep b{display:block}.ag-rep small{display:block;opacity:.75;font-size:.8rem;margin-top:2px}.ag-tg{width:48px;height:28px;border-radius:99px;background:#27407a;position:relative;flex:none;transition:background .2s}.ag-tg:after{content:\'\';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .2s,background .2s}.ag-tg.on{background:#c9a23a}.ag-tg.on:after{left:23px;background:#0b1733}.ag-wn{display:flex;gap:8px;align-items:flex-start;background:#fbf3dc;color:#0b1733;border:1px solid #e3cf94;border-radius:12px;padding:9px 11px;font-size:.8rem;line-height:1.35}.ag-wn svg{flex:none;color:#8f6f16;margin-top:1px}.ag-wb{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:99px;background:rgba(201,162,58,.22);color:#f0c36a;font:700 .68rem system-ui;letter-spacing:.04em;vertical-align:middle}.ag-ds{font:700 1rem Georgia,serif;margin:2px 0 0}@media (prefers-reduced-motion:reduce){.ag-tg,.ag-tg:after{transition:none}}';
var CSS3=".ag-ovb.ag-wide{max-width:740px}.ag-steps{display:flex;gap:8px;align-items:center}.ag-step{flex:1;display:flex;align-items:center;gap:8px;padding:8px 11px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.28));background:var(--card,rgba(127,127,127,.08));color:var(--mut,inherit);font-size:.8rem;font-weight:700;cursor:default;text-align:left}.ag-step.ok{cursor:pointer}.ag-step.on{color:#f5d36c;border-color:rgba(245,211,108,.5);background:rgba(245,211,108,.12)}[data-theme=\"light\"] .ag-step.on{color:#8a6510;border-color:#c9a23a;background:rgba(201,162,58,.14)}.ag-stn{width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:.75rem;background:rgba(127,127,127,.2);flex:none}.ag-step.on .ag-stn{background:#c9a23a;color:#1b1400}.ag-split{display:grid;grid-template-columns:1fr;gap:14px;align-items:start}@media(min-width:680px){.ag-split{grid-template-columns:1.05fr 1fr;gap:18px}}.ag-cal{padding:12px;border-radius:16px;background:var(--card,rgba(127,127,127,.08));border:1px solid var(--line,rgba(127,127,127,.25))}.ag-calh{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.ag-calh b{font:700 1.02rem Georgia,serif;color:#f0c36a}[data-theme=\"light\"] .ag-calh b{color:#0b1733}.ag-caln{display:flex;gap:6px}.ag-caln button{width:34px;height:34px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.3));background:transparent;color:inherit;font-size:1.1rem;cursor:pointer;display:grid;place-items:center}.ag-caln button:disabled{opacity:.3;cursor:default}.ag-cal .ag-gd{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:40px;padding:4px 0;border-radius:10px}.ag-dots3{display:flex;gap:2px;height:4px;align-items:center}.ag-dots3 i{width:3.5px;height:3.5px;border-radius:50%;background:#c9a23a;display:block}.ag-gd.on .ag-dots3 i{background:#1b1400}.ag-dhead{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:4px}.ag-dhead h2{margin:0;font:700 1.05rem Georgia,serif;text-transform:none;letter-spacing:0;color:var(--ink,inherit);opacity:1}.ag-dhead span{font-size:.78rem;color:var(--mut,inherit)}.ag-per{margin-top:10px}.ag-perl{font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--mut,inherit);margin:0 0 7px}.ag-hg3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ag-hg3 .ag-chip{width:100%;padding:0;min-height:44px;border-radius:12px}.ag-rvcard{padding:16px;border-radius:18px;background:var(--card,rgba(127,127,127,.09));border:1.5px solid rgba(201,162,58,.48);display:flex;flex-direction:column;gap:11px}.ag-rvr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:9px;border-bottom:1px solid var(--line,rgba(127,127,127,.2));font-size:.9rem}.ag-rvr:last-child{border-bottom:0;padding-bottom:0}.ag-rvr span{color:var(--mut,inherit)}.ag-rvr b{text-align:right}.ag-rvr .ag-hl{color:#f0c36a}[data-theme=\"light\"] .ag-rvr .ag-hl{color:#8a6510}.ag-chbtn{background:none;border:0;color:var(--mut,inherit);font:inherit;font-size:.86rem;font-weight:600;padding:10px;cursor:pointer;text-align:center;text-decoration:underline}.ag-skel{display:flex;flex-direction:column;gap:12px}.ag-skb{height:44px;border-radius:14px;background:linear-gradient(90deg,rgba(127,127,127,.12) 25%,rgba(127,127,127,.22) 50%,rgba(127,127,127,.12) 75%);background-size:200% 100%;animation:agSk 1.2s ease-in-out infinite}.ag-skb.tall{height:230px}@keyframes agSk{0%{background-position:200% 0}100%{background-position:-200% 0}}";
var CSS4=
'.ag-hd{border-bottom:0!important;padding-bottom:0!important;margin:0 0 10px!important;flex-wrap:wrap}'+
'.ag-hd-l{display:flex;align-items:center;gap:8px;min-width:0}'+
'.ag-hd-r{display:flex;align-items:center;gap:6px;margin-left:auto}'+
'.ag-up{background:rgba(201,162,58,.16)!important;color:#e4c06a!important;border:1px solid rgba(201,162,58,.4);padding:5px 9px!important;font-size:.72rem!important}'+
'[data-theme="light"] .ag-up{color:#8a6510!important}'+
'.ag-tzb{border:1px solid var(--line,rgba(255,255,255,.16));background:var(--card,rgba(255,255,255,.06));color:var(--mut,inherit);font:600 .72rem/1 system-ui;padding:7px 9px;border-radius:999px;cursor:pointer}'+
'.ag-bk-top{border:0!important;border-bottom:0!important;box-shadow:0 4px 14px rgba(201,162,58,.3)!important;background:#c9a23a!important;color:#171204!important;font:700 .78rem/1 system-ui;padding:9px 13px!important;min-height:34px!important;border-radius:999px!important;cursor:pointer}'+
'.ag-empty{background:var(--card,rgba(255,255,255,.06))!important;border:1.5px dashed rgba(201,162,58,.45)!important;border-radius:22px!important;color:var(--ink,inherit)!important;padding:24px 18px!important}'+
'.ag-row.ag-next{padding:20px 20px 18px!important;min-height:0!important;border:1px solid rgba(245,211,108,.3)!important}'+
'.ag-row.ag-next .ag-k{position:static!important;display:inline-flex;align-items:center;gap:6px;margin-bottom:8px;letter-spacing:.12em;text-transform:uppercase}'+
'.ag-row.ag-next>div:not(.ag-racts){padding-top:0!important;max-width:100%!important}'+
'.ag-row.ag-next .ag-racts{flex-wrap:nowrap!important;align-items:center;margin-top:14px;gap:10px}'+
'.ag-row.ag-next .ag-primary{flex:1;min-height:44px;border:0!important;border-bottom:0!important;box-shadow:0 6px 18px rgba(0,0,0,.22)!important;border-radius:999px!important;background:#c9a23a!important;color:#171204!important;font-weight:700}'+
'.ag-row.ag-next .ag-primary.ag-live-cta{background:#34c759!important;color:#05220e!important}'+
'.ag-more-btn{width:44px!important;min-width:44px;height:44px;min-height:44px!important;padding:0!important;border-radius:999px!important;border:1.5px solid rgba(255,255,255,.35)!important;background:rgba(255,255,255,.1)!important;color:#fff!important;box-shadow:none!important;font-size:1.1rem;letter-spacing:1px;display:grid;place-items:center;cursor:pointer;flex:none}'+
'.ag-row:not(.ag-next){border-left:1px solid var(--line,rgba(127,127,127,.25))!important;border-radius:18px!important;padding:12px 14px!important;flex-wrap:nowrap!important}.ag-row.ag-rc{flex-wrap:wrap!important}'+
'.ag-row:not(.ag-next) .ag-tmore{width:38px;height:38px;border-radius:12px;border:1px solid var(--line,rgba(127,127,127,.3));background:transparent;color:var(--mut,inherit);cursor:pointer;display:grid;place-items:center;flex:none;font-size:1rem}'+
'.ag-live-dot{width:8px;height:8px;border-radius:50%;background:#46e074;display:inline-block;box-shadow:0 0 0 3px rgba(70,224,116,.28)}'+
'.ag-bs-bg{position:fixed;inset:0;z-index:2147483200;background:rgba(4,9,20,.64);display:flex;align-items:flex-end;justify-content:center;animation:agFadeIn .18s ease}'+
'@keyframes agFadeIn{from{opacity:0}to{opacity:1}}'+
'.ag-bs{width:100%;max-width:520px;background:var(--card,#101f42);color:var(--ink,#fff);border-radius:24px 24px 0 0;border-top:1px solid rgba(245,211,108,.4);padding:12px 16px max(22px,env(safe-area-inset-bottom,22px));display:flex;flex-direction:column;gap:8px;animation:agSlideUp .24s cubic-bezier(.22,1,.36,1)}'+
'@keyframes agSlideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}'+
'.ag-bs-hdl{width:40px;height:4px;border-radius:99px;background:var(--line,rgba(255,255,255,.2));margin:0 auto 6px}'+
'.ag-bs-t{margin:0;font:700 1.05rem Georgia,serif}.ag-bs-s{margin:0 0 6px;font-size:.82rem;color:var(--mut,inherit);opacity:.85}'+
'.ag-bs-it{width:100%;border:1px solid var(--line,rgba(255,255,255,.14));background:var(--surface,rgba(255,255,255,.06));color:var(--ink,inherit);border-radius:14px;padding:13px 14px;font:600 .92rem/1.1 system-ui;text-align:left;cursor:pointer;display:flex;align-items:center;gap:10px}'+
'.ag-bs-it.ag-danger{color:#f06565!important;border-color:rgba(240,101,101,.32)}'+
'.ag-ov{animation:agSlideUp .28s cubic-bezier(.22,1,.36,1)}'+
'.ag-fbar-min{display:flex;align-items:center;gap:10px;max-width:740px;margin:12px auto 14px;width:100%}'+
'.ag-fbar-min .ag-back{width:42px;height:42px;border-radius:999px;border:1px solid var(--line,rgba(127,127,127,.3));background:var(--card,rgba(127,127,127,.08));color:var(--ink,inherit);flex:none}'+
'.ag-fbar-min h1{margin:0;font:700 1.28rem/1.15 Georgia,serif;text-transform:none!important;letter-spacing:0!important}'+
'.ag-fbar-min small{display:block;font-size:.78rem;color:var(--mut,inherit);margin-top:2px}'+
'.ag-strip-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}'+
'.ag-strip-hd b{font:700 .98rem Georgia,serif}'+
'.ag-cal-tog{border:1px solid rgba(201,162,58,.42);background:rgba(201,162,58,.14);color:#e4c06a;font:700 .75rem/1 system-ui;padding:7px 11px;border-radius:999px;cursor:pointer}'+
'[data-theme="light"] .ag-cal-tog{color:#8a6510}'+
'.ag-dstrip{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}'+
'.ag-dstrip::-webkit-scrollbar{display:none}'+
'.ag-dpill{flex:none;width:64px;padding:10px 6px;border-radius:16px;border:1px solid var(--line,rgba(127,127,127,.28));background:var(--card,rgba(127,127,127,.08));color:var(--ink,inherit);display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}'+
'.ag-dpill small{font-size:.66rem;text-transform:uppercase;color:var(--mut,inherit);font-weight:700}'+
'.ag-dpill b{font:700 1.18rem/1.1 Georgia,serif}'+
'.ag-dpill.on{background:#c9a23a;border-color:#c9a23a;color:#171204!important}'+
'.ag-dpill.on small{color:#171204!important;opacity:.8}.ag-dpill.on .ag-dots3 i{background:#171204}'+
'.ag-wn{background:rgba(201,162,58,.14)!important;color:var(--ink,inherit)!important;border:1px solid rgba(201,162,58,.38)!important;border-radius:14px!important}'+
'.ag-wn svg{color:#e4c06a!important}[data-theme="light"] .ag-wn svg{color:#8a6510!important}'+
'.ag-go{border-bottom:0!important;border-radius:999px!important;box-shadow:0 8px 20px rgba(201,162,58,.28)!important}';
/* v3.3.0: animação C ("brilho dourado"): o mês surge suave e um brilho passa pelos dias livres (só ao abrir e ao trocar de mês); os horários aparecem com um pequeno salto a cada dia escolhido. Celular fraco: só fade. Animações desligadas: nada. */
var CSS6='@keyframes agCFade{from{opacity:0}to{opacity:1}}@keyframes agCShine{0%{background-position:-140% 0}100%{background-position:240% 0}}@keyframes agCPop{0%{opacity:0;transform:scale(.7)}70%{opacity:1;transform:scale(1.06)}100%{opacity:1;transform:scale(1)}}'+
'.ag-calin .ag-gd{animation:agCFade .35s ease both;animation-delay:calc(var(--r,0)*30ms)}'+
'.ag-calin .ag-gd.has{background-image:linear-gradient(110deg,transparent 30%,rgba(255,230,150,.55) 50%,transparent 70%);background-size:250% 100%;background-repeat:no-repeat;animation:agCFade .35s ease both,agCShine .9s ease both;animation-delay:calc(var(--r,0)*30ms),calc(var(--c,0)*60ms + 300ms)}'+
'.ag-tin .ag-chip{animation:agCPop .45s cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--i,0)*50ms + 120ms)}.ag-tin .ag-perl{animation:agCFade .3s ease both}'+
'html.gx-lite .ag-calin .ag-gd,html.gx-lite .ag-tin .ag-chip,html.gx-lite .ag-tin .ag-perl{animation:agCFade .2s ease both!important;background-image:none!important;transform:none!important}'+
'html.fx-off .ag-calin *,html.fx-off .ag-tin *{animation:none!important}@media(prefers-reduced-motion:reduce){.ag-calin .ag-gd,.ag-tin .ag-chip,.ag-tin .ag-perl{animation:none!important}}';
/* v3.3.0: confirmação C ("voa para a agenda"): a ficha encolhe e voa para o canto; o sinal de feito (ícone de linha) aparece com dois anéis dourados e faíscas. Celular fraco: só fade. */
var CSS7='@keyframes agKFly{0%{transform:none;opacity:1}100%{transform:translate(110px,-300px) scale(.12) rotate(8deg);opacity:0}}@keyframes agKUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes agKPop{0%{opacity:0;transform:scale(.7)}70%{opacity:1;transform:scale(1.06)}100%{opacity:1;transform:scale(1)}}@keyframes agKRing{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.9);opacity:0}}@keyframes agKSpark{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.3);opacity:0}}'+
'.ag-fly{animation:agKFly .55s cubic-bezier(.55,0,.75,.4) both;pointer-events:none}'+
'.ag-check{position:relative}.ag-check>svg{width:48px;height:48px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'+
'.ag-sent .ag-check{animation:agKPop .5s cubic-bezier(.34,1.56,.64,1) both}.ag-sent .ag-check:before,.ag-sent .ag-check:after{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid #c9a23a;animation:agKRing .9s ease-out .25s both;pointer-events:none}.ag-sent .ag-check:after{animation-delay:.45s}'+
'.ag-spk{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:#f0c36a;animation:agKSpark .7s ease-out .3s both;pointer-events:none}'+
'.ag-sent>*:not(.ag-check):not(.ag-sp){animation:agKUp .4s ease both;animation-delay:calc(var(--i,0)*80ms + .45s)}'+
'html.gx-lite .ag-fly{animation:none;opacity:0}html.gx-lite .ag-sent *{animation:agCFade .2s ease both!important;transform:none!important}html.gx-lite .ag-spk,html.gx-lite .ag-sent .ag-check:before,html.gx-lite .ag-sent .ag-check:after{display:none}'+
'html.fx-off .ag-sent *,html.fx-off .ag-sent .ag-check:before,html.fx-off .ag-sent .ag-check:after{animation:none!important}html.fx-off .ag-spk,html.fx-off .ag-sent .ag-check:before,html.fx-off .ag-sent .ag-check:after{display:none}@media(prefers-reduced-motion:reduce){.ag-sent *,.ag-fly{animation:none!important}.ag-spk,.ag-sent .ag-check:before,.ag-sent .ag-check:after{display:none}}';
function agMotion(){var R=document.documentElement;try{return !R.classList.contains('fx-off')&&!R.classList.contains('gx-lite')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
/* v3.3.0: reposição na aula de um colega do mesmo nível (ponto verde no dia, horários do colega primeiro) */
var CSS5='.ag-dpill,.ag-cal .ag-gd{position:relative}.ag-dpill.mt:after,.ag-cal .ag-gd.mt:after{content:"";position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:#2e9d58;box-shadow:0 0 0 2px var(--bg,#0f1115)}.ag-cal .ag-gd.mt:after{top:3px;right:3px;width:7px;height:7px}html:not([data-theme="light"]) .ag-dpill.mt:after,html:not([data-theme="light"]) .ag-cal .ag-gd.mt:after{background:#7fd29a}.ag-chip.mt{border:1.5px solid #c9a23a!important;display:flex!important;flex-direction:column;gap:2px;align-items:center;justify-content:center;min-height:54px!important;line-height:1.1}.ag-chip.mt small{display:flex;gap:3px;align-items:center;font-size:.64rem;font-weight:700;color:#2e7d4a;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}html:not([data-theme="light"]) .ag-chip.mt small{color:#7fd29a}.ag-chip.mt.on small{color:inherit}.ag-chip.mt svg{flex:none;width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.ag-wn.mt svg{color:#2e7d4a}html:not([data-theme="light"]) .ag-wn.mt svg{color:#2e7d4a}';
var AGBASE=(function(){try{var c=document.currentScript;return c&&c.src?c.src.replace(/[^\/]*$/,'').replace(/js\/$/,''):'';}catch(e){return '';}})();
var FEED='https://isrvmwebubjcvzxkorpf.supabase.co/functions/v1/cal-feed?t=';
var CLN={google:'Google',apple:'Apple',outlook:'Outlook'},CLF0={google:{en:'Google Calendar',pt:'Google Agenda',es:'Google Calendar'},apple:{en:'Calendar',pt:'Calendário',es:'Calendario'},outlook:{en:'Outlook',pt:'Outlook',es:'Outlook'}};
function CLFn(k){var l=lang();return CLF0[k][l]||CLF0[k].en;}
function clGuess(){var k='';try{k=localStorage.getItem('bl-cal')||'';}catch(e){}if(CLN[k])return k;var u=navigator.userAgent||'',p=navigator.platform||'';
  if(/iPhone|iPad|iPod/.test(u)||(/Mac/.test(p)&&navigator.maxTouchPoints>1)||/Macintosh/.test(u))return 'apple';if(/Android/.test(u))return 'google';if(/Windows/.test(u))return 'outlook';return 'google';}
function clOpen(u,blank){if(blank){var w=window.open(u,'_blank','noopener');if(w)return;}location.href=u;}
function olLink(x){return 'https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject='+encodeURIComponent(x.title||'Britland Academy')+'&startdt='+encodeURIComponent(x.start_at)+'&enddt='+encodeURIComponent(x.end_at)+'&body='+encodeURIComponent('Britland Academy');}
function icsSave(x){var bl=new Blob([icsOf(x)],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download='aula.ics';document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u);},4000);}
function subUrl(k,t){var h=FEED+t,w=h.replace(/^https:/,'webcal:');
  if(k==='google')return 'https://calendar.google.com/calendar/r?cid='+encodeURIComponent(w);
  if(k==='outlook')return 'https://outlook.live.com/calendar/0/addfromweb?url='+encodeURIComponent(h)+'&name='+encodeURIComponent('Britland Academy');return w;}
var CSS8='.ag-cl{width:100%;text-align:left;border:1px solid var(--line,rgba(127,127,127,.3));border-radius:16px;padding:12px;background:var(--card,rgba(127,127,127,.1));box-sizing:border-box}.ag-cl h3{margin:0 0 12px;font:700 .98rem Georgia,serif}.ag-cl3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ag-cl3 button{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px 8px;border-radius:12px;border:1.5px solid var(--line,rgba(127,127,127,.35));background:var(--surface,transparent);color:inherit;font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;min-height:70px}.ag-cl3 button img{width:34px;height:34px;object-fit:contain;display:block}.ag-cl3 button.rec{border-color:#c9a23a}.ag-cl3 button:active{transform:scale(.96)}.ag-cl3 .tag{position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#c9a23a;color:#1b1400;font-size:.58rem;padding:1px 7px;border-radius:99px;white-space:nowrap}.ag-clt{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;padding:10px 0 0;border:0;border-top:1px solid var(--line,rgba(127,127,127,.3));font:inherit;font-size:.86rem;cursor:pointer;width:100%;background:none;color:inherit;text-align:left}.ag-clt small{display:block;opacity:.7;font-size:.78rem;margin-top:2px}.ag-cl .ag-s{margin:10px 0 0}.ag-clok{display:flex;gap:8px;align-items:center;justify-content:center}.ag-clok svg{width:18px;height:18px;flex:none;color:#7fd29a;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ag-sent .ag-cl3 button{animation:agCPop .5s cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--i,0)*80ms + .7s + var(--k,0)*120ms)}@keyframes agClTag{0%,100%{background-position:120% 0}60%{background-position:-20% 0}}.ag-sent .ag-cl3 .tag{background:linear-gradient(100deg,#c9a23a 30%,#fff1c2 50%,#c9a23a 70%) #c9a23a;background-size:250% 100%;animation:agClTag 1.1s ease both;animation-delay:calc(var(--i,0)*80ms + 1.2s)}@media (prefers-reduced-motion:reduce){.ag-sent .ag-cl3 button,.ag-sent .ag-cl3 .tag{animation:none!important}}html.gx-lite .ag-sent .ag-cl3 .tag,html.fx-off .ag-sent .ag-cl3 .tag{background:#c9a23a!important}';
function css(){if(document.getElementById('ag-css'))return;var s=document.createElement('style');s.id='ag-css';s.textContent=CSS+CSS2+CSS3+CSS4+CSS5+CSS6+CSS7+CSS8;document.head.appendChild(s);}

/* ---------- student card ---------- */
function dayKey(iso){try{return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));}catch(e){return iso.slice(0,10);}}
function fmtDay(iso){try{var t=new Intl.DateTimeFormat(loc(),{weekday:'long',day:'2-digit',month:'2-digit'}).format(new Date(iso)).replace('-feira','');return t.charAt(0).toUpperCase()+t.slice(1);}catch(e){return iso;}}
function fmtS(iso){try{var w=new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(new Date(iso)).replace('.','');w=w.charAt(0).toUpperCase()+w.slice(1);return w+', '+new Intl.DateTimeFormat(loc(),{day:'2-digit',month:'2-digit'}).format(new Date(iso))+' · '+fmtT(iso);}catch(e){return iso;}}
function fmtFull(iso){return fmtDay(iso)+' · '+fmtT(iso);}
function tzName(){var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}return z.replace(/_/g,' ');}
function errText(c){return {slot_taken:T('eTaken'),too_late:T('eLate'),already_pending:T('ePend'),too_many:T('eMany'),max_booked:T('eMax'),group:T('eGroup'),no_credit:T('eCred'),weekly_limit:T('eWkL'),week_full:T('eWkF'),day_full:T('eDay'),after_limit:T('eAfter'),full:T('eFull'),gone:T('eTaken')}[c]||T('fail');}
function icsT(iso){return new Date(iso).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');}
function icsE(t){return String(t||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');}
function icsOf(x){var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Britland Academy//Aulas//PT','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+String(x.id).replace(/[^A-Za-z0-9:_-]/g,'')+'@britlandacademy','DTSTAMP:'+icsT(new Date().toISOString()),'DTSTART:'+icsT(x.start_at),'DTEND:'+icsT(x.end_at),'SUMMARY:'+icsE(x.title||'Britland Academy'),'DESCRIPTION:'+icsE('Britland Academy'+(x.meet_url?'\n'+x.meet_url:'')),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsE(x.title||'Aula'),'TRIGGER:-PT15M','END:VALARM'];
  if(x.meet_url)L.splice(L.indexOf('BEGIN:VALARM'),0,'LOCATION:'+icsE(x.meet_url),'URL:'+x.meet_url);L.push('END:VEVENT','END:VCALENDAR');return L.join('\r\n')+'\r\n';}
function gcalLink(x){return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(x.title||'Britland Academy')+'&dates='+icsT(x.start_at)+'/'+icsT(x.end_at)+'&details='+encodeURIComponent('Britland Academy'+(x.meet_url?'\n'+x.meet_url:''))+(x.meet_url?'&location='+encodeURIComponent(x.meet_url):'');}
function mount(box,ctx){
  if(!box||!window.Gate||!Gate.sb||!ctx||!ctx.user)return;
  css();box.setAttribute('data-noi18n','1');var tm=null,sb=Gate.sb,uid=ctx.user.id,HOUR=3600000,H2=7200000,ov=null,CRN=0,RC=null,SER=[],SG=null,showAll=false,lastRows=[],lastReqs=[];
  window.Agenda.reschedule=function(x){book('reschedule',x);};
  function lessons(){return sb.from('lessons').select('id,title,start_at,end_at,meet_url,is_group').eq('user_id',uid).gte('end_at',new Date().toISOString()).order('start_at').limit(6).then(function(r){return ((r&&r.data)||[]).map(function(x){x.meet_url=x.meet_url||'https://us06web.zoom.us/j/2447679341?pwd=U0xuSmU0ek15MGlEd0phWHdoMllUUT09';if(/zoom\.us\/j\/2447679341(?!\?pwd)/.test(x.meet_url))x.meet_url='https://us06web.zoom.us/j/2447679341?pwd=U0xuSmU0ek15MGlEd0phWHdoMllUUT09';return x;});},function(){return [];});}
  function requests(){var since=new Date(Date.now()-3*86400000).toISOString();return sb.from('lesson_requests').select('id,kind,lesson_id,new_start,status,created_at').eq('user_id',uid).neq('kind','cancel').gte('created_at',since).order('created_at',{ascending:false}).limit(10).then(function(r){return (r&&r.data)||[];},function(){return [];});}
  function credits(){try{return Promise.resolve(sb.from('class_credits').select('id,title,note,made_up_at,use_until').eq('user_id',uid)).then(function(r){
    var all=(r&&r.data)||[],today=dayKey(new Date().toISOString());
    CRN=all.filter(function(c){return !c.made_up_at&&(!c.use_until||c.use_until>=today);}).length;
    var rc=all.filter(function(c){return c.note==='recesso'&&c.use_until>=today;});
    RC=rc.length?{g:/^Turma: /.test(rc[0].title||''),n:rc.length,done:rc.filter(function(c){return !!c.made_up_at;}).length,free:rc.filter(function(c){return !c.made_up_at;}).length}:null;
  },function(){});}catch(e){return Promise.resolve();}}
  function recessCard(){
    var before=dayKey(new Date().toISOString())<='2026-12-17',c=el('div','ag-row ag-rc'),d=el('div');d.style.flex='1 1 100%';d.appendChild(el('b','',T('rcT')));d.appendChild(el('small','',T((RC.g?'rcG':before?'rcS':'rcP')+(RC.n===1?'1':''),RC.n)));c.appendChild(d);
    var tl=el('div','ag-tl');
    [['rcB','rcU',before?'on':'past'],['rcO','rcR','off'],['rcA','rcL','on']].forEach(function(p){var x=el('div',p[2]);x.appendChild(el('b','',T(p[0])));x.appendChild(el('span','',T(p[1])));tl.appendChild(x);});
    c.appendChild(tl);
    var ds=el('div','ag-dots');for(var i=0;i<RC.n;i++)ds.appendChild(el('s',i<RC.done?'on':''));ds.appendChild(el('small','',T('rcC',RC.done).replace('{1}',RC.n)));c.appendChild(ds);
    if(RC.g&&RC.free>0)group(c);
    return c;
  }
  /* turma: combine com o colega + horários livres mais próximos do horário habitual */
  var ESAPP=/\/espanol\//.test(location.pathname);
  function TW(k,a){return T(k,a);}
  function names(l){var c=lang()==='es'?' y ':(lang()==='en'?' and ':' e ');return l.length<2?l[0]:l.slice(0,-1).join(', ')+c+l[l.length-1];}
  function brMin(iso){var p=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso)).split(':');return +p[0]*60+ +p[1];}
  function nearest(slots,past){
    var n={},usual=null;past.forEach(function(x){var m=brMin(x.start_at);n[m]=(n[m]||0)+1;if(usual===null||n[m]>n[usual])usual=m;});
    var days={},order=[];slots.forEach(function(iso){var k=dayKey(iso),d=usual===null?0:Math.abs(brMin(iso)-usual);if(!days[k]){order.push(k);days[k]={iso:iso,d:d};}else if(d<days[k].d)days[k]={iso:iso,d:d};});
    var all=order.map(function(k){return days[k];}),out=all.filter(function(x){return x.d===0;}).slice(0,3);
    all.filter(function(x){return x.d>0;}).sort(function(a,b){return a.d-b.d;}).slice(0,3-out.length).forEach(function(x){out.push(x);});
    return out.map(function(x){return x.iso;}).sort(function(a,b){return new Date(a)-new Date(b);});
  }
  function suggest(){
    if(SG&&Date.now()-SG.t<60000)return SG.p;
    var p=Promise.all([
      sb.rpc('turma_partners'),
      sb.functions.invoke('gcal-book',{body:{action:'slots',kind:'makeup'}}),
      sb.from('lessons').select('start_at').eq('user_id',uid).eq('is_group',true).order('start_at',{ascending:false}).limit(30)
    ]).then(function(r){
      var who=((r[0]&&r[0].data)||[]).map(function(x){return typeof x==='string'?x:x.turma_partners;}).sort();
      var slots=hourly((r[1]&&r[1].data&&r[1].data.slots)||[],true);
      return who.length?{who:names(who),list:nearest(slots,(r[2]&&r[2].data)||[])}:null;
    },function(){SG=null;return null;});
    SG={t:Date.now(),p:p};return p;
  }
  function chipText(iso){var d=new Date(iso),w=new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(d).replace('.','');
    return w.charAt(0).toUpperCase()+w.slice(1)+' '+new Intl.DateTimeFormat(loc(),{day:'2-digit',month:'2-digit'}).format(d)+' · '+fmtT(iso);}
  function group(card){
    var box2=el('div','ag-grp');card.appendChild(box2);
    suggest().then(function(g){
      if(!g)return;
      var wn=el('div','ag-wn');wn.innerHTML=WNI;wn.appendChild(el('span','',TW('rcCo',g.who)));box2.appendChild(wn);
      var cs=el('div','ag-chips');g.list.forEach(function(iso){var b=el('button','ag-chip',chipText(iso));b.type='button';b.onclick=function(){askGroup(iso,g.who);};cs.appendChild(b);});
      box2.appendChild(cs);
    });
  }
  function askGroup(iso,who){
    var sh=el('div','ag-sh ag-fix'),bx=el('div','ag-shb');sh.setAttribute('role','dialog');sh.setAttribute('aria-label',TW('rcQ'));
    bx.appendChild(el('div','ag-shh',TW('rcQ')));
    bx.appendChild(el('p','ag-lead',fmtFull(iso)+' – '+fmtT(new Date(new Date(iso).getTime()+50*60000).toISOString())));
    bx.appendChild(el('p','ag-s',TW('rcV',who).replace('..','.')));
    var msg=el('p','ag-s ag-m','');msg.setAttribute('role','status');bx.appendChild(msg);
    var acts=el('div','ag-acts ag-two'),no=el('button','ag-btn alt',TW('rcN')),yes=el('button','ag-btn',TW('rcY'));no.type=yes.type='button';
    function off(){if(sh.parentNode)sh.parentNode.removeChild(sh);}
    no.onclick=off;sh.onclick=function(e){if(e.target===sh)off();};
    yes.onclick=function(){
      yes.disabled=no.disabled=true;msg.textContent=T('busy');
      sb.functions.invoke('gcal-book',{body:{action:'request',kind:'makeup',start:iso}}).then(function(q){
        var d=q&&q.data;SG=null;
        if(d&&d.ok){off();sent('makeup',null,iso,d.id,!!d.auto,false);}
        else{msg.textContent=errText(d&&d.error);no.disabled=false;no.onclick=function(){off();reload();};}
      },function(){msg.textContent=T('fail');yes.disabled=no.disabled=false;});
    };
    acts.appendChild(no);acts.appendChild(yes);bx.appendChild(acts);sh.appendChild(bx);document.body.appendChild(sh);
  }
  function series(){try{return Promise.resolve(sb.from('lesson_series').select('id,gcal_event_id,weekday').eq('user_id',uid).eq('status','active')).then(function(r){SER=(r&&r.data)||[];},function(){});}catch(e){return Promise.resolve();}}
  function serOf(x){var b=String(x.id).split(':')[0].replace(/_\d{8}T\d{6}Z$/,'');return SER.filter(function(q){return q.gcal_event_id===b;})[0]||null;}
  function reload(){return Promise.all([lessons(),requests(),credits(),series()]).then(function(v){draw(v[0],v[1]);});}
  function isPend(q){return q.status==='pending'&&Date.now()-new Date(q.created_at)<24*HOUR;}
  function actionSheet(x,sr,q,now){
    var bg=el('div','ag-bs-bg'),sh=el('div','ag-bs');
    sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');
    sh.appendChild(el('div','ag-bs-hdl'));
    sh.appendChild(el('h3','ag-bs-t',fmtFull(x.start_at)));
    sh.appendChild(el('p','ag-bs-s',fmtT(x.start_at)+' – '+fmtT(x.end_at)+(x.title?' · '+x.title:'')));
    function closeBs(){if(bg&&bg.parentNode)bg.parentNode.removeChild(bg);}
    bg.addEventListener('click',function(e){if(e.target===bg)closeBs();});
    function addIt(txt,cls,fn){var b=el('button','ag-bs-it'+(cls?' '+cls:''),txt);b.type='button';b.onclick=function(){closeBs();fn();};sh.appendChild(b);}
    addIt('📅 '+T('cal'),'',function(){calAsk(x);});
    if(!q&&!x.is_group&&new Date(x.start_at)-now>0){
      if(new Date(x.start_at)-now>H2)addIt('🔄 '+T('rs'),'',function(){book('reschedule',x);});
      if(sr)addIt('⏸ '+T('wkStop'),'',function(){stopAsk(sr);});
      addIt('✕ '+T('cx'),'ag-danger',function(){cancelAsk(x);});
    }
    bg.appendChild(sh);document.body.appendChild(bg);
  }
  function draw(rows,reqs){
    clearTimeout(tm);box.textContent='';rows=rows||[];reqs=reqs||[];lastRows=rows;lastReqs=reqs;
    var pend=reqs.filter(isPend),now=Date.now(),f=rows[0],z=tzName();
    box.hidden=false;var w=el('div','ag');
    var hh=el('div','ag-hd'),hl=el('div','ag-hd-l'),hr=el('div','ag-hd-r');
    hl.appendChild(el('h2','',T('title')));
    if(rows.length)hl.appendChild(el('span','ag-up',T('upc',rows.length)));
    if(z){var tzb=el('button','ag-tzb','🌐 '+z.split('/').pop());tzb.type='button';tzb.title=T('tz')+' ('+z+')';hr.appendChild(tzb);}
    var nbTop=el('button','ag-bk-top','+ '+(CRN>0?T('mkBook'):T('bNew').split(' ')[0]));nbTop.type='button';nbTop.onclick=function(){book(CRN>0?'makeup':'new',null);};hr.appendChild(nbTop);
    hh.appendChild(hl);hh.appendChild(hr);w.appendChild(hh);

    var dis={};try{dis=JSON.parse(localStorage.getItem('bl-ag-dis')||'{}')||{};}catch(e){}
    reqs.filter(function(q){return (q.status==='approved'&&now-new Date(q.created_at)<24*HOUR||q.status==='rejected')&&!dis[q.id];}).slice(0,2).forEach(function(q){
      var m=el('p','ag-s ag-soon',T(q.status==='approved'?'okMsg':'noMsg',fmtFull(q.new_start)));m.setAttribute('role','status');m.style.cssText+=';display:flex;gap:10px;align-items:flex-start';
      var x=el('button','','×');x.type='button';x.setAttribute('aria-label',T('dis'));x.style.cssText='margin-left:auto;flex:none;min-width:44px;min-height:44px;border:0;background:transparent;color:inherit;font-size:1.3rem;line-height:1;cursor:pointer';
      x.onclick=function(){dis[q.id]=1;try{localStorage.setItem('bl-ag-dis',JSON.stringify(dis));}catch(e){}m.remove();};m.appendChild(x);w.appendChild(m);});

    if(!rows.length){
      var em=el('div','ag-empty');
      em.innerHTML='<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
      em.appendChild(el('b','',T('none')));
      var eb=el('button','ag-bk-top',T(CRN>0?'mkBook':'bNew'));eb.type='button';eb.style.marginTop='8px';eb.onclick=function(){book(CRN>0?'makeup':'new',null);};em.appendChild(eb);
      w.appendChild(em);
    }

    var moreWrap=rows.length>1?el('div','ag-more'):null;
    if(moreWrap)moreWrap.hidden=!showAll;
    rows.forEach(function(x){
      var isFirst=x===rows[0],r=el('div','ag-row'+(isFirst?' ag-next':'')),dt=new Date(x.start_at),sr=serOf(x),q=pend.filter(function(p){return p.lesson_id===x.id;})[0];
      if(isFirst){
        var ms=dt-now,min=Math.ceil(ms/60000),live=ms<=0&&new Date(x.end_at)>now,imm=live||(min>0&&min<=60);
        if(window.Home2)r.insertAdjacentHTML('afterbegin',Home2.art('cal'));
        var k=el('span','ag-k');
        if(imm){k.appendChild(el('span','ag-live-dot'));k.appendChild(document.createTextNode(live?T('now'):T('soon',min)));}
        else k.textContent=T('nk');
        r.appendChild(k);
        var d=el('div');d.style.flex='1';d.style.minWidth='0';
        var bt=el('b','',fmtS(x.start_at));if(sr)bt.appendChild(el('span','ag-wb',T('wkB')));d.appendChild(bt);
        d.appendChild(el('small','',(x.title?x.title+' · ':'')+fmtT(x.start_at)+' – '+fmtT(x.end_at)));
        r.appendChild(d);
        var acts=el('div','ag-racts');
        if(imm&&x.meet_url){
          var ja=el('a','ag-btn ag-primary ag-live-cta',T('join'));ja.href=x.meet_url;ja.target='_blank';ja.rel='noopener';
          ja.addEventListener('click',function(){try{Promise.resolve(sb.rpc('mark_join',{p_lesson_id:x.id})).then(function(){},function(){});}catch(e){}});
          acts.appendChild(ja);
        }else{
          var kb=el('button','ag-btn ag-primary',T('cal'));kb.type='button';kb.onclick=function(){calAsk(x);};acts.appendChild(kb);
        }
        if(q)acts.appendChild(el('span','ag-pill',T('pend')));
        var mb=el('button','ag-more-btn','•••');mb.type='button';mb.setAttribute('aria-label','More options');mb.onclick=function(){actionSheet(x,sr,q,now);};acts.appendChild(mb);
        r.appendChild(acts);w.appendChild(r);
      }else{
        var db=el('div','ag-date'),wd='';try{wd=new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(dt).replace('.','');}catch(e){}
        db.appendChild(el('span','ag-wd',wd));db.appendChild(el('span','ag-dn',String(dt.getDate())));r.appendChild(db);
        var d2=el('div');d2.style.flex='1';d2.style.minWidth='0';
        var bt2=el('b','',fmtS(x.start_at));if(sr)bt2.appendChild(el('span','ag-wb',T('wkB')));d2.appendChild(bt2);
        if(x.title)d2.appendChild(el('small','',x.title));r.appendChild(d2);
        if(q)r.appendChild(el('span','ag-pill',T('pend')));
        var mb2=el('button','ag-tmore','•••');mb2.type='button';mb2.setAttribute('aria-label','More options');mb2.onclick=function(){actionSheet(x,sr,q,now);};r.appendChild(mb2);
        (moreWrap||w).appendChild(r);
      }
    });
    if(moreWrap){
      var moreBtn=el('button','ag-btn alt',showAll?T('less'):T('more',rows.length-1));
      moreBtn.type='button';moreBtn.style.cssText='width:100%;margin-bottom:8px;border-radius:16px';
      moreBtn.setAttribute('aria-expanded',String(showAll));
      moreBtn.onclick=function(){showAll=!showAll;moreWrap.hidden=!showAll;moreBtn.setAttribute('aria-expanded',String(showAll));moreBtn.textContent=showAll?T('less'):T('more',rows.length-1);};
      w.appendChild(moreBtn);w.appendChild(moreWrap);
    }
    pend.filter(function(q){return q.kind==='new'||q.kind==='makeup'||q.kind==='weekly'||q.kind==='join';}).forEach(function(q){
      var r=el('div','ag-row'),d=el('div');d.style.flex='1';d.appendChild(el('b','',fmtFull(q.new_start)));d.appendChild(el('small','',T(q.kind==='join'?'jnReq':q.kind==='makeup'?'mkReq':q.kind==='weekly'?'wkReq':'newReq')));r.appendChild(d);
      r.appendChild(el('span','ag-pill',T('pend')));w.appendChild(r);});
    if(RC)w.appendChild(recessCard());
    var other=CRN-(RC?RC.free:0);
    if(other>0){var cs=el('div','ag-row');var cd=el('div');cd.style.flex='1';cd.appendChild(el('b','',T('mkCnt',other)));cs.appendChild(cd);w.appendChild(cs);}
    box.appendChild(w);
    try{window.dispatchEvent(new CustomEvent('bl:agenda-ready'));}catch(e){}
    tm=setTimeout(function(){draw(rows,reqs);},30000);
  }
  /* ---- full-screen sheet (clean minimal theme-aware header) ---- */
  function sheet(title,body,nohead){
    if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
    ov=el('div','ag-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-label',title);ov.setAttribute('data-noi18n','1');
    var bar=el('div','ag-fbar-min'),bk=el('button','ag-back','‹');bk.type='button';bk.setAttribute('aria-label',T('bBack'));bk.onclick=close;
    bar.appendChild(bk);
    if(!nohead){var tw=el('div','');tw.appendChild(el('h1','',title));var z=tzName();if(z)tw.appendChild(el('small','',z));bar.appendChild(tw);}
    ov.appendChild(bar);ov.appendChild(body);document.body.appendChild(ov);document.body.style.overflow='hidden';
  }
  function close(){if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);ov=null;document.body.style.overflow='';reload();}
  function info(lbl,val){var c=el('div','ag-info');c.appendChild(el('span','ag-lbl',lbl));c.appendChild(el('b','',val));return c;}

  var CALSVG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r=".9" fill="currentColor"/><circle cx="12" cy="14.5" r=".9" fill="currentColor"/><circle cx="15.5" cy="14.5" r=".9" fill="currentColor"/></svg>';
  function hourly(slots,far){var n=new Date(),lim=far?Infinity:new Date(n.getFullYear(),n.getMonth()+2,1).getTime(),out=[];
    slots.forEach(function(iso){var t=new Date(iso);if(t.getMinutes()!==0||t.getTime()>=lim)return;out.push(iso);});
    return out;}
  function wdShort(d){try{return new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(d).replace('.','').toUpperCase();}catch(e){return '';}}
  function monShort(d){try{return new Intl.DateTimeFormat(loc(),{month:'short'}).format(d).replace('.','').toUpperCase();}catch(e){return '';}}
  var LASTJ=null,PPLI='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4a3 3 0 010 6"/><path d="M18 14c1.8.8 3 2.6 3 6"/></svg>';
  var WNI='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
      RPI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#c9a13b" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>';
  function wdLong(iso){try{return new Intl.DateTimeFormat(loc(),{weekday:'long'}).format(new Date(iso));}catch(e){return '';}}
  function book(kind,lesson){
    var titleTxt=kind!=='reschedule'?T(kind==='makeup'?'mkBook':'bNew'):T('rsT');
    var body=el('div','ag-ovb ag-wide');
    var sk=el('div','ag-skel');sk.appendChild(el('div','ag-skb'));sk.appendChild(el('div','ag-skb tall'));sk.appendChild(el('div','ag-skb'));body.appendChild(sk);
    sheet(titleTxt,body);
    sb.functions.invoke('gcal-book',{body:{action:'slots',kind:kind,lesson_id:lesson?lesson.id:undefined}}).then(function(r){
      var slots=(r&&r.data&&r.data.slots)||[],join=(kind==='makeup'&&r&&r.data&&r.data.join)||[];body.textContent='';
      /* the student told Leo he prefers no classmate; and the test account (Paulinho) is never offered to real students */
      if(Gate.profile&&Gate.profile.makeup_peer===false)join=[];join=join.filter(function(j){return !/:9cd19032-a521-477d-91e0-9199836ac7a3$/.test(String(j.lesson_id||''));});
      if(!slots.length&&!join.length){if(kind==='reschedule')body.appendChild(info(T('bCur'),fmtFull(lesson.start_at)+' \u2013 '+fmtT(lesson.end_at)));body.appendChild(el('p','ag-s',T('bNoSlots')));return;}
      slots=hourly(slots,kind==='makeup');
      if(!slots.length&&!join.length){if(kind==='reschedule')body.appendChild(info(T('bCur'),fmtFull(lesson.start_at)+' \u2013 '+fmtT(lesson.end_at)));body.appendChild(el('p','ag-s',T('bNoSlots')));return;}
      var days={},order=[];slots.forEach(function(iso){var k=dayKey(iso);if(!days[k]){days[k]=[];order.push(k);}days[k].push(iso);});
      /* reposição na aula de um colega do mesmo nível: esses dias entram mesmo sem horário livre */
      var jdays={};join.forEach(function(j){var k=dayKey(j.start);(jdays[k]=jdays[k]||[]).push(j);if(!days[k]){days[k]=[];order.push(k);}});order.sort();
      function first(k){return days[k][0]||(jdays[k]&&jdays[k][0].start);}
      var selJ=null;
      var dur=(r.data.dur||50);LASTDUR=dur;var wkOk=kind==='new'&&(r.data.weekly_used||0)<(r.data.weekly_limit||1),wkLim=r.data.weekly_limit||1;
      var todayK=dayKey(new Date().toISOString()),ms=[];
      order.forEach(function(k){var m=k.slice(0,7);if(ms.indexOf(m)<0)ms.push(m);});
      var mIdx=0,selDay=jdays[order[0]]?order[0]:(order.filter(function(k){return !!jdays[k];})[0]||order[0]),sel=null,rep=false,step=1,calOpen=true,calAnim=true; /* v3.3.0: sempre o mês inteiro (fica melhor no celular) */mIdx=Math.max(0,ms.indexOf(selDay.slice(0,7)));

      function setBack(){
        var bk=ov&&ov.querySelector('.ag-back');
        if(bk)bk.onclick=function(){if(step===2){step=1;selJ=null;renderStep();if(ov)ov.scrollTop=0;}else close();};
      }
      function stepperEl(){
        var st=el('div','ag-steps');
        var s1=el('button','ag-step'+(step===1?' on':' ok'));s1.type='button';
        s1.appendChild(el('span','ag-stn','1'));s1.appendChild(el('span','',T('st1')));
        if(step===2)s1.onclick=function(){step=1;selJ=null;renderStep();if(ov)ov.scrollTop=0;};
        var s2=el('div','ag-step'+(step===2?' on':''));
        s2.appendChild(el('span','ag-stn','2'));s2.appendChild(el('span','',T('st2')));
        st.appendChild(s1);st.appendChild(s2);return st;
      }
      function renderStep(){
        body.textContent='';setBack();body.appendChild(stepperEl());
        if(step===1){
          if(kind==='reschedule')body.appendChild(info(T('bCur'),fmtFull(lesson.start_at)+' \u2013 '+fmtT(lesson.end_at)));
          if(join.length){var jw=el('div','ag-wn mt');jw.innerHTML=PPLI;jw.appendChild(el('span','',T('jnBan')));body.appendChild(jw);}
          var split=el('div','ag-split');
          var cal=el('div','ag-cal'+(calAnim?' ag-calin':'')),m=ms[mIdx],Y=+m.slice(0,4),M=+m.slice(5,7)-1;
          var ch=el('div','ag-calh'),mt=el('b','');
          try{mt.textContent=new Intl.DateTimeFormat(loc(),{month:'long',year:'numeric'}).format(new Date(Y,M,1)).replace(/^./,function(c){return c.toUpperCase();});}catch(e){}
          ch.appendChild(mt);
          if(ms.length>1){
            var nav=el('div','ag-caln');
            var bP=el('button','','\u2039');bP.type='button';bP.disabled=mIdx===0;bP.onclick=function(){calAnim=true;mIdx--;var f=order.filter(function(k){return k.slice(0,7)===ms[mIdx];})[0];if(f)selDay=f;renderStep();};
            var bN=el('button','','\u203a');bN.type='button';bN.disabled=mIdx>=ms.length-1;bN.onclick=function(){calAnim=true;mIdx++;var f=order.filter(function(k){return k.slice(0,7)===ms[mIdx];})[0];if(f)selDay=f;renderStep();};
            nav.appendChild(bP);nav.appendChild(bN);ch.appendChild(nav);
          }
          cal.appendChild(ch);
          var grid=el('div','ag-grid');cal.appendChild(grid);
          for(var w=0;w<7;w++){grid.appendChild(el('span','ag-gw',new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(new Date(2024,0,7+w)).replace('.','')));}
          var f0=new Date(Y,M,1),nd=new Date(Y,M+1,0).getDate();for(var i0=0;i0<f0.getDay();i0++)grid.appendChild(el('span','ag-gd off',''));calAnim=false;
          for(var d=1;d<=nd;d++){(function(d){
            var k=Y+'-'+('0'+(M+1)).slice(-2)+'-'+('0'+d).slice(-2),has=!!days[k];
            var c=el('button','ag-gd'+(has?' has':' off')+(k===todayK?' td':'')+(k===selDay?' on':'')+(jdays[k]?' mt':''));c.type='button';c.disabled=!has;var ps0=f0.getDay()+d-1;c.style.setProperty('--r',Math.floor(ps0/7));c.style.setProperty('--c',ps0%7);
            c.appendChild(el('span','',String(d)));
            if(has){
              var dc=Math.min(3,Math.ceil(days[k].length/2)),ds=el('span','ag-dots3');
              for(var q=0;q<dc;q++)ds.appendChild(el('i',''));c.appendChild(ds);
              c.onclick=function(){selDay=k;renderStep();};
            }
            grid.appendChild(c);
          })(d);}
          var leftWrap=el('div','');
          var shd=el('div','ag-strip-hd');if(calOpen)shd.style.display='none';
          shd.appendChild(el('b','',mt.textContent||''));
          var tog=el('button','ag-cal-tog',calOpen?(loc().indexOf('pt')===0?'Ocultar mês ▴':'Hide month ▴'):(loc().indexOf('pt')===0?'Ver mês inteiro ▾':'Full month ▾'));
          tog.type='button';tog.onclick=function(){calOpen=!calOpen;renderStep();};
          shd.appendChild(tog);leftWrap.appendChild(shd);
          if(calOpen){leftWrap.appendChild(cal);}
          else{
            var strip=el('div','ag-dstrip');
            order.slice(0,21).forEach(function(k){
              var dt0=new Date(first(k)),dp=el('button','ag-dpill'+(k===selDay?' on':'')+(jdays[k]?' mt':''));dp.type='button';
              dp.appendChild(el('small','',wdShort(dt0)));
              dp.appendChild(el('b','',String(dt0.getDate())));
              var dc=Math.min(3,Math.ceil(days[k].length/2)),ds=el('span','ag-dots3');
              for(var q=0;q<dc;q++)ds.appendChild(el('i',''));dp.appendChild(ds);
              dp.onclick=function(){selDay=k;var mk=k.slice(0,7),mi=ms.indexOf(mk);if(mi>=0)mIdx=mi;renderStep();};
              strip.appendChild(dp);
            });
            leftWrap.appendChild(strip);
          }
          split.appendChild(leftWrap);

          var right=el('div','ag-tin'),ti=0;
          var d0=new Date(first(selDay)),dTitle='';
          try{dTitle=new Intl.DateTimeFormat(loc(),{weekday:'long',day:'numeric',month:'long'}).format(d0).replace(/^./,function(c){return c.toUpperCase();});}catch(e){}
          var dh=el('div','ag-dhead');dh.appendChild(el('h2','',dTitle));dh.appendChild(el('span','',T('avN',days[selDay].length)));right.appendChild(dh);
          if(jdays[selDay]){
            var jb=el('div','ag-per');jb.appendChild(el('div','ag-perl',T('jnSec')));var jg=el('div','ag-hg3');
            jdays[selDay].forEach(function(j){
              var b=el('button','ag-chip mt'+(selJ===j?' on':''));b.type='button';b.style.setProperty('--i',ti++);b.appendChild(el('span','',fmtT(j.start)));
              var sm=el('small','');sm.innerHTML=PPLI;sm.appendChild(el('span','',(j.mates||[]).join(', ')));b.appendChild(sm);
              b.setAttribute('aria-label',fmtT(j.start)+' · '+T('jnWith')+' '+(j.mates||[]).join(', '));
              b.onclick=function(){selJ=j;sel=j.start;step=2;renderStep();if(ov)ov.scrollTop=0;};jg.appendChild(b);});
            jb.appendChild(jg);right.appendChild(jb);
          }
          var per=[{lbl:T('pM'),a:[]},{lbl:T('pA'),a:[]},{lbl:T('pE'),a:[]}];
          days[selDay].forEach(function(iso){var h=new Date(iso).getHours();(h<12?per[0]:h<18?per[1]:per[2]).a.push(iso);});
          per.forEach(function(p){
            if(!p.a.length)return;
            var bx=el('div','ag-per');bx.appendChild(el('div','ag-perl',p.lbl));
            var g=el('div','ag-hg3');
            p.a.forEach(function(iso){
              var b=el('button','ag-chip'+(sel===iso?' on':''),fmtT(iso));b.type='button';b.style.setProperty('--i',ti++);
              b.onclick=function(){selJ=null;sel=iso;step=2;renderStep();if(ov)ov.scrollTop=0;};
              g.appendChild(b);
            });
            bx.appendChild(g);right.appendChild(bx);
          });
          split.appendChild(right);
          body.appendChild(split);
          body.appendChild(el('p','ag-s',T('bHint')+(tzName()?' \u00b7 '+tzName():'')));
        }else if(selJ){
          var jEnd=selJ.end||new Date(new Date(sel).getTime()+dur*60000).toISOString();
          var jv=el('div','ag-rvcard');
          function jrow(l,v,hl){var r0=el('div','ag-rvr');r0.appendChild(el('span','',l));r0.appendChild(el('b',hl?'ag-hl':'',v));jv.appendChild(r0);}
          jrow(T('jnR'),fmtFull(sel)+' \u2013 '+fmtT(jEnd),true);
          jrow(T('jnWith'),(selJ.mates||[]).join(', '));
          if(selJ.stage)jrow(T('jnLvl'),T('jnStg')+' '+selJ.stage+' \u00b7 '+(selJ.diff?T('jnDif',selJ.diff):T('jnDif1')));
          jrow(T('bDur').replace(/:$/,''),dur+' min');
          if(tzName())jrow(T('tzL'),tzName());
          body.appendChild(jv);
          var jn=el('div','ag-wn');jn.innerHTML=WNI;jn.appendChild(el('span','',T('jnN')));body.appendChild(jn);
          var jgo=el('button','ag-btn ag-go',T('jnAsk'));jgo.type='button';
          var jmsg=el('p','ag-s ag-m','');jmsg.setAttribute('role','status');
          body.appendChild(jmsg);body.appendChild(jgo);
          var jch=el('button','ag-chbtn',T('chT'));jch.type='button';jch.onclick=function(){step=1;selJ=null;renderStep();if(ov)ov.scrollTop=0;};body.appendChild(jch);
          jgo.onclick=function(){
            jgo.disabled=true;jmsg.textContent=T('busy');var sj=selJ;
            sb.functions.invoke('gcal-book',{body:{action:'request',kind:'join',lesson_id:sj.lesson_id}}).then(function(q){
              var d=q&&q.data;
              if(d&&d.ok){LASTJ=sj;if(agMotion()){jv.classList.add('ag-fly');setTimeout(function(){sent('join',null,sj.start,d.id,false,false);},520);}else sent('join',null,sj.start,d.id,false,false);}
              else{jmsg.textContent=errText(d&&d.error);if(d&&(d.error==='slot_taken'||d.error==='full'))setTimeout(function(){book(kind,lesson);},1200);else jgo.disabled=false;}
            },function(){jmsg.textContent=T('fail');jgo.disabled=false;});
          };
        }else{
          var endIso=new Date(new Date(sel).getTime()+dur*60000).toISOString();
          var rv=el('div','ag-rvcard');
          function row(l,v,hl){var r0=el('div','ag-rvr');r0.appendChild(el('span','',l));var b0=el('b',hl?'ag-hl':'',v);r0.appendChild(b0);rv.appendChild(r0);}
          if(kind==='reschedule')row(T('bCur'),fmtFull(lesson.start_at)+' \u2013 '+fmtT(lesson.end_at));
          row(T('bNew2'),fmtFull(sel)+' \u2013 '+fmtT(endIso),true);
          row(T('bDur').replace(/:$/,''),dur+' min');
          if(tzName())row(T('tzL'),tzName());
          body.appendChild(rv);

          var go=el('button','ag-btn ag-go',kind==='reschedule'?T('bAsk'):kind==='makeup'?T('bAskM'):(rep?T('bAskW'):T('bAskN')));go.type='button';
          var msg=el('p','ag-s ag-m','');msg.setAttribute('role','status');
          if(kind==='new'){
            var rb=el('button','ag-rep');rb.type='button';rb.setAttribute('role','switch');rb.setAttribute('aria-checked',rep?'true':'false');
            var rl=el('span','');rl.style.cssText='display:flex;gap:10px;align-items:center;min-width:0';var ri=el('span','');ri.innerHTML=RPI;rl.appendChild(ri);
            var rx=el('span','');rx.appendChild(el('b','',T('bRep')));var rs=el('small','',wkOk?T('bRepS',wdLong(sel)+' '+fmtT(sel)):T('bRepL',wkLim));rx.appendChild(rs);rl.appendChild(rx);
            var rt=el('span','ag-tg'+(rep?' on':''));rb.appendChild(rl);rb.appendChild(rt);
            if(!wkOk)rb.disabled=true;
            rb.onclick=function(){if(!wkOk)return;rep=!rep;rt.className='ag-tg'+(rep?' on':'');rb.setAttribute('aria-checked',rep?'true':'false');go.textContent=rep?T('bAskW'):T('bAskN');};
            body.appendChild(rb);
            var wn=el('div','ag-wn');wn.innerHTML=WNI;wn.appendChild(el('span','',T('bWkN')));body.appendChild(wn);
          }
          body.appendChild(el('p','ag-s',T('bNote')));
          body.appendChild(msg);body.appendChild(go);
          var ch=el('button','ag-chbtn',T('chT'));ch.type='button';ch.onclick=function(){step=1;selJ=null;renderStep();if(ov)ov.scrollTop=0;};body.appendChild(ch);
          go.onclick=function(){
            go.disabled=true;msg.textContent=T('busy');
            sb.functions.invoke('gcal-book',{body:{action:'request',kind:kind,lesson_id:lesson?lesson.id:undefined,start:sel,weekly:rep||undefined}}).then(function(q){
              var d=q&&q.data;
              if(d&&d.ok){if(agMotion()){rv.classList.add('ag-fly');setTimeout(function(){sent(kind,lesson,sel,d.id,!!d.auto,!!d.weekly);},520);}else sent(kind,lesson,sel,d.id,!!d.auto,!!d.weekly);}
              else{msg.textContent=errText(d&&d.error);if(d&&d.error==='slot_taken')setTimeout(function(){book(kind,lesson);},1200);else go.disabled=false;}
            },function(){msg.textContent=T('fail');go.disabled=false;});
          };
        }
      }
      renderStep();
    },function(){body.textContent='';body.appendChild(el('p','ag-s',T('fail')));});
  }
  var LASTDUR=50;
  function sent(kind,lesson,iso,id,auto,weekly){
    var body=el('div','ag-ovb ag-center ag-sent');var ck=el('div','ag-check');ck.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    if(agMotion())for(var si=0;si<10;si++){var sa=si/10*Math.PI*2,sk=el('i','ag-spk');sk.style.setProperty('--x',Math.round(Math.cos(sa)*78)+'px');sk.style.setProperty('--y',Math.round(Math.sin(sa)*78)+'px');ck.appendChild(sk);}
    body.appendChild(ck);
    body.appendChild(el('h1','',auto?T('sOkT'):T('sTitle')));
    body.appendChild(el('p','ag-lead',kind==='join'?T('jnBody',((LASTJ&&LASTJ.mates)||[]).join(', ')):auto?T(kind==='reschedule'?'sOkR':'sOkN',fmtFull(iso).toLowerCase()):weekly?T('sBodyW',wdLong(iso)+' '+fmtT(iso)):T(kind!=='reschedule'?'sBodyN':'sBodyR',fmtFull(iso).toLowerCase())));
    var c=el('div','ag-info ag-sum');
    if(lesson){var r1=el('div','ag-sr');r1.appendChild(el('span','',T('bCur')));r1.appendChild(el('b','',fmtS(lesson.start_at)));c.appendChild(r1);}
    var r2=el('div','ag-sr');r2.appendChild(el('span','',T('bNew2')));r2.appendChild(el('b','',fmtS(iso)));c.appendChild(r2);
    var r3=el('div','ag-sr');r3.appendChild(el('span','',T('sSit')));r3.appendChild(el('span','ag-pill',T(auto?'sConf':'pend')));c.appendChild(r3);body.appendChild(c);
    if(!auto)body.appendChild(el('p','ag-s',T('sHold')));
    calCard(body,{id:id||iso,title:'Britland Academy',start_at:iso,end_at:new Date(new Date(iso).getTime()+LASTDUR*60000).toISOString()},auto);
    var ok=el('button','ag-btn ag-go',T('sBackL'));ok.type='button';ok.onclick=close;body.appendChild(ok);
    if(!auto){var sp2=el('div','ag-sp');body.insertBefore(sp2,ok);var wd=el('button','ag-btn ag-alt2',T('sWith'));wd.type='button';wd.onclick=function(){wd.disabled=true;sb.functions.invoke('gcal-book',{body:{action:'withdraw',id:id}}).then(close,close);};body.appendChild(wd);}
    var ci=0;Array.prototype.forEach.call(body.children,function(n){if(n!==ck&&!n.classList.contains('ag-sp'))n.style.setProperty('--i',ci++);});
    sheet(kind!=='reschedule'?T(kind==='makeup'||kind==='join'?'mkBook':'bNew'):T('rsT'),body,true);
  }
  function calCard(body,x,auto){
    var box=el('div','ag-cl'),on=false;try{on=localStorage.getItem('bl-cal-sub')==='1';}catch(e){}
    var msg=el('p','ag-s','');msg.setAttribute('role','status');
    function done(){box.innerHTML='';box.className='ag-s ag-clok';box.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';box.appendChild(el('span','',T('clOn')));}
    function sub(k){msg.textContent=T('clOpen',CLFn(k));Promise.resolve(sb.rpc('my_cal_feed')).then(function(r){var t=r&&r.data;if(!t){msg.textContent=T('fail');return;}
      try{localStorage.setItem('bl-cal-sub','1');localStorage.setItem('bl-cal',k);}catch(e){}clOpen(subUrl(k,t),k!=='apple');msg.textContent=T('clDone',CLFn(k));},function(){msg.textContent=T('fail');});}
    function one(k){try{localStorage.setItem('bl-cal',k);}catch(e){}if(k==='apple'){try{icsSave(x);msg.textContent=T('calOk');}catch(e){msg.textContent=T('fail');}}else clOpen(k==='google'?gcalLink(x):olLink(x),true);}
    if(on){done();body.appendChild(box);return;}
    Promise.resolve(sb.rpc('my_cal_feed_on')).then(function(r){if(r&&r.data===true){try{localStorage.setItem('bl-cal-sub','1');}catch(e){}done();}},function(){});
    var d=clGuess(),ord=[d].concat(['google','apple','outlook'].filter(function(k){return k!==d;}));
    box.appendChild(el('h3','',T('clT')));var g=el('div','ag-cl3');
    ord.forEach(function(k,i){var b=el('button',i===0?'rec':'');b.type='button';b.style.setProperty('--k',i);if(i===0)b.appendChild(el('span','tag',T('clSug')));
      var im=document.createElement('img');im.src=AGBASE+'img/cal/'+k+'.png';im.alt='';im.width=34;im.height=34;b.appendChild(im);b.appendChild(el('span','',CLN[k]));
      b.onclick=function(){if(auto)one(k);else sub(k);};g.appendChild(b);});
    box.appendChild(g);
    if(auto){var tg=el('button','ag-clt');tg.type='button';tg.setAttribute('role','switch');tg.setAttribute('aria-checked','false');
      var tl=el('span');tl.appendChild(el('b','',T('clAll')));tl.appendChild(el('small','',T('clAllS')));tg.appendChild(tl);var sw=el('span','ag-tg');tg.appendChild(sw);
      tg.onclick=function(){sw.className='ag-tg on';tg.setAttribute('aria-checked','true');tg.disabled=true;sub(clGuess());};box.appendChild(tg);}
    else box.appendChild(el('p','ag-s',T('clPend')));
    box.appendChild(msg);body.appendChild(box);
  }
  function calAsk(x){
    var body=el('div','ag-ovb');body.appendChild(info(fmtFull(x.start_at)+' – '+fmtT(x.end_at),x.title||'Britland Academy'));body.appendChild(el('p','ag-s',T('calH')));
    var m=el('p','ag-s ag-m','');m.setAttribute('role','status');
    var b1=el('button','ag-btn ag-go',T('calI'));b1.type='button';
    b1.onclick=function(){try{var bl=new Blob([icsOf(x)],{type:'text/calendar;charset=utf-8'}),u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download='aula.ics';document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u);},4000);m.textContent=T('calOk');}catch(e){m.textContent=T('fail');}};
    var b2=el('a','ag-btn alt ag-go',T('calG'));b2.href=gcalLink(x);b2.target='_blank';b2.rel='noopener';
    body.appendChild(b1);body.appendChild(b2);body.appendChild(m);sheet(T('cal'),body);
  }
  function stopAsk(se){
    var body=el('div','ag-ovb ag-center');
    body.appendChild(el('h1','',T('wkQ')));body.appendChild(el('p','ag-lead',T('wkN')));
    var msg=el('p','ag-s ag-m','');msg.setAttribute('role','status');
    var yes=el('button','ag-btn ag-go',T('wkYes'));yes.type='button';
    yes.onclick=function(){yes.disabled=true;msg.textContent=T('busy');sb.functions.invoke('gcal-book',{body:{action:'end_series',id:se.id}}).then(function(q){var d=q&&q.data;if(d&&d.ok)close();else{msg.textContent=T('fail');yes.disabled=false;}},function(){msg.textContent=T('fail');yes.disabled=false;});};
    var no=el('button','ag-btn alt',T('bBack'));no.type='button';no.onclick=close;
    body.appendChild(msg);body.appendChild(yes);body.appendChild(no);sheet(T('wkStop'),body);
  }
  function cancelAsk(x){
    var late=new Date(x.start_at)-Date.now()<=H2,body=el('div','ag-ovb ag-center');
    body.appendChild(el('h1','',late?T('cxLT'):T('cxQ',fmtFull(x.start_at))));body.appendChild(el('p','ag-lead',late?T('cxLB'):T('cxN')));
    if(late)body.appendChild(el('p','ag-s',T('cxLN')));
    var msg=el('p','ag-s ag-m','');msg.setAttribute('role','status');
    var yes=el('button',late?'ag-btn alt ag2-danger':'ag-btn ag-go',late?T('cxAny'):T('cxYes'));yes.type='button';
    yes.onclick=function(){yes.disabled=true;msg.textContent=T('busy');sb.functions.invoke('gcal-book',{body:{action:'cancel',lesson_id:x.id}}).then(function(q){var d=q&&q.data;if(d&&d.ok)close();else{msg.textContent=errText(d&&d.error);yes.disabled=false;}},function(){msg.textContent=T('fail');yes.disabled=false;});};
    var no=el('button',late?'ag-btn ag-go':'ag-btn alt',late?T('cxKeep'):T('bBack'));no.type='button';no.onclick=close;
    body.appendChild(msg);if(late){body.appendChild(no);body.appendChild(yes);}else{body.appendChild(yes);body.appendChild(no);}sheet(T('cx'),body);
  }
  reload();
  function onLang(){if(!box.isConnected){window.removeEventListener('langchange',onLang);window.removeEventListener('uilang',onLang);return;}draw(lastRows,lastReqs);}
  window.addEventListener('langchange',onLang);window.addEventListener('uilang',onLang);
  try{sb.functions.invoke('gcal-sync',{body:{}}).then(function(r){if(r&&r.data&&r.data.ok&&!r.data.skipped)reload();},function(){});}catch(e){}
}

/* ---------- teacher box (admin) ---------- */
function admin(box,lg){
  if(lg)forced=lg;
  if(!box||!window.Gate||!Gate.sb)return;css();
  var w=el('div','ag');box.textContent='';box.appendChild(w);
  function msg(t){var m=w.querySelector('.ag-m');if(!m){m=el('p','ag-s ag-m');w.appendChild(m);}m.textContent=t||'';}
  function render(st,rows,gr){
    w.textContent='';
    var desk=el('div','ag-desk'),colMain=el('div','ag-main ag-card'),colSide=el('div','ag-side');
    var syncCard=el('div','ag-card');
    syncCard.appendChild(el('h2','',T('aTitle')));
    var conn=st&&st.connected;
    syncCard.appendChild(el('p','ag-s',conn?T('aOn',st.calendar||''):T('aOff')));
    if(conn&&st.last_sync)syncCard.appendChild(el('p','ag-s',T('last',new Date(st.last_sync).toLocaleString(loc()))));
    if(st&&st.last_error)syncCard.appendChild(el('p','ag-s',T('err',st.last_error)));
    var acts=el('div','ag-acts'),b1=el('button','ag-btn'+(conn?' alt':''),conn?T('reconn'):T('conn'));b1.type='button';
    b1.onclick=function(){b1.disabled=true;msg(T('busy'));Gate.sb.functions.invoke('gcal-auth',{body:{}}).then(function(r){var u=r&&r.data&&r.data.url;if(u)location.href=u;else{b1.disabled=false;msg(T('fail'));}},function(){b1.disabled=false;msg(T('fail'));});};
    acts.appendChild(b1);
    if(conn){var b2=el('button','ag-btn',T('sync'));b2.type='button';b2.onclick=function(){b2.disabled=true;msg(T('busy'));Gate.sb.functions.invoke('gcal-sync',{body:{force:true}}).then(function(){refresh();},function(){b2.disabled=false;msg(T('fail'));});};acts.appendChild(b2);}
    syncCard.appendChild(acts);
    colSide.appendChild(syncCard);
    desk.appendChild(colMain);desk.appendChild(colSide);w.appendChild(desk);
    var evs={},eo=[];
    (rows||[]).forEach(function(x){var k=(window.NextClass&&NextClass.evKey)?NextClass.evKey(x.id,x.start_at):String(x.id).split(':')[0];if(!evs[k]){evs[k]={k:k,title:x.title,start_at:x.start_at,end_at:x.end_at,ids:[]};eo.push(k);}if(x.user_id)evs[k].ids.push(x.user_id);});
    colMain.appendChild(el('h2','','Próximas aulas'));var agP=el('p','ag-s','Clique em uma aula para ver detalhes, marcar a presença e enviar reforço.');colMain.appendChild(agP);if(conn&&window.BLDayOff)try{BLDayOff.mount(agP,refresh);}catch(e){}
    var tzA='America/Sao_Paulo',dkA=function(i){try{return new Date(i).toLocaleDateString('en-CA',{timeZone:tzA});}catch(e){return String(i).slice(0,10);}},todA=dkA(Date.now()),tmrA=dkA(Date.now()+864e5);
    var NC=window.NextClass,evl=eo.map(function(k){return evs[k];}),nowA=Date.now(),stu=(gr&&gr.students)||[],S=null,filt='next';
    var valid=function(x){return x.ids.filter(function(i){return stu.some(function(q){return q.id===i;});});};
    var hhmm=function(i){try{return new Date(i).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:tzA});}catch(e){return '';}};
    var dlab=function(i){var d=dkA(i);if(d===todA)return 'Hoje';if(d===tmrA)return 'Amanhã';try{return new Date(i).toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',timeZone:tzA});}catch(e){return d;}};
    var up=evl.filter(function(x){return new Date(x.end_at)>=nowA;}),past=evl.filter(function(x){return new Date(x.end_at)<nowA;}).reverse();
    var lst=el('div','ag2');if(NC&&NC.css)NC.css();
    function pill(t,c){return el('span','nc-pill'+(c?' '+c:''),t);}
    function nxOf(x){var v=valid(x);for(var i=0;i<v.length;i++){var q=S&&S.prog[v[i]];if(q&&q.data&&(q.data.nextClass||q.data.currentPosition))return q.data;}return null;}
    function infoLine(x){var d=nxOf(x),t=[];if(!d)return '';var n=d.nextClass,c=d.currentPosition||{};
      if(n){var m=/LESSON\s*(\d+)/i.exec(n.contents||'');if(m)t.push('Lição '+m[1]);if(n.newWords&&n.newWords.from!=null)t.push(NC.pf(n.newWords));if(n.review&&n.review.from!=null)t.push('revisão '+NC.pf(n.review));}
      else if(c.lesson){t.push('Lição '+c.lesson);if(c.lastWord)t.push('parou em '+c.lastWord);}return t.join(' · ');}
    function pillsFor(x,isPast){var v=valid(x),box=el('span'),att=(S&&S.att[x.k])||{};
      if(!v.length){box.appendChild(pill('Sem aluno vinculado','bad'));return box;}
      if(isPast){v.forEach(function(u){var a=att[u],nm=(stu.filter(function(q){return q.id===u;})[0]||{}).name||'';nm=String(nm).split(' ')[0];
        box.appendChild(a?pill((v.length>1?nm+' · ':'')+(a.status==='came'?'Veio':a.status==='late'?'Atrasou '+(a.late_min||'')+' min':a.status==='ns'?'Faltou':'Conversação'),a.status==='ns'?'bad':a.status==='late'?'warn':'ok'):pill((v.length>1?nm+' · ':'')+'presença pendente','warn'));});return box;}
      if(S){var last=0;v.forEach(function(u){S.attempts.forEach(function(a){if(a.user_id===u){var t=new Date(a.created_at).getTime();if(t>last)last=t;}});});
        if(v.length===1){var dd=last?Math.floor((nowA-last)/864e5):999;if(dd>=5)box.appendChild(pill(dd>=999?'ainda não estudou':dd+' dias sem estudar','bad'));else box.appendChild(pill(dd===0?'estudou hoje':dd===1?'estudou ontem':'estudou há '+dd+' dias','ok'));}
        else if(v.length>1)box.appendChild(pill(v.length+' alunos'));}
      return box;}
    var CCm={},CR={},TZm={};
    function crUI(x,v){var body=el('div','ag-ovb'),n=0,fmtd=function(i){try{return new Date(i).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:tzA});}catch(e){return '';}};
      v.forEach(function(u){(CR[u]||[]).forEach(function(c){n++;var r=el('div','ag2-crow'),t=el('div','',(sname(gr,u))+' · aula de '+fmtd(c.class_at)+' (cancelada em '+fmtd(c.cancelled_at).slice(0,5)+')'),b=el('button','ag-btn','Repus');b.type='button';
        b.onclick=function(){b.disabled=true;Gate.sb.from('class_credits').update({made_up_at:new Date().toISOString()}).eq('id',c.id).then(function(){loadCR();r.remove();},function(){b.disabled=false;});};add2(r,t,b);body.appendChild(r);});});
      if(!n)body.appendChild(el('p','ag-s','Nenhuma aula a repor.'));sheet('Aulas a repor',body);}
    function holOf(x){var H=window.BL_HOL;if(!H)return [];var cs={};valid(x).forEach(function(u){var c=CCm[u];if(c==='XX')return;if(c)cs[c]=1;else{cs.IE=1;cs.BR=1;}});return H.label(H.of(dkA(x.start_at),Object.keys(cs)));}
    function itemEl(x,isPast){var v=valid(x),hl=holOf(x),it=el('div','ag2-it'+(!v.length?' bad':'')+(hl.length?' ag2-hol':'')),hd=el('div','ag2-hd'),mn=el('button','ag2-main');mn.type='button';mn.setAttribute('aria-expanded','false');
      if(hl.length)hl.forEach(function(t){it.appendChild(el('div','ag2-holband',t));});
      var mid=el('div');mid.style.minWidth='0';var ttl=el('div','ag2-tt',x.title||'Aula');
      if(NC&&NC.tzTag){var tg=null;v.forEach(function(u){if(!tg)tg=NC.tzTag(TZm[u],x.start_at);});if(tg){var pl=el('span','ag2-crpill',tg.city+' \u00b7 '+tg.hm);pl.style.marginLeft='6px';pl.title='Fuso do aluno: '+tg.tz+' ('+tg.diff+')';ttl.appendChild(pl);}}
      mid.appendChild(ttl);
      var nmL=el('div','ag2-sub');v.forEach(function(i,k){if(k)nmL.appendChild(document.createTextNode(', '));var f=flagOf(gr,i);if(f)nmL.appendChild(f);nmL.appendChild(document.createTextNode(sname(gr,i)));});if(v.length)mid.appendChild(nmL);
      var il=infoLine(x);if(il&&!isPast)mid.appendChild(el('div','ag2-sub',il));mid.appendChild(pillsFor(x,isPast));
      add2(mn,el('span','ag2-tm',hhmm(x.start_at)),mid);hd.appendChild(mn);
      var su=(v.length&&S&&NC&&NC.sheetUrl)?NC.sheetUrl(S,v[0]):null;
      if(!isPast){var a2=el('a','ag2-q go','Zoom');a2.href=(NC&&NC.zoom)||'#';a2.target='_blank';a2.rel='noopener';hd.appendChild(a2);}
      hd.appendChild(el('span','ag2-chev','›'));it.appendChild(hd);
      hd.style.cursor='pointer';hd.onclick=function(e){if(e.target.closest&&e.target.closest('a,button'))return;mn.click();};
      (function(){var tot=0;v.forEach(function(u){tot+=(CR[u]||[]).length;});if(tot){var rw=el('div','ag2-crrow'),pl=el('button','ag2-crpill',tot+(tot>1?' aulas a repor':' aula a repor'));pl.type='button';pl.onclick=function(){crUI(x,v);};rw.appendChild(pl);it.appendChild(rw);}})();
      var det=null;mn.onclick=function(){if(!v.length){if(gr)assignUI(gr,x);return;}
        if(det){det.hidden=!det.hidden;mn.setAttribute('aria-expanded',String(!det.hidden));return;}
        det=el('div','ag2-det');it.appendChild(det);mn.setAttribute('aria-expanded','true');det.textContent='Carregando…';
        if(NC&&NC.render){NC.render(det,{id:x.k,title:x.title,start_at:x.start_at},{sb:Gate.sb,profiles:function(){return stu;},att:function(){return (S&&S.attempts)||[];}},{compact:true});}
        var ch=el('button','ag-btn alt','Mudar aluno');ch.type='button';ch.style.marginTop='10px';ch.onclick=function(){if(gr)assignUI(gr,x);};
        var bx=el('div','ag2-acts');bx.appendChild(ch);
        if(!isPast){var rb=el('button','ag-btn alt','Remarcar'),cb=el('button','ag-btn alt ag2-danger','Cancelar aula');rb.type=cb.type='button';var nms=v.map(function(i){return sname(gr,i);}).join(', ');rb.onclick=function(){changeUI(x,v.length>1?'move':'ask',nms,v);};cb.onclick=function(){changeUI(x,'cancel',nms,v);};bx.appendChild(rb);bx.appendChild(cb);}
        if(su&&!isPast){var a1=el('a','ag-btn alt','Planilha');a1.href=su;a1.target='_blank';a1.rel='noopener';a1.style.cssText='display:inline-flex;align-items:center;text-decoration:none';bx.insertBefore(a1,bx.firstChild);}
        det.appendChild(bx);};
      return it;}
    function add2(p){for(var i=1;i<arguments.length;i++)p.appendChild(arguments[i]);return p;}
    function draw(){lst.textContent='';
      var pend=past.filter(function(x){var v=valid(x),a=(S&&S.att[x.k])||{};return v.some(function(u){return !a[u];});});
      var tabs=el('div','ag2-tabs');[['next','Próxima aula'],['today','Hoje · '+up.filter(function(x){return dkA(x.start_at)===todA;}).length],['all','Todas · '+(up.length+past.length)],['free','Sem aluno · '+evl.filter(function(x){return !valid(x).length;}).length],['pend','Presença pendente · '+pend.length]].forEach(function(t){var b=el('button','ag2-tab'+(filt===t[0]?' on':''),t[1]);b.type='button';b.onclick=function(){filt=t[0];draw();};tabs.appendChild(b);});lst.appendChild(tabs);
      var U=up,P=past;
      if(filt==='next'){U=up.slice(0,1);P=[];}
      else if(filt==='today'){U=up.filter(function(x){return dkA(x.start_at)===todA;});P=[];}
      else if(filt==='free'){U=up.filter(function(x){return !valid(x).length;});P=past.filter(function(x){return !valid(x).length;});}
      else if(filt==='pend'){U=[];P=pend;}
      if(!U.length&&!P.length){lst.appendChild(el('p','ag-s','Nenhuma aula neste filtro.'));return;}
      var lastD=null,shown=0,cap=filt==='all'?40:999;
      U.forEach(function(x){if(shown>=cap)return;var d=dkA(x.start_at);if(d!==lastD){lastD=d;lst.appendChild(el('div','ag2-day',dlab(x.start_at)));}lst.appendChild(itemEl(x,false));shown++;});
      if(filt==='next'&&up.length>1){var sm=el('button','ag-btn alt','Ver todas as próximas aulas ('+(up.length-1)+' mais) →');sm.type='button';sm.style.marginTop='8px';sm.onclick=function(){filt='all';draw();};lst.appendChild(sm);}
      if(P.length){lst.appendChild(el('div','ag2-day','Aulas recentes · marque a presença'));P.forEach(function(x){lst.appendChild(itemEl(x,true));});}}
    colMain.appendChild(lst);draw();
    try{if(window.BL_NS&&Gate.profile&&Gate.profile.is_admin&&!/\/espanol\//.test(location.pathname))window.BL_NS.mount(colMain,lst,evl,stu,Gate.sb);}catch(e){}
    function loadCR(){try{Gate.sb.from('class_credits').select('id,user_id,title,class_at,cancelled_at').is('made_up_at',null).order('cancelled_at').then(function(r){CR={};((r&&r.data)||[]).forEach(function(c){(CR[c.user_id]=CR[c.user_id]||[]).push(c);});draw();},function(){});}catch(e){}}
    loadCR();
    try{Gate.sb.from('profiles').select('id,tz').not('tz','is',null).then(function(r){((r&&r.data)||[]).forEach(function(c){TZm[c.id]=c.tz;});draw();},function(){});}catch(e){}
    try{Gate.sb.from('contracts').select('user_id,country').then(function(r){((r&&r.data)||[]).forEach(function(c){var k=window.BL_HOL?window.BL_HOL.cc(c.country):null;CCm[c.user_id]=k||(c.country?'XX':null);});draw();},function(){});}catch(e){}
    if(NC&&NC.summaries){NC.summaries(Gate.sb,evl,stu).then(function(r){S=r;draw();},function(){});}
    if(/[?&]gcal=ok/.test(location.search))msg(T('ok'));
    if(gr){requestsUI(gr);availUI(gr,colSide);groupsUI(gr);}
  }
  var edit=null;
  window.Agenda.change=function(x,mode,names,ids,after){return changeUI(x,mode,names,ids,after);}; // usado pela tela Fechar a aula
  function load(t,sel,ord){var q=Gate.sb.from(t).select(sel);if(ord)q=q.order(ord);return q.then(function(r){return (r&&r.data)||[];},function(){return [];});}
  window.Agenda.refresh=function(){return refresh();}; // usado pelos avisos do painel
  function refresh(){
    return Promise.all([Gate.sb.rpc('gcal_status').then(function(r){return r&&r.data;},function(){return null;}),
      Gate.sb.from('lessons').select('id,title,start_at,end_at,user_id').gte('end_at',new Date(Date.now()-36*36e5).toISOString()).order('start_at').limit(90).then(function(r){return (r&&r.data)||[];},function(){return [];}),
      load('class_groups','id,name','name'),load('class_group_members','group_id,user_id'),
      Gate.sb.from('profiles').select('id,name,email,country,tz,course').eq('is_admin',false).order('name').then(function(r){return (r&&r.data)||[];},function(){return [];}),
      Gate.sb.from('lesson_requests').select('id,user_id,kind,lesson_id,old_start,new_start,new_end,status,created_at').in('status',['pending','approved']).gte('created_at',new Date(Date.now()-7*86400000).toISOString()).order('created_at',{ascending:false}).limit(40).then(function(r){return (r&&r.data)||[];},function(){return [];}),
      Gate.sb.from('availability').select('id,weekday,start_time,end_time').order('start_time').then(function(r){return (r&&r.data)||[];},function(){return [];}),
      Gate.sb.from('availability_blocks').select('id,day,note').gte('day',new Date(Date.now()-86400000).toISOString().slice(0,10)).order('day').then(function(r){return (r&&r.data)||[];},function(){return [];})
    ]).then(function(v){render(v[0],v[1],{groups:v[2],members:v[3],students:v[4],reqs:v[5],av:v[6],blocks:v[7],ls:v[1]});});
  }

  /* ---- pedidos de aula, disponibilidade e datas bloqueadas (painel do professor, sempre em portugues) ---- */
  var BR='America/Sao_Paulo';
  function brF(iso){try{return new Intl.DateTimeFormat('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:BR}).format(new Date(iso));}catch(e){return iso;}}
  function flagOf(gr,id){try{var p=gr.students.filter(function(q){return q.id===id;})[0];return p&&window.BL_FLAG?BL_FLAG.el(p,{w:18,base:'',round:true}):null;}catch(e){return null;}}
  function sname(gr,id){var n=id,i;for(i=0;i<gr.students.length;i++)if(gr.students[i].id===id)n=gr.students[i].name||gr.students[i].email||id;return n;}
  var aov=null;
  function info(lbl,val){var c=el('div','ag-info');c.appendChild(el('span','ag-lbl',lbl));c.appendChild(el('b','',val));return c;}
  function close(){if(aov&&aov.parentNode)aov.parentNode.removeChild(aov);aov=null;document.body.style.overflow='';refresh();}
  function sheet(title,body){
    if(aov&&aov.parentNode)aov.parentNode.removeChild(aov);
    aov=el('div','ag-ov');aov.setAttribute('role','dialog');aov.setAttribute('aria-label',title);
    var top=el('div','ag-ovt'),bk=el('button','ag-back','‹');bk.type='button';bk.setAttribute('aria-label','Voltar');bk.onclick=close;
    top.appendChild(bk);top.appendChild(el('h1','',title));aov.appendChild(top);aov.appendChild(body);document.body.appendChild(aov);document.body.style.overflow='hidden';
  }

  function changeUI(x,mode,names,ids,after){
    var body=el('div','ag-ovb');
    body.appendChild(info(fmt(x.start_at),(x.title||'')+(names?' · '+names:'')));
    var nt=el('label','ag-ck'),nc=document.createElement('input');nc.type='checkbox';nc.checked=true;nt.appendChild(nc);nt.appendChild(document.createTextNode(' Avisar os alunos por mensagem'));
    var inp=null,force=false,credit=null;
    if(mode==='move'){body.appendChild(el('p','ag-s','A aula muda para o novo horário para a turma toda e todos os alunos são avisados por mensagem.'));body.appendChild(el('h2','','Novo horário'));inp=document.createElement('input');inp.type='datetime-local';inp.className='ag-in';inp.setAttribute('aria-label','Novo horário');body.appendChild(inp);}
    else if(mode==='ask'){body.appendChild(el('p','ag-s','O aluno recebe um aviso e escolhe o novo horário entre os seus horários livres. A aula atual sai da agenda agora e ele ganha uma aula a repor, que continua valendo se ele demorar a escolher.'));nc.checked=true;}
    else{body.appendChild(el('p','ag-s','A aula será apagada do Google Agenda e do app. Isso não pode ser desfeito.'));
      body.appendChild(el('h2','','O aluno ganha aula a repor?'));var cw=el('div','ag2-acts');var yb=el('button','ag-btn alt','Sim, dar crédito'),nb=el('button','ag-btn alt','Não dar crédito');yb.type=nb.type='button';
      function pk(v){credit=v;yb.className='ag-btn'+(v===true?'':' alt');nb.className='ag-btn'+(v===false?'':' alt');m.textContent='';}
      yb.onclick=function(){pk(true);};nb.onclick=function(){pk(false);};cw.appendChild(yb);cw.appendChild(nb);body.appendChild(cw);}
    if(mode!=='ask')body.appendChild(nt);
    var m=el('p','ag-s ag-m','');m.setAttribute('role','status');body.appendChild(m);body.appendChild(el('div','ag-sp'));
    var go=el('button','ag-btn ag-go',mode==='ask'?'Pedir novo horário ao aluno':mode==='move'?'Remarcar a turma':'Sim, cancelar a aula');go.type='button';
    var back=el('button','ag-btn alt','Voltar');back.type='button';back.onclick=close;
    go.onclick=function(){var pl={action:mode,event:x.k,notify:mode==='ask'?true:nc.checked};if(mode==='cancel')pl.credit=false;if(mode==='cancel'){if(credit===null){m.textContent='Escolha se o aluno ganha aula a repor.';return;}pl.credit=credit;}
      if(mode==='move'){if(!inp.value){m.textContent='Escolha o novo horário.';return;}pl.start=new Date(inp.value).toISOString();pl.force=force;}
      go.disabled=back.disabled=true;m.textContent=T('busy');
      Gate.sb.functions.invoke('gcal-admin',{body:pl}).then(function(r){var q=r&&r.data;
        if(q&&q.ok){m.textContent=mode==='ask'?'Aviso enviado ao aluno.':mode==='move'?'Aula remarcada.':'Aula cancelada.';try{if(after)after();}catch(e){}setTimeout(function(){Gate.sb.functions.invoke('gcal-sync',{body:{force:true}}).then(close,close);},700);return;}
        go.disabled=back.disabled=false;var e=q&&q.error;
        if(e==='conflict'){force=true;go.textContent='Remarcar mesmo assim';m.textContent='Já existe aula perto desse horário ('+fmt(q.at)+'). Toque de novo para confirmar mesmo assim.';}
        else if(e==='bad_time')m.textContent='Escolha um horário no futuro.';
        else m.textContent=T('fail')+(e?' ('+e+')':'');
      },function(){go.disabled=back.disabled=false;m.textContent=T('fail');});};
    body.appendChild(go);body.appendChild(back);sheet(mode==='cancel'?'Cancelar aula':'Remarcar aula',body);
  }
  function assignUI(gr,x){
    var body=el('div','ag-ovb'),chosen={};x.ids.forEach(function(i){chosen[i]=true;});
    body.appendChild(info(fmt(x.start_at),x.title||''));
    body.appendChild(el('h2','','Alunos desta aula'));
    var box2=el('div','ag-info');
    gr.students.forEach(function(p){var l=el('label','ag-ck'),c=document.createElement('input');c.type='checkbox';c.checked=!!chosen[p.id];c.onchange=function(){chosen[p.id]=c.checked;};l.appendChild(c);l.appendChild(document.createTextNode(' '+(p.name||p.email)));box2.appendChild(l);});
    body.appendChild(box2);
    var sm=/^(.+)_\d{8}T\d{6}Z$/.exec(x.k),serie=sm?sm[1]:null,allSer=true;
    if(serie){var sl=el('label','ag-ck'),sc=document.createElement('input');sc.type='checkbox';sc.checked=true;sc.onchange=function(){allSer=sc.checked;};sl.appendChild(sc);sl.appendChild(document.createTextNode(' Aplicar a todas as aulas desta série'));body.appendChild(sl);}
    var m=el('p','ag-s ag-m','');m.setAttribute('role','status');body.appendChild(m);body.appendChild(el('div','ag-sp'));
    var save=el('button','ag-btn ag-go','Salvar'),auto=el('button','ag-btn alt','Voltar ao automático');save.type=auto.type='button';
    function fin(){Gate.sb.functions.invoke('gcal-sync',{body:{force:true}}).then(function(){close();},function(){close();});}
    save.onclick=function(){var ids=Object.keys(chosen).filter(function(i){return chosen[i];});if(!ids.length){m.textContent='Marque ao menos um aluno (ou use "Voltar ao automático").';return;}
      save.disabled=auto.disabled=true;m.textContent=T('busy');
      Gate.sb.from('lesson_assign').upsert({event_id:(serie&&allSer)?serie:x.k,user_ids:ids,updated_at:new Date().toISOString()}).then(function(q){if(q&&q.error){save.disabled=auto.disabled=false;m.textContent=T('fail');}else fin();},function(){save.disabled=auto.disabled=false;m.textContent=T('fail');});};
    auto.onclick=function(){save.disabled=auto.disabled=true;m.textContent=T('busy');Gate.sb.from('lesson_assign').delete().in('event_id',serie&&allSer?[x.k,serie]:[x.k]).then(fin,fin);};
    body.appendChild(save);body.appendChild(auto);sheet('Aluno da aula',body);
  }
  function requestsUI(gr){
    var pend=gr.reqs.filter(function(q){return q.status==='pending'&&Date.now()-new Date(q.created_at)<86400000&&q.kind!=='cancel';});
    var canc=gr.reqs.filter(function(q){return q.kind==='cancel';}).slice(0,5);
    var rh=document.getElementById('reqBox');if(rh){rh.textContent='';rh.hidden=!(pend.length||canc.length);}
    if(!pend.length&&!canc.length)return;
    var sec=el('div','ag-g');if(rh)sec.style.marginTop='0';sec.appendChild(el('h2','','Pedidos de aula'+(pend.length?' ('+pend.length+')':'')));
    pend.forEach(function(q){
      var c=el('div','ag-row');c.style.flexDirection='column';c.style.alignItems='stretch';
      var nm=el('b','',sname(gr,q.user_id));nm.style.fontSize='1.1rem';var qf=flagOf(gr,q.user_id);if(qf)nm.insertBefore(qf,nm.firstChild);c.appendChild(nm);
      function ln(l,iso,strong){var d=el('span','ag-ln');d.appendChild(el('span','ag-dim',l+' '));d.appendChild(el(strong?'b':'span','',fmtS(iso)));d.appendChild(el('span','ag-dim',' (Brasília)'));d.querySelector('b,span:nth-child(2)').style.display='inline';return d;}
      if(q.kind==='reschedule'){c.appendChild(ln('De:',q.old_start,false));c.appendChild(ln('Para:',q.new_start,true));}
      else if(q.kind==='weekly'){var wdp='';try{wdp=new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:'America/Sao_Paulo'}).format(new Date(q.new_start));}catch(e){}var wl=el('span','ag-ln');wl.appendChild(el('span','ag-dim','Aula fixa: '));wl.appendChild(el('b','','toda '+wdp+' às '+fmtT(q.new_start)));wl.style.display='block';c.appendChild(wl);c.appendChild(ln('Começa em:',q.new_start,false));}
      else if(q.kind==='join'){c.appendChild(ln('Reposição na aula de colega:',q.new_start,true));var ev=String(q.lesson_id||'').split(':')[0],mt=[];(gr.ls||[]).forEach(function(l){if(String(l.id).split(':')[0]===ev&&l.user_id&&l.user_id!==q.user_id&&mt.indexOf(l.user_id)<0)mt.push(l.user_id);});
        var wl2=el('span','ag-ln');wl2.appendChild(el('span','ag-dim','Na aula de: '));wl2.appendChild(el('b','',mt.length?mt.map(function(u){return sname(gr,u);}).join(', '):'colega'));wl2.style.display='block';c.appendChild(wl2);
        c.appendChild(el('span','ag-dim','Mesmo Stage, até 5 parágrafos de diferença · usa 1 aula a repor'));}
      else c.appendChild(ln('Nova aula:',q.new_start,true));
      var m=el('p','ag-s ag-m','');m.setAttribute('role','status');
      var acts=el('div','ag-acts ag-two'),ok=el('button','ag-btn ag-ok','Aprovar'),no=el('button','ag-btn alt ag-rej','Recusar');ok.type=no.type='button';
      function dec(a){ok.disabled=no.disabled=true;m.textContent=T('busy');Gate.sb.functions.invoke('gcal-book',{body:{action:'decide',id:q.id,approve:a}}).then(function(r){var d=r&&r.data;if(d&&d.ok){refresh();try{document.dispatchEvent(new CustomEvent('bl-req-done'));}catch(e){}}else{ok.disabled=no.disabled=false;m.textContent=d&&d.error==='not_pending'?'Esse pedido não está mais aberto: já foi respondido, retirado pelo aluno ou venceu (24 h).':d&&d.error==='conflict'?'Esse horário já foi ocupado. Recuse o pedido.':d&&d.error==='full'?'Essa aula já está cheia. Recuse o pedido.':d&&d.error==='gone'?'A aula do colega não existe mais. Recuse o pedido.':d&&d.error==='no_credit'?'O aluno não tem mais aula a repor. Recuse o pedido.':T('fail');}},function(){ok.disabled=no.disabled=false;m.textContent=T('fail');});}
      ok.onclick=function(){dec(true);};no.onclick=function(){dec(false);};
      acts.appendChild(ok);acts.appendChild(no);c.appendChild(acts);c.appendChild(m);sec.appendChild(c);});
    canc.forEach(function(q){sec.appendChild(el('p','ag-s',sname(gr,q.user_id)+' cancelou a aula de '+brF(q.old_start)+'.'));});
    (rh||w).appendChild(sec);
  }
  var WD=[[1,'Segunda'],[2,'Terça'],[3,'Quarta'],[4,'Quinta'],[5,'Sexta'],[6,'Sábado'],[0,'Domingo']];
  function availUI(gr,hostSide){
    var sec=el('div','ag-g ag-card');sec.style.marginTop='0';sec.appendChild(el('h2','','Sua disponibilidade'));
    sec.appendChild(el('p','ag-s','Horários em que o aluno pode marcar ou remarcar (horário de Brasília). Aulas de 50 min, de hora em hora a partir do início de cada faixa. Aulas e pedidos já existentes ficam ocupados.'));
    var m=el('p','ag-s ag-m','');m.setAttribute('role','status');
    var SH={1:'Seg',2:'Ter',3:'Qua',4:'Qui',5:'Sex',6:'Sáb',0:'Dom'};
    var grp={},ord=[];
    gr.av.forEach(function(a){var k=String(a.start_time).slice(0,5)+' – '+String(a.end_time).slice(0,5);if(!grp[k]){grp[k]={days:[],ids:[]};ord.push(k);}grp[k].days.push(a.weekday);grp[k].ids.push(a.id);});
    ord.sort();
    if(!ord.length)sec.appendChild(el('p','ag-s','Nenhum horário cadastrado ainda.'));
    ord.forEach(function(k){
      var g=grp[k],r=el('div','ag-row'),d=el('div');d.style.flex='1';
      var names=WD.filter(function(x){return g.days.indexOf(x[0])>-1;}).map(function(x){return SH[x[0]];}).join(', ');
      d.appendChild(el('b','',k));d.appendChild(el('small','',names));r.appendChild(d);
      var x=el('button','ag-btn alt','Remover');x.type='button';
      x.onclick=function(){x.disabled=true;Gate.sb.from('availability').delete().in('id',g.ids).then(refresh,refresh);};r.appendChild(x);sec.appendChild(r);});
    var nf=el('div','ag-row');nf.style.flexDirection='column';nf.style.alignItems='stretch';
    nf.appendChild(el('b','','Adicionar horário'));
    var picked={},dr=el('div','ag-chips');
    WD.forEach(function(d){var c=el('button','ag-chip',SH[d[0]]);c.type='button';c.setAttribute('aria-pressed','false');c.onclick=function(){picked[d[0]]=!picked[d[0]];c.classList.toggle('on',!!picked[d[0]]);c.setAttribute('aria-pressed',picked[d[0]]?'true':'false');};dr.appendChild(c);});
    nf.appendChild(dr);
    var tf=el('div','ag-acts'),i1=el('input','ag-in'),i2=el('input','ag-in'),ad=el('button','ag-btn','Adicionar');i1.type=i2.type='time';i1.step=i2.step=900;i1.setAttribute('aria-label','Início');i2.setAttribute('aria-label','Fim');ad.type='button';
    ad.onclick=function(){
      var days=WD.filter(function(d){return picked[d[0]];}).map(function(d){return d[0];});
      if(!days.length){m.textContent='Marque ao menos um dia da semana.';return;}
      if(!i1.value||!i2.value||i2.value<=i1.value){m.textContent='Informe início e fim (o fim depois do início).';return;}
      ad.disabled=true;m.textContent=T('busy');
      Gate.sb.from('availability').insert(days.map(function(d){return {weekday:d,start_time:i1.value,end_time:i2.value};})).then(function(q){if(q&&q.error){ad.disabled=false;m.textContent=T('fail');}else refresh();},function(){ad.disabled=false;m.textContent=T('fail');});};
    tf.appendChild(i1);tf.appendChild(i2);tf.appendChild(ad);nf.appendChild(tf);sec.appendChild(nf);
    sec.appendChild(el('h2','','Datas bloqueadas'));
    gr.blocks.forEach(function(bk){var r=el('div','ag-row'),d=el('div');d.style.flex='1';d.appendChild(el('b','',bk.day.split('-').reverse().join('/')));if(bk.note)d.appendChild(el('small','',bk.note));r.appendChild(d);
      var x=el('button','ag-btn alt','Liberar');x.type='button';x.onclick=function(){x.disabled=true;Gate.sb.from('availability_blocks').delete().eq('id',bk.id).then(refresh,refresh);};r.appendChild(x);sec.appendChild(r);});
    var f=el('div','ag-acts'),dd=el('input','ag-in'),nt=el('input','ag-in'),bb=el('button','ag-btn alt','Bloquear data');dd.type='date';nt.placeholder='Motivo (opcional)';nt.setAttribute('aria-label','Motivo');bb.type='button';
    bb.onclick=function(){if(!dd.value){m.textContent='Escolha a data.';return;}bb.disabled=true;Gate.sb.from('availability_blocks').insert({day:dd.value,note:nt.value||null}).then(function(q){if(q&&q.error){bb.disabled=false;m.textContent='Essa data já está bloqueada.';}else refresh();},function(){bb.disabled=false;m.textContent=T('fail');});};
    f.appendChild(dd);f.appendChild(nt);f.appendChild(bb);sec.appendChild(f);sec.appendChild(m);
    (hostSide||w).appendChild(sec);
  }
  function groupsUI(gr){
    var host=document.getElementById('groupsBox');if(host)host.textContent=''; // no painel, as turmas ficam na aba Alunos
    var sec=el('div','ag-g');sec.appendChild(el('h2','',T('gT')));sec.appendChild(el('p','ag-s',T('gH')));
    var sn={};gr.students.forEach(function(p){sn[p.id]=p.name||p.email||'?';});
    function done(){Gate.sb.functions.invoke('gcal-sync',{body:{force:true}}).then(refresh,refresh);}
    if(edit){
      var f=el('div','ag-row');f.style.flexDirection='column';f.style.alignItems='stretch';
      var inp=el('input','ag-in');inp.placeholder=T('gNm');inp.value=edit.name||'';inp.setAttribute('aria-label',T('gNm'));f.appendChild(inp);
      gr.students.forEach(function(p){var l=el('label','ag-ck'),c=document.createElement('input');c.type='checkbox';c.checked=edit.members.has(p.id);c.onchange=function(){if(c.checked)edit.members.add(p.id);else edit.members.delete(p.id);};l.appendChild(c);l.appendChild(document.createTextNode(' '+(p.name||p.email)));f.appendChild(l);});
      var em=el('p','ag-s','');f.appendChild(em);
      var acts=el('div','ag-acts'),ok=el('button','ag-btn',T('gSave')),no=el('button','ag-btn alt',T('gCan'));ok.type=no.type='button';
      no.onclick=function(){edit=null;refresh();};
      ok.onclick=function(){
        var nm=inp.value.trim();if(!nm||!edit.members.size){em.textContent=T('gErr');return;}
        ok.disabled=true;em.textContent=T('busy');
        var p=edit.id?Gate.sb.from('class_groups').update({name:nm}).eq('id',edit.id).select('id').single():Gate.sb.from('class_groups').insert({name:nm}).select('id').single();
        p.then(function(r){
          if(r.error||!r.data){ok.disabled=false;em.textContent=T('fail');return;}
          var gid=r.data.id,rows=[];edit.members.forEach(function(u){rows.push({group_id:gid,user_id:u});});
          return Gate.sb.from('class_group_members').delete().eq('group_id',gid).then(function(){return Gate.sb.from('class_group_members').insert(rows);}).then(function(r2){if(r2&&r2.error){ok.disabled=false;em.textContent=T('fail');return;}edit=null;done();});
        },function(){ok.disabled=false;em.textContent=T('fail');});
      };
      acts.appendChild(ok);acts.appendChild(no);f.appendChild(acts);sec.appendChild(f);
    }else{
      if(!gr.groups.length)sec.appendChild(el('p','ag-s',T('gNone')));
      gr.groups.forEach(function(g){
        var ids=gr.members.filter(function(m){return m.group_id===g.id;}).map(function(m){return m.user_id;});
        var r=el('div','ag-row'),d=el('div');d.style.flex='1';d.appendChild(el('b','',g.name));
        d.appendChild(el('small','',ids.length?ids.map(function(u){return sn[u]||'?';}).join(', '):T('gNoM')));r.appendChild(d);
        var e1=el('button','ag-btn alt',T('gEdit')),e2=el('button','ag-btn alt',T('gDel'));e1.type=e2.type='button';
        e1.onclick=function(){edit={id:g.id,name:g.name,members:new Set(ids)};refresh();};
        var arm=false;e2.onclick=function(){if(!arm){arm=true;e2.textContent=T('gSure');return;}Gate.sb.from('class_groups').delete().eq('id',g.id).then(done,done);};
        r.appendChild(e1);r.appendChild(e2);sec.appendChild(r);
      });
      var nb=el('button','ag-btn',T('gNew'));nb.type='button';nb.onclick=function(){edit={id:null,name:'',members:new Set()};refresh();};
      var a2=el('div','ag-acts');a2.appendChild(nb);sec.appendChild(a2);
    }
    (host||w).appendChild(sec);
  }
  refresh();
}
window.Agenda={mount:mount,admin:admin};
})();
