#!/usr/bin/env python3
"""mk.py PIC : write sw/r6/sweep/boxes/PIC.json from specs.py and run sweepbox6 --no-merge; print the result."""
import sys, json, subprocess, os
sys.path.insert(0, os.path.dirname(__file__)); from specs import S
SW = "/home/user/workspace/sw"
DEV = {"1": ("computer", False), "2": ("ipad", True), "3": ("phone", True), "4": ("sideways", True)}
NOTE = ("Codex Bestiary. Controls: Back mark and the three Codex tabs%s. Display only, not controls: portrait, "
        "title, seal, lore and class-word plate%s. Titles and CODEX are far larger than the boxed text and are not boxed.")
for pic in sys.argv[1:]:
    s = S[pic]; dev, touched = DEV[pic[5]]
    d = {"device": dev, "picture": f"r5/clean/{pic}_t1.webp", "shown_crop": None}
    if not touched: d["touched"] = False
    d["controls"] = [({"name": n, "box": b} if b else {"name": n, "box": None, "unknown": u}) for n, b, *u in s["c"]]
    d["text"] = [{"name": n, "box": b, "dark": k, "min_pt": 11} for n, b, k in s["t"]]
    d["notes"] = (("Computer, not touched per plan: control sizes listed, not tested. " if not touched else "")
                  + NOTE % (s.get("cx", ""), s.get("dx", "")) + (" " + s["n"] if s.get("n") else ""))
    d["marked_on"] = "grid view at 1x to 4x, rim edges checked by eye"
    json.dump(d, open(f"{SW}/r6/sweep/boxes/{pic}.json", "w"), indent=1)
    r = subprocess.run([sys.executable, "-B", f"{SW}/r6/tools/sweepbox6.py", pic, "--no-merge"], cwd=SW, env=dict(os.environ, R6_ROOT=SW), capture_output=True, text=True)
    print(r.stdout[-1500:], r.stderr[-800:])
    m = json.load(open(f"{SW}/r6/sweep/boxes/{pic}.json")).get("measured", {})
    for c in m.get("controls", []): print("  C", c["name"], c.get("px"), c.get("pt"), c.get("pass"))
    for t in m.get("text", []): print("  T", t["name"], t.get("cap_px"), t.get("type_pt"), t.get("pass"))
    print("  fails", m.get("fails"))
