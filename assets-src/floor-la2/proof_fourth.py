"""LAND 2, ITS GROUND, THE FOURTH WORKING SHEET (the lead's mails of Dec 6, 2026, 2:34, 2:41 and 2:45 AM MT; my own
list of what a fresh eye would fault on the third sheet). Nothing packed, nothing in src/.

  python3 assets-src/floor-la2/proof_fourth.py

Pages into assets-src/floor-la2/proof/, JPEG, with fourth-sheet.json and fourth-sheet-roads.json (the figures as
lists of slab frames, as the floor's own part file would hold them) beside them. All of it is laid BY THIS SCRIPT
(ground4.py, ground3.py and ground2.py beside it) and nothing by the game. What ground4.py changes stands at its head.
PROVED before a page is written: every still of the fourth sheet differs px for px from the third sheet's still
of the same window, view and place; the bed's median luminance stands where the third sheet's stood; each figure
is its list of slab frames drawn back, px for px (ground4.figures); no road figure stands twice in a window at
the far view and no two runs of one bearing stand in one (a count over many places of each of the four windows);
a window holds fewer figures in the mean than on the third sheet; the bodies' sizes on the stills stand as the
views' ratio.
"""
import json, os, sys
import math
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof_first as p1    # noqa: E402
import proof_second as p2   # noqa: E402
import proof_third as p3    # noqa: E402
import ground2 as g2        # noqa: E402
import ground3 as g3        # noqa: E402
import ground4 as g4        # noqa: E402
p25, p35 = p1.p25, p1.p35

ROOT, OUT, MODEL, MAIN = p1.ROOT, p1.OUT, p1.MODEL, p1.MAIN
ORIG = dict(p3.ORIG, growth_2='original/floor2_growth_t2.png')
NEW = ('growth_2',)
WINDOWS = p3.WINDOWS
VIEWS = {'wide': ('far', 'closer'), 'phoneUpright': ('far',), 'ipad': ('closer',), 'phoneSideways': ('closer',)}
KNIGHT_AT = p3.KNIGHT_AT                       # the same place of the world as on the third sheet
PLACES, PLACES_OVER_L = p3.PLACES, p3.PLACES_OVER_L
SAME_LIGHTNESS = 0.002                         # the bed's median luminance may stand this far from the third sheet's
SIDE = (940, 600)                              # the piece of a still set beside the third sheet's, px
FAULT = os.path.join(HERE, 'fourth-sheet-faults.txt')
DUSK = os.path.join(HERE, 'fourth-sheet-dusk.txt')
lum, ratio = p2.lum, p2.ratio
T = "Dusk Knight - Working - Land 2 Blackwood Weald, its ground, fourth sheet"


