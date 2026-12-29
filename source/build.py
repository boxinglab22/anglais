"""Assemble les lots et les 192 anciennes phrases dans content.js, et prépare la liste des voix."""
import glob
from lire import *
FR='ad7 0,wa7 0,dl5 1,pr12 2,ar2 0,no2 0,no6 0,co1 0,ad1 0,pr1 0,ve1 0,ti2 2,ig6 0,ig7 0,ig8 0,ig9 0,pa1 0,wa1 0,re1 2,re2 0,co7 0,ad12 0,ad12 2,ve3 2,ve6 0,li3 0,pp11 2,pp12 1,pp13 2,fu6 2,fu8 0,ig12 0,pa4 0,pa7 2,re6 0,re8 2,co5 2,no14 0,pr12 0,fa2 1,fa2 2,if8 2,mo14 0,ig13 0,ig14 0,wa6 0,re10 0,no15 0,no15 2,ad20 0,em5 2,dl2 0,dl2 1,dl6 0'
FR={tuple(x.split()) for x in FR.split(',')}
NV={('re7','2'),('em4','2'),('dl3','2'),('nb1','4')}
CH={'pp':'Le passé','pn':'Le présent','fu':'Le futur','fs':'Depuis','if':'Avec des si','mo':'Devoir, pouvoir','ig':'-ing ou to','ar':'Les articles','pa':'Le passif','wa':'Vouloir que, faire que','ti':'Quand, dès que','pr':'Les prépositions','qu':'Questions et réponses','co':'Les quantités','no':'Noms et pronoms','ad':'Adjectifs et adverbes','ve':'Les verbes à ne pas confondre','nb':'Nombres et dates','li':'Relier les idées','re':'Les relatives','fa':'Les faux amis','dr':'Le discours rapporté','em':'Insister, nuancer','dl':'Le droit des contrats','ba':'Les bases'}
def typo(s):
    s=re.sub(r"'",'’',s)
    s=re.sub(r'"([^"]*)"',r'“\1”',s)
    return s
# Les mots simples d'abord, puis le terme : même règle que pour les formes du verbe.
def clair(s):
    if not re.search(r'\(prétérit\)|\(participe passé\)',s):
        s=re.sub(r"\+ (le )?participe( passé)?",'+ 3e forme',s)
        s=re.sub(r"\b([Ll])e participe passé",lambda m:m[1]+'a 3e forme (participe passé)',s,count=1)
        s=re.sub(r"\b([Ll])e participe( passé)?(?! passé\))",lambda m:m[1]+'a 3e forme',s)
        s=re.sub(r"\bdu participe( passé)?",'de la 3e forme',s);s=re.sub(r"\bau participe( passé)?",'à la 3e forme',s)
        s=re.sub(r"\bAu prétérit",'Au passé terminé (prétérit)',s,count=1);s=re.sub(r"\bau prétérit",'au passé terminé (prétérit)',s,count=1);s=re.sub(r"\ble prétérit",'le passé terminé (prétérit)',s,count=1)
    s=re.sub(r"\bla base verbale",'la forme de base',s);s=re.sub(r"\b([Ll])e verbe nu\b",lambda m:m[1]+'a forme de base',s);s=re.sub(r"\+ verbe nu\b",'+ forme de base',s);s=re.sub(r"\bverbe nu\b",'forme de base',s)
    s=re.sub(r"\b(est|un|au|\+)( singulier)? indénombrable",lambda m:{'est':'est un mot qui ne se compte pas','un':'un mot qui ne se compte pas','au':'au singulier, quand ça ne se compte pas','+':'+ mot qui ne se compte pas'}[m[1]],s);s=s.replace('indénombrable','qui ne se compte pas')
    s=s.replace('suivi du forme','suivi de la forme').replace('C\'est la forme de la 3e forme','C\'est la 3e forme').replace('singulier qui ne se compte pas','singulier, quand ça ne se compte pas').replace('+ qui ne se compte pas','+ ce qui ne se compte pas').replace('je, puis du forme','puis la forme')
    s=s.replace('forme de base tout seul','forme de base toute seule').replace('ne se compte pas ou prix','ne se compte pas, ou un prix')
    s=re.sub(r'\bdu forme','de la forme',s);s=re.sub(r'\bau forme','à la forme',s);s=re.sub(r'\ble forme','la forme',s)
    s=re.sub(r"\b(après|sur) l'auxiliaire",r"\1 le petit verbe (auxiliaire)",s)
    return s
