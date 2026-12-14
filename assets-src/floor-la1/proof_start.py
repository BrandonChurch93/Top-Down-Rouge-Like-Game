#!/usr/bin/env python3
"""assets-src/floor-la1/proof_start.py: THE PAVING, THE SMALL STONES AND THE FLOWERS CUT FOR THE CLOSER START, AN OFFER ON
ONE SHEET (blind reading 3, finding 2: pictures 02 and 08, at the closer start, "look soft and larger"; the lead's order
of Dec 7, 2026, 1:35 AM MT: "Bring ONE sheet: paving, stones and flowers as drawn today beside the cut for the start,
iPad and upright phone at the closer start at true size, with the cost in picture memory at the heaviest moment measured
by the check of the kit builder or named NOT MEASURED; the solids and the wear are not cut anew.").

  python3 assets-src/floor-la1/offer_start.py out/work/floors/start-cut
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --paving --tufts --out out/work/floors/start-today
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --paving --tufts --packed game --offer out/work/floors/start-cut --out out/work/floors/start-offer
  node tests/world/floors/dev/start-memory.mjs --today out/work/floors/assets --offer out/work/floors/start-cut-pack --out out/work/floors/start-memory
  git rev-parse HEAD > out/work/floors/start-today/TREE.txt; cp out/work/floors/start-today/TREE.txt out/work/floors/start-offer/
  python3 assets-src/floor-la1/proof_start.py out/work/floors/start-today out/work/floors/start-offer out/work/floors/start-memory "<main, in words>"
  (SHEET_DRY=1: a dry page of an uncommitted tree, under out/work/floors/start-sheet/, never mailed)

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, started at the data's own start of the view, ridden by the page's own rider (no committed
replay), the packs through the app's door, the build's own scene and painters; no interface. TODAY is entered with the
pack of this tree's files; THE OFFER with the same files but for the 53 the offer cut larger (offer_start.py), packed by
the game's own packer under out/. The two rides are one ride: one seed, one tick, one view, one place (asserted). No
picture is generated here and no file the game loads is changed. This script changes no pixel of a still: a panel is a
still's own px, or its own px each drawn three times each way (nearest px) where its label says 300 percent; the JPEG's
own loss is the page's. ONE SHEET OF TWO PAGES, a window a page, the legend laid over the two.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG), reading the drawn picture:
  - each still is the picture its FACTS name (sha256); today's and the offer's are of one tick, one view and one place of
    the rider, started at the data's start of the view;
  - TODAY and THE OFFER differ px for px, as the whole still and as the bare field. A CHANGE is a px that differs by
    more than LAID_STEP of 255: the offer's larger frames make the packer lay the land's sheets anew, so a px of a
    picture that is today's byte for byte (the grass, the wear, a pillar) is read from another place of a sheet and can
    come out that one step off; those px are counted and said;
  - ONE STATE: every px in which the two whole stills change is a px in which the two bare fields change;
  - THE CHANGE IS THE THREE KINDS AND NOTHING ELSE: every px in which the two bare fields change lies within GROW px of
    a slab as drawn (a px in which the bare field is not the bare field with the paving left out, by more than SEEN) or
    of the box of a tuft of small stones or flowers as the game lays it; so the grass and the worn earth are today's;
  - NO PLACE AND NO SIZE MOVES: the slabs as drawn by the offer (more than SEEN) lie within GROW px, both ways, of the
    slabs as drawn today at all (more than FAINT, since a soft rim is fainter in one cut than in the other), and today's
    within GROW px of the offer's;
  - EVERY TUFT IS DRAWN CHANGED: the two bare fields change inside the box of each tuft that lies whole in the window;
  - the two panels of every pair are not equal px for px.
IT MEASURES: the px of the window a L against the px a L of each cut; THE FINE STEP over the slabs' own px (the mean step
of the light between neighbouring px, of 255), today and by the offer. It reads the cost from MEMORY.json (the kit's
ledger's own measure, start-memory.mjs) and the frames' own sum and fit from offer.json. It writes proof/start-sheet.json."""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone'}
MODELS = {'the flowers (decals, take 1)': 'made with no model named, before the ruling that each take names one; the tool wrote gpt-image-2.6-flare (RECIPE.md, the row of original/floor_decals_t1.png)',
          'the small stones (decals, take 2) and the paving (take 6), the worn earth and the pillar': 'gpt_image_2_6_flare', 'the base tile of the grass': 'gpt_image_2_6_sunburst'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
FAULTS = os.path.join(HERE, 'proof', 'start-sheet-faults.txt')
NO_STILL_READS = ('assets-src/floor-la1/proof_start.py', 'assets-src/floor-la1/proof/start-sheet-faults.txt')   # between the stills' tree and this one, these alone may differ
# The script's own frames and bounds, in px: none a number of the game.
PANEL = {'ipad': (1000, 760), 'phoneUpright': (1000, 760)}   # the part of a still shown at true size (the whole stills side by side pass the limit of a page's bytes)
PART = (212, 140)        # an enlarged part, in px of the still
ZOOM = 3
GROW = 4                 # a picture reaches this far past its kept box or its told px as drawn (its clear rim, the drawing's own softening, the offer's fit)
SEEN = 12                # of 255: a slab is told where the bare field differs from the field without the paving by more than this (pieces.py, 'seen')
FAINT = 2                # of 255: a slab is drawn AT ALL where the two differ by more than this (a soft rim under SEEN is still the slab's)
KNIGHT = (-2.0, -2.9, 1.0, 0.3)   # L about the rider's place: a box that holds the knight, his lance and his bar as drawn (read off the still; for the choice of a small panel only)
LAID_STEP = 1            # of 255: how far a px of a picture that is today's may come out where the packer laid its sheet anew; more is a CHANGE
STEP = 8                 # the panel's place is searched at steps of this many px
LUM = np.array([0.299, 0.587, 0.114])
INKS = {'paving': (150, 95, 40), 'stones': (70, 70, 70), 'flowers': (120, 60, 210)}
INK_WORD = {'paving': 'BROWN', 'stones': 'DARK GREY', 'flowers': 'VIOLET'}
KIND_WORD = {'paving': 'THE PAVING', 'stones': 'THE SMALL STONES', 'flowers': 'A FLOWER'}


def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)


