import json, re, sys, os
sys.path.insert(0, "/home/user/workspace/r6/tools_b"); sys.path.insert(0, "/tmp/z")
from rec6 import notes
from pe import blocks
from recPL import TILES, W, TAKE, FAULT
PICKS = {"AT151-1": "AT151-1_plate1: lance front depth 0.50 L (the card gives the 1.60 L width only).",
         "AT152-3": "AT152-3_plate1: the lance head in the fan drawn as a 14-degree wedge (the card names the head, not its width).",
         "AT157-1": "AT157-1_plate1: the moving head drawn 0.60 L deep (the card names only the head)."}
only = sys.argv[1:] or TILES
for t in only:
    tk = TAKE.get(t, 1); sfx = "" if tk == 1 else f"_t{tk}"
    r = json.load(open(f"{W}/tests/boxes/{t}_plate1{sfx}_record.json")); sheet = t.split("-")[0]
    b = [d for d in blocks(t) if "Plate" in d["Change"] or "plate" in d["head"]][0]
    src = b["Source"]; m = re.search(r"([AR]\d)\. ([^,;]+), (The [A-Za-z ]+?)(;|$)", src)
    code, atk, lord = m.group(1), m.group(2).strip(), m.group(3).strip()
    card = {"name": lord, "file": f"game-plan/ENEMIES-lords.md ### {code}. {atk}", "heading": lord}
    pic = f"{t}_plate1_t{tk}"
    what = f"plate 1 by code: the whole 16.00 L floor ({r['land']}) at 96.4 px per L, {len(r['panels'])} panels in time order ({'; '.join(p['name'] for p in r['panels'])}), 1179 px upright-phone box at the same scale"
    p = f"{W}/notes/{sheet}.json"; d = json.load(open(p)) if os.path.exists(p) else {"tiles": {}}
    if t in d["tiles"]:
        e = d["tiles"][t]; e["extra"] = [x for x in e["extra"] if x.get("pic") != pic] + [{"pic": pic, "what": what}]
    else:
        e = {"kind": "plate", "name": atk, "follows": b["head"].split("follows ")[1].split(":")[0], "card": card,
             "moments": [{"k": "0", "name": f"{atk}: arena plate, {len(r['panels'])} panels", "time": "; ".join(p['time'] for p in r['panels']), "show": pic, "from": "Round 6 by code"}],
             "extra": [], "change": b["Change"], "restsOn": [r["land"]]}
    if tk > 1 and e.get("kind") == "plate":
        e["moments"][0].update(show=pic, time="; ".join(p['time'] for p in r['panels']), **{"from": f"Round 6 by code, take {tk} (retake on the desk fault)"})
    if tk > 1:
        e["extra"] = [x for x in e["extra"] if not x.get("pic", "").startswith(f"{t}_plate1")] + [{"pic": f"{t}_plate1_t1", "what": f"take 1, kept: {FAULT[t]}"}] + \
                     ([] if e.get("kind") == "plate" else [{"pic": pic, "what": what + f" (take {tk}, by code, on the desk fault)"}])
        if e.get("kind") == "plate": e["moments"][0]["name"] = f"{atk}: arena plate, {len(r['panels'])} panels"
    e["recordLine"] = (f"{pic}: by code (python3 r6/code/kbb_arena_specs.py {t}{'; kbb_arena.py rev 2 exact masks, live owns shared pixels' if tk > 1 else ''}); rim {r['rim_diameter_px']} px = {r['rim_diameter_L']} L at the entry's 96.4 px per L, "
                       f"phone box 1179 px; every layer measured back from its mask in r6/tests/boxes/{t}_plate1{sfx}_record.json; paint outside the rim 0 on every panel.")
    gaps = ["Arena plates (kbb_arena.py): the gate line runs north-south on the plate with the gate at the bottom (south); each layout is one legal illustrative lock, not a new encounter anchor."]
    if t in PICKS: gaps.append(PICKS[t])
    notes(sheet, {t: e}, workingPicks=gaps, passedIn=[f"{pic}: the {r['land']} clean floor (mark_paint floor_source/prepare_floor); marks only, no bodies"])
    print(t, sheet, "new" if e.get("kind") == "plate" else "extra", card["file"])
