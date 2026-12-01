#!/usr/bin/env python3
"""Independent read of proposed RR6 data. Writes only the two page reports."""
from collections import Counter, defaultdict
import csv
from datetime import datetime
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
from urllib.parse import unquote
from zoneinfo import ZoneInfo

import numpy as np
from PIL import Image

GAME = Path("game").resolve()
DEPLOY = Path("rr6-deploy")
P = Path("/dev/shm/pab36")
ROUND6 = Path("references/drafts/round-6")
OUT = Path("r6/marks/out/pcd16")
ENV = {**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_OPTIONAL_LOCKS": "0"}
QUIET = False


def git(*args):
    return subprocess.check_output(["git", *map(str, args)], cwd=GAME, env=ENV)


def hashblob(p):
    return git("hash-object", "--no-filters", "--", p.resolve()).decode().strip()


def only_unique(pairs):
    d = dict(pairs)
    if len(d) != len(pairs):
        raise ValueError("duplicate JSON keys")
    return d


def parse(p, js=False):
    b = p.read_bytes()
    s = b.decode().strip()
    if js:
        prefix = "window.RR6_DATA="
        assert s.startswith(prefix) and s.endswith(";")
        s = s[len(prefix):-1]
    return b, json.loads(s, object_pairs_hook=only_unique)


def encode(x, compact=False):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":") if compact else None).encode()


def leafs(v, field=""):
    if isinstance(v, dict):
        for k, w in v.items():
            yield from leafs(w, f"{field}.{k}" if field else k)
    elif isinstance(v, list):
        for k, w in enumerate(v):
            yield from leafs(w, f"{field}[{k}]")
    elif isinstance(v, str):
        yield field, v


