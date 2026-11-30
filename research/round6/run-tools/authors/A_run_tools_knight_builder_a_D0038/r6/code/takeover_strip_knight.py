"""Round 6 takeover plates: retained Round 5 art is never touched."""
import argparse
from hashlib import md5
import json
import math
from pathlib import Path
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

S = Path(__file__).resolve().parents[1]
ROOT = S.parent
GIT = ROOT / "game"
ROUND5 = GIT / "references/drafts/round-5/clean"
sys.path.insert(0, str(S / "tools"))
import ground6 as ground

assert md5((S / "tools/lay6.py").read_bytes()).hexdigest() == "fbc5b674f33fd13621bfd99b89ca615a"
spec = json.loads((S / "spec/tiles.json").read_text())["tiles"]


def old(pic, take=1):
    tk = f" take {take}" if take != 1 else ""
    [p] = ROUND5.glob(f"Rouge lite Game - Round 5 {pic}{tk} - Clean - *.webp")
    return p


def land(n, crop=None):
    candidates = list((GIT / "references/drafts").glob(f"round-*/clean/Rouge lite Game - Round * LA{n} - Clean - *.png"))
    p = sorted(candidates, key=lambda p: int(p.parents[1].name.split('-')[1]))[-1]
    a = Image.open(p).convert("RGB")
    return np.asarray(a.crop(crop) if crop else a), str(p.relative_to(ROOT))


def lay(a, shape, origin, P, K, heading=0, *, from_start=False, band=None, **kw):
    x, y = origin
    if from_start:
        c, s = math.cos(math.radians(heading)), math.sin(math.radians(heading))
        x += c * kw["length"] * P / 2
        y += s * kw["length"] * P * K / 2
    D = max(1, round(6 * P / 96.4)); E = max(1, round(3 * P / 96.4)); flags = []
    tilt=math.radians(heading)
    proj=K/math.hypot(math.cos(tilt),K*math.sin(tilt))
    if band and K < 1 and 2 * (D + E) > band * P * proj / 2:
        D, E = max(1, round(D * K)), max(1, round(E * K)); flags.append("edge-scaled-by-squash")
    static_ok=kw.pop("known_static", False)
    if kw.get("motion", "none") == "none" and not static_ok:
        flags.append("cue-not-in-tool")
    opts = ["unused", "--out", "unused", "--shape", shape, "--center", f"{round(x)},{round(y)}", "--scale", str(P), "--squash", str(K), "--heading", str(heading), "--dark-px", str(D), "--light-px", str(E)]
    for k, v in kw.items():
        if v is True:
            opts.append("--" + k.replace("_", "-"))
        elif v is not False and v is not None:
            opts.extend(("--" + k.replace("_", "-"), str(v)))
    args = ground.make_parser().parse_args(opts)
    out, mask, q = ground.paint_ground(a, args)
    q.update(flags=flags, ground_anchor_px=origin, heading_deg=heading,
             changed_outside_mask_px=int((np.any(out != a, axis=-1) & ~mask).sum()))
    assert q["changed_outside_mask_px"] == q["overflow"] == 0 and not q["ground"]["touches_frame"], q
    return out, mask, q


def write_json(p, v):
    p.write_text(json.dumps(v, ensure_ascii=False, indent=2) + "\n")


