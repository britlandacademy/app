/* Laboratorio isolado de video da Britland Academy (28/12/2026).
   Nao altera js/meu-video.js nem grava posts na fila real do Instagram.
   Inclui: decodificacao blindada de audio em fatias M4A/WebM (corrige EncodingError em MP4 grandes do Android),
   sobreposicao de .webm transparente (entrada revertida + escudo fixo no canto + encerramento) com som suave,
   gravacao na tela em 9:16 ou camera/galeria do celular, trava BL_BUSY e download/compartilhamento direto. */
(function(){
'use strict';

var FPS=30,MAX=180,LIMITE=48e6;
/* Sincronia do escudo .webm (3,63 s):
   - Na entrada revertida, o fundo azul comeca a abrir em ~1,9 s: a fala entra em INI_FALA (2,0 s).
   - No encerramento, os primeiros 0,50 s ainda sao 100% transparentes (so o escudo no canto): comeca 0,45 s antes do fim da fala. */
var ESCUDO={i:'video-teste/escudo-i.webm',o:'video-teste/escudo-o.webm',si:'js/sfx/vinheta/cortina-i.mp3',so:'js/sfx/vinheta/cortina-o.mp3',ini:2.0,ant:.45,volSom:.85};

var P={
  cam:'M3 7h12v10H3zM15 11l6-4v10l-6-4',
  cel:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm5 17h.01',
  up:'M4 16v4h16v-4M12 16V4M7 9l5-5 5 5',
  down:'M12 4v11M7 11l5 5 5-5M5 20h14',
  share:'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',
  ok:'M5 12l5 5 9-10',
  edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  troca:'M4 12a8 8 0 1 0 3-6M4 4v5h5',
  flip:'M20 7h-9l3-3M4 17h9l-3 3',
  x:'M6 6l12 12M18 6L6 18',
  film:'M4 5h16v14H4zM8 5v14M16 5v14M4 12h16'
};

var CSS='.agyv .igp-c{--igk:#e4c06a;--igg:#8fd3a8;background:var(--card,#162447);border:1px solid var(--line,#e3dccd);border-radius:20px;padding:16px;margin:0 auto 14px;max-width:560px}:root[data-theme="light"] .agyv .igp-c{--igk:#7a5a22;--igg:#1f5c39;background:var(--card,#fff)}.agyv .igp-c small{display:block;font-weight:700;font-size:.78rem;letter-spacing:.06em;color:var(--igk)}.agyv .igp-c h3{margin:4px 0 12px;font-size:1.35rem;line-height:1.2}'
+'.agyv .igp-v{display:block;width:100%;aspect-ratio:9/16;max-height:62vh;background:#0C284B;object-fit:contain;border-radius:14px}.agyv .igp-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}'
+'.agyv .igp-b button,.agyv .igp-b a{flex:1 1 130px;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:2px solid var(--ink,#0C284B)!important;background:transparent!important;color:var(--ink,#0C284B)!important;box-shadow:none!important;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;padding:6px 14px}'
+'.agyv .igp-b button.g{flex-basis:100%;background:#C5A880!important;border-color:#C5A880!important;color:#1a1305!important}.agyv .igp-b button[disabled]{opacity:.55;cursor:default}'
+'.agyv .igp-c svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.agyv .igp-m{min-height:1.4em;margin:10px 0 0;font-weight:700;text-align:center}'
+'.agyv [hidden]{display:none!important}.agyv .mvd-v{max-width:360px;margin:0 auto}.agyv .mvd-v.cam{transform:scaleX(-1)}'
+'.agyv .mvd-p{height:10px;border-radius:99px;background:var(--line,#e3dccd);overflow:hidden;margin-top:12px}.agyv .mvd-p i{display:block;height:100%;width:0;background:#C5A880;transition:width .15s}'
+'.agyv .mvd-t{display:block;font-weight:700;margin-top:14px}.agyv .mvd-i{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}.agyv .mvd-i label{flex:1 1 140px;position:relative;cursor:pointer}.agyv .mvd-i input{position:absolute;opacity:0;width:1px;height:1px}.agyv .mvd-i span{display:grid;place-items:center;text-align:center;min-height:46px;padding:6px 12px;border-radius:999px;border:2px solid var(--line,#e3dccd);font-weight:700;font-size:.92rem}.agyv .mvd-i input:checked+span{border-color:#C5A880;background:#C5A880;color:#1a1305}.agyv .mvd-i input:focus-visible+span{outline:3px solid var(--ink,#0C284B);outline-offset:2px}'
+'.agyv .igp-c textarea.mvd-l{width:100%;box-sizing:border-box;min-height:120px;margin-top:8px;border:2px solid var(--line,#e3dccd);border-radius:14px;padding:12px;font:inherit;font-size:.92rem;background:var(--surface,#fff);color:inherit}'
+'.agyv .mvd-log{margin-top:12px;font-size:.82rem;border-top:1px solid var(--line,#e3dccd);padding-top:10px}.agyv .mvd-log summary{cursor:pointer;font-weight:700;color:var(--muted,#666)}.agyv .mvd-log pre{margin:8px 0 0;padding:10px;border-radius:10px;background:rgba(0,0,0,.08);white-space:pre-wrap;overflow-wrap:anywhere;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;line-height:1.4}';

function el(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='onclick')e.onclick=a[x];else if(a[x]!=null)e.setAttribute(x,a[x]);}[].concat(k==null?[]:k).forEach(function(c){if(c!=null&&c!==false)e.append(c);});return e;}
function ico(k){var d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[k]+'"/></svg>';return d.firstChild;}
function btn(c,k,t,f){return el('button',{type:'button','class':c||null,onclick:f},[ico(k),t]);}
function pad(n){return ('0'+n).slice(-2);}
function Aviso(m){this.message=m;}

