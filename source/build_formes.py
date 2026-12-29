"""Fabrique formes.js (verbes, points, notions à venir) et la liste des voix nouvelles."""
from lire_formes import *
import dire as DD
def main():
    A,e1=verbes();B,e2=points();assert not e1+e2,(e1+e2)[:5]
    V=[];out=[]
    # voix parlées : mots que la synthèse lit mal, remplacés par un homophone
    PARLE={'read':['read','red','red'],'tear':['tare','tore','torn'],'wind':['whined','#waʊnd','#waʊnd'],'be':['be','was, were','been']}
    def px(x):
        y=dict(e=x['e'],a=x['a'],w=x['w'],f=x['f'],s=x['s'],o=x['o'],ix=x['ix'])
        if 'v' in x:y['vb']=x['v']
        for c in('cs','ng','qu'):
            if c in x:y[c]=x[c]
        return y
    for i,n in enumerate(B):
        for k,r in enumerate(n['r']):
            if len(r)==3 and r[0]:V.append([n['id'],f'r{k}','EG'[(i+k)%2],r[0].replace('*','')])
        for k,x in enumerate(n['x']):V.append([n['id'],str(k),'EG'[(i+k)%2],x['e'].replace('___',x['a'])])
        out.append(dict(id=n['id'],lv='Formes',t=n['t'],p=n['p'],k=n['k'],f=n['f'],r=n['r'],e=n['e'],g=[],s={},x=[px(x) for x in n['x']],i=None,q=[]))
    for i,n in enumerate(A):
        v=IR[n['v']]
        for k,x in enumerate(n['x']):
            q='EG'[(i+k)%2];V.append([n['id'],str(k),q,x['e'].replace('___',x['a'])])
            if 'ng' in x:V.append([n['id'],f'n{k}',q,x['ng'][0]]);V.append([n['id'],f'i{k}',q,x['qu'][0]])
        for j,t in enumerate(n['t']):
            for m,z in enumerate(t):V.append([n['id'],f't{j}{m}','EG'[(i+j)%2],z['e'].replace('___',z['a'])])
        out.append(dict(id=n['id'],lv='Verbes',t=', '.join(v['f']),p=v['tr'],k=', '.join(v['f']),f=[],r=[],e={},g=[],s={},im=n['s'],x=[px(x) for x in n['x']],tr=n['t'],i=None,q=[],v=n['v']))
    for j,v in enumerate(VL):V.append([f'formes{j//40+1}',v['id'],'EG'[j%2],', '.join(PARLE.get(v['id'],[z.replace(', ',', ') for z in v['f']]))])
    AV=[l.rstrip('\n').split('\t') for l in open(ICI+'/avenir.txt') if l.strip() and l[0]!='#']
    VJ=[[v['id'],v['f'][0],v['f'][1],v['f'][2],v['tr'],v['n'],v['fam'],v['ess']] for v in VL]
    j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    js='// Verbes irréguliers, points sur les formes. Fichier produit par source/build_formes.py.\n// VERBES : id, 1re, 2e et 3e formes, traduction, piège, famille (1 identiques, 2 deux identiques, 3 différentes, 4 à part), essentiel\nconst VERBES='+j(VJ)+';\nconst NEUF=[\n'+',\n'.join(j(o) for o in out)+'\n];\n// notions prévues, pas encore écrites : niveau, id, titre, piège\nconst AVENIR='+j([[typo(z) for z in a] for a in AV])+';\n'
    open(ICI+'/../formes.js','w').write(js);json.dump(V,open(ICI+'/liste_formes.json','w'),ensure_ascii=False)
    # trois exercices au moins par phrase : contrôle de longueur
    print(len(out),'notions nouvelles',len(V),'voix',len(js)//1024,'Ko')
main()
