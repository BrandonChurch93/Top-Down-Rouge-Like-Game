#!/usr/bin/env python3
"""Round 6 screens: the three tests of LR125 on one picture, from boxes its author (or a reviewer) marks.
usage: python3 r6/tools/boxes6.py <PIC_tN> [--picture PATH]      (run from /home/user/workspace)
Reads r6/tests/boxes/<PIC_tN>.json:
  {"device": "phone" | "sideways" | "ipad" | "computer", "picture": "r6/clean/<PIC_tN>.webp" (optional; give the cropped _c picture where a crop applies),
   "controls": [{"name": "BACK", "box": [x0, y0, x1, y1]}],            every finger control: the drawn frame of the control, in px of the picture
   "text": [{"name": "help line", "box": [x0, y0, x1, y1], "dark": false, "min_pt": 11}]}   one line or block of one size; the smallest texts at least
Prints and writes into the same file under "measured": shape, touch (pt of each control, scaled from the picture's width), text (pt by research/round6/tools/cap_height.py).
Writes r6/tests/boxes/<PIC_tN>.jpg: the picture with the boxes drawn, for the reviewer. The computer has no finger controls: its touch sizes are listed, not tested."""
import sys, os, json, re, subprocess
from PIL import Image, ImageDraw
W = "/home/user/workspace"
DEV = {"phone": (1179, 3.0), "sideways": (2556, 3.0), "ipad": (2048, 2.0), "computer": (1920, 1.0)}
name = sys.argv[1]; f = f"{W}/r6/tests/boxes/{name}.json"; B = json.load(open(f))
pic = sys.argv[sys.argv.index("--picture") + 1] if "--picture" in sys.argv else B.get("picture") or f"r6/clean/{name}.webp"
pic = pic if os.path.isabs(pic) else f"{W}/{pic}"
im = Image.open(pic).convert("RGB"); w, h = im.size; dev = B["device"]; dw, ppp = DEV[dev]; k = dw / w * 1.0
ratio = w / h
shape_ok = (abs(ratio - 0.461) <= 0.005) if dev == "phone" else (2.146 <= ratio <= 2.193) if dev == "sideways" else None
M = {"picture": os.path.relpath(pic, W), "size": [w, h], "shape": {"ratio": round(ratio, 4), "pass": shape_ok, "limit": {"phone": "0.461 within 0.005", "sideways": "2.146 to 2.193"}.get(dev, "no shape test for this device in LR125")},
     "touch": [], "text": []}
d = ImageDraw.Draw(im)
for c in B.get("controls", []):
    x0, y0, x1, y1 = c["box"]; pw, ph = (x1 - x0) * k / ppp, (y1 - y0) * k / ppp
    ok = None if dev == "computer" else (pw >= 47.95 and ph >= 47.95)
    M["touch"].append({"name": c["name"], "pt": [round(pw, 1), round(ph, 1)], "pass": ok}); d.rectangle(c["box"], outline=(0, 220, 255) if ok is not False else (255, 60, 0), width=3)
for t in B.get("text", []):
    cmd = [sys.executable, f"{W}/game/research/round6/tools/cap_height.py", pic, *map(str, t["box"]), "--device", dev] + (["--dark"] if t.get("dark") else [])
    r = subprocess.run(cmd, capture_output=True, text=True); out = r.stdout + r.stderr
    m = re.search(r"cap height ([\d.]+) pt\s+type size about ([\d.]+) pt", out)
    if not m: M["text"].append({"name": t["name"], "error": out.strip()[:160], "pass": None}); d.rectangle(t["box"], outline=(255, 0, 255), width=2); continue
    cap, typ = float(m.group(1)), float(m.group(2)); need = float(t.get("min_pt", 11)); ok = cap >= need * 0.70 - 0.02
    M["text"].append({"name": t["name"], "cap_pt": cap, "type_pt": typ, "min_pt": need, "pass": ok}); d.rectangle(t["box"], outline=(120, 255, 0) if ok else (255, 0, 0), width=2)
fails = [x["name"] for x in M["touch"] + M["text"] if x.get("pass") is False] + (["shape"] if shape_ok is False else [])
M["pass"] = not fails; M["fails"] = fails; B["measured"] = M
json.dump(B, open(f, "w"), indent=1); s = 1400 / max(w, h)
im.resize((round(w * s), round(h * s)), Image.LANCZOS).save(f"{W}/r6/tests/boxes/{name}.jpg", quality=82)
print(json.dumps({"pic": name, "shape": M["shape"], "smallest touch pt": min([min(x["pt"]) for x in M["touch"]], default=None),
                  "smallest type pt": min([x["type_pt"] for x in M["text"] if "type_pt" in x], default=None), "fails": fails}))
