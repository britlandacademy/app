/* Painel do professor, Início: revisão semanal das respostas que a IA criou para o FAQ (public.faq, source='ia').
   Aprovar e Editar marcam source='professor'; Apagar só oculta (status='oculto'). "Depois" e o fim da revisão escondem o aviso por 7 dias. */
(function(){
'use strict';
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function btn(t,cls,f){var b=mk('button',cls,t);b.type='button';b.style.minHeight='40px';b.style.borderRadius='999px';b.onclick=f;return b;}
window.FaqReview={mount:function(box,o){
  if(!box||box.dataset.busy)return;var sb=o.sb,db=sb.course?sb.course('en'):sb,list=[],i=0,open=false,edit=false,err='';
  function hide(){delete box.dataset.busy;box.hidden=true;box.textContent='';}
  function later(){hide();sb.from('teacher_dismissed').upsert([{key:'faqrev',until:new Date(Date.now()+7*864e5).toISOString()}]).then(function(){},function(){});}
  function done(patch){
    var x=list[i];err='';
    db.from('faq').update(Object.assign({updated_at:new Date().toISOString()},patch)).eq('id',x.id).then(function(r){
      if(r.error){err='Não salvou. Tente de novo.';draw();return;}
      list.splice(i,1);edit=false;if(i>=list.length)i=0;
      if(!list.length)later();else draw();});
  }
  function form(x,card){
    var f={};
    [['q','Pergunta (PT)'],['a','Resposta (PT)'],['a_en','Resposta (EN)'],['a_es','Resposta (ES)']].forEach(function(c){
      var l=mk('label',null,c[1]),t=mk('textarea');t.rows=c[0]==='q'?2:3;t.value=x[c[0]]||'';t.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;margin:4px 0 10px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink)';
      l.appendChild(t);card.appendChild(l);f[c[0]]=t;});
    card.append(btn('Salvar e aprovar','',function(){
      var q=f.q.value.trim(),a=f.a.value.trim();if(!q||!a)return;
      done({q:q,a:a,a_en:f.a_en.value.trim()||null,a_es:f.a_es.value.trim()||null,source:'professor'});}),
      document.createTextNode(' '),btn('Cancelar','ghost',function(){edit=false;draw();}));
  }
  function draw(){
    box.textContent='';box.hidden=!list.length;if(!list.length)return;
    var card=mk('div','card');card.style.borderLeft='5px solid var(--warn)';box.appendChild(card);
    if(!open){
      card.append(mk('b',null,'FAQ: '+list.length+(list.length===1?' resposta nova':' respostas novas')+' para revisar'),mk('p','hint','Criadas pela IA nas dúvidas dos alunos'),
        btn('Revisar agora','',function(){open=true;box.dataset.busy='1';draw();}),document.createTextNode(' '),btn('Depois','ghost',later));return;}
    var x=list[i];
    card.append(mk('b',null,'Revisão · '+(i+1)+' de '+list.length),mk('p','hint',(x.hits||0)+((x.hits===1)?' uso':' usos')));
    if(edit){form(x,card);}
    else{
      var q=mk('p',null,x.q);q.style.cssText='font-weight:700;margin:6px 0';var a=mk('p',null,x.a);a.style.cssText='white-space:pre-wrap;margin:0 0 12px';
      card.append(q,a,btn('Aprovar','',function(){done({source:'professor'});}),document.createTextNode(' '),
        btn('Editar','ghost',function(){edit=true;draw();}),document.createTextNode(' '),
        btn('Apagar','danger',function(){done({status:'oculto'});}));
      if(list.length>1){var nav=mk('p');nav.style.textAlign='center';
        nav.append(btn('‹ Anterior','ghost',function(){i=(i+list.length-1)%list.length;draw();}),document.createTextNode(' '),btn('Próxima ›','ghost',function(){i=(i+1)%list.length;draw();}));card.appendChild(nav);}
    }
    if(err)card.appendChild(mk('p','msg bad',err));
  }
  sb.from('teacher_dismissed').select('until').eq('key','faqrev').maybeSingle().then(function(d){
    if(d&&d.data&&new Date(d.data.until)>new Date()){hide();return;}
    db.from('faq').select('id,q,a,a_en,a_es,hits').eq('source','ia').eq('status','ativo').order('id').then(function(r){if(!r.error){list=r.data||[];draw();}});
  });
}};
})();
