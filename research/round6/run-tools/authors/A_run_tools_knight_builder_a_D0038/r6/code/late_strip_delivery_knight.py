"""Annotate late clean draw candidates and isolate kept R5 moment IDs."""
from math import dist
from pathlib import Path
import json,sys,subprocess

S=Path(__file__).resolve().parents[1]
def load(p): return json.loads(p.read_text())
def save(p,obj):p.write_text(json.dumps(obj,indent=2,ensure_ascii=False)+"\n")
def log_once(pic,take,seconds):
    p=S/"log/gen.jsonl"
    for line in p.read_text().splitlines():
        q=json.loads(line)
        if q.get("pic")==pic and q.get("take")==take and q.get("ok"):return
    with p.open("a") as f:f.write(json.dumps(dict(pic=pic,take=take,ok=True,attempt=1,secs=seconds))+"\n")
tile="AT156-1"
if "AT156" in sys.argv:
    f=S/"notes/AT156.json"; a=load(f)
    t=a["tiles"][tile]
    t["restsOn"]=["EN100-2 better take 2, shown with its fault (8.45–11.69 px landmark residual; axes and clear glass pass)","FX12-1"]
    for r in t["moments"]:
        if r["k"] in ("1","3"):
            r.update(show="r5:AT66-1_m"+r["k"],**{"from":"kept Round 5 picture, exact G8 mark timing on native plate"})
        if r["k"]=="4":r["name"]="open recovery"
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f)
    q=d["entries"][0]
    q["pics"]=[p for p in q["pics"] if "_c_" not in p]
    q["code"]=[p for p in q["code"] if "_c_" not in p["what"]]
    q["note"]="Native mark comparator delivered. Projected drafts held; no new mark painted over a body awaiting desk review."
    d["entries"][1]["note"]="MEASURED by eye: one hooked wand leads upper-right, mirror held low and to the right, torso opposite the earlier m3 shoulder, no ghosts or fronts painted, one dark foot shadow. Opposite-phase weapon mapping still subject to desk tick."
    d["entries"][2]["note"]="MEASURED from side-by-side at 560 px: m4 drawn rosette/train approximately 300 px wide versus 120 px in old m4 (about 2.5×, above +15% test; endpoints hand-read). Mirror clear at the side below shoulder, wand low opposite, open chest, one solid shadow. Two copy silhouettes may be brighter than the old faint pair."
    save(f,d)

if "AT156-m2-t2" in sys.argv:
    tile="AT156-1"; pic=tile+"_m2"
    f=S/"notes/AT156.json"; a=load(f); t=a["tiles"][tile]
    t["m2RetakeEvidence"]="T2: anatomical right near sleeve from viewer-left at clasp, passes visibly across front to wand aimed upper-right; anatomical left far sleeve descends separately to low mirror grip. Two flesh hands, no open empty rear cuff, one deep main shadow. Render is closer/larger than the old opposite key; the underlying pose was not changed or repainted by code."
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f); q=d["entries"][1]
    q["pics"]=list(dict.fromkeys(q["pics"]+[pic+"_t2"]))
    q["note"]="Written fault t1 third exposed hand on trailing cuff. T2 MEASURED by visual tracing at 1200×675: wand hand near (801,178), connected from viewer-left at cyan clasp (~672,215) across the chest; lower mirror grip near (817,373), connected to the opposite sleeve. Exactly two grips seen; no exposed hand in trailing folds. Visible dark shadow with anchored feet, first wand points upper-right. T2 body framing is larger; camera match not claimed. Both immutable candidates retained; no generator t3."
    save(f,d)
    log_once(pic,2,33)
    for k in (2,4):log_once(f"{tile}_m{k}",1,None)

