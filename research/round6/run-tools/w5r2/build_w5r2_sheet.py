#!/usr/bin/env python3
"""PEF-W5: Prove mark_paint7_w5r2.py preview state (WD2 / WD2a) and render R6 + S4 Planner sheet.

Writes large PNG ONLY to /dev/shm/pef_w5r2/; writes only small proof/tsv/md to r6/out/pef_w5/.
"""
from __future__ import annotations

import hashlib
import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "r6/tools"))

import mark_paint7_e3 as e3
import mark_paint7_w5r2 as w5

SHM_OUT = Path("/dev/shm/pef_w5r2")
META_OUT = ROOT / "r6/out/pef_w5"

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

PPL = 96.4


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _load_la8_floor(w: int, h: int) -> np.ndarray:
    """Load clean LA8 Highdawn Terrace marble floor (crop top 90 px caption bar)."""
    im = Image.open(ROOT / "rr5-deploy/r4/l/LA8.jpg").convert("RGB")
    iw, ih = im.size
    # Crop off top dark header bar (90 px) and outer border props to get clean marble terrace floor
    crop = im.crop((140, 140, iw - 140, ih - 80))
    fitted = ImageOps.fit(crop, (w, h), Image.Resampling.LANCZOS)
    return np.asarray(fitted, dtype=np.uint8)


def _load_la1_floor(w: int, h: int) -> np.ndarray:
    """Load LA1 Borderland Keep floor (r3/refs/LA1_pick.jpg)."""
    im = Image.open(ROOT / "r3/refs/LA1_pick.jpg").convert("RGB")
    fitted = ImageOps.fit(im, (w, h), Image.Resampling.LANCZOS)
    return np.asarray(fitted, dtype=np.uint8)


def _draw_neutral_arena_ring(img: np.ndarray, cx: float, cy: float, radius_px: float, ppl: float) -> np.ndarray:
    """Draw a clean neutral arena rim wall band just outside radius_px."""
    h, w = img.shape[:2]
    yy, xx = np.indices((h, w))
    r = np.hypot(xx - cx, yy - cy)
    band_w = max(5.0, 0.08 * ppl)
    wall_draw = (r >= radius_px) & (r <= radius_px + band_w)
    out = img.copy()
    out[wall_draw] = np.clip(out[wall_draw].astype(np.float32) * 0.45 + np.array([62, 60, 56], dtype=np.float32) * 0.55, 0, 255).astype(np.uint8)
    edge = (np.abs(r - radius_px) <= 1.5) | (np.abs(r - (radius_px + band_w)) <= 1.2)
    out[edge] = np.array([218, 214, 206], dtype=np.uint8)
    return out


def _draw_rider_marker(img: np.ndarray, rx: float, ry: float, ppl: float) -> np.ndarray:
    """Draw a plain geometric rider marker (no body art): body 0.36 L, hurt 0.32 L, pivot dot."""
    im = Image.fromarray(img)
    d = ImageDraw.Draw(im)
    r_body = 0.36 * ppl
    r_hurt = 0.32 * ppl
    r_piv = max(4.0, 0.06 * ppl)
    # Dark outer halo for crisp legibility on any floor or wash
    for rad, col, wid in (
        (r_body + 2, "#1A1C20", 4),
        (r_body, "#FFF6D6", 2),
        (r_hurt, "#8AE0FF", 2),
    ):
        d.ellipse([rx - rad, ry - rad, rx + rad, ry + rad], outline=col, width=wid)
    d.ellipse([rx - r_piv - 2, ry - r_piv - 2, rx + r_piv + 2, ry + r_piv + 2], fill="#1A1C20")
    d.ellipse([rx - r_piv, ry - r_piv, rx + r_piv, ry + r_piv], fill="#FFF6D6")
    return np.asarray(im, dtype=np.uint8)


def _sector_mask(h: int, w: int, cx: float, cy: float, r_in: float, r_out: float, a0_deg: float, a1_deg: float) -> np.ndarray:
    yy, xx = np.indices((h, w))
    dx = xx - cx
    dy = yy - cy
    r = np.hypot(dx, dy)
    ang = np.degrees(np.arctan2(dy, dx))  # [-180, 180]
    # Normalize angle difference relative to sector midpoint
    mid = 0.5 * (a0_deg + a1_deg)
    half = 0.5 * (a1_deg - a0_deg)
    diff = ((ang - mid + 180.0) % 360.0) - 180.0
    return (r >= r_in) & (r <= r_out) & (np.abs(diff) <= half)


