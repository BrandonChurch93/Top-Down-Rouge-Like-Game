"""UI86 label/old scene comparators; no character or prop is painted by script."""
import hashlib
import json
import math
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import distance_transform_edt, binary_dilation
from takeover_strip_knight import S, ROOT, GIT, old, lay, ground, write_json
from takeover_strip_knight_c import board
import re

run=GIT/"game-plan/GAME-PLAN-text.md"
labels={int(n)-1:phrase for n,phrase in re.findall(r"`run.hud.land_rule_la([2-8])` \| `([^`]+)`",run.read_text())}
fullname=["Briar Snags","Lingering Bile","Sand Ridges","Shatter Shards","Cinder Fall","Fae Glamour","Geometric Formation"]
ref_targets={1:(1920,80),2:(2048,98.5),3:(1179,96.4),4:(2556,96.4)}
cfg={1:[1,3,4,5,7],2:[1,3,4,5,7],3:[3,4,5],4:[1,3,4,5,7]}
fontfile="/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
# Rectangle dimensions dictated by old caption extents, not the variable line lengths.
# These preserve the old stop/start intervals and put the redesigned ribbon below other UI.
glue={1:(.755,.100,.213),2:(.49,.095,.195),3:(.925,.107,.246),4:(.63,.112,.218)}

B={
 # (top-left of readback crop, mask polygon, body guard polygon, new mark bearing)
 1:((1260,407),[(15,10),(75,10),(76,36),(65,47),(59,75),(72,105),(76,136),(14,140),(12,106),(28,95),(30,71),(26,42),(15,38)],
   [(-60,-15),(9,-15),(10,53),(22,74),(7,79),(3,100),(-60,120)],90),
 2:((837,310),[(8,33),(42,14),(56,26),(65,38),(82,54),(104,75),(123,97),(137,82),(151,96),(134,125),(111,115),(88,94),(61,69),(32,52),(14,51)],
   [(58,-30),(136,-30),(136,9),(100,16),(82,24),(68,24),(58,16)],48),
 3:((445,1127),[(8,33),(43,13),(59,22),(65,38),(88,51),(115,67),(140,84),(151,66),(170,83),(170,101),(148,113),(128,108),(105,90),(70,65),(29,60),(12,53)],
   [(65,-40),(157,-40),(152,18),(106,27),(80,29),(68,24),(62,18)],34),
 4:((1290,459),[(22,11),(76,11),(77,39),(68,46),(66,71),(72,102),(83,126),(93,156),(93,163),(34,163),(34,136),(48,119),(49,94),(48,70),(36,43),(23,45)],
   [(-46,-5),(1,26),(12,60),(31,75),(40,100),(46,115),(31,133),(7,139),(-46,150)],84),
}

def matrix(a,origin,pts):
    im=Image.new("L",(a.shape[1],a.shape[0]),0)
    ImageDraw.Draw(im).polygon([(origin[0]+x,origin[1]+y) for x,y in pts],fill=255)
    return np.asarray(im)>0

def ribbon(a,d,txt):
    h,w=a.shape[:2]
    span,y0,y1=glue[d]
    x0,x1=round((1-span)*w/2),round((1+span)*w/2)
    y0,y1=round(y0*h),round(y1*h)
    # Larger computer/sideways masks start midway across the slots, but not high in the slots.
    if d==1: x0,x1=round(w*.245),round(w*.755)
    if d==4: x0,x1=round(w*.278),round(w*.722)
    if d in (1,4): y0=round(.116*h)
    size=d in (3,4) and 28 or (23 if d==2 else 19)
    face=ImageFont.truetype(fontfile,size)
    im=Image.fromarray(a)
    p=ImageDraw.Draw(im)
    p.rounded_rectangle((x0,y0,x1,y1),radius=max(6,round(w*.008)),fill="#272321",outline="#ba8f54",width=max(2,round(w*.002)))
    p.rounded_rectangle((x0+5,y0+5,x1-5,y1-5),radius=max(4,round(w*.005)),outline="#745d40",width=1)
    lim=x1-x0-32
    ls=[]
    part=""
    for word in txt.split():
        new=(part+" "+word).strip()
        if part and face.getlength(new)>lim: ls.append(part);part=word
        else: part=new
    ls.append(part)
    dx,rh=round(w/2),round(size*1.20)
    baselines=[round((y0+y1)/2+(i-(len(ls)-1)/2)*rh) for i in range(len(ls))]
    for y,line in zip(baselines,ls):
        p.text((dx,y),line,font=face,fill="#fbebd1",anchor="mm")
    tb=[list(p.textbbox((dx,y),line,font=face,anchor="mm")) for y,line in zip(baselines,ls)]
    out=np.asarray(im)
    mask=np.any(a!=out,axis=-1)
    return out,dict(announced_copy=txt,box=[x0,y0,x1,y1],drawn_font_px=size,
                    baseline_y_px=baselines,baseline_deg=0,text_ink_boxes=tb,text_lines=ls,changed_px=int(mask.sum()))