def main():
    PR=dict(l.rstrip().split(' ',1) for l in open(ICI+'/scenes.txt') if l.strip() and l[0]!='#')
    N={}
    for f in sorted(glob.glob(ICI+'/lots/??.txt')):
        L,err=lire(f);assert not err,err
        for n in L:assert n['id'] not in N;N[n['id']]=n
    out=[];V=[];tot=0
    chs={}
    for i,t in T.items():chs.setdefault(re.match('[a-z]+',i)[0],[]).append(i)
    assert set(chs)<=set(CH),set(chs)-set(CH)
    for l in T.values():
        lv,i,t,p=l[:4];n=N[i];ch=re.match('[a-z]+',i)[0];old=i in ON
        er=ON[i][0]['er'] if old else {}
        X=[]
        for k,x in enumerate(phrases(n)):
            x=dict(x);w=[list(z) for z in x['w']]
            if i=='wa3' and k==0:w[0][0]='will not smoke'
            y=dict(e=typo(x['e']),a=typo(x['a']),w=[[typo(a),c] for a,c in w],f=typo(x['f']),s=int(n['o'][k]) if old and k<6 else int(n['x'][k-(6 if old else 0)]['s']))
            t_=None if old and k<6 else n['x'][k-(6 if old else 0)]['t']
            if t_:y['t']=[typo(z) for z in t_]
            X.append(y)
        assert len(X)==12
        tot+=12
        sc={k:v for k,v in n['s'].items()}
        for k,y in enumerate(X):
            u=PR.pop(f'{i}-{k}',None)
            if not u:continue
            m=re.search(r'\s*\|(tl|b) .*$',re.sub(r'\s*\|w .*$','',sc[str(y['s'])]))
            sc[f'p{k}']=u+(m[0] if m and '|' not in u else '');y['s']=f'p{k}'
        R=[]
        for k,r in enumerate(n['r']):
            fr=(i,str(k)) in FR
            R.append([typo(r[0]),typo(clair(r[1])),r[2]]+([1] if fr or not r[0] else []))
            if r[0] and not fr and (i,f'{k}') not in NV:V.append([i,f'r{k}','G' if (tot//12+k)%2 else 'E',r[0].replace('*','')])
        per={q[0]:q[1] for q in n['q']}
        for k,x in enumerate(phrases(n)):
            v='EG'[(tot//12+k)%2]
            if k in per:v='G' if per[k] in('nora','webb') else 'E'
            V.append([i,str(k),v,re.sub(r'\s+([,.;:?!])',r'\1',x['e'].replace('___',x['a']))])
        for k,q in enumerate(n['q']):V.append([i,f'q{k}','E' if q[1] in('nora','webb') else 'G',q[2]])
        out.append(dict(id=i,lv=lv,t=typo(t),p=typo(p),k=typo(clair(n['k'])),f=[[typo(z) for z in y] for y in n['f']],r=R,e={c:typo(clair(v)) for c,v in n['e'].items()},g=[c for c in n['e'] if c in er],s=sc,x=X,i=[n['i'][0],n['i'][1],typo(n['i'][2]),typo(n['i'][3])],q=[[a,b,typo(c)] for a,b,c in n['q']]))
    assert not PR,PR
    ERN={c['id']:{k:typo(v[0]) for k,v in c['er'].items()} for c in OLD}
    js='// Base de grammaire : 286 notions, 12 phrases chacune. Fichier produit par source/build.py à partir des lots.\nconst CH='+json.dumps(CH,ensure_ascii=False)+';\nconst ERN='+json.dumps(ERN,ensure_ascii=False)+';\nconst N=[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n];\n'
    open(ICI+'/../content.js','w').write(js)
    json.dump(V,open(ICI+'/liste.json','w'),ensure_ascii=False)
    print(len(out),'notions',tot,'phrases',len(V),'voix',len(js)//1024,'Ko')
    return out,V
if __name__=='__main__':main()
