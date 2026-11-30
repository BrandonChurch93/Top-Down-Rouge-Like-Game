from PIL import Image
import numpy as np
from vspause import ext, gold, white
im=np.asarray(Image.open('vs_ipad_4.png').convert('RGB')).astype(int)
dark=lambda p:(p[0]<50)&(p[1]<45)&(p[2]<70)
def runs(vals):
    if not vals: return []
    out=[];s=vals[0];p=vals[0]
    for x in vals[1:]:
        if x!=p+1: out.append((s,p)); s=x
        p=x
    out.append((s,p)); return out
print('iPad checkbox dark runs y=1910:',runs([x for x in range(760,1980) if dark(im[1910,x])]))
print('iPad checkbox dark rows x=850:',runs([y for y in range(1800,2010) if dark(im[y,850])]))
print('iPad START outline cols y=1930 (dark):',runs([x for x in range(2060,2640) if dark(im[1930,x])]))
print('iPad START S', ext('vs_ipad_4.png',white,(2235,1895,2300,1965),3))
print('iPad BACK B', ext('vs_ipad_4.png',white,(1820,95,1850,150),2))
print('iPad Hyper H', ext('vs_ipad_4.png',white,(800,1815,822,1850),2))
print('iPad Legend L', ext('vs_ipad_4.png',white,(1195,705,1225,745),2))
g=lambda p:(p[0]>180)&(p[1]>120)&(p[1]<235)&(p[2]<140)&(p[0]-p[2]>80)
print('iPad thumb gold rows x=1000:',runs([y for y in range(900,1800) if g(im[y,1000])]))
band=lambda p:(abs(p[0]-90)<6)&(abs(p[1]-92)<6)&(abs(p[2]-106)<6)
ys=[y for y in range(1400,1800) if band(im[y,1190])]; print('iPad highlight band y at x=1190:',ys[0],ys[-1],ys[-1]-ys[0]+1)
print('ipad2 pause gold', ext('vs_ipad_2.png',gold,(2620,170,2732,300),2))
im2=np.asarray(Image.open('vs_ipad_2.png').convert('RGB')).astype(int)
print('ipad2 pause dark cols y=230:',runs([x for x in range(2620,2732) if dark(im2[230,x])]),'rows x=2655:',runs([y for y in range(170,300) if dark(im2[y,2655])]))
