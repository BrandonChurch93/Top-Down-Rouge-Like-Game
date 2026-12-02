"""pin.py key spec...   spec = r:x0:x1:y0:y1 (mean luminance of each row y0..y1 across x0..x1)  |  c:y0:y1:x0:x1 (each column x0..x1 across rows y0..y1)
 | Lr:x0:x1:y0:y1 / Dr:... ink fraction per row (light / dark ink) | Lc:y0:y1:x0:x1 / Dc ink fraction per column.
An aid to pin, to the pixel, an edge I already saw on a ruler crop. Not a detector: I read the sequence myself."""
import sys; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image
import numpy as np
key=sys.argv[1]; A=np.asarray(Image.open(R[key]).convert('L'),dtype=float)
for sp in sys.argv[2:]:
    p=sp.split(':'); k=p[0]; a,b,c,d=[int(v) for v in p[1:5]]
    if k[-1]=='r': box=A[c:d,a:b]; ax=1; o=c
    else: box=A[a:b,c:d]; ax=0; o=c
    if k in('r','c'):
        f=box.mean(axis=ax)*99/255; s=' '.join(f'{int(v):2d}' for v in f)
        out=[f'{o+i}| '+' '.join(f'{int(v):2d}' for v in f[i:i+10]) for i in range(0,len(f),10)]
        print(sp,'\n  '+'\n  '.join(out))
    else:
        lo,hi=np.percentile(box,3),np.percentile(box,97); thr=(lo+hi)/2
        ink=(box>thr) if k[0]=='L' else (box<thr); f=ink.mean(axis=ax)
        s=''.join('+' if v>=0.95 else str(int(v*10)) if v>=0.1 else ',' if v>0 else '.' for v in f)
        nz=[i for i,v in enumerate(f) if v>=0.1]
        print(sp,f'thr {thr:.0f}', ' '.join(f'{o+i}|{s[i:i+10]}' for i in range(0,len(s),10)), f'=> ink {o+nz[0]}..{o+nz[-1]} = {nz[-1]-nz[0]+1} px' if nz else '')
