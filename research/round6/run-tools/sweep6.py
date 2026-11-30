#!/usr/bin/env python3
"""Round 6 sweep, step 1: the set of Round 5 screen pictures (UI19 to UI54) that no Round 6 entry names in `follows`.
usage: python3 -B r6/tools/sweep6.py [--json]      (run from /home/user/workspace; reads only, writes r6/sweep/set.json)
A `follows` naming a tile covers all its pictures; "UIx-y mA" or "mA-mB" covers those moments.
Ambiguous follows (with "label" or "take N") are taken as NOT covering the shown picture (the wider set) and listed.
Shown copy: where the Round 5 note says the upright phone's top and bottom bands were cropped by code (y 130 to 1852),
the picture is measured on that crop of its clean original; nothing of Round 5 is changed."""
import json, re, glob, sys, collections
from PIL import Image
W = "/home/user/workspace"
L = json.load(open(f"{W}/r5/state/landed.json"))["tiles"]
E = json.load(open(f"{W}/game/references/ROUND6-ENTRIES.json"))
DEVN = {"computer": "computer", "ipad": "ipad", "iPad": "ipad", "phone": "phone", "upright phone": "phone", "phone upright": "phone",
        "sideways": "sideways", "phone held sideways": "sideways", "phone sideways": "sideways"}
notes = {}
for f in glob.glob(f"{W}/r5/notes/UI*.json"):
    for t, v in json.load(open(f))["tiles"].items(): notes[t] = v
cover = collections.defaultdict(set); ambiguous = []   # tile -> set of moments ("*" all)
for e in E:
    x = (e.get("follows") or "").strip(); m = re.fullmatch(r"(UI\d+-\d+)(?: m(\d+)(?:-m(\d+))?)?(.*)", x)
    if not m: continue
    tile, a, b, rest = m.groups()
    if rest.strip():
        ambiguous.append({"follows": x, "entry": e.get("new"), "taken": "not covering (wider set)"}); continue
    if a is None: cover[tile].add("*")
    else: cover[tile].update(range(int(a), int(b or a) + 1))
# root, 29 Nov: pictures added on the wider reading stay measured but are tagged with the entry that names them.
TAGS = {**{f"UI28-{i}_m2": f"label entry only (UI63-{i}), kept picture" for i in range(1, 5)},
        "UI32-1_m3": "has an entry (UI67-1)", "UI32-2_m4": "has an entry (UI67-2)", "UI35-3": "has an entry (UI70-3)"}
out = []; skipped = []
for tile in sorted(L, key=lambda k: [int(n) for n in re.findall(r"\d+", k)]):
    n = int(re.match(r"UI(\d+)", tile).group(1)) if tile.startswith("UI") else 0
    if not 19 <= n <= 54: continue
    note = notes.get(tile, {}); dev = DEVN.get(note.get("device"), None)
    for pic, pv in L[tile]["pictures"].items():
        mm = re.search(r"_m(\d+)$", pic); mo = int(mm.group(1)) if mm else None
        c = cover.get(tile, set())
        if "*" in c or (mo is not None and mo in c) or (mo is None and c):
            skipped.append(pic); continue
        tk = next(t for t in pv["takes"] if t["take"] == pv["shown"])
        f = f"r5/{tk['file']}"; w, h = Image.open(f"{W}/{f}").size
        crop = None
        if dev == "phone" and "central band y 130 to 1852" in (note.get("byCode") or "") and (w, h) == (794, 1981): crop = [0, 130, 794, 1852]
        tag = TAGS.get(pic)
        out.append({"pic": pic, "entry_tag": tag, "tile": tile, "device": dev or "UNKNOWN", "device_note": note.get("device"), "take": pv["shown"], "file": f,
                    "size": [w, h], "shown_crop": crop})
json.dump({"set": out, "ambiguous": ambiguous, "covered": len(skipped)}, open(f"{W}/r6/sweep/set.json", "w"), indent=1)
by = collections.Counter((p["tile"], p["device"]) for p in out); dv = collections.Counter(p["device"] for p in out)
print(f"set {len(out)} pictures in {len({p['tile'] for p in out})} tiles; covered by entries {len(skipped)}; by device {dict(dv)}")
for (t, d), k in sorted(by.items(), key=lambda z: [int(n) for n in re.findall(r'\d+', z[0][0])]): print(f"  {t} {d} {k}")
print("ambiguous follows:", json.dumps(ambiguous))
