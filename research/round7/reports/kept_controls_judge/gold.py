"""gold.py: find gold-faced buttons/tabs by colour on every sideways-phone and iPad screen picture given.
Mask: hue 28..50 deg, sat>=0.55, val>=0.55. Label blobs after a 5 px close. Keep blobs at least 9% of the
picture wide, 2.5..14% high, fill >=0.55, w/h >=1.8. The box is trimmed to rows/cols where the mask covers
>=45% of the blob's span (drops glow). That box is the gold FACE; the metal bezel adds about 2 to 4 pt."""
import sys, glob, re, numpy as np, colorsys
from PIL import Image
from scipy import ndimage as ndi
def shape(w,h):
    r=w/h
    if 2.1<r<2.25: return 'side',852.0
    if 1.30<r<1.36: return 'ipad',1024.0
    if 0.40<r<0.52: return 'up',393.0
    if 1.7<r<1.9: return 'pc',1920.0
    return None,None
def find(path):
    im=Image.open(path).convert('RGB'); W,H=im.size; sh,ptw=shape(W,H)
    if sh is None: return sh,[]
    hsv=np.asarray(im.convert('HSV')).astype(float); h=hsv[...,0]*360/255; s=hsv[...,1]/255; v=hsv[...,2]/255
    m=(h>=28)&(h<=50)&(s>=.55)&(v>=.55)
    m=ndi.binary_closing(m,structure=np.ones((5,5)))
    lab,n=ndi.label(m); out=[]
    for sl in ndi.find_objects(lab):
        y0,y1,x0,x1=sl[0].start,sl[0].stop,sl[1].start,sl[1].stop
        w,hh=x1-x0,y1-y0
        if w<.09*W or hh<.025*H or hh>.14*H or w/hh<1.8: continue
        sub=m[y0:y1,x0:x1]
        rows=np.where(sub.mean(1)>=.45)[0]; cols=np.where(sub.mean(0)>=.45)[0]
        if len(rows)<5 or len(cols)<5: continue
        yy0,yy1,xx0,xx1=y0+rows[0],y0+rows[-1]+1,x0+cols[0],x0+cols[-1]+1
        if sub.mean()<.5: continue
        k=ptw/W
        out.append((xx0,yy0,xx1,yy1,(xx1-xx0)*k,(yy1-yy0)*k))
    return sh,out
if __name__=='__main__':
    for p in sys.argv[1:]:
        sh,o=find(p)
        nm=re.sub(r'.*Round \d ','',p).replace(' - Clean - ',' ').replace('/tmp/dk_clean/','R5 ')
        for b in o: print(f"{sh}\t{nm}\t{b[0]},{b[1]},{b[2]},{b[3]}\t{b[4]:.1f}x{b[5]:.1f} pt")
        if not o and sh in('side','ipad'): print(f"{sh}\t{nm}\tnone found")
