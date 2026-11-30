#!/usr/bin/env python3
"""lay6.py (rev 3: paired reach = max(12, dark_px + light_px + 3)) — Stand-alone Round 6 by-code overlay & plate tool (LR160–LR163).

Python 3 + Pillow + NumPy only (no OpenCV, no scipy).
Ports Shapes, fixture(), and paint() from game/research/round6/tools/mark_paint.py
with every shape/cue constant exposed as CLI flags whose defaults match the fixture.

Subcommands:
  lay      Apply a coded LR160–LR163 mark over an existing floor/moment image.
  plate    Draw a coded mark on a clean neutral plate (#8C8228) or floor image.
  measure  Measure edge contrast (p10 colour/grey, paired %, overflow) on an image.
  selftest Compare all 26 Round 6 marks (x3 states x LA1/LA8/LA2) vs mark_paint.draw_one.
"""
import argparse
import io
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

PPL_DEFAULT = 96.4
PHONE = (1179, 2556)
BAND = (PHONE[0], 736)
THRESHOLD = 3.0
COVERAGE_MIN = 0.95
HUD_RATIO = 4.5
LIGHT_PX_DEFAULT = 3
DARK_PX_DEFAULT = 6
HUD_BACKING = "#181B20"
NEUTRAL_PLATE = "#8C8228"
STEPS = (0.0, 0.5, 0.9)

PALETTES = {
    "default": ("#240812", "#FF9EB5", "#E63962", "#CD2449"),
    "danger-stroke": ("#240812", "#FF9EB5", "#E63962", "#CD2449"),
    "red_green": ("#0A1633", "#A6E9FF", "#2E86FF", "#1A75FF"),
    "blue_yellow": ("#260904", "#FFD6C2", "#F05024", "#E03A14"),
    "neutral": ("#30343C", "#DEDFDD", "#796A53", "#796A53"),
}

# Exact cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)) offsets
_ELLIPSE7_OFFSETS = tuple(
    (dy, dx)
    for dy, row in enumerate([
        (0, 0, 0, 1, 0, 0, 0),
        (0, 1, 1, 1, 1, 1, 0),
        (1, 1, 1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1, 1, 1),
        (0, 1, 1, 1, 1, 1, 0),
        (0, 0, 0, 1, 0, 0, 0),
    ], start=-3)
    for dx, v in enumerate(row, start=-3)
    if v
)

R6_TO_FX = {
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

ALL_SHAPES = (
    "lane", "circle", "ring", "shockwave", "cone", "box", "fissure",
    "patch", "striped-patch", "released-shot", "bolt", "curved-bolt",
    "broken-circle", "root-circle", "arena-ring", "arena-wall",
    "entry-dashes", "sand-brackets", "aura-pennant", "reset-brackets",
    "edge-marker-wing", "edge-marker-helm", "edge-marker-danger", "chevron",
)


def rgb(hex_str: str) -> np.ndarray:
    s = hex_str.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.uint8)


def luminance(im: np.ndarray) -> np.ndarray:
    x = np.asarray(im, dtype=np.float32) / 255.0
    x = np.where(x <= 0.04045, x / 12.92, np.power((x + 0.055) / 1.055, 2.4))
    return x[..., 0] * 0.2126 + x[..., 1] * 0.7152 + x[..., 2] * 0.0722


def grey(im: np.ndarray) -> np.ndarray:
    y = luminance(im)
    g = np.where(y <= 0.0031308, y * 12.92, 1.055 * np.power(np.clip(y, 0.0, 1.0), 1.0 / 2.4) - 0.055)
    g = np.asarray(np.rint(np.clip(g, 0.0, 1.0) * 255.0), dtype=np.uint8)
    return np.repeat(g[..., None], 3, axis=-1)


def ratio_y(y: np.ndarray, z: np.ndarray) -> np.ndarray:
    return (np.maximum(y, z) + 0.05) / (np.minimum(y, z) + 0.05)


def alpha_blend(dst: np.ndarray, col: np.ndarray, mask: np.ndarray, weight: float = 1.0) -> None:
    if weight == 1.0:
        dst[mask] = col
    elif np.any(mask):
        dst[mask] = np.rint(dst[mask].astype(np.float32) * (1.0 - weight) + col * weight)


def _edt1d_axis(f: np.ndarray) -> np.ndarray:
    """Exact 1D squared Euclidean distance transform along axis 0 (Felzenszwalb & Huttenlocher)."""
    n, m = f.shape
    v = np.zeros((n, m), dtype=np.int32)
    z = np.empty((n + 1, m), dtype=np.float64)
    k = np.zeros(m, dtype=np.int32)
    z[0, :] = -np.inf
    z[1, :] = np.inf
    cols = np.arange(m, dtype=np.int32)
    for q in range(1, n):
        fq = f[q]
        active = fq < 1e18
        if not np.any(active):
            continue
        idx = cols[active]
        work = idx
        while work.size:
            vk = v[k[work], work]
            s = ((fq[work] + q * q) - (f[vk, work] + vk * vk)) / (2.0 * (q - vk))
            back = (k[work] > 0) & (s <= z[k[work], work])
            if not np.any(back):
                break
            work = work[back]
            k[work] -= 1
        vk = v[k[idx], idx]
        fvk = f[vk, idx]
        # Replace dummy v[0]=0 if f[0] was inf
        replace0 = (k[idx] == 0) & (fvk >= 1e18)
        if np.any(replace0):
            ridx = idx[replace0]
            v[0, ridx] = q
            z[0, ridx] = -np.inf
            z[1, ridx] = np.inf
        keep = ~replace0
        if np.any(keep):
            kidx = idx[keep]
            vk2 = v[k[kidx], kidx]
            s2 = ((fq[kidx] + q * q) - (f[vk2, kidx] + vk2 * vk2)) / (2.0 * (q - vk2))
            k[kidx] += 1
            kk = k[kidx]
            v[kk, kidx] = q
            z[kk, kidx] = s2
            z[kk + 1, kidx] = np.inf

    out = np.empty((n, m), dtype=np.float64)
    kk = np.zeros(m, dtype=np.int32)
    for q in range(n):
        while True:
            adv = z[kk + 1, cols] < q
            if not np.any(adv):
                break
            kk[adv] += 1
        vq = v[kk, cols]
        d = q - vq
        out[q] = d * d + f[vq, cols]
    return out


