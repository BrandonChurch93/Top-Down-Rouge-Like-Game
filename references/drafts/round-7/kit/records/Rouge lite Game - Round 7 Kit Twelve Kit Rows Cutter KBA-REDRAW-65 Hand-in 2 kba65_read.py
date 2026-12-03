#!/usr/bin/env python3
"""KBA-REDRAW-65: measured reads only. Never invokes a composer or cutter."""
import csv
import io
import json
import re
import sys
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image
from kba65_audit import HERE, M, P, raw, table, sha, rgba, json_at, ints, audit

WORK = Path("/home/user/workspace")
R58_PIN = "1051ed5ae11b0edc8717d23da058c76ff5ea1da49499a1efd001e7e58decb43e"
R60_PIN = "793dd4c8cb71cd14fe5b32046805327192ba0e5220b2659b43af10f0b58ea4ea"


def load_dep(name, pinned):
    p = HERE/(name+".py")
    if not p.exists(): p = WORK/"r7"/p.name
    content = p.read_bytes()
    assert sha(content)==pinned, (p,"unchanged dependency")
    ns = {"__name__":name,"__file__":str(p)}
    exec(compile(content,str(p),"exec"),ns)
    return ns


R58 = load_dep("kba_redraw58", R58_PIN)
R60 = load_dep("kba_redraw60_way3", R60_PIN)
MAILDIR=Path("/home/user/.perplexity/attachments/cd8d7512e3c14b1fab42f62c14d266ba")
R61_NAME="MAIL-0320AM-knight_builder_a-KBA-REDRAW-61-ROOT-ONLY-hand-in.txt"
R61_ID=(7739,"b3cf2717466d7cb2c0df0243526c5bfc234d35693bf32809187d60b0b036fc06")
WORKSRC = {
    "bar.escape.track": Path("/home/user/.perplexity/attachments/27b111d2d817472681d402092e6bae09/bar.escape.track.track.png"),
    "bar.groove.track": Path("/dev/shm/kba-matte/REDRAW-55/held_exact/bar.groove.track"),
    "bar.boss.track": R58["TRACK"],
    "bar.xp.track": Path("/dev/shm/kba-matte/redraw/P5-cure/R3.21c_t2/scan/bar.xp.track.webp"),
    "tooltip": Path("/home/user/.perplexity/attachments/b5af9b13cd7c4a1ea41dc83a2b2a7efb/tooltip.plate.webp"),
    "pill.dark": WORK/"r7/outbox/KBA-REDRAW-R1.10_t2/pill.dark.pill.png",
    **R58["SOURCES"],
    **{p:Path("/dev/shm/kba-matte/REDRAW-55/held_exact")/p for p in ("card.frame.default","card.frame.dark","section.strip.iron","card.frame.evolved","card.frame.cosmetic.1","card.frame.cosmetic.2","badge.iron","bar.health.track")},
}
DONORS = {
    "floor.iron": WORK/"r7/tmp/kit_pilot_knight_a/diagnostic_cuts/K04_t1/floor.iron.webp",
    "fill.goldleaf": WORK/"r7/cutter_r5_work/Runs/K28 t2/R5 Cut/fill.goldleaf.webp",
}


def load_owed():
    b = (MAILDIR/R61_NAME).read_bytes()
    assert (len(b),sha(b))==R61_ID
    xs=b.decode().split("03. In my filed records",1)[1].split("\n04.",1)[0].splitlines()
    out={}
    for x in xs:
        m=re.match(r"UNKNOWN, (K\d+): (.*)",x)
        if m: out[m[1]]=m[2]
        if x.startswith("UNKNOWN, separate R6 names: "): out["apart"]=x.split(": ",1)[1]
    assert len(out)==13
    return out


def write_rows(path, rows):
    assert rows
    fields=list(dict.fromkeys(k for r in rows for k in r))
    with path.open("w",newline="") as out:
        w=csv.DictWriter(out,fields,delimiter="\t",lineterminator="\n")
        w.writeheader()
        for r in rows:
            w.writerow({k:json.dumps(v,ensure_ascii=False,separators=(",",":"),allow_nan=False) if isinstance(v,(dict,list,tuple)) else v for k,v in r.items()})


