import subprocess,numpy as np,sys,glob,os
# corta silencio das pontas, iguala o volume e mostra os trechos de fala
sr=48000
for f in sorted(glob.glob('m/*.mp3')):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    h=480;r=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1));on=np.where(r>r.max()*.035)[0]
    a=a[max(0,on[0]*h-1900):min(len(a),on[-1]*h+6000)];v=np.abs(a);a=a*(.16/np.sqrt((a[v>.01]**2).mean()));a=np.clip(a,-1,1)*1.0
    a[:480]*=np.linspace(0,1,480);a[-2400:]*=np.linspace(1,0,2400);np.save('w/'+os.path.basename(f)[:-4]+'.npy',a.astype(np.float32))
    r=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1));q=r>r.max()*.04;s=[];st=None;l=0
    for i,z in enumerate(q):
        if z:
            if st is None:st=i
            elif i-l>14:s.append((st,l));st=i
            l=i
    s.append((st,l));print(f,round(len(a)/sr,2),[(round(x*.01,2),round(y*.01,2)) for x,y in s])
