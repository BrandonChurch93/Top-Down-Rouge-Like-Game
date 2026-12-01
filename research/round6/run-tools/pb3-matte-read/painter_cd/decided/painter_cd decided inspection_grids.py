#!/usr/bin/env python3
import sys
from pathlib import Path
from PIL import Image,ImageDraw
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from independent_matte import WORK,src

REGION={
 'AT3-1_m6_t1':(665,370,1250,850),
 'AT2-3_m6_t1':(295,470,1310,610),
 'AT5-1_m4_t1':(600,485,1030,660),
 'AT23-5_m3_t1':(235,280,1450,640),
 'AT23-6_m3_t1':(295,180,1080,415),
 'AT23-6_m4_t1':(305,220,1080,430),
 'AT24-2_m1_t1':(140,225,1430,550),
 'AT61-1_m1_t2':(105,170,1550,770),
}

for n,p,w in src():
 if n not in REGION: continue
 x,y,x1,y1=REGION[n]
 for j,f in enumerate((p,*w)):
    b=Image.open(f).convert('RGBA').crop((x,y,x1,y1))
    o=Image.new('RGBA',b.size);d=ImageDraw.Draw(o)
    for X in range((x+49)//50*50,x1,50):
      d.line((X-x,0,X-x,y1-y),fill=(255,255,255,63))
      for Y in range((y+49)//50*50,y1,50):
        d.text((X-x+2,Y-y),f'{X},{Y}',fill='white',stroke_width=1,stroke_fill='black')
    for Y in range((y+49)//50*50,y1,50):
      d.line((0,Y-y,x1-x,Y-y),fill=(255,255,255,63))
    Image.alpha_composite(b,o).convert('RGB').save(WORK/f'decided-grid-{n}-{j}.jpg',quality=91)
