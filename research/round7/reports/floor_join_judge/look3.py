import sys,glob,json,numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation,binary_erosion,binary_closing,uniform_filter
sys.path.insert(0,'/home/user/workspace/tdr_r6/research/round6/tools')
import danger_check as dc
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
def r6(pic,take):
    g=glob.glob(R6+f'Rouge lite Game - Round 6 {pic}'+(f' take {take}' if take>1 else '')+' - Clean - *.webp'); return Image.open(g[0]).convert('RGB')
def dE(a):
    lab=dc.to_lab(a.astype(float)); return np.min(np.stack([np.linalg.norm(lab-dc.DLAB[i],axis=-1) for i in range(2)]),0)
for pic,take,old in [('AT165-2_m1',2,'AT75-2/m1.jpg'),('AT163-2_m1',2,'AT73-2/m1.jpg'),('AT163-2_m2',2,'AT73-2/m2.jpg'),('AT167-2_m1',2,'AT77-2/m1.jpg'),('AT167-2_m2',2,'AT77-2/m2.jpg'),('AT169-2_m1',2,'AT79-2/m1.jpg'),('AT165-2_m2',2,'AT75-2/m2.jpg'),('AT161-2_m1',2,'AT71-2/m1.jpg'),('AT161-2_m2',2,'AT71-2/m2_t2.jpg')]:
    n=np.asarray(r6(pic,take)); o=np.asarray(Image.open('/tmp/dk_fj/'+old).convert('RGB').resize((n.shape[1],n.shape[0])))
    diff=np.abs(n.astype(int)-o.astype(int)).mean(-1)
    mask=binary_closing(diff>12,iterations=3)
    d=dE(n); strict=int((d<20).sum())
    # old-mark tint still present: unchanged pixels within 40 px of the join mask whose colour is within dE 45 of a danger colour
    near=binary_dilation(mask,iterations=40)&~mask
    loose=int(((d<45)&near).sum())
    # step across the join: 6 px ring inside vs outside, local means (15 px box)
    inner=mask&~binary_erosion(mask,iterations=6); outer=binary_dilation(mask,iterations=6)&~mask
    def lm(img,m):
        w=uniform_filter(m.astype(float),31); return np.stack([uniform_filter(img[...,i]*m,31) for i in range(3)],-1)/np.maximum(w,1e-6)[...,None]
    f=n.astype(float); edge=binary_dilation(mask,iterations=1)&~mask
    step=np.abs(lm(f,inner)-lm(f,outer)).mean(-1)[edge]
    fo=o.astype(float); # same ring pair on the old picture is meaningless (mark there); use new only
    print(f'{pic}: danger-window px {strict}; old-mark tint left within 40 px of the join (dE<45, unchanged px) {loose}; join step median {np.median(step):.1f} p90 {np.percentile(step,90):.1f} of 255 over {int(edge.sum())} edge px')
L=json.load(open('/home/user/workspace/r6_drafts/references/drafts/round-6/LANDED.json'))['pictures']
print([ (x['pic'],x['take'],x['verdict'],x['shown']) for x in L if x['tile'] in('AT172-1','AT173-1','AT172-2','AT168-1')])
# 200% crop of a pass join: AT161-2_m1 around old lane start
n=r6('AT161-2_m1',2); o=Image.open('/tmp/dk_fj/AT71-2/m1.jpg').convert('RGB')
box=(260,380,760,620)
def c(im): 
    g=im.crop(box); g=g.resize((int(g.size[0]*1100/1672*2),int(g.size[1]*1100/1672*2)),Image.LANCZOS); return g
a,b=c(o),c(n); s=Image.new('RGB',(a.size[0]*2+10,a.size[1]),'white'); s.paste(a,(0,0)); s.paste(b,(a.size[0]+10,0)); s.save('crops/AT161-2_m1_join_200.jpg',quality=92)