def edt2d(mask_bool: np.ndarray) -> np.ndarray:
    """Exact L2 distance to nearest False pixel (matches cv2.distanceTransform DIST_L2 PRECISE)."""
    m = np.asarray(mask_bool, dtype=bool)
    out = np.zeros(m.shape, dtype=np.float32)
    if not np.any(m):
        return out
    if np.all(m):
        out.fill(1e6)
        return out
    ys, xs = np.nonzero(m)
    h, w = m.shape
    y0 = max(0, int(ys.min()) - 1)
    y1 = min(h, int(ys.max()) + 2)
    x0 = max(0, int(xs.min()) - 1)
    x1 = min(w, int(xs.max()) + 2)
    # If mask touches image border, use full image so border-clipped shapes match cv2 exactly
    if y0 == 0 or y1 == h or x0 == 0 or x1 == w:
        sub = m
        y0, y1, x0, x1 = 0, h, 0, w
    else:
        sub = m[y0:y1, x0:x1]
    f = np.where(sub, 1e20, 0.0)
    d1 = _edt1d_axis(f)
    d2 = _edt1d_axis(d1.T).T
    out[y0:y1, x0:x1] = np.sqrt(np.maximum(d2, 0.0)).astype(np.float32)
    return out


def dilate_ellipse7(mask_bool: np.ndarray) -> np.ndarray:
    """Exact binary dilation matching cv2.dilate(..., MORPH_ELLIPSE (7,7))."""
    m = np.asarray(mask_bool, dtype=bool)
    if not np.any(m):
        return np.zeros_like(m)
    h, w = m.shape
    pad = np.pad(m, 3, mode="constant", constant_values=False)
    out = np.zeros_like(m)
    for dy, dx in _ELLIPSE7_OFFSETS:
        y0 = 3 + dy
        x0 = 3 + dx
        out |= pad[y0:y0 + h, x0:x0 + w]
    return out


def nearest_true_within(src_mask: np.ndarray, query_ys: np.ndarray, query_xs: np.ndarray, max_dist: float = 12.0):
    """Find nearest True pixel in src_mask within max_dist for each query (y, x)."""
    h, w = src_mask.shape
    r = int(math.ceil(max_dist))
    best_d2 = np.full(len(query_xs), (max_dist + 1.0) ** 2, dtype=np.float32)
    best_y = query_ys.copy()
    best_x = query_xs.copy()
    valid = np.zeros(len(query_xs), dtype=bool)
    # Build sorted offsets by radius^2
    offsets = []
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d2 = dy * dy + dx * dx
            if d2 <= max_dist * max_dist:
                offsets.append((d2, dy, dx))
    offsets.sort()
    rem = np.arange(len(query_xs))
    for d2, dy, dx in offsets:
        if rem.size == 0:
            break
        ny = query_ys[rem] + dy
        nx = query_xs[rem] + dx
        inb = (ny >= 0) & (ny < h) & (nx >= 0) & (nx < w)
        if not np.any(inb):
            continue
        sub = rem[inb]
        hit = src_mask[ny[inb], nx[inb]]
        if np.any(hit):
            hidx = sub[hit]
            best_d2[hidx] = d2
            best_y[hidx] = ny[inb][hit]
            best_x[hidx] = nx[inb][hit]
            valid[hidx] = True
            keep = np.ones(rem.size, dtype=bool)
            keep[np.nonzero(inb)[0][hit]] = False
            rem = rem[keep]
    return best_y, best_x, valid


def paint(
    floor: np.ndarray,
    mask: np.ndarray,
    motion=None,
    palette: str = "default",
    progress: float = 0.5,
    width: int = DARK_PX_DEFAULT,
    light_px: int = LIGHT_PX_DEFAULT,
    material=None,
    markings=None,
    keep_rgb=None,
    opaque_core: bool = False,
):
    """Paint inside a binary screen mask (bit-compatible with mark_paint.paint)."""
    pal_key = "default" if palette == "danger-stroke" else palette
    d, p, f, k = map(rgb, PALETTES[pal_key])
    mask_b = np.asarray(mask, dtype=bool)
    dt = edt2d(mask_b)
    outer = mask_b & (dt <= width)
    pale = mask_b & (dt > width) & (dt <= width + light_px)
    core = mask_b & (dt > width + light_px)
    out = np.array(floor, dtype=np.uint8, copy=True)
    if keep_rgb is not None:
        out[core] = keep_rgb[core]
    elif pal_key != "neutral":
        alpha_blend(out, f, core, 1.0 if opaque_core else 0.25 + 0.10 * float(np.clip(progress, 0.0, 1.0)))
    elif material is not None:
        alpha_blend(out, rgb(material), core)
    if markings is not None:
        alpha_blend(out, k, core & (markings == 1), 0.82)
        alpha_blend(out, p, core & (markings == 2), 0.85)
    if motion is not None:
        m = np.asarray(motion) > 0
        if np.any(m):
            surround = dilate_ellipse7(m)
            if pal_key != "neutral":
                alpha_blend(out, d if not opaque_core else k, surround & core)
            alpha_blend(out, p if not opaque_core else rgb("#FFF0F4"), m & core)
    alpha_blend(out, d, outer)
    alpha_blend(out, p, pale)
    changed = np.any(out != floor, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask_b))
    return out, outer, pale, overflow, dt


def paired_reach(dark_px: int, light_px: int) -> float:
    return float(max(12, int(dark_px) + int(light_px) + 3))


def contrast(
    out: np.ndarray,
    base: np.ndarray,
    outer: np.ndarray,
    pale: np.ndarray,
    view,
    overflow: int,
    max_dist: float = 12.0,
):
    inner_view = np.zeros_like(pale)
    inner_view[view] = pale[view]
    edge = np.zeros_like(outer)
    edge[view] = outer[view]
    ys, xs = np.nonzero(edge)
    if not len(xs):
        return dict(p10_color=0.0, p10_grey=0.0, paired=0.0, n=0, overflow=overflow, passed=False)
    if inner_view.any():
        by, bx, valid = nearest_true_within(inner_view, ys, xs, float(max_dist))
        lit = out[by, bx]
    else:
        lit = out[ys, xs]
        valid = np.zeros(len(xs), dtype=bool)
    bg = base[ys, xs]
    dark = out[ys, xs]
    ratios = []
    for c, a, b in ((bg, dark, lit), (grey(bg), grey(dark), grey(lit))):
        y = luminance(c)
        dr = ratio_y(y, luminance(a))
        br = ratio_y(y, luminance(b))
        ratios.append(float(np.percentile(np.where(valid, np.maximum(dr, br), dr), 10)))
    paired = float(np.mean(valid))
    return dict(
        p10_color=ratios[0],
        p10_grey=ratios[1],
        paired=paired,
        paired_reach=float(max_dist),
        n=int(len(xs)),
        overflow=int(overflow),
        passed=min(ratios) >= THRESHOLD and paired >= COVERAGE_MIN and overflow == 0,
    )


