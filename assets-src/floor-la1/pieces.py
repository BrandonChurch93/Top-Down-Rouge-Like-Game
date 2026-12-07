"""THE PAVING'S GROUPS CUT INTO PIECES AND GATHERED INTO LOTS (the lead's ruling of Dec 6, 2026, 10:18 AM MT, on the
sheet of two ways to break the paving groups' repeat: "WAY B, YOUR PICK YES: the pieces in place of the groups (about
0 MB), a few more lots so the slabs cover today's share of the window, the worn earth cut to the pieces. ... TWO BOUNDS
on B ...: no lot of fewer than 3 slabs (the crumbs: a lone or a double slab is joined to a neighbour or left out); and
at the whole field on the wide window no more than a quarter of the lots wholly in view have a twin").
make.py calls this file; no take is made and the six groups' own files are not touched.

HOW A GROUP IS PARTED (cut): its slabs are found (the pale tops: light and warmer than green, opened by one px, each
joined patch of at least SLAB px one top; a top of FULL px or more is counted as a slab, a smaller one is a chip); every px that holds paint goes to the slab nearest to it (so the line
between two pieces runs in the joint between two slabs, never through a slab's face); the slabs are gathered into the
group's number of pieces by their middles (the plain k-means, begun from slabs spread along the group's long way, the
same every run: no random number). A piece is then grown by GROW px into its neighbours' px, so that two pieces laid
side by side leave no line of grass in the joint they share. Two pieces TOUCH where one grown by TOUCH px meets the
other. A piece's file is the box of its own paint as the packer cleans it (pipeline/art/lib/image.mjs, cleanAlpha:
above CLEAN_LO of 255), so its packed frame is its file.

WHERE A PIECE LIES: the game lays a group with the middle of its packed frame on the group's place and draws it as
wide as its file is (src/world/floors/frames.json), a few px wider than the frame. A piece is drawn by the same
stretch, and its place is told from the middle of the group's packed frame, so that all of a group's pieces laid at
the group's place make the group where it lies today.

A LOT (lots): some of one group's pieces that hang together (each touches another of the lot) and hold at least LEAST
slabs; the whole group is a lot too. Of two lots of one group that share ALIKE of the paint either holds, only the
larger is kept (the eye takes them for one outline). THE ORDER (order): the lots stand in a fixed shuffled row, and
the lot of the paving's cell (ix, iy) is the one at place (ix * step x + iy * step y) of the row, round and round. The
two steps are searched so that the same lot comes again as far off as can be for the game's four windows with the
whole field in view (config/showcase.json through the view's area and bounds of src/data/settings.json): each pair
of cells that would hold the same lot is weighed by the share of a window's places that could hold both wholly (a
lot roams its whole cell, so two lie a cell nearer than their cells; the window less the narrowest and the lowest
lot's box), the least sum wins. A sum of 0 says: no window with the whole field in view can hold one lot twice.
The PICKS stand in PICK below and nowhere else; none is a number of the game."""
import itertools, math
import numpy as np
from scipy import ndimage as ndi

# 'pieces': how many pieces each group is parted into (the sheet's cut was four, four, four, three, three, three, by
# eye on the six at three times their size; here eight, seven, seven, six, four and three, so that the lots are many
# enough for the lead's second bound: with the sheet's cut the lots were 45 and the same lot came again inside a
# window; with six, six, six, five, three, three they were 76 and a place of the iPad's window showed 8 of 30 lots
# with a twin, MEASURED by tests/world/floors/lots.test.ts; with this cut they are over a hundred and the steps found
# let the same lot come again in a window hardly ever: `again_weight` of frames.json).
# 'lum', 'warm': a slab's top is lighter than 'lum' of 255 and its red is more than its green by 'warm' (the joints,
# the side faces and the moss are darker or greener). 'slab': the least px of a pale top that may begin a piece. 'full': the least px of
# a pale top that is COUNTED AS A SLAB (the groups' pale tops fall in two heaps, MEASURED on the six files: chips of 40
# to 158 px and slabs of 171 px and more; a first cut counted the chips too and laid lots of two slabs and three chips,
# which the eye reads as the double slab the lead's first bound forbids: seen on the first stills, the count mended).
# 'grow': px a piece is grown into its neighbours. 'touch': px by which a piece is grown to see whether it meets another.
# 'least': the least slabs of a lot, chips not counted (the lead's bound is 3; four, so that a lot reads as a paved
# place and the slabs cover nearer today's share of the window with fewer lots more: with three the lots are 136 and
# `again_weight` is 0, with four 116 and a little above 0, so a rare place of a window holds one lot twice; how rare
# is MEASURED by tests/world/floors/lots.test.ts and held far under the lead's quarter). A group with no more slabs
# than that is one lot.
# 'alike': the share of their joined paint above which two lots of a group are one outline.
# 'cell_l': the side of the paving's cell the order is searched for, in L (src/world/floors/look.ts, PAVING.cellL: a
# test holds the two equal). 'shuffle': the salt of the row's shuffle.
PICK = {'pieces': {'paving_a': 8, 'paving_b': 7, 'paving_c': 7, 'paving_d': 6, 'paving_e': 4, 'paving_f': 3},
        'lum': 120, 'warm': 12, 'slab': 40, 'full': 165, 'grow': 1, 'touch': 3, 'least': 4, 'alike': 0.8, 'cell_l': 2.3, 'shuffle': 977}
