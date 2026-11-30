# Tolerance probe: how much each tool's reading moves with the test size +-1 px and the resize filter.
import sys, json, glob, numpy as np
sys.path.insert(0,'research/round6/tools')
from PIL import Image
import veteran_check as vc, importlib
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round '
C='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
d=json.load(open('/home/user/workspace/dk_decisions/round7/faults_bodies_c/vet_measures.json'))
out={}
for pic in ['EN144-2','EN145-5']:
    plain=R3+d[pic]['plain']
    f=glob.glob(C+'*'+pic+' take 2 - Clean*')[0]
    rows=[]
    for filt,name in ((Image.LANCZOS,'lanczos'),(Image.BILINEAR,'bilinear'),(Image.BOX,'box')):
        for px in (129,130,131):
            vc.Image.LANCZOS=filt  # the tool reads Image.LANCZOS at call time
            Image.LANCZOS=filt
            r=vc.compare(plain,f,px)
            rows.append((name,px,round(r[4],4),round(r[1],4),round(r[2],4),round(r[0],4)))
    out[pic]=rows
    a=np.array(rows,dtype=object)
    for k,n in ((2,'part'),(3,'added'),(4,'lost'),(5,'outline_diff')):
        v=[x[k] for x in rows]; print(pic,n,'min',min(v),'max',max(v),'spread',round(max(v)-min(v),4))
json.dump(out,open('/home/user/workspace/dk_decisions/round7/rulings_drafter_bodies/jitter_veteran.json','w'))
