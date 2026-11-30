#!/usr/bin/env python3
"""Measure terrain fog against open terrain on World Map (UI35) and Land View (UI36).

usage, from the repo root: python3 research/round6/tools/fog_check.py IMAGE --preset ui12_1
(the labelled UI12-1 card only), wide_8, tall_8 or keep_land (pictures with no label band).
The ui12_1 preset cuts the 92 px label band off the top of the labelled card
references/drafts/round-4/Rouge lite Game - Round 4 UI12-1 - 1671x1033.jpg, leaving 1671x941;
on a clean UI12-1 picture it would cut 92 px of picture and shift the masks.

Pass lines calibrated on Brandon's Round 4 pick UI12-1 (open Borderland Keep vs five
fogged 0/10 lands):
  1. Mean HSV saturation of each locked region <= 0.45 * open_sat and <= 0.24.
  2. Mean 17x17 local luminance contrast (std of Rec.709 luma) <= 0.78 * open_contrast,
     and mean across locked regions <= 0.65 * open_contrast.
  3. Mean Sobel gradient magnitude on Rec.709 luma <= 0.75 * open_edge,
     and mean across locked regions <= 0.60 * open_edge.

Overlaid UI plaques, gold borders, crimson flags and parchment bubbles are masked out
with a 3 px erosion margin before terrain statistics are computed.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def erode3(mask: np.ndarray) -> np.ndarray:
    out = mask.copy()
    for _ in range(3):
        p = np.pad(out, 1, mode="edge")
        out = (
            p[:-2, :-2] & p[:-2, 1:-1] & p[:-2, 2:]
            & p[1:-1, :-2] & p[1:-1, 1:-1] & p[1:-1, 2:]
            & p[2:, :-2] & p[2:, 1:-1] & p[2:, 2:]
        )
    return out


def box_mean(arr: np.ndarray, k: int = 17) -> np.ndarray:
    r = k // 2
    p = np.pad(arr, ((r, r), (r, r)), mode="reflect")
    cs = np.pad(p, ((1, 0), (1, 0)), mode="constant").cumsum(0).cumsum(1)
    h, w = arr.shape
    total = cs[k : k + h, k : k + w] - cs[:h, k : k + w] - cs[k : k + h, :w] + cs[:h, :w]
    return total / float(k * k)


def sobel_mag(gray: np.ndarray) -> np.ndarray:
    p = np.pad(gray, 1, mode="edge")
    gx = (p[:-2, 2:] + 2.0 * p[1:-1, 2:] + p[2:, 2:]) - (p[:-2, :-2] + 2.0 * p[1:-1, :-2] + p[2:, :-2])
    gy = (p[2:, :-2] + 2.0 * p[2:, 1:-1] + p[2:, 2:]) - (p[:-2, :-2] + 2.0 * p[:-2, 1:-1] + p[:-2, 2:])
    return np.hypot(gx, gy) / 4.0


def terrain_metrics(rgb: np.ndarray, box: tuple[float, float, float, float]) -> dict[str, float]:
    h, w = rgb.shape[:2]
    x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
    sub = rgb[y0:y1, x0:x1].astype(np.float64) / 255.0
    r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = np.divide(mx - mn, mx, out=np.zeros_like(mx), where=mx > 1e-5)

    is_crimson = (r > 0.42) & (r > 1.75 * g) & (r > 1.75 * b)
    is_plaque_dark = (mx < 0.17) & (sat < 0.45)
    # Dilate dark-iron plaque interior by 9 px so its gold trim and letters are masked,
    # without masking sunlit yellow-green grass on open terrain.
    plaque_ui = is_plaque_dark.copy()
    for _ in range(9):
        p = np.pad(plaque_ui, 1, mode="edge")
        plaque_ui = (
            p[:-2, :-2] | p[:-2, 1:-1] | p[:-2, 2:]
            | p[1:-1, :-2] | p[1:-1, 1:-1] | p[1:-1, 2:]
            | p[2:, :-2] | p[2:, 1:-1] | p[2:, 2:]
        )
    is_parchment = (r > 0.72) & (g > 0.62) & (b > 0.45) & (sat > 0.18) & (sat < 0.48)
    keep = erode3(~(is_crimson | plaque_ui | is_parchment))
    if int(keep.sum()) < 200:
        keep = np.ones(sub.shape[:2], dtype=bool)

    gray = 0.2126 * r + 0.7152 * g + 0.0722 * b
    m1 = box_mean(gray, 17)
    m2 = box_mean(gray * gray, 17)
    loc_std = np.sqrt(np.maximum(0.0, m2 - m1 * m1))
    edge = sobel_mag(gray)

    return {
        "sat": float(sat[keep].mean()),
        "contrast": float(loc_std[keep].mean()),
        "edge": float(edge[keep].mean()),
        "kept_share": float(keep.mean()),
    }


def evaluate(
    rgb: np.ndarray,
    open_box: tuple[float, float, float, float],
    locked_boxes: dict[str, tuple[float, float, float, float]],
) -> dict:
    base = terrain_metrics(rgb, open_box)
    rows = {}
    failures = []
    s_ratios, c_ratios, e_ratios = [], [], []

    for name, bx in locked_boxes.items():
        m = terrain_metrics(rgb, bx)
        sr = m["sat"] / max(base["sat"], 1e-6)
        cr = m["contrast"] / max(base["contrast"], 1e-6)
        er = m["edge"] / max(base["edge"], 1e-6)
        s_ratios.append(sr)
        c_ratios.append(cr)
        e_ratios.append(er)
        ok = (sr <= 0.45 and m["sat"] <= 0.24) and (cr <= 0.78) and (er <= 0.75)
        if not ok:
            failures.append(name)
        rows[name] = {**m, "sat_ratio": sr, "contrast_ratio": cr, "edge_ratio": er, "pass": ok}

    mean_c = float(np.mean(c_ratios)) if c_ratios else 0.0
    mean_e = float(np.mean(e_ratios)) if e_ratios else 0.0
    overall = (not failures) and (mean_c <= 0.65) and (mean_e <= 0.60)
    return {
        "pass": overall,
        "open": base,
        "locked": rows,
        "mean_contrast_ratio": mean_c,
        "mean_edge_ratio": mean_e,
        "failed_regions": failures,
    }


PRESETS = {
    "ui12_1": {
        "crop_top_px": 92,
        "open": (0.01, 0.24, 0.28, 0.52),
        "locked": {
            "LA2 Blackwood Weald": (0.30, 0.24, 0.58, 0.50),
            "LA3 Blighted Mire": (0.66, 0.24, 0.98, 0.50),
            "LA4 Scorched Wastes": (0.10, 0.58, 0.40, 0.88),
            "LA5 Frostpeak Pass": (0.41, 0.58, 0.69, 0.92),
            "LA6 Ashen Citadel": (0.71, 0.58, 0.99, 0.95),
        },
    },
    "wide_8": {
        "crop_top_px": 0,
        "open": (0.01, 0.23, 0.24, 0.50),
        "locked": {
            "LA2 Blackwood Weald": (0.25, 0.28, 0.49, 0.50),
            "LA3 Blighted Mire": (0.50, 0.23, 0.74, 0.50),
            "LA4 Scorched Wastes": (0.75, 0.23, 0.99, 0.50),
            "LA8 Highdawn Terrace": (0.01, 0.58, 0.25, 0.96),
            "LA7 Gloaming Glade": (0.26, 0.58, 0.50, 0.96),
            "LA6 Ashen Citadel": (0.50, 0.58, 0.74, 0.96),
            "LA5 Frostpeak Pass": (0.75, 0.58, 0.99, 0.96),
        },
    },
    "tall_8": {
        "crop_top_px": 0,
        "open": (0.04, 0.14, 0.48, 0.30),
        "locked": {
            "LA2 Blackwood Weald": (0.52, 0.14, 0.96, 0.30),
            "LA4 Scorched Wastes": (0.04, 0.34, 0.48, 0.50),
            "LA3 Blighted Mire": (0.52, 0.34, 0.96, 0.50),
            "LA5 Frostpeak Pass": (0.04, 0.53, 0.48, 0.69),
            "LA6 Ashen Citadel": (0.52, 0.53, 0.96, 0.69),
            "LA8 Highdawn Terrace": (0.04, 0.71, 0.48, 0.85),
            "LA7 Gloaming Glade": (0.52, 0.71, 0.96, 0.85),
        },
    },
    "keep_land": {
        "crop_top_px": 0,
        "open": (0.03, 0.42, 0.30, 0.90),
        "locked": {
            "Keep Levels 5-10": (0.32, 0.16, 0.64, 0.88),
        },
    },
}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("image", type=Path, help="Clean screen image (or UI12-1 with --preset ui12_1)")
    ap.add_argument("--preset", choices=sorted(PRESETS), default="wide_8")
    args = ap.parse_args()

    cfg = PRESETS[args.preset]
    arr = np.array(Image.open(args.image).convert("RGB"))
    if cfg["crop_top_px"]:
        arr = arr[cfg["crop_top_px"] :, :, :]
    result = evaluate(arr, cfg["open"], cfg["locked"])
    print(json.dumps(result, indent=2))
    return 0 if result["pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