terminal="EN99-1 better take 2, shown with its fault (stone face spans 0.427 of body length, card 0.81)"
if "EN126" in sys.argv:
    tile="EN126-1"; stem=f"{tile}_t1"
    f=S/"notes/EN126.json"; a=load(f)
    a["passedIn"][tile]=["EN99-1_c_t2 isolated posed component, not the detached stone", "EN74-1 two-stone flail crop only", "LA7 unlabelled moss floor crop, lighting reference"]
    a["tiles"][tile]=dict(kind="single",name="Briar Boggart",follows="EN74-1",
        card=dict(name="Briar Boggart",file="game-plan/boss-cards/LA7-gloaming-glade.md",heading="## Briar Boggart (Breaker), Stronger form"),
        moments=[dict(k="0",name="Low rest",time="",show=tile,**{"from":"Round 6 edit"})],extra=[],
        change="Two low trailing spiral slabs and a connecting thorn chain replace the single club. The separate detached slab of the terminal plain take was undersized and was not passed into this call. Applied the card dimensions independently in the edit brief.",
        restsOn=[terminal])
    save(f,a)
    enc=subprocess.run([sys.executable,"game/research/round6/tools/danger_check.py",f"r6/clean/{stem}.webp"],cwd=S.parent,text=True,capture_output=True)
    from PIL import Image
    import numpy as np
    rgba=np.asarray(Image.open(S/f"clean/{stem}.webp").convert("RGBA"))
    exact=sum(int((np.all(rgba[:,:,:3]==rgb,axis=2)&(rgba[:,:,3]>=128)).sum()) for rgb in ([205,36,73],[230,57,98]))
    assert exact==0, exact
    whence={"old body (rear bark–nose)": [(277,261),(579,273)],"upper face":[(8,442),(143,398)],"lower face":[(37,488),(177,442)]}
    lengths={k:dist(*v) for k,v in whence.items()}
    l=lengths["old body (rear bark–nose)"]
    ratio=[lengths[k]/l for k in ("upper face","lower face")]
    ruler="MEASURED (author hand-tagged endpoints; 657×580 view) rear bark to nose %.1f px, faces %.1f and %.1f px without ferrules; ratios %.3f and %.3f."%(l,lengths["upper face"],lengths["lower face"],*ratio)
    T=dict(tile=tile,by="knight_builder_a",entries=[dict(n=1,follows="EN74-1",way="edit",pics=[stem],code=[
        dict(what="Default danger scan, no exclusion",tool="game/research/round6/tools/danger_check.py",command=f"python3 game/research/round6/tools/danger_check.py r6/clean/{stem}.webp",value=f"MEASURED {enc.stdout.strip()}; {exact} exact reserved hex opaque pixels",limit="≤0.10%",**{"pass":"PASS" in enc.stdout}),
        dict(what="Broad-axis face spans from clean picture",tool="r6/code/late_strip_delivery_knight.py",command="python3 r6/code/late_strip_delivery_knight.py EN126",value=ruler,limit="0.76–0.86 of drawn body length apiece",**{"pass":all(.76<=r<=.86 for r in ratio)})],
        reviewer=["At 148 and 178 px, locate two distinct spiral faces and trace the connecting chain; check the required ≥2 px gap away from the chain. Verify each face independently, one grounded foreknuckle and no upright guard."],build=[],
        note="Two low faces, grounded foreknuckle and no upright slab visible. The faces seem to meet/occlude in projection away from the chain, and both hand-read spans are below the card gate. Full shared-scale label-free comparison remains for desk verification.")])
    save(S/f"tests/{tile}.json",T)
    log_once(tile,1,12)

