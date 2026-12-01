#!/usr/bin/env python3
"""Build Take 2 of the M0b Before-and-After sheet with painter_cd (PCD16 part 2) bins.

Does not modify the first sheet, the four _M0.webp plates, m0b_proof.json, or M0b-RECORD.tsv.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/home/user/workspace")
OUT_DIR = ROOT / "r6/out/m5c/M0b_no_mark_regulars"
PROOF = json.loads((OUT_DIR / "m0b_proof.json").read_text(encoding="utf-8"))

ROWS_SPEC = [
    (
        "AT94-4_plate1_t2",
        ROOT / "r6/clean/AT94-4_plate1_t2.webp",
        OUT_DIR / "AT94-4_plate1_t2_M0.webp",
        "AFTER. Checker: 3 lines passed, 1 not judged (no kept mark on this plate).",
        "#d8e2ec",
    ),
    (
        "AT95-1_plate1_t2",
        ROOT / "r6/clean/AT95-1_plate1_t2.webp",
        OUT_DIR / "AT95-1_plate1_t2_M0.webp",
        "AFTER. Checker: 3 lines passed, 1 not judged (no kept mark on this plate).",
        "#d8e2ec",
    ),
    (
        "AT114-3_plate1_t1",
        ROOT / "r6/clean/AT114-3_plate1_t1.webp",
        OUT_DIR / "AT114-3_plate1_t1_M0.webp",
        "AFTER. Checker: 6 lines passed, 1 fault: the whole old footprint does not read zero, 327 px, all on the three kept Shatter Shard lines.",
        "#ff9b9b",
    ),
    (
        "AT115-1_plate1_t1",
        ROOT / "r6/clean/AT115-1_plate1_t1.webp",
        OUT_DIR / "AT115-1_plate1_t1_M0.webp",
        "AFTER. Checker: 3 lines passed, 1 fault: 215 px look different where the Glamour cue overlapped the removed bolt.",
        "#ff9b9b",
    ),
]

FOOT_LINE = "Bins are painter_cd's (PCD16 part 2). A count is not an approval."


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split(" ")
    lines = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), cand, font=font)
        if bbox[2] - bbox[0] <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    f_title = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
    f_sub = ImageFont.truetype("DejaVuSans.ttf", 15)
    f_lbl = ImageFont.truetype("DejaVuSans-Bold.ttf", 15)
    f_cap = ImageFont.truetype("DejaVuSans.ttf", 14)
    f_foot = ImageFont.truetype("DejaVuSans-Bold.ttf", 15)

    COL_W = 680
    PAD = 20
    GUTTER = 18
    ROW_FTR = 26
    TITLE_H = 68
    SHEET_FOOT_H = 38
    LINE_H = 20

    rec_by_id = {r["id"]: r for r in PROOF["plates"]}
    dummy_draw = ImageDraw.Draw(Image.new("RGB", (10, 10)))

    # Build resized plate arrays identically to run_m0b.py
    scaled_rows = []
    total_h = TITLE_H + PAD
    for pid, bef_path, aft_path, after_lbl, after_col in ROWS_SPEC:
        bef = np.array(Image.open(bef_path).convert("RGB"), dtype=np.uint8)
        aft = np.array(Image.open(aft_path).convert("RGB"), dtype=np.uint8)
        assert bef.shape == aft.shape
        h, w = bef.shape[:2]
        sc = min(COL_W / w, 340 / h)
        nw, nh = max(1, round(w * sc)), max(1, round(h * sc))
        b_im = Image.fromarray(bef).resize((nw, nh), Image.Resampling.LANCZOS)
        a_im = Image.fromarray(aft).resize((nw, nh), Image.Resampling.LANCZOS)

        # Independently re-compute reference array to prove plate-area equality before JPEG encoding
        b_ref = np.array(Image.open(bef_path).convert("RGB").resize((nw, nh), Image.Resampling.LANCZOS), dtype=np.uint8)
        a_ref = np.array(Image.open(aft_path).convert("RGB").resize((nw, nh), Image.Resampling.LANCZOS), dtype=np.uint8)
        assert np.array_equal(np.array(b_im), b_ref), f"{pid} BEFORE plate mismatch"
        assert np.array_equal(np.array(a_im), a_ref), f"{pid} AFTER plate mismatch"

        after_lines = wrap_text(dummy_draw, after_lbl, f_lbl, COL_W)
        row_hdr = max(28, 6 + len(after_lines) * LINE_H + 6)
        scaled_rows.append((pid, rec_by_id[pid], b_im, a_im, nw, nh, after_lines, after_col, row_hdr))
        total_h += row_hdr + nh + ROW_FTR + PAD

    W = PAD * 2 + COL_W * 2 + GUTTER
    H = total_h + SHEET_FOOT_H
    canvas = Image.new("RGB", (W, H), "#16181c")
    d = ImageDraw.Draw(canvas)

    d.text((PAD, 14), "Dusk Knight — Round 6 Four Coded Plates Without The Regular's Ground Mark (Before / After)", font=f_title, fill="#f5e8ce")
    d.text((PAD, 44), "Left: old plate (r6/clean). Right: M0 lossless plate (regular's ground mark omitted; kept marks untouched). Caption: no ground mark in the game.", font=f_sub, fill="#b9c0cc")

    y = TITLE_H + PAD
    plate_rects = []
    for pid, rec, b_im, a_im, nw, nh, after_lines, after_col, row_hdr in scaled_rows:
        bx = PAD + (COL_W - nw) // 2
        ax = PAD + COL_W + GUTTER + (COL_W - nw) // 2
        d.text((PAD, y + 6), f"{pid} — BEFORE (old plate)", font=f_lbl, fill="#f5e8ce")
        for li, line in enumerate(after_lines):
            d.text((PAD + COL_W + GUTTER, y + 6 + li * LINE_H), line, font=f_lbl, fill=after_col)
        canvas.paste(b_im, (bx, y + row_hdr))
        canvas.paste(a_im, (ax, y + row_hdr))
        plate_rects.append((pid, (bx, y + row_hdr, nw, nh), (ax, y + row_hdr, nw, nh), np.array(b_im), np.array(a_im)))
        foot = f"{rec['caption']}  |  dropped: {rec['dropped_mark']}  |  kept: {rec['kept_marks']}"
        d.text((PAD, y + row_hdr + nh + 5), foot, font=f_cap, fill="#c9d0dc")
        y += row_hdr + nh + ROW_FTR + PAD

    # Verify pasted plate areas in pre-JPEG canvas equal the exact source resized arrays (0 diff px)
    canvas_arr = np.array(canvas)
    for pid, (bx, by, nw, nh), (ax, ay, nw2, nh2), b_arr, a_arr in plate_rects:
        assert np.array_equal(canvas_arr[by:by + nh, bx:bx + nw], b_arr), f"Canvas BEFORE mismatch on {pid}"
        assert np.array_equal(canvas_arr[ay:ay + nh2, ax:ax + nw2], a_arr), f"Canvas AFTER mismatch on {pid}"

    # Foot line
    d.line([(PAD, H - SHEET_FOOT_H + 4), (W - PAD, H - SHEET_FOOT_H + 4)], fill="#343a44", width=1)
    d.text((PAD, H - SHEET_FOOT_H + 12), FOOT_LINE, font=f_foot, fill="#f5e8ce")

    sheet_name = f"Rouge lite Game - Round 6 Four Coded Plates Without The Regular's Ground Mark Before And After Sheet Take 2 Nov 30 - {W}x{H}.jpg"
    sheet_path = OUT_DIR / sheet_name
    used_q = None
    for q in (90, 86, 82, 78, 74):
        canvas.save(sheet_path, format="JPEG", quality=q, optimize=True, progressive=True)
        if sheet_path.stat().st_size < 600_000:
            used_q = q
            break
    assert used_q is not None, "Could not fit under 600,000 B"

    print(json.dumps({
        "file": str(sheet_path.relative_to(ROOT)),
        "size": [W, H],
        "bytes": sheet_path.stat().st_size,
        "quality": used_q,
        "sha256": sha256_file(sheet_path),
        "plate_areas_equal_before_jpeg": True,
        "plate_count": len(plate_rects),
    }, indent=2))


if __name__ == "__main__":
    main()