# The packer's own cleaning of a see-through frame's alpha (pipeline/art/lib/image.mjs, cleanAlpha: lo = 12).
CLEAN_LO = 12
LUM = np.array([0.299, 0.587, 0.114])
MASK = 0xffffffff


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def part_group(a, pieces):
    """The piece's number (1..pieces) of every px that holds paint after the packer's cleaning, 0 elsewhere; the paint; the slabs each piece holds."""
    paint = a[..., 3] > CLEAN_LO
    rgb = a[..., :3].astype(np.float64)
    top = paint & (rgb @ LUM > PICK['lum']) & (rgb[..., 0] > rgb[..., 1] + PICK['warm'])
    top = ndi.binary_opening(top, iterations=1)
    lab, n = ndi.label(top)
    sizes = ndi.sum(top, lab, range(1, n + 1))
    keep = [i + 1 for i in range(n) if sizes[i] >= PICK['slab']]
    assert len(keep) >= pieces, (len(keep), pieces)
    mids = np.array(ndi.center_of_mass(top, lab, keep))[:, ::-1]  # x, y
    wts = np.array([sizes[i - 1] for i in keep], dtype=np.float64)
    # the long way of the group: the first axis of its slabs' middles
    c = (mids * wts[:, None]).sum(0) / wts.sum()
    _, _, vt = np.linalg.svd((mids - c) * np.sqrt(wts)[:, None], full_matrices=False)
    along = (mids - c) @ vt[0]
    order = np.argsort(along, kind='stable')
    # begun from the slabs at even steps along that way
    cent = mids[[order[int((j + 0.5) * len(order) / pieces)] for j in range(pieces)]].copy()
    own = np.zeros(len(keep), dtype=int)
    for _ in range(50):
        d = ((mids[:, None, :] - cent[None, :, :]) ** 2).sum(2)
        new = d.argmin(1)
        for j in range(pieces):
            if not (new == j).any(): new[d[:, j].argmin()] = j
        if (new == own).all() and _ > 0: break
        own = new
        for j in range(pieces): cent[j] = (mids[own == j] * wts[own == j, None]).sum(0) / wts[own == j].sum()
    # pieces numbered along the long way
    rank = np.argsort([along[own == j].mean() for j in range(pieces)], kind='stable')
    number = {int(j): r + 1 for r, j in enumerate(rank)}
    seeds = np.zeros(lab.shape, dtype=np.int32)
    for i, slab in enumerate(keep): seeds[lab == slab] = number[int(own[i])]
    # every px of paint to the nearest slab's piece
    idx = ndi.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True)
    piece = seeds[idx[0], idx[1]]
    piece[~paint] = 0
    # only a slab of FULL px or more is counted as a slab; a smaller pale top is a chip between the slabs
    slabs = [0] * pieces
    for i in range(len(keep)):
        if wts[i] >= PICK['full']: slabs[number[int(own[i])] - 1] += 1
    return piece, paint, slabs


def cut(name, a, w_l, h_l, px_per_l):
    """One group (its file's px `a`, drawn w_l by h_l L) into its pieces: for each its name, its px (the box of its own
    paint), its slabs, its paint, its size as drawn and where its middle lies from the group's place, in L; and which touch."""
    k = PICK['pieces'][name]
    piece, paint, slabs = part_group(a, k)
    assert int((piece > 0).sum()) == int(paint.sum()), 'every px of paint lies in one piece'
    gx0, gy0, gx1, gy1 = box_of(paint)
    # the game draws the packed frame (gx1 - gx0 px wide) as wide as the file
    kx, ky = w_l * px_per_l / (gx1 - gx0), h_l * px_per_l / (gy1 - gy0)
    mid = [(gx0 + gx1) / 2, (gy0 + gy1) / 2]
    rows = []
    for j in range(1, k + 1):
        own = piece == j
        grown = ndi.binary_dilation(own, iterations=PICK['grow']) & paint if PICK['grow'] else own
        out = a.copy()
        out[~grown] = 0
        x0, y0, x1, y1 = box_of(out[..., 3] > CLEAN_LO)
        rows.append({'frame': f'{name}_p{j}', 'px': out[y0:y1, x0:x1], 'slabs': slabs[j - 1], 'paint_px': int(own.sum()),
                     'wL': (x1 - x0) * kx / px_per_l, 'hL': (y1 - y0) * ky / px_per_l,
                     'xL': ((x0 + x1) / 2 - mid[0]) * kx / px_per_l, 'yL': ((y0 + y1) / 2 - mid[1]) * ky / px_per_l})
    touch = []
    for i in range(1, k + 1):
        near = ndi.binary_dilation(piece == i, iterations=PICK['touch'])
        for j in range(i + 1, k + 1):
            if (near & (piece == j)).any(): touch.append([i - 1, j - 1])
    return {'group': name, 'wL': w_l, 'hL': h_l, 'pieces': rows, 'touch': touch, 'slabs': sum(slabs), 'paint_px': int(paint.sum()), 'l2_a_px': kx * ky / px_per_l / px_per_l}


