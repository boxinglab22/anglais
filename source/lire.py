"""Lit les lots, contrôle la forme, prépare le contrôle à l'aveugle.
Format d'une notion :
@id
k: ce qu'on retient
F: morceau=rôle ; morceau=rôle
r: légende > scène            (étape de la règle)
r: Exemple *anglais* > légende > scène
a: explication d'une erreur ({a} bonne réponse, {w} erreur) ; codes libres sauf k F r i q o
1: scène
o: 112233                     (scène de chacune des 6 anciennes phrases)
1 Phrase [réponse] anglaise. / erreur:a / erreur:b = Traduction     (« | » : découpe sûre pour la remise en ordre)
i: n > scène contraire > légende juste > légende contraire      (n de 0 à 11)
| après une scène : |tl ligne du temps, |w mots à assembler, |b barres ; le mini-langage des scènes est dans dessins.js
q: n perso Question ?"""
import re,sys,json,subprocess,random,collections,os
ICI=os.path.dirname(os.path.abspath(__file__))
T={l.split('\t')[1]:l.rstrip('\n').split('\t') for l in open(ICI+'/notions.tsv')}
OLD=json.loads(subprocess.check_output(['node','-e','const s=require("fs").readFileSync(process.argv[1],"utf8");console.log(JSON.stringify(new Function(s+";return C")()))',ICI+'/anciennes.js']))
ON={n['id']:(c,n) for c in OLD for n in c['n']}
def lire(f):
    N=[];n=None;err=[]
    for i,l in enumerate(open(f),1):
        l=l.rstrip()
        if not l or l[0]=='#':continue
        def E(m):err.append(f'{f}:{i} {m} :: {l[:90]}')
        if l[0]=='@':
            n=dict(id=l[1:].strip(),k='',f=[],r=[],e={},s={},o='',x=[],i=None,q=[]);N.append(n)
            if n['id'] not in T:E('id inconnu')
            continue
        m=re.match(r'^(\w) (.+?) = (.+)$',l)
        if m and re.search(r'\[.+?\]',l):
            en,fr=m[2],m[3];p=en.split(' / ')
            if len(p)!=3:E('il faut 2 erreurs');continue
            s=p[0];a=re.search(r'\[(.+?)\]',s)[1]
            w=[]
            for z in p[1:]:
                z,c=z.rsplit(':',1);w.append([z.strip(),c.strip()])
            tiles=None
            if '|' in s:tiles=[t.strip() for t in re.sub(r'[\[\]]','',s).split('|')]
            a=re.sub(r'\s*\|\s*',' ',a)
            e=re.sub(r'\s*\|\s*',' ',re.sub(r'\[.+?\]','___',s))
            if len({a,*[q[0] for q in w]})!=3:E('réponses en double')
            n['x'].append(dict(e=e,a=a,w=w,f=fr,s=m[1],t=tiles));continue
        m=re.match(r'^(\w+): ?(.*)$',l)
        if not m:E('ligne illisible');continue
        c,v=m[1],m[2]
        if c=='k':n['k']=v
        elif c=='F':n['f']=[[y.strip() for y in z.split('=',1)] for z in v.split(' ; ')]
        elif c=='r':
            p=[y.strip() for y in v.split(' > ')]
            if len(p)==2:n['r'].append(['',*p])
            elif len(p)==3:n['r'].append(p)
            else:E('règle')
        elif c=='i':
            p=[y.strip() for y in v.split(' > ')]
            if len(p)!=4:E('i')
            else:n['i']=[int(p[0]),*p[1:]]
        elif c=='q':p=v.split(' ',2);n['q'].append([int(p[0]),p[1],p[2]])
        elif c=='o':n['o']=v
        elif c.isdigit():n['s'][c]=v
        else:n['e'][c]=v
    for n in N:
        def E(m):err.append(n['id']+' '+m)
        old=n['id'] in ON
        if len(n['x'])!=(6 if old else 12):E(f"{len(n['x'])} phrases")
        if old and len(n['o'])!=6:E('o')
        if not 3<=len(n['r'])<=4:E(f"{len(n['r'])} étapes")
        if not n['k'] or not n['f'] or not n['i'] or len(n['q'])!=2:E('k/f/i/q')
        codes={w[1] for x in n['x'] for w in x['w']}
        if old:codes|={w[1] for x in ON[n['id']][1]['x'] for w in x['w']}
        if codes-set(n['e']):E('raisons manquantes '+str(codes-set(n['e'])))
        for s in {x['s'] for x in n['x']}|set(n['o']):
            if s not in n['s']:E('scène '+s)
        tot=12
        for q in n['q']+([n['i']] if n['i'] else []):
            if not 0<=q[0]<tot:E('numéro '+str(q[0]))
        if sum(1 for x in n['x'] if x['t'])<(1 if old else 2):E('trop peu de découpes')
    return N,err
def phrases(n):
    o=[dict(e=x['e'],a=x['a'],w=x['w'],f=x['f']) for x in ON[n['id']][1]['x']] if n['id'] in ON else []
    return o+n['x']
if __name__=='__main__':
    N,err=[],[]
    for f in sys.argv[2:]:
        a,b=lire(f);N+=a;err+=b
    print(len(N),'notions',sum(len(n['x']) for n in N),'phrases');print('\n'.join(err) or 'forme ok')
    if sys.argv[1]=='quiz':   # question sans corrigé, réponses mélangées
        random.seed(7)
        for n in N:
            print('#',n['id'])
            for k,x in enumerate(n['x']):
                o=[x['a']]+[w[0] for w in x['w']];random.shuffle(o)
                print(f"{k}. {x['e'].replace('___','…')} ({x['f']}) A {o[0]} | B {o[1]} | C {o[2]}")
    if sys.argv[1]=='cle':
        random.seed(7);rep=open(sys.argv[2].replace('.txt','.rep')).read().split() if len(sys.argv)==3 else []
        d={}
        for r in rep:
            i,v=r.split('=');d[i]=v
        bad=0
        for n in N:
            s=''
            for k,x in enumerate(n['x']):
                o=[x['a']]+[w[0] for w in x['w']];random.shuffle(o);s+='ABC'[o.index(x['a'])]
            v=d.get(n['id'],'')
            if v!=s:
                bad+=1;print(n['id'],'réponses',v,'corrigé',s,[k for k in range(len(s)) if k>=len(v) or v[k]!=s[k]])
        print('notions en désaccord :',bad)
