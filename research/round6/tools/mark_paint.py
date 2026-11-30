#!/usr/bin/env python3
"""Round 6 mark proof. Read-only repo inputs. Python 3, Pillow, NumPy, OpenCV.

From the repo root:
  python3 research/round6/tools/mark_paint.py proof --repo . --out /tmp/marks
  python3 research/round6/tools/mark_paint.py paint footprint.png floor.jpg --width-L 1.9 --out /tmp/proof
Needs the DejaVu Sans font installed (DejaVuSans.ttf).

A footprint is a filled alpha mask (or a grayscale mask), NOT a screenshot of
the overpainted floor. Transparent pixels are intentionally unpainted. Crop the
input tight to its authored footprint, or set --width-L to total input extent.
The plate examples are card-sized constructions from the opened Round 4/5
art, not traced collision masks from the game. Floors are the actual references.
"""
import argparse
import csv
import io
import json
import math
import re
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

PPL = 96.4
PHONE = (1179, 2556)
BAND = (PHONE[0], 736)
THRESHOLD = 3.0
COVERAGE_MIN = 0.95
HUD_RATIO = 4.5
LIGHT_PX = 3
DARK_PX = 6
MARKS = {
    "FX6-1": "Released Bolt",
    "FX6-2": "Charge lane, travelling chevrons",
    "FX6-3": "Charge lane, sweeping band",
    "FX6-4": "Stampede lane, travelling chevrons",
    "FX6-5": "Stampede lane, sweeping band",
    "FX6-6": "Airdrop ring, rotating ticks",
    "FX6-7": "Airdrop ring, growing fill",
    "FX6-8": "Shockwave path, moving ticks",
    "FX6-9": "Shockwave path, radial sweep",
    "FX8-1": "Cone",
    "FX8-2": "Clamp box",
    "FX8-3": "Fissure strip",
    "FX8-4": "Striped lingering patch",
    "FX8-5": "Narrow pre-release Bolt line",
    "FX8-6": "Curved Bolt line",
    "FX9-1": "Arena band to standing wall",
    "FX9-2": "Dashed grey entry mark",
    "FX9-3": "Sand Ridges open corner bracket",
    "FX9-4": "Neutral broken spawn circle",
    "FX9-5": "Neutral aura and ally pennants",
    "FX9-6": "Neutral wing/source edge marker",
    "FX10-1": "Wall breaking into experience gems",
    "FX10-2": "Neutral reset brackets",
    "FX10-3": "Neutral lord helm/source edge marker",
    "FX9-3 Briar Snags": "Briar Snags broken root circle",
    "FX9-6 attack entry": "Off-screen danger chevron",
}
STEPS = (0.0, 0.5, 0.9)
PALETTES = {
    "default": ("#240812", "#FF9EB5", "#E63962", "#CD2449"),
    "red_green": ("#0A1633", "#A6E9FF", "#2E86FF", "#1A75FF"),
    "blue_yellow": ("#260904", "#FFD6C2", "#F05024", "#E03A14"),
    "neutral": ("#30343C", "#DEDFDD", "#796A53", "#796A53"),
}
HUD_BACKING = "#181B20"
LAYOUT = {
    "FX6-1": "5.00 L travel, 0.22 L shot disk; active flight only",
    "FX6-2": "3.20 x 0.75 L Ram example",
    "FX6-3": "3.20 x 0.75 L Ram example",
    "FX6-4": "8.00 x 1.40 L crossing example; live front 0.45 L deep",
    "FX6-5": "8.00 x 1.40 L crossing example; live front 0.45 L deep",
    "FX6-6": "1.35 L radius disk; example",
    "FX6-7": "1.35 L radius disk; example",
    "FX6-8": "1-6 L preview, 70-degree gap on a centered Breaker example",
    "FX6-9": "1-6 L preview, 70-degree gap on a centered Breaker example",
    "FX8-1": "0.75 L reach, 55-degree fan",
    "FX8-2": "0.80 x 0.62 L",
    "FX8-3": "1.90 x 0.65 L",
    "FX8-4": "1.20 L diameter active patch, separate drain arc",
    "FX8-5": "5.00 x 0.22 L",
    "FX8-6": "5.00 L chord, 0.22 L wide, 1.00 L bend",
    "FX9-1": "12.00 L playable diameter, 12.80 L outer",
    "FX9-2": "Broken paired entry dashes at the rim; sample",
    "FX9-3": "1.50 x 0.45 L; no filled centre",
    "FX9-4": "0.70 L diameter, three separated arcs",
    "FX9-5": "3.00 L aura reach; short segmented edge",
    "FX9-6": "HUD-safe edge 72 x 54 px backing, 18 px inset",
    "FX10-1": "16.00 L playable diameter, 16.80 L outer",
    "FX10-2": "Short reset sector at 8.00 L rim; bracket illustration",
    "FX10-3": "HUD-safe edge 72 x 54 px backing, 18 px inset",
    "FX9-3 Briar Snags": "0.90 L diameter, irregular broken roots",
    "FX9-6 attack entry": "HUD-safe edge 72 x 54 px backing, 18 px inset",
}


