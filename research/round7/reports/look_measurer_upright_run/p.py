"""helper profiles, used only to sharpen an edge already seen on a ruler crop.
 p.py v KEY x y0 y1      luminance down a column (mean of x-2..x+2)
 p.py h KEY y x0 x1      luminance along a row (mean of y-2..y+2)
 p.py c KEY x0 y0 x1 y1  word box: per row ink share (Otsu inside the box), 0-9; first and last row with ink >= 25% of the peak
"""
import sys, numpy as np
from PIL import Image
from refs import REFS
_c={}
def L(k):
    if k not in _c: _c[k]=np.asarray(Image.open(REFS[k]).convert('L')).astype(float)
    return _c[k]
def otsu(a):
    h,_=np.histogram(a,256,(0,256)); p=h/h.sum(); w=np.cumsum(p); m=np.cumsum(p*np.arange(256)); mt=m[-1]
    with np.errstate(all='ignore'): s=(mt*w-m)**2/(w*(1-w))
    return int(np.nanargmax(s))
def run(a):
    m=a[0]
    if m=='v':
        k,x,y0,y1=a[1],int(a[2]),int(a[3]),int(a[4]); col=L(k)[y0:y1,x-2:x+3].mean(1)
        print(f'{k} v x{x} from y{y0}: '+' '.join(''.join('0123456789ABCDEF'[int(v)//16] for v in col[i:i+10]) for i in range(0,len(col),10)))
    elif m=='h':
        k,y,x0,x1=a[1],int(a[2]),int(a[3]),int(a[4]); row=L(k)[y-2:y+3,x0:x1].mean(0)
        print(f'{k} h y{y} from x{x0}: '+' '.join(''.join('0123456789ABCDEF'[int(v)//16] for v in row[i:i+10]) for i in range(0,len(row),10)))
    elif m=='c':
        k,x0,y0,x1,y1=a[1],int(a[2]),int(a[3]),int(a[4]),int(a[5]); b=L(k)[y0:y1,x0:x1]; t=otsu(b); ink=b>t
        if ink.mean()>0.5: ink=~ink
        r=ink.mean(1); pk=r.max(); on=r>=0.25*pk; runs=[]; i=0
        while i<len(on):
            if on[i]:
                j=i
                while j+1<len(on) and on[j+1]: j+=1
                runs.append((y0+i,y0+j,j-i+1)); i=j+1
            else: i+=1
        kk=L(k).shape[1]/393
        print(f'{k} c {x0},{y0},{x1},{y1} thr{t}: '+' | '.join(f'{p}-{q} {n}px {n/kk:.1f}pt' for p,q,n in runs if n>=3))
    elif m=='e':   # e KEY v|h pos a b : bright/dark runs along a line through plate edges (5 px wide band)
        k,d,pos,p0,p1=a[1],a[2],int(a[3]),int(a[4]),int(a[5])
        line=L(k)[p0:p1,pos-2:pos+3].mean(1) if d=='v' else L(k)[pos-2:pos+3,p0:p1].mean(0)
        g=np.abs(np.diff(line)); idx=[i for i in range(1,len(g)-1) if g[i]>=25 and g[i]>=g[i-1] and g[i]>=g[i+1]]
        print(f'{k} e {d}{pos} {p0}-{p1} steps at: '+' '.join(f"{p0+i+1}{'+' if line[i+1]>line[i] else '-'}" for i in idx))
if __name__=='__main__':
    if len(sys.argv)>1: run(sys.argv[1:])
    else:
        for line in sys.stdin:
            if line.strip() and not line.startswith('#'): run(line.split())
