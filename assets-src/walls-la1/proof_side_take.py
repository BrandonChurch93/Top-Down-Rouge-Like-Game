"""A SIDE GATE THAT READS AS BARS STANDING, A SHEET (row O1377 of work/OWED.md): the left wall's gate as the game draws
it TODAY beside ONE TAKE of its bay, laid into the kept left run by script (offer_side_take.py). NOTHING IS CUT IN.
  python3 assets-src/walls-la1/proof_side_take.py <today's folder> <the offer's folder> "<which main>"
Each folder is one run of tests/world/floors/dev/walls-still.mjs --windows ipad,wide --side --own-view (the second with
--offer <the folder offer_side_take.py wrote>): its "in the game" stills and FACTS.json, which names its tree.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before a page is written, for each window:
  1 the two stills are of one ride, tick, view and count of bodies, and are not equal;
  2 the px in which they differ lie in ONE box no wider and no taller than the bay drawn at the still's size (the wall's
    own columns and PIER_PX past its face line, the bay's rows as offer.json names them; GROW px a side allowed), and
    that box stands no more than PLACE px from where the facts' view puts the bay; how far it stands off is written;
  3 where the iron lies in each still inside that box (the script's own word for iron: a dark blue-grey px), and how
    wide and how tall the box of it is: a line today, a face in the offer.
SHEET_DRY=1: a page under out/ of a tree not as committed, named DRY. It writes proof/side-take-sheet.json."""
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

KIND = 'in the game'
# PICKS of this script's own (a sheet's measure, no number of the game).
PLACE = 16           # px: how far the drawn bay may stand from where the facts' view puts it (the figure is said, not hidden)
GROW = 3             # px: a piece is drawn larger than its file and smoothed, so a changed px reaches a little past its place
ZOOM = 2
CUT = {'ipad': (460, 520), 'wide': (400, 440)}      # px of the still in a cut at 100 percent about the gate
CLOSE = {'ipad': (230, 300), 'wide': (190, 250)}    # px of the still in the close cut
INK = (60, 60, 60)
FAULTS = os.path.join(HERE, 'proof', 'side-take-faults.txt')
MODEL_WALL = 'gpt_image_2_6_sunburst'
MODEL_TAKE = 'gpt_image_2_6_flare'


