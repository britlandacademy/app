import subprocess,numpy as np,sys,json
from scipy.io import wavfile
sr=48000;T,EX,D,mus,vid,out=json.loads(sys.argv[1]),json.loads(sys.argv[2]),float(sys.argv[3]),sys.argv[4],sys.argv[5],sys.argv[6]
def tone(f,d,dec,a=.3):t=np.arange(int(d*sr))/sr;return a*np.sin(6.283*f*t)*np.exp(-t*dec)*np.minimum(1,t/.003)
def pop():t=np.arange(int(.09*sr))/sr;return .3*np.sin(6.283*(300*t+2200*t*t))*np.exp(-t*30)
ding=tone(1047,.9,5)+tone(1568,.9,6,.2);FX=[(t,tone(1500,.08,60)) for t in(2.9,3.9,4.9)]+[(5.85,ding)]+[(t,ding*.8) for t in EX['ding']]+[(t,pop()) for t in EX['pop']]
v=np.zeros(int(D*sr)+sr*3);f=np.zeros_like(v)
for k,t in T.items():a=np.load(f'w/{k}.npy').astype(float);i=int(t*sr);v[i:i+len(a)]+=a
for t,a in FX:i=int(t*sr);f[i:i+len(a)]+=a
n=int(D*sr);wavfile.write('_v.wav',sr,v[:n].astype(np.float32));wavfile.write('_f.wav',sr,f[:n].astype(np.float32))
fl=f"[0:a]loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{D},asplit[voz][sc];[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-6dB[fx];[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=-13dB,atrim=0:{D},afade=t=in:d=0.3,afade=t=out:st={D-1}:d=1[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=350[md];[voz][md][fx]amix=3:normalize=0,alimiter=limit=0.85[a]"
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','_v.wav','-i','_f.wav','-stream_loop','2','-i',mus,'-filter_complex',fl,'-map','[a]','-ar','48000','_m.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',vid,'-i','_m.wav','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(D),'-movflags','+faststart',out],check=True)
