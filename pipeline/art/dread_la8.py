"""Highdawn Dread equipment. Coordinates are in each actor's original paint space."""

from math import cos, pi, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter


_INK = "#130f12"
_GOLD = "#db8e26"
_LIGHT = "#fff2a8"


class _Cut:
    def __init__(self, image, width, height):
        self.src = image
        self.body = image.copy()
        self.s = image.width / width
        self.size = width, height
        self.back = Image.new("RGBA", self.size)
        self.front = Image.new("RGBA", self.size)

    def part(self, points):
        mask = Image.new("L", self.src.size)
        ImageDraw.Draw(mask).polygon([(round(x*self.s), round(y*self.s)) for x, y in points], 255)
        part = self.src.copy()
        part.putalpha(ImageChops.darker(mask, part.getchannel("A")))
        return part

    def move(self, part, pivot, dest, angle=0, size=1, shade=1):
        c, s = cos(radians(angle))/size, sin(radians(angle))/size
        x, y = dest
        matrix = (c, -s, (pivot[0]-x*c+y*s)*self.s, s, c, (pivot[1]-x*s-y*c)*self.s)
        moved = part.convert("RGBa").transform(self.src.size, Image.Transform.AFFINE, matrix,
                                              Image.Resampling.BICUBIC).convert("RGBA")
        if shade != 1:
            moved = ImageEnhance.Brightness(moved).enhance(shade)
        rim = Image.new("RGBA", self.src.size, _INK)
        rim.putalpha(moved.getchannel("A").filter(ImageFilter.MaxFilter(3)))
        rim.alpha_composite(moved)
        return rim

    def behind(self, part):
        self.body = Image.alpha_composite(part, self.body)

    def finish(self):
        result = self.back.resize(self.src.size, Image.Resampling.LANCZOS)
        result.alpha_composite(self.body)
        result.alpha_composite(self.front.resize(self.src.size, Image.Resampling.LANCZOS))
        return result


def _band(layer, center, radii, tilt, gaps=(), tabs=False):
    """Bevel follows the ellipse even at the narrow ends of its tilt."""
    draw = ImageDraw.Draw(layer)
    c, s = cos(radians(tilt)), sin(radians(tilt))

    def point(deg, offset=0):
        x = (radii[0]+offset)*cos(radians(deg))
        y = (radii[1]+offset)*sin(radians(deg))
        return center[0]+c*x-s*y, center[1]+s*x+c*y

    for offset, width, color in ((0, 13, _INK), (0, 9, "#78411b"), (1, 6, _GOLD),
                                 (2, 2, _LIGHT), (-3, 1, "#fbc363")):
        for j in range(360):
            if not any(a <= j < b for a, b in gaps):
                draw.line([point(j, offset), point(j+1, offset)], color, width)
    if tabs:
        for j in (90, 270):
            draw.line([point(j, -21), point(j, 4)], _INK, 14)
            draw.line([point(j, -21), point(j, 4)], _GOLD, 8)
            draw.line([point(j, -18), point(j, 1)], _LIGHT, 2)


def _titan(image, i):
    art = _Cut(image, 403, 510)
    if i == 0:
        column = art.part([(301, 0), (403, 0), (403, 110), (345, 162), (327, 220),
                           (277, 365), (213, 344), (251, 242), (278, 143)])
        art.body.alpha_composite(art.move(column, (293, 186), (121, 241), -29, .79, .91))
    else:
        # Each capital travels with the arm carrying it; the fallen one rolls back.
        shaft = (
            ((42, 237), (166, 211), (376, 185), (399, 271), (59, 301)),
            ((72, 240), (149, 251), (362, 281), (382, 362), (86, 318)),
            ((44, 414), (270, 422), (376, 413), (382, 491), (286, 475), (42, 474)),
        )[i-1]
        src = ((215, 242), (222, 298), (203, 413))[i-1]
        dst = ((211, 326), (230, 372), (174, 319))[i-1]
        section = art.part(shaft)
        if i != 3:
            # Borrow uninterrupted marble between the two ferrules. The
            # rear hand belongs only to the upper shaft, not to both.
            panel, pivot, wrist = (
                ([(225, 221), (267, 216), (270, 268), (231, 273)],
                 (246, 245), (207, 250)),
                ([(229, 275), (284, 282), (277, 333), (223, 325)],
                 (253, 304), (208, 297)),
            )[i-1]
            patch = art.move(art.part(panel), pivot, wrist, 0, 1.06)
            patch.putalpha(ImageChops.darker(patch.getchannel("A"), section.getchannel("A")))
            section.alpha_composite(patch)
        second = art.move(section, src, dst, (4, -4, 12)[i-1], .88, .94)
        if i == 3:
            art.behind(second)
        else:
            art.body.alpha_composite(second)
    center = ((170, 91), (206, 117), (239, 164), (83, 383))[i]
    _band(art.back, center, (85, 60), (17, -14, 16, 65)[i],
          ((18, 26), (149, 158), (295, 301)))
    return art.finish()


