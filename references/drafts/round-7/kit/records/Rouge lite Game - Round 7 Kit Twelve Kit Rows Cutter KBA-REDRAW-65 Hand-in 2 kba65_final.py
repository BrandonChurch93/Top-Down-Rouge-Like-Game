#!/usr/bin/env python3
"""Second hand-in: read existing rasters and indexes, never a new cutter lay."""
import os
import subprocess
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import ZipFile, ZIP_STORED
from PIL import ImageDraw, ImageFont
from kba65_report import *
from kba65_fetch import RAW

OUT=Path(os.environ.get("KBA65_FINAL_DIR",str(HERE/"second")))
ANSWER=P+"K-ANSWERS-KBA55.md"
POINTS="lays4/POINTS-2-4.md"
EXACT_MAILS={
    "KBA-REDRAW-57_sent.txt":"9fdd1002a8883b47b18dc7b4dee2531d855ded7597ac389ec8ceb36cf2c8dc40",
    "MAIL-1259AM-knight_builder_a-KBA-REDRAW-57-ROOT-ONLY-answer-on-scratch-lays.txt":"464daa19a119353d2bbc41784a7650094f099d92a7772608ff7a01ef9bf5a704",
    "mail_pp_dec2_0052.txt":"e2fea14f6e7064137c8fe7fcccc8f9089da4a881a349b07bd0dd95da1a60c45f",
}
R2_STATUS=Path("/home/user/.perplexity/attachments/c170ea8bed58467293a6b013ad3f34b5/kit_parts_status_rev2.tsv")
R2_SHA="41138b47792f913380b4579be8f338b8da8503d76a710368a2ee542a31785a26"


def extra_sources(allow_fetch):
    examples={
        "plaque.land":P+"lays/plaque.land__354x45pt__k3__band9.lay.json",
        "plate.row":P+"lays/plate.row__696x64pt__k3.lay.json",
    }
    refs=[]
    store=HERE/"exact_sources"
    store.mkdir(exist_ok=True)
    for part,meta in examples.items():
        j=json_at(meta)
        s=j["source"]; key=s["repo_path"]
        dest=store/Path(key).name
        fresh=False
        if not dest.exists() and allow_fetch:
            with urlopen(RAW+quote(key),timeout=15) as response:
                data=response.read(3_400_001)
            assert 0<len(data)<=3_400_000 and sha(data)==s["sha256"]
            dest.write_bytes(data); fresh=True
        if not dest.exists(): continue
        WORKSRC[part]=dest
        a=source_pixels(j)
        assert a is not None
        refs.append(dict(part=part,raw_repo_path=key,file=dest.name,bytes=dest.stat().st_size,
                         sha256=s["sha256"],rgba_sha256=s["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"],
                         size_px=s["size_px"],verified_against=meta,fetch_outcome="fetched" if fresh else "held exact"))
    return refs


def reconcile_counts():
    m=table(P+"k_measure.tsv"); l=table(P+"k_lays.tsv")
    a=table(P+"k_seams.tsv"); t=table(P+"k_lay_seams.tsv")
    events=[]
    def note(s,n,expect):
        events.append((s,n,expect,"matches" if n==expect else "mismatch"))
    d=[x for x in m if x["case: drawn W pt"]]
    cuts={x["case: cut"]:x for x in d if P+x["case: cut"] in M and P+x["case: picture kept here as"] in M}
    note("non-round mark among 1440 indexed bounds",sum(r["case: of the round (its picture came from the farm in this round)"]!="yes" for r in d),0)
    note("marked older piece in indexed bounds",sum("OLDER PIECE" in r["case: laid (worked out, see K-MEASURE.md)"] for r in d),0)
    note("draw without named element or origin",sum(not all(r[f] and r[f]!="UNKNOWN" for f in ("case: element","case: origin x pt","case: origin y pt")) for r in d),0)
    note("drawn cells without whole bounds",len({r["row key"] for r in d if r["bounds whole"]!="yes"}),0)
    note("undrawn identifiers",len({r["id in the tool"] for r in m}-{r["id in the tool"] for r in d}),3)
    note("no-case kind piece count",sum(r["cases in the file of the tool (lay.py)"]=="0" and r["kind"]=="piece" for r in l),114)
    note("primary-case lay rows",sum(r["the lay is of"]=="a case" for r in l),577)
    note("read lay status rows",sum(r["read"]=="read" for r in l),966)
    note("tool records its own readback identity",sum(r["the map laid a second time (lay.py)"].startswith("the same to the pixel:") for r in l),852)
    for r in cuts.values():
        rgba(P+r["case: picture kept here as"],r["case: picture sha256"],ints(r["shape px"]))
    note("unique retained rasters agreeing with indexed shape dimensions",len({r["case: picture kept here as"] for r in cuts.values()}),84)
    kept_shapes={sha(raw(f)):f for f in M if re.match(r"lays(?:4|-scratch-r6)/layouts/",f)}
    for group,n in (("lays4",4),("lays-scratch-r6",6)):
        by=[json_at(f)["run"]["layout"]["sha256"] for f in M if f.startswith(group+"/") and f.endswith(".lay.json")]
        note(group+" scratch map layout hashes held and verified",sum(x in kept_shapes for x in by),n)
    tool={(r["lay key"],r["line"]):r for r in t}
    tol=.00600000001
    kept=set(); special=Counter(); n_match=0
    def nums(s): return tuple(map(float,re.findall(r"-?\d+(?:\.\d+)?",s)))
    ar=[r for r in a if r["join or mirror (left out of every baseline)"] in ("join","mirror")]
    for r in ar:
        p=r["position on the laid raster (arithmetic)"]; v=r["the boundary pixel pair as the tool lays it"]
        refs=re.search(r"\(lines ([0-9, ]+) of this lay",v)
        if not refs: continue
        want=nums(p)
        dif=[]
        for i in refs[1].split(", "):
            key=r["lay key"],i
            z=tool[key]
            assert z["axis"]==r["axis"]
            if "middle of column" in p:
                special["middle"]+=1
                ds=(abs(float(z["at"])-(want[-1]+1)),)
            elif "gives in px of its strip" in v:
                special["unit"]+=1
                u=re.search(r"\[([^]]+)\).*?`laid_px_per_strip_px` ([0-9.e+-]+) from x ([0-9.e+-]+)",v)
                assert u
                base,sc=float(u[3]),float(u[2])
                rr=nums(u[1]); assert len(rr)==2
                # The seam index carries the original strip interval.
                u2=re.search(r"strip_span: \[([^]]+)\]",z["other fields"])
                assert u2 and nums(u2[1])==rr
                ds=tuple(abs(x-(base+y*sc)) for x,y in zip(want,rr,strict=True))
            else:
                got=nums(z["span"] if len(want)==2 else z["at"])
                ds=tuple(abs(x-y) for x,y in zip(want,got,strict=True))
            if max(ds)<=tol:
                kept.add(key)
            dif.append(max(ds))
        n_match+=min(dif)<=tol
    note("join or mirror arithmetic lines",len(ar),6393)
    note("join or mirror lines matched to tool index within 0.006 displayed px",n_match,6393)
    note("mid-column mirror convention matches",special["middle"],6)
    note("unit_run strip-space convention matches",special["unit"],16)
    note("tool seams with a referenced same-axis arithmetic line",len(kept),11146)
    with (OUT/"AUDIT.tsv").open("w") as f:
        f.write((HERE/"AUDIT.tsv").read_text())
        csv.writer(f,delimiter="\t",lineterminator="\n").writerows(events)
    print("supplementary counts",events)


