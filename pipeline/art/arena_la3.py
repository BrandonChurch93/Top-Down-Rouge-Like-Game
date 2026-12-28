"""Blighted Mire: remains of the old crossing, standing or splintered."""

import math
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter


_S = 4
_INK = '#18130f'
# Top centre, foot centre, crown height from top, diameter, bindings.
_PILES = (
    ((35, 34, 24, 14, 1), (14, 18, 9, 19, 3)),
    ((9, 12, 32, 12, 0), (31, 27, 16, 20, 2)),
    ((29, 31, 7, 16, 2), (13, 16, 25, 17, 1)),
    ((10, 14, 18, 13, 2), (36, 33, 31, 13, 0), (23, 24, 23, 14, 0)),
    ((35, 34, 28, 13, 2), (18, 16, 13, 21, 1)),
    ((14, 14, 23, 16, 2), (33, 29, 10, 17, 3)),
    ((35, 32, 20, 15, 0), (12, 17, 17, 17, 2)),
    ((11, 12, 29, 11, 0), (33, 31, 27, 12, 0), (25, 22, 8, 17, 2)),
    ((28, 27, 12, 14, 0), (13, 14, 7, 16, 0)),
    ((10, 10, 11, 12, 0), (25, 24, 6, 18, 1)),
    ((27, 28, 9, 15, 0), (13, 15, 11, 16, 1)),
)


def _points(path):
    return [(round(x * _S), round(y * _S)) for x, y in path]


def _stroke(d, path, color, width):
    d.line(_points(path), fill=color, width=max(1, round(width * _S)), joint='curve')


def _fleck(d, x, y, rx, ry, color):
    d.ellipse(_points(((x - rx, y - ry), (x + rx, y + ry))), fill=color)


def _mist(canvas, rng, front):
    w, h = (n / _S for n in canvas.size)
    bank = Image.new('RGBA', canvas.size)
    brush = ImageDraw.Draw(bank)
    for j in range(20):
        x = rng.uniform(2, w - 2)
        y = h - rng.uniform(2, 7 if front else min(h * .48, 16))
        _fleck(brush, x, y, rng.uniform(4, 12), rng.uniform(1, 3.6),
               (180, 210, 202, rng.randint(50, 107) if front else rng.randint(100, 158)))
    if front:
        for _ in range(4):
            x = rng.uniform(6, w - 6)
            y = h - rng.uniform(4, 8 if h < 24 else 14)
            _fleck(brush, x, y, rng.uniform(5, 13), 1, (203, 226, 210, 138))
    bank = bank.filter(ImageFilter.GaussianBlur(_S * (1.45 if front else 2.3)))
    # Feather the overlaps rather than leaving rectangular seams at each foot.
    fade = Image.new('L', canvas.size)
    pen = ImageDraw.Draw(fade)
    pen.rounded_rectangle(_points(((4, 0), (w - 4, h - 2))), radius=4 * _S, fill=255)
    fade = fade.filter(ImageFilter.GaussianBlur(1.7 * _S))
    bank.putalpha(ImageChops.multiply(bank.getchannel('A'), fade))
    canvas.alpha_composite(bank)


def _rope(d, cx, cy, radius, count, rng):
    slope = rng.uniform(-1.7, 1.7)
    for wrap in range(count):
        def strand(t):
            return cx + t * radius, cy + wrap * 2 + slope * t + 1.6 * (1 - t * t)

        path = [strand(i / 10) for i in range(-10, 11)]
        _stroke(d, path, _INK, 3.7)
        _stroke(d, path, '#82613a', 2.35)
        _stroke(d, [(x, y - .6) for x, y in path], '#c2a56b', .75)
        for x, y in path[1::2]:
            _stroke(d, [(x - .4, y + .85), (x + .55, y - .74)], '#49331e', .61)
    if count > 1:
        x = cx - .35 * radius
        y = cy + 2 * count
        tail = [(x, y), (x + 1, y + 4), (x - 1.5, y + 7), (x, y + 9)]
        _stroke(d, tail, _INK, 2.45)
        _stroke(d, tail, '#a28448', 1.25)
        _fleck(d, x, y - 1, 2.3, 2, _INK)
        _fleck(d, x - .5, y - 1.5, 1.5, 1.4, '#aa854e')
        _stroke(d, [(x - 2, y - 1), (x, y - 3)], '#e1c181', .7)


