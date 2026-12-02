/* Bandeira do cartão: logo original numa etiqueta branca; bandeira desconhecida = cartão em traço fino.
   Uso: CardBrand.badge('visa') ou CardBrand.badge('VISA','sm') devolve um <span class="cbd">. */
(function(){
  var base=(function(){try{var s=document.currentScript&&document.currentScript.src;if(s)return s.replace(/js\/cardbrand\.js.*$/,'img/cards/');}catch(e){}return 'img/cards/';})();
  var KNOWN={visa:1,mastercard:1,amex:1,elo:1,hipercard:1,discover:1,diners:1};
  var NAMES={visa:'Visa',mastercard:'Mastercard',amex:'American Express',elo:'Elo',hipercard:'Hipercard',discover:'Discover',diners:'Diners Club'};
  function norm(b){var s=String(b||'').toLowerCase().replace(/[^a-z]/g,'');
    if(s==='americanexpress')s='amex';if(s==='dinersclub')s='diners';if(s==='master')s='mastercard';return KNOWN[s]?s:'';}
  var css='.cbd{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:64px;height:40px;padding:8px 7px;background:#fff;border:1px solid var(--line);border-radius:8px;color:#111;vertical-align:middle}'
   +'.cbd img{display:block;max-width:100%;max-height:100%;object-fit:contain}'
   +'.cbd.gen{background:var(--chip,var(--card));color:var(--accent);padding:8px 14px}'
   +'.cbd.gen svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}'
   +'.cbd.sm{width:44px;height:28px;padding:5px 5px;border-radius:6px}.cbd.sm.gen{padding:4px 9px}';
  var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
  function badge(brand,size){
    var k=norm(brand),s=document.createElement('span');s.className='cbd'+(size==='sm'?' sm':'')+(k?'':' gen');
    s.setAttribute('role','img');s.setAttribute('aria-label',k?NAMES[k]:'Cartão');
    if(k){var i=document.createElement('img');i.src=base+k+'.png';i.alt='';i.decoding='async';s.appendChild(i);}
    else s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>';
    return s;}
  window.CardBrand={badge:badge,norm:norm};
})();
