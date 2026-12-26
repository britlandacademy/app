# Videos do "Tema da semana": python3 temas.py cfg|video <assunto> ...  (pasta de trabalho: a atual, com sprites, paper.jpg, lofi.mp3)
# Falas em voz/instagram/tema-<assunto>-2..6.mp3; a 1 e lousa-1 e a 7 e tema-fim-7. Os tempos saem do proprio audio.
import json,os,subprocess,sys,shutil,numpy as np
A=os.path.dirname(os.path.abspath(__file__));sr=48000;B='https://isrvmwebubjcvzxkorpf.supabase.co/storage/v1/object/public/voz/instagram/'
fix=lambda w,m,r,z=112:dict(wrong=w,mark=m,right=r,size=z)
gap=lambda w,g,r,z=112:dict(wrong=w,gap=g,right=r,size=z)
# cap: trechos [ingles, portugues]; o trecho 4 tem um item por ficha
T={
'be':dict(wrong=dict(p=[['Is '],['a book.']],gap=0,size=140),right=dict(p=[['It ','g'],['is '],['a book.']],size=120),chips=[['It','sujeito','g'],['is','verbo','n'],['a book','o resto','l']],
 ex=[fix([[['They '],['is ']],[['students.']]],[0,1],[[['They '],['are','g']],[['students.']]]),gap([[['I '],['reading.']]],[0,1],[[['I '],['am ','g'],['reading.']]])],
 cap={2:[["We don't say: “Is a book.”",'Não dizemos assim.']],3:[['We say: “It is a book.”','Dizemos assim.']],4:[['First the subject,','Primeiro, o sujeito'],['then the verb,','depois, o verbo'],['then the rest.','e o resto.']],5:[['With “they”, use “are”:','Com they, use are.'],['“They are students.”','Eles são alunos.']],6:[["And don't forget “am”:",'E não esqueça o am.'],['“I am reading.”','Eu estou lendo.']]}),
'dem':dict(wrong=dict(p=[['This '],['are my shoes.']],mark=0,size=96),right=dict(p=[['These ','g'],['are my shoes.']],size=80),chips=[['this','1 perto','n'],['these','2+ perto','g'],['that','1 longe','n'],['those','2+ longe','g']],
 ex=[fix([[['That '],['books']],[['are red.']]],[0,0],[[['Those ','g'],['books']],[['are red.']]]),fix([[['These '],['is a pen.']]],[0,0],[[['This ','g'],['is a pen.']]])],
 cap={2:[["We don't say: “This are my shoes.”",'Não dizemos assim.']],3:[['We say: “These are my shoes.”','Dizemos assim.']],4:[['For one, near me: this.','Um, perto: this'],['For many: these.','Vários, perto: these'],['For one, far away: that.','Um, longe: that'],['For many: those.','Vários, longe: those']],5:[['Many books, far away:','Vários livros, longe'],['“Those books are red.”','Aqueles livros são vermelhos.']],6:[['Only one pen, near me:','Uma caneta só, perto'],['“This is a pen.”','Isto é uma caneta.']]}),
'poss':dict(wrong=dict(p=[['Jack and '],['her '],['sister']],mark=1,size=96),right=dict(p=[['Jack and '],['his ','g'],['sister']],size=88),chips=[['his','dele','n'],['her','dela','g'],['their','deles','l']],
 ex=[fix([[['They are']],[['in '],['her '],['room.']]],[1,1],[[['They are']],[['in '],['their ','g'],['room.']]]),fix([[['Ours '],['chairs']]],[0,0],[[['Our ','g'],['chairs']]],130)],
 cap={2:[["We don't say: “Jack and her sister.”",'Não dizemos assim.']],3:[['We say: “Jack and his sister.”','Jack e a irmã dele.']],4:[['For a man: his.','Homem: his'],['For a woman: her.','Mulher: her'],['For two or more people: their.','Dois ou mais: their']],5:[['Jack and Anna are two people:','Jack e Anna são dois.'],['“They are in their room.”','Estão na sala deles.']],6:[['And before a noun, “our” has no “s”:','Antes do nome, our não tem s.'],['“Our chairs.”','Nossas cadeiras.']]}),
'plural':dict(chipSize=50,wrong=dict(p=[['Two '],['mans '],['are here.']],mark=1,size=94),right=dict(p=[['Two '],['men ','g'],['are here.']],size=86),chips=[['man','um','n'],['men','dois','g'],['woman','uma','n'],['women','duas','g']],
 ex=[fix([[['Reds '],['pens']]],[0,0],[[['Red ','g'],['pens']]],140),fix([[['How many']],[['clock?']]],[1,0],[[['How many']],[['clocks?','g']]],130)],
 cap={2:[["We don't say: “Two mans are here.”",'Não dizemos assim.']],3:[['We say: “Two men are here.”','Dizemos assim.']],4:[['One man,','Um homem,'],['two men.','dois homens.'],['One woman,','Uma mulher,'],['two women.','duas mulheres.']],5:[["And the colour doesn't change:",'E a cor não muda.'],['“Red pens.”','Canetas vermelhas.']],6:[['After “how many”, use the plural:','Depois de how many, plural.'],['“How many clocks?”','Quantos relógios?']]}),
'prep':dict(wrong=dict(p=[['It is '],['in '],['the wall.']],mark=1,size=116),right=dict(p=[['It is '],['on ','g'],['the wall.']],size=100),chips=[['in','dentro','n'],['on','encostado','g'],['with','com','l']],
 ex=[fix([[['I write']],[['in '],['a pen.']]],[1,0],[[['I write']],[['with ','g'],['a pen.']]],130),gap([[['In front']],[['the door.']]],[0,1],[[['In front '],['of','g']],[['the door.']]],130)],
 cap={2:[["We don't say: “It is in the wall.”",'Não dizemos assim.']],3:[['We say: “It is on the wall.”','Está na parede.']],4:[['In: inside something.','In: dentro'],['On: touching a surface.','On: encostado'],['With: using something.','With: usando algo']],5:[['You use a pen, so we say:','Você usa uma caneta.'],['“I write with a pen.”','Escrevo com uma caneta.']],6:[["And don't forget “of”:",'E não esqueça o of.'],['“In front of the door.”','Na frente da porta.']]}),
'art':dict(wrong=dict(p=[['She is '],['teacher.']],gap=1,size=122),right=dict(p=[['She is '],['a ','g'],['teacher.']],size=104),chips=[['a','consoante','n'],['an','vogal','g'],['the','o único','l']],
 ex=[fix([[['A '],['umbrella']]],[0,0],[[['An ','g'],['umbrella']]],130),gap([[['It is']],[['last day.']]],[0,1],[[['It is '],['the','g']],[['last day.']]],130)],
 cap={2:[["We don't say: “She is teacher.”",'Não dizemos assim.']],3:[['We say: “She is a teacher.”','Ela é professora.']],4:[['Use “a” before a consonant sound,','A: som de consoante'],['“an” before a vowel sound,','An: som de vogal'],['and “the” when there is only one.','The: quando só há um']],5:[['“Umbrella” starts with a vowel sound:','Começa com som de vogal.'],['“An umbrella.”','Um guarda-chuva.']],6:[['And there is only one last day:','Só existe um último dia.'],['“It is the last day.”','É o último dia.']]}),
'orto':dict(wrong=dict(p=[['They '],['white '],['numbers.']],mark=1,size=88),right=dict(p=[['They '],['write ','g'],['numbers.']],size=80),chips=[['write','escrever','g'],['white','branco','l']],
 ex=[fix([[['With '],['is the']],[['last letter?']]],[0,0],[[['Which ','g'],['is the']],[['last letter?']]]),fix([[['I am '],['siting.']]],[0,1],[[['I am '],['sitting.','g']]],130)],
 cap={2:[["We don't say: “They white numbers.”",'Não dizemos assim.']],3:[['We say: “They write numbers.”','Eles escrevem números.']],4:[['You write with a pen.','Write: escrever'],['And white is a colour.','White: branco']],5:[['For a question, use “which”:','Na pergunta, use which.'],['“Which is the last letter?”','Qual é a última letra?']],6:[['And “sitting” has a double “t”:','Sitting tem dois t.'],['“I am sitting.”','Estou sentado.']]}),
}
def fala(f):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    h=480;r=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1));on=np.where(r>r.max()*.035)[0];a=a[max(0,on[0]*h-1900):min(len(a),on[-1]*h+6000)];v=np.abs(a);a=np.clip(a*(.16/np.sqrt((a[v>.01]**2).mean())),-1,1)
    a[:480]*=np.linspace(0,1,480);a[-2400:]*=np.linspace(1,0,2400);r=np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1));q=r>r.max()*.05;s=[];st=None;l=0
    for i,z in enumerate(q):
        if z:
            if st is None:st=i
            elif i-l>9:s.append((st*.01,l*.01));st=i
            l=i
    s.append((st*.01,l*.01));return a.astype(np.float32),s