def record(tile, *, title, moments, extra, passed, changes, records, rows, gaps=(), caption=None, command=None):
    """records maps entry number to Test results/reviewer lines; rows are immutable plates."""
    sh = tile.split('-')[0]
    cmd = command or f"python3 r6/code/takeover_strip_knight.py {tile}"
    entry = subprocess.check_output(["python3", "research/round6/tools/entry.py", tile], cwd=GIT, text=True)
    (S / f"tmp/{tile}_entry.txt").write_text(entry)
    npth = S / f"notes/{sh}.json"
    n = json.loads(npth.read_text()) if npth.exists() else dict(sheet=sh, author="knight_builder_a", workingPicks=[], planGaps=[], passedIn=[], tiles={})
    if isinstance(n["passedIn"],dict):
        n["passedIn"][tile]=list(dict.fromkeys(n["passedIn"].get(tile,[])+passed))
    else:
        n["passedIn"] = list(dict.fromkeys(n["passedIn"] + passed))
    n["planGaps"] = list(dict.fromkeys(n["planGaps"] + list(gaps)))
    n["tiles"][tile] = dict(kind="strip", name=title, follows=spec[tile]["follows5"], moments=moments, extra=extra, change=changes)
    if caption: n["tiles"][tile]["captionExtra"]=caption
    write_json(npth, n)
    tests = []
    for e in spec[tile]["entries"]:
        p = records[e["n"]]
        tests.append(dict(n=e["n"], follows=e["follows"], way=e["way"], pics=p.get("pics", []),
            code=[dict(tool="ground6 / lay6 rev 3, entry numbers and native mask", command=cmd, **r) for r in p.get("code", [])],
            reviewer=p.get("reviewer", []), build=[], note=p.get("note", "")))
    write_json(S / f"tests/{tile}.json", dict(tile=tile, by="knight_builder_a", entries=tests))
    for name, a, provenance in rows:
        png = S / f"gen/{name}.png"
        if not png.exists():
            Image.fromarray(a).save(png)
        else:
            assert np.array_equal(np.asarray(Image.open(png).convert("RGB")), a)
        (S / f"prompts/{name}.txt").write_text(f"BY CODE: {cmd}\n{provenance}\n")
        print(name)


def result(what, value, limit, passed):
    return dict(what=what, value=value, limit=limit, **{"pass": None if passed is None else bool(passed)})


def retain(tile, phases, *, takes=None, affected=(), oldfault="The baked mark remains as drawn; compare the measured replacement plate."):
    takes = takes or {}
    return [dict(k=str(i),name=name,time=time,show=f"r5:{spec[tile]['follows5']}_m{i}",
        **{"from":f"kept Round 5 take {takes.get(i,1)}", **({"captionExtra":oldfault} if i in affected else {})})
        for i,(name,time) in enumerate(phases,1)]


def portrait_plate(tile, title, moments, data, original, changes, *, note="", gaps=(), testn=1, reviewers=(), revision=1, caption=None,
                   other_records=None, command=None):
    """Each data row: image, report, label, source paths, named-test pass."""
    rows=[]; checks={}; pics={}; ext=[]; src=list(original)
    for j,(a,q,label,passed,ok) in enumerate(data,1):
        n=testn[j-1] if isinstance(testn,(tuple,list)) else testn
        plate=f"{tile}_plate{j}"; pic=plate+f"_t{revision}"
        if "decode_exact" in q:
            w=S / f"clean/{pic}.webp"
            if not w.exists(): Image.fromarray(a).save(w,"WEBP",lossless=True,method=6,exact=True)
            q["decode_exact"]=int(np.any(np.asarray(Image.open(w).convert("RGB"))!=a,axis=-1).sum())
            assert q["decode_exact"]==0
            q["flags"]=list(dict.fromkeys(q.get("flags",[])+["lossless-exact-palette"]))
        rows.append((pic,a,label+"\n"+"\n".join(passed)+"\n"+json.dumps(q,ensure_ascii=False)))
        checks.setdefault(n,[]).append(result(pic,"MEASURED "+json.dumps(q,ensure_ascii=False),"Named card dimensions, no mark overflow; old body and cues kept",ok))
        ext.append(dict(pic=plate,what=label,flags=q.get("flags",[])))
        pics.setdefault(n,[]).append(pic); src.extend(passed)
    records={n:dict(pics=pics[n],code=checks[n],note=note.get(n,"") if isinstance(note,dict) else note,
                    reviewer=list(reviewers.get(n,[])) if isinstance(reviewers,dict) else list(reviewers)) for n in checks}
    records.update(other_records or {})
    record(tile,title=title,moments=moments,extra=ext,passed=src,changes=changes,records=records,rows=rows,gaps=gaps,caption=caption,
           command=command)


def originals(tile, keys, takes=None):
    takes=takes or {}
    return [str(old(f"{spec[tile]['follows5']}_m{i}", takes.get(i,1)).relative_to(ROOT)) for i in keys]


