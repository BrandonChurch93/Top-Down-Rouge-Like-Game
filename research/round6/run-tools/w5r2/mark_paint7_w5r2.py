#!/usr/bin/env python3
"""Round 7 honest floor-mark painter (M1 points 1 to 6, LR333, BD1 to BD4, LR458).

Standalone tool under r6/tools/mark_paint7.py (does not edit game/).
Depends only on Python 3 stdlib, numpy, opencv-python (cv2), and Pillow (PIL).

Every number from MARKS-ORDER-ref-chat.md (commit 38d9242) is a named setting below:
  PPL                       = 96.4   # px per L (RULING.md, M1.1)
  rider_hurt_radius_L       = 0.32   # L (RULING.md point 3)
  clearance_pad_L           = 0.15   # L, minimum 0.125 L (RULING.md point 4)
  mark_paint_outset_L       = 0.47   # L = 0.32 + 0.15 (45.308 px at 96.4 px/L; M1.1)
  cone_front_inset_L        = 0.17   # L short of far rim (M1.2, BD3)
  bolt_track_ghost_strength = 0.35   # faint unlit stretch on every land until Board C4 (M1.3, BD1)
  bolt_track_lit_strength   = 1.00   # lit stretch from shooter to travelling tip (M1.3, BD1)
  shot_flight_height_L      = 0.38   # L lifted above ground shadow (M1.6, LR333 point 7)
  mark_overlap_paint        = "union"          # BD4.8
  mark_overlap_inner_line   = "pale"           # BD4.8
  mark_draw_order           = "soonest_on_top" # BD4.8
  overlap_pale_line_px      = 3                # M1.4 (same as LIGHT_PX today; moving setting)

Old card-size paint remains callable via mode="card" (required for M1 proof must-fail
and automatically selected for slow-only areas and harmless cues under M1 point 5).

CLI:
  python3 r6/tools/mark_paint7.py paint --mark FX8-1 --stage 1 --floor floor.png --out out.png
  python3 r6/tools/mark_paint7.py paint --mark FX8-1 --stage 1 --floor floor.png --mode card --out old.png
  python3 r6/tools/mark_paint7.py proof --helper-root r6/pp/in/repo_38d9242/tree/research/round7/reports/g23_ladder_sheet_builder --out r6/out/m1_proof
"""
from __future__ import annotations

import argparse
import json
import math
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Dict, Iterable, List, Optional, Sequence, Tuple

import cv2
import numpy as np
from PIL import Image, ImageDraw

# ---------------------------------------------------------------------------
# Named settings from MARKS-ORDER-ref-chat.md, RULING.md, RULING-BOARDS-2/3, RULING-D
# ---------------------------------------------------------------------------
PPL: float = 96.4

# M1 point 1 / LR333 points 3-4
rider_hurt_radius_L: float = 0.32
clearance_pad_min_L: float = 0.125
clearance_pad_L: float = 0.15
mark_paint_outset_L: float = round(rider_hurt_radius_L + clearance_pad_L, 6)  # 0.47 L

# M1 point 2 / BD3
cone_front_inset_L: float = 0.17

# M1 point 3 / BD1 / BD9 (PP_mail_0458PM_Nov30.md: 0.50 on LA1..LA4, LA6..LA8; 0.65 on LA5; BD6 table withdrawn)
bolt_track_ghost_strength: Dict[str, float] = {
    "LA1": 0.50,
    "LA2": 0.50,
    "LA3": 0.50,
    "LA4": 0.50,
    "LA5": 0.65,
    "LA6": 0.50,
    "LA7": 0.50,
    "LA8": 0.50,
}
bolt_track_ghost_strength_default: float = 0.50
BD6_GHOST_STRENGTH_WITHDRAWN: Dict[str, float] = {
    "LA1": 0.34,
    "LA2": 0.24,
    "LA3": 0.30,
    "LA4": 0.50,
    "LA5": 0.50,
    "LA6": 0.22,
    "LA7": 0.28,
    "LA8": 0.50,
}
bolt_track_lit_strength: float = 1.0

# P8-E1 (RULING-PART8.md): named surround widths in L (whole px on a still, never under 2 px).
# Neutral palette policy: a Bolt in the neutral palette is painted without the dark surround.
bolt_lit_surround: bool = True
bolt_lit_surround_L: float = 0.025  # 2 px at 80 and 96.4 px/L
cone_arc_surround_L: float = 0.031  # 3 px (7x7 ellipse) at 96.4 px/L

# P8-E3 (RULING-PART8.md): Bolt tracks landing on the same 60 Hz simulation frame paint as one group.
bolt_tie_paint: str = "grouped"  # not a player's option ("grouped" or "per_mark" for regression compare)
SIM_HZ: float = 60.0
BOLT_MARKS = {"FX6-1", "FX8-5", "FX8-6"}

# WD2 / WD2a (RULING-WIDTHS.md, origin main 588d83e6): mark preview state start values.
mark_state: str = "live"  # "live" or "preview"
VALID_MARK_STATES: Tuple[str, ...] = ("live", "preview")
mark_preview_dash_L: float = 0.30   # 28.9 px at 96.4 px/L
mark_preview_gap_L: float = 0.20    # 19.3 px at 96.4 px/L
mark_preview_close_s: float = 0.15  # dashes close into full edge over 0.15 s; nothing flashes


def bolt_lit_surround_px(ppl: float = PPL) -> int:
    """P8-E1 surround radius in px: bolt_lit_surround_L (0.025 L), whole px, never under 2 px."""
    return max(2, int(round(bolt_lit_surround_L * float(ppl))))


def cone_arc_surround_px(ppl: float = PPL) -> int:
    """P8-E1 cone/front arc surround radius in px: cone_arc_surround_L (0.031 L), whole px, never under 2 px."""
    return max(2, int(round(cone_arc_surround_L * float(ppl))))

# M1 point 4 / BD4 (second ruling: stacked with wash cap 2; union kept callable for must-fail)
mark_overlap_paint: str = "stacked"
mark_overlap_wash_cap: int = 2
mark_overlap_inner_line: str = "pale"  # retired; kept only for union must-fail
mark_draw_order: str = "soonest_on_top"
overlap_pale_line_px: int = 3

# M1 point 6 / LR333 point 7
shot_flight_height_L: float = 0.38

# M2 / M3 / M4 reference constants
hit_depth_min_L: float = 0.15
dodge_clear_min_L: float = 0.40
c1_on_depth_px: float = 15.0
way_out_clear_L: float = 1.16
way_out_damage_damage_L: float = 2.1
way_out_damage_solid_L: float = 1.63
way_out_solid_solid_L: float = 1.16

# Rim and wash constants (carried unchanged from Round 6 mark_paint.py)
DARK_PX: int = 6
LIGHT_PX: int = 3
RIM_PX: int = DARK_PX + LIGHT_PX
STEPS: Tuple[float, float, float] = (0.0, 0.5, 0.9)
PALETTES: Dict[str, Tuple[str, str, str, str]] = {
    "default": ("#240812", "#FF9EB5", "#E63962", "#CD2449"),
    "red_green": ("#0A1633", "#A6E9FF", "#2E86FF", "#1A75FF"),
    "blue_yellow": ("#260904", "#FFD6C2", "#F05024", "#E03A14"),
    "neutral": ("#30343C", "#DEDFDD", "#796A53", "#796A53"),
}

# Round 6 -> Round 6 canonical fixture aliases (matching lay6.py)
MARK_ALIASES: Dict[str, str] = {
    "FX11-1": "FX6-1", "FX11-2": "FX6-2", "FX11-3": "FX6-3",
    "FX11-4": "FX6-4", "FX11-5": "FX6-5", "FX11-6": "FX6-6",
    "FX11-7": "FX6-7", "FX11-8": "FX6-8", "FX11-9": "FX6-9",
    "FX12-1": "FX8-1", "FX12-2": "FX8-2", "FX12-3": "FX8-3",
    "FX12-4": "FX8-4", "FX12-5": "FX8-5", "FX12-6": "FX8-6",
    "FX13-1": "FX9-1", "FX13-2": "FX9-2", "FX13-3": "FX9-3",
    "FX13-4": "FX9-4", "FX13-5": "FX9-5", "FX13-6": "FX9-6",
    "FX14-1": "FX10-1", "FX14-2": "FX10-2", "FX14-3": "FX10-3",
    "FX15-1": "FX9-3 Briar Snags", "FX15-2": "FX9-6 attack entry",
}

# M1 point 5: harmful floor marks grow by mark_paint_outset_L; slow-only & harmless cues stay at card size.
HARMFUL_MARKS = {
    "FX6-1", "FX6-2", "FX6-3", "FX6-4", "FX6-5",
    "FX6-6", "FX6-7", "FX6-8", "FX6-9",
    "FX8-1", "FX8-2", "FX8-3", "FX8-4", "FX8-5", "FX8-6",
}
NON_HARMFUL_MARKS = {
    "FX9-1", "FX9-2", "FX9-3", "FX9-3 Briar Snags", "FX9-4",
    "FX9-5", "FX9-6", "FX9-6 attack entry", "FX10-1", "FX10-2", "FX10-3",
}


def canonical_mark(mark: str) -> str:
    return MARK_ALIASES.get(mark, mark)


def is_harmful(mark: str) -> bool:
    return canonical_mark(mark) in HARMFUL_MARKS