def cortes(txts,s):  # fim/inicio de cada trecho: a pausa mais perto do ponto previsto pelo tamanho do texto
    fim=s[-1][1];ini=s[0][0];L=[len(t)+3 for t in txts];g=[(s[i][1],s[i+1][0]) for i in range(len(s)-1)];o=[];p=ini;ac=0
    for i in range(len(txts)-1):
        ac+=L[i];alvo=ini+(fim-ini)*ac/sum(L);c=[x for x in g if x[0]>p]
        e=min(c,key=lambda x:abs((x[0]+x[1])/2-alvo)-1.2*(x[1]-x[0])) if c else (alvo,alvo+.02);o.append((p,e[0]));p=e[1]
    o.append((p,fim));return o
def monta(k):
    t=T[k];D={};cap={};os.makedirs(k+'/w',exist_ok=True);os.makedirs(k+'/m',exist_ok=True)
    cp={1:[['Hi! Can you spot the mistake?','Consegue achar o erro?']],7:[["Now it's your turn.",'Agora é a sua vez.'],['Write a sentence in the comments!','Escreva uma frase!']],**t['cap']}
    for n in range(1,8):
        f=f'{k}/m/{n}.mp3';src={1:'lousa-1',7:'tema-fim-7'}.get(n,f'tema-{k}-{n}')
        if not os.path.exists(f):subprocess.run(['curl','-sf','-o',f,B+src+'.mp3'],check=True)
        a,s=fala(f);np.save(f'{k}/w/{n}.npy',a);D[n]=round(len(a)/sr,2);c=cortes([x[0] for x in cp[n]],s);cap[n]=[dict(s=[[round(p,2),round(q+.05,2),x[0]]],pt=x[1]) for x,(p,q) in zip(cp[n],c)]
    Z={1:.4,2:6.2};Z[3]=round(Z[2]+D[2]+.75,2);Z[4]=round(Z[3]+max(D[3],2.2)+1.05,2);Z[5]=round(Z[4]+D[4]+.9,2);at=[round(max(.7,cap[n][1]['s'][0][0]-.55),2) for n in (5,6)]
    Z[6]=round(Z[5]+max(D[5],at[0]+2.2)+.75,2);Z[7]=round(Z[6]+max(D[6],at[1]+2.2)+.95,2);E=round(Z[7]+D[7]+2.3,1)
    C=dict(T=Z,D=D,END=E,wrong=t['wrong'],right=t['right'],chipSize=t.get('chipSize',62),chips=[c+[round(max(.02,g['s'][0][0]),2)] for c,g in zip(t['chips'],cap[4])],ex=[dict(e,at=a) for e,a in zip(t['ex'],at)],cta=['Escreva uma','frase em inglês','nos comentários'],cap=cap)
    open(k+'/cfg.js','w').write('const C='+json.dumps(C,ensure_ascii=False));e={}
    for n in D:
        a=np.load(f'{k}/w/{n}.npy');h=1600;m=len(a)//h;r=np.sqrt((a[:m*h].reshape(-1,h)**2).mean(1));e[str(n)]=[round(float(v),3) for v in r/.16]
    open(k+'/env.js','w').write('const ENV='+json.dumps(e))
    for f in ('tema.html','common.js','leo-rig.js','render.py','mix.py'):shutil.copy(f'{A}/{f}',k)
    for f in ('node_modules','sl','paper.jpg','lofi.mp3'):
        if not os.path.lexists(f'{k}/{f}'):os.symlink(os.path.abspath(f),f'{k}/{f}')
    ex=dict(ding=[Z[3]+1.95,Z[5]+at[0]+.8,Z[6]+at[1]+.8],pop=[1.45]+[Z[4]+c[3] for c in C['chips']]+[Z[7]-.2]+[Z[7]+D[7]+.25+i*.46 for i in range(3)])
    json.dump([Z,ex,E],open(k+'/mix.json','w'));print(k,'dur',E,'T',Z,'at',at,'| 4:',[g['s'][0][:2] for g in cap[4]]);return C
for k in sys.argv[2:]:
    if sys.argv[1]=='cfg':monta(k)
    else:
        Z,ex,E=json.load(open(k+'/mix.json'));subprocess.run([sys.executable,'render.py','tema.html','lv.mp4',str(E)],cwd=k,check=True,stdout=subprocess.DEVNULL)
        subprocess.run([sys.executable,'mix.py',json.dumps(Z),json.dumps(ex),str(E),'lofi.mp3','lv.mp4',f'tema-{k}.mp4'],cwd=k,check=True);print(k,'pronto',os.path.getsize(f'{k}/tema-{k}.mp4')//1024,'KB',flush=True)
