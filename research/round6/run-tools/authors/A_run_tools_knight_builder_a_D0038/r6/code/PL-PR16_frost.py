"""Snow proof: existing neutral cue paint with separate registered geometry."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from math import cos, sin, radians, hypot
import numpy as np
from PIL import Image, ImageDraw, ImageOps

spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec)
spec.loader.exec_module(P)
M=P.module("mark_paint")
L,S=P.L,.55
CX,CY=P.W//2,P.H//2
bg=P.floor(5)
copy=[]
views=[]
def xy(x,y,c=(CX,CY)):
    return (round(c[0]+x),round(c[1]+y*S))
def draw_poly(img,pts,fill):
    ImageDraw.Draw(img).polygon(pts,fill=fill)
def ground_outline(im,center,d):
    x,y=center
    ImageDraw.Draw(im).ellipse((x-d/2,y-d/2*S,x+d/2,y+d/2*S),outline="#c6dce6",width=1)

im=P.source(5,"PR16-1")
art=P.scale(im,0,320)
v=bg.copy()
# Body origin is independent of the old hairline shape. Its pale blue paint
# stays visible while the thin registered sector edges define true coverage.
P.paste(v,art,CX-115,CY)
copy.append(v.copy())
d=ImageDraw.Draw(v)
for r in (1.5*L,3.5*L):
    d.line([xy(r*cos(radians(t)),r*sin(radians(t))) for t in range(120,241)],fill="#d2e4ed",width=1)
for t in (120,240):
    d.line([xy(k*L*cos(radians(t)),k*L*sin(radians(t))) for k in (1.5,3.5)],fill="#d2e4ed",width=1)
d.ellipse((CX-3,CY-3,CX+3,CY+3),fill="#26343c",outline="#d2e4ed")
views.append(v)
P.check("PR16-1 neutral blind cue",art)

# The gold/dark snow contact is sampled from the authored icy arena wall,
# not sketched. Both geometry arms end at the same tagged point.
v=bg.copy()
source=P.source(3,"LA5")
edge=source.crop((1280,321,1566,595)).resize((315,302),Image.Resampling.LANCZOS)
o=np.asarray(edge).copy()
y,x=np.mgrid[:edge.height,:edge.width]
o[:,:,3]=np.minimum(o[:,:,3],np.clip(np.minimum.reduce([x,edge.width-1-x,y,edge.height-1-y])*6,0,255))
v.alpha_composite(Image.fromarray(o),(CX,CY-153))
base=np.asarray(v.convert("RGB"))
b=Image.new("1",v.size)
C=(CX+113,CY)
for angle in (145,215):
    A=radians(angle)
    heading=(cos(A),sin(A))
    normal=(-heading[1]*.18*L/2,heading[0]*.18*L/2)
    end=(2.30*L*heading[0],2.30*L*heading[1])
    poly=[xy(x,y,C) for x,y in [normal,(-normal[0],-normal[1]),(end[0]-normal[0],end[1]-normal[1]),(end[0]+normal[0],end[1]+normal[1])]]
    draw_poly(b,poly,1)
    dx=(poly[2][0]+poly[3][0]-poly[0][0]-poly[1][0])/2
    dy=(poly[2][1]+poly[3][1]-poly[0][1]-poly[1][1])/2/S
    print("PR16-2 rebound off reversed approach",abs(180-angle),"degrees; registered length",hypot(dx,dy),"ground width",.18*L)
# Use the established narrow-mark outline path. At this projected width the
# normal 6 px edge consumes nearly every centre pixel; report it plainly.
mask=np.asarray(b).astype(bool)
result,out,inner,spill=M.paint(base,mask,opaque_core=True)
print("PR16-2 standard danger perimeter spill/pale/core",spill,int(inner.sum()),int((mask & ~out & ~inner).sum()))
width=.18*L*S/hypot(cos(radians(35)),S*sin(radians(35)))
print("narrow-mark-edge projected width",width,"contrast",M.contrast(result,base,out,inner,(slice(None),slice(None)),spill))
v=Image.fromarray(result).convert("RGBA")
views.append(v);copy.append(v.copy())

for i in (4,5):
    im=P.source(5,f"PR16-{i}")
    if i==5:
        w,h=im.size
        # Hand tag the ring separately, retaining its outgoing tether wisp.
        ring=im.crop((round(w*.10),0,round(w*.75),h))
        factor=178/P.tight(ring).width
        art=P.tight(im.resize(tuple(round(n*factor) for n in im.size),Image.Resampling.LANCZOS))
        v=bg.copy()
        P.paste(v,art,CX+17,CY)
        print("PR16-5 ring register 178 px; rendered full extents including wisp",art.size)
    else:
        art=P.tight(im).resize((178,98),Image.Resampling.LANCZOS)
        v=bg.copy()
        P.paste(v,art)
        print("PR16-4 exact device projected extents",P.tight(art).size)
    copy.append(v.copy())
    ground_outline(v,(CX,CY),178)
    views.append(v)
    P.check(f"PR16-{i} neutral source",im)
box=(CX-370,CY-270,CX+370,CY+270)
if not (P.OUT/"PL-PR16_t1.png").exists():
    P.sheet(views,"PL-PR16_t1.png",2)
if not (P.OUT/"PL-PR16_plate1_t1.png").exists():
    P.sheet([ImageOps.grayscale(v.crop(box)).convert("RGB") for v in copy],"PL-PR16_plate1_t1.png",2)
print("PR16-1 blind sector inner and outer guide",1.5*L,3.5*L,"degree opening",120)
print("PR16-4 and PR16-5 registered guides",178)