def rgb(hex_color: str) -> np.ndarray:
    return np.array([int(hex_color[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.uint8)


def alpha_blend(dst: np.ndarray, col: np.ndarray, mask: np.ndarray, weight: float = 1.0) -> None:
    if weight == 1.0:
        dst[mask] = col
    elif np.any(mask):
        dst[mask] = np.rint(dst[mask].astype(np.float32) * (1.0 - weight) + col * weight).astype(np.uint8)


def distance_transform(mask: np.ndarray) -> np.ndarray:
    return cv2.distanceTransform(np.uint8(mask), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)


def validate_settings(
    outset_L: float = mark_paint_outset_L,
    pad_L: float = clearance_pad_L,
) -> None:
    if pad_L < clearance_pad_min_L - 1e-9:
        raise ValueError(f"clearance_pad_L ({pad_L}) may not be below {clearance_pad_min_L} L (LR333 point 4)")
    if outset_L < 0.0:
        raise ValueError(f"mark_paint_outset_L ({outset_L}) must be non-negative")


def rgb_to_lab_lstar(rgb_u8: np.ndarray) -> np.ndarray:
    """Exact sRGB (D65) uint8 -> CIE L* (0..100), matching honest_paint_3/hp3.lab."""
    srgb = np.asarray(rgb_u8, dtype=np.float64) / 255.0
    lin = np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)
    # D65 luminance Y
    y = 0.2126729 * lin[..., 0] + 0.7151522 * lin[..., 1] + 0.0721750 * lin[..., 2]
    eps = 216.0 / 24389.0
    kap = 24389.0 / 27.0
    fy = np.where(y > eps, np.cbrt(y), (kap * y + 16.0) / 116.0)
    return 116.0 * fy - 16.0


def bd1_ghost_strength_for_floor(
    floor_rgb: np.ndarray,
    *,
    track_mask: Optional[np.ndarray] = None,
    core_mask: Optional[np.ndarray] = None,
    palette: str = "default",
    progress: float = 0.0,
    target_dL: float = 8.0,
    cap: float = 0.50,
) -> Tuple[float, Dict[str, float]]:
    """BD1 rule for any floor not in the LA1..LA8 table.

    Measures 'the wash beside it' at the first frame (progress=0.0, wash weight 0.25):
      - When track_mask and core_mask are supplied (full mark layout):
          track  = track_mask & core_mask
          beside = core_mask & ~track_mask & (distance_transform(~track_mask) <= 6.0)
          (the 6 px band of painted wash on either side of the faint track inside the core,
           excluding rims and lit stretch, matching boards3.track_measure).
      - When only a floor_rgb crop is supplied (no explicit masks):
          wash   = alpha_blend(floor_rgb, fill_col, 0.25) over all floor pixels
          track  = alpha_blend(wash, pale_col, s) over the same floor pixels
          beside = wash over the same floor pixels.
    Returns (strength_to_0p01, metrics_dict) where strength in [0.01..cap] minimizes
    |mean(L*(track)) - mean(L*(beside)) - target_dL| (never above cap, tie -> lower strength).
    """
    _, p_col, f_col, _ = map(rgb, PALETTES[palette])
    wash_w = 0.25 + 0.10 * float(np.clip(progress, 0.0, 1.0))
    fl = np.asarray(floor_rgb, dtype=np.uint8)
    wash_img = fl.copy()
    all_mask = np.ones(fl.shape[:2], dtype=bool)
    alpha_blend(wash_img, f_col, all_mask, wash_w)

    if track_mask is not None and core_mask is not None:
        t_m = np.asarray(track_mask, dtype=bool) & np.asarray(core_mask, dtype=bool)
        b_m = np.asarray(core_mask, dtype=bool) & ~t_m & (distance_transform(~t_m) <= 6.0)
        if not np.any(t_m) or not np.any(b_m):
            t_m = all_mask
            b_m = all_mask
    else:
        t_m = all_mask
        b_m = all_mask

    wash_track_px = wash_img[t_m]
    beside_L = float(rgb_to_lab_lstar(wash_img[b_m]).mean())

    def eval_s(s: float) -> Tuple[float, float]:
        blended = np.rint(wash_track_px.astype(np.float32) * (1.0 - s) + p_col.astype(np.float32) * s).astype(np.uint8)
        tr_L = float(rgb_to_lab_lstar(blended).mean())
        return tr_L - beside_L, tr_L

    max_h = max(1, int(round(cap * 100)))
    dl_cap, tr_cap = eval_s(max_h / 100.0)
    if dl_cap < target_dL:
        return round(max_h / 100.0, 2), {
            "dL": round(dl_cap, 2), "track_L": round(tr_cap, 2),
            "beside_L": round(beside_L, 2), "held_by_cap": 1.0,
        }

    lo, hi = 1, max_h
    cache: Dict[int, Tuple[float, float]] = {max_h: (dl_cap, tr_cap)}
    def get_h(k: int) -> Tuple[float, float]:
        if k not in cache:
            cache[k] = eval_s(k / 100.0)
        return cache[k]

    while hi - lo > 1:
        mid = (lo + hi) // 2
        if get_h(mid)[0] >= target_dL:
            hi = mid
        else:
            lo = mid
    cands = [c for c in (lo - 1, lo, hi, hi + 1) if 1 <= c <= max_h]
    best = min(cands, key=lambda c: (abs(get_h(c)[0] - target_dL), c))
    best_dl, best_tr = get_h(best)
    return round(best / 100.0, 2), {
        "dL": round(best_dl, 2), "track_L": round(best_tr, 2),
        "beside_L": round(beside_L, 2), "held_by_cap": 0.0,
    }


def resolve_ghost_strength(
    land: Optional[str] = None,
    floor_rgb: Optional[np.ndarray] = None,
    *,
    ghost_strength: Optional[float] = None,
    palette: str = "default",
) -> float:
    """Resolve bolt_track_ghost_strength: explicit override > LA1..LA8 table > BD1 rule on floor > LA1 default."""
    if ghost_strength is not None:
        return float(ghost_strength)
    if land is not None:
        key = str(land).strip().upper()
        if key in bolt_track_ghost_strength:
            return float(bolt_track_ghost_strength[key])
    if floor_rgb is not None:
        s, _ = bd1_ghost_strength_for_floor(floor_rgb, palette=palette)
        return float(s)
    return float(bolt_track_ghost_strength_default)


def grow_footprint(
    card_mask: np.ndarray,
    outset_L: float = mark_paint_outset_L,
    ppl: float = PPL,
    wall_mask: Optional[np.ndarray] = None,
) -> np.ndarray:
    """M1 point 1: true Euclidean offset with round corners; holes/safe wedges shrink; walls clip after growing."""
    card = np.asarray(card_mask, dtype=bool)
    if outset_L <= 0.0:
        fp = card.copy()
    else:
        out_px = outset_L * ppl
        fp = distance_transform(~card) <= (out_px + 0.5)
    if wall_mask is not None:
        fp = fp & ~np.asarray(wall_mask, dtype=bool)
    return fp


def project_floor_to_screen(
    layer: np.ndarray,
    out_size: Tuple[int, int],
    anchor_screen: Tuple[float, float],
    anchor_floor: Tuple[float, float],
    *,
    squash: float = 1.0,
    heading_deg: float = 0.0,
) -> np.ndarray:
    """Project a single mark mask/label layer from unsquashed floor space to screen space.

    Matches r6/tools/ground6.py lines 69-86 exactly:
      - Mark mask layers ONLY are projected (the screen floor RGB image is never squashed).
      - Resampling: PIL Image.Transform.AFFINE with Image.Resampling.NEAREST.
      - Row/column mapping about anchor_screen = (cx, cy) and anchor_floor = (ox, oy):
          angle = radians(heading_deg), ca = cos(angle), sa = sin(angle)
          sx, sy = ca, sa / squash
          tx, ty = -sa, ca / squash
          x_floor = ox + sx * (x_screen - cx) + sy * (y_screen - cy)
          y_floor = oy + tx * (x_screen - cx) + ty * (y_screen - cy)
        When heading_deg == 0 (AT184 bolt, AT185 lane):
          x_floor = ox + (x_screen - cx)
          y_floor = oy + (y_screen - cy) / squash
        about anchor row y_screen = cy (APEX[1]=570 for AT183, LINE_Y=440 for AT184, LANE_Y=553 for AT185).
    """
    if not (math.isfinite(squash) and squash > 0):
        raise ValueError(f"squash must be positive finite, got {squash}")
    w, h = int(out_size[0]), int(out_size[1])
    cx, cy = float(anchor_screen[0]), float(anchor_screen[1])
    ox, oy = float(anchor_floor[0]), float(anchor_floor[1])
    ang = math.radians(heading_deg)
    ca, sa = math.cos(ang), math.sin(ang)
    sx, sy = ca, sa / squash
    tx, ty = -sa, ca / squash
    coeff = (sx, sy, ox - sx * cx - sy * cy, tx, ty, oy - tx * cx - ty * cy)
    is_bool = (layer.dtype == bool)
    arr_u8 = (layer.astype(np.uint8) * 255) if is_bool else np.asarray(layer, dtype=np.uint8)
    im = Image.fromarray(arr_u8, mode="L")
    proj = im.transform((w, h), Image.Transform.AFFINE, coeff, Image.Resampling.NEAREST)
    out_u8 = np.asarray(proj, dtype=np.uint8)
    return (out_u8 > 127) if is_bool else out_u8


def grow_footprint_squashed(
    card_floor: np.ndarray,
    out_size: Tuple[int, int],
    anchor_screen: Tuple[float, float],
    anchor_floor: Tuple[float, float],
    *,
    ppl: float,
    squash: float,
    heading_deg: float = 0.0,
    outset_L: float = mark_paint_outset_L,
    wall_mask: Optional[np.ndarray] = None,
) -> Tuple[np.ndarray, np.ndarray]:
    """Grow card_floor by outset_L in unsquashed floor space at `ppl` px/L, then project to screen space.

    Returns (footprint_screen_bool, footprint_floor_bool).
    Wall clipping (if wall_mask in screen space is supplied) is applied AFTER grow and projection.
    """
    fp_floor = grow_footprint(card_floor, outset_L=outset_L, ppl=ppl, wall_mask=None)
    fp_screen = project_floor_to_screen(
        fp_floor, out_size, anchor_screen, anchor_floor, squash=squash, heading_deg=heading_deg
    )
    if wall_mask is not None:
        fp_screen = fp_screen & ~np.asarray(wall_mask, dtype=bool)
    return fp_screen, fp_floor


def shot_flight_offset_px(height_L: float = shot_flight_height_L, ppl: float = PPL) -> float:
    """M1 point 6: upward screen-y lift (px) of a shot in flight above its ground shadow."""
    return float(height_L * ppl)


def draw_shot_in_flight(
    img: np.ndarray,
    ground_xy: Tuple[float, float],
    draw_shadow_fn: Optional[Callable[[np.ndarray, Tuple[float, float]], None]] = None,
    draw_shot_fn: Optional[Callable[[np.ndarray, Tuple[float, float]], None]] = None,
    height_L: float = shot_flight_height_L,
    ppl: float = PPL,
) -> Tuple[float, float]:
    """M1 point 6: draw ground shadow at ground_xy, then draw lifted shot at (x, y - shot_flight_height_L * ppl)."""
    gx, gy = float(ground_xy[0]), float(ground_xy[1])
    lifted = (gx, gy - shot_flight_offset_px(height_L, ppl))
    if draw_shadow_fn is not None:
        draw_shadow_fn(img, (gx, gy))
    if draw_shot_fn is not None:
        draw_shot_fn(img, lifted)
    return lifted


def signed_depth_px(mask: np.ndarray, point_xy: Tuple[float, float]) -> float:
    """Signed distance (+ inside, - outside) in px from pixel-centre point_xy to mask boundary."""
    m = np.asarray(mask, dtype=bool)
    x, y = int(round(point_xy[0])), int(round(point_xy[1]))
    if m[y, x]:
        return float(distance_transform(m)[y, x] - 0.5)
    return -float(distance_transform(~m)[y, x] - 0.5)


class Shapes:
    """World-space recipe drawer at fixed ppl (96.4 px/L), matching Round 6 mark_paint.Shapes."""

    def __init__(self, w: int, h: int, x: Optional[int] = None, y: Optional[int] = None, ppl: float = PPL):
        self.size = (w, h)
        self.ppl = ppl
        self.x = w // 2 if x is None else x
        self.y = h // 2 if y is None else y
        self.mask = Image.new("L", self.size)
        self.tick = Image.new("L", self.size)
        self.decor = Image.new("L", self.size)
        self.bolt_lit = Image.new("L", self.size)
        self.bolt_rest = Image.new("L", self.size)
        self.material: Optional[str] = None
        self.md = ImageDraw.Draw(self.mask)
        self.td = ImageDraw.Draw(self.tick)
        self.dd = ImageDraw.Draw(self.decor)
        self.bld = ImageDraw.Draw(self.bolt_lit)
        self.brd = ImageDraw.Draw(self.bolt_rest)

    def xy(self, p: Tuple[float, float]) -> Tuple[float, float]:
        return self.x + p[0] * self.ppl, self.y + p[1] * self.ppl

    def poly(self, points: Sequence[Tuple[float, float]], layer=None, ink: int = 255) -> None:
        (layer or self.md).polygon([self.xy(p) for p in points], fill=ink)

    def rect(self, x0: float, y0: float, x1: float, y1: float, layer=None, ink: int = 255) -> None:
        (layer or self.md).rectangle([self.xy((x0, y0)), self.xy((x1, y1))], fill=ink)

    def line(self, points: Sequence[Tuple[float, float]], px: float, layer=None, ink: int = 255) -> None:
        (layer or self.md).line([self.xy(p) for p in points], fill=ink, width=round(px), joint="curve")

    def disk(self, r: float, x: float = 0.0, y: float = 0.0, layer=None, ink: int = 255) -> None:
        (layer or self.md).ellipse([self.xy((x - r, y - r)), self.xy((x + r, y + r))], fill=ink)

    @staticmethod
    def radius(r: float, deg: float) -> Tuple[float, float]:
        rad = np.deg2rad(deg)
        return float(r * np.cos(rad)), float(r * np.sin(rad))

    def arc(self, r: float, a: float, b: float, px: float, layer=None, ink: int = 255) -> None:
        (layer or self.md).arc([self.xy((-r, -r)), self.xy((r, r))], start=a, end=b, fill=ink, width=round(px))

    def sector(self, r: float, a: float, b: float, inner: float = 0.0, layer=None, ink: int = 255) -> None:
        t = np.linspace(a, b, max(10, math.ceil(abs(b - a) * 2)))
        points = [self.radius(r, deg) for deg in t]
        points += [self.radius(inner, deg) for deg in reversed(t)] if inner else [(0.0, 0.0)]
        self.poly(points, layer, ink)

    def chevron(self, x: float, y: float, s: float = 0.14, layer=None) -> None:
        self.line([(x - s * 0.65, y - s), (x + s * 0.55, y), (x - s * 0.65, y + s)], LIGHT_PX, layer or self.td)

    def course(self, points: Sequence[Tuple[float, float]], depth: float, layer=None, ink: int = 255) -> None:
        self.line(points, depth * self.ppl, layer=layer, ink=ink)
        r = depth / 2.0
        for x, y in points:
            self.disk(r, x, y, layer=layer, ink=ink)


def _pick(card: Optional[Dict[str, float]], keys: Sequence[str], default: float) -> float:
    if not card:
        return default
    for k in keys:
        if k in card and card[k] is not None:
            return float(card[k])
    return default


def _card_dims(mark: str, card: Optional[Dict[str, float]]) -> Dict[str, float]:
    """Resolve card dimensions in L from an optional card-size dict, defaulting to Round 6 fixture sizes."""
    mark = canonical_mark(mark)
    if mark in ("FX6-1", "FX8-5", "FX8-6"):
        return {
            "length": _pick(card, ("length", "length_L", "chord", "chord_L", "reach", "reach_L"), 5.0),
            "depth": _pick(card, ("width", "width_L", "depth", "depth_L", "diameter", "diameter_L"), 0.22),
            "bend": _pick(card, ("bend", "bend_L"), 1.0 if mark == "FX8-6" else 0.0),
        }
    if mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        dlen, ddep = (3.20, 0.75) if mark in ("FX6-2", "FX6-3") else (8.0, 1.40)
        return {
            "length": _pick(card, ("length", "length_L", "reach", "reach_L"), dlen),
            "depth": _pick(card, ("width", "width_L", "depth", "depth_L"), ddep),
        }
    if mark in ("FX6-6", "FX6-7"):
        r = _pick(card, ("radius", "radius_L", "outer_radius", "outer_radius_L"), 1.35)
        if card and ("diameter" in card or "diameter_L" in card) and not any(k in card for k in ("radius", "radius_L")):
            r = _pick(card, ("diameter", "diameter_L"), 2.70) / 2.0
        return {"radius": r}
    if mark in ("FX6-8", "FX6-9"):
        return {
            "outer": _pick(card, ("outer", "outer_radius", "outer_radius_L", "outer_L", "radius", "radius_L"), 6.0),
            "inner": _pick(card, ("inner", "inner_radius", "inner_radius_L", "inner_L"), 1.0),
            "a": _pick(card, ("a", "start_deg", "a_deg"), 305.0),
            "b": _pick(card, ("b", "end_deg", "b_deg"), 595.0),
        }
    if mark == "FX8-1":
        reach = _pick(card, ("reach", "reach_L", "radius", "radius_L", "length", "length_L"), 0.75)
        angle = _pick(card, ("angle_deg", "fan_deg", "arc_deg"), 55.0)
        if card and "half_angle_deg" in card and not any(k in card for k in ("angle_deg", "fan_deg", "arc_deg")):
            angle = 2.0 * float(card["half_angle_deg"])
        return {"reach": reach, "half_angle": angle / 2.0}
    if mark in ("FX8-2", "FX8-3"):
        dw, dh = (0.80, 0.62) if mark == "FX8-2" else (1.90, 0.65)
        w_L = _pick(card, ("length", "length_L", "w", "w_L"), dw)
        h_L = _pick(card, ("width", "width_L", "depth", "depth_L", "h", "h_L"), dh)
        return {"halfw": w_L / 2.0, "halfh": h_L / 2.0}
    if mark == "FX8-4":
        r = _pick(card, ("radius", "radius_L"), 0.60)
        if card and ("diameter" in card or "diameter_L" in card) and not any(k in card for k in ("radius", "radius_L")):
            r = _pick(card, ("diameter", "diameter_L"), 1.20) / 2.0
        return {"radius": r}
    return {}


def build_card_fixture(
    mark: str,
    stage: int,
    w: int,
    h: int,
    cx: int,
    cy: int,
    ppl: float = PPL,
    card: Optional[Dict[str, float]] = None,
) -> Shapes:
    """Old card-size fixture builder (bit-compatible with Round 6 mark_paint.fixture when card is None)."""
    mark = canonical_mark(mark)
    dims = _card_dims(mark, card)
    s = Shapes(w, h, cx, cy, ppl=ppl)
    if mark == "FX8-4" and stage == 3:
        return s
    t = STEPS[stage]
    f = 0.10 + 0.80 * t
    p = LIGHT_PX
    if mark in ("FX6-1", "FX8-5", "FX8-6"):
        curved = mark == "FX8-6"
        length, depth, bend = dims["length"], dims["depth"], dims["bend"]
        y = (lambda q: -bend * math.sin(math.pi * q)) if curved else (lambda q: 0.0)
        a, b = (max(0.0, f - 0.26), f) if mark == "FX6-1" else (0.0, 1.0)
        s.course([(length * (q - 0.50), y(q)) for q in np.linspace(a, b, 100)], depth)
        s.line([(length * (f - 0.50) - 0.08, y(f)), (length * (f - 0.50) + 0.08, y(f))], p, s.td)
    elif mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        length, depth = dims["length"], dims["depth"]
        x = length * (f - 0.5)
        half = depth / 2.0
        s.rect(-length / 2.0, -half, length / 2.0, half)
        if mark in ("FX6-2", "FX6-4"):
            s.chevron(x, 0.0, min(0.24, half - 0.12))
            s.chevron(x - 0.24, 0.0, min(0.24, half - 0.12))
        else:
            s.rect(-length / 2.0 + 0.1, -half + 0.12, x, half - 0.12, s.dd, 1)
            s.line([(x, -half + 0.10), (x, half - 0.10)], p, s.td)
    elif mark in ("FX6-6", "FX6-7"):
        rad = dims["radius"]
        scale = rad / 1.35
        s.disk(rad)
        if mark == "FX6-6":
            s.arc(1.11 * scale, 259, 281, p, s.td)
            angle = 270 + 360 * t
            for da in (-17, 0, 17):
                s.line([s.radius(0.89 * scale, angle + da), s.radius(1.18 * scale, angle + da)], p, s.td)
        else:
            r = (0.17 + 1.10 * f) * scale
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)
    elif mark in ("FX6-8", "FX6-9"):
        outer, inner = dims["outer"], dims["inner"]
        a0, b0 = float(dims["a"]), float(dims["b"])
        s.sector(outer, a0, b0, inner)
        r = inner + 0.18 + (outer - inner - 0.36) * f
        if mark == "FX6-8":
            for a in range(int(round(a0)) + 12, int(round(b0)), 24):
                s.line([s.radius(r - 0.16, a), s.radius(r + 0.16, a)], p, s.td)
        else:
            s.sector(r, a0, b0, inner, s.dd, 1)
            s.arc(r, a0, b0, p, s.td)
    elif mark == "FX8-1":
        reach, ha = dims["reach"], dims["half_angle"]
        s.x -= round((reach / 2.0) * ppl)
        s.sector(reach, -ha, ha)
        s.arc((0.25 + 0.46 * f) * (reach / 0.75), -(ha - 1.5), ha - 1.5, p, s.td)
    elif mark in ("FX8-2", "FX8-3"):
        halfw, halfh = dims["halfw"], dims["halfh"]
        s.rect(-halfw, -halfh, halfw, halfh)
        if mark == "FX8-2":
            offset = (halfh - 0.11) * (1.0 - 0.94 * t)
            for direction in (-1, 1):
                s.line([(-halfw + 0.11, offset * direction), (halfw - 0.11, offset * direction)], p, s.td)
        else:
            sx = halfw / 0.95
            shift = (-0.83 + 1.65 * f) * sx
            s.line([(-0.86 * sx, 0.0), (-0.61 * sx, -0.10), (-0.34 * sx, 0.11), (-0.05 * sx, -0.07),
                    (0.20 * sx, 0.06), (0.53 * sx, -0.09), (0.81 * sx, 0.03)], 3, s.dd, 1)
            s.line([(shift - 0.05, 0.09), (shift + 0.04, -0.10)], p, s.td)
    elif mark == "FX8-4":
        rad = dims["radius"]
        s.disk(rad)
        for x in np.arange(-rad - 0.4, rad + 0.45, 0.18):
            s.line([(x - 0.39, rad + 0.01), (x + 0.39, -(rad + 0.01))], 5, s.dd, 1)
        s.arc(0.44 / 0.60 * rad, 270, 270 + 360 * (1.0 - t), p, s.td)
    elif mark in ("FX9-1", "FX10-1"):
        rad = 6.0 if mark == "FX9-1" else 8.0
        if mark == "FX10-1" and stage == 2:
            s.material = "#55B9CD"
            for a in (11, 36, 61, 84, 114, 142, 169, 216, 245, 270, 316, 342):
                x, y = s.radius(rad - 0.18 - (a % 4) * 0.10, a)
                s.poly([(x, y - 0.19), (x + 0.165, y), (x, y + 0.19), (x - 0.165, y)])
                s.poly([(x, y - 0.11), (x + 0.1, y), (x, y + 0.06), (x - 0.07, y)], s.dd, 2)
        else:
            s.material = "#62584D" if stage == 0 else "#6E644F"
            if mark == "FX10-1" and stage == 1:
                for a in range(0, 360, 30):
                    s.sector(rad + 0.40, a + 1, a + 28, rad)
            else:
                s.disk(rad + 0.40)
                s.disk(rad, ink=0)
            for a in range(0, 360, 12 if stage > 0 else 20):
                s.line([s.radius(rad + 0.10, a), s.radius(rad + 0.32, a)], 4, s.dd, 2)
    elif mark == "FX9-2":
        for a in range(0, 360, 60):
            x, y = s.radius(2.9, a)
            angle = a + 90
            qx, qy = s.radius(0.16, angle)
            for distance in (-0.24, 0.24):
                ox, oy = s.radius(distance, angle)
                s.line([(x + ox - qx, y + oy - qy), (x + ox + qx, y + oy + qy)], 19)
    elif mark == "FX9-3":
        for xd in (-1, 1):
            for yd in (-1, 1):
                pts = [(x * xd, y * yd) for x, y in
                       ((0.43, 0.225), (0.75, 0.225), (0.75, 0.066), (0.56, 0.066),
                        (0.56, 0.087), (0.43, 0.087))]
                s.poly(pts)
    elif mark == "FX9-3 Briar Snags":
        for a in (4, 97, 197, 289):
            s.arc(0.45, a, a + 56, 19)
            x, y = s.radius(0.21, a + 28)
            qx, qy = s.radius(0.37, a + 16)
            s.line([(x, y), (qx, qy)], 19)
        s.material = "#8C754D"
    elif mark == "FX9-4":
        for a in (8, 128, 248):
            s.arc(0.35, a, a + 70, 18)
        s.poly([s.radius(0.36, 37), s.radius(0.265, 44), s.radius(0.36, 51)], ink=0)
    elif mark == "FX9-5":
        for a in range(0, 360, 30):
            s.arc(3.0, a + 5, a + 22, 19)
        s.poly([(-0.36, 0.08), (-0.36, -0.22), (-0.02, -0.22), (-0.02, 0.08), (-0.18, 0.04)])
        s.poly([(0.10, -0.10), (0.10, -0.42), (0.43, -0.42), (0.43, -0.10), (0.27, -0.15)])
    elif mark == "FX10-2":
        for a in (243, 255, 267, 279, 291):
            x, y = s.radius(7.98, a)
            def move(radius, angle):
                qx, qy = s.radius(radius, angle)
                return x + qx, y + qy
            left, right = move(0.26, a - 90), move(0.26, a + 90)
            s.line([move(0.26, a + 136), left, right, move(0.26, a - 136)], 21)
    elif mark in ("FX9-6", "FX10-3", "FX9-6 attack entry"):
        s.rect(-0.37, -0.28, 0.37, 0.28)
        if mark == "FX9-6 attack entry":
            s.line([(-0.14, -0.15), (0.16, 0.0), (-0.14, 0.15)], 6, s.td)
        else:
            s.line([(-0.16, 0.10), (0.0, -0.12), (0.16, 0.10)], 6, s.td)
    else:
        raise ValueError(f"Unknown mark fixture: {mark}")
    return s


@dataclass
class MarkLayers:
    """Geometry and paint layers for one mark on a canvas."""
    mark: str
    card_mask: np.ndarray
    footprint: np.ndarray
    motion: Optional[np.ndarray] = None
    markings: Optional[np.ndarray] = None
    bolt_lit: Optional[np.ndarray] = None
    bolt_rest: Optional[np.ndarray] = None
    material: Optional[str] = None
    harmful: bool = True
    palette: str = "default"
    progress: float = 0.5
    ghost_strength: float = bolt_track_ghost_strength_default
    lit_strength: float = bolt_track_lit_strength
    time_to_land: float = 1.0
    start_order: int = 0
    mode: str = "honest"
    ppl: float = PPL
    land_frame: Optional[int] = None
    mark_state: str = "live"  # WD2: "live" or "preview"
    preview_ticks: Optional[np.ndarray] = None  # uint8: 1=dark outer, 2=pale inner (hollow ticks)
    preview_dash_L: Optional[float] = None
    preview_gap_L: Optional[float] = None
    time_since_strike_s: float = 0.0  # WD2a point 4: elapsed seconds since earlier beat struck (0.0 .. 0.15)
    preview_wash_alpha: float = 0.0  # must stay 0.0 in preview (non-zero is refused)
    preview_corners: Optional[Sequence[Tuple[float, float]]] = None  # optional explicit corner (x, y) list
    metadata: Dict[str, object] = field(default_factory=dict)


def is_bolt_mark(m: MarkLayers) -> bool:
    """True when m is a Bolt track (FX6-1, FX8-5, FX8-6, or carries bolt_lit / bolt_rest layers)."""
    return (
        canonical_mark(m.mark) in BOLT_MARKS
        or m.bolt_lit is not None
        or m.bolt_rest is not None
    )


def landing_frame_60hz(m: MarkLayers, sim_hz: float = SIM_HZ) -> int:
    """Simulation frame (60 Hz) on which the mark's shot leaves / lands."""
    if m.land_frame is not None:
        return int(m.land_frame)
    return int(round(float(m.time_to_land) * float(sim_hz)))


def _build_layers_from_mask(
    mark: str,
    stage: int,
    card_mask: np.ndarray,
    *,
    mode: str,
    ppl: float,
    outset_L: float,
    cone_inset_L: float,
    ghost_strength: float,
    lit_strength: float,
    wall_mask: Optional[np.ndarray],
    palette: str,
    time_to_land: float,
    start_order: int,
    bolt_progress: Optional[float],
) -> MarkLayers:
    """Build M1 layers directly from a caller-supplied h x w bool card_mask."""
    card_b = np.asarray(card_mask, dtype=bool)
    h, w = card_b.shape
    harmful = is_harmful(mark)
    t = STEPS[stage] if stage < len(STEPS) else 0.0
    f = 0.10 + 0.80 * t
    p = LIGHT_PX

    if mode == "card" or not harmful or not np.any(card_b):
        fp = card_b & ~np.asarray(wall_mask, dtype=bool) if wall_mask is not None else card_b.copy()
        return MarkLayers(
            mark=mark, card_mask=card_b, footprint=fp,
            harmful=harmful, palette=palette, progress=t,
            ghost_strength=ghost_strength, lit_strength=lit_strength,
            time_to_land=time_to_land, start_order=start_order,
            mode="card" if not harmful else mode, ppl=ppl,
        )

    fp = grow_footprint(card_b, outset_L=outset_L, ppl=ppl, wall_mask=wall_mask)
    ys, xs = np.nonzero(fp)
    cys, cxs = np.nonzero(card_b)
    if len(xs) == 0:
        return MarkLayers(
            mark=mark, card_mask=card_b, footprint=fp, harmful=True, palette=palette,
            progress=t, ghost_strength=ghost_strength, lit_strength=lit_strength,
            time_to_land=time_to_land, start_order=start_order, mode="honest",
        )

    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    cx = (x0 + x1) // 2
    cy = (y0 + y1) // 2
    L_fp = (x1 - x0 + 1) / ppl
    h_fp = (y1 - y0 + 1) / (2.0 * ppl)
    s = Shapes(w, h, cx, cy, ppl=ppl)

    if mark in ("FX6-1", "FX8-5", "FX8-6"):
        prog = t if bolt_progress is None else float(np.clip(bolt_progress, 0.0, 1.0))
        cx0, cx1 = int(cxs.min()), int(cxs.max())
        x_split = cx0 + prog * (cx1 - cx0)
        xx = np.arange(w)[None, :]
        bolt_lit_arr = card_b & (xx <= x_split) if prog > 0.0 else np.zeros_like(card_b)
        bolt_rest_arr = card_b & ~bolt_lit_arr
        return MarkLayers(
            mark=mark, card_mask=card_b, footprint=fp,
            motion=None, markings=None,
            bolt_lit=bolt_lit_arr, bolt_rest=bolt_rest_arr, ppl=ppl,
            harmful=True, palette=palette, progress=t,
            ghost_strength=ghost_strength, lit_strength=lit_strength,
            time_to_land=time_to_land, start_order=start_order,
            mode="honest", metadata={"bolt_progress": prog, "from_mask": True},
        )

    if mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        x = L_fp * (f - 0.5)
        if mark in ("FX6-2", "FX6-4"):
            chev_s = min(0.45, max(0.10, h_fp - 0.14))
            s.chevron(x, 0.0, chev_s)
            s.chevron(x - 0.24, 0.0, chev_s)
        else:
            s.rect(-L_fp / 2.0 + 0.10, -h_fp + 0.12, x, h_fp - 0.12, s.dd, 1)
            s.line([(x, -h_fp + 0.10), (x, h_fp - 0.10)], p, s.td)
        tick = np.asarray(s.tick).copy()
        dec = np.asarray(s.decor).copy()
        if mark in ("FX6-3", "FX6-5"):
            dec[distance_transform(fp) <= 0.10 * ppl] = 0
        return MarkLayers(
            mark=mark, card_mask=card_b, footprint=fp, motion=tick, markings=dec,
            harmful=True, palette=palette, progress=t, time_to_land=time_to_land,
            start_order=start_order, mode="honest", metadata={"from_mask": True},
        )

    if mark in ("FX6-6", "FX6-7"):
        R_fp = max(L_fp, 2.0 * h_fp) / 2.0
        if mark == "FX6-6":
            scale = R_fp / 1.35
            s.arc(1.11 * scale, 259, 281, p, s.td)
            angle = 270 + 360 * t
            for da in (-17, 0, 17):
                s.line([s.radius(0.89 * scale, angle + da), s.radius(1.18 * scale, angle + da)], p, s.td)
        else:
            r = (0.17 + 1.10 * f) / 1.35 * R_fp
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)

    elif mark == "FX8-1":
        # Apex at left edge of card mask, far rim at right edge of footprint.
        apex_x = int(cxs.min())
        apex_y = int(round(float(cys.mean())))
        s = Shapes(w, h, apex_x, apex_y, ppl=ppl)
        far_rim_L = (x1 - apex_x) / ppl
        r_max = max(0.10, far_rim_L - cone_inset_L)
        r_arc = r_max if stage == 1 else min(r_max, 0.25 + (r_max - 0.25) * f)
        s.arc(r_arc, -26, 26, p, s.td)

    elif mark in ("FX6-8", "FX6-9"):
        outer_fp = max(L_fp, 2.0 * h_fp) / 2.0
        inner_fp = max(0.05, min(outer_fp * 0.25, 1.0 - outset_L))
        r = inner_fp + 0.18 + max(0.05, outer_fp - inner_fp - 0.36) * f
        if mark == "FX6-8":
            for a in range(317, 591, 24):
                s.line([s.radius(r - 0.16, a), s.radius(r + 0.16, a)], p, s.td)
        else:
            s.sector(r, 305, 595, inner_fp, s.dd, 1)
            s.arc(r, 305, 595, p, s.td)
        tick = np.asarray(s.tick).copy()
        dec = np.asarray(s.decor).copy()
        edge_clip = distance_transform(fp) <= 0.10 * ppl
        dec[edge_clip] = 0
        tick[edge_clip] = 0
        return MarkLayers(
            mark=mark, card_mask=card_b, footprint=fp, motion=tick, markings=dec,
            harmful=True, palette=palette, progress=t, time_to_land=time_to_land,
            start_order=start_order, mode="honest", metadata={"from_mask": True},
        )

    elif mark == "FX8-2":
        offset = max(0.05, h_fp - 0.11) * (1.0 - 0.94 * t)
        for direction in (-1, 1):
            s.line([(-L_fp / 2.0 + 0.11, offset * direction), (L_fp / 2.0 - 0.11, offset * direction)], p, s.td)

    elif mark == "FX8-3":
        scale_x = (L_fp / 2.0) / 0.95
        pts = [(-0.86, 0.0), (-0.61, -0.10), (-0.34, 0.11), (-0.05, -0.07),
               (0.20, 0.06), (0.53, -0.09), (0.81, 0.03)]
        s.line([(px * scale_x, py) for px, py in pts], 3, s.dd, 1)
        shift = (-0.83 + 1.65 * f) * scale_x
        s.line([(shift - 0.05, 0.09), (shift + 0.04, -0.10)], p, s.td)

    elif mark == "FX8-4":
        R_fp = max(L_fp, 2.0 * h_fp) / 2.0
        for x in np.arange(-R_fp - 0.4, R_fp + 0.45, 0.18):
            s.line([(x - 0.55, R_fp + 0.1), (x + 0.55, -R_fp - 0.1)], 5, s.dd, 1)
        s.arc(0.44 / 0.60 * R_fp, 270, 270 + 360 * (1.0 - t), p, s.td)

    return MarkLayers(
        mark=mark, card_mask=card_b, footprint=fp,
        motion=np.asarray(s.tick).copy(), markings=np.asarray(s.decor).copy(),
        harmful=True, palette=palette, progress=t, time_to_land=time_to_land,
        start_order=start_order, mode="honest", metadata={"from_mask": True},
    )


