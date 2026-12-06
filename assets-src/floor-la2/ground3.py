"""assets-src/floor-la2/ground3.py: land 2's ground for the THIRD WORKING SHEET (the lead's mail of Dec 6, 2026,
1:57 AM MT: his three YES and his points 4 and 5). Nothing here is packed and nothing of it is read by src/.
ground2.py (the second sheet's) stands untouched beside it and gives the bed's join, the hash, the cut of the
cut-outs and the moss beds.

slabs    the flagstones of the slab take (a field of sunk slabs edge to edge, tops alone), each read as a thing
         of its own: the px lighter and bluer than the joint earth, joined px by px.
figures  THE ROADS. A figure is a line of two or three straight pieces on the game's two slanting bearings (a
         run, a bend, a fork) laid over the slab field; the slabs whose middle lies nearer to the line than the
         figure's half width are the road, WHOLE SLABS ALONE, each with its share of the take's own joint earth
         (every px of the field is of the slab nearest to it) and a soft rim of that earth round the road (a
         top with a sunk joint and no side face). A low noise drops slabs here and there (a ruined road); a
         slab with fewer than two of the road's slabs beside it and a group of fewer than three slabs are
         left out: no single slab.
lay      the moss beds and the single leaves as on the second sheet (ground2.lay); over them ONE FIGURE AT MOST
         in each great cell of the world, which figure by the cell's place on a square of FOUR by FOUR great
         cells (sixteen figures, each once): no figure stands twice within four great cells either way; THE SMALL
         GROWTH IN CLUMPS: a slow noise (the hash at the corners of a wide lattice, eased between them) says
         where it stands thick and where the ground is bare, each plant at one of three sizes; a root here and
         there (the roots take), named on the sheet as standing for the trees' feet to come.
All places come of the game's seed and whole numbers of the world (no clock, no random number that is not seeded).
"""
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ground2 as g2  # noqa: E402

SEED = g2.SEED
# PICKS OF THIS SHEET (a look, no rule of the game; they would stand in src/world/floors/look.ts once land 2 is built).
# How far the bed's median luminance is lifted from the approved open ground's to land 1's tile's (the lead's YES of 1:57 AM: half).
LIFT_SHARE = 0.5
# THE SLABS: the take's px lighter and bluer than this are slab (luminance of 0 to 255 plus BLUE_WEIGHT times blue less red, eased over SLAB_EASE px).
SLAB_OVER, BLUE_WEIGHT, SLAB_EASE, SLAB_OPEN, SLAB_LEAST_PX = 85.0, 1.5, 1.5, 3, 900
# The slab take is laid at this share of its px; the rim of joint earth round the road, in px of the take, and its ease.
SLAB_SCALE = 0.9
RIM_PX, RIM_SOFT = 2, 1.6
EDGE_EARTH_PX, INNER_PX = 6, 12
# The slabs' own median luminance over the bed's (one gain on the slab take, every px and channel).
SLABS_OVER_BED = 1.3
# THE FIGURES: (kind, half width in L, the line's points in L of the slab field as laid). A: rising to the right by SLANT; B: falling to the right by it.
SLANT = 0.5
FIGURES = 16
HALF_WIDTHS = (0.8, 0.95, 1.1)
KINDS = ('run_a', 'run_b', 'bend_ab', 'fork_a', 'run_b', 'bend_ba', 'run_a', 'fork_b', 'bend_ab', 'run_a', 'fork_b', 'run_b', 'bend_ba', 'fork_a', 'run_a', 'run_b')
DROP_CELL_L, DROP_UNDER = 1.6, 0.2        # the low noise that ruins a road: its lattice, and the share under which a slab is left out
EDGE_PLAY = 0.3                           # a slab's own share by which the half width plays for it (a ragged edge)
ACROSS_LEAST = 3                          # a road's slabs across at its median, at least (the lead's ruling: three to five)
DROPS = (DROP_UNDER, DROP_UNDER / 2, 0.0)  # the ruin tried in this order until a figure is one piece and broad
GROUP_LEAST = 3                           # no group of fewer slabs than this
NEIGHBOURS_LEAST, NEIGHBOUR_ROUNDS = 2, 2  # a slab of a road has at least so many of the road's slabs beside it (cells that touch); the leaving out is done so many times
# THE LAY OF THE ROADS: one figure at most in a great cell of this side (L); the share of the great cells that hold one; how far it plays from the cell's middle.
GREAT_CELL, FIGURE_SHARE, FIGURE_PLAY = 14.0, 0.62, 3.0
SQUARE = 4                                 # the figures stand once each on a square of SQUARE by SQUARE great cells
# THE SMALL GROWTH IN CLUMPS: the slow noise's lattice (L); a plant's cell (L); under BARE no plant, over THICK the most (MOST a cell).
CLUMP_L, PLANT_CELL, BARE, THICK, MOST = 6.5, 0.95, 0.46, 0.72, 0.95
SIZES = (0.30, 0.42, 0.56)                 # of the growth take's px (never up)
SIZE_SHARES = (0.4, 0.38, 0.22)
FAMILIES = (('white_small', 'white_wide', 'white_small'), ('violet_small', 'violet_big', 'violet_small'), ('fern', 'mushrooms', 'fern'), ('white_small', 'fern', 'violet_small', 'mushrooms'))
FAMILY_SHARE = 0.75                        # of a clump's plants, those of the clump's own family
# THE ROOTS: laid at this share of the roots take's px; one at most in a cell of this side, in this share of the cells.
ROOT_SCALE, ROOT_CELL, ROOT_SHARE = 0.42, 15.0, 0.4
REACH_L = 9.0                              # no thing is longer than twice this