def _arbiter(image, i):
    art = _Cut(image, 290, 510)
    center = ((119, 111), (121, 91), (100, 100), (104, 399))[i]
    _band(art.back, center, (99, 64), (36, 41, -52, 20)[i])
    return art.finish()


def _bearer(image, i):
    art = _Cut(image, 316, 510)
    draw = ImageDraw.Draw(art.front)
    x, y = ((57, 351), (55, 345), (58, 376), (52, 419))[i]
    px, py = ((119, 250), (121, 247), (125, 277), (148, 381))[i]
    for step in range(10):
        t = step / 9
        u, v = px+(x-px)*t, py+(y-41-py)*t + 17*sin(t*pi)
        rx = 6 if step % 2 else 4
        draw.ellipse((u-rx, v-8, u+rx, v+8), "#422717", _INK, 2)
        draw.arc((u-rx+2, v-6, u+rx-2, v+6), 100, 298, _GOLD, 2)
    draw.ellipse((x-45, y-44, x+45, y+44), "#62371b", _INK, 5)
    for radius, color in ((37, "#c47716"), (33, "#ffbb32"), (28, "#fff196"), (22, "#fffee4")):
        draw.ellipse((x-radius, y-radius, x+radius, y+radius), color)
    for rx in (13, 33):
        draw.ellipse((x-rx, y-37, x+rx, y+37), outline=_INK, width=6)
        draw.ellipse((x-rx+1, y-36, x+rx-1, y+36), outline=_GOLD, width=2)
    for dy, span in ((-35, 24), (1, 42), (34, 25)):
        draw.polygon([(x-span, y+dy-5), (x+span, y+dy-5), (x+span, y+dy+3),
                      (x, y+dy+8), (x-span, y+dy+3)], "#8d4919", _INK, 3)
        draw.line([(x-span+3, y+dy-2), (x, y+dy+2), (x+span-3, y+dy-2)], _LIGHT, 2)
    draw.polygon([(x, y-56), (x+12, y-42), (x, y-33), (x-12, y-42)], _GOLD, _INK, 3)
    return art.finish()


def _seraph(image, i):
    art = _Cut(image, 471, 510)
    if i == 3:
        feathers = art.part([(80, 228), (151, 237), (224, 315), (220, 377), (120, 333)])
        art.behind(art.move(feathers, (180, 312), (205, 293), -18, 1.18))
        art.behind(art.move(feathers, (180, 312), (279, 327), -99, 1.06))
        return art.finish()
    # Repeat a tier of the painted pinions beneath the lowest existing pair.
    feathers = art.part([(19, 201), (192, 156), (243, 175), (205, 231), (111, 267),
                         (21, 268)]) if i != 1 else art.part(
                             [(45, 137), (198, 124), (232, 154), (170, 223), (51, 254)])
    art.behind(art.move(feathers, (208, 195), (255, 302), 45, 1.01))
    mirrored = feathers.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    art.behind(art.move(mirrored, (263, 195), (306, 284), -40, .78))
    draw = ImageDraw.Draw(art.front)
    x, y = ((311, 105), (300, 92), (324, 117))[i]
    draw.line([(x-15, y-3), (x+18, y+2)], _INK, 10)
    draw.line([(x-14, y-3), (x+17, y+2)], "#ffb726", 6)
    draw.line([(x-11, y-4), (x+15, y+1)], "#fff8b0", 3)
    return art.finish()


