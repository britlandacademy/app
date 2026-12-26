import cv2,numpy as np
P='/home/claude/src/app/img/leo/';K=2.6
rd=lambda f:cv2.imread(P+f,cv2.IMREAD_UNCHANGED)
s=cv2.SIFT_create(contrastThreshold=.01)
def pre(i):
    i=i.astype(np.float32);i[...,:3]*=i[...,3:]/255;return i
def un(i):
    a=np.clip(i[...,3:],1e-3,255);o=i.copy();o[...,:3]=i[...,:3]*255/a;return np.clip(o,0,255).astype(np.uint8)
def bg(im):a=im[...,3:]/255.;return (im[...,:3]*a+230*(1-a)).astype(np.uint8)
def fit(src,dst):
    k1,d1=s.detectAndCompute(cv2.cvtColor(bg(src),6),None);k2,d2=s.detectAndCompute(cv2.cvtColor(bg(dst),6),None)
    m=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.8*b.distance]
    return cv2.estimateAffinePartial2D(np.float32([k1[q.queryIdx].pt for q in m]),np.float32([k2[q.trainIdx].pt for q in m]),ransacReprojThreshold=2.5)[0]
pad=20
def up(im):
    im=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0));return cv2.resize(pre(im),None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
def over(b,f):a=np.clip(f[...,3:]/255,0,1);return f+b*(1-a)
def warp(src,M,shape):
    A=np.vstack([M,[0,0,1]]);T=np.array([[K,0,pad*K],[0,K,pad*K],[0,0,1]])@A
    return cv2.warpAffine(pre(src),T[:2],(shape[1],shape[0]),flags=cv2.INTER_CUBIC)
fr=rd('c-front.webp');M=fit(rd('open.webp'),fr);Fr=up(fr)
for n,h in dict(open='open.webp',shut='head.webp',blink='blink.webp').items():
    cv2.imwrite(f'sp/front-{n}.png',un(over(Fr,warp(rd(h),M,Fr.shape))))
w=rd('c-wave2.webp');M=fit(rd('open.webp'),w);U=up(w);cv2.imwrite('sp/point-open.png',un(U))
hd=warp(rd('head.webp'),M,U.shape)
yy,xx=np.mgrid[0:193,0:199].astype(np.float32);m=((xx-99)/34)**2+((yy-133)/25)**2;m=np.clip((1.25-m)/.5,0,1)
T=np.array([[K,0,pad*K],[0,K,pad*K],[0,0,1]])@np.vstack([M,[0,0,1]]);mk=cv2.warpAffine(m,T[:2],(U.shape[1],U.shape[0]))[...,None]
cv2.imwrite('sp/point-shut.png',un(U*(1-mk)+hd*mk))
for n in ['c-think','c-joy']:cv2.imwrite(f'sp/{n}.png',un(up(rd(n+'.webp'))))
