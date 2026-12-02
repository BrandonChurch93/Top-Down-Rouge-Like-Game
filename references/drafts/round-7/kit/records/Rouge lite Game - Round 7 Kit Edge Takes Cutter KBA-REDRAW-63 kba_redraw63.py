#!/usr/bin/env python3
"""Root-only KBA-REDRAW-63: read a bound packet, apply the unchanged R62
edge test, and write one lossless row-clear take per faulted picture.

The only image write is the explicitly ordered zeroing of a union of
faulted outside lines. No actual cut or resize, no paths under game.
"""
import argparse
import csv
import hashlib
import importlib.util
import io
import json
from pathlib import Path, PurePosixPath
import sys
import tarfile
import zipfile

import numpy as np
from PIL import Image


ROOT = Path("/home/user/workspace")
SCRATCH = Path("/dev/shm/kba-matte")
ATTACH = Path("/home/user/.perplexity/attachments/ceee762ad81e4f269cc7ba0e4a55c69f")
INPUTS = {
    "KBA-REDRAW-63_kit_listed_MANIFEST.tsv": (3108, "e30be375177365037e8b351fcc3f09513949926b7aa371d7178bca9a469c2ad8"),
    "KBA-REDRAW-63_kit_listed_part1_of_2.zip": (3094658, "a2097bbdfdc94d77e120481667f924d8db8b56f8ae964625d9ef48ad9d0029b4"),
    "KBA-REDRAW-63_kit_listed_part2_of_2.zip": (2245510, "6b2a9ec470e24c9063cbebab058bcfd0c637a42ae21d64bf6682ae50a5fa2d3a"),
}
COUNTER_SHA = "76e3656cee5ab8e75eafb3f6891ee213151eabec1aabeeba657ab44d82ccb28f"
EDGE_ORDER = ("top", "bottom", "left", "right")
LIMIT = 3_400_000
HISTORY_R5 = {
    "badge.iron.webp": ("cutter_r5_work/Runs/K30A t2 guide/R5 Cut", "badge.iron.webp", "K30A t2 guide"),
    "bar.groove.track.track.webp": ("K29_take2_review/R5 Cut NOT ART", "bar.groove.track.webp", "K29 t2"),
    "bar.health.track.track.webp": ("K29_take1_review/R5 Cut NOT ART", "bar.health.track.webp", "K29 t1"),
    "button.small.gold.normal.webp": ("K14G_take1_review/R5 Cut NOT ART", "button.small.gold.webp", "K14G t1"),
    "button.small.iron.normal.webp": ("K14_take2_review/R5 Cut NOT ART", "button.small.iron.webp", "K14 t2"),
    "cap.bumper.cap.webp": ("cutter_r5_work/Runs/K26 t1/R5 Cut", "cap.bumper.webp", "K26 t1"),
    "card.frame.cosmetic.frame_2.webp": ("K21_take2_review/R5 Cut NOT ART", "card.frame.cosmetic.frame_2.webp", "K21 t2"),
    # The receipt binds by encoded pixels, not the differing runtime ordinal.
    "card.frame.cosmetic.frame_4.webp": ("K22_take2_review/R5 Cut NOT ART", "card.frame.cosmetic.frame_3.webp", "K22 t2"),
    "field.text.field.webp": ("K14_take2_review/R5 Cut NOT ART", "field.text.webp", "K14 t2"),
    "key.wide.cap.webp": ("K17B_take1_review/R5 Cut NOT ART", "key.wide.webp", "K17B t1"),
}
HISTORY_TARS = {
    "redraw/button.disabled.plate.png": ("KBA-REDRAW-23/R3.3_t3 cut only.tar", "button.disabled.png", "R3.3_t3"),
    "redraw/card.frame.cosmetic.frame_5_t2.png": ("KBA-REDRAW-25/frame_5 RA1.5L_t2 lay B cut only.tar", "card.frame.cosmetic.frame_5.RA1.5L_t2.png", "RA1.5L_t2, Lay B"),
    "redraw/panel.parchment.ornament.corner.png": ("KBA-REDRAW-44/cut-only/R3.33_t1 cut 2 only.tar", "panel.parchment.ornament.corner.png", "R3.33_t1, cut 2"),
    "redraw/plinth.turning_t2.webp": ("KBA-REDRAW-27/plinth R3.32_t2 painted size cut only.tar", "plinth.R3.32_t2.webp", "R3.32_t2"),
}
HISTORY_RELATED = {
    "bar.xp.track.track.webp": ("K08_take2_review/R5 Cut NOT ART/bar.xp.track.webp", "K08 t2"),
    "chip.selected.webp": ("K09_take2_review/Separate R5 Replay NOT ART/chip.selected.webp", "K09 t2"),
    "ribbon.caption.ribbon.webp": ("K18B_take1_review/R5 Cut NOT ART/ribbon.caption.webp", "K18B t1"),
    "stepper.plate.plate.webp": ("K18A_take1_review/R5 Cut NOT ART/stepper.plate.webp", "K18A t1"),
}

