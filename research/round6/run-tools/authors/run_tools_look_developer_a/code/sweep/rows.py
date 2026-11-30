import sys, numpy as np
from PIL import Image
p,x0,x1,y0,y1=sys.argv[1],*map(int,sys.argv[2:6]); dark=len(sys.argv)>6
g=np.asarray(Image.open(p).convert('L')).astype(float)[y0:y1,x0:x1]
if dark: g=255-g
c=(g>200).sum(1)
print(' '.join(f"{y0+i}:{v}" for i,v in enumerate(c)))
