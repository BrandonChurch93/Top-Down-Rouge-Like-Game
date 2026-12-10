"""KIT 71: THE TALL CHEST RIBBON, `section.strip.iron.tall`. Run by make.py (this folder), in both its ways.

THE ORDER (the lead, Dec 6, 2026, 10:17 AM MT): "EVERY CHEST RIBBON IS TOO LOW FOR A NAME WITH A TAIL ... THE FACE
GROWS, THE WORD DOES NOT SHRINK: a tall kind of the chest ribbon whose flat face holds capitals + tail + 2 clear
rows on both sides in the four windows at Text 100 and 150". His word of 10:42 AM MT on the first trial, whose rows
were laid in by a walk down and up again: "the grain mirrored in two bands ... if a mirror line can be found by the
eye there, lay the rows un-mirrored from another stretch of the same ribbon".

WHAT IS DONE TO THE KEPT RIBBON, and nothing else (`tall`). NOTHING IS GENERATED, PAINTED, BLENDED, STRETCHED OR
MIRRORED: every px of the tall picture is one px of the kept ribbon as the kit ships it (the row `of`, a file of
trim/trim.json), moved whole rows down and whole columns along. Pieces are joined along a CUT: of two pieces that
lie over each other, each px is taken from one of them, and the line between them is the one along which the two
differ least (`cut`: the least sum, over every pair of neighbours the line parts, of the difference of the two
pieces at both px; found whole, as the least cut of the px's own grid, scipy's maximum_flow). The steps:
  1. the ribbon with no studs (`bare`): at each end the field of another stretch of the ribbon, `far` columns
     nearer the middle and in its own rows, is laid over the stud and its shade;
  2. the upper and the lower half: the bare ribbon where it stood and the same `more` rows lower (`more`, the rows
     the tall picture has over the kept one). Between the ends they part at the picture's middle row; at each end
     (the side rim and its shade), in the rows where both have straight sides, along a cut;
  3. the middle: the bare ribbon of another stretch, `shift` columns further on and half of `more` lower, is laid
     over the parting, in two pieces that lie over each other at the middle column. It must lie in the rows `band`,
     which are more than `more`, so no px of the kept ribbon stands twice in one column of the two halves;
  4. the studs: the kept ribbon half of `more` lower gives each stud with its shade, laid on at its end.
So the head and the foot are the kept ribbon's own px where they stood (the foot lower by `more`), both studs stand
at the middle of the tall height with their shade, and the rows laid in are the field of another stretch.

WHAT IS HELD, in both ways of running (each a fault, exit 1): the file read is the one trim.json names; every px of
the tall picture is the px of the kept ribbon its map names, every piece moved by whole rows and columns and none
turned or mirrored (the map gives each px its own source, and each piece one move); the rows over the field and
under it are the kept ribbon's rows where they stood, the lower ones `more` lower; every column's solid px are the
kept ribbon's with rows of its straight sides between; the studs are the kept ribbon's, half of `more` lower, so as far from the middle
row as they stood; the
cuts' mean step (a px against its neighbour across a cut) is no more than SEAM times the mean step of the kept
field's own neighbours; and the bind's caps are the kept ribbon's. Reads no clock and no random number.
"""
import hashlib
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import breadth_first_order, maximum_flow

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
ROWS = HERE / 'ribbon.json'
TRIM = SRC / 'trim/trim.json'
# What no cut may part: a link of this weight (over any sum of differences of the picture's px).
HELD = 1 << 24
# A solid px; gold of a stud on the dark field: red well over blue, and light.
SOLID, STUD_RED_OVER_BLUE, STUD_LIGHT = 250, 40, 45
# The cuts' mean step may be this many times the mean step of the kept field's own neighbours.
SEAM = 1.5


