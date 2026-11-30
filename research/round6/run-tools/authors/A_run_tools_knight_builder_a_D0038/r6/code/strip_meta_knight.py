"""Compile draft strip notes and transcript-linked tests; does not alter art."""
import json,re,sys
from pathlib import Path
import numpy as np
from PIL import Image
from importlib.util import spec_from_file_location,module_from_spec

R=Path(__file__).resolve().parents[2]
G=R/"game"
def load(p): return json.loads(p.read_text())
spec=load(R/"r6/spec/tiles.json")["tiles"]
entries=load(G/"references/ROUND6-ENTRIES.json")
time={}
for line in (G/"research/round6/caption-times.md").read_text().splitlines():
    s=[x.strip() for x in line.split("|")[1:-1]]
    if len(s)>=5 and re.fullmatch("AT[0-9]+-[0-9]+",s[0]):
        time[(s[0],s[1].removeprefix("m"))]=(s[2],s[4])
caps={
"AT104-1":["Tell: reach","Tell: light","Tell: cock","Strike","Tell: second keg cocked","Strike: second burst","Tell: third keg ready","Strike: third burst","Recovery: pats empty rack","Recovery: watches ring","Recovery: grins"],
"AT104-2":["Tell","Tell","Tell","Strike: travel","Strike: impact","Recovery","Recovery","Recovery"],
"AT104-3":["Tell: unhooks","Tell: left keg","Tell: right keg","Tell: front keg","Tell: rear keg","Tell: cowers","Strike","Opening: coughs","Opening: shakes soot","Opening: sits"],
"AT105-1":["Tell","Tell","Tell","Tell","Strike: dive","Strike: impact","Opening: lands","Opening: folds wings","Opening: lowers head"],
"AT105-2":["Tell: flies above","Tell: hover","Tell: lifts block","Strike: impact","Recovery: flies to wall","Recovery: claws stakes","Recovery: tears block"],
"AT105-3":["Tell: lands","Tell: rears","Tell: beak opens","Strike","Recovery: crouch","Recovery: wingbeat","Recovery: takeoff"],
"AT105-4":["Impact","Opening: tumble","Opening: on its back","Opening: pushes up"],
"AT106-4":["Standard lost","Lunge for standard","Opening: standard is down","Recovery"],
"AT107-2":["Tell","Tell: three knives shown","Tell: hand cocked back","Strike: releases knives"],
"AT108-2":["Tell: unshoulders","Tell: sets barrel down","Tell: slaps lid","Tell: first fuse","Tell: turns","Tell: runs","Tell: looks back","Strike: explosion","Opening","Opening: wipes brow","Opening: lights match"],
"AT108-3":["Tell","Tell","Tell","Tell","Strike: first dive","Strike: first impact","Bank","Tell: second lane","Tell: waits","Strike: second dive","Strike: second impact","Opening: perch"],
"AT109-2":["Escape","Escape","Escape: waves tail"],
"AT110-1":["Tell","Tell","Tell: weapon back","Tell: weapon stays back","Tell","Strike"],
"AT110-2":["Tell","Tell","Tell","Tell","Strike","Recovery","Recovery: pikes sink","Opening: upright guard"],
"AT110-3":["Tell","Tell","Tell","Tell: low hook","Tell","Strike"],
"AT110-4":["Tell","Tell","Tell","Tell","Strike: low hook enters","Recovery","Recovery","Recovery"],
"AT111-1":["Tell","Tell","Tell","Tell: banner lifted","Strike: two Rammers"],
"AT111-2":["Second gate","Drops helm and flag","Snaps haft","Low ready stance"],
"AT177-2":["K1: low miss","K2: braces","K3: knee lands","K4: grip loosens","K5: shaft settles","K6: still"]
}
dt=spec_from_file_location("d",G/"research/round6/tools/danger_check.py")
d=module_from_spec(dt);dt.loader.exec_module(d)

def a(p):
    return np.asarray(Image.open(p).convert("RGB").resize((1100,619),Image.Resampling.LANCZOS))
