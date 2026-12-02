#!/usr/bin/env python3
"""Root-only KBA-REDRAW-59: bind and audit second scratch records. No artwork writes."""
import argparse
import csv
from decimal import Decimal as D, ROUND_FLOOR, ROUND_CEILING
import hashlib
import importlib.util
import io
import json
import math
from pathlib import Path
import re
import sys
import zipfile

import numpy as np
from PIL import Image, features
from scipy import ndimage as ndi


ROOT=Path("/home/user/workspace")
A1=Path("/home/user/.perplexity/attachments/e3197bae5075495b845df43f2a52b995")
A2=Path("/home/user/.perplexity/attachments/9a24cb06c3954ebba6e330524a5db6b8")
N1="Rouge lite Game - Round 7 Compose Scratch Lays Release 6 at 7c40ba59 - 21 files.zip"
N2="Rouge lite Game - Round 7 Compose Scratch Lays Release 6 Records With Cases at fd26dcc9 - 19 files.zip"
ZIP1=(2044354,"2ff117b04437b647a88cd2a291768a38636b623b81f092450268da537f747f8e")
ZIP2=(267529,"a28a934174a4efdd8c156222dd501a801b3f85651dbd89b47c5b800f86b41672")
MAIL2=(3671,"ea16efbd2d7e42caec8ecdd5c2402b9dfb69103f171568116fc455c10bf1d3d5")
FILES=(1897,"0507ace357b46c9b2b78c3253cf782e751d920293781f65f29d66f6d7f2e15ff")
KROOT=Path("/dev/shm/kba-matte/REDRAW-55/source")
KTIES="a69d91cd2b20d8eeebb785d2a113d24f8d9af7814607a9d75b9592251270ae24"
KSIZES="3a068050a46e7df0eac5486f3e9f167504e1cee578ae8f926631b5752cb12a1b"
DREAD=Path("/home/user/.perplexity/attachments/0d28e61da66648cbbba69dd1347cf847/bar.boss.dread.png")
DREAD_ID=(86315,"30c2fe26d5f58f937a5f7bd56b6ae5c4da61d2fe373d6638e4d8532765677681")
SOURCES={
    "panel.gold": Path("/dev/shm/kba-matte/REDRAW-52/C/Rouge lite Game - Round 7 Kit Panel Gold Take C Card Cleaned Cut - 1283x861.png"),
    "cap.trigger.wide": Path("/dev/shm/kba-matte/REDRAW-54/job2/Rouge lite Game - Round 7 Kit Trigger Cap With A Plain Run Take 1 Cut - 1405x462.png"),
    "bar.boss.dread.floor": Path("/dev/shm/kba-matte/REDRAW-53/job2/Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut From The Track Floor - 1909x38.png"),
    "slot.hud.final": Path("/home/user/.perplexity/attachments/eff4664fe073479fa0929be3d5fa765e/Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Gold Rim At Twice The Landed Size - 440x440.png"),
}
PANEL_KNOWN={}
DENSITY={"computer":1,"ipad":2,"upright_phone":3,"sideways_phone":3}
MISSING="<absent>"


def must(ok,msg):
    if not ok: raise ValueError(msg)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def identity(b):
    return len(b),sha(b)


def bytes_for(path,expected):
    b=path.read_bytes()
    must(identity(b)==expected,f"unexpected bytes or hash: {path.name}")
    return b


def json_exact(b):
    def object_pairs(kv):
        ans={}
        for k,v in kv:
            must(k not in ans,f"duplicate JSON key {k}")
            ans[k]=v
        return ans
    return json.loads(b,parse_float=D,object_pairs_hook=object_pairs)


def native(v):
    if isinstance(v,D):
        return int(v) if v==v.to_integral_value() else float(v)
    if isinstance(v,np.generic):
        return v.item()
    if isinstance(v,dict):
        return {k:native(p) for k,p in v.items()}
    if isinstance(v,(list,tuple)):
        return [native(i) for i in v]
    return v


def cmp_types(a,b):
    if isinstance(a,bool) or isinstance(b,bool):
        return type(a)==type(b) and a==b
    if isinstance(a,(int,D,float)) and isinstance(b,(int,D,float)):
        return D(str(a))==D(str(b))
    return a==b


def changes(a,b,start="",approx=False):
    """Structural differences. For geometry/ratios independently derived, use a small rounding tolerance only for floats."""
    if isinstance(a,dict) and isinstance(b,dict):
        for k in sorted(a.keys()|b.keys()):
            p=f"{start}.{k}" if start else k
            yield from changes(a.get(k,MISSING),b.get(k,MISSING),p,approx)
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        for n,(x,y) in enumerate(zip(a,b)):
            yield from changes(x,y,f"{start}[{n}]",approx)
    elif approx and isinstance(a,(float,D)) and isinstance(b,(float,D)) and math.isclose(a,b,abs_tol=1e-14,rel_tol=1e-14):
        return
    elif not cmp_types(a,b):
        yield start,a,b


class Table:
    def __init__(self):
        self.rows=[]
        self.faults=[]

    def add(self,step,status,file,key,record=None,measured=None,px=None,note=""):
        row=dict(step=step,status=status,file=file,key=key,record=native(record),measured=native(measured),px=native(px),note=note)
        self.rows.append(row)
        if status=="FAULT": self.faults.append(row)

    def compare(self,step,f,key,record,calc,px=None,note="",approx=False):
        ds=list(changes(record,calc,key,approx))
        if ds:
            for k,rec,v in ds:
                self.add(step,"FAULT",f,k,rec,v,px,note)
        else:
            self.add(step,"MEASURED",f,key,record,calc,px,note)
        return not ds

    def write(self,p):
        with p.open("w",newline="",encoding="utf-8") as f:
            w=csv.DictWriter(f,fieldnames=("step","status","file","key","record","measured","px","note"),delimiter="\t",lineterminator="\n")
            w.writeheader()
            for row in self.rows:
                w.writerow({k:json.dumps(v,ensure_ascii=False,separators=(",",":")) if isinstance(v,(dict,list)) else v for k,v in row.items()})


