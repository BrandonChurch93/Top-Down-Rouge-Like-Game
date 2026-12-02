"""prof.py key x0 y0 x1 y1 [L|D] [r|c]: ink fraction per row (r) or column (c) as digits 0-9 (+ = full). L: light ink on dark, D: dark ink on light.
An aid to pin an edge I already saw on a ruler crop; not a detector."""
import sys; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image
import numpy as np
key,x0,y0,x1,y1=sys.argv[1],*[int(v) for v in sys.argv[2:6]]; pol=sys.argv[6] if len(sys.argv)>6 else 'L'; ax=sys.argv[7] if len(sys.argv)>7 else 'r'
a=np.asarray(Image.open(R[key]).convert('L').crop((x0,y0,x1,y1)),dtype=float)
lo,hi=np.percentile(a,3),np.percentile(a,97); thr=(lo+hi)/2
ink=(a>thr) if pol=='L' else (a<thr)
f=ink.mean(axis=1 if ax=='r' else 0)
s=''.join('+' if v>=0.95 else str(int(v*10)) if v>0 else '.' for v in f)
o=y0 if ax=='r' else x0
print(f'{key} box {x0},{y0},{x1},{y1} {pol} thr {thr:.0f} (lo {lo:.0f} hi {hi:.0f})')
for i in range(0,len(s),10): print(f'{o+i:5d} {s[i:i+10]}')
nz=[i for i,v in enumerate(f) if v>0.08]
if nz: print('ink from',o+nz[0],'to',o+nz[-1],'=',nz[-1]-nz[0]+1,'px')
