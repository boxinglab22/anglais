"""Lit les verbes, les points sur les formes et les mots ; complète les erreurs automatiques ; contrôle tout."""
import re,glob,os,sys,random,json,collections
ICI=os.path.dirname(os.path.abspath(__file__))
def typo(s):
    s=re.sub(r"'",'’',s);return re.sub(r'"([^"]*)"',r'“\1”',s)
VL=[]
for l in open(ICI+'/verbes.txt'):
    if l[0]=='#' or not l.strip():continue
    p=l.rstrip('\n').split('|');b,q,t=p[:3]
    fam=4 if b in('be','have','do') else 1 if b==q==t else 2 if len({b,q,t})==2 else 3
    VL.append(dict(id=b,f=[b,q,t],tr=typo(p[3]),n=typo(p[4]) if len(p)>4 else '',fam=fam,ess=1 if len(VL)<60 else 0))
IR={v['id']:v for v in VL}
FM=collections.defaultdict(set)
for v in VL:
    for i,f in enumerate(v['f'],1):
        for z in f.split(', '):FM[z].add((v['id'],i))
MODAL="let's will won't can can't could couldn't must mustn't should shouldn't may might would wouldn't".split()
AIDE="to did didn't don't do does doesn't".split()
def base(a,forme):
    """verbe irrégulier dont a est la forme demandée, sinon None"""
    c=[v for v,i in FM.get(a,()) if i==forme] or [v for v,i in FM.get(a,())]
    return c[0] if c else None
def ed(b):
    if b.endswith('e'):return b+'d'
    if re.search(r'[^aeiou][aeiou][bdgmnprt]$',b) and b not in('open','happen','visit','cancel','answer'):return b+b[-1]+'ed'
    if re.search(r'[^aeiou]y$',b):return b[:-1]+'ied'
    return b+'ed'
# verbes dont la forme en -ed est admise, ou existe avec un autre sens : on ne la propose jamais comme erreur
NOED=set('burn dream learn light smell spell spill spoil kneel lean leap speed sew sow swell show prove quit bet hang shed broadcast cost shine wake bid weave lie fly wind bear grind'.split())
NOT2=set('shrink spring stink sink'.split());NOP3=set('show prove sew sow swell forget hide beat bite tread'.split())
def ing(b):
    if b in('lie',):return 'lying'
    if b.endswith('ee') or b in('be',):return b+'ing'
    if b.endswith('e'):return b[:-1]+'ing'
    if re.search(r'[^aeiou][aeiou][bdgmnpt]$',b) and b!='broadcast' or b in('quit',):return b+b[-1]+'ing'
    return b+'ing'
def sform(b):return b+'es' if re.search(r'(o|ch|sh|ss|x)$',b) else b[:-1]+'ies' if re.search(r'[^aeiou]y$',b) else b+'s'
NOB=set('beat spit'.split())
AUX=set(MODAL+AIDE+"please let made 'll".split())
def auto(verbe,forme,avant,k,ix=''):
    v=IR[verbe];b,p,t=v['f'];p=p.split(', ')[0];d=(ed(b),'d') if b not in NOED else None
    mot=re.sub(r"[^A-Za-z']",'',avant.split()[-1]) if avant.split() else ''
    if forme==2:c=([(t,'t')] if t not in(p,b) and b not in NOT2 else [])+([d,(b,'b')] if k%2 else [(b,'b'),d])+[(sform(b),'s'),(ing(b),'i')]
    elif forme==3:c=([(p,'p')] if p!=t and b not in NOP3 else [])+([d,(b,'b')] if k%2 else [(b,'b'),d])+[(ing(b),'i'),(sform(b),'s')]
    elif ix!='Never' and ix.split()[0].lower() not in AUX:c=[(sform(b),'s'),(ing(b),'i')]   # présent tout simple : la 2e forme se défendrait
    else:c=([(p,'p')] if p!=b else [])+([('to '+b,'o')] if mot.lower() in MODAL and k%2 else [])+([(t,'t')] if t not in(p,b) else [])+[(sform(b),'s'),d,(ing(b),'i')]
    if verbe in NOB and forme>1:c=[z for z in c if z and z[0]!=b]
    bon={1:b,2:p,3:t}[forme];w=[]
    for z in c:
        if z and z[0]!=bon and z[0] not in [q[0] for q in w]:w.append(z)
    return w[:2]