def capsule(k,part,owed,job,proof,obs,result=NO,why="",evidence=None,**meta):
    r={"table":"02 numbered" if k else "03 names apart","K":k,"part":part,
       "owed exact":owed[k or "apart"],"this owed read":job,"check and posed controls":proof,
       "reading":obs,"result":result,"reason":why,**meta}
    if evidence is not None: r["evidence"]=evidence
    return r


def pick_summary(v):
    return {i:v[i] for i in ("file","sha256","layout","layout_sha256","element","element_id","box_pt",
                              "origin_px","px_per_pt","raster_px","lay_key","source_sha256")}


def cross_rails(j):
    m=j["map"]
    a=source_pixels(j)
    assert a is not None and j["kind"]=="frame"
    indexed={s["what"]:s["source_box"] for s in m["segments"] if s["what"] in
             ["corner "+k for k in ("top left","top right","bottom left","bottom right")]+["rail "+k for k in ("top","bottom","left","right")]}
    counts=[]
    for s in m["seams"]:
        if not s["what"].startswith("corner to rail, "): continue
        p,q=s["what"].split(", ")[-1].split(" to ")
        def find(z): return indexed[("rail " if z in ("top","bottom","left","right") else "corner ")+z]
        u,v=find(p),find(q)
        fmt={"x":(0,1,a[...,3]),"y":(1,0,a[...,3].T)}[s["axis"]]
        dim,depth,alpha=fmt
        assert u[dim+2]==v[dim]
        n=u[dim+2]; lo=max(u[depth],v[depth]); hi=min(u[depth+2],v[depth+2])
        assert lo<hi
        x=alpha[lo:hi,n-1:n+1]
        counts.append([s["what"],s["axis"],[n-1,n],[lo,hi],int((x==255).all(axis=1).sum()),
                       int((x>0).all(axis=1).sum()),u,v])
    assert len(counts)==8
    return counts


def cover(full, crop, x, y, w, h):
    return 0<=x<x+w<=full[0] and 0<=y<y+h<=full[1] and crop==(w,h)


def visibility(a,b,threshold=24):
    assert a.shape==b.shape and a.ndim==3 and a.shape[2]==4
    h,w=a.shape[:2]; rows,xx=np.indices((h,w))
    screens=[(rows<6,xx<65),(rows>=h-6,xx<65),(rows<6,xx>=w-65),(rows>=h-6,xx>=w-65)]
    d=np.abs(a[...,:3].astype(np.int16)-b[...,:3]).max(axis=2)
    rr=[]
    for Y,X in screens:
        key=Y&X&(a[...,3]==255)
        assert key.sum()>=10
        med=float(np.median(d[key]))
        rr.append(dict(opaque_sites=int(key.sum()),median_rgb_max=med,p75_rgb_max=float(np.quantile(d[key],.75)),
                       numerical_visible=med<=threshold))
    return rr


def ocr(a):
    f=io.BytesIO()
    Image.fromarray(a).save(f,"PNG")
    p=subprocess.run(["tesseract","stdin","stdout","--psm","11"],input=f.getvalue(),
                     capture_output=True,check=True)
    return " ".join(re.findall(r"[A-Z0-9]+",p.stdout.decode().upper()))


def reads_label(text,label):
    return f" {label} " in f" {text} "


def page_proofs():
    a=np.full((48,453,4),[132,95,34,255],dtype=np.uint8)
    b=a.copy(); b[:6,-65:,:3]=[9,15,21]
    vp=visibility(a,a); vf=visibility(a,b)
    assert all(r["numerical_visible"] for r in vp)
    assert [r["numerical_visible"] for r in vf]==[True,True,False,True]
    assert cover((1920,1080),(360,73),1008,545,360,73)
    assert not cover((1920,1080),(360,73),1690,545,360,73)
    assert not cover((1920,1080),(100,73),1008,545,360,73)
    f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",31)
    text=Image.new("L",(400,70),255)
    ImageDraw.Draw(text).text((12,12),"ASHEN CITADEL",font=f,fill=0)
    clipped=text.copy(); ImageDraw.Draw(clipped).rectangle((130,0,399,69),fill=255)
    ok=ocr(np.array(text)); fail=ocr(np.array(clipped))
    assert reads_label(ok,"ASHEN CITADEL") and not reads_label(fail,"ASHEN CITADEL") and not reads_label(ok,"HIGHDAWN TERRACE")
    fit=np.zeros((40,40,4),np.uint8); fit[16:25,10:31]=[150,75,25,255]
    h=fit.copy(); h[11,14:19]=[0,255,0,255]; h[9,22:27]=[0,255,0,255]
    cp=R58["comp_exterior"]; p=fit[...,3]>0; g=(23,20,16)
    gd={f"{k}px":cp(h,fit,p,g,distance=k) for k in (2,6)}
    assert gd["2px"]["above_48_px"]==10 and gd["6px"]["above_48_px"]==5
    return {"pause_markers_pass":vp,"pause_marker_fail":vf,"label_full":ok,"label_clipped":fail,"label_swapped_rejected":True,
            "separate 5px and 7px plants in the exterior and ground diagnostics":gd}