class Shapes:
    """World-space recipe drawer (exact port of mark_paint.Shapes with optional rotation/scale)."""

    def __init__(self, w: int, h: int, x=None, y=None, ppl: float = PPL_DEFAULT, angle_deg: float = 0.0, light_px: int = LIGHT_PX_DEFAULT):
        self.size = (int(w), int(h))
        self.x = w // 2 if x is None else x
        self.y = h // 2 if y is None else y
        self.ppl = float(ppl)
        self.angle_deg = float(angle_deg)
        rad = math.radians(self.angle_deg)
        self._ca = math.cos(rad)
        self._sa = math.sin(rad)
        self.light_px = int(light_px)
        self.mask = Image.new("L", self.size)
        self.tick = Image.new("L", self.size)
        self.decor = Image.new("L", self.size)
        self.back = None
        self.material = None
        self.md = ImageDraw.Draw(self.mask)
        self.td = ImageDraw.Draw(self.tick)
        self.dd = ImageDraw.Draw(self.decor)

    def xy(self, p):
        px, py = p[0], p[1]
        if self.angle_deg != 0.0:
            rx = px * self._ca - py * self._sa
            ry = px * self._sa + py * self._ca
            return self.x + rx * self.ppl, self.y + ry * self.ppl
        return self.x + px * self.ppl, self.y + py * self.ppl

    def poly(self, points, layer=None, ink=255):
        (layer or self.md).polygon([self.xy(p) for p in points], fill=ink)

    def rect(self, x0, y0, x1, y1, layer=None, ink=255):
        if self.angle_deg != 0.0:
            self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], layer, ink)
        else:
            (layer or self.md).rectangle([self.xy((x0, y0)), self.xy((x1, y1))], fill=ink)

    def line(self, points, px, layer=None, ink=255):
        (layer or self.md).line([self.xy(p) for p in points], fill=ink, width=round(px), joint="curve")

    def disk(self, r, x=0, y=0, layer=None, ink=255):
        if self.angle_deg != 0.0 and (x != 0 or y != 0):
            cx, cy = self.xy((x, y))
            rp = r * self.ppl
            (layer or self.md).ellipse([(cx - rp, cy - rp), (cx + rp, cy + rp)], fill=ink)
        else:
            (layer or self.md).ellipse([self.xy((x - r, y - r)), self.xy((x + r, y + r))], fill=ink)

    @staticmethod
    def radius(r, a):
        a = np.deg2rad(a)
        return r * np.cos(a), r * np.sin(a)

    def arc(self, r, a, b, px, layer=None, ink=255):
        if self.angle_deg != 0.0:
            a = a + self.angle_deg
            b = b + self.angle_deg
        (layer or self.md).arc(
            [(self.x - r * self.ppl, self.y - r * self.ppl),
             (self.x + r * self.ppl, self.y + r * self.ppl)],
            start=a, end=b, fill=ink, width=round(px),
        )

    def sector(self, r, a, b, inner=0, layer=None, ink=255):
        t = np.linspace(a, b, max(10, math.ceil(abs(b - a) * 2)))
        points = [self.radius(r, deg) for deg in t]
        points += [self.radius(inner, deg) for deg in reversed(t)] if inner else [(0, 0)]
        self.poly(points, layer, ink)

    def chevron(self, x, y, s=0.14, layer=None):
        self.line([(x - s * 0.65, y - s), (x + s * 0.55, y), (x - s * 0.65, y + s)], self.light_px, layer or self.td)

    def course(self, points, depth):
        self.line(points, depth * self.ppl)
        r = depth / 2.0
        for x, y in points:
            self.disk(r, x, y)


