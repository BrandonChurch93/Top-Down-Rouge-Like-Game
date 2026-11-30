from PIL import Image, ImageDraw
import numpy as np
from topinset import runs, rows, cols, white, gold, L
def crop(src,out,label,lines):
    im=Image.open(src).convert('RGB'); W,H=im.size
    c=im.crop((0,0,W,360)).resize((W*2,720),Image.NEAREST)
    d=ImageDraw.Draw(c)
    for pt,colr in lines:
        y=pt*6; d.line([(0,y),(W*2,y)],fill=colr,width=3)
        d.rectangle([8,y+6,520,y+30],fill='white'); d.text((12,y+10),f'y = {pt} pt ({pt*3} px of {W}x{H}; 3 px per pt; 2x)  {label}',fill='black')
    for pt in range(0,121,10):
        yy=pt*6; d.line([(W*2-(40 if pt%20==0 else 20),yy),(W*2,yy)],fill=(0,255,255),width=2)
        if pt%20==0: d.text((W*2-75,yy+2),f'{pt}pt',fill=(0,255,255))
    c.save(out); print(out,c.size)
crop('vs_phone65_2.png','top_inset_vampiresurvivors_6.5in.png','VS vs_phone65_2.png',[(59,(255,0,255)),(47,(255,255,0))])
crop('vs_phone65_3.png','top_inset_vampiresurvivors_6.5in_b.png','VS vs_phone65_3.png',[(59,(255,0,255)),(47,(255,255,0))])
crop('sio_phone65_1.png','top_inset_survivorio_6.5in_marketing.png','SIO sio_phone65_1.png (marketing art)',[(59,(255,0,255)),(44,(255,255,0))])
w2=lambda r,g,b:(r>200)&(g>200)&(b>200)
dark=lambda p:(p[0]<50)&(p[1]<45)&(p[2]<75)
for f in ['vs_phone65_2.png','vs_phone65_3.png']:
    v=L(f); lv=v.sum(2)//3; W=v.shape[1]
    print(f,v.shape[1],v.shape[0])
    print(' xp frame gold rows x=600',runs([y for y in range(0,90) if gold(*v[y,600])]),'black rows',runs([y for y in range(0,90) if lv[y,600]<15]))
    print(' LV text rows',rows(v,(W-120,0,W-8,60),w2), 'cols',cols(v,(W-200,0,W,60),w2))
    print(' pause gold rows',rows(v,(W-110,90,W,300),gold,3),'cols',cols(v,(W-110,90,W,300),gold,3))