def paused(owed, im, ms, crops):
    part="bar.escape.track"
    mm=[m for m in ms if m["id in the tool"]==part and m["case: moment"]=="bar_runner_paused"]
    m,=[m for m in mm if m["case: cut"]]
    no=[m for m in mm if not m["case: picture kept here as"]]
    v,j,_,_,_=im[m["case: lay key (its seams stand in k_seams.tsv)"]]
    w,h=map(int,(m["case: raster W px"],m["case: raster H px"]))
    px,py=map(float,(m["case: origin x px"],m["case: origin y px"]))
    assert px==int(px) and py==int(py)
    cut=P+m["case: cut"]; parent=P+m["case: picture kept here as"]
    box=ints(m["case: cut rect in the picture, px"])
    a=rgba(v["file"],v["sha256"],(w,h))
    b=rgba(cut,m["case: cut sha256"],(box[2]-box[0],box[3]-box[1]))
    full=rgba(parent,m["case: picture sha256"])
    assert cover(full.shape[:2][::-1],(w,h),int(px),int(py),w,h)
    def page_sample(dx=0,dy=0):
        x=int(px)-box[0]+dx; y=int(py)-box[1]+dy
        return b[y:y+h,x:x+w]
    exact=page_sample()
    assert np.array_equal(exact,full[int(py):int(py)+h,int(px):int(px)+w])
    r=visibility(a,exact); shifted=visibility(a,page_sample(dy=4))
    assert all(t["numerical_visible"] for t in r) and not any(t["numerical_visible"] for t in shifted)
    crops[Path(cut).name]=raw(cut)
    proof="Placed a complete four-patch strip and a missing upper-right patch before the read; median maximum RGB code delta <=24 per opaque cap marker; all four controls hold or the planted one fails. This is placement only, not a cap seam gate."
    out=[capsule("K17",part,owed,"Upright 100% paused minimum, presence of the outer track on the actual page",proof,
        "MEASURED: Bound 151x16 pt, 453x48 px. All four cap-edge patches present on the retained page. A +4 px vertical displacement fails all four. A later element lies over the box; do not score its covered well or the exact cap seams from this page.",YES,
        "Presence of the outside track only; the precise unsupported/overlaid region and independent cap reading are not judged.",
        {"markers":r,"shifted4px":shifted,"screen":parent,"screen_sha256":m["case: picture sha256"],"track_box_raster_px":(w,h),
         "cut_rect_px":box,"source_lay":v["file"],"source_lay_sha256":v["sha256"],"overlap":m["case: what stands between the lay and a reading of it on the composed picture (from the layout)"]},
        **dict(pick_summary(v),file=cut,sha256=m["case: cut sha256"],raster_px=list(b.shape[:2][::-1])))]
    for m in no:
        out.append(capsule("K17",part,owed,"Other named paused minimum, later overlap",ABS_PROOF,
            "no lay in the third record: retained composed page for this paused case; its equivalent isolated run is not a visible substitute.",NO,
            m["case: what stands between the lay and a reading of it on the composed picture (from the layout)"],
            file="",sha256=m["case: picture sha256"],layout=m["case: layout file"],layout_sha256=m["case: layout file sha256"],
            element=m["case: element"],element_id=m["case: element id in the layout"],box_pt=[m["case: "+f] for f in ("origin x pt","origin y pt","drawn W pt","drawn H pt")],
            raster_px=[m["case: raster W px"],m["case: raster H px"]],px_per_pt=m["device scale, px per pt"],
            lay_key=m["case: lay key (its seams stand in k_seams.tsv)"],source_sha256=m["kit picture sha256"]))
    return out


SHAPES={"upright phone":("upright_phone",3,1179,2556),"sideways phone":("sideways_phone",3,2556,1179),
        "iPad":("ipad",2,2048,1536),"computer":("computer",1,1920,1080)}


def md_cells(s):
    return [c.strip() for c in s.strip().strip("|").split("|")]


