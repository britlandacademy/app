/* Painel do professor: avisa quando a conta do navegador mudou em outra aba.
   O login vale para o navegador inteiro. Se outra aba entra com uma conta de aluno (ou sai da conta), esta
   continua aberta com cara de professor, mas o banco passa a recusar tudo o que for salvo. Aqui a tela e travada com uma faixa
   no topo e volta sozinha quando a conta de professor voltar. */
(function(){
var sb=null,me=null,bar=null,shown='',busy=null,again=false,locked=[],prev=null;
var CSS='.blacct-v{position:fixed;inset:0;z-index:100000;background:rgba(249,244,230,.6)}'
+'.blacct{position:fixed;top:0;left:0;right:0;z-index:100001;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;justify-content:center;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top,0px)) 18px 12px;background:#0b1733;border-bottom:3px solid #c9a13b;color:#f9f4e6;font-size:1rem;line-height:1.4;text-align:center}'
+'.blacct p{margin:0;color:inherit;overflow-wrap:anywhere}.blacct b{color:#e4c06a}.blacct-a{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}'
+'.blacct button{font:inherit;font-weight:700;min-height:44px;margin:0;padding:0 22px;border-radius:99px;cursor:pointer;border:2px solid #c9a13b;background:#c9a13b;color:#1a1405}.blacct button:hover{background:#e4c06a;border-color:#e4c06a}'
+'.blacct button.n{background:transparent;color:#f9f4e6;border-color:#4a5f92}.blacct button.n:hover{background:transparent;border-color:#c9a13b}'
+'.blacct button:focus-visible{outline:3px solid #e4c06a;outline-offset:2px}'
+'@media (max-width:560px){.blacct-a{width:100%}.blacct-a button{flex:1;padding:0 12px}}';
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function hide(){
  if(!bar)return;bar.forEach(function(n){n.remove();});bar=null;shown='';
  locked.forEach(function(n){n.inert=false;});locked=[];
  try{if(prev&&prev.focus)prev.focus({preventScroll:true});}catch(e){}prev=null;
}
function hasToken(){try{return Object.keys(localStorage).some(function(k){return /^sb-.*-auth-token$/.test(k);});}catch(e){return true;}}
function warn(kind,email){
  var id=kind+'|'+(email||'');if(shown===id)return;hide();shown=id;prev=document.activeElement;
  if(!document.getElementById('blacct-css')){var st=mk('style',null,CSS);st.id='blacct-css';document.head.append(st);}
  var v=mk('div','blacct-v'),b=mk('div','blacct'),p=mk('p'),ac=mk('div','blacct-a'),ok,no;
  b.setAttribute('role','alert');b.setAttribute('data-noi18n','1');
  if(kind==='out'){
    p.append(mk('b',null,'Você saiu da conta de professor.'),' Entre de novo para continuar.');
    ok=mk('button',null,'Entrar');ok.onclick=function(){location.reload();};
  }else{
    p.append(mk('b',null,'Você está na conta de aluno'+(email?' ('+email+')':'')+'.'),' Entre como professor para salvar no painel.');
    no=mk('button','n','Ir para o app do aluno');no.type='button';no.onclick=function(){location.href='index.html';};ac.append(no);
    ok=mk('button',null,'Entrar como professor');ok.onclick=function(){ok.disabled=true;Gate.signOut();};
  }
  ok.type='button';ac.append(ok);b.append(p,ac);
  Array.prototype.forEach.call(document.body.children,function(n){if(!n.inert&&!/^(SCRIPT|STYLE)$/.test(n.tagName)){n.inert=true;locked.push(n);}});
  document.body.append(v,b);bar=[v,b];ok.focus({preventScroll:true});
}
function check(){
  if(!sb||!me||navigator.onLine===false)return Promise.resolve();
  if(busy){again=true;return busy;}
  busy=sb.auth.getSession().then(function(r){
    if(r.error)return;
    var s=r.data&&r.data.session;
    if(!s){if(!hasToken())warn('out');return;}
    if(!s.user||!s.user.id)return;
    if(s.user.id===me){hide();return;}
    return sb.from('profiles').select('is_admin').eq('id',s.user.id).maybeSingle().then(function(p){
      if(p.error)return;
      if(p.data&&p.data.is_admin){hide();return;}
      warn('stu',s.user.email);
    });
  }).catch(function(){}).then(function(){busy=null;if(again){again=false;return check();}});
  return busy;
}
window.BLAcct={check:check};
window.addEventListener('bl:ctx',function(){
  if(sb||!window.BL_CTX||!BL_CTX.user||!window.Gate||!Gate.sb)return;
  sb=Gate.sb;me=BL_CTX.user.id;
  /* setTimeout: o supabase-js nao aceita outra chamada de auth dentro deste aviso */
  sb.auth.onAuthStateChange(function(){setTimeout(check,0);});
  window.addEventListener('storage',function(e){if(!e.key||/^sb-.*-auth-token$/.test(e.key))check();});
  window.addEventListener('focus',check);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
});
})();
