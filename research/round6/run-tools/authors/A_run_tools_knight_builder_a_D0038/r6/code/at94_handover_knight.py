"""AT94 handed back after round 6. Comparators and immutable originals only."""
import hashlib
import json
import math
import sys

import numpy as np
from PIL import Image, ImageDraw
from takeover_strip_knight import (S, ROOT, cutout, ground, lay, old, originals, paste_source,
                                   portrait_plate, result, retain, write_json)
from takeover_strip_knight_c import board, fx

P, K = 96.4, .60
LA = ROOT / "r3/refs/LA1_pick.jpg"
FILL = [230, 57, 98]
PALETTE = (FILL, [205, 36, 73])
ARGV = "python3 r6/code/at94_handover_knight.py"
oldcaption = "mark not to scale, see plate"
act12 = [f"AT94-2_m{i}_t1" for i in (9, 10, 11)]
follows = {
    "AT94-1": ["AT2-1_m1", "AT2-1_m6", "AT2-1_m8", "EN27-1"],
    "AT94-2": ["AT2-2_m1", "AT2-2_m8", "EN2-4"],
}


def path(p):
    return str(p.relative_to(ROOT))


def fpath(f):
    return path(ROOT / f"r5/refs/cut3/{f}.png") if f.startswith("EN") else path(old(f))


def seq(tile):
    if tile.endswith("-1"):
        states = [(c,k,s) for c,k,s in [(4,"W","Cut 1 tell 0.76 s"),(4,"S","Cut 1 strike 0.10 s"),
                                        (3,"R","Cut 1 recovery 0.32 s"),(2,"W","Cut 2 tell 0.76 s")]]
    else:
        states = [(5,"W","Tell 1.50 s"),(3,"S","Crossing pose loop 11 painted keys/s"),
                  (3,"R","Off-screen recovery 0.40 s")]
    rows = retain(tile, [(k+str(i+1),s) for count,k,s in states for i in range(count)],
                  affected=(1,2,3,4,5,6,7,8,12,13) if tile.endswith("-1") else range(1,9),
                  oldfault=oldcaption)
    for i in ((7,) if tile.endswith("-1") else (9,10,11)):
        name = f"{tile}_m{i}"
        if (S / f"clean/{name}_t1.webp").exists():
            rows[i-1].update(show="r6:"+name, **{"from":"draw take 1"})
            rows[i-1].pop("captionExtra", None)
    return rows


def ingest_draw(tile, pics, vals, note):
    ps = S / "notes/AT94.json"
    d = json.loads(ps.read_text())
    if isinstance(d["passedIn"], list):
        d["passedIn"] = {"AT94-4": d["passedIn"]}
    d["passedIn"][tile] = list(dict.fromkeys(d["passedIn"].get(tile,[]) + [fpath(f) for f in follows[tile]]))
    q = d["tiles"].setdefault(tile, dict(kind="strip", name="Raking Pair" if tile.endswith("-1") else "Crow Sweep",
                     follows="AT2-1" if tile.endswith("-1") else "AT2-2", extra=[], change="Drawn keys received before separate mark comparators."))
    q["moments"] = seq(tile)
    write_json(ps,d)
    t = S / f"tests/{tile}.json"
    d = json.loads(t.read_text()) if t.exists() else {"tile":tile,"by":"knight_builder_a","entries":[]}
    e = dict(n=2, follows="AT2-1 m7" if tile.endswith("-1") else "AT2-2 m9,m10,m11", way="draw again",
             pics=pics, code=[], reviewer=vals, build=[], note=note)
    d["entries"] = [r for r in d["entries"] if r["n"] != 2] + [e]
    write_json(t,d)
    return e


def pair_metrics(q):
    q["paired_sample_reach_px"] = ground.lay.paired_reach(q["dark_px"],q["light_px"])
    return q


def sector_description(mask, as_origin, bearing):
    y,x = np.nonzero(mask)
    x,y = x-as_origin[0], (y-as_origin[1])/K
    rad = np.hypot(x,y)
    az = (np.degrees(np.arctan2(y,x))-bearing+180)%360-180
    # Raster angle is sampled on the outer 70–94% so origin staircase isn't reported as authored spread.
    shoulder = az[(rad >= .7*.75*P) & (rad <= .94*.75*P)]
    return dict(reach_px_inverse=float(rad.max()),reach_L_inverse=float(rad.max()/P),
                radial_spokes_deg_inverse=[float(shoulder.min()+bearing),float(shoulder.max()+bearing)],
                full_fan_deg_inverse=float(np.ptp(shoulder)), sha256=hashlib.sha256(np.packbits(mask).tobytes()).hexdigest())


