/* Agenda do professor · "Não posso dar aula": tira de uma vez as aulas do período, dá 1 aula a repor a cada aluno e avisa com o texto pronto.
   Computador: janela. Celular: dois passos em tela cheia. Nada sai antes da confirmação. Servidor: função dia-sem-aula.
   BLDayOff.mount(depois, aoTerminar): põe o botão logo depois do elemento. */
(function(W){
'use strict';
var D=document,SP='America/Sao_Paulo',LS='bl-dayoff';
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var IC={off:'<circle cx="12" cy="12" r="9"/><path d="M5.8 5.8l12.4 12.4"/>',al:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'};
function ico(k){var s=el('span','dz-i');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';return s;}
function btn(t,cls,fn,k){var b=el('button','dz-b'+(cls?' '+cls:''));b.type='button';if(k)b.appendChild(ico(k));b.appendChild(el('span',null,t));b.onclick=fn;return b;}
function css(){if(D.getElementById('dz-css'))return;var s=el('style');s.id='dz-css';s.textContent=
'.dz-i{display:inline-flex;flex:none}.dz-i svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.dz-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:6px 20px;border-radius:99px;border:2px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer;text-decoration:none;box-sizing:border-box}.dz-b.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.dz-b.r{border-color:var(--bad);color:var(--bad)}.dz-b.sm{min-height:38px;padding:4px 15px;font-size:.88rem}.dz-b[disabled]{opacity:.55;cursor:default}'+
'.dz-top{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}'+
'.dz-ov{position:fixed;inset:0;background:rgba(5,10,24,.7);display:flex;align-items:center;justify-content:center;z-index:9990;padding:16px;color:var(--ink)}.dz-d{width:min(660px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--accent);border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:13px;box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.5)}'+
'.dz-d h2{font-family:var(--font-serif,Georgia,serif);font-size:1.4rem;line-height:1.2;margin:0;text-transform:none;letter-spacing:0;color:var(--ink)}.dz-m{color:var(--muted);font-size:.9rem;line-height:1.45;margin:0}.dz-er{color:var(--bad);font-weight:700}'+
'.dz-p{display:flex;flex-wrap:wrap;gap:8px}.dz-p button{flex:1 1 170px;text-align:left;border:2px solid var(--line);border-radius:14px;padding:10px 14px;background:transparent;color:var(--ink);font:inherit;cursor:pointer;display:grid;gap:2px}.dz-p button[aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,#c9a13b 12%,var(--card))}'+
'.dz-q{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.dz-q input{min-height:42px;padding:4px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit}'+
'.dz-l{display:grid}.dz-l label{display:grid;grid-template-columns:22px auto minmax(0,1fr) auto;gap:11px;align-items:center;padding:9px 0;border-top:1px solid var(--line);cursor:pointer;margin:0;font-weight:400}.dz-l label:first-child{border-top:0}.dz-l input{width:20px;height:20px;margin:0;accent-color:var(--accent);min-height:0}.dz-l b{font-variant-numeric:tabular-nums}.dz-l .dy{font-size:.8rem;font-weight:700;color:var(--muted);padding:10px 0 2px}'+
'.dz-w{color:var(--warn);font-weight:700;font-size:.84rem;display:inline-flex;gap:6px;align-items:center}.dz-w svg{width:16px;height:16px}.dz-g{color:var(--ok);font-weight:700;font-size:.84rem;display:inline-flex;gap:6px;align-items:center}.dz-g svg{width:16px;height:16px}'+
'.dz-k{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--surface);display:grid;gap:8px}.dz-k.w{border-color:var(--warn)}.dz-k .h{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;flex-wrap:wrap}.dz-k .t{line-height:1.5;overflow-wrap:anywhere;white-space:pre-line}.dz-k textarea{width:100%;min-height:120px;box-sizing:border-box;border:1px solid var(--accent);border-radius:10px;background:transparent;color:var(--ink);font:inherit;line-height:1.45;padding:9px 12px;resize:vertical}.dz-k .pn{border:0;background:none;color:var(--gold-ink,#e4c06a);width:40px;height:32px;margin:-5px -8px -5px 0;display:grid;place-items:center;cursor:pointer;padding:0;min-height:0}.dz-k .pn svg{width:17px;height:17px}'+
'.dz-e{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:auto}'+
'@media(max-width:760px){.dz-ov{padding:0;background:var(--bg)}.dz-d{width:100%;height:100%;max-height:none;border:0;border-radius:0;background:var(--bg);box-shadow:none;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))}.dz-d h2{font-size:1.6rem}.dz-p button{flex-basis:100%}.dz-e{flex-direction:column-reverse}.dz-e .dz-b{width:100%}.dz-l label{grid-template-columns:22px auto minmax(0,1fr)}.dz-l label .dz-w{grid-column:3}.dz-l label .dz-m{display:none}}'+
'.dz-b:focus-visible,.dz-p button:focus-visible,.dz-k .pn:focus-visible{outline:3px solid var(--focus,#e4c06a);outline-offset:2px}';
D.head.appendChild(s);}
function ymd(t){return new Intl.DateTimeFormat('en-CA',{timeZone:SP,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));}
function hm(t){return new Intl.DateTimeFormat('pt-BR',{timeZone:SP,hour:'2-digit',minute:'2-digit'}).format(new Date(t));}
function dl(t){var s=new Intl.DateTimeFormat('pt-BR',{timeZone:SP,weekday:'long',day:'2-digit',month:'2-digit'}).format(new Date(t)).replace('-feira','');return s.charAt(0).toUpperCase()+s.slice(1);}
function fimDia(d){return new Date(d+'T23:59:59-03:00').getTime();}
function chama(b){return Promise.resolve(Gate.sb.functions.invoke('dia-sem-aula',{body:b})).then(function(r){if(r&&r.error&&r.error.context&&r.error.context.json)return r.error.context.json().catch(function(){return null;});return r&&r.data;}).then(function(d){if(!d)throw new Error('Sem conexão. Confira a internet e tente de novo.');if(!d.ok)throw new Error(d.erro||'Não deu certo. Tente de novo.');return d;},function(){throw new Error('Sem conexão. Confira a internet e tente de novo.');});}
function guarda(v){try{if(v)localStorage.setItem(LS,JSON.stringify(v));else localStorage.removeItem(LS);}catch(e){}}
function ultimo(){try{var v=JSON.parse(localStorage.getItem(LS)||'null');return v&&Date.now()-v.at<48*36e5?v:null;}catch(e){return null;}}
function copia(t,b){var ok=function(){var s=b.querySelector('span:last-child'),o=s.textContent;s.textContent='Copiada';setTimeout(function(){s.textContent=o;},2000);};
  function velho(){var ta=el('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';D.body.appendChild(ta);ta.select();try{if(D.execCommand('copy'))ok();}catch(e){}ta.remove();}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,velho);else velho();}

function abre(fim){css();
  var ov=el('div','dz-ov'),d=el('div','dz-d'),foco=D.activeElement,ocupado=false,mudou=false,tmr=null;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.appendChild(d);D.body.appendChild(ov);D.documentElement.style.overflow='hidden';
  function fecha(){if(ocupado)return;clearInterval(tmr);ov.remove();D.documentElement.style.overflow='';D.removeEventListener('keydown',tecla);if(mudou&&fim)fim();if(foco&&foco.focus)try{foco.focus();}catch(e){}}
  function tecla(e){if(e.key==='Escape')fecha();}D.addEventListener('keydown',tecla);
  function limpa(t){d.textContent='';d.scrollTop=0;var h=el('h2',null,t);h.tabIndex=-1;h.style.outline='none';ov.setAttribute('aria-label',t);d.appendChild(h);setTimeout(function(){try{h.focus();}catch(e){}},0);}
  var modo='hoje',agora=Date.now(),hj=ymd(agora),ateH='',volta=ymd(agora+864e5),fora={},R=null,TX={},pedido=0;
  function ate(){if(modo==='horas'){var t=ateH?new Date(hj+'T'+ateH+':00-03:00').getTime()-1:0;return t;}if(modo==='dias')return volta>hj?fimDia(ymd(new Date(volta+'T12:00:00-03:00').getTime()-864e5)):0;return fimDia(hj);}
  function dias(){if(modo==='horas')return [];var o=[],t=new Date(hj+'T12:00:00-03:00').getTime(),f=ate();while(t<=f&&o.length<31){o.push(ymd(t));t+=864e5;}return o;}

  /* passo 1: periodo e aulas */
  function passo1(){limpa('Não posso dar aula');d.appendChild(el('p','dz-m','As aulas marcadas saem da agenda, cada aluno ganha uma aula a repor e recebe um aviso. Você confere as mensagens antes de enviar.'));
    var p=el('div','dz-p');[['hoje','Hoje, daqui para a frente','Até o fim do dia'],['horas','Só as próximas horas','Você escolhe até que horas'],['dias','Hoje e mais dias','Você escolhe o dia da volta']].forEach(function(x){var b=el('button');b.type='button';b.setAttribute('aria-pressed',String(modo===x[0]));b.appendChild(el('b',null,x[1]));b.appendChild(el('span','dz-m',x[2]));b.onclick=function(){if(modo===x[0])return;modo=x[0];fora={};passo1();};p.appendChild(b);});d.appendChild(p);
    if(modo!=='hoje'){var q=el('label','dz-q'),i=el('input');q.appendChild(el('span',null,modo==='horas'?'Volto a dar aula às':'Volto a dar aula no dia'));if(modo==='horas'){i.type='time';i.step=1800;i.value=ateH;i.onchange=function(){ateH=i.value;fora={};carrega();};}else{i.type='date';i.min=ymd(agora+864e5);i.max=ymd(agora+30*864e5);i.value=volta;i.onchange=function(){volta=i.value;fora={};carrega();};}q.appendChild(i);if(modo==='horas')q.appendChild(el('span','dz-m','horário de Brasília'));d.appendChild(q);}
    var l=el('div');l.setAttribute('aria-live','polite');d.appendChild(l);var e=el('div','dz-e'),ir=btn('Ver as mensagens','go',passo2);ir.disabled=true;e.appendChild(btn('Voltar','',fecha));e.appendChild(ir);d.appendChild(e);
    function carrega(){var n=++pedido;R=null;ir.disabled=true;l.textContent='';var f=ate();if(!f){l.appendChild(el('p','dz-m',modo==='horas'?'Escolha o horário em que você volta.':'Escolha o dia em que você volta.'));return;}
      if(f<=Date.now()){l.appendChild(el('p','dz-m dz-er','Esse horário já passou. Escolha outro.'));return;}
      l.appendChild(el('p','dz-m','Buscando as aulas…'));
      chama({acao:'ver',ate:new Date(f).toISOString()}).then(function(r){if(n!==pedido||!l.isConnected)return;R=r;l.textContent='';
        if(!r.aulas.length)l.appendChild(el('p','dz-m','Nenhuma aula com aluno neste período.'));
        var bx=el('div','dz-l'),ld='',varios=modo==='dias';
        r.aulas.forEach(function(a){var dd=ymd(a.t);if(varios&&dd!==ld){ld=dd;bx.appendChild(el('div','dy',dl(a.t)));}var lb=el('label'),c=el('input');c.type='checkbox';c.checked=!fora[a.k];c.onchange=function(){if(c.checked)delete fora[a.k];else fora[a.k]=1;conta();};lb.appendChild(c);lb.appendChild(el('b',null,hm(a.t)));lb.appendChild(el('span',null,a.nomes));
          if(a.semWa){var w=el('span','dz-w');w.appendChild(ico('al'));w.appendChild(el('span',null,'sem WhatsApp no app'));lb.appendChild(w);}else lb.appendChild(el('span','dz-m','WhatsApp e app'));bx.appendChild(lb);});
        l.appendChild(bx);
        if(r.sem.length){var s=el('p','dz-m');s.style.marginTop='10px';s.textContent='Fica como está, resolva na Agenda: '+r.sem.map(function(x){return x.titulo+' ('+(varios?dl(x.t)+', ':'')+hm(x.t)+')';}).join('; ')+'.';l.appendChild(s);}
        conta();
      },function(er){if(n!==pedido||!l.isConnected)return;l.textContent='';l.appendChild(el('p','dz-m dz-er',er.message));l.appendChild(btn('Tentar de novo','sm',carrega));});
      function conta(){ir.disabled=!R||!R.aulas.some(function(a){return !fora[a.k];});}}
    carrega();}

  /* passo 2: mensagens */
  function passo2(){var f=Object.keys(fora);limpa('Confira e avise');d.appendChild(el('p','dz-m','Preparando as mensagens…'));var n=++pedido;TX={};
    chama({acao:'ver',ate:new Date(ate()).toISOString(),fora:f}).then(function(r){if(n!==pedido||!ov.isConnected)return;R=r;desenha();},function(er){if(n!==pedido||!ov.isConnected)return;limpa('Não deu certo');d.appendChild(el('p','dz-m dz-er',er.message));var e=el('div','dz-e');e.appendChild(btn('Voltar','',passo1));e.appendChild(btn('Tentar de novo','go',passo2));d.appendChild(e);});}
  function evs(){return R.aulas.filter(function(a){return !fora[a.k];}).map(function(a){return a.k;});}
  function desenha(er){limpa('Confira e avise');var n=evs().length;d.appendChild(el('p','dz-m','Nada foi enviado ainda. Cada aluno vê o horário da cidade dele.'));
    R.msgs.forEach(function(m){var k=el('div','dz-k'+(m.wa?'':' w')),h=el('div','h'),t=el('div','t',TX[m.id]||m.texto),x=el('span');x.style.cssText='display:inline-flex;gap:8px;align-items:center';h.appendChild(el('span',null,m.nomes));
      if(!m.wa){var w=el('span','dz-w');w.appendChild(ico('al'));w.appendChild(el('span',null,'avise você'));x.appendChild(w);}
      var p=el('button','pn');p.type='button';p.setAttribute('aria-label','Editar a mensagem de '+m.nomes);p.appendChild(ico('pen'));p.onclick=function(){p.remove();var ta=el('textarea');ta.maxLength=900;ta.value=TX[m.id]||m.texto;ta.setAttribute('aria-label','Mensagem de '+m.nomes);ta.oninput=function(){TX[m.id]=ta.value;};t.replaceWith(ta);ta.focus();};x.appendChild(p);h.appendChild(x);k.appendChild(h);k.appendChild(t);
      if(!m.wa)k.appendChild(el('div','dz-m','Sem WhatsApp no app. O aviso vai para o sino do app, e você envia a mensagem do seu celular na próxima tela.'));d.appendChild(k);});
    var bl=dias();if(bl.length&&!Object.keys(fora).length)d.appendChild(el('p','dz-m',bl.length>1?'Esses dias ficam bloqueados: ninguém marca aula neles.':'O dia de hoje fica bloqueado: ninguém marca aula nele.'));
    if(er){var q=el('p','dz-m dz-er',er);q.setAttribute('role','alert');d.appendChild(q);}
    var e=el('div','dz-e');e.appendChild(btn('Voltar','',passo1));var go=btn('Cancelar '+n+(n>1?' aulas':' aula')+' e avisar','go',faz);e.appendChild(go);d.appendChild(e);}
  function faz(){var b={acao:'fazer',eventos:evs(),textos:TX,dias:dias()};limpa('Cancelando e avisando…');var p=el('p','dz-m','Não feche esta tela.');p.setAttribute('role','status');d.appendChild(p);ocupado=true;mudou=true;
    chama(b).then(function(r){ocupado=false;var v={at:Date.now(),ref:r.ref,n:r.n,falhas:r.falhas,msgs:r.msgs,bloq:r.bloqueados};if(r.n)guarda(v);
      try{Gate.sb.functions.invoke('gcal-sync',{body:{force:true}}).then(function(){},function(){});}catch(e){}
      if(!r.n&&!r.falhas.length){R=null;limpa('Nada para cancelar');d.appendChild(el('p','dz-m','Essas aulas já não estão mais na agenda.'));var e=el('div','dz-e');e.appendChild(btn('Fechar','go',fecha));d.appendChild(e);return;}resultado(v);},
      function(er){ocupado=false;desenha(er.message);});}

  /* passo 3: quem ja recebeu */
  function resultado(v){limpa(v.n?(v.n>1?v.n+' aulas canceladas':'1 aula cancelada'):'Nenhuma aula foi cancelada');
    if(v.falhas&&v.falhas.length){var f=el('p','dz-m dz-er','Não saiu da agenda: '+v.falhas.join('; ')+'. Cancele pela Agenda.');f.setAttribute('role','alert');d.appendChild(f);}
    if(v.n)d.appendChild(el('p','dz-m','Os alunos já têm o aviso no app e uma aula a repor. O WhatsApp sai pelo seu computador, em alguns minutos, se ele estiver ligado.'));
    var est={};v.msgs.forEach(function(m){var k=el('div','dz-k'),h=el('div','h'),s=el('span');h.appendChild(el('span',null,m.nomes));h.appendChild(s);k.appendChild(h);var a=el('div','dz-q');
      var c=btn('Copiar mensagem','sm',function(){copia(m.texto,c);},'copy');a.appendChild(c);if(m.fone&&!m.turma){var w=el('a','dz-b sm');w.href='https://wa.me/'+m.fone+'?text='+encodeURIComponent(m.texto);w.target='_blank';w.rel='noopener';w.appendChild(ico('msg'));w.appendChild(el('span',null,'Abrir no WhatsApp'));a.appendChild(w);}var ja=btn('Já avisei','sm',function(){marca(false);},'ok'),des=btn('Desfazer','sm',function(){marca(true);}),er=el('p','dz-m dz-er');er.setAttribute('role','alert');er.hidden=true;a.appendChild(ja);a.appendChild(des);k.appendChild(a);k.appendChild(er);d.appendChild(k);
      /* "Já avisei": a mensagem sai da fila do computador (wa_ja_avisei); sem WhatsApp no app, só marca aqui */
      function marca(desfaz){er.hidden=true;ja.disabled=des.disabled=true;var p=m.wa==='sem'||!v.ref?Promise.resolve({data:'sem'}):Promise.resolve(Gate.sb.rpc('wa_ja_avisei',{p_ref:v.ref,p_id:m.id,p_desfaz:desfaz}));
        p.then(function(r){if(!r||r.error)throw 0;if(r.data)m.wa=r.data;m.meu=!desfaz;guarda(v);pronto();if(m.wa!=='sent')(desfaz?ja:des).focus();},function(){throw 0;}).catch(function(){pronto();er.textContent='Sem conexão. Confira a internet e tente de novo.';er.hidden=false;});
        function pronto(){ja.disabled=des.disabled=false;est[m.id](m.wa);}}
      est[m.id]=function(st){var tarde=Date.now()-v.at>5*6e4,env=st==='sent',meu=!env&&(m.meu||st==='segura'||st==='avisado'),g=env||meu,ruim=!g&&(st==='sem'||st==='missed'||st==='vence'||st==='vencido'||tarde);s.textContent='';s.className=g?'dz-g':ruim?'dz-w':'dz-m';if(g||ruim)s.appendChild(ico(g?'ok':'al'));s.appendChild(el('span',null,env?'WhatsApp enviado':meu?'você avisou':st==='sem'?'avise você':st==='missed'||st==='vence'||st==='vencido'?'não saiu: avise você':tarde?'ainda não saiu: avise você':'na fila do WhatsApp'));k.classList.toggle('w',ruim);a.style.display=env?'none':'';if(g)er.hidden=true;for(var i=0;i<a.children.length;i++)a.children[i].style.display=(a.children[i]===des)===!!meu?'':'none';};est[m.id](m.wa);});
    var e=el('div','dz-e');e.appendChild(btn('Fechar','go',fecha));d.appendChild(e);
    function olha(){if(!ov.isConnected){clearInterval(tmr);return;}chama({acao:'situacao',ref:v.ref}).then(function(r){v.msgs.forEach(function(m){if(r.wa[m.id])m.wa=r.wa[m.id];if(est[m.id])est[m.id](m.wa);});guarda(v);},function(){});}
    if(v.ref&&v.n){olha();clearInterval(tmr);tmr=setInterval(olha,20000);}}
  return {passo1:passo1,resultado:resultado};}
function mount(depois,fim){css();var t=el('div','dz-top');t.appendChild(btn('Não posso dar aula','r',function(){abre(fim).passo1();},'off'));
  var u=ultimo();if(u)t.appendChild(btn('Ver avisos enviados','',function(){abre(fim).resultado(ultimo()||u);},'msg'));depois.parentNode.insertBefore(t,depois.nextSibling);return t;}
W.BLDayOff={mount:mount};
})(window);
