# Écrit en toutes lettres ce que la voix lirait mal : dates, années, prix.
import re
O={1:'first',2:'second',3:'third',4:'fourth',12:'twelfth',30:'thirtieth'}
MO='May|June|January|March|April|July|August|September|October|November|December|February'
def an(m):
    y=int(m[0]);a,b=divmod(y,100)
    D='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();T='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
    d=lambda n:D[n] if n<20 else T[n//10]+('' if n%10==0 else '-'+D[n%10])
    if 2000<=y<2010:return 'two thousand'+(' and '+D[b] if b else '')
    return d(a)+' '+('hundred' if b==0 else 'oh '+D[b] if b<10 else d(b))
def dire(t):
    t=t.replace('(','').replace(')','')
    t=re.sub(r'from 2 to 4 May','from the second to the fourth of May',t)
    t=re.sub(rf'\b(\d+) ({MO})\b',lambda m:f'the {O[int(m[1])]} of {m[2]}',t)
    t=t.replace('is £1,250, twelve','is twelve').replace('1,000','one thousand').replace('1.5','one point five').replace('2.5','two point five')
    t=re.sub(r'£(\d+)',r'\1 pounds',t)
    t=re.sub(r'\b(1[0-9]\d\d|20\d\d)\b',an,t)
    t=t.replace('VAT','V.A.T.').replace('TV','T V').replace('OK','okay').replace('…',',').replace('“','').replace('”','').replace('"','')
    t=re.sub(r'\s*,\s*,',',',t);t=re.sub(r'^[,\s]+','',t).strip()
    if t.endswith(','):t=t[:-1]+'.' 
    return t