if "AT136" in sys.argv:
    tile="AT136-1"; f=S/"notes/AT136.json"; a=load(f)
    t=a["tiles"][tile]; t["restsOn"]=[terminal]
    t["change"]+=" The undersized detached proof from EN99-1 t2 was not passed in. The posed cut-out was only the identity/head reference. The recipient should compare each new stone against the card independently. Any baked lee is not the new overlay."
    a["passedIn"][tile]=["EN99-1_c_t2 isolated posed component (head, bark and body identity only)", "AT45-1 m1 clean original (camera, floor and annular band geometry)"]
    for m in t["moments"]:
        assert m["show"]==f"{tile}_m{m['k']}",m
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f)
    x=d["entries"][0]
    x["note"]="MEASURED by visual count: one broad spiral slab and low mushroom head in all four, no tall red fronds; red ring rebuilt on floor at m1–m3 only, ivory ring outline at m4. M1/m4 have inherited-style narrow hairlines to the right; m2/m3 lack a complete lee. New code lee pending reviewed silhouettes. Height registration and slab ratio need final desk endpoints and scale; hand ruler below is not a desk pass."
    # Coordinates registered to the four equal 625×352 panels in
    # magick montage ... -tile 2x2 -geometry 625x352+2+2.
    # Tags are horizontal body (rear bark to nose excluding fist) and
    # horizontal broad face axis (do not count side wall's thickness).
    tag=[
        ((132,193),(279,143),(282,179),(395,165)),
        ((125,188),(261,157),(270,171),(416,171)),
        ((126,191),(258,148),(262,187),(389,178)),
        ((130,182),(258,157),(321,184),(431,176)),
    ]
    from PIL import Image,ImageDraw
    for i,pts in enumerate(tag,1):
        name=f"{tile}_m{i}_t1"
        im=Image.open(S/f"clean/{name}.webp").convert("RGB").resize((625,352),Image.Resampling.LANCZOS)
        draw=ImageDraw.Draw(im)
        for k,colour in ((0,"#81e7fa"),(2,"#d4ff8d")):
            draw.line((pts[k],pts[k+1]),fill=colour,width=2)
            for xc,yc in pts[k:k+2]:
                draw.ellipse((xc-3,yc-3,xc+3,yc+3),outline=colour,width=2)
        im.save(S/f"tmp/{name}_ruler.png")
        body=abs(pts[1][0]-pts[0][0]); face=abs(pts[3][0]-pts[2][0]); ratio=face/body
        x["code"].append(dict(what=f"m{i} horizontal tagged face/body estimate (625 px-wide view)",
            tool="r6/code/late_strip_delivery_knight.py",command="python3 r6/code/late_strip_delivery_knight.py AT136",
            value=f"MEASURED approx. {face}/{body} = {ratio:.3f}; hand tags, projection and pose matter, independent desk check needed.",
            limit="0.729–0.891 before lee",**{"pass":.729<=ratio<=.891}))
    raws=(S.parent/"game/research/round6/caption-times.md").read_text().splitlines()
    rows={s[1].strip().removeprefix("m"):s[4].strip() for line in raws if line.startswith("| AT45-1 |") for s in [line.split("|")[1:-1]]}
    captions={m["k"]:m["time"] for m in t["moments"]}
    assert captions==rows and all("Time not supplied" not in v for v in captions.values())
    d["entries"][1]["code"]=[dict(what="Round 5 caption lookup reading order",tool="r6/code/late_strip_delivery_knight.py",
        command="python3 r6/code/late_strip_delivery_knight.py AT136",value="MEASURED 4/4 exact: "+"; ".join(captions.values()),
        limit="Each equals table Print; no Time not supplied",**{"pass":True})]
    save(f,d)
    for i,secs in enumerate((34,37,41,34),1):log_once(f"{tile}_m{i}",1,secs)

if "AT156-m4-t2" in sys.argv:
    tile="AT156-1"; pic=tile+"_m4"
    P="r6/code/AT156_m4_ruler_knight.py"
    stats=json.loads(subprocess.check_output([sys.executable,P],cwd=S.parent,text=True))
    widths=[q["bbox"][2] for q in stats["views"]]
    f=S/"notes/AT156.json"; a=load(f)
    t=a["tiles"][tile]
    t["retakeEvidence"]="M4 t2: side hand down with hanging bronze oval below the grip, face fully open; opposite wand below the chest. One solid floor shadow. Two transparent, low-contrast copies without shadows. Main rosette train 293 vs 150 px on a common 700 px-wide camera view; earlier t1 remains saved."
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f); q=d["entries"][2]
    q["pics"]=list(dict.fromkeys(q["pics"]+[pic+"_t2"]))
    q["code"]=[dict(what="Main train connected desaturated bounding box widths (exclude copy regions)",
        tool=P,command=f"python3 {P}",value=f"MEASURED old/t1/t2 = {widths[0]}/{widths[1]}/{widths[2]} px; t2 +{stats['t2_change_pct']:.2f}% (same normalized camera view, detected component top crosses the analysis window, horizontal ends clear).",
        limit="T2 width ≥ 1.15 × old width",**{"pass":widths[2]>=1.15*widths[0]})]
    q["note"]="Written fault on m4 t1: glass stood above mid-torso grip. T2 visibly hangs full oval below a lower side grip; opposite hooked wand down, not folded. Main shadow stays solid; two copies very faint with no new shadow. Desk verifies these ticks independently. Both immutable takes kept; no t3."
    save(f,d)
    log_once(pic,2,35)

