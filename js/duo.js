/* Game Mode visual layer: loads js/gamefx.css + js/gamefx.js (cosmetic only) */
(function(){try{var D=document,s=D.currentScript,u=s&&s.src;if(!u||D.getElementById('bl-gamefx-css'))return;var b=u.replace(/[^\/?#]*([?#].*)?$/,''),q=(u.match(/\?[^#]*/)||[''])[0];var l=D.createElement('link');l.id='bl-gamefx-css';l.rel='stylesheet';l.href=b+'gamefx.css'+q;D.head.appendChild(l);var j=D.createElement('script');j.id='bl-gamefx-js';j.async=true;j.src=b+'gamefx.js'+q;D.head.appendChild(j);}catch(e){}})();
/* "One question at a time" practice mode (Duolingo style).
   Duo.start({groups:[{title,pre:()=>[nodes],items:[{make:()=>({nodes,get,lock}),why}],save:(right,total)=>Promise}],onDone:fn})
   Duo.cta(onclick) -> a block with the button that starts it.
   Works on top of the page's own item builders, so every exercise type keeps its checking rules. */
(function(){
  var W=window,D=document;
  var S={
    cta:['Practise one question at a time','Praticar uma pergunta por vez','Practicar una pregunta a la vez'],
    ctaOn:['Activate Game Mode','Ativar o Modo Jogo','Activar el Modo Juego'],
    ctaOnHint:['Game Mode turns the exercises into a game, one question at a time. The page will reload.','O Modo Jogo transforma os exercícios em um jogo, uma pergunta por vez. A página será recarregada.','El Modo Juego convierte los ejercicios en un juego, una pregunta a la vez. La página se recargará.'],
    ctaHint:['Same questions, one screen each, with a progress bar and sounds.','As mesmas perguntas, uma por tela, com barra de progresso e sons.','Las mismas preguntas, una por pantalla, con barra de progreso y sonidos.'],
    check:['Check','Verificar','Comprobar'],
    cont:['Continue','Continuar','Continuar'],
    fin:['Finish','Concluir','Terminar'],
    ok:['Correct!','Correto!','¡Correcto!'],
    bad:['Not quite','Não foi dessa vez','Casi'],
    model:['Model answer','Resposta certa','Respuesta correcta'],
    why:['Why?','Por quê?','¿Por qué?'],
    q:['Question {a} of {b}','Pergunta {a} de {b}','Pregunta {a} de {b}'],
    done:['Well done!','Muito bem!','¡Muy bien!'],
    score:['You got {r} of {t} right','Você acertou {r} de {t}','Has acertado {r} de {t}'],
    qtitle:['Almost there!','Quase lá!','¡Casi lo logras!'],
    qprog:['{a} of {b} questions done','{a} de {b} perguntas feitas','{a} de {b} preguntas hechas'],
    qleft:['Questions left: {n}','Perguntas restantes: {n}','Preguntas restantes: {n}'],
    qkeep:['Keep going','Continuar','Continuar'],
    saved:['Your score was saved.','Sua pontuação foi salva.','Tu puntuación se guardó.'],
    nosave:['Your score could not be saved. Check your connection.','Não foi possível salvar. Verifique sua conexão.','No se pudo guardar. Revisa tu conexión.'],
    quit:['Leave this practice? Finished exercises are already saved.','Sair desta prática? Os exercícios concluídos já estão salvos.','¿Salir de esta práctica? Los ejercicios terminados ya están guardados.'],
    close:['Close','Fechar','Cerrar'],
    map:['Back to the map','Voltar ao mapa','Volver al mapa'],
    snd:['Sound on/off','Som ligado/desligado','Sonido activado/desactivado'],
    gdone:['Activity complete!','Atividade concluída!','¡Actividad completada!'],
    gnext:['Next activity','Próxima atividade','Siguiente actividad'],
    gscore:['{r} of {t} correct','{r} de {t} certas','{r} de {t} correctas'],
    over:['Game over','Fim de jogo','Fin del juego'],
    lostall:['You lost all your lions.','Você perdeu todos os leões.','Perdiste todos los leones.'],
    retry:['Try again','Tentar de novo','Intentar de nuevo'],
    back:['A lion is back!','Um leão voltou!','¡Un león volvió!'],
    fixQ:['Correct the sentence.','Corrija a frase.','Corrige la frase.'],
    fixTap:['1. Tap the wrong word in the sentence.','1. Toque na palavra errada na frase.','1. Toca la palabra incorrecta en la frase.'],
    fixPick:['2. Choose the word that replaces it:','2. Escolha a palavra que entra no lugar:','2. Elige la palabra que va en su lugar:'],
    fixA:['Choose the correct sentence.','Escolha a frase correta.','Elige la frase correcta.'],
    fixC:['Tap the words in order to build the correct sentence.','Toque nas palavras na ordem para montar a frase correta.','Toca las palabras en orden para formar la frase correcta.'],
    fixDel:['Remove the extra word','Remover a palavra sobrando','Quitar la palabra que sobra'],
    bankHint:['Tap the words below in order.','Toque nas palavras abaixo na ordem certa.','Toca las palabras de abajo en orden.'],
    chooseBest:['Choose the best answer.','Escolha a melhor resposta.','Elige la mejor respuesta.'],
    lives:['Lions left: {n}','Leões restantes: {n}','Leones restantes: {n}'],
    xp:['+{n} XP','+{n} XP','+{n} XP'],
    pill:['Combo ×{n}','Combo ×{n}','Combo ×{n}'],
    rvTitle:['Fix your mistakes','Revisão dos erros','Repaso de errores'],
    rvIntro:['Let\'s try the ones you missed again.','Vamos tentar de novo as que você errou.','Intentemos otra vez las que fallaste.'],
    rvPerfect:['Perfect review! +20 XP','Revisão perfeita! +20 XP','¡Repaso perfecto! +20 XP'],
    lvl:['Level {n}','Nível {n}','Nivel {n}'],
    lvlUp:['Level up!','Subiu de nível!','¡Subiste de nivel!'],
    xpGot:['{n} XP in this practice','{n} XP nesta prática','{n} XP en esta práctica'],
    combo:['{n} of 5 in a row for a new lion','{n} de 5 seguidas para ganhar um leão','{n} de 5 seguidas para ganar un león'],
    rulesT:['How Game Mode works','Regras do Modo Jogo','Cómo funciona el Modo Juego'],
    rulesBtn:['Game rules','Regras do jogo','Reglas del juego'],
    rulesItems:[
      ['3 lions per practice — 5 right answers in a row bring a lost lion back.','+10 XP per right answer (+5 XP combo bonus from 3 in a row; +20 XP for a perfect mistake review).','Stars: 60% = 2 stars, 90% = 3 stars.'],
      ['3 leões por prática — 5 acertos seguidos recuperam um leão perdido.','+10 XP por acerto (+5 XP de bônus de combo a partir de 3 seguidos; +20 XP por revisão de erros perfeita).','Estrelas: 60% = 2 estrelas, 90% = 3 estrelas.'],
      ['3 leones por práctica — 5 aciertos seguidos recuperan un león perdido.','+10 XP por acierto (+5 XP de bono de combo desde 3 seguidos; +20 XP por repaso de errores perfecto).','Estrellas: 60% = 2 estrellas, 90% = 3 estrellas.']
    ]
  };
  function ix(){var h=W.I18N&&W.I18N.hint;return h==='pt'?1:h==='es'?2:0;}
  /* Labels (buttons, titles, counters) follow the language chosen in the menu; warnings, corrections, instructions and encouragement stay on the forced/hint language. */
  var FORCED={ctaOnHint:1,ok:1,bad:1,model:1,done:1,qtitle:1,saved:1,nosave:1,quit:1,lostall:1,back:1,fixQ:1,fixTap:1,fixPick:1,fixA:1,fixC:1,bankHint:1,chooseBest:1,rvIntro:1,rvPerfect:1,combo:1,ctaHint:1};
  function uix(){var l=W.I18N&&W.I18N.lang;return l==='pt'?1:l==='es'?2:l==='en'?0:ix();}
  function T(k,v){var s=S[k][FORCED[k]?ix():uix()];if(v)for(var p in v)s=s.replace('{'+p+'}',v[p]);return s;}
  function TB(k,v){return T(k,v);}
  function svgIco(path,sz){var s=D.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('width',String(sz||20));s.setAttribute('height',String(sz||20));s.style.cssText='fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block';s.innerHTML=path;return s;}
  function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

  /* no page zoom in Game Mode (questions and metro map); Leo handles his own pinch */
  (function(){if(W.__blNoZoom)return;W.__blNoZoom=1;var d=document,st=d.createElement('style');
    st.textContent='html:has(#bl-metro),html:has(#bl-duo.game),html:has(#bl-metro) body,#bl-duo.game{touch-action:pan-x pan-y}';d.head.appendChild(st);
    function on(){return d.querySelector('#bl-metro,#bl-duo.game');}
    ['gesturestart','gesturechange'].forEach(function(n){d.addEventListener(n,function(e){if(on())e.preventDefault();},{passive:false});});
    d.addEventListener('wheel',function(e){if(e.ctrlKey&&on())e.preventDefault();},{passive:false});})();

  /* ---- Leo, the lion mascot (Game Mode only; appears now and then with an encouragement; overlay only, never changes the exercise layout).
     Built in layers (head, body, scarf, arms, tail) moved with transform/opacity only; weak phones, reduced motion and fx-off get static poses. ---- */
  var LEO=(function(){
    var cs=D.currentScript,base='img/leo/';try{if(cs&&cs.src)base=cs.src.replace(/js\/duo\.js.*$/,'img/leo/');}catch(e){}
    var cssOn=false,tm=[],pre=false;
    var PH={
      tstart:[['Tip: the menu with three dots at the top has the game rules and the sound.'],['Dica: no menu de três pontinhos lá em cima ficam as regras do jogo e o som.'],['Consejo: en el menú de tres puntitos arriba están las reglas del juego y el sonido.']],
      txp:[['Right answer = +10 XP! Your XP is at the top.'],['Acertou = +10 XP! O seu XP fica lá em cima.'],['¡Acierto = +10 XP! Tu XP está arriba.']],
      tlife:[['You lost a lion! You have 3 per practice. Get 5 right in a row to win one back.'],['Você perdeu um leão! São 3 por prática. Acerte 5 seguidas para recuperar um.'],['¡Perdiste un león! Tienes 3 por práctica. Acierta 5 seguidas para recuperar uno.']],
      tcombo:[['3 in a row! Now every right answer gives +5 XP bonus.'],['3 seguidas! Agora cada acerto dá +5 XP de bônus.'],['¡3 seguidas! Ahora cada acierto da +5 XP de bono.']]};
    /* spoken phrases: [en, pt, es]. Leo speaks the language of the course (English, or Spanish in espanol/); the balloon shows that phrase and, smaller, the translation.
       The audio is js/sfx/leo/<en|es>/<key>-<n>.mp3 (n from 1; streak with a number is streak-n5 ... n30): when a phrase changes, its audio must be recorded again. */
    var SP={
      hello:[["Let's practise together!",'Vamos praticar juntos?','¿Practicamos juntos?'],["Let's go!",'Vamos lá!','¡Vamos!'],['Here we go!','Mãos à obra!','¡Manos a la obra!'],["Good to see you at Britland Academy!","Que bom te ver na Britland Academy!","¡Qué bueno verte en Britland Academy!"]],
      ok:[['Nice one!','Mandou bem!','¡Muy bien!'],['Well done!','Isso aí!','¡Eso es!'],['Perfect!','Perfeito!','¡Perfecto!'],['Keep it up!','Continue assim!','¡Sigue así!'],["You're brilliant!",'Você está arrasando!','¡Lo estás haciendo genial!'],["Spot on!","Na mosca!","¡Exacto!"],["Brilliant!","Brilhante!","¡Genial!"],["Lovely job!","Que capricho!","¡Qué bien hecho!"],["Now you're talking!","Agora sim!","¡Así se habla!"],["That's the one!","É essa mesma!","¡Esa es!"]],
      streak:[['Amazing streak!','Que sequência incrível!','¡Estás imparable!']],
      streakn:[['{n} in a row, on fire!','{n} seguidas, que sequência!','¡{n} seguidas, qué racha!']],
      bad:[['Almost, try again.','Quase lá, tente de novo.','¡Casi! Inténtalo otra vez.'],["Mistakes are part of learning, you've got this!",'Errar faz parte, você consegue!','Equivocarse es parte de aprender, ¡tú puedes!'],["Don't give up, let's go!",'Não desanime, vamos lá!','¡No te desanimes, vamos!'],["So close!","Foi por pouco!","¡Por poco!"],["No worries, have another go!","Sem problema, tente outra vez!","¡No pasa nada, inténtalo otra vez!"],["Good try, let's see it again!","Boa tentativa, vamos ver de novo!","¡Buen intento, vamos a verlo otra vez!"]],
      done:[['Great job, see you at the next station!','Ótimo trabalho, até a próxima estação!','¡Buen trabajo, hasta la próxima estación!'],['Congratulations, keep it up!','Parabéns, continue assim!','¡Felicidades, sigue así!'],["What a journey!","Que viagem!","¡Menudo viaje!"],["You've earned a cup of tea!","Você merece uma xícara de chá!","¡Te has ganado una taza de té!"]],
      retry:[["Let's review together, you can do it!",'Vamos revisar juntos, você consegue!','¿Repasamos juntos? ¡Tú puedes!']],
      idle:[["Still there? I'm waiting for you!",'Ainda aí? Estou te esperando!','¿Sigues ahí? ¡Te estoy esperando!']],
      ask:[['Ready for a lesson today?','Hoje tem lição?','¿Hoy hay lección?'],['How about a lesson?','Que tal uma lição?','¿Y si hacemos una lección?'],["Next stop: another lesson!","Próxima parada: outra lição!","¡Próxima parada: otra lección!"]],
      stn:[["Station complete, you're doing great!",'Estação concluída, você está indo muito bem!','¡Estación completada, lo estás haciendo muy bien!']],
      over:[['Have a little rest and try again.','Descanse um pouco e tente de novo.','Descansa un poco y vuelve a intentarlo.']],
      again:[["See? You did it!","Viu? Você conseguiu!","¿Ves? ¡Lo lograste!"]],
      last:[["Last one, you can do it!","Última, você consegue!","¡La última, tú puedes!"]],
      full:[["Full marks! Incredible!","Nota máxima! Incrível!","¡Nota máxima! ¡Increíble!"]],
      level:[["Level up! Look at you!","Subiu de nível! Olha só você!","¡Subiste de nivel! ¡Mírate!"]],
      line:[["You've finished every station! I'm so proud of you!","Você completou todas as estações! Que orgulho de você!","¡Completaste todas las estaciones! ¡Qué orgullo!"]],
      back:[["I missed you! Ready to play?","Senti sua falta! Vamos jogar?","¡Te echaba de menos! ¿Jugamos?"]],
      day7:[["Seven days in a row! You're a star!","Sete dias seguidos! Você é uma estrela!","¡Siete días seguidos! ¡Eres una estrella!"]],
      day14:[["Two weeks in a row! Incredible!","Duas semanas seguidas! Incrível!","¡Dos semanas seguidas! ¡Increíble!"]],
      day30:[["Thirty days in a row! You're a legend!","Trinta dias seguidos! Você é uma lenda!","¡Treinta días seguidos! ¡Eres una leyenda!"]],
      tickle:[["Hey, that tickles!","Ei, isso faz cócegas!","¡Oye, que me haces cosquillas!"]],
      morn:[["Good morning, early bird!","Bom dia! Madrugou, hein?","¡Buenos días, cuánto madrugas!"]],
      night:[["Still studying? Well done, night owl!","Ainda estudando? Muito bem, coruja!","¿Todavía estudiando? ¡Qué constancia!"]],
      bday:[["Happy birthday from all of us at Britland Academy!","Feliz aniversário de todos nós da Britland Academy!","¡Feliz cumpleaños de parte de Britland Academy!"]],
      xmas:[["Merry Christmas!","Feliz Natal!","¡Feliz Navidad!"]],
      ny:[["Happy New Year!","Feliz Ano-Novo!","¡Feliz Año Nuevo!"]]};
    var BTN=[['Start','Começar','Empezar']];
    var ES=/\/espanol\//.test(W.location.pathname||'');function nm(f){return ES&&(f==='body'||f==='scarf'||f.indexOf('c-')===0)?f+'-es':f;}
    var FILES=['tail','up','upl','body','head','blink','open','sad','scarf','arm','arml'];
    function L(){var h=W.I18N&&W.I18N.hint;return h==='pt'?1:h==='es'?2:0;}
    function pick(k,v){var a=PH[k][L()],t=a[Math.floor(Math.random()*a.length)];if(v)for(var q in v)t=t.replace('{'+q+'}',v[q]);return t;}
    /* one phrase, chosen at random: {t: spoken text, s: translation ('' when it would repeat), f: audio file} */
    function say(k,n){
      var num=k==='streak'&&n&&n%5===0&&n<=30&&Math.random()<.7,a=SP[num||(k==='streak'&&n>30)?'streakn':k],i=Math.floor(Math.random()*a.length),x=a[i],m=ES?2:0,l=L();
      function q(t){return t.replace('{n}',n);}
      return {t:q(x[m]),s:l===m?'':q(x[l]),f:k==='streak'&&n>30&&!num?'':(num?'streak-n'+n:k+'-'+(i+1))};}
    function put(b,p){
      if(typeof p==='string'){b.textContent=p;return b;}
      b.textContent='';b.lang=ES?'es':'en';b.appendChild(D.createTextNode(p.t));
      if(p.s){var m=D.createElement('small');m.className='leo-tr';m.lang=L()===1?'pt-BR':L()===2?'es':'en';m.textContent=p.s;b.appendChild(m);}
      return b;}
    /* Leo's sounds. A phrase waits for the sentence of the exercise to finish (VOX.busy) and is dropped when the balloon goes away; the balloon stays while he is speaking (LV.left). */
    var LV=(function(){
      /* Web Audio (the game's own context, already unlocked by the student's touch): phones block <audio> that starts some time after the touch */
      var au=null,tk=0,until=0,DIR=base.replace(/img\/leo\/$/,'')+'js/sfx/leo/',buf={};
      function on(){if(!sndOn())return false;try{return localStorage.getItem('bl-leo-voice')!=='0';}catch(e){return true;}}
      function load(f){
        if(buf[f])return buf[f];var c=actx();if(!c)return Promise.reject(0);
        buf[f]=fetch(DIR+f+'.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(ab){return new Promise(function(ok,no){var q=c.decodeAudioData(ab,ok,no);if(q&&q.then)q.then(ok,no);});});
        buf[f].catch(function(){delete buf[f];});return buf[f];}
      function play(b,v){var c=actx();if(!c)return null;var n=c.createBufferSource(),g=c.createGain();n.buffer=b;g.gain.value=v;n.connect(g);g.connect(c.destination);n.start(0);if(W.__blLeoDebug)W.__blLeoDebug.push([Date.now(),b.duration,c.state]);return n;}
      function stop(){tk++;until=0;try{if(au)au.stop(0);}catch(e){}au=null;}
      function fx(f,v){if(on())load(f).then(function(b){play(b,v||.7);}).catch(function(){});}
      function speak(p,ms){
        stop();if(!on()||!p||!p.f)return;var my=tk,t0=Date.now(),wait=ms||0,f=(ES?'es/':'en/')+p.f;until=t0+wait+4500;load(f).catch(function(){});
        (function go(d){setTimeout(function(){
          if(my!==tk)return;
          if(VOX.busy()&&Date.now()-t0<9000){until=Date.now()+4500;go(150);return;}
          load(f).then(function(b){if(my!==tk)return;au=play(b,.95);until=au?Date.now()+b.duration*1000+450:0;}).catch(function(){if(my===tk)until=0;});
        },d);})(wait);}
      return {on:on,stop:stop,fx:fx,speak:speak,left:function(){return Math.max(0,until-Date.now());}};
    })();
    /* touch on Leo = little roar */
    var roarAt=0,taps=[],tickAt=0;
    /* four quick touches: he is ticklish */
    function touchy(n){n.addEventListener('click',function(){
      var t=Date.now();if(t-tickAt<4000)return;
      taps=taps.filter(function(x){return t-x<5000;});taps.push(t);
      if(taps.length>=4){taps=[];tickAt=t;var p=say('tickle'),ov=n.closest&&n.closest('.leo-ov,.leo-mb'),b=ov&&ov.querySelector('.leo-bub');if(b)put(b,p);LV.speak(p,60);return;}
      if(t-roarAt<1200)return;roarAt=t;LV.stop();LV.fx('rugido',.8);});}
    function lite(){var c=D.documentElement.classList;try{if(c.contains('fx-off')||c.contains('gx-lite'))return true;if(W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches)return true;if(W.BLLow&&W.BLLow())return true;}catch(e){}return false;}
    function css(){if(cssOn)return;cssOn=true;var st=D.createElement('style');st.id='leo-css';var SC=[
      '#bl-duo .leo-ov{position:absolute;z-index:7;pointer-events:none;display:flex;align-items:flex-end;justify-content:flex-end;gap:4px;overflow:hidden;padding-top:8px}',
      '#bl-duo .leo-ov.a{right:6px;height:192px}',
      '#bl-duo .leo-bub{position:relative;margin-bottom:54px;max-width:170px;padding:8px 12px;border:2px solid var(--line,#bbb);border-radius:14px;background:var(--surface,#fff);color:var(--ink,#111);font:700 .82rem/1.25 system-ui,sans-serif;text-align:left}',
      '#bl-duo .leo-tr{display:block;margin-top:3px;font-size:.86em;font-weight:500;line-height:1.25;opacity:.72}#bl-duo .leo-hello .leo-tr{margin:0 0 12px;font-size:1rem}',
      '#bl-duo .leo-bub::after{content:"";position:absolute;right:-8px;bottom:12px;border:7px solid transparent;border-left:9px solid var(--line,#bbb);border-right:0}',
      '#bl-duo .leo-ov.c{left:12px;right:12px;align-items:center;justify-content:flex-start;gap:12px;overflow:visible;padding:0}',
      '#bl-duo .leo-ov.c .leo-peep{flex:none;position:relative;width:68px;height:68px;border-radius:16px;overflow:hidden;border:3px solid #e8b923;box-shadow:0 3px 0 #a8820f;background:#e9e2cf}',
      '#bl-duo .leo-peep .lr{position:absolute;left:-12px;top:-2px}#bl-duo .leo-peep .lr-sh{display:none}',
      '#bl-duo .leo-ov.c .leo-bub{margin:0;max-width:none;flex:1}',
      '#bl-duo .leo-ov.c .leo-bub::after{right:auto;left:-8px;bottom:auto;top:50%;margin-top:-7px;border-left:0;border-right:9px solid var(--line,#bbb)}',
      '#bl-duo .leo-ov.c.in{animation:leo-drop .35s ease-out both}#bl-duo .leo-ov.c.out{animation:leo-dropout .3s ease-in both}',
      '#bl-duo .leo-ov.a.in .lr{animation:leo-peek .5s cubic-bezier(.3,1.4,.5,1) both}',
      '#bl-duo .leo-ov.a.in .leo-bub{animation:leo-pop .3s ease-out .3s both}',
      '#bl-duo .leo-ov.a.out .lr{animation:leo-out .3s ease-in both}#bl-duo .leo-ov.a.out .leo-bub{opacity:0;transition:opacity .2s}',
      '#bl-duo .leo-ov.static *{animation:none!important;transition:none!important}',
      '#bl-duo .leo-hello .lr-big{display:block;margin:0 auto 4px;animation:leo-hello 1.1s ease-out both;transform-origin:50% 100%}',
      '#bl-duo .leo-hello.static .lr-big{animation:none}',
      /* the layered lion: stage 279x383, scaled by the wrapper */
      '#bl-duo .lr{position:relative;flex:none}#bl-duo .lr-s{position:absolute;left:0;top:0;width:279px;height:383px;transform-origin:0 0}',
      '#bl-duo .lr img{position:absolute;display:block;max-width:none;max-height:none;margin:0;border-radius:0;background:none;pointer-events:none;-webkit-user-drag:none;user-select:none}',
      '#bl-duo .lr-r{position:absolute;left:0;top:0;width:279px;height:383px;transform-origin:140px 369px;will-change:transform}',
      '#bl-duo .lr-hg{position:absolute;left:0;top:0;width:279px;height:383px;transform-origin:140px 175px;will-change:transform}',
      '#bl-duo .lr-sh{position:absolute;left:140px;top:369px;width:150px;height:18px;margin:-6px 0 0 -75px;border-radius:50%;background:rgba(11,31,77,.18)}',
      '#bl-duo .lr-hb,#bl-duo .lr-ho,#bl-duo .lr-hs,#bl-duo .lr-uR,#bl-duo .lr-uL{opacity:0}',
      '#bl-duo .lr-t{transform-origin:4px 84px}#bl-duo .lr-uR{transform-origin:2px 78px}#bl-duo .lr-uL{transform-origin:81px 78px}',
      '#bl-duo .lr-aR{transform-origin:50% 6%;transform:rotate(15deg)}#bl-duo .lr-aL{transform-origin:50% 6%;transform:rotate(-15deg)}',
      '#bl-duo .lr-p{pointer-events:none}#bl-duo .leo-peep .lr-p,#bl-duo .leo-peep .lr-hf{display:none}#bl-duo .leo-hello .lr-big.dr{margin-top:28px}',
      '#bl-duo .leo-ov.static .lr-cf,html.fx-off #bl-duo .lr-cf,html.gx-lite #bl-duo .lr-cf{display:none}#bl-duo .lr-cf{transform-origin:50% 50%;animation:lr-cf 2.2s ease-out both}@keyframes lr-cf{0%{opacity:0;transform:translateY(-26px) scale(.8)}18%{opacity:1}100%{opacity:0;transform:translateY(50px) scale(1.05)}}',
      '#bl-duo .lr-card.sl{height:112px;margin-right:4px}#bl-duo .lr-card{display:block;height:160px;width:auto;flex:none;margin:0;pointer-events:none;transform-origin:50% 100%;-webkit-user-drag:none}',
      '#bl-duo .leo-ov.a.in .lr-card{animation:leo-peek .5s cubic-bezier(.3,1.4,.5,1) both,lr-pop .7s ease-out .5s both}#bl-duo .leo-ov.a.out .lr-card{animation:leo-out .3s ease-in both}@keyframes lr-pop{0%{transform:scale(1)}35%{transform:scale(1.1,.92)}65%{transform:scale(.97,1.05)}100%{transform:scale(1)}}',
      /* static poses */
      '#bl-duo .lr.p-cheer .lr-aR,#bl-duo .lr.p-cheer .lr-aL{opacity:0}#bl-duo .lr.p-cheer .lr-uR,#bl-duo .lr.p-cheer .lr-uL,#bl-duo .lr.p-cheer .lr-ho{opacity:1}',
      '#bl-duo .lr.p-wave .lr-aR{opacity:0}#bl-duo .lr.p-wave .lr-uR{opacity:1;transform:rotate(-8deg)}#bl-duo .lr.p-wave .lr-ho{opacity:1}',
      '#bl-duo .lr.p-sad .lr-hs{opacity:1}#bl-duo .lr.p-sad .lr-hg{transform:rotate(-4deg)}',
      '#bl-duo .lr.p-sleep .lr-hb{opacity:1}#bl-duo .lr.p-sleep .lr-hg{transform:rotate(5deg)}',
      /* idle life */
      '#bl-duo .lr.live .lr-r{animation:lr-br 3.2s ease-in-out infinite}#bl-duo .lr.live .lr-t{animation:lr-sw 2.8s ease-in-out infinite}#bl-duo .lr.bk .lr-hb{animation:lr-bl 4.2s linear infinite}',
      /* wave */
      '#bl-duo .lr.wave .lr-r{animation:lr-wb 2.4s ease-in-out both}#bl-duo .lr.wave .lr-aR{animation:lr-wah 2.4s steps(1,end) both}',
      '#bl-duo .lr.wave .lr-uR{animation:lr-wuv 2.4s steps(1,end) both,lr-war 2.4s ease-in-out both}#bl-duo .lr.wave .lr-hg{animation:lr-wt 2.4s ease-in-out both}#bl-duo .lr.wave .lr-ho{animation:lr-sm 2.4s steps(1,end) both}',
      /* jump */
      '#bl-duo .lr.jump .lr-r{animation:lr-jp 1.4s both}#bl-duo .lr.jump .lr-sh{animation:lr-js 1.4s both}#bl-duo .lr.jump .lr-aR,#bl-duo .lr.jump .lr-aL{animation:lr-jah 1.4s steps(1,end) both}',
      '#bl-duo .lr.jump .lr-uR,#bl-duo .lr.jump .lr-uL{animation:lr-juv 1.4s steps(1,end) both,lr-jur 1.4s ease-in-out both}#bl-duo .lr.jump .lr-ho{animation:lr-sm 1.4s steps(1,end) both}#bl-duo .lr.jump .lr-t{animation:lr-sw .5s ease-in-out infinite}',
      /* error */
      '#bl-duo .lr.err .lr-r{animation:lr-eb 1.9s both}#bl-duo .lr.err .lr-hg{animation:lr-eh 1.9s ease-in-out both}#bl-duo .lr.err .lr-hs{animation:lr-sm 1.9s steps(1,end) both}#bl-duo .lr.err .lr-t{animation:lr-et 1.9s ease-in-out both}',
      '@keyframes leo-peek{0%{transform:translateY(108%)}60%{transform:translateY(-7%)}80%{transform:translateY(2%)}100%{transform:none}}',
      '@keyframes leo-out{to{transform:translateY(108%)}}',
      '@keyframes leo-pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}',
      '@keyframes leo-drop{0%{transform:translateY(20px);opacity:0}100%{transform:none;opacity:1}}@keyframes leo-dropout{to{transform:translateY(14px);opacity:0}}',
      '@keyframes leo-hello{0%{transform:scale(.6) rotate(-8deg)}40%{transform:scale(1.1) rotate(4deg)}70%{transform:scale(1) rotate(-3deg)}100%{transform:none}}',
      '@keyframes lr-br{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.022)}}',
      '@keyframes lr-bl{0%,93%,100%{opacity:0}94%,97%{opacity:1}}',
      '@keyframes lr-sw{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(6deg)}}',
      '@keyframes lr-sm{0%{opacity:0}12%{opacity:1}88%{opacity:1}100%{opacity:0}}',
      '@keyframes lr-wb{0%{transform:scale(1,1)}10%{transform:scale(1.03,.96)}22%,86%{transform:scale(.99,1.02)}100%{transform:scale(1,1)}}',
      '@keyframes lr-wt{0%{transform:rotate(0)}15%,85%{transform:rotate(3deg)}100%{transform:rotate(0)}}',
      '@keyframes lr-wah{0%{opacity:1}6%{opacity:0}94%{opacity:1}100%{opacity:1}}@keyframes lr-wuv{0%{opacity:0}6%{opacity:1}94%{opacity:0}100%{opacity:0}}',
      '@keyframes lr-war{0%,6%{transform:rotate(-30deg)}18%{transform:rotate(8deg)}30%{transform:rotate(-12deg)}42%{transform:rotate(10deg)}54%{transform:rotate(-12deg)}66%{transform:rotate(10deg)}78%{transform:rotate(-12deg)}88%{transform:rotate(2deg)}94%,100%{transform:rotate(-30deg)}}',
      '@keyframes lr-jah{0%{opacity:1}19%{opacity:0}87%{opacity:1}100%{opacity:1}}@keyframes lr-juv{0%{opacity:0}19%{opacity:1}87%{opacity:0}100%{opacity:0}}',
      '@keyframes lr-jur{0%,19%{transform:rotate(-22deg)}32%{transform:rotate(8deg)}50%{transform:rotate(-5deg)}70%{transform:rotate(6deg)}87%,100%{transform:rotate(-22deg)}}',
      '@keyframes lr-jp{0%{transform:translateY(0) scale(1,1);animation-timing-function:ease-out}16%{transform:translateY(0) scale(1.1,.86);animation-timing-function:cubic-bezier(.2,.7,.3,1)}30%{transform:translateY(-34px) scale(.94,1.1);animation-timing-function:ease-out}48%{transform:translateY(-52px) scale(1,1);animation-timing-function:ease-in}66%{transform:translateY(-34px) scale(.96,1.07);animation-timing-function:cubic-bezier(.6,0,.9,.5)}78%{transform:translateY(0) scale(1.1,.86);animation-timing-function:ease-out}88%{transform:translateY(0) scale(.98,1.03);animation-timing-function:ease-in-out}100%{transform:translateY(0) scale(1,1)}}',
      '@keyframes lr-js{0%,100%{transform:scale(1);opacity:1}16%{transform:scale(1.1)}48%{transform:scale(.55);opacity:.5}78%{transform:scale(1.12)}}',
      '@keyframes lr-eb{0%{transform:translateX(0) scale(1,1)}6%{transform:translateX(-5px) scale(1.01,.99)}12%{transform:translateX(5px)}18%{transform:translateX(-4px)}24%{transform:translateX(3px)}30%{transform:translateX(0) scale(1.02,.96)}85%{transform:translateX(0) scale(1.02,.97)}100%{transform:translateX(0) scale(1,1)}}',
      '@keyframes lr-eh{0%{transform:rotate(0)}34%{transform:rotate(-5deg) translateY(2px)}52%{transform:rotate(-3.5deg) translateY(2px)}70%{transform:rotate(-5deg) translateY(2px)}100%{transform:rotate(0)}}',
      '#bl-duo .leo-ov.map{height:270px;z-index:1}#bl-duo .leo-ov.map .lr-card{height:240px}',
      '#bl-duo .leo-ov.map .leo-bub,#bl-duo .leo-mb .leo-bub{border-color:#c9a24a;background:#fff;color:#14204a}#bl-duo .leo-ov.map .leo-bub::after,#bl-duo .leo-mb .leo-bub::after{border-left-color:#c9a24a}#bl-duo .leo-ov.map .leo-bub{margin-bottom:150px}',
      '#bl-duo .leo-mb{position:absolute;right:12px;bottom:0;display:flex;align-items:flex-end;gap:4px}#bl-duo .leo-mb .leo-bub{margin-bottom:112px}#bl-duo .leo-mbw{position:relative;width:200px;height:150px;overflow:hidden}#bl-duo .leo-mbw img{position:absolute;left:0;top:0;height:260px;width:auto;max-width:none;animation:leo-up .7s cubic-bezier(.3,1.3,.5,1) both}#bl-duo .leo-mb.out .leo-mbw img{animation:leo-dn .4s ease-in both}#bl-duo .leo-mb.out .leo-bub{opacity:0;transition:opacity .2s}',
      '#bl-duo .leo-ban{position:absolute;left:0;right:0;top:84px;margin:auto;width:max-content;max-width:86%;background:#0b1f4d;color:#e4c06a;border-radius:16px;padding:10px 18px;text-align:center;font:800 .95rem/1.2 system-ui,sans-serif;box-shadow:0 4px 0 #061435;animation:leo-drop .35s ease-out both}#bl-duo .leo-ban small{display:block;color:#fff;font-weight:600;font-size:.75rem;margin-top:3px}#bl-duo .leo-ban.out{animation:leo-dropout .3s ease-in both}',
      '#bl-duo .leo-ov.map.l{right:auto;left:6px}',
      '#bl-duo .static *,#bl-duo .static.leo-ban{animation:none!important;transition:none!important}',
      '@keyframes leo-up{from{transform:translateY(100%)}to{transform:none}}@keyframes leo-dn{to{transform:translateY(100%)}}',
      '@keyframes lr-et{0%{transform:rotate(-4deg)}35%,85%{transform:rotate(-22deg)}100%{transform:rotate(-4deg)}}'
    ].join('');st.textContent=SC+SC.replace(/#bl-duo/g,'#bl-leomap');D.head.appendChild(st);}
    function preload(){if(pre)return;pre=true;FILES.forEach(function(f){var i=new Image();i.src=base+nm(f)+'.webp';});setTimeout(function(){['c-crown','c-book','c-sleep','c-thumb'].forEach(function(f){var i=new Image();i.src=base+nm(f)+'.webp';});},3500);}
    function im(par,f,x,y,w,h,c){var i=D.createElement('img');i.src=base+nm(f)+'.webp';i.alt='';i.setAttribute('aria-hidden','true');i.draggable=false;if(c)i.className=c;i.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';par.appendChild(i);return i;}
    /* the layered lion; s = scale of the 279x383 stage; pose = static pose class (p-cheer, p-wave, p-sad, p-sleep); o.bk = blink now and then */
    function rig(s,pose,o){
      o=o||{};var w=D.createElement('div');w.className='lr'+(pose?' '+pose:'');w.style.width=Math.round(279*s)+'px';w.style.height=Math.round(383*s)+'px';
      var st=D.createElement('div');st.className='lr-s';st.style.transform='scale('+s+')';
      var sh=D.createElement('div');sh.className='lr-sh';st.appendChild(sh);
      var r=D.createElement('div');r.className='lr-r';
      im(r,'tail',175,226,88,96,'lr-t');im(r,'up',182,130,83,84,'lr-uR');im(r,'upl',14,130,83,84,'lr-uL');im(r,'body',77,166,126,203);
      var g=D.createElement('div');g.className='lr-hg';
      im(g,'head',41,14,198,192,'lr-hh');im(g,'blink',41,14,198,193,'lr-hb');im(g,'open',41,14,199,193,'lr-ho');im(g,'sad',41,14,199,193,'lr-hs');r.appendChild(g);
      im(r,'scarf',77,166,126,48);im(r,'arm',178,193,50,97,'lr-aR');im(r,'arml',58,193,50,97,'lr-aL');
      st.appendChild(r);w.appendChild(st);
      if(!lite()){w.classList.add('live');if(o.bk)w.classList.add('bk');}
      return w;}
    /* surprises: optional face (yawn, wow, think, proud) and props (glasses, crown, bulb, book, cup, party, santa, confetti, zzz, medal), built only when needed */
    var PP={glasses:[88,88,104,1],crown:[94,-24,92,1],santa:[58,-52,150,1],party:[112,-60,64,1],bulb:[200,-8,50,1],zzz:[198,-6,60,1],medal:[123,206,34,0],book:[42,258,62,0],cup:[192,260,48,0],confetti:[10,-20,260,0]};
    function dress(w,d){
      if(!d)return;var r=w.querySelector('.lr-r'),g=w.querySelector('.lr-hg');if(!r||!g)return;
      function put(par,f,x,y,wd,c){var i=im(par,f,x,y,wd,wd,c);i.style.height='auto';if(f==='p-confetti'&&par.firstChild!==i)par.insertBefore(i,par.firstChild);return i;}
      if(d.face){var fi=put(g,'f-'+d.face,41,14,198,'lr-hf');fi.style.height='192px';}
      (d.p||[]).forEach(function(k){var q=PP[k];if(!q)return;put(q[3]?g:r,'p-'+k,q[0],q[1],q[2],'lr-p'+(k==='confetti'?' lr-cf':''));});
      if(d.face||(d.p&&d.p.length))w.classList.add('dr');}
    function later(f,ms){var t=setTimeout(f,ms);tm.push(t);return t;}
    /* plays one movement (wave, jump or err); in lite mode the lion just shows the matching still pose for the same time */
    function act(w,n,ms){
      if(!w.parentNode)return;
      if(lite()){var m={wave:'p-wave',jump:'p-cheer',err:'p-sad'}[n];w.classList.add(m);later(function(){w.classList.remove(m);},ms);return;}
      var lv=w.classList.contains('live'),bk=w.classList.contains('bk');
      w.classList.remove('live','bk','wave','jump','err');void w.offsetWidth;w.classList.add(n);
      later(function(){w.classList.remove(n);if(lv)w.classList.add('live');if(bk)w.classList.add('bk');},ms);}
    var DUR={wave:2400,jump:1400,err:1900};
    function clear(root){if(!root||!root.querySelector('.leo-hello'))LV.stop();tm.forEach(clearTimeout);tm=[];if(!root)return;var l=root.querySelectorAll('.leo-ov.tmp');for(var i=0;i<l.length;i++)if(l[i].parentNode)l[i].parentNode.removeChild(l[i]);}
    function foot(root){var f=root.querySelector('.dz-foot');return f&&f.offsetParent!==null?f.offsetHeight:0;}
    /* student's own Leo size: pinch with two fingers on him (phone), Ctrl + wheel over him (computer), double click = default. The page itself does not zoom. */
    var KEY='bl-leo-k',KMIN=.8,KMAX=1.35,holdUntil=0;
    function getK(){var k=0;try{k=parseFloat(localStorage.getItem(KEY));}catch(e){}return k>=KMIN&&k<=KMAX?k:1;}
    /* default size in the question corner: 200px tall on phones, 240px on computers (the 160px art times this) */
    function base1(){return W.matchMedia&&W.matchMedia('(min-width:761px)').matches?1.5:1.25;}
    function sizable(t,apply){
      var k=getK(),d0=0,k0=1;
      function set(v){k=Math.min(KMAX,Math.max(KMIN,v));apply(k);try{localStorage.setItem(KEY,String(k));}catch(e){}}
      function dist(e){var a=e.targetTouches[0],b=e.targetTouches[1];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);}
      function hold(ms){holdUntil=Date.now()+ms;}
      t.style.setProperty('pointer-events','auto','important');t.style.touchAction='none';t.setAttribute('data-leo-size','1');
      t.addEventListener('touchstart',function(e){hold(2500);if(e.targetTouches.length===2){d0=dist(e);k0=k;}},{passive:true});
      t.addEventListener('touchmove',function(e){if(e.targetTouches.length!==2||!d0)return;e.preventDefault();hold(2500);set(k0*dist(e)/d0);},{passive:false});
      t.addEventListener('touchend',function(e){if(e.targetTouches.length<2)d0=0;hold(1500);},{passive:true});
      t.addEventListener('wheel',function(e){if(!e.ctrlKey)return;e.preventDefault();hold(2500);set(k*Math.exp(-e.deltaY/300));},{passive:false});
      t.addEventListener('dblclick',function(){hold(1500);set(1);});
      apply(k);}
    function sizeCard(card,ov,h){return function(k){card.style.height=Math.round(h*k)+'px';ov.style.height=Math.round(h*k+(ov.classList.contains('map')?30:32))+'px';};}
    function sizeRig(w,ov,s){return function(k){w.style.width=Math.round(279*s*k)+'px';w.style.height=Math.round(383*s*k)+'px';w.querySelector('.lr-s').style.transform='scale('+(s*k)+')';ov.style.height=Math.round(383*s*k+32)+'px';};}
    function corner(root,txt,ms,opt){
      opt=opt||{};clear(root);css();preload();
      var ov=D.createElement('div');ov.className='leo-ov a tmp in'+(lite()?' static':'');ov.setAttribute('data-noi18n','');ov.setAttribute('aria-hidden','true');
      ov.style.bottom=(foot(root)+(opt.gap||0))+'px';
      var b=D.createElement('div');b.className='leo-bub';put(b,txt);ov.appendChild(b);
      var r;if(opt.card){r=D.createElement('img');r.className='lr-card'+(opt.card==='sleep'?' sl':'');r.src=base+nm('c-'+opt.card)+'.webp';r.alt='';r.draggable=false;}else{r=rig(.42,opt.pose||'',{bk:opt.bk});dress(r,opt.dress);}if(opt.cls)ov.className+=' '+opt.cls;ov.appendChild(r);root.appendChild(ov);
      var B1=base1();if(opt.card)sizable(r,sizeCard(r,ov,(opt.card==='sleep'?112:160)*B1));else sizable(r,sizeRig(r,ov,.42*B1));touchy(r);if(txt.f)LV.speak(txt,opt.wait==null?700:opt.wait);
      if(opt.act){later(function(){act(r,opt.act,DUR[opt.act]);},520);if(opt.twice)later(function(){act(r,opt.act,DUR[opt.act]);},520+DUR[opt.act]+120);}
      function bye(){if(!ov.parentNode)return;var w=Math.max(holdUntil-Date.now(),LV.left());if(w>0){later(bye,w);return;}ov.classList.remove('in');ov.classList.add('out');later(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);},350);}
      if(ms)later(bye,ms);
      return ov;}
    function top(root,txt,ms,mv){
      clear(root);css();preload();
      var ov=D.createElement('div');ov.className='leo-ov c tmp in'+(lite()?' static':'');ov.setAttribute('data-noi18n','');ov.setAttribute('aria-hidden','true');
      ov.style.bottom=(foot(root)+12)+'px';
      var pe=D.createElement('div');pe.className='leo-peep';var r=rig(.33,'');pe.appendChild(r);
      var b=D.createElement('div');b.className='leo-bub';put(b,txt);ov.appendChild(pe);ov.appendChild(b);root.appendChild(ov);
      mv=mv||'err';later(function(){act(r,mv,DUR[mv]);},260);
      LV.speak(txt,650);
      function bye(){if(!ov.parentNode)return;var w=LV.left();if(w>0){later(bye,w);return;}ov.classList.remove('in');ov.classList.add('out');later(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);},320);}
      later(bye,ms||3000);}
    function helloDress(){
      var t=new Date(),m=t.getMonth(),dd=t.getDate();
      if((m===11&&dd>=10)||(m===0&&dd<=6))return {p:['santa']};
      if(Math.random()<.3)return {p:['glasses']};
      return null;}
    /* special greeting: birthday, Christmas, New Year (once a day each), back after 3 days away, 7/14/30 days in a row (once each), early morning and late night (now and then) */
    function greet(){
      function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}function set(k,v){try{localStorage.setItem(k,v);}catch(e){}}
      var t=new Date(),m=t.getMonth(),d=t.getDate(),h=t.getHours(),day=t.getFullYear()+'-'+(m+1)+'-'+d,sf=ES?'-es':'',last=+get('bl-leo-last'+sf)||0,sk=[],k='';
      set('bl-leo-last'+sf,String(Date.now()));
      function daily(x){if(get('bl-leo-day'+sf)===day+x)return false;set('bl-leo-day'+sf,day+x);return true;}
      try{if(W.Gate&&W.Gate.birthdayToday&&W.Gate.birthdayToday()&&daily('b'))return 'bday';}catch(e){}
      if(m===11&&(d===24||d===25)&&daily('x'))return 'xmas';
      if(((m===11&&d===31)||(m===0&&d<=2))&&daily('n'))return 'ny';
      if(last&&Date.now()-last>3*864e5)return 'back';
      sk=(get('bl-leo-sk'+sf)||'').split('|');
      if(/^(7|14|30)$/.test(sk[0])&&sk[1]===day&&get('bl-leo-skd'+sf)!==sk.join('|')){set('bl-leo-skd'+sf,sk.join('|'));return 'day'+sk[0];}
      if(h>=5&&h<8)k='morn';else if(h>=22||h<4)k='night';
      return k&&Math.random()<.4&&daily(k)?k:'';}
    function hello(root){
      missed=false;var gk=greet(),n=0;try{n=+sessionStorage.getItem('bl-leo-n')||0;sessionStorage.setItem('bl-leo-n',String(n+1));}catch(e){}
      if(!gk&&n>0&&Math.random()>.34)return;
      css();preload();var pop=D.createElement('div');pop.className='dz-pop leo-hello'+(lite()?' static':'');pop.setAttribute('role','dialog');pop.setAttribute('data-noi18n','');var ph=say(gk||'hello');pop.setAttribute('aria-label',ph.t);
      var card=D.createElement('div');card.className='dz-card';var r=rig(.55,'',{bk:1});r.className+=' lr-big';dress(r,gk==='bday'?{p:['party','confetti']}:gk==='night'?{p:['cup']}:/^day/.test(gk)?{p:['crown']}:helloDress());touchy(r);card.appendChild(r);
      var h=D.createElement('h2');h.textContent=ph.t;h.lang=ES?'es':'en';card.appendChild(h);if(ph.s){var hs=D.createElement('p');hs.className='leo-tr';hs.textContent=ph.s;card.appendChild(hs);}LV.speak(ph,650);
      var u=(W.I18N&&W.I18N.lang==='pt')?1:(W.I18N&&W.I18N.lang==='es')?2:(W.I18N&&W.I18N.lang==='en')?0:L();
      var bt=D.createElement('button');bt.type='button';bt.className='dz-btn';bt.textContent=BTN[0][u];
      function go(){if(pop.parentNode){pop.parentNode.removeChild(pop);faceGo(root,.1);if(tip('start'))later(function(){if(root.isConnected)corner(root,pick('tstart'),7000,{card:'book'});},500);}}
      bt.addEventListener('click',go);pop.addEventListener('click',function(e){if(e.target===pop)go();});
      card.appendChild(bt);pop.appendChild(card);root.appendChild(pop);try{bt.focus();}catch(e){}
      later(function(){act(r,'wave',DUR.wave);},650);
      later(go,5600);}
    var cnt=0,lastAt=-9;
    /* first-practice tips (once per device): what XP, lion lives and combos mean, shown the first time each happens */
    function tip(k){try{var q='bl-gtip-'+k;if(localStorage.getItem(q))return false;localStorage.setItem(q,'1');return true;}catch(e){return false;}}
    var missed=false;
    function react(root,ok,combo,rv){
      if(rv)return;cnt++;var rec=(cnt-lastAt)<2,was=missed;missed=!ok;
      if(ok&&combo===3&&tip('combo')){lastAt=cnt;return corner(root,pick('tcombo'),6500,{card:'thumb'});}
      if(ok&&tip('xp')){lastAt=cnt;return corner(root,pick('txp'),6000,{card:'book'});}
      if(!ok&&tip('life')){lastAt=cnt;return corner(root,pick('tlife'),7500,{card:'think'});}
      if(ok){
        if(combo>=5&&combo%5===0){lastAt=cnt;var sp=say('streak',combo);LV.fx('fogo',.6);if(Math.random()<.75)return corner(root,sp,3800,{card:'crown',wait:1500});return corner(root,sp,3800,{act:'jump',twice:1,wait:1500});}
        if(was&&Math.random()<.4){lastAt=cnt;return corner(root,say('again'),3000,{act:'jump'});}
        if(!rec&&Math.random()<.25){lastAt=cnt;if(Math.random()<.5)return corner(root,say('ok'),2800,{card:'thumb'});return corner(root,say('ok'),2800,{act:'jump'});}
      }else if(!rec&&Math.random()<.3){lastAt=cnt;return top(root,say('bad'),3000);}}
    /* last question: a word of encouragement, about half of the time */
    function lastQ(root){if(Math.random()<.5)later(function(){if(root.parentNode&&!root.__leoEnd&&!root.querySelector('.leo-hello,.dz-foot.ok,.dz-foot.bad'))top(root,say('last'),2800,'wave');},900);}
    function finish(root,o){
      root.__leoEnd=true;
      later(function(){if(!root.parentNode)return;
        var k=o.over?'over':!o.passed?'retry':o.pct===1?'full':o.level?'level':'done';
        var opt=o.over?{card:'sleep'}:(o.passed?(o.pct>=.9?{pose:'p-cheer',act:'jump',dress:{p:['medal','confetti']}}:{bk:1,act:'wave',dress:{face:'proud'}}):{card:'book'});
        opt.gap=8;opt.wait=300;corner(root,say(k),0,opt);},o.delay||0);}
    /* only after 2 minutes with no touch or typing on a question does Leo yawn in the corner; any activity starts the count again */
    var idT=0;
    function idle(root){
      function arm(){clearTimeout(idT);idT=later(function(){
        if(!root.parentNode||root.__leoEnd||root.querySelector('.dz-foot.ok,.dz-foot.bad,.leo-hello'))return;
        LV.fx('bocejo',.7);var ov=corner(root,say('idle'),0,{wait:3000,bk:0,dress:{face:'yawn',p:['zzz']},cls:'idle'});
        function rm(e){if(e.target.closest&&e.target.closest('[data-leo-size]'))return;root.removeEventListener('pointerdown',rm,true);if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);arm();}
        root.addEventListener('pointerdown',rm,true);},120000);}
      if(!root.__leoIdle){root.__leoIdle=arm;['pointerdown','keydown','input','touchmove','wheel'].forEach(function(n){root.addEventListener(n,function(e){if(!(e.target.closest&&e.target.closest('[data-leo-size]')))root.__leoIdle();},{capture:true,passive:true});});}
      else root.__leoIdle=arm;
      arm();}
    /* surprise on the metro map: bigger than the scenery so it reads as a mascot over the screen, not a giant on the map. a = corner thumbs-up, b = peeks from the bottom edge, c = crown + banner after a station */
    function mapClear(){var h=D.getElementById('bl-leomap');if(h&&h.parentNode){h.parentNode.removeChild(h);LV.stop();}}
    function mapShow(k){
      css();preload();mapClear();var sc=lite()?' static':'',BOT='calc(10px + env(safe-area-inset-bottom,0px))';
      var h=D.createElement('div');h.id='bl-leomap';h.setAttribute('data-noi18n','');h.setAttribute('aria-hidden','true');h.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;z-index:60;pointer-events:none;overflow:hidden';
      var said=null;function bub(t){var b=D.createElement('div');b.className='leo-bub';said=t;return put(b,t);}
      function pic(f,c){var i=D.createElement('img');i.src=base+nm(f)+'.webp';i.alt='';i.draggable=false;if(c)i.className=c;return i;}
      var ov,card,b,ban,ms=6200;
      if(k==='b'){ov=D.createElement('div');ov.className='leo-mb in'+sc;ov.style.paddingBottom='0';b=bub(say('ask'));var w=D.createElement('div');w.className='leo-mbw';card=pic('c-book');w.appendChild(card);ov.appendChild(b);ov.appendChild(w);}
      else{ov=D.createElement('div');ov.className='leo-ov a map tmp in'+(k==='c'||k==='g'?' l':'')+sc;ov.style.bottom=BOT;card=pic(k==='c'||k==='g'?'c-crown':'c-thumb','lr-card');
        if(k==='c'||k==='g'){ban=D.createElement('div');ban.className='leo-ban'+sc;put(ban,said=say(k==='g'?'line':'stn'));h.appendChild(ban);ov.appendChild(card);}
        else{b=bub(say('ok'));ov.appendChild(b);ov.appendChild(card);}}
      h.appendChild(ov);D.body.appendChild(h);LV.speak(said,800);
      if(k==='b'){var mw=card.parentNode;sizable(card,function(v){mw.style.transformOrigin='100% 100%';mw.style.transform='scale('+v+')';});}
      else sizable(card,sizeCard(card,ov,240));
      if(b){card.style.setProperty('pointer-events','auto','important');touchy(card);card.addEventListener('click',function(){if(Date.now()-tickAt<4000)return;var q=say('ok');put(b,q);LV.speak(q,1500);if(!lite()){card.style.animation='none';void card.offsetWidth;card.style.animation='lr-pop .7s ease-out both';}});}
      (function bye(t){setTimeout(function(){if(!h.parentNode)return;var w=Math.max(holdUntil-Date.now(),LV.left());if(w>0){bye(w);return;}ov.classList.remove('in');ov.classList.add('out');if(ban){ban.classList.add('out');}setTimeout(mapClear,420);},t);})(ms);}
    /* kind 'c' (a station was just completed) or 'ab' (map opened/returned): rare on purpose, with a cooldown, never while a game screen is open */
    function leoMap(kind){
      try{if(W.Metro&&W.Metro.gameOn&&!W.Metro.gameOn())return;if(D.getElementById('bl-duo'))return;}catch(e){}
      if(kind==='g'){mapShow('g');return;}
      var c=kind==='c',key=c?'bl-leo-mapc':'bl-leo-map',now=Date.now(),last=0;try{last=+localStorage.getItem(key)||0;}catch(e){}
      if(now-last<(c?300000:1800000)||Math.random()>(c?.55:.25))return;
      try{localStorage.setItem(key,String(now));}catch(e){}
      mapShow(c?'c':(Math.random()<.5?'a':'b'));}
    function card(f){css();var i=D.createElement('img');i.src=base+nm('c-'+f)+'.webp';i.alt='';i.draggable=false;return i;}
    function voiceItem(){
      var nm=["Leo's voice",'Voz do Leo','Voz de Leo'][uix()],b=el('button','dz-mopt');b.type='button';b.setAttribute('data-noi18n','');b.setAttribute('role','menuitemcheckbox');b.setAttribute('aria-label',nm);
      b.appendChild(svgIco('<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/><path d="M9 11v2M12 9.5v5M15 11v2"/>',20));
      var ck=svgIco('<path d="M5 12.5l4.5 4.5L19 7.5"/>',20);ck.setAttribute('class','ck');b.appendChild(ck);
      function get(){try{return localStorage.getItem('bl-leo-voice')!=='0';}catch(e){return true;}}
      function paint(){var v=get();b.className='dz-mopt'+(v?' on':'');b.setAttribute('aria-checked',v?'true':'false');}
      b.addEventListener('click',function(){var v=!get();try{localStorage.setItem('bl-leo-voice',v?'1':'0');}catch(e){}paint();if(v)LV.fx('rugido',.8);else LV.stop();});
      paint();return b;}
    return {voiceItem:voiceItem,quiet:LV.stop,fx:LV.fx,voice:LV.on,card:card,hello:hello,react:react,lastQ:lastQ,clear:clear,finish:finish,idle:idle,leoMap:leoMap,mapShow:mapShow,mapClear:mapClear};
  })();

  /* ---------- sounds: real recordings in js/sfx/, played by js/sfx.js (only the character tunes are synthesised) ---------- */
  var ac;
  function sndOn(){try{return localStorage.getItem('bl-duo-snd')!=='0';}catch(e){return true;}}
  function actx(){try{ac=ac||new (W.AudioContext||W.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}return ac;}

  /* Short piano-style tunes played with the flag of the celebration character (melodies only, synthesised, no files) */
  var NT={G3:55,A3:57,B3:59,C4:60,D4:62,E4:64,F4:65,Fs4:66,G4:67,A4:69,B4:71,C5:72,D5:74,E5:76,G5:79,A5:81};
  var TUNE={
   england:[200,'G4 .75,A4 .25,G4 .5,F4 .5,E4 .5,F4 .5,G4 1,D4 .5,E4 .5,F4 1,E4 .5,F4 .5,G4 1,G4 .75,A4 .25,G4 .5,F4 .5,E4 .5,F4 .5,G4 1,D4 1,G4 1,E4 1,C4 2'],
   scotland:[150,'G4 1,C5 1.5,C5 .5,C5 1,E5 1,D5 1.5,C5 .5,D5 1,E5 1,C5 1.5,C5 .5,E5 1,G5 1,A5 3'],
   usa:[150,'G4 .75,E4 .25,C4 1,E4 1,G4 1,C5 2,E5 .75,D5 .25,C5 1,E4 1,Fs4 1,G4 2'],
   uk:[176,'G4 1,G4 1,A4 1,Fs4 1.5,G4 .5,A4 1,B4 1,B4 1,C5 1,B4 1.5,A4 .5,G4 2'],
   ireland:[170,'G4 1,G4 1,B4 1,D5 2,D5 1,C5 1,B4 1,A4 2,G4 1,G4 1,B4 1,D5 2,E5 1,D5 1,B4 2'],
   mx:[200,'C4 .5,C4 .5,C4 .5,F4 1.5,A4 1,C4 .5,C4 .5,C4 .5,F4 1.5,A4 1,F4 .5,F4 .5,E4 .5,E4 .5,D4 .5,D4 .5,C4 2']
  };
  function playTune(key){
    if(!sndOn()||!TUNE[key])return;var c=actx();if(!c)return;
    var t=c.currentTime+.05,b=60/TUNE[key][0];
    TUNE[key][1].split(',').forEach(function(x){
      var q=x.split(' '),fr=440*Math.pow(2,(NT[q[0]]-69)/12),d=parseFloat(q[1])*b,dec=Math.max(d*3.6,1.1),out=c.createGain();out.gain.value=.15;out.connect(c.destination);
      [[1,1],[2,.5],[3,.25],[4,.12],[5,.06]].forEach(function(p){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fr*p[0]*(1+p[0]*.0004);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p[1],t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dec/(1+p[0]*.25));
        o.connect(g);g.connect(out);o.start(t);o.stop(t+dec+.1);});
      t+=d;});
  }
  function tuneKey(flag){var m=/flags\/(england|scotland|usa|uk|ireland)\.svg$/.exec(flag);if(m)return m[1];return /flag-mx\.png$/.test(flag)?'mx':'';}
  function sfx(n,o){if(sndOn()&&W.BLSfx)W.BLSfx.play(n,o);}
  function star(q,at){sfx('estrela',{v:.4,at:at,rate:.79*Math.pow(1.122,q*2)});}
  function bell(){sfx('acerto',{v:.55});}
  function buzz(){sfx('erro',{v:.5});}
  function tick(){sfx('toque',{v:.3});}
  function fanfare(){sfx('fanfarra',{v:.5});}
  /* ---------- Game voice: audio da palavra ao toque e da frase inteira ao acertar ----------
     MP3s no Cloudflare R2 (Worker britland-audio): /w/<voz>/<palavra>.mp3, /s/<voz>/<hash>.mp3 e /t/<voz>/het.json
     (mesmas regras de nome do gerar-audios-game.py). Cada questao sorteia uma voz, feminina ou masculina conforme o
     personagem, e mostra o selo do sotaque. Palavras de pronuncia dupla (lives, read...) tocam o trecho da propria frase.
     Se o MP3 nao existir ou estiver offline, cai em silencio para o speechSynthesis do aparelho. */
  var VOX=(function(){
    var HOST='https://britland-audio.pscenesp.workers.dev',buf={},miss={},hashes={},cur=null,seq=0,busyTo=0,BAD='.dict,.audio,.del,.dz-undo,.dz-x,.dz-snd,.dz-help,.dz-vb,.dz-sent,.dz-menu,.dz-foot,.dz-btn';
    function isEs(){return /\/espanol\//.test(location.pathname);}
    /* voz -> [sotaque, genero, idioma da fala]; as 22 vozes estao no R2 desde 17/12/2026 */
    var VO={};
    'en-gb en-us en-au en-ie en-ca en-nz en-in es-es es-mx es-ar es-co'.split(' ').forEach(function(k){var a=k.slice(3),l=k.slice(0,3)+a.toUpperCase();VO[k]=[a,'f',l];VO[k+'-m']=[a,'m',l];});
    /* vozes infantis (genero 'k' = fora do sorteio comum): usadas pelos personagens criancas quando o sotaque sorteado e britanico (Maisie) ou americano (Ana) */
    var KID={gb:'en-kb',us:'en-ku'};VO['en-kb']=['gb','k','en-GB'];VO['en-ku']=['us','k','en-US'];
    var ACC={gb:['British accent','Sotaque britânico','Acento británico'],us:['American accent','Sotaque americano','Acento estadounidense'],au:['Australian accent','Sotaque australiano','Acento australiano'],
      ie:['Irish accent','Sotaque irlandês','Acento irlandés'],ca:['Canadian accent','Sotaque canadense','Acento canadiense'],nz:['New Zealand accent','Sotaque neozelandês','Acento neozelandés'],in:['Indian accent','Sotaque indiano','Acento indio'],
      es:['Spanish accent (Spain)','Sotaque da Espanha','Acento de España'],mx:['Mexican accent','Sotaque mexicano','Acento mexicano'],ar:['Argentine accent','Sotaque argentino','Acento argentino'],co:['Colombian accent','Sotaque colombiano','Acento colombiano']};
    /* palavras com duas pronuncias (mesma lista do gerador) */
    var HET={};'lives live read close closes use used uses excuse minute present tear tears wind wound row rows bow does desert object produce refuse project separate estimate graduate house perfect suspect contract increase decrease subject record lead content permit'.split(' ').forEach(function(w){HET[w]=1;});
    var voice=null,lastAcc='',lastG='',lastK=false,het={},ctx=null;
    function keys(){var es=isEs();return Object.keys(VO).filter(function(k){return VO[k][1]!=='k'&&(k.indexOf('es-')===0)===es;});}
    function fav(){return W.BLAccent?W.BLAccent.get():'all';}
    /* sorteia a voz da questao: g = 'f', 'm' ou '' (animal / sem personagem); em "Todos" evita repetir o sotaque anterior, senao usa so o sotaque escolhido */
    function pick(g,kid){lastG=g;lastK=!!kid;var fv=fav(),ks=keys().filter(function(k){var a=VO[k][0];return (!g||VO[k][1]===g)&&(fv==='all'?!W.BLAccent||W.BLAccent.isOpen(a):a===fv);}),
        pool=ks.filter(function(k){return VO[k][0]!==lastAcc;});
      if(!pool.length)pool=ks;if(!pool.length)pool=[isEs()?'es-es':'en-gb'];
      voice=pool[Math.floor(Math.random()*pool.length)];lastAcc=VO[voice][0];if(kid&&!isEs()&&KID[lastAcc])voice=KID[lastAcc];return voice;}
    function accent(){return voice||(isEs()?'es-es':'en-gb');}
    function lang(a){return (VO[a]||VO['en-gb'])[2];}
    /* selo do sotaque: alto-falante, bandeira e nome do sotaque, no idioma do menu */
    function badge(){var a=VO[accent()][0],w=el('div','dz-vb'),s=el('span'),f=el('img');w.hidden=fav()!=='all';w.setAttribute('data-noi18n','');
      s.appendChild(svgIco('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',16));
      f.src=(W.BL_BASE||'')+'img/flags/'+a+'.svg';f.alt='';f.width=20;f.height=14;s.appendChild(f);
      s.appendChild(el('b','',ACC[a][uix()]||ACC[a][0]));w.appendChild(s);return w;}
    /* mesma regra do word_slug() do gerar-audios-game.py */
    function slug(w){w=String(w);var q=/\?$/.test(w.trim()),b=w.toLowerCase().trim().replace(/^[ ?!.,;:"']+|[ ?!.,;:"']+$/g,'').replace(/[^a-z0-9áéíóúüñ'-]+/g,'');return b?(q?b+'__q':b):'';}
    function norm(s){return String(s).trim().toLowerCase().replace(/\s+/g,' ');}
    /* mesma regra do sent_hash(): SHA-1 (UTF-8) do texto normalizado, 10 primeiros hex */
    function sha10(s){var n=norm(s);if(hashes[n])return Promise.resolve(hashes[n]);
      try{return crypto.subtle.digest('SHA-1',new TextEncoder().encode(n)).then(function(d){var h=[].map.call(new Uint8Array(d),function(b){return('0'+b.toString(16)).slice(-2);}).join('').slice(0,10);hashes[n]=h;return h;});}catch(e){return Promise.reject(e);}}
    function url(kind,acc,name){return HOST+'/'+kind+'/'+acc+'/'+name+'.mp3';}
    function stop(){seq++;busyTo=0;try{if(cur){cur.onended=null;cur.stop(0);}}catch(e){}cur=null;try{if(W.speechSynthesis)W.speechSynthesis.cancel();}catch(e){}}
    function load(u){
      if(buf[u])return buf[u];if(miss[u])return Promise.reject(new Error('miss'));
      var c=actx();if(!c)return Promise.reject(new Error('no ctx'));
      buf[u]=fetch(u,{mode:'cors'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.arrayBuffer();})
        .then(function(ab){return new Promise(function(ok,no){var p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no);});})
        .catch(function(e){delete buf[u];miss[u]=1;throw e;});
      return buf[u];}
    function tts(text,acc){busyTo=0;try{var S=W.speechSynthesis;if(!S)return;S.cancel();var u=new SpeechSynthesisUtterance(String(text));u.lang=lang(acc);S.speak(u);}catch(e){}}
    /* tempos das palavras de pronuncia dupla dentro das frases: {hash:{palavra:[inicio,duracao]}} (so ingles) */
    function times(acc){if(!het[acc])het[acc]=isEs()?Promise.resolve({}):fetch(HOST+'/t/'+acc+'/het.json',{mode:'cors'}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){delete het[acc];return {};});return het[acc];}
    function play(b,off,dur){var c=actx();if(!c)return false;var s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=1;s.connect(g);g.connect(c.destination);cur=s;LEO.quiet();busyTo=Date.now()+(off!=null?dur+.1:b.duration)*1000+250;
      if(off!=null){var a=Math.max(0,off-.04);s.start(0,a,Math.min(b.duration-a,dur+.1));}else s.start(0);return true;}
    /* palavra de pronuncia dupla: acha a frase da questao que a contem e toca so o trecho dela */
    function hetero(word,acc,my){var w=word.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,'');if(isEs()||!HET[w]||!ctx)return Promise.reject(0);
      var cs=candidates(ctx.root,ctx.it,null).filter(function(s){return (' '+s.toLowerCase().replace(/[^a-z' ]+/g,' ')+' ').indexOf(' '+w+' ')>=0;});
      return times(acc).then(function(t){
        /* "lives" verbo (He/She lives) sem frase gravada na questao: usa o trecho de uma frase fixa; substantivo (our lives) fica no audio da palavra */
        if(w==='lives'&&!/\b(my|your|his|her|its|our|their|people.s|of|the|many|nine|everyday|own|working)\s+lives\b/i.test(ctx.root.textContent+' '+(ctx.it.shown||'')))cs.push('The king lives in a palace.');
        var i=0,next=function(){if(i>=cs.length)return Promise.reject(0);
        return sha10(cs[i++]).then(function(h){var e=t[h]&&t[h][w];if(!e)return next();return load(url('s',acc,h)).then(function(b){if(my===seq)play(b,e[0],e[1]);});});};return next();});}
    /* toca um texto: 1 palavra -> /w/, mais de uma palavra -> /s/ (hash); falhou -> speechSynthesis */
    function say(text,acc,delay){
      text=String(text||'').replace(/\s+/g,' ').trim();if(!text||!sndOn())return;
      acc=acc||accent();stop();var my=seq,multi=text.split(' ').length>1;
      var fin=function(p){p.then(function(b){if(my!==seq)return;if(!play(b))tts(text,acc);},function(){if(my===seq)tts(text,acc);});};
      var go=function(){if(my!==seq)return;
        if(!multi)hetero(text,acc,my).catch(function(){if(my!==seq)return;var sl=slug(text);if(!sl)return tts(text,acc);fin(load(url('w',acc,sl)));});
        else sha10(text).then(function(h){if(my!==seq)return;fin(load(url('s',acc,h)));},function(){if(my===seq)tts(text,acc);});};
      if(delay)setTimeout(go,delay);else go();}
    /* pre-carrega so os chips da questao atual (palavras de ~5-8 KB cada) */
    function preload(root){try{if(!sndOn()||!actx())return;var acc=accent(),seen={};times(acc);
      [].forEach.call(root.querySelectorAll('.dz-q .chip,.dz-q .wd,.dz-q .opt,.dz-q .cho,.dz-q .pk button'),function(n){if(n.closest&&n.closest(BAD))return;var t=lab(n);if(!t||t.split(' ').length>1||seen[t])return;seen[t]=1;var sl=slug(t);if(sl)load(url('w',acc,sl)).catch(function(){});});}catch(e){}}
    /* texto do botao sem a letra da opcao: "a) gustan" e o circulo com a letra das listas de ligar */
    function lab(n){var o='';[].forEach.call(n.childNodes,function(c){if(!(c.tagName==='B'&&n.parentNode&&n.parentNode.classList&&n.parentNode.classList.contains('pk')))o+=c.textContent||'';});return o.replace(/\s+/g,' ').trim().replace(/^[A-Ja-j]\)\s+/,'');}
    /* texto do toque: .chip .wd .opt .cho e as listas de ligar (ignora ditados, audio e botoes de remover) */
    function tapText(t){if(!t||!t.closest||t.closest(BAD))return null;var n=t.closest('.chip,.wd,.opt,.cho,.pk button');if(!n||n.matches(BAD)||n.querySelector('.audio,audio'))return null;var s=lab(n);return s&&s.length<80&&!/^Picture \d+$/.test(s)?s:null;}
    /* frase inteira da questao, lida da tela depois de travada (so quando acertou) */
    function domText(n){var o='';(function w(x){[].forEach.call(x.childNodes,function(c){
      if(c.nodeType===3)o+=c.nodeValue;else if(c.nodeType===1){var tg=c.tagName;
        if(tg==='INPUT'||tg==='TEXTAREA'){if(!(c.parentNode&&c.parentNode.querySelector&&c.parentNode.querySelector('.dz-blank')))o+=' '+c.value+' ';}
        else if(tg==='SELECT'){o+=' '+(c.selectedOptions&&c.selectedOptions[0]?c.selectedOptions[0].text:'')+' ';}
        else if(c.classList&&c.classList.contains('dz-blank'))o+=' '+c.textContent+' ';
        else w(c);}});})(n);
      return o.replace(/\s+([.,;:!?])/g,'$1').replace(/\s+/g,' ').trim();}
    /* pergunta com ___ + resposta certa = frase completa (mesma regra da funcao audio-list, que monta a lista do gerador) */
    function filled(q,a){q=String(q||'').replace(/\[[^\]]*\]|\([^)]*\)/g,' ');a=String(a||'').replace(/\s+/g,' ').trim();
      var B=/_{2,}/g,n=(q.match(B)||[]).length;if(!n||!a||/^ok$/i.test(a))return '';
      if(n===1&&/[.?!]$/.test(a)&&a.split(' ').length>2)return '';
      var p=n===1?[a]:a.split(/\s*(?:\.{3}|\u2026|\/)\s*/);if(p.length!==n)return '';
      var t=q.split(/\n|\s[\u2014\u2013]\s/).filter(function(l){return /_{2,}/.test(l);}).join(' ')
        .replace(/(^|[\s'"\u2018\u201c])[A-Z]:\s/g,'$1 ').replace(/[\u201c\u201d\u2018"]/g,' ').replace(/(^|\s)['\u2019]+/g,'$1').replace(/([.?!,])['\u2019]+/g,'$1').replace(/['\u2019](?=\s|$)/g,'');
      var s=t.match(/[^.?!]+[.?!]*\s*/g)||[t],k=s.filter(function(x){return /_{2,}/.test(x);}).join('');
      if(!/[a-z\u00e0-\u00ff]/i.test(k.replace(B,'')))return '';
      var i=0;k=k.replace(B,function(){return ' '+p[i++]+' ';});if(i!==n||/_{2,}/.test(k))return '';
      k=k.replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/([.?!])\1+$/,'$1').replace(/^[\s,;:.\-\u2013\u2014]+/,'').trim();
      return k.split(' ').length>1&&k.length<=180?k.charAt(0).toUpperCase()+k.slice(1):'';}
    /* frase propria do exercicio (say): limpa parenteses, travessao, barra e espacos. MESMA regra da funcao audio-list */
    function sayFix(s){return String(s||'').replace(/\s*\([^)]*\)/g,'').replace(/\s+\u2014\s+/g,' ').replace(/([a-z])\/([a-z])/gi,'$1 or $2').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/([.?!])\1+$/,'$1').trim();}
    /* perguntas da gramatica sem frase pela regra acima: "OK" = a propria frase; "slow/slowly" = a frase com a palavra certa; senao, pergunta + resposta. MESMA regra da funcao audio-list */
    function whole(q,a,opts){q=String(q||'').replace(/\s+/g,' ').trim();a=String(a||'').replace(/\s+/g,' ').trim();if(!q||!a)return '';
      var n=(q.match(/_{2,}/g)||[]).length,t='';if(n&&a.indexOf(' ')>0)return '';
      if(n===1)t=/^ok$/i.test(a)?q.replace(/_{2,}/,' '):q.replace(/\s[\u2014\u2013]\s(?=_)/,' ').replace(/_{2,}/,function(){return a;}).replace(/([.?!])[.]/g,'$1');
      else if(!n){var best='';(opts||[]).forEach(function(o){o=String(o).replace(/\s+/g,' ').trim();if(!o||o===a)return;[a+'/'+o,a+' / '+o,o+'/'+a,o+' / '+a].forEach(function(p){var i=q.toLowerCase().indexOf(p.toLowerCase());
          if(i>=0&&p.length>best.length&&!/[a-z]/i.test(q.charAt(i-1))&&!/[a-z]/i.test(q.charAt(i+p.length)))best=p;});});
        if(best){var k=q.toLowerCase().indexOf(best.toLowerCase());t=q.slice(0,k)+a+q.slice(k+best.length);}}
      t=t.replace(/["\u201c\u201d]/g,' ').replace(/(^|\s)['\u2018\u2019]+/g,'$1').replace(/([.?!,])['\u2019]+/g,'$1').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
      return t.split(' ').length>1&&t.length<=180?t:'';}
    var LET=/^[A-Ja-j]\)\s+/;
    function candidates(root,it,r){var out=[],sy=it&&(it.say!=null?it.say:it._say);
      if(sy!=null){try{sy=sayFix(typeof sy==='function'?sy():sy);}catch(e){sy='';}return sy.split(' ').length>1?[sy]:[];}
      var add=function(s){s=String(s||'').replace(/\s+/g,' ').trim().replace(LET,'');if(s&&s.split(' ').length>1&&!/_{2,}/.test(s)&&out.indexOf(s)<0)out.push(s);};
      if(r&&r.model)try{var lq=root.querySelector('.dz-q legend.q, .dz-q legend, .dz-q .q');if(lq&&!lq.querySelector('.cloze,input,select')){var ma=String(r.model).replace(LET,'');add(filled(lq.textContent,ma)||whole(lq.textContent,ma,[].map.call(root.querySelectorAll('.dz-q .opt'),function(l){return (l.textContent||'').trim().replace(LET,'');})));}}catch(e){}
      if(r&&r.model)add(r.model);
      var a=it&&it.ans;if(a)[].concat(a).forEach(function(x){add(x);});
      try{var cl=root.querySelector('.dz-q .cloze, .dz-bub .cloze');if(cl)add(domText(cl));
        var ar=root.querySelector('.dz-q .area');if(ar){add([].map.call(ar.querySelectorAll('.chip'),function(c){return c.textContent;}).join(' '));}}catch(e){}
      return out;}
    /* acertou: toca a frase inteira (tenta cada candidata; se nenhuma existir, le a primeira com speechSynthesis) */
    /* modo da frase ao acertar: auto (so na primeira vez que a frase e acertada neste aparelho) ou btn (so pelo botao) */
    function sentMode(){try{return localStorage.getItem('bl-sent-mode')==='btn'?'btn':'auto';}catch(e){return 'auto';}}
    function seenGet(){try{var a=JSON.parse(localStorage.getItem('bl-sent-seen')||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
    function seenAdd(h){try{var a=seenGet();a.push(h);localStorage.setItem('bl-sent-seen',JSON.stringify(a.slice(-1500)));}catch(e){}}
    function sentence(root,it,r,delay,auto){try{if(!sndOn())return;var cs=candidates(root,it,r);if(!cs.length)return;
      var run=function(){var acc=accent();stop();var my=seq;busyTo=Date.now()+3500;
        var tryAt=function(i){if(my!==seq)return;if(i>=cs.length){if(W.__blVoxDebug)W.__blVoxDebug.push(cs[0]);return tts(cs[0],acc);}
          sha10(cs[i]).then(function(h){return load(url('s',acc,h));}).then(function(b){if(my!==seq)return;if(!play(b))tts(cs[0],acc);},function(){tryAt(i+1);});};
        setTimeout(function(){tryAt(0);},delay||0);};
      if(!auto){run();return;}
      if(sentMode()==='btn')return;
      sha10(cs[0]).then(function(h){if(seenGet().indexOf(h)>=0)return;seenAdd(h);run();},function(){});}catch(e){}}
    /* botao "Ouvir frase" da barra de acerto (so existe quando ha frase para ler) */
    function sentBtn(root,it,r){try{if(!sndOn()||!candidates(root,it,r).length)return null;
      var b=el('button','dz-sent');b.type='button';b.setAttribute('data-noi18n','');
      b.appendChild(svgIco('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',20));
      b.appendChild(D.createTextNode(['Hear sentence','Ouvir frase','Escuchar frase'][uix()]));
      b.addEventListener('click',function(e){e.stopPropagation();sentence(root,it,r,0,false);});return b;}catch(e){return null;}}
    /* linhas do menu: frase automatica / so pelo botao */
    function modeItems(){var NM=[['Automatic sentence','Sentence on button only'],['Frase automática','Frase só pelo botão'],['Frase automática','Frase solo con el botón']][uix()],MD=['auto','btn'],bs=[];
      var paint=function(){var m=sentMode();bs.forEach(function(b,k){var on=MD[k]===m;b.className='dz-mopt'+(on?' on':'');b.setAttribute('aria-checked',on?'true':'false');});};
      MD.forEach(function(md,k){var b=el('button','dz-mopt');b.type='button';b.setAttribute('data-noi18n','');b.setAttribute('role','menuitemradio');b.setAttribute('aria-label',NM[k]);
        b.appendChild(svgIco(k?'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/>':'<path d="M8 5v14l11-7z"/>',20));
        var ck=svgIco('<path d="M5 12.5l4.5 4.5L19 7.5"/>',20);ck.setAttribute('class','ck');b.appendChild(ck);
        b.addEventListener('click',function(){try{localStorage.setItem('bl-sent-mode',md);}catch(x){}paint();stop();});bs.push(b);});
      paint();return bs;}
    /* aluno trocou o sotaque no menu: vale ja na questao da tela */
    function repick(root){stop();pick(lastG,lastK);var o=root.querySelector('.dz-vb');if(o)o.parentNode.replaceChild(badge(),o);preload(root);}
    /* questao atual (para achar a frase das palavras de pronuncia dupla) */
    function context(root,it){ctx=root?{root:root,it:it}:null;}
    return {busy:function(){try{if(W.speechSynthesis&&W.speechSynthesis.speaking)return true;}catch(e){}return Date.now()<busyTo;},es:isEs,accent:accent,pick:pick,badge:badge,context:context,say:say,stop:stop,preload:preload,tapText:tapText,sentence:sentence,sentBtn:sentBtn,modeItems:modeItems,repick:repick,slug:slug,sha10:sha10};
  })();

  /* ---------- styles ---------- */
  function css(){
    if(D.getElementById('bl-duo-css'))return;
    var s=el('style');s.id='bl-duo-css';
    s.textContent=
'.duo-cta{margin:0 0 16px;padding:12px 14px;border:1px solid var(--line,#bbb);border-radius:6px;background:var(--surface,#fff);display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}'+
'.duo-cta p{margin:0;flex:1 1 220px;min-width:0;color:var(--muted,#555);font-size:.95rem}'+
'#bl-duo{position:fixed;inset:0;z-index:99990;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#111);font-family:inherit}'+
'#bl-duo .dz-top{display:flex;align-items:center;gap:12px;padding:12px max(16px,env(safe-area-inset-right,0px)) 8px max(16px,env(safe-area-inset-left,0px));padding-top:max(12px,env(safe-area-inset-top,0px))}'+
'#bl-duo .dz-x,#bl-duo .dz-snd,#bl-duo .dz-help{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:var(--muted,#555);font-size:1.3rem;cursor:pointer;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0}'+
'#bl-duo .dz-x:focus-visible,#bl-duo .dz-snd:focus-visible,#bl-duo .dz-help:focus-visible,#bl-duo .dz-btn:focus-visible,#bl-duo .chip:focus-visible,#bl-duo .wd:focus-visible,#bl-duo .dz-undo:focus-visible{outline:3px solid var(--focus,var(--accent,#c9a13b));outline-offset:2px}'+
'#bl-duo.game .dz-vb{display:flex;justify-content:center;margin:2px 0 10px}#bl-duo.game .dz-vb span{display:inline-flex;align-items:center;gap:8px;max-width:100%;padding:6px 14px;border:2px solid #f5c542;border-radius:999px;background:var(--surface,#fffaf0);font:700 .82rem/1.1 system-ui,sans-serif;color:var(--ink,#14213d)}#bl-duo.game .dz-vb svg{flex:none;color:var(--gold-ink,#a07a1c)}#bl-duo.game .dz-vb img{flex:none;width:20px;height:14px;margin:0;max-height:none;object-fit:cover;border-radius:3px;background:none;box-shadow:0 0 0 1px rgba(0,0,0,.15)}#bl-duo.game .dz-vb b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#bl-duo .dz-hud-xp{flex:none;padding:4px 10px;border-radius:999px;background:var(--chip,rgba(201,161,59,.16));border:1px solid var(--line,#444);font:700 .78rem/1 system-ui,sans-serif;color:var(--gold-ink,var(--accent,#e4c06a));white-space:nowrap}'+
'#bl-duo .dz-rules ul{text-align:left;margin:10px 0 14px;padding-left:18px;display:grid;gap:8px;font-size:.92rem;line-height:1.45;color:var(--ink)}'+
'#bl-duo .dz-snd.off{opacity:.4}'+
'#bl-duo .dz-bar{flex:1;height:16px;border-radius:99px;background:var(--chip,#ddd);overflow:hidden}'+
'#bl-duo .dz-fill{height:100%;width:0;border-radius:99px;background:var(--ok,#1d7a36);transition:width .35s ease}'+
'#bl-duo .dz-main{flex:1;overflow:auto;padding:8px max(16px,env(safe-area-inset-right,0px)) 24px max(16px,env(safe-area-inset-left,0px))}'+
'#bl-duo .dz-in{max-width:640px;margin:0 auto;min-width:0}'+
'#bl-duo .dz-q img,#bl-duo .dz-pre img{display:block;max-width:100%;width:auto;height:auto;max-height:34vh;object-fit:contain;margin:0 auto 10px;background:#fff;border-radius:6px}'+
'#bl-duo .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}'+
'#bl-duo .pgrid .pcell{padding:4px}#bl-duo .pgrid .pcell img{width:100%;max-height:96px;aspect-ratio:1;margin:0 0 2px}'+
'#bl-duo .dz-q select,#bl-duo .dz-q input.txt{max-width:100%}'+
'#bl-duo .dz-lab{margin:6px 0 4px;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#555)}'+
'#bl-duo .dz-pre{margin:0 0 10px}'+
'#bl-duo .dz-pre .instr{margin:0 0 8px}'+
'#bl-duo.game .dz-nm{display:block;margin:0 0 3px;font:700 .76rem/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--gold-ink,var(--accent,#c99a0c))}'+
'#bl-duo.game .dz-scene.rev{flex-direction:row-reverse;margin-top:-4px}#bl-duo.game .dz-scene.rev .dz-bub::before{left:auto;right:-10px;border-right:0;border-left:10px solid var(--line,#bbb)}#bl-duo.game .dz-scene.rev .dz-bub::after{left:auto;right:-7px;border-right:0;border-left:8px solid var(--surface,#fff)}'+
'#bl-duo.game .dz-bub .cloze{margin:0;font-weight:700;font-size:1.15rem;line-height:1.35}'+
'#bl-duo.game .dz-pre .dz-gram{margin:8px 0 0;font-size:.78rem;font-weight:500;color:var(--mu,#8a93a8)}'+
'#bl-duo.game .dz-pre{margin:14px 0 4px;text-align:center}#bl-duo.game .dz-pre .instr{margin:0;font-weight:700;font-size:1.25rem;line-height:1.25;color:var(--ink,inherit)}#bl-duo.game .dz-pre .instr::after{content:"";display:block;width:50px;height:3px;margin:12px auto 0;border-radius:2px;background:#f5c542}'+
'#bl-duo .dz-q{margin-top:8px;font-size:1.1rem}'+
'#bl-duo .dz-q .q{font-size:1.3rem;line-height:1.3}'+
'#bl-duo .dz-foot{padding:14px max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));border-top:2px solid var(--line,#bbb);background:var(--bg,#fff)}'+
'#bl-duo .dz-foot.ok{background:var(--ok-bg,#e3efe5);border-color:var(--ok,#1d7a36)}'+
'#bl-duo .dz-foot.bad{background:var(--bad-bg,#f6e4e2);border-color:var(--bad,#9c2a22)}'+
'#bl-duo .dz-fbw{max-width:640px;margin:0 auto}'+
'#bl-duo .dz-fb{margin:0 0 12px}'+
'#bl-duo .dz-fb h3{margin:0 0 4px;font-size:1.25rem}'+
'#bl-duo .dz-foot.ok .dz-fb h3{color:var(--ok,#1d7a36)}'+
'#bl-duo .dz-foot.bad .dz-fb h3{color:var(--bad,#9c2a22)}'+
'#bl-duo .dz-fb p{margin:2px 0}'+
'#bl-duo .dz-fb .why-txt{margin:8px 0 0;padding:10px 12px;border-left:3px solid var(--accent,#c9a13b);background:var(--surface,#fff);color:var(--ink,#111)!important;border-radius:8px;font-size:.94rem;line-height:1.45}'+
'#bl-duo .dz-btn{display:block;width:100%;max-width:640px;margin:0 auto;min-height:52px;font:inherit;font-size:1.05rem;font-weight:700;letter-spacing:.03em;text-transform:uppercase;border-radius:12px;border:2px solid var(--accent,#111);background:var(--accent,#111);color:var(--accent-ink,#fff);cursor:pointer}'+
'#bl-duo .dz-btn:disabled{opacity:.4;cursor:not-allowed}'+
'#bl-duo .dz-foot.ok .dz-btn{background:var(--ok,#1d7a36);border-color:var(--ok,#1d7a36);color:#fff}'+
'#bl-duo .dz-foot.bad .dz-btn{background:var(--bad,#9c2a22);border-color:var(--bad,#9c2a22);color:#fff}'+
'#bl-duo .dz-end{max-width:640px;margin:8vh auto 0;text-align:center}'+
'#bl-duo .dz-end .em{font-size:4rem;line-height:1}'+
'#bl-duo .dz-end h2{margin:10px 0 6px;font-size:1.8rem}'+
'#bl-duo .dz-end p{margin:4px 0;color:var(--muted,#555)}'+
'#bl-duo .dz-end .big{font-size:1.4rem;color:var(--ink,#111)}'+
'#bl-duo .dz-pop{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,10,25,.7)}'+
'#bl-duo .dz-card{width:100%;max-width:380px;text-align:center;padding:22px 20px 20px;border-radius:20px;background:var(--surface,#fff);color:var(--ink,#111);border:2px solid var(--accent,#c9a233);box-shadow:0 20px 60px rgba(0,0,0,.45);animation:dz-in .35s ease-out both}'+
'#bl-duo .dz-xq .dz-lion{width:90px;animation:none}'+
'#bl-duo .dz-xq .dz-lion.leo-xq{width:auto;height:120px;max-width:none}'+
'#bl-duo .dz-xpb{height:12px;border-radius:99px;background:var(--chip,#ddd);margin:10px 0;overflow:hidden}#bl-duo .dz-xpb i{display:block;height:100%;border-radius:99px;background:#58cc02}'+
'#bl-duo .dz-card h2{margin:6px 0 4px;font-size:1.6rem}'+
'#bl-duo .dz-card p{margin:4px 0}#bl-duo .dz-card .big{font-size:1.2rem;font-weight:700}#bl-duo .dz-card .sv{font-size:.85rem;color:var(--muted,#555)}'+
'#bl-duo .dz-lion{width:150px;height:auto;max-width:60%;animation:dz-roar 1.6s ease-in-out .15s both;transform-origin:50% 80%}'+
'#bl-duo .dz-stars{font-size:2.2rem;letter-spacing:.1em;line-height:1.1}'+
'#bl-duo .dz-stars span{display:inline-block;opacity:0;animation:dz-star .45s ease-out both}'+
'#bl-duo .dz-stars .on{color:#e8b923;text-shadow:0 0 12px rgba(232,185,35,.6)}#bl-duo .dz-stars .off{color:var(--line,#bbb)}'+
'#bl-duo .dz-row{display:flex;flex-direction:column;gap:10px;margin-top:14px}'+
'#bl-duo .dz-row .dz-btn{max-width:none}#bl-duo .dz-ghost{background:transparent;color:var(--ink,#111)}'+
'@keyframes dz-in{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}'+
'@keyframes dz-roar{0%{transform:scale(.6)}25%{transform:scale(1.25) rotate(-4deg)}40%{transform:scale(1.2) rotate(4deg)}55%{transform:scale(1.25) rotate(-3deg)}75%{transform:scale(1.1)}100%{transform:scale(1)}}'+
'@keyframes dz-star{from{transform:scale(.2) rotate(-40deg);opacity:0}to{transform:none;opacity:1}}'+
'#bl-duo .dz-lives{flex:none;display:flex;gap:2px;align-items:center}'+
'#bl-duo .dz-life{position:relative;display:inline-block;width:30px;height:34px}'+
'#bl-duo .dz-life img{width:100%;height:100%;object-fit:contain;display:block;transition:filter .3s}'+
'#bl-duo .dz-life.gold img{animation:dz-glow 1.8s ease-in-out infinite}'+
'#bl-duo .dz-life.gold::after{content:"\\2726";position:absolute;top:-4px;right:-3px;font-size:.8rem;color:#fff3b0;text-shadow:0 0 6px #ffd54a;animation:dz-tw 1.6s ease-in-out infinite}'+
'#bl-duo .dz-life.gold:nth-child(2)::after{animation-delay:.5s}#bl-duo .dz-life.gold:nth-child(3)::after{animation-delay:1s}'+
'#bl-duo .dz-life .fire{position:absolute;inset:-4px -2px 0;display:none;align-items:flex-end;justify-content:center;color:#ff7b29;pointer-events:none}'+
'#bl-duo .dz-life .fire svg{width:24px;height:24px;fill:currentColor;stroke:#ffd54a;stroke-width:1.4}'+
'#bl-duo .dz-life.burn .fire{display:flex;animation:dz-flame .45s ease-in-out infinite alternate}'+
'#bl-duo .dz-life.burn img{filter:sepia(1) saturate(4) hue-rotate(-15deg) brightness(.9)}'+
'#bl-duo .dz-life.gain{animation:dz-pop .6s ease-out}'+
'#bl-duo .dz-pill{position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:4;padding:7px 18px;border-radius:99px;background:linear-gradient(#f7d46b,#e0a81c);color:#1a1405;font-weight:800;font-size:1rem;box-shadow:0 0 22px rgba(245,197,66,.6);pointer-events:none;opacity:0;white-space:nowrap}'+
'#bl-duo .dz-pill.on{animation:dz-pill 1.6s ease-out both}'+
'@keyframes dz-pill{0%{opacity:0;transform:translateX(-50%) scale(.6)}15%{opacity:1;transform:translateX(-50%) scale(1.12)}30%{transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1)}}'+
'#bl-duo .dz-xp{margin:2px 0 0;font-weight:700;color:#c99a0c}'+
'#bl-duo .dz-lvl{margin:10px auto 0;max-width:260px;font-weight:700}#bl-duo .dz-lvl i{display:block;height:6px;border-radius:3px;background:var(--chip,#ddd);margin-top:5px;overflow:hidden}#bl-duo .dz-lvl i b{display:block;height:100%;background:#e8b923}'+
'#bl-duo .dz-combo{max-width:640px;margin:0 auto 6px;font-size:.8rem;color:var(--muted,#555);text-align:center}'+
'#bl-duo .dz-bank-hint{margin:8px 0 6px;font-size:.85rem;color:var(--muted,#555)}'+
'#bl-duo .dz-over .dz-lion{filter:none;animation:none}'+
'@keyframes dz-glow{0%,100%{filter:drop-shadow(0 0 2px rgba(255,200,60,.6)) brightness(1)}50%{filter:drop-shadow(0 0 8px rgba(255,215,90,.95)) brightness(1.2)}}'+
'@keyframes dz-tw{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}'+
'@keyframes dz-flame{from{transform:translateY(0) scale(1) rotate(-4deg)}to{transform:translateY(-3px) scale(1.15) rotate(4deg)}}'+
'@keyframes dz-pop{0%{transform:scale(.4)}60%{transform:scale(1.35)}100%{transform:scale(1)}}'+
'.dz-conf{position:fixed;top:-20px;width:10px;height:14px;border-radius:3px;pointer-events:none;z-index:99995;animation:dz-fall 2.6s ease-in forwards}'+
'@keyframes dz-fall{to{transform:translateY(110vh) rotate(540deg);opacity:.9}}'+
'#bl-duo.game .dz-bar{height:18px;position:relative;background:rgba(127,127,127,.28)}'+
'#bl-duo.game .dz-fill{position:relative;background:#58cc02}'+
'#bl-duo.game .dz-fill::after{content:"";position:absolute;left:8px;right:8px;top:4px;height:4px;border-radius:4px;background:rgba(255,255,255,.38)}'+
'#bl-duo.game .dz-scene{display:flex;align-items:center;gap:14px;margin:6px 0 16px}'+
'#bl-duo.game .dz-peep .pf{width:100%;height:100%;transform-origin:50% 100%}#bl-duo.game .dz-peep .pf img{transform-origin:50% 100%}'+
'@keyframes dzf-bob{0%{transform:translateY(0)}50%{transform:translateY(-3px)}100%{transform:translateY(0)}}#bl-duo.game .dz-peep img.go.m-bob{animation:dzf-bob 3.2s ease-in-out 1 both}'+
'@keyframes dzf-breathe{0%{transform:scale(1,1)}50%{transform:scale(1.015,1.03)}100%{transform:scale(1,1)}}#bl-duo.game .dz-peep img.go.m-breathe{animation:dzf-breathe 3.6s ease-in-out 1 both}'+
'@keyframes dzf-tilt{0%{transform:rotate(0)}30%{transform:rotate(-5deg)}70%{transform:rotate(-5deg)}100%{transform:rotate(0)}}#bl-duo.game .dz-peep img.go.m-tilt{animation:dzf-tilt 3.4s ease-in-out 1 both}'+
'@keyframes dzf-sway{0%{transform:rotate(0)}25%{transform:rotate(-2deg)}75%{transform:rotate(2deg)}100%{transform:rotate(0)}}#bl-duo.game .dz-peep img.go.m-sway{animation:dzf-sway 3.8s ease-in-out 1 both}'+
'@keyframes dzf-nod{0%{transform:rotate(0)}20%{transform:rotate(3deg) translateY(1px)}40%{transform:rotate(0)}60%{transform:rotate(3deg) translateY(1px)}80%{transform:rotate(0)}100%{transform:rotate(0)}}#bl-duo.game .dz-peep img.go.m-nod{animation:dzf-nod 2.8s ease-in-out 1 both}'+
'@keyframes dzf-hop{0%{transform:translateY(0)}15%{transform:translateY(-6px)}30%{transform:translateY(0)}38%{transform:translateY(-2px)}46%{transform:translateY(0)}100%{transform:translateY(0)}}#bl-duo.game .dz-peep img.go.m-hop{animation:dzf-hop 2.6s ease-in-out 1 both}'+
'@keyframes dzf-pant{0%{transform:translateY(0)}25%{transform:translateY(-1.5px)}50%{transform:translateY(0)}75%{transform:translateY(-1.5px)}100%{transform:translateY(0)}}#bl-duo.game .dz-peep img.go.m-pant{animation:dzf-pant 1.4s ease-in-out 1 both}'+
'@keyframes dzf-wiggle{0%{transform:rotate(0)}10%{transform:rotate(3deg)}20%{transform:rotate(-3deg)}30%{transform:rotate(2deg)}40%{transform:rotate(-1deg)}50%{transform:rotate(0)}100%{transform:rotate(0)}}#bl-duo.game .dz-peep img.go.m-wiggle{animation:dzf-wiggle 2.6s ease-in-out 1 both}'+
'@keyframes dzf-peck{0%{transform:rotate(0)}20%{transform:rotate(6deg) translateY(2px)}30%{transform:rotate(0)}45%{transform:rotate(6deg) translateY(2px)}55%{transform:rotate(0)}100%{transform:rotate(0)}}#bl-duo.game .dz-peep img.go.m-peck{animation:dzf-peck 2.8s ease-in-out 1 both}'+
'@keyframes dzf-float{0%{transform:translateY(0) rotate(0)}25%{transform:translateY(-3px) rotate(1.5deg)}75%{transform:translateY(-1px) rotate(-1.5deg)}100%{transform:translateY(0) rotate(0)}}#bl-duo.game .dz-peep img.go.m-float{animation:dzf-float 4s ease-in-out 1 both}'+
'@keyframes dzf-groove{0%{transform:translateY(0)}12.5%{transform:translateY(-2px)}25%{transform:translateY(0)}37.5%{transform:translateY(-2px)}50%{transform:translateY(0)}62.5%{transform:translateY(-2px)}75%{transform:translateY(0)}87.5%{transform:translateY(-2px)}100%{transform:translateY(0)}}#bl-duo.game .dz-peep img.go.m-groove{animation:dzf-groove 1.8s ease-in-out 1 both}'+
'html.fx-off #bl-duo .dz-peep img.go,html.gx-lite #bl-duo .dz-peep img.go{animation:none!important}'+
'#bl-duo.game .dz-peep{flex:none;width:84px;height:84px;border-radius:18px;overflow:hidden;border:3px solid #e8b923;box-shadow:0 4px 0 #a8820f;background:#e9e2cf}'+
'#bl-duo.game .dz-peep img{width:100%;height:100%;display:block;object-fit:cover;max-height:none;margin:0;background:none;border-radius:0}'+
'#bl-duo.game .dz-q .chip.on{border-color:#f5c542;background:rgba(245,197,66,.18)}'+
'#bl-duo.game .dz-q.fix{display:flex;flex-direction:column;gap:8px}#bl-duo.game .dz-q.fix .dz-wrong{margin:0;text-align:center;font-size:1.3rem;padding:12px 14px;border:2px solid #7a3a4a;border-radius:14px;background:rgba(122,58,74,.25);color:var(--ink,#fff)}#bl-duo.game .dz-q.fix .dz-wrong em{font-style:normal;color:#ff6b6b;border-bottom:3px solid #ff6b6b}#bl-duo.game .dz-q.fix .dz-arrow{text-align:center;color:var(--muted,#9fb0d6);font-size:1.3rem;line-height:1}'+
'#bl-duo.game .dz-bank.fix{display:flex;flex-direction:column;gap:8px;min-height:0}#bl-duo.game .dz-bank.fix .area{order:1;min-height:90px;border:2px solid #f5c542;border-radius:14px;padding:10px;margin:0;align-content:center}#bl-duo.game .dz-bank.fix .dz-undo{order:2;align-self:flex-end;min-height:44px;padding:0 14px;border:2px solid var(--line,#2b4a8c);border-radius:12px;background:transparent;color:#f5c542;font:inherit;font-size:.9rem}#bl-duo.game .dz-bank.fix .pool{order:3;margin:14px 0 0;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}#bl-duo.game .dz-bank.fix .chip{min-height:48px;font-size:1.15rem;border-radius:14px;padding:10px 18px}'+
'#bl-duo.game .wdrow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;margin:8px 0;padding:20px 12px;border:2px solid var(--line,#2b4a8c);border-radius:16px;background:var(--surface,#142a5c)}'+
'#bl-duo.game .wdrow .wd{font-size:1.4rem;line-height:1.2;padding:10px 14px;min-height:50px;border-radius:12px;border:2px solid transparent;background:transparent;color:var(--ink,#fff)}#bl-duo.game .wdrow .wd.x{background:rgba(122,58,74,.45);border-color:#c0505f;text-decoration:line-through;text-decoration-thickness:2px}'+
'#bl-duo.game .wdhint{text-align:center;font-size:.98rem;margin:2px 0 4px;color:var(--muted,#9fb0d0)}#bl-duo.game .wdbox{margin-top:10px}#bl-duo.game .wdlab{display:block;text-align:center;font-weight:700;margin:0 0 10px}'+
'#bl-duo.game .wdbox .pool{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}#bl-duo.game .wdbox .chip{font-size:1.2rem;padding:12px 18px;min-height:50px;border-radius:14px}#bl-duo.game .wdbox .chip.on{background:#f5c542;color:#1a1405;border-color:#f5c542}#bl-duo.game .wdbox .chip.del{border-style:dashed}'+
'#bl-duo.game .wdalt{display:block;margin:14px auto 0;font-size:.85rem;opacity:.8}'+
'#bl-duo.game .dz-q.fix .cloze{margin:0;padding:22px 16px;border:2px solid var(--line,#2b4a8c);border-radius:16px;background:var(--surface,#142a5c);text-align:center;font-size:1.5rem;line-height:2.1;color:var(--ink,#fff)}#bl-duo.game .dz-q.fix .dz-bl{display:inline-block;min-width:80px;min-height:36px;height:auto;line-height:1.45;white-space:normal;padding:2px 6px;box-sizing:border-box;vertical-align:middle;border-bottom:3px solid #f5c542;background:rgba(245,197,66,.12);border-radius:8px 8px 0 0;color:transparent;margin:0 4px}#bl-duo.game .dz-q.fix .dz-bw{font-size:1.3rem}'+
'#bl-duo.game .dz-chip{display:inline-block;align-self:flex-start;margin:0 0 8px;padding:3px 10px;border:1px solid var(--line,#bbb);border-radius:10px;background:var(--surface,#fff);font:700 .76rem/1.3 system-ui,sans-serif;letter-spacing:.07em;color:var(--mu,#667)}'+
'#bl-duo.game .dz-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
'#bl-duo.game .dz-bub{position:relative;flex:1;min-width:0;border:2px solid var(--line,#bbb);border-radius:16px;padding:10px 14px;background:var(--surface,#fff)}'+
'#bl-duo.game .dz-bub::before{content:"";position:absolute;left:-10px;top:50%;margin-top:-8px;border:8px solid transparent;border-right:10px solid var(--line,#bbb);border-left:0}'+
'#bl-duo.game .dz-bub::after{content:"";position:absolute;left:-7px;top:50%;margin-top:-6px;border:6px solid transparent;border-right:8px solid var(--surface,#fff);border-left:0}'+
'#bl-duo.game .dz-bub b{display:block;font-size:1.15rem;line-height:1.25}#bl-duo.game .dz-bub .dz-lab{margin:3px 0 0;letter-spacing:.06em}'+
'#bl-duo.game .dz-foot{border-top:0;box-shadow:0 -2px 0 var(--line,#bbb)}'+
'#bl-duo.game .dz-foot.ok{box-shadow:none}#bl-duo.game .dz-foot.bad{box-shadow:none}'+
'#bl-duo.game .dz-foot.ok{background:rgba(88,204,2,.14)}#bl-duo.game .dz-foot.bad{background:rgba(255,91,91,.14)}'+
'#bl-duo.game .dz-fb h3{display:flex;align-items:center;gap:10px;font-size:1.4rem}'+
'#bl-duo .dz-ic{display:none}#bl-duo.game .dz-ic{display:inline-flex;flex:none;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:1.05rem}'+
'#bl-duo.game .dz-foot.ok .dz-ic{background:#58cc02}#bl-duo.game .dz-foot.bad .dz-ic{background:#ff5b5b}'+
'#bl-duo.game .dz-foot.ok .dz-fb h3{color:var(--ok,#58cc02)}#bl-duo.game .dz-foot.bad .dz-fb h3{color:var(--bad,#ff5b5b)}#bl-duo.game .dz-foot.bad .dz-fb p{color:var(--ink,#f2f5fa)}'+
'#bl-duo.game .dz-btn{border-radius:16px;border-width:0 0 5px;border-style:solid;border-color:rgba(0,0,0,.35);min-height:54px;letter-spacing:.07em}'+
'#bl-duo.game .dz-btn:active:not(:disabled){transform:translateY(3px);border-bottom-width:2px}'+
'#bl-duo.game .dz-foot.ok .dz-btn{background:#58cc02;border-color:#3f9a00;color:#0b2a00}'+
'#bl-duo.game .dz-foot.bad .dz-btn{background:#ff5b5b;border-color:#c23b3b;color:#3a0b0b}'+
'#bl-duo.game .dz-hero{display:flex;align-items:center;justify-content:center;gap:16px;margin:2px 0 6px}'+
'#bl-duo.game .dz-fam{position:relative;width:112px;height:112px;border-radius:22px;border:3px solid #e8b923;box-shadow:0 5px 0 #a8820f;background:#e9e2cf;animation:dz-bounce 1.1s ease-in-out infinite}'+
'#bl-duo.game .dz-fam img{width:100%;height:100%;object-fit:cover;display:block;border-radius:18px}'+
'#bl-duo.game .dz-fam .dz-cl{position:absolute;bottom:-8px;font-size:1.7rem;animation:dz-clap .5s ease-in-out infinite alternate}'+
'#bl-duo.game .dz-fam .dz-cl.l{left:-14px}#bl-duo.game .dz-fam .dz-cl.r{right:-14px;animation-delay:.25s;transform:scaleX(-1)}'+
'#bl-duo.game .dz-medal{animation:dz-drop .9s cubic-bezier(.3,1.6,.5,1) .2s both;transform-origin:50% 0}'+
'#bl-duo.game .dz-flagrow{display:flex;justify-content:center;margin:0 0 12px}'+
'#bl-duo.game .dz-flagw{display:flex;align-items:flex-start}#bl-duo.game .dz-pole{width:4px;height:74px;border-radius:2px;background:#b9b09a}'+
'#bl-duo.game .dz-flag{width:104px;height:64px;position:relative;overflow:hidden;transform-origin:0 50%;animation:dz-wave 1.5s ease-in-out infinite;box-shadow:0 2px 6px rgba(0,0,0,.35)}'+
'#bl-duo.game .dz-flag img{width:100%;height:100%;object-fit:cover;display:block;max-height:none;margin:0;background:none;border-radius:0}'+
'#bl-duo.game .dz-flag::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0,rgba(255,255,255,.28) 14px,rgba(0,0,0,.2) 28px,rgba(255,255,255,0) 40px);background-size:80px 100%;animation:dz-ripple 1.1s linear infinite}'+
'#bl-duo.game .dz-fw{position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none}'+
'.dz-say{margin:6px 6px 0;padding:8px 12px;border-radius:14px;background:#fff;color:#10224a;font-weight:600;font-size:.92rem;line-height:1.35;position:relative}#bl-duo.game .dz-say::before{content:"";position:absolute;top:-6px;left:50%;margin-left:-6px;border:6px solid transparent;border-top:0;border-bottom-color:#fff}'+
'.dz-halo{position:fixed;z-index:99995;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,213,74,0) 40%,rgba(255,213,74,.55) 58%,rgba(255,213,74,0) 72%)}'+
'.dz-tw{position:fixed;z-index:99997;pointer-events:none;font-size:1.4rem;color:#ffe27a;text-shadow:0 0 8px #ffd54a;opacity:0}'+
'.dz-flyav .dz-sh{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none}.dz-flyav .dz-sh i{position:absolute;top:-20%;left:-70%;width:45%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);transform:rotate(20deg)}'+
'.dz-flyav{position:fixed;z-index:99996;margin:0;pointer-events:none;border-radius:50%;overflow:visible}'+
'.dz-spark{position:fixed;z-index:99997;pointer-events:none;font-size:1.6rem;color:#fff3b0;text-shadow:0 0 10px #ffd54a,0 0 20px #ffb300;opacity:0;animation:dz-sp 1.3s ease-out both}'+
'#bl-duo .dz-blank{display:inline}#bl-duo .dz-bl{display:inline-block;min-width:2.2em;margin:0 2px;color:#a89968;letter-spacing:1px}#bl-duo .dz-bw{font:inherit;font-weight:700;color:#10224a;background:#efe7cf;border:0;border-bottom:3px solid #c9a23a;border-radius:6px;padding:0 8px;margin:0 2px;cursor:pointer}#bl-duo .dz-bw:disabled{cursor:default}'+
'@keyframes dz-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}'+
'@keyframes dz-clap{from{transform:rotate(-14deg) scale(.9)}to{transform:rotate(14deg) scale(1.15)}}'+
'#bl-duo.game .dz-fam .dz-cl.r{animation-name:dz-clapr}@keyframes dz-clapr{from{transform:scaleX(-1) rotate(-14deg) scale(.9)}to{transform:scaleX(-1) rotate(14deg) scale(1.15)}}'+
'@keyframes dz-drop{from{transform:translateY(-70px) rotate(-25deg) scale(.4);opacity:0}to{transform:none;opacity:1}}'+
'@keyframes dz-ripple{to{background-position:80px 0}}'+
'@keyframes dz-wave{0%,100%{transform:perspective(220px) rotateY(-9deg) skewY(-2deg)}50%{transform:perspective(220px) rotateY(9deg) skewY(2deg)}}'+
'@keyframes dz-sp{0%{opacity:0;transform:translate(0,0) scale(.3) rotate(0)}30%{opacity:1}100%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(1.3) rotate(200deg)}}'+
'#bl-duo.game .dz-q .opt,#bl-duo.game .dz-q .chip,#bl-duo.game .dz-q button.cho,#bl-duo.game .dz-q .pcell{animation:dz-casc .38s cubic-bezier(.3,1.5,.5,1) both}'+
'#bl-duo.game .dz-q .opt:nth-child(2),#bl-duo.game .dz-q .chip:nth-child(2),#bl-duo.game .dz-q .pcell:nth-child(2){animation-delay:.06s}#bl-duo.game .dz-q .opt:nth-child(3),#bl-duo.game .dz-q .chip:nth-child(3),#bl-duo.game .dz-q .pcell:nth-child(3){animation-delay:.12s}#bl-duo.game .dz-q .opt:nth-child(4),#bl-duo.game .dz-q .chip:nth-child(4),#bl-duo.game .dz-q .pcell:nth-child(4){animation-delay:.18s}#bl-duo.game .dz-q .opt:nth-child(n+5),#bl-duo.game .dz-q .chip:nth-child(n+5),#bl-duo.game .dz-q .pcell:nth-child(n+5){animation-delay:.24s}'+
'#bl-duo.game .dz-q .opt,#bl-duo.game .dz-q .chip,#bl-duo.game .dz-q button.cho{border-bottom-width:4px;transition:transform .08s}#bl-duo.game .dz-q .opt:active,#bl-duo.game .dz-q .chip:active,#bl-duo.game .dz-q button.cho:active{transform:translateY(3px);border-bottom-width:1px}'+
'#bl-duo.game .dz-q .opt.dz-right,#bl-duo.game .dz-q .chip.dz-right,#bl-duo.game .dz-q button.cho.dz-right,#bl-duo.game .dz-q .pk button.dz-right,#bl-duo.game .dz-q .wdrow .wd.dz-right{border-color:#58cc02;background:#2e7d12;color:#fff;box-shadow:0 3px 0 #1f5a0c}#bl-duo.game .dz-q .opt.dz-wrongpick,#bl-duo.game .dz-q .chip.dz-wrongpick,#bl-duo.game .dz-q button.cho.dz-wrongpick,#bl-duo.game .dz-q .pk button.dz-wrongpick,#bl-duo.game .dz-q .wdrow .wd.dz-wrongpick{border-color:#d94242;background:#7a2430;color:#fff;box-shadow:0 3px 0 #561a22;animation:dz-shk .34s ease-out}#bl-duo.game .dz-q .opt.dz-dim,#bl-duo.game .dz-q .chip.dz-dim,#bl-duo.game .dz-q button.cho.dz-dim,#bl-duo.game .dz-q .pk button.dz-dim{opacity:.48}'+
'#bl-duo.game .dz-q .opt.dz-right::after,#bl-duo.game .dz-q .pk button.dz-right::after{content:"\\2713";margin-left:auto;padding-left:8px;font-weight:900}#bl-duo.game .dz-q .opt.dz-wrongpick::after,#bl-duo.game .dz-q .pk button.dz-wrongpick::after{content:"\\2715";margin-left:auto;padding-left:8px;font-weight:900}'+
'#bl-duo.game .dz-q .dz-ans-ok{border-color:#58cc02!important;background:rgba(88,204,2,.14)!important;box-shadow:0 0 0 2px rgba(88,204,2,.35)}#bl-duo.game .dz-q .dz-ans-bad{border-color:#d94242!important;background:rgba(217,66,66,.14)!important;box-shadow:0 0 0 2px rgba(217,66,66,.3);animation:dz-shk .34s ease-out}'+
'#bl-duo .dz-model-box{margin:6px 0 0;padding:8px 12px;border-radius:10px;border:1.5px solid var(--bad,#d94242);background:var(--surface,#fff);color:var(--ink,#111)!important;font-size:.96rem;line-height:1.4}#bl-duo .dz-model-box b{color:var(--ok,#1d7a36);font-weight:800}@keyframes dz-shk{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'+
'#bl-duo.game .dz-undo{display:block;width:max-content;margin:10px 0 0 auto;min-height:40px;padding:0 14px;border:2px solid var(--line,#2b4a8c);border-radius:12px;background:transparent;color:#f5c542;font:inherit;font-size:.9rem}#bl-duo.game .dz-bank.fix .dz-undo{margin:0;align-self:flex-end}'+
'#bl-duo.game .dz-peep{animation:dz-casc .45s cubic-bezier(.3,1.5,.5,1) both}'+
'#bl-duo.game .dz-foot.ok .dz-fb,#bl-duo.game .dz-foot.bad .dz-fb{animation:dz-up .3s ease-out both}'+
'#bl-duo.game .dz-foot.ok .dz-ic{animation:dz-pop .5s ease-out}'+
/* light Game Mode look (cream page, white cards, gold selection, green CHECK) */
':root[data-theme="light"] #bl-duo.game{--bg:#faf8f3;--card:#fff;--surface:#fff;--ink:#14213d;--muted:#4a5472;--mu:#7a8299;--line:#e4dfd2;--chip:#fbf3dc;--accent:#c9a13b;--accent-ink:#14213d;--ok:#2f6d00;--ok-bg:#e3f6cf;--bad:#c23b3b;--bad-bg:#fde6e3;--warn:#a07a1c;color-scheme:light}'+
'#bl-duo.game .dz-btn{background:#58cc02;border-color:#46a302;color:#0b1733}'+
'#bl-duo.game .dz-foot.ok .dz-btn{background:#58cc02;border-color:#46a302;color:#0b1733}'+
':root[data-theme="light"] #bl-duo.game .dz-btn,:root[data-theme="light"] #bl-duo.game .dz-foot.ok .dz-btn,:root[data-theme="light"] #bl-duo.game .dz-foot.bad .dz-btn{color:#fff}'+
':root[data-theme="light"] #bl-duo.game .dz-foot.ok .dz-fb h3{color:#2f6d00}:root[data-theme="light"] #bl-duo.game .dz-foot.bad .dz-fb h3{color:#b3202a}:root[data-theme="light"] #bl-duo.game .dz-foot.bad .dz-fb p{color:#14213d}'+
':root[data-theme="light"] #bl-duo.game .dz-nm,:root[data-theme="light"] #bl-duo.game .dz-xp{color:#a07a1c}'+
':root[data-theme="light"] #bl-duo.game .dz-q .opt,:root[data-theme="light"] #bl-duo.game .dz-q .chip,:root[data-theme="light"] #bl-duo.game .dz-q select.inl{border-color:#d9d3c3}'+
':root[data-theme="light"] #bl-duo.game .dz-q .opt:not(.dz-right):not(.dz-wrongpick):has(input:checked),:root[data-theme="light"] #bl-duo.game .dz-q .chip.on:not(.dz-right):not(.dz-wrongpick){border-color:#c9a13b;background:#fbf3dc}'+
'#bl-duo .dz-logo{text-align:center;line-height:1;margin:0 0 12px}#bl-duo .dz-logo img{height:50px;display:block;margin:0 auto 6px;max-height:none;background:none;border-radius:0}#bl-duo .dz-logo b{display:block;font:700 1.15rem Georgia,"Noto Serif",serif;letter-spacing:.04em;color:var(--ink,#fff)}#bl-duo .dz-logo i{display:block;font:600 .6rem Arial,sans-serif;letter-spacing:.5em;padding-left:.5em;color:#e8506a;margin-top:4px;font-style:normal}#bl-duo .dz-logo u{display:block;width:120px;height:2px;background:#e8b923;margin:7px auto 0}'+
'#bl-duo .dz-stars .on{animation:dz-star .45s ease-out both,dz-shine 1.6s ease-in-out 1.4s infinite}'+
'@keyframes dz-casc{from{transform:translateY(14px) scale(.85);opacity:0}to{transform:none;opacity:1}}'+
'@keyframes dz-up{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}'+
'@keyframes dz-shine{0%,100%{filter:brightness(1)}50%{filter:brightness(1.5) drop-shadow(0 0 8px #ffd54a)}}'+
'#bl-duo .dz-card.tkc{background:transparent;border:0;box-shadow:none;max-width:360px;padding:6px 4px;animation:none;display:flex;flex-direction:column;align-items:center;gap:10px}'+
'#bl-duo .tkc .tk-logo{display:flex;flex-direction:column;align-items:center;font:700 .8rem Georgia,serif;letter-spacing:.14em;color:#f3f4f6}#bl-duo .tkc .tk-logo i{font:700 .45rem system-ui;letter-spacing:.3em;color:#d6455a;font-style:normal}'+
'#bl-duo .tkc .tk-w{width:100%;animation:tk-in .9s cubic-bezier(.2,.9,.25,1) both}#bl-duo .tkc .tk-x{position:relative}'+
'#bl-duo .tkc .tk-x::before,#bl-duo .tkc .tk-x::after{content:"";position:absolute;top:100px;width:20px;height:20px;border-radius:50%;background:#0a1530;z-index:2}#bl-duo .tkc .tk-x::before{left:-11px}#bl-duo .tkc .tk-x::after{right:-11px}'+
'#bl-duo .tkc .tk{position:relative;overflow:hidden;background:#fff;color:#14203f;border-radius:14px;padding:14px 14px 12px;text-align:left;animation:tk-shake .3s ease-out 2.05s both}'+
'#bl-duo .tkc .tk-hd{display:flex;justify-content:space-between;align-items:center;font:800 .6rem system-ui;letter-spacing:.18em;color:#5a6b8c}#bl-duo .tkc .tk-ln{display:flex;align-items:center;gap:7px}'+
'#bl-duo .tkc .tk-bdg{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;flex:none}#bl-duo .tkc .tk-bdg svg{width:15px;height:15px}'+
'#bl-duo .tkc .tk-fl{width:36px;height:18px;border-radius:2px;overflow:hidden;box-shadow:0 0 0 1px rgba(10,21,48,.2);display:block}#bl-duo .tkc .tk-fl svg,#bl-duo .tkc .tk-fl img{width:100%;height:100%;display:block;object-fit:cover}'+
'#bl-duo .tkc .tk-st{font:700 1.25rem/1.1 Georgia,serif;margin:8px 0 2px}'+
'#bl-duo .tkc .tk-sp{display:inline-block;border:2px solid #1d7a36;color:#1d7a36;border-radius:6px;padding:2px 8px;font:800 .66rem system-ui;letter-spacing:.14em;margin-top:4px;position:relative;transform:rotate(-4deg);animation:tk-stamp .55s cubic-bezier(.2,.9,.3,1) 1.8s both}'+
'#bl-duo .tkc .tk-sp.no{border-color:#9c2a22;color:#9c2a22}'+
'#bl-duo .tkc .tk-sp::after{content:"";position:absolute;inset:-6px;border:2px solid currentColor;border-radius:10px;opacity:0;animation:tk-ink .7s ease-out 2.1s both}'+
'#bl-duo .tkc .tk hr{border:0;border-top:2px dashed #b9c2d6;margin:22px -14px 12px}'+
'#bl-duo .tkc .tk dl{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;margin:0}#bl-duo .tkc .tk dt{font:700 .56rem system-ui;letter-spacing:.14em;color:#5a6b8c;text-transform:uppercase}#bl-duo .tkc .tk dd{margin:0;font:700 1rem/1.2 Georgia,serif;font-variant-numeric:tabular-nums}'+
'#bl-duo .tkc .tk-stars{display:flex;gap:3px;font-size:1.25rem;line-height:1}#bl-duo .tkc .tk-stars span{color:#c9d0e0}#bl-duo .tkc .tk-stars span.on{animation:tk-star .2s linear both}'+
'#bl-duo .tkc .tk-sw{position:absolute;top:0;bottom:0;width:36%;left:-50%;background:linear-gradient(100deg,transparent,rgba(228,192,106,.75),transparent);transform:skewX(-18deg);pointer-events:none;opacity:0;animation:tk-sweep 1.1s ease-out 3.6s both}'+
'#bl-duo .tkc .tk-vd{margin:8px 0 0;font-size:.78rem;font-weight:700;color:#14203f;line-height:1.3}'+
'#bl-duo .tkc .tk-cur{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;animation:tk-fade .9s ease-out 3.4s both}'+
'#bl-duo .tkc .tk-pw{display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;flex:none}'+
'#bl-duo .tkc .tk-pt{width:58px;height:58px;border-radius:16px;border:3px solid #c9a13b;overflow:hidden;background:#cfe4e0}#bl-duo .tkc .tk-pt img{width:100%;height:100%;object-fit:cover;display:block}'+
'#bl-duo .tkc .tk-who{display:flex;flex-direction:column;align-items:center;gap:1px;text-align:center;color:#f3f4f6}#bl-duo .tkc .tk-who b{font:700 .82rem Georgia,serif}#bl-duo .tkc .tk-who small{font-size:.62rem;color:#a9b6d6;line-height:1.25}#bl-duo .tkc .tk-who .c{display:flex;align-items:center;gap:5px;font-size:.62rem;color:#a9b6d6}#bl-duo .tkc .tk-who .c img{width:18px;height:12px;object-fit:cover;border-radius:2px}'+
'#bl-duo .tkc .tk-say{flex:1;min-width:0;background:#fff;color:#14203f;border-radius:14px;padding:8px 12px;font-weight:600;font-size:.8rem;line-height:1.3}#bl-duo .tkc .tk-say em{display:block;margin-top:6px;padding-top:6px;border-top:1px solid #d5dbe8;font-style:normal;font-weight:500;font-size:.72rem;color:#5a6b8c}'+
'#bl-duo .tkc .sv{font-size:.8rem;color:#a9b6d6;margin:0;animation:tk-fade .9s ease-out 4.3s both}'+
'#bl-duo .tkc .dz-row{width:100%;animation:tk-fade .9s ease-out 4.3s both}'+
'.dz-doors{position:fixed;inset:0;z-index:2147483200;overflow:hidden;pointer-events:auto}.dz-doors i{position:absolute;top:0;bottom:0;width:50.2%;box-shadow:0 0 30px rgba(0,0,0,.4)}.dz-doors i::after{content:"";position:absolute;top:16%;bottom:44%;left:18%;right:18%;border-radius:14px;background:#1d3f8a;border:4px solid rgba(255,255,255,.85)}.dz-doors .l{left:0;border-right:3px solid #fff;animation:dz-dl .42s cubic-bezier(.4,0,.3,1) both}.dz-doors .r{right:0;border-left:3px solid #fff;animation:dz-dr .42s cubic-bezier(.4,0,.3,1) both}@keyframes dz-dl{from{transform:translateX(-102%)}}@keyframes dz-dr{from{transform:translateX(102%)}}'+
'@keyframes tk-in{from{opacity:0;transform:translateY(120%)}to{opacity:1;transform:none}}'+
'@keyframes tk-shake{0%,100%{transform:none}35%{transform:translateY(3px)}70%{transform:translateY(-1px)}}'+
'@keyframes tk-stamp{0%{opacity:0;transform:rotate(-14deg) scale(2.6)}70%{opacity:1;transform:rotate(-4deg) scale(.92)}100%{opacity:1;transform:rotate(-4deg) scale(1)}}'+
'@keyframes tk-ink{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.35)}}'+
'@keyframes tk-star{from{color:#c9d0e0}to{color:#e8b923}}'+
'@keyframes tk-sweep{0%{left:-50%;opacity:1}100%{left:130%;opacity:1}}'+
'@keyframes tk-fade{from{opacity:0}to{opacity:1}}'+
'#bl-duo#bl-duo.game .dz-top{gap:8px;padding-top:max(8px,env(safe-area-inset-top,0px));padding-bottom:4px;position:relative;z-index:30}'+
'#bl-duo#bl-duo.game .dz-more{flex:none;width:38px;height:38px;border:0;border-radius:50%;background:transparent;color:var(--muted,#9fb0d0);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}#bl-duo#bl-duo.game .dz-more svg{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}#bl-duo#bl-duo.game .dz-more:focus-visible,#bl-duo#bl-duo.game .dz-menu button:focus-visible{outline:3px solid var(--focus,var(--accent,#c9a13b));outline-offset:2px}'+
'#bl-duo#bl-duo.game .dz-menu{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:100%;z-index:20;min-width:250px;overflow:visible;padding:6px;border-radius:14px;background:var(--surface,#12214a);border:2px solid var(--line,#2b4070);box-shadow:0 12px 28px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:2px}#bl-duo#bl-duo.game .dz-menu[hidden]{display:none}#bl-duo#bl-duo.game .dz-menu>button{width:auto;height:44px;border-radius:10px;justify-content:flex-start;gap:10px;padding:0 12px;font:700 14px system-ui,sans-serif;color:var(--ink,#f4f1e8);background:transparent;display:flex;align-items:center}#bl-duo#bl-duo.game .dz-menu>button::after{content:attr(aria-label)}#bl-duo#bl-duo.game .dz-menu>button:hover{background:rgba(127,127,127,.18)}#bl-duo#bl-duo.game .dz-menu .dz-mopt{border:0;box-shadow:none}#bl-duo#bl-duo.game .dz-menu .dz-mopt .ck{order:2;margin-left:auto;color:var(--gold-ink,var(--accent,#e4c06a))}#bl-duo#bl-duo.game .dz-menu .dz-mopt:not(.on) .ck{visibility:hidden}#bl-duo#bl-duo.game .dz-menu .dz-mopt::after{order:1}#bl-duo#bl-duo.game .dz-menu .bla-h{font:700 14px system-ui,sans-serif;padding:0 12px;gap:10px}#bl-duo.game .dz-vb[hidden]{display:none}#bl-duo#bl-duo.game .dz-sent{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;margin:8px 0 2px;border-radius:999px;border:2px solid #58cc02;background:transparent;color:var(--ok,#1d7a36);font:700 14px system-ui,sans-serif;cursor:pointer}#bl-duo#bl-duo.game .dz-sent:hover{background:rgba(88,204,2,.14)}#bl-duo#bl-duo.game .dz-sent:focus-visible{outline:3px solid var(--focus,var(--accent,#c9a13b));outline-offset:2px}'+
'#bl-duo#bl-duo.game.dz-noc .dz-q .chip{animation:none}'+
'#bl-duo#bl-duo.game .dz-main{padding-top:4px}#bl-duo#bl-duo.game .dz-q img,#bl-duo#bl-duo.game .dz-pre img{max-height:24vh}#bl-duo#bl-duo.game .dz-scene{margin:2px 0 10px}'+
'#bl-duo#bl-duo.game .dz-q .wdrow{padding:8px 8px;gap:2px 6px;margin:4px 0}#bl-duo#bl-duo.game .dz-q .wdrow .wd{min-height:42px;padding:6px 10px}#bl-duo#bl-duo.game .dz-bank.fix{gap:6px}#bl-duo#bl-duo.game .dz-bank.fix .area{min-height:64px;padding:8px}#bl-duo#bl-duo.game .dz-bank.fix .pool{margin:6px 0 0;gap:8px}#bl-duo#bl-duo.game .dz-q .cloze{padding:10px 12px;line-height:2.1}#bl-duo#bl-duo.game .dz-bank.fix .chip{min-height:44px;padding:8px 14px}#bl-duo#bl-duo.game .dz-scene{margin:0 0 6px;gap:10px}#bl-duo#bl-duo.game .dz-scene .dz-peep{width:56px;height:56px}#bl-duo#bl-duo.game .dz-scene .dz-bub{padding:8px 12px;font-size:.95rem}#bl-duo#bl-duo.game .dz-pre{margin:0 0 4px}#bl-duo#bl-duo.game .dz-pre .instr{font-size:1.05rem;line-height:1.25}'+
'@media (prefers-reduced-motion:reduce){#bl-duo .tkc *{animation:none!important}#bl-duo .tkc .tk-stars span.on{color:#e8b923}#bl-duo .tkc .tk-sw{display:none}}'+
'@media (prefers-reduced-motion:reduce){#bl-duo .dz-life img,#bl-duo .dz-life::after,#bl-duo .dz-life .fire{animation:none!important}#bl-duo .dz-fill{transition:none}.dz-conf{display:none}#bl-duo .dz-lion,#bl-duo .dz-card,#bl-duo .dz-stars span,#bl-duo .dz-fam,#bl-duo .dz-fam .dz-cl,#bl-duo .dz-medal,#bl-duo.game .dz-q .opt,#bl-duo.game .dz-q .chip,#bl-duo.game .dz-q button.cho,#bl-duo.game .dz-q .pcell,#bl-duo.game .dz-peep,#bl-duo.game .dz-peep img.go,#bl-duo.game .dz-fb,#bl-duo .dz-stars .on,#bl-duo .dz-flag,#bl-duo .dz-flag::after{animation:none;opacity:1}.dz-spark{display:none}}';
    D.head.appendChild(s);
  }

  function confetti(){
    if(W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var C=['#f5c542','#58cc02','#4fc3f7','#ff6b6b','#e4c06a','#ffffff'];
    for(var i=0;i<28;i++){var c=el('span','dz-conf');c.style.left=(Math.random()*100)+'vw';c.style.animationDelay=(Math.random()*.9)+'s';c.style.background=C[i%C.length];c.style.width=(7+Math.random()*6)+'px';c.style.height=(9+Math.random()*8)+'px';D.body.appendChild(c);
      (function(n){setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n);},4200);})(c);}
  }


  /* ---------- celebration assets ---------- */
  var B=W.BL_BASE||'';
  /* Question characters (img/faces): key -> [kind p|a, gender f|m, faces R|L|F, motion]. EN navy, ES crimson. */
  var FACE={'p-boy':['p','m','F','hop'],'p-bun':['p','f','F','bob'],'p-glasses':['p','m','F','nod'],'p-beanie':['p','f','R','sway'],'p-headphones':['p','m','F','groove'],'p-granny':['p','f','F','tilt'],'p-hijab':['p','f','R','breathe'],'p-braids':['p','f','F','hop'],'p-bob':['p','f','R','tilt'],'p-buzz':['p','m','L','nod'],'p-wavy':['p','f','L','sway'],'p-grandpa':['p','m','F','nod'],
    'a-fox':['a','','L','sway'],'a-owl':['a','','F','tilt'],'a-hedgehog':['a','','F','breathe'],'a-bulldog':['a','','F','pant'],'a-badger':['a','','R','nod'],'a-rabbit':['a','','F','hop'],'a-squirrel':['a','','R','wiggle'],'a-robin':['a','','R','peck'],'a-corgi':['a','','F','wiggle'],'a-sheep':['a','','F','breathe'],'a-otter':['a','','F','float'],'a-panda':['a','','F','sway']};
  var FKEYS=Object.keys(FACE),FP=B+'img/faces/'+((W.BL_COURSE&&W.BL_COURSE.id==='es')?'es':'en')+'-';
  function faceKeys(kind,g){return FKEYS.filter(function(k){return FACE[k][0]===kind&&(!g||FACE[k][1]===g);});}
  /* side 0 = single question (looks toward the bubble), 1 = left speaker, 2 = right speaker (they face each other) */
  function faceSet(pw,k,side,delay){pw.textContent='';pw.setAttribute('data-face',k);var f=FACE[k]||['','','F','bob'],d=f[2],t='';
    if(side===1)t='rotate(4deg)'+(d==='L'?' scaleX(-1)':'');else if(side===2)t='rotate(-4deg)'+(d==='R'?'':' scaleX(-1)');else if(d==='L')t='scaleX(-1)';
    var w=el('div','pf'),im=el('img','m-'+f[3]);im.src=FP+k+'.webp';im.alt='';im.decoding='async';if(t)w.style.transform=t;w.appendChild(im);pw.appendChild(w);faceGo(pw,delay==null?.45:delay);}
  function faceGo(scope,delay){var h=D.documentElement.classList;if(h.contains('fx-off')||h.contains('gx-lite')||(W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches))return;
    [].forEach.call(scope.querySelectorAll('.pf img'),function(im){im.classList.remove('go');void im.offsetWidth;im.style.animationDelay=(delay||0)+'s';im.classList.add('go');});}
  /* Celebration characters: portrait, flag of their country and a playful (not a real quote) congratulation, by score: [3 stars, 2 stars, 1 star], each [main language, Portuguese] */
  var CH=B?[
   ['cervantes','es','flag-es.png',[['¡Venciste los molinos de viento de la gramática!','Você venceu os moinhos de vento da gramática!'],['Buen camino, valiente. ¡La próxima aventura será aún mejor!','Bom caminho, valente. A próxima aventura será ainda melhor!'],['Hasta Don Quijote se cayó muchas veces. ¡Inténtalo otra vez!','Até Dom Quixote caiu muitas vezes. Tente de novo!']]],
   ['frida','es','flag-mx.png',[['¡Pintaste esta lección con todos los colores!','Você pintou esta lição com todas as cores!'],['Hay color en tu progreso. ¡Sigue pintando!','Há cor no seu progresso. Continue pintando!'],['Cada pincelada cuenta. ¡Inténtalo de nuevo!','Cada pincelada conta. Tente de novo!']]],
   ['goya','es','flag-es.png',[['Ni mis fantasmas encontraron un error. ¡Qué lección luminosa!','Nem meus fantasmas acharam erro. Que lição luminosa!'],['Buen trazo. Con un poco más de luz saldrá perfecto.','Bom traço. Com um pouco mais de luz fica perfeito.'],['Hasta las sombras enseñan algo. ¡Vuelve a intentarlo!','Até as sombras ensinam algo. Tente de novo!']]],
   ['picasso','es','flag-es.png',[['Cada acierto es un trazo tuyo. ¡Hoy pintaste una obra maestra!','Cada acerto é um traço seu. Hoje você pintou uma obra-prima!'],['Tu cuadro va tomando forma. ¡Sigue!','Seu quadro está tomando forma. Siga!'],['Los grandes cuadros empiezan con un borrador. ¡Otra vez!','Grandes quadros começam com um rascunho. De novo!']]],
   ['velazquez','es','flag-es.png',[['Este retrato de alumno dedicado merece un lugar en el museo.','Este retrato de aluno dedicado merece um lugar no museu.'],['Buena composición. Con más práctica será una obra maestra.','Boa composição. Com mais prática será uma obra-prima.'],['Un buen pintor retoca su obra. ¡Inténtalo otra vez!','Um bom pintor retoca sua obra. Tente de novo!']]],
   ['bolivar','es','flag-ve.png',[['Te liberaste de las dudas y la victoria es tuya. ¡Adelante!','Você se libertou das dúvidas e a vitória é sua. Adiante!'],['Vas ganando terreno. ¡Sigue la marcha!','Você está ganhando terreno. Siga em frente!'],['Toda libertad cuesta esfuerzo. ¡Vuelve a la batalla!','Toda liberdade exige esforço. Volte à batalha!']]],
   ['isabel','es','flag-es.png',[['¡Excelente! Tu esfuerzo merece un reino entero.','Excelente! Seu esforço merece um reino inteiro.'],['Buen rumbo, como el de las carabelas. ¡Sigue!','Bom rumo, como o das caravelas. Siga!'],['Todo reino se construye paso a paso. ¡Otra vez!','Todo reino se constrói passo a passo. De novo!']]],
   ['sanmartin','es','flag-ar.png',[['Cruzaste los Andes de las lecciones. ¡Felicitaciones!','Você atravessou os Andes das lições. Parabéns!'],['Ya estás subiendo la cordillera. ¡Un poco más!','Você já está subindo a cordilheira. Mais um pouco!'],['Hasta el mejor ejército se reagrupa. ¡Inténtalo otra vez!','Até o melhor exército se reagrupa. Tente de novo!']]]
  ].map(function(c){return {id:c[0],cc:c[2],img:B+'img/es/'+c[0]+'.jpg',flag:B+'img/es/'+c[2],say:c[3]};})
  :[
   ['shakespeare','england','A five-act triumph! Your English deserves a standing ovation.','Triunfo em cinco atos! Seu inglês merece aplausos de pé.','Well played! The next act will be even better.','Muito bem! O próximo ato será ainda melhor.','Every great play has a rough first draft. Try again!','Toda grande peça tem um primeiro rascunho difícil. Tente de novo!'],
   ['curie','poland','Radiant result! Your dedication glows.','Resultado radiante! Sua dedicação brilha.','Good reaction! A little more practice and you will glow.','Boa reação! Mais um pouco de prática e você vai brilhar.','Every experiment teaches something. Run it again!','Todo experimento ensina algo. Repita!'],
   ['newton','england','Your progress has force, mass and plenty of acceleration!','Seu progresso tem força, massa e muita aceleração!','You are gaining speed. Keep going!','Você está ganhando velocidade. Continue!','Even apples fall a few times before a big idea. Try again!','Até as maçãs caem algumas vezes antes de uma grande ideia. Tente de novo!'],
   ['darwin','england','Some creatures evolve fast, but you are amazing!','Algumas criaturas evoluem rápido, mas você é demais!','You are adapting well. Evolving takes practice!','Você está se adaptando bem. Evoluir exige prática!','Even the fittest survive by trying again. Go on!','Até os mais fortes sobrevivem tentando de novo. Vá em frente!'],
   ['lincoln','usa','Great work! Your English stands tall.','Ótimo trabalho! Seu inglês está de cabeça erguida.','A house united by practice stands strong. Keep going!','Uma casa unida pela prática fica firme. Continue!','Every long journey starts with one step. Try again!','Toda longa jornada começa com um passo. Tente de novo!'],
   ['franklin','usa','A brilliant idea beats a thousand sparks. Yours was to study every day!','Uma ideia brilhante vale mais que mil faíscas. A sua foi estudar todo dia!','Your kite is flying high. A little more and lightning strikes!','Sua pipa está voando alto. Mais um pouco e vem o raio!','Time well spent is never lost. Try again!','Tempo bem gasto nunca se perde. Tente de novo!'],
   ['mlk','usa','Your dedication inspires. Keep dreaming big and practising!','Sua dedicação inspira. Continue sonhando alto e praticando!','Step by step, you are getting closer to your goal.','Passo a passo, você chega mais perto do seu objetivo.','Do not stop now. Every effort moves you forward!','Não pare agora. Cada esforço leva você adiante!'],
   ['austen','england','A perfect score! Even Mr Darcy would be impressed.','Nota perfeita! Até o Sr. Darcy ficaria impressionado.','Charming progress! The next chapter will be even better.','Progresso encantador! O próximo capítulo será ainda melhor.','Every good story has a difficult chapter. Try again!','Toda boa história tem um capítulo difícil. Tente de novo!'],
   ['christie','england','Mystery solved: the one behind your success is your effort!','Mistério resolvido: o responsável pelo seu sucesso é o seu esforço!','You are on the right trail. One more clue and you have it!','Você está na pista certa. Mais uma pista e chega lá!','A good detective never gives up. Look again!','Um bom detetive nunca desiste. Procure de novo!'],
   ['angelou','usa','Like poetry, you rise with every lesson. You flew high today!','Como a poesia, você se levanta a cada lição. Hoje voou alto!','You are rising nicely. Keep your head up!','Você está subindo bem. Cabeça erguida!','Every try is a verse. Write the next one!','Cada tentativa é um verso. Escreva o próximo!'],
   ['parks','usa','You stood your ground and it paid off. Proud of you!','Você manteve seu lugar e valeu a pena. Orgulho de você!','Steady and strong. Keep going on the road to fluency!','Firme e forte. Siga no caminho da fluência!','Courage is trying again. You can do it!','Coragem é tentar de novo. Você consegue!'],
   ['alice','england','What a wonderful day in Wonderland: you got everything right!','Que dia maravilhoso no País das Maravilhas: você acertou tudo!','You are tumbling down the rabbit hole of English. Keep going!','Você está caindo na toca do coelho do inglês. Continue!','Even in Wonderland you need a few tries. Go again!','Até no País das Maravilhas são precisas algumas tentativas. Vá de novo!'],
   ['sherlock','england','Elementary! A perfect score needs no deduction.','Elementar! Nota perfeita dispensa dedução.','I deduce you are close. One more clue!','Deduzo que você está perto. Mais uma pista!','A good detective checks the evidence again. Try again!','Um bom detetive revê as provas. Tente de novo!'],
   ['peter','scotland','You flew straight to Neverland with full marks!','Você voou direto para a Terra do Nunca com nota máxima!','Think happy thoughts and you will fly even higher!','Pense em coisas boas e você voa ainda mais alto!','Even Peter Pan needed a few tries to fly. Again!','Até Peter Pan precisou de algumas tentativas para voar. De novo!'],
   ['arthur','wales','A true knight of English! Take your seat at the Round Table.','Um verdadeiro cavaleiro do inglês! Sente-se à Távola Redonda.','The sword is almost out of the stone. Pull a little more!','A espada quase saiu da pedra. Puxe só mais um pouco!','Every knight trains before the quest. Try again!','Todo cavaleiro treina antes da missão. Tente de novo!'],
   ['wilde','ireland','Wonderfully witty! Even I could not have said it better.','Maravilhosamente espirituoso! Nem eu diria melhor.','Quite charming! A little more practice and you will sparkle.','Encantador! Mais um pouco de prática e você brilha.','Even a great wit rewrites a line or two. Try again!','Até um grande espírito reescreve uma frase ou duas. Tente de novo!'],
   ['joyce','ireland','Yes! Full marks, and not a word out of place.','Sim! Nota máxima e nenhuma palavra fora do lugar.','A fine chapter. The next one will flow even better.','Um ótimo capítulo. O próximo vai fluir ainda melhor.','Every long novel has many drafts. Try again!','Todo romance longo tem muitos rascunhos. Tente de novo!'],
   ['yeats','ireland','A poet of grammar! Your English shines like a golden apple.','Poeta da gramática! Seu inglês brilha como uma maçã dourada.','Lovely verses! A few more and the poem will be complete.','Belos versos! Mais alguns e o poema estará completo.','Every poem needs a few revisions. Try again!','Todo poema precisa de algumas revisões. Tente de novo!'],
   ['elizabeth2','uk','By royal decree: excellent work!','Por decreto real: excelente trabalho!','Very good indeed. A touch more practice and you will be a champion!','Muito bem! Um pouco mais de prática e você será campeão!','Keep calm and try again. You will get there!','Mantenha a calma e tente de novo. Você vai chegar lá!']
  ].map(function(c){return {id:c[0],cc:c[1],img:'img/people/'+c[0]+'.jpg',flag:'img/flags/'+c[1]+'.svg',say:[[c[2],c[3]],[c[4],c[5]],[c[6],c[7]]]};});
  var lastCh=-1;
  function pickCh(){var k;do{k=Math.floor(Math.random()*CH.length);}while(k===lastCh&&CH.length>1);lastCh=k;return CH[k];}
  var lastPeep=-1;
  function pick(a){return a[Math.floor(Math.random()*a.length)];}
  var PBG=['#e9e2cf','#cfe8e0','#f3d3d0','#d4dcf3','#f3e6b8','#e0d0f0'];
  var NF='anna mum mom mother daughter sylvie yukiko elli sally amy petra marina larissa adriana kamila emma klara gina maria ana carmen lucia sofia laura isabel marta elena paula mama madre hija profesora sara julia eva lena nina lucy kate sue mary alice jane zofia lara yuko zara sheila agata fiona megan cecilia kalani lilo michela'.split(' '),
      NM='jack ben andy tomas josef david dan adam joe wiktor carlos juan pedro luis miguel jose pablo javier diego antonio papa padre hijo profesor tom john peter paul mark jan marek ivan bob jerry ismail mohamed russell taka artur leonardo stefano hans otto roddy aron chris omar jeremy tiago joao kenji adrian duncan matt dave jaime miguel pavel stan ollie stefan nigel'.split(' ');
  function nameHash(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return h;}
  function plain(n){return n.toLowerCase().normalize?n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''):n.toLowerCase();}
  var FSP={teacher:'p-glasses',profesor:'p-glasses',profesora:'p-bun',student:'p-headphones',estudiante:'p-headphones',mum:'p-wavy',mom:'p-wavy',mother:'p-wavy',mama:'p-wavy',madre:'p-wavy',dad:'p-glasses',father:'p-glasses',papa:'p-glasses',padre:'p-glasses',daughter:'p-braids',hija:'p-braids',son:'p-boy',hijo:'p-boy',grandma:'p-granny',grandmother:'p-granny',granny:'p-granny',abuela:'p-granny',grandpa:'p-grandpa',grandfather:'p-grandpa',abuelo:'p-grandpa'};
  function peepNo(name,avoid){var k=plain(name),h=nameHash(k),g,f=k.split(/\s+/)[0];
    if(FSP[k]&&FSP[k]!==avoid)return FSP[k];
    if(NF.indexOf(k)>=0||/^(mrs|ms|miss|aunt|sra|senora|tia)\.?$/.test(f))g=faceKeys('p','f');else if(NM.indexOf(k)>=0||/^(mr|uncle|sr|senor|tio|don)\.?$/.test(f))g=faceKeys('p','m');else g=faceKeys('p');
    g=g.filter(function(x){return x!=='p-boy'&&x!=='p-braids';});
    var n=g[h%g.length];if(n===avoid)n=g[(h+1)%g.length];return n;}
  var DRE=/^\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ'.]*(?:\s+[A-ZÀ-Ý][A-Za-zÀ-ÿ'.]*){0,2}):\s*[“"«]/;
  function dialogOf(cur,qe){var ns=cur.nodes||[],cl=null,i,n;
    for(i=0;i<ns.length&&!cl;i++){n=ns[i];if(!n||!n.classList)continue;if(n.classList.contains('cloze'))cl=n;else if(n.querySelector)cl=n.querySelector('.cloze');}
    if(!cl||!qe)return null;
    var m1=DRE.exec(qe.textContent),f=cl.firstChild;
    if(!m1||!f||f.nodeType!==3)return null;
    var m2=DRE.exec(f.nodeValue);if(!m2)return null;
    f.nodeValue=f.nodeValue.replace(DRE,'');
    var l=cl.lastChild;if(l&&l.nodeType===3)l.nodeValue=l.nodeValue.replace(/[”"»]\s*$/,'');
    var t1=qe.textContent.trim().replace(DRE,'').replace(/[”"»]/,'');
    var ct='',k;for(k=0;k<cl.childNodes.length;k++)if(cl.childNodes[k].nodeType===3)ct+=cl.childNodes[k].nodeValue;
    var fo=cl.getAttribute('data-first'),sw=fo?fo==='tpl':(ct.indexOf('?')>=0&&t1.replace(/\(Hint[^)]*\)/i,'').indexOf('?')<0);
    return {n1:m1[1],t1:t1,n2:m2[1],cl:cl,sw:sw};}
  function nextPeep(){var k;do{k=Math.floor(Math.random()*FKEYS.length);}while(k===lastPeep&&FKEYS.length>1);lastPeep=k;return FKEYS[k];}
  function reduced(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches;}
  function medal(k){
    var C=[['#e0a070','#8a4f1a'],['#e6eaf0','#8b95a5'],['#ffe082','#b8860b']][k-1];
    var n=el('div','dz-medal');
    n.innerHTML='<svg viewBox="0 0 80 100" width="76" height="95" aria-hidden="true"><path d="M20 0h16l10 34H30z" fill="#c8102e"/><path d="M60 0H44L34 34h16z" fill="#1d3f8a"/><circle cx="40" cy="62" r="30" fill="'+C[1]+'"/><circle cx="40" cy="62" r="25" fill="'+C[0]+'"/><path d="M40 44l5.3 11 12 1.7-8.7 8.4 2.1 12-10.7-5.7-10.7 5.7 2.1-12-8.7-8.4 12-1.7z" fill="'+C[1]+'" opacity=".85"/></svg>';
    return n;
  }
  function famBox(ch){
    var b=el('div','dz-fam'),i=el('img');i.src=ch.img;i.alt='';b.appendChild(i);return b;
  }
  function flagRow(ch){
    var r=el('div','dz-flagrow'),w=el('div','dz-flagw'),pl=el('div','dz-pole'),f=el('div','dz-flag'),i=el('img');
    i.src=ch.flag;i.alt='';f.appendChild(i);w.appendChild(pl);w.appendChild(f);r.appendChild(w);return r;
  }
  function fireworks(host){sfx('fx-win',{v:.55,at:.1});sfx('fx-win2',{v:.5,at:1.3});sfx('fx-win',{v:.45,at:2.3,rate:1.06});
    if(reduced())return;
    var cv=el('canvas','dz-fw');host.appendChild(cv);
    var w=cv.width=host.clientWidth||innerWidth,h=cv.height=host.clientHeight||innerHeight,cx=cv.getContext('2d'),P=[],t0=Date.now(),last=0;
    var COL=['#ffd54a','#ff5b5b','#58cc02','#4fc3f7','#ff8ad8','#ffffff'];
    function burst(){var x=w*(.15+Math.random()*.7),y=h*(.12+Math.random()*.4),c=pick(COL);for(var i=0;i<46;i++){var a=Math.PI*2*i/46,v=2+Math.random()*3.2;P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:c});}}
    (function tick(){
      var now=Date.now()-t0;if(!cv.parentNode)return;
      if(now<2600&&now-last>420){last=now;burst();}
      cx.clearRect(0,0,w,h);
      P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.vx*=.992;p.l-=.011;if(p.l>0){cx.globalAlpha=p.l;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,2.4,0,7);cx.fill();}});
      P=P.filter(function(p){return p.l>0;});
      if(now<2600||P.length)requestAnimationFrame(tick);else if(cv.parentNode)cv.parentNode.removeChild(cv);
    })();
  }
  function avatarFly(){
    if(reduced())return false;
    var src=null,all=D.querySelectorAll('[data-pf-av]');
    for(var i=0;i<all.length;i++){var r0=all[i].getBoundingClientRect();if(r0.width>8&&r0.height>8&&r0.bottom>0&&r0.top<innerHeight){src=all[i];break;}}
    if(!src||!src.animate)return false;
    var r=src.getBoundingClientRect(),c=src.cloneNode(true);
    c.removeAttribute('data-pf-av');c.classList.add('dz-flyav');
    c.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
    D.body.appendChild(c);
    var dx=innerWidth/2-(r.left+r.width/2),dy=innerHeight/2-(r.top+r.height/2),sc=Math.min(170/r.width,innerWidth*.5/r.width);
    var T1='translate('+dx+'px,'+dy+'px) scale('+sc+')',G0='drop-shadow(0 0 6px #ffd54a)',G1='drop-shadow(0 0 22px #ffd54a) brightness(1.2)';
    /* 0.6 s up, 0.5 s one spin, 0.9 s hold with the effects, 0.9 s back (no spin): 2.9 s */
    var sh=el('span','dz-sh');sh.appendChild(el('i',''));c.appendChild(sh);
    c.animate([
      {transform:'none',filter:'none',offset:0,easing:'cubic-bezier(.2,.8,.3,1)'},
      {transform:T1+' rotate(0deg)',filter:G0,offset:.207,easing:'ease-in-out'},
      {transform:T1+' rotate(360deg)',filter:G1,offset:.379},
      {transform:T1+' rotate(360deg)',filter:G1,offset:.69,easing:'ease-in-out'},
      {transform:'translate(0px,0px) scale(1) rotate(360deg)',filter:'none',offset:1}
    ],{duration:2900});
    var cx=innerWidth/2,cy=innerHeight/2,R=sc*r.width/2;
    var halo=el('span','dz-halo');halo.style.cssText='left:'+(cx-R*1.5)+'px;top:'+(cy-R*1.5)+'px;width:'+(R*3)+'px;height:'+(R*3)+'px';D.body.appendChild(halo);
    halo.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:.6,transform:'scale(1.12)',offset:.6},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0,transform:'scale(1.35)'}],{duration:900,delay:1100,fill:'both'});
    sh.firstChild.animate([{left:'-70%'},{left:'130%'}],{duration:600,delay:1200,easing:'ease-in-out',fill:'both'});
    for(var k=0;k<12;k++){(function(k){
      var s=el('span','dz-tw',k%3?'\u2726':'\u2727'),a=Math.PI*2*k/12,d=R*1.25+(k%3)*14;
      s.style.left=(cx+Math.cos(a)*d-9)+'px';s.style.top=(cy+Math.sin(a)*d-11)+'px';D.body.appendChild(s);
      s.animate([{opacity:0,transform:'scale(.2) rotate(0)'},{opacity:1,transform:'scale(1.3) rotate(60deg)',offset:.4},{opacity:.25,transform:'scale(.7) rotate(120deg)',offset:.7},{opacity:1,transform:'scale(1.2) rotate(180deg)',offset:.88},{opacity:0,transform:'scale(.2) rotate(220deg)'}],{duration:800,delay:1100+(k%6)*20,fill:'both'});
      setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},2100);
    })(k);}
    setTimeout(bell,1100);
    setTimeout(function(){if(halo.parentNode)halo.parentNode.removeChild(halo);},2100);
    setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c);},2950);
    return true;
  }

  function whyBtn(w,autoOpen){
    var txt=(Array.isArray(w)?(w[ix()||(W.I18N&&W.I18N.mode==='free'&&!W.BL_COURSE?1:0)]||w[0]):String(w||''))||'';
    if(!txt)return null;
    var p=el('p','why-txt',txt);p.hidden=!autoOpen;
    var b=el('button','small why-btn',T('why'));b.type='button';b.setAttribute('aria-expanded',autoOpen?'true':'false');
    b.addEventListener('click',function(){var open=p.hidden;p.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');});
    var d=el('div','why');d.appendChild(b);d.appendChild(p);return d;
  }

  function gameOn(){try{return localStorage.getItem('bl-game')==='1';}catch(e){return false;}}
  function roar(){sfx('roar',{v:.7});}
  function flame(){sfx('crepitar',{v:.8});}
  function shuf(a){var r=a.slice();for(var i=r.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=r[i];r[i]=r[j];r[j]=t;}return r;}
  function bare(w){return String(w).replace(/^[^\w\u00C0-\u024F]+|[^\w\u00C0-\u024F]+$/g,'').toLowerCase();}
  var GEN_EN=['do','does','not','the','a','is','are','was','to','of','in','my'],GEN_ES=['no','es','el','la','un','de','que','se','en','mi'];
  /* Game mode: typed answers become a bank of words to tap. */
  /* "Correct the mistake" in game mode: 1) tap the wrong word, 2) choose what goes in its place (or delete it). */
  var fixN=Math.floor(Math.random()*3);
  /* Game mode, Stage "Correct the mistake": the same item is also offered as 1) choose the right sentence or 2) build the right sentence, so the stage is not all one format */
  function normContr(t){
    return String(t||'').toLowerCase().replace(/[\u2018\u2019`\u00B4]/g,"'")
      .replace(/\bcan't\b/g,'cannot').replace(/\bwon't\b/g,'will not').replace(/\bshan't\b/g,'shall not')
      .replace(/\bain't\b/g,'is not').replace(/\bi'm\b/g,'i am').replace(/\blet's\b/g,'let us')
      .replace(/\b(\w+)n't\b/g,'$1 not').replace(/\b(\w+)'re\b/g,'$1 are').replace(/\b(\w+)'ve\b/g,'$1 have')
      .replace(/\b(\w+)'ll\b/g,'$1 will').replace(/[^a-z0-9\u00C0-\u024F'\s]/g,' ').replace(/\s+/g,' ').trim();
  }
  function fixAlt(cur,s,fv,R,p,q,traps){
    var fx=cur.fx,model=String(s.it.ans[0]).trim(),ans=model.split(/\s+/),wrongS=fx.words.join(' ');
    var norm=function(t){return String(t).replace(/\s+/g,' ').trim();};
    var ev=function(v){var r;try{r=W.evalAns?W.evalAns(v,s.it.ans):null;}catch(e){r=null;}if(!r){var nv=normContr(v);r={ok:(s.it.ans||[model]).some(function(x){return normContr(x)===nv;})};}r.model=model;return r;};
    var opts=[];
    if(fv===1){
      /* Never splice arbitrary distractor words that could accidentally create a second valid sentence */
      opts=[model,wrongS];
      var seen={};opts=opts.filter(function(o){var k=norm(o).toLowerCase();if(seen[k])return false;seen[k]=1;return true;});
      if(opts.length<2||normContr(model)===normContr(wrongS))return false;
    }else{
      if(ans.length<2||ans.length>10)return false;
    }
    (cur.nodes||[]).forEach(function(n){if(n&&n.classList&&(n.classList.contains('wdhint')||n.classList.contains('wdrow')||n.classList.contains('wdbox')||n.classList.contains('wdalt')))n.style.display='none';});
    cur.altFix=true;cur.fixMode=true;cur.bubText=TB(fv===1?'fixA':'fixC');
    var wrap,og=cur.lock,locked=false;
    if(fv===1){
      var chosen=null,nm='fx'+Date.now()+Math.floor(Math.random()*999);wrap=el('div','dz-q-opts');wrap.style.cssText='display:flex;flex-direction:column;gap:10px';
      var inputs=[];shuf(opts).forEach(function(o){var l=el('label','opt'),ip=el('input');ip.type='radio';ip.name=nm;ip.addEventListener('change',function(){chosen=o;});inputs.push(ip);l.appendChild(ip);l.appendChild(D.createTextNode(' '+o));wrap.appendChild(l);});
      cur.canCheck=function(){return chosen!=null;};
      cur.get=function(){if(chosen==null)return {ok:false,msg:TB('fixA'),model:model};return ev(chosen);};
      cur.lock=function(){locked=true;inputs.forEach(function(x){x.disabled=true;});try{og();}catch(e){}};
    }else{
      var toks=ans.map(function(t,k){return {t:t,k:k};}),have={};ans.forEach(function(t){have[bare(t)]=1;});
      var extra=[];wrongS.split(/\s+/).forEach(function(w){var b=w.replace(/[.,;:?!]+$/,'');if(b&&!have[bare(b)]&&extra.indexOf(b)<0)extra.push(b);});
      traps.forEach(function(w){if(extra.length<2&&!have[bare(w)]&&extra.indexOf(w)<0)extra.push(w);});
      var words=toks.slice();extra.slice(0,2).forEach(function(w,k){words.push({t:w,k:100+k});});
      var avail=shuf(words),built=[],area=el('div','area'),poolEl=el('div','pool');area.setAttribute('role','group');poolEl.setAttribute('role','group');
      var clear=el('button','small dz-undo','↺ '+({'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]));clear.type='button';clear.setAttribute('data-noi18n','');
      var draw=function(){area.textContent='';poolEl.textContent='';
        built.forEach(function(o,k){var b=el('button','chip',o.t);b.type='button';b.disabled=locked;b.addEventListener('click',function(){built.splice(k,1);avail.push(o);draw();touchedFx();});area.appendChild(b);});
        avail.forEach(function(o,k){var b=el('button','chip',o.t);b.type='button';b.disabled=locked||built.length>=ans.length;b.addEventListener('click',function(){avail.splice(k,1);built.push(o);draw();touchedFx();});poolEl.appendChild(b);});
        if(!built.length)area.appendChild(el('span','hint',T('bankHint')));};
      var touchedFx=function(){try{wrap.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}};
      clear.addEventListener('click',function(){if(locked)return;avail=shuf(words);built=[];draw();touchedFx();});
      draw();wrap=el('div','dz-bank fix');wrap.appendChild(area);wrap.appendChild(poolEl);wrap.appendChild(clear);
      cur.canCheck=function(){return built.length===ans.length;};
      cur.get=function(){if(built.length!==ans.length)return {ok:false,msg:TB('fixC'),model:model};return ev(built.map(function(o){return o.t;}).join(' '));};
      cur.lock=function(){locked=true;clear.disabled=true;try{og();}catch(e){}draw();};
    }
    cur.nodes=(cur.nodes||[]).concat([wrap]);
    return true;
  }
  function fixPick(cur,s){
    var fx=cur.fx,words=fx.words,ans=String(s.it.ans[0]).trim().split(/\s+/),p=0,q=0,i;
    while(p<words.length&&p<ans.length&&words[p]===ans[p])p++;
    while(q<words.length-p&&q<ans.length-p&&words[words.length-1-q]===ans[ans.length-1-q])q++;
    var Rraw=ans.slice(p,ans.length-q).join(' '),R=Rraw.replace(/[.,;:?!]+$/,''),have={};
    var allAns=s.it.ans||[s.it.ans[0]];
    allAns.forEach(function(a){String(a).split(/\s+/).forEach(function(w){have[bare(w)]=1;});});
    var traps=[],wrongB={};words.slice(p,words.length-q).forEach(function(w){wrongB[bare(w)]=1;});
    var isTrapValid=function(cand){
      var sent=words.slice(0,p).concat(cand?[cand]:[],words.slice(words.length-q)).join(' ');
      var nc=normContr(sent);
      return allAns.some(function(a){return normContr(a)===nc;});
    };
    var IRR={are:['is','am'],is:['are','am'],am:['is','are'],was:['were'],were:['was'],has:['have'],have:['has'],does:['do'],do:['does'],goes:['go'],go:['goes'],"doesn't":["don't"],"don't":["doesn't"],"isn't":["aren't"],"aren't":["isn't"],"wasn't":["weren't"],"weren't":["wasn't"],"hasn't":["haven't"],"haven't":["hasn't"],can:['could'],could:['can'],will:['would'],would:['will'],some:['any'],any:['some'],much:['many'],many:['much'],a:['an'],an:['a'],in:['on','at'],on:['in','at'],at:['in','on'],for:['since'],since:['for'],es:['está','son'],está:['es','están'],son:['están','es'],están:['son','está'],un:['una'],una:['un'],el:['la'],la:['el'],por:['para'],para:['por']};
    var cap0=R&&/^[A-Z\u00C0-\u00DD]/.test(R)&&p===0;
    var matchCase=function(w){if(!w)return w;return cap0?(w.charAt(0).toUpperCase()+w.slice(1)):w;};
    if(R&&R.split(' ').length===1){
      var vv=IRR[R.toLowerCase()]||[];
      vv.forEach(function(v){var mv=matchCase(v);if(mv&&bare(mv)!==bare(R)&&!have[bare(mv)]&&!wrongB[bare(mv)]&&!isTrapValid(mv)&&traps.indexOf(mv)<0)traps.push(mv);});
    }
    var isEs=!!(W.BL_COURSE&&W.BL_COURSE.id==='es'),gen=shuf((isEs?GEN_ES:GEN_EN).slice());
    gen.forEach(function(w){var mw=matchCase(w);if(bare(mw)!==bare(R)&&!have[bare(mw)]&&!wrongB[bare(mw)]&&!isTrapValid(mw)&&traps.indexOf(mw)<0)traps.push(mw);});
    var fv=(fixN++)%3;if(fv&&fixAlt(cur,s,fv,R,p,q,traps))return;
    var opts=[];if(R)opts.push({t:R,v:Rraw});else opts.push({t:T('fixDel'),v:'',del:1});
    traps.slice(0,R?3:4).forEach(function(w){opts.push({t:w,v:w});});
    if(R)opts.push({t:T('fixDel'),v:'',del:1});
    opts=shuf(opts);
    var chosen=null,locked=false,list=el('div','pool');list.setAttribute('role','group');
    var lab=fx.lab;if(lab)lab.textContent=T('fixPick');
    fx.hint.textContent=T('fixTap');
    function draw(){list.textContent='';opts.forEach(function(o){var b=el('button','chip'+(o.del?' del':''),o.t);b.type='button';b.disabled=locked;b.setAttribute('aria-pressed',chosen===o?'true':'false');
      if(chosen===o)b.classList.add('on');b.addEventListener('click',function(){if(locked)return;chosen=o;fx.inp.value=o.v;draw();});list.appendChild(b);});}
    draw();
    fx.inp.style.display='none';fx.inp.setAttribute('aria-hidden','true');fx.inp.tabIndex=-1;
    var lb=fx.box.querySelector('label');if(lb)lb.removeAttribute('for');
    fx.box.appendChild(list);
    var og=cur.get,ol=cur.lock;
    var fullBox=null;(cur.nodes||[]).forEach(function(n){if(!fullBox&&n&&n.classList&&n.classList.contains('wdalt')){fullBox=n.querySelector('input.txt');}});
    cur.canCheck=function(){return (fx.sel.size>0&&!!chosen)||!!(fullBox&&fullBox.value.trim());};
    cur.get=function(){if(!chosen&&!(fullBox&&fullBox.value.trim()))return {ok:false,msg:T('fixPick'),model:s.it.ans[0]};return og();};
    cur.lock=function(){locked=true;try{ol();}catch(e){}draw();};
  }
  /* Game mode: a native <select> (one-word Lesson Check questions) becomes tappable word chips, like the cloze exercises. */
  function selPick(cur,sel){
    var opts=[].slice.call(sel.options).filter(function(o){return o.value;});if(!opts.length)return false;
    var blank=el('span','dz-blank'),bl=el('span','dz-bl','_____');blank.appendChild(bl);sel.parentNode.insertBefore(blank,sel);
    sel.style.display='none';sel.setAttribute('aria-hidden','true');sel.tabIndex=-1;
    var pool=el('div','pool'),locked=false,btns=[];pool.setAttribute('role','group');
    opts.forEach(function(o){var b=el('button','chip',o.text);b.type='button';b.setAttribute('aria-pressed','false');
      b.addEventListener('click',function(){if(locked)return;sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));bl.textContent=o.text;bl.style.cssText='color:inherit;letter-spacing:0;font-weight:700;border-bottom:3px solid #f5c542;padding:0 6px';
        btns.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});});
      btns.push(b);pool.appendChild(b);});
    var wrap=el('div','dz-bank fix cz');wrap.appendChild(pool);
    var nodes=cur.nodes||[],top=-1;nodes.forEach(function(n,i){if(top<0&&n&&n.querySelector&&(n===sel||n.contains(sel)))top=i;});if(top<0)return false;nodes.splice(top+1,0,wrap);cur.nodes=nodes;cur.fixMode=true;
    cur.canCheck=function(){return !!sel.value;};
    var ol=cur.lock;cur.lock=function(){locked=true;btns.forEach(function(x){x.disabled=true;});try{ol();}catch(e){}};
    return true;
  }
  function bankify(cur,s,steps){
    try{var selN=null;(cur.nodes||[]).forEach(function(n){if(!selN&&n&&n.querySelector){selN=(n.matches&&n.matches('select.inl'))?n:n.querySelector('select.inl');}});if(selN&&selPick(cur,selN))return;}catch(e){}
    if(cur.fx&&s.it.shown&&s.it.ans&&s.it.ans[0]!=null&&!s.it.nobank){try{fixPick(cur,s);}catch(e){}return;}
    var nodes=cur.nodes||[],inp=null,top=-1,i;
    for(i=0;i<nodes.length&&!inp;i++){var n=nodes[i];if(!n||!n.querySelector)continue;
      var f=(n.matches&&n.matches('input.txt'))?n:n.querySelector('input.txt');if(f){inp=f;top=i;}}
    if(!inp||s.it.nobank)return;
    /* Never turn dictations (audio) or open word/keyword transforms into a word bank */
    for(i=0;i<nodes.length;i++){var nd=nodes[i];if(!nd)continue;
      if(nd.classList&&(nd.classList.contains('tokline')||nd.classList.contains('audio')||nd.classList.contains('wf')||nd.classList.contains('kw')))return;
      if(nd.querySelector&&(nd.querySelector('.tokline,audio,.audio,.dict')))return;}
    var model=(s.it.ans&&s.it.ans[0]!=null)?String(s.it.ans[0]):null;
    var rwn=nodes[top]&&nodes[top].classList&&nodes[top].classList.contains('rwtxt')?nodes[top]:null;
    if(rwn){
      /* Never leak right vs wrong by hiding .rwtxt only for right items: hide initially for ALL items and reveal only when "Wrong" is selected */
      rwn.style.display='none';
      var rwRadios=[];nodes.forEach(function(nd){if(nd&&nd.querySelectorAll)[].slice.call(nd.querySelectorAll('input[type=radio]')).forEach(function(rr){rwRadios.push(rr);});});
      var isWrongVal=function(v){return /^(w|wrong|incorrecto|false)$/i.test(String(v||''));};
      var syncRw=function(){var selR=rwRadios.filter(function(rr){return rr.checked;})[0];var isW=!!(selR&&isWrongVal(selR.value));rwn.style.display=isW?'':'none';if(isW){try{inp.focus({preventScroll:true});}catch(e){}}};
      rwRadios.forEach(function(rr){rr.addEventListener('change',syncRw);});
      cur.canCheck=function(){var selR=rwRadios.filter(function(rr){return rr.checked;})[0];if(!selR)return false;if(isWrongVal(selR.value))return !!inp.value.trim();return true;};
      return;
    }
    if(model==null){try{model=cur.get().model;}catch(e){}}
    if(!model)return;
    var toks=String(model).trim().split(/\s+/).filter(Boolean);
    if(!toks.length||toks.length>16)return;
    var have={};toks.forEach(function(t){have[bare(t)]=1;});
    var pool=[];
    steps.forEach(function(o){if(o.g===s.g&&o!==s&&o.it.ans&&o.it.ans[0]!=null)String(o.it.ans[0]).split(/\s+/).forEach(function(w){var b=bare(w);if(b&&!have[b]&&pool.indexOf(w.replace(/[.,;:?!]+$/,''))<0)pool.push(w.replace(/[.,;:?!]+$/,''));});});
    var gen=(W.BL_COURSE&&W.BL_COURSE.id==='es')?GEN_ES:GEN_EN;
    var shownEl=null,shownTxt='';nodes.forEach(function(n){if(n&&n.classList&&n.classList.contains('shown')){var st=n.querySelector&&n.querySelector('s');if(st){shownEl=n;shownTxt=st.textContent;}}});
    var fixMode=!!(shownEl&&toks.length>1);
    var ansW={};(s.it.ans||[model]).concat([model]).forEach(function(a){String(a).split(/\s+/).forEach(function(w){ansW[bare(w)]=1;});});
    gen.forEach(function(w){if(!have[w]&&pool.indexOf(w)<0)pool.push(w);});
    pool=shuf(pool);
    var nEx=toks.length===1?3:(Math.random()<.5?1:0);
    if(fixMode){
      /* "Correct the mistake": only real words from the shown sentence and sibling pool — never fabricate mangled stems */
      var pri=[];String(shownTxt).split(/\s+/).forEach(function(w){var b=w.replace(/[.,;:?!]+$/,'');if(b&&!ansW[bare(b)]&&pri.indexOf(b)<0)pri.push(b);});
      pool=pri.concat(pool.filter(function(w){return pri.indexOf(w)<0;}));
      nEx=4;
    }
    pool=pool.filter(function(w){return !ansW[bare(w)];});
    var words=toks.map(function(t,k){return {t:t,k:k};});
    pool.slice(0,nEx).forEach(function(w,k){words.push({t:w,k:100+k});});
    var avail=shuf(words),built=[],locked=false,cap=toks.length;
    var blank=null;if(inp.parentNode&&inp.parentNode.classList&&inp.parentNode.classList.contains('cloze')){blank=el('span','dz-blank');blank.setAttribute('role','group');inp.parentNode.insertBefore(blank,inp);}
    var area=el('div','area'),poolEl=el('div','pool');area.setAttribute('role','group');poolEl.setAttribute('role','group');
    var clear=el('button','small',{'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]);clear.type='button';
    function draw(){
      area.textContent='';poolEl.textContent='';
      built.forEach(function(o,k){var b=el('button','chip',o.t);b.type='button';b.disabled=locked;b.addEventListener('click',function(){built.splice(k,1);avail.push(o);draw();});area.appendChild(b);});
      avail.forEach(function(o,k){var b=el('button','chip',o.t);b.type='button';b.disabled=locked||built.length>=cap;b.addEventListener('click',function(){if(built.length>=cap)return;avail.splice(k,1);built.push(o);draw();});poolEl.appendChild(b);});
      if(!built.length)area.appendChild(el('span','hint',T('bankHint')));
      if(blank){blank.textContent='';for(var q=0;q<cap;q++){if(q)blank.appendChild(D.createTextNode(' '));
        if(q<built.length){(function(k,ob){var bw=el('button','dz-bw',ob.t);bw.type='button';bw.disabled=locked;bw.addEventListener('click',function(){built.splice(k,1);avail.push(ob);draw();});blank.appendChild(bw);})(q,built[q]);}
        else blank.appendChild(el('span','dz-bl','_____'));}}
    }
    clear.addEventListener('click',function(){if(locked)return;avail=shuf(words);built=[];draw();});
    draw();
    inp.style.display='none';inp.setAttribute('aria-hidden','true');inp.tabIndex=-1;
    clear.className='small dz-undo';clear.textContent='\u21BA '+({'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]);
    var wrap=el('div','dz-bank'+(fixMode?' fix':''));if(!blank)wrap.appendChild(area);wrap.appendChild(poolEl);wrap.appendChild(clear);
    if(blank){wrap.className='dz-bank fix cz';clear.className='small dz-undo';clear.textContent='\u21BA '+({'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]);cur.fixMode=true;}
    if(fixMode){
      clear.className='small dz-undo';clear.textContent='\u21BA '+({'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]);
      for(i=0;i<nodes.length;i++){var sh=nodes[i];if(sh===shownEl){
        sh.textContent='';sh.classList.add('dz-wrong');
        String(shownTxt).split(/(\s+)/).forEach(function(w){var b=bare(w);if(b&&!have[b]){var m=w.match(/^([^\w\u00C0-\u024F]*)(.*?)([^\w\u00C0-\u024F]*)$/);sh.appendChild(D.createTextNode(m[1]));sh.appendChild(el('em','',m[2]));sh.appendChild(D.createTextNode(m[3]));}else sh.appendChild(D.createTextNode(w));});
        nodes.splice(i+1,0,el('div','dz-arrow','\u2193'));top++;break;}}
      cur.fixMode=true;
    }
    nodes.splice(top+1,0,wrap);cur.nodes=nodes;
    var og=cur.get,ol=cur.lock;
    cur.canCheck=function(){return built.length>0;};
    cur.get=function(){inp.value=built.map(function(o){return o.t;}).join(' ');return og();};
    cur.lock=function(){locked=true;clear.disabled=true;try{ol();}catch(e){}draw();};
  }

  function gm(fn){try{if(W.Medals&&Medals.game)Medals.game(fn);}catch(e){}}
  function xpKey(){return 'bl-xp'+((W.BL_COURSE&&W.BL_COURSE.id)?'-'+W.BL_COURSE.id:'');}
  function xpGet(){try{return parseInt(localStorage.getItem(xpKey()),10)||0;}catch(e){return 0;}}
  /* XP is kept on this device and mirrored in the student's row of game_xp (the larger value wins, so it never goes down) */
  var xpT=null;
  function xpSync(){try{if(!W.Gate||!Gate.sb)return Promise.resolve();return Gate.sb.auth.getSession().then(function(r){var u=r&&r.data&&r.data.session&&r.data.session.user;if(!u)return;
    return Gate.sb.from('game_xp').select('xp').eq('user_id',u.id).maybeSingle().then(function(q){var rem=(q&&q.data&&q.data.xp)||0,loc=xpGet(),m=Math.max(rem,loc);
      if(m!==loc){try{localStorage.setItem(xpKey(),String(m));}catch(e){}}
      if(m!==rem)return Gate.sb.from('game_xp').upsert({user_id:u.id,xp:m,updated_at:new Date().toISOString()}).then(function(){},function(){});
    },function(){});},function(){});}catch(e){return Promise.resolve();}}
  function xpAdd(n){try{localStorage.setItem(xpKey(),String(xpGet()+n));}catch(e){}clearTimeout(xpT);xpT=setTimeout(xpSync,1500);}
  function lvlOf(x){var l=1;while(x>=l*(l+1)*25)l++;return l;}
  function lvlInfo(x){var l=lvlOf(x),a=(l-1)*l*25,b=l*(l+1)*25;return {l:l,p:Math.round((x-a)/(b-a)*100)};}

  function start(o){if(sndOn()&&W.BLSfx)W.BLSfx.load(['toque','acerto','erro']);
    var existing=D.getElementById('bl-duo');
    if(existing){
      if(o&&o.force){if(existing.parentNode)existing.parentNode.removeChild(existing);D.body.style.overflow='';}
      else return;
    }
    css();
    var groups=(o.groups||[]).filter(function(g){return g.items&&g.items.length;});
    if(!groups.length)return;
    var steps=[];groups.forEach(function(g){g.right=0;g.n=0;g.pre_=null;g.items.forEach(function(it){steps.push({g:g,it:it});});});
    var total=steps.length,idx=0,right=0,cur=null,state='ask',anySaved=false,failed=false,pending=[],closed=false,leaving=false;
    xpSync();var game=gameOn(),lives=3,combo=0,lifeCombo=0,over=false,wrongs=[],rv=false,mainTotal=0,sessXP=0,xp0=xpGet(),rvOk=0,pill=null,lifeEls=[],comboEl=null,hudXp=null,noLives=!!o.nolives,passMin=typeof o.passMin==='number'?o.passMin:0;
    var prevOverflow=D.body.style.overflow;D.body.style.overflow='hidden';
    var root=el('div');root.id='bl-duo';if(game)root.className='game';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',T('cta'));
    var top=el('div','dz-top'),x=el('button','dz-x');x.type='button';x.setAttribute('aria-label',T('close'));x.appendChild(svgIco('<path d="M18 6L6 18M6 6l12 12"/>',20));
    var bar=el('div','dz-bar'),fill=el('div','dz-fill');bar.appendChild(fill);
    bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');
    var sb=el('button','dz-snd');sb.type='button';sb.setAttribute('aria-label',T('snd'));sb.appendChild(svgIco('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',20));if(!sndOn())sb.className+=' off';
    if(!game)top.appendChild(x);top.appendChild(bar);
    if(game){
      hudXp=el('span','dz-hud-xp','0 XP');hudXp.setAttribute('aria-live','polite');top.appendChild(hudXp);
      if(!noLives){var lv=el('div','dz-lives');lv.setAttribute('role','img');
        for(var li=0;li<3;li++){var sp=el('span','dz-life gold'),im=el('img');im.src='img/lion-gold.png';im.alt='';sp.appendChild(im);var fl=el('span','fire');fl.appendChild(svgIco('<path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-4-3-7-6-10z"/>',22));sp.appendChild(fl);lv.appendChild(sp);lifeEls.push(sp);}
        top.appendChild(lv);}
      var hb=el('button','dz-help');hb.type='button';hb.setAttribute('aria-label',T('rulesBtn'));hb.title=T('rulesBtn');hb.appendChild(svgIco('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17.3v.2"/>',20));
      hb.addEventListener('click',function(){
        if(root.querySelector('.dz-rules'))return;
        var pop=el('div','dz-pop dz-rules'),card=el('div','dz-card');pop.setAttribute('role','dialog');pop.setAttribute('aria-modal','true');pop.setAttribute('aria-label',T('rulesT'));pop.setAttribute('data-noi18n','');
        card.appendChild(el('h2','',T('rulesT')));
        var ul=el('ul');(S.rulesItems[uix()]||S.rulesItems[0]).forEach(function(it){ul.appendChild(el('li','',it));});
        card.appendChild(ul);
        var cl=el('button','dz-btn',T('close'));cl.type='button';cl.addEventListener('click',function(){if(pop.parentNode)pop.parentNode.removeChild(pop);try{hb.focus();}catch(e){}});
        card.appendChild(cl);pop.appendChild(card);pop.addEventListener('click',function(ev){if(ev.target===pop)cl.click();});root.appendChild(pop);try{cl.focus();}catch(e){}
      });
      /* hb goes into the menu below */
    }
    if(game){
      var menu=el('div','dz-menu'),more=el('button','dz-more');
      menu.hidden=true;more.type='button';more.setAttribute('aria-label',['Menu','Menu','Men\u00fa'][uix()]);more.setAttribute('aria-haspopup','true');more.setAttribute('aria-expanded','false');
      more.appendChild(svgIco('<circle cx="12" cy="5.5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="18.5" r="1.4"/>',20));
      var acr=W.BLAccent?W.BLAccent.row():null,onAcc=function(){if(!root.isConnected){W.removeEventListener('bl-accent',onAcc);return;}VOX.repick(root);fitMain();};
      if(acr)W.addEventListener('bl-accent',onAcc);
      [hb,sb,acr].concat(VOX.modeItems(),[LEO.voiceItem(),x]).forEach(function(b){if(b)menu.appendChild(b);});
      top.appendChild(more);top.appendChild(menu);
      var setMenu=function(on){menu.hidden=!on;if(!on&&acr)acr.shut();more.setAttribute('aria-expanded',on?'true':'false');};
      more.addEventListener('click',function(e){e.stopPropagation();setMenu(menu.hidden);});
      menu.addEventListener('click',function(){setTimeout(function(){setMenu(false);},0);});
      root.addEventListener('click',function(e){if(!menu.hidden&&!menu.contains(e.target))setMenu(false);});
    }else top.appendChild(sb);
    if(game&&!fxOff()){
      var CHP='.dz-q .chip,.dz-q .dz-bw',SELP='.dz-q .opt,.dz-q button.cho,.dz-q .pcell,.dz-q .pk button,.dz-q .wd';
      var rm=function(n){if(n&&n.parentNode)n.parentNode.removeChild(n);};
      var arc=function(dx,dy){var up=Math.min(40,Math.abs(dy)*.35+18);return [{transform:'translate('+dx+'px,'+dy+'px) scale(1)',boxShadow:'0 0 0 rgba(0,0,0,0)',offset:0},{transform:'translate('+dx*.5+'px,'+(dy*.5-up)+'px) scale(1.12)',boxShadow:'0 14px 18px rgba(0,0,0,.4)',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(1.04,.96)',offset:.88},{transform:'translate('+dx+'px,'+dy+'px) scale(1)',offset:1}];};
      root.addEventListener('click',function(e){
        if(fxOff())return;
        var s=e.target.closest&&e.target.closest(SELP);
        if(s&&!s.disabled&&s.animate&&e.target.tagName!=='INPUT'&&!s.classList.contains('dz-right')){s.animate([{transform:'scale(1)'},{transform:'scale(1.06,.95)',offset:.35},{transform:'scale(.98,1.03)',offset:.65},{transform:'scale(1)'}],{duration:200,easing:'ease-out'});return;}
        var c=e.target.closest&&e.target.closest(CHP);if(!c||c.disabled||!c.animate)return;
        var from=c.getBoundingClientRect(),t=c.textContent,isBw=c.classList.contains('dz-bw'),inArea=!!c.closest('.area'),inCz=!!c.closest('.dz-bank.cz'),inFx=!!c.closest('.wdbox'),prev=[];
        if(!isBw&&!c.closest('.area,.pool'))return;
        [].forEach.call(root.querySelectorAll('.dz-q .chip'),function(x){if(x!==c)prev.push([x,x.textContent,!!x.closest('.area'),x.getBoundingClientRect()]);});
        var gh=el('div');gh.style.cssText='position:fixed;z-index:59;pointer-events:none;border:2px dashed rgba(245,197,66,.5);border-radius:14px;left:'+from.left+'px;top:'+from.top+'px;width:'+from.width+'px;height:'+from.height+'px';root.appendChild(gh);setTimeout(function(){rm(gh);},300);
        W.requestAnimationFrame(function(){
          var all=function(sel){return [].filter.call(root.querySelectorAll(sel),function(x){return x.textContent===t;});};
          /* word goes into a blank of the sentence (Complete / one-word Lesson Check) or onto the wrong word (Fix) */
          if(!isBw&&(inCz||inFx)){
            var bws=all('.dz-q .dz-blank .dz-bw'),d=bws.length?bws[bws.length-1]:(inCz?root.querySelector('.dz-q .dz-bl'):root.querySelector('.dz-q .wd[aria-pressed="true"]'));
            if(!d){rm(gh);return;}
            var to=d.getBoundingClientRect(),g=c.cloneNode(true);g.style.cssText='position:fixed;z-index:60;margin:0;pointer-events:none;left:'+from.left+'px;top:'+from.top+'px;width:'+from.width+'px;height:'+from.height+'px';
            (c.closest('.dz-q')||root).appendChild(g);if(inCz)d.style.visibility='hidden';
            var dx=to.left-from.left+(to.width-from.width)/2,dy=to.top-from.top+(to.height-from.height)/2;
            var a=g.animate(arc(dx,dy),{duration:300,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
            a.onfinish=a.oncancel=function(){rm(g);d.style.visibility='';if(d.animate)d.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:180});};
            return;
          }
          var cand=all(inArea?'.dz-q .pool .chip':(isBw?'.dz-q .pool .chip':'.dz-q .area .chip')),n=(inArea||isBw)?cand[isBw?cand.length-1:0]:cand[cand.length-1];
          if(!n||n===c){rm(gh);return;}
          var to2=n.getBoundingClientRect(),dx2=from.left-to2.left,dy2=from.top-to2.top;
          n.style.position='relative';n.style.zIndex=60;
          var up2=Math.min(40,Math.abs(dy2)*.35+18),a2=n.animate([{transform:'translate('+dx2+'px,'+dy2+'px) scale(1)',boxShadow:'0 0 0 rgba(0,0,0,0)',offset:0},{transform:'translate('+dx2*.5+'px,'+(dy2*.5-up2)+'px) scale(1.12)',boxShadow:'0 14px 18px rgba(0,0,0,.4)',offset:.5},{transform:'scale(1.06,.94)',boxShadow:'0 4px 6px rgba(0,0,0,.3)',offset:.85},{transform:'none',boxShadow:'0 0 0 rgba(0,0,0,0)',offset:1}],{duration:270,easing:'cubic-bezier(.3,.7,.3,1)'});
          a2.onfinish=a2.oncancel=function(){n.style.position='';n.style.zIndex='';};
          prev.forEach(function(m){var x=[].filter.call(root.querySelectorAll('.dz-q .chip'),function(y){return y!==n&&y.textContent===m[1]&&!!y.closest('.area')===m[2];})[0];if(!x)return;var r=x.getBoundingClientRect(),ox=m[3].left-r.left,oy=m[3].top-r.top;if(Math.abs(ox)+Math.abs(oy)<1)return;x.animate([{transform:'translate('+ox+'px,'+oy+'px)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});});
        });
      },true);
    }
    var main=el('div','dz-main'),inn=el('div','dz-in');main.appendChild(inn);
    var foot=el('div','dz-foot'),fbw=el('div','dz-fbw'),fb=el('div','dz-fb');fb.setAttribute('aria-live','polite');fb.hidden=true;
    var btn=el('button','dz-btn',TB('check'));btn.type='button';btn.setAttribute('data-noi18n','');
    if(game){comboEl=el('div','dz-combo');comboEl.setAttribute('aria-live','polite');comboEl.setAttribute('data-noi18n','');pill=el('div','dz-pill');}
    fbw.appendChild(fb);if(comboEl)foot.appendChild(comboEl);foot.appendChild(fbw);foot.appendChild(btn);
    root.appendChild(top);root.appendChild(main);root.appendChild(foot);
    if(pill)root.appendChild(pill);
    D.body.appendChild(root);try{if(W.BLPre)W.BLPre.off();}catch(e){}
    if(game){LEO.mapClear();LEO.hello(root);}

    function lifeLabel(){var l=top.querySelector('.dz-lives');if(l)l.setAttribute('aria-label',T('lives',{n:lives}));}
    function setLife(k,gold){var sp=lifeEls[k],im=sp.firstChild;sp.className='dz-life '+(gold?'gold':'dead');im.src=gold?'img/lion-gold.png':'img/lion-off.png';}
    function lose(){
      if(noLives||lives<=0)return;lives--;var k=lives;var sp=lifeEls[k];
      sp.className='dz-life burn';flame();
      setTimeout(function(){setLife(k,false);},1400);
      lifeLabel();if(lives<=0){over=true;if(game)gm(function(d){d.l3=1;});}
    }
    function gain(){
      for(var k=0;k<3;k++){if(!lifeEls[k].classList.contains('gold')&&!lifeEls[k].classList.contains('burn')){setLife(k,true);lifeEls[k].classList.add('gain');lives++;break;}}
      lifeLabel();bell();
    }
    function updCombo(){if(!comboEl)return;comboEl.textContent=(game&&!noLives&&lives<3&&lives>0)?TB('combo',{n:lifeCombo}):'';}
    function setBar(n){var p=Math.round(n/total*100);fill.style.width=p+'%';bar.setAttribute('aria-valuenow',String(p));}
    function hasAnswer(){
      var qBox=inn.querySelector('.dz-q');if(!qBox)return true;
      var rs=[].slice.call(qBox.querySelectorAll('input[type=radio]:not([disabled])'));
      if(rs.length)return rs.some(function(r){return r.checked;});
      var pk=qBox.querySelector('.pk');
      if(pk)return !!pk.querySelector('button.on');
      var tok=qBox.querySelector('.tokline');
      if(tok){var ti=qBox.querySelector('input.txt');return !!tok.querySelector('.tok.on')&&(!ti||!!ti.value.trim());}
      var ol=qBox.querySelector('.oline');
      if(ol)return !!ol.querySelector('.tok');
      var cg=qBox.querySelector('.chogrp');
      if(cg)return !!cg.querySelector('.cho.on');
      var ar=qBox.querySelector('.area');
      if(ar)return !!ar.querySelector('.chip');
      var sel=[].slice.call(qBox.querySelectorAll('select:not([aria-hidden="true"])')).filter(function(s){return s.style.display!=='none';});
      if(sel.length)return sel.every(function(s){return !!s.value;});
      var txts=[].slice.call(qBox.querySelectorAll('input.txt:not([aria-hidden="true"]),textarea')).filter(function(i){return i.style.display!=='none'&&!i.closest('[hidden]');});
      if(txts.length)return txts.some(function(i){return !!i.value.trim();});
      return true;
    }
    function touched(){if(state!=='ask')return;btn.disabled=(cur&&cur.canCheck)?!cur.canCheck():!hasAnswer();}
    inn.addEventListener('input',touched);inn.addEventListener('change',touched);inn.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('button,label,input,select,.opt,.chip,.pk,.cho,.tok,.wd'))setTimeout(touched,0);});
    function onKey(e){
      if(e.key==='Escape'){
        var rl=root.querySelector('.dz-rules,.dz-xq');
        if(rl){e.preventDefault();rl.remove();return;}
        e.preventDefault();quit();
      }else if(e.key==='Tab'){
        var host=root.querySelector('.dz-pop')||root;
        var fs=[].slice.call(host.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(n){return n.offsetParent!==null;});
        if(fs.length){var fi=fs.indexOf(D.activeElement);if(e.shiftKey&&(fi<=0)){e.preventDefault();fs[fs.length-1].focus();}else if(!e.shiftKey&&(fi<0||fi>=fs.length-1)){e.preventDefault();fs[0].focus();}}
      }else if(e.key==='Enter'&&!e.shiftKey&&!btn.disabled&&D.activeElement&&D.activeElement.tagName!=='BUTTON'&&D.activeElement.tagName!=='TEXTAREA'){e.preventDefault();btn.click();}
    }
    D.addEventListener('keydown',onKey,true);
    if(game)root.addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest('button,.opt,.chip,label');if(t&&!t.disabled)tick();});
    if(game)root.addEventListener('pointerdown',function(e){try{if(state==='end')return;var w=VOX.tapText(e.target);if(w)VOX.say(w);}catch(x){}},true);

    function waitPending(ms){
      return Promise.race([
        Promise.all(pending).then(function(){},function(){}),
        new Promise(function(res){setTimeout(res,ms||2500);})
      ]);
    }
    function close(skipOnDone){VOX.stop();LEO.quiet();
      if(closed)return;closed=true;
      if(idx>=total&&total>0&&right===total){try{W.dispatchEvent(new W.CustomEvent('bl:moment',{detail:{why:'perfect'}}));}catch(e){}}
      D.removeEventListener('keydown',onKey,true);
      if(root.parentNode)root.parentNode.removeChild(root);
      D.body.style.overflow=prevOverflow;
      if(!skipOnDone)waitPending(2500).then(function(){if(o.onDone)o.onDone(anySaved);});
    }
    function goGameMap(){
      if(leaving)return;leaving=true;
      try{if(game){localStorage.setItem('bl-game','1');localStorage.setItem('bl-seen',String(Date.now()));}}catch(e){}
      var onMapPage=/(^|\/)index\.html$|\/$/.test(W.location.pathname)&&!!D.getElementById('bl-metro');
      if(onMapPage){
        close(false);
        var ht=D.querySelector('#bl-metro .tab[data-t="home"]');if(ht)ht.click();
        return;
      }
      var hasCustomBack=!!(W.Review&&W.Review.params&&W.Review.params())||!!(W.LevelTest&&W.LevelTest.stage&&W.LevelTest.stage());
      close(!hasCustomBack);
      if(hasCustomBack)return;
      waitPending(2500).then(function(){W.location.href=game?'index.html?gm=1':'index.html';});
    }
    function leave(){goGameMap();}
    function exitG(){if(game)goGameMap();else close();}
    function quit(){var done=idx>=total;if(done)return exitG();
      if(!game){var qd=function(a){return a[ix()];};if(W.BL_DLG)W.BL_DLG.confirm(T('quit'),{danger:false,title:qd(['Leave this practice?','Sair desta prática?','¿Salir de esta práctica?']),ok:qd(['Leave','Sair','Salir']),cancel:qd(['Keep going','Continuar','Seguir'])}).then(function(k){if(k)close();});else if(W.confirm(T('quit')))close();return;}
      var made=idx+(state==='ask'?0:1);if(made<1)return leave();
      if(root.querySelector('.dz-xq'))return;
      var pop=el('div','dz-pop dz-xq'),card=el('div','dz-card');pop.setAttribute('role','alertdialog');pop.setAttribute('data-noi18n','');pop.setAttribute('aria-label',T('qtitle'));
      var img;if(game){img=LEO.card('worry');img.className='dz-lion leo-xq';}else{img=el('img','dz-lion');img.src='img/lion-off.png';img.alt='';img.width=90;img.height=105;}card.appendChild(img);
      card.appendChild(el('h2','',T('qtitle')));
      card.appendChild(el('p','big',T('qprog',{a:made,b:total})));
      var pb=el('div','dz-xpb'),pf=el('i');pf.style.width=Math.round(made/total*100)+'%';pb.appendChild(pf);card.appendChild(pb);
      card.appendChild(el('p','sv',T('qleft',{n:total-made})));
      var kb=el('button','dz-btn',T('qkeep'));kb.type='button';kb.addEventListener('click',function(){if(pop.parentNode)pop.parentNode.removeChild(pop);});
      var mb=el('button','dz-btn dz-ghost',T('map'));mb.type='button';mb.addEventListener('click',function(){mb.disabled=true;leave();});
      var row=el('div','dz-row');row.appendChild(kb);row.appendChild(mb);card.appendChild(row);pop.appendChild(card);root.appendChild(pop);
      try{kb.focus();}catch(e){}}
    x.addEventListener('click',quit);
    sb.addEventListener('click',function(){var on=!sndOn();try{localStorage.setItem('bl-duo-snd',on?'1':'0');}catch(e){}sb.className='dz-snd'+(on?'':' off');if(on)bell();else LEO.quiet();});

    function fxOff(){var h=D.documentElement.classList;return h.contains('fx-off')||h.contains('gx-lite')||reduced();}
    function fitMain(){try{inn.style.zoom='';var z=1;if(main.scrollHeight<=main.clientHeight+1)return;while(main.scrollHeight>main.clientHeight+1&&z>.6){z=Math.round((z-.03)*100)/100;inn.style.zoom=z;}}catch(e){}}
    function show(){
      VOX.stop();state='ask';foot.className='dz-foot';fb.hidden=true;fb.textContent='';if(game){LEO.clear(root);LEO.idle(root);if(!rv&&total>=5&&idx===total-1)LEO.lastQ(root);}
      btn.textContent=TB('check');btn.disabled=true;
      inn.textContent='';
      var s=steps[idx],g=s.g;
      if(game){var sc=el('div','dz-scene'),pw=el('div','dz-peep');faceSet(pw,nextPeep(),0);pw.style.background=PBG[Math.floor(Math.random()*PBG.length)];
      var bub=el('div','dz-bub'),chip=el('div','dz-chip',((rv?T('rvTitle'):(g.title?g.title+' · ':''))+(rv?' · ':'')+T('q',{a:idx+1,b:total})).toUpperCase());
      sc.appendChild(pw);sc.appendChild(bub);inn.appendChild(chip);}else inn.appendChild(el('p','dz-lab',(g.title?g.title+' · ':'')+T('q',{a:idx+1,b:total})));
      if(g.pre){if(!g.pre_){g.pre_=g.pre()||[];if(game&&W.I18N&&W.I18N.ptx){var pn=[];g.pre_.forEach(function(n){pn.push(n);if(n&&n.className==='instr'){var tt=W.I18N.ptx(n.textContent),mm=/^([\s\S]*?)\s*(?:Gramática|Grammar):\s*([\s\S]+)$/.exec(tt);if(mm){n.textContent=mm[1];var gl=el('p','dz-gram','Gramática: '+mm[2]);gl.setAttribute('data-noi18n','');pn.push(gl);}else n.textContent=tt;n.setAttribute('data-noi18n','');}});g.pre_=pn;}}if(g.pre_.length){var pw=el('div','dz-pre');g.pre_.forEach(function(n){if(n)pw.appendChild(n);});inn.appendChild(pw);}}
      if(game)inn.appendChild(sc);
      cur=s.it.make();s.it._say=cur.say;var skipN=null;
      if(game){var qe=null,ns=cur.nodes||[];for(var qi=0;qi<ns.length&&!qe;qi++){var nn=ns[qi];if(!nn||!nn.querySelector)continue;qe=(nn.classList&&nn.classList.contains('q'))?nn:nn.querySelector('.q');}
        if(qe&&qe.textContent.trim()){var dd=dialogOf(cur,qe);
          if(dd){var A=dd.sw?{n:dd.n2,cl:dd.cl}:{n:dd.n1,t:dd.t1},B=dd.sw?{n:dd.n1,t:dd.t1}:{n:dd.n2,cl:dd.cl};
            bub.appendChild(el('span','dz-nm',A.n));bub.appendChild(A.cl?A.cl:el('b','',A.t));
            var a1=peepNo(A.n,''),a2=peepNo(B.n,a1);
            faceSet(pw,a1,1);pw.style.background=PBG[nameHash(plain(A.n))%PBG.length];
            var sc2=el('div','dz-scene rev'),pw2=el('div','dz-peep'),bub2=el('div','dz-bub');
            faceSet(pw2,a2,2,.6);pw2.style.background=PBG[nameHash(plain(B.n))%PBG.length];
            bub2.appendChild(el('span','dz-nm',B.n));bub2.appendChild(B.cl?B.cl:el('b','',B.t));sc2.appendChild(pw2);sc2.appendChild(bub2);inn.appendChild(sc2);skipN=dd.cl;}
          else bub.appendChild(el('b','',(s.it.shown&&/^Correct the sentence\.?$/i.test(qe.textContent.trim()))?T('fixQ'):qe.textContent.trim()));qe.className+=' dz-sr';if(!(dd&&dd.sw))bub.setAttribute('aria-hidden','true');}
        else{var gt=g.title||'';if(/^Match the pictures with the words/i.test(gt))gt=['Choose the word that matches each picture.','Escolha a palavra que combina com a figura.','Elige la palabra que corresponde a cada imagen.'][(ix()===0&&!(W.BL_COURSE&&W.BL_COURSE.id==='es'))?1:ix()];
          if(/^[A-J]$|^Exercise\s*\d+$/i.test(gt.trim())){var hi=inn.querySelector('.dz-pre .instr,.dz-pre .hint');gt=(hi&&hi.textContent.trim())?hi.textContent.trim():T('chooseBest');}
          if(gt){chip.textContent=T('q',{a:idx+1,b:total}).toUpperCase();bub.appendChild(el('b','',gt));}else bub.appendChild(el('p','dz-lab',T('q',{a:idx+1,b:total})));}}
      if(game){try{(cur.nodes||[]).forEach(function(n){if(!n||!n.querySelectorAll)return;var bs=(n.matches&&n.matches('button.small'))?[n]:[].slice.call(n.querySelectorAll('button.small'));bs.forEach(function(b){if(/^(clear|limpar|borrar)$/i.test(b.textContent.trim())&&!b.classList.contains('dz-undo')){b.classList.add('dz-undo');b.textContent='\u21BA '+({'en':'Clear','pt':'Limpar','es':'Borrar'}[['en','pt','es'][ix()]]);b.setAttribute('data-noi18n','');}});});}catch(e){}}
      if(game)bankify(cur,s,steps);
      if(game&&cur.altFix){try{var bb1=bub.querySelector('b');if(bb1){bb1.textContent=cur.bubText;bb1.setAttribute('data-noi18n','');}var pi1=inn.querySelector('.dz-pre .instr');if(pi1)pi1.style.display='none';}catch(e){}}
      if(game){var pk=inn.querySelector('.dz-scene .dz-peep'),fk=pk&&pk.getAttribute('data-face'),ff=FACE[fk];VOX.pick(ff&&ff[0]==='p'?ff[1]:'',fk==='p-boy'||fk==='p-braids');VOX.context(root,s.it);inn.appendChild(VOX.badge());}
      var q=el('div','dz-q'+(cur.fixMode?' fix':''));(cur.nodes||[]).forEach(function(n){if(n&&n!==skipN)q.appendChild(n);});inn.appendChild(q);
      main.scrollTop=0;setBar(idx);if(game){VOX.preload(root);root.classList.remove('dz-noc');setTimeout(function(){root.classList.add('dz-noc');},700);fitMain();setTimeout(function(){if(cur&&!closed)fitMain();},350);}
      var f=inn.querySelector('input:not([type=radio]),select');if(f){try{f.focus({preventScroll:true});}catch(e){}}
    }
    function markOpts(r){try{var labs=[].slice.call(root.querySelectorAll('.dz-q label.opt')),norm=function(t){return String(t).replace(/\s+/g,' ').trim().toLowerCase();},mod=r.model?norm(r.model):'';
      var modKey=mod.split(':')[0].trim();
      labs.forEach(function(l){var inp=l.querySelector('input'),on=!!(inp&&inp.checked),val=inp?norm(inp.value):'',lt=norm(l.textContent);
        var isRight=r.tf?(val===(r.right?'v':'f')):(mod&&(lt===mod||lt===modKey||(val&&(val===mod||val===modKey))));
        if(r.ok){if(on)l.classList.add('dz-right');else l.classList.add('dz-dim');}
        else if(isRight)l.classList.add('dz-right');
        else if(on)l.classList.add('dz-wrongpick');
        else l.classList.add('dz-dim');});
      var chs=[].slice.call(root.querySelectorAll('.dz-q button.cho,.dz-q .pool .chip,.dz-q .pk button'));
      chs.forEach(function(b){var on=b.classList.contains('on')||b.getAttribute('aria-pressed')==='true',bt=norm(b.textContent),dv=norm(b.dataset&&b.dataset.v||'');
        var isRight=mod&&(bt===mod||bt===modKey||(dv&&(dv===mod||mod.indexOf(dv+' ')===0||mod.indexOf(dv+'.')===0)));
        if(r.ok){if(on)b.classList.add('dz-right');else if(b.closest&&b.closest('.pk'))b.classList.add('dz-dim');}
        else if(isRight)b.classList.add('dz-right');
        else if(on)b.classList.add('dz-wrongpick');
        else if(b.closest&&b.closest('.pk'))b.classList.add('dz-dim');});
      var wds=[].slice.call(root.querySelectorAll('.dz-q .wdrow .wd.x'));
      wds.forEach(function(b){b.classList.add(r.ok?'dz-right':'dz-wrongpick');});
      var flds=[].slice.call(root.querySelectorAll('.dz-q input.txt,.dz-q textarea,.dz-q .area,.dz-q .oline'));
      flds.forEach(function(f){if(f.style.display!=='none'&&!f.closest('[hidden]'))f.classList.add(r.ok?'dz-ans-ok':'dz-ans-bad');});
    }catch(e){}}
    /* resposta errada: guarda pergunta, resposta e gabarito; Gate.saveAttempt grava em attempt_errors, como na pagina normal */
    function noteErr(g,r){
      if(/^(No answer|Choose |Tap the wrong word|Write |Use all )/.test(r.msg||'')||!r.model)return;
      var q=root.querySelector('.dz-q');if(!q)return;var tx=q.querySelector('input.txt,textarea,select'),v=tx?String(tx.value||'').trim():'',ck=q.querySelector('input[type=radio]:checked,input[type=checkbox]:checked'),pk=q.querySelector('.pk button.on'),
        ls=function(s){return [].map.call(q.querySelectorAll(s),function(b){return b.textContent.trim();});},wx=ls('.wd.x'),ar=ls('.area .chip'),gv='';
      if(ck)gv=((ck.closest('label')||{}).textContent||ck.value).trim()+(v?' -> '+v:'');else if(pk)gv=pk.textContent.trim();else if(wx.length)gv=wx.join(' ')+(v?' -> '+v:'');else if(ar.length)gv=ar.join(' ');else gv=v;
      var k=q.cloneNode(true);[].forEach.call(k.querySelectorAll('button,.pool'),function(b){b.remove();});
      (g.errs=g.errs||[]).push({item:(k.textContent||'').replace(/\s+/g,' ').trim(),given:gv,expected:r.model});
    }
    function doCheck(){
      if(state!=='ask')return;
      var s=steps[idx],g=s.g,r=cur.get();
      if(!r.ok&&r.soft&&!s._soft){s._soft=1;fb.hidden=false;fb.textContent='';fb.appendChild(el('p','',r.soft));return;}   // quase certo ou resposta curta: uma segunda chance
      if(!rv&&!r.ok)try{noteErr(g,r);}catch(e){}
      try{cur.lock();}catch(e){}
      if(game)markOpts(r);
      state='done';btn.disabled=false;
      if(!rv){g.n++;if(r.ok){g.right++;right++;}else wrongs.push(s);}else if(r.ok)rvOk++;
      foot.className='dz-foot '+(r.ok?'ok':'bad');
      fb.hidden=false;fb.textContent='';
      var h3=el('h3','');h3.appendChild(el('span','dz-ic',r.ok?'✓':'✕'));h3.appendChild(D.createTextNode(r.ok?T('ok'):T('bad')));fb.appendChild(h3);
      if(!r.ok&&r.msg&&!/model answer|respuesta correcta|respuesta modelo/i.test(r.msg))fb.appendChild(el('p','',W.I18N&&I18N.ptx?I18N.ptx(r.msg):r.msg));
      if(r.ok&&r.warn)fb.appendChild(el('p','',r.warn));
      if(r.model&&!r.ok){var mb0=el('p','dz-model-box');mb0.appendChild(D.createTextNode(T('model')+': '));mb0.appendChild(el('b','',r.model));fb.appendChild(mb0);}
      if(s.it.why){var wb=whyBtn(s.it.why,!r.ok);if(wb)fb.appendChild(wb);}
      if(game){
        if(r.ok){VOX.sentence(root,s.it,r,380,true);combo++;if(lives<3&&lives>0&&!noLives)lifeCombo++;if(game&&(combo===10||combo===25))gm(function(d){if((d.mc||0)<combo)d.mc=combo;});var gx=rv?5:(10+(combo>=3?5:0));sessXP+=gx;xpAdd(gx);if(hudXp)hudXp.textContent='+'+sessXP+' XP';fb.appendChild(el('p','dz-xp',T('xp',{n:gx})));var sbt=VOX.sentBtn(root,s.it,r);if(sbt)fb.appendChild(sbt);
          if(combo>=3&&pill){pill.textContent=T('pill',{n:combo});pill.classList.remove('on');void pill.offsetWidth;pill.classList.add('on');}
          if(!noLives&&lives<3&&lives>0&&lifeCombo>=5){lifeCombo=0;gain();fb.appendChild(el('p','',T('back')));}else bell();}
        else{combo=0;lifeCombo=0;if(!rv)lose();buzz();}
        updCombo();
        LEO.react(root,r.ok,combo,rv);if(r.ok)faceGo(inn,0);
      }else (r.ok?bell:buzz)();
      setBar(idx+1);
      var last=!rv&&g.n===g.items.length;
      if(last&&g.save){
        var pr;W.BL_DUO_ERRS=g.errs||null;try{pr=Promise.resolve(g.save(g.right,g.items.length));}catch(e){pr=Promise.reject(e);}W.BL_DUO_ERRS=null;
        anySaved=true;pending.push(pr.catch(function(){failed=true;}));
      }
      var willRv=game&&!rv&&wrongs.length&&!passMin;
      btn.textContent=(over||idx+1>=total)?(over?TB('over'):(willRv?TB('cont'):TB('fin'))):TB('cont');
      try{btn.focus();}catch(e){}
    }
    function gameOver(){
      inn.textContent='';fb.hidden=true;foot.style.display='none';state='end';
      pending.push(xpSync());
      var pop=el('div','dz-pop dz-over'),card=el('div','dz-card');pop.setAttribute('role','alertdialog');pop.setAttribute('aria-label',T('over'));pop.setAttribute('data-noi18n','');
      var img=el('img','dz-lion');img.src='img/lion-off.png';img.alt='';img.width=150;img.height=175;card.appendChild(img);
      card.appendChild(el('h2','',T('over')));
      card.appendChild(el('p','',T('lostall')));
      card.appendChild(el('p','big',T('gscore',{r:right,t:idx+1})));
      var sv=el('p','sv',anySaved?T('saved'):'');card.appendChild(sv);
      var row=el('div','dz-row');
      var rb=el('button','dz-btn',T('retry'));rb.type='button';rb.addEventListener('click',function(){close(true);setTimeout(function(){start(Object.assign({},o,{force:true}));},60);});
      row.appendChild(rb);
      if(!/(^|\/)index\.html$|\/$/.test(W.location.pathname)||D.getElementById('bl-metro')){var mb=el('button','dz-btn dz-ghost',T('map'));mb.type='button';mb.addEventListener('click',function(){mb.disabled=true;goGameMap();});row.appendChild(mb);}
      var cb=el('button','dz-btn dz-ghost',T('close'));cb.type='button';cb.addEventListener('click',close);
      row.appendChild(cb);card.appendChild(row);pop.appendChild(card);root.appendChild(pop);
      Promise.all(pending).then(function(){if(failed)sv.textContent=T('nosave');});
      try{rb.focus();}catch(e){}
    }
    function startReview(){
      rv=true;mainTotal=total;steps=wrongs.map(function(w){return {g:w.g,it:w.it};});total=steps.length;idx=0;
      inn.textContent='';fb.hidden=true;foot.className='dz-foot';
      var w=el('div','dz-end');var h2=el('h2','',T('rvTitle')),pp=el('p','',TB('rvIntro'));h2.setAttribute('data-noi18n','');pp.setAttribute('data-noi18n','');w.appendChild(h2);w.appendChild(pp);inn.appendChild(w);
      btn.textContent=TB('cont');btn.disabled=false;state='intro';
    }
    function next(){if(over){gameOver();return;}idx++;if(idx>=total){if(game&&!rv&&wrongs.length&&!passMin){startReview();}else end();}else show();}
    var celeb=false; /* the celebration already has a roar, a fanfare and a sparkle: the star notes and the station chime stay quiet then */
    function gameDay(passed){var si=o.station;if(!game||!passed)return;var k=si&&si.city&&si.station?si.city+'|'+si.station:null,hr=new Date().getHours(),td=new Date(),ds=td.getFullYear()+'-'+String(td.getMonth()+1).padStart(2,'0')+'-'+String(td.getDate()).padStart(2,'0'),clean=!noLives&&lives===3&&!rv;
        gm(function(d){if(k){d.st=d.st||{};d.st[k]=1;}if(clean&&k)d.fl=1;if(hr<5)d.mn=1;d.gd=d.gd||[];if(d.gd.indexOf(ds)<0){d.gd.push(ds);if(d.gd.length>90)d.gd.shift();}});}
    /* one-line route: the ticket is stamped on the map (js/postal.js), so the exercise goes straight there. Returns false when the blue end screen is the one to show. */
    function mapEnd(){
      try{
        var inf=o.station,rp=W.Review&&W.Review.params&&W.Review.params();
        if(!game||!inf||W.BL_COURSE||!W.BLOne||!(rp?rp.mix:inf.one)||(W.LevelTest&&W.LevelTest.stage&&W.LevelTest.stage())||D.getElementById('bl-metro'))return false;
        var pct=total?right/total:0,pass=pct>=passMin,stars=pct>=.9?3:pct>=.6?2:(pct>0?1:0),l1=lvlInfo(xp0),l2=lvlInfo(xp0+sessXP);if(passMin>0&&!pass)stars=Math.min(stars,1);
        gameDay(pass);
        var c={t:0,station:inf.station,color:inf.color||'#14203f',ink:inf.ink||'#fff',right:right,total:total,xp:sessXP,stars:stars,pass:pass,level:l2.l>l1.l?l2.l:0,url:W.location.href};
        if(rp){c.rid=rp.rid;c.rev=1;}else{c.leg=inf.one.leg;c.i=inf.one.i;}
        foot.style.display='none';inn.style.pointerEvents='none';
        if(pass){if(LEO.voice()&&!over)LEO.fx('celebra',.7);else roar();confetti();}else roar();
        ['index.html','js/postal.js?v='+(W.BL_VERSION||'')].forEach(function(u){try{var k=D.createElement('link');k.rel='prefetch';k.href=u;D.head.appendChild(k);}catch(e){}});
        Promise.all([waitPending(2500),new Promise(function(ok){setTimeout(ok,reduced()?300:1150);})]).then(function(){
          var w=reduced()?0:430;c.net=failed?1:0;c.t=Date.now();try{sessionStorage.setItem('bl-cel',JSON.stringify(c));}catch(e){}
          if(w){var d=el('div','dz-doors');['l','r'].forEach(function(x){var q=el('i',x);q.style.background=c.color;d.appendChild(q);});D.body.appendChild(d);sfx('trem-chega',{v:.25,dur:.6});}
          setTimeout(goGameMap,w);});
        return true;
      }catch(e){return false;}}
    function popup(){
      var fly=avatarFly();
      if(!game)fanfare();else if(!over&&(total?right/total:0)>=passMin&&LEO.voice()){celeb=true;LEO.fx('celebra',.7);}else roar();
      confetti();
      setTimeout(function(){if(root.parentNode)buildPop();},fly?2950:0);
    }
    var TKT={pt:{done:'ESTAÇÃO COMPLETA',no:'AINDA NÃO',ok:'Acertos',of:'de',xp:'XP ganho',lv:'Nível',up:'subiu de nível!',st:'Estrelas',map:'Voltar ao mapa',close:'Fechar',next:'Próximo'},
      en:{done:'STATION COMPLETE',no:'NOT YET',ok:'Correct',of:'of',xp:'XP earned',lv:'Level',up:'level up!',st:'Stars',map:'Back to map',close:'Close',next:'Next'},
      es:{done:'ESTACIÓN COMPLETADA',no:'TODAVÍA NO',ok:'Aciertos',of:'de',xp:'XP ganado',lv:'Nivel',up:'¡subiste!',st:'Estrellas',map:'Volver al mapa',close:'Cerrar',next:'Siguiente'}};
    var WHO={shakespeare:['William Shakespeare','Playwright and poet'],curie:['Marie Curie','Physicist and chemist'],newton:['Isaac Newton','Physicist and mathematician'],darwin:['Charles Darwin','Naturalist'],lincoln:['Abraham Lincoln','16th US president'],franklin:['Benjamin Franklin','Inventor and statesman'],mlk:['Martin Luther King Jr.','Civil rights leader'],austen:['Jane Austen','Novelist'],christie:['Agatha Christie','Crime novelist'],angelou:['Maya Angelou','Poet and author'],parks:['Rosa Parks','Civil rights activist'],alice:['Alice','Girl from Wonderland'],sherlock:['Sherlock Holmes','Fictional detective'],peter:['Peter Pan','The boy who never grew up'],arthur:['King Arthur','Legendary king of Britain'],wilde:['Oscar Wilde','Playwright and wit'],joyce:['James Joyce','Novelist'],yeats:['W. B. Yeats','Poet'],elizabeth2:['Queen Elizabeth II','Queen of the United Kingdom'],
      cervantes:['Miguel de Cervantes','Escritor'],frida:['Frida Kahlo','Pintora'],goya:['Francisco de Goya','Pintor'],picasso:['Pablo Picasso','Pintor'],velazquez:['Diego Velázquez','Pintor'],bolivar:['Simón Bolívar','Libertador'],isabel:['Isabel la Católica','Reina de Castilla'],sanmartin:['José de San Martín','Libertador']};
    var CTRY={usa:'USA',england:'England',poland:'Poland',scotland:'Scotland',wales:'Wales',ireland:'Ireland',uk:'UK','flag-es.png':'España','flag-mx.png':'México','flag-ve.png':'Venezuela','flag-ar.png':'Argentina'};
    function buildTicketPop(){
      var X=TKT[uix()===1?'pt':uix()===2?'es':'en'],pct=total?right/total:0,passed=pct>=passMin,stars=pct>=.9?3:pct>=.6?2:(pct>0?1:0);
      if(passMin>0&&!passed)stars=Math.min(stars,1);
      gameDay(passed);
      var nx=null;try{nx=o.next?o.next():null;}catch(e){}
      var ch=pickCh(),who=WHO[ch.id]||[ch.id,''],ctry=CTRY[ch.cc]||'',inf=o.station||{};
      var pop=el('div','dz-pop'),card=el('div','dz-card tkc');pop.setAttribute('role','alertdialog');pop.setAttribute('aria-label',X.done);
      var lg=el('div','tk-logo');lg.appendChild(document.createTextNode('BRITLAND'));lg.appendChild(el('i','','ACADEMY'));card.appendChild(lg);
      var w=el('div','tk-w'),xx=el('div','tk-x'),tk=el('div','tk');
      var hd=el('div','tk-hd'),ln=el('span','tk-ln'),bd=el('span','tk-bdg');bd.style.background=inf.color||'#dc241f';
      bd.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2" width="14" height="15" rx="4" fill="'+(inf.ink||'#fff')+'"/><rect x="7.3" y="4.6" width="9.4" height="5" rx="1.3" fill="'+(inf.color||'#dc241f')+'"/><circle cx="8.8" cy="13.2" r="1.2" fill="'+(inf.color||'#dc241f')+'"/><circle cx="15.2" cy="13.2" r="1.2" fill="'+(inf.color||'#dc241f')+'"/><path d="M7.5 21l2.2-3.4M16.5 21l-2.2-3.4" stroke="'+(inf.ink||'#fff')+'" stroke-width="1.8" stroke-linecap="round"/></svg>';
      ln.appendChild(bd);ln.appendChild(document.createTextNode(String(inf.line||'BRITLAND').toUpperCase()));hd.appendChild(ln);
      if(inf.flagHTML){var fl=el('span','tk-fl');fl.innerHTML=inf.flagHTML;hd.appendChild(fl);}
      tk.appendChild(hd);tk.appendChild(el('div','tk-st',inf.station||T('gdone')));
      tk.appendChild(el('span','tk-sp'+(passed?'':' no'),passed?X.done:X.no));tk.appendChild(el('hr'));
      var dl=el('dl');function cell(k,v){var d=el('div');d.appendChild(el('dt','',k));var dd=el('dd');if(typeof v==='string')dd.textContent=v;else dd.appendChild(v);d.appendChild(dd);dl.appendChild(d);}
      var l1=lvlInfo(xp0),l2=lvlInfo(xp0+sessXP),lvTxt=sessXP>0?(l2.l+(l2.l>l1.l?' · '+X.up:'')):String(l1.l);
      cell(X.ok,right+' '+X.of+' '+total);cell(X.xp,sessXP>0?'+'+sessXP:'—');cell(X.lv,lvTxt);
      var sw=el('span','tk-stars');sw.setAttribute('aria-label',stars+' / 3');for(var i=0;i<3;i++){var sp=el('span',i<stars?'on':'','★');if(i<stars)sp.style.animationDelay=(2.7+i*.45)+'s';sw.appendChild(sp);}cell(X.st,sw);
      tk.appendChild(dl);
      if(rv&&rvOk===steps.length)tk.appendChild(el('p','dz-xp',T('rvPerfect')));
      if(o.verdict){try{var vt=o.verdict(right,total);if(vt)tk.appendChild(el('p','tk-vd',vt));}catch(e){}}
      if(stars===3&&passed)tk.appendChild(el('div','tk-sw'));
      xx.appendChild(tk);w.appendChild(xx);card.appendChild(w);
      var cur=el('div','tk-cur'),pw=el('div','tk-pw'),pt=el('div','tk-pt'),im=el('img');im.src=ch.img;im.alt='';pt.appendChild(im);pw.appendChild(pt);
      var wh=el('div','tk-who');wh.appendChild(el('b','',who[0]));var cc=el('div','c'),fi=el('img');fi.src=ch.flag;fi.alt='';cc.appendChild(fi);cc.appendChild(document.createTextNode(ctry));wh.appendChild(cc);if(who[1])wh.appendChild(el('small','',who[1]));pw.appendChild(wh);cur.appendChild(pw);
      var say=ch.say[Math.min(2,Math.max(0,3-stars))],sb=el('div','tk-say',say[0]);sb.appendChild(el('em','',say[1]));cur.appendChild(sb);card.appendChild(cur);
      var sv=el('p','sv',T('saved'));card.appendChild(sv);
      var row=el('div','dz-row');
      var home=!/(^|\/)index\.html$|\/$/.test(W.location.pathname)||!!D.getElementById('bl-metro'),mb=null;
      /* no Modo Jogo, "Siguiente" e "Volver al mapa" levavam ao mesmo lugar (o metro com o trem andando): so o botao do mapa aparece */
      if(nx&&!home){var nb=el('button','dz-btn',X.next);nb.type='button';nb.addEventListener('click',function(){close(true);setTimeout(nx,60);});row.appendChild(nb);}
      if(home){mb=el('button','dz-btn',X.map);mb.type='button';mb.addEventListener('click',function(){mb.disabled=true;goGameMap();});row.insertBefore(mb,row.firstChild);if(nb)nb.className='dz-btn dz-ghost';}
      if(!(game&&mb)){var cb=el('button',nx||mb?'dz-btn dz-ghost':'dz-btn',X.close);cb.type='button';cb.addEventListener('click',function(){exitG();});row.appendChild(cb);}
      card.appendChild(row);pop.appendChild(card);root.appendChild(pop);
      /* sounds: paper, stamp, one note per star, station bell on 3 stars */
      sfx('pagina',{v:.5});sfx('carimbo',{v:stars<=1?.5:.85,at:1.78});
      if(!celeb)for(var q=0;q<stars;q++)star(q,2.7+q*.45);
      if(!celeb&&stars===3&&passed)sfx('sino',{v:.4,at:4.3});
      if(right===total&&total>0)setTimeout(function(){if(root.parentNode)fireworks(root);},2700);
      if(game)LEO.finish(root,{over:over,level:l2.l>l1.l,pct:total?right/total:0,passed:passed,delay:reduced()?200:4300});
      Promise.all(pending).then(function(){if(failed)sv.textContent=T('nosave');});
      setTimeout(function(){try{(mb||nb||cb).focus();}catch(e){}},reduced()?50:4300);
    }
    function buildPop(){
      if(game){buildTicketPop();return;}
      var pct=total?right/total:0,stars=pct>=.9?3:pct>=.6?2:(pct>0?1:0);
      var nx=null;try{nx=o.next?o.next():null;}catch(e){}
      var pop=el('div','dz-pop'),card=el('div','dz-card');pop.setAttribute('role','alertdialog');pop.setAttribute('aria-label',T('gdone'));pop.setAttribute('data-noi18n','');
      var lg=el('div','dz-logo'),li=el('img');li.src='img/britland-shield.svg';li.alt='';lg.appendChild(li);lg.appendChild(window.BLWordmark?BLWordmark({center:true,k:6.08,tag:'div',style:'margin:0 auto'}):el('b','','BRITLAND ACADEMY'));lg.appendChild(el('u',''));card.appendChild(lg);
      var ch=pickCh();card.appendChild(flagRow(ch));setTimeout(function(){if(root.parentNode)playTune(tuneKey(ch.flag));},300);
      var hero=el('div','dz-hero');hero.appendChild(famBox(ch));hero.appendChild(medal(Math.max(1,stars)));card.appendChild(hero);
      var say=ch.say[Math.min(2,Math.max(0,3-stars))],sy=el('p','dz-say',say[1]);card.appendChild(sy);
      var st=el('div','dz-stars');st.setAttribute('aria-label',stars+' / 3');
      for(var i=0;i<3;i++){var sp=el('span',i<stars?'on':'off','★');sp.style.animationDelay=(.5+i*.25)+'s';st.appendChild(sp);}
      card.appendChild(st);
      if(o.verdict){try{var vt=o.verdict(right,total);if(vt)card.appendChild(el('p','dz-say',vt));}catch(e){}}
      for(var q=0;q<stars;q++)(function(q){setTimeout(function(){if(root.parentNode)star(q,0);},500+q*250);})(q);
      card.appendChild(el('h2','',T('gdone')));
      card.appendChild(el('p','big',T('gscore',{r:right,t:total})));
      if(sessXP>0){card.appendChild(el('p','dz-xp',T('xpGot',{n:sessXP})));if(rv&&rvOk===steps.length)card.appendChild(el('p','dz-xp',T('rvPerfect')));
        var l1=lvlInfo(xp0),l2=lvlInfo(xp0+sessXP),lv2=el('div','dz-lvl',T('lvl',{n:l2.l})+(l2.l>l1.l?' · '+T('lvlUp'):''));var bb=el('i'),bi=el('b');bi.style.width=l2.p+'%';bb.appendChild(bi);lv2.appendChild(bb);card.appendChild(lv2);}
      var sv=el('p','sv',T('saved'));card.appendChild(sv);
      var row=el('div','dz-row');
      if(nx){var nb=el('button','dz-btn',T('gnext'));nb.type='button';nb.addEventListener('click',function(){close(true);setTimeout(nx,60);});row.appendChild(nb);}
      var home=game&&(!/(^|\/)index\.html$|\/$/.test(W.location.pathname)||!!D.getElementById('bl-metro'));
      var mb=null;
      if(home){mb=el('button','dz-btn',T('map'));mb.type='button';mb.addEventListener('click',function(){mb.disabled=true;goGameMap();});row.insertBefore(mb,row.firstChild);if(nb)nb.className='dz-btn dz-ghost';}
      if(!(game&&mb)){var cb=el('button',nx||mb?'dz-btn dz-ghost':'dz-btn',T('close'));cb.type='button';cb.addEventListener('click',function(){exitG();});row.appendChild(cb);}
      card.appendChild(row);pop.appendChild(card);root.appendChild(pop);
      if(right===total&&total>0)fireworks(root);
      Promise.all(pending).then(function(){if(failed)sv.textContent=T('nosave');});
      try{(mb||nb||cb).focus();}catch(e){}
    }
    function end(){
      if(rv){total=mainTotal;idx=total;if(rvOk===steps.length){sessXP+=20;xpAdd(20);if(hudXp)hudXp.textContent='+'+sessXP+' XP';if(game)gm(function(d){d.rv=1;});}}
      pending.push(xpSync());
      setBar(total);
      if(game&&mapEnd()){state='end';fb.hidden=true;return;}
      if(game){inn.textContent='';fb.hidden=true;foot.className='dz-foot';foot.style.display='none';state='end';popup();return;}
      inn.textContent='';fb.hidden=true;foot.className='dz-foot';
      var w=el('div','dz-end');
      var pct=total?right/total:0;
      var em=el('div','em');em.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:var(--chip,rgba(201,161,59,.16));color:var(--accent,#c9a13b);margin:0 auto 8px';
      em.appendChild(svgIco(pct>=.8?'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a2 2 0 0 0 0 4h3M17 6h3a2 2 0 0 1 0 4h-3"/>':'<path d="M5 12.5l4.5 4.5L19 7.5"/>',36));
      w.appendChild(em);
      w.appendChild(el('h2','',T('done')));
      w.appendChild(el('p','big',T('score',{r:right,t:total})));
      var st=el('p','',''+T('saved'));w.appendChild(st);
      inn.appendChild(w);
      btn.textContent=TB('fin');btn.disabled=false;state='end';
      if(pct>=.5){confetti();fanfare();}
      Promise.all(pending).then(function(){if(failed)st.textContent=T('nosave');});
    }
    btn.addEventListener('click',function(){
      if(state==='ask')doCheck();
      else if(state==='intro')show();
      else if(state==='done')next();
      else if(state==='end')exitG();
    });
    try{show();}catch(e){if(game){try{goGameMap();}catch(x){close(true);}}else close(true);}
  }

  function cta(onclick){
    var d=el('div','duo-cta');
    if(!gameOn()){
      var a=el('button','btn primary','▶ '+T('ctaOn'));a.type='button';
      a.addEventListener('click',function(){try{localStorage.setItem('bl-game','1');localStorage.setItem('bl-tfx','in:'+Date.now());}catch(e){}location.reload();});
      d.appendChild(a);d.appendChild(el('p','',T('ctaOnHint')));return d;
    }
    var b=el('button','btn primary','▶ '+T('cta'));b.type='button';b.addEventListener('click',function(){actx();onclick();});
    d.appendChild(b);d.appendChild(el('p','',T('ctaHint')));
    return d;
  }
  W.Duo={start:start,cta:cta,T:T,game:gameOn,leoMap:function(k){LEO.leoMap(k);},leoMapShow:function(k){LEO.mapShow(k);}};
})();