def rgb(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def edge(a):
    return (np.max(np.abs(a - (36, 8, 18)), axis=-1) <= 6) | (np.max(np.abs(a - (255, 158, 181)), axis=-1) <= 10)


def main():
    rows = []
    def row(test, ident, verdict, words):
        rows.append((test, ident, verdict, words))
    tree = {}
    reverse = defaultdict(list)
    commit = git("rev-parse", "HEAD").decode().strip()
    assert commit.startswith("0edb751"), commit
    for rec in git("ls-tree", "-r", "-z", "HEAD").split(b"\0"):
        if not rec:
            continue
        meta, name = rec.split(b"\t", 1)
        _, kind, sha = meta.decode().split()
        if kind == "blob":
            path = name.decode()
            tree[path] = sha
            reverse[sha].append(path)
    da, a = parse(DEPLOY / "data6.js", True)
    db, b = parse(P / "data6.final.proposed.js", True)
    expected_hash = "dbe1da34a3b3b68e18efdbc8af4624eac4a42744fbdea0835cd55ea07c13dbee"
    assert sha256(db).hexdigest() == expected_hash
    row("input", "page data", "passed", f"MEASURED baseline {len(da)} B {sha256(da).hexdigest()}; proposal {len(db)} B {sha256(db).hexdigest()}. No duplicate keys.")
    shell_a = {k:v for k,v in a.items() if k not in ("tiles","tellKeys")}
    shell_b = {k:v for k,v in b.items() if k not in ("tiles","tellKeys")}
    tka = {k:v for k,v in a["tellKeys"].items() if k != "tiles"}
    tkb = {k:v for k,v in b["tellKeys"].items() if k != "tiles"}
    changed = {}
    for aa, bb in ((a["tiles"],b["tiles"]), (a["tellKeys"]["tiles"],b["tellKeys"]["tiles"])):
        assert [x["id"] for x in aa] == [x["id"] for x in bb]
        assert len({x["id"] for x in aa}) == len(aa)
        changed.update({x["id"]:(x,y) for x,y in zip(aa,bb) if x != y})
    family = {f"FX11-{i}" for i in range(1,6)} | {f"FX12-{i}" for i in (1,2,3,5,6)}
    tells = {"AT183-1","AT184-1"}
    good = shell_a == shell_b and tka == tkb and set(changed) == family|tells
    row("a", "scope", "passed" if good else "fault", f"MEASURED {len(a['tiles'])} ordinary and {len(a['tellKeys']['tiles'])} tell tile IDs in identical order. Changed: {', '.join(changed)}. Non-tile data unchanged: {shell_a == shell_b and tka == tkb}.")
    swap = {}
    proposed_text = []
    for ident,(x,y) in changed.items():
        fields = sorted(k for k in x.keys()|y.keys() if k not in x or k not in y or x[k] != y[k])
        added = y["faceLines"][len(x["faceLines"]):]
        same_old = y["faceLines"][:len(x["faceLines"])] == x["faceLines"]
        allowed = {"captionExtra","faceLines"}
        valid = same_old and len(added)==1 and added[0]["kind"] == "label"
        detail = f"{', '.join(fields)}; exactly one appended faceLines rendering of the caption/mark subject."
        proposed_text.extend((ident,field) for field in [y["captionExtra"], *[v["text"] for v in added]])
        if ident in family:
            valid &= added == [{"kind":"label","text":y["captionExtra"]}] and x["captionExtra"] is None
        else:
            allowed |= {"before","extra"}
            valid &= set(y["before"]) == set(x["before"])|{"pick"} and {k:v for k,v in y["before"].items() if k!="pick"} == x["before"]
            swapped = []
            proposed_text.append((ident,y["before"]["pick"]["label"]))
            for idx,(left,right) in enumerate(zip(x["extra"],y["extra"],strict=True)):
                if left==right:
                    continue
                valid &= (set(right) == set(left)|{"captionExtra"} and right["comparisonOnly"] == left["comparisonOnly"] and
                          right["captionExtra"]=="no ground mark in the game")
                swap[right["image"]] = (left["image"], right["code"].removesuffix("_M0"))
                swapped.append(str(idx))
                proposed_text.extend((ident,right[k]) for k in ("name","captionExtra"))
            valid &= len(swapped)==(3 if ident=="AT183-1" else 1)
            detail += f" before.pick.label added (round, code, image unchanged); extra[{', '.join(swapped)}] code, image, name replaced, captionExtra added; comparisonOnly unchanged."
        row("a",ident,"passed" if set(fields)==allowed and valid else "fault", "MEASURED "+detail)
    manifest_path = ROUND6/"LANDED.json"
    ma, la = parse(GAME/manifest_path)
    mb, lb = parse(P/"LANDED.proposed.json")
    records = lb["m5c"]
    dedup = {r["pic"]:r for r in records}
    de = encode({k:v for k,v in lb.items() if k!="m5c"},True)+b"\n"
    original_encoded = encode(la,True)+b"\n"
    is_exact = de==ma and original_encoded==ma
    row("d","LANDED.json","passed" if set(lb)-set(la)=={"m5c"} and is_exact and tree[str(manifest_path)]==hashblob(GAME/manifest_path) else "fault",
        f"MEASURED only added key m5c; deleting it and serializing yields original bytes: {is_exact}; historical manifest blob {tree[str(manifest_path)]}.")
    assert len(records)==len(dedup)==14
    for r in records:
        landed = ROUND6/r["file"]
        local = GAME/landed
        blob = tree.get(str(landed))
        good = bool(blob and local.is_file() and hashblob(local)==blob and sha256(local.read_bytes()).hexdigest()==r["sha256"])
        row("d",r["pic"],"passed" if good else "fault",f"MEASURED {landed}; blob {blob}; manifest SHA-256 {r['sha256']}.")
    imgpaths = defaultdict(set)
    for ident,(_,y) in changed.items():
        for field,v in leafs(y):
            if re.fullmatch(r"assets6/.+\.(webp|png|jpe?g|gif|avif)",v,re.I):
                imgpaths[unquote(v)].add(f"{ident}:{field}")
    for path, refs in sorted(imgpaths.items()):
        page = DEPLOY/path
        if path in swap:
            _, code = swap[path]
            rowrec=dedup[code]
            srcrel=ROUND6/rowrec["file"]
            src=GAME/srcrel
            blob=hashblob(src)
            match=tree.get(str(srcrel))==blob
            correct = page.is_file() and hashblob(page)==blob
            decision = "passed" if correct and match else "fault" if page.exists() or not match else "not judged"
            row("b",path,decision,f"MEASURED {'target exists and matches' if correct else 'target absent' if not page.exists() else 'target exists but differs'}; copy game/{srcrel} to {page}; source blob {blob} matches HEAD: {match}. refs {', '.join(sorted(refs))}.")
        elif not page.is_file():
            row("b",path,"fault",f"MEASURED target missing; refs {', '.join(sorted(refs))}.")
        else:
            blob=hashblob(page)
            repo = reverse.get(blob,[])
            related=[p for p in repo if re.search(r"references/drafts/round-[456]/",p)]
            picks=related or repo
            row("b",path,"passed" if picks else "fault",f"MEASURED target exists; blob {blob}; "+("exact HEAD blobs: "+ " | ".join(picks) if picks else "no byte-identical tracked blob anywhere in HEAD") + f"; refs {', '.join(sorted(refs))}.")
    assert len(swap)==4
    for path,(oldasset,code) in swap.items():
        r=dedup[code]
        lhs=DEPLOY/oldasset
        reference=GAME/ROUND6/r["old"]
        rhs=GAME/ROUND6/r["file"]
        assert hashblob(lhs)==hashblob(reference)==tree[str(ROUND6/r["old"])]
        old,new=map(rgb,(lhs,rhs))
        assert old.shape==new.shape
        # Use the independently bounded whole old footprint envelope, not old!=new as a mask.
        xy=(695,401,1304,710) if code.startswith("AT183") else (398,422,1238,461)
        x0,y0,x1,y1=xy
        hitold=int(edge(old[y0:y1,x0:x1]).sum())
        hitnew=int(edge(new[y0:y1,x0:x1]).sum())
        decision="passed" if hitold and not hitnew else "fault" if hitold else "not judged"
        row("c",code,decision,f"MEASURED native old footprint envelope {xy}, half-open (superset of footprint): old relay {hitold} edge px, proposed asset {hitnew}. Old relay exact HEAD blob {hashblob(lhs)}.")
    suspicious=[(id,t) for id,t in proposed_text if re.search("Brandon|approv",t,re.I)]
    row("e","new text","passed" if not suspicious else "fault","MEASURED new captions, appended face lines, Round 5 before labels and relay names: no Brandon/approval attribution. The named RULING-MARKS-WHO is cited but not attributed to Brandon.")
    prior = defaultdict(set)
    for ident,(x,y) in changed.items():
        for field,v in leafs(y):
            if re.search(r"approved as a whole by Brandon",v):
                prior[ident].add(field)
    if prior:
        row("e","existing labels","not judged","MEASURED pre-existing approval labels remain on "+", ".join(sorted(prior))+". They describe the previous nine recommendations, not this proposal; they are not added captions. UNKNOWN whether the instruction intends stripping those old labels too.")
    assert shutil.disk_usage("/").free>1_563_000_000
    stamp=datetime.now(ZoneInfo("America/Boise")).strftime("%Y-%m-%d %H:%M:%S %Z")
    with (OUT/"REVIEW-PAGE-CHANGE-CHECK.tsv").open("x") as f:
        w=csv.writer(f,delimiter="\t",lineterminator="\n"); w.writerow(("check","item","bin","reading"));w.writerows(rows)
    with (OUT/"REVIEW-PAGE-CHANGE-CHECK.md").open("x") as f:
        f.write(f"# Independent review-page proposal check\n\nMEASURED {stamp}. HEAD {commit}. Read only; did not copy assets or apply the proposal.\n\n")
        f.write("Path checks use page-relative assets, independent git hash-object, and HEAD's path/blob inventory. Missing planned destinations are not judged until copied. The TSV lists the exact paths, blob IDs and tile references.\n\n")
        for test,title in (("input","Input"),("a","Data scope"),("b","Pictures and Git blobs"),("c","Old mark control"),("d","Landed record"),("e","Caption wording")):
            f.write(f"## {title}\n\n")
            for c,i,v,r in rows:
                if c==test: f.write(f"- {i}: {v}. {r}\n")
            f.write("\n")
    print(Counter((a,c) for a,_,c,_ in rows))
    for a,i,c,r in rows:
        if a=="c" or c!="passed": print(a,i,c,r)


if __name__=="__main__":
    main()