def ban_exact(im):
    px = np.asarray(im)
    return int(sum((np.all(px[...,:3] == v, axis=-1) & (px[...,3] > 0)).sum() for v in PALETTE))


def rake():
    t = "AT94-1"
    source = np.asarray(Image.open(LA).convert("RGB").crop((558,438,958,688)))
    elite, elitefile = cutout("EN27-1",round(1.35*P),axis="height")
    assert not ban_exact(elite)
    allpanels, names, cuts = [], [], []
    for n, xy, h in ((1,(184,178),0),(2,(202,179),35)):
        # Compare shape AND paint after compositing, using the same isolated elite body witness in each key.
        axy = xy[0]-elite.width+14, xy[1]-elite.height+2
        inert = paste_source(source,elite,axy)
        strong, masks, staged = [], [], []
        for i in range(4):
            u, m, q = lay(source,"cone",xy,P,K,h,radius=.75,fan=55,motion="none",progress=1,
                          known_static=True,opaque_core=True,band=2*.75*math.sin(math.radians(27.5)))
            u = paste_source(u,elite,axy)
            strong.append(int((np.all(u==FILL,axis=-1)&m).sum()))
            masks.append(m); staged.append(u)
        assert all(strong)
        teller = []
        for s in (0,.33,.67,1):
            w, wm, qr = lay(source,"cone",xy,P,K,h,radius=.75,fan=55,motion="crescent",progress=s,
                            opaque_core=False,band=2*.75*math.sin(math.radians(27.5)))
            assert np.array_equal(wm,masks[0])
            teller.append(paste_source(w,elite,axy))
        measured = pair_metrics(q)
        checks = sector_description(masks[0],xy,h)
        measured.update(checks,cut=n,bearing_deg=h,hold_window_s=[0,.10],strike_key_onsets_s=[0,.025,.05,.075],
                        body_size_px=list(elite.size),body_height_L=elite.height/P,
                        strike_fill_pixels=strong,strike_polygon_xor=[int((m^masks[0]).sum()) for m in masks],
                        tell_strike_polygon_xor=0,recovery_damage_px=int((np.all(inert==FILL,axis=-1)).sum()),
                        old_floor_origins_approx={"AT2-1_m1":[735,603],"AT2-1_m5":[727,598]} if n==1 else {"AT2-1_m12":[748,612]})
        cuts.append(measured)
        allpanels+=teller+staged+[inert]
        names += [f"Cut {n}  W{i+1}" for i in range(4)]+[f"Cut {n}  S{i+1}  ·  live" for i in range(4)]+[f"Cut {n}  R1  ·  clear"]
    q=dict(cuts=cuts, bearing_separation_deg=35, same_pixel_pairing_reach_px=[c["paired_sample_reach_px"] for c in cuts],
           projection=cuts[0]["projection"],flags=list(dict.fromkeys(z for c in cuts for z in c["flags"])),decode_exact=None)
    psrc = originals(t,(1,5,12)) + [elitefile,path(LA)] + [fx(f"FX12-1_m{i}") for i in (1,2,3)]
    pic,vals = carry_draw(t)
    rec = dict(pics=pic,reviewer=vals.get("reviewer",[]),note=vals.get("note",""))
    portrait_plate(t,"Raking Pair",seq(t),[
        (board(allpanels,names,cols=3),q,"LA1 native ruler: two locked 55° cones, 0° and 35°. Each stays live through S1–S4, with no fan in either R1.",psrc,
         all(all(c["strike_fill_pixels"]) and not any(c["strike_polygon_xor"]) and not c["overflow"] and not c["recovery_damage_px"] for c in cuts))],
        originals(t,(1,5,6,8,12)), "Retain earlier paintings unchanged; fixed timing and marks are shown on a separate LA1 plate.",
        testn=1,other_records={2:rec},command=ARGV+" rake",
        note="Round 5 foot points are approximate visual picks. New plate anchors are fixed within each cut. EN27-1 is the scale witness, not a replacement pose.")
    merge_draw(t,rec)


