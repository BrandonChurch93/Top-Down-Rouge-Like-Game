from PIL import Image
import numpy as np
from scipy import ndimage as ndi
from skimage.color import rgb2lab
R6="/home/user/workspace/r6_drafts/references/drafts/round-6/clean/"
F="/home/user/workspace/tdr/references/drafts/round-3/clean/"
def camo(fn,floor,n,out):
    im=Image.open(R6+fn).convert('RGBA'); a=np.asarray(im)[...,3]>127
    ys,xs=np.where(a); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    s=n/max(im.size); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    fl=Image.open(F+floor).convert('RGB'); x0=(fl.width-im.width)//2; y0=(fl.height-im.height)//2
    fp=np.asarray(fl.crop((x0,y0,x0+im.width,y0+im.height))).astype(float)/255
    b=np.asarray(im).astype(float); m=b[...,3]>127
    d=np.linalg.norm(rgb2lab(b[...,:3]/255)-rgb2lab(fp),axis=2)<12
    c=d&m; print(out,'camo %.1f%%'%(100*c.sum()/m.sum()),'size',im.size)
    # by vertical thirds and by row band
    H=im.height
    for lo,hi in [(0,.33),(.33,.66),(.66,1)]:
        r=slice(int(lo*H),int(hi*H)); print('  rows %.2f-%.2f: camo share of all camo %.0f%%, local rate %.0f%%'%(lo,hi,100*c[r].sum()/c.sum(),100*c[r].sum()/max(1,m[r].sum())))
    v=np.asarray(im.convert('RGB')).copy(); v[~m]=(120,120,120); v[c]=(255,0,255)
    Image.fromarray(v).resize((im.width*3,im.height*3),Image.NEAREST).save(out)
camo('Rouge lite Game - Round 6 EN106-2 take 2 - Clean - 1536x1024.webp','Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png',231,'camo_EN106-2.png')
camo('Rouge lite Game - Round 6 EN109-1 take 2 - Clean - 1240x1269.webp','Rouge lite Game - Round 3 LA3 - Clean - 1672x941.png',222,'camo_EN109-1.png')
# EN101 hole
for t,fn in [(1,'Rouge lite Game - Round 6 EN101-1 - Clean - 973x1617.webp'),(2,'Rouge lite Game - Round 6 EN101-1 take 2 - Clean - 973x1616.webp')]:
    im=Image.open(R6+fn).convert('RGBA'); a=np.asarray(im)[...,3]>127
    ys,xs=np.where(a); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); s=67.5/max(im.size)
    sm=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS); m=np.asarray(sm)[...,3]>127
    def enc(m):
        p=np.pad(~m,1,constant_values=True); lab,_=ndi.label(p); return int((p&(lab!=lab[0,0])).sum())
    top=m[:int(m.shape[0]*0.25)]
    print('EN101 t%d size'%t,sm.size,'enclosed floor px:',enc(m),'after closing 1px gaps:',enc(ndi.binary_closing(m,np.ones((3,3)))), 'top-quarter rows:'); 
    for r in top[:12]: print('   ',''.join('#' if x else '.' for x in r))
    # full-res: is the ring closed?
    A=np.asarray(im)[...,3]>127; p=np.pad(~A,1,constant_values=True); lab,_=ndi.label(p); print('   full-res enclosed px',int((p&(lab!=lab[0,0])).sum()))
# EN99 stone
im=Image.open(R6+'Rouge lite Game - Round 6 EN99-1 take 2 - Clean - 1536x1024.webp').convert('RGBA'); a=np.asarray(im)[...,3]>127
lab,n=ndi.label(a); 
for i,sl in enumerate(ndi.find_objects(lab)):
    sz=(lab[sl]==i+1).sum()
    if sz>5000: print('EN99 t2 piece',i+1,'px',sz,'box w,h',sl[1].stop-sl[1].start,sl[0].stop-sl[0].start,'x0',sl[1].start)