CODES=set('b p t d s S i o h a n c m q a2 x l'.split())
def phrase(l,k,verbe=None,ex=None):
    err=[];plus=l[0]=='+';l=l.lstrip('+');m=re.match(r'^([0123]) (.+?) = (.+?) # (.+?) @ (.+)$',l)
    if not m:return None,['illisible '+l]
    fo=int(m[1]);p=m[2].split(' / ');s=p[0];a=re.search(r'\[(.+?)\]',s)[1];e=re.sub(r'\[.+?\]','___',s);ix=m[4];cons=''
    if fo==0:cons,ix=[z.strip() for z in ix.split(' ~ ')]
    if len(p)==3:w=[tuple(z.rsplit(':',1)) for z in p[1:]]
    else:
        assert len(p)==1,l
        v=verbe or base(a,fo)
        if not v:return None,['verbe inconnu '+l]
        w=auto(v,fo,e.split('___')[0],k,ix)
    w=[[z.strip(),c] for z,c in w]
    if len({a,*[z for z,_ in w]})!=3:err.append('réponses en double : '+l+str(w))
    full=e.replace('___',a)
    if ix not in full:err.append(f'indice « {ix} » absent : {l}')
    for z,c in w:
        if c not in CODES and not(ex and c in ex):err.append('code '+c+' '+l)
        if fo and c in 'pbt' and c!='p' and 0:pass
    vb=verbe or (base(a,fo) if fo else None)
    d=dict(e=typo(e),a=typo(a),w=[[typo(z),c] for z,c in w],f=typo(m[3]),s=m[5].strip(),o=fo,ix=typo(ix))
    if cons:d['cs']=typo(cons)
    if vb:d['v']=vb
    if plus:
        if fo!=2:err.append('+ sur une autre forme '+l)
        suj,reste=[z.strip() for z in e.split('___')]
        sj=suj if re.match(r"(I|Max|Nora|Sam|Ravi|Mrs|Ms)\b",suj) else suj
        if suj.startswith('Yesterday '):sj=suj[10:];av='Yesterday '
        else:av=''
        if not av and not re.match(r"(I|Max|Nora|Sam|Ravi|Mrs|Ms)\b",sj):bas=sj[0].lower()+sj[1:]
        else:bas=sj
        fin=reste.rstrip('.');b=(vb or a)
        if vb=='be':
            q=a.capitalize()
            d['ng']=[f"{av}{sj} {a}n't {fin}.",[f"{av}{sj} didn't be {fin}.",'be'],[f"{av}{sj} didn't {a} {fin}.",'be']]
            d['qu']=[f"{q} {bas} {fin}?",[f"Did {bas} be {fin}?",'be'],[f"Did {bas} {a} {fin}?",'be']]
        else:
            quand=f' yesterday' if av else ''
            d['ng']=[f"{av}{sj} didn't {b} {fin}.",[f"{av}{sj} didn't {a} {fin}." if a!=b else f"{av}{sj} didn't {b}s {fin}.",'dp' if a!=b else 'ds'],[f"{av}{sj} not {a} {fin}.",'no']]
            d['qu']=[f"Did {bas} {b} {fin}{quand}?",[f"Did {bas} {a} {fin}{quand}?" if a!=b else f"Did {bas} {b}s {fin}{quand}?",'dp' if a!=b else 'ds'],[f"{a.capitalize()} {bas} {fin}{quand}?",'inv']]
        for z in('ng','qu'):d[z]=[typo(d[z][0]),*[[typo(x),c] for x,c in d[z][1:]]]
    return d,err
def triple(l,vb):
    en,fr=l.rsplit(' = ',1);en=en.split(' / ');fr=fr.split(' / ');v=IR[vb];o=[]
    assert len(en)==len(fr)==3,l
    for i,(z,f) in enumerate(zip(en,fr),1):
        a=re.search(r'\[(.+?)\]',z)[1];o.append(dict(e=typo(re.sub(r'\[.+?\]','___',z)),a=a,f=typo(f)))
    return o
def verbes():
    out=[];err=[]
    for f in sorted(glob.glob(ICI+'/verbes/*.txt')):
        n=None
        for l in open(f):
            l=l.rstrip('\n')
            if not l or l[0]=='#':continue
            if l[0]=='@':
                n=dict(id='vb_'+l[1:],v=l[1:],s='',x=[],t=[]);out.append(n);assert n['v'] in IR;continue
            if l.startswith('s: '):n['s']=l[3:]
            elif l.startswith('t: '):n['t'].append(triple(l[3:],n['v']))
            else:
                d,e=phrase(l,len(n['x']),n['v']);err+=[n['id']+' '+z for z in e]
                if d:n['x'].append(d)
        
    for n in out:
        if len(n['x'])!=(24 if IR[n['v']]['ess'] else 10):err.append(f"{n['id']} {len(n['x'])} phrases")
        if not any('ng' in x for x in n['x']) or not n['t']:err.append(n['id']+' + ou t manquant')
        if [x['o'] for x in n['x'][:3]]!=[2,3,1]:err.append(n['id']+' exemples')
        c=collections.Counter(x['o'] for x in n['x'])
        if min(c.values())<(7 if IR[n['v']]['ess'] else 2):err.append(n['id']+str(c))
    return out,err
