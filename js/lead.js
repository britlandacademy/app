/* Placement test start screen: step 1 name + level stairs, step 2 where to send the level map.
   BLLead.init(section,{onSubmit(name,contact,fail),onBack}) · BLLead.refresh(uiLang,testLang) */
(function(){
var TX={ /* [en, pt, es] */
 title:['How far does your {0} go?','Até onde vai o seu {0}?','¿Hasta dónde llega tu {0}?'],
 lead:['Find out your level now.','Descubra o seu nível agora.','Descubre tu nivel ahora.'],
 nameL:['What should I call you?','Como posso te chamar?','¿Cómo te llamo?'],
 namePh:['Your first name','Seu primeiro nome','Tu nombre'],
 cont:['Continue','Continuar','Continuar'],
 free:['About 10 minutes, free','Cerca de 10 minutos, grátis','Unos 10 minutos, gratis'],
 hi:['Nice to meet you, {0}!','Prazer, {0}!','¡Encantado, {0}!'],
 where:['Where should I send your level map?','Onde te mando o mapa do seu nível?','¿Dónde te envío el mapa de tu nivel?'],
 mail:['E-mail','E-mail','Correo'],
 waL:['Your WhatsApp','Seu WhatsApp','Tu WhatsApp'],
 waPh:['Area code and number','DDD e número','Prefijo y número'],
 other:['Other','Outro','Otro'],
 cc:['Country code','Código do país','Código del país'],
 mailL:['Your e-mail','Seu e-mail','Tu correo'],
 mailPh:['name@gmail.com','nome@gmail.com','nombre@gmail.com'],
 igL:['Your Instagram','Seu Instagram','Tu Instagram'],
 xL:['Your X','Seu X','Tu X'],
 userPh:['@username','@usuario','@usuario'],
 bkL:['Backup e-mail (optional)','E-mail reserva (opcional)','Correo de respaldo (opcional)'],
 start:['Start the test','Começar o teste','Empezar la prueba'],
 priv:['Only teacher Paulo sees it. No spam.','Só o professor Paulo vê. Sem spam.','Solo lo ve el profesor Paulo. Sin spam.'],
 pol:['Privacy Policy','Política de Privacidade','Política de Privacidad'],
 tip:['Use headphones: some questions have audio.','Use fones: há perguntas com áudio.','Usa auriculares: hay preguntas con audio.'],
 back:['Back','Voltar','Volver'],
 lang:['Change language','Trocar idioma','Cambiar idioma'],
 eName:['Type your name.','Digite seu nome.','Escribe tu nombre.'],
 eWa:['Check the number, including the area code.','Confira o número, com o DDD.','Revisa el número, con el prefijo.'],
 eMail:['Check the e-mail address.','Confira o e-mail.','Revisa el correo.'],
 eUser:['Check the username.','Confira o nome de usuário.','Revisa el nombre de usuario.'],
 sug:['Did you mean {0}?','Você quis dizer {0}?','¿Quisiste decir {0}?']
};
var CC=['55','351','353','44','1','34','39','33','49','41','31','32','352','43','45','46','47','48','61','64','81','971','52','54','56','57','51','58','591','593','595','598','244','258','238'];
var TZ={'Europe/Lisbon':'351','Europe/Dublin':'353','Europe/London':'44','Europe/Madrid':'34','Europe/Rome':'39','Europe/Paris':'33','Europe/Berlin':'49','Europe/Zurich':'41','Europe/Amsterdam':'31','Europe/Brussels':'32','Asia/Tokyo':'81','Asia/Dubai':'971','America/New_York':'1','America/Chicago':'1','America/Los_Angeles':'1','America/Toronto':'1','America/Mexico_City':'52','America/Bogota':'57','America/Lima':'51','America/Santiago':'56','America/Montevideo':'598','America/Asuncion':'595'};
var IC={wa:'<path d="M3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 8 19.2z"/><path d="M9 8.5c0 4 2.5 6.5 6.5 6.5l1-1.8-2.3-1.1-.9 1c-1.3-.5-2.4-1.6-2.9-2.9l1-.9L10.3 7z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6.2L20.5 7"/>',
 ig:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
 x:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 5 0v-1a9 9 0 1 0-4 7.5"/>',
 go:'<path d="M5 12h14M13 6l6 6-6 6"/>',back:'<path d="M15 5l-7 7 7 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 phones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'};
var TYPO={'gmial.com':'gmail.com','gmai.com':'gmail.com','gamil.com':'gmail.com','gmal.com':'gmail.com','gmail.co':'gmail.com','gmail.con':'gmail.com','gnail.com':'gmail.com','hotmial.com':'hotmail.com','hotmai.com':'hotmail.com','hotmail.co':'hotmail.com','hotmail.con':'hotmail.com','outlok.com':'outlook.com','outloo.com':'outlook.com','outlook.con':'outlook.com','yahooo.com':'yahoo.com','yaho.com':'yahoo.com','yahoo.con':'yahoo.com','iclud.com':'icloud.com','icloud.con':'icloud.com'};
var root,opt,L=0,LANG='en',TEST='en',ch='wa',E={},accepted='';
function t(k){return TX[k][L];}
function icon(k){return '<svg class="ld-i" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';}
function weak(){var n=navigator;return !!((n.deviceMemory&&n.deviceMemory<=3)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4));}
function q(s){return root.querySelector(s);}
function defCC(){try{return TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||'55';}catch(e){return '55';}}
function build(){
  var lv=['A1','A2','B1','B2','C1','C2'],st='',nm='';
  lv.forEach(function(n,i){st+='<i class="ld-step" style="--i:'+i+';left:'+(i*16.666)+'%;height:'+(40+i*24)+'px"></i>';nm+='<span class="ld-n ld-n'+(i+1)+'" style="--i:'+i+';left:'+(i*16.666)+'%">'+n+'</span>';});
  var tiles=[['wa','WhatsApp'],['mail',''],['ig','Instagram'],['x','X']].map(function(c){return '<button type="button" class="ld-tile" role="radio" data-ch="'+c[0]+'">'+icon(c[0])+'<span>'+c[1]+'</span></button>';}).join('');
  root.innerHTML='<div class="ld" data-noi18n="1">'+
  '<div class="ld-prog"><span class="on"></span><span class="ld-p2"></span><em></em></div>'+
  '<form class="ld-s1" novalidate><h2 class="ld-t"></h2><p class="ld-lead" data-k="lead"></p>'+
   '<div class="ld-stairs" aria-hidden="true">'+st+nm+'<span class="ld-q">?</span></div>'+
   '<label class="ld-l" for="f-name" data-k="nameL"></label><input class="fld" id="f-name" type="text" autocomplete="given-name" maxlength="100">'+
   '<p class="err" id="e-name" aria-live="polite"></p>'+
   '<button type="submit" class="btn primary"><span data-k="cont"></span>'+icon('go')+'</button>'+
   '<p class="ld-foot">'+icon('clock')+'<span data-k="free"></span></p>'+
   '<button type="button" class="ld-link" id="t-back">'+icon('back')+'<span data-k="lang"></span></button></form>'+
  '<form class="ld-s2" novalidate hidden><h2 class="ld-t"></h2><p class="ld-lead" data-k="where"></p>'+
   '<div class="ld-tiles" role="radiogroup">'+tiles+'</div>'+
   '<label class="ld-l" for="ld-val"></label><div class="ld-row"><select class="fld" id="ld-cc">'+CC.map(function(c){return '<option value="'+c+'">+'+c+'</option>';}).join('')+'<option value=""></option></select><input class="fld" id="ld-val" maxlength="100" autocapitalize="off" spellcheck="false"></div>'+
   '<div class="ld-bk" hidden><label class="ld-l" for="ld-bkv" data-k="bkL"></label><input class="fld" id="ld-bkv" type="email" autocomplete="email" maxlength="100"></div>'+
   '<p class="err" id="e-start" aria-live="polite"></p><button type="button" class="ld-sug" hidden></button>'+
   '<button type="submit" class="btn primary"><span data-k="start"></span>'+icon('go')+'</button>'+
   '<p class="ld-foot">'+icon('lock')+'<span><span data-k="priv"></span> <a class="ld-pol" data-k="pol" target="_blank" rel="noopener" style="display:inline-block;padding:6px 0;color:inherit;font-weight:700;text-decoration:underline"></a></span></p>'+
   '<p class="ld-foot">'+icon('phones')+'<span data-k="tip"></span></p>'+
   '<button type="button" class="ld-link ld-back">'+icon('back')+'<span data-k="back"></span></button></form></div>';
  q('#ld-cc').value=defCC();
  var name=q('#f-name'),stairs=q('.ld-stairs');
  name.addEventListener('focus',function(){stairs.classList.add('ld-paused');});
  name.addEventListener('blur',function(){stairs.classList.remove('ld-paused');});
  q('.ld-s1').addEventListener('submit',function(ev){
    ev.preventDefault();var n=name.value.trim().replace(/\s+/g,' ');
    if(!n){q('#e-name').textContent=t('eName');return;}
    q('#e-name').textContent='';step(2);
  });
  q('.ld-back').addEventListener('click',function(){step(1);});
  q('#t-back').addEventListener('click',function(){opt.onBack&&opt.onBack();});
  Array.prototype.forEach.call(root.querySelectorAll('.ld-tile'),function(b){b.addEventListener('click',function(){pick(b.getAttribute('data-ch'));});});
  q('.ld-sug').addEventListener('click',function(){var f=E.field;if(f){f.value=E.fix;}clearErr();});
  q('.ld-s2').addEventListener('input',clearErr);
  q('.ld-s2').addEventListener('submit',function(ev){
    ev.preventDefault();var c=read();if(!c)return;
    var btn=q('.ld-s2 button[type=submit]');if(btn.disabled)return;btn.disabled=true;clearErr();
    opt.onSubmit(name.value.trim().replace(/\s+/g,' '),c,function(msg){btn.disabled=false;q('#e-start').textContent=msg||'';});
  });
}
function clearErr(){q('#e-start').textContent='';q('.ld-sug').hidden=true;}
function err(k){q('#e-start').textContent=t(k);return null;}
function checkMail(field){
  var v=field.value.trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v))return err('eMail');
  var d=v.split('@')[1];
  if(TYPO[d]&&accepted!==v){ /* ask once; sending again keeps what was typed */
    accepted=v;E={field:field,fix:v.split('@')[0]+'@'+TYPO[d]};
    var s=q('.ld-sug');s.textContent=t('sug').replace('{0}',E.fix);s.hidden=false;return null;
  }
  return v;
}
/* returns the text saved in placement.contact, or null when something is wrong */
function read(){
  var f=q('#ld-val'),v=f.value.trim();
  if(ch==='wa'){
    var cc=q('#ld-cc').value,plus=v.charAt(0)==='+',d=v.replace(/\D/g,'');
    if(/[a-z@]/i.test(v))return err('eWa');
    if(plus||!cc){return d.length>=9&&d.length<=15?'+'+d:err('eWa');}
    d=d.replace(/^0+/,'');
    if(cc==='55'?!(d.length===10||d.length===11):!(d.length>=6&&d.length<=13))return err('eWa');
    return '+'+cc+' '+d;
  }
  if(ch==='mail')return checkMail(f);
  var u=v.replace(/^https?:\/\/(www\.)?(instagram|x|twitter)\.com\//i,'').replace(/^@/,'').replace(/[\/?].*$/,'');
  if(!(ch==='ig'?/^[A-Za-z0-9._]{2,30}$/:/^[A-Za-z0-9_]{1,15}$/).test(u))return err('eUser');
  var out=(ch==='ig'?'Instagram @':'X @')+u,bk=q('#ld-bkv');
  if(bk.value.trim()){var m=checkMail(bk);if(!m)return null;out+=' · '+m;}
  return out;
}
function pick(c){
  if(ch!==c){q('#ld-val').value='';}
  ch=c;accepted='';clearErr();paint();
}
function step(n){
  q('.ld-s1').hidden=n!==1;q('.ld-s2').hidden=n!==2;
  q('.ld-p2').className='ld-p2'+(n===2?' on':'');if(n===2&&window.BLPassos)BLPassos(3);
  paint();window.scrollTo(0,0);
}
function paint(){
  var two=!q('.ld-s2').hidden;
  Array.prototype.forEach.call(root.querySelectorAll('[data-k]'),function(e){e.textContent=t(e.getAttribute('data-k'));});
  q('.ld-pol').href=(window.BL_BASE||(/\/espanol\//.test(location.pathname)?'../':''))+['privacy.html','privacidade.html','espanol/privacidad.html'][L];
  q('.ld-prog em').textContent=(two?2:1)+(L===0?' of 2':' de 2');
  var ln={en:['English','inglês','inglés'],es:['Spanish','espanhol','español'],pt:['Portuguese','português','portugués']}[TEST][L];
  title(q('.ld-s1 .ld-t'),t('title'),ln);
  title(q('.ld-s2 .ld-t'),t('hi'),q('#f-name').value.trim().split(/\s+/)[0]||'');
  q('#f-name').placeholder=t('namePh');
  Array.prototype.forEach.call(root.querySelectorAll('.ld-tile'),function(b){var on=b.getAttribute('data-ch')===ch;b.setAttribute('aria-checked',on?'true':'false');if(b.getAttribute('data-ch')==='mail')b.querySelector('span').textContent=t('mail');});
  var f=q('#ld-val'),cc=q('#ld-cc');
  cc.hidden=ch!=='wa';cc.setAttribute('aria-label',t('cc'));cc.options[cc.options.length-1].textContent=t('other');
  q('label[for=ld-val]').textContent=t({wa:'waL',mail:'mailL',ig:'igL',x:'xL'}[ch]);
  f.type=ch==='wa'?'tel':ch==='mail'?'email':'text';
  f.autocomplete=ch==='wa'?'tel-national':ch==='mail'?'email':'off';
  f.placeholder=t({wa:'waPh',mail:'mailPh',ig:'userPh',x:'userPh'}[ch]);
  q('.ld-bk').hidden=!(ch==='ig'||ch==='x');
}
function title(h,tpl,word){var p=tpl.split('{0}'),em=document.createElement('em');em.textContent=word;h.textContent='';h.append(p[0],em,p[1]||'');}
window.BLLead={
  init:function(section,o){root=section;opt=o||{};build();},
  refresh:function(ui,test){
    if(!root)return;LANG=ui;L=ui==='pt'?1:ui==='es'?2:0;TEST=test||TEST;
    q('#t-back').hidden=!opt.onBack;paint();
  },
  /* back to step 1 and replay the stairs */
  open:function(){
    if(!root)return;step(1);var s=q('.ld-stairs');s.classList.remove('ld-go','ld-still','ld-paused');void s.offsetWidth;
    s.classList.add(weak()?'ld-still':'ld-go');
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){s.classList.remove('ld-go');s.classList.add('ld-still');}
  }
};
})();