def differs(a, b, over=0):
    return np.abs(a - b).max(axis=2) > over


def kind_of(frame):
    return frame.split('/')[-1].split('_')[0]


def sums(mask):
    s = np.zeros((mask.shape[0] + 1, mask.shape[1] + 1), dtype=np.int64)
    s[1:, 1:] = mask.astype(np.int64).cumsum(0).cumsum(1)
    return s


def most(s, w, h, x_lo, y_lo, x_hi, y_hi, step=1):
    """The place of the w by h box that holds the most of a mask (its sums `s`), its corner within [lo, hi]."""
    xs, ys = np.arange(x_lo, x_hi + 1, step), np.arange(y_lo, y_hi + 1, step)
    got = s[np.ix_(ys + h, xs + w)] - s[np.ix_(ys, xs + w)] - s[np.ix_(ys + h, xs)] + s[np.ix_(ys, xs)]
    j, i = np.unravel_index(int(np.argmax(got)), got.shape)
    return int(xs[i]), int(ys[j]), int(got[j, i])


def fine_step(im, mask):
    lum = im.astype(np.float64) @ LUM
    dx = np.abs(lum[:, 1:] - lum[:, :-1])[mask[:, 1:] & mask[:, :-1]]
    dy = np.abs(lum[1:] - lum[:-1])[mask[1:] & mask[:-1]]
    return float(np.concatenate([dx, dy]).mean())


def stills_of(folder, window):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    named = {s['kind']: s for s in facts['stills'] if s['window'] == window}
    got = {'whole': named['through the door'], 'bare': named['the bare field as the game lays it'], 'earth': named['the bare field with the paving\'s slabs left out'], 'lay': named['the tufts, an offer: tufts-bare']}
    for k, s in got.items():
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (folder, window, k, 'the still is not the picture the facts name')
    return facts, got


