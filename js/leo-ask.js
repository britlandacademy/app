/* Britland Academy: one question from Leo when the student opens the app (English app, home page, normal or Game Mode).
   Only about what is missing in the record, once a week (profiles.leo_meet.last); a question that was closed goes to the end of the queue (leo_meet.ask).
   Leo's sentence is always in Portuguese; fields and buttons follow the chosen language. Loaded by gate.js (profilePrompts).
   The face check of the photo runs on the device (js/vendor/face-api.js, MIT). */
(function(){
'use strict';
var W=window,D=document,R=D.documentElement,B=W.BL_BASE||'',V='?v='+(W.BL_VERSION||'1'),WEEK=6.5*864e5;
function lg(){var l=(W.I18N&&W.I18N.lang)||'';if(!l)try{l=localStorage.getItem('callan-lang-ui');}catch(e){}return l==='pt'?1:l==='es'?2:0;}
function t(a){return a[lg()];}
function el(g,c,x){var e=D.createElement(g);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function svg(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';}
var IC={x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),loc:svg('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"/>'),
 cam:svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),gal:svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3.5-4 4.5 5"/>')};
var CSS='.lq{--bg:#14264d;--cd:#0f1c38;--ink:#f3f4f6;--mu:#bcc6da;position:fixed;inset:0;z-index:99960;background:rgba(8,16,36,.72);display:flex;overflow:auto;padding:20px;font-family:FreeSet,Arial,sans-serif;animation:lq-f .2s ease-out}:root[data-theme="light"] .lq{--bg:#FBF6EA;--cd:#fff;--ink:#14223B;--mu:#4b5b7c}'
+'.lq *{box-sizing:border-box}.lq-b{position:relative;width:100%;max-width:350px;margin:auto;top:36px;background:var(--bg);color:var(--ink);border:1.5px solid #C59B38;border-radius:24px;padding:24px 20px 20px;text-align:center;box-shadow:0 18px 44px rgba(0,0,0,.45);animation:lq-in .3s ease-out}.lq-b>.le{display:block;height:132px;width:auto;margin:-98px auto 8px}'
+'.lq h2{font:700 1.5rem/1.22 BLSerif,Georgia,serif!important;color:var(--ink)!important;margin:0 0 16px!important;text-align:center}.lq svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}'
+'.lq .x{position:absolute;right:6px;top:6px;width:44px;height:44px;padding:12px!important;border:0!important;background:transparent!important;color:var(--mu)!important;cursor:pointer}'
+'.lq .i{width:100%;min-height:50px;margin:0;border:1.5px solid #C59B38!important;border-radius:99px!important;background:var(--cd)!important;color:var(--ink)!important;padding:0 18px!important;font:400 17px FreeSet,Arial,sans-serif}'
+'.lq .b{width:100%;min-height:50px;margin:10px 0 0;padding:8px 16px!important;border:1.5px solid #C59B38!important;border-radius:99px!important;background:#C59B38!important;color:#fff!important;font:700 1.05rem/1.2 FreeSet,Arial,sans-serif!important;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer}.lq .b.o{background:transparent!important;color:var(--ink)!important}.lq button:disabled{opacity:.5;cursor:default}'
+'.lq .h{display:flex;gap:5px;margin:0 0 9px}.lq .h button{flex:1;min-width:0;min-height:44px;margin:0;padding:0!important;border-radius:99px!important;border:1.5px solid #C59B38!important;background:var(--cd)!important;color:var(--ink)!important;font:700 .98rem FreeSet,Arial,sans-serif!important;cursor:pointer}.lq .h button[aria-pressed=true]{background:#C59B38!important;color:#fff!important}'
+'.lq .er{margin:10px 0 0;font-size:.95rem;line-height:1.35;font-weight:700;color:#ffb4a8}:root[data-theme="light"] .lq .er{color:#9c2a22}.lq .er:empty{display:none}.lq small{display:block;margin:8px 0 0;font-size:.75rem;color:var(--mu)}.lq .v{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid #C59B38;display:block;margin:0 auto}'
+'.lq-b:focus{outline:none!important}.lq select{border-color:#C59B38!important;background:var(--cd)!important;color:var(--ink)!important}.lq .lq-b :focus-visible{outline:3px solid #6f9be8!important;outline-offset:2px}.lq-on .pc-ov{z-index:99980!important}@keyframes lq-f{from{opacity:0}}@keyframes lq-in{from{opacity:0;transform:translateY(22px)}}@media(prefers-reduced-motion:reduce){.lq,.lq-b{animation:none}}.fx-off .lq,.fx-off .lq-b,.gx-lite .lq,.gx-lite .lq-b{animation:none}';
var COLS='birthdate,city,ref_city,pref_times,makeup_peer,instagram,avatar,leo_meet,is_admin,status',ORDER=['nascimento','cidade','horas','colega','foto','insta'];
function missing(p){var lm=p.leo_meet||{},no={nascimento:!p.birthdate,cidade:!p.city&&!p.ref_city,horas:!p.pref_times,colega:p.makeup_peer==null,foto:String(p.avatar||'').indexOf('photo:')!==0,insta:!p.instagram&&!lm.nosocial};
 return ORDER.filter(function(k){return no[k];});}
/* the question of the week: after the one that was closed last time, in the same order */
function pick(p){var m=missing(p),a=(p.leo_meet||{}).ask,i=m.indexOf(a);return m.length?m[i<0?0:(i+1)%m.length]:null;}
function due(p,now){var l=(p.leo_meet||{}).last;return !l||now-new Date(l)>=WEEK;}

/* ---------- face check, on the device ---------- */
var net=0;
function js(u){return new Promise(function(y,n){var e=D.createElement('script');e.src=u;e.onload=y;e.onerror=n;D.head.appendChild(e);});}
function load(){return net||(net=js(B+'js/vendor/face-api.js'+V).then(function(){return js(B+'js/vendor/face-model.js'+V);}).then(function(){return faceapi.tf.ready();}).then(function(){
 var b=Uint8Array.from(atob(FACE_MODEL.b),function(c){return c.charCodeAt(0);});faceapi.nets.tinyFaceDetector.loadFromWeightMap(faceapi.tf.io.decodeWeights(b.buffer,FACE_MODEL.w));}).catch(function(e){net=0;throw e;}));}
function faces(url){return load().then(function(){var im=new Image();im.src=url;return im.decode().then(function(){
 function pass(pad){var k=640/pad/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,c=D.createElement('canvas');c.width=w*pad;c.height=h*pad;var x=c.getContext('2d');x.fillStyle='#888';x.fillRect(0,0,c.width,c.height);x.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);
  return faceapi.detectAllFaces(c,new faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.5})).then(function(d){return d.map(function(q){return q.box.height/h;}).sort(function(a,b){return b-a;});});}
 return pass(1).then(function(d){return d.length?d:pass(1.6);});});});}

