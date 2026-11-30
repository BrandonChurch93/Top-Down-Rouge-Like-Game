#!/usr/bin/env python3
"""lay6.py -- Round 6 stand-alone mark overlay, plate, and measurement tool.

Dependencies: Python 3, Pillow (PIL), and NumPy ONLY (no OpenCV/SciPy).
Works on any builder's machine with optional read-only repo at game/.

Quick usage:
  # 1. Lay a named shape onto a strip frame at the frame's own px-per-L:
  python3 r6/tools/lay6.py lay --bg frame.jpg --out out.png --mask-out out_mask.png \\
      --shape lane --width-L 1.0 --length-L 3.5 --x 480 --y 520 --heading 0 \\
      --ppl 112.0 --kind danger --motion chevrons --progress 0.5

  # 2. Lay a harmless cue (e.g. Briar Snags broken root circle, amber or neutral):
  python3 r6/tools/lay6.py lay --bg frame.jpg --out out.png --mask-out out_mask.png \\
      --shape root-circle --diameter-L 0.90 --x 880 --y 540 --ppl 120.0 \\
      --kind cue --palette amber

  # 3. Lay an existing mask image (alpha or grayscale > 127) at a position & scale:
  python3 r6/tools/lay6.py lay --bg frame.jpg --out out.png --mask mark_mask.png \\
      --x 500 --y 400 --width-L 1.9 --ppl 112.0 --kind danger --progress 0.5

  # 4. Make a plain-ground plate of a mark at card numbers:
  python3 r6/tools/lay6.py plate --out plate.png --shape cone --radius-L 0.75 \\
      --angle-deg 55 --ppl 96.4 --floor '#566444' --progress 0.5

  # 5. Measure edge contrast (LR160) and mark geometry (px and L) for tests/<TILE>.json:
  python3 r6/tools/lay6.py measure --rendered out.png --bg frame.jpg \\
      --mask out_mask.png --ppl 112.0 --heading 0 --kind danger

Shapes supported (--shape):
  lane          : Rectangular charge/thrust lane (--width-L, --length-L, --heading;
                  anchor x,y is the start-edge centre, extending forward along heading).
  cone          : Sector fan (--radius-L, --angle-deg, --heading; anchor x,y is apex).
  circle        : Filled disk (--radius-L or --diameter-L; anchor x,y is centre).
  ring          : Hollow ring (--radius-L or --diameter-L, --band-L; anchor x,y is centre).
  broken-circle : 3-arc neutral spawn/cue ring (--diameter-L, --band-L).
  root-circle   : Irregular broken Briar Snags root ring (--diameter-L, --band-L).
  bolt          : Narrow pre-release or active bolt line (--length-L, --width-L, --heading).
  curved-bolt   : Curved bolt line (--length-L chord, --width-L, --bend-L, --heading).
  chevron       : Off-screen / entry chevron (--width-L or --radius-L, --heading).
  box           : Centered box/clamp (--width-L, --length-L, --heading; anchor x,y is centre).
  fissure       : Tapered fissure strip (--length-L, --width-L, --heading; anchor x,y is start).
  arena-ring    : Arena boundary band (--diameter-L playable, --outer-L outer; default 16.0 / 16.8 L).

Paint & edge rules (LR160 / LR161):
  - Reference scale: 96.4 px/L (upright phone) -> 6 px dark outer edge, 3 px pale inner edge,
    both strictly INSIDE the mark mask (zero overflow). Scaled proportionally by ppl / 96.4.
  - Danger paint (--kind danger, palette default): #240812 outer, #FF9EB5 inner, #E63962 core, #CD2449 accent.
  - Harmless cue paint (--kind cue): neutral (#30343C / #DEDFDD / #796A53) or amber (#2E1A04 / #FFE4A8 / #C88A2E).
  - Timing cues (--motion chevrons|sweep|ticks|fill|none, --progress 0..1) never rest on colour alone.
"""

import argparse
import json
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

REF_PPL = 96.4
REF_DARK_PX = 6.0
REF_LIGHT_PX = 3.0
CONTRAST_LIMIT = 3.0
PAIRED_LIMIT = 0.95

PALETTES = {
    "default":     ("#240812", "#FF9EB5", "#E63962", "#CD2449"),
    "red_green":   ("#0A1633", "#A6E9FF", "#2E86FF", "#1A75FF"),
    "blue_yellow": ("#260904", "#FFD6C2", "#F05024", "#E03A14"),
    "neutral":     ("#30343C", "#DEDFDD", "#796A53", "#796A53"),
    "amber":       ("#2E1A04", "#FFE4A8", "#C88A2E", "#A86D18"),
}

FLOOR_REFS = {
    "LA1": "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png",
    "LA2": "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png",
    "LA8": "references/drafts/round-3/clean/Rouge lite Game - Round 3 LA8 - Clean - 1672x941.png",
}


