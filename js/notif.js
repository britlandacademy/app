/* Britland v2.1.23: Botão do Leo na barra superior + Leo Flutuante 60fps (EN & ES) + Central de Notificações. */
(function(){
'use strict';
var ICONS={
  pay:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  makeup:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  exam:'<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5-1.5-7.5"/>',
  credit:'<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M3 6.5h18V9H3zM12 6.5C10 3 6.5 3.5 7.2 5.8 7.6 7 12 6.5 12 6.5zM12 6.5c2-3.500 5.500-3 4.800-.7C16.400 7 12 6.5 12 6.5z"/>',
  promo:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.200"/>',
  msg:'<path d="M5 18l-1.500 3 4-1.500M5 18C3.700 16.700 3 15 3 13c0-4.400 4-8 9-8s9 3.600 9 8-4 8-9 8c-1.500 0-2.900-.3-4-.9"/>',
  tips:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>'
};
var TX={
  title:{en:'Notifications',pt:'Notificações',es:'Notificaciones'},
  all:{en:'Mark all as read',pt:'Marcar tudo como lido',es:'Marcar todo como leído'},
  empty:{en:'You are all caught up.',pt:'Tudo em dia por aqui.',es:'Todo al día.'},
  close:{en:'Close',pt:'Fechar',es:'Cerrar'},
  bell:{en:'Leo & Notifications',pt:'Leo e Notificações',es:'Leo y Notificaciones'},
  today:{en:'Today',pt:'Hoje',es:'Hoy'},
  yday:{en:'Yesterday',pt:'Ontem',es:'Ayer'},
  ago:{en:'{n} days ago',pt:'há {n} dias',es:'hace {n} días'},
  offer:{en:'Offer',pt:'Promoção',es:'Oferta'},
  notice:{en:'Notice',pt:'Aviso',es:'Aviso'},
  openChat:{en:'Open chat',pt:'Abrir chat',es:'Abrir chat'},
  sleep:{en:'Sleep',pt:'Dormir',es:'Dormir'},
  unreadTag:{en:'Unread notice',pt:'Aviso não lido',es:'Aviso sin leer'},
  leoReady:{en:'Leo',pt:'Leo',es:'Leo'},
  greet:{en:'Hi! All caught up here. Want to chat or ask a question?',pt:'Oi! Tudo em dia por aqui. Quer conversar ou tirar uma dúvida?',es:'¡Hola! Todo al día por aquí. ¿Quieres charlar o hacer una pregunta?'},
  markRead:{en:'Mark read',pt:'Marcar lida',es:'Marcar leída'},
  seeAll:{en:'See all ({n})',pt:'Ver todos ({n})',es:'Ver todos ({n})'},
  flingHint:{en:'Fling up to sleep',pt:'Jogue pra cima para dormir',es:'Lanza arriba para dormir'},
  okReact:{en:'Nice job!',pt:'Mandou bem!',es:'¡Muy bien!'},
  errReact:{en:'Almost there — try again!',pt:'Quase lá — tente de novo!',es:'¡Casi — inténtalo otra vez!'}
};
function lang(es){var l=window.I18N&&window.I18N.lang;return l==='pt'||l==='es'||l==='en'?l:(es?'es':'en');}
function t(k,L,o){var s=(TX[k]||{})[L]||(TX[k]||{}).en||k;if(o)Object.keys(o).forEach(function(x){s=s.replace('{'+x+'}',o[x]);});return s;}
var L2='en';
function money(cur,a){var n=Number(a||0).toFixed(2);return(cur==='BRL'?'R$ ':'€')+(L2==='pt'||cur==='BRL'?n.replace('.',','):n);}
function fdate(d){var p=String(d||'').slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]:'';}
function render(n,L){
  var i=n.info||{};
  if(n.kind==='pay')return{t:'Pagamento atrasado',b:'A mensalidade de '+fdate(i.due)+' está em aberto. Abra Pagamentos para regularizar.'};
  if(n.kind==='makeup'){var one=Number(i.n)===1;return{
    en:{t:'Make-up class available',b:'You have '+i.n+(one?' class':' classes')+' to make up. Choose a time in Schedule.'},
    pt:{t:'Aula para repor',b:'Você tem '+i.n+(one?' aula':' aulas')+' para repor. Escolha um horário na Agenda.'},
    es:{t:'Clase para reponer',b:'Tienes '+i.n+(one?' clase':' clases')+' para reponer. Elige un horario en la Agenda.'}}[L];}
  if(n.kind==='exam')return{
    en:{t:'Stage '+i.stage+' exam released',b:'Your teacher released the exam. You can start whenever you are ready.'},
    pt:{t:'Prova do Stage '+i.stage+' liberada',b:'Seu professor liberou a prova. Você pode começar quando estiver pronto.'},
    es:{t:'Examen de la Etapa '+i.stage+' liberado',b:'Tu profesor liberó el examen. Puedes empezar cuando estés listo.'}}[L];
  if(n.kind==='credit')return{
    en:{t:'Referral credit: '+money(i.cur,i.amount),b:'Your friend joined. The credit will be applied to your next payment.'},
    pt:{t:'Crédito de indicação: '+money(i.cur,i.amount),b:'Seu amigo entrou. O crédito será aplicado no seu próximo pagamento.'},
    es:{t:'Crédito por referido: '+money(i.cur,i.amount),b:'Tu amigo se unió. El crédito se aplicará en tu próximo pago.'}}[L];
  if(n.kind==='referral'){var w=i.name;return{
    en:{t:'Your referral joined the Britland family!',b:(w?w+' is':'Your friend is')+' now studying with us, thanks to you.'},
    pt:{t:'Sua indicação entrou para a família Britland!',b:(w||'Seu amigo')+' agora estuda com a gente, graças a você.'},
    es:{t:'¡Tu referido ya es parte de la familia Britland!',b:(w||'Tu amigo')+' ahora estudia con nosotros, gracias a ti.'}}[L];}
  if(n.kind==='tips'){var k=+i.n||0;return{
    en:{t:'Your weekly tips are here',b:k?k+' tips for next week: tap to read them.':'Your weekly report is ready: tap to read it.'},
    pt:{t:'Suas dicas da semana chegaram',b:k?k+' dicas para a próxima semana: toque para ler.':'Seu relatório da semana está pronto: toque para ler.'},
    es:{t:'Tus consejos de la semana llegaron',b:k?k+' consejos para la próxima semana: toca para leerlos.':'Tu informe de la semana está listo: toca para leerlo.'}}[L];}
  if(n.kind==='stage')return{
    en:{t:'Stage '+i.stage+' unlocked',b:'Your teacher opened Stage '+i.stage+' for you.'},
    pt:{t:'Stage '+i.stage+' liberado',b:'Seu professor liberou o Stage '+i.stage+' para você.'},
    es:{t:'Etapa '+i.stage+' desbloqueada',b:'Tu profesor abrió la Etapa '+i.stage+' para ti.'}}[L];
  if(n.kind==='cert')return{
    en:{t:'Certificate available',b:'Your Stage '+i.stage+' certificate is ready. Open My Profile to see it.'},
    pt:{t:'Certificado disponível',b:'Seu certificado do Stage '+i.stage+' está pronto. Abra Meu Perfil para ver.'},
    es:{t:'Certificado disponible',b:'Tu certificado de la Etapa '+i.stage+' está listo. Abre Mi Perfil para verlo.'}}[L];
  if(n.kind==='lessons')return{
    en:{t:'New exercises available',b:'Your lesson plan opened exercises up to Lesson '+i.upto+'.'},
    pt:{t:'Novos exercícios disponíveis',b:'Seu plano de aula liberou exercícios até a Lição '+i.upto+'.'},
    es:{t:'Nuevos ejercicios disponibles',b:'Tu plan de clase abrió ejercicios hasta la Lección '+i.upto+'.'}}[L];
  if(n.kind==='push'){
    var k2=i.k,hm=i.at?new Date(i.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'';
    var P={
      lesson1h:{en:['Class starting soon','Your class starts in 1 hour'+(hm?' ('+hm+')':'')+'.'],pt:['Aula daqui a pouco','Sua aula começa em 1 hora'+(hm?' ('+hm+')':'')+'.'],es:['Clase en breve','Tu clase empieza en 1 hora'+(hm?' ('+hm+')':'')+'.']},
      lessonday:{en:['Class tomorrow','Reminder: you have a class tomorrow'+(hm?' at '+hm:'')+'.'],pt:['Aula amanhã','Lembrete: você tem aula amanhã'+(hm?' às '+hm:'')+'.'],es:['Clase mañana','Recordatorio: tienes clase mañana'+(hm?' a las '+hm:'')+'.']},
      newlesson:{en:['New lesson unlocked','Lesson '+(i.ref||'')+' is ready for you.'],pt:['Nova lição liberada','A Lição '+(i.ref||'')+' está pronta para você.'],es:['Nueva lección desbloqueada','La Lección '+(i.ref||'')+' está lista para ti.']},
      streak:{en:['Your streak is at risk','Study for 5 minutes today to keep your '+(i.n||'')+'-day streak.'],pt:['Sua sequência está em risco','Estude 5 minutos hoje para manter sua sequência de '+(i.n||'')+' dias.'],es:['Tu racha está en riesgo','Estudia 5 minutos hoy para mantener tu racha de '+(i.n||'')+' días.']},
      idle:{en:['We miss you','Come back and continue where you left off.'],pt:['Sentimos sua falta','Volte e continue de onde parou.'],es:['Te extrañamos','Vuelve y continúa donde lo dejaste.']},
      pay:{en:['Payment due soon','Your monthly fee is due in 2 days.'],pt:['Mensalidade vence em breve','Sua mensalidade vence em 2 dias.'],es:['Pago próximo','Tu mensualidad vence en 2 días.']},
      rank:{en:['Streak ranking','Someone passed you in the streak ranking.'],pt:['Ranking de sequência','Alguém passou você no ranking de sequência.'],es:['Ranking de racha','Alguien te superó en el ranking de racha.']},
      grade:{en:['Exam result','Your exam result is out.'],pt:['Resultado da prova','O resultado da sua prova saiu.'],es:['Resultado del examen','El resultado de tu examen salió.']},
      birthday:{en:['Happy birthday!','Have a wonderful day.'],pt:['Feliz aniversário!','Tenha um ótimo dia.'],es:['¡Feliz cumpleaños!','Que tengas un gran día.']}
    }[k2];
    if(P){var v=P[k2==='pay'?'pt':L]||P.en;return{t:v[0],b:v[1]};}
  }
  return{t:n.title||t(n.kind==='promo'?'offer':'notice',L),b:n.body||''};
}
function iconOf(n){var k=n.kind==='push'?(n.info||{}).k:n.kind;
  return {referral:'credit',stage:'exam',cert:'exam',lessons:'makeup',lesson1h:'makeup',lessonday:'makeup',newlesson:'exam',grade:'exam',streak:'promo',pay:'pay',birthday:'credit'}[k]||(ICONS[k]?k:'msg');}
function when(d,L){var days=Math.floor((Date.now()-new Date(d).getTime())/864e5);return days<=0?t('today',L):days===1?t('yday',L):days<30?t('ago',L,{n:days}):fdate(new Date(d).toISOString());}
function svg(k){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[k]+'</svg>';}

var CSS=''
+'.g-bar:has(.n-bell):not([style*="display: none"]):not([style*="display:none"]){display:flex!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;padding-left:10px!important;padding-right:10px!important}.g-bar:has(.n-bell) .g-home{order:1;flex:none;font-size:0!important;gap:0!important;width:36px;height:36px;min-height:36px!important;padding:0!important;justify-content:center;border-radius:50%}.g-bar:has(.n-bell) .g-home svg{width:20px;height:20px}.g-bar:has(.n-bell) .g-logoc{order:2;position:static!important;left:auto!important;top:auto!important;transform:none!important;margin:0 auto!important;display:inline-flex!important;align-items:center;gap:6px;min-width:0;flex:0 1 auto;overflow:hidden}.g-bar:has(.n-bell) .g-logoc img{height:24px;width:auto;flex:none}.g-bar:has(.n-bell) .g-name{order:3;flex:0 1 auto;font-size:.86rem;margin-right:2px}.g-bar:has(.n-bell) .n-bell{order:4;margin-left:0!important}.g-bar:has(.n-bell) .g-um{order:5;flex:none}@media(max-width:680px){.g-bar:has(.n-bell){gap:6px!important;padding-left:8px!important;padding-right:8px!important}.g-bar:has(.n-bell) .g-name{display:none!important}.g-bar:has(.n-bell) .n-bell{width:36px!important;height:36px!important;min-height:36px!important}.g-bar:has(.n-bell) .n-bell img{width:30px;height:30px}.g-bar:has(.n-bell) .g-logoc{gap:5px}.g-bar:has(.n-bell) .g-logoc img{height:22px}}@media(max-width:360px){.g-bar:has(.n-bell) .g-logoc .blwm{display:none!important}}.n-bell{position:relative;flex:none;margin-left:2px;width:38px;height:38px;min-height:38px;padding:0;border-radius:50%;background:#FFF9EB!important;border:2px solid #C8A24A;display:grid;place-items:center;cursor:pointer;z-index:2;transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s ease,background .2s ease;box-shadow:0 4px 12px rgba(20,34,59,.22)}'
+'.n-bell.n-leo-on{background:#132a5a!important;box-shadow:0 0 0 3px rgba(200,162,74,.32),0 6px 16px rgba(20,34,59,.28)}'
+'.n-bell img{width:34px;height:34px;border-radius:50%;object-fit:contain;pointer-events:none}'
+'.n-bell svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.n-bell i{position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;padding:0 4px;border-radius:999px;background:#d93829;color:#fff;font:800 11px/19px system-ui,sans-serif;text-align:center;border:2px solid #132a5a;font-style:normal}'
+'.n-bell i[hidden]{display:none}'
+'.n-bell .n-zz{position:absolute;bottom:-3px;right:-3px;font:700 9px/1 system-ui,sans-serif;background:#14223B;color:#F4E6C3;padding:2px 4px;border-radius:999px;border:1.5px solid #FAF7F0;transition:opacity .2s}'
+'.n-bell.n-leo-on .n-zz{opacity:0}'
+'.n-bell.ring{animation:nring .9s ease}'
+'@keyframes nring{0%,100%{transform:scale(1)}25%{transform:scale(1.12) rotate(-8deg)}55%{transform:scale(1.12) rotate(8deg)}}'
/* Full notifications overlay (kept for "See all" and leo.html) */
+'.n-ov{position:fixed;inset:0;z-index:99990;background:var(--bg,#faf7f0);overflow-y:auto;padding:20px 16px 40px}'
+'.n-in{max-width:620px;margin:0 auto}'
+'.n-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}'
+'.n-top h1{margin:0;font-size:1.35rem;color:var(--ink,#14223B)}'
+'.n-mark{border:1px solid var(--line,#e2d9c6);background:var(--card,#fff);color:var(--ink,#14223B);border-radius:999px;padding:7px 13px;font-size:.82rem;font-weight:700;cursor:pointer}'
+'.n-it{position:relative;width:100%;text-align:left;display:flex;align-items:flex-start;gap:12px;padding:13px 14px;margin-bottom:10px;border-radius:16px;border:1px solid var(--line,#e2d9c6);background:var(--card,#fff);color:var(--ink,#14223B);cursor:pointer}'
+'.n-ic{width:44px;height:44px;border-radius:12px;background:var(--chip,#efe9d9);display:grid;place-items:center;color:#b88a1f;flex:none}'
+'.n-ic svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'
+'.n-it b{display:block;font-size:1rem}.n-it small{display:block;color:var(--muted,#5a6577);font-size:.88rem;line-height:1.35}.n-it .n-w{margin-top:4px;color:#8a6a12;font-size:.78rem;font-weight:700}'
+'.n-dot{position:absolute;top:16px;right:14px;width:10px;height:10px;border-radius:50%;background:#ff3b30}.n-it.rd{opacity:.78}'
+'.n-it.crit{border-color:#b3202a;background:#fbeeee;color:#3a1014}.n-it.crit small{color:#6b2a30}.n-it.crit .n-ic{background:#f4d6d8;color:#b3202a}'
+'.n-empty{text-align:center;color:var(--muted,#5a6577);padding:40px 0}'
/* Floating 60fps Leo Companion */
+'.lf-hint{position:fixed;top:68px;left:50%;transform:translate3d(-50%,-22px,0);z-index:99950;background:rgba(20,34,59,.88);color:#F7ECD6;font:700 0.9062rem/1.2 system-ui,sans-serif;padding:7px 14px;border-radius:999px;border:1px solid rgba(200,162,74,.5);opacity:0;pointer-events:none;transition:transform .22s ease,opacity .2s ease;white-space:nowrap}'
+'.lf-hint.show{opacity:1;transform:translate3d(-50%,0,0)}'
+'.lf-wrap{position:fixed;left:0;top:0;z-index:99960;width:116px;height:124px;touch-action:none;cursor:grab;will-change:transform,opacity;transition:opacity .24s ease;user-select:none;-webkit-user-select:none}'
+'.lf-wrap.hidden{opacity:0;pointer-events:none}'
+'.lf-wrap.dragging{cursor:grabbing;z-index:99980}@media(min-width:768px){.lf-sh{width:76px;height:14px}}'
+'.lf-sh{position:absolute;left:50%;bottom:2px;width:62px;height:12px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(20,34,59,.22) 0%,rgba(20,34,59,0) 72%);transform:translateX(-50%);pointer-events:none;will-change:transform,opacity}'
+'.lf-rig{position:relative;width:116px;height:124px;will-change:transform}'
+'.lf-slot{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);pointer-events:none;transition:opacity 135ms cubic-bezier(.4,0,.2,1);will-change:opacity}'
+'.lf-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none}'
+'.lf-tail{z-index:1;will-change:transform}.lf-body{z-index:2}'
+'.lf-zzz{position:absolute;top:10px;right:-2px;width:38px;height:38px;object-fit:contain;pointer-events:none;opacity:0;z-index:5;transition:opacity .3s ease}'
+'.lf-zzz.show{opacity:1;animation:lfz 2.2s ease-in-out infinite}'
+'@keyframes lfz{0%{transform:translate3d(0,8px,0) scale(.76) rotate(-6deg);opacity:0}30%{opacity:1}100%{transform:translate3d(14px,-22px,0) scale(1.08) rotate(8deg);opacity:0}}'
+'.lf-conf{position:absolute;top:-28px;left:50%;width:116px;height:72px;object-fit:contain;pointer-events:none;opacity:0;z-index:5;transform:translate3d(-50%,10px,0) scale(.6)}'
+'.lf-conf.burst{animation:lfc 1.15s cubic-bezier(.16,1,.3,1) forwards}'
+'@keyframes lfc{0%{opacity:0;transform:translate3d(-50%,16px,0) scale(.5)}22%{opacity:1;transform:translate3d(-50%,-10px,0) scale(1.08)}100%{opacity:0;transform:translate3d(-50%,-32px,0) scale(1.18)}}'
+'.lf-toast{position:fixed;left:0;top:0;z-index:99965;max-width:240px;background:#14223B;color:#fff;padding:9px 13px;border-radius:16px;font:600 0.9375rem/1.35 system-ui,sans-serif;box-shadow:0 10px 26px rgba(20,34,59,.2);border:1.5px solid rgba(200,162,74,.55);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .22s ease;will-change:transform,opacity}'
+'.lf-toast.show{opacity:1;pointer-events:auto}'
+'.lf-toast.notif{background:#FFFDF7;color:#14223B;border-color:#C8A24A}'
+'.lf-bub{position:fixed;left:0;top:0;z-index:99958;width:calc(312px*var(--fs,1));max-width:calc(100vw - 24px);background:#FFFDF9;color:#1B2536;border:1.5px solid #E5DAC4;border-radius:20px;box-shadow:0 20px 44px rgba(20,34,59,.22);overflow:hidden;will-change:transform,opacity;transition:opacity .2s ease;font-family:system-ui,-apple-system,sans-serif}'
+'.lf-bub.closed{opacity:0;pointer-events:none}'
+'.lf-btop{display:flex;align-items:center;justify-content:space-between;padding:9px 12px 7px;background:#F6F0E2;border-bottom:1px solid #EAE0CC}'
+'.lf-btag{font-size:0.875rem;font-weight:800;color:#14223B;display:flex;align-items:center;gap:6px}'
+'.lf-bcnt{background:#D93829;color:#fff;font-size:0.75rem;font-weight:800;padding:1px 6px;border-radius:999px}'
+'.lf-bmin{width:24px;height:24px;border-radius:50%;border:0;background:rgba(20,34,59,.08);color:#14223B;font-size:1.0625rem;font-weight:700;cursor:pointer;display:grid;place-items:center}'
+'.lf-bbody{padding:12px}'
+'.lf-ncard{background:#FBF7ED;border:1px solid #E8DEC8;border-left:3.5px solid #C8A24A;border-radius:14px;padding:10px 11px;margin-bottom:10px;cursor:pointer}'
+'.lf-ncard.crit{border-left-color:#b3202a;background:#fbeeee}'
+'.lf-ntitle{font-size:0.9688rem;font-weight:800;color:#14223B;margin:0 0 3px}'
+'.lf-ntxt{font-size:0.9375rem;color:#1B2536;line-height:1.38;margin:0}'
+'.lf-nfoot{display:flex;align-items:center;justify-content:space-between;margin-top:8px;font-size:0.8125rem;color:#647084;gap:8px}'
+'.lf-nlink{border:0;background:transparent;color:#9A7624;font-size:0.8125rem;font-weight:700;cursor:pointer;padding:0}'
+'.lf-greet{font-size:0.9688rem;line-height:1.44;color:#1B2536;margin:0 0 11px}'
+'.lf-acts{display:grid;grid-template-columns:1.3fr 1fr;gap:8px}'
+'.lf-btn-chat{border:0;border-radius:12px;padding:10px;background:#14223B;color:#fff;font-size:0.9375rem;font-weight:700;cursor:pointer;text-align:center}'
+'.lf-btn-sleep{border:1.5px solid #DFD4BE;border-radius:12px;padding:10px;background:#fff;color:#14223B;font-size:0.9375rem;font-weight:700;cursor:pointer;text-align:center}'+'.lf-bub.ctx{width:min(336px,calc(100vw - 24px))}'+'.lf-cmsgs{max-height:190px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;margin-bottom:8px;padding-right:2px}'+'.lf-cmsg{font-size:0.9375rem;line-height:1.42;padding:8px 10px;border-radius:12px;white-space:pre-wrap;word-break:break-word}'+'.lf-cmsg.leo{background:#fff;border:1px solid #E5DAC4;color:#1B2536;align-self:flex-start;border-bottom-left-radius:4px}'+'.lf-cmsg.me{background:#14223B;color:#fff;align-self:flex-end;border-bottom-right-radius:4px;max-width:86%}'+'.lf-cchips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}'+'.lf-cchip{border:1px solid #DFD4BE;background:#FAF3DE;color:#14223B;border-radius:999px;padding:4px 9px;font-size:0.875rem;font-weight:700;cursor:pointer}'+'.lf-cchip:hover{background:#C8A24A;color:#141005;border-color:#C8A24A}'+'.lf-cform{display:flex;gap:6px;margin-bottom:8px}'+'.lf-cform input{flex:1;min-width:0;min-height:34px;padding:4px 10px;border-radius:999px;border:1.5px solid #DFD4BE;font:inherit;font-size:12.5px;background:#fff;color:#1B2536}'+'.lf-cform button{min-height:34px;padding:0 12px;border-radius:999px;border:0;background:#14223B;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}'+'.lf-cform button:disabled{opacity:.5;cursor:default}'+'.lf-cfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px dashed #E5DAC4}'+'.lf-cfoot button{border:0;background:transparent;color:#7A5600;font-size:11.5px;font-weight:700;cursor:pointer;padding:3px 2px}';

var st={sb:null,es:false,items:[],bell:null,badge:null,ov:null,open:false,L:'en',base:'',isLeoPage:false};
function style(){if(document.getElementById('n-css'))return;var s=document.createElement('style');s.id='n-css';s.textContent=CSS;document.head.appendChild(s);}
function unreadList(){return st.items.filter(function(x){return !x.read_at;});}
function unread(){return unreadList().length;}
function seenKey(){return'bl-nseen';}
function leoImg(name){return st.base+'img/leo/'+name;}

function paintBell(ring){
  if(!st.badge||!st.bell)return;
  var n=unread();st.badge.textContent=n>9?'9+':String(n);st.badge.hidden=!n;
  st.bell.setAttribute('aria-label',t('bell',st.L)+(n?' ('+n+')':''));
  if(ring&&n){st.bell.classList.remove('ring');void st.bell.offsetWidth;st.bell.classList.add('ring');setTimeout(function(){st.bell.classList.remove('ring');},1000);}
}
function persistRead(ids){if(!st.sb)return Promise.resolve();return Promise.resolve(st.sb.rpc('notif_mark_read',{p_ids:ids})).then(function(r){if(r&&r.error){var now=new Date().toISOString();var q=st.sb.from('notifications').update({read_at:now}).is('read_at',null);if(ids&&ids.length)q=q.in('id',ids);return Promise.resolve(q).catch(function(){});}}).catch(function(){});}function go(n){
  var done=function(){if(n.url){toggleList(false);location.href=n.url;}};
  if(!n.read_at){n.read_at=new Date().toISOString();paintBell(false);if(comp)comp.renderBubble();persistRead([n.id]).then(done,done);return;}
  done();
}
function markOneRead(n,keepCard){
  if(!n||n.read_at)return;
  n.read_at=new Date().toISOString();paintBell(false);
  if(!keepCard&&comp)comp.renderBubble();
  persistRead([n.id]);
}
function drawList(){
  var ov=st.ov;if(!ov)return;ov.textContent='';
  var in_=document.createElement('div');in_.className='n-in';in_.setAttribute('data-noi18n','1');
  var top=document.createElement('div');top.className='n-top';
  var h=document.createElement('h1');h.textContent=t('title',st.L);top.appendChild(h);
  var btns=document.createElement('div');btns.style.display='flex';btns.style.gap='8px';
  if(unread()){
    var mk=document.createElement('button');mk.type='button';mk.className='n-mark';mk.textContent=t('all',st.L);
    mk.onclick=function(){st.items.forEach(function(x){x.read_at=x.read_at||new Date().toISOString();});paintBell(false);if(comp)comp.renderBubble();drawList();persistRead(null);};
    btns.appendChild(mk);
  }
  var cl=document.createElement('button');cl.type='button';cl.className='n-mark';cl.textContent=t('close',st.L);
  cl.onclick=function(){toggleList(false);};btns.appendChild(cl);
  top.appendChild(btns);in_.appendChild(top);
  if(!st.items.length){var e=document.createElement('p');e.className='n-empty';e.textContent=t('empty',st.L);in_.appendChild(e);}
  st.items.forEach(function(n){
    var r=render(n,st.L),b=document.createElement('button');b.type='button';b.className='n-it'+(n.crit?' crit':'')+(n.read_at?' rd':'');
    b.innerHTML='<span class="n-ic">'+svg(iconOf(n))+'</span><div><b></b><small></small><small class="n-w"></small></div>'+(n.read_at?'':'<i class="n-dot"></i>');
    b.querySelector('b').textContent=r.t;var sm=b.querySelectorAll('small');sm[0].textContent=r.b;sm[1].textContent=when(n.created_at,n.kind==='pay'?'pt':st.L);
    b.onclick=function(){go(n);};in_.appendChild(b);
  });
  ov.appendChild(in_);
}
function toggleList(v){
  st.open=v==null?!st.open:v;
  if(st.open){
    st.L=lang(st.es);st.ov=document.createElement('div');st.ov.className='n-ov';st.ov.setAttribute('role','dialog');st.ov.setAttribute('aria-label',t('title',st.L));
    document.body.appendChild(st.ov);document.documentElement.style.overflow='hidden';drawList();
  }else if(st.ov){st.ov.remove();st.ov=null;document.documentElement.style.overflow='';}
}

/* =====================================================================
   60FPS FLOATING DRAGGABLE LEO COMPANION (Pure Physics + Tail + Flip)
   ===================================================================== */
var comp=null;
function initCompanion(){
  if(st.isLeoPage||comp)return;
  var META={
    'c-wave':{w:292,h:340},'c-sleep':{w:323,h:230},'c-wake':{w:292,h:352},'c-drag':{w:280,h:340},'c-drag-front':{w:280,h:340},
    'c-worry':{w:298,h:340},'c-wow':{w:289,h:340},'c-book':{w:264,h:340},'c-thumb':{w:294,h:340},
    'c-think':{w:263,h:340},'c-crown':{w:270,h:340},'j2-crouch':{w:246,h:380},'j3-air':{w:246,h:380},'j4-land':{w:246,h:380}
  };
  var TWEAK={'c-sleep':1.02,'c-wake':1.0,'c-drag':0.98,'c-drag-front':0.98,'j2-crouch':0.96,'j3-air':0.96,'j4-land':0.96};
  var ES_SET={'c-book':1,'c-crown':1,'c-sleep':1,'c-think':1,'c-thumb':1,'c-worry':1,'c-wake':1,'c-drag':1,'c-drag-body':1,'c-drag-front':1};
  var TAIL_RIGS={
    'c-drag':{body:'c-drag-body',tail:'c-drag-tail',origin:'64% 66%'},
    'c-wave':{body:'c-wave-body',tail:'c-wave-tail',origin:'32% 81%'}
  };
  var VSCALE=0.3176;
  function srcOf(k){return leoImg((st.es&&ES_SET[k]?k+'-es':k)+'.webp');}

  var hint=document.createElement('div');hint.className='lf-hint';hint.textContent=t('flingHint',st.L);
  var toast=document.createElement('div');toast.className='lf-toast';
  var bub=document.createElement('div');bub.className='lf-bub closed';bub.setAttribute('data-noi18n','1');
  bub.innerHTML='<div class="lf-btop"><span class="lf-btag"></span><button type="button" class="lf-bmin" aria-label="Close">&times;</button></div><div class="lf-bbody"></div>';
  var wrap=document.createElement('div');wrap.className='lf-wrap hidden';wrap.setAttribute('data-noi18n','1');
  wrap.innerHTML='<div class="lf-sh"></div><div class="lf-rig">'
    +'<img class="lf-conf" alt="" src="'+leoImg('p-confetti.webp')+'">'
    +'<img class="lf-zzz" alt="" src="'+leoImg('p-zzz.webp')+'">'
    +'<div class="lf-slot" style="opacity:1"><img class="lf-tail" alt=""><img class="lf-body" alt="Leo"></div>'
    +'<div class="lf-slot" style="opacity:0"><img class="lf-tail" alt=""><img class="lf-body" alt="Leo"></div>'
    +'</div>';
  document.body.appendChild(hint);document.body.appendChild(toast);document.body.appendChild(bub);document.body.appendChild(wrap);

  var sh=wrap.querySelector('.lf-sh'),rig=wrap.querySelector('.lf-rig');
  var zzz=wrap.querySelector('.lf-zzz'),conf=wrap.querySelector('.lf-conf');
  var slEls=wrap.querySelectorAll('.lf-slot');
  var slots=[
    {w:slEls[0],b:slEls[0].querySelector('.lf-body'),t:slEls[0].querySelector('.lf-tail'),r:null},
    {w:slEls[1],b:slEls[1].querySelector('.lf-body'),t:slEls[1].querySelector('.lf-tail'),r:null}
  ];
  var activeIdx=0,curPose='';
  function fillSlot(s,k){
    var m=META[k]||{w:292,h:340},tw=TWEAK[k]||1;
    s.w.style.width=Math.round(m.w*VSCALE*tw)+'px';
    s.w.style.height=Math.round(m.h*VSCALE*tw)+'px';
    var tr=TAIL_RIGS[k]||null;s.r=tr;
    if(tr){s.b.src=srcOf(tr.body);s.t.src=leoImg(tr.tail+'.webp');s.t.style.display='block';s.t.style.transformOrigin=tr.origin;}
    else{s.b.src=srcOf(k);s.t.style.display='none';}
  }
  function setPose(k){
    zzz.classList.toggle('show',k==='c-sleep');
    if(k===curPose)return;curPose=k;
    var ni=activeIdx^1;fillSlot(slots[ni],k);
    slots[ni].w.style.opacity='1';slots[activeIdx].w.style.opacity='0';activeIdx=ni;
  }
  fillSlot(slots[0],'c-sleep');curPose='c-sleep';try{var _pf=new Image();_pf.src=srcOf('c-drag-front');}catch(e){}

  var vis=false,bOpen=false,sleeping=false,dragging=false,trans=false;
  var idleT=null,toastT=null,aTimers=[];
  var vw=window.innerWidth,vh=window.innerHeight,cachedAn=null,cachedBH=185,cachedTW=200,cachedTH=44,lastOy='';
  function dskSc(){return vw>=768?1.30:1;}
  /* student's own size of the floating Leo: pinch starting on him (phone) or Ctrl + wheel over him (computer) */
  var UK='bl-leof-k',UMIN=.8,UMAX=1.7,userK=1;try{var _k=parseFloat(localStorage.getItem(UK));if(_k>=UMIN&&_k<=UMAX)userK=_k;}catch(e){}
  function grow(){return Math.max(0,userK-1)*62*dskSc();}
  var restPos=function(){
    var rb=vw>=768?158:128,bb=vw>=768?170:142;
    return{x:Math.max(12,vw-rb-grow()),y:Math.max(84,vh-bb-grow())};
  };
  var anchorPos=function(){
    if(!st.bell)return{x:vw-96,y:16};
    var r=st.bell.getBoundingClientRect();
    return{x:r.left+r.width/2-58,y:r.top+r.height/2-58};
  };
  var rp=restPos();
  var curX=rp.x,curY=rp.y,tgtX=rp.x,tgtY=rp.y,prevX=curX,prevY=curY;
  var sc=1,tgtSc=1,bubX=16,bubY=100;
  var hop=null,swingA=0,swingV=0,tailA=0,tailV=0,dragFace=1,curFace=1;
  var mState='sleep',mStart=performance.now(),rafId=0,lastF=performance.now();
  function setMotion(s){mState=s;mStart=performance.now();}
  function clrT(){aTimers.forEach(clearTimeout);aTimers=[];}
  function clamp(x,y){
    var m=vw>=768?24:4,rb=vw>=768?148:120,bb=vw>=768?158:128;
    var g=grow();return{x:Math.max(m+g,Math.min(vw-rb-g,x)),y:Math.max(44+g,Math.min(vh-bb-g,y))};
  }

  function startLoop(){if(rafId)return;lastF=performance.now();rafId=requestAnimationFrame(tick);}
  function stopLoop(){if(rafId){cancelAnimationFrame(rafId);rafId=0;}}
  function tick(now){
    if(!vis&&!trans){rafId=0;return;}
    var dt=Math.min(0.04,(now-lastF)/1000);lastF=now;var el=(now-mStart)/1000;
    var fr=dragging?0.45:0.15;
    curX+=(tgtX-curX)*(1-Math.pow(1-fr,dt*60));
    curY+=(tgtY-curY)*(1-Math.pow(1-fr,dt*60));
    sc+=(tgtSc-sc)*(1-Math.pow(0.84,dt*60));
    if(mState==='hop'&&hop){var h=Math.min(1,el/JUMP);curX=tgtX=hop.x0+(hop.x1-hop.x0)*h;curY=tgtY=hop.y0+(hop.y1-hop.y0)*h-hop.up*4*h*(1-h);}
    else if(hop&&(mState==='land'||mState==='lie'||mState==='sleep')){curX=tgtX=hop.x1;curY=tgtY=hop.y1;}
    var vx=(curX-prevX)/Math.max(0.008,dt),vy=(curY-prevY)/Math.max(0.008,dt);
    prevX=curX;prevY=curY;

    if(dragging){
      if(vx<-210)dragFace=-1;else if(vx>210)dragFace=1;
      var tq=Math.max(-22,Math.min(22,-vx*0.036));
      swingV+=((tq-swingA)*135-swingV*11.5)*dt;swingA+=swingV*dt;
      var tt=Math.max(-34,Math.min(34,-vx*0.065-vy*0.032));
      tailV+=((tt-tailA)*74-tailV*6.2)*dt;tailA+=tailV*dt;
    }else{
      swingV+=(-swingA*185-swingV*16.5)*dt;swingA+=swingV*dt;
      var calm=Math.sin(now*0.0026)*3.2;
      tailV+=((calm-tailA)*65-tailV*7.8)*dt;tailA+=tailV*dt;
    }
    for(var i=0;i<2;i++){if(slots[i].r)slots[i].t.style.transform='rotate('+tailA.toFixed(2)+'deg)';}

    var dy=0,sx=1,sy=1,rot=swingA,oy='92%',shS=1,shO=1;
    if(mState==='drag'){oy='12%';shS=0.62;shO=0.3;}
    else if(mState==='dropLand'){
      if(el<0.24){var p=el/0.24;dy=-18*(1-p*p);sy=1+(1-p)*0.08;sx=1-(1-p)*0.06;shS=0.72+p*0.28;shO=0.45+p*0.55;}
      else if(el<0.56){var p2=(el-0.24)/0.32,dc=Math.exp(-p2*4.5),sq=Math.sin(p2*Math.PI*1.4)*dc;sy=1-sq*0.16;sx=1+sq*0.14;dy=Math.max(0,sq*4);shS=1+Math.max(0,sq*0.16);}
      else setMotion('idle');
    }else if(mState==='sleep'){
      var b=Math.sin(now*0.0024);sx=1+b*0.022;sy=1-b*0.02;shO=0.9;
    }else if(mState==='crouch'){
      var pc=Math.min(1,el/0.13);sy=1-pc*0.14;sx=1+pc*0.12;
    }else if(mState==='hop'){
      var h2=Math.min(1,el/JUMP),st2=Math.abs(1-2*h2)*0.09;sy=1+st2;sx=1-st2*0.7;shO=0;
    }else if(mState==='land'){
      var pl=Math.min(1,el/0.34),sq2=Math.sin(pl*Math.PI);sy=1-sq2*0.18;sx=1+sq2*0.15;
    }else if(mState==='lie'){
      var pd=Math.min(1,el/0.36),eo=1-Math.pow(1-pd,3);sy=1+(1-eo)*0.22;sx=1-(1-eo)*0.14;
    }else if(mState==='wake'){
      var pw=Math.min(1,el/0.85),wv=Math.sin(pw*Math.PI);dy=-wv*5;sy=1+wv*0.055;sx=1-wv*0.03;
    }else if(mState==='jump'){
      if(el<0.12){var pj=el/0.12;sy=1-pj*0.14;sx=1+pj*0.12;dy=pj*4;}
      else if(el<0.56){var pj2=(el-0.12)/0.44,arc=4*pj2*(1-pj2);dy=-arc*42;var sr=Math.abs(1-2*pj2)*0.09;sy=1+sr;sx=1-sr*0.7;shS=1-arc*0.45;shO=1-arc*0.55;}
      else if(el<0.78){var pj3=(el-0.56)/0.22,sqj=Math.sin(pj3*Math.PI);sy=1-sqj*0.13;sx=1+sqj*0.11;dy=sqj*3;}
      else setMotion('idle');
    }else if(mState==='worry'){
      rot+=Math.sin(el*26)*5.5*Math.exp(-el*4.5);if(el>0.7)setMotion('idle');
    }else{
      var bi=Math.sin(now*0.0028);dy=-Math.sin(now*0.002)*2;sy=1+bi*0.012;sx=1-bi*0.009;
    }
    curFace+=(dragFace-curFace)*(1-Math.pow(0.68,dt*60));
    var fx=curFace,absFx=Math.abs(fx),rotY=0,effSx=sx;
    if(dragging&&absFx<0.42){
      if(curPose!=='c-drag-front')setPose('c-drag-front');
      var tp=fx/0.42,mid=1-Math.abs(tp);
      rotY=tp*24;
      effSx=sx*(0.93+0.07*mid);
      sy*=(1+0.045*mid);
      dy-=3*mid;
    }else{
      if(dragging&&curPose==='c-drag-front')setPose('c-drag');
      var fSign=fx<0?-1:1;
      var mag=dragging?Math.min(1,0.74+0.26*Math.max(0,(absFx-0.42)/0.58)):(absFx<0.08?0.08:absFx);
      rotY=dragging?fSign*(1-mag)*46:0;
      effSx=sx*fSign*mag;
    }
    var fSc=sc*dskSc()*userK;
    wrap.style.transform='translate3d('+curX.toFixed(1)+'px,'+curY.toFixed(1)+'px,0) scale('+fSc.toFixed(3)+')';
    if(oy!==lastOy){lastOy=oy;rig.style.transformOrigin='50% '+oy;}
    rig.style.transform='perspective(520px) translate3d(0,'+dy.toFixed(1)+'px,0) rotate('+rot.toFixed(2)+'deg) rotateY('+rotY.toFixed(1)+'deg) scale('+effSx.toFixed(4)+','+sy.toFixed(4)+')';
    sh.style.transform='translateX(-50%) scale('+shS.toFixed(3)+')';sh.style.opacity=shO.toFixed(2);

    if(!dragging&&bOpen){
      var bw=bub.offsetWidth||312,bh=cachedBH;
      var tbx=Math.max(12,Math.min(vw-bw-12,curX+58-bw/2));
      var tby=curY-bh-(vw>=768?26:10);if(tby<68)tby=Math.min(vh-bh-12,curY+(vw>=768?152:122));
      bubX+=(tbx-bubX)*(1-Math.pow(0.74,dt*60));bubY+=(tby-bubY)*(1-Math.pow(0.74,dt*60));
      bub.style.transform='translate3d('+bubX.toFixed(1)+'px,'+bubY.toFixed(1)+'px,0) scale(1)';
    }
    if(!dragging&&toast.classList.contains('show')){
      var tw=cachedTW,th=cachedTH;
      var tx_=Math.max(12,Math.min(vw-tw-12,curX+58-tw/2));
      var ty_=curY-th-(vw>=768?26:10);if(ty_<68)ty_=curY+(vw>=768?152:122);
      toast.style.transform='translate3d('+tx_.toFixed(1)+'px,'+ty_.toFixed(1)+'px,0)';
    }
    rafId=requestAnimationFrame(tick);
  }

  /* Leo never dozes off by himself: only a fling upwards (or the sleep button) sends him to sleep */
  function resetIdle(){clearTimeout(idleT);}
  var ctxBusy=false,ctxExplicitNode=null;
  function hasExCtx(){return !!(window.BL_LEO_CTX&&BL_LEO_CTX.hasContext&&BL_LEO_CTX.hasContext());}
  function renderCtxBubble(autoAsk){
    var ctx=BL_LEO_CTX.getContext(ctxExplicitNode);
    ctxExplicitNode=null;
    bub.classList.add('ctx');
    var tag=bub.querySelector('.lf-btag'),body=bub.querySelector('.lf-bbody');
    body.textContent='';
    var parts=[ctx.lesson,ctx.secTotal?('Seção '+ctx.secIdx+'/'+ctx.secTotal):'',ctx.focus?('Questão '+ctx.focus.index):''].filter(Boolean);
    tag.textContent=parts.join(' · ')||'Leo · Exercício';

    var msgs=document.createElement('div');msgs.className='lf-cmsgs';
    function addM(who,txt){
      var d=document.createElement('div');d.className='lf-cmsg '+who;d.textContent=txt;
      msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;
      cachedBH=bub.offsetHeight||240;
      return d;
    }
    var f=ctx.focus,nBad=ctx.badItems?ctx.badItems.length:0;
    if(f&&f.bad){
      setPose('c-worry');
      addM('leo','Vi que você errou a questão '+f.index+(f.given?' (respondeu "'+f.given+'")':'')+(nBad>1?' — e há '+nBad+' erros nesta seção':'')+'. Quer que eu explique por quê?');
    }else if(nBad>0){
      setPose('c-worry');
      addM('leo','Vi que você errou '+(nBad===1?'a questão '+ctx.badItems[0].index:nBad+' questões nesta seção (como a '+ctx.badItems[0].index+')')+'. Quer que eu explique o que aconteceu?');
    }else if(ctx.total>0&&ctx.okCount===ctx.total){
      setPose('c-thumb');
      addM('leo','Você acertou todas as '+ctx.total+' questões desta seção! Quer revisar a regra ou tirar alguma dúvida?');
    }else if(f){
      setPose('c-book');
      addM('leo','Estou acompanhando esta seção com você (foco na questão '+f.index+(f.given?', onde você colocou "'+f.given+'"':'')+'). Como posso ajudar?');
    }else{
      setPose('c-book');
      addM('leo','Estou vendo esta seção com você'+(ctx.exTitle?' ('+ctx.exTitle+')':'')+'. Em qual questão ou regra posso ajudar?');
    }

    var chips=document.createElement('div');chips.className='lf-cchips';
    var clist=nBad>0
      ? ['Por que errei?','Qual é a regra desta seção?','Me dê outro exemplo']
      : ['Me dê uma dica sem dar a resposta','Qual regra se aplica aqui?','Me dê um exemplo'];
    var form=document.createElement('form');form.className='lf-cform';
    var inp=document.createElement('input');inp.type='text';inp.placeholder='Pergunte ao Leo…';inp.autocomplete='off';
    var sbtn=document.createElement('button');sbtn.type='submit';sbtn.textContent='Enviar';
    form.appendChild(inp);form.appendChild(sbtn);

    function askCtx(q){
      if(ctxBusy||!q)return;
      var curCtx=BL_LEO_CTX.getContext();
      if(curCtx.total||curCtx.exTitle)ctx=curCtx;
      addM('me',q);
      if(!st.sb||!st.sb.functions){addM('leo','Não consegui conectar ao Leo agora.');return;}
      ctxBusy=true;sbtn.disabled=true;setPose('c-think');
      var wt=addM('leo','Leo está pensando…');
      st.sb.functions.invoke('leo-chat',{body:{text:BL_LEO_CTX.buildPrompt(q,ctx),mode:'duvida'}}).then(function(r){
        wt.remove();
        var d=r&&r.data;
        if(d&&d.ok&&d.reply){addM('leo',d.reply);setPose('c-book');}
        else{addM('leo','Não consegui responder agora. Tente novamente em instantes.');setPose('c-worry');}
      },function(){
        wt.remove();addM('leo','Não consegui responder agora. Tente novamente em instantes.');setPose('c-worry');
      }).then(function(){ctxBusy=false;sbtn.disabled=false;resetIdle();});
    }

    clist.forEach(function(lb){
      var b=document.createElement('button');b.type='button';b.className='lf-cchip';b.textContent=lb;
      b.onclick=function(){askCtx(lb);};
      chips.appendChild(b);
    });
    form.onsubmit=function(e){e.preventDefault();var v=inp.value.trim();if(!v)return;inp.value='';askCtx(v);};

    var foot=document.createElement('div');foot.className='lf-cfoot';
    var u=unreadList();
    if(u.length){
      var nb=document.createElement('button');nb.type='button';nb.textContent='Avisos ('+u.length+')';
      nb.onclick=function(){toggleBubble(false,true);toggleList(true);};
      foot.appendChild(nb);
    }else{
      var sp=document.createElement('span');sp.style.fontSize='11px';sp.style.color='#647084';sp.textContent='Leo contextualizado';
      foot.appendChild(sp);
    }
    var bs=document.createElement('button');bs.type='button';bs.textContent=t('sleep',lang(st.es));
    bs.onclick=function(){dismiss();};
    foot.appendChild(bs);

    body.appendChild(msgs);body.appendChild(chips);body.appendChild(form);body.appendChild(foot);
    cachedBH=bub.offsetHeight||260;
    if(autoAsk)askCtx(autoAsk);
  }
  function renderBubble(autoAsk){
    if(hasExCtx()){renderCtxBubble(autoAsk);return;}
    bub.classList.remove('ctx');
    var L=lang(st.es),u=unreadList(),cnt=u.length;
    var tag=bub.querySelector('.lf-btag'),body=bub.querySelector('.lf-bbody');
    body.textContent='';
    if(cnt>0){
      var n=u[0],r=render(n,L);
      tag.innerHTML=t('unreadTag',L)+' <span class="lf-bcnt">'+(cnt>9?'9+':cnt)+'</span>';
      var card=document.createElement('div');card.className='lf-ncard'+(n.crit?' crit':'');
      var nt=document.createElement('div');nt.className='lf-ntitle';nt.textContent=r.t;
      var nb=document.createElement('p');nb.className='lf-ntxt';nb.textContent=r.b;
      var nf=document.createElement('div');nf.className='lf-nfoot';
      var tm=document.createElement('span');tm.textContent=when(n.created_at,n.kind==='pay'?'pt':L);
      var mk=document.createElement('button');mk.type='button';mk.className='lf-nlink';mk.textContent=t('markRead',L);
      mk.onclick=function(e){e.stopPropagation();markOneRead(n);};
      nf.appendChild(tm);nf.appendChild(mk);
      if(cnt>1){
        var sa=document.createElement('button');sa.type='button';sa.className='lf-nlink';sa.textContent=t('seeAll',L,{n:cnt});
        sa.onclick=function(e){e.stopPropagation();toggleBubble(false,true);toggleList(true);};
        nf.appendChild(sa);
      }
      card.appendChild(nt);card.appendChild(nb);card.appendChild(nf);
      card.onclick=function(){go(n);};
      body.appendChild(card);
    }else{
      tag.textContent=t('leoReady',L);
      var gp=document.createElement('p');gp.className='lf-greet';gp.textContent=t('greet',L);
      body.appendChild(gp);
    }
    var acts=document.createElement('div');acts.className='lf-acts';
    var bc=document.createElement('button');bc.type='button';bc.className='lf-btn-chat';bc.textContent=t('openChat',L);
    bc.onclick=function(){location.href=st.base+'leo.html'+(st.es?'?es=1':'');};
    var bs=document.createElement('button');bs.type='button';bs.className='lf-btn-sleep';bs.textContent=t('sleep',L);
    bs.onclick=function(){dismiss();};
    acts.appendChild(bc);acts.appendChild(bs);body.appendChild(acts);
  }
  function toggleBubble(force,silent){
    bOpen=typeof force==='boolean'?force:!bOpen;
    if(bOpen){renderBubble();cachedBH=bub.offsetHeight||185;hideToast();var _u0=unreadList()[0];if(_u0){aTimers.push(setTimeout(function(){if(bOpen&&_u0&&!_u0.read_at)markOneRead(_u0,true);},1200));}if(sleeping){sleeping=false;setPose('c-wave');setMotion('idle');}}
    bub.classList.toggle('closed',!bOpen);
    if(!silent)resetIdle();
  }
  function showToast(txt,isNotif,ms){
    clearTimeout(toastT);toast.textContent=txt;toast.className='lf-toast show'+(isNotif?' notif':'');cachedTW=toast.offsetWidth||200;cachedTH=toast.offsetHeight||44;
    toastT=setTimeout(hideToast,ms||3600);
  }
  function hideToast(){toast.classList.remove('show');}
  toast.onclick=function(){hideToast();toggleBubble(true);};
  bub.querySelector('.lf-bmin').onclick=function(){toggleBubble(false);};

  function summon(){
    clrT();trans=true;sleeping=true;vis=true;renderBubble();
    var an=anchorPos(),rp2=restPos();
    curX=an.x;curY=an.y;sc=0.28;tgtSc=1;tgtX=rp2.x;tgtY=rp2.y;dragFace=1;curFace=1;
    setPose('c-sleep');setMotion('sleep');
    wrap.classList.remove('hidden');if(st.bell)st.bell.classList.add('n-leo-on');
    startLoop();
    aTimers.push(setTimeout(function(){setPose('c-wake');setMotion('wake');},520));
    aTimers.push(setTimeout(function(){sleeping=false;trans=false;setPose('c-wave');setMotion('idle');if(!hasExCtx())toggleBubble(true);dodgeUI(null,null,true);resetIdle();},1300));
  }
  /* Leo goes to sleep: jumps onto the bell button, lands, lies down, sleeps and zooms out */
  var JSC=0.62,JUMP=0.62;
  function perch(){ /* wrap position that puts Leo's feet (and his scale origin) on top of the bell */
    var k=dskSc()*JSC,cx=vw-38,top=62;
    if(st.bell){var r=st.bell.getBoundingClientRect();cx=r.left+r.width/2;top=r.top;}
    top=Math.max(top,Math.round(124*k*0.8));
    return{x:cx-58,y:top+3-62-60*k};
  }
  function dismiss(){
    if(!vis||trans)return;
    clrT();clearTimeout(idleT);trans=true;sleeping=false;toggleBubble(false,true);hideToast();
    var sd=new Date();try{localStorage.setItem('bl-leo-slept',sd.getFullYear()+'-'+('0'+(sd.getMonth()+1)).slice(-2)+'-'+('0'+sd.getDate()).slice(-2));}catch(e){} /* no more chats from him today */
    dragFace=1;setPose('j2-crouch');setMotion('crouch');
    aTimers.push(setTimeout(function(){
      var to=perch();hop={x0:curX,y0:curY,x1:to.x,y1:to.y,up:Math.max(60,Math.min(140,Math.abs(curY-to.y)*0.25))};
      tgtSc=JSC;setPose('j3-air');setMotion('hop');
    },130));
    aTimers.push(setTimeout(function(){setPose('j4-land');setMotion('land');},130+JUMP*1000));
    aTimers.push(setTimeout(function(){setPose('c-sleep');setMotion('lie');},1130));
    aTimers.push(setTimeout(function(){setMotion('sleep');},1500));
    aTimers.push(setTimeout(function(){tgtSc=0;wrap.style.opacity='0';},2500));
    aTimers.push(setTimeout(finishHide,2900));
  }
  function finishHide(){
    vis=false;sleeping=false;trans=false;hop=null;wrap.classList.add('hidden');wrap.style.opacity='';
    if(st.bell)st.bell.classList.remove('n-leo-on');
    stopLoop();
  }
  function ensureVisible(cb){
    if(!vis){var rp2=restPos();curX=tgtX=rp2.x;curY=tgtY=rp2.y;sc=tgtSc=1;vis=true;wrap.classList.remove('hidden');if(st.bell)st.bell.classList.add('n-leo-on');startLoop();}
    sleeping=false;toggleBubble(false,true);cb();resetIdle();
  }
  function react(type,msg,silent){
    if(trans&&vis)return;
    var L=lang(st.es);
    if(silent&&(type==='correct'||type==='wrong')){
      if(!vis||sleeping||dragging||trans)return;
      clrT();toggleBubble(false,true);hideToast();
      if(type==='correct'){
        setPose('j2-crouch');setMotion('jump');
        aTimers.push(setTimeout(function(){setPose('j3-air');conf.classList.remove('burst');void conf.offsetWidth;conf.classList.add('burst');},120));
        aTimers.push(setTimeout(function(){setPose('j4-land');},540));
        aTimers.push(setTimeout(function(){setPose('c-crown');},740));
        aTimers.push(setTimeout(function(){setPose('c-wave');resetIdle();},2100));
      }else{
        setPose('c-worry');setMotion('worry');
        aTimers.push(setTimeout(function(){setPose('c-book');},500));
        aTimers.push(setTimeout(function(){setPose('c-wave');resetIdle();},2000));
      }
      return;
    }
    ensureVisible(function(){
      clrT();
      if(type==='correct'){
        setPose('j2-crouch');setMotion('jump');
        aTimers.push(setTimeout(function(){setPose('j3-air');conf.classList.remove('burst');void conf.offsetWidth;conf.classList.add('burst');},120));
        aTimers.push(setTimeout(function(){setPose('j4-land');},540));
        aTimers.push(setTimeout(function(){setPose('c-crown');if(msg)showToast(msg,false,3200);},740));
      }else if(type==='wrong'){
        setPose('c-worry');setMotion('worry');
        aTimers.push(setTimeout(function(){setPose('c-book');if(msg)showToast(msg,false,3600);},500));
      }else if(type==='notif'){
        setPose('c-wow');setMotion('dropLand');
        showToast(msg||t('unreadTag',L),true,4500);
        aTimers.push(setTimeout(function(){setPose('c-wave');},850));
      }
    });
  }

  // Pointer Drag + Directional Flip + Upward Fling-to-Sleep + Jump-Landing
  var pDown=false,sPX=0,sPY=0,sLX=0,sLY=0,samples=[];
  /* pinch: first finger on Leo, second one anywhere. It never counts as a drag */
  var pid=null,pts={},pin=null;
  function setK(v){userK=Math.min(UMAX,Math.max(UMIN,v));try{localStorage.setItem(UK,String(userK));}catch(e){}var p=clamp(tgtX,tgtY);tgtX=p.x;tgtY=p.y;}
  function gap(){var a=pts[pin.a],b=pts[pin.b];return Math.hypot(a.x-b.x,a.y-b.y)||1;}
  document.addEventListener('pointerdown',function(e){
    if(!pDown||pin||trans||e.pointerType!=='touch'||e.pointerId===pid)return;
    if(dragging){dragging=false;wrap.classList.remove('dragging');hint.classList.remove('show');tgtX=sLX;tgtY=sLY;setPose('c-wave');setMotion('idle');}
    pts[e.pointerId]={x:e.clientX,y:e.clientY};pin={a:pid,b:e.pointerId,k0:userK};pin.d0=gap();
  },true);
  document.addEventListener('pointermove',function(e){
    if(!pin||!pts[e.pointerId])return;pts[e.pointerId]={x:e.clientX,y:e.clientY};setK(pin.k0*gap()/pin.d0);
  },true);
  function endPinch(e){if(!pin||(e.pointerId!==pin.a&&e.pointerId!==pin.b))return;pin=null;pts={};pDown=false;}
  document.addEventListener('pointerup',endPinch,true);
  document.addEventListener('pointercancel',endPinch,true);
  document.addEventListener('touchmove',function(e){if(pin&&e.cancelable)e.preventDefault();},{passive:false});
  ['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){if(pDown||pin)e.preventDefault();},{passive:false});});
  wrap.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();setK(userK*Math.exp(-e.deltaY/300));},{passive:false});
  wrap.addEventListener('pointerdown',function(e){
    if(trans||pin)return;pid=e.pointerId;pts={};pts[pid]={x:e.clientX,y:e.clientY};pDown=true;dragging=false;sPX=e.clientX;sPY=e.clientY;sLX=tgtX;sLY=tgtY;
    cachedAn=anchorPos();samples=[{x:e.clientX,y:e.clientY,t:performance.now()}];try{wrap.setPointerCapture(e.pointerId);}catch(er){}
  });
  wrap.addEventListener('pointermove',function(e){
    if(!pDown||pin||e.pointerId!==pid)return;var dx=e.clientX-sPX,dy=e.clientY-sPY,now=performance.now();
    samples.push({x:e.clientX,y:e.clientY,t:now});while(samples.length>2&&now-samples[0].t>120)samples.shift();
    if(!dragging&&Math.hypot(dx,dy)>(e.pointerType==='touch'?12:6)){
      dragging=true;clrT();sleeping=false;wrap.classList.add('dragging');hint.classList.add('show');
      toggleBubble(false,true);hideToast();setPose('c-drag');setMotion('drag');
    }
    if(dragging){
      var p=clamp(sLX+dx,sLY+dy);tgtX=p.x;tgtY=p.y;
    }
  });
  /* thrown up = released while still moving fast, mostly vertically, after travelling upwards */
  function thrownUp(e){
    var now=performance.now(),f=samples[0],l=samples[samples.length-1];
    if(!f||!l||now-l.t>90)return false;
    var x=e.clientX,y=e.clientY,dtMs=Math.max(40,now-f.t),up=f.y-y,side=Math.abs(x-f.x);
    return up>60&&up>side*1.7&&sPY-y>80&&up/dtMs>0.8;
  }
  wrap.addEventListener('pointercancel',function(){if(!pDown)return;pDown=false;dragging=false;wrap.classList.remove('dragging');hint.classList.remove('show');setPose('c-wave');setMotion('idle');});
  wrap.addEventListener('pointerup',function(e){
    if(!pDown||e.pointerId!==pid)return;pDown=false;try{wrap.releasePointerCapture(e.pointerId);}catch(er){}
    if(dragging){
      dragging=false;wrap.classList.remove('dragging');hint.classList.remove('show');
      if(thrownUp(e)){dismiss();}
      else{
        tailV+=160;setPose('j3-air');setMotion('dropLand');
        aTimers.push(setTimeout(function(){setPose('j4-land');tailV-=95;},220));
        aTimers.push(setTimeout(function(){setPose('c-wave');resetIdle();},540));
      }
    }else{
      if(sleeping){sleeping=false;setPose('c-wake');setMotion('wake');aTimers.push(setTimeout(function(){setPose('c-wave');setMotion('idle');toggleBubble(true);},620));}
      else toggleBubble();
    }
  });

  window.addEventListener('resize',function(){vw=window.innerWidth;vh=window.innerHeight;cachedAn=null;if(vis&&!dragging){var p=clamp(tgtX,tgtY);tgtX=p.x;tgtY=p.y;}});
  window.addEventListener('leo:react',function(e){var d=e&&e.detail||{};if(d.type)react(d.type,d.text,!!d.silent);});

  /* v3.0.3: Esquiva inteligente de botões/inputs + recolhimento com teclado virtual + reações silenciosas em exercícios */
  var UI_SEL='button,a[href],input:not([type=hidden]),textarea,select,[role="button"],label.opt,.chip,.cho,.mpill,.qchip,.lbox-foot,.dz-foot';
  function isLeoNode(el){return !!(el&&el.closest&&(el.closest('.lf-wrap')||el.closest('.lf-bub')||el.closest('.lf-toast')||el.closest('.n-bell')));}
  function leoDims(){var k=dskSc()*userK;return{w:116*k,h:124*k};}
  function getObstacles(){
    var list=document.querySelectorAll(UI_SEL),res=[];
    for(var i=0;i<list.length;i++){
      var el=list[i];if(isLeoNode(el))continue;
      var r=el.getBoundingClientRect();
      if(r.width<6||r.height<6||r.bottom<0||r.top>vh||r.right<0||r.left>vw)continue;
      res.push(r);
    }
    return res;
  }
  function hitsAny(x,y,w,h,obs,pad){
    var x1=x-pad,y1=y-pad,x2=x+w+pad,y2=y+h+pad;
    for(var i=0;i<obs.length;i++){
      var r=obs[i];
      if(x1<r.right&&x2>r.left&&y1<r.bottom&&y2>r.top)return true;
    }
    return false;
  }
  function dodgeUI(avoidX,avoidY,forceCheck){
    if(!vis||dragging||trans)return;
    var d=leoDims(),obs=getObstacles();
    var nearClick=avoidX!=null&&Math.hypot((tgtX+d.w/2)-avoidX,(tgtY+d.h/2)-avoidY)<Math.max(d.w,d.h)*1.05;
    var blocked=hitsAny(tgtX,tgtY,d.w,d.h,obs,8);
    if(!blocked&&!nearClick&&!forceCheck)return;
    var padX=vw>=768?24:8,topY=74,botY=Math.max(topY,vh-d.h-14),midY=Math.max(topY,Math.round((vh-d.h)/2));
    var rightX=Math.max(padX,vw-d.w-padX),leftX=padX;
    var cands=[
      {x:rightX,y:botY},{x:leftX,y:botY},
      {x:rightX,y:topY},{x:leftX,y:topY},
      {x:rightX,y:midY},{x:leftX,y:midY}
    ];
    var best=null,bestScore=-1;
    for(var i=0;i<cands.length;i++){
      var c=clamp(cands[i].x,cands[i].y);
      if(hitsAny(c.x,c.y,d.w,d.h,obs,6))continue;
      var dist=avoidX!=null?Math.hypot((c.x+d.w/2)-avoidX,(c.y+d.h/2)-avoidY):1000;
      if(dist>bestScore){bestScore=dist;best=c;}
    }
    if(best){
      toggleBubble(false,true);
      tgtX=best.x;tgtY=best.y;
    }else if(blocked||nearClick){
      toggleBubble(false,true);
      var far=cands[0],fd=-1;
      for(var j=0;j<cands.length;j++){
        var cc=clamp(cands[j].x,cands[j].y);
        var dd=avoidX!=null?Math.hypot((cc.x+d.w/2)-avoidX,(cc.y+d.h/2)-avoidY):0;
        if(dd>fd){fd=dd;far=cc;}
      }
      tgtX=far.x;tgtY=far.y;
    }
  }
  var dodgeT=0;
  function schedDodge(ax,ay){clearTimeout(dodgeT);dodgeT=setTimeout(function(){dodgeUI(ax,ay,false);},40);}
  document.addEventListener('pointerdown',function(e){
    if(!vis||dragging||pin||trans||isLeoNode(e.target))return;
    if(e.target&&e.target.closest&&e.target.closest(UI_SEL)){
      if(bOpen)toggleBubble(false,true);
      schedDodge(e.clientX,e.clientY);
    }
  },true);
  document.addEventListener('focusin',function(e){
    if(!vis||dragging||trans||isLeoNode(e.target))return;
    var el=e.target;
    if(el&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable)){
      if(vw<768&&vh<740){toggleBubble(false,true);var pTop=clamp(vw-leoDims().w-8,74);tgtX=pTop.x;tgtY=pTop.y;return;}
      var r=el.getBoundingClientRect();
      schedDodge(r.left+r.width/2,r.top+r.height/2);
    }
  },true);
  if(window.visualViewport){
    var baseVH=window.innerHeight;
    window.visualViewport.addEventListener('resize',function(){
      var curH=window.visualViewport.height;
      if(vis&&!dragging&&!trans&&curH<baseVH*0.74){toggleBubble(false,true);var pK=clamp(tgtX,74);tgtX=pK.x;tgtY=pK.y;}
    });
  }

  /* Observador universal de acertos/erros (.item.ok/.bad e Game Mode .dz-foot.ok/.bad) */
  var exOk=0,exBad=0,exT=0,lastFootState='';
  function flushEx(){
    exT=0;
    if(vis&&!sleeping&&!dragging&&!trans){
      if(exOk>0&&exOk>=exBad)react('correct','',true);
      else if(exBad>0)react('wrong','',true);
    }
    exOk=0;exBad=0;
  }
  if('MutationObserver' in window&&document.body){
    var exMo=new MutationObserver(function(muts){
      if(!vis||sleeping||dragging||trans)return;
      for(var i=0;i<muts.length;i++){
        var el=muts[i].target;if(!el||!el.classList)continue;
        if(el.classList.contains('item')){
          var oldC=muts[i].oldValue||'';
          if(el.classList.contains('ok')&&!/\bok\b/.test(oldC))exOk++;
          else if(el.classList.contains('bad')&&!/\bbad\b/.test(oldC))exBad++;
        }else if(el.classList.contains('dz-foot')){
          var ns=el.classList.contains('ok')?'ok':(el.classList.contains('bad')?'bad':'');
          if(ns&&ns!==lastFootState){if(ns==='ok')exOk++;else exBad++;}
          lastFootState=ns;
        }
      }
      if((exOk||exBad)&&!exT)exT=setTimeout(flushEx,95);
    });
    exMo.observe(document.body,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});
  }

  function openForItem(node,autoAsk){
    ctxExplicitNode=node||null;
    ensureVisible(function(){
      setPose('c-book');setMotion('idle');
      bOpen=true;
      renderBubble(autoAsk||'');
      bub.classList.remove('closed');
      cachedBH=bub.offsetHeight||260;
      hideToast();
    });
  }
  comp={
    toggle:function(){if(!vis)summon();else dismiss(false);},
    summon:summon,dismiss:function(){dismiss(false);},react:react,
    renderBubble:renderBubble,openForItem:openForItem,openNotifications:function(){toggleList(true);}
  };
  window.LeoCompanion=comp;
}

