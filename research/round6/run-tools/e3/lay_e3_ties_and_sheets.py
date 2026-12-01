#!/usr/bin/env python3
"""Lay crossing tied-Bolt rows with mark_paint7_e3.py (P8-E3) and build Planner sheets.

Writes large images ONLY to /dev/shm/pef_e3/; writes only small records/tsv/md to r6/out/pef_e3/.
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "r6/code"))
sys.path.insert(0, str(ROOT / "r6/tools"))

import mark_paint7_bd7 as bd7
import mark_paint7_e3 as e3
from hb_r6_plates import R, W, X, Y, base, lay6, lay6_legacy

SRC_DIR = Path("/dev/shm/pef_e3/src")
REC_DIR = Path("/dev/shm/pef_e3/recipes/r6/out/m5c_hbb/stacked")
SHM_OUT = Path("/dev/shm/pef_e3")
META_OUT = ROOT / "r6/out/pef_e3"

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _unpack(z, key: str, w: int, h: int) -> np.ndarray:
    return np.unpackbits(z[key])[: w * h].reshape(h, w).astype(bool)


def _lay_at122() -> dict:
    row = "AT122-1_plate1_t1"
    ref_path = SRC_DIR / f"{row}_BD7_t1.webp"
    ref = np.asarray(Image.open(ref_path).convert("RGB"))
    j = json.loads((REC_DIR / f"{row}_M1.json").read_text())
    z = np.load(REC_DIR / f"{row}_M1.npz")
    w, h = 1100, 619
    ppl, cx, cy, squash = 60.0, 550.0, 303.0, 0.55
    fh, foy = 1200, 600.0
    wall122 = _unpack(z, "p1_wall", w, h)

    # Exact base floor + neutral arena wall matching BD7_t1 (wall ring does not touch owl or caption).
    dx = X - cx + 0.5
    dy = Y - cy + 0.5
    rho = np.hypot(dx, dy / squash)
    wall_draw = (rho <= 480) & (rho >= 465)
    f_exact = np.asarray(base(2).convert("RGB")).copy()
    f_exact = lay6.paint(f_exact, wall_draw, None, "neutral")[0]

    # Build MW1 (grow-then-squash) marks for both bd7 and e3
    marks_old, marks_new = [], []
    fps = []
    lits = []
    for m in j["panels"][0]["marks"]:
        pref = m["mask_prefix"]
        card = _unpack(z, pref + "_card", w, h)
        lit = _unpack(z, pref + "_bolt_lit", w, h)
        card_floor = bd7.project_floor_to_screen(card, (w, fh), (cx, foy), (cx, cy), squash=1.0 / squash, heading_deg=0.0)
        fp_scr, _ = bd7.grow_footprint_squashed(card_floor, (w, h), (cx, cy), (cx, foy), ppl=ppl, squash=squash, wall_mask=wall122)
        fps.append(fp_scr)
        lits.append(lit)
        for mod, lst in ((bd7, marks_old), (e3, marks_new)):
            lst.append(mod.MarkLayers(
                mark="FX6-1", card_mask=card, footprint=fp_scr,
                bolt_lit=lit, bolt_rest=None,
                harmful=True, palette="default", progress=float(m["progress"]),
                ghost_strength=float(m["ghost_strength"]), lit_strength=1.0,
                time_to_land=float(m["time_to_land"]), start_order=int(m["start_order"]),
                mode="honest", ppl=ppl,
            ))

    union_fp = np.logical_or.reduce(fps)
    wall_ring = (rho <= 486) & (rho >= 460) & ~union_fp
    f_exact[wall_ring] = ref[wall_ring]

    src_owl = Image.open(R / "clean/EN106-2_t2.webp").convert("RGBA")
    bounds = src_owl.getchannel("A").point(lambda v: 255 if v > 127 else 0).getbbox()
    owl = src_owl.crop(bounds)
    owl = owl.resize((111, round(111 * owl.height / owl.width)), Image.Resampling.LANCZOS)
    font = ImageFont.truetype(FONT_BOLD, 18)

    def finish(arr: np.ndarray) -> np.ndarray:
        im = Image.fromarray(arr).convert("RGBA")
        im.alpha_composite(owl, (round(cx) - owl.width // 2, round(cy) - owl.height // 2))
        d = ImageDraw.Draw(im)
        d.text((550, 587), "60 px/L   |   Arena diameter: 16 L (960 px)",
               fill="#fff1d9", stroke_width=2, stroke_fill="#202428", anchor="mm", font=font)
        return np.asarray(im.convert("RGB"))

    out_old, _ = bd7.paint_overlap(f_exact, marks_old, wash=1.0)
    out_new, st_new = e3.paint_overlap(f_exact, marks_new, wash=1.0)
    img_old = finish(out_old)
    img_new = finish(out_new)

    replay_diff = int(np.count_nonzero(np.any(img_old != ref, axis=-1)))
    assert replay_diff == 0, f"AT122-1 replay_diff={replay_diff}"

    # Crossing mask: pixels covered by >= 2 tied tracks' footprints
    fp_count = np.sum(np.stack(fps, axis=0), axis=0)
    crossing = fp_count >= 2
    diff_mask = np.any(img_new != img_old, axis=-1)
    changed_px = int(diff_mask.sum())
    changed_outside_crossing = int((diff_mask & ~crossing).sum())

    # Visible lit check (excluding owl alpha pixels)
    owl_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    owl_layer.alpha_composite(owl, (round(cx) - owl.width // 2, round(cy) - owl.height // 2))
    art_over = np.asarray(owl_layer.getchannel("A")) > 0
    pale_col = e3.rgb(e3.PALETTES["default"][1])
    union_lit = np.zeros((h, w), dtype=bool)
    for m, lit in zip(marks_new, lits):
        _, _, core = e3._rings(m.footprint)
        union_lit |= (lit & core)
    vis_lit = union_lit & ~art_over
    lit_dark_old = int(np.count_nonzero(np.any(img_old != pale_col, axis=-1) & vis_lit))
    lit_dark_new = int(np.count_nonzero(np.any(img_new != pale_col, axis=-1) & vis_lit))

    out_webp = SHM_OUT / f"{row}_E3_t1.webp"
    Image.fromarray(img_new).save(out_webp, format="WEBP", lossless=True, quality=100)

    rec = {
        "row": "AT122-1",
        "plate": "plate 1",
        "id": row,
        "land": "LA2",
        "ppl": ppl,
        "squash": squash,
        "tied_tracks": len(marks_new),
        "time_to_land_s": 0.9,
        "prior_per_mark_file": str(ref_path),
        "prior_per_mark_sha256": _sha256(ref_path),
        "replay_diff_vs_per_mark_px": replay_diff,
        "new_grouped_file": str(out_webp),
        "new_grouped_sha256": _sha256(out_webp),
        "new_grouped_bytes": out_webp.stat().st_size,
        "px_changed_vs_per_mark": changed_px,
        "px_changed_outside_crossing": changed_outside_crossing,
        "visible_lit_darkened_per_mark": lit_dark_old,
        "visible_lit_darkened_grouped": lit_dark_new,
        "tool": "r6/tools/mark_paint7_e3.py",
        "tool_sha256": _sha256(ROOT / "r6/tools/mark_paint7_e3.py"),
        "stats": st_new,
    }
    (META_OUT / f"{row}_E3_t1.json").write_text(json.dumps(rec, indent=2) + "\n")
    return {"rec": rec, "old": img_old, "new": img_new, "diff": diff_mask}


def _lay_at168() -> dict:
    row = "AT168-2_plate1_t1"
    ref_path = SRC_DIR / f"{row}_BD7_t1.webp"
    ref = np.asarray(Image.open(ref_path).convert("RGB"))
    j = json.loads((REC_DIR / f"{row}_M1.json").read_text())
    z = np.load(REC_DIR / f"{row}_M1.npz")
    w, h = 1120, 1040
    a_xy = (560, 520)
    ring, ppl = 480.0, 80.0
    yy, xx = np.indices((h, w))
    d_arr = np.hypot(xx - a_xy[0], yy - a_xy[1])
    f168 = np.asarray(ImageOps.fit(Image.open(W / "r3/refs/LA6_pick.jpg").convert("RGB"), (w, h), Image.Resampling.LANCZOS))
    wall_draw = (d_arr <= ring) & (d_arr >= ring - 7.0)
    arena = lay6.paint(f168, wall_draw, None, "neutral", width=3, light_px=2, material="#6B665F")[0]
    wall168 = _unpack(z, "p1_wall", w, h)

    marks_old, marks_new = [], []
    fps, lits = [], []
    for m in j["panels"][0]["marks"]:
        pref = m["mask_prefix"]
        card = _unpack(z, pref + "_card", w, h)
        lit = _unpack(z, pref + "_bolt_lit", w, h)
        fp = bd7.grow_footprint(card, outset_L=bd7.mark_paint_outset_L, ppl=ppl, wall_mask=wall168)
        fps.append(fp)
        lits.append(lit)
        for mod, lst in ((bd7, marks_old), (e3, marks_new)):
            lst.append(mod.MarkLayers(
                mark="FX6-1", card_mask=card, footprint=fp,
                bolt_lit=lit, bolt_rest=None,
                harmful=True, palette="default", progress=float(m["progress"]),
                ghost_strength=float(m["ghost_strength"]), lit_strength=1.0,
                time_to_land=float(m["time_to_land"]), start_order=int(m["start_order"]),
                mode="honest", ppl=ppl,
            ))

    spr = Image.open(R / "clean/EN124-2_t2.webp").convert("RGBA")
    box = spr.getchannel("A").point(lambda n: 255 if n > 127 else 0).getbbox()
    spr = spr.crop(box)
    h_sp = round(ppl * 1.85)
    spr = spr.resize((round(spr.width * h_sp / spr.height), h_sp), Image.Resampling.LANCZOS)
    offset = (a_xy[0] - spr.width + 2, a_xy[1] - round(0.37 * h_sp))

    def finish(arr: np.ndarray) -> np.ndarray:
        im = Image.fromarray(arr).convert("RGBA")
        im.alpha_composite(spr, offset)
        return np.asarray(im.convert("RGB"))

    out_old, _ = bd7.paint_overlap(arena, marks_old, wash=1.0)
    out_new, st_new = e3.paint_overlap(arena, marks_new, wash=1.0)
    img_old = finish(out_old)
    img_new = finish(out_new)

    replay_diff = int(np.count_nonzero(np.any(img_old != ref, axis=-1)))
    assert replay_diff == 0, f"AT168-2 replay_diff={replay_diff}"

    fp_count = np.sum(np.stack(fps, axis=0), axis=0)
    crossing = fp_count >= 2
    diff_mask = np.any(img_new != img_old, axis=-1)
    changed_px = int(diff_mask.sum())
    changed_outside_crossing = int((diff_mask & ~crossing).sum())

    actor_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    actor_layer.alpha_composite(spr, offset)
    art_over = np.asarray(actor_layer.getchannel("A")) > 0
    pale_col = e3.rgb(e3.PALETTES["default"][1])
    union_lit = np.zeros((h, w), dtype=bool)
    for m, lit in zip(marks_new, lits):
        _, _, core = e3._rings(m.footprint)
        union_lit |= (lit & core)
    vis_lit = union_lit & ~art_over
    lit_dark_old = int(np.count_nonzero(np.any(img_old != pale_col, axis=-1) & vis_lit))
    lit_dark_new = int(np.count_nonzero(np.any(img_new != pale_col, axis=-1) & vis_lit))

    out_webp = SHM_OUT / f"{row}_E3_t1.webp"
    Image.fromarray(img_new).save(out_webp, format="WEBP", lossless=True, quality=100)

    rec = {
        "row": "AT168-2",
        "plate": "plate 1",
        "id": row,
        "land": "LA6",
        "ppl": ppl,
        "squash": 1.0,
        "tied_tracks": len(marks_new),
        "time_to_land_s": 1.2,
        "prior_per_mark_file": str(ref_path),
        "prior_per_mark_sha256": _sha256(ref_path),
        "replay_diff_vs_per_mark_px": replay_diff,
        "new_grouped_file": str(out_webp),
        "new_grouped_sha256": _sha256(out_webp),
        "new_grouped_bytes": out_webp.stat().st_size,
        "px_changed_vs_per_mark": changed_px,
        "px_changed_outside_crossing": changed_outside_crossing,
        "visible_lit_darkened_per_mark": lit_dark_old,
        "visible_lit_darkened_grouped": lit_dark_new,
        "tool": "r6/tools/mark_paint7_e3.py",
        "tool_sha256": _sha256(ROOT / "r6/tools/mark_paint7_e3.py"),
        "stats": st_new,
    }
    (META_OUT / f"{row}_E3_t1.json").write_text(json.dumps(rec, indent=2) + "\n")
    return {"rec": rec, "old": img_old, "new": img_new, "diff": diff_mask}


def _build_sheet(title_prefix: str, item: dict, crop_box: tuple[int, int, int, int]) -> Path:
    """Build side-by-side sheet: top row 1:1 game size, bottom row 200% zoom of crossing zone."""
    old_im = Image.fromarray(item["old"])
    new_im = Image.fromarray(item["new"])
    pw, ph = old_im.size
    x0, y0, x1, y1 = crop_box
    cw, ch = x1 - x0, y1 - y0
    z_old = old_im.crop(crop_box).resize((cw * 2, ch * 2), Image.Resampling.NEAREST)
    z_new = new_im.crop(crop_box).resize((cw * 2, ch * 2), Image.Resampling.NEAREST)
    zw, zh = z_old.size

    pad = 24
    gap = 24
    hdr_h = 68
    sub_h = 34
    col_w = max(pw, zw)
    total_w = pad * 2 + col_w * 2 + gap
    total_h = pad + hdr_h + sub_h + ph + pad + sub_h + zh + pad

    canvas = Image.new("RGB", (total_w, total_h), (24, 26, 30))
    draw = ImageDraw.Draw(canvas)
    f_title = ImageFont.truetype(FONT_BOLD, 24)
    f_sub = ImageFont.truetype(FONT_BOLD, 17)
    f_note = ImageFont.truetype(FONT_REG, 15)

    r = item["rec"]
    draw.text((pad, pad), f"{r['row']} {r['plate']} — Bolt Tie: Per-Mark (364a16e5) vs Grouped (P8-E3)",
              fill="#F4F1EA", font=f_title)
    draw.text((pad, pad + 34),
              f"Tied tracks: {r['tied_tracks']} (ttl {r['time_to_land_s']} s)  |  Scale: {r['ppl']:.0f} px/L  |  "
              f"Changed px: {r['px_changed_vs_per_mark']:,} ({r['px_changed_outside_crossing']} outside fp overlap)  |  "
              f"Visible lit darkened: {r['visible_lit_darkened_per_mark']:,} -> {r['visible_lit_darkened_grouped']}",
              fill="#C8C4BC", font=f_note)

    # Row 1: Game size (1:1)
    y_r1_lbl = pad + hdr_h
    y_r1_img = y_r1_lbl + sub_h
    lx = pad + (col_w - pw) // 2
    rx = pad + col_w + gap + (col_w - pw) // 2
    draw.text((lx, y_r1_lbl + 6), f"Per-mark take (BD7_t1) — 1:1 game size ({pw}x{ph})", fill="#E8E4DC", font=f_sub)
    draw.text((rx, y_r1_lbl + 6), f"Grouped take (P8-E3) — 1:1 game size ({pw}x{ph})", fill="#A6E9FF", font=f_sub)
    canvas.paste(old_im, (lx, y_r1_img))
    canvas.paste(new_im, (rx, y_r1_img))

    # Draw subtle crop indicator rectangle on 1:1 row so Planner sees exact 200% window
    for ox in (lx, rx):
        draw.rectangle([ox + x0, y_r1_img + y0, ox + x1, y_r1_img + y1], outline="#FFF0A8", width=2)

    # Row 2: 200% zoom (nearest-neighbor to show exact pixels)
    y_r2_lbl = y_r1_img + ph + pad
    y_r2_img = y_r2_lbl + sub_h
    zlx = pad + (col_w - zw) // 2
    zrx = pad + col_w + gap + (col_w - zw) // 2
    draw.text((zlx, y_r2_lbl + 6), f"Per-mark take — 200% pixel zoom ({cw}x{ch} -> {zw}x{zh})", fill="#E8E4DC", font=f_sub)
    draw.text((zrx, y_r2_lbl + 6), f"Grouped take — 200% pixel zoom ({cw}x{ch} -> {zw}x{zh})", fill="#A6E9FF", font=f_sub)
    canvas.paste(z_old, (zlx, y_r2_img))
    canvas.paste(z_new, (zrx, y_r2_img))

    out_path = SHM_OUT / f"{title_prefix} - {total_w}x{total_h}.png"
    canvas.save(out_path, format="PNG")
    return out_path


def main() -> int:
    META_OUT.mkdir(parents=True, exist_ok=True)
    SHM_OUT.mkdir(parents=True, exist_ok=True)

    a122 = _lay_at122()
    a168 = _lay_at168()

    # Center 200% zoom crop on the crossing region (where diff pixels sit)
    def auto_crop(diff_mask: np.ndarray, target_w: int, target_h: int) -> tuple[int, int, int, int]:
        h, w = diff_mask.shape
        ys, xs = np.nonzero(diff_mask)
        cx = int(round(float(xs.mean())))
        cy = int(round(float(ys.mean())))
        x0 = max(0, min(w - target_w, cx - target_w // 2))
        y0 = max(0, min(h - target_h, cy - target_h // 2))
        return (x0, y0, x0 + target_w, y0 + target_h)

    crop122 = auto_crop(a122["diff"], 520, 280)
    crop168 = auto_crop(a168["diff"], 520, 400)

    s122 = _build_sheet("Rouge lite Game - Round 6 AT122-1 Plate 1 Bolt Tie Per Mark and Grouped", a122, crop122)
    s168 = _build_sheet("Rouge lite Game - Round 6 AT168-2 Plate 1 Bolt Tie Per Mark and Grouped", a168, crop168)

    tsv_lines = [
        "row\tplate\ttied_tracks\tpx_changed\tpx_changed_outside_crossing\tlit_darkened_per_mark\tlit_darkened_grouped\treplay_diff_px\tnew_take\tnew_take_sha256\tsheet\tsheet_sha256"
    ]
    for item, sheet in ((a122, s122), (a168, s168)):
        r = item["rec"]
        tsv_lines.append(
            f"{r['row']}\t{r['plate']}\t{r['tied_tracks']}\t{r['px_changed_vs_per_mark']}\t"
            f"{r['px_changed_outside_crossing']}\t{r['visible_lit_darkened_per_mark']}\t"
            f"{r['visible_lit_darkened_grouped']}\t{r['replay_diff_vs_per_mark_px']}\t"
            f"{r['new_grouped_file']}\t{r['new_grouped_sha256']}\t{sheet}\t{_sha256(sheet)}"
        )
    (META_OUT / "E3-TIED-ROWS.tsv").write_text("\n".join(tsv_lines) + "\n")

    for line in tsv_lines:
        print(line)
    print(f"Sheet 1: {s122} ({s122.stat().st_size:,} B, sha256 {_sha256(s122)})")
    print(f"Sheet 2: {s168} ({s168.stat().st_size:,} B, sha256 {_sha256(s168)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