def cut(a, b, free, held_a, held_b):
    """True where `b` is taken, of the px of `free`: the least cut between the px held to `a` and those held to `b`."""
    high, wide = free.shape
    near = ndimage.binary_dilation(free)
    ring_a, ring_b = near & held_a & ~free, near & held_b & ~free
    nodes = free | ring_a | ring_b
    index = -np.ones((high, wide), np.int64)
    n = int(nodes.sum())
    index[nodes] = np.arange(n)
    apart = np.abs(a.astype(np.int64) - b.astype(np.int64)).sum(-1)
    source, sink = n, n + 1
    rows, cols, caps = [], [], []
    for dy, dx in ((0, 1), (1, 0)):
        p, q = index[:high - dy, :wide - dx], index[dy:, dx:]
        ok = (p >= 0) & (q >= 0)
        w = (apart[:high - dy, :wide - dx] + apart[dy:, dx:] + 1)[ok]
        rows += [p[ok], q[ok]]; cols += [q[ok], p[ok]]; caps += [w, w]
    pa, pb = index[ring_a], index[ring_b]
    rows += [np.full(pa.size, source), pb]; cols += [pa, np.full(pb.size, sink)]; caps += [np.full(pa.size, HELD), np.full(pb.size, HELD)]
    graph = csr_matrix((np.concatenate(caps).astype(np.int32), (np.concatenate(rows), np.concatenate(cols))), shape=(n + 2, n + 2))
    flow = maximum_flow(graph, source, sink)
    left = graph - flow.flow
    left.data = np.maximum(left.data, 0)
    left.eliminate_zeros()
    side_a = np.zeros(n + 2, bool)
    side_a[breadth_first_order(left, source, directed=True, return_predecessors=False)] = True
    take = np.zeros((high, wide), bool)
    take[free] = ~side_a[index[free]]
    return take


def moved(m, down, along, high):
    """The map `m` (the row and the column of the kept ribbon's px, for every px) laid `down` rows lower and read
    `along` columns further on, on a picture `high` px high: -1 where it gives no px."""
    rows, wide = m.shape[1:]
    out = -np.ones((2, high, wide), np.int32)
    ys, xs = np.broadcast_arrays(np.arange(high)[:, None] - down, np.arange(wide)[None, :] + along)
    ok = (ys >= 0) & (ys < rows) & (xs >= 0) & (xs < wide)
    out[:, ok] = m[:, ys[ok], xs[ok]]
    return out


def px(kept, m):
    out = np.zeros(m.shape[1:] + (kept.shape[2],), np.uint8)
    ok = m[0] >= 0
    out[ok] = kept[m[0][ok], m[1][ok]]
    return out


def laid(kept, under, piece, region, must):
    """`under` with `piece` laid on it inside `region`: the piece where `must`, `under` outside the region, the cut between."""
    if (must & ~region).any(): raise SystemExit('tall: a piece must lie outside its own region')
    take = cut(px(kept, under), px(kept, piece), region & ~must, ~region, must) | must
    if (piece[0][take] < 0).any(): raise SystemExit('tall: a piece is taken where it gives no px')
    out = under.copy()
    out[:, take] = piece[:, take]
    return out


def studs_two(a):
    """The two studs of a ribbon with one at each end: the gold things that stand free in the dark field."""
    a = a.astype(int)
    high = a.shape[0]
    gold = (a[..., 3] > SOLID) & (a[..., 0] - a[..., 2] > STUD_RED_OVER_BLUE) & (a[..., :3].sum(2) / 3 > STUD_LIGHT)
    labels, _ = ndimage.label(gold)
    found = []
    for ys, xs in ndimage.find_objects(labels):
        w, h = xs.stop - xs.start, ys.stop - ys.start
        if w < high / 2 and h < high / 2 and w > high / 6 and h > high / 6 and w > 2 * h / 3 and h > 2 * w / 3 and high / 3 < (ys.start + ys.stop) / 2 < 2 * high / 3:
            found.append([int(xs.start) - 1, int(ys.start) - 1, w + 2, h + 2])
    if len(found) != 2: raise SystemExit(f'tall: the ribbon shows {len(found)} free studs, not two')
    return sorted(found)


def box(shape, x0, y0, x1, y1):
    m = np.zeros(shape, bool)
    m[max(y0, 0):max(y1, 0), max(x0, 0):max(x1, 0)] = True
    return m


