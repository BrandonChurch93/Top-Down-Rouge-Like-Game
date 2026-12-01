#!/usr/bin/env python3
"""Root working pick 129, replacement masks, not a paint pass."""
import csv,hashlib,sys
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from compare import WORK,OUT,parts,masks,src,read,contour
from independent_matte import points
from geometry import MARK,OCC,CUE_SEARCH

ORDER=['AT3-1_m1_t1','AT3-1_m2_t1','AT3-1_m3_t1','AT3-1_m4_t1','AT3-1_m5_t1','AT3-1_m6_t1',
       'AT2-3_m6_t1','AT5-1_m4_t1','AT23-6_m3_t1','AT23-6_m4_t1','AT23-5_m3_t1','AT24-2_m1_t1','AT61-1_m1_t2']
WIT_AT3='315,658 313,609 317,543 342,515 345,414 322,384 337,339 366,302 402,278 421,268 445,236 467,226 502,221 527,208 567,194 598,181 623,181 656,196 666,230 677,252 711,259 725,269 734,302 738,491 742,546 732,578 725,600 722,615 731,647 711,659 665,659 625,650 606,633 591,603 537,576 476,537 422,579 401,621 410,640 399,652 364,654 333,655'

def fill(shape,path):
    a=np.zeros(shape,np.uint8)
    cv.fillPoly(a,[points(path)],1)
    return a.astype(bool)

