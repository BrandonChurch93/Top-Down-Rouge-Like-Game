from PIL import Image
import numpy as np
from vspause import ext, gold, white
from ruler import ruler
im=np.asarray(Image.open('vs_ipad_4.png').convert('RGB')).astype(int)
rim=lambda p:(p[0]>240)&(p[1]>195)&(p[2]<160)   # pale yellow / gold rim
def span(vals): return (vals[0],vals[-1],vals[-1]-vals[0]+1) if vals else None
print('iPad START rim cols at y=1940:', span([x for x in range(2000,2732) if rim(im[1940,x])]))
print('iPad START rim rows at x=2300:', span([y for y in range(1800,2048) if rim(im[y,2300])]))
print('iPad BACK rim cols at y=125:', span([x for x in range(1650,2100) if rim(im[125,x])]))
print('iPad BACK rim rows at x=1880:', span([y for y in range(0,250) if rim(im[y,1880])]))
print('iPad START label S', ext('vs_ipad_4.png',white,(2190,1880,2250,1990),2))
print('iPad BACK label B', ext('vs_ipad_4.png',white,(1790,90,1825,150),2))
print('iPad Hyper H', ext('vs_ipad_4.png',white,(790,1810,812,1850),1))
print('iPad Legend L', ext('vs_ipad_4.png',white,(1150,700,1175,735),1))
dark=lambda p:(p[0]<50)&(p[1]<45)&(p[2]<70)
row=[x for x in range(760,1960) if dark(im[1920,x])]
runs=[];s=row[0];p=row[0]
for x in row[1:]:
    if x!=p+1: runs.append((s,p)); s=x
    p=x
runs.append((s,p)); print('iPad checkbox dark runs y=1920:',runs)
ruler('vs_ipad_4.png',(2040,1820,2620,2040),'crop_vs_ipad4_start.jpg',k=2)
ruler('vs_ipad_4.png',(1700,30,2040,220),'crop_vs_ipad4_back.jpg',k=2)
ruler('vs_gp_11.png',(1640,0,1920,260),'crop_vs_gp11_pause.jpg',k=3)
ruler('vs_ipad_2.png',(2400,0,2732,400),'crop_vs_ipad2_pause.jpg',k=2)
print('gp11 pause gold', ext('vs_gp_11.png',gold,(1700,90,1900,240),2))
print('ipad2 pause gold', ext('vs_ipad_2.png',gold,(2500,150,2732,380),2))
