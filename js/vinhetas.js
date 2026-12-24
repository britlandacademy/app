/* Vinhetas da Britland: abertura e encerramento desenhados no canvas, com fundo transparente.
   Vinhetas.draw(ctx,{modelo:'cortina'|'metro'|'passaporte',tipo:'intro'|'outro',t,lang:'en'|'es',titulo,sub,escudo,logo}) em 1080x1920. */
(function(){
var W=1080,H=1920,SER='Lora, serif',SAN='Montserrat, sans-serif';
var C={en:{b:'#0C284B',d:'#071A33',m:'#173F70',g:'#C5A880',g2:'#E9D6B4',c:'#F7F3EA'},es:{b:'#480B1C',d:'#2E0610',m:'#6B1A30',g:'#C5A880',g2:'#E9D6B4',c:'#FAF5EE'}};
var cl=function(x){return x<0?0:x>1?1:x},p=function(t,a,b){return cl((t-a)/(b-a))};
var io=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},out=function(x){return 1-Math.pow(1-x,4)},back=function(x){var c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
var DUR={intro:5,outro:3.4};
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function linhas(c,s,max){var a=[],l='';s.split(' ').forEach(function(w){var n=l?l+' '+w:w;if(c.measureText(n).width>max&&l){a.push(l);l=w}else l=n});a.push(l);return a}
function txt(c,s,x,y,f,cor,al,sp){c.font=f;c.fillStyle=cor;c.textAlign=al||'center';c.textBaseline='alphabetic';c.letterSpacing=(sp||0)+'px';c.fillText(s,x+(al==='center'||!al?(sp||0)/2:0),y);c.letterSpacing='0px'}
/* texto que sobe por tras de uma linha */
function sobe(c,s,x,y,f,cor,k,h,al,sp){if(k<=0)return;c.save();c.beginPath();c.rect(0,y-h,W,h*1.32);c.clip();txt(c,s,x,y+(1-out(k))*h*1.3,f,cor,al,sp);c.restore()}
function cabe(c,s,max,ini,peso){var f=ini;do{c.font=peso+' '+f+'px '+SER;var l=linhas(c,s,max);if(l.length<=2&&l.every(function(q){return c.measureText(q).width<=max}))return{f:f,l:l};f-=4}while(f>40);return{f:f,l:linhas(c,s,max)}}
function escudo(c,im,cx,cy,h,o){o=o||{};var w=h*im.width/im.height;c.save();c.globalAlpha*=o.a==null?1:o.a;c.translate(cx,cy);c.scale(o.s||1,o.s||1);
  if(o.rev!=null&&o.rev<1){c.beginPath();c.rect(-w,h/2-h*o.rev,w*2,h*o.rev+2);c.clip()}
  c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  if(o.rev!=null&&o.rev>0&&o.rev<1){c.save();var y=cy+h/2-h*o.rev,g=c.createLinearGradient(cx-w*.7,0,cx+w*.7,0);g.addColorStop(0,'rgba(233,214,180,0)');g.addColorStop(.5,'#FFF3D6');g.addColorStop(1,'rgba(233,214,180,0)');c.fillStyle=g;c.shadowColor='#E9D6B4';c.shadowBlur=30;c.fillRect(cx-w*.7,y-3,w*1.4,6);c.restore()}}
/* faiscas douradas deterministicas */
function faiscas(c,cx,cy,k,n,R,cor){if(k<=0||k>=1)return;for(var i=0;i<n;i++){var a=i*2.39996,s=((i*73)%97)/97,r=R*(.25+.75*s)*out(k),q=(1-k)*(3+5*(((i*31)%53)/53));c.fillStyle=cor;c.globalAlpha=(1-k)*.95;c.beginPath();c.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r+k*k*90,q,0,7);c.fill()}c.globalAlpha=1}
/* tarja com o titulo, usada depois da abertura */
function tarja(c,o,T,t,a,b){var e=out(p(t,a,a+.55)),s=io(p(t,b-.45,b));if(e<=0||s>=1)return;var z=cabe(c,o.titulo,760,64,700),lh=z.f*1.14,h=z.l.length*lh+96,y=1490-h,x=0,w=Math.max.apply(0,z.l.map(function(q){return c.measureText(q).width}))+170;
  c.save();c.beginPath();c.rect(0,y-20,(w+30)*e*(1-s),h+40);c.clip();c.fillStyle=T.b;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.lineTo(w-46,y+h);c.lineTo(0,y+h);c.fill();c.fillStyle=T.g;c.beginPath();c.moveTo(w+4,y);c.lineTo(w+16,y);c.lineTo(w-30,y+h);c.lineTo(w-42,y+h);c.fill();c.restore();
  var k=p(t,a+.25,a+.75);c.save();c.beginPath();c.rect(0,y-20,(w-40)*e*(1-s),h+40);c.clip();sobe(c,o.sub.toUpperCase(),72,y+48,'600 23px '+SAN,T.g,k,30,'left',4);z.l.forEach(function(q,i){sobe(c,q,70,y+48+lh*(i+1)-6,'700 '+z.f+'px '+SER,T.c,p(t,a+.32+i*.08,a+.85+i*.08),z.f,'left')});c.restore()}
function assina(c,o,T,t,y){sobe(c,o.lang==='es'?'Clases de español en vivo':'Aulas online ao vivo',W/2,y,'700 62px '+SER,T.c,p(t,1,1.55),66);sobe(c,'@britlandacademy',W/2,y+92,'600 40px '+SAN,T.g,p(t,1.15,1.7),46);
  var k=back(p(t,1.45,1.95));if(k>0){c.save();c.translate(W/2,y+196);c.scale(k,k);var es=o.lang==='es',lw=es?400:320;rr(c,-lw/2,-42,lw,84,42);c.strokeStyle=T.g;c.lineWidth=3;c.stroke();txt(c,es?'Enlace en la bio':'Link na bio',0,13,'600 34px '+SAN,T.c);c.restore()}}
function logoTxt(c,T,y,k,f){sobe(c,'BRITLAND',W/2,y,'700 '+f+'px '+SER,T.c,k,f,'center',f*.05);sobe(c,'ACADEMY',W/2,y+f*.55,'600 '+f*.36+'px '+SAN,T.g,cl(k*1.2-.2),f*.4,'center',f*.2)}

/* 1. CORTINA: dois paineis diagonais com fio de ouro se abrem sobre o video */
function cortina(c,o,T){var t=o.t,ab=o.tipo==='intro'?io(p(t,1.95,2.75)):1-out(p(t,0,.7));
  var pan=function(sg){c.save();c.translate(sg*ab*W*1.12,sg*ab*-430);c.beginPath();if(sg<0){c.moveTo(-1200,-700);c.lineTo(W*.72+220,-700);c.lineTo(W*.28-220,H+700);c.lineTo(-1200,H+700)}else{c.moveTo(W+1200,-700);c.lineTo(W*.72+218,-700);c.lineTo(W*.28-222,H+700);c.lineTo(W+1200,H+700)}c.closePath();
    var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,sg<0?T.m:T.b);g.addColorStop(.5,T.b);g.addColorStop(1,T.d);c.fillStyle=g;c.fill();c.clip();
    c.strokeStyle=T.g;c.globalAlpha=.10;c.lineWidth=2;for(var i=-12;i<30;i++){c.beginPath();c.moveTo(i*90+W*.44,-700);c.lineTo(i*90-W*.44+W*.0,H+700);c.stroke()}c.globalAlpha=1;c.restore();
    if(ab>.002){c.save();c.translate(sg*ab*W*1.12,sg*ab*-430);c.strokeStyle=T.g;c.lineWidth=12;c.beginPath();c.moveTo(W*.72+220+sg*6,-700);c.lineTo(W*.28-220+sg*6,H+700);c.stroke();c.strokeStyle=T.g2;c.lineWidth=3;c.beginPath();c.moveTo(W*.72+220+sg*30,-700);c.lineTo(W*.28-220+sg*30,H+700);c.stroke();c.restore()}};
  if(o.tipo==='intro'){if(ab<1){pan(-1);pan(1)}var f=1-p(t,1.8,2.1);c.save();c.globalAlpha=f;var z=1+.05*t;escudo(c,o.escudo,W/2,760,470,{rev:io(p(t,.08,.85)),s:z+.25*(1-f)});c.globalAlpha=f;faiscas(c,W/2,760,p(t,.75,1.7),70,560,T.g2);c.globalAlpha=f;logoTxt(c,T,1150,p(t,.7,1.25),104);
      var w=360*out(p(t,.95,1.5));c.fillStyle=T.g;c.globalAlpha=f;c.fillRect(W/2-w/2,1262,w,3);c.restore();tarja(c,o,T,t,2.6,4.95)}
  else{pan(-1);pan(1);if(ab>.002&&ab<1){}escudo(c,o.escudo,W/2,650,430,{rev:io(p(t,.5,1.1)),s:1+.02*t});faiscas(c,W/2,650,p(t,1.0,1.9),60,520,T.g2);logoTxt(c,T,1000,p(t,.8,1.3),96);assina(c,o,T,t,1230)}}