# Mail 63's 21 independent readings. No expected test verdict here.
# Tuple: picture, side, depth, ink, runs, median RGBA, next inward ink.
LISTED = (
    ("badge.iron.webp","top",0,231,79,(32,31,27,128),1418),
    ("bar.groove.track.track.webp","top",0,37,12,(11,7,21,135),535),
    ("bar.health.track.track.webp","top",0,38,20,(113,120,122,123),1168),
    ("bar.xp.track.track.webp","top",0,204,54,(109,116,109,122),672),
    ("button.small.gold.normal.webp","bottom",0,130,27,(6,1,7,132),1400),
    ("button.small.iron.normal.webp","top",0,36,20,(96,96,89,103),1400),
    ("cap.bumper.cap.webp","top",0,81,14,(26,2,0,135),229),
    ("cap.bumper.cap.webp","right",0,39,8,(10,3,7,132),89),
    ("card.frame.cosmetic.frame_2.webp","left",0,61,8,(25,0,14,130),173),
    ("card.frame.cosmetic.frame_4.webp","top",0,47,8,(0,0,0,132),104),
    ("chip.selected.webp","top",0,451,79,(124,125,131,128),1079),
    ("field.text.field.webp","top",0,129,31,(24,21,22,134),896),
    ("key.wide.cap.webp","top",0,190,35,(11,5,6,132),871),
    ("redraw/banner.red.banner.png","top",3,78,10,(25,0,0,19),503),
    ("redraw/bar.boss.track.track.png","bottom",0,494,71,(49,35,7,130),1978),
    ("redraw/button.disabled.plate.png","top",0,161,61,(119,81,117,255),1997),
    ("redraw/card.frame.cosmetic.frame_5_t2.png","top",2,203,57,(213,121,37,251),1244),
    ("redraw/panel.parchment.ornament.corner.png","left",3,26,8,(163,61,2,4),53),
    ("redraw/plinth.turning_t2.webp","top",0,42,13,(165,120,85,232),329),
    ("ribbon.caption.ribbon.webp","top",0,89,30,(88,88,82,131),1243),
    ("stepper.plate.plate.webp","top",0,251,59,(90,90,90,109),1995),
)

COLUMNS = ("basis","stage","picture","side","depth","scope","span","result",
           "ink_px","runs","next_ink_px","next_runs","a_ge128","a_32_127","a_lt32",
           "next_a_ge128","next_a_32_127","next_a_lt32","note","details")


def must(test, why):
    if not test:
        raise ValueError(why)


def identify(b):
    return len(b),hashlib.sha256(b).hexdigest()


def read_rgba(encoded, strict=True):
    with Image.open(io.BytesIO(encoded)) as im:
        if strict:
            must(im.mode == "RGBA" and not getattr(im,"is_animated",False), "expected single RGBA")
        return np.array(im.convert("RGBA")), im.format