def edge11(raster, j):
    """Unchanged frozen C11 pixel arithmetic; only a k3 full window can use it."""
    m=[]
    h,w=raster.shape[:2]
    for yy in np.array_split(np.arange(h//4,(3*h)//4),3):
        if not len(yy) or j-6<0 or j+6>w-2:
            m.append(None); continue
        x=raster[yy,j-6:j+8]
        opaque=x[...,3]>=250
        shared=opaque[:,:-1]&opaque[:,1:]
        n=shared.sum(axis=0)[:,None]
        if np.any(n<.8*len(yy)):
            m.append(None); continue
        c=cv.cvtColor(np.ascontiguousarray(x[...,:3]).astype(np.float32)/255,cv.COLOR_RGB2LAB)
        left=(c[:,:-1]*shared[...,None]).sum(axis=0)/n
        right=(c[:,1:]*shared[...,None]).sum(axis=0)/n
        a=np.linalg.norm(left-right,axis=-1)
        i=int(np.argmax(a))
        m.append((float(a[i]),(j-6+i,j-5+i),(int(yy[0]),int(yy[-1])+1),float(a[5])))
    return m


def c11_word(bands):
    peak=max((q[0] for q in bands if q is not None),default=None)
    if peak is not None and peak>2.0: return "window above 2.000"
    if None in bands: return "incomplete window"
    return "window at or below 2.000"


def layer_letter(raster, s):
    if s.get("of"): return s["of"].removeprefix("rail ")
    if s["what"].startswith("corner to rail, "):
        a,b=s["what"].split(", ",1)[1].split(" to ")
        return a if a in ("top","bottom","left","right") else b
    return ""


def inventory_piece(v, name):
    return [x for x in v if x["piece (id in the tool)"]==name]


def branch(tag):
    z=tag.lower()
    if "shorter than its two caps" in z: return "whole-source ends cross-fade; no cap/run pair"
    if "way 3" in z or "median colour" in z or "generated" in z: return "Way 3"
    if "way 1" in z: return "Way 1 fold"
    if "cross-fade" in z or "shorter than the run" in z: return "run end cross-fade"
    if "a frame" in z: return "frame"
    return tag


def source_pixels(j):
    p=j["part"]; s=j["source"]; f=WORKSRC.get(p)
    if f is None or not f.exists(): return None
    b=f.read_bytes()
    if sha(b)!=s["sha256"]: return None
    a=R60["rgba"](b)
    u=s.get("as_the_tool_reads_it",{})
    if tuple(a.shape[:2][::-1])!=tuple(u.get("size_px",s["size_px"])): return None
    if sha(a.tobytes())!=u.get("sha256_of_the_rgba_bytes"): return None
    return a


def identity(frame, rowfield, gain, saved_run, span):
    assert rowfield.ndim==3 and np.all(rowfield==rowfield[:,:1]), "row field not constant"
    a=R60["apply_grain"](rowfield,gain)
    info=R60["compare"](frame,a,span)
    b=R60["compare"](saved_run,a,np.ones(span.shape,bool))
    return info,b


def active(s, shape):
    x0,x1=s["x"]; y0,y1=s["y"]
    assert 0<=x0<x1<=shape[1] and 0<=y0<y1<=shape[0]
    return x0,x1,y0,y1


def proved():
    normal=np.full((24,64,4),[100,100,100,255],dtype=np.uint8)
    hard=normal.copy(); hard[:,32:,:3]=120
    missing=normal.copy(); missing[:,31,3]=249
    c=[edge11(a,32) for a in (normal,hard,missing)]
    assert list(map(c11_word,c))==["window at or below 2.000","window above 2.000","incomplete window"]
    assert c[1][0][1]==(31,32) and sum(x is not None for x in c[0])==3
    assert edge11(normal,4)==[None,None,None]
    assert c11_word([(2.0,None,None,None)]*3)=="window at or below 2.000"
    assert c11_word([(2.000001,None,None,None)]*3)=="window above 2.000"
    fixture={"plate": [{"what":"left cap to run","between_px":[3,4]},
                       {"what":"run to right cap","between_px":[10,11]}],
             "whole":[{"what":"fade (a cross-fade, no flip)","span":[3,11],"between_px":None}],
             "fold":[{"what":"mirror join","at":7.5,"between_px":None}]}
    assert branch("shorter than its two caps").endswith("no cap/run pair")
    assert [len([s for s in a if s["between_px"]]) for a in fixture.values()]==[2,0,0]
    d=np.full((3,7,4),[30,60,90,255],dtype=np.uint8)
    g=np.broadcast_to(np.array([1.,.75,1.,1.5,1.25,1.,1.]),(3,7)).copy()
    expected=R60["apply_grain"](d,g)
    support=np.zeros((3,7),bool); support[:,1:6]=True
    placed=expected.copy(); placed[0,2,0]+=1; placed[1,3,2]+=2; placed[2,0,1]+=5
    exact,_=identity(expected,d,g,expected,support)
    plant,_=identity(placed,d,g,expected,support)
    assert (exact["equal"],plant["off_one"],plant["off_two_plus"],plant["first_peak"]["laid_xy"])==(15,1,1,[3,1])
    return {
        "C11": {"must_pass":[q[0] for q in c[0]], "must_fail":[q[0] for q in c[1]], "blocked":c[2]},
        "branch_map":fixture,
        "Mail 30 grain identity matched control": {"must_pass":exact,"must_fail":plant},
        "seam comparison":R58["shared_seam_controls"](),
        "Way 3 exact source/gain":R60["controls"](),
        "panel nine-cell coverage":R58["panel_control"](),
        "trigger fade":R58["trigger_control"](),
        "slot edge/halo":R58["slot_control"](),
        "floor underlap":R58["floor_control"](),
    }


def lay_event(j, prefix, name, scope):
    s=j.get("lay",{}) or {}
    c = j["cases"][0] if j["cases"] else {}
    return {
        "scope":scope, "part":j["part"], "file":prefix+s["file"] if s else prefix+name,
        "sha256":s["sha256"] if s else sha(raw(prefix+name)),
        "layout":j.get("run",{}).get("layout",{}).get("repo_path","UNKNOWN"),
        "layout_sha256":j.get("run",{}).get("layout",{}).get("sha256","UNKNOWN"),
        "element":c.get("element","UNKNOWN"),"element_id":c.get("element_id","UNKNOWN"),
        "text":c.get("text_size","UNKNOWN"),"box_pt":c.get("box_pt","UNKNOWN"),
        "origin_px":c.get("origin_px",{}),"raster_px":s.get("size_px","no lay"),
        "px_per_pt":j["asked"]["device_px_per_pt"],"source_sha256":j["source"]["sha256"],
    }


def way_data(j, prefix, a):
    seg,=[s for s in j["map"]["segments"] if s.get("generated") and s["what"]=="run"]
    f=seg["files"]
    def im(role):
        v=f[role]
        return rgba(prefix+v["file"],v["sha256"],v["size_px"],v["sha256_of_the_rgba_bytes"])
    row=im("row_field"); run=im("run"); g=f["grain"]
    b=raw(prefix+g["file"])
    assert sha(b)==g["sha256"]
    gain=np.load(io.BytesIO(b),allow_pickle=False)
    assert gain.dtype.name==g["dtype"]=="float64" and list(gain.shape)==g["shape"]
    x,X,y,Y=active(seg,a.shape)
    scopes=seg["spans_with_no_seam"]
    support=np.zeros(run.shape[:2],bool)
    for bx,bX in scopes:
        assert x<=bx<bX<=X and not support[:,bx-x:bX-x].any()
        support[:,bx-x:bX-x]=True
    part=source_pixels(j)
    exactrows=("UNKNOWN" if part is None else int(np.count_nonzero(np.any(
        R60["row_field"](part,seg["source_box"],X-x,Y-y)!=row,axis=2))))
    recipe=seg["recipe"]; d=recipe["texture"]; fdonor=DONORS.get(d["part"])
    donor_check="UNKNOWN"
    if fdonor is not None and fdonor.exists() and sha(fdonor.read_bytes())==d["source"]["sha256"]:
        try:
            grey,tile=R60["get_texture"](fdonor,d)
            new=R60["rebuild_grain"](grey,X-x,Y-y,j["asked"]["device_px_per_pt"],recipe)
            donor_check={"tile_rgba_sha256":tile,"different_float64":int(np.count_nonzero(gain.view("u8")!=new.view("u8"))),
                         "max_abs_difference":float(np.abs(gain-new).max())}
        except ValueError as err:
            donor_check="UNKNOWN: "+str(err)
    obs,run_check=identity(a[y:Y,x:X],row,gain,run,support)
    obs.update(run_export_diff_px=int(np.any(a[y:Y,x:X]!=run,axis=2).sum()),
               row_field_vs_exact_source_diff_px=exactrows,saved_run_vs_field_times_grain=run_check,
               recomputed_grain=donor_check,source_box=seg["source_box"],spans=scopes,run_box=(x,y,X,Y),
               row_field_sha256=f["row_field"]["sha256"],grain_sha256=g["sha256"],run_sha256=f["run"]["sha256"],
               recipe_medians=recipe.get("medians_taken_over","UNKNOWN"),
               recipe_row_scale=recipe.get("row_field_scale","UNKNOWN"),
               recipe_donor_sha256=d["source"]["sha256"],recipe_donor_tile=d["tile_the_tool_reads"],
               recipe_sampler=recipe["field_light"],recipe_gain=recipe["strength"],recipe_origin=recipe["crop"],
               recipe_alpha=recipe.get("alpha_terms","UNKNOWN"),recipe_order=recipe.get("arithmetic_in_order","UNKNOWN"))
    base=np.zeros_like(a);base[y:Y,x:X]=run
    return obs,base


def pairs_and_rails(j, a, baseline=None):
    maps=j["map"]; ss=maps.get("seams",[]); segments=maps["segments"]
    rails={s["what"]:s for s in segments if s["what"].startswith("rail ")}
    run=next((s for s in segments if s["what"]=="run"),None)
    stats={}
    for label,seg in rails.items():
        x,X,y,Y=active(seg,a.shape)
        q=a[y:Y,x:X] if seg["runs_along"]=="x" else a[y:Y,x:X].swapaxes(0,1)
        total=int(q.shape[0]); n=min(4,total)
        dep=q[:n] if label in ("rail top","rail left") else q[-n:][::-1]
        stats[label]={"xyxy":(x,y,X,Y),"length_px":q.shape[1],"depth_px":total,"source_box":seg["source_box"],
                     "tiles":seg.get("tiles"),"source_run_px":seg.get("run_px"),"folds":len(seg.get("folds",[])),
                     "outer_four_solid_px":[int((z[:,3]==255).sum()) for z in dep],
                     "outer_four_alpha_nonzero_px":[int((z[:,3]>0).sum()) for z in dep],
                     "outer_four_alpha_transition_counts":[int(np.count_nonzero(np.diff(z[:,3]))) for z in dep]}
    results=[]
    for s in ss:
        what=s["what"]; pair=s.get("between_px"); axis=s.get("axis","x")
        kind=("fold" if "mirror" in what else "hard" if ("cap to run" in what or "run to right cap" in what or what.startswith("corner to rail"))
              else "fade" if "fade" in what else "other")
        v={"what":what,"axis":axis,"kind":kind,"at":s.get("at"),"pair":pair,"span":s.get("span"),"rail":layer_letter(a,s)}
        if kind=="fold" and not pair:
            v["reading"]="mapped fold; no exact two-pixel step stated; independent look owed"
        elif kind in ("hard","fold") and pair:
            q=a if axis=="x" else a.swapaxes(0,1)
            lo,hi=s.get("across",(0,q.shape[0]))
            assert 0<=lo<hi<=q.shape[0] and 0<=pair[0]<pair[1]<q.shape[1]
            use=next((z for z in segments if z["what"]=="rail "+v["rail"]),run if j["kind"]=="plate" else None)
            refs=[]
            if use:
                # Unknown reach of a fractional fold is not silently assigned zero.
                named=use.get("spans_with_no_seam")
                if named is not None: refs=named
                elif not use.get("folds") and not use.get("repeated") and use["what"].startswith("rail "):
                    refs=[use[axis]]
            overlaps=[]
            for other in ss:
                if other is s or other.get("axis")!=axis: continue
                o_rail=layer_letter(a,other)
                if v["rail"] and o_rail and o_rail!=v["rail"]: continue
                o0,o1=other.get("across",(0,q.shape[0]))
                d=hi-lo
                if max(o0,lo+d//4)>=min(o1,lo+3*d//4): continue
                if other.get("at") is not None and pair[1]-6<other["at"]<pair[1]+7: overlaps.append(other["what"])
                if other.get("span") and other["span"][0]<pair[1]+8 and other["span"][1]>pair[1]-6: overlaps.append(other["what"])
            w=None
            if j["asked"]["device_px_per_pt"]==3 and kind=="hard" and not overlaps:
                c=edge11(q[lo:hi],pair[1])
                w={"screen":c11_word(c),"bands":c,"add_to_band_depths":lo}
            actual=R58["calc_seam"](a,axis,pair,(lo,hi),refs,kind,expected_solid=s.get("spans_where_both_px_are_solid"),control=baseline)
            v.update({k:actual[k] for k in ("pair_support","scored_depths","reference_pairs_total","a_median_p95_max_dE","c","d","screen")})
            v.update(refs=refs, depth=(lo,hi), C11=w,overlapping_C11_window=overlaps)
        elif kind=="fade":
            v["reading"]="interval, no hard pair"
        results.append(v)
    return results,stats


def scan_numbered(owed):
    ls=table(P+"k_lays.tsv")
    ms=table(P+"k_measure.tsv")
    ts=table(P+"k_ties.tsv")
    ss=table(P+"k_lay_seams.tsv")
    h=table(P+"k_holders.tsv")
    event=[]; images={}; info={}
    for label, part in (
        ("K02","tooltip"),("K03","section.strip.iron"),("K06","card.frame.default"),
        ("K07","card.frame.dark"),("K17","plate.row"),("K17","bar.escape.track"),
        ("K17","bar.boss.dread"),("K20","card.frame.evolved"),("K21","card.frame.cosmetic.1"),
        ("K21","card.frame.cosmetic.2"),("K29","bar.groove.track"),("K29","plaque.land"),
        ("K29","bar.health.track"),("K30","badge.iron"),("K30","pill.dark"),
    ):
        ml=[x for x in ms if x["id in the tool"]==part]
        lr=inventory_piece(ls,part)
        t=[x for x in ts if x["lay key (its lay stands in k_lays.tsv)"].startswith(part+"/")]
        a=[x for x in ss if x["lay key"].startswith(part+"/")]
        holds=[x for x in h if x["row key"].split("/")[2]==part]
        lm={x["lay key"]:x for x in lr}
        prim={x["case: lay key (its seams stand in k_seams.tsv)"] for x in ml if x["case: lay key (its seams stand in k_seams.tsv)"]}
        assert prim==set(x["lay key"] for x in lr if int(x["cases of k_measure.tsv with this lay"]))
        kept=set()
        for r in lr:
            key=r["lay key"]; w=r["the lay: kept here as"]
            state="kept" if w.startswith("lays/") else "no lay in the third record"
            maps=[x for x in a if x["lay key"]==key]
            b=branch(r["way (lay.py)"])
            pick=next((x for x in ml if x["case: lay key (its seams stand in k_seams.tsv)"]==key
                       and x["case: layout file"]==r["bound to the layout (lay.py --layout)"]
                       and x["case: element"]==r["bound to the element (lay.py --element)"]),None)
            box=[pick["case: origin x pt"],pick["case: origin y pt"],pick["case: drawn W pt"],pick["case: drawn H pt"]] if pick else ["UNKNOWN","UNKNOWN",r["laid W pt"],r["laid H pt"]]
            item={"scope":"case inventory","K":label,"part":part,"owed exact":owed[label],
                  "lay_key":key,"file":P+w if state=="kept" else "",
                  "sha256":r["the lay: SHA-256 of the file"],"layout":r["bound to the layout (lay.py --layout)"],
                  "layout_sha256":r["the layout read: SHA-256 (lay.py)"],"element":r["bound to the element (lay.py --element)"],
                  "box_pt":box,"px_per_pt":r["device scale, px per pt"],
                  "raster_px":r["the lay: W by H px"],"source_sha256":r["kit picture SHA-256"],
                  "result":state,"reading":b,"evidence":{"pt_size":[r["laid W pt"],r["laid H pt"]],
                  "measure_rows":r["cases of k_measure.tsv with this lay"],"tie_rows":r["draws that tie at a bound with this lay (lines of k_ties.tsv)"],
                  "seam_kinds":dict(Counter(z["what"] for z in maps)),
                  "all_mirror_positions":[[z["of"],z["axis"],z["at"],z["between px"]] for z in maps if "mirror" in z["what"]]}}
            if not w.startswith("lays/"):
                event.append(item); continue
            kept.add(key)
            p=P+"lays/"+r["files, stem"].removesuffix(".lay.json").removeprefix("lays/")+".lay.json"
            j=json_at(p)
            ev=lay_event(j,P+"lays/",p.split("/")[-1],"case")
            item.update({k:v for k,v in ev.items() if k not in ("scope","part")})
            im=rgba(P+w,r["the lay: SHA-256 of the file"],ints(r["the lay: W by H px"]),r["the lay: SHA-256 of its RGBA bytes"])
            wg=None; e=None
            if b=="Way 3":
                e,wg=way_data(j,P+"lays/",im)
            measurements,rail=pairs_and_rails(j,im,wg)
            images[key]=(item.copy(),j,measurements,rail,e)
            event.append(item)
            for v in measurements:
                if v["kind"]=="other": continue
                one={k:item[k] for k in ("K","part","lay_key","file","sha256","layout","layout_sha256","element","box_pt","px_per_pt","raster_px","source_sha256")}
                event.append(dict(one,scope="seam detail",check="C11 and seam comparisons" if v["kind"]=="hard" else v["kind"],evidence=v,
                                  result="numerical screen only; not judged" if v["kind"]!="fade" else "placement only"))
            if e:
                one={k:item[k] for k in ("K","part","lay_key","file","sha256","layout","layout_sha256","element","box_pt","px_per_pt","raster_px","source_sha256")}
                proven=(e["off_two_plus"]==0 and e["row_field_vs_exact_source_diff_px"]==0)
                event.append(dict(one,scope="Way 3 detail",check="Mail 30/26(g) held run and grain",
                                  result="read and passes" if proven else "not judged",evidence=e))
            if rail:
                one={k:item[k] for k in ("K","part","lay_key","file","sha256","layout","layout_sha256","element","box_pt","px_per_pt","raster_px","source_sha256")}
                event.append(dict(one,scope="rail detail",check="laid straight span and repeats, not a KG11 eye ruling",
                                  result="not judged",evidence=rail))
        info[part]={"bounds":len(ml),"named_grid":len(prim),"keys":len(lr),"kept":len(kept),"ties":len(t),"holders":len(holds),
                    "branches":dict(Counter(branch(x["way (lay.py)"]) for x in lr)),
                    "unkept_named":sorted(prim-kept),"unkept_tied":sorted(set(lm)-kept-prim),
                    "source_sha256":ml[0]["kit picture sha256"]}
    return event,images,info,ms,ls,ts