def iron(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (b > r + 8) & (r < 95) & (g < 105)


def stills(folder):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    got = {}
    for s in facts['stills']:
        if s['kind'] != KIND: continue
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        assert s['alpha'] == 1 and s['corner'] == "the left wall's middle", s['file']
        got[s['window']] = s
    return facts, got


def one(window, t, o, off, mk):
    for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider', 'bodies', 'bounds', 'gates', 'parts', 'pictures'): assert t[k] == o[k], (window, k, t[k], o[k])
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    src = mk['px_per_L']
    wall = mk['run_left']['wall_px'][0]
    x_face, y_top = t['bounds']['x0'], t['bounds']['y0']
    assert abs(mk['run_left']['px'][1] / src - (t['bounds']['y1'] - y_top)) < 0.01, 'the left run is not as long as the ground is tall'
    r0, r1 = off['bay_rows_px']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    x0, y0 = px_of(x_face - wall / src, y_top + r0 / src)
    x1, y1 = px_of(x_face + ost.PIER_PX / src, y_top + r1 / src)
    xf, _ = px_of(x_face, 0)
    want = [x0, y0, x1, y1]                                      # where the facts' view puts the bay
    A, B = pt.read(t['file']), pt.read(o['file'])
    apart = np.abs(A - B).max(axis=2) > 0
    assert apart.any(), (window, 'the two stills are equal')
    ys, xs = np.nonzero(apart)
    lie = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    # THE PLACE IS READ FROM THE PICTURE: the px that differ may be no wider and no taller than the bay drawn at this
    # size (GROW px a side allowed), and their box may stand no more than PLACE px from where the facts' view puts it.
    assert lie[2] - lie[0] <= (x1 - x0) + 2 * GROW and lie[3] - lie[1] <= (y1 - y0) + 2 * GROW, (window, 'the stills differ over more than a bay', lie, want)
    off_x, off_y = (lie[0] + lie[2]) / 2 - (x0 + x1) / 2, (lie[1] + lie[3]) / 2 - (y0 + y1) / 2
    assert abs(off_x) <= PLACE and abs(off_y) <= PLACE, (window, 'the stills differ away from the bay', off_x, off_y)
    box = [max(0, lie[0] - GROW), lie[1] - GROW, lie[2] + GROW, lie[3] + GROW]
    assert lie[0] >= 0 and box[1] >= 0 and box[2] <= W and box[3] <= H, (window, 'the bay is not whole in the window', box)
    near = np.zeros(apart.shape, bool)
    near[box[1]:box[3], box[0]:box[2]] = True

    def iron_box(a):
        m = iron(a) & near
        if not m.any(): return {'px': 0, 'wide_px': 0, 'tall_px': 0}
        yy, xx = np.nonzero(m)
        return {'px': int(m.sum()), 'wide_px': int(xx.max() - xx.min() + 1), 'tall_px': int(yy.max() - yy.min() + 1)}
    return {'window': window, 'today': t['file'], 'sha256_today': t['sha256'], 'offer': o['file'], 'sha256_offer': o['sha256'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'],
            'view': v, 'px_a_L': round(ppl, 3), 'the_bays_box_px': box, 'the_face_line_px': round(xf, 1), 'the_walls_outer_side_px': round(x0, 1), 'px_that_differ': int(apart.sum()),
            'they_lie_in_px': lie, 'where_the_facts_view_puts_the_bay_px': [round(q, 1) for q in want], 'the_drawn_bay_stands_off_px': [round(off_x, 1), round(off_y, 1)], 'iron_today': iron_box(A), 'iron_offer': iron_box(B)}


def on_ground(im, size=None):
    """A picture with alpha on the page's paper (for the take and its inputs), at `size` if named (smoothed)."""
    im = im.convert('RGBA')
    if size: im = im.resize(size, Image.LANCZOS)
    bed = Image.new('RGB', im.size, (104, 112, 62))
    bed.paste(im, (0, 0), im)
    return bed


def main():
    if len(sys.argv) != 4: sys.exit(__doc__)
    d_today, d_offer = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:3]]
    main_words = sys.argv[3]
    dry = bool(os.environ.get('SHEET_DRY'))
    f_today, today = stills(d_today)
    f_offer, offer = stills(d_offer)
    assert f_today['offer'] is None and f_offer['offer'] is not None, 'which folder is the offer\'s'
    assert f_today['tree'] == f_offer['tree'], ('the stills are not of one tree', f_today['tree'], f_offer['tree'])
    tree = f_today['tree']
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    if not dry:
        assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
        apart_files = p25.git('diff', '--name-only', tree, head).stdout.split('\n')
        own = {'assets-src/walls-la1/proof_side_take.py', 'assets-src/walls-la1/proof/side-take-faults.txt', 'assets-src/walls-la1/RECIPE.md', 'work/reports/floors_builder.md',
               f'references/working/{ost.NAME} - RECIPE.md', ''}
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipes and the report', apart_files)
    off = json.load(open(os.path.join(ROOT, f_offer['offer'], 'offer.json')))
    files, said = ost.offer()                                    # the offer made again here: the folder's files are this tree's
    assert said['bay_rows_px'] == off['bay_rows_px'] and said['take_sha256'] == off['take_sha256'] == ost.TAKE_SHA
    for n, rgba in files.items(): assert pp.sha(os.path.join(f_offer['offer'], n)) == off['files'][n] and ost.make.png(rgba) == open(os.path.join(ROOT, f_offer['offer'], n), 'rb').read(), n
    mk = json.load(open(os.path.join(HERE, 'make.json')))
    start = p25.setting('field_zoom_start')
    got = [one(w, today[w], offer[w], off, mk) for w in ('ipad', 'wide')]
    numbers = {'made': 'python3 assets-src/walls-la1/proof_side_take.py ' + ' '.join([d_today, d_offer, json.dumps(main_words)]), 'dry': dry, 'the_tree_of_the_stills': tree, 'the_tree_of_this_script': head, 'main': main_words,
               'GROW_px': GROW, 'the_offer': {k: v for k, v in off.items()}, 'windows': got, 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    title = f"Dusk Knight - Working - A side gate that reads as bars standing, today beside one take laid in by script, LA1.3, the iPad and the computer at the closer start, {main_words}" + (' DRY' if dry else '')
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. NOTHING IS CUT IN: the take's bay is laid into the left run under out/ alone; the game draws the first panel of each row. "
             "The right wall's gate is not offered and stays as it is.")

    def proved(f):
        a, b = f['iron_today'], f['iron_offer']
        return (f"{pp.WINDOW[f['window']]}, at the closer start (field_zoom_start {start} of src/data/settings.json, read; the run's own view), tick {f['tick']}, {f['px_a_L']} px a L, {f['bodies']} bodies: the two stills are of one ride, tick and view and are NOT EQUAL: "
                f"{f['px_that_differ']:,} px differ, all in one box no larger than the bay drawn at this size (columns {f['they_lie_in_px'][0]} to {f['they_lie_in_px'][2]}, rows {f['they_lie_in_px'][1]} to {f['they_lie_in_px'][3]}); nothing else of the picture moves. That box stands {abs(f['the_drawn_bay_stands_off_px'][1])} px {'above' if f['the_drawn_bay_stands_off_px'][1] < 0 else 'below'} where the facts' view puts the bay. "
                f"THE IRON in that box: today {a['px']:,} px in a box {a['wide_px']} px wide and {a['tall_px']} px tall (a line along the wall); in the offer {b['px']:,} px in a box {b['wide_px']} px wide and {b['tall_px']} px tall (a face across the walk).")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "ROW O1377 of work/OWED.md (the lead, Dec 5, 2026, 1:10 AM MT: \"a side gate that reads as bars standing is one row for the look sample of Phase 3\"). A side wall is seen from above, so its gate's leaves stand edge on to the viewer: "
         "today the iron is the leaves' top rail with a point a bar (make.py, side_gate_iron), and on a still it reads as a pipe laid along a paved gap. Seen straight, bars standing one behind the other in the wall's line fall on one line of the picture; "
         "a gate that reads there has to be turned a little toward the viewer, which is a picture, not a cut of the kept ones. EACH ROW: the left wall's gate TODAY, then THE SAME STILL WITH THE TAKE'S BAY LAID IN. "
         "Cuts at 100 percent are the still's own px, not scaled; the close cuts are each px of the still twice, not smoothed."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         f"ONE TAKE WAS MADE FOR THIS SHEET, generated: references/working/{ost.TAKE}, model {MODEL_TAKE}, named in the call; the tool's bytes untouched (sha256 {ost.TAKE_SHA}); 1 made, 1 kept as a WORKING picture, not approved, not in the game. "
         "Its words were pushed before it was made (references/working, prompt take 1). ITS TWO INPUTS ARE BY SCRIPT from the kept pieces, no px painted (offer_side_take.py inputs: made again to the byte): the left run about its gate, each px four times, and the upper wall's gate, each px twice. "
         f"THE LAYING IS BY SCRIPT (offer_side_take.py offer): the take brought back to the run's own px and held against the kept run outside the bay (it lies on it: {off['the_take_lies_apart_of_255']['as_it_is']} of 255 apart as it is, no shift nearer), "
         f"the bay's rows alone taken ({off['bay_rows_px'][0]} to {off['bay_rows_px'][1]} of the run), {off['px_that_differ_in_the_whole_run']:,} px of the run moved, {off['pier_past_the_face']['px_laid_over_the_foot']} of them the right pier's, laid over the foot past the face line. "
         f"THE WALL ITSELF is cut by script (make.py) from the kept working takes original/wall_run_left_t1.png and original/wall_run_top_t1.png, generated, model {MODEL_WALL}. With this one the walls' takes are 13 made, 13 kept as working pictures, 0 approved. "
         "THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. The knight and the bodies are of other parts.'),
        ('WHAT IT WOULD MOVE, IF TAKEN (MEASURED on the offer\'s files)',
         f"{len(off['files'])} files of assets-src/walls-la1/ differ from the kept ones: " + ', '.join(sorted(off['files'])) + ". No frame is added and no piece changes its size (asserted), so land 1's pack holds as many frames as before and as much picture memory. "
         "No rule, no solid, no data moves: the gate is where it was. A cut-in would write the bay through make.py and want the right wall's gate from the same take or a take of its own (NOT MADE: the right run is the left wall's stones moved, its inner side another)."),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}, merged under it); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '; the two differ by this script, its list of faults, the recipes and my report at most (asserted). '
         f"The dev page's own ride of the real rules by inputs alone, seed {got[0]['seed']}, toward the left wall's middle (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ "
         "(the offer: the same but for the five files, laid by links) and entered through the app's door; the build's own scene and painters, no interface; each still drawn by the page's own scene at the whole tick, not window.game.draw()."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         ' '.join(proved(f) for f in got) + f" The bay drawn is the wall's own columns and {ost.PIER_PX} px past its face line by the bay's rows as the offer names them, at the still's px a L; {GROW} px a side are this script's own allowance for a piece drawn larger than its file, "
         f"and {PLACE} px its allowance for the place. WHY THE DRAWN BAY STANDS A FEW PX ABOVE THE PLACE THE FACTS' VIEW GIVES IS UNKNOWN (not chased here; today's still and the offer's stand alike). IRON is this script's own word for a dark blue-grey px; it measures where iron shows, not whether a player reads a gate."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the wall's outer side and at its face line (the legal ground's left edge), DARK GREY."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'side-take-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if 'A side gate that reads as bars standing' in old: os.remove(os.path.join(p35.OUT, old))
    blocks, cuts = [], []
    for f in got:
        win = f['window']
        A, B = [Image.open(os.path.join(ROOT, f[k])).convert('RGB') for k in ('today', 'offer')]
        W, H = A.size
        b = f['the_bays_box_px']
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        box = pp.cut_about(W, H, cx + CUT[win][0] / 4, cy, *CUT[win])
        cb = pp.cut_about(W, H, cx + CLOSE[win][0] / 8, cy, *CLOSE[win])
        ends = [f['the_walls_outer_side_px'], f['the_face_line_px']]
        tk = lambda bx, z=1: [([round((e - bx[0]) * z) for e in ends if bx[0] <= e < bx[2]], INK, False)]
        big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
        assert A.crop(box).tobytes() != B.crop(box).tobytes() and A.crop(cb).tobytes() != B.crop(cb).tobytes(), (win, 'two panels set side by side are equal')
        whole = [("TODAY (the kept pieces), at 100 percent", A.crop(box), tk(box)), ("THE TAKE'S BAY LAID IN BY SCRIPT, at 100 percent", B.crop(box), tk(box))]
        close = [(f"TODAY, {ZOOM}00 percent", big(A), tk(cb, ZOOM)), (f"THE TAKE'S BAY LAID IN, {ZOOM}00 percent", big(B), tk(cb, ZOOM))]
        cuts.append({'window': win, 'cut_px': list(box), 'close_cut_px': list(cb)})
        blocks.append((f"{pp.WINDOW[win]}, at the closer start, the left wall's gate: {f['px_a_L']} px a L, tick {f['tick']}", [whole + close]))
    take = Image.open(os.path.join(ost.WORK, ost.TAKE))
    ins = ost.inputs()
    one_in, two_in = ins[ost.INPUT_1], ins[ost.INPUT_2]
    blocks.append(("THE TAKE AS IT CAME, AND WHAT IT WAS HANDED (each on a plain green, which is the page's, not the take's)", [[
        (f"TAKE 1, WHOLE, at half its size ({take.width}x{take.height} as it came; model {MODEL_TAKE})", on_ground(take, (take.width // 2, take.height // 2)), []),
        ("TAKE 1, THE GATE, at its full size", on_ground(take).crop((120, 560, 600, 1100)), []),
        (f"INPUT 1, by script: the left run about its gate as it is, at a quarter of its size (the kept px)", on_ground(one_in, (one_in.width // 4, one_in.height // 4)), []),
        (f"INPUT 2, by script: the upper wall's gate, at half its size (the kept px)", on_ground(two_in, (two_in.width // 2, two_in.height // 2)), []),
    ]]))
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'side-take-sheet.json'), 'w'), indent=1)
    for f in got: print(proved(f))


if __name__ == '__main__':
    main()
