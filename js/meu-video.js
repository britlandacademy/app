/* Seu video: gravar ou enviar um video do Paulo e postar no Instagram, com abertura e encerramento (opcao A, 24/12/2026).
   A montagem acontece no proprio aparelho (WebCodecs, biblioteca js/lib/mediabunny.min.mjs, licenca MPL-2.0).
   Uso: MeuVideo.card(sb, conta, posts, depois) -> elemento. Chamado por post-dia.js, que tambem traz o CSS .igp-. */
(function(){
'use strict';
var BASE='https://isrvmwebubjcvzxkorpf.supabase.co/storage/v1/object/public/voz/instagram/2026-12-24-vinheta-';
/* xi e xo: segundos de passagem na abertura e no encerramento */
var MOD=[{k:'zoom',n:'Zoom',xi:.42,xo:.12},{k:'replay',n:'Replay',i:'i2',xi:.95,xo:.95},{k:'trem',n:'Trem',xi:.3,xo:.3},{k:'livro',n:'Livro',xi:.3,xo:.3},{k:'ouro',n:'Ouro',xi:.3,xo:.3},{k:'carimbo',n:'Carimbo',xi:.3,xo:.3},{k:'classico',n:'Clássico',xi:.35,xo:.35},{k:'cortina',n:'Cortina',des:1},{k:'metro',n:'Metrô',des:1},{k:'passaporte',n:'Passaporte',des:1}];
/* modelos desenhados por cima do video (js/vinhetas.js, contrato em claude/vinhetas-js.md): o video espera parado ate DES.ini e o fim fica DES.pausa a mais */
var DES={ini:1.8,pausa:.6};
var FPS=30,MAX=180,LIMITE=48e6;
var P={cam:'M3 7h12v10H3zM15 11l6-4v10l-6-4',up:'M4 16v4h16v-4M12 16V4M7 9l5-5 5 5',ok:'M5 12l5 5 9-10',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',troca:'M4 12a8 8 0 1 0 3-6M4 4v5h5',x:'M6 6l12 12M18 6L6 18',film:'M4 5h16v14H4zM8 5v14M16 5v14M4 12h16'};
var CSS='.mvd [hidden]{display:none!important}.mvd-m{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin-top:8px}.mvd-m label{flex:0 0 auto;width:74px;text-align:center;font-size:.8rem;font-weight:700;cursor:pointer;position:relative}.mvd-m input{position:absolute;opacity:0;width:1px;height:1px}.mvd-m span{display:grid;place-items:center;width:74px;height:104px;border-radius:12px;border:2px solid var(--line,#e3dccd);background:#0C284B center/cover;color:#fff;margin-bottom:4px;font-size:.8rem;line-height:1.2;padding:4px}.mvd-m input:checked+span{border-color:#C5A880;box-shadow:0 0 0 2px #C5A880}.mvd-m input:focus-visible+span{outline:3px solid var(--ink,#0C284B);outline-offset:3px}'
+'.mvd-p{height:10px;border-radius:99px;background:var(--line,#e3dccd);overflow:hidden;margin-top:12px}.mvd-p i{display:block;height:100%;width:0;background:#C5A880}.mvd-t{display:block;font-weight:700;margin-top:14px}.igp-c .mvd-v{border-radius:14px;max-width:360px;margin:0 auto}.mvd-v.cam{transform:scaleX(-1)}.mvd-x input[type=text]{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:8px;padding:8px 16px;border-radius:999px;border:2px solid var(--line,#e3dccd);background:transparent;color:inherit;font:inherit;font-weight:400}.mvd-i{display:flex;gap:8px;margin-top:8px}.mvd-i label{flex:1;position:relative;cursor:pointer}.mvd-i input{position:absolute;opacity:0;width:1px;height:1px}.mvd-i span{display:grid;place-items:center;min-height:44px;border-radius:999px;border:2px solid var(--line,#e3dccd);font-weight:700}.mvd-i input:checked+span{border-color:#C5A880;background:#C5A880;color:#1a1305}.mvd-i input:focus-visible+span,.mvd-x input[type=text]:focus-visible{outline:3px solid var(--ink,#0C284B);outline-offset:2px}.igp-c textarea.mvd-l{min-height:130px;margin-top:8px}.mvd-solo>:not(.mvd){display:none!important}';
function el(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='onclick')e.onclick=a[x];else if(a[x]!=null)e.setAttribute(x,a[x]);}[].concat(k==null?[]:k).forEach(function(c){if(c!=null&&c!==false)e.append(c);});return e;}
function ico(k){var d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[k]+'"/></svg>';return d.firstChild;}
function btn(c,k,t,f){return el('button',{type:'button','class':c||null,onclick:f},[ico(k),t]);}
function pad(n){return ('0'+n).slice(-2);}
function dia(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function local(d){return dia(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
function Aviso(m){this.message=m;}
var lib=null;function bib(){return lib||(lib=import('./lib/mediabunny.min.mjs').catch(function(e){lib=null;throw e;}));}
var guard={};function peca(m,k){var u=BASE+m.k+'-'+(k==='i'&&m.i||k)+'.mp4';return guard[u]||(guard[u]=fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob();}).catch(function(){delete guard[u];throw new Aviso('Não consegui baixar a abertura. Verifique a internet e tente de novo.');}));}
var escudo={};function shield(es){var k=es?'-es':'';return escudo[k]||(escudo[k]=new Promise(function(ok){var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){delete escudo[k];ok(null);};i.src='img/britland-shield'+k+'.svg';}));}
/* letras das aberturas desenhadas: sem elas carregadas, o navegador trocaria por outra sem avisar */
var letras=null;function fontes(){return letras||(letras=Promise.all([['Lora','700','lora-700'],['Montserrat','600','montserrat-600']].map(function(f){return new FontFace(f[0],'url(js/fonts/'+f[2]+'.woff2) format("woff2")',{weight:f[1]}).load().then(function(x){document.fonts.add(x);return x;});})).then(function(l){if(!document.fonts.check('700 60px Lora','Ação')||!document.fonts.check('600 30px Montserrat','Ação'))throw 0;return l;}).catch(function(){letras=null;throw new Aviso('Não consegui carregar as letras da abertura. Verifique a internet e tente de novo.');}));}
var dese=null;function desenho(){return dese||(dese=window.Vinhetas?Promise.resolve():new Promise(function(ok,no){var x=document.createElement('script');x.src='js/vinhetas.js';x.charset='utf-8';x.onload=ok;x.onerror=function(){dese=null;x.remove();no(new Aviso('Não consegui baixar a abertura. Verifique a internet e tente de novo.'));};document.head.append(x);}));}
async function sonsDes(m){var l=await Promise.all(['i','o'].map(async function(k){var x=await fetch('js/sfx/vinheta/'+m.k+'-'+k+'.mp3');if(!x.ok)throw 0;var b=await new OfflineAudioContext(2,1,48000).decodeAudioData(await x.arrayBuffer());return [{buffer:b,timestamp:0,duration:b.duration}];})).catch(function(){throw new Aviso('Não consegui baixar o som da abertura. Verifique a internet e tente de novo.');});return l;}

async function abre(M,blob){
  var inp=new M.Input({source:new M.BlobSource(blob),formats:M.ALL_FORMATS}),v,a;
  try{v=await inp.getPrimaryVideoTrack();a=await inp.getPrimaryAudioTrack();}catch(e){throw new Aviso('Este arquivo não é um vídeo que eu consiga abrir.');}
  if(!v)throw new Aviso('Este arquivo não tem imagem de vídeo.');
  if(!await v.canDecode())throw new Aviso('Este aparelho não consegue abrir o formato deste vídeo. Na câmera do celular, desligue a opção de vídeo de alta eficiência (HEVC) e grave de novo.');
  if(a&&!await a.canDecode())a=null;
  var ini=await v.getFirstTimestamp(),fim=await v.computeDuration();
  return {blob:blob,v:v,a:a,ini:ini,dur:fim-ini,w:await v.getDisplayWidth(),h:await v.getDisplayHeight(),fecha:function(){try{inp.dispose();}catch(e){}}};
}
async function som(M,x){
  var L=[];if(!x.a)return L;
  try{for await(var b of new M.AudioBufferSink(x.a).buffers())L.push(b);return L;}
  catch(e){ /* reserva: o decodificador de audio do proprio navegador */
    try{var d=await new OfflineAudioContext(2,1,48000).decodeAudioData(await x.blob.arrayBuffer());return [{buffer:d,timestamp:x.ini,duration:d.duration}];}catch(e2){throw e;}}
}
/* volume da fala: leva a media dos trechos com som para perto de -18 dB */
function ganho(L){var s=0,n=0;L.forEach(function(b){var d=b.buffer.getChannelData(0),q=0,i;for(i=0;i<d.length;i+=4)q+=d[i]*d[i];q=q*4/d.length;if(q>1e-5){s+=q;n++;}});if(!n)return 1;return Math.min(5,Math.max(.4,.126/Math.sqrt(s/n)));}
/* faixa do modelo replay: b aparece atras da faixa, da esquerda para a direita */
function faixa(c,W,H,a,b,p,img){
  var k=W/720,q=Math.abs(2*p-1);p=.5+.5*Math.sign(2*p-1)*(.22*q+.78*Math.pow(q,2.6));
  var sk=260*k,w=1130*k,x=-w/2-sk/2-40*k+(W+w+sk+80*k)*p,poli=function(e,d){c.beginPath();c.moveTo(x+e+sk/2,0);c.lineTo(x+d+sk/2,0);c.lineTo(x+d-sk/2,H);c.lineTo(x+e-sk/2,H);c.closePath();};
  a();c.save();poli(-w/2-4*W,0);c.clip();b();c.restore();
  [[-w/2,w/2,'#D4AF55'],[-w/2+46*k,w/2-46*k,'#fff'],[-w/2+64*k,w/2-64*k,'#0E2147'],[-w/2+92*k,-w/2+100*k,'#D4AF55'],[w/2-100*k,w/2-92*k,'#D4AF55']].forEach(function(f){poli(f[0],f[1]);c.fillStyle=f[2];c.fill();});
  if(img){var h=900*k,l=h*img.width/img.height;c.drawImage(img,x-l/2,H/2-h/2,l,h);}
}
/* monta abertura + video + encerramento. mod nulo: so prepara o video no formato do Reel.
   Alguns celulares dizem que aceitam uma configuracao e falham ao usar: cada tentativa seguinte pede menos do aparelho. */
var JEITOS=[{},{leve:1},{leve:1,basico:1}];
async function montar(file,mod,prog,cx){
  cx=cx||{};var erro=null,et='',i;
  if(file.size<3e8)try{file=new Blob([await file.arrayBuffer()],{type:file.type});}catch(e){if(e&&e.name==='NotReadableError')throw new Aviso('O celular não deixou ler este vídeo. Escolha o vídeo de novo.');}
  for(i=0;i<JEITOS.length;i++){
    cx.etapa='';
    try{return await tentaMontar(file,mod,prog,cx,JEITOS[i]);}
    catch(e){
      if(e instanceof Aviso){if(!erro)throw e;break;}
      console.error('meu-video',i,cx.etapa,e);et+=(et?' | ':'')+(i+1)+' '+cx.etapa+': '+(e&&(e.name||'')+' '+(e.message||e));if(!erro)erro=e||new Error('erro');
      if(cx.parar)return null;
      if(i<JEITOS.length-1)prog(0,'Tentando de outro jeito…');
    }
  }
  var f=new Error(et);f.montagem=true;throw f;
}
async function tentaMontar(file,mod,prog,cx,jt){
  cx.etapa='abrir';
  var M=await bib(),u=await abre(M,file),ab=null,en=null,alvo=null,des=null,sd=null,vh=null;
  if(mod&&mod.des){des=mod;mod=null;}
  try{
    if(!(u.dur>.5))throw new Aviso('O vídeo é curto demais.');
    if(u.dur>MAX+1)throw new Aviso('O vídeo tem mais de 3 minutos. Corte antes de enviar.');
    if(mod){var pc=await Promise.all([peca(mod,'i'),peca(mod,'o')]);ab=await abre(M,pc[0]);en=await abre(M,pc[1]);}
    if(des){cx.etapa='abertura';await Promise.all([desenho(),fontes()]);sd=await sonsDes(des);vh=await shield(cx.lang==='es');if(!vh)throw new Aviso('Não consegui baixar o escudo da abertura. Tente de novo.');}
    var xi=mod?Math.min(mod.xi,u.dur/3):0,xo=mod?Math.min(mod.xo,u.dur/3):0,s=des?DES.ini:mod?ab.dur-xi:0,e=des?s+u.dur:mod?s+u.dur-xo:0,T=des?e+Vinhetas.DUR.outro+DES.pausa:mod?e+en.dur:u.dur;
    var taxaA=128000,cab=function(W,H){return Math.min(W>720?8e6:5e6,Math.floor(LIMITE*8/T*.93-taxaA));};
    var W=1080,H=1920;if(jt.leve||Math.min(u.w,u.h)<1000||cab(1080,1920)<4e6){W=720;H=1280;}
    var mais=jt.basico?{fullCodecString:'avc1.42001f',latencyMode:'realtime'}:{},ex=function(c){return c==='avc'?mais:{};};
    var tenta=async function(){var vc=null,l=cx.video||['avc'],i;for(i=0;i<l.length&&!vc;i++)if(await M.canEncodeVideo(l[i],Object.assign({width:W,height:H,frameRate:FPS,bitrate:cab(W,H)},ex(l[i]))))vc=l[i];return vc;};
    var vc=await tenta();if(!vc&&W>720){W=720;H=1280;vc=await tenta();}
    var ac=null,la=cx.audio||['aac'],i;for(i=0;i<la.length&&!ac;i++)if(await M.canEncodeAudio(la[i],{numberOfChannels:2,sampleRate:48000,bitrate:taxaA}))ac=la[i];
    if(!vc||!ac)throw new Aviso('Este navegador não consegue montar o vídeo. Use o Chrome atualizado, no computador ou no Android.');
    /* som */
    prog(0,'Preparando o som…');cx.etapa='ler som';
    var oc=new OfflineAudioContext(2,Math.ceil(T*48000),48000),lim=oc.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;lim.connect(oc.destination);
    var toca=function(L,t0,base,g){var gn=oc.createGain();gn.gain.value=g;gn.connect(lim);L.forEach(function(b){var n=oc.createBufferSource(),t=t0+b.timestamp-base,of=0;n.buffer=b.buffer;n.connect(gn);if(t<0){of=-t;t=0;}if(of<b.duration)n.start(t,of);});return gn;};
    var su=await som(M,u),g=ganho(su),gu=toca(su,s,u.ini,g);
    if(mod){gu.gain.setValueAtTime(0,0);gu.gain.setValueAtTime(0,s);gu.gain.linearRampToValueAtTime(g,s+Math.max(.15,xi));gu.gain.setValueAtTime(g,e);gu.gain.linearRampToValueAtTime(0,e+Math.max(.1,xo));toca(await som(M,ab),0,ab.ini,1);toca(await som(M,en),e,en.ini,1);}
    if(des){gu.gain.setValueAtTime(0,0);gu.gain.setValueAtTime(0,s);gu.gain.linearRampToValueAtTime(g,s+.15);toca(sd[0],0,0,1);toca(sd[1],e,0,1);}
    cx.etapa='misturar som';var mix=await oc.startRendering();su=null;
    if(cx.parar)return null;
    /* imagem */
    cx.etapa='preparar '+W+'x'+H;var cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d',{alpha:false}),img=mod&&mod.k==='replay'?await shield():null;
    alvo=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
    var fv=new M.CanvasSource(cv,Object.assign({codec:vc,quality:new M.Quality({bitrate:cab(W,H)}),keyFrameInterval:2},ex(vc))),fa=new M.AudioBufferSource({codec:ac,quality:new M.Quality({bitrate:taxaA})});
    alvo.addVideoTrack(fv,{frameRate:FPS});alvo.addAudioTrack(fa);await alvo.start();
    cx.etapa='gravar som';await fa.add(mix);cx.etapa='ler imagem '+W+'x'+H;
    var N=Math.floor(T*FPS),cheio=u.w/u.h<.68,op=cheio?{width:W,height:H,fit:'cover'}:{width:W,height:2*Math.round(W*u.h/u.w/2)};
    if(op.height>H)op={width:2*Math.round(H*u.w/u.h/2),height:H};if(!cheio)op.fit='fill';op.poolSize=2;
    var gen=function*(x,t0,ate){for(var n=0;n<N;n++){var t=n/FPS-t0;if(t>=0&&(ate==null||t<=ate))yield x.ini+Math.min(t,Math.max(0,x.dur-.02));}};
    var genD=function*(){for(var n=0;n<N;n++){var t=n/FPS-s;if(t<=u.dur)yield u.ini+Math.min(Math.max(0,t),Math.max(0,u.dur-.02));}};
    var fo=null,fc=null;if(des){fo=document.createElement('canvas');fo.width=1080;fo.height=1920;fc=fo.getContext('2d');}
    var camada=function(tipo,t){Vinhetas.draw(fc,{modelo:des.k,tipo:tipo,t:t,lang:cx.lang==='es'?'es':'en',titulo:cx.titulo||'Britland Academy',sub:cx.sub||(cx.lang==='es'?'Español en la práctica':'Inglês na prática'),escudo:vh});c.imageSmoothingQuality='high';c.drawImage(fo,0,0,W,H);};
    /* no jeito mais basico, le a imagem sem o chip de video quando o navegador permite */
    if(jt.basico)for(var x of [u,ab,en])if(x)try{if((await VideoDecoder.isConfigSupported(Object.assign({},await x.v.getDecoderConfig(),{hardwareAcceleration:'prefer-software'}))).supported)x.dec={hardwareAcceleration:'prefer-software'};}catch(e){}
    var it=function(x,t0,o){if(x.dec)o=Object.assign({},o,{decoderOptions:x.dec});return new M.CanvasSink(x.v,o).canvasesAtTimestamps(gen(x,t0,x.dur));};
    var cl={width:W,height:H,fit:'cover',poolSize:2},iu=des?new M.CanvasSink(u.v,u.dec?Object.assign({},op,{decoderOptions:u.dec}):op).canvasesAtTimestamps(genD()):it(u,s,op),ia=mod&&it(ab,0,cl),ie=mod&&it(en,e,cl),qu=null,qa=null,qe=null;
    var peq=document.createElement('canvas');peq.width=144;peq.height=256;var pc2=peq.getContext('2d',{alpha:false});pc2.filter='blur(9px)';
    var pega=async function(I,ant){var r=await I.next();return r.done||!r.value?ant:r.value.canvas;};
    var dU=function(){if(!qu){c.fillStyle='#0E2147';c.fillRect(0,0,W,H);return;}if(cheio){c.drawImage(qu,0,0,W,H);return;}
      var r=1.2*Math.max(144/qu.width,256/qu.height);pc2.drawImage(qu,72-qu.width*r/2,128-qu.height*r/2,qu.width*r,qu.height*r);c.imageSmoothingQuality='high';c.drawImage(peq,0,0,W,H);c.fillStyle='rgba(14,33,71,.55)';c.fillRect(0,0,W,H);c.drawImage(qu,(W-qu.width)/2,(H-qu.height)/2);};
    var dA=function(){c.drawImage(qa,0,0,W,H);},dE=function(){c.drawImage(qe,0,0,W,H);};
    for(var n=0;n<N;n++){
      if(cx.parar){await alvo.cancel();alvo=null;return null;}
      var t=n/FPS,tu=t-s,te=t-e;
      if((des||tu>=0)&&tu<=u.dur)qu=await pega(iu,qu);
      if(mod&&t<=ab.dur)qa=await pega(ia,qa);
      if(mod&&te>=0&&te<=en.dur)qe=await pega(ie,qe);
      if(des){dU();if(te>=0)camada('outro',Math.min(te,Vinhetas.DUR.outro));else if(t<Vinhetas.DUR.intro)camada('intro',t);}
      else if(mod&&tu<0)dA();
      else if(mod&&tu<xi){var p=tu/xi;if(mod.k==='replay')faixa(c,W,H,dA,dU,p,img);
        else if(mod.k==='zoom'){dU();var z=Math.pow(16,Math.pow(p,1.5));c.globalAlpha=1-Math.min(1,Math.max(0,(p-.45)/.55));c.save();c.translate(W/2,H*.38);c.scale(z,z);c.translate(-W/2,-H*.38);dA();c.restore();c.globalAlpha=1;}
        else{dU();c.globalAlpha=1-p;dA();c.globalAlpha=1;}}
      else if(mod&&te>=0){if(te<xo){var q=te/xo;if(mod.k==='replay')faixa(c,W,H,dU,dE,q,img);else{dU();c.globalAlpha=q;dE();c.globalAlpha=1;}}else dE();}
      else dU();
      if(ia&&t>ab.dur){ia.return();ia=null;} /* libera o decodificador da abertura */
      cx.etapa='gravar imagem '+W+'x'+H+' quadro '+n;await fv.add(t,1/FPS);cx.etapa='ler imagem '+W+'x'+H+' quadro '+(n+1);
      if(n%10===0){prog(n/N,'Montando o vídeo… '+Math.round(n/N*100)+'%');await new Promise(function(r){setTimeout(r);});}
    }
    prog(1,'Finalizando…');cx.etapa='finalizar';await alvo.finalize();
    var r=new File([alvo.target.buffer],'britland-meu-video.mp4',{type:'video/mp4'});alvo=null;
    r.info={w:W,h:H,dur:T,video:vc,audio:ac};return r;
  }finally{if(alvo)try{await alvo.cancel();}catch(x){}[u,ab,en].forEach(function(x){if(x)x.fecha();});}
}
/* fala do video em WAV mono de 16 kHz, para a IA sugerir a legenda */
async function falaWav(file){
  var M=await bib(),u=await abre(M,file);
  try{var L=await som(M,u);if(!L.length)throw new Aviso('Este vídeo não tem som. Escreva a legenda.');
    var T=Math.min(MAX,u.dur),o=new OfflineAudioContext(1,Math.ceil(T*16000),16000);L.forEach(function(b){var n=o.createBufferSource(),t=b.timestamp-u.ini;n.buffer=b.buffer;n.connect(o.destination);if(t<T)n.start(Math.max(0,t),Math.max(0,-t));});
    var d=(await o.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+d.length*2)),w=function(p,s){for(var i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
    w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,d.length*2,true);
    for(var i=0;i<d.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);
    return await new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]);};r.onerror=no;r.readAsDataURL(new Blob([v.buffer]));});
  }finally{u.fecha();}
}
function envia(url,file,prog){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open('PUT',url);x.setRequestHeader('content-type','video/mp4');x.upload.onprogress=function(e){if(e.lengthComputable)prog(e.loaded/e.total);};x.onload=function(){x.status<300?ok():no(new Aviso('O envio do vídeo falhou. Tente de novo.'));};x.onerror=function(){no(new Aviso('Sem conexão. Tente de novo.'));};x.send(file);});}
async function chama(sb,b){var r=await sb.functions.invoke('meu-video',{body:b}),d=r.data;if(r.error){try{d=await r.error.context.json();}catch(e){}if(!d)throw new Aviso('Sem conexão. Tente de novo.');}if(!d.ok)throw new Aviso(d.erro||'Não deu certo. Tente de novo.');return d;}

