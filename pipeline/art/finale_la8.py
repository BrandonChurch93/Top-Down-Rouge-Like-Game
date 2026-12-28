"""The Dawn Archon sets down its spear and returns to the Highdawn inlay."""

from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter


_CHIEFS = Path(__file__).resolve().parents[2] / "assets-src/field-la8/chiefs"


def _source(suffix=""):
    with Image.open(_CHIEFS / f"enemy_la8_the_dawn_archon_phase3{suffix}.png") as src:
        return src.convert("RGBA")


def _part(src, points):
    mask = Image.new("L", src.size)
    ImageDraw.Draw(mask).polygon(points, 255)
    layer = src.copy()
    layer.putalpha(ImageChops.darker(src.getchannel("A"), mask))
    return layer


def _place(dst, layer, pivot, dest, angle=0, scale=1, edge=1):
    from math import cos, radians, sin

    c, s = cos(radians(angle)) / scale, sin(radians(angle)) / scale
    x, y = dest
    matrix = (c, -s, pivot[0] - c*x + s*y, s, c, pivot[1] - s*x - c*y)
    piece = layer.convert("RGBa").transform(dst.size, Image.Transform.AFFINE, matrix,
                                           Image.Resampling.BICUBIC).convert("RGBA")
    if edge:
        outline = Image.new("RGBA", dst.size, (17, 12, 10))
        outline.putalpha(piece.getchannel("A").filter(ImageFilter.MaxFilter(2*edge + 1)))
        dst.alpha_composite(outline)
    dst.alpha_composite(piece)


def _inlay(canvas, src):
    # The surveyor's lower ring and compass notch lie flat in the stone.
    ring = src.crop((272, 70, 397, 102)).resize((151, 24), Image.Resampling.LANCZOS)
    canvas.alpha_composite(ring, (241, 379))
    draw = ImageDraw.Draw(canvas)
    draw.polygon([(316, 369), (322, 387), (353, 391), (322, 395),
                  (316, 413), (310, 395), (279, 391), (310, 387)],
                 "#d29544", "#392410", width=2)
    draw.polygon([(316, 375), (318, 389), (341, 391), (316, 393), (292, 391)],
                 "#fff2c2")
    draw.polygon([(316, 389), (320, 392), (316, 406)], "#ffe280")


