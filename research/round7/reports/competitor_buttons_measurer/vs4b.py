from PIL import Image
import numpy as np
im=np.asarray(Image.open('vs_phone_4.png').convert('RGB')).astype(int)
def ext(fn,box,n=1):
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]
    m=fn(sub[...,0],sub[...,1],sub[...,2])
    ys=np.where(m.sum(1)>=n)[0]; xs=np.where(m.sum(0)>=n)[0]
    return f'box{box}: x {xs.min()+x0}..{xs.max()+x0} (w {xs.max()-xs.min()+1}), y {ys.min()+y0}..{ys.max()+y0} (h {ys.max()-ys.min()+1})'
white=lambda r,g,b:(r>215)&(g>215)&(b>215)
yellow=lambda r,g,b:(r>200)&(g>200)&(b<90)
gold=lambda r,g,b:(r>180)&(g>120)&(g<235)&(b<140)&(r-b>80)
dark=lambda r,g,b:(r<50)&(g<45)&(b<70)
print('START gold cols at y=2090:', [x for x in range(600,1242) if gold(*im[2090,x])][:3], [x for x in range(600,1242) if gold(*im[2090,x])][-3:])
print('START gold rows at x=900:', [y for y in range(1990,2208) if gold(*im[y,900])][:3],[y for y in range(1990,2208) if gold(*im[y,900])][-3:])
print('MUSIC gold cols at y=2090:', [x for x in range(0,640) if gold(*im[2090,x])][:3], [x for x in range(0,640) if gold(*im[2090,x])][-3:])
print('pixels left of START at y=2090:', [tuple(im[2090,x]) for x in range(648,668,2)])
print('pixels below START at x=900:', [tuple(im[y,900]) for y in range(2160,2184,2)])
print('BACK gold cols y=50:', [x for x in range(900,1242) if gold(*im[50,x])][:2],[x for x in range(900,1242) if gold(*im[50,x])][-2:], 'rows x=1030:', [y for y in range(0,120) if gold(*im[y,1030])][:2],[y for y in range(0,120) if gold(*im[y,1030])][-2:])
print('S of START', ext(white,(810,2050,865,2140)))
print('B of BACK', ext(white,(990,30,1012,70)))
print('H of Hyper', ext(white,(140,1770,165,1815)))
print('L of Limit', ext(white,(650,1765,670,1795)))
print('F of Fate', ext(white,(455,1060,480,1100)))
print('L of Legend', ext(white,(455,820,480,870)))
print('T of Time Limit', ext(white,(180,350,210,395)))
print('S of Stage Selection', ext(white,(370,720,400,790)))
print('G of Green Acres (yellow)', ext(yellow,(160,1060,195,1100)))
print('2 of 253003', ext(white,(610,55,640,110)))
# checkbox outer: dark columns along y=1880
row=[x for x in range(120,1100) if dark(*im[1880,x])]
import itertools
runs=[];s=row[0];p=row[0]
for x in row[1:]:
    if x!=p+1: runs.append((s,p)); s=x
    p=x
runs.append((s,p)); print('checkbox dark runs y=1880:',runs)
col=[y for y in range(1780,1960) if dark(*im[y,350])]; print('checkbox dark rows at x=350:',col[0],col[-1])
# thumbnails: gold frame rows at x=300
col=[y for y in range(780,1720) if gold(*im[y,300])]
runs=[];s=col[0];p=col[0]
for y in col[1:]:
    if y>p+3: runs.append((s,p)); s=y
    p=y
runs.append((s,p)); print('thumb gold runs along x=300:',runs)
print('thumb gold cols at y=1120:',[x for x in range(90,480) if gold(*im[1120,x])][:2],[x for x in range(90,480) if gold(*im[1120,x])][-2:])
# highlighted row band: sample colours down x=1000
print('col x=1000 colours y 1480..1720 step 8:',[tuple(im[y,1000]) for y in range(1480,1720,8)])
print('row y=1690 colours x 440..1110 step 40:',[tuple(im[1690,x]) for x in range(440,1110,40)])