def build_honest_layers(
    mark: str,
    stage: int,
    w: int,
    h: int,
    cx: int,
    cy: int,
    *,
    mode: str = "honest",
    ppl: float = PPL,
    outset_L: float = mark_paint_outset_L,
    cone_inset_L: float = cone_front_inset_L,
    ghost_strength: Optional[float] = None,
    lit_strength: float = bolt_track_lit_strength,
    wall_mask: Optional[np.ndarray] = None,
    palette: Optional[str] = None,
    time_to_land: float = 1.0,
    start_order: int = 0,
    bolt_progress: Optional[float] = None,
    card: Optional[object] = None,
    land: Optional[str] = None,
) -> MarkLayers:
    """Build card mask, painted footprint, and M1-compliant front/track layers.

    card may be:
      - None or {}: canonical Round 6 fixture sizes
      - dict of sizes in L (e.g. length/width/radius/reach/angle_deg/inner_radius/outer_radius)
      - 2D numpy array (h x w bool/uint8): caller-supplied card mask, grown directly as-is.

    mode="honest": grows harmful floor marks by mark_paint_outset_L (M1 points 1-3, 5).
    mode="card":   keeps old card-size footprint and card-size fronts (must-fail / M1 point 5).
    """
    validate_settings(outset_L=outset_L)
    mark = canonical_mark(mark)
    harmful = is_harmful(mark)
    pal = palette or ("default" if (harmful or mark == "FX9-6 attack entry") else "neutral")
    ghost_strength = resolve_ghost_strength(land=land, ghost_strength=ghost_strength, palette=pal)

    # (b) Caller-supplied h x w bool/uint8 card mask: take as-is, grow true offset, draw front on footprint.
    if isinstance(card, np.ndarray):
        if card.shape != (h, w):
            raise ValueError(f"card mask shape {card.shape} does not match canvas ({h}, {w})")
        return _build_layers_from_mask(
            mark, stage, card,
            mode=mode, ppl=ppl, outset_L=outset_L, cone_inset_L=cone_inset_L,
            ghost_strength=ghost_strength, lit_strength=lit_strength,
            wall_mask=wall_mask, palette=pal, time_to_land=time_to_land,
            start_order=start_order, bolt_progress=bolt_progress,
        )

    card_dict: Optional[Dict[str, float]] = card if isinstance(card, dict) else None
    dims = _card_dims(mark, card_dict)

    card_shapes = build_card_fixture(mark, stage, w, h, cx, cy, ppl=ppl, card=card_dict)
    card_mask = np.asarray(card_shapes.mask) > 127
    t = STEPS[stage] if stage < len(STEPS) else 0.0
    f = 0.10 + 0.80 * t

    # M1 point 5: slow-only areas & harmless cues stay at card size even in honest mode.
    if mode == "card" or not harmful or (mark == "FX8-4" and stage == 3):
        fp = card_mask & ~np.asarray(wall_mask, dtype=bool) if wall_mask is not None else card_mask.copy()
        return MarkLayers(
            mark=mark,
            card_mask=card_mask,
            footprint=fp,
            motion=np.asarray(card_shapes.tick).copy(),
            markings=np.asarray(card_shapes.decor).copy(),
            material=card_shapes.material,
            harmful=harmful,
            palette=pal,
            progress=t,
            ghost_strength=ghost_strength,
            lit_strength=lit_strength,
            time_to_land=time_to_land,
            start_order=start_order,
            mode="card" if not harmful else mode,
        )

    # M1 point 3: FX6-1 (Released Bolt) shows the WHOLE track from frame 0 (5.00 L from mark_paint.py
    # line 67 LAYOUT["FX6-1"] & line 274, or card["length"] if provided), with unlit stretch faint.
    if mark == "FX6-1":
        length, depth = dims["length"], dims["depth"]
        s_full = Shapes(w, h, cx, cy, ppl=ppl)
        s_full.course([(length * (q - 0.50), 0.0) for q in np.linspace(0.0, 1.0, 100)], depth)
        card_mask = np.asarray(s_full.mask) > 127

    # M1 point 1: true offset with round corners; wall clipping AFTER growing.
    fp = grow_footprint(card_mask, outset_L=outset_L, ppl=ppl, wall_mask=wall_mask)
    s = Shapes(w, h, cx, cy, ppl=ppl)
    p = LIGHT_PX
    bolt_lit_arr: Optional[np.ndarray] = None
    bolt_rest_arr: Optional[np.ndarray] = None

    # M1 point 2 & point 3: fronts drawn on the footprint, to its rim.
    if mark in ("FX8-5", "FX8-6", "FX6-1"):
        curved = mark == "FX8-6"
        length, depth, bend = dims["length"], dims["depth"], dims["bend"]
        y_fn = (lambda q: -bend * math.sin(math.pi * q)) if curved else (lambda q: 0.0)
        prog = t if bolt_progress is None else float(np.clip(bolt_progress, 0.0, 1.0))
        if prog > 0.0:
            s.course([(length * (q - 0.50), y_fn(q)) for q in np.linspace(0.0, prog, 100)], depth, layer=s.bld)
        if prog < 1.0:
            s.course([(length * (q - 0.50), y_fn(q)) for q in np.linspace(prog, 1.0, 100)], depth, layer=s.brd)
        bolt_lit_arr = np.asarray(s.bolt_lit) > 0
        bolt_rest_arr = (np.asarray(s.bolt_rest) > 0) & ~bolt_lit_arr
        return MarkLayers(
            mark=mark,
            card_mask=card_mask,
            footprint=fp,
            motion=None,
            markings=None,
            bolt_lit=bolt_lit_arr,
            bolt_rest=bolt_rest_arr,
            ppl=ppl,
            harmful=True,
            palette=pal,
            progress=t,
            ghost_strength=ghost_strength,
            lit_strength=lit_strength,
            time_to_land=time_to_land,
            start_order=start_order,
            mode="honest",
            metadata={"bolt_progress": prog, "whole_track_L": length},
        )

    elif mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        length, depth = dims["length"], dims["depth"]
        L_fp = length + 2.0 * outset_L
        h_fp = depth / 2.0 + outset_L
        x = L_fp * (f - 0.5)
        if mark in ("FX6-2", "FX6-4"):
            chev_s = min(0.45, h_fp - 0.14)
            s.chevron(x, 0.0, chev_s)
            s.chevron(x - 0.24, 0.0, chev_s)
        else:
            s.rect(-L_fp / 2.0 + 0.10, -h_fp + 0.12, x, h_fp - 0.12, s.dd, 1)
            s.line([(x, -h_fp + 0.10), (x, h_fp - 0.10)], p, s.td)
        tick = np.asarray(s.tick).copy()
        dec = np.asarray(s.decor).copy()
        if mark in ("FX6-3", "FX6-5"):
            dec[distance_transform(fp) <= 0.10 * ppl] = 0
        return MarkLayers(
            mark=mark, card_mask=card_mask, footprint=fp, motion=tick, markings=dec,
            harmful=True, palette=pal, progress=t, time_to_land=time_to_land,
            start_order=start_order, mode="honest",
        )

    elif mark in ("FX6-6", "FX6-7"):
        rad = dims["radius"]
        R_fp = rad + outset_L
        if mark == "FX6-6":
            scale = R_fp / 1.35
            s.arc(1.11 * scale, 259, 281, p, s.td)
            angle = 270 + 360 * t
            for da in (-17, 0, 17):
                s.line([s.radius(0.89 * scale, angle + da), s.radius(1.18 * scale, angle + da)], p, s.td)
        else:
            r = (0.17 + 1.10 * f) / 1.35 * R_fp
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)

    elif mark == "FX8-1":
        reach, ha = dims["reach"], dims["half_angle"]
        s.x -= round((reach / 2.0) * ppl)
        far_rim_L = reach + outset_L
        r_max = far_rim_L - cone_inset_L
        if stage == 1:
            r_arc = r_max
        else:
            r_arc = min(r_max, 0.25 + (r_max - 0.25) * f)
        s.arc(r_arc, -(ha - 1.5), ha - 1.5, p, s.td)

    elif mark in ("FX6-8", "FX6-9"):
        outer, inner = dims["outer"], dims["inner"]
        a0, b0 = float(dims["a"]), float(dims["b"])
        inner_fp = max(0.05, inner - outset_L)
        outer_fp = outer + outset_L
        r = inner_fp + 0.18 + (outer_fp - inner_fp - 0.36) * f
        if mark == "FX6-8":
            for a in range(int(round(a0)) + 12, int(round(b0)), 24):
                s.line([s.radius(r - 0.16, a), s.radius(r + 0.16, a)], p, s.td)
        else:
            s.sector(r, a0, b0, inner_fp, s.dd, 1)
            s.arc(r, a0, b0, p, s.td)
        tick = np.asarray(s.tick).copy()
        dec = np.asarray(s.decor).copy()
        edge_clip = distance_transform(fp) <= 0.10 * ppl
        dec[edge_clip] = 0
        tick[edge_clip] = 0
        return MarkLayers(
            mark=mark, card_mask=card_mask, footprint=fp, motion=tick, markings=dec,
            harmful=True, palette=pal, progress=t, time_to_land=time_to_land,
            start_order=start_order, mode="honest",
        )

    elif mark == "FX8-2":
        halfw = dims["halfw"] + outset_L
        halfh = dims["halfh"] + outset_L
        offset = (halfh - 0.11) * (1.0 - 0.94 * t)
        for direction in (-1, 1):
            s.line([(-halfw + 0.11, offset * direction), (halfw - 0.11, offset * direction)], p, s.td)

    elif mark == "FX8-3":
        scale_x = (dims["halfw"] + outset_L) / 0.95
        pts = [(-0.86, 0.0), (-0.61, -0.10), (-0.34, 0.11), (-0.05, -0.07),
               (0.20, 0.06), (0.53, -0.09), (0.81, 0.03)]
        s.line([(px * scale_x, py) for px, py in pts], 3, s.dd, 1)
        shift = (-0.83 + 1.65 * f) * scale_x
        s.line([(shift - 0.05, 0.09), (shift + 0.04, -0.10)], p, s.td)

    elif mark == "FX8-4":
        R_fp = dims["radius"] + outset_L
        for x in np.arange(-R_fp - 0.4, R_fp + 0.45, 0.18):
            s.line([(x - 0.55, R_fp + 0.1), (x + 0.55, -R_fp - 0.1)], 5, s.dd, 1)
        s.arc(0.44 / 0.60 * R_fp, 270, 270 + 360 * (1.0 - t), p, s.td)

    return MarkLayers(
        mark=mark,
        card_mask=card_mask,
        footprint=fp,
        motion=np.asarray(s.tick).copy(),
        markings=np.asarray(s.decor).copy(),
        material=card_shapes.material,
        harmful=True,
        palette=pal,
        progress=t,
        time_to_land=time_to_land,
        start_order=start_order,
        mode="honest",
        ppl=ppl,
    )


