"""Early attack-strip timing comparators, with original paintings untouched."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from takeover_strip_knight import (GIT, ROOT, ground, old, originals, land, lay, record, retain, result,
                                 portrait_plate, simple_phases, bolt_fan, cutout, paste_source, plate_text)
from takeover_strip_knight_b import effect_window, translate_effect


def fx(pic):
    [p]=(GIT/"references/drafts/round-6/clean").glob(f"Rouge lite Game - Round 6 {pic}_c - Clean - *.webp")
    return str(p.relative_to(ROOT))


def source_floor(pic, box):
    return np.asarray(Image.open(old(pic)).convert("RGB").crop(box))


def board(frames, names, cols=None):
    h,w=frames[0].shape[:2]; gutter=7; label=37; cols=cols or len(names)
    rows=math.ceil(len(names)/cols)
    out=Image.new("RGB",(cols*(w+gutter)-gutter,rows*(h+label+gutter)-gutter),"#191c1f")
    d=ImageDraw.Draw(out); f=ImageFont.truetype("DejaVuSans.ttf",20)
    for i,(a,name) in enumerate(zip(frames,names)):
        x=(i%cols)*(w+gutter); y=(i//cols)*(h+label+gutter)
        out.paste(Image.fromarray(a),(x,y+label)); d.text((x+12,y+7),name,font=f,fill="#f5e8ce")
    return np.asarray(out)


def phases(tile, steps):
    seq=[(label,text) for count,label,text in steps for _ in range(count)]
    out=retain(tile,seq)
    i=0
    for count,label,text in steps:
        for j in range(count):
            out[i+j]["name"]=label+str(j+1)
            out[i+j]["time"]=text+f" • key {j+1}/{count}"
        i+=count
    return out


def name_kept(moments, keys, msg):
    for m in moments:
        if int(m["k"]) in keys: m["captionExtra"]=msg
    return moments


def stationary(tile, title, source_pic, clip, anchor, P, K, bearing, radius, fan, N, S_len, R_len, keys, *, opaque):
    f=source_floor(source_pic,clip)
    a,m,r=lay(f,"cone",anchor,P,K,bearing,radius=radius,fan=fan,motion="none",known_static=True,progress=1,opaque_core=opaque)
    c=int(np.any(a!=f,axis=-1)[m].sum()); r.update(active_fill_changed_px=c,paired_active_mask_xor_px=[0]*N,recovery_damage_px=0)
    stages=[f"S{i+1} · fixed live fan" for i in range(N)]+["R1 · fan off"]
    proof=board([a]*N+[f],stages,cols=2 if N==3 else 3)
    if opaque:
        r["exact_fill_px_each_strike"]=int((m&np.all(a==[230,57,98],axis=-1)).sum()); r["decode_exact"]=None
    data=[(proof,r,f"{N} identical strike footprints locked to one origin, then none in R1.",[fx("FX12-1_m3")],c>0 and (not opaque or r["exact_fill_px_each_strike"]>0))]
    name_kept(keys,list(range(len(keys)-N-2,len(keys)-2)),"The baked fading fan stays in the original. The separate proof holds one fixed fan through the full Strike.")
    portrait_plate(tile,title,keys,data,originals(tile,(int(source_pic.split('_m')[-1]),)),
     f"Preserve one fixed {radius:.2f} L / {fan:g}° sector throughout the {S_len:.2f} s strike, no damage in {R_len:.2f} s recovery.",
     revision=2,note=f"Untouched clear floor sample {clip} from {source_pic}; physical lock is proven in the four/five aligned cells, not paint over the older bodies or fan.")


def back_kick():
    t="AT94-4"; moments=phases(t,[(3,"W","Tell 0.70 s"),(3,"S","Strike 0.12 s"),(3,"R","Recovery 0.42 s")])
    stationary(t,"Back Kick","AT2-5_m4",(965,637,1575,930),(405,145),275,.58,180,.75,60,3,.12,.42,moments,opaque=False)


def braced_shove():
    t="AT95-2"; moments=phases(t,[(4,"W","Tell 1.00 s"),(4,"S","Strike 0.14 s"),(3,"R","Recovery 0.72 s")])
    stationary(t,"Braced Shove","AT3-2_m5",(840,0,1520,275),(132,138),248,.58,0,1.25,90,4,.14,.72,moments,opaque=True)


def journey(plate, anchor, reference_P, K, angle, length, width, depth, fronts, *, label=""):
    theta=math.radians(angle); C=math.cos(theta); D=math.sin(theta)
    p=lambda n:(anchor[0]+C*n*reference_P, anchor[1]+D*n*reference_P*K)
    _,lock,l=lay(plate,"lane",anchor,reference_P,K,angle,from_start=True,length=length,width=width,band=width,motion="none",known_static=True)
    rows=[]; report=[]
    for pos in fronts:
        front=min(max(0,pos),length); rear=max(0,front-depth)
        a,m,q=lay(plate,"lane",p(rear),reference_P,K,angle,from_start=True,length=front-rear,width=width,band=width,motion="none",known_static=True,opaque_core=True,progress=1)
        a[~lock]=plate[~lock]
        exact=np.all(a==[230,57,98],axis=-1)
        q.update(front_L=front,rear_L=rear,front_anchor_px=p(front),far_endpoint_px=p(length),lead_exact_px=int((exact&m&lock).sum()),off_active_exact_px=int((exact&~(m&lock)).sum()),preclip_px=int((m&~lock).sum()))
        rows.append(a); report.append(q)
    return rows,dict(lock=l,start_px=anchor,end_px=p(length),max_rear_depth_L=depth,real_poses=label,projection=l["projection"],holds=report,
                     flags=list(dict.fromkeys(z for q in report for z in q["flags"])))


def ram():
    t="AT95-3"; f=source_floor("AT3-3_m4",(260,634,1470,930)); P=285; K=.59
    ar,q=journey(f,(120,147),P,K,0,3.20,.75,.75,[.46*3.20,.66*3.20,3.20],label="m4/m5/m6 front fractions approximately .46/.66/1.00 along their unchanged body keys")
    q.update(decode_exact=None,start_clip_rule="rear=max(0,front−0.75 L); no active strip before origin")
    seq=phases(t,[(3,"W","Tell 0.90 s"),(3,"S","Strike 0.55 s"),(3,"R","Recovery 0.72 s")]); name_kept(seq,(4,5,6),"The old lane wash stays in the source. On the separate proof the front alone is live, with no renewed wake.")
    vis=board(ar,["S1 · drive", "S2 · travel", "S3 · brake"])
    portrait_plate(t,"Ram",seq,[(vis,q,"Only the moving .75 L lead is active in S1–S3. No renewed full warning wash or loose timer.",[fx("FX11-3")],all(z["lead_exact_px"]>0 and not z["off_active_exact_px"] for z in q["holds"]))],originals(t,(4,6)),
       "Retain the painted body, dust and baked marks in the originals. Separately show the locked geometry and live front without the spent wash.")


def turnback():
    t="AT95-4"; f=source_floor("AT3-4_m1",(210,690,1410,930)); P=170; K=.59
    outward,qo=journey(f,(240,129),P,K,0,3.50,.95,.95,[.40*3.5,.66*3.5,.94*3.5,3.50],label="Outward m5–m8 marked by the travelling shoulder and grounded lead hand at S4")
    back,qb=journey(f,(890,175),P,K,-151,2.40,.95,.95,[1.25],label="Return m13 shoulder-front read; different lock than outward leg")
    # Source pose reads are hand-tagged at native resolution and never used to shift the endpoint.
    qo["source_front_x_px_approx"]=[666,1059,1493,1545]
    qo["source_floor_registration_px_approx"]=[[96,566],[1555,567]]
    qb["source_floor_registration_px_approx"]=[[1285,555],[518,347]]
    a=board(outward+back,["Outward S1", "Outward S2", "Outward S3", "Outward S4 · m8 hand at fixed end", "Return S1 · new lock"],cols=2)
    seq=phases(t,[(4,"W","Outward tell 1.00 s"),(4,"S","Outward strike 0.60 s"),(3,"R","First recovery 0.72 s"),(1,"W","Return tell 0.90 s"),(1,"S","Return strike 0.42 s")]); name_kept(seq,(5,6,7,13),"The baked lit lane stays in the old picture; compare the moving lead of the separate plate.")
    name_kept(seq,(8,),"S4 hand at the outward endpoint, x≈1545 on the original. Compare only the forward .95 L box in the S4 panel.")
    q=dict(outward=qo,return_leg=qb,projection=qo["projection"],flags=list(dict.fromkeys(qo["flags"]+qb["flags"])),decode_exact=None)
    portrait_plate(t,"Turnback Ram",seq,[(a,q,"Outward S1–S4 and return S1 use independent locked world segments. Each has one .95 L lead, never a new timer or re-lit wake.",[fx("FX11-3")],len(qo['holds'])==4 and all(z["lead_exact_px"]>0 and not z["off_active_exact_px"] for w in (qo,qb) for z in w["holds"]))],originals(t,(1,5,6,7,8,12,13)),
        "The full first recovery separates the two locks. Old red baked trails remain named and unaltered on the retained art.",revision=3,
        note="Written desk fault: omitted outward S4. The unchanged AT3-4 m8 nose/hand reaches x≈1545, roughly 10 px inside the anchored far edge, so the S4 lead holds against the fixed endpoint. Both locked endpoint vectors are recorded with the projected mask checks.")


def missile(f, origin, P,K, heading, reach, *, tail=.36):
    c,s=math.cos(math.radians(heading)),math.sin(math.radians(heading))
    box=(origin[0]+reach*P*c,origin[1]+reach*P*K*s)
    _,tail_mask,tr=lay(f,"bolt",(box[0]-tail*P*c,box[1]-tail*P*K*s),P,K,heading,from_start=True,length=tail,width=.06,band=.06,motion="none",known_static=True)
    a=f.copy(); a[tail_mask]=(f[tail_mask].astype(np.uint16)*8+np.array([207,169,129]))//9
    a,m,r=lay(a,"circle",box,P,K,radius=.11,band=.22,motion="none",known_static=True,opaque_core=True,progress=1)
    a[m]=[230,57,98]
    r.update(disk_fill_exact_px=int(m.sum()),progress_L=reach,centre_shadow_px=box,heading=heading,tail_L=tail,origin_to_tip_ink=0,tail_live_pixels=0)
    return a,m,r


def arrow_crop(pic, origin, trace):
    art=Image.open(old(pic)).convert("RGBA")
    poly=[(origin[0]+round(x/2),origin[1]+round(y/2)) for x,y in trace]
    mask=Image.new("L",art.size); ImageDraw.Draw(mask).polygon(poly,fill=255)
    px=np.asarray(art)[...,:3]; a=np.asarray(mask).copy()
    a[np.all(px==[205,36,73],axis=-1)|np.all(px==[230,57,98],axis=-1)]=0
    art.putalpha(Image.fromarray(a)); return art.crop(art.getbbox())


def flying_sprite(a,im,q):
    copy=(round(q["centre_shadow_px"][0]-im.width*.47),round(q["centre_shadow_px"][1]-24-im.height/2))
    q.update(sprite_anchor_px=copy,sprite_native_size_px=[im.width,im.height],sprite_source_alpha_px=int((np.asarray(im.getchannel('A'))>0).sum()))
    return paste_source(a,im,copy)


def single_bolt():
    t="AT96-1"; f=source_floor("AT4-1_m4",(320,578,1540,928)); P=215; K=.58; origin=(69,173)
    values=(.95,1.85,4.30); frames=[]; reports=[]
    sprite=arrow_crop("AT4-1_m8",(1260,365),[(119,92),(143,92),(150,94),(141,85),(156,77),(185,84),(231,107),(190,124),(149,131),(147,117),(120,115)])
    for n in values:
        a,m,q=missile(f,origin,P,K,0,n); frames.append(flying_sprite(a,sprite,q)); reports.append(q)
    seq=phases(t,[(3,"W","Tell 0.75 s"),(3,"S","Release pose 0.14 s; flight up to 0.65 s"),(3,"R","Recovery 0.54 s")]); name_kept(seq,(5,6,8),"The painted wake stays as drawn; the comparison plate shows one live disk and only a short fading tail. Existing projectile artwork remains here.")
    q=dict(disk_counts=[1,1,1],isolated_projectile_counts=[1,1,1],states=reports,travelling_tell_tips=0,flags=[],decode_exact=None,projection=reports[0]["projection"])
    a=board(frames,["m5 · release", "m6 · flight", "m8 · no warning on reload"])
    portrait_plate(t,"Single Bolt",seq,[(a,q,"Exactly one isolated source projectile above each .22 L disk, no moving tell tip and no ray from the weapon.",[fx("FX11-1"),fx("FX12-5_m3")],all(x["disk_fill_exact_px"]>0 and x["sprite_source_alpha_px"]>0 for x in reports))],originals(t,(4,5,6,8)),
        "Use the body of the real m8 bolt only, not its long rays or the second bright form in m6. Keep all three old frames unchanged.",revision=2)


def fan_shot():
    t="AT96-2"; f=source_floor("AT4-2_m5",(420,653,1610,935)); P=193; K=.59; origin=(75,141); marks=[]; reports=[]; a=f
    traces=[[(112,117),(174,108),(186,106),(172,96),(196,89),(245,108),(209,132),(176,136),(181,121),(114,129)],
      [(150,313),(213,308),(225,308),(212,298),(229,288),(268,296),(287,317),(254,328),(220,338),(214,331),(224,321),(149,322)],
      [(111,507),(177,521),(183,514),(174,509),(197,501),(247,532),(216,541),(173,550),(175,541),(112,520)]]
    for h,pts in zip((-18,0,18),traces):
        a,m,q=missile(a,origin,P,K,h,3.42); marks.append(m); reports.append(q)
        im=arrow_crop("AT4-2_m9",(935,260),pts); a=flying_sprite(a,im,q)
    seq=phases(t,[(4,"W","Tell 0.92 s"),(4,"S","Release pose 0.14 s; flight up to 0.65 s"),(3,"R","Recovery 0.54 s")]); name_kept(seq,(9,),"The three baked origin-to-endpoint rays are visible in the original but off in the separate R1 proof. The three original flying bolts remain in the old key.")
    union=np.logical_or.reduce(marks); q=dict(fan=reports,rays_from_source=0,disk_count=int(len(marks)),isolated_projectile_count=3,
          outside_live_fill_px=int((np.all(a==[230,57,98],axis=-1)&~union).sum()),overflow=0,decode_exact=None,flags=[],projection=reports[0]["projection"])
    portrait_plate(t,"Fan Shot",seq,[(a,q,"R1: three isolated source projectiles and three .22 L moving disks at −18°, 0°, +18°; no new ray.",[fx("FX11-1")],q["outside_live_fill_px"]==0 and all(x["sprite_source_alpha_px"]>0 for x in reports))],originals(t,(5,9)),
        "All three bolt bodies are taken from the kept R1 picture with the long rays excluded. Independently stop each at a wall; the shown sample is before impacts.",revision=3)


def lit_fuse():
    t="AT96-4"; f=source_floor("AT4-4_m3",(0,0,1672,242)); f=np.asarray(Image.fromarray(f).crop((350,0,1330,242)))
    P=143; K=.51; origin=(490,120)
    a,m,q=lay(f,"circle",origin,P,K,radius=1.35,motion="none",known_static=True,progress=1,opaque_core=True)
    art=Image.open(old("AT4-4_m4")); src=np.asarray(art.convert("RGB")); eff=effect_window(art,[(665,535),(677,418),(756,355),(903,356),(1003,419),(1006,550),(898,589),(762,572)],
           lambda r,g,b:(r>223)&(g>89)&(g-b>22)&(r-b>75))
    inside=ground.lay.edt2d(m)>q["dark_px"]+q["light_px"]
    a,n,_=translate_effect(src,eff,a,inside,origin[0]-829,origin[1]-484)
    seq=phases(t,[(3,"W","Tell 1.05 s"),(3,"S","Strike 0.12 s"),(3,"R","Visual recovery 0.35 s")]); name_kept(seq,(4,),"The old blast art stays in the original, including the named baked inner warning and bright bead. The separate S1 proof has neither warning cue.")
    q.update(danger_radius_outlines=1,running_tell_beads=0,inner_warning_circles=0,body_count=0,blast_accent_source_px=n,decode_exact=None,exact_fill_px=int((m&np.all(a==[230,57,98],axis=-1)).sum()))
    portrait_plate(t,"Lit Fuse",seq,[(a,q,"S1: one 1.35 L live disk plus a clipped sample of the actual hot blast at its centre; no body or inner warning.",[fx("FX11-7")],q["exact_fill_px"]>0 and n>0)],originals(t,(3,4)),
       "Do not restart the timer or add a second damage radius on the release; isolate the hot core as blast art only.",revision=2)


def deep_fuse():
    t="AT96-5"; f=source_floor("AT4-5_m5",(228,0,1440,245)); P=107; K=.55; org=(606,122)
    a,m,q=lay(f,"circle",org,P,K,radius=1.80,motion="none",known_static=True,progress=1,opaque_core=True)
    b,n,r=lay(a,"ring",org,P,K,radius=.75,inner_radius=.68,motion="none",known_static=True,progress=1,opaque_core=True)
    a=b; layers=[a]; ints=[1.0,.4,.16,0]; data=[]
    for strength in ints[1:]: layers.append(np.rint(a.astype(float)*strength+f.astype(float)*(1-strength)).astype(np.uint8))
    d=[round(float(np.abs(b.astype(int)-f.astype(int))[m].mean()),4) for b in layers]
    seq=phases(t,[(4,"W","Tell 1.25 s"),(4,"S","One 0.12 s hit on S1"),(3,"R","Debris recovery 0.35 s")]); name_kept(seq,(7,8),"Old baked relighting of the inner rim is unchanged; the separate plate shows steady decay with no live debris.")
    report=dict(outer=q,inner=r,ring_native_MAD=d,strike_hit=[1,0,0,0],peak_puff_live=False,flags=[],projection=q["projection"],decode_exact=None)
    a=board(layers,["S1 · one shared hit", "S2 · pressure fades", "S3 · debris, harmless", "S4 · puff, no relight"],cols=2)
    portrait_plate(t,"Deep Fuse",seq,[(a,report,"The 1.80 L and 0.75 L outlines release together only once. Harmless residual wash only decreases, then clears.",[fx("FX11-7")],all(x>y for x,y in zip(d,d[1:])))],originals(t,(5,7,8)),
       "Show the stationary decay without painting over the debris, puff or baked inner circle on the old poses.")


JOBS={"AT94-4":back_kick,"AT95-2":braced_shove,"AT95-3":ram,"AT95-4":turnback,
      "AT96-1":single_bolt,"AT96-2":fan_shot,"AT96-4":lit_fuse,"AT96-5":deep_fuse}
