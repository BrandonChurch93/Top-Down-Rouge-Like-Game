"""Upright Frostpeak arena ice, anchored at the foot of the drift."""

from PIL import Image, ImageDraw


# Back to front: root x, crown x, crown y, half breadth.
_RIDGES = (
    ((33,40,17,8), (12,4,29,7), (22,18,3,11), (31,34,36,6)),
    ((16,9,12,8), (34,44,32,7), (27,32,7,10), (15,19,31,7)),
    ((25,21,16,10), (11,4,36,6), (34,38,4,8), (22,17,26,9)),
    ((32,42,22,7), (22,26,11,9), (13,8,5,8), (29,35,32,8)),
    ((13,5,21,7), (35,41,14,8), (24,27,2,10), (15,11,39,7)),
    ((29,23,9,10), (11,7,30,7), (35,43,24,7), (19,14,15,9)),
    ((16,14,17,9), (32,35,5,10), (11,4,32,6), (24,22,29,8)),
    ((34,43,29,8), (22,18,4,10), (12,9,19,7), (29,34,17,8)),
    ((27,31,8,6), (13,10,2,8), (21,22,10,5)),
    ((11,6,9,6), (24,27,2,9), (16,13,7,6)),
    ((25,30,6,6), (17,16,3,8), (9,6,11,5)),
)


def paint(i: int) -> Image.Image:
    broken = i >= 8
    w, h = (40, 22) if broken else (48, 64)
    scale = 4
    canvas = Image.new("RGBA", (w * scale, h * scale))
    draw = ImageDraw.Draw(canvas)
    ink = "#091524"

    def poly(color, *points, edge=0):
        path = [(round(x * scale), round(y * scale)) for x, y in points]
        draw.polygon(path, color)
        if edge:
            draw.line(path + path[:1], ink, round(edge * scale), joint="curve")

    def drift(x, y, r, rise):
        a, b = (x-r, y), (x+r, y-1)
        c, d = (x-r*.53, y-rise*.77), (x+r*.19, y-rise)
        e = (x+r*.71, y-rise*.66)
        poly("#536f98", a, c, d, e, b, (x+r*.44, y+1), (x-r*.5, y+1), edge=1.4)
        poly("#b8d1ed", a, c, d, e, (x+r*.4, y-1), (x, y-2))
        poly("#f6fbff", c, d, e, (x+r*.2, y-rise*.64), (x-r*.3, y-rise*.39))

    drift(w/2, h-3, w/2-1, 7)
    for n, (root, tip, top, r) in enumerate(_RIDGES[i]):
        base = h-6+n
        height = base-top
        # Follow each leaning shaft so inclusions run with the grain.
        def at(u, v):
            return tip + (root-tip)*v + u*r, top + height*v

        left, right = at(-1, .94), at(1, .91)
        foot = at(.18, 1)
        if broken:
            peak, a, b = at(.28, 0), at(-.79, .14), at(.79, .23)
        else:
            peak = at(0, 0)
            a = at(-.65, .16 + .06*((i+n) % 3))
            b = at(.66, .26 - .06*((i+n) % 3))
        seam = at(-.28 + .17*((i+n) % 4), .34)
        knee = at(.25, .72)
        poly("#19395c", peak, b, right, foot, left, a, edge=2.4 if not broken else 1.8)
        poly("#569eba", a, seam, knee, foot, left)
        poly("#a1e9f1", a, peak, seam, at(-.84, .73))
        poly("#3d81a8", seam, b, right, knee)
        poly("#215373", b, at(.66, .66), right, at(.44, .79))
        poly("#60cbd9", seam, at(.53, .35), knee)
        poly("#326388", left, at(-.49, .58), foot)
        poly("#77cfdf", left, at(-.19, .63), at(-.48, .91))
        poly("#c4f7fc", peak, b, seam, a)
        poly("#f6ffff", peak, seam, a)
        poly("#edffff", a, at(-.52, .31), at(-.87, .67))
        if not broken:
            poly("#edffff", seam, at(.15, .42), knee)
            poly("#b4faff", b, at(.63, .39), at(.81, .6))
            poly("#183959", at(-.87, .59), at(-.23, .5), at(-.4, .55), at(.23, .47),
                 at(-.52, .59), at(-.39, .55))
            poly("#d9ffff", at(-.87, .59), at(-.45, .56), at(-.83, .63))
            if n == i % 3:
                x, y = a
                poly("#ffffff", (x, y-4), (x+.7, y-.6), (x+3, y), (x+.6, y+.6),
                     (x, y+4), (x-.6, y+.7), (x-3, y), (x-.7, y-.6))
    drift(8+i%4, h-4, 7+i%4, 4+i%5)
    drift(w-10, h-4, 9, 8-i%4)
    drift(w/2 + (i*3)%9-4, h-2, 8+i%4, 4+i%3)
    result = canvas.resize((w, h), Image.Resampling.LANCZOS)
    # Broken, cool brush flecks inside the facets, never over the ink.
    pixels = result.load()
    for y in range(h):
        for x in range(w):
            red, green, blue, alpha = pixels[x, y]
            if alpha > 230 and 65 < green < 234:
                grain = (x*173 + y*97 + x*y*29 + i*13) % 43 - 21
                pixels[x, y] = red+grain, green+grain, blue+grain//2, alpha
    return result