def sand(a,d):
    org,poly,body,bearing=B[d]
    mask=matrix(a,org,poly);guard=matrix(a,org,body)
    control=np.zeros(mask.shape,dtype=bool);control[:round(a.shape[0]*.28)]=True
    overlap={"body":int((guard&mask).sum()),"hud_or_text":int((control&mask).sum())}
    assert not overlap["hud_or_text"]
    ys,xs=np.nonzero(mask); l,t,r,b=map(int,(xs.min()-5,ys.min()-5,xs.max()+6,ys.max()+6))
    local=a[t:b,l:r]; mm=mask[t:b,l:r]
    fade=distance_transform_edt(mm)
    ring=binary_dilation(mm,iterations=2)&~mm
    source=local.astype(np.int16)
    candidates=[]
    for dy in range(-170,174,9):
        for dx in range(-168,174,9):
            if abs(dx)+abs(dy)<50: continue
            y,x=t+dy,l+dx
            if y<0 or x<0 or y+local.shape[0]>=a.shape[0] or x+local.shape[1]>=a.shape[1]: continue
            m1=mask[y:y+local.shape[0],x:x+local.shape[1]]
            m2=guard[y:y+local.shape[0],x:x+local.shape[1]]
            if ((m1|m2)&mm).any(): continue
            p=a[y:y+local.shape[0],x:x+local.shape[1]].astype(np.int16)
            rgb=p[mm]
            dark=float((rgb.mean(axis=1)<75).mean())
            if dark>.007: continue
            mae=float(np.abs(p[ring]-source[ring]).mean())
            candidates.append((mae+82*dark,mae,y,x,p))
    _,raw,y,x,donor=min(candidates,key=lambda k:k[0])
    completed=a.copy()
    alpha=(np.minimum(fade,4)/4)[...,None]
    patch=np.rint((1-alpha)*source+alpha*donor).astype(np.uint8)
    completed[t:b,l:r]=patch
    changed=np.any(completed!=a,axis=-1)
    patch_stats=dict(method="Same-frame translated donor. Retained source untouched; four-pixel inward feather.",
        source_window_px=[l,t,r,b],donor_window_px=[x,y,x+local.shape[1],y+local.shape[0]],
        old_bracket_polygon_px=[[org[0]+x,org[1]+y] for x,y in poly],mask_px=int(mask.sum()),
        unrelated_body_overlap_px=overlap["body"],hud_text_overlap_px=overlap["hud_or_text"],
        changed_outside_mask_px=int((changed&~mask).sum()),
        raw_exterior_boundary_source_vs_donor_MAE=float(raw),
        seam_MAE_masked_copy_vs_donor=float(np.abs(patch.astype(np.int16)-donor)[mm].mean()),
        seam_limit=9,seam_200pct_read="UNKNOWN pending direct preview and desk inspection")
    pivot=(round(np.median(xs)),round(np.median(ys)))
    # A sand comparator also survives a terminal unpatchable old screen. Its background is clean from this same painting.
    P=ref_targets[d][1]*a.shape[1]/ref_targets[d][0]
    rb=np.asarray(Image.fromarray(a).crop((x,y,x+local.shape[1],y+local.shape[0])))
    bg=a.copy()
    accept=not any(overlap.values()) and not patch_stats["changed_outside_mask_px"] and patch_stats["seam_MAE_masked_copy_vs_donor"]<=9
    if accept:
        bg=completed
        try:
            bg,new,qr=lay(bg,"sand-brackets",pivot,P,.60,bearing,palette="neutral",band=.45,motion="none",
                          known_static=True,material="#c7a46c",progress=1)
            cross=int((new&guard).sum())
            if cross: accept=False
        except AssertionError:
            accept=False
    patch_stats["authored_new_mask_hits_body_px"]=cross if "cross" in locals() else None
    if not accept:
        # Exact measured standalone mark, on a clean donor from the same frame. The screen retains the named original bracket.
        ph,pw=192,260
        dx0=max(0,min(x+local.shape[1]//2-pw//2,a.shape[1]-pw))
        dy0=max(0,min(y+local.shape[0]//2-ph//2,a.shape[0]-ph))
        demo=a[dy0:dy0+ph,dx0:dx0+pw].copy()
        demo,dm,qr=lay(demo,"sand-brackets",(pw//2,ph//2),P,.60,bearing,palette="neutral",band=.45,known_static=True,material="#c7a46c",progress=1)
        bg=a
        show=demo
    else:
        # Raised review contact is only evidence of the donor and exact patch; no extra altered screen take.
        s=12
        ac=tuple((max(0,l-s),max(0,t-s),min(a.shape[1],r+s),min(a.shape[0],b+s)))
        show=board([aa[ac[1]:ac[3],ac[0]:ac[2]] for aa in (a,completed,bg)],["Old bracket","Same-frame patch","New true-scale bracket"],cols=3)
    qr["paired_sample_reach_px"]=ground.lay.paired_reach(qr["dark_px"],qr["light_px"])
    qr["dark_colour_on_neutral_mark_px"]=0
    report=dict(removal=patch_stats,replace_screen=accept,mark=qr,requested_dims_L=[1.50,.45],scale_P=P)
    im=Image.fromarray(show)
    im.resize((im.width*2,im.height*2),Image.Resampling.NEAREST).save(S/f"tmp/UI86-{d}-sand-at200.png")
    return bg,report

def save(a,id,prov):
    png=S/f"gen/{id}.png"; clean=S/f"clean/{id}.webp"
    if png.exists():
        assert np.array_equal(a,np.asarray(Image.open(png).convert("RGB")))
    else: Image.fromarray(a).save(png)
    if not clean.exists(): Image.fromarray(a).save(clean,"WEBP",lossless=True,method=6,exact=True)
    n=int(np.any(np.asarray(Image.open(clean).convert("RGB"))!=a,axis=-1).sum())
    assert not n
    (S/f"prompts/{id}.txt").write_text("BY CODE: python3 r6/code/ui86_ribbons_knight.py\n"+json.dumps(prov,indent=2,ensure_ascii=False))
    return n


def run_all(devices):
    for d in devices:
        for i in cfg[d]:
            pic=f"UI86-{d}_m{i}_c_t1"
            p=old(f"UI54-{d}_m{i}")
            a=np.asarray(Image.open(p).convert("RGB"))
            a0=a
            rep=dict(original=str(p.relative_to(ROOT)),
                     fixture="Layout fixture: values not modelled",
                     runtime_checks="UNKNOWN; this is static artwork, not a reached game replay.",
                     plate_width=a.shape[1], r5_source_rgb_sha256=hashlib.sha256(a.tobytes()).hexdigest())
            if i==3:
                a,z=sand(a,d);rep["sand_bracket"]=z
            a,r=ribbon(a,d,labels[i]);rep.update(r)
            rep["week_scale_state"]="Canonical HUD wave ruler settings are STATED; the old encoded field has no explicit calibration ruler."
            rep["lossless-exact-palette"]=True
            rep["decoded_RGB_mismatch_px"]=save(a,pic,rep)
            write_json(S/f"tmp/{pic}_audit.json",rep)
            print(pic,flush=True)
if __name__=="__main__": run_all(list(map(int,sys.argv[1:])) or list(range(1,5)))