var DY=[['Mon','Seg','Lun'],['Tue','Ter','Mar'],['Wed','Qua','Mié'],['Thu','Qui','Jue'],['Fri','Sex','Vie'],['Sat','Sáb','Sáb']],PR=[['Morning','Manhã','Mañana'],['Afternoon','Tarde','Tarde'],['Evening','Noite','Noche']];
var SAVE=['Save','Salvar','Guardar'];
/* o: {sb, uid, q, saved(k,value)} */
function open(o){
 if(!D.getElementById('lq-css')){var s=el('style');s.id='lq-css';s.textContent=CSS;D.head.appendChild(s);}
 var sb=o.sb,prev=D.activeElement,tries=0,ov=el('div','lq'),bx=el('div','lq-b'),im=el('img','le'),h=el('h2'),c=el('div'),er=el('p','er'),x=el('button','x');
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','lq-t');ov.setAttribute('data-noi18n','1');h.id='lq-t';im.alt='';er.setAttribute('aria-live','polite');x.type='button';x.innerHTML=IC.x;x.setAttribute('aria-label',t(['Close','Fechar','Cerrar']));
 bx.append(im,x,h,c,er);ov.append(bx);D.body.appendChild(ov);R.classList.add('lq-on');var of=D.body.style.overflow;D.body.style.overflow='hidden';
 rpc({seen:1,ask:o.q}).catch(function(){});
 function rpc(p){return sb.rpc('set_my_intro',{p:p}).then(ok);}
 function ok(r){if(r&&r.error)throw r.error;}
 function close(){D.removeEventListener('keydown',key,true);R.classList.remove('lq-on');D.body.style.overflow=of;ov.remove();try{prev&&prev.focus();}catch(e){}}
 function key(e){if(D.querySelector('.pc-ov'))return;if(e.key==='Escape'){e.stopPropagation();close();return;}
  if(e.key!=='Tab')return;var f=[].filter.call(ov.querySelectorAll('button,input,select'),function(q){return !q.disabled&&q.offsetParent;});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus();}}
 D.addEventListener('keydown',key,true);x.onclick=close;
 function ask(txt,leo){h.textContent=txt;im.src=B+'img/leo/'+leo+'.webp';c.innerHTML='';er.textContent='';}
 function btn(label,f,cls,ic){var b=el('button','b'+(cls||''));b.type='button';b.innerHTML=(ic||'')+'<span></span>';b.lastChild.textContent=label;b.onclick=f;c.appendChild(b);return b;}
 function inp(ph,ac){var i=el('input','i');i.type='text';i.placeholder=ph;i.maxLength=80;i.autocomplete=ac||'off';i.setAttribute('aria-labelledby','lq-t');i.addEventListener('keydown',function(e){if(e.key==='Enter')c.querySelector('.go').click();});c.appendChild(i);return i;}
 function wait(on){[].forEach.call(c.querySelectorAll('button,input,select'),function(b){b.disabled=on;});}
 function save(p,val){wait(true);er.textContent='';p.then(function(){close();if(o.saved)o.saved(o.q,val);},function(){wait(false);er.textContent='Não consegui salvar. Confira a sua conexão e tente de novo.';});}
 var Q={
 nascimento:function(){ask('Qual é a sua data de nascimento?','c-wave');var p=Gate.bdPick('');c.appendChild(p.row);p.row.addEventListener('change',function(){er.textContent='';});btn(t(SAVE),function(){var v=p.get();if(!v){er.textContent=p.why();p.focus();return;}save(sb.rpc('set_my_birthdate',{p_date:v}).then(ok),v);},' go');},
 cidade:function(){ask('Em que cidade você mora?','c-front');var found=null,i=inp(t(['City and country','Cidade e país','Ciudad y país']),'address-level2');i.addEventListener('input',function(){found=null;er.textContent='';});
  btn(t(['Use my current location','Usar minha localização atual','Usar mi ubicación actual']),function(){er.textContent='';if(!navigator.geolocation){er.textContent='Este aparelho não informa a localização. Escreva a sua cidade.';return;}wait(true);
   navigator.geolocation.getCurrentPosition(function(g){Gate.cityFind({lat:g.coords.latitude,lon:g.coords.longitude}).then(function(r){if(!r)throw 0;return Gate.cityFind({t:r.place}).then(function(q){return q||r;});}).then(function(q){wait(false);found=q;i.value=q.place;},function(){wait(false);er.textContent='Não encontrei a sua cidade. Escreva o nome dela.';});},
    function(){wait(false);er.textContent='Não consegui ver a sua localização. Escreva o nome da sua cidade.';},{maximumAge:36e5,timeout:12000});},' o',IC.loc);
  btn(t(SAVE),function(){var v=i.value.trim();er.textContent='';if(v.length<2){er.textContent='Escreva a sua cidade.';i.focus();return;}
   if(found)return put(found);wait(true);Gate.cityFind({t:v}).then(function(q){wait(false);if(!q){er.textContent='Não encontrei essa cidade. Confira o nome e escreva também o país.';return;}
    if(Gate.plain(q.name)!==Gate.plain(v.split(',')[0])||v.indexOf(',')<0){found=q;i.value=q.place;er.textContent='É esta a sua cidade? Confira e toque em '+t(SAVE)+'.';return;}put(q);},function(){wait(false);er.textContent='Não consegui procurar agora. Tente de novo.';});},' go');
  c.appendChild(el('small','','© OpenStreetMap'));
  function put(q){save(sb.rpc('set_my_city',{p_name:q.name,p_place:q.place,p_lat:q.lat,p_lon:q.lon,p_cc:q.cc}).then(ok),q);}},
 horas:function(){ask('Quando é melhor para você repor uma aula?','c-think');var s=[[],[]];[DY,PR].forEach(function(L,k){var g=el('div','h');g.setAttribute('role','group');L.forEach(function(a,n){var b=el('button','',t(a));b.type='button';b.setAttribute('aria-pressed','false');b.onclick=function(){var z=s[k].indexOf(n);if(z<0)s[k].push(n);else s[k].splice(z,1);b.setAttribute('aria-pressed',String(z<0));er.textContent='';};g.appendChild(b);});c.appendChild(g);});
  btn(t(SAVE),function(){if(!s[0].length||!s[1].length){er.textContent='Escolha pelo menos um dia e um período.';return;}function j(L,a){return a.sort().map(function(n){return L[n][1];}).join(', ');}var v=j(DY,s[0])+' · '+j(PR,s[1]).toLowerCase();save(rpc({times:v}),v);},' go');},
 colega:function(){ask('Topa repor aula junto com um colega?','c-thumb');btn(t(['Sure','Topo','Sí']),function(){save(rpc({peer:true}),true);});btn(t(['I prefer no classmate','Prefiro sem colega','Prefiero sin compañero']),function(){save(rpc({peer:false}),false);},' o');},
 insta:function(){ask('Qual é o seu Instagram?','c-wave2');var i=inp('@');btn(t(SAVE),function(){var v=i.value.trim();if(v.replace('@','').length<2){er.textContent='Escreva o seu @.';i.focus();return;}save(rpc({instagram:v}),v);},' go');btn(t(['I don’t use it','Não uso','No uso']),function(){save(rpc({nosocial:1}),null);},' o');},
 foto:function(msg,leo){load().catch(function(){});ask('Coloca uma foto do seu rosto na ficha e no ranking?',leo||'c-wow');er.textContent=msg||'';
  var f=[1,0].map(function(cam){var i=el('input');i.type='file';i.accept='image/*';i.hidden=true;if(cam)i.setAttribute('capture','user');i.onchange=function(){if(i.files[0])crop(i.files[0]);};c.appendChild(i);return i;});
  btn(t(['Take a photo','Tirar uma foto','Hacer una foto']),function(){f[0].click();},'',IC.cam);btn(t(['Choose from gallery','Escolher da galeria','Elegir de la galería']),function(){f[1].click();},' o',IC.gal);}};
 function crop(file){(W.Profile&&Profile.square?Promise.resolve():js(B+'js/profile.js'+V)).then(function(){return Profile.square(file);}).then(check,function(e){if(!e||e.message!=='cancel')Q.foto('Não consegui abrir essa foto. Escolha outra.','c-worry');});}
 function check(blob){var u=URL.createObjectURL(blob),bad=0;ask('Deixa eu ver quem está aí...','c-think');c.innerHTML='<img class="v" alt="" src="'+u+'">';
  faces(u).catch(function(){bad=1;return [];}).then(function(d){if(!ov.isConnected)return;if(bad||(d.length&&d[0]>=.16&&!(d[1]>d[0]*.55)))return send(blob,false);if(++tries>=3)return send(blob,true);
   Q.foto(!d.length?'Não achei o seu rosto. Tente de frente e com bastante luz.':d[0]<.16?'O seu rosto está longe. Chegue mais perto.':'Tem mais gente na foto. Nesta eu quero só você.','c-worry');});}
 function send(blob,doubt){var nm=(W.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2)).toLowerCase()+'.jpg';
  sb.storage.from('avatars').upload(o.uid+'/'+nm,blob,{contentType:'image/jpeg',upsert:false}).then(function(r){ok(r);return sb.rpc('set_my_prefs',{p_avatar:'photo:'+nm,p_theme:null,p_lang:null});}).then(function(r){ok(r);if(doubt)return rpc({check_photo:1}).catch(function(){});}).then(function(){close();if(o.saved)o.saved('foto','photo:'+nm);},function(){Q.foto('Não consegui salvar a foto. Confira a sua conexão e tente de novo.','c-worry');});}
 Q[o.q]();bx.tabIndex=-1;bx.focus({preventScroll:true});
}
/* anything else on the screen has priority; after half a minute the question waits for the next time the app is opened */
function busy(){return D.hidden||[].some.call(D.querySelectorAll('[role="dialog"],.g-hov,.bl-cel,#bl-duo,#bl-tour,.sk-ov,.dz-pop,#bl-fx,#bl-xfer,#bl-party,#bl-globe,.bl-pc,#bl-bd'),function(e){if(!e.getClientRects().length)return false;var s=getComputedStyle(e);return s.visibility!=='hidden'&&s.opacity!=='0';});}
/* o: {sb, uid, force, saved} */
function start(o){return o.sb.from('profiles').select(COLS).eq('id',o.uid).maybeSingle().then(function(r){var p=r&&!r.error&&r.data,n=0;if(!p||p.is_admin||p.status!=='approved'||!(o.force||due(p,Date.now())))return;o.q=pick(p);if(!o.q)return;
 (function go(){if(busy()){if(++n<50)setTimeout(go,600);return;}try{var d=new Date();localStorage.setItem('bl-leo-nudge-'+o.uid,d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2));}catch(e){}open(o);})();},function(){});}
W.LeoAsk={start:start,open:open,missing:missing,pick:pick,due:due};
})();
