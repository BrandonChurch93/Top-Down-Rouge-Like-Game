"""Veteran Frostpeak attack cues on the four packed named-elite poses."""

from PIL import Image, ImageDraw


_INK = "#080e1b"
_GLASS = "#8fdefa"
_LIGHT = "#efffff"


class _Detail:
    def __init__(self, size):
        self.layer = Image.new("RGBA", (size[0]*3, size[1]*3))
        self.draw = ImageDraw.Draw(self.layer)

    def line(self, color, width, *points):
        self.draw.line([(x*3, y*3) for x, y in points], color,
                       round(width*3), joint="curve")

    def facet(self, color, *points, edge=0):
        self.draw.polygon([(x*3, y*3) for x, y in points], color)
        if edge:
            self.line(_INK, edge, *points, points[0])

    def finish(self, size):
        return self.layer.resize(size, Image.Resampling.LANCZOS)


def _trim(image, points, metal=False):
    """Retain the cut's brushwork, speculars and ink underneath new materials."""
    mask = Image.new("1", image.size)
    ImageDraw.Draw(mask).polygon(points, 1)
    px = image.load()
    left, top, right, bottom = mask.getbbox()
    inside = mask.load()
    for y in range(top, bottom):
        for x in range(left, right):
            r, g, b, a = px[x, y]
            if not a or not inside[x, y]:
                continue
            value = (r+2*g+b)//4
            if metal:
                if value < 32:
                    continue
                v = min(247, int(value*1.31))
                px[x, y] = (v*4//5, min(255, v+9), min(255, v+34), a)
            else:
                v = min(246, int(value*.49 + max(0, value-89)*1.72))
                px[x, y] = (v+6, v+5, v+1, a) if v > 102 else (v, v+2, v+8, a)


def _jarl(p, body):
    # Tip and socket for each of the five frost-splinters. The raised haft
    # and the axe hand occlude the roots, never the signalling tips.
    spikes, fur, crown, axe = (
        ([(4, 80, 54, 123), (14, 40, 62, 98), (39, 5, 84, 87),
          (140, 6, 128, 82), (180, 14, 157, 85)],
         [(28, 47), (71, 59), (67, 105), (113, 113), (118, 156), (0, 242)],
         (149, 82), [(221, 8), (297, 37), (272, 79), (288, 134),
                     (205, 119), (237, 68)]),
        ([(8, 71, 44, 141), (31, 39, 64, 130), (61, 9, 85, 121),
          (92, 25, 106, 117), (124, 42, 122, 120)],
         [(81, 103), (128, 84), (131, 157), (77, 160), (6, 244), (39, 170)],
         (146, 102), [(141, 38), (171, 2), (223, 4), (216, 60),
                      (247, 78), (181, 119), (189, 57)]),
        ([(7, 102, 31, 157), (24, 65, 50, 139), (55, 34, 74, 128),
          (91, 47, 97, 126), (122, 63, 118, 135)],
         [(10, 99), (43, 102), (96, 152), (114, 133), (112, 183), (0, 242)],
         (138, 115), [(191, 104), (264, 129), (243, 165), (247, 215),
                      (184, 211), (209, 162)]),
        ([(53, 142, 83, 203), (80, 107, 111, 204), (114, 77, 135, 181),
          (148, 69, 159, 167), (183, 88, 176, 159)],
         [(41, 201), (160, 117), (197, 107), (164, 177), (197, 198), (143, 226)],
         (237, 204), [(202, 211), (289, 211), (266, 265), (288, 315),
                      (209, 319), (223, 265)]),
    )[p]
    _trim(body, fur)
    x, y = crown
    _trim(body, [(x-24, y-17), (x+26, y-19), (x+21, y+8), (x-19, y+6)])
    _trim(body, axe, True)
    back = _Detail(body.size)
    for tx, ty, x, y in spikes:
        tip = (tx, ty)
        left, right = (x-13, y), (x+12, y+3)
        a = ((tx+x)//2-10, (ty+y)//2-5)
        c = ((2*tx+x)//3+9, (2*ty+y)//3)
        joint = ((tx+x)//2+3, (ty+y)//2+5)
        back.facet("#234b72", left, a, tip, c, right, edge=4)
        back.facet("#4d9fc8", left, a, joint, (x, y))
        back.facet(_GLASS, a, tip, joint)
        back.facet("#3583ad", tip, c, joint)
        back.facet("#abdff2", joint, c, (x+9, y-7))
        back.line(_LIGHT, 2, a, tip, joint, (x-4, y-12))
        back.line("#2c6488", 1.4, a, (a[0]+6, a[1]+8), joint)
        back.facet(_LIGHT, a, (a[0]+6, a[1]+3), (a[0]+2, a[1]+13))
    return Image.alpha_composite(back.finish(body.size), body)


def _caller(p, body):
    # Trace just the spent vortex. Keep the casting hand and red fan intact.
    old, socket, centre, angle, shaft, cloth = (
        ([(0, 0), (102, 0), (102, 67), (66, 99), (0, 86)],
         (39, 96), (46, 41), -6, [(48, 105), (66, 135), (99, 317), (89, 317)],
         [(63, 147), (108, 98), (125, 124), (86, 204), (0, 256), (0, 191)]),
        ([(23, 0), (133, 0), (123, 72), (84, 103), (30, 90)],
         (52, 102), (63, 43), -11, [(46, 98), (65, 97), (59, 320), (48, 320)],
         [(63, 147), (108, 98), (125, 124), (86, 204), (0, 256), (0, 191)]),
        ([(180, 127), (206, 112), (250, 116), (249, 184), (208, 194),
          (182, 180)], (174, 151), (225, 144), -82,
         [(0, 185), (173, 141), (174, 159), (0, 197)],
         [(39, 178), (98, 107), (120, 145), (86, 214), (0, 258), (0, 231)]),
        ([(98, 235), (135, 229), (161, 246), (164, 300), (96, 304), (81, 276)],
         (93, 262), (147, 276), -103, [(48, 156), (63, 155), (37, 267), (26, 264)],
         [(44, 170), (127, 126), (183, 133), (153, 165), (93, 236), (20, 244)]),
    )[p]
    _trim(body, cloth)
    _trim(body, shaft, True)
    if p < 3:
        _trim(body, [(168, 147), (219, 153), (267, 175), (267, 248),
                     (193, 226), (169, 181)])
    if p == 3:
        folds = body.crop((73, 174, 140, 239)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    ImageDraw.Draw(body).polygon(old, (0, 0, 0, 0))
    if p == 3:
        fill = Image.new("L", folds.size)
        ImageDraw.Draw(fill).polygon([(0, 20), (39, 0), (64, 19), (42, 51),
                                      (33, 43), (13, 61), (22, 38), (0, 46)], 255)
        folds.putalpha(fill)
        body.alpha_composite(folds, (92, 224))
    stem = _Detail(body.size)
    if p == 3:
        # The loose crystal head has rolled next to the broken handle.
        stem.line(_INK, 9, (37, 248), socket)
        stem.line("#94b3c8", 5, (37, 248), socket)
    stem.line(_INK, 10, socket, centre)
    stem.line("#7190ae", 6, socket, centre)
    stem.line(_LIGHT, 2, socket, centre)
    body.alpha_composite(stem.finish(body.size))
    jewel = _Detail((84, 84))
    for direction in (-1, 1):
        def at(x, y):
            return 42+x, 42+direction*y

        # Opposed concave edges, with empty air between the horns.
        outer = [at(-28, 35), at(-25, 16), at(-15, 7), at(0, 4),
                 at(15, 7), at(25, 16), at(28, 35)]
        inner = [at(15, 23), at(0, 19), at(-15, 23)]
        jewel.facet("#23567e", *outer, *inner, edge=4)
        for sign in (-1, 1):
            horn, corner, root = at(28*sign, 35), at(25*sign, 16), at(15*sign, 7)
            cut, ridge = at(15*sign, 23), at(17*sign, 14)
            jewel.facet("#6dd7ff", horn, corner, ridge)
            jewel.facet("#b6f6ff", root, ridge, corner)
            jewel.facet("#437cab", root, ridge, at(0, 12))
            jewel.facet("#86d3ed", ridge, cut, at(0, 19), at(0, 12))
            jewel.line(_LIGHT, 2, horn, ridge, at(0, 12))
            jewel.line(_LIGHT, 1.3, corner, root, at(0, 5))
        jewel.facet("#c3f9ff", at(0, 5), at(-7, 12), at(0, 18), at(7, 12))
    jewel.facet("#349bcf", (42, 32), (51, 42), (42, 52), (33, 42), edge=3)
    jewel.facet(_LIGHT, (42, 34), (42, 48), (36, 42))
    head = jewel.finish((84, 84)).rotate(angle, Image.Resampling.BICUBIC)
    body.alpha_composite(head, (centre[0]-42, centre[1]-42))
    return body


def paint(enemy, pose, image):
    painter = {"enemy_la5_frost_giant_jarl": _jarl,
               "enemy_la5_blizzard_caller": _caller}[enemy]
    return painter(("base", "tell", "strike", "fall").index(pose), image.copy())
