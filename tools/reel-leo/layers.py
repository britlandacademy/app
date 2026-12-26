import cv2,numpy as np
G={'front':dict(T=[(455,770),(570,770),(585,600)]),'point':dict(L=[(318,590),(125,420)],T=[(650,785),(770,770),(800,670)]),
'c-think':dict(T=[(520,790),(640,770),(665,670)]),'c-joy':dict(T=[(665,770),(780,740),(800,650)])}
for s in ['front-open','front-shut','front-blink','point-open','point-shut','c-think','c-joy']:
    im=cv2.imread(f'sp/{s}.png',-1);al=im[...,3];key=s if s.startswith('c-') else s.split('-')[0];body=np.ones(al.shape,bool)
    for k,p in G[key].items():
        a,b=np.array(p[0],float),np.array(p[1],float);d=b-a;c=a+d*(.4 if k!='T' else .25);n=np.array([-d[1],d[0]])/np.hypot(*d);m=(al>40).astype(np.uint8);h=95 if k!='T' else 45
        cv2.line(m,tuple(int(v) for v in c-n*h),tuple(int(v) for v in c+n*h),0,3)
        if k=='L':cv2.polylines(m,[np.array([(160,350),(170,362),(187,370),(197,388),(205,430),(224,458),(257,485),(272,500),(300,520)])],False,0,2)
        num,lb=cv2.connectedComponents(m,connectivity=4);q=p[-1];i=lb[q[1],q[0]];comp=(lb==i).astype(np.uint8);big=cv2.dilate(comp,np.ones((11,11)))>0;core=cv2.dilate(comp,np.ones((7,7)))>0
        print(s,k,i,comp.sum())
        yy,xx=np.mgrid[:al.shape[0],:al.shape[1]];u=((xx-c[0])*d[0]+(yy-c[1])*d[1])/np.hypot(*d)
        o=im.copy();o[~big]=0;cv2.imwrite(f'sl/{s}.{k}.png',o);body&=~(core&(u>5))
    o=im.copy();o[~body]=0;cv2.imwrite(f'sl/{s}.B.png',o)
