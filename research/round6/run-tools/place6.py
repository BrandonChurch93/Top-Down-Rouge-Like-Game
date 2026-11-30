#!/usr/bin/env python3
"""place6.py — LR226 point 6 place check for drawn/added attack-strip moments.

Measures mean absolute difference (0..255, RGB) between a Round 6 moment and its
Round 5 reference moment after resizing to 1100 px wide and applying a 25 px
Gaussian blur, evaluated strictly over floor pixels outside every body, shadow,
and mark of BOTH pictures.

Line: <= 9.0 of 255 -> pass; > 9.0 -> class 3 (listed on tile, not a fault).
Tolerance (LR229 point 2): max reading shift under a 1 px translation or a
change of resize filter (LANCZOS / BICUBIC / BILINEAR / BOX). Readings within
[9.0 - tol, 9.0 + tol] are ties for three blind readers.
"""

import json
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

WIDTH = 1100
BLUR_DIAMETER_PX = 25
BLUR_RADIUS = BLUR_DIAMETER_PX / 2.0  # 12.5 px radius = 25 px diameter Gaussian blur
LINE = 9.0

RESAMPLES = {
    "LANCZOS": Image.Resampling.LANCZOS,
    "BICUBIC": Image.Resampling.BICUBIC,
    "BILINEAR": Image.Resampling.BILINEAR,
    "BOX": Image.Resampling.BOX,
}

# Generous normalized [x0, y0, x1, y1] exclusion boxes (body, shadow, and marks
# of BOTH pictures) plus builder mattes where they exist on disk.
CASES = [
    {
        "key": "AT168-1_m1a",
        "r6": "r6/clean/AT168-1_m1a_t2.webp",
        "r5": "r5/clean/AT78-1_m1_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.10, 0.22, 0.96, 0.72],  # both bosses, impact flash, shadows, R5 red lane
        ],
        "mattes": [],
    },
    {
        "key": "AT170-1_m2",
        "r6": "r6/clean/AT170-1_m2_t2.webp",
        "r5": "r5/clean/AT80-1_m2_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.32, 0.22, 0.98, 0.78],  # both bosses, flails, shadows, R5 red lane
        ],
        "mattes": [],
    },
    {
        "key": "AT170-1_m2a",
        "r6": "r6/clean/AT170-1_m2a_t1.webp",
        "r5": "r5/clean/AT80-1_m2_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.26, 0.20, 0.98, 0.78],  # both bosses, flails, shadows, R5 red lane
        ],
        "mattes": [],
    },
    {
        "key": "AT170-1_m3",
        "r6": "r6/clean/AT170-1_m3_t2.webp",
        "r5": "r5/clean/AT80-1_m3_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.06, 0.25, 0.94, 0.85],  # both bosses, flails, shadows
        ],
        "mattes": [],
    },
    {
        "key": "AT171-1_m1a",
        "r6": "r6/clean/AT171-1_m1a_t1.webp",
        "r5": "r5/clean/AT81-1_m1_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.00, 0.00, 0.50, 0.58],  # moths + upper diagonal lane
            [0.25, 0.25, 0.75, 0.75],  # mid diagonal lane + shadows
            [0.50, 0.45, 1.00, 1.00],  # lower-right diagonal lane
        ],
        "mattes": [],
    },
    {
        "key": "AT171-1_m3",
        "r6": "r6/clean/AT171-1_m3_t2.webp",
        "r5": "r5/clean/AT81-1_m3_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.08, 0.68, 0.34, 0.96],  # R6 grounded moth + shadow
            [0.56, 0.52, 0.96, 0.88],  # R5 moth + shadow
        ],
        "mattes": [],
    },
    {
        "key": "AT172-1_m2a",
        "r6": "r6/clean/AT172-1_m2a_t3.webp",
        "r5": "r5/clean/AT82-1_m2_t1.webp",
        "mask_kind": "builder lane matte (r6/tmp/lane/AT172-1_m2a_t3_lanemask.png) + hand-drawn generous boxes for bodies/shadows/R5 mark",
        "boxes": [
            [0.04, 0.14, 0.98, 0.88],  # both Titans, dust, shadows, R6 & R5 lanes
        ],
        "mattes": ["r6/tmp/lane/AT172-1_m2a_t3_lanemask.png"],
    },
    {
        "key": "AT172-2_m3",
        "r6": "r6/clean/AT172-2_m3_t2.webp",
        "r5": "r5/clean/AT82-2_m3_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.04, 0.22, 0.34, 0.86],  # both Hierarchs, sceptres, shadows
        ],
        "mattes": [],
    },
    {
        "key": "AT173-1_m2a",
        "r6": "r6/clean/AT173-1_m2a_t3.webp",
        "r5": "r5/clean/AT83-1_m2_t1.webp",
        "mask_kind": "builder lane matte (r6/tmp/lane/AT173-1_m2a_t3_lanemask.png) + hand-drawn generous boxes for bodies/shadows/R5 cross-lanes",
        "boxes": [
            [0.00, 0.32, 1.00, 0.68],  # horizontal lanes + R6 Skylord + shadow
            [0.38, 0.00, 0.62, 1.00],  # R5 vertical lane + R5 Skylord
        ],
        "mattes": ["r6/tmp/lane/AT173-1_m2a_t3_lanemask.png"],
    },
    {
        "key": "AT175-1_m1",
        "r6": "r6/clean/AT175-1_m1r_t2.webp",
        "r5": "r5/clean/AT85-1_m1_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte for m1r_t2 on disk)",
        "boxes": [
            [0.14, 0.14, 0.58, 0.78],  # giant gargoyle shadow in both pictures
        ],
        "mattes": [],
    },
    {
        "key": "AT175-1_m4",
        "r6": "r6/clean/AT175-1_m4_t2.webp",
        "r5": "r5/clean/AT85-1_m4_t1.webp",
        "mask_kind": "hand-drawn generous boxes (no builder matte on disk)",
        "boxes": [
            [0.12, 0.04, 0.80, 0.94],  # both gargoyles, stone block, shadows
        ],
        "mattes": [],
    },
]


