import json, numpy as np
from PIL import Image, ImageDraw
M=json.load(open('measure.json'))
pics=list(M)
def pair(pic):
    r=M[pic]; a=Image.open(r['ref']).convert('RGB'); b=Image.open(r['file']).convert('RGB')
    h=int(760*a.size[1]/a.size[0]); h2=int(760*b.size[1]/b.size[0]); H=max(h,h2)
    c=Image.new('RGB',(1540,H+22),'white'); c.paste(a.resize((760,h)),(0,22)); c.paste(b.resize((760,h2)),(780,22))
    ImageDraw.Draw(c).text((4,4),f"{pic}: left = reference ({r['ref'].split('/')[-2]}/{r['ref'].split('/')[-1][:40]}), right = shown take; border16={r['border16']}",fill='black')
    return c
for i in range(0,18,3):
    ims=[pair(p) for p in pics[i:i+3]]
    H=sum(x.size[1] for x in ims); c=Image.new('RGB',(1540,H),'white'); y=0
    for x in ims: c.paste(x,(0,y)); y+=x.size[1]
    c.save(f'pairs_{i//3+1}.jpg',quality=80)
# zoom crops of the leftover danger pixels on edit pictures, 200%, with R5 beside
zs=[]
for pic in pics:
    r=M[pic]
    if 'danger_bbox_shown' not in r or not r['danger_bbox_shown']: continue
    da=np.load(f'/tmp/dm_{pic}.npy'); ys,xs=np.where(da)
    # densest 300x200 window
    cx,cy=int(np.median(xs)),int(np.median(ys))
    b=Image.open(r['file']).convert('RGB'); a=Image.open(r['ref']).convert('RGB').resize(b.size)
    x0=max(0,min(b.size[0]-380,cx-190)); y0=max(0,min(b.size[1]-220,cy-110)); box=(x0,y0,x0+380,y0+220)
    hl=np.asarray(b).copy(); hl[da]=[0,255,255]
    c=Image.new('RGB',(2300,462),'white')
    for k,im in enumerate([a,b,Image.fromarray(hl)]): c.paste(im.crop(box).resize((760,440),Image.LANCZOS),(k*770,22))
    ImageDraw.Draw(c).text((4,4),f"{pic} crop {box} at 200%: Round 5 | shown take | shown take with danger-window pixels in cyan ({r['danger_px_shown']} px whole picture)",fill='black')
    zs.append(c)
for i in range(0,len(zs),4):
    ims=zs[i:i+4]; c=Image.new('RGB',(2300,462*len(ims)),'white')
    for k,x in enumerate(ims): c.paste(x,(0,462*k))
    c.save(f'zoom_{i//4+1}.jpg',quality=80)