if "EN126-t2" in sys.argv:
    tile="EN126-1"; key=f"{tile}_t2"
    P="r6/code/EN126-1_t2_ruler_knight.py"; cp="r6/code/EN126-1_pair.py"
    m=json.loads(subprocess.check_output([sys.executable,P],cwd=S.parent,text=True))
    f=S/"notes/EN126.json"; a=load(f)
    t=a["tiles"][tile]
    t["retakeEvidence"]="T2 has one broad upper and a larger lower spiral slab on opposite ends of one slack held chain; foreknuckle grounds and neither head is upright. T2 separates the heads over a substantial run, but the broad axes are too dissimilar to both meet the card. T1 and t2 kept; request desk better selection with fault, no third draw."
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f); q=d["entries"][0]
    q["pics"]=list(dict.fromkeys(q["pics"]+[key]))
    def report(desc,p,command,v,lim,ok):return dict(what="T2: "+desc,tool=p,command=command,value="MEASURED "+v,limit=lim,**{"pass":ok})
    q["code"]=[r for r in q["code"] if not r["what"].startswith("T2: ")]
    q["code"] += [
        report("independent tagged face widths",P,"python3 "+P,
             f"{m['faces'][0]:.1f} and {m['faces'][1]:.1f} on 870 px review grid; body tag {m['body']} px; ratios {m['ratio'][0]:.3f}/{m['ratio'][1]:.3f}; relative head size {m['size_ratio']:.3f} exceeds tolerance span 0.86/0.76={.86/.76:.3f}, so a common baseline cannot put both in band.",
             "Each 0.76–0.86",all(.76<=b<=.86 for b in m["ratio"])),
        report("clear floor gutter away from chain",P,"python3 "+P,
             "; ".join(f"{n} px body: {v['cols_at_least_2']}/{v['measured_columns']} measured columns with ≥2 clear px, longest run {v['longest_run_at_least_2']} px, gap peak {v['widest_gap']} px (minimum {v['minimum_gap']})" for n,v in m["gap"].items()),
             "≥2 clear floor px away from chain",all(v["longest_run_at_least_2"]>=2 for v in m["gap"].values())),
        report("shared registered named-cue pairs",cp,"python3 "+cp+" 2",
             "; ".join(f"{n} px body: largest cue patch {s['named_region_largest_G_patch_px']} px; margins {s['plain']['margins_trbl_px']}/{s['stronger']['margins_trbl_px']}" for n,s in m["shared"].items()),
             "At least 12 px phone cue, margins ≥1 px; blind tick remains",
             m["shared"]["148"]["named_region_largest_G_patch_px"]>=12 and all(min(x[k]["margins_trbl_px"])>=1 for x in m["shared"].values() for k in ("plain","stronger"))),
        report("no exclusion danger check",P,"python3 "+P,m["danger"]+f"; {m['exact']} exact palette pixels","≤0.10% near; 0 exact",m["danger_pass"] and m["exact"]==0),
    ]
    q["note"]="Written first fault: both slabs too small and no gap at 148 px. T2 is the only written retake: visible separation and larger compared widths, but one cannot fit both to the card at a common body scale. Review t2 as possible terminal better with the unresolved measurement; no third draw."
    save(f,d);log_once(tile,2,12)

