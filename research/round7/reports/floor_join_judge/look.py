import sys,glob,numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0,'/home/user/workspace/tdr_r6/research/round6/tools')
import danger_check as dc
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(pic,take):
    pat=R6+f'Rouge lite Game - Round 6 {pic}'+(f' take {take}' if take>1 else '')+' - Clean - *.webp'
    g=glob.glob(pat); assert g,pat
    return Image.open(g[0]).convert('RGB')
def dmask(a):
    lab=dc.to_lab(a.astype(float))
    d=np.min(np.stack([np.linalg.norm(lab-dc.DLAB[i],axis=-1) for i in range(2)]),0)
    return d<dc.DE_WINDOW
cases=[('AT165-2_m1',2,'AT75-2/m1.jpg'),('AT165-2_m2',2,'AT75-2/m2.jpg'),('AT163-2_m1',2,'AT73-2/m1.jpg'),('AT163-2_m2',2,'AT73-2/m2.jpg'),
       ('AT167-2_m1',2,'AT77-2/m1.jpg'),('AT167-2_m2',2,'AT77-2/m2.jpg'),('AT169-2_m1',2,'AT79-2/m1.jpg'),('AT161-2_m1',2,'AT71-2/m1.jpg'),('AT161-2_m2',2,'AT71-2/m2_t2.jpg'),('AT169-2_m3',2,'AT79-2/m3.jpg')]
for pic,take,old in cases:
    n=r6(pic,take); o=Image.open('/tmp/dk_fj/'+old).convert('RGB')
    if o.size!=n.size: o2=o.resize(n.size,Image.LANCZOS)
    else: o2=o
    A=np.asarray(n).astype(int); B=np.asarray(o2).astype(int)
    diff=np.abs(A-B).mean(-1)
    changed=diff>12
    dm=dmask(np.asarray(n)); dmo=dmask(np.asarray(o2))
    ys,xs=np.nonzero(dm)
    W,H=n.size
    print(pic,'size',n.size,'old',o.size,'| danger px new',int(dm.sum()),'old',int(dmo.sum()),'| changed px',int(changed.sum()),f'({100*changed.mean():.1f}%)','| MAE on unchanged',round(float(diff[~changed].mean()),2), '| danger bbox', (xs.min(),ys.min(),xs.max(),ys.max()) if len(xs) else None)
    # sheet: whole old | whole new at 1100 wide ; then crop around danger bbox at game size (1100/W) and 200%
    s=1100/W
    full=Image.new('RGB',(2200+10,int(H*s)),'white'); full.paste(o2.resize((1100,int(H*s)),Image.LANCZOS),(0,0)); full.paste(n.resize((1100,int(H*s)),Image.LANCZOS),(1110,0))
    full.save(f'crops/{pic}_whole_old_new_1100.jpg',quality=90)
    if len(xs):
        x0,y0,x1,y1=max(0,xs.min()-60),max(0,ys.min()-60),min(W,xs.max()+60),min(H,ys.max()+60)
        # limit crop size
        if x1-x0>900: 
            cx=int(np.median(xs)); x0,x1=max(0,cx-450),min(W,cx+450)
        if y1-y0>500:
            cy=int(np.median(ys)); y0,y1=max(0,cy-250),min(H,cy+250)
        c_o=o2.crop((x0,y0,x1,y1)); c_n=n.crop((x0,y0,x1,y1))
        hi=n.copy(); hp=np.asarray(hi).copy(); hp[dm]=[0,255,255]; c_h=Image.fromarray(hp).crop((x0,y0,x1,y1))
        w,h=c_n.size; g=(int(w*s),int(h*s)); g2=(g[0]*2,g[1]*2)
        sh=Image.new('RGB',(g2[0]*3+20,g[1]+g2[1]+10),'white')
        for i,c in enumerate((c_o,c_n,c_h)):
            sh.paste(c.resize(g,Image.LANCZOS),(i*(g2[0]+10),0)); sh.paste(c.resize(g2,Image.LANCZOS),(i*(g2[0]+10),g[1]+10))
        sh.save(f'crops/{pic}_leftover_old_new_marked.jpg',quality=92)
        print('   crop',(x0,y0,x1,y1),'sheet',sh.size)
