/* Britland: "Sua voz" (antes e depois). O aluno responde a mesma pergunta a cada 3 meses e ouve a diferenca. Ingles e espanhol.
   BLVoice.home(box,{sb,uid,upto,stage,es})  cartao da tela inicial: convite, gravacao e comparacao.
                                             jornada:true = o mesmo convite em Minha jornada (o Modo Jogo esconde os cartoes da tela inicial); done() = depois de guardar.
   BLVoice.list(box,{sb,uid,es,admin})       gravacoes guardadas: Minha jornada (aluno, pode apagar) e ficha do aluno (professor, so ouve).
   O audio fica no bucket fechado voz-aluno (<uid>/<hora>.wav) e a linha em student_voice. A medida de fala e pausas e feita no aparelho:
   o audio nao vai para nenhuma IA. */
(function(W){
'use strict';
var D=document,MAX=40,MIN=4,MESES=3,SHOW=7,SNOOZE=7;
var IC={mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pause:'<path d="M8.5 6v12M15.5 6v12" stroke-width="3.4"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',both:'<path d="M7 7h12l-3-3M17 17H5l3 3"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',bin:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'};
/* titulos, rotulos e botoes: idioma do menu. Orientacoes e avisos: sempre portugues no app de ingles, espanhol no de espanhol */
var UI={k:['Your voice','Sua voz','Tu voz'],kLater:['Your voice, 3 months later','Sua voz, 3 meses depois','Tu voz, 3 meses después'],h:['How do you speak today?','Como você fala hoje?','¿Cómo hablas hoy?'],rec:['Record now','Gravar agora','Grabar ahora'],no:['Not now','Agora não','Ahora no'],
 stop:['Finish','Terminar','Terminar'],cancel:['Cancel','Cancelar','Cancelar'],listen:['Listen to your answer','Ouça a sua resposta','Escucha tu respuesta'],save:['Keep this one','Guardar esta','Guardar esta'],again:['Record again','Gravar de novo','Grabar de nuevo'],
 ba:['Before and after','Antes e depois','Antes y después'],diff:['Hear the difference','Ouça a diferença','Escucha la diferencia'],before:['Before','Antes','Antes'],now:['Now','Agora','Ahora'],both:['Play one, then the other','Ouvir uma e depois a outra','Escuchar una y después la otra'],
 talk:['speaking','falando','hablando'],pau:['long pauses','pausas longas','pausas largas'],kept:['Saved!','Guardada!','¡Guardada!'],mine:['My recordings','Minhas gravações','Mis grabaciones'],del:['Delete recording','Apagar gravação','Borrar grabación'],play:['Play','Ouvir','Escuchar'],pause:['Pause','Pausar','Pausar']};
var MSG={first:['Responda em inglês, em voz alta, por até 40 segundos. Daqui a 3 meses você responde de novo e ouve a diferença.','Responde en español, en voz alta, hasta 40 segundos. Dentro de 3 meses respondes de nuevo y escuchas la diferencia.'],
 later:['Responda à mesma pergunta de {0} e compare.','Responde a la misma pregunta de {0} y compara.'],lock:['Só você e o professor podem ouvir.','Solo tú y el profesor pueden escucharla.'],
 open:['Abrindo o microfone…','Abriendo el micrófono…'],go:['Pode falar. Não precisa ser perfeito.','Puedes hablar. No tiene que ser perfecto.'],short:['Fale um pouco mais antes de terminar.','Habla un poco más antes de terminar.'],
 block:['O microfone está bloqueado para este site. Libere nas permissões do navegador e tente de novo.','El micrófono está bloqueado para este sitio. Permítelo en el navegador e inténtalo de nuevo.'],nomic:['Não encontrei um microfone funcionando neste aparelho.','No encontré un micrófono que funcione en este dispositivo.'],
 mute:['Não ouvi a sua voz. Chegue mais perto do microfone e grave de novo.','No escuché tu voz. Acércate al micrófono y graba de nuevo.'],bad:['Não consegui ler a gravação. Grave de novo.','No pude leer la grabación. Graba de nuevo.'],
 saving:['Guardando…','Guardando…'],fail:['Não consegui guardar. Verifique a conexão e toque em "{0}" de novo.','No pude guardarla. Revisa la conexión y toca "{0}" otra vez.'],recent:['Você já tem uma gravação recente. Atualize a página para ver.','Ya tienes una grabación reciente. Actualiza la página para verla.'],
 kept:['Em {0} o app convida você a responder de novo. A gravação fica em Meu perfil > Minha jornada.','El {0} la app te invita a responder de nuevo. La grabación queda en Mi perfil > Mi trayectoria.'],pf:['Não consegui tocar o áudio. Verifique a conexão.','No pude reproducir el audio. Revisa la conexión.'],
 delq:['A gravação será apagada para sempre e você não poderá mais compará-la.','La grabación se borrará para siempre y ya no podrás compararla.'],delt:['Apagar esta gravação?','¿Borrar esta grabación?'],dely:['Sim, apagar','Sí, borrar'],delno:['Cancelar','Cancelar'],delf:['Não consegui apagar. Verifique a conexão e tente de novo.','No pude borrarla. Revisa la conexión e inténtalo de nuevo.']};
/* perguntas abertas, conforme o Stage. A comparacao repete sempre a pergunta da primeira gravacao */
var Q={en:[[2,'Tell me about yourself and your day.'],[4,'What did you do last weekend, and what are you going to do next weekend?'],[7,'What has changed in your life since you started learning English?'],[99,'Do you think technology makes our lives better? Explain why, with examples from your own life.']],
 es:[[1,'Háblame de ti y de tu día.'],[2,'¿Qué hiciste el fin de semana pasado y qué vas a hacer el próximo?'],[4,'¿Qué ha cambiado en tu vida desde que empezaste a estudiar español?'],[99,'¿Crees que la tecnología mejora nuestra vida? Explica por qué, con ejemplos de tu propia vida.']]};
function question(es,stage){var l=Q[es?'es':'en'];for(var i=0;i<l.length;i++)if(stage<=l[i][0])return l[i][1];return l[l.length-1][1];}

var ES=false,ADM=false;
function lg(){if(ADM)return 1;if(ES)return 2;var l=(W.I18N&&I18N.lang)||'en';return l==='pt'?1:l==='es'?2:0;}
function u(k){return UI[k][lg()];}
function m(k,a){return MSG[k][ES&&!ADM?1:0].replace('{0}',a==null?'':a);}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function ico(k){var s=el('span','bv-i');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';return s;}
function btn(t,k,c,fn){var b=el('button','bv-b'+(c?' '+c:''));b.type='button';if(k)b.appendChild(ico(k));b.appendChild(el('span',null,t));b.onclick=fn;return b;}
function mmss(s){s=Math.round(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
function loc(fixo){return fixo?(ES&&!ADM?'es':'pt-BR'):['en-GB','pt-BR','es'][lg()];}
function dt(s,fixo){return new Date(s).toLocaleDateString(loc(fixo),{day:'numeric',month:'short',year:'numeric'});}
function due(s){var d=new Date(s),k=d.getDate();d.setMonth(d.getMonth()+MESES);if(d.getDate()!==k)d.setDate(0);return d;}
function pub(sb){return sb.schema?sb.schema('public'):sb;}
function css(){if(D.getElementById('bv-css'))return;var s=el('style');s.id='bv-css';s.textContent=
'.bv{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:18px;margin:0 0 16px;text-align:left}.bv *{box-sizing:border-box}.bv[hidden]{display:none}'+
'.bv-k{font-weight:700;font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;color:var(--gold-ink,#e4c06a);margin:0 0 6px}.bv h2{font-family:BLSerif,Georgia,serif;font-size:1.4rem;line-height:1.2;margin:0;color:var(--ink)}.bv-m{color:var(--muted);margin:6px 0 0;line-height:1.45}'+
'.bv-q{background:var(--chip);color:var(--ink);border-radius:14px;padding:14px 16px;margin:12px 0;font:700 1.15rem/1.4 BLSerif,Georgia,serif}'+
'.bv-i{display:inline-flex;flex:none}.bv-i svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.bv-r{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.bv-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:8px 22px;border-radius:99px;border:2px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer;flex:1 1 180px}.bv-b.g{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.bv-b:disabled{opacity:.55;cursor:default}'+
'.bv-l{display:flex;gap:8px;align-items:center;color:var(--muted);font-size:.92rem;margin-top:12px}.bv-l svg{width:18px;height:18px}'+
'.bv-w{display:flex;align-items:center;gap:3px;height:34px;flex:1;min-width:0;max-width:300px;overflow:hidden}.bv-pw em{margin-left:auto}.bv-w i{flex:1;min-width:2px;min-height:4px;height:4px;border-radius:4px;background:var(--accent);opacity:.4}.bv-w i.o,.bv-w.on i{opacity:1}'+
'.bv-p{display:flex;gap:13px;align-items:center;border:1.5px solid var(--line);border-radius:16px;padding:12px;margin-top:10px}.bv-p.now{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--card))}'+
'.bv-pb{width:52px;height:52px;min-height:0;border-radius:50%!important;border:0;padding:0;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;flex:none;cursor:pointer}.bv-px{flex:1;min-width:0}.bv-pt{display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap}.bv-pt span,.bv-pw em{color:var(--muted);font-size:.92rem}.bv-pw{display:flex;gap:10px;align-items:center}.bv-pw em{font-style:normal;font-variant-numeric:tabular-nums}'+
'.bv-x{width:44px;height:44px;min-height:0;padding:0;border-radius:50%!important;border:0;background:transparent;color:var(--muted);display:grid;place-items:center;flex:none;cursor:pointer}'+
'.bv-rec{display:flex;align-items:center;gap:14px;margin-top:14px}.bv-tm{font-weight:700;font-size:1.2rem;font-variant-numeric:tabular-nums}'+
'.bv-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:14px}.bv-n div{border:1px solid var(--line);border-radius:14px;padding:10px;text-align:center;color:var(--muted)}.bv-n b{display:block;font:700 1.45rem/1.25 BLSerif,Georgia,serif;color:var(--ink)}'+
'.bv-e{color:var(--bad);font-weight:700;margin-top:10px;line-height:1.4}.bv-e:empty{display:none}.bv-qs{color:var(--muted);font-size:.95rem;margin:14px 0 0;line-height:1.4}'+
'.bv-b:focus-visible,.bv-pb:focus-visible,.bv-x:focus-visible{outline:3px solid var(--focus,#e4c06a);outline-offset:2px}';D.head.appendChild(s);}
function wave(pk,n){var w=el('span','bv-w');w.setAttribute('aria-hidden','true');for(var i=0;i<n;i++){var b=el('i');if(pk)b.style.height=Math.max(12,pk[i]||0)+'%';w.appendChild(b);}return w;}

/* ---- gravacao: WAV mono de 16 kHz (toca em qualquer aparelho) e medida feita aqui mesmo ---- */
function can(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&W.MediaRecorder&&(W.AudioContext||W.webkitAudioContext)&&(W.OfflineAudioContext||W.webkitOfflineAudioContext));}
function record(cb){
  var st=null,rec=null,ac=null,tm=null,t0=0,ch=[],dead=false;
  function clean(){clearInterval(tm);try{st&&st.getTracks().forEach(function(t){t.stop();});}catch(e){}try{ac&&ac.close();}catch(e){}st=ac=null;}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(s){
    st=s;if(dead){clean();return;}
    rec=new MediaRecorder(s);rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data);};
    rec.onstop=function(){var b=new Blob(ch,{type:rec.mimeType||'audio/webm'});clean();if(!dead)cb.end(b);};
    var an=null,buf=null;try{ac=new (W.AudioContext||W.webkitAudioContext)();if(ac.resume)ac.resume();an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(s).connect(an);buf=new Uint8Array(512);}catch(e){}
    rec.start();t0=Date.now();cb.ok();
    tm=setInterval(function(){var sg=(Date.now()-t0)/1000,n=0;if(an){an.getByteTimeDomainData(buf);for(var i=0;i<buf.length;i++)n=Math.max(n,Math.abs(buf[i]-128)/128);}cb.level(Math.min(1,n*2.2),sg);if(sg>=MAX&&rec.state==='recording')rec.stop();},100);
  }).catch(function(e){clean();if(!dead)cb.err(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?m('block'):m('nomic'));});
  return {stop:function(){if(rec&&rec.state==='recording')rec.stop();},kill:function(){dead=true;try{if(rec&&rec.state!=='inactive')rec.stop();}catch(e){}clean();}};
}
function measure(d,rate){
  var F=Math.round(rate*.02),n=Math.floor(d.length/F),e=[],i,j;for(i=0;i<n;i++){var s=0;for(j=0;j<F;j++){var x=d[i*F+j];s+=x*x;}e.push(Math.sqrt(s/F));}
  var o=e.slice().sort(function(a,b){return a-b;}),lo=o[Math.floor(n*.1)]||0,hi=o[Math.floor(n*.95)]||0,thr=Math.max(hi*.12,Math.min(lo*2.5,hi*.4)),runs=[];
  for(i=0;i<n;i++)if(e[i]>thr){var r=runs[runs.length-1];if(r&&i-r[1]<=18)r[1]=i;else runs.push([i,i]);}
  runs=runs.filter(function(r){return r[1]-r[0]>=4;});
  var talk=0,pau=0;runs.forEach(function(r,k){talk+=r[1]-r[0]+1;if(k&&r[0]-runs[k-1][1]>=50)pau++;});
  var pk=[],N=26,mx=0;for(i=0;i<N;i++){var v=0;for(j=Math.floor(i*n/N);j<Math.floor((i+1)*n/N);j++)v=Math.max(v,e[j]);pk.push(v);mx=Math.max(mx,v);}
  return {mute:hi<.004||talk*.02<1,talk:Math.round(talk*.2)/10,pauses:Math.min(40,pau),peaks:pk.map(function(v){return mx?Math.round(v/mx*100):0;})};
}
function toWav(blob){var A=W.AudioContext||W.webkitAudioContext,O=W.OfflineAudioContext||W.webkitOfflineAudioContext;
  return blob.arrayBuffer().then(function(ab){var c=new A();return new Promise(function(ok,no){c.decodeAudioData(ab,ok,no);}).then(function(b){try{c.close();}catch(e){}
    var o=new O(1,Math.max(1,Math.ceil(Math.min(b.duration,MAX+1)*16000)),16000),s=o.createBufferSource();s.buffer=b;s.connect(o.destination);s.start();return o.startRendering();},function(e){try{c.close();}catch(x){}throw e;});}).then(function(r){
    var d=r.getChannelData(0),n=d.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),i,x;function w(p,t){for(var k=0;k<t.length;k++)v.setUint8(p+k,t.charCodeAt(k));}
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    for(i=0;i<n;i++){x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
    var q=measure(d,16000);q.secs=Math.round(n/1600)/10;q.blob=new Blob([b],{type:'audio/wav'});return q;});}

/* ---- tocador: um so audio por vez ---- */
var AU=null,CUR=null;
function halt(){if(AU){try{AU.pause();}catch(e){}}if(CUR){CUR.off();CUR=null;}}
function player(o){ /* o: lab, sub, secs, peaks, src() -> endereco ja pronto, now, err(txt), extra (botao) */
  var c=el('div','bv-p'+(o.now?' now':'')),b=el('button','bv-pb'),x=el('div','bv-px'),t=el('div','bv-pt'),w=el('div','bv-pw'),wv=wave(o.peaks||[],26),em=el('em',null,mmss(o.secs));
  b.type='button';function face(on){b.textContent='';b.appendChild(ico(on?'pause':'play'));b.setAttribute('aria-label',u(on?'pause':'play')+': '+o.lab+(o.sub?', '+o.sub:''));}face(false);
  t.appendChild(el('b',null,o.lab));if(o.sub)t.appendChild(el('span',null,o.sub));w.appendChild(wv);w.appendChild(em);x.appendChild(t);x.appendChild(w);c.appendChild(b);c.appendChild(x);if(o.extra)c.appendChild(o.extra);
  function prog(p){for(var i=0;i<wv.children.length;i++)wv.children[i].className=i<p*wv.children.length?'o':'';}
  var me={node:c,off:function(){face(false);prog(0);em.textContent=mmss(o.secs);},play:function(next){
    halt();var s=o.src();if(!s){o.err&&o.err(m('pf'));return;}if(!AU)AU=new Audio();CUR=me;face(true);o.err&&o.err('');
    AU.ontimeupdate=function(){if(CUR===me){prog(Math.min(1,AU.currentTime/Math.max(.1,o.secs)));em.textContent=mmss(AU.currentTime);}};
    AU.onended=function(){if(CUR!==me)return;halt();if(next)next();};
    AU.onerror=function(){if(CUR!==me)return;halt();o.err&&o.err(m('pf'));};
    AU.src=s;var p=AU.play();if(p&&p.catch)p.catch(function(e){if(CUR===me&&e&&e.name!=='AbortError'){halt();o.err&&o.err(m('pf'));}});}};
  b.onclick=function(){if(CUR===me)halt();else me.play();};return me;
}
function links(sb,rows){if(!rows.length)return Promise.resolve({});return sb.storage.from('voz-aluno').createSignedUrls(rows.map(function(r){return r.path;}),21600).then(function(r){var o={};((r&&r.data)||[]).forEach(function(x){if(x.signedUrl)o[x.path]=x.signedUrl;});return o;},function(){return {};});}
function rowsOf(o){return pub(o.sb).from('student_voice').select('id,question,stage,path,secs,peaks,talk,pauses,created_at').eq('user_id',o.uid).eq('lang',o.es?'es':'en').order('created_at').then(function(r){if(r.error)throw r.error;return r.data||[];});}
function lockLine(){var l=el('div','bv-l');l.appendChild(ico('lock'));l.appendChild(el('span',null,m('lock')));return l;}

/* ---- cartao da tela inicial ---- */
function home(box,o){
  if(!box||!o||!o.sb||!o.uid)return Promise.resolve();ES=!!o.es;ADM=false;css();
  var sk='bl-voz-nao-'+(ES?'es-':'')+o.uid,rows=[],rec=null,take=null,view=null,url=null;
  function snoozed(){try{return Date.now()<+localStorage.getItem(sk);}catch(e){return false;}}
  function base(k,h){halt();box.textContent='';box.className='bv';box.setAttribute('data-noi18n','1');box.hidden=false;box.appendChild(el('div','bv-k',k));var t=el('h2',null,h);t.tabIndex=-1;t.style.outline='none';box.appendChild(t);return t;}
  function ask(){return rows.length?rows[0].question:question(ES,o.stage||1);}
  function err(t){var e=el('div','bv-e',t||'');e.setAttribute('role','alert');return e;}
  function free(){if(url){try{URL.revokeObjectURL(url);}catch(e){}url=null;}}
  function invite(msg){view=function(){invite(msg);};free();take=null;
    base(rows.length?u('kLater'):u('k'),u('h'));box.appendChild(el('p','bv-m',rows.length?m('later',new Date(rows[0].created_at).toLocaleDateString(loc(true),{month:'long',year:'numeric'})):m('first')));
    var q=el('div','bv-q',ask());q.lang=ES?'es':'en';box.appendChild(q);var r=el('div','bv-r');r.appendChild(btn(u('rec'),'mic','g',start));r.appendChild(btn(u('no'),null,'',function(){try{localStorage.setItem(sk,String(Date.now()+SNOOZE*864e5));}catch(e){}view=null;box.hidden=true;box.textContent='';}));
    box.appendChild(r);if(msg)box.appendChild(err(msg));box.appendChild(lockLine());}
  function start(){view=null;free();take=null;var t=base(rows.length?u('kLater'):u('k'),u('h')),q=el('div','bv-q',ask()),line=el('div','bv-rec'),w=wave(null,30),tm=el('span','bv-tm','0:00'),st=el('p','bv-m',m('open')),r=el('div','bv-r'),sec=0,h=[];
    q.lang=ES?'es':'en';w.className+=' on';st.setAttribute('role','status');line.appendChild(w);line.appendChild(tm);box.appendChild(q);box.appendChild(line);box.appendChild(st);
    var end=btn(u('stop'),'stop','g',function(){if(sec<MIN){st.textContent=m('short');return;}end.disabled=true;rec&&rec.stop();});end.disabled=true;
    r.appendChild(end);r.appendChild(btn(u('cancel'),null,'',function(){rec&&rec.kill();rec=null;invite();}));box.appendChild(r);t.focus({preventScroll:true});
    for(var i=0;i<30;i++)h.push(0);
    rec=record({ok:function(){end.disabled=false;st.textContent=m('go');},err:function(x){rec=null;invite(x);},level:function(n,s){sec=s;if(s>=MIN&&st.textContent===m('short'))st.textContent=m('go');tm.textContent=mmss(Math.floor(s));h.push(n);h.shift();for(var i=0;i<30;i++)w.children[i].style.height=Math.max(4,h[i]*34)+'px';},
      end:function(b){rec=null;toWav(b).then(function(x){if(x.mute)return invite(m('mute'));take=x;url=URL.createObjectURL(x.blob);review();},function(){invite(m('bad'));});}});}
  function review(){view=null;var t=base(rows.length?u('kLater'):u('k'),u('listen')),e=err(),q=el('div','bv-q',ask());q.lang=ES?'es':'en';box.appendChild(q);
    box.appendChild(player({lab:u('now'),sub:dt(Date.now()),secs:take.secs,peaks:take.peaks,now:1,src:function(){return url;},err:function(x){e.textContent=x;}}).node);
    var r=el('div','bv-r'),st=el('p','bv-m');st.setAttribute('role','status');
    var sv=btn(u('save'),'ok','g',function(){halt();sv.disabled=ag.disabled=true;e.textContent='';st.textContent=m('saving');save().then(function(){free();if(rows.length>1)compare(true);else kept();},function(x){sv.disabled=ag.disabled=false;st.textContent='';e.textContent=/voz_recente/.test(x&&x.message||'')?m('recent'):m('fail',u('save'));});}),
      ag=btn(u('again'),'mic','',start);
    r.appendChild(sv);r.appendChild(ag);box.appendChild(r);box.appendChild(st);box.appendChild(e);box.appendChild(lockLine());t.focus({preventScroll:true});}
  function save(){var p=o.uid+'/'+Date.now()+'.wav',S=o.sb.storage.from('voz-aluno'),k=take;
    return S.upload(p,k.blob,{contentType:'audio/wav',upsert:false}).then(function(r){if(r.error)throw r.error;
      return pub(o.sb).from('student_voice').insert({lang:ES?'es':'en',question:ask(),stage:o.stage||1,path:p,secs:Math.min(45,k.secs),peaks:k.peaks,talk:k.talk,pauses:k.pauses}).then(function(q){
        if(q.error){var no=function(){throw q.error;};return S.remove([p]).then(no,no);}
        return rowsOf(o).catch(function(){return rows.concat([{question:ask(),path:p,secs:k.secs,peaks:k.peaks,talk:k.talk,pauses:k.pauses,created_at:new Date().toISOString()}]);}).then(function(x){rows=x;take=null;if(o.done)try{o.done();}catch(e){}});});});}
  function kept(){view=kept;var t=base(u('k'),u('kept'));box.appendChild(el('p','bv-m',m('kept',due(rows[rows.length-1].created_at).toLocaleDateString(loc(true),{day:'numeric',month:'long',year:'numeric'}))));box.appendChild(lockLine());t.focus({preventScroll:true});}
  function compare(foco){view=compare;var a=rows[0],b=rows[rows.length-1];return links(o.sb,[a,b]).then(function(L){var t=base(u('ba'),u('diff')),e=err(),E=function(x){e.textContent=x;},q=el('div','bv-q',a.question);q.lang=ES?'es':'en';box.appendChild(q);
    var A=player({lab:u('before'),sub:dt(a.created_at),secs:+a.secs,peaks:a.peaks,src:function(){return L[a.path];},err:E}),B=player({lab:u('now'),sub:dt(b.created_at),secs:+b.secs,peaks:b.peaks,now:1,src:function(){return L[b.path];},err:E});
    box.appendChild(A.node);box.appendChild(B.node);
    /* numeros so quando mostram melhora */
    var n=el('div','bv-n');function num(x,y,l){var d=el('div');d.appendChild(el('b',null,x+' \u2192 '+y));d.appendChild(el('span',null,l));n.appendChild(d);}
    if(a.talk!=null&&b.talk!=null&&+b.talk>=+a.talk+2){num(Math.round(a.talk)+' s',Math.round(b.talk)+' s',u('talk'));}
    if(a.pauses!=null&&b.pauses!=null&&+b.pauses<+a.pauses&&+b.talk>=+a.talk)num(a.pauses,b.pauses,u('pau'));
    if(n.children.length)box.appendChild(n);
    var r=el('div','bv-r');r.appendChild(btn(u('both'),'both','g',function(){A.play(function(){B.play();});}));box.appendChild(r);box.appendChild(e);box.appendChild(lockLine());if(foco===true)t.focus({preventScroll:true});});}
  function relang(){if(!box.isConnected){W.removeEventListener('langchange',relang);W.removeEventListener('uilang',relang);return;}if(view&&!box.hidden)view();}
  W.addEventListener('langchange',relang);W.addEventListener('uilang',relang);
  return rowsOf(o).then(function(r){rows=r;var l=rows[rows.length-1];
    if(l&&Date.now()<+due(l.created_at)){if(!o.jornada&&rows.length>1&&Date.now()-new Date(l.created_at)<SHOW*864e5)return compare();return;}
    if(!can()||(!o.jornada&&snoozed())||(o.upto||0)<6)return;invite();},function(){});
}

/* ---- lista das gravacoes ---- */
function list(box,o){
  if(!box||!o||!o.sb||!o.uid)return Promise.resolve(0);css();
  return rowsOf(o).then(function(rows){if(!rows.length)return 0;return links(o.sb,rows).then(function(L){
    ES=!!o.es;ADM=!!o.admin;box.textContent='';box.setAttribute('data-noi18n','1');if(!o.admin)box.appendChild(el('h3','sec',u('mine')));
    var e=el('div','bv-e'),last='';e.setAttribute('role','alert');
    rows.forEach(function(r){if(r.question!==last){last=r.question;var q=el('p','bv-qs',r.question);q.lang=o.es?'es':'en';box.appendChild(q);}
      var x=null,pl;if(!o.admin){x=el('button','bv-x');x.type='button';x.appendChild(ico('bin'));x.setAttribute('aria-label',u('del')+': '+dt(r.created_at));
        x.onclick=function(){if(!W.BL_DLG)return;ES=!!o.es;BL_DLG.confirm(m('delq'),{title:m('delt'),ok:m('dely'),cancel:m('delno'),danger:true}).then(function(y){if(!y)return;halt();x.disabled=true;e.textContent='';
          o.sb.storage.from('voz-aluno').remove([r.path]).then(function(z){if(z.error)throw z.error;return pub(o.sb).from('student_voice').delete().eq('id',r.id);}).then(function(z){if(z.error)throw z.error;box.textContent='';return list(box,o);}).catch(function(){x.disabled=false;e.textContent=m('delf');});});};}
      pl=player({lab:(o.es?'Etapa ':'Stage ')+r.stage,sub:dt(r.created_at),secs:+r.secs,peaks:r.peaks,extra:x,src:function(){return L[r.path];},err:function(t){e.textContent=t;}});box.appendChild(pl.node);});
    box.appendChild(e);if(!o.admin)box.appendChild(lockLine());return rows.length;});});
}
W.BLVoice={home:home,list:list,question:question,_measure:measure,_due:due};
})(window);