def path(n,old=False):
    b=R/("r5/clean" if old else "r6/clean")
    x=b/(n+".webp")
    return x

def add_report(tile,pic,old):
    p=path(pic)
    out=[]
    n=pic.split("_m")[1].split("_t")[0]
    im=a(p)
    def entry(what,value,limit,ok):
        return dict(what=pic+": "+what,tool="r6/code/strip_meta_knight.py",command="python3 r6/code/strip_meta_knight.py "+tile.split("-")[0],value="MEASURED "+value,limit=limit,**{"pass":bool(ok)})
    if tile in ("AT104-3","AT170-3","AT171-1","AT171-3"):
        exact=int((im==[205,36,73]).all(axis=2).sum())
        if tile=="AT104-3":
            _,count,*_=d.measure(np.concatenate([im,np.ones((619,1100,1),np.uint8)*255],axis=2),())
            out.append(entry("default danger mask at 1100 px",str(count),"<200",count<200))
        elif tile!="AT171-1" or n=="3":
            out.append(entry("exact reserved stroke in resampled clean RGB",str(exact),"0",exact==0))
        if tile!="AT104-3":
            clean=path(old+"_m1_t1",True)
            if clean.exists():
                ref=a(clean)
                border=np.ones((619,1100),bool);border[16:-16,16:-16]=False
                mad=float(np.abs(im.astype(np.int16)-ref)[border].mean())
                out.append(entry("mean border RGB difference, outer 16 px",f"{mad:.3f}/255","<=9/255",mad<=9))
    if tile in ("AT108-4","AT171-2"):
        clean=path(old+"_m"+n+("_t2" if tile=="AT171-2" and n=="2" else "_t1"),True)
        ref=a(clean)
        mask=np.zeros((619,1100),bool)
        mask[285:441,208:1099]=True
        mad=float(np.abs(im.astype(np.int16)-ref)[~mask].mean())
        im2=np.concatenate([im,mask[...,None].astype(np.uint8)*255],axis=-1)
        _,danger,*_=d.measure(im2,())
        out.append(entry("RGB mean outside conservative annotated former lane/guard envelope",f"{mad:.3f}/255","<=6/255",mad<=6))
        out.append(entry("default danger mask inside former lane/guard envelope",str(danger),"0",danger==0))
    return out

