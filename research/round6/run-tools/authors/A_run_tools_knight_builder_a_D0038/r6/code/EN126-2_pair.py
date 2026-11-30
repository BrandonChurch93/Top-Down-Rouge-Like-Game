#!/usr/bin/env python3
"""Strong-form desk plates and named-cue numerical tests at fixed common scales."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps

root=Path(__file__).resolve().parents[2]
r=root/"r6"
# Coordinates marked against the common full-width 220 px previews,
# not independently scale-fit boxes or full-sprite masks.
rows={
    "EN126-2":("EN33-2_t2",((65,13,98,48),(145,31,209,177),(60,178,171,233))),
    "EN127-1":("EN34-1_t1",((50,34,93,64),(91,87,128,121))),
    "EN127-2":("EN34-3_t1",((24,74,86,110),)),
}
spec=spec_from_file_location("stronger",root/"game/research/round6/tools/stronger_cue_check.py")
tool=module_from_spec(spec);spec.loader.exec_module(tool)
pic=sys.argv[1]
take=int(sys.argv[2]) if len(sys.argv)>2 else 1
plain,boxes=rows[pic]
old=Image.open(root/f"r5/clean/{plain}.webp").convert("RGBA")
new=Image.open(r/f"clean/{pic}_t{take}.webp").convert("RGBA")
assert old.size==new.size,"Needs a common body reference scale"
alpha=old.getchannel("A")
b=alpha.point(lambda v: 255 if v>=128 else 0).getbbox()
long=max(b[2]-b[0],b[3]-b[1])
floor=Image.open(r/"tmp/LA7_moss.png").convert("RGB")
out=r/"tmp"/f"stronger_{pic}_t{take}";out.mkdir(parents=True,exist_ok=True)
for n in (148,178):
    f=n/long
    dims=tuple(round(x*f) for x in old.size)
    both=[im.resize(dims,Image.Resampling.LANCZOS) for im in (old,new)]
    size=(max(256,dims[0]+20),max(224,dims[1]+20))
    x0,y0=(size[0]-dims[0])//2,(size[1]-dims[1])//2
    bg=ImageOps.fit(floor,size,Image.Resampling.LANCZOS)
    arr=[]; comp=[]
    for im in both:
        lay=Image.new("RGBA",size)
        lay.paste(im,(x0,y0))
        arr.append(np.asarray(lay))
        v=bg.convert("RGBA");v.alpha_composite(lay)
        comp.append(v.convert("RGB"))
    both_stronger=Image.fromarray(arr[1])
    both_stronger.save(out/f"{n}_stronger_rgba.png")
    roi=Image.new("1",size);dr=ImageDraw.Draw(roi)
    for x,y,u,v in boxes:
        k=dims[0]/220
        dr.rectangle((x0+round(k*x),y0+round(k*y),x0+round(k*u),y0+round(k*v)),fill=1)
    result=tool.measure(*arr,np.asarray(bg),np.asarray(roi))
    print(pic,n,result)
    for greys in (False,True):
        page=Image.new("RGB",(2*size[0]+10,size[1]),"#262f35")
        # Deterministic alternating blind order with no labels on the plate.
        order=(1,0) if (n==148)^greys else (0,1)
        for i,j in enumerate(order):
            im=comp[j]
            page.paste(ImageOps.grayscale(im) if greys else im,(i*(size[0]+10),0))
        page.save(out/f"{n}_{'grey' if greys else 'color'}.png")
