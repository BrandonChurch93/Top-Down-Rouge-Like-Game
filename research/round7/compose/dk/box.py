"""dk.box: box arithmetic in pt. Every result is rounded to half a pt. A split (across, down, grid) rounds each
cell inward, so a gap between two cells is never smaller than the gap asked for.

    b = Box(16, 60, 361, 758)
    head, rest = b.cut_top(48, gap=8)        # a strip off the top, and what is left under the gap
    a, c = rest.across([120, None], gap=8)   # 120 pt, then the rest (None shares what is left)
    cells = rest.grid(cols=2, cell_h=96, gap=8, n=18)   # as many rows as 18 cells need (may be taller than rest)
    mid = b.centre(300, 200)
"""
import math
from dataclasses import dataclass


def r05(v):
    """Round to half a pt."""
    return round(v * 2) / 2


def _cells(start, sizes, gap):
    """(start, size) of each cell on the half pt grid, each rounded inward so no gap shrinks."""
    out = []; p = start
    for s in sizes:
        a = math.ceil(p * 2 - 1e-6) / 2; b = math.floor((p + s) * 2 + 1e-6) / 2
        out.append((a, max(0.0, b - a))); p += s + gap
    return out


class Fr:
    """A share of the room that is left: across([Fr(2), Fr(1)]) gives two thirds and one third."""
    def __init__(self, n=1.0): self.n = float(n)


def _parts(total, parts, gap):
    """Sizes for a list of parts: a number is a fixed size in pt, None is one share, Fr(n) is n shares."""
    if isinstance(parts, int): parts = [None] * parts
    fixed = sum(p for p in parts if isinstance(p, (int, float)))
    shares = sum(1.0 if p is None else p.n for p in parts if not isinstance(p, (int, float)))
    left = total - fixed - gap * (len(parts) - 1)
    if left < -0.01: raise ValueError(f'parts need {fixed + gap*(len(parts)-1):g} pt but the box has {total:g} pt')
    return [p if isinstance(p, (int, float)) else left * (1.0 if p is None else p.n) / shares for p in parts]


@dataclass(frozen=True)
class Box:
    x: float
    y: float
    w: float
    h: float

    def __post_init__(self):
        for k in ('x', 'y', 'w', 'h'): object.__setattr__(self, k, r05(getattr(self, k)))
        if self.w < 0 or self.h < 0: raise ValueError(f'a box cannot have a size under zero: {self.list()}')

    # ---- edges
    @property
    def x1(self): return self.x + self.w
    @property
    def y1(self): return self.y + self.h
    @property
    def cx(self): return self.x + self.w / 2
    @property
    def cy(self): return self.y + self.h / 2
    def list(self): return [self.x, self.y, self.w, self.h]
    def __iter__(self): return iter(self.list())

    @staticmethod
    def ltrb(x0, y0, x1, y1): return Box(x0, y0, x1 - x0, y1 - y0)

    # ---- make a box from this one
    def inset(self, *d):
        """inset(8): every side. inset(8, 4): left and right 8, top and bottom 4. inset(l, t, r, b)."""
        l, t, r, b = (d[0],) * 4 if len(d) == 1 else (d[0], d[1], d[0], d[1]) if len(d) == 2 else d
        return Box(self.x + l, self.y + t, self.w - l - r, self.h - t - b)
    def outset(self, *d): return self.inset(*[-v for v in d])
    def move(self, dx=0, dy=0): return Box(self.x + dx, self.y + dy, self.w, self.h)
    def top(self, h): return Box(self.x, self.y, self.w, h)
    def bottom(self, h): return Box(self.x, self.y1 - h, self.w, h)
    def left(self, w): return Box(self.x, self.y, w, self.h)
    def right(self, w): return Box(self.x1 - w, self.y, w, self.h)
    def centre(self, w=None, h=None):
        """A box of w by h centred in this one. Leave one out to keep this box's size that way."""
        w = self.w if w is None else w; h = self.h if h is None else h
        return Box(self.x + (self.w - w) / 2, self.y + (self.h - h) / 2, w, h)
    def rel(self, origin):
        """This box measured from another box's upper left corner (for children of a clip)."""
        return Box(self.x - origin.x, self.y - origin.y, self.w, self.h)

    # ---- cut a strip off, get (strip, rest)
    def cut_top(self, h, gap=0): return self.top(h), Box(self.x, self.y + h + gap, self.w, max(0, self.h - h - gap))
    def cut_bottom(self, h, gap=0): return self.bottom(h), Box(self.x, self.y, self.w, max(0, self.h - h - gap))
    def cut_left(self, w, gap=0): return self.left(w), Box(self.x + w + gap, self.y, max(0, self.w - w - gap), self.h)
    def cut_right(self, w, gap=0): return self.right(w), Box(self.x, self.y, max(0, self.w - w - gap), self.h)

    # ---- split
    def across(self, parts, gap=0):
        """Split left to right. parts: a count, or a list where a number is pt, None one share, Fr(n) n shares."""
        return [Box(x, self.y, w, self.h) for x, w in _cells(self.x, _parts(self.w, parts, gap), gap)]
    def down(self, parts, gap=0):
        """Split top to bottom. parts as in across."""
        return [Box(self.x, y, self.w, h) for y, h in _cells(self.y, _parts(self.h, parts, gap), gap)]
    def grid(self, cols, rows=None, gap=0, cell_h=None, n=None):
        """Cells left to right, then down. Give rows (cells share the height) or cell_h (the grid is as tall as it
        needs; with n it makes just n cells). Returns a flat list."""
        cw = (self.w - gap * (cols - 1)) / cols
        if cell_h is None:
            if rows is None: raise ValueError('grid needs rows or cell_h')
            cell_h = (self.h - gap * (rows - 1)) / rows
        if n is None:
            if rows is None: rows = int((self.h + gap) // (cell_h + gap))
            n = cols * rows
        xs = _cells(self.x, [cw] * cols, gap); ys = _cells(self.y, [cell_h] * ((n + cols - 1) // cols), gap)
        return [Box(xs[i % cols][0], ys[i // cols][0], xs[i % cols][1], ys[i // cols][1]) for i in range(n)]

    # ---- tests
    def contains(self, o, tol=0.01):
        return o.x >= self.x - tol and o.y >= self.y - tol and o.x1 <= self.x1 + tol and o.y1 <= self.y1 + tol
    def gap_to(self, o):
        """The clear space between two boxes in pt (under zero: they overlap)."""
        return max(max(o.x - self.x1, self.x - o.x1), max(o.y - self.y1, self.y - o.y1))


def stack_h(heights, gap=0):
    """The height a column of these heights needs."""
    return sum(heights) + gap * (max(0, len(heights) - 1))


def union(boxes):
    boxes = list(boxes)
    x0 = min(b.x for b in boxes); y0 = min(b.y for b in boxes); x1 = max(b.x1 for b in boxes); y1 = max(b.y1 for b in boxes)
    return Box(x0, y0, x1 - x0, y1 - y0)
