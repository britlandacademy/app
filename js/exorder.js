/* Britland Academy: exercicios com mais erros por ultimo (Exercises e Workbook).
   A ordem vem da taxa de erro da 1a tentativa de cada aluno (RPC exercise_difficulty, so com 3 alunos ou mais).
   Usa a copia guardada no aparelho para a pagina nao mudar de ordem enquanto o aluno faz os exercicios; a copia nova vale na proxima abertura. */
(function(){
'use strict';
var KEY='bl-exdiff',MID=30,map={};
try{map=(JSON.parse(localStorage.getItem(KEY))||{}).m||{};}catch(e){map={};}
function rate(id){return typeof map[id]==='number'?map[id]:MID;}
/* quase certo: mesma quantidade de palavras e uma so diferenca de uma letra (pares que sao outra palavra nao contam) */
var OUTRA={these:1,those:1,this:1,that:1,their:1,there:1,then:1,than:1,them:1,they:1,here:1,hear:1,his:1,her:1,has:1,had:1,have:1,man:1,men:1,woman:1,women:1,was:1,were:1,where:1,is:1,in:1,it:1,on:1,an:1,a:1,at:1,are:1,our:1,your:1,you:1};
function dist1(a,b){
  if(a===b||Math.abs(a.length-b.length)>1)return false;
  var i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
  var p=a.slice(i),q=b.slice(i);
  return p.slice(1)===q.slice(1)||p.slice(1)===q||p===q.slice(1)||(p.length===q.length&&p[0]===q[1]&&p[1]===q[0]&&p.slice(2)===q.slice(2));
}
window.ExOrder={
  /* gram: na gramatica, letra final a mais ou a menos muda o sentido (reads/read), entao nao conta como quase */
  near:function(a,b,gram){
    var x=a.split(' '),y=b.split(' '),n=0;if(x.length!==y.length)return false;
    for(var i=0;i<x.length;i++){if(x[i]===y[i])continue;if(OUTRA[x[i]]||!dist1(x[i],y[i])||(gram&&(x[i].slice(0,-1)===y[i]||y[i].slice(0,-1)===x[i])))return false;n++;}
    return n===1;
  },
  /* aviso quando o audio nao toca: interrompido por outro toque = sem aviso; bloqueado pelo navegador = tocar de novo */
  audioMsg:function(e,txt){var n=e&&e.name;return n==='AbortError'?'':(n==='NotAllowedError'?'Toque de novo em Listen para ouvir.':txt);},
  QUASE:'Quase! Falta acertar uma letra. Corrija a ortografia e confira de novo.',
  FRASE:'Responda com a frase completa, repetindo as palavras da pergunta, e confira de novo.',
  sort:function(list,idOf){
    return list.map(function(x,i){return {x:x,i:i,r:rate(idOf(x))};}).sort(function(a,b){return a.r-b.r||a.i-b.i;}).map(function(o){return o.x;});
  },
  refresh:function(sb){
    var old=0;try{old=(JSON.parse(localStorage.getItem(KEY))||{}).t||0;}catch(e){}
    if(!sb||Date.now()-old<864e5||navigator.onLine===false)return;
    try{sb.rpc('exercise_difficulty').then(function(r){
      if(!r||r.error||!r.data)return;var m={};r.data.forEach(function(d){m[d.ex]=d.pct;});
      try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),m:m}));}catch(e){}
    },function(){});}catch(e){}
  }
};
})();