/* Trava contra auto-reload silencioso do pwa.js enquanto houver gravacao ou montagem ativa */
var ocupadoGlobal=false,antBusy=window.BL_BUSY;
window.BL_BUSY=function(){return ocupadoGlobal||!!(antBusy&&antBusy());};

var lib=null;
function bib(){return lib||(lib=import(new URL('js/lib/mediabunny.min.mjs',document.baseURI).href).catch(function(e){lib=null;throw e;}));}

var cacheArq={};
function baixaBlob(u,rotulo){
  return cacheArq[u]||(cacheArq[u]=fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob();}).catch(function(){
    delete cacheArq[u];throw new Aviso('Não consegui baixar '+rotulo+'. Verifique a conexão e tente de novo.');
  }));
}

var cacheSom={};
async function carregaSomUrl(u){
  if(cacheSom[u])return cacheSom[u];
  var r=await fetch(u);if(!r.ok)throw new Aviso('Não consegui carregar o efeito sonoro da abertura.');
  var ab=await r.arrayBuffer();
  var ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,48000);
  var b=await ctx.decodeAudioData(ab);
  cacheSom[u]=[{buffer:b,timestamp:0,duration:b.duration}];
  return cacheSom[u];
}

async function abre(M,blob,aceitaAlpha){
  var inp=new M.Input({source:new M.BlobSource(blob),formats:M.ALL_FORMATS}),v,a;
  try{v=await inp.getPrimaryVideoTrack();a=await inp.getPrimaryAudioTrack();}
  catch(e){try{inp.dispose();}catch(x){}throw new Aviso('Este arquivo não é um vídeo que eu consiga abrir.');}
  if(!v){try{inp.dispose();}catch(x){}throw new Aviso('Este arquivo não tem imagem de vídeo.');}
  if(!await v.canDecode()){
    try{inp.dispose();}catch(x){}
    throw new Aviso(aceitaAlpha?'Este navegador não conseguiu abrir a camada transparente WebM (use o Chrome ou Edge atualizados).':'Este aparelho não consegue abrir o formato deste vídeo. Na câmera do celular, desligue o vídeo de alta eficiência (HEVC) e tente de novo.');
  }
  var ini=await v.getFirstTimestamp(),fim=await v.computeDuration();
  return {blob:blob,v:v,a:a,ini:ini,dur:Math.max(0,fim-ini),w:await v.getDisplayWidth(),h:await v.getDisplayHeight(),fecha:function(){try{inp.dispose();}catch(e){}}};
}

/* Remuxa um lote pequeno de pacotes de audio comprimidos (sem a faixa de video de 50 MB!) para M4A ou WebM em memoria e decodifica com WebAudio */
async function decodificaFatiaPacotes(M,codec,decCfg,fatia,usaWebm){
  if(!fatia.length)return null;
  var t0=fatia[0].timestamp;
  var fmt=usaWebm?new M.WebMOutputFormat():new M.Mp4OutputFormat({fastStart:'in-memory'});
  var out=new M.Output({format:fmt,target:new M.BufferTarget()});
  var src=new M.EncodedAudioPacketSource(codec);
  out.addAudioTrack(src);
  await out.start();
  for(var i=0;i<fatia.length;i++){
    var p=fatia[i].clone({timestamp:Math.max(0,fatia[i].timestamp-t0)});
    await src.add(p,i===0&&decCfg?{decoderConfig:decCfg}:undefined);
  }
  await out.finalize();
  var Ctx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  var d=await new Ctx(2,1,48000).decodeAudioData(out.target.buffer.slice(0));
  return {buffer:d,timestamp:t0,duration:d.duration};
}

/* Decodificacao blindada de som:
   1) Tenta WebCodecs AudioBufferSink acumulando tudo; se falhar apenas no pacotinho final truncado da camera do Android, aproveita o audio valido ja lido.
   2) Se falhar antes, extrai APENAS os pacotes comprimidos de audio (~0,5 MB) em fatias de 12 s sem os 49,5 MB de video, decodificando fatia por fatia e descartando pacotes finais corrompidos. */