def _rings(mask: np.ndarray, dark_px: int = DARK_PX, pale_px: int = LIGHT_PX) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    dt = distance_transform(mask)
    outer = mask & (dt <= dark_px)
    pale = mask & (dt > dark_px) & (dt <= dark_px + pale_px)
    core = mask & (dt > dark_px + pale_px)
    return outer, pale, core


def _detect_contour_corners(pts: np.ndarray, ppl: float) -> List[int]:
    """Detect corner indices on a closed 2D pixel contour (N, 2), including authored bevels down to ~8 deg,
    while firing zero false corners on smooth circular arcs and rounded lane ends even at 32.13 px/L.
    """
    n = len(pts)
    w1 = max(5, int(round(0.10 * float(ppl))))
    w2 = max(9, int(round(0.24 * float(ppl))))
    if n < 2 * w1 + 4:
        return []
    pts_f = pts.astype(np.float64)

    def _turns(w: int) -> np.ndarray:
        if n < 2 * w + 2:
            return np.zeros(n, dtype=np.float64)
        p_prev = np.roll(pts_f, w, axis=0)
        p_next = np.roll(pts_f, -w, axis=0)
        v1 = pts_f - p_prev
        v2 = p_next - pts_f
        n1 = np.hypot(v1[:, 0], v1[:, 1])
        n2 = np.hypot(v2[:, 0], v2[:, 1])
        valid = (n1 > 1e-6) & (n2 > 1e-6)
        cos_a = np.ones(n, dtype=np.float64)
        cos_a[valid] = np.clip(
            (v1[valid, 0] * v2[valid, 0] + v1[valid, 1] * v2[valid, 1]) / (n1[valid] * n2[valid]),
            -1.0,
            1.0,
        )
        return np.degrees(np.arccos(cos_a))

    t1 = _turns(w1)
    t2 = _turns(w2)
    if n >= 4 * w1 + 4:
        flank1 = 0.5 * (np.roll(t1, 2 * w1) + np.roll(t1, -2 * w1))
        prom1 = t1 - flank1
    else:
        prom1 = t1
    if n >= 6 * w2 + 4:
        # Median flank turning angle across +/- [1.5*w2 .. 3*w2]: ~0 on straight sides, ~const>5 on any circle
        offs = [int(round(f * w2)) for f in (1.5, 2.0, 2.5, 3.0)]
        flank_stack = np.vstack([np.roll(t2, o) for o in offs] + [np.roll(t2, -o) for o in offs])
        flank2 = np.median(flank_stack, axis=0)
        prom2 = t2 - flank2
    else:
        flank2 = np.full(n, 99.0, dtype=np.float64)
        prom2 = np.zeros(n, dtype=np.float64)

    # Sharp vertex: high turning angle with localized prominence (smooth arcs have prom1 ~ 0)
    is_sharp = (t1 >= 52.0) | ((t1 >= 22.0) & (prom1 >= 14.0))
    # Shallow authored bevel (down to ~8-10 deg) between two straight sides (flanks must be straight, not a curved arc)
    is_bevel = (t2 >= 7.0) & (flank2 <= 2.5) & (prom2 >= 5.5)
    cand = np.flatnonzero(is_sharp | is_bevel)
    if len(cand) == 0:
        return []
    score = np.where(is_sharp, t1 + prom1, t2 + prom2)
    # Must exceed w2 so a single sharp corner cannot spawn twin shoulders in t2, yet stay < 0.35 L for bevel5.
    min_sep = max(w2 + 3, int(round(0.36 * float(ppl))))
    order = cand[np.argsort(-score[cand])]
    kept: List[int] = []
    for idx in order:
        i = int(idx)
        if all(min((i - k) % n, (k - i) % n) >= min_sep for k in kept):
            kept.append(i)
    kept.sort()
    return kept


def _smooth_seg_arclen(seg: np.ndarray, closed: bool = False) -> np.ndarray:
    """Compute exact 8-neighbor contour arc length along a pixel contour segment."""
    pts = seg.astype(np.float64)
    m = len(pts)
    if m <= 1:
        return np.zeros(m, dtype=np.float64)
    diffs = np.diff(pts, axis=0)
    ds = np.hypot(diffs[:, 0], diffs[:, 1])
    return np.concatenate([[0.0], np.cumsum(ds)])


def _fit_side_periods(
    side_len: float,
    dash_px: float,
    gap_px: float,
    *,
    anchor_start: bool,
    anchor_end: bool,
    close_u: float = 0.0,
    phase_offset_px: float = 0.0,
) -> Tuple[List[Tuple[float, float]], float, float, int]:
    """Fit dash ON intervals along a side of length side_len.

    Returns (intervals_on, d_fit, g_fit, n_dashes).
    """
    period_px = dash_px + gap_px
    u = float(np.clip(close_u, 0.0, 1.0))
    if u >= 1.0 - 1e-9 or side_len < 1e-6:
        return [(0.0, side_len)], side_len, 0.0, 1

    # Very short side (< 0.80 * period_px, i.e., < 0.40 L): solid bridge (no room for a legal gap)
    if side_len < 0.80 * period_px:
        return [(0.0, side_len)], side_len, 0.0, 1

    # Dead-zone short side between 1.20*period (0.60 L) and 1.60*period (0.80 L):
    # Place 1 centered nominal gap and two equal end arms.
    if 1.20 * period_px < side_len < 1.60 * period_px:
        g_fit = gap_px
        d_arm = 0.5 * (side_len - g_fit)
        arm_curr = d_arm + 0.5 * u * g_fit
        return [(0.0, arm_curr), (side_len - arm_curr, side_len)], 2.0 * d_arm, g_fit, 1

    if anchor_start and anchor_end:
        n_gaps = max(1, int(round(side_len / period_px)))
        scale = side_len / (n_gaps * period_px)
        if scale > 1.20:
            n_gaps += 1
            scale = side_len / (n_gaps * period_px)
        elif scale < 0.80 and n_gaps > 1:
            n_gaps -= 1
            scale = side_len / (n_gaps * period_px)
        d_fit = dash_px * scale
        g_fit = gap_px * scale
        p_fit = d_fit + g_fit
        d_curr = d_fit + u * g_fit
        intervals: List[Tuple[float, float]] = []
        off = float(phase_offset_px)
        # Account for the shared corner pixel (half-pixel on each side) when open so corner dashes match interior dashes
        arm_half = max(1.0, 0.5 * d_curr - (0.25 * (1.0 - u)))
        intervals.append((0.0 + off, arm_half + off))
        for k in range(1, n_gaps):
            c = k * p_fit + off
            intervals.append((c - 0.5 * d_curr, c + 0.5 * d_curr))
        intervals.append((side_len - arm_half + off, side_len + off))
        return intervals, d_fit, g_fit, n_gaps
    else:
        n_d = max(1, int(round((side_len + gap_px) / period_px)))
        denom = n_d * dash_px + max(0, n_d - 1) * gap_px
        scale = side_len / max(denom, 1e-6)
        if scale > 1.20:
            n_d += 1
            denom = n_d * dash_px + max(0, n_d - 1) * gap_px
            scale = side_len / denom
        elif scale < 0.80 and n_d > 1:
            n_d -= 1
            denom = n_d * dash_px + max(0, n_d - 1) * gap_px
            scale = side_len / denom
        d_fit = dash_px * scale
        g_fit = gap_px * scale
        p_fit = d_fit + g_fit
        intervals = []
        off = float(phase_offset_px)
        for k in range(n_d):
            s0 = (0.0 if k == 0 else k * p_fit - 0.5 * u * g_fit) + off
            s1 = (side_len if k == n_d - 1 else k * p_fit + d_fit + 0.5 * u * g_fit) + off
            intervals.append((s0, s1))
        return intervals, d_fit, g_fit, n_d


