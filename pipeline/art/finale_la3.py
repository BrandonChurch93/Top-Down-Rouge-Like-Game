"""Drowned Baron K1–K6. The waterline stays put as his armour goes under."""

from functools import lru_cache
from math import cos, pi, radians, sin
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageOps


_ART = Path(__file__).resolve().parents[2] / 'assets-src' / 'field-la3' / 'chiefs'
_LORD = 'enemy_la3_the_drowned_baron'
_INK = (12, 10, 8, 255)

# The eye of the anchor is inside the closed glove. Keep the glove on the arm.
_ANCHOR = (
    91, 284, 90, 250, 126, 216, 130, 254, 159, 274, 169, 215, 170, 172,
    189, 164, 213, 171, 195, 256, 198, 279, 229, 269, 257, 240, 271, 219,
    289, 253, 281, 316, 233, 317, 211, 326, 191, 354, 82, 354,
)
_HEAD = (276, 0, 350, 0, 337, 57, 327, 92, 308, 86, 281, 61, 288, 44)
_HAND = (357, 97, 387, 75, 447, 74, 449, 162, 389, 156, 370, 136)
_ARM = (167, 120, 211, 85, 249, 87, 225, 128, 216, 167, 201, 175, 165, 181)
_CAPE = (
    57, 291, 73, 178, 170, 111, 197, 91, 207, 90, 192, 107, 163, 133,
    165, 182, 152, 219, 148, 271, 125, 248, 120, 214, 91, 252, 85, 309,
)
_CHEST = (216, 56, 248, 28, 321, 83, 342, 63, 380, 89, 329, 158,
          308, 195, 240, 169, 266, 109)


@lru_cache(maxsize=1)
def _source():
    with Image.open(_ART / f'{_LORD}_phase3.png') as sprite:
        return sprite.convert('RGBA')


def _cut(poly, *, remove=False):
    src = _source()
    mask = Image.new('L', src.size, 255 if remove else 0)
    d = ImageDraw.Draw(mask)
    for shape in poly if remove else (poly,):
        d.polygon(shape, fill=0 if remove else 255)
    return Image.composite(src, Image.new('RGBA', src.size), mask)


def _lay(canvas, layer, pivot, to, angle=0, size=1, *, rim=2):
    """Map a painted joint to its new position without clipping it in its old box."""
    u, v = pivot
    x, y = to
    a = cos(radians(angle)) / size
    b = sin(radians(angle)) / size
    tile = layer.transform(canvas.size, Image.Transform.AFFINE,
                           (a, -b, u - a*x + b*y, b, a, v - b*x - a*y),
                           Image.Resampling.BICUBIC)
    if rim:
        border = Image.new('RGBA', canvas.size, _INK)
        border.putalpha(tile.getchannel('A').filter(ImageFilter.MaxFilter(2*rim + 1)))
        canvas.alpha_composite(border)
    canvas.alpha_composite(tile)


def _wake(canvas, i):
    # Two narrow broken lips of water. No filled disk, reticle or warning hue.
    d = ImageDraw.Draw(canvas)
    rx = (144, 163, 178, 197, 212, 178)[i]
    ry = (15, 23, 25, 30, 34, 35)[i]
    for k, (start, stop) in enumerate(((4, 47), (60, 118), (128, 172), (191, 227), (266, 316))):
        if (i < 4 and k > 2) or (i < 3 and k == 1):
            break
        x = rx - 5 * (k % 2)
        box = (255 - x, 308 - ry, 255 + x, 308 + ry)
        d.arc(box, start, stop, fill=(23, 42, 37, 190), width=6)
        d.arc(box, start + 3, stop - 2, fill=(148, 178, 154, 215), width=3)
        d.arc(box, start + 8, start + 15, fill=(222, 228, 198, 224), width=2)


