#!/usr/bin/env python3
"""Build slot.hud.final_t1.png (ASK 5 / P2C-179 (g)) and its side-by-side proof view.

Method (Pick 367, matching ASK 3 Take B exactly):
- Start from slot.hud.slot.png (220x220 RGBA).
- Build inside mask (alpha > 20), pad by 1 False pixel on all 4 edges so straight
  outer edges touching the image boundary have dist_edge = 1, and compute the
  Euclidean distance transform dist_edge.
- On the rim band (inside & dist_edge <= 8.5 px, with linear inner feather from
  dist_edge 6.7 to 8.5 px), luminance-map ONLY RGB through the gold ramp matched
  to card.frame.evolved.frame_t5.webp's straight gold rails.
- Leave alpha untouched at every pixel and leave RGB untouched outside the rim band.
"""

import hashlib
import json
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = "r7/LDB_REDRAW_31"
SRC_SLOT = f"{ROOT}/refs/slot.hud.slot.png"
SRC_EVOLVED = f"{ROOT}/refs/card.frame.evolved.frame_t5.webp"
OUT_DIR = f"{ROOT}/out"
os.makedirs(OUT_DIR, exist_ok=True)

OUT_PIECE = f"{OUT_DIR}/slot.hud.final_t1.png"

# Luminance-to-gold ramp (exact ASK 3 Take B constants)
LUM_OFFSET = 8.0
LUM_RANGE = 190.0
STOPS_T = np.array([0.00, 0.08, 0.20, 0.42, 0.62, 0.84, 1.00], dtype=np.float64)
STOPS_RGB = np.array([
    [ 14,   8,   3],  # crisp dark outer/inner bevel crease
    [ 78,  46,  11],  # deep antique bronze groove
    [174, 114,  26],  # warm shaded bottom/right gold bevel
    [232, 168,  44],  # mid-gold bevel
    [249, 193,  66],  # card.frame.evolved gold rail target
    [253, 219, 128],  # bright bevel highlight
    [255, 243, 194],  # specular glint
], dtype=np.float64)

ALPHA_INSIDE_THRESH = 20
RIM_OUTER_LIMIT = 8.5
RIM_FEATHER_WIDTH = 1.8  # smooth blend over dist_edge in [6.7, 8.5]