def build_fixture(mark: str, stage: int, w: int, h: int, cx: int, cy: int, ppl: float = PPL_DEFAULT, light_px: int = LIGHT_PX_DEFAULT):
    """Exact port of mark_paint.fixture() for all 26 Round 6 marks."""
    mark = R6_TO_FX.get(mark, mark)
    s = Shapes(w, h, cx, cy, ppl=ppl, light_px=light_px)
    if mark == "FX8-4" and stage == 3:
        return s
    t = STEPS[stage]
    f = 0.10 + 0.80 * t
    p = light_px
    if mark in ("FX6-1", "FX8-5", "FX8-6"):
        curved = mark == "FX8-6"
        y = (lambda q: -math.sin(math.pi * q)) if curved else (lambda q: 0.0)
        a, b = (max(0.0, f - 0.26), f) if mark == "FX6-1" else (0.0, 1.0)
        s.course([(5.0 * (q - 0.50), y(q)) for q in np.linspace(a, b, 100)], 0.22)
        s.line([(5.0 * (f - 0.50) - 0.08, y(f)), (5.0 * (f - 0.50) + 0.08, y(f))], p, s.td)
    elif mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        length, depth = (3.20, 0.75) if mark in ("FX6-2", "FX6-3") else (8.0, 1.40)
        x = length * (f - 0.5)
        half = depth / 2.0
        s.rect(-length / 2.0, -half, length / 2.0, half)
        if mark in ("FX6-2", "FX6-4"):
            s.chevron(x, 0, min(0.24, half - 0.12))
            s.chevron(x - 0.24, 0, min(0.24, half - 0.12))
        else:
            s.rect(-length / 2.0 + 0.1, -half + 0.12, x, half - 0.12, s.dd, 1)
            s.line([(x, -half + 0.10), (x, half - 0.10)], p, s.td)
    elif mark in ("FX6-6", "FX6-7"):
        s.disk(1.35)
        if mark == "FX6-6":
            s.arc(1.11, 259, 281, p, s.td)
            angle = 270 + 360 * t
            for da in (-17, 0, 17):
                s.line([s.radius(0.89, angle + da), s.radius(1.18, angle + da)], p, s.td)
        else:
            r = 0.17 + 1.10 * f
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)
    elif mark in ("FX6-8", "FX6-9"):
        s.sector(6, 305, 595, 1)
        r = 1.18 + 4.64 * f
        if mark == "FX6-8":
            for a in range(317, 591, 24):
                s.line([s.radius(r - 0.16, a), s.radius(r + 0.16, a)], p, s.td)
        else:
            s.sector(r, 305, 595, 1, s.dd, 1)
            s.arc(r, 305, 595, p, s.td)
    elif mark == "FX8-1":
        s.x -= round(0.375 * ppl)
        s.sector(0.75, -27.5, 27.5)
        s.arc(0.25 + 0.46 * f, -26, 26, p, s.td)
    elif mark in ("FX8-2", "FX8-3"):
        halfw, halfh = (0.40, 0.31) if mark == "FX8-2" else (0.95, 0.325)
        s.rect(-halfw, -halfh, halfw, halfh)
        if mark == "FX8-2":
            offset = 0.20 * (1 - 0.94 * t)
            for direction in (-1, 1):
                s.line([(-0.29, offset * direction), (0.29, offset * direction)], p, s.td)
        else:
            shift = -0.83 + 1.65 * f
            s.line([(-0.86, 0), (-0.61, -0.10), (-0.34, 0.11), (-0.05, -0.07),
                    (0.20, 0.06), (0.53, -0.09), (0.81, 0.03)], 3, s.dd, 1)
            s.line([(shift - 0.05, 0.09), (shift + 0.04, -0.10)], p, s.td)
    elif mark == "FX8-4":
        s.disk(0.60)
        for x in np.arange(-1.0, 1.05, 0.18):
            s.line([(x - 0.39, 0.61), (x + 0.39, -0.61)], 5, s.dd, 1)
        s.arc(0.44, 270, 270 + 360 * (1 - t), p, s.td)
    elif mark in ("FX9-1", "FX10-1"):
        rad = 6 if mark == "FX9-1" else 8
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
            s.arc(3, a + 5, a + 22, 19)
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
        s.back = (s.x - 36, s.y - 27, s.x + 35, s.y + 26)
        pix = lambda pts: [(x / ppl, y / ppl) for x, y in pts]
        if mark == "FX9-6 attack entry":
            s.poly(pix([(-27, -23), (4, -23), (30, 0), (4, 23), (-27, 23), (-12, 0)]))
            xx = -8 + 26 * f
            s.line(pix([(xx - 3, -6), (xx + 3, 0), (xx - 3, 6)]), 3, s.td)
        else:
            s.poly(pix([(-2, -20), (27, 0), (-2, 20)]))
            s.poly(pix([(4, -12), (18, 0), (4, 12)]), ink=0)
            if mark == "FX10-3":
                s.poly(pix([(-32, 5), (-32, -4), (-26, -15), (-16, -15), (-10, -5),
                            (-11, 10), (-15, 15), (-27, 15)]))
                s.line(pix([(-28, -2), (-15, -2)]), 3, s.dd, 1)
            else:
                s.poly(pix([(-36, -10), (-27, -13), (-22, -10), (-21, -15), (-17, -15),
                            (-16, -10), (-11, -13), (-5, -10), (-9, 7), (-15, 4),
                            (-19, 12), (-22, 4), (-29, 7)]))
    else:
        raise ValueError(f"Unknown mark: {mark}")
    return s


