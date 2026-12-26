/* Bloco de notas do aluno (tabela public.student_notes, EN e ES).
   BLNotes.init({sb,user,bar,es}) poe o lapis na barra; BLNotes.toggle() abre o bilhete; BLNotes.list(box,{sb,uid,es}) e a leitura do professor.
   Guarda primeiro no aparelho (fila) e envia depois, para nao perder nada sem internet. A traducao vem da funcao nota-traduz e so sai do aparelho quando o aluno pede. */
(function(){
'use strict';
var W=window,D=document,o=null,U='',C='en',rows=[],q=[],panel=null,full=false,tab='all',find='',editId=null,ask=false,btns=[],busy=false,warn='',draftTr=null,undo=null,opener=null;
var NOEX=/(^|\/)exam(\.html)?$/.test(location.pathname),CHECK=/(^|\/)check(\.html)?$/.test(location.pathname);
var P={pen:'<path d="M4 20l1-4.500L16 4.500a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.500 19 4 20z"/><path d="M14 6.500l3.500 3.500"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',up:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',dn:'<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/>',
 s:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',ask:'<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M10 9a2 2 0 1 1 2.500 2v.8M12.500 13.700v.1"/>',tr:'<path d="M3 6h10M8 4v2M11 6c-1 4-4 7-7 8M5.500 9c1 2 3 4 5.500 5M12 20l4-10 4 10M13.500 17h5"/>',del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>'};
var T={
 en:{name:'Notes',quick:'Quick note',ph:'Write here…',save:'Save',upd:'Save changes',ask:'Ask in class',tr:'Translate',all:'All',qs:'For class',ws:'Words',find:'Search my notes',exp:'Open full sheet',shr:'Back to the small note',close:'Close',edit:'Edit',del:'Delete',undo:'Undo',gone:'Note deleted',see:'See my notes',none:'No notes yet.',no0:'Nothing found.',les:'Lesson',done:'Answered',off:'Saved on this device. It will be sent when you are online.',max:'Your sheet is full. Delete old notes to add new ones.',saved:'Saved',keep:'Save to my notes',kept:'In your notes',cancel:'Cancel'},
 pt:{name:'Anotações',quick:'Anotar',ph:'Escreva aqui…',save:'Guardar',upd:'Guardar mudança',ask:'Perguntar na aula',tr:'Traduzir',all:'Todas',qs:'Para a aula',ws:'Palavras',find:'Buscar nas anotações',exp:'Abrir a folha inteira',shr:'Voltar ao bilhete',close:'Fechar',edit:'Editar',del:'Apagar',undo:'Desfazer',gone:'Anotação apagada',see:'Ver minhas anotações',none:'Nenhuma anotação ainda.',no0:'Nada encontrado.',les:'Lição',done:'Respondida',off:'Guardado neste aparelho. Vai ser enviado quando a internet voltar.',max:'Sua folha está cheia. Apague anotações antigas para incluir novas.',saved:'Guardado',keep:'Guardar na folha',kept:'Na sua folha',cancel:'Cancelar'},
 es:{name:'Notas',quick:'Anotar',ph:'Escribe aquí…',save:'Guardar',upd:'Guardar cambios',ask:'Preguntar en clase',tr:'Traducir',all:'Todas',qs:'Para la clase',ws:'Palabras',find:'Buscar en mis notas',exp:'Abrir la hoja completa',shr:'Volver a la nota pequeña',close:'Cerrar',edit:'Editar',del:'Borrar',undo:'Deshacer',gone:'Nota borrada',see:'Ver mis notas',none:'Todavía no hay notas.',no0:'No se encontró nada.',les:'Lección',done:'Respondida',off:'Guardado en este dispositivo. Se enviará cuando vuelva internet.',max:'Tu hoja está llena. Borra notas antiguas para añadir nuevas.',saved:'Guardado',keep:'Guardar en mis notas',kept:'En tus notas',cancel:'Cancelar'}};
/* avisos sempre em portugues no app de ingles */
var A={pt:{wait:'Traduzindo…',fail:'Não consegui traduzir agora. Tente de novo daqui a pouco.',lim:'Você chegou ao limite de traduções de hoje. Amanhã volta ao normal.',net:'Sem internet. A tradução precisa de conexão.',tip:'Toque em uma palavra para ver a tradução.'},
 es:{wait:'Traduciendo…',fail:'No pude traducir ahora. Inténtalo de nuevo en un momento.',lim:'Llegaste al límite de traducciones de hoy. Mañana vuelve a funcionar.',net:'Sin internet. La traducción necesita conexión.',tip:'Toca una palabra para ver la traducción.'}};
function lg(){var l=W.I18N&&W.I18N.lang;return T[l]?l:(C==='es'?'es':'en');}
function t(k){return T[lg()][k];}
function a(k){return A[C==='es'&&lg()!=='pt'?'es':'pt'][k];}
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){}return null;}
function K(x){return 'bl-notes-'+C+'-'+U+'-'+x;}
function pub(sb){return sb.schema?sb.schema('public'):sb;}
function ic(k,n){return '<svg viewBox="0 0 24 24" width="'+(n||20)+'" height="'+(n||20)+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[k]+'</svg>';}
function h(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function bt(cls,k,label,fn,showText){var b=h('button',cls);b.type='button';b.innerHTML=k?ic(k,showText?19:22):'';if(showText)b.append(h('span','',label));else{b.setAttribute('aria-label',label);b.title=label;}b.addEventListener('click',fn);return b;}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function uuid(){if(W.crypto&&crypto.randomUUID)return crypto.randomUUID();var b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;var s=Array.from(b,function(x){return (x+256).toString(16).slice(1);}).join('');return s.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');}
function snd(k){try{if(W.BLFX&&BLFX.snd)BLFX.snd(k);}catch(e){}}
function lesson(){if(!/(^|\/)lessons(\.html)?$/.test(location.pathname)||W.CBUS)return null;var n=ls('callan-lesson-last'+(C==='es'?'-es':''));return n>=1&&n<=206?+n:null;}
/* ----- dados ----- */
function keep(){ls(K('rows'),rows);ls(K('q'),q.length?q:null);}
function pack(r){return {id:r.id,lang:C,kind:r.kind,body:r.body,tr:r.tr||null,lesson:r.lesson||null,ask:!!r.ask,created_at:r.created_at};}
function put(r){q=q.filter(function(x){return x.id!==r.id;});q.push({id:r.id,op:'up'});keep();flush();}
function drop(id){q=q.filter(function(x){return x.id!==id;});q.push({id:id,op:'del'});keep();flush();}
function flush(){
  if(busy||!o)return Promise.resolve();if(!q.length){if(warn==='off'){warn='';paintWarn();}return Promise.resolve();}
  busy=true;var it=q[0],r=rows.filter(function(x){return x.id===it.id;})[0],tb=pub(o.sb).from('student_notes'),sent=r?JSON.stringify(pack(r)):'';
  return Promise.resolve(it.op==='del'?tb.delete().eq('id',it.id):r?tb.upsert(pack(r)):{}).then(function(x){
    busy=false;var e=x&&x.error;
    if(e){warn=/notas_limite/.test(e.message||'')?'max':'off';if(warn==='max'){q=q.filter(function(y){return y!==it;});rows=rows.filter(function(y){return y.id!==it.id;});keep();if(panel)paint();}paintWarn();return;}
    var now=rows.filter(function(y){return y.id===it.id;})[0];
    if(q[0]===it&&(it.op==='del'||!now||JSON.stringify(pack(now))===sent))q.shift();
    if(warn==='off')warn='';keep();paintWarn();return flush();
  },function(){busy=false;warn='off';paintWarn();});
}
function pull(){
  return flush().then(function(){return pub(o.sb).from('student_notes').select('id,kind,body,tr,lesson,ask,answered_at,created_at').eq('user_id',U).eq('lang',C).order('created_at',{ascending:false}).limit(1000);}).then(function(r){
    if(!r||r.error||!r.data)return;var pend={};q.forEach(function(x){pend[x.id]=x.op;});
    var mine=rows.filter(function(x){return pend[x.id]==='up';});
    rows=r.data.filter(function(x){return !pend[x.id];}).concat(mine).sort(function(x,y){return x.created_at<y.created_at?1:-1;});
    keep();if(panel&&!editId)paintList();
  }).catch(function(){});
}
function add(kind,body,tr,les,isAsk){var r={id:uuid(),kind:kind,body:body.slice(0,1000),tr:tr?tr.slice(0,400):null,lesson:les,ask:!!isAsk,answered_at:null,created_at:new Date().toISOString()};rows.unshift(r);put(r);return r;}
function translate(txt,ctx){
  if(navigator.onLine===false)return Promise.reject(new Error(a('net')));
  return o.sb.functions.invoke('nota-traduz',{body:{q:txt,ctx:ctx||'',lang:C}}).then(function(r){var d=r&&r.data;if(d&&d.ok)return d;throw new Error(d&&d.erro==='limite'?a('lim'):a('fail'));},function(){throw new Error(a('fail'));});
}
/* ----- estilo ----- */
function css(){if(D.getElementById('bln-css'))return;var s=h('style');s.id='bln-css';s.textContent=
'.g-bar .bln-b,.top .bln-b{flex:none;width:44px;height:44px;min-height:44px;padding:0;border:2px solid var(--accent,#c9a13b)!important;border-radius:50%;background:#fdf3cf!important;color:#4a3606!important;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.g-bar .bln-b{order:4}@media(max-width:680px){.g-bar .bln-b{width:36px;height:36px;min-height:36px}.g-bar .bln-b svg{width:19px;height:19px}.g-top .g-bar:has(.bln-b) .g-logoc .blwm{display:none!important}}.g-top.g-top .g-bar:has(.bln-b) .g-logoc{transform:none!important}'+
'.bln{--pi:#17202f;--pm:#665017;--pl:#e4cf8a;position:fixed;z-index:9600;box-sizing:border-box;background:#fdf3cf;color:var(--pi);border:1px solid var(--pl);border-radius:16px;box-shadow:0 14px 36px rgba(11,23,51,.35);padding:12px 14px 14px;display:flex;flex-direction:column;font-size:1rem;text-align:left;color-scheme:light}'+
'.bln.sm{right:12px;width:min(360px,calc(100vw - 24px));max-height:calc(100dvh - var(--bt,76px) - 12px);top:var(--bt,76px);overflow:auto;animation:blnin .18s ease-out}'+
'.bln.fu{inset:0;border:0;border-radius:0;padding:max(12px,env(safe-area-inset-top)) max(16px,calc((100vw - 760px)/2)) 0}'+
'@keyframes blnin{from{opacity:0;transform:translateY(-10px)}}html.fx-off .bln,html.fx-off .blw{animation:none!important}@media(prefers-reduced-motion:reduce){.bln,.blw{animation:none!important}}'+
'.bln button,.blw button{font:inherit;color:inherit;cursor:pointer;min-height:44px;box-sizing:border-box}'+
'.bln-h{display:flex;align-items:center;gap:2px}.bln-h h2{margin:0 auto 0 0;font:700 1.2rem var(--font-display,Georgia,serif);color:var(--pi)}.bln-h button,.bln-ra button{width:44px;padding:0;border:0;background:none;color:var(--pm);display:inline-flex;align-items:center;justify-content:center;border-radius:50%}'+
'.bln textarea{display:block;width:100%;box-sizing:border-box;min-height:96px;margin:4px 0 0;padding:0 4px!important;border:0!important;border-radius:0!important;outline:0;resize:none;background:repeating-linear-gradient(transparent 0 31px,#e0cb86 31px 32px) local!important;font-family:inherit!important;font-size:1.12rem!important;font-weight:400;line-height:32px!important;color:var(--pi)!important;box-shadow:none!important}.bln.bln.bln textarea{border-radius:0!important;box-shadow:none!important}.bln textarea::placeholder{color:#7a6a3a;opacity:1}.bln.sm textarea{max-height:192px}'+
'.bln textarea:focus-visible,.bln input:focus-visible{outline:2px solid #14305f;outline-offset:2px}'+
'.bln-tr{margin:8px 0 0;padding:8px 10px;border-left:4px solid #14305f;background:#fffaf0;border-radius:0 8px 8px 0;line-height:1.4}.bln-tr:empty{display:none}.bln-tr small,.blw small{display:block;font-size:.95rem;color:#4d4d4d;margin-top:3px}'+
'.bln-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.bln-a button,.blw .k{flex:1 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 14px;border-radius:99px;border:2px solid #14305f;background:transparent;color:#14305f;font-weight:700}.bln-a button[aria-pressed=true]{background:#dfe8f8}.bln-a .p,.blw .k.p{background:#14305f;color:#fff}.bln button:disabled,.blw button:disabled{opacity:.5;cursor:default}'+
'.bln-w{margin:8px 0 0;font-size:.98rem;line-height:1.35;color:#5a4200}.bln-w:empty{display:none}.bln-w button{border:0;background:none;text-decoration:underline;font-weight:700;padding:0 8px;color:#14305f}'+
'.bln-see{align-self:center;margin-top:6px;border:0;background:none;font-weight:700;color:#14305f!important;text-decoration:underline;padding:0 12px}'+
'.bln-tb{display:flex;gap:6px;margin:14px 0 8px}.bln-tb button{flex:1;border:2px solid var(--pl);background:#fffaf0;border-radius:99px;padding:0 8px;font-weight:700}.bln-tb button[aria-selected=true]{background:#14305f;border-color:#14305f;color:#fff}'+
'.bln input{width:100%;box-sizing:border-box;min-height:46px;padding:0 16px;border-radius:99px;border:2px solid var(--pl);background:#fffaf0;font:inherit;font-size:1.05rem;color:var(--pi)}'+
'.bln-l{flex:1;min-height:0;overflow:auto;margin-top:10px;padding-bottom:calc(20px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}.bln.fu{overflow:hidden}'+
'.bln-d{margin:14px 0 2px;font-size:.95rem;font-weight:700;color:var(--pm)}.bln-r{display:flex;gap:6px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #e0cb86}.bln-r>div:first-child{flex:1;min-width:0}'+
'.bln-r p{margin:0;font-size:1.1rem;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--pi)}.bln-r p.r{color:#3f4a5c;font-size:1.02rem}.bln-r span.c{display:inline-flex;align-items:center;gap:4px;margin:5px 8px 0 0;font-size:.95rem;font-weight:700;color:var(--pm)}.bln-r span.c.g{color:#1c6b3a}.bln-ra{display:flex;flex:none}.bln-ra button[aria-pressed=true]{background:#14305f;color:#fff}'+
'.blw{position:absolute;z-index:9500;width:min(320px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;background:#fdf3cf;color:#17202f;border:1px solid #e4cf8a;border-radius:14px;box-shadow:0 12px 30px rgba(11,23,51,.35);font-size:1.05rem;line-height:1.4;text-align:left;animation:blnin .15s ease-out}.blw .t{display:flex;align-items:flex-start;gap:8px}.blw .t b{flex:1;font-size:1.2rem;padding-top:8px;overflow-wrap:anywhere}.blw .t button{width:44px;margin:-6px -8px 0 0;border:0;background:none;padding:0;color:#665017}.blw .m{margin:2px 0 10px}.blw .k{width:100%}'+
'.bln-hl{background:#ffe48a;color:#17202f;border-radius:3px}.bln-tip{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:#fdf3cf;color:#4a3606;font-size:1.02rem;line-height:1.4}#out.bln-on .qq,#out.bln-on .qa-a,#out.bln-on .say,#out.bln-on .dtext,#out.bln-on .vrow span{cursor:pointer}'+
'body.bln-lock{overflow:hidden}.bln-adm{margin:0;padding:0}.hband .bln-adm{padding:2px 14px 6px}.bln-adm{list-style:none}.bln-adm li{padding:9px 0;border-bottom:1px solid var(--line,#ccc)}.bln-adm p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.bln-adm small{color:var(--muted,#666);font-size:.92rem}.bln-adm button{font:inherit;font-weight:700;min-height:38px;padding:0 14px;border-radius:99px;border:2px solid var(--accent,#c9a13b);background:transparent;color:var(--ink,#111);cursor:pointer;margin-top:6px}';
D.head.append(s);}
/* ----- bilhete e folha ----- */
var ta,trb,wbox,lbox,sv,askB,trB;
function paintWarn(){if(!panel||!wbox)return;wbox.textContent='';if(undo){wbox.append(t('gone'));var b=h('button','',t('undo'));b.type='button';b.addEventListener('click',function(){clearTimeout(undo.tm);rows.push(undo.r);rows.sort(function(x,y){return x.created_at<y.created_at?1:-1;});put(undo.r);undo=null;paintWarn();paintList();});wbox.append(b);}else if(warn)wbox.textContent=t(warn);}
function saveDraft(){if(!editId)ls(K('d'),ta.value||ask?{b:ta.value,a:ask,t:draftTr}:null);}
function grow(){ta.style.height='auto';ta.style.height=Math.max(96,Math.min(ta.scrollHeight,full?320:192))+'px';sv.disabled=!ta.value.trim();if(trB)trB.disabled=sv.disabled;}
function reset(){editId=null;ask=false;draftTr=null;ls(K('d'),null);}
function save(){var v=ta.value.trim();if(!v)return;
  if(editId){var r=rows.filter(function(x){return x.id===editId;})[0];if(r){if(r.body!==v)r.tr=null;r.body=v;if(draftTr)r.tr=draftTr;if(ask&&!r.ask)r.answered_at=null;r.ask=ask;put(r);}}
  else add('note',v,draftTr,lesson(),ask);
  reset();warn='';undo=null;paint();wbox.textContent=t('saved');snd('open');setTimeout(function(){if(panel)paintWarn();},2200);}
function chip(k,txt,g){var c=h('span','c'+(g?' g':''));c.innerHTML=k?ic(k,16):'';c.append(txt);return c;}
function paintList(){
  if(!lbox)return;lbox.textContent='';var f=norm(find),L=rows.filter(function(r){return (tab==='all'||(tab==='q'?r.ask:r.kind==='word'))&&(!f||norm(r.body+' '+(r.tr||'')).indexOf(f)>=0);}),last='';
  if(!L.length)lbox.append(h('p','bln-w',f?t('no0'):t('none')));
  L.forEach(function(r){
    var d=new Date(r.created_at).toLocaleDateString({pt:'pt-BR',es:'es',en:'en-GB'}[lg()],{day:'numeric',month:'long'});if(d!==last){lbox.append(h('div','bln-d',d));last=d;}
    var e=h('div','bln-r'),m=h('div'),ra=h('div','bln-ra');m.append(h('p','',r.body));if(r.tr)m.append(h('p','r',r.tr));
    if(r.lesson)m.append(chip('',t('les')+' '+r.lesson));if(r.ask)m.append(r.answered_at?chip('ok',t('done'),1):chip('ask',t('ask')));
    var ab=bt('','ask',t('ask'),function(){r.ask=!r.ask;if(r.ask)r.answered_at=null;put(r);paintList();});ab.setAttribute('aria-pressed',String(!!r.ask&&!r.answered_at));
    ra.append(ab,bt('','pen',t('edit'),function(){editId=r.id;ask=!!r.ask;draftTr=r.tr||null;paint(r.body);ta.focus();}),
      bt('','del',t('del'),function(){rows=rows.filter(function(x){return x!==r;});if(undo)clearTimeout(undo.tm);if(editId===r.id){reset();paint();}drop(r.id);undo={r:r,tm:setTimeout(function(){undo=null;paintWarn();},7000)};paintWarn();paintList();}));
    e.append(m,ra);lbox.append(e);});
}
function paint(val){
  var had=ta&&val===undefined?ta.value:null;if(val===undefined&&!editId){var d=ls(K('d'));had=d?d.b:'';ask=d?!!d.a:false;draftTr=d&&d.t||null;}
  panel.textContent='';panel.className='bln '+(full?'fu':'sm');panel.setAttribute('data-noi18n','1');panel.setAttribute('aria-label',t('name'));D.body.classList.toggle('bln-lock',full);
  var hd=h('div','bln-h');hd.append(h('h2','',full?t('name'):t('quick')));
  if(!full)hd.append(bt('','s',t('find'),function(){full=true;paint();var i=panel.querySelector('input');if(i)i.focus();}));
  hd.append(bt('',full?'dn':'up',full?t('shr'):t('exp'),function(){full=!full;find='';paint();}),bt('','x',t('close'),function(){close();}));
  ta=h('textarea');ta.maxLength=1000;ta.placeholder=t('ph');ta.setAttribute('aria-label',t('quick'));ta.value=val!==undefined?val:had||'';
  ta.addEventListener('input',function(){draftTr=null;trb.textContent='';saveDraft();grow();});ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))save();});
  trb=h('div','bln-tr');trb.setAttribute('aria-live','polite');if(draftTr)trb.textContent=draftTr;
  var ac=h('div','bln-a');askB=bt('','ask',t('ask'),function(){ask=!ask;askB.setAttribute('aria-pressed',String(ask));saveDraft();},true);askB.setAttribute('aria-pressed',String(ask));ac.append(askB);
  trB=null;if(!CHECK){trB=bt('','tr',t('tr'),function(){var v=ta.value.trim();if(!v)return;var x=trb,f=ta;x.textContent=a('wait');trB.disabled=true;translate(v.slice(0,200)).then(function(d){if(f.value.trim()!==v)return;draftTr=d.tr;saveDraft();x.textContent=d.tr;if(d.hint)x.append(h('small','',d.hint));},function(e){x.textContent=e.message;}).then(function(){if(trB)trB.disabled=!ta.value.trim();});},true);ac.append(trB);}
  sv=bt('p','',editId?t('upd'):t('save'),save,true);ac.append(sv);
  if(editId)ac.append(bt('','',t('cancel'),function(){reset();paint();},true));
  wbox=h('div','bln-w');wbox.setAttribute('role','status');panel.append(hd,ta,trb,ac,wbox);lbox=null;
  if(full){
    var tb=h('div','bln-tb');tb.setAttribute('role','tablist');[['all','all'],['q','qs'],['w','ws']].forEach(function(x){var b=h('button','',t(x[1]));b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(tab===x[0]));b.addEventListener('click',function(){tab=x[0];tb.querySelectorAll('button').forEach(function(y){y.setAttribute('aria-selected',String(y===b));});paintList();});tb.append(b);});
    var i=h('input');i.type='search';i.placeholder=t('find');i.setAttribute('aria-label',t('find'));i.value=find;i.addEventListener('input',function(){find=i.value;paintList();});
    lbox=h('div','bln-l');panel.append(tb,i,lbox);paintList();
  }else if(rows.length)panel.append(function(){var b=h('button','bln-see',t('see')+' ('+rows.length+')');b.type='button';b.addEventListener('click',function(){full=true;tab='all';paint();});return b;}());
  paintWarn();grow();
}
function open(){if(panel)return;opener=D.activeElement;closeWord();panel=h('div','bln sm');panel.setAttribute('role','dialog');
  var g=btns.map(function(b){return b.getBoundingClientRect();}).filter(function(r){return r.width&&r.bottom<innerHeight/2;})[0];panel.style.setProperty('--bt',Math.max(12,g?Math.round(g.bottom+10):12)+'px');
  D.body.append(panel);ta=null;full=false;find='';paint();ta.focus();btns.forEach(function(b){b.setAttribute('aria-expanded','true');});snd('open');pull();}