def lane_pair(tile, *, title, loc, P, K, L, W, direction, origin, tell, strike, recovery, shape="lane", cue="sweep", tip=None, takes=None, oldfault=None):
    floor, bg = land(loc)
    rows=[]
    for j in (1,2):
        out, mask, q = lay(floor,shape,origin,P,K,direction,from_start=True,band=W,length=L,width=W,
                           motion=cue if j==1 else "none",known_static=j==2,progress=.72,palette="default",opaque_core=(j==2 and tip is None))
        q["ratio_L_over_W"]=q["ground"]["span_L"][0]/q["ground"]["span_L"][1]
        if j==2 and tip is not None:
            cx,cy=origin; rad=math.radians(direction)
            tip_at=(cx+math.cos(rad)*P*(L-tip),cy+math.sin(rad)*P*(L-tip)*K)
            hot,h,rep=lay(out,shape,tip_at,P,K,direction,from_start=True,band=W,length=tip,width=W,
                         motion="none",known_static=True,palette="default",progress=1,opaque_core=True)
            # Registered impact strip is within the locked rectangle; never extend a hurt edge due to rounding.
            hot[~mask]=out[~mask]
            q["active_leading_span_L"]=tip; q["active_mask_px"]=int((h&mask).sum()); q["live_outside_locked_px"]=0
            out=hot
        label=f"{'Tell' if j==1 else 'Strike'}: {L:.2f} × {W:.2f} L {shape} on measured ground, registered to the retained pose's takeoff bearing. Baked mark stays visible only on original pose."
        rows.append((out,q,label,[bg],abs(q["ratio_L_over_W"]-L/W)<(L/W)/3))
    moments=retain(tile,[("tell",tell),("strike",strike),("recovery",recovery)],takes=takes,affected=(1,2),
                   oldfault=oldfault or "The original narrow cue stays as painted; the corridor beside the strip gives the measured width.")
    portrait_plate(tile,title,moments,rows,originals(tile,(1,2),takes),
          f"Corrected {L:.2f} by {W:.2f} L footprint beside the retained strip.",
          note="Coincident baked overlays are not erased. Held to the same named ground bearing; full inverse geometry measured before layering.")


def bastion():
    lane_pair("AT120-1",title="Judicator of the Gate, Cardinal Bastion March",loc=8,P=296,K=.60,L=3.40,W=1.15,
              direction=0,origin=(420,547),tell="Tell 0.95 s",strike="Strike 0.58 s",recovery="Recovery 0.65 s",tip=.95)


def clear_wedge(m, origin, k, radius_px):
    x,y=origin
    t=np.radians(np.arange(0,360,.25)); r=.8*radius_px
    xx=np.rint(x+r*np.cos(t)).astype(int); yy=np.rint(y+k*r*np.sin(t)).astype(int)
    z=~m[yy,xx]; doubled=np.r_[z,z]; d=np.diff(np.r_[False,doubled,False].astype(np.int8))
    return min(len(z),int(np.max(np.where(d==-1)[0]-np.where(d==1)[0])))*.25


def chime_staff():
    tile="AT120-3"; floor,bg=land(8); origin=(890,485); P=225; K=.61
    data=[]
    for j in (1,2):
        out, mask, q=lay(floor,"ring",origin,P,K,radius=2.60,inner_radius=0,gap_deg=120,gap_heading=0,
                         motion="ticks" if j==1 else "sweep",progress=.62,palette="default",opaque_core=j==2)
        wedge=clear_wedge(mask,origin,K,2.60*P); q["measured_open_wedge_deg"]=wedge
        data.append((out,q,f"{'Tell: tightening chime ticks' if j==1 else 'Unbroken strike: bell pulse'}, with a 120° rider-facing clear entrance, centred on the planted staff registration.",[bg],abs(wedge-120)<=40))
    moments=retain(tile,[("tell","Tell 1.40 s"),("strike","Strike 0.18 s"),("recovery","Recovery 0.55 s")],affected=(1,2),
                   oldfault="Original nearly closed entrance stays as drawn. The plate is authoritative for the safe wedge.")
    portrait_plate(tile,"Chime Caller, Resonant Chime-Staff",moments,data,originals(tile,(1,2)),"Bell-Arc corrected to 2.60 L and a 120° open approach.",
                    note="Staff foot tracked at x≈880, y≈486 on original m1. The two ground masks keep its bearing and lock. Original harmonic link and arc are not retouched.")


def spear_vault():
    lane_pair("AT119-1",title="Huntsman of the Glade, Glamour Spear-Vault",loc=7,P=253,K=.58,L=4.20,W=.60,
              direction=0,origin=(365,553),tell="Tell 0.95 s",strike="Strike 0.46 s",recovery="Recovery 0.66 s",tip=.70,cue="chevrons")


