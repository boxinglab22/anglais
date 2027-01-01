"""Lit source/fiches/*.txt, contrôle chaque fiche et écrit fiches.js. python3 source/fiches.py
@id de la notion
n: son nom, en français simple
d: scène > texte                                   (écran 1 : de quoi on parle)
m: scène > morceau=rôle:couleur ; … > traduction   (écran 2 : la phrase modèle ; q qui, v action, c suite, t quand)
c: la construction, en une ligne
p: une précision                                   (facultatif)
i: l'indice à chercher                             (écran 3)
x: phrase fausse > phrase juste > traduction > pourquoi
a: scène > texte > morceaux > traduction           (« Explique autrement »)
e: n/k > indice > étape 1 > étape 2                (exemple résolu : phrase n de la notion, mauvaise réponse k)
q: n/k=indice ; …                                  (questions faciles, dans l'ordre ; sans indice, celui de la phrase)
Quarante mots au plus par écran. Les phrases d'une fiche ne sont jamais celles des questions."""
import glob,json,os,re,subprocess,sys
from build import typo
ICI=os.path.dirname(os.path.abspath(__file__));MAX=40
BASE=json.loads(subprocess.check_output(['node','-e','''const fs=require("fs"),vm=require("vm"),c=vm.createContext({window:{}});for(const f of ["content.js","formes.js","mots.js"])vm.runInContext(fs.readFileSync(process.argv[1]+"/../"+f,"utf8"),c);
console.log(vm.runInContext("JSON.stringify([...N,...NEUF].filter(n=>!/^v[ob]_/.test(n.id)).map(n=>({id:n.id,lv:n.lv,i:n.i,q:n.q,x:n.x})))",c))''',ICI]))
D={n['id']:n for n in BASE};err=[];F={};V=[]
def reserve(n): # les phrases gardées pour les combats, comme dans socle.js
    k=range(len(n['x']))
    if n['lv']=='Formes':return set(list(k)[-3:])
    l=[z for z in k if z not in [q[0] for q in n['q']] and n['i'][0]!=z]
    return {l[-1]} if l else set()
mots=lambda *t:len([w for w in re.findall(r"[\w’'-]+",' '.join(t)) if re.search(r'\w',w)])
def parts(s,E):
    o=[]
    for z in s.split(' ; '):
        m=re.match(r'^(.+?)=(.+):([qvct])$',z)
        if m:o.append([typo(m[1]),typo(m[2]),m[3]])
        else:E('morceau illisible : '+z)
    return o
def phrase(p):
    t=' '.join(z[0] for z in p);return t if t[-1] in '.?!' else t+'.'
for f in sorted(glob.glob(ICI+'/fiches/*.txt')):
    for bloc in re.split(r'^@',open(f).read(),flags=re.M)[1:]:
        l=bloc.strip().split('\n');i=l[0].strip();E=lambda m:err.append(f'{i} : {m}');c={}
        if i not in D:E('notion inconnue');continue
        for z in l[1:]:
            if not z.strip() or z[0]=='#':continue
            k,v=z.split(':',1);c[k]=[q.strip() for q in re.split(r'\s>(?=\s|$)',v.strip())]
        manque=set('ndmcixaeq')-set(c)
        if manque:E(f'il manque {manque}');continue
        n=D[i];res=reserve(n);m=parts(c['m'][1],E);a=parts(c['a'][2],E);T=lambda s:typo(s)
        def num(s):
            k,_,w=s.partition('/');k=int(k);w=int(w or 1)-1
            if k in res:E(f'phrase {k} réservée aux combats')
            if w>=len(n['x'][k]['w']):E(f'phrase {k} : pas de mauvaise réponse {w+1}')
            return k,w
        def indice(k,s):
            x=n['x'][k];s=T(s) if s else x.get('ix','')
            if not s or not re.search(r'(?<!\w)'+re.escape(s)+r'(?!\w)',x['e']):E(f'phrase {k} : indice « {s} » introuvable')
            return s
        k,w=num(c['e'][0]);ex=[k,w,indice(k,c['e'][1]),T(c['e'][2]),T(c['e'][3])];Q=[]
        for z in ' > '.join(c['q']).split(' ; '):
            a_,_,ix=z.partition('=');k,w=num(a_.strip());Q.append([k,w,indice(k,ix.strip())])
        if len(Q)<6:E('six questions faciles au moins')
        if len({q[0] for q in Q}|{ex[0]})!=len(Q)+1:E('phrase en double dans les questions')
        p=c.get('p',[''])[0];x=[T(z) for z in c['x']]
        if len(x)!=4:E('x : quatre parties');continue
        for nom,t in (('écran 1',[c['d'][1]]),('écran 2',[phrase(m),*[z[1] for z in m],c['m'][2],c['c'][0],p]),('écran 3',[c['i'][0],*x]),('autrement',[c['a'][1],phrase(a),*[z[1] for z in a],c['a'][3]])):
            if mots(*t)>MAX:E(f'{nom} : {mots(*t)} mots, {MAX} au plus')
            if '-v' in sys.argv:print(i,nom,mots(*t))
        toutes={z['e'].replace('___',z['a']) for z in n['x']}
        for s in (phrase(m),phrase(a),x[1]):
            if s in toutes:E(f'« {s} » est déjà une question')
        F[i]=dict(n=T(c['n'][0]),d=[c['d'][0],T(c['d'][1])],m=[c['m'][0],m,T(c['m'][2])],c=T(c['c'][0]),p=T(p),i=T(c['i'][0]),x=x,a=[c['a'][0],T(c['a'][1]),a,T(c['a'][3])],e=ex,q=Q)
        v='EG' if len(F)%2 else 'GE';V+=[['f_'+i,'m',v[0],phrase(m)],['f_'+i,'x',v[1],x[1]],['f_'+i,'a',v[0],phrase(a)]]
if err:sys.exit('\n'.join(err))
open(ICI+'/../fiches.js','w').write('// Les fiches de notion. Fichier produit par source/fiches.py.\n// n nom, d situation, m phrase modèle [scène, morceaux, traduction], c construction, p précision, i indice, x [faux, juste, traduction, pourquoi], a autre explication, e exemple résolu, q questions faciles [phrase, mauvaise réponse, indice]\nconst FICHES = {\n'+',\n'.join(json.dumps(k)+':'+json.dumps(z,ensure_ascii=False,separators=(',',':')) for k,z in F.items())+'\n};\n')
json.dump(V,open(ICI+'/liste_fiches.json','w'),ensure_ascii=False)
print(len(F),'fiches,',len(V),'phrases à dire')