def _hierarch(image, i):
    art = _Cut(image, 294, 510)
    if i == 3:
        _band(art.back, (233, 450), (57, 47), -36, tabs=True)
    else:
        head = art.part([(158, 0), (294, 0), (294, 145), (191, 137), (161, 107)])
        art.body.putalpha(ImageChops.subtract(image.getchannel("A"), head.getchannel("A")))
        art.body.alpha_composite(art.move(head, (237, 80), (213, 94), -6, .78))
        _band(art.back, (213, 94), (84, 65), -62, tabs=True)
        draw = ImageDraw.Draw(art.front)
        draw.line([(214, 133), (243, 156)], _INK, 14)
        draw.line([(214, 133), (243, 156)], _GOLD, 8)
        draw.line([(212, 132), (240, 155)], _LIGHT, 2)
    return art.finish()


def _chariot(image, i):
    art = _Cut(image, 510, 395)
    # Offset the far horse above the first trace; keep the original wheel and reins.
    if i == 3:
        horse = art.part([(247, 125), (490, 125), (510, 348), (296, 385), (230, 262)])
        art.behind(art.move(horse, (377, 216), (329, 163), 12, .92, .91))
    else:
        horse = art.part([(192, 133), (288, 146), (339, 29), (506, 0), (510, 395),
                          (395, 395), (316, 333), (226, 380), (181, 314), (244, 244)])
        pivot = ((422, 94), (425, 55), (410, 141))[i]
        dest = ((344, 54), (339, 56), (343, 69))[i]
        art.behind(art.move(horse, pivot, dest, (-4, 6, -6)[i], .89, .90))
        # Bring the far muzzle in front of the near mane, but behind the
        # near wing. A narrow overlap here keeps the two bridles legible.
        head = art.part((
            [(345, 115), (387, 53), (431, 42), (469, 48), (500, 109),
             (510, 187), (470, 190), (433, 132), (388, 164)],
            [(338, 92), (374, 29), (422, 19), (469, 39), (499, 81),
             (506, 116), (470, 135), (431, 92), (391, 129)],
            [(324, 145), (362, 75), (411, 83), (446, 110), (492, 174),
             (493, 246), (452, 252), (421, 181), (386, 204)],
        )[i])
        art.body.alpha_composite(art.move(head, pivot, dest, (-4, 6, -6)[i], .84, .96))
        hoof = art.part([(375, 243), (431, 248), (505, 383), (447, 391), (396, 331)])
        art.behind(art.move(hoof, (395, 264), (320, 251), -9, .96, .95))
    draw = ImageDraw.Draw(art.front)
    x, y, angle = ((109, 109, 7), (102, 98, -18), (111, 110, -3), (150, 328, -7))[i]
    def point(u, v):
        t = radians(angle)
        return x+u*cos(t)-v*sin(t), y+u*sin(t)+v*cos(t)
    for radius, color in ((26, (255, 151, 22, 58)), (17, (255, 212, 51, 116))):
        draw.ellipse((x-58, y-radius, x+58, y+radius), color)
    draw.polygon([point(-58, -2), point(-44, -15), point(46, -11), point(59, 4),
                  point(48, 9), point(-48, 7)], "#ffb600", _INK, 3)
    draw.line([point(-49, 1), point(0, -5), point(50, 2)], "#fff9a8", 7)
    lid = art.part([(54, 104), (76, 76), (123, 71), (174, 97), (171, 105), (56, 110)])
    if i == 3:
        lid = art.part([(89, 316), (152, 294), (188, 310), (199, 325), (97, 335)])
    art.body.alpha_composite(art.move(lid, (149, 317) if i == 3 else (112, 93),
                                      (x, y-25), 5, .98))
    return art.finish()


_PAINTERS = {
    "enemy_la8_gold_seam_titan": _titan,
    "enemy_la8_arbiter_of_rays": _arbiter,
    "enemy_la8_smoke_chain_bearer": _bearer,
    "enemy_la8_seraph_of_the_long_watch": _seraph,
    "enemy_la8_hierarch_of_the_host": _hierarch,
    "enemy_la8_treasury_chariot": _chariot,
}


def paint(enemy, pose, image):
    """Add the stronger form's equipment without changing the packed canvas."""
    painter = _PAINTERS.get(enemy)
    if painter is None:
        return image.copy()
    return painter(image, ("base", "tell", "strike", "fall").index(pose))
