/* Ideias de posts (painel > Redes sociais). Visual A, uma por vez, escolhido pelo Paulo em 26/12/2026.
   Le ig_ideas (so administradores): "Quero" grava status escolhida, "Nao quero" grava descartada. Escolher nao cria, nao aprova e nao publica post.
   As de espanhol ficam em "Guardadas", porque o foco e o ingles. Uso: IdeiasPost.mount(caixa,{sb:sb}). */
(function(){
'use strict';
var P={geografia:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',cultura:'<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/>',etimologia:'<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',variantes:'<path d="M3 4h12v8H8l-3 3v-3H3z"/><path d="M18 9h3v8h-2v3l-3-3h-5v-2"/>',historia:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M6 6l12 12M18 6L6 18"/>',warn:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',seta:'<path d="M9 5l7 7-7 7"/>'};
var N={geografia:'Lugar curioso',cultura:'Cultura',etimologia:'Origem da palavra',variantes:'Variações do idioma',historia:'História'};
var D=document,sb=null,box=null,I=[],fila=[],feitas=0,aberto=false,ult=null,msg='',busy=false;
function css(){if(D.getElementById('idp-css'))return;var s=D.createElement('style');s.id='idp-css';s.textContent=
'#ideiasBox{scroll-margin-top:92px}.idp{max-width:560px;margin:0 0 14px;background:var(--card,#fff);color:var(--ink,#17202f);border:1px solid var(--line,#e3dccd);border-radius:20px;overflow:hidden;font-size:1.05rem;line-height:1.42}.idp *{box-sizing:border-box}.idp p,.idp h3,.idp h4{margin:0}.idp svg{width:23px;height:23px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
'.idp button.idp-t{display:flex;align-items:center;gap:10px;width:100%;min-height:58px;padding:12px 16px;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;box-shadow:none}.idp-t h3{flex:1;font:700 1.35rem/1.2 var(--font-display,Georgia,serif)}.idp-t b{white-space:nowrap}.idp-t svg{transition:transform .15s}.idp-t[aria-expanded=true] svg{transform:rotate(90deg)}'+
'.idp-p{display:flex;gap:7px;padding:0 16px 14px}.idp-p i{height:7px;flex:1;border-radius:9px;background:var(--line,#e6dcc3)}.idp-p i.on{background:#c9a13b}'+
'.idp-h{background:#0C284B;color:#fff;padding:22px 20px 24px;display:flex;flex-direction:column;gap:16px}.idp-h span{display:flex;align-items:center;gap:8px;font-weight:700;color:#e4c06a}.idp-h h4{font:700 clamp(1.55rem,7.4vw,2rem)/1.16 var(--font-display,Georgia,serif);color:#fff;overflow-wrap:anywhere}.idp-h p{color:#dbe4f3;font-size:1.1rem}'+
'.idp-c{padding:16px;display:flex;flex-direction:column;gap:11px}.idp-l{display:flex;gap:9px;align-items:flex-start;color:inherit}.idp-c a.idp-l{font-weight:700;text-decoration:underline;color:inherit;min-height:30px;overflow-wrap:anywhere}.idp-w{display:flex;gap:9px;background:var(--chip,#fff3d6);border-radius:12px;padding:10px 12px}'+
'.idp-b{display:flex;gap:10px;padding:0 16px 6px}.idp .idp-b button{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 8px;white-space:nowrap;border-radius:99px;border:2px solid var(--ink,#14305f);background:transparent;color:var(--ink,#14305f);font:inherit;font-weight:700;cursor:pointer}.idp .idp-b .s{background:#c9a13b;border-color:#c9a13b;color:#1a1405}.idp button:disabled{opacity:.55}'+
'.idp .idp-x{display:block;margin:0 auto;min-height:46px;padding:0 18px;border:0;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer;text-decoration:underline;box-shadow:none}.idp-m{padding:12px 16px;background:var(--chip,#f5e9d3);display:flex;align-items:center;gap:10px}.idp-m span{flex:1;min-width:0}.idp-m .idp-x{margin:0;padding:0 6px}.idp-f{padding:12px 16px 16px;scroll-margin:90px;text-align:center}'+
'.idp-e{height:12px}.idp details{border-top:1px solid var(--line,#e3dccd)}.idp summary{min-height:52px;padding:13px 16px;font-weight:700;cursor:pointer}.idp-r{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid var(--line,#eee5d2)}.idp-r span{flex:1;min-width:0}.idp-r small{display:block;font-size:.95rem;color:var(--muted,#5c5341)}.idp .idp-r button{flex:none;min-height:44px;padding:0 16px;border-radius:99px;border:2px solid var(--ink,#14305f);background:transparent;color:var(--ink,#14305f);font:inherit;font-weight:700;cursor:pointer}@media(prefers-reduced-motion:reduce){.idp-t svg{transition:none}}';D.head.append(s);}
function h(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function ic(k){var s=h('span');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+P[k]+'</svg>';return s.firstChild;}
function bt(c,k,x,f){var b=h('button',c);b.type='button';if(k)b.append(ic(k));b.append(x);b.addEventListener('click',f);b.disabled=busy;return b;}
function lin(t,c,k,x){var e=h(t,c);e.append(ic(k),h('span','',x));return e;}
function dia(d){return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'});}
function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function novas(es){return I.filter(function(i){return i.status==='nova'&&(i.idioma==='es')===es;});}
/* a troca so vale se a ideia ainda estiver como a tela mostra (outro chat pode ter usado) */
function muda(i,para,dep){
  if(busy)return;busy=true;var de=i.status;pinta();
  Promise.resolve(sb.from('ig_ideas').update({status:para}).eq('id',i.id).eq('status',de).select('id')).then(function(r){
    busy=false;if(r.error)throw r.error;if(!(r.data||[]).length){ult=null;msg='Esta ideia já tinha mudado. A lista foi atualizada.';return carrega();}
    i.status=para;msg='';dep();pinta();if(box.getBoundingClientRect().top<0)box.scrollIntoView({block:'start'});
  }).catch(function(){busy=false;msg='Não consegui salvar. Tente de novo.';pinta();});}
function decide(i,para){muda(i,para,function(){fila=fila.filter(function(x){return x!==i;});feitas++;ult={i:i,t:para==='escolhida'?'Escolhida: ':'Descartada: '};});}
function desfaz(){var u=ult;if(!u)return;muda(u.i,'nova',function(){ult=null;if(u.i.idioma!=='es'){fila.unshift(u.i);feitas=Math.max(0,feitas-1);}aberto=true;});}
function cartao(i,r){
  var a=h('div','idp-h'),c=h('div','idp-c'),b=h('div','idp-b');a.append(lin('span','',P[i.tipo]?i.tipo:'cultura',N[i.tipo]||'Curiosidade'),h('h4','',i.titulo));if(i.gancho)a.append(h('p','',i.gancho));
  if(i.fato)c.append(h('p','',i.fato));if(i.cuidado)c.append(lin('div','idp-w','warn',i.cuidado));
  if(/^https:\/\//.test(i.fonte_url||'')){var f=lin('a','idp-l','link','Fonte: '+(i.fonte_titulo||'abrir página')+(/wikipedia\.org/.test(i.fonte_url)?' (Wikipédia)':/wiktionary\.org/.test(i.fonte_url)?' (Wikcionário)':''));f.href=i.fonte_url;f.target='_blank';f.rel='noopener noreferrer';c.append(f);}
  if(i.data_sugerida&&i.data_sugerida>=hoje())c.append(lin('div','idp-l','cal','Sugestão: '+dia(i.data_sugerida)));
  b.append(bt('','no','Não quero',function(){decide(i,'descartada');}),bt('s','ok','Quero',function(){decide(i,'escolhida');}));r.append(a,c,b);
  if(fila.length>1)r.append(bt('idp-x',null,'Decidir depois',function(){fila.push(fila.shift());msg='';ult=null;pinta();}));else r.append(h('div','idp-e'));
}
function lista(r,t,L,x,para){if(!L.length)return;var d=h('details');d.dataset.t=t;d.open=!!lista.ab[t];d.addEventListener('toggle',function(){lista.ab[t]=d.open;});d.append(h('summary','',t+' ('+L.length+')'));
  L.forEach(function(i){var l=h('div','idp-r'),s=h('span','',i.titulo);s.append(h('small','',(N[i.tipo]||'')+(i.data_sugerida?' · '+i.data_sugerida.slice(8)+'/'+i.data_sugerida.slice(5,7):'')));var b=bt('',null,x,function(){muda(i,para,function(){ult=null;if(para==='nova'&&i.idioma!=='es'&&fila.indexOf(i)<0)fila.push(i);if(para==='escolhida')ult={i:i,t:'Escolhida: '};});});b.setAttribute('aria-label',x+': '+i.titulo);l.append(s,b);d.append(l);});r.append(d);}
lista.ab={};
function pinta(){
  box.textContent='';var n=fila.length,r=h('div','idp'),t=h('button','idp-t'),esc=I.filter(function(i){return i.status==='escolhida';});
  t.type='button';t.setAttribute('aria-expanded',String(aberto));t.append(h('h3','','Ideias de posts'),h('b','',n?(aberto?(feitas+1)+' de '+(feitas+n):n+(n===1?' nova':' novas')):'em dia'),ic('seta'));t.addEventListener('click',function(){aberto=!aberto;pinta();box.querySelector('.idp-t').focus();});r.append(t);
  if(aberto){
    if(msg||ult){var m=h('div','idp-m');m.setAttribute('role','status');m.append(h('span','',msg||ult.t+ult.i.titulo));if(ult&&!msg)m.append(bt('idp-x',null,'Desfazer',desfaz));r.append(m);}
    if(n){var p=h('div','idp-p');p.setAttribute('aria-hidden','true');if(msg||ult)p.style.paddingTop='12px';for(var k=0;k<feitas+n&&k<14;k++)p.append(h('i',k<=feitas?'on':''));r.append(p);cartao(fila[0],r);}
    else r.append(h('p','idp-f','Nenhuma ideia nova em inglês. Outras chegam às segundas-feiras.'));
    lista(r,'Escolhidas',esc,'Voltar','nova');lista(r,'Guardadas, de espanhol',novas(true),'Quero','escolhida');
  }
  box.append(r);
}
function carrega(){return Promise.resolve(sb.from('ig_ideas').select('id,titulo,idioma,tipo,data_sugerida,gancho,fato,cuidado,fonte_titulo,fonte_url,status').in('status',['nova','escolhida']).order('data_sugerida',{ascending:true,nullsFirst:false}).order('id').limit(200)).then(function(r){
  if(r.error)throw r.error;I=r.data||[];fila=novas(false);feitas=0;pinta();});}
window.IdeiasPost={mount:function(b,o){css();box=b;sb=o.sb;msg='';ult=null;carrega().catch(function(){box.textContent='';var r=h('div','idp');r.append(h('p','idp-c','Não consegui abrir as ideias de posts.'),bt('idp-x',null,'Tentar de novo',function(){window.IdeiasPost.mount(b,o);}));box.append(r);});}};
})();
