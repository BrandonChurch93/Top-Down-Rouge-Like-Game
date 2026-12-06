"""LAND 2, ITS GROUND, THE FOURTH SHEET: what is laid, by script (the lead's mails of Dec 6, 2026, 2:34, 2:41 and
2:45 AM MT, and my own list of what a fresh eye would fault on the third sheet). Nothing packed, nothing in src/.

What is other than on the third sheet (ground3.py, which this reads; the third sheet's calls of it give what they gave):
  - EVERYTHING IS MADE AT THE PACKER'S OWN CUT (the lead's ruling of 2:34 AM: as land 1's floor) and a closer view
    draws it larger, as the game would;
  - THE BED'S HUE a share of the way toward the whole approved picture's median balance AT THE SAME LIGHTNESS (2:45 AM, 3);
  - THE ROADS ARE LISTS OF SLAB FRAMES (2:34 AM, 2: the lists in the floor's own part file and its pack, never in
    src/data): each used slab one frame, its top and a soft rim of the take's joint earth mixed toward the bed's
    dark; a figure is its list drawn. FEWER of them, and BROKEN AT THEIR ENDS INTO THE BED (2:45 AM, 3): toward a
    free end a slab stays by a falling share and what stays is part taken (the bed shows through it);
  - no file of single slabs: off the ends a slab stays only where two of the road's slabs beside it lie beside
    each other; and no two runs of one bearing can stand in a window (two runs of each bearing, far apart on the
    square);
  - THE SMALL GROWTH from two takes (eighteen plants and grasses; four families); the nine single leaves turned
    and tinted (the frames stay nine: the game would turn and tint at the draw); NO ROOT on the open ground (the
    lead's YES of 2:34 AM, 3: roots only at a rim with the trees).
EVERY LOOK VALUE BELOW IS A PICK OF MINE (PLAN.md names none of them); they would move to the part file with the pack.
"""
import math
import numpy as np
from PIL import Image
from scipy import ndimage

import ground2 as g2
import ground3 as g3

SEED = g3.SEED
# THE BED'S HUE: its balance moved this share of the way to the balance of the WHOLE approved picture's median colour, the lightness kept.
HUE_SHARE = 0.5
# THE ROADS. Which kind each figure of the square is: the two runs of one bearing stand two cells apart both ways.
KINDS = ('run_a', 'bend_ab', 'run_b', 'fork_a', 'fork_b', 'bend_ba', 'fork_a', 'bend_ab', 'run_b', 'fork_b', 'run_a', 'bend_ba', 'bend_ab', 'fork_a', 'bend_ba', 'fork_b')
FIGURE_SHARE = 0.4                         # of the great cells, those that hold a figure (the third sheet: ground3.FIGURE_SHARE)
END_LS = (2.0, 1.4, 0.9)                    # within this of a free end a road breaks up (the next where a figure would have no body left)
END_POWER, END_FLOOR = 1.2, 0.12           # a slab there stays by END_FLOOR + (1 - END_FLOOR) * (its way from the end / the end's length) ** END_POWER
TAKEN_UNDER = (0.72, 0.4)                  # a slab that stays is part taken under these shares of that way: a little, much
TAKEN_SHARES = (0.0, 0.3, 0.55)            # of a slab's top, the share the bed has taken: whole, a little, much
TAKEN_SOFT_PX, TAKEN_EDGE, TAKEN_EDGE_PX = 5.0, 0.5, 18.0   # the taking's low noise (take px), and how much it comes from the slab's edge
# A SLAB FRAME (in px of the take): its rim of joint earth is whole to RIM_FULL from the top and nothing at RIM_OUT.
RIM_FULL, RIM_OUT, RIM_MOST = 2.5, 9.0, 0.85
RIM_TO_BED, RIM_DARK = 0.5, 0.88          # the rim's colour: the take's joint earth mixed this share toward the bed's dark, and that darkened
SHADE, SHADE_PX = 0.22, 5.0                # the top's inner edge is darker by SHADE, eased to nothing SHADE_PX within (the slab reads sunk)
BED_DARK_AT = 15                           # 'the bed's dark': this percentile of the tile, a channel
# THE SMALL GROWTH: the second take's twelve, in its rows from the left; laid so that its plants stand as tall as the first take's.
GROWTH_2 = [['fern_star', 'fern_tall', 'fern_young', 'violet_lean', 'violet_wide', 'violet_two'], ['white_cushion', 'white_sprig', 'mushroom_big', 'mushroom_ring', 'grass_big', 'grass_small']]
GROWTH_2_REACH = (40, 32, 48, 26, 56)      # the joining reach tried, in order, until the take reads as twelve things
FAMILIES = (('violet_big', 'violet_small', 'violet_lean', 'violet_wide', 'violet_two', 'violet_small'),
            ('white_small', 'white_wide', 'white_cushion', 'white_sprig', 'white_small'),
            ('fern', 'fern_star', 'fern_tall', 'fern_young', 'mushrooms', 'mushroom_big', 'mushroom_ring'),
            ('grass_big', 'grass_small', 'grass_small', 'fern_young', 'white_sprig'))
