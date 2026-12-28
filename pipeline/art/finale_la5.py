"""Winter Sovereign, from the released trident to the last ringing shard."""

from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFilter, ImageOps


_CUT = (Path(__file__).resolve().parents[2] / "assets-src/field-la5/chiefs"
        / "enemy_la5_the_winter_sovereign_phase3.png")


def _ink(layer):
    edge = Image.new("RGBA", layer.size, "#070d19")
    edge.putalpha(layer.getchannel("A").filter(ImageFilter.MaxFilter(5)))
    return Image.alpha_composite(edge, layer)


def _place(scene, part, x, y, angle=0, scale=1):
    cut = part.crop(part.getbbox())
    cut = cut.resize((round(cut.width*scale), round(cut.height*scale)),
                     Image.Resampling.LANCZOS)
    cut = cut.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    scene.alpha_composite(cut, (x-cut.width//2, y-cut.height//2))


def _powder(scene, rng, x, y, width, rise, count):
    # Lying splinters underneath a spray of fine glass.
    draw = ImageDraw.Draw(scene)
    for n in range(count):
        u = rng.uniform(-1, 1)
        px = int(x + width*u)
        lift = rng.random()**3 * rise * (1-.65*abs(u))
        py = int(y - lift + rng.uniform(-8, 7))
        r = rng.randint(3, 12) if lift < 17 else rng.randint(1, 5)
        tip = (px+int(u*r), py-rng.randint(r, 3*r))
        l, b, right = (px-r, py), (px, py+r//2), (px+r, py-3)
        draw.polygon([l, tip, right, b], rng.choice(("#3584a7", "#7ad9fb", "#d1f6ff")),
                     outline="#11273d" if r > 4 else None)
        draw.polygon([(px, py-1), tip, (px-r+1, py-1)], "#ecffff")


def paint(i: int) -> Image.Image:
    with Image.open(_CUT) as source:
        src = source.convert("RGBA")
    scene = Image.new("RGBA", src.size)
    rng = Random(531+i)

    def piece(points):
        mask = Image.new("L", src.size)
        ImageDraw.Draw(mask).polygon(points, 255)
        layer = Image.new("RGBA", src.size)
        layer.paste(src, mask=mask)
        return layer

    gem = src.crop((307, 9, 340, 108))
    if i == 5:
        _powder(scene, rng, 254, 405, 194, 194, 420)
        for x, y, angle, size in [(123, 319, 49, .36), (189, 260, 18, .31),
                                  (328, 302, -39, .48), (399, 374, -78, .6),
                                  (174, 386, 62, .69), (297, 391, -55, .49)]:
            _place(scene, gem, x, y, angle, size)
        ring = ImageDraw.Draw(scene)
        for w, h in [(89, 17), (62, 11)]:
            box = (254-w, 277-h, 254+w, 277+h)
            ring.arc(box, 10, 163, "#ebffff", 4)
            ring.arc(box, 188, 350, "#77ddff", 3)
        _place(scene, gem, 254, 274, 8, 1.56)
        ring.polygon([(250, 222), (254, 190), (258, 222), (279, 226),
                      (258, 229), (254, 248), (251, 229), (230, 226)], "white")
        return scene

    # Rebuild the section obscured by the gauntlet from the shaft below it.
    rod = Image.new("RGBA", src.size)
    rod.alpha_composite(piece([(396, 43), (496, 43), (496, 200), (432, 200),
                               (429, 230), (412, 230), (407, 195), (385, 180),
                               (385, 135), (400, 136), (394, 100)]))
    rod.paste(src.crop((410, 276, 427, 337)), (412, 225))
    rod.paste(src.crop((410, 278, 427, 408)), (410, 278))
    rod = rod.rotate((-10, 4, 4, 4, 4)[i], Image.Resampling.BICUBIC,
                     center=(417, 405), translate=((-34, 28, 28, 28, 28)[i], -34 if not i else 6))
    scene.alpha_composite(rod)

    # The planted boots stay put as the torso bows over the buckling knees.
    body = piece([(75, 139), (226, 110), (251, 110), (275, 121), (343, 112),
                  (346, 136), (384, 122), (386, 210), (360, 223), (364, 252),
                  (390, 262), (386, 307), (406, 367), (395, 356), (400, 380),
                  (371, 352), (365, 381), (349, 360), (338, 377), (324, 353),
                  (296, 389), (304, 364), (273, 390), (283, 354), (242, 387),
                  (253, 349), (231, 364), (222, 350), (166, 403), (176, 367),
                  (132, 391), (169, 365), (175, 346), (126, 354), (73, 380),
                  (101, 336), (139, 315), (81, 309)])
    hand = piece([(355, 221), (370, 207), (395, 211), (409, 230), (438, 234),
                  (438, 279), (404, 275), (370, 252), (356, 248)])
    boots = piece([(190, 315), (327, 301), (352, 341), (350, 373), (388, 405),
                   (251, 430), (175, 430), (183, 398), (204, 375)])
    scene.alpha_composite(boots, (0, -3))
    if i == 4:
        ImageDraw.Draw(body).polygon([(0, 0), (210, 0), (208, 153), (179, 221),
                                      (217, 197), (185, 256), (224, 237),
                                      (201, 302), (258, 274), (225, 350),
                                      (215, 431), (0, 431)], 0)
    hand = hand.rotate((-57, -67, -78, -85, -103)[i], Image.Resampling.BICUBIC,
                       center=(364, 226))
    upper = Image.alpha_composite(hand, body)
    turn = (7, 0, -7, -17, -31)[i]
    shift = ((-20, 4), (-16, 14), (-16, 21), (-25, 42), (-34, 67))[i]
    upper = upper.rotate(turn, Image.Resampling.BICUBIC, center=(289, 241), translate=shift)
    if i >= 3:
        ImageDraw.Draw(upper).polygon([(0, 412), (209, 407), (232, 419), (259, 396),
                                       (268, 416), (299, 399), (309, 416), (341, 391),
                                       (366, 409), (509, 393), (509, 432), (0, 432)], 0)
    scene.alpha_composite(upper)
    crown = piece([(228, 6), (399, 6), (399, 97), (354, 125), (329, 107),
                   (281, 117), (269, 108), (222, 94)])
    if i >= 3:
        shade = ImageOps.colorize(ImageOps.grayscale(crown), "#060e1c", "#677892")
        shade.putalpha(crown.getchannel("A"))
        crown = shade
    if i < 4:
        _place(scene, crown, (253, 272, 295, 319)[i], (61, 76, 87, 121)[i], turn)
    else:
        for x, y, angle in [(190, 316, 47), (303, 206, -31), (394, 265, -68)]:
            _place(scene, crown.crop((307, 9, 340, 108)), x, y, angle, .76)

    # Diamonds bank upwards, lock in place for K3–K4, then fall point first.
    path = (
        ((92, 283, -56), (154, 328, 68), (444, 302, -52)),
        ((87, 213, -27), (140, 292, 31), (400, 149, -18)),
        ((95, 150, 8), (118, 255, 8), (389, 93, 8)),
        ((95, 150, 8), (118, 255, 8), (389, 93, 8)),
        ((96, 327, 23), (138, 371, 48), (401, 320, -19)),
    )
    for x, y, angle in path[i]:
        _place(scene, gem, x, y, angle, .84)
    scene = _ink(scene)
    if i:
        _powder(scene, rng, 445, 407, 44, 88 if i == 1 else 26, 53)
    if i == 4:
        _powder(scene, rng, 160, 399, 117, 125, 215)
        _powder(scene, rng, 268, 410, 132, 71, 139)
    return scene
