/* Painel > Alunos > Acesso: ao bloquear um aluno, pergunta o motivo geral da saida (opcional) e, se ele vai voltar, o mes.
   Guarda em student_exit (so admin). Sem texto livre de proposito: nada de saude, opiniao ou detalhe pessoal.
   BLSaida.pergunta(aluno,{editar}) -> Promise<false|{reason,back}> · grava(sb,id,r) · voltou(sb,id) · linha(sb,aluno) = "Saiu em..." na ficha */
(function(W){
'use strict';
var D=document,M=[['volta','Vai voltar'],['preco','Preço'],['horario','Horário'],['tempo','Falta de tempo'],['metodo','Método'],['pessoal','Pessoal'],['nao_sei','Não sei']];
function css(){if(D.getElementById('sd-css'))return;var s=D.createElement('style');s.id='sd-css';s.textContent=
'.sd-n{max-height:calc(100vh - 330px);min-height:120px;overflow:auto;margin:0 -4px;padding:0 4px 4px}.sd-p{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.sd-p button{border-radius:99px!important;min-height:42px;padding:6px 16px;border:2px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer;margin:0;box-shadow:none}.sd-p button[aria-pressed=true]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}.sd-p button:focus-visible{outline:3px solid var(--gold2,#e4c06a);outline-offset:2px}'+
'.sd-q{margin:18px 0 0;font-weight:700}.sd-q+.sd-p{margin-top:10px}.sd-l{font-size:.84rem;line-height:1.4;margin:6px 0 0}.sd-l button{border:0;background:none;color:inherit;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:4px 0;min-height:0;box-shadow:none}';D.head.appendChild(s);}
function hoje(){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function mes(d,ano){var t=new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',month:'long'}).format(new Date(d+'T12:00:00Z'));return t+(ano&&d.slice(0,4)!==hoje().slice(0,4)?' de '+d.slice(0,4):'');}
function meses(){var h=hoje(),y=+h.slice(0,4),m=+h.slice(5,7),o=[];for(var i=0;i<7;i++){o.push(y+'-'+('0'+m).slice(-2)+'-01');if(++m>12){m=1;y++;}}return o;}
function rot(k){for(var i=0;i<M.length;i++)if(M[i][0]===k)return M[i][1];return '';}
function pilulas(l,val,fn,nome){var d=D.createElement('div');d.className='sd-p';d.setAttribute('role','group');d.setAttribute('aria-label',nome);
  l.forEach(function(x){var b=D.createElement('button');b.type='button';b.textContent=x[1];b.dataset.k=x[0];b.setAttribute('aria-pressed',String(val===x[0]));b.onclick=function(){val=val===x[0]?null:x[0];[].forEach.call(d.children,function(c){c.setAttribute('aria-pressed',String(c.dataset.k===val));});fn(val);};d.appendChild(b);});return d;}
function pergunta(p,o){css();o=o||{};var r={reason:o.reason||null,back:o.back||null},n=D.createElement('div'),q=D.createElement('div');
  function volta(){q.textContent='';if(r.reason!=='volta'){r.back=null;return;}var t=D.createElement('p');t.className='sd-q';t.textContent='Em que mês?';q.appendChild(t);q.appendChild(pilulas(meses().map(function(m){return [m,mes(m).replace(/^./,function(c){return c.toUpperCase();})];}),r.back,function(v){r.back=v;},'Mês da volta'));}
  n.className='sd-n';n.appendChild(pilulas(M,r.reason,function(v){r.reason=v;volta();if(v==='volta'&&q.scrollIntoView)q.scrollIntoView({block:'nearest'});},'Motivo da saída'));n.appendChild(q);volta();
  var nm=p.name||p.email;return W.BL_DLG.confirm((o.editar?'':'O acesso ao app fecha agora. ')+'Qual foi o motivo da saída? É opcional, e só você vê.',{title:o.editar?'Saída de '+nm:'Bloquear '+nm+'?',ok:o.editar?'Salvar':'Bloquear',cancel:'Voltar',danger:!o.editar,node:n}).then(function(ok){return ok?r:false;});}
function ult(sb,id){return Promise.resolve(sb.from('student_exit').select('id,at,reason,back_month').eq('user_id',id).is('returned_at',null).order('at',{ascending:false}).limit(1)).then(function(r){if(r.error)throw r.error;return (r.data||[])[0]||null;});}
function grava(sb,id,r){return ult(sb,id).then(function(a){var v={reason:r.reason,back_month:r.back};return a?sb.from('student_exit').update(v).eq('id',a.id):sb.from('student_exit').insert(Object.assign({user_id:id},v));}).then(function(q){if(q&&q.error)throw q.error;D.dispatchEvent(new CustomEvent('bl-saida'));});}
function voltou(sb,id){return Promise.resolve(sb.from('student_exit').update({returned_at:new Date().toISOString()}).eq('user_id',id).is('returned_at',null)).then(function(q){if(q&&q.error)throw q.error;});}
function linha(sb,p,feito){css();var e=D.createElement('p');e.className='sd-l';e.hidden=true;
  function mostra(){return ult(sb,p.id).then(function(a){e.textContent='';e.hidden=false;var t=a&&a.reason?rot(a.reason)+(a.back_month?' em '+mes(a.back_month,true):''):'Motivo não anotado';e.appendChild(D.createTextNode(t+' · '));
    var b=D.createElement('button');b.type='button';b.textContent=a&&a.reason?'Alterar':'Anotar motivo';b.onclick=function(){pergunta(p,{editar:true,reason:a&&a.reason,back:a&&a.back_month}).then(function(r){if(!r)return;grava(sb,p.id,r).then(function(){if(feito)feito();return mostra();}).catch(function(){W.BL_DLG.alert('Não consegui salvar o motivo. Verifique a conexão e tente de novo.');});});};e.appendChild(b);},function(){});}
  function ouve(){if(!e.isConnected){D.removeEventListener('bl-saida',ouve);return;}mostra();}D.addEventListener('bl-saida',ouve);mostra();return e;}
W.BLSaida={pergunta:pergunta,grava:grava,voltou:voltou,linha:linha,mes:mes};
})(window);
