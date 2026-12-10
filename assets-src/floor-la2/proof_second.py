"""LAND 2, ITS GROUND, THE SECOND SHEET (the lead's mail of Dec 6, 2026, 1:25 AM MT, his rulings on the first
sheet's four questions). Nothing packed, nothing in src/.

  node src/world/marks/dev/ticks.mjs                    (the marks painter's own tool: the lane's and the ring's
                                                         lengths, read from the rules; out/work/marks-paint/ticks.json)
  python3 assets-src/floor-la2/proof_second.py          (runs tests/world/floors/dev/mark-on-floor.ts itself, by vitest)

Two pages for the wide window and three for the upright phone (a page stays under its limit of bytes) into assets-src/floor-la2/proof/, JPEG, and
second-sheet.json beside them. All of it is laid BY THIS SCRIPT (ground2.py beside it) and nothing by the game:
  - THE BED: the tile of TWO takes (original/floor2_base_t2.png over floor2_base_t3.png, the tool's files, bytes
    untouched), their colours sent to their common colour, joined to each other and made to repeat by land 1's
    join, moved half the way to the approved open ground's colour balance and made as light as the approved open
    ground is at its median;
  - THE LARGE SHAPES, placed by a hash of the cell they lie in: slanting roads of sunk slabs (the cut-outs of
    original/floor2_paving_t1.png), moss beds (boxes of original/floor2_moss_t1.png with a seeded alpha), single
    leaves and the small growth (the cut-outs of original/floor2_bits_t1.png);
  - the knight and two bodies of land 1 as on the first sheet;
  - THE QUESTION OF THE OUTLINE, shown and not built: the Boar Raider at the far view on the ground as laid and on
    the same ground with one gain more (LIFTS);
  - A DANGER MARK'S RED: a lane and a ring laid by the marks' own painter (tests/world/floors/dev/mark-on-floor.ts:
    what the mark lets through of the floor and what it adds, a pixel at a time), on the far view's ground at
    its palest and its darkest place.
PROVED before a page is written: the stills of the two views differ px for px and the bodies' sizes, read off
the stills, stand as the views' ratio; a still with a mark differs from the same still without it, and the
mark's size is read off that difference; the ground with its large shapes differs from the bed alone.
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof_first as p1   # noqa: E402  (it lays the paths to the walls', the floor's and the rider's helpers)
import ground2 as g2       # noqa: E402
p25, p35 = p1.p25, p1.p35

ROOT = p1.ROOT
OUT = p1.OUT
MODEL = p1.MODEL
MAIN = p1.MAIN
ORIG = {'bed_upper': 'original/floor2_base_t2.png', 'bed_lower': 'original/floor2_base_t3.png', 'moss': 'original/floor2_moss_t1.png',
        'paving': 'original/floor2_paving_t1.png', 'growth': 'original/floor2_bits_t1.png'}
FIRST = {'base': 'original/floor2_base_t1.png'}
WINDOWS = p1.WINDOWS
FAR = 1.0
CROP = {'wide': (1280, 640), 'phoneUpright': (1179, 760)}
STRIP_L = (3.5, 1.5)
CROSS = (560, 300)
THIRD = 3
# PLACES OF THIS SHEET ALONE: where the knight stands in the world, in L (a road above him, bare bed under the three);
# how wide a piece of the lane is shown, about its middle, in L; the share of a mark's tell at which it is laid.
KNIGHT_AT = (24.0, 17.0)
LANE_SHOWN_L = 6.5
MARK_T = 0.5
# A QUESTION SHOWN, NOT BUILT: the Boar Raider at the far view on the ground as laid and on the same ground with one
# gain more, at these shares of the way from the bed's median luminance to land 1's; and the piece shown about him, in L.
LIFTS = (0.0, 0.5, 1.0)
LIFT_L = (2.4, 1.5)
WORK = os.path.join(ROOT, 'out/work/floors/la2')
FAULT = os.path.join(HERE, 'second-sheet-faults.txt')


def lum(rgb): return p25.luminance(np.asarray(rgb).reshape(-1, 3))


def ratio(a, b): return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def marks_for(win, px):
    """The lane and the ring at `px` px to one L, as the marks' painter lays them: (through, added) and the facts."""
    out = os.path.join(WORK, f'mark-{win}')
    got = {}
    for kind in ('lane', 'ring'):
        f = f'{out}-{kind}.json'
        if not (os.path.exists(f) and json.load(open(f))['px'] == px and json.load(open(f))['t'] == MARK_T):
            env = dict(os.environ, MOF_PX=repr(px), MOF_OUT=os.path.relpath(out, ROOT), MOF_T=repr(MARK_T))
            subprocess.run(['npx', 'vitest', 'run', '-c', 'tests/world/floors/dev/mark-on-floor.config.ts'], cwd=ROOT, env=env, check=True, capture_output=True)
        m = json.load(open(f))
        assert m['px'] == px and m['t'] == MARK_T, m
        got[kind] = (np.fromfile(f'{out}-{kind}.bin', dtype=np.float32).reshape(m['h'], m['w'], 4), m)
    return got