def slabs_of(rgb):
    """The slabs of the field take: a picture of whole numbers (0: joint earth; n: the n-th slab) and each slab's middle (x, y) in px."""
    a = np.asarray(rgb).astype(np.float32)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    f = ndimage.gaussian_filter(lum, SLAB_EASE) + BLUE_WEIGHT * ndimage.gaussian_filter(a[..., 2] - a[..., 0], SLAB_EASE)
    m = ndimage.binary_opening(f > SLAB_OVER, iterations=SLAB_OPEN)
    lab, n = ndimage.label(m)
    size = ndimage.sum(m, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.nonzero(size >= SLAB_LEAST_PX)[0])
    lab, n = ndimage.label(keep)
    out = np.zeros_like(lab)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):     # a slab is whole: the specks of earth within it are its own
        mine = ndimage.binary_fill_holes(lab[sl] == i)
        out[sl][mine & (out[sl] == 0)] = i
    live = np.unique(out[out > 0])                             # a slab that lay in another's hole is that slab's
    renum = np.zeros(n + 1, dtype=out.dtype); renum[live] = np.arange(1, len(live) + 1)
    out = renum[out]; n = len(live)
    mids = np.array(ndimage.center_of_mass(out > 0, out, range(1, n + 1)))[:, ::-1]
    return out, mids


def _line(kind, i, field_l):
    """The line(s) of figure `i` of `kind` in L of the field: a list of rows of points. Seeded by the figure's number."""
    rng = np.random.default_rng(SEED + 7919 * i)
    hw = HALF_WIDTHS[int(rng.integers(0, len(HALF_WIDTHS)))]
    W, H = field_l
    m = hw + 0.35
    u = lambda lo, hi: float(rng.uniform(lo, hi))
    up = np.array([1.0, -SLANT]); dn = np.array([1.0, SLANT])
    def fit(lines):
        """The lines moved into the field, at a seeded place of the room that is left."""
        for _ in range(40):          # a figure longer than the slab field is made shorter, a twelfth at a time
            pts = np.concatenate(lines); lo, hi = pts.min(0), pts.max(0)
            room = np.array([W, H]) - 2 * m - (hi - lo)
            if (room >= 0).all(): break
            lines = [l * (11 / 12) for l in lines]
        assert (room >= 0).all(), (kind, i, 'the figure is larger than the slab field', (hi - lo).tolist(), field_l)
        shift = m - lo + room * np.array([u(0, 1), u(0, 1)])
        return [l + shift for l in lines]
    if kind in ('run_a', 'run_b'):
        d = up if kind == 'run_a' else dn
        n = u(6.0, 9.0)
        mid = d * n * u(0.35, 0.65) + np.array([0, u(-0.35, 0.35)])
        return hw, fit([np.array([[0, 0], mid, d * n])])
    if kind in ('bend_ab', 'bend_ba'):
        d1, d2 = (up, dn) if kind == 'bend_ab' else (dn, up)
        n1, n2 = u(3.0, 5.0), u(3.0, 5.0)
        return hw, fit([np.array([[0, 0], d1 * n1, d1 * n1 + d2 * n2])])
    d1, d2 = (up, dn) if kind == 'fork_a' else (dn, up)
    n = u(6.0, 7.6); at = u(0.35, 0.6); nb = u(2.4, 3.6); back = rng.integers(0, 2) == 1
    knot = d1 * n * at
    return hw, fit([np.array([[0, 0], d1 * n]), np.array([knot, knot + (d2 * nb if not back else -d2 * nb)])])


