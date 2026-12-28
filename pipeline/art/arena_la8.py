"""Upright sections of the lifted Highdawn inlay and its spent fragments."""

from random import Random

from PIL import Image, ImageDraw, ImageFilter


# (foot along the strip, height, width) of the strongest lifts.
_LIFTS = (
    ((9, 29, 1.2), (19, 55, 2.1), (34, 36, 1.4)),
    ((7, 40, 1.3), (24, 23, 1.0), (32, 49, 2.0)),
    ((15, 45, 1.7), (21, 38, 1.2), (38, 24, .9)),
    ((6, 25, .9), (23, 57, 2.3), (28, 39, 1.0), (41, 31, 1.2)),
    ((11, 47, 1.9), (26, 34, 1.4), (35, 20, .8)),
    ((9, 21, .9), (17, 30, 1.2), (31, 52, 1.8), (36, 41, 1.0)),
    ((13, 40, 1.8), (23, 24, 1.1), (37, 45, 1.7)),
    ((8, 26, 1.1), (21, 49, 2.0), (29, 33, 1.2)),
)
_BREAKS = (
    ((2, 14, 15, 17), (18, 18, 36, 14)),
    ((3, 17, 19, 13), (21, 15, 29, 18), (32, 17, 38, 16)),
    ((1, 16, 9, 18), (12, 16, 27, 16), (29, 13, 37, 15)),
)


def paint(i: int) -> Image.Image:
    if not 0 <= i <= 10:
        raise ValueError("Highdawn arena index must be 0..10")
    broken = i >= 8
    width, height = (40, 22) if broken else (48, 64)
    rng = Random(8081 + i)
    scale = 4
    size = width * scale, height * scale
    art = Image.new("RGBA", size)
    draw = ImageDraw.Draw(art)

    def line(points, color, thickness):
        draw.line([(round(x * scale), round(y * scale)) for x, y in points],
                  color, width=max(1, round(thickness * scale)))

    def face(points, color):
        draw.polygon([(round(x * scale), round(y * scale)) for x, y in points], color)

    def prism(x, y, radius, rise, lean):
        top, right = (x + lean, y - rise), (x + radius, y)
        low, left = (x, y + radius * .59), (x - radius, y)
        heart = (x + lean * .24, y - .6)
        face([top, right, low, left], "#482610")
        face([top, heart, left], "#fff4bb")
        face([top, right, heart], "#e2a343")
        face([left, heart, low], "#a55816")
        face([heart, right, low], "#ffdb73")
        line([left, top, right, low, left], "#573317", .55)
        line([top, heart], "#fffde7", .65)

    if not broken:
        # Narrow enamel threads inside a wider veil; the upper ends dissolve
        # independently so neighbouring wall pieces don't form a level cap.
        for x, rise, radius in _LIFTS[i]:
            drift = rng.uniform(-1.2, 1.2)
            for lane in (-1, 1, 0):
                length = rise if lane == 0 else rise * rng.uniform(.38, .82)
                start = x + lane * rng.uniform(2.3, 4.9)
                for j in range(round(length * scale)):
                    t = j / (length * scale)
                    cx = start + drift * t
                    y = 59 - j / scale
                    half = radius * (1.2 - .8 * t) * (.4 if lane else 1)
                    strength = (1 - t) ** .86 * (.70 if lane else 1)
                    for span, rgb, alpha in ((2.3, (254, 178, 49), 92),
                                             (1, (255, 221, 114), 212),
                                             (.38, (255, 255, 228), 255)):
                        line([(cx - half * span, y), (cx + half * span, y)],
                             (*rgb, round(strength * alpha)), .25)
        halo = art.filter(ImageFilter.GaussianBlur(2.4 * scale))
        halo.putalpha(halo.getchannel("A").point(lambda a: min(144, a * 2)))
        art = Image.alpha_composite(halo, art)
        draw = ImageDraw.Draw(art)

    rails = _BREAKS[i - 8] if broken else ((.5, 59, 47.5, 59),)
    for x, y, end, stop in rails:
        for offset, color, thickness in ((1, "#392819", 4.4), (.6, "#9d591c", 3.8),
                                          (-.7, "#ffe494", 2.1), (.1, "#82511e", .75),
                                          (1, "#f6c154", .72), (2, "#663713", .6)):
            line([(x, y + offset), (end, stop + offset)], color, thickness)
        for u in range(int(x) + 2, int(end) - 1, 4):
            v = y + (stop - y) * (u - x) / (end - x)
            line([(u - .7, v + 1.3), (u + .6, v - .8)], "#804115", .63)
            line([(u, v + 1.2), (u + 1.2, v - 1)], "#fff6b9", .5)
        if broken:
            prism((x + end) / 2, (y + stop) / 2, 2.7, rng.uniform(4, 8), rng.uniform(-4, 4))
    if broken:
        for _ in range(5):
            prism(rng.uniform(4, 36), rng.uniform(11, 20), 1.3, 1.8, rng.uniform(-2, 2))
    else:
        for x, rise, radius in _LIFTS[i]:
            prism(x, 59.5, radius * 2.15, 2 + radius * 3, rng.uniform(-.7, .7))
            for _ in range(3):
                px, py = x + rng.uniform(-4, 4), 57 - rng.uniform(.12, .95) * rise
                line([(px, py), (px, py - rng.uniform(.6, 2))], "#fff6b4", .82)
        x, _, _ = max(_LIFTS[i], key=lambda lift: lift[1])
        face([(x, 47), (x + .95, 54), (x + 6, 55), (x + 1, 56),
              (x, 61), (x - 1, 56), (x - 6, 55), (x - .95, 54)], "#fffce1")
    return art.resize((width, height), Image.Resampling.LANCZOS)