def bound_counter(p):
    must(identify(p.read_bytes())[1] == COUNTER_SHA, "unchanged R62 runner required")
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("edge62",p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m, m.controls()


def alpha_classes(a):
    return [int(np.count_nonzero(a>=128)), int(np.count_nonzero((a>=32)&(a<128))),
            int(np.count_nonzero((a>0)&(a<32)))]


def raw_ink(edge, z, depth, span=None):
    lo,hi = span if span is not None else (0,z.shape[1])
    a,b = z[depth,lo:hi,3], z[depth+1,lo:hi,3]
    n,r = edge.one_line(a,lo)
    m,s = edge.one_line(b,lo)
    bins,nxt = alpha_classes(a),alpha_classes(b)
    must(sum(bins)==n and sum(nxt)==m,"alpha bin partition")
    rgbamed = np.median(z[depth,lo:hi][a>0],axis=0).tolist() if n else None
    return {"span_half_open":[lo,hi],"ink_px":n,"ink_runs":len(r),"runs":r,
            "inward_ink_px":m,"inward_ink_runs":len(s),"inward_runs":s,
            "median_RGBA":rgbamed,"alpha_bins":bins,"next_alpha_bins":nxt}


def line_read(edge,z,depth,span=None):
    d=raw_ink(edge,z,depth,span)
    r=edge.read_edge(z[depth,:,3],z[depth+1,:,3],*d["span_half_open"])
    must(all(r[k]==d[k] for k in ("runs","inward_runs","ink_px","inward_ink_px")),"unchanged counter parity")
    d.update({k:r[k] for k in ("ratio","result")})
    return d


def oriented(edge,pix):
    return dict(zip(EDGE_ORDER,edge.turned(pix)))


def mask_for(shape, sides):
    m=np.zeros(shape,dtype=bool)
    for s in sides:
        if s=="top":
            m[0,:]=True
        elif s=="bottom":
            m[-1,:]=True
        elif s=="left":
            m[:,0]=True
        elif s=="right":
            m[:,-1]=True
        else:
            raise ValueError(s)
    return m


def exact_clear(q, mask, got):
    must(q.shape==got.shape,"decoded take dimension changed")
    a=q!=got
    changed=a.any(axis=2)
    return {"cleared_union_px":int(mask.sum()),"outside_proved_px":int(mask.size-mask.sum()),
            "nonzero_rgba_on_cleared_lines":int(np.count_nonzero(got[mask].any(axis=1))),
            "changed_any_RGBA_px":int(changed.sum()),
            "changed_ink_px":int(np.count_nonzero(changed&(q[...,3]>0))),
            "changed_hidden_RGB_px":int(np.count_nonzero(changed&(q[...,3]==0))),
            "outside_different_px":int(changed[~mask].sum()),"outside_different_by_channel":a[~mask].sum(axis=0).tolist(),
            "retained_RGBA_sha256":hashlib.sha256(got[~mask].tobytes()).hexdigest()}


def body_controls(edge):
    z=np.zeros((8,15,4),dtype=np.uint8)
    z[...,0]=13  # prove alpha-zero RGB stays, except on the cleared union.
    z[0,[2,3,5,6,9],3]=[1,31,32,127,128]
    z[1,2:13,3]=230
    z[2,2:13,3]=230
    r=line_read(edge,z,0,(2,13))
    must(r["result"]=="fault" and r["alpha_bins"]==[1,2,2] and r["next_alpha_bins"]==[11,0,0],
         "must fail boundary-alpha planted fringe")
    m=mask_for(z.shape[:2],("top","right"))
    must(int(m.sum())==22 and m[0,-1],"crossed line must count intersection once")
    a=z.copy(); a[m]=0
    proof=exact_clear(z,m,a)
    must(proof["outside_different_px"]==proof["nonzero_rgba_on_cleared_lines"]==0 and
         proof["changed_hidden_RGB_px"]==17,"clearing both orientations")
    planted=a.copy(); planted[2,2,1]=1; planted[7,0,2]=1
    must(exact_clear(z,m,planted)["outside_different_by_channel"]==[0,1,1,0],"off-line planted changes")
    clean=line_read(edge,a,1,(2,13))
    must(clean["result"]=="passed" and clean["ink_runs"]==1,"must-pass promoted supported edge")
    a[1,2:13,3]=z[0,2:13,3]
    fail=line_read(edge,a,1,(2,13))
    must(fail["result"]=="fault","must-fail promoted supported edge")
    return {"alpha-bins must-fail":r,"promoted must-pass":clean,"promoted must-fail":fail,
            "union clear control":proof}


def input_packet(folder):
    raw={n:(folder/n).read_bytes() for n in INPUTS}
    for n,b in raw.items():
        must(identify(b)==INPUTS[n],f"input hash {n}")
    manifest=list(csv.DictReader(io.StringIO(raw[next(iter(INPUTS))].decode()),delimiter="\t"))
    must(len(manifest)==20 and len(set(r["member"] for r in manifest))==20,"20 distinct manifest rows")
    q={}
    for n in list(INPUTS)[1:]:
        with zipfile.ZipFile(io.BytesIO(raw[n])) as za:
            rows=[r for r in manifest if r["zip"]==n]
            zs=za.infolist()
            must(len(zs)==len(rows) and {i.filename for i in zs}=={r["member"] for r in rows},"manifest archive membership")
            for r in rows:
                pname=r["member"]
                p=PurePosixPath(pname)
                inf=za.getinfo(pname)
                must(not p.is_absolute() and ".." not in p.parts and inf.compress_type==zipfile.ZIP_STORED
                     and not inf.is_dir(),"path/compression binding")
                b=za.read(inf)
                must(identify(b)==(int(r["bytes"]),r["sha256"]),f"member hash {pname}")
                pix,fmt=read_rgba(b)
                h,w=pix.shape[:2]
                must(r["mode"]=="RGBA" and r["size_px"]==f"{w}x{h}" and
                     fmt=={"webp":"WEBP","png":"PNG"}[p.suffix[1:]],f"dimensions/format/mode {pname}")
                q[pname]=(b,pix)
    must(len(q)==20,"decoded member count")
    return q


def historic(name,b,pix,root,scratch):
    h,w=pix.shape[:2]
    d=scratch/"redraw"
    rec={"take":"UNKNOWN","binding":"UNKNOWN","spans":{},"record":"UNKNOWN"}
    if name in HISTORY_R5:
        dr,n,t=HISTORY_R5[name]
        dr=root/"r7"/dr
        old=dr/n
        p=dr/"parts.json"
        cut=old.read_bytes()
        must(cut==b,f"same-RGBA cut identity failed {name}")
        z=next(r for r in json.loads(p.read_bytes())["parts"] if r["file"]==n)
        must(z["size"]==[w,h] and z["take"]==int(t.split(" t")[1][0]),"record binding")
        slices=z["slices"]
        span={}
        if slices.get("kind")=="hollow":
            span=slices["run"]
        elif slices.get("axis")=="x" and slices.get("cap_endpoints")=="measured":
            span=dict.fromkeys(("top","bottom"),slices["plain"])
        elif slices.get("axis")=="y" and slices.get("cap_endpoints")=="measured":
            span=dict.fromkeys(("left","right"),slices["plain"])
        rec.update(take=t,binding="exact own r5 replay output",archive_member=n,record=str(p),source_cut=str(old),
                   record_sha256=identify(p.read_bytes())[1],spans=span)
    elif name=="redraw/bar.boss.track.track.png":
        dr=d/"KBA-REDRAW-17/R3.22_t2"
        p=dr/"MEASURED.json"
        old=json.loads(p.read_bytes())
        must((dr/"cut.png").read_bytes()==b and old["native_size"]==[w,h] and old["take"]=="R3.22_t2","boss desk identity")
        rec.update(take=old["take"],binding="exact own native cut",record=str(p),source_cut=str(dr/"cut.png"),
                   record_sha256=identify(p.read_bytes())[1],spans={k:old["rails"][k[0].upper()]["span"] for k in ("top","bottom")})
    elif name=="redraw/banner.red.banner.png":
        dr=d/"late-post/R3.13_t1/desk"
        p=dr/"KBA geometry.json"
        old=json.loads(p.read_bytes())[Path(name).name]
        must((dr/Path(name).name).read_bytes()==b and old["paint_size"]==[w,h],"banner desk identity")
        rec.update(take="R3.13_t1",binding="exact own paint-grid cut",record=str(p),source_cut=str(dr/Path(name).name),
                   record_sha256=identify(p.read_bytes())[1])
    elif name in HISTORY_TARS:
        archive, member, t = HISTORY_TARS[name]
        p=d/archive
        with tarfile.open(p) as ta:
            old=ta.extractfile(member).read()
            old_rec=ta.extractfile("CUT FACTS.json").read()
        rec.update(take=t,record=str(p)+" :: CUT FACTS.json",record_sha256=identify(old_rec)[1],
                   source_cut=str(p)+" :: "+member,prior_cut_bytes=identify(old)[0],prior_cut_sha256=identify(old)[1])
        a,_=read_rgba(old,False)
        if old==b:
            rec["binding"]="exact own cut"
        elif a.shape==pix.shape:
            delta=np.any(a!=pix,axis=2)
            yy,xx=np.where(delta)
            rec.update(binding="own related cut held; exact installed take UNKNOWN",decoded_differences_px=len(xx),
                       difference_box_half_open=[int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)] if len(xx) else None,
                       RGB_differences_px=int(np.count_nonzero(np.any(a[...,:3]!=pix[...,:3],axis=2))),
                       alpha_differences_px=int(np.count_nonzero(a[...,3]!=pix[...,3])))
            if not len(xx):
                rec["binding"]="own cut exact RGBA; encoding differs"
        else:
            rec.update(binding="own related cut held, different size; installed take UNKNOWN",prior_size=a.shape[1::-1])
    else:
        if name in HISTORY_RELATED:
            n,t=HISTORY_RELATED[name]
            old=root/"r7"/n
            if old.exists():
                cut=old.read_bytes()
                a,_=read_rgba(cut,False)
                rec.update(take=t,record=str(old),record_sha256=identify(cut)[1],
                           prior_size=a.shape[1::-1],binding="own related r5 replay held; exact installed take UNKNOWN")
                if a.shape==pix.shape:
                    same=np.array_equal(a,pix)
                    delta=np.any(a!=pix,axis=2)
                    yy,xx=np.where(delta)
                    rec.update(decoded_differences_px=len(xx),
                               difference_box_half_open=[int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)] if len(xx) else None,
                               RGB_differences_px=int(np.count_nonzero(np.any(a[...,:3]!=pix[...,:3],axis=2))),
                               alpha_differences_px=int(np.count_nonzero(a[...,3]!=pix[...,3])))
                    if same:
                        rec["binding"]="own cut exact RGBA; encoding differs"
    for side,span in rec["spans"].items():
        must(side in EDGE_ORDER and 0<=span[0]<span[1]<= (w if side in ("top","bottom") else h),"bound span")
    return rec


