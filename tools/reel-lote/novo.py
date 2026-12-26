# refaz os Reels do lote com letra grande e legenda falada; o som do video original e mantido: python3 novo.py telas|video 26 27 ...
import sys,json,os,subprocess,base64,io,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
sr=48000;P=json.load(open('z0/posts.json'));F='/home/claude/lousa/node_modules/@fontsource/';FL=json.load(open('falas.json'))
TEMA={'en-escuro':['#0C284B','#F7F3EA','#D9B878','#C9D5E4','en'],'es-claro':['#FAF5EE','#480B1C','#7E5A1C','#6A3542','es']}
b64=lambda f,t:f'data:{t};base64,'+base64.b64encode(open(f,'rb').read()).decode()
def font(n,w,s,f,u=''):return f"@font-face{{font-family:{n};font-weight:{w};font-style:{s};src:url({b64(F+f,'font/woff2')});{u}}}"
FONTS=''.join(font('Lora',700,'normal',f'lora/files/lora-{q}-700-normal.woff2',u) for q,u in (('latin',''),('latin-ext','unicode-range:U+0100-02FF')))+font('Montserrat',600,'normal','montserrat/files/montserrat-latin-600-normal.woff2')
db=lambda x:10**(x/20)
def fala(k):
  r=subprocess.run(['ffmpeg','-v','error','-i',f'aud/l{k}.mp3','-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True,check=True).stdout
  x=np.frombuffer(r,'<f4').astype(float);h=480;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));q=np.where(e>max(.004,e.max()*.03))[0]
  return len(x[max(0,(q[0]-4)*h):(q[-1]+9)*h])/sr
def tempos(id):
  p=P[id];n=len(p['cards']);ult=str(n+1);ks=['0']+[f'{i}{s}' for i in range(1,n+1) for s in ('abc' if id!='26' else [''])]+[ult]
  if id=='29':ks.remove('2c');ks.remove('3c')
  if id=='31':ks.remove('2c')
  t=.35;cue=[(0,'c')];fs=[]
  for k in ks:
    d=fala(f'{id}-{k}')
    if k==ult:cue.append((t-.3,'e'));g=1.6
    elif k=='0':g=.7
    else:
      s=k[1:];st={'a':0,'b':1,'c':2,'':1}[s];prox=ks[ks.index(k)+1];g=.95 if prox[0]!=k[0] else .4
      if s=='':cue.append((t-.55,f'k{k[0]}0'))
      cue.append((t-.18,f'k{k[0]}{st}'))
    fs.append((t,t+d,FL[f'l{id}-{k}']));t+=d+g
  return cue,fs,t