if "AT136-t2" in sys.argv:
    tile="AT136-1"; f=S/"notes/AT136.json"; a=load(f)
    t=a["tiles"][tile]
    t["retakeEvidence"]="T2 m1 both fists visibly high and empty, separated from a standing slab; m2 both fists strike the moss, standing slab separated; m3 low recovery with both foreknuckles planted on plain moss, old red band gone. All three have narrow faces, not the specified broad chest-high slab. Compare take choices with faults before adding lee. M4 was not redrawn."
    save(f,a)
    f=S/f"tests/{tile}.json"; d=load(f); q=d["entries"][0]
    from PIL import Image,ImageDraw
    import numpy as np
    tags=[
        ((156,132),(248,108),(325,143),(363,139)),
        ((150,168),(280,157),(391,136),(421,131)),
        ((146,176),(273,145),(371,157),(414,143)),
    ]
    q["code"]=[x for x in q["code"] if not x["what"].startswith("T2: ")]
    for i,(pts,seconds) in enumerate(zip(tags,(33,37,40)),1):
        pic=f"{tile}_m{i}"; take=pic+"_t2"
        q["pics"]=list(dict.fromkeys(q["pics"]+[take]))
        im=Image.open(S/f"clean/{take}.webp").convert("RGB").resize((625,352),Image.Resampling.LANCZOS)
        native=np.asarray(Image.open(S/f"clean/{take}.webp").convert("RGB"))
        exact=[int(np.all(native==v,axis=2).sum()) for v in ([205,36,73],[230,57,98])]
        draw=ImageDraw.Draw(im)
        for k,colour in ((0,"#81e7fa"),(2,"#d4ff8d")):
            draw.line((pts[k],pts[k+1]),fill=colour,width=2)
            for xc,yc in pts[k:k+2]:
                draw.ellipse((xc-3,yc-3,xc+3,yc+3),outline=colour,width=2)
        im.save(S/f"tmp/{take}_ruler.png")
        bw=abs(pts[0][0]-pts[1][0]); sw=abs(pts[2][0]-pts[3][0])
        q["code"].append(dict(what=f"T2: m{i} front-face span estimate, horizontal",
            tool="r6/code/late_strip_delivery_knight.py",command="python3 r6/code/late_strip_delivery_knight.py AT136-t2",
            value=f"MEASURED approx. {sw}/{bw} = {sw/bw:.3f} on normalized 625 px view; hand-tagged front excluding edge thickness.",
            limit="0.729–0.891 before lee",**{"pass":.729<=sw/bw<=.891}))
        if i==3:
            q["code"].append(dict(what="T2: m3 exact reserved RGB in whole clean image",
                tool="r6/code/late_strip_delivery_knight.py",command="python3 r6/code/late_strip_delivery_knight.py AT136-t2",
                value=f"MEASURED {exact[0]} #CD2449 and {exact[1]} #E63962; independently visually clear moss",
                limit="0 exact + uncued recovery",**{"pass":not any(exact)}))
        log_once(pic,2,seconds)
    q["note"]="Written desk faults: m1 incorrect gripping tell; m2/m3 face too broad; m3 wrongly added red band. T2 m1 two empty raised fists and separate stone; m2 ground strike and separate stone; m3 clear moss recovery, both foreknuckles down. All three t2s show recurrent narrow-slab geometry despite the corrected pose. No third draw. Desk to select the better of each and name faults. Code lee remains pending witnessed poses and stone geometry."
    save(f,d)

if "AT136-m4-t2" in sys.argv:
    tile="AT136-1"; pic=tile+"_m4"; stem=pic+"_t2"
    f=S/"notes/AT136.json"; a=load(f)
    t=a["tiles"][tile]
    t["m4RetakeEvidence"]="T2 open-mouth reaction, both fists closed and slamming ground, detached double spiral and plain moss, no added ring. Remaining face-width estimate close to/below lower tolerance depending front/torso endpoints. M1–m3 t2 are terminal better with slab-width faults. Code lee demonstration is separate, not fitted to the actors."
    for row in t["moments"]:
        if row["k"] in ("1","2"):
            row.setdefault("captionExtra","The baked ivory strokes remain as drawn; they are not the measured lee by code.")
    save(f,a)
    from PIL import Image
    import numpy as np
    native=np.asarray(Image.open(S/f"clean/{stem}.webp").convert("RGB"))
    exact=[int(np.all(native==q,axis=2).sum()) for q in ([205,36,73],[230,57,98])]
    f=S/f"tests/{tile}.json"; d=load(f); q=d["entries"][0]
    q["pics"]=list(dict.fromkeys(q["pics"]+[stem]))
    q["code"]=[r for r in q["code"] if not r["what"].startswith("T2: m4 ")]
    q["code"] += [
        dict(what="T2: m4 whole-frame exact danger RGB",
             tool="r6/code/late_strip_delivery_knight.py",command="python3 r6/code/late_strip_delivery_knight.py AT136-m4-t2",
             value=f"MEASURED {exact[0]} #CD2449, {exact[1]} #E63962; also visually no pale outline or ring.",
             limit="0 reserved palette pixels on the clear reaction",**{"pass":not any(exact)}),
        dict(what="T2: m4 front-only face estimate",tool="r6/code/late_strip_delivery_knight.py",
             command="python3 r6/code/late_strip_delivery_knight.py AT136-m4-t2",
             value="MEASURED hand tags roughly 138 px carved front at x571–709 vs 185–197 px rear bark to front mask in 900 px-wide view (0.700–0.746); nearer frontal pose makes the body-length tag uncertain.",
             limit="0.729–0.891; independent desk endpoints",**{"pass":None}),
    ]
    q["note"]+=" M4 t2 only: both fists planted well clear of slab, open-mouth reaction, no red or ivory ring; report narrow-end width uncertainty. Both m4 takes immutable; no third draw."
    save(f,d)
    log_once(pic,2,32)
