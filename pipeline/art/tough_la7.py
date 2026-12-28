"""Gloaming Glade level-six materials, in the coordinates of each field cut."""
from PIL import ImageFilter


def _ramp(mid, top, lift):
    """Ink, midtone and light. Keep the painting's small folds between stops."""
    result = []
    for v in range(256):
        if v < 12:
            result.append((v, v, v))
        elif v < lift:
            t = (v - 12) / (lift - 12)
            result.append(tuple(round(12 + (c - 12) * t) for c in mid))
        else:
            t = (v - lift) / (255 - lift)
            result.append(tuple(round(a + (b - a) * t) for a, b in zip(mid, top)))
    return tuple(result)


_BONE = _ramp((209, 200, 175), (255, 255, 245), 79)
_CHALK = _ramp((202, 204, 201), (255, 254, 241), 66)
_SILVER = _ramp((163, 176, 188), (248, 253, 255), 90)
_SLATE = _ramp((30, 34, 45), (89, 102, 117), 148)
_IRON = _ramp((24, 22, 26), (105, 100, 98), 119)
_PLUM = _ramp((41, 26, 43), (98, 69, 87), 153)
_CHAR = _ramp((54, 44, 49), (88, 77, 79), 95)
_ASH = _ramp((164, 148, 130), (249, 244, 227), 135)
_GOLD = _ramp((240, 195, 94), (255, 255, 245), 129)
_GLASS = _ramp((248, 235, 191), (255, 255, 255), 125)


def _oval(x, y, cx, cy, rx, ry):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1