# THE LEAVES: each of the nine single leaves at so many turns and in these tints (gains of red, green, blue).
LEAF_TURNS = 8
LEAF_TINTS = ((0.95, 0.76, 0.62), (0.76, 0.69, 0.63), (0.9, 0.84, 0.62))
LAYERS = ('beds', 'roads', 'leaves', 'growth')   # no roots on the open ground


def bed(tile3, to_rgb, target, k):
    """The third sheet's tile with its balance moved HUE_SHARE of the way toward `to_rgb`'s, gained again to the
    median luminance `target`, and brought to `k` of its px (the packer's cut) so that it still repeats. (tile, facts)"""
    tinted, kt = g2.tint(tile3, to_rgb, HUE_SHARE)
    lit, kg = g2.gain_to(tinted, target)
    side = round(tile3.shape[0] * k)
    assert abs(side - tile3.shape[0] * k) < 1e-6, 'the tile does not come to whole px at the cut'
    wrap = 16
    big = np.pad(lit, ((wrap, wrap), (wrap, wrap), (0, 0)), mode='wrap')
    small = np.asarray(Image.fromarray(big).resize((round(big.shape[1] * k), round(big.shape[0] * k)), Image.LANCZOS))
    m = round(wrap * k)
    out = small[m:m + side, m:m + side]
    return out, {'hue_share': HUE_SHARE, 'hue_gains_rgb': kt, 'gain_after_the_hue': round(float(kg), 4), 'median_colour_before': [float(v) for v in np.median(tile3.reshape(-1, 3), 0)],
                 'median_colour_after': [float(v) for v in np.median(out.reshape(-1, 3), 0)], 'median_luminance_before': round(g2.median_luminance(tile3), 4),
                 'median_luminance_after': round(g2.median_luminance(out), 4), 'tile_px': int(side)}, kt


def _taken(top, s, level):
    """Of a slab's top (bool), the share the bed has taken at `level` (0 to 1 a px), by a low noise seeded by the slab."""
    if not level: return np.zeros(top.shape, np.float32)
    rng = np.random.default_rng(SEED + 104729 * s + level)
    n = ndimage.gaussian_filter(rng.random(top.shape).astype(np.float32), TAKEN_SOFT_PX)
    n = (n - n[top].mean()) / (n[top].std() + 1e-9) * 0.25
    score = n + TAKEN_EDGE * (1 - np.clip(ndimage.distance_transform_edt(top) / TAKEN_EDGE_PX, 0, 1))
    thr = np.percentile(score[top], 100 * (1 - TAKEN_SHARES[level]))
    return np.clip((score - thr) / 0.06 + 0.5, 0, 1).astype(np.float32) * top


