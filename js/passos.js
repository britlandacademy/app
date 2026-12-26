/* Teste de nivel: conta, sem identificar ninguem, ate onde cada pessoa vai (abriu, idioma, nome, respondendo, terminou).
   Nao envia nome, contato nem IP; respeita "Do Not Track"; quem esta logado (aluno ou professor) nao entra na conta.
   BLPassos(passo, pergunta, idioma) · BLPassos.origem() = de onde a pessoa veio, para o resultado. Servidor: rpc placement_step. */
(function(W){
'use strict';
var SB='https://isrvmwebubjcvzxkorpf.supabase.co',KEY='sb_publishable_cIRcz6EVh4m_rfv_e5hrEg_1-4Y92FL';
var off=false,sid='',cur={step:0,q:0,lang:''},tm=null,org='',ref='';
try{
  var ua=navigator.userAgent||'';if(navigator.doNotTrack==='1'||/bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua))off=true;
  for(var i=0;i<localStorage.length;i++)if(/^sb-.*-auth-token$/.test(localStorage.key(i)))off=true;
}catch(e){}
try{var q=new URLSearchParams(location.search);org=(q.get('origem')||q.get('o')||q.get('utm_source')||sessionStorage.getItem('bl_o')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,30);if(org)sessionStorage.setItem('bl_o',org);}catch(e){}
try{if(document.referrer){var u=new URL(document.referrer);ref=u.hostname.replace(/^www\./,'');if(ref===location.hostname.replace(/^www\./,'')){ref='';if(!org&&!/^\/app\//.test(u.pathname))org='site';}}}catch(e){}
function novo(){sid=(W.crypto&&crypto.randomUUID)?crypto.randomUUID():(String(Math.random()).slice(2)+String(Math.random()).slice(2)).slice(0,32);cur={step:0,q:0,lang:''};}
novo();
function manda(){clearTimeout(tm);tm=null;if(off||!cur.step)return;var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  try{fetch(SB+'/rest/v1/rpc/placement_step',{method:'POST',keepalive:true,headers:{'content-type':'application/json',apikey:KEY},body:JSON.stringify({p:{sid:sid,step:cur.step,q:cur.q,lang:cur.lang,origin:org,ref:ref,device:/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'celular':'pc',tz:tz}})}).catch(function(){});}catch(e){}}
function BLPassos(step,q,lang){
  try{if(step===2&&document.readyState==='loading'){cur.lang=lang||'';return;} /* espanhol: o idioma ja vem escolhido, nao foi a pessoa */
    if(cur.step===5&&step<5)novo();
    var mudou=step>cur.step||(q||0)>cur.q||(lang&&lang!==cur.lang);if(!mudou)return;
    cur.step=Math.max(cur.step,step);cur.q=Math.max(cur.q,q||0);if(lang)cur.lang=lang;
    if(step===4&&q>1){if(!tm)tm=setTimeout(manda,2500);}else manda();}catch(e){}}
BLPassos.origem=function(){return org;};
W.BLPassos=BLPassos;
/* so conta como aberto quem ficou 2 s com a pagina visivel */
var v=0,t=setInterval(function(){if(!document.hidden&&++v>=2){clearInterval(t);BLPassos(1);}},1000);
W.addEventListener('pagehide',function(){if(tm)manda();});
})(window);
