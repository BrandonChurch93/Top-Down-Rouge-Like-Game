"""How far the fill of an approved round front brightens behind its head (FX6-7, the Disk's concentric fill;
FX6-9, the shockwave's radial fill), measured off moments 2 and 3 (Q6).

    python3 src/world/marks/dev/measure-round.py <moment 2.png> <moment 3.png>

kit/00-README.md l.46: "Words and an approved picture disagree: the picture wins." measure.py reads the lane
(FX6-3); this reads the same thing on a round front, where the head is a ring (drawn as an ellipse: the
approved pictures show the ground at a slant).
  - The mark: the largest joined patch of the danger colour of moment 2; its box gives a first ellipse.
  - The head: the pale pixels of moment 2 between 0.45 and 0.90 of that first ellipse, with an ellipse fitted
    to them (the head's ring is not drawn about the very middle of the outer edge).
  - A ray every degree from the head's middle. On each ray the head is its own palest point between 0.9 and
    1.1 of the fitted ring; a ray is kept where moment 3 shows plain fill all the way from 0.35 behind the
    head to the head (no body, no shadow, no gem on it: every pixel within 40 of the rays' median fill).
  - The brightening at a distance behind the head (a share of the head's radius on that ray): the strength of
    `Bright interior motion` in `moment 2 = moment 3 + a x (bright - moment 3)` at the same pixel, least
    squares over the three channels; the median over the kept rays.
The palette is read from the plan's own table.
"""
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
BACK = (0.30, 0.26, 0.22, 0.18, 0.14, 0.12, 0.10, 0.08, 0.06, 0.04, 0.03, 0.02)


def bright(name="default"):
    lines = (ROOT / "game-plan" / "GAME-PLAN-settings.md").read_text().splitlines()
    for i, line in enumerate(lines):
        if line.startswith("| Palette (`danger_mark_palette`)"):
            heads = [c.strip() for c in line.strip("|").split("|")]
            for row in lines[i + 2:]:
                cells = [c.strip() for c in row.strip("|").split("|")]
                if cells[0].startswith(f"`{name}`"):
                    k = next(n for n, h in enumerate(heads) if h.startswith("Bright interior motion"))
                    value = re.search(r"#([0-9A-Fa-f]{6})", cells[k]).group(1)
                    return np.array([int(value[j:j + 2], 16) for j in (0, 2, 4)], dtype=float)
    raise SystemExit("the plan's table of palettes was not found")


def main():
    two, three = (np.array(Image.open(p).convert("RGB")).astype(float) for p in sys.argv[1:3])
    hsv = cv2.cvtColor(two.astype(np.uint8), cv2.COLOR_RGB2HSV)
    h, s, v = (hsv[..., i].astype(int) for i in range(3))
    mask = (((h >= 160) | (h <= 4)) & (s >= 70) & (v >= 60)).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    _, _, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    x, y, w, hh, _ = stats[1 + int(np.argmax(stats[1:, 4]))]
    cx, cy, a, b = x + w / 2, y + hh / 2, w / 2, hh / 2
    ys, xs = np.nonzero(two.min(axis=-1) > 200)
    rho = np.hypot((xs - cx) / a, (ys - cy) / b)
    keep = (rho > 0.45) & (rho < 0.90)
    (hx, hy), (d0, d1), rot = cv2.fitEllipse(np.stack([xs[keep], ys[keep]], axis=1).astype(np.float32))
    # The ring lies flat to the screen's width: its long side is the width whichever way the fit names it.
    ha, hb = max(d0, d1) / 2, min(d0, d1) / 2
    print(f"measure-round: {Path(sys.argv[1]).name}: the mark's box {w} x {hh} px at ({x}, {y}); the head's ring: middle ({hx:.1f}, {hy:.1f}), {2 * ha:.0f} x {2 * hb:.0f} px, "
          f"turned {min(rot % 90, 90 - rot % 90):.1f} degrees from the screen's axes; {ha / a:.2f} of the outer edge's half width")
    t = np.linspace(0.6, 1.1, 501)
    rays = []
    for deg in range(360):
        ang = np.deg2rad(deg)
        px = np.rint(hx + t * ha * np.cos(ang)).astype(int)
        py = np.rint(hy + t * hb * np.sin(ang)).astype(int)
        if px.min() < 0 or py.min() < 0 or px.max() >= two.shape[1] or py.max() >= two.shape[0]:
            continue
        p2, p3 = two[py, px], three[py, px]
        zone = t >= 0.9
        head = int(np.argmax(np.where(zone, p2.mean(axis=1) - (p2.max(axis=1) - p2.min(axis=1)), -1e9)))
        rays.append((deg, t[head], p2, p3))
    fill = np.median(np.concatenate([p3[(t >= 0.65) & (t <= 0.95)] for _, _, _, p3 in rays]), axis=0)
    col = bright()
    got = {back: [] for back in BACK}
    kept = 0
    for deg, th, p2, p3 in rays:
        span = (t >= th * 0.65) & (t <= th)
        if np.abs(p3[span] - fill).max() > 40:
            continue
        kept += 1
        for back in BACK:
            i = int(np.argmin(np.abs(t - th * (1 - back))))
            under, seen = p3[i - 1:i + 2].mean(axis=0), p2[i - 1:i + 2].mean(axis=0)
            d = col - under
            got[back].append(float(np.sum((seen - under) * d) / np.sum(d * d)))
    print(f"measure-round: the fill of moment 3: #{''.join(f'{int(round(c)):02X}' for c in fill)}; rays kept {kept} of {len(rays)}")
    print("measure-round: `Bright interior motion` over the fill, by the distance behind the head as a share of the head's radius:")
    print("  " + ", ".join(f"{np.median(got[back]):+.2f} at {back:.2f}" for back in BACK))


main()