def points():
    out=[];err=[]
    for f in sorted(glob.glob(ICI+'/formes/*.txt')):
        n=None
        for l in open(f):
            l=l.rstrip('\n')
            if not l or l[0]=='#':continue
            if l[0]=='@':n=dict(id=l[1:],t='',p='',k='',f=[],r=[],e={},x=[]);out.append(n);continue
            m=re.match(r'^(\w+): (.*)$',l)
            if m and not re.match(r'^\d ',l):
                c,v=m[1],m[2]
                if c=='T':n['t']=typo(v)
                elif c=='P':n['p']=typo(v)
                elif c=='k':n['k']=typo(v)
                elif c=='F':n['f']=[[typo(y.strip()) for y in z.split('=',1)] for z in v.split(' ; ')]
                elif c=='r':p=[y.strip() for y in v.split(' > ')];assert len(p)==3,l;n['r'].append([typo(p[0]),typo(p[1]),p[2]]+([1] if re.search('[«éà]|sans',p[0]) else []))
                else:n['e'][c]=typo(v)
            else:n['x'].append(l)
    for n in out:
        L=n['x'];n['x']=[]
        for k,l in enumerate(L):
            d,e=phrase(l,k,None,n['e']) if True else None;err+=[n['id']+' '+z for z in e]
            if d:n['x'].append(d)
        if len(n['x'])!=40:err.append(f"{n['id']} {len(n['x'])} phrases")
        dv=[x.get('v') or x['a'] for x in n['x']];c=collections.Counter(dv)
        print(n['id'],'verbes différents',len(c),[z for z in c.most_common(4)])
    return out,err
def mots(seul=None):
    TH=[];cur=None
    for l in open(ICI+'/mots.txt'):
        l=l.rstrip('\n')
        if not l or l[0]=='#':continue
        if l[0]=='@':cur=l[2:];TH.append([cur,[]]);continue
        p=l.split('|');TH[-1][1].append(dict(lv=p[0],en=typo(p[1]),fr=typo(p[2]),ty=p[3] if len(p)>3 else '',th=cur))
    # un mot de chaque thème par jour
    L=[t[1][j] for j in range(30) for t in TH]
    P={};err=[]
    for f in [ICI+'/mots_phrases/01.txt']:
        n=None
        for l in open(f):
            l=l.rstrip('\n')
            if not l or l[0]=='#':continue
            if l[0]=='@':n=dict(x=[]);P[typo(l[1:])]=n;continue
            m=re.match(r'^([scdnq]): (.*)$',l)
            if m:
                c,v=m[1],m[2]
                if c=='c':n['c']=[typo(z.strip()) if i else z.strip() for i,z in enumerate(v.split(' > '))];assert len(n['c'])==3,l
                elif c=='d':n['d']=[typo(z.strip()) for z in v.split(' ; ')]
                elif c=='q':a,b=v.split(' ',1);n['q']=[a,typo(b)]
                else:n[c]=typo(v) if c=='n' else v
                continue
            m=re.match(r'^(.+?) = (.+?) @ (.+)$',l)
            if not m:err.append('mot illisible '+l);continue
            p=m[1].split(' / ');a=re.search(r'\[(.+?)\]',p[0])[1]
            w=[z.split(':',1) for z in p[1:]]
            if len(w)!=2:err.append('erreurs '+l)
            n['x'].append(dict(e=typo(re.sub(r'\[.+?\]','___',p[0])),a=typo(a),w=[[typo(x.strip()),'x',typo(y.strip())] for x,y in w],f=typo(m[2]),s=m[3].strip()))
    en={m['en']:m for m in L}
    for k,n in P.items():
        if k not in en:err.append('mot absent de la liste '+k);continue
        if len(n['x'])!=3:err.append(k+' phrases')
        en[k].update(n);en[k]['id']='vo_'+re.sub(r'[^a-z]+','_',k.lower().replace('’','')).strip('_')
    return L,err
if __name__=='__main__':
    A,e1=verbes();B,e2=points();C,e3=mots();E=e1+e2+e3
    print(len(A),'verbes',sum(len(n['x']) for n in A),'|',len(B),'points',sum(len(n['x']) for n in B),'|',sum(1 for m in C if 'x' in m),'mots');print('\n'.join(E) or 'forme ok')
    X=[(n['id'],k,x) for n in A+B for k,x in enumerate(n['x'])]
    c=collections.Counter(x['e'].replace('___',x['a']) for _,_,x in X);print('phrases en double',[z for z,q in c.items() if q>1])
    if len(sys.argv)>1 and sys.argv[1]=='quiz':
        random.seed(11)
        for i,k,x in X+[(m['id'],k,x) for m in C if 'x' in m for k,x in enumerate(m['x'])]:
            o=[x['a']]+[w[0] for w in x['w']];random.shuffle(o);print(f"{i}-{k} {x['e'].replace('___','…')} ({x['f']}) A {o[0]} | B {o[1]} | C {o[2]}")
