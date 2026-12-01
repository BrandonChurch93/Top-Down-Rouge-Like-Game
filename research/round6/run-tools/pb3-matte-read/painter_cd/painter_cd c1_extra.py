#!/usr/bin/env python3
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from batch_c1 import sources
from compare import WORK,OUT,parts,read,outlines,contour
from c1_compare import masks_c1
from independent_matte import points

MARK={
'AT2-3_m1_t1':'467,506 1203,505 1203,590 467,590',
'AT2-3_m2_t1':'466,506 1203,505 1203,591 466,591',
'AT2-3_m3_t1':'466,506 1203,505 1203,590 466,590',
'AT2-3_m4_t1':'466,506 1203,505 1203,590 466,590',
'AT2-3_m5_t1':'375,499 1203,505 1204,591 368,594 387,555',
'AT4-1_m1_t1':'393,404 737,404 1620,408 1620,423 733,425 393,426',
'AT4-1_m2_t1':'400,407 1620,407 1620,423 400,423',
'AT4-1_m3_t1':'401,404 1615,405 1628,415 1613,426 401,425',
'AT5-1_m1_t1':'630,519 974,519 1005,623 611,624',
'AT5-1_m2_t1':'621,519 974,519 1005,620 612,623',
}
def poly(shape,coords):
    a=np.zeros(shape,np.uint8);cv.fillPoly(a,[points(coords)],1);return a>0

def zoom(n,a,ws,masks,key,box,hits,area):
    x,y,x1,y1=box
    r=14; lo,hi=max(0,x-r),min(1672,x1+r); top,bot=max(0,y-r),min(941,y1+r)
    sl=np.s_[top:bot,lo:hi]
    z=outlines(a[sl],tuple(i[sl] for i in masks))
    z[y-top:y1-top,x-lo:x1-lo][contour(hits.astype(np.uint8))]=(40,255,255)
    p=Image.new('RGB',(2*(hi-lo)*(2+len(ws)),2*(bot-top)+18),(20,20,20))
    ImageDraw.Draw(p).text((3,2),f'{key} {box} {area}px | parent; witness(es); outlines',fill='white')
    for j,k in enumerate((a[sl],*[w[sl] for w in ws],z)):
        d=Image.fromarray(k).resize((2*(hi-lo),2*(bot-top)),Image.Resampling.NEAREST);p.paste(d,(d.width*j,18))
    p.save(WORK/n/f'{key}.jpg',quality=93)

if __name__=='__main__':
    for n,p,_ in sources():
        a=read(p);own,m,fp,c,*_=masks_c1(n)
        region=poly(own.shape,MARK[n])
        ws=[np.load(f) for f in sorted(WORK.glob(f'{n}-w[0-9].npy'))]
        d=region&~fp&~own
        x,y=np.meshgrid(np.arange(1672),np.arange(941))
        # Red paint over registered clean sample: warm natural floors on this
        # strip generally do not have positive laboratory red-blue tint shifts.
        l=cv.cvtColor(a,cv.COLOR_RGB2LAB).astype(np.int16)
        ld=np.maximum.reduce([(l[:,:,1]-cv.cvtColor(w,cv.COLOR_RGB2LAB).astype(np.int16)[:,:,1]) for w in ws])
        q=(a[:,:,0].astype(int)-a[:,:,1]>24)&(ld>8)
        ds=sorted(parts(d&q),key=lambda it:it[1],reverse=True)[:8]
        for i,(box,area,hits,thick) in enumerate(ds,1):
            if not (area>=20 or thick): continue
            print(n,f'L{i}',box,area,flush=True)
            zoom(n,a,ws,(own,m,fp,c),f'L{i}',box,hits,area)