def carry_draw(t):
    fp=S / f"tests/{t}.json"
    if not fp.exists(): return [],{}
    d=json.loads(fp.read_text())
    e=next((v for v in d["entries"] if v["n"]==2),{})
    return e.get("pics",[]),e


def merge_draw(t,d):
    if d["pics"]:
        ingest_draw(t,d["pics"],d["reviewer"],d["note"])


def entry(f,c,progress):
    args=ground.make_parser().parse_args(["unused","--out","unused","--shape","edge-marker-danger",
                  "--center",f"{c[0]},{c[1]}","--scale",str(P),"--squash","1","--progress",str(progress),
                  "--motion","sweep","--dark-px","6","--light-px","3"])
    a,m,q=ground.paint_ground(f,args)
    q.update(backplate_size_px=[72,54],hud_inset_px=c[0]-36,body_mask_px=int(m.sum()),cue_count=1,visible_flock_alpha_px=0)
    assert q["overflow"]==0
    return a,m,pair_metrics(q)


def viewport_alpha(im, x, y, w, h):
    a=im.getchannel("A")
    b=Image.new("L",(w,h))
    b.paste(a, (x,y))
    return int((np.asarray(b)>0).sum())


def crow():
    t="AT94-2"
    full = Image.open(LA).convert("RGB")
    # Native-scale horizontal slice through the locked upright view. Vertical extent is not a second game boundary.
    x0,y0,w,h = 205,430,1179,189
    f=np.asarray(full.crop((x0,y0,x0+w,y0+h)))
    hawk, fsrc = cutout("EN2-4",round(164))
    assert not ban_exact(hawk)
    wsz=hawk.width
    rate=8/1.15
    elapsed=(1179/P)/rate
    sy=93
    ff=[]; ll=[]; cues=[]; strikes=[]
    xoff=-(wsz+8)
    for i in range(5):
        au, mm, qq = entry(f,(54,sy),i/4)
        qq.update(flock_world_left_px=xoff, flock_visible_pixels=viewport_alpha(hawk,xoff,sy-hawk.height,w,h))
        assert not qq["flock_visible_pixels"]
        cues.append(qq);ff.append(au);ll.append(f"W{i+1}  ·  entry cue only")
    # Near-launch sequence at 11/s. S1 is onset. The front is a full band when first wholly in view;
    # both events are carried separately so the onset isn't moved in time.
    ts=[.45/rate,1/11,2/11,elapsed]
    for j,sec in enumerate(ts):
        x=min(w-1,sec*rate*P)
        med=(x-.45*P/2,sy)
        # At the locked camera edges render in 12px bleed, then apply the real camera crop.
        bleed=12
        padded=np.asarray(full.crop((x0-bleed,y0,x0+w+bleed,y0+h)))
        z,m,q=lay(padded,"lane",(med[0]+bleed,med[1]),P,K,0,length=.45,width=1.40,band=1.40,motion="none",
                  progress=1,known_static=True,opaque_core=True)
        z=z[:,bleed:bleed+w].copy(); m=m[:,bleed:bleed+w].copy()
        changed=np.any(z!=f,axis=-1)
        nz=np.flatnonzero(m.any(axis=0))
        assert len(nz) and not (changed & ~m).any()
        # Reference formation is deliberately shown intact, as the EN2-4 pass-in; the ground-only panel is the damage proof.
        q=pair_metrics(q)
        q.update(time_from_release_s=sec,pose_cycle_index=(int(sec*11+1e-8)%3)+1,
                 front_measured_span_px=[int(np.ptp(nz)),int(np.ptp(np.flatnonzero(m.any(axis=1))))],
                 damaged_before_px=int(changed[:,:nz.min()].sum()),damaged_after_px=int(changed[:,nz.max()+1:].sum()),
                 active_fill_px=int((np.all(z==FILL,axis=-1)&m).sum()),entry_glyphs=0,world_tip_x_px=x)
        strikes.append(q)
        ff.append(z)
        ll.append((f"S{j+1}  ·  " if j<3 else "Last strike  ·  ")+f"{sec:.3f}s  ·  moving 0.45 L front only")
    ff.append(f);ll.append(f"R1–R3  ·  0.40s  ·  no flock/cue/damage inside the locked camera")
    # Show an authored source formation against the actual right boundary, outside and untrimmed.
    rw=np.asarray(full.crop((x0+w-930,y0,x0+w+249,y0+h)))
    mapx=930
    rx=mapx+12
    witness=paste_source(rw,hawk,(rx,sy-hawk.height//2))
    qrec=dict(recovery_start_s=elapsed,recovery_duration_s=.40,boundary_x_on_proof=mapx,
              formation_left_in_world_px=w+12,formation_right_in_world_px=w+12+wsz,
              visible_flock_alpha_px=viewport_alpha(hawk,w+12,sy-hawk.height//2,w,h),
              proof_offscreen_alpha_bbox=list(hawk.getbbox()),damage_px=0)
    d=ImageDraw.Draw(im:=Image.fromarray(witness))
    for yy in range(4,h,12): d.line((mapx,yy,mapx,min(h-1,yy+5)),fill="#ebd6ab",width=2)
    ff.append(np.asarray(im));ll.append("Outside-camera evidence  ·  gate = vertical dashes; intact EN2-4 formation shown outside")
    q=dict(locked_wave_size_px=[1179,2556],display_is_native_horizontal_slice_height_px=h,
           exact_locked_endpoints_px=[[0,sy],[w,sy]],crossing_length_L=w/P,travel_L_per_s=rate,crossing_s=elapsed,
           painted_pose_rate_per_s=11,onset_note="The first 0.45 L starts partially clipped at the near camera boundary. S1 plate samples the first wholly in-view front at 0.45 L; onset is not delayed.",
           lane_width_L=1.40,front_depth_L=.45,tell_entry=cues,strike=strikes,recovery=qrec,lock_px=[0,w],
           formation_width_px=wsz,formation_single_crow_target_L=.55,
           individual_scale_read="UNKNOWN per bird: EN2-4 is a partly overlapping authored formation, not seven independently rescaled birds.",
           projection=strikes[0]["projection"],flags=list(dict.fromkeys(z for u in strikes for z in u["flags"])),decode_exact=None)
    psrc=originals(t,(1,6))+[fsrc,path(LA),fx("FX11-4"),fx("FX15-2")]
    pic,vals=carry_draw(t)
    rec=dict(pics=pic,reviewer=vals.get("reviewer",[]),note=vals.get("note","")+
             f" MEASURED on viewport overlay: right boundary crossed at {elapsed:.4f} s; zero on-camera flock pixels and zero damage on recovery. Art-margin test is on the original uncropped draws.")
    portrait_plate(t,"Crow Sweep",seq(t),[(board(ff,ll,cols=1),q,
          "LA1 native horizontal slice of the upright viewport: one FX15-2 cue alone in W1–W5; only the 0.45 L moving front in S1–S3; recovery off camera.",psrc,
          all(not s["damaged_before_px"] and not s["damaged_after_px"] and s["active_fill_px"]>0 for s in strikes)
          and all(v["cue_count"]==1 and not v["flock_visible_pixels"] for v in cues) and not qrec["visible_flock_alpha_px"])],
          originals(t,(1,6,8)), "Unchanged source poses beside a measured attack and a separate viewport boundary witness.",
          testn=1,other_records={2:rec},command=ARGV+" crow",
          note="The entry asks for only the complete filled attack-entry chevron in W1–W5; the landed Stampede lane supplies the width and front look, without adding spaced lane chevrons or repainted bodies to these W samples.")
    merge_draw(t,rec)


if __name__ == "__main__":
    op=sys.argv[1]
    if op=="crow-draw":
        ingest_draw("AT94-2",act12,[
            "MEASURED by visual crop read: all outer wing tips and full bodies stay inside all four painting edges in R1–R3.",
            "MEASURED by visual read: opens, banks up and right, then disperses. R3 spreads farther than the two earlier samples and crowds right edge more without touching it.",
            "No independent crow damage; exact runtime/pose playback not tested. Compare separate native viewport proof when it lands."],
            "Do not crop the full recovery art to mimic the game camera. Main draws are opaque, uncropped originals.")
    elif op=="rake-draw":
        ingest_draw("AT94-1",["AT94-1_m7_t1"],[
            "MEASURED by visual crop read: blade down-forward past near shoulder, not above or behind head. Same cutting hand and separate buckler.",
            "Compare S2 centre, S3 follows past shoulder, S4 low extension. Old S2/S4 remain untouched with their existing baked marks; no generator redraw allowed for those keys."],
            "S3 mark-free; same hands and elite rim. Check exact foot correspondence and arm trajectory blind.")
    elif op=="rake": rake()
    elif op=="crow": crow()
    else: raise SystemExit(f"unknown part {op}")