def _material(body, pose, x, y, r, g, b, v):
    # Positions in percent of the unchanged frame (including air above a fall).
    # Table order: idle, stride, warning, release, down.
    down = pose == 4
    if body == 'gloam_hound':
        # The ivory follows the back, not the lighter belly and long forelegs.
        spine, slope, ear, width = (
            (29, .08, 22, 4), (29, .08, 22, 4), (48, .08, 52, 4),
            (66, .12, 64, 3), (70, -.06, 77, 4),
        )[pose]
        if r - b > 57 and g < 155:
            return _IRON
        if x > 56 and y < ear:
            return _BONE
        if 18 < x < 72 and v > 96:
            distance = abs(y - spine - (x - 47) * slope - .009 * (x - 47) ** 2)
            fade = min(1, (x-18)/10, (72-x)/9, (v-96)/92, 1.4-distance/width)
            if fade > 0:
                return tuple(round(c + fade*(d-c)) for c,d in zip(_SLATE[v], _CHALK[v]))
        return _SLATE

    if body == 'cap_blight_toadstool':
        roots = (66, 66, 66, 69, 79)[pose]
        if down:
            if x < 39 or (v < 90 and r - b < 41):
                return _CHAR
        elif y > roots:
            return _CHAR
        if r > 170 and (g > 130 or b < 44):
            return _GLASS if v > 192 else _GOLD
        if (r - b > 38 and g < r * .72) or (y < roots - 26 and v < 122):
            return _BONE
        return _PLUM

    if body == 'blackthorn_knight':
        # Preserve the engraved dark spiral and the interleaved metal rim.
        slab, tilt = ((63, .14), (63, .14), (52, -.16), (74, -.08), (38, 0))[pose]
        if (down and 13 < x < 62 and 77 < y < 91) or (
            not down and abs(x - slab - tilt * (y - 38)) < 8 and y < 65
        ):
            return _IRON if v < 63 else _CHALK
        if down:
            return _IRON if y > 87 else _SILVER if y > 71 else _BONE
        haft = (42, 42, 48, 44)[pose] + .32 * x
        if abs(y - haft) < 3 or x > 80 and y > 58:
            return _IRON
        if y < 32 or r - b > 36:
            return _BONE
        return _SILVER

    if body == 'redcap_cutthroat':
        cx, cy, waist = ((67, 26, 76), (67, 26, 75), (55, 42, 77),
                         (65, 34, 78), (73, 80, 90))[pose]
        if _oval(x, y, cx, cy, 13, 10) and v > 64:
            return _ASH
        if down:
            return _IRON if x < 31 or y > 88 else _BONE
        if y > waist or (x > 65 and y > 40 and v > 46 and r - b < 61):
            return _IRON
        # A scalloped iron band, inset in the wool (no change to the alpha).
        band = cy - 9 + .26 * (x - cx)
        if cx - 22 < x < cx + 15 and band - 2 - abs(x % 6 - 3) < y < band + 1:
            return _IRON
        return _BONE if r - b > 26 else _IRON

    if body == 'gilded_hob':
        if down:
            if x < 49 and y < 83:
                return None if r - b > 97 else _SILVER
            return _IRON if x < 32 or y > 90 else _BONE
        if x < 61 and y < (42 if pose != 3 else 48):
            return None if r - b > 95 and g > 103 else _SILVER
        if x > 61 and y < 56 or x > 77 and y < 65:
            return None
        if y > 72 or pose == 2 and x < 34 and y > 45:
            return _IRON
        return _IRON if v < 37 or r - b > 98 else _BONE

    if body == 'will_o_wisp':
        if r - b > 42 or v > 152:
            return _GLASS
        if down:
            return _CHALK if x < 35 else _SILVER
        if y > 56:
            return _CHALK if b > r else _IRON
        return _BONE if y < 25 else _SILVER

    if body == 'glamour_changeling':
        face, top = ((64, 11), (64, 11), (69, 34), (64, 18), (76, 72))[pose]
        if _oval(x, y, face, top, 10, 8):
            return None if v > 83 else _BONE
        if x > 79 and r > b + 10 or y > (89 if down else 75):
            return _IRON
        if r > b + 45:
            return _SILVER
        return _IRON if v < 31 else _CHALK

    if body == 'ring_weaver':
        if not down and _oval(x, y, 54, 20, 9, 8) and v > 100:
            return None
        if r - b > 29 and g > b + 7:
            return _BONE if v < 152 else _SILVER
        if r > b + 20 and v > 109:
            return None
        if y > (92 if down else 72) and v < 67:
            return _IRON
        if 16 < y < 32 and not down:
            return _BONE
        return _CHALK if b >= g or v > 48 else _IRON

    if body == 'gloom_piper':
        if v > 135 or (x < 43 and y < (98 if down else 55)):
            return _SILVER if r - b < 24 else _IRON
        if r - b > 35:
            return _BONE if x > 80 else _IRON
        if not down and y > 81:
            return _IRON
        return _BONE if v > 28 else _IRON

    if body == 'gorget_moth':
        # Retain the concentric eyespot ink, reverse its warm band and keep
        # the face and antennae separate from the velvet wing membranes.
        if x > (68 if down else 79):
            return _SILVER if v > 92 else _IRON
        if r - b > 44:
            return _IRON
        return _CHALK if v > 30 else _IRON
    return None


def paint(enemy, pose, image):
    """Return an independent straight-RGBA frame, reusing the input alpha byte for byte."""
    body = enemy.removeprefix('enemy_la7_')
    index = ('base', 'stride', 'tell', 'strike', 'fall').index(pose)
    out = image.copy()
    w, h = image.size
    pixels = out.load()
    inside = image.getchannel('A').filter(ImageFilter.MinFilter(3)).load()
    for j in range(h):
        y = (j + .5) * 100 / h
        for i in range(w):
            r, g, b, a = pixels[i, j]
            if not a or max(r, g, b) <= 14:
                continue
            v = (3 * r + 6 * g + b) // 10
            if inside[i, j] < 90 and v < 66:
                continue
            ramp = _material(body, index, (i + .5) * 100 / w, y, r, g, b, v)
            if ramp is not None:
                colour = ramp if len(ramp) == 3 else ramp[v]
                pixels[i, j] = (*colour, a)
    return out
