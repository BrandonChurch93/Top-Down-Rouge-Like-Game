import sys
from PIL import Image, ImageDraw, ImageFont
f=sys.argv[1]; out=sys.argv[2]
crop=tuple(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 and sys.argv[3]!='-' else None
step=int(sys.argv[4]) if len(sys.argv)>4 else 100
sc=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
shown=tuple(map(int,sys.argv[6].split(','))) if len(sys.argv)>6 else None
im=Image.open(f).convert('RGB')
if shown: im=im.crop(shown)
x0,y0=0,0
if crop: im=im.crop(crop); x0,y0=crop[0],crop[1]
im=im.resize((round(im.width*sc),round(im.height*sc)),Image.LANCZOS)
d=ImageDraw.Draw(im)
try: fn=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
except: fn=None
import math
gx=math.ceil(x0/step)*step
while (gx-x0)*sc<im.width:
    X=(gx-x0)*sc; d.line([(X,0),(X,im.height)],fill=(0,255,255) if gx%(step*5) else (255,255,0),width=1); d.text((X+2,2),str(gx),fill=(255,255,0),font=fn); gx+=step
gy=math.ceil(y0/step)*step
while (gy-y0)*sc<im.height:
    Y=(gy-y0)*sc; d.line([(0,Y),(im.width,Y)],fill=(0,255,255) if gy%(step*5) else (255,255,0),width=1); d.text((2,Y+2),str(gy),fill=(255,255,0),font=fn); gy+=step
im.save(out)
