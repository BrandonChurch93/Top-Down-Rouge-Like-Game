"""mkguide.py - layout guide for D1 (root's pick 4, 1:08 AM MT): LA1's ground with the tilt taken out by code
(stretched 1/0.44 up the screen), its ruins, tower, bridge and stream inpainted out (guide only, never the picture),
and extended to the 9:16 frame 1438x2556 that, scaled to 2556 tall, gives LA1's 40 px slab side. The extension is
a 180-degree turned copy of the guide's middle, so it is not a mirror of the rows beside it."""
import numpy as np, cv2
SQ=0.44
la=cv2.imread('d/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png')
props=[(0,0,470,250),(590,0,1000,175),(1000,0,1672,470),(0,540,470,941),(0,400,40,560),(1370,560,1672,941),(910,840,1010,941),(1180,180,1300,290)]
m=np.zeros(la.shape[:2],np.uint8)
for x0,y0,x1,y1 in props: m[y0:y1,x0:x1]=255
# fill each prop box with open LA1 ground copied from the open field (guide only), feathered 20 px
src=la[250:560,470:1370]; rng=np.random.default_rng(3); g=la.astype(np.float32).copy()
for x0,y0,x1,y1 in props:
    w,h=x1-x0,y1-y0; fill=np.zeros((h,w,3),np.float32)
    for yy in range(0,h,150):
        for xx in range(0,w,300):
            sy=rng.integers(0,src.shape[0]-150); sx=rng.integers(0,src.shape[1]-300)
            p=src[sy:sy+150,sx:sx+300]; hh=min(150,h-yy); ww=min(300,w-xx); fill[yy:yy+hh,xx:xx+ww]=p[:hh,:ww]
    a=np.zeros((h,w),np.float32); a[:]=1; a=cv2.copyMakeBorder(a,20,20,20,20,cv2.BORDER_CONSTANT,0); a=cv2.GaussianBlur(a,(0,0),8)[20:-20,20:-20]
    edge=[y0>0,y1<941,x0>0,x1<1672]
    g[y0:y1,x0:x1]=g[y0:y1,x0:x1]*(1-a[...,None])+fill*a[...,None]
    g[y0:y1,x0:x1]=np.where(a[...,None]>0.5,fill,g[y0:y1,x0:x1]) if False else g[y0:y1,x0:x1]
g=np.clip(g,0,255).astype(np.uint8)
H=int(round(941/SQ)); d=cv2.resize(g,(1672,H),interpolation=cv2.INTER_CUBIC)
x0=(1672-1438)//2; band=d[:,x0:x0+1438]
ext=cv2.rotate(band[H//2-209:H//2+208+1][:417],cv2.ROTATE_180)
gd=np.vstack([band,ext])[:2556]
cv2.imwrite('guide/D1_layout_guide_1438x2556.png',gd); cv2.imwrite('guide/LA1_detilted_1672x%d.png'%H,cv2.resize(la,(1672,H),interpolation=cv2.INTER_CUBIC))
print(gd.shape, H)
