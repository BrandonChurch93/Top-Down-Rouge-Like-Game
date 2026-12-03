#!/usr/bin/env python3
"""Audit the pinned release against the manifest and against its own tables."""
from collections import Counter
import csv
import hashlib
import io
import json
import re
import sys
import numpy as np
from PIL import Image
from kba65_fetch import HERE, manifest, held

M = manifest()
P = "k-measure/"


def raw(path):
    return held(path, M[path])


def table(p):
    return list(csv.DictReader(io.StringIO(raw(p).decode()), delimiter="\t"))


def sha(b):
    return hashlib.sha256(b).hexdigest()


def json_at(p):
    return json.loads(raw(p))


def rgba(p, check=None, size=None, pixel_sha=None):
    b = raw(p)
    if check: assert sha(b) == check, (p, "file SHA")
    with Image.open(io.BytesIO(b)) as im:
        if size: assert tuple(size) == im.size, (p, "size", size, im.size)
        a = np.array(im.convert("RGBA"))
    if pixel_sha: assert sha(a.tobytes()) == pixel_sha, (p, "pixel SHA")
    return a


def ints(text):
    return tuple(map(int, re.findall(r"\d+", text)))


def audit():
    seen = set()
    events = []
    def note(field, actual, expect):
        events.append((field, actual, expect, "matches" if actual == expect else "mismatch"))
    bydir = Counter()
    bytesdir = Counter()
    for p, expected in M.items():
        b = raw(p)
        seen.add(p)
        top, sub, *_ = p.split("/")
        k = f"{top}/{sub}" if "/" in p and len(p.split("/")) > 2 else f"{top}/(top)"
        bydir[k] += 1
        bytesdir[k] += len(b)
    for key, expect in {
        "k-measure/(top)": (14,28975482), "k-measure/cuts": (106,17249236),
        "k-measure/lays": (397,16081820), "k-measure/rasters": (84,41536802),
        "lays4/(top)": (26,2293947), "lays4/layouts": (4,85992),
        "lays-scratch-r6/(top)": (26,2174000), "lays-scratch-r6/layouts": (6,78892),
    }.items():
        note(key, (bydir[key],bytesdir[key]), expect)
    counts = {
        "k_measure":1476,"k_ties":56271,"k_fold_cuts":13,"k_lays":966,"k_lay_seams":11146,
        "k_seams":6985,"laid_larger":72,"sizes_panel.gold":195,"rasters":84,
    }
    tabs = {stem:table(P+stem+".tsv") for stem in (*counts,"k_holders")}
    for k,n in counts.items():
        note(P+k+".tsv rows", len(tabs[k]), n)
    mrow=tabs["k_measure"]
    cells={(x["K"],x["kit piece"],x["id in the tool"],x["shape"],x["Text size"]) for x in mrow}
    draws=[x for x in mrow if x["case: drawn W pt"].strip()]
    note("measure cells", len(cells),396)
    note("measure cells with draws",len(draws)//4,360)
    note("measure cases with draws",len(draws),1440)
    note("measure cells without a draw",len(mrow)-len(draws),36)
    lays=tabs["k_lays"]
    note("lay rows without cases",sum(int(x["cases in the file of the tool (lay.py)"])==0 for x in lays),114)
    note("lay rows with cases",sum(int(x["cases in the file of the tool (lay.py)"])>0 for x in lays),852)
    note("lay rows otherwise tied",sum(int(x["cases of k_measure.tsv with this lay"])==0 for x in lays),389)
    have = set()
    rasters={v["kept here as"]:v for v in tabs["rasters"]}
    for p,v in rasters.items():
        b=raw(P+p)
        assert len(b)==int(v["bytes"]) and sha(b)==v["sha256"] and hashlib.md5(b).hexdigest()==v["md5"], p
        have.add(P+p)
    for raster, v in rasters.items():
        members={x["case: cut"]:x for x in mrow if x["case: cut"] and x["case: picture kept here as"]==raster}
        a=rgba(P+raster, v["sha256"])
        for p,row in members.items():
            assert row["case: picture sha256"]==v["sha256"] and row["case: picture bytes"]==v["bytes"], (raster,p)
            x0,y0,x1,y1=ints(row["case: cut rect in the picture, px"])
            cut=rgba(P+p,row["case: cut sha256"],(x1-x0,y1-y0))
            assert np.array_equal(cut,a[y0:y1,x0:x1]), (p,"cut not exact to parent")
            have.add(P+p)
    note("cuts of screens verified against parent", len([x for x in have if x.startswith(P+"cuts/")]),93)
    for v in tabs["k_fold_cuts"]:
        p=v["the cut"]
        a=rgba(P+p, v["the cut: SHA-256 of the file"], ints(v["the cut: W by H px"]), v["the cut: SHA-256 of its RGBA bytes"])
        parent=rgba(P+v["the parent lay"],v["the parent: SHA-256 of the file"],None,v["the parent: SHA-256 of its RGBA bytes"])
        x0,x1,y0,y1=ints(v["the box in the parent, px, half-open"])
        assert np.array_equal(a,parent[y0:y1,x0:x1]), p
        assert sha(parent[y0:y1,x0:x1].tobytes()) == v["the parent in that box: SHA-256 of its RGBA bytes"], p
        have.add(P+p)
    stemmap={x["files, stem"].removesuffix(".lay.json").removeprefix("lays/"):x for x in lays}
    role_counts=Counter()
    for p in (s for s in M if s.startswith(P+"lays/") and s.endswith(".lay.json")):
        j=json_at(p)
        stem=p.split("/")[-1].removesuffix(".lay.json")
        x=stemmap[stem]
        assert x["piece (id in the tool)"]==j["part"] and x["kind"]==j["kind"], p
        assert int(x["cases in the file of the tool (lay.py)"])==len(j["cases"]), p
        have.add(p); role_counts["maps"]+=1
        if not j.get("lay"):
            role_counts["no lay maps"]+=1
            continue
        s=j["lay"]
        lay=P+"lays/"+s["file"]
        assert x["the lay: kept here as"]==lay.removeprefix(P),p
        assert x["the lay: SHA-256 of the file"]==s["sha256"],p
        assert x["the lay: SHA-256 of its RGBA bytes"]==s["sha256_of_the_rgba_bytes"],p
        assert ints(x["the lay: W by H px"])==tuple(s["size_px"]),p
        rgba(lay,s["sha256"],s["size_px"],s["sha256_of_the_rgba_bytes"])
        have.add(lay); role_counts["lays"]+=1
        for role in ("control","run","grain"):
            key="Way 3 "+role+(" (row field)" if role=="control" else "")+": kept here as"
            wp=x[key]
            if not wp.startswith("lays/"): continue
            if role=="grain":
                b=raw(P+wp)
                assert sha(b)==x["Way 3 grain: SHA-256"],wp
                a=np.load(io.BytesIO(b),allow_pickle=False)
                assert a.dtype==np.dtype("float64") and a.shape==ints(x["Way 3 grain: shape and type"])[:2], wp
            else:
                bp="Way 3 "+role+": "
                a=rgba(P+wp,x[bp+"SHA-256 of the file"],ints(x[bp+"W by H px"]),x[bp+"SHA-256 of its RGBA bytes"])
                if role=="control":
                    assert np.all(a==a[:,:1]),wp
                    assert tuple(a.shape[:2][::-1])==ints(x["Way 3 run: W by H px"]),wp
            have.add(P+wp); role_counts[role]+=1
    for role, expected in {"maps":168,"lays":148,"no lay maps":20,"control":27,"run":27,"grain":27}.items():
        note("kept "+role,role_counts[role],expected)
    for group in ("lays4","lays-scratch-r6"):
        files=table(group+"/FILES.tsv")
        note(group+"/FILES.tsv rows", len(files),29 if group=="lays4" else 20)
        if group=="lays-scratch-r6":
            omitted=set(s.removeprefix(group+"/") for s in M if s.startswith(group+"/")) - {v["file"] for v in files}
            note(group+"/FILES.tsv omissions (blob-bound only or other binding)", len(omitted),12)
        for v in files:
            p=group+"/"+v["file"]
            b=raw(p)
            assert len(b)==int(v["bytes"]) and sha(b)==v["sha256"], p
        for p in (s for s in M if s.startswith(group+"/") and s.endswith(".lay.json")):
            j=json_at(p)
            s=j["lay"]
            rgba(group+"/"+s["file"],s["sha256"],s["size_px"],s["sha256_of_the_rgba_bytes"])
    pixel_named={p for p in M if p.startswith((P+"cuts/",P+"lays/",P+"rasters/"))}
    note("third record cut/map/lay/control/raster files verified twice",len(have),len(pixel_named))
    for x in sorted(pixel_named-have): print("not bound to self-table:",x,file=sys.stderr)
    with (HERE/"AUDIT.tsv").open("w") as f:
        w=csv.writer(f,delimiter="\t")
        w.writerow(("check","measured","stated","agreement"))
        w.writerows(events)
    for e in events: print(*e,sep="\t")
    return not any(x[-1]!="matches" for x in events)


if __name__=="__main__":
    sys.exit(0 if audit() else 1)