/* camera do computador (no celular, o botao abre a camera do proprio aparelho) */
function camera(pronto,volta){
  var v=el('video',{'class':'igp-v mvd-v cam',playsinline:'',muted:''}),m=el('p',{'class':'igp-m','aria-live':'polite'},'Abrindo a câmera…'),st=null,rec=null,ch=[],t0=0,tm=null;v.muted=true;
  var fim=function(){clearInterval(tm);if(st)st.getTracks().forEach(function(t){t.stop();});st=null;};
  var g=btn('g','cam','Começar a gravar',function(){
    if(rec){rec.stop();return;}
    var tp=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm'].filter(function(x){return MediaRecorder.isTypeSupported(x);})[0];
    ch=[];rec=new MediaRecorder(st,{mimeType:tp,videoBitsPerSecond:8e6});rec.ondataavailable=function(e){if(e.data.size)ch.push(e.data);};
    rec.onstop=function(){var b=new File(ch,'gravacao',{type:tp});fim();pronto(b);};rec.start(1000);t0=Date.now();g.lastChild.textContent='Parar';
    tm=setInterval(function(){var s=Math.floor((Date.now()-t0)/1000);m.textContent='Gravando: '+Math.floor(s/60)+':'+pad(s%60);if(s>=MAX)rec.stop();},250);});
  g.disabled=true;
  navigator.mediaDevices.getUserMedia({video:{width:{ideal:1920},height:{ideal:1080}},audio:{echoCancellation:false}}).then(function(s){if(!v.isConnected){s.getTracks().forEach(function(t){t.stop();});return;}st=s;v.srcObject=s;v.play();g.disabled=false;m.textContent='';},function(){m.textContent='Não consegui abrir a câmera. Libere a câmera e o microfone para este site e tente de novo.';});
  return el('div',{'class':'igp-c mvd'},[el('small',{},'SEU VÍDEO'),el('h3',{},'Gravar pela câmera'),v,el('div',{'class':'igp-b'},[g,btn('','x','Cancelar',function(){if(rec){rec.onstop=null;try{rec.stop();}catch(e){}}fim();volta();})]),m]);
}

