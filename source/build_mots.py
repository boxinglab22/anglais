"""Fabrique mots.js et la liste des voix du vocabulaire."""
from lire_mots import *
def main():
    L,err=lire();assert not err,err[:8];err=compose(L);assert not err,err[:8]
    TH=[]
    for m in L:
        if m['th'] not in TH:TH.append(m['th'])
    V=[];out=[]
    for i,m in enumerate(L):
        V.append([m['id'],'m','EG'[i%2],m['en'].replace('can’t afford','I can’t afford it.')])
        o=dict(i=m['id'],n=m['en'],f=m['fr'],l=NIV[m['lv']],t=TH.index(m['th']),s=m['s'])
        if m.get('ty'):o['y']=m['ty']
        X=[]
        for k,x in enumerate(m['x']):
            V.append([m['id'],str(k),('G' if m['q'][0] in('nora','webb') else 'E') if k==0 and 'q' in m else 'EG'[(i+k)%2],x['e'].replace('___',x['a'])])
            y=[x['e'],x['a'],x['f'],x['w'] if 'g' in x else [[a,t] for a,c,t in x['w']]]
            if x['s']!=m['s']:y.append(x['s'])
            X.append(y)
        o['x']=X
        if 'q' in m:V.append([m['id'],'q0','E' if m['q'][0] in('nora','webb') else 'G',m['q'][1]]);o.update(c=m['c'],d=m['d'],k=m['n'],q=m['q'])
        else:o['d']=m['dq']
        out.append(o)
    j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    js='''// Vocabulaire. Fichier produit par source/build_mots.py.
// i id, n anglais, f français, l niveau, t thème, s dessin, x phrases [phrase, réponse, français, mauvaises réponses, dessin], d mauvais sens (texte ou numéro d'un autre mot)
const THEMES='''+j(TH)+''';
const MOTS=[
'''+',\n'.join(map(j,out))+'''
];
MOTS.forEach(m=>{m.en=m.n;m.fr=m.f;m.lv=['A2','B1','B2','C1'][m.l];m.id=m.i;const de=j=>typeof j==='number'?MOTS[j].f:j,Q=(a,f)=>`« ${a[0].toUpperCase()+a.slice(1)} » va avec « ${f.replace(/\\.$/,'')} ».`;
  NEUF.push({id:m.i,lv:'Mots',nv:m.l,t:m.n,p:m.f,k:m.k||m.n[0].toUpperCase()+m.n.slice(1)+' : '+m.f,f:[],r:[],e:{},g:[],s:{},im:m.s,d:m.d.map(de),i:m.c?[0,...m.c]:null,x:m.x.map(([e,a,f,w,s])=>({e,a,f,s:s||m.s,w:w.map(([b,j])=>[b,'x',null,typeof j==='number'?Q(b,MOTS[j].f):j])})),q:m.q?[[0,...m.q]]:[]})});
'''
    open(ICI+'/../mots.js','w').write(js);json.dump(V,open(ICI+'/liste_mots.json','w'),ensure_ascii=False)
    print(len(L),'mots',len(V),'voix',len(js)//1024,'Ko')
main()
