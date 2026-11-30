#!/usr/bin/env python3
"""grid7.py SRC OUT step x0 y0 x1 y1 scale : crop, upscale, then draw grid every step source px; labels readable."""
import sys
from PIL import Image, ImageDraw, ImageFont
a=sys.argv; src,out=a[1],a[2]; st=int(a[3]); x0,y0,x1,y1=map(int,a[4:8]); sc=float(a[8])
im=Image.open(src).convert("RGB").crop((x0,y0,x1,y1)); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.NEAREST)
d=ImageDraw.Draw(im)
try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",11)
except: f=None
for x in range((x0//st+1)*st,x1,st):
    X=(x-x0)*sc; c=(255,255,0) if x%(st*5)==0 else (0,200,255)
    d.line([(X,0),(X,im.height)],fill=c,width=1)
    if x%(st*5)==0 or sc*st>=30: d.text((X+1,1),str(x),fill=(255,60,60),font=f)
for y in range((y0//st+1)*st,y1,st):
    Y=(y-y0)*sc; c=(255,255,0) if y%(st*5)==0 else (0,200,255)
    d.line([(0,Y),(im.width,Y)],fill=c,width=1)
    if y%(st*5)==0 or sc*st>=30: d.text((1,Y+1),str(y),fill=(255,60,60),font=f)
im.save(out); print(out,im.size)