def _far(points, lines):
    """How far each of `points` [n, 2] lies from the nearest piece of `lines`."""
    best = np.full(len(points), np.inf)
    for l in lines:
        for a, b in zip(l[:-1], l[1:]):
            ab = b - a
            t = np.clip(((points - a) @ ab) / (ab @ ab), 0, 1)
            best = np.minimum(best, np.linalg.norm(points - (a + t[:, None] * ab), axis=1))
    return best


def figures(slab_take, slab_rgb, px_per_l, kinds=None, solid=False, ids=False):
    """The sixteen road figures as RGBA pictures at `px_per_l`, and what each is in numbers. `slab_take`: the slab
    take as the tool gave it (the slabs are read from it); `slab_rgb`: the same gained as the bed is (uint8; what is laid).
    FOR THE SHEETS AFTER THE THIRD (the third sheet's call leaves them as they are): `kinds`: the figures' kinds in place of
    KINDS; `solid`: a slab stays only where two of the road's slabs beside it lie beside each other (no file of slabs);
    `ids`: each figure's facts keep its slabs' numbers, and the third thing returned holds the slabs as read
    (`lab`, `mids`, `cell`, `beside`, `take_px_l`)."""
    lab, mids = slabs_of(slab_take)
    take_px_l = px_per_l / SLAB_SCALE                       # the take's px to one L as it is laid
    h, w = lab.shape
    field_l = (w / take_px_l, h / take_px_l)
    area = ndimage.sum(lab > 0, lab, range(1, len(mids) + 1))
    # A SLAB'S CELL: the slab and its share of the joint earth: every px of the take is of the slab nearest to it.
    near = ndimage.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
    cell = lab[near[0], near[1]]
    objs = ndimage.find_objects(cell)
    beside = [set() for _ in range(len(mids))]            # the slabs whose cells touch a slab's cell
    for a_, b_ in ((cell[:, :-1], cell[:, 1:]), (cell[:-1], cell[1:])):
        d = a_ != b_
        for u, v in np.unique(np.stack([a_[d], b_[d]], 1), axis=0): beside[u - 1].add(int(v) - 1); beside[v - 1].add(int(u) - 1)
    frame_b = lambda sl: math.ceil((sl[0].stop - sl[0].start + 2 * (RIM_PX + 3)) * SLAB_SCALE) * math.ceil((sl[1].stop - sl[1].start + 2 * (RIM_PX + 3)) * SLAB_SCALE) * 4
    out, facts = [], []
    def lay(i, kind, drop):
        hw, lines = _line(kind, i, field_l)
        at = mids / take_px_l
        far = _far(at, lines)
        play = np.array([1 + EDGE_PLAY * (g2.hash01(n, i, 60) - 0.5) for n in range(len(mids))])
        # the low noise that ruins the road: the hash at a lattice's corners, eased between them
        ruin = np.array([_slow(x, y, DROP_CELL_L, 61 + i) for x, y in at])
        chosen = far < hw * play
        gone = chosen & (ruin < drop)
        # NO SLAB APART: a slab of the road with fewer than NEIGHBOURS_LEAST of the road's slabs beside it is left out, and so again
        live = chosen & ~gone
        for _ in range(NEIGHBOUR_ROUNDS):
            few = [n for n in np.nonzero(live)[0] if sum(1 for q in beside[n] if live[q]) < NEIGHBOURS_LEAST]
            if not few: break
            live[few] = False
        if solid:
            for _ in range(NEIGHBOUR_ROUNDS + 1):
                loose = [n for n in np.nonzero(live)[0] if not any(live[a] and live[b] and b in beside[a] for a in beside[n] for b in beside[n] if a < b)]
                if not loose: break
                live[loose] = False
        chosen, gone = live, np.zeros_like(live)
        body = np.isin(cell, 1 + np.nonzero(chosen & ~gone)[0])
        groups, n = ndimage.label(body)
        count = np.zeros(n + 1, int)
        for s in np.nonzero(chosen & ~gone)[0]: count[groups[int(round(mids[s][1])), int(round(mids[s][0]))] or int(np.bincount(groups[lab == s + 1]).argmax())] += 1
        body &= ~np.isin(groups, [g for g in range(1, n + 1) if count[g] < GROUP_LEAST])
        kept_groups = [int(c) for c in count[1:] if c >= GROUP_LEAST]
        assert kept_groups and min(kept_groups) >= GROUP_LEAST, (i, kind, kept_groups)
        mine = sorted({int(v) for v in np.unique(cell[body])})
        # at the road's edge a slab keeps EDGE_EARTH_PX of its joint earth and no more; within the road all of it stays
        slabs_alone = np.isin(lab, mine)
        body &= (ndimage.distance_transform_edt(~slabs_alone) <= EDGE_EARTH_PX) | ndimage.binary_erosion(body, iterations=INNER_PX)
        mine_s = set(mine)
        # the rim: the take's own joint earth RIM_PX about the road, eased to nothing
        alpha = ndimage.gaussian_filter(ndimage.binary_dilation(body, iterations=RIM_PX).astype(np.float32), RIM_SOFT)
        alpha = np.clip(alpha * 1.6, 0, 1)
        ys, xs = np.nonzero(alpha > 0.02)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgba = np.dstack([np.asarray(slab_rgb)[y0:y1, x0:x1], np.uint8(np.rint(alpha[y0:y1, x0:x1] * 255))])
        pic = g2.scaled(rgba, SLAB_SCALE)
        # THE SLABS ACROSS: along lines square to the road, at steps of its line, the count of the road's slabs met.
        across = []
        for l in lines:
            for a, b in zip(l[:-1], l[1:]):
                d = (b - a) / np.linalg.norm(b - a); nrm = np.array([-d[1], d[0]])
                for t in np.arange(0.8, np.linalg.norm(b - a) - 0.8 + 1e-6, 0.5):
                    c = a + d * t
                    pts = (c[None, :] + np.linspace(-1.6 * hw, 1.6 * hw, 160)[:, None] * nrm[None, :]) * take_px_l
                    xi = np.clip(np.rint(pts[:, 0]).astype(int), 0, w - 1); yi = np.clip(np.rint(pts[:, 1]).astype(int), 0, h - 1)
                    met = {int(v) for v in lab[yi, xi] if int(v) in mine_s}
                    across.append(len(met))
        frames_b = sum(frame_b(objs[s - 1]) for s in mine)      # the same road as frames of single slabs, each with its share of the joint earth and the rim: a dry sum
        return pic, {'figure': i, 'kind': kind, 'half_width_L': hw, 'line_L': [[[round(float(v), 2) for v in p] for p in l] for l in lines], 'px': list(pic.size), 'L': [round(pic.width / px_per_l, 2), round(pic.height / px_per_l, 2)],
                      'slabs': len(mine), 'slab_ids': mine, 'groups_of_slabs': kept_groups, 'slabs_across_least_median_most': [int(min(across)), float(np.median(across)), int(max(across))],
                      'as_one_frame_B': pic.width * pic.height * 4, 'as_frames_of_its_slabs_cells_B': frames_b, 'the_ruin_under': drop}

    # A ROAD IS ONE PIECE AND BROAD: where the ruin breaks a figure in two or leaves its median under ACROSS_LEAST slabs,
    # the figure is laid again with less ruin, at the last with none.
    for i, kind in enumerate((kinds or KINDS)[:FIGURES]):
        for drop in DROPS:
            pic, fact = lay(i, kind, drop)
            if len(fact['groups_of_slabs']) == 1 and fact['slabs_across_least_median_most'][1] >= ACROSS_LEAST: break
        out.append(pic); facts.append(fact)
    every = sorted({s for f in facts for s in f['slab_ids']})
    once_b = sum(frame_b(objs[s - 1]) for s in every)
    whole = {'slabs_read_in_the_take': int(len(mids)), 'a_slabs_px_median': float(np.median(area)), 'a_slabs_area_L2_median_as_laid': round(float(np.median(area)) / take_px_l ** 2, 3),
             'the_field_L_as_laid': [round(v, 2) for v in field_l], 'slabs_used_by_the_figures': len(every), 'every_used_slabs_cell_once_as_a_frame_B': once_b,
             'the_figures_as_one_frame_each_B': sum(f['as_one_frame_B'] for f in facts)}
    if ids:
        whole = dict(whole, read={'lab': lab, 'mids': mids, 'cell': cell, 'beside': beside, 'take_px_l': take_px_l})
    else:
        for f in facts: del f['slab_ids']
    return out, facts, whole


