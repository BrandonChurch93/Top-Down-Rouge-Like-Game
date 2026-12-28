"""Frostpeak Dread fittings. Coordinates follow the four packed cuts per boss."""

from math import hypot

from PIL import Image, ImageDraw, ImageFilter


INK = "#080d19"
STEEL = "#41536b"
RIM = "#adcbdf"
ICE = "#89e4ff"
WHITE = "#f0ffff"


class _Brush:
    def __init__(self, image):
        self.base = image.copy()
        self.layer = Image.new("RGBA", (image.width*3, image.height*3))
        self.d = ImageDraw.Draw(self.layer)

    def line(self, color, width, *points):
        self.d.line([(round(3*x), round(3*y)) for x, y in points],
                    color, round(3*width), joint="curve")

    def poly(self, color, *points, edge=0):
        self.d.polygon([(round(3*x), round(3*y)) for x, y in points], color)
        if edge:
            self.line(INK, edge, *points, points[0])

    def oval(self, x, y, a, b, color, edge=0):
        self.d.ellipse(((x-a)*3, (y-b)*3, (x+a)*3, (y+b)*3), color,
                       outline=INK if edge else None, width=round(edge*3))

    def flare(self, x, y, r):
        glow = Image.new("RGBA", self.base.size)
        ImageDraw.Draw(glow).ellipse((x-r, y-r, x+r, y+r), (87, 214, 255, 158))
        self.base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(r*.55)))

    def shard(self, x, y, dx, dy, r, iron=False):
        length = hypot(dx, dy)
        u, v = -dy*r/length, dx*r/length
        a, b, t = (x-u, y-v), (x+u, y+v), (x+dx, y+dy)
        c = (x+dx*.34+u*.74, y+dy*.34+v*.74)
        mid = (x+dx*.28-u*.25, y+dy*.28-v*.25)
        self.poly("#16243c" if iron else (35, 109, 159, 218), a, t, c, b, edge=2.6)
        self.poly(RIM if iron else ICE, a, t, mid, (x, y))
        self.poly(STEEL if iron else "#48afdc", mid, c, b, (x, y))
        self.line(WHITE, 1.1, (x, y), mid, t)

    def finish(self):
        return Image.alpha_composite(self.base, self.layer.resize(
            self.base.size, Image.Resampling.LANCZOS))


def _ettin(b, p):
    # The club runs behind the skulls at rest, above them on the lift.
    heads, pine = (
        (((141, 54), (174, 41)), (48, 25, 88, 34)),
        (((150, 102), (182, 87)), (51, 52, 111, 49)),
        (((161, 97), (186, 83)), (45, 153, 111, 151)),
        (((191, 190), (216, 212)), (46, 271, 108, 271)),
    )[p]
    x, y, end, high = pine
    for j in range(2):
        for k in range(6):
            u = x+(end-x)*j + k*3
            v = y+(high-y)*j + k*5-13
            b.oval(u, v, 5 if k%2 else 3, 5, STEEL, 2)
            b.line(RIM, 1.4, (u-2, v-2), (u, v-3), (u+2, v))
            b.oval(u, v+1, 1.4, 2, INK)
    for j, (x, y) in enumerate(heads):
        side = 1 if j else -1
        h = (33, 15 if j else 23, 32, 26)[p]
        if p == 0:
            ImageDraw.Draw(b.base).polygon([(x-16, y-5), (x-21, y-h-5),
                                             (x+21, y-h-5), (x+17, y-6)], 0)
        for off, dx, length in [(-8, -6, .55), (8, 9, .72), (0, 3, 1)]:
            b.shard(x+off*side, y, dx*side, -h*length, 6)
        b.line(INK, 4, (x-12, y), (x, y+3), (x+12, y-1))
        b.line(RIM, 1.5, (x-10, y), (x, y+2), (x+9, y-1))


