#!/usr/bin/env python3
"""Repeat the rider p10 contour proof on Dawn Archon phases and pale controls.

From the repo root:
  python3 research/round6/tools/enemy_edge_proof.py --repo . --out /tmp/plates
Needs the DejaVu Sans fonts installed (DejaVuSans.ttf and DejaVuSans-Bold.ttf); it loads
mount_proof.py from the same folder.
"""
from argparse import ArgumentParser
from pathlib import Path
import csv
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw
from mount_proof import clean, resize_rig, pose, edge_score, get_patch, grey, title, POSITIONS, SCALE, INK_PASS

# Land, drawn length in L (BALANCE-feel.md), proof-only ground x pivot.
CASES = {
    "EN41-1": ("Dawn Archon I", 8, 2.20, .43),
    "EN41-2": ("Dawn Archon II", 8, 2.20, .49),
    "EN41-3": ("Dawn Archon III", 8, 2.20, .49),
    "EN76-1": ("Gold-Seam Titan, stronger", 8, 1.85, .55),
    "EN91-5": ("Winged Sentinel, tougher", 8, .70, .48),
    "EN54-1": ("Crag Wyvern Matriarch", 5, 1.85, .55),
}
W, H = 278, 254


def all_alpha(image):
    """Retain detached authored halo pieces; do not limit to largest component."""
    if "A" not in image.getbands():
        raise ValueError("Expected an alpha cut-out")
    rgba = np.array(image.convert("RGBA"))
    ys, xs = np.where(rgba[..., 3] >= 128)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def plate(out, samples, summaries, mono=False):
    pitch_x, pitch_y = 2 * W + 14, H + 45
    image = Image.new("RGB", (3 * pitch_x + 14, 2 * pitch_y + 69), "#202222")
    draw = ImageDraw.Draw(image)
    title(draw, 9, 5, "Enemy body floor contrast | " + ("greyscale" if mono else "colour"), 21, True)
    title(draw, 9, 35, "96.4 px/L. Bare art (left), identical floor with 2 px dark edge and contact shadow (right). Each pair shows the treated art's weakest sampled patch.", 13)
    for i, (code, (name, land, _, _)) in enumerate(CASES.items()):
        x, y = 9 + i % 3 * pitch_x, 62 + i // 3 * pitch_y
        before, after, xf, yf, here, check = samples[code]
        base, treated = summaries[code]
        title(draw, x, y, f"{code} {name} | LA{land}", 15, True)
        title(draw, x, y + 19, f"Patch ({xf:.2f}, {yf:.2f}) {here:.2f}:1 > {check:.2f}:1; nine-patch minima {base:.2f}:1 > {treated:.2f}:1", 12)
        image.paste(Image.fromarray(grey(before) if mono else before), (x, y + 38))
        image.paste(Image.fromarray(grey(after) if mono else after), (x + W + 4, y + 38))
    image.save(out / ("enemy_edge_grey.jpg" if mono else "enemy_edge_colour.jpg"), quality=89, subsampling=0)


def run(repo, out):
    out.mkdir(parents=True, exist_ok=True)
    floors = {}
    for land in (5, 8):
        im = np.array(clean(repo, 3 if land == 5 else 4, f"LA{land}").convert("RGB"))
        k = 24 * SCALE / im.shape[1]
        floors[land] = cv.resize(im, (round(im.shape[1] * k), round(im.shape[0] * k)))
    rows, samples, summaries = [], {}, {}
    for code, (_, land, length, anchor) in CASES.items():
        obj = all_alpha(clean(repo, 5, code))
        h = round(obj.shape[0] * SCALE * length / max(obj.shape[:2]))
        srgb, alpha = resize_rig(obj, h)
        cases = []
        for x, y in POSITIONS:
            patch = get_patch(floors[land], W, H, x, y)
            before, after, *_ = frames = pose(patch, srgb, alpha, anchor, light=False)
            bare, edged, med, passed, n = edge_score(*frames)
            cases.append((bare, edged, before, after, x, y))
            rows.append((code, land, length, alpha.shape[1], alpha.shape[0], x, y, bare, edged, med, passed, n))
        weakest_before = min(cases, key=lambda c: c[0])
        weakest_after = min(cases, key=lambda c: c[1])
        bare, edged, before, after, x, y = weakest_after
        summaries[code] = (weakest_before[0], edged)
        samples[code] = (before, after, x, y, bare, edged)
        print(f"{code} LA{land} {alpha.shape[1]}x{alpha.shape[0]} px: p10 worst bare {weakest_before[0]:.3f}, "
              f"treated {edged:.3f}, treated passes {sum(s[1] >= INK_PASS for s in cases)}/9. "
              f"Worst treated at ({x:.2f}, {y:.2f}).")
    with (out / "enemy_edge_measurements.csv").open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(("tile", "land", "length_L", "width_px", "height_px", "x_fraction", "y_fraction", "p10_before",
                    "p10_after", "median_after", "fraction_at_least_3_after", "sampled_contour_px"))
        w.writerows(rows)
    plate(out, samples, summaries)
    plate(out, samples, summaries, mono=True)
    return 0 if all(v[1] >= INK_PASS for v in summaries.values()) else 1


if __name__ == "__main__":
    cv.setNumThreads(1)
    ap = ArgumentParser(description=__doc__)
    ap.add_argument("--repo", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    args = ap.parse_args()
    raise SystemExit(run(args.repo, args.out))