async function somBlindado(M,x,diag){
  var L=[],fimLido=x.ini;
  if(!x.a){if(diag)diag.push('Áudio: faixa ausente (vídeo mudo)');return L;}
  var podeWc=false;
  try{podeWc=await x.a.canDecode();}catch(e){}
  if(podeWc){
    try{
      for await(var b of new M.AudioBufferSink(x.a).buffers()){
        L.push(b);
        var bf=b.timestamp+b.duration;if(bf>fimLido)fimLido=bf;
      }
      if(diag)diag.push('Áudio: WebCodecs direto ('+L.length+' blocos)');
      return L;
    }catch(e){
      var cobriu=fimLido-x.ini;
      if(L.length&&cobriu>=Math.max(.3,x.dur-.85)){
        if(diag)diag.push('Áudio: WebCodecs recuperado após pacote final truncado ('+cobriu.toFixed(2)+'s / '+x.dur.toFixed(2)+'s)');
        return L;
      }
      if(diag)diag.push('Áudio WebCodecs falhou em '+cobriu.toFixed(2)+'s ('+(e&&e.name||'erro')+'); ativando extração isolada por fatias…');
      L=[];
    }
  }
  /* Camada 2: extracao de pacotes somente-audio em fatias leves de ~12 s */
  var codec=await x.a.getCodec(),decCfg=null;
  try{decCfg=await x.a.getDecoderConfig();}catch(e){}
  var usaWebm=codec==='opus'||codec==='vorbis';
  var ps=new M.EncodedPacketSink(x.a),pkts=[];
  for await(var pk of ps.packets()){if(!pk.isMetadataOnly&&pk.byteLength>0)pkts.push(pk);}
  if(!pkts.length){if(diag)diag.push('Áudio: 0 pacotes encontrados');return [];}
  var JANELA=12,fatia=[],tIni=pkts[0].timestamp,grupos=[];
  for(var i=0;i<pkts.length;i++){
    fatia.push(pkts[i]);
    if(pkts[i].timestamp-tIni>=JANELA){grupos.push(fatia);fatia=[];if(i+1<pkts.length)tIni=pkts[i+1].timestamp;}
  }
  if(fatia.length)grupos.push(fatia);
  for(var g=0;g<grupos.length;g++){
    var gr=grupos[g],ok=null;
    try{ok=await decodificaFatiaPacotes(M,codec,decCfg,gr,usaWebm);}
    catch(e1){
      /* Se o ultimo pacote do grupo (ex.: fim da gravacao no Android) estiver truncado, corta os ultimos pacotes e tenta de novo */
      if(gr.length>4){
        try{ok=await decodificaFatiaPacotes(M,codec,decCfg,gr.slice(0,-3),usaWebm);}
        catch(e2){if(gr.length>10)try{ok=await decodificaFatiaPacotes(M,codec,decCfg,gr.slice(0,-8),usaWebm);}catch(e3){}}
      }
    }
    if(ok)L.push(ok);
  }
  if(!L.length)throw new Aviso('Não consegui ler o áudio deste vídeo. Tente gravar direto pela câmera da tela.');
  if(diag)diag.push('Áudio: decodificado por fatias isoladas ('+L.length+'/'+grupos.length+' fatias de '+pkts.length+' pacotes)');
  return L;
}

function ganho(L){
  var s=0,n=0;
  L.forEach(function(b){var d=b.buffer.getChannelData(0),q=0,i;for(i=0;i<d.length;i+=4)q+=d[i]*d[i];q=q*4/d.length;if(q>1e-5){s+=q;n++;}});
  if(!n)return 1;
  return Math.min(5,Math.max(.4,.126/Math.sqrt(s/n)));
}

/* Abre o arquivo apenas fazendo copia em RAM se o celular disparar NotReadableError ao ler sob demanda */
async function abreSeguro(M,file,diag){
  try{return await abre(M,file,false);}
  catch(e){
    if(e&&e.name==='NotReadableError'&&file.size<3e8){
      if(diag)diag.push('Arquivo copiado para memória após NotReadableError');
      var copia=new Blob([await file.arrayBuffer()],{type:file.type});
      return await abre(M,copia,false);
    }
    throw e;
  }
}

var JEITOS=[{nome:'Full HD 1080×1920'},{leve:1,nome:'HD 720×1280'},{leve:1,basico:1,nome:'HD 720×1280 (modo compatível)'}];