def _bow(b, p):
    # Keep the working string and the grip free of ice.
    quiver, limbs = (
        ((98, 59), [(277, 75, 8, -24), (272, 98, 16, -21), (259, 124, 22, -15),
                    (191, 183, -2, 22), (166, 199, -10, 22), (137, 207, -23, 9)]),
        ((83, 41), [(249, 37, 16, -20), (245, 53, 25, -9), (239, 68, 22, 6),
                    (211, 141, 13, 19), (202, 172, 8, 27), (187, 199, -3, 27)]),
        ((98, 59), [(174, 138, -17, 16), (150, 132, -15, 21), (126, 124, -21, 13),
                    (264, 140, -9, 19), (279, 137, 4, 20), (287, 131, 3, -17)]),
        ((198, 180), [(72, 298, -19, 10), (61, 297, -9, -16),
                      (193, 298, 19, 10), (218, 291, 23, 2), (248, 272, 18, -10)]),
    )[p]
    x, y = quiver
    for u, v, r in [(-12, -14, 17), (-29, -23, 12), (-38, -31, 7)]:
        b.flare(x+u, y+v, r)
    b.poly("#244a65", (x-18, y), (x+12, y-16), (x+18, y-3),
           (x-8, y+20), edge=3)
    for k in range(3):
        b.line(ICE if k != 1 else RIM, 2, (x-16+4*k, y+6*k),
               (x+12+2*k, y-14+6*k))
    for x, y, dx, dy in limbs:
        b.shard(x, y, dx, dy, 7)
    if p == 2:
        # Released string crosses the foreshortened bow behind the nock.
        b.line(INK, 2.4, (117, 121), (126, 111), (290, 118), (289, 130))
        b.line(RIM, .9, (117, 121), (126, 111), (290, 118), (289, 130))


def _mortar(b, p):
    x, y, a, c, angle = ((228, 164, 26, 15, -39), (210, 144, 34, 18, -15),
                         (224, 106, 35, 19, -56), (225, 276, 31, 16, -85))[p]
    # A single forged collar with two recessed bores. Cover the old bore first.
    collar = _Brush(Image.new("RGBA", (96, 96)))
    for dy, color in [(7, STEEL), (0, RIM)]:
        collar.oval(48, 48+dy, a+7, c+4, color, 3)
    for sign in (-1, 1):
        u = 48+sign*(a*.5+1)
        collar.oval(u, 48, a*.49, c-1, "#36516a", 2)
        collar.oval(u, 47, a*.42, c-4, "#030712")
        collar.line(ICE, 1.5, (u-7, 54), (u, 57), (u+6, 54))
    collar.line(WHITE, 3, (48, 48-c), (48, 48+c))
    collar.line(WHITE, 2, (27, 48-c+4), (38, 48-c), (51, 48-c))
    b.base.alpha_composite(collar.finish().rotate(angle, Image.Resampling.BICUBIC),
                           (x-48, y-48))
    x, y = ((48, 59), (61, 76), (42, 80), (99, 132))[p]
    b.flare(x, y, 24)
    b.poly("#13384d", (x-19, y-20), (x+10, y-25), (x+19, y-4),
           (x+18, y+15), (x-9, y+23), (x-20, y+7), edge=3)
    for offset, color in [(-14, "#31738b"), (-9, "#24617b"), (10, "#0b2030")]:
        b.line(color, 3, (x+offset, y-17), (x+offset+1, y+2), (x+offset+5, y+15))
    for dy in (-16, 16):
        band = [(x-18, y+dy), (x-8, y+dy+3), (x+7, y+dy), (x+15, y+dy-6)]
        b.line(INK, 9, *band)
        b.line(STEEL, 6, *band)
        b.line(RIM, 1.5, *((a, c-2) for a, c in band))
        for a, c in band[1:]:
            b.oval(a, c, 2, 2, WHITE, 1)
    b.oval(x-5, y-23, 16, 7, STEEL, 2)
    b.line(RIM, 2, (x-18, y-24), (x-8, y-27), (x+4, y-26))
    b.line(INK, 2, (x-11, y-23), (x+6, y-24))
    b.line(ICE, 3, (x, y+9), (x-4, y-12), (x+6, y-6), (x-9, y+4))
    b.line(WHITE, 1, (x, y+8), (x-4, y-11))