def tall(kept, row):
    """The map of the tall ribbon (see the head of this file): for every px the row and the column of the kept ribbon's px."""
    rows, wide = kept.shape[:2]
    high = row['high']
    more = high - rows
    if more <= 0 or more % 2: raise SystemExit(f'tall: {more} rows more are no even number of rows from 2')
    half = more // 2
    inside, (top, foot), (side0, side1), ends = row['inside'], row['field'], row['sides'], row['ends']
    near, over, toward, under = row['shade']
    reach, far, shift, lap, (band0, band1) = row['reach'], row['far'], row['shift'], row['lap'], row['band']
    if band1 - band0 + 1 <= more: raise SystemExit('tall: the middle\'s band is not more rows than are laid in')
    found = studs_two(kept)
    own = np.stack(np.meshgrid(np.arange(rows), np.arange(wide), indexing='ij')).astype(np.int32)
    is_left = lambda b: b[0] < wide / 2
    def about(b, shape, down):
        """A stud's end of the field, and the stud's box with its shade, `down` rows lower."""
        region = box(shape, inside, top + down, b[0] + b[2] + reach, foot + down + 1) if is_left(b) else box(shape, b[0] - reach, top + down, wide - inside, foot + down + 1)
        must = box(shape, b[0] - (near if is_left(b) else toward), b[1] + down - over, b[0] + b[2] + (toward if is_left(b) else near), b[1] + down + b[3] + under)
        return region, must
    # 1. the ribbon with no studs
    bare = own
    for b in found:
        region, must = about(b, (rows, wide), 0)
        bare = laid(kept, bare, moved(own, 0, far if is_left(b) else -far, rows), region, must)
    # 2. the upper and the lower half
    shape = (high, wide)
    upper, lower = moved(bare, 0, 0, high), moved(bare, more, 0, high)
    region = (box(shape, 0, 0, ends, high) | box(shape, wide - ends, 0, wide, high)) & box(shape, 0, side0 + more, wide, side1 + 1)
    below = box(shape, 0, high // 2, wide, high)
    take = cut(px(kept, upper), px(kept, lower), region, ~region & ~below, ~region & below) | (~region & below)
    out = upper.copy()
    out[:, take] = lower[:, take]
    # 3. the middle
    for along, x0, x1, m0, m1 in ((shift, inside, wide // 2 + lap, ends, wide // 2), (-shift, wide // 2 - lap, wide - inside, wide // 2, wide - ends)):
        out = laid(kept, out, moved(bare, half, along, high), box(shape, x0, top + half, x1, foot + half + 1), box(shape, m0, band0, m1, band1 + 1))
    # 4. the studs
    with_studs = moved(own, half, 0, high)
    for b in found:
        region, must = about(b, shape, half)
        out = laid(kept, out, with_studs, region, must)
    if (out < 0).any(): raise SystemExit('tall: a px of the tall ribbon is no px of the kept one')
    return out, {'more': more, 'half': half, 'studs': found}


def webp(a):
    out = io.BytesIO()
    Image.fromarray(a).save(out, format='WEBP', lossless=True, quality=100, method=6, exact=True)
    return out.getvalue()


def steps(a, parted_across, parted_down):
    """The mean and the greatest step (any channel of the three) between the neighbours the masks name."""
    a = a[..., :3].astype(int)
    d = np.concatenate([np.abs(a[:, :-1] - a[:, 1:]).max(-1)[parted_across], np.abs(a[:-1] - a[1:]).max(-1)[parted_down]])
    return (float(d.mean()), int(d.max()), int(d.size)) if d.size else (0.0, 0, 0)


def main(check, faults, binds):
    """Makes or checks every row of ribbon.json; returns how many."""
    trim = json.loads(TRIM.read_text())['rows']
    made = 0
    for name, row in json.loads(ROWS.read_text())['rows'].items():
        fault = lambda why: faults.append(f'{name}: {why}')
        base = trim[row['of']]
        data = (SRC / base['file']).read_bytes()
        if hashlib.sha256(data).hexdigest() != base['sha256']: fault(f'{base["file"]} is not the file trim.json names')
        kept = np.asarray(Image.open(io.BytesIO(data)).convert('RGBA'))
        rows, wide = kept.shape[:2]
        m, walk = tall(kept, row)
        t = px(kept, m)
        more, half, high = walk['more'], walk['half'], row['high']
        down, along = np.arange(high)[:, None] - m[0], m[1] - np.arange(wide)[None, :]
        pieces = sorted(set(zip(down.ravel().tolist(), along.ravel().tolist())))
        if not (t == kept[m[0], m[1]]).all(): fault('a px is not the px of the kept ribbon its map names')
        top, foot = row['field']
        if not (t[:top] == kept[:top]).all() or not (t[foot + 1 + more:] == kept[foot + 1:]).all(): fault('the rows over the field or under it are not the kept ribbon\'s where they stood')
        side0, side1 = row['sides']
        solid = kept[..., 3] > SOLID
        if not (solid[side0:side1 + 1] == solid[side0]).all(): fault(f'the sides do not stand straight in the rows {side0} to {side1}')
        if not ((t[..., 3] > SOLID) == solid[list(range(side0)) + [side0] * more + list(range(side0, rows))]).all(): fault('a column\'s solid px are not the kept ribbon\'s with rows of its straight sides between')
        found = studs_two(t)
        if found != [[b[0], b[1] + half, b[2], b[3]] for b in walk['studs']]: fault(f'its studs {found} are not the kept ribbon\'s {walk["studs"]}, lower by {half}')
        for b, was in zip(found, walk['studs']):
            if b[1] + b[3] / 2 - high / 2 != was[1] + was[3] / 2 - rows / 2: fault(f'a stud\'s middle stands {b[1] + b[3] / 2 - high / 2:g} rows from the middle of {high}, and the kept ribbon\'s {was[1] + was[3] / 2 - rows / 2:g} from its own')
        # the cuts: neighbours of the tall picture that were no neighbours in the kept ribbon
        parted_across = (down[:, :-1] != down[:, 1:]) | (along[:, :-1] != along[:, 1:])
        parted_down = (down[:-1] != down[1:]) | (along[:-1] != along[1:])
        seam = steps(t, parted_across, parted_down)
        field = np.zeros((rows, wide), bool)
        field[top:foot + 1, row['inside']:wide - row['inside']] = True
        for b in walk['studs']: field[:, max(b[0] - row['reach'], 0):b[0] + b[2] + row['reach']] = False   # the studs' ends are no part of the measure
        own = steps(kept, field[:, :-1] & field[:, 1:], field[:-1] & field[1:])
        if seam[0] > SEAM * own[0]: fault(f'the cuts\' mean step is {seam[0]:.2f} levels, over {SEAM} times the kept field\'s own {own[0]:.2f}')
        bind = binds.get(name)
        caps = next(iter(base['rows'].values()))['caps']
        if bind is not None and bind.get('caps') != caps: fault(f'binds.json says its caps are {bind.get("caps")}, and the kept ribbon\'s are {caps}')
        out = webp(t)
        path = HERE / f'{name}.webp'
        if check:
            if not path.exists() or path.read_bytes() != out: fault(f'{name}.webp is not what {base["file"]} gives now')
        else: path.write_bytes(out)
        made += 1
        print(f'tall: {name}.webp {wide} x {high} ({len(out)} B; {wide * high * 4} B once decoded) from {base["file"]} ({wide} x {rows}): {more} rows more, every px a px of the kept ribbon moved, none mirrored; {len(pieces)} moves (rows lower, columns from: px) ' + ', '.join(f'{p[0]} {p[1]:+d}: {int(((down == p[0]) & (along == p[1])).sum())}' for p in pieces))
        print(f'tall: {name}: the cuts part {seam[2]} pairs of neighbours, mean step {seam[0]:.2f} levels, greatest {seam[1]}; the kept field\'s own neighbours: mean {own[0]:.2f}, greatest {own[1]} ({own[2]} pairs); studs {found}')
    return made


def pieces_of(name):
    """For a proof: the tall picture's map (rows lower, columns from) of the row `name`."""
    row = json.loads(ROWS.read_text())['rows'][name]
    base = json.loads(TRIM.read_text())['rows'][row['of']]
    kept = np.asarray(Image.open(SRC / base['file']).convert('RGBA'))
    m, _ = tall(kept, row)
    return np.arange(row['high'])[:, None] - m[0], m[1] - np.arange(kept.shape[1])[None, :]
