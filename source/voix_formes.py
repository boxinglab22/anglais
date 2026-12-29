# Voix des contenus nouveaux. python3 voix_formes.py i n : part i sur n. python3 voix_formes.py colle : un mp3 par notion, repères ajoutés à voix.js.
import json,sys,os,hashlib,subprocess,collections,re,numpy as np
from dire import dire
ICI=os.path.dirname(os.path.abspath(__file__));L=[(a,b,v,('#' if '#' in t else '')+(dire(t) if '#' not in t else t)) for f in ('formes','nouv','mots') for a,b,v,t in json.load(open(f'{ICI}/liste_{f}.json'))]
L=[(a,b,v,t.replace('I read your message ten','I red your message ten')) for a,b,v,t in L]
h=lambda v,t:hashlib.sha1((v+t).encode()).hexdigest()[:16];os.makedirs(ICI+'/clips',exist_ok=True)
if sys.argv[1]!='colle':
    os.environ['OMP_NUM_THREADS']='1'
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    i,n=int(sys.argv[1]),int(sys.argv[2]);o=rt.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
    k=Kokoro.from_session(rt.InferenceSession(ICI+'/kokoro.onnx',o,providers=['CPUExecutionProvider']),ICI+'/voices.bin')
    VO={'E':'bf_emma','G':'bm_george'};c=0
    for v,t in list(dict.fromkeys((v,t) for _,_,v,t in L))[i::n]:
        f=f'{ICI}/clips/{h(v,t)}.npy'
        if os.path.exists(f):continue
        if '#' in t:a,sr=k.create('wˈaɪnd, wˈaʊnd, wˈaʊnd.',voice=VO[v],speed=.93,lang='en-gb',is_phonemes=True)
        else:a,sr=k.create(t if t[-1] in '.?!”' else t+'.',voice=VO[v],speed=.93 if ',' not in t or len(t)>40 else .85,lang='en-gb')
        z=np.where(np.abs(a)>.012)[0];a=a[max(0,z[0]-900):z[-1]+2400];a=a/np.abs(a).max()*.85
        np.save(f+'.tmp.npy',(a*32767).astype('int16'));os.replace(f+'.tmp.npy',f);c+=1
        if c%50==0:print(c,flush=True)
    print('fini',c)
else:
    import soundfile as sf
    G=collections.OrderedDict()
    for a,b,v,t in L:G.setdefault(a,[]).append((b,h(v,t)))
    P=ICI+'/../voix.js';s=open(P).read();tete,V=s.split('const VOIX = ');V=json.loads(V.rstrip(';\n'));SR=24000;tot=0;manque=0
    for n,l in G.items():
        if any(not os.path.exists(f'{ICI}/clips/{c}.npy') for _,c in l):manque+=1;continue
        s=hashlib.sha1(('mp3-40'+''.join(k+c for k,c in l)).encode()).hexdigest()[:8]
        b=[np.zeros(int(.12*SR),'int16')];t=.12;T={}
        for k,c in l:
            a=np.load(f'{ICI}/clips/{c}.npy');T[k]=[round(t-.03,2),round(t+len(a)/SR+.05,2)];b+=[a,np.zeros(int(.25*SR),'int16')];t+=len(a)/SR+.25
        f=f'{ICI}/../audio/{n}.mp3'
        if not(n in V and V[n]['v']==s and os.path.exists(f)):
            sf.write('/tmp/c.wav',np.concatenate(b),SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/c.wav','-ac','1','-b:a','40k',f],check=True)
        V[n]=dict(v=s,o=os.path.getsize(f),t=T);tot+=V[n]['o']
    open(P,'w').write(tete+'const VOIX = '+json.dumps(V,separators=(',',':'))+';\n');print(len(G)-manque,'fichiers, encore',manque,'à enregistrer',round(tot/1e6,1),'Mo')
