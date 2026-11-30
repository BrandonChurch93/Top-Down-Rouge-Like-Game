"""Compare the grounded main rosette train on the same 700-pixel camera view."""
from pathlib import Path
import json
import cv2
import numpy as np
from PIL import Image,ImageDraw

R=Path(__file__).resolve().parents[2]; S=R/"r6"; size=(700,394)
rows=[
    ("r5/clean/AT66-1_m4_t1.webp",(238,125,422,231)),
    ("r6/clean/AT156-1_m4_t1.webp",(139,133,543,242)),
    ("r6/clean/AT156-1_m4_t2.webp",(170,139,487,291)),
]
d=[]
for i,(p,box) in enumerate(rows):
    im=Image.open(R/p).convert("RGB").resize(size,Image.Resampling.LANCZOS)
    r,g,b=np.moveaxis(np.asarray(im.crop(box),dtype=np.int16),-1,0)
    # The slate, bone and bronze body pixels have much less green
    # dominance than the floor. Crop covers main train/legs down to moss;
    # exclude the copies. Opening removes texture flecks.
    raw=(np.maximum(r,b)>=g-4).astype("uint8")
    m=cv2.morphologyEx(raw,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    n,l,st,_=cv2.connectedComponentsWithStats(m)
    k=1+int(np.argmax(st[1:,-1])); x,y,w,h,count=map(int,st[k])
    x+=box[0];y+=box[1]
    assert x>box[0] and x+w<box[2], (p,box,(x,y,w,h))
    draw=ImageDraw.Draw(im)
    draw.rectangle((x,y,x+w-1,y+h-1),outline="#91f4f9",width=1)
    for yy,xx in zip(*np.where(l==k)):
        if not ((xx+yy)%12): draw.point((xx+box[0],yy+box[1]),fill="#91f4f9")
    im.save(S/f"tmp/AT156-1_m4_width_{i}.png")
    d.append(dict(path=p,bbox=[x,y,w,h],pixels=count))
print(json.dumps(dict(views=d,t1_change_pct=100*(d[1]["bbox"][2]/d[0]["bbox"][2]-1),t2_change_pct=100*(d[2]["bbox"][2]/d[0]["bbox"][2]-1)),indent=2))