def encode(im,member):
    out=io.BytesIO()
    if member.endswith(".webp"):
        Image.fromarray(im).save(out,"WEBP",lossless=True,quality=100,method=6,exact=True)
        b=out.getvalue()
        # A still lossless WebP has a VP8L image chunk, not a VP8 bitstream.
        must(b[:4]==b"RIFF" and b[8:12]==b"WEBP","WebP wrapper")
        i=12; chunks=[]
        while i<len(b):
            chunks.append(b[i:i+4]); n=int.from_bytes(b[i+4:i+8],"little")
            i+=8+n+(n%2)
        must(i==len(b) and b"VP8L" in chunks and b"VP8 " not in chunks,"lossless only")
        new,fmt=read_rgba(b)
        if fmt=="WEBP" and np.array_equal(new,im):
            return b,".webp"
    out=io.BytesIO()
    Image.fromarray(im).save(out,"PNG",optimize=True)
    b=out.getvalue()
    new,fmt=read_rgba(b)
    must(fmt=="PNG" and np.array_equal(new,im),"lossless RGBA encoder")
    return b,".png"


def preserve(p,b):
    if p.exists():
        must(p.read_bytes()==b,f"refuse to overwrite {p}")
    else:
        with p.open("xb") as f:
            f.write(b)
    return p.read_bytes()