def build_floor_mask(w: int, h: int, boxes, mattes):
    """Return boolean mask (H, W) where True = valid floor pixel to evaluate."""
    keep = np.ones((h, w), dtype=bool)
    for x0, y0, x1, y1 in boxes:
        ix0, iy0 = max(0, int(round(x0 * w))), max(0, int(round(y0 * h)))
        ix1, iy1 = min(w, int(round(x1 * w))), min(h, int(round(y1 * h)))
        keep[iy0:iy1, ix0:ix1] = False
    for mp in mattes:
        if os.path.exists(mp):
            m = Image.open(mp).convert("L").resize((w, h), Image.Resampling.NEAREST)
            keep[np.array(m) > 0] = False
    return keep


def score_pair(
    im_a: Image.Image,
    im_b: Image.Image,
    boxes,
    mattes,
    resample=Image.Resampling.LANCZOS,
    shift=(0, 0),
):
    """Compute LR226 point 6 blurred floor MAD (0..255)."""
    w0, h0 = im_b.size
    h = int(round(h0 * WIDTH / w0))
    a_r = im_a.convert("RGB").resize((WIDTH, h), resample)
    b_r = im_b.convert("RGB").resize((WIDTH, h), resample)

    dx, dy = shift
    if dx != 0 or dy != 0:
        a_arr = np.array(a_r)
        shifted = np.zeros_like(a_arr)
        # Edge-pad shift to simulate 1 px camera/crop jitter
        src_x0 = max(0, -dx)
        src_x1 = min(WIDTH, WIDTH - dx)
        dst_x0 = max(0, dx)
        dst_x1 = min(WIDTH, WIDTH + dx)
        src_y0 = max(0, -dy)
        src_y1 = min(h, h - dy)
        dst_y0 = max(0, dy)
        dst_y1 = min(h, h + dy)
        shifted[dst_y0:dst_y1, dst_x0:dst_x1] = a_arr[src_y0:src_y1, src_x0:src_x1]
        # Fill exposed 1-px border by edge replication
        if dx > 0:
            shifted[:, :dx] = shifted[:, dx : dx + 1]
        elif dx < 0:
            shifted[:, dx:] = shifted[:, dx - 1 : dx]
        if dy > 0:
            shifted[:dy, :] = shifted[dy : dy + 1, :]
        elif dy < 0:
            shifted[dy:, :] = shifted[dy - 1 : dy, :]
        a_r = Image.fromarray(shifted)

    a_blur = np.asarray(a_r.filter(ImageFilter.GaussianBlur(radius=BLUR_RADIUS)), dtype=np.float32)
    b_blur = np.asarray(b_r.filter(ImageFilter.GaussianBlur(radius=BLUR_RADIUS)), dtype=np.float32)

    keep = build_floor_mask(WIDTH, h, boxes, mattes)
    diff = np.abs(a_blur - b_blur)
    mad = float(diff[keep].mean())
    frac = float(keep.mean())
    return mad, frac


