// Leo articulado: malha WebGL deformada por "ossos" (cabeca, rosto, juba, bracos, rabo, tronco)
const RIG={front:{n:[315,520],h:[315,300],L:[[188,560],[112,725]],R:[[448,560],[505,725]],ar:[50,74],T:[[455,770],[570,770],[585,600]],s:[385,640]},
point:{n:[470,560],h:[495,320],L:[[318,590],[125,420]],ar:[84,125],T:[[650,785],[770,770],[800,670]],s:[530,680]},
'c-think':{n:[310,560],h:[320,320],T:[[520,790],[640,770],[665,670]],s:[400,680]},
'c-joy':{n:[480,560],h:[485,310],L:[[330,600],[180,440]],R:[[640,600],[790,440]],ar:[84,125],T:[[665,770],[780,740],[800,650]],s:[575,680]}};
const ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const seg=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],L=d[0]*d[0]+d[1]*d[1],u=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/L,c=cl(u);return[Math.hypot(p[0]-a[0]-d[0]*c,p[1]-a[1]-d[1]*c),u]};
const rot=(p,c,a)=>{const s=Math.sin(a),k=Math.cos(a),X=p[0]-c[0],Y=p[1]-c[1];return[c[0]+X*k-Y*s,c[1]+X*s+Y*k]};
// m: tilt, nod, turn, hair, L, R, tail, tail2, lean, breath, scarf
const LAY={front:['T','B'],point:['T','B','L'],'c-think':['T','B'],'c-joy':['T','B']};
function deform(sp,X,Y,m,ly){const key=sp.replace(/^(front|point)-.*/,'$1'),g=RIG[key],o=[X,Y];let p=[X,Y],aw=0;
 if(ly==='T'){const [d1,u1]=seg(o,g.T[0],g.T[1]),[d2,u2]=seg(o,g.T[1],g.T[2]);const two=d2<d1;p=rot(p,g.T[1],(m.tail2||0)*(two?.35+.65*cl(u2):.35*ss(.4,1,u1)));p=rot(p,g.T[0],(m.tail||0)*(two?1:ss(.25,1,u1)))}
 else if(ly==='L'||ly==='R'){const [d,u]=seg(o,...g[ly]);p=rot(p,g[ly][0],(m[ly]||0)*ss(.38,.8,u))}
 else{for(const k of['L','R'])if(g[k]){const [d,u]=seg(o,...g[k]),e=1-ss(g.ar[0],g.ar[1],d);if(key!=='point'){p=rot(p,g[k][0],(m[k]||0)*e*ss(-.02,.5,u));aw=Math.max(aw,e)}else aw=Math.max(aw,e*(1-ss(.4,.6,u)))}
 const sd=Math.hypot((X-g.s[0])/60,(Y-g.s[1])/90);p[0]+=(m.scarf||0)*(1-ss(.4,1.1,sd))*ss(560,680,Y);
 const hw=(1-ss(g.n[1]-60,g.n[1]+40,Y))*(1-aw);
 if(hw>0){const fx=(X-g.h[0])/200,fy=(Y-g.h[1]-20)/190,fw=1-ss(.1,1,Math.hypot(fx,fy));
  p[0]+=hw*(m.turn||0)*(6+15*fw);p[1]+=hw*(m.nod||0)*(5+12*fw);p[0]+=hw*(m.hair||0)*ss(330,40,Y);const mane=ss(.95,1.35,Math.hypot((X-g.h[0])/235,(Y-g.h[1])/235));p[1]+=hw*mane*(m.mane||0);p=rot(p,g.n,(m.tilt||0)*hw)}}
 p[1]-=(m.breath||0)*(1-ss(560,900,Y));p[0]+=(m.lean||0)*ss(940,300,Y);return p}
const GW=1500,GH=1400,gc=document.createElement('canvas');gc.width=GW;gc.height=GH;const gl=gc.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});const TX={};let pr,vb,ub,ib;const NX=30,NY=36;
function glInit(){const sh=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(q);return q};pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));gl.linkProgram(pr);gl.useProgram(pr);vb=gl.createBuffer();ub=gl.createBuffer();ib=gl.createBuffer();const id=[],u=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){u.push(i/NX,j/NY);if(i<NX&&j<NY){const a=j*(NX+1)+i;id.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(id),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(u),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'u');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.viewport(0,0,GW,GH)}
function drawLeo(sp,cx,foot,S,m,sx=1,sy=1,up=0){let mp;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const key=sp.replace(/^(front|point)-.*/,'$1');for(const ly of LAY[key])mp=part(sp,ly,S,m,sx,sy,up);x.drawImage(gc,cx-GW/2,foot-1200);return(X,Y,ly='B')=>{const q=mp(X,Y,ly);return[cx+q[0],foot+q[1]]}}
function part(sp0,ly,S,m,sx,sy,up){const sp=sp0+'.'+ly,im=I[sp],W=im.width,H=im.height;if(!TX[sp]){const c2=document.createElement('canvas');c2.width=W;c2.height=H;c2.getContext('2d').drawImage(im,0,0);TX[sp]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TX[sp]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c2);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE)}
 const mp=(X,Y,l=ly)=>{const q=deform(sp0,X,Y,m,l);return[(q[0]-W/2)*S*sx,(q[1]-H)*S*sy-up]};const v=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const q=mp(W*i/NX,H*j/NY);v.push(q[0]/(GW/2),-(q[1]+1200)/(GH/2)+1)}
 gl.bindTexture(gl.TEXTURE_2D,TX[sp]);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0);
 return mp}
