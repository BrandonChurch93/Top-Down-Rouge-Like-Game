#!/usr/bin/env python3
"""KBA-REDRAW-58 ROOT ONLY. Release-6 scratch only; no cutter or decision changes."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import re
import struct
import zipfile

import cv2
import numpy as np
from PIL import Image, features
from scipy import ndimage as ndi
from skimage.color import rgb2lab


INBOX = Path("/home/user/.perplexity/attachments/e3197bae5075495b845df43f2a52b995")
OUT = Path("/dev/shm/kba-matte/REDRAW-58")
ARCHIVE = "Rouge lite Game - Round 7 Compose Scratch Lays Release 6 at 7c40ba59 - 21 files.zip"
MAIL = "mail_pp_dec2_0107.txt"
ARCHIVE_ID = (2044354,"2ff117b04437b647a88cd2a291768a38636b623b81f092450268da537f747f8e")
MAIL_ID = (6290,"508689b4aff0359f98a7de6d09a944e8fe04b3baad53afd5aa9d98710232da1d")
SOURCES = {
    "panel.gold": Path("/dev/shm/kba-matte/REDRAW-52/C/Rouge lite Game - Round 7 Kit Panel Gold Take C Card Cleaned Cut - 1283x861.png"),
    "cap.trigger.wide": Path("/dev/shm/kba-matte/REDRAW-54/job2/Rouge lite Game - Round 7 Kit Trigger Cap With A Plain Run Take 1 Cut - 1405x462.png"),
    "bar.boss.dread.floor": Path("/dev/shm/kba-matte/REDRAW-53/job2/Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut From The Track Floor - 1909x38.png"),
    "slot.hud.final": Path("/home/user/.perplexity/attachments/eff4664fe073479fa0929be3d5fa765e/Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Gold Rim At Twice The Landed Size - 440x440.png"),
}
RECEIPT = "bindings.json"
DECLARATION = Path("r7/outbox/KBA-REDRAW-58 controls declared ROOT ONLY.md")
DECLARATION_ID = "f1490934cd89521bb260bbb3febe326b17933dcbf82bafe47c3aea69d4b4ee3a"
REPORT_NAME = "KBA-REDRAW-58 ROOT ONLY.md"
DECL_BEFORE = b"<!-- LOCKED DECLARATION BEGINS NEXT LINE -->\n"
DECL_AFTER = b"<!-- LOCKED DECLARATION ENDS -->"
FILTER = Image.Resampling.LANCZOS
TRACK = Path("/home/user/.perplexity/attachments/0d28e61da66648cbbba69dd1347cf847/bar.boss.track.track.png")
TRACK_ID = (130564,"0f9a2f9eaede7982c3e2a2f59570e644fa69781b83c994a42e04533dbba0d014")
SLOT_BEFORE = Path("/dev/shm/kba-matte/REDRAW-53/job1/Rouge lite Game - Round 7 Kit Slot Hud RO9 Take 1 Cut At Twice The Landed Size - 440x440.png")
SLOT_BEFORE_ID = (186625,"a626b54972ed276b12c2f811fcd79947072352f7ba8d2f2a38a3ecd39eeb14e1")


def must(test, why):
    if not test:
        raise ValueError(why)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def identity(b):
    return len(b),sha(b)


def emit(path,v):
    path.write_text(json.dumps(v,indent=2)+"\n")


def declaration_sha():
    if DECLARATION.is_file():
        return sha(DECLARATION.read_bytes())
    report=Path(__file__).with_name(REPORT_NAME).read_bytes()
    locked=report.split(DECL_BEFORE,1)[1].split(DECL_AFTER,1)[0]
    return sha(locked)


def riff_chunks(b):
    must(b[:4]==b"RIFF" and b[8:12]==b"WEBP" and struct.unpack_from("<I",b,4)[0]+8==len(b),"bad RIFF")
    i=12
    r=[]
    while i<len(b):
        size=struct.unpack_from("<I",b,i+4)[0]
        r.append(b[i:i+4].decode("ascii"))
        i+=8+size+(size&1)
    must(i==len(b),"bad chunk length")
    return r


def table_rows(readme):
    out={}
    for l in readme.splitlines():
        if not l.startswith("| `"):
            continue
        f,p,pt,k,px,b,h,g=(s.strip().strip("`") for s in l.strip("|").split("|"))
        must(f not in out,"duplicate README table name")
        out[f]={"part":p,"pt":[float(v) for v in pt.split(" by ")],"px_per_pt":int(k),
                "size_px":[int(v) for v in px.split(" by ")],"bytes":int(b.replace(",","")),"sha":h,"rgba_sha":g}
    must(len(out)==10,"README ten records")
    return out


def bind():
    a=(INBOX/ARCHIVE).read_bytes()
    m=(INBOX/MAIL).read_bytes()
    must(identity(a)==ARCHIVE_ID and identity(m)==MAIL_ID,"order/archive or mail mismatch")
    with zipfile.ZipFile(io.BytesIO(a)) as z:
        must(z.testzip() is None,"archive CRC")
        t=z.read("README.md").decode()
        table=table_rows(t)
        expected=["README.md",*table,*(f.replace(".lay.webp",".lay.json") for f in table)]
        must(sorted(expected)==sorted(z.namelist()) and all(i.compress_type==zipfile.ZIP_STORED for i in z.infolist()),
             "21-member stored archive membership")
        sources={}
        for p,f in SOURCES.items():
            b=f.read_bytes()
            with Image.open(io.BytesIO(b)) as im:
                must(im.format=="PNG",f"source format {p}")
                sfmt,sm=sources[p]=(im.mode,im.convert("RGBA"))
            # Bind the named draft path and hash to README independently of lay records.
            rows=[l for l in t.splitlines() if l.startswith(f"- `{p}`:")]
            hs=re.findall(r"SHA-256 ([0-9a-f]{64})",rows[0]) if len(rows)==1 else []
            must(hs==[sha(b)] and f.name in rows[0],f"README source binding {p}")
            sources[p]=(sm,{"name":f.name,"bytes":len(b),"sha":sha(b),"rgba_sha":sha(sm.tobytes()),"mode":sfmt,
                            "size_px":list(sm.size)})
        receipts={}
        rasters={}
        for f,r in table.items():
            jf=f.replace(".lay.webp",".lay.json")
            jb=z.read(jf)
            j=json.loads(jb)
            b=z.read(f)
            try:
                parts=riff_chunks(b)
                must(parts.count("VP8L")==1 and "VP8 " not in parts and "ANIM" not in parts and "ANMF" not in parts,
                     "not a single lossless WebP")
                with Image.open(io.BytesIO(b)) as im:
                    must(im.format=="WEBP" and im.n_frames==1 and not im.info.get("icc_profile"),"mode/profile")
                    band=im.mode
                    p=im.convert("RGBA")
                actual=dict(part=j["part"],pt=[j["asked"]["w_pt"],j["asked"]["h_pt"]],
                            px_per_pt=j["asked"]["device_px_per_pt"],size_px=list(p.size),
                            bytes=len(b),sha=sha(b),rgba_sha=sha(p.tobytes()))
                must(actual==r, f"README mismatch: {actual} vs {r}")
                lay=j["lay"]
                must([lay["file"],lay["size_px"],lay["sha256"],lay["sha256_of_the_rgba_bytes"]]==
                     [f,r["size_px"],r["sha"],r["rgba_sha"]],f"lay record mismatch: {lay}")
                s=j["source"]
                src=sources[r["part"]][1]
                must([s["size_px"],s["sha256"],s["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"],
                     s["pixel_format"]["mode_as_stored"]]==[src["size_px"],src["sha"],src["rgba_sha"],src["mode"]],
                     "record source != bound cut")
                must(band==("RGB" if r["part"]=="bar.boss.dread.floor" else "RGBA"),f"decoder storage mode {band}")
                receipts[f]=dict(bound=True,mode=band,lossless_riff_chunks=parts,
                                 row=r,record_bytes=len(jb),record_sha=sha(jb),source=src)
                rasters[f]=j,np.array(p),sources[r["part"]][0]
            except (ValueError, KeyError) as e:
                receipts[f]=dict(bound=False,reason=str(e),row=r,record_bytes=len(jb),record_sha=sha(jb))
        meta={"decoder":f"Pillow {Image.__version__}; libwebp {features.version('webp')}",
              "arrays":np.__version__,"archive_identity":ARCHIVE_ID,"mail_identity":MAIL_ID,
              "members":expected,"readme_sha":sha(z.read("README.md")),"cases":receipts}
        return meta,rasters


def pixel_delta(actual, expected, scope=None):
    must(actual.shape==expected.shape and actual.shape[-1]==4,"identity grid")
    if scope is None:
        scope=np.ones(actual.shape[:2],bool)
    must(scope.shape==actual.shape[:2] and scope.any(),"identity support")
    z=np.abs(actual.astype(np.int16)-expected.astype(np.int16))
    per_pixel=z.max(axis=-1)
    names="RGBA"
    off=np.where((z>=2)&scope[...,None])
    examples=[
        {"x":int(x),"y":int(y),"channel":names[c],"absolute_delta":int(z[y,x,c]),
         "actual":int(actual[y,x,c]),"expected":int(expected[y,x,c])}
        for y,x,c in zip(*off)
    ]
    return {"pixels_read":int(scope.sum()),"equal_px":int((scope&(per_pixel==0)).sum()),
            "one_code_px":int((scope&(per_pixel==1)).sum()),
            "any_one_code_px_including_larger":int((scope&np.any(z==1,axis=-1)).sum()),
            "two_or_more_px":int((scope&(per_pixel>=2)).sum()),
            "max_code_delta":int(z[scope].max()),"one_code_pixels_by_channel":{
                name:int((scope&(z[...,c]==1)).sum()) for c,name in enumerate(names)},
            "largest_by_channel":{
                name:int(z[...,c][scope].max()) for c,name in enumerate(names)},
            "off_by_two_or_more":examples,
            "identity_screen":"not judged on identity" if len(examples) else "within one code"}


def formatted_p95(a):
    return float(np.quantile(a,.95)) if a.size else None


def ratio(n,d):
    return {"numerator_dE":n,"denominator_dE":d,"ratio":n/d if d not in (0,None) and n is not None else None,
            "denominator_word":"absent" if d is None else "zero" if d==0 else "positive"}


def spans_set(r):
    return [i for a,b in r for i in range(a,b)]


def calc_seam(im, axis, pair, across, refs, kind, expected_solid=None, control=None, exclude=()):
    if pair is None:
        return {"kind":kind,"axis":axis,"pair":None,"across":across,"refs":refs,
                "pair_support":None,"scored_depths":None,"a_median_p95_max_dE":None,
                "c":ratio(None,None),"d":ratio(None,None),
                "screen":"fractional fold, no number; eye owed" if kind=="fold" else "no single pair"}
    q=im if axis=="x" else im.swapaxes(0,1)
    g=q if control is None else control if axis=="x" else control.swapaxes(0,1)
    must(g.shape==q.shape,"separate control grid must match")
    lo,hi=pair
    a,b=across
    must(0<=lo<hi==lo+1<q.shape[1] and 0<=a<b<=q.shape[0],"pair/depth extent")
    solid=((q[a:b,lo,3]==255)&(q[a:b,hi,3]==255))
    known=[int(i) for i in np.flatnonzero(solid)+a]
    if expected_solid is not None:
        must(known==spans_set(expected_solid),"explicit solid spans differ from decoded alpha")
    excluded=set(exclude)|{hi}
    pairs=[]
    for X,Y in refs:
        must(0<=X<Y<=q.shape[1],"bad reference interval")
        pairs.extend(i for i in range(X,Y-1) if i+1 not in excluded)
    must(len(set(pairs))==len(pairs),"ref pairs repeated")
    ii=np.array(pairs,dtype=int)
    take=np.array(known,dtype=int)
    if len(ii) and len(take):
        support = (g[take[:,None],ii,3]==255)&(g[take[:,None],ii+1,3]==255)
        used=take[support.all(axis=1)]
    else:
        used=np.array([],dtype=int)
    # Report the pair's raw supported read separately if no same-row baseline can bind.
    rows=used if len(used) else take
    if len(rows):
        left=rgb2lab(q[rows,lo,:3])
        right=rgb2lab(q[rows,hi,:3])
        per=np.linalg.norm(right-left,axis=-1)
        med,p95,mx=float(np.median(per)),formatted_p95(per),float(per.max())
        mean=float(np.linalg.norm(right.mean(axis=0)-left.mean(axis=0)))
    else:
        per=()
        med=p95=mx=mean=None
    if len(used):
        gl=rgb2lab(g[used[:,None],ii,:3])
        gr=rgb2lab(g[used[:,None],ii+1,:3])
        rd=np.linalg.norm(gr-gl,axis=-1)
        rm=np.linalg.norm(gr.mean(axis=0)-gl.mean(axis=0),axis=-1)
        rc=formatted_p95(rd)
        dr=formatted_p95(rm)
    else:
        rc=dr=None
    c=ratio(med,rc); d=ratio(mean,dr)
    screen=("fold: look owed" if kind=="fold" else
            "look path: absent or zero denominator" if c["ratio"] is None or d["ratio"] is None else
            "look path: over 1.000" if max(c["ratio"],d["ratio"])>1 else
            "both in grain screen")
    return {"kind":kind,"axis":axis,"pair":pair,"across":across,"refs":refs,"excluded_boundaries":sorted(excluded),
            "pair_support":len(known),"depths_requested":b-a,"scored_depths":len(used),
            "numerator_only":not len(used),
            "reference_pairs_per_depth":len(ii),"reference_pairs_total":len(used)*len(ii),
            "a_median_p95_max_dE":[med,p95,mx],"row_dE":[[int(v),float(w)] for v,w in zip(rows,per)],
            "c":c,"d":d,"screen":screen}


def shared_seam_controls():
    yy,xx=np.indices((8,96)); j=16
    rgb=np.where((yy+xx)%2,80,104)+(xx%5==1)
    def raster(g):
        q=np.full(g.shape+(4,),255,dtype=np.uint8)
        q[...,:3]=g[...,None]
        return q
    def read(q, axis="x", pair=(15,16), kind="cap"):
        return calc_seam(q,axis,pair,(0,8),[(16,96)],kind)
    g=rgb.copy(); g[:,j-1]=rgb[:,j-2]
    c=rgb.copy(); c[:,j-1]=rgb[:,j]-6
    s=rgb.copy()+(xx%8<2)*14; s[:,j-1]=s[:,j]-6
    p=rgb.copy(); p[:,:j]-=44
    good=read(raster(g))
    hard=read(raster(p))
    coherent=read(raster(c))
    streaks=read(raster(s))
    control_swap=raster(s)
    control_swap[:,j-1,:3]=10  # wrong seam values in control must not enter the real numerator.
    separate=calc_seam(raster(c),"x",(15,16),(0,8),[(16,96)],"cap",control=control_swap)
    vert=read(raster(c).swapaxes(0,1),"y")
    no=raster(g); no[:,j-1,3]=0
    lost=read(no)
    integer_fold=read(raster(g),kind="fold")
    fractional_fold=read(raster(g),pair=None,kind="fold")
    flat=read(raster(np.full(rgb.shape,100)))
    must(good["screen"]=="both in grain screen" and hard["c"]["ratio"]>1,"grain/hard control")
    must(coherent["c"]["ratio"]<=1<coherent["d"]["ratio"],"coherent control")
    must(streaks["d"]["ratio"]<=1 and streaks["d"]["denominator_dE"]>coherent["d"]["denominator_dE"],
         "naturally streaked reference")
    for metric in ("c","d"):
        must(separate[metric]["numerator_dE"]==coherent[metric]["numerator_dE"] and
             separate[metric]["denominator_dE"]==streaks[metric]["denominator_dE"] and
             separate[metric]["denominator_dE"]!=coherent[metric]["denominator_dE"],
             "separate grid must use actual seam and separate baseline")
    must(vert["a_median_p95_max_dE"]==coherent["a_median_p95_max_dE"] and vert["d"]==coherent["d"],
         "transpose did not preserve the checked numbers")
    must(lost["pair_support"]==0 and lost["c"]["ratio"] is None and "look path" in lost["screen"],"unsupported control")
    must(flat["c"]["denominator_word"]==flat["d"]["denominator_word"]=="zero" and flat["c"]["ratio"] is None,
         "zero denominator must not call grain")
    must(integer_fold["screen"]=="fold: look owed" and integer_fold["c"]["ratio"] is not None and
         fractional_fold["c"]["ratio"] is None and fractional_fold["pair"] is None,"fold controls")
    return {k:{i:v for i,v in z.items() if i in ("pair","pair_support","c","d","screen")}
            for k,z in (("normal",good),("hard",hard),("coherent",coherent),("natural_streaks",streaks),
                        ("separate_matched_grid",separate),("transposed",vert),
                        ("blocked",lost),("flat_zero",flat),("integer_fold",integer_fold),("fractional_fold",fractional_fold))}


def grain_reconstruct(painted, gain_grid):
    # For the synthetic fixture only; the true Way 3 recipe and control are not supplied in these ten.
    if gain_grid is None:
        return None
    med=np.median(painted.astype(float),axis=1)
    must(gain_grid.shape[0]==len(med),"synthetic grain grid height")
    out=np.repeat(med[:,None,:],gain_grid.shape[1],axis=1)
    out[...,:3] *= gain_grid[...,None]
    return np.rint(out).clip(0,255).astype(np.uint8)


def grain_proof():
    paint=np.full((2,3,4),255,dtype=np.uint8)
    paint[:,:,:3]=np.array([[[38],[40],[42]],[[78],[80],[82]]])
    grid=np.array([[1,.5,1.25,1.5],[1.5,1.25,.5,1]])
    expect=np.full((2,4,4),255,dtype=np.uint8)
    expect[...,:3]=np.array([[[40],[20],[50],[60]],[[120],[100],[40],[80]]])
    reconstructed=grain_reconstruct(paint,grid)
    scope=np.zeros((2,4),bool); scope[:,1:3]=True
    equal=pixel_delta(expect,reconstructed,scope)
    actual=expect.copy(); actual[0,1,1]+=1; actual[1,2,2]+=2; actual[0,0,0]+=30
    plant=pixel_delta(actual,reconstructed,scope)
    absent=grain_reconstruct(paint,None)
    must(equal["equal_px"]==4 and not equal["one_code_px"],"C10 equality control")
    must(plant["one_code_px"]==1 and plant["two_or_more_px"]==1 and plant["off_by_two_or_more"]==
         [{"x":2,"y":1,"channel":"B","absolute_delta":2,"actual":42,"expected":40}],"C10 one/two control")
    must(absent is None,"C10 missing control invented")
    flat=np.full((2,5,4),[90,90,90,255],dtype=np.uint8)
    control=np.ones(flat.shape[:2])
    e=grain_reconstruct(flat,control)
    ramp=flat.copy(); ramp[0,:,0]=[82,86,90,94,98]
    hump=flat.copy(); hump[1,:,2]=[90,90,99,90,90]
    rd=pixel_delta(ramp,e)
    hd=pixel_delta(hump,e)
    ag=flat.copy(); ag[0,2,3]=0
    valid=ag[...,3]==255
    masked=pixel_delta(ag,e,valid)
    must(rd["two_or_more_px"]==4 and hd["two_or_more_px"]==1 and hd["max_code_delta"]==9 and
         masked["equal_px"]==9 and masked["two_or_more_px"]==0,"C10 ramp/hump/support fixture")
    return {"scope_cols":[1,3],"equal_fixture":equal,"planted_rounding_and_error":plant,
            "ignored_outside":"R+30 at (0,0)","absent_fixture":"no reconstruction",
            "supplemental_ramp_px_at_least_two":rd["two_or_more_px"],"supplemental_hump_px_at_least_two":hd["two_or_more_px"],
            "supplemental_hump_peak_code_difference":hd["max_code_delta"],"supplemental_alpha_gap_supported_exact":masked["equal_px"]}


def coverage(segments,wh):
    W,H=wh
    v=np.zeros((H,W),dtype=np.int16)
    for s in segments:
        x,X=s["x"]; y,Y=s["y"]
        must(0<=x<X<=W and 0<=y<Y<=H,"segment outside")
        v[y:Y,x:X]+=1
    return {"cells":len(segments),"zero_px":int((v==0).sum()),"once_px":int((v==1).sum()),
            "multiply_covered_px":int((v>1).sum())}


def simple_segment(source,s):
    w=s["x"][1]-s["x"][0]
    h=s["y"][1]-s["y"][0]
    box=s["source_box"]
    must(0<=box[0]<box[2]<=source.width and 0<=box[1]<box[3]<=source.height,"source box outside cut")
    sampled=s["sampled"]
    if sampled.startswith("the whole source, box"):
        v=source.resize((w,h),FILTER,box=tuple(box))
    elif sampled.startswith("the whole source, no box"):
        must(box==[0,0,source.width,source.height],"whole raster source extent")
        v=source.resize((w,h),FILTER)
    else:
        raise ValueError(f"unrecognized scratch sampler: {sampled}")
    return np.asarray(v)


def place_segment(out, tile, s):
    x,X=s["x"]; y,Y=s["y"]
    must(tile.shape==(Y-y,X-x,4),"placed tile size")
    out[y:Y,x:X]=tile


def replay_panel_or_whole(source, recipe):
    wh=recipe["raster_px"]
    segments=recipe["segments"]
    c=coverage(segments,wh)
    must(c["zero_px"]==c["multiply_covered_px"]==0,"scratch declared segment gap/overlap")
    out=np.zeros((wh[1],wh[0],4),np.uint8)
    for s in segments:
        place_segment(out,simple_segment(source,s),s)
    return out,c


def panel_control():
    src=np.full((9,9,4),255,dtype=np.uint8)
    z=[]
    for y in range(3):
        for x in range(3):
            RGB=[52+x*32,71+y*32,92+(x+y)*21]
            src[y*3:(y+1)*3,x*3:(x+1)*3,:3]=RGB
            z.append({"x":[x*2,(x+1)*2],"y":[y*2,(y+1)*2],
                      "source_box":[x*3,y*3,(x+1)*3,(y+1)*3],"sampled":"the whole source, box as given"})
    # The flat control avoids colour shift from the known cross-boundary taps; the coordinates are separately proved.
    flat=np.full_like(src,[73,91,117,255])
    res,full=replay_panel_or_whole(Image.fromarray(flat),{"raster_px":[6,6],"segments":z})
    expected=np.full((6,6,4),[73,91,117,255],dtype=np.uint8)
    equal=pixel_delta(res,expected)
    mod=res.copy(); mod[2:4,2:4,0]+=16
    planted=pixel_delta(mod,expected)
    gap=coverage(z[:-1],[6,6]); overlap=coverage(z+[z[-1]],[6,6])
    must(full["once_px"]==equal["equal_px"]==36 and gap["zero_px"]==overlap["multiply_covered_px"]==4 and
         planted["two_or_more_px"]==4 and planted["max_code_delta"]==16,"nine-cell tests")
    return {"complete":full,"flat_equal":equal["equal_px"],"missing_cell":gap,"doubled_cell":overlap,
            "planted_one_cell":{k:planted[k] for k in ("two_or_more_px","max_code_delta")}}


def panel_seams(im,recipe):
    out=[]
    for s in recipe["seams"]:
        ax=s["axis"]; other="y" if ax=="x" else "x"
        r=[p[ax] for p in recipe["segments"]
           if p.get("runs_along")==ax and p[other]==s["across"] and s["at"] in p[ax]]
        if s["what"].startswith("corner"):
            must(len(r)==1,f"not one source rail interval: {s}")
        else:
            must(len(r)==0,f"unexpected same-axis run: {s}")
        ex=[i["at"] for i in recipe["seams"] if i["axis"]==ax and i["across"]==s["across"]]
        v=calc_seam(im,ax,s["between_px"],s["across"],r,
                    "corner to rail" if r else "rail to middle",s["spans_where_both_px_are_solid"],exclude=ex)
        v["name"]=s["what"]
        out.append(v)
    return out


def panel(src,im,j):
    m=j["map"]
    must(j["kind"]=="frame" and len(m["segments"])==9 and m["rail_joins"]=="none laid"
         and all(not x.get("folds") and not x.get("repeated") for x in m["segments"]),"frame layout branch")
    must(list(m["slice_source_px"].values())==[141]*4 and len(m["seams"])==12 and "LANCZOS" in j["sampler"],
         "gold panel slice, seam count or sampler")
    center=next(s for s in m["segments"] if s["what"].startswith("middle"))
    must([center["x"][1]-center["x"][0],center["y"][1]-center["y"][0]]==m["middle_laid_px"],"middle extent")
    w,h=m["raster_px"]; rounded=m["corners_laid_px"]
    must(center["x"]==[rounded["left"],w-rounded["right"]] and center["y"]==[rounded["top"],h-rounded["bottom"]],
         "corner extents")
    rec,c=replay_panel_or_whole(src,m)
    scopes={}
    for s in m["segments"]:
        a,b=s["x"]; u,v=s["y"]
        replay=pixel_delta(im[u:v,a:b],rec[u:v,a:b])
        for loc in replay["off_by_two_or_more"]:
            loc["x"]+=a; loc["y"]+=u
        scopes[s["what"]]={"box":[a,u,b,v],**replay}
    return {"coverage":c,"replay":pixel_delta(im,rec),"seams":panel_seams(im,m),
            "segment_replays":scopes,
            "c10_gh":"not applicable: resampled painted rails; no Way 3 recipe or control",
             "run_scopes_note":"each stretched painted rail and every other cell included in source-map replay"}


def build_fade(source, recipe):
    W,H=recipe["raster_px"]
    l,s,r=recipe["segments"]
    fade=[f for f in recipe["seams"] if f.get("span")]
    must(len(fade)==1 and fade[0]["between_px"] is None and fade[0]["weight_of_the_right"]==
         "(i + 0.5) / n for the i-th of its n columns","fade weight")
    a,b=fade[0]["span"]
    lp,rp=s["left_piece"],s["right_piece"]
    must(s["what"]=="run" and s["sampled"]=="each piece: the crop of the run, box as given" and
         [s["x"][0],b]==lp["x"] and [a,s["x"][1]]==rp["x"] and b-a==s["fade_px"] and
         s["spans_with_no_seam"]==[[s["x"][0],a],[b,s["x"][1]]] and s["y"]==[0,H],"fade intervals")
    crop=source.crop(tuple(s["source_box"]))
    la,lb=lp["run_source_x"]; ra,rb=rp["run_source_x"]
    must(0==la<lb<=crop.width and 0<=ra<rb==crop.width,"run order and bounds")
    left=np.asarray(crop.resize((lp["x"][1]-lp["x"][0],H),FILTER,box=(la,0,lb,crop.height)))
    right=np.asarray(crop.resize((rp["x"][1]-rp["x"][0],H),FILTER,box=(ra,0,rb,crop.height)))
    w=((np.arange(b-a)+.5)/(b-a))[None,:,None]
    cross=np.rint(left[:,-(b-a):].astype(float)*(1-w)+right[:,:b-a].astype(float)*w).clip(0,255).astype(np.uint8)
    out=np.empty((H,W,4),np.uint8)
    c=coverage(recipe["segments"],[W,H])
    must(c["zero_px"]==c["multiply_covered_px"]==0,"cap/run coverage")
    place_segment(out,simple_segment(source,l),l)
    place_segment(out,simple_segment(source,r),r)
    out[:,s["x"][0]:a]=left[:,:-(b-a)]
    out[:,a:b]=cross
    out[:,b:s["x"][1]]=right[:,b-a:]
    return out,c


def trigger(src,im,j):
    m=j["map"]
    must(j["kind"]=="plate" and len(m["seams"])==3 and m["run_joins"]=="1 laid" and
         "nothing mirrored" in m["way"] and m["caps_source_px"]==[232,232] and m["run_source_px"]==[232,1173],
         "trigger kind, ends and pocket")
    r=m["segments"][1]
    refs=r["spans_with_no_seam"]
    H=im.shape[0]
    exclude=[v["at"] for v in m["seams"] if "at" in v]+[p for v in m["seams"] for p in v.get("span",[])]
    joins=[]
    for v in m["seams"]:
        ax=v["axis"]; must(ax=="x" and v["exclude_from_baseline"],"trigger seam axis")
        if "at" in v:
            must(v["the_run_px_beside_the_cap_is_the_one_painted_beside_it"] and
                 [v["at"]-1,v["at"]]==v["between_px"],"caps direction and boundary")
            t=calc_seam(im,ax,v["between_px"],(0,H),refs,"cap",v["spans_where_both_px_are_solid"],exclude=exclude)
            t["name"]=v["what"]; joins.append(t)
        else:
            a,b=v["span"]
            for ep,n in (("entry",a),("exit",b)):
                t=calc_seam(im,ax,(n-1,n),(0,H),refs,"fade endpoint",exclude=exclude)
                t["name"]=f"cross-fade {ep} (derived from its recorded half-open interval)"; joins.append(t)
    replay,c=build_fade(src,m)
    q=np.zeros(im.shape[:2],bool)
    for a,b in refs: q[:,a:b]=True
    q2=np.zeros(im.shape[:2],bool); q2[:,r["x"][0]:r["x"][1]]=True
    return {"coverage":c,"replay":pixel_delta(im,replay),"seam_free_replay":pixel_delta(im,replay,q),
            "whole_run_replay":pixel_delta(im,replay,q2),"fade_span":[refs[0][1],refs[1][0]],"seams":joins,
            "c10_gh":"not applicable: two painted ends with a cross-fade, no Way 3 recipe or control"}


def trigger_control():
    # Independent per-pixel fixture: same-sized child boxes use integer coordinates, with 1/4 and 3/4 overlap.
    r=[20,36,52,68,84,100,116,132]
    vals=np.array([[7,11,*r,201,211]]*4,dtype=np.uint8)
    src=np.full(vals.shape+(4,),255,np.uint8); src[...,:3]=vals[...,None]
    m={"raster_px":[10,4],"segments":[
        {"what":"left cap","x":[0,2],"y":[0,4],"source_box":[0,0,2,4],"sampled":"the whole source, box as given"},
        {"what":"run","x":[2,8],"y":[0,4],"source_box":[2,0,10,4],
         "sampled":"each piece: the crop of the run, box as given",
         "left_piece":{"x":[2,6],"run_source_x":[0,4]},"right_piece":{"x":[4,8],"run_source_x":[4,8]},
         "fade_px":2,"spans_with_no_seam":[[2,4],[6,8]]},
        {"what":"right cap","x":[8,10],"y":[0,4],"source_box":[10,0,12,4],"sampled":"the whole source, box as given"}],
       "seams":[{"span":[4,6],"between_px":None,"weight_of_the_right":"(i + 0.5) / n for the i-th of its n columns"}]}
    got,_=build_fade(Image.fromarray(src),m)
    exp=np.full((4,10,4),255,np.uint8)
    exp[...,:3]=np.array([7,11,20,36,60,92,116,132,201,211])[None,:,None]
    good=pixel_delta(got,exp)
    src[:,2:6]=src[:,2:6][:,::-1]
    reverse=pixel_delta(build_fade(Image.fromarray(src),m)[0],exp)
    must(good["equal_px"]==40 and reverse["two_or_more_px"]>0 and reverse["max_code_delta"]>=48,
         "ordered run and reversal fixture")
    return {"expected_row_rgb":[7,11,20,36,60,92,116,132,201,211],"normal_exact_px":good["equal_px"],
            "reversed_two_or_more_px":reverse["two_or_more_px"],"reversed_max_code_difference":reverse["max_code_delta"]}


def ground_view(im, rgb):
    a=im[...,3:4].astype(np.int32)
    return ((im[...,:3].astype(np.int32)*a+np.array(rgb)*(255-a)+127)//255).astype(np.uint8)


def support_underlap(alpha, frame_alpha, required):
    must(alpha.shape==frame_alpha.shape==required.shape,"underlap grid")
    must(not np.any(required&(frame_alpha==255)),"fixture well/collar includes opaque frame")
    return int(np.sum(required&(alpha!=255)))


def floor_control():
    v=np.full((7,13,4),255,dtype=np.uint8)
    v[...,:3]=np.array([17,27,42,55,67,84,93,105,109,130,135,149,173])[None,:,None]
    z={"raster_px":[18,6],"segments":[{"x":[0,18],"y":[0,6],"source_box":[0,0,13,7],
                                       "sampled":"the whole source, no box"}]}
    full,c=replay_panel_or_whole(Image.fromarray(v),z)
    tiled=np.tile(np.asarray(Image.fromarray(v).resize((9,6),FILTER)),(1,2,1))
    d=pixel_delta(tiled,full)
    rr=full[0,:,0].astype(int)
    wrap=int(tiled[0,8,0])-int(tiled[0,9,0])
    must(c["once_px"]==108 and np.min(np.diff(rr))>0 and d["two_or_more_px"]>0 and wrap>140,"floor no-wrap")
    frame=np.full((8,20,4),255,dtype=np.uint8); frame[...,:3]=[141,103,63]
    frame[2:6,2:18,3]=127
    frame[3:5,3:17,3]=0
    need=frame[...,3]<255
    intact=np.zeros_like(frame); short=np.zeros_like(frame)
    intact[1:7,1:19]=full; short[1:7,1:17]=full[:,:16]
    def frame_over_ground(floor, color):
        backdrop=Image.new("RGBA",(20,8),(*color,255))
        under=Image.alpha_composite(backdrop,Image.fromarray(floor))
        return np.asarray(Image.alpha_composite(under,Image.fromarray(frame)))
    def ground_delta(q):
        g1=frame_over_ground(q,(8,13,18)); g2=frame_over_ground(q,(210,183,146))
        d=np.any(g1!=g2,axis=-1)
        must(np.array_equal(g1[~need],frame[~need]) and not np.any(d&~need),"untouched opaque frame")
        return int((d&need).sum())
    ok=support_underlap(intact[...,3],frame[...,3],need)
    miss=support_underlap(short[...,3],frame[...,3],need)
    same=ground_delta(intact); diff=ground_delta(short)
    must(ok==same==0 and miss==diff==4,"underlap positive/negative controls")
    return {"ramp_strictly_increasing_px":len(rr),"planted_wrap_step_code":wrap,
            "wrap_difference_px":d["two_or_more_px"],"full_underlap_lost_px":ok,"short_underlap_lost_px":miss,
            "full_two_ground_delta_px":same,"short_two_ground_delta_px":diff,
            "well_plus_collar_px":int(need.sum()),"opaque_frame_delta_px":0}


def donor_floor_control(src):
    b=TRACK.read_bytes(); must(identity(b)==TRACK_ID,"held Track donor changed")
    with Image.open(io.BytesIO(b)) as dec:
        p=np.asarray(dec.convert("RGBA"))
    l,t,r,bt=73,26,1982,64
    exact=pixel_delta(p[t:bt,l:r],np.asarray(src))
    # Historical REDRAW-53 proposed screen, reproduced with its OpenCV conversion only for donor isolation.
    c=cv2.cvtColor(np.ascontiguousarray(p[...,:3]).astype(np.float32)/255,cv2.COLOR_RGB2LAB).astype(float)
    centre=np.median(c[30:64,700:1400],axis=(0,1))
    single=np.linalg.norm(c-centre,axis=2)
    pooled=np.linalg.norm(ndi.uniform_filter(c,size=(5,11,1),mode="nearest")-centre,axis=2)
    allowed=(p[...,3]==255)&(single<=2.1380406439107706)&(pooled<=1.194616358304731)
    strips={"left":allowed[t:bt,l-1:l],"top":allowed[t-1:t,l:r],
            "right":allowed[t:bt,r:r+1],"bottom":allowed[bt:bt+1,l:r]}
    failures={k:int((~v).sum()) for k,v in strips.items()}
    must(exact["equal_px"]==72542 and allowed[t:bt,l:r].all() and failures=={"left":2,"top":14,"right":1,"bottom":13},
         "held donor cut and expansions")
    return {"track_sha256":TRACK_ID[1],"native_box_half_open":[l,t,r,bt],"exact_crop_px":exact["equal_px"],
            "one_px_expansion_ineligible":failures,"conversion":"OpenCV float Lab for historical isolation screen only"}


def floor_stats(im):
    q=rgb2lab(im[...,:3])
    out={}
    for ax,a in (("x",q),("y",q.swapaxes(0,1))):
        smooth=ndi.gaussian_filter1d(a,6,axis=1,mode="reflect")
        env=np.linalg.norm(np.ptp(smooth,axis=1),axis=1)
        rough=np.linalg.norm(a-smooth,axis=-1)
        out[ax]={"line_count":a.shape[0],"median_slow_Lab_envelope_dE":float(np.median(env)),
                 "median_line_residual_p95_dE":float(np.median(np.quantile(rough,.95,axis=1))),
                 "median_end_to_end_dE":float(np.median(np.linalg.norm(a[:,-1]-a[:,0],axis=1)))}
    out["basis"]="Diagnostic only: sigma 6 laid px, reflected. Slow is norm of per-line Lab channel ranges (an envelope), grain is p95 of CIE76 to the smooth line. Neither is C10 (i), a seam, or a score."
    return out


def whole_verify(src,im,j):
    m=j["map"]
    must(len(m["segments"])==1 and not m["seams"] and "nothing cut, mirrored, repeated or tiled" in m["way"],
         "one whole branch, no seam")
    exact_ratios=np.array(m["raster_px"])/np.array(src.size)
    must(np.array_equal(exact_ratios,np.array(m["laid_px_per_source_px"])),"whole-image axis scale")
    got,c=replay_panel_or_whole(src,m)
    return got,{"coverage":c,"replay":pixel_delta(im,got),"seams":[],
                "c10_gh":"not applicable: one whole raster, no Way 3 run or recipe",
                "opaque_px":int(np.sum(im[...,3]==255)),"translucent_px":int(np.sum((im[...,3]>0)&(im[...,3]<255))),
                "clear_px":int(np.sum(im[...,3]==0))}


def floor(src,im,j):
    got,out=whole_verify(src,im,j)
    must(j["kind"]=="stretch" and (np.asarray(src)[...,3]==255).all() and (im[...,3]==255).all(),"Dread floor must be opaque")
    out["slow_grain_diagnostic"]=floor_stats(im)
    out["live_floor_to_frame"]="UNKNOWN: no page-well/collar, frame, exact occlusion, page origin or grounds in scratch"
    return out


def fit_size(f,asked,wh,source_wh):
    must(f["source_px"]==list(source_wh) and "CSS object-fit: contain" in f["note"],"fit sample type")
    must(f["box_pt"]==[asked["w_pt"],asked["h_pt"]],"fit asking box")
    k=asked["device_px_per_pt"]
    s=min(f["box_pt"][i]/source_wh[i] for i in range(2))
    expect=[v*s for v in source_wh]
    must(np.allclose(expect,f["laid_pt"],rtol=0,atol=1e-10) and [round(x*k) for x in expect]==wh,"fit extent")
    return {"fit_pt":expect,"expected_integer_raster":wh,
            "nominal_device_size_before_round": [x*k for x in expect],
            "nominal_center_offset_pt_not_page_origin":[(a-b)/2 for a,b in zip(f["box_pt"],expect)]}


def comp_exterior(picture, clean, perimeter, ground, distance=2, threshold=48):
    must(picture.shape==clean.shape and perimeter.shape==picture.shape[:2] and perimeter.any(),"exterior grid")
    a=ground_view(picture,ground); b=ground_view(clean,ground)
    d=np.abs(a.astype(np.int16)-b.astype(np.int16)).max(axis=-1)
    region=ndi.distance_transform_edt(~perimeter)>distance
    p=region&(d>threshold)
    labels,n=ndi.label(p,structure=np.ones((3,3),dtype=np.uint8))
    sizes=np.bincount(labels.ravel())[1:]
    return {"outside_px":int(region.sum()),"changed_outside_px":int(np.sum(region&(d>0))),
            "above_48_px":int(p.sum()),"components_ge25":int(np.sum(sizes>=25)),
            "largest_component_px":int(sizes.max()) if n else 0,
            "max_RGB_code_outside":int(d[region].max()) if region.any() else None}


def edge_widths(v):
    v=np.asarray(v,dtype=float)
    def start(t):
        if v[0]>=t:
            return None
        edge=np.flatnonzero((v[:-1]<t)&(v[1:]>=t))
        if not len(edge):
            return None
        n=int(edge[0])
        return n+(t-v[n])/(v[n+1]-v[n])
    f={str(p):start(p*255/100) for p in (10,20,50,80,90)}
    return {"crossings_px_from_outer_pixel_centre":f,
            "10_90_px":f["90"]-f["10"] if f["90"] is not None and f["10"] is not None else None,
            "20_80_px":f["80"]-f["20"] if f["80"] is not None and f["20"] is not None else None}


def slot_profiles(im):
    result={}
    for key,q in (("top",im),("bottom",im[::-1]),("left",im.swapaxes(0,1)),("right",im[:,::-1].swapaxes(0,1))):
        middle=q[:,q.shape[1]//4:3*q.shape[1]//4]
        a=np.median(middle[...,3],axis=1)
        L=np.median(rgb2lab(middle[...,:3])[...,0],axis=1)
        # A separate, scale-tracked bright-rim proxy, not the physical extent of the ink-free live well.
        n=q.shape[0]
        depths=np.arange(0,max(2,round(n*28/220)))
        bg=float(np.median(L[round(n*28/220):round(n*45/220)]))
        keep=depths[(L[depths]-bg>=10)&(a[depths]>=128)]
        result[key]={**edge_widths(a[:n//3]),"alpha_at_outer_pixel_median":float(a[0]),
                     "bright_rim_min_max_depth_px":None if not len(keep) else [int(keep[0]),int(keep[-1])],
                     "bright_rim_px_found":int(len(keep)),"dark_well_proxy_Lstar":bg}
    return result


def slot_control():
    a=np.full((48,48,4),[0,0,0,0],dtype=np.uint8)
    a[11:37,12:35]=[194,147,72,255]
    b=a.copy(); b[b[...,3]==0,:3]=[255,0,255]
    x=np.asarray(Image.fromarray(a).resize((32,32),FILTER))
    y=np.asarray(Image.fromarray(b).resize((32,32),FILTER))
    hidden=pixel_delta(x,y)
    must(hidden["equal_px"]==32*32,"premultiplied transparent RGB control")
    planted=np.zeros((32,32,4),dtype=np.uint8); planted[11:23,12:23]=[194,147,72,255]
    halo=planted.copy(); halo[2:7,4:9]=[0,250,0,255]
    p=planted[...,3]>0
    clean=comp_exterior(planted,planted,p,(52,46,40))
    h=comp_exterior(halo,planted,p,(52,46,40))
    sharp=edge_widths([0,0,255,255,255]); soft=edge_widths([0,0,51,102,153,204,255,255]); flat=edge_widths([135]*7)
    fj={"source_px":[48,48],"box_pt":[16,16],"laid_pt":[16,16],"note":"CSS object-fit: contain"}
    fr={"w_pt":16,"h_pt":16,"device_px_per_pt":2}
    ff=fit_size(fj,fr,[32,32],[48,48])
    caught=False
    try:
        fit_size(fj,fr,[31,32],[48,48])
    except ValueError:
        caught=True
    must(caught and clean["changed_outside_px"]==0 and h["largest_component_px"]==25 and h["components_ge25"]==1 and
         flat["10_90_px"] is None and flat["20_80_px"] is None and
         0<sharp["10_90_px"]<soft["10_90_px"] and 0<sharp["20_80_px"]<soft["20_80_px"],"slot controls")
    return {"hidden_colour_equal_px":hidden["equal_px"],"fit":ff,"wrong_fit_rejected":caught,
            "clean_exterior":clean,"planted_halo":h,"edge_sharp":sharp,"edge_soft":soft,"edge_flat":flat}


def slot_native_control(src):
    b=SLOT_BEFORE.read_bytes(); must(identity(b)==SLOT_BEFORE_ID,"held pre-recolour slot changed")
    with Image.open(io.BytesIO(b)) as dec:
        old=np.asarray(dec.convert("RGBA"))
    new=np.asarray(src)
    m=old[...,3]>20
    dist=ndi.distance_transform_edt(np.pad(m,1,constant_values=False))[1:-1,1:-1]
    band=m&(dist<=17)
    diff=np.any(old[...,:3]!=new[...,:3],axis=-1)
    alpha=int(np.sum(old[...,3]!=new[...,3]))
    count=int(diff.sum()); spill=int((diff&~band).sum())
    supported=int(band.sum())
    must(alpha==spill==0 and count==26586 and supported==28167,"Take 2 original alpha/rim recolour replay")
    return {"pre_recolour_sha256":SLOT_BEFORE_ID[1],"raster_px":[440,440],"alpha_changed_px":alpha,"RGB_changed_px":count,
            "within_17_px_artist_band":supported,"outside_artist_band_RGB_changed_px":spill,
            "basis":"Native recolour dependency check only; its 17 px artist band is not the 220px Take 1 7px screen or a C3 raw-ground verdict."}


def slot(src,im,j):
    got,out=whole_verify(src,im,j)
    must(j["kind"]=="piece" and src.size==(440,440),"slot source/part")
    out["fit"]=fit_size(j["fitted"],j["asked"],j["map"]["raster_px"],src.size)
    p=got[...,3]>=128
    out["exterior_vs_replay_synthetic_ground"]={
        "dark":comp_exterior(im,got,p,(23,20,16)),
        "light":comp_exterior(im,got,p,(191,178,162))}
    out["alpha_central_half_edge_diagnostic"]=slot_profiles(im)
    out["live_ground_and_well"]="UNKNOWN: scratch is not keyed raw or over its page ground/occluders; native locked fringe remains separate"
    return out


def scratch_stage(part):
    must(declaration_sha()==DECLARATION_ID,"pre-run declaration missing or changed")
    meta,rasters=bind()
    must((OUT/RECEIPT).read_text()==json.dumps(meta,indent=2)+"\n","bound record changed since declaration")
    controls={"declaration_sha256":DECLARATION_ID,"c10_synthetic":grain_proof()}
    if part=="panel.gold":
        controls["partition"]=panel_control()
        controls["seams"]=shared_seam_controls()
        run=panel
    elif part=="cap.trigger.wide":
        controls["ordered_ends"]=trigger_control()
        controls["seams"]=shared_seam_controls()
        run=trigger
    elif part=="bar.boss.dread.floor":
        controls["stretch_underlap"]=floor_control()
        controls["historical_donor_crop"]=donor_floor_control(next(s for j,r,s in rasters.values() if j["part"]==part))
        run=floor
    elif part=="slot.hud.final":
        controls["fit_edge_exterior"]=slot_control()
        controls["native_recolour_dependency"]=slot_native_control(next(s for j,r,s in rasters.values() if j["part"]==part))
        run=slot
    else:
        raise ValueError(f"not implemented: {part}")
    emit(OUT/f"{part}.controls.json",controls)
    cases={}
    for f,(j,r,s) in rasters.items():
        if j["part"]==part:
            cases[f]=run(s,r,j)
    emit(OUT/f"{part}.results.json",cases)
    print(json.dumps({f:{"replay":{k:v for k,v in c["replay"].items() if k!="off_by_two_or_more"},
                         "seams":len(c["seams"])} for f,c in cases.items()}))


def tsv(path):
    meta=json.loads((OUT/RECEIPT).read_text())
    fields=[
        "row_type","part","lay","scope","size_px","mode","bytes","encoded_sha256","rgba_sha256","json_bytes","json_sha256",
        "source_sha256","source_rgba_sha256","pixels_read","equal_px","one_code_px","any_one_code_px_including_larger",
        "two_or_more_px","max_code_delta","one_code_by_channel","max_by_channel","delta_channels_at_least_two",
        "seam_kind","axis","pair","across_half_open","reference_spans_half_open","excluded_boundaries","pair_solid_depths",
        "common_solid_depths","reference_pairs_per_depth","reference_pairs_total","c_num_dE","c_denom_dE","c_denom_state",
        "c_ratio","d_num_dE","d_denom_dE","d_denom_state","d_ratio","seam_p95_dE","seam_max_dE","per_depth_dE",
        "reading","details"]
    def cell(o):
        if o is None: return ""
        if isinstance(o,(list,dict,tuple)): return json.dumps(o,separators=(",",":"),ensure_ascii=False)
        if isinstance(o,float): return f"{o:.12g}"
        return o
    with path.open("w",newline="",encoding="utf-8") as f:
        wr=csv.DictWriter(f,fieldnames=fields,delimiter="\t",lineterminator="\n",restval="")
        wr.writeheader()
        def row(row_type,**kw):
            wr.writerow({k:cell(v) for k,v in dict(row_type=row_type,**kw).items()})
        row("archive",bytes=meta["archive_identity"][0],encoded_sha256=meta["archive_identity"][1],
            reading="21 stored members, CRC checked",details={"decoder":meta["decoder"],"numpy":meta["arrays"],
                 "readme_sha256":meta["readme_sha"],"mail_identity":meta["mail_identity"]})
        for member in meta["members"]:
            row("archive_member",scope=member)
        runs={}
        for part in SOURCES:
            controls=json.loads((OUT/f"{part}.controls.json").read_text())
            for name,v in controls.items():
                row("control",part=part,scope=name,details=v)
            runs.update(json.loads((OUT/f"{part}.results.json").read_text()))
        for name,c in meta["cases"].items():
            r=c["row"]; part=r["part"]; s=c.get("source",{})
            row("binding",part=part,lay=name,scope="native lossless WebP",size_px=r["size_px"],
                mode=c.get("mode"),bytes=r["bytes"],encoded_sha256=r["sha"],rgba_sha256=r["rgba_sha"],
                json_bytes=c["record_bytes"],json_sha256=c["record_sha"],source_sha256=s.get("sha"),
                source_rgba_sha256=s.get("rgba_sha"),reading="bound" if c["bound"] else f"not read: {c['reason']}",
                details={"source":s,"asked_pt":r["pt"],"px_per_pt":r["px_per_pt"],"riff_chunks":c.get("lossless_riff_chunks")})
            if not c["bound"]:
                continue
            z=runs[name]
            row("actual_branch",part=part,lay=name,reading=z["c10_gh"],
                details={k:v for k,v in z.items() if k not in ("replay","seam_free_replay","whole_run_replay","segment_replays","seams","c10_gh")})
            uses={"full lay":z["replay"],**z.get("segment_replays",{})}
            if "seam_free_replay" in z:
                uses["seam-free run"]=z["seam_free_replay"]
                uses["whole run"]=z["whole_run_replay"]
            for key,rep in uses.items():
                row("segment_replay",part=part,lay=name,scope=key,
                    pixels_read=rep["pixels_read"],equal_px=rep["equal_px"],one_code_px=rep["one_code_px"],
                    any_one_code_px_including_larger=rep["any_one_code_px_including_larger"],
                    two_or_more_px=rep["two_or_more_px"],max_code_delta=rep["max_code_delta"],
                    one_code_by_channel=rep["one_code_pixels_by_channel"],max_by_channel=rep["largest_by_channel"],
                    delta_channels_at_least_two=rep["off_by_two_or_more"],reading=rep["identity_screen"],
                    details=rep.get("box"))
            for u in z["seams"]:
                a,b=u["c"],u["d"]
                _,p95,mx=u["a_median_p95_max_dE"]
                row("seam",part=part,lay=name,scope=u["name"],seam_kind=u["kind"],axis=u["axis"],pair=u["pair"],
                    across_half_open=u["across"],reference_spans_half_open=u["refs"],excluded_boundaries=u["excluded_boundaries"],
                    pair_solid_depths=u["pair_support"],common_solid_depths=u["scored_depths"],
                    reference_pairs_per_depth=u["reference_pairs_per_depth"],reference_pairs_total=u["reference_pairs_total"],
                    c_num_dE=a["numerator_dE"],c_denom_dE=a["denominator_dE"],c_denom_state=a["denominator_word"],c_ratio=a["ratio"],
                    d_num_dE=b["numerator_dE"],d_denom_dE=b["denominator_dE"],d_denom_state=b["denominator_word"],d_ratio=b["ratio"],
                    seam_p95_dE=p95,seam_max_dE=mx,per_depth_dE=u["row_dE"],reading=u["screen"])


def main():
    global INBOX,OUT,TRACK,SLOT_BEFORE
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage",choices=["bind","scratch","table"])
    p.add_argument("part",nargs="?",choices=list(SOURCES))
    p.add_argument("--inbox",type=Path,default=INBOX)
    p.add_argument("--probes",type=Path,default=OUT)
    p.add_argument("--source",action="append",default=[],metavar="PART=PATH")
    p.add_argument("--track",type=Path,default=TRACK)
    p.add_argument("--slot-before",type=Path,default=SLOT_BEFORE)
    p.add_argument("--tsv",type=Path)
    args=p.parse_args()
    INBOX,OUT,TRACK,SLOT_BEFORE=args.inbox,args.probes,args.track,args.slot_before
    for source in args.source:
        part,value=source.split("=",1)
        must(part in SOURCES,f"unrecognized source part: {part}")
        SOURCES[part]=Path(value)
    if args.stage=="table":
        must(args.tsv is not None,"name a TSV output")
        tsv(args.tsv)
        return
    if args.stage=="scratch":
        must(args.part is not None,"name a scratch part")
        scratch_stage(args.part)
        return
    meta,_=bind()
    OUT.mkdir(parents=True,exist_ok=True)
    emit(OUT/RECEIPT,meta)
    print(json.dumps({f:(x["mode"],x["row"]["size_px"]) if x["bound"] else x["reason"] for f,x in meta["cases"].items()}))


if __name__=="__main__":
    main()
