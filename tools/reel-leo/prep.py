import numpy as np,json,glob,cv2,os
e={}
for f in glob.glob('w/*.npy'):
    a=np.load(f);n=1600;k=len(a)//n;r=np.sqrt((a[:k*n].reshape(-1,n)**2).mean(1));e[os.path.basename(f)[:-4]]=[round(float(v),3) for v in r/.16]
open('env.js','w').write('const ENV='+json.dumps(e))
r=np.random.default_rng(4);g=np.zeros((960,540),np.float32)
for s,w in [(1,5),(3,6),(40,10)]:
    q=cv2.GaussianBlur(r.normal(size=(960,540)).astype(np.float32),(0,0),s);g+=q/q.std()*w
cv2.imwrite('paper.jpg',cv2.resize(np.clip(232+g,0,255).astype(np.uint8),(1080,1920),interpolation=cv2.INTER_CUBIC),[1,92])
