#!/usr/bin/env python3
"""Root-only, REDRAW-60 B1–3. Read the bound packet only; do not run the collator."""
import argparse
from collections import Counter, defaultdict
import csv
from decimal import Decimal
import hashlib
import io
import json
import math
from pathlib import Path, PurePosixPath
import re
import tarfile

import numpy as np
from PIL import Image, features


ROOT = Path("/dev/shm/kba-matte/REDRAW-60")
PART1 = Path("/home/user/.perplexity/attachments/2962d73a2a4a49789622eb98d6f93ab6")
PART2 = Path("/home/user/.perplexity/attachments/e198083649be4de0bdde320ae66e10f4")
MAIL24 = Path("/home/user/.perplexity/attachments/810518c6ff4c44308a2bc02a33908add/mail_pp_dec1_2301.txt")
PREFIX = "KBA60 K-MEASURE second record at c48d045 "
ARCHIVES = [
    (1,"text files.tar.xz",738736,"3f381c48c2625d8ff5bfee792651669afb6060cbd76034d9f2df9f579b5e7089",12),
    (1,"cuts part 1 of 5.tar",3092480,"7a4a1c8159727542ef2a07dd2ad0c7570be98f1ddd05efc03fa0d3b31338c966",31),
    (1,"cuts part 2 of 5.tar",2273280,"71771138399182bff8259cd88892e5fbb83964c18173d48ae38e8e9d14e99cf4",4),
    (1,"cuts part 3 of 5.tar",3082240,"7f87d64a7a032fac760a2c53df93f7499e0e01f2e8da448c61dc2eb4123fd063",5),
    (1,"cuts part 4 of 5.tar",2969600,"a282bee07648b30ca428dc292b52fb4c0796d9788edb85776c12f3712c3984ac",19),
    (1,"cuts part 5 of 5.tar",2693120,"2639e47861324b6c2a754699a1ca79e1a4bffd7c85c7168b898701b13d8522f8",37),
    (2,"lays part 1 of 4.tar",3133440,"4899b885d2e4fa5d4142d2a53d2f6ebc92fc966f7aecd94c7045a0b47c1b413f",95),
    (2,"lays part 2 of 4.tar",3184640,"7b2a0038d1aa26c100e3918b5816f164bc8026f939e93124bf3e45ad5d9db842",69),
    (2,"lays part 3 of 4.tar",3031040,"1e3e46e13653a708bd63a95d454edcc39028714fc7e6138e7cc4942ef09d8c74",115),
    (2,"lays part 4 of 4.tar",757760,"ac178e128f6b7bcba0fe6f1db0f73effce513e39f7ed52dcca290ebb11658d2c",17),
]
OMIT = "not kept here: the call makes it again"
LK = "case: lay key (its seams stand in k_seams.tsv)"
TK = "lay key (its lay stands in k_lays.tsv)"
EXPORTS = [
    ("lay","the lay: kept here as","the lay: SHA-256 of the file","the lay: SHA-256 of its RGBA bytes","the lay: W by H px"),
    ("row_field","Way 3 control (row field): kept here as","Way 3 control: SHA-256 of the file","Way 3 control: SHA-256 of its RGBA bytes","Way 3 control: W by H px"),
    ("run","Way 3 run: kept here as","Way 3 run: SHA-256 of the file","Way 3 run: SHA-256 of its RGBA bytes","Way 3 run: W by H px"),
    ("grain","Way 3 grain: kept here as","Way 3 grain: SHA-256",None,"Way 3 grain: shape and type"),
]


def sha(b):
    return hashlib.sha256(b).hexdigest()


def short(v):
    if isinstance(v,(list,tuple,dict,bool)):
        return json.dumps(v,ensure_ascii=False,separators=(",",":"))
    return v


