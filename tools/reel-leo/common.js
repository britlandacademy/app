const c=document.getElementById('c'),x=c.getContext('2d');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),E=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},O=t=>1-Math.pow(1-cl(t),3),B=t=>{t=cl(t);const s=1.9;return 1+(s+1)*Math.pow(t-1,3)+s*Math.pow(t-1,2)};
const R=s=>{let a=s*7919+13;return()=>{a=(a*16807)%2147483647;return a/2147483647}};
const I={};const load=async(k,u)=>{const r=await fetch(u);I[k]=await createImageBitmap(await r.blob())};
const F=(w,s,f='Montserrat')=>x.font=(f==='Lora'?'700 ':w+' ')+s+'px '+f;
const env=(k,t)=>{const e=ENV[k];return e?(e[Math.floor(t*30)]||0):0};
function timed(segs){const o=[];for(const [a,b,t] of segs){const w=t.split(' '),L=w.map(q=>q.length+2),S=L.reduce((p,q)=>p+q,0);let p=a;w.forEach((q,i)=>{const d=(b-a)*L[i]/S;o.push([p,p+d,q]);p+=d})}return o}