def slab_frame(read, slab_rgb, earth_to, s, level, scale):
    """Slab `s` (from 1) of the take as ONE FRAME at `scale` of the take's px, `level` of it taken by the bed:
    (RGBA picture, its left and top in px of the take)."""
    lab = read['lab']
    sl = ndimage.find_objects(lab == s)[0] if 'objs' not in read else read['objs'][s - 1]
    pad = int(math.ceil(RIM_OUT)) + 2
    y0, y1 = max(0, sl[0].start - pad), min(lab.shape[0], sl[0].stop + pad); x0, x1 = max(0, sl[1].start - pad), min(lab.shape[1], sl[1].stop + pad)
    L = lab[y0:y1, x0:x1]; rgb = np.asarray(slab_rgb)[y0:y1, x0:x1].astype(np.float32)
    top = L == s
    kept = top & (_taken(top, s, level) < 0.5)
    a_top = np.clip(ndimage.distance_transform_edt(kept) / 1.4, 0, 1).astype(np.float32)
    d_in = ndimage.distance_transform_edt(kept)
    d_out = ndimage.distance_transform_edt(~kept)
    a_rim = np.clip((RIM_OUT - d_out) / (RIM_OUT - RIM_FULL), 0, 1) * RIM_MOST
    a_rim = np.where((L == 0) | top, a_rim, 0).astype(np.float32)          # never over another slab's top
    shade = 1 - SHADE * np.clip(1 - d_in / SHADE_PX, 0, 1)
    earth = (rgb * (1 - RIM_TO_BED) + np.asarray(earth_to, np.float32) * RIM_TO_BED) * RIM_DARK
    earth = np.where(top[..., None], np.asarray(earth_to, np.float32) * RIM_DARK, earth)   # where the top is taken: the bed's dark, not the stone
    col = rgb * shade[..., None] * a_top[..., None] + earth * (1 - a_top[..., None])
    alpha = a_top + a_rim * (1 - a_top)
    rgba = np.dstack([np.clip(col + 0.5, 0, 255).astype(np.uint8), np.uint8(np.rint(alpha * 255))])
    ys, xs = np.nonzero(rgba[..., 3] > 3)
    rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return g2.scaled(rgba, scale), (x0 + int(xs.min()), y0 + int(ys.min()))


