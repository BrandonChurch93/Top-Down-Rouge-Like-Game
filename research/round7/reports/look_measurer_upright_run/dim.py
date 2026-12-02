"""dim.py: how dark and how sharp the play field is on a picture. Boxes are field only (no panel, no glow, no HUD), picked by eye on the overviews.
For each box set: mean sRGB luminance L (0-255), mean R G B, linear-light mean, and sharpness = mean |Laplacian| / mean L (a blur lowers it, a flat dim does not)."""
import sys, numpy as np
from PIL import Image
from refs import REFS
def stats(k, boxes):
    im=np.asarray(Image.open(REFS[k]).convert('RGB')).astype(float)
    px=[]; lap=[]; 
    for x0,y0,x1,y1 in boxes:
        a=im[y0:y1,x0:x1]; px.append(a.reshape(-1,3))
        L=a@np.array([.299,.587,.114]); l=np.abs(4*L[1:-1,1:-1]-L[:-2,1:-1]-L[2:,1:-1]-L[1:-1,:-2]-L[1:-1,2:]); lap.append(l.ravel())
    p=np.concatenate(px); L=p@np.array([.299,.587,.114]); lin=((p/255)**2.2).mean()
    return L.mean(), np.median(L), p.mean(0), lin, np.concatenate(lap).mean()/L.mean(), np.percentile(L,95)
if __name__=='__main__':
    for line in sys.stdin:
        t=line.split()
        if not t or t[0].startswith('#'): continue
        k=t[0]; v=list(map(int,t[1:])); boxes=[v[i:i+4] for i in range(0,len(v),4)]
        m,md,rgb,lin,sh,p95=stats(k,boxes)
        print(f'{k:10s} L mean {m:6.1f} median {md:6.1f} p95 {p95:6.1f}  RGB {rgb[0]:5.1f} {rgb[1]:5.1f} {rgb[2]:5.1f}  linear {lin:.4f}  sharp {sh:.3f}')
