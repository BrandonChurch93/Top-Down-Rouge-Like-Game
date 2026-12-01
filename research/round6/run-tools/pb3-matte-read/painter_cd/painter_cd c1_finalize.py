#!/usr/bin/env python3
import csv,sys
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from batch_c1 import sources,LOCK_HEAD
from compare import WORK,OUT,parts,read
from c1_compare import masks_c1
from c1_extra import MARK,poly,zoom

DEC=OUT/'decided'
sys.path.insert(0,str(DEC))
from build_decided import mask_file,overlay,dilate_exact,union_paths
from geometry import OCC

def load(p):
    with p.open(newline='') as f:return list(csv.DictReader(f,delimiter='\t'))
def write(p,header,rows):
    with p.open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(header);w.writerows(rows)

def tongue(a,own,fp):
    # Hand-read interior ribbon of tongue, not the broad mixed mouth patch.
    rr=poly(own.shape,'531,501 534,501 539,506 542,512 543,515 540,516 536,513 532,508 530,504')
    r,g,b=a.astype(np.int16).transpose(2,0,1)
    return rr&own&fp&(r-g>18)&(b-g>6)

def head_count(n,a,o):
    if n not in ('AT4-1_m1_t1','AT4-1_m3_t1'):return ('n/a','n/a')
    # Locked attached head's red/magenta, not the white crossbow spark or lane.
    h=poly(o.shape,LOCK_HEAD[n])
    r,g,b=a.astype(np.int16).transpose(2,0,1)
    return int((h&o).sum()),int((h&o&(r-g>38)&(b-g>17)).sum())

def visibility(n,fp,rr):
    if n.startswith('AT2-3'):
        trac=OCC['AT2-3_m6_t1']
    elif n.startswith('AT5-1'):
        trac=(OCC['AT5-1_m4_t1'][1],
            '622,282 724,238 819,246 917,302 982,421 996,544 1039,619 957,642 639,646 607,583',
            '331,316 434,285 521,278 607,312 689,373 722,464 784,580 764,641 354,642 324,601',
            OCC['AT5-1_m4_t1'][0])
    else:
        trac=('24,436 99,343 180,330 322,361 350,530 307,639 28,641',
              '26,435 74,359 176,333 281,388 329,556 286,631 26,637')
    cover=np.zeros_like(fp)
    for i,rec in enumerate(rr):
        occ=poly(fp.shape,trac[i])
        if n.startswith('AT4-1'):
            extra='1500,398 1637,398 1650,434 1500,435' if i==0 else '815,399 1627,400 1627,431 802,435'
            occ|=poly(fp.shape,extra)
        p=(~dilate_exact(occ,3)).astype(np.uint8);p[:,int(rec['native width']):]=0
        cover|=cv.warpAffine(p,np.float32([[1,0,float(rec['dx'])],[0,1,float(rec['dy'])]]),(1672,941),flags=cv.INTER_NEAREST)>0
    return fp&~cover

