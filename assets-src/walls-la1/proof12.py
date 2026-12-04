"""The thirteenth sheet: gems, pickups and the smallest body ON THE BRIDGE'S DECK (B), at 100 percent, the wide window and
the upright phone (the lead's mail of Dec 4, 2026, 11:07 AM MT, 2 (a): "a sheet that shows gems, a pickup and the
smallest body on B at 100 percent in the wide and the upright window, with your measure of whether a gem is read there
against the field's floor (if gems drown, a mix between A and B by the same script)").
  python3 assets-src/walls-la1/proof12.py <field> <deck> "<the tree, in words>"
The two folders are made by tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --bridge --along 6
--own-view --in 0,11 --wait 8 --things: <field> without --deck (the field's floor, as the game lays the Bridge today),
<deck> with --deck (look.ts, DECK: B). Each window is drawn at ONE tick as `in the game` (the level as it is) and as
`with things` (the same picture with stand-in gems of the three tiers and the four pickups laid by the dev page through
the game's own painters and the game's own pictures). This script changes no pixel of a still but the JPEG's own loss
(quality 92). It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the four stills (field and deck, with and without things) are not equal pixel for pixel, one to another, and hold
    one tick, one rider and the same bodies at the same places;
  - EACH STAND-IN IS READ BACK FROM THE DRAWN PICTURE, never from the state it was laid into: its px are the px that
    differ between `with things` and `in the game` within BOX_L of its place, the largest patch of them (a body
    beside it may turn a frame between the two stills); it stops if a thing holds under MIN_PX;
  - THE MEASURE, in CIE L*a*b* (D65): the ground about a thing is the `in the game` still's px in the box that are not
    the thing's. OUT = the share of the thing's px whose colour lies farther from the ground's mean colour than
    GROUND_PCT of a hundred of the ground's own px do (colours the ground about it does not hold); APART = the mean
    distance of the thing's px from the px they hide. The same on the field's floor and on the deck, the same things at
    the same places;
  - THE SMALLEST BODY: of the rules' bodies in the view the one of the least radius (FACTS.json, by the dev page's
    `thingsNow`); its px are the px equal on the field's still and the deck's within its box (it is drawn the same on
    both; the ground under it is not), the largest patch of them; OUT as for a gem, against each floor about it;
  - PAST THE RAIL (the fault (a) of the eleventh sheet: the deck's worn earth reached past the wall's line): on the
    upright phone's deck still the px past each rail's outer edge (the line and the pieces' own height, make.json)
    that are of the earth's or the paving's colour.
It writes proof/thirteenth-sheet.json beside the sheet, and the two whole deck stills with things as JPEG beside it."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
import proof11 as p11  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = ('wide', 'phoneUpright')
SHORT = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
BOX_L = 0.6          # half the side of the box about a thing, in L
DIFFER = 6           # of 255, a channel: over it a px of `with things` is the thing's
MIN_PX = 40          # a thing read back holds at least this many px
GROUND_PCT = 95      # of a hundred of the ground's px: a thing's px farther from the ground's mean is OUT of the ground's colours
BODY_BOX_L = (0.45, 0.7, 0.3)   # about a body's place: half its width, over it, under it, in L
EARTH = (40, 90)     # the earth's and the paving's colour: red over blue by the first, the lightest channel over the second
EDGE_PX = 3          # past a rail's outer edge by the pieces' own height, this many px on
DROWN_UNDER = 0.7    # a tier of gems DROWNS on the deck when its mean OUT there is under this (a PICK of this script: the field's least kind reads 0.75 to 0.8)
INSET_L = 0.5        # half the side of a small picture, in L
ZOOM = 2             # the small pictures of each kind, nearest px
KINDS = ('gem, tier 0', 'gem, tier 1', 'gem, tier 2', 'pickup')
FLOORS = ('field', 'deck')
NAMES = {'field': "THE FIELD'S FLOOR (the Bridge today)", 'deck': "THE DECK, B"}


def lab(rgb):
    c = rgb.astype(np.float64) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def read(folder, facts, window, kind):
    row = next(s for s in facts['stills'] if s['window'] == window and s['kind'] == kind)
    im = Image.open(os.path.join(folder, os.path.basename(row['file']))).convert('RGB')
    assert im.size == (row['width'], row['height'])
    return im, row


def out_of(thing_lab, ground_lab):
    mean = ground_lab.mean(axis=0)
    far = np.linalg.norm(ground_lab - mean, axis=1)
    edge = np.percentile(far, GROUND_PCT)
    mine = np.linalg.norm(thing_lab - mean, axis=1)
    return float((mine > edge).mean()), float(far.mean()), float(mine.mean())


def measure(win, stills):
    """stills: {floor: (with, base, row_with)}. Returns the numbers of the window and the boxes of each thing."""
    W, B, row = stills['deck']
    w, h = W.size
    v = row['view']
    ppl = w / v['w']
    px = lambda x: (x - (v['x'] - v['w'] / 2)) * ppl
    py = lambda y: (y - (v['y'] - v['h'] / 2)) * ppl
    laid = row['things']['laid']
    flaid = stills['field'][2]['things']['laid']
    assert laid == flaid, 'the things are not laid at the same places on the two floors'
    half = int(round(BOX_L * ppl))
    arr = {f: (np.asarray(s[0]).astype(np.int32), np.asarray(s[1]).astype(np.int32)) for f, s in stills.items()}
    labs = {f: (lab(a[0]), lab(a[1])) for f, a in arr.items()}
    things = [dict(kind=f"gem, tier {g['tier']}", x=g['x'], y=g['y']) for g in laid['gems']] + [dict(kind='pickup', what=p['kind'], x=p['x'], y=p['y']) for p in laid['pickups']]
    rows = []
    for t in things:
        cx, cy = int(round(px(t['x']))), int(round(py(t['y'])))
        if cx - half < 0 or cy - half < 0 or cx + half > w or cy + half > h: continue        # not whole in the window
        box = (slice(cy - half, cy + half), slice(cx - half, cx + half))
        r = {'kind': t['kind'], 'what': t.get('what'), 'at_L': [round(t['x'], 3), round(t['y'], 3)], 'at_px': [cx, cy]}
        for f in FLOORS:
            aw, ab = arr[f]
            m = (np.abs(aw[box] - ab[box]).max(axis=2) > DIFFER)
            lab_, n = ndimage.label(m)                     # the largest patch: a body near it that turned a frame between the two stills is not the thing
            assert n, (win, f, t)
            m = lab_ == (int(np.argmax(ndimage.sum(m, lab_, range(1, n + 1)))) + 1)
            assert m.sum() >= MIN_PX, (win, f, t, int(m.sum()))
            ys, xs = np.nonzero(m)
            lw, lb = labs[f][0][box], labs[f][1][box]
            share, spread, away = out_of(lw[m], lb[~m])
            apart = float(np.linalg.norm(lw[m] - lb[m], axis=1).mean())
            r[f] = {'px': int(m.sum()), 'box_px': [int(xs.min()) + cx - half, int(ys.min()) + cy - half, int(xs.max()) + cx - half + 1, int(ys.max()) + cy - half + 1],
                    'out': round(share, 3), 'apart': round(apart, 2), 'ground_spread': round(spread, 2), 'from_ground_mean': round(away, 2)}
        rows.append(r)
    # the smallest body of the rules in the view
    bodies = row['things']['rules']['bodies']
    fb = stills['field'][2]['things']['rules']['bodies']
    assert bodies == fb, 'the bodies do not stand at the same places on the two floors'
    least = min(b['radius'] for b in bodies)
    bw, bo, bu = (int(round(k * ppl)) for k in BODY_BOX_L)
    body_rows = []
    for b in bodies:
        if b['radius'] != least: continue
        cx, cy = int(round(px(b['x']))), int(round(py(b['y'])))
        if cx - bw < 0 or cy - bo < 0 or cx + bw > w or cy + bu > h: continue
        box = (slice(cy - bo, cy + bu), slice(cx - bw, cx + bw))
        same = (np.abs(arr['field'][1][box] - arr['deck'][1][box]).max(axis=2) <= 1)
        lab_, n = ndimage.label(same)
        if not n: continue
        sizes = ndimage.sum(same, lab_, range(1, n + 1))
        m = lab_ == (int(np.argmax(sizes)) + 1)
        if m.sum() < MIN_PX: continue
        r = {'kind': 'body', 'what': b['body'], 'radius_L': b['radius'], 'at_L': [round(b['x'], 3), round(b['y'], 3)], 'at_px': [cx, cy], 'px': int(m.sum())}
        for f in FLOORS:
            lb = labs[f][1][box]
            share, spread, away = out_of(lb[m], lb[~same])
            r[f] = {'out': round(share, 3), 'ground_spread': round(spread, 2), 'from_ground_mean': round(away, 2)}
        body_rows.append(r)
    assert body_rows, (win, 'no body of the least radius stands whole and alone in the window')
    table = {}
    for k in KINDS + ('body',):
        mine = [r for r in rows + body_rows if r['kind'] == k]
        assert mine, (win, k)
        table[k] = {'count': len(mine)}
        for f in FLOORS:
            outs = [r[f]['out'] for r in mine]
            table[k][f] = {'out_mean': round(float(np.mean(outs)), 3), 'out_least': round(float(min(outs)), 3), 'ground_spread': round(float(np.mean([r[f]['ground_spread'] for r in mine])), 2)}
            if k != 'body': table[k][f]['apart_mean'] = round(float(np.mean([r[f]['apart'] for r in mine])), 2)
    return {'window_px': [w, h], 'px_per_L': round(ppl, 3), 'tick': row['tick'], 'rider': row['rider'], 'view': v, 'least_radius_L': least, 'table': table, 'things': rows, 'bodies': body_rows,
            'sha256': {f: {'with things': stills[f][2]['sha256']} for f in FLOORS}}, px, py


def past_the_rail(still, row):
    """On a deck still that holds both rails: the px past each rail's outer edge of the earth's or the paving's colour."""
    a = np.asarray(still).astype(np.int32)
    h, w, _ = a.shape
    v = row['view']
    ppl = w / v['w']
    river, _ = p11.classes(a)
    rs = river.mean(axis=1)
    earth = ((a[..., 0] - a[..., 2]) > EARTH[0]) & (a.max(axis=2) > EARTH[1])
    up = (row['bounds']['y0'] - (v['y'] - v['h'] / 2)) * ppl
    low = (row['bounds']['y1'] - (v['y'] - v['h'] / 2)) * ppl
    assert 0 < up < h and 0 < low < h, 'the still does not hold both rails'
    # each rail's outer edge by the pieces' own height (make.json, rail.band, read back from the pieces), EDGE_PX on
    band = json.load(open(os.path.join(HERE, 'make.json')))['rail']['band']
    top = int(up - band['upper']['post_L'] * ppl) - EDGE_PX
    bottom = int(low + band['lower']['stone_L'] * ppl) + EDGE_PX
    assert top > 0 and bottom < h
    return {'upper': {'outer_edge_row_px': top, 'rows_past_it': top + 1, 'px': int((top + 1) * w), 'of_earth_or_paving': int(earth[:top + 1].sum()), 'river_share': round(float(river[:top + 1].mean()), 4)},
            'lower': {'outer_edge_row_px': bottom, 'rows_past_it': h - bottom, 'px': int((h - bottom) * w), 'of_earth_or_paving': int(earth[bottom:].sum()), 'river_share': round(float(river[bottom:].mean()), 4)},
            'on_the_deck_between_for_scale': {'of_earth_or_paving_share': round(float(earth[int(up) + 4:int(low) - 4].mean()), 3)}}


