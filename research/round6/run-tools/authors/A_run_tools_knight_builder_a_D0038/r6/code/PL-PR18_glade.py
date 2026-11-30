"""PR18 native proof; existing harmless paint on moss plus a mark_paint sample."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import numpy as np
from PIL import Image

spec=spec_from_file_location("P",Path(__file__).with_name("PL-PR7_props.py"))
P=module_from_spec(spec)
spec.loader.exec_module(P)
M=P.module("mark_paint")
S=.55
CX,CY=P.W//2,P.H//2
bg=P.floor(7)
haze=P.tight(P.source(5,"PR18-4"),7).resize((309,170),Image.Resampling.LANCZOS)
v=bg.copy()
P.paste(v,haze)
silk=P.tight(P.source(5,"PR18-5")).resize((116,53),Image.Resampling.LANCZOS)
w=bg.copy()
P.paste(w,silk)
yy,xx=np.ogrid[:P.H,:P.W]
# A separate controlled proof: a compact ground reference ring appears
# above the haze, not in the neutral material or its gameplay footprint.
rr=np.hypot(xx-CX,(yy-CY)/S)
mask=(rr<=100)&(rr>=73)
motion=(np.sin(np.arctan2((yy-CY)/S,xx-CX)*6)>.89)&mask
paint,outer,inner,over=M.paint(np.array(v.convert("RGB")),mask,motion=motion)
markproof=Image.fromarray(paint).convert("RGBA")
P.sheet([v,w,markproof],"PL-PR18_t1.png",3)
from PIL import ImageOps
box=(CX-200,CY-180,CX+200,CY+180)
P.sheet([ImageOps.grayscale(x.crop(box)).convert("RGB") for x in [v,w,markproof]],"PL-PR18_plate1_t1.png",3)
print("Native phone cells",v.size,w.size,markproof.size)
print("Haze source alpha bounds at 7/255",P.tight(haze,7).size,"guide projected",309,170)
print("Silk silhouette endpoints and art rise",P.tight(silk).size,"guide",116,53)
print("Conserved floor outside sample geometry",over==0,"visible sample edges",int(outer.sum()),int(inner.sum()))
assert max(abs(P.tight(haze,7).width-309),abs(P.tight(haze,7).height-170),abs(P.tight(silk).width-116),abs(P.tight(silk).height-53))<=2
P.check("PR18-4 neutral layer",haze)
P.check("PR18-5 neutral layer",silk)
