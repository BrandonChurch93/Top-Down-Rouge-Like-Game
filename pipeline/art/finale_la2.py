"""The Horned Warden sinks back into Blackwood, on his phase III canvas."""

from math import cos, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter


_WARDEN = Path(__file__).resolve().parents[2] / "assets-src/field-la2/chiefs/enemy_la2_the_horned_warden_phase3.png"
_INK = (12, 7, 6, 255)
_BICUBIC = Image.Resampling.BICUBIC

# Hand-traced seams follow the gorget, shoulder plate and overlapping greaves.
_HEAD = [(287, 0), (511, 0), (511, 286), (344, 269), (322, 269),
         (307, 226), (299, 203), (312, 178), (309, 146), (291, 117)]
_CROWN = [(294, 0), (511, 0), (511, 286), (350, 277), (348, 210),
          (341, 197), (324, 181), (316, 160), (318, 142), (300, 111)]
_AXE = [(85, 190), (158, 218), (165, 211), (189, 216), (197, 229),
        (290, 266), (311, 261), (334, 272), (338, 280), (387, 287),
        (486, 293), (485, 366), (347, 355), (354, 309), (321, 296),
        (301, 300), (290, 286), (189, 243), (172, 249), (157, 234), (90, 215)]
_ARM = [(136, 173), (166, 147), (192, 136), (218, 168), (187, 207),
        (197, 239), (185, 251), (160, 244), (150, 203)]
_FIST = [(298, 259), (323, 263), (339, 278), (324, 298), (298, 296), (290, 277)]
_CAPE = [(0, 205), (157, 137), (140, 209), (152, 242), (114, 277),
         (68, 312), (46, 342), (0, 342)]
_LEGS = [(50, 374), (44, 341), (129, 272), (143, 241), (177, 235),
         (202, 251), (174, 311), (236, 318), (256, 263), (297, 269),
         (316, 296), (285, 323), (322, 374)]


def _mask(image, points):
    m = Image.new("L", image.size)
    ImageDraw.Draw(m).polygon(points, 255)
    return m


def _cut(image, points, invert=False):
    m = _mask(image, points)
    if invert:
        m = ImageChops.invert(m)
    result = image.copy()
    result.putalpha(ImageChops.darker(m, image.getchannel("A")))
    return result


def _turn(image, pivot, angle, offset):
    return image.rotate(angle, center=pivot, translate=offset, resample=_BICUBIC)


