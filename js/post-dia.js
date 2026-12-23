/* Post do dia: post pronto do Instagram dentro da aba "Redes sociais" do painel do professor (visual A, 23/12/2026).
   Uso: PostDia.mount(caixa, {sb: sb}). Le a tabela instagram_posts (so administradores). */
(function(){
'use strict';
var P={share:'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',copy:'M9 9h11v11H9zM5 15H4V4h11v1',down:'M12 4v11M7 11l5 5 5-5M5 20h14',ok:'M5 12l5 5 9-10'};
var CSS='.igp-c{background:var(--card,#fff);border:1px solid var(--line,#e3dccd);border-radius:20px;padding:16px;margin:0 0 12px;max-width:560px}.igp-c small{display:block;font-weight:700;font-size:.78rem;letter-spacing:.06em;color:var(--accent-text,#7a5a22)}.igp-c h3{margin:4px 0 12px;font-size:1.35rem;line-height:1.2}'
+'.igp-v{display:block;width:min(100%,260px);aspect-ratio:9/16;margin:0 auto;border-radius:14px;border:1px solid var(--line,#e3dccd);background:#FAF5EE;object-fit:cover}'
+'.igp-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.igp-b button{flex:1 1 140px;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:2px solid var(--ink,#0C284B)!important;background:transparent!important;color:var(--ink,#0C284B)!important;box-shadow:none!important;font:inherit;font-weight:700;cursor:pointer}.igp-b button.g{flex-basis:100%;background:#C5A880!important;border-color:#C5A880!important;color:#1a1305!important}.igp-b button.t{flex-basis:100%;border-color:transparent!important;color:var(--ok,#2c6b46)!important}.igp-b button[disabled]{opacity:.6}.igp-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.igp-m{min-height:1.4em;margin:8px 0 0;font-weight:700;text-align:center}.igp-l{white-space:pre-wrap;font-size:.92rem;margin:8px 0 0}.igp-r{display:flex;align-items:center;gap:12px;padding:12px 16px}.igp-r div{flex:1;min-width:0}.igp-r b{display:block}.igp-r span{font-size:.88rem}.igp-r u{text-decoration:none;font-weight:700;font-size:.78rem;padding:4px 10px;border-radius:999px;background:var(--surface,#f5e9d3);white-space:nowrap}';
var ST={pronto_para_publicar:'Pronto',publicado:'Publicado',aprovado:'Aprovado',aguardando_aprovacao:'Aguardando',cancelado:'Cancelado'};
function el(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='onclick')e.onclick=a[x];else e.setAttribute(x,a[x]);}[].concat(k==null?[]:k).forEach(function(c){e.append(c);});return e;}
function ico(k){var d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[k]+'"/></svg>';return d.firstChild;}
function btn(c,k,t,f){return el('button',{type:'button','class':c,onclick:f},[ico(k),t]);}
function day(d){return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'});}
function iso(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function when(d){return d===iso(0)?'Hoje, '+day(d):d===iso(1)?'Amanhã, '+day(d):day(d);}
/* o destaque e o post de hoje ainda nao publicado; senao o proximo; senao o ultimo pronto */
function pick(r){var t=iso(0),o=r.filter(function(x){return x.status==='pronto_para_publicar'&&x.url_video;}).sort(function(a,b){return a.data<b.data?-1:1;});return o.filter(function(x){return x.data>=t;})[0]||o[o.length-1]||null;}
function card(p,sb,again){
  var m=el('p',{'class':'igp-m','aria-live':'polite'}),file=null,name='britland-'+p.data+'.mp4';
  var say=function(t){m.textContent=t;};
  /* o Android so abre o compartilhar logo apos o toque: o video e baixado antes */
  var sh=btn('g','share','Compartilhar vídeo',function(){
    if(!file)return;
    if(!(navigator.canShare&&navigator.canShare({files:[file]}))){save();return;}
    navigator.share({files:[file]}).catch(function(e){if(e&&e.name!=='AbortError')say('Não deu para compartilhar. Use Salvar.');});
  });
  sh.disabled=true;
  function save(){if(!file)return;var u=URL.createObjectURL(file),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);say('Vídeo salvo.');}
  var sv=btn('','down','Salvar',save);sv.disabled=true;
  say('Preparando o vídeo…');
  fetch(p.url_video).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){file=new File([b],name,{type:'video/mp4'});sh.disabled=sv.disabled=false;say('');}).catch(function(){say('Não foi possível carregar o vídeo.');});
  var cp=btn('','copy','Copiar legenda',function(){navigator.clipboard.writeText(p.legenda||'').then(function(){say('Legenda copiada.');},function(){say('Não deu para copiar. Selecione o texto abaixo.');});});
  var dn=btn('t','ok','Marcar como publicado',function(){dn.disabled=true;sb.from('instagram_posts').update({status:'publicado',updated_at:new Date().toISOString()}).eq('id',p.id).then(function(r){if(r.error){dn.disabled=false;say('Erro: '+r.error.message);}else again();});});
  return el('div',{'class':'igp-c'},[el('small',{},when(p.data)),el('h3',{},p.titulo||p.tema_palavras),el('video',{'class':'igp-v',src:p.url_video,controls:'',playsinline:'',preload:'metadata'}),el('div',{'class':'igp-b'},[sh,cp,sv,dn]),m,el('details',{},[el('summary',{},'Ver legenda'),el('p',{'class':'igp-l'},p.legenda||'')])]);
}
function mount(box,o){
  if(!document.getElementById('igp-css'))document.head.append(el('style',{id:'igp-css'},CSS));
  var again=function(){mount(box,o);};
  o.sb.from('instagram_posts').select('id,data,formato,titulo,tema_palavras,legenda,url_video,status').neq('status','cancelado').order('data',{ascending:false}).limit(30).then(function(r){
    box.textContent='';
    if(r.error){box.append(el('p',{},'Não foi possível carregar os posts: '+r.error.message));return;}
    var rows=r.data||[],p=pick(rows);
    box.append(p?card(p,o.sb,again):el('div',{'class':'igp-c'},'Nenhum vídeo pronto. O próximo aparece aqui à noite.'));
    rows.filter(function(x){return !p||x.id!==p.id;}).slice(0,6).forEach(function(x){box.append(el('div',{'class':'igp-c igp-r'},[el('div',{},[el('b',{},x.titulo||x.tema_palavras),el('span',{},day(x.data))]),el('u',{},ST[x.status]||'Sem status')]));});
  });
}
window.PostDia={mount:mount,_pick:pick};
})();