def _slow(x, y, cell, salt):
    """A slow noise of 0 to 1 at (x, y) in L: the hash at the corners of a lattice of `cell` L, eased between them."""
    fx, fy = x / cell, y / cell
    ix, iy = math.floor(fx), math.floor(fy)
    tx, ty = fx - ix, fy - iy
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    a, b = g2.hash01(ix, iy, salt), g2.hash01(ix + 1, iy, salt)
    c, d = g2.hash01(ix, iy + 1, salt), g2.hash01(ix + 1, iy + 1, salt)
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


def figure_of(ix, iy):
    """Which figure the great cell (ix, iy) holds: its place on the square of SQUARE by SQUARE, each figure once."""
    return (ix % SQUARE) + SQUARE * (iy % SQUARE)


def roads_in(box):
    """The figures whose great cell lies near `box` (L): (figure, middle x, middle y in L), by the cell alone."""
    x0, y0, x1, y1 = box
    out = []
    for iy in range(math.floor((y0 - REACH_L) / GREAT_CELL), math.ceil((y1 + REACH_L) / GREAT_CELL)):
        for ix in range(math.floor((x0 - REACH_L) / GREAT_CELL), math.ceil((x1 + REACH_L) / GREAT_CELL)):
            if g2.hash01(ix, iy, 40) >= FIGURE_SHARE: continue
            out.append((figure_of(ix, iy), (ix + 0.5) * GREAT_CELL + (g2.hash01(ix, iy, 41) - 0.5) * 2 * FIGURE_PLAY, (iy + 0.5) * GREAT_CELL + (g2.hash01(ix, iy, 42) - 0.5) * 2 * FIGURE_PLAY))
    return out