def run_proof():
    """LR229 point 1 proof + point 2 tolerance measurement."""
    # Positive proof: known in-place drawn Round 6 moment (AT175-1_m3_t2 vs AT85-1_m3_t1)
    pos_r6 = Image.open("r6/clean/AT175-1_m3_t2.webp")
    pos_r5 = Image.open("r5/clean/AT85-1_m3_t1.webp")
    pos_boxes = [[0.14, 0.06, 0.78, 0.90]]  # both gargoyles + shadows
    pos_mad, pos_frac = score_pair(pos_r6, pos_r5, pos_boxes, [])

    # Negative proof (dummy made by code): R5 AT85-1_m3_t1 shifted 40 px horizontally (at native)
    # Wait: test shifted 40 px at 1100 px wide (and also check 40 px native).
    neg_mad, neg_frac = score_pair(pos_r5, pos_r5, pos_boxes, [], shift=(40, 0))

    # Tolerance: measure max spread from 1 px shift + resize filter change on the positive proof
    base = pos_mad
    deltas = []
    for sh in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
        m, _ = score_pair(pos_r6, pos_r5, pos_boxes, [], shift=sh)
        deltas.append(abs(m - base))
    for name, filt in RESAMPLES.items():
        if name == "LANCZOS":
            continue
        m, _ = score_pair(pos_r6, pos_r5, pos_boxes, [], resample=filt)
        deltas.append(abs(m - base))
    tol = max(deltas)

    return {
        "positive_proof": {
            "pair": "AT175-1_m3_t2 vs AT85-1_m3_t1 (known in-place drawn moment)",
            "mad": round(pos_mad, 4),
            "floor_fraction": round(pos_frac, 4),
            "pass": pos_mad <= LINE,
        },
        "negative_proof": {
            "pair": "AT85-1_m3_t1 shifted 40 px right at 1100 px wide vs AT85-1_m3_t1 (code dummy)",
            "mad": round(neg_mad, 4),
            "floor_fraction": round(neg_frac, 4),
            "fail_as_expected": neg_mad > LINE,
        },
        "tolerance_proof": {
            "max_delta_1px_or_filter": round(tol, 4),
            "tie_band": [round(LINE - tol, 4), round(LINE + tol, 4)],
        },
    }


def main():
    proof = run_proof()
    tol = proof["tolerance_proof"]["max_delta_1px_or_filter"]
    assert proof["positive_proof"]["pass"], f"Positive proof failed: {proof['positive_proof']}"
    assert proof["negative_proof"]["fail_as_expected"], f"Negative proof did not fail: {proof['negative_proof']}"

    results = []
    for c in CASES:
        im_r6 = Image.open(c["r6"])
        im_r5 = Image.open(c["r5"])
        mad, frac = score_pair(im_r6, im_r5, c["boxes"], c["mattes"])

        # Per-case tolerance check (1 px shift + resize filter)
        case_deltas = []
        for sh in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            m, _ = score_pair(im_r6, im_r5, c["boxes"], c["mattes"], shift=sh)
            case_deltas.append(abs(m - mad))
        for name, filt in RESAMPLES.items():
            if name == "LANCZOS":
                continue
            m, _ = score_pair(im_r6, im_r5, c["boxes"], c["mattes"], resample=filt)
            case_deltas.append(abs(m - mad))
        case_tol = max(tol, max(case_deltas))

        if abs(mad - LINE) <= case_tol:
            verdict = "tie"
        elif mad <= LINE:
            verdict = "pass"
        else:
            verdict = "class-3"

        results.append(
            {
                "key": c["key"],
                "r6": c["r6"],
                "r5": c["r5"],
                "r6_size": list(im_r6.size),
                "r5_size": list(im_r5.size),
                "mad": round(mad, 4),
                "line": LINE,
                "case_tol": round(case_tol, 4),
                "floor_fraction": round(frac, 4),
                "verdict": verdict,
                "mask_kind": c["mask_kind"],
                "boxes": c["boxes"],
                "mattes": c["mattes"],
            }
        )

    out = {"line": LINE, "width": WIDTH, "blur_diameter_px": BLUR_DIAMETER_PX, "blur_radius_px": BLUR_RADIUS, "proof": proof, "results": results}
    if "--json" in sys.argv:
        print(json.dumps(out, indent=2))
    else:
        print("=== LR229 PROOF & TOLERANCE ===")
        print(f"Positive proof ({proof['positive_proof']['pair']}): {proof['positive_proof']['mad']}/255 <= {LINE} -> PASS")
        print(f"Negative proof ({proof['negative_proof']['pair']}): {proof['negative_proof']['mad']}/255 > {LINE} -> FAIL (as required)")
        print(f"Base tolerance (1 px shift / resize filter): +/- {tol}/255 (tie band {proof['tolerance_proof']['tie_band']})")
        print("\n=== B1 ELEVEN BORDER FAULTS (LR226 point 6) ===")
        for r in results:
            print(
                f"{r['key']:13s}  MAD={r['mad']:7.4f}/255  tol=±{r['case_tol']:.4f}  floor={r['floor_fraction']*100:4.1f}%  -> {r['verdict'].upper():7s}  [{r['r6'].split('/')[-1]} vs {r['r5'].split('/')[-1]}]  ({r['mask_kind']})"
            )


if __name__ == "__main__":
    main()