def decode_png(b):
    with Image.open(io.BytesIO(b)) as i:
        must(i.format=="PNG","cut not PNG")
        return i.convert("RGBA")


def bind(a1,a2,table):
    a=bytes_for(a1/N1,ZIP1)
    b=bytes_for(a2/N2,ZIP2)
    bytes_for(a2/"mail_pp_dec2_0201.txt",MAIL2)
    table.add(1,"MEASURED",N2,"archive",ZIP2,identity(b),note="No raster is in this attachment.")
    table.add(1,"MEASURED","mail_pp_dec2_0201.txt","bytes and SHA-256",MAIL2,MAIL2,note="Mail 27 read whole.")
    with zipfile.ZipFile(io.BytesIO(a)) as o, zipfile.ZipFile(io.BytesIO(b)) as n:
        names=n.namelist()
        must(len(names)==len(set(names))==19 and n.testzip() is None,"new archive count/CRC")
        must(all(i.compress_type==zipfile.ZIP_STORED for i in n.infolist()),"new archive members not store-only")
        must(len(o.namelist())==21 and o.testzip() is None,"old archive count/CRC")
        ft=n.read("FILES.tsv")
        must(identity(ft)==FILES,"FILES.tsv itself changed")
        manifest=list(csv.DictReader(io.StringIO(ft.decode()),delimiter="\t"))
        listed={r["file"] for r in manifest}
        must(len(manifest)==len(listed)==17 and set(names)-listed=={"FILES.tsv","README.md"},"manifest coverage")
        for row in manifest:
            f=row["file"]
            got=identity(n.read(f))
            must(got==(int(row["bytes"]),row["sha256"]),f"FILES.tsv mismatch: {f}")
            table.add(1,"MEASURED",f,"member bytes and SHA-256",[int(row["bytes"]),row["sha256"]],got,note="Matches FILES.tsv.")
        table.add(1,"MEASURED","FILES.tsv","own bytes and SHA-256",FILES,identity(ft),note="No self row, per manifest scope.")
        readme=n.read("README.md"); old_readme=o.read("README.md")
        a_prefix=readme.split(b"\n## Second commit:")[0].rstrip()
        b_prefix=old_readme.split(b"\n## What is not here yet")[0].rstrip()
        must(a_prefix==b_prefix,"README carried raster/source table changed")
        table.add(1,"MEASURED","README.md","own bytes and SHA-256",None,identity(readme),note="Excluded by FILES.tsv scope; bound by ZIP. Original raster/source ledger carried byte-for-byte before the replacement closing section.")
        ns={f for f in names if f.endswith(".lay.json")}
        must(len(ns)==10 and ns=={f for f in o.namelist() if f.endswith(".lay.json")},"matched record sets")
        layouts={f:n.read(f) for f in names if f.startswith("layouts/")}
        fields=n.read("FIELDS.md").decode().splitlines()
        old,new,rasters,sources,delta={},{},{},{},{}
        for f in sorted(ns):
            seq=o.read(f),n.read(f)
            p,q=map(json_exact,seq)
            bfile=f.replace(".lay.json",".lay.webp")
            art=o.read(bfile)
            with Image.open(io.BytesIO(art)) as im:
                mode=im.mode
                must(im.format=="WEBP" and im.n_frames==1,"bad held WebP")
                raster=im.convert("RGBA")
            ink=SOURCES[q["part"]].read_bytes()
            src=decode_png(ink)
            expected=[bfile,sha(art),sha(raster.tobytes()),list(raster.size)]
            same_src=[sha(ink),sha(src.tobytes()),list(src.size)]
            must([p["lay"]["file"],p["lay"]["sha256"],p["lay"]["sha256_of_the_rgba_bytes"],p["lay"]["size_px"]]==expected,
                 f"prior record does not bind: {f}")
            must([p["source"]["sha256"],p["source"]["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"],p["source"]["size_px"]]==same_src,
                 f"prior source does not bind: {f}")
            table.compare(1,f,"lay name, encoded SHA-256, canonical RGBA SHA-256 and size",
                          [q["lay"]["file"],q["lay"]["sha256"],q["lay"]["sha256_of_the_rgba_bytes"],q["lay"]["size_px"]],
                          expected,list(raster.size),f"Encoded mode {mode}. Pillow {Image.__version__}, libwebp {features.version('webp')}.")
            table.compare(1,f,"source encoded SHA-256, canonical RGBA SHA-256 and size",
                          [q["source"]["sha256"],q["source"]["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"],q["source"]["size_px"]],
                          same_src,list(src.size),SOURCES[q["part"]].name)
            table.add(1,"MEASURED",f,"old/new record identities",[identity(v) for v in seq],
                      {"added_keys":sorted(q.keys()-p.keys()),"removed_keys":sorted(p.keys()-q.keys())},list(raster.size))
            old[f],new[f],rasters[f],sources[f]=p,q,np.array(raster),src
            d={}
            for k in sorted(p.keys()|(q.keys()-{"made_from","cases","support"})):
                a1v,b1v=p.get(k,MISSING),q.get(k,MISSING)
                ds=list(changes(a1v,b1v,k))
                d[k]=ds
                if ds:
                    for j,v,w in ds: table.add(1,"CHANGED",f,j,v,w,list(raster.size),"old value, then new value; not itself a fault")
                else:
                    table.add(1,"UNCHANGED",f,k,sha(json.dumps(native(a1v),sort_keys=True).encode()),None,list(raster.size),"same JSON value")
            delta[f]=d
        return old,new,rasters,sources,layouts,fields,delta


