"""Blackwood veteran attack cues on the four packed, right-facing cuts."""

from PIL import Image, ImageDraw


_WOLF = "enemy_la2_alpha_dire_wolf"
_WITCH = "enemy_la2_elder_briar_witch"
_INK = "#0b090f"

# Each pair is a forged socket and its backward-swept thorn tip.
_RIDGES = (
    (((78, 62), (39, 32)), ((99, 40), (62, 9)), ((127, 29), (92, 1)), ((156, 32), (130, 1))),
    (((76, 72), (37, 41)), ((105, 60), (70, 19)), ((135, 62), (110, 12)), ((163, 63), (152, 16))),
    (((78, 63), (37, 35)), ((100, 41), (62, 10)), ((127, 29), (92, 1)), ((156, 32), (130, 1))),
    (((83, 96), (39, 74)), ((106, 77), (62, 41)), ((133, 54), (97, 17)), ((164, 52), (137, 9))),
)

# The heads roll with the wrists. Use separate root, elbow and tip points for
# each tine so the stone remains exposed even when the staff faces the border.
_FORKS = (
    (((77, 26), (76, 16, 58, 7, 27, 2), (68, 35, 46, 34, 21, 21)),
     ((305, 48), (296, 41, 292, 21, 303, 2), (311, 54, 317, 31, 315, 9))),
    (((144, 30), (134, 26, 120, 10, 101, 2), (153, 34, 161, 18, 163, 2)),
     ((262, 32), (252, 33, 243, 17, 242, 2), (272, 32, 287, 14, 292, 1))),
    (((215, 118), (217, 131, 233, 146, 264, 156), (227, 116, 254, 117, 277, 133)),
     ((298, 90), (292, 81, 299, 61, 315, 42), (291, 98, 305, 112, 316, 136))),
    (((122, 147), (114, 139, 92, 134, 62, 137), (118, 156, 95, 166, 63, 162)),
     ((306, 149), (297, 143, 287, 124, 285, 99), (313, 143, 316, 120, 305, 93))),
)


def _materials(image, wolf, i):
    """Preserve the original fur grain, mouth, eyes, blossom and ruby light."""
    out = image.copy()
    src, dst = image.load(), out.load()
    scale = 320 / image.width
    cx, cy = ((258, 92), (245, 117), (261, 87), (236, 146))[i]
    for row in range(image.height):
        y = row * scale
        for col in range(image.width):
            r, g, b, a = src[col, row]
            if a < 65 or max(r, g, b) < 29:
                continue
            x = col * scale
            value = (r*3 + g*6 + b) // 10
            if wolf:
                if r > 160 and r > 1.45*g and b < 85:
                    continue
                if x > cx+10 and r > g*1.45:
                    continue
                if abs(x-cx+(y-cy)*.32) < 27 and abs(y-cy) < 32 or x > cx and value > 162:
                    lift, cold = 1.16, 13
                elif value > 175 or (r > 180 and g > 135 and b < 80):
                    lift, cold = .8, 11
                else:
                    lift, cold = .44, 16
            else:
                if any((x-u)**2 + (y-v)**2 < 180 for (u, v), _, _ in _FORKS[i]):
                    continue
                if x > 185 and r > 151 and g < 85:
                    continue
                # White bone face, iron shaft, lifted ash mantle and black crown.
                if value > 164:
                    lift, cold = 1.07, 4
                elif y < (34, 42, 47, 87)[i] or x > 244:
                    lift, cold = .56, 11
                else:
                    lift, cold = 1.29, 9
            v = int(value * lift)
            dst[col, row] = (min(255, v), min(255, v+cold//3), min(255, v+cold), a)
    return out


def _iron(draw, root, bend, tip, width):
    """Tapered dark iron with a lit facet, central groove and brass ferrule."""
    x, y = root
    u, v = bend
    dx, dy = tip[0]-x, tip[1]-y
    length = (dx*dx + dy*dy)**.5
    nx, ny = -dy/length, dx/length

    def point(centre, across, along=0):
        return (round((centre[0]+nx*across+ny*along)*4),
                round((centre[1]+ny*across-nx*along)*4))

    def section(t, radius, colour, edge=0):
        m = point(root, 0, t)
        d = round(radius*4)
        draw.ellipse((m[0]-d, m[1]-d, m[0]+d, m[1]+d), fill=colour,
                     outline=_INK if edge else None, width=edge)

    w = width / 2
    draw.polygon([point(root, -w), point(bend, -.7*w), point(tip, 0),
                  point(bend, .8*w), point(root, w), point(root, 0, -4)], _INK)
    draw.polygon([point(root, 1), point(bend, 0), point(tip, 0, -3),
                  point(bend, .64*w), point(root, .7*w)], "#4e5060")
    draw.polygon([point(root, -w*.69), point(bend, -w*.48),
                  point(tip, 0, -5), point(bend, -.6), point(root, -1)], "#272334")
    draw.line([point(root, .61*w), point(bend, .62*w), point(tip, 0, -2)],
              "#aeb8c8", 4)
    draw.line([point(root, -w*.62), point(bend, -w*.4)], "#77625a", 4)
    for t in (1, 5):
        ends = [point(root, -w, t), point(root, -.1*w, t-1.5), point(root, w, t)]
        draw.line(ends, _INK, 15)
        draw.line(ends, "#956740", 8)
        draw.line(ends[1:], "#e1bc80", 4)
    section(3, 2.4, "#b28a5c", 4)
    section(3.5, .8, "#ffe7b5")


def paint(enemy, pose, image):
    """Return a fresh straight-alpha RGBA cut at the supplied packed size."""
    if enemy not in (_WOLF, _WITCH):
        return image.copy()
    i = ("base", "tell", "strike", "fall").index(pose)
    wolf = enemy == _WOLF
    result = _materials(image, wolf, i)
    gear = Image.new("RGBA", (1280, round(1280*image.height/image.width)))
    draw = ImageDraw.Draw(gear)
    if wolf:
        for root, tip in _RIDGES[i]:
            bend = ((root[0]+tip[0])*.5+4, (root[1]+tip[1])*.5-4)
            _iron(draw, root, bend, tip, 22)
    else:
        for (x, y), first, second in _FORKS[i]:
            for u, v, bx, by, tx, ty in (first, second):
                draw.line([(round(x*4), round(y*4)), (u*4, v*4)], _INK, 29)
                _iron(draw, (u, v), (bx, by), (tx, ty), 14)
            # Lay the original painted jewel over the base of the two tangs.
            draw.ellipse((x*4-33, y*4-33, x*4+33, y*4+33), (0, 0, 0, 0))
    result.alpha_composite(gear.resize(image.size, Image.Resampling.LANCZOS))
    return result
