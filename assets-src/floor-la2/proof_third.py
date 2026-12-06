"""LAND 2, ITS GROUND, THE THIRD SHEET (the lead's mail of Dec 6, 2026, 1:57 AM MT: his three YES on the second
sheet's questions and his points 4 and 5). THE LAST SHEET BEFORE A PACK. Nothing packed, nothing in src/.

  node src/world/marks/dev/ticks.mjs                    (the marks painter's own tool; out/work/marks-paint/ticks.json)
  python3 assets-src/floor-la2/proof_third.py           (runs tests/world/floors/dev/mark-on-floor.ts itself, by vitest)

Eight pages into assets-src/floor-la2/proof/, JPEG, and third-sheet.json beside them: the wide window (two), the
upright phone (three: a page stays under its limit of bytes), the iPad and the sideways phone at the closer start (one still each, whole, 100 percent),
and the pieces (the sixteen road figures, the roots take, the new lower bed take). All of it is laid BY THIS
SCRIPT (ground3.py and ground2.py beside it) and nothing by the game:
  - THE BED: the tile of two takes (floor2_base_t2.png over the new floor2_base_t4.png), joined and made to
    repeat by land 1's join, and LIFTED: one gain to a median luminance half the way from the approved open
    ground's to land 1's tile's;
  - THE ROADS: sixteen figures (runs on the game's two slanting bearings, bends, forks) of WHOLE SLABS of the new
    slab take, tops alone with the take's own sunk joint; one figure at most in a great cell of the world, which
    figure by the cell's place on a square of four by four: none twice within one window;
  - THE SMALL GROWTH IN CLUMPS, at three sizes; the moss beds and single leaves as on the second sheet; a root
    of the new roots take here and there;
  - the knight and two bodies of land 1 as on the first sheet; a danger mark's ring and lane as on the second.
PROVED before a page is written: the stills of the two views differ px for px and the bodies' sizes, read off
the stills, stand as the views' ratio; each body is as tall in L on the iPad's and the sideways phone's still
as in the wide window's; a still with a mark differs from the same still without it and the mark's size is
read off that difference; the ground with its lay differs from the bed alone; NO ROAD FIGURE STANDS TWICE in a
window at the far view (each still, and a count over many places of each of the four windows).
"""
import json, math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof_first as p1    # noqa: E402
import proof_second as p2   # noqa: E402  (the marks, the ground about a body)
import ground2 as g2        # noqa: E402
import ground3 as g3        # noqa: E402
p25, p35 = p1.p25, p1.p35

ROOT, OUT, MODEL, MAIN = p1.ROOT, p1.OUT, p1.MODEL, p1.MAIN
ORIG = {'bed_upper': 'original/floor2_base_t2.png', 'bed_lower': 'original/floor2_base_t4.png', 'moss': 'original/floor2_moss_t1.png',
        'slabs': 'original/floor2_slabs_t1.png', 'growth': 'original/floor2_bits_t1.png', 'roots': 'original/floor2_roots_t1.png'}
