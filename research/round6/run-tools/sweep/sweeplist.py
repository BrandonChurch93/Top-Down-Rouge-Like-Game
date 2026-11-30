#!/usr/bin/env python3
"""Write r6/sweep/SWEEP-LIST.md from r6/sweep/sweep.json, set.json and r6/state/kept_measured.json. Reads only."""
import json, os, collections
W = "/home/user/workspace"; S = f"{W}/r6/sweep"
SET = json.load(open(f"{S}/set.json"))["set"]; M = {m["pic"]: m for m in json.load(open(f"{S}/sweep.json"))}
kept = json.load(open(f"{W}/r6/state/kept_measured.json"))
who = {}
for f in os.listdir(f"{S}/handout"):
    if f.startswith("SHARE_"):
        for p in open(f"{S}/handout/{f}").read().split(): who[p] = f[6:-4]
missing = [p["pic"] for p in SET if p["pic"] not in M]
fail = [p["pic"] for p in SET if p["pic"] in M and not M[p["pic"]]["pass"]]
unk = [(p["pic"], c["name"], c.get("unknown")) for p in SET if p["pic"] in M for c in M[p["pic"]]["controls"] + M[p["pic"]]["text"] if c.get("pass") is None and c.get("unknown")]
L = ["# Round 6 sweep list", "",
     "For Project Planner. Measuring only: nothing is drawn from this list until Project Planner writes entries for it (r6/BRIEF.md).",
     "Method: r6/BRIEF.md (the sweep line under Order) and r6/sweep/HOWTO.md. The shape test is LR125. Touch: the drawn frame of each finger control against 48 x 48 pt. Text: the cap height of the smallest text of each kind, by game/research/round6/tools/cap_height.py, passing at cap >= 0.70 x min_pt (11 pt unless noted).",
     "Computer pictures are keys and mouse (`touched: false`): their control sizes are listed in r6/sweep/sweep.json and not tested. Their text is tested.",
     "All values are MEASURED by r6/tools/sweepbox6.py. Boxes are in px of the shown copy (the file, or `shown_crop` inside it). Each failing picture has its boxes drawn in r6/sweep/look/<PIC>.jpg.",
     f"Set: {len(SET)} pictures; measured {len(M)}; failing {len(fail)}; passing {len(M) - len(fail)}." + (f" Not yet measured: {', '.join(missing)}." if missing else ""),
     "Marked by: painter_ab (the first 97), then horse_builder_b, horse_builder_a, look_developer_a, look_developer_b, knight_builder_a and knight_builder_b (shares from r6/tools/sweephand6.py); every share was checked by painter_ab on two pictures.", "",
     "## Failing pictures", "",
     "| picture | device | file | failing box | box (x0, y0, x1, y1) | measured | floor |", "|---|---|---|---|---|---|---|"]
for pic in fail:
    m = M[pic]; f = m["file"] + (f" crop {m['shown_crop']}" if m.get("shown_crop") else "")
    rows = []
    if m["shape"]["pass"] is False: rows.append(("shape (width / height)", "whole picture", f"{m['shape']['ratio']}", m["shape"]["limit"]))
    for c in m["controls"]:
        if c.get("pass") is False: rows.append((c["name"], c["box"], f"{c['pt'][0]} x {c['pt'][1]} pt", "48 x 48 pt"))
    for t in m["text"]:
        if t.get("pass") is False: rows.append((t["name"], t["box"], f"cap {t['cap_pt']} pt (type about {t['type_pt']} pt)", f"{t['min_pt']:g} pt type (cap {round(t['min_pt'] * 0.7, 2)} pt)"))
    for i, r in enumerate(rows):
        L.append(f"| {pic if i == 0 else ''} | {m['device'] if i == 0 else ''} | {f if i == 0 else ''} | {r[0]} | {r[1]} | {r[2]} | {r[3]} |")
L += ["", "## Not measurable (box null)", ""]
L += [f"- {p}: {n}: {u}" for p, n, u in unk] or ["- none"]
L += ["", "## Kept pictures measured under the floor", "",
      "r6/BRIEF.md, METHOD, Kept pictures: where an entry's Change does not name a control, the control is measured and written on the tile. It is not a fault and gives no retake. Flag: inherited-under-floor. Source: r6/state/kept_measured.json (painter_cd, build 11).", "",
      "| tile | entry | picture (take shown) | control | measured | floor | flag |", "|---|---|---|---|---|---|---|"]
for k in kept:
    L.append(f"| {k['tile']} | {k['entry']} | {k['picture']} | {k['what']} | {k['value']} | {k['limit']} | inherited-under-floor (kept-measured, not a fault) |")
L += ["", f"{len(kept)} records on {len({k['picture'] for k in kept})} pictures, {len({k['tile'] for k in kept})} tiles."]
open(f"{S}/SWEEP-LIST.md", "w").write("\n".join(L) + "\n")
print(len(SET), len(M), len(fail), len(unk), len(kept), missing)
