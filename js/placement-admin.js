/* Painel > Nivelamento: fila de quem falta chamar e revisão da devolutiva antes do envio.
   BLPlace.mount(box,msg,{sb,el,card,days,onCount}) */
(function(){
'use strict';
var X,ROWS=[],TAB='todo',BOX,MSG,OV=null;
var SITE='https://www.britlandacademy.co.uk/app/';
var CEFR=['A1','A2','B1','B2','C1','C2'];
var IC={back:'<path d="M15 5l-7 7 7 7"/>',pen:'<path d="M4 20l1-4L16 5l3 3L8 19zM13 8l3 3"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',re:'<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',chk:'<path d="M5 12l5 5 9-10"/>'};
var el;
function ico(k){var s=document.createElement('span');s.className='plq-ic';s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';return s;}
function css(){
  if(document.getElementById('plq-css'))return;
  var s=document.createElement('style');s.id='plq-css';
  s.textContent='.plq-ic{display:inline-flex;vertical-align:-3px;margin-right:6px}.plq-ic svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
  +'.plq-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}.plq-tabs button{border-radius:99px}'
  +'.plq-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.plq-lv{width:48px;height:48px;flex:none;border-radius:50%;border:2px solid var(--accent);display:flex;align-items:center;justify-content:center;font-weight:700}'
  +'.plq-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.plq-chips span{border:1px solid var(--line);border-radius:99px;padding:2px 10px;font-size:.8rem}.plq-chips span.hot{background:var(--ok-bg);color:var(--ok);border-color:transparent}.plq-chips span.late{background:var(--warn-bg);color:var(--warn);border-color:transparent}'
  +'.plq-btns{display:flex;flex-wrap:wrap;gap:8px}.plq-btns button{min-height:40px}.plq details>summary{cursor:pointer;color:var(--muted);font-size:.86rem;margin-top:10px}.plq details .pc{margin:10px 0 0}'
  +'.plq-ov{position:fixed;inset:0;z-index:1200;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}.plq-sc{flex:1;overflow:auto;padding:14px 14px 20px}.plq-w{max-width:640px;margin:0 auto;width:100%}'
  +'.plq-sec{border-bottom:1px solid var(--line);padding:10px 0}.plq-sec .h{display:flex;justify-content:space-between;align-items:center;gap:8px}.plq-sec p{margin:4px 0 0;white-space:pre-line}.plq-pn{background:none!important;border:0!important;box-shadow:none!important;color:var(--accent)!important;min-height:36px!important;padding:4px 8px!important}'
  +'.plq-sec textarea{display:block;width:100%;box-sizing:border-box;font:inherit;line-height:1.45;color:var(--ink);background:var(--surface);border:2px solid var(--line);border-radius:12px;padding:9px 11px;margin:6px 0;resize:vertical}.plq-sec label{display:block;font-size:.8rem;color:var(--muted);margin-top:6px}.plq-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}'
  +'.plq-fx{border-top:1px solid var(--line);padding:10px 14px calc(14px + env(safe-area-inset-bottom))}.plq-fx .plq-w{display:flex;flex-wrap:wrap;gap:8px}.plq-fx button{min-height:44px;flex:1;padding:6px 8px;font-size:.84rem;line-height:1.2;justify-content:center;text-align:center}.plq-fx button.go{flex-basis:100%}'
  +'.plq-priv{border:1px dashed var(--line);border-radius:12px;padding:10px 12px;margin:10px 0}.plq-ov ul{margin:6px 0 0;padding-left:18px}';
  document.head.appendChild(s);
}
function chan(c){c=String(c||'');if(/^Instagram @/.test(c))return 'ig';if(/^X @/.test(c))return 'x';if(/@[^\s]+\.[a-z]{2,}/i.test(c))return 'mail';return 'wa';}
var CH={wa:'WhatsApp',mail:'E-mail',ig:'Instagram',x:'X'};
function mailOf(c){return (String(c).match(/[^\s@·]+@[^\s@·]+\.[a-z]{2,}/i)||[''])[0];}
function userOf(c){var m=String(c).match(/^(?:Instagram|X) @([A-Za-z0-9._]+)/);return m?m[1]:'';}
function digits(c){return String(c||'').replace(/\D/g,'');}
function lang(p){return p.test_lang||(p.answers&&p.answers.lang)||'en';}
var LN={en:'Inglês',es:'Espanhol',pt:'Português'};
function ago(ts){var d=Math.floor((Date.now()-Date.parse(ts))/864e5);return d<1?'hoje':d===1?'há 1 dia':'há '+d+' dias';}
function first(p){return String(p.name||'').trim().split(/\s+/)[0];}
function isDone(p){return !!(p.contacted_at||p.user_id);}
function say(t,bad){if(!MSG)return;MSG.textContent=t||'';MSG.className='msg'+(bad?' bad':'');}
function upd(p,o){return X.sb.from('placement').update(o).eq('id',p.id).then(function(r){if(r.error)throw r.error;for(var k in o)p[k]=o[k];});}
function fn(body){return X.sb.functions.invoke('placement-map',{body:body}).then(function(r){if(r.error)throw r.error;return r.data;});}
function load(){
  return Promise.resolve(X.sb.rpc('placement_link')).catch(function(){}).then(function(){return X.sb.from('placement').select('*').order('created_at',{ascending:false}).limit(300);}).then(function(r){
    if(r.error){say('Erro ao carregar: '+r.error.message,true);return;}
    ROWS=r.data||[];say(ROWS.length?'':'Ainda sem resultados.');draw();
  });
}
function booking(p){var b=p.booking||{},D=['Seg','Ter','Qua','Qui','Sex','Sáb'],P={m:'manhã',t:'tarde',n:'noite'};return (b.days||[]).map(function(d){return D[d];}).join(', ')+' · '+(b.periods||[]).map(function(x){return P[x];}).join(', ')+(b.tz?' ('+b.tz+')':'');}
function draw(){
  if(!BOX)return;
  var todo=ROWS.filter(function(p){return !isDone(p);}),done=ROWS.filter(isDone);
  done.sort(function(a,b){return (b.booked_at?1:0)-(a.booked_at?1:0);});
  if(X.onCount)X.onCount(todo.length);
  BOX.textContent='';BOX.className='plq';
  if(!ROWS.length)return;
  var tab=function(k,t){return el('button',{type:'button',class:TAB===k?'':'ghost','aria-pressed':String(TAB===k),onclick:function(){TAB=k;draw();}},t);};
  BOX.append(el('div',{class:'plq-tabs'},tab('todo','A chamar ('+todo.length+')'),tab('done','Contatados ('+done.length+')')));
  var list=TAB==='todo'?todo:done;
  if(!list.length)BOX.append(el('p',{class:'hint'},TAB==='todo'?'Ninguém esperando. Tudo em dia.':'Ainda ninguém.'));
  list.forEach(function(p){BOX.append(item(p));});
}
function where(p){
  var g=p.geo;if(!g)return '';var o=[];
  try{if(g.cc)o.push(new Intl.DisplayNames(['pt-BR'],{type:'region'}).of(g.cc));}catch(e){if(g.cc)o.push(g.cc);}
  if(g.uf)o.push(g.uf);else if(g.city)o.push(g.city);
  var t=o.join(', ');if(!t&&g.tz)t=g.tz.replace(/_/g,' ');
  if(t&&g.est)t+=' (estimado pelo DDD)';
  return t;
}
function from(p){var g=p.geo||{};var r=g.origin||(g.ref?String(g.ref).replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'');return r;}
function item(p){
  var c=chan(p.contact),days=Math.floor((Date.now()-Date.parse(p.created_at))/864e5);
  var chips=el('div',{class:'plq-chips'});
  if(!isDone(p))chips.append(el('span',{class:days>=2?'late':''},ago(p.created_at)));
  var w=where(p);if(w)chips.append(el('span',{},w));
  var fr=from(p);if(fr)chips.append(el('span',{},'Veio de '+fr));
  if(p.sent_at)chips.append(el('span',{},'Análise enviada '+ago(p.sent_at)));
  if(p.opened_at)chips.append(el('span',{class:'hot'},'Abriu o mapa'));
  if(p.booked_at)chips.append(el('span',{class:'hot'},'Pediu as 2 aulas: '+booking(p)));
  var btns=el('div',{class:'plq-btns'});
  btns.append(el('button',{type:'button',class:isDone(p)?'ghost':'',onclick:function(){review(p);}},isDone(p)?'Ver análise':'Revisar e enviar'));
  var wa=p.whatsapp||(c==='wa'?p.contact:'');
  if(wa&&p.booked_at)btns.append(el('button',{type:'button',onclick:function(){window.open('https://wa.me/'+digits(wa)+'?text='+encodeURIComponent('Oi, '+first(p)+'! Aqui é o Professor Paulo, da Britland Academy. Recebi o seu pedido das duas aulas experimentais.'),'_blank','noopener');}},'Chamar no WhatsApp'));
  if(!isDone(p))btns.append(el('button',{type:'button',class:'ghost',onclick:function(){upd(p,{contacted_at:new Date().toISOString()}).then(draw,fail);}},ico('chk'),'Já contatei'));
  else if(p.contacted_at&&!p.user_id)btns.append(el('button',{type:'button',class:'ghost',onclick:function(){upd(p,{contacted_at:null}).then(draw,fail);}},'Desfazer'));
  var det=el('details',{},el('summary',{},'Detalhes do teste'));
  det.addEventListener('toggle',function(){if(det.open&&det.children.length===1)det.append(X.card(p,function(){X.sb.from('placement').delete().eq('id',p.id).then(function(r){if(r.error)fail(r.error);else load();});}));});
  return el('article',{class:'pc'},el('div',{class:'plq-top'},el('div',{},el('h3',{},p.name),el('div',{class:'meta'},CH[c]+' · '+LN[lang(p)]+' · '+p.contact+(p.whatsapp?' · WhatsApp '+p.whatsapp:''))),el('b',{class:'plq-lv'},p.cefr||'–')),chips,btns,det);
}
function fail(e){say('Erro: '+((e&&e.message)||e),true);}
var AFTER=null;
function close(){if(OV){OV.remove();OV=null;document.body.style.overflow='';}draw();if(AFTER){var f=AFTER;AFTER=null;f();}}
function facts(p){
  var sk=p.skills||(p.answers&&p.answers.skills)||{},tm=sk.tm||{},b=sk.beh,u=el('ul',{});
  if(tm.avg)u.append(el('li',{},'Tempo médio por pergunta: '+Math.round(tm.avg)+' s'));
  if(b){u.append(el('li',{},'Repetiu o áudio '+b.rp+(b.rp===1?' vez':' vezes')));u.append(el('li',{},'Trocou de resposta em '+b.ch+(b.ch===1?' pergunta':' perguntas')+(b.ch?' ('+b.ok+' para a certa)':'')));}
  else u.append(el('li',{},'Teste feito antes do registro de áudios e trocas.'));
  var wr=el('ul',{});(sk.wr||[]).forEach(function(w){wr.append(el('li',{},w[2]+' · marcou "'+w[3]+'" · certo "'+w[4]+'"'));});
  var priv=el('div',{class:'plq-priv'},el('b',{},ico('lock'),'Só você vê'),el('ul',{},el('li',{},'Saiu da tela '+(tm.blur||0)+' vez(es)'),el('li',{},tm.paste?'Colou texto '+tm.paste+' vez(es)':'Nada foi colado'),p.suggested_stage?el('li',{},'Entrada sugerida: Estágio '+p.suggested_stage):null));
  return el('div',{},X.card(p,function(){X.sb.from('placement').delete().eq('id',p.id).then(function(){close();if(BOX)load();});}),el('div',{class:'plq-sec'},el('b',{},'Como fez o teste'),u),sk.wr&&sk.wr.length?el('div',{class:'plq-sec'},el('b',{},'O que marcou errado'),wr):null,priv);
}
function lines(a){return (a||[]).join('\n');}
function unl(s){return s.split('\n').map(function(x){return x.trim();}).filter(Boolean);}
/* cada seção: título, como mostrar, campos editáveis e quais partes do mapa a "Reescrever" troca */
function sections(m){
  var f=function(label,get,set,rows){return {label:label,get:get,set:set,rows:rows||3};};
  var a=[
   {t:'Abertura',keys:['headline'],f:[f('',function(){return m.headline;},function(v){m.headline=v.trim();},2)]},
   {t:'Onde você brilha',keys:['shine'],f:[f('',function(){return m.shine.long;},function(v){m.shine.long=v.trim();},4)]},
   {t:m.focus.title,keys:['focus'],f:[f('',function(){return m.focus.long;},function(v){m.focus.long=v.trim();},7),f('Etiquetas do e-mail (uma por linha)',function(){return lines(m.focus.tags);},function(v){m.focus.tags=unl(v).slice(0,3);})]},
   {t:'O que vamos destravar',keys:['fix'],f:[f('Correções (uma por linha: errado = certo)',function(){return (m.fix.pairs||[]).map(function(x){return x[0]+' = '+x[1];}).join('\n');},function(v){m.fix.pairs=unl(v).map(function(l){var i=l.indexOf('=');return i<0?null:[l.slice(0,i).trim(),l.slice(i+1).trim()];}).filter(Boolean).slice(0,5);},5),f('Explicação',function(){return m.fix.long;},function(v){m.fix.long=v.trim();},5)]}];
  if(m.voice)a.push({t:'Sua voz',keys:['voice'],f:[f('No e-mail',function(){return m.voice.short;},function(v){m.voice.short=v.trim();},2),f('Na página',function(){return m.voice.long;},function(v){m.voice.long=v.trim();},4)]});
  a.push({t:'Seu jeito de responder',keys:['way'],f:[f('No e-mail',function(){return m.way.short;},function(v){m.way.short=v.trim();},2),f('Na página',function(){return m.way.long;},function(v){m.way.long=v.trim();},4)]});
  a.push({t:'Plano de 15 minutos',keys:['plan'],f:[f('Passos na página (um por linha)',function(){return lines(m.plan.steps);},function(v){m.plan.steps=unl(v).slice(0,3);},5),f('Etiquetas do e-mail (uma por linha)',function(){return lines(m.plan.tags);},function(v){m.plan.tags=unl(v).slice(0,3);})]});
  a.push({t:'Um recado meu',keys:['note'],f:[f('',function(){return m.note;},function(v){m.note=v.trim();},4)]});
  return a;
}
function review(p){
  css();if(OV)OV.remove();
  var body=el('div',{class:'plq-w'}),foot=el('div',{class:'plq-w'}),note=el('p',{class:'msg','aria-live':'polite'}),m=p.map,view='text';
  OV=el('div',{class:'plq-ov',role:'dialog','aria-modal':'true','aria-label':'Revisão da análise'},el('div',{class:'plq-sc'},body),el('div',{class:'plq-fx'},foot));
  document.body.appendChild(OV);document.body.style.overflow='hidden';
  var c=chan(p.contact);
  function tell(t,bad){note.textContent=t||'';note.className='msg'+(bad?' bad':'');}
  function head(){return [el('button',{type:'button',class:'ghost',onclick:close},ico('back'),'Voltar à fila'),el('div',{class:'plq-top',style:'margin:10px 0'},el('div',{},el('h3',{style:'margin:0'},p.name),el('div',{class:'meta'},CH[c]+' · '+LN[lang(p)]+' · fez o teste '+ago(p.created_at)+(where(p)?' · '+where(p):''))),el('b',{class:'plq-lv'},p.cefr||'–'))];}
  function render(){
    body.textContent='';foot.textContent='';
    head().forEach(function(x){body.append(x);});body.append(note);
    if(!m){body.append(el('p',{class:'hint'},'Preparando a análise. Pode levar até um minuto.'));return;}
    if(view==='data'){body.append(facts(p));}
    else{
      if(m.ai===false)body.append(el('p',{class:'msg bad'},'A inteligência artificial demorou e este é um texto padrão. Toque em "Escrever tudo de novo".'),el('button',{type:'button',class:'ghost',onclick:function(){rewrite(null,this);}},ico('re'),'Escrever tudo de novo'));
      body.append(el('p',{class:'hint'},'Este é o texto que '+first(p)+' vai receber. Toque no lápis para alterar.'));
      sections(m).forEach(function(s){body.append(section(s));});
    }
    var go=c==='mail'||mailOf(p.contact)?'Aprovar e enviar':c==='wa'?'Aprovar e abrir WhatsApp':'Aprovar, copiar mensagem e abrir '+CH[c];
    foot.append(el('button',{type:'button',class:'ghost',onclick:function(){view=view==='data'?'text':'data';render();OV.firstChild.scrollTop=0;}},view==='data'?'Ver o texto':'Ver análise do teste'),
      el('button',{type:'button',class:'ghost',onclick:function(){window.open('mapa.html#c='+p.map_code+'&p=1','_blank','noopener');}},'Ver a página'));
    if(c==='mail'||mailOf(p.contact))foot.append(el('button',{type:'button',class:'ghost',onclick:function(){var b=this;b.disabled=true;tell('Enviando o teste…');fn({action:'send',id:p.id,test:true}).then(function(){tell('E-mail de teste enviado para você.');b.disabled=false;},function(){tell('O e-mail de teste não saiu. Tente de novo.',true);b.disabled=false;});}},'E-mail de teste'));
    foot.append(el('button',{type:'button',class:'go',onclick:function(){approve(this);}},ico('send'),p.sent_at?go.replace('Aprovar e enviar','Enviar de novo'):go));
  }
  function section(s){
    var box=el('div',{class:'plq-sec'});
    function read(){
      box.textContent='';
      var txt=s.f.map(function(f){var v=f.get();return v&&f.label?f.label.replace(/ \(.*\)$/,'')+':\n'+v:v;}).filter(Boolean).join('\n\n');
      box.append(el('div',{class:'h'},el('b',{},s.t),el('button',{type:'button',class:'plq-pn','aria-label':'Editar '+s.t,onclick:edit},ico('pen'))),el('p',{},txt||'(vazio)'));
    }
    function edit(){
      box.textContent='';box.append(el('b',{},s.t));
      var areas=s.f.map(function(f){var t=el('textarea',{rows:String(f.rows)});t.value=f.get()||'';if(f.label)box.append(el('label',{},f.label));box.append(t);return t;});
      box.append(el('div',{class:'plq-row'},el('button',{type:'button',class:'ghost',onclick:function(){rewrite(s.keys,this);}},ico('re'),'Reescrever'),el('button',{type:'button',class:'ghost',onclick:read},'Cancelar'),
        el('button',{type:'button',onclick:function(){s.f.forEach(function(f,i){f.set(areas[i].value);});upd(p,{map:m}).then(read,function(){tell('Não foi possível salvar.',true);});}},'Salvar')));
    }
    read();return box;
  }
  function rewrite(keys,btn){
    btn.disabled=true;tell('Escrevendo de novo…');
    var old=JSON.parse(JSON.stringify(m));
    fn({action:'draft',id:p.id,redo:true}).then(function(r){
      if(keys){if(!r.map.ai){m=old;return upd(p,{map:old}).then(function(){render();tell('A inteligência artificial demorou. O texto anterior foi mantido.',true);});}
        keys.forEach(function(k){old[k]=r.map[k];});m=old;}
      else m=r.map;
      return upd(p,{map:m}).then(function(){render();tell('');});
    }).catch(function(){btn.disabled=false;tell('Não foi possível reescrever agora.',true);});
  }
  function mark(){var now=new Date().toISOString();return upd(p,{sent_at:now,contacted_at:p.contacted_at||now});}
  function approve(btn){
    var link=SITE+'mapa.html#c='+p.map_code,pt=m.t!=='en';
    var msg=pt?'Oi, '+m.first+'! Aqui é o Professor Paulo, da Britland Academy. Analisei o seu teste e preparei o seu mapa de nível: '+link:'Hi '+m.first+'! This is teacher Paulo, from Britland Academy. I analysed your test and prepared your level map: '+link;
    var to=mailOf(p.contact);
    if(to){
      window.BL_DLG.confirm('Enviar a análise para '+to+'?').then(function(ok){
        if(!ok)return;btn.disabled=true;tell('Enviando…');
        upd(p,{map:m}).then(function(){return fn({action:'send',id:p.id});}).then(function(){var now=new Date().toISOString();p.sent_at=now;p.contacted_at=p.contacted_at||now;close();say('Análise enviada para '+to+'.');},function(){btn.disabled=false;tell('O e-mail não saiu. Nada foi marcado; tente de novo.',true);});
      });
    }else if(c==='wa'){
      window.open('https://wa.me/'+digits(p.contact)+'?text='+encodeURIComponent(msg),'_blank','noopener');
      mark().then(close,function(){tell('Não foi possível marcar como enviado.',true);});
    }else{
      try{navigator.clipboard.writeText(msg);}catch(e){}
      var u=userOf(p.contact);
      window.open(c==='ig'?'https://ig.me/m/'+u:'https://x.com/'+u,'_blank','noopener');
      mark().then(function(){close();say('Mensagem copiada. É só colar na conversa.');},function(){tell('Não foi possível marcar como enviado.',true);});
    }
  }
  render();
  if(!m||!p.map_code){
    fn({action:'draft',id:p.id}).then(function(r){m=r.map;p.map=r.map;p.map_code=r.code;if(OV)render();},function(){tell('Não foi possível preparar a análise. Volte e tente de novo.',true);});
  }
}
window.BLPlace={/* abre a análise a partir de outra aba (Acessos > Interessados) */open:function(p,opts,depois){if(!X){X=opts;el=opts.el;}for(var i=0;i<ROWS.length;i++)if(ROWS[i].id===p.id)p=ROWS[i];AFTER=depois||null;review(p);},mount:function(box,msg,opts){X=opts;el=opts.el;BOX=box;MSG=msg;css();return load();},review:review};
})();