class Table:
    def __init__(self):
        self.rows=[]
        self.faults=[]

    def add(self,step,status,file,line,key,stated,seen,note="",fault=False):
        row=(step,status,file,line,key,stated,seen,note,"yes" if fault else "")
        self.rows.append(row)
        if fault: self.faults.append(row)

    def check(self,step,file,line,key,stated,seen,note=""):
        self.add(step,"MEASURED",file,line,key,stated,seen,note,stated!=seen)

    def write(self,path):
        with path.open("w",encoding="utf-8",newline="") as fp:
            w=csv.writer(fp,delimiter="\t",lineterminator="\n")
            w.writerow(("step","label","file","line","key","stated","observed","note","fault"))
            for row in self.rows: w.writerow(map(short,row))


def rows(src, name):
    with (src/name).open(encoding="utf-8",newline="") as fp:
        reader=csv.DictReader(fp,delimiter="\t")
        ans=[]
        for r in reader:
            if None in r or None in r.values(): raise ValueError(f"{name}:{reader.line_num}: broken row")
            r["_line"]=reader.line_num
            ans.append(r)
    return ans


def webp(b):
    with Image.open(io.BytesIO(b)) as im:
        if im.format != "WEBP" or im.n_frames != 1: raise ValueError("not a single WebP")
        a = np.array(im.convert("RGBA"))
    return a


def lossless(b):
    if b[:4]!=b"RIFF" or b[8:12]!=b"WEBP": return False
    j=12; chunks=[]
    while j+8<=len(b):
        n=int.from_bytes(b[j+4:j+8],"little")
        chunks.append(b[j:j+4]); j+=8+n+(n%2)
    return j==len(b) and chunks.count(b"VP8L")==1 and not ({b"VP8 ",b"ANIM",b"ANMF"} & set(chunks))


def wh(a):
    return [int(a.shape[1]),int(a.shape[0])]


def dims(s):
    return list(map(int,s.split(" by ")))


def boxcrop(a,b):
    x0,y0,x1,y1=b
    return a[y0:y1,x0:x1,:]


def group(rs, *fields):
    d=defaultdict(list)
    for r in rs: d[tuple(r[f] for f in fields)].append(r)
    return d


def one(rs, field):
    vals={r[field] for r in rs}
    if len(vals)!=1: raise ValueError(f"{field}: inconsistent matching rows {vals}")
    return next(iter(vals))


def bind(a,t):
    members={}
    for part,stem,nb,hs,nf in ARCHIVES:
        fn=PREFIX+stem
        b=({1:a.part1,2:a.part2}[part]/fn).read_bytes()
        info=[len(b),sha(b)]
        t.check("B1",fn,"","archive bytes and SHA-256",[nb,hs],info)
        if info!=[nb,hs]: raise ValueError("archive does not bind: "+fn)
        n=unpacked=0
        with tarfile.open(fileobj=io.BytesIO(b),mode="r:*") as fi:
            for m in fi:
                p=PurePosixPath(m.name)
                if not m.isfile() or p.is_absolute() or ".." in p.parts or p.as_posix()!=m.name or m.name in members:
                    raise ValueError(f"unsafe or duplicate archive member {m.name}")
                b2=fi.extractfile(m).read()
                f2=(a.source/m.name).read_bytes()
                if b2!=f2 or len(b2)!=m.size: raise ValueError(f"extracted bytes {m.name}")
                members[m.name]=f2
                t.add("B1","MEASURED",m.name,"","member byte identity in bound TAR",fn,
                      [len(f2),sha(f2)],"Archive bytes and unpacked bytes agree; source tree blob map not attached.")
                n+=1; unpacked+=len(f2)
        t.check("B1",fn,"","members",nf,n,f"{unpacked} B unpacked")
    t.check("B1","ten record archives","","packaged members and unpacked bytes",[404,49504870],
            [len(members),sum(map(len,members.values()))])
    t.add("B1","UNKNOWN","c48d04576347d6894879f053790d72595a2ba8e2","","direct tree blob comparison",None,None,
          "STATED in hand-over; no independent tree ledger or Git operation. Archive identities pinned by root.")
    for fn,count,h in [("mail_pp_dec2_0205.txt",3683,"cf702839de0dfd4b786e5129c2539b31f30d8ed96aa3ce24700d0cf5cd8a6922"),
                       ("mail_pp_dec2_0213.txt",2929,"973852ee9776c866f06484c70cfa169b0c25db471dba75b1c28fb05202473fb5")]:
        b=(a.part1/fn).read_bytes()
        t.check("B1",fn,"","whole mail, bytes and SHA-256",[count,h],[len(b),sha(b)])
    return members


