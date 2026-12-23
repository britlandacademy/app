/* Britland Academy: player of the recorded sound effects (js/sfx/*.mp3). Each screen keeps its own mute switch and asks here only when sound is on.
   BLSfx.play(name,{v:volume,at:seconds from now,rate:pitch,dur:cut after n seconds})  BLSfx.load([names])
   BLSfx.seq([names],{v,at},cb): one after the other; missing files are skipped; cb runs at the end.  BLSfx.stop(seconds): fades out everything */
(function(W){
'use strict';
var Q=W.BLSfx&&W.BLSfx.q;if(W.BLSfx&&!Q)return;
var B=(function(){try{return document.currentScript.src.replace(/[^\/]*$/,'')+'sfx/';}catch(e){return (W.BL_BASE||'')+'js/sfx/';}})();
var V=W.BL_VERSION?'?v='+W.BL_VERSION:'',ac=null,buf={},live=[];
function ctx(){try{ac=ac||new (W.AudioContext||W.webkitAudioContext)();if(ac.state!=='running'){var p=ac.resume();if(p&&p.catch)p.catch(function(){});}}catch(e){}return ac;}
function get(n){
  if(buf[n])return buf[n];
  var c=ctx();if(!c||!W.fetch)return Promise.reject(new Error('no audio'));
  buf[n]=fetch(B+n+'.mp3'+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer();})
    .then(function(a){return new Promise(function(ok,no){var p=c.decodeAudioData(a,ok,no);if(p&&p.then)p.then(ok,no);});});
  buf[n].catch(function(){delete buf[n];});
  return buf[n];
}
/* late: how much of the start may be skipped when the file or the audio engine was not ready in time */
function start(b,o,due){
  var c=ac,late=(performance.now()-due)/1000,r=o.rate||1,off=Math.max(0,late);
  if(off>.35&&(b.duration<2||off>b.duration*.6))return;
  var s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+Math.max(0,-late),v=o.v==null?.5:o.v,len=(b.duration-off)/r;
  if(o.dur&&o.dur<len)len=o.dur;
  s.buffer=b;s.playbackRate.value=r;s.connect(g);g.connect(c.destination);
  g.gain.setValueAtTime(off>.02?0.0001:v,t);if(off>.02)g.gain.linearRampToValueAtTime(v,t+.04);
  if(o.dur){g.gain.setValueAtTime(v,t+Math.max(.05,len-.35));g.gain.linearRampToValueAtTime(.0001,t+len);}
  s.start(t,off);s.stop(t+len+.02);
  var it={s:s,g:g};live.push(it);s.onended=function(){var i=live.indexOf(it);if(i>=0)live.splice(i,1);};
}
var gen=0;
function play(n,o){
  o=o||{};var my=gen,due=performance.now()+(o.at||0)*1000;
  get(n).then(function(b){
    if(my!==gen||!ac)return;
    if(ac.state==='running'){start(b,o,due);return;}
    var p=ac.resume();if(p&&p.then)p.then(function(){if(my===gen&&ac.state==='running')start(b,o,due);}).catch(function(){});
  }).catch(function(){});
}
function seq(list,o,cb){
  o=o||{};var my=gen,t0=performance.now()+(o.at||0)*1000;
  Promise.all(list.map(function(n){return get(n).catch(function(){return null;});})).then(function(bs){
    if(my!==gen)return;
    var t=Math.max(0,(t0-performance.now())/1000);
    list.forEach(function(n,i){if(bs[i]){play(n,{v:o.v,at:t});t+=bs[i].duration+(o.gap||0);}});
    if(cb)setTimeout(cb,t*1000);
  });
}
/* does the recording exist? */
function has(n,cb){get(n).then(function(){cb(true);},function(){cb(false);});}
/* stand-in while a recording is missing: the voice of the student's own device. cb always runs (some browsers never report the end), except after stop() */
var FEM=/female|sonia|libby|hazel|kate|serena|martha|stephanie|samantha|aria|jenny|zira|ava|allison|moira|emily/i;
function say(txt,lang,o,cb){
  o=o||{};var S=W.speechSynthesis,my=gen,done=false;
  function end(){if(done)return;done=true;clearTimeout(t);if(my===gen&&cb)cb();}
  var t=setTimeout(end,(o.at||0)*1000+5000);
  if(!S||!W.SpeechSynthesisUtterance){end();return;}
  setTimeout(function(){if(my!==gen||done)return;try{
    var u=new W.SpeechSynthesisUtterance(txt),vs=(S.getVoices()||[]).filter(function(v){return String(v.lang).replace('_','-').toLowerCase().indexOf(lang.toLowerCase())===0;});
    u.lang=lang;if(vs.length)u.voice=vs.filter(function(v){return FEM.test(v.name);})[0]||vs[0];
    u.volume=o.v==null?.8:o.v;u.rate=.95;u.onend=u.onerror=end;S.cancel();S.speak(u);say.u=u;}catch(e){end();}},(o.at||0)*1000);
}
try{if(W.speechSynthesis)W.speechSynthesis.getVoices();}catch(e){}
function stop(f){gen++;try{if(say.u){say.u=null;W.speechSynthesis.cancel();}}catch(e){}f=f||.3;live.splice(0).forEach(function(x){try{var t=ac.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setValueAtTime(x.g.gain.value,t);x.g.gain.linearRampToValueAtTime(.0001,t+f);x.s.stop(t+f+.02);}catch(e){}});}
W.BLSfx={play:play,seq:seq,has:has,say:say,stop:stop,load:function(l){l.forEach(function(n){try{get(n).catch(function(){});}catch(e){}});}};
/* calls made while this file was still loading (see js/pwa.js) */
if(Q)Q.forEach(function(c){var a=c[1],i=c[0]==='play'||c[0]==='seq'?1:-1;if(i===1){var o={},k;for(k in a[1]||{})o[k]=a[1][k];o.at=(o.at||0)-(performance.now()-c[2])/1000;a=[a[0],o,a[2]];}W.BLSfx[c[0]].apply(null,a);});
})(window);
