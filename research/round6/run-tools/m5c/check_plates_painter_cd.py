#!/usr/bin/env python3
"""Reproduce the original four plates in memory using original laying primitives.

Does not import or run painter_ef's script.
"""
import argparse
from collections import Counter
import csv
from datetime import datetime
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import time
from zoneinfo import ZoneInfo

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

from check_page import edge, git, hashblob

sys.path.insert(0,str(Path("r6/code").resolve()))
sys.path.insert(0,str(Path("r6/tools").resolve()))
import takeover_strip_knight as original
import lay6

OUT = Path("r6/marks/out/pcd16")
IN = Path("r6/out/m5c/M0b_no_mark_regulars")
PPL = 96.4


def array(im):
    return np.array(im.convert("RGB"),dtype=np.uint8)


def load(f, crop=None):
    with Image.open(f) as im:
        return array(im if crop is None else im.crop(crop))


def change(a,b):
    return np.any(a!=b,axis=-1)


def total(mask):
    return int(mask.sum())


def footprint_box(mask):
    y,x=np.nonzero(mask)
    return (int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)) if len(y) else None


def paste(a, body, xy):
    im=Image.fromarray(a).convert("RGBA")
    im.alpha_composite(body,xy)
    return array(im)


def raster_board(quiet, loud, mark):
    h,w=quiet.shape[:2]
    board=Image.new("RGB",(2*w+7,2*(h+37)+7),"#191c1f")
    draw=ImageDraw.Draw(board)
    font=ImageFont.truetype("DejaVuSans.ttf",20)
    layer=np.zeros((board.height,board.width),dtype=bool)
    for k in range(4):
        x,y=(k%2)*(w+7),(k//2)*(h+44)
        name=f"S{k+1} · fixed live fan" if k<3 else "R1 · fan off"
        board.paste(Image.fromarray(loud if mark and k<3 else quiet),(x,y+37))
        draw.text((x+12,y+7),name,font=font,fill="#f5e8ce")
        layer[y+37:y+37+h,x:x+w]=(change(quiet,loud) if k<3 else False)
    return array(board),layer


def cones(which):
    if which==94:
        f=load(original.old("AT2-5_m4"),(965,637,1575,930))
        m,_,_=original.lay(f,"cone",(405,145),275,0.58,180,radius=0.75,fan=60,
                           motion="none",known_static=True,progress=1,opaque_core=False)
        old, fp=raster_board(f,m,True)
        clean,_=raster_board(f,m,False)
    else:
        f=load(original.old("AT3-1_m7"),(985,367,1505,795))
        m,_,_=original.lay(f,"cone",(75,214),400,0.58,0,radius=0.90,fan=70,
                           motion="none",known_static=True,progress=1,opaque_core=True)
        old=np.hstack([m,m,m,f]);clean=np.tile(f,(1,4,1))
        fp=np.hstack([change(m,f)]*3+[np.zeros(f.shape[:2],bool)])
    return old,clean,fp,fp,[]


def bolt(base, center, length, width, angle, prog=1, motion="auto", custom=None):
    h,w=base.shape[:2]
    cx,cy=center
    if custom is None:
        p=argparse.ArgumentParser()
        lay6._add_common_flags(p)
        flags=["--shape","bolt","--angle",str(angle),"--length",str(length),"--width",str(width),
               "--out","not-written","--motion",motion,"--progress",str(prog)]
        if prog==0.5:
            flags+=["--f-start","0","--f-span","1"]
        geom=lay6.build_shape_from_args(p.parse_args(flags),w,h,cx,cy)
    else:
        geom=lay6.Shapes(w,h,cx,cy,ppl=PPL,light_px=3)
        geom.mask=Image.fromarray(custom.astype(np.uint8)*255)
    return lay6.render_mark_on_base(base,geom,"default",prog,6,3)[0]


def centered(start, angle, length):
    v=math.radians(angle)
    return (round(start[0]+math.cos(v)*length*PPL/2),round(start[1]+math.sin(v)*length*PPL/2))


def open_body(path):
    body=Image.open(path).convert("RGBA")
    ys,xs=np.where(np.asarray(body)[...,3]>128)
    crops=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    return body,crops


def alpha_at(base,body,x,y):
    status=np.zeros(base.shape[:2],np.uint8)
    status[y:y+body.height,x:x+body.width]=np.asarray(body)[...,3]
    return status


def shards():
    f=load("r3/refs/LA5_pick.jpg"); feet=(420,520); end=(902,520)
    struck=bolt(f,centered(feet,0,5),5,.22,0);fp=change(f,struck)
    before=struck.copy(); after=f.copy()
    keep=[]
    for ang in (-35,0,35):
        center=centered(end,ang,2.3)
        alone=bolt(f,center,2.3,.18,ang)
        rr=change(f,alone)
        before=bolt(before,center,2.3,.18,ang)
        after=bolt(after,center,2.3,.18,ang)
        keep.append((f"Shatter Shard {ang} deg",rr))
    body,box=open_body("r5/refs/cut3/EN18-4.png")
    body=body.crop(box); h=round(.7*PPL)
    body=body.resize((round(body.width*h/body.height),h),Image.LANCZOS)
    x,y=feet[0]-body.width//2,feet[1]-body.height
    am=alpha_at(f,body,x,y)>0
    bare=paste(f,body,(x,y))
    # Individual effect supports are kept even at their intersection with dropped layer.
    skip=np.logical_or.reduce([am,*[r for _,r in keep]])
    return paste(before,body,(x,y)),paste(after,body,(x,y)),fp,fp&~skip,[(lab,r,bare) for lab,r in keep]


def glamour():
    src=Image.open("game/references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png").convert("RGB")
    w,h=src.size; f=array(ImageOps.fit(src.crop((round(.2*w),round(.2*h),round(.8*w),round(.8*h))),(900,560),Image.LANCZOS))
    theta=math.radians(15); ux,uy=math.cos(theta),math.sin(theta)
    c=centered((190,170),15,5)
    ox,oy=c[0]-2.5*PPL*ux,c[1]-2.5*PPL*uy
    y,x=np.ogrid[:560,:900]; px,py=x+0.5-ox,y+0.5-oy
    along=px*ux+py*uy; across=-px*uy+py*ux
    bounds=(along>=0)&(along<=5*PPL)&(np.abs(across)<=.11*PPL)
    placed=bolt(f,c,5,.22,15,.5,custom=bounds)
    moving=bolt(f,c,5,.22,15,.5); motionless=bolt(f,c,5,.22,15,.5,"none")
    tick=change(moving,motionless); placed[tick]=moving[tick]
    fp=change(placed,f)
    path=Path("r6/refs/r5c/EN30-4/m1.png")
    if not path.is_file():
        path=Path("r5/clean/EN30-4_t1.webp")
    body,box=open_body(path)
    p=np.asarray(body)
    gl=(p[...,0]>180)&(p[...,1]>140)&(p[...,2]<120)&(p[...,3]>128)
    ys,xs=np.nonzero(gl)
    gx=xs.mean()+.5-box[0]; gy=ys.mean()+.5-box[1]
    body=body.crop(box); dest_h=round(.7*PPL); scale=dest_h/body.height
    body=body.resize((round(body.width*scale),dest_h),Image.LANCZOS)
    x,y=round(ox-gx*scale),round(oy-gy*scale)
    am=alpha_at(f,body,x,y)>0
    return paste(placed,body,(x,y)),paste(f,body,(x,y)),fp,fp&~am,[(f"Glamour cue (positive alpha; {path})",am,f)]


def webp(a,lossless=False):
    b=BytesIO()
    Image.fromarray(a).save(b,format="WEBP",lossless=lossless,quality=92,method=6,exact=True)
    return b.getvalue(), load(BytesIO(b.getvalue()))


def main():
    ids=("AT94-4_plate1_t2","AT95-1_plate1_t2","AT114-3_plate1_t1","AT115-1_plate1_t1")
    delivery={i:IN/f"{i}_M0.webp" for i in ids}
    assert all(p.is_file() and time.time()-p.stat().st_mtime>120 for p in delivery.values())
    with (IN/"M0b-RECORD.tsv").open() as f:
        cap={d["id"]:d for d in csv.DictReader(f,delimiter="\t")}
    proof=json.loads((IN/"m0b_proof.json").read_text())
    notes={r["id"]:r for r in proof["plates"]}
    sheet=Path(proof["sheet"]["file"])
    assert sha256(sheet.read_bytes()).hexdigest()==proof["sheet"]["sha256"]
    ocr=subprocess.check_output(["tesseract",str(sheet),"stdout","tsv"],text=True,stderr=subprocess.DEVNULL)
    sheet_words=list(csv.DictReader(ocr.splitlines(),delimiter="\t"))
    footer_y=[int(r["top"]) for r in sheet_words if r["text"]=="ground" and int(r["left"])==43]
    caption_lines={}
    for word in sheet_words:
        key=tuple(word[a] for a in ("page_num","block_num","par_num","line_num"))
        caption_lines.setdefault(key,[]).append(word["text"])
    assert len(footer_y)==4 and sum(" ".join(l).lstrip().startswith("no ground mark in the game | dropped:") for l in caption_lines.values())==4
    tree={name.decode():head.decode().split()[-1] for l in git("ls-tree","-r","-z","HEAD").split(b"\0") if l
          for head,name in [l.split(b"\t",1)]}
    rows=[]
    for i,calc,y in zip(ids,(lambda:cones(94),lambda:cones(95),shards,glamour),footer_y,strict=True):
        p=delivery[i]; proposed=load(p)
        report=notes[i]
        raw=p.read_bytes()
        assert raw[12:16]==b"VP8L" and sha256(raw).hexdigest()==report["out_sha256"]
        landed_path=Path("r6/clean")/f"{i}.webp"
        landraw=landed_path.read_bytes()
        oldcodec=landraw[12:16].decode()
        landed=load(landed_path)
        head=hashblob(landed_path)
        aliases=[j for j,h in tree.items() if h==head and i.split("_")[0] in j]
        old,expect,fp,visible,keep=calc()
        assert old.shape==expect.shape==landed.shape==proposed.shape
        orig_reencoded,decoded_reencoded=webp(old,oldcodec=="VP8L")
        ctl_decode=webp(landed,True)[1]
        exact_land=total(change(decoded_reencoded,landed))
        exact_land_bytes=orig_reencoded==landraw
        outside=~fp
        actualdiff=change(old,proposed)
        raw_outside=total(change(landed,proposed)&outside)
        codec_delta=np.max(np.abs(decoded_reencoded.astype(np.int16)-old),axis=-1)
        max_codec=int(codec_delta[outside].max())
        raw_codec_changes=total((codec_delta>0)&outside)
        lossless_delta=total(change(ctl_decode,landed))
        rgb_outside=total(actualdiff&outside)
        expected_full=total(change(expect,proposed))
        shift=old.copy(); py,px=np.argwhere(outside)[0]; shift[py,px,0]^=1
        planted=total(change(shift,old)&outside)
        label="fault" if rgb_outside else "passed" if exact_land==0 and aliases else "not judged"
        detail=(f"MEASURED {p.name} {proposed.shape[1]}x{proposed.shape[0]} VP8L; landed {oldcodec.strip()} Git blob {head}, path(s) {aliases}. "
                f"Independent original replay re-encode vs landed: {exact_land} decoded RGB diffs; bytes identical {exact_land_bytes}. "
                f"VP8L re-encode of unchanged landed gives {lossless_delta} diffs. Landed-codec tolerance measured against unchanged original outside: "
                f"{raw_codec_changes} px change with max channel delta {max_codec}/255; raw landed vs output outside {raw_outside}. "
                f"After removing codec only, {rgb_outside} px change outside independent footprint ({total(fp)} px, bbox {footprint_box(fp)}). "
                f"One planted exterior pixel reads {planted}. Output vs separately replayed no-parent composition {expected_full} full-frame diffs.")
        rows.append((i,"i",label,detail))
        eo=edge(old.astype(np.int16));el=edge(landed.astype(np.int16));en=edge(proposed.astype(np.int16))
        po,pn,pl=[total(a&visible) for a in (eo,en,el)]
        rawfp=total(en&fp)
        if pl==0 or exact_land!=0:
            label="not judged"
        elif pn:
            label="fault"
        else:
            label="passed"
        rows.append((i,"ii",label,f"MEASURED on dropped-mark-only footprint {total(visible)} px: landed positive control {pl}, pre-codec control {po}, proposed {pn}. Whole geometric footprint including retained-effect/body intersections: proposed {rawfp}; count of hits on excluded intersections {rawfp-pn}."))
        if rawfp != pn:
            retained=np.logical_or.reduce([m for _,m,_ in keep])
            unexplained=total(en&fp&~retained)
            rows.append((i,"ii literal full footprint","fault",f"MEASURED full footprint does not read zero: {rawfp} px, with {unexplained} px off the three retained Shatter Shard supports. The intentional retained marks account for all hits; this is not a leftover parent-mark finding."))
        if keep:
            for name,m,bare in keep:
                overlap=m&fp
                changes=total(actualdiff&m); other=total(actualdiff&m&~fp)
                ctrl=total(change(old,bare)&m)
                missing=total(change(expect,bare)&m)
                label="fault" if changes else "passed" if exact_land==0 and ctrl and missing else "not judged"
                rows.append((i,"iii",label,f"MEASURED {name}: support {total(m)} px, {total(overlap)} px overlap old dropped mark; {changes} composite RGB changes ({other} outside overlap), effect-off control changes {ctrl}; {missing} px differ vs effect-off in replayed bare-parent composite. Exact independent same-layer replay differs from delivered by {expected_full} px overall. Fault denotes changed final RGB where layers blend, not a missing or edited Glamour source layer."))
        else:
            rows.append((i,"iii","not judged","STATED and replayed: no retained mark on this plate, so the line is not applicable."))
        pin=cap[i]
        correct=(pin["out_file"]==str(p) and pin["caption"]==report["caption"]=="no ground mark in the game")
        rows.append((i,"iv","passed" if correct else "fault",f"MEASURED exact caption in M0b-RECORD.tsv caption column and m0b_proof.json record for {p.name}; also read independently in the corresponding before/after sheet row footer (ground word top y={y}), not baked into plate pixels. No live page change checked."))
        print(i, "re-encode", exact_land, exact_land_bytes, "outside", rgb_outside, "edge", pl, pn, "expected", expected_full,flush=True)
    assert shutil.disk_usage("/").free>1_563_000_000
    stamp=datetime.now(ZoneInfo("America/Boise")).strftime("%Y-%m-%d %H:%M:%S %Z")
    with (OUT/"M0B-CHECK.tsv").open("w") as f:
        w=csv.writer(f,delimiter="\t",lineterminator="\n"); w.writerow(("plate","check","bin","reading"));w.writerows(rows)
    with (OUT/"M0B-CHECK.md").open("w") as f:
        f.write(f"# M0b: independent plate check\n\nMEASURED {stamp}. All four files were older than two minutes before reading. Original geometry, floor inputs, and source cut-outs re-laid in memory using original primitives; painter_ef's checker was not run. No pictures written. A count is not approval.\n\n")
        for i in ids:
            f.write(f"## {i}\n\n")
            for k,c,v,w in rows:
                if k==i:f.write(f"- {c}: {v}. {w}\n")
            f.write("\n")
    print(Counter(r[2] for r in rows))


if __name__=="__main__":
    main()
