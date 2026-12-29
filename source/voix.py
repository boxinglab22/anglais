# Voix Kokoro (kokoro-onnx, avec kokoro.onnx et voices.bin à côté). python3 voix.py i n : fait la part i sur n, reprend là où il s'est arrêté.
import json,sys,os,hashlib,numpy as np,time
os.environ['OMP_NUM_THREADS']='1'
import onnxruntime as rt
from kokoro_onnx import Kokoro
from dire import dire
i,n=int(sys.argv[1]),int(sys.argv[2])
o=rt.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
k=Kokoro.from_session(rt.InferenceSession('kokoro.onnx',o,providers=['CPUExecutionProvider']),'voices.bin')
VO={'E':'bf_emma','G':'bm_george'};os.makedirs('clips',exist_ok=True)
h=lambda v,t:hashlib.sha1((v+t).encode()).hexdigest()[:16]
L=sorted({(v,dire(t)) for a,b,v,t in json.load(open('liste.json'))})
t0=time.time();c=0
for v,t in L[i::n]:
    f=f'clips/{h(v,t)}.npy'
    if os.path.exists(f):continue
    a,sr=k.create(t,voice=VO[v],speed=.93,lang='en-gb')
    z=np.where(np.abs(a)>.012)[0];a=a[max(0,z[0]-900):z[-1]+2400];a=a/np.abs(a).max()*.85
    np.save(f+'.tmp.npy',(a*32767).astype('int16'));os.replace(f+'.tmp.npy',f);c+=1
    if c%50==0:print(c,round(time.time()-t0),flush=True)
print('fini',c)
