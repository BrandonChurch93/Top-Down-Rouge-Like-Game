"""Highdawn openings, cut from each packed standing frame in its own 320px space."""

from math import cos, radians, sin

from PIL import Image, ImageDraw, ImageFilter


def _stack(*layers):
    out = Image.new("RGBA", layers[0].size)
    for layer in layers:
        out.alpha_composite(layer)
    return out


def _cut(src, points, keep=True):
    mask = Image.new("L", src.size)
    ImageDraw.Draw(mask).polygon(points, 255)
    blank = Image.new("RGBA", src.size)
    return Image.composite(src, blank, mask) if keep else Image.composite(blank, src, mask)


def _ink(src):
    edge = Image.new("RGBA", src.size)
    edge.putalpha(src.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    return Image.alpha_composite(edge, src)


def _move(src, pivot, target, angle=0, scale=1):
    c, s = cos(radians(angle)) / scale, sin(radians(angle)) / scale
    x, y = target
    matrix = (c, s, pivot[0] - x*c - y*s, -s, c, pivot[1] + x*s - y*c)
    return src.transform(src.size, Image.Transform.AFFINE, matrix, Image.Resampling.BICUBIC)


def _bend(src, joints):
    """Pin horizontal rows, including the planted boot, while moving the joints above."""
    mesh = []
    for (a, top, u), (b, bottom, v) in zip(joints, joints[1:]):
        mesh.append(((0, top, src.width, bottom),
                     (-u, a, -v, b, src.width-v, b, src.width-u, a)))
    return src.transform(src.size, Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def _titan(src):
    # Turn the capital down. The extra Dread column stays across the shoulder.
    pole = [(185, 0), (253, 0), (253, 73), (213, 122), (214, 150),
            (187, 174), (163, 228), (133, 222), (134, 168), (155, 161)]
    torso = _cut(src, pole, False)
    bent = _bend(torso, [(0, 54, 39), (94, 134, 18), (186, 201, 0),
                         (232, 238, 0), (281, 281, 0), (320, 320, 0)])
    hand = _cut(src, [(113, 139), (154, 163), (185, 174), (177, 204),
                      (145, 200), (102, 162)])
    pillar = _move(_cut(src, pole), (154, 212), (187, 132), 155, .84)
    skirt = _move(_cut(src, [(69, 159), (127, 160), (139, 226), (70, 201)]),
                  (108, 182), (138, 193))
    return _stack(_ink(skirt), _ink(bent), _ink(pillar),
                  _ink(_move(hand, (160, 183), (186, 199), -4, 1.08)))


def _arbiter(src):
    # Bring the charging disc up against the left blade of the sun.
    staff = [(0, 26), (24, 26), (46, 44), (48, 74), (34, 85), (42, 126), (60, 131),
             (57, 155), (45, 165), (28, 161), (26, 84), (0, 70)]
    body = _cut(_cut(src, staff, False), [(0, 32), (38, 32), (39, 119), (0, 119)], False)
    shaft = [(38, 153), (46, 152), (76, 277), (65, 283)]
    patch = _move(_cut(src, [(45, 163), (63, 161), (92, 284), (72, 282)]), (61, 206), (49, 206))
    body = _stack(patch, _cut(body, shaft, False))
    kneel = _bend(body, [(0, 69, 0), (141, 206, 0), (217, 263, 10),
                         (280, 286, 1), (306, 306, 0), (320, 320, 0)])
    rod = _stack(_cut(src, staff), _cut(src, shaft))
    # The Dread halo passes behind the original sceptre.
    if src.getpixel((53, 21))[3] > 0:
        ring = Image.new("RGBA", src.size)
        draw = ImageDraw.Draw(ring)
        for width, colour in [(7, "black"), (5, "#ab601d"), (2, "#ffe688")]:
            draw.arc((16, 87, 108, 173), 113, 274, colour, width)
        kneel = _stack(ring, kneel)
    return _stack(_ink(kneel), _ink(_move(rod, (40, 142), (46, 193), 25, .86)))


def _bearer(src):
    # The censer comes to rest on the marble, the loose end of the chain over the lap.
    censer = [(152, 180), (198, 180), (198, 242), (151, 242)]
    hanging = [(135, 81), (198, 81), (198, 249), (138, 249),
               (132, 184), (146, 166), (139, 122)]
    robe = _bend(_cut(src, hanging, False),
                 [(0, 112, 14), (103, 193, 3), (177, 247, 0),
                  (261, 288, 1), (306, 311, 0), (320, 320, 0)])
    chain = _cut(src, [(92, 130), (104, 135), (130, 179), (160, 193),
                       (156, 206), (129, 198), (98, 161)])
    hand = _cut(src, [(122, 87), (164, 92), (170, 114), (132, 129)])
    return _stack(_ink(robe), _move(chain, (95, 137), (93, 220), 10, .83),
                  _ink(_move(hand, (158, 107), (152, 225), 56, 1.15)),
                  _ink(_move(_cut(src, censer), (176, 238), (138, 312), 0, 1.13)))


def _seraph(src):
    left = [(0, 0), (134, 0), (134, 76), (149, 89), (140, 147),
            (158, 159), (131, 201), (108, 253), (134, 297), (0, 320)]
    right = [(215, 0), (296, 0), (296, 315), (203, 282), (214, 184),
             (208, 159), (229, 119), (213, 94)]
    # Lower each bank of feathers independently onto the robe's point.
    bank = _cut(_cut(src, left), [(0, 228), (95, 219), (119, 246), (139, 320), (0, 320)], False)
    far = _cut(_cut(src, right), [(210, 87), (246, 80), (238, 158), (207, 161)], False)
    middle = _cut(src, [(42, 130), (111, 105), (136, 118), (134, 142), (54, 169), (19, 157)])
    feathers = _stack(_move(middle.transpose(Image.Transpose.FLIP_LEFT_RIGHT),
                            (169, 124), (197, 232), 0, .65),
                      _bend(bank, [(0, 186, 1), (127, 236, 0), (320, 317, 0)]),
                      _bend(far, [(0, 190, -1), (125, 235, -2), (320, 316, -5)]))
    arms = [(141, 123), (184, 87), (243, 83), (250, 166), (177, 167), (145, 157)]
    robe = _cut(_cut(_cut(src, left, False), right, False), arms, False)
    lining = _cut(src, [(158, 169), (215, 168), (210, 239), (154, 240)])
    mantle = _move(lining, (180, 196), (184, 111), 0, 1.18)
    torso = _stack(mantle, _move(lining, (180, 196), (184, 126), 0, 1.12), robe)
    shoulder = _cut(src, [(132, 87), (158, 73), (181, 97), (166, 129), (136, 131)])
    arm = _cut(src, [(139, 119), (164, 113), (183, 133), (206, 148),
                     (204, 169), (157, 156), (135, 142)])
    reach = _stack(_move(arm, (153, 127), (150, 120), 109, 1.14),
                   _move(shoulder, (155, 99), (155, 109)))
    other = _move(reach.transpose(Image.Transpose.FLIP_LEFT_RIGHT), (145, 120), (222, 120))
    landed = _bend(_stack(other, torso, reach), [(0, 66, -15), (133, 196, -11),
                    (218, 257, -6), (303, 303, 0), (320, 320, 0)])
    return _stack(_ink(feathers), _ink(landed))


def _hierarch(src):
    # Slide the second hand up the staff. The loose astrolabe tips off-axis.
    crown = [(0, 0), (184, 0), (184, 114), (145, 114), (143, 115),
             (106, 116), (103, 99), (87, 85), (0, 82)]
    staff = [(144, 115), (171, 115), (171, 271), (145, 271)]
    mace = [(0, 180), (32, 171), (50, 199), (22, 242), (0, 243)]
    body = _cut(_cut(_cut(src, crown, False), staff, False), mace, False)
    kneel = _bend(body, [(0, 61, 16), (105, 157, 13), (158, 204, 6),
                         (219, 248, 2), (291, 296, 0), (310, 310, 0), (320, 320, 0)])
    gear = _cut(_cut(src, crown), [(0, 80), (88, 80), (111, 118), (0, 118)], False)
    orb = _move(gear, (151, 114), (138, 161), 8, .84)
    pole = _move(_cut(src, staff), (151, 115), (138, 161))
    hand = _cut(src, [(140, 113), (169, 113), (162, 137), (139, 134)])
    sleeve = _cut(src, [(22, 170), (43, 143), (76, 150), (61, 176), (33, 195)])
    return _stack(_ink(orb), _ink(kneel), _ink(pole),
                  _ink(_move(sleeve, (39, 182), (111, 205), -124, 1.29)),
                  _ink(_move(hand, (151, 123), (138, 193), 6)))


def _chariot(src):
    # Pivot the loaded car at the hitch while the planted foreleg takes its weight.
    car = [(0, 0), (175, 0), (175, 59), (146, 87), (119, 176), (0, 226)]
    wing = [(108, 83), (147, 68), (217, 92), (244, 142), (226, 157), (158, 137)]
    horse = _cut(_cut(src, car, False), wing, False)
    rail = _cut(_cut(src, wing, False), car)
    tilted = _move(rail, (129, 157), (131, 161), 19, .91)
    return _stack(_ink(tilted), _ink(horse),
                  _ink(_move(_cut(src, wing), (227, 138), (228, 140), -20, 1.18)))


_BOSSES = {
    "enemy_la8_gold_seam_titan": _titan,
    "enemy_la8_arbiter_of_rays": _arbiter,
    "enemy_la8_smoke_chain_bearer": _bearer,
    "enemy_la8_seraph_of_the_long_watch": _seraph,
    "enemy_la8_hierarch_of_the_host": _hierarch,
    "enemy_la8_treasury_chariot": _chariot,
}


def paint(enemy, image):
    return _BOSSES[enemy](image.convert("RGBA"))