def pack(out,takes):
    groups=[]
    # Stored ZIP cost: 30-byte local and 46-byte central entry plus two
    # filename fields; 22-byte end record. Names are ASCII, no extras.
    for n,b in sorted(takes.items(),key=lambda x:(-len(x[1]),x[0])):
        amt=len(b)+76+2*len(n.encode("ascii"))
        eligible=next((i for i,(l,_) in enumerate(groups) if l+amt<=LIMIT),None)
        must(amt+22<=LIMIT,f"single take exceeds stored ZIP limit {n}")
        if eligible is None:
            groups.append((amt+22,[n]))
        else:
            before,ns=groups[eligible]
            groups[eligible]=(before+amt,ns+[n])
    must(len(groups)<=4,"more than four stored zips")
    mapping={}; zips={}
    for i,(expected,ns) in enumerate(groups,1):
        name=f"KBA-REDRAW-63_Takes_{i:02d}_of_{len(groups):02d}.zip"
        f=io.BytesIO()
        with zipfile.ZipFile(f,"w",compression=zipfile.ZIP_STORED) as za:
            for n in sorted(ns):
                p=zipfile.ZipInfo(n)
                p.external_attr=(0o100644 << 16)
                za.writestr(p,takes[n])
        enc=f.getvalue()
        must(len(enc)==expected<=LIMIT, "ZIP stored size")
        b=preserve(out/name,enc)
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            must(len(z.infolist())==len(ns) and all(z.getinfo(n).compress_type==zipfile.ZIP_STORED and
                 z.read(n)==takes[n] for n in ns),"ZIP round trip")
        for n in ns:
            mapping[n]=name
        zips[name]=identify(b)
    return mapping,zips