def check_cuts(t,ms,ks,ls,by_lay,md):
    raster=rows(ks,"rasters.tsv")
    rby={r["kept here as"]:r for r in raster}
    t.check("B2","rasters.tsv","all","rows, unique paths, file bytes",[76,76,37147862],
            [len(raster),len(rby),sum(int(r["bytes"]) for r in raster)])
    rused=set()
    cuts=[n for n in ms if n.startswith("cuts/")]
    refs=group([r for r in ls if r["case: cut"].startswith("cuts/")],"case: cut")
    t.check("B2","K-MEASURE.md","12","case cut count",85,len(refs))
    for (fn,),rr in refs.items():
        b=ms[fn]; im=webp(b)
        rect=list(map(int,one(rr,"case: cut rect in the picture, px").split()))
        expected=[rect[2]-rect[0],rect[3]-rect[1]]
        tb=[r["_line"] for r in rr]
        t.check("B2","k_measure.tsv",tb,fn+" SHA-256 and crop size",
                [one(rr,"case: cut sha256"),expected,True],[sha(b),wh(im),lossless(b)],
                f"Half-open source crop {rect}; {len(b)} encoded B; parent raster pixels not sent.")
        name=one(rr,"case: picture kept here as"); rused.add(name); parent=rby[name]
        t.check("B2","rasters.tsv",parent["_line"],fn+" parent ledger",
                [parent["picture (from the top of dk_compose)"],parent["md5"],parent["sha256"],parent["bytes"]],
                [one(rr,k) for k in ("case: picture","case: picture md5","case: picture sha256","case: picture bytes")])
    t.check("B2","rasters.tsv","all","case-ledger coverage",sorted(rused),sorted(rby))
    dfolds={}
    for line,s in enumerate(md,1):
        m=re.search(r"`(cuts/fold_on_the_lay__[^\x60]+)`, px (\d+) to (\d+) by (\d+) to (\d+) of the lay",s)
        if not m: continue
        fn=m[1]; x0,x1,y0,y1=map(int,m.groups()[1:])
        stem=fn.split("__")[2:]
        # A stem can carry option suffixes (e.g. __band12.794).
        stem="__".join(stem).removesuffix(".webp")
        r=by_lay[stem]; j=json.loads(ms["lays/"+stem+".lay.json"])
        lay=webp(ms["lays/"+j["lay"]["file"]])
        first=next(x for x in j["map"]["seams"] if "mirror" in x["what"])
        at=first["at"]; w,h=wh(lay)
        start,stop=math.floor(at)-24,math.ceil(at)+24
        ac=first.get("across")
        if first["axis"]=="x":
            ylo,yhi=ac or [0,h]; derived=[max(0,start),ylo,min(w,stop),yhi]
        else:
            xlo,xhi=ac or [0,w]; derived=[xlo,max(0,start),xhi,min(h,stop)]
        crop=boxcrop(lay,derived); b=ms[fn]; actual=webp(b)
        t.check("B2","K-MEASURE.md",line,fn+" box, size and VP8L",
                [derived,wh(crop),True],[[x0,y0,x1,y1],wh(actual),lossless(b)],
                f"Independent decoded crop; encoded {len(b)} B, SHA-256 {sha(b)}. No declared encoded fold SHA-256.")
        delta=np.abs(crop.astype(np.int16)-actual)
        change=delta.max(axis=2)>0
        maxd=int(delta.max()); n_changed=int(change.sum())
        n_visible=int((change & ((crop[...,3]>0) | (actual[...,3]>0))).sum())
        n_alpha=int(np.count_nonzero(delta[...,3]))
        if n_changed:
            y,x,c=map(int,np.argwhere(delta==maxd)[0])
            with io.BytesIO() as bm0, io.BytesIO() as bm1:
                Image.fromarray(crop).save(bm0,"WEBP",lossless=True,quality=80,method=4)
                Image.fromarray(crop).save(bm1,"WEBP",lossless=True,quality=80,method=4,exact=True)
                t.add("B2","MEASURED","K-MEASURE.md",line,fn+" fold export vs exact parent RGBA",
                      sha(crop.tobytes()),sha(actual.tobytes()),
                      f"{n_changed} changed px, {n_visible} visible, {n_alpha} alpha; "
                      f"max {maxd} {'RGBA'[c]} at local ({x},{y}), parent ({x+derived[0]},{y+derived[1]}), "
                      f"{crop[y,x].tolist()} to {actual[y,x].tolist()}. "
                      f"Default encoder repeats file exactly: {bm0.getvalue()==b}; exact=True preserves RGBA: {np.array_equal(webp(bm1.getvalue()),crop)}.",
                      fault=True)
        else:
            t.check("B2","K-MEASURE.md",line,fn+" exact parent RGBA",
                    sha(crop.tobytes()),sha(actual.tobytes()))
        mhash=re.search(r"\.lay\.webp`, SHA-256 `([a-f0-9]+)`",s)
        t.check("B2","K-MEASURE.md",line,"parent lay SHA-256 prefix",mhash[1],r["the lay: SHA-256 of the file"][:len(mhash[1])])
        dfolds[fn]=stem
    t.check("B2","cuts/","all","scope and union",[96,85,11,[]],
            [len(cuts),len(refs),len(dfolds),sorted(set(cuts)^(set(dfolds)|{n for (n,) in refs}))])
    no=[]
    for line,s in enumerate(md,1):
        if "Cut: none, the element lies outside the picture." not in s: continue
        name=re.search(r"`(research/round7/lead/farm/r3/layouts/[^\x60]+)`, element `([^\x60]+)`",s)
        rr=[r for r in ls if r["case: layout file"]==name[1] and r["case: element"]==name[2] and
            r["case: cut"]=="none: the element lies outside the picture"]
        keys=sorted({r[LK] for r in rr})
        if not keys:
            rr=[r for r in ls if r["case: layout file"]==name[1] and r["case: element"]==name[2] and "outside the picture" in r["case: cut"]]
            keys=sorted({r[LK] for r in rr})
        if len(keys)!=1: raise ValueError(f"missing explicit cut omission binding {line} {keys}")
        w,h=dims(one(rr,"shape px")); k=Decimal(one(rr,"device scale, px per pt"))
        x,y,W,H=[Decimal(one(rr,col))*k for col in ("case: origin x pt","case: origin y pt","case: drawn W pt","case: drawn H pt")]
        padded=[math.floor(x)-12,math.floor(y)-12,math.ceil(x+W)+12,math.ceil(y+H)+12]
        empty=min(w,padded[2])<=max(0,padded[0]) or min(h,padded[3])<=max(0,padded[1])
        t.check("B2","K-MEASURE.md",line,"outside even with 12 px pad",True,empty,
                f"{keys[0]}, padded {padded} vs canvas {w}×{h}")
        no.extend(keys)
    t.check("B2","K-MEASURE.md",1026,"four unmade cut groups",4,len(set(no)))
    return set(no)