def boxes(layout):
    collected={}
    def walk(children,origin=(D(0),D(0)),anc=(),stem=""):
        for i,el in enumerate(children):
            k=stem+str(i)
            if "box" not in el:
                must(not el.get("children"),f"unhandled no-box ancestor {k}")
                continue
            x,y,w,h=map(D,el["box"])
            x+=origin[0]; y+=origin[1]
            row={"id":k,"el":el,"box":[x,y,w,h],"anc":anc}
            collected[k]=row
            scroll=[D(0),D(0)]
            if el.get("clip"):
                scroll=[max(D(0),min(D(el.get(s,0)),max(D(0),D(el.get(size,v))-v))) for s,size,v in
                        (("scroll_x","content_w",w),("scroll","content_h",h))]
            walk(el.get("children",[]),(x-scroll[0],y-scroll[1]),anc+(k,),k+".")
    walk(layout["elements"])
    return collected


def pxround(d):
    # Planner's nearest device edge, exact decimal, a half up toward the positive edge.
    return int((D(d)+D("0.5")).to_integral_value(rounding=ROUND_FLOOR))


def rect_px(box,k,raster):
    x,y,w,h=map(D,box)
    near=[x*k,y*k]; far=[(x+w)*k,(y+h)*k]
    n=list(map(pxround,near)); f=list(map(pxround,far))
    return {"origin_px":{"before_rounding":near,"after_rounding":n},
            "far_edge_px":{"before_rounding":far,"after_rounding":f},
            "size_px":{"before_rounding":[w*k,h*k],"of_the_lay":raster,"between_the_rounded_edges":[v-u for u,v in zip(n,f)]},
            "on_whole_px":all(v==int(v) for v in near+far)}


def clip_spans(origin,extent,limit,window_start,window_span,enabled):
    if not enabled: return []
    rel0=(window_start-origin)*limit/extent
    rel1=(window_start+window_span-origin)*limit/extent
    start=max(0,min(limit,int(rel0.to_integral_value(rounding=ROUND_CEILING))))
    stop=max(0,min(limit,int(rel1.to_integral_value(rounding=ROUND_FLOOR))))
    if stop<=start: return [[0,limit]]
    return [[a,b] for a,b in [(0,start),(stop,limit)] if b>a]


def layout_source(r,attached,panel_root,extra):
    m=r["run"]["layout"]
    k=m.get("path_from_the_tool_folder") or m["repo_path"]
    if k in attached: return k,attached[k]
    if k in extra: return k,extra[k]
    if panel_root:
        choices=[panel_root/k]
        if "layouts/" in k: choices.append(panel_root/k.split("layouts/",1)[1])
        for p in choices:
            if p.is_file(): return k,p.read_bytes()
    if (ROOT/k).is_file(): return k,(ROOT/k).read_bytes()
    return k,None


def states(el):
    s=el.get("state",[])
    s=[s] if isinstance(s,str) else list(s)
    if el.get("focus") and "focused" not in s: s.append("focused")
    return s


