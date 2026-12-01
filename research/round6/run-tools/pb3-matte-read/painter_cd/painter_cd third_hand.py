#!/usr/bin/env python3
"""Read-only reciprocal check of EF masks, with exact counts inside eye-read cores."""
import csv,hashlib,sys
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from compare import WORK,OUT,bits,read,outlines,contour
from independent_matte import points

EF=OUT.parent/'painter_ef'
RAM=WORK/'third-hand-ef'
SHARES=OUT.parent/'SHARES.tsv'
def data(path):
    with path.open(newline='') as f:return list(csv.DictReader(f,delimiter='\t'))
def bits_ef(n):
    blank=np.zeros((941,1672),bool)
    fp=[]
    for kind in ('body_matte','paint_fp','staying_cue'):
        ff=EF/'decided'/f'{n}_{kind}_d1.png'
        fp.append(bits(ff) if ff.exists() else blank)
    return fp
def filled(s):
    m=np.zeros((941,1672),np.uint8)
    cv.fillPoly(m,[points(s)],1)
    return m>0
def preview(n,b,xy,overview):
    x,y,x1,y1=xy
    z=np.s_[y:y1,x:x1]
    o=outlines(b[z],tuple(m[z] for m in overview))
    img=Image.new('RGB',(4*(x1-x),2*(y1-y)+20),(24,24,24))
    for i,arr in enumerate([b[z],o]):
        p=Image.fromarray(arr).resize((2*(x1-x),2*(y1-y)),Image.Resampling.NEAREST);img.paste(p,(i*p.width,20))
    for X in range((x+9)//10*10,x1,10):
        xz=2*(X-x);d=ImageDraw.Draw(img)
        d.line((xz,16,xz,20),fill='white');d.text((xz,3),str(X),fill='white')
    for Y in range((y+9)//10*10,y1,10):
        yz=2*(Y-y)+20;d=ImageDraw.Draw(img)
        d.text((0,yz),str(Y),fill='white',stroke_width=1,stroke_fill='black')
    return img
def grid():
    RAM.mkdir(exist_ok=True)
    for row in data(SHARES):
        if row['reader']!='painter_ef':continue
        n=row['id'];a=read(row['parent (from /home/user/workspace)'])
        b,f,c=bits_ef(n);q=np.zeros_like(b)
        x,y=np.where(b.T)
        x0=max(0,int(x.min())-15);x1=min(1672,int(x.max())+15)
        y0=max(0,int(y.max())-95);y1=min(941,int(y.max())+16)
        img=preview(n,a,(x0,y0,x1,y1),(b,q,f,c))
        img.save(RAM/f'{n}-feet-grid.jpg',quality=94)
        rowset=[r for r in data(EF/'CANDIDATES.tsv') if r['still']==n]
        for i,k in enumerate(rowset,1):
            x,y,x1,y1=map(int,k['box'].strip('[]').split(','))
            if (x1-x)*(y1-y)<14:continue
            img=preview(n,a,(max(0,x-9),max(0,y-9),min(1672,x1+10),min(941,y1+10)),(b,q,f,c))
            img.save(RAM/f'{n}-map{i:02d}-{k["question"]}.jpg',quality=93)
def count_verified():
    parents={r['id']:r['parent (from /home/user/workspace)'] for r in data(SHARES) if r['reader']=='painter_ef'}
    dec=data(EF/'decided'/'DECIDED.tsv')
    for r in dec:
        n=r['still'];b,f,c=bits_ef(n)
        assert not (b&f).any() and not (c&f).any()
        for kind,key,arr,px in [('body_matte','body_sha256',b,'body_px'),('paint_fp','paint_fp_sha256',f,'paint_fp_px'),('staying_cue','staying_cue_sha256',c,'staying_cue_px')]:
            if not r[key]:
                assert not arr.any()
                continue
            p=EF/'decided'/f'{n}_{kind}_d1.png'
            assert hashlib.sha256(p.read_bytes()).hexdigest()==r[key] and int(arr.sum())==int(r[px])
    rows=[]
    for r in data(OUT/'EF-THIRD-VISUAL.tsv'):
        n=r['still'];a=read(parents[n]);b,f,c=bits_ef(n)
        x=np.zeros_like(b)
        area=filled(r['native polygon'])
        selected=area&{'body':b,'mark in body':b,'outside paint':~f,'paint':f,'cue not held':~(b|c),'cue in paint':f}[r['region']]
        if r['region']=='cue in paint':
            rgb=a.astype(np.int16);s=rgb.max(axis=2)-rgb.min(axis=2)
            selected&=(rgb.min(axis=2)>205)&(s<42)
        y,xs=np.where(selected)
        if not len(y):
            print('empty inspected conservative sample',n,r['native polygon'],flush=True)
            continue
        x0,y0,x1,y1=int(xs.min()),int(y.min()),int(xs.max())+1,int(y.max())+1
        zz=(max(0,x0-12),max(0,y0-12),min(1672,x1+12),min(941,y1+12))
        idx=len(rows)+1
        name=f'{n}-ef3-{idx:03d}.jpg'
        img=preview(n,a,zz,(b,selected,f,c));img.save(RAM/name,quality=95)
        rows.append([n,f'{x0},{y0},{x1},{y1}',len(y),r['region'],r['decision'],r['observation'],name,'refer to first maker if second hand differs'])
    with (OUT/'EF-THIRD-PLACES.tsv').open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(['still','box (xyxy exclusive)','pixels (conservative decided core)','condition','decision','observation','RAM evidence','ruling path']);w.writerows(rows)
    home=OUT/'third_hand';home.mkdir(exist_ok=True)
    with (home/'THIRD-HAND.tsv').open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(['still','bin','places'])
        for r in dec:
            n=r['still'];picked=[a for a in rows if a[0]==n]
            definite=[q for q in picked if q[3]!='body']
            w.writerow([n,'fault' if definite else ('not judged' if picked else 'UNKNOWN'),
                      '; '.join(f'[{q[1]}) {q[2]}px Q={"body outline only" if q[3]=="body" else "B" if q[3] in ("mark in body","outside paint") else "C" if q[3].startswith("cue") else "A"} decision={q[4]} ({q[5]})' for q in picked)
                      or 'No decisive place captured; not a pass.'])
    print('verified',len(dec),'painter_ef records; decisions',len(rows))

if __name__=='__main__':
    {'grid':grid,'count':count_verified}[sys.argv[1] if len(sys.argv)>1 else 'grid']()
