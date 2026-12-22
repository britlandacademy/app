/* Britland Academy: figuras da explicacao "Why?" (linhas no padrao dos icones do app) */
(function(){
'use strict';
var SH='<path d="M2 17V7c2.5 2 5 2 7 0l3 4c3 2.200 8 1.800 10 4.200.8 1 .6 1.800.6 1.800zM2 20h20.600v-3H2zM11.500 10.500l-1.800 1.600M14 12.200l-1.500 1.700"/>';
function sh(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')" stroke-width="'+(1.7/s).toFixed(2)+'">'+SH+'</g>';}
function cell(w,far,two){
  var g='<g stroke-width="2"><circle cx="20" cy="17" r="7.500"/><path d="M7 58V41c0-8 6-12 13-12s13 4 13 12v17"/></g>',A=' stroke="var(--accent,#e4c06a)" stroke-width="2.500"';
  g+=far?'<path d="M34 42l14-3"'+A+'/><path d="M54 39h42" stroke-dasharray="3 6"'+A+'/><path d="M92 34l7 5-7 5"'+A+'/>'+sh(106,28,.95)+(two?sh(132,28,.95):'')
        :'<path d="M34 42l20 4"'+A+'/>'+sh(60,24,1.7)+(two?sh(104,24,1.7):'');
  return '<div class="wf-c"><b>'+w+'</b><svg viewBox="0 0 160 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+g+'</svg></div>';
}
var CSS='.wf{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin:12px 0 2px;max-width:560px}.wf-h{text-align:center;font-size:.8rem;font-weight:700;letter-spacing:.06em}.wf-c{display:flex;align-items:center;gap:10px;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;min-width:0}.wf-c b{color:var(--gold-ink,var(--accent));font-size:1.1rem;min-width:3.2em}.wf-c svg{flex:1;min-width:0;max-width:170px;height:auto}@media(max-width:560px){.wf-c{flex-direction:column;align-items:center;gap:4px;padding:8px}.wf-c b{min-width:0}.wf-c svg{width:100%}}.grid.bl-all .wf-c{flex-direction:column;align-items:center;gap:4px;padding:8px}.grid.bl-all .wf-c b{min-width:0}.grid.bl-all .wf-c svg{width:100%;flex:none}';
window.WhyFig={node:function(k){
  if(k!=='demo')return null;
  if(!document.getElementById('wf-css')){var st=document.createElement('style');st.id='wf-css';st.textContent=CSS;document.head.appendChild(st);}
  var d=document.createElement('div');d.className='wf';d.setAttribute('role','img');d.setAttribute('aria-label','Perto: this e these. Longe: that e those.');
  d.innerHTML='<span class="wf-h">PERTO</span><span class="wf-h">LONGE</span>'+cell('this',0,0)+cell('that',1,0)+cell('these',0,1)+cell('those',1,1);
  return d;
}};
})();