def _wyvern(b, p):
    wings, mane = (
        ([(26, 13), (56, 8), (88, 10), (115, 18), (232, 59), (259, 47), (288, 50)],
         [(111, 108), (134, 94), (158, 86), (178, 74), (173, 56), (176, 34)]),
        ([(79, 44), (96, 32), (124, 31), (220, 65), (241, 58), (266, 71)],
         [(111, 108), (134, 94), (158, 86), (178, 74), (173, 56), (176, 34)]),
        ([(20, 27), (47, 25), (78, 35), (108, 43), (236, 84), (257, 63), (286, 71)],
         [(112, 120), (146, 112), (175, 105), (195, 91), (193, 70), (205, 48)]),
        ([(76, 100), (100, 86), (128, 81), (157, 83), (181, 95), (202, 103)],
         [(116, 143), (145, 148), (176, 141), (209, 120), (228, 112), (253, 110)]),
    )[p]
    for x, y in wings:
        dx = -17 if x < 150 else 16
        b.shard(x, y, dx, -min(21, y-3), 5)
        b.shard(x+9, y, dx*.55, -min(14, y-4), 3)
    for x, y in mane:
        b.flare(x, y, 10)
    b.line(INK, 9, *mane)
    b.line(ICE, 6, *mane)
    for j, (x, y) in enumerate(mane):
        b.shard(x, y, -18, -11-j*2, 7)
        b.shard(x+5, y, -9, -14, 4)
    b.line(WHITE, 2, *mane)


def _bull(b, p):
    (x, y), (u, v) = (((195, 48), (147, 48)), ((175, 76), (147, 57)),
                       ((205, 85), (161, 60)), ((219, 100), (171, 92)))[p]
    # Prow standard flies back over the platform; torn hem trails left.
    b.line(INK, 6, (u, v+23), (u+38, v-44))
    b.line("#d4ac7b", 2, (u, v+23), (u+38, v-44))
    u, v = u+35, v-38
    b.poly("#193859", (u, v), (u-19, v-4), (u-45, v+3), (u-32, v+8),
           (u-45, v+20), (u-30, v+16), (u-37, v+28), (u-17, v+22),
           (u-11, v+26), edge=3)
    b.poly("#326287", (u-17, v-2), (u-6, v+2), (u-14, v+23), (u-21, v+21))
    b.poly("#101a32", (u-38, v+6), (u-25, v+2), (u-31, v+14))
    b.line(RIM, 2, (u, v+2), (u-18, v-2), (u-38, v+4))
    for dx, dy in [(0, 10), (8, 5), (-8, 5)]:
        b.line(ICE, 2, (u-18-dx, v+11-dy), (u-18+dx, v+11+dy))
    b.oval(u-18, v+11, 3, 3, WHITE)
    b.poly(STEEL, (x-29, y-3), (x-8, y-17), (x+17, y-9),
           (x+30, y+6), (x+23, y+14), (x+3, y+4), (x-27, y+13), edge=3)
    b.line(RIM, 3, (x-26, y+9), (x+2, y+1), (x+26, y+10))
    for off, dx, dy in [(-20, -8, -19), (-3, 5, -29), (14, 14, -22), (23, 17, -11)]:
        b.shard(x+off, y-6+abs(off)*.36, dx, dy, 7, True)
        b.oval(x+off, y+3+abs(off)*.25, 3, 3, ICE, 1)


def _sled(b, p):
    rear, front = (([(13, 118), (34, 125), (56, 132), (78, 137)],
                    [(115, 140), (166, 113)]) if p != 3 else
                   ([(16, 178), (37, 182), (60, 185), (82, 185)],
                    [(113, 186), (154, 166)]))
    b.line(INK, 14, *rear)
    b.line(STEEL, 10, *rear)
    for x, y in rear:
        b.shard(x, y-3, -min(19, x-3), -24, 7, True)
        b.oval(x, y, 4, 4, RIM, 2)
    for x, y in front:
        b.flare(x, y+16, 14)
        b.line(INK, 4, (x, y-5), (x, y+11))
        b.line(RIM, 1, (x, y-5), (x, y+11))
        b.poly("#22648a", (x, y+4), (x-10, y+11), (x-7, y+25),
               (x, y+29), (x+7, y+25), (x+10, y+11), edge=3)
        b.oval(x, y+17, 6, 8, ICE)
        b.oval(x, y+17, 3, 6, WHITE)
        for dy in (10, 24):
            b.line(INK, 3, (x-8, y+dy), (x+8, y+dy))


def paint(enemy, pose, image):
    brush = _Brush(image)
    painter = {
        "avalanche_ettin": _ettin, "frostbow_draugr": _bow,
        "icebound_mortarman": _mortar, "crag_wyvern_matriarch": _wyvern,
        "mammoth_bull": _bull, "draugr_sled_robber": _sled,
    }[enemy.removeprefix("enemy_la5_")]
    painter(brush, ("base", "tell", "strike", "fall").index(pose))
    return brush.finish()