def plaque_reads(owed, im, inf, ms, ties, crops):
    p="plaque.land"; a=raw(ANSWER).decode().split("### The names on `plaque.land`",1)[1].split("## 7.",1)[0]
    sizes={r["kept here as"]:r for r in table(P+"rasters.tsv")}
    source=inf[p]["source_sha256"]
    assert source=="41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43"
    lays=[v for k,v in im.items() if k.startswith(p+"/")]
    ss=[q for _,__,s,____,_____ in lays for q in s if q["kind"]=="hard"]
    terms={n:sum(s["screen"]==n for s in ss) for n in {s["screen"] for s in ss}}
    c11=Counter(s["C11"]["screen"] for s in ss if s["C11"])
    ranges=pick_summary(im["plaque.land/1062x135/k3/slice_pt9"][0])
    results=[capsule("K29",p,owed,"Current-mend cap or corner-to-rail joins on composed-size lossless lays",
        C11_PROOF+" Grain comparison controls in PROOFS precede all 18 laid sizes.",
        f"MEASURED: Current 41c361a3 source is not the first record 3753e3b7. Verified current raw digest and the 18 held lays. The 144 hard corner-to-rail pairs give {terms}; valid C11 support on frame rails is listed separately.",
        NO,"Not the narrower historical plate cut; numerical support and grain results are not an independent applied cap judgment.",
        dict(corner_screens=terms,C11_windows=dict(c11),samples_in_numbered_trace=144,kept_keys=len(lays),
             first_record_sha256="3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88"),**ranges)]
    found=[]
    for ln in a.splitlines():
        if not ln.startswith("|"): continue
        cs=md_cells(ln)
        if cs[0] not in SHAPES: continue
        shape,t,short,sbox,long,lbox=cs
        idd,k,W,H=SHAPES[shape]; ts=t.rstrip("%"); suffix="" if ts=="100" else "_t"+ts
        pair=[]
        for side,st,box in (("shortest ink",short,sbox),("longest ink",long,lbox)):
            name,ink=re.match(r"`([A-Z ]+)` \(\d+ signs, ink ([0-9.]+) pt wide",st).groups()
            b=re.match(r"([0-9.]+) by ([0-9.]+) pt \((\d+) by (\d+) px\) at x ([\-0-9.]+), y ([\-0-9.]+) pt, `([^`]+)`, `([^`]+)`",box)
            wp,hp,w,h,xp,yp,e,m=b.groups()
            w,h=int(w),int(h)
            x,y=float(xp)*k,float(yp)*k
            lx=f"research/round7/lead/farm/r4/layouts/t{ts}/world_map/{m}_{idd}.json"
            pic=f"rasters/world_map/{m}_{idd}{suffix}.webp"
            bt=[r for r in ties if r["layout file"]==lx and r["element"]==e and
                r["row key"].split("/")[2]==p and float(r["origin x pt"])==float(xp) and float(r["origin y pt"])==float(yp)]
            same=[r for r in ms if r["case: layout file"]==lx and r["id in the tool"]==p]
            lm=next((r for r in same if r["case: element"]==e and float(r["case: origin x pt"])==float(xp)
                     and float(r["case: origin y pt"])==float(yp)),None)
            rec=sizes.get(pic); known=bool(rec)
            intact=0<=x and 0<=y and x+w<=W and y+h<=H
            seen=False; read="UNKNOWN"; q=None
            if known and intact and x==int(x) and y==int(y):
                aa=rgba(P+pic,rec["sha256"],(W,H))
                q=aa[int(y):int(y)+h,int(x):int(x)+w]
                assert cover((W,H),q.shape[:2][::-1],int(x),int(y),w,h)
                read=ocr(q)
                seen=reads_label(read,name)
            msg=("MEASURED: wording found in its actual base box on the retained page." if seen else
                "MEASURED: its published base box is not wholly in the page canvas." if not intact else
                "no lay in the third record: retained page for this named text-and-base case." if not known else
                "MEASURED: page is kept, but the complete expected name did not clear the text-presence check at the exact box.")
            if seen:
                zn=io.BytesIO(); Image.fromarray(q).save(zn,"PNG")
                nb=f"K29-plaque-{idd}-t{ts}-{side.split()[0]}-1to1.png"
                literal=zn.getvalue()
                with Image.open(io.BytesIO(literal)) as c: assert np.array_equal(q,np.asarray(c.convert("RGBA")))
                crops[nb]=literal
            else: nb=""
            key=lm["case: lay key (its seams stand in k_seams.tsv)"] if lm else list(dict.fromkeys(r["lay key (its lay stands in k_lays.tsv)"] for r in bt))
            results.append(capsule("K29",p,owed,f"{shape} {t}, {side}: {name}",
                "Must pass exact full-box geometry and full consecutive words on the bound screenshot; synthetic full label read, clipped word and swapped label rejected before use. Halo-only rows excluded. Page is lossy; this never reads a seam.",
                msg,YES if seen else NO,
                "Visible name only. The opposite word still needs its page in this cell." if seen else "Missing, clipped, fractional-origin or not enough text support; no substituted halo.",
                dict(ink_width_pt=float(ink),inside_page_canvas=intact,OCR_text=read,screen_pix=(W,H),crop=nb,expected_name=name,
                     text_size=t,tie_keys=key,layout_report=ANSWER),file=P+pic if known else "",sha256=rec["sha256"] if rec else "",
                layout=lx,layout_sha256=same[0]["case: layout file sha256"] if same else "UNKNOWN",
                element=e,element_id=lm["case: element id in the layout"] if lm else "UNKNOWN",box_pt=list(map(float,(xp,yp,wp,hp))),
                origin_px=(x,y),px_per_pt=k,raster_px=(w,h),source_sha256=source,lay_key=key))
            pair.append(seen)
        found.append(dict(shape=shape,text=t,short_seen=pair[0],long_seen=pair[1]))
    assert len(found)==12
    results.append(capsule("K29",p,owed,"Visible short/long PAIRS by shape and Text size",ABS_PROOF+" Exact text and base proof above.",
        "MEASURED: 24 exact name/base boxes named across 12 cells in the report. Blank, clipped, or unsupported counterparts cannot be treated as visible bound pages.",
        YES if all(v["short_seen"] and v["long_seen"] for v in found) else NO,
        "Needs the missing matching page or a proved same-name, same-ink-width visible substitute, not an arbitrary size or halo.",
        found,file=ANSWER,sha256=sha(raw(ANSWER))))
    return results,found


def health_reads(owed, im, ls):
    part="bar.health.track"
    b=raw(ANSWER).decode().split("### `bar.health.track` by screen",1)[1].split("### The names",1)[0]
    idx={v["lay key"]:v for v in ls if v["piece (id in the tool)"]==part}
    out=[]
    count={}
    for role,block in (("hud",b.split("`hud`:",1)[1].split("`pause`:",1)[0]),
                       ("pause",b.split("`pause`:",1)[1].split("- `defeat`",1)[0])):
        count[role]=0
        for ln in block.splitlines():
            if not ln.startswith("|"): continue
            cs=md_cells(ln)
            if cs[0] not in SHAPES: continue
            shape,txt,n,*sizes=cs
            assert len(set(sizes))==1
            idd,k,_,__=SHAPES[shape]
            w,h,W,H,e,layout=re.fullmatch(r"([0-9.]+) by ([0-9.]+) \((\d+) by (\d+)\), `([^`]+)`, `([^`]+)`",sizes[0]).groups()
            key=f"{part}/{W}x{H}"; vv=idx[key]
            got=im.get(key)
            count[role]+=int(n)
            r=got[0] if got else {}
            pj=f"research/round7/lead/farm/r4/layouts/t{txt.rstrip('%')}/{role}/{layout}_{idd}.json"
            assert "shorter than the run" in vv["way (lay.py)"]
            out.append(capsule("K29",part,owed,f"{role.upper()} actual {shape} {txt}: bound geometry and cap/fold case",
                ABS_PROOF+" Must match all four named bounds at the reported layout size; a swatch-fold control is rejected from the HUD/Pause counted set.",
                f"MEASURED in the report: {n} draws, all four bounds are {w}x{h} pt ({W}x{H} px). Real-use branch is shorter than the painted run with cross-fade; no mirror fold. "+(
                    "Same-size isolated lay is kept under another layout; its own numerical pairs are in the trace." if got else
                    "no lay in the third record: sideways-phone lossless lay for this true size."),
                NO,"The report supplies these real boxes; no bound page-or-blind cap finding. Numerics on another layout at the same isolated size are not composed-page proof.",
                dict(role=role,n=int(n),named_bound_box_report=ANSWER,isolated_lay_layout=r.get("layout"),isolated_lay_box=r.get("box_pt"),
                     isolated_lay_element=r.get("element"),isolated_lay_boundness="same exact part/raster key, not page"),
                file=r.get("file",""),sha256=r.get("sha256",""),layout=pj,layout_sha256="UNKNOWN",element=e,box_pt=["UNKNOWN","UNKNOWN",float(w),float(h)],
                raster_px=(int(W),int(H)),px_per_pt=k,source_sha256=vv["kit picture SHA-256"],lay_key=key))
    assert count=={"hud":174,"pause":53}
    assert "no layout of this module draws `bar.health.track` (MEASURED here over its layouts read: 69)" in b
    out.append(capsule("K29",part,owed,"Defeat actual id/box or confirmed absence",
        ABS_PROOF+" Positive controls are named HUD and Pause health cases; swatch is not a Defeat use.",
        "STATED in the third record's module inventory: no draw of this id among 69 Defeat layouts. MEASURED: no Defeat case for this id in the retained bounds and ties.",
        YES,"Absence of this id in the read universe only; another bar id and its box are UNKNOWN, not inferred.",
        dict(Defeat_layouts_read=69,draws_of_this_id=0),file=ANSWER,sha256=sha(raw(ANSWER))))
    keys=[key for key,v in idx.items() if v["way (lay.py)"].startswith("way 1 of G22:") and "mirror image" in v["way (lay.py)"]]
    assert set(keys)=={f"{part}/{w}x52" for w in (517,552,582)}
    out.append(capsule("K29",part,owed,"Actual widest health fold, kept separate from cap checks",
        FOLD_PROOF,"MEASURED: three mapped Way 1 folds all belong to kit swatch, 517/552/582x52 px. No lay in the third record for a real HUD, Pause or Defeat fold.",
        NO,"Not an actual-use fold; HUD and Pause are cross-fades. Defeat does not draw this id.",
        dict(mapped_swatch_keys=keys),**pick_summary(im[part+"/582x52"][0])))
    return out,count