def hex_rgb(value: str) -> np.ndarray:
    v = value.lstrip("#")
    return np.array([int(v[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.uint8)


def luminance(im: np.ndarray) -> np.ndarray:
    x = np.asarray(im, dtype=np.float32) / 255.0
    x = np.where(x <= 0.04045, x / 12.92, np.power((x + 0.055) / 1.055, 2.4))
    return x[..., 0] * 0.2126 + x[..., 1] * 0.7152 + x[..., 2] * 0.0722


def to_grey(im: np.ndarray) -> np.ndarray:
    y = luminance(im)
    g = np.where(y <= 0.0031308, y * 12.92, 1.055 * np.power(np.maximum(y, 0.0), 1.0 / 2.4) - 0.055)
    g = np.asarray(np.rint(np.clip(g, 0.0, 1.0) * 255.0), dtype=np.uint8)
    return np.repeat(g[..., None], 3, axis=-1)


def ratio_y(y: np.ndarray, z: np.ndarray) -> np.ndarray:
    return (np.maximum(y, z) + 0.05) / (np.minimum(y, z) + 0.05)


def alpha_blend(dst: np.ndarray, col: np.ndarray, mask: np.ndarray, weight: float = 1.0) -> None:
    if not np.any(mask):
        return
    if weight >= 1.0:
        dst[mask] = col
    else:
        dst[mask] = np.rint(dst[mask].astype(np.float32) * (1.0 - weight) + col.astype(np.float32) * weight).astype(np.uint8)


# --- Pure-NumPy exact 2D Euclidean Distance Transform (Felzenszwalb & Huttenlocher 2012) ---

def _edt1d_batch(f: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Exact 1D squared Euclidean distance transform along axis 1 (vectorized across rows).
    Returns (dist_sq, argmin_col) with same shape as f.
    """
    m, n = f.shape
    v = np.zeros((m, n), dtype=np.int32)
    z = np.full((m, n + 1), np.inf, dtype=np.float64)
    z[:, 0] = -np.inf
    k = np.zeros(m, dtype=np.int32)
    rows = np.arange(m)
    INF = 1e18

    for q in range(1, n):
        fq = f[:, q]
        # Only update rows where fq < INF
        active = fq < INF
        if not np.any(active):
            continue
        ar = rows[active]
        while True:
            vk = v[ar, k[ar]]
            s = ((fq[ar] + q * q) - (f[ar, vk] + vk * vk)) / (2.0 * (q - vk))
            back = s <= z[ar, k[ar]]
            if not np.any(back):
                k[ar] += 1
                v[ar, k[ar]] = q
                z[ar, k[ar]] = s
                z[ar, k[ar] + 1] = np.inf
                break
            done = ~back
            if np.any(done):
                dr = ar[done]
                k[dr] += 1
                v[dr, k[dr]] = q
                z[dr, k[dr]] = s[done]
                z[dr, k[dr] + 1] = np.inf
            ar = ar[back]
            k[ar] -= 1

    out = np.empty((m, n), dtype=np.float64)
    arg = np.empty((m, n), dtype=np.int32)
    idx = np.zeros(m, dtype=np.int32)
    for q in range(n):
        while True:
            adv = z[rows, idx + 1] < q
            if not np.any(adv):
                break
            idx[adv] += 1
        vk = v[rows, idx]
        out[:, q] = (q - vk) ** 2 + f[rows, vk]
        arg[:, q] = vk
    return out, arg


def edt2d_with_nearest(binary_zero_targets: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Exact 2D Euclidean distance from every pixel to the nearest False (0) pixel.
    Returns (dist_float32, nearest_y, nearest_x).
    """
    INF = 1e20
    f = np.where(binary_zero_targets, INF, 0.0)
    d1, argx = _edt1d_batch(f)
    d2T, argyT = _edt1d_batch(d1.T)
    dist = np.sqrt(np.maximum(d2T.T, 0.0)).astype(np.float32)
    ny = argyT.T
    nx = argx[ny, np.arange(f.shape[1])[None, :]]
    return dist, ny, nx


def edt_inside_mask(mask: np.ndarray) -> np.ndarray:
    """Exact Euclidean distance from each True pixel in mask to the nearest False pixel.
    Computes on the tight bounding box of mask (+2 px pad) for speed.
    """
    h, w = mask.shape
    dt = np.zeros((h, w), dtype=np.float32)
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return dt
    y0 = max(0, int(ys.min()) - 2)
    y1 = min(h, int(ys.max()) + 3)
    x0 = max(0, int(xs.min()) - 2)
    x1 = min(w, int(xs.max()) + 3)
    sub = np.zeros((y1 - y0 + 2, x1 - x0 + 2), dtype=bool)
    sub[1:-1, 1:-1] = mask[y0:y1, x0:x1]
    d, _, _ = edt2d_with_nearest(sub)
    dt[y0:y1, x0:x1] = d[1:-1, 1:-1]
    return dt


def dilate_disk(mask: np.ndarray, radius_px: float) -> np.ndarray:
    if not np.any(mask) or radius_px <= 0:
        return mask.copy()
    h, w = mask.shape
    ys, xs = np.nonzero(mask)
    pad = int(math.ceil(radius_px)) + 2
    y0, y1 = max(0, int(ys.min()) - pad), min(h, int(ys.max()) + pad + 1)
    x0, x1 = max(0, int(xs.min()) - pad), min(w, int(xs.max()) + pad + 1)
    d, _, _ = edt2d_with_nearest(~mask[y0:y1, x0:x1])
    out = np.zeros((h, w), dtype=bool)
    out[y0:y1, x0:x1] = d <= radius_px
    return out


# --- Shape builders ---

def _rot(pts, cx, cy, deg, squash=1.0):
    a = math.radians(deg)
    ca, sa = math.cos(a), math.sin(a)
    res = []
    for lx, ly in pts:
        rx = lx * ca - ly * sa
        ry = (lx * sa + ly * ca) * squash
        res.append((cx + rx, cy + ry))
    return res


def build_shape_masks(
    size: tuple[int, int],
    shape: str,
    x: float,
    y: float,
    ppl: float,
    heading: float = 0.0,
    width_px: float = None,
    length_px: float = None,
    radius_px: float = None,
    outer_px: float = None,
    band_px: float = None,
    angle_deg: float = 55.0,
    bend_px: float = None,
    squash: float = 1.0,
    motion: str = "none",
    progress: float = 0.5,
) -> tuple[np.ndarray, np.ndarray]:
    """Return (mask_bool, motion_bool) on a (W, H) canvas."""
    w, h = size
    im_m = Image.new("L", (w, h), 0)
    im_t = Image.new("L", (w, h), 0)
    dm = ImageDraw.Draw(im_m)
    dt = ImageDraw.Draw(im_t)

    scale = ppl / REF_PPL
    stroke_tick = max(2, int(round(REF_LIGHT_PX * scale)))
    p = float(np.clip(progress, 0.0, 1.0))

    if shape == "lane":
        L = length_px if length_px is not None else 3.5 * ppl
        W = width_px if width_px is not None else 1.0 * ppl
        hw = W / 2.0
        pts = _rot([(0, -hw), (L, -hw), (L, hw), (0, hw)], x, y, heading, squash)
        dm.polygon(pts, fill=255)
        if motion == "chevrons":
            step = max(W * 0.75, 0.55 * ppl)
            count = max(2, int(L // step))
            offset = (p * step) % step
            s = min(hw * 0.55, 0.22 * ppl)
            for i in range(count + 1):
                cx_l = offset + i * step
                if s < cx_l < L - s:
                    cpts = _rot([(cx_l - s * 0.65, -s), (cx_l + s * 0.55, 0), (cx_l - s * 0.65, s)], x, y, heading, squash)
                    dt.line(cpts, fill=255, width=stroke_tick, joint="curve")
        elif motion in ("sweep", "fill"):
            cx_l = max(0.08 * L, min(0.95 * L, p * L))
            if motion == "sweep":
                bw = max(stroke_tick * 2, 0.08 * L)
                bpts = _rot([(cx_l - bw * 0.5, -hw), (cx_l + bw * 0.5, -hw),
                             (cx_l + bw * 0.5, hw), (cx_l - bw * 0.5, hw)], x, y, heading, squash)
                dt.polygon(bpts, fill=255)
            else:
                bpts = _rot([(0, -hw), (cx_l, -hw), (cx_l, hw), (0, hw)], x, y, heading, squash)
                dt.polygon(bpts, fill=255)

    elif shape == "box":
        L = length_px if length_px is not None else 0.80 * ppl
        W = width_px if width_px is not None else 0.62 * ppl
        hl, hw = L / 2.0, W / 2.0
        pts = _rot([(-hl, -hw), (hl, -hw), (hl, hw), (-hl, hw)], x, y, heading, squash)
        dm.polygon(pts, fill=255)
        if motion in ("sweep", "fill"):
            cx_l = -hl + p * L
            dt.line(_rot([(cx_l, -hw), (cx_l, hw)], x, y, heading, squash), fill=255, width=stroke_tick)

    elif shape == "cone":
        R = radius_px if radius_px is not None else 0.75 * ppl
        half = angle_deg / 2.0
        n = max(16, int(math.ceil(angle_deg)))
        angles = np.linspace(-half, half, n)
        pts = [(0.0, 0.0)] + [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a))) for a in angles]
        dm.polygon(_rot(pts, x, y, heading, squash), fill=255)
        if motion in ("sweep", "fill"):
            rr = max(0.15 * R, p * R)
            arc_pts = [(rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))) for a in angles]
            dt.line(_rot(arc_pts, x, y, heading, squash), fill=255, width=stroke_tick)
        elif motion == "chevrons":
            for frac in (0.35 + 0.25 * p, 0.65 + 0.25 * p):
                if frac < 0.92:
                    rr = frac * R
                    arc_pts = [(rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))) for a in angles]
                    dt.line(_rot(arc_pts, x, y, heading, squash), fill=255, width=stroke_tick)

    elif shape == "circle":
        R = radius_px if radius_px is not None else 1.35 * ppl
        n = 64
        angles = np.linspace(0, 360, n, endpoint=False)
        pts = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a))) for a in angles]
        dm.polygon(_rot(pts, x, y, 0.0, squash), fill=255)
        if motion == "fill":
            rr = max(0.12 * R, p * R)
            in_pts = [(rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))) for a in angles]
            dt.line(_rot(in_pts + [in_pts[0]], x, y, 0.0, squash), fill=255, width=stroke_tick)
        elif motion == "ticks":
            for i in range(6):
                a = math.radians(i * 60.0 + p * 60.0)
                tpts = [(R * 0.55 * math.cos(a), R * 0.55 * math.sin(a)),
                        (R * 0.85 * math.cos(a), R * 0.85 * math.sin(a))]
                dt.line(_rot(tpts, x, y, 0.0, squash), fill=255, width=stroke_tick)

    elif shape in ("ring", "arena-ring"):
        if shape == "arena-ring":
            R_in = radius_px if radius_px is not None else 8.0 * ppl
            R_out = outer_px if outer_px is not None else (R_in + (band_px if band_px is not None else 0.40 * ppl))
        else:
            R_out = radius_px if radius_px is not None else 0.90 * ppl
            bw = band_px if band_px is not None else max(18.0 * scale, 0.22 * ppl)
            R_in = max(0.0, R_out - bw)
        n = 96
        angles = np.linspace(0, 360, n, endpoint=False)
        outer_pts = _rot([(R_out * math.cos(math.radians(a)), R_out * math.sin(math.radians(a))) for a in angles], x, y, 0.0, squash)
        dm.polygon(outer_pts, fill=255)
        if R_in > 0:
            inner_pts = _rot([(R_in * math.cos(math.radians(a)), R_in * math.sin(math.radians(a))) for a in angles], x, y, 0.0, squash)
            dm.polygon(inner_pts, fill=0)
        if motion == "ticks":
            r_mid = 0.5 * (R_in + R_out)
            for i in range(12):
                a = math.radians(i * 30.0 + p * 30.0)
                tpts = [(R_in * math.cos(a), R_in * math.sin(a)), (R_out * math.cos(a), R_out * math.sin(a))]
                dt.line(_rot(tpts, x, y, 0.0, squash), fill=255, width=stroke_tick)

    elif shape in ("broken-circle", "root-circle"):
        R = radius_px if radius_px is not None else 0.45 * ppl
        bw = band_px if band_px is not None else max(20.0 * scale, 0.18 * ppl)
        # Ensure ring band is wide enough for dark(6)+pale(3)+pale(3)+dark(6) = 18*scale px
        bw = max(bw, (2.0 * (REF_DARK_PX + REF_LIGHT_PX) + 2.0) * scale)
        R_in = max(4.0, R - bw * 0.5)
        R_out = R + bw * 0.5
        if shape == "broken-circle":
            arcs = [(15, 105), (135, 225), (255, 345)]
        else:
            # 4 irregular broken root arcs with organic wobble
            arcs = [(8, 86), (102, 174), (192, 266), (282, 352)]
        for a0, a1 in arcs:
            ang = np.linspace(a0, a1, 24)
            wob = 1.0 + (0.05 * np.sin(np.deg2rad(ang * 5.0)) if shape == "root-circle" else 0.0)
            out_p = [(R_out * wob[i] * math.cos(math.radians(ang[i])),
                      R_out * wob[i] * math.sin(math.radians(ang[i]))) for i in range(len(ang))]
            in_p = [(R_in * wob[i] * math.cos(math.radians(ang[i])),
                     R_in * wob[i] * math.sin(math.radians(ang[i]))) for i in reversed(range(len(ang)))]
            dm.polygon(_rot(out_p + in_p, x, y, heading, squash), fill=255)

    elif shape == "bolt":
        L = length_px if length_px is not None else 5.0 * ppl
        W = width_px if width_px is not None else 0.22 * ppl
        W = max(W, (2.0 * (REF_DARK_PX + REF_LIGHT_PX) + 1.0) * scale)
        hw = W / 2.0
        pts = _rot([(0, -hw), (L, -hw), (L, hw), (0, hw)], x, y, heading, squash)
        dm.polygon(pts, fill=255)
        if motion in ("sweep", "chevrons", "fill"):
            cx_l = max(hw, min(L - hw, p * L))
            tpts = _rot([(max(0, cx_l - 0.35 * ppl), 0), (cx_l, 0)], x, y, heading, squash)
            dt.line(tpts, fill=255, width=stroke_tick)

    elif shape == "curved-bolt":
        L = length_px if length_px is not None else 5.0 * ppl
        W = width_px if width_px is not None else 0.22 * ppl
        W = max(W, (2.0 * (REF_DARK_PX + REF_LIGHT_PX) + 1.0) * scale)
        B = bend_px if bend_px is not None else 1.0 * ppl
        ts = np.linspace(0.0, 1.0, 48)
        cx_arr = ts * L
        cy_arr = 4.0 * ts * (1.0 - ts) * B
        # Compute normals
        dx = np.gradient(cx_arr)
        dy = np.gradient(cy_arr)
        ln = np.hypot(dx, dy) + 1e-6
        nx, ny = -dy / ln, dx / ln
        hw = W / 2.0
        top = [(cx_arr[i] + nx[i] * hw, cy_arr[i] + ny[i] * hw) for i in range(len(ts))]
        bot = [(cx_arr[i] - nx[i] * hw, cy_arr[i] - ny[i] * hw) for i in reversed(range(len(ts)))]
        dm.polygon(_rot(top + bot, x, y, heading, squash), fill=255)

    elif shape == "fissure":
        L = length_px if length_px is not None else 1.90 * ppl
        W = width_px if width_px is not None else 0.65 * ppl
        hw = W / 2.0
        pts = [(0, -hw * 0.55), (L * 0.30, -hw), (L * 0.72, -hw * 0.85), (L, -hw * 0.30),
               (L, hw * 0.30), (L * 0.72, hw * 0.85), (L * 0.30, hw), (0, hw * 0.55)]
        dm.polygon(_rot(pts, x, y, heading, squash), fill=255)

    elif shape == "chevron":
        S = radius_px if radius_px is not None else (width_px if width_px is not None else 0.55 * ppl)
        t = max(S * 0.36, (2.0 * (REF_DARK_PX + REF_LIGHT_PX) + 2.0) * scale)
        pts = [(-S * 0.65, -S), (S * 0.55, 0), (-S * 0.65, S),
               (-S * 0.65 - t * 0.7, S - t * 0.5), (S * 0.55 - t * 1.15, 0), (-S * 0.65 - t * 0.7, -S + t * 0.5)]
        dm.polygon(_rot(pts, x, y, heading, squash), fill=255)
    else:
        raise ValueError(f"Unknown shape: {shape}")

    return (np.asarray(im_m) > 127), (np.asarray(im_t) > 127)