def bolt_fan(floor, origin, P, K, lengths, angles, width, *, aim=0, motion="sweep", disks_at=None, style="bolt", solid_disks=False):
    painted=floor; masks=[]; reps=[]; measured=[]
    for L,h in zip(lengths,angles):
        use=aim+h
        flags=dict(lane_inset=.015, chevron_gap=.26, chevron_max_h=.075) if style=="lane" else {}
        t=math.radians(use)
        start=(origin[0]+width*P*math.cos(t)/2,origin[1]+width*P*K*math.sin(t)/2) if style=="bolt" else origin
        shaft=L-width if style=="bolt" else L
        painted, mask, q = lay(painted,style,start,P,K,use,from_start=True,band=width,length=shaft,width=width,progress=.62,
                               motion=motion,known_static=True,palette="default",**flags)
        # Recover the principal direction of this unprojected single ray. Keep the full mask span as output.
        yy,xx=np.where(mask); xy=np.stack([xx-origin[0],(yy-origin[1])/K],axis=1)
        _,vec=np.linalg.eigh(np.cov(xy.T)); v=vec[:,-1]
        if np.dot(v,[math.cos(math.radians(use)),math.sin(math.radians(use))])<0: v=-v
        measured.append(dict(heading_deg=math.degrees(math.atan2(v[1],v[0])),span_L=q["ground"]["span_L"],start_px=origin))
        masks.append(mask); reps.append(q)
    disks=[]
    if disks_at is not None:
        for h in angles:
            r=math.radians(aim+h); p=(origin[0]+math.cos(r)*disks_at*P,origin[1]+math.sin(r)*disks_at*P*K)
            painted,d,q=lay(painted,"circle",p,P,K,radius=width/2,band=width,motion="none",known_static=True,
                            progress=1,palette="default",opaque_core=True)
            if solid_disks:
                # Plot the actual in-flight disk fill, not another tiny warning ring.
                painted[d]=ground.lay.rgb("#E63962")
                q["dark_px"]=q["light_px"]=0
            masks.append(d); reps.append(q); disks.append(p)
    mask=np.logical_or.reduce(masks); ext=int((np.any(painted!=floor,axis=2)&~mask).sum())
    return painted,mask,dict(rays=measured,projected=ground.paint_ground.__name__,projection=reps[0]["projection"],
             edge_px=[[r["dark_px"],r["light_px"]] for r in reps],flags=list(dict.fromkeys(z for r in reps for z in r["flags"])),
             overflow=sum(r["overflow"] for r in reps),outside_mask_changes=ext,disks=disks,shard_diameter_L=width if disks else None,
             pairing_reach_px=[r["contrast"]["paired_reach"] for r in reps],inverse_shard_spans_L=[r["ground"]["span_L"] for r in reps[len(angles):]])


def armillary():
    tile="AT119-3"; floor,bg=land(7); angles=(-30,-18,18,30); data=[]; P=221; K=.59
    for j in (1,2):
        a,m,q=bolt_fan(floor,(425,398),P,K,[5]*4,angles,.22,motion="sweep" if j==1 else "none",disks_at=None if j==1 else 3)
        q["safe_centreline_after_half_L_px"]=int(m[398,536:].sum()); q["measured_arch_deg"]=q["rays"][2]["heading_deg"]-q["rays"][1]["heading_deg"]
        ok=all(abs(r["heading_deg"]-h)<=6 for r,h in zip(q["rays"],angles))
        if j==2:
            q["exact_live_inside_px"]=int((np.all(a==[230,57,98],axis=-1)&m).sum()); q["decode_exact"]=None
        data.append((a,q,f"{'Tell with one advancing pale tip per bolt line' if j==1 else 'Strike with four in-flight 0.22 L disks shown at a 3.00 L sample'}: four straight 5.00 L paths at −30°, −18°, +18°, +30°, no centre ray.",[bg],ok))
    moments=retain(tile,[("tell","Tell 0.95 s"),("strike","Strike 0.16 s"),("recovery","Recovery 0.54 s")],takes={1:2,2:2},affected=(1,2),
        oldfault="The old curved paths remain as painted; the cross-check plate gives the straight 36° central opening.")
    portrait_plate(tile,"Armillary Countess, Armillary Ring-Volley",moments,data,originals(tile,(1,2),{1:2,2:2}),
                    "Straighten the four 5.00 L paths while keeping 36° between the inner directions.", revision=2,
                    note="The plate origin is anchored to the centre of the hoop (x≈425, y≈398). Close to that point the thick inner edges naturally merge; no central ray is drawn.")


