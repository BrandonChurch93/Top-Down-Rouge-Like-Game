import numpy as np, json, sys
from PIL import Image
def find(f, axis, lo, hi, band):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float)
    if axis==1: a=a.transpose(1,0,2)
    a=a[:, band[0]:band[1]]
    best=[]
    for m in range(lo,hi):
        k=24
        if m-k<0 or m+k>a.shape[0]: continue
        d=np.abs(a[m:m+k]-a[m-k:m][::-1]).mean()
        best.append((d,m))
    best.sort(); return best[:3]
f=sys.argv[1]
print(f,'rows', find(f,0,int(sys.argv[2]),int(sys.argv[3]),(int(sys.argv[4]),int(sys.argv[5]))))
