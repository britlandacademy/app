/* Britland: Pix ja aberto na mensalidade que venceu + oferta de pagamento recorrente depois de pagar.
   PayNow.pix(host,{sb,L,charge,money,onOther,onFail,onTotal,onPaid})
     Gera (ou reaproveita) o Pix da parcela na funcao checkout (valor com multa e juros do dia, CPF do cadastro do Asaas) e mostra
     QR Code + copia e cola ja abertos. Quando o banco confirma, chama onPaid(idDoCheckout). Se nao der, chama onFail() e a tela volta ao normal.
   PayNow.offer(host,{sb,L,amount,dueDay,profile,onChange})
     Depois do pagamento: Pix Automatico (desconto vem da tabela pricing) ou cartao recorrente, com fidelidade de 6 ou 12 meses.
   Textos: no app em ingles ficam em portugues (regra de pagamentos); no espanhol, em espanhol. */
(function(){
'use strict';
var TX={
  gen:{en:'Gerando o código Pix...',es:'Generando el código Pix...'},
  valid:{en:'Código válido até ',es:'Código válido hasta '},validT:{en:'hoje, ',es:'hoy, '},
  expired:{en:'Este código venceu. Atualize a página para gerar outro.',es:'Este código venció. Actualiza la página para generar otro.'},
  copy:{en:'Copiar',es:'Copiar'},copied:{en:'Copiado',es:'Copiado'},
  auto:{en:'Pagou? A baixa é automática em poucos segundos.',es:'¿Pagaste? El registro es automático en pocos segundos.'},
  other:{en:'Outras formas de pagar',es:'Otras formas de pagar'},
  qr:{en:'QR Code Pix',es:'Código QR Pix'},
  paT:{en:'Pix Automático: desconto já incluído neste código.',es:'Pix Automático: el descuento ya está incluido en este código.'},
  oT:{en:'Pague as próximas sozinho',es:'Paga las próximas automáticamente'},
  tPix:{en:'Pix Automático',es:'Pix Automático'},tCard:{en:'Cartão',es:'Tarjeta'},
  pixN:{en:'Débito por Pix',es:'Débito por Pix'},pixS:{en:'Autoriza uma vez; sem digitar dados de cartão',es:'Autorizas una vez; sin escribir datos de tarjeta'},
  pixH:{en:'Você pode cancelar a autorização quando quiser. Se cancelar, volta ao valor de {v}.',es:'Puedes cancelar la autorización cuando quieras. Si cancelas, vuelve al valor de {v}.'},
  pixGo:{en:'Ativar Pix Automático',es:'Activar Pix Automático'},
  cardN:{en:'Cartão recorrente',es:'Tarjeta recurrente'},cardS:{en:'Cobrado sozinho todo dia {d}',es:'Cobrado solo cada día {d}'},
  m1:{en:'Mensal',es:'Mensual'},m6:{en:'6 meses',es:'6 meses'},m12:{en:'12 meses',es:'12 meses'},
  fidH:{en:'Fidelidade de {n} meses: o professor confirma com você. Dá para trocar o cartão ou cancelar o débito quando quiser dentro do contrato.',es:'Permanencia de {n} meses: tu profesor lo confirma contigo.'},
  cardH:{en:'Nenhum valor é cobrado agora. O cartão fica guardado de forma segura no Asaas.',es:'No se cobra nada ahora. La tarjeta queda guardada de forma segura en Asaas.'},
  cardGo:{en:'Cadastrar cartão',es:'Registrar tarjeta'},cardSave:{en:'Ativar cartão recorrente',es:'Activar tarjeta recurrente'},
  num:{en:'Número do cartão',es:'Número de la tarjeta'},exp:{en:'MM/AA',es:'MM/AA'},cvc:{en:'CVC',es:'CVC'},
  name:{en:'Nome como está no cartão',es:'Nombre como figura en la tarjeta'},cpf:{en:'CPF',es:'CPF'},
  phone:{en:'Telefone',es:'Teléfono'},cep:{en:'CEP',es:'CEP'},hnum:{en:'Número da casa',es:'Número de la casa'},
  acc:{en:'Autorizo cobrar este cartão todo mês, no dia do vencimento, até eu cancelar',es:'Autorizo cobrar esta tarjeta cada mes, el día del vencimiento, hasta que yo cancele'},
  needAcc:{en:'Marque a autorização para continuar.',es:'Marca la autorización para continuar.'},
  fill:{en:'Preencha todos os campos.',es:'Rellena todos los campos.'},
  badCpf:{en:'CPF inválido. Confira os números.',es:'CPF inválido. Revisa los números.'},
  err:{en:'Não foi possível concluir. Tente de novo.',es:'No se pudo completar. Inténtalo de nuevo.'},
  no:{en:'Agora não',es:'Ahora no'},
  pixDoneT:{en:'Pix Automático combinado',es:'Pix Automático acordado'},
  pixDoneB:{en:'Na mensalidade de {f} você recebe aqui o código já com {v}. Ao pagar esse código, você autoriza os débitos seguintes, sempre com {o}% de desconto.',es:'En la mensualidad del {f} recibes aquí el código ya con {v}. Al pagar ese código, autorizas los débitos siguientes, siempre con {o}% de descuento.'},
  cardDoneT:{en:'Cartão guardado',es:'Tarjeta guardada'},
  cardDoneB:{en:'A partir da próxima mensalidade, a cobrança acontece sozinha todo dia {d}.',es:'Desde la próxima mensualidad, el cobro se hace solo cada día {d}.'},
  primeOk:{en:'Britland Prime ativado: fidelidade de {n} meses com {o}% de desconto. Veja em Pagamentos, em Meu plano.',es:'Britland Prime activado: permanencia de {n} meses con {o}% de descuento. Míralo en Pagos, en Mi plan.'},
  cardDoneF:{en:' Pedido de fidelidade de {n} meses enviado ao professor.',es:' Pedido de permanencia de {n} meses enviado a tu profesor.'}
};
function tx(k,L){return (TX[k]||{})[L]||(TX[k]||{}).en||k;}
function el(t,a,c){var n=document.createElement(t);if(a)Object.keys(a).forEach(function(k){if(a[k]!=null)n.setAttribute(k,a[k]);});
  (Array.isArray(c)?c:[c]).forEach(function(x){if(x==null||x===false)return;n.append(x.nodeType?x:document.createTextNode(String(x)));});return n;}
function dig(s){return String(s||'').replace(/\D/g,'');}
function cpfOk(c){if(c.length!==11||/^(\d)\1+$/.test(c))return false;
  function dv(n){var s=0;for(var i=0;i<n;i++)s+=(+c[i])*(n+1-i);var r=(s*10)%11;return r===10?0:r;}
  return dv(9)===+c[9]&&dv(10)===+c[10];}
function brl(v){var s=Number(v||0).toFixed(2).split('.');return 'R$ '+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+s[1];}
function ddmm(iso){var p=String(iso).split('-');return p[2]+'/'+p[1];}
function svg(path){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=path;return s;}
var P={pix:'<path d="M12 3l9 9-9 9-9-9z"/><path d="M8 12l4-4 4 4-4 4z"/>',card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'};

function css(){
  if(document.getElementById('pn-css'))return;
  var s=document.createElement('style');s.id='pn-css';s.textContent=[
  '.pn-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin:14px 0 0}',
  '.pn-card h3{margin:0 0 4px;font-size:1.05rem}',
  '.pn-seg{display:flex;gap:6px;background:var(--surface);border-radius:999px;padding:4px;margin:10px 0 4px}',
  '.pn-seg button{flex:1;min-height:0;border:0;background:transparent;color:var(--ink);border-radius:999px;padding:8px 6px;font:inherit;font-size:.92rem;font-weight:700;cursor:pointer}',
  '.pn-seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink)}',
  '.pn-opt{display:flex;align-items:center;gap:12px;background:var(--surface);border:2px solid var(--accent);border-radius:16px;padding:10px 12px;margin:10px 0 6px}',
  '.pn-opt svg{width:26px;height:26px;flex:none;fill:none;stroke:var(--accent);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
  '.pn-opt .t{flex:1;line-height:1.25}.pn-opt .t b{font-size:1rem;display:block}.pn-opt .t small{color:var(--muted);font-size:.8rem}',
  '.pn-opt .pr{text-align:right;line-height:1.2}.pn-opt .pr b{display:block;font-size:1.05rem}.pn-opt .pr s{color:var(--muted);font-size:.8rem}',
  '.pn-off{display:inline-block;background:var(--ok-bg);color:var(--ok);border-radius:99px;padding:1px 8px;font-size:.75rem;font-weight:700;margin-left:6px}',
  '.pn-chips{display:flex;gap:8px;margin:8px 0}',
  '.pn-chips button{flex:1;min-height:0;padding:8px 6px;font:inherit;font-size:.88rem;font-weight:700;line-height:1.25;border-radius:999px;cursor:pointer;display:flex;flex-direction:column;align-items:center;border:2px solid var(--line);background:var(--surface);color:var(--ink)}',
  '.pn-chips button small{font-weight:400;font-size:.75rem}',
  '.pn-chips button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}',
  '.pn-h{color:var(--muted);font-size:.9rem;margin:6px 0}',
  '.pn-go{width:100%;min-height:50px;margin:10px 0 0;font-weight:700;border-radius:999px!important;justify-content:center}',
  '.pn-go[disabled]{opacity:.55}',
  '.pn-lnk{display:block;width:100%;margin:8px 0 0;background:transparent;border:0;color:var(--ink);text-decoration:underline;font-weight:700;font-size:.92rem;padding:6px;min-height:0;cursor:pointer}',
  '.pn-msg{font-weight:700;min-height:1.3em;color:var(--bad);margin:6px 0 0}',
  '.pn-in{display:block;width:100%;box-sizing:border-box;min-height:46px;border-radius:12px!important;margin:0 0 8px}',
  '.pn-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
  '.pn-acc{display:flex;gap:8px;align-items:flex-start;font-size:.88rem;color:var(--muted);margin:8px 0 0}.pn-acc input{min-height:0;width:20px;height:20px;margin-top:1px;flex:none}',
  '.pn-ok b{display:block;margin-bottom:4px}.pn-ok p{margin:0;color:var(--muted);font-size:.92rem}',
  '.pn-sk{color:var(--muted);text-align:center;padding:14px 0}'
  ].join('');document.head.append(s);}

/* ---------- Pix aberto na mensalidade ---------- */
function pix(host,o){
  var L=o.L==='es'?'es':'en',sb=o.sb,x=o.charge,dead=false;
  if(window.Checkout&&Checkout.css)Checkout.css();css();
  host.textContent='';host.append(el('p',{class:'pn-sk'},tx('gen',L)));
  function fail(){if(dead)return;dead=true;host.textContent='';if(o.onFail)o.onFail();}
  Promise.resolve(sb.functions.invoke('checkout',{body:{action:'start',metodo:'pix',charge_id:x.id}})).then(function(r){
    if(!r||r.error||!r.data||!r.data.payload){fail();return;}
    var d=r.data;if(o.onTotal)o.onTotal(d.total/100,d);
    host.textContent='';
    var q=el('div',{class:'co-qr',style:'margin-top:12px'});
    q.append(el('img',{src:'data:image/png;base64,'+d.image,alt:tx('qr',L)}));
    var tm=el('div',{class:'co-timer'},[svg(P.clock),el('span',{},'')]);tm.firstChild.setAttribute('class','co-i');q.append(tm);
    var cc=el('div',{class:'co-cc'}),cp=el('button',{type:'button'},tx('copy',L));
    cc.append(el('span',{},d.payload),cp);q.append(cc);
    cp.addEventListener('click',function(){
      var ok=function(){cp.textContent=tx('copied',L);setTimeout(function(){cp.textContent=tx('copy',L);},1800);};
      try{navigator.clipboard.writeText(d.payload).then(ok,ok);}catch(e){ok();}});
    host.append(q);
    if(d.pixauto)host.append(el('p',{class:'hint',style:'text-align:center'},tx('paT',L)));
    host.append(el('p',{class:'hint',style:'text-align:center'},tx('auto',L)));
    var end=d.expires?Date.parse(String(d.expires).replace(' ','T')+'-03:00'):Date.now()+30*60e3;
    if(!(end>Date.now()))end=Date.now()+30*60e3;
    var tmr=setInterval(function(){
      if(!host.isConnected){clearInterval(tmr);clearInterval(poll);return;}
      var e=new Date(end),hh=('0'+e.getHours()).slice(-2)+':'+('0'+e.getMinutes()).slice(-2);
      var same=e.toDateString()===new Date().toDateString();
      tm.lastChild.textContent=Date.now()>=end?tx('expired',L):tx('valid',L)+(same?tx('validT',L):ddmm(e.toISOString().slice(0,10))+' ')+hh;},1000);
    tm.lastChild.textContent=tx('valid',L)+(new Date(end).toDateString()===new Date().toDateString()?tx('validT',L):'')+('0'+new Date(end).getHours()).slice(-2)+':'+('0'+new Date(end).getMinutes()).slice(-2);
    var n=0,poll=setInterval(function(){
      if(!host.isConnected||++n>360){clearInterval(poll);clearInterval(tmr);return;}
      sb.from('checkouts').select('status').eq('id',d.id).maybeSingle().then(function(r2){
        if(r2&&r2.data&&r2.data.status==='paid'){clearInterval(poll);clearInterval(tmr);if(o.onPaid)o.onPaid(d.id);}},function(){});},4000);
    if(o.onOther){var og=o.onOther();if(og){host.append(el('div',{class:'mtl','data-noi18n':'1'},tx('other',L)));host.append(og);}}
  },fail);
}

/* ---------- oferta depois do pagamento ---------- */
function offer(host,o){
  var L=o.L==='es'?'es':'en',sb=o.sb,amt=+o.amount;
  if(!(amt>0)||!sb||!sb.functions)return;
  try{var t0=+localStorage.getItem('bl-recur-no');if(t0&&Date.now()-t0<30*864e5)return;}catch(e){}
  Promise.all([
    Promise.resolve(sb.from('autopay').select('id').eq('active',true).limit(1)).then(function(r){return r&&r.data&&r.data.length;},function(){return 0;}),
    Promise.resolve(sb.from('checkouts').select('id').eq('periodo','pixauto').in('status',['pending','paid']).limit(1)).then(function(r){return r&&r.data&&r.data.length;},function(){return 0;}),
    Promise.resolve(sb.functions.invoke('checkout',{body:{action:'offer'}})).then(function(r){return r&&r.data;},function(){return null;})
  ]).then(function(a){
    var offr=a[2];if(a[0]||a[1]||!offr||!(offr.pixauto>0))return;
    css();draw(offr);
  });
  function draw(f){
    var tab='pix',per='mensal';
    var box=el('div',{class:'pn-card','data-noi18n':'1'});host.append(box);
    function px(off){return Math.round(amt*(100-off))/100;}
    function render(){
      box.textContent='';box.append(el('h3',{},tx('oT',L)));
      var seg=el('div',{class:'pn-seg',role:'group'});
      [['pix','tPix'],['card','tCard']].forEach(function(p){
        var b=el('button',{type:'button','aria-pressed':tab===p[0]?'true':'false'},tx(p[1],L));
        b.addEventListener('click',function(){if(tab!==p[0]){tab=p[0];render();}});seg.append(b);});
      box.append(seg);
      var msg=el('p',{class:'pn-msg','aria-live':'polite'});
      if(tab==='pix'){
        var opt=el('div',{class:'pn-opt'});opt.append(svg(P.pix));
        var t=el('div',{class:'t'});t.append(el('b',{},[tx('pixN',L),el('span',{class:'pn-off'},'−'+f.pixauto+'%')]),el('small',{},tx('pixS',L)));
        var pr=el('div',{class:'pr'});pr.append(el('b',{},brl(px(f.pixauto))),el('s',{},brl(amt)));opt.append(t,pr);
        var go=el('button',{type:'button',class:'pn-go'},tx('pixGo',L));
        box.append(opt,el('p',{class:'pn-h'},tx('pixH',L).replace('{v}',brl(amt))),msg,go);
        go.addEventListener('click',function(){
          go.setAttribute('disabled','disabled');msg.textContent='';
          Promise.resolve(sb.functions.invoke('checkout',{body:{action:'recur',metodo:'pix'}})).then(function(r){
            var d=r&&r.data;if(!d||!d.ok)throw 0;
            box.textContent='';box.append(el('div',{class:'pn-ok'},[el('b',{},tx('pixDoneT',L)),
              el('p',{},(d.already?'':tx('pixDoneB',L).replace('{f}',ddmm(d.first)).replace('{v}',brl(d.value/100)).replace('{o}',f.pixauto)))]));
            if(o.onChange)o.onChange();
          }).catch(function(){go.removeAttribute('disabled');msg.textContent=tx('err',L);});});
      }else{
        var offs={mensal:0,cartao6:f.cartao6||0,cartao12:f.cartao12||0};
        var chips=el('div',{class:'pn-chips'});
        [['mensal','m1'],['cartao6','m6'],['cartao12','m12']].forEach(function(p){
          var b=el('button',{type:'button','aria-pressed':per===p[0]?'true':'false'},[tx(p[1],L),el('small',{},offs[p[0]]?'−'+offs[p[0]]+'%':' '),el('small',{},offs[p[0]]?brl(px(offs[p[0]])):brl(amt))]);
          b.addEventListener('click',function(){per=p[0];render();});chips.append(b);});
        var opt2=el('div',{class:'pn-opt'});opt2.append(svg(P.card));
        var t2=el('div',{class:'t'});t2.append(el('b',{},tx('cardN',L)),el('small',{},tx('cardS',L).replace('{d}',o.dueDay||'—')));
        var pr2=el('div',{class:'pr'});pr2.append(el('b',{},brl(px(offs[per]))));if(offs[per])pr2.append(el('s',{},brl(amt)));opt2.append(t2,pr2);
        box.append(opt2,chips);
        if(per!=='mensal')box.append(el('p',{class:'pn-h'},tx('fidH',L).replace('{n}',per==='cartao6'?6:12)));
        box.append(el('p',{class:'pn-h'},tx('cardH',L)),msg);
        var go2=el('button',{type:'button',class:'pn-go'},tx('cardGo',L));box.append(go2);
        go2.addEventListener('click',function(){go2.remove();form(box,msg,per);});
      }
      var no=el('button',{type:'button',class:'pn-lnk'},tx('no',L));
      no.addEventListener('click',function(){try{localStorage.setItem('bl-recur-no',String(Date.now()));}catch(e){}box.remove();});
      box.append(no);
    }
    function form(b,msg,pr){
      function fld(k,at){var a={type:'text',class:'pn-in',placeholder:tx(k,L),'aria-label':tx(k,L)};Object.keys(at||{}).forEach(function(z){a[z]=at[z];});return el('input',a);}
      var num=fld('num',{inputmode:'numeric',autocomplete:'cc-number'}),exp=fld('exp',{inputmode:'numeric',autocomplete:'cc-exp'}),cvc=fld('cvc',{inputmode:'numeric',autocomplete:'cc-csc'}),
          nm=fld('name',{autocomplete:'cc-name'}),cpf=fld('cpf',{inputmode:'numeric'}),ph=fld('phone',{inputmode:'tel',autocomplete:'tel'}),cep=fld('cep',{inputmode:'numeric',autocomplete:'postal-code'}),hn=fld('hnum');
      num.addEventListener('input',function(){num.value=dig(num.value).slice(0,19).replace(/(\d{4})(?=\d)/g,'$1 ');});
      exp.addEventListener('input',function(){var d=dig(exp.value).slice(0,4);exp.value=d.length>2?d.slice(0,2)+'/'+d.slice(2):d;});
      cvc.addEventListener('input',function(){cvc.value=dig(cvc.value).slice(0,4);});
      cpf.addEventListener('input',function(){cpf.value=dig(cpf.value).slice(0,11);});
      cep.addEventListener('input',function(){var d=dig(cep.value).slice(0,8);cep.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;});
      if(o.profile&&o.profile.name)nm.value=String(o.profile.name).toUpperCase();
      var lb=el('label',{class:'pn-acc'}),ck=el('input',{type:'checkbox'});lb.append(ck,el('span',{},tx('acc',L)));
      var go=el('button',{type:'button',class:'pn-go'},tx('cardSave',L));
      b.insertBefore(el('div',{},[num,el('div',{class:'pn-two'},[exp,cvc]),nm,el('div',{class:'pn-two'},[cpf,ph]),el('div',{class:'pn-two'},[cep,hn]),lb,go]),msg);
      go.addEventListener('click',function(){
        var c=dig(cpf.value);
        if(!dig(num.value)||!exp.value||!cvc.value||!nm.value||!ph.value||!cep.value||!hn.value){msg.textContent=tx('fill',L);return;}
        if(c&&!cpfOk(c)){msg.textContent=tx('badCpf',L);return;}
        if(!ck.checked){msg.textContent=tx('needAcc',L);return;}
        msg.textContent='';go.setAttribute('disabled','disabled');
        Promise.resolve(sb.functions.invoke('checkout',{body:{action:'recur',metodo:'card',periodo:pr,cpf:c||undefined,
          card:{number:dig(num.value),exp:exp.value,cvc:dig(cvc.value),name:nm.value},holder:{name:nm.value,cpf:c||undefined,phone:dig(ph.value),cep:dig(cep.value),number:hn.value}}})).then(function(r){
          var d=r&&r.data;if(!d||!d.ok){var er=r&&r.error&&r.error.context&&r.error.context.json?r.error.context.json().catch(function(){return {};}):Promise.resolve({});
            return er.then(function(j){msg.textContent=j&&j.error==='cpf'?tx('badCpf',L):(j&&j.message)||tx('err',L);go.removeAttribute('disabled');});}
          var fid=pr==='cartao6'||pr==='cartao12';
          function fin(pm){
            b.textContent='';b.append(el('div',{class:'pn-ok'},[el('b',{},tx('cardDoneT',L)),
              el('p',{},pm?tx('primeOk',L).replace('{n}',pr==='cartao6'?6:12).replace('{o}',pm.discount):tx('cardDoneB',L).replace('{d}',o.dueDay||'—')+(fid?tx('cardDoneF',L).replace('{n}',pr==='cartao6'?6:12):''))]));
            if(o.onChange)o.onChange();}
          if(!fid){fin(null);return;}
          /* fidelidade: ativa o Britland Prime (funcao prime); se falhar, fica o pedido ao professor, como antes */
          Promise.resolve(sb.functions.invoke('prime',{body:{action:'activate',periodo:pr}})).then(function(a){
            var pm=a&&a.data&&a.data.ok?a.data.prime:null;
            if(pm&&window.Prime)Prime.activated(pm);
            fin(pm);},function(){fin(null);});
        },function(){msg.textContent=tx('err',L);go.removeAttribute('disabled');});});
    }
    render();
  }
}

window.PayNow={pix:pix,offer:offer,TX:TX};
})();
