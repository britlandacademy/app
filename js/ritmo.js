/* Tempo de cada exercicio e vezes que o aluno saiu do app no meio dele (tabela public.study_time). So o professor ve, no relatorio da ficha.
   Comeca no primeiro toque dentro da pagina e termina quando o resultado e salvo. Tempo parado (90 s sem tocar) e tempo fora do app nao contam. */
(function(){
'use strict';
var W=window,D=document,o=null,IDLE=90000,AWAY=5000,on=false,secs=0,last=0,leaves=0,away=0,hid=0;
function now(){return Date.now();}
function zero(){on=false;secs=0;last=0;leaves=0;away=0;hid=0;}
function mark(){if(D.hidden)return;var t=now();if(!on){on=true;secs=0;leaves=0;away=0;}else if(last)secs+=Math.min(t-last,IDLE);last=t;}
function touch(e){if(!e.isTrusted)return;var x=e.target;if(!x||!x.closest||!x.closest('form,#bl-duo,.card,.item'))return;mark();}
function vis(){if(!on)return;var t=now();if(D.hidden){if(last)secs+=Math.min(t-last,IDLE);last=0;hid=t;}
  else{if(hid&&t-hid>=AWAY){leaves++;away+=t-hid;if(t-hid>18e5){zero();return;}}hid=0;last=t;}}
function save(kind,a){
  if(!on)return;mark();var s=Math.round(secs/1000),row={lang:o.es?'es':'en',kind:String(kind).slice(0,20),lesson:W.CBUS?a.l+1000:a.l,ex:String(a.e).slice(0,40),secs:Math.min(7200,s),leaves:Math.min(200,leaves),away:Math.min(86400,Math.round(away/1000)),game:!!D.getElementById('bl-duo')};
  zero();if(s<3||navigator.onLine===false)return;
  try{(o.sb.schema?o.sb.schema('public'):o.sb).from('study_time').insert(row).then(function(){},function(){});}catch(e){}
}
W.BLRitmo={init:function(x){
  if(o||!x||!x.sb||x.admin||!W.Gate||!/(^|\/)(exercises|workbook|check|gramatica|dele)(\.html)?$/.test(location.pathname))return;o=x;
  ['pointerdown','keydown','input','change'].forEach(function(k){D.addEventListener(k,touch,true);});D.addEventListener('visibilitychange',vis);
  var f=Gate.saveAttempt;Gate.saveAttempt=function(kind,a){try{save(kind,a);}catch(e){}return f.apply(Gate,arguments);};
}};
})();
