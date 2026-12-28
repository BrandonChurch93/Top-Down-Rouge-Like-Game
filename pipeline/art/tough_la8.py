"""Highdawn's second-tier materials, applied to the packed straight-RGBA cuts."""

from math import atan2, cos, hypot


_POSES = ("base", "stride", "tell", "strike", "fall")

# Landmarks in fractions of the untrimmed pose canvas, not the opaque bounds.
_EYE = ((.555, .50), (.565, .50), (.57, .53), (.56, .50), (.54, .84))
_STAR = ((.773, .57), (.773, .57), (.49, .585), (.75, .50), (.62, .84))
_SUN = ((.71, .32), (.69, .29), (.64, .36), (.64, .37), (.52, .75))
_CORE = ((.48, .526), (.48, .526), (.48, .62), (.48, .52), (.52, .82))
_HELM = ((.476, .135), (.476, .135), (.55, .27), (.62, .34), (.275, .73))
_BREAST = ((.50, .41), (.50, .41), (.49, .59), (.49, .53), (.44, .74))
_FRAME = ((.68, .415), (.68, .42), (.60, .46), (.63, .54), (.53, .83))


def _oval(x, y, center, rx, ry):
    return ((x - center[0]) / rx) ** 2 + ((y - center[1]) / ry) ** 2


def _metal(value, color):
    return tuple(max(0, min(255, round(c * value))) for c in color)


def paint(enemy, pose, image):
    """Map metal, stone and fabric separately, keeping the original coverage."""
    role = enemy.removeprefix("enemy_la8_")
    i = _POSES.index(pose)
    fallen = pose == "fall"
    result = image.copy()
    pixels = result.load()
    width, height = image.size
    for row in range(height):
        y = (row + .5) / height
        for col in range(width):
            r, g, b, a = pixels[col, row]
            if not a or max(r, g, b) < 24:
                continue
            x = (col + .5) / width
            v = r * .31 + g * .56 + b * .13
            gilt = r > b + 14 and r > g + 4
            # Preserve the painter's occlusion and reflected light in all metals.
            black = (min(93, int(v * .41)), min(100, int(v * .45)), min(118, int(v * .56)))
            steel = _metal(min(1, v / 180), (131, 150, 173))
            bone = _metal(min(1.04, (v - 9) / 142), (255, 247, 219))
            color = black
            if role == "marble_acolyte":
                hood = y < (.23, .23, .37, .39, .79)[i]
                if hood and not gilt:
                    color = _metal(v / 155, (36, 51, 86))
                elif gilt:
                    # Leave a warm bevel below the white-hot edge of each seam.
                    color = bone if v > 84 else (r, g, b)
                elif v > 84:
                    color = steel
            elif role == "brazen_eye_wheel":
                cx, cy = _EYE[i]
                d = _oval(x, y, (cx, cy), (.165, .165, .102, .125, .16)[i],
                          .071 if fallen else .14)
                if d < 1:
                    color = bone if v > 32 else black
                elif d < (5 if fallen else 4.7) and gilt:
                    color = _metal(min(1, v / 131), (199, 219, 237))
                elif v > 150:
                    color = steel
            elif role == "marble_praetor":
                cx, cy = _STAR[i]
                dx, dy = (x - cx) * width, (y - cy) * height
                if fallen:
                    dx, dy = dy, -dx
                # The recessed four-point star follows the shield, not the chest.
                if (abs(dx / (height * .053)) ** .53 +
                        abs(dy / (height * .083)) ** .53 < 1) and v > 31:
                    color = (255, 249, 223)
                elif x < .30 and (fallen or y < .30):
                    color = steel
                elif gilt and (y < .41 or v > 123):
                    color = bone
                elif gilt:
                    color = steel
            elif role == "choir_cantor":
                halo = y < .185 or (fallen and .81 < y < .90)
                if halo or (gilt and (x < .36 or x > .65 or y > .65)):
                    color = bone
                elif gilt:
                    color = (r, g, b) if y < .50 else steel
            elif role == "votive_censer":
                d = _oval(x, y, _CORE[i], .21 if fallen else .25, .072 if fallen else .097)
                if d < 1 and r > 149 and g > 52:
                    color = _metal(min(1, .46 + v / 341), (255, 255, 252))
                elif gilt and (v > 116 or (1 < d < 2.15 and v > 60)):
                    color = bone
                elif gilt:
                    color = _metal(v / 196, (81, 67, 57))
            elif role == "dawn_lancer":
                hx, hy = _HELM[i]
                crest = _oval(x, y, (hx, hy), .090, .134)
                if crest < 1 and (gilt or v > 62):
                    color = bone
                elif abs(x - .5) < .17 and y > (.50, .50, .58, .62, .69)[i]:
                    color = bone if gilt else _metal(v / 133, (40, 56, 90))
                elif v > 114:
                    color = steel
            elif role == "shattered_idol":
                cx, cy = _FRAME[i]
                frame = max(abs(x - cx) / .26, abs(y - cy) / (.105 if fallen else .18))
                if .59 < frame < 1.15:
                    color = steel if gilt else black
                elif gilt:
                    color = bone if v > 55 else steel
                elif v > 110:
                    color = _metal(v / 218, (120, 129, 146))
            elif role == "gate_prelate":
                arch = (y < .335 and x < .72) or (fallen and x < .47)
                if arch:
                    color = steel if not gilt else _metal(v / 170, (149, 167, 184))
                elif gilt:
                    color = bone if y > .48 or x < .36 else steel
                key = ((.86, .24), (.88, .25), (.87, .46), (.86, .33), (.81, .91))[i]
                if _oval(x, y, key, .12, .096) < 1 and gilt:
                    color = (r, g, b)
            elif role == "standard_of_dawn":
                cx, cy = _SUN[i]
                dx, dy = (x - cx) * width, (y - cy) * height
                d = hypot(dx, dy) / height
                ray = cos(12 * atan2(dy, dx)) > .47
                if v > 30 and (d < .026 or (ray and .028 < d < .091)):
                    color = (255, 246, 213)
                elif gilt and (d < .19 or y < .18):
                    color = bone
                elif gilt:
                    color = steel
            elif role == "winged_sentinel":
                cx, cy = _BREAST[i]
                chest = _oval(x, y, (cx, cy), .087, .12)
                edge = min(x, 1 - x, abs(x - cx) - .044,
                           (.45, .68, .84, .62, .81)[i] - y)
                if (edge > 0 or chest < 1) and v > 31:
                    feather = max(0, min(1, (edge - .025) * 10))
                    weight = max(feather, min(1, (1 - chest) * 4))
                    ivory = _metal(min(1, (v - 20) / 64), (255, 250, 231))
                    color = tuple(round(c + weight * (p - c)) for c, p in zip(black, ivory))
                elif gilt and abs(x - cx) < .07 and y < cy - .10:
                    color = (r, g, b)
            else:
                return result
            pixels[col, row] = (*color, a)
    return result