def _weather(statue):
    """Chip away the outer feathers first, leaving a low core of broken stone."""
    rng = Random(80660)
    mask = Image.new("L", statue.size)
    cut = ImageDraw.Draw(mask)
    dust = Image.new("RGBA", statue.size)
    cloud = ImageDraw.Draw(dust)
    flakes = Image.new("RGBA", statue.size)
    brush = ImageDraw.Draw(flakes)
    alpha = statue.getchannel("A")
    for y in range(0, 415, 8):
        for x in range(0, 633, 8):
            if alpha.getpixel((x, y)) < 50:
                continue
            mass = (y-294)/128 - abs(x-310)/151 + rng.uniform(-.72, .30)
            if mass > 0:
                cut.polygon([(x-5, y-3), (x+10, y-8), (x+7, y+9), (x-6, y+8)], 255)
                continue
            dx = x + rng.randint(-23, 23)
            dy = min(402, y + rng.randint(7, 109))
            if rng.random() < .37:
                cloud.ellipse((dx-21, dy-14, dx+21, dy+12),
                              rng.choice(((163, 151, 130, 120), (239, 212, 154, 170),
                                          (223, 221, 209, 140))))
            if rng.random() < .34:
                n = rng.choice((3, 4, 6, 9))
                brush.polygon([(dx-n, dy), (dx+1, dy-n), (dx+n, dy+2), (dx, dy+n//2)],
                              rng.choice(("#eee6d5", "#cca35d", "#fff4cf", "#aaa8a2")),
                              "#635947")
    statue.putalpha(ImageChops.darker(alpha, mask))
    result = dust.filter(ImageFilter.GaussianBlur(10))
    fade = Image.new("L", (1, result.height))
    fade.putdata([min(255, (result.height-1-y)*8) for y in range(result.height)])
    result.putalpha(ImageChops.multiply(result.getchannel("A"), fade.resize(result.size)))
    _place(result, statue, (0, 0), (0, 0))
    result.alpha_composite(flakes)
    return result


def paint(i: int) -> Image.Image:
    if not 0 <= i < 6:
        raise ValueError("Dawn Archon finale keys are numbered 0..5")
    src = _source()
    frame = Image.new("RGBA", src.size)
    if i == 5:
        _inlay(frame, src)
        return frame

    # The raised and lowered attack cuts expose the stone behind the idle shaft.
    raised, low = _source("_tell"), _source("_strike")
    k = min(i, 3)
    left = _part(src, [(0, 143), (209, 128), (223, 166), (217, 216),
                       (212, 278), (169, 400), (0, 405)])
    right = _part(src, [(407, 139), (633, 132), (633, 276), (534, 275),
                        (448, 262), (420, 248), (406, 202)])
    _place(frame, right, (410, 168), ((403, 161), (409, 167), (411, 201),
                                     (414, 225))[k], (12, 5, -33, -41)[k],
           (.95, 1, .96, .86)[k])
    _place(frame, left, (210, 151), ((227, 148), (217, 147), (221, 160),
                                    (232, 198))[k], (-10, 18, 22, 31)[k],
           (.90, .90, .86, .74)[k])
    lower = _part(raised, [(183, 399), (193, 342), (226, 237), (297, 207),
                           (370, 227), (420, 228), (442, 348), (481, 410),
                           (370, 411), (319, 400), (298, 371), (263, 376), (255, 416), (179, 416)])
    frame.alpha_composite(lower)
    torso = _part(low, [(215, 206), (227, 156), (320, 119), (369, 128),
                        (417, 159), (434, 226), (414, 270), (336, 248), (298, 256),
                        (282, 224), (248, 212), (231, 234)])
    drop = (0, 14, 39, 73)[k]
    _place(frame, torso, (309, 183), (310 + drop//6, 174+drop), -k*4)
    head = _part(src, [(312, 112), (329, 101), (360, 99), (382, 153),
                       (363, 186), (326, 166)])
    _place(frame, head, (346, 144), (350 + drop//2, 148+drop), (-3, -12, -26, -43)[k])

    # The butt stays on one point of the marble as the grip slips down the haft.
    spear = _part(src, [(215, 216), (269, 227), (308, 237), (413, 261),
                        (497, 276), (528, 276), (633, 318), (514, 319),
                        (498, 302), (402, 277), (296, 253), (213, 231)])
    hand = _part(src, [(258, 224), (275, 211), (301, 224), (309, 246),
                       (297, 258), (272, 249)])
    arm = _part(low, [(216, 209), (245, 185), (269, 211), (277, 255),
                      (250, 267), (228, 241)])
    _place(frame, arm, (241, 216), (250, 207+drop), (9, 14, 2, -8)[k], 1.12)
    # Replace the idle grip with bare shaft before sliding the gauntlet.
    clean = _part(src, [(310, 238), (362, 248), (360, 266), (307, 254)])
    ImageDraw.Draw(spear).rectangle((259, 218, 308, 261), (0, 0, 0, 0))
    _place(spear, clean, (334, 249), (284, 239), 0, 1.09)
    if k == 3:
        _place(frame, arm, (251, 229), (291, 319), 53, .95)
    _place(frame, spear, (217, 224), (258, 401), (110, 104, 98, 51)[k], .91)
    _place(frame, hand, (284, 236), ((239, 242), (252, 265), (267, 294),
                                    (329, 342))[k], (83, 79, 65, 41)[k])
    _place(frame, src.crop((263, 0, 399, 103)), (68, 94),
           ((336, 97), (346, 107), (367, 125), (384, 177))[k],
           (0, -4, -12, -7)[k], (1, 1, .96, .91)[k], 0)
    if i == 4:
        return _weather(frame)
    return frame
