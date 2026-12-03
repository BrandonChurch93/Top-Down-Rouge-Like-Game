# Layers, try 3, by code (the two generated tries are in RECIPE.md): the armless body of try 2 is laid on the
# approved figure by the scale and the place where the two agree best, and the arms are what the approved
# figure holds where the two differ. It prints what it measures and writes one picture: the approved figure,
# the body, the arms cut by the difference, the two laid together, and the arms turned 7 degrees at the shoulder.
#   python3 layers-try3.py        from this folder
# NOT KEPT (RECIPE.md, Layers): the named fallback is taken, whole painted keys with squash and tilt by code.
OUT = 'proof/Dusk Knight - Giant Boar Raider layers try 3 - 2190x484.png'
from PIL import Image
import numpy as np
from scipy import ndimage
A=Image.open('passed-in/EN3-giant-boar-raider-cut.png').convert('RGBA')
B0=Image.open('original/not-kept/t2_layers_body.png').convert('RGBA')
al=np.array(B0)[...,3]>40; ys,xs=np.where(al); B0=B0.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); print('body',B0.size)
a=np.array(A).astype(float)
def score(sc,ox,oy,step=2):
    Bs=B0.resize((round(B0.width*sc),round(B0.height*sc)),Image.BILINEAR); b=np.array(Bs).astype(float)
    h,w=b.shape[:2]
    ys=slice(max(0,oy),min(484,oy+h)); xs=slice(max(0,ox),min(430,ox+w))
    sub=b[ys.start-oy:ys.stop-oy, xs.start-ox:xs.stop-ox][::step,::step]; ar=a[ys,xs][::step,::step]
    rows=np.arange(ys.start,ys.stop)[::step,None]
    mm=(sub[...,3]>200)&(ar[...,3]>200)&((rows>300)|(rows<110))
    if mm.sum()<3000: return 1e9
    return np.abs(sub[...,:3]-ar[...,:3]).mean(axis=2)[mm].mean()
best=(1e9,)
for sc in np.arange(0.400,0.428,0.004):
    for oy in range(-8,10,2):
        for ox in range(40,140,2):
            d=score(sc,ox,oy)
            if d<best[0]: best=(d,sc,ox,oy)
print(best)
d,sc,ox,oy=best
for sc2 in np.arange(sc-0.003,sc+0.0031,0.001):
    for oy2 in range(oy-2,oy+3):
        for ox2 in range(ox-2,ox+3):
            d=score(sc2,ox2,oy2,1)
            if d<best[0]: best=(d,sc2,ox2,oy2)
print(best)
d,sc,ox,oy=best
Bs=B0.resize((round(B0.width*sc),round(B0.height*sc)),Image.LANCZOS)
C=Image.new('RGBA',A.size,(0,0,0,0)); C.paste(Bs,(ox,oy)); c=np.array(C).astype(float)
diff=np.abs(c[...,:3]-a[...,:3]).mean(axis=2)
diff=ndimage.uniform_filter(diff,5)
arm=(a[...,3]>40)&((c[...,3]<40)|(diff>34))
arm=ndimage.binary_opening(arm,iterations=3); arm=ndimage.binary_closing(arm,iterations=4); arm=ndimage.binary_fill_holes(arm)
lab,n=ndimage.label(arm); sizes=ndimage.sum(arm,lab,range(1,n+1)); print('islands',sorted(sizes.astype(int))[-6:])
keep=np.argsort(-sizes)[:2]+1
def on(img):
    g=Image.new('RGBA',img.size,(120,124,120,255)); g.alpha_composite(img); return g.convert('RGB')
out=Image.new('RGB',(430*5+40,484),(120,124,120))
out.paste(on(A),(0,0)); out.paste(on(C),(440,0))
arms=np.array(A).copy(); arms[~np.isin(lab,keep)]=0; ARM=Image.fromarray(arms)
out.paste(on(ARM),(880,0))
comp=C.copy(); comp.alpha_composite(ARM); out.paste(on(comp),(1320,0))
# sway: each arm turned about its shoulder end by 6 degrees over the body
sw=C.copy()
for k,(px,py,ang) in zip(keep,[(None,None,7),(None,None,-7)]):
    m=lab==k; ys,xs=np.where(m)
    part=np.array(A).copy(); part[~m]=0; P=Image.fromarray(part)
    # pivot: the island's topmost point
    i=np.argmin(ys); piv=(int(xs[i]),int(ys[i]))
    P=P.rotate(ang,resample=Image.BICUBIC,center=piv); sw.alpha_composite(P)
    print('island',k,xs.min(),ys.min(),xs.max(),ys.max(),len(xs),'pivot',piv)
out.paste(on(sw),(1760,0))
out.save(OUT)
resid=np.abs(np.array(comp).astype(float)[...,:3]-a[...,:3]).mean(axis=2)[a[...,3]>200]
print('composite against EN3: mean abs diff %.1f, share of pixels off by more than 34: %.3f'%(resid.mean(),(resid>34).mean()))
bd=np.abs(c[...,:3]-a[...,:3]).mean(axis=2)[(a[...,3]>200)&(c[...,3]>200)&~np.isin(lab,keep)]
print('body alone against EN3 outside the arms: mean abs diff %.1f, share off by more than 34: %.3f'%(bd.mean(),(bd>34).mean()))