def seen_in(box, sizes_l):
    """The figures of which a px lies within `box` (L), by their boxes (`sizes_l`: each figure's width and height in L)."""
    x0, y0, x1, y1 = box
    return [f for f, cx, cy in roads_in(box) if cx + sizes_l[f][0] / 2 > x0 and cx - sizes_l[f][0] / 2 < x1 and cy + sizes_l[f][1] / 2 > y0 and cy - sizes_l[f][1] / 2 < y1]


def slab_gain(slab_take, bed_median_luminance):
    """The slab take with one gain: its slabs' median luminance SLABS_OVER_BED times the bed's. (picture, gain)"""
    lab, _ = slabs_of(slab_take)
    a = np.asarray(slab_take)
    lo, hi = 0.4, 3.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if g2.median_luminance(np.clip(a[lab > 0].astype(np.float32) * mid, 0, 255)) < bed_median_luminance * SLABS_OVER_BED: lo = mid
        else: hi = mid
    k = (lo + hi) / 2
    return np.clip(a.astype(np.float32) * k + 0.5, 0, 255).astype(np.uint8), k


def kit_of(slab_take, slab_rgb, bits_rgba, roots_rgba, moss_rgb, px_per_l):
    """The pictures the lay places, by kind, and what each is in numbers."""
    figs, fig_facts, whole = figures(slab_take, slab_rgb, px_per_l)
    bt = g2.pieces(bits_rgba, 16)
    assert len(bt) == 10, ('the small growth take is read as other than ten things', len(bt))
    middle = np.median([(b[1] + b[3]) / 2 for b, _ in bt])
    rows = [sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 < middle], key=lambda bp: bp[0][0]), sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 >= middle], key=lambda bp: bp[0][0])]
    named = {name: p for names, row in zip(g2.BITS_ORDER, rows) for name, (_, p) in zip(names, row)}
    growth = {name: [g2.scaled(named[name], k) for k in SIZES] for fam in FAMILIES for name in fam}
    leaves = []
    for name in ('leaves_six', 'leaves_three'):
        whole_ = np.asarray(g2.scaled(named[name], g2.BITS_SCALE[name]))
        for _, p in g2.pieces(whole_, 1): leaves.append(Image.fromarray(p))
    leaves.append(g2.scaled(named['leaves_three'], g2.BITS_SCALE['leaves_three']))
    rt = sorted(g2.pieces(roots_rgba, 16), key=lambda bp: bp[0][0])
    assert len(rt) == 3, ('the roots take is read as other than three things', len(rt))
    roots = [g2.scaled(p, ROOT_SCALE) for _, p in rt]
    kit = {'beds': g2.moss_beds(moss_rgb, px_per_l), 'figures': figs, 'growth': growth, 'leaves': leaves, 'roots': roots, 'paving': {}}
    sizes = {'figures': fig_facts, 'the_slabs': whole, 'growth_px': {k: [list(p.size) for p in v] for k, v in growth.items()}, 'leaves_px': [list(p.size) for p in leaves],
             'beds_px': [list(p.size) for p in kit['beds']], 'roots_px': [list(p.size) for p in roots], 'roots_L': [[round(p.width / px_per_l, 2), round(p.height / px_per_l, 2)] for p in roots]}
    return kit, sizes