def main():
    visual=load(OUT/'C1-VISUAL.tsv')
    reg=load(WORK/'C1-REGISTER.tsv')
    write(OUT/'C1-REGISTER.tsv',list(reg[0]),[list(r.values()) for r in reg])
    rows=[];places=[];sets=[]
    for n,p,_ in sources():
        o,m,fp,c,bfile,pfile=masks_c1(n)
        a=read(p)
        with Image.open(p) as im: width=im.width
        rr=[r for r in reg if r['still']==n]
        ws=[np.load(WORK/f'{n}-w{i}.npy') for i in range(len(rr))]
        nn=[r.copy() for r in visual if r['still']==n]
        if n=='AT2-3_m2_t1':
            for i,(box,area,hit,th) in enumerate(parts(tongue(a,o,fp)),1):
                if area<20 and not th:continue
                key=f'T{i}'
                zoom(n,a,ws,(o,m,fp,c),key,box,hit,area)
                nn.append(dict(still=n,candidate=key,box=','.join(map(str,box)),pixels=str(area),question='A',decision='body',observation='Red tongue interior lies within the maker footprint.'))
        fault=[r for r in nn if (r['question'],r['decision']) in (('A','body'),('B','mark'))]
        t=[r for r in nn if r['decision']=='cannot tell']
        head,magenta=head_count(n,a,o)
        for r in nn:
            places.append([*r.values(),'yes' if r in fault else 'no'])
        if fault:
            bin='fault'
            why='confirmed 200% place; stop fault search'
        elif t:
            bin='not judged'
            why='at least one opened patch cannot tell; no fault proved'
        else:
            bin='UNKNOWN'
            why='no verified fault; full per-place body/outline audit incomplete'
        rows.append([n,str(bfile),str(pfile),width,int(o.sum()),int(m.sum()),bin,len(nn),
                    sum(int(r['pixels']) for r in fault if r['question']=='A'),
                    sum(int(r['pixels']) for r in fault if r['question']=='B'),len(t),head,magenta,why])
        imgs=[]
        for r in [*fault,*t]:
            with Image.open(WORK/n/f'{r["candidate"]}.jpg') as im: imgs.append(im.copy())
        if imgs:
            ram=WORK/'c1-places';ram.mkdir(exist_ok=True)
            for i in range(0,len(imgs),5):
                subset=imgs[i:i+5]
                im=Image.new('RGB',(max(q.width for q in subset),sum(q.height+5 for q in subset)),(20,20,20))
                at=0
                for q in subset:im.paste(q,(0,at));at+=q.height+5
                f=ram/f'{n}-{i//5+1:02d}.jpg';im.save(f,quality=94);assert f.stat().st_size<3_000_000
        if not fault:continue
        uncertain=np.zeros_like(o);bad=np.zeros_like(o)
        a_parts={f'A{i}':(b,h) for i,(b,s,h,t) in enumerate(parts(o&fp),1)}
        for row in nn:
            if row['question']!='A' or row['decision'] not in ('floor or mark','cannot tell') or row['candidate'] not in a_parts:continue
            (x,y,x1,y1),sub=a_parts[row['candidate']]
            if row['decision']=='cannot tell':
                if n=='AT2-3_m2_t1' and row['candidate']=='A1':
                    sub=sub&~tongue(a,o,fp)[y:y1,x:x1]
                uncertain[y:y1,x:x1]|=sub
            else:
                bad[y:y1,x:x1]|=sub
        body=o&~(uncertain|bad)
        geom=poly(o.shape,MARK[n])
        x=a.astype(np.float32)
        d=np.maximum.reduce([(x[:,:,0]-x[:,:,1])-(w.astype(np.float32)[:,:,0]-w[:,:,1]) for w in ws])
        d=cv.GaussianBlur(d,(0,0),0.9)
        mark=geom|(dilate_exact(geom,4)&(d>17)&~body)
        newfp=dilate_exact(mark,8)&~(body|uncertain);newfp[:,width:]=False
        unw=visibility(n,newfp,rr)
        assert not ((body|newfp)&uncertain).any() and not (body&newfp).any()
        sheets=overlay(n,a,body,newfp,uncertain,unw,width)
        changes='; '.join(f'{r["box"]} {r["pixels"]} px {r["observation"]}' for r in nn if r['question']=='A' and r['decision']=='floor or mark') or 'none'
        unsure='; '.join(f'{r["box"]} {r["pixels"]} px {r["observation"]}' for r in t) or 'none'
        sets.append([n,width,*mask_file(n,'body_matte',body,width),*mask_file(n,'paint_fp',newfp,width),
                     'n/a','n/a',int(mark[:,:width].sum()),changes,int(bad.sum()),unsure,int(uncertain.sum()),
                     int(unw.sum()),*sheets,'third hand pending; no paint'])
    write(OUT/'C1-MATTE-READ.tsv',['still','maker body path','maker footprint path','native width','own body pixels','maker body pixels','bin','opened places',
          'A against pixels','B against pixels','cannot tell places','locked head trace pixels','magenta core in head danger window pixels','status'],rows)
    write(OUT/'C1-PLACES.tsv',['still','candidate','box (xyxy exclusive)','pixels','question','decision','observation','against maker'],places)
    write(DEC/'C1-DECIDED.tsv',['still','native width','body sha256','body pixels','paint sha256','paint pixels','cue sha256','cue pixels','old mark pixels',
           'body corrections','body corrections pixels','cannot tell','exact excluded pixels','unwitnessed','RAM sheet','sheet bytes','status'],sets)

if __name__=='__main__':main()