function load(first){
  var sb=st.sb;
  return Promise.resolve(sb.rpc('notif_sync_me')).catch(function(){}).then(function(){
    return sb.from('notifications').select('id,kind,title,body,url,crit,info,read_at,created_at').order('created_at',{ascending:false}).limit(60);
  }).then(function(r){
    if(!r||r.error)return;
    st.items=(r.data||[]).sort(function(a,b){return(b.crit-a.crit)||(new Date(b.created_at)-new Date(a.created_at));});
    var maxId=st.items.reduce(function(m,x){return Math.max(m,x.id);},0),prev=0;
    try{prev=+localStorage.getItem(seenKey())||0;localStorage.setItem(seenKey(),String(Math.max(prev,maxId)));}catch(e){}
    var hasFresh=!first&&maxId>prev&&unread()>0;
    paintBell(first||hasFresh);
    if(st.open)drawList();
    if(comp){
      comp.renderBubble();
      if(hasFresh){var topU=unreadList()[0];if(topU){var rr=render(topU,lang(st.es));comp.react('notif',rr.t);}}
    }
  });
}

window.Notif={init:function(bar,sb,o){
  if(!bar||st.bell||!sb)return;
  st.sb=sb;st.es=!!(o&&o.es);st.L=lang(st.es);L2=st.L;
  st.base=window.BL_BASE||(st.es?'../':'');
  st.isLeoPage=/\/leo\.html$/i.test(location.pathname);
  style();
  var b=document.createElement('button');b.type='button';b.className='n-bell';
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');
  if(st.isLeoPage){
    b.style.background='#132a5a';b.style.color='#e4c06a';b.innerHTML=svg('bell')+'<i hidden>0</i>';
    b.onclick=function(){toggleList();};
  }else{
    b.innerHTML='<img src="'+leoImg('icon.png')+'" alt="Leo"><i hidden>0</i><span class="n-zz">zZ</span>';
    initCompanion();
    b.onclick=function(){if(comp)comp.toggle();else toggleList();};
  }
  st.bell=b;st.badge=b.querySelector('i');
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&st.open)toggleList(false);});
  var _hm=bar.querySelector('.g-home');if(_hm)_hm.setAttribute('aria-label','Home');var _um=bar.querySelector('.g-um');if(_um)bar.insertBefore(b,_um);else bar.appendChild(b);paintBell(false);
  load(true);
  if(!st.es&&!st.isLeoPage){var ls=document.createElement('script');ls.src=(window.BL_BASE||'')+'js/leo-nudge.js?v='+(window.BL_VERSION||'3.2.2');ls.onload=function(){window.LeoNudge.init({sb:sb,bell:b});};document.head.appendChild(ls);}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)load(false);});
  setInterval(function(){if(!document.hidden)load(false);},300000);
}};
})();