requested=set(sys.argv[1:])
merge="--merge" in requested
requested.discard("--merge")
for sheet in sorted(requested):
    author="knight_builder_a"
    notes=dict(sheet=sheet,author=author,workingPicks=[],planGaps=[],passedIn={},tiles={})
    previous=load(R/"r6/notes"/(sheet+".json")) if merge else None
    if previous:
        for field in ("workingPicks","planGaps"):
            notes[field]=previous.get(field,[])
    for tile,sp in spec.items():
        if sp["sheet"]!=sheet: continue
        old=sp["follows5"]
        def order(k):
            m=re.match(r"(\d+)(.*)",k)
            return (int(m[1]),m[2])
        new={x.split("_m")[1]:x for x in sp["draw"]}
        oldmom={x.split("_m")[1]:x for x in sp["r5pics"] if "_m" in x}
        recs=[entries[x["idx"]] for x in sp["entries"]]
        generated={x for p in (R/"r6/clean").glob(tile+"_m*_t*.webp") for x in [p.stem.rsplit("_t",1)[0]]}
        # Detect the actual new keys from the author-side picture IDs.
        new.update({x.split("_m")[1]:x for x in generated if "_c" not in x})
        s0=recs[0]["source"]
        if "caption-times.md" in s0 and len(recs)>1:
            s0=next((r["source"] for r in recs if "caption-times.md" not in r["source"]),s0)
        file=s0.split(",",1)[0]
        head=s0.split(",",1)[-1].strip().replace("**","")
        for k in sorted(oldmom.keys()|new.keys(),key=order):
            if not oldmom.get(k) and new[k] not in generated: continue
            mark=tile+"_m"+k+"_c"
            kname,pr=time.get((old,k),("",""))
            if not pr and k[-1:].isalpha() and tile in ("AT129-2","AT132-2"):
                kname,pr="Strike","Strike 0.30 s"
            if tile=="AT171-1" and k=="1a":
                kname,pr="Strike: first dive","Strike up to 1.2 s, first dive"
            if not kname:
                i=order(k)[0]-1
                tag=caps.get(tile,[])
                kname=tag[i] if i<len(tag) else f"Key {k}"
            if not pr and tile=="AT177-2":
                pr=f"{(int(k)-1)*.5:.2f} s"
            show=mark if mark in generated else new.get(k)
            if show not in generated: show="r5:"+oldmom.get(k,"")
            m=dict(k=k,name=kname,time=pr,show=show,**{"from":"kept old pose" if show.startswith("r5:") else "Round 6 moment"})
            if k in ("1","2") and tile in ("AT170-3","AT171-3"):
                m["name"] += " (mark not to scale, see plate)"
            notes["tiles"].setdefault(tile,dict(kind="strip",name=sp["name"],follows=old,card=dict(name=head,file=file,heading=head),moments=[],extra=[],change=" ".join(r["change"] for r in recs if r["action"]!="by code") or recs[0]["change"],restsOn=sp["after"]))["moments"].append(m)
        notes["passedIn"][tile]=list(dict.fromkeys(q for row in recs for q in row["pass_in"]))
        if tile not in notes["tiles"]: continue
        notes["tiles"][tile]["extra"]=[dict(pic=p.stem.rsplit("_t",1)[0],what="Code plate") for p in sorted((R/"r6/clean").glob(tile+"_plate*_t1.webp"))]
        T=dict(tile=tile,by=author,entries=[])
        for s,e in zip(sp["entries"],recs):
            out=[]
            draw=s["draw"]
            if e["action"]=="add moment":
                draw=[x for x in generated if x.rsplit("_m",1)[1][-1].isalpha() and not x.endswith("_c")]
            if e["action"]=="by code":
                draw=s["code"]
            pics=sorted(p.stem for x in draw for p in (R/"r6/clean").glob(x+"_t*.webp"))
            if e["action"]!="by code":
                for p in pics: out+=add_report(tile,p,old)
            tag="Awaiting by-code overlay/plate" if e["action"]=="by code" and s["kind"]!="captions" and not pics else ("Caption service; notes carry lookup rows" if s["kind"]=="captions" else ("Numeric tests in the named line not listed under code require annotated body/part endpoints at the desk; they have not been claimed as passing." if pics else "Waiting on named prerequisites or first picture."))
            T["entries"].append(dict(n=s["n"],follows=e["follows"],way=e["action"],pics=pics,code=out,reviewer=[e["test"]] if e["test"] else [],build=[],note=tag))
        tf=R/"r6/tests"/(tile+".json")
        if previous:
            prior=previous.get("tiles",{}).get(tile,{})
            for field,v in prior.items():
                if field not in {"moments","extra"}:
                    notes["tiles"][tile][field]=v
            tnew=notes["tiles"][tile]
            prmom={m["k"]:m for m in prior.get("moments",[])}
            for m in tnew["moments"]:
                oldm=prmom.get(m["k"],{})
                for k,v in oldm.items():
                    if k not in ("show","from") and v: m[k]=v
            ex={k["pic"]:k for k in tnew["extra"]}
            ex.update({k["pic"]:k for k in prior.get("extra",[])})
            tnew["extra"]=list(ex.values())
            oldtests={q["n"]:q for q in load(tf)["entries"]} if tf.exists() else {}
            for i,q in enumerate(T["entries"]):
                oldq=oldtests.get(q["n"])
                if not oldq: continue
                if not set(q["pics"])-set(oldq["pics"]):
                    T["entries"][i]=oldq
                elif oldq["pics"]:
                    q["pics"]=list(dict.fromkeys(oldq["pics"]+q["pics"]))
        tf.write_text(json.dumps(T,ensure_ascii=False)+"\n")
    (R/"r6/notes"/(sheet+".json")).write_text(json.dumps(notes,ensure_ascii=False)+"\n")
