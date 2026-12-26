/* Britland: grammar reinforcement inside Workbook and Grammar Exercises (normal and Game Mode) - English app only.
   When the student is in "reinforcement" for a grammar unit, up to 3 multiple-choice items of that unit (easy to hard, from the book bank)
   are added as one extra group at the end of the lesson's Duo session. Every answer is reported with grammar_report (src 'reinforce').
   GrammarRF.report(id, ok, src) is also used by review.js. */
(function(){
'use strict';
var W=window,D=document,WORKER='https://britland-grammar.pscenesp.workers.dev/g/',cache=null,busy=false,figs={};
function en(){return !(W.BL_COURSE&&W.BL_COURSE.id==='es');}
var isCheck=/check\.html$/.test(W.location.pathname);
function sbOk(){return W.Gate&&Gate.sb&&Gate.sb.rpc;}
function report(id,ok,src){try{if(!en()||!sbOk()||!id)return;Promise.resolve(Gate.sb.rpc('grammar_report',{p_id:String(id),p_ok:!!ok,p_src:src||'grammar'})).then(function(){},function(){});}catch(e){}}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function figure(path){
  var f=String(path||'').replace(/^grammar\//,'');if(!f)return null;
  var b=el('div');b.style.cssText='margin:0 0 12px;border:1px solid var(--line,#2a2f3a);border-radius:10px;padding:6px;text-align:center;min-height:40px';
  var im=el('img');im.alt='';im.style.cssText='display:block;max-width:100%;height:auto;margin:0 auto;border-radius:6px';b.appendChild(im);
  function go(){
    if(figs[f]){im.src=figs[f];return;}
    Gate.sb.auth.getSession().then(function(r){var s=r&&r.data&&r.data.session;if(!s)throw 0;return fetch(WORKER+encodeURIComponent(f),{headers:{Authorization:'Bearer '+s.access_token}});})
      .then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(bl){figs[f]=URL.createObjectURL(bl);im.src=figs[f];})
      .catch(function(){b.textContent='Não foi possível carregar a figura. Toque para tentar de novo.';b.style.color='var(--bad,#e57373)';b.style.cursor='pointer';b.onclick=function(){b.textContent='';b.style.color='';b.appendChild(im);b.onclick=null;go();};});
  }
  go();return b;
}
function item(it,n,src){
  var opts=shuffle(it.opts.map(function(t,i){return {t:t,c:i===0};})),fs=el('fieldset'),radios=[],sent=false;
  fs.appendChild(el('legend','q',it.prompt));
  opts.forEach(function(o,i){
    var r=D.createElement('input');r.type='radio';r.name='rf'+n+'-r';r.id='rf'+n+'-'+i;r.value=String(i);radios.push(r);
    var lb=el('label','opt');lb.setAttribute('for',r.id);lb.appendChild(r);lb.appendChild(el('span',null,o.t));fs.appendChild(lb);
  });
  var nodes=[];
  if(it.image_path){var fg=figure(it.image_path);if(fg)nodes.push(fg);}
  if(it.context){var s=el('p','sit');s.appendChild(el('i',null,it.context));nodes.push(s);}
  nodes.push(fs);
  return {nodes:nodes,get:function(){
    var k=radios.findIndex(function(r){return r.checked;}),model=it.opts[0];
    if(k<0)return {ok:false,msg:'Choose an option.',model:model};
    var ok=!!opts[k].c;if(!sent){sent=true;report(it.id,ok,src||'reinforce');}
    return ok?{ok:true,model:model}:{ok:false,msg:'Check the model answer.',model:model};
  },lock:function(){radios.forEach(function(r){r.disabled=true;});}};
}
/* every station is now a new page: the items already fetched wait in the browser, so the group is there from the first question.
   Items shown in the last 2 days are not repeated. */
var KEY='bl-rf-next',SEEN='bl-rf-seen';
function rd(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function wr(k,v){try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k);}catch(e){}}
function myId(){try{var p=W.Gate&&Gate.profile;p=typeof p==='function'?Gate.profile():p;return (p&&p.id)||'';}catch(e){return '';}}
function seen(){var s=rd(SEEN)||{},n={},k;for(k in s)if(Date.now()-s[k]<1728e5)n[k]=s[k];return n;}
function mark(a){var s=seen();a.forEach(function(x){s[x.id]=Date.now();});wr(SEEN,s);}
function saved(){var s=rd(KEY),u=myId();return s&&u&&s.u===u&&Date.now()-s.t<864e5&&s.a&&s.a.length?s.a:null;}
function prefetch(){
  if(!en()||busy||!sbOk())return;busy=true;
  try{Promise.resolve(Gate.sb.rpc('grammar_reinforce_pick',{p_n:3})).then(function(r){busy=false;
    var sn=seen(),a=r&&!r.error&&Array.isArray(r.data)?r.data.filter(function(x){return x&&x.opts&&x.opts.length>1&&!sn[x.id];}):[];cache=a.length?a:null;wr(KEY,cache?{u:myId(),t:Date.now(),a:cache}:null);},function(){busy=false;});}catch(e){busy=false;}
}
function groupOf(items){
  var first=items[0];
  return {title:'Reinforcement',pre:function(){return [el('p','instr',first.instruction||'')];},
    items:items.map(function(it,i){return {why:'',ans:[it.opts[0]],make:function(){return item(it,Date.now()+'-'+i);}};})};
}
function wrap(){
  if(!W.Duo||!Duo.start||Duo.start.__rf)return false;
  var orig=Duo.start;
  Duo.start=function(o){
    try{if(en()&&!isCheck&&o&&o.groups&&!o.nolives&&!(W.Review&&Review.params&&Review.params())&&((cache&&cache.length)||(cache=saved()))){var items=cache;cache=null;wr(KEY,null);mark(items);o.groups=o.groups.concat([groupOf(items)]);setTimeout(prefetch,4000);}}catch(e){}
    return orig.apply(this,arguments);};
  Duo.start.__rf=true;return true;
}
/* one-line route (js/legs.js): a Grammar station ends with 3 questions of the Grammar Units of its lesson. cb always runs, with [] when there is no answer in 2.5 s */
function unitOf(l,cb){var over=false,end=function(a){if(over)return;over=true;cb(a);};setTimeout(function(){end([]);},2500);
  try{Promise.resolve(Gate.sb.rpc('grammar_pick',{p_lesson:l,p_n:3})).then(function(r){end((r&&!r.error&&Array.isArray(r.data)?r.data:[]).filter(function(x){return x&&x.opts&&x.opts.length>1;}).map(function(it,i){
    return {title:'Grammar Unit '+it.unit_number,pre:function(){return [el('p','instr',it.instruction||'')];},items:[{why:'',ans:[it.opts[0]],make:function(){return item(it,'u'+Date.now()+'-'+i,'game');}}]};}));},function(){end([]);});}catch(e){end([]);}}
W.GrammarRF={unitOf:unitOf,report:report,prefetch:prefetch,_item:item};
wrap();
if(en()){var t0=0,iv=setInterval(function(){t0++;if(sbOk()&&Gate.sb.auth){clearInterval(iv);setTimeout(prefetch,800);}if(t0>40)clearInterval(iv);},500);}
})();