def main():
    field_dir, deck_dir, tree_words = sys.argv[1:4]
    facts = {'field': json.load(open(os.path.join(field_dir, 'FACTS.json'))), 'deck': json.load(open(os.path.join(deck_dir, 'FACTS.json')))}
    dirs = {'field': field_dir, 'deck': deck_dir}
    assert facts['field']['tree'] == facts['deck']['tree']
    look = open(os.path.join(p5.ROOT, 'src', 'world', 'floors', 'look.ts')).read()
    numbers = {'made': 'python3 assets-src/walls-la1/proof12.py', 'tree': facts['deck']['tree'], 'tree_words': tree_words, 'browser': facts['deck']['browser'], 'drawing': facts['deck']['drawing'],
               'stills_made': {f: facts[f]['made'] for f in FLOORS}, 'pick': {'BOX_L': BOX_L, 'DIFFER': DIFFER, 'MIN_PX': MIN_PX, 'GROUND_PCT': GROUND_PCT}, 'windows': {}}
    pics, maps = {}, {}
    for win in WINDOWS:
        stills = {}
        for f in FLOORS:
            W, rw = read(dirs[f], facts[f], win, 'with things')
            B, rb = read(dirs[f], facts[f], win, 'in the game')
            assert rw['tick'] == rb['tick'] and rw['rider'] == rb['rider'] and bool(rw.get('deck')) == (f == 'deck')
            assert p7.differ(W, B).any(), f'{win}, {f}: the still with things and the still without are equal pixel for pixel'
            stills[f] = (W, B, rw)
        assert stills['field'][2]['tick'] == stills['deck'][2]['tick'] and stills['field'][2]['rider'] == stills['deck'][2]['rider']
        assert p7.differ(stills['field'][0], stills['deck'][0]).any() and p7.differ(stills['field'][1], stills['deck'][1]).any()
        numbers['windows'][win], px, py = measure(win, stills)
        numbers['level'], numbers['seed'] = stills['deck'][2]['level'], stills['deck'][2]['seed']
        pics[win], maps[win] = stills, (px, py)
    numbers['past_the_rail'] = past_the_rail(pics['phoneUpright']['deck'][1], pics['phoneUpright']['deck'][2])
    for side in ('upper', 'lower'): assert numbers['past_the_rail'][side]['of_earth_or_paving'] == 0, numbers['past_the_rail']
    N = numbers['windows']

    def says(win):
        t = N[win]['table']
        return '; '.join(f"{k} ({t[k]['count']}): field {100 * t[k]['field']['out_mean']:.0f} (least {100 * t[k]['field']['out_least']:.0f}), deck {100 * t[k]['deck']['out_mean']:.0f} (least {100 * t[k]['deck']['out_least']:.0f})" for k in KINDS + ('body',))

    def spread(win):
        t = N[win]['table']
        return f"{np.mean([t[k]['field']['ground_spread'] for k in KINDS]):.1f} on the field, {np.mean([t[k]['deck']['ground_spread'] for k in KINDS]):.1f} on the deck"
    worst = {k: min(N[w]['table'][k]['deck']['out_least'] for w in WINDOWS) for k in KINDS + ('body',)}
    worst_f = {k: min(N[w]['table'][k]['field']['out_least'] for w in WINDOWS) for k in KINDS + ('body',)}
    numbers['least_out'] = {'deck': worst, 'field': worst_f}
    pr = numbers['past_the_rail']
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO TAKE and no new picture: the deck is the kept floor's own paving (the working picture of the floor, generated, model gpt_image_2_6_sunburst) laid denser by script "
         "(src/world/floors/look.ts, DECK; layout.ts), B by the lead's ruling of Dec 4, 2026, 11:07 AM MT, as the working look. The gems, the pickups and the bodies are the game's own kept pictures, drawn by the game's own painters."),
        ('THE MEASURE: IS A GEM READ ON THE DECK AGAINST THE FIELD\'S FLOOR', f"OUT = of a thing's own px (read back from the drawn picture: the px that differ from the same picture without it), the share whose colour lies farther from the mean colour of the ground "
         f"about it (a box of {2 * BOX_L} L) than {GROUND_PCT} of a hundred of that ground's own px do: colours the ground about it does not hold; in CIE L*a*b*. The same things at the same places, one tick, on the two floors. "
         f"OUT in parts of a hundred, the mean of the kind and its least one. WIDE WINDOW: {says('wide')}. UPRIGHT PHONE: {says('phoneUpright')}. "
         f"The ground's own spread about the things (the mean distance of its px from their mean): wide {spread('wide')}; upright {spread('phoneUpright')}."),
        ('WHAT THE MEASURE SAYS, AND MY EYE', "(filled by the script from the numbers)"),
        ('THE SLABS CUT BY OTHER GROUPS\' SLABS (2 (b)) AND THE GROUPS THAT RECUR (2 (c))', "(b) NAMED AS IT IS, not mended: a later group already lies whole over its own worn earth (the earth under each group dims the slabs laid before it); "
         "laying each group on a bed of its own was tried on the layout off the game and gave no gain an eye sees, so nothing was added. (c) MIRRORED BY THE SCRIPT, NOT TURNED: about half of the deck's groups are laid mirrored "
         "(tests/world/floors/floor.test.ts, \"mirrors about half, turns none\"); none is turned, since each kept group shows its slabs' side faces on its two lower edges and a turn would light them from another side. The six groups still recur in sight."),
        ('PAST THE RAIL (the fault (a) of the eleventh sheet: the deck\'s worn earth reached past the wall\'s line)', f"MENDED BY SCRIPT: past a Bridge's rail the river lies over the floor (walls.ts, 1r) and the wall's pictures are whole (alpha 255, make.py, WHOLE). "
         f"MEASURED on the upright phone's deck still, which holds both rails: past the upper rail's outer edge (row {pr['upper']['outer_edge_row_px']}) {pr['upper']['of_earth_or_paving']} of {pr['upper']['px']} px are of the earth's or the paving's colour; "
         f"past the lower's (row {pr['lower']['outer_edge_row_px']}) {pr['lower']['of_earth_or_paving']} of {pr['lower']['px']}; on the deck between, {100 * pr['on_the_deck_between_for_scale']['of_earth_or_paving_share']:.0f} of a hundred are. "
         "Through the gates' bars it is not measured."),
        ('THE TREE AND THE PROOF', f"{numbers['tree']} ({tree_words}). The floors' dev page (tests/world/floors/dev/walls.html), {numbers['level']}, seed {numbers['seed']}, tick {N['wide']['tick']}, the page's own rider, NO COMMITTED REPLAY. "
         "The page hands the ground the legal ground itself (--deck): IN THE REAL GAME THE DECK DOES NOT SHOW YET, the scene's ground item carries no bounds (entered in kit/REQUESTS.md for the round after the trial). "
         "The gems and the pickups are STAND-INS laid by the page at places the rules did not choose; each is read back from the drawn picture."),
        ('THE MARGINS', "the ticks on each panel: the rows the stand-in gems and the pickups were laid on, by the still's own FACTS.json and the window's own px to 1 L. Each panel is a crop of its still at 100 percent, not scaled; "
         f"the row of small pictures is at {ZOOM}00 percent, nearest px. The two whole deck stills are mailed beside the sheet."),
        ('A FRESH EYE WOULD FAULT', "(filled by the script)"),
    ]
    t = N['wide']['table']
    u = N['phoneUpright']['table']
    def mean_of(k, f): return float(np.mean([N[w]['table'][k][f]['out_mean'] for w in WINDOWS]))
    gem_loss = {k: mean_of(k, 'field') - mean_of(k, 'deck') for k in KINDS[:3]}
    body_drop = mean_of('body', 'field') - mean_of('body', 'deck')
    pick_drop = mean_of('pickup', 'field') - mean_of('pickup', 'deck')
    numbers['reading'] = {'gems_out_field_less_deck_mean': {k: round(v, 3) for k, v in gem_loss.items()}, 'gems_out_mean_on_the_deck': {k: round(mean_of(k, 'deck'), 3) for k in KINDS[:3]},
                          'body_out_field_less_deck_mean': round(body_drop, 3), 'pickup_out_field_less_deck_mean': round(pick_drop, 3), 'drown_under': DROWN_UNDER}
    drown = any(mean_of(k, 'deck') < DROWN_UNDER for k in KINDS[:3])
    numbers['reading']['a_tier_of_gems_drowns'] = bool(drown)
    legend[2] = (legend[2][0],
                 f"BY THE MEASURE THE GEMS {'DROWN' if drown else 'DO NOT DROWN'} ON B (my line for drowning, a PICK of this script: a tier whose mean OUT on the deck is under {100 * DROWN_UNDER:.0f}): in the mean of the two windows the tiers 0, 1, 2 hold "
                 + ', '.join(f"{100 * mean_of(k, 'deck'):.0f}" for k in KINDS[:3]) + " parts of a hundred of their px out of the deck's colours, " + ', '.join(f"{100 * gem_loss[k]:.0f}" for k in KINDS[:3]) + " fewer than on the field; the least single gem on the deck "
                 + ', '.join(f"{100 * worst[k]:.0f}" for k in KINDS[:3]) + ", on the field " + ', '.join(f"{100 * worst_f[k]:.0f}" for k in KINDS[:3]) + ". "
                 f"THE PICKUPS LOSE MORE: {100 * pick_drop:.0f} parts fewer than on the field in the mean; each on the field and on the deck, the wide window: " + '; '.join(f"{r['what']} {100 * r['field']['out']:.0f} and {100 * r['deck']['out']:.0f}" for r in N['wide']['things'] if r['kind'] == 'pickup') + ". "
                 f"THE SMALLEST BODY ({N['wide']['bodies'][0]['what']}, radius {N['wide']['least_radius_L']} L) LOSES {100 * body_drop:.0f} parts, its least one {100 * worst['body']:.0f} on the deck against {100 * worst_f['body']:.0f} on the field. "
                 "MY EYE, at 100 percent: the three gems read on B, the blue one of tier 0 as well as on grass (blue on tan), the green one better than on grass; the phial reads; the keg reads by its dark shape though the measure, which counts colour alone, puts it low; THE HORN AND THE FOOD ARE TAN AND BROWN ON TAN AND BROWN and are found later than on grass; "
                 "THE SMALLEST BODY, grey and brown, is the one that loses most to the eye too: on B it stands among slabs of its own size and light. MY PICK: B stays as the working look and NO MIX is made for the gems; the body's and the horn's reading goes to Brandon's eye at the play review, "
                 "and if it fails there the mend is the deck's earth darker under the slabs or a rim on the body, not fewer slabs. The measure counts colour alone, not shape, rim or motion: a thing that moves is found sooner than its still says.")
    legend[-1] = (legend[-1][0], "(1) B is busy: slabs of a body's size everywhere, so small grey and brown things (the smallest body, the horn, the food) are found later than on grass. (2) Slabs are cut by other groups' slabs; the six groups recur, mirrored or not, and the eye finds the rows they stand in. "
                  "(3) More tan than any other floor of land 1: the deck reads as dry earth with paving, not as a stone bridge; no kerb, no line along the way, no wheel ruts. (4) The stand-in gems lie in rows no play lays them in. "
                  "(5) At graphics_quality medium and low the word thins the deck to a half and a quarter, not shown here. (6) Not of the deck: a ruin's wall stands on it as on the field.")
    pad, margin = 28, 150
    W = pad + margin + 1920 + pad
    text_w = W - 2 * pad
    panels = []
    for win in WINDOWS:
        px, py = maps[win]
        row = pics[win]['deck'][2]
        ys = sorted({round(py(g['y'])) for g in row['things']['laid']['gems']}) + [round(py(row['things']['laid']['pickups'][0]['y']))]
        w, h = pics[win]['deck'][0].size
        y0, y1 = max(0, int(ys[0] - 0.9 * N[win]['px_per_L'])), min(h, int(ys[-1] + 0.9 * N[win]['px_per_L']))
        panels.append((win, ys, y0, y1))
    # heights
    wide, up = panels
    f_rows = (int(wide[1][2] - 0.8 * 80), wide[3])                 # the field, wide: its two lower rows of gems and the pickups
    up_h = up[3] - up[2]
    cell = 2 * int(INSET_L * 80) * ZOOM
    stack = 60 + (wide[3] - wide[2]) + 16 + 60 + (f_rows[1] - f_rows[0]) + 16 + 60 + up_h + 16 + 60 + cell + 40
    title = "Dusk Knight: land 1, THIRTEENTH SHEET: GEMS, PICKUPS AND THE SMALLEST BODY ON THE BRIDGE'S DECK (B), the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No take: the kept floor's paving laid denser by script. The floors' dev page; in the real game the deck does not show yet."
    sheet = Image.new('RGB', (W, pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + stack + 80 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)
    y = p7.lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin

    def panel(win, floor, box, ys, x, y, label):
        d.text((x, y), label, font=font(19, True), fill=INK)
        d.text((x, y + 28), f"at 100% its columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}; tick {N[win]['tick']}", font=font(16), fill=DIM)
        im = pics[win][floor][0].crop(box)
        sheet.paste(im, (x, y + 58))
        marks = [(r, 'a row of gems' if i < len(ys) - 1 else 'the pickups', INK) for i, r in enumerate(ys) if box[1] <= r < box[3]]
        p7.ticks(d, x, y + 58 - box[1], marks, size=14)
        return y + 58 + im.height + 16

    y = panel('wide', 'deck', (0, wide[2], 1920, wide[3]), wide[1], x, y, f"THE DECK, B: THE WIDE WINDOW, 1920x1080, with the stand-in gems of tiers 0, 1, 2 (blue, purple, green), the four pickups and the level's own bodies")
    y = panel('wide', 'field', (0, f_rows[0], 1920, f_rows[1]), wide[1], x, y, "THE FIELD'S FLOOR, the same tick and the same things: THE WIDE WINDOW, its two lower rows of gems and the pickups")
    # the upright phone: the deck, and beside it the field's left part
    uw = pics['phoneUpright']['deck'][0].width
    fw = 1920 - uw - margin - 10
    y_next = panel('phoneUpright', 'deck', (0, up[2], uw, up[3]), up[1], x, y, "THE DECK, B: THE UPRIGHT PHONE, 1179x2556")
    f_y0 = int(up[1][2] - 0.9 * N['phoneUpright']['px_per_L'])
    panel('phoneUpright', 'field', (0, f_y0, fw, up[3]), up[1], x + uw + margin + 10, y + (f_y0 - up[2]), "THE FIELD'S FLOOR: THE UPRIGHT PHONE")
    y = y_next
    # the small pictures: one of each kind, the field and the deck, from the wide window
    d.text((x, y), f"ONE OF EACH KIND AT {ZOOM}00 PERCENT (nearest px), the wide window: on the field's floor, then on the deck; under each its OUT in parts of a hundred", font=font(19, True), fill=INK); y += 34
    cx = x
    half = int(INSET_L * 80)
    for k in KINDS + ('body',):
        pool = N['wide']['things'] if k != 'body' else N['wide']['bodies']
        mine = [r for r in pool if r['kind'] == k]
        r = min(mine, key=lambda r: r['deck']['out'])            # the least one of the kind on the deck
        bx, by = r['at_px']
        if k == 'body': by -= int(0.2 * 80)
        for f in FLOORS:
            im = pics['wide'][f][0].crop((bx - half, by - half, bx + half, by + half)).resize((2 * half * ZOOM, 2 * half * ZOOM), Image.NEAREST)
            sheet.paste(im, (cx, y))
            d.text((cx, y + im.height + 4), f"{k if k != 'pickup' else r['what']}, {'field' if f == 'field' else 'deck'}: {100 * r[f]['out']:.0f}", font=font(14), fill=INK if f == 'deck' else DIM)
            cx += im.width + 6
        cx += 10
    y += cell + 36
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    whole = []
    for win in WINDOWS:
        im = pics[win]['deck'][0]
        name = f"Dusk Knight - the Bridge's deck B with gems, pickups and bodies, {SHORT[win]} - {im.width}x{im.height}.jpg"
        path = os.path.join(p7.OUT, name)
        im.save(path, 'JPEG', quality=p7.QUALITY)
        assert os.path.getsize(path) < p7.LIMIT_B, (name, os.path.getsize(path))
        whole.append({'file': name, 'bytes': os.path.getsize(path)})
    numbers['whole_stills'] = whole
    made = p7.save(sheet, "Dusk Knight - land 1 thirteenth sheet, gems and bodies on the Bridge's deck", numbers, 'thirteenth-sheet.json')
    print(json.dumps({'tables': {w: N[w]['table'] for w in WINDOWS}, 'reading': numbers['reading'], 'least_out': numbers['least_out'], 'past': pr, 'whole': whole, 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