def _roots(target, stage):
    """Shortening arcs round the two shins, bark lit along the upper twist."""
    rng = Random(230)
    draw = ImageDraw.Draw(target)
    for origin, lean in ((82, 1), (270, -1)):
        for strand in range(3):
            path = []
            for step in range(12 + stage * 5 - strand * 2):
                t = step * .44 + strand * 2.3
                x = origin + lean * (.95 * step + (46 - .65 * step) * cos(t))
                y = 360 - 3.45 * step + 6 * sin(t) - strand * 3
                path.append((round(x), round(y)))
            for j, (a, b) in enumerate(zip(path, path[1:])):
                size = max(2, int((12 - strand * 2) * (1 - j / len(path))))
                for shift, width, colour in (
                    (0, size + 3, _INK), (0, size, "#493128"),
                    (-1, max(1, size // 2), "#78523a"),
                    (-2, max(1, size // 5), rng.choice(("#b99569", "#90764f", "#766443"))),
                ):
                    draw.line([(a[0], a[1]+shift), (b[0], b[1]+shift)], colour, width)
                if j % 4 == 2:
                    x, y = b
                    draw.polygon([(x-3, y), (x+lean*6, y-10), (x+3, y)], "#211612")
                    draw.line([(x, y), (x+lean*5, y-9)], "#846644", 2)


def _leaves(body, source, last):
    rng = Random(2203)
    # A real frond from the ragged lower mantle, not particles from a sheet.
    leaf = _cut(source, [(198, 271), (217, 268), (209, 305), (195, 321)]).crop((194, 267, 218, 322))
    for _ in range(23):
        x = rng.randrange(18, 229)
        y = rng.randrange(315, 351) if last else rng.randrange(216, 344)
        size = rng.randrange(10, 27)
        flake = leaf.resize((size // 2, size), Image.Resampling.LANCZOS)
        flake = flake.rotate(rng.randrange(-126, 115), expand=True, resample=_BICUBIC)
        body.alpha_composite(flake, (x, y))


def paint(i: int) -> Image.Image:
    """K1–K6. The poleaxe sinks first; the last living point is the eye."""
    if not 0 <= i <= 5:
        raise ValueError("Horned Warden death key must be 0..5")
    with Image.open(_WARDEN) as png:
        src = png.convert("RGBA")
    head = _cut(src, _HEAD)
    crown = _cut(head, _CROWN)
    skull = _cut(head, _CROWN, True)
    axe = _cut(src, _AXE)
    arm = _cut(src, _ARM)
    hand = _cut(src, _FIST)
    body = _cut(src, _HEAD, True)
    body = _cut(body, _AXE, True)
    # Reuse the neighbouring lamellae beneath the two hands and shaft.
    missing = _mask(src, _AXE)
    ImageDraw.Draw(missing).rectangle((316, 0, 511, 373), 0)
    patch = Image.new("RGBA", src.size)
    patch.alpha_composite(src, (-6, -20))
    body.paste(patch, mask=missing)
    cape = _cut(body, _CAPE)
    legs = _cut(body, _LEGS)
    torso = _cut(_cut(_cut(body, _LEGS, True), _CAPE, True), _ARM, True)
    result = Image.new("RGBA", src.size)
    drop = (5, 26, 46, 61, 83, 94)[i]
    reach = (0, -12, -9, -6, 2, 10)[i]
    if i < 4:
        result.alpha_composite(_turn(cape, (133, 193), -i * 6, (reach + 5 + i * 3, drop // 2)))
    result.alpha_composite(legs)
    # Retain the shins and hooves. The hip folds over them from the waist.
    result.alpha_composite(_turn(torso, (226, 206), -i * 2, (reach, drop)))
    if i >= 4:
        _leaves(result, src, i == 5)
    if not i:
        result.alpha_composite(_turn(arm, (184, 167), -3, (0, 0)))

    # Light in the socket travels with the skull, including its final extinction.
    eye = ImageDraw.Draw(skull)
    eye.ellipse((324, 212, 337, 229), fill="#1a100d")
    if i < 5:
        light = Image.new("RGBA", src.size)
        ImageDraw.Draw(light).ellipse((322, 211, 338, 230), (255, 96, 0, 200 if i < 4 else 80))
        skull.alpha_composite(light.filter(ImageFilter.GaussianBlur(5)))
        eye = ImageDraw.Draw(skull)
        eye.ellipse((327, 216, 334, 225), "#ff9917" if i < 4 else "#ae4405")
        eye.ellipse((329, 218, 332, 222), "#fff3ae" if i < 4 else "#e68b20")
    pivot = (324, 177)
    lift = (3, 22, 53, 70, 87, 94)[i]
    skull_angle = (-4, 1, 9, 12, 19, 23)[i]
    result.alpha_composite(_turn(skull, pivot, skull_angle, (reach, lift)))
    result.alpha_composite(_turn(crown, pivot, (3, 0, -12, -18, -21, -25)[i], (reach, lift)))

    # Once released, expose the haft behind the gauntlets using its own wood.
    if i:
        for points, dx, dy in ((_ARM, -61, -22), (_FIST, 64, 23)):
            axe = _cut(axe, points, True)
            clean = _cut(src, [(206, 232), (271, 255), (271, 270), (205, 247)])
            axe.alpha_composite(clean, (dx, dy))
    angle = (-5, 1, 10, 16, 18, 18)[i]
    axe_pos = ((-4, 14), (-4, 20), (-4, 15), (-8, 11), (-9, 9), (-9, 9))[i]
    result.alpha_composite(_turn(axe, (415, 333), angle, axe_pos))
    if i:
        result.alpha_composite(_turn(arm, (184, 167), (0, 14, 29, 42, 54, 66)[i], (reach, drop)))
        result.alpha_composite(_turn(hand, (314, 278), -i * 11, (reach-13, drop//2)))
    if i >= 3:
        _roots(result, i - 3)
    # Neither the swinging crown nor drifting leaves can extend below the feet.
    result.paste((0, 0, 0, 0), (0, 373, src.width, src.height))
    return result