def load_placed_mask(
    bg_size: tuple[int, int],
    mask_path: str,
    x: float = None,
    y: float = None,
    width_px: float = None,
    length_px: float = None,
    heading: float = 0.0,
) -> np.ndarray:
    """Load an external alpha/grayscale mask and optionally scale/rotate/place it on bg_size."""
    im = Image.open(mask_path)
    if im.mode in ("RGBA", "LA"):
        m = im.split()[-1]
    else:
        m = im.convert("L")

    # If same size as bg and no transform requested, use directly
    if m.size == bg_size and x is None and y is None and width_px is None and length_px is None and heading == 0.0:
        return np.asarray(m) > 127

    # Crop tight to mask bbox
    bbox = m.point(lambda v: 255 if v > 127 else 0).getbbox()
    if bbox is None:
        return np.zeros((bg_size[1], bg_size[0]), dtype=bool)
    crop = m.crop(bbox)
    cw, ch = crop.size
    if length_px is not None and width_px is not None:
        nw, nh = max(1, int(round(length_px))), max(1, int(round(width_px)))
    elif width_px is not None:
        nw = max(1, int(round(width_px)))
        nh = max(1, int(round(ch * (nw / cw))))
    elif length_px is not None:
        nw = max(1, int(round(length_px)))
        nh = max(1, int(round(ch * (nw / cw))))
    else:
        nw, nh = cw, ch
    if (nw, nh) != (cw, ch):
        crop = crop.resize((nw, nh), Image.Resampling.BILINEAR)
    if heading != 0.0:
        crop = crop.rotate(-heading, expand=True, resample=Image.Resampling.BILINEAR)

    canvas = Image.new("L", bg_size, 0)
    cx = bg_size[0] // 2 if x is None else int(round(x))
    cy = bg_size[1] // 2 if y is None else int(round(y))
    canvas.paste(crop, (cx - crop.size[0] // 2, cy - crop.size[1] // 2))
    return np.asarray(canvas) > 127


# --- LR160 / LR161 Painter ---

def paint_mark(
    floor: np.ndarray,
    mask: np.ndarray,
    ppl: float = REF_PPL,
    kind: str = "danger",
    palette: str = None,
    motion_mask: np.ndarray = None,
    progress: float = 0.5,
    opaque_core: bool = False,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, int]:
    """Paint inside binary mask with LR160 edges scaled from 96.4 px/L."""
    if palette is None:
        palette = "default" if kind == "danger" else "neutral"
    if kind == "cue" and palette == "default":
        raise ValueError("Refusing danger palette on --kind cue; use neutral or amber.")

    d, p, f, k = map(hex_rgb, PALETTES[palette])
    scale = ppl / REF_PPL
    dark_w = max(2.0, REF_DARK_PX * scale)
    pale_w = max(1.0, REF_LIGHT_PX * scale)

    dt = edt_inside_mask(mask)
    outer = mask & (dt <= dark_w)
    pale = mask & (dt > dark_w) & (dt <= dark_w + pale_w)
    core = mask & (dt > dark_w + pale_w)

    out = np.array(floor, dtype=np.uint8, copy=True)
    if kind == "danger":
        alpha_blend(out, f, core, 1.0 if opaque_core else 0.25 + 0.10 * float(np.clip(progress, 0.0, 1.0)))
    else:
        # Harmless cue: subtle non-danger interior tint
        alpha_blend(out, f, core, 0.28)

    if motion_mask is not None and np.any(motion_mask):
        surr = dilate_disk(motion_mask, max(2.0, 3.0 * scale))
        if kind == "danger":
            alpha_blend(out, d if not opaque_core else k, surr & core)
            alpha_blend(out, p if not opaque_core else hex_rgb("#FFF0F4"), motion_mask & core)
        else:
            alpha_blend(out, p, motion_mask & core)

    alpha_blend(out, d, outer)
    alpha_blend(out, p, pale)

    changed = np.any(out != floor, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask))
    return out, outer, pale, overflow


# --- LR160 Contrast & Geometry Measurer ---

def measure_mark(
    rendered: np.ndarray,
    base: np.ndarray,
    mask: np.ndarray,
    ppl: float = REF_PPL,
    heading: float = 0.0,
    squash: float = 1.0,
) -> dict:
    """Measure LR160 edge contrast (identical math to mark_paint.py) and mark size in px & L."""
    scale = ppl / REF_PPL
    dark_w = max(2.0, REF_DARK_PX * scale)
    pale_w = max(1.0, REF_LIGHT_PX * scale)
    pair_radius = 12.0 * scale

    dt = edt_inside_mask(mask)
    outer = mask & (dt <= dark_w)
    pale = mask & (dt > dark_w) & (dt <= dark_w + pale_w)

    changed = np.any(rendered != base, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask))

    ys, xs = np.nonzero(outer)
    if len(xs) == 0:
        edge_res = dict(p10_color=0.0, p10_grey=0.0, paired=0.0, n=0, overflow=overflow, passed=False)
    else:
        if np.any(pale):
            # Exact nearest pale pixel on tight bbox around mask
            my, mx = np.nonzero(mask)
            pad = int(math.ceil(pair_radius)) + 4
            y0, y1 = max(0, int(my.min()) - pad), min(mask.shape[0], int(my.max()) + pad + 1)
            x0, x1 = max(0, int(mx.min()) - pad), min(mask.shape[1], int(mx.max()) + pad + 1)
            dist_p, ny, nx = edt2d_with_nearest(~pale[y0:y1, x0:x1])
            ly, lx = ys - y0, xs - x0
            d_vals = dist_p[ly, lx]
            lit = rendered[ny[ly, lx] + y0, nx[ly, lx] + x0]
            valid = d_vals <= pair_radius
        else:
            lit = rendered[ys, xs]
            valid = np.zeros(len(xs), dtype=bool)

        bg = base[ys, xs]
        dark = rendered[ys, xs]
        ratios = []
        for c, a, b in ((bg, dark, lit), (to_grey(bg), to_grey(dark), to_grey(lit))):
            y_bg = luminance(c)
            r_dark = ratio_y(y_bg, luminance(a))
            r_pale = ratio_y(y_bg, luminance(b))
            best = np.where(valid, np.maximum(r_dark, r_pale), r_dark)
            ratios.append(float(np.percentile(best, 10)))
        paired = float(np.mean(valid))
        edge_res = dict(
            p10_color=round(ratios[0], 3),
            p10_grey=round(ratios[1], 3),
            paired=round(paired, 4),
            n=int(len(xs)),
            overflow=overflow,
            dark_px=round(dark_w, 2),
            pale_px=round(pale_w, 2),
            passed=bool(min(ratios) >= CONTRAST_LIMIT and paired >= PAIRED_LIMIT and overflow == 0),
        )

    # Geometry measurements in both px and L
    my, mx = np.nonzero(mask)
    if len(mx) == 0:
        geom = dict(area_px=0)
    else:
        cx, cy = float(mx.mean()), float(my.mean())
        bbox_w = int(mx.max() - mx.min() + 1)
        bbox_h = int(my.max() - my.min() + 1)
        # Rotate points into heading frame (undo squash) to get true length & width
        a = math.radians(-heading)
        ca, sa = math.cos(a), math.sin(a)
        dx = mx - cx
        dy = (my - cy) / max(squash, 1e-6)
        u = dx * ca - dy * sa
        v = dx * sa + dy * ca
        length_px = float(u.max() - u.min() + 1.0)
        width_px = float(v.max() - v.min() + 1.0)
        radius_px = 0.5 * max(length_px, width_px)
        geom = dict(
            area_px=int(len(mx)),
            centroid_x=round(cx, 1),
            centroid_y=round(cy, 1),
            bbox_w_px=bbox_w,
            bbox_h_px=bbox_h,
            length_px=round(length_px, 1),
            width_px=round(width_px, 1),
            radius_px=round(radius_px, 1),
            length_L=round(length_px / ppl, 3),
            width_L=round(width_px / ppl, 3),
            radius_L=round(radius_px / ppl, 3),
            diameter_L=round((2.0 * radius_px) / ppl, 3),
            heading_deg=round(heading, 1),
            ppl=round(ppl, 2),
        )
    return {"edge": edge_res, "geometry": geom}


