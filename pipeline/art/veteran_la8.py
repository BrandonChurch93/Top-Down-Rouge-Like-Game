"""Highdawn veteran weapon parts. Coordinates use the 320 px chief cut cap."""

from math import cos, pi, sin

from PIL import Image, ImageDraw


_INK = "#100e15"
_GILT = "#cd7820"
_BONE = "#fff2c8"


class _Inlay:
    """Supersample the fine bevels before compositing on the packed art."""
    def __init__(self, size):
        self.layer = Image.new("RGBA", (size[0]*3, size[1]*3))
        self.draw = ImageDraw.Draw(self.layer)

    def polygon(self, points, fill, outline=None, width=1):
        self.draw.polygon([(x*3, y*3) for x, y in points], fill, outline, width*3)

    def line(self, points, fill, width, **kwargs):
        self.draw.line([(x*3, y*3) for x, y in points], fill, width*3, **kwargs)

    def ellipse(self, box, fill=None, outline=None, width=1):
        self.draw.ellipse(tuple(v*3 for v in box), fill, outline, width*3)

    def arc(self, box, start, stop, fill, width):
        self.draw.arc(tuple(v*3 for v in box), start, stop, fill, width*3)


def _trim(image, caller, pose):
    result = image.copy()
    pixels = result.load()
    w, h = result.size
    hx, hy = ((164, 88), (162, 87), (163, 88), (75, 240))[pose]
    for row in range(h):
        y = row * (309 if caller else 320) / h
        for col in range(w):
            r, g, b, a = pixels[col, row]
            if not a or max(r, g, b) < 26:
                continue
            x = col * (320 if caller else 228) / w
            v = .3*r + .58*g + .12*b
            gilt = r > b+19 and r > g+5
            if caller:
                halo = ((x-hx)/39)**2 + ((y-hy)/36)**2
                if .34 < halo < 1.09 and gilt:
                    tone = min(245, round(v*1.51))
                    pixels[col, row] = (int(tone*.91), tone, min(255, tone+18), a)
                    continue
                robe = (105 < x < 213 and y > 153) if pose != 3 else (96 < x < 217 and y > 195)
                if not robe:
                    continue
            elif gilt and v < 110:
                continue
            if gilt and v > 85:
                tone = min(255, round(v*1.54))
                pixels[col, row] = (tone, int(tone*.96), int(tone*.83), a)
            else:
                pixels[col, row] = (int(v*.46), int(v*.50), int(v*.64), a)
    return result


def _star(draw, i):
    # Extra diagonal crossbar for Star-Turn. Each point has a steel shadow
    # face, an ivory bevel and a warm ferrule around the original haft.
    x, y = ((44, 44), (44, 273), (45, 275), (46, 275))[i]
    socket = ((33, 98), (54, 207), (51, 223), (93, 294))[i]
    for width, color in ((13, _INK), (9, "#653718"), (4, _GILT), (1, _BONE)):
        draw.line([socket, (x, y)], color, width)
    for j in (1, 3, 5, 7, 0, 2, 4, 6):
        theta = j*pi/4 + (.11, -.09, .03, .23)[i]
        c, s = cos(theta), sin(theta)

        def p(u, v):
            return x+u*c-v*s, y+u*s+v*c

        draw.polygon([p(3, -9), p(23, -10), p(43, 0), p(23, 10), p(4, 9)],
                     "#242632", _INK, 2)
        draw.polygon([p(9, -5), p(21, -8), p(37, 0), p(21, 1)], "#697186")
        draw.line([p(11, -6), p(21, -8), p(37, 0)], _BONE, 1)
        draw.line([p(10, 1), p(34, 0)], _GILT, 2)
        draw.line([p(11, 6), p(21, 7), p(31, 3)], "#90531b", 2)
    for radius, color in ((18, _INK), (15, _GILT), (12, "#401e11"), (9, "#131721")):
        draw.ellipse((x-radius, y-radius, x+radius, y+radius), color)
    draw.arc((x-15, y-15, x+15, y+15), 172, 315, _BONE, 2)
    draw.polygon([(x, y-10), (x+3, y-3), (x+9, y), (x+3, y+3),
                  (x, y+10), (x-3, y+3), (x-9, y), (x-3, y-3)], _GILT)
    draw.line([(x-4, y), (x+1, y-5), (x+1, y+3)], _BONE, 2)