function close(){if(!panel)return;if(editId)reset();panel.remove();panel=ta=lbox=wbox=null;full=false;D.body.classList.remove('bln-lock');btns.forEach(function(b){b.setAttribute('aria-expanded','false');});snd('close');try{if(opener&&opener.focus)opener.focus();}catch(e){}}
function button(){css();var b=bt('bln-b','pen',t('name'),function(e){e.stopPropagation();panel?close():open();});b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('data-noi18n','1');btns.push(b);return b;}
/* ----- toque em uma palavra da licao ----- */
var pop=null,mark=null,popN=0;
function closeWord(){if(pop){pop.remove();pop=null;}if(mark&&mark.parentNode){var p=mark.parentNode;p.replaceChild(D.createTextNode(mark.textContent),mark);p.normalize();}mark=null;}
function wordAt(el,x,y){
  var w=D.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,re=/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu,r=D.createRange();
  while((n=w.nextNode())){var m;re.lastIndex=0;while((m=re.exec(n.data))){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);var c=r.getClientRects();for(var i=0;i<c.length;i++)if(x>=c[i].left-2&&x<=c[i].right+2&&y>=c[i].top-3&&y<=c[i].bottom+3)return {n:n,i:m.index,w:m[0]};}}
  return null;}
function words(){
  var out=D.getElementById('out');if(!out||CHECK||NOEX||!/(^|\/)lessons(\.html)?$/.test(location.pathname))return;out.classList.add('bln-on');
  function tip(){if(ls('bl-notes-tip')||D.querySelector('.bln-tip'))return;var f=out.querySelector('.qa,.say,.vrow');if(!f)return;var p=h('p','bln-tip',a('tip'));p.setAttribute('data-noi18n','1');(f.closest('.par')||f).before(p);}
  tip();new MutationObserver(function(m){if(m.some(function(x){return x.target===out;})){closeWord();tip();}}).observe(out,{childList:true});
  out.addEventListener('click',function(e){
    if(e.target.closest('a,button,summary,audio,input,select'))return;
    var el=e.target.closest('.qq,.qa-a,.say,.dtext,.vrow span');closeWord();if(!el)return;
    var v=el.matches('.vrow span'),txt,ctx='';
    if(v){txt=el.textContent.trim();var b=(el.closest('.vrow')),f=norm(txt).replace(/^to /,''),big=f.split(/[^a-z]+/).sort(function(x,y){return y.length-x.length;})[0]||f,near='',k=0;while((b=b.nextElementSibling)&&k++<14){var bt2=norm(b.textContent);if(bt2.indexOf(f)>=0){ctx=b.textContent;break;}if(!near&&bt2.indexOf(big.slice(0,Math.max(4,big.length-2)))>=0)near=b.textContent;}ctx=(ctx||near).slice(0,380);}
    else{var r=wordAt(el,e.clientX,e.clientY);if(!r)return;txt=r.w;ctx=el.textContent;var qa=el.closest('.qa');if(qa)ctx=Array.from(qa.children,function(c){return c.textContent;}).join(' ');
      if(ctx.length>400){var at=Math.max(0,el.textContent.indexOf(txt)-180);ctx=el.textContent.slice(at,at+380);}
      var g=D.createRange();g.setStart(r.n,r.i);g.setEnd(r.n,r.i+r.w.length);mark=h('span','bln-hl');g.surroundContents(mark);}
    if(!txt)return;ls('bl-notes-tip',1);var tp=D.querySelector('.bln-tip');if(tp)tp.remove();word(txt.slice(0,200),ctx,mark||el);
  });
  D.addEventListener('pointerdown',function(e){if(pop&&!pop.contains(e.target)&&!e.target.closest('#out'))closeWord();});
}
function word(txt,ctx,at){
  var id=++popN,les=lesson(),tr=null,b=at.getBoundingClientRect();pop=h('div','blw');pop.setAttribute('role','dialog');pop.setAttribute('aria-label',txt);pop.setAttribute('data-noi18n','1');
  var tp=h('div','t'),m=h('div','m',a('wait'));m.setAttribute('aria-live','polite');tp.append(h('b','',txt),bt('','x',t('close'),closeWord));
  var k=bt('k p','',t('keep'),function(){add('word',txt,tr,les,false);kept();snd('open');},true);function kept(){k.disabled=true;k.innerHTML=ic('ok',19);k.append(h('span','',t('kept')));}
  pop.append(tp,m,k);D.body.append(pop);
  if(rows.some(function(r){return r.kind==='word'&&norm(r.body)===norm(txt);}))kept();
  function place(){var w=pop.offsetWidth,H=pop.offsetHeight,below=b.bottom+8+H<innerHeight||b.top<H+90;pop.style.left=Math.max(12,Math.min(b.left+b.width/2-w/2,D.documentElement.clientWidth-w-12))+scrollX+'px';pop.style.top=(below?b.bottom+8:b.top-H-8)+scrollY+'px';}
  var sy=scrollY;place();
  translate(txt,ctx).then(function(d){if(id!==popN||!pop)return;tr=d.tr;m.textContent=d.tr;if(d.hint)m.append(h('small','',d.hint));
    /* guardou antes de a traducao chegar: completa a anotacao */
    var r=k.disabled&&rows.filter(function(x){return x.kind==='word'&&x.body===txt&&!x.tr;})[0];if(r){r.tr=tr;put(r);}
  },function(e){if(id===popN&&pop)m.textContent=e.message;}).then(function(){if(id===popN&&pop&&scrollY===sy)place();});
}
/* ----- professor ----- */
function list(box,x){
  css();return Promise.resolve(pub(x.sb).from('student_notes').select('id,kind,body,tr,lesson,ask,answered_at,created_at').eq('user_id',x.uid).eq('lang',x.es?'es':'en').order('created_at',{ascending:false}).limit(300)).then(function(r){
    var L=(r&&r.data)||[];box.textContent='';if(!L.length)return 0;
    L.sort(function(m,n){return (n.ask&&!n.answered_at?1:0)-(m.ask&&!m.answered_at?1:0);});var u=h('ul','bln-adm'),N=12;
    function draw(){u.textContent='';L.slice(0,N).forEach(function(n){u.append(item(x.sb,n));});if(L.length>N){var li=h('li'),b=h('button','','Ver todas ('+L.length+')');b.type='button';b.addEventListener('click',function(){N=L.length;draw();});li.append(b);u.append(li);}}
    draw();box.append(u);return L.length;});}