def dread_read(owed,im,ms):
    idx=table(P+"laid_larger.tsv")
    measure=next(x for x in idx if x["piece (id in the tool)"]=="bar.boss.dread.floor")
    shots={}
    for r in ms:
        if r["id in the tool"]=="bar.boss.dread" and r["case: cut"]:
            shots[r["case: layout file"]]=dict(file=P+r["case: cut"],sha256=r["case: cut sha256"],px=ints(r["case: cut rect in the picture, px"]),
                parent=r["case: picture kept here as"],parent_sha256=r["case: picture sha256"],layout_sha256=r["case: layout file sha256"])
    assert not any(x.startswith(P+"lays/bar.boss.dread.floor") for x in M)
    return [capsule("K17","bar.boss.dread.floor",owed,"Actual Dread floor, clear well, collar, frame and ground together",
        "Placed one continuous floor and a tiled wrap: wrap moves 108 px, 148 codes at the boundary. Full collar underlap loses 0; short underlap exposes exactly 4 across both grounds, with no change to the opaque frame. Must pass bound placed layers, must fail wrong/missing/Twin-only layer.",
        "MEASURED: laid_larger names the real floor where height goes from 38 to 48 px, 36 enlarged layouts across iPad and phones. It proves occurrence, not placed underlap. No lay in the third record for the lossless floor with its matched frame/well/collar mask, ground and composite order; Dread band crops are not an extract of that stack.",
        NO,"Sideways Dread scratch floor and upright/computer scratch floors are isolated, not the page. No adopted Twin floor case supplied.",
        dict(enlarged_floor_record=measure,band_pictures_not_floor_proofs=shots,round4_layer_files_available="no"),file=P+"laid_larger.tsv",sha256=sha(raw(P+"laid_larger.tsv")))]


def ratio(a,b):
    def L(t):
        x=np.array([int(t[i:i+2],16)/255 for i in (1,3,5)])
        return float(np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)@np.array([.2126,.7152,.0722]))
    x,y=sorted((L(a),L(b)))
    return (y+.05)/(x+.05)


def contrast_data(owed):
    assert abs(ratio("#000000","#ffffff")-21)<1e-12
    assert ratio("#625a4b","#625a4b")==1
    assert round(ratio("#b9b1a1","#625a4b"),2)==3.20
    p=P+"sizes_panel.gold.tsv"
    v=table(p)
    held=[]
    for r in v:
        ink=r["the letters as compose.py measured them (measures file)"]
        g=r["their ground there"]; stated=r["contrast ratio there"]
        if not (ink.startswith("#") and g.startswith("#") and stated): continue
        val=ratio(ink,g); published=float(stated)
        held.append(dict(value=val,said=published,ink=ink,ground=g,off_override=r["its `color` in the layout"]=="#b9b1a1",
            layout=r["layout file"],text=r["Text size"],element=r["darkest word: element"],panel=r["element"],
            boxes_pt=(r["drawn W pt"],r["drawn H pt"]),raster_px=(r["raster W px"],r["raster H px"]),scale=r["device scale, px per pt"]))
    norm=[x for x in held if not x["off_override"]]
    off=[x for x in held if x["off_override"]]
    sw={role:dict(count=len(c),lo=min(x["value"] for x in c),hi=max(x["value"] for x in c),
                   min_first=min(c,key=lambda x:x["value"]),printed_matches=sum(abs(x["said"]-x["value"])<=.0050000001 for x in c),
                   max_abs_difference=max(abs(x["said"]-x["value"]) for x in c))
        for role,c in (("normal",norm),("off_override",off))}
    title=[r for r in v if r["layout"] in ("returning_resume_ipad","returning_resume_computer") and r["Text size"]=="150%"]
    assert len(v)==195 and len(title)==2
    figs={"rows":len(v),"layouts":len({r["layout file"] for r in v}),"with_colours":len(held),
          "unmeasured_colours":len(v)-len(held),"title_150":title,"normal_and_off":sw}
    out=[capsule("","panel.gold",owed,"Third record actual box/ink inventory and normal/off contrast",
        "Black/white gives 21, same colour 1, and the known light-ink/dim-face pair 3.20 before reading. Recompute the published pair from the measured colour terms, not the unpainted cut. Full real contrast needs a bound ink/ground mask.",
        "MEASURED: 195 drawn boxes; nominal pair arithmetic is reported separately for normal ink and the light override. These are colour terms from the page measures. No layer/clip or word-mask binding here; no numeric threshold or perceived contrast ruling applied.",
        NO,"No actual-case ink/ground mask, rivet footprint or 1:1 lay for a clearance/contrast judgment.",figs,
        file=p,sha256=sha(raw(p)))]
    for x in title:
        out.append(capsule("","panel.gold",owed,"Third record Title requested actual Tall 150% use: "+x["layout"],
            ABS_PROOF+" Compare actual pt dimensions with the similarly named r3 isolated scratch maps; same title alone must fail.",
            f"MEASURED: Actual {x['drawn W pt']}x{x['drawn H pt']} pt; {x['raster W px']}x{x['raster H px']} px. No lay in the third record for this exact actual Title geometry.",
            NO,"Scratch r3 has different height. Ink and rivets are not judged.",
            x,file=p,sha256=sha(raw(p)),layout=x["layout file"],element=x["element"],px_per_pt=x["device scale, px per pt"],
            box_pt=["UNKNOWN","UNKNOWN",x["drawn W pt"],x["drawn H pt"]],raster_px=(x["raster W px"],x["raster H px"])))
    return out,figs


