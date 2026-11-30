"""Prepare one body-free locked backdrop and one small named ACE style detail."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
import cv2

S=Path(__file__).resolve().parents[1]
src=S/"clean/AT170-1_m1_t1.webp"
im=Image.open(src).convert("RGB")
w,h=im.size
a=np.asarray(im)
# Known m1 native foreground rectangle, enlarged to contain shadow/chain.
# An offset comes from bare moss in the same picture. Only the disposable
# background input is edited, never the immutable candidate.
box=(29,295,821,656)
x,y,r,b=box
m=np.zeros(a.shape[:2],np.uint8);m[y:b,x:r]=1
yy,xx=np.indices(m.shape)
moss=a[(yy+20)%h,(xx+720)%w]
dist=cv2.distanceTransform(m,cv2.DIST_L2,5)
alpha=np.minimum(dist/18,1)[...,None]
out=a.copy()
out[m>0]=np.rint((a*(1-alpha)+moss*alpha)[m>0]).astype(np.uint8)
assert np.array_equal(out[m==0],a[m==0])
Image.fromarray(out).save(S/"tmp/AT170-1_m1_locked_floor.png")
# The approved reference names ACE1 as a style anchor. Limit it to a quiet
# moss brushwork detail, rather than passing its full staged illustration.
p=Image.open(S.parent/"r3/refs/ACE1.png").convert("RGB")
u,v=p.size
p.crop((round(.62*u),round(.50*v),round(.66*u),round(.55*v))).save(S/"tmp/AT170-1_ACE1_brush_detail.png")
