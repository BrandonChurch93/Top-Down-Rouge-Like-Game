"""Blackwood Dread gear. Anchor coordinates are in the 320px chief cuts."""

from math import cos, radians, sin
from random import Random

from PIL import Image, ImageDraw, ImageFilter


_INK = "#100b0d"
_BONE = "#f2d899"
_GOLD = "#e39b26"
_PALE = "#fff4c2"


class _Layer:
    """Paint only the additions at high resolution; never resample the body."""

    def __init__(self, image):
        self.base = image
        self.scale = 3
        self.art = Image.new("RGBA", tuple(round(n * 320 * self.scale / max(image.size)) for n in image.size))
        self.pen = ImageDraw.Draw(self.art)

    def points(self, points):
        return [(round(x * self.scale), round(y * self.scale)) for x, y in points]

    def line(self, points, color, width):
        self.pen.line(self.points(points), color, round(width * self.scale), joint="curve")

    def twig(self, points, width=4):
        self.line(points, _INK, width + 2)
        self.line(points, "#654026", width)
        self.line([(x-.5, y-.6) for x, y in points], "#c1915a", width*.3)

    def shape(self, points, color, edge=1.4):
        self.pen.polygon(self.points(points), color, outline=_INK if edge else None,
                         width=round(edge*self.scale))

    def oval(self, x, y, rx, ry, color, edge=0):
        self.pen.ellipse(self.points([(x-rx, y-ry), (x+rx, y+ry)]), color,
                         outline=_INK if edge else None, width=round(edge*self.scale))

    def paste(self, source, centre, size, angle=0):
        patch = source.resize(tuple(round(n*self.scale) for n in size), Image.Resampling.LANCZOS)
        if angle:
            patch = patch.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
        x, y = self.points([centre])[0]
        self.art.alpha_composite(patch, (x-patch.width//2, y-patch.height//2))

    def finish(self):
        return Image.alpha_composite(self.base, self.art.resize(self.base.size, Image.Resampling.LANCZOS))


def _sentinel(p, i):
    # Trace the grain of the split through the four torso angles.
    x, y, slope = ((167, 115, .33), (192, 141, .77), (190, 151, .95), (156, 204, 1.7))[i]
    crack = [(x+slope*t+dx, y-t) for t, dx in [(-23, 0), (-10, -4), (-4, 1),
                                              (3, -3), (10, 4), (16, 2), (26, 1)]]
    p.line(crack, "#71340c", 13)
    p.line(crack, _GOLD, 10)
    p.line(crack, _PALE, 6)
    p.line(crack[2:5], "#ffffff", 4)
    for j, sign in ((1, -1), (3, 1), (4, -1)):
        u, v = crack[j]
        fork = [(u, v), (u+10*sign, v-3), (u+14*sign, v-10)]
        p.line(fork, "#fca625", 4)
        p.line(fork, _PALE, 1.6)
    arms = (((96, 88, 50, 156), (208, 106, 255, 160)),
            ((126, 112, 53, 157), (223, 127, 256, 187)),
            ((126, 131, 84, 175), (224, 144, 270, 189)),
            ((111, 131, 46, 161), (183, 131, 244, 166)))[i]
    for sign, (x1, y1, x2, y2) in zip((-1, 1), arms):
        for k in range(5):
            t = k*.23
            u, v = x1+(x2-x1)*t, y1+(y2-y1)*t
            tip = (u + sign*(26+k%3*4), v-18+k%2*6)
            p.shape([(u-sign*4, v-6), (u+sign*13, v-7), tip,
                     (u+sign*19, v+5), (u+sign*5, v+9)], "#211921")
            p.line([(u, v-4), (u+sign*13, v-5), (tip[0]-sign*4, tip[1]+5)], "#938393", 1.2)


def _huntress(p, i):
    x, y = ((88, 54), (88, 54), (77, 51), (164, 260))[i]
    for dx, rise in ((-18, 20), (-6, 32), (6, 26), (18, 18)):
        tip = (x+dx*1.4, y-rise)
        p.twig([(x+dx, y+4), (x+dx*.86, y-9), tip], 3)
        p.twig([(x+dx, y-10), (x+dx+8, y-16)], 1.7)
    p.twig([(x-21, y-1), (x, y+3), (x+19, y)], 4)
    if i == 3:
        p.twig([(37, 279), (85, 308), (123, 311), (175, 283)], 5)
        p.line([(37, 279), (110, 292), (175, 283)], _BONE, 1.2)
        return
    # Both strings converge at the nock during the draw, relax on release.
    grip, high, low, nock = (((177, 133), (114, 9), (117, 252), (89, 114)),
                            ((173, 103), (108, 6), (95, 216), (79, 94)),
                            ((170, 133), (89, 12), (136, 257), (119, 135)))[i]
    for tip, sign in ((high, -1), (low, 1)):
        x, y = grip
        path = [(x, y), (x-17, y+sign*25), (x-21, y+sign*53),
                (tip[0]+13, tip[1]-sign*20), tip, (tip[0]+3, tip[1]-sign*10)]
        p.twig(path, 5)
        for u, v in path[1:4]:
            p.shape([(u-2, v-4), (u+10, v+sign*9), (u+1, v+4)], "#d2ab73", 1)
    p.line([high, nock, low], _INK, 3)
    p.line([high, nock, low], _BONE, 1.1)
    if i == 1:
        p.line([(145, 21), nock, (135, 210)], _PALE, 1)


def _sporemother(p, i):
    x, y, r = ((78, 76, 57), (69, 79, 56), (85, 86, 59), (64, 219, 51))[i]
    # Re-light the painted gourd beneath the twisted ties.
    rng = Random(723)
    p.oval(x, y, r, r*.96, "#492211", 3)
    for t, colour in ((.94, "#8d440a"), (.86, "#c26a0b"), (.74, "#f4ac13"),
                      (.61, "#ffcf34"), (.46, "#ffe97a"), (.25, "#fff7be")):
        p.oval(x-r*.28*(1-t), y-r*.29*(1-t), r*t, r*t*.96, colour)
    scale = max(p.base.size)/320
    grain = p.base.crop(tuple(round(n*scale) for n in (x-r, y-r, x+r, y+r)))
    pixels = grain.load()
    for v in range(grain.height):
        for u in range(grain.width):
            red, green, blue, alpha = pixels[u, v]
            distance = ((u+.5)/grain.width*2-1)**2 + ((v+.5)/grain.height*2-1)**2
            value = (red + green) // 2
            pixels[u, v] = (min(255, value*2), min(241, int(value*1.27)),
                            min(156, blue//2+value//4), min(alpha, 171) if distance < .86 else 0)
    p.paste(grain, (x, y), (r*2, r*2))
    for _ in range(270):
        u, v = rng.uniform(-.93, .93), rng.uniform(-.93, .93)
        if u*u+v*v > .86:
            continue
        tint = rng.choice(("#fff9ad", "#f7c332", "#ffde64", "#ce7916"))
        p.oval(x+u*r, y+v*r, rng.uniform(.6, 2.4), rng.uniform(.5, 1.7), tint)
    for s in (-1, 1):
        p.twig([(x+s*r*.72, y+r*.63), (x+s*r*.47, y+r*.16),
                (x+s*r*.32, y-r*.51), (x+s*6, y-r*.9)], 5)
        p.shape([(x-10, y-r+7), (x+s*25, y-r-9), (x+11, y-r+8)], "#926537")
    p.twig([(x-12, y-r+5), (x+14, y-r+4)], 5)
    for u, v in ((-.76, .32), (.61, -.37), (.27, .71)):
        p.oval(x+r*u, y+r*v, 7, 6, "#e49411", 1)
        p.oval(x+r*u-2, y+r*v-2, 3, 2, _PALE)


def _owl(p, i):
    x, y, tilt = ((233, 115, -8), (233, 133, 5), (235, 130, 22), (251, 194, 39))[i]
    # Ink the outside primary feathers, keeping the silver barring inside.
    a = p.base.copy()
    pix = a.load()
    scale = max(a.size)/320
    low = a.getchannel("A").filter(ImageFilter.MinFilter(max(3, int(8*scale)*2+1)))
    for v in range(a.height):
        for u in range(a.width):
            r, g, b, alpha = pix[u, v]
            if alpha and low.getpixel((u, v)) < 96 and (u < (x-27)*scale or u > (x+26)*scale):
                pix[u, v] = (r//6, g//6, b//5, alpha)
    p.base = a
    edge = (((11, 62), (54, 99), (110, 135), (163, 135)),
            ((34, 42), (66, 79), (104, 118), (146, 126)),
            ((27, 109), (64, 150), (128, 167), (179, 162)),
            ((36, 143), (89, 162), (143, 165), (190, 161)))[i]
    for (u, v), (a, b) in zip(edge, edge[1:]):
        for k in range(4):
            t = k/4
            cx, cy = u+(a-u)*t, v+(b-v)*t
            p.shape([(cx-4, cy-10), (max(1, cx-15), cy+8+k%2*6),
                     (cx+8, cy-2), (cx+10, cy-9)], "#1e2030")
            p.line([(cx+3, cy-6), (cx-7, cy+4)], "#636980", 1)
    mask = _Layer(Image.new("RGBA", (320, 320)))
    rng = Random(44)
    for sign in (-1, 1):
        mask.oval(160+sign*11, 160, 16, 25, "#a9b0c2", 2)
        mask.oval(160+sign*10, 159, 14, 21, "#f3eee1")
        for _ in range(80):
            a = rng.uniform(-1.58, 1.58)
            u, v = sign*cos(a), sin(a)
            reach = rng.uniform(.68, 1)
            mask.line([(160+sign*9+u*9, 160+v*15),
                       (160+sign*10+u*15*reach, 160+v*24*reach)],
                      rng.choice(("#ffffff", "#676375", "#a8a4ac", "#d4cec4")), .8)
        for dy in (-10, 7):
            u, v = 160+sign*10, 160+dy
            mask.oval(u, v, 8, 7, "#281619", 1)
            mask.oval(u, v, 5, 5, "#f9ab23")
            mask.oval(u+1, v, 2.8, 4, _INK)
            mask.oval(u, v-2, 1.3, 1.3, "white")
        mask.line([(160, 155), (160+sign*17, 141)], "#494655", 2)
    mask.shape([(155, 166), (166, 166), (161, 181)], "#756457")
    p.paste(mask.art.crop((384, 384, 576, 576)), (x, min(y, 191)), (64, 64), -tilt)


def _thane(p, i):
    # The first skull is already on the hooked standard. Duplicate that
    # painted skull, not the Thane's face, twice along the linked crossbar.
    x, y, angle = ((241, 32, 0), (241, 32, 0), (233, 168, 85), (233, 275, 91))[i]
    scale = max(p.base.size)/320
    patch = p.base.crop(tuple(round(t*scale) for t in (x-22, y-17, x+23, y+19)))
    if i >= 2:
        patch = patch.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)
    for j in (1, 2):
        u, v = x - 38*j, y + (j%2)*9
        for k in range(4):
            p.oval(u+8+8*k, v+6-abs(k-2), 6, 4, "#bd914c", 1.5)
            p.oval(u+8+8*k, v+6-abs(k-2), 3, 1.6, _INK)
        for dx, size in ((-7, 49), (5, 36)):
            if i == 3:
                size = 28 if dx < 0 else 22
            p.shape([(u+dx-6, v+5), (u+dx+5, v+6), (u+dx-1, v+size-7),
                     (u+dx-14, v+size), (u+dx-8, v+size-21)], "#5b742c")
            p.line([(u+dx, v+12), (u+dx-7, v+size-8)], "#acc36e", 2)
        p.paste(patch, (u, v), (40, 32), 7-j*6)


def _hart(p, i):
    x, y, angle = ((230, 43, 0), (237, 57, 22), (234, 63, -8), (260, 131, 69))[i]
    c, s = cos(radians(angle)), sin(radians(angle))

    def at(u, v):
        return x+u*c-v*s, y+u*s+v*c

    for sign in (-1, 1):
        p.twig([at(0, 14), at(sign*48, 8), at(sign*66, -2), at(sign*78, -24)], 6)
        for k in (47, 62):
            p.twig([at(sign*k, 6), at(sign*(k-7), -5), at(sign*(k-6), -18)], 3)
    p.shape([at(-35, 17), at(-31, -5), at(0, -27), at(31, -5), at(35, 17)], "#57301b", 3)
    p.twig([at(-37, -4), at(0, -29), at(37, -4)], 6)
    for u in (-26, -15, 15, 26):
        p.line([at(u, 14), at(u, -7)], _INK, 8)
        p.line([at(u, 14), at(u, -7)], _BONE, 5)
        p.line([at(u-1, 12), at(u-1, -7)], _PALE, 1.5)
    p.line([at(-34, 14), at(34, 14)], _GOLD, 5)
    p.shape([at(0, -17), at(10, -2), at(0, 11), at(-10, -2)], _GOLD)
    p.oval(*at(0, -3), 4, 5, _PALE)
    for u in (-42, -31, 31, 42):
        tip = -15 if abs(u) == 42 else -23
        p.line([at(u, 4), at(u, tip)], _INK, 7)
        p.line([at(u, 3), at(u, tip)], _PALE, 4)
        if i != 3:
            p.shape([at(u-4, tip-2), at(u+1, tip-13), at(u+4, tip-2), at(u, tip)], "#ff991a", 1)
            p.oval(*at(u, tip-5), 1.5, 3, "#fffdd3")


_GEAR = {
    "enemy_la2_hollow_sentinel": _sentinel,
    "enemy_la2_briar_huntmistress": _huntress,
    "enemy_la2_rotcap_sporemother": _sporemother,
    "enemy_la2_hollowmoon_owl": _owl,
    "enemy_la2_wolfmother_thane": _thane,
    "enemy_la2_reliquary_hart": _hart,
}


def paint(enemy, pose, image):
    """Return a new straight RGBA image in the input's exact packed canvas."""
    gear = _GEAR.get(enemy)
    if gear is None:
        return image.copy()
    layer = _Layer(image)
    gear(layer, ("base", "tell", "strike", "fall").index(pose))
    return layer.finish()