def one(dirs, window, start, cuts):
    ft, t = stills_of(dirs['today'], window)
    fo, o = stills_of(dirs['offer'], window)
    f = t['whole']
    for who in (t, o):
        for k, s in who.items():
            assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'a still is of another tick or view')
            if 'rider' in s: assert s['rider'] == f['rider'], (window, k, 'a still is of another place of the rider')
    zoom = t['lay']['zoom']
    assert abs(zoom - start) < 1e-9 and o['lay']['zoom'] == zoom, (window, 'the ride was not started at the data\'s start of the view', zoom, start)
    assert t['lay']['tufts']['today'] == o['lay']['tufts']['today'], (window, 'the game\'s row lays other tufts in the two rides')
    im = {(who, k): read(s[k]['file']) for who, s in (('today', t), ('offer', o)) for k in ('whole', 'bare', 'earth')}
    H, W = im['today', 'whole'].shape[:2]
    view = f['view']
    px = W / view['w']
    assert abs(H / view['h'] - px) < 1e-6 * px, (window, 'the still has not one px a L both ways')
    whole_d, bare_d = differs(im['today', 'whole'], im['offer', 'whole']), differs(im['today', 'bare'], im['offer', 'bare'])
    assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, 'today and the offer are equal px for px')
    # THE SHEET IS LAID ANEW: the offer's larger frames make the packer lay the land's sheets anew, so the grass, the wear
    # and the solids, pictures that are today's byte for byte, are read from another place of a sheet and a px of one can
    # come out LAID_STEP of 255 off. A CHANGE is a px that differs by more than that; the px a step off are counted and said.
    whole_c, bare_c = differs(im['today', 'whole'], im['offer', 'whole'], LAID_STEP), differs(im['today', 'bare'], im['offer', 'bare'], LAID_STEP)
    assert int(whole_c.sum()) > 0 and int(bare_c.sum()) > 0, (window, 'today and the offer are equal but for the step of a sheet laid anew')
    # ONE STATE: the whole stills change where the bare fields do.
    assert not bool((whole_c & ~bare_c).any()), (window, 'the whole stills change where the bare fields do not: not one state', int((whole_c & ~bare_c).sum()))
    slabs = {who: differs(im[who, 'bare'], im[who, 'earth'], SEEN) for who in ('today', 'offer')}
    assert int(slabs['today'].sum()) > 0 and int(slabs['offer'].sum()) > 0, (window, 'no slab is drawn')
    # a slab's soft rim is drawn fainter than SEEN in one cut and stronger in the other: the place is held against the
    # slab as drawn AT ALL (FAINT of 255), the px counted as a slab's are those of SEEN.
    faint = {who: differs(im[who, 'bare'], im[who, 'earth'], FAINT) for who in ('today', 'offer')}
    near = {who: ndi.binary_dilation(faint[who], structure=np.ones((3, 3), bool), iterations=GROW) for who in slabs}
    astray = {'the offer\'s slabs from today\'s': int((slabs['offer'] & ~near['today']).sum()), 'today\'s slabs from the offer\'s': int((slabs['today'] & ~near['offer']).sum())}
    assert astray == {k: 0 for k in astray}, (window, 'a slab is drawn at another place or size', astray)

    def box(tuft, grow=0):
        c, s = abs(math.cos(tuft['rot'])), abs(math.sin(tuft['rot']))
        w = (abs(tuft['sx']) * c + tuft['sy'] * s) * px / 2
        h = (abs(tuft['sx']) * s + tuft['sy'] * c) * px / 2
        x = W / 2 + (tuft['x'] - view['x']) * px
        y = H / 2 + (tuft['y'] - view['y']) * px
        return (math.floor(x - w - grow), math.floor(y - h - grow), math.ceil(x + w + grow), math.ceil(y + h + grow))

    tufts = t['lay']['tufts']['today']
    by = near['today'] | near['offer']
    for tuft in tufts:
        x0, y0, x1, y1 = box(tuft, GROW)
        by[max(y0, 0):max(y1, 0), max(x0, 0):max(x1, 0)] = True
    assert not bool((bare_c & ~by).any()), (window, 'the bare fields change away from every slab and every tuft', int((bare_c & ~by).sum()))
    step_off = {'the bare fields': int((bare_d & ~by).sum()), 'the whole stills': int((whole_d & ~by).sum())}
    whole_in = lambda b: b[0] >= 0 and b[1] >= 0 and b[2] <= W and b[3] <= H
    over = differs(im['today', 'whole'], im['today', 'bare'])    # where a solid stands over the field
    # and where the knight stands: a box about the rider's place, for the choice of a small panel only; it proves nothing
    kx, ky = W / 2 + (f['rider']['x'] - view['x']) * px, H / 2 + (f['rider']['y'] - view['y']) * px
    over[max(int(ky + KNIGHT[1] * px), 0):max(int(ky + KNIGHT[3] * px), 0), max(int(kx + KNIGHT[0] * px), 0):max(int(kx + KNIGHT[2] * px), 0)] = True
    seen = []
    for tuft in tufts:
        b = box(tuft, GROW)
        if not whole_in(b): continue
        changed = int(bare_c[b[1]:b[3], b[0]:b[2]].sum())
        assert changed > 0, (window, 'a tuft is drawn the same in both stills', tuft)
        bx = box(tuft)
        x0, y0 = (bx[0] + bx[2]) // 2 - PART[0] // 2, (bx[1] + bx[3]) // 2 - PART[1] // 2
        seen.append({'kind': kind_of(tuft['frame']), 'frame': tuft['frame'].split('/')[-1], 'box_px': list(bx), 'px_that_change_about_it': changed,
                     'px_of_a_body_or_a_solid_in_its_small_part': int(over[max(y0, 0):y0 + PART[1], max(x0, 0):x0 + PART[0]].sum())})
    assert any(s['kind'] == 'stones' for s in seen) and any(s['kind'] == 'flowers' for s in seen), (window, 'no group of stones or no flower lies whole in the window')
    inside = ndi.binary_erosion(slabs['today'] & slabs['offer'], iterations=2)
    step = {who: round(fine_step(im[who, 'bare'], inside), 3) for who in ('today', 'offer')}
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': zoom, 'px_of_the_window_a_L': round(px, 2),
           'drawn_times_larger_than_cut': {'today': round(px / cuts['game'], 3), 'the offer': round(px / cuts['offer'], 3)},
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'a_change_is_more_than_of_255': LAID_STEP,
           'the_whole_stills_change_px': int(whole_c.sum()), 'the_bare_fields_change_px': int(bare_c.sum()), 'px_that_change_away_from_every_slab_and_tuft': 0,
           'px_one_step_off_away_from_every_slab_and_tuft': step_off,
           'slab_px_as_drawn': {who: int(slabs[who].sum()) for who in slabs}, 'slab_px_further_than_GROW_from_the_others': astray,
           'of_the_slabs_px_today_those_that_differ_parts_of_100': round(100 * int((bare_c & slabs['today']).sum()) / int(slabs['today'].sum()), 1),
           'tufts_whole_in_the_window': {k: sum(1 for s in seen if s['kind'] == k) for k in ('stones', 'flowers')}, 'of_them_drawn_changed': len(seen),
           'the_fine_step_over_the_slabs_px_of_255': step, 'the_fine_step_the_offer_of_today': round(step['offer'] / step['today'], 3), 'px_the_fine_step_is_read_on': int(inside.sum()),
           'tufts': seen, 'stills': {who: {k: {'file': s[k]['file'], 'sha256': s[k]['sha256']} for k in ('whole', 'bare', 'earth')} for who, s in (('today', t), ('offer', o))}}
    pics = {who: Image.open(os.path.join(ROOT, s['whole']['file'])).convert('RGB') for who, s in (('today', t), ('offer', o))}
    return got, pics, bare_c, slabs['today'] | slabs['offer'], (ft, fo)


