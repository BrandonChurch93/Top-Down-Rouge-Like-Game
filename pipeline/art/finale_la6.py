"""Ashen Monarch, K1–K6. Anchors are in the original 508 × 264 field cut."""

from math import cos, radians, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter


_SOURCE = (Path(__file__).resolve().parents[2] / "assets-src/field-la6/chiefs"
           / "enemy_la6_the_ashen_monarch_phase3.png")
_LANCE = [(1, 263), (47, 227), (96, 191), (124, 175), (153, 161), (173, 151),
          (187, 162), (164, 175), (145, 192), (85, 230), (43, 253)]
_ARM = [(167, 155), (182, 132), (190, 102), (193, 78), (205, 60), (225, 64),
        (233, 84), (217, 112), (198, 148), (192, 165), (178, 169)]
_HEAD = [(241, 0), (288, 0), (290, 46), (277, 67), (258, 56), (256, 37), (246, 22)]
_CAPE = [(27, 194), (61, 115), (133, 68), (208, 27), (186, 108), (159, 154),
         (111, 180), (82, 185)]
_WEIGHT = [(332, 108), (351, 116), (362, 167), (404, 179), (404, 249),
           (345, 249), (338, 192), (347, 171), (337, 142)]


def _chain(draw, start, end, sag):
    """Paint interlocking brass-lit links along the droop between fist and censer."""
    x, y = start
    u, v = end
    for j in range(15):
        t = (j+1)/15
        a = start[0] + t*(u-start[0]) - sag*4*t*(1-t)
        b = start[1] + t*(v-start[1]) + sag*2*t*(1-t)
        for width, colour in ((8, "#0c090b"), (5, "#68412c"), (2, "#1a1110")):
            draw.line((x, y, a, b), colour, width if j % 2 else max(1, width-2))
        draw.line((x-2, y, (x+a)/2-2, (y+b)/2), "#dda265", 1)
        x, y = a, b


def _ash(out):
    rng = Random(6304)
    soot = Image.new("RGBA", out.size)
    d = ImageDraw.Draw(soot)
    for j in range(190):
        t = rng.random()
        x = 278 + 128*t + rng.gauss(0, 3+12*t)
        y = 94 + 26*sin(t*3.4) - 65*t*t + rng.gauss(0, 3+16*t)
        r = rng.uniform(2, 9) if j < 95 else rng.uniform(.7, 2.6)
        c = rng.randrange(12, 51)
        d.polygon([(x-r, y), (x, y-r*.8), (x+r, y-r), (x+r*.6, y+r)],
                  (c+5, c, c, int((210 if j < 95 else 255)*(1-.55*t))))
        if j == 94:
            soot = soot.filter(ImageFilter.GaussianBlur(2))
            d = ImageDraw.Draw(soot)
    out.alpha_composite(soot)


def paint(i: int) -> Image.Image:
    if not 0 <= i < 6:
        raise ValueError(i)
    with Image.open(_SOURCE) as source:
        src = source.convert("RGBA")
    out = Image.new("RGBA", src.size)
    down = i >= 4
    last = i == 5

    def cut(poly, layer=src, remove=False):
        mask = Image.new("L", src.size, 255 if remove else 0)
        ImageDraw.Draw(mask).polygon(poly, 0 if remove else 255)
        piece = layer.copy()
        piece.putalpha(ImageChops.multiply(layer.getchannel("A"), mask))
        return piece

    def lay(piece, pivot, target, angle=0, sx=1, sy=1):
        x, y = pivot
        u, v = target
        c, s = cos(radians(angle)), sin(radians(angle))
        inverse = (c/sx, s/sx, x-(c*u+s*v)/sx, -s/sy, c/sy, y+(s*u-c*v)/sy)
        part = piece.transform(src.size, Image.Transform.AFFINE, inverse, Image.Resampling.BICUBIC)
        rim = Image.new("RGBA", src.size, "#0c090b")
        rim.putalpha(part.getchannel("A").filter(ImageFilter.MaxFilter(3)))
        out.alpha_composite(rim)
        out.alpha_composite(part)

    torso = cut(_HEAD, remove=True)
    if i:
        torso = cut(_WEIGHT, torso, True)
    if i >= 2:
        torso = cut([(0, 264), (0, 221), (87, 193), (115, 180), (119, 203),
                     (85, 231), (46, 254)], cut(_LANCE, cut(_ARM, torso, True), True), True)
        # Continue the torn mantle underneath the vacated weapon and gauntlet.
        lay(cut(_CAPE), (173, 97), (203, 180 if down else 119), 3, 1, .86)
    if down:
        # Back-fold the greaves under the cuisses, keeping the knees on the foot line.
        greave = cut([(172, 263), (178, 205), (206, 179), (229, 199), (219, 263)])
        knee = cut([(189, 196), (210, 151), (247, 120), (272, 135), (237, 190), (216, 207)])
        for x, y in ((310, 224), (231, 234)):
            lay(greave, (207, 201), (x, y-5), 75, .93, 1.2)
            lay(knee, (211, 183), (x, y), -24)
        torso = cut([(160, 65), (210, 5), (303, 16), (349, 104), (343, 134),
                     (288, 178), (224, 162), (207, 111)], torso)
        lay(cut(_CAPE), (178, 89), (213, 210 if last else 168), 18 if last else 2,
            1.22, .79 if last else .88)
        lay(cut(_CAPE), (168, 91), (224, 151 if last else 138), -4, 1, .84)
        lay(torso, (263, 123), (267, 194 if last else 187), 27 if last else 11)
    else:
        lay(torso, (0, 0), (0, 0))

    head = cut(_HEAD)
    head = ImageEnhance.Color(head).enhance(.24 if i == 0 else .08)
    head = ImageEnhance.Brightness(head).enhance(.83)
    lay(head, (267, 52), ((271, 56), (273, 59), (277, 62), (280, 65),
                          (292, 130), (309, 151))[i], (7, 12, 17, 23, 31, 52)[i])
    if i:
        fist = ((0, 0), (333, 116), (333, 116), (333, 116), (338, 194), (330, 222))[i]
        cx = (0, 380, 385, 386, 388, 389)[i]
        _chain(ImageDraw.Draw(out), fist, (cx-19, 201), (0, 7, 10, 14, 25, 18)[i])
        ball = cut([(338, 187), (356, 170), (402, 178), (403, 247), (352, 245),
                    (345, 222), (338, 218)])
        lay(ball, (370, 209), (cx, 224), -21-i*9)
    if i >= 2:
        lay(cut(_ARM), (213, 78), ((213, 78), (216, 84), (218, 150), (237, 161))[i-2],
            (-15, -23, -31, -39)[i-2])
        lay(cut(_LANCE), (11, 259), (14, 250), 20 if i == 2 else 29)
    if i == 3:
        _ash(out)
    if i >= 2:
        out = ImageEnhance.Color(out).enhance((.8, .58, .34, .12)[i-2])
    if last:
        d = ImageDraw.Draw(out)
        d.ellipse((73, 228, 83, 235), "#8b270d")
        d.line((74, 234, 78, 230, 82, 231), "#ff6704", 4)
        d.line((76, 233, 79, 231), "#fff08c", 2)
    return out