def build_shape_from_args(args, w: int, h: int, cx: int, cy: int):
    """Build Shapes object from CLI args (all rev-1 flags + all 26 Round 6 cues)."""
    ppl = args.scale
    lpx = args.light_px if args.light_px is not None else max(1, round(LIGHT_PX_DEFAULT * ppl / PPL_DEFAULT))
    if args.mark:
        stage = args.stage if args.stage is not None else (0 if args.progress <= 0.2 else (2 if args.progress >= 0.75 else 1))
        return build_fixture(args.mark, stage, w, h, cx, cy, ppl=ppl, light_px=lpx)

    s = Shapes(w, h, cx, cy, ppl=ppl, angle_deg=args.angle, light_px=lpx)
    t = float(np.clip(args.progress, 0.0, 1.0))
    f = args.f_start + args.f_span * t
    p = lpx
    sh = args.shape
    motion = args.motion

    if sh == "lane":
        L = args.length if args.length is not None else 3.20
        W = args.width if args.width is not None else 0.75
        half = W / 2.0
        s.rect(-L / 2.0, -half, L / 2.0, half)
        x = L * (f - 0.5)
        if motion in ("chevrons", "auto"):
            ch = min(args.chevron_max_h, max(0.04, half - args.lane_inset))
            s.chevron(x, 0.0, ch)
            s.chevron(x - args.chevron_gap, 0.0, ch)
        elif motion == "sweep":
            s.rect(-L / 2.0 + args.sweep_start_inset, -half + args.lane_inset, x, half - args.lane_inset, s.dd, 1)
            s.line([(x, -half + args.sweep_head_inset), (x, half - args.sweep_head_inset)], p, s.td)

    elif sh == "circle":
        R = args.radius if args.radius is not None else 1.35
        s.disk(R)
        k = R / 1.35
        if motion in ("ticks", "auto"):
            s.arc(args.notch_r_frac * R, args.notch_start_deg, args.notch_end_deg, p, s.td)
            angle = args.tick_base_deg + 360.0 * t
            for da in (-args.tick_spread_deg, 0.0, args.tick_spread_deg):
                s.line([s.radius(args.tick_r0_frac * R, angle + da), s.radius(args.tick_r1_frac * R, angle + da)], p, s.td)
        elif motion in ("fill", "sweep"):
            r = (0.17 + 1.10 * f) * k
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)

    elif sh in ("ring", "shockwave"):
        outer_r = args.radius if args.radius is not None else 6.0
        inner_r = args.inner_radius if args.inner_radius is not None else 1.0
        gap = args.gap_deg
        if gap > 0:
            a0 = args.gap_heading + gap / 2.0
            a1 = args.gap_heading + 360.0 - gap / 2.0
            s.sector(outer_r, a0, a1, inner_r)
        else:
            a0, a1 = 0.0, 360.0
            s.disk(outer_r)
            if inner_r > 0:
                s.disk(inner_r, ink=0)
        r = inner_r + 0.18 + max(0.1, (outer_r - inner_r - 0.36)) * f
        if motion in ("ticks", "auto"):
            start_a = int(round(a0 + 12))
            end_a = int(round(a1 - 4))
            for a in range(start_a, end_a + 1, int(args.tick_step_deg)):
                s.line([s.radius(r - args.shock_tick_half, a), s.radius(r + args.shock_tick_half, a)], p, s.td)
        elif motion == "sweep":
            if gap > 0:
                s.sector(r, a0, a1, inner_r, s.dd, 1)
                s.arc(r, a0, a1, p, s.td)
            else:
                s.disk(r, layer=s.dd, ink=1)
                if inner_r > 0:
                    s.disk(inner_r, layer=s.dd, ink=0)
                s.arc(r, 0, 360, p, s.td)

    elif sh == "cone":
        R = args.radius if args.radius is not None else 0.75
        fan = args.fan if args.fan is not None else 55.0
        if args.center is None:
            s.x -= round(0.5 * R * ppl)
        s.sector(R, -fan / 2.0, fan / 2.0)
        if motion in ("crescent", "sweep", "auto"):
            r = (0.25 + 0.46 * f) * (R / 0.75)
            pad = min(1.5, fan * 0.05)
            s.arc(r, -fan / 2.0 + pad, fan / 2.0 - pad, p, s.td)

    elif sh == "box":
        W = args.length if args.length is not None else 0.80
        H = args.width if args.width is not None else 0.62
        halfw, halfh = W / 2.0, H / 2.0
        s.rect(-halfw, -halfh, halfw, halfh)
        if motion in ("seams", "auto"):
            offset = 0.20 * (H / 0.62) * (1.0 - 0.94 * t)
            xspan = max(0.05, halfw - 0.11 * (W / 0.80))
            for direction in (-1, 1):
                s.line([(-xspan, offset * direction), (xspan, offset * direction)], p, s.td)

    elif sh == "fissure":
        L = args.length if args.length is not None else 1.90
        W = args.width if args.width is not None else 0.65
        halfw, halfh = L / 2.0, W / 2.0
        s.rect(-halfw, -halfh, halfw, halfh)
        kx, ky = L / 1.90, W / 0.65
        if motion in ("crack", "auto"):
            shift = (-0.83 + 1.65 * f) * kx
            pts = [(-0.86 * kx, 0), (-0.61 * kx, -0.10 * ky), (-0.34 * kx, 0.11 * ky),
                   (-0.05 * kx, -0.07 * ky), (0.20 * kx, 0.06 * ky), (0.53 * kx, -0.09 * ky), (0.81 * kx, 0.03 * ky)]
            s.line(pts, max(2, round(3 * ppl / PPL_DEFAULT)), s.dd, 1)
            s.line([(shift - 0.05 * kx, 0.09 * ky), (shift + 0.04 * kx, -0.10 * ky)], p, s.td)

    elif sh in ("patch", "striped-patch"):
        if args.empty_safe or args.stage == 3:
            return s
        R = args.radius if args.radius is not None else 0.60
        k = R / 0.60
        s.disk(R)
        for x in np.arange(-1.0 * k, 1.05 * k, 0.18 * k):
            s.line([(x - 0.39 * k, 0.61 * k), (x + 0.39 * k, -0.61 * k)], max(2, round(5 * ppl / PPL_DEFAULT)), s.dd, 1)
        if motion != "none":
            s.arc(0.44 * k, 270.0, 270.0 + 360.0 * (1.0 - t), p, s.td)

    elif sh in ("released-shot", "bolt", "curved-bolt"):
        L = args.length if args.length is not None else 5.0
        W = args.width if args.width is not None else 0.22
        bend = args.bend if args.bend is not None else (1.0 if sh == "curved-bolt" else 0.0)
        y = (lambda q: -bend * math.sin(math.pi * q)) if bend != 0.0 else (lambda q: 0.0)
        a, b = (max(0.0, f - args.shot_tail), f) if sh == "released-shot" else (0.0, 1.0)
        s.course([(L * (q - 0.50), y(q)) for q in np.linspace(a, b, 100)], W)
        if motion != "none":
            s.line([(L * (f - 0.50) - 0.08, y(f)), (L * (f - 0.50) + 0.08, y(f))], p, s.td)

    elif sh == "broken-circle":
        R = args.radius if args.radius is not None else 0.35
        k = R / 0.35
        stroke = max(4, round(18 * ppl / PPL_DEFAULT))
        for a in (8, 128, 248):
            s.arc(R, a, a + 70, stroke)
        if not args.no_notch:
            s.poly([s.radius(0.36 * k, 37), s.radius(0.265 * k, 44), s.radius(0.36 * k, 51)], ink=0)

    elif sh == "root-circle":
        R = args.radius if args.radius is not None else 0.45
        k = R / 0.45
        stroke = max(4, round(19 * ppl / PPL_DEFAULT))
        for a in (4, 97, 197, 289):
            s.arc(R, a, a + 56, stroke)
            x, y = s.radius(0.21 * k, a + 28)
            qx, qy = s.radius(0.37 * k, a + 16)
            s.line([(x, y), (qx, qy)], stroke)
        s.material = args.material or "#8C754D"

    elif sh in ("arena-ring", "arena-wall"):
        rad = args.radius if args.radius is not None else 6.0
        wall_w = args.wall_width
        stage = args.stage if args.stage is not None else 0
        if args.gems or (sh == "arena-wall" and stage == 2):
            s.material = args.material or "#55B9CD"
            for a in (11, 36, 61, 84, 114, 142, 169, 216, 245, 270, 316, 342):
                x, y = s.radius(rad - 0.18 - (a % 4) * 0.10, a)
                s.poly([(x, y - 0.19), (x + 0.165, y), (x, y + 0.19), (x - 0.165, y)])
                s.poly([(x, y - 0.11), (x + 0.1, y), (x, y + 0.06), (x - 0.07, y)], s.dd, 2)
        else:
            s.material = args.material or ("#62584D" if stage == 0 else "#6E644F")
            if args.broken_wall or (sh == "arena-wall" and stage == 1):
                for a in range(0, 360, 30):
                    s.sector(rad + wall_w, a + 1, a + 28, rad)
            else:
                s.disk(rad + wall_w)
                s.disk(rad, ink=0)
            step = 12 if stage > 0 else 20
            for a in range(0, 360, step):
                s.line([s.radius(rad + 0.10, a), s.radius(rad + 0.32, a)], max(2, round(4 * ppl / PPL_DEFAULT)), s.dd, 2)

    elif sh == "entry-dashes":
        rad = args.radius if args.radius is not None else 2.9
        stroke = max(4, round(19 * ppl / PPL_DEFAULT))
        for a in range(0, 360, 60):
            x, y = s.radius(rad, a)
            angle = a + 90
            qx, qy = s.radius(0.16, angle)
            for distance in (-0.24, 0.24):
                ox, oy = s.radius(distance, angle)
                s.line([(x + ox - qx, y + oy - qy), (x + ox + qx, y + oy + qy)], stroke)

    elif sh == "sand-brackets":
        for xd in (-1, 1):
            for yd in (-1, 1):
                pts = [(x * xd, y * yd) for x, y in
                       ((0.43, 0.225), (0.75, 0.225), (0.75, 0.066), (0.56, 0.066),
                        (0.56, 0.087), (0.43, 0.087))]
                s.poly(pts)

    elif sh == "aura-pennant":
        rad = args.radius if args.radius is not None else 3.0
        stroke = max(4, round(19 * ppl / PPL_DEFAULT))
        for a in range(0, 360, 30):
            s.arc(rad, a + 5, a + 22, stroke)
        s.poly([(-0.36, 0.08), (-0.36, -0.22), (-0.02, -0.22), (-0.02, 0.08), (-0.18, 0.04)])
        s.poly([(0.10, -0.10), (0.10, -0.42), (0.43, -0.42), (0.43, -0.10), (0.27, -0.15)])

    elif sh == "reset-brackets":
        rad = args.radius if args.radius is not None else 7.98
        stroke = max(4, round(21 * ppl / PPL_DEFAULT))
        for a in (243, 255, 267, 279, 291):
            x, y = s.radius(rad, a)
            def move(radius, angle):
                qx, qy = s.radius(radius, angle)
                return x + qx, y + qy
            left, right = move(0.26, a - 90), move(0.26, a + 90)
            s.line([move(0.26, a + 136), left, right, move(0.26, a - 136)], stroke)

    elif sh in ("edge-marker-wing", "edge-marker-helm", "edge-marker-danger", "chevron"):
        s.back = (s.x - 36, s.y - 27, s.x + 35, s.y + 26)
        pix = lambda pts: [(x / ppl, y / ppl) for x, y in pts]
        if sh in ("edge-marker-danger", "chevron"):
            s.poly(pix([(-27, -23), (4, -23), (30, 0), (4, 23), (-27, 23), (-12, 0)]))
            if motion != "none":
                xx = -8 + 26 * f
                s.line(pix([(xx - 3, -6), (xx + 3, 0), (xx - 3, 6)]), 3, s.td)
        else:
            s.poly(pix([(-2, -20), (27, 0), (-2, 20)]))
            s.poly(pix([(4, -12), (18, 0), (4, 12)]), ink=0)
            if sh == "edge-marker-helm":
                s.poly(pix([(-32, 5), (-32, -4), (-26, -15), (-16, -15), (-10, -5),
                            (-11, 10), (-15, 15), (-27, 15)]))
                s.line(pix([(-28, -2), (-15, -2)]), 3, s.dd, 1)
            else:
                s.poly(pix([(-36, -10), (-27, -13), (-22, -10), (-21, -15), (-17, -15),
                            (-16, -10), (-11, -13), (-5, -10), (-9, 7), (-15, 4),
                            (-19, 12), (-22, 4), (-29, 7)]))
    else:
        raise ValueError(f"Unsupported shape: {sh}")
    return s


