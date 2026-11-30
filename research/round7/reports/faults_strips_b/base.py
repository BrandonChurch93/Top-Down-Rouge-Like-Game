import numpy as np, glob, os
from PIL import Image
def load(p): return np.asarray(Image.open(p).convert('RGB').resize((1100,619),Image.LANCZOS),float)
def border(a,b,w=16):
    m=np.zeros(a.shape[:2],bool); m[:w]=m[-w:]=True; m[:,:w]=m[:,-w:]=True
    return float(np.abs(a-b)[m].mean())
for t in 'AT73-2 AT75-2 AT77-2 AT78-1 AT79-2 AT80-1 AT81-1 AT82-1 AT82-2 AT83-1 AT85-1'.split():
    fs=sorted(f for f in glob.glob(f'/tmp/dk_clean/{t}/m*.jpg'))
    a=load(f'/tmp/dk_clean/{t}/m1.jpg')
    print(t,' '.join(f"{os.path.basename(f)[:-4]}={border(a,load(f)):.1f}" for f in fs if not f.endswith('/m1.jpg')))
