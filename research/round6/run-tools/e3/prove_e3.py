#!/usr/bin/env python3
"""Pre-registered proof suite for r6/tools/mark_paint7_e3.py (PEF-E3: E1, E3, E4, BD9).

Compares mark_paint7_e3.py against untouched mark_paint7_bd7.py (sha256 364a16e5...).
"""
from __future__ import annotations

import hashlib
import importlib.util
import json
import math
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
OLD_PATH = ROOT / "r6/tools/mark_paint7_bd7.py"
NEW_PATH = ROOT / "r6/tools/mark_paint7_e3.py"
OUT_DIR = ROOT / "r6/out/pef_e3"


def _load(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, path)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _make_floor(w: int = 720, h: int = 540, seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    base = np.array([112, 108, 98], dtype=np.int16)
    noise = rng.integers(-18, 19, size=(h, w, 3), dtype=np.int16)
    return np.clip(base + noise, 0, 255).astype(np.uint8)


def _rot_bolt(mod, w: int, h: int, cx: int, cy: int, deg: float, *,
              stage: int = 1, ppl: float = 96.4, ttl: float = 0.50,
              start_order: int = 0, ghost_strength: float = 0.34,
              palette: str = "default", bolt_progress: float = 0.65,
              length_L: float = 4.2, width_L: float = 0.22):
    """Build a rotated Bolt MarkLayers cleanly in canvas (w, h)."""
    s_loc = max(w, h, 760)
    o = s_loc // 2
    up = mod.build_honest_layers(
        "FX6-1", stage, s_loc, s_loc, o, o,
        ppl=ppl, ghost_strength=ghost_strength, palette=palette,
        time_to_land=ttl, start_order=start_order,
        bolt_progress=bolt_progress,
        card={"length": length_L, "width": width_L},
    )
    rad = math.radians(deg)
    c, sn = math.cos(rad), math.sin(rad)
    M = np.float64([[c, -sn, cx - (c * o - sn * o)], [sn, c, cy - (sn * o + c * o)]])
    def _wb(arr):
        if arr is None:
            return None
        return cv2.warpAffine(np.uint8(arr) * 255, M, (w, h), flags=cv2.INTER_NEAREST) > 127
    card = _wb(up.card_mask)
    fp = mod.grow_footprint(card, outset_L=mod.mark_paint_outset_L, ppl=ppl)
    lit = _wb(up.bolt_lit)
    rest = _wb(up.bolt_rest)
    if rest is not None and lit is not None:
        rest = rest & ~lit
    return mod.MarkLayers(
        mark="FX6-1", card_mask=card, footprint=fp,
        bolt_lit=lit, bolt_rest=rest,
        harmful=True, palette=palette, progress=up.progress,
        ghost_strength=ghost_strength, lit_strength=up.lit_strength,
        time_to_land=ttl, start_order=start_order, mode="honest", ppl=ppl,
    )


def _count_dark_on_union_lit(img: np.ndarray, tracks, palette: str = "default", mod=None) -> int:
    """Must-fail verifier: count pixels of union_lit that are NOT exact pale colour."""
    _, pale_col, _, _ = map(mod.rgb, mod.PALETTES[palette])
    union_lit = np.zeros(img.shape[:2], dtype=bool)
    for m in tracks:
        _, _, core = mod._rings(np.asarray(m.footprint, dtype=bool))
        if m.bolt_lit is not None:
            union_lit |= (np.asarray(m.bolt_lit, dtype=bool) & core)
    not_pale = np.any(img != pale_col, axis=-1) & union_lit
    return int(np.count_nonzero(not_pale))


def run_all() -> Tuple[bool, List[Dict[str, object]]]:
    old = _load(OLD_PATH, "mark_paint7_bd7")
    new = _load(NEW_PATH, "mark_paint7_e3")
    rows: List[Dict[str, object]] = []

    def rec(test_id: str, group: str, passed: bool, detail: str):
        rows.append({"id": test_id, "group": group, "pass": bool(passed), "detail": detail})

    # ------------------------------------------------------------------
    # 1. Named settings (E1, E3, BD9)
    # ------------------------------------------------------------------
    e1_ok = (
        abs(new.bolt_lit_surround_L - 0.025) < 1e-12
        and abs(new.cone_arc_surround_L - 0.031) < 1e-12
        and new.bolt_lit_surround_px(96.4) == 2
        and new.bolt_lit_surround_px(80.0) == 2
        and new.bolt_lit_surround_px(60.0) == 2
        and new.bolt_lit_surround_px(40.0) == 2
        and new.cone_arc_surround_px(96.4) == 3
        and new.cone_arc_surround_px(40.0) == 2
    )
    rec("E1_settings", "E1", e1_ok,
        f"bolt_L={new.bolt_lit_surround_L} (px@96.4={new.bolt_lit_surround_px(96.4)},@60={new.bolt_lit_surround_px(60.0)},@40={new.bolt_lit_surround_px(40.0)}); "
        f"cone_L={new.cone_arc_surround_L} (px@96.4={new.cone_arc_surround_px(96.4)},@40={new.cone_arc_surround_px(40.0)})")

    e3_set_ok = (new.bolt_tie_paint == "grouped" and abs(new.SIM_HZ - 60.0) < 1e-9)
    rec("E3_settings", "E3", e3_set_ok, f"bolt_tie_paint={new.bolt_tie_paint}, SIM_HZ={new.SIM_HZ}")

    expected_bd9 = {f"LA{i}": (0.65 if i == 5 else 0.50) for i in range(1, 9)}
    bd9_ok = (new.bolt_track_ghost_strength == expected_bd9 and new.bolt_track_ghost_strength_default == 0.50)
    rec("BD9_table", "BD9", bd9_ok, f"table={new.bolt_track_ghost_strength}")

    # ------------------------------------------------------------------
    # 2. Zero-diff regression against 364a16e5 with BD9 switched back to BD6
    # ------------------------------------------------------------------
    floor = _make_floor(720, 540, seed=11)
    saved_bd9 = dict(new.bolt_track_ghost_strength)
    saved_def = new.bolt_track_ghost_strength_default
    try:
        new.bolt_track_ghost_strength.clear()
        new.bolt_track_ghost_strength.update(new.BD6_GHOST_STRENGTH_WITHDRAWN)
        new.bolt_track_ghost_strength_default = 0.34

        # 2a. Every non-Bolt fixture (all 12 non-Bolt harmful + 10 non-harmful) x stages 0,1,2
        non_bolt_marks = [
            "FX6-2", "FX6-3", "FX6-4", "FX6-5", "FX6-6", "FX6-7", "FX6-8", "FX6-9",
            "FX8-1", "FX8-2", "FX8-3", "FX8-4",
            "FX9-1", "FX9-2", "FX9-3", "FX9-4", "FX9-5", "FX9-6",
            "FX10-1", "FX10-2", "FX10-3",
        ]
        max_nb_diff = 0
        cone_diff_total = 0
        for mk in non_bolt_marks:
            for st in (0, 1, 2):
                l_old = old.build_honest_layers(mk, st, 720, 540, 360, 270, ppl=96.4)
                l_new = new.build_honest_layers(mk, st, 720, 540, 360, 270, ppl=96.4)
                im_old, _, _, ov_o = old.paint_single(floor, l_old)
                im_new, _, _, ov_n = new.paint_single(floor, l_new)
                diff = int(np.count_nonzero(np.any(im_old != im_new, axis=-1)))
                max_nb_diff = max(max_nb_diff, diff)
                if mk == "FX8-1":
                    cone_diff_total += diff
        rec("REG_non_bolt_single", "regression", max_nb_diff == 0,
            f"21 non-Bolt fixtures x 3 stages (63 cases) max_diff_px={max_nb_diff}")
        rec("E1_cone_scaled_96p4", "E1", cone_diff_total == 0,
            f"FX8-1 cone stages 0,1,2 at 96.4 px/L total_diff_px={cone_diff_total} vs 364a16e5 fixed 7x7")

        # 2b. Every single-Bolt fixture across stages 0,1,2 and all 8 lands (BD6 switched back)
        bolt_diff_max = 0
        bolt_cases = 0
        for mk in ("FX6-1", "FX8-5", "FX8-6"):
            for st in (0, 1, 2):
                for land in expected_bd9:
                    l_old = old.build_honest_layers(mk, st, 720, 540, 360, 270, ppl=96.4, land=land)
                    l_new = new.build_honest_layers(mk, st, 720, 540, 360, 270, ppl=96.4, land=land)
                    im_old, _, _, _ = old.paint_single(floor, l_old)
                    im_new, _, _, _ = new.paint_single(floor, l_new)
                    diff = int(np.count_nonzero(np.any(im_old != im_new, axis=-1)))
                    bolt_diff_max = max(bolt_diff_max, diff)
                    bolt_cases += 1
        rec("REG_bolt_single_all_lands", "regression", bolt_diff_max == 0,
            f"{bolt_cases} single-Bolt cases (3 fixtures x 3 stages x 8 lands, BD6) max_diff_px={bolt_diff_max}")

        # 2c. Non-tie crossing Bolts (different times: 0.50 vs 0.90 s) -> 0 px diff
        b_old_1 = _rot_bolt(old, 720, 540, 360, 270, -25, ttl=0.50, start_order=0, ghost_strength=0.34)
        b_old_2 = _rot_bolt(old, 720, 540, 360, 270, +25, ttl=0.90, start_order=1, ghost_strength=0.34)
        b_new_1 = _rot_bolt(new, 720, 540, 360, 270, -25, ttl=0.50, start_order=0, ghost_strength=0.34)
        b_new_2 = _rot_bolt(new, 720, 540, 360, 270, +25, ttl=0.90, start_order=1, ghost_strength=0.34)
        im_o, _ = old.paint_overlap(floor, [b_old_1, b_old_2])
        im_n, st_n = new.paint_overlap(floor, [b_new_1, b_new_2])
        diff_nt = int(np.count_nonzero(np.any(im_o != im_n, axis=-1)))
        rec("REG_bolt_diff_time_E2", "regression", diff_nt == 0 and st_n["bolt_tie_groups"] == 0,
            f"diff_px={diff_nt}, tie_groups={st_n['bolt_tie_groups']} (0.50 s vs 0.90 s)")

        # 2d. Cone + single Bolt on SAME frame (both start_order directions) -> 0 px diff (BD4 point 2)
        cb_diffs = []
        for so_cone, so_bolt in ((0, 1), (1, 0)):
            c_o = old.build_honest_layers("FX8-1", 1, 720, 540, 380, 270, ppl=96.4, time_to_land=0.50, start_order=so_cone)
            c_n = new.build_honest_layers("FX8-1", 1, 720, 540, 380, 270, ppl=96.4, time_to_land=0.50, start_order=so_cone)
            b_o = _rot_bolt(old, 720, 540, 360, 270, 0, ttl=0.50, start_order=so_bolt, ghost_strength=0.34)
            b_n = _rot_bolt(new, 720, 540, 360, 270, 0, ttl=0.50, start_order=so_bolt, ghost_strength=0.34)
            io, _ = old.paint_overlap(floor, [c_o, b_o])
            in_, sn_ = new.paint_overlap(floor, [c_n, b_n])
            cb_diffs.append((int(np.count_nonzero(np.any(io != in_, axis=-1))), sn_["bolt_tie_groups"]))
        cb_ok = all(d == 0 and g == 0 for d, g in cb_diffs)
        rec("REG_cone_plus_single_bolt_same_frame", "regression", cb_ok,
            f"(diff_px, tie_groups) for (0,1) and (1,0) = {cb_diffs}")
    finally:
        new.bolt_track_ghost_strength.clear()
        new.bolt_track_ghost_strength.update(saved_bd9)
        new.bolt_track_ghost_strength_default = saved_def

    # ------------------------------------------------------------------
    # 3. Neutral palette on a Bolt (E1): painted without surround
    # ------------------------------------------------------------------
    ln_old = old.build_honest_layers("FX6-1", 1, 720, 540, 360, 270, ppl=96.4, palette="neutral", ghost_strength=0.50)
    ln_new = new.build_honest_layers("FX6-1", 1, 720, 540, 360, 270, ppl=96.4, palette="neutral", ghost_strength=0.50)
    in_o, _, _, _ = old.paint_single(floor, ln_old)
    in_n, _, _, _ = new.paint_single(floor, ln_new)
    _, _, core_neu = new._rings(np.asarray(ln_new.footprint, dtype=bool))
    dark_neu = new.rgb(new.PALETTES["neutral"][0])
    sur_neu_px = int(np.count_nonzero(np.all(in_n == dark_neu, axis=-1) & core_neu))
    neu_diff = int(np.count_nonzero(np.any(in_o != in_n, axis=-1)))
    rec("E1_neutral_bolt_no_surround", "E1", sur_neu_px == 0 and neu_diff == 0,
        f"neutral_bolt_policy=painted_without_surround, dark_in_core_px={sur_neu_px}, diff_vs_364a16e5={neu_diff}")

    # ------------------------------------------------------------------
    # 4. E3 Grouped Bolt tie: changed pixels ONLY where tied tracks cross; 0 lit darkened
    # ------------------------------------------------------------------
    t1_o = _rot_bolt(old, 720, 540, 360, 270, -30, ttl=0.50, start_order=0, ghost_strength=0.50)
    t2_o = _rot_bolt(old, 720, 540, 360, 270, +30, ttl=0.50, start_order=1, ghost_strength=0.50)
    t1_n = _rot_bolt(new, 720, 540, 360, 270, -30, ttl=0.50, start_order=0, ghost_strength=0.50)
    t2_n = _rot_bolt(new, 720, 540, 360, 270, +30, ttl=0.50, start_order=1, ghost_strength=0.50)
    im_tie_old, _ = old.paint_overlap(floor, [t1_o, t2_o])
    im_tie_new, st_tie = new.paint_overlap(floor, [t1_n, t2_n])
    changed = np.any(im_tie_old != im_tie_new, axis=-1)
    crossing = np.asarray(t1_n.footprint, dtype=bool) & np.asarray(t2_n.footprint, dtype=bool)
    outside_cross = int(np.count_nonzero(changed & ~crossing))
    inside_cross = int(np.count_nonzero(changed & crossing))
    lit_dark_grouped = _count_dark_on_union_lit(im_tie_new, [t1_n, t2_n], mod=new)
    lit_dark_per_mark = _count_dark_on_union_lit(im_tie_old, [t1_o, t2_o], mod=new)
    rec("E3_tie_grouped_crossing_only", "E3",
        st_tie["bolt_tie_groups"] == 1 and st_tie["bolt_tie_tracks"] == 2
        and outside_cross == 0 and inside_cross > 0 and lit_dark_grouped == 0,
        f"groups={st_tie['bolt_tie_groups']}, tracks={st_tie['bolt_tie_tracks']}, "
        f"changed_in_crossing={inside_cross}, changed_outside_crossing={outside_cross}, "
        f"lit_darkened_grouped={lit_dark_grouped}, lit_darkened_per_mark={lit_dark_per_mark}")

    # ------------------------------------------------------------------
    # 5. E3 Group draw order against another mark (stands at max start_order on same frame)
    # ------------------------------------------------------------------
    cone_mid = new.build_honest_layers("FX8-1", 1, 720, 540, 370, 270, ppl=96.4, time_to_land=0.50, start_order=1)
    cone_top = new.build_honest_layers("FX8-1", 1, 720, 540, 370, 270, ppl=96.4, time_to_land=0.50, start_order=3)
    g_a = _rot_bolt(new, 720, 540, 360, 270, -25, ttl=0.50, start_order=0, ghost_strength=0.50)
    g_b = _rot_bolt(new, 720, 540, 360, 270, +25, ttl=0.50, start_order=2, ghost_strength=0.50)
    im_grp_over, st_go = new.paint_overlap(floor, [g_a, cone_mid, g_b])
    im_cone_over, st_co = new.paint_overlap(floor, [g_a, cone_top, g_b])
    # Where cone's dark rim crosses g_a's lit stretch:
    # - When cone start_order=1 < max(0,2)=2 -> group is on top -> g_a's lit stretch stays pale!
    # - When cone start_order=3 > max(0,2)=2 -> cone is on top -> cone paints over g_a's lit stretch!
    lit_dark_grp_over = _count_dark_on_union_lit(im_grp_over, [g_a, g_b], mod=new)
    lit_dark_cone_over = _count_dark_on_union_lit(im_cone_over, [g_a, g_b], mod=new)
    order_ok = (lit_dark_grp_over == 0 and lit_dark_cone_over > 0 and st_go["wash_capped_px"] > 0)
    rec("E3_group_order_vs_cone", "E3", order_ok,
        f"cone_so=1_vs_grp(0,2)_lit_dark={lit_dark_grp_over}, cone_so=3_vs_grp(0,2)_lit_dark={lit_dark_cone_over}, "
        f"wash_capped_px={st_go['wash_capped_px']}")

    # ------------------------------------------------------------------
    # 6. MUST-FAIL 1: planted tie with dark line across lit stretch is REFUSED
    # ------------------------------------------------------------------
    im_planted, st_planted = new.paint_overlap(floor, [t1_n, t2_n], tie_paint="per_mark")
    planted_dark = _count_dark_on_union_lit(im_planted, [t1_n, t2_n], mod=new)
    rec("MUST_FAIL_planted_dark_line_on_lit", "must_fail",
        planted_dark > 0 and lit_dark_grouped == 0,
        f"per_mark_planted_lit_darkened={planted_dark} (>0 -> REFUSED); grouped_lit_darkened={lit_dark_grouped} (PASS)")

    # ------------------------------------------------------------------
    # 7. MUST-FAIL 2: two tracks ONE FRAME apart at 60 Hz are NOT grouped
    # ------------------------------------------------------------------
    ttl_a = 0.50
    ttl_b = 0.50 + 1.0 / 60.0
    f1_o = _rot_bolt(old, 720, 540, 360, 270, -30, ttl=ttl_a, start_order=0, ghost_strength=0.50)
    f2_o = _rot_bolt(old, 720, 540, 360, 270, +30, ttl=ttl_b, start_order=1, ghost_strength=0.50)
    f1_n = _rot_bolt(new, 720, 540, 360, 270, -30, ttl=ttl_a, start_order=0, ghost_strength=0.50)
    f2_n = _rot_bolt(new, 720, 540, 360, 270, +30, ttl=ttl_b, start_order=1, ghost_strength=0.50)
    im_1f_o, _ = old.paint_overlap(floor, [f1_o, f2_o])
    im_1f_n, st_1f = new.paint_overlap(floor, [f1_n, f2_n])
    diff_1f = int(np.count_nonzero(np.any(im_1f_o != im_1f_n, axis=-1)))
    fr_a, fr_b = new.landing_frame_60hz(f1_n), new.landing_frame_60hz(f2_n)
    rec("MUST_FAIL_one_frame_apart_not_grouped", "must_fail",
        fr_a != fr_b and st_1f["bolt_tie_groups"] == 0 and diff_1f == 0,
        f"frames=({fr_a},{fr_b}), tie_groups={st_1f['bolt_tie_groups']}, diff_vs_364a16e5={diff_1f}")

    # ------------------------------------------------------------------
    # 8. E4: Wall-cut Bolt tip — crop after painting (0 dark cap px at wall)
    # ------------------------------------------------------------------
    x_wall = 390
    wall_mask = np.zeros((540, 720), dtype=bool)
    wall_mask[:, x_wall:] = True
    # Horizontal Bolt from left across x_wall, lit past x_wall
    b_uncropped = new.build_honest_layers(
        "FX6-1", 1, 720, 540, 360, 270, ppl=96.4,
        bolt_progress=0.80, ghost_strength=0.50,
    )
    im_e4, _, _, _ = new.paint_single(floor, b_uncropped, wall_mask=wall_mask)
    dark_col = new.rgb(new.PALETTES["default"][0])
    pale_col = new.rgb(new.PALETTES["default"][1])
    raw_lit = np.asarray(b_uncropped.bolt_lit, dtype=bool)
    # At the wall-cut face (x = x_wall - 1, inside raw_lit's y span): must be pale, 0 dark cap px!
    ys_lit_at_wall = np.nonzero(raw_lit[:, x_wall - 1])[0]
    y_min, y_max = int(ys_lit_at_wall.min()), int(ys_lit_at_wall.max())
    cap_dark_e4 = int(np.count_nonzero(np.all(im_e4[y_min:y_max + 1, x_wall - 1] == dark_col, axis=-1)))
    cap_pale_e4 = int(np.count_nonzero(np.all(im_e4[y_min:y_max + 1, x_wall - 1] == pale_col, axis=-1)))
    # Top and bottom surround right up to x_wall - 1 must be present!
    top_sur_e4 = int(np.count_nonzero(np.all(im_e4[y_min - 2:y_min, x_wall - 1] == dark_col, axis=-1)))
    bot_sur_e4 = int(np.count_nonzero(np.all(im_e4[y_max + 1:y_max + 3, x_wall - 1] == dark_col, axis=-1)))
    wall_clean = int(np.count_nonzero(np.any(im_e4[wall_mask] != floor[wall_mask], axis=-1)))
    # Must-fail contrast: crop bolt_lit BEFORE painting -> puts a dark cap at x_wall - 1
    b_wrong = new.MarkLayers(
        mark="FX6-1", card_mask=b_uncropped.card_mask, footprint=b_uncropped.footprint,
        bolt_lit=(raw_lit & ~wall_mask), bolt_rest=b_uncropped.bolt_rest,
        harmful=True, palette="default", progress=b_uncropped.progress,
        ghost_strength=0.50, lit_strength=1.0, mode="honest", ppl=96.4,
    )
    im_e4_wrong, _, _, _ = new.paint_single(floor, b_wrong)
    # In wrong version, x = x_wall gets a dark cap (just outside clipped lit)!
    wrong_cap_dark = int(np.count_nonzero(np.all(im_e4_wrong[y_min:y_max + 1, x_wall] == dark_col, axis=-1)))
    e4_ok = (cap_dark_e4 == 0 and cap_pale_e4 == (y_max - y_min + 1)
             and top_sur_e4 == 2 and bot_sur_e4 == 2 and wall_clean == 0 and wrong_cap_dark > 0)
    rec("E4_wall_cut_tip_no_cap", "E4", e4_ok,
        f"wall_face_dark_cap={cap_dark_e4}, wall_face_pale={cap_pale_e4}/{y_max - y_min + 1}, "
        f"side_surround=(top:{top_sur_e4},bot:{bot_sur_e4}), wall_spill={wall_clean}, "
        f"wrong_crop_before_paint_cap_px={wrong_cap_dark}")

    all_pass = all(r["pass"] for r in rows)
    return all_pass, rows


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ok, rows = run_all()
    tsv_lines = ["id\tgroup\tpass\tdetail"]
    for r in rows:
        tsv_lines.append(f"{r['id']}\t{r['group']}\t{'PASS' if r['pass'] else 'FAIL'}\t{r['detail']}")
    (OUT_DIR / "E3-TOOL-PROOF.tsv").write_text("\n".join(tsv_lines) + "\n")

    summary = {
        "all_pass": ok,
        "old_tool": str(OLD_PATH.relative_to(ROOT)),
        "old_sha256": _sha256(OLD_PATH),
        "new_tool": str(NEW_PATH.relative_to(ROOT)),
        "new_sha256": _sha256(NEW_PATH),
        "tests": rows,
    }
    (OUT_DIR / "E3-TOOL-PROOF.json").write_text(json.dumps(summary, indent=2) + "\n")
    for r in rows:
        print(f"[{'PASS' if r['pass'] else 'FAIL'}] {r['id']}: {r['detail']}")
    print(f"ALL_PASS={ok} ({sum(1 for r in rows if r['pass'])}/{len(rows)})")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
