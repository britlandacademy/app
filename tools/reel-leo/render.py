import subprocess,http.server,threading,base64,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
page,out,dur=sys.argv[1],sys.argv[2],float(sys.argv[3]);st=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=s.serve_forever,daemon=True).start()
A='/home/claude/src/app/img/';W=open(A+'britland-wordmark.svg').read().replace('<svg ','<svg style="display:none" ',1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1200,'height':400})
    S=base64.b64encode(open(A+'britland-shield.svg','rb').read()).decode()
    pg.set_content(f'''<body style="margin:0;background:transparent;color:#0C284B">{W}<div id=l style="display:inline-flex;align-items:center;gap:18px;padding:2px"><img src="data:image/svg+xml;base64,{S}" style="height:216px"><div style="display:flex;flex-direction:column;gap:20px;align-items:center"><svg width="571" height="78"><use href="#bl-britland"/></svg><svg width="296" height="38"><use href="#bl-academy"/></svg></div></div>''');pg.wait_for_timeout(300);pg.locator('#l').screenshot(path='logo-en.png',omit_background=True)
    pg.close();pg=b.new_page(viewport={'width':1080,'height':1920});pg.on('pageerror',lambda e:print('ERRO',e));pg.goto(f'http://127.0.0.1:{s.server_port}/{page}');pg.evaluate('init()')
    J="t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.93).split(',')[1]}"
    if st:
        fs=[]
        for i,t in enumerate(st):
            for d in [.4,.3,.2,.1,.05]:pg.evaluate("t=>draw(t)",max(0,t-d))
            open(f'st{i}.jpg','wb').write(base64.b64decode(pg.evaluate(J,t)));fs+=['-i',f'st{i}.jpg']
        n=len(st)//2;f=''.join(f'[{i}]scale=400:-1[a{i}];' for i in range(len(st)));f+=''.join(f'[a{i}]' for i in range(n))+f'hstack={n}[u];'+''.join(f'[a{i}]' for i in range(n,2*n))+f'hstack={n}[d];[u][d]vstack'
        subprocess.run(['ffmpeg','-y','-loglevel','error',*fs,'-filter_complex',f,out],check=True)
    else:
        f=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -r 30 -i - -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p {out}'.split(),stdin=subprocess.PIPE)
        for i in range(int(dur*30)):f.stdin.write(base64.b64decode(pg.evaluate(J,i/30)))
        f.stdin.close();print(f.wait())