def _resolve_px(val_L, val_px, ppl):
    if val_px is not None:
        return float(val_px)
    if val_L is not None:
        return float(val_L) * ppl
    return None


def _load_floor(spec: str, size: tuple[int, int], repo: str = "game") -> np.ndarray:
    w, h = size
    if spec.startswith("#"):
        arr = np.zeros((h, w, 3), dtype=np.uint8)
        arr[:, :] = hex_rgb(spec)
        return arr
    p = Path(spec)
    if not p.exists() and spec.upper() in FLOOR_REFS:
        p = Path(repo) / FLOOR_REFS[spec.upper()]
    im = Image.open(p).convert("RGB")
    if im.size != (w, h):
        # Tile or crop cleanly
        iw, ih = im.size
        if iw >= w and ih >= h:
            im = im.crop(((iw - w) // 2, (ih - h) // 2, (iw + w) // 2, (ih + h) // 2))
        else:
            im = im.resize((w, h), Image.Resampling.LANCZOS)
    return np.asarray(im, dtype=np.uint8)


def _add_shape_args(sp):
    sp.add_argument("--shape", choices=["lane", "cone", "circle", "ring", "broken-circle", "root-circle",
                                        "bolt", "curved-bolt", "chevron", "box", "fissure", "arena-ring"])
    sp.add_argument("--mask", help="Existing mask PNG/WebP (alpha or grayscale > 127)")
    sp.add_argument("--ppl", type=float, default=REF_PPL, help="Pixels per L (default 96.4)")
    sp.add_argument("--x", type=float, default=None, help="Anchor X in px")
    sp.add_argument("--y", type=float, default=None, help="Anchor Y in px")
    sp.add_argument("--heading", type=float, default=0.0, help="Heading in degrees (0=right, 90=down)")
    sp.add_argument("--width-L", type=float, default=None)
    sp.add_argument("--length-L", type=float, default=None)
    sp.add_argument("--radius-L", type=float, default=None)
    sp.add_argument("--diameter-L", type=float, default=None)
    sp.add_argument("--outer-L", type=float, default=None)
    sp.add_argument("--band-L", type=float, default=None)
    sp.add_argument("--bend-L", type=float, default=None)
    sp.add_argument("--width-px", type=float, default=None)
    sp.add_argument("--length-px", type=float, default=None)
    sp.add_argument("--radius-px", type=float, default=None)
    sp.add_argument("--angle-deg", type=float, default=55.0)
    sp.add_argument("--squash", type=float, default=1.0, help="Vertical isometric squash factor (default 1.0)")
    sp.add_argument("--kind", choices=["danger", "cue"], default="danger")
    sp.add_argument("--palette", choices=list(PALETTES.keys()), default=None)
    sp.add_argument("--motion", choices=["none", "chevrons", "sweep", "ticks", "fill"], default="none")
    sp.add_argument("--progress", type=float, default=0.5)
    sp.add_argument("--opaque-core", action="store_true")


def _make_masks_from_args(args, size):
    ppl = args.ppl
    r_px = _resolve_px(args.radius_L, args.radius_px, ppl)
    if r_px is None and args.diameter_L is not None:
        r_px = 0.5 * args.diameter_L * ppl
    w_px = _resolve_px(args.width_L, args.width_px, ppl)
    l_px = _resolve_px(args.length_L, args.length_px, ppl)
    out_px = (0.5 * args.outer_L * ppl) if args.outer_L is not None else None
    band_px = (args.band_L * ppl) if args.band_L is not None else None
    bend_px = (args.bend_L * ppl) if args.bend_L is not None else None

    if args.mask:
        mask = load_placed_mask(size, args.mask, args.x, args.y, w_px, l_px, args.heading)
        return mask, np.zeros_like(mask)
    if not args.shape:
        raise SystemExit("Provide either --shape or --mask.")
    cx = size[0] * 0.5 if args.x is None else args.x
    cy = size[1] * 0.5 if args.y is None else args.y
    return build_shape_masks(
        size=size, shape=args.shape, x=cx, y=cy, ppl=ppl, heading=args.heading,
        width_px=w_px, length_px=l_px, radius_px=r_px, outer_px=out_px,
        band_px=band_px, angle_deg=args.angle_deg, bend_px=bend_px,
        squash=args.squash, motion=args.motion, progress=args.progress,
    )


def cmd_lay(args):
    bg_im = Image.open(args.bg).convert("RGB")
    bg = np.asarray(bg_im, dtype=np.uint8)
    mask, motion_mask = _make_masks_from_args(args, bg_im.size)
    out, _, _, _ = paint_mark(
        bg, mask, ppl=args.ppl, kind=args.kind, palette=args.palette,
        motion_mask=motion_mask, progress=args.progress, opaque_core=args.opaque_core,
    )
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(args.out)
    if args.mask_out:
        Path(args.mask_out).parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(np.uint8(mask) * 255).save(args.mask_out)
    res = measure_mark(out, bg, mask, ppl=args.ppl, heading=args.heading, squash=args.squash)
    if args.json_out:
        Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.json_out).write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, indent=2))