def _lane_mask(h: int, w: int, cx: float, cy: float, ang_deg: float, width_px: float, wall_mask: np.ndarray) -> np.ndarray:
    yy, xx = np.indices((h, w))
    dx = xx - cx
    dy = yy - cy
    a = math.radians(ang_deg)
    across = -dx * math.sin(a) + dy * math.cos(a)
    return (np.abs(across) <= 0.5 * width_px) & ~wall_mask


def build_r6(ppl: float = PPL, full_canvas_L: float = 16.8) -> dict:
    """Build R6 First Light at start of tell: first pair live, later pair previewed, 1.5 L refuge."""
    size = int(round(full_canvas_L * ppl))
    if size % 2 == 1:
        size += 1
    cx = cy = size / 2.0
    arena_r_L = 8.0
    refuge_r_L = 1.5
    arena_r_px = arena_r_L * ppl
    refuge_r_px = refuge_r_L * ppl

    yy, xx = np.indices((size, size))
    r_arr = np.hypot(xx - cx, yy - cy)
    wall_mask = r_arr > arena_r_px

    floor = _load_la8_floor(size, size)
    floor = _draw_neutral_arena_ring(floor, cx, cy, arena_r_px, ppl)

    # First pair (live): centered on vertical gate line (-90 deg top, +90 deg bottom), each 90 deg
    # Later pair (preview): orthogonal horizontal pair (0 deg right, 180 deg left), each 90 deg
    live_specs = [(-135.0, -45.0, -90.0), (45.0, 135.0, 90.0)]
    prev_specs = [(-45.0, 45.0, 0.0), (135.0, 225.0, 180.0)]

    marks = []
    live_fps = []
    prev_fps = []

    for idx, (a0, a1, mid) in enumerate(live_specs):
        card = _sector_mask(size, size, cx, cy, refuge_r_px, arena_r_px, a0, a1)
        fp = w5.grow_footprint(card, outset_L=w5.mark_paint_outset_L, ppl=ppl, wall_mask=wall_mask)
        live_fps.append(fp)
        # One set of moving ticks along sector center line (solid danger chevrons)
        rad = math.radians(mid)
        tick_specs = [(cx + rr * ppl * math.cos(rad), cy + rr * ppl * math.sin(rad), mid) for rr in (3.0, 4.6, 6.2)]
        ticks = w5.make_chevron_ticks((size, size), tick_specs, ppl=ppl, arm_L=0.26, hollow=False)
        marks.append(w5.MarkLayers(
            mark="FX6-3", card_mask=card, footprint=fp, markings=ticks,
            harmful=True, palette="default", progress=0.0,
            time_to_land=1.90, start_order=idx, mode="honest", ppl=ppl,
            mark_state="live",
        ))

    for idx, (a0, a1, mid) in enumerate(prev_specs):
        card = _sector_mask(size, size, cx, cy, refuge_r_px, arena_r_px, a0, a1)
        fp = w5.grow_footprint(card, outset_L=w5.mark_paint_outset_L, ppl=ppl, wall_mask=wall_mask)
        prev_fps.append(fp)
        # Two sets of hollow ticks (side by side along +/- 18 deg inside each preview sector)
        tick_specs = []
        for off_deg in (-16.0, 16.0):
            ang = mid + off_deg
            rad = math.radians(ang)
            for rr in (2.8, 4.5, 6.2):
                tick_specs.append((cx + rr * ppl * math.cos(rad), cy + rr * ppl * math.sin(rad), ang))
        hticks = w5.make_chevron_ticks((size, size), tick_specs, ppl=ppl, arm_L=0.25, hollow=True)
        marks.append(w5.MarkLayers(
            mark="FX6-3", card_mask=card, footprint=fp, preview_ticks=hticks,
            harmful=True, palette="default", progress=0.0,
            time_to_land=4.25, start_order=10 + idx, mode="honest", ppl=ppl,
            mark_state="preview",
        ))

    painted, stats = w5.paint_overlap(floor, marks, wall_mask=wall_mask)

    # Plain rider marker standing in right previewed gap (at r = 3.2 L, angle = 0 deg)
    rx = cx + 3.2 * ppl
    ry = cy
    painted_with_rider = _draw_rider_marker(painted, rx, ry, ppl)

    # Verify refuge center is completely unpainted (inside r = 1.5 - 0.47 = 1.03 L)
    refuge_unpainted_zone = r_arr <= (refuge_r_L - w5.mark_paint_outset_L - 0.03) * ppl
    refuge_changed = int(np.count_nonzero(np.any(painted != floor, axis=-1) & refuge_unpainted_zone))

    return {
        "full": painted_with_rider,
        "painted_no_rider": painted,
        "floor": floor,
        "size": size,
        "cx": cx,
        "cy": cy,
        "live_fps": live_fps,
        "prev_fps": prev_fps,
        "refuge_changed_px": refuge_changed,
        "stats": stats,
    }


