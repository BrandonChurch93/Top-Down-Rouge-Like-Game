"""snap.py <picture> <shape> name:x0,y0,x1,y1 ...
shape: side (852 pt wide), ipad (1024 pt wide), up (393 pt wide), pc (none)
Each side of a rough box is moved to the strongest brightness step within +-R px,
averaged over the middle 60% of that side. Prints the snapped box in px and pt."""
import sys, numpy as np
from PIL import Image
PTW = {'side':852.0,'ipad':1024.0,'up':393.0,'pc':1920.0}
def snap(g, box, R=14):
    x0,y0,x1,y1 = box
    H,W = g.shape
    def best_row(y, xa, xb, sign):
        a = xa+int(.2*(xb-xa)); b = xb-int(.2*(xb-xa)); best=(0,y)
        for yy in range(max(1,y-R), min(H-2,y+R)+1):
            d = abs(g[yy+1,a:b].mean()-g[yy-1,a:b].mean())
            if d>best[0]: best=(d,yy)
        return best[1]
    def best_col(x, ya, yb):
        a = ya+int(.2*(yb-ya)); b = yb-int(.2*(yb-ya)); best=(0,x)
        for xx in range(max(1,x-R), min(W-2,x+R)+1):
            d = abs(g[a:b,xx+1].mean()-g[a:b,xx-1].mean())
            if d>best[0]: best=(d,xx)
        return best[1]
    return best_col(x0,y0,y1), best_row(y0,x0,x1,1), best_col(x1,y0,y1), best_row(y1,x0,x1,-1)
if __name__=='__main__':
    im = Image.open(sys.argv[1]).convert('L'); g = np.asarray(im).astype(float)
    k = PTW[sys.argv[2]]/im.size[0]
    for a in sys.argv[3:]:
        name, c = a.split(':'); box = [int(v) for v in c.split(',')]
        R = 14
        s = snap(g, box, R)
        w,h = (s[2]-s[0])*k, (s[3]-s[1])*k
        rw,rh = (box[2]-box[0])*k, (box[3]-box[1])*k
        print(f"{name:28s} rough {box} = {rw:6.1f} x {rh:5.1f} pt | snapped {list(s)} = {w:6.1f} x {h:5.1f} pt {'UNDER' if min(w,h)<48 else 'ok'}")
