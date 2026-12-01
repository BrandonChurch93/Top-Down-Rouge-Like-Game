#!/usr/bin/env python3
"""Second-hand comparison. Machine proposals are never decisions."""
import csv,sys
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from independent_matte import WORK,OWN,BOX,read,src,contour

OUT=OWN.parent
MASKS=Path('r6/marks/inbox/x_ldb_PB3_queueB_v2/masks_only/masks')
AT61=Path('r6/marks/inbox/x_ldb_PB3_item4_AT61/AT61-1_m1_t2_body_matte_p8d2.png')
RGB=((67,245,129),(252,192,50),(88,205,255),(255,100,245))

def bits(file):
    a=Image.open(file)
    assert a.mode=='L' and a.height==941 and a.width in (1671,1672)
    arr=np.array(a)>0
    return arr if a.width==1672 else np.pad(arr,((0,0),(0,1)),constant_values=False)

def masks(n):
    blank=np.zeros((941,1672),bool)
    own=bits(OWN/f'{n}-own.png')
    if n.startswith('AT61'):
        return own,bits(AT61),blank,blank
    c=MASKS/f'{n}_staying_cue_v2.png'
    return own,bits(MASKS/f'{n}_body_matte_v2.png'),bits(MASKS/f'{n}_paint_fp_v2.png'),bits(c) if c.exists() else blank

def parts(a):
    n,labs,stats,_=cv.connectedComponentsWithStats(a.astype(np.uint8),8)
    for i,(x,y,w,h,area) in enumerate(stats[1:],1):
        hits=labs[y:y+h,x:x+w]==i
        thick=bool(w>=3 and h>=3 and cv.erode(hits.astype(np.uint8),np.ones((3,3),np.uint8),borderType=cv.BORDER_CONSTANT,borderValue=0).any())
        yield (int(x),int(y),int(x+w),int(y+h)),int(area),hits,thick

def outlines(a,ms):
    b=a.copy()
    for m,c in zip(ms,RGB,strict=True):
        b[contour(m.astype(np.uint8))]=c
    return b

def is_tint(a,b):
    # Compare against aligned witness chroma; a tint can reduce green
    # and shift red-minus-green without removing real floor texture.
    p=a.astype(np.int16);w=b.astype(np.int16)
    r,g,bb=p.transpose(2,0,1);rw,gw,bw=w.transpose(2,0,1)
    return ((r-g)-(rw-gw)>27)&(r-g>34)&(r-bb>7)&((gw-g>10)|((bb-g)-(bw-gw)>18))

def evidence(n,a,ws,ms):
    own,m,p,c=ms
    overlay=outlines(a,ms)
    regions=(own^m,own & (~m if n.startswith('AT61') else p),p&c)
    tint=np.logical_or.reduce([is_tint(a,w) for w in ws])
    reach=cv.dilate((m|p).astype(np.uint8),np.ones((27,27),np.uint8)).astype(bool)
    mark=tint & (m if n.startswith('AT61') else ~p) & reach
    # Not every tinted candidate is floor. Classify it against the witnesses.
    rs={'D':regions[0],'A':regions[1],'B?':mark,'C-overlap?':regions[2],'C-held-mark?':mark&c}
    print(n,*(int(v.sum()) for v in ms),flush=True)
    work=WORK/n;work.mkdir(exist_ok=True)
    annotated=overlay.copy()
    notes=[]
    all_files=[]
    for type,where in rs.items():
        for i,(box,area,hits,thick) in enumerate(parts(where),1):
            x,y,x1,y1=box
            force=area>=20 or thick
            key=f'{type.replace("?","")}{i}'
            notes.append((n,key,','.join(map(str,box)),area,int(thick),int(force)))
            if not force:continue
            radius=12
            lo,hi=max(0,x-radius),min(1672,x1+radius)
            top,bot=max(0,y-radius),min(941,y1+radius)
            # Candidate cyan outline on a separate parent panel, not over the raw view.
            z=overlay[top:bot,lo:hi].copy()
            z[y-top:y1-top,x-lo:x1-lo][contour(hits.astype(np.uint8))]=(25,255,255)
            crop=[a[top:bot,lo:hi],*(w[top:bot,lo:hi] for w in ws),z]
            wi,he=2*(hi-lo),2*(bot-top)
            panel=Image.new('RGB',(wi*len(crop),he+18),(14,14,14))
            for col,im in enumerate(crop): panel.paste(Image.fromarray(im).resize((wi,he),Image.Resampling.NEAREST),(col*wi,18))
            label=f'{key} {box} {area}px | parent; witness(es); outlines'
            ImageDraw.Draw(panel).text((3,2),label,fill='white')
            fn=work/f'{key}.jpg';panel.save(fn,quality=91)
            all_files.append((key,fn))
    with (work/'candidates.tsv').open('w',newline='') as f:
        wr=csv.writer(f,delimiter='\t');wr.writerow(['still','id','box (xyxy exclusive)','pixels','thick','opened-required']);wr.writerows(notes)
    counts={k:(sum(1 for row in notes if row[1].startswith(k) and row[-1]),int(where.sum())) for k,where in rs.items()}
    print(counts,flush=True)
    Image.fromarray(annotated).save(work/'overview.jpg',quality=92)
    for y in range(0,941,235):
        for x in range(0,1672,418):
            y1=min(941,y+235);x1=min(1672,x+418)
            if not (own[y:y1,x:x1]|m[y:y1,x:x1]|p[y:y1,x:x1]).any():continue
            z=Image.fromarray(overlay[y:y1,x:x1]).resize((2*(x1-x),2*(y1-y)),Image.Resampling.NEAREST)
            z.save(work/f'band-{x}-{y}.jpg',quality=94)

if __name__=='__main__':
    for n,p,ws in src():
        if len(sys.argv)>1 and n not in sys.argv[1:]:continue
        a=read(p)
        evidence(n,a,[np.load(WORK/f'{n}-w{i}.npy') for i in range(len(ws))],masks(n))