/* 2. METRO: o trem chega com o video visivel pelas janelas e as portas se abrem */
function porta(c,T,x,lado){c.save();c.translate(x,0);c.beginPath();c.rect(0,0,W/2,H);rr2(c,70,330,W/2-140,760,60);var g=c.createLinearGradient(0,0,W/2,0);if(lado<0){g.addColorStop(0,T.b);g.addColorStop(.85,T.m);g.addColorStop(1,T.d)}else{g.addColorStop(0,T.d);g.addColorStop(.15,T.m);g.addColorStop(1,T.b)}c.fillStyle=g;c.fill('evenodd');
  c.strokeStyle=T.g;c.lineWidth=7;rr(c,70,330,W/2-140,760,60);c.stroke();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=14;rr(c,59,319,W/2-118,782,70);c.stroke();
  /* reflexo do vidro */c.save();rr(c,74,334,W/2-148,752,56);c.clip();var v=c.createLinearGradient(70,330,400,1090);v.addColorStop(0,'rgba(255,255,255,.26)');v.addColorStop(.35,'rgba(255,255,255,.04)');v.addColorStop(.36,'rgba(255,255,255,.15)');v.addColorStop(.5,'rgba(255,255,255,.02)');v.addColorStop(1,'rgba(7,26,51,.20)');c.fillStyle=v;c.fillRect(0,300,W/2,820);c.restore();
  c.fillStyle=T.g;c.fillRect(0,1560,W/2,16);c.fillStyle=T.c;c.fillRect(0,1586,W/2,46);c.fillStyle=T.g;c.fillRect(0,1642,W/2,16);
  c.fillStyle='rgba(0,0,0,.55)';c.fillRect(lado<0?W/2-8:0,0,8,H);c.fillStyle=T.g;rr(c,lado<0?W/2-58:36,1190,22,220,11);c.fill();c.restore()}
