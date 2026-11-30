"""Place old PR11 cut-outs onto natively scaled Keep floor and tagged hosts."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import numpy as np
from PIL import Image

spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec)
spec.loader.exec_module(P)
bg=P.floor(1)
cx,cy=P.W//2,P.H//2
views=[]
Q=Image.Resampling.LANCZOS

def crop(im,display,box):
    return im.crop(tuple(round(k*im.size[i%2]/display[i%2]) for i,k in enumerate(box)))

def host(path,display,box,target,axis=1):
    im=Image.open(P.ROOT/path).convert("RGBA")
    f=target/im.size[axis]
    im=crop(im,display,box)
    return im.resize(tuple(round(v*f) for v in im.size),Q)

im=P.source(5,"PR11-1")
art=P.tight(im).resize((89,40),Q)
leg=host("r5/refs/cut3/EN4-1.png",(300,480),(20,365,275,480),178)
v=bg.copy()
P.paste(v,art,cx+16,cy+20)
P.paste(v,leg,cx,cy+2)
views.append(v)
print("PR11-1 cue",P.tight(art).size)
P.check("PR11-1",art)

im=P.source(5,"PR11-2")
art=P.tight(im).resize((96,53),Q)
hooves=host("r4/refs/cut/KN1-1.png",(480,330),(129,258,307,330),96,0)
v=bg.copy()
P.paste(v,art,cx,cy+17)
P.paste(v,hooves,cx,cy+12)
views.append(v)
print("PR11-2 cue",P.tight(art).size,"four distinct samples remain under cropped original hooves")
P.check("PR11-2",art)

im=P.source(5,"PR11-3")
line=P.tight(crop(im,(480,320),(195,134,278,248))).resize((10,29),Q)
smoke=P.tight(crop(im,(480,320),(223,62,275,134)),7).resize((10,21),Q)
keg=host("r5/refs/cut3/EN4-3.png",(364,480),(192,326,319,480),178)
v=bg.copy()
P.paste(v,keg,cx,cy+19)
v.alpha_composite(line,(cx+4,cy-19))
v.alpha_composite(smoke,(cx+6,cy-40))
views.append(v)
print("PR11-3 fuse",P.tight(line).size,"smoke art rise",smoke.height)
P.check("PR11-3 fuse",line)
P.check("PR11-3 smoke",smoke)

im=P.source(5,"PR11-4")
art=P.tight(im).resize((27,27),Q)
crank=host("r5/refs/cut3/EN4-2.png",(424,480),(0,157,138,220),178)
v=bg.copy()
P.paste(v,crank,cx+16,cy)
P.paste(v,art,cx,cy)
views.append(v)
print("PR11-4 glint",P.tight(art).size)
P.check("PR11-4",art)

im=P.source(5,"PR11-5")
art=P.scale(im,0,96)
v=bg.copy()
P.paste(v,art)
views.append(v)
# Landmark box for the longest bright painted crack branch, not the
# separate secondary fork; coordinates on the 480 x 320 source preview.
tag=((277,153),(248,266))
x=(tag[1][0]-tag[0][0])*(art.width/(382-97))
y=(tag[1][1]-tag[0][1])*(art.height/(289-28))
print("PR11-5 alpha footprint art",art.size,"crack bright branch projected length",round(float(np.hypot(x,y)),2))
P.check("PR11-5 block with crack",art)
P.deliver(views,"PL-PR11",3)