def cutout(name, size, axis="width", polygon=None, exclude=()):
    p=ROOT / f"r5/refs/cut3/{name}.png"
    im=Image.open(p).convert("RGBA")
    if polygon or exclude:
        alpha=Image.new("L",im.size,255 if not polygon else 0)
        d=ImageDraw.Draw(alpha)
        if polygon: d.polygon(polygon,fill=255)
        for poly in exclude: d.polygon(poly,fill=0)
        im.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel("A")),np.asarray(alpha))))
    im=im.crop(im.getbbox())
    dims=(size,round(im.height*size/im.width)) if axis=="width" else (round(im.width*size/im.height),size)
    im=im.resize(dims,Image.Resampling.LANCZOS)
    return im,str(p.relative_to(ROOT))


def paste_source(plate, im, xy):
    b=Image.fromarray(plate); b.paste(im,xy,im.getchannel("A")); return np.asarray(b)


def plate_text(plate, text, xy=(25,25)):
    b=Image.fromarray(plate); d=ImageDraw.Draw(b); f=ImageFont.truetype("DejaVuSans.ttf",21)
    x,y=xy; w=round(d.textlength(text,font=f)); d.rounded_rectangle((x-10,y-5,x+w+10,y+29),6,fill="#191c1f")
    d.text((x,y),text,font=f,fill="#f5e8ce")
    return np.asarray(b)


def simple_phases(tile, times, takes=None, affected=(), oldfault="mark not to scale, see plate"):
    return retain(tile, list(zip(("tell","strike","recovery") if len(times)==3 else ("tell","strike","recovery","recovery"),times)),
                  takes=takes,affected=affected,oldfault=oldfault)


def frost_jarl():
    tile="AT118-1"; floor,bg=land(5); P=187.5; K=.59; origin=(758,553)
    a,m,q=bolt_fan(floor,origin,P,K,[2.30]*3,(-35,0,35),.19,motion="none",style="lane")
    _,ring,rm=lay(floor,"shockwave",origin,P,K,radius=3.0,inner_radius=2.45,band=.55,progress=1,motion="none",known_static=True)
    ry,rx=np.where(ring); radius=max(abs(rx-origin[0])); lengths=[z["span_L"][0]*P for z in q["rays"]]; ratios=[v/radius for v in lengths]
    q.update(original_m1_ring_radius_px_same_scale=562.5,comparison_ring_mask_radius_px=int(radius),inverse_line_over_ring=ratios)
    q["flags"].append("cue-not-in-tool")
    data=[(a,q,"S4 after the wave: three 2.30 L Frost-Splinter geometry rays, straight and ±35° from the buried axe. The source retains the painted notches; this plate does not substitute a different cue.",[bg],all(abs(v-2.3/3)<(2.3/3)/3 for v in ratios))]
    m=simple_phases(tile,["Tell 1.10 s","Strike 0.55 s","Frost-Splinters tell 0.78 s, after the 0.55 s Shockwave"],affected=(3,),oldfault="The baked long double-notched rays are unchanged. Compare their 2.30 L geometry plate.")
    m[2]["name"]="Frost-Splinters tell"
    portrait_plate(tile,"Frost Giant Jarl, Glacial Cleave",m,data,originals(tile,(1,3)),
       "Show the corrected 2.30 L Frost-Splinter footprint beside the unchanged source. The earlier 3.00 L Shockwave is a ruler, not simultaneous damage.",
       note="Approximate source ring radius 175 px at 520 px display; 562.5 px mapped to native source. The projected comparison ring is measured but not painted into the sequential ray plate.")