async function montar(file,usarEscudo,prog,cx){
  cx=cx||{};cx.diag=[];
  var tZero=performance.now();
  cx.diag.push('Entrada: '+(file.name||'video')+' ('+(file.type||'?')+', '+(file.size/1e6).toFixed(2)+' MB)');
  prog(0.02,'Abrindo o vídeo…');
  var M=await bib(),u=await abreSeguro(M,file,cx.diag),ab=null,en=null,sons=null;
  try{
    if(!(u.dur>.5))throw new Aviso('O vídeo é curto demais.');
    if(u.dur>MAX+1)throw new Aviso('O vídeo tem mais de 3 minutos. Corte antes de montar.');
    cx.diag.push('Vídeo original: '+u.w+'×'+u.h+', '+u.dur.toFixed(2)+' s');

    if(usarEscudo){
      prog(0.05,'Carregando vinheta transparente e som…');
      var pcs=await Promise.all([
        baixaBlob(ESCUDO.i,'a abertura transparente'),
        baixaBlob(ESCUDO.o,'o encerramento transparente'),
        carregaSomUrl(ESCUDO.si),
        carregaSomUrl(ESCUDO.so)
      ]);
      ab=await abre(M,pcs[0],true);
      en=await abre(M,pcs[1],true);
      sons=[pcs[2],pcs[3]];
    }

    var s=usarEscudo?ESCUDO.ini:0;
    var ant=usarEscudo?Math.min(ESCUDO.ant,u.dur/4):0;
    var e=usarEscudo?Math.max(ab.dur+.05,s+Math.max(0,u.dur-ant)):u.dur;
    var T=usarEscudo?Math.max(s+u.dur,e+en.dur):u.dur;

    /* Decodifica e mistura todo o som UMA unica vez (fora das tentativas de video!) */
    prog(0.1,'Preparando o som…');
    var su=await somBlindado(M,u,cx.diag);
    var Ctx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    var oc=new Ctx(2,Math.max(1,Math.ceil(T*48000)),48000),lim=oc.createDynamicsCompressor();
    lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;lim.connect(oc.destination);
    var toca=function(L,t0,base,g){
      var gn=oc.createGain();gn.gain.value=g;gn.connect(lim);
      L.forEach(function(b){var n=oc.createBufferSource(),t=t0+b.timestamp-base,of=0;n.buffer=b.buffer;n.connect(gn);if(t<0){of=-t;t=0;}if(of<b.duration)n.start(t,of);});
      return gn;
    };
    var g=ganho(su),gu=toca(su,s,u.ini,g);
    if(usarEscudo){
      gu.gain.setValueAtTime(0,0);
      gu.gain.setValueAtTime(0,s);
      gu.gain.linearRampToValueAtTime(g,s+.18);
      toca(sons[0],0,0,ESCUDO.volSom);
      toca(sons[1],e,0,ESCUDO.volSom);
    }
    var mix=await oc.startRendering();
    su=null;sons=null;
    if(cx.parar)return null;

    var erro=null,et='';
    for(var i=0;i<JEITOS.length;i++){
      cx.etapa='';
      try{
        var arq=await tentaImagem(M,u,ab,en,mix,usarEscudo,s,e,T,prog,cx,JEITOS[i]);
        if(arq){
          cx.diag.push('Concluído em '+((performance.now()-tZero)/1000).toFixed(1)+' s → '+arq.info.w+'×'+arq.info.h+' ('+(arq.size/1e6).toFixed(2)+' MB, modo: '+JEITOS[i].nome+')');
          arq.diag=cx.diag.join('\n');
        }
        return arq;
      }catch(err){
        if(err instanceof Aviso){if(!erro)throw err;break;}
        console.error('meu-video-teste',i,cx.etapa,err);
        var msg=(i+1)+' '+cx.etapa+': '+(err&&(err.name||'')+' '+(err.message||err));
        cx.diag.push('Tentativa falhou → '+msg);
        et+=(et?' | ':'')+msg;
        if(!erro)erro=err||new Error('erro');
        if(cx.parar)return null;
        if(i<JEITOS.length-1)prog(0.15,'Ajustando formato para o aparelho…');
      }
    }
    var f=new Error(et);f.montagem=true;throw f;
  }finally{
    [u,ab,en].forEach(function(x){if(x)x.fecha();});
  }
}

