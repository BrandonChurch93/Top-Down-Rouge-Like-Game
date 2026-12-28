"""Wind-carved sheets of ochre and grit for the Scorched Wastes ring."""

from math import hypot, sin, pi
from random import Random

from PIL import Image, ImageDraw, ImageFilter


def paint(i: int) -> Image.Image:
    rng = Random(45172 + i * 103)
    broken = i >= 8
    w, h = (40, 22) if broken else (48, 64)
    scale = 4
    layer = Image.new("RGBA", (w * scale, h * scale))
    brush = ImageDraw.Draw(layer)
    ink = "#21141b"
    sand = ["#492737", "#733c2b", "#a45527", "#cc7b36",
            "#eaa147", "#ffd479", "#fff2c0"]

    def dot(x, y, radius, color):
        brush.ellipse(tuple(round(t * scale) for t in
                            (x-radius, y-radius, x+radius, y+radius)), color)

    def sweep(path, width, shade=0):
        # Build two shores along a Bezier. Fibers run parallel to the curl,
        # with a narrow hot lip on the outside and a shaded undercut.
        spine = []
        for k in range(49):
            t = k / 48
            pts = path
            while len(pts) > 1:
                pts = [(x+(u-x)*t, y+(v-y)*t)
                       for (x, y), (u, v) in zip(pts, pts[1:])]
            spine.append(pts[0])
        ribs = []
        for k, (x, y) in enumerate(spine):
            a, b = spine[max(0, k-1)]
            c, d = spine[min(48, k+1)]
            radius = width * sin(pi*k/48)**.68 * (1.18-.009*k)
            f = radius / max(.001, hypot(c-a, d-b))
            ribs.append((x, y, (d-b)*f, (a-c)*f))

        def thread(k, offset):
            x, y, dx, dy = ribs[k]
            return round(scale*(x+dx*offset)), round(scale*(y+dy*offset))

        for band in range(28):
            edge = band/14 - 1
            level = (0, 1, 2, 3, 4, 5, 6, 4)[band*8//28]
            color = sand[max(0, min(6, level+shade))]
            brush.polygon([thread(k, edge) for k in range(49)] +
                          [thread(k, edge+.095) for k in range(48,-1,-1)], color)
        for _ in range(round(width*10)):
            k = rng.randrange(4, 46)
            offset = rng.uniform(-1.14, 1.14)
            brush.line([thread(l, offset) for l in range(k, min(49,k+rng.randint(2,7)))],
                       rng.choice(sand[1:]), rng.randint(1, 3))

    if not broken:
        crest = (7, 16, 4, 11, 18, 6, 13, 8)[i]
        lean = (0, -6, 5, 2, -3, 4, -4, 1)[i]
        sweep([(4,59), (46,46), (0,crest+9), (44,crest)], 9, -1)
        if i in (1, 4, 6):
            sweep([(44,58), (7,47), (3,crest+8), (46,crest-3)], 8)
            sweep([(34,54), (46,crest+1), (10,crest+4), (23,crest+18)], 5)
        else:
            sweep([(41,58), (44,33), (-6,34), (17+lean,crest-5),
                   (45,crest+1), (39,crest+16), (30,crest+11)], 8)
        sweep([(5,51), (34,42), (44,24+lean), (21,21+lean)], 5, -1)
        sweep([(2,60), (44,44), (3,29+lean), (6,18+lean)], 7)
        sweep([(12,60), (53,41), (27,35), (47,22+lean)], 4)
        if i % 2:
            sweep([(1,40), (10,47), (25,36), (46,34)], 2.6)
        else:
            sweep([(4,33), (20,30), (14,11), (34,3+crest)], 2.1)

    # A broad, grounded drift keeps the wall joined at 70% pitch.
    mid = w/2
    bump = rng.uniform(-5, 5)
    sweep([(1,h-4), (mid+bump,h-17), (w-1,h-5)], 5.5, -1)
    lip = (17, 10, 15)[i-8] if broken else (20, 12, 15, 23)[i % 4]
    sweep([(2,h-3), (mid+8,h-6), (mid+bump,h-lip), (w-2,h-lip)], 3.6)
    sweep([(1,h-5), (mid-2,h-1), (w-1,h-9)], 2.6)
    for _ in range(60):
        x = rng.uniform(2, w-2)
        y = rng.uniform(h-7, h-1.6)
        size = rng.uniform(.15, .92)
        dot(x, y, size, rng.choice(sand[:3]))
        dot(x-.12, y-.38, size*.68, rng.choice(sand[3:]))

    for _ in range(27 if broken else 110):
        x, y = rng.uniform(1.5,w-1.5), rng.uniform(2,h-5)
        if not broken and y < crest-4:
            continue
        dot(x, y, rng.uniform(.12,.61), rng.choice(sand[2:]))
    rim = Image.new("RGBA", layer.size, ink)
    rim.putalpha(layer.getchannel("A").filter(ImageFilter.MaxFilter(9)))
    rim.alpha_composite(layer)
    return rim.resize((w,h), Image.Resampling.LANCZOS)
