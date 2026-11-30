"""PR8 source cut-outs on LA8. Art scale is native 96.4 px/L."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from math import hypot, sqrt
import numpy as np
from PIL import Image, ImageDraw

s = spec_from_file_location("props",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(s)
s.loader.exec_module(P)
S=.55
bg=P.floor(8)
views=[]

def tagscale(im,ref,p,q,wanted,projection=1):
    x=(p[0]-q[0])*im.width/ref[0]
    y=(p[1]-q[1])*im.height/ref[1]
    f=wanted/hypot(x,y/projection)
    art=im.resize(tuple(round(d*f) for d in im.size),Image.Resampling.LANCZOS)
    actual=hypot(x*art.width/im.width,y*art.height/im.height/projection)
    return P.tight(art),actual

for i in range(1,6):
    code=f"PR8-{i}"
    im=P.source(5,code)
    if i==1:
        art=P.scale(im,1,289); actual=art.height; wanted=289
    elif i==2:
        wanted=289
        art,actual=tagscale(im,(640,253),(143,216),(506,110),wanted,S)
    elif i==3:
        art=P.scale(im,1,241); actual=art.height; wanted=241
        print("PR8-3 planter approximate lip width from tagged source", (454-171)/ (627-6)*241)
    elif i==4:
        art=P.scale(im,0,386); actual=art.width; wanted=386
    else:
        wanted=96
        art,actual=tagscale(im,(640,427),(145,135),(464,245),wanted)
    print(code, "primary",round(actual,2), "expected",wanted,"alpha",art.size)
    P.check(code,art)
    assert abs(actual-wanted)<2
    view=bg.copy()
    P.paste(view,art)
    views.append(view)

canvas=P.source(5,"PR8-6")
w,h=canvas.size
region=lambda box: canvas.crop(tuple(round(v*(w/640 if k%2==0 else h/427)) for k,v in enumerate(box)))
star=P.scale(region((250,110,390,245)),0,24)
const=P.tight(region((436,127,580,235))).resize((48,29),Image.Resampling.LANCZOS)
source=np.asarray(canvas.resize((640,427),Image.Resampling.LANCZOS))
# Warp only the legacy painted arc strip by column onto the exact registered
# projected radius, retaining each painted cross-section's edge and gilding.
R=3.5*P.L
arc=Image.new("RGBA",(601,120))
a=np.asarray(arc).copy()
for x in range(601):
    tx=x-300
    sx=round(50+540*x/600)
    y0=int(190+116*(1-((sx-320)/280)**2))
    ys=np.nonzero(source[max(0,y0-18):y0+20,sx,3]>=30)[0]+max(0,y0-18)
    if not len(ys):
        continue
    sy=source[ys.min():ys.max()+1,sx]
    ty=round(S*(sqrt(R*R-tx*tx)-sqrt(R*R-300*300)))+8
    a[ty-2:ty+3,x]=np.asarray(Image.fromarray(sy.reshape(-1,1,4)).resize((1,5),Image.Resampling.LANCZOS))[:,0]
arc=Image.fromarray(a)
v=bg.copy()
cx,cy=P.W//2,P.H//2
P.paste(v,star,cx-90,cy-45)
P.paste(v,const,cx+90,cy-45)
P.paste(v,arc,cx,cy+55)
views.append(v)
for name,im in [("star",star),("constellation",const),("arc",arc)]:
    P.check("PR8-6 "+name,im)
    print("PR8-6",name,"alpha bounds",P.tight(im).size)
height_errors=[]
for x in range(601):
    idx=np.where(a[:,x,3]>=30)[0]
    if idx.size:
        yy=idx.mean()-8+S*sqrt(R*R-300**2)
        height_errors.append(abs(hypot(x-300,yy/S)-R))
print("PR8-6 radius", R,"max ground radial fit error",round(max(height_errors),2))
assert max(height_errors)<2

name="PL-PR8"
P.sheet(views,name+"_t1.png",3)
box=(cx-350,cy-315,cx+350,cy+315)
grey=[Image.fromarray(np.asarray(p.crop(box).convert("L"))).convert("RGB") for p in views]
P.sheet(grey,name+"_plate1_t1.png",3)