def build_s4(ppl: float = PPL, canvas_px: int = 1179) -> dict:
    """Build S4 Cross Swoop at start of tell: first Stampede lane live, second lane (90 deg) previewed."""
    size = canvas_px
    cx = cy = size / 2.0
    arena_r_L = 6.0
    arena_r_px = arena_r_L * ppl

    yy, xx = np.indices((size, size))
    r_arr = np.hypot(xx - cx, yy - cy)
    wall_mask = r_arr > arena_r_px

    floor = _load_la1_floor(size, size)
    floor = _draw_neutral_arena_ring(floor, cx, cy, arena_r_px, ppl)

    # Rider near center (slightly offset so crossing is clear), two 1.8 L lanes crossing at 90 deg
    rx, ry = cx, cy
    ang1 = -20.0
    ang2 = ang1 + 90.0  # 70.0 deg

    card1 = _lane_mask(size, size, rx, ry, ang1, 1.8 * ppl, wall_mask)
    fp1 = w5.grow_footprint(card1, outset_L=w5.mark_paint_outset_L, ppl=ppl, wall_mask=wall_mask)
    rad1 = math.radians(ang1)
    t1_specs = [(rx + d * ppl * math.cos(rad1), ry + d * ppl * math.sin(rad1), ang1) for d in (-3.6, -1.8, 1.8, 3.6)]
    t1 = w5.make_chevron_ticks((size, size), t1_specs, ppl=ppl, arm_L=0.26, hollow=False)

    card2 = _lane_mask(size, size, rx, ry, ang2, 1.8 * ppl, wall_mask)
    fp2 = w5.grow_footprint(card2, outset_L=w5.mark_paint_outset_L, ppl=ppl, wall_mask=wall_mask)
    rad2 = math.radians(ang2)
    t2_specs = [(rx + d * ppl * math.cos(rad2), ry + d * ppl * math.sin(rad2), ang2) for d in (-3.6, -1.8, 1.8, 3.6)]
    t2 = w5.make_chevron_ticks((size, size), t2_specs, ppl=ppl, arm_L=0.25, hollow=True)

    marks = [
        w5.MarkLayers(
            mark="FX6-2", card_mask=card1, footprint=fp1, markings=t1,
            harmful=True, palette="default", progress=0.0,
            time_to_land=1.2, start_order=0, mode="honest", ppl=ppl,
            mark_state="live",
        ),
        w5.MarkLayers(
            mark="FX6-2", card_mask=card2, footprint=fp2, preview_ticks=t2,
            harmful=True, palette="default", progress=0.0,
            time_to_land=3.6, start_order=1, mode="honest", ppl=ppl,
            mark_state="preview",
        ),
    ]
    painted, stats = w5.paint_overlap(floor, marks, wall_mask=wall_mask)
    painted_with_rider = _draw_rider_marker(painted, rx, ry, ppl)
    return {
        "full": painted_with_rider,
        "painted_no_rider": painted,
        "floor": floor,
        "fp1": fp1,
        "fp2": fp2,
        "stats": stats,
    }


