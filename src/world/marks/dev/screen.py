"""The contrast screen of a painted mark against its floor, on the game's own stills (Q6).

    python3 src/world/marks/dev/screen.py <marked still.png> <bare still.png> [--palette default] [--edge CE1441]

`--edge` names the colour of the outer edge in use when it is not the plan's `Dark outer rim` (the approved
look's deep crimson, numbers.ts EDGE_APPROVED): the screen is the same, held on the edge that is painted.

The two stills are the same step of the same replay at the same window: one with the marks painted
(still.mjs --painted), one with the painted floor and no mark (still.mjs --bare). The screen is the one of
`Paint dimensions and checks` (game-plan/GAME-PLAN-settings.md) as research/round6/tools/mark_paint.py
measures it (function `contrast`, copied in its law): every pixel of the dark outer edge is held against the
clean floor under it; where a pale edge pixel lies within 12 device px the better of the two ratios counts;
the 10th percentile must reach 3.0 in colour and in grey, and 95% of the dark edge must have its pale edge.
The dark edge and the pale edge are found by their colours, read from the plan's own table of palettes, among
the pixels the marks changed: a pixel of a body that happens to hold the same colour and did not change is
not counted. Overflow (paint outside the grown footprint) cannot be seen from two stills: the vitest of this
part holds every painted pixel inside the footprint (tests/world/marks/marks.test.ts).
"""
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
THRESHOLD = 3.0
COVERAGE_MIN = 0.95
NEAR = 12.0


def palette(name):
    lines = (ROOT / "game-plan" / "GAME-PLAN-settings.md").read_text().splitlines()
    for i, line in enumerate(lines):
        if line.startswith("| Palette (`danger_mark_palette`)"):
            heads = [c.strip() for c in line.strip("|").split("|")]
            for row in lines[i + 2:]:
                if not row.startswith("|"):
                    break
                cells = [c.strip() for c in row.strip("|").split("|")]
                if cells[0].startswith(f"`{name}`"):
                    def colour(head):
                        value = re.search(r"#([0-9A-Fa-f]{6})", cells[heads.index(head)]).group(1)
                        return np.array([int(value[k:k + 2], 16) for k in (0, 2, 4)], dtype=np.int16)
                    return colour("Dark outer rim"), colour("Bright interior motion")
    raise SystemExit(f"the plan's table of palettes has no row {name}")


def luminance(im):
    x = np.asarray(im, dtype=np.float32) / 255
    x = np.where(x <= 0.04045, x / 12.92, np.power((x + 0.055) / 1.055, 2.4))
    return x[..., 0] * .2126 + x[..., 1] * .7152 + x[..., 2] * .0722


def grey(im):
    y = luminance(im)
    g = np.where(y <= 0.0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)
    g = np.asarray(np.rint(np.clip(g, 0, 1) * 255), dtype=np.uint8)
    return np.repeat(g[..., None], 3, axis=-1)


def ratio_y(y, z):
    return (np.maximum(y, z) + .05) / (np.minimum(y, z) + .05)


def main():
    argv = sys.argv[1:]
    name = "default"
    if "--palette" in argv:
        i = argv.index("--palette")
        name = argv[i + 1]
        del argv[i:i + 2]
    edge = None
    if "--edge" in argv:
        i = argv.index("--edge")
        edge = np.array([int(argv[i + 1][k:k + 2], 16) for k in (0, 2, 4)], dtype=np.int16)
        del argv[i:i + 2]
    marked, bare = argv
    out = np.array(Image.open(marked).convert("RGB"))
    base = np.array(Image.open(bare).convert("RGB"))
    if out.shape != base.shape:
        raise SystemExit("the two stills are not of one size")
    rim, bright = palette(name)
    if edge is not None:
        rim = edge
    changed = np.any(out != base, axis=-1)
    near = lambda c: np.all(np.abs(out.astype(np.int16) - c) <= 2, axis=-1)
    outer = changed & near(rim)
    pale = changed & near(bright)
    ys, xs = np.nonzero(outer)
    if not len(xs):
        raise SystemExit(f"screen: {marked}: no pixel of the dark edge was found")
    if pale.any():
        dist, labels = cv2.distanceTransformWithLabels(np.uint8(~pale), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        iy, ix = np.nonzero(pale)
        lookup = np.zeros((int(labels.max()) + 1, 2), dtype=np.int32)
        lookup[labels[iy, ix], 0] = iy
        lookup[labels[iy, ix], 1] = ix
        coords = lookup[labels[ys, xs]]
        lit = out[coords[:, 0], coords[:, 1]]
        valid = dist[ys, xs] <= NEAR
    else:
        lit = out[ys, xs]
        valid = np.zeros(len(xs), dtype=bool)
    bg = base[ys, xs]
    dark = out[ys, xs]
    ratios = []
    for c, a, b in ((bg, dark, lit), (grey(bg), grey(dark), grey(lit))):
        y = luminance(c)
        dark_ratio = ratio_y(y, luminance(a))
        bright_ratio = ratio_y(y, luminance(b))
        ratios.append(float(np.percentile(np.where(valid, np.maximum(dark_ratio, bright_ratio), dark_ratio), 10)))
    paired = float(np.mean(valid))
    passed = min(ratios) >= THRESHOLD and paired >= COVERAGE_MIN
    print(f"screen: {'PASS' if passed else 'FAIL'}  {Path(marked).name}: palette {name}, outer edge #{''.join(f'{int(v):02X}' for v in rim)}; dark edge {len(xs)} px, pale edge {int(pale.sum())} px; "
          f"10th percentile {ratios[0]:.2f}:1 in colour, {ratios[1]:.2f}:1 in grey (at least {THRESHOLD}); "
          f"{paired * 100:.1f}% of the dark edge has its pale edge within {NEAR:.0f} px (at least {COVERAGE_MIN * 100:.0f}%); overflow not measured here")
    sys.exit(0 if passed else 1)


main()
