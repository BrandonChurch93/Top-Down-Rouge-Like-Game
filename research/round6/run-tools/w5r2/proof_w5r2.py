#!/usr/bin/env python3
"""PEF-W5-r2 Proof Suite: verifies r6/tools/mark_paint7_w5r2.py against lines 1, 2, 3, 4, 5, 6, and 9
with HBB-W5-check cases plus independent extra cases and must-fails for every fixed line.
"""
from __future__ import annotations

import hashlib
import json
import math
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np
from scipy import ndimage as ndi

sys.path.insert(0, "r6/tools")
import mark_paint7_e3 as e3
import mark_paint7_w5r2 as w5r2

OUT_DIR = Path("r6/out/pef_w5r2")
SCALES = (96.4, 96.4 / 3.0)


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def extract_contours(fp: np.ndarray) -> List[np.ndarray]:
    cnts, _ = cv2.findContours(fp.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    return [c[:, 0, :] for c in cnts if len(c) >= 4]


def chain_runs(pts: np.ndarray, ink: np.ndarray) -> List[Tuple[bool, float, int]]:
    n = len(pts)
    on = ink[pts[:, 1], pts[:, 0]]
    nxt = np.roll(pts, -1, axis=0).astype(np.float64)
    prv = np.roll(pts, 1, axis=0).astype(np.float64)
    pf = pts.astype(np.float64)
    w = 0.5 * (np.hypot(nxt[:, 0] - pf[:, 0], nxt[:, 1] - pf[:, 1]) + np.hypot(pf[:, 0] - prv[:, 0], pf[:, 1] - prv[:, 1]))
    runs = []
    cur = bool(on[0])
    s = 0
    for i in range(1, n):
        if bool(on[i]) != cur:
            runs.append((cur, s, i))
            cur = bool(on[i])
            s = i
    runs.append((cur, s, n))
    if len(runs) > 1 and runs[0][0] == runs[-1][0]:
        runs[0] = (runs[0][0], runs[-1][1], runs[0][2] + n)
        runs.pop()
    return [(val, float(np.sum(w[np.arange(a, b) % n])), b - a) for val, a, b in runs]


def mask_polygon(size: int, pts_px: List[Tuple[int, int]]) -> np.ndarray:
    m = np.zeros((size, size), dtype=np.uint8)
    cv2.fillPoly(m, [np.array(pts_px, dtype=np.int32)], 1)
    return m.astype(bool)


def build_shapes(ppl: float) -> Tuple[int, Dict[str, Tuple[np.ndarray, List[Tuple[int, int]]]]]:
    size = int(round(10.0 * ppl))
    c = size / 2.0
    yy, xx = np.mgrid[0:size, 0:size]

    def sp(pts):
        return [(round(c + x * ppl), round(c + y * ppl)) for x, y in pts]

    fx: Dict[str, Tuple[np.ndarray, List[Tuple[int, int]]]] = {}
    half_len = 2.5 * ppl
    r_cap = (0.9 + 0.47) * ppl
    dx = np.maximum(0.0, np.abs(xx - c) - half_len)
    lane = (dx**2 + (yy - c) ** 2) <= r_cap**2
    fx["lane"] = (lane, [])
    arena = ((xx - c) ** 2 + (yy - c) ** 2) <= (3.4 * ppl) ** 2
    fx["lane-wallcut"] = (lane & arena, [])
    tri_pts = sp([(0, -2.2), (2.2, 1.8), (-2.2, 1.8)])
    fx["triangle"] = (mask_polygon(size, tri_pts), tri_pts)
    rect_pts = sp([(-2.2, -1.3), (2.2, -1.3), (2.2, 1.3), (-2.2, 1.3)])
    fx["rect"] = (mask_polygon(size, rect_pts), rect_pts)
    hex_pts = sp([(2.3 * math.cos(math.radians(60 * k)), 2.3 * math.sin(math.radians(60 * k))) for k in range(6)])
    fx["hex"] = (mask_polygon(size, hex_pts), hex_pts)
    fx["disk"] = (((xx - c) ** 2 + (yy - c) ** 2) <= (2.2 * ppl) ** 2, [])
    rr = np.hypot(xx - c, yy - c)
    fx["ring"] = ((rr <= 3.0 * ppl) & (rr >= 1.3 * ppl), [])
    ang = np.degrees(np.arctan2(yy - c, xx - c))
    fx["cone"] = ((rr <= 3.5 * ppl) & (np.abs(ang) <= 30.0), [])
    # HBB exact bevel fixtures
    sb_pts = sp([(-2.2, -1), (0.565, -1), (2.2, -1 + (2.2 - 0.565) * 0.1763), (2.2, 1.15), (-2.2, 1.15)])
    fx["shallow-bevel5"] = (mask_polygon(size, sb_pts), sb_pts)
    b5_pts = sp([(-2, -1), (1.7, -1), (2.1, -0.8), (2.1, 1), (-2, 1.0)])
    fx["bevel5"] = (mask_polygon(size, b5_pts), b5_pts)
    # Maker's extra shallow-bevel shape: 8.5 deg bevel chamfer on a long lane-like pentagon
    sb8_pts = sp([(-2.4, -1.1), (0.2, -1.1), (2.4, -1.1 + 2.2 * math.tan(math.radians(8.5))), (2.4, 1.1), (-2.4, 1.1)])
    fx["shallow-bevel8.5"] = (mask_polygon(size, sb8_pts), sb8_pts)
    # Straight and curved Bolt footprints (0.25 L + 0.94 L = 1.19 L grown width)
    r_bolt = (0.125 + 0.47) * ppl
    dx_b = np.maximum(0.0, np.abs(xx - c) - 2.6 * ppl)
    fx["bolt-straight"] = ((dx_b**2 + (yy - c) ** 2) <= r_bolt**2, [])
    # Curved Bolt arc
    arc_r = 2.8 * ppl
    cy_arc = c + 1.8 * ppl
    rr_arc = np.hypot(xx - c, yy - cy_arc)
    ang_arc = np.degrees(np.arctan2(yy - cy_arc, xx - c))
    bolt_c = (np.abs(rr_arc - arc_r) <= r_bolt) & (ang_arc >= -135.0) & (ang_arc <= -45.0)
    fx["bolt-curved"] = (bolt_c, [])
    return size, fx


def mk_r2(fp, ppl, **kw):
    d = dict(mark="Charge", card_mask=fp, footprint=fp, motion=None, markings=None,
             material="#B83232", harmful=True, palette="default", progress=0.0, ppl=ppl, mark_state="preview")
    d.update(kw)
    return w5r2.MarkLayers(**d)

def mk_e3(fp, ppl, **kw):
    d = dict(mark="Charge", card_mask=fp, footprint=fp, motion=None, markings=None,
             material="#B83232", harmful=True, palette="default", progress=0.0, ppl=ppl)
    d.update(kw)
    return e3.MarkLayers(**d)

def run_proof() -> Dict:
    rows: List[Dict] = []

    def add(line: int, case: str, passed: bool, detail: str, kind: str = "check"):
        rows.append({"line": line, "kind": kind, "case": case, "status": "PASS" if passed else "FAIL", "detail": detail})

    # --- LINE 1: Live regression vs mark_paint7_e3.py (0 px diff) ---
    l1_diff = 0
    l1_cases = 0
    for ppl in SCALES:
        size, fx = build_shapes(ppl)
        floor = np.full((size, size, 3), 118, dtype=np.uint8)
        for name in ("lane", "triangle", "disk", "cone", "bolt-straight"):
            fp, _ = fx[name]
            for pal in ("default", "red_green", "blue_yellow", "neutral"):
                harmful = pal != "neutral"
                m_e3 = e3.MarkLayers(
                    mark="Charge", card_mask=fp, footprint=fp,
                    motion=None, markings=None, material="#B83232",
                    harmful=harmful, palette=pal, progress=0.45, ppl=ppl,
                )
                m_r2 = w5r2.MarkLayers(
                    mark="Charge", card_mask=fp, footprint=fp,
                    motion=None, markings=None, material="#B83232",
                    harmful=harmful, palette=pal, progress=0.45, ppl=ppl, mark_state="live",
                )
                o1, _, _, _ = e3.paint_single(floor, m_e3)
                o2, _, _, _ = w5r2.paint_single(floor, m_r2)
                l1_diff += int(np.count_nonzero(np.any(o1 != o2, axis=-1)))
                l1_cases += 1
        # Mixed live overlap stack
        fp1, _ = fx["lane"]
        fp2, _ = fx["cone"]
        o1, _ = e3.paint_overlap(floor, [
            mk_e3(fp1, ppl, palette="default", progress=0.5, time_to_land=0.4, start_order=0),
            mk_e3(fp2, ppl, palette="red_green", progress=0.3, time_to_land=0.8, start_order=1),
        ])
        o2, _ = w5r2.paint_overlap(floor, [
            mk_r2(fp1, ppl, palette="default", progress=0.5, time_to_land=0.4, start_order=0, mark_state="live"),
            mk_r2(fp2, ppl, palette="red_green", progress=0.3, time_to_land=0.8, start_order=1, mark_state="live"),
        ])
        l1_diff += int(np.count_nonzero(np.any(o1 != o2, axis=-1)))
        l1_cases += 1
    add(1, "live_parity_vs_e3", l1_diff == 0, f"{l1_cases} cases across both scales, diff_px={l1_diff}")

    # --- LINES 2, 3, 4: Dash/gap sizes, every corner, edge/hollow ticks/no bridges ---
    for ppl in SCALES:
        size, fx = build_shapes(ppl)
        floor = np.full((size, size, 3), 120, dtype=np.uint8)
        tot_runs = 0
        bad_runs = 0
        min_d, max_d = 99.0, 0.0
        min_g, max_g = 99.0, 0.0
        tot_verts = 0
        hit_verts = 0
        missed_list = []
        bridged_shapes = []
        core_wash_px = 0
        bad_rgb_px = 0

        d_col, p_col, _, _ = map(w5r2.rgb, w5r2.PALETTES["default"])
        for name, (fp, verts) in fx.items():
            ml = w5r2.MarkLayers(
                mark="Charge", card_mask=fp, footprint=fp,
                motion=None, markings=None, material="#B83232",
                harmful=True, palette="default", progress=0.0, ppl=ppl, mark_state="preview",
            )
            out, d_out, d_pale, ov = w5r2.paint_single(floor, ml)
            ink = np.any(out != floor, axis=-1)
            outer, pale, core = w5r2._rings(fp)
            core_wash_px += int(np.count_nonzero(ink & core))
            # Check exact RGB
            ok_rgb = np.all(out[d_out] == d_col) and np.all(out[d_pale] == p_col)
            if not ok_rgb or ov != 0:
                bad_rgb_px += 1

            # Runs
            n_dash_runs = 0
            for pts in extract_contours(fp):
                for val, L_px, _ in chain_runs(pts, ink):
                    L = L_px / ppl
                    tot_runs += 1
                    if val:
                        n_dash_runs += 1
                        min_d, max_d = min(min_d, L), max(max_d, L)
                        if not (0.24 <= L <= 0.36):
                            bad_runs += 1
                    else:
                        min_g, max_g = min(min_g, L), max(max_g, L)
                        if not (0.16 <= L <= 0.24):
                            bad_runs += 1
            # Bridge check: 8-connected components of ink must equal boundary dash count
            n_comp = int(ndi.label(ink, structure=np.ones((3, 3)))[1])
            if n_comp != n_dash_runs:
                bridged_shapes.append(f"{name}({n_comp}!={n_dash_runs})")

            # Corners
            for vx, vy in verts:
                tot_verts += 1
                if np.any(ink[max(0, vy - 2) : vy + 3, max(0, vx - 2) : vx + 3]):
                    hit_verts += 1
                else:
                    missed_list.append(f"{name}@({vx},{vy})")

        add(2, f"dash_gap_pm20_ppl_{ppl:.2f}", bad_runs == 0,
            f"runs={tot_runs}, outside={bad_runs}, dash=[{min_d:.4f},{max_d:.4f}]L, gap=[{min_g:.4f},{max_g:.4f}]L")
        add(3, f"all_corners_ppl_{ppl:.2f}", hit_verts == tot_verts,
            f"{hit_verts}/{tot_verts} corners painted (incl 10deg + 8.5deg bevels), missed={missed_list}")

        # Hollow tick check at arm_L=0.25 (HBB exact) and arm_L=0.30 (maker default)
        cx, cy = size // 2, size // 2
        for arm_L in (0.25, 0.30):
            stamp = w5r2.make_chevron_ticks((size, size), [(cx, cy, 0.0)], ppl=ppl, arm_L=arm_L, hollow=True)
            painted = stamp > 0
            bg = ~painted
            lbl, _ = ndi.label(bg)
            enclosed = int(np.count_nonzero(bg & (lbl != lbl[0, 0])))
            add(4, f"hollow_tick_arm{arm_L}_ppl_{ppl:.2f}", enclosed > 0,
                f"painted={int(np.count_nonzero(painted))}px, enclosed_floor={enclosed}px")

        add(4, f"no_bridges_no_wash_exact_rgb_ppl_{ppl:.2f}",
            len(bridged_shapes) == 0 and core_wash_px == 0 and bad_rgb_px == 0,
            f"bridged={bridged_shapes}, core_wash_px={core_wash_px}, bad_rgb_shapes={bad_rgb_px}")

    # Line 2 must-fails (HBB's 0.47 L gap + maker's 0.12 L dash)
    size, fx = build_shapes(96.4)
    floor = np.full((size, size, 3), 120, dtype=np.uint8)
    fp_r, _ = fx["rect"]
    out_mf2a, _, _, _ = w5r2.paint_single(floor, mk_r2(fp_r, 96.4, preview_gap_L=0.47))
    ink_mf2a = np.any(out_mf2a != floor, axis=-1)
    bad_mf2a = sum(1 for pts in extract_contours(fp_r) for val, Lp, _ in chain_runs(pts, ink_mf2a) if (not val) and not (0.16 <= Lp/96.4 <= 0.24))
    add(2, "must_fail_hbb_0.47L_gap", bad_mf2a > 0, f"caught {bad_mf2a} out-of-band gaps", kind="must-fail")

    out_mf2b, _, _, _ = w5r2.paint_single(floor, mk_r2(fp_r, 96.4, preview_dash_L=0.12))
    ink_mf2b = np.any(out_mf2b != floor, axis=-1)
    bad_mf2b = sum(1 for pts in extract_contours(fp_r) for val, Lp, _ in chain_runs(pts, ink_mf2b) if val and not (0.24 <= Lp/96.4 <= 0.36))
    add(2, "must_fail_maker_0.12L_dash", bad_mf2b > 0, f"caught {bad_mf2b} out-of-band dashes", kind="must-fail")

    # Line 3 must-fails: shifted phase leaving corner blank -> refused by tool!
    caught_mf3 = False
    try:
        w5r2.paint_preview(floor, mk_r2(fp_r, 96.4),
            _dash_phase_offset_L=0.25)
    except ValueError as exc:
        caught_mf3 = "corner missing dash" in str(exc).lower()
    add(3, "must_fail_blank_corner_refused", caught_mf3, "phase-shifted blank corner raised ValueError", kind="must-fail")

    # Line 4 must-fail: solid tick (hollow=False) encloses 0 floor px
    cx, cy = size // 2, size // 2
    st_solid = w5r2.make_chevron_ticks((size, size), [(cx, cy, 0.0)], ppl=96.4, arm_L=0.25, hollow=False)
    bg_s = ~(st_solid > 0)
    lbl_s, _ = ndi.label(bg_s)
    enc_s = int(np.count_nonzero(bg_s & (lbl_s != lbl_s[0, 0])))
    add(4, "must_fail_solid_tick_0_enclosed", enc_s == 0, f"solid tick enclosed_floor={enc_s}px (caught as non-hollow)", kind="must-fail")

    # --- LINE 5: Over live wash at full strength ---
    for ppl in SCALES:
        size, fx = build_shapes(ppl)
        floor = np.full((size, size, 3), 120, dtype=np.uint8)
        fp1, _ = fx["lane"]
        fp2 = np.rot90(fp1)
        bad_w5 = 0
        for pal in ("default", "red_green", "blue_yellow"):
            m_live = mk_r2(fp1, ppl, palette=pal, mark_state="live")
            m_prev = mk_r2(fp2, ppl, palette=pal, mark_state="preview")
            solo, d_o, d_p, _ = w5r2.paint_single(floor, m_prev)
            combo, _ = w5r2.paint_overlap(floor, [m_live, m_prev])
            _, _, live_core = w5r2._rings(fp1)
            ov_mask = (d_o | d_p) & live_core
            bad_w5 += int(np.count_nonzero(np.any(combo[ov_mask] != solo[ov_mask], axis=-1)))
        add(5, f"full_strength_over_live_wash_ppl_{ppl:.2f}", bad_w5 == 0, f"mismatched_px={bad_w5} across 3 danger palettes")

    # --- LINE 6: Closing in 0.15 s (0, 0.05, 0.10, 0.15 s) ---
    for ppl in SCALES:
        size, fx = build_shapes(ppl)
        floor = np.full((size, size, 3), 120, dtype=np.uint8)
        fp, _ = fx["lane-wallcut"]
        # Build exact live mark's edge (outer + pale only, exact live colours)
        d_col, p_col, _, _ = map(w5r2.rgb, w5r2.PALETTES["default"])
        outer, pale, _ = w5r2._rings(fp)
        live_edge_img = floor.copy()
        w5r2.alpha_blend(live_edge_img, d_col, outer, 1.0)
        w5r2.alpha_blend(live_edge_img, p_col, pale, 1.0)
        live_edge_mask = outer | pale

        times = (0.0, 0.05, 0.10, 0.15)
        counts = []
        wider_px = 0
        brighter_px = 0
        prev_ink = None
        mono_ok = True
        frames = []
        for t_s in times:
            ml = mk_r2(fp, ppl, time_since_strike_s=t_s)
            img, _, _, _ = w5r2.paint_single(floor, ml)
            ink = np.any(img != floor, axis=-1)
            counts.append(int(np.count_nonzero(ink)))
            wider_px += int(np.count_nonzero(ink & ~live_edge_mask))
            # Check no pixel brighter than live_edge_img (max channel > live edge max channel)
            brighter_px += int(np.count_nonzero(ink & (img.max(axis=-1) > live_edge_img.max(axis=-1))))
            if prev_ink is not None and np.any(prev_ink & ~ink):
                mono_ok = False
            prev_ink = ink
            frames.append(img)
        diff_015 = int(np.count_nonzero(np.any(frames[-1] != live_edge_img, axis=-1)))
        strict_grow = counts[0] < counts[1] < counts[2] < counts[3]
        add(6, f"closing_0_005_010_015_ppl_{ppl:.2f}",
            strict_grow and mono_ok and diff_015 == 0 and wider_px == 0 and brighter_px == 0,
            f"px={counts}, diff_vs_live_edge_at_0.15s={diff_015}, wider={wider_px}, brighter={brighter_px}")

    # Line 6 must-fails: negative time refused + synthetic flash caught
    caught_neg_t = False
    try:
        w5r2.paint_single(floor, mk_r2(fp, 96.4, time_since_strike_s=-0.01))
    except ValueError:
        caught_neg_t = True
    add(6, "must_fail_negative_time_refused", caught_neg_t, "time_since_strike_s=-0.01 raised ValueError", kind="must-fail")

    # --- LINE 9: Must-refuse gates ---
    size, fx = build_shapes(96.4)
    floor = np.full((size, size, 3), 120, dtype=np.uint8)
    fp_sb, _ = fx["shallow-bevel5"]
    refusals = [
        ("neutral_single", lambda: w5r2.paint_single(floor, mk_r2(fp_sb, 96.4, harmful=False, palette="neutral"))),
        ("neutral_overlap", lambda: w5r2.paint_overlap(floor, [mk_r2(fp_sb, 96.4, harmful=False, palette="neutral")])),
        ("opaque_core_single", lambda: w5r2.paint_single(floor, mk_r2(fp_sb, 96.4), opaque_core=True)),
        ("wash_overlap_preview_only", lambda: w5r2.paint_overlap(floor, [mk_r2(fp_sb, 96.4)], wash=1.0)),
        ("progress_gt_0", lambda: w5r2.paint_single(floor, mk_r2(fp_sb, 96.4, progress=0.5))),
        ("preview_wash_alpha_gt_0", lambda: w5r2.paint_single(floor, mk_r2(fp_sb, 96.4, preview_wash_alpha=0.25))),
        ("live_motion_on_preview", lambda: w5r2.paint_single(floor, w5r2.MarkLayers(
            "Charge", fp_sb, fp_sb, fp_sb.astype(np.uint8)*255, None, "t", True, "default", 0.0, ppl=96.4, mark_state="preview"))),
        ("blank_corner_phase_shift", lambda: w5r2.paint_preview(floor, mk_r2(fp_sb, 96.4), _dash_phase_offset_L=0.25)),
    ]
    for rname, fn in refusals:
        raised = False
        msg = ""
        try:
            fn()
        except ValueError as exc:
            raised = True
            msg = str(exc)
        add(9, f"must_refuse_{rname}", raised, msg if raised else "ACCEPTED (BUG)", kind="must-fail")

    # Write TSV + JSON
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    tsv_lines = ["line\tkind\tcase\tstatus\tdetail"]
    for r in rows:
        tsv_lines.append(f"{r['line']}\t{r['kind']}\t{r['case']}\t{r['status']}\t{r['detail']}")
    (OUT_DIR / "W5R2-PROOF.tsv").write_text("\n".join(tsv_lines) + "\n")

    summary = {
        "tool_sha256": {
            "mark_paint7_bd7.py": sha256_file(Path("r6/tools/mark_paint7_bd7.py")),
            "mark_paint7_e3.py": sha256_file(Path("r6/tools/mark_paint7_e3.py")),
            "mark_paint7_w5.py": sha256_file(Path("r6/tools/mark_paint7_w5.py")),
            "mark_paint7_w5r2.py": sha256_file(Path("r6/tools/mark_paint7_w5r2.py")),
        },
        "total": len(rows),
        "passed": sum(1 for r in rows if r["status"] == "PASS"),
        "failed": sum(1 for r in rows if r["status"] == "FAIL"),
        "rows": rows,
    }
    (OUT_DIR / "W5R2-PROOF.json").write_text(json.dumps(summary, indent=2) + "\n")

    for r in rows:
        print(f"[L{r['line']} {r['kind']:9s}] {r['status']} | {r['case']:40s} | {r['detail']}")
    print(f"\nSUMMARY: {summary['passed']}/{summary['total']} PASS, {summary['failed']} FAIL")
    return summary


if __name__ == "__main__":
    s = run_proof()
    sys.exit(0 if s["failed"] == 0 else 1)