def rgb(value):
    return np.array([int(value[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.uint8)


def luminance(im):
    x = np.asarray(im, dtype=np.float32) / 255
    x = np.where(x <= 0.04045, x / 12.92, np.power((x + 0.055) / 1.055, 2.4))
    return x[..., 0] * .2126 + x[..., 1] * .7152 + x[..., 2] * .0722


def grey(im):
    y = luminance(im)
    g = np.where(y <= 0.0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)
    g = np.asarray(np.rint(np.clip(g, 0, 1) * 255), dtype=np.uint8)
    return np.repeat(g[..., None], 3, axis=-1)


def ratio_y(y, z):
    return (np.maximum(y, z) + .05) / (np.minimum(y, z) + .05)


def alpha_blend(dst, col, mask, weight=1.0):
    if weight == 1.0:
        dst[mask] = col
    elif np.any(mask):
        dst[mask] = np.rint(dst[mask].astype(np.float32) * (1 - weight) + col * weight)


def paint(floor, mask, motion=None, palette="default", progress=0.5, width=DARK_PX,
          material=None, markings=None, keep_rgb=None, opaque_core=False):
    """Paint inside a binary screen mask. Inputs share pixel coordinates."""
    d, p, f, k = map(rgb, PALETTES[palette])
    # Reflect the actual object into a padded raster rather than generating a
    # new edge where the phone view crops it. A clipped/no-inner failure stays visible.
    dt = cv2.distanceTransform(np.uint8(mask), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    outer = mask & (dt <= width)
    pale = mask & (dt > width) & (dt <= width + LIGHT_PX)
    core = mask & (dt > width + LIGHT_PX)
    out = np.array(floor, dtype=np.uint8, copy=True)
    if keep_rgb is not None:
        out[core] = keep_rgb[core]
    elif palette != "neutral":
        alpha_blend(out, f, core, 1 if opaque_core else .25 + .10 * np.clip(progress, 0, 1))
    elif material is not None:
        alpha_blend(out, rgb(material), core)
    if markings is not None:
        alpha_blend(out, k, core & (markings == 1), .82)
        alpha_blend(out, p, core & (markings == 2), .85)
    if motion is not None:
        # Clipped to interior, never covers the dark safety perimeter.
        m = np.uint8(motion > 0)
        surround = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
        if palette != "neutral":
            alpha_blend(out, d if not opaque_core else k, surround & core)
        alpha_blend(out, p if not opaque_core else rgb("#FFF0F4"), (motion > 0) & core)
    alpha_blend(out, d, outer)
    alpha_blend(out, p, pale)
    changed = np.any(out != floor, axis=-1)
    overflow = int(np.count_nonzero(changed & ~mask))
    return out, outer, pale, overflow


def contrast(out, base, outer, pale, view, overflow):
    """Baseline-matched edge ratio and availability in the visible view.

    Sample actual dark-boundary paints against the clean local floor there.
    The adjacent pale stroke counts only if visible within 12 device pixels.
    We reuse the dark anchor's original background for BOTH edge alternatives.
    """
    inner_view = np.zeros_like(pale)
    inner_view[view] = pale[view]
    edge = np.zeros_like(outer)
    edge[view] = outer[view]
    # Use all visible outer-stroke pixels; a thin dark stroke without an
    # adjacent pale stroke must not silently vanish from the denominator.
    ys, xs = np.nonzero(edge)
    if not len(xs):
        return dict(p10_color=0, p10_grey=0, paired=0, n=0, overflow=overflow, passed=False)
    if inner_view.any():
        dist, labels = cv2.distanceTransformWithLabels(np.uint8(~inner_view), cv2.DIST_L2, 5,
                                                     labelType=cv2.DIST_LABEL_PIXEL)
        iy, ix = np.nonzero(inner_view)
        lookup = np.zeros((int(labels.max()) + 1, 2), dtype=np.int32)
        lookup[labels[iy, ix], 0] = iy
        lookup[labels[iy, ix], 1] = ix
        coords = lookup[labels[ys, xs]]
        lit = out[coords[:, 0], coords[:, 1]]
        valid = dist[ys, xs] <= 12.0
    else:
        lit = out[ys, xs]
        valid = np.zeros(len(xs), dtype=bool)
    bg = base[ys, xs]
    dark = out[ys, xs]
    ratios = []
    for c, a, b in ((bg, dark, lit), (grey(bg), grey(dark), grey(lit))):
        y = luminance(c)
        dark_ratio = ratio_y(y, luminance(a))
        bright_ratio = ratio_y(y, luminance(b))
        ratios.append(float(np.percentile(np.where(valid, np.maximum(dark_ratio, bright_ratio),
                                                   dark_ratio), 10)))
    paired = float(np.mean(valid))
    return dict(p10_color=ratios[0], p10_grey=ratios[1], paired=paired, n=len(xs), overflow=overflow,
                passed=min(ratios) >= THRESHOLD and paired >= COVERAGE_MIN and overflow == 0)


class Shapes:
    """Draw world-space recipes on a screen raster, using fixed 96.4 px/L."""
    def __init__(self, w, h, x=None, y=None):
        self.size = w, h
        self.x = w // 2 if x is None else x
        self.y = h // 2 if y is None else y
        self.mask = Image.new("L", self.size)
        self.tick = Image.new("L", self.size)
        self.decor = Image.new("L", self.size)
        self.back = None
        self.material = None
        self.md = ImageDraw.Draw(self.mask)
        self.td = ImageDraw.Draw(self.tick)
        self.dd = ImageDraw.Draw(self.decor)

    def xy(self, p):
        return self.x + p[0] * PPL, self.y + p[1] * PPL

    def poly(self, points, layer=None, ink=255):
        (layer or self.md).polygon([self.xy(p) for p in points], fill=ink)

    def rect(self, x0, y0, x1, y1, layer=None, ink=255):
        (layer or self.md).rectangle([self.xy((x0, y0)), self.xy((x1, y1))], fill=ink)

    def line(self, points, px, layer=None, ink=255):
        (layer or self.md).line([self.xy(p) for p in points], fill=ink,
                               width=round(px), joint="curve")

    def disk(self, r, x=0, y=0, layer=None, ink=255):
        (layer or self.md).ellipse([self.xy((x - r, y - r)), self.xy((x + r, y + r))], fill=ink)

    @staticmethod
    def radius(r, a):
        a = np.deg2rad(a)
        return r * np.cos(a), r * np.sin(a)

    def arc(self, r, a, b, px, layer=None, ink=255):
        (layer or self.md).arc([self.xy((-r, -r)), self.xy((r, r))], start=a, end=b,
                              fill=ink, width=round(px))

    def sector(self, r, a, b, inner=0, layer=None, ink=255):
        t = np.linspace(a, b, max(10, math.ceil(abs(b - a) * 2)))
        points = [self.radius(r, deg) for deg in t]
        points += [self.radius(inner, deg) for deg in reversed(t)] if inner else [(0, 0)]
        self.poly(points, layer, ink)

    def chevron(self, x, y, s=.14, layer=None):
        self.line([(x - s * .65, y - s), (x + s * .55, y),
                   (x - s * .65, y + s)], LIGHT_PX, layer or self.td)

    def course(self, points, depth):
        # Straight/curved road has a fixed normal width; the ends are rounded.
        self.line(points, depth * PPL)
        for x, y in points:
            r = depth / 2
            self.disk(r, x, y)


def fixture(mark, stage, w, h, cx, cy):
    s = Shapes(w, h, cx, cy)
    if mark == "FX8-4" and stage == 3:
        return s  # First safe frame: no active stripe, edge or drain arc.
    t = STEPS[stage]
    f = .10 + .80 * t
    p = LIGHT_PX
    if mark in ("FX6-1", "FX8-5", "FX8-6"):
        curved = mark == "FX8-6"
        y = lambda q: -math.sin(math.pi * q) if curved else 0
        a, b = (max(0, f - .26), f) if mark == "FX6-1" else (0, 1)
        s.course([(5.0 * (q - .50), y(q)) for q in np.linspace(a, b, 100)], .22)
        s.line([(5.0 * (f - .50) - .08, y(f)), (5.0 * (f - .50) + .08, y(f))], p, s.td)
    elif mark in ("FX6-2", "FX6-3", "FX6-4", "FX6-5"):
        length, depth = (3.20, .75) if mark in ("FX6-2", "FX6-3") else (8.0, 1.40)
        x = length * (f - .5)
        half = depth / 2
        s.rect(-length / 2, -half, length / 2, half)
        if mark in ("FX6-2", "FX6-4"):
            s.chevron(x, 0, min(.24, half - .12))
            s.chevron(x - .24, 0, min(.24, half - .12))
        else:
            s.rect(-length / 2 + .1, -half + .12, x, half - .12, s.dd, 1)
            s.line([(x, -half + .10), (x, half - .10)], p, s.td)
    elif mark in ("FX6-6", "FX6-7"):
        s.disk(1.35)
        if mark == "FX6-6":
            s.arc(1.11, 259, 281, p, s.td)
            angle = 270 + 360 * t
            for da in (-17, 0, 17):
                s.line([s.radius(.89, angle + da), s.radius(1.18, angle + da)], p, s.td)
        else:
            r = .17 + 1.10 * f
            s.disk(r, layer=s.dd, ink=1)
            s.arc(r, 0, 360, p, s.td)
    elif mark in ("FX6-8", "FX6-9"):
        s.sector(6, 305, 595, 1)
        r = 1.18 + 4.64 * f
        if mark == "FX6-8":
            for a in range(317, 591, 24):
                s.line([s.radius(r - .16, a), s.radius(r + .16, a)], p, s.td)
        else:
            s.sector(r, 305, 595, 1, s.dd, 1)
            s.arc(r, 305, 595, p, s.td)
    elif mark == "FX8-1":
        s.x -= round(.375 * PPL)
        s.sector(.75, -27.5, 27.5)
        s.arc(.25 + .46 * f, -26, 26, p, s.td)
    elif mark in ("FX8-2", "FX8-3"):
        halfw, halfh = (.40, .31) if mark == "FX8-2" else (.95, .325)
        s.rect(-halfw, -halfh, halfw, halfh)
        if mark == "FX8-2":
            offset = .20 * (1 - .94 * t)
            for direction in (-1, 1):
                s.line([(-.29, offset * direction), (.29, offset * direction)], p, s.td)
        else:
            shift = -.83 + 1.65 * f
            s.line([(-.86, 0), (-.61, -.10), (-.34, .11), (-.05, -.07),
                    (.20, .06), (.53, -.09), (.81, .03)], 3, s.dd, 1)
            s.line([(shift - .05, .09), (shift + .04, -.10)], p, s.td)
    elif mark == "FX8-4":
        s.disk(.60)
        for x in np.arange(-1.0, 1.05, .18):
            s.line([(x - .39, .61), (x + .39, -.61)], 5, s.dd, 1)
        s.arc(.44, 270, 270 + 360 * (1 - t), p, s.td)
    elif mark in ("FX9-1", "FX10-1"):
        rad = 6 if mark == "FX9-1" else 8
        if mark == "FX10-1" and stage == 2:
            s.material = "#55B9CD"
            for a in (11, 36, 61, 84, 114, 142, 169, 216, 245, 270, 316, 342):
                x, y = s.radius(rad - .18 - (a % 4) * .10, a)
                s.poly([(x, y - .19), (x + .165, y), (x, y + .19), (x - .165, y)])
                s.poly([(x, y - .11), (x + .1, y), (x, y + .06), (x - .07, y)], s.dd, 2)
        else:
            s.material = "#62584D" if stage == 0 else "#6E644F"
            # Physical width remains the separate .40 L wall band.
            if mark == "FX10-1" and stage == 1:
                for a in range(0, 360, 30):
                    s.sector(rad + .40, a + 1, a + 28, rad)
            else:
                s.disk(rad + .40)
                s.disk(rad, ink=0)
            # Inward tick or stakes; no playable-centre fill.
            for a in range(0, 360, 12 if stage > 0 else 20):
                s.line([s.radius(rad + .10, a), s.radius(rad + .32, a)], 4, s.dd, 2)
    elif mark == "FX9-2":
        for a in range(0, 360, 60):
            x, y = s.radius(2.9, a)
            angle = a + 90
            qx, qy = s.radius(.16, angle)
            for distance in (-.24, .24):
                ox, oy = s.radius(distance, angle)
                s.line([(x + ox - qx, y + oy - qy), (x + ox + qx, y + oy + qy)], 19)
    elif mark == "FX9-3":
        for xd in (-1, 1):
            for yd in (-1, 1):
                pts = [(x * xd, y * yd) for x, y in
                       ((.43, .225), (.75, .225), (.75, .066), (.56, .066),
                        (.56, .087), (.43, .087))]
                s.poly(pts)
    elif mark == "FX9-3 Briar Snags":
        for a in (4, 97, 197, 289):
            s.arc(.45, a, a + 56, 19)
            x, y = s.radius(.21, a + 28)
            qx, qy = s.radius(.37, a + 16)
            s.line([(x, y), (qx, qy)], 19)
        s.material = "#8C754D"
    elif mark == "FX9-4":
        for a in (8, 128, 248):
            s.arc(.35, a, a + 70, 18)
        # Cut an arrival notch into the outer lip of one arc, not a fourth arc.
        s.poly([s.radius(.36, 37), s.radius(.265, 44), s.radius(.36, 51)], ink=0)
    elif mark == "FX9-5":
        for a in range(0, 360, 30):
            s.arc(3, a + 5, a + 22, 19)
        s.poly([(-.36, .08), (-.36, -.22), (-.02, -.22), (-.02, .08), (-.18, .04)])
        s.poly([(.10, -.10), (.10, -.42), (.43, -.42), (.43, -.10), (.27, -.15)])
    elif mark == "FX10-2":
        for a in (243, 255, 267, 279, 291):
            x, y = s.radius(7.98, a)
            def move(radius, angle):
                qx, qy = s.radius(radius, angle)
                return x + qx, y + qy
            left, right = move(.26, a - 90), move(.26, a + 90)
            s.line([move(.26, a + 136), left, right, move(.26, a - 136)], 21)
    elif mark in ("FX9-6", "FX10-3", "FX9-6 attack entry"):
        s.back = (s.x - 36, s.y - 27, s.x + 35, s.y + 26)
        pix = lambda pts: [(x / PPL, y / PPL) for x, y in pts]
        if mark == "FX9-6 attack entry":
            s.poly(pix([(-27, -23), (4, -23), (30, 0), (4, 23),
                        (-27, 23), (-12, 0)]))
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
        raise ValueError(mark)
    return s


def floor_source(repo, code):
    n = int(code[2:])
    src = f"references/drafts/round-{'3' if n < 7 else '4'}/clean"
    stem = re.compile(rf" {code}(?: take \d+)? - Clean - .*\.(png|webp|jpg)$", re.I)
    present = sorted(p for p in (repo / src).glob("*") if stem.search(p.name))
    if present:
        return Image.open(present[0]).convert("RGB"), str(present[0].relative_to(repo))
    names = subprocess.check_output(["git", "-C", str(repo), "ls-tree", "-r", "--name-only",
                                    "HEAD", src + "/"], text=True).splitlines()
    paths = [n for n in names if stem.search(n)]
    if not paths:
        raise FileNotFoundError(f"No clean floor found for {code} in {repo}")
    path = paths[0]
    blob = subprocess.check_output(["git", "-C", str(repo), "show", "HEAD:" + path])
    return Image.open(io.BytesIO(blob)).convert("RGB"), "HEAD:" + path


def central(im):
    w, h = im.size
    return im.crop((round(w * .20), round(h * .20), round(w * .80), round(h * .80)))


def prepare_floor(im, size):
    return np.array(ImageOps.fit(central(im), size, Image.Resampling.LANCZOS), copy=True)


def draw_one(mark, stage, floor, requested="default", prepared=None):
    w, h = PHONE
    margin = 32
    ww, hh = w + 2 * margin, h + 2 * margin
    base = prepare_floor(floor, (ww, hh)) if prepared is None else prepared
    x0, y0 = w // 2 + margin, h // 2 + margin
    if mark in ("FX9-1", "FX10-1"):
        # Follow a camera near the top boundary; a centred vertical crop can
        # omit an arena ring entirely even though it exists off-camera.
        y0 += round((6.0 if mark == "FX9-1" else 8.0) * PPL) - 176
    if mark == "FX10-2":
        y0 += round(7.98 * PPL) - 191
    if mark in ("FX9-6", "FX10-3", "FX9-6 attack entry"):
        x0 = margin + w - 18 - 36
    s = fixture(mark, stage, ww, hh, x0, y0)
    mask = np.asarray(s.mask) > 127
    if s.back:
        base = base.copy()
        l, t, r, b = s.back
        base[t:b + 1, l:r + 1] = rgb(HUD_BACKING)
    danger = mark.startswith(("FX6", "FX8")) or mark.endswith("attack entry")
    palette = requested if danger else "neutral"
    # Preserve the artwork material on walls or gems, but never tint the floor
    # inside a neutral cue. Mark edits are confined to the original geometry.
    moving = np.asarray(s.tick)
    out, outer, pale, overflow = paint(base, mask, moving, palette,
                                       STEPS[min(stage, len(STEPS) - 1)], material=s.material,
                                       markings=np.asarray(s.decor), opaque_core=bool(s.back and danger))
    view = np.s_[margin:margin + h, margin:margin + w]
    score = contrast(out, base, outer, pale, view, overflow)
    n_motion = np.count_nonzero(moving[view] & (mask & ~(outer | pale))[view])
    score["motion_px"] = int(n_motion)
    if s.back:
        # HUD safety total: look at the rendered glyph against its own plate.
        # The filled/outline arrow uses a secondary explicit light face because
        # the tiny hollow line lacks two separately resolvable opposing rims.
        _, light, _, _ = map(rgb, PALETTES[palette])
        dt = cv2.distanceTransform(np.uint8(mask), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
        face = mask & (dt > 1)
        # A solid warning retains the full 6 px outer rule (including on HUD)
        # and uses only its existing pale part. Neutral hollow strokes thinner
        # than 18 px get the light face against the solid backing.
        visible = pale if danger else face
        view_visible = visible[view]
        if not danger:
            out[visible] = light
        pixels = out[view][view_visible]
        backing = luminance(rgb(HUD_BACKING))
        score["hud"] = float(np.min(ratio_y(luminance(pixels), backing))) if pixels.size else 0
        score["hud_grey"] = float(np.min(ratio_y(luminance(grey(pixels)), luminance(grey(rgb(HUD_BACKING)))))) if pixels.size else 0
        score["hud_visible_px"] = int(view_visible.sum())
        score["passed"] = (min(score["hud"], score["hud_grey"]) >= HUD_RATIO
                           and score["hud_visible_px"] >= 36 and score["overflow"] == 0)
    band_start = (h - BAND[1]) // 2
    return out[view][band_start:band_start + BAND[1]], score


def geometry_checks():
    """Test the fixture shapes before floor paint, crop and JPEG encoding."""
    w = h = 512
    get = lambda mark, stage=0: fixture(mark, stage, w, h, w // 2, h // 2)
    mm = lambda a: np.asarray(a) > 127
    extent = lambda a: tuple(b - c for b, c in zip(a.getbbox()[2:], a.getbbox()[:2]))
    data = {}
    for cue, want in (("FX8-2", (.80, .62)), ("FX8-3", (1.90, .65)),
                      ("FX9-3", (1.50, .45))):
        vals = [extent(get(cue, i).mask) for i in range(3)]
        assert len(set(vals)) == 1
        assert all(abs(v - side * PPL) <= 2 for v, side in zip(vals[0], want))
        data[cue] = dict(mask_width_px=vals[0][0], mask_depth_px=vals[0][1])
    masks = [get("FX8-4", i) for i in range(4)]
    for steady in ("mask", "decor"):
        vals = [mm(getattr(x, steady)) for x in masks]
        assert np.array_equal(vals[0], vals[1]) and np.array_equal(vals[0], vals[2])
        assert not vals[3].any()
    drain = [int(mm(x.tick).sum()) for x in masks]
    assert drain[0] > drain[1] > drain[2] > drain[3] == 0
    data["FX8-4"] = dict(fixed_stripes=True, first_safe_frame_empty=True,
                         early_mid_late_clear_arc_px=drain)
    for cue, want in (("FX9-2", 12), ("FX9-3", 4), ("FX9-4", 3), ("FX10-2", 5)):
        a = get(cue) if cue != "FX10-2" else fixture(cue, 0, 1680, 1680, 840, 840)
        if cue == "FX9-2":
            a = fixture(cue, 0, 640, 640, 320, 320)
        n, labels = cv2.connectedComponents(mm(a.mask).astype(np.uint8), connectivity=8)
        assert n - 1 == want, (cue, n - 1, want)
        gap = float("inf")
        for k in range(1, n):
            di = cv2.distanceTransform(np.uint8(labels != k), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
            gap = min(gap, float(di[(labels > 0) & (labels != k)].min()) - 1)
        data.setdefault(cue, {}).update(components=n - 1, closest_clear_gap_px=gap)
    return data


def proof(repo, outdir):
    sources = {}
    samples = {}
    for n in range(1, 9):
        code = "LA" + str(n)
        im, path = floor_source(repo, code)
        samples[code] = im
        part = luminance(np.asarray(central(im)))
        sources[code] = dict(source=path, median=float(np.median(part)), p10=float(np.percentile(part, 10)))
    darkest = min(sources, key=lambda k: sources[k]["median"])
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / "floor-luminance.json").write_text(json.dumps(sources, indent=2) + "\n")
    (outdir / "geometry-checks.json").write_text(json.dumps(geometry_checks(), indent=2) + "\n")
    rows = []
    from PIL import ImageFont
    font = ImageFont.truetype("DejaVuSans.ttf", 13)
    title = ImageFont.truetype("DejaVuSans.ttf", 17)
    slab_h = 270
    marks = list(MARKS)
    for land in ("LA1", "LA8", darkest):
        prepared = prepare_floor(samples[land], (PHONE[0] + 64, PHONE[1] + 64))
        for begin in range(0, len(MARKS), 7):
            part = marks[begin:begin + 7]
            # Each set keeps the full 393-point width per state.
            sheets = [Image.new("RGB", (1179, 48 + slab_h * len(part)), (23, 25, 27)) for _ in range(2)]
            label = [ImageDraw.Draw(i) for i in sheets]
            for idx, mode in enumerate(("color", "grey")):
                label[idx].text((9, 6), f"{land} | upright phone {mode} | 393 pt per column; native test 1179 px",
                                font=title, fill="white")
                label[idx].text((9, 29), "Onset | midway | late or event state; vertical crop, 32.13 pt/L",
                                font=font, fill="#ddd")
            for i, mark in enumerate(part):
                y = 48 + i * slab_h
                for stage in range(3):
                    render, score = draw_one(mark, stage, samples[land], prepared=prepared)
                    rows.append(dict(land=land, mark=mark, stage=stage + 1, **score))
                    for idx, arr in enumerate((render, grey(render))):
                        pic = Image.fromarray(arr).resize((393, 245), Image.Resampling.LANCZOS)
                        sheets[idx].paste(pic, (stage * 393, y + 21))
                        q = score.get("hud" if idx == 0 else "hud_grey",
                                      score["p10_color" if idx == 0 else "p10_grey"])
                        status = "PASS" if score["passed"] else "CHECK"
                        label[idx].text((stage * 393 + 3, y + 3),
                                        f"{mark} m{stage + 1}   {q:.2f}:1 {status}", font=font, fill="white")
            for idx, mode in enumerate(("color", "grey")):
                sheets[idx].save(outdir / f"{land}-{mode}-{begin // 7 + 1}.jpg", quality=84, optimize=True)
        print(f"{land}: rendered all {len(MARKS)} marks/splits in three states", flush=True)
    with (outdir / "contrast.csv").open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=("land", "mark", "stage", "p10_color", "p10_grey",
                                                  "paired", "n", "overflow", "passed", "hud",
                                                  "hud_grey", "hud_visible_px", "motion_px"))
        writer.writeheader()
        writer.writerows(rows)
    # Document the distinct last-harmful and clear frames on the darkest floor.
    late, _ = draw_one("FX8-4", 2, samples[darkest])
    clear, _ = draw_one("FX8-4", 3, samples[darkest])
    sheet = Image.new("RGB", (786, 279), (23, 25, 27))
    label = ImageDraw.Draw(sheet)
    for i, (frame, state) in enumerate(((late, "Last harmful: fixed stripes and rim"),
                                        (clear, "First safe: active paint off"))):
        x = i * 393
        label.text((x + 6, 7), state, fill="white", font=font)
        sheet.paste(Image.fromarray(grey(frame)).resize((393, 245), Image.Resampling.LANCZOS), (x, 28))
    sheet.save(outdir / "FX8-4-cutoff-grey.jpg", quality=84, optimize=True)
    print(f"Darkest central-floor median: {darkest} {sources[darkest]['median']:.5f}")
    print(f"Passing cases {sum(r['passed'] for r in rows)}/{len(rows)}; see contrast.csv.")
    return 0 if all(r["passed"] for r in rows) else 1


def generic(args):
    floor = Image.open(args.floor).convert("RGB")
    art = Image.open(args.mask)
    alpha = art.getchannel("A") if "A" in art.getbands() else art.convert("L")
    mask_width = round(args.width_L * PPL)
    mask_height = round(mask_width * art.height / art.width * args.depth_scale)
    if min(mask_width, mask_height) < 1:
        raise ValueError("Input footprint projects to less than one device pixel")
    # 32 px padding guards CV geometry at the edges. Work on the footprint
    # canvas when larger than the view; cut the portrait only after painting.
    w, h = PHONE
    ww, hh = max(w, mask_width) + 64, max(h, mask_height) + 64
    if max(ww, hh) > 4600:
        raise ValueError("Proof canvas exceeds 4600 px; check the L dimensions")
    base = prepare_floor(floor, (ww, hh))
    x, y = (ww - mask_width) // 2, (hh - mask_height) // 2
    region = np.s_[y:y + mask_height, x:x + mask_width]
    mask = np.zeros((hh, ww), dtype=bool)
    size = mask_width, mask_height
    mask[region] = np.array(alpha.resize(size, Image.Resampling.LANCZOS)) > 127
    motion = None
    if args.motion:
        motion = np.zeros((hh, ww), dtype=bool)
        ma = Image.open(args.motion)
        ma = ma.getchannel("A") if "A" in ma.getbands() else ma.convert("L")
        motion[region] = np.asarray(ma.resize(size, Image.Resampling.LANCZOS)) > 127
    original = base.copy() if args.keep_rgb else None
    if original is not None:
        original[region] = np.asarray(art.convert("RGB").resize(size, Image.Resampling.LANCZOS))
    out, d, l, overflow = paint(base, mask, motion, args.palette, args.progress, 9 if args.highlight else 6,
                                  keep_rgb=original)
    ox, oy = (ww - w) // 2, (hh - h) // 2
    view = np.s_[oy:oy + h, ox:ox + w]
    score = contrast(out, base, d, l, view, overflow)
    args.out.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out[view]).save(args.out / "mark-color.jpg", quality=93)
    Image.fromarray(grey(out[view])).save(args.out / "mark-grey.jpg", quality=93)
    print(json.dumps(score, indent=2))
    return 0 if score["passed"] else 1


def main():
    cv2.setNumThreads(1)
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    p = sub.add_parser("proof", help="Draw all example marks on three actual land floors")
    p.add_argument("--repo", type=Path, required=True)
    p.add_argument("--out", type=Path, required=True)
    p = sub.add_parser("paint", help="Restyle a source alpha mask and test it on one supplied floor")
    p.add_argument("mask", type=Path)
    p.add_argument("floor", type=Path)
    p.add_argument("--width-L", type=float, required=True)
    p.add_argument("--depth-scale", type=float, default=1.0,
                   help="Known Y foreshortening; 1.0 for an already projected drawn mask")
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--palette", choices=PALETTES, default="default")
    p.add_argument("--motion", type=Path, help="Optional co-registered monochrome progress cue mask")
    p.add_argument("--progress", type=float, default=.5)
    p.add_argument("--keep-rgb", action="store_true", help="Use input RGB inside the new edges")
    p.add_argument("--highlight", action="store_true", help="Test a 9 px outer rim (+1 pt)")
    args = parser.parse_args()
    if args.command == "proof":
        return proof(args.repo, args.out)
    if args.width_L <= 0 or args.depth_scale <= 0 or not 0 <= args.progress <= 1:
        parser.error("width and depth scale must be >0, progress must be in 0..1")
    return generic(args)


if __name__ == "__main__":
    raise SystemExit(main())
