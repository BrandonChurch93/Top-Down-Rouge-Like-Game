"""Blackwood Weald: upright, overlapping blackthorn hedge and snapped roots."""

from math import hypot
from random import Random

from PIL import Image, ImageDraw


_INK = "#06070e"
_SCALE = 6
# Bent leaders, with a separate high fork for each section of the wall.
_LEADERS = (
    ((14, 59), (19, 46), (31, 38), (30, 23), (20, 14), (22, 2)),
    ((34, 58), (29, 45), (16, 33), (14, 21), (26, 12), (33, 4)),
    ((13, 58), (28, 46), (25, 34), (13, 26), (10, 13), (16, 4)),
    ((21, 59), (15, 45), (27, 36), (35, 23), (31, 13), (22, 7)),
    ((34, 60), (20, 48), (18, 36), (30, 26), (32, 12), (27, 1)),
    ((16, 60), (29, 48), (34, 37), (23, 25), (21, 17), (11, 8)),
    ((28, 59), (33, 47), (20, 36), (16, 24), (23, 11), (20, 4)),
    ((18, 59), (19, 46), (31, 35), (29, 26), (37, 15), (40, 5)),
)


def paint(i: int) -> Image.Image:
    """Paint a bottom-centred clump at its final pixel size."""
    if not 0 <= i <= 10:
        raise ValueError("Blackwood arena index must be 0..10")
    broken = i >= 8
    w, h = (40, 22) if broken else (48, 64)
    rng = Random(2187 + i * 97)
    art = Image.new("RGBA", (w * _SCALE, h * _SCALE))
    pen = ImageDraw.Draw(art)

    def polygon(points, colour):
        pen.polygon([(round(x * _SCALE), round(y * _SCALE)) for x, y in points], colour)

    def branch(path, width, *, back=False, spikes=True, stump=False):
        # A ribbon with unequal bevels: dark heartwood, warm grain, cold sky edge.
        knots = [path[0]]
        for j, (a, b) in enumerate(zip(path, path[1:])):
            prev = path[max(0, j-1)]
            after = path[min(len(path)-1, j+2)]
            knots.append(tuple((9*(a[k]+b[k])-prev[k]-after[k])/16 + rng.uniform(-.7, .7)
                               for k in (0, 1)))
            knots.append(b)
        path = knots
        rows = []
        for j, (x, y) in enumerate(path):
            ax, ay = path[max(0, j - 1)]
            bx, by = path[min(len(path) - 1, j + 1)]
            length = max(.01, hypot(bx - ax, by - ay))
            t = j / (len(path) - 1)
            r = width * (1 - (.32 if stump else 1) * t ** 1.6)
            rows.append((x, y, (by - ay) / length, (ax - bx) / length, r))

        def side(row, factor, extra=0):
            x, y, u, v, r = row
            offset = r * factor + extra
            return x + offset * u, y + offset * v

        if spikes:
            for j, row in enumerate(rows[1:-1], 1):
                if j % 2 and rng.random() < .77:
                    continue
                x, y, u, v, r = row
                sign = -1 if (j // 2 + i) % 2 else 1
                length = rng.uniform(4.8, 8.6) + r
                tip = (min(w - .6, max(.6, x + sign * u * length - v * 4)),
                       max(.6, min(h - 2, y + sign * v * length + u * 4)))
                heel = (x + u * sign * r * .7 + v * 3, y + v * sign * r * .7 - u * 3)
                bend = (x + sign * u * length * .57, y + sign * v * length * .57)
                polygon([heel, bend, tip, (x - v * 3, y + u * 3), (x, y)], _INK)
                polygon([(x, y), bend, tip], "#29334a" if back else "#554953")
                polygon([bend, tip, (bend[0] - .6, bend[1] + .85)], "#7d96b8")

        def stripe(lo, hi, colour, rim=0):
            polygon([side(row, lo, rim) for row in rows] +
                    [side(row, hi, -rim) for row in reversed(rows)], colour)

        stripe(-1, 1, _INK, -.8)
        stripe(-.84, .94, "#10121f" if back else "#191624")
        stripe(-.22, .82, "#212231" if back else "#392e32")
        stripe(.46, .91, "#343f58" if back else "#506382")
        for a, b in zip(rows, rows[1:]):
            if back:
                continue
            # Broken slivers of reflected light follow the twist in the bark.
            polygon([side(a, .82), side(a, .57), side(b, .9)],
                    rng.choice(("#829bc1", "#6e83a8", "#afc5de")))
            polygon([side(a, -.32), side(a, -.08), side(b, .34)], "#120f19")
            polygon([side(a, .08), side(a, .32), side(b, .45)],
                    rng.choice(("#83674e", "#564448", "#685649")))
            if a[4] > 1.6 and rng.random() < .52:
                x, y = side(a, .46)
                for _ in range(6):
                    u, v = x + rng.uniform(-2, 2), y + rng.uniform(-1.5, 1.5)
                    polygon([(u-1, v+.5), (u, v-.9), (u+.85, v)],
                            rng.choice(("#2b2920", "#646334", "#b69965", "#7a814d")))
        if stump:
            x, y, _, _, r = rows[-1]
            polygon([(x-r, y+.1), (x-r*.65, y-2.7), (x, y-.9),
                     (x+r*.63, y-3.8), (x+r, y), (x, y+1.2)], _INK)
            polygon([(x-r*.7, y), (x-r*.55, y-1.7), (x, y-.4),
                     (x+r*.5, y-2.4), (x+r*.68, y), (x, y+.55)], "#c7a477")

    if broken:
        for x, top in enumerate(((8, 12, 6), (12, 5, 10), (6, 9, 13))[i - 8]):
            root = 9 + 11 * x
            lean = rng.choice((-5, -3, 4))
            branch([(root, 19), (root - lean * .4, 14), (root + lean, top)],
                   3.3, spikes=False, stump=True)
        branch([(1, 16), (11, 13), (21, 17), (31, 11), (39, 9)], 2.4)
    else:
        leader = _LEADERS[i]
        for x, direction in ((9, 1), (38, -1)):
            branch([(x, 59), (x + direction * 9, 43), (x, 33),
                    (x + direction * rng.randrange(3, 10), 23),
                    (x - direction * 6, rng.randrange(9, 22))], 3.6, back=True)
        branch([(1, 49), (10, rng.randrange(33, 44)), (22, 32), (34, 39), (47, 29 + i % 5)], 3)
        branch(leader, 5.1)
        side = 1 if leader[-2][0] < 25 else -1
        fork = leader[2]
        branch([fork, (24 + side * 12, 30), (24 + side * 17, 19),
                (24 + side * 10, 8 + i % 7)], 2.9)
        sweep = [(46, 56), (35, rng.randrange(42, 51)), (22, 42 + i % 6),
                 (rng.randrange(6, 16), 39), (5, 32), (1, 19 + i * 7 % 13)]
        branch([(48-x, y) for x, y in sweep] if i in (1, 4, 5) else sweep, 4.1)
        branch([(3, 55), (12, 49), (25, rng.randrange(42, 54)), (37, 40), (47, 43)], 2.8)

    # Low intertwined roots carry the join across the next section's foot.
    branch([(w-1, h-5), (w*.72, h-8), (w*.49, h-5), (9, h-8), (0, h-5)],
           3.6, spikes=False)
    branch([(2, h-4), (12, h-5), (w*.56, h-2.5), (w-3, h-6)], 2.4, spikes=False)
    for x in (6, w // 2, w-7):
        for direction in (-1, 1):
            length = rng.uniform(5, 10 if broken else 14)
            reach = rng.uniform(4, 10)
            def frond(t):
                return x + direction * reach * t, h - 2 - length * t * (1.7 - .8 * t)
            polygon([frond(0), frond(.5), frond(1), (frond(.5)[0], frond(.5)[1]+1)], "#525631")
            for k in range(1, 6):
                t = k / 6
                u, v = frond(t)
                size = 3.9 - t * 2.7
                for s in (-1, 1):
                    point = u + direction * (1 + s * size), v - 1.4 + s * size * .56
                    polygon([(u, v+1), point, frond(t+.19)], "#111a18")
                    polygon([(u, v), point, frond(t+.13)],
                            rng.choice(("#527052", "#6e8049", "#839269", "#425e48")))
    return art.resize((w, h), Image.Resampling.LANCZOS)