async function tentaImagem(M,u,ab,en,mix,usarEscudo,s,e,T,prog,cx,jt){
  var taxaA=128000,cab=function(W){return Math.min(W>720?8e6:5e6,Math.floor(LIMITE*8/T*.93-taxaA));};
  var W=1080,H=1920;
  if(jt.leve||Math.min(u.w,u.h)<1000||cab(1080)<4e6){W=720;H=1280;}
  var mais=jt.basico?{fullCodecString:'avc1.42001f',latencyMode:'realtime'}:{},ex=function(c){return c==='avc'?mais:{};};
  var tenta=async function(){
    var vc=null,l=['avc'],i;
    for(i=0;i<l.length&&!vc;i++)if(await M.canEncodeVideo(l[i],Object.assign({width:W,height:H,frameRate:FPS,bitrate:cab(W)},ex(l[i]))))vc=l[i];
    return vc;
  };
  var vc=await tenta();if(!vc&&W>720){W=720;H=1280;vc=await tenta();}
  var ac=await M.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:48000,bitrate:taxaA})?'aac':null;
  if(!vc||!ac)throw new Aviso('Este navegador não consegue codificar MP4 (H.264/AAC). Use o Chrome ou Edge atualizados.');

  cx.etapa='preparar '+W+'x'+H;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var c=cv.getContext('2d',{alpha:false});
  var alvo=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:new M.BufferTarget()});
  var fv=new M.CanvasSource(cv,Object.assign({codec:vc,quality:new M.Quality({bitrate:cab(W)}),keyFrameInterval:2},ex(vc)));
  var fa=new M.AudioBufferSource({codec:ac,quality:new M.Quality({bitrate:taxaA})});
  alvo.addVideoTrack(fv,{frameRate:FPS});alvo.addAudioTrack(fa);

  var iu=null,ia=null,ie=null;
  try{
    await alvo.start();
    cx.etapa='gravar som';await fa.add(mix);

    var N=Math.floor(T*FPS),cheio=u.w/u.h<.68,op=cheio?{width:W,height:H,fit:'cover'}:{width:W,height:2*Math.round(W*u.h/u.w/2)};
    if(op.height>H)op={width:2*Math.round(H*u.w/u.h/2),height:H};
    if(!cheio)op.fit='fill';
    op.poolSize=2;

    if(jt.basico){
      for(var x of [u,ab,en])if(x)try{
        if((await VideoDecoder.isConfigSupported(Object.assign({},await x.v.getDecoderConfig(),{hardwareAcceleration:'prefer-software'}))).supported)x.dec={hardwareAcceleration:'prefer-software'};
      }catch(e2){}
    }

    var genU=function*(){
      for(var n=0;n<N;n++){
        var tu=n/FPS-s;
        if(usarEscudo){if(tu<=u.dur)yield u.ini+Math.min(Math.max(0,tu),Math.max(0,u.dur-.02));}
        else if(tu>=0&&tu<=u.dur)yield u.ini+Math.min(tu,Math.max(0,u.dur-.02));
      }
    };
    var genOv=function*(x,t0){
      for(var n=0;n<N;n++){var t=n/FPS-t0;if(t>=0&&t<=x.dur)yield x.ini+Math.min(t,Math.max(0,x.dur-.02));}
    };

    var opU=u.dec?Object.assign({},op,{decoderOptions:u.dec}):op;
    var opAlpha={width:W,height:H,fit:'cover',alpha:true,poolSize:2};
    iu=new M.CanvasSink(u.v,opU).canvasesAtTimestamps(genU());
    if(usarEscudo){
      ia=new M.CanvasSink(ab.v,ab.dec?Object.assign({},opAlpha,{decoderOptions:ab.dec}):opAlpha).canvasesAtTimestamps(genOv(ab,0));
      ie=new M.CanvasSink(en.v,en.dec?Object.assign({},opAlpha,{decoderOptions:en.dec}):opAlpha).canvasesAtTimestamps(genOv(en,e));
    }

    var qu=null,qa=null,qe=null,qCanto=null;
    var peq=document.createElement('canvas');peq.width=144;peq.height=256;
    var pc2=peq.getContext('2d',{alpha:false});pc2.filter='blur(9px)';
    var pega=async function(I,ant){var r=await I.next();return r.done||!r.value?ant:r.value.canvas;};
    var guardaCanto=function(srcCv){
      if(!srcCv)return;
      if(!qCanto){qCanto=document.createElement('canvas');qCanto.width=W;qCanto.height=H;}
      var cx2=qCanto.getContext('2d');cx2.clearRect(0,0,W,H);cx2.drawImage(srcCv,0,0,W,H);
    };
    var dU=function(){
      if(!qu){c.fillStyle='#0E2147';c.fillRect(0,0,W,H);return;}
      if(cheio){c.drawImage(qu,0,0,W,H);return;}
      var r=1.2*Math.max(144/qu.width,256/qu.height);
      pc2.drawImage(qu,72-qu.width*r/2,128-qu.height*r/2,qu.width*r,qu.height*r);
      c.imageSmoothingQuality='high';c.drawImage(peq,0,0,W,H);
      c.fillStyle='rgba(14,33,71,.55)';c.fillRect(0,0,W,H);
      c.drawImage(qu,(W-qu.width)/2,(H-qu.height)/2);
    };

    for(var n=0;n<N;n++){
      if(cx.parar){await alvo.cancel();alvo=null;return null;}
      var t=n/FPS,tu=t-s,te=t-e;
      if((usarEscudo||tu>=0)&&tu<=u.dur){cx.etapa='ler vídeo quadro '+n;qu=await pega(iu,qu);}
      dU();

      if(usarEscudo){
        if(t<=ab.dur){
          cx.etapa='ler abertura quadro '+n;
          qa=await pega(ia,qa);
          if(qa)c.drawImage(qa,0,0,W,H);
        }else if(te<0){
          if(qa&&!qCanto)guardaCanto(qa);
          if(ia){try{await ia.return();}catch(x){}ia=null;qa=null;}
          /* Mantem o escudo fixo no canto inferior esquerdo durante toda a fala */
          if(qCanto)c.drawImage(qCanto,0,0,W,H);
        }else{
          if(qa&&!qCanto)guardaCanto(qa);
          if(ia){try{await ia.return();}catch(x){}ia=null;qa=null;}
          if(te<=en.dur){cx.etapa='ler encerramento quadro '+n;qe=await pega(ie,qe);}
          if(qe)c.drawImage(qe,0,0,W,H);
          else if(qCanto)c.drawImage(qCanto,0,0,W,H);
        }
      }

      cx.etapa='codificar quadro '+n;
      await fv.add(t,1/FPS);
      if(n%10===0){
        prog(0.15+0.82*(n/N),'Montando o vídeo… '+Math.round(n/N*100)+'%');
        await new Promise(function(r){setTimeout(r);});
      }
    }
    prog(0.98,'Finalizando arquivo MP4…');cx.etapa='finalizar';
    await alvo.finalize();
    var r=new File([alvo.target.buffer],'britland-video-teste.mp4',{type:'video/mp4'});
    alvo=null;
    r.info={w:W,h:H,dur:T,video:vc,audio:ac};
    return r;
  }finally{
    [iu,ia,ie].forEach(function(it){if(it)try{it.return();}catch(x){}});
    if(alvo)try{await alvo.cancel();}catch(x){}
  }
}

