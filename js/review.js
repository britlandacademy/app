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
  function run(o){
    var p=params();if(!p||!W.Duo)return false;
    var groups=[];
    for(var l=p.from;l<=p.to;l++){
      var cs=shuffle(o.cands(l)||[]),need=3;
      for(var i=0;i<cs.length&&need>0;i++){
        var g=cs[i],idx=shuffle(g.items.map(function(_,k){return k;})).slice(0,need).sort(function(a,b){return a-b;});
        if(!idx.length)continue;need-=idx.length;
        groups.push({title:g.title,pre:g.pre,items:idx.map(function(k){return g.items[k];})});
      }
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