function item(sb,n){
  css();var li=h('li'),s=h('small'),b=null,d=new Date(n.created_at).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});li.append(h('p','',n.body+(n.tr?' · '+n.tr:'')),s);
  function p(){s.textContent=[d,n.lesson?'Lição '+n.lesson:'',n.kind==='word'?'palavra guardada':'',n.ask?(n.answered_at?'respondida':'quer perguntar na aula'):''].filter(Boolean).join(' · ');if(b)b.textContent=n.answered_at?'Marcar como não respondida':'Marcar como respondida';}
  if(n.ask){b=h('button');b.type='button';b.addEventListener('click',function(){b.disabled=true;var v=!n.answered_at;Promise.resolve(pub(sb).rpc('note_answered',{p_id:n.id,p_on:v})).then(function(r){b.disabled=false;if(r&&r.error)throw r.error;n.answered_at=v?new Date().toISOString():null;p();}).catch(function(){b.disabled=false;s.textContent='Não consegui salvar. Tente de novo.';});});li.append(h('div'));li.lastChild.append(b);}
  p();return li;}
W.BLNotes={
  init:function(x){if(o||!x||!x.sb||!x.user||NOEX)return;o=x;U=x.user.id;C=x.es?'es':'en';rows=ls(K('rows'))||[];q=ls(K('q'))||[];css();
    if(x.bar){var b=button(),r=x.bar.querySelector('.n-bell')||x.bar.querySelector('.g-um');if(r)x.bar.insertBefore(b,r);else x.bar.append(b);}
    D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(pop)closeWord();else if(panel)close();});
    W.addEventListener('online',function(){flush();});if(q.length)flush();words();
    try{D.dispatchEvent(new CustomEvent('bl-notes'));}catch(e){}},
  ready:function(){return !!o;},button:button,toggle:function(){if(o)panel?close():open();},list:list,item:item};
})();
