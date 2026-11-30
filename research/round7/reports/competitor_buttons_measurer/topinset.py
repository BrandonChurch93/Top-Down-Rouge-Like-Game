from PIL import Image, ImageDraw
import numpy as np
def crop(src,out,label):
    im=Image.open(src).convert('RGB'); W,H=im.size
    c=im.crop((0,0,W,360)).resize((W*2,720),Image.NEAREST)
    d=ImageDraw.Draw(c)
    y=59*3*2
    d.line([(0,y),(W*2,y)],fill=(255,0,255),width=3)
    d.rectangle([8,y+6,560,y+34],fill='white'); d.text((12,y+10),f'y = 59 pt (177 px of {W}x{H}; 3 px per pt; shown at 2x)  {label}',fill='black')
    for pt in range(0,121,10):
        yy=pt*6; d.line([(W*2-(40 if pt%20==0 else 20),yy),(W*2,yy)],fill=(0,255,255),width=2)
        if pt%20==0: d.text((W*2-75,yy+2),f'{pt}pt',fill=(0,255,255))
    c.save(out); print(out,c.size)
crop('sio_gp_07.png','top_inset_survivorio.png','Survivor.io sio_gp_07.png')
crop('vs_phone_2.png','top_inset_vampiresurvivors.png','Vampire Survivors vs_phone_2.png')
def L(f): return np.asarray(Image.open(f).convert('RGB')).astype(int)
def runs(vals):
    out=[]; 
    if not vals: return out
    s=p=vals[0]
    for v in vals[1:]:
        if v!=p+1: out.append((s,p)); s=v
        p=v
    out.append((s,p)); return out
def rows(im,box,fn,n=2):
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]; m=fn(sub[...,0],sub[...,1],sub[...,2])
    r=np.where(m.sum(1)>=n)[0]; return (int(r.min()+y0),int(r.max()+y0)) if len(r) else None
def cols(im,box,fn,n=2):
    x0,y0,x1,y1=box; sub=im[y0:y1,x0:x1]; m=fn(sub[...,0],sub[...,1],sub[...,2])
    r=np.where(m.sum(0)>=n)[0]; return (int(r.min()+x0),int(r.max()+x0)) if len(r) else None
white=lambda r,g,b:(r>230)&(g>230)&(b>230)
s=L('sio_gp_07.png')
print('SIO size',s.shape[1],s.shape[0])
lum=s.sum(2)//3
print('SIO pause col x=30 dark(<40) runs',runs([y for y in range(0,170) if lum[y,30]<40]))
print('SIO pause col x=30 colours every 4px:',[(y,tuple(int(v) for v in s[y,30])) for y in range(0,60,4)])
print('SIO pause glyph white rows',rows(s,(40,30,130,130),white))
print('SIO timer white rows',rows(s,(480,0,760,110),white),'cols',cols(s,(480,0,760,110),white))
print('SIO x1 btn black rows at x=800',runs([y for y in range(0,170) if lum[y,800]<30]))
print('SIO coin 1400 rows',rows(s,(1140,20,1225,75),white),' skull 2554 rows',rows(s,(1140,80,1225,135),white))
print('SIO xp bar white outline rows at x=600',runs([y for y in range(120,260) if lum[y,600]>235]))
print('SIO top band colours x=600 every 4px:',[(y,tuple(int(v) for v in s[y,600])) for y in range(0,24,4)])
v=L('vs_phone_2.png'); lv=v.sum(2)//3
gold=lambda r,g,b:(r>190)&(g>140)&(b<140)&(r-b>90)
print('VS size',v.shape[1],v.shape[0])
print('VS xp bar frame: gold rows at x=600',runs([y for y in range(0,80) if gold(*v[y,600])]),' black rows',runs([y for y in range(0,80) if lv[y,600]<15]))
print('VS LV text rows',rows(v,(1128,0,1235,50),white))
print('VS pause gold rows',rows(v,(1160,110,1225,240),gold),'cols',cols(v,(1160,110,1225,240),gold))
dark=lambda p:(p[0]<50)&(p[1]<45)&(p[2]<75)
print('VS pause dark rows at x=1185',runs([y for y in range(110,240) if dark(v[y,1185])]))
print('VS pause dark cols at y=170',runs([x for x in range(1150,1242) if dark(v[170,x])]))
w2=lambda r,g,b:(r>200)&(g>200)&(b>200)
print('VS timer rows',rows(v,(590,95,740,170),w2,3),' kills rows',rows(v,(830,85,900,135),w2,3),' gold rows',rows(v,(1080,90,1200,135),w2,3))
print('VS weapon icons: first non-grass rows at x=75? colours',[(y,tuple(int(c) for c in v[y,75])) for y in range(84,104,2)])
for f in ['vs_phone_1.png','vs_phone_3.png']:
    q=L(f); print(f,'pause gold rows',rows(q,(1160,110,1225,240),gold),'timer rows',rows(q,(560,95,760,170),w2,3))
