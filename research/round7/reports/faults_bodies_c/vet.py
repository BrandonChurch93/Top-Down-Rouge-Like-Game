import sys, numpy as np, json
sys.path.insert(0,'research/round6/tools')
import veteran_check as vc
from PIL import Image
from scipy import ndimage as ndi
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
W='/home/user/workspace/dk_decisions/round7/faults_bodies_c/'
import glob
boxes={'EN22':[(90,370,770,922),(143,31,703,378),(867,366,1617,916),(874,22,1538,375)],
'EN24':[(174,415,845,924),(284,102,864,410),(973,422,1430,935),(1039,2,1360,410)],
'EN25':[(174,446,797,926),(285,4,709,457),(909,447,1491,939),(974,11,1414,454)],
'EN26':[(128,449,715,922),(130,16,857,419),(745,399,1657,930),(990,11,1396,436)],
'EN26 take 2':[(81,434,712,919),(88,23,741,424),(710,439,1670,935),(922,7,1353,442)]}
jobs=[('EN144-2','EN92-3','EN22'),('EN144-3','EN92-4','EN22'),('EN145-1','EN93-1','EN24'),('EN145-2','EN93-2','EN24'),
('EN145-3','EN93-3','EN25'),('EN145-4','EN93-4','EN25'),('EN145-5','EN93-5','EN26'),('EN146-1','EN94-1','EN32-1'),('EN146-3','EN94-3','EN38-1'),('EN146-4','EN94-4','EN38-2')]
def r6(pic,t):
    g=glob.glob(R6+f'*Round 6 {pic} - Clean*' if t==1 else R6+f'*Round 6 {pic} take 2 - Clean*'); return g[0]
def canvmask(path, s, size=None):
    im=Image.open(path).convert('RGBA')
    if size and im.size!=size: 
        c=Image.new('RGBA',size); c.paste(im,(0,0)); im=c
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    return np.array(im)[:,:,3]>=128
def pieces(m):
    lab,n=ndi.label(m,structure=np.ones((3,3)))
    return sorted(ndi.sum(m,lab,range(1,n+1)),reverse=True) if n else []
out={}
for pic,v5,pl in jobs:
    v5p=W+f'r5/{v5}.webp'
    if pl in boxes or pl=='EN26':
        cands=[(R3%s)+'@%d,%d,%d,%d'%b for s in ([pl,'EN26 take 2'] if pl=='EN26' else [pl]) for b in boxes[s]]
        best=min(cands,key=lambda c: vc.compare(c,v5p)[0])
    else: best=W+f'r5/{pl}.webp'
    res={'plain':best.split('Round ')[-1]}
    for name,p in (('r5',v5p),('t1',r6(pic,1)),('t2',r6(pic,2))):
        d,add,lost,how,part=vc.compare(best,p)
        res[name]=dict(part=round(part,3),added=round(add,3),lost=round(lost,3),diff=round(d,3),align=how)
    # direct: t vs R5 veteran on the same canvas, scale so R5 veteran long side =130
    im=Image.open(v5p).convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    s=130/max(xs.max()-xs.min()+1, ys.max()-ys.min()+1)
    A=canvmask(v5p,s); 
    for t in (1,2):
        B=canvmask(r6(pic,t),s,im.size)
        h=min(A.shape[0],B.shape[0]); w=min(A.shape[1],B.shape[1]); a_=A[:h,:w]; b_=B[:h,:w]
        # best integer shift within +-12 px
        bi=None
        for dy in range(-12,13):
            for dx in range(-12,13):
                bs=np.roll(np.roll(b_,dy,0),dx,1); iou=(a_&bs).sum()/(a_|bs).sum()
                if bi is None or iou>bi[0]: bi=(iou,dy,dx,bs)
        iou0=(a_&b_).sum()/(a_|b_).sum(); iou,dy,dx,bs=bi
        new=bs&~vc.dilate(a_,2); ps=pieces(new); ar=a_.sum()
        bys,bxs=np.where(b_); grow=max(bxs.max()-bxs.min()+1,bys.max()-bys.min()+1)/130
        res[f't{t}_vs_r5']=dict(iou_in_place=round(float(iou0),3),iou_best_shift=round(float(iou),3),shift=(dy,dx),
            added=round(float((bs&~a_).sum()/ar),3),lost=round(float((a_&~bs).sum()/ar),3),
            largest_new_piece=round(float(ps[0]/ar),3) if ps else 0, all_new_pieces_ge10px=round(float(sum(p for p in ps if p>=10)/ar),3),
            n_pieces_ge10px=sum(1 for p in ps if p>=10), longside_growth=round(float(grow),3))
    out[pic]=res; print(pic,json.dumps(res)); sys.stdout.flush()
json.dump(out,open(W+'vet_measures.json','w'),indent=1)
