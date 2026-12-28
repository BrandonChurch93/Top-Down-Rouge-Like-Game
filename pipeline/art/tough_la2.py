"""Blackwood's tougher materials, applied to the final straight-alpha cuts."""

from PIL import Image


# Material ramps: ink, occlusion, half-tone, lit plane, edge and glint.
_RAMPS = {
    "birch": ((7, 6, 8), (42, 40, 44), (153, 149, 139), (215, 207, 187), (243, 237, 218), (255, 251, 238)),
    "ash": ((5, 5, 8), (32, 31, 40), (114, 114, 121), (179, 179, 177), (225, 224, 216), (250, 248, 231)),
    "chalk": ((8, 7, 6), (51, 48, 40), (176, 170, 152), (228, 226, 210), (251, 249, 235), (255, 254, 247)),
    "iron": ((4, 4, 7), (14, 14, 19), (34, 35, 42), (68, 71, 83), (134, 143, 152), (218, 225, 228)),
    "soot": ((4, 3, 6), (12, 11, 16), (25, 24, 32), (44, 42, 52), (79, 76, 89), (154, 154, 164)),
    "silver": ((4, 4, 7), (30, 31, 40), (99, 103, 117), (169, 178, 189), (222, 229, 231), (253, 254, 250)),
    "slate": ((6, 6, 10), (24, 28, 38), (64, 74, 89), (109, 123, 143), (157, 169, 186), (212, 219, 228)),
    "plum": ((6, 3, 9), (18, 8, 24), (34, 16, 44), (54, 25, 71), (86, 44, 105), (141, 83, 154)),
    "gold": ((9, 6, 5), (53, 33, 13), (153, 93, 23), (241, 182, 63), (255, 227, 138), (255, 252, 215)),
    "gill": ((7, 6, 3), (36, 36, 8), (87, 106, 15), (165, 193, 25), (218, 242, 68), (248, 255, 161)),
}


def _ramp(stops):
    table = []
    for start, end, a, b in zip((0, 32, 76, 127, 190), (32, 76, 127, 190, 256), stops, stops[1:]):
        for value in range(start, end):
            table.append(tuple(round(lo + (hi - lo) * (value - start) / (end - start))
                               for lo, hi in zip(a, b)))
    return table


# Coordinates are percentages of the unchanged pose canvas. The columns are
# idle, stride, warning, contact and grounded. A fall has its own anatomy.
_POSES = ("base", "stride", "tell", "strike", "fall")
_RUFF = ((69, 39), (69, 39), (65, 52), (69, 39), (74, 65))
_COLLAR = ((60, 34), (60, 34), (58, 36), (67, 45), (61, 75))
_DISC = ((74, 53), (74, 53), (77, 63), (74, 59), (80, 80))
_POD = ((51, 48), (51, 48), (55, 53), (59, 44), (46, 61))
_COFFER = ((41, 34), (41, 34), (41, 34), (39, 34), (35, 58))
_CROWN = ((55, 17), (55, 17), (55, 17), (65, 26), (72, 49))
_CAP = (
    ((21, 44), (39, 28), (59, 16), (76, 33), (37, 53), (87, 46)),
    ((23, 47), (44, 27), (63, 16), (78, 32), (39, 55), (87, 46)),
    ((21, 57), (39, 40), (59, 26), (76, 45), (37, 66), (87, 57)),
    ((24, 51), (36, 31), (66, 19), (77, 34), (42, 47), (86, 47)),
    ((24, 47), (43, 36), (63, 37), (78, 55), (38, 61), (87, 68)),
)