def figures(slab_take, slab_rgb, cut, scale, earth_to):
    """The sixteen road figures as LISTS OF SLAB FRAMES at the cut `cut` (px to one L), a slab laid at `scale` of the
    take's px. Gives (the figures' pictures: each its list drawn; facts a figure, with its list; the frames by
    name; what the whole is in numbers)."""
    _, _, whole = g3.figures(slab_take, slab_rgb, cut, kinds=KINDS, solid=True, ids=True)
    read = whole.pop('read')
    lab, mids, cell, beside = read['lab'], read['mids'], read['cell'], read['beside']
    read['objs'] = ndimage.find_objects(lab)
    tpl = cut / scale                                   # the take's px to one L as it is laid
    h, w = lab.shape
    field_l = (w / tpl, h / tpl)
    at = mids / tpl
    N = len(mids)
    frames, out, facts = {}, [], []
    def chosen(i, kind, drop, END_L):
        hw, lines = g3._line(kind, i, field_l)
        far = g3._far(at, lines)
        play = np.array([1 + g3.EDGE_PLAY * (g2.hash01(n, i, 60) - 0.5) for n in range(N)])
        ruin = np.array([g3._slow(x, y, g3.DROP_CELL_L, 61 + i) for x, y in at])
        ends = [lines[0][0], lines[0][-1]] + ([lines[1][-1]] if len(lines) > 1 else [])    # a fork's branch begins in the road: not a free end
        to_end = np.min([np.linalg.norm(at - e, axis=1) for e in ends], 0)
        way = np.clip(to_end / END_L, 0, 1)
        zone = way < 1
        stays = np.array([g2.hash01(n, i, 62) for n in range(N)]) < END_FLOOR + (1 - END_FLOOR) * way ** END_POWER
        live = (far < hw * play) & (ruin >= drop) & (~zone | stays)
        core = live & ~zone
        for _ in range(g3.NEIGHBOUR_ROUNDS + 2):         # off the ends: no slab apart and no file of slabs
            loose = [n for n in np.nonzero(core)[0] if not any(core[a] and core[b] and b in beside[a] for a in beside[n] for b in beside[n] if a < b)]
            if not loose: break
            core[loose] = False
        groups, n_groups = ndimage.label(np.isin(cell, 1 + np.nonzero(core)[0]))
        ended = live & zone
        # at an end a slab stays only if it hangs on the road: by slabs beside each other back to the body
        hangs = core.copy(); grew = True
        while grew:
            grew = False
            for n in np.nonzero(ended & ~hangs)[0]:
                if any(hangs[q] for q in beside[n]): hangs[n] = True; grew = True
        level = np.where(~zone, 0, np.where(way >= TAKEN_UNDER[0], 0, np.where(way >= TAKEN_UNDER[1], 1, 2)))
        mine_s = {int(n) + 1 for n in np.nonzero(hangs)[0]}
        across = []
        for l in lines:
            for a, b in zip(l[:-1], l[1:]):
                d = (b - a) / np.linalg.norm(b - a); nrm = np.array([-d[1], d[0]])
                for t in np.arange(0.8, np.linalg.norm(b - a) - 0.8 + 1e-6, 0.5):
                    c = a + d * t
                    if min(np.linalg.norm(c - e) for e in ends) < END_L: continue
                    pts = (c[None, :] + np.linspace(-1.6 * hw, 1.6 * hw, 160)[:, None] * nrm[None, :]) * tpl
                    xi = np.clip(np.rint(pts[:, 0]).astype(int), 0, w - 1); yi = np.clip(np.rint(pts[:, 1]).astype(int), 0, h - 1)
                    across.append(len({int(v) for v in lab[yi, xi] if int(v) in mine_s}))
        return hw, lines, hangs, level, n_groups, across, int(core.sum()), int((hangs & zone).sum())
    for i, kind in enumerate(KINDS):
        for drop, end_l in [(d, e) for e in END_LS for d in g3.DROPS]:
            hw, lines, hangs, level, n_groups, across, n_core, n_end = chosen(i, kind, drop, end_l)
            if n_groups == 1 and across and np.median(across) >= g3.ACROSS_LEAST: break
        assert n_groups == 1, (i, kind, 'the road off its ends is not one piece', n_groups)
        placed = []
        for n in sorted(np.nonzero(hangs)[0], key=lambda n: (mids[n][1], mids[n][0])):
            key = f"slab_{int(n) + 1:03d}" + ('' if not level[n] else f"_taken_{int(level[n])}")
            if key not in frames: frames[key] = slab_frame(read, slab_rgb, earth_to, int(n) + 1, int(level[n]), scale)
            placed.append((key, frames[key][1]))
        ox = min(p[0] for _, p in placed); oy = min(p[1] for _, p in placed)
        at_px = [(key, round((p[0] - ox) * scale), round((p[1] - oy) * scale)) for key, p in placed]
        W = max(x + frames[key][0].width for key, x, _ in at_px); H = max(y + frames[key][0].height for key, _, y in at_px)
        pic = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for key, x, y in at_px: pic.alpha_composite(frames[key][0], (x, y))
        # THE LIST AS THE PART FILE WOULD HOLD IT: a frame's name and its middle from the figure's middle, in L.
        lst = [[key, round((x + frames[key][0].width / 2 - W / 2) / cut, 4), round((y + frames[key][0].height / 2 - H / 2) / cut, 4)] for key, x, y in at_px]
        again = Image.new('RGBA', (W, H), (0, 0, 0, 0))                 # the list drawn back is the figure, px for px
        for key, xl, yl in lst: again.alpha_composite(frames[key][0], (round(xl * cut + W / 2 - frames[key][0].width / 2), round(yl * cut + H / 2 - frames[key][0].height / 2)))
        assert np.array_equal(np.asarray(again), np.asarray(pic)), (i, 'the list drawn back is not the figure')
        out.append(pic)
        facts.append({'figure': i, 'kind': kind, 'half_width_L': hw, 'px': [W, H], 'L': [round(W / cut, 2), round(H / cut, 2)], 'slabs': len(lst), 'slabs_off_the_ends': n_core, 'slabs_at_the_ends': n_end,
                      'slabs_part_taken': sum(1 for k, _, _ in lst if '_taken_' in k), 'slabs_across_off_the_ends_least_median_most': [int(min(across)), float(np.median(across)), int(max(across))],
                      'the_ruin_under': drop, 'the_ends_L': end_l, 'as_one_frame_B': W * H * 4, 'list': lst})
    whole = {'slabs_read_in_the_take': int(N), 'slab_frames': len(frames), 'slab_frames_whole': sum(1 for k in frames if '_taken_' not in k), 'slab_frames_part_taken': sum(1 for k in frames if '_taken_' in k),
             'slab_frames_B': sum(p.width * p.height * 4 for p, _ in frames.values()), 'the_figures_as_one_frame_each_B': sum(f['as_one_frame_B'] for f in facts), 'the_field_L_as_laid': [round(v, 2) for v in field_l],
             'a_slabs_area_L2_median_as_laid': whole['a_slabs_area_L2_median_as_laid']}
    return out, facts, {k: v[0] for k, v in frames.items()}, whole


