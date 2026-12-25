/* Painel do professor · "Fechar falando": o professor conta como foi a aula e o app preenche o card "Fechar a aula".
   Computador: tudo dentro do card. Celular: tela cheia. Nada e salvo sozinho: quem salva e o botao Salvar aula. O audio fica so na memoria e some depois de virar texto.
   BL_VOZ.mount(api): api vem de js/closeclass.js (campos, situacao, anotacao, salvar). */
(function(W){
'use strict';
var D=document,MAX=90,RV=11;
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
var IC={mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2.5"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'};
function ico(k){var s=D.createElement('span');s.className='vz-i';s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';return s;}
function btn(txt,k,cls,fn){var b=el('button','vz-b'+(cls?' '+cls:''));b.type='button';if(k)b.appendChild(ico(k));b.appendChild(el('span',null,txt));b.onclick=fn;return b;}
function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
function css(){if(D.getElementById('vz-css'))return;var s=el('style');s.id='vz-css';s.textContent=
'.vz-i{display:inline-flex;flex:none}.vz-i svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.vz-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:0 20px;border-radius:99px;border:2px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}.vz-b.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.vz-b.sm{min-height:36px;padding:0 14px;font-size:.88rem}.vz-b.sm .vz-i svg{width:16px;height:16px}.vz-b[disabled]{opacity:.55;cursor:default}'+
'.vz-s{display:grid;gap:10px;border:1.5px solid var(--accent);border-radius:14px;padding:12px 14px;background:color-mix(in srgb,#c9a13b 10%,var(--card))}'+
'.vz-r{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.vz-r.sb{justify-content:space-between}.vz-r.end{justify-content:flex-end}.vz-m{color:var(--muted);font-size:.88rem;line-height:1.45}.vz-e{color:var(--bad);font-weight:700;font-size:.92rem}'+
'.vz-tm{font-variant-numeric:tabular-nums;font-weight:700;font-size:1.05rem}.vz-w{display:flex;align-items:center;gap:4px;height:36px;flex:1;min-width:90px;overflow:hidden}.vz-w i{width:4px;height:4px;border-radius:4px;background:var(--accent);flex:none}'+
'.vz-tt{display:inline-flex;align-items:center;gap:7px;color:var(--gold-ink,#e4c06a);font-weight:700;font-size:.92rem}.vz-tt svg{width:17px;height:17px}'+
'.vz-f{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.vz-f label,.vz-nl{display:grid;gap:3px;font-size:.78rem;color:var(--muted);font-weight:700}.vz-f input,.vz-ta{min-height:42px;padding:4px 12px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-weight:400;min-width:0;width:100%;box-sizing:border-box}.vz-ta{min-height:64px;padding:9px 12px;line-height:1.45;resize:vertical}.cc .vz-f input.v,.vz-f input.v,.vz-ta.v{border:1.5px solid var(--accent)}'+
'@media(max-width:760px){.vz-f{grid-template-columns:1fr 1fr}}'+
'.vz-o{position:fixed;inset:0;z-index:9990;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;gap:12px;padding:calc(20px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto;overscroll-behavior:contain}.vz-o h2{margin:2px 0 0;font-family:var(--font-serif,Georgia,serif);font-size:1.6rem;line-height:1.2;color:var(--ink)}.vz-gr{flex:1}'+
'.vz-ask{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:12px}.vz-ask li{display:flex;gap:11px;align-items:center;margin:0}.vz-ask li:before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--accent)}'+
'.vz-big{width:116px;height:116px;border-radius:50%;background:var(--accent);color:var(--accent-ink);border:0;display:grid;place-items:center;margin:26px auto;cursor:pointer;box-shadow:0 0 0 12px color-mix(in srgb,#c9a13b 22%,transparent),0 0 0 26px color-mix(in srgb,#c9a13b 9%,transparent)}.vz-big svg{width:46px;height:46px}.vz-c{text-align:center}'+
'.vz-k{border:1px solid var(--line);border-radius:14px;padding:11px 13px;background:var(--card);display:grid;gap:6px}.vz-k .h{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700}.vz-k .t{line-height:1.45;overflow-wrap:anywhere}.vz-k .p{border:0;background:none;color:var(--gold-ink,#e4c06a);width:40px;height:32px;margin:-6px -8px -6px 0;display:grid;place-items:center;cursor:pointer;padding:0;min-height:0}.vz-k .p svg{width:17px;height:17px}'+
'.vz-b:focus-visible,.vz-big:focus-visible,.vz-k .p:focus-visible{outline:3px solid var(--focus,#e4c06a);outline-offset:2px}';
D.head.appendChild(s);}

/* ---- gravacao ---- */
function suporta(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&W.MediaRecorder&&(W.AudioContext||W.webkitAudioContext)&&(W.OfflineAudioContext||W.webkitOfflineAudioContext));}
function grava(cb){ /* cb.ok(), cb.erro(txt), cb.onda(nivel 0..1, segundos), cb.fim(blob) */
  var st=null,rec=null,ac=null,tm=null,t0=0,chunks=[],morto=false;
  function limpa(){clearInterval(tm);try{st&&st.getTracks().forEach(function(t){t.stop();});}catch(e){}try{ac&&ac.close();}catch(e){}st=ac=null;}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(s){
    st=s;if(morto){limpa();return;}
    rec=new MediaRecorder(s);rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
    rec.onstop=function(){var b=new Blob(chunks,{type:rec.mimeType||'audio/webm'});limpa();if(!morto)cb.fim(b);};
    var an=null,buf=null;try{ac=new (W.AudioContext||W.webkitAudioContext)();if(ac.resume)ac.resume();an=ac.createAnalyser();an.fftSize=512;ac.createMediaStreamSource(s).connect(an);buf=new Uint8Array(an.fftSize);}catch(e){}
    rec.start();t0=Date.now();cb.ok();
    tm=setInterval(function(){var sg=(Date.now()-t0)/1000,n=0;if(an){an.getByteTimeDomainData(buf);for(var i=0;i<buf.length;i++)n=Math.max(n,Math.abs(buf[i]-128)/128);}cb.onda(Math.min(1,n*2.2),sg);if(sg>=MAX&&rec.state==='recording')rec.stop();},100);
  },function(e){if(morto)return;cb.erro(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'O microfone está bloqueado para este site. Libere nas permissões do navegador e tente de novo.':'Não encontrei um microfone funcionando neste aparelho.');});
  return {para:function(){if(rec&&rec.state==='recording')rec.stop();},cancela:function(){morto=true;try{if(rec&&rec.state!=='inactive')rec.stop();}catch(e){}limpa();}};}
function wav(blob){var A=W.AudioContext||W.webkitAudioContext,O=W.OfflineAudioContext||W.webkitOfflineAudioContext;
  return blob.arrayBuffer().then(function(ab){var c=new A();return new Promise(function(ok,no){c.decodeAudioData(ab,ok,no);}).then(function(buf){try{c.close();}catch(e){}
    var o=new O(1,Math.max(1,Math.ceil(buf.duration*16000)),16000),s=o.createBufferSource();s.buffer=buf;s.connect(o.destination);s.start();return o.startRendering();});}).then(function(r){
    var d=r.getChannelData(0),n=d.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),i;function w(p,t){for(var k=0;k<t.length;k++)v.setUint8(p+k,t.charCodeAt(k));}
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    for(i=0;i<n;i++){var x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
    var u=new Uint8Array(b),s='',k;for(k=0;k<u.length;k+=8192)s+=String.fromCharCode.apply(null,u.subarray(k,k+8192));return btoa(s);});}
function entende(api,b64){return api.contexto().then(function(c){
  return Promise.race([api.sb.functions.invoke('aula-voz',{body:{audio:b64,contexto:c}}),new Promise(function(ok,no){setTimeout(function(){no(new Error('tempo'));},60000);})]);}).then(function(r){
  var d=r&&r.data;if(r&&r.error&&r.error.context&&r.error.context.json)return r.error.context.json().catch(function(){return null;});return d;}).then(function(d){
  if(!d)throw new Error('Sem conexão com o servidor. Sua gravação está guardada: tente de novo.');if(!d.ok)throw new Error(d.erro||'Não deu certo. Tente de novo.');return d.r;},function(){throw new Error('Sem conexão com o servidor. Sua gravação está guardada: tente de novo.');});}

/* ---- componentes ---- */
function onda(n){var w=el('div','vz-w'),q=[];w.setAttribute('aria-hidden','true');for(var i=0;i<n;i++){w.appendChild(el('i'));q.push(0);}
  w.nivel=function(v){q.push(v);q.shift();for(var i=0;i<n;i++)w.children[i].style.height=Math.max(4,Math.round(q[i]*34))+'px';};return w;}
/* campo espelho: escreve no campo real do card (mesma validacao, rascunho e salvamento) */
function campo(api,k,lab,f,novo){var l=el('label',null,lab),i=el('input');i.type='text';if(novo)i.className='v';l.appendChild(i);
  i.value=f[k].value;if(!i.value&&novo)i.placeholder=k==='pal'||k==='par'?'digite aqui':'não foi feita';
  i.addEventListener('input',function(){api.poe(k,i.value,true);});
  l._le=function(){if(D.activeElement!==i)i.value=f[k].value;};return l;}
function nota(api,novo){var ta=el('textarea','vz-ta'+(novo?' v':''));ta.value=api.nota();ta.addEventListener('input',function(){api.nota(ta.value);});return ta;}

function mount(api){css();
  var root=el('div'),undo=null,blob64=null,rec=null,full=null;api.antes.parentNode.insertBefore(root,api.antes.nextSibling);
  function celular(){return W.matchMedia&&(matchMedia('(max-width:760px)').matches);}
  function ativa(on){root.classList.toggle('vz-on',!!on);}
  function fechaFull(){if(full){full.remove();full=null;D.documentElement.style.overflow='';}}
  function abreFull(){fechaFull();full=el('div','vz-o');full.setAttribute('role','dialog');full.setAttribute('aria-modal','true');full.setAttribute('aria-label','Fechar a aula falando');D.body.appendChild(full);D.documentElement.style.overflow='hidden';return full;}
  function inicio(msg){ativa(false);api.detalhe.hidden=false;fechaFull();root.textContent='';var s=el('div','vz-s'),r=el('div','vz-r');r.appendChild(btn('Fechar falando','mic','go',falar));
    r.appendChild(el('span','vz-m','Conte como foi a aula. O app preenche os campos e você confere.'));s.appendChild(r);if(msg){var e=el('div','vz-e',msg);e.setAttribute('role','alert');s.appendChild(e);}root.appendChild(s);}
  function cancelar(){if(rec)rec.cancela();rec=null;blob64=null;inicio();}
  function falar(){
    if(!suporta()){inicio('Este navegador não grava áudio. Use o Chrome atualizado.');return;}
    if(undo){api.volta(undo);undo=null;}
    ativa(true);var w,tm=el('span','vz-tm','0:00'),pr,cel=celular(),st=el('div','vz-m');st.setAttribute('role','status');
    root.textContent='';
    if(cel){var o=abreFull();o.appendChild(el('div','vz-m',api.titulo()));o.appendChild(el('h2',null,'Como foi a aula '+api.quem()+'?'));
      o.appendChild(roteiro());o.appendChild(el('div','vz-gr'));w=onda(24);var r=el('div','vz-r');r.style.cssText='width:230px;margin:0 auto;flex-wrap:nowrap';r.appendChild(w);r.appendChild(tm);o.appendChild(r);
      pr=el('button','vz-big');pr.type='button';pr.setAttribute('aria-label','Terminar');pr.appendChild(ico('stop'));o.appendChild(pr);st.className='vz-m vz-c';st.textContent='Abrindo o microfone…';o.appendChild(st);var cx=btn('Cancelar',null,'',cancelar);cx.style.alignSelf='center';o.appendChild(cx);}
    else{var s=el('div','vz-s'),r2=el('div','vz-r');w=onda(60);pr=btn('Pronto','stop','go');r2.appendChild(pr);r2.appendChild(w);r2.appendChild(tm);r2.appendChild(btn('Cancelar',null,'',cancelar));s.appendChild(r2);st.textContent='Abrindo o microfone…';s.appendChild(st);root.appendChild(s);}
    pr.disabled=true;var seg=0;
    pr.onclick=function(){if(seg<2){st.textContent='Fale um pouco mais antes de terminar.';return;}pr.disabled=true;if(rec)rec.para();};
    rec=grava({ok:function(){pr.disabled=false;st.textContent=cel?'Toque para terminar':'Diga onde pararam, o que foi feito, o que o aluno errou e o que vale lembrar na próxima aula.';},
      erro:function(t){rec=null;inicio(t);},onda:function(n,s){seg=s;w.nivel(n);tm.textContent=mmss(s);if(s>MAX-10)st.textContent='A gravação termina em '+Math.max(0,Math.ceil(MAX-s))+' s.';},
      fim:function(b){rec=null;espera();wav(b).then(function(x){blob64=x;envia();},function(){blob64=null;falhou('Não consegui ler a gravação. Fale de novo.');});}});
  }
  function roteiro(){var u=el('ul','vz-ask');['Onde vocês pararam','Leitura, ditado e verificação','O que '+(api.grupo?'eles erraram':'o aluno errou'),'Algo para lembrar na próxima'].forEach(function(t){u.appendChild(el('li',null,t));});return u;}
  function caixa(){if(celular()){var o=abreFull();root.textContent='';return o;}fechaFull();root.textContent='';var s=el('div','vz-s');root.appendChild(s);return s;}
  function espera(){ativa(true);var c=caixa();if(full){c.appendChild(el('div','vz-m',api.titulo()));c.appendChild(el('h2',null,'Entendendo a sua fala…'));}
    var m=el('div',full?'vz-m':'vz-tt',full?'Leva alguns segundos.':'Entendendo a sua fala…');m.setAttribute('role','status');c.appendChild(m);var r=el('div','vz-r');r.appendChild(btn('Cancelar',null,'sm',function(){esp++;cancelar();}));if(full)c.appendChild(el('div','vz-gr'));c.appendChild(r);}
  var esp=0;
  function envia(){var n=++esp;espera();entende(api,blob64).then(function(r){if(n!==esp||!root.isConnected&&!full)return;blob64=null;undo=api.estado();return api.aplica(r).then(function(inf){confere(r,inf);});}).catch(function(e){if(n===esp)falhou((e&&e.message)||'Não deu certo. Tente de novo.');});}
  function falhou(t){ativa(true);var c=caixa();if(full)c.appendChild(el('h2',null,'Não deu certo'));var e=el('div','vz-e',t);e.setAttribute('role','alert');c.appendChild(e);if(full)c.appendChild(el('div','vz-gr'));
    var r=el('div','vz-r');if(blob64)r.appendChild(btn('Tentar de novo',null,'go',envia));r.appendChild(btn('Falar de novo','mic',blob64?'':'go',falar));r.appendChild(btn('Preencher à mão',null,'',function(){blob64=null;inicio();}));c.appendChild(r);}
  function desfaz(){if(undo)api.volta(undo);undo=null;inicio();}
  function confere(r,inf){ativa(true);var c=caixa(),f=api.campos;api.detalhe.hidden=!full;if(full)telaCel(c,r,inf,f);else telaPc(c,r,inf,f);}
  function telaPc(c,r,inf,f){var top=el('div','vz-r sb'),t=el('span','vz-tt');t.appendChild(ico('mic'));t.appendChild(el('span',null,'Preenchido pela sua fala'));top.appendChild(t);
    var a=el('span','vz-r');a.style.gap='8px';a.appendChild(btn('Falar de novo','mic','sm',falar));a.appendChild(btn('Desfazer',null,'sm',desfaz));top.appendChild(a);c.appendChild(top);
    c.appendChild(el('div','vz-m','“'+r.fala+'”'));if(inf.resumo)c.appendChild(el('div','vz-m',inf.resumo));
    if(api.situacao()==='given'){var g=el('div','vz-f');[['lic','Lição'],['par','Parágrafo'],['pal','Última palavra'],['lei','Leitura nº'],['dit','Ditado nº'],['ver','Verificação de lição']].forEach(function(k){g.appendChild(campo(api,k[0],k[1],f,inf.novo[k[0]]));});c.appendChild(g);liga(g);}
    if(inf.aviso)c.appendChild(el('div','vz-e',inf.aviso));
    var l=el('label','vz-nl','Anotação (só você vê)');l.appendChild(nota(api,inf.novo.nota));c.appendChild(l);
    var fim=el('div','vz-m','Confira e toque em Salvar aula.');fim.setAttribute('role','status');c.appendChild(fim);}
  function liga(g){[].forEach.call(g.children,function(l){var i=l.querySelector('input');i.addEventListener('change',function(){api.acha(function(){[].forEach.call(g.children,function(z){if(z._le)z._le();});},l);});});}
  function cartao(c,tit,txt,abre){var k=el('div','vz-k'),h=el('div','h'),t=el('div','t');h.appendChild(el('span',null,tit));var p=el('button','p');p.type='button';p.setAttribute('aria-label','Editar: '+tit);p.appendChild(ico('pen'));h.appendChild(p);k.appendChild(h);t.textContent=txt();k.appendChild(t);
    p.onclick=function(){p.remove();t.textContent='';abre(t);var i=t.querySelector('input,textarea');if(i)i.focus();};if(!abre)p.remove();c.appendChild(k);}
  function telaCel(c,r,inf,f){c.appendChild(el('div','vz-m',api.titulo()));c.appendChild(el('h2',null,'Entendi assim'));
    var dada=api.situacao()==='given';if(inf.resumo)cartao(c,'Situação',function(){return inf.resumo;},null);
    function grade(l){return function(t){var g=el('div','vz-f');l.forEach(function(k){g.appendChild(campo(api,k[0],k[1],f,false));});t.appendChild(g);liga(g);};}
    if(dada){cartao(c,'Onde pararam',function(){return f.pal.value||f.par.value?'Parou em '+(f.pal.value||'(sem palavra)')+(f.par.value?', par. '+f.par.value:'')+'.'+(inf.falta?' Faltou até o par. '+inf.falta+'.':''):'Você não disse onde pararam.';},grade([['pal','Última palavra'],['par','Parágrafo'],['lic','Lição']]));
      cartao(c,'Tarefas',function(){var a=[];[['lei','Leitura'],['dit','Ditado'],['ver','Verificação']].forEach(function(k){if(f[k[0]].value)a.push(k[1]+' '+f[k[0]].value);else if(inf.novo[k[0]])a.push(k[1]+': não foi feita');});return a.join(' · ')||'Nenhuma tarefa nesta aula.';},grade([['lei','Leitura nº'],['dit','Ditado nº'],['ver','Verificação']]));}
    if(inf.aviso){var e=el('div','vz-e',inf.aviso);c.appendChild(e);}
    cartao(c,'Anotação (só você vê)',function(){return api.nota()||'Nada para anotar.';},function(t){t.appendChild(nota(api,false));});
    if(inf.proxima){cartao(c,'Próxima aula',inf.proxima,null);var pt=c.lastChild.querySelector('.t');c.addEventListener('input',function(){pt.textContent=inf.proxima();});c.addEventListener('change',function(){setTimeout(function(){pt.textContent=inf.proxima();},60);});}
    c.appendChild(el('div','vz-gr'));var b=el('div');b.style.cssText='display:grid;grid-template-columns:auto 1fr;gap:10px';b.appendChild(btn('Refazer','mic','',falar));b.appendChild(btn('Salvar aula',null,'go',function(){fechaFull();resumo();api.salva();}));c.appendChild(b);
    var v=btn('Ver o card completo',null,'',function(){fechaFull();resumo();});v.style.alignSelf='center';c.appendChild(v);
    function resumo(){root.textContent='';var s=el('div','vz-s');var x=el('div','vz-r sb'),t=el('span','vz-tt');t.appendChild(ico('mic'));t.appendChild(el('span',null,'Preenchido pela sua fala'));x.appendChild(t);x.appendChild(btn('Desfazer',null,'sm',desfaz));s.appendChild(x);root.appendChild(s);}}
  api.aoSalvar=function(){undo=null;blob64=null;inicio();};
  inicio();
  return {fim:function(){if(rec)rec.cancela();fechaFull();}};
}
W.BL_VOZ={mount:mount,_wav:wav,RV:RV};
})(window);
