"""THE SIDE GATE'S SECOND AND LAST TAKE, A SHEET (row O1377 of work/OWED.md; the lead's ruling of Dec 7, 2026,
10:50 AM MT, (a)): each side wall's gate as the game draws it TODAY beside THE TAKE'S BAY laid in by script
(offer_side_take.py offer2: the left wall as the take came, the right wall the same take turned over), at the iPad, the
computer and both phones. NOTHING IS CUT IN.
  python3 assets-src/walls-la1/proof_side_take2.py <today, left> <offer, left> <today, right> <offer, right> <the knight by the gate> "<which main>"
Each of the first four folders is one run of tests/world/floors/dev/walls-still.mjs --windows
ipad,wide,phoneUpright,phoneSideways --side --own-view (the offers with --offer <the folder offer2 wrote>, the right
wall's with --corner right); the fifth one run of the offer's left wall at the iPad with the rider's goal nearer the
wall (--in), the knight for the gate's size. Each holds its "in the game" stills and FACTS.json, which names its tree.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before a page is written, for each wall and window:
  1 the two stills are of one ride, tick, view and count of bodies, and are not equal;
  2 the px in which they differ lie in ONE box no wider and no taller than the bay drawn at the still's size (the wall's
    own columns, NOTHING past the face line; GROW px a side allowed), and that box stands no more than PLACE px from
    where the facts' view puts the bay; how far it stands off is written;
  3 where the iron lies in each still inside that box (the script's own word for iron: a dark blue-grey px);
and on the offer's files: on which side of the iron the bay's paving is the darker (where the gate's shade falls).
SHEET_DRY=1: pages under out/ of a tree not as committed, named DRY. It writes proof/side-take-2-sheet.json."""
import json, os, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402
import proof_pillars as pp  # noqa: E402
import offer_side_take as ost  # noqa: E402
from proof_side_take import iron, on_ground, MODEL_WALL, MODEL_TAKE, KIND, INK  # noqa: E402

