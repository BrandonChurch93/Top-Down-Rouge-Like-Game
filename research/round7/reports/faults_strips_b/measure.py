import numpy as np, json, sys, glob
from PIL import Image, ImageFilter
sys.path.insert(0,'/home/user/workspace/tdr_r6/research/round6/tools')
import danger_check as dc
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(pic,take):
    pat = R6+f'Rouge lite Game - Round 6 {pic} - Clean - *.webp' if take==1 else R6+f'Rouge lite Game - Round 6 {pic} take {take} - Clean - *.webp'
    g=glob.glob(pat); assert len(g)==1,(pat,g); return g[0]
def r5(t,m): return f'/tmp/dk_clean/{t}/{m}.jpg'
def load(p,size=(1100,619)):
    im=Image.open(p).convert('RGB'); o=im.size
    return np.asarray(im.resize(size,Image.LANCZOS),float),o
def border(a,b,w=16):
    m=np.zeros(a.shape[:2],bool); m[:w]=m[-w:]=True; m[:,:w]=m[:,-w:]=True
    return float(np.abs(a-b)[m].mean())
def blur(a,r=12): return np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)
def dmask(a):
    lab=dc.to_lab(a); d=np.min(np.linalg.norm(lab[...,None,:]-dc.DLAB,axis=-1),axis=-1); return d<dc.DE_WINDOW
J=[ # pic, shown take, other take, ref path, kind
 ('AT163-2_m1',2,1,r5('AT73-2','m1'),'edit'),('AT163-2_m2',2,1,r5('AT73-2','m2'),'edit'),
 ('AT165-2_m1',2,1,r5('AT75-2','m1'),'edit'),('AT165-2_m2',2,1,r5('AT75-2','m2'),'edit'),
 ('AT167-2_m1',2,1,r5('AT77-2','m1'),'edit'),('AT167-2_m2',2,1,r5('AT77-2','m2'),'edit'),
 ('AT168-1_m1a',2,1,r5('AT78-1','m1'),'b'),('AT169-2_m1',2,1,r5('AT79-2','m1'),'edit'),
 ('AT170-1_m2',2,1,r6('AT170-1_m1',1),'b'),('AT170-1_m2a',1,2,r6('AT170-1_m1',1),'b'),('AT170-1_m3',2,1,r6('AT170-1_m1',1),'b'),
 ('AT171-1_m1a',1,2,r5('AT81-1','m1'),'b'),('AT171-1_m3',2,1,r5('AT81-1','m1'),'b'),
 ('AT172-1_m2a',2,1,r5('AT82-1','m1'),'b'),('AT172-2_m3',2,1,r5('AT82-2','m1'),'b'),
 ('AT173-1_m2a',2,1,r5('AT83-1','m1'),'b'),('AT175-1_m1',1,2,r5('AT85-1','m1'),'b'),('AT175-1_m4',2,1,r5('AT85-1','m1'),'b')]
out={}
for pic,t,ot,ref,kind in J:
    p=r6(pic,t); a,oa=load(p); b,ob=load(ref)
    r={'file':p,'ref':ref,'size':oa,'ref_size':ob,'border16':round(border(a,b),3),'border16_blur12':round(border(blur(a),blur(b)),3),
       'border_meanRGB_shown':[round(x,1) for x in a[np.r_[0:16,-16:0]].reshape(-1,3).mean(0)],'border_meanRGB_ref':[round(x,1) for x in b[np.r_[0:16,-16:0]].reshape(-1,3).mean(0)]}
    try:
        a2,_=load(r6(pic,ot)); r['border16_other_take']=round(border(a2,b),3)
    except Exception as e: r['border16_other_take']=None
    if kind=='edit':
        A=np.asarray(Image.open(p).convert('RGB'),float); B=np.asarray(Image.open(ref).convert('RGB').resize((A.shape[1],A.shape[0]),Image.LANCZOS),float)
        d=np.abs(A-B).mean(-1); ch=d>12
        ys,xs=np.where(ch); r['changed_px']=int(ch.sum()); r['changed_bbox']=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None
        r['mae_unchanged']=round(float(d[~ch].mean()),3)
        da=dmask(A); db=dmask(B); r['danger_px_shown']=int(da.sum()); r['danger_px_r5']=int(db.sum())
        ys,xs=np.where(da); r['danger_bbox_shown']=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None
        r['danger_pct_of_r5']=round(100*da.sum()/max(1,db.sum()),2)
        np.save(f'/tmp/dm_{pic}.npy',da)
    out[pic]=r; print(pic,json.dumps({k:v for k,v in r.items() if k not in('file','ref')}))
json.dump(out,open('measure.json','w'),indent=1)