def scratch(owed):
    out=[]; summary={}; way={}
    asks={
      "panel.gold":("Nine-cell source and exact rails/corners in scratch; rivets, ink and off-state on the page remain separate",
          "Complete 9-cell target once at 36/36; missing and doubled controls each flag 4 pixels; planted coherent step and no support retained separately; sixteen-code planted cell differs at 4.",
          "Isolated scratch replay is history; does not decide the ordered blind joins, rivet/ink clearance or off-state on the true page."),
      "cap.trigger.wide":("Cap/run boundaries and fade on the scratch swaps, not the actual prompt and ground",
          "Ordered source ends produce 40/40 identical fixture px; reversed side plants 16 off by >=2, maximum 48. Continuous, coherent-step and unsupported pair controls separated. Fade interval has no hard seam pair.",
          "One cross-fade without mirror; the real placed trigger with ground and the independent sight are absent. key.wide is no substitution."),
      "slot.hud.final":("Whole-fit, edge and fringe versus resized replay; not actual ground/well",
          "Whole fit 32x32; wrong width rejects. Hidden clear RGB produces 1024/1024 same resized px. Clean exterior 0; planted connected 25 beyond 2 px gives one component over 48. Sharp/soft/flat edges separate.",
          "Only synthetic light/dark grounds for resized replay. No native locked-zero verdict, no real layered well/ground, no overlays, no seam."),
      "bar.boss.dread.floor":("Single opaque floor stretch, not actual frame/well/collar underlap",
          "Must pass single monotone stretch; repeated plant 108 different, wrap step 148. Full underlap leaves 0 ground-dependent px, short leaves 4 on the exact collar/well control.",
          "No floor seam. Isolated scratch lay cannot prove underlap on adopted background or no loss in the well/collar."),
    }
    for f in sorted(M):
        group=f.split("/")[0]
        if group not in ("lays4","lays-scratch-r6") or not f.endswith(".lay.json"): continue
        j=json_at(f); p=j["part"]; s=j["lay"]
        a=source_pixels(j)
        assert a is not None, f
        pr=group+"/"; b=rgba(pr+s["file"],s["sha256"],s["size_px"],s["sha256_of_the_rgba_bytes"])
        if p in ("bar.xp.track","bar.boss.track"):
            obs,_=way_data(j,pr,b)
            assert obs["equal"]==obs["compared"] and obs["row_field_vs_exact_source_diff_px"]==obs["recomputed_grain"]["different_float64"]==0
            way[p]={"map":f,"map_sha256":sha(raw(f)),**obs}
            continue
        fn={"panel.gold":"panel","slot.hud.final":"slot","cap.trigger.wide":"trigger","bar.boss.dread.floor":"floor"}[p]
        v=R58[fn](Image.fromarray(a),b,j)
        s2=v["replay"]; assert s2["equal_px"]==s2["pixels_read"]
        assert v["coverage"]["zero_px"]==v["coverage"]["multiply_covered_px"]==0
        ws=Counter(x["screen"] for x in v["seams"])
        slim={"map":f,"map_sha256":sha(raw(f)),"scope":group,"scratch_cases":j["cases"],"replay":s2,"coverage":v["coverage"],
              "seams":[{key:x.get(key) for key in ("name","axis","pair","across","pair_support","c","d","screen")} for x in v["seams"]],
              "actual_case":False,"source_bytes":WORKSRC[p].stat().st_size,"source_path":j["source"].get("repo_path"),
              "source_native_px":j["source"]["size_px"]}
        for key in ("fade_span","fit","slow_grain_diagnostic","opaque_px","alpha_central_half_edge_diagnostic","exterior_vs_replay_synthetic_ground"):
            if key in v: slim[key]=v[key]
        if fn=="slot":
            # R58 first proves equality to an independently resized source, not a new lay.
            replay,_=R58["whole_verify"](Image.fromarray(a),b,j)
            slim["ground_beyond_6_px_synthetic_only"]={
                key:R58["comp_exterior"](b,replay,replay[...,3]>=128,g,distance=6)
                for key,g in (("dark",(23,20,16)),("light",(191,178,162)))
            }
        summary.setdefault(p,{}).setdefault(group,[]).append(dict(file=s["file"],px=s["size_px"],seams=dict(ws),detail=slim))
        read,proof,reason=asks[p]
        ev=lay_event(j,pr,Path(f).name,group)
        ev["layout"]=j["run"]["layout"].get("repo_path") or j["run"]["layout"]["path_from_the_tool_folder"]
        ev.pop("part")
        out.append(capsule("K17" if fn=="floor" else "",p,owed,f"{group}: {read}",
            proof,f"MEASURED: {s2['equal_px']:,}/{s2['pixels_read']:,} px exact to the scratch replay; {dict(ws)}.",
            NO,reason,slim,**ev))
    for p in ("panel.gold","cap.trigger.wide","slot.hud.final"):
        assert not any(x.startswith(P+"lays/"+p+"__") for x in M)
        out.append(capsule("",p,owed,"k-measure actual composed read",ABS_PROOF,
            "no lay in the third record: "+{"panel.gold":"actual panel joins, rivet/ink masks and off-state page",
               "cap.trigger.wide":"actual placed LT/RT and ground in Remap iPad or any other shape",
               "slot.hud.final":"actual HUD/Pause slot and ground, well and overlays"}[p],NO,
            "Size inventory and a pre-page scratch fit are not a composed bound photo.",file=P+"k_lays.tsv",sha256=sha(raw(P+"k_lays.tsv"))))
    out.append(capsule("","slot.hud.final",owed,"lays4: slot case",ABS_PROOF,"no lay in lays4: no slot added in this group.",NO,
        "The two isolated size probes are in lays-scratch-r6, not duplicate real pages.",file="lays4/FILES.tsv",sha256=sha(raw("lays4/FILES.tsv"))))
    for x,shape in (("38.5x24 pt at 3 px/pt","smallest pt width"),("82x51 pt at 1 px/pt","largest pt width")):
        out.append(capsule("","cap.trigger.wide",owed,"lays4 exact tool-size extremum: "+shape,ABS_PROOF,
            "no lay in the third record or scratch export for "+x+". Its map arithmetic is indexed.",
            NO,"Point, raster and run-height extrema differ; the held widest by raster is not the widest by pt.",
            file="lays4/trigger-cap-sizes.json",sha256=sha(raw("lays4/trigger-cap-sizes.json"))))
    return out,summary,way


