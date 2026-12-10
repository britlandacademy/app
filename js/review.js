/* Review quiz: ?rev=<from>-<to>&rid=<n>. Draws ~3 questions from each of the 4 lessons.
   Review.run({tab,cands:function(lessonId)->[{title,pre,items:[{why,ans,make}]}]}) */
(function(){
  var W=window;
  function params(){
    var q=new URLSearchParams(W.location.search),r=(q.get('rev')||'').match(/^(\d+)-(\d+)$/),id=parseInt(q.get('rid'),10);
    return r&&id?{from:+r[1],to:+r[2],rid:id}:null;
  }
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function back(msg){var gm=false;try{if(msg)sessionStorage.setItem('bl-rev-msg',JSON.stringify(msg));gm=localStorage.getItem('bl-game')==='1';if(gm){localStorage.setItem('bl-game','1');localStorage.setItem('bl-seen',String(Date.now()));}}catch(e){}W.location.href=gm?'index.html?gm=1':'index.html';}
  function save(tab,rid,s,t){
    return Gate.sb.from('review_results').insert({tab:tab,rid:rid,score:s,total:t}).then(function(r){if(r&&r.error)throw r.error;});
  }

  /* Grammar bank (English app only): 1 multiple-choice question per lesson, drawn server-side from lesson_grammar_map (rpc grammar_pick).
     The correct option arrives first (as in the other multiple-choice items); the page shuffles it. */
  function gEl(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function gItem(it,id){
    var opts=shuffle(it.opts.map(function(t,i){return {t:t,c:i===0};})),fs=gEl('fieldset'),radios=[],sent=false;
    fs.appendChild(gEl('legend','q',it.prompt));
    opts.forEach(function(o,i){
      var r=document.createElement('input');r.type='radio';r.name=id+'-r';r.id=id+'-'+i;r.value=String(i);radios.push(r);
      var lb=gEl('label','opt');lb.setAttribute('for',id+'-'+i);lb.appendChild(r);lb.appendChild(gEl('span',null,o.t));fs.appendChild(lb);
    });
    var nodes=[];
    if(it.context){var s=gEl('p','sit');s.appendChild(gEl('i',null,it.context));nodes.push(s);}
    nodes.push(fs);
    return {nodes:nodes,get:function(){
      var k=radios.findIndex(function(r){return r.checked;}),model=it.opts[0];
      if(k<0)return {ok:false,msg:'Choose an option.',model:model};
      if(!sent){sent=true;try{if(W.GrammarRF)GrammarRF.report(it.id,!!opts[k].c,'review');}catch(e){}}
      return opts[k].c?{ok:true,model:model}:{ok:false,msg:'Check the model answer.',model:model};
    },lock:function(){radios.forEach(function(r){r.disabled=true;});}};
  }
  function gGroup(it,n){
    return {title:'Grammar',pre:function(){return [gEl('p','instr',it.instruction)];},
      items:[{why:'',ans:[it.opts[0]],make:function(){return gItem(it,'gr'+n+'q');}}]};
  }
  function grammarFor(p){
    var es=W.BL_COURSE&&W.BL_COURSE.id==='es';
    if(es||!W.Gate||!Gate.sb||!Gate.sb.rpc)return Promise.resolve({});
    var out={},tasks=[];
    for(var l=p.from;l<=p.to;l++)(function(l){
      tasks.push(Promise.resolve(Gate.sb.rpc('grammar_pick',{p_lesson:l,p_n:1})).then(function(r){
        if(r&&!r.error&&Array.isArray(r.data))out[l]=r.data.filter(function(x){return x&&x.opts&&x.opts.length>1;});
      }).catch(function(){}));
    })(l);
    return Promise.race([Promise.all(tasks),new Promise(function(res){setTimeout(res,4000);})]).then(function(){return out;});
  }
  function run(o){
    var p=params();if(!p||!W.Duo)return false;
    grammarFor(p).then(function(gx){go(o,p,gx||{});},function(){go(o,p,{});});
    return true;
  }
  function go(o,p,gx){
    var groups=[],gn=0;
    for(var l=p.from;l<=p.to;l++){
      var cs=shuffle(o.cands(l)||[]),need=3;
      for(var i=0;i<cs.length&&need>0;i++){
        var g=cs[i],idx=shuffle(g.items.map(function(_,k){return k;})).slice(0,need).sort(function(a,b){return a-b;});
        if(!idx.length)continue;need-=idx.length;
        groups.push({title:g.title,pre:g.pre,items:idx.map(function(k){return g.items[k];})});
      }
      (gx[l]||[]).forEach(function(it){groups.push(gGroup(it,++gn));});
    }
    var N=groups.length,done=0,R=0,T=0;
    if(!N){save(o.tab,p.rid,1,1).then(function(){back({pass:true,pct:100});},function(){back(null);});return true;}
    groups.forEach(function(g){g.save=function(r,t){R+=r;T+=t;done++;if(done<N)return Promise.resolve();return save(o.tab,p.rid,R,T);};});
    var anySaved=false;
    var lg=(W.I18N&&W.I18N.lang)||(W.BL_COURSE&&W.BL_COURSE.id==='es'?'es':'en');
    var stNm={en:'Review',pt:'Revisão',es:'Repaso'}[lg]||'Review';
    var CT={check:'London',grammar:'Ireland',exercises:'Ireland',workbook:'New York'},inf=null;try{if(W.Metro&&Metro.info){inf=Metro.info(CT[o.tab]||'London',1)||Metro.info('Madrid',1);if(inf)inf.station=stNm;}}catch(e){}
    Duo.start({groups:groups,nolives:true,next:null,station:inf,passMin:.7,
      verdict:function(r,t){var ok=t&&r/t>=.7;
        if(lg==='es')return ok?'¡Repaso aprobado! La siguiente estación está abierta.':'Necesitas al menos 70% para abrir la siguiente estación. Inténtalo de nuevo.';
        if(lg==='en')return ok?'Review passed! The next station is now open.':'You need at least 70% to unlock the next station. Try the Review again.';
        return ok?'Revisão aprovada! A próxima estação está aberta.':'Você precisa de 70% para abrir a próxima estação. Volte e tente a Revisão de novo.';},
      onDone:function(saved){anySaved=saved;var pct=T?Math.round(100*R/T):0;back(done>=N?{pass:pct>=70,pct:pct}:null);}});
    return true;
  }
  W.Review={params:params,run:run};
})();
