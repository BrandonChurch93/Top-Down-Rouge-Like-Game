import glob, sys
from PIL import Image, ImageDraw
R6='/home/user/workspace/r6_drafts/references/drafts/round-6/clean/'
W='/home/user/workspace/dk_decisions/round7/faults_bodies_c/'
rows=[('EN144-2','EN92-3'),('EN144-3','EN92-4'),('EN145-1','EN93-1'),('EN145-2','EN93-2'),('EN145-3','EN93-3'),('EN145-4','EN93-4'),('EN145-5','EN93-5'),('EN146-1','EN94-1'),('EN146-3','EN94-3'),('EN146-4','EN94-4'),('EN136-2','EN84-4'),('EN140-4','EN88-5'),('EN142-1','EN90-4'),('LB10-2','LB2-2')]
def cell(p,h=330,bg=(120,125,110)):
    im=Image.open(p).convert('RGBA'); s=h/im.height; im=im.resize((round(im.width*s),h),Image.LANCZOS)
    c=Image.new('RGB',im.size,bg); c.paste(im,(0,0),im); return c
def small(p,px):
    im=Image.open(p).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb); s=px/max(im.size); im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    c=Image.new('RGB',(px+10,px+10),(120,125,110)); c.paste(im,((px+10-im.width)//2,(px+10-im.height)//2),im); return c
for k in range(0,len(rows),5):
    part=rows[k:k+5]; S=Image.new('RGB',(1900,340*len(part)),(40,40,40)); d=ImageDraw.Draw(S)
    for i,(pic,r5) in enumerate(part):
        ps=[W+f'r5/{r5}.webp', glob.glob(R6+f'*Round 6 {pic} - Clean*')[0], glob.glob(R6+f'*Round 6 {pic} take 2 - Clean*')[0]]
        x=0
        for j,p in enumerate(ps):
            c=cell(p); S.paste(c,(x,340*i)); d.text((x+4,340*i+4),[r5+' (R5)',pic+' t1',pic+' t2'][j],fill=(255,255,0)); x+=c.width+6
            sm=small(p,130); S.paste(sm,(x,340*i+100)); x+=sm.width+10
    S.save(W+f'sheet{k//5+1}.jpg',quality=85)
