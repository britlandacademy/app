/* Britland: the train of the real maps in live 3D (small WebGL, no library). It is drawn in the same view as the pictures of the map: straight from above, with heights going up the screen.
   BLTrain3D.make(svg, {city:'L'|'N'|'I', color:'#rrggbb'}) -> {pose([[x,y,angle],...]), show(on), free()} or null (then the flat train is used). */
(function(W){
var D=document,K=.78,BOX=190,NOSE=.5;
var LV={L:{round:1},N:{round:0,ribs:1},I:{round:.55}};
var VS='attribute vec3 p,n;uniform vec3 q;uniform float a,k,sh;uniform vec2 s;varying vec3 P,N;varying float Z;void main(){float c=cos(a),d=sin(a);vec3 pp=p+(sh<-.5?n*1.15:vec3(0.));vec3 w=vec3(pp.x*c-pp.y*d,pp.x*d+pp.y*c,pp.z)+q;P=p;N=vec3(n.x*c-n.y*d,n.x*d+n.y*c,n.z);'+
 'if(sh>.5){w.xy+=vec2(.50,-.34)*w.z;w.z=.02;}vec2 o=vec2(w.x,-w.y+w.z*k)*2./s;Z=w.z;gl_Position=vec4(o.x,o.y,sh>.5?.5:.5-w.z*.02-w.y*.002,1.);}';
var FS='precision highp float;varying vec3 P,N;varying float Z;uniform vec3 body,nose,roof,line,trim;uniform float sh,sa,night,front,back,ribs,part;'+
 'float bx(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;return 1.-smoothstep(-.12,.12,length(max(d,0.))+min(max(d.x,d.y),0.)-r);}'+
 'void main(){if(sh>.5){gl_FragColor=vec4(.05,.09,.22,1.)*sa;return;}if(sh<-.5){gl_FragColor=vec4(1.,1.,1.,1.)*sa;return;}vec3 n=normalize(N),c=body;float g=0.,e=0.,ax=abs(P.x);vec3 em=vec3(0.);'+
 'if(part>.5){c=vec3(.13,.16,.24);}else{'+
 'float end=front>.5?1.:back>.5?-1.:0.,y=P.y*(end==0.?1.:end);'+
 'c=mix(c,trim,smoothstep(3.3,3.4,P.z)*(1.-smoothstep(4.5,4.6,P.z)));c=mix(vec3(.17,.20,.29),c,smoothstep(2.1,2.2,P.z));'+
 'c=mix(c,roof,smoothstep(12.0,12.4,P.z));if(ribs>.5&&P.z>12.6)c*=.90+.10*sin(P.x*5.5);if(ribs>.5&&P.z<6.)c*=.93+.07*sin(P.z*9.);'+
 'c=mix(c,trim,step(12.4,P.z)*(1.-smoothstep(.45,.6,abs(ax-4.3))));'+
 'if(end!=0.){float nz=smoothstep(12.6,12.75,y);c=mix(c,nose,nz*smoothstep(2.1,2.2,P.z));}'+
 'if(P.z<12.2&&ax>5.){vec2 q=vec2(mod(P.y+20.,8.2)-4.1,P.z);float lim=end!=0.?step(y,11.6):1.;float wd=bx(q,vec2(0.,8.6),vec2(2.9,1.75),.7)*lim*step(-17.,P.y)*step(P.y,17.);float dr=0.;for(int i=0;i<2;i++){float d0=i==0?-8.2:8.2;dr=max(dr,bx(vec2(P.y-d0,P.z),vec2(0.,6.6),vec2(2.3,4.4),.5));}'+
 'c=mix(c,line*.72,dr);c=mix(c,vec3(.10),dr*(1.-smoothstep(.08,.2,abs(abs(P.y)-8.2))));wd=max(wd*(1.-dr),dr*bx(vec2(abs(abs(P.y)-8.2),P.z),vec2(1.15,8.6),vec2(.75,1.7),.4));'+
 'c=mix(c,vec3(.09,.16,.32),wd);g=wd;em+=vec3(1.,.83,.42)*wd*night;}'+
 'if(end!=0.&&y>13.5){float ws=bx(vec2(P.x,P.z),vec2(0.,8.9),vec2(5.6,2.5),1.2)*step(.35,abs(n.y)+.0)*smoothstep(14.6,14.8,y);c=mix(c,vec3(.07,.12,.26),ws);g=max(g,ws);'+
 'float hl=1.-smoothstep(.95,1.15,length(vec2(ax-5.2,P.z-4.4)));if(y>15.)c=mix(c,end>0.?vec3(1.,.97,.82):vec3(.92,.12,.14),hl);em+=(end>0.?vec3(1.,.95,.7):vec3(.9,.1,.1))*hl*step(15.,y)*.55;}'+
 'float ac=max(bx(vec2(P.x,P.y),vec2(0.,-7.5),vec2(2.3,3.1),.6),bx(vec2(P.x,P.y),vec2(0.,5.),vec2(2.3,3.1),.6))*step(12.4,P.z);float acs=max(bx(vec2(P.x,P.y),vec2(.5,-7.9),vec2(2.6,3.3),.6),bx(vec2(P.x,P.y),vec2(.5,4.6),vec2(2.6,3.3),.6))*step(12.4,P.z);c=mix(c*(1.-.28*acs),vec3(.93,.95,.98)*(.9+.1*sin(P.y*7.)),ac);}'+
 'vec3 L=normalize(vec3(-.55,.42,.95)),V=normalize(vec3(0.,.62,.80)),H=normalize(L+V);float d=max(dot(n,L),0.),sk=.5+.5*n.z;float sp=pow(max(dot(n,H),0.),g>.5?70.:26.)*(g>.5?.9:.32);'+
 'vec3 lt=mix(vec3(1.,.95,.84)*d*.78+vec3(.80,.88,1.)*sk*.42,vec3(.86,.90,1.)*d*.62+vec3(.66,.72,1.)*sk*.46,night);c=c*lt+sp*mix(1.,.55,night)+em;c*=.86+.14*smoothstep(0.,6.,P.z);gl_FragColor=vec4(c,1.);}';
/* a carriage: a rounded section swept along its length, narrowing at a nose */
function car(front,back,round){var A=26,S=[],i,j,hw=7.6,h1=14,P=[],N=[],I=[];
  var ys=[],HL=19;for(i=0;i<=8;i++)ys.push(-HL+i*(back?.9:.28));for(i=1;i<8;i++)ys.push(-HL+8*(back?.9:.28)+(2*HL-8*(back?.9:.28)-8*(front?.9:.28))*i/8);for(i=8;i>=0;i--)ys.push(HL-i*(front?.9:.28));
  var sec=function(t){/* t 0..1 around the section, from the left foot over the roof to the right foot */var a=Math.PI*(1-t)*1.0,c=Math.cos(a),s=Math.sin(a),n=2/(3.2+(1-round)*4);return[Math.sign(c)*Math.pow(Math.abs(c),n)*hw,1.2+Math.pow(Math.max(s,0),2/(3+(1-round)*5))*(h1-1.2)];};
  var sc=function(y){var a=1,b=1,d;d=HL-y;var r=front?6.2:1.5,m=front?.42:.09;if(d<r){d=1-d/r;a=1-m*(1-Math.sqrt(Math.max(0,1-d*d)));if(front)b=1-.40*(1-Math.sqrt(Math.max(0,1-d*d)));}d=y+HL;r=back?6.2:1.5;m=back?.42:.09;if(d<r){d=1-d/r;a=1-m*(1-Math.sqrt(Math.max(0,1-d*d)));if(back)b=1-.40*(1-Math.sqrt(Math.max(0,1-d*d)));}return[a,b];};
  var at=function(t,y){var q=sec(t),k=sc(y);return[q[0]*k[0],y,1.2+(q[1]-1.2)*k[1]];};
  var tri=function(a,b,c,na,nb,nc){[a,b,c].forEach(function(v){P.push(v[0],v[1],v[2]);});[na,nb,nc].forEach(function(v){N.push(v[0],v[1],v[2]);});};
  var nor=function(t,y){var e=.004,a=at(Math.max(0,t-e),y),b=at(Math.min(1,t+e),y),c=at(t,Math.max(-HL,y-.05)),d=at(t,Math.min(HL,y+.05)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2])||1;n=n.map(function(q){return q/l;});if(n[0]*sec(t)[0]+n[2]*(at(t,y)[2]-6)<0)n=n.map(function(q){return-q;});return n;};
  for(j=0;j<ys.length-1;j++)for(i=0;i<A;i++){var t0=i/A,t1=(i+1)/A,a=at(t0,ys[j]),b=at(t1,ys[j]),c=at(t1,ys[j+1]),d=at(t0,ys[j+1]),na=nor(t0,ys[j]),nb=nor(t1,ys[j]),nc=nor(t1,ys[j+1]),nd=nor(t0,ys[j+1]);tri(a,b,c,na,nb,nc);tri(a,c,d,na,nc,nd);}
  [[-HL,-1],[HL,1]].forEach(function(q){var c=[0,q[0],5],n=[0,q[1],.05];for(i=0;i<A;i++)tri(c,at(i/A,q[0]),at((i+1)/A,q[0]),n,n,n);tri(c,at(0,q[0]),at(1,q[0]),n,n,n);});
  return{p:P,n:N};}
function link(){var P=[],N=[],x=4.6,z0=2,z1=11,y=22.4,f=function(a,b,c,d,n){[a,b,c,a,c,d].forEach(function(v){P.push(v[0],v[1],v[2]);N.push(n[0],n[1],n[2]);});};
  f([-x,-y,z1],[x,-y,z1],[x,y,z1],[-x,y,z1],[0,0,1]);f([-x,-y,z0],[-x,-y,z1],[-x,y,z1],[-x,y,z0],[-1,0,0]);f([x,-y,z0],[x,-y,z1],[x,y,z1],[x,y,z0],[1,0,0]);return{p:P,n:N};}
var hex=function(c){return[1,3,5].map(function(i){return parseInt(c.substr(i,2),16)/255;});};
W.BLTrain3D={make:function(svg,o){
  var cv=D.createElement('canvas'),gl;try{gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:!!o.keep});}catch(e){}if(!gl)return null;
  var lv=LV[o.city]||LV.L,mk=function(t,s){var h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));return h;},pr=gl.createProgram();
  try{gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');}catch(e){if(W.console)console.warn('train3d',e);return null;}
  gl.useProgram(pr);var U={};['q','a','k','sh','s','body','nose','roof','line','trim','sa','night','front','back','ribs','part'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});var aP=gl.getAttribLocation(pr,'p'),aN=gl.getAttribLocation(pr,'n');gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aN);
  var buf=function(m){var a=gl.createBuffer(),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,a);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.p),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.n),gl.STATIC_DRAW);return{a:a,b:b,n:m.p.length/3};};
  var ME=[buf(car(1,0,lv.round)),buf(car(0,0,lv.round)),buf(car(0,1,lv.round))],LK=buf(link()),on=false;
  cv.style.cssText='position:absolute;left:0;top:0;pointer-events:none;display:none;will-change:transform';cv.setAttribute('aria-hidden','true');var host=svg.parentNode;if(W.getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(cv);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var draw=function(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.a);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,m.n);};
  return{el:cv,pose:function(C,col){if(!on||!svg.isConnected)return;var w=svg.clientWidth||svg.getBoundingClientRect().width;if(!w)return;var sc=w/340,px=Math.round(BOX*sc),dp=Math.min(W.devicePixelRatio||1,3),rs=Math.round(px*dp);if(cv.width!==rs){cv.width=cv.height=rs;cv.style.width=cv.style.height=px+'px';}
      var cx=0,cy=0,i;C.forEach(function(c){cx+=c[0]/C.length;cy+=c[1]/C.length;});var L=Math.round((cx-BOX/2)*sc*dp)/dp,T=Math.round((cy-BOX/2)*sc*dp)/dp;cx=L/sc+BOX/2;cy=T/sc+BOX/2;cv.style.transform='translate('+(L+svg.offsetLeft||L)+'px,'+T+'px)';
      gl.viewport(0,0,rs,rs);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      var nt=D.documentElement.getAttribute('data-theme')==='light'?0:1;gl.uniform2f(U.s,BOX,BOX);gl.uniform1f(U.k,K);/* the whole train in the colour of the line; black lines get a dark grey so the shape can be seen */
      var B=hex(col||o.color),lu=.3*B[0]+.59*B[1]+.11*B[2],mx=function(a,t,v){return a.map(function(q){return q+(v-q)*t;});};if(lu<.16)B=mx(B,.2,1);gl.uniform3fv(U.body,B);gl.uniform3fv(U.nose,mx(B,.06,0));gl.uniform3fv(U.roof,mx(B,.12,1));gl.uniform3fv(U.line,B);gl.uniform3fv(U.trim,lu>.62?mx(B,.72,0):[1,1,1]);gl.uniform1f(U.night,nt);gl.uniform1f(U.ribs,lv.ribs?1:0);
      var car1=function(c,i,sh){gl.uniform3f(U.q,c[0]-cx,c[1]-cy,sh>0?0:2);gl.uniform1f(U.a,c[2]);gl.uniform1f(U.front,i===0?1:0);gl.uniform1f(U.back,i===2?1:0);gl.uniform1f(U.sh,sh);gl.uniform1f(U.part,0);draw(ME[i]);if(i===1){gl.uniform1f(U.part,1);draw(LK);}};
      gl.uniform1f(U.sa,nt?.42:.26);gl.depthFunc(gl.LESS);C.forEach(function(c,i){car1(c,i,1);});gl.clear(gl.DEPTH_BUFFER_BIT);/* a thin light edge, so the train stands out from a line of the same colour */gl.uniform1f(U.sa,nt?.85:1);C.forEach(function(c,i){car1(c,i,-1);});gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LEQUAL);C.forEach(function(c,i){car1(c,i,0);});},
    show:function(v){on=!!v;cv.style.display=on?'block':'none';},free:function(){cv.remove();var x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}};}};
})(window);