def render_mark_on_base(base: np.ndarray, s: Shapes, palette: str, progress: float, dark_px: int, light_px: int,
                        material=None, opaque_core: bool = False, apply_hud_face: bool = True):
    """Apply Shapes `s` onto RGB array `base`, handling HUD backing and neutral hollow light face."""
    mask = np.asarray(s.mask) > 127
    work_base = base.copy() if s.back else base
    if s.back:
        l, t, r, b = s.back
        h, w = work_base.shape[:2]
        work_base[max(0, t):min(h, b + 1), max(0, l):min(w, r + 1)] = rgb(HUD_BACKING)
    pal_key = "default" if palette == "danger-stroke" else palette
    danger = pal_key != "neutral"
    mat = material if material is not None else s.material
    moving = np.asarray(s.tick)
    decor = np.asarray(s.decor)
    out, outer, pale, overflow, dt = paint(
        work_base, mask, moving, pal_key, progress,
        width=dark_px, light_px=light_px, material=mat,
        markings=decor, opaque_core=bool(opaque_core or (s.back and danger)),
    )
    if s.back and apply_hud_face and not danger:
        _, light, _, _ = map(rgb, PALETTES[pal_key])
        face = mask & (dt > 1)
        out[face] = light
    return out, work_base, mask, outer, pale, overflow, dt


def cmd_lay_or_plate(args, is_plate: bool):
    if is_plate:
        if args.floor:
            base = np.array(Image.open(args.floor).convert("RGB"), dtype=np.uint8)
        else:
            w, h = map(int, args.size.lower().split("x"))
            base = np.full((h, w, 3), rgb(args.plate_color), dtype=np.uint8)
    else:
        base = np.array(Image.open(args.image).convert("RGB"), dtype=np.uint8)

    h, w = base.shape[:2]
    cx, cy = (w // 2, h // 2) if args.center is None else map(int, args.center.split(","))
    ppl = args.scale
    dark_px = args.dark_px if args.dark_px is not None else max(1, round(DARK_PX_DEFAULT * ppl / PPL_DEFAULT))
    light_px = args.light_px if args.light_px is not None else max(1, round(LIGHT_PX_DEFAULT * ppl / PPL_DEFAULT))

    if args.mask:
        m_im = Image.open(args.mask)
        if m_im.mode == "RGBA":
            m_arr = np.asarray(m_im)[..., 3] > 127
        else:
            m_arr = np.asarray(m_im.convert("L")) > 127
        if m_arr.shape != (h, w):
            raise SystemExit(f"Mask shape {m_arr.shape} != image shape {(h, w)}")
        s = Shapes(w, h, cx, cy, ppl=ppl, light_px=light_px)
        s.mask = Image.fromarray(np.uint8(m_arr) * 255)
    else:
        s = build_shape_from_args(args, w, h, cx, cy)

    if args.mask_only:
        s.mask.save(args.out)
        if args.json:
            print(json.dumps({"out": args.out, "mask_px": int(np.count_nonzero(np.asarray(s.mask) > 127))}))
        return 0

    palette = args.palette
    if args.mark and palette == "auto":
        fx = R6_TO_FX.get(args.mark, args.mark)
        palette = "default" if (fx.startswith(("FX6", "FX8")) or fx.endswith("attack entry")) else "neutral"
    elif palette == "auto":
        neutral_shapes = {"broken-circle", "root-circle", "arena-ring", "arena-wall", "entry-dashes",
                          "sand-brackets", "aura-pennant", "reset-brackets", "edge-marker-wing", "edge-marker-helm"}
        palette = "neutral" if args.shape in neutral_shapes else "default"

    out, work_base, mask, outer, pale, overflow, _ = render_mark_on_base(
        base, s, palette, args.progress, dark_px, light_px,
        material=args.material, opaque_core=args.opaque_core,
        apply_hud_face=not args.no_hud_face,
    )
    Image.fromarray(out).save(args.out)
    score = contrast(out, work_base, outer, pale, np.s_[:, :], overflow, max_dist=paired_reach(dark_px, light_px))
    res = {
        "out": args.out,
        "size": [w, h],
        "scale": ppl,
        "dark_px": dark_px,
        "light_px": light_px,
        "palette": palette,
        "mask_px": int(mask.sum()),
        "outer_px": int(outer.sum()),
        "pale_px": int(pale.sum()),
        "overflow": overflow,
        "contrast": score,
    }
    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Wrote {args.out} ({w}x{h}) mask={res['mask_px']}px overflow={overflow} "
              f"p10_color={score['p10_color']:.2f} p10_grey={score['p10_grey']:.2f} paired={score['paired']*100:.1f}%")
    return 0


