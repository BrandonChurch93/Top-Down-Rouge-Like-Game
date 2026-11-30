#!/usr/bin/env python3
"""Round 6 sweep, step 2: measure the boxes a reviewer marked on one sweep picture, with the logic of r6/tools/boxes6.py.
usage: python3 -B r6/tools/sweepbox6.py <PIC> [<PIC> ...] | --all  [--no-merge]     (R6_ROOT=<folder> to run from a handout; --no-merge leaves sweep.json alone)
Reads r6/sweep/set.json (file, device, shown crop) and r6/sweep/boxes/<PIC>.json:
  {"device": ..., "picture": "r5/clean/...webp", "shown_crop": [x0,y0,x1,y1] or null,  boxes are in px of the SHOWN copy,
   "touched": true|false (computer only, from the plan), "controls": [{"name", "box"} | {"name", "box": null, "unknown": "why"}],
   "text": [{"name", "box", "dark", "min_pt"}], "notes": "..."}
Touch: 48 x 48 pt scaled from the shown picture's width (phone 1179 / sideways 2556 at 3 px per pt, iPad 2048 at 2, computer 1920 at 1).
Text: cap height by game/research/round6/tools/cap_height.py on the shown copy; pass when cap >= min_pt x 0.70.
Writes the result into the box file under "measured" and the merged r6/sweep/sweep.json; for a failing picture
also r6/sweep/look/<PIC>.jpg (boxes drawn, at most 1100 px wide). Never writes outside r6/sweep."""
import sys, os, json, re, subprocess
from PIL import Image, ImageDraw
W = os.environ.get("R6_ROOT", "/home/user/workspace"); S = f"{W}/r6/sweep"; NOMERGE = "--no-merge" in sys.argv
DEV = {"phone": (1179, 3.0), "sideways": (2556, 3.0), "ipad": (2048, 2.0), "computer": (1920, 1.0)}
SET = {p["pic"]: p for p in json.load(open(f"{S}/set.json"))["set"]}
def shown(p):
    im = Image.open(f"{W}/{p['file']}").convert("RGB")
    if p.get("shown_crop"):
        im = im.crop(tuple(p["shown_crop"])); path = f"/tmp/sweep_{p['pic']}_shown.png"; im.save(path); return im, path
    return im, f"{W}/{p['file']}"
def one(pic):
    p = SET[pic]; bf = f"{S}/boxes/{pic}.json"; B = json.load(open(bf)); dev = p["device"]
    im, path = shown(p); w, h = im.size; dw, ppp = DEV[dev]; k = dw / w; ratio = w / h
    shape_ok = (abs(ratio - 0.461) <= 0.005) if dev == "phone" else (2.146 <= ratio <= 2.193) if dev == "sideways" else None
    touched = B.get("touched", dev != "computer")
    M = {"pic": pic, "tile": p["tile"], "entry_tag": p.get("entry_tag"), "device": dev, "file": p["file"], "shown_crop": p.get("shown_crop"), "size": [w, h],
         "shape": {"ratio": round(ratio, 4), "pass": shape_ok, "limit": {"phone": "0.461 within 0.005", "sideways": "2.146 to 2.193"}.get(dev, "no shape test for this device in LR125")},
         "touch_floor_px": round(48 * ppp / k, 1), "text_floor_cap_px": round(11 * 0.70 * ppp / k, 1), "touched": touched, "controls": [], "text": []}
    d = ImageDraw.Draw(im)
    for c in B.get("controls", []):
        if not c.get("box"):
            M["controls"].append({"name": c["name"], "box": None, "pass": None, "unknown": c.get("unknown", "frame unclear")}); continue
        x0, y0, x1, y1 = c["box"]; pw, ph = (x1 - x0) * k / ppp, (y1 - y0) * k / ppp
        ok = None if not touched else (pw >= 47.95 and ph >= 47.95)
        M["controls"].append({"name": c["name"], "box": c["box"], "px": [x1 - x0, y1 - y0], "pt": [round(pw, 1), round(ph, 1)], "floor_pt": 48, "pass": ok})
        d.rectangle(c["box"], outline=(0, 220, 255) if ok is not False else (255, 60, 0), width=3)
    for t in B.get("text", []):
        cmd = [sys.executable, f"{W}/game/research/round6/tools/cap_height.py", path, *map(str, t["box"]), "--device", dev] + (["--dark"] if t.get("dark") else [])
        r = subprocess.run(cmd, capture_output=True, text=True); out = r.stdout + r.stderr
        m = re.search(r"cap height ([\d.]+) pt\s+type size about ([\d.]+) pt", out)
        if not m:
            M["text"].append({"name": t["name"], "box": t["box"], "pass": None, "unknown": out.strip()[-160:]}); d.rectangle(t["box"], outline=(255, 0, 255), width=2); continue
        cap, typ = float(m.group(1)), float(m.group(2)); need = float(t.get("min_pt", 11)); ok = cap >= need * 0.70 - 0.02
        M["text"].append({"name": t["name"], "box": t["box"], "cap_pt": cap, "type_pt": typ, "cap_px": round(cap * ppp / k, 1), "min_pt": need, "pass": ok})
        d.rectangle(t["box"], outline=(120, 255, 0) if ok else (255, 0, 0), width=2)
    fails = [x["name"] for x in M["controls"] + M["text"] if x.get("pass") is False] + (["shape"] if shape_ok is False else [])
    M["fails"] = fails; M["pass"] = not fails; M["notes"] = B.get("notes", "")
    B["measured"] = M; json.dump(B, open(bf, "w"), indent=1)
    lp = f"{S}/look/{pic}.jpg"
    if fails:
        s = min(1.0, 1100 / w); im.resize((round(w * s), round(h * s)), Image.LANCZOS).save(lp, quality=80)
    elif os.path.exists(lp): os.remove(lp)
    return M
pics = sorted(SET) if "--all" in sys.argv else [a for a in sys.argv[1:] if not a.startswith("--")]
res = {}
if not NOMERGE and os.path.exists(f"{S}/sweep.json"): res = {m["pic"]: m for m in json.load(open(f"{S}/sweep.json"))}
for pic in pics:
    if not os.path.exists(f"{S}/boxes/{pic}.json"): continue
    M = one(pic); res[pic] = M
    print(pic, M["device"], "shape", M["shape"]["ratio"], M["shape"]["pass"], "min touch pt", min([min(c["pt"]) for c in M["controls"] if c.get("pt")], default=None),
          "min type pt", min([t["type_pt"] for t in M["text"] if "type_pt" in t], default=None), "FAILS" if M["fails"] else "ok", M["fails"])
if not NOMERGE: json.dump(sorted(res.values(), key=lambda m: [int(n) for n in re.findall(r"\d+", m["pic"])]), open(f"{S}/sweep.json", "w"), indent=1)