def read_rows(path):
    with path.open(newline='') as f:return list(csv.DictReader(f,delimiter='\t'))

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def at3_mark(parent,wit,body):
    a=parent.astype(np.float32)
    b=wit.astype(np.float32)
    chroma=lambda z: z[:,:,0]-z[:,:,1]
    c=chroma(a)
    d=c-chroma(b)
    # The full registered frame is searched. A seed must be locally
    # coherent, redder than the matching witness, and not independently body.
    # Identify the cone by the largest connected tint surface, then bridge
    # its white border, floor-texture holes and body occlusion topologically.
    avg_d=cv.GaussianBlur(d,(0,0),1.25)
    avg_c=cv.GaussianBlur(c,(0,0),1.25)
    seed=(avg_d>27)&(avg_c>31)&~body
    clean=cv.morphologyEx(seed.astype(np.uint8),cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(11,11)))
    cone=max(parts(clean),key=lambda p:p[1])
    x,y,x1,y1=cone[0]
    component=np.zeros(clean.shape,np.uint8)
    component[y:y1,x:x1]=cone[2]
    exterior,_=cv.findContours(component,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
    filled=np.zeros_like(component)
    cv.drawContours(filled,exterior,-1,1,cv.FILLED)
    # A white/red mixed edge is the old mark too. Only low-threshold
    # witness-relative pixels contiguous with the measured cone are admitted.
    collar=cv.dilate(filled,cv.getStructuringElement(cv.MORPH_ELLIPSE,(11,11)))>0
    relaxed=(avg_d>15)&(avg_c>19)
    return ((filled>0)|(collar&relaxed)),cone[1]

def dilate_exact(mark,px):
    y,x=np.ogrid[-px:px+1,-px:px+1]
    return cv.dilate(mark.astype(np.uint8),(x*x+y*y<=px*px).astype(np.uint8))>0

def union_paths(shape,paths):
    a=np.zeros(shape,bool)
    for path in paths: a|=fill(shape,path)
    return a

def geometry_mark(n,a,wits,body):
    hand=union_paths(body.shape,MARK[n])
    cc=a.astype(np.int16)
    rg=cc[:,:,0]-cc[:,:,1]
    d=np.maximum.reduce([rg-(w.astype(np.int16)[:,:,0]-w.astype(np.int16)[:,:,1]) for w in wits]).astype(np.float32)
    d=cv.GaussianBlur(d,(0,0),0.9)
    # A thin outward refinement allows underlying tinted floor and true
    # rendered glows just outside the sampled visual contour; not a box.
    collar=dilate_exact(hand,5)
    edge_seed=collar&~hand&~body&(d>(9 if n in ('AT3-1_m6_t1','AT2-3_m6_t1') else 15))
    mark=hand|edge_seed
    return mark,int((mark&~body&(d>15)).sum())

def measure_cue(n,a,ws,body):
    if n not in CUE_SEARCH:return np.zeros_like(body),'none'
    region=union_paths(body.shape,CUE_SEARCH[n])
    p=a.astype(np.int16)
    if n.startswith('AT24'):
        # Separate physical staff (already body) from emitted glow and halo.
        r,g,b=p.transpose(2,0,1)
        floor=ws[0].astype(np.int16)
        glow=(r-b>30)&(g-b>5)&(r>135)&((r-b)-(floor[:,:,0]-floor[:,:,2])>30)
        glint=(r>220)&(g>170)&((r-floor[:,:,0])>18)
        mask=region&(glow|glint)
        label='Gold suspended halo and firing glint; staff shaft/cage also kept as body.'
    else:
        r,g,b=p.transpose(2,0,1)
        # Cyan emission: coupled green and blue gain over local witness,
        # which separates it from high-green grass or yellow lantern metal.
        floor=ws[0].astype(np.int16)
        mask=region&(g-r>16)&(b-r>14)&(b>73)&(g>103)&((b-floor[:,:,2])>15)&((g-floor[:,:,1])>9)
        label='Cyan lantern Glamour arcs and tether.' if n.startswith('AT23-5') else 'Cyan Glamour arcs, excluding the crimson lane.'
    # Remove isolated one-pixel compression noise; protect immediate glow.
    accepted=np.zeros_like(body)
    for (x,y,x1,y1),area,part,_ in parts(mask):
        if area>=4:accepted[y:y1,x:x1]|=part
    return dilate_exact(accepted,2),label

def witnesses_occ(n,fp,record,nw):
    paths=(WIT_AT3,) if n.startswith('AT3') else OCC[n]
    visible=np.zeros_like(fp)
    for i,rec in enumerate(record):
        occ=fill(fp.shape,paths[i])
        occ=cv.warpAffine(occ.astype(np.uint8),np.float32([[1,0,float(rec['dx'])],[0,1,float(rec['dy'])]]),(1672,941),flags=cv.INTER_NEAREST)>0
        valid=np.ones_like(fp)
        valid[:,int(rec['native width']):]=False
        visible |= ~dilate_exact(occ,3)&valid
    return fp&~visible

def mask_file(n,kind,m,width):
    out=HERE/f'{n}_{kind}_d1.png'
    Image.fromarray(m[:,:width].astype(np.uint8)*255).save(out,optimize=True)
    assert out.stat().st_size<2_000_000
    return sha(out),int(m[:,:width].sum())

def overlay(n,p,body,fp,ignore,unwit,width):
    yy,xx=np.where(body|fp|ignore)
    x0=max(0,int(xx.min())-15);x1=min(width,int(xx.max())+16)
    y0=max(0,int(yy.min())-15);y1=min(941,int(yy.max())+16)
    window=np.s_[y0:y1,x0:x1]
    z=p[window].copy()
    for m,c in ((unwit,(247,192,60)),(ignore,(255,100,245)),(body,(70,255,136)),(fp,(40,220,255))):
        z[contour(m.astype(np.uint8))[window]]=c
    enlarged=Image.fromarray(z).resize((2*z.shape[1],2*z.shape[0]),Image.Resampling.NEAREST)
    img=Image.new('RGB',(enlarged.width,enlarged.height+25),(21,21,21));img.paste(enlarged,(0,25))
    ImageDraw.Draw(img).text((5,5),f'{n} | 200% at {x0},{y0} | green body; cyan footprint; pink excluded; amber unwitnessed',fill='white')
    dst=WORK/'decided'/f'{n}-whole-outline-200.jpg'
    dst.parent.mkdir(exist_ok=True)
    img.save(dst,quality=95)
    assert dst.stat().st_size<3_000_000
    return dst.name,dst.stat().st_size

def decide(n,parent,ws,details):
    a=read(parent)
    with Image.open(parent) as f: width=f.width
    own,m,p,c=masks(n)
    ignore=np.zeros_like(own);reject=np.zeros_like(own)
    changes=[];cant=[]
    all_a={f'A{i}':(box,pix,patch) for i,(box,pix,patch,_) in enumerate(parts(own & (~m if n.startswith('AT61') else p)),1)}
    for r in details:
        if r['question']!='A' or r['decision']=='body': continue
        x,y,x1,y1=box=tuple(int(j) for j in r['box (xyxy exclusive)'].split(','))
        box_check,count,patch=all_a[r['candidate']]
        assert box==box_check and count==int(r['pixels'])
        record=f'{r["candidate"]} {box} {count} px: {r["observation"]}'
        if r['decision']=='cannot tell':
            ignore[y:y1,x:x1]|=patch;cant.append(record)
        else:
            reject[y:y1,x:x1]|=patch;changes.append(record)
    body=own&~(ignore|reject)
    registered=[np.load(WORK/f'{n}-w{i}.npy') for i in range(len(ws))]
    mark,seed_n=geometry_mark(n,a,registered,body) if n in MARK else at3_mark(a,registered[0],body)
    cue,description=measure_cue(n,a,registered,body)
    rawfp=dilate_exact(mark,8)&~(body|ignore)
    fp=rawfp&~cue
    fp[:,width:]=False
    assert not (body&fp).any()
    assert not ((body|fp)&ignore).any()
    # Conservative trace of witness figure includes its immediate silhouette.
    shifts=[r for r in read_rows(OUT/'REGISTER.tsv') if r['still']==n]
    unwit=witnesses_occ(n,fp,shifts,len(ws))
    bodies=mask_file(n,'body_matte',body,width)
    footprints=mask_file(n,'paint_fp',fp,width)
    saved_cue=mask_file(n,'staying_cue',cue&~ignore,width) if n in CUE_SEARCH else ('not applicable','not applicable')
    sheet,bs=overlay(n,a,body,fp,ignore,unwit,width)
    return [n,width,*bodies,*footprints,*saved_cue,int(mark[:,:width].sum()),seed_n,
            '; '.join(changes) or 'none',int(reject.sum()),'; '.join(cant) or 'none',int(ignore.sum()),int(unwit.sum()),
            'union of named registered witness floor outside traced figures plus 3px margin; conservative sketch',
            f'{description} {int((rawfp&cue).sum())} px excluded from paint by cue.' if n in CUE_SEARCH else description,
            sheet,bs,'third hand pending; no paint']

if __name__=='__main__':
    chosen=sys.argv[1:]
    assert chosen==ORDER[:len(chosen)]
    decisions=read_rows(OUT/'PLACES.tsv')
    d={n:(p,w) for n,p,w in src()}
    header=['still','native width','body sha256','body px','footprint sha256','footprint px','cue sha256','cue px',
            'measured old mark px before widening','connected strong tint seed px','body corrections','body corrections px',
            'excluded cannot-tell places','excluded pixels','unwitnessed footprint px','unwitnessed basis','cue decisions','RAM evidence sheet','sheet bytes','status']
    rows=[decide(n,*d[n],[r for r in decisions if r['still']==n]) for n in chosen]
    with (HERE/'DECIDED.tsv').open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(header);w.writerows(rows)
