#!/usr/bin/env python3
"""
tougher_check.py - Portable grey separation check for Dusk Knight tougher regulars.

Dependencies: Python 3 stdlib, Pillow (PIL), and numpy only.

Usage, from the repo root:
  python3 research/round6/tools/tougher_check.py FIRST TOUGHER FLOOR [--first-slot N] [--tougher-slot N] [--added-part]

Given the first form's cut-out, the tougher form's cut-out, and the land's floor
picture on the command line, scales both cut-outs to upright-phone game size
(default 53 px longest side = 0.55 L Fodder regular at 96.4 px/L on 1179x2556),
aligns silhouettes within +-3 px for maximum IoU, converts sRGB to CIE L
perceptual lightness (0..100), and prints the grey numbers and PASS or FAIL:

1. pair_grey_pct >= 34.6%: share of overlapping silhouette pixels whose CIE L
   lightness changes by more than 12.0 (anchored on Land 1's weakest pair EN8-2
   Battering Rammer: Round 3 EN2 slot 2 vs Round 3 EN8 slot 2 = 34.6%).
   With --added-part (for already-dark first forms given one readable added
   silhouette part), passes pair check if pair_grey_pct >= 34.6% OR
   (outline_diff_pct >= 12.0% and union_grey_or_outline_pct >= 38.5%).
2. floor_sep_pct >= 10.0%: share of 53 px tougher-body pixels clearing the
   floor's playable-area median CIE L by >= 18.0 in the counter-value direction
   (L >= floor_L + 18.0 on dark floors where floor_L < 50.0; L <= floor_L - 18.0
   on mid/bright floors where floor_L >= 50.0; Land 1 range 69.1%..84.1%).
"""

import argparse
import json
import sys
import numpy as np
from PIL import Image

PAIR_PASS_PCT = 34.6
FLOOR_PASS_PCT = 10.0
ADDED_PART_OUTLINE_PCT = 12.0
ADDED_PART_UNION_PCT = 38.5
POSE_DRIFT_WARN_PCT = 15.0


def srgb_to_cie_L(rgb_uint8: np.ndarray) -> np.ndarray:
    """Convert uint8 sRGB array (..., 3) to CIE L lightness in [0, 100]."""
    c = rgb_uint8.astype(np.float32) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y_lum = 0.2126729 * lin[..., 0] + 0.7151522 * lin[..., 1] + 0.0721750 * lin[..., 2]
    eps = 216.0 / 24389.0
    kap = 24389.0 / 27.0
    fy = np.where(y_lum > eps, np.cbrt(y_lum), (kap * y_lum + 16.0) / 116.0)
    return 116.0 * fy - 16.0


def _label_4conn(mask: np.ndarray):
    """Row-run 4-connected component labeling using numpy and Python union-find."""
    h, w = mask.shape
    lbl = np.zeros((h, w), dtype=np.int32)
    parent = [0]

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            if ra < rb:
                parent[rb] = ra
            else:
                parent[ra] = rb

    for y in range(h):
        row = mask[y]
        if not np.any(row):
            continue
        padded = np.empty(w + 2, dtype=bool)
        padded[0] = False
        padded[1:-1] = row
        padded[-1] = False
        diff = np.diff(padded.astype(np.int8))
        for s, e in zip(np.where(diff == 1)[0], np.where(diff == -1)[0]):
            nid = len(parent)
            parent.append(nid)
            lbl[y, s:e] = nid
            if y > 0:
                nz = lbl[y - 1, s:e]
                nz = nz[nz > 0]
                if nz.size > 0:
                    for u in np.unique(nz):
                        union(nid, int(u))
    if len(parent) <= 1:
        return lbl, 0
    remap = np.zeros(len(parent), dtype=np.int32)
    cnt = 0
    for i in range(1, len(parent)):
        r = find(i)
        if remap[r] == 0:
            cnt += 1
            remap[r] = cnt
        remap[i] = remap[r]
    return remap[lbl], cnt


def _dilate_4conn(mask: np.ndarray, iters: int = 12) -> np.ndarray:
    d = mask.copy()
    for _ in range(iters):
        p = np.pad(d, 1)
        d = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return d