def cmd_plate(args):
    w, h = args.plate_w, args.plate_h
    bg = _load_floor(args.floor, (w, h), repo=args.repo)
    if args.x is None:
        if args.shape in ("lane", "bolt", "curved-bolt", "fissure", "cone"):
            l_px = _resolve_px(args.length_L or args.radius_L or 3.0, args.length_px or args.radius_px, args.ppl)
            args.x = max(40.0, (w - l_px) * 0.5)
        else:
            args.x = w * 0.5
    if args.y is None:
        args.y = h * 0.5
    mask, motion_mask = _make_masks_from_args(args, (w, h))
    out, _, _, _ = paint_mark(
        bg, mask, ppl=args.ppl, kind=args.kind, palette=args.palette,
        motion_mask=motion_mask, progress=args.progress, opaque_core=args.opaque_core,
    )
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(args.out)
    if args.mask_out:
        Path(args.mask_out).parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(np.uint8(mask) * 255).save(args.mask_out)
    res = measure_mark(out, bg, mask, ppl=args.ppl, heading=args.heading, squash=args.squash)
    if args.json_out:
        Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.json_out).write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, indent=2))


def cmd_measure(args):
    ren = np.asarray(Image.open(args.rendered).convert("RGB"), dtype=np.uint8)
    bg = np.asarray(Image.open(args.bg).convert("RGB"), dtype=np.uint8)
    if ren.shape != bg.shape:
        raise SystemExit(f"Shape mismatch: rendered {ren.shape} vs bg {bg.shape}")
    mask = np.asarray(Image.open(args.mask).convert("L")) > 127
    res = measure_mark(ren, bg, mask, ppl=args.ppl, heading=args.heading, squash=args.squash)
    if args.json_out:
        Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.json_out).write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, indent=2))


