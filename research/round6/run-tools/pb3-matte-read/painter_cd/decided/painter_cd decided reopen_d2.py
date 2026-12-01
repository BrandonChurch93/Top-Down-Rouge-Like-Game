#!/usr/bin/env python3
"""Reopen three reported places without touching d1 bytes or other stills."""
import csv,sys,hashlib
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from build_decided import HERE,WORK,OUT,read,read_rows,overlay,dilate_exact,sha
from compare import bits,outlines,parts

REGIONS={'AT3-1_m5_t1':[(928,548,950,560)],'AT23-5_m3_t1':[(1250,538,1371,570),(1387,566,1431,598)]}

def cuts(n):
    a=read(f'r5/clean/{n}.webp')
    shape=a.shape[:2];empty=np.zeros(shape,bool)
    b=bits(HERE/f'{n}_body_matte_d1.png');f=bits(HERE/f'{n}_paint_fp_d1.png')
    cp=HERE/f'{n}_staying_cue_d1.png';c=bits(cp) if cp.exists() else empty
    witness=np.load(WORK/f'{n}-w0.npy')
    zooms=[]
    for X,Y,X1,Y1 in REGIONS[n]:
        r=12;x,y,x1,y1=X-r,Y-r,X1+r,Y1+r
        s=np.s_[y:y1,x:x1]
        view=outlines(a[s],(b[s],empty[s],f[s],c[s]))
        pic=Image.new('RGB',(6*(x1-x),2*(y1-y)+22),(24,24,24))
        d=ImageDraw.Draw(pic);d.text((3,3),f'{n} [{X},{Y},{X1},{Y1}) | parent; witness; d1 outlines',fill='white')
        for i,k in enumerate((a[s],witness[s],view)):
            p=Image.fromarray(k).resize((2*(x1-x),2*(y1-y)),Image.Resampling.NEAREST);pic.paste(p,(i*p.width,22))
        name=f'{n}-D2-reopen-{X}-{Y}.jpg'
        pic.save(WORK/'decided'/name,quality=95)
        zooms.append(name)
    return a,b,f,c,witness,zooms

if __name__=='__main__':
    for n in REGIONS:cuts(n)
    if '--apply' not in sys.argv:sys.exit(0)
    table=read_rows(HERE/'DECIDED.tsv')
    table=[r for r in table if r.get('revision','d1')!='d2']
    changes=[]
    for n,regions in REGIONS.items():
        a,b,old,c,w,zooms=cuts(n)
        red=a.astype(np.int16);base=w.astype(np.int16)
        l=red[:,:,0]-red[:,:,1]
        dw=l-(base[:,:,0]-base[:,:,1])
        tint=(l>22)&(dw>18)
        pale=(red[:,:,0]>150)&(red[:,:,1]>108)&(red[:,:,2]>110)&(red[:,:,0]-base[:,:,0]>30)
        final=old.copy()
        notes=[]
        for i,(x,y,x1,y1) in enumerate(regions):
            win=np.s_[y:y1,x:x1]
            pad=np.s_[y-8:y1+8,x-8:x1+8]
            if n.startswith('AT3'):
                add=~old[win]&~b[win]&~c[win]
            else:
                loc=dilate_exact(tint[pad]|pale[pad],8)[8:-8,8:-8]
                add=loc&~old[win]&~b[win]&~c[win]
            final[win]|=add
            ys,xs=np.where(add)
            box=[int(xs.min())+x,int(ys.min())+y,int(xs.max())+x+1,int(ys.max())+y+1]
            notes.append(f'{box} {len(xs)}px')
            changes.append([n,str((x,y,x1,y1)),str(box),len(xs),'floor or mark','Cone wash shows same witness pebbles.' if n.startswith('AT3') else ('Curving crimson outer edge over patterned witness floor.' if i==0 else 'Crimson arrow tip ends against clean witness ground.'),zooms[i]])
        assert not (final&b).any() and not (final&c).any()
        assert not (old&~final).any()
        target=HERE/f'{n}_paint_fp_d2.png'
        Image.fromarray(final.astype(np.uint8)*255).save(target,optimize=True)
        for name in ['body_matte']+(['staying_cue'] if c.any() else []):
            source=HERE/f'{n}_{name}_d1.png'
            target2=HERE/f'{n}_{name}_d2.png'
            target2.write_bytes(source.read_bytes())
        r=next(i.copy() for i in table if i['still']==n)
        oldsheet=r['RAM evidence sheet']
        sheet,sz=overlay(f'{n}-d2',a,b,final,np.zeros_like(b),np.zeros_like(b),int(r['native width']))
        r['footprint sha256']=sha(target);r['footprint px']=str(int(final.sum()))
        r['RAM evidence sheet']=sheet;r['sheet bytes']=str(sz)
        r['status']='d2 scoped re-read pending; no paint'
        r['revision']='d2'
        r['revision details']='Footprint only, additive: '+'; '.join(notes)+'; both other masks byte-identical where applicable.'
        table.append(r)
    for r in table:
        r.setdefault('revision','d1')
        r.setdefault('revision details','')
    with (HERE/'DECIDED.tsv').open('w',newline='') as f:
        writer=csv.DictWriter(f,table[0].keys(),delimiter='\t',lineterminator='\n');writer.writeheader();writer.writerows(table)
    with (HERE/'D2-REOPEN.tsv').open('w',newline='') as f:
        wr=csv.writer(f,delimiter='\t',lineterminator='\n')
        wr.writerow(['still','review box (xyxy exclusive)','addition box','added px','decision','observation','RAM evidence']);wr.writerows(changes)
    print(*changes,sep='\n')