/* Extrai WAV mono 16 kHz usando o mesmo decodificador blindado (para testar Sugerir legenda com IA) */
async function falaWav(file){
  var M=await bib(),u=await abreSeguro(M,file);
  try{
    var L=await somBlindado(M,u);
    if(!L.length)throw new Aviso('Este vídeo não tem som.');
    var T=Math.min(MAX,u.dur),Ctx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    var o=new Ctx(1,Math.max(1,Math.ceil(T*16000)),16000);
    L.forEach(function(b){var n=o.createBufferSource(),t=b.timestamp-u.ini;n.buffer=b.buffer;n.connect(o.destination);if(t<T)n.start(Math.max(0,t),Math.max(0,-t));});
    var d=(await o.startRendering()).getChannelData(0),v=new DataView(new ArrayBuffer(44+d.length*2));
    var w=function(p,s){for(var i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
    w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,d.length*2,true);
    for(var i=0;i<d.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);
    return await new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]);};r.onerror=no;r.readAsDataURL(new Blob([v.buffer]));});
  }finally{u.fecha();}
}

async function chamaIA(sb,b){
  var r=await sb.functions.invoke('meu-video',{body:b}),d=r.data;
  if(r.error){try{d=await r.error.context.json();}catch(e){}if(!d)throw new Aviso('Sem conexão com a IA. Tente de novo.');}
  if(!d.ok)throw new Aviso(d.erro||'A IA não conseguiu sugerir a legenda agora.');
  return d;
}

function salvaArquivo(file){
  var u=URL.createObjectURL(file),a=el('a',{href:u,download:file.name});
  document.body.append(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u);},60000);
}

/* Gravador Web direto na tela (9:16 vertical, celular e computador, com troca frontal/traseira e fallback completo de codecs) */
function camera(pronto,volta){
  var face='user';
  var v=el('video',{'class':'igp-v mvd-v cam',playsinline:'',muted:''}),m=el('p',{'class':'igp-m','aria-live':'polite'},'Abrindo a câmera…');
  var st=null,rec=null,ch=[],t0=0,tm=null;v.muted=true;
  var fim=function(){clearInterval(tm);if(st)st.getTracks().forEach(function(t){t.stop();});st=null;};

  function escolheMime(){
    if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';
    var lista=[
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    for(var i=0;i<lista.length;i++)if(MediaRecorder.isTypeSupported(lista[i]))return lista[i];
    return '';
  }

  function abreStream(){
    g.disabled=true;virar.disabled=true;
    if(st){st.getTracks().forEach(function(t){t.stop();});st=null;}
    v.classList.toggle('cam',face==='user');
    m.textContent='Abrindo a câmera…';
    var ped={video:{facingMode:{ideal:face},width:{ideal:1080},height:{ideal:1920},aspectRatio:{ideal:9/16}},audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}};
    navigator.mediaDevices.getUserMedia(ped).catch(function(){
      return navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:true});
    }).catch(function(){
      return navigator.mediaDevices.getUserMedia({video:true,audio:true});
    }).then(function(s){
      if(!v.isConnected){s.getTracks().forEach(function(t){t.stop();});return;}
      st=s;v.srcObject=s;v.play().catch(function(){});
      g.disabled=false;virar.disabled=false;m.textContent='Câmera pronta. Toque em Começar a gravar.';
    },function(err){
      var nm=err&&err.name||'';
      m.textContent=nm==='NotAllowedError'||nm==='PermissionDeniedError'
        ?'Permissão negada. Libere a câmera e o microfone no cadeado da barra de endereço e tente de novo.'
        :nm==='NotReadableError'||nm==='TrackStartError'
        ?'A câmera ou o microfone está em uso por outro aplicativo. Feche o outro app e tente de novo.'
        :'Não consegui abrir a câmera neste navegador. Use Câmera do celular ou Escolher da galeria.';
    });
  }

  var g=btn('g','cam','Começar a gravar',function(){
    if(rec){try{rec.stop();}catch(e){}return;}
    if(!st)return;
    var tp=escolheMime(),op={videoBitsPerSecond:4500000};
    if(tp)op.mimeType=tp;
    ch=[];
    try{rec=new MediaRecorder(st,op);}
    catch(e1){try{rec=new MediaRecorder(st,tp?{mimeType:tp}:{});}catch(e2){m.textContent='Este navegador não conseguiu iniciar a gravação. Use Câmera do celular.';return;}}
    virar.disabled=true;
    rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data);};
    rec.onerror=function(){fim();m.textContent='A gravação foi interrompida pelo aparelho. Tente novamente.';};
    rec.onstop=function(){
      var real=(rec&&rec.mimeType)||tp||'video/webm';
      var ext=real.indexOf('mp4')>=0?'mp4':'webm';
      var b=new File(ch,'gravacao.'+ext,{type:real.split(';')[0]});
      fim();pronto(b);
    };
    rec.start(1000);t0=Date.now();
    g.replaceChildren(ico('ok'),'Parar gravação');
    tm=setInterval(function(){
      var s=Math.floor((Date.now()-t0)/1000);
      m.textContent='Gravando: '+Math.floor(s/60)+':'+pad(s%60);
      if(s>=MAX&&rec)rec.stop();
    },250);
  });

  var virar=btn('','flip','Virar câmera',function(){if(rec)return;face=face==='user'?'environment':'user';abreStream();});
  var canc=btn('','x','Voltar',function(){if(rec){rec.onstop=null;try{rec.stop();}catch(e){}}fim();volta();});
  setTimeout(abreStream,0);
  return el('div',{'class':'igp-c mvd'},[
    el('small',{},'LABORATÓRIO DE VÍDEO · CÂMERA'),
    el('h3',{},'Gravar pela câmera na tela'),
    v,
    el('div',{'class':'igp-b'},[g,virar,canc]),
    m
  ]);
}

