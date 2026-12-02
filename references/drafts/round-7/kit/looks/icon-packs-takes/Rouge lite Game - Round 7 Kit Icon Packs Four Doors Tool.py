#!/usr/bin/env python3
"""Lay out the four dock doors (STORE, STABLE, CODEX, PACKS) for ASK / LDB-REDRAW-32.

Pure code layout only: zero painting, zero generator calls, zero retouching of any piece.
"""

import hashlib
import json
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = "r7/LDB_REDRAW_32"
REFS = f"{ROOT}/refs"
OUT = f"{ROOT}/out"
INSPECT = f"{ROOT}/inspect"
os.makedirs(OUT, exist_ok=True)
os.makedirs(INSPECT, exist_ok=True)

# -----------------------------------------------------------------------------
# Layout constants (all working picks documented in the Record)
# -----------------------------------------------------------------------------
CANVAS_W = 1179          # upright phone width: 393 pt at 3 px/pt
CANVAS_H = 228           # 168 px door height + 30 px top/bottom dark ground margin
ROW_MAX_W = 1029         # 343 pt at 3 px/pt
DOOR_W = 237             # 79 pt at 3 px/pt (4*237 + 3*24 = 1020 px <= 1029 px)
DOOR_H = 168             # 56 pt at 3 px/pt (root working pick, >= 44 pt / 132 px)
DOOR_GAP = 24            # 8 pt at 3 px/pt
ROW_W = 4 * DOOR_W + 3 * DOOR_GAP  # 1020 px (340 pt)
ROW_X0 = (CANVAS_W - ROW_W) // 2   # 79 px (left 79 px, right 80 px)
ROW_Y0 = (CANVAS_H - DOOR_H) // 2  # 30 px

ICON_BOX_W = 58          # icon.coin_stack.png native size
ICON_BOX_H = 42

DARK_GROUND = (24, 20, 18, 255)    # Dusk Knight dark ground used under final forms / slot proof
QUIET_GOLD_RGB = (184, 146, 82)    # luma 150.1: quiet antique gold, no brighter than icons
LABEL_CREAM_RGB = (224, 212, 188)  # plain sheet annotation labels

FONT_DOOR_PATH = "/usr/share/fonts/opentype/linux-libertine/LinLibertine_RB.otf"
FONT_DOOR_SIZE = 32
FONT_HEAD_PATH = "/usr/share/fonts/opentype/linux-libertine/LinLibertine_RZ.otf"
FONT_HEAD_SIZE = 30
FONT_NOTE_PATH = "/usr/share/fonts/opentype/linux-libertine/LinLibertine_R.otf"
FONT_NOTE_SIZE = 20

RESAMPLE_FILTER = Image.Resampling.LANCZOS
RESAMPLE_FILTER_NAME = "PIL Image.Resampling.LANCZOS"

INPUT_FILES = {
    "plate": f"{REFS}/button.dock.normal.png",
    "store": f"{REFS}/icon.coin_stack.png",
    "stable": f"{REFS}/icon.horse.gold.png",
    "codex": f"{REFS}/icon.book.png",
    "take_a_raw": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take A Saddle Pack Cut At Raw Scale - 878x835.png",
    "take_b_raw": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut At Raw Scale - 805x786.png",
    "take_c_raw": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take C Card Fan Cut At Raw Scale - 970x667.png",
    "take_a_fit": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take A Saddle Pack Cut - 139x132.png",
    "take_b_fit": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut - 135x132.png",
    "take_c_fit": f"{REFS}/Rouge lite Game - Round 7 Kit Icon Packs Take C Card Fan Cut - 141x97.png",
}


def file_meta(path):
    with open(path, "rb") as f:
        data = f.read()
    im = Image.open(path) if path.lower().endswith((".png", ".jpg", ".jpeg", ".webp")) else None
    meta = {
        "name": os.path.basename(path),
        "path": path,
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
    }
    if im is not None:
        meta["size"] = list(im.size)
        meta["mode"] = im.mode
    return meta


