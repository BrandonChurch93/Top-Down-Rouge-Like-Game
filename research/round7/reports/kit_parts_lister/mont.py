#!/usr/bin/env python3
# mont.py out.jpg H name1 name2 ... : fetch Round 6 clean pictures by code (e.g. UI56-1, "UI57-1_m2") from origin/main, tile side by side at height H.
# name may carry a crop: UI56-1@x0,y0,x1,y1 (source px)
import sys,subprocess,io,re
from PIL import Image
R='/home/user/workspace/tdr_r6'
ls=subprocess.run(['git','-C',R,'ls-tree','-r','--name-only','origin/main','references/drafts/round-6/clean'],capture_output=True,text=True).stdout.splitlines()
ls=[l.strip('"') for l in ls]
def get(code):
    c=[l for l in ls if ('Round 6 '+code+' - Clean') in l]
    t=[l for l in ls if re.search(r'Round 6 '+re.escape(code)+r' take (\d+) - Clean',l)]
    if t: c=[sorted(t)[-1]]
    if not c: raise SystemExit('none '+code)
    b=subprocess.run(['git','-C',R,'show','origin/main:'+c[0]],capture_output=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGB'),c[0].split('/')[-1]
out=sys.argv[1];H=int(sys.argv[2]);ims=[]
for n in sys.argv[3:]:
    crop=None
    if '@' in n: n,cr=n.split('@');crop=tuple(int(v) for v in cr.split(','))
    im,f=get(n);print(n,im.size,f)
    if crop: im=im.crop(crop)
    w=round(im.width*H/im.height);ims.append(im.resize((w,H),Image.LANCZOS))
W=sum(i.width for i in ims)+8*(len(ims)-1)
m=Image.new('RGB',(W,H),(255,0,255));x=0
for i in ims: m.paste(i,(x,0));x+=i.width+8
m.save(out,quality=85);print(m.size)
