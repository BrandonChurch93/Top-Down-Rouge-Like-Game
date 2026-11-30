"""Measure Twin Charge body candidates; no art or new hazard drawn."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image,ImageDraw
import cv2

S=Path(__file__).resolve().parents[1]; R=S.parent
mode=sys.argv[1] if len(sys.argv)>1 else "t1"
tile="AT170-1"
def get(p):return json.loads(p.read_text())
def save(p,v):p.write_text(json.dumps(v,indent=2,ensure_ascii=False)+"\n")
def measure(stem):
    im=Image.open(S/f"clean/{stem}.webp").convert("RGB")
    a=np.asarray(im)
    ex=[int(np.all(a==value,axis=-1).sum()) for value in ([205,36,73],[230,57,98])]
    b=np.asarray(im.resize((1100,619),Image.Resampling.LANCZOS),dtype="int16")
    return im,a,ex,b

p=S/"notes/AT170.json"; n=get(p); t=n["tiles"][tile]
f=S/f"tests/{tile}.json"; d=get(f)
sp=S/"log/gen.jsonl"
def logged(pic,k,secs):
    for line in sp.read_text().splitlines():
        j=json.loads(line)
        if j.get("pic")==pic and j.get("take")==k and j.get("ok"):return
    with sp.open("a") as log:log.write(json.dumps(dict(pic=pic,take=k,ok=True,attempt=1,secs=secs))+"\n")
plain="EN126-1 better take 2, shown with its fault"
t["restsOn"]=[plain,"EN99-1 better take 2, shown with its fault (detached face 0.427 of body length, card 0.81)","FX11-2"]
t["sourceDecision"]="STATED root released the desk-closed local EN126-1 t2 ahead of landing. Lower broad face is .976 vs .76–.86. Took identity only; 1.5 L faces at 1.85 L body re-specified independently. Charge cue passed as one cropped FX11-2 mark, not a plate grid. Code marks are separate from drawn body candidates."
cmd="python3 r6/code/AT170-1_draw_report_knight.py "+mode
def item(what,val,limit,ok):return dict(what=what,tool="AT170-1_draw_report_knight.py",
    command=cmd,value="MEASURED "+str(val),limit=limit,**{"pass":ok})
rim=np.ones((619,1100),bool); rim[16:-16,16:-16]=False
def pairs(images):
    return [round(float(np.mean(np.abs(a[rim]-b[rim]))),3) for a,b in images]

if mode=="t1":
    k=["m1","m2","m3"]
    refs=[f"{tile}_{v}_t1" for v in k]
    imgs=[measure(p) for p in refs]
    out=[]
    for i,m in enumerate(t["moments"],1):
        if m["k"]=="2a":continue
        m.update(show=f"{tile}_m{m['k']}",**{"from":"Round 6 drawn moment; charge cue supplied by code after review"})
        if m["k"]=="1":m.update(name="first tell",time="First tell 1.1 s")
        elif m["k"]=="2":m.update(name="first impact and second tell",time="First impact + second tell, 1.1–2.1 s")
    reg=pairs([(imgs[i][3],imgs[j][3]) for i,j in ((0,1),(0,2),(1,2))])
    out.append(item("T1 normalized outer 16 px RGB MAD, all pairs",f"m1–m2 {reg[0]}, m1–m3 {reg[1]}, m2–m3 {reg[2]} /255","Each ≤9/255",max(reg)<=9.))
    points=[
        [(206,118),(222,112),(238,117),(254,130),(265,145),(257,149),(249,139),(236,132),(221,123),(206,123)],
        [(258,130),(270,114),(286,115),(299,129),(307,143),(299,148),(284,148),(277,154),(259,145)],
        [(132,188),(145,172),(162,173),(173,183),(180,195),(168,200),(155,206),(137,205)],
    ]
    for i,(st,((im,a,ex,b)),poly) in enumerate(zip(refs,imgs,points),1):
        preview=im.resize((528,352),Image.Resampling.LANCZOS)
        mask=Image.new("L",preview.size); ImageDraw.Draw(mask).polygon(poly,fill=255)
        hsv=cv2.cvtColor(np.asarray(preview).astype("float32")/255.,cv2.COLOR_RGB2HSV)
        h=hsv[:,:,0][(np.asarray(mask)>0)&(hsv[:,:,1]>.21)&(hsv[:,:,2]>.21)]
        plum=float((np.logical_and(h>=265,h<=325)).mean()*100)
        median=float(np.median(h))
        out.append(item(f"T1 m{i} cap HSV, hand-tagged crown region",f"H median {median:.1f}°, {plum:.1f}% of selected pixels in 265..325; cap edge may include moss/stem", "Median H 265–325°; desk confirms individual caps",265<=median<=325))
        for q in poly:ImageDraw.Draw(preview).ellipse((q[0]-2,q[1]-2,q[0]+2,q[1]+2),outline="#c4f2fe")
        preview.save(S/f"tmp/{st}_caps.png")
        if i==3:out.append(item("T1 m3 clean recovery exact danger core RGB",f"{ex[0]} #CD2449 pixels; {ex[1]} #E63962 pixels","0 #CD2449",ex[0]==0))
        logged(f"{tile}_m{i}",1,(51,48,47)[i-1])
    q=d["entries"][0]
    q["pics"]=refs
    q["code"]=out
    q["note"]="All three violet crown and visible paired trailing spirals. The ACE1 style anchor bled into the border: m2 ruins/water/ornamental edge, m3 a near-copy of a busy staging layout rather than open Gloaming Glade. All three model files are 1536×1024. m1 open moss is the strongest base. No code mark applied to unreviewed pictures. Need a written desk fault before any retake; m2a held briefly for m2/m3 usable references."
    d["entries"][2]["note"]="New m1/m2 use the phase and time their draw entry names; m3 reads Recovery 0.9 s, skid from caption-times AT80-1. New m2a will carry the original second-run strike Print."

if mode=="t2":
    names=[f"{tile}_{v}" for v in ("m1_t1","m2_t2","m3_t2")]
    items=[measure(p) for p in names]
    mad=pairs([(items[i][3],items[j][3]) for i,j in ((0,1),(0,2),(1,2))])
    q=d["entries"][0]
    q["pics"]=list(dict.fromkeys(q["pics"]+names[1:]))
    q["code"]=[r for r in q["code"] if not r["what"].startswith("T2")]
    for r in q["code"]:
        if r["what"].startswith("T1 m") and "HSV" in r["what"]:
            r["pass"]=None
            r["limit"]="Broad-tag diagnostic only; use desk cap-only check"
    q["code"] += [
        dict(what="T1 partner cap-only verification",tool="Independent desk 5×5 cap medians",command="Independent desk named cap samples",
             value="STATED desk: m1 296.8–315.3°, m2 292.5–297.6°, m3 295.5–298.8°; broad ROI mixed in moss/stems.",
             limit="Each named cap median 265–325°",**{"pass":True}),
        item("T2 native normalized outer 16 px RGB MAD",f"m1–m2 {mad[0]} /255, m1–m3 {mad[1]} /255, m2–m3 {mad[2]} /255","Each ≤9/255",max(mad)<=9.0),
        item("T2 m3 native exact danger palette RGB",f"{items[2][2][0]} #CD2449; {items[2][2][1]} #E63962","0 #CD2449",items[2][2][0]==0),
    ]
    for i,centres in ((2,[(323,124),(315,134),(303,145)]),(3,[(178,170),(170,178),(157,188)])):
        im=items[i-1][0].resize((520,346),Image.Resampling.LANCZOS)
        a=cv2.cvtColor(np.asarray(im).astype("float32")/255.,cv2.COLOR_RGB2HSV)
        vals=[round(float(np.median(a[y-2:y+3,x-2:x+3,0])),1) for x,y in centres]
        dra=ImageDraw.Draw(im)
        for x,y in centres:dra.rectangle((x-2,y-2,x+2,y+2),outline="#c4f2fe")
        im.save(S/f"tmp/{names[i-1]}_cap_centers.png")
        q["code"].append(item(f"T2 m{i} rough crop 5×5 hue medians (diagnostic)",vals,"Use desk cap-only tags; hand crops can include moss",None))
        logged(f"{tile}_m{i}",2,{2:34,3:35}[i])
    q["note"]="Written faults m2/m3 t1: open-floor Keep and border ∆>9/255. T2 uses open m1 background as locked input, correct right turnaround and left skid, no ruins/stream/figures/frame. Some remaining raster border drift may be visible/readable in the numeric test. Both original takes kept. No t3; desk picks terminal if necessary. Angled lane reserved for code on accepted/terminal bodies."
    t["retakeEvidence"]="T2 m2 and m3 restore open moss and remove staged props. Crop of named ACE brushwork rather than full scene; named m1-open LA7 floor locked with single designated foreground-safe input mask, never changed in any returned picture by code."

if mode=="tell-final":
    q=d["entries"][0]
    q["pics"]=[z for z in q["pics"] if z!=f"{tile}_m1_c_t1"]
    q["code"]=[z for z in q["code"] if z["what"]!="Desk t2 exact cap centres"]
    for r in q["code"]:
        if r["what"].startswith("T2 m") and "hue medians" in r["what"]:
            r["pass"]=None
            r["limit"]="Rough author locations, not the measured cap test; use independent desk cap-only tags."
    q["code"].append(dict(what="Desk t2 exact cap centres",tool="Independent desk cap-only 5×5 medians",command="Independent tagged actual cap centres",
        value="STATED desk: m2 284.3–287.9°, m3 293.5–304.7°; exact m3 danger 0/0.",limit="H 265–325° at caps",**{"pass":True}))
    q["note"]="Desk selected open m1 t1, and m2/m3 t2 terminal better (11.051/10.634 vs m1 >9; open Keep fixed, plum caps pass). All drawn takes retained. Immutable code-only tells are separate adjuncts on those picked bodies; original palettes and silhouettes unchanged. M1 code comparator first draft held locally, only the t2 intact warning delivered."
    t["retakeEvidence"]+=" STATED desk selected both t2 terminal better with residual m1 baseline border fault. No retake after t2."

if mode in ("m2a","m2a-t2"):
    take=1 if mode=="m2a" else 2
    key=f"{tile}_m2a_t{take}"
    ref=measure(f"{tile}_m1_t1")
    current=measure(key)
    rb=pairs([(ref[3],current[3])])[0]
    q=d["entries"][1]
    q["pics"]=list(dict.fromkeys(q["pics"]+[key]))
    q["code"]=[r for r in q["code"] if not r["what"].startswith(f"M2a t{take}")]
    q["code"].append(item(f"M2a t{take} border mean absolute RGB difference",f"{rb} /255 vs m1 t1","≤9/255",rb<=9.))
    if take==1:
        im=current[0].resize((780,520),Image.Resampling.LANCZOS)
        hsv=cv2.cvtColor(np.asarray(im).astype("float32")/255.,cv2.COLOR_RGB2HSV)
        pts=[(342,228),(319,244),(332,260)]
        values=[round(float(np.median(hsv[y-2:y+3,x-2:x+3,0])),1) for x,y in pts]
        q["code"].append(item("M2a t1 cap 5×5 center hue medians",values,"265–325°",all(265<=v<=325 for v in values)))
        t["m2aInputs"]="AT170-1 m2 and m3 better take 2, shown with their residual border faults; EN126-1 better take 2, shown with its slab-width fault; isolated FX11-2 Charge shape crop."
    else:
        native=[np.asarray(Image.open(S/f"gen/{pic}.png").convert("RGB").resize((1100,619),Image.Resampling.LANCZOS),dtype="int16") for pic in (f"{tile}_m1_t1",key)]
        raw=pairs([(native[0],native[1])])[0]
        q["code"].append(item("M2a t2 generator's own border from immutable native PNGs",f"{raw} of 255 vs accepted Round 6 m1", "≤9/255",raw<=9.))
        t["m2aRawBorder"] = f"MEASURED the generator's own border: {raw} of 255 (native originals normalized to 1100×619); delivered q92 retake before join: {rb} of 255 against accepted m1."
        im=current[0].resize((780,520),Image.Resampling.LANCZOS)
        hsv=cv2.cvtColor(np.asarray(im).astype("float32")/255.,cv2.COLOR_RGB2HSV)
        pts=[(331,222),(349,199),(380,185),(366,213),(392,199)]
        values=[round(float(np.median(hsv[y-2:y+3,x-2:x+3,0])),1) for x,y in pts]
        q["code"].append(item("M2a t2 cap 5×5 center hue medians",values,"265–325°",all(265<=v<=325 for v in values)))
        for x,y in pts:ImageDraw.Draw(im).rectangle((x-2,y-2,x+2,y+2),outline="#c4f2fe")
        im.save(S/f"tmp/{key}_cap_centers.png")
        logged(f"{tile}_m2a",2,34.696)
    q["code"].append(item(f"M2a t{take} exact reserved palette in mark-free draw",current[2],"0 reserved exact RGB before overlays",not any(current[2])))
    q["note"]=f"STATED author visual check: t{take} gallops down-left, foreknuckle reaches and both spiral slabs bound behind with chain. Mark not baked; code on desk-picked body only. Border check may still miss baseline; no restyling for taste."
    name="strike (second run)"
    caps="Strike up to 1.0 s, second run"
    row=dict(k="2a",name=name,time=caps,show=f"{tile}_m2a",**{"from":"new Round 6 body moment, leading segment supplied by code separately"})
    t["moments"]=[m for m in t["moments"] if m["k"]!="2a"]
    t["moments"].insert(2,row)
    want=["First tell 1.1 s","First impact + second tell, 1.1–2.1 s",caps,"Recovery 0.9 s, skid"]
    names=[m["time"] for m in t["moments"]]
    assert want==names and not any("Time not supplied" in s for s in names)
    d["entries"][2]["code"]=[item("Caption reading order",f"4/4 text keys: {'; '.join(names)}","Entry-named redraw phase, or original Print when none; no placeholder",True)]
    if take==1:logged(f"{tile}_m2a",1,36)
save(p,n);save(f,d)