def case_audit(f,r,img,attached,panel_root,extra,table):
    wh=[img.shape[1],img.shape[0]]
    k0=r["asked"]["device_px_per_pt"]
    name,blob=layout_source(r,attached,panel_root,extra)
    hold=r["run"]["layout"]
    found=None; layout=None
    if blob is None:
        table.add(2,"UNKNOWN",f,"run.layout.sha256",hold["sha256"],None,wh,
                  f"Named layout bytes not held: {name}. Record-box arithmetic is not independent layout verification.")
    elif not table.compare(2,f,"run.layout.sha256",hold["sha256"],sha(blob),wh,name):
        blob=None
    else:
        layout=json_exact(blob)
        found=boxes(layout)
        tk=D(layout.get("text_scale",1))
        table.compare(2,f,"run.layout text_scale, screen, shape",[hold["text_scale"],hold["screen"],hold["shape"]],
                      [tk,layout["screen"],layout["shape"]],wh)
        table.compare(2,f,"asked.device_px_per_pt",k0,DENSITY[layout["shape"]],wh)
    actual_cases=[]
    all_case_ids=[]
    draw_match=[]
    if found is not None:
        asking=[r["asked"]["w_pt"],r["asked"]["h_pt"]]
        for i,elem in found.items():
            if elem["el"].get("part")==r["part"] and elem["box"][2:]==asking:
                draw_match.append(i)
        table.compare(2,f,"cases element IDs at this asked size (direct part draws)",
                      [x["element_id"] for x in r["cases"]],draw_match,wh)
    for c in r["cases"]:
        eid=c["element_id"]; all_case_ids.append(eid)
        pxkey=f"cases[{eid}]"
        a=c["box_pt"]; el=None
        if found is not None:
            if eid not in found:
                table.add(2,"FAULT",f,pxkey+".element_id",eid,MISSING,wh,name)
            else:
                row=found[eid]; el=row["el"]; a=row["box"]
                table.compare(2,f,pxkey+".box_pt",c["box_pt"],a,wh,name)
                table.compare(2,f,pxkey+".part_named, part_drawn, sub_part",[c["part_named"],c["part_drawn"],c["sub_part"]],
                              [el.get("part"),r["part"],None],wh)
                table.compare(2,f,pxkey+".name, states, layout_state",[c["element"],c["states"],c["state_of_the_layout"]],
                              [el.get("name",f"element {eid}"),states(el),layout.get("state")],wh)
                display=hold["name"]+(f"_t{int(tk*100)}" if tk!=1 else "")
                table.compare(2,f,pxkey+".case ID incl. screen, shape, Text",
                              [c["module"],c["layout"],c["screen"],c["shape"],c["text_size"],c["text_scale"]],
                              [Path(name).parent.name,display,layout["screen"],layout["shape"],f"{int(tk*100)}%",tk],wh)
        k=c["device_px_per_pt"]
        fit=r.get("fitted",{}).get("laid_pt",a[2:])
        if r["part"]=="slot.hud.final":
            # Derive aspect fit independently of the lay's own fitted record.
            sw,sh=r["source"]["size_px"]
            w,h=map(D,a[2:])
            if w*sh<=h*sw:
                fit=[w,w*sh/sw]
            else:
                fit=[h*sw/sh,h]
        table.compare(2,f,pxkey+".box_of_the_part_pt",c["box_of_the_part_pt"],fit,wh)
        table.compare(2,f,pxkey+".device_px_per_pt",k,k0,wh)
        v=rect_px(a,k,wh)
        table.compare(2,f,pxkey+".device_edges_and_size",
                      {kk:c[kk] for kk in v},v,wh,
                      "Named layout and its ancestor boxes" if el is not None else "Record-box arithmetic only")
        must("not read from a picture" in c["rounding_is"] and "a half up" in c["rounding_is"],f)
        clip=c["clipped_by_a_window"]
        if el is not None:
            ws=[found[i] for i in row["anc"] if found[i]["el"].get("clip")]
            if ws:
                last=ws[-1]; g=last["el"]; b=last["box"]; t=g["clip"]
                cols=clip_spans(a[0],a[2],wh[0],b[0],b[2],("x" in str(t) or t is True))
                rows=clip_spans(a[1],a[3],wh[1],b[1],b[3],("y" in str(t) or t is True))
                derived={"window":g["name"],"window_id":last["id"],"window_clip":t,"window_box_pt":b,
                         "columns_of_the_lay_cut_away":cols,"rows_of_the_lay_cut_away":rows,"fade":g.get("fade")}
                table.compare(2,f,pxkey+".clipped_by_a_window",{kk:clip[kk] for kk in derived} if clip else clip,derived,wh)
            else:
                cols=[]; rows=[]
                table.compare(2,f,pxkey+".clipped_by_a_window",clip,None,wh)
            opacities=[D(found[i]["el"]["opacity"]) for i in row["anc"]+(eid,) if "opacity" in found[i]["el"]]
            table.compare(2,f,pxkey+".opacity_in_the_page.product",c["opacity_in_the_page"]["product"],math.prod(opacities,start=D(1)),wh)
            if not opacities:
                table.compare(2,f,pxkey+".opacity_in_the_page.of",c["opacity_in_the_page"]["of"],[],wh)
            table.compare(2,f,pxkey+".clipped_by_amount",c["clipped_by_amount"],el.get("amount"),wh)
        else:
            cols=clip["columns_of_the_lay_cut_away"] if clip else []
            rows=clip["rows_of_the_lay_cut_away"] if clip else []
        width_left=wh[0]-sum(b-a for a,b in cols); height_left=wh[1]-sum(b-a for a,b in rows)
        no_clip_px=width_left*height_left
        resampled=not v["on_whole_px"] or v["size_px"]["between_the_rounded_edges"]!=wh
        summary={"element_id":eid,"element":c["element"],"layout":c["layout"],"source":name,
                 "authority":"layout bytes" if el is not None else "record box only",
                 "box_pt":a,"origin_before":v["origin_px"]["before_rounding"],"origin_after":v["origin_px"]["after_rounding"],
                 "far_before":v["far_edge_px"]["before_rounding"],"far_after":v["far_edge_px"]["after_rounding"],
                 "edge_size":v["size_px"]["between_the_rounded_edges"],"raster":wh,
                 "whole":v["on_whole_px"],"browser_resample_under_stated_model":resampled,
                 "clip_columns":cols,"clip_rows":rows,"pixels_inside_nearest_window":no_clip_px}
        actual_cases.append(summary)
        table.add(2,"MEASURED" if el is not None else "STATED",f,pxkey+".case_summary",None,summary,wh,
                  "In view means not fully lost to the measured layout window; not a composed picture or proof of occluders.")
    inview=sum(bool(x["pixels_inside_nearest_window"]) for x in actual_cases)
    disposition=("no case in view: adapter/control proof only, no prompt/seam/look evidence for a drawn use" if not inview else
                 "must-pass/must-fail controls stand in native grid; page placement differs or is fractional: require actual composed grid for later applied reads"
                 if any(x["browser_resample_under_stated_model"] for x in actual_cases) else
                 "must-pass/must-fail controls stand in the native grid; nominal scale agrees, no live look claimed")
    table.add(2,"MEASURED" if found is not None else "STATED",f,"KBA-REDRAW-58 control disposition",
              {"case_count":len(actual_cases)},{"in_view":inview,"disposition":disposition},wh)
    return {"cases":actual_cases,"draw_ids":draw_match,"layout_verified":found is not None,"in_view":inview}