function mount(caixa,opts){
  if(!caixa)return;
  opts=opts||{};var sb=opts.sb;
  if(caixa.dataset.agyvOn&&!opts.force)return;
  caixa.dataset.agyvOn='1';
  if(!document.getElementById('mvd-lab-css'))document.head.append(el('style',{id:'mvd-lab-css'},CSS));
  var raiz=el('div',{'class':'mvd agyv'}),url=null;
  var travaUnload=function(e){e.preventDefault();e.returnValue='';};
  function protege(x){
    ocupadoGlobal=!!x;
    window[x?'addEventListener':'removeEventListener']('beforeunload',travaUnload);
    if(!x&&url){URL.revokeObjectURL(url);url=null;}
  }

  function inicio(){
    protege(false);
    var m=el('p',{'class':'igp-m','aria-live':'polite'});
    var ent=function(cap){
      var i=el('input',{type:'file',accept:'video/*',hidden:'',capture:cap?'user':null,'aria-hidden':'true',tabindex:'-1'});
      i.onchange=function(){if(i.files&&i.files[0])confere(i.files[0]);i.value='';};
      return i;
    };
    var fCam=ent(true),fGal=ent(false);
    var podeWeb=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
    raiz.replaceChildren(el('div',{'class':'igp-c'},[
      el('small',{},'AMBIENTE DE TESTE · NÃO PUBLICA NO INSTAGRAM'),
      el('h3',{},'Testar gravação e vinheta WebM'),
      el('p',{style:'margin:0 0 8px;font-size:.92rem'},'Grave direto na tela (arquivo leve em 9:16), use a câmera nativa do celular ou escolha um vídeo grande da sua galeria para testar a nova conversão com o escudo transparente.'),
      el('div',{'class':'igp-b'},[
        btn('g','cam','Gravar aqui na tela',function(){
          if(!podeWeb){m.textContent='Este navegador não abre a câmera na página. Use Câmera do celular.';return;}
          protege(true);raiz.replaceChildren(camera(confere,inicio));
        }),
        btn('','cel','Câmera do celular',function(){fCam.click();}),
        btn('','up','Escolher da galeria',function(){fGal.click();})
      ]),
      fCam,fGal,m
    ]));
  }

  function confere(file){
    protege(true);
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(file);
    var pronto=null,cx=null,ocupado=false,usarEscudo=true;
    var m=el('p',{'class':'igp-m','aria-live':'polite'}),say=function(t){m.textContent=t;};
    var v=el('video',{'class':'igp-v mvd-v',src:url,controls:'',playsinline:'',preload:'metadata'});
    var bar=el('i'),pb=el('div',{'class':'mvd-p',hidden:'',role:'progressbar','aria-label':'Andamento'},bar);
    var anda=function(x,t){pb.hidden=x==null;if(x!=null)bar.style.width=Math.round(x*100)+'%';if(t!=null)say(t);};
    var diagPre=el('pre',{},'Aguardando montagem…\nArquivo selecionado: '+(file.name||'vídeo')+' ('+(file.size/1e6).toFixed(2)+' MB)');
    var diagBox=el('details',{'class':'mvd-log'},[el('summary',{},'Diagnóstico técnico do teste'),diagPre]);

    var h=el('h3',{},'Confira e toque em Montar o vídeo');
    var nomeR='mvdl'+Date.now();
    var rCom=el('input',{type:'radio',name:nomeR,value:'escudo'}),rSem=el('input',{type:'radio',name:nomeR,value:'sem'});
    rCom.checked=true;
    rCom.onchange=rSem.onchange=function(){usarEscudo=rCom.checked;desmonta();};
    var opVinheta=el('div',{'class':'mvd-i',role:'radiogroup','aria-label':'Vinheta'},[
      el('label',{},[rCom,el('span',{},'Escudo WebM (entrada + canto + fim)')]),
      el('label',{},[rSem,el('span',{},'Só o vídeo (sem vinheta)')])
    ]);

    var btnTroca=btn('','troca','Trocar vídeo',function(){if(cx)cx.parar=true;inicio();});
    var btnBaixar=btn('g','down','Baixar MP4',function(){if(pronto){salvaArquivo(pronto);say('Vídeo MP4 salvo no aparelho.');}});
    var btnComp=btn('','share','Compartilhar',function(){
      if(!pronto)return;
      if(!(navigator.canShare&&navigator.canShare({files:[pronto]}))){salvaArquivo(pronto);say('Vídeo salvo no aparelho.');return;}
      navigator.share({files:[pronto]}).catch(function(e){if(e&&e.name!=='AbortError')say('Não deu para compartilhar. Use Baixar MP4.');});
    });
    var acoesPronto=el('div',{'class':'igp-b',hidden:''},[btnBaixar,btnComp]);

    var leg=el('textarea',{'class':'mvd-l','aria-label':'Teste de legenda com IA',hidden:'',placeholder:'A sugestão da IA aparecerá aqui…'});
    var btnSug=sb?btn('','edit','Testar Sugerir legenda (IA)',async function(){
      if(ocupado)return;
      btnSug.disabled=true;say('Ouvindo o áudio do seu vídeo…');
      try{
        var wav=await falaWav(file);
        var d=await chamaIA(sb,{acao:'legenda',audio:wav});
        leg.hidden=false;
        leg.value=(d.titulo?'Título: '+d.titulo+'\n\n':'')+(d.legenda||'');
        say('Legenda gerada com sucesso pelo áudio do vídeo.');
      }catch(e){say(e instanceof Aviso?e.message:'Não consegui gerar a legenda deste vídeo.');}
      btnSug.disabled=false;
    }):null;

    var btnMontar=btn('g','film','Montar o vídeo',function(){monta();});
    var btnCan=btn('','x','Cancelar montagem',function(){if(cx)cx.parar=true;});btnCan.hidden=true;

    function travaUI(x){
      ocupado=x;btnMontar.disabled=x;btnTroca.disabled=x;rCom.disabled=x;rSem.disabled=x;
      if(btnSug)btnSug.disabled=x;
    }
    function desmonta(){
      if(!pronto)return;
      pronto=null;acoesPronto.hidden=true;btnMontar.hidden=false;
      URL.revokeObjectURL(url);url=URL.createObjectURL(file);v.src=url;
      h.textContent='Confira e toque em Montar o vídeo';say('');
    }

    async function monta(){
      var wl=null;
      travaUI(true);btnCan.hidden=false;acoesPronto.hidden=true;v.pause();
      cx={parar:false,diag:[]};anda(0,'Iniciando…');
      try{
        try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen');}catch(e){}
        var r=await montar(file,usarEscudo,anda,cx);
        diagPre.textContent=(cx.diag||[]).join('\n');
        if(!r){say('Montagem cancelada.');}
        else{
          pronto=r;
          URL.revokeObjectURL(url);url=URL.createObjectURL(r);v.src=url;
          h.textContent='Resultado pronto — assista abaixo';
          btnMontar.hidden=true;acoesPronto.hidden=false;
          say('Pronto! Vídeo montado ('+(r.size/1e6).toFixed(1)+' MB). Toque em play para assistir ou baixe o MP4.');
          v.scrollIntoView({block:'center',behavior:'smooth'});
        }
      }catch(e){
        console.error('meu-video-teste',e);
        diagPre.textContent=((cx&&cx.diag)||[]).concat(['ERRO: '+String(e&&e.message||e)]).join('\n');
        diagBox.open=true;
        if(e instanceof Aviso)say(e.message);
        else say('Falha na montagem: '+String(e&&e.message||e).slice(0,220));
      }
      if(wl)wl.release().catch(function(){});
      pb.hidden=true;btnCan.hidden=true;travaUI(false);
    }

    raiz.replaceChildren(el('div',{'class':'igp-c'},[
      el('small',{},'LABORATÓRIO DE VÍDEO · REEL 9:16'),
      h,v,
      el('div',{'class':'igp-b'},[btnTroca]),
      el('span',{'class':'mvd-t'},'Vinheta'),
      opVinheta,
      pb,
      acoesPronto,
      el('div',{'class':'igp-b'},[btnMontar,btnCan]),
      btnSug?el('div',{'class':'igp-b'},[btnSug]):null,
      leg,
      m,
      diagBox
    ]));
    raiz.scrollIntoView({block:'start'});
  }

  inicio();
  caixa.replaceChildren(raiz);
}

window.MeuVideoTeste={mount:mount,montar:montar,_wav:falaWav};
})();