def file_meta(path):
    with open(path, "rb") as f:
        data = f.read()
    return {
        "path": path,
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def main():
    # 1. Measure file 2 (card.frame.evolved.frame_t5.webp) straight gold rail median RGB
    ev_img = Image.open(SRC_EVOLVED).convert("RGBA")
    ev_arr = np.array(ev_img)
    top_r = ev_arr[:55, 500:1550]
    bot_r = ev_arr[-55:, 500:1550]
    rail_cat = np.concatenate([top_r.reshape(-1, 4), bot_r.reshape(-1, 4)], axis=0)
    ra = rail_cat[:, 3]
    rr = rail_cat[:, 0].astype(int)
    rg = rail_cat[:, 1].astype(int)
    rb = rail_cat[:, 2].astype(int)
    gold_rail_mask = (ra >= 220) & (rr > 120) & (rg > 80) & (rg - rb > 30) & (rr - rg < 95)
    evolved_rail_median = [int(round(v)) for v in np.median(rail_cat[gold_rail_mask][:, :3], axis=0)]
    evolved_rail_px = int(gold_rail_mask.sum())

    # 2. Load file 1 (slot.hud.slot.png) without altering alpha or dimensions
    src_img = Image.open(SRC_SLOT)
    assert src_img.size == (220, 220) and src_img.mode == "RGBA", f"Unexpected input: {src_img.size} {src_img.mode}"
    slot_arr = np.array(src_img)

    # 3. Compute padded outer-contour distance map and rim blend weight
    inside = slot_arr[:, :, 3] > ALPHA_INSIDE_THRESH
    inside_pad = np.pad(inside, 1, mode="constant", constant_values=False)
    dist_edge = ndimage.distance_transform_edt(inside_pad)[1:-1, 1:-1]

    sr = slot_arr[:, :, :3].astype(np.float64)
    slum = 0.299 * sr[:, :, 0] + 0.587 * sr[:, :, 1] + 0.114 * sr[:, :, 2]

    t_norm = np.clip((slum - LUM_OFFSET) / LUM_RANGE, 0.0, 1.0)
    gold_rgb = np.zeros_like(sr)
    for c in range(3):
        gold_rgb[:, :, c] = np.interp(t_norm, STOPS_T, STOPS_RGB[:, c])

    rim_w = np.clip((RIM_OUTER_LIMIT - dist_edge) / RIM_FEATHER_WIDTH, 0.0, 1.0) * inside.astype(np.float64)
    rim_band_mask = inside & (dist_edge <= RIM_OUTER_LIMIT)

    out_arr = slot_arr.copy()
    for c in range(3):
        out_arr[:, :, c] = np.round(sr[:, :, c] * (1.0 - rim_w) + gold_rgb[:, :, c] * rim_w).astype(np.uint8)
    # Alpha strictly copied verbatim from file 1
    out_arr[:, :, 3] = slot_arr[:, :, 3]

    out_img = Image.fromarray(out_arr, "RGBA")
    out_img.save(OUT_PIECE, format="PNG", optimize=True)

    # 4. Reload saved PNG and verify every check 4a-4d directly on disk bytes
    reloaded = Image.open(OUT_PIECE)
    rel_arr = np.array(reloaded)

    alpha_diff_count = int((rel_arr[:, :, 3] != slot_arr[:, :, 3]).sum())
    rgb_diff = np.any(rel_arr[:, :, :3] != slot_arr[:, :, :3], axis=2)
    rgb_diff_outside_band = int((rgb_diff & (~rim_band_mask)).sum())
    rgb_diff_inside_band = int((rgb_diff & rim_band_mask).sum())
    rim_band_total_px = int(rim_band_mask.sum())
    low_alpha_nonzero_px = int(((slot_arr[:, :, 3] > 0) & (slot_arr[:, :, 3] <= ALPHA_INSIDE_THRESH)).sum())

    # Rim median RGB over the ASK 3 Take B measurement band (1.5 <= dist_edge <= 6.2, source luma > 50)
    meas_band = inside & (dist_edge >= 1.5) & (dist_edge <= 6.2) & (slum > 50.0)
    rim_median_rgb = [int(round(v)) for v in np.median(rel_arr[meas_band][:, :3], axis=0)]
    rim_meas_px = int(meas_band.sum())

    # Cross-check pixel equality with ASK 3's Take B slot asset if present
    ask3_slot_path = "r7/LDB_REDRAW_30/work/icons/slot_hud_gold_rim_v3.png"
    ask3_pixel_diffs = None
    if os.path.exists(ask3_slot_path):
        ask3_arr = np.array(Image.open(ask3_slot_path).convert("RGBA"))
        ask3_pixel_diffs = int(np.any(rel_arr != ask3_arr, axis=2).sum())

    # 5. Build proof view: file 1 (left) and slot.hud.final_t1 (right) side by side
    #    on dark ground RGB(24, 20, 18) (left panel) and warm parchment RGB(236, 222, 192) (right panel),
    #    each at 220x220 px (top row) and 73x73 px (bottom row). Zero words/numbers/vials.
    PAD = 36
    GAP_SLOT = 32
    GAP_ROW = 32
    PANEL_W = PAD + 220 + GAP_SLOT + 220 + PAD   # 544 px
    PANEL_H = PAD + 220 + GAP_ROW + 73 + PAD     # 397 px
    DIV_W = 8
    PROOF_W = PANEL_W * 2 + DIV_W                # 1096 px
    PROOF_H = PANEL_H                            # 397 px

    DARK_GROUND = (24, 20, 18, 255)
    PARCHMENT_GROUND = (236, 222, 192, 255)
    DIV_COLOR = (10, 9, 8, 255)

    proof = Image.new("RGBA", (PROOF_W, PROOF_H), DIV_COLOR)
    panel_dark = Image.new("RGBA", (PANEL_W, PANEL_H), DARK_GROUND)
    panel_parch = Image.new("RGBA", (PANEL_W, PANEL_H), PARCHMENT_GROUND)

    src_73 = src_img.resize((73, 73), Image.Resampling.LANCZOS)
    fin_73 = reloaded.resize((73, 73), Image.Resampling.LANCZOS)

    x_left_220 = PAD
    x_right_220 = PAD + 220 + GAP_SLOT
    y_220 = PAD
    y_73 = PAD + 220 + GAP_ROW
    x_left_73 = x_left_220 + (220 - 73) // 2
    x_right_73 = x_right_220 + (220 - 73) // 2

    for pnl in (panel_dark, panel_parch):
        pnl.alpha_composite(src_img, (x_left_220, y_220))
        pnl.alpha_composite(reloaded, (x_right_220, y_220))
        pnl.alpha_composite(src_73, (x_left_73, y_73))
        pnl.alpha_composite(fin_73, (x_right_73, y_73))

    proof.paste(panel_dark, (0, 0))
    proof.paste(panel_parch, (PANEL_W + DIV_W, 0))

    out_proof = f"{OUT_DIR}/Rouge lite Game - Round 7 Kit Slot Hud Final Take 1 Beside Slot Hud - {PROOF_W}x{PROOF_H}.png"
    proof.convert("RGB").save(out_proof, format="PNG", optimize=True)

    summary = {
        "inputs": {
            "slot_hud": file_meta(SRC_SLOT),
            "card_frame_evolved_t5": file_meta(SRC_EVOLVED),
        },
        "outputs": {
            "piece": file_meta(OUT_PIECE),
            "proof": file_meta(out_proof),
            "script": file_meta(f"{OUT_DIR}/make_slot_hud_final.py"),
        },
        "checks": {
            "4a_size": list(reloaded.size),
            "4a_mode": reloaded.mode,
            "4a_format": reloaded.format,
            "4b_alpha_diff_px": alpha_diff_count,
            "4c_rim_band_def": "alpha > 20 and padded dist_edge <= 8.5 px (linear inner feather 6.7..8.5 px)",
            "4c_rim_band_total_px": rim_band_total_px,
            "4c_rgb_diff_outside_band_px": rgb_diff_outside_band,
            "4c_rgb_diff_inside_band_px": rgb_diff_inside_band,
            "4c_low_alpha_1_to_20_px_in_src": low_alpha_nonzero_px,
            "4d_rim_median_rgb": rim_median_rgb,
            "4d_rim_measured_px": rim_meas_px,
            "4d_evolved_rail_median_rgb": evolved_rail_median,
            "4d_evolved_rail_measured_px": evolved_rail_px,
            "ask3_take_b_slot_pixel_diffs": ask3_pixel_diffs,
        },
        "proof_layout": {
            "size": [PROOF_W, PROOF_H],
            "dark_ground_rgb": list(DARK_GROUND[:3]),
            "parchment_ground_rgb": list(PARCHMENT_GROUND[:3]),
        },
    }
    with open(f"{ROOT}/build_summary.json", "w") as f:
        json.dump(summary, f, indent=2)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
