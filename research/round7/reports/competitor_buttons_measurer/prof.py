from PIL import Image
import numpy as np
def lum(src):
    return np.asarray(Image.open(src).convert('L')).astype(int)
def runs(v, thr, dark=True):
    m = (v<thr) if dark else (v>thr)
    out=[];s=None
    for i,b in enumerate(m):
        if b and s is None: s=i
        if not b and s is not None: out.append((s,i-1)); s=None
    if s is not None: out.append((s,len(m)-1))
    return out
def hline(src,y,x0,x1,thr=70,dark=True):
    L=lum(src); return [(a+x0,b+x0) for a,b in runs(L[y,x0:x1],thr,dark)]
def vline(src,x,y0,y1,thr=70,dark=True):
    L=lum(src); return [(a+y0,b+y0) for a,b in runs(L[y0:y1,x],thr,dark)]