# PICKS of this script's own (a sheet's measure, no number of the game).
PLACE = 16           # px: how far the drawn bay may stand from where the facts' view puts it (the figure is said, not hidden)
GROW = 3             # px: a piece is drawn larger than its file and smoothed, so a changed px reaches a little past its place
ZOOM = 2
CUT_L = (2.9, 3.5)   # L: a cut at 100 percent about the gate, wide and tall
CLOSE_L = (1.7, 2.5) # L: the close cut
BESIDE_L = 1.6       # L: the knight "beside the gate" stands no farther than this from the face line, level with the bay
WINDOWS = ('ipad', 'wide', 'phoneUpright', 'phoneSideways')
WINDOW = {**pp.WINDOW, 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
SIDES = {'left': "the left wall's middle", 'right': "the right wall's middle"}
FAULTS = os.path.join(HERE, 'proof', 'side-take-2-faults.txt')
MARK = "The side gate's second and last take"


def stills(folder, side):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    got = {}
    for s in facts['stills']:
        if s['kind'] != KIND: continue
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        assert s['alpha'] == 1 and s['corner'] == SIDES[side], (s['file'], s['corner'])
        got[s['window']] = s
    return facts, got


def bay_px(side, s, off, mk):
    """Where the facts' view puts the bay's wall columns in the still: x0, y0, x1, y1, and the face line."""
    W, H, v = s['width'], s['height'], s['view']
    ppl = W / v['w']
    src = mk['px_per_L']
    wall = mk['run_left']['wall_px'][0]
    y_top = s['bounds']['y0']
    assert abs(mk[f'run_{side}']['px'][1] / src - (s['bounds']['y1'] - y_top)) < 0.01, 'the run is not as long as the ground is tall'
    r0, r1 = off['bay_rows_px']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    face = s['bounds']['x0'] if side == 'left' else s['bounds']['x1']
    out = face - wall / src if side == 'left' else face + wall / src
    (xa, y0), (xb, y1) = px_of(min(face, out), y_top + r0 / src), px_of(max(face, out), y_top + r1 / src)
    return [xa, y0, xb, y1], px_of(face, 0)[0], px_of(out, 0)[0], ppl


def one(side, window, t, o, off, mk):
    for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider', 'bodies', 'bounds', 'gates', 'parts', 'pictures'): assert t[k] == o[k], (side, window, k, t[k], o[k])
    W, H = t['width'], t['height']
    want, xf, xo, ppl = bay_px(side, t, off, mk)
    x0, y0, x1, y1 = want
    A, B = pt.read(t['file']), pt.read(o['file'])
    apart = np.abs(A - B).max(axis=2) > 0
    assert apart.any(), (side, window, 'the two stills are equal')
    ys, xs = np.nonzero(apart)
    lie = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    # THE PLACE IS READ FROM THE PICTURE: the px that differ may be no wider and no taller than the bay drawn at this
    # size (GROW px a side allowed), and their box may stand no more than PLACE px from where the facts' view puts it.
    assert lie[2] - lie[0] <= (x1 - x0) + 2 * GROW and lie[3] - lie[1] <= (y1 - y0) + 2 * GROW, (side, window, 'the stills differ over more than a bay', lie, want)
    off_x, off_y = (lie[0] + lie[2]) / 2 - (x0 + x1) / 2, (lie[1] + lie[3]) / 2 - (y0 + y1) / 2
    assert abs(off_x) <= PLACE and abs(off_y) <= PLACE, (side, window, 'the stills differ away from the bay', off_x, off_y)
    box = [lie[0] - GROW, lie[1] - GROW, lie[2] + GROW, lie[3] + GROW]
    assert box[0] >= 0 and box[1] >= 0 and box[2] <= W and box[3] <= H, (side, window, 'the bay is not whole in the window', box)
    near = np.zeros(apart.shape, bool)
    near[box[1]:box[3], box[0]:box[2]] = True

    def iron_box(a):
        m = iron(a) & near
        if not m.any(): return {'px': 0, 'wide_px': 0, 'tall_px': 0}
        yy, xx = np.nonzero(m)
        return {'px': int(m.sum()), 'wide_px': int(xx.max() - xx.min() + 1), 'tall_px': int(yy.max() - yy.min() + 1)}
    return {'wall': side, 'window': window, 'today': t['file'], 'sha256_today': t['sha256'], 'offer': o['file'], 'sha256_offer': o['sha256'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'rider': t['rider'],
            'view': t['view'], 'px_a_L': round(ppl, 3), 'the_bays_box_px': box, 'the_face_line_px': round(xf, 1), 'the_walls_outer_side_px': round(xo, 1), 'px_that_differ': int(apart.sum()),
            'they_lie_in_px': lie, 'where_the_facts_view_puts_the_bay_px': [round(q, 1) for q in want], 'the_drawn_bay_stands_off_px': [round(off_x, 1), round(off_y, 1)], 'iron_today': iron_box(A), 'iron_offer': iron_box(B)}


def shade_side(run, cols, rows, toward_field_is_right):
    """On which side of the iron the bay's paving is the darker: the mean light of the stone px (not iron) of the
    bay's wall columns on the iron's two sides, toward the field and away from it."""
    a = run[rows[0]:rows[1], cols].astype(np.float32)
    ir = iron(a)
    xs = np.nonzero(ir.sum(axis=0) >= (rows[1] - rows[0]) * 0.6)[0]            # the post: iron down most of the bay
    assert len(xs), 'no post of iron in the bay'
    lum = a[..., :3].mean(axis=2)
    stone = ~ir & (a[..., 3] > 250)
    lo, hi = (lum[:, :xs.min()][stone[:, :xs.min()]].mean(), lum[:, xs.max() + 1:][stone[:, xs.max() + 1:]].mean())
    toward, away = (hi, lo) if toward_field_is_right else (lo, hi)
    return {'the_post_columns_of_the_wall': [int(xs.min()), int(xs.max())], 'paving_toward_the_field_of_255': round(float(toward), 1), 'paving_away_from_the_field_of_255': round(float(away), 1),
            'the_darker_side_is': 'toward the field' if toward < away else 'away from the field'}


def main():
    if len(sys.argv) != 7: sys.exit(__doc__)
    dirs = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:6]]
    main_words = sys.argv[6]
    dry = bool(os.environ.get('SHEET_DRY'))
    F = {}
    for (side, kind), d in zip((('left', 'today'), ('left', 'offer'), ('right', 'today'), ('right', 'offer'), ('left', 'knight')), dirs): F[side, kind] = stills(d, side)
    for (side, kind), (f, _) in F.items(): assert (f['offer'] is None) == (kind == 'today'), ('which folder is an offer\'s', side, kind)
    trees = {f['tree'] for f, _ in F.values()}
    assert len(trees) == 1, ('the stills are not of one tree', trees)
    tree = trees.pop()
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    own = {'assets-src/walls-la1/proof_side_take2.py', 'assets-src/walls-la1/proof/side-take-2-faults.txt', 'assets-src/walls-la1/RECIPE.md', 'work/reports/floors_builder.md', f'references/working/{ost.NAME} - RECIPE.md', ''}
    if not dry:
        assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
        apart_files = p25.git('diff', '--name-only', tree, head).stdout.split('\n')
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipes and the report', apart_files)
    offers = {F[s, k][0]['offer'] for s, k in (('left', 'offer'), ('right', 'offer'), ('left', 'knight'))}
    assert len(offers) == 1, offers
    d_off = offers.pop()
    off = json.load(open(os.path.join(ROOT, d_off, 'offer.json')))
    files, said = ost.offer2()                                   # the offer made again here: the folder's files are this tree's
    assert said['bay_rows_px'] == off['bay_rows_px'] and said['take_sha256'] == off['take_sha256'] == ost.TAKE_2_SHA
    assert set(files) == set(off['files'])
    for n, rgba in files.items(): assert pp.sha(os.path.join(d_off, n)) == off['files'][n] and ost.make.png(rgba) == open(os.path.join(ROOT, d_off, n), 'rb').read(), n
    assert off['px_of_the_take_past_the_face_line_in_the_bays_rows_not_laid'] == 0 and not any(n.endswith('_foot.png') for n in files), 'the offer lays something past the face line'
    mk = json.load(open(os.path.join(HERE, 'make.json')))
    wall, edge = mk['run_left']['wall_px'][0], mk['run_right']['edge_px']
    rows = off['bay_rows_px']
    kept = lambda n: np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA'))
    shade = {'left, today': shade_side(kept('run_left.png'), slice(0, wall), rows, True), 'left, the take': shade_side(files['run_left.png'], slice(0, wall), rows, True),
             'right, today': shade_side(kept('run_right.png'), slice(edge, None), rows, False), 'right, the take turned over': shade_side(files['run_right.png'], slice(edge, None), rows, False)}
    # THE BAY'S LIGHT, the kept left bay against the take's: the half away from the field and the strip along the face line.
    kl, tl = kept('run_left.png')[rows[0]:rows[1], :wall, :3].astype(np.float32), files['run_left.png'][rows[0]:rows[1], :wall, :3].astype(np.float32)
    post = shade['left, the take']['the_post_columns_of_the_wall']
    light = {'away_from_the_field_kept_of_255': round(float(kl[:, 4:post[0] - 2].mean()), 1), 'away_from_the_field_take_of_255': round(float(tl[:, 4:post[0] - 2].mean()), 1),
             'the_last_six_columns_before_the_walls_dark_edge_kept_of_255': round(float(kl[:, wall - 8:wall - 2].mean()), 1), 'the_last_six_columns_before_the_walls_dark_edge_take_of_255': round(float(tl[:, wall - 8:wall - 2].mean()), 1)}
    start = p25.setting('field_zoom_start')
    got = {(side, w): one(side, w, F[side, 'today'][1][w], F[side, 'offer'][1][w], off, mk) for side in SIDES for w in WINDOWS}
    # THE KNIGHT BY THE GATE: one still of the offer's left wall with the rider's goal nearer the wall; read from the
    # facts where he stands and from the picture that the bay is the offer's (equal to the offer's still inside the bay
    # is not asked: another ride ends at another tick; the iron's box is read as above).
    ks = F['left', 'knight'][1]['ipad']
    kb, kxf, kxo, kppl = bay_px('left', ks, off, mk)
    k_from_face = ks['rider']['x'] - ks['bounds']['x0']
    k_level = ks['bounds']['y0'] + (rows[0] + rows[1]) / 2 / mk['px_per_L'] - ks['rider']['y']
    assert 0 < k_from_face <= BESIDE_L and abs(k_level) <= (rows[1] - rows[0]) / 2 / mk['px_per_L'], ('the knight does not stand beside the gate', k_from_face, k_level)
    K = pt.read(ks['file'])
    near = np.zeros(K.shape[:2], bool)
    near[max(0, int(kb[1]) - PLACE):int(kb[3]) + PLACE, max(0, int(kb[0]) - PLACE):int(kb[2]) + PLACE] = True
    yy, xx = np.nonzero(iron(K) & near)
    k_iron = {'px': int(len(xx)), 'wide_px': int(xx.max() - xx.min() + 1), 'tall_px': int(yy.max() - yy.min() + 1)}
    ref = got['left', 'ipad']
    assert abs(kppl - ref['px_a_L']) < 0.01 and abs(k_iron['wide_px'] - ref['iron_offer']['wide_px']) <= 2 and abs(k_iron['tall_px'] - ref['iron_offer']['tall_px']) <= 2, ('the gate by the knight is not the offer\'s gate', k_iron, ref['iron_offer'])
    knight = {'still': ks['file'], 'sha256': ks['sha256'], 'tick': ks['tick'], 'bodies': ks['bodies'], 'rider': ks['rider'], 'the_knight_stands_from_the_face_line_L': round(k_from_face, 3), 'above_the_bays_middle_L': round(k_level, 3), 'iron_by_the_bay': k_iron,
              'made': F['left', 'knight'][0]['made']}
    numbers = {'made': 'python3 assets-src/walls-la1/proof_side_take2.py ' + ' '.join(dirs + [json.dumps(main_words)]), 'dry': dry, 'the_tree_of_the_stills': tree, 'the_tree_of_this_script': head, 'main': main_words, 'GROW_px': GROW, 'PLACE_px': PLACE,
               'the_offer': off, 'where_the_gates_shade_falls_on_the_files': shade, 'the_left_bays_light_on_the_files': light, 'windows': list(got.values()), 'the_knight_by_the_gate': knight, 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    title = lambda n, what: f"Dusk Knight - Working - {MARK}, today beside the take laid in by script, both side walls, LA1.3, page {n} of 2, {what}, {main_words}" + (' DRY' if dry else '')
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. NOTHING IS CUT IN: the take's bay is laid into the two side runs under out/ alone; the game draws the panels named TODAY. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")

    def proved(f):
        a, b = f['iron_today'], f['iron_offer']
        return (f"{f['wall'].upper()} WALL, {WINDOW[f['window']]}: tick {f['tick']}, {f['px_a_L']} px a L, {f['bodies']} bodies; NOT EQUAL: {f['px_that_differ']:,} px differ, all in one box no larger than the bay drawn at this size "
                f"(columns {f['they_lie_in_px'][0]} to {f['they_lie_in_px'][2]}, rows {f['they_lie_in_px'][1]} to {f['they_lie_in_px'][3]}), {abs(f['the_drawn_bay_stands_off_px'][0])} px aside and {abs(f['the_drawn_bay_stands_off_px'][1])} px "
                f"{'above' if f['the_drawn_bay_stands_off_px'][1] < 0 else 'below'} the place the facts' view gives; iron today {a['px']:,} px in a box {a['wide_px']} by {a['tall_px']} px, in the offer {b['px']:,} px in a box {b['wide_px']} by {b['tall_px']} px.")

    sh = shade
    lies = off['the_take_lies_apart_of_255']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "ROW O1377 of work/OWED.md. The lead's ruling of Dec 7, 2026, 10:50 AM MT on the first take (a gate standing across the walk): \"ONE more take, the last for this row: the gate in the walls line, its face leaning toward the field so the bars stand apart, "
         "from jamb to jamb of the bay (the whole gap closed, not a third of it), the jambs the walls own large blocks and no piers of small brick, one soft shade of its own at its foot (not the old leaves shade), nothing past the face line.\" "
         "THIS IS THAT TAKE, laid into both side walls by script. EACH ROW OF A WINDOW: the left wall's gate TODAY, the same still WITH THE TAKE'S BAY LAID IN, the right wall's gate TODAY, the same still WITH THE TAKE'S BAY TURNED OVER LEFT TO RIGHT. "
         "Cuts at 100 percent are the still's own px, not scaled (the true size of that window); the close cuts are each px of the still twice, not smoothed."),
        ('THE RIGHT WALL: THE LIGHT FORBIDS A PLAIN TURNING (MEASURED on the files by this script)',
         f"The mean light of the bay's paving on the two sides of the iron, of 255. LEFT WALL, the take: toward the field {sh['left, the take']['paving_toward_the_field_of_255']}, away from it {sh['left, the take']['paving_away_from_the_field_of_255']}: the gate's shade falls {sh['left, the take']['the_darker_side_is']}, to the right, "
         f"as every shade of this land falls (the light from the upper left). RIGHT WALL, the take turned over: toward the field {sh['right, the take turned over']['paving_toward_the_field_of_255']}, away from it {sh['right, the take turned over']['paving_away_from_the_field_of_255']}: "
         f"its shade falls {sh['right, the take turned over']['the_darker_side_is']}, TO THE LEFT, against the light that lies on every merlon beside it; the lit sides of the bars and of the bay's stones turn with it. "
         f"(TODAY'S right bay: toward the field {sh['right, today']['paving_toward_the_field_of_255']}, away {sh['right, today']['paving_away_from_the_field_of_255']}: its shade falls {sh['right, today']['the_darker_side_is']}, to the right, with the light; today's left bay: toward {sh['left, today']['paving_toward_the_field_of_255']}, away {sh['left, today']['paving_away_from_the_field_of_255']}.) "
         f"THE LEFT BAY'S LIGHT, the kept bay against the take's: the half away from the field {light['away_from_the_field_kept_of_255']} kept, {light['away_from_the_field_take_of_255']} in the take; the strip along the face line {light['the_last_six_columns_before_the_walls_dark_edge_kept_of_255']} kept, {light['the_last_six_columns_before_the_walls_dark_edge_take_of_255']} in the take. "
         "The bars themselves must lean the other way on the right wall (toward its field), so the take cannot be laid there unturned either. A right gate that holds the light would want its shade laid anew by script on the far side of turned bars, or a take of its own: NOT MADE, this was the last take of the row."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         f"THE TAKE: references/working/{ost.TAKE_2}, generated, model {MODEL_TAKE}, named in the call; the tool's bytes untouched (sha256 {ost.TAKE_2_SHA}). For this row 2 takes made, 2 kept as WORKING pictures, 0 approved, none in the game; "
         "its words were pushed before it was made (references/working, prompt take 2, commit 4660b071). ITS TWO INPUTS ARE BY SCRIPT from the kept pieces, no px painted (offer_side_take.py inputs: the first take's own two). "
         f"THE LAYING IS BY SCRIPT (offer_side_take.py offer2): the take brought back to the run's own px and held against the kept left run outside the bay over every shift of {off['picks']['SHIFT_2']} px to either side: it came {off['the_take_lies_nearest_shifted_by_px'][0]} px aside and "
         f"{off['the_take_lies_nearest_shifted_by_px'][1]} px along ({lies['unshifted']} of 255 apart as it came, {lies['there']} there, the next nearest shift {lies['the_next_nearest_shift']}) and is laid from there; the bay's rows alone ({rows[0]} to {rows[1]} of the run), the wall's columns alone: "
         f"{off['px_of_the_take_past_the_face_line_in_the_bays_rows_not_laid']} px of the take lie past the face line in those rows and none is laid (asserted: no foot piece differs). {off['run_left']['px_that_differ_in_the_whole_run']:,} px of the left run move, {off['run_right']['px_that_differ_in_the_whole_run']:,} of the right. "
         f"THE WALL ITSELF is cut by script (make.py) from the kept working takes original/wall_run_left_t1.png and original/wall_run_top_t1.png, generated, model {MODEL_WALL}; the right run is the left take's stones in another order, no take of its own. "
         "With this one the walls' takes are 14 made, 14 kept as working pictures, 0 approved. THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. The knight and the bodies are of other parts.'),
        ('WHAT IT WOULD MOVE, IF TAKEN (MEASURED on the offer\'s files)',
         f"{len(off['files'])} files of assets-src/walls-la1/ differ from the kept ones: " + ', '.join(sorted(off['files'])) + ". No frame is added and no piece changes its size (asserted), so land 1's pack holds as many frames as before and as much picture memory. "
         "No rule, no solid, no data moves: the gate is where it was. A cut-in would write the bay through make.py (side_gate_bay, side_gate_iron, side_gate_shade), not by this laying."),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}, merged under it; a sheet with a body: that main is later than the 9:28 PM main of Dec 4); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') +
         '; the two differ by this script, its list of faults, the recipes and my report at most (asserted). '
         f"The dev page's own ride of the real rules by inputs alone, seed {ref['seed']}, toward a side wall's middle (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ "
         "(the offer: the same but for its files, laid by links) and entered through the app's door; the build's own scene and painters, no interface; each still drawn by the page's own scene at the whole tick (alpha 1), not window.game.draw(). "
         f"Every window at the closer start (field_zoom_start {start} of src/data/settings.json, read; the run's own view)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         ' '.join(proved(f) for f in got.values()) + f" For each: the two stills are of one ride, tick, view and count of bodies (asserted on the facts) and nothing else of the picture moves. {GROW} px a side are this script's own allowance for a piece drawn larger than its file, "
         f"and {PLACE} px its allowance for the place. THE PLACE: the right wall's bay stands on the place the facts' view gives in all four windows (the most {max(abs(q) for f in got.values() if f['wall'] == 'right' for q in f['the_drawn_bay_stands_off_px'])} px); "
         f"the left wall's stands above it by {', '.join(str(abs(got['left', w]['the_drawn_bay_stands_off_px'][1])) for w in WINDOWS)} px (the windows in the order above; aside, about 2.7 px at the iPad's size are the four outer columns of the wall that the take leaves as they were). "
         "The two walls' rides mirror each other and their stills are read by one rule, so the rule of this script and the tool's view hold on the right wall; WHY THE LEFT RIDE'S STILLS STAND OFF IS UNKNOWN (the lead, 10:50 AM MT: seen, no chase now; today's still and the offer's stand alike). "
         "IRON is this script's own word for a dark blue-grey px; it measures where iron shows, not whether a player reads a gate. "
         f"THE KNIGHT BY THE GATE (page 2): another ride of the same rules and seed with the rider's goal nearer the left wall, the offer's pack, the iPad, tick {knight['tick']}, {knight['bodies']} bodies; by the facts the knight stands {knight['the_knight_stands_from_the_face_line_L']} L "
         f"from the wall's face line and {'level with' if abs(knight['above_the_bays_middle_L']) < 0.05 else str(abs(knight['above_the_bays_middle_L'])) + ' L ' + ('above' if knight['above_the_bays_middle_L'] > 0 else 'below')} the bay's middle; read from the picture: iron by the bay in a box {k_iron['wide_px']} by {k_iron['tall_px']} px, the offer's gate (within 2 px of the offer's still, asserted)."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the wall's outer side and at its face line (the legal ground's edge), DARK GREY."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'side-take-2-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    cuts = []

    def panels(f, size_L, zoom, toward):
        """Today and the offer of one wall and window: a cut about the bay, pushed toward the field."""
        A, B = [Image.open(os.path.join(ROOT, f[k])).convert('RGB') for k in ('today', 'offer')]
        W, H = A.size
        b = f['the_bays_box_px']
        w, h = min(W, int(round(size_L[0] * f['px_a_L']))), min(H, int(round(size_L[1] * f['px_a_L'])))
        sign = 1 if f['wall'] == 'left' else -1
        box = pp.cut_about(W, H, (b[0] + b[2]) / 2 + sign * toward * w, (b[1] + b[3]) / 2, w, h)
        assert box[0] <= b[0] and b[2] <= box[2] and box[1] <= b[1] and b[3] <= box[3], (f['wall'], f['window'], 'the bay is not whole in the cut', box, b)
        ends = [f['the_walls_outer_side_px'], f['the_face_line_px']]
        tk = [([round((e - box[0]) * zoom) for e in ends if box[0] <= e < box[2]], INK, False)]
        cut = lambda im: im.crop(box) if zoom == 1 else im.crop(box).resize(((box[2] - box[0]) * zoom, (box[3] - box[1]) * zoom), Image.NEAREST)
        assert A.crop(box).tobytes() != B.crop(box).tobytes(), (f['wall'], f['window'], 'two panels set side by side are equal')
        cuts.append({'wall': f['wall'], 'window': f['window'], 'zoom': zoom, 'cut_px': list(box)})
        pc = f'{zoom}00 percent' if zoom > 1 else '100 percent'
        turned = "THE TAKE'S BAY LAID IN" if f['wall'] == 'left' else "THE TAKE'S BAY TURNED OVER, LAID IN"
        return [(f"{f['wall'].upper()} WALL TODAY, {pc}", cut(A), tk), (f"{f['wall'].upper()} WALL, {turned}, {pc}", cut(B), tk)]

    def row(w, size_L=CUT_L, zoom=1, toward=0.22):
        return panels(got['left', w], size_L, zoom, toward) + panels(got['right', w], size_L, zoom, toward)

    def heading(w, more=''):
        f = got['left', w]
        return f"{WINDOW[w]} at its true size{more}: {f['px_a_L']} px a L, tick {f['tick']} (left), {got['right', w]['tick']} (right)"

    take = Image.open(os.path.join(ost.WORK, ost.TAKE_2))
    first = Image.open(os.path.join(ost.WORK, ost.TAKE))
    one_blocks = [(heading(w), [row(w)]) for w in ('ipad', 'wide')]
    one_blocks.append((f"THE iPAD, the gates close: each px of the still twice", [row('ipad', CLOSE_L, ZOOM, 0.12)]))
    one_blocks.append(("THE TAKE AS IT CAME (on a plain green, which is the page's, not the take's), beside the first take", [[
        (f"TAKE 2, WHOLE, at half its size ({take.width}x{take.height} as it came; model {MODEL_TAKE})", on_ground(take, (take.width // 2, take.height // 2)), []),
        ("TAKE 2, THE GATE, at its full size", on_ground(take).crop((150, 420, 590, 1260)), []),
        (f"TAKE 1 (ruled NO: it bars the walk on the wall's top), THE GATE, at its full size", on_ground(first).crop((120, 560, 600, 1100)), []),
    ]]))
    KS = Image.open(os.path.join(ROOT, ks['file'])).convert('RGB')
    kw, kh = int(round(4.6 * kppl)), int(round(3.6 * kppl))
    kx, ky = (ks['rider']['x'] - ks['view']['x']) * kppl + KS.width / 2, (ks['rider']['y'] - ks['view']['y']) * kppl + KS.height / 2
    kbox = pp.cut_about(KS.width, KS.height, (kb[0] + kx) / 2 + 0.6 * kppl, (kb[1] + kb[3]) / 2, kw, kh)
    assert kbox[0] <= kx < kbox[2] and kbox[1] <= ky < kbox[3] and kbox[0] <= kb[0] and kbox[1] <= kb[1] and kb[3] <= kbox[3], ('the knight and the bay are not both in the cut', kbox, kx, ky, kb)
    cuts.append({'the_knight_by_the_gate_cut_px': list(kbox)})
    two_blocks = [(heading(w), [row(w)]) for w in ('phoneUpright', 'phoneSideways')]
    two_blocks.append((f"THE KNIGHT BESIDE THE GATE, for its size: the iPad at its true size, the take's bay laid in, {round(kppl, 3)} px a L, tick {ks['tick']}", [[
        (f"THE LEFT WALL, THE TAKE'S BAY LAID IN, the knight {knight['the_knight_stands_from_the_face_line_L']} L from the face line (the facts), 100 percent", KS.crop(kbox), [([round(e - kbox[0]) for e in (kxo, kxf) if kbox[0] <= e < kbox[2]], INK, False)]),
    ]]))
    for n, (what, blocks) in enumerate((('the iPad, the computer and the take as it came', one_blocks), ('both phones and the knight beside the gate', two_blocks)), 1):
        for h_, _ in blocks:
            width = max(2 * 28 + sum(p.width for _, p, _ in r) + 14 * (len(r) - 1) for _, rs in blocks for r in rs)
            assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        p35.page(title(n, what), under, legend if n == 1 else legend[:1] + [('THE REST OF THE LEGEND', 'On page 1: what this is, the right wall and the light, which piece is a take and which by script, what it would move, the tree and the ride, what is proved and measured, the margin.')], blocks, title(n, what), numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'side-take-2-sheet.json'), 'w'), indent=1)
    for f in got.values(): print(proved(f))
    print(json.dumps(shade)); print(json.dumps(knight))


if __name__ == '__main__':
    main()