def main():
    dir_today, dir_offer, dir_memory, main_said = sys.argv[1:5]
    dry = os.environ.get('SHEET_DRY') == '1'
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    fault = ' '.join(open(FAULTS).read().split()) if os.path.exists(FAULTS) else 'DRY: no list yet.'
    dirs = {'today': dir_today, 'offer': dir_offer}
    trees = {w: open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for w, d in dirs.items()}
    assert trees['today'] == trees['offer'], 'the two rides are not of one tree'
    tree = trees['today']
    moved = []
    if not dry:
        # the stills' tree is this one, or one from which nothing differs but what no still reads: this script and its faults
        moved = []
        if tree != here:
            told = p25.git('diff', '--name-only', tree, here)
            assert told.returncode == 0, ('the two trees could not be set side by side by git', told.stderr)
            moved = told.stdout.split('\n')
        moved = [m for m in moved if m.strip()]
        assert all(m in NO_STILL_READS for m in moved), ('the stills are of another tree than this script runs on', tree, here, moved)
        assert p25.git('status', '--porcelain', '--', 'src', 'tests', 'assets-src', 'pipeline', 'public').stdout.strip() == '', 'the tree is not as committed'
    offer = json.load(open(os.path.join(ROOT, dir_offer, 'FACTS.json')))['offer']
    cut = json.load(open(os.path.join(ROOT, offer['folder'], 'offer.json')))
    assert cut['made'].startswith('python3 assets-src/floor-la1/offer_start.py') and cut['the_datas_start_of_the_view'] == start and cut['frames_added'] == 0
    for name, row in cut['frames'].items():
        a = np.asarray(Image.open(os.path.join(ROOT, offer['folder'], row['file'])).convert('RGBA'))
        assert hashlib.sha256(a.tobytes()).hexdigest() == row['sha256_of_the_px'], (name, 'the offer\'s file is not the one its facts name')
    cuts = {'game': cut['px_a_L_of_the_game'], 'offer': cut['px_a_L_of_the_offer']}
    mem = json.load(open(os.path.join(ROOT, dir_memory, 'MEMORY.json')))
    assert mem['todayIsTheLedgers'] is True, 'the pack of this tree\'s files does not weigh what public/ weighs: today here is not the ledger\'s today'
    assert mem['today']['faults'] == [] and mem['offer']['faults'] == [], 'the ledger\'s own measure names a fault'
    assert mem['offer']['folder'].startswith(dir_memory) and offer['pack'] in mem['made'], 'the measure is of another pack than the stills were entered with'
    numbers = {'made': 'python3 assets-src/floor-la1/proof_start.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'dry': dry,
               'px_a_L_of_the_cut': cuts, 'the_offer': {k: cut[k] for k in ('made', 'proved', 'carried_by_the_ratio', 'frames_added', 'not_cut', 'kinds', 'all', 'fit')}, 'picture_memory': mem,
               'no_take_and_no_file_the_game_loads': True, 'views': {}, 'pages': [], 'fault': fault}
    rows = {}
    for w in WINDOWS:
        rows[w] = one(dirs, w, start, cuts)
        numbers['views'][w] = rows[w][0]
    f0 = rows['ipad'][4][0]
    numbers['the_stills_made_by'] = {'today': rows['ipad'][4][0]['made'], 'the offer': rows['ipad'][4][1]['made']}
    numbers['seed'] = f0['seed']

    mb = lambda b: f'{b / 1e6:.1f}'
    al, fit, t, o = cut['all'], cut['fit'], mem['today'], mem['offer']
    sheets = lambda r: ', '.join(f"{s['width']}x{s['height']}" for s in r['theLandsBaseSheets'])
    more = mem['more']['peakBytes']
    cost = (f"MEASURED BY THE KIT'S OWN LEDGER, READING ONLY (measure and playedJudged of src/app/doorways/picture-memory.mjs, with the sheets' table of what a level loads made anew for each pack; tests/world/floors/dev/start-memory.mjs; no file of public/ and no ledger written): "
            f"THE PEAK, the ledger's heaviest moment (with {t['theHeaviestLand']['land']} by its heaviest level {t['theHeaviestLand']['level']}): TODAY {t['peakMb']} MB of {t['dangerMb']} MB; BY THE OFFER {o['peakMb']} MB: {abs(more):,} B {'LESS, NOT MORE' if more < 0 else 'MORE'} (each figure in MB is rounded by the ledger's own rule). "
            f"WHY: the frames' own sum grows by {mb(al['bytes_of_the_offer'] - al['bytes_of_the_game'])} MB ({al['bytes_of_the_game']:,} B today, {al['bytes_of_the_offer']:,} B by the offer, the kept boxes at 4 bytes a px), but a sheet is counted whole and the game's packer lays the land's base sheets anew: "
            f"{sheets(t)} today, {sheets(o)} by the offer. The sheets had room, and a lay is not a sum. NOT TO BE COUNTED ON: another lay of the same frames can take about the frames' own sum more, so count {mb(al['bytes_of_the_offer'] - al['bytes_of_the_game'])} MB at the worst. "
            f"THE PLAYED ROW (the {t['played']['window']} judged against the tripwire of {t['played']['tripwireMb']:.0f} MB): today {t['played']['mb']} MB, by the offer {o['played']['mb']} MB; the {mb(t['played']['besideItsLandBytes'])} MB the ride held beside its land is the kit's record as it stands, NOT PLAYED ANEW with the offer (the offer touches the land's sheets alone). "
            f"The pack of this tree's files weighs what public/ weighs ({mem['theLedgerOfPublic']['peakMb']} MB, {mem['theLedgerOfPublic']['pictures']} pictures: the ledger's own today). The lead's figure of 288.2 MB is of a pack this tree does not hold: the offer's difference is the same beside either.")

    def said(w):
        r = rows[w][0]
        d = r['drawn_times_larger_than_cut']
        return (f"{WINDOWS[w]}, tick {r['tick']}, {r['px_of_the_window_a_L']} px of the window a L: today's cut is drawn {d['today']} times its own px, the offer's {d['the offer']}. The two whole stills change in {r['the_whole_stills_change_px']:,} px, the two bare fields in {r['the_bare_fields_change_px']:,}, "
                f"the first all among the second, and none of the second further than {GROW} px from a slab as drawn or a tuft's box; away from them {r['px_one_step_off_away_from_every_slab_and_tuft']['the bare fields']:,} px of the bare field and {r['px_one_step_off_away_from_every_slab_and_tuft']['the whole stills']:,} of the whole still come out one step of 255 off and none more. No slab px of either lies further than {GROW} px from the other's (no place and no size moves). "
                f"{r['tufts_whole_in_the_window']['stones']} groups of stones and {r['tufts_whole_in_the_window']['flowers']} flowers lie whole in the window and every one is drawn changed; of the slabs' px as drawn today {r['of_the_slabs_px_today_those_that_differ_parts_of_100']} in 100 change. "
                f"THE FINE STEP over the slabs' own px (the mean step of the light between neighbouring px, of 255): today {r['the_fine_step_over_the_slabs_px_of_255']['today']}, by the offer {r['the_fine_step_over_the_slabs_px_of_255']['offer']}, {r['the_fine_step_the_offer_of_today']} times today's.")

    kinds = '; '.join(f"{k} {v['frames']}" for k, v in cut['kinds'].items())
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING, THE SMALL STONES AND THE FLOWERS CUT FOR THE CLOSER START, AN OFFER: the field of the Walled Courtyard (LA1.3) as drawn today beside the same field with those three kinds cut larger. "
         f"The game cuts every picture of the floor at {cuts['game']:.2f} px a L, the sharpest window with the whole field in view; the data starts the field at {start} of that view, so at the start every one is drawn larger than it was cut. "
         "Blind reading 3 said of two pictures at the closer start that the ground's pictures look soft and larger. The lead's order of Dec 7, 2026, 1:35 AM MT: \"Bring ONE sheet: paving, stones and flowers as drawn today beside the cut for the start, "
         "iPad and upright phone at the closer start at true size, with the cost in picture memory at the heaviest moment measured by the check of the kit builder or named NOT MEASURED; the solids and the wear are not cut anew.\" "
         f"THE OFFER cuts the same {al['frames']} frames ({kinds}) from the same takes by the game's own sums at {cuts['offer']:.2f} px a L, the game's over the data's start. THE QUESTION: is what the eye gains at the start worth the cut? "
         "NOTHING OF THE OFFER IS IN THE GAME. The grass, the worn earth, the pillars and the walls are today's in both."),
        ('THE COST IN PICTURE MEMORY AT THE HEAVIEST MOMENT', cost),
        ('THE MARGINS', f"THE TWO LARGE PANELS are one part of the whole still, {PANEL['ipad'][0]} by {PANEL['ipad'][1]} px at 100 percent, the still's own px, not scaled: the part in which the two stills change most that holds a group of stones and a flower whole with no body and no pillar over them (the two whole stills side by side pass the limit of a page's bytes). "
         f"THE SMALL PANELS are three parts of it, each {PART[0]} by {PART[1]} px of the still drawn at {ZOOM}00 percent (each px {ZOOM} times each way, nearest px, nothing smoothed). THE TICKS OVER A LARGE PANEL stand at the left and the right edge of each small part: "
         + ', '.join(f"{INK_WORD[k]} {KIND_WORD[k].lower()}" for k in INKS) + "; each small panel's label names its rows of the large panel."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE FLOWERS, THE STONES, THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT FROM TAKES, generated; the takes' bytes are untouched (assets-src/floor-la1/make.py; the offer: offer_start.py, by make.py's own functions). The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
         + f". Takes made and in use: {TAKES}. For this sheet: 0 takes made, 0 kept. BY CODE: where each picture lies and its sides in L (src/world/floors/). The knight is of another part."),
        ('THE OFFER\'S CUT, PROVED BY ITS OWN SCRIPT (offer_start.py)', f"{cut['proved'][0].upper() + cut['proved'][1:]} (asserted), so the offer differs from the game's cut by its size alone, but for two things make.py and pieces.py name in px, carried here by the ratio: "
         + '; '.join(f"{k} {v}" for k, v in cut['carried_by_the_ratio'].items()) + ". The lots' pieces are not parted anew: each px of a larger group takes the piece of the game's own parting at its place, so a lot is the same slabs. No frame is added and none renamed. "
         f"THE FIT, AND WHAT IT COSTS THIS SHEET: the lay draws each frame at the sides in L that src/world/floors/frames.json names for the game's cut; the offer's own box lies up to {fit['a side of a frame, in px of the offer']} px of the offer from that "
         f"({fit['a side, in parts of 100']} in 100 at the most), and one piece of a lot up to {fit['one piece of a lot from another, in px of the offer']} px from another ({fit['pairs_of_pieces_in_one_lot_read']} pairs read). So on the iPad the offer is drawn within that of its own px and not px for px: "
         "a cut-in, which makes frames.json anew with the frames, would be a little sharper than this sheet shows."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}{', DRY: not as committed' if dry else ', as committed'}{'' if tree == here or dry else '; between the two trees nothing differs but this script and its list of faults, which no still reads (asserted)'}. ONE RIDE, twice: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
         "(no committed replay; no stored ride was recorded), started at the data's start of the view; once entered with the pack of this tree's files (TODAY), once with the offer's pack (THE OFFER); both stills are of one tick, one view and one place of the rider (asserted). "
         f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: every still is the picture its FACTS name; TODAY and THE OFFER are not equal px for px, as the whole still and as the bare field (no body but the knight, no solid). A CHANGE is a px that differs by more than 1 of 255: the offer's larger frames make the packer lay the land's sheets anew, and a px of a picture that is today's byte for byte (the grass, the wear, a pillar) is then read from another place of a sheet and can come out that one step off. Every px in which the whole stills change is one in which the bare fields change (one state); "
         f"every px in which the bare fields change lies by a slab as drawn (where the bare field is not the field with the paving left out, by more than {SEEN} of 255) or by a tuft's box as the game lays it, so the grass and the worn earth are today's; the slabs keep their place and size; every tuft is drawn changed; the two panels of every pair are not equal px for px. "
         + ' '.join(said(w) for w in WINDOWS)),
    ]
    first = legend[:4] + [('THE REST OF THE LEGEND STANDS ON PAGE 2', f"Which piece is a take and which is by script with each take's model, the offer's cut and its fit, the tree and the ride, and what this script proved and measured on the stills. 0 takes made for this sheet. The stills' tree: {tree} ({main_said}).")]
    second = [('THE FIRST PART OF THE LEGEND STANDS ON PAGE 1', "What a fresh eye would fault (my own list), what this is and its whole question, the cost in picture memory, and the margins: the ticks over a large panel stand at the left and the right edge of each small part, "
               + ', '.join(f"{INK_WORD[k]} {KIND_WORD[k].lower()}" for k in INKS) + f". The cost in a line: the peak {t['peakMb']} MB today, {o['peakMb']} MB by the offer, of {t['dangerMb']} MB (the kit's ledger, reading only); the frames' own sum {mb(al['bytes_of_the_offer'] - al['bytes_of_the_game'])} MB more.")] + legend[4:]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game."
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'start-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    name = f"Dusk Knight - Working - The paving, the stones and the flowers cut for the closer start, an offer beside today, LA1.3, the iPad and the upright phone at the closer start, {main_said}" + (' DRY' if dry else '')
    for old in os.listdir(p35.OUT):
        if 'cut for the closer start' in old: os.remove(os.path.join(p35.OUT, old))
    numbers['the_panels'] = {}
    for n, w in enumerate(WINDOWS):
        r, pics, bare_d, slab, _ = rows[w]
        W, H = pics['today'].size
        pw, ph = min(PANEL[w][0], W), min(PANEL[w][1], H)
        # the part in which the two stills change most that holds a group of stones and a flower whole, no body and no solid over either
        s = sums(bare_d)
        xs, ys = np.arange(0, W - pw + 1, STEP), np.arange(0, H - ph + 1, STEP)
        got = s[np.ix_(ys + ph, xs + pw)] - s[np.ix_(ys, xs + pw)] - s[np.ix_(ys + ph, xs)] + s[np.ix_(ys, xs)]
        holds = np.ones(got.shape, dtype=bool)
        for kind in ('stones', 'flowers'):
            any_ = np.zeros(got.shape, dtype=bool)
            for tuft in r['tufts']:
                if tuft['kind'] != kind or tuft['px_of_a_body_or_a_solid_in_its_small_part']: continue
                b = tuft['box_px']
                cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
                any_ |= ((xs[None, :] <= cx - PART[0] // 2) & (xs[None, :] + pw >= cx + PART[0] // 2) & (ys[:, None] <= cy - PART[1] // 2) & (ys[:, None] + ph >= cy + PART[1] // 2))
            holds &= any_
        assert holds.any(), (w, 'no part of the still holds a group of stones and a flower whole with no body over them')
        j, i = np.unravel_index(int(np.argmax(np.where(holds, got, -1))), got.shape)
        X, Y = int(xs[i]), int(ys[j])
        big = (X, Y, X + pw, Y + ph)
        a, b = pics['today'].crop(big), pics['offer'].crop(big)
        assert not np.array_equal(np.asarray(a), np.asarray(b)), (w, 'the two large panels are equal')
        # the three small parts, inside the large one
        parts = {}
        px_, py_, _ = most(sums(bare_d & slab), PART[0], PART[1], X, Y, X + pw - PART[0], Y + ph - PART[1])
        parts['paving'] = (px_, py_)
        for kind in ('stones', 'flowers'):
            best = None
            for tuft in r['tufts']:
                if tuft['kind'] != kind or tuft['px_of_a_body_or_a_solid_in_its_small_part']: continue
                bx = tuft['box_px']
                x0, y0 = (bx[0] + bx[2]) // 2 - PART[0] // 2, (bx[1] + bx[3]) // 2 - PART[1] // 2
                if x0 < X or y0 < Y or x0 + PART[0] > X + pw or y0 + PART[1] > Y + ph: continue
                if best is None or tuft['px_that_change_about_it'] > best[2]: best = (x0, y0, tuft['px_that_change_about_it'], tuft['frame'])
            parts[kind] = best[:2]
            numbers['the_panels'].setdefault(w, {})[kind] = best[3]
        ticks = [([x0 - X, x0 - X + PART[0] - 1], INKS[k], False) for k, (x0, y0) in parts.items()]
        d = r['drawn_times_larger_than_cut']
        small = {'today': [], 'offer': []}
        for k, (x0, y0) in parts.items():
            for who in small:
                c = pics[who].crop((x0, y0, x0 + PART[0], y0 + PART[1]))
                small[who].append((k, x0, y0, c))
            assert not np.array_equal(np.asarray(small['today'][-1][3]), np.asarray(small['offer'][-1][3])), (w, k, 'the two small panels are equal')
        word = {'today': f"TODAY, the game's cut ({cuts['game']:.2f} px a L) drawn {d['today']} times its own px", 'offer': f"THE OFFER, not in the game, the cut for the start ({cuts['offer']:.2f} px a L) drawn {d['the offer']} times its own px"}
        grown = lambda c: c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)
        blocks = [(f"{WINDOWS[w]}, THE CLOSER START (the data's start of the view, {start}): {r['px_of_the_window_a_L']} px of the window a L",
                   [[(f"{word['today']}: 100 percent, columns {X} to {X + pw} and rows {Y} to {Y + ph} of the whole still", a, ticks),
                     (f"{word['offer']}: 100 percent, the same part", b, ticks)],
                    [(f"TODAY, {KIND_WORD[k]}: {ZOOM}00 percent, columns {x0 - X} to {x0 - X + PART[0]}, rows {y0 - Y} to {y0 - Y + PART[1]} of the large panel", grown(c), []) for k, x0, y0, c in small['today']],
                    [(f"THE OFFER, {KIND_WORD[k]}: {ZOOM}00 percent, the same part", grown(c), []) for k, x0, y0, c in small['offer']]])]
        title = f"{name}, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}"
        p35.page(title, under, first if n == 0 else second, blocks, title, numbers)
        numbers['the_panels'][w].update({'large': list(big), 'small': {k: [x0, y0, x0 + PART[0], y0 + PART[1]] for k, (x0, y0) in parts.items()}})
    json.dump(numbers, open(os.path.join(p35.OUT, 'start-sheet.json'), 'w'), indent=1)
    print(cost)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