def fit_icon_down_only(im, box_w=ICON_BOX_W, box_h=ICON_BOX_H):
    """Scale down only into (box_w, box_h), preserving aspect ratio; never scale up."""
    w0, h0 = im.size
    scale = min(1.0, box_w / w0, box_h / h0)
    if scale >= 1.0:
        return im.copy(), (w0, h0), 1.0
    nw = max(1, int(round(w0 * scale)))
    nh = max(1, int(round(h0 * scale)))
    return im.resize((nw, nh), RESAMPLE_FILTER), (nw, nh), scale


def build_shortened_plate(plate_rgba, target_w=DOOR_W, target_h=DOOR_H):
    """Scale button.dock.normal.png uniformly to target_h, keep both end caps whole,
    and shorten strictly by cutting out a straight middle segment (zero stretching).
    Choose the straight-middle cut pair that minimizes RGB difference at the join column.
    """
    w0, h0 = plate_rgba.size
    scale = target_h / h0
    scaled_w = int(round(w0 * scale))
    scaled = plate_rgba.resize((scaled_w, target_h), RESAMPLE_FILTER)
    arr = np.array(scaled)

    # Whole bevel end caps at 168 px height span 46 px on each side (65 px at 240 px * 0.70 = 45.5 px).
    # Keep at least 80 px on each side (nearly 2x the 46 px corner cap width) so both caps stay 100% whole.
    min_side = 80
    max_left = target_w - min_side  # 157

    best_score = 1e18
    best_pair = None
    for left_w in range(min_side, max_left + 1):
        right_w = target_w - left_w
        right_start = scaled_w - right_w
        col_l = arr[:, left_w - 1, :3].astype(np.float64)
        col_r = arr[:, right_start, :3].astype(np.float64)
        diff = np.abs(col_l - col_r)
        # Minimize mean absolute RGB difference (tie-break by max channel diff)
        score = float(diff.mean()) + 0.05 * float(diff.max())
        if score < best_score:
            best_score = score
            best_pair = (left_w, right_start, right_w)

    left_w, right_start, right_w = best_pair
    left_part = scaled.crop((0, 0, left_w, target_h))
    right_part = scaled.crop((right_start, 0, scaled_w, target_h))

    out = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    out.paste(left_part, (0, 0))
    out.paste(right_part, (left_w, 0))

    # Measure exact seam RGB jump at join column (left_w - 1 vs left_w)
    out_arr = np.array(out)
    seam_diff = np.abs(out_arr[:, left_w - 1, :3].astype(np.float64) - out_arr[:, left_w, :3].astype(np.float64))
    # Compare against typical adjacent-column RGB step inside the uncut straight middle
    mid_step = np.abs(arr[:, 100:670, :3].astype(np.float64) - arr[:, 101:671, :3].astype(np.float64))

    info = {
        "raw_size": [w0, h0],
        "uniform_scale": round(scale, 6),
        "scaled_size": [scaled_w, target_h],
        "final_size": [target_w, target_h],
        "end_cap_bevel_width_px": int(round(65 * scale)),
        "kept_left_px": left_w,
        "kept_right_px": right_w,
        "cut_removed_x_range_on_scaled": [left_w, right_start],
        "cut_removed_width_px": right_start - left_w,
        "join_x_on_door": left_w,
        "seam_mad_rgb": round(float(seam_diff.mean()), 3),
        "seam_max_rgb": round(float(seam_diff.max()), 1),
        "seam_p95_rgb": round(float(np.percentile(seam_diff, 95)), 2),
        "uncut_middle_adj_mad_rgb": round(float(mid_step.mean()), 3),
        "uncut_middle_adj_max_rgb": round(float(mid_step.max()), 1),
    }
    return out, info