def _post(d, rng, pile, foot, broken):
    x, bx, y, diameter, wraps = pile
    r = diameter / 2
    height = foot - y
    dip = r * .33
    def axis(t):
        return x + (bx - x) * t

    def side(u, t):
        return axis(t) + r * u, y + t * height + dip * (1 - abs(u))

    # Bark is in long irregular facets, cut short by the wet black foot.
    edges = [-1, -.78, -.47, -.21, .16, .41, .76, 1]
    cuts = [rng.uniform(-.085, .085) for _ in edges]
    grain = ('#463326', '#938064', '#736147', '#604b39', '#47362c', '#382a23', '#271f1c')
    for j, shade in enumerate(grain):
        u, v = edges[j:j + 2]
        d.polygon(_points([side(u, 0), side(v, 0), side(v + cuts[j + 1], .56),
                           side(v, 1), side(u, 1), side(u + cuts[j], .56)]), shade)
    for _ in range(diameter * 2):
        u = rng.uniform(-.94, .94)
        t = rng.random() * .85
        end = min(1, t + rng.uniform(.12, .68))
        p = [side(u, t), side(u + rng.uniform(-.07, .07), (t + end) / 2), side(u, end)]
        shade = rng.choice(('#211910', '#30241d', '#8e734d', '#ad936d' if u < .1 else '#544333'))
        _stroke(d, p, shade, rng.uniform(.3, 1))
    outline = [side(-1, 0), side(-1, .6), side(-1, 1), side(0, 1), side(1, 1), side(1, 0)]
    _stroke(d, outline, _INK, 1.75)
    if not broken:
        for u in (-.81, -.27, .61):
            start = rng.uniform(.58, .86)
            d.polygon(_points([side(u - .12, 1), side(u, start), side(u + .12, 1)]), '#20231c')
        kx, ky = side(rng.uniform(-.6, .28), .64)
        _fleck(d, kx, ky, 1.65, 3, '#a48855')
        _fleck(d, kx + .25, ky + .2, 1.38, 2.45, '#332820')
        _fleck(d, kx, ky, .7, 1.46, '#18120f')
    # Splintered sapwood and eccentric end-grain rings.
    cap = []
    for j in range(16):
        a = j * math.pi / 8
        cap.append((x + r * math.cos(a), y + dip * math.sin(a) + rng.uniform(-1, 1)))
    d.polygon(_points(cap), '#b29a72')
    _stroke(d, cap + [cap[0]], _INK, 1.55)
    _stroke(d, cap[4:10], '#e6d5a1', 1.05)
    for scale in (.65, .32):
        ring = [(x + (px - x) * scale + .45, y + (py - y) * scale) for px, py in cap]
        _stroke(d, ring + [ring[0]], '#57412b', .7)
    _stroke(d, [(x, y), (x - r * .34, y + 1), side(-.5, 0), side(-.45, .26)], '#241b16', 1)
    for _ in range(3 if broken else 1):
        u = rng.uniform(-.83, .6)
        px, py = side(u, 0)
        tip = (px + rng.uniform(-2, 2), max(1, py - rng.uniform(3, 8)))
        shard = [(px - 1.5, py + 1), tip, (px + 2, py + 1.5)]
        d.polygon(_points(shard), '#745334')
        _stroke(d, shard, _INK, 1)
        _stroke(d, [(px - .4, py), tip], '#dbc087', .65)
    if wraps:
        level = .26 if not broken else .43
        _rope(d, axis(level), y + height * level, r + .45, wraps, rng)
    # Moss follows one damp edge, with hanging threads under the lip.
    u = rng.choice((-.85, .73))
    px, py = side(u, .06)
    for j in range(6):
        xx = px + rng.uniform(-2.1, 2.1)
        end = min(foot, py + rng.uniform(3, 17))
        _stroke(d, [(xx, py), (xx + .6, (py + end) / 2), (xx - .3, end)], '#42411c', 1.4)
        _stroke(d, [(xx, py), (xx + .5, (py + end) / 2)], '#828038', .65)
    for shade in ('#3c3919', '#676622', '#a09b42', '#c7bf69'):
        for _ in range(5):
            _fleck(d, px + rng.uniform(-2, 2), py + rng.uniform(-2, 2), .8, .6, shade)


def paint(i: int) -> Image.Image:
    if not 0 <= i < len(_PILES):
        raise ValueError('Mire arena clump index must be 0..10')
    rng = Random(31070 + i)
    broken = i >= 8
    width, height = (40, 22) if broken else (48, 64)
    canvas = Image.new('RGBA', (width * _S, height * _S))
    _mist(canvas, rng, False)
    d = ImageDraw.Draw(canvas)
    if not broken:
        for side in (1, -1):
            start = width / 2 + side * 10
            for _ in range(7):
                x = start + side * rng.uniform(0, 5)
                path = [(x, height - 5), (x + side * 2, height - 11),
                        (x + side * rng.uniform(2, 7), height - rng.uniform(13, 31))]
                _stroke(d, path, '#282016', 1.6)
                _stroke(d, path, rng.choice(('#716022', '#b0894b', '#725036')), .7)
    for n, pile in enumerate(_PILES[i]):
        _post(d, rng, pile, height - (5 if n else 7), broken)
    _mist(canvas, rng, True)
    return canvas.resize((width, height), Image.Resampling.LANCZOS)