def check_lays(t,ms,ls,by_lay,cut_keys,no):
    maps={n:n for n in ms if n.endswith(".lay.json")}
    read_map={}
    kept=set()
    c=Counter()
    for r in ls:
        k=r["lay key"]; stem=r["files, stem"]; line=r["_line"]; fn="lays/"+stem+".lay.json"
        jj=read_map[k]=json.loads(ms[fn]) if fn in maps else None
        if jj:
            kept.add(fn); c["json"]+=1
            a0=jj["asked"]
            t.check("B2","k_lays.tsv",line,fn+" kind, part and call extent/density",
                    [r["kind"],r["piece (id in the tool)"],*map(float,(r["laid W pt"],r["laid H pt"],r["device scale, px per pt"]))],
                    [jj["kind"],jj["part"],a0["w_pt"],a0["h_pt"],a0["device_px_per_pt"]])
            if not jj.get("lay"): c["no_raster_json"]+=1
            source=jj["source"]; tools=jj["tool"]
            t.check("B2","k_lays.tsv",line,fn+" kit and tool SHA-256",
                    [source.get("sha256",""),*[tools[x+"_sha256"] for x in ("compose_py","lay_py","parts_json")]],
                    [r[i] for i in ("kit picture SHA-256","compose.py SHA-256","lay.py SHA-256","parts.json SHA-256")])
        for sub,path_f,hash_f,rgba_f,dim_f in EXPORTS:
            path=r[path_f]
            if path in ("",OMIT): continue
            if path not in ms or not jj: raise ValueError(f"declared kept raster missing {line} {path}")
            b=ms[path]; kept.add(path); c[sub]+=1
            if sub=="lay": spec=jj["lay"]
            else: spec=next(s["files"][sub] for s in jj["map"]["segments"] if "files" in s)
            t.check("B2","k_lays.tsv",line,path+" encoded hash/table and JSON",
                    [r[hash_f],Path(path).name,sha(b)],[sha(b),spec["file"],spec["sha256"]],
                    f"{len(b)} encoded B; archived bytes bind.")
            if rgba_f:
                im=webp(b); ch=sha(im.tobytes())
                t.check("B2","k_lays.tsv",line,path+" RGBA/hash and pixel size",
                        [r[rgba_f],dims(r[dim_f]),spec["sha256_of_the_rgba_bytes"],spec["size_px"],True],
                        [ch,wh(im),ch,wh(im),lossless(b)])
            else:
                arr=np.load(io.BytesIO(b),allow_pickle=False)
                term=" by ".join(map(str,arr.shape))+" "+str(arr.dtype)
                t.check("B2","k_lays.tsv",line,path+" NPY shape/dtype and finite",
                        [r[dim_f],spec["shape"],spec["dtype"],True],[term,list(arr.shape),str(arr.dtype),bool(np.isfinite(arr).all())])
    t.check("B2","K-MEASURE.md","16,54,58; Mail 28","kept export types",
            {"json":143,"no_raster_json":20,"lay":123,"row_field":10,"run":10,"grain":10},dict(c))
    t.check("B2","lays/","all","member coverage",sorted(kept),sorted(n for n in ms if n.startswith("lays/")))
    protected=set(k for k,v in read_map.items() if v is not None)
    case_plus=cut_keys|no
    got=[len(cut_keys),len(case_plus),len(protected-cut_keys),len(protected-case_plus),len(case_plus-protected)]
    t.add("B2","MEASURED","K-MEASURE.md","58; K-ANSWERS-KBA55.md:46","case-with-cut cohort and ties",89,got,
          f"85 with actual cuts; 4 selected outside the canvas and cut was not made. 89 planned-cut lays kept; 54 additional tie lays. The code at k_measure.py:1181–84,1191–94 uses planned-cut records whether or not a cut file was written. Files are not missing.",fault=got!=[89,89,54,54,0])
    return read_map,c


