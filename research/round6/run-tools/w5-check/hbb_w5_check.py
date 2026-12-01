#!/usr/bin/env python3
"""Independent HBB-W5 checker. Generates no pictures; reads the received pack."""
from __future__ import annotations

import argparse
import csv
import importlib.util
import inspect
import json
import math
import sys
from collections import defaultdict
from dataclasses import replace
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out/m5c_hbb/hbb_w5"
PACK = OUT / "W5-check-pack"
TOOLS = PACK / "r6/tools"
PPL = 96.4
cv2.setNumThreads(1)
sys.dont_write_bytecode = True
sys.path.insert(0, str(TOOLS))
import mark_paint7_e3 as e3
import mark_paint7_w5 as w5


def load_sheet_builder():
    spec = importlib.util.spec_from_file_location("received_sheet_builder", PACK / "r6/out/pef_w5/build_w5_sheet_and_proof.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def rgb(s):
    return np.array(tuple(bytes.fromhex(s.lstrip("#"))), dtype=np.uint8)


PALETTES = {"default": ("#240812", "#FF9EB5", "#E63962"), "red_green": ("#0A1633", "#A6E9FF", "#2E86FF"),
            "blue_yellow": ("#260904", "#FFD6C2", "#F05024")}


def clock():
    return datetime.now(ZoneInfo("America/Boise")).strftime("%Y-%m-%d %H:%M:%S %Z")


def changed(a, b):
    return np.any(a != b, axis=-1)


def num(a):
    return int(np.count_nonzero(a))


def copy_floor(n, flat=False):
    y, x = np.indices((n, n))
    if flat:
        return np.full((n, n, 3), (111, 106, 98), np.uint8)
    return np.stack((91+x%61, 105+y%63, 117+(x+y)%83), axis=-1).astype(np.uint8)


def region(fp):
    dep = ndi.distance_transform_edt(np.pad(fp, 1))[1:-1, 1:-1]
    return fp & (dep <= 6), fp & (dep > 6) & (dep <= 9), fp & (dep > 9)


def xy_for(mask):
    y, x = np.nonzero(mask)
    return [(int(a), int(b)) for a,b in zip(x,y)]


class Reads:
    def __init__(self):
        self.rows = []
    def add(self, line, case, reading, units="", bin_="reading", loc="", scale="", notes=""):
        self.rows.append([str(line), str(case), "MEASURED", str(bin_), str(reading), str(units), str(loc), str(scale), str(notes)])
    def finish(self, line, ok, notes):
        self.add(line, "LINE BIN", notes, bin_=("passed" if ok else "fault"))
    def save(self):
        with (OUT/"HBB-W5-CHECK.tsv").open("w", newline="") as f:
            w = csv.writer(f, delimiter="\t", lineterminator="\n")
            w.writerow(("line","case","label","bin","reading","units","location_xy","px_per_L","notes"))
            w.writerows(self.rows)


def mask_polygon(n, pts):
    m = np.zeros((n,n), np.uint8)
    cv2.fillPoly(m, [np.asarray(pts, dtype=np.int32)], 1)
    return m.astype(bool)


def scale_points(pts, c, ppl):
    return np.rint(np.asarray(pts)*ppl+c).astype(int).tolist()


def make_preview(case, fp, ppl, palette="default", **kw):
    return w5.MarkLayers(mark=case, card_mask=fp, footprint=fp, mark_state="preview", ppl=ppl, palette=palette, **kw)


def line_1(read):
    marks = [f"FX6-{i}" for i in range(1,10)] + [f"FX8-{i}" for i in range(1,7)]
    marks += [f"FX9-{i}" for i in range(1,7)] + [f"FX10-{i}" for i in range(1,4)]
    marks += ["FX9-3 Briar Snags", "FX9-6 attack entry"]
    total = max_delta = 0
    for ppl in (PPL, PPL/3):
        n = int(math.ceil(18.5*ppl)); c = n//2
        floor = copy_floor(n)
        floor_flat = copy_floor(n, True)
        indices = np.indices((n,n))
        wall = (indices[1] > c + 1.21*ppl) | (indices[0] < c - 3.2*ppl)
        for mark in marks:
            for stage in range(4 if mark == "FX8-4" else 3):
                fs = floor if ppl == PPL else floor_flat
                opts = dict(ppl=ppl, land="LA5", mode="honest", time_to_land=1.1)
                if stage == 2: opts["wall_mask"] = wall
                base, got = [m.build_honest_layers(mark, stage, n,n,c,c,**opts) for m in (e3,w5)]
                assert got.mark_state == "live"
                a = e3.paint_single(fs,base,wall_mask=opts.get("wall_mask"))
                b = w5.paint_single(fs,got,wall_mask=opts.get("wall_mask"))
                ds = [num(changed(a[0],b[0])), num(a[1]^b[1]), num(a[2]^b[2]), abs(a[3]-b[3])]
                a2, sa = e3.paint_overlap(fs, [base], wall_mask=opts.get("wall_mask"))
                b2, sb = w5.paint_overlap(fs, [got], wall_mask=opts.get("wall_mask"))
                ds += [num(changed(a2,b2))]
                assert {k:v for k,v in sb.items() if k != "preview_count"} == sa
                total += 1
                max_delta = max(max_delta,*ds)
                read.add(1,f"{mark}:stage{stage}", "/".join(map(str, ds)), "px", scale=f"{ppl:.5f}",
                         notes="RGB single / dark mask / pale mask / overflow difference / one-mark stack")
        # Live mixed stack; this isn't an E3 ruling check.
        fs = floor
        args = [("FX8-5", 1, c, c),("FX8-6",1,c,c+9),("FX6-2",2,c+39,c),("FX8-1",1,c-20,c)]
        stack = [[m.build_honest_layers(k,s,n,n,x,y,ppl=ppl,time_to_land=0.85 if i < 2 else 1.1+i*.1, start_order=i) for i,(k,s,x,y) in enumerate(args)] for m in (e3,w5)]
        for policy in ("stacked","union"):
            a,_ = e3.paint_overlap(fs, stack[0], overlap_paint=policy, wall_mask=wall)
            b,_ = w5.paint_overlap(fs, stack[1], overlap_paint=policy, wall_mask=wall)
            delta = num(changed(a,b)); max_delta = max(max_delta,delta)
            read.add(1,f"mixed:{policy}", delta,"px",scale=f"{ppl:.5f}")
    b = a.copy()
    b[1,1,0] ^= 1
    mf = num(changed(a,b))
    assert mf == 1
    read.add(1,"must-fail: one planted channel",mf,"px",bin_="caught",loc="1,1")
    read.finish(1,max_delta==0,f"{total} fixture/stage/scale cases and 4 mixed stacks; maximum {max_delta} px delta against E3.")


def previews(ppl):
    n = int(math.ceil(10.2*ppl)); c = n//2
    y,x = np.indices((n,n))
    u,v = (x-c)/ppl,(y-c)/ppl
    radius = np.hypot(u,v)
    th = np.arctan2(v,u)
    q = np.clip((u+2.35)/4.7,0,1)
    card_bend = np.sin(np.pi*q)*.63
    cards = {
        "lane": ("FX6-2",(np.abs(u)<2.57)&(np.abs(v)<.71)),
        "cone": ("FX8-1",(radius<=3.35)&(np.abs(th)<=math.radians(42))),
        "disk": ("FX6-6",radius<=1.41),
        "ring": ("FX6-8",(radius>=1.12)&(radius<=2.19)),
        "Bolt-straight": ("FX8-5",(np.abs(u)<=2.51)&(np.abs(v)<=.14)),
        "Bolt-curved": ("FX8-6",(np.abs(u)<=2.35)&(np.abs(v-card_bend)<=.16)),
    }
    fixtures = {}
    for name,(mark,card) in cards.items():
        base = w5.build_honest_layers(mark,2,n,n,c,c,ppl=ppl,card=card,bolt_progress=.43)
        fixtures[name] = (replace(base,mark_state="preview"),[],None)
    pts_by_name = {
        "triangle3": [(-2.01,-1.30),(2.12,-1.30),(.27,2.18)],
        "rect4": [(-2.11,-.79),(2.11,-.79),(2.11,.79),(-2.11,.79)],
        "hex6": [(-2.17,-.50),(-.83,-1.80),(1.54,-1.50),(2.05,.26),(.86,1.58),(-1.63,1.28)],
        "bevel5": [(-2,-1),(1.7,-1),(2.1,-.8),(2.1,1),(-2,1.0)],
        "shallow-bevel5": [(-2.2,-1),(.565,-1),(2.2,-1+(2.2-.565)*.1763),(2.2,1.15),(-2.2,1.15)],
    }
    for name, pts in pts_by_name.items():
        geom = scale_points(pts,c,ppl)
        fp = mask_polygon(n,geom)
        fixtures[name] = (make_preview("FX6-2",fp,ppl),geom,None)
    # A grown lane cut after growth by a solid vertical band. Two hard intersections have exact authored pixel centres.
    base = fixtures["lane"][0]
    x_cut = c + round(1.67*ppl)
    wall = x>x_cut
    ys = np.flatnonzero(base.footprint[:,x_cut])
    corners = [[x_cut,int(ys[0])],[x_cut,int(ys[-1])]]
    fixtures["lane-wallcut"] = (replace(base,footprint=base.footprint & ~wall), corners, wall)
    return fixtures, copy_floor(n), (c,c)


def extract_contours(fp):
    contours, h = cv2.findContours(fp.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    result = []
    for i, ct in enumerate(contours):
        edge = ct[:,0,:]
        if len(edge)>2: result.append((i, "hole" if h[0,i,3]>=0 else "outer", edge))
    return result


def chain_runs(edge, ink):
    x,y = edge.T
    on = ink[y,x]
    seg = np.linalg.norm(np.roll(edge,-1,axis=0)-edge,axis=1)
    # Assign half of both adjacent edge links to each point. Boundary quantization is <= sqrt(2) px per run.
    sample_width = (seg+np.roll(seg,1))/2
    switches = np.flatnonzero(on != np.roll(on,1))
    if not len(switches):
        return [(bool(on[0]), float(seg.sum()), edge[0].tolist(), edge[-1].tolist(), len(edge), True)]
    result = []
    for i, start in enumerate(switches):
        end = switches[(i+1)%len(switches)]
        ii = (np.arange(start, end if end>start else end+len(edge))) % len(edge)
        result.append((bool(on[start]), float(sample_width[ii].sum()), edge[start].tolist(), edge[ii[-1]].tolist(), len(ii), False))
    return result


def measure_runs(read, name, scale, fp, ink, rows=True):
    out = []
    for idx, kind, edge in extract_contours(fp):
        for run, (on, px, start, end, samples, full) in enumerate(chain_runs(edge,ink)):
            typ = "dash" if on else "gap"
            target = .30 if on else .20
            frac = (px / scale / target)-1
            off = abs(frac)>.20000001
            out.append((on,px,start,end,off,idx,kind,full))
            if rows:
                read.add(2,f"{name}:{kind}{idx}:{typ}{run}", f"{px:.5f} px / {px/scale:.6f} L",
                         "arclength",str("outside ±20%" if off else "within ±20%"),f"{start}->{end}",f"{scale:.5f}",
                         f"{samples} centre samples; deviation {frac:+.3%}; whole loop={full}")
    return out


def u8_interpolate_floor(floor, color, weight):
    return np.rint(floor*(1-weight)+color*weight).astype(np.uint8)


def lines_2_to_5(read):
    failures2=[]; failures3=[]; failures4=[]; failures5=[]
    all_runs=[]
    data={}
    for scale in (PPL,PPL/3):
        fixtures, floor, (cx,cy) = previews(scale)
        for name,(mark,corners,wall) in fixtures.items():
            out,_,_,_ = w5.paint_single(floor,mark,wall_mask=wall)
            was = changed(out,floor)
            live,_,_,_ = w5.paint_single(floor,replace(mark,mark_state="live"),wall_mask=wall)
            dark,pale,core = region(mark.footprint)
            if wall is not None: dark,pale,core = [r & ~wall for r in (dark,pale,core)]
            err = num(was & changed(out,live)); spill = num(was & ~(dark | pale))
            runs = measure_runs(read,name,scale,mark.footprint,was)
            all_runs += [(scale,name,r) for r in runs]
            mf = sum(r[4] for r in runs)
            if mf: failures2.append((scale,name,mf,len(runs)))
            for state in (True,False):
                rs = [r for r in runs if r[0] == state]
                if rs:
                    low,high=min(rs,key=lambda r:r[1]),max(rs,key=lambda r:r[1])
                    tol=max(abs(r[1]/scale/(.3 if state else .2)-1) for r in rs)
                    read.add(2,f"{name}:{'dash' if state else 'gap'}:extrema",
                             f"{low[1]:.5f}–{high[1]:.5f} px / {low[1]/scale:.6f}–{high[1]/scale:.6f} L",
                             "arclength",loc=f"{low[2]}->{low[3]} / {high[2]}->{high[3]}",scale=f"{scale:.5f}",notes=f"observed envelope ±{tol:.2%}")
            corner = [(x,y,bool(was[y,x])) for x,y in corners]
            failed = [(x,y) for x,y,yes in corner if not yes]
            if failed: failures3.append((scale,name,failed))
            if corners:
                read.add(3,name,f"{len(corners)-len(failed)}/{len(corners)}","corners on",bin_=("fault" if failed else "passed"),
                         loc=";".join(f"{x},{y}:{'on' if hit else 'off'}" for x,y,hit in corner),scale=f"{scale:.5f}")
            run_solid = any(r[0] and r[7] for r in runs)
            long_dash = max((r[1] for r in runs if r[0]),default=0)
            comps,_=ndi.label(was & (dark|pale),structure=np.ones((3,3),bool))
            found=defaultdict(list)
            for on,_,start,_,_,idx,kind,_ in runs:
                if on:
                    x1,y1=start
                    found[(idx,comps[y1,x1])].append(start)
            bridged=[p for (_,lab),p in found.items() if lab and len(p)>1]
            if err or spill or run_solid or bridged: failures4.append((scale,name,err,spill,run_solid,len(bridged)))
            read.add(4,name,f"edge RGB delta={err}; non-edge changed={spill}; no-gap contour={int(run_solid)}; longest run={long_dash/scale:.6f} L; bridges={len(bridged)}",
                     "px",loc=str(bridged[:3]) if bridged else "",scale=f"{scale:.5f}",
                     notes=f"dark={num(was & dark)}; pale={num(was & pale)}; core={num(was & core)}; bridges join separate same-contour dash starts in 8-connected outline ink")
        # Isolated tool-generated ticks and a flood-fill of the unpainted area they enclose.
        disk=fixtures["disk"][0]
        stamp = w5.make_chevron_ticks(floor.shape[:2],[(cx,cy,0.)],ppl=scale,arm_L=.25,hollow=True)
        mark = replace(disk,preview_ticks=stamp)
        p0,_,_,_ = w5.paint_single(floor,disk)
        p1,_,_,_ = w5.paint_single(floor,mark)
        tick_stamp = changed(p0,p1)
        tick_holes = ndi.binary_fill_holes(tick_stamp) & ~tick_stamp
        if not num(tick_holes): failures4.append((scale,"tick no hole",num(tick_stamp)))
        read.add(4,"hollow-tick",f"{num(tick_holes)} hollow / {num(tick_stamp)} painted","px",scale=f"{scale:.5f}",
                 bin_="passed" if num(tick_holes) else "fault", loc=str(xy_for(tick_holes)[:3]),notes="actual RGB-connected enclosed floor; stamp isolated from footprint's edge")
        # Cross two unrelated marks; count only preview's unique ink on live wash, not on live rims/front.
        mp = fixtures["lane"][0]
        ma = replace(mp, footprint=mp.footprint.T.copy(), card_mask=mp.card_mask.T.copy(), motion=None, markings=None,
                     mark_state="live", time_to_land=1.)
        for pal, cols in PALETTES.items():
            mp = replace(mp, palette=pal, time_to_land=2.)
            a,_ = w5.paint_overlap(floor,[ma])
            b,_ = w5.paint_overlap(floor,[mp])
            got,_ = w5.paint_overlap(floor,[mp,ma])
            _,_,live_core=region(ma.footprint)
            pp = changed(b,floor)
            cross = pp & live_core
            eq = ~changed(got,b)
            d, p = map(rgb,cols[:2])
            nd,np_ = num(cross & np.all(b==d,axis=-1)),num(cross & np.all(b==p,axis=-1))
            wassame = num(cross & ~changed(a,floor))
            bad = num(cross & ~eq)
            if not nd or not np_ or bad or wassame: failures5.append((scale,pal,bad,wassame))
            read.add(5,pal,f"dark={nd}; pale={np_}; wrong strength={bad}; no underlying wash={wassame}","px",scale=f"{scale:.5f}")
        data[scale]=(fixtures,floor)
    for state in (True,False):
        arr=[(p,n,r) for p,n,r in all_runs if r[0]==state]
        target=.30 if state else .20
        for unit in ("px","L"):
            val=lambda f:f[2][1]/(f[0] if unit=="L" else 1)
            lo,hi=min(arr,key=val),max(arr,key=val)
            read.add(2, f"{'dash' if state else 'gap'} GLOBAL EXTREMA",f"{val(lo):.6f}..{val(hi):.6f}",unit,
                     loc=f"{lo[1]}@{lo[0]:.5f}:{lo[2][2]}->{lo[2][3]} ; {hi[1]}@{hi[0]:.5f}:{hi[2][2]}->{hi[2][3]}")
        worst=max(abs(r[1]/p/target-1) for p,n,r in arr)
        beyond=sum(r[4] for p,n,r in arr)
        read.add(2,f"{'dash' if state else 'gap'} ALL",f"{beyond}/{len(arr)} outside ±20%; needed tolerance ±{worst:.2%}", "runs")
        for scale in (PPL,PPL/3):
            per=[(p,n,r) for p,n,r in arr if p==scale]
            lo,hi=min(per,key=lambda f:f[2][1]),max(per,key=lambda f:f[2][1])
            tol=max(abs(r[1]/p/target-1) for p,n,r in per)
            out=sum(r[4] for p,n,r in per)
            read.add(2,f"{'dash' if state else 'gap'} SCALE EXTREMA",f"{lo[2][1]:.6f}..{hi[2][1]:.6f} px / {lo[2][1]/scale:.6f}..{hi[2][1]/scale:.6f} L",
                     "arclength",loc=f"{lo[1]}:{lo[2][2]}->{lo[2][3]} ; {hi[1]}:{hi[2][2]}->{hi[2][3]}",scale=f"{scale:.5f}",
                     notes=f"{out}/{len(per)} outside ±20%; envelope ±{tol:.2%}")
    fixtures,floor=data[PPL]
    m=fixtures["rect4"][0]
    pr,_,_,_=w5.paint_single(floor,m)
    pr_bad,_,_,_=w5.paint_single(floor,replace(m,preview_gap_L=.47))
    m2 = measure_runs(read,"rect4-gap-injected",PPL,m.footprint,changed(pr_bad,floor),rows=False)
    mf2 = sum(not r[0] and r[4] for r in m2)
    assert mf2
    read.add(2,"must-fail: forced .47 L gap",mf2,"out-of-band gap runs",bin_="caught")
    x,y=fixtures["rect4"][1][0]
    bad_c=pr.copy(); bad_c[y,x]=floor[y,x]
    assert changed(pr,floor)[y,x] and not changed(bad_c,floor)[y,x]
    read.add(3,"must-fail: omitted corner", "3/4", "corners on",bin_="caught",loc=f"{x},{y}")
    _,_,core=region(m.footprint)
    y,x=np.argwhere(core)[len(np.argwhere(core))//2]
    bad4=pr.copy(); bad4[y,x]=u8_interpolate_floor(floor[y,x],rgb("#E63962"),.3)
    mf4=num(changed(bad4,floor)&core); assert mf4==1
    read.add(4,"must-fail: one planted wash px",mf4,"core px",bin_="caught",loc=f"{x},{y}")
    ma=replace(m,mark_state="live", footprint=m.footprint.T.copy())
    a,_=w5.paint_overlap(floor,[ma])
    good,_=w5.paint_overlap(floor,[ma,m])
    _,_,cc=region(ma.footprint)
    tested=changed(pr,floor)&cc
    tint=good.copy(); tint[tested]=u8_interpolate_floor(a[tested],pr[tested],.5)
    mf5 = num(changed(tint,pr)&tested); assert mf5 and mf5==num(tested)
    read.add(5,"must-fail: half-strength dash over live wash",mf5,"wrong RGB px",bin_="caught")
    read.finish(2,not failures2,f"{len(all_runs)} runs; off the ±20% band on {len(failures2)} scale/fixture combinations; precise runs/extrema in TSV.")
    read.finish(3,not failures3,f"Authored hard vertices and wall cuts; missing: {failures3 or 'none'}. Circle/ring have no authored corners.")
    read.finish(4,not failures4,f"Tick-free case edge RGB and clean core tested; nonzero topology/tick failures: {failures4 or 'none'}.")
    read.finish(5,not failures5,f"All 3 danger palettes measured at both scales against independently isolated live wash; mismatches: {failures5 or 'none'}.")
    return data


def line_6(read, data):
    fixtures,floor=data[PPL]
    m=fixtures["rect4"][0]
    stationary,_ = w5.paint_overlap(floor,[m])
    live,_,_,_=w5.paint_single(floor,replace(m,mark_state="live"))
    dark,pale,core=region(m.footprint)
    edge = dark | pale
    fields = inspect.signature(w5.MarkLayers).parameters
    parts = (w5.paint_single,w5.paint_preview,w5.paint_overlap,w5.build_honest_layers,w5.paint_mark_on_floor,w5.honest_lay)
    elapsed = ("elapsed_s","preview_elapsed_s","time_since_strike_s","seconds_after_strike","preview_close_progress")
    exposes_close = bool(set(elapsed) & set(fields)) or any(set(elapsed)&set(inspect.signature(f).parameters) for f in parts)
    use = 0
    for t in (0.,.05,.10,.15):
        # Vary both supplied time-bearing inputs. This isn't a claim that either controls close.
        n = replace(m,progress=t/.15,time_to_land=-t)
        p,_,_,_=w5.paint_single(floor,n)
        q,_=w5.paint_overlap(floor,[n])
        mism = num(edge & changed(p,live))
        use += mism if t == .15 else 0
        read.add(6,f"t={t:.2f} s proxy",f"single vs t0={num(changed(p,stationary))}; overlap vs t0={num(changed(q,stationary))}; missing or wrong live edge={mism}; outside live edge={num(changed(p,floor) & ~edge)}","px",
                 scale=f"{PPL:.5f}",notes=f"inputs progress={n.progress:.6f}, time_to_land={n.time_to_land:.2f}; not a real elapsed-time API")
    flash = live.copy()
    xy = np.argwhere(pale)[0]
    flash[tuple(xy)]=255
    xy2 = np.argwhere(~m.footprint)[0]
    flash[tuple(xy2)]=rgb("#FF9EB5")
    bad_peak = num(edge & changed(flash,live))
    bad_width = num(changed(flash,live) & ~m.footprint)
    assert bad_peak == bad_width == 1
    read.add(6,"must-fail: one brighter rim px and one widened px",f"{bad_peak} brighter / {bad_width} outside live footprint","px",bin_="caught")
    read.add(6,"elapsed close input",exposes_close,notes="Checked public functions and MarkLayers; named 0.15 s constant has no rendering consumer.")
    read.finish(6,False,f"No elapsed close implementation: all preview proxies equal t=0; at t=.15 {use} live-edge px remain missing. True timed frames and flash bound UNKNOWN.")


def polar(n, c):
    yy,xx=np.indices((n,n))
    return xx-c, yy-c, np.hypot(xx-c,yy-c)


def nearest(mask,c):
    y,x=np.nonzero(mask)
    dx,dy=x-c,y-c
    r=np.hypot(dx,dy)
    mn=float(r.min())
    tie=np.isclose(r,mn,atol=1e-8,rtol=0.0)
    squares=np.hypot(np.maximum(abs(dx)-.5,0),np.maximum(abs(dy)-.5,0))
    return mn, float(squares.min()), [(int(a),int(b)) for a,b in zip(x[tie],y[tie])]


def sheet_paths():
    return next((PACK/"sheet").glob("*.png"))


def sheet_pair(read):
    maker = load_sheet_builder()
    sheet = np.asarray(Image.open(sheet_paths()).convert("RGB"))
    r6, s4 = maker.build_r6(PPL),maker.build_s4(PPL)
    viewport=(1179,1179)
    cut = int(r6["cx"])-589
    r6_sent=sheet[150:1329,28:1207]
    s4_sent=sheet[1391:2570,28:1207]
    assert r6_sent.shape[:2]==s4_sent.shape[:2]==viewport
    r6_delta=num(changed(r6_sent,r6["full"][cut:cut+1179,cut:cut+1179]))
    s4_delta=num(changed(s4_sent,s4["full"]))
    r6_phone_delta, s4_phone_delta = (num(changed(
        sheet[y:y+393,1318:1711],
        np.asarray(Image.fromarray(full).resize((393,393),Image.Resampling.LANCZOS))
    )) for (y,full) in ((150,r6_sent),(1391,s4_sent)))
    read.add(7,"issued R6 panel binding",f"{r6_delta} native / {r6_phone_delta} phone delta","px",loc="sheet native origin 28,150; phone 1318,150",
             notes="Unchanged maker reconstruction compared to issued sheet; not maker proof scores.")
    read.add(8,"issued S4 panel binding",f"{s4_delta} native / {s4_phone_delta} phone delta","px",loc="sheet native origin 28,1391; phone 1318,1391")
    return r6,s4,r6_sent,s4_sent,r6_delta,s4_delta


def line_7(read,r6,sent,bind):
    c=int(r6["cx"])
    edge_mask=changed(r6["painted_no_rider"],r6["floor"])
    distances=nearest(edge_mask,c)
    cut=c-589
    rgb_mask=changed(sent,r6["floor"][cut:cut+1179,cut:cut+1179])
    native=nearest(rgb_mask,589)
    _,_,r=polar(r6["size"],c)
    incidents=[]
    for kind,marks in (("live",r6["live_fps"]),("preview",r6["prev_fps"])):
        for i, fp in enumerate(marks):
            m=make_preview("FX6-3",fp,PPL)
            if kind=="live": m=replace(m,mark_state="live",progress=0.)
            out,_,_,_=w5.paint_single(r6["floor"],m)
            vs=changed(out,r6["floor"])
            a,b,xy=nearest(vs,c)
            incidents.append((kind,i+1,a,xy))
            read.add(7,f"R6 {kind} {i+1} bound",f"{a:.6f} px / {a/PPL:.6f} L (square edges {b:.6f} px / {b/PPL:.6f} L)","radius",
                     loc=str(xy), scale=f"{PPL:.5f}",notes="native full-canvas coordinates; individually isolated mark, excluding remote ticks")
    r_asked=1.5
    in_asked=num(edge_mask & (r<r_asked*PPL))
    read.add(7,"R6 issued refuge",f"{native[0]:.6f} px / {native[0]/PPL:.6f} L; square-edge {native[1]:.6f} px / {native[1]/PPL:.6f} L; {in_asked} paint px inside 1.5 L","radius",
             loc=str(native[2]),scale=f"{PPL:.5f}",notes=f"native viewport 0-based, centre (589,589); equal to no-rider isolating read ({distances[0]:.6f} px)")
    assert np.isclose(distances[0],native[0]) and np.isclose(distances[1],native[1])
    bad=edge_mask.copy()
    y,x=c,c+round(.80*PPL)
    assert not bad[y,x]
    bad[y,x]=True
    dist=nearest(bad,c)[0]
    assert dist==round(.80*PPL)
    read.add(7,"must-fail: one planted intruder",f"{dist:.1f} px / {dist/PPL:.6f} L","radius",bin_="caught",loc=f"{x},{y}")
    binds=[f"{k} {i}" for k,i,d,xy in incidents if abs(d-native[0])<1e-7]
    read.finish(7,bind==0 and native[0]>=r_asked*PPL,
                f"Planner STATED 1.50 L clear; maker STATED 1.03 L after grow; MEASURED {native[0]:.6f} px = {native[0]/PPL:.6f} L to nearest painted centres ({', '.join(binds)}). No choice between specifications.")


def fit_axis(fp,c):
    yy,xx=np.nonzero(fp)
    pts=np.column_stack([xx-c,yy-c])
    evals,evecs=np.linalg.eigh(np.cov(pts,rowvar=False))
    along=evecs[:,-1]
    nvec=np.array([-along[1],along[0]])
    across=pts@nvec
    return along, nvec, float(across.max()-across.min()), float(across.mean())


def acute(a,b):
    return math.degrees(math.acos(np.clip(abs(float(a@b)),0,1)))


def line_8(read,s4,sent,bind):
    n=sent.shape[0]
    c=n/2
    x,y,r=polar(n,c)
    wall=r>6*PPL
    cards=[]; guessed=[]
    for ang in (-20,70):
        t=math.radians(ang)
        card=(abs(np.cos(t)*y-np.sin(t)*x)<=.9*PPL)&~wall
        cards.append(card)
        guessed.append((ndi.distance_transform_edt(~card)<=.47*PPL+.5)&~wall)
    measure=changed(sent,s4["floor"])
    a,b=s4["fp1"],s4["fp2"]
    _,_,acore=region(a)
    _,_,bcore=region(b)
    axes=[]
    looks=[]
    for i,(card, expected, actual, other) in enumerate(zip(cards,guessed,(a,b),(b,a))):
        _,_,base_w,_=fit_axis(card,c)
        axis,nvec,real_w,mid=fit_axis(actual,c)
        axes.append((axis,nvec,mid))
        delta=num(actual^expected)
        no_artifact=(r>.50*PPL)&~other
        core = (acore if i==0 else bcore)&no_artifact
        wash_px=num(core & measure & ~np.all(sent==rgb("#240812"),axis=-1)&~np.all(sent==rgb("#FF9EB5"),axis=-1))
        looks.append((num(core),num(core & measure),wash_px,delta,base_w,real_w))
        read.add(8,f"S4 lane {i+1} footprint",f"card {base_w:.5f} px / {base_w/PPL:.6f} L; grown {real_w:.5f} px / {real_w/PPL:.6f} L; independent grown XOR={delta}",
                 "px width",scale=f"{PPL:.5f}",notes="Widths are projected pixel-centre spans; wall retained in both independent and supplied geometry.")
        read.add(8,f"S4 lane {i+1} exclusive core",f"{num(core & measure)}/{num(core)} changed; {wash_px} changed not exact danger edge/tick RGB","px",scale=f"{PPL:.5f}",
                 notes="Other footprint and rider excluded. Live wash expected in lane 1; only danger tick RGB may change lane 2 interior.")
    cross = acute(axes[0][0],axes[1][0])
    center=np.linalg.solve(np.stack([z[1] for z in axes]),np.array([z[2] for z in axes]))+c
    read.add(8,"S4 crossing",f"{cross:.6f} deg; centre ({center[0]:.6f},{center[1]:.6f}); card overlap {num(cards[0]&cards[1])}; grown overlap {num(a&b)}",
             "degrees / px",loc="native viewport",scale=f"{PPL:.5f}")
    t=math.radians(63)
    wrong=(abs(np.cos(t)*y-np.sin(t)*x)<=.6*PPL)&~wall
    axis,_,w,_=fit_axis(wrong,c)
    wrong_angle=acute(axes[0][0],axis)
    assert abs(90-wrong_angle)>5 and abs(w/PPL-1.8)>.5
    read.add(8,"must-fail: second lane rotated −7° and narrowed to 1.2 L",f"fitted {wrong_angle:.6f}° / {w/PPL:.6f} L","degrees / width",bin_="caught")
    ok=(bind==0 and abs(cross-90)<.05 and np.max(np.abs(center-c))<.5 and
        looks[0][2]>0 and looks[1][2]==0 and all(z[3]==0 and abs(z[4]-1.8*PPL)<1.5 and abs(z[5]-2.74*PPL)<1.5 for z in looks))
    read.finish(8,ok,"Registered issued panel; first lane live, second preview (undashed centre core unwashed), widths match 1.80/2.74 L within raster; crossing at rider.")


def line_9(read,data):
    fixtures,floor=data[PPL]
    m=fixtures["rect4"][0]
    washed_request_raised=False
    try:
        p,_,_,_=w5.paint_single(floor,m,opaque_core=True)
        a,_=w5.paint_overlap(floor,[m],wash=1.)
        _,_,core=region(m.footprint)
        s=f"accepted; opaque_core changed {num(changed(p,floor)&core)}, wash=1 changed {num(changed(a,floor)&core)} core px"
    except ValueError as exc:
        washed_request_raised=True
        s=str(exc)
    read.add(9,"must-fail: request explicit opaque preview wash",s,bin_=("caught" if washed_request_raised else "not refused"),
             notes="Ignoring the flag is not an explicit refusal; no wash is emitted in this control.")
    shallow,vertices,_=fixtures["shallow-bevel5"]
    vx,vy=vertices[1]
    refused=False
    reads=[]
    for fn in (w5.paint_single,w5.paint_overlap):
        try:
            argv=shallow if fn is w5.paint_single else [shallow]
            got=fn(floor,argv)[0]
            mask=changed(got,floor)
            window=mask[vy-2:vy+3,vx-2:vx+3]
            edge_hits=(sum(int(mask[y,x]) for x,y in vertices))
            reads.append((fn.__name__,edge_hits,num(window)))
        except ValueError:
            refused=True
    read.add(9,"must-fail: real shallow bevel corner missing",str(reads),"vertices on / 5; changed in vertex 5×5",
             bin_=("caught" if refused else "not refused"),loc=f"{vx},{vy}",notes="10° turn in explicitly authored live outline; both public paths.")
    neutral=[]
    for f in (w5.paint_single,w5.paint_overlap):
        neg=replace(m,palette="neutral")
        try:
            f(floor,neg if f is w5.paint_single else [neg])
            neutral.append((f.__name__,False))
        except ValueError as exc:
            neutral.append((f.__name__,"danger_mark_palette" in str(exc)))
    n_ok=all(x[1] for x in neutral)
    read.add(9,"must-fail: neutral preview",str(neutral),bin_=("caught" if n_ok else "not refused"))
    read.finish(9,washed_request_raised and refused and n_ok,"Neutral refused on both paths; requested wash suppressed but not refused; missing authored shallow corner rendered without refusal.")


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--subset",choices=["early","late","all"],default="all")
    arg=ap.parse_args()
    r=Reads()
    print("MEASURED start",clock(),flush=True)
    data=lines_2_to_5(r)
    if arg.subset!="early":
        line_6(r,data)
        r6,s4,rs,ss,rb,sb=sheet_pair(r)
        line_7(r,r6,rs,rb)
        line_8(r,s4,ss,sb)
        line_9(r,data)
    if arg.subset!="late":
        line_1(r)
    r.rows.sort(key=lambda t:int(t[0]))
    for row in r.rows:
        if row[1]=="LINE BIN" or "GLOBAL" in row[1] or " ALL" in row[1]:
            print(*[row[i] for i in (0,1,3,4,5,6)],sep=" | ",flush=True)
    if arg.subset=="all":
        r.save()
    print("MEASURED end",clock(),flush=True)


if __name__ == "__main__":
    main()
