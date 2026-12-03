"""An enemy's health mark, as the painter lays it, put on a still of the game at the place of the scene's
stand-in bar (Q6's proof of a part the scene has no row for yet).

    python3 src/world/marks/dev/field-parts.py find <still.png> <bars.json>
    python3 src/world/marks/dev/field-parts.py lay <still.png> <parts.json> <pack folder> <out.png>

`find`: the stand-in bars of the still, by the stand-in's own two colours (src/scenes/level/standin-style.ts,
COLOUR.hpBack and COLOUR.hpFill, read from that file): every dark back with its fill inside. From the back's
box and the scene's ratios (RATIO.hpWide, hpTall, hpBackWide where the file has it, else the row's own factors
in table.ts) it writes the bar's middle, the body's radius and the share left, in the still's pixels.
`lay`: the pictures field-parts.ts wrote, cut from the pack's sheet and drawn at their size by Lanczos (the
game's renderer filters otherwise: this is the painter's sum, not the game's picture), each over what lies
under it. Reads PIL, numpy and cv2.
"""
import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]


def style(name):
    text = (ROOT / "src/scenes/level/standin-style.ts").read_text()
    m = re.search(r"\b" + name + r":\s*(0x[0-9a-fA-F]+|[0-9.]+)", text)
    if not m:
        return None
    v = m.group(1)
    return int(v, 16) if v.startswith("0x") else float(v)


def back_factors():
    wide, tall = style("hpBackWide"), style("hpBackTall")
    if wide is None or tall is None:
        # Before SCENE 16 the two factors stand in the row itself: `wide * 1.06, tall * 1.5` (table.ts).
        m = re.search(r"wide \* ([0-9.]+), tall \* ([0-9.]+), 0, COLOUR\.hpBack", (ROOT / "src/scenes/level/table.ts").read_text())
        wide, tall = float(m.group(1)), float(m.group(2))
    return wide, tall


def find(still, out):
    im = np.array(Image.open(still).convert("RGB")).astype(np.int16)
    def near(colour, by):
        rgb = np.array([(colour >> 16) & 255, (colour >> 8) & 255, colour & 255])
        return np.all(np.abs(im - rgb) <= by, axis=-1)
    back, fill = near(style("hpBack"), 10), near(style("hpFill"), 10)
    both = (back | fill).astype(np.uint8)
    count, _, stats, _ = cv2.connectedComponentsWithStats(both, 8)
    wide, tall = back_factors()
    ratio = (style("hpWide") * wide) / (style("hpTall") * tall)
    bars = []
    for x, y, w, h, area in stats[1:]:
        # A bar is a filled box of the stand-in's own proportions.
        if h < 4 or area < 0.9 * w * h or abs(w / h - ratio) > 0.12 * ratio:
            continue
        radius = w / (style("hpWide") * wide)
        row = fill[y + h // 2, x:x + w]
        bars.append({"x": x + w / 2, "y": y + h / 2, "radius": radius, "share": float(row.sum()) / (radius * style("hpWide")), "box": [int(x), int(y), int(w), int(h)]})
    json.dump(bars, open(out, "w"))
    for b in bars:
        print(f"field-parts: a stand-in bar {b['box'][2]} x {b['box'][3]} px at ({b['box'][0]}, {b['box'][1]}): radius {b['radius']:.2f} px, {b['share']:.3f} left")
    print(f"field-parts: {still}: {len(bars)} stand-in bar(s)")


def lay(still, parts, folder, out):
    pack = json.load(open(Path(folder) / "pack.json"))
    sheets = [Image.open(Path(folder) / s["file"]).convert("RGBA") for s in pack["sheets"]]
    im = Image.open(still).convert("RGBA")
    over = 4
    for p in json.load(open(parts))["pictures"]:
        f = pack["frames"][p["frame"]]
        src = sheets[f["sheet"]].crop((f["x"], f["y"], f["x"] + f["w"], f["y"] + f["h"]))
        # Drawn at `over` times the size on a layer of its own, then brought down: its place keeps its share of a pixel.
        w, h = p["sx"] * over, p["sy"] * over
        x0, y0 = (p["x"] - p["ax"] * p["sx"]) * over, (p["y"] - p["ay"] * p["sy"]) * over
        ix, iy = int(np.floor(x0)), int(np.floor(y0))
        big = Image.new("RGBA", (int(np.ceil(w + 2)), int(np.ceil(h + 2))), (0, 0, 0, 0))
        piece = src.resize((max(1, round(w)), max(1, round(h))), Image.Resampling.LANCZOS)
        big.paste(piece, (round(x0 - ix), round(y0 - iy)))
        bx, by = ix // over, iy // over
        pad = Image.new("RGBA", ((big.width + (ix % over)) // over * over + over, (big.height + (iy % over)) // over * over + over), (0, 0, 0, 0))
        pad.paste(big, (ix % over, iy % over))
        small = pad.resize((pad.width // over, pad.height // over), Image.Resampling.BOX)
        if p["alpha"] != 1:
            a = np.array(small)
            a[..., 3] = (a[..., 3] * p["alpha"]).astype(np.uint8)
            small = Image.fromarray(a)
        im.alpha_composite(small, (bx, by))
    im.convert("RGB").save(out)
    print(f"field-parts: {out}: {im.width} x {im.height}")


if sys.argv[1] == "find":
    find(*sys.argv[2:4])
elif sys.argv[1] == "lay":
    lay(*sys.argv[2:6])
else:
    raise SystemExit(__doc__)