FIELD_ROWS=[
    ("all",23,"case key with Text, shape, state","cases[].{module,layout,layout_file,element,element_id,states,state_of_the_layout,text_size,shape}; made_from.first_k_record",
     "Added. FIELDS.md line 23 omits the separate .shape key though all cases have it. Use the named scratch ID, not a production-use row. capx/slotx are scratch namespaces; layout origin and actual viewer state remain separate."),
    ("all",24,"paired pt box","asked.{w_pt,h_pt}; cases[].{box_pt,box_of_the_part_pt}",
     "Size already held; added local layout origin and fit widths. No longer need to reconstruct nominal part box for bound scratch IDs."),
    ("all",25,"shape and density","asked.device_px_per_pt; cases[].{shape,device_px_per_pt}",
     "Scale already held; added shape/case binding, so no need to infer from the filename."),
    ("all",26,"pre/post-rounded origin and edge size","cases[].{origin_px,far_edge_px,size_px,on_whole_px,rounding_is}",
     "Answers the no-browser arithmetic. Can take the declared numbers plus validate; cannot replace actual Chromium coordinates or placement raster."),
    ("all",27,"encoded and canonical RGBA hashes/size","lay.{sha256,sha256_of_the_rgba_bytes,pixel_format,size_px}; source.sha256",
     "Held for WebP rather than PNG. Decoder's file mode confirms two RGB floor rasters; canonical expansion alpha 255. No adapter term removed."),
    ("all",28,"clipped spans and opacity","cases[].{clipped_by_a_window,clipped_by_amount,opacity_in_the_page}",
     "Nearest window, amount and numeric opacity only. Drop local nearest-window reconstruction where bound. Composed occlusion, browser/frame clipping and state effects not supplied."),
    ("all",29,"translucent/full support and guard depths","map.seams[].spans_where_both_px_are_solid; support.{px,box_of_px_not_clear,box_of_opaque_px,columns,rows,by_segment}",
     "Whole-alpha and segment summaries can be reused. Pair-level and exactly common same-reference depths still need the alpha grid; projections cannot replace it."),
    ("panel.gold",35,"nine cells, four 141 source px, rounded cells and support","map.{segments,slice_source_px,corners_laid_px,middle_laid_px,rail_joins}; support.by_segment",
     "Bounds were held. Use new segment scale and all-solid spans directly for those summaries, not to infer page-pixel locations."),
    ("panel.gold",36,"axis scale and whole-source filter, reach, repeats/folds","sampler; map.segments[].{sampled,runs_along,laid_px_per_source_px_along_the_run,laid_px_per_source_px_across,stretched_along_the_run_by,reads_past_the_cut_px,repeated,folds}; support.by_segment[].laid_px_per_source_px",
     "Axis scale from each segment is now explicit, removes a derived ratio only. Branch and filter held. Tap reach not an applied clip."),
    ("panel.gold",37,"same-run references, and fractional / clipped candidate depths","map.seams; support.by_segment; cases[].clipped_by_a_window",
     "Table does not name separate rail reference intervals or same-reference solid depths. Continue deriving them from 32 same-axis seams; 16 perpendicular seams have no defined same-run denominator."),
    ("panel.gold",38,"overlay words/slots, actual ink support, normal/off colours and contrast","page only, no lay key",
     "Table identifies word and slot extents; real glyph boxes/masks, colours (including off) and contrast are not named separately, and must come from the page."),
    ("panel.gold",39,"rivet footprints, shadow clearances and applied bounds","page only; map.segments[0..3] names corner cells, not rivets",
     "It says footprints are page-only. Neither exact rivet mask, actual clearance to words/slots, nor a layout tie inventory can be derived from the cells alone."),
    ("cap.trigger.wide",45,"run and half-open box/scale/order","map.{caps_source_px,run_source_px,caps_at_this_height_px,segments}; support.by_segment",
     "Boxes/pocket already held. No change to ordered resampling or source clipping."),
    ("cap.trigger.wide",46,"cap joins and cross-fade endpoint pairs","map.seams[].{at,between_px,span,axis}; fade weight at map.seams[1].weight_of_the_right",
     "Hard joins held. Endpoint pairs still derived on each fade. That derivation and arithmetic/rounding provenance are not separate keys in the table; no centre pair."),
    ("cap.trigger.wide",47,"reference spans, exclusions","map.segments[1].spans_with_no_seam; map.seams[].exclude_from_baseline",
     "Held. Continue checking both spans and exclude every crossing; no fade baseline pixels."),
    ("cap.trigger.wide",48,"scale by segment and sampler","sampler; map.segments[].sampled; support.by_segment[].{laid_px_per_source_px,pieces}",
     "Use x/y scales directly for both caps and named children, a local ratio derivation removed; no live clip/filter implied."),
    ("cap.trigger.wide",49,"supported face depths","map.seams[].spans_where_both_px_are_solid; support.by_segment[].{columns_all_opaque,rows_all_opaque}",
     "Seams and all-opaque projection available. Still intersect exact alpha for common depths and fade-end pairs; full-run rows do not solve the cap and baseline masks."),
    ("cap.trigger.wide",50,"real prompt, seat/state, ground, outline and paired extrema","page only; cases[] supplies the scratch element/state; made_from.first_k_record the historical seed",
     "Actual extremum/ties, Chromium sampling and real prompt/ground are not established. Scratch labels LT/RT exist in named layout nodes but are not rendered pigment or in the cut."),
    ("bar.boss.dread.floor",56,"source transform/filter and no tile","map.{way,laid_px_per_source_px,segments}; sampler",
     "Held. Support confirms full laid opacity; a floor seam or stretch repeat cannot be assumed."),
    ("bar.boss.dread.floor",57,"exposed floor and frame as two hashed layers","lay; future frame lay and shared walked run as STATED",
     "Only floor binds in this packet. No walked frame bitmap, pair of hashes or exact applied coverage received."),
    ("bar.boss.dread.floor",58,"underlap, well and collar masks","cases[].box_pt for floor; frame mask absent",
     "A frame's fully clear rows/columns do not encode an interior well or collar. The exact alpha grid, transformed and registered to the correct page layer, is needed."),
    ("bar.boss.dread.floor",59,"per-layer pre/post-round origin","cases[].origin_px on the floor; matching frame case absent",
     "Nominal floor origin no longer inferred; cannot drop placed-layer registration or reconstruct composed occlusion."),
    ("bar.boss.dread.floor",60,"alpha, order, frame, effective ground","lay.pixel_format; cases[].element_id; page only for composite",
     "Opaque floor known, ID gives authored tree location, not the painted frame/ground image, active value, alpha mask, exact order, shadows or exposed ground."),
    ("slot.hud.final",66,"fit, local geometry and sampling","fitted; map.laid_px_per_source_px; map.segments[0]; sampler; cases[].{box_pt,box_of_the_part_pt}",
     "Use fitted width/height and the source geometry to check the nominal grid without inferring case box. The k3 edge size is 251×250 vs native 250×250; no composed fringe pass."),
    ("slot.hud.final",67,"premultiplication and straight stored alpha","sampler; lay.pixel_format",
     "Held and replayed; no term removed."),
    ("slot.hud.final",68,"well or mask and drawn icon/badge occlusion","lay.what; cases[].{clipped_by_a_window,opacity_in_the_page}; page only for occluders",
     "Well, overlays, browser transforms and actual page clip are not in the lay. Window projections are not a well mask or an occlusion mask."),
    ("slot.hud.final",69,"actual ground/applied fringe and chromatic comparison","page only, no lay ground key",
     "Record does not carry the ground, resize exterior beyond the grid, or native raw fringe. No derived adapter term removed."),
    ("all",73,"grain-only control grid, transform, donor, sampler, gain, origin and alpha","none; all seven deferred",
     "Named as deferred collectively, not item-by-item. Ordinary raster grid, painted-source transform, PNG, Lanczos, layout origin and alpha summaries are not the matched controls. No Way 3 case."),
    ("all",73,"full actual laid family, live extrema/ties and named extra layouts","no live inventory for these ten",
     "More lays explicitly deferred. First-K size examples, scratch draws and changing geometry under layout projection are not live witnesses."),
]


