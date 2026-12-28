"""Frostpeak opening keys. Joint coordinates on the packed standing cuts.

Use the supplied cut for every moving part so the same joints carry Dread
fittings. Right-facing; positive angles turn clockwise in image space.
"""
from math import cos, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageFilter


INK = "#050810"


def _cut(image, *points):
    mask = Image.new("L", image.size)
    ImageDraw.Draw(mask).polygon(points, 255)
    piece = image.copy()
    piece.putalpha(ImageChops.darker(image.getchannel("A"), mask))
    return piece


def _turn(image, joint, to, degrees, scale=1):
    a = cos(radians(degrees)) / scale
    b = sin(radians(degrees)) / scale
    x, y = to
    return image.transform(image.size, Image.Transform.AFFINE,
                           (a, b, joint[0]-a*x-b*y, -b, a, joint[1]+b*x-a*y),
                           Image.Resampling.BICUBIC)


def _ink(image):
    edge = Image.new("RGBA", image.size, INK)
    edge.putalpha(image.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    return Image.alpha_composite(edge, image)


def _mist(body, x, y, soot=False):
    puff = Image.new("RGBA", body.size)
    draw = ImageDraw.Draw(puff)
    for dx, dy, r in ((0, 0, 4), (6, -4, 6), (8, -12, 7), (4, -20, 6), (-2, -26, 4)):
        u, v = x + dx, y + dy
        draw.ellipse((u-r, v-r, u+r, v+r), (36, 49, 65, 204) if soot else (197, 233, 246, 160))
        draw.arc((u-r, v-r, u+r, v+r), 170, 300, (224, 250, 255, 200), 2)
    body.alpha_composite(puff.filter(ImageFilter.GaussianBlur(1.3)))
    return body


def _ettin(im):
    # Fold the knees under the pelts. The chain-wrapped pine comes off
    # the shoulder, butt sunk into the snow below the forward fist.
    legs = _cut(im, (0, 198), (90, 182), (150, 200), (232, 180), (284, 320), (0, 320))
    shoulders = _cut(im, (0, 98), (83, 59), (114, 53), (123, 0), (197, 0),
                     (205, 61), (224, 98), (234, 152), (197, 241), (122, 275),
                     (75, 215), (45, 239), (0, 241))
    legs.alpha_composite(_turn(shoulders, (129, 157), (132, 203), 15, .94))
    club = _cut(im, (10, 0), (127, 0), (134, 43), (99, 56), (25, 71))
    d = ImageDraw.Draw(legs)
    for colour, width in ((INK, 22), ("#533a32", 17), ("#ab8773", 4)):
        d.line((213, 123, 239, 267), colour, width)
    legs.alpha_composite(_turn(club, (126, 30), (224, 212), -111, .94))
    fist = _cut(im, (202, 49), (262, 45), (267, 81), (242, 145), (201, 133))
    legs.alpha_composite(_turn(fist, (239, 70), (222, 180), 74, .91))
    return _mist(_ink(legs), 224, 149)


def _bow(im):
    # Take the string and hooked limbs down together, rather than bend
    # the bow. The drawing hand crosses the string at the rime knots.
    legs = _cut(im, (0, 168), (111, 137), (198, 155), (257, 245), (260, 320), (0, 320))
    hood = _cut(im, (0, 0), (218, 0), (211, 115), (227, 146), (211, 167),
                (152, 184), (105, 211), (0, 257))
    legs.alpha_composite(_turn(hood, (142, 142), (150, 181), 19, .89))
    bow = _cut(im, (109, 197), (162, 189), (193, 176), (211, 139), (224, 133),
               (255, 109), (269, 43), (294, 41), (294, 107), (249, 147),
               (234, 169), (212, 165), (188, 197), (150, 229), (110, 221))
    d = ImageDraw.Draw(legs)
    d.line((55, 195, 275, 188), INK, 3)
    d.line((55, 195, 275, 188), "#bddcec", 1)
    legs.alpha_composite(_turn(bow, (222, 150), (165, 221), 42))
    arm = _cut(im, (113, 98), (139, 102), (183, 132), (164, 160), (123, 144))
    legs.alpha_composite(_turn(arm, (156, 140), (144, 197), 20))
    return _ink(legs)


def _mortar(im):
    # Rear knee touches down. Bring the mortar and the loaded mitt in
    # against the beard; no projectile leaves the smoking bore.
    legs = _cut(im, (0, 194), (172, 164), (251, 272), (240, 304), (115, 320), (0, 320))
    knee = _cut(im, (32, 227), (93, 180), (123, 240), (73, 276), (36, 268))
    legs.alpha_composite(_turn(knee, (66, 243), (96, 285), -24, .92))
    head = _cut(im, (0, 0), (229, 0), (221, 145), (168, 195), (41, 216),
                (48, 140), (25, 114), (0, 112))
    legs.alpha_composite(_turn(head, (114, 133), (108, 184), 17))
    barrel = _cut(im, (164, 179), (198, 137), (224, 126), (255, 144),
                  (255, 232), (191, 260), (155, 234))
    legs.alpha_composite(_turn(barrel, (216, 168), (190, 191), -21))
    sleeve = _cut(im, (0, 93), (64, 78), (81, 94), (60, 180), (0, 189))
    legs.alpha_composite(_turn(sleeve, (45, 98), (78, 167), -58, 1.12))
    return _mist(_ink(legs), 195, 179, True)


def _bull(im):
    # Bow the iron tusks to the ground; the high curled trunk now hangs
    # behind them. Tip the howdah forward over the straining foreleg.
    legs = _cut(im, (0, 112), (150, 117), (240, 169), (252, 247), (0, 247))
    back = _cut(im, (0, 0), (225, 0), (225, 76), (202, 114), (163, 148),
                (54, 193), (0, 174))
    legs.alpha_composite(_turn(back, (100, 135), (107, 148), 19, .96))
    trunk = _cut(im, (219, 68), (236, 53), (239, 0), (300, 0), (282, 92), (230, 108))
    legs.alpha_composite(_turn(trunk, (233, 83), (234, 142), 119, 1.06))
    face = _cut(im, (143, 0), (226, 0), (222, 91), (247, 125), (291, 104), (295, 77), (320, 78),
                (320, 176), (214, 179), (194, 132), (149, 107))
    legs.alpha_composite(_turn(face, (193, 78), (202, 120), 31, .92))
    return _mist(_ink(legs), 276, 218)


def _sled(im):
    # A caught runner pitches the deck onto its nose. Keep the traces,
    # wolves and hanging lanterns on the sled, not on the leaning rider.
    deck = _cut(im, (0, 47), (53, 50), (62, 61), (94, 66), (142, 54), (188, 60),
                (220, 89), (180, 110), (163, 157), (120, 188), (0, 172))
    out = _turn(deck, (146, 134), (142, 154), 9)
    wolves = _cut(im, (120, 137), (187, 98), (243, 81), (320, 83), (320, 212),
                  (139, 212))
    out.alpha_composite(wolves)
    rider = _cut(im, (84, 36), (126, 0), (164, 0), (176, 55), (164, 98),
                 (111, 101), (97, 69))
    out.alpha_composite(_turn(rider, (133, 72), (121, 108), 42))
    axe = _cut(im, (61, 25), (83, 27), (117, 71), (95, 71), (61, 61))
    out.alpha_composite(_turn(axe, (105, 62), (103, 104), -87))
    d = ImageDraw.Draw(out)
    d.line((106, 94, 96, 106, 105, 115), "#33251e", 3)
    d.polygon([(49, 158), (68, 160), (81, 155), (95, 164), (113, 162),
               (130, 172), (108, 176), (80, 170)], "#7493aa")
    d.line((49, 158, 68, 160, 81, 155, 95, 164, 113, 162, 130, 172), "#dbeef4", 3)
    return _ink(out)


def _wyvern(im):
    # Set down the boulder. Fold the two pinions in different planes,
    # leading joints low and wide, then lower the neck between them.
    wing = _cut(im, (0, 0), (151, 0), (168, 69), (187, 84), (154, 106), (0, 86))
    far = _cut(im, (209, 76), (239, 37), (320, 29), (320, 104), (243, 102))
    body = _cut(im, (0, 101), (153, 85), (203, 72), (227, 91),
                (244, 144), (209, 130), (186, 113), (142, 127), (118, 166), (0, 168))
    neck = _cut(im, (161, 9), (187, 10), (202, 26), (202, 54), (222, 97),
                (186, 109), (158, 78))
    out = _turn(far, (214, 81), (204, 117), 42)
    out.alpha_composite(_turn(body, (168, 92), (161, 123), 3))
    out.alpha_composite(_turn(wing, (170, 88), (156, 120), -36, .9))
    out.alpha_composite(_turn(neck, (195, 89), (185, 118), 51))
    jaw = _cut(im, (165, 0), (244, 0), (235, 53), (202, 51), (180, 33))
    out.alpha_composite(_turn(jaw, (192, 21), (239, 81), 20))
    claw = _cut(im, (203, 99), (231, 95), (240, 134), (222, 136))
    for x in (92, 219):
        out.alpha_composite(_turn(claw, (221, 123), (x, 164), 21, 1.2))
    return _mist(_ink(out), 281, 125)


def paint(enemy, image):
    painter = {
        "avalanche_ettin": _ettin, "frostbow_draugr": _bow,
        "icebound_mortarman": _mortar, "crag_wyvern_matriarch": _wyvern,
        "mammoth_bull": _bull, "draugr_sled_robber": _sled,
    }[enemy.removeprefix("enemy_la5_")]
    return painter(image.convert("RGBA"))