function card(sb,conta,posts,depois){
  if(!document.getElementById('mvd-css'))document.head.append(el('style',{id:'mvd-css'},CSS));
  var raiz=el('div',{'class':'mvd'}),url=null,trava=function(e){e.preventDefault();e.returnValue='';};
  function solo(x){var b=raiz.parentNode;if(b)b.classList.toggle('mvd-solo',x);window[x?'addEventListener':'removeEventListener']('beforeunload',trava);if(!x&&url){URL.revokeObjectURL(url);url=null;}}
  function inicio(){solo(false);var m=el('p',{'class':'igp-m','aria-live':'polite'}),cel=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    var ent=function(cap){var i=el('input',{type:'file',accept:'video/*',hidden:'',capture:cap?'user':null,'aria-hidden':'true',tabindex:'-1'});i.onchange=function(){if(i.files[0])confere(i.files[0]);i.value='';};return i;};
    var f1=ent(true),f2=ent(false);
    raiz.replaceChildren(el('div',{'class':'igp-c'},[el('small',{},'SEU VÍDEO'),el('h3',{},'Gravar ou enviar um vídeo'),el('div',{'class':'igp-b'},[btn('g','cam','Gravar agora',function(){if(cel){f1.click();return;}if(!(navigator.mediaDevices&&window.MediaRecorder)){m.textContent='Este navegador não grava vídeo. Use Escolher do aparelho.';return;}solo(true);raiz.replaceChildren(camera(confere,inicio));}),btn('','up','Escolher do aparelho',function(){f2.click();})]),f1,f2,m]));}
  function confere(file){
    solo(true);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(file);
    var pronto=null,titulo='',cx=null,ocupado=false,m=el('p',{'class':'igp-m','aria-live':'polite'}),say=function(t){m.textContent=t;};
    var v=el('video',{'class':'igp-v mvd-v',src:url,controls:'',playsinline:'',preload:'metadata'}),bar=el('i'),pb=el('div',{'class':'mvd-p',hidden:'',role:'progressbar','aria-label':'Andamento'},bar);
    var anda=function(x,t){pb.hidden=x==null;if(x!=null)bar.style.width=Math.round(x*100)+'%';if(t!=null)say(t);};
    var nome='mvd'+Date.now(),ult=+(function(){try{return localStorage.getItem('bl-mv')||0;}catch(e){return 0;}})(),esc='var';
    var ops=[{k:'var',n:'Variar',t:'Um por vez'}].concat(MOD,[{k:'sem',n:'Sem',t:'Só o vídeo'}]);
    var mods=el('div',{'class':'mvd-m',role:'radiogroup','aria-label':'Abertura e encerramento'},ops.map(function(o){var s=el('span',{},o.t);if(!o.t)s.style.backgroundImage='url('+(o.des?'img/vinheta-'+o.k+'.jpg':BASE+o.k+'-t.jpg')+')';var i=el('input',{type:'radio',name:nome,value:o.k});i.checked=o.k===esc;i.onchange=function(){esc=o.k;extra();desmonta();};return el('label',{},[i,s,o.n]);}));
    /* titulo e idioma: so os modelos desenhados mostram o titulo na tela */
    var escolhido=function(){return esc==='sem'?null:esc==='var'?MOD[ult%MOD.length]:MOD.filter(function(x){return x.k===esc;})[0];};
    var tt=el('input',{type:'text',maxlength:'60','aria-label':'Título na abertura',placeholder:'Ex.: Como pedir um café em inglês'}),idi=['en','es'].map(function(k){var i=el('input',{type:'radio',name:nome+'i',value:k});i.checked=k==='en';i.onchange=function(){desmonta();};return i;});
    tt.oninput=function(){desmonta();};
    var cxt=el('div',{'class':'mvd-x'},[el('label',{'class':'mvd-t'},['Título na abertura',tt]),el('div',{'class':'mvd-i',role:'radiogroup','aria-label':'Idioma do vídeo'},[el('label',{},[idi[0],el('span',{},'Inglês')]),el('label',{},[idi[1],el('span',{},'Espanhol')])])]);
    function extra(){var m=escolhido();cxt.hidden=!(m&&m.des);}extra();
    var leg=el('textarea',{'class':'mvd-l','aria-label':'Legenda',maxlength:'2200',placeholder:'Escreva a legenda ou toque em Sugerir legenda'});
    var am=new Date();am.setDate(am.getDate()+1);am.setHours(12,0,0,0);
    var q=el('input',{type:'datetime-local','aria-label':'Dia e hora em que o post sai',value:local(am),min:local(new Date())}),nota=el('p',{style:'margin:8px 0 0;font-size:.9rem'});
    var avisa=function(){var d=String(q.value).slice(0,10),x=(posts||[]).filter(function(p){return p.data===d;})[0];nota.textContent=x?'Nesse dia já existe outro post: '+(x.titulo||x.tema_palavras)+'.':'';};q.onchange=avisa;avisa();
    var sug=btn('','edit','Sugerir legenda',async function(){if(ocupado)return;sug.disabled=true;say('Ouvindo o seu vídeo…');try{var d=await chama(sb,{acao:'legenda',audio:await falaWav(file)});titulo=d.titulo;leg.value=d.legenda;if(!tt.value.trim()){tt.value=String(d.titulo||'').slice(0,60);desmonta();}say('Confira a legenda antes de postar.');}catch(e){say(e instanceof Aviso?e.message:'Não consegui ler o som deste vídeo. Escreva a legenda.');}sug.disabled=false;});
    var campos=[tr(),sug,q,tt].concat(idi,[].slice.call(mods.querySelectorAll('input')));
    function tr(){return btn('','troca','Trocar vídeo',function(){if(cx)cx.parar=true;inicio();});}
    var prin=btn('g','film','Montar o vídeo',function(){pronto?posta():monta();}),can=btn('','x','Cancelar montagem',function(){if(cx)cx.parar=true;});can.hidden=true;
    function rotulo(t,k){prin.replaceChildren(ico(k),t);}
    function trava2(x){ocupado=x;prin.disabled=x;campos.forEach(function(c){c.disabled=x;});}
    function desmonta(){if(!pronto)return;pronto=null;URL.revokeObjectURL(url);url=URL.createObjectURL(file);v.src=url;rotulo('Montar o vídeo','film');say('');h.textContent='Confira antes de postar';}
    async function monta(){
      var mod=escolhido(),wl=null;
      if(mod&&mod.des&&!tt.value.trim()){say('Escreva o título que aparece na abertura.');tt.focus();return;}
      trava2(true);can.hidden=false;v.pause();cx={parar:false,titulo:tt.value.trim(),lang:idi[1].checked?'es':'en'};anda(0,'Preparando…');
      try{try{wl=await navigator.wakeLock.request('screen');}catch(e){}
        var r=await montar(file,mod,anda,cx);
        if(!r){say('Montagem cancelada.');}
        else if(r.size>50e6)say('O vídeo ficou grande demais. Use um vídeo mais curto.');
        else{pronto=r;pronto.modelo=mod?mod.k:'sem';URL.revokeObjectURL(url);url=URL.createObjectURL(r);v.src=url;h.textContent='Assista ao resultado';rotulo('Okay, pode postar','ok');say('Pronto. Assista antes de postar.');if(esc==='var')try{localStorage.setItem('bl-mv',String((ult+1)%MOD.length));}catch(e){}v.scrollIntoView({block:'center',behavior:'smooth'});}
      }catch(e){console.error('meu-video',e);if(e instanceof Aviso)say(e.message);else{
        var det=String(e&&e.message||e);if(window.BL_ERR)BL_ERR('VID',det+' ['+(mod?mod.k:'sem')+', '+(file.type||'?')+', '+Math.round(file.size/1e6)+' MB]');
        say('Não consegui montar este vídeo. Tente outro arquivo ou use o Chrome do computador.');m.append(el('small',{style:'display:block;font-weight:400;margin-top:8px;overflow-wrap:anywhere'},'Detalhe: '+det.slice(0,240)));}}
      if(wl)wl.release().catch(function(){});pb.hidden=true;can.hidden=true;trava2(false);
    }
    var pub=null;
    async function posta(){
      var quando=new Date(q.value),t=leg.value.trim();
      if(!t){say('Escreva a legenda antes de postar.');leg.focus();return;}
      if(isNaN(quando)){say('Escolha o dia e a hora.');return;}
      if(!(quando>new Date(Date.now()+60000))&&window.BL_DLG&&conta.ligado&&!await BL_DLG.confirm('O post sai agora, em até 5 minutos.',{title:'Postar agora?',ok:'Pode postar',cancel:'Voltar',danger:false}))return;
      trava2(true);leg.disabled=true;
      try{
        if(!pub||pub.de!==pronto){anda(0,'Enviando o vídeo…');var a=await chama(sb,{acao:'upload'});await envia(a.envio,pronto,function(x){anda(x,'Enviando o vídeo… '+Math.round(x*100)+'%');});pub={de:pronto,url:a.url,id:null};}
        anda(1,'Agendando…');
        var tit=(titulo||t.split('\n')[0]).slice(0,90),ln={data:dia(quando),formato:'reel',titulo:tit,tema_palavras:tit,legenda:t,url_video:pub.url,autor:'Paulo',status:'pronto_para_publicar',obs:'Vídeo do Paulo, montado no painel. Abertura: '+pronto.modelo+'.'};
        var r=pub.id?await sb.from('instagram_posts').update(ln).eq('id',pub.id).select('id').single():await sb.from('instagram_posts').insert(ln).select('id').single();
        if(r.error)throw new Aviso('Não consegui salvar o post: '+r.error.message);pub.id=r.data.id;
        if(conta.ligado){var o=await sb.rpc('ig_aprovar',{p_id:pub.id,p_quando:quando.toISOString()});if(o.error||(o.data&&o.data.ok===false))throw new Aviso((o.data&&o.data.erro)||'O vídeo foi salvo, mas a aprovação falhou. Tente de novo.');}
        solo(false);depois(pub.id);return;
      }catch(e){say(e instanceof Aviso?e.message:'Sem conexão. Tente de novo.');}
      pb.hidden=true;trava2(false);leg.disabled=false;
    }
    var h=el('h3',{},'Confira antes de postar');
    raiz.replaceChildren(el('div',{'class':'igp-c'},[el('small',{},'SEU VÍDEO · REEL'),h,v,el('div',{'class':'igp-b'},campos[0]),el('span',{'class':'mvd-t'},'Abertura e encerramento'),mods,cxt,el('span',{'class':'mvd-t'},'Legenda'),leg,el('div',{'class':'igp-b'},sug),el('label',{'class':'igp-h'},['Vai ao ar',q]),nota,pb,el('div',{'class':'igp-b'},[prin,can]),m]));
    raiz.scrollIntoView({block:'start'});
  }
  inicio();return raiz;
}
window.MeuVideo={card:card,montar:montar,MOD:MOD,_wav:falaWav,_fontes:fontes};
})();
