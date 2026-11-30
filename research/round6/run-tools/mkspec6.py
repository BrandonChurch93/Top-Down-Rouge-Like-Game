#!/usr/bin/env python3
"""Round 6 spec, made by code from game/references/ROUND6-ENTRIES.json and the Round 5 landing record.
Writes r6/spec/tiles.json: one object per Round 6 tile (and per plate that takes no code) with its entries and the
PIC ids each entry makes. usage: python3 r6/tools/mkspec6.py   (run again after every git pull of the repo)"""
import json, re, os, sys, collections
W = "/home/user/workspace"
E = json.load(open(f"{W}/game/references/ROUND6-ENTRIES.json"))
L5 = json.load(open(f"{W}/r5/state/landed.json"))["tiles"] if os.path.exists(f"{W}/r5/state/landed.json") else {}
R5 = json.load(open(f"{W}/r6/spec/r5req.json")) if os.path.exists(f"{W}/r6/spec/r5req.json") else {t: v["required"] for t, v in L5.items()}
if L5: json.dump({t: v["required"] for t, v in L5.items()}, open(f"{W}/r6/spec/r5req.json", "w"))
TILE = re.compile(r"^([A-Z]+(?:-[A-Z]+)?\d+(?:-\d+)?)\s*(.*)$")

def moms(s):
    out = []
    for part in s.split(","):
        part = part.strip()
        m = re.fullmatch(r"m(\d+)-m(\d+)", part)
        if m: out += list(range(int(m.group(1)), int(m.group(2)) + 1)); continue
        m = re.fullmatch(r"m(\d+)", part)
        if m: out.append(int(m.group(1))); continue
        return None
    return out

tiles = collections.OrderedDict(); warn = []
for i, e in enumerate(E):
    f = e["follows"]; new = e.get("new"); m = TILE.match(f)
    base, rest = (m.group(1), m.group(2).strip()) if m else (None, f)
    plate_nocode = not new
    key = new or ("PL-" + re.sub(r"[^A-Za-z0-9]+", "-", f).strip("-"))
    t = tiles.setdefault(key, {"tile": key, "sheet": e.get("sheet"), "follows5": base, "group": e["group"], "file": e["file"],
                               "device": e.get("device"), "name": e["name"], "entries": [], "nocode_plate": plate_nocode})
    r5pics = R5.get(base, []); strip5 = any("_m" in p for p in r5pics)
    n = int(e.get("pictures") or 0); act = e["action"]; kind = None; draw = []; code = []; note = None
    take = re.search(r"take (\d+)", rest); rest2 = re.sub(r"\s*take \d+", "", rest).strip()
    if plate_nocode:
        kind = "plate"; code = [key] if "Record take" not in (e.get("change") or "") else []
        if not code: kind = "record"
    elif rest2 in ("captions",): kind = "captions"
    elif rest2.endswith("label"): kind = "label"
    elif rest2 == "plate": kind = "plate"; code = [f"{new}_plate"]
    elif rest2 == "arena plate": kind = "plate"; code = [f"{new}_arena"]
    elif rest2.startswith("new after m") or rest2.startswith("after m"):
        k = int(re.search(r"m(\d+)", rest2).group(1)); kind = "added"
        ids = [f"{new}_m{k}{'abcdefgh'[j]}" for j in range(max(n, 1))]
        if act == "by code": code = ids
        else: draw = ids
    else:
        ms = moms(rest2) if rest2 else None
        if rest2 == "new": ms = [0]; rest2 = ""
        if rest2 and ms is None: note = f"follows not parsed: {f!r}"; ms = []
        if not rest2:
            if strip5: ms = [int(p.rsplit("_m", 1)[1]) for p in r5pics]
            else: ms = [0]
            if act != "by code" and n != len(ms): ms = list(range(1, n + 1)) if n > 1 else [0]
        ids = [(f"{new}_m{k}" if k else new) for k in ms]; kind = "moments"
        if act == "by code": code = [x + "_c" for x in ids]
        else:
            draw = list(ids)
            if n > len(ids) and ids and ms[-1]:
                draw += [f"{new}_m{ms[-1]}{'abcdefgh'[j]}" for j in range(n - len(ids))]
                note = f"{n} pictures for {len(ids)} named moment(s): the extra one(s) are new moments after m{ms[-1]} (default ids; name each by where it sits)"
            elif n != len(draw): note = f"entry says {n} picture(s) to draw, {len(ids)} moment(s) named"
    if act != "by code" and kind in ("captions", "label", "plate"): note = (note or "") + " drawn entry on a caption/label/plate target"
    if note: warn.append(f"{key} | {f} | {act} | {note}")
    t["entries"].append({"n": len(t["entries"]) + 1, "idx": i, "follows": f, "way": act, "kind": kind, "pictures": n, "moments5": rest,
                         "draw": draw, "code": code, "after": e.get("after") or [], "cause": e.get("cause"), "note": note,
                         "take5": int(take.group(1)) if take else None})
for t in tiles.values():
    t["draw"] = sorted({p for en in t["entries"] for p in en["draw"]}); t["code"] = sorted({p for en in t["entries"] for p in en["code"]})
    t["after"] = sorted({a for en in t["entries"] for a in en["after"]}); t["r5pics"] = R5.get(t["follows5"], [])
os.makedirs(f"{W}/r6/spec", exist_ok=True)
json.dump({"made": "by r6/tools/mkspec6.py from ROUND6-ENTRIES.json", "tiles": tiles, "warnings": warn}, open(f"{W}/r6/spec/tiles.json", "w"), indent=0)
nd = sum(len(t["draw"]) for t in tiles.values()); want = sum(int(e.get("pictures") or 0) for e in E)
print(json.dumps({"tiles": len(tiles), "coded": sum(1 for t in tiles.values() if not t["nocode_plate"]), "entries": len(E),
                  "pictures_listed": want, "draw_ids": nd, "code_ids": sum(len(t["code"]) for t in tiles.values()), "warnings": len(warn)}))
if "-v" in sys.argv: print("\n".join(warn))