def actual_bounds(owed, im, ms, ls, ties):
    p=P+"k_measure.tsv"; by={r["lay key"]:r for r in ls}
    assert not any(t["row key"].split("/")[2]=="bar.health.track" and t["module"]=="defeat" for t in ties)
    out=[]
    all_bound={"least width","greatest width","least height","greatest height"}
    for k,part,cell_count in (("K02","tooltip",12),("K30","badge.iron",6),("K30","pill.dark",6)):
        cells={}
        for r in ms:
            if r["id in the tool"]!=part or (k=="K30" and not r["shape"].endswith("phone")): continue
            cells.setdefault(r["row key"],[]).append(r)
        assert len(cells)==cell_count
        for cell,rr in cells.items():
            assert {r["bound"] for r in rr}==all_bound and len(rr)==4
            key="case: lay key (its seams stand in k_seams.tsv)"
            tkey="lay key (its lay stands in k_lays.tsv)"
            tt=[z for z in ties if z["row key"]==cell]
            assert all(int(r["cases that tie at this bound"])==sum(z["bound"]==r["bound"] for z in tt) for r in rr)
            keys=sorted({z[tkey] for z in tt})
            all_tt={f:sorted({z[tkey] for z in tt if z["bound"]==f}) for f in sorted(all_bound)}
            picks=[]
            for r in rr:
                ref=by[r[key]]
                picks.append(dict(bound=r["bound"],key=r[key],file=im[r[key]][0]["file"] if r[key] in im else "",
                    sha256=ref["the lay: SHA-256 of the file"],layout=r["case: layout file"],layout_sha256=r["case: layout file sha256"],
                    element=r["case: element"],element_id=r["case: element id in the layout"],scale=r["device scale, px per pt"],
                    box_pt=[r["case: "+x] for x in ("origin x pt","origin y pt","drawn W pt","drawn H pt")],
                    size_px=[r["case: raster W px"],r["case: raster H px"]],ties=r["cases that tie at this bound"],
                    branch=ref["way (lay.py)"],presence="kept" if r[key] in im else "no lay in the third record"))
            missing=[x for x in keys if x not in im]
            if part=="badge.iron":
                assert all(by[v]["way (lay.py)"].startswith("shorter than its two caps") for v in keys)
                truth=" All tied maps use the full two-end fade, not cut caps adjoining a run."
            else: truth=" A same-size lay binds the isolated geometry, not every tied page."
            out.append(capsule(k,part,owed,f"{rr[0]['shape']} {rr[0]['Text size']}: actual four bounds, tied geometries and cap support",
                ABS_PROOF+" Compare the four named bound cases, their width/height/raster boxes and all tied keys before using a held pair.",
                f"MEASURED: 4 named bounds, {len(tt)} bound-tie rows, {len(keys)} distinct lay keys, {len(keys)-len(missing)} held."+truth+
                (" no lay in the third record: "+", ".join(missing)+"." if missing else ""),
                NO,"Presence and map branch alone do not supply supported cap pairs and independent eyes.",
                {"named_cases":picks,"tie_keys_by_bound":all_tt,"missing_lay_keys":missing,"source_table":p,"source_table_sha256":sha(raw(p))},
                file=[t["file"] for t in picks],sha256=[t["sha256"] for t in picks],
                layout=[t["layout"] for t in picks],layout_sha256=[t["layout_sha256"] for t in picks],element=[t["element"] for t in picks],
                element_id=[t["element_id"] for t in picks],box_pt=[t["box_pt"] for t in picks],px_per_pt=rr[0]["device scale, px per pt"],
                raster_px=[t["size_px"] for t in picks],lay_key=[t["key"] for t in picks],source_sha256=rr[0]["kit picture sha256"]))
    return out


def filed_status():
    p=R2_STATUS.read_bytes()
    assert sha(p)==R2_SHA
    v=list(csv.DictReader(io.StringIO(p.decode()),delimiter="\t"))
    tags=set(load_owed())-{"apart"}
    by={tag:[r for r in v if r["picture"].startswith(tag)] for tag in sorted(tags)}
    assert len(v)==87 and len(by)==12 and all(by.values())
    return {k:[{"part":r["part_id"],"state":r["state"],"picture":r["picture"],"take":r["take"],
                 "old_file_sha256":r["sha256"],"before":r["status"],"after":r["status"],"filed_words":r["words"]} for r in z] for k,z in by.items()}


