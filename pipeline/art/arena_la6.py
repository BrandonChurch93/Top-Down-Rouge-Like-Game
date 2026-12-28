"""Ashen Citadel: upright spear rail and its shattered footings."""

from random import Random

from PIL import Image, ImageDraw, ImageFilter


_CROWNS = (
    (15, 2, 12), (5, 15, 10), (13, 9, 3), (10, 4, 18),
    (16, 7, 12), (3, 11, 17), (17, 13, 5), (9, 2, 16),
)


def paint(i: int) -> Image.Image:
    if not 0 <= i <= 10:
        raise ValueError(i)
    broken = i >= 8
    w, h = (40, 22) if broken else (48, 64)
    rng = Random(6131 + i)
    jitter = rng.uniform
    scale = 5
    art = Image.new("RGBA", (w * scale, h * scale))
    brush = ImageDraw.Draw(art)
    ink = "#100d10"

    def points(path):
        return [(round(x * scale), round(y * scale)) for x, y in path]

    def line(c, path, width=.6):
        brush.line(points(path), c, round(width * scale), joint="curve")

    def panel(c, path, rim=0):
        brush.polygon(points(path), c)
        if rim:
            line(ink, path + path[:1], rim)

    def rail(x, y, length, depth, tilt=0):
        def p(u, v):
            return x + u, y + v + tilt * u / length

        panel("#49302a", [p(0, 1), p(1, 0), p(length-1, 0), p(length, 1),
                          p(length, depth), p(0, depth)], 1.4)
        line("#b88b68", [p(1, 1), p(length-1, 1)], 1)
        line("#251b1c", [p(1, depth-1), p(length-1, depth-1)], 1.3)
        for _ in range(int(length)):
            u, v = jitter(1, length-2), jitter(1, depth-1)
            line(rng.choice(("#302024", "#85503a", "#68392b")), [p(u, v), p(u+1, v-.4)])
        for u in range(4, length-1, 10):
            a, b = p(u, depth/2)
            panel("#966449", [(a-1.5, b), (a, b-1.6), (a+1.5, b), (a, b+1.6)], .9)
            line("#ffdc9e", [(a-.65, b), (a, b-.8)], .7)

    def spear(x, y, bend):
        tip = x + bend, y
        left, right = (x-5, y+12), (x+5, y+12)
        heel = x, y+17
        hub = x-.5, y+10
        panel("#332b2b", [(x-2.8, y+11), (x+2.7, y+11), (x+3, 59), (x-3, 59)], 1.5)
        line("#886b57", [(x-1.7, y+14), (x-1.8, 52)], .9)
        line("#190f13", [(x+.6, y+14), (x+1.2, 55)], 1.6)
        line("#ba4c20", [(x+1.9, 43), (x+2, 55)], .9)
        panel("#231e22", [tip, left, heel, right])
        panel("#86766c", [tip, left, hub])
        panel("#564949", [tip, hub, right])
        panel("#48372f", [left, heel, hub])
        panel("#26191a", [hub, heel, right])
        line("#e2c8a9", [left, tip, hub], .85)
        line("#bc6639", [heel, right], 1)
        line("#b2957e", [left, hub], .6)
        for _ in range(12):
            u, v = x+jitter(-2.8, 2.8), y+jitter(8, 12)
            line(rng.choice(("#32262a", "#aa8c72")), [(u, v), (u+.75, v-.45)])
        line(ink, [tip, left, heel, right, tip], 1.15)
        line(ink, [(tip[0], y-.8), tip], 1.1)
        rail(x-4, y+16, 8, 4, jitter(-.6, .6))

    if broken:
        # A fallen point peeks out above the clinker, facing away from the break.
        x, direction = ((35, -1), (3, 1), (19, 1))[i-8]
        tip = x, 1
        flank = x+direction*12, 3
        heel = x+direction*16, 11
        edge = x+direction*7, 12
        panel("#332a2c", [tip, flank, heel, edge])
        panel("#8b7568", [tip, flank, heel])
        line("#e0bb91", [tip, flank], 1.4)
        line("#e7b489", [tip, heel], .9)
        line(ink, [tip, flank, heel, edge, tip], 1.1)
        for x in (8, 19, 31):
            y = jitter(1, 10)
            u = x+jitter(-5, 5)
            panel("#443537", [(x-3, 17), (u-3, y), (u, y+3), (u+2, y+1), (x+3, 17)], 1.3)
            line("#dfa070", [(u-2, y+2), (u, y+4), (u+2, y+2)])
        rail(2, (4, 10, 6)[i-8], 25, 6, (7, -6, 3)[i-8])
    else:
        rail(1, 40, 46, 5)
        for x, y in zip((12, 23.5, 35), _CROWNS[i]):
            spear(x + jitter(-.6, .6), y, jitter(-2, 2))
        rail(1, 45, 46, 8, jitter(-1, 1))

    # Coal bed shows through the holes between individual basalt flakes.
    floor = h-2
    panel("#8c230f", [(2, floor-3), (6, floor-8), (w-7, floor-9),
                      (w-2, floor-3), (w-7, floor), (5, floor)], 1.4)
    for x in range(5, w-4, 3):
        y = floor-jitter(3, 8)
        line("#ff6611", [(x-1, y+2), (x, y), (x+3, y-1)], 2)
    for row in range(2):
        for x in range(5+row, w-2, 7):
            y = floor-5+row*5+jitter(-.6, .5)
            a, b = jitter(3, 5), jitter(4, 8)
            cap = x+jitter(-2, 1), y-b
            path = [(x-a, y-1), (x-a+.6, y-b*.72), cap, (x+a-.7, y-b*.67),
                    (x+a, y-1), (x+1, y+.6)]
            panel("#282023", path)
            panel(rng.choice(("#66564c", "#524340", "#786457")), path[1:4]+[(x, y-b*.46)])
            panel("#3f3331", [path[0], path[1], (x, y-b*.46), path[-1]])
            line("#b99271" if not row else "#e06832", path[1:3], .85)
            line(ink, path + path[:1], 1.1)

    heat = Image.new("L", art.size)
    sparks = ImageDraw.Draw(heat)
    for x in (rng.randint(6, 15), rng.randint(w-17, w-6)):
        y = floor-jitter(5, 9)
        sparks.ellipse(points([(x-4, y-4), (x+4, y+4)]), 160)
        d = rng.choice((-1, 1))
        seam = [(x-3*d, y+jitter(1, 4)), (x, y), (x+.7*d, y-2.4),
                (x+3*d, y-jitter(2, 5))]
        line("#9c2008", seam, 2.6)
        line("#ff5f04", seam, 1.6)
        line("#ffdc62", seam[1:3], .9)
        for _ in range(4):
            u, v = x+jitter(-4, 4), y-jitter(1, 6 if broken else 17)
            line("#ff8921", [(u, v), (u+.5, v-1)], .9)
    glow = heat.filter(ImageFilter.GaussianBlur(3 * scale))
    lit = Image.composite(Image.new("RGBA", art.size, "#ff4a03"), art, glow)
    lit.putalpha(art.getchannel("A"))
    return lit.resize((w, h), Image.Resampling.LANCZOS)