def render_four_door_row(plate_door, door_specs, font_door):
    """Render one 1179 x 228 px four-door canvas on DARK_GROUND."""
    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), DARK_GROUND)
    draw = ImageDraw.Draw(canvas)

    # Measure uniform cap height across all 4 labels so baselines align perfectly across doors
    all_bboxes = [font_door.getbbox(lbl) for lbl, _ in door_specs]
    max_text_h = max(b[3] - b[1] for b in all_bboxes)
    # Inner dark face of scaled 168 px plate spans y = 17..151 (height 135 px)
    INNER_TOP = 17
    INNER_BOT = 151
    INNER_H = INNER_BOT - INNER_TOP  # 134 px
    ICON_TEXT_GAP = 16
    STACK_H = ICON_BOX_H + ICON_TEXT_GAP + max_text_h
    ICON_BOX_REL_Y = INNER_TOP + (INNER_H - STACK_H) // 2
    TEXT_TOP_REL_Y = ICON_BOX_REL_Y + ICON_BOX_H + ICON_TEXT_GAP

    door_records = []
    for i, (label, icon_im) in enumerate(door_specs):
        dx = ROW_X0 + i * (DOOR_W + DOOR_GAP)
        dy = ROW_Y0
        canvas.alpha_composite(plate_door, (dx, dy))

        # Center icon inside the common 58 x 42 box
        box_x = dx + (DOOR_W - ICON_BOX_W) // 2
        box_y = dy + ICON_BOX_REL_Y
        ix = box_x + (ICON_BOX_W - icon_im.width) // 2
        iy = box_y + (ICON_BOX_H - icon_im.height) // 2
        canvas.alpha_composite(icon_im, (ix, iy))

        # Center caps word on the door horizontally; share exact baseline across all 4 doors
        bb = font_door.getbbox(label)
        tw = bb[2] - bb[0]
        th = bb[3] - bb[1]
        tx = dx + (DOOR_W - tw) // 2 - bb[0]
        ty = dy + TEXT_TOP_REL_Y - bb[1]
        # Subtle dark crisp 1-px shadow for legibility, then quiet gold text
        draw.text((tx, ty + 1), label, font=font_door, fill=(8, 6, 4, 200))
        draw.text((tx, ty), label, font=font_door, fill=QUIET_GOLD_RGB + (255,))

        door_records.append({
            "label": label,
            "door_box": [dx, dy, dx + DOOR_W, dy + DOOR_H],
            "icon_common_box": [box_x, box_y, box_x + ICON_BOX_W, box_y + ICON_BOX_H],
            "icon_drawn_box": [ix, iy, ix + icon_im.width, iy + icon_im.height],
            "icon_drawn_size": [icon_im.width, icon_im.height],
            "text_drawn_box": [dx + (DOOR_W - tw) // 2, dy + TEXT_TOP_REL_Y, dx + (DOOR_W - tw) // 2 + tw, dy + TEXT_TOP_REL_Y + th],
        })

    return canvas.convert("RGB"), door_records


def main():
    # Load inputs
    plate_raw = Image.open(INPUT_FILES["plate"]).convert("RGBA")
    store_raw = Image.open(INPUT_FILES["store"]).convert("RGBA")
    stable_raw = Image.open(INPUT_FILES["stable"]).convert("RGBA")
    codex_raw = Image.open(INPUT_FILES["codex"]).convert("RGBA")

    plate_door, plate_info = build_shortened_plate(plate_raw, DOOR_W, DOOR_H)

    # Save 4x seam crop of the shortened door plate around the join column for inspection
    jx = plate_info["join_x_on_door"]
    seam_crop = plate_door.crop((max(0, jx - 24), 0, min(DOOR_W, jx + 24), DOOR_H))
    seam_bg = Image.new("RGBA", seam_crop.size, DARK_GROUND)
    seam_bg.alpha_composite(seam_crop, (0, 0))
    seam_4x = seam_bg.convert("RGB").resize((seam_crop.width * 4, seam_crop.height * 4), Image.Resampling.NEAREST)
    seam_4x.save(f"{INSPECT}/plate_seam_4x.png")

    # Fit shared three mates (down-only into 58 x 42 px)
    store_icon, store_sz, store_sc = fit_icon_down_only(store_raw)
    stable_icon, stable_sz, stable_sc = fit_icon_down_only(stable_raw)
    codex_icon, codex_sz, codex_sc = fit_icon_down_only(codex_raw)

    font_door = ImageFont.truetype(FONT_DOOR_PATH, FONT_DOOR_SIZE)
    font_head = ImageFont.truetype(FONT_HEAD_PATH, FONT_HEAD_SIZE)
    font_note = ImageFont.truetype(FONT_NOTE_PATH, FONT_NOTE_SIZE)

    takes = [
        {
            "key": "take_a",
            "title": "Take A, saddle pack",
            "file_tag": "Take A Saddle Pack",
            "raw_key": "take_a_raw",
            "fit_key": "take_a_fit",
        },
        {
            "key": "take_b",
            "title": "Take B, tied bundle",
            "file_tag": "Take B Tied Bundle",
            "raw_key": "take_b_raw",
            "fit_key": "take_b_fit",
        },
        {
            "key": "take_c",
            "title": "Take C, card fan",
            "file_tag": "Take C Card Fan",
            "raw_key": "take_c_raw",
            "fit_key": "take_c_fit",
        },
    ]

    row_images = {}
    take_records = {}
    output_paths = []

    for tk in takes:
        raw_im = Image.open(INPUT_FILES[tk["raw_key"]]).convert("RGBA")
        packs_icon, packs_sz, packs_sc = fit_icon_down_only(raw_im)
        door_specs = [
            ("STORE", store_icon),
            ("STABLE", stable_icon),
            ("CODEX", codex_icon),
            ("PACKS", packs_icon),
        ]
        row_img, door_recs = render_four_door_row(plate_door, door_specs, font_door)
        out_path = f"{OUT}/Rouge lite Game - Round 7 Kit Icon Packs {tk['file_tag']} Four Doors Upright Phone - {CANVAS_W}x{CANVAS_H}.png"
        row_img.save(out_path, format="PNG", optimize=True)
        row_images[tk["key"]] = row_img
        output_paths.append(out_path)

        # Measure rendered icon luminance stats (alpha > 128) on the scaled icons
        def icon_lum_stats(im_rgba):
            a = np.array(im_rgba)
            m = a[:, :, 3] > 128
            lum = 0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2]
            return {
                "p50": round(float(np.median(lum[m])), 1),
                "p90": round(float(np.percentile(lum[m], 90)), 1),
                "max": round(float(lum[m].max()), 1),
            }

        take_records[tk["key"]] = {
            "title": tk["title"],
            "raw_size": list(raw_im.size),
            "drawn_size": list(packs_sz),
            "scale_from_raw": round(packs_sc, 6),
            "icon_luma": icon_lum_stats(packs_icon),
            "doors": door_recs,
            "file": file_meta(out_path),
        }

    # -------------------------------------------------------------------------
    # Build combined comparison sheet (Requirement 5)
    # -------------------------------------------------------------------------
    SHEET_PAD = 40
    SHEET_W = CANVAS_W + 2 * SHEET_PAD  # 1259 px
    ROW_1X_W = 393
    ROW_1X_H = int(round(CANVAS_H * (ROW_1X_W / CANVAS_W)))  # 76 px

    # Pre-build each take section so we compute exact height cleanly
    sections = []
    for tk in takes:
        row_3x = row_images[tk["key"]]
        row_1x = row_3x.resize((ROW_1X_W, ROW_1X_H), RESAMPLE_FILTER)
        fit_im = Image.open(INPUT_FILES[tk["fit_key"]]).convert("RGBA")
        fit_4x = fit_im.resize((fit_im.width * 4, fit_im.height * 4), Image.Resampling.NEAREST)

        # Detail band below the 1179 px row:
        # Left column (x = 0..560): 393 px row (1 px/pt) + fitted cut at 1x on dark ground
        # Right column (x = 590..1179): fitted cut at 4x (up to 564 px wide, fits inside 589 px!)
        left_col_h = 28 + ROW_1X_H + 28 + 28 + fit_im.height + 16
        right_col_h = 28 + fit_4x.height + 16
        detail_h = max(left_col_h, right_col_h)

        sec_h = 42 + CANVAS_H + 18 + detail_h + 24
        sec = Image.new("RGBA", (SHEET_W, sec_h), DARK_GROUND)
        sd = ImageDraw.Draw(sec)

        # Row title in plain words
        sd.text((SHEET_PAD, 6), tk["title"], font=font_head, fill=LABEL_CREAM_RGB + (255,))
        # Full upright-phone four-door row (1179 px wide)
        sec.paste(row_3x, (SHEET_PAD, 42))
        # Subtle thin rule around 1179 px row
        sd.rectangle([SHEET_PAD - 1, 41, SHEET_PAD + CANVAS_W, 42 + CANVAS_H], outline=(56, 48, 42, 255), width=1)

        y_det = 42 + CANVAS_H + 18
        # Left top: 393 px row (1 px to the pt)
        sd.text((SHEET_PAD, y_det), f"Same row at {ROW_1X_W} px wide (1 px to the pt)", font=font_note, fill=(186, 174, 154, 255))
        sec.paste(row_1x, (SHEET_PAD, y_det + 28))
        sd.rectangle([SHEET_PAD - 1, y_det + 27, SHEET_PAD + ROW_1X_W, y_det + 28 + ROW_1X_H], outline=(56, 48, 42, 255), width=1)

        # Left bottom: piece alone at cutter's fitted size on dark ground
        y_fit = y_det + 28 + ROW_1X_H + 28
        sd.text((SHEET_PAD, y_fit), f"Fitted cut alone ({fit_im.width}x{fit_im.height} px)", font=font_note, fill=(186, 174, 154, 255))
        # Subtle dark framing box so piece bounds are clear
        sd.rectangle([SHEET_PAD, y_fit + 28, SHEET_PAD + fit_im.width + 16, y_fit + 28 + fit_im.height + 16], outline=(56, 48, 42, 255), width=1)
        sec.alpha_composite(fit_im, (SHEET_PAD + 8, y_fit + 36))

        # Right column: piece alone at 4 times
        rx = SHEET_PAD + 590
        sd.text((rx, y_det), f"Fitted cut at 4 times ({fit_4x.width}x{fit_4x.height} px, nearest)", font=font_note, fill=(186, 174, 154, 255))
        sd.rectangle([rx, y_det + 28, rx + fit_4x.width + 16, y_det + 28 + fit_4x.height + 16], outline=(56, 48, 42, 255), width=1)
        sec.alpha_composite(fit_4x, (rx + 8, y_det + 36))

        # Bottom subtle separator line between takes
        sd.line([(SHEET_PAD, sec_h - 8), (SHEET_W - SHEET_PAD, sec_h - 8)], fill=(64, 54, 46, 255), width=1)
        sections.append((tk["key"], sec))

    # Add a compact bottom seam-proof strip (4x view around plate cut column) if seam_mad_rgb > 1.0 or as verification
    seam_strip_h = 0
    seam_strip = None
    if plate_info["seam_mad_rgb"] > 0.5:
        # Show 4x crop of top rail (y=0..24), middle face (y=72..96), and bottom rail (y=144..168) across join column +/-28 px
        BAND_W = 56  # 28 px left + 28 px right of join column
        bands = [
            ("Top rail 4x", plate_door.crop((jx - 28, 0, jx + 28, 24))),
            ("Center face 4x", plate_door.crop((jx - 28, 72, jx + 28, 96))),
            ("Bottom rail 4x", plate_door.crop((jx - 28, 144, jx + 28, 168))),
        ]
        seam_strip_h = 184
        seam_strip = Image.new("RGBA", (SHEET_W, seam_strip_h), DARK_GROUND)
        ssd = ImageDraw.Draw(seam_strip)
        ssd.text(
            (SHEET_PAD, 8),
            f"Plate middle-cut join at 4x (join at x={jx} on {DOOR_W}x{DOOR_H} door; seam MAD {plate_info['seam_mad_rgb']} RGB, rail max {plate_info['seam_max_rgb']} RGB vs uncut middle {plate_info['uncut_middle_adj_mad_rgb']} RGB)",
            font=font_note,
            fill=(186, 174, 154, 255),
        )
        for bi, (blbl, bcrop) in enumerate(bands):
            bx = SHEET_PAD + bi * 300
            by = 40
            ssd.text((bx, by), blbl, font=font_note, fill=(166, 154, 136, 255))
            bbg = Image.new("RGBA", bcrop.size, DARK_GROUND)
            bbg.alpha_composite(bcrop, (0, 0))
            b4 = bbg.convert("RGB").resize((BAND_W * 4, 24 * 4), Image.Resampling.NEAREST)
            crop_y = by + 34
            seam_strip.paste(b4, (bx, crop_y))
            # Small tick mark above/below join line (outside the crop, never painted onto the piece)
            tx_join = bx + 28 * 4
            ssd.line([(tx_join, crop_y - 7), (tx_join, crop_y - 2)], fill=(210, 170, 90, 255), width=2)
            ssd.line([(tx_join, crop_y + 98), (tx_join, crop_y + 103)], fill=(210, 170, 90, 255), width=2)

    SHEET_H = 24 + sum(s.height for _, s in sections) + seam_strip_h + 16
    sheet = Image.new("RGBA", (SHEET_W, SHEET_H), DARK_GROUND)
    y_cur = 24
    for _, sec in sections:
        sheet.paste(sec, (0, y_cur))
        y_cur += sec.height
    if seam_strip is not None:
        sheet.paste(seam_strip, (0, y_cur))

    sheet_path = f"{OUT}/Rouge lite Game - Round 7 Kit Icon Packs Three Takes In The Fourth Door Sheet - {SHEET_W}x{SHEET_H}.png"
    sheet.convert("RGB").save(sheet_path, format="PNG", optimize=True)
    sheet_meta = file_meta(sheet_path)
    jpg_meta = None
    if sheet_meta["bytes"] > 3_400_000:
        jpg_path = sheet_path[:-4] + ".jpg"
        sheet.convert("RGB").save(jpg_path, format="JPEG", quality=92, optimize=True)
        jpg_meta = file_meta(jpg_path)

    # Measure quiet gold text luminance
    text_luma = round(0.299 * QUIET_GOLD_RGB[0] + 0.587 * QUIET_GOLD_RGB[1] + 0.114 * QUIET_GOLD_RGB[2], 1)

    report = {
        "canvas": {"width": CANVAS_W, "height": CANVAS_H, "ground_rgb": list(DARK_GROUND[:3])},
        "row_geometry": {
            "row_max_w": ROW_MAX_W,
            "row_actual_w": ROW_W,
            "row_x0": ROW_X0,
            "row_y0": ROW_Y0,
            "door_w": DOOR_W,
            "door_h": DOOR_H,
            "door_gap": DOOR_GAP,
            "icon_common_box": [ICON_BOX_W, ICON_BOX_H],
        },
        "typography": {
            "door_font": "Linux Libertine O Bold (LinLibertine_RB.otf)",
            "door_font_size_px": FONT_DOOR_SIZE,
            "door_text_rgb": list(QUIET_GOLD_RGB),
            "door_text_luma": text_luma,
            "sheet_heading_font": "Linux Libertine O Semibold (LinLibertine_RZ.otf), 30 px",
            "sheet_note_font": "Linux Libertine O Regular (LinLibertine_R.otf), 20 px",
        },
        "resample_filter": RESAMPLE_FILTER_NAME,
        "plate": plate_info,
        "shared_icons": {
            "store": {"raw_size": list(store_raw.size), "drawn_size": list(store_sz), "scale": round(store_sc, 6)},
            "stable": {"raw_size": list(stable_raw.size), "drawn_size": list(stable_sz), "scale": round(stable_sc, 6)},
            "codex": {"raw_size": list(codex_raw.size), "drawn_size": list(codex_sz), "scale": round(codex_sc, 6)},
        },
        "takes": take_records,
        "sheet": {
            "png": sheet_meta,
            "jpg_q92": jpg_meta,
            "small_row_size": [ROW_1X_W, ROW_1X_H],
        },
        "inputs": {k: file_meta(v) for k, v in INPUT_FILES.items()},
        "tool": file_meta(f"{OUT}/Rouge lite Game - Round 7 Kit Icon Packs Four Doors Tool.py"),
    }
    with open(f"{ROOT}/build_report.json", "w") as f:
        json.dump(report, f, indent=2)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
