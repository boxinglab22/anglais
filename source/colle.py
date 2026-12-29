# Assemble les clips en un mp3 par notion et écrit voix.js. « partiel » : saute les notions incomplètes.
import json,sys,os,hashlib,subprocess,collections,numpy as np,soundfile as sf
from dire import dire
ICI=os.path.dirname(os.path.abspath(__file__))
h=lambda v,t:hashlib.sha1((v+t).encode()).hexdigest()[:16]
G=collections.OrderedDict()
for n,k,v,t in json.load(open(ICI+'/liste.json')):G.setdefault(n,[]).append((k,h(v,dire(t))))
A=ICI+'/../audio';os.makedirs(A,exist_ok=True)
try:V=json.loads(open(ICI+'/../voix.js').read().split('const VOIX = ')[1].rstrip(';\n'))
except Exception:V={}
out={};SR=24000
for n,l in G.items():
    if not all(os.path.exists(f'{ICI}/clips/{c}.npy') for _,c in l):continue
    s=hashlib.sha1(('mp3-40'+''.join(k+c for k,c in l)).encode()).hexdigest()[:8]
    if n in V and V[n]['v']==s and os.path.exists(f'{A}/{n}.mp3'):out[n]=V[n];continue
    b=[np.zeros(int(.12*SR),'int16')];t=.12;T={}
    for k,c in l:
        a=np.load(f'{ICI}/clips/{c}.npy');T[k]=[round(t-.03,2),round(t+len(a)/SR+.05,2)];b+=[a,np.zeros(int(.25*SR),'int16')];t+=len(a)/SR+.25
    sf.write('/tmp/c.wav',np.concatenate(b),SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/c.wav','-ac','1','-b:a','40k',f'{A}/{n}.mp3'],check=True)
    out[n]=dict(v=s,o=os.path.getsize(f'{A}/{n}.mp3'),t=T)
open(ICI+'/../voix.js','w').write('// Voix Kokoro, bf_emma et bm_george, anglais britannique, vitesse 0,93. Par notion : version, octets, repères [début, fin] en secondes.\nconst VOIX = '+json.dumps(out,separators=(',',':'))+';\n')
print(len(out),'sur',len(G),'notions',round(sum(x['o'] for x in out.values())/1e6,1),'Mo')
