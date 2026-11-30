import sys,glob,numpy as np
from PIL import Image
sys.path.insert(0,'.')
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(pic,take):
    g=glob.glob(R6+f'Rouge lite Game - Round 6 {pic}'+(f' take {take}' if take>1 else '')+' - Clean - *.webp'); return Image.open(g[0]).convert('RGB')
def border(a,b,band=16):
    a=np.asarray(a.resize((1100,619),Image.LANCZOS)).astype(float); b=np.asarray(b.resize((1100,619),Image.LANCZOS)).astype(float)
    m=np.zeros((619,1100),bool); m[:band]=m[-band:]=True; m[:,:band]=m[:,-band:]=True
    d=np.abs(a-b).mean(-1)
    # also blurred (texture-insensitive) version
    from scipy.ndimage import uniform_filter
    ab=np.stack([uniform_filter(a[...,i],25) for i in range(3)],-1); bb=np.stack([uniform_filter(b[...,i],25) for i in range(3)],-1)
    db=np.abs(ab-bb).mean(-1)
    inner=~m
    return round(float(d[m].mean()),2), round(float(db[m].mean()),2), round(float(d.mean()),2)
for pic,take,old in [('AT172-1_m2a',2,'AT82-1/m1.jpg'),('AT173-1_m2a',2,'AT83-1/m1.jpg'),('AT168-1_m1a',2,'AT78-1/m1.jpg')]:
    n=r6(pic,take); o=Image.open('/tmp/dk_fj/'+old).convert('RGB')
    print(pic,n.size,o.size,'border MAD raw / after 25px blur / whole-frame raw:',border(n,o))
    # same-strip noise floor: old m1 vs old m2, m3
    for k in ('m2','m3'):
        o2=Image.open('/tmp/dk_fj/'+old.replace('m1',k)).convert('RGB'); print('   R5',old,'vs',k,border(o2,o))
    h=int(1100*n.size[1]/n.size[0])
    sh=Image.new('RGB',(2210,h),'white'); sh.paste(o.resize((1100,h),Image.LANCZOS),(0,0)); sh.paste(n.resize((1100,h),Image.LANCZOS),(1110,0)); sh.save(f'crops/{pic}_R5m1_vs_new_1100.jpg',quality=88)
    # 200% of a corner band, bottom-left 300x200 at 1100 scale
    c=lambda im: im.resize((1100,h),Image.LANCZOS).crop((0,h-220,360,h)).resize((720,440),Image.LANCZOS)
    s2=Image.new('RGB',(1450,440),'white'); s2.paste(c(o),(0,0)); s2.paste(c(n),(730,0)); s2.save(f'crops/{pic}_corner_200.jpg',quality=90)
