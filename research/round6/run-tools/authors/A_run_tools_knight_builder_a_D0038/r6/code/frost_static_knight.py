"""Static registered changes for AT130-2 and AT131-1. No rev1 timing."""
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
from math import atan2,degrees,cos,sin,radians,hypot
import json,sys
import cv2,numpy as np
from PIL import Image,ImageDraw

r=Path(__file__).resolve().parents[2]
spec=spec_from_file_location("lay",Path(__file__).with_name("lay6_rev1.py"))
lay=module_from_spec(spec)
spec.loader.exec_module(lay)
tmp=r/"r6/tmp"
take=2 if "--t2" in sys.argv else 1

def rel(im,p): return tuple(round(a*b) for a,b in zip(im.size,p))
def marked(im,coords,rgb):
    allowed=Image.new("L",im.size)
    d=ImageDraw.Draw(allowed)
    for line,thickness in coords:
        d.line([rel(im,p) for p in line],fill=255,width=round(im.width*thickness))
    old=np.asarray(allowed)>0
    hsv=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2HSV)
    H,S,V=hsv.transpose(2,0,1)
    filt = (S>36)&((H<18)|(H>155)) if rgb=="rose" else (S>26)&(H>=86)&(H<=113)&(V>156)
    return old & filt

def clear(im, old, preserve):
    m=Image.new("L",im.size)
    ImageDraw.Draw(m).polygon([rel(im,p) for p in preserve],fill=255)
    m=np.asarray(m)>0
    data=np.asarray(im)
    old=(cv2.dilate(old.astype(np.uint8),np.ones((5,5),np.uint8))>0) & ~m
    if take==1:
        out=cv2.inpaint(data,(old*255).astype(np.uint8),3,cv2.INPAINT_TELEA)
    else:
        # Keep texture: sample neighboring snow from this same image.
        # Only use samples outside all old line pixels and the retained body.
        source=data.copy()
        notfound=old.copy()
        for dx,dy in ((0,-105),(0,105),(0,-164),(0,164),(0,-235),(0,235),(-245,0),(245,0)):
            src=np.roll(data,(dy,dx),(0,1))
            blocked=np.roll(old|m,(dy,dx),(0,1))
            if dy>0: blocked[:dy,:]=True
            if dy<0: blocked[dy:,:]=True
            if dx>0: blocked[:,:dx]=True
            if dx<0: blocked[:,dx:]=True
            okay=notfound & ~blocked
            source[okay]=src[okay]
            notfound &= ~okay
        if notfound.any():
            source[notfound]=cv2.inpaint(data,(old*255).astype(np.uint8),3,cv2.INPAINT_TELEA)[notfound]
        out=data.copy()
        out[old]=source[old]
    assert not np.any(np.any(out!=data,axis=2)&m)
    return out,m,int(old.sum())

def mask(imshape, shape, anchor, ppl, s, **kw):
    return lay.build_shape_masks(size=imshape, shape=shape, x=anchor[0], y=anchor[1], ppl=ppl, squash=s, motion="none", **kw)[0]

def deliver(key,source,body,base,mask,ppl,kind,details):
    base2=base.copy()
    mask &= ~body
    out, dr, pa, spill=lay.paint_mark(base,mask,ppl=ppl,kind=kind)
    out[body]=source[body]
    assert np.array_equal(out[body],source[body])
    report=lay.measure_mark(out,base2,mask,ppl=ppl)
    dest=r/"r6/gen"/f"{key}_t{take}.png"
    if not dest.exists(): Image.fromarray(out).save(dest)
    row={**details,"mask_area":int(mask.sum()),"pale_pixels":int(pa.sum()),"overflow":int(spill),"measure":report}
    (tmp/f"{key}_t{take}_measure.json").write_text(json.dumps(row,indent=2)+"\n")
    print(key,json.dumps(row))

def bolts(n):
    im=Image.open(r/f"r5/clean/AT39-2_m{n}_t1.webp").convert("RGB")
    w,h=im.size
    # Fractional tags from the two clean fields: crouched body height, wall
    # strike and the far mark. Tags denote body only, not the ice perimeter.
    crouch=[(.65,.116,.80,.384),(.59,.122,.759,.397)][n-1]
    tip=rel(im,[(.903,.326),(.919,.358)][n-1])
    end=rel(im,[(.19,.527),(.185,.552)][n-1])
    ppl=(crouch[3]-crouch[1])*h/1.85
    s=.72
    incoming=degrees(atan2((end[1]-tip[1])/s,end[0]-tip[0]))
    old_head=[(.903,.326),(.919,.358)][n-1]
    paths=[[(0,.609),old_head],[(.388,.996),old_head]] if n==1 else [[(.177,.535),old_head],[(.535,.875),old_head]]
    old=marked(im,[(seg,.031) for seg in paths],"rose" if n==1 else "blue")
    if take==2:
        exact=Image.new("1",im.size); d=ImageDraw.Draw(exact)
        for seg in paths: d.line([rel(im,p) for p in seg],fill=1,width=round(w*.014))
        old |= np.asarray(exact)
    x0,y0,x1,y1=crouch
    base,body,retired=clear(im,old,[(x0-.030,y0),(x1+.018,y0),(x1+.035,y1),(x0-.024,y1+.02)])
    branches=[mask(im.size,"bolt",tip,ppl,s,heading=incoming+da,length_px=2.30*ppl,width_px=.18*ppl) for da in (-35,35)]
    trace=mask(im.size,"bolt",tip,ppl,s,heading=incoming,length_px=min(.48*w,3.3*ppl),width_px=(.18 if take==2 else .135)*ppl)
    base=lay.paint_mark(base,trace&~body,ppl=ppl,kind="cue")[0]
    widths=[.18*ppl*s/hypot(cos(radians(incoming+a)),s*sin(radians(incoming+a))) for a in (-35,35)]
    deliver(f"AT130-2_m{n}_c",np.asarray(im),body,base,branches[0]|branches[1],ppl,"danger",
            {"retired_px":retired,"tip_px":tip,"ground_squash":s,"incoming_reverse":incoming,
             "offset_degrees":[-35,35],"bolt_L":[2.30,.18],"projected_width_px":widths})

def cone():
    im=Image.open(r/"r5/clean/AT40-1_m1_t1.webp").convert("RGB")
    w,h=im.size
    ppl=(.558-.124)*w/1.50
    origin=rel(im,(.557,.553))
    old=marked(im,[([(.553,.550),(.754,.553)],.185)],"rose")
    if take==2:
        exact=Image.new("1",im.size);d=ImageDraw.Draw(exact)
        d.polygon([rel(im,p) for p in [(.55,.55),(.743,.37),(.766,.423),(.77,.558),(.76,.641),(.739,.718)]],fill=1)
        old |= np.asarray(exact)
    base,body,retired=clear(im,old,[(.10,.32),(.516,.29),(.553,.442),(.564,.551),(.545,.700),(.40,.706),(.10,.69)])
    m=mask(im.size,"cone",origin,ppl,.62,heading=0,radius_px=3.0*ppl,angle_deg=90)
    deliver("AT131-1_m1_c",np.asarray(im),body,base,m,ppl,"danger",
            {"retired_px":retired,"jaws_px":origin,"raster_clipped":origin[0]+3*ppl>=w,"radius_L":3.0,"angle_degrees":90.0,"ground_squash":.62})

if __name__=="__main__":
    if "AT130-2" in sys.argv: bolts(1);bolts(2)
    if "AT131-1" in sys.argv: cone()
