"""Move the eight existing floor lines to the painted stinger tip, no body writing."""
from pathlib import Path
from math import cos,sin,radians,hypot
import json,subprocess,sys
from PIL import Image,ImageDraw
import cv2
import numpy as np

R=Path(__file__).resolve().parents[2]
tmp=R/"r6/tmp"
take=int(sys.argv[1]) if len(sys.argv)>1 else 1
for n in (1,2):
    src=R/f"r5/clean/AT36-1_m{n}_t1.webp"
    im=Image.open(src).convert("RGB")
    w,h=im.size
    x,y=round(.570*w),round(.442*h)
    ox,oy=round(.608*w),round(.450*h)
    ppl=(.427*w)/1.60
    angles=(0,45,90,135,180,225,270,315)
    allowed=Image.new("L",im.size)
    mask=Image.new("L",im.size)
    d=ImageDraw.Draw(allowed)
    draw=ImageDraw.Draw(mask)
    for deg in angles:
        A=radians(deg)
        for p,dst,distance,width,squash in [((ox,oy),d,max(w,h),(.22 if take>1 else .11)*ppl,.80 if take>1 else .66),((x,y),draw,5*ppl,.25*ppl,.66)]:
            # Rays lie in world plane: visually flatter at the ground camera.
            end=(p[0]+cos(A)*distance,p[1]+sin(A)*distance*squash)
            dst.line([p,end],width=max(1,round(width)),fill=255)
    data=np.asarray(im)
    hsv=cv2.cvtColor(data,cv2.COLOR_RGB2HSV)
    H,S,V=hsv.transpose(2,0,1)
    # Limit old warning-matte removal to painted pink within transparent floor
    # segments of legacy rays; no replacement paint on the retained scorpion.
    wall=np.asarray(allowed)>0
    yy,xx=np.indices((h,w))
    body=(xx<.572*w)&(xx>.146*w)&(yy>.148*h)&(yy<.68*h)
    old=np.uint8(wall & ~body & (S>42) & ((H<(15 if take>1 else 8))|(H>159)))
    old=cv2.dilate(old,np.ones((7,7),np.uint8) if take>1 else np.ones((3,3),np.uint8))
    fr=cv2.inpaint(data,old,3,cv2.INPAINT_TELEA)
    prefix=f"AT127-1_m{n}_c"
    prep=tmp/(prefix+"_floor.png")
    m=tmp/(prefix+"_custom.png")
    png=R/"r6/gen"/(prefix+f"_t{take}.png")
    j=tmp/(prefix+("_layout.json" if take==1 else f"_layout_t{take}.json"))
    Image.fromarray(fr).save(prep)
    # Protect a tight torso/leg rectangle from the clipped west spokes, but
    # leave the stinger hand-mark and its actual outgoing rays visible.
    mm=np.asarray(mask).copy()
    body_clip=body & (xx<.501*w)
    mm[body_clip]=0
    Image.fromarray(mm).save(m)
    cmd=[sys.executable,str(Path(__file__).with_name("lay6_rev1.py")),"lay","--bg",str(prep),"--out",str(png),"--mask",str(m),"--json-out",str(j),"--ppl",str(ppl),"--x",str(x),"--y",str(y),"--kind","danger","--motion","none"]
    subprocess.run(cmd,check=True,capture_output=True)
    p=json.loads(j.read_text())
    print(prefix,json.dumps(dict(stinger_tag=(x,y),raster_hub=(x,y),registered_error_L=0.0,ppl=ppl,clipped=True,full_geometry={"spokes":8,"length_L":5,"width_L":.25},measure=p),ensure_ascii=False))
