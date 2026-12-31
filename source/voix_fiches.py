# Voix des fiches. KOK=… CLIPS=… python3 source/voix_fiches.py : enregistre les phrases manquantes, un mp3 par fiche (audio/f_….mp3), repères ajoutés à voix.js.
import json,sys,os,hashlib,subprocess,collections,numpy as np,soundfile as sf
from dire import dire
ICI=os.path.dirname(os.path.abspath(__file__));KOK=os.environ.get('KOK',ICI);CL=os.environ.get('CLIPS',ICI+'/clips');os.makedirs(CL,exist_ok=True)
h=lambda v,t:hashlib.sha1((v+t).encode()).hexdigest()[:16];G=collections.OrderedDict();K=None;SR=24000
for a,k,v,t in json.load(open(ICI+'/liste_fiches.json')):
    t=dire(t);f=f'{CL}/{h(v,t)}.npy';G.setdefault(a,[]).append((k,h(v,t)))
    if os.path.exists(f):continue
    if K is None:
        from kokoro_onnx import Kokoro
        K=Kokoro(KOK+'/kokoro.onnx',KOK+'/voices.bin')
    a_,sr=K.create(t,voice={'E':'bf_emma','G':'bm_george'}[v],speed=.93,lang='en-gb')
    z=np.where(np.abs(a_)>.012)[0];a_=a_[max(0,z[0]-900):z[-1]+2400];np.save(f,(a_/np.abs(a_).max()*.85*32767).astype('int16'))
P=ICI+'/../voix.js';tete,V=open(P).read().split('const VOIX = ');V=json.loads(V.rstrip(';\n'))
for n,l in G.items():
    s=hashlib.sha1(('mp3-40'+''.join(k+c for k,c in l)).encode()).hexdigest()[:8];f=f'{ICI}/../audio/{n}.mp3'
    if n in V and V[n]['v']==s and os.path.exists(f):continue
    b=[np.zeros(int(.12*SR),'int16')];t=.12;T={}
    for k,c in l:a=np.load(f'{CL}/{c}.npy');T[k]=[round(t-.03,2),round(t+len(a)/SR+.05,2)];b+=[a,np.zeros(int(.25*SR),'int16')];t+=len(a)/SR+.25
    sf.write('/tmp/c.wav',np.concatenate(b),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/c.wav','-ac','1','-b:a','40k',f],check=True);V[n]=dict(v=s,o=os.path.getsize(f),t=T)
open(P,'w').write(tete+'const VOIX = '+json.dumps(V,separators=(',',':'))+';\n');print(len(G),'fiches avec voix')
