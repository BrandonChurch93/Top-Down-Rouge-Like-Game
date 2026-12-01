#!/usr/bin/env python3
"""PEF-M4: Lay AT168-2 plate 1 with WD4 one-gap M4 Bolt Wall using mark_paint7_e3.py (P8-E3, BD9, E1, E4).

Writes large images ONLY to /dev/shm/pef_m4/; writes only small records/tsv/md to r6/out/pef_m4/.
"""
from __future__ import annotations

import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "r6/code"))
sys.path.insert(0, str(ROOT / "r6/tools"))

import mark_paint7_e3 as e3
from hb_r6_plates import R, W, lay6

SHM_OUT = Path("/dev/shm/pef_m4")
META_OUT = ROOT / "r6/out/pef_m4"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    SHM_OUT.mkdir(parents=True, exist_ok=True)
    META_OUT.mkdir(parents=True, exist_ok=True)

    # Exact AT168-2_bolt_wall.py clean plate geometry (no body drawn, moved, turned, or edited).
    w, h = 1120, 1040
    ppl = 80.0
    ax, ay = 560.0, 520.0
    ring_px = 480.0  # 6.0 L
    yy, xx = np.indices((h, w))
    dx = xx - ax
    dy = yy - ay
    d_arr = np.hypot(dx, dy)
    wall_mask = d_arr > ring_px

    f168 = np.asarray(ImageOps.fit(Image.open(W / "r3/refs/LA6_pick.jpg").convert("RGB"), (w, h), Image.Resampling.LANCZOS))
    wall_draw = (d_arr <= ring_px) & (d_arr >= ring_px - 7.0)
    arena = lay6.paint(f168, wall_draw, None, "neutral", width=3, light_px=2, material="#6B665F")[0]

    spr = Image.open(R / "clean/EN124-2_t2.webp").convert("RGBA")
    box = spr.getchannel("A").point(lambda n: 255 if n > 127 else 0).getbbox()
    spr = spr.crop(box)
    h_sp = round(ppl * 1.85)
    spr = spr.resize((round(spr.width * h_sp / spr.height), h_sp), Image.Resampling.LANCZOS)
    offset = (round(ax) - spr.width + 2, round(ay) - round(0.37 * h_sp))

    def composite_body(arr: np.ndarray) -> np.ndarray:
        im = Image.fromarray(arr).convert("RGBA")
        im.alpha_composite(spr, offset)
        return np.asarray(im.convert("RGB"))

    clean_plate = composite_body(arena)

    # WD4 M4 Bolt Wall: 12 slots over 120 deg (spacing 120/11 = 10.90909 deg).
    # Counting from end away from gap (slot 1..12):
    #   slots 1..5 filled, slot 6 aimed at rider (0 deg), slots 7..8 filled,
    #   slots 9..10 EMPTY (ONE gap), slots 11..12 filled.
    # Odd loop: gap to rider's left as bow sees him -> bow faces +x (0 deg), so bow's left is -y (negative angle).
    step_deg = 120.0 / 11.0
    empty_slots = {9, 10}
    slot_angles = {k: (6 - k) * step_deg for k in range(1, 13)}
    filled_slots = [k for k in range(1, 13) if k not in empty_slots]

    marks = []
    fps = {}
    cards = {}
    lits = {}
    ghost_la6 = e3.bolt_track_ghost_strength["LA6"]  # BD9: 0.50 on LA6

    for order_idx, k in enumerate(filled_slots, start=1):
        ang = slot_angles[k]
        rad = math.radians(ang)
        u = dx * math.cos(rad) + dy * math.sin(rad)
        v = -dx * math.sin(rad) + dy * math.cos(rad)
        card = (u >= 0.0) & (np.abs(v) <= 0.125 * ppl) & (d_arr <= ring_px)  # 0.25 L = 20 px
        fp = e3.grow_footprint(card, outset_L=e3.mark_paint_outset_L, ppl=ppl, wall_mask=wall_mask)
        # Keep raw lit unclipped past wall so E4 wall crop leaves no dark tip cap at the wall.
        lit_raw = (u >= 0.0) & (np.abs(v) <= 0.125 * ppl) & (d_arr <= ring_px + 12.0)
        cards[k] = card
        fps[k] = fp
        lits[k] = lit_raw
        marks.append(e3.MarkLayers(
            mark="FX6-1",
            card_mask=card,
            footprint=fp,
            bolt_lit=lit_raw,
            bolt_rest=None,
            harmful=True,
            palette="default",
            progress=1.0,
            ghost_strength=ghost_la6,
            lit_strength=1.0,
            time_to_land=1.2,
            start_order=order_idx,
            mode="honest",
            ppl=ppl,
        ))

    painted_arena, stats = e3.paint_overlap(arena, marks, wash=1.0, wall_mask=wall_mask)
    new_take = composite_body(painted_arena)

    # Measurements
    union_fp = np.logical_or.reduce(list(fps.values()))
    changed_outside_fp = int(np.count_nonzero(np.any(new_take != clean_plate, axis=-1) & ~union_fp))

    actor_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    actor_layer.alpha_composite(spr, offset)
    art_over = np.asarray(actor_layer.getchannel("A")) > 0
    pale_col = e3.rgb(e3.PALETTES["default"][1])
    union_lit = np.zeros((h, w), dtype=bool)
    for m, lit in zip(marks, lits.values()):
        _, _, core = e3._rings(m.footprint)
        union_lit |= (lit & core)
    vis_lit = union_lit & ~art_over & ~wall_mask
    lit_darkened = int(np.count_nonzero(np.any(new_take != pale_col, axis=-1) & vis_lit))

    # Measure clear gap width between Slot 8 (-21.818 deg) and Slot 11 (-54.545 deg)
    # Gap bisector angle = -38.1818 deg; perpendicular direction across the gap.
    mid_ang = 0.5 * (slot_angles[8] + slot_angles[11])
    half_ang_rad = math.radians(0.5 * abs(slot_angles[11] - slot_angles[8]))
    gap_measurements = {}
    for label, dist_L in (("nominal_4_5L", 4.50), ("plate_5_25L", 5.25)):
        # Analytic card-edge clear gap (largest inscribed circle / chord perpendicular to bisector)
        card_clear_L = 2.0 * dist_L * math.sin(half_ang_rad) - 0.25
        # Measure painted-edge clear gap directly on the rendered boolean union_fp mask along the line
        # perpendicular to the gap bisector at distance dist_L from the bow.
        mr = math.radians(mid_ang)
        gx = ax + dist_L * ppl * math.cos(mr)
        gy = ay + dist_L * ppl * math.sin(mr)
        nx, ny = -math.sin(mr), math.cos(mr)
        # Sample every 0.25 px along normal until hitting fp[8] on +side and fp[11] on -side
        def march(sign: float) -> float:
            t = 0.0
            while t < 300.0:
                px = int(round(gx + sign * t * nx))
                py = int(round(gy + sign * t * ny))
                if px < 0 or px >= w or py < 0 or py >= h or union_fp[py, px]:
                    return t
                t += 0.25
            return t
        d_pos = march(+1.0)
        d_neg = march(-1.0)
        painted_clear_px = d_pos + d_neg
        painted_clear_L = painted_clear_px / ppl

        # Ride from rider on slot 6 (0 deg) at dist_L to nearest counted point (pivot 0.47 L from slot 8 card edge
        # inside the gap, i.e., disk center 1.05 L from slot 8 card edge and 0.58 L from pivot -> pivot is
        # at perpendicular distance 0.47 L past slot 8 card edge = 0.595 L from slot 8 center line, inside gap).
        # Exact WD4 ride: distance from (dist_L, 0) to nearest point of counted disk (r_disk = 0.58 L, center >= 1.05 L
        # from both slot 8 and slot 11 card edges).
        # Compute directly on grid!
        a8 = math.radians(slot_angles[8])
        a11 = math.radians(slot_angles[11])
        # Distance from any point in gap wedge to slot 8 and slot 11 card edges
        d8 = np.abs(-dx * math.sin(a8) + dy * math.cos(a8)) - 0.125 * ppl
        d11 = np.abs(-dx * math.sin(a11) + dy * math.cos(a11)) - 0.125 * ppl
        ang_grid = np.degrees(np.arctan2(dy, dx))
        in_gap_wedge = (ang_grid < slot_angles[8]) & (ang_grid > slot_angles[11]) & (d_arr <= ring_px - 0.58 * ppl)
        counted_centers = in_gap_wedge & (d8 >= 1.05 * ppl) & (d11 >= 1.05 * ppl)
        rx_p, ry_p = ax + dist_L * ppl, ay
        dist_to_counted_center = np.hypot(xx - rx_p, yy - ry_p)[counted_centers].min() / ppl
        ride_to_counted_edge_L = max(0.0, float(dist_to_counted_center) - 0.58)
        gap_measurements[label] = {
            "rider_distance_L": dist_L,
            "card_edge_clear_gap_L": round(card_clear_L, 4),
            "painted_edge_clear_gap_px": round(painted_clear_px, 2),
            "painted_edge_clear_gap_L": round(painted_clear_L, 4),
            "ride_to_counted_gap_L": round(ride_to_counted_edge_L, 4),
            "meets_2_1L_card_rule": bool(card_clear_L >= 2.1),
            "meets_1_16L_painted_clear_rule": bool(painted_clear_L >= 1.16),
        }

    # Save new take (lossless webp)
    out_webp = SHM_OUT / "AT168-2_plate1_t1_M4_t1.webp"
    Image.fromarray(new_take).save(out_webp, format="WEBP", lossless=True, quality=100)

    # Build Planner side-by-side sheet: Landed plate | E3 take | New M4 take
    # Row 1: 96.4 px/L one-to-one (scale 96.4 / 80.0 = 1.205 -> 1350 x 1253 px per panel)
    # Row 2: Phone physical display size (393 px wide per panel = 32.13 px/L, 393 x 365 px)
    im_landed = Image.open(ROOT / "r6/clean/AT168-2_plate1_t1.webp").convert("RGB")
    im_e3 = Image.open("/dev/shm/pef_e3/AT168-2_plate1_t1_E3_t1.webp").convert("RGB")
    im_m4 = Image.fromarray(new_take)

    s96_w = int(round(w * (96.4 / ppl)))  # 1350
    s96_h = int(round(h * (96.4 / ppl)))  # 1253
    ph_w = 393
    ph_h = int(round(h * (ph_w / w)))     # 365

    row1 = [im.resize((s96_w, s96_h), Image.Resampling.LANCZOS) for im in (im_landed, im_e3, im_m4)]
    row2 = [im.resize((ph_w, ph_h), Image.Resampling.LANCZOS) for im in (im_landed, im_e3, im_m4)]

    pad = 28
    gap = 24
    hdr_h = 84
    sub_h = 34
    total_w = pad * 2 + s96_w * 3 + gap * 2
    total_h = pad + hdr_h + sub_h + s96_h + pad + sub_h + ph_h + pad

    canvas = Image.new("RGB", (total_w, total_h), (24, 26, 30))
    draw = ImageDraw.Draw(canvas)
    f_title = ImageFont.truetype(FONT_BOLD, 28)
    f_sub = ImageFont.truetype(FONT_BOLD, 19)
    f_note = ImageFont.truetype(FONT_REG, 16)

    draw.text((pad, pad),
              "AT168-2 Plate 1 (M4 Bolt Wall, LA6) — Landed vs E3 Grouped vs New WD4 One-Gap Take",
              fill="#F4F1EA", font=f_title)
    draw.text((pad, pad + 38),
              "Laid with mark_paint7_e3.py (P8-E3 grouped, BD9 LA6=0.50, E1, E4)  |  "
              "Slots 1..8, 11..12 filled; slots 9..10 ONE gap (odd loop, bow's left)  |  "
              "Card gap: 2.29 L @ 4.5 L (1.40 L unpainted); 2.71 L @ 5.25 L (1.84 L unpainted)  |  0 lit darkened",
              fill="#A6E9FF", font=f_note)

    labels_r1 = [
        f"Landed plate (old card-size, 2 one-slot gaps: 5 & 8) — 96.4 px/L ({s96_w}x{s96_h})",
        f"E3 take (grouped tool, old gaps 5 & 8) — 96.4 px/L ({s96_w}x{s96_h})",
        f"New M4 take (WD4: 1 two-slot gap: 9 & 10, odd loop) — 96.4 px/L ({s96_w}x{s96_h})",
    ]
    labels_r2 = [
        f"Landed plate — phone size ({ph_w}x{ph_h})",
        f"E3 take — phone size ({ph_w}x{ph_h})",
        f"New M4 take — phone size ({ph_w}x{ph_h})",
    ]

    y1_lbl = pad + hdr_h
    y1_img = y1_lbl + sub_h
    y2_lbl = y1_img + s96_h + pad
    y2_img = y2_lbl + sub_h

    for i in range(3):
        x = pad + i * (s96_w + gap)
        col = "#A6E9FF" if i == 2 else "#E8E4DC"
        draw.text((x, y1_lbl + 6), labels_r1[i], fill=col, font=f_sub)
        canvas.paste(row1[i], (x, y1_img))

        px_x = x + (s96_w - ph_w) // 2
        draw.text((px_x, y2_lbl + 6), labels_r2[i], fill=col, font=f_sub)
        canvas.paste(row2[i], (px_x, y2_img))

    sheet_path = SHM_OUT / f"Rouge lite Game - Round 6 AT168-2 Plate 1 M4 Bolt Wall Landed E3 and New - {total_w}x{total_h}.png"
    canvas.save(sheet_path, format="PNG")

    rec = {
        "tile": "AT168-2",
        "plate": "plate 1",
        "take_id": "AT168-2_plate1_t1_M4_t1",
        "file": str(out_webp),
        "file_sha256": _sha256(out_webp),
        "file_bytes": out_webp.stat().st_size,
        "sheet": str(sheet_path),
        "sheet_sha256": _sha256(sheet_path),
        "sheet_bytes": sheet_path.stat().st_size,
        "tool": "r6/tools/mark_paint7_e3.py",
        "tool_sha256": _sha256(ROOT / "r6/tools/mark_paint7_e3.py"),
        "settings": {
            "bolt_tie_paint": e3.bolt_tie_paint,
            "bolt_track_ghost_strength_LA6": ghost_la6,
            "bolt_lit_surround_L": e3.bolt_lit_surround_L,
            "mark_paint_outset_L": e3.mark_paint_outset_L,
            "scale_px_per_L": ppl,
            "squash": 1.0,
            "arena_radius_L": 6.0,
        },
        "loop_choice": "odd (gap to bow's left, upper side -32.73 deg to -43.64 deg)",
        "loop_reason": "No rider is painted on the clean plate (AT168-2_bolt_wall.py: 'the rider is not pictured'); odd loop (loop 1) chosen as default per WD4 point 3 with slot 6 aimed along the bow's 0 deg facing line.",
        "fault": "NO_PAINTED_RIDER: Clean plate AT168-2_plate1 has no painted rider body (only EN124-2_t2.webp); cannot show the rider riding toward the gap without a drawn plate ordered by Project Planner.",
        "slot_angles_deg_all_12": {f"slot_{k}": round(slot_angles[k], 4) for k in range(1, 13)},
        "filled_slot_angles_deg_10": {f"slot_{k}": round(slot_angles[k], 4) for k in filled_slots},
        "empty_slots": sorted(empty_slots),
        "gap_measurements": gap_measurements,
        "rider_distance_from_bow_L": "UNKNOWN on clean plate (no painted rider); measured at WD4 nominal 4.50 L and prior plate 5.25 L",
        "visible_lit_px_darkened": lit_darkened,
        "px_changed_outside_footprints_vs_clean_plate": changed_outside_fp,
        "caption_corrections": {
            "moment_1_name_old": "Tell: Ten locked rays, two gaps",
            "moment_1_name_new": "Tell: Ten locked rays, one gap of two neighbouring slots",
            "plate_note_old": "Mark projected onto the plate's ground: px per L 80, squash 1. Entry sets 480 px/6 L from the shared bow muzzle/ring centre and body 1.85 L. Two disjoint open slots at the 5.25 L rider range; rays never extend outside the arena.",
            "plate_note_new": "Mark projected onto the plate's ground: px per L 80, squash 1. Entry sets 480 px/6 L from the shared bow muzzle/ring centre and body 1.85 L. One gap of two neighbouring empty slots (slots 9 and 10, odd loop, bow's left), two lines over from slot 6 (aimed along the bow's 0 deg line; rider not pictured); card gap 2.29 L (1.40 L unpainted) at 4.5 L and 2.71 L (1.84 L unpainted) at 5.25 L; rays clipped at the 6 L ring wall.",
        },
        "stats": stats,
    }
    (META_OUT / "AT168-2_plate1_t1_M4_t1.json").write_text(json.dumps(rec, indent=2) + "\n")
    print(json.dumps({
        "take": str(out_webp),
        "take_sha256": rec["file_sha256"],
        "sheet": str(sheet_path),
        "sheet_sha256": rec["sheet_sha256"],
        "lit_darkened": lit_darkened,
        "changed_outside_fp": changed_outside_fp,
        "gap_measurements": gap_measurements,
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