NEW = ('bed_lower', 'slabs', 'roots')          # the takes made for this sheet
WINDOWS = dict(p1.WINDOWS, ipad=('THE IPAD 2048x1536', 'the iPad'), phoneSideways=('THE SIDEWAYS PHONE 2556x1179', 'the sideways phone'))
TWO_VIEWS = ('wide', 'phoneUpright')           # these are drawn at both views; the other two at the closer start alone
FAR = 1.0
CROP, STRIP_L, CROSS, THIRD = p1.CROP, p1.STRIP_L, p1.CROSS, p1.THIRD
# PLACES OF THIS SHEET ALONE: where the knight stands in the world, in L (the end of a road over him, bare bed under the three).
KNIGHT_AT = (20.5, 12.2)
LANE_SHOWN_L, MARK_T = p2.LANE_SHOWN_L, p2.MARK_T
# THE COUNT OF THE ROADS: so many places of each window at the far view, over a square of the world of this side (L), by a seeded draw.
PLACES, PLACES_OVER_L = 4000, 900.0
SQUARE_L = 3.0                                 # the growth is counted in squares of this side
FAULT = os.path.join(HERE, 'third-sheet-faults.txt')
ROOM = os.path.join(HERE, 'third-sheet-room.txt')
SECOND = os.path.join(OUT, 'second-sheet.json')
lum, ratio = p2.lum, p2.ratio


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(p2.WORK, exist_ok=True)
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
    approved_l = g2.median_luminance(open_ground)
    la1 = json.load(open(os.path.join(ROOT, 'assets-src/floor-la1/part.json')))
    la1_px = la1['size']['px'] / la1['size']['L']
    la1_base = np.asarray(Image.open(os.path.join(ROOT, 'assets-src/floor-la1/base.png')).convert('RGB'))
    la1_l = g2.median_luminance(la1_base)
    target = approved_l + g3.LIFT_SHARE * (la1_l - approved_l)
    takes = [np.asarray(raw[k].convert('RGB')) for k in ('bed_upper', 'bed_lower')]
    tile, bed_facts, joined = g2.bed(takes, overlap, target, np.median(open_ground.reshape(-1, 3), 0))
    gain = bed_facts['gain']
    moss = np.clip(np.asarray(raw['moss'].convert('RGB')).astype(np.float32) * gain + 0.5, 0, 255).astype(np.uint8)
    slab_take = np.asarray(raw['slabs'].convert('RGB'))
    slab_rgb, slab_k = g3.slab_gain(slab_take, bed_facts['median_luminance_after'])
    kit, kit_sizes = g3.kit_of(slab_take, slab_rgb, raw['growth'], raw['roots'], moss, cut)
    figs = kit_sizes['figures']; sl = kit_sizes['the_slabs']
    sizes_l = [f['L'] for f in figs]
    tl = tile.shape[0] / cut
    edge = p1.edge_and_ground(tile)
    e = edge['the_outlines_luminance_median']
    def read(rgb):
        g = lum(rgb); return {'luminance_5th_median_95th': [round(float(np.percentile(g, q)), 4) for q in (5, 50, 95)],
                              'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2)}
    second = json.load(open(SECOND))
    # THE ROADS, COUNTED: at the far view, many places of each window; the figures of which a px may lie in it (by their boxes).
    rng = np.random.default_rng(g3.SEED)
    roads_count = {}
    for win in WINDOWS:
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        wl, hl = cfg['width'] / pk['windows'][win], cfg['height'] / pk['windows'][win]
        seen = []
        for _ in range(PLACES):
            x, y = rng.uniform(0, PLACES_OVER_L, 2)
            got = g3.seen_in((x, y, x + wl, y + hl), sizes_l)
            assert len(got) == len(set(got)), (win, 'a road figure stands twice in one window at the far view', got, x, y)
            seen.append(got)
        n = np.array([len(s) for s in seen])
        both = sum(1 for s in seen if len({figs[f]['kind'][-1] if figs[f]['kind'].startswith('run') else 'x' for f in s}) > 1 or any(not figs[f]['kind'].startswith('run') for f in s))
        roads_count[win] = {'the_window_L_at_the_far_view': [round(wl, 2), round(hl, 2)], 'places': PLACES, 'a_figure_twice_in_a_window': 0, 'figures_in_a_window_most': int(n.max()), 'figures_in_a_window_mean': round(float(n.mean()), 2),
                            'share_of_places_with_no_figure': round(float((n == 0).mean()), 3), 'share_of_places_with_a_road_that_show_two_bearings_or_a_bend_or_a_fork': round(both / max(1, int((n > 0).sum())), 3)}
    across = [f['slabs_across_least_median_most'][1] for f in figs]
    # A DRY FIGURE OF THE WEIGHT: four bytes a px; a plant once at its largest size (the smaller two are the same frame drawn smaller).
    area = lambda pics: sum(p.width * p.height * 4 for p in pics)
    lay_b = {'the_roads_every_used_slab_once_as_a_frame': sl['every_used_slabs_cell_once_as_a_frame_B'], 'the_roads_each_figure_one_frame': sl['the_figures_as_one_frame_each_B'],
             'the_roads_the_slab_field_once_as_one_frame': round(slab_take.shape[0] * g3.SLAB_SCALE) * round(slab_take.shape[1] * g3.SLAB_SCALE) * 4,
             'moss_beds': area(kit['beds']), 'growth_each_plant_once_at_its_largest': area([v[-1] for v in kit['growth'].values()]), 'leaves': area(kit['leaves']), 'roots': area(kit['roots'])}
    tile_b = int(tile.shape[0]) ** 2 * 4
    rest_b = lay_b['moss_beds'] + lay_b['growth_each_plant_once_at_its_largest'] + lay_b['leaves'] + lay_b['roots']
    frames_n = {'the_tile': 1, 'slabs': sl['slabs_used_by_the_figures'], 'moss_beds': len(kit['beds']), 'plants': len(kit['growth']), 'leaves': len(kit['leaves']), 'roots': len(kit['roots'])}
    w1 = p1.weight(cut, la1_px, int(tile.shape[0]))
    ground_b = tile_b + rest_b + lay_b['the_roads_every_used_slab_once_as_a_frame']
    # THE PACKER'S OWN CUT is the view at 1.00 (the sheets builder's answer, third-sheet-room.txt): the same sums by area at that cut.
    at_far = (pk['pxPerL'] / cut) ** 2
    far_b = {'px_to_one_L': pk['pxPerL'], 'share_by_area': round(at_far, 4), 'the_tile_px': round(int(tile.shape[0]) * pk['pxPerL'] / cut), 'the_tile_B': round(tile_b * at_far),
             'the_ground_with_slab_frames_B': round(ground_b * at_far), 'the_ground_with_the_slab_field_once_B': round((tile_b + rest_b + lay_b['the_roads_the_slab_field_once_as_one_frame']) * at_far),
             'the_ground_with_figure_frames_B': round((tile_b + rest_b + lay_b['the_roads_each_figure_one_frame']) * at_far)}
    room = open(ROOM).read().strip() if os.path.exists(ROOM) else 'ASKED, NOT ANSWERED YET.'
    numbers = {'made': 'python3 assets-src/floor-la2/proof_third.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'takes': {k: {'file': f'assets-src/floor-la2/{ORIG[k]}', 'sha256': sha[k], 'px': list(raw[k].size), 'mode': raw[k].mode, 'made_for_this_sheet': k in NEW} for k in ORIG},
               'the_datas_start_of_the_view': start, 'the_datas_choices': choices, 'the_closer_view_drawn': closer,
               'px_to_one_L_by_the_packers_sum': pk, 'land_2_cut_px_to_one_L': round(cut, 3),
               'the_bed': bed_facts, 'the_tile_L': round(tl, 3), 'the_lift': {'share_of_the_way_to_land_1': g3.LIFT_SHARE, 'the_approved_open_grounds_median_luminance': round(approved_l, 4), 'land_1s_tiles': round(la1_l, 4), 'asked': round(target, 4)},
               'the_slabs_gain': round(slab_k, 4), 'the_roads': {'figures': figs, 'the_slabs': sl, 'counted_at_the_far_view': roads_count, 'slabs_across_at_the_median_of_each_figure': across,
                                                                'great_cell_L': g3.GREAT_CELL, 'share_of_cells_with_a_figure': g3.FIGURE_SHARE, 'play_L': g3.FIGURE_PLAY, 'square': g3.SQUARE, 'half_widths_L': g3.HALF_WIDTHS, 'slab_scale': g3.SLAB_SCALE},
               'the_growth': {'sizes_of_the_takes_px': g3.SIZES, 'size_shares': g3.SIZE_SHARES, 'clump_lattice_L': g3.CLUMP_L, 'plant_cell_L': g3.PLANT_CELL, 'bare_under': g3.BARE, 'thick_over': g3.THICK, 'px': kit_sizes['growth_px']},
               'the_roots': {'scale': g3.ROOT_SCALE, 'L': kit_sizes['roots_L'], 'cell_L': g3.ROOT_CELL, 'share': g3.ROOT_SHARE},
               'the_outline': {'its_luminance_median': e, 'the_bed_of_this_sheet': read(tile), 'land_1_base_tile': read(la1_base), 'the_second_sheets_bed': second['the_outline']['the_bed_of_this_sheet']},
               'a_dry_weight': {'the_tile_B': tile_b, 'the_lay_B': lay_b, 'the_ground_sum_B_with_the_roads_as_slab_frames': ground_b, 'at_the_packers_own_cut': far_b, 'the_room': room, 'frames': frames_n, 'frames_sum': sum(frames_n.values()),
                                'the_second_sheets_ground_B': second['a_dry_weight']['the_ground_sum_B'], 'land_1_floor_frames_B': None if w1 is None else w1['land_1_frames_B']['floor-la1'], 'the_first_sheets_figure': w1},
               'approved': {'file': p1.APPROVED, 'sha256': appr_sha}, 'windows': {}, 'pages': []}
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    for old in os.listdir(OUT):
        if 'third sheet' in old: os.remove(os.path.join(OUT, old))
    wt = numbers['a_dry_weight']; o = numbers['the_outline']
    n_new = len(NEW)
    kinds_n = {k: sum(1 for f in figs if f['kind'].startswith(k)) for k in ('run_a', 'run_b', 'bend', 'fork')}
    common = [
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: {n_new} made for this sheet, {n_new} kept as working pictures, 0 approved (land 2 so far: 10 made, 10 kept as working, 0 approved); the tool's files, bytes untouched, under assets-src/floor-la2/original/: "
         f"NEW: floor2_base_t4.png (the lower half of the bed, loose grit, in place of take 3's scaly one; {raw['bed_lower'].width}x{raw['bed_lower'].height}; sha256 {sha['bed_lower'][:12]}...), floor2_slabs_t1.png (a field of sunk flagstones edge to edge, tops alone; {raw['slabs'].width}x{raw['slabs'].height}; {sha['slabs'][:12]}...), floor2_roots_t1.png (three roots, with alpha; {raw['roots'].width}x{raw['roots'].height}; {sha['roots'][:12]}...). "
         f"FROM THE SECOND SHEET: floor2_base_t2.png (the upper half of the bed), floor2_moss_t1.png, floor2_bits_t1.png (the small growth and the leaves). NOT USED ANY MORE: floor2_base_t3.png, floor2_paving_t1.png (the raised slabs). "
         f"BY SCRIPT (assets-src/floor-la2/ground3.py, ground2.py, proof_third.py): the bed's join and repeat (land 1's, an overlap of {overlap} px: a tile of {tile.shape[0]} px), its balance moved {g2.TINT_SHARE:.1f} of the way to the approved open ground's and ONE gain of {gain} to the lifted luminance; the moss gained the same; the slab take one gain of {slab_k:.3f} (its slabs' median luminance {g3.SLABS_OVER_BED} times the bed's); "
         f"THE ROADS: the slabs of the take read one by one ({sl['slabs_read_in_the_take']} of them), each with its share of the take's own joint earth, and sixteen figures chosen of them along a line, WHOLE SLABS ALONE, laid at {g3.SLAB_SCALE} of the take's px; the growth at {g3.SIZES} of its take's px and the roots at {g3.ROOT_SCALE}, never up; "
         "THE PLACE OF EVERY THING BUT THE BED by a hash of its cell and the game's seed; the scaling to the window (Lanczos), the three bodies (as on the first sheet; no shadow under them), the crops and this page. "
         "THE DANGER MARKS are the game's own painter's parts (src/world/marks, paintDanger with the card alone), read a pixel at a time by tests/world/floors/dev/mark-on-floor.ts and laid over the ground by this script."),
        ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, and the knight and the two bodies are as that main holds them; the cut of T50 is not in it). The data's start of the view on this tree: {start:.2f}; the closer start drawn here is the choice {closer:.2f}. Nothing of this sheet is packed and nothing is in src/."),
        ('THE MARGINS', "A BLACK TICK in the margin over a picture and at its left stands at a line of the bed's tile: where the tile ends and begins again. Two ticks over a picture are one tile apart. No tick is drawn on a picture. The 300 percent strips, the marks' cells and the page of the pieces carry no tick."),
    ]
    weight_text = (f"The bed's tile {tile_b / 1e6:.1f} megabytes. THE ROADS, three ways to hold the same sixteen figures: (a) EACH USED SLAB ONCE AS A FRAME with its joint earth, {sl['slabs_used_by_the_figures']} frames, {lay_b['the_roads_every_used_slab_once_as_a_frame'] / 1e6:.1f} megabytes, a figure then a list of slabs in the data (MY PICK: any number of figures more costs nothing); "
                   f"(b) each figure one frame, 16 frames, {lay_b['the_roads_each_figure_one_frame'] / 1e6:.1f} megabytes (a slanting road in an upright box is mostly nothing); (c) the slab field once as one frame, {lay_b['the_roads_the_slab_field_once_as_one_frame'] / 1e6:.1f} megabytes, and the scene cuts each figure out of it by a mask. "
                   f"The moss beds {lay_b['moss_beds'] / 1e6:.1f}, the growth (each plant once, at its largest; the smaller sizes are the same frame drawn smaller) {lay_b['growth_each_plant_once_at_its_largest'] / 1e6:.2f}, the leaves {lay_b['leaves'] / 1e6:.2f}, the roots {lay_b['roots'] / 1e6:.2f}. "
                   f"THE GROUND WITH (a): {ground_b / 1e6:.1f} megabytes in {sum(frames_n.values())} frames (the second sheet's ground {wt['the_second_sheets_ground_B'] / 1e6:.1f}"
                   + ('' if wt['land_1_floor_frames_B'] is None else f"; land 1's floor part {wt['land_1_floor_frames_B'] / 1e6:.1f}, which holds its solids too") + "). "
                   f"ALL OF THAT IS AT THE CUT OF {cut:.2f} px to one L. AT THE PACKER'S OWN CUT, {pk['pxPerL']:.2f} px to one L (the view at 1.00), by area {at_far:.4f} of it: the tile {far_b['the_tile_px']} px, {far_b['the_tile_B'] / 1e6:.1f} megabytes; the ground with (a) {far_b['the_ground_with_slab_frames_B'] / 1e6:.1f}, with (c) {far_b['the_ground_with_the_slab_field_once_B'] / 1e6:.1f}, with (b) {far_b['the_ground_with_figure_frames_B'] / 1e6:.1f} megabytes. "
                   f"The walls, the props and the trees of land 2 are not drawn yet. The room: the sheets builder's answer stands on the page of the pieces.")
    rc = roads_count
    roads_text = (f"THE ROADS: {kinds_n['run_a']} runs rising to the right, {kinds_n['run_b']} falling to the right, {kinds_n['bend']} bends, {kinds_n['fork']} forks; a figure {min(f['L'][0] for f in figs)} to {max(f['L'][0] for f in figs)} L long, of {min(f['slabs'] for f in figs)} to {max(f['slabs'] for f in figs)} slabs, no group of fewer than {g3.GROUP_LEAST} (asserted); "
                  f"the slabs met by a line square to the road, the median of each figure: {min(across):g} to {max(across):g} (over the sixteen: {np.median(across):g}). "
                  f"NO FIGURE TWICE IN A WINDOW AT THE FAR VIEW (asserted): at {PLACES} places of each window, the most figures in one window and the share of places with none: "
                  + '; '.join(f"{WINDOWS[w][1]} {rc[w]['figures_in_a_window_most']} and {rc[w]['share_of_places_with_no_figure']}" for w in WINDOWS) + ". ")
    ipad_tall = {}
    for win, (WORD, word) in WINDOWS.items():
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        Wn, Hn = cfg['width'], cfg['height']
        base = pk['windows'][win]
        got = {}; layer_far = None
        for view in ((closer, FAR) if win in TWO_VIEWS else (closer,)):
            pxl = base / view
            corner = (KNIGHT_AT[0] - Wn / 2 / pxl, KNIGHT_AT[1] - Hn / 2 / pxl)
            box = (corner[0], corner[1], corner[0] + Wn / pxl, corner[1] + Hn / pxl)
            tally = {}
            bare = g3.compose(tile, box, cut, kit, tally=tally).resize((Wn, Hn), Image.LANCZOS)
            only = g3.compose(tile, box, cut, kit, layers=()).resize((Wn, Hn), Image.LANCZOS)
            assert not np.array_equal(np.asarray(bare), np.asarray(only)), (win, view, 'the ground with its lay equals the bed alone')
            assert len(tally['figures']) == len(set(tally['figures'])), (win, view, 'a road figure stands twice on this still', tally['figures'])
            # the growth in squares of SQUARE_L: how many hold none, how many plants the fullest holds
            sq = {}
            for cx, cy in tally['growth_at']: sq[(int(cx // SQUARE_L), int(cy // SQUARE_L))] = sq.get((int(cx // SQUARE_L), int(cy // SQUARE_L)), 0) + 1
            n_sq = max(1, round((box[2] - box[0]) / SQUARE_L) * round((box[3] - box[1]) / SQUARE_L))
            clumps = {'plants': tally['growth'], 'by_size_small_middle_large': tally['growth_by_size'], 'squares_of_L': SQUARE_L, 'squares': n_sq, 'squares_with_no_plant': n_sq - len(sq), 'the_fullest_square_holds': max(sq.values()) if sq else 0}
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
                g = p2.around(still, bare, pxl, cx, cy - 0.3 * man['size']['L'] * pxl, man['size']['L'] * 0.9, 0.2)
                about[part] = {'luminance_5th_median': [round(float(np.percentile(g, q)), 4) for q in (5, 50)], 'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2),
                               'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2), 'px_read': int(g.size)}
            kb = p1.box_of(diff[int(Hn / 2 - 1.3 * pxl):int(Hn / 2 + 0.6 * pxl), int(Wn / 2 - 0.85 * pxl):int(Wn / 2 + 0.85 * pxl)])
            sizes['the knight on his horse'] = {'wide_px': kb[2] - kb[0], 'wide_L': round((kb[2] - kb[0]) / pxl, 3)}
            if view == FAR: layer_far = layer
            got[view] = {'pxl': pxl, 'corner': corner, 'bare': bare, 'only': only, 'still': still, 'cols': cols, 'rows': rows, 'sizes': sizes, 'about': about, 'whole': read(np.asarray(bare)),
                         'figures': [figs[f]['kind'] for f in tally['figures']], 'clumps': clumps, 'roots': tally['roots']}
        a = got[closer]
        if win == 'wide': ipad_tall.update({k: v.get('tall_L', v.get('wide_L')) for k, v in a['sizes'].items()})
        for part, v in a['sizes'].items():      # each body as tall in L on this still as on the wide window's
            assert abs(v.get('tall_L', v.get('wide_L')) - ipad_tall[part]) * a['pxl'] <= 3, (win, part, v, ipad_tall[part])
        fault_row = ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault)
        under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet {n_new} made, {n_new} kept as working. Tree {here}."
        title = lambda what, n: f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, the third sheet, {what}, {word}, by script and not the game, the bodies as on main {MAIN[:8]} - third sheet, {n}"
        name = lambda what, n: f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, third sheet {n}, {what}, {word}, by script and not the game, the bodies as on main {MAIN[:8]}"
        def said(g): return (f"Roads on this still: {', '.join(g['figures']) if g['figures'] else 'none'}. The growth: {g['clumps']['plants']} plants at three sizes ({'/'.join(str(v) for v in g['clumps']['by_size_small_middle_large'])} small/middle/large); of the {g['clumps']['squares']} squares of {SQUARE_L:g} L in it "
                             f"{g['clumps']['squares_with_no_plant']} hold none and the fullest holds {g['clumps']['the_fullest_square_holds']}.")
        if win not in TWO_VIEWS:
            g = a
            ab = g['about']['body-la1-boar-raider']
            legend = [fault_row,
                      ('WHAT THIS IS', f"{WORD} AT THE CLOSER START, a view of {closer:.2f}: {g['pxl']:.2f} px to one L; ONE STILL, the whole window, 100 percent, the three bodies in it (the lead's mail of 1:57 AM: the iPad and the sideways phone at the closer start, one still each). The tile is drawn at {g['pxl'] / cut:.3f} of its cut size. {said(g)} WORKING pictures, not approved: what Brandon has not seen is not approved."),
                      ] + common[:2] + [
                      ('MEASURED BY THIS SCRIPT', f"On this still: the Ogre-Knight {g['sizes']['body-la1-ogre-knight']['tall_px']} px tall with his outline, the Boar Raider {g['sizes']['body-la1-boar-raider']['tall_px']} px, the knight on his horse {g['sizes']['the knight on his horse']['wide_px']} px across: each as tall in L as on the wide window's still at the closer start (asserted within 3 px). "
                       f"The ground within a fifth of a L of the Boar Raider, read off this still without him: {ab['contrast_at_the_median']} and {ab['contrast_at_the_darkest_twentieth']} to 1 against his outline (land 1's tile {o['land_1_base_tile']['contrast_at_the_median']} and {o['land_1_base_tile']['contrast_at_the_darkest_twentieth']}). THE GROUND WITH ITS LAY is not the bed alone px for px (asserted). No road figure stands twice on it (asserted). " + roads_text),
                      ('A DRY FIGURE OF THE WEIGHT (a sum by this script; no pack was made)', weight_text), common[2]]
            pic = p1.margins(g['still'], g['cols'], g['rows'])
            p35.page(title('one still of the whole window at the closer start', 'the closer start'), under, legend, [(f"{WORD}: THE CLOSER START, THE WHOLE WINDOW, 100 percent", [[(f"A view of {closer:.2f}, {g['pxl']:.2f} px to one L, {Wn}x{Hn}.", pic, [])]])], name('the whole window at the closer start', 'the closer start'), numbers)
            numbers['windows'][win] = {'views': {f'{closer:.2f}': {'px_to_one_L': round(g['pxl'], 3), 'sizes_on_the_still': g['sizes'], 'the_ground_about_each_body': g['about'], 'the_whole_windows_ground': g['whole'], 'roads': g['figures'], 'growth': g['clumps'], 'roots': g['roots']}}}
            continue
        bfar = got[FAR]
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
            nm = 'THE CLOSER START' if view == closer else 'THE FAR VIEW'
            cells[view] = (f"{nm}, a view of {view:.2f}: {g['pxl']:.2f} px to one L; the middle {cw}x{ch} of the window, 100 percent. The tile is drawn at {g['pxl'] / cut:.3f} of its cut size. In the whole window: {said(g)}", pic, [])
            sw, sh = int(STRIP_L[0] * g['pxl']), int(STRIP_L[1] * g['pxl'])
            sx, sy = int(Wn / 2 - 0.53 * sw), int(Hn / 2 - 0.78 * sh)
            st = g['still'].crop((sx, sy, sx + sw, sy + sh)).resize((sw * 3, sh * 3), Image.NEAREST)
            ab = g['about']['body-la1-boar-raider']
            strips.append((f"{nm}: the three bodies, 300 percent, nearest px. On this still: the Ogre-Knight {g['sizes']['body-la1-ogre-knight']['tall_px']} px tall with his outline, the Boar Raider {g['sizes']['body-la1-boar-raider']['tall_px']} px, "
                           f"the knight on his horse {g['sizes']['the knight on his horse']['wide_px']} px across. The ground within a fifth of a L of the Boar Raider, read off this still without him: its median {ab['contrast_at_the_median']} to 1 against his outline, its darkest twentieth {ab['contrast_at_the_darkest_twentieth']} to 1.", st, []))
        far = bfar
        times = f"The bed's tile repeats every {tl:.2f} L: {Wn / far['pxl'] / tl:.1f} times across this window, {Hn / far['pxl'] / tl:.1f} times down; what the hash lays does not repeat with it. {said(far)}"
        if win == 'wide':
            rep = (f"THE WHOLE WINDOW AT THE FAR VIEW, a third of its size, the three bodies in it. {times}", p1.margins(far['still'].resize((Wn // THIRD, Hn // THIRD), Image.LANCZOS), [c / THIRD for c in far['cols']], [r_ / THIRD for r_ in far['rows']]), [])
        else:
            rep = (f"THE WHOLE WINDOW AT THE FAR VIEW, {Wn}x{Hn}, 100 percent, the three bodies in it. {times}", p1.margins(far['still'], far['cols'], far['rows']), [])
        qw, qh = CROSS
        pxc = base / closer
        cross_corner = (tl - qw / 2 / pxc, tl - qh / 2 / pxc)
        cbox = (cross_corner[0], cross_corner[1], cross_corner[0] + qw / pxc, cross_corner[1] + qh / pxc)
        cpic = g3.compose(tile, cbox, cut, kit, layers=()).resize((qw, qh), Image.LANCZOS)
        p = np.asarray(cpic).astype(float); c = qw // 2; r_ = qh // 2
        seam = {'step_across_the_upright_line': round(float(np.abs(p[:, c] - p[:, c - 1]).mean()), 2), 'step_between_two_columns_elsewhere': round(float(np.mean([np.abs(p[:, x] - p[:, x - 1]).mean() for x in range(40, qw - 40, 37) if abs(x - c) > 6])), 2),
                'step_across_the_level_line': round(float(np.abs(p[r_] - p[r_ - 1]).mean()), 2), 'step_between_two_rows_elsewhere': round(float(np.mean([np.abs(p[y] - p[y - 1]).mean() for y in range(30, qh - 30, 29) if abs(y - r_) > 6])), 2)}
        line_cell = (f"THE TILE LINE: the bed alone (nothing laid on it), the closer start, 100 percent, a cross of the tile in the middle. The step across the upright line {seam['step_across_the_upright_line']} beside {seam['step_between_two_columns_elsewhere']} elsewhere; across the level line {seam['step_across_the_level_line']} beside {seam['step_between_two_rows_elsewhere']}.",
                     p1.margins(cpic, [qw / 2], [qh / 2]), [])
        marks = p2.marks_for(win, far['pxl'])
        floor_l = p25.luminance(np.asarray(far['bare']).reshape(-1, 3)).reshape(Hn, Wn)
        mark_cells, mark_facts = [], {}
        for kind in ('ring', 'lane'):
            arr, m = marks[kind]
            if kind == 'lane':
                mid = round((m['lengthL'] / 2 - m['x0L']) * m['px']); half = round(LANE_SHOWN_L / 2 * m['px'])
                arr = arr[:, mid - half:mid + half]
            cover = 1 - arr[..., 0]
            where = p2.place(floor_l, cover)
            mark_facts[kind] = {'attack': m['attack'], 'share_of_its_tell': m['t'], 'parts_of_the_painter': m['parts'], 'outset_L': m['outsetL']}
            for which in ('palest', 'darkest'):
                left, top, mean = where[which]
                h, w = arr.shape[:2]
                marked = p2.lay_mark(far['bare'], arr, left, top).crop((left, top, left + w, top + h))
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
        d_ = pk['windows']; bo = far['about']['body-la1-boar-raider']
        sec_bo = second['windows'].get(win, {}).get('views', {}).get('1.00', {}).get('the_ground_about_each_body', {}).get('body-la1-boar-raider')
        M = 3
        page1 = [fault_row,
            ('WHAT THIS IS', f"The lead's mail of Dec 6, 2026, 1:57 AM MT, built: (1) THE BED LIFTED half the way to land 1's luminance; (2) THE PAVING AGAIN, a top alone with a sunk joint and no side face, roads of whole slabs, no single slab; (3) the lower bed take and the roots again; (4) THE ROADS few and broad, on two bearings, with bends and forks, none twice in a window at the far view; (5) THE SMALL GROWTH IN CLUMPS at three sizes. {WORD}. "
             + ("Page 1 of 3: the ground at the two views, 100 percent. Page 2: a danger mark's red, the tile line. Page 3: the three bodies at 300 percent." if win == 'wide' else "Page 1 of 3: the far view whole at 100 percent. Page 2: a danger mark's red, the tile line. Page 3: the closer start at 100 percent and the three bodies at 300 percent.") + " The iPad and the sideways phone at the closer start and the pieces stand on pages of their own. THE LAST SHEET BEFORE A PACK. WORKING pictures, not approved: what Brandon has not seen is not approved."),
        ] + common[:2] + [
            ('MEASURED BY THIS SCRIPT', f"THE PX TO ONE L (the packer's own sum, parted by the view): this window {base:.2f} at the far view and {base / closer:.2f} at the closer start; the tile is cut at {cut:.2f} and is drawn at {d_['ipad'] / closer / cut:.3f} of its cut size on the iPad at the closer start, {d_['phoneUpright'] / closer / cut:.3f} on the phones, {d_['wide'] / closer / cut:.3f} in the wide window: never above it. "
             f"THE LIFT: the approved open ground's median luminance {approved_l:.4f}, land 1's tile's {la1_l:.4f}, half the way {target:.4f}; the bed as laid {bed_facts['median_luminance_after']} (one gain of {gain} on the two takes joined), its median colour {tuple(int(v) for v in bed_facts['median_colour_of_the_bed'])}. "
             f"THE DARK OUTLINE (its own px {e}) AGAINST THE GROUND, the ground's median and its darkest twentieth: THIS BED {o['the_bed_of_this_sheet']['contrast_at_the_median']} and {o['the_bed_of_this_sheet']['contrast_at_the_darkest_twentieth']} to 1; the second sheet's bed {o['the_second_sheets_bed']['contrast_at_the_median']} and {o['the_second_sheets_bed']['contrast_at_the_darkest_twentieth']}; land 1's tile {o['land_1_base_tile']['contrast_at_the_median']} and {o['land_1_base_tile']['contrast_at_the_darkest_twentieth']}. "
             f"THE BOAR RAIDER AT THE FAR VIEW IN THIS WINDOW, the ground within a fifth of a L of him read off the still without him: {bo['contrast_at_the_median']} and {bo['contrast_at_the_darkest_twentieth']} to 1" + ('' if sec_bo is None else f" (on the second sheet {sec_bo['contrast_at_the_median']} and {sec_bo['contrast_at_the_darkest_twentieth']})") + ". "
             + roads_text +
             f"THE TWO VIEWS DIFFER: the stills of {closer:.2f} and {FAR:.2f} are not equal px for px (asserted), and each body's size, read off the still less the same still without its bodies, stands {', '.join(f'{v}' for v in ratios.values())} times larger at the closer start (the views' ratio {1 / closer:.3f}; asserted within 3 px). THE GROUND WITH ITS LAY is not the bed alone px for px (asserted, each view)."),
            ('THE WEIGHT AND THE ROOM', "The megabytes (a dry sum) stand on the pages of the iPad, of the sideways phone and of the pieces; the sheets builder's answer on the room on the page of the pieces. A sheet stays under its limit of bytes."),
            common[2],
        ]
        mf = mark_facts
        page2 = [fault_row,
            ('WHAT THIS IS', f"Page 2 of {M}, {WORD}: A DANGER MARK'S RED ON THE LIFTED GROUND at the far view, {far['pxl']:.2f} px to one L: a ring ({mf['ring']['attack']}) and a lane ({mf['lane']['attack']}), each at {MARK_T} of its tell, each on the palest and on the darkest ground of this window (the place found by this script: the mean luminance under the mark at every place it lies whole in the window; the palest place is now a road's slabs). And the tile line. WORKING pictures, not approved."),
        ] + common[:2] + [
            ('MEASURED BY THIS SCRIPT', "A STILL WITH A MARK IS NOT THE STILL WITHOUT IT px for px (asserted, each of the four), and the mark's size is read off their difference and stands within 3 px of the size the painter laid (asserted; the figures stand over each cell). "
             f"THE RED: on the palest ground the ring's red over its green is {mf['ring']['palest']['red_over_green_with_the_mark']} (the ground's {mf['ring']['palest']['red_over_green_without']}) and the lane's {mf['lane']['palest']['red_over_green_with_the_mark']} ({mf['lane']['palest']['red_over_green_without']}); on the darkest the ring's {mf['ring']['darkest']['red_over_green_with_the_mark']} ({mf['ring']['darkest']['red_over_green_without']}) and the lane's {mf['lane']['darkest']['red_over_green_with_the_mark']} ({mf['lane']['darkest']['red_over_green_without']}). "
             f"THE MARK'S LUMINANCE TO ITS GROUND'S: ring {mf['ring']['palest']['contrast_of_the_mark_to_its_ground']} (palest) and {mf['ring']['darkest']['contrast_of_the_mark_to_its_ground']} (darkest) to 1; lane {mf['lane']['palest']['contrast_of_the_mark_to_its_ground']} and {mf['lane']['darkest']['contrast_of_the_mark_to_its_ground']}. "
             f"THE TILE LINE of the bed alone: the step across the upright line {seam['step_across_the_upright_line']} beside {seam['step_between_two_columns_elsewhere']} elsewhere; across the level line {seam['step_across_the_level_line']} beside {seam['step_between_two_rows_elsewhere']}."),
            common[2],
        ]
        strip_block = ('THE THREE BODIES AT 300 PERCENT', [strips])
        if win == 'wide':
            blocks1 = [(f"{WORD}: LAND 2'S GROUND AT THE GAME'S TWO VIEWS, 100 percent, beside the approved picture", [[cells[closer], appr_cell], [cells[FAR], rep]])]
        else:
            blocks1 = [(f"{WORD}: THE FAR VIEW WHOLE, 100 percent", [[rep]])]
        p35.page(title('the bed lifted, roads of whole sunk slabs on two bearings, the growth in clumps, ' + ('at the closer start and the far view beside the approved picture' if win == 'wide' else 'the far view whole'), f'page 1 of {M}'), under, page1, blocks1, name('the lifted bed, the roads and the clumps ' + ('at the two views' if win == 'wide' else 'at the far view'), f'page 1 of {M}'), numbers)
        blocks2 = [(f"{WORD}: A DANGER MARK'S RED AT THE FAR VIEW, 100 percent: THE RING", [mark_cells[:2]]), ('THE LANE, AND THE TILE LINE', [mark_cells[2:] + [line_cell]])]
        p35.page(title('a danger mark\'s red, a ring and a lane of the game\'s own painter, on the palest and darkest of the lifted ground at the far view', f'page 2 of {M}'), under, page2, blocks2, name('a danger mark\'s red, a ring and a lane, at the far view', f'page 2 of {M}'), numbers)
        if win != 'wide':
            page3 = [fault_row, ('WHAT THIS IS', f"Page 3 of 3, {WORD}: THE CLOSER START at 100 percent, and the three bodies at 300 percent at the two views, on the lifted bed. A sheet stays under its limit of bytes: these stand on a page of their own. WORKING pictures, not approved.")] + common[:2] + [page1[4], common[2]]
            p35.page(title('the closer start at 100 percent and the three bodies at 300 percent at the two views', 'page 3 of 3'), under, page3, [(f"{WORD}: THE CLOSER START, 100 percent", [[cells[closer]]]), strip_block], name('the closer start and the three bodies at 300 percent', 'page 3 of 3'), numbers)
        else:
            page3 = [fault_row, ('WHAT THIS IS', f"Page 3 of 3, {WORD}: THE THREE BODIES at 300 percent at the two views, on the lifted bed. A sheet stays under its limit of bytes: they stand on a page of their own. WORKING pictures, not approved.")] + common[:2] + [page1[4], common[2]]
            p35.page(title('the three bodies at 300 percent at the two views', 'page 3 of 3'), under, page3, [strip_block], name('the three bodies at 300 percent', 'page 3 of 3'), numbers)

        numbers['windows'][win] = {'views': {f'{v:.2f}': {'px_to_one_L': round(g['pxl'], 3), 'sizes_on_the_still': g['sizes'], 'the_ground_about_each_body': g['about'], 'the_whole_windows_ground': g['whole'], 'roads': g['figures'], 'growth': g['clumps'], 'roots': g['roots'],
                                                         'lines_of_the_tile_px': {'cols': g['cols'], 'rows': g['rows']}} for v, g in got.items()},
                                   'times_larger_at_the_closer_start': ratios, 'the_two_views_differ_px_for_px': True, 'the_tile_line': seam, 'the_marks': mark_facts}
    # THE PIECES: the sixteen figures, the roots take, the new lower bed take.
    bed_rgb = tuple(int(v) for v in bed_facts['median_colour_of_the_bed'])
    k = 0.3
    cw_, ch_ = max(round(f.width * k) for f in kit['figures']) + 10, max(round(f.height * k) for f in kit['figures']) + 10
    sheet = Image.new('RGB', (4 * cw_, 4 * ch_), bed_rgb)
    for i, f in enumerate(kit['figures']):
        q = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
        sheet.paste(q, ((i % 4) * cw_ + 5, (i // 4) * ch_ + 5), q)
    one = kit['figures'][3]
    one_bg = Image.new('RGB', one.size, bed_rgb); one_bg.paste(one, (0, 0), one)
    rt = raw['roots'].convert('RGBA'); rk = g3.ROOT_SCALE
    rts = rt.resize((round(rt.width * rk), round(rt.height * rk)), Image.LANCZOS)
    rbg = Image.new('RGB', rts.size, bed_rgb); rbg.paste(rts, (0, 0), rts)
    t4 = raw['bed_lower'].convert('RGB'); t4s = t4.crop((0, 0, 836, 470))
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault),
              ('WHAT THIS IS', "THE PIECES of the third sheet, on the bed's median colour and not on the bed: the sixteen road figures (in the order of their number, row by row), one fork at the size it is laid, the roots take as laid, and a piece of the new lower bed take as the tool gave it. A figure is laid whole or not at all; which figure a great cell of the world holds is its place on a square of four by four. WORKING pictures, not approved.")] + common[:2] + [
              ('MEASURED BY THIS SCRIPT', roads_text + f"The slab field as laid is {sl['the_field_L_as_laid'][0]} by {sl['the_field_L_as_laid'][1]} L; a slab's area at the median {sl['a_slabs_area_L2_median_as_laid']} of a square L; the figures use {sl['slabs_used_by_the_figures']} of the take's {sl['slabs_read_in_the_take']} slabs. THE ROOTS as laid: " + ', '.join(f"{a_} by {b_} L" for a_, b_ in kit_sizes['roots_L']) + f"; one at most in a cell of {g3.ROOT_CELL:g} L, in {g3.ROOT_SHARE} of the cells, never on a road: they stand for the feet of the trees to come, and no tree is drawn yet."),
              ('A DRY FIGURE OF THE WEIGHT (a sum by this script; no pack was made)', weight_text),
              ("THE ROOM: THE SHEETS BUILDER'S ANSWER, in short", room), common[2]]
    word = 'the pieces'
    under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet {n_new} made, {n_new} kept as working. Tree {here}."
    p35.page(f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, the third sheet, the pieces: the sixteen road figures of whole sunk slabs, the roots, the new lower bed take, by script and not the game - third sheet, the pieces", under, legend,
             [('THE SIXTEEN ROAD FIGURES, at three tenths of the size they are laid', [[(f"Figures 0 to 15, row by row: {', '.join(f['kind'] for f in figs)}.", sheet, [])]]),
              ('ONE FIGURE AS LAID, THE ROOTS AS LAID, THE NEW LOWER BED TAKE', [[(f"Figure 3 ({figs[3]['kind']}), 100 percent of the size it is laid at the cut px: {figs[3]['slabs']} slabs, {figs[3]['L'][0]} by {figs[3]['L'][1]} L.", one_bg, []),
                                                                                (f"THE ROOTS TAKE at {rk} of its px (as laid), on the bed's colour.", rbg, [])],
                                                                               [("THE NEW LOWER BED TAKE (floor2_base_t4.png), its left top quarter, 100 percent, as the tool gave it (before the cast, the tint and the gain).", t4s, [])]])],
             "Dusk Knight - Working - Land 2 Blackwood Weald, its ground, third sheet, the pieces, by script and not the game", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'third-sheet.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
