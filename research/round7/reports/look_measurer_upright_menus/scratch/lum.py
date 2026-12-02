"""lum.py key x0 y0 x1 y1 [r|c]: mean luminance (0-99) per row or column of the box; an aid to pin an edge seen on a ruler crop."""
import sys; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image
import numpy as np
key,x0,y0,x1,y1=sys.argv[1],*[int(v) for v in sys.argv[2:6]]; ax=sys.argv[6] if len(sys.argv)>6 else 'r'
a=np.asarray(Image.open(R[key]).convert('L').crop((x0,y0,x1,y1)),dtype=float)
f=a.mean(axis=1 if ax=='r' else 0)*99/255
o=y0 if ax=='r' else x0
print(f'{key} {x0},{y0},{x1},{y1} {ax}')
for i in range(0,len(f),10): print(f'{o+i:5d} '+' '.join(f'{int(v):2d}' for v in f[i:i+10]))