def place(floor_lum, cover):
    """Where the mark `cover` (its share of each px, 0 to 1) lies on the palest and on the darkest ground of the
    window: the mean luminance under it at every place it lies whole in the window; (left, top, mean) of each."""
    w = cover.sum()
    mean = signal.fftconvolve(floor_lum, cover[::-1, ::-1], mode='valid') / w
    hi = np.unravel_index(np.argmax(mean), mean.shape); lo = np.unravel_index(np.argmin(mean), mean.shape)
    return {'palest': (int(hi[1]), int(hi[0]), float(mean[hi])), 'darkest': (int(lo[1]), int(lo[0]), float(mean[lo]))}


def lay_mark(floor_rgb, mark, left, top):
    """The window's ground with the mark laid at (left, top): floor times what the mark lets through, plus what it adds."""
    a = np.asarray(floor_rgb).astype(np.float32).copy()
    h, w = mark.shape[:2]
    a[top:top + h, left:left + w] = a[top:top + h, left:left + w] * mark[..., :1] + mark[..., 1:] * 255
    return Image.fromarray(np.uint8(np.rint(np.clip(a, 0, 255))))


def around(still, bare, pxl, cx, cy, reach_l, band_l):
    """The ground about a body: the px of the bare still nearer than `band_l` to where the still differs from it, about (cx, cy)."""
    from scipy import ndimage
    r = int(reach_l * pxl)
    x0, y0 = int(cx - r), int(cy - 1.6 * r); x1, y1 = int(cx + r), int(cy + 0.7 * r)
    s = np.asarray(still)[y0:y1, x0:x1].astype(int); b = np.asarray(bare)[y0:y1, x0:x1]
    body = np.abs(s - b.astype(int)).max(2) > 12
    ring = ndimage.binary_dilation(body, iterations=max(2, round(band_l * pxl))) & ~ndimage.binary_dilation(body, iterations=1)
    return lum(b[ring])


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(WORK, exist_ok=True)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    pk = p1.packer()
    choices = p25.setting('field_zoom_start_choices'); start = p25.setting('field_zoom_start')
    closer = 0.75
    assert closer in choices, choices
    cut = pk['pxPerL'] / closer
    raw = {k: Image.open(os.path.join(HERE, v)) for k, v in ORIG.items()}
    sha = {k: p1.sh256(open(os.path.join(HERE, v), 'rb').read()) for k, v in ORIG.items()}
    overlap = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['base_join']['overlap_px']
    appr, appr_sha = p1.approved()
    ap = np.asarray(appr); H, W = ap.shape[:2]; l, t, r, b = g2.OPEN_GROUND
    open_ground = ap[int(H * t):int(H * b), int(W * l):int(W * r)]
    target = g2.median_luminance(open_ground)
    takes = [np.asarray(raw[k].convert('RGB')) for k in ('bed_upper', 'bed_lower')]
    tile, bed_facts, joined = g2.bed(takes, overlap, target, np.median(open_ground.reshape(-1, 3), 0))
    moss = np.clip(np.asarray(raw['moss'].convert('RGB')).astype(np.float32) * bed_facts['gain'] + 0.5, 0, 255).astype(np.uint8)
    kit, kit_sizes = g2.kit_of(raw['paving'], raw['growth'], moss, cut)
    la1 = json.load(open(os.path.join(ROOT, 'assets-src/floor-la1/part.json')))
    la1_px = la1['size']['px'] / la1['size']['L']
    la1_base = np.asarray(Image.open(os.path.join(ROOT, 'assets-src/floor-la1/base.png')).convert('RGB'))
    first = np.asarray(Image.open(os.path.join(HERE, FIRST['base'])).convert('RGB'))
    tl = tile.shape[0] / cut
    # THE OUTLINE: its own px (the two bodies' edge frames) beside each ground's.
    edge = p1.edge_and_ground(tile)
    e = edge['the_outlines_luminance_median']
    def read(rgb):
        g = lum(rgb); return {'luminance_5th_median_95th': [round(float(np.percentile(g, q)), 4) for q in (5, 50, 95)],
                              'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2)}
    # A dry figure of the weight: the tile and every cut-out the lay places, four bytes a px.
    area = lambda pics: sum(p.width * p.height * 4 for p in pics)
    lay_b = {'paving': area([p for v in kit['paving'].values() for p in v]), 'moss_beds': area(kit['beds']), 'growth': area(kit['growth'].values()), 'leaves': area(kit['leaves'])}
    w1 = p1.weight(cut, la1_px, int(tile.shape[0]))
    numbers = {'made': 'python3 assets-src/floor-la2/proof_second.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'takes': {k: {'file': f'assets-src/floor-la2/{ORIG[k]}', 'sha256': sha[k], 'px': list(raw[k].size), 'mode': raw[k].mode} for k in ORIG},
               'the_datas_start_of_the_view': start, 'the_datas_choices': choices, 'the_closer_view_drawn': closer,
               'px_to_one_L_by_the_packers_sum': pk, 'land_2_cut_px_to_one_L': round(cut, 3),
               'the_bed': bed_facts, 'the_tile_L': round(tl, 3), 'land_1_tile_L': round(la1_base.shape[0] / la1_px, 3),
               'the_approved_open_ground': {'box_shares': g2.OPEN_GROUND, 'median_luminance': round(target, 4), 'median_colour': [float(v) for v in np.median(open_ground.reshape(-1, 3), 0)]},
               'the_lay': {'pieces': kit_sizes, 'paving_scale': g2.PAVING_SCALE, 'growth_scale': g2.BITS_SCALE, 'beds': g2.BEDS, 'bed_look': g2.BED_LOOK,
                           'slant': g2.SLANT, 'road_gap_L': g2.ROAD_GAP, 'road_share': g2.ROAD_SHARE, 'road_step_L': g2.ROAD_STEP, 'road_kinds': g2.ROAD_KINDS,
                           'bed_cell_share': [g2.BED_CELL, g2.BED_SHARE], 'leaf_cell_share': [g2.LEAF_CELL, g2.LEAF_SHARE], 'growth_cell_share': [g2.GROWTH_CELL, g2.GROWTH_SHARE]},
               'the_outline': {'its_luminance_median': e, 'the_bed_of_this_sheet': read(tile), 'the_two_takes_joined_before_tint_and_gain': read(joined),
                               'the_first_sheets_take': read(first), 'the_approved_open_ground': read(open_ground), 'land_1_base_tile': read(la1_base)},
               'a_dry_weight': {'the_tile_B': int(tile.shape[0]) ** 2 * 4, 'the_lay_B': lay_b, 'the_ground_sum_B': int(tile.shape[0]) ** 2 * 4 + sum(lay_b.values()),
                                'land_1_floor_frames_B': None if w1 is None else w1['land_1_frames_B']['floor-la1'], 'the_first_sheets_figure': w1},
               'approved': {'file': p1.APPROVED, 'sha256': appr_sha}, 'windows': {}, 'pages': []}
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    for old in os.listdir(OUT):
        if 'second sheet' in old: os.remove(os.path.join(OUT, old))
    for win, (WORD, word) in WINDOWS.items():
        Wn, Hn = (1920, 1080) if win == 'wide' else (1179, 2556)
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        assert (cfg['width'], cfg['height']) == (Wn, Hn)
        base = pk['windows'][win]
        got = {}; layer_far = {}; win_key = win
        for view in (closer, FAR):
            pxl = base / view
            corner = (KNIGHT_AT[0] - Wn / 2 / pxl, KNIGHT_AT[1] - Hn / 2 / pxl)
            box = (corner[0], corner[1], corner[0] + Wn / pxl, corner[1] + Hn / pxl)
            full = g2.compose(tile, box, cut, kit)
            bare = full.resize((Wn, Hn), Image.LANCZOS)
            only = g2.compose(tile, box, cut, kit, layers=()).resize((Wn, Hn), Image.LANCZOS)
            assert not np.array_equal(np.asarray(bare), np.asarray(only)), (win, view, 'the ground with its large shapes equals the bed alone')
            cols = [round((n * tl - corner[0]) * pxl, 1) for n in range(math.ceil(corner[0] / tl), math.floor(box[2] / tl) + 1)]
            rows = [round((n * tl - corner[1]) * pxl, 1) for n in range(math.ceil(corner[1] / tl), math.floor(box[3] / tl) + 1)]
            layer = p1.bodies_on((Wn, Hn), pxl, (Wn / 2, Hn / 2))
            still = p1.over(bare, layer)
            diff = np.abs(np.asarray(still).astype(int) - np.asarray(bare).astype(int)).max(2) > 12
            sizes, about = {}, {}
            for part, key, (dx, dy) in p1.BODIES:
                cx, cy = Wn / 2 + dx * pxl, Hn / 2 + dy * pxl
                man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
                reach = man['size']['L'] * pxl * 0.72
                x0, x1 = int(cx - reach), int(cx + reach); y0, y1 = int(cy - 1.75 * reach), int(cy + 0.5 * reach)
                bx = p1.box_of(diff[y0:y1, x0:x1])
                sizes[part] = {'tall_px': bx[3] - bx[1], 'tall_L': round((bx[3] - bx[1]) / pxl, 3), 'the_plans_drawn_length_L': man['size']['L']}
                g = around(still, bare, pxl, cx, cy - 0.3 * man['size']['L'] * pxl, man['size']['L'] * 0.9, 0.2)
                about[part] = {'luminance_5th_median': [round(float(np.percentile(g, q)), 4) for q in (5, 50)], 'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2),
                               'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2), 'px_read': int(g.size)}
            kb = p1.box_of(diff[int(Hn / 2 - 1.3 * pxl):int(Hn / 2 + 0.6 * pxl), int(Wn / 2 - 0.85 * pxl):int(Wn / 2 + 0.85 * pxl)])
            sizes['the knight on his horse'] = {'wide_px': kb[2] - kb[0], 'wide_L': round((kb[2] - kb[0]) / pxl, 3)}
            if view == FAR: layer_far[win_key] = layer
            got[view] = {'pxl': pxl, 'corner': corner, 'bare': bare, 'only': only, 'still': still, 'cols': cols, 'rows': rows, 'sizes': sizes, 'about': about, 'whole': read(np.asarray(bare))}
        a, bfar = got[closer], got[FAR]
        assert not np.array_equal(np.asarray(a['still']), np.asarray(bfar['still'])), (win, 'the two views are equal px for px')
        ratios = {}
        for part in a['sizes']:
            k = 'tall_px' if 'tall_px' in a['sizes'][part] else 'wide_px'
            ratios[part] = round(a['sizes'][part][k] / bfar['sizes'][part][k], 3)
            assert abs(a['sizes'][part][k] - bfar['sizes'][part][k] / closer) <= 3, (win, part, a['sizes'][part], bfar['sizes'][part])
        cw, ch = CROP[win]
        cells, strips = {}, []
        for view, g in got.items():
            x0, y0 = int(Wn / 2 - cw / 2), int(Hn / 2 - ch * 0.56)
            pic = p1.margins(g['still'].crop((x0, y0, x0 + cw, y0 + ch)), [c - x0 for c in g['cols'] if x0 <= c < x0 + cw], [r_ - y0 for r_ in g['rows'] if y0 <= r_ < y0 + ch])
            name = 'THE CLOSER START' if view == closer else 'THE FAR VIEW'
            cells[view] = (f"{name}, a view of {view:.2f}: {g['pxl']:.2f} px to one L; the middle {cw}x{ch} of the window, 100 percent. The tile is drawn at {g['pxl'] / cut:.3f} of its cut size.", pic, [])
            sw, sh = int(STRIP_L[0] * g['pxl']), int(STRIP_L[1] * g['pxl'])
            sx, sy = int(Wn / 2 - 0.53 * sw), int(Hn / 2 - 0.78 * sh)
            st = g['still'].crop((sx, sy, sx + sw, sy + sh)).resize((sw * 3, sh * 3), Image.NEAREST)
            ab = g['about']['body-la1-boar-raider']
            strips.append((f"{name}: the three bodies, 300 percent, nearest px. On this still: the Ogre-Knight {g['sizes']['body-la1-ogre-knight']['tall_px']} px tall with his outline, the Boar Raider {g['sizes']['body-la1-boar-raider']['tall_px']} px, "
                           f"the knight on his horse {g['sizes']['the knight on his horse']['wide_px']} px across. The ground within a fifth of a L of the Boar Raider, read off this still without him: its median {ab['contrast_at_the_median']} to 1 against his outline, its darkest twentieth {ab['contrast_at_the_darkest_twentieth']} to 1.", st, []))
        # THE QUESTION OF THE OUTLINE: the Boar Raider at the far view on the ground as laid and on the same ground lifted.
        fv = got[FAR]; part, key, (dx, dy) = p1.BODIES[1]
        man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
        bx_, by_ = Wn / 2 + dx * fv['pxl'], Hn / 2 + dy * fv['pxl']
        lw, lh = int(LIFT_L[0] * fv['pxl']), int(LIFT_L[1] * fv['pxl'])
        lx, ly = int(bx_ - lw / 2), int(by_ - 0.66 * lh)
        la1_med = g2.median_luminance(la1_base); lift_cells, lift_facts, seen = [], [], []
        for share in LIFTS:
            want_l = target + share * (la1_med - target)
            k = 1.0 if share == 0 else g2.gain_to(tile, want_l)[1]
            ground = Image.fromarray(np.clip(np.asarray(fv['bare']).astype(np.float32) * k + 0.5, 0, 255).astype(np.uint8))
            st_ = p1.over(ground, layer_far[win_key])
            g = around(st_, ground, fv['pxl'], bx_, by_ - 0.3 * man['size']['L'] * fv['pxl'], man['size']['L'] * 0.9, 0.2)
            f = {'share_of_the_way_to_land_1s_median_luminance': share, 'gain': round(k, 3), 'the_beds_median_luminance': round(want_l, 4),
                 'about_the_boar_raider': {'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2)}}
            lift_facts.append(f)
            piece = st_.crop((lx, ly, lx + lw, ly + lh)); seen.append(np.asarray(piece))
            both = Image.new('RGB', (lw + 12 + lw * 3, lh * 3), p25.PAPER); both.paste(piece, (0, 0)); both.paste(piece.resize((lw * 3, lh * 3), Image.NEAREST), (lw + 12, 0))
            what = 'THE GROUND AS LAID (the approved open ground\'s median luminance)' if share == 0 else (f"THE SAME STILL'S GROUND WITH ONE GAIN MORE, {k:.2f}: " + ('half the way to' if share == 0.5 else 'at') + " land 1's median luminance. NOT BUILT: shown for the question")
            lift_cells.append((f"{what}. The Boar Raider at the far view, 100 percent and 300 percent (nearest px). The ground within a fifth of a L of him, off the still without him: {f['about_the_boar_raider']['contrast_at_the_median']} and {f['about_the_boar_raider']['contrast_at_the_darkest_twentieth']} to 1 against his outline (land 1's tile {numbers['the_outline']['land_1_base_tile']['contrast_at_the_median']} and {numbers['the_outline']['land_1_base_tile']['contrast_at_the_darkest_twentieth']}).", both, []))
        for i in range(1, len(seen)): assert not np.array_equal(seen[i], seen[i - 1]), (win, 'two lifts are equal px for px')
        # THE REPEAT: the far view whole. The wide window at a third; the upright phone at 100 percent.
        far = got[FAR]
        times = f"The bed's tile repeats every {tl:.2f} L: {Wn / far['pxl'] / tl:.1f} times across this window, {Hn / far['pxl'] / tl:.1f} times down; what the hash lays does not repeat with it."
        if win == 'wide':
            rep = (f"THE WHOLE WINDOW AT THE FAR VIEW, a third of its size, the three bodies in it. {times}", p1.margins(far['still'].resize((Wn // THIRD, Hn // THIRD), Image.LANCZOS), [c / THIRD for c in far['cols']], [r_ / THIRD for r_ in far['rows']]), [])
        else:
            rep = (f"THE WHOLE WINDOW AT THE FAR VIEW, {Wn}x{Hn}, 100 percent, the three bodies in it. {times}", p1.margins(far['still'], far['cols'], far['rows']), [])
        # THE TILE LINE: the bed alone at a cross of the tile, the closer start, and the step across its two lines.
        qw, qh = CROSS
        pxc = base / closer
        cross_corner = (tl - qw / 2 / pxc, tl - qh / 2 / pxc)
        cbox = (cross_corner[0], cross_corner[1], cross_corner[0] + qw / pxc, cross_corner[1] + qh / pxc)
        cpic = g2.compose(tile, cbox, cut, kit, layers=()).resize((qw, qh), Image.LANCZOS)
        p = np.asarray(cpic).astype(float); c = qw // 2; r_ = qh // 2
        seam = {'step_across_the_upright_line': round(float(np.abs(p[:, c] - p[:, c - 1]).mean()), 2), 'step_between_two_columns_elsewhere': round(float(np.mean([np.abs(p[:, x] - p[:, x - 1]).mean() for x in range(40, qw - 40, 37) if abs(x - c) > 6])), 2),
                'step_across_the_level_line': round(float(np.abs(p[r_] - p[r_ - 1]).mean()), 2), 'step_between_two_rows_elsewhere': round(float(np.mean([np.abs(p[y] - p[y - 1]).mean() for y in range(30, qh - 30, 29) if abs(y - r_) > 6])), 2)}
        line_cell = (f"THE TILE LINE: the bed alone (nothing laid on it), the closer start, 100 percent, a cross of the tile in the middle. The step across the upright line {seam['step_across_the_upright_line']} beside {seam['step_between_two_columns_elsewhere']} elsewhere; across the level line {seam['step_across_the_level_line']} beside {seam['step_between_two_rows_elsewhere']}.",
                     p1.margins(cpic, [qw / 2], [qh / 2]), [])
        # A DANGER MARK'S RED, the far view: the lane and the ring on the palest and the darkest ground of the window.
        marks = marks_for(win, far['pxl'])
        floor_l = p25.luminance(np.asarray(far['bare']).reshape(-1, 3)).reshape(Hn, Wn)
        mark_cells, mark_facts = [], {}
        for kind in ('ring', 'lane'):
            arr, m = marks[kind]
            if kind == 'lane':
                mid = round((m['lengthL'] / 2 - m['x0L']) * m['px']); half = round(LANE_SHOWN_L / 2 * m['px'])
                arr = arr[:, mid - half:mid + half]
            cover = 1 - arr[..., 0]
            where = place(floor_l, cover)
            mark_facts[kind] = {'attack': m['attack'], 'share_of_its_tell': m['t'], 'parts_of_the_painter': m['parts'], 'outset_L': m['outsetL']}
            for which in ('palest', 'darkest'):
                left, top, mean = where[which]
                h, w = arr.shape[:2]
                marked = lay_mark(far['bare'], arr, left, top).crop((left, top, left + w, top + h))
                bare = far['bare'].crop((left, top, left + w, top + h))
                assert not np.array_equal(np.asarray(marked), np.asarray(bare)), (win, kind, which, 'the still with the mark equals the still without it')
                d = np.abs(np.asarray(marked).astype(int) - np.asarray(bare).astype(int)).max(2) > 6
                bx = p1.box_of(d)
                want = 2 * ((m['outerL'] if kind == 'ring' else m['radiusL']) + m['outsetL']) * m['px']
                tall = bx[3] - bx[1]
                assert abs(tall - want) <= 3, (win, kind, which, 'the mark on the still is not the size the painter laid', tall, want)
                inside = cover > 0.5
                lm, lb = lum(np.asarray(marked)[inside]), lum(np.asarray(bare)[inside])
                cm, cb = np.asarray(marked)[inside].mean(0), np.asarray(bare)[inside].mean(0)
                f = {'left_top_px': [left, top], 'the_grounds_mean_luminance_under_it': round(mean, 4), 'across_px_on_the_still': tall, 'across_px_as_laid': round(want, 1),
                     'mean_colour_with_the_mark': [round(float(v), 1) for v in cm], 'mean_colour_without': [round(float(v), 1) for v in cb],
                     'red_over_green_with_the_mark': round(float(cm[0] / cm[1]), 3), 'red_over_green_without': round(float(cb[0] / cb[1]), 3),
                     'contrast_of_the_mark_to_its_ground': round(ratio(float(lm.mean()), float(lb.mean())), 2)}
                mark_facts[kind][which] = f
                what = (f"THE RING ({m['attack']}), whole" if kind == 'ring' else f"THE LANE ({m['attack']}), {LANE_SHOWN_L} L of it about its middle")
                mark_cells.append((f"{what}, on the {which.upper()} ground of the window (the ground's mean luminance under it {mean:.4f}), the far view, 100 percent. Across on this still {tall} px (as laid {want:.1f}). Its red over its green {f['red_over_green_with_the_mark']} (the ground's {f['red_over_green_without']}); "
                                   f"the mark's luminance to its ground's {f['contrast_of_the_mark_to_its_ground']} to 1.", marked, []))
        aw = 760 if win == 'wide' else 440
        appr_cell = (f"THE APPROVED PICTURE, key LA2 (Land 2, Blackwood Weald), {appr.width}x{appr.height} shown {aw} px wide. Its open ground gives the colour and the stuff, not the view; its mist is a layer of its own, later, and is not in the tile.", appr.resize((aw, round(aw * appr.height / appr.width)), Image.LANCZOS), [])
        o = numbers['the_outline']; d_ = {w_: v for w_, v in pk['windows'].items()}
        bo = got[FAR]['about']['body-la1-boar-raider']
        wt = numbers['a_dry_weight']
        common = [
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: 5 made for this sheet, 5 kept as working pictures, 0 approved (with the first sheet's two: 7 made, 7 kept as working, 0 approved); the tool's files, bytes untouched, under assets-src/floor-la2/original/: "
             f"floor2_base_t2.png and floor2_base_t3.png (the bed, {raw['bed_upper'].width}x{raw['bed_upper'].height} each; sha256 {sha['bed_upper'][:12]}... and {sha['bed_lower'][:12]}...), floor2_moss_t1.png (a moss bed edge to edge; {sha['moss'][:12]}...), floor2_paving_t1.png (nine cut-outs of sunk slabs, with alpha; {sha['paving'][:12]}...), floor2_bits_t1.png (ten cut-outs of small growth, with alpha; {sha['growth'][:12]}...). "
             f"BY SCRIPT (assets-src/floor-la2/ground2.py and proof_second.py): the two bed takes' colours sent to their common colour (land 1's cast), take 2 joined over take 3 and the pair made to repeat (land 1's join, an overlap of {overlap} px: a tile of {tile.shape[0]} px), the bed's balance moved {g2.TINT_SHARE:.1f} of the way to the approved open ground's and one gain of {bed_facts['gain']} to its median luminance; the moss beds' alpha (land 1's wear, seeded noise); the cut of the cut-outs by their alpha; the paving laid at {g2.PAVING_SCALE} of its px and the growth at {g2.BITS_SCALE['fern']} (the roots at {g2.BITS_SCALE['root_long']}), never up; "
             "THE PLACE OF EVERY THING BUT THE BED BY A HASH of its cell and the game's seed; the laying, the scaling to the window (Lanczos), the three bodies (as on the first sheet; no shadow under them), the crops and this page. "
             "THE DANGER MARKS are the game's own painter's parts (src/world/marks, paintDanger with the card alone: no chevron of a lane, no fuse), read a pixel at a time by tests/world/floors/dev/mark-on-floor.ts and laid over the ground by this script; the lane's and the ring's lengths are the rules', read from a ride (the marks painter's ticks.mjs)."),
            ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, and the knight and the two bodies are as that main holds them; the cut of T50 is not in it). The data's start of the view on this tree: {start:.2f}; the closer start drawn here is the choice {closer:.2f}. Nothing of this sheet is packed and nothing is in src/."),
            ('THE MARGINS', "A BLACK TICK in the margin over a picture and at its left stands at a line of the bed's tile: where the tile ends and begins again. Two ticks over a picture are one tile apart. No tick is drawn on a picture. The 300 percent strips and the marks' cells carry no tick."),
        ]
        page1 = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault),
            ('WHAT THIS IS', f"The lead's rulings of Dec 6, 2026, 1:25 AM MT on the first sheet's four questions, built: (a) the bed's tile from two takes, {tile.shape[0]} px, {tl:.2f} L (land 1's comes round every {la1_base.shape[0] / la1_px:.2f} L); (b) the approved picture's large shapes placed by a hash: slanting roads of sunk slabs from a take of their own, moss beds, single leaves, the small growth; "
             f"(c) the bed cooler and a little lighter, aimed at the approved open ground; (d) cut at {cut:.2f} px to one L. {WORD}. " + ("Page 1 of 2: the ground and the three bodies, at 100 and at 300 percent. Page 2: a danger mark's red, the tile line, the question of the outline." if win == 'wide' else "Page 1 of 3: the ground and the three bodies at 100 percent. Page 2: a danger mark's red, the tile line. Page 3: the three bodies at 300 percent, the question of the outline.") + " WORKING pictures, not approved: what Brandon has not seen is not approved."),
        ] + common[:2] + [
            ('MEASURED BY THIS SCRIPT', f"THE PX TO ONE L (the packer's own sum, parted by the view): this window {base:.2f} at the far view and {base / closer:.2f} at the closer start; the tile is cut at {cut:.2f} and is drawn at {pk['windows']['ipad'] / closer / cut:.3f} of its cut size on the iPad at the closer start, {d_['phoneUpright'] / closer / cut:.3f} on the phones, {d_['wide'] / closer / cut:.3f} in the wide window: never above it. "
             f"THE BED'S COLOUR: the approved open ground (the picture's box of shares {g2.OPEN_GROUND}) has a median luminance of {target:.4f} and a median colour of {tuple(int(v) for v in numbers['the_approved_open_ground']['median_colour'])}; the two takes joined {bed_facts['median_luminance_before_the_gain']} and {tuple(int(v) for v in bed_facts['median_colour_of_the_joined_takes'])}; the bed as laid {bed_facts['median_luminance_after']} and {tuple(int(v) for v in bed_facts['median_colour_of_the_bed'])}. "
             f"THE DARK OUTLINE (its own px {e}) AGAINST THE GROUND, the ground's median and its darkest twentieth: THIS BED {o['the_bed_of_this_sheet']['contrast_at_the_median']} and {o['the_bed_of_this_sheet']['contrast_at_the_darkest_twentieth']} to 1; the first sheet's take {o['the_first_sheets_take']['contrast_at_the_median']} and {o['the_first_sheets_take']['contrast_at_the_darkest_twentieth']}; "
             f"the approved open ground itself {o['the_approved_open_ground']['contrast_at_the_median']} and {o['the_approved_open_ground']['contrast_at_the_darkest_twentieth']}; land 1's tile {o['land_1_base_tile']['contrast_at_the_median']} and {o['land_1_base_tile']['contrast_at_the_darkest_twentieth']}. "
             f"THE BOAR RAIDER AT THE FAR VIEW IN THIS WINDOW, the ground within a fifth of a L of him read off the still without him: {bo['contrast_at_the_median']} and {bo['contrast_at_the_darkest_twentieth']} to 1. "
             f"THE TWO VIEWS DIFFER: the stills of {closer:.2f} and {FAR:.2f} are not equal px for px (asserted), and each body's size, read off the still less the same still without its bodies, stands {', '.join(f'{v}' for v in ratios.values())} times larger at the closer start (the views' ratio {1 / closer:.3f}; asserted within 3 px). THE GROUND WITH ITS LARGE SHAPES is not the bed alone px for px (asserted, each view)."),
            ('A DRY FIGURE OF THE WEIGHT (a sum by this script; no pack was made)', f"The bed's tile {wt['the_tile_B'] / 1e6:.1f} megabytes; what the hash lays, every cut-out once: the paving {wt['the_lay_B']['paving'] / 1e6:.1f}, the moss beds {wt['the_lay_B']['moss_beds'] / 1e6:.1f}, the growth and the leaves {(wt['the_lay_B']['growth'] + wt['the_lay_B']['leaves']) / 1e6:.2f}: the ground {wt['the_ground_sum_B'] / 1e6:.1f} megabytes as frames"
             + ('' if wt['land_1_floor_frames_B'] is None else f", beside land 1's floor part at {wt['land_1_floor_frames_B'] / 1e6:.1f} (which holds its solids too)") + ". The walls and the props of land 2 are not drawn yet; the first sheet's figure for them stands (about 20 megabytes over land 1 for the whole base), and the room is asked of the sheets builder before any pack."),
            common[2],
        ]
        mf = mark_facts
        page2 = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault),
            ('WHAT THIS IS', f"Page 2 of {2 if win == 'wide' else 3}, {WORD}: A DANGER MARK'S RED ON LAND 2'S GROUND at the far view, {far['pxl']:.2f} px to one L: a ring ({mf['ring']['attack']}, the rules' own ring of a ride of LA1.1) and a lane ({mf['lane']['attack']}, the Boar Raider's), each at {MARK_T} of its tell, each on the palest and on the darkest ground of this window (the place found by this script: the mean luminance under the mark at every place it lies whole in the window). And the tile line" + ("; and the Boar Raider at the far view on the ground as laid and on the same ground lifted (a question, not built)" if win == 'wide' else "") + ". WORKING pictures, not approved."),
        ] + common[:2] + [
            ('MEASURED BY THIS SCRIPT', "A STILL WITH A MARK IS NOT THE STILL WITHOUT IT px for px (asserted, each of the four), and the mark's size is read off their difference and stands within 3 px of the size the painter laid (asserted; the figures stand over each cell). "
             f"THE RED: on the palest ground the ring's red over its green is {mf['ring']['palest']['red_over_green_with_the_mark']} (the ground's {mf['ring']['palest']['red_over_green_without']}) and the lane's {mf['lane']['palest']['red_over_green_with_the_mark']} ({mf['lane']['palest']['red_over_green_without']}); on the darkest the ring's {mf['ring']['darkest']['red_over_green_with_the_mark']} ({mf['ring']['darkest']['red_over_green_without']}) and the lane's {mf['lane']['darkest']['red_over_green_with_the_mark']} ({mf['lane']['darkest']['red_over_green_without']}). "
             f"THE MARK'S LUMINANCE TO ITS GROUND'S: ring {mf['ring']['palest']['contrast_of_the_mark_to_its_ground']} (palest) and {mf['ring']['darkest']['contrast_of_the_mark_to_its_ground']} (darkest) to 1; lane {mf['lane']['palest']['contrast_of_the_mark_to_its_ground']} and {mf['lane']['darkest']['contrast_of_the_mark_to_its_ground']}. "
             f"THE TILE LINE of the bed alone: the step across the upright line {seam['step_across_the_upright_line']} beside {seam['step_between_two_columns_elsewhere']} elsewhere; across the level line {seam['step_across_the_level_line']} beside {seam['step_between_two_rows_elsewhere']}. "
             f"THE BOAR RAIDER ON THE GROUND LIFTED (three stills of one place, not equal px for px, asserted): as laid {lift_facts[0]['about_the_boar_raider']['contrast_at_the_median']} and {lift_facts[0]['about_the_boar_raider']['contrast_at_the_darkest_twentieth']} to 1; half the way to land 1's luminance {lift_facts[1]['about_the_boar_raider']['contrast_at_the_median']} and {lift_facts[1]['about_the_boar_raider']['contrast_at_the_darkest_twentieth']}; at land 1's {lift_facts[2]['about_the_boar_raider']['contrast_at_the_median']} and {lift_facts[2]['about_the_boar_raider']['contrast_at_the_darkest_twentieth']}."),
            common[2],
        ]
        M = 2 if win == 'wide' else 3
        title = lambda n, what: f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, the second sheet, {what}, {word}, by script and not the game, the bodies as on main {MAIN[:8]} - second sheet page {n} of {M}"
        name = lambda n, what: f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, second sheet page {n} of {M}, {what}, {word}, by script and not the game, the bodies as on main {MAIN[:8]}"
        under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 5 made, 5 kept as working. Tree {here}."
        lift_block = ('THE QUESTION OF THE OUTLINE: THE BOAR RAIDER AT THE FAR VIEW ON THE GROUND AS LAID AND LIFTED (the lift is not built)', [lift_cells])
        strip_block = ('THE THREE BODIES AT 300 PERCENT', [strips])
        if win == 'wide':
            blocks1 = [(f"{WORD}: LAND 2'S GROUND AT THE GAME'S TWO VIEWS, 100 percent, beside the approved picture", [[cells[closer], appr_cell], [cells[FAR], rep]]), strip_block]
        else:
            blocks1 = [(f"{WORD}: THE FAR VIEW WHOLE AT 100 PERCENT (the repeat), THE CLOSER START, THE APPROVED PICTURE", [[rep, cells[closer], appr_cell]])]
        p35.page(title(1, 'the cooler bed of two takes and the large shapes by a hash, the closer start and the far view beside the approved picture'), under, page1, blocks1, name(1, 'the cooler bed and the large shapes at the two views'), numbers)
        blocks2 = [(f"{WORD}: A DANGER MARK'S RED AT THE FAR VIEW, 100 percent: THE RING", [mark_cells[:2]]),
                   ('THE LANE, AND THE TILE LINE', [mark_cells[2:] + [line_cell]])]
        if win == 'wide': blocks2.append(lift_block)
        p35.page(title(2, 'a danger mark\'s red, a ring and a lane of the game\'s own painter, on its palest and darkest ground at the far view'), under, page2, blocks2, name(2, 'a danger mark\'s red, a ring and a lane, at the far view'), numbers)
        if win != 'wide':
            page3 = [page2[0], ('WHAT THIS IS', f"Page 3 of 3, {WORD}: the three bodies at 300 percent at the two views, and THE QUESTION OF THE OUTLINE: the Boar Raider at the far view on the ground as laid and on the same ground with one gain more (not built). A sheet stays under its limit of bytes: these stand on a page of their own. WORKING pictures, not approved.")] + common[:2] + [page2[-2], common[2]]
            p35.page(title(3, 'the three bodies at 300 percent, and the Boar Raider at the far view on the ground as laid and lifted'), under, page3, [strip_block, lift_block], name(3, 'the three bodies at 300 percent and the Boar Raider on the ground lifted'), numbers)
        numbers['windows'][win] = {'views': {f'{v:.2f}': {'px_to_one_L': round(g['pxl'], 3), 'sizes_on_the_still': g['sizes'], 'the_ground_about_each_body': g['about'], 'the_whole_windows_ground': g['whole'],
                                                         'lines_of_the_tile_px': {'cols': g['cols'], 'rows': g['rows']}} for v, g in got.items()},
                                   'times_larger_at_the_closer_start': ratios, 'the_two_views_differ_px_for_px': True, 'the_tile_line': seam, 'the_marks': mark_facts, 'the_boar_raider_at_the_far_view_on_the_ground_lifted': lift_facts}
    json.dump(numbers, open(os.path.join(OUT, 'second-sheet.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
