"""Vocabulaire : lit mots.txt + mots_phrases/ (300 mots, trois phrases) et mots_plus/ (une phrase par mot), choisit les mauvaises réponses, écrit mots.js."""
from lire_formes import typo,mots as anciens,ICI
import re,glob,json,hashlib,collections
NIV={'A2':0,'B1':1,'B2':2,'C1':3}
h=lambda *a:int(hashlib.sha1('|'.join(map(str,a)).encode()).hexdigest()[:8],16)
slug=lambda k:'vo_'+re.sub(r'[^a-z]+','_',k.lower().replace('’','')).strip('_')
DB=[]
def lire():
    err=[];L,_=anciens(('01.txt',));en={m['en']:m for m in L};cur=None
    P=re.compile(r'^(.*?)\[(.+?)\]([nNvsdgpare])(.*)$')
    def ph(s,f,sc,ou):
        m=P.match(s)
        if not m:err.append(f'{ou}: {s}');return None
        return dict(e=typo(m[1]+'___'+m[4]),a=typo(m[2]),g=m[3],f=typo(f.strip()),s=sc)
    for f in sorted(glob.glob(ICI+'/mots_phrases/*.txt'))[1:]:
        for l in open(f):
            l=l.strip()
            if not l or l[0]=='#':continue
            if l[0]=='=':
                k,sc=l[2:].split(' @ ');k=typo(k.strip())
                if k not in en:err.append('absent de la liste : '+k);cur=dict(x=[]);continue
                cur=en[k];cur['s']=sc.strip();cur['x']=[];continue
            s,_,t=l.rpartition(' | ');x=ph(s,t,cur['s'],f[-6:]);x and cur['x'].append(x)
    for m in L:
        if len(m.get('x',[]))!=3:err.append('phrases manquantes : '+m['en'])
    vus={re.sub(r'^(a|an|the|be|have|get) ','',m['en'].lower()) for m in L}|{(re.sub(r'^(a|an|the|be|have|get) ','',m['en'].lower()),x.get('g','n').lower()) for m in L for x in m['x']};th=None
    for f in sorted(glob.glob(ICI+'/mots_plus/*.txt')):
        for i,l in enumerate(open(f)):
            l=l.strip()
            if not l or l[0]=='#':continue
            if l[0]=='@':th=l[2:];continue
            p=l.split('|')
            if len(p)!=6 or p[0] not in NIV:err.append(f'{f[-6:]}:{i+1} {l[:70]}');continue
            c=re.sub(r'^(a|an|the|be|have|get) ','',typo(p[1]).lower())
            tg=(re.search(r'\]([a-zN])',p[3]) or [0,'?'])[1].lower()
            if (c,tg) in vus or c in vus and tg!='n' and not p[1].startswith(('a ','an ')) and tg!='v':DB.append(p[1]);continue
            vus|={c,(c,tg)};x=ph(p[3],p[4],p[5],f'{f[-6:]}:{i+1}')
            if x:L.append(dict(lv=p[0],en=typo(p[1]),fr=typo(p[2]),ty='',th=th,s=p[5],x=[x]))
    if DB:print(len(DB),'doublons écartés :',', '.join(DB))
    ids=collections.Counter()
    for m in L:
        m['id']=slug(m['en']);ids[m['id']]+=1
        if ids[m['id']]>1:m['id']+='_'+str(ids[m['id']])
    return L,err
raciness=lambda f:{w[:5] for w in re.findall(r"[a-zà-ÿœ]{4,}",f.lower())}
voy=lambda s:s[0].lower() in 'aeiou' and not re.match(r'(uni|use|eu|one)',s.lower())
def compose(L):
    B=collections.defaultdict(list)
    for i,m in enumerate(L):
        for x in m['x']:
            if 'g' in x:B[x['g']].append((i,x['a']))
    err=[]
    for i,m in enumerate(L):
        for k,x in enumerate(m['x']):
            if 'g' not in x:continue
            art=re.search(r'\b(an?) ___',x['e']);rr=raciness(m['fr']+' '+x['f']);deb=x['e'].startswith('___') or x['e'].startswith('“___');nb=len(x['a'].split());C=[]
            for j,a in B[x['g']]:
                o=L[j]
                if j==i or a.lower()==x['a'].lower() or a[0].isupper()!=x['a'][0].isupper() and not(deb):continue
                if art and voy(a)!=voy(x['a']):continue
                if raciness(o['fr'])&rr or o['fr']==m['fr']:continue
                if re.search(r'\b(my|your|his|her|their|our|me|him|you|it)\b',a) and not re.search(r'\b(my|your|his|her|their|our|me|him|you|it)\b',x['a']):continue
                C.append(((o['th']==m['th'])*2+abs(NIV[o['lv']]-NIV[m['lv']])*.8+abs(len(a.split())-nb)*2.5+abs(len(a)-len(x['a']))*.25+h(m['en'],k,a)%1000/250,j,a))
            C.sort();w=[]
            for _,j,a in C:
                if deb:a=a[0].upper()+a[1:]
                if all(a.lower()!=b.lower() and j!=q for b,q in w):w.append((a,j))
                if len(w)==2:break
            if len(w)<2:err.append('trop peu de mauvaises réponses : '+m['en']+' / '+x['a'])
            x['w']=w
        if 'd' not in m:
            g=m['x'][0].get('g');rr=raciness(m['fr']);C=[((o['th']==m['th'])*1+abs(NIV[o['lv']]-NIV[m['lv']])+abs(len(o['fr'])-len(m['fr']))*.12+h(m['en'],o['en'])%1000/300,j) for j,o in enumerate(L) if j!=i and not raciness(o['fr'])&rr and o['x'] and o['fr']!=m['fr']];C=[(z+(L[j]['x'][0].get('g')!=g)*4,j) for z,j in C]
            C.sort();m['dq']=[C[0][1],C[1][1]]
    return err
if __name__=='__main__':
    L,e=lire()
    if not e:e+=compose(L)
    print(len(L),'mots',sum(len(m['x']) for m in L),'phrases',collections.Counter(m['lv'] for m in L));print('\n'.join(e[:60]) or 'forme ok')
    c=collections.Counter(x['e'].replace('___',x['a']) for m in L for x in m['x']);random_=sorted(((m,x) for m in L for x in m['x'] if 'g' in x),key=lambda z:h(z[1]['e']))[:25]
    for m,x in random_:print(x['e'],'=',x['a'],x.get('w'),'|',m['fr'],[L[j]['fr'] for j in m.get('dq',[])])
    print('doubles',[z for z,q in c.items() if q>1])