def cmd_measure(args):
    out = np.array(Image.open(args.image).convert("RGB"), dtype=np.uint8)
    base = np.array(Image.open(args.base).convert("RGB"), dtype=np.uint8)
    m_im = Image.open(args.mask)
    mask = (np.asarray(m_im)[..., 3] > 127) if m_im.mode == "RGBA" else (np.asarray(m_im.convert("L")) > 127)
    ppl = args.scale
    dark_px = args.dark_px if args.dark_px is not None else max(1, round(DARK_PX_DEFAULT * ppl / PPL_DEFAULT))
    light_px = args.light_px if args.light_px is not None else max(1, round(LIGHT_PX_DEFAULT * ppl / PPL_DEFAULT))
    dt = edt2d(mask)
    outer = mask & (dt <= dark_px)
    pale = mask & (dt > dark_px) & (dt <= dark_px + light_px)
    overflow = int(np.count_nonzero(np.any(out != base, axis=-1) & ~mask))
    score = contrast(out, base, outer, pale, np.s_[:, :], overflow, max_dist=paired_reach(dark_px, light_px))
    print(json.dumps(score, indent=2))
    return 0 if score["passed"] else 1


def _load_floor(repo: Path, code: str) -> Image.Image:
    n = int(code[2:])
    src = f"references/drafts/round-{'3' if n < 7 else '4'}/clean"
    stem = re.compile(rf" {code}(?: take \d+)? - Clean - .*\.(png|webp|jpg)$", re.I)
    present = sorted(p for p in (repo / src).glob("*") if stem.search(p.name))
    if present:
        return Image.open(present[0]).convert("RGB")
    names = subprocess.check_output(["git", "-C", str(repo), "ls-tree", "-r", "--name-only", "HEAD", src + "/"], text=True).splitlines()
    paths = [p for p in names if stem.search(p)]
    blob = subprocess.check_output(["git", "-C", str(repo), "show", "HEAD:" + paths[0]])
    return Image.open(io.BytesIO(blob)).convert("RGB")


def _draw_one_lay6(fx_mark: str, stage: int, prepared: np.ndarray):
    w, h = PHONE
    margin = 32
    ww, hh = w + 2 * margin, h + 2 * margin
    x0, y0 = w // 2 + margin, h // 2 + margin
    if fx_mark in ("FX9-1", "FX10-1"):
        y0 += round((6.0 if fx_mark == "FX9-1" else 8.0) * PPL_DEFAULT) - 176
    if fx_mark == "FX10-2":
        y0 += round(7.98 * PPL_DEFAULT) - 191
    if fx_mark in ("FX9-6", "FX10-3", "FX9-6 attack entry"):
        x0 = margin + w - 18 - 36
    s = build_fixture(fx_mark, stage, ww, hh, x0, y0)
    danger = fx_mark.startswith(("FX6", "FX8")) or fx_mark.endswith("attack entry")
    palette = "default" if danger else "neutral"
    out, _, _, _, _, _, _ = render_mark_on_base(
        prepared, s, palette, STEPS[min(stage, len(STEPS) - 1)],
        DARK_PX_DEFAULT, LIGHT_PX_DEFAULT,
    )
    view = np.s_[margin:margin + h, margin:margin + w]
    band_start = (h - BAND[1]) // 2
    return out[view][band_start:band_start + BAND[1]]


def cmd_selftest(args):
    repo = Path(args.repo).resolve()
    sys.path.insert(0, str(repo / "research/round6/tools"))
    import mark_paint as mp

    lands = ("LA1", "LA8", "LA2")
    prepared = {}
    samples = {}
    for land in lands:
        im = _load_floor(repo, land)
        samples[land] = im
        w, h = im.size
        crop = im.crop((round(w * 0.20), round(h * 0.20), round(w * 0.80), round(h * 0.80)))
        prepared[land] = np.array(ImageOps.fit(crop, (PHONE[0] + 64, PHONE[1] + 64), Image.Resampling.LANCZOS), copy=True)

    nonzero = []
    for r6_id, fx_mark in R6_TO_FX.items():
        diff_px_total = 0
        per_case = []
        for land in lands:
            for stage in range(3):
                ref, _ = mp.draw_one(fx_mark, stage, samples[land], prepared=prepared[land])
                got = _draw_one_lay6(fx_mark, stage, prepared[land])
                delta = np.max(np.abs(got.astype(np.int16) - ref.astype(np.int16)), axis=-1)
                n_diff = int(np.count_nonzero(delta > 1))
                diff_px_total += n_diff
                if n_diff:
                    per_case.append(f"{land}:m{stage+1}={n_diff}")
        status = "OK (0 px >1)" if diff_px_total == 0 else f"DIFF {diff_px_total} px ({', '.join(per_case)})"
        print(f"{r6_id:6s} ({fx_mark:20s}): {status}")
        if diff_px_total:
            nonzero.append((r6_id, fx_mark, diff_px_total, per_case))
    print(f"\nSelftest summary: {len(R6_TO_FX) - len(nonzero)}/{len(R6_TO_FX)} marks exact (<=1 level).")
    if nonzero:
        print("Non-zero marks:", [x[0] for x in nonzero])
        return 1
    return 0


