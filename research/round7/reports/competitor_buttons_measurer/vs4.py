from PIL import Image
import numpy as np
im=np.asarray(Image.open('vs_phone_4.png').convert('RGB')).astype(int)
def mask(fn,box):
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]
    m=fn(sub[...,0],sub[...,1],sub[...,2])
    ys,xs=np.where(m)
    return (xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0,'w',xs.max()-xs.min()+1,'h',ys.max()-ys.min()+1,'n',m.sum())
gold=lambda r,g,b:(r>200)&(g>150)&(g<235)&(b<150)
white=lambda r,g,b:(r>225)&(g>225)&(b>225)
print('START gold plate edge, box (660,1990,1242,2200):',mask(gold,(660,1990,1242,2200)))
print('MUSIC gold plate edge, box (40,1990,650,2200):',mask(gold,(40,1990,650,2200)))
print('BACK gold edge, box (900,0,1160,110):',mask(gold,(900,0,1160,110)))
print('START label white, box (800,2040,1120,2140):',mask(white,(800,2040,1120,2140)))
print('BACK label white, box (960,25,1090,75):',mask(white,(960,25,1090,75)))
# pixel colours
for (x,y) in [(700,2090),(705,2090),(710,2090),(1245,2090),(1250,2090),(630,2090),(635,2090),(85,2090),(80,2090)]:
    print((x,y),im[y,x])
