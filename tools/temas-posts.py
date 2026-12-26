# Gera img/temas/<assunto>-1..5.jpg (posts do "Tema da semana") a partir dos textos de js/tema.js.
# Uso, na raiz do repositorio: python3 tools/temas-posts.py [assunto ...]   (precisa de playwright e Chrome)
import sys,os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
CSS='''@font-face{font-family:L;font-weight:700;src:url(/js/fonts/lora-700.woff2)}@font-face{font-family:M;font-weight:600;src:url(/js/fonts/montserrat-600.woff2)}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;padding:88px;display:flex;flex-direction:column;font:600 56px/1.35 M;background:var(--b);color:var(--t);--b:#0C284B;--t:#F7F3EA;--g:#D9B36C;--e:#F0A39B;--c:#9ED8B4}
body.cl{--b:#F7F3EA;--t:#0C284B;--g:#8A6420;--e:#A8322A;--c:#1F6B41}
header{display:flex;align-items:center;justify-content:flex-end;gap:18px;height:100px}header img{height:100px}header b{font:700 42px/1 L;letter-spacing:.04em;display:block}header small{font:600 20px/1 M;letter-spacing:.42em;display:block;margin-top:8px}
main{flex:1;display:flex;flex-direction:column;justify-content:center}h1{font:700 108px/1.12 L;letter-spacing:-.01em}h1.m{font-size:92px}.f{width:150px;height:3px;background:var(--g);margin:52px 0}.k{color:var(--g);font-size:46px;letter-spacing:.04em;text-transform:uppercase}
.x{display:grid;grid-template-columns:64px 1fr;gap:28px;align-items:start}.x svg{width:58px;height:58px;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;margin-top:10px}.x p{font:700 84px/1.18 L}.no svg{stroke:var(--e)}.no p{opacity:.72}.ok svg{stroke:var(--c)}.x small{display:block;font:600 48px/1.3 M;margin-bottom:6px}.no small{color:var(--e)}.ok small{color:var(--c)}.h{height:1px;background:var(--t);opacity:.25;margin:56px 0}.n{border-left:3px solid var(--g);padding-left:28px;font-size:58px;margin-top:56px}
footer{display:flex;justify-content:space-between;font-size:42px;opacity:.85}'''
JS='''([k,i,cl])=>{const t=BLTema.T[k],q=t.fix[i-2],e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');document.body.className=cl?'cl':'';
const S=p=>'<svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>';let m;
if(i===1)m='<p class="k">Inglês para brasileiros</p><div class="f"></div><h1>'+e(t.titulo)+'</h1><div class="f"></div><p>Confira se você também se confunde.</p>';
else if(i===5)m='<h1 class="m">Qual destes você já confundiu?</h1><div class="f"></div><p>Salve para revisar depois e envie para quem estuda inglês com você.</p>';
else m='<div class="x no">'+S('M6 6l12 12M18 6L6 18')+'<div><small>Errado</small><p>'+e(q[0])+'</p></div></div><div class="h"></div><div class="x ok">'+S('M5 12.5l4.5 4.5L19 7.5')+'<div><small>Certo</small><p>'+e(q[1])+'</p></div></div><p class="n">'+e(q[2])+'</p>';
document.body.innerHTML='<header><img src="/img/britland-shield.svg"><div><b>BRITLAND</b><small>ACADEMY</small></div></header><main>'+m+'</main><footer><span>@britlandacademy</span><span>'+i+' de 5</span></footer>';}'''
http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8821),functools.partial(http.server.SimpleHTTPRequestHandler,directory=R));threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1080,'height':1350})
    pg.goto('http://127.0.0.1:8821/js/releases.js');pg.set_content('<style>'+CSS+'</style>');pg.add_script_tag(content=open(R+'js/tema.js',encoding='utf8').read())
    for n,k in enumerate(pg.evaluate('Object.keys(BLTema.T)')):
        if sys.argv[1:] and k not in sys.argv[1:]:continue
        for i in range(1,6):
            pg.evaluate(JS,[k,i,n%2==1]);pg.evaluate("Promise.all([document.fonts.load('700 60px L'),document.fonts.load('600 30px M'),...[...document.images].map(i=>i.decode())])")
            h=pg.evaluate('[document.documentElement.scrollHeight,document.documentElement.scrollWidth]')
            if h!=[1350,1080]:print('NAO COUBE',k,i,h)
            pg.screenshot(path=f'{R}img/temas/{k}-{i}.jpg',type='jpeg',quality=86)
