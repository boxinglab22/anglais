"""Les camps d'entraînement. python3 camps.py : contrôle et écrit campNN.js. python3 camps.py quiz NN : les questions sans le corrigé.
Une ligne par exercice, champs séparés par « | » ; plusieurs réponses acceptées : « a ; b ». Séances : S | niveau | titre.
c choisir : phrase ___ | réponse | erreurs | français | indice | explication | notion
w écrire : phrase ___ | réponses | mot à utiliser | français | indice | explication | notion
o remettre en ordre : morceau/morceau | ponctuation | autres ordres ~ | français | indice | explication | notion
e corriger : phrase avec [erreur] | corrections | français | indice | explication | notion
t transformer : consigne | phrase | réponses | indice | explication | notion
d dictée : phrase | français | indice | explication | notion        (« ;; » sépare d'autres graphies acceptées)
f traduire : français | morceaux | intrus | ponctuation | autres ordres ~ | indice | explication | notion
a associer : gauche = droite ; ... | explication | notion
T texte : id | texte          h entendre : phrase dite | phrases proches | français | explication | notion          y : comme x, mais le texte s'écoute
x question : id | question | réponse | erreurs | indice | explication | notion
g dialogue : A: … // B: … ___ … | réponse | erreurs | français | indice | explication | notion"""
import json,re,sys,os,glob,subprocess
ICI=os.path.dirname(os.path.abspath(__file__));NB=dict(h=5,y=7,c=7,w=7,o=7,e=6,t=6,d=5,f=8,a=3,x=7,g=7)
def L(s):return [z.strip() for z in s.split(' ; ') if z.strip()]
def colle(e,a):
    if a=='Ø':e=re.sub(r'^___ (\w)',lambda m:m[1].upper(),e);e=e.replace('___ ','');a=''
    return re.sub(r'\s+([’,.?!])',r'\1',e.replace('___',a).replace('  ',' ')).strip()
def cap(s):
    i=next((k for k,c in enumerate(s) if c.isalpha()),0);return s[:i]+s[i].upper()+s[i+1:]
def lire(f):
    S=[];err=[]
    for i,l in enumerate(open(f),1):
        l=l.rstrip('\n')
        if not l.strip() or l[0]=='#':continue
        p=[z.strip() for z in l.split('|')]
        t,p=p[0],p[1:];E=lambda m:err.append(f'{os.path.basename(f)}:{i} {m} :: {l[:110]}')
        if t=='S':S.append(dict(l=p[0],t=p[1],x=[],T={}));continue
        if t=='T':S[-1]['T'][p[0]]=p[1];continue
        if t not in NB:E('type inconnu');continue
        if len(p)!=NB[t]:E(f'{len(p)} champs au lieu de {NB[t]}');continue
        q=dict(t=t,n=p[-1],x=p[-2])
        if t in 'cw':
            q.update(e=p[0],a=L(p[1]),f=p[3],i=p[4]);q['w' if t=='c' else 'h']=L(p[2]) if t=='c' else p[2];q['v']=q['a'][0] if '»' in p[0] else colle(p[0],q['a'][0])
            if p[0].count('___')!=1:E('un seul trou attendu')
        elif t=='o':
            k=p[0].split('/');q.update(k=k,p=p[1],a=[z.strip().split('/') for z in p[2].split('~') if z.strip()],f=p[3],i=p[4]);q['v']=cap(' '.join(k))+p[1]
        elif t=='e':
            m=re.search(r'\[(.+?)\]',p[0]);q.update(e=p[0],a=L(p[1]),f=p[2],i=p[3]);q['v']=cap(colle(p[0].replace(m[0],'___'),q['a'][0])) if m else E('crochets') or ''
        elif t=='t':q.update(c=p[0],e=p[1],a=L(p[2]),i=p[3]);q['v']=q['a'][0]
        elif t=='d':
            z=[y.strip() for y in p[0].split(';;')];q.update(a=z,f=p[1],i=p[2],v=z[0])
        elif t=='f':
            k=p[1].split('/');q.update(f=p[0],k=k,w=L(p[2]),p=p[3],a=[z.strip().split('/') for z in p[4].split('~') if z.strip()],i=p[5]);q['v']=cap(' '.join(k))+p[3]
        elif t=='a':
            q.update(k=[[y.strip() for y in z.split(' = ',1)] for z in L(p[0])]);q['v']=''
            if any(len(z)!=2 for z in q['k']):E('paire incomplète')
        elif t=='h':q.update(a=[p[0]],w=L(p[1]),f=p[2],i='',v=p[0])
        elif t in 'xy':
            q.update(T=p[0],e=p[1],a=[p[2]],w=L(p[3]),i=p[4]);q['v']=''
            if p[0] not in S[-1]['T'] and p[0] not in open(f).read():E('texte absent')
        elif t=='g':
            q.update(l=[y.strip() for y in p[0].split('//')],a=[p[1]],w=L(p[2]),f=p[3],i=p[4]);b=next((y for y in q['l'] if '___' in y),'');q['v']=colle(b.split(':',1)[1],p[1]) if b else E('dialogue sans trou') or ''
        if 'w' in q and t in 'cgxhy' and len(q['w'])!=2:E('deux erreurs attendues')
        if any(a in q.get('w',[]) for a in q.get('a',[]) if isinstance(a,str)):E('bonne réponse parmi les erreurs')
        src=' '.join(str(q.get(z,'')) for z in ('e','v','l','k'))+(S[-1]['T'].get(q.get('T'),''))
        for z in (q.get('i') or '').split(', '):
            if z and z.lower().replace('’','') not in src.lower().replace('’',''):E('indice absent de la phrase : '+z)
        if t in 'wtde' and any(re.search(r"[^A-Za-z’,.?! ]",a) for a in q['a'] if a!='Ø'):E('caractère absent du clavier')
        if t in 'wt' and any(re.search(r"\b(he|she|it|that|there|who|what)’s\b",a,re.I) and not any(re.search(r"\b(is|has)\b",b) for b in q['a']) for a in q['a']):E('’s ambigu : écrire la forme entière')
        if t=='t' and len(q['a'][0])>62:E('trop long à taper')
        S[-1]['x'].append(q)
    for n,s in enumerate(S,1):
        for q in s['x']:
            if q['t'] in 'xy' and q['T'] not in s['T']:err.append(f'{f} séance {n} texte {q["T"]} absent')
        if len(s['x'])!=15:err.append(f'{f} séance {n} : {len(s["x"])} exercices')
    if len(S)!=10:err.append(f'{f} : {len(S)} séances')
    F_=open(f).read()
    return S,err