def blizzard_hail():
    tile="AT118-3"; floor,bg=land(5,(280,150,1380,769)); P=60; K=1
    # Trace only the existing caster; wolf flanks and the old crystals in the cutout are not pass-ins for the plate.
    poly=[(32,0),(169,0),(169,103),(197,84),(230,93),(252,134),(294,127),(348,111),(347,151),(326,159),(326,211),(389,230),(385,320),(322,305),(299,326),(280,358),(284,398),(163,427),(147,400),(156,345),(134,325),(86,310),(39,318),(44,249),(75,189),(93,164),(56,123)]
    im,p=cutout("EN25-2",81,"height",poly)
    xy=(342,268); unposed=paste_source(floor,im,xy)
    origin=(405,293); angles=(-60,-30,0,30,60)
    a,m,q=bolt_fan(floor,origin,P,K,[5.20]*5,angles,.18,disks_at=3.00,motion="none",solid_disks=True)
    a=paste_source(a,im,xy); alpha=np.zeros(m.shape,bool); alpha[xy[1]:xy[1]+im.height,xy[0]:xy[0]+im.width]=np.asarray(im.getchannel("A"))>0
    q["foreground_changed_px"]=int(np.any(a[alpha]!=unposed[alpha],axis=-1).sum()); q["caller_height_px"]=im.height
    # Restore the registered faded boundaries too; rays start at the hand and not inside the silhouette.
    a=a.copy(); a[alpha]=unposed[alpha]
    q["foreground_changed_px"]=int(np.any(a[alpha]!=unposed[alpha],axis=-1).sum())
    q["ray_native_lengths_px"]=[z["span_L"][0]*P for z in q["rays"]]; q["decode_exact"]=None
    live=np.all(a==[230,57,98],axis=-1)
    q.update(exact_live_inside_px=int((live&m).sum()),exact_live_outside_px=int((live&~m).sum()))
    a=plate_text(a,"Scale: 60 px per L")
    ok=abs(im.height-81)<=4.05 and all(abs(r["heading_deg"]-h)<=3 and abs(r["span_L"][0]*P-312)<=15.6 for r,h in zip(q["rays"],angles))
    moments=simple_phases(tile,["Tell 1.05 s","Strike 0.16 s","Recovery 0.56 s"],takes={1:2},affected=(1,))
    portrait_plate(tile,"Blizzard Caller, Crystal Hail Fan",moments,[(a,q,"LA5 scale plate: the 1.35 L Caller, five 5.20 L rays at 0°, ±30°, ±60°, and five .18 L shards at 3.00 L.",[p,bg],ok)],[],
       "Keep the close views. Add a 1100 × 619 whole-fan plate at 60 px per L, with scale printed.",
       revision=2,note="Caller and casting arm are scaled from the actual EN25-2 cut-out. Old detached shards and the flanking wolves are omitted from this plate; no body is newly drawn. The five disks are the live strike sample, not tiny versions of the warning rings.")


def dread_rush():
    lane_pair("AT118-4",title="Dread Champion, Twin-Blade Rush",loc=6,P=258,K=.59,L=3.50,W=.95,
              direction=0,origin=(258,569),tell="Tell 0.90 s",strike="Strike 0.54 s",recovery="Recovery 0.68 s standalone / 0.25 s linked pivot",tip=.95,cue="sweep")


def x_cleave():
    tile="AT118-5"; path=old("AT27-6_m2"); art=np.asarray(Image.open(path).convert("RGB")); h,w=art.shape[:2]
    floor,bg=land(6,(0,0,w,h)); P=255; K=.59; origin=(835,500)
    out=floor; masks=[]; reps=[]
    for deg in (47.5,132.5):
        out,m,q=lay(out,"cone",origin,P,K,deg,radius=2.40,fan=65,progress=1,motion="none",known_static=True,opaque_core=True)
        masks.append(m); reps.append(q)
    cone=masks[0]|masks[1]
    yy,xx=np.indices((h,w)); r,g,b=art.astype(np.int16).transpose(2,0,1)
    # Isolate only the orange/yellow effect; its upper blade junctions and the figure stay on the unchanged original.
    zone=(yy>460)&(yy<827)&(((xx>150)&(xx<704))|((xx>979)&(xx<1515)))
    hot=(r>=186)&(g>=47)&(r-g>=14)&(g-b>=24)&zone
    interior=np.logical_or.reduce([ground.lay.edt2d(m)>q["dark_px"]+q["light_px"] for m,q in zip(masks,reps)])
    retain_mask=hot&interior; composite=out.copy(); composite[retain_mask]=art[retain_mask]
    added=np.any(composite!=out,axis=-1); over=int((added&~cone).sum())
    q=dict(cones=reps,flags=[],projection=reps[0]["projection"],source_effect_tagged_px=int(hot.sum()),retained_fire_px=int(added.sum()),
           clipped_fire_px=int((hot&~interior).sum()),overlay_fire_outside_cones_px=over,cone_rim_changed_px=int((added&cone&~interior).sum()),decode_exact=None)
    m=simple_phases(tile,["Tell 0.90 s","Strike 0.16 s","Recovery 0.80 s"],affected=(2,),oldfault="Baked fire above the rims stays on the original. The separate clipped arc layer marks only the two live cones.")
    portrait_plate(tile,"Dread Champion, X-Cleave Finish",m,[(composite,q,"Two 2.40 L / 65° cones with the isolated source fire clipped to the union. Original swords and body stay on the kept Strike key.",[bg],over==0 and added.sum()>500)],originals(tile,(2,)),
       "Clip the isolated magma arcs to both cone masks. The original m2 remains unchanged and the excess baked fire is named.",
       revision=2,note="No repair to the baked sword/fire junction without replacing source pixels. The correction is a separate overlay on LA6 rather than a retouched body. Environmental lava is floor, not the selected fire overlay.")