function rr2(c,x,y,w,h,r){c.roundRect(x,y,w,h,r)}
function placa(c,T,o,y,k,a,b){if(k<=0)return;c.save();c.translate(0,-(1-out(k))*520);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=36;c.shadowOffsetY=12;rr(c,70,y,W-140,210,26);c.fillStyle=T.c;c.fill();c.shadowColor='transparent';c.strokeStyle=T.g;c.lineWidth=5;rr(c,82,y+12,W-164,186,18);c.stroke();
  txt(c,a.toUpperCase(),W/2,y+66,'600 25px '+SAN,'#8A6A34','center',5);var f=72;do{c.font='700 '+f+'px '+SER;f-=2}while(c.measureText(b).width>W-230&&f>34);txt(c,b,W/2,y+146,'700 '+f+'px '+SER,T.b);c.restore()}
function metro(c,o,T){var t=o.t,intro=o.tipo==='intro',vem=intro?-(1-out(p(t,0,1.25)))*W*2.6:0,ab=intro?io(p(t,1.75,2.7)):1-io(p(t,.05,.85)),tr=intro?Math.sin(t*38)*5*(1-p(t,.4,1.25)):0;
  if(ab<1){for(var i=intro?-1:0;i<=(intro?3:0);i++){var x=vem+i*W;if(x>W||x<-W*1.02)continue;c.save();c.translate(0,tr);porta(c,T,x-(i===0?ab*W*.56:0),-1);porta(c,T,x+W/2+(i===0?ab*W*.56:0),1);c.restore()}}
  if(intro){var s=1-io(p(t,2.2,2.7));placa(c,T,o,70,p(t,.75,1.3)*s,o.sub,o.titulo);if(ab<1){c.save();var e=p(t,1.05,1.45)*(1-p(t,1.65,1.95));c.globalAlpha=e;escudo(c,o.escudo,W/2,1345,250,{s:.9+.1*back(p(t,1.05,1.45))});c.restore()}tarja(c,o,T,t,2.75,4.95)}
  else{var imp=p(t,.85,1.15);c.fillStyle=T.b;c.globalAlpha=.90*p(t,.9,1.2);c.fillRect(0,0,W,H);c.globalAlpha=1;var ln=out(p(t,.95,1.6));c.fillStyle=T.g;c.fillRect(0,1048,W*ln,14);[.16,.5,.84].forEach(function(q,i){var k=back(p(t,1.1+i*.12,1.45+i*.12));if(k<=0)return;c.beginPath();c.arc(W*q,1055,28*k,0,7);c.fillStyle=T.c;c.fill();c.lineWidth=9;c.strokeStyle=i===1?T.g2:T.g;c.stroke()});
    escudo(c,o.escudo,W/2,650,430,{a:imp,s:.8+.2*back(p(t,.9,1.4))});faiscas(c,W/2,650,p(t,1.1,2),50,500,T.g2);placa(c,T,o,150,p(t,1.0,1.5),o.lang==='es'?'Próxima estación':'Próxima estação',o.lang==='es'?'Tu clase en vivo':'Sua aula ao vivo');assina(c,o,T,t-.35,1245)}}

