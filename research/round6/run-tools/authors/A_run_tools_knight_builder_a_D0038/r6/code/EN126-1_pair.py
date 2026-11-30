"""Common-anchor stronger-form reviewer pairs; no edits to clean art."""
from importlib.util import spec_from_file_location, module_from_spec
from pathlib import Path
import json,sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps

R=Path(__file__).resolve().parents[2]; S=R/"r6"
take=int(sys.argv[1]) if len(sys.argv)>1 else 1
sp=spec_from_file_location("cue",R/"game/research/round6/tools/stronger_cue_check.py")
cue=module_from_spec(sp);sp.loader.exec_module(cue)
src=[S/"clean/EN99-1_c_t2.webp",S/f"clean/EN126-1_t{take}.webp"]
# Tags: full native coordinates, plain picked body length 655.9; mappable
# rear-bark/nose and planted foreknuckle floor anchor. Preserve aspect.
cal={1:((615.0,(1250,1008)),((8,763),(352,1023))),
     2:((529.7,(1457,785)),((17,526),(746,854)))}
if take not in cal and len(sys.argv)<3:
    raise SystemExit("For a new take pass its tagged baseline/anchors JSON.")
body=(655.9,(1058,918))
if len(sys.argv)>=3: info=json.loads(Path(sys.argv[2]).read_text())
else: info=cal[take]
calib=(body,info[0])
canvas=(600,410); anchor=(501,277)
floor=ImageOps.fit(Image.open(S/"tmp/LA7_moss.png").convert("RGB"),canvas,Image.Resampling.LANCZOS)
dst=S/f"tmp/stronger_EN126-1_t{take}"; dst.mkdir(exist_ok=True)
result={}
for n in (148,178):
    layers=[]; comp=[]; masks=[]
    for i,(path,(span,(ax,ay))) in enumerate(zip(src,calib)):
        im=Image.open(path).convert("RGBA")
        f=n/span
        scaled=im.resize(tuple(round(v*f) for v in im.size),Image.Resampling.LANCZOS)
        q=(anchor[0]-round(ax*f),anchor[1]-round(ay*f))
        layer=Image.new("RGBA",canvas); layer.paste(scaled,q)
        layers.append(layer)
        c=floor.convert("RGBA");c.alpha_composite(layer);comp.append(c.convert("RGB"))
        mask=Image.new("L",canvas)
        # Left-side prop extent only. Exclude the body and the diagnostic crop border.
        prop=(((6,532),(424,918)) if i==0 else tuple(tuple(p) for p in info[1]))
        a,b=prop
        ImageDraw.Draw(mask).rectangle(tuple(round(z*f)+q[k%2] for k,z in enumerate((*a,*b))),fill=255)
        masks.append(np.asarray(mask)>=128)
    roi=masks[0]|masks[1]
    result[n]=cue.measure(*(np.asarray(l) for l in layers),np.asarray(floor),roi)
    for grey in (False,True):
        page=Image.new("RGB",(2*canvas[0]+8,canvas[1]),"#242b30")
        order=(1,0) if (n==148)^grey else (0,1)
        for x,i in enumerate(order):
            page.paste(ImageOps.grayscale(comp[i]) if grey else comp[i],(x*(canvas[0]+8),0))
        page.save(dst/f"{n}_{'grey' if grey else 'color'}.png")
    for i,name in enumerate(("plain","stronger")): layers[i].save(dst/f"{n}_{name}.png")
    Image.fromarray(roi.astype(np.uint8)*255).save(dst/f"{n}_cue.png")
print(json.dumps(result,indent=2))