def run_proofs(r6: dict, s4: dict) -> list[dict]:
    """Run deterministic proof suite for mark_paint7_w5r2.py (WD2 / WD2a + E3 regression)."""
    rows = []

    def rec(cid: str, ok: bool, detail: str) -> None:
        rows.append({"id": cid, "status": "PASS" if ok else "FAIL", "detail": detail})
        print(f"  [{'PASS' if ok else 'FAIL'}] {cid}: {detail}")

    # 1. Named WD2 / WD2a settings
    ok_set = (
        w5.mark_state == "live"
        and w5.VALID_MARK_STATES == ("live", "preview")
        and abs(w5.mark_preview_dash_L - 0.30) < 1e-9
        and abs(w5.mark_preview_gap_L - 0.20) < 1e-9
        and abs(w5.mark_preview_close_s - 0.15) < 1e-9
    )
    rec("W5-SETTINGS", ok_set,
        f"mark_state={w5.mark_state}, dash_L={w5.mark_preview_dash_L}, gap_L={w5.mark_preview_gap_L}, close_s={w5.mark_preview_close_s}")

    # 2. Regression: mark_state='live' is 0 px different from mark_paint7_e3.py
    fl = np.full((240, 240, 3), 120, dtype=np.uint8)
    m_sq = np.zeros((240, 240), dtype=bool)
    m_sq[60:180, 60:180] = True
    l_e3 = e3.MarkLayers(mark="FX6-2", card_mask=m_sq, footprint=m_sq, harmful=True, palette="default", progress=0.25, ppl=PPL)
    l_w5 = w5.MarkLayers(mark="FX6-2", card_mask=m_sq, footprint=m_sq, harmful=True, palette="default", progress=0.25, ppl=PPL, mark_state="live")
    o_e3, _ = e3.paint_overlap(fl, [l_e3])
    o_w5, _ = w5.paint_overlap(fl, [l_w5])
    diff_live = int(np.count_nonzero(np.any(o_e3 != o_w5, axis=-1)))
    rec("W5-LIVE-REGRESSION", diff_live == 0, f"live mark diff vs mark_paint7_e3.py = {diff_live} px")

    # 3. Preview has zero wash inside interior (away from dashed edge and hollow ticks)
    p_only = w5.MarkLayers(mark="FX6-2", card_mask=m_sq, footprint=m_sq, harmful=True, palette="default", progress=0.0, ppl=PPL, mark_state="preview")
    o_prev, d_out, d_pale, ovf = w5.paint_single(fl, p_only)
    _, _, core = w5._rings(m_sq)
    core_changed = int(np.count_nonzero(np.any(o_prev != fl, axis=-1) & core))
    rec("W5-NO-WASH-IN-PREVIEW", core_changed == 0 and ovf == 0 and int(d_out.sum()) > 0 and int(d_pale.sum()) > 0,
        f"core_changed={core_changed} px, overflow={ovf} px, dash_outer={int(d_out.sum())} px, dash_pale={int(d_pale.sum())} px")

    # 4. Corner coverage: every corner of square footprint has a dash on it
    corners_xy = [(60, 60), (179, 60), (179, 179), (60, 179)]
    covered = sum(1 for (x, y) in corners_xy if bool(d_out[y, x]))
    rec("W5-DASH-ON-EVERY-CORNER", covered == 4, f"square corners covered = {covered}/4")

    # 5. Full strength over live mark wash: preview dash pixels on live wash match exact danger dark/pale RGB
    d_col, p_col, _, _ = map(w5.rgb, w5.PALETTES["default"])
    do_s4, dp_s4, _ = w5._preview_dash_masks(s4["fp2"], ppl=PPL)
    _, _, live_core_s4 = w5._rings(s4["fp1"])
    on_wash_d = do_s4 & live_core_s4
    on_wash_p = dp_s4 & live_core_s4
    bad_d = int(np.count_nonzero(np.any(s4["painted_no_rider"] != d_col, axis=-1) & on_wash_d))
    bad_p = int(np.count_nonzero(np.any(s4["painted_no_rider"] != p_col, axis=-1) & on_wash_p))
    rec("W5-FULL-STRENGTH-OVER-WASH", int(on_wash_d.sum()) > 0 and bad_d == 0 and bad_p == 0,
        f"preview dash px on S4 live wash: dark={int(on_wash_d.sum())} (bad={bad_d}), pale={int(on_wash_p.sum())} (bad={bad_p})")

    # 6. R6 refuge clear
    rec("W5-R6-REFUGE-CLEAR", r6["refuge_changed_px"] == 0,
        f"R6 central refuge unpainted inner disk (r <= 1.00 L) changed px = {r6['refuge_changed_px']}")

    # 7. Must-fail: neutral palette refused for preview
    refused_neutral = False
    try:
        w5.paint_single(fl, w5.MarkLayers(mark="FX6-2", card_mask=m_sq, footprint=m_sq, harmful=True, palette="neutral", ppl=PPL, mark_state="preview"))
    except ValueError:
        refused_neutral = True
    rec("W5-MUSTFAIL-NEUTRAL-PREVIEW", refused_neutral, f"neutral palette preview raised ValueError={refused_neutral}")

    # 8. Must-fail: unknown mark_state refused
    refused_state = False
    try:
        w5.paint_single(fl, w5.MarkLayers(mark="FX6-2", card_mask=m_sq, footprint=m_sq, harmful=True, palette="default", ppl=PPL, mark_state="solid_ghost"))
    except ValueError:
        refused_state = True
    rec("W5-MUSTFAIL-BAD-STATE", refused_state, f"invalid mark_state raised ValueError={refused_state}")

    return rows


