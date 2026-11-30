"""Retake #2: re-register only the existing crack paint on the 96 px block."""
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
from math import hypot
import cv2
import numpy as np
from PIL import Image,ImageDraw

here=Path(__file__).parent
s=spec_from_file_location("props",here/"PL-PR7_props.py")
P=module_from_spec(s);s.loader.exec_module(P)
im=P.source(5,"PR11-5").resize((480,320),Image.Resampling.LANCZOS)
a=np.asarray(im).copy()
poly=Image.new("L",im.size)
ImageDraw.Draw(poly).polygon([(282,142),(302,147),(292,161),(267,178),(286,187),(303,173),(314,173),(299,193),(285,199),(267,215),(258,241),(256,275),(243,280),(240,252),(246,223),(252,201),(250,184),(263,163),(264,151)],fill=255)
m=np.asarray(poly)
R,G,B=[x.astype(np.int16) for x in a[:,:,:3].transpose(2,0,1)]
# Bright warm paint only, with continuous alpha along the softly painted edge.
opacity=np.clip((R-163)*3,0,255)*np.clip((G-B-10)*.028,0,1)
opacity=np.uint8(opacity)*(m>0)
mark=a.copy()
mark[:,:,3]=opacity
rem=np.uint8(opacity>16)
rem=cv2.dilate(rem,np.ones((7,7),np.uint8))
body=a.copy()
body[:,:,:3]=cv2.inpaint(a[:,:,:3],rem,5,cv2.INPAINT_TELEA)
art=P.scale(Image.fromarray(body),0,96)
# Two fixed measured endpoints, and a separate third point to retain a
# proportionate glow thickness. Only the crack is reprojected, not the block.
old=np.float32([[277,153],[248,266],[285,155]])
new=np.float32([[61,25],[45,81],[66,26]])
T=cv2.getAffineTransform(old,new)
crack=cv2.warpAffine(mark,T,art.size,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT)
c=crack.copy()
c[:,:,3]=np.bitwise_and(c[:,:,3],np.asarray(art)[:,:,3])
art.alpha_composite(Image.fromarray(c))
print("Native block width",P.tight(art).width,"registered crack endpoints",tuple(new[0]),tuple(new[1]),"span",hypot(*(new[0]-new[1])))
for u,v in new[:2].astype(int):
    print("old crack paint present within five px of registered endpoint",bool((c[max(v-5,0):v+6,max(u-5,0):u+6,3]>26).any()))
P.check("PL-PR11 registered crack paint",Image.fromarray(c))
print("native block danger"); P.check("PL-PR11 corrected block",art)

# The 4 other views stay byte-for-byte as PNG raster pixels. Replace only
# the corresponding block cell, which reuses the exact same floor patch.
big=Image.open(P.OUT/"PL-PR11_t1.png").convert("RGB")
v=P.floor(1)
P.paste(v,art)
big.paste(v.convert("RGB"),(P.W,P.H))
big.save(P.OUT/"PL-PR11_t2.png")
grey=Image.open(P.OUT/"PL-PR11_plate1_t1.png").convert("RGB")
box=(P.W//2-270,P.H//2-315,P.W//2+270,P.H//2+315)
grey.paste(v.crop(box).convert("L").convert("RGB"),(540,630))
grey.save(P.OUT/"PL-PR11_plate1_t2.png")