def _bubbles(canvas):
    d = ImageDraw.Draw(canvas)
    for j, r in enumerate((9, 4, 11, 6, 3, 13, 5, 7, 11, 4, 9, 13, 5, 7, 3, 9, 12, 5, 7)):
        a = 2 * pi * j / 19
        x = round(255 + (168 + 7 * sin(4*a)) * cos(a))
        y = round(303 + 36 * sin(a)) - r // 2
        box = (x-r, y-r, x+r, y+r)
        d.ellipse(box, fill=(45, 89, 82, 145), outline=(15, 27, 24, 250), width=2)
        d.arc((x-r+1, y-r+1, x+r-1, y+r-1), 55, 167, (112, 164, 153, 246), 2)
        d.arc((x-r+2, y-r+2, x+r-2, y+r-2), 197, 293, (223, 239, 211, 255), 3)


def paint(i: int) -> Image.Image:
    if not 0 <= i < 6:
        raise ValueError('Drowned Baron death keys are 0..5')
    body = Image.new('RGBA', _source().size)
    if i == 5:
        _wake(body, i)
        _bubbles(body)
        return body

    if i < 3:
        # Empty greave and torn hem behind the falling iron.
        shin = _cut((215, 252, 247, 219, 269, 257, 237, 322, 208, 314))
        _lay(body, shin, (239, 265), (219, 286), -4, 1.15)
        _lay(body, _cut(_CAPE), (149, 183), (153, 190), -7)
        trunk = _cut((_ANCHOR, _HEAD, _ARM), remove=True)
        _lay(body, trunk, (220, 343), (220, 343), (0, 6, 11)[i], rim=0)
        collar = _cut((230, 69, 258, 40, 292, 49, 313, 88, 280, 118, 242, 119))
        _lay(body, collar, (267, 76), ((286, 72), (258, 81), (239, 82))[i], -12)
        _lay(body, _cut(_CHEST), (293, 110), ((290, 110), (267, 116), (245, 130))[i],
             (0, 8, 13)[i], rim=1)
        _lay(body, _cut(_HEAD), (307, 62), ((307, 62), (274, 69), (255, 104))[i],
             (0, -6, -46)[i], 1.02)
        _lay(body, _cut(_ARM), (223, 106), ((225, 111), (197, 120), (179, 133))[i],
             (-38, -15, -25)[i])
        if i:
            # Open fingers replace the knuckles of the hand that lost the shaft.
            fingers = ImageOps.mirror(_cut(_HAND))
            _lay(body, fingers, (129, 112), ((164, 183), (161, 196))[i-1], 65, 1.17)
    elif i == 3:
        # His knees buckle; cut off the lower armour at the surface.
        _lay(body, _cut((_ANCHOR, _HEAD), remove=True), (275, 130), (243, 249), -15)
        _lay(body, _cut(_CHEST), (294, 112), (245, 264), -20)
        _lay(body, _cut(_HEAD), (309, 55), (285, 225), -76, 1.07)
        _lay(body, _cut(_HAND), (385, 115), (357, 289), 12)
        ImageDraw.Draw(body).rectangle((0, 313, 510, 356), (0, 0, 0, 0))
    else:
        # Fan distinct folds of the ragged cape along the surface.
        cloth = _cut(_CAPE)
        _lay(body, cloth, (188, 125), (256, 284), -47, 1.16)
        _lay(body, ImageOps.mirror(cloth), (322, 125), (249, 289), 46, 1.09)
        _lay(body, cloth, (183, 137), (300, 304), -52, .95)
        _lay(body, _cut(_HEAD), (311, 54), (307, 312), -97, .81)
        ImageDraw.Draw(body).rectangle((0, 323, 510, 356), (0, 0, 0, 0))
    if i < 4:
        _lay(body, _cut(_ANCHOR), (191, 177), (218, 238), -83, .95)
        # Discard loose flecks left when the crown is lifted from the collar.
        mask = body.getchannel('A').point(lambda a: 255 if a > 64 else 0)
        ImageDraw.floodfill(mask, (113, 245), 100)
        mask = mask.point(lambda a: 255 if a == 100 else 0).filter(ImageFilter.MaxFilter(7))
        body = Image.composite(body, Image.new('RGBA', body.size), mask)
    _wake(body, i)
    return body
