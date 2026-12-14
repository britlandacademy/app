/* Painel do professor: aba "Dúvidas do Leo" (caixa de entrada e histórico de perguntas da tabela public.faq_questions). */
(function(){
'use strict';
var SEC={
  financeiro:'Financeiro',
  pedagogico:'Pedagógico',
  secretaria:'Secretaria',
  suporte:'Suporte técnico',
  comercial:'Comercial',
  marketing:'Marketing',
  ouvidoria:'Ouvidoria'
};
var LNG={pt:'PT',en:'EN',es:'ES'};
var CSS=
  '.la-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}'+
  '.la-tabs{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 auto}'+
  '.la-tab{min-height:44px;padding:0 14px;border-radius:999px;border:2px solid var(--line,#b8b8b8);background:transparent;color:var(--ink,#111);font:inherit;font-size:.88rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px}'+
  '.la-tab.on{background:var(--accent,#111);border-color:var(--accent,#111);color:var(--accent-ink,#fff)}'+
  '.la-cnt{min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:var(--line,#b8b8b8);color:var(--ink,#111);font-size:.74rem;display:inline-grid;place-items:center}'+
  '.la-cnt.w{background:var(--warn-bg,#f3ead0);color:var(--warn,#6b4a00)}'+
  '.la-tab.on .la-cnt{background:var(--accent-ink,#fff);color:var(--accent,#111)}'+
  '.la-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}'+
  '.la-tools input{flex:1 1 220px;min-height:44px;font:inherit;font-size:16px;padding:8px 12px;border:2px solid var(--line,#b8b8b8);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#111)}'+
  '.la-list{display:grid;gap:12px}'+
  '.la-card{background:var(--surface,#fff);border:1px solid var(--line,#b8b8b8);border-left:5px solid var(--line,#b8b8b8);border-radius:14px;padding:14px 16px}'+
  '.la-card.open{border-left-color:var(--warn,#6b4a00)}'+
  '.la-card.done{border-left-color:var(--ok,#1d5e2e)}'+
  '.la-head{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;margin-bottom:8px}'+
  '.la-who b{font-size:1rem}.la-who small{display:block;color:var(--muted,#555);font-size:.82rem}'+
  '.la-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:.78rem;color:var(--muted,#555)}'+
  '.la-pill{padding:3px 9px;border-radius:999px;font-weight:700;font-size:.76rem;background:var(--card,#ececec);color:var(--ink,#111)}'+
  '.la-pill.w{background:var(--warn-bg,#f3ead0);color:var(--warn,#6b4a00)}'+
  '.la-pill.ok{background:var(--ok-bg,#e3efe5);color:var(--ok,#1d5e2e)}'+
  '.la-q{margin:6px 0 8px;padding:10px 12px;border-radius:10px;background:var(--card,#ececec);border-left:3px solid var(--accent,#111);white-space:pre-wrap;overflow-wrap:anywhere}'+
  '.la-a{margin:4px 0;font-size:.9rem;color:var(--muted,#555);white-space:pre-wrap;overflow-wrap:anywhere}'+
  '.la-ans{margin:8px 0 0;padding:10px 12px;border-radius:10px;background:var(--ok-bg,#e3efe5);color:var(--ok,#1d5e2e);white-space:pre-wrap;overflow-wrap:anywhere}'+
  '.la-ans b{display:block;font-size:.8rem;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}'+
  '.la-form{margin-top:10px;padding-top:10px;border-top:1px solid var(--line,#b8b8b8);display:grid;gap:8px}'+
  '.la-form textarea{width:100%;min-height:82px;padding:10px 12px;font:inherit;font-size:16px;border:2px solid var(--line,#b8b8b8);border-radius:10px;background:var(--bg,#fff);color:var(--ink,#111);resize:vertical}'+
  '.la-opts{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:.86rem}'+
  '.la-opts label{display:inline-flex;align-items:center;gap:6px;min-height:36px;cursor:pointer}'+
  '.la-opts input{width:17px;height:17px;accent-color:var(--accent,#111)}'+
  '.la-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
  '.la-act .msg{font-size:.88rem;font-weight:700}';

function d2(n){return String(n).padStart(2,'0');}
function fdt(s){if(!s)return'';var d=new Date(s);return d2(d.getDate())+'/'+d2(d.getMonth()+1)+'/'+d.getFullYear()+' '+d2(d.getHours())+':'+d2(d.getMinutes());}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}

window.LeoAdmin={mount:function(box,o){
  if(!box)return;
  var sb=o.sb,pub=sb.course?sb.course('en'):sb;
  box.textContent='';
  box.setAttribute('data-noi18n','1');
  if(!document.getElementById('la-css')){
    var st=document.createElement('style');st.id='la-css';st.textContent=CSS;document.head.appendChild(st);
  }

  var state={tab:'open',q:'',rows:[],extraProf:{}};
  var tabsWrap=mk('div','la-tabs'),bar=mk('div','la-bar'),tools=mk('div','la-tools'),list=mk('div','la-list');
  tabsWrap.setAttribute('role','tablist');
  bar.appendChild(tabsWrap);
  var inp=mk('input');inp.type='text';inp.placeholder='Buscar por aluno ou pergunta…';inp.setAttribute('aria-label','Buscar dúvida');
  var refBtn=mk('button','ghost','Atualizar');refBtn.type='button';refBtn.style.minHeight='44px';
  tools.append(inp,refBtn);
  var hint=mk('p','hint','Perguntas feitas ao Leo no Modo Escola. Ao responder aqui em português, o Leo traduz automaticamente para o idioma do aluno e envia aviso no app.');
  box.append(hint,bar,tools,list);

  function mapProfiles(){
    var m=Object.assign({},state.extraProf);
    (o.profiles?o.profiles():[]).forEach(function(p){m[p.id]=p;});
    return m;
  }

  function isOpen(r){return r.kind==='professor'&&r.status==='aberta';}
  function isTeamDone(r){return r.status==='respondida';}
  function isLeoAuto(r){return r.status==='ok';}

  function drawTabs(){
    tabsWrap.textContent='';
    var nOpen=state.rows.filter(isOpen).length;
    var nDone=state.rows.filter(isTeamDone).length;
    var nOk=state.rows.filter(isLeoAuto).length;
    [
      ['open','Aguardando resposta',nOpen,nOpen>0],
      ['done','Respondidas pela equipe',nDone,false],
      ['auto','Respondidas pelo Leo',nOk,false]
    ].forEach(function(t){
      var b=mk('button','la-tab'+(state.tab===t[0]?' on':''));b.type='button';b.setAttribute('role','tab');
      b.setAttribute('aria-selected',state.tab===t[0]?'true':'false');
      b.appendChild(document.createTextNode(t[1]));
      var c=mk('span','la-cnt'+(t[3]?' w':''),String(t[2]));
      b.appendChild(c);
      b.onclick=function(){state.tab=t[0];drawTabs();drawList();};
      tabsWrap.appendChild(b);
    });
  }

  function drawList(){
    list.textContent='';
    var pm=mapProfiles();
    var filterFn=state.tab==='open'?isOpen:(state.tab==='done'?isTeamDone:isLeoAuto);
    var q=state.q.trim().toLowerCase();
    var items=state.rows.filter(filterFn).filter(function(r){
      if(!q)return true;
      var p=pm[r.user_id]||{};
      var hay=((p.name||'')+' '+(p.email||'')+' '+(r.q||'')+' '+(r.teacher_answer||'')).toLowerCase();
      return hay.indexOf(q)>=0;
    });
    if(!items.length){
      var msg=state.tab==='open'?'Nenhuma dúvida aguardando resposta no momento.':'Nenhum registro encontrado neste filtro.';
      list.appendChild(mk('p','hint',msg));
      return;
    }

    items.forEach(function(r){
      var p=pm[r.user_id]||{};
      var cls='la-card'+(isOpen(r)?' open':(isTeamDone(r)?' done':''));
      var card=mk('article',cls);
      var head=mk('div','la-head');
      var who=mk('div','la-who');
      who.appendChild(mk('b','',p.name||p.email||r.user_id));
      var crs=String(p.course||'').toLowerCase().indexOf('es')===0?'Espanhol':'Inglês';
      who.appendChild(mk('small','',(p.email?p.email+' · ':'')+crs));

      var meta=mk('div','la-meta');
      meta.appendChild(mk('span','la-pill','#'+r.id));
      if(r.sector)meta.appendChild(mk('span','la-pill'+(isOpen(r)?' w':''),SEC[r.sector]||r.sector));
      if(r.q_lang)meta.appendChild(mk('span','la-pill','Idioma: '+(LNG[r.q_lang]||r.q_lang.toUpperCase())));
      meta.appendChild(mk('span','',fdt(r.created_at)));
      head.append(who,meta);
      card.appendChild(head);

      card.appendChild(mk('div','la-q',r.q||''));
      if(r.a)card.appendChild(mk('p','la-a','Leo: '+r.a));

      if(r.teacher_answer){
        var ans=mk('div','la-ans');
        ans.append(mk('b','','Resposta da equipe'+(r.answered_at?' · '+fdt(r.answered_at):'')),document.createTextNode(r.teacher_answer));
        card.appendChild(ans);
      }

      if(isOpen(r)){
        var form=mk('div','la-form');
        var ta=mk('textarea');ta.maxLength=2000;
        ta.placeholder='Escreva a resposta em português… o Leo traduz automaticamente para o idioma do aluno.';
        var opts=mk('div','la-opts');
        var rname='la-faq-'+r.id,mode='auto';
        [
          ['auto','IA decide se vira FAQ',true],
          ['FAQ ','Salvar no FAQ',false],
          ['PESSOAL ','Só para este aluno',false]
        ].forEach(function(op){
          var lb=mk('label'),rd=mk('input');rd.type='radio';rd.name=rname;rd.value=op[0];rd.checked=op[2];
          rd.onchange=function(){if(rd.checked)mode=op[0];};
          lb.append(rd,document.createTextNode(op[1]));
          opts.appendChild(lb);
        });
        var act=mk('div','la-act');
        var sendBtn=mk('button','','Enviar resposta');sendBtn.type='button';
        var archBtn=mk('button','ghost','Arquivar');archBtn.type='button';
        var stMsg=mk('span','msg');stMsg.setAttribute('role','status');
        act.append(sendBtn,archBtn,stMsg);
        form.append(ta,opts,act);
        card.appendChild(form);

        sendBtn.onclick=function(){
          var txt=ta.value.trim();
          if(!txt){stMsg.className='msg bad';stMsg.textContent='Escreva a resposta primeiro.';ta.focus();return;}
          var prefix=(mode==='FAQ '||mode==='PESSOAL ')?mode:'';
          sendBtn.disabled=true;archBtn.disabled=true;
          stMsg.className='msg';stMsg.textContent='Enviando…';
          pub.functions.invoke('leo-chat',{body:{action:'admin_answer',id:r.id,text:prefix+txt}}).then(function(res){
            var d=res&&res.data,err=res&&res.error;
            if(err||!d||!d.ok){
              sendBtn.disabled=false;archBtn.disabled=false;
              stMsg.className='msg bad';
              stMsg.textContent='Erro ao enviar: '+((d&&d.reason)||(err&&err.message)||'tente novamente');
              return;
            }
            stMsg.className='msg ok';
            stMsg.textContent='Respondida e enviada ao aluno'+(d.faq?' (salva no FAQ)':'')+'.';
            setTimeout(function(){load();if(o.onChange)o.onChange();},700);
          },function(e){
            sendBtn.disabled=false;archBtn.disabled=false;
            stMsg.className='msg bad';stMsg.textContent='Erro: '+((e&&e.message)||e);
          });
        };

        archBtn.onclick=async function(){
          var ok=window.BL_DLG&&BL_DLG.confirm
            ?await BL_DLG.confirm('Arquivar esta dúvida sem enviar resposta ao aluno?',{title:'Arquivar dúvida'})
            :(archBtn.dataset.c==='1'?(archBtn.dataset.c='',true):(archBtn.dataset.c='1',archBtn.textContent='Confirmar arquivar?',setTimeout(function(){archBtn.dataset.c='';archBtn.textContent='Arquivar';},4000),false));
          if(!ok)return;
          archBtn.disabled=true;sendBtn.disabled=true;
          pub.from('faq_questions').update({status:'ok',answered_at:new Date().toISOString()}).eq('id',r.id).then(function(res){
            if(res&&res.error){
              archBtn.disabled=false;sendBtn.disabled=false;
              stMsg.className='msg bad';stMsg.textContent='Erro ao arquivar: '+res.error.message;
              return;
            }
            load();if(o.onChange)o.onChange();
          });
        };
      }
      list.appendChild(card);
    });
  }

  function load(){
    list.textContent='Carregando dúvidas…';
    refBtn.disabled=true;
    pub.from('faq_questions')
      .select('id,user_id,q,a,kind,sector,status,teacher_answer,emailed_at,answered_at,created_at,q_lang')
      .order('id',{ascending:false})
      .limit(150)
      .then(function(r){
        refBtn.disabled=false;
        if(!r||r.error){
          list.textContent='';
          list.appendChild(mk('p','msg bad','Não foi possível carregar as dúvidas: '+((r&&r.error&&r.error.message)||'erro')));
          return;
        }
        state.rows=r.data||[];
        var pm=mapProfiles();
        var missing=[];
        state.rows.forEach(function(x){if(x.user_id&&!pm[x.user_id]&&missing.indexOf(x.user_id)<0)missing.push(x.user_id);});
        var render=function(){drawTabs();drawList();};
        if(missing.length){
          pub.from('profiles').select('id,name,email,course').in('id',missing).then(function(pr){
            ((pr&&pr.data)||[]).forEach(function(u){state.extraProf[u.id]=u;});
            render();
          },render);
        }else render();
      },function(e){
        refBtn.disabled=false;
        list.textContent='';
        list.appendChild(mk('p','msg bad','Erro ao carregar: '+((e&&e.message)||e)));
      });
  }

  inp.addEventListener('input',function(){state.q=inp.value;drawList();});
  refBtn.addEventListener('click',load);
  load();
}};
})();