if __name__=='__main__':
    F=sorted(glob.glob(ICI+'/camps/*.txt'));nor=lambda s:re.sub(r'[^a-z ]','',s.lower().replace('’','')).strip()
    if len(sys.argv)>2:
        S,_=lire(f'{ICI}/camps/{sys.argv[2]}.txt');import random
        for i,s in enumerate(S,1):
            if len(sys.argv)>3 and str(i) not in sys.argv[3].split(','):continue
            for k,q in enumerate(s['x'],1):
                r=random.Random(i*100+k)
                if q['t'] in 'cgx':o=q['a'][:1]+q['w'];r.shuffle(o);print(f"{i}.{k} {q.get('e') or ' // '.join(q['l'])} [{q.get('f','')}] "+' / '.join(o))
                elif q['t']=='w':print(f"{i}.{k} {q['e']} ({q['h']}) [{q['f']}]")
        sys.exit()
    vus={};err=[];O=json.loads(subprocess.check_output(['node','-e','const f=require("fs");const s=["content","formes","mots"].map(z=>f.readFileSync(process.argv[1]+"/../"+z+".js","utf8")).join("\\n");const o=new Function(s+";return [[...N,...NEUF].flatMap(n=>n.x.map(x=>x.e.replace(\'___\',x.a))),[...N,...NEUF].map(n=>n.id)]")();console.log(JSON.stringify(o))',ICI],text=True));fil={nor(z) for z in O[0]};ids=set(O[1]);tot=phr=0
    voix=[]
    for f in F:
        S,e=lire(f);err+=e;c=int(os.path.basename(f)[:2])
        for i,s in enumerate(S,1):
            for t,x in s['T'].items():voix.append([f'camp{c}s{i}',t,'E' if i%2 else 'G',x])
            for k,q in enumerate(s['x']):
                tot+=1;w=f'{c}.{i}.{k+1}';z=nor(q['v'])
                if q['n'] not in ids:err.append(f'{w} notion inconnue {q["n"]}')
                if z:
                    phr+=1
                    if z in fil:err.append(f'{w} déjà dans le fil : {q["v"]}')
                    if z in vus:err.append(f'{w} doublon de {vus[z]} : {q["v"]}')
                    vus[z]=w;voix.append([f'camp{c}s{i}',str(k),'E' if (k+i)%2 else 'G',q['v']])
        if not e:
            for s in S:
                if not s['T']:del s['T']
                for q in s['x']:
                    if q['t']!='t':q.pop('v') if q['t'] in 'a' else None
            open(f'{ICI}/../camp{c}.js','w').write(f'// Camp {c}, écrit par source/camps.py. Ne pas modifier ici.\nCAMPX[{c}]='+json.dumps(S,ensure_ascii=False,separators=(',',':')).replace('},{"l"','},\n{"l"').replace('},{"t"','},\n{"t"')+';\n')
    json.dump(voix,open(ICI+'/liste_camps.json','w'),ensure_ascii=False)
    print(tot,'exercices,',phr,'phrases,',sum(len(v[3]) for v in voix),'signes à dire');print('\n'.join(err) or 'aucun défaut')