def telas(b,id):
  p=P[id];BG,INK,GOLD,SOFT,LG=TEMA[p['tema']];os.makedirs('t/'+id,exist_ok=True);logo=b64(f'z0/logo-{LG}-branco.svg','image/svg+xml')
  css=f'''{FONTS}*{{box-sizing:border-box;margin:0;padding:0}}body{{width:1080px;height:1920px;background:{BG};color:{INK};font:600 60px/1.2 Montserrat,"DejaVu Sans";position:relative;overflow:hidden}}
.logo{{position:absolute;right:60px;top:170px;height:120px;width:340px;background:{INK};-webkit-mask:url("{logo}") no-repeat right center/contain}}.lb{{position:absolute;left:60px;top:188px;width:560px;font-size:44px;line-height:1.15;color:{GOLD}}}.rule{{position:absolute;left:60px;right:60px;top:318px;height:2px;background:{INK};opacity:.3}}
.a{{position:absolute;left:60px;right:60px}}.s{{font-family:Lora;font-weight:700;line-height:1.1;overflow-wrap:break-word}}.tag{{font-size:46px;color:{GOLD};margin-bottom:8px}}.ipa{{color:{SOFT};font-size:54px;font-family:Montserrat,"DejaVu Sans"}}img{{object-fit:contain;display:block}}'''
  im=lambda k,w,h,pos='center':f'<img style="width:{w}px;height:{h}px;object-position:{pos}" src="{b64(f"art/{k}.png","image/png")}">'
  page=lambda x:f'<html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="logo"></div><div class="lb">{p["label"].replace(" · ","<br>")}</div><div class="rule"></div>{x}</body></html>'
  n=len(p['imgs']);cw=(960-(n-1)*30)//n
  strip=lambda y,h:f'<div class="a" style="top:{y}px;display:flex;justify-content:space-between;align-items:center">{"".join(im(k,cw,h) for k in p["imgs"])}</div>'
  T=lambda y,h,z,x:f'<div class="a s" data-fit="{h}" style="top:{y}px;font-size:{z}px">{x}</div>'
  S={'c':page(T(350,500,150,p['titulo'])+strip(880,340))}
  for i,c in enumerate(p['cards'],1):
    for s in (0,1,2):
      if s==2 and not c.get('ex'):continue
      low='' if s==0 else (f'<div class="tag">{c["tag"]}</div><div data-fit="190" style="font-size:78px;line-height:1.12">{c["mean"]}</div>' if s==1 else f'<div class="tag">Exemplo</div><div data-fit="190" style="font-size:78px;line-height:1.12">{c["tr"]}</div>')
      S[f'k{i}{s}']=page(f'<div class="a" style="top:345px">{im(c["img"],620,310,"left center")}</div>'+T(675,230,165,c['h'])+f'<div class="a" style="top:920px"><div class="ipa" data-fit="70">{c.get("ipa") or ""}</div></div><div class="a" style="top:{1010 if c.get("ipa") else 960}px">{low}</div>')
  m=len(p['rows']);rh=(1235-600)//m
  S['e']=page(T(345,235,118,p['fim'])+f'<div class="a" style="top:600px">'+''.join(f'<div style="display:flex;align-items:center;gap:36px;height:{rh}px;border-top:2px solid {INK}44">{im(r[0],rh-16,rh-16)}<div style="flex:1"><div class="s" style="font-size:{64 if m<4 else 60}px">{r[1]}</div><div style="font-size:48px;color:{SOFT}">{r[2]}</div></div></div>' for r in p['rows'])+'</div>')
  S['story-1']=page(T(350,560,150,p['titulo'])+strip(930,380)+f'<div class="a" style="top:1360px;font-size:60px">{p["sub"]}</div>')
  S['story-2']=page(T(350,480,130,p['quiz'])+f'<div class="a" style="top:850px">{im(p["quizimg"],960,430)}</div><div class="a" style="top:1310px;font-size:60px">Responda no adesivo:</div>')
  pg=b.new_page(viewport={'width':1080,'height':1920})
  for k,h in S.items():
    pg.set_content(h);pg.evaluate('document.fonts.ready')
    r=pg.evaluate('''async()=>{await Promise.all([...document.images].map(i=>i.decode()));let mn=99;for(const e of document.querySelectorAll('[data-fit]')){let s=parseFloat(getComputedStyle(e).fontSize);const mh=+e.dataset.fit;while((e.scrollWidth>e.clientWidth||e.getBoundingClientRect().height>mh)&&s>40){s-=2;e.style.fontSize=s+'px'}mn=Math.min(mn,s)}let b=0;document.querySelectorAll('.a').forEach(e=>b=Math.max(b,e.getBoundingClientRect().bottom));return [mn,b|0]}''')
    if r[0]<54 or (r[1]>1262 and k[0]!='s'):print('VER',id,k,r)
    pg.screenshot(path=f't/{id}/{k}.png')
  # legenda: uma imagem por palavra
  bar,tx=(INK,BG);HI='#E9C27A' if BG=='#0C284B' else '#E9C27A'
  _,fs,_=tempos(id);out=[];ALL=[]
  pg.set_content(f'<html><head><meta charset="utf-8"><style>{FONTS}body{{margin:0;background:transparent}}#l{{width:1080px;height:260px;display:flex;align-items:center;justify-content:center}}#l div{{background:{bar};color:{tx};font:600 70px/1.28 Montserrat;padding:14px 26px 18px;border-radius:26px;text-align:center;max-width:1000px;text-wrap:balance}}#l b{{font-weight:600;padding:0 9px;border-radius:12px;display:inline-block}}#l b.o{{background:{HI};color:#1a1305}}</style></head><body><div id="l"></div></body></html>');pg.evaluate("document.fonts.load('600 70px Montserrat')")
  import re
  for a,z,txt in fs:
    w=txt.split();L=[len(q)+2+(5 if re.search(r'[.?!]$',q) and i<len(w)-1 else 2 if q.endswith(',') else 0) for i,q in enumerate(w)];tot=sum(L);t=a;ch=[];cur=[];lim=[]
    ses=[[]]
    for q in w:
      ses[-1].append(q)
      if re.search(r'[.?!:]$',q) and len(ses[-1])>2:ses.append([])
    for fr in ses:
      n=len(' '.join(fr));lim+=[(n/max(1,-(-n//40)))+4]*len(fr)
    for q,l,mx in zip(w,L,lim):
      if cur and (sum(len(x[0])+1 for x in cur)+len(q)>min(44,mx)):ch.append(cur);cur=[]
      d=(z-a)*l/tot;cur.append((q,t,t+d));t+=d
      if re.search(r'[.?!:]$',q) and len(cur)>2:ch.append(cur);cur=[]
    if cur:ch.append(cur)
    ALL+=ch
    for g in ch:
      for i,(q,u,v) in enumerate(g):
        pg.evaluate('([w,i])=>{const l=document.getElementById("l");l.innerHTML="<div></div>";w.forEach((q,j)=>{const b=document.createElement("b");b.textContent=q;if(j===i)b.className="o";l.firstChild.append(b," ")})}',[[x[0] for x in g],i])
        H=pg.evaluate('document.querySelector("#l div").getBoundingClientRect().height');
        if H>240:print('LEGENDA ALTA',id,H,[x[0] for x in g])
        f=f't/{id}/s{len(out):03}.png';pg.locator('#l').screenshot(path=f,omit_background=True);out.append((u,v+(.25 if i==len(g)-1 else 0),f))
  print(id,' | '.join(' '.join(x[0] for x in g) for g in ALL))
  json.dump(out,open(f't/{id}/leg.json','w'));pg.close()
def video(id):
  cue,_,T=tempos(id);leg=json.load(open(f't/{id}/leg.json'));o=f'2026-12-{id}-reel-v2.mp4'
  im={q:np.asarray(Image.open(f't/{id}/{q}.png').convert('RGB')) for _,q in cue};lg=[]
  for f in leg:
    a=np.asarray(Image.open(f[2]).convert('RGBA'),np.float32);lg.append((a[...,:3]*a[...,3:]/255,1-a[...,3:]/255))
  import cv2
  ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',f'{id}.mp4','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',o],stdin=subprocess.PIPE)
  for q in range(int(T*30)):
    u=q/30;i=max(j for j,(s,_) in enumerate(cue) if s<=u);x=(u-cue[i][0])/.3;A=im[cue[i][1]].copy()
    if i and x<1:A=cv2.addWeighted(im[cue[i-1][1]],1-x,A,x,0)
    for j,(a,z,_) in enumerate(leg):
      if a<=u<z:
        c,m=lg[j];A[1290:1550]=(c+A[1290:1550]*m).astype(np.uint8);break
    ff.stdin.write(A.tobytes())
  ff.stdin.close();ff.wait();print(id,'novo',round(T,2),'original',subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{id}.mp4'],capture_output=True,text=True).stdout.strip(),os.path.getsize(o)//1024,'KB',flush=True)
if sys.argv[1]=='telas':
  with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for id in sys.argv[2:]:telas(b,id)
else:
  for id in sys.argv[2:]:video(id)
