#!/usr/bin/env python3
"""look_developer_a, Round 6 (root ruling on UI71): fog_check.evaluate, imported unchanged, on marked boxes.
usage: python3 r6/fogbox.py BOXSET IMAGE [--overlay OUT.jpg]    BOXSET = key in r6/fog/boxes.json
Also runs the preset keep_land (printed as 'preset', not the score)."""
import json, sys, subprocess
sys.path.insert(0, "/home/user/workspace/game/research/round6/tools")
import numpy as np
from PIL import Image, ImageDraw
from fog_check import evaluate, PRESETS
B = json.load(open("/home/user/workspace/r6/fog/boxes.json"))
def run(key, img, overlay=None):
    bx = B[key]; arr = np.array(Image.open(img).convert("RGB"))
    r = evaluate(arr, tuple(bx["open"]), {k: tuple(v) for k, v in bx["locked"].items()})
    p = PRESETS["keep_land"]; rp = evaluate(arr, p["open"], p["locked"])
    if overlay:
        im = Image.open(img).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im)
        def rect(b, col, lab):
            d.rectangle([b[0] * W, b[1] * H, b[2] * W, b[3] * H], outline=col, width=4); d.text((b[0] * W + 6, b[1] * H + 4), lab, fill=col)
        rect(bx["open"], (0, 255, 0), "OPEN Levels 1-4 ground")
        for k, v in bx["locked"].items(): rect(v, (255, 0, 255), "LOCKED " + k)
        im.save(overlay, quality=88)
    return dict(boxset=key, image=img, marked=r, preset=dict(note="preset boxes do not fit the kept route; not the score", pass_=rp["pass"],
                sat_ratio=[round(v["sat_ratio"], 3) for v in rp["locked"].values()], contrast_ratio=[round(v["contrast_ratio"], 3) for v in rp["locked"].values()],
                edge_ratio=[round(v["edge_ratio"], 3) for v in rp["locked"].values()]))
def short(res):
    m = res["marked"]; L = m["locked"]
    s = "; ".join(f"{k}: sat {v['sat']:.3f} ({v['sat_ratio']:.2f}x) con {v['contrast_ratio']:.2f}x edge {v['edge_ratio']:.2f}x {'ok' if v['pass'] else 'FAIL'}" for k, v in L.items())
    return f"marked {'PASS' if m['pass'] else 'FAIL'} [open sat {m['open']['sat']:.3f}] {s} | mean con {np.mean([v['contrast_ratio'] for v in L.values()]):.2f} edge {np.mean([v['edge_ratio'] for v in L.values()]):.2f} | preset {'pass' if res['preset']['pass_'] else 'fail'}"
if __name__ == "__main__":
    a = sys.argv[1:]; ov = a[a.index("--overlay") + 1] if "--overlay" in a else None
    res = run(a[0], a[1], ov); print(short(res)); print(json.dumps(res, default=float)[:3000] if "--json" in a else "")