def glamour_step():
    tile = "AT119-2"
    p3 = old("AT28-5_m3", 2)
    joined = GIT / "references/drafts/round-5/Rouge lite Game - Round 5 AT28-5 - 1786x703.jpg"
    src = GIT / "game-plan/ENEMIES-behaviours.md"
    assert "P2 at 0.11 s" in src.read_text() and "P3 at 0.22 s" in src.read_text()
    # Native crop from the canonical open counterpart. The standing origin
    # of the old art is transferred horizontally, not by painting over it.
    bg, floor = land(7, (0, 325, 1672, 617))
    a, mask, q = lay(bg, "lane", (1135, 146), 170, .58, 180, from_start=True, band=.60,
                     length=4.20, width=.60, progress=.58, motion="chevrons", chevron_gap=0.0, palette="default")
    ratio = q["ground"]["span_L"][0] / q["ground"]["span_L"][1]
    assert abs(ratio - 7) <= 7/3
    pic = tile + "_plate1"
    row = pic + "_t1"
    caption = "The painted chevron points back at the Huntsman; see the separate lane plate for the corrected leftward chevron."
    moments = [dict(k=str(k), name=f"P{k}", time=f"P{k} {t:.2f} s", show=f"r5:AT28-5_m{k}", **{"from": "kept Round 5 key"}) for k,t in enumerate((0,.11,.22),1)]
    moments[2].update(captionExtra=caption, **{"from": "kept Round 5 m3 take 2"})
    extra = [dict(pic=pic, what="Corrected P3 lane only: leftward, away from the original settled boot point along the spear. The wrong baked chevron stays in the kept pose, not on this plate.", flags=q["flags"])]
    received = [str(p.relative_to(ROOT)) for p in (old("AT28-5_m1"), old("AT28-5_m2"), p3)] + [str(joined.relative_to(ROOT)),floor]
    records = {1:dict(code=[result("P1/P2/P3 times read against Fae Glamour Wind-up", "MEASURED 0.00 / 0.11 / 0.22 s (P1 is start; P2/P3 explicitly named)", "Exact card keys; no old 0.07 or 0.15 s captions", True)]),
        2:dict(pics=[row], code=[result("Inverse lane ratio and zero overflow", "MEASURED " + json.dumps(q, ensure_ascii=False) + f"; ratio {ratio:.4f}", "7.0 within one third; zero overflow", True)], reviewer=["Chevron points away from the body"],
        note="Old m3 is shown unmodified; a coincident paintover would obscure its baked right chevron. The replacement is isolated at the old boot x-coordinate and leftward bearing.")}
    record(tile,title="Huntsman of the Glade, Fae Glamour step",moments=moments,extra=extra,passed=received,
           changes="P2 0.11 s and P3 0.22 s. Kept old art and showed a separate 4.20 by 0.60 L leftward lane from the landed boot point.",records=records,
           rows=[(row,a,f"Floor {floor}, native box (0,325,1672,617). Registered to the x-coordinate of the front boot at (1135,604) on the original 1671×941 m3 t2. Corrected heading 180°, original painted chevron is not removed.\n{json.dumps(q)}")])