def main():
    os.makedirs(OUT, exist_ok=True)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    pk = p1.packer()
    choices = p25.setting('field_zoom_start_choices'); start = p25.setting('field_zoom_start')
    closer = 0.75
    assert closer in choices, choices
    cut = pk['pxPerL']                          # THE PACKER'S OWN CUT (the lead's ruling of 2:34 AM)
    cut3 = cut / closer                         # the third sheet's cut
    raw = {k: Image.open(os.path.join(HERE, v)) for k, v in ORIG.items()}
    sha = {k: p1.sh256(open(os.path.join(HERE, v), 'rb').read()) for k, v in ORIG.items()}
    overlap = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['base_join']['overlap_px']
    appr, appr_sha = p1.approved()
    ap = np.asarray(appr); H, W = ap.shape[:2]; l, t, r, b = g2.OPEN_GROUND
    open_ground = ap[int(H * t):int(H * b), int(W * l):int(W * r)]
    approved_l = g2.median_luminance(open_ground)
    appr_med = np.median(ap.reshape(-1, 3), 0); open_med = np.median(open_ground.reshape(-1, 3), 0)
    la1_l = g2.median_luminance(np.asarray(Image.open(os.path.join(ROOT, 'assets-src/floor-la1/base.png')).convert('RGB')))
    target = approved_l + g3.LIFT_SHARE * (la1_l - approved_l)
    # THE THIRD SHEET'S GROUND, as proof_third.py makes it
    takes = [np.asarray(raw[k].convert('RGB')) for k in ('bed_upper', 'bed_lower')]
    tile3, bed3, _ = g2.bed(takes, overlap, target, open_med)
    gain = bed3['gain']
    moss_take = np.asarray(raw['moss'].convert('RGB')).astype(np.float32)
    moss3 = np.clip(moss_take * gain + 0.5, 0, 255).astype(np.uint8)
    slab_take = np.asarray(raw['slabs'].convert('RGB'))
    slab_rgb, slab_k = g3.slab_gain(slab_take, bed3['median_luminance_after'])
    kit3, sizes3 = g3.kit_of(slab_take, slab_rgb, raw['growth'], raw['roots'], moss3, cut3)
    # THE FOURTH SHEET'S
    tile, bed4, kt = g4.bed(tile3, appr_med, bed3['median_luminance_after'], closer)
    assert abs(bed4['median_luminance_after'] - bed3['median_luminance_after']) <= SAME_LIGHTNESS, (bed4, bed3['median_luminance_after'])
    moss4 = np.clip(moss_take * gain * np.asarray(kt, np.float32) * bed4['gain_after_the_hue'] + 0.5, 0, 255).astype(np.uint8)
    moss4 = np.asarray(Image.fromarray(moss4).resize((round(moss4.shape[1] * closer), round(moss4.shape[0] * closer)), Image.LANCZOS))
    earth = np.percentile(tile.reshape(-1, 3), g4.BED_DARK_AT, 0)
    figs_pic, figs, frames, sl = g4.figures(slab_take, slab_rgb, cut, g3.SLAB_SCALE * closer, earth)
    growth, leaves, turned, gf = g4.growth_of(raw['growth'], raw['growth_2'], closer)
    kit = {'beds': g2.moss_beds(moss4, cut), 'figures': figs_pic, 'growth': growth, 'leaves': turned, 'roots': [], 'paving': {}}
    tl = tile.shape[0] / cut
    edge = p1.edge_and_ground(tile)
    e = edge['the_outlines_luminance_median']
    def read(rgb):
        g = lum(rgb); return {'luminance_5th_median_95th': [round(float(np.percentile(g, q)), 4) for q in (5, 50, 95)],
                              'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2)}
    # THE ROADS, COUNTED at the far view: many places of each window, this sheet's figures and the third sheet's.
    rng = np.random.default_rng(g3.SEED)
    sizes_l = [f['L'] for f in figs]; sizes3_l = [f['L'] for f in sizes3['figures']]
    bearing = lambda f: figs[f]['kind'] if figs[f]['kind'].startswith('run') else None
    roads_count = {}
    for win in WINDOWS:
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        wl, hl = cfg['width'] / pk['windows'][win], cfg['height'] / pk['windows'][win]
        n4, n3 = [], []
        for _ in range(PLACES):
            x, y = rng.uniform(0, PLACES_OVER_L, 2)
            got = g4.seen_in((x, y, x + wl, y + hl), sizes_l)
            assert len(got) == len(set(got)), (win, 'a road figure stands twice in one window at the far view', got, x, y)
            runs = [bearing(f) for f in got if bearing(f)]
            assert len(runs) == len(set(runs)), (win, 'two runs of one bearing stand in one window at the far view', got, x, y)
            n4.append(len(got)); n3.append(len(g3.seen_in((x, y, x + wl, y + hl), sizes3_l)))
        n4, n3 = np.array(n4), np.array(n3)
        assert n4.mean() < n3.mean(), (win, 'the roads are not fewer than on the third sheet', n4.mean(), n3.mean())
        roads_count[win] = {'the_window_L_at_the_far_view': [round(wl, 2), round(hl, 2)], 'places': PLACES, 'a_figure_twice_in_a_window': 0, 'two_runs_of_one_bearing_in_a_window': 0,
                            'figures_in_a_window_most': int(n4.max()), 'figures_in_a_window_mean': round(float(n4.mean()), 2), 'share_of_places_with_no_figure': round(float((n4 == 0).mean()), 3),
                            'the_third_sheets_mean': round(float(n3.mean()), 2), 'the_third_sheets_share_with_no_figure': round(float((n3 == 0).mean()), 3)}
    # A DRY FIGURE OF THE WEIGHT at the packer's cut: four bytes a px; a plant once at its largest; a leaf once (the game would turn and tint it).
    area = lambda pics: sum(p.width * p.height * 4 for p in pics)
    lay_b = {'slab_frames': sl['slab_frames_B'], 'moss_beds': area(kit['beds']), 'growth_each_plant_once_at_its_largest': area([v[-1] for v in growth.values()]), 'leaves_nine': area(leaves)}
    tile_b = int(tile.shape[0]) ** 2 * 4
    ground_b = tile_b + sum(lay_b.values())
    frames_n = {'the_tile': 1, 'slab_frames': sl['slab_frames'], 'moss_beds': len(kit['beds']), 'plants': len(growth), 'leaves': len(leaves)}
    third = json.load(open(os.path.join(OUT, 'third-sheet.json')))
    third_b = third['a_dry_weight']['at_the_packers_own_cut']['the_ground_with_slab_frames_B']
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    dusk = open(DUSK).read().strip() if os.path.exists(DUSK) else 'NOT WRITTEN YET: a dry page.'
    numbers = {'made': 'python3 assets-src/floor-la2/proof_fourth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'takes': {k: {'file': f'assets-src/floor-la2/{ORIG[k]}', 'sha256': sha[k], 'px': list(raw[k].size), 'mode': raw[k].mode, 'made_for_this_sheet': k in NEW} for k in ORIG},
               'the_datas_start_of_the_view': start, 'the_datas_choices': choices, 'the_closer_view_drawn': closer, 'px_to_one_L_by_the_packers_sum': pk, 'land_2_cut_px_to_one_L': round(cut, 3),
               'the_bed': {'the_third_sheets': bed3, 'the_hue_and_the_cut': bed4, 'the_whole_approved_pictures_median_colour': [float(v) for v in appr_med], 'the_approved_open_grounds_median_colour': [float(v) for v in open_med],
                           'the_beds_dark_colour': [round(float(v), 1) for v in earth], 'the_tile_L': round(tl, 3)},
               'the_lift': third['the_lift'], 'the_slabs_gain': round(slab_k, 4),
               'the_roads': {'figures': [{k: v for k, v in f.items() if k != 'list'} for f in figs], 'the_slabs': sl, 'counted_at_the_far_view': roads_count, 'share_of_cells_with_a_figure': g4.FIGURE_SHARE,
                             'the_third_sheets_share': g3.FIGURE_SHARE, 'the_ends_L': g4.END_LS, 'kinds': g4.KINDS, 'lists': 'assets-src/floor-la2/proof/fourth-sheet-roads.json'},
               'the_growth': {'the_second_take': gf, 'families': g4.FAMILIES, 'px_at_the_largest': {k: list(v[-1].size) for k, v in growth.items()}},
               'the_leaves': {'frames': len(leaves), 'turns': g4.LEAF_TURNS, 'tints': g4.LEAF_TINTS, 'laid_of': len(turned)},
               'the_outline': {'its_luminance_median': e, 'the_bed_of_this_sheet': read(tile), 'the_third_sheets_bed': read(tile3)},
               'a_dry_weight_at_the_packers_cut': {'the_tile_B': tile_b, 'the_lay_B': lay_b, 'the_ground_B': ground_b, 'frames': frames_n, 'frames_sum': sum(frames_n.values()), 'the_third_sheets_ground_at_this_cut_B': third_b},
               'approved': {'file': p1.APPROVED, 'sha256': appr_sha}, 'windows': {}, 'pages': []}
    json.dump({'what': "LAND 2'S ROADS AS LISTS OF SLAB FRAMES, a working file of the fourth sheet: as the floor's own part file and its pack would hold them (the lead's word of Dec 6, 2:34 AM: never in src/data). A frame's middle from its figure's middle, in L.",
               'cut_px_to_one_L': cut, 'frames_px': {k: list(v.size) for k, v in sorted(frames.items())}, 'figures': [{'figure': f['figure'], 'kind': f['kind'], 'L': f['L'], 'list': f['list']} for f in figs]},
              open(os.path.join(OUT, 'fourth-sheet-roads.json'), 'w'), indent=0)
    for old in os.listdir(OUT):
        if 'fourth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    o = numbers['the_outline']
    # THE STILLS
    got = {}
    for win, (WORD, word) in WINDOWS.items():
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        Wn, Hn = cfg['width'], cfg['height']
        for view in VIEWS[win]:
            pxl = pk['windows'][win] / (closer if view == 'closer' else 1.0)
            corner = (KNIGHT_AT[0] - Wn / 2 / pxl, KNIGHT_AT[1] - Hn / 2 / pxl)
            box = (corner[0], corner[1], corner[0] + Wn / pxl, corner[1] + Hn / pxl)
            tally = {}
            bare = g4.compose(tile, box, cut, kit, tally=tally).resize((Wn, Hn), Image.LANCZOS)
            only = g4.compose(tile, box, cut, kit, layers=()).resize((Wn, Hn), Image.LANCZOS)
            was = g3.compose(tile3, box, cut3, kit3).resize((Wn, Hn), Image.LANCZOS)
            assert not np.array_equal(np.asarray(bare), np.asarray(only)), (win, view, 'the ground with its lay equals the bed alone')
            assert len(tally['figures']) == len(set(tally['figures'])), (win, view, tally['figures'])
            layer = p1.bodies_on((Wn, Hn), pxl, (Wn / 2, Hn / 2))
            still = p1.over(bare, layer); still3 = p1.over(was, layer)
            assert not np.array_equal(np.asarray(still), np.asarray(still3)), (win, view, "this sheet's still equals the third sheet's px for px")
            differ = float((np.abs(np.asarray(still).astype(int) - np.asarray(still3).astype(int)).max(2) > 6).mean())
            diff = np.abs(np.asarray(still).astype(int) - np.asarray(bare).astype(int)).max(2) > 12
            sizes, about = {}, {}
            for part, key, (dx, dy) in p1.BODIES:
                cx, cy = Wn / 2 + dx * pxl, Hn / 2 + dy * pxl
                man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
                reach = man['size']['L'] * pxl * 0.72
                x0, x1 = int(cx - reach), int(cx + reach); y0, y1 = int(cy - 1.75 * reach), int(cy + 0.5 * reach)
                bx = p1.box_of(diff[y0:y1, x0:x1])
                sizes[part] = {'tall_px': bx[3] - bx[1], 'tall_L': round((bx[3] - bx[1]) / pxl, 3)}
                g = p2.around(still, bare, pxl, cx, cy - 0.3 * man['size']['L'] * pxl, man['size']['L'] * 0.9, 0.2)
                about[part] = {'contrast_at_the_median': round(ratio(float(np.median(g)), e), 2), 'contrast_at_the_darkest_twentieth': round(ratio(float(np.percentile(g, 5)), e), 2), 'px_read': int(g.size)}
            cols = [round((n * tl - corner[0]) * pxl, 1) for n in range(math.ceil(corner[0] / tl), math.floor(box[2] / tl) + 1)]
            rows = [round((n * tl - corner[1]) * pxl, 1) for n in range(math.ceil(corner[1] / tl), math.floor(box[3] / tl) + 1)]
            got[(win, view)] = {'pxl': pxl, 'still': still, 'still3': still3, 'bare': bare, 'cols': cols, 'rows': rows, 'sizes': sizes, 'about': about, 'figures': [figs[f]['kind'] for f in tally['figures']],
                                'plants': tally['growth'], 'by_size': tally['growth_by_size'], 'differ': differ, 'size': (Wn, Hn), 'drawn_at': pxl / cut}
            numbers['windows'].setdefault(win, {})[view] = {'px_to_one_L': round(pxl, 3), 'the_pieces_are_drawn_at_this_share_of_their_cut_size': round(pxl / cut, 3), 'sizes_on_the_still': sizes, 'the_ground_about_each_body': about,
                                                             'the_whole_windows_ground': read(np.asarray(bare)), 'roads': got[(win, view)]['figures'], 'plants': tally['growth'], 'by_size_small_middle_large': tally['growth_by_size'],
                                                             'differs_from_the_third_sheets_still_px_for_px': True, 'share_of_px_that_differ_by_more_than_6': round(differ, 3)}
    a, f_ = got[('wide', 'closer')], got[('wide', 'far')]
    for part in a['sizes']:        # the bodies on the two views of the wide window stand as the views' ratio
        assert abs(a['sizes'][part]['tall_px'] - f_['sizes'][part]['tall_px'] / closer) <= 3, (part, a['sizes'][part], f_['sizes'][part])
    under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as working. Tree {here}."
    rc = roads_count
    kinds_n = {k: sum(1 for f in figs if f['kind'].startswith(k)) for k in ('run_a', 'run_b', 'bend', 'fork')}
    bo, bo3 = f_['about']['body-la1-boar-raider'], third['windows']['wide']['views']['1.00']['the_ground_about_each_body']['body-la1-boar-raider']
    fault_row = ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault)
    dusk_row = ("THE DUSK BY LAYERS, WHICH LAYER IS WHOSE (the lead's ruling of 2:45 AM)", "The lifted bed stands as the working ground; the dusk comes back above and at the edges, never under the bodies' feet. " + dusk)
    takes_row = ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: 1 made for this sheet, 1 kept as working, 0 approved (land 2 so far: 11 made, 11 kept as working, 0 approved); the tool's files, bytes untouched, under assets-src/floor-la2/original/: "
                 f"NEW: floor2_growth_t2.png (twelve more small plants and grasses on nothing; {raw['growth_2'].width}x{raw['growth_2'].height}; sha256 {sha['growth_2'][:12]}...). FROM THE SHEETS BEFORE: floor2_base_t2.png and floor2_base_t4.png (the bed), floor2_moss_t1.png, floor2_slabs_t1.png (the flagstones), floor2_bits_t1.png (six plants, nine leaves). NOT USED on this sheet: floor2_roots_t1.png (roots only at a rim with the trees). "
                 f"BY SCRIPT (assets-src/floor-la2/ground4.py over ground3.py and ground2.py; proof_fourth.py): the third sheet's bed with its balance moved {g4.HUE_SHARE} of the way to the whole approved picture's and gained to the same median luminance; EVERY PIECE BROUGHT TO THE PACKER'S OWN CUT, {cut:.2f} px to one L (the third sheet: {cut3:.2f}), and drawn larger at a closer view as the game would; "
                 f"THE ROADS as lists of slab frames: each slab of the take one frame (its top, a soft rim of the take's joint earth mixed toward the bed's dark), a slab near a free end part taken by the bed; THE GROWTH of two takes; the nine leaves turned ({g4.LEAF_TURNS} turns) and tinted ({len(g4.LEAF_TINTS)} tints); the place of every thing but the bed by a hash of its cell and the game's seed; the three bodies (as on the first sheet; no shadow under them); the scaling to the window (Lanczos), the crops, this page.")
    tree_row = ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, and the knight and the two bodies are as that main holds them; the cut of T50 is not in it). The data's start of the view on this tree: {start:.2f}; the closer start drawn here is the choice {closer:.2f}. Nothing of this sheet is packed and nothing is in src/.")
    measured_row = ('MEASURED BY THIS SCRIPT', f"THE BED: median luminance {bed4['median_luminance_after']} (the third sheet's {bed3['median_luminance_after']}; asserted within {SAME_LIGHTNESS}); its median colour {tuple(int(v) for v in bed4['median_colour_after'])} (the third sheet's {tuple(int(v) for v in bed4['median_colour_before'])}); the whole approved picture's {tuple(int(v) for v in appr_med)}, its open ground's {tuple(int(v) for v in open_med)}: "
                    f"THE APPROVED PICTURE IS NEARER GREY THAN THE BED WAS, so the move toward it takes blue out of the bed and does not add blue-green. The bed against the bodies' outline: {o['the_bed_of_this_sheet']['contrast_at_the_median']} to 1 at its median, {o['the_bed_of_this_sheet']['contrast_at_the_darkest_twentieth']} at its darkest twentieth (the third sheet's {o['the_third_sheets_bed']['contrast_at_the_median']} and {o['the_third_sheets_bed']['contrast_at_the_darkest_twentieth']}); "
                    f"the ground within a fifth of a L of the Boar Raider on the wide window's far still: {bo['contrast_at_the_median']} and {bo['contrast_at_the_darkest_twentieth']} (the third sheet's {bo3['contrast_at_the_median']} and {bo3['contrast_at_the_darkest_twentieth']}). "
                    f"EVERY STILL OF THIS SHEET IS NOT THE THIRD SHEET'S STILL of the same window, view and place, px for px (asserted, each of the five). "
                    f"THE ROADS: {kinds_n['run_a']} runs rising to the right, {kinds_n['run_b']} falling, {kinds_n['bend']} bends, {kinds_n['fork']} forks; a figure of {min(f['slabs'] for f in figs)} to {max(f['slabs'] for f in figs)} slabs, of which {min(f['slabs_at_the_ends'] for f in figs)} to {max(f['slabs_at_the_ends'] for f in figs)} at its broken ends; EACH FIGURE IS ITS LIST OF SLAB FRAMES DRAWN BACK, px for px (asserted); "
                    f"{sl['slab_frames']} slab frames ({sl['slab_frames_whole']} whole, {sl['slab_frames_part_taken']} part taken). At {PLACES} places of each window at the far view: NO FIGURE TWICE and NO TWO RUNS OF ONE BEARING in a window (asserted); the figures in a window in the mean, and the share of places with none: "
                    + '; '.join(f"{WINDOWS[w][1]} {rc[w]['figures_in_a_window_mean']} and {rc[w]['share_of_places_with_no_figure']} (the third sheet {rc[w]['the_third_sheets_mean']} and {rc[w]['the_third_sheets_share_with_no_figure']})" for w in WINDOWS) + ". "
                    f"A DRY WEIGHT AT THE PACKER'S CUT (a sum; no pack was made): the tile {tile.shape[0]} px, {tile_b / 1e6:.1f} megabytes; the slab frames {lay_b['slab_frames'] / 1e6:.1f}; the moss beds {lay_b['moss_beds'] / 1e6:.1f}; the eighteen plants {lay_b['growth_each_plant_once_at_its_largest'] / 1e6:.2f}; the nine leaves {lay_b['leaves_nine'] / 1e6:.3f}: "
                    f"the ground {ground_b / 1e6:.1f} megabytes in {sum(frames_n.values())} frames (the third sheet's at this cut {third_b / 1e6:.1f}).")
    margins_row = ('THE MARGINS', "A BLACK TICK in the margin over a picture and at its left stands at a line of the bed's tile: where the tile ends and begins again. Two ticks over a picture are one tile apart. No tick is drawn on a picture. A picture shown smaller than its still, the pieces set side by side and the page of the pieces carry no tick.")
    def said(g): return (f"Roads on this still: {', '.join(g['figures']) if g['figures'] else 'none'}; {g['plants']} plants ({'/'.join(str(v) for v in g['by_size'])} small/middle/large). The pieces are drawn at {g['drawn_at']:.3f} of their cut size. Of its px {100 * g['differ']:.0f} in a hundred differ from the third sheet's still by more than 6 of 255.")
    def page(what, short, n, what_row, blocks):
        legend = [fault_row, dusk_row, ('WHAT THIS IS', what_row + " WORKING pictures, not approved: what Brandon has not seen is not approved."), takes_row, tree_row, measured_row, margins_row]
        p35.page(f"{T}, {what}, by script and not the game, the bodies as on main {MAIN[:8]} - fourth sheet, {n}", under, legend, blocks, f"{T} {n}, {short}, by script and not the game, the bodies as on main {MAIN[:8]}", numbers)
    whole = lambda g: p1.margins(g['still'], g['cols'], g['rows'])
    half = lambda im: im.resize((960, round(960 * im.height / im.width)), Image.LANCZOS)
    # the swatches: the colours side by side, each a flat field
    sw = Image.new('RGB', (960, 150), p25.PAPER)
    k_up = bed4['median_luminance_after'] / approved_l
    lifted = np.clip(open_med * (np.median(tile.reshape(-1, 3), 0).mean() / open_med.mean()), 0, 255)
    for i, c in enumerate((open_med, lifted, bed4['median_colour_before'], bed4['median_colour_after'])):
        sw.paste(tuple(int(v) for v in c), (i * 240, 0, i * 240 + 236, 150))
    pg = 8
    page('for the lead and Brandon, the wide window at the far view beside the approved picture and beside the third sheet', 'beside the approved picture and the third sheet', f'page 1 of {pg}',
         f"Page 1 of {pg}. THE WIDE WINDOW AT THE FAR VIEW, {f_['pxl']:.2f} px to one L, the whole window at half its size, BESIDE THE APPROVED PICTURE (key LA2) and beside the third sheet's still of the same place. What changed since the third sheet: the bed's hue (the lightness kept), the roads fewer, of slab frames and broken at their ends into the bed, more kinds of small growth, the leaves turned and tinted, no root on the open ground, every piece at the packer's own cut. {said(f_)}",
         [("THE APPROVED PICTURE AND THIS SHEET'S GROUND, each 960 px wide", [[(f"THE APPROVED PICTURE, key LA2 (Land 2, Blackwood Weald), {appr.width}x{appr.height}. Its mist, its trees and its light are layers of their own and are not in the ground.", half(appr), []),
                                                                             ("THE FOURTH SHEET: the wide window at the far view, the whole window at half its size, the three bodies in it.", half(f_['still']), [])]]),
          ("THE THIRD SHEET'S STILL OF THE SAME PLACE, AND THE COLOURS", [[("THE THIRD SHEET (ground3.py, as mailed): the same window, view and place, at half its size.", half(f_['still3']), []),
                                                                         (f"FLAT FIELDS, from the left: the approved open ground's median colour {tuple(int(v) for v in open_med)}; the same balance at the bed's lightness; the third sheet's bed {tuple(int(v) for v in bed4['median_colour_before'])}; this sheet's bed {tuple(int(v) for v in bed4['median_colour_after'])}.", sw, [])]])])
    page('the wide window at the far view, whole', 'the wide window at the far view', f'page 2 of {pg}', f"Page 2 of {pg}. THE WIDE WINDOW AT THE FAR VIEW, {f_['pxl']:.2f} px to one L: ONE STILL, the whole window, 100 percent. {said(f_)}",
         [("THE WIDE WINDOW 1920x1080: THE FAR VIEW, THE WHOLE WINDOW, 100 percent", [[(f"A view of 1.00, {f_['pxl']:.2f} px to one L.", whole(f_), [])]])])
    page('the wide window at the closer start, whole', 'the wide window at the closer start', f'page 3 of {pg}', f"Page 3 of {pg}. THE WIDE WINDOW AT THE CLOSER START, a view of {closer:.2f}, {a['pxl']:.2f} px to one L: ONE STILL, the whole window, 100 percent. {said(a)}",
         [("THE WIDE WINDOW 1920x1080: THE CLOSER START, THE WHOLE WINDOW, 100 percent", [[(f"A view of {closer:.2f}, {a['pxl']:.2f} px to one L.", whole(a), [])]])])
    sw_, sh_ = SIDE
    def pair(g, at):
        x0, y0 = int(g['size'][0] * at[0] - sw_ / 2), int(g['size'][1] * at[1] - sh_ / 2)
        c4, c3 = g['still'].crop((x0, y0, x0 + sw_, y0 + sh_)), g['still3'].crop((x0, y0, x0 + sw_, y0 + sh_))
        assert not np.array_equal(np.asarray(c4), np.asarray(c3)), ('the two pieces set side by side are equal px for px', at)
        return c3, c4
    c3a, c4a = pair(a, (0.5, 0.36)); c3f, c4f = pair(f_, (0.5, 0.36))
    page('the third sheet and the fourth side by side, the wide window at both views', 'the third and the fourth side by side', f'page 4 of {pg}',
         f"Page 4 of {pg}. THE THIRD SHEET AND THE FOURTH SIDE BY SIDE: the same {sw_}x{sh_} px of the wide window's stills (about the road over the knight), 100 percent, at the closer start and at the far view. Each pair is not equal px for px (asserted before this page was written).",
         [("THE CLOSER START, 100 percent: the third sheet at the left, the fourth at the right", [[("THE THIRD SHEET: a road of whole slabs with the take's joint earth, laid whole.", c3a, []), ("THE FOURTH SHEET: slab frames, the road broken at its ends into the bed.", c4a, [])]]),
          ("THE FAR VIEW, 100 percent: the third sheet at the left, the fourth at the right", [[("THE THIRD SHEET.", c3f, []), ("THE FOURTH SHEET.", c4f, [])]])])
    for n, (win, view) in enumerate((('phoneUpright', 'far'), ('ipad', 'closer'), ('phoneSideways', 'closer')), 5):
        g = got[(win, view)]; WORD, word = WINDOWS[win]
        v = 'THE CLOSER START' if view == 'closer' else 'THE FAR VIEW'
        page(f"{word} at {'the closer start' if view == 'closer' else 'the far view'}, whole", f"{word} at {'the closer start' if view == 'closer' else 'the far view'}", f'page {n} of {pg}', f"Page {n} of {pg}. {WORD} AT {v}, {g['pxl']:.2f} px to one L: ONE STILL, the whole window, 100 percent, the three bodies in it. {said(g)}",
             [(f"{WORD}: {v}, THE WHOLE WINDOW, 100 percent", [[(f"A view of {closer if view == 'closer' else 1.0:.2f}, {g['pxl']:.2f} px to one L, {g['size'][0]}x{g['size'][1]}.", whole(g), [])]])])
    # THE PIECES
    bed_rgb = tuple(int(v) for v in bed4['median_colour_after'])
    k = 0.42
    cw_, ch_ = max(round(f.width * k) for f in figs_pic) + 10, max(round(f.height * k) for f in figs_pic) + 10
    sheet = Image.new('RGB', (4 * cw_, 4 * ch_), bed_rgb)
    for i, f in enumerate(figs_pic):
        q = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
        sheet.paste(q, ((i % 4) * cw_ + 5, (i // 4) * ch_ + 5), q)
    def row_of(pics, width, gap=8, back=bed_rgb):
        x = y = gap; tall = 0; places = []
        for p in pics:
            if x + p.width + gap > width: x = gap; y += tall + gap; tall = 0
            places.append((p, x, y)); x += p.width + gap; tall = max(tall, p.height)
        out = Image.new('RGB', (width, y + tall + gap), back)
        for p, x, y in places: out.paste(p, (x, y), p)
        return out
    names = sorted(frames)
    fr = row_of([frames[n] for n in names], sheet.width, back=(150, 150, 150))
    plants = row_of([growth[n][-1] for n in sum(g4.GROWTH_2, [])], 900)
    lv = row_of(turned[:g4.LEAF_TURNS * len(g4.LEAF_TINTS) * 3], sheet.width - 900 - 14)
    one = figs_pic[4]; one_bg = Image.new('RGB', one.size, bed_rgb); one_bg.paste(one, (0, 0), one)
    page('the pieces: the sixteen road figures as lists of slab frames, the slab frames, the new plants, the leaves turned', 'the pieces', f'page {pg} of {pg}',
         f"Page {pg} of {pg}. THE PIECES, on a flat field and not on the bed: the sixteen road figures (in the order of their number, row by row: {', '.join(f['kind'] for f in figs)}); EVERY SLAB FRAME the figures use, as the pack would hold them, at the cut's px on a grey field; the twelve plants of the new take at their largest size; three of the nine leaves at their turns and tints. "
         f"A figure is a list of slab frames (assets-src/floor-la2/proof/fourth-sheet-roads.json: a working file, as the floor's own part file would hold the lists; nothing of it in src/data).",
         [(f"THE SIXTEEN ROAD FIGURES, at {k} of the size they are cut", [[(f"Figures 0 to 15, row by row. Which figure a great cell of the world holds is its place on a square of four by four; the two runs of one bearing stand two cells apart both ways.", sheet, [])]]),
          (f"THE {sl['slab_frames']} SLAB FRAMES, 100 percent of the cut's px, on grey", [[(f"In the order of their names: slab_NNN is a whole slab, slab_NNN_taken_1 and _taken_2 the same slab part taken by the bed (a little, much). {sl['slab_frames_B'] / 1e6:.1f} megabytes at four bytes a px.", fr, [])]]),
          ("THE NEW PLANTS AT THEIR LARGEST, AND LEAVES TURNED AND TINTED, 100 percent of the cut's px", [[("The twelve of floor2_growth_t2.png: " + ', '.join(sum(g4.GROWTH_2, [])) + ".", plants, []), (f"Three of the nine leaves, each at {g4.LEAF_TURNS} turns and {len(g4.LEAF_TINTS)} tints (the frames stay nine: the game would turn and tint at the draw).", lv, [])]]),
          (f"ONE FIGURE AT THE CUT'S PX", [[(f"Figure 4 ({figs[4]['kind']}), 100 percent: {figs[4]['slabs']} slab frames, {figs[4]['slabs_at_the_ends']} of them at its ends, {figs[4]['slabs_part_taken']} part taken; {figs[4]['L'][0]} by {figs[4]['L'][1]} L.", one_bg, [])]])])
    json.dump(numbers, open(os.path.join(OUT, 'fourth-sheet.json'), 'w'), indent=1)
    for p in numbers['pages']: print(p)


if __name__ == '__main__':
    main()
