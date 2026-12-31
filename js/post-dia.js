/* Posts do Instagram dentro da aba "Redes sociais" do painel do professor (visual A, 24/12/2026).
   O post aparece como vai sair; "Okay, pode postar" grava a aprovacao (ig_aprovar) e o servidor publica na hora marcada.
   Os stories nao saem sozinhos: o Paulo compartilha e coloca o adesivo.
   Uso: PostDia.mount(caixa, {sb: sb}). Le a tabela instagram_posts (so administradores). */
(function(){
'use strict';
var P={share:'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',copy:'M9 9h11v11H9zM5 15H4V4h11v1',down:'M12 4v11M7 11l5 5 5-5M5 20h14',ok:'M5 12l5 5 9-10',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',undo:'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',link:'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'};
var CSS='.igp-c{--igk:#e4c06a;--igg:#8fd3a8;background:var(--card,#fff);border:1px solid var(--line,#e3dccd);border-radius:20px;padding:16px;margin:0 0 12px;max-width:560px}:root[data-theme="light"] .igp-c{--igk:#7a5a22;--igg:#1f5c39}.igp-c small{display:block;font-weight:700;font-size:.78rem;letter-spacing:.06em;color:var(--igk)}.igp-c h3{margin:4px 0 12px;font-size:1.35rem;line-height:1.2}'
+'.igp-i{border:1px solid var(--line,#e3dccd);border-radius:14px;overflow:hidden;max-width:360px;margin:0 auto}.igp-i>div:first-child{display:flex;align-items:center;gap:8px;padding:8px 10px;font-weight:700;font-size:.88rem}.igp-i>div:first-child span{width:30px;height:30px;border-radius:50%;background:#0C284B;display:grid;place-items:center}.igp-i>div:first-child img{width:16px}'
+'.igp-v{display:block;width:100%;aspect-ratio:9/16;max-height:62vh;background:#0C284B;object-fit:contain}.igp-f{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.igp-f img{flex:0 0 100%;width:100%;scroll-snap-align:start;display:block}'
+'.igp-l{white-space:pre-wrap;font-size:.88rem;line-height:1.4;margin:0;padding:10px;overflow-wrap:anywhere}.igp-l.s{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;padding-bottom:0;margin-bottom:4px}.igp-c .igp-x{background:none!important;border:0!important;box-shadow:none!important;color:var(--igk)!important;font:inherit;font-weight:700;font-size:.86rem;padding:6px 10px 10px;min-height:0;cursor:pointer}'
+'.igp-c textarea{width:100%;box-sizing:border-box;min-height:220px;border:2px solid var(--line,#e3dccd);border-radius:14px;padding:12px;font:inherit;font-size:.92rem;background:var(--surface,#fff);color:inherit;margin-top:12px}'
+'.igp-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;font-weight:700}.igp-h input{font:inherit;font-weight:600;min-height:44px;border:2px solid var(--line,#e3dccd);border-radius:999px;padding:6px 14px;background:var(--surface,#fff);color:inherit;max-width:100%}'
+'.igp-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.igp-b button,.igp-b a{flex:1 1 118px;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:2px solid var(--ink,#0C284B)!important;background:transparent!important;color:var(--ink,#0C284B)!important;box-shadow:none!important;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;padding:6px 14px}.igp-b button.g{flex-basis:100%;background:#C5A880!important;border-color:#C5A880!important;color:#1a1305!important}.igp-b button.t{flex-basis:100%;border-color:transparent!important;color:var(--igg)!important}.igp-b button[disabled]{opacity:.55;cursor:default}.igp-c svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.igp-m{min-height:1.4em;margin:8px 0 0;font-weight:700;text-align:center}.igp-e{margin:12px 0 0;padding:10px 14px;border-radius:14px;background:var(--chip,#f5e9d3);font-weight:600;font-size:.94rem}.igp-e.k{color:var(--igg)}'
+'.igp-s{display:flex;gap:14px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#e3dccd)}.igp-s:first-of-type{border-top:0;padding-top:0}.igp-s>img{width:112px;height:199px;object-fit:cover;border-radius:10px;flex:none;border:1px solid var(--line,#e3dccd)}.igp-s>div{flex:1;min-width:0}.igp-s b{display:block;margin:2px 0 8px;line-height:1.25}.igp-s ul{list-style:none;margin:0;padding:0}.igp-s li{border:1px solid var(--line,#e3dccd);border-radius:999px;padding:5px 12px;margin:4px 0;font-size:.88rem;font-weight:600}.igp-s li.c{border-color:var(--igg);color:var(--igg)}.igp-s .igp-b button{flex-basis:120px;font-size:.88rem;min-height:44px;padding:4px 10px}'
+'.igp-d{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;margin:0 0 4px;max-width:592px}.igp-d button{flex:0 0 auto;min-width:92px;min-height:58px;padding:7px 12px;border-radius:16px;border:2px solid var(--line,#e3dccd)!important;background:var(--card,#fff)!important;color:inherit!important;box-shadow:none!important;font:inherit;text-align:center;cursor:pointer;display:block!important;line-height:1.3}.igp-d button[aria-current]{border-color:#C5A880!important}.igp-d b{display:block;font-size:.95rem}.igp-d span{font-size:.78rem;white-space:nowrap}.igp-d button[disabled]{opacity:.6;cursor:default}';
var ST={em_preparo:'Em preparo',pronto_para_publicar:'Falta seu okay',aprovado:'Aprovado',publicando:'Publicando',publicado:'Publicado',erro_publicar:'Não saiu',aguardando_aprovacao:'Falta seu okay'};
var FT={reel:'Reel',carrossel:'Carrossel',imagem:'Imagem'};
var COLS='id,data,formato,titulo,tema_palavras,legenda,url_video,url_feed,url_imagens,sticker,status,aprovado_em,publicar_em,publicado_em,ig_link,ig_erro,autor';
function el(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='onclick')e.onclick=a[x];else if(a[x]!=null)e.setAttribute(x,a[x]);}[].concat(k==null?[]:k).forEach(function(c){if(c!=null&&c!==false)e.append(c);});return e;}
function ico(k){var d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[k]+'"/></svg>';return d.firstChild;}
function btn(c,k,t,f){return el('button',{type:'button','class':c||null,onclick:f},[ico(k),t]);}
function day(d){return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'});}
function pad(n){return ('0'+n).slice(-2);}
function isoD(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function iso(n){var d=new Date();d.setDate(d.getDate()+n);return isoD(d);}
function when(d){return d===iso(0)?'Hoje, '+day(d):d===iso(1)?'Amanhã, '+day(d):day(d);}
function hora(t){var d=new Date(t);return when(isoD(d))+' às '+d.getHours()+'h'+(d.getMinutes()?pad(d.getMinutes()):'');}
function local(d){return isoD(d)+'T'+pad(d.getHours())+':'+pad(d.getMinutes());}
function midia(p){return !!p.url_video||(p.url_feed||[]).length>0;}
/* imagens que o app consegue abrir (as do Drive exigem login) */
function fotos(p){return (p.url_imagens||[]).map(function(u,i){return {u:u,i:i};}).filter(function(x){return /^https:\/\/[^/]+\.supabase\.co\//.test(x.u);});}
/* destaque: o que falta aprovar hoje ou depois; senao o de hoje; senao o proximo; senao o ultimo com midia */
function pick(r){var t=iso(0),o=r.filter(midia).sort(function(a,b){return a.data<b.data?-1:1;}),f=function(g){return o.filter(g)[0];};
  return f(function(x){return x.data===t&&x.status!=='publicado';})||f(function(x){return x.data>=t&&(x.status==='pronto_para_publicar'||x.status==='erro_publicar');})||f(function(x){return x.data>=t;})||o[o.length-1]||null;}
function dlg(t,o){return window.BL_DLG?BL_DLG.confirm(t,o):Promise.resolve(false);}
/* o Android so abre o compartilhar logo apos o toque: o arquivo e baixado antes */
function pega(url,name,tipo){return fetch(url).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(b){return new File([b],name,{type:tipo});});}
function salva(file){var u=URL.createObjectURL(file),a=el('a',{href:u,download:file.name});document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);}
function envia(file,say){if(!(navigator.canShare&&navigator.canShare({files:[file]}))){salva(file);say('Arquivo salvo neste aparelho.');return;}
  navigator.share({files:[file]}).catch(function(e){if(e&&e.name!=='AbortError')say('Não deu para compartilhar. Use Salvar.');});}
function copia(t,say,ok){navigator.clipboard.writeText(t).then(function(){say(ok);},function(){say('Não deu para copiar.');});}

function card(p,sb,conta,again){
  var m=el('p',{'class':'igp-m','aria-live':'polite'}),say=function(t){m.textContent=t;},nome='britland-'+p.data,file=null;
  var aberto=p.status==='pronto_para_publicar'||p.status==='erro_publicar'||p.status==='aguardando_aprovacao',lista=p.url_feed||[];
  var vis=p.url_video?el('video',{'class':'igp-v',src:p.url_video,controls:'',playsinline:'',preload:'metadata'}):el('div',{'class':'igp-f',tabindex:'0','aria-label':'Imagens do post'},lista.map(function(u,i){return el('img',{src:u,alt:'Imagem '+(i+1)+' de '+lista.length});}));
  var leg=el('p',{'class':'igp-l s'},p.legenda||''),mais=el('button',{type:'button','class':'igp-x','aria-expanded':'false',onclick:function(){var a=leg.classList.toggle('s');mais.textContent=a?'Ver legenda toda':'Mostrar menos';mais.setAttribute('aria-expanded',String(!a));}},'Ver legenda toda');
  var ig=el('div',{'class':'igp-i'},[el('div',{},[el('span',{},el('img',{src:'img/britland-shield.svg',alt:''})),conta.conta||'britlandacademy']),vis,leg,mais]);
  var fim=[],acoes=el('div',{'class':'igp-b'}),quando=null;
  function roda(b,chama,depois){b.disabled=true;say('');return chama.then(function(r){var d=r.data||{};if(r.error||d.ok===false){b.disabled=false;say(d.erro||('Erro: '+r.error.message));}else depois();},function(){b.disabled=false;say('Sem conexão. Tente de novo.');});}

  if(aberto){
    if(p.status==='erro_publicar')fim.push(el('p',{'class':'igp-e'},p.ig_erro||'O post não saiu.'));
    else if(p.ig_erro)fim.push(el('p',{'class':'igp-e'},p.ig_erro));
    if(conta.ligado){
      var alvo=new Date(p.data+(p.autor==='Tema da semana'?'T13:00:00':'T18:30:00')),ag=new Date();
      quando=el('input',{type:'datetime-local','aria-label':'Dia e hora em que o post sai',value:alvo>ag?local(alvo):local(ag),min:local(ag)});
      fim.push(el('label',{'class':'igp-h'},['Vai ao ar',quando]));
      var ok=btn('g','ok','Okay, pode postar',function(){
        var q=new Date(quando.value),ja=!(q>new Date(Date.now()+60000));
        if(isNaN(q)){say('Escolha o dia e a hora.');return;}
        var vai=function(){roda(ok,sb.rpc('ig_aprovar',{p_id:p.id,p_quando:q.toISOString()}),again);};
        if(ja||p.status==='erro_publicar')dlg((p.status==='erro_publicar'?'Você já conferiu no Instagram que este post não saiu? ':'')+'O post sai agora, em até 5 minutos.',{title:'Postar agora?',ok:'Pode postar',cancel:'Voltar',danger:false}).then(function(y){if(y)vai();});
        else vai();
      });
      acoes.append(ok);
    }
    var ed=btn('','edit','Editar legenda',function(){
      var t=el('textarea',{'aria-label':'Legenda do post',maxlength:'2200'});t.value=p.legenda||'';
      var g=btn('g','ok','Salvar legenda',function(){roda(g,sb.from('instagram_posts').update({legenda:t.value.trim()}).eq('id',p.id),again);});
      var cx=el('div',{},[t,el('div',{'class':'igp-b'},[g,btn('','undo','Cancelar',function(){cx.replaceWith(acoes);})])]);acoes.replaceWith(cx);t.focus();
    });
    acoes.append(ed);
  }
  if(p.status==='aprovado'&&p.publicar_em){
    fim.push(el('p',{'class':'igp-e k'},'Aprovado. Sai '+hora(p.publicar_em).replace(/^./,function(c){return c.toLowerCase();})+'.'));
    var un=btn('','undo','Desfazer aprovação',function(){roda(un,sb.rpc('ig_desfazer',{p_id:p.id}),again);});acoes.append(un);
  }
  if(p.status==='publicando')fim.push(el('p',{'class':'igp-e'},'Publicando agora. Atualize a página em alguns minutos.'));
  if(p.status==='publicado')fim.push(el('p',{'class':'igp-e k'},p.publicado_em?'Publicado '+hora(p.publicado_em).replace(/^./,function(c){return c.toLowerCase();})+'.':'Publicado.'));
  if(p.ig_link&&/^https:\/\//.test(p.ig_link))acoes.append(el('a',{href:p.ig_link,target:'_blank',rel:'noopener'},[ico('link'),'Ver no Instagram']));
  if(p.url_video){
    var sh=btn(aberto&&!conta.ligado?'g':'','share','Compartilhar vídeo',function(){if(file)envia(file,say);}),sv=btn('','down','Salvar',function(){if(file){salva(file);say('Vídeo salvo.');}});
    sh.disabled=sv.disabled=true;pega(p.url_video,nome+'.mp4','video/mp4').then(function(f){file=f;sh.disabled=sv.disabled=false;}).catch(function(){say('Não foi possível carregar o vídeo.');});
    if(aberto&&!conta.ligado)acoes.prepend(sh);else acoes.append(sh);acoes.append(sv);
  }
  acoes.append(btn('','copy','Copiar legenda',function(){copia(p.legenda||'',say,'Legenda copiada.');}));
  if(aberto){var dn=btn('t','ok','Já postei eu mesmo',function(){roda(dn,sb.from('instagram_posts').update({status:'publicado'}).eq('id',p.id),again);});acoes.append(dn);}
  return el('div',{'class':'igp-c'},[el('small',{},(when(p.data)+' · '+(FT[p.formato]||p.formato||'Post')).toUpperCase()),el('h3',{},p.titulo||p.tema_palavras),ig].concat(fim,[acoes,m]));
}
/* stories: arte pronta + o adesivo que o Paulo coloca no Instagram */
function stories(p){
  var f=fotos(p);if(!f.length)return null;
  var m=el('p',{'class':'igp-m','aria-live':'polite'}),say=function(t){m.textContent=t;};
  return el('div',{'class':'igp-c'},[el('small',{},('Stories · '+when(p.data)).toUpperCase()),el('h3',{},'Você posta e coloca o adesivo')].concat(f.map(function(x,n){
    var s=(p.sticker||[])[x.i]||{},file=null,nm='britland-'+p.data+'-story-'+(n+1)+(/\.jpe?g$/i.test(x.u)?'.jpg':'.png');
    var sh=btn('','share','Compartilhar',function(){if(file)envia(file,say);});sh.disabled=true;
    pega(x.u,nm,/jpg$/.test(nm)?'image/jpeg':'image/png').then(function(y){file=y;sh.disabled=false;}).catch(function(){say('Não foi possível carregar um dos stories.');});
    var txt=s.link||s.pergunta;
    return el('div',{'class':'igp-s'},[el('img',{src:x.u,alt:'Story '+(n+1),loading:'lazy'}),el('div',{},[
      el('span',{},s.tipo?'Adesivo: '+s.tipo.toLowerCase():'Story '+(n+1)),s.pergunta&&el('b',{},s.pergunta),
      s.opcoes&&el('ul',{},s.opcoes.map(function(o,i){return el('li',{'class':i===s.certa?'c':null},o+(i===s.certa?' (certa)':''));})),
      el('div',{'class':'igp-b'},[sh,txt&&btn('','copy',s.link?'Copiar link':'Copiar pergunta',function(){copia(txt,say,s.link?'Link copiado.':'Pergunta copiada.');})])])]);
  }),[m]));
}
/* ligar a conta: o codigo vai direto para o cofre do servidor e nunca volta para a tela */
function ligar(sb,conta,again){
  if(conta.ligado&&!conta.erro)return null;
  var m=el('p',{'class':'igp-m','aria-live':'polite'}),i=el('input',{type:'password',autocomplete:'off','aria-label':'Código de autorização do Instagram',placeholder:'Cole o código aqui',style:'flex:1 1 200px'});
  var b=btn('g','link','Ligar Instagram',function(){
    if(!i.value.trim()){m.textContent='Cole o código primeiro.';return;}
    b.disabled=true;m.textContent='Conferindo a conta…';
    sb.rpc('ig_token_salvar',{p:i.value.trim()}).then(function(r){var d=r.data||{};i.value='';
      if(r.error||d.ok===false){b.disabled=false;m.textContent=d.erro||('Erro: '+r.error.message);return;}
      var n=0,t=setInterval(function(){sb.rpc('ig_ligado').then(function(q){var c=q.data||{};if(c.testado||++n>8){clearInterval(t);if(c.erro||!c.testado){b.disabled=false;m.textContent=c.erro||'O Instagram não respondeu. Tente de novo.';}else again();}});},2500);
    });
  });
  return el('div',{'class':'igp-c'},[el('small',{},'PUBLICAÇÃO AUTOMÁTICA'),el('h3',{},conta.erro?'O Instagram precisa ser ligado de novo':'Falta ligar o Instagram'),el('p',{style:'margin:0'},conta.erro||'Depois disso, basta o seu "Okay, pode postar". Até lá, use Compartilhar vídeo.'),el('div',{'class':'igp-h'},i),el('div',{'class':'igp-b'},b),m]);
}
function mount(box,o,sel){
  if(!document.getElementById('igp-css'))document.head.append(el('style',{id:'igp-css'},CSS));
  if(PostDia.abrir){sel=PostDia.abrir;PostDia.abrir=null;} /* pedido do Tema da semana (js/tema.js) */
  var sb=o.sb;
  /* de hoje em diante (mais proximos primeiro) e os ultimos ja passados: reservas distantes nao podem esconder o post de hoje */
  var q=function(){return sb.from('instagram_posts').select(COLS).neq('status','cancelado');};
  Promise.all([q().gte('data',iso(0)).order('data',{ascending:true}).limit(60),sb.rpc('ig_ligado'),q().lt('data',iso(0)).order('data',{ascending:false}).limit(20)]).then(function(R){
    var r=R[0],conta=(R[1]&&R[1].data)||{};
    box.textContent='';
    if(!r.error&&R[2].error)r=R[2];
    if(r.error){box.append(el('p',{},'Não foi possível carregar os posts: '+r.error.message));return;}
    var rows=(R[0].data||[]).slice().reverse().concat(R[2].data||[]),p=rows.filter(function(x){return x.id===sel;})[0]||pick(rows);
    var lg=ligar(sb,conta,function(){mount(box,o,sel);});if(lg)box.append(lg);
    if(window.MeuVideo)box.append(MeuVideo.card(sb,conta,rows,function(id){mount(box,o,id);box.scrollIntoView({block:'start'});}));
    var t=iso(0),fut=rows.filter(function(x){return x.data>=t;}).reverse(),pas=rows.filter(function(x){return x.data<t&&midia(x);}).slice(0,3).reverse();
    var dias=el('div',{'class':'igp-d',role:'group','aria-label':'Escolha o dia'},pas.concat(fut).map(function(x){
      var b=el('button',{type:'button','aria-current':p&&x.id===p.id?'true':null,title:x.titulo||x.tema_palavras,onclick:function(){mount(box,o,x.id);}},[el('b',{},x.data===t?'Hoje, '+x.data.slice(8):new Date(x.data+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'short',day:'numeric'}).replace('.','')),el('span',{},ST[x.status]||'Sem status')]);
      b.disabled=!midia(x);return b;}));
    box.append(dias);
    box.append(p?card(p,sb,conta,function(){mount(box,o,p.id);}):el('div',{'class':'igp-c'},'Nenhum post pronto. O próximo aparece aqui à noite.'));
    var st=p&&stories(p);if(st)box.append(st);
    var cur=dias.querySelector('[aria-current]');if(cur)dias.scrollLeft=cur.offsetLeft-dias.offsetLeft-12;
  }).catch(function(){box.textContent='Sem conexão. Abra a aba de novo.';});
}
window.PostDia={mount:mount,_pick:pick};
})();