def shield_shove():
    tile = "AT95-1"; shot = "AT3-1"; plate = tile + "_plate1"; row = plate + "_t2"
    m4, m5, m6, m7 = [old(f"{shot}_m{i}") for i in range(4,8)]
    hit_fx = (GIT / "references/drafts/round-6/clean/Rouge lite Game - Round 6 FX12-1_m3_c - Clean - 1179x2208.webp")
    assert hit_fx.is_file()
    floor_box = (985, 367, 1505, 795)
    floor = np.asarray(Image.open(m7).convert("RGB").crop(floor_box))
    painted, m, q = lay(floor,"cone",(75,214),400,.58,radius=.90,fan=70,progress=1,
                        motion="none",known_static=True,palette="default",opaque_core=True)
    assert m.any()
    board = np.concatenate([painted,painted,painted,floor],axis=1)
    bands = np.split(board,4,axis=1); exact = (np.all(painted==[230,57,98],axis=2)&m).sum()
    assert exact > 0 and all(np.array_equal(bands[0],v) for v in bands[:3]) and np.array_equal(floor,bands[3])
    # Native colour equality across all three active panels is part of the delivered proof.
    webp = S / f"clean/{row}.webp"
    if not webp.exists(): Image.fromarray(board).save(webp,"WEBP",lossless=True,method=6,exact=True)
    delta = int(np.any(np.asarray(Image.open(webp).convert("RGB"))!=board,axis=-1).sum())
    assert delta == 0
    names = ["W1","W2","W3","S1","S2","S3","R1","R2","R3"]
    times = ["Tell 0.85 s"]*3+["Strike 0.14 s"]*3+["Recovery 0.55 s"]*3
    legacy = "Baked fan remains as painted. The measured plate shows the fixed full fan through S3 and none at R1."
    moments=[]
    for i,(name,time) in enumerate(zip(names,times),1):
        d=dict(k=str(i),name=name,time=time,show=f"r5:{shot}_m{i}",**{"from":"kept Round 5 key"})
        if i in (4,5,6): d["captionExtra"]=legacy
        moments.append(d)
    records={1:dict(pics=[row],reviewer=["One unchanged filled fan on each of S1–S3", "No damage fan on R1"],code=[
        result("Unchanged live cone in S1/S2/S3; off at R1", "MEASURED " + json.dumps(q) + f"; mask pixels S1/S2/S3 {int(m.sum())}/{int(m.sum())}/{int(m.sum())}; {int(exact)} exact live pixels each; RGB XOR 0 across S1–S3; R1 changed 0; decode RGB differences {delta}","Radius .90 L, cone 70° and identical live masks; no damage fan in R1",True)],
        note="S1 shield-foot origin at x≈727, y≈648 in AT3-1 m4; this is the same local anchor in each aligned field. Baked fade remains on the original S2/S3; the plate states the live field without covering it. No added impact accent.")}
    extra=[dict(pic=plate,what="Left to right: S1, S2 and S3 hold one identical .90 L / 70° filled cone; R1 has no fan. The same ground and anchor repeat, and the original poses and impact accent stay unchanged.",flags=["lossless-exact-palette"])]
    record(tile,title="Shield Shove",moments=moments,extra=extra,passed=[str(p.relative_to(ROOT)) for p in (m4,m5,m6,m7,hit_fx)],
           changes="Hold the one stationary 0.90 L, 70° fan through all three keys of the 0.14 s Strike; switch off at R1. Separate field compare leaves source fan fade and body untouched.",
           records=records,rows=[(row,board,f"Base: unchanged clear floor crop {floor_box} from {m7.name}; Cone origin from {m4.name}; FX12-1 live fill style. Working scale 400 px/L from the Round 5 heavy body at 1.05 L and ≈420 px outline; squash .58.\n{json.dumps(q)}")])


if __name__ == "__main__":
    jobs = {"AT119-2":glamour_step,"AT95-1":shield_shove,"AT120-1":bastion,"AT120-3":chime_staff,"AT119-1":spear_vault,"AT119-3":armillary,
            "AT118-1":frost_jarl,"AT118-3":blizzard_hail,"AT118-4":dread_rush,"AT118-5":x_cleave}
    from takeover_strip_knight_b import JOBS
    jobs.update(JOBS)
    from takeover_strip_knight_c import JOBS
    jobs.update(JOBS)
    from takeover_strip_knight_d import JOBS
    jobs.update(JOBS)
    for t in sys.argv[1:]:
        jobs[t]()