def _preview_dash_masks(
    footprint: np.ndarray,
    *,
    ppl: float = PPL,
    dash_L: float = mark_preview_dash_L,
    gap_L: float = mark_preview_gap_L,
    dark_px: int = DARK_PX,
    pale_px: int = LIGHT_PX,
    wall_mask: Optional[np.ndarray] = None,
    time_since_strike_s: float = 0.0,
    explicit_corners: Optional[Sequence[Tuple[float, float]]] = None,
    _dash_phase_offset_L: float = 0.0,
) -> Tuple[np.ndarray, np.ndarray, Dict[str, Any]]:
    """WD2 / WD2a: Build dashed outer and pale-inner masks along a footprint's live outline.

    - Each dash is a piece of the mark's own edge (dark outer + pale inner, usual widths).
    - Fitted to each side between corners so that a dash sits squarely on every corner (including bevels >= 8 deg).
    - Prevents 8-connected bridging between separate dashes inside the double edge at small scales.
    - Supports closing animation over mark_preview_close_s = 0.15 s (at 0.15 s, equals exact live edge).
    """
    from scipy.ndimage import distance_transform_edt

    if time_since_strike_s < 0.0:
        raise ValueError(f"WD2a: time_since_strike_s must be >= 0.0, got {time_since_strike_s}")
    if dash_L <= 0.0 or gap_L <= 0.0:
        raise ValueError(f"WD2a: preview dash_L and gap_L must be > 0, got dash_L={dash_L}, gap_L={gap_L}")

    fp = np.asarray(footprint, dtype=bool)
    h, w = fp.shape
    outer, pale, _ = _rings(fp, dark_px=dark_px, pale_px=pale_px)
    wm = np.asarray(wall_mask, dtype=bool) if wall_mask is not None else None

    if not np.any(fp):
        empty = np.zeros((h, w), dtype=bool)
        return empty, empty, {"contours": 0, "corners": 0, "dashes": 0, "uncovered_corners": 0, "close_u": 0.0}

    close_u = min(1.0, float(time_since_strike_s) / float(mark_preview_close_s))
    if close_u >= 1.0 - 1e-9:
        d_out = outer & ~wm if wm is not None else outer.copy()
        d_pale = pale & ~wm if wm is not None else pale.copy()
        return d_out, d_pale, {
            "contours": 1,
            "corners": 0,
            "dashes": 0,
            "uncovered_corners": 0,
            "close_u": 1.0,
        }

    dash_px = max(2.0, float(dash_L) * float(ppl))
    gap_px = max(2.0, float(gap_L) * float(ppl))
    period_px = dash_px + gap_px
    phase_offset_px = float(_dash_phase_offset_L) * float(ppl)

    contours, _ = cv2.findContours(fp.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    contour_mask = np.zeros((h, w), dtype=bool)
    contour_dash_id = np.zeros((h, w), dtype=np.int32)
    next_dash_id = 1
    total_corners = 0
    total_dashes = 0
    corner_pts_all: List[Tuple[int, int]] = []

    for cnt in contours:
        pts = cnt[:, 0, :]  # (N, 2) as (x, y)
        n = len(pts)
        if n < 4:
            continue

        if wm is not None:
            vis = ~wm[pts[:, 1], pts[:, 0]]
        else:
            vis = np.ones(n, dtype=bool)
        if not np.any(vis):
            continue

        corners = _detect_contour_corners(pts, ppl)
        if explicit_corners:
            for cx_f, cy_f in explicit_corners:
                d2 = (pts[:, 0].astype(np.float64) - cx_f) ** 2 + (pts[:, 1].astype(np.float64) - cy_f) ** 2
                j = int(np.argmin(d2))
                if d2[j] <= (0.12 * ppl) ** 2 and all(min((j - k) % n, (k - j) % n) >= 4 for k in corners):
                    corners.append(j)
            corners.sort()

        vis_corners = [c for c in corners if vis[c]]
        total_corners += len(vis_corners)
        for c in vis_corners:
            corner_pts_all.append((int(pts[c, 0]), int(pts[c, 1])))

        # Build per-point ON array along this contour, then assign connected-run dash_ids!
        on_pts = np.zeros(n, dtype=bool)

        if np.all(vis):
            if len(corners) >= 2:
                n_sides = len(corners)
                for s_idx in range(n_sides):
                    c0 = corners[s_idx]
                    c1 = corners[(s_idx + 1) % n_sides]
                    if c1 > c0:
                        idxs = np.arange(c0, c1 + 1)
                    else:
                        idxs = np.concatenate([np.arange(c0, n), np.arange(0, c1 + 1)])
                    seg = pts[idxs]
                    cum = _smooth_seg_arclen(seg, closed=False)
                    side_len = float(cum[-1])
                    if side_len < 1e-6:
                        continue
                    intervals, _, _, n_d = _fit_side_periods(
                        side_len,
                        dash_px,
                        gap_px,
                        anchor_start=True,
                        anchor_end=True,
                        close_u=close_u,
                        phase_offset_px=phase_offset_px,
                    )
                    is_on = np.zeros(len(seg), dtype=bool)
                    for s0, s1 in intervals:
                        is_on |= (cum >= s0) & (cum <= s1 if s1 >= side_len - 1e-6 else cum < s1)
                    on_pts[idxs] |= is_on
                    total_dashes += n_d
            else:
                seg = np.vstack([pts, pts[0:1]])
                cum_full = _smooth_seg_arclen(seg, closed=True)
                loop_len = float(cum_full[-1])
                cum = cum_full[:-1]
                n_per = max(2, int(round(loop_len / period_px)))
                scale = loop_len / (n_per * period_px)
                d_fit = dash_px * scale
                g_fit = gap_px * scale
                p_fit = d_fit + g_fit
                d_curr = d_fit + close_u * g_fit
                if len(corners) == 1:
                    c0_s = float(cum[corners[0]])
                    phase = (cum - c0_s + 0.5 * d_curr - phase_offset_px) % p_fit
                else:
                    phase = (cum - phase_offset_px) % p_fit
                on_pts = phase <= d_curr
                total_dashes += n_per
        else:
            inv_idxs = np.flatnonzero(~vis)
            rot = int(inv_idxs[0])
            vis_r = np.roll(vis, -rot)
            pts_r = np.roll(pts, -rot, axis=0)
            on_r = np.zeros(n, dtype=bool)
            corner_set_r = {(c - rot) % n for c in corners}

            i = 0
            while i < n:
                if not vis_r[i]:
                    i += 1
                    continue
                j = i
                while j < n and vis_r[j]:
                    j += 1
                run_corners = sorted([k for k in corner_set_r if i < k < j - 1])
                splits = [i] + run_corners + [j - 1]
                for a_idx in range(len(splits) - 1):
                    s_a = splits[a_idx]
                    s_b = splits[a_idx + 1]
                    seg = pts_r[s_a : s_b + 1]
                    if len(seg) < 2:
                        continue
                    cum = _smooth_seg_arclen(seg, closed=False)
                    side_len = float(cum[-1])
                    if side_len < 1e-6:
                        continue
                    anc_s = s_a in corner_set_r
                    anc_e = s_b in corner_set_r
                    intervals, _, _, n_d = _fit_side_periods(
                        side_len,
                        dash_px,
                        gap_px,
                        anchor_start=anc_s,
                        anchor_end=anc_e,
                        close_u=close_u,
                        phase_offset_px=phase_offset_px,
                    )
                    is_on = np.zeros(len(seg), dtype=bool)
                    for s0, s1 in intervals:
                        is_on |= (cum >= s0) & (cum <= s1 if s1 >= side_len - 1e-6 else cum < s1)
                    on_r[s_a : s_b + 1] |= is_on
                    total_dashes += n_d
                i = j
            on_pts = np.roll(on_r, rot)

        # Raster boundary polish (only when open and unshifted): keep every dash/gap inside +/-20% at small ppl
        # without ever clearing a corner pixel.
        if close_u < 1e-9 and abs(phase_offset_px) < 1e-9 and np.all(vis) and n >= 16:
            nxt_p = np.roll(pts, -1, axis=0).astype(np.float64)
            prv_p = np.roll(pts, 1, axis=0).astype(np.float64)
            pts_f = pts.astype(np.float64)
            pw = 0.5 * (np.hypot(nxt_p[:, 0] - pts_f[:, 0], nxt_p[:, 1] - pts_f[:, 1]) +
                        np.hypot(pts_f[:, 0] - prv_p[:, 0], pts_f[:, 1] - prv_p[:, 1]))
            c_protect = set()
            for c_idx in corners:
                for dk in (-1, 0, 1):
                    c_protect.add((c_idx + dk) % n)
            d_lo, d_hi = 0.81 * dash_px, 1.19 * dash_px
            g_lo, g_hi = 0.81 * gap_px, 1.19 * gap_px
            for _ in range(8):
                changed_any = False
                runs = []
                cur = bool(on_pts[0]); s = 0
                for ii in range(1, n):
                    if bool(on_pts[ii]) != cur:
                        runs.append([cur, s, ii]); cur = bool(on_pts[ii]); s = ii
                runs.append([cur, s, n])
                if len(runs) > 1 and runs[0][0] == runs[-1][0]:
                    runs[0][1] = runs[-1][1] - n
                    runs.pop()
                nr = len(runs)
                if nr < 2:
                    break
                rlens = [float(np.sum(pw[np.arange(ra, rb) % n])) for _, ra, rb in runs]
                for r_i, (val, ra, rb) in enumerate(runs):
                    rlen = rlens[r_i]
                    idxs = np.arange(ra, rb) % n
                    prev_len = rlens[(r_i - 1) % nr]
                    next_len = rlens[(r_i + 1) % nr]
                    if val and rlen > d_hi:
                        # Trim 1 px from the end adjacent to the SHORTER gap
                        cands = [(int(idxs[0]), prev_len), (int(idxs[-1]), next_len)]
                        cands.sort(key=lambda t: t[1])
                        for cand, _ in cands:
                            if cand not in c_protect:
                                on_pts[cand] = False
                                changed_any = True
                                break
                    elif val and rlen < d_lo:
                        # Grow 1 px into the LONGER adjacent gap
                        cands = [((int(idxs[0]) - 1) % n, prev_len), ((int(idxs[-1]) + 1) % n, next_len)]
                        cands.sort(key=lambda t: -t[1])
                        on_pts[cands[0][0]] = True
                        changed_any = True
                    elif (not val) and rlen > g_hi:
                        # Give 1 px to the SHORTER adjacent dash
                        cands = [(int(idxs[0]), prev_len), (int(idxs[-1]), next_len)]
                        cands.sort(key=lambda t: t[1])
                        on_pts[cands[0][0]] = True
                        changed_any = True
                    elif (not val) and rlen < g_lo:
                        # Take 1 px from the LONGER adjacent dash
                        cands = [((int(idxs[0]) - 1) % n, prev_len), ((int(idxs[-1]) + 1) % n, next_len)]
                        cands.sort(key=lambda t: -t[1])
                        for cand, _ in cands:
                            if cand not in c_protect:
                                on_pts[cand] = False
                                changed_any = True
                                break
                if not changed_any:
                    break

        # Assign unique dash_id per contiguous ON run along this contour (merging wrap-around if closed)
        run_ids = np.zeros(n, dtype=np.int32)
        in_run = False
        first_run_id = 0
        for idx in range(n):
            if vis[idx] and on_pts[idx]:
                if not in_run:
                    cur_id = next_dash_id
                    next_dash_id += 1
                    if first_run_id == 0 and idx == 0:
                        first_run_id = cur_id
                    in_run = True
                run_ids[idx] = cur_id
            else:
                in_run = False
        if first_run_id > 0 and in_run and cur_id != first_run_id:
            run_ids[run_ids == cur_id] = first_run_id

        vis_idxs = np.flatnonzero(vis)
        xs, ys = pts[vis_idxs, 0], pts[vis_idxs, 1]
        contour_mask[ys, xs] = True
        contour_dash_id[ys, xs] = run_ids[vis_idxs]

    if not np.any(contour_mask):
        empty = np.zeros((h, w), dtype=bool)
        return empty, empty, {"contours": len(contours), "corners": total_corners, "dashes": total_dashes, "uncovered_corners": 0, "close_u": close_u}

    # Exact Euclidean Voronoi projection from boundary contour into outer + pale edge rings
    _, (ny, nx) = distance_transform_edt(~contour_mask, return_indices=True)
    zone_id = contour_dash_id[ny, nx]
    dash_zone = zone_id > 0

    # Prevent 8-connected bridging between two DIFFERENT dashes inside the thick double edge
    # (only when still open, close_u == 0.0; during closing dashes legitimately meet).
    if close_u < 1e-9:
        edge_zone_id = np.where((outer | pale) & dash_zone, zone_id, 0)
        # Check 8-neighbors for a different non-zero dash_id
        bridged = np.zeros((h, w), dtype=bool)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == 0 and dx == 0:
                    continue
                sh = np.zeros_like(edge_zone_id)
                ys_src = slice(max(0, -dy), h - max(0, dy))
                xs_src = slice(max(0, -dx), w - max(0, dx))
                ys_dst = slice(max(0, dy), h - max(0, -dy))
                xs_dst = slice(max(0, dx), w - max(0, -dx))
                sh[ys_dst, xs_dst] = edge_zone_id[ys_src, xs_src]
                bridged |= (edge_zone_id > 0) & (sh > 0) & (sh != edge_zone_id)
        # Do not clear contour pixels themselves; clear only interior rim bridge pixels
        dash_zone = dash_zone & ~(bridged & ~contour_mask)

    dash_outer = outer & dash_zone
    dash_pale = pale & dash_zone
    if wm is not None:
        dash_outer = dash_outer & ~wm
        dash_pale = dash_pale & ~wm

    # Verify every visible corner is covered by a painted dash
    painted_edge = dash_outer | dash_pale
    uncovered = 0
    for cx_i, cy_i in corner_pts_all:
        y0, y1 = max(0, cy_i - 1), min(h, cy_i + 2)
        x0, x1 = max(0, cx_i - 1), min(w, cx_i + 2)
        if not np.any(painted_edge[y0:y1, x0:x1]):
            uncovered += 1

    return dash_outer, dash_pale, {
        "contours": len(contours),
        "corners": total_corners,
        "dashes": total_dashes,
        "uncovered_corners": uncovered,
        "close_u": close_u,
    }


def make_chevron_ticks(
    shape: Tuple[int, int],
    specs: Sequence[Tuple[float, float, float]],
    *,
    ppl: float = PPL,
    arm_L: float = 0.30,
    half_angle_deg: float = 42.0,
    hollow: bool = True,
) -> np.ndarray:
    """Build chevron tick mask (uint8: 1=dark outer, 2=pale inner) at (cx, cy, heading_deg) specs.

    - hollow=True (WD2 / WD2a preview): dark outer ring + pale inner ring enclosing a genuine hollow
      unpainted floor cavity (> 0 enclosed floor px at both 96.4 px/L and 32.13 px/L, even for arm_L=0.25).
    - hollow=False (live moving ticks): filled pale chevron with dark outer surround.
    """
    h, w = shape
    out = np.zeros((h, w), dtype=np.uint8)
    arm_px = max(14.0, float(arm_L) * float(ppl))
    thick_px = max(9.0, 0.50 * arm_px)
    ha = math.radians(half_angle_deg)

    if float(ppl) >= 60.0:
        dark_w, pale_w = 2, 2
    else:
        dark_w, pale_w = 1, 1

    for cx, cy, ang_deg in specs:
        ang = math.radians(ang_deg)
        ca, sa = math.cos(ang), math.sin(ang)
        fx, fy = ca, sa
        rx, ry = -sa, ca
        tip_x = cx + 0.45 * arm_px * fx
        tip_y = cy + 0.45 * arm_px * fy
        back_d = arm_px * math.cos(ha)
        wing_w = arm_px * math.sin(ha)
        p0 = (tip_x, tip_y)
        p1 = (tip_x - back_d * fx + wing_w * rx, tip_y - back_d * fy + wing_w * ry)
        p2 = (p1[0] - thick_px * fx, p1[1] - thick_px * fy)
        p3 = (tip_x - thick_px * fx, tip_y - thick_px * fy)
        p4 = (tip_x - back_d * fx - wing_w * rx - thick_px * fx, tip_y - back_d * fy - wing_w * ry - thick_px * fy)
        p5 = (tip_x - back_d * fx - wing_w * rx, tip_y - back_d * fy - wing_w * ry)
        poly = np.array([[round(x), round(y)] for (x, y) in (p0, p1, p2, p3, p4, p5)], dtype=np.int32)

        fill = np.zeros((h, w), dtype=np.uint8)
        cv2.fillPoly(fill, [poly], 1)
        m = fill.astype(bool)
        if hollow:
            dt = distance_transform(m)
            outer_r = m & (dt <= dark_w)
            pale_r = m & (dt > dark_w) & (dt <= dark_w + pale_w)
            out[outer_r] = 1
            out[pale_r] = 2
        else:
            dt = distance_transform(m)
            bord = max(2, int(round(0.03 * float(ppl))))
            out[m & (dt <= bord)] = 1
            out[m & (dt > bord)] = 2
    return out


def paint_preview(
    floor: np.ndarray,
    layers: MarkLayers,
    *,
    width: int = DARK_PX,
    pale_width: int = LIGHT_PX,
    wall_mask: Optional[np.ndarray] = None,
    time_since_strike_s: Optional[float] = None,
    opaque_core: bool = False,
    _dash_phase_offset_L: float = 0.0,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """WD2 / WD2a: Paint a mark in preview state (dashed outline at live footprint, no wash/front/solid line).

    Must-refuse gates (Line 9):
    - Refuses neutral palette.
    - Refuses any wash/front/core/solid-fill request (opaque_core, progress > 0, preview_wash_alpha > 0,
      non-empty motion or markings).
    - Refuses negative time_since_strike_s or non-positive dash_L / gap_L.
    - Refuses if any detected/explicit corner is not covered by a dash.
    """
    if layers.palette == "neutral":
        raise ValueError("WD2a: preview state must use danger_mark_palette, not 'neutral'")
    if opaque_core or float(layers.preview_wash_alpha) > 0.0 or float(layers.progress) > 0.0:
        raise ValueError(
            "WD2a: preview state forbids wash/core fill "
            f"(opaque_core={opaque_core}, preview_wash_alpha={layers.preview_wash_alpha}, progress={layers.progress})"
        )
    if layers.motion is not None and np.any(layers.motion):
        raise ValueError("WD2a: preview state forbids live solid front/motion; use hollow preview_ticks instead")
    if layers.markings is not None and np.any(layers.markings):
        raise ValueError("WD2a: preview state forbids solid interior markings")

    eff_t = float(layers.time_since_strike_s) if time_since_strike_s is None else float(time_since_strike_s)
    if eff_t < 0.0:
        raise ValueError(f"WD2a: time_since_strike_s must be >= 0.0, got {eff_t}")

    d, p, _, _ = map(rgb, PALETTES[layers.palette])
    mask = np.asarray(layers.footprint, dtype=bool)
    dash_L = mark_preview_dash_L if layers.preview_dash_L is None else float(layers.preview_dash_L)
    gap_L = mark_preview_gap_L if layers.preview_gap_L is None else float(layers.preview_gap_L)
    dash_outer, dash_pale, info = _preview_dash_masks(
        mask,
        ppl=layers.ppl,
        dash_L=dash_L,
        gap_L=gap_L,
        dark_px=width,
        pale_px=pale_width,
        wall_mask=wall_mask,
        time_since_strike_s=eff_t,
        explicit_corners=layers.preview_corners,
        _dash_phase_offset_L=_dash_phase_offset_L,
    )
    if info.get("uncovered_corners", 0) > 0:
        raise ValueError(f"WD2a: preview corner missing dash ({info['uncovered_corners']} uncovered corner(s))")

    out = np.array(floor, dtype=np.uint8, copy=True)
    alpha_blend(out, d, dash_outer, 1.0)
    alpha_blend(out, p, dash_pale, 1.0)
    if layers.preview_ticks is not None and info.get("close_u", 0.0) < 1.0 - 1e-9:
        t = np.asarray(layers.preview_ticks)
        t_mask = mask & (~np.asarray(wall_mask, dtype=bool) if wall_mask is not None else True)
        alpha_blend(out, d, (t == 1) & t_mask, 1.0)
        alpha_blend(out, p, (t == 2) & t_mask, 1.0)
    if wall_mask is not None:
        wm = np.asarray(wall_mask, dtype=bool)
        out[wm] = floor[wm]
        dash_outer = dash_outer & ~wm
        dash_pale = dash_pale & ~wm
    changed = np.any(out != floor, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask))
    return out, dash_outer, dash_pale, overflow


def paint_single(
    floor: np.ndarray,
    layers: MarkLayers,
    *,
    width: int = DARK_PX,
    pale_width: int = LIGHT_PX,
    opaque_core: bool = False,
    wall_mask: Optional[np.ndarray] = None,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Paint one mark onto floor RGB array. Returns (out_rgb, outer_mask, pale_mask, overflow_px)."""
    if layers.mark_state not in VALID_MARK_STATES:
        raise ValueError(f"Unknown mark_state: {layers.mark_state!r} (expected one of {VALID_MARK_STATES})")
    if layers.mark_state == "preview":
        return paint_preview(
            floor, layers, width=width, pale_width=pale_width, wall_mask=wall_mask, opaque_core=opaque_core
        )
    d, p, f_col, k = map(rgb, PALETTES[layers.palette])
    mask = np.asarray(layers.footprint, dtype=bool)
    outer, pale, core = _rings(mask, dark_px=width, pale_px=pale_width)
    out = np.array(floor, dtype=np.uint8, copy=True)

    if layers.palette != "neutral":
        wash_w = 1 if opaque_core else (0.25 + 0.10 * np.clip(layers.progress, 0, 1))
        alpha_blend(out, f_col, core, wash_w)
    elif layers.material is not None:
        alpha_blend(out, rgb(layers.material), core)

    if layers.markings is not None:
        alpha_blend(out, k, core & (layers.markings == 1), 0.82)
        alpha_blend(out, p, core & (layers.markings == 2), 0.85)

    if layers.motion is not None:
        m = np.uint8(layers.motion > 0)
        c_r = cone_arc_surround_px(layers.ppl)
        c_k = 2 * c_r + 1
        surround = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (c_k, c_k))) > 0
        if layers.palette != "neutral":
            alpha_blend(out, d if not opaque_core else k, surround & core)
        alpha_blend(out, p if not opaque_core else rgb("#FFF0F4"), (layers.motion > 0) & core)

    # M1 point 3 + BD7 + P8-E1 + P8-E4: faint stretch has no dark edge; lit stretch has dark surround
    # in rim colour (laid over faint stretch and under lit stretch, strictly inside core; neutral palette
    # painted without surround). Raw lit mask is dilated before core clipping so a wall cut gets no cap.
    if layers.bolt_rest is not None and np.any(layers.bolt_rest):
        alpha_blend(out, p, np.asarray(layers.bolt_rest, dtype=bool) & core, layers.ghost_strength)
    if layers.bolt_lit is not None and np.any(layers.bolt_lit):
        raw_lit = np.asarray(layers.bolt_lit, dtype=bool)
        lit_b = raw_lit & core
        if bolt_lit_surround and layers.palette != "neutral" and np.any(lit_b):
            sur_r = bolt_lit_surround_px(layers.ppl)
            ksize = 2 * sur_r + 1
            ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ksize, ksize))
            sur_b = (cv2.dilate(raw_lit.astype(np.uint8), ker) > 0) & ~raw_lit & core
            alpha_blend(out, d, sur_b)
        alpha_blend(out, p, lit_b, layers.lit_strength)

    alpha_blend(out, d, outer)
    alpha_blend(out, p, pale)
    if wall_mask is not None:
        wm = np.asarray(wall_mask, dtype=bool)
        out[wm] = floor[wm]
        outer = outer & ~wm
        pale = pale & ~wm
    changed = np.any(out != floor, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask))
    return out, outer, pale, overflow


def paint_overlap(
    floor: np.ndarray,
    marks: Sequence[MarkLayers],
    *,
    overlap_paint: str = mark_overlap_paint,
    wash_cap: Optional[int] = mark_overlap_wash_cap,
    inner_line: str = mark_overlap_inner_line,
    draw_order: str = mark_draw_order,
    pale_line_px: int = overlap_pale_line_px,
    dark_px: int = DARK_PX,
    wash: Optional[float] = None,
    tie_paint: str = bolt_tie_paint,
    wall_mask: Optional[np.ndarray] = None,
) -> Tuple[np.ndarray, Dict[str, int]]:
    """M1 point 4 / BD4 (second ruling, 1c) / P8-E3: Paint overlapping harmful marks.

    Default overlap_paint="stacked", wash_cap=2, draw_order="soonest_on_top", tie_paint="grouped":
      1. Only harmful marks participate (non-harmful marks paint separately at card size).
      2. P8-E3: two or more Bolt tracks landing on the same 60 Hz simulation frame form one group.
         Against other marks the group stands as one mark at its landing time, and among marks
         landing on that same frame at the place of its track that began last (max start_order).
         Only Bolt tracks are grouped; tracks on different frames stay each whole (soonest on top);
         a cone and a Bolt on the same frame keep BD4 point 2.
      3. Each tied Bolt group is painted with per-track washes (capped at wash_cap) and rims,
         then three passes: (1) every track's faint stretch, (2) surround round the union of the
         group's lit stretches with no surround pixel on any lit stretch of the group, (3) every
         track's lit stretch.
      4. P8-E4: if wall_mask is supplied, crop after painting so no dark cap sits at a wall edge.

    overlap_paint="union" keeps the withdrawn first-ruling union paint callable for must-fail proofs.
    tie_paint="per_mark" reproduces 364a16e5 per-mark tie behaviour for side-by-side proofs.
    """
    if tie_paint not in ("grouped", "per_mark"):
        raise ValueError(f"Unknown bolt_tie_paint mode: {tie_paint!r} (expected 'grouped' or 'per_mark')")
    for m in marks:
        if m.mark_state not in VALID_MARK_STATES:
            raise ValueError(f"Unknown mark_state: {m.mark_state!r} (expected one of {VALID_MARK_STATES})")

    out = np.array(floor, dtype=np.uint8, copy=True)
    harmful_marks = [m for m in marks if m.harmful and m.mark_state == "live"]
    preview_marks = [m for m in marks if m.mark_state == "preview"]
    if preview_marks and not harmful_marks and wash is not None and float(wash) > 0.0:
        raise ValueError(f"WD2a: preview-only paint_overlap forbids explicit wash={wash}")
    harmless_marks = [m for m in marks if not m.harmful and m.mark_state == "live"]

    stats: Dict[str, int] = {
        "dropped_dark_rim_px": 0,
        "union_px": 0,
        "harmful_count": len(harmful_marks),
        "preview_count": len(preview_marks),
        "harmless_count": len(harmless_marks),
        "max_wash_depth": 0,
        "wash_capped_px": 0,
        "bolt_tie_groups": 0,
        "bolt_tie_tracks": 0,
    }

    if harmful_marks and overlap_paint == "stacked":
        # Partition into paint units: singletons or P8-E3 grouped Bolt ties (same 60 Hz frame).
        units: List[Tuple[List[MarkLayers], float, int]] = []
        if tie_paint == "grouped":
            bolt_buckets: Dict[int, List[MarkLayers]] = {}
            bolt_order: List[int] = []
            non_bolts: List[MarkLayers] = []
            for m in harmful_marks:
                if is_bolt_mark(m):
                    fr = landing_frame_60hz(m)
                    if fr not in bolt_buckets:
                        bolt_buckets[fr] = []
                        bolt_order.append(fr)
                    bolt_buckets[fr].append(m)
                else:
                    non_bolts.append(m)
            for m in non_bolts:
                units.append(([m], float(m.time_to_land), int(m.start_order)))
            for fr in bolt_order:
                grp = bolt_buckets[fr]
                if len(grp) >= 2:
                    grp_sorted = sorted(grp, key=lambda x: int(x.start_order))
                    grp_ttl = min(float(x.time_to_land) for x in grp_sorted)
                    grp_start = max(int(x.start_order) for x in grp_sorted)
                    units.append((grp_sorted, grp_ttl, grp_start))
                else:
                    m0 = grp[0]
                    units.append(([m0], float(m0.time_to_land), int(m0.start_order)))
        else:
            for m in harmful_marks:
                units.append(([m], float(m.time_to_land), int(m.start_order)))

        if draw_order == "soonest_on_top":
            units.sort(key=lambda u: (-u[1], u[2]))

        wash_count = np.zeros(out.shape[:2], dtype=np.uint8)
        union_fp = np.zeros(out.shape[:2], dtype=bool)

        def _paint_wash_and_rims(m: MarkLayers) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
            d, p, f_col, k = map(rgb, PALETTES[m.palette])
            fp_b = np.asarray(m.footprint, dtype=bool)
            nonlocal union_fp
            union_fp |= fp_b
            outer, pale, core = _rings(fp_b, dark_px=dark_px, pale_px=LIGHT_PX)
            wash_w = wash if wash is not None else (0.25 + 0.10 * np.clip(m.progress, 0, 1))
            if wash_cap is None:
                wash_mask = core
            else:
                cap_i = int(wash_cap)
                wash_mask = core & (wash_count < cap_i)
                stats["wash_capped_px"] += int(np.count_nonzero(core & (wash_count >= cap_i)))
            alpha_blend(out, f_col, wash_mask, wash_w)
            wash_count[core] += 1

            if m.markings is not None:
                alpha_blend(out, k, core & (m.markings == 1), 0.82)
                alpha_blend(out, p, core & (m.markings == 2), 0.85)
            if m.motion is not None:
                mo = np.uint8(m.motion > 0)
                c_r = cone_arc_surround_px(m.ppl)
                c_k = 2 * c_r + 1
                el_c = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (c_k, c_k))
                sur = cv2.dilate(mo, el_c) > 0
                alpha_blend(out, d, sur & core)
                alpha_blend(out, p, (m.motion > 0) & core)
            alpha_blend(out, d, outer)
            alpha_blend(out, p, pale)
            return d, p, core, fp_b

        for grp, _, _ in units:
            if len(grp) == 1:
                m = grp[0]
                d, p, core, _ = _paint_wash_and_rims(m)
                if m.bolt_rest is not None and np.any(m.bolt_rest):
                    alpha_blend(out, p, np.asarray(m.bolt_rest, dtype=bool) & core, m.ghost_strength)
                if m.bolt_lit is not None and np.any(m.bolt_lit):
                    raw_lit = np.asarray(m.bolt_lit, dtype=bool)
                    lit_b = raw_lit & core
                    if bolt_lit_surround and m.palette != "neutral" and np.any(lit_b):
                        sur_r = bolt_lit_surround_px(m.ppl)
                        ksize = 2 * sur_r + 1
                        ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ksize, ksize))
                        sur_b = (cv2.dilate(raw_lit.astype(np.uint8), ker) > 0) & ~raw_lit & core
                        alpha_blend(out, d, sur_b)
                    alpha_blend(out, p, lit_b, m.lit_strength)
            else:
                # P8-E3: tied Bolt group — washes & rims per track, then 3 passes:
                # (1) every track's faint stretch, (2) surround round union of lit stretches,
                # (3) every track's lit stretch.
                stats["bolt_tie_groups"] += 1
                stats["bolt_tie_tracks"] += len(grp)
                grp_data = []
                for m in grp:
                    d, p, core, _ = _paint_wash_and_rims(m)
                    grp_data.append((m, d, p, core))
                # Pass 1: every track's faint stretch, each as alone.
                for m, _, p, core in grp_data:
                    if m.bolt_rest is not None and np.any(m.bolt_rest):
                        alpha_blend(out, p, np.asarray(m.bolt_rest, dtype=bool) & core, m.ghost_strength)
                # Pass 2: surround round the union of the group's lit stretches; never on any lit stretch.
                union_raw_lit = np.zeros(out.shape[:2], dtype=bool)
                union_lit = np.zeros(out.shape[:2], dtype=bool)
                for m, _, _, core in grp_data:
                    if m.bolt_lit is not None and np.any(m.bolt_lit):
                        raw_m = np.asarray(m.bolt_lit, dtype=bool)
                        union_raw_lit |= raw_m
                        union_lit |= (raw_m & core)
                for m, d, _, core in grp_data:
                    if bolt_lit_surround and m.palette != "neutral" and m.bolt_lit is not None and np.any(m.bolt_lit):
                        raw_m = np.asarray(m.bolt_lit, dtype=bool)
                        if np.any(raw_m & core):
                            sur_r = bolt_lit_surround_px(m.ppl)
                            ksize = 2 * sur_r + 1
                            ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ksize, ksize))
                            sur_b = (cv2.dilate(raw_m.astype(np.uint8), ker) > 0) & ~union_raw_lit & ~union_lit & core
                            alpha_blend(out, d, sur_b)
                # Pass 3: every track's lit stretch, each as alone.
                for m, _, p, core in grp_data:
                    if m.bolt_lit is not None and np.any(m.bolt_lit):
                        lit_b = np.asarray(m.bolt_lit, dtype=bool) & core
                        alpha_blend(out, p, lit_b, m.lit_strength)

        stats["union_px"] = int(union_fp.sum())
        stats["max_wash_depth"] = int(wash_count.max())

    elif harmful_marks and overlap_paint == "union":
        if draw_order == "soonest_on_top":
            harmful_marks.sort(key=lambda m: (-float(m.time_to_land), int(m.start_order)))
        pal = harmful_marks[0].palette
        d, p, f_col, k = map(rgb, PALETTES[pal])
        ring_list = [_rings(np.asarray(m.footprint, dtype=bool), dark_px=dark_px, pale_px=pale_line_px) for m in harmful_marks]
        ucore = np.zeros(out.shape[:2], dtype=bool)
        union_fp = np.zeros(out.shape[:2], dtype=bool)
        for m, (_, _, core) in zip(harmful_marks, ring_list):
            ucore |= core
            union_fp |= np.asarray(m.footprint, dtype=bool)
        stats["union_px"] = int(union_fp.sum())

        wash_w = wash if wash is not None else (0.25 + 0.10 * np.clip(max(m.progress for m in harmful_marks), 0, 1))
        alpha_blend(out, f_col, ucore, wash_w)

        solid_done = np.zeros(out.shape[:2], dtype=bool)
        for m, (_, _, core) in zip(harmful_marks, ring_list):
            if m.markings is not None:
                sol = core & (m.markings == 1) & ~solid_done
                alpha_blend(out, k, sol, 0.82)
                solid_done |= sol
                alpha_blend(out, p, core & (m.markings == 2), 0.85)
            if m.motion is not None:
                mo = np.uint8(m.motion > 0)
                c_r = cone_arc_surround_px(m.ppl)
                c_k = 2 * c_r + 1
                sur = cv2.dilate(mo, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (c_k, c_k))) > 0
                alpha_blend(out, d, sur & core)
                alpha_blend(out, p, (m.motion > 0) & core)
            if m.bolt_rest is not None and np.any(m.bolt_rest):
                alpha_blend(out, p, np.asarray(m.bolt_rest, dtype=bool) & core, m.ghost_strength)
            if m.bolt_lit is not None and np.any(m.bolt_lit):
                raw_lit = np.asarray(m.bolt_lit, dtype=bool)
                lit_b = raw_lit & core
                if bolt_lit_surround and pal != "neutral" and np.any(lit_b):
                    sur_r = bolt_lit_surround_px(m.ppl)
                    ksize = 2 * sur_r + 1
                    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (ksize, ksize))
                    sur_b = (cv2.dilate(raw_lit.astype(np.uint8), ker) > 0) & ~raw_lit & core
                    alpha_blend(out, d, sur_b)
                alpha_blend(out, p, lit_b, m.lit_strength)

        for i, (outer, _, _) in enumerate(ring_list):
            other = np.zeros_like(ucore)
            for j, m_other in enumerate(harmful_marks):
                if j != i:
                    other |= np.asarray(m_other.footprint, dtype=bool)
            stats["dropped_dark_rim_px"] += int((outer & other).sum())
            outer = outer & ~other
            alpha_blend(out, d, outer)

        if inner_line == "pale":
            for _, pale, _ in ring_list:
                alpha_blend(out, p, pale)
    elif harmful_marks:
        raise ValueError(f"Unknown overlap_paint mode: {overlap_paint!r} (expected 'stacked' or 'union')")

    # WD2 / WD2a: Preview marks paint after live marks so every dash and hollow tick lying on a
    # live mark's wash is drawn over that wash at full strength (no wash, no front, no solid line).
    for m in preview_marks:
        out, _, _, _ = paint_preview(out, m, width=dark_px, pale_width=LIGHT_PX, wall_mask=wall_mask)

    # Non-harmful marks paint separately at card size (BD4.6).
    for m in harmless_marks:
        out, _, _, _ = paint_single(out, m, width=dark_px, pale_width=LIGHT_PX)

    # P8-E4: crop after painting; a crop edge is never a new border.
    if wall_mask is not None:
        wm = np.asarray(wall_mask, dtype=bool)
        out[wm] = floor[wm]

    return out, stats


# ---------------------------------------------------------------------------
# Simple standalone API for builders (e.g. horse_builder_a C1 take 4, M2)
# ---------------------------------------------------------------------------
def paint_mark_on_floor(
    floor_rgb: np.ndarray,
    mark: str,
    stage: int = 1,
    center_xy: Optional[Tuple[int, int]] = None,
    *,
    mode: str = "honest",
    rotation_deg: float = 0.0,
    ppl: float = PPL,
    outset_L: float = mark_paint_outset_L,
    cone_inset_L: float = cone_front_inset_L,
    ghost_strength: Optional[float] = None,
    land: Optional[str] = None,
    wall_mask: Optional[np.ndarray] = None,
    palette: Optional[str] = None,
) -> Tuple[np.ndarray, MarkLayers]:
    """Single-call API to lay one mark onto an RGB floor image (with optional rotation).

    Returns (painted_rgb, MarkLayers) where MarkLayers.footprint is the exact painted boolean mask
    (for C1 take 4 pivot placement: in=deepest, on=15 px inside footprint, out=0.40 L outside).
    """
    h, w = floor_rgb.shape[:2]
    cx, cy = (w // 2, h // 2) if center_xy is None else (int(round(center_xy[0])), int(round(center_xy[1])))
    gs = resolve_ghost_strength(land=land, floor_rgb=floor_rgb, ghost_strength=ghost_strength, palette=palette or "default")
    if abs(rotation_deg) < 1e-6:
        layers = build_honest_layers(
            mark, stage, w, h, cx, cy,
            mode=mode, ppl=ppl, outset_L=outset_L, cone_inset_L=cone_inset_L,
            ghost_strength=gs, wall_mask=wall_mask, palette=palette, land=land,
        )
    else:
        # Build upright in padded local square, warp card & front, then grow footprint in canvas space.
        s_local = max(w, h, 900)
        o = s_local // 2
        up = build_honest_layers(
            mark, stage, s_local, s_local, o, o,
            mode=mode, ppl=ppl, outset_L=outset_L, cone_inset_L=cone_inset_L,
            ghost_strength=gs, palette=palette, land=land,
        )
        rad = math.radians(rotation_deg)
        c, sn = math.cos(rad), math.sin(rad)
        M = np.float64([[c, -sn, cx - (c * o - sn * o)], [sn, c, cy - (sn * o + c * o)]])
        def _w_bool(arr):
            if arr is None:
                return None
            return cv2.warpAffine(np.uint8(arr) * 255, M, (w, h), flags=cv2.INTER_LINEAR) > 127
        def _w_u8(arr, nearest=False):
            if arr is None:
                return None
            flag = cv2.INTER_NEAREST if nearest else cv2.INTER_LINEAR
            w_arr = cv2.warpAffine(arr, M, (w, h), flags=flag)
            return w_arr if nearest else np.where(w_arr > 127, 255, 0).astype(np.uint8)
        card = _w_bool(up.card_mask)
        fp = grow_footprint(card, outset_L=outset_L, ppl=ppl, wall_mask=wall_mask) if (mode == "honest" and up.harmful) else (
            card & ~np.asarray(wall_mask, dtype=bool) if wall_mask is not None else card
        )
        layers = MarkLayers(
            mark=up.mark, card_mask=card, footprint=fp,
            motion=_w_u8(up.motion, nearest=False),
            markings=_w_u8(up.markings, nearest=True),
            bolt_lit=_w_bool(up.bolt_lit),
            bolt_rest=_w_bool(up.bolt_rest),
            material=up.material, harmful=up.harmful, palette=up.palette,
            progress=up.progress, ghost_strength=up.ghost_strength,
            lit_strength=up.lit_strength, mode=up.mode, ppl=up.ppl,
        )
    out, _, _, overflow = paint_single(floor_rgb, layers)
    assert overflow == 0, f"paint overflow: {overflow} px"
    return out, layers


def honest_lay(
    mark: str,
    stage: int,
    card: Optional[object],
    w: int,
    h: int,
    cx: int,
    cy: int,
    floor: np.ndarray,
    *,
    mode: str = "honest",
    wall_mask: Optional[np.ndarray] = None,
    ghost_strength: Optional[float] = None,
    land: Optional[str] = None,
    outset_L: float = mark_paint_outset_L,
    cone_inset_L: float = cone_front_inset_L,
    palette: Optional[str] = None,
) -> Dict[str, object]:
    """Thin wrapper for horse_builder_a (C1 take 4, M2).

    Inputs:
      mark  : one of the 15 FX6/FX8 ids (or any Round 6 fixture id / FX11-FX15 alias)
      stage : mark_paint.STEPS index (0, 1, 2; or 3 for FX8-4 empty safe frame)
      card  : one of:
                - dict of card sizes in L (e.g. length/width/radius/reach/angle_deg/inner_radius/outer_radius)
                - 2D numpy array (h x w bool or uint8): exact card mask taken as-is, grown by 0.47 L (holes shrunk)
                - None or {}: canonical Round 6 fixture sizes
      w, h  : canvas width and height in px
      cx,cy : fixture origin in px (same convention as mark_paint.fixture, FX8-1 apex shift included)
      floor : h x w x 3 uint8 RGB floor array

    Returns dict:
      out       : h x w x 3 uint8 RGB floor with that one mark painted by M1
      footprint : h x w bool (card grown 0.47 L, holes shrunk; or card-size for non-harmful / mode='card')
      card      : h x w bool (the card's own hurting shape at that stage)
      outer     : h x w bool (dark outer rim)
      pale      : h x w bool (pale inner rim)
      overflow  : int (painted pixels outside footprint; must be 0)
    """
    fl = np.asarray(floor, dtype=np.uint8)
    if fl.shape[:2] != (h, w) or fl.ndim != 3 or fl.shape[2] != 3:
        raise ValueError(f"floor must be ({h}, {w}, 3) uint8 RGB, got {fl.shape} {fl.dtype}")
    gs = resolve_ghost_strength(land=land, floor_rgb=fl, ghost_strength=ghost_strength, palette=palette or "default")
    layers = build_honest_layers(
        mark, stage, w, h, cx, cy,
        mode=mode, outset_L=outset_L, cone_inset_L=cone_inset_L,
        ghost_strength=gs, wall_mask=wall_mask, palette=palette,
        card=card, land=land,
    )
    out, outer, pale, overflow = paint_single(fl, layers)
    return {
        "out": out,
        "footprint": np.asarray(layers.footprint, dtype=bool),
        "card": np.asarray(layers.card_mask, dtype=bool),
        "outer": np.asarray(outer, dtype=bool),
        "pale": np.asarray(pale, dtype=bool),
        "overflow": int(overflow),
    }


# ---------------------------------------------------------------------------
# M1 Proof: compare against helper's OWN unedited hp.py / hp2.py / boards.py
# ---------------------------------------------------------------------------
def _sha256_file(path: Path) -> str:
    import hashlib
    return hashlib.sha256(path.read_bytes()).hexdigest()


def outline_distance_px(mask_a: np.ndarray, mask_b: np.ndarray) -> Dict[str, float]:
    """Symmetric Hausdorff & p99 outline distance (px) between two binary masks, plus XOR pixel count."""
    a = np.asarray(mask_a, dtype=bool)
    b = np.asarray(mask_b, dtype=bool)
    k = np.ones((3, 3), np.uint8)
    edge_a = a & ~(cv2.erode(np.uint8(a), k) > 0)
    edge_b = b & ~(cv2.erode(np.uint8(b), k) > 0)
    da_to_b = distance_transform(~edge_b)[edge_a]
    db_to_a = distance_transform(~edge_a)[edge_b]
    both = np.concatenate([da_to_b, db_to_a])
    return {
        "max_outline_dist_px": round(float(both.max()), 4),
        "p99_outline_dist_px": round(float(np.percentile(both, 99)), 4),
        "mean_outline_dist_px": round(float(both.mean()), 4),
        "xor_px": int(np.count_nonzero(a ^ b)),
        "area_a_px": int(a.sum()),
        "area_b_px": int(b.sum()),
    }


def _load_floor_crop(floor_path: Path, size: int) -> np.ndarray:
    """Resize land floor to 24 L = 2314 px wide (as helper hp3.floors() does) and pad/crop to size x size."""
    im = np.array(Image.open(floor_path).convert("RGB"))
    f = 24.0 * PPL / im.shape[1]
    res = cv2.resize(im, (round(im.shape[1] * f), round(im.shape[0] * f)))
    h, w = res.shape[:2]
    if h < size or w < size:
        py = max(0, (size - h + 1) // 2)
        px = max(0, (size - w + 1) // 2)
        res = cv2.copyMakeBorder(res, py, py, px, px, cv2.BORDER_REFLECT)
        h, w = res.shape[:2]
    y0, x0 = (h - size) // 2, (w - size) // 2
    return res[y0:y0 + size, x0:x0 + size].copy()


def run_m1_proof(
    helper_root: Path,
    out_dir: Path,
    *,
    tools_dir: Optional[Path] = None,
    repo_root: Optional[Path] = None,
    scratch_dir: Optional[Path] = None,
) -> Dict[str, object]:
    """Run M1 proof against the helper's OWN unedited hp.py, hp2.py, and boards.py.

    1. Copies helper_root and game/research/round6/tools/{mark_paint.py, mount_proof.py} into a scratch
       folder outside game/ (default r6/tmp/helper_run/, with tools under src/tools/), editing nothing,
       imports from there, and records exact loaded file paths and sha256s.
    2. Proves the outline comparator itself (must-pass 0 px shift; must-fail 2 px shift reads 2.0 px).
    3. On all four helper fixtures (Hook cone FX8-1 on LA1, Ram lane FX6-3 on LA2, Bolt line FX8-5 on LA8,
       Lit Fuse disk FX6-7 on LA1) at hp.S_LOCAL x hp.S_LOCAL, origin (O, O):
       - honest_lay(..., mode='honest') footprint vs hp2.place2(...) footprint -> MUST PASS (<= 1.0 px).
       - honest_lay(..., mode='card') footprint vs hp2.place2(...) footprint -> MUST FAIL (> 1.0 px).
       - near must-fail: hp.grow(helper_card) (helper's 0.445 L second-order outset) vs hp2.place2(...)
         0.47 L footprint -> MUST FAIL (> 1.0 px).
       - real-floor RGB parity: honest_lay(...)['out'] vs hp2.paint(...) (+ boards.bolt_front way=4) on
         the actual LA1, LA2, LA8 floors.
    4. PEF22 proof rows:
       - card_input_must_pass: custom card dict in L AND custom h x w bool card mask passed to honest_lay()
         each give a footprint within <= 1.0 px (0.0 px) of DT(~that_card) <= 0.47 * PPL + 0.5, and differ
         by > 1.0 px from the default Round 6 fixture.
       - fx6_1_whole_track_stage1: FX6-1 at stage 1 has full 5.00 L swept track (bolt_lit > 0 and
         bolt_rest > 0, whole track present from frame 0, unlit stretch faint).
    5. Code-only overlap check (no overlap picture saved), point 5 (Briar Snags), point 6 (shot lift),
       and point 1 (wall clip after grow).
    """
    import shutil
    import sys

    out_dir.mkdir(parents=True, exist_ok=True)
    helper_root = Path(helper_root).resolve()
    rr = Path(repo_root).resolve() if repo_root else Path("game").resolve()
    src_tools_repo = Path(tools_dir).resolve() if tools_dir else (rr / "research" / "round6" / "tools")

    # Stage unedited helper folder + mark_paint.py + mount_proof.py in scratch folder outside game/
    stage_dir = Path(scratch_dir).resolve() if scratch_dir else Path("r6/tmp/helper_run").resolve()
    if stage_dir.exists():
        shutil.rmtree(stage_dir)
    shutil.copytree(helper_root, stage_dir)
    stage_tools = stage_dir / "src" / "tools"
    stage_tools.mkdir(parents=True, exist_ok=True)
    missing_in_helper_fetch = []
    for fname in ("mark_paint.py", "mount_proof.py"):
        orig_in_fetch = helper_root / "src" / "tools" / fname
        if not orig_in_fetch.exists():
            missing_in_helper_fetch.append(str(orig_in_fetch))
        shutil.copy2(src_tools_repo / fname, stage_tools / fname)

    numbers_hp2 = json.loads((stage_dir / "honest_paint_2" / "numbers.json").read_text())

    # Clear any prior imports and import strictly from stage_dir (unedited)
    for mod_name in ("hp", "hp2", "boards", "ladder_cells", "mark_paint", "mount_proof"):
        sys.modules.pop(mod_name, None)
    for p in (stage_tools, stage_dir / "src", stage_dir / "honest_paint", stage_dir / "honest_paint_2"):
        sp = str(p)
        if sp in sys.path:
            sys.path.remove(sp)
        sys.path.insert(0, sp)

    import hp as helper_hp          # unedited honest_paint/hp.py
    import hp2 as helper_hp2        # unedited honest_paint_2/hp2.py
    import boards as helper_boards  # unedited honest_paint_2/boards.py
    import mark_paint as ref_mk     # unedited copy of game/research/round6/tools/mark_paint.py
    import mount_proof as ref_mp    # unedited copy of game/research/round6/tools/mount_proof.py

    orig_sources = {
        "hp.py": helper_root / "honest_paint" / "hp.py",
        "hp2.py": helper_root / "honest_paint_2" / "hp2.py",
        "boards.py": helper_root / "honest_paint_2" / "boards.py",
        "mark_paint.py": src_tools_repo / "mark_paint.py",
        "mount_proof.py": src_tools_repo / "mount_proof.py",
    }
    loaded_modules = {}
    for label, mod in (
        ("hp.py", helper_hp),
        ("hp2.py", helper_hp2),
        ("boards.py", helper_boards),
        ("mark_paint.py", ref_mk),
        ("mount_proof.py", ref_mp),
    ):
        mp_path = Path(mod.__file__).resolve()
        sha_loaded = _sha256_file(mp_path)
        sha_orig = _sha256_file(orig_sources[label])
        assert sha_loaded == sha_orig, f"{label} sha256 mismatch vs original"
        loaded_modules[label] = {
            "loaded_path": str(mp_path),
            "source_path": str(orig_sources[label]),
            "sha256": sha_loaded,
            "matches_unedited_source": True,
        }

    # 1. Self-test the outline comparator (must-pass and must-fail)
    box = np.zeros((300, 300), dtype=bool)
    box[100:200, 100:200] = True
    box_shift2 = np.zeros((300, 300), dtype=bool)
    box_shift2[100:200, 102:202] = True
    self_pass = outline_distance_px(box, box)
    self_fail = outline_distance_px(box, box_shift2)
    assert self_pass["max_outline_dist_px"] == 0.0 and self_pass["xor_px"] == 0
    assert abs(self_fail["max_outline_dist_px"] - 2.0) < 1e-6

    # Real LA1, LA2, LA8 floors (same Round 3/4 Clean 1672x941 files named in hp3.py)
    floor_paths = {
        "LA1": rr / "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png",
        "LA2": rr / "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png",
        "LA8": rr / "references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png",
    }

    S = int(helper_hp.S_LOCAL)  # 1100
    O = S // 2                  # 550
    fixtures = [
        ("cone", "FX8-1", "LA1"),
        ("lane", "FX6-3", "LA2"),
        ("bolt", "FX8-5", "LA8"),
        ("disk", "FX6-7", "LA1"),
    ]
    fixture_results = {}
    all_honest_pass = True
    all_old_fail = True
    all_near_0445_fail = True
    all_rgb_zero = True

    for key, fx_id, floor_id in fixtures:
        ref = numbers_hp2["mark_sizes"][key]
        fl = _load_floor_crop(floor_paths[floor_id], S)

        # Helper's OWN unedited hp2.place2() and hp.grow() (0.445 L near must-fail)
        helper_card, helper_fp, helper_tk, helper_dec = helper_hp2.place2(key, (S, S), (O, O))
        helper_near_0445 = helper_hp.grow(helper_card)

        # Helper's OWN unedited RGB render via hp2.paint (+ bolt track at land's BD6 ghost strength)
        helper_rgb = helper_hp2.paint(fl, helper_fp, helper_tk, helper_dec)
        land_gs = bolt_track_ghost_strength[floor_id]
        if key == "bolt":
            M_id = helper_hp2.matrix((O, O))
            helper_hp2.pale_on(helper_rgb, helper_fp, helper_hp2.warp(helper_hp2.beam_local("lit"), (S, S), M_id), 1.0)
            helper_hp2.pale_on(helper_rgb, helper_fp, helper_hp2.warp(helper_hp2.beam_local("rest"), (S, S), M_id), land_gs)

        # Our tool via the honest_lay() wrapper (both mode='honest' and mode='card')
        res_honest = honest_lay(fx_id, 1, None, S, S, O, O, fl, mode="honest", land=floor_id)
        res_old = honest_lay(fx_id, 1, None, S, S, O, O, fl, mode="card", land=floor_id)

        cmp_honest = outline_distance_px(res_honest["footprint"], helper_fp)
        cmp_old = outline_distance_px(res_old["footprint"], helper_fp)
        cmp_near_0445 = outline_distance_px(helper_near_0445, helper_fp)

        honest_rgb_diff = int(np.count_nonzero(np.any(res_honest["out"] != helper_rgb, axis=-1)))
        old_rgb_diff = int(np.count_nonzero(np.any(res_old["out"] != helper_rgb, axis=-1)))

        ys, xs = np.nonzero(res_honest["footprint"])
        fp_w = int(xs.max() - xs.min() + 1)
        fp_h = int(ys.max() - ys.min() + 1)
        fp_area_L2 = round(float(res_honest["footprint"].sum()) / (PPL ** 2), 3)

        cys, cxs = np.nonzero(res_honest["card"])
        card_w = int(cxs.max() - cxs.min() + 1)
        card_h = int(cys.max() - cys.min() + 1)

        honest_ok = (cmp_honest["max_outline_dist_px"] <= 1.0) and (res_honest["overflow"] == 0)
        old_fails = cmp_old["max_outline_dist_px"] > 1.0
        near_fails = cmp_near_0445["max_outline_dist_px"] > 1.0
        rgb_ok = honest_rgb_diff == 0

        all_honest_pass &= honest_ok
        all_old_fail &= old_fails
        all_near_0445_fail &= near_fails
        all_rgb_zero &= rgb_ok

        fixture_results[key] = {
            "fixture": fx_id,
            "floor": floor_id,
            "floor_path": str(floor_paths[floor_id]),
            "canvas_px": [S, S],
            "origin_px": [O, O],
            "card_px": [card_w, card_h],
            "helper_numbers_card_px": ref["card_px"],
            "footprint_px": [fp_w, fp_h],
            "helper_numbers_footprint_px": ref["footprint_px"],
            "footprint_area_L2": fp_area_L2,
            "helper_numbers_footprint_area_L2": ref["footprint_area_L2"],
            "honest_lay_vs_helper_hp2": cmp_honest,
            "old_card_vs_helper_hp2": cmp_old,
            "near_must_fail_hp_grow_0445_vs_helper_hp2": cmp_near_0445,
            "honest_rgb_diff_px_vs_helper_hp2": honest_rgb_diff,
            "old_card_rgb_diff_px_vs_helper_hp2": old_rgb_diff,
            "honest_overflow_px": res_honest["overflow"],
            "old_overflow_px": res_old["overflow"],
            "honest_pass_le_1px": honest_ok,
            "old_must_fail_gt_1px": old_fails,
            "near_0445_must_fail_gt_1px": near_fails,
        }

    # 4. PEF22 Finding 1 must-pass: card input as dict in L AND as h x w bool card mask
    dummy_floor = np.full((700, 700, 3), 120, dtype=np.uint8)

    # (a) Custom card dict in L: FX6-7 at radius 0.508 L (~98x98 px, matching horse_builder_a's C1 take-3 disk)
    custom_dict = {"radius": 0.508}
    res_dict = honest_lay("FX6-7", 1, custom_dict, 700, 700, 350, 350, dummy_floor, mode="honest")
    ref_dict_fp = helper_hp2.footprint(res_dict["card"])
    cmp_dict_vs_true_offset = outline_distance_px(res_dict["footprint"], ref_dict_fp)
    res_default_disk = honest_lay("FX6-7", 1, None, 700, 700, 350, 350, dummy_floor, mode="honest")
    cmp_dict_vs_default = outline_distance_px(res_dict["footprint"], res_default_disk["footprint"])

    # (b) Custom h x w bool card mask: non-default 240 x 18 px FX8-5 bolt mask (matching horse_builder_a)
    custom_mask = np.zeros((700, 700), dtype=bool)
    custom_mask[350 - 9:350 + 9, 350 - 120:350 + 120] = True
    res_mask = honest_lay("FX8-5", 1, custom_mask, 700, 700, 350, 350, dummy_floor, mode="honest")
    ref_mask_fp = helper_hp2.footprint(custom_mask)
    cmp_mask_vs_true_offset = outline_distance_px(res_mask["footprint"], ref_mask_fp)
    res_default_bolt = honest_lay("FX8-5", 1, None, 700, 700, 350, 350, dummy_floor, mode="honest")
    cmp_mask_vs_default = outline_distance_px(res_mask["footprint"], res_default_bolt["footprint"])

    card_input_pass = bool(
        cmp_dict_vs_true_offset["max_outline_dist_px"] <= 1.0
        and cmp_dict_vs_default["max_outline_dist_px"] > 1.0
        and res_dict["overflow"] == 0
        and cmp_mask_vs_true_offset["max_outline_dist_px"] <= 1.0
        and cmp_mask_vs_default["max_outline_dist_px"] > 1.0
        and res_mask["overflow"] == 0
    )

    # 5. PEF22 Finding 2 must-pass: FX6-1 (Released Bolt) whole 5.00 L track present at stage 1
    fx6_1_floor = np.full((S, S, 3), 120, dtype=np.uint8)
    fx6_1_layers = build_honest_layers("FX6-1", 1, S, S, O, O, mode="honest")
    fx6_1_res = honest_lay("FX6-1", 1, None, S, S, O, O, fx6_1_floor, mode="honest")
    fx6_1_old = honest_lay("FX6-1", 1, None, S, S, O, O, fx6_1_floor, mode="card")
    fx6_1_ref_fp = helper_hp2.footprint(fx6_1_res["card"])
    cmp_fx6_1_fp = outline_distance_px(fx6_1_res["footprint"], fx6_1_ref_fp)
    cmp_fx6_1_old = outline_distance_px(fx6_1_old["footprint"], fx6_1_ref_fp)
    fys, fxs = np.nonzero(fx6_1_res["footprint"])
    cys1, cxs1 = np.nonzero(fx6_1_res["card"])
    bolt_lit_px = int(fx6_1_layers.bolt_lit.sum()) if fx6_1_layers.bolt_lit is not None else 0
    bolt_rest_px = int(fx6_1_layers.bolt_rest.sum()) if fx6_1_layers.bolt_rest is not None else 0
    fx6_1_whole_track_pass = bool(
        bolt_lit_px > 0
        and bolt_rest_px > 0
        and cmp_fx6_1_fp["max_outline_dist_px"] <= 1.0
        and cmp_fx6_1_old["max_outline_dist_px"] > 1.0
        and fx6_1_res["overflow"] == 0
    )

    # 5b. PEF24 Item 1: Board B2's five turned marks at their bearings (numbers.json boardB2)
    #     via helper's unedited hp2.place2 vs honest_lay() by the mask route (no overlap picture saved).
    PW, PH, PAD = int(helper_hp.PW), int(helper_hp.PH), int(helper_hp.PAD)
    b2_w, b2_h = PW + 2 * PAD, PH + 2 * PAD
    b2_size = (b2_w, b2_h)
    b2_deg = helper_hp.DEG
    b2_u = helper_hp.u
    kn1_path = rr / "references/drafts/round-3/clean/Rouge lite Game - Round 3 KN1 - Clean - 1672x941.png"
    kn1_rig = ref_mp.resize_rig(ref_mp.transparent_rig(Image.open(kn1_path)), 91) + (0.49,)
    b2_P = np.array(helper_hp.rider_pivot((PAD + PW / 2, PAD + 0.47 * PH), kn1_rig), dtype=float)
    b2_piv_frame = [round(float(b2_P[0] - PAD), 2), round(float(b2_P[1] - PAD), 2)]
    b2_specs = [
        ("Lit Fuse disk", "disk", "FX6-7", b2_P + 1.2 * PPL * b2_u(b2_deg["disk"]), (0, 0), (1, 0), b2_deg["disk"]),
        ("Ram lane", "lane", "FX6-3", b2_P + 2.0 * PPL * b2_u(b2_deg["lane"]), (round(1.6 * PPL), 0), tuple(-b2_u(b2_deg["lane"])), b2_deg["lane"]),
        ("Single Bolt line", "bolt", "FX8-5", b2_P + 4.0 * PPL * b2_u(b2_deg["bolt"]), helper_boards.SRC, tuple(-b2_u(b2_deg["bolt"])), b2_deg["bolt"]),
        ("Hook cone 1", "cone", "FX8-1", b2_P + 0.85 * PPL * b2_u(b2_deg["cone1"]), helper_hp.APEX, tuple(-b2_u(b2_deg["cone1"])), b2_deg["cone1"]),
        ("Hook cone 2", "cone", "FX8-1", b2_P + 0.85 * PPL * b2_u(b2_deg["cone2"]), helper_hp.APEX, tuple(-b2_u(b2_deg["cone2"])), b2_deg["cone2"]),
    ]
    b2_expected = {m["mark"]: int(m["px"]) for m in numbers_hp2["boardB2"]["marks"]}
    b2_blank = np.full((b2_h, b2_w, 3), 120, dtype=np.uint8)
    b2_results = {}
    all_b2_pass = True
    for name, kind, fx_id, t_xy, anchor, d_vec, deg_val in b2_specs:
        h_card, h_fp, _, _ = helper_hp2.place2(kind, b2_size, tuple(t_xy), anchor, d_vec)
        res_b2_h = honest_lay(fx_id, 1, h_card, b2_w, b2_h, b2_w // 2, b2_h // 2, b2_blank, mode="honest")
        res_b2_c = honest_lay(fx_id, 1, h_card, b2_w, b2_h, b2_w // 2, b2_h // 2, b2_blank, mode="card")
        cmp_b2_h = outline_distance_px(res_b2_h["footprint"], h_fp)
        cmp_b2_c = outline_distance_px(res_b2_c["footprint"], h_fp)
        exp_px = b2_expected[name]
        got_px = int(res_b2_h["footprint"].sum())
        helper_px = int(h_fp.sum())
        ok = (
            got_px == exp_px
            and helper_px == exp_px
            and cmp_b2_h["max_outline_dist_px"] <= 1.0
            and cmp_b2_c["max_outline_dist_px"] > 1.0
            and res_b2_h["overflow"] == 0
        )
        all_b2_pass &= ok
        b2_results[name] = {
            "fixture": fx_id,
            "bearing_deg": int(deg_val),
            "expected_numbers_px": exp_px,
            "helper_hp2_px": helper_px,
            "honest_lay_mask_route_px": got_px,
            "honest_vs_helper_hp2": cmp_b2_h,
            "old_card_vs_helper_hp2_must_fail": cmp_b2_c,
            "overflow_px": res_b2_h["overflow"],
            "pass": ok,
        }

    # 6. Code-level proof of paint_overlap (stacked cap=2 default + union must-fail)
    cone_h = build_honest_layers("FX8-1", 1, 700, 700, 350, 350, mode="honest", time_to_land=0.5, start_order=0)
    one_single, _, _, _ = paint_single(dummy_floor, cone_h)
    one_overlap, _ = paint_overlap(dummy_floor, [cone_h])
    overlap_single_diff_px = int(np.count_nonzero(np.any(one_single != one_overlap, axis=-1)))

    lane_h = build_honest_layers("FX6-3", 1, 700, 700, 390, 350, mode="honest", time_to_land=1.0, start_order=1)
    _, ov_stats = paint_overlap(dummy_floor, [lane_h, cone_h])
    _, ov_union_stats = paint_overlap(dummy_floor, [lane_h, cone_h], overlap_paint="union")

    # 7. Point 5 (slow-only Briar Snags stays card size), Point 6 (shot lift), Point 1 (wall clip after grow)
    briar = build_honest_layers("FX9-3 Briar Snags", 1, 700, 700, 350, 350, mode="honest")
    briar_xor = int(np.count_nonzero(briar.footprint ^ briar.card_mask))
    lift_px = round(shot_flight_offset_px(), 3)

    wall = np.zeros((700, 700), dtype=bool)
    wall[:, 410:] = True
    disk_clipped = build_honest_layers("FX6-7", 1, 700, 700, 350, 350, mode="honest", wall_mask=wall)
    clipped_overlap_wall = int(np.count_nonzero(disk_clipped.footprint & wall))

    report = {
        "proof_method": "Staged unedited helper folder + game/research/round6/tools/{mark_paint.py, mount_proof.py} into scratch dir outside game/; imported unedited hp.py, hp2.py, boards.py; tested via mark_paint7.honest_lay() wrapper on hp.S_LOCAL=1100 canvas and real LA1/LA2/LA8 floors.",
        "scratch_dir": str(stage_dir),
        "missing_in_helper_fetch_supplied_from_repo": missing_in_helper_fetch,
        "loaded_helper_modules": loaded_modules,
        "comparator_self_test": {
            "must_pass_0px_shift": self_pass,
            "must_fail_2px_shift": self_fail,
        },
        "settings": {
            "PPL": PPL,
            "rider_hurt_radius_L": rider_hurt_radius_L,
            "clearance_pad_L": clearance_pad_L,
            "mark_paint_outset_L": mark_paint_outset_L,
            "cone_front_inset_L": cone_front_inset_L,
            "bolt_track_ghost_strength": bolt_track_ghost_strength,
            "bolt_track_lit_strength": bolt_track_lit_strength,
            "shot_flight_height_L": shot_flight_height_L,
            "mark_overlap_paint": mark_overlap_paint,
            "mark_overlap_wash_cap": mark_overlap_wash_cap,
            "mark_draw_order": mark_draw_order,
            "overlap_pale_line_px": overlap_pale_line_px,
            "DARK_PX": DARK_PX,
            "LIGHT_PX": LIGHT_PX,
        },
        "fixtures": fixture_results,
        "pef22_card_input_must_pass": {
            "custom_card_dict_FX6_7_r0508": {
                "card_dict_L": custom_dict,
                "vs_helper_hp2_footprint": cmp_dict_vs_true_offset,
                "vs_default_round6_fixture_must_differ": cmp_dict_vs_default,
                "overflow_px": res_dict["overflow"],
            },
            "custom_card_mask_FX8_5_240x18": {
                "card_mask_px": [240, 18],
                "vs_helper_hp2_footprint": cmp_mask_vs_true_offset,
                "vs_default_round6_fixture_must_differ": cmp_mask_vs_default,
                "overflow_px": res_mask["overflow"],
            },
            "pass": card_input_pass,
        },
        "pef22_fx6_1_whole_track_stage1": {
            "whole_track_length_L": 5.0,
            "source_reference": "game/research/round6/tools/mark_paint.py line 67 (LAYOUT['FX6-1']: '5.00 L travel, 0.22 L shot disk') and line 274",
            "card_bbox_px": [int(cxs1.max() - cxs1.min() + 1), int(cys1.max() - cys1.min() + 1)],
            "footprint_bbox_px": [int(fxs.max() - fxs.min() + 1), int(fys.max() - fys.min() + 1)],
            "bolt_lit_px": bolt_lit_px,
            "bolt_rest_px": bolt_rest_px,
            "honest_vs_helper_hp2_footprint": cmp_fx6_1_fp,
            "old_card_mode_vs_helper_hp2_footprint_must_fail": cmp_fx6_1_old,
            "overflow_px": fx6_1_res["overflow"],
            "pass": fx6_1_whole_track_pass,
        },
        "pef24_board_b2_turned_marks": {
            "canvas_px": [b2_w, b2_h],
            "rider_pivot_in_frame": b2_piv_frame,
            "marks": b2_results,
            "pass": all_b2_pass,
        },
        "overlap_code_check": {
            "single_mark_diff_vs_paint_single_px": overlap_single_diff_px,
            "two_mark_union_px": ov_stats["union_px"],
            "two_mark_stacked_dropped_dark_rim_px": ov_stats["dropped_dark_rim_px"],
            "two_mark_union_dropped_dark_rim_px": ov_union_stats["dropped_dark_rim_px"],
        },
        "point5_briar_snags_card_size_xor_px": briar_xor,
        "point6_shot_flight_lift_px": lift_px,
        "point1_wall_clip_after_grow_leak_px": clipped_overlap_wall,
        "all_honest_pass": all_honest_pass,
        "all_old_must_fail": all_old_fail,
        "all_near_0445_must_fail": all_near_0445_fail,
        "all_real_floor_rgb_zero_diff": all_rgb_zero,
        "pef22_card_input_pass": card_input_pass,
        "pef22_fx6_1_whole_track_pass": fx6_1_whole_track_pass,
        "pef24_board_b2_pass": all_b2_pass,
        "overall_pass": bool(
            all_honest_pass and all_old_fail and all_near_0445_fail and all_rgb_zero
            and card_input_pass and fx6_1_whole_track_pass and all_b2_pass
            and overlap_single_diff_px == 0
            and ov_stats["dropped_dark_rim_px"] == 0
            and ov_union_stats["dropped_dark_rim_px"] > 0
            and briar_xor == 0 and clipped_overlap_wall == 0
        ),
    }
    (out_dir / "m1_proof_report.json").write_text(json.dumps(report, indent=2) + "\n")
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description="Round 7 honest floor-mark painter (M1)")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_paint = sub.add_parser("paint", help="Paint one mark onto a floor PNG/JPG")
    p_paint.add_argument("--mark", required=True, help="Fixture ID (e.g. FX8-1, FX6-3, FX8-5, FX6-7)")
    p_paint.add_argument("--stage", type=int, default=1, choices=[0, 1, 2, 3])
    p_paint.add_argument("--floor", required=True, help="Input RGB floor image path")
    p_paint.add_argument("--out", required=True, help="Output PNG path")
    p_paint.add_argument("--mode", default="honest", choices=["honest", "card"])
    p_paint.add_argument("--cx", type=int, default=None)
    p_paint.add_argument("--cy", type=int, default=None)
    p_paint.add_argument("--rot", type=float, default=0.0, help="Rotation in degrees")
    p_paint.add_argument("--outset-L", type=float, default=mark_paint_outset_L)
    p_paint.add_argument("--cone-inset-L", type=float, default=cone_front_inset_L)
    p_paint.add_argument("--ghost-strength", type=float, default=None, help="Override bolt track ghost strength (default: LA1..LA8 table or BD1 rule)")
    p_paint.add_argument("--land", default=None, help="Land code LA1..LA8 for bolt_track_ghost_strength lookup")
    p_paint.add_argument("--mask-out", default=None, help="Optional PNG path for painted footprint binary mask")

    p_proof = sub.add_parser("proof", help="Run M1 proof against helper's four fixtures")
    p_proof.add_argument("--helper-root", required=True, help="Path to g23_ladder_sheet_builder folder")
    p_proof.add_argument("--out", required=True, help="Output directory for m1_proof_report.json")

    args = ap.parse_args()
    if args.cmd == "paint":
        floor = np.array(Image.open(args.floor).convert("RGB"))
        center = None if (args.cx is None or args.cy is None) else (args.cx, args.cy)
        out_img, layers = paint_mark_on_floor(
            floor, args.mark, args.stage, center,
            mode=args.mode, rotation_deg=args.rot,
            outset_L=args.outset_L, cone_inset_L=args.cone_inset_L,
            ghost_strength=args.ghost_strength, land=args.land,
        )
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(out_img).save(args.out)
        if args.mask_out:
            Image.fromarray(np.uint8(layers.footprint) * 255).save(args.mask_out)
    elif args.cmd == "proof":
        rep = run_m1_proof(Path(args.helper_root), Path(args.out))
        print(json.dumps(rep, indent=2))
        if not rep["overall_pass"]:
            raise SystemExit(1)


if __name__ == "__main__":
    main()