def hangs(group, some):
    """True where the pieces `some` of a group hang together: each is reached from the first by touching pieces of the lot."""
    touch = {tuple(t) for t in group['touch']}
    left, reached = set(some[1:]), {some[0]}
    grew = True
    while grew and left:
        grew = False
        for x in sorted(left):
            if any((min(x, y), max(x, y)) in touch for y in reached): reached.add(x); left.discard(x); grew = True
    return not left


def lots(groups):
    """The lots of the groups, group by group, the larger first: for each its group, its pieces (their numbers from 0), its slabs, its paint in L2, its box in L and where each piece lies from the box's middle."""
    out = []
    for g in groups:
        p, k = g['pieces'], len(g['pieces'])
        paint = lambda some: sum(p[i]['paint_px'] for i in some)
        slabs = lambda some: sum(p[i]['slabs'] for i in some)
        whole = tuple(range(k))
        found = [s for r in range(1, k + 1) for s in itertools.combinations(range(k), r) if s == whole or (hangs(g, s) and slabs(s) >= PICK['least'])]
        found.sort(key=lambda s: (-paint(s), s))
        kept = []
        for s in found:
            if any(paint(set(s) & set(t)) >= PICK['alike'] * paint(set(s) | set(t)) for t in kept): continue
            kept.append(s)
        for s in kept:
            if s == whole:
                # the whole group is its own picture, laid as today
                out.append({'group': g['group'], 'pieces': list(s), 'slabs': g['slabs'], 'paint_l2': g['paint_px'] * g['l2_a_px'], 'wL': g['wL'], 'hL': g['hL'],
                            'parts': [{'frame': g['group'], 'wL': g['wL'], 'hL': g['hL'], 'xL': 0.0, 'yL': 0.0}]})
                continue
            x0 = min(p[i]['xL'] - p[i]['wL'] / 2 for i in s); x1 = max(p[i]['xL'] + p[i]['wL'] / 2 for i in s)
            y0 = min(p[i]['yL'] - p[i]['hL'] / 2 for i in s); y1 = max(p[i]['yL'] + p[i]['hL'] / 2 for i in s)
            out.append({'group': g['group'], 'pieces': list(s), 'slabs': slabs(s), 'paint_l2': paint(s) * g['l2_a_px'], 'wL': x1 - x0, 'hL': y1 - y0,
                        'parts': [{'frame': p[i]['frame'], 'wL': p[i]['wL'], 'hL': p[i]['hL'], 'xL': p[i]['xL'] - (x0 + x1) / 2, 'yL': p[i]['yL'] - (y0 + y1) / 2} for i in s]})
    return out


def mix32(n):
    """The full avalanche of src/core/rng.ts (mix32)."""
    h = n & MASK
    h ^= h >> 16; h = (h * 0x85ebca6b) & MASK
    h ^= h >> 13; h = (h * 0xc2b2ae35) & MASK
    h ^= h >> 16
    return h


def order(found, windows_l):
    """The lots in their shuffled row and the two steps of the row a cell: `windows_l`, each window's width and height in L with the whole field in view."""
    n, c = len(found), PICK['cell_l']
    row = [found[i] for i in sorted(range(n), key=lambda i: (mix32(i + PICK['shuffle']), i))]
    span = int(max(max(w, h) for w, h in windows_l) / c) + 2
    # the narrowest and the lowest lot: two of one lot lie wholly in a window only where their middles lie no farther apart than the window less the lot's own box
    least_w, least_h = min(lot['wL'] for lot in found), min(lot['hL'] for lot in found)
    weight = {}
    for w, h in windows_l:
        w, h = w - least_w, h - least_h
        for dx in range(-span, span + 1):
            for dy in range(-span, span + 1):
                if dx == 0 and dy == 0: continue
                # two lots whose cells lie (dx, dy) apart lie at least so far apart: each roams its whole cell (layout.ts, spotOf), so a cell less
                ox = max(0.0, w - max(0.0, abs(dx) - 1) * c); oy = max(0.0, h - max(0.0, abs(dy) - 1) * c)
                if ox * oy > 0: weight[dx, dy] = max(weight.get((dx, dy), 0.0), ox * oy / (w * h))
    best = None
    for a in range(1, n):
        for b in range(1, n):
            s = sum(v for (dx, dy), v in weight.items() if (a * dx + b * dy) % n == 0)
            if best is None or s < best[0] - 1e-12: best = (s, a, b)
    return row, [best[1], best[2]], best[0]