def load_cutout(path: str, slot: int = None):
    """Load an RGBA cut-out (or 5-slot sheet with slot=1..5, or flat-card image)."""
    im = Image.open(path)
    rgba = np.array(im.convert("RGBA"))
    has_alpha = (im.mode in ("RGBA", "LA")) or ("transparency" in im.info)
    if has_alpha:
        alpha = rgba[:, :, 3] > 20
        if np.all(alpha):
            has_alpha = False
    if has_alpha:
        if slot is not None:
            dil = _dilate_4conn(alpha, 12)
            lbl, _ = _label_4conn(dil)
            counts = np.bincount((lbl * alpha).ravel())
            comps = []
            for i in range(1, len(counts)):
                if counts[i] < 1500:
                    continue
                m = (lbl == i) & alpha
                ys, xs = np.where(m)
                comps.append((ys.mean(), xs.mean(), m))
            if len(comps) != 5:
                raise ValueError(f"Expected 5 slots in {path}, found {len(comps)}")
            top = sorted([c for c in comps if c[0] < 470], key=lambda c: c[1])
            bot = sorted([c for c in comps if c[0] >= 470], key=lambda c: c[1])
            m = (top + bot)[slot - 1][2]
            ys, xs = np.where(m)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            return rgba[y0:y1, x0:x1, :3], m[y0:y1, x0:x1]
        ys, xs = np.where(alpha)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        return rgba[y0:y1, x0:x1, :3], alpha[y0:y1, x0:x1]

    # Fallback for studio-card RGB JPEGs without alpha channel
    arr = rgba[:, :, :3]
    h, _, _ = arr.shape
    row_means = arr.mean(axis=(1, 2))
    dark_rows = np.where((np.arange(h) > h * 0.75) & (row_means < 55))[0]
    bar_y = int(dark_rows[0]) if len(dark_rows) else h
    art = arr[:bar_y]
    corners = np.concatenate(
        [
            art[:15, :15].reshape(-1, 3),
            art[:15, -15:].reshape(-1, 3),
            art[-15:, :15].reshape(-1, 3),
            art[-15:, -15:].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(corners, axis=0)
    bg_cand = np.max(np.abs(art.astype(np.int16) - bg.astype(np.int16)), axis=2) <= 16
    lbl_bg, _ = _label_4conn(bg_cand)
    b_ids = np.unique(
        np.concatenate([lbl_bg[0, :], lbl_bg[-1, :], lbl_bg[:, 0], lbl_bg[:, -1]])
    )
    b_ids = b_ids[b_ids > 0]
    fg = ~np.isin(lbl_bg, b_ids)
    lbl_fg, _ = _label_4conn(fg)
    counts = np.bincount(lbl_fg.ravel())
    small = np.where((np.arange(len(counts)) > 0) & (counts < 30))[0]
    if small.size > 0:
        fg[np.isin(lbl_fg, small)] = False
    ys, xs = np.where(fg)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return art[y0:y1, x0:x1], fg[y0:y1, x0:x1]


def scale_cutout(rgb: np.ndarray, mask: np.ndarray, target_px: int = 53):
    h, w = mask.shape
    scale = target_px / float(max(h, w))
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    comp = rgb.copy()
    comp[~mask] = 128
    s_rgb = np.array(Image.fromarray(comp).resize((nw, nh), Image.Resampling.LANCZOS))
    s_m = (
        np.array(
            Image.fromarray((mask.astype(np.uint8) * 255)).resize(
                (nw, nh), Image.Resampling.BILINEAR
            )
        )
        >= 128
    )
    return s_rgb, s_m


def evaluate(
    rgb1: np.ndarray,
    m1: np.ndarray,
    rgb2: np.ndarray,
    m2: np.ndarray,
    floor_path: str,
    target_px: int = 53,
    added_part: bool = False,
) -> dict:
    s1_rgb, s1_m = scale_cutout(rgb1, m1, target_px)
    s2_rgb, s2_m = scale_cutout(rgb2, m2, target_px)
    pad = target_px + 12

    def place(rgb, m, dx=0, dy=0):
        ys, xs = np.where(m)
        oy = int(round(pad / 2.0 - ys.mean())) + dy
        ox = int(round(pad / 2.0 - xs.mean())) + dx
        c_rgb = np.full((pad, pad, 3), 128, dtype=np.uint8)
        c_m = np.zeros((pad, pad), dtype=bool)
        y0, x0 = max(0, oy), max(0, ox)
        y1, x1 = min(pad, oy + m.shape[0]), min(pad, ox + m.shape[1])
        if y1 > y0 and x1 > x0:
            c_rgb[y0:y1, x0:x1] = rgb[y0 - oy : y1 - oy, x0 - ox : x1 - ox]
            c_m[y0:y1, x0:x1] = m[y0 - oy : y1 - oy, x0 - ox : x1 - ox]
        return c_rgb, c_m

    c1_rgb, c1_m = place(s1_rgb, s1_m, 0, 0)
    best_iou = -1.0
    best_c2 = None
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            c2_rgb, c2_m = place(s2_rgb, s2_m, dx, dy)
            u = int(np.sum(c1_m | c2_m))
            iou = (int(np.sum(c1_m & c2_m)) / float(u)) if u > 0 else 0.0
            if iou > best_iou:
                best_iou = iou
                best_c2 = (c2_rgb, c2_m)
    c2_rgb, c2_m = best_c2

    inter = c1_m & c2_m
    union = c1_m | c2_m
    xor_m = c1_m ^ c2_m
    l1 = srgb_to_cie_L(c1_rgb)
    l2 = srgb_to_cie_L(c2_rgb)

    pair_grey_pct = (
        100.0 * float(np.mean(np.abs(l2[inter] - l1[inter]) > 12.0))
        if np.any(inter)
        else 0.0
    )
    union_grey_or_outline_pct = (
        100.0 * float(np.mean(xor_m[union] | (np.abs(l2[union] - l1[union]) > 12.0)))
        if np.any(union)
        else 0.0
    )
    outline_diff_pct = 100.0 * (1.0 - float(best_iou))

    fl_im = np.array(Image.open(floor_path).convert("RGB"))
    fh, fw, _ = fl_im.shape
    fl_crop = fl_im[int(fh * 0.28) : int(fh * 0.70), int(fw * 0.25) : int(fw * 0.75)]
    fl_l = srgb_to_cie_L(fl_crop)
    floor_med = float(np.median(fl_l))
    pts_l = l2[c2_m]
    if floor_med < 50.0:
        floor_sep_pct = 100.0 * float(np.mean(pts_l >= floor_med + 18.0))
    else:
        floor_sep_pct = 100.0 * float(np.mean(pts_l <= floor_med - 18.0))

    pair_r = round(pair_grey_pct, 1)
    union_r = round(union_grey_or_outline_pct, 1)
    out_r = round(outline_diff_pct, 1)
    fl_r = round(floor_sep_pct, 1)

    if added_part:
        pair_ok = (pair_r >= PAIR_PASS_PCT) or (
            out_r >= ADDED_PART_OUTLINE_PCT and union_r >= ADDED_PART_UNION_PCT
        )
    else:
        pair_ok = pair_r >= PAIR_PASS_PCT
    floor_ok = fl_r >= FLOOR_PASS_PCT
    passed = pair_ok and floor_ok

    reasons = []
    if not pair_ok:
        reasons.append(f"pair_grey {pair_r:.1f}% < {PAIR_PASS_PCT:.1f}%")
    if not floor_ok:
        reasons.append(f"floor_sep {fl_r:.1f}% < {FLOOR_PASS_PCT:.1f}%")
    pose_note = (
        f"pose_drift_warn ({out_r:.1f}% > {POSE_DRIFT_WARN_PCT:.1f}%)"
        if (not added_part and out_r > POSE_DRIFT_WARN_PCT)
        else ""
    )

    return {
        "px": target_px,
        "first_L_mean": round(float(np.mean(l1[c1_m])), 1),
        "tougher_L_mean": round(float(np.mean(pts_l)), 1),
        "floor_L_median": round(floor_med, 1),
        "pair_grey_pct": pair_r,
        "outline_diff_pct": out_r,
        "union_grey_or_outline_pct": union_r,
        "floor_sep_pct": fl_r,
        "verdict": "PASS" if passed else "FAIL",
        "reasons": reasons,
        "pose_note": pose_note,
    }


def main() -> int:
    ap = argparse.ArgumentParser(
        description="Check upright-phone grey separation of a tougher regular against its first form and land floor."
    )
    ap.add_argument("first_cutout", help="Path to first-form cut-out image (or 5-tile sheet with --first-slot)")
    ap.add_argument("tougher_cutout", help="Path to tougher-form cut-out image (or 5-tile sheet with --tougher-slot)")
    ap.add_argument("floor_image", help="Path to land floor image (LA1..LA8)")
    ap.add_argument("--first-slot", type=int, choices=[1, 2, 3, 4, 5], default=None)
    ap.add_argument("--tougher-slot", type=int, choices=[1, 2, 3, 4, 5], default=None)
    ap.add_argument("--px", type=int, default=53, help="Longest-side pixel size (default 53 = 0.55 L on 96.4 px/L upright phone)")
    ap.add_argument("--added-part", action="store_true", help="Allow passing pair check via one added silhouette part (outline >= 12.0%% and union >= 38.5%%)")
    ap.add_argument("--json", action="store_true", help="Print JSON output")
    ap.add_argument("--fail-exit", action="store_true", help="Exit with code 1 on FAIL")
    args = ap.parse_args()

    r1, m1 = load_cutout(args.first_cutout, slot=args.first_slot)
    r2, m2 = load_cutout(args.tougher_cutout, slot=args.tougher_slot)
    res = evaluate(r1, m1, r2, m2, args.floor_image, target_px=args.px, added_part=args.added_part)

    if args.json:
        print(json.dumps(res))
    else:
        reason_str = f" ({'; '.join(res['reasons'])})" if res["reasons"] else ""
        note_str = f" [{res['pose_note']}]" if res["pose_note"] else ""
        print(
            f"{res['verdict']}{reason_str}{note_str} | "
            f"pair_grey={res['pair_grey_pct']:.1f}% (>={PAIR_PASS_PCT:.1f}%) | "
            f"floor_sep={res['floor_sep_pct']:.1f}% (>={FLOOR_PASS_PCT:.1f}%) | "
            f"outline_diff={res['outline_diff_pct']:.1f}% | "
            f"union_grey_or_outline={res['union_grey_or_outline_pct']:.1f}% | "
            f"L_first={res['first_L_mean']:.1f} L_tough={res['tougher_L_mean']:.1f} L_floor={res['floor_L_median']:.1f}"
        )

    if args.fail_exit and res["verdict"] != "PASS":
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
