"""Mire veteran materials on the existing field cuts. Coordinates are canvas percentages."""

from PIL import Image


# Midtone and highlight stops. Retain the painting's dark ink and local modelling
# even on the two lightest materials.
_BONE = ((186, 172, 140), (255, 253, 233))
_CHALK = ((172, 177, 167), (255, 255, 247))
_SALT = ((163, 177, 167), (246, 246, 222))
_GLASS = ((153, 207, 220), (240, 255, 255))
_IRON = ((44, 47, 53), (150, 160, 167))
_PITCH = ((25, 27, 32), (97, 107, 116))
_BRONZE = ((91, 55, 29), (199, 149, 84))
_RUST = ((111, 56, 32), (225, 157, 93))
_HORN = ((126, 100, 59), (255, 241, 189))


def _shade(tone, light):
    mid, high = tone
    if light < 104:
        # Nearly black edge pixels must not turn into a bright fringe.
        return tuple(23 + (c - 23) * (light - 23) // 81 for c in mid)
    if light < 207:
        return tuple(m + (h - m) * (light - 104) // 103 for m, h in zip(mid, high))
    return tuple(h + (255 - h) * (light - 207) // 95 for h in high)


def _oval(x, y, bounds):
    cx, cy, rx, ry = bounds
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2


# The light sac, plank shield and lantern move across otherwise similarly
# coloured paint. Register them independently rather than tinting the body.
_BELLY = ((67, 40, 23, 17), (65, 40, 23, 17), (66, 42, 27, 19),
          (70, 37, 23, 17), (64, 68, 15, 14))
_THROAT = ((74, 45, 21, 22), (74, 45, 21, 23), (69, 46, 29, 29),
           (75, 43, 19, 15), (72, 75, 21, 20))
_LAMP = ((91, 34, 8, 13), (90, 34, 8, 13), (83, 33, 9, 14),
         (90, 43, 8, 14), (70, 88, 13, 8))
_HOOK = ((56, -.19), (62, -.36), (63, -.34), (59, -.53), (82, 0))
_SHIELD = ((62, .24, 23), (62, .23, 20), (73, -.09, 28), (62, .31, 18), (64, 0, 42))
_SHELL = ((84, 18), (67, 20), (71, 19), (86, 38), (79, 89))
_EYE = ((68, 46), (68, 46), (55, 55), (53, 69), (69, 73))


def _material(body, pose, x, y, rgb, light):
    r, g, b = rgb
    fallen = pose == 4
    yellow = g > b + 24 and g * 3 > r * 2
    red = r > g * 1.42 and r > b + 28

    if body == 'bog_drowned':
        start, slope = _HOOK[pose]
        if abs(y - start - slope * x) < 3 or (x > 77 and not fallen):
            return _PITCH
        if fallen:
            return _BONE if yellow else _SALT
        # Black iron yoke and pale links at the far wrist.
        if x < 14 and 32 < y < 65:
            return _CHALK
        if 38 < x < 60 and abs(y - (0.7 * x - (8 if pose < 2 else 1))) < 3:
            return _IRON
        return _BONE if yellow else _SALT

    if body in ('marsh_leech', 'leech_broodmother'):
        if body == 'marsh_leech':
            jaw = x > (74 if fallen else 80) and (not fallen or y > 54)
            stripe = yellow and g > 121
        else:
            cx, cy = _SHELL[pose]
            jaw = _oval(x, y, (cx, cy, 13, 11)) < 1
            stripe = yellow and g > 87 and g > r * .72
        if jaw and red:
            return None  # dark red mouth interior
        if jaw and light > 110:
            return _CHALK
        if stripe:
            return _BONE if body == 'marsh_leech' else _HORN
        return _PITCH

    if body == 'mire_troll':
        edge, slope, top = _SHIELD[pose]
        board = y > top and x > edge + slope * (y - 35)
        if fallen and y > 72:
            board = False
        if board:
            return _CHALK if light > 131 else _BONE
        return _BRONZE if yellow else _IRON

    if body == 'venom_toad':
        if red and g < 94 and x > 54:
            return None
        if _oval(x, y, _THROAT[pose]) < 1.07 and b > 0.52 * g:
            return _CHALK
        if red and x > 54 and (fallen or y < 41):
            return None
        if yellow and g > 174 and x > 50 and y < (62 if fallen else 24):
            return None
        return _BRONZE if r - g > 49 else _PITCH

    if body == 'bloat_corpse':
        radius = _oval(x, y, _BELLY[pose])
        if pose == 3 and 61 < x < 82 and 22 < y < 46 and (red or yellow):
            return None  # lit fuse
        if .93 < radius < 1.17:
            return _RUST
        if radius < .93:
            return _CHALK
        if yellow and g > r:
            return None
        if not fallen and abs(y - 40 - x * .225) < 2.2:
            return _BONE
        if 40 < x < 66 and y < 24 and not red:
            return _SALT
        return _PITCH

    if body == 'swamp_hag':
        if _oval(x, y, _LAMP[pose]) < 1.12:
            return _GLASS
        if x > (75 if not fallen else 85) or (y > 81 and not fallen):
            return _IRON
        if y < (48 if not fallen else 70) and yellow:
            return _BONE
        return _CHALK if b > r * .8 else _SALT

    if body == 'plague_mosquito':
        cx, cy = _EYE[pose]
        if _oval(x, y, (cx, cy, 6, 7)) < 1 and yellow:
            return None
        if red and x < 50:
            return _BONE
        if light > 130 and (x < 54 or fallen):
            return _CHALK
        if y > cy and int((y + x * .27) / 4) % 3 == 1:
            return _BONE
        return _PITCH

    if body == 'mud_lurker':
        if x > 48 and (red or (yellow and g > 162)):
            return None
        if x > 55 and light < 67:
            return _PITCH
        return _BONE if yellow else _CHALK

    # Sunken Peddler: washed pack and hat, pale duster and black straps.
    if red:
        return _BRONZE
    if y > (83 if fallen else 71) and b < r * .72:
        return _IRON
    if x < 57 and y < (66 if fallen else 45) and light < 70:
        return _PITCH
    return _CHALK if b >= r * .82 else _BONE


def paint(enemy: str, pose: str, image: Image.Image) -> Image.Image:
    body = enemy.removeprefix('enemy_la3_')
    if body not in ('bog_drowned', 'marsh_leech', 'mire_troll', 'venom_toad',
                    'bloat_corpse', 'leech_broodmother', 'swamp_hag', 'plague_mosquito',
                    'mud_lurker', 'sunken_peddler'):
        return image.copy()
    index = ('base', 'stride', 'tell', 'strike', 'fall').index(pose)
    result = image.copy()
    pixels = result.load()
    width, height = image.size
    for row in range(height):
        y = 100 * (row + .5) / height
        for col in range(width):
            r, g, b, a = pixels[col, row]
            light = (3 * r + 6 * g + b) // 10
            if not a or light <= 23:
                continue
            x = 100 * (col + .5) / width
            tone = _material(body, index, x, y, (r, g, b), light)
            if tone is not None:
                pixels[col, row] = (*_shade(tone, light), a)
    return result