def build_planner_sheet(r6: dict, s4: dict) -> Path:
    """Assemble Planner sheet: R6 First Light (96.4 px/L 1:1 + phone size) and S4 Cross Swoop."""
    # R6 1:1 crop: upright phone width 1179 x 1179 px (12.23 L x 12.23 L) centered on arena center
    r6_im = Image.fromarray(r6["full"])
    rc = r6["size"] // 2
    half_vp = 1179 // 2
    r6_1to1 = r6_im.crop((rc - half_vp, rc - half_vp, rc - half_vp + 1179, rc - half_vp + 1179))
    # R6 at phone physical display size: 393 x 393 logical px (1/3 scale of 1179 px, 32.13 px/L)
    r6_phone = r6_1to1.resize((393, 393), Image.Resampling.LANCZOS)
    # R6 full 16 L arena overview at 540 x 540 px (~32.1 px/L)
    r6_overview = r6_im.resize((540, 540), Image.Resampling.LANCZOS)

    # S4 1:1 full 6 L arena (1179 x 1179 px at 96.4 px/L) + phone display size (393 x 393 px)
    s4_1to1 = Image.fromarray(s4["full"])
    s4_phone = s4_1to1.resize((393, 393), Image.Resampling.LANCZOS)

    pad = 28
    gap = 28
    hdr_h = 88
    sub_h = 34
    right_col_w = 560
    left_col_w = 1179

    total_w = pad * 2 + left_col_w + gap + right_col_w
    total_h = pad + hdr_h + sub_h + 1179 + pad + sub_h + 1179 + pad

    canvas = Image.new("RGB", (total_w, total_h), (24, 26, 30))
    draw = ImageDraw.Draw(canvas)
    f_title = ImageFont.truetype(FONT_BOLD, 26)
    f_sub = ImageFont.truetype(FONT_BOLD, 17)
    f_note = ImageFont.truetype(FONT_REG, 15)

    draw.text((pad, pad),
              "Round 7 Mark Preview State (WD2 / WD2a): R6 First Light and S4 Cross Swoop",
              fill="#F4F1EA", font=f_title)
    draw.text((pad, pad + 36),
              "mark_state = live | preview   |   mark_preview_dash_L = 0.30 L (28.9 px @ 96.4)   |   "
              "mark_preview_gap_L = 0.20 L (19.3 px)   |   mark_preview_close_s = 0.15 s",
              fill="#A6E9FF", font=f_note)
    draw.text((pad, pad + 58),
              "Live footprint = card grown by 0.47 L. Preview = dashed danger outline (6 px dark + 3 px pale), dash on every corner, "
              "no wash/front/solid line, hollow ticks, full strength over live wash.",
              fill="#C8C4BC", font=f_note)

    # Row 1: R6 First Light
    y1_lbl = pad + hdr_h
    y1_img = y1_lbl + sub_h
    draw.text((pad, y1_lbl + 6),
              "R6 First Light — 96.4 px/L 1:1 (1179x1179 phone viewport, 12.23 L; 8 L arena STATED, LA8 floor)",
              fill="#F4F1EA", font=f_sub)
    canvas.paste(r6_1to1, (pad, y1_img))

    rx_col = pad + left_col_w + gap
    draw.text((rx_col, y1_lbl + 6),
              "R6 First Light — Phone size (393x393, 32.1 px/L)",
              fill="#A6E9FF", font=f_sub)
    canvas.paste(r6_phone, (rx_col + (right_col_w - 393) // 2, y1_img))

    y1_ov_lbl = y1_img + 393 + 32
    draw.text((rx_col, y1_ov_lbl),
              "R6 Full 8 L Arena (16 L diameter, 540x540)",
              fill="#E8E4DC", font=f_sub)
    canvas.paste(r6_overview, (rx_col + (right_col_w - 540) // 2, y1_ov_lbl + sub_h))

    # Row 2: S4 Cross Swoop
    y2_lbl = y1_img + 1179 + pad
    y2_img = y2_lbl + sub_h
    draw.text((pad, y2_lbl + 6),
              "S4 Cross Swoop — 96.4 px/L 1:1 (1179x1179, full 6 L boss arena STATED; LA1 floor PROPOSAL)",
              fill="#F4F1EA", font=f_sub)
    canvas.paste(s4_1to1, (pad, y2_img))

    draw.text((rx_col, y2_lbl + 6),
              "S4 Cross Swoop — Phone size (393x393, 32.1 px/L)",
              fill="#A6E9FF", font=f_sub)
    canvas.paste(s4_phone, (rx_col + (right_col_w - 393) // 2, y2_img))

    # Compact legend box in bottom-right empty space under S4 phone view
    ly = y2_img + 393 + 36
    draw.rectangle([rx_col, ly, rx_col + right_col_w, ly + 340], fill=(32, 35, 41), outline=(72, 78, 88), width=2)
    legend_lines = [
        ("Sheet Notes (WD2 / WD2a Start Values)", "#F4F1EA", f_sub),
        ("R6 First Light (The Dawn Archon, Highdawn Terrace):", "#A6E9FF", f_note),
        ("  - Arena radius: 8 L (STATED, ENEMIES-lords.md:27)", "#D8D4CC", f_note),
        ("  - Floor: LA8 Highdawn Terrace (rr5-deploy/r4/l/LA8.jpg)", "#D8D4CC", f_note),
        ("  - Refuge: 1.5 L card -> 1.025 L (98.81 px) clear", "#F2D27A", f_note),
        ("    vs 1.50 L ask (open question with Planner)", "#F2D27A", f_note),
        ("  - Preview dashes lie 0.94 L inside first pair's wash", "#D8D4CC", f_note),
        ("S4 Cross Swoop (stronger Skylord):", "#A6E9FF", f_note),
        ("  - Arena radius: 6 L (STATED, ENEMIES-bosses.md:80)", "#D8D4CC", f_note),
        ("  - Floor: UNKNOWN in card; PROPOSAL LA1_pick.jpg", "#D8D4CC", f_note),
        ("  - Lanes: 1.8 L card (2.74 L grown), crossing at 90 deg", "#D8D4CC", f_note),
        ("Plain rider marker: 0.36 L body (cream), 0.32 L hurt (cyan).", "#C8C4BC", f_note),
    ]
    cy_txt = ly + 16
    for txt, col, fn in legend_lines:
        draw.text((rx_col + 16, cy_txt), txt, fill=col, font=fn)
        cy_txt += 26

    out_path = SHM_OUT / f"Rouge lite Game - Round 7 Mark Preview State R6 First Light and S4 Cross Swoop r2 - {total_w}x{total_h}.png"
    canvas.save(out_path, format="PNG")
    return out_path


def main() -> int:
    SHM_OUT.mkdir(parents=True, exist_ok=True)
    META_OUT.mkdir(parents=True, exist_ok=True)

    print("Building R6 First Light and S4 Cross Swoop...")
    r6 = build_r6(PPL)
    s4 = build_s4(PPL)

    print("Running PEF-W5 proof suite...")
    rows = run_proofs(r6, s4)
    all_pass = all(r["status"] == "PASS" for r in rows)

    sheet = build_planner_sheet(r6, s4)
    sheet_sha = _sha256(sheet)
    print(f"Sheet: {sheet} ({sheet.stat().st_size:,} B, sha256 {sheet_sha})")

    tsv = ["id\tstatus\tdetail"] + [f"{r['id']}\t{r['status']}\t{r['detail']}" for r in rows]
    (META_OUT / "W5R2-SHEET-PROOF.tsv").write_text("\n".join(tsv) + "\n")
    summary = {
        "tool": "r6/tools/mark_paint7_w5r2.py",
        "tool_sha256": _sha256(ROOT / "r6/tools/mark_paint7_w5r2.py"),
        "sheet": str(sheet),
        "sheet_bytes": sheet.stat().st_size,
        "sheet_sha256": sheet_sha,
        "all_pass": all_pass,
        "checks": rows,
    }
    (META_OUT / "W5R2-SHEET-RECORD.json").write_text(json.dumps(summary, indent=2) + "\n")
    return 0 if all_pass else 1


if __name__ == "__main__":
    raise SystemExit(main())
