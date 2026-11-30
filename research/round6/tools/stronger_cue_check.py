#!/usr/bin/env python3
"""Measure a named stronger-form cue on two already aligned sprite canvases.

Usage, from the repo root:
  python3 research/round6/tools/stronger_cue_check.py PLAIN.png STRONGER.png FLOOR.png CUE_MASK.png [--phone] [--margin N]
  python3 research/round6/tools/stronger_cue_check.py --self-test
Needs Pillow, numpy and OpenCV. Exit 0 on PASS, 1 on FAIL, 2 when arguments are missing.

Run once per device scale (80 and 96.4 px/L); use --phone for the 12 px gate.
Pass aligned, unclipped RGBA sprites, one identical RGB floor crop and a
black/white mask of just the named new part, its old counterpart and its gap.
Draw the mask from the entry before looking at the difference output. Do not
scale the two sprite boxes separately: align the selected plain anchor.
Use --margin 8 on entries with that minimum on the source exports; on a
scaled plate use the default 1 px guard against a clipped canvas.
For danger colour use only the separate GAME-PLAN-settings.md section 3
body test (research/round6/tools/danger_check.py on the clean source).
"""

import argparse
import json

import cv2
import numpy as np
from PIL import Image


def measure(plain, stronger, floor, roi):
    def overlay(sprite):
        a = sprite[:, :, 3:4].astype(np.float32) / 255
        rgb = (sprite[:, :, :3] * a + floor * (1 - a)) / 255
        return cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2Lab)

    def share(mask, base):
        return round(100 * np.count_nonzero(mask & base) / max(1, np.count_nonzero(base)), 3)

    def margins(sprite):
        ys, xs = np.nonzero(sprite[:, :, 3] > 0)
        if not len(xs):
            return [0, 0, 0, 0]
        h, w = sprite.shape[:2]
        return [int(ys.min()), int(w - 1 - xs.max()), int(h - 1 - ys.max()), int(xs.min())]

    p, s = plain[:, :, 3] >= 128, stronger[:, :, 3] >= 128
    union, overlap = p | s, p & s
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    grow = lambda mask: cv2.dilate(mask.astype(np.uint8), kernel).astype(bool)
    shape = (p & ~grow(s)) | (s & ~grow(p))
    delta = overlay(stronger) - overlay(plain)
    colour = overlap & (np.linalg.norm(delta, axis=2) >= 15)
    grey = shape | (overlap & (np.abs(delta[:, :, 0]) >= 15))
    cue = grey & roi
    stats = cv2.connectedComponentsWithStats(cue.astype(np.uint8), connectivity=8)[2]
    return {
        "whole_sprite_D_pct": share(shape | colour, union),
        "whole_sprite_S_pct": share(shape, union),
        "whole_sprite_G_pct": share(grey, union),
        "named_region_union_px": int((union & roi).sum()),
        "named_region_G_pct": share(grey, union & roi),
        "named_region_G_px": int(cue.sum()),
        "named_region_largest_G_patch_px": int(max(stats[1:, cv2.CC_STAT_AREA], default=0)),
        "plain": {"margins_trbl_px": margins(plain)},
        "stronger": {"margins_trbl_px": margins(stronger)},
    }


def self_test():
    shape = (48, 48)
    p = np.zeros((*shape, 4), dtype=np.uint8)
    p[12:36, 12:24] = [80, 105, 120, 255]
    s = p.copy()
    s[12:22, 24:34] = [240, 166, 67, 255]
    floor = np.full((*shape, 3), 98, dtype=np.uint8)
    roi = np.zeros(shape, dtype=bool)
    roi[12:22, 24:34] = True
    m = measure(p, s, floor, roi)
    assert measure(p, p, floor, roi)["named_region_G_px"] == 0
    assert m["named_region_largest_G_patch_px"] == 80, m
    assert m["stronger"]["margins_trbl_px"] == [12, 14, 12, 12], m
    print("PASS: unchanged control, 2 px silhouette allowance, cue patch and margins")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plain", nargs="?")
    parser.add_argument("stronger", nargs="?")
    parser.add_argument("floor", nargs="?")
    parser.add_argument("cue_mask", nargs="?")
    parser.add_argument("--phone", action="store_true")
    parser.add_argument("--margin", type=int, default=1)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        return self_test()
    if not all([args.plain, args.stronger, args.floor, args.cue_mask]):
        parser.error("need plain, stronger, floor and cue_mask, or --self-test")
    plain, stronger, floor, roi = [
        np.asarray(Image.open(path).convert(mode))
        for path, mode in zip(
            (args.plain, args.stronger, args.floor, args.cue_mask), ("RGBA", "RGBA", "RGB", "L")
        )
    ]
    if not all(x.shape[:2] == roi.shape for x in (plain, stronger, floor)):
        parser.error("sprite canvases, floor and cue mask must have the same dimensions")
    if not np.any(roi >= 128) or not all(np.any(x[:, :, 3] >= 128) for x in (plain, stronger)):
        parser.error("empty cue region or sprite")
    metrics = measure(plain, stronger, floor, roi >= 128)
    passed = (
        (not args.phone or metrics["named_region_largest_G_patch_px"] >= 12)
        and all(min(metrics[key]["margins_trbl_px"]) >= args.margin for key in ("plain", "stronger"))
    )
    print(json.dumps({**metrics, "numeric_preflight": "PASS" if passed else "FAIL"}, indent=2))
    raise SystemExit(0 if passed else 1)


if __name__ == "__main__":
    main()