def _add_common_flags(p):
    p.add_argument("--shape", choices=ALL_SHAPES, default="lane")
    p.add_argument("--mark", help="Round 6 mark preset (FX11-1..FX15-2 or FX6-1..FX9-6 attack entry)")
    p.add_argument("--mask", help="Optional binary/alpha mask image instead of procedural shape")
    p.add_argument("--mask-only", action="store_true", help="Write the generated mask PNG only")
    p.add_argument("--palette", choices=("auto", "default", "danger-stroke", "red_green", "blue_yellow", "neutral"), default="auto")
    p.add_argument("--scale", type=float, default=PPL_DEFAULT, help="Pixels per L (default 96.4)")
    p.add_argument("--progress", type=float, default=0.5, help="Cue progress 0.0..1.0 (default 0.5)")
    p.add_argument("--stage", type=int, default=None, help="Discrete stage 0/1/2/3 (optional)")
    p.add_argument("--angle", type=float, default=0.0, help="Rotation angle in degrees (default 0)")
    p.add_argument("--center", help="Center x,y in pixels (default image center)")
    p.add_argument("--length", type=float, default=None, help="Length in L (lane/box/fissure/bolt)")
    p.add_argument("--width", type=float, default=None, help="Width/depth in L (lane/box/fissure/bolt)")
    p.add_argument("--radius", type=float, default=None, help="Radius in L (circle/ring/cone/patch/arena/etc.)")
    p.add_argument("--inner-radius", type=float, default=None, help="Inner radius in L for ring/shockwave")
    p.add_argument("--gap-deg", type=float, default=70.0, help="Safe gap degrees for ring/shockwave (0=closed, default 70)")
    p.add_argument("--gap-heading", type=float, default=270.0, help="Safe gap heading degrees (default 270)")
    p.add_argument("--fan", type=float, default=55.0, help="Cone fan angle degrees (default 55)")
    p.add_argument("--bend", type=float, default=None, help="Curved-bolt bend in L (default 1.0)")
    p.add_argument("--wall-width", type=float, default=0.40, help="Arena wall band width in L (default 0.40)")
    p.add_argument("--broken-wall", action="store_true", help="Arena wall broken into sectors (FX14-1 stage 1)")
    p.add_argument("--gems", action="store_true", help="Arena wall broken into experience gems (FX14-1 stage 2)")
    p.add_argument("--empty-safe", action="store_true", help="Empty first safe frame for striped patch (FX12-4)")
    p.add_argument("--no-notch", action="store_true", help="Omit arrival notch on broken-circle")
    p.add_argument("--motion", choices=("auto", "none", "chevrons", "sweep", "ticks", "fill", "crescent", "seams", "crack"), default="auto")
    # Fixture-constant overrides (defaults match mark_paint.fixture)
    p.add_argument("--f-start", type=float, default=0.10)
    p.add_argument("--f-span", type=float, default=0.80)
    p.add_argument("--chevron-gap", type=float, default=0.24)
    p.add_argument("--chevron-max-h", type=float, default=0.24)
    p.add_argument("--lane-inset", type=float, default=0.12)
    p.add_argument("--sweep-start-inset", type=float, default=0.10)
    p.add_argument("--sweep-head-inset", type=float, default=0.10)
    p.add_argument("--notch-r-frac", type=float, default=1.11 / 1.35)
    p.add_argument("--notch-start-deg", type=float, default=259.0)
    p.add_argument("--notch-end-deg", type=float, default=281.0)
    p.add_argument("--tick-base-deg", type=float, default=270.0)
    p.add_argument("--tick-spread-deg", type=float, default=17.0)
    p.add_argument("--tick-r0-frac", type=float, default=0.89 / 1.35)
    p.add_argument("--tick-r1-frac", type=float, default=1.18 / 1.35)
    p.add_argument("--tick-step-deg", type=float, default=24.0)
    p.add_argument("--shock-tick-half", type=float, default=0.16)
    p.add_argument("--shot-tail", type=float, default=0.26)
    p.add_argument("--dark-px", type=int, default=None)
    p.add_argument("--light-px", type=int, default=None)
    p.add_argument("--material", default=None, help="Hex fill color for neutral material core")
    p.add_argument("--opaque-core", action="store_true")
    p.add_argument("--no-hud-face", action="store_true")
    p.add_argument("--out", required=True)
    p.add_argument("--json", action="store_true")


def main(argv=None):
    ap = argparse.ArgumentParser(description="Round 6 stand-alone coded mark & plate tool (rev 3).")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_lay = sub.add_parser("lay", help="Overlay a mark onto an existing image.")
    p_lay.add_argument("image", help="Input floor or moment image")
    _add_common_flags(p_lay)

    p_plate = sub.add_parser("plate", help="Draw a mark on a clean plate or floor image.")
    p_plate.add_argument("--floor", help="Optional floor image instead of flat plate color")
    p_plate.add_argument("--size", default="1100x619", help="Plate WxH if no --floor (default 1100x619)")
    p_plate.add_argument("--plate-color", default=NEUTRAL_PLATE, help="Flat plate hex color (default #8C8228)")
    _add_common_flags(p_plate)

    p_meas = sub.add_parser("measure", help="Measure edge contrast & overflow of a rendered mark.")
    p_meas.add_argument("image")
    p_meas.add_argument("base")
    p_meas.add_argument("mask")
    p_meas.add_argument("--scale", type=float, default=PPL_DEFAULT)
    p_meas.add_argument("--dark-px", type=int, default=None)
    p_meas.add_argument("--light-px", type=int, default=None)

    p_self = sub.add_parser("selftest", help="Compare all 26 marks x 3 states x LA1/LA8/LA2 vs mark_paint.draw_one.")
    p_self.add_argument("--repo", default="game", help="Path to game repo (default: game)")

    args = ap.parse_args(argv)
    if args.cmd == "lay":
        return cmd_lay_or_plate(args, is_plate=False)
    if args.cmd == "plate":
        return cmd_lay_or_plate(args, is_plate=True)
    if args.cmd == "measure":
        return cmd_measure(args)
    if args.cmd == "selftest":
        return cmd_selftest(args)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