def _chime(draw, i):
    # Released staff swings out to the caller's right (screen left).
    if i in (1, 2):
        shift = 3 if i == 1 else 24
        x, y = 86, 26+shift
        for width, color in ((10, _INK), (6, "#ab671f"), (2, _BONE)):
            draw.line([(x, y+23), (119, 147 if i == 1 else 161)], color, width)
        for cy in (y, y+30):
            for radius, color, thickness in ((21, _INK, 9), (19, _GILT, 5), (17, _BONE, 1)):
                draw.ellipse((x-radius, cy-radius, x+radius, cy+radius),
                             outline=color, width=thickness)
            draw.polygon([(x, cy-24), (x+5, cy-18), (x, cy-11), (x-5, cy-18)],
                         _GILT, _INK, 2)
        root, bell = (x-16, y), (33, 16 if i == 1 else 34)
    elif i == 0:
        root, bell = (98, 25), (66, 13)
    else:
        root, bell = (272, 252), (283, 181)
    x, y = bell
    bracket = [root, (x+12, y-10), (x, y-7), (x, y+3)]
    for width, color in ((10, _INK), (6, _GILT), (2, _BONE)):
        draw.line(bracket, color, width, joint="curve")
    draw.ellipse((x-7, y-4, x+7, y+10), "#a75313", _INK, 2)
    draw.ellipse((x-7, y+36, x+7, y+50), "#ffc654", _INK, 3)
    draw.polygon([(x-28, y+39), (x-20, y+29), (x-17, y+11), (x-10, y+4),
                  (x, y+1), (x+12, y+5), (x+19, y+14), (x+21, y+29),
                  (x+28, y+39), (x+20, y+43), (x-19, y+43)], "#7c3a11", _INK, 3)
    draw.polygon([(x-20, y+34), (x-13, y+12), (x-4, y+6), (x+9, y+7),
                  (x+14, y+17), (x+16, y+32), (x-2, y+35)], "#dfa034")
    draw.polygon([(x-15, y+28), (x-10, y+12), (x-3, y+7), (x-6, y+28)], _BONE)
    draw.polygon([(x+1, y+32), (x+4, y+10), (x+10, y+28), (x+16, y+32)], "#8d4e17")
    for dy, span in ((13, 15), (32, 21), (39, 25)):
        draw.line([(x-span, y+dy), (x, y+dy+2), (x+span, y+dy)], _INK, 4)
        draw.line([(x-span+2, y+dy-1), (x, y+dy+1), (x+span-3, y+dy-1)], _BONE, 2)
    draw.polygon([(x, y+15), (x+5, y+23), (x, y+30), (x-5, y+23)], _INK)
    draw.line([(x, y+19), (x, y+25)], _BONE, 2)


def paint(enemy, pose, image):
    if enemy not in ("enemy_la8_judicator_of_the_gate", "enemy_la8_chime_caller"):
        return image.copy()
    index = ("base", "tell", "strike", "fall").index(pose)
    caller = enemy == "enemy_la8_chime_caller"
    body = _trim(image, caller, index)
    draw = _Inlay((320, 309) if caller else (228, 320))
    if caller:
        _chime(draw, index)
    else:
        # Replace only the old fork, leaving the shaft and grip intact.
        fork = (
            [(0, 0), (61, 0), (58, 69), (44, 89), (0, 89)],
            [(0, 211), (36, 211), (49, 230), (56, 247), (52, 305), (0, 305)],
            [(0, 238), (27, 238), (44, 249), (65, 258), (68, 320), (0, 320)],
            [(0, 282), (48, 275), (74, 296), (68, 320), (0, 320)],
        )[index]
        ImageDraw.Draw(body).polygon([(x*body.width/228, y*body.height/320)
                                      for x, y in fork], (0, 0, 0, 0))
        _star(draw, index)
    body.alpha_composite(draw.layer.resize(body.size, Image.Resampling.LANCZOS))
    return body