def line_row(rows,stage,name,side,depth,scope,reading,why="",basis="MEASURED"):
    r=reading or {}
    rows.append((basis,stage,name,side,depth,scope,json.dumps(r.get("span_half_open"),separators=(",",":")) if r else "",
                 r.get("result","not judged"),
                 *(r.get(k,"") for k in ("ink_px","ink_runs","inward_ink_px","inward_ink_runs")),
                 *r.get("alpha_bins",("","","")),*r.get("next_alpha_bins",("","","")),
                 why,json.dumps(r,ensure_ascii=False,separators=(",",":"))))


def info_row(rows,basis,stage,name,result,note,details):
    rows.append((basis,stage,name,"","","","",result,*[""]*10,note,
                 json.dumps(details,ensure_ascii=False,separators=(",",":"))))


def run(args):
    edge,ctrl=bound_counter(args.edge_counter)
    own_ctrl=body_controls(edge)
    if args.prove:
        print(json.dumps({"rule":edge.EDGE_RULE,"R62":ctrl,"R63":own_ctrl},ensure_ascii=False))
        return
    out=args.out.resolve()
    must(out.is_relative_to(Path("/dev/shm")) and "game" not in out.parts and "approved" not in out.parts,"scratch path only")
    out.mkdir(parents=True,exist_ok=True)
    (out/"takes").mkdir(exist_ok=True)
    packet=input_packet(args.input)
    rows=[]
    for name,val in ctrl.items():
        info_row(rows,"MEASURED","synthetic R62",name,val["result"],edge.EDGE_RULE,val)
    for name,val in own_ctrl.items():
        info_row(rows,"MEASURED","synthetic R63",name,val.get("result","passed"),"Same rule; added only reporting/clear and promoted-line plumbing.",val)
    for n,v in INPUTS.items():
        info_row(rows,"MEASURED","bind packet",n,"passed","Attachment bytes and SHA-256 verified.",{"bytes":v[0],"sha256":v[1]})
    listed_by_picture={}
    for name,side,depth,ink,count,med,nxt in LISTED:
        listed_by_picture.setdefault(name,[]).append((side,depth,ink,count,med,nxt))
    summary={}; takes={}; take_facts={}
    for name,(b,q) in packet.items():
        S=oriented(edge,q)
        own=historic(name,b,q,args.root,args.scratch)
        hi,wi=q.shape[:2]
        info_row(rows,"MEASURED","source",name,"passed","PNG/WebP bytes and decode bound to manifest.",
                 {"bytes":identify(b)[0],"sha256":identify(b)[1],"size_px":[wi,hi],"mode":"RGBA"})
        info_row(rows,"UNKNOWN" if "UNKNOWN" in own["binding"] else "MEASURED","prior cut",name,"",
                 "Own archive evidence, not a composer binding",own)
        orig={}; orig_span={}; faulted=set(); inner_case=[]
        for s,z in S.items():
            r=line_read(edge,z,0)
            orig[s]=r
            line_row(rows,"attached",name,s,0,"whole",r,
                     "No inward support" if r["result"]=="not judged" else "Literal outer line.")
            if r["result"]=="fault":
                faulted.add(s)
            if s in own["spans"]:
                v=line_read(edge,z,0,own["spans"][s])
                orig_span[s]=v
                if v["result"]=="fault":
                    faulted.add(s)
                line_row(rows,"attached",name,s,0,"bound straight",v,
                         "Bound cutter span, but the next line has zero ink in it." if v["result"]=="not judged" else
                         "Original cutter span, not a Planner slice.")
            else:
                line_row(rows,"attached",name,s,0,"bound straight",None,
                         "No straight run for this edge bound to the exact raster; no guessed slice.","UNKNOWN")
        for s,k,n,count,med,m in listed_by_picture[name]:
            z=S[s]
            data=raw_ink(edge,z,k)
            must((data["ink_px"],data["ink_runs"],tuple(int(v) for v in data["median_RGBA"]),data["inward_ink_px"])==(n,count,med,m),
                 f"finder count mismatch {name} {s} {k}")
            data["finder_printed_median_RGBA"]=med
            line_row(rows,"finder corroboration",name,s,k,"whole",
                     dict(data,result=orig[s]["result"] if k==0 else "not judged"),
                     "Counts and integer-part medians equal Mail 63. Keep exact half-unit medians here. The finder did not judge.")
            if k:
                first=int(np.flatnonzero((z[...,3]>0).any(axis=1))[0])
                must(first<k,"listed inner line unexpectedly first")
                outside=[]
                for j in range(k):
                    d0=raw_ink(edge,z,j)
                    r=orig[s]["result"] if j==0 else "not judged"
                    line_row(rows,"inner candidate context",name,s,j,"whole",dict(d0,result=r),
                             "First ink on this side." if j==first else "Line outside the finder candidate.")
                    outside.append([j,d0["ink_px"],d0["ink_runs"],r])
                inner_case.append({"side":s,"listed_depth":k,"first_ink_depth":first,
                                   "outside_depth_ink_runs_result":outside,"listed_ink_runs_next":[n,count,m]})
        res={"source_size":[wi,hi],"orig":orig,"span":orig_span,"inner":inner_case,"own":own}
        if faulted:
            sides=[s for s in EDGE_ORDER if s in faulted]
            mask=mask_for(q.shape[:2],sides)
            edited=q.copy()
            edited[mask]=0
            n0=name.replace("/"," - ").rsplit(".",1)[0]
            stem=f"Rouge lite Game - REDRAW-63 - {n0} - Edge Take A"
            prior=[p for ext0 in (".webp",".png") if (p:=out/"takes"/(stem+ext0)).exists()]
            must(len(prior)<=1,f"found more than one take {name}")
            if prior:
                tn=prior[0].name
                enc=prior[0].read_bytes()
            else:
                enc,ext=encode(edited,name)
                tn=stem+ext
                enc=preserve(out/"takes"/tn,enc)
            got,_=read_rgba(enc)
            proof=exact_clear(q,mask,got)
            must(proof["outside_different_px"]==proof["nonzero_rgba_on_cleared_lines"]==0 and np.array_equal(edited,got),
                 f"round trip proof {name}")
            after={}; promoted={}; post_bad=[]; post_unknown=[]
            for s,z in oriented(edge,got).items():
                for stage,k in (("take literal",0),("take promoted",1)) if s in faulted else (("take literal",0),):
                    for scope,sp in (("whole",None),("bound straight",own["spans"].get(s))):
                        if scope=="bound straight" and sp is None:
                            line_row(rows,stage,name,s,k,scope,None,"No bound straight run; not a new inference.","UNKNOWN")
                            continue
                        r=line_read(edge,z,k,sp)
                        line_row(rows,stage,name,s,k,scope,r,
                                 "Same rule on read-back take, but the next line has zero ink in scope." if r["result"]=="not judged" else
                                 "Same rule on read-back take.")
                        if scope=="whole":
                            (after if not k else promoted)[s]=r
                        if r["result"]=="fault":
                            post_bad.append([s,k,scope])
                        if r["result"]=="not judged":
                            post_unknown.append([s,k,scope])
            takes[tn]=enc
            take_facts[tn]=dict(source=name,sides=sides,bytes=len(enc),sha256=identify(enc)[1],size_px=[wi,hi],
                                proof=proof,take=tn,literal=after,promoted=promoted,
                                post_faults=post_bad,post_unsupported=post_unknown)
            res.update(take=tn,cleared=sides,after=after,promoted=promoted,bad=post_bad,unsupported=post_unknown,proof=proof)
        else:
            res.update(take=None,cleared=[])
        summary[name]=res
    mapping,zips=pack(out,takes)
    for tn,v in take_facts.items():
        v["zip"]=mapping[tn]
        status="fault" if v["post_faults"] else "not judged" if v["post_unsupported"] else "passed"
        info_row(rows,"MEASURED","take file and preservation",v["source"],status,
                 "Each off-line RGBA exact, dimensions unchanged. Status refers to the same edge test after read-back.",v)
    for n,v in zips.items():
        info_row(rows,"MEASURED","stored zip",n,"passed","All output members match individual PNG/WebP bytes.",
                 {"bytes":v[0],"sha256":v[1]})
    for n,v in INPUTS.items():
        must(identify((args.input/n).read_bytes())==v,f"input changed: {n}")
    with (out/"KBA-REDRAW-63.tsv").open("w",newline="") as f:
        w=csv.writer(f,delimiter="\t",lineterminator="\n")
        w.writerow(COLUMNS)
        must(all(len(r)==len(COLUMNS) for r in rows),"TSV row length")
        w.writerows(rows)
    (out/"scratch-summary.json").write_text(json.dumps({"pictures":summary,"zips":zips},separators=(",",":"))+"\n")
    for n,v in summary.items():
        line=lambda r:(r["ink_px"],r["ink_runs"],r["inward_ink_px"],r["result"])
        print(n,{s:line(r) for s,r in v["orig"].items()},
              "bound",{s:line(r) for s,r in v["span"].items()},
              "cleared",v["cleared"],"promoted",{s:line(r) for s,r in v.get("promoted",{}).items()},
              "post",v.get("bad",[]),v.get("unsupported",[]),"own",v["own"]["take"],v["own"]["binding"])
    print("Zips",zips)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--prove",action="store_true")
    p.add_argument("--input",type=Path,default=ATTACH)
    p.add_argument("--root",type=Path,default=ROOT)
    p.add_argument("--scratch",type=Path,default=SCRATCH)
    p.add_argument("--out",type=Path,default=SCRATCH/"REDRAW-63")
    p.add_argument("--edge-counter",type=Path,default=Path(__file__).with_name("kba_redraw62.py"))
    run(p.parse_args())