def final_main(fetch_sources):
    assert OUT.exists()
    assert audit()
    reconcile_counts()
    mails={k:sha((MAILDIR/k).read_bytes()) for k in EXACT_MAILS}
    assert mails==EXACT_MAILS
    owed=load_owed()
    controls=proved()
    before_read()
    controls["page visibility"]=page_proofs()
    sources=extra_sources(fetch_sources)
    detail,im,inf,ms,ls,ties=scan_numbered(owed)
    base=phase1(owed,detail,im,inf,ms,ls)
    crops={}
    by,groups,way=scratch(owed)
    ink,ink_info=contrast_data(owed)
    plaque,pairs=plaque_reads(owed,im,inf,ms,ties,crops)
    health,counts=health_reads(owed,im,ls)
    pause=paused(owed,im,ms,crops)
    dread=dread_read(owed,im,ms)
    bounds=actual_bounds(owed,im,ms,ls,ties)
    rest=[]
    for k,p,n,f in (("K06","card.frame.default","heavy default","upper-left, all eight exact slices, both long rails and independent cap/fold"),
                    ("K07","card.frame.dark","dark frame","eight signed slices, both long rails and independent cap/fold")):
        rest.append(capsule(k,p,owed,f"Standing t1 {n} in actual layouts",ABS_PROOF,
            f"no lay in the third record: standing t1 for {f}.",NO,"The laid alternative is read above, not assigned to standing t1.",
            file=P+"k_lays.tsv",sha256=sha(raw(P+"k_lays.tsv"))))
    for p,label,xy in (("card.frame.cosmetic.1","iron",(1648,855)),("card.frame.cosmetic.2","oak",(1644,850))):
        desc=inf[p]
        assert desc["keys"]==26 and desc["kept"]==6
        outv=[v for key,v in im.items() if key.startswith(p+"/")]
        maxes=[max(v[3][f]["length_px"] for v in outv) for f in ("rail top","rail left")]
        assert maxes==list(xy)
        rest.append(capsule("K21",p,owed,f"Installed {label} draw inventory and longest scoped rails",RAIL_PROOF+" Compare the K measure keys with the kept raster matches and exclude the other frame id.",
            f"MEASURED: 26 distinct lay keys, 6 retained. Longest retained horizontal {xy[0]} px and side {xy[1]} px; the report states 39 draws of the id. "+
            "The kept lay set supplies repeat and outer support counts, not a 1:1 independent cap/fold sight.",
            NO,"20 unkept size/slice keys; oak is not iron, and neither count changes the filed row.",
            dict(inventory=desc,longest_rails_px=xy),file=ANSWER,sha256=sha(raw(ANSWER))))
    native=[]
    parts={"tooltip":"K02","card.frame.default":"K06","card.frame.dark":"K07","plate.row":"K17","card.frame.evolved":"K20","card.frame.cosmetic.1":"K21","plaque.land":"K29"}
    for p,k in parts.items():
        it,j,ss,_,_=next(v for key,v in im.items() if key.startswith(p+"/"))
        rawp=WORKSRC[p]
        native.append(capsule(k,p,owed,"Native source endpoints and eight rectangle supports on the exact bound input",
            NATIVE_PROOF,"MEASURED: the exact input and all eight adjacent source spans were read. Both-solid and any-alpha counts, along with the native boxes, are in evidence.",
            NO,"This checks source identity and samples, not a signed endpoint, delivered corner slice nor the blind composed cap judgment.",
            {"native_spans":cross_rails(j),"native_file":j["source"].get("repo_path"),"native_sha256":sha(rawp.read_bytes()),
             "native_size_px":j["source"]["size_px"],"native_bytes":rawp.stat().st_size},**pick_summary(it)))
    # This trace narrows pair support to overlapping depths, not other rails at the same coordinate.
    fixes={
      "Upper endpoints and eight native-to-lay slice supports":"45/44/45/46 are nominal source slices. Retained laid cases are not a signed eight-slice delivery; source-span supports and landing-16 mend binding are below. No independent cap eye.",
      "True fold versus cap and run":"20 mapped folds, none with an exact pair in a retained lay. A fold map is not a cap comparison or an independent eye.",
      "Hard cap joins and interior folds, separate":"14 above 2, 42 incomplete k3 numerical windows; 16 mapped folds with no exact pair. Not an independent join or fold judgment.",
      "Dark endpoints, hard joins and folds":"24 k3 numerical windows over 2.000; 40 hard comparisons have no grain denominator; 50 mapped folds have no exact pair. Independent eyes not supplied.",
      "Installed row border cut, longest rail, hard joins and folds":"Actual t3: top/bottom 2016 px/4 tiles, sides 834 px/10 tiles. 52 mapped folds lack a pair. C11: 32 k3 above 2.000. Grain screen (not C11): 40/48 no denominator, 8 over. No independent cap/fold read.",
      "Installed t5, compare lower support without replacing t1":"Six t5 lays; 32 incomplete k3 windows; 252 mapped folds without an exact pair; top/bottom 1886 px/3 tiles; sides 978 px/31 tiles; not standing t1.",
      "Iron installed shortest/widest real-use fold and corners":"Six iron lays kept, 26 distinct size/slice keys; 110 mapped folds with no exact pair. 32 k3 windows over 2.000; 48 hard pairs lack a grain denominator. No KP42 independent blind eye. The six oak lays are separate.",
    }
    for r in base:
        r["reading"]=r["reading"].replace("NUMBERED-DETAIL-DRAFT.tsv","NUMBERED-DETAIL-VERIFIED.tsv")
        r["reason"]=fixes.get(r["this owed read"],r["reason"])
    order=sorted(base+pause+dread+plaque+health+native+bounds+rest,key=lambda r:r["K"])+sorted(by+ink,key=lambda r:r["part"])
    write_rows(OUT/"KBA-REDRAW-65.tsv",order)
    write_rows(OUT/"NUMBERED-DETAIL-VERIFIED.tsv",detail)
    (OUT/"SECOND-PROOFS.json").write_text(json.dumps(dict(controls=controls,additional_raw_sources=sources,page_narrow_wide=pairs,health_counts=counts,
        scratch=groups,way3_lays4=way,panel_ink=ink_info,filed_status=filed_status(),mail_shas=mails),indent=2,allow_nan=False)+"\n")
    with ZipFile(OUT/"KBA-REDRAW-65-1to1.zip","w",compression=ZIP_STORED) as out:
        for k,b in sorted(crops.items()): out.writestr(k,b)
        out.writestr("SHA256SUMS","".join(sha(b)+"  "+k+"\n" for k,b in sorted(crops.items())))
    with ZipFile(OUT/"KBA-REDRAW-65-1to1.zip") as a:
        assert a.testzip() is None and all(a.read(k)==b for k,b in crops.items())
    print("summary",len(order),len(detail),"proofs",len(crops),"rasters",sources)
    print("screen_pairs",pairs)
    print("panel_ink",{k:v for k,v in ink_info.items() if k!="title_150"})
    print("pin files",len(M),"Dread",len(dread),"pause",len(pause),"native",len(native))


if __name__=="__main__":
    final_main("--fetch-sources" in sys.argv)
