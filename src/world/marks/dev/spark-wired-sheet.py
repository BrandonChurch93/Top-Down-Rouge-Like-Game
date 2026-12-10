"""THE DEAD FUSE'S SPARK AS THE GAME'S PAINTER LAYS IT, before and after cure 2 was built (MARKS 59).

    python3 src/world/marks/dev/spark-wired-sheet.py --before <dir> --after <dir> --name dark --window wide --said <words> [--parts link,heap,washed] --out <file.png>

Reads the stills of dev/spark-still.mjs --looks built of two revs of the marks' source (the same place,
window, pops and ticks in each folder; FACTS.json beside them): the look `built` is the game's own painter,
no cure by hand. HAND-SET all the same: the page lays the pops by the rules' call, no Sapper stands.
The sheet, at true size but for the cells that say 200 percent: a chain's link on its three ticks and its
last tick at 200 percent, before above after; the heap, before beside after; the heap with a danger ring
in its tell laid after the pops, before beside after.
IT PROVES before it writes (dev/differ.py, refuse_equal): every two cells of the sheet differ, and each
differs from the bare floor's same box. IT MEASURES on the stills: the box of the px the link's last tick
changed against the bare floor, in px and in the pop's radius. It writes no sheet of 3 MB or more:
--parts names the rows of one sheet where the whole is too large (the proof is of all the cells every time).
Every number is read from the pictures or from FACTS.json; the zoom and the margins are the tool's own.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

PAD, ZOOM, MOST_BYTES = 20, 2, 3_000_000
# Shares of the pop's radius, the tool's own: half a link's cell, half a zoomed cell, half the heap's cell.
LINK, NEAR, HEAP = 1.12, 0.9, 2.6
WHO = "spark wired sheet"


def main():
    ap = argparse.ArgumentParser()
    for w in ("before", "after", "name", "window", "said", "out"):
        ap.add_argument("--" + w, required=True)
    ap.add_argument("--parts", default="link,heap,washed")
    a = ap.parse_args()
    parts = a.parts.split(",")
    if not parts or any(p not in ("link", "heap", "washed") for p in parts):
        sys.exit(f"{WHO}: --parts is of link, heap, washed")
    facts = {}
    for k, d in (("before", a.before), ("after", a.after)):
        for s in json.load(open(os.path.join(d, "FACTS.json")))["stills"]:
            if s["name"] == a.name and s["window"] == a.window and s["look"] == "built":
                facts[(k, s["shot"])] = s
    links = sorted(s for (k, s) in facts if k == "after" and s.startswith("link-"))
    if len(links) != 3:
        sys.exit(f"{WHO}: three ticks of a link are asked, found {links}")
    shots = links + ["heap", "washed"]
    for k in ("before", "after"):
        for s in shots + ["bare"]:
            if (k, s) not in facts:
                sys.exit(f"{WHO}: no still {k} {s} of {a.name} {a.window}")
    f0 = facts[("after", "bare")]
    cx, cy, r = f0["at"]["x"], f0["at"]["y"], f0["card"]["radius"] * f0["pxPerL"]
    W0, H0 = f0["width"], f0["height"]

    def box(half):
        h = int(round(half * r))
        return (max(0, int(cx) - h), max(0, int(cy) - h), min(W0, int(cx) + h), min(H0, int(cy) + h))

    pic = {key: Image.open(os.path.join(a.before if key[0] == "before" else a.after, os.path.basename(s["file"]))).convert("RGB") for key, s in facts.items()}
    if not np.array_equal(np.asarray(pic[("before", "bare")]), np.asarray(pic[("after", "bare")])):
        sys.exit(f"{WHO}: the two bare floors are not one picture: the stills are not of one place")
    cells = {}
    for k in ("before", "after"):
        for s in links:
            cells[(k, s)] = pic[(k, s)].crop(box(LINK))
        cells[(k, links[-1] + " near")] = pic[(k, links[-1])].crop(box(NEAR))
        for s in ("heap", "washed"):
            cells[(k, s)] = pic[(k, s)].crop(box(HEAP))
    # THE PROOF: cells of one box differ from each other and from the bare floor's same box.
    lines = []
    for half, names in ((LINK, links), (NEAR, [links[-1] + " near"]), (HEAP, ["heap", "washed"])):
        named = [(f"{k} {s}", np.asarray(cells[(k, s)])) for k in ("before", "after") for s in names]
        named.append(("the bare floor", np.asarray(pic[("after", "bare")].crop(box(half)))))
        lines += refuse_equal(named, WHO)
    print(f"{WHO}: PROVED: {len(lines)} pairs of cells differ pixel for pixel, none equal")
    # THE MEASURE: the box of the px the link's last tick changed against the bare floor.
    bare = np.asarray(pic[("after", "bare")]).astype(int)
    said = {}
    for k in ("before", "after"):
        ys, xs = np.nonzero(np.abs(np.asarray(pic[(k, links[-1])]).astype(int) - bare).max(axis=2) > 0)
        w, h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
        said[k] = f"{w} x {h} px = {w / r:.2f} x {h / r:.2f} of the pop's radius"
        print(f"{WHO}: {a.window} {k}: the link's last tick changed a box of {said[k]}")
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    lw, lh = cells[("after", links[0])].size
    nw, nh = cells[("after", links[-1] + " near")].size
    hw, hh = cells[("after", "heap")].size
    row = max(lh, nh * ZOOM)
    wide = [3 * (lw + PAD) + nw * ZOOM + PAD] if "link" in parts else []
    wide += [2 * (hw + PAD)] if "heap" in parts or "washed" in parts else []
    W = PAD + max(wide)
    # No line of words is cut by the sheet's edge: the tool ends where one would be.
    def fits(words, f):
        if PAD + f.getlength(words) > W - PAD:
            sys.exit(f"{WHO}: the line \"{words[:60]}...\" is wider than the sheet")
    H = PAD + 76 + ("link" in parts) * 2 * (24 + row + PAD) + (("heap" in parts) + ("washed" in parts)) * (24 + hh + PAD)
    sheet = Image.new("RGB", (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    fits(a.said, font)
    fits(f"before {said['before']}; after {said['after']}.", small)
    d.text((PAD, PAD - 6), a.said, font=font, fill=(235, 235, 230))
    d.text((PAD, PAD + 20), "HAND-SET pops, the game's own painter, software drawing. MEASURED on these stills, the link's last tick:", font=small, fill=(200, 200, 195))
    d.text((PAD, PAD + 40), f"before {said['before']}; after {said['after']}.", font=small, fill=(200, 200, 195))
    y = PAD + 76
    for k in ("before", "after") if "link" in parts else ():
        ticks = ", ".join(str(int(s.split("-")[1])) for s in links)
        d.text((PAD, y), f"{k.upper()}: a chain's link, {ticks} ticks after its Sapper died; the last at {ZOOM * 100} percent", font=small, fill=(235, 235, 230))
        x = PAD
        for s in links:
            sheet.paste(cells[(k, s)], (x, y + 24))
            x += lw + PAD
        sheet.paste(cells[(k, links[-1] + " near")].resize((nw * ZOOM, nh * ZOOM), Image.NEAREST), (x, y + 24))
        y += 24 + row + PAD
    for s, words in (("heap", "the heap, 18 pops, a ring of 6 in its strike"), ("washed", "the heap under a danger ring's tell")):
        if s not in parts:
            continue
        for i, k in enumerate(("before", "after")):
            x = PAD + i * (hw + PAD)
            d.text((x, y), f"{k.upper()}: {words}", font=small, fill=(235, 235, 230))
            sheet.paste(cells[(k, s)], (x, y + 24))
        y += 24 + hh + PAD
    out = a.out.replace("{W}", str(W)).replace("{H}", str(H))
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= MOST_BYTES:
        os.remove(out)
        sys.exit(f"{WHO}: {size} bytes, 3 MB or more: no sheet")
    print(f"{WHO}: {out} {W}x{H}, {size} bytes")


main()