def roads_in(box):
    """As ground3.roads_in, with this sheet's share of the great cells."""
    x0, y0, x1, y1 = box
    out = []
    for iy in range(math.floor((y0 - g3.REACH_L) / g3.GREAT_CELL), math.ceil((y1 + g3.REACH_L) / g3.GREAT_CELL)):
        for ix in range(math.floor((x0 - g3.REACH_L) / g3.GREAT_CELL), math.ceil((x1 + g3.REACH_L) / g3.GREAT_CELL)):
            if g2.hash01(ix, iy, 40) >= FIGURE_SHARE: continue
            out.append((g3.figure_of(ix, iy), (ix + 0.5) * g3.GREAT_CELL + (g2.hash01(ix, iy, 41) - 0.5) * 2 * g3.FIGURE_PLAY, (iy + 0.5) * g3.GREAT_CELL + (g2.hash01(ix, iy, 42) - 0.5) * 2 * g3.FIGURE_PLAY))
    return out


def seen_in(box, sizes_l):
    x0, y0, x1, y1 = box
    return [f for f, cx, cy in roads_in(box) if cx + sizes_l[f][0] / 2 > x0 and cx - sizes_l[f][0] / 2 < x1 and cy + sizes_l[f][1] / 2 > y0 and cy - sizes_l[f][1] / 2 < y1]


def growth_of(bits_1, bits_2, k):
    """The plants of the two takes by name, each at the three sizes of ground3.SIZES times `k` (the cut); the second
    take's laid so that its plants' median height is the first take's. (pictures by name, the second take's share)"""
    bt = g2.pieces(bits_1, 16)
    assert len(bt) == 10, len(bt)
    def rows_of(bt):
        middle = np.median([(b[1] + b[3]) / 2 for b, _ in bt])
        return [sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 < middle], key=lambda bp: bp[0][0]), sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 >= middle], key=lambda bp: bp[0][0])]
    one = {name: p for names, row in zip(g2.BITS_ORDER, rows_of(bt)) for name, (_, p) in zip(names, row)}
    for reach in GROWTH_2_REACH:
        b2 = g2.pieces(bits_2, reach)
        if len(b2) == 12: break
    assert len(b2) == 12, ('the second growth take is read as other than twelve things', len(b2))
    rows = rows_of(b2)
    assert [len(r) for r in rows] == [6, 6], [len(r) for r in rows]
    two = {name: p for names, row in zip(GROWTH_2, rows) for name, (_, p) in zip(names, row)}
    plants_1 = [n for n in ('violet_big', 'violet_small', 'white_small', 'white_wide', 'fern', 'mushrooms')]
    share = min(1.0, float(np.median([one[n].shape[0] for n in plants_1]) / np.median([p.shape[0] for p in two.values()])))
    growth = {n: [g2.scaled(one[n], s * k) for s in g3.SIZES] for n in plants_1}
    growth.update({n: [g2.scaled(p, s * k * share) for s in g3.SIZES] for n, p in two.items()})
    leaves = []
    for name in ('leaves_six', 'leaves_three'):
        whole_ = np.asarray(g2.scaled(one[name], g2.BITS_SCALE[name] * k))
        for _, p in g2.pieces(whole_, 1): leaves.append(Image.fromarray(p))
    assert len(leaves) == 9, len(leaves)
    turned = []
    for leaf in leaves:
        for t in range(LEAF_TURNS):
            r = leaf.convert('RGBa').rotate(360 * t / LEAF_TURNS, resample=Image.BICUBIC, expand=True).convert('RGBA')
            a = np.asarray(r).astype(np.float32)
            for tint in LEAF_TINTS:
                q = a.copy(); q[..., :3] = np.clip(q[..., :3] * np.asarray(tint, np.float32), 0, 255)
                turned.append(Image.fromarray(q.astype(np.uint8)))
    return growth, leaves, turned, {'the_second_takes_share': round(share, 4), 'reach': reach}


def compose(tile, box, cut, kit, layers=LAYERS, tally=None):
    return g3.compose(tile, box, cut, kit, layers=layers, tally=tally, families=FAMILIES, roads=roads_in)