def _material(name, i, x, y, r, g, b, light):
    fallen = i == 4
    # Do not replace eye fire, the arrow's crimson paint or the open mouths.
    if r > 105 and r > 1.8 * g and (b > g or g < 54):
        return None
    if name == "dire_wolf":
        cx, cy = _RUFF[i]
        if x > cx + 9 and y < cy + 20 and r > 130 and g < 125:
            return None
        # Follow the raking guard hairs instead of cutting a vertical stripe.
        dy = y - cy
        grain = min(3, max(-3, (light - 112) / 23))
        if abs(dy) < 24 and abs(x - cx - dy * .11) < 8 + grain - abs(dy) * .13:
            return "chalk" if light > 107 else "silver"
        if x < (13, 16, 14, 13, 12)[i] + grain and y < (54, 42, 36, 61, 86)[i]:
            return "silver"
        if x > cx + 7 and light > 159:
            return "silver"
        return "soot" if y > cy - 12 else "iron"
    if name == "spore_puff":
        if fallen:
            hem = 55 + .41 * x
        else:
            hem = (67, 68, 80, 68)[i] - .13 * x
        if y > hem + 10:
            return "ash"
        if y >= hem - 6:
            if r > 177 and g < 126 and b < 65:
                return None
            return "gill" if g > b * 1.45 else "soot"
        if i == 3 and 44 < x < 62 and r > 219 and g > 145:
            return "gold"
        for sx, sy in _CAP[i]:
            if ((x - sx) / 5.2) ** 2 + ((y - sy) / 3.6) ** 2 < 1:
                return "chalk"
        return "birch" if light > 203 and b > 117 else "plum"
    if name == "bramble_pod":
        cx, cy = _POD[i]
        radius = ((x - cx) / 35) ** 2 + ((y - cy) / 32) ** 2
        if r > 159 and b < 78 and g < 188:
            return "gold"
        if radius < .28 and r > g * 1.22:
            return "gold"
        if radius > .92 and y < cy + 16:
            return "birch" if light > 61 else "iron"
        return "soot" if y < cy + 22 else "iron"
    if name == "relic_stag":
        cx, cy = _COFFER[i]
        if abs(x - cx) < 16 and abs(y - cy) < 20:
            return "silver" if light > 160 else "iron"
        if (not fallen and y < 29) or (fallen and x > 74 and y < 71):
            return "soot"
        if g > b * 1.65 and r < g * 1.29:
            return "iron"
        return "slate" if light < 200 else "silver"
    if name == "night_owlkin":
        cx, cy = _DISC[i]
        if ((x - cx) / 9) ** 2 + ((y - cy) / 14) ** 2 < 1:
            return None
        if y > cy + 6 and 40 < x < cx + 5:
            return "iron"
        return "silver" if light > 151 else "soot"
    if name == "coven_hexer":
        if (fallen and y > 86) or (not fallen and x > (66, 68, 58, 74)[i]):
            return "silver" if light > 72 else "iron"
        if (fallen and x > 66) or (not fallen and y < 35):
            return "chalk" if light > 123 else "ash"
        return "soot" if light < 51 else ("birch" if r > g * 1.4 else "ash")
    if name == "thorn_archer":
        if (not fallen and x > (66, 66, 65, 69)[i]) or (fallen and y > 87):
            return "iron"
        if (not fallen and y < 24) or (fallen and x > 60):
            return "chalk" if light > 44 else "iron"
        return "chalk" if r > g * 1.35 else "birch"
    if name == "briar_thrall":
        cx, cy = _COLLAR[i]
        if abs(y - cy + (x - cx) * .6) < 4 and abs(x - cx) < 9:
            return "silver" if light > 149 else "iron"
        if light < 47:
            return "soot"
        return "ash" if r > g * 1.38 else "birch"
    if name == "barkskin_treant":
        cx, cy = _CROWN[i]
        if not fallen and y < cy and abs(x - cx) < 23:
            return "chalk"
        if r > g * 1.55 and b < 70:
            return "gold" if light > 98 else "iron"
        if (fallen and y > 68) or (not fallen and x > (64, 64, 48, 65)[i]):
            return "chalk" if light > 52 else "iron"
        return "birch" if g < r * .91 else "ash"
    if name == "root_creeper":
        if x + .17 * (100 - y) < (33, 21, 31, 10, 28)[i] and y > (59, 57, 68, 71, 78)[i] and light < 108:
            return "soot"
        if x > 70 and r > 175 and g < 143 and b < 60:
            return None
        if y < (31, 33, 48, 29, 60)[i] or light > 135:
            return "chalk"
        return "iron" if light < 54 else "birch"
    return None


def paint(enemy, pose, image):
    """Return a new RGBA cut, retaining the original matte and ink."""
    name = enemy.removeprefix("enemy_la2_")
    i = _POSES.index(pose)
    result = image.copy()
    source = image.load()
    target = result.load()
    width, height = image.size
    ramps = {key: _ramp(stops) for key, stops in _RAMPS.items()}
    for row in range(height):
        y = 100 * (row + .5) / height
        for col in range(width):
            r, g, b, alpha = source[col, row]
            light = (54 * r + 183 * g + 19 * b) >> 8
            if alpha < 96 or light < 25:
                continue
            x = 100 * (col + .5) / width
            material = _material(name, i, x, y, r, g, b, light)
            if material:
                target[col, row] = (*ramps[material][light], alpha)
    return result