def bbox(mask):
    y,x=np.nonzero(mask)
    if not len(x): return None
    return [int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)]


def frame_counterexample(args,fields,table):
    if not args.dread.is_file():
        table.add(3,"UNKNOWN","FIELDS.md","line 58: frame-mask counterexample",None,None,note="Held Dread frame not accessible.")
        return
    frame=np.asarray(decode_png(bytes_for(args.dread,DREAD_ID)))[...,3]
    good=frame==0
    labels,_=ndi.label(good,structure=np.ones((3,3),bool))
    center=tuple(v//2 for v in labels.shape)
    ref=labels[center]
    must(ref>0,"held Dread centre must be clear")
    well=labels==ref
    clear_counts=[int(good.all(axis=i).sum()) for i in (0,1)]
    any_clear=[int(good.any(axis=i).sum()) for i in (0,1)]
    only_well=[int(well.any(axis=i).sum()) for i in (0,1)]
    count=int(well.sum())
    must(clear_counts==[0,0] and count==107313,"historical Dread well facts shifted")
    table.add(3,"FAULT","FIELDS.md","line 58: frame.support columns/rows all_clear are not the well",
              {"claimed_surrogate":"clear columns/rows are the well","all_clear_columns":clear_counts[0],"all_clear_rows":clear_counts[1],
               "hold_any_clear_columns_and_rows":any_clear},
              {"connected_centre_alpha_zero_px":count,"actual_clear_well_xyxy":bbox(well),"well_columns_and_rows":only_well},[1875,152],
              "Measured counterexample on held Dread frame, not a claim about a new round-4 render. Supply exact registered frame alpha, use a 2D aperture plus partial-alpha collar, not the projections.")


def field_audit(args,fields,table):
    must(len(fields)>=79 and fields[57].find("its clear columns and rows are the well")>=0,"unexpected FIELDS.md body")
    for who,n,item,keys,note in FIELD_ROWS:
        must(fields[n-1].startswith("|") or n==73,f"no expected FIELDS.md row {n}")
        table.add(3,"MEASURED","FIELDS.md",f"line {n} | {who} | {item}",fields[n-1],keys,note=note)
    frame_counterexample(args,fields,table)


def intervals(mask,base=0):
    v=np.diff(np.asarray([False,*mask,False],dtype=np.int8)).nonzero()[0]
    return [[int(a)+base,int(b)+base] for a,b in v.reshape(-1,2)]


def pix_count(alpha):
    return {"opaque":int((alpha==255).sum()),"translucent":int(((alpha>0)&(alpha<255)).sum()),"clear":int((alpha==0).sum())}


def support_scan(alpha):
    p=alpha==255
    q=alpha==0
    z=~(p|q)
    assert (p|q|z).all()
    def axis(k):
        return {"all_opaque":intervals(p.all(axis=k)),"hold_translucent_px":intervals(z.any(axis=k)),
                "no_opaque_px":intervals(~p.any(axis=k)),"all_clear":intervals(q.all(axis=k))}
    return {"px":pix_count(alpha),"box_of_px_not_clear":bbox(~q),"box_of_opaque_px":bbox(p),
            "columns":axis(0),"rows":axis(1)}


def support_all(alpha,record):
    result=support_scan(alpha)
    cells=[]
    for s in record["map"]["segments"]:
        a,b=s["x"]; u,v=s["y"]
        sb=s["source_box"]
        plane=alpha[u:v,a:b]
        c={"what":s["what"],"x":[a,b],"y":[u,v],"px":pix_count(plane),
           "columns_all_opaque":intervals((plane==255).all(axis=0),a),
           "rows_all_opaque":intervals((plane==255).all(axis=1),u)}
        if "left_piece" in s:
            c["pieces"]=[]
            for name in ("left_piece","right_piece"):
                node=s[name]; x1,x2=node["x"]; lo,hi=node["run_source_x"]
                ratio=[D(x2-x1)/(D(hi)-D(lo)),D(v-u)/(sb[3]-sb[1])]
                c["pieces"].append({"piece":name,"x":node["x"],"run_source_x":node["run_source_x"],
                                    "laid_px_per_source_px":ratio})
        else:
            c["laid_px_per_source_px"]=[D(b-a)/(sb[2]-sb[0]),D(v-u)/(sb[3]-sb[1])]
        cells.append(c)
    result["by_segment"]=cells
    return result


def extra_field_gaps(all_records,table):
    p=[(f,r) for f,r in all_records.items() if r["part"]=="panel.gold"]
    t=[(f,r) for f,r in all_records.items() if r["part"]=="cap.trigger.wide"]
    for f,r in p:
        counts={}
        for i in ("x","y"):
            seg=[s for s in r["map"]["segments"] if s.get("runs_along")==i]
            counts[i]={s["what"]:s["laid_px"] for s in seg}
        table.add(3,"MEASURED",f,"FIELDS.md lines 36–39 omitted branch reference and extrema inventory",
                  {"candidate_keys":["map.seams[].across","map.segments[].runs_along","map.segments[].laid_px"]},
                  {"rail_lengths_px":counts,"seam_count":len(r["map"]["seams"]),"perpendicular_or_no_comparator":4},
                  r["lay"]["size_px"],"Same-run comparator intervals are still derived from the suitable rail box. No matching-use tie inventory, word/slot-to-rivet distance, ink mask, off-state colour or contrast value in any lay. Use page data.")
    for f,r in t:
        seam=r["map"]["seams"][1]
        a,b=seam["span"]
        table.add(3,"MEASURED",f,"FIELDS.md lines 46–50 omitted fade endpoint-pair/support data and applied extrema",
                  {"map.seams[1].between_px":seam["between_px"],"map.seams[1].span":seam["span"]},
                  {"derived_fade_endpoint_pairs":[[a-1,a],[b-1,b]],"no_internal_single_pair":True},
                  r["lay"]["size_px"],"No change to the need for same-reference depth overlap or proof of the actual narrowest/widest prompt/ties. The fade weight is present in the old record but not separately listed in FIELDS.md.")
    table.add(3,"UNKNOWN","FIELDS.md","lines 57–60 omitted paired frame/ground binding and applied coverage values",
              {"dread floors":2,"separately bound frame lays":0,"bound composed grounds":0},None,
              note="Frame alpha grid, collar mask/registration and underlap occlusion need the real pair on the page, not projections.")
    table.add(3,"UNKNOWN","FIELDS.md","lines 66–69 omitted resolved slot well-mask geometry, visible edge widths and actual scene resampling",
              {"slots with bound scratch":2,"paired composed grounds in packet":0,"actual browser grids in packet":0},None,
              note="The mask/ground availability is correctly called page-only, and the values stay UNKNOWN.")


def first_k_rows(directory):
    result=[]
    for fn,fh in (("k_ties.tsv",KTIES),("sizes_panel.gold.tsv",KSIZES)):
        b=(directory/fn).read_bytes()
        must(sha(b)==fh,f"held first K file changed: {fn}")
        for n,r in enumerate(csv.DictReader(io.StringIO(b.decode()),delimiter="\t"),2):
            if fn=="k_ties.tsv":
                row_key=r["row key"]; k=row_key.split("/")
                must(len(k)==5,"new first K tie type")
                v={"file":fn,"line":n,"row_key":row_key,"bound":r["bound"],"module":r["module"],"moment":r["moment"],
                   "layout_file":r["layout file"],"text_scale":r["text_scale"],"element":r["element"],
                   "origin_pt":[r["origin x pt"],r["origin y pt"]],"raster_px":[r["raster W px"],r["raster H px"]],
                   "piece":k[2],"shape":k[3]}
                k=DENSITY[k[3]]
            else:
                v={"file":fn,"line":n,"module":r["module"],"layout":r["layout"],"layout_file":r["layout file"],
                   "text_size":r["Text size"],"element":r["element"],"raster_px":[r["raster W px"],r["raster H px"]],
                   "piece":r["piece (id in the tool)"],"shape":r["shape"].replace(" ","_")}
                k=int(r["device scale, px per pt"])
            result.append((D(r["drawn W pt"]),D(r["drawn H pt"]),k,v))
    return result


def made_audit(f,r,img,cases,krows,table):
    wh=[img.shape[1],img.shape[0]]
    m=r["made_from"]
    n=len(r["cases"])
    table.add(4,"STATED",f,"made_from.what",m["what"],{"w_pt":r["asked"]["w_pt"],"h_pt":r["asked"]["h_pt"],
               "device_px_per_pt":r["asked"]["device_px_per_pt"],"decoded_px":wh},wh,
              "Size-only provenance stated; case JSON describes a separate non-browser layout traverse, not where the raster came from.")
    table.add(4,"STATED",f,"made_from.the_layout_is",m["the_layout_is"],len(cases["draw_ids"]) if cases["layout_verified"] else None,wh,
              "Layout and matched draws independently checked when bytes held; comparisons against other repo copies not asserted.")
    match=re.match(r"^(\d+) of the (\d+) draws",m["cases_are"])
    must(match is not None,"no case count in made_from")
    got=list(map(int,match.groups()))
    if cases["layout_verified"]:
        table.compare(4,f,"made_from.cases_are counts",got,[n,len(cases["draw_ids"])],wh)
        additional=[i for i in cases["draw_ids"] if i not in {c["element_id"] for c in r["cases"]}]
        table.compare(4,f,"made_from.other_draws_at_this_size_in_the_layout",m["other_draws_at_this_size_in_the_layout"],additional,wh)
    else:
        table.add(4,"UNKNOWN",f,"made_from.cases_are count in named layout",got,[n,None],wh,"Only record's own list length could be checked without the named layout.")
    a=m["first_k_record"]["asked"]
    table.compare(4,f,"made_from.first_k_record.asked extent/k",
                  [a["w_pt"],a["h_pt"],a["device_px_per_pt"]],[r["asked"][j] for j in ("w_pt","h_pt","device_px_per_pt")],wh)
    bounded=[v for w,h,k,v in krows if (w,h,k)==(a["w_pt"],a["h_pt"],a["device_px_per_pt"]) and v["piece"] in a["ids"]]
    table.compare(4,f,"made_from.first_k_record.lines_with_this_box",m["first_k_record"]["lines_with_this_box"],len(bounded),wh)
    table.compare(4,f,"made_from.first_k_record.case",m["first_k_record"]["case"],bounded[0] if bounded else None,wh,
                  "First eligible ID + size row, in stated table order, not necessarily the layout used here.")
    run=r["run"]["layout"]
    ref=(run.get("repo_path") or run["path_from_the_tool_folder"])
    matching_paths=[x["line"] for x in bounded if x["layout_file"]==ref]
    table.add(4,"MEASURED",f,"first K guide row vs actual named layout row",
              {"first":bounded[0]["line"] if bounded else None,"piece":bounded[0]["piece"] if bounded else None},
              {"exact_layout_matches":matching_paths,"layout":ref},wh,
              "The size-guide row is not a production-use adoption. Main-menu panel rows have equally sized distinct layout ties.")
    return {"first_k_rows":len(bounded),"named_layout_k_rows":matching_paths,"case_counts":got}


def replay_if_changed(args,f,r,prior,img,src,diff,table):
    used={"asked","band_as_laid_pt","factor_of_its_own_band","fitted","kind","lay","map","part","sampler","source"}
    replay_keys=[k for k in sorted(used) if diff.get(k)]
    wh=[img.shape[1],img.shape[0]]
    if not replay_keys:
        table.add(5,"MEASURED",f,"replay inputs",[],None,wh,
                  "No old replay facts or numbers changed. Do not rerun; REDRAW-58's exact replay stands as handed in.")
        return False
    s=importlib.util.spec_from_file_location("redraw58_replay",args.replay_runner)
    run=importlib.util.module_from_spec(s)
    s.loader.exec_module(run)
    rr={"panel.gold":run.panel,"cap.trigger.wide":run.trigger,"slot.hud.final":run.slot,"bar.boss.dread.floor":run.floor}
    out=rr[r["part"]](src,img,native(r))
    table.add(5,"MEASURED",f,"replay of changed facts",replay_keys,out["replay"],wh)
    return True


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--prior",type=Path,default=A1)
    p.add_argument("--current",type=Path,default=A2)
    p.add_argument("--k-record",type=Path,default=KROOT)
    p.add_argument("--dread",type=Path,default=DREAD)
    p.add_argument("--panel-root",type=Path)
    p.add_argument("--panel-zip",type=Path)
    p.add_argument("--source",action="append",default=[],metavar="PART=PATH")
    p.add_argument("--replay-runner",type=Path,default=ROOT/"r7/kba_redraw58.py")
    p.add_argument("--out",type=Path,default=Path("/dev/shm/kba-matte/REDRAW-59"))
    a=p.parse_args()
    for spec in a.source:
        part,value=spec.split("=",1)
        must(part in SOURCES,f"unrecognized source part: {part}")
        SOURCES[part]=Path(value)
    table=Table()
    old,new,rasters,sources,layout_files,fields,deltas=bind(a.prior,a.current,table)
    extra={**PANEL_KNOWN}
    if a.panel_zip:
        with zipfile.ZipFile(a.panel_zip) as arc:
            must(arc.testzip() is None,"additional panel layout CRC")
            for name in arc.namelist():
                if name.endswith(".json"): extra[name]=arc.read(name)
    cases={f:case_audit(f,r,rasters[f],layout_files,a.panel_root,extra,table) for f,r in new.items()}
    field_audit(a,fields,table)
    extra_field_gaps(new,table)
    krows=first_k_rows(a.k_record)
    support={}
    made={}
    for f,r in new.items():
        im=rasters[f]; calc=support_all(im[...,3],r)
        rec={k:r["support"].get(k,MISSING) for k in calc}
        support_ok=table.compare(4,f,"support",rec,calc,[im.shape[1],im.shape[0]],
                                 "Counts, 2D bounds, axis spans, segment scales and opaque spans; all native alpha, no page.",approx=True)
        support[f]={"binds":support_ok,"px":calc["px"]}
        made[f]=made_audit(f,r,im,cases[f],krows,table)
    reruns=[f for f,r in new.items() if replay_if_changed(a,f,r,old[f],rasters[f],sources[f],deltas[f],table)]
    a.out.mkdir(parents=True,exist_ok=True)
    table.write(a.out/"KBA-REDRAW-59 ROOT ONLY.tsv")
    s={"faults":table.faults,"cases":cases,"support":support,"made_from":made,"reruns":reruns,
       "old_field_changes":{f:{k:native(l) for k,l in d.items() if l} for f,d in deltas.items()}}
    (a.out/"audit locals.json").write_text(json.dumps(native(s),indent=2,ensure_ascii=False)+"\n")
    print(json.dumps({"faults":table.faults,
                      "cases_direct":sum(len(c["cases"]) for c in cases.values() if c["layout_verified"]),
                      "cases_in_records":sum(len(c["cases"]) for c in cases.values()),
                      "lays_with_case_in_view":sum(c["in_view"]>0 for c in cases.values()),
                      "support_bound":sum(s["binds"] for s in support.values()),
                      "reruns":reruns},ensure_ascii=False,indent=2))


if __name__=="__main__":
    main()