def main():
    ap = argparse.ArgumentParser(description="Round 6 stand-alone mark overlay, plate, and measure tool (PIL + NumPy only).")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_lay = sub.add_parser("lay", help="Lay a mark onto a strip picture and measure it.")
    p_lay.add_argument("--bg", required=True, help="Clean background/strip picture")
    p_lay.add_argument("--out", required=True, help="Output rendered picture")
    p_lay.add_argument("--mask-out", default=None, help="Optional binary mask PNG output")
    p_lay.add_argument("--json-out", default=None, help="Optional JSON metrics output")
    _add_shape_args(p_lay)
    p_lay.set_defaults(func=cmd_lay)

    p_pl = sub.add_parser("plate", help="Make a plain-ground plate of a mark at card numbers.")
    p_pl.add_argument("--out", required=True)
    p_pl.add_argument("--mask-out", default=None)
    p_pl.add_argument("--json-out", default=None)
    p_pl.add_argument("--floor", default="#566444", help="LA1, LA2, LA8, image path, or #RRGGBB")
    p_pl.add_argument("--repo", default="game", help="Path to game/ repo for LA1/LA2/LA8 floor lookup")
    p_pl.add_argument("--plate-w", type=int, default=1200)
    p_pl.add_argument("--plate-h", type=int, default=700)
    _add_shape_args(p_pl)
    p_pl.set_defaults(func=cmd_plate)

    p_ms = sub.add_parser("measure", help="Measure edge contrast and size (px and L) from rendered + bg + mask.")
    p_ms.add_argument("--rendered", required=True)
    p_ms.add_argument("--bg", required=True)
    p_ms.add_argument("--mask", required=True)
    p_ms.add_argument("--ppl", type=float, default=REF_PPL)
    p_ms.add_argument("--heading", type=float, default=0.0)
    p_ms.add_argument("--squash", type=float, default=1.0)
    p_ms.add_argument("--json-out", default=None)
    p_ms.add_argument("--kind", default=None, help="Accepted and ignored (the measurement is the same for danger marks and cues)")
    p_ms.set_defaults(func=cmd_measure)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