def iv(s):
    return [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?",s)]


def seam_checks(t,ks,md,by_lay,js):
    seams=rows(ks,"k_seams.tsv"); ref=rows(ks,"k_lay_seams.tsv")
    refs={(r["lay key"],int(r["line"])):r for r in ref}
    rset=set(refs); hit=set(); n_mode=Counter(); Max=0.0; worst=None
    for s in seams:
        if s["join or mirror (left out of every baseline)"]=="no": continue
        k=s["lay key"]; line=s["_line"]; pos=s["position on the laid raster (arithmetic)"]; nums=iv(pos)
        shown=s["the boundary pixel pair as the tool lays it"]
        match=re.search(r"\(lines ([0-9, ]+) of this lay in `k_lay_seams.tsv`\)$",shown)
        if not match:
            t.check("B2","k_seams.tsv",line,"seam counterpart","tool seam indices",None); continue
        ids=[int(p) for p in match[1].split(", ")]
        for i in ids:
            r=refs[k,i]; hit.add((k,i))
            if r["axis"]!=s["axis"]:
                t.check("B2","k_seams.tsv",line,"same axis",s["axis"],r["axis"])
            if "middle of column" in pos:
                expect=[nums[1]+1]; got=iv(r["at"]); n_mode["half-pixel exceptions"]+=1
            elif "fade the tool gives in px of its strip" in shown:
                rec=js[k]
                if rec:
                    sg=next(d for d in rec["map"]["segments"] if d.get("laid_px_per_strip_px") and d.get("what")=="run")
                    span=rec["map"]["seams"][i-1]["strip_span"]
                    got=[sg["x"][0]+u*sg["laid_px_per_strip_px"] for u in span]
                else:
                    ma=re.search(r"\[([\d.]+), ([\d.]+)\); at its `laid_px_per_strip_px` ([\d.]+) from x ([\d.]+)",shown)
                    lo,hi,scale,x=map(float,ma.groups()); got=[x+u*scale for u in (lo,hi)]
                expect=nums; n_mode["unit-strip projection"]+=1
            else:
                expect=nums; got=iv(r["span"] if len(nums)==2 else r["at"])
                n_mode["direct position"]+=1
            dx=max((abs(x-y) for x,y in zip(expect,got)),default=float("inf")) if len(expect)==len(got) else float("inf")
            if dx>Max: Max=dx; worst=(line,r["_line"],expect,got)
            if dx>=.006: t.check("B2","k_seams.tsv",line,"rounded positions within tolerance",True,False,str((k,i,expect,got,dx)))
    t.check("B2","K-MEASURE.md","13,16,63","arithmetic rows, lay keys and joins/mirrors; tool lines and coverage",
            [6193,896,5600,9604,9604,0],[len(seams),len({r["lay key"] for r in seams}),
             sum(r["join or mirror (left out of every baseline)"] in ("join","mirror") for r in seams),len(ref),len(hit),len(rset-hit)],
            f"Counterpart modes {dict(n_mode)}; max position residual on displayed precision {Max:.9g}px at (arithmetic line, tool line, axes positions) {worst}. This is arithmetic, not page evidence.")
    return dict(modes=n_mode,max_error_px=Max,worst=worst)


def answer_rows(t):
    # Read-through supplement: these are judgments of completeness, not of artwork.
    cases=[
        (1,"answered in part","K-ANSWERS-KBA55.md:14–32; Mail 28:1","Counted round 2/3 universes and table scope supplied; exact membership behind the earlier 3,774 is UNKNOWN."),
        (2,"answered in part","Mail 24:6; k_measure.tsv kit columns","Installed ids and hashes are bound by the snapshot; root's standing-take / comparison-only mapping is not the planner's ruling to make."),
        (3,"answered in part","K-ANSWERS-KBA55.md:40–48","Calls, hashes and source boxes label the supported lays; missing exact unretained output bytes and browser-only piece rasters are not supplied as pixels. Eight C8 source boxes can be cut from an exact matching source, not approved for a different take."),
        (4,"answered in part","K-ANSWERS-KBA55.md:56–117","Native upper source endpoints supplied, and installed evolved t5 described; no supported ruled endpoint pair on standing evolved t1."),
        (5,"answered in part","K-ANSWERS-KBA55.md:123–139; laid_larger.tsv","Six current phone cells, ties and distinct pill ids supplied; old 82×33 is superseded, not bound as a round-3 draw, by the new 96×33 @150% sideways K30 greatest-height row."),
        (6,"answered in part","K-ANSWERS-KBA55.md:147–284; k_holders.tsv","Geometric holders, HUD/Pause bounds and plaque names/base boxes are supplied; actual visible coverage remains incomplete: some ties have no whole holder, the paused Escape case has two later overlaps, and no Defeat bar id/bounds are supplied."),
        (7,"answered","K-ANSWERS-KBA55.md:286–409; k_lays.tsv","Longest horizontal and vertical rails by real lay, interior overrides and ties, repeat recipe groups and sampler reference; this is a report from its layout universe, not a local rerender."),
        (8,"answered","Mail 24:6; Mail 26:4","Proposal: own widest case of each kind; fold decides by the independent eye, separate nonjudging step where it has a whole-px pair; two ends of widest cross-fade use (c)/(d). Frozen C9 unchanged."),
        (9,"answered in part","Mail 24:6; Mail 26:3,5; k_lays.tsv","Comparisons ruled as proposal, with first ten complete material triples; unkept cases still require replay inputs/bytes. No separate run slow-change statistic invented."),
    ]
    for n,v,ref,note in cases:
        t.add("B3","STATED" if n in (2,7,8,9) else "MEASURED",ref,"",f"question {n}",None,v,note)
    t.add("B3","STATED","K20 ORDER.md",42,"socket provenance",None,"seal sits over the TOP CENTRE in UI59-1_m4; underlying structure not shown",
          "KIT-PARTS.md:121 calls for a socket and a plain top rail; take-1 handover lines 44,62 describe no top interruption. UNKNOWN: structural socket in either standing t1 or laid t5. Separate seal is not a painted socket.")
    t.add("B3","UNKNOWN","K-ANSWERS-KBA55.md",18,"exact membership of 3,774",None,None,
          "STATED: library builder's count without render, 50 modules, stamp 5:35 PM MT Dec 1, via p190/TO-marks_kit_rows_writer.md and reused in p192 order; neither record uses it as denominator.")


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source",type=Path,default=ROOT/"source")
    p.add_argument("--part1",type=Path,default=PART1)
    p.add_argument("--part2",type=Path,default=PART2)
    p.add_argument("--out",type=Path,default=ROOT/"B1-3")
    a=p.parse_args()
    t=Table()
    ms=bind(a,t)
    md=ms["K-MEASURE.md"].decode().splitlines()
    meas=rows(a.source,"k_measure.tsv"); lays=rows(a.source,"k_lays.tsv"); ties=rows(a.source,"k_ties.tsv")
    holders=rows(a.source,"k_holders.tsv"); larger=rows(a.source,"laid_larger.tsv"); panels=rows(a.source,"sizes_panel.gold.tsv")
    real=[r for r in meas if r["bound pt"]]; empty=[r for r in meas if not r["bound pt"]]
    d=group(meas,"row key"); by_lay={r["files, stem"]:r for r in lays}
    by_key={r["lay key"]:r for r in lays}
    t.check("B2","K-MEASURE.md",10,"measure rows, cells, nonempty cells, empty cells, case rows",
            [1404,396,336,60,1344],[len(meas),len(d),len(group(real,"row key")),len(group(empty,"row key")),len(real)])
    t.check("B2","K-MEASURE.md","54,61,1020","lay types; no-draw IDs",
            [896,896,{"frame":500,"plate":282,"piece":114},5,782],
            [len(lays),len(by_lay),dict(Counter(r["kind"] for r in lays)),len(group(empty,"id in the tool")),
             sum(r["the map laid a second time (lay.py)"].startswith("the same") for r in lays)])
    t.check("B2","K-MEASURE.md","11,14,17; K-ANSWERS-KBA55.md:149","ties, larger, panel, panel layout keys, holders",
            [53773,70,195,177,112],[len(ties),len(larger),len(panels),len(group(panels,"layout file")),len(holders)])
    cells=group(real,"row key","bound")
    seties=group(ties,"row key","bound")
    tn=0
    for k,tm in seties.items():
        r,=cells[k]; named=[u for u in tm if u["named in k_measure.tsv"]=="yes"]
        tn+=len(named)
        k0=int(r["device scale, px per pt"])
        expected=[r[x] for x in ("case: drawn W pt","case: drawn H pt","case: raster W px","case: raster H px",
                                 "case: origin x pt","case: origin y pt","case: module","case: moment","case: layout file","text_scale","case: element",LK)]
        got=[[u[x] for x in ("drawn W pt","drawn H pt","raster W px","raster H px",
                            "origin x pt","origin y pt","module","moment","layout file","text_scale","element",TK)] for u in named]
        if got!=[expected]:
            t.check("B2","k_ties.tsv",[u["_line"] for u in named],"named case tuple",[expected],got,str(k))
        if (len(tm),len({u["layout file"] for u in tm}))!=(int(r["cases that tie at this bound"]),int(r["layouts they are in"])):
            t.check("B2","k_measure.tsv",r["_line"],"ties and layouts tied",
                    [int(r["cases that tie at this bound"]),int(r["layouts they are in"])],[len(tm),len({u["layout file"] for u in tm})])
        for u in tm:
            axis="H" if "height" in k[1] else "W"
            if u[TK] not in by_key or Decimal(u["drawn "+axis+" pt"])!=Decimal(r["bound pt"]) or u["bound pt"]!=r["bound pt"]:
                t.check("B2","k_ties.tsv",u["_line"],"bound pt and existing lay key",True,False,str(k))
    t.check("B2","k_ties.tsv","all","one named draw for each case and complete grouping",
            [1344,1344,[]],[tn,len(seties),sorted(set(seties)^set(cells))])
    rr=group(real,LK); tr=group(ties,TK)
    for k,r in by_key.items():
        c=len(rr.get((k,),())); q=len(tr.get((k,),()))
        if [c,q] != [int(r["cases of k_measure.tsv with this lay"]),int(r["draws that tie at a bound with this lay (lines of k_ties.tsv)"])]:
            t.check("B2","k_lays.tsv",r["_line"],"K cases and tie counts by lay", [c,q],
                    [int(r["cases of k_measure.tsv with this lay"]),int(r["draws that tie at a bound with this lay (lines of k_ties.tsv)"])])
    t.check("B2","k_lays.tsv","all","lay keys by case and tie only",[523,373,[]],[len(rr),len(by_key)-len(rr),sorted({k[0] for k in rr|tr}-set(by_key))])
    no=check_cuts(t,ms,a.source,meas,by_lay,md)
    cut_keys={r[LK] for r in meas if r["case: cut"].startswith("cuts/")}
    js,c=check_lays(t,ms,lays,by_lay,cut_keys,no)
    seams=seam_checks(t,a.source,md,by_lay,js)
    for r in meas:
        if r["case: cut"].startswith("cuts/K17_bar.escape.track.track_least_w__"):
            t.add("B3","MEASURED","k_measure.tsv",r["_line"],"paused Escape cut, nominal placement only",
                  [r[LK],r["case: cut"]],r["case: what stands between the lay and a reading of it on the composed picture (from the layout)"],
                  "No actual composed visibility verdict.")
    t.add("B2","STATED","K-MEASURE.md","33–40","farm population",3841,
          "four non-round level_up/look_heaviest_hand sets listed, 0 box-only",
          "No full farm layout/measure inventory attached, so independent membership/population UNKNOWN.")
    t.add("B2","UNKNOWN","rasters.tsv","all","composed picture bytes and case crop comparison",76,None,
          "76 ledger cross-binds only, zero parent binaries inspected. No figure from composed pixels.")
    t.add("B1","MEASURED","packet","all","complete member/byte total including named unsent", [480,86652732],
          [len(ms)+76,sum(map(len,ms.values()))+37147862],"404 inspected; 76 are counted from the bound ledger, not inspected.")
    m24=MAIL24.read_bytes()
    t.add("B3","MEASURED",MAIL24.name,"6","held Mail 24 identity",None,[len(m24),sha(m24)],"Read the whole held written mail.")
    answer_rows(t)
    a.out.mkdir(parents=True,exist_ok=True)
    t.write(a.out/"KBA-REDRAW-60 ROOT ONLY B1-3.tsv")
    print(json.dumps({"fault_count":len(t.faults),"faults":t.faults[:100],"seams":seams,"lays":c,"rows":len(t.rows),
                      "Pillow":Image.__version__,"libwebp":features.version("webp")},indent=2,ensure_ascii=False))


if __name__=="__main__":
    main()