/* 3. PASSAPORTE: a capa se abre em perspectiva e um carimbo marca o tema */
var capaC=null,capaK='';
function capa(o,T){var k=o.lang;if(capaC&&capaK===k)return capaC;var q=document.createElement('canvas');q.width=W;q.height=H;var c=q.getContext('2d'),g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,T.m);g.addColorStop(.45,T.b);g.addColorStop(1,T.d);c.fillStyle=g;c.fillRect(0,0,W,H);
  for(var i=0;i<26000;i++){var a=(i*9301+49297)%233280/233280,b=(i*4211+1283)%177777/177777;c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.09)';c.fillRect(a*W,b*H,3,2)}
  c.strokeStyle=T.g;c.lineWidth=5;rr(c,64,150,W-128,H-330,44);c.stroke();c.lineWidth=2;rr(c,82,168,W-164,H-366,34);c.stroke();
  [[112,198,0],[W-112,198,1],[W-112,H-228,2],[112,H-228,3]].forEach(function(z){c.save();c.translate(z[0],z[1]);c.rotate(z[2]*Math.PI/2);c.lineWidth=3;for(var r=20;r<=74;r+=18){c.beginPath();c.arc(0,0,r,0,Math.PI/2);c.stroke()}c.restore()});
  txt(c,'BRITLAND ACADEMY',W/2,420,'700 66px '+SER,T.g2,'center',6);escudo(c,o.escudo,W/2,850,560);txt(c,k==='es'?'PASAPORTE':'PASSPORT',W/2,1330,'700 104px '+SER,T.g2,'center',10);txt(c,k==='es'?'ESPAÑOL':'ENGLISH',W/2,1410,'600 36px '+SAN,T.g,'center',14);
  c.strokeStyle=T.g;c.lineWidth=4;rr(c,W/2-46,1490,92,62,10);c.stroke();c.beginPath();c.arc(W/2,1521,16,0,7);c.stroke();c.beginPath();c.moveTo(W/2-46,1521);c.lineTo(W/2-16,1521);c.moveTo(W/2+16,1521);c.lineTo(W/2+46,1521);c.stroke();
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,26,H);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(26,0,5,H);capaC=q;capaK=k;return q}
/* vira a pagina presa na borda esquerda: ang 0 = fechada, 1 = aberta */
function vira(c,im,k){var a=k*Math.PI*.5,ca=Math.cos(a),sa=Math.sin(a),D=2600,ps=function(u){var z=u*sa;return{x:u*ca*D/(D-z),s:D/(D-z)}};var N=180;for(var i=0;i<N;i++){var u0=i*W/N,u1=(i+1)*W/N,q0=ps(u0),q1=ps(u1);if(q1.x-q0.x<.02)continue;var h=H*q0.s;c.drawImage(im,u0,0,W/N,H,q0.x,H/2-h/2,q1.x-q0.x+1,h)}
  if(k>0){var e=ps(W);c.fillStyle='rgba(0,0,0,'+(.5*sa)+')';c.beginPath();c.moveTo(0,0);c.lineTo(e.x,H/2-H*e.s/2);c.lineTo(e.x,H/2+H*e.s/2);c.lineTo(0,H);c.fill();var g=c.createLinearGradient(e.x,0,e.x+260,0);g.addColorStop(0,'rgba(0,0,0,'+.42*(1-k)+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(e.x,0,260,H)}}
function brilho(c,k){if(k<=0||k>=1)return;c.save();c.globalCompositeOperation='source-atop';var x=-500+k*(W+1000),g=c.createLinearGradient(x-190,0,x+190,160);g.addColorStop(0,'rgba(255,240,205,0)');g.addColorStop(.5,'rgba(255,240,205,.38)');g.addColorStop(1,'rgba(255,240,205,0)');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
var carC=null,carK='';
function carimbo(o,cor,a,b,d){var k=[o.lang,cor,a,b,d].join('|');if(carK===k)return carC;var q=document.createElement('canvas');q.width=820;q.height=460;var c=q.getContext('2d');c.translate(410,230);c.fillStyle=o.lang==='es'?'rgba(250,245,238,.94)':'rgba(247,243,234,.94)';rr(c,-385,-200,770,400,40);c.fill();c.strokeStyle=c.fillStyle=cor;c.lineWidth=12;rr(c,-375,-190,750,380,34);c.stroke();c.lineWidth=4;rr(c,-352,-167,704,334,22);c.stroke();txt(c,a.toUpperCase(),0,-104,'600 27px '+SAN,cor,'center',5);var z=cabe(c,b,630,78,700);z.l.forEach(function(s,i){txt(c,s,0,(z.l.length>1?-24:22)+i*z.f*1.1,'700 '+z.f+'px '+SER,cor)});c.fillRect(-300,96,600,3);txt(c,d.toUpperCase(),0,138,'600 24px '+SAN,cor,'center',4);
  c.globalCompositeOperation='destination-out';for(var i=0;i<2200;i++){var x=((i*7919)%1601)/1601,y=((i*5407)%1427)/1427,r=((i*31)%7)/7;c.globalAlpha=.30*r;c.beginPath();c.arc((x-.5)*820,(y-.5)*460,.8+r*2,0,7);c.fill()}carC=q;carK=k;return q}
function bate(c,im,x,y,rot,t,a,b){var k=p(t,a,a+.16),s=b?io(p(t,b-.3,b)):0;if(k<=0||s>=1)return;var q=t-a-.16,am=q>0?Math.exp(-14*q)*Math.sin(q*60)*.03:0;c.save();c.globalAlpha=cl(k*1.6)*(1-s);c.translate(x,y+s*60);c.rotate(rot);var z=1+(1-k)*(1-k)*1.5+am;c.scale(z,z);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=24*k;c.drawImage(im,-410,-230);c.restore()}
function passaporte(c,o,T){var t=o.t;if(o.tipo==='intro'){var k=io(p(t,1.35,2.35)),pul=1+.02*Math.sin(Math.PI*p(t,0,.5));if(k<1){var im=capa(o,T);if(k===0){c.save();c.translate(W/2,H/2);c.scale(pul,pul);c.drawImage(im,-W/2,-H/2);c.restore();brilho(c,p(t,.25,1.25))}else vira(c,im,k)}
    bate(c,carimbo(o,T.b,o.sub,o.titulo,'Britland Academy'),W/2,1270,-.07,t,2.55,4.95)}
  else{var f=1-io(p(t,0,.85));if(f>0)vira(c,capa(o,T),f);else{c.drawImage(capa(o,T),0,0);c.fillStyle=T.d;c.globalAlpha=.55*p(t,.9,1.2);c.fillRect(0,0,W,H);c.globalAlpha=1;brilho(c,p(t,1.5,2.5))}
    bate(c,carimbo(o,T.b,o.lang==='es'?'Clases en vivo':'Aulas online ao vivo','@britlandacademy',o.lang==='es'?'Enlace en la bio':'Link na bio'),W/2,960,-.07,t,1.15)}}
window.Vinhetas={DUR:DUR,draw:function(ctx,o){var T=C[o.lang||'en'];ctx.save();ctx.clearRect(0,0,W,H);({cortina:cortina,metro:metro,passaporte:passaporte})[o.modelo](ctx,o,T);ctx.restore()}};
})();