def compose(tile, box, px_per_l, kit, layers=('beds', 'roads', 'leaves', 'growth', 'roots'), tally=None, families=None, roads=None):
    """The ground in `box` (L) at the tile's own px: the bed tiled from the world's origin and the lay over it.
    RGB picture. `tally`: a dict that is given what was laid within the box (counts by kind and size).
    `families` (the sheets after the third): the plants' families in place of FAMILIES; `roads`: what gives the figures
    near a box in place of roads_in."""
    FAMILIES = families or globals()['FAMILIES']
    x0, y0, x1, y1 = box
    t = tile.shape[0]
    w, h = round((x1 - x0) * px_per_l), round((y1 - y0) * px_per_l)
    ox, oy = round(x0 * px_per_l), round(y0 * px_per_l)
    bx = (ox / px_per_l, oy / px_per_l, (ox + w) / px_per_l, (oy + h) / px_per_l)
    ys = (np.arange(h) + oy) % t; xs = (np.arange(w) + ox) % t
    pad = round(REACH_L * px_per_l)
    canvas = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(tile[ys][:, xs]), (pad, pad))
    road = Image.new('L', canvas.size, 0)
    def put(pic, cx, cy, on=canvas):
        left, top = round((cx - bx[0]) * px_per_l - pic.width / 2) + pad, round((cy - bx[1]) * px_per_l - pic.height / 2) + pad
        if left + pic.width <= 0 or top + pic.height <= 0 or left >= canvas.width or top >= canvas.height: return False
        src = (max(0, -left), max(0, -top))
        if on is canvas: canvas.alpha_composite(pic, (max(0, left), max(0, top)), src)
        else: on.paste(255, (left, top), pic.getchannel('A').point(lambda v: 255 if v > 96 else 0))
        return left + pic.width > pad and top + pic.height > pad and left < pad + w and top < pad + h
    for pic, left, top in g2.lay(bx, px_per_l, kit, tuple(l for l in layers if l == 'beds')):
        if left + pic.width <= -pad or top + pic.height <= -pad or left >= w + pad or top >= h + pad: continue
        canvas.alpha_composite(pic, (max(0, left + pad), max(0, top + pad)), (max(0, -(left + pad)), max(0, -(top + pad))))
    count = {'figures': [], 'growth_by_size': [0] * len(SIZES), 'growth': 0, 'growth_at': [], 'roots': 0}
    if 'roads' in layers:
        for f, cx, cy in (roads or roads_in)(bx):
            if put(kit['figures'][f], cx, cy): count['figures'].append(f)
            put(kit['figures'][f], cx, cy, road)
    on_road = np.asarray(road)
    def bare(cx, cy):
        px, py = round((cx - bx[0]) * px_per_l) + pad, round((cy - bx[1]) * px_per_l) + pad
        return not (0 <= px < canvas.width and 0 <= py < canvas.height and on_road[py, px])
    for pic, left, top in g2.lay(bx, px_per_l, kit, tuple(l for l in layers if l == 'leaves')):
        if left + pic.width <= -pad or top + pic.height <= -pad or left >= w + pad or top >= h + pad: continue
        canvas.alpha_composite(pic, (max(0, left + pad), max(0, top + pad)), (max(0, -(left + pad)), max(0, -(top + pad))))
    if 'growth' in layers:
        for iy in range(math.floor((bx[1] - 1.5) / PLANT_CELL), math.ceil((bx[3] + 1.5) / PLANT_CELL)):
            for ix in range(math.floor((bx[0] - 1.5) / PLANT_CELL), math.ceil((bx[2] + 1.5) / PLANT_CELL)):
                cx, cy = (ix + g2.hash01(ix, iy, 52)) * PLANT_CELL, (iy + g2.hash01(ix, iy, 53)) * PLANT_CELL
                thick = min(1.0, max(0.0, (_slow(cx, cy, CLUMP_L, 50) - BARE) / (THICK - BARE)))
                if g2.hash01(ix, iy, 51) >= thick * MOST or not bare(cx, cy): continue
                fam = FAMILIES[int(g2.hash01(round(cx / CLUMP_L), round(cy / CLUMP_L), 54) * len(FAMILIES))]
                if g2.hash01(ix, iy, 55) >= FAMILY_SHARE: fam = FAMILIES[int(g2.hash01(ix, iy, 56) * len(FAMILIES))]
                name = fam[int(g2.hash01(ix, iy, 57) * len(fam))]
                u, k = g2.hash01(ix, iy, 58), 0
                while k < len(SIZES) - 1 and u >= SIZE_SHARES[k]: u -= SIZE_SHARES[k]; k += 1
                if put(kit['growth'][name][k], cx, cy) and bx[0] <= cx < bx[2] and bx[1] <= cy < bx[3]:
                    count['growth'] += 1; count['growth_by_size'][k] += 1; count['growth_at'].append((cx, cy))
    if 'roots' in layers:
        for iy in range(math.floor((bx[1] - REACH_L) / ROOT_CELL), math.ceil((bx[3] + REACH_L) / ROOT_CELL)):
            for ix in range(math.floor((bx[0] - REACH_L) / ROOT_CELL), math.ceil((bx[2] + REACH_L) / ROOT_CELL)):
                if g2.hash01(ix, iy, 70) >= ROOT_SHARE: continue
                cx, cy = (ix + g2.hash01(ix, iy, 71)) * ROOT_CELL, (iy + g2.hash01(ix, iy, 72)) * ROOT_CELL
                if not bare(cx, cy): continue
                if put(kit['roots'][int(g2.hash01(ix, iy, 73) * len(kit['roots']))], cx, cy): count['roots'] += 1
    if tally is not None: tally.update(count)
    return canvas.crop((pad, pad, pad + w, pad + h)).convert('RGB')
