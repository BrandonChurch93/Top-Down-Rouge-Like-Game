#!/usr/bin/env python3
"""Annotate the Phase II rig and measure relative to Phase I on a 212 px body axis."""
import json, sys
from math import hypot
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[2]
take=int(sys.argv[1]) if len(sys.argv)>1 else 2
inputs=(root/"r5/clean/EN35-1_t1.webp",root/f"r6/clean/EN100-1_t{take}.webp")
frames=[]
for p in inputs:
    im=Image.open(p).convert("RGBA")
    a=im.getchannel("A")
    im=im.crop(a.point(lambda q: 255 if q>=128 else 0).getbbox())
    frames.append(im.resize((round(im.width*212/im.height),212),Image.Resampling.LANCZOS))
annotation=root/f"r6/code/EN100-1_t{take}_landmarks.json"
data=json.loads(annotation.read_text()) if annotation.exists() else None
out=root/f"r6/tmp/EN100-1_t{take}_rulers.png"
z,pad=4,35
page=Image.new("RGB",(sum(im.width*z+pad for im in frames),212*z+45), "#293644")
pen=ImageDraw.Draw(page)
font=ImageFont.truetype("DejaVuSans.ttf",12)
xoff=pad
for i,im in enumerate(frames):
    tile=Image.new("RGBA",im.size,(69,84,102,255));tile.alpha_composite(im)
    page.paste(tile.convert("RGB").resize((im.width*z,212*z),Image.Resampling.NEAREST),(xoff,25))
    pen.text((xoff,4),f"{inputs[i].stem} | 1 mark = 10 px", font=font,fill="white")
    for y in range(0,212,10):
        pen.line((xoff-5,25+y*z,xoff,25+y*z),fill="white")
        pen.text((xoff-29,18+y*z),str(y),font=font,fill="white")
    for x in range(0,im.width,10):
        pen.text((xoff+x*z,212*z+26),str(x),font=font,fill="white")
    if data:
        marks=data["old" if i==0 else "new"]
        for label,(x,y) in marks.items():
            xx,yy=xoff+x*z,25+y*z
            pen.line((xx-6,yy,xx+6,yy),fill="#9cef93",width=2)
            pen.line((xx,yy-6,xx,yy+6),fill="#9cef93",width=2)
            pen.text((xx+5,yy-17),label,font=font,fill="#9cef93")
        if i==1:
            u,v,w,h=data["gap"]
            pen.rectangle((xoff+u*z,25+v*z,xoff+w*z,25+h*z),outline="#77dafa",width=2)
    xoff += im.width*z+pad
page.save(out)
print(out)
if not data:sys.exit(0)

def body_scale(m):
    return 212/(m["ground"][1]-m["crown"][1])

centres=[]
for m in (data["old"],data["new"]):
    k=body_scale(m)
    cx,cy=m["torso"]
    centres.append({l:((x-cx)*k,(y-cy)*k) for l,(x,y) in m.items()})
for l in ("crown","ground"):
    a,b=centres
    print(l,"torso-registered drift", round(hypot(a[l][0]-b[l][0],a[l][1]-b[l][1]),2))
f=body_scale(data["new"])
l,t,r,b=data["gap"]
crop=np.asarray(frames[1].getchannel("A"))[t:b,l:r]>=128
wide=[]
for row in crop:
    solid=np.where(row)[0]
    # An opening only counts with veil both before and after it.
    wide.append(max(np.diff(solid)-1,default=0)*f)
cur=best=0
for wid in wide:
    cur=cur+1 if wid>=6 else 0
    best=max(best,cur)
print("interior veil gap max width, consecutive rows >= 6 px",round(max(wide,default=0),2),round(best*f,2))
print("highest raised minus highest low thorn height",round((data["new"]["low thorn"][1]-data["new"]["lifted thorn"][1])*f,2))
