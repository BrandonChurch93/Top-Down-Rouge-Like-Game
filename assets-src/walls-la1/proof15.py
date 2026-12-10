"""The sixteenth sheet: THE BRIDGE'S DECK, B AS IT IS BESIDE ITS TWO MENDS BY SCRIPT (the lead's ruling of Dec 4, 2026,
1:01 PM MT: "ONE SHEET, nothing cut, before the deck shows in the game ...: B as it is beside your two mends by script,
on the same tick and things (the deck's earth darker under the slabs; the slabs' joints and faces quieter, the same
laying), wide and upright at 100 percent, each with your OUT measure for the smallest body, the horn and the keg beside
the field's; I pick from it. No new take.").
  python3 assets-src/walls-la1/proof15.py <field> <b> <m1> <m2> <m12> "<the tree, in words>"
The five folders are made by tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --bridge --along 6
--own-view --in 0,11 --wait 8 --things --feet --packed, each at ONE tick as `in the game` and as `with things`:
  <field>  without --deck: the field's floor, as the game lays the Bridge today;
  <b>      --deck: B as it is (look.ts, DECK);
  <m1>     --deck --earth <share>: the worn earth under each group of paving multiplied by that grey (the dev page);
  <m2>     --deck --quiet: the six paving pieces drawn half the way to their own middle colour (floor-la1/quiet.py);
  <m12>    --deck --earth <share> --quiet: the two mends together.
No file of the game is changed by a mend: both are stand-ins of the dev tools. This script changes no pixel of a still
but the JPEG's own loss (quality 92). It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the ten stills are not equal pixel for pixel, one to another (floor against floor, with things against without),
    and hold one tick, one rider, the same bodies and the same things at the same places;
  - WHAT EACH MEND IS, read from the stills: of the px that differ between B and M1, the share that is darker on M1
    and the mean luminance on each; between B and M2, the spread of the luminance (the 5th to the 95th of a hundred) of
    those px on each. It stops if M1 is not darker or M2 is not narrower;
  - EACH STAND-IN IS READ BACK FROM THE DRAWN PICTURE (proof12.py's way): its px are the px that differ between `with
    things` and `in the game` within BOX_L of its place, the largest patch of them;
  - THE SMALLEST BODY: of the rules' bodies in the view those of the least radius; a body's px are the px equal on all
    five floors' stills within its box (it is drawn the same on all; the ground under it is not), the largest patch;
  - THE MEASURE, proof12.py's own, in CIE L*a*b*: OUT = the share of a thing's px whose colour lies farther from the
    mean colour of the ground about it than GROUND_PCT of a hundred of that ground's own px do.
It writes proof/sixteenth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
import proof12 as p12  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = p12.WINDOWS
SHORT = {'wide': 'THE WIDE WINDOW, 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE, 1179x2556'}
BOX_L, DIFFER, MIN_PX, GROUND_PCT, BODY_BOX_L = p12.BOX_L, p12.DIFFER, p12.MIN_PX, p12.GROUND_PCT, p12.BODY_BOX_L
FLOORS = ('field', 'b', 'm1', 'm2', 'm12')
DECKS = FLOORS[1:]
NAMES = {'field': "THE FIELD'S FLOOR", 'b': 'B AS IT IS', 'm1': 'MEND 1: the earth darker', 'm2': 'MEND 2: the slabs quieter', 'm12': 'THE TWO MENDS TOGETHER'}
BRIEF = {'field': 'field', 'b': 'B', 'm1': 'mend 1', 'm2': 'mend 2', 'm12': '1 and 2'}
ASKED = ('body', 'horn', 'keg')
STRIP_L = (1.9, 1.15)   # a strip of a still: so far over the pickups' row and so far under it, in L
INSET_L = 0.5           # half the side of a small picture, in L
ZOOM = 2                # the small pictures, nearest px
STRIP_W = 1200          # a strip's width in px about the still's middle column (the upright phone's whole width is less)
LUM = np.array([0.2126, 0.7152, 0.0722])


def measure(win, stills):
    """stills: {floor: (with, base, row_with)}. proof12.measure for five floors."""
    W, B, row, _ = stills['b']
    w, h = W.size
    v = row['view']
    ppl = w / v['w']
    px = lambda x: (x - (v['x'] - v['w'] / 2)) * ppl
    py = lambda y: (y - (v['y'] - v['h'] / 2)) * ppl
    laid = row['things']['laid']
    bodies = row['things']['rules']['bodies']
    for f in FLOORS:
        assert stills[f][2]['things']['laid'] == laid, f'{win}, {f}: the things are not laid at the same places'
        assert stills[f][2]['things']['rules']['bodies'] == bodies, f'{win}, {f}: the bodies do not stand at the same places'
        assert stills[f][2]['view'] == v
    half = int(round(BOX_L * ppl))
    arr = {f: (np.asarray(s[0]).astype(np.int32), np.asarray(s[1]).astype(np.int32)) for f, s in stills.items()}
    labs = {f: (p12.lab(a[0]), p12.lab(a[1])) for f, a in arr.items()}
    things = [dict(kind=f"gem, tier {g['tier']}", x=g['x'], y=g['y']) for g in laid['gems']] + [dict(kind=p['kind'], x=p['x'], y=p['y']) for p in laid['pickups']]
    rows = []
    for t in things:
        cx, cy = int(round(px(t['x']))), int(round(py(t['y'])))
        if cx - half < 0 or cy - half < 0 or cx + half > w or cy + half > h: continue        # not whole in the window
        box = (slice(cy - half, cy + half), slice(cx - half, cx + half))
        r = {'kind': t['kind'], 'at_L': [round(t['x'], 3), round(t['y'], 3)], 'at_px': [cx, cy]}
        for f in FLOORS:
            aw, ab = arr[f]
            m = (np.abs(aw[box] - ab[box]).max(axis=2) > DIFFER)
            lab_, n = ndimage.label(m)
            assert n, (win, f, t)
            m = lab_ == (int(np.argmax(ndimage.sum(m, lab_, range(1, n + 1)))) + 1)
            assert m.sum() >= MIN_PX, (win, f, t, int(m.sum()))
            lw, lb = labs[f][0][box], labs[f][1][box]
            share, spread, away = p12.out_of(lw[m], lb[~m])
            r[f] = {'px': int(m.sum()), 'out': round(share, 3), 'ground_spread': round(spread, 2), 'from_ground_mean': round(away, 2)}
        rows.append(r)
    least = min(b['radius'] for b in bodies)
    bw, bo, bu = (int(round(k * ppl)) for k in BODY_BOX_L)
    body_rows = []
    for b in bodies:
        if b['radius'] != least: continue
        cx, cy = int(round(px(b['x']))), int(round(py(b['y'])))
        if cx - bw < 0 or cy - bo < 0 or cx + bw > w or cy + bu > h: continue
        box = (slice(cy - bo, cy + bu), slice(cx - bw, cx + bw))
        same = np.ones(arr['b'][1][box].shape[:2], bool)
        for f in FLOORS[1:] + ('field',):
            same &= (np.abs(arr[f][1][box] - arr['b'][1][box]).max(axis=2) <= 1)
        lab_, n = ndimage.label(same)
        if not n: continue
        m = lab_ == (int(np.argmax(ndimage.sum(same, lab_, range(1, n + 1)))) + 1)
        if m.sum() < MIN_PX: continue
        r = {'kind': 'body', 'what': b['body'], 'radius_L': b['radius'], 'at_L': [round(b['x'], 3), round(b['y'], 3)], 'at_px': [cx, cy], 'px': int(m.sum())}
        for f in FLOORS:
            lb = labs[f][1][box]
            share, spread, away = p12.out_of(lb[m], lb[~same])
            r[f] = {'out': round(share, 3), 'ground_spread': round(spread, 2), 'from_ground_mean': round(away, 2)}
        body_rows.append(r)
    assert body_rows, (win, 'no body of the least radius stands whole and alone in the window')
    table = {}
    for k in sorted({r['kind'] for r in rows}) + ['body']:
        mine = [r for r in rows + body_rows if r['kind'] == k]
        table[k] = {'count': len(mine)}
        for f in FLOORS:
            outs = [r[f]['out'] for r in mine]
            table[k][f] = {'out_mean': round(float(np.mean(outs)), 3), 'out_least': round(float(min(outs)), 3), 'ground_spread': round(float(np.mean([r[f]['ground_spread'] for r in mine])), 2)}
    # what each mend is, on the stills without things
    lum = {f: arr[f][1] @ LUM for f in FLOORS}
    d1 = np.abs(arr['m1'][1] - arr['b'][1]).max(axis=2) > 0
    d2 = np.abs(arr['m2'][1] - arr['b'][1]).max(axis=2) > 0
    sp = lambda a: float(np.percentile(a, 95) - np.percentile(a, 5))
    mends = {'m1': {'px_that_differ_from_b': int(d1.sum()), 'share_of_the_still': round(float(d1.mean()), 3), 'darker_share': round(float((lum['m1'][d1] < lum['b'][d1]).mean()), 4),
                    'luminance_mean': {'b': round(float(lum['b'][d1].mean()), 1), 'm1': round(float(lum['m1'][d1].mean()), 1)}},
             'm2': {'px_that_differ_from_b': int(d2.sum()), 'share_of_the_still': round(float(d2.mean()), 3),
                    'luminance_spread_5_to_95': {'b': round(sp(lum['b'][d2]), 1), 'm2': round(sp(lum['m2'][d2]), 1)}},
             'whole_still_luminance': {f: {'mean': round(float(lum[f].mean()), 1), 'spread_5_to_95': round(sp(lum[f]), 1)} for f in FLOORS}}
    assert mends['m1']['darker_share'] > 0.99 and mends['m1']['luminance_mean']['m1'] < mends['m1']['luminance_mean']['b'], mends
    assert mends['m2']['luminance_spread_5_to_95']['m2'] < mends['m2']['luminance_spread_5_to_95']['b'], mends
    return {'window_px': [w, h], 'px_per_L': round(ppl, 3), 'tick': row['tick'], 'rider': row['rider'], 'view': v, 'least_radius_L': least, 'table': table, 'mends': mends, 'things': rows, 'bodies': body_rows,
            'pictures_drawn': {f: stills[f][2]['pictures'] for f in FLOORS},
            'sha256': {f: {'with things': stills[f][2]['sha256'], 'in the game': stills[f][3]['sha256']} for f in FLOORS}}, px, py


def load():
    dirs = dict(zip(FLOORS, sys.argv[1:6]))
    facts = {f: json.load(open(os.path.join(dirs[f], 'FACTS.json'))) for f in FLOORS}
    for f in FLOORS: assert facts[f]['tree'] == facts['b']['tree'], 'the stills are not of one tree'
    numbers = {'made': 'python3 assets-src/walls-la1/proof15.py', 'tree': facts['b']['tree'], 'tree_words': sys.argv[6], 'browser': facts['b']['browser'], 'drawing': facts['b']['drawing'],
               'stills_made': {f: facts[f]['made'] for f in FLOORS}, 'earth': facts['m1']['earth'], 'earth_patches_darkened': {f: facts[f]['earthPatches'] for f in ('m1', 'm12')},
               'quiet': json.load(open(os.path.join(p5.ROOT, 'out', 'work', 'floors', 'quiet-pieces', 'QUIET.json'))),
               'pick': {'BOX_L': BOX_L, 'DIFFER': DIFFER, 'MIN_PX': MIN_PX, 'GROUND_PCT': GROUND_PCT}, 'windows': {}}
    assert facts['m12']['earth'] == facts['m1']['earth'] and facts['m2']['quiet'] and facts['m12']['quiet'] and not facts['b']['quiet'] and facts['b']['earth'] is None
    pics, maps = {}, {}
    for win in WINDOWS:
        stills = {}
        for f in FLOORS:
            W, rw = p12.read(dirs[f], facts[f], win, 'with things')
            B, rb = p12.read(dirs[f], facts[f], win, 'in the game')
            assert rw['tick'] == rb['tick'] and rw['rider'] == rb['rider'] and bool(rw.get('deck')) == (f != 'field')
            assert p7.differ(W, B).any(), f'{win}, {f}: the still with things and the still without are equal pixel for pixel'
            stills[f] = (W, B, rw, rb)
        differ = {}
        for i, f in enumerate(FLOORS):
            assert stills[f][2]['tick'] == stills['b'][2]['tick'] and stills[f][2]['rider'] == stills['b'][2]['rider']
            for g in FLOORS[i + 1:]:
                n = [int(p7.differ(stills[f][k], stills[g][k]).sum()) for k in (0, 1)]
                assert n[0] > 0 and n[1] > 0, f'{win}: the stills of {f} and {g} are equal pixel for pixel'
                differ[f'{f} against {g}'] = {'with things': n[0], 'in the game': n[1]}
        numbers['windows'][win], px, py = measure(win, stills)
        numbers['windows'][win]['px_that_differ'] = differ
        numbers['level'], numbers['seed'] = stills['b'][2]['level'], stills['b'][2]['seed']
        pics[win], maps[win] = stills, (px, py)
    return numbers, pics, maps


def cell(N, win, k, f, what='out_mean'):
    return 100 * N[win]['table'][k][f][what]


def strip_rows(win, N, row, py):
    y = py(row['things']['laid']['pickups'][0]['y'])
    ppl = N[win]['px_per_L']
    return int(round(y - STRIP_L[0] * ppl)), int(round(y + STRIP_L[1] * ppl))


def least_body(N, win):
    return min(N[win]['bodies'], key=lambda r: r['b']['out'])


def inset(pics, N, win, k, f):
    """One small picture: the thing `k` on the floor `f`, at ZOOM, and its OUT in parts of a hundred."""
    ppl = N[win]['px_per_L']
    half = int(round(INSET_L * ppl))
    r = least_body(N, win) if k == 'body' else next(t for t in N[win]['things'] if t['kind'] == k)
    bx, by = r['at_px']
    if k == 'body': by -= int(0.2 * ppl)
    im = pics[win][f][0].crop((bx - half, by - half, bx + half, by + half)).resize((2 * half * ZOOM, 2 * half * ZOOM), Image.NEAREST)
    return im, 100 * r[f]['out']


def compose(numbers, pics, maps, eye, fault):
    N = numbers['windows']
    label = {'body': 'the smallest body', 'horn': 'the horn', 'keg': 'the keg'}

    def says(win):
        t = N[win]['table']
        body = f"the smallest body ({t['body']['count']} of them, the mean and the least one): " + ', '.join(f"{BRIEF[f]} {cell(N, win, 'body', f):.0f} and {cell(N, win, 'body', f, 'out_least'):.0f}" for f in FLOORS)
        return body + '; ' + '; '.join(f"{label[k]}: " + ', '.join(f"{BRIEF[f]} {cell(N, win, k, f):.0f}" for f in FLOORS) for k in ASKED[1:])

    def mend(win):
        m = N[win]['mends']
        return (f"mend 1 changes {100 * m['m1']['share_of_the_still']:.0f} of a hundred of the still's px, {100 * m['m1']['darker_share']:.1f} of a hundred of them darker, their mean luminance {m['m1']['luminance_mean']['b']:.0f} on B and {m['m1']['luminance_mean']['m1']:.0f} after; "
                f"mend 2 changes {100 * m['m2']['share_of_the_still']:.0f} of a hundred, the spread of their luminance (the 5th to the 95th of a hundred) {m['m2']['luminance_spread_5_to_95']['b']:.0f} on B and {m['m2']['luminance_spread_5_to_95']['m2']:.0f} after")
    q = numbers['quiet']
    body = N['wide']['bodies'][0]
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture. The deck is the floor's own kept WORKING pictures laid denser by script (src/world/floors/look.ts, DECK; layout.ts): the paving (generated, model gpt_image_2_6_flare; the decals "
         "6 takes made, 3 in use, the paving is take 6), over the worn earth (generated, model gpt_image_2_6_flare; 7 takes made, 1 in use), on the base tile (generated, model gpt_image_2_6_sunburst; 10 takes made, 1 in use). "
         f"THE TWO MENDS ARE BY SCRIPT AND STAND IN NO FILE OF THE GAME: MEND 1, the worn earth under each group of slabs multiplied by a grey of {numbers['earth']} of white (the dev page; {numbers['earth_patches_darkened']['m1']['wide']} such patches in the wide window's picture); "
         f"MEND 2, each px of the six paving pieces drawn {q['quiet']} of the way to its piece's own middle colour, alpha untouched, the same pieces at the same places (assets-src/floor-la1/quiet.py). Both shares are my PICKS; the ruling names none. "
         "The bodies, the gems, the pickups and the walls are the game's own kept pictures drawn by the game's own painters."),
        ('MEASURED: THE STILLS DIFFER, AND WHAT EACH MEND IS ON THE STILL', "In each window the ten stills (five floors, with things and without) are not equal pixel for pixel, one to another, and hold one tick, one rider, the same bodies and the same things at the same places; "
         f"the pictures drawn are as many on B and on each mend ({N['wide']['pictures_drawn']['b']} wide, {N['phoneUpright']['pictures_drawn']['b']} upright: the same laying). WIDE WINDOW: {mend('wide')}. UPRIGHT PHONE: {mend('phoneUpright')}."),
        ('THE MEASURE: OUT, FOR THE SMALLEST BODY, THE HORN AND THE KEG', f"OUT = of a thing's own px (read back from the drawn picture), the share whose colour lies farther from the mean colour of the ground about it (a box of {2 * BOX_L} L) than {GROUND_PCT} of a hundred of that "
         f"ground's own px do: colours the ground about it does not hold; in CIE L*a*b*, in parts of a hundred, the thirteenth sheet's own measure. The smallest body is {body['what']}, radius {body['radius_L']} L. "
         f"WIDE WINDOW: {says('wide')}. UPRIGHT PHONE: {says('phoneUpright')}. The measure counts colour alone, not shape, rim or motion, and a thing's number moves with the patch it lies on: the keg lies on grass left open by the laying, not on slabs."),
        ('WHAT THE MEASURE SAYS, MY EYE AND MY PICK', eye),
        ('THE TREE AND THE PROOF', f"{numbers['tree']} ({numbers['tree_words']}). The floors' dev page (tests/world/floors/dev/walls.html), {numbers['level']}, seed {numbers['seed']}, tick {N['wide']['tick']}, the page's own rider, NO COMMITTED REPLAY. "
         "THIS TREE HOLDS trial/t41, AND ON trial/t41 THE DECK SHOWS IN THE GAME ALREADY, as B: the scene's ground item carries its bounds there (R106; src/scenes/level/model.ts). So B's stills are the game as it is on that tree; "
         "THE FIELD'S FLOOR is the stand-in here (the page hands the ground's item on without its bounds). The walls' feet are laid under everything by the page (R116 is not on this tree). "
         "The gems and the pickups are STAND-INS laid by the page at places the rules did not choose; each is read back from the drawn picture, never from the state."),
        ('THE MARGINS', "the ticks on each strip: the rows the stand-in gems and the pickups were laid on, by the still's own FACTS.json and the window's own px to 1 L. Each strip is a crop of its still WITH THINGS at 100 percent, not scaled, "
         f"the same rows and columns on every floor (the wide window's middle {STRIP_W} columns, the upright phone's whole width); the small pictures are at {ZOOM}00 percent, nearest px, the body shown is the one of the least OUT on B in that window (in the wide window it stands on a flower; on the upright phone it is two bodies standing over each other, read as one patch), and under each stands its OUT."),
        ('A FRESH EYE WOULD FAULT', fault),
    ]
    pad, margin = 28, 150
    W = pad + margin + 1920 + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, SIXTEENTH SHEET: THE BRIDGE'S DECK, B AS IT IS BESIDE ITS TWO MENDS BY SCRIPT, the wide window and the upright phone at 100 percent"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. The two mends are stand-ins of the dev tools: nothing of them is in the game. The lead picks from this sheet."
    rows = {win: strip_rows(win, N, pics[win]['b'][2], maps[win][1]) for win in WINDOWS}
    hs = {win: rows[win][1] - rows[win][0] for win in WINDOWS}
    cw = {win: 2 * int(round(INSET_L * N[win]['px_per_L'])) * ZOOM for win in WINDOWS}
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + sum(44 + max(len(DECKS) * (58 + hs[win] + 16), 34 + len(FLOORS) * (cw[win] + 26)) + 14 for win in WINDOWS) + 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)
    y = p7.lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin

    def strip(win, f, x, y, cols):
        px, py = maps[win]
        row = pics[win][f][2]
        y0, y1 = rows[win]
        d.text((x, y), f"{NAMES[f]}: {SHORT[win]}", font=font(19, True), fill=INK)
        d.text((x, y + 28), f"at 100% its columns {cols[0]} to {cols[1]}, rows {y0} to {y1}; tick {N[win]['tick']}; OUT: the smallest body {cell(N, win, 'body', f):.0f} (least {cell(N, win, 'body', f, 'out_least'):.0f}), the horn {cell(N, win, 'horn', f):.0f}, the keg {cell(N, win, 'keg', f):.0f}", font=font(16), fill=DIM)
        im = pics[win][f][0].crop((cols[0], y0, cols[1], y1))
        sheet.paste(im, (x, y + 58))
        gems = sorted({round(py(g['y'])) for g in row['things']['laid']['gems']})
        marks = [(r - y0, 'a row of gems', INK) for r in gems if y0 <= r < y1] + [(round(py(row['things']['laid']['pickups'][0]['y'])) - y0, 'the pickups', INK)]
        p7.ticks(d, x, y + 58, marks, size=14)
        return y + 58 + im.height + 16

    # each window: its strips (B, mend 1, mend 2, the two together), and right of them each thing on the five floors
    for win in WINDOWS:
        w = pics[win]['b'][0].width
        cols = (max(0, w // 2 - STRIP_W // 2), min(w, w // 2 + STRIP_W // 2))
        d.text((pad, y), f"{SHORT[win]}: B, mend 1, mend 2 and the two together, the same rows and columns of each still; right of them each thing on the five floors", font=font(24, True), fill=INK); y += 44
        top = y
        for f in DECKS: y = strip(win, f, x, y, cols)
        gx, gy = x + (cols[1] - cols[0]) + 40, top
        c = cw[win]
        d.text((gx, gy), f"AT {ZOOM}00 PERCENT; under each its OUT", font=font(19, True), fill=INK); gy += 34
        for f in FLOORS:
            cx = gx
            for k in ASKED:
                im, out = inset(pics, N, win, k, f)
                sheet.paste(im, (cx, gy))
                d.text((cx, gy + c + 3), f"{k}, {BRIEF[f]}: {out:.0f}", font=font(14), fill=DIM if f == 'field' else INK)
                cx += c + 6
            gy += c + 26
        y = max(y, gy) + 14
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    made = p7.save(sheet, "Dusk Knight - Working - The Bridge's deck B beside its two mends - sixteenth sheet", numbers, 'sixteenth-sheet.json')
    print(json.dumps({'tables': {w: {k: N[w]['table'][k] for k in ASKED} for w in WINDOWS}, 'mends': {w: N[w]['mends'] for w in WINDOWS}, 'sheet': made}, indent=1))


def words(N):
    """The reading and the faults, with the numbers of the measure laid into them."""
    mean = lambda k, f: float(np.mean([N[w]['table'][k][f]['out_mean'] for w in WINDOWS]))
    row = lambda k: ', '.join(f"{BRIEF[f]} {100 * mean(k, f):.0f}" for f in FLOORS)
    reading = {k: {f: round(mean(k, f), 3) for f in FLOORS} for k in N['wide']['table']}
    # the two claims the words below make are held to the numbers
    assert mean('body', 'm1') < mean('body', 'b') < mean('body', 'm2'), reading['body']
    for k in ('horn', 'keg'): assert mean(k, 'm2') > mean(k, 'b') and mean(k, 'm2') < mean(k, 'field'), reading[k]
    eye = ("BY THE MEASURE MEND 2 HELPS AND MEND 1 DOES NOT. OUT in the mean of the two windows, in parts of a hundred: "
           f"the smallest body: {row('body')}; the horn: {row('horn')}; the keg: {row('keg')}. Mend 1 alone takes the smallest body DOWN (its browns are the darkened earth's) and lifts neither the horn nor the keg; "
           "mend 2 lifts all three, and the horn and the keg still stand under the field's. MY EYE, at 100 percent: on B the slabs' dark joints and side faces are marks of a small body's size and darkness, everywhere; "
           "mend 2 takes them down and the body, the horn and the keg are found at once, at the cost that the slabs read flatter, more as laid tiles than as stones with a thickness. "
           "Mend 1 makes the deck read more as stone on dirt and less orange, but pale slabs on dark earth are a stronger checker than B's, and the brown body sinks into the dark between them. "
           "The two together are calm and dark; the things read about as with mend 2 alone, the body less, and the dark earth lies in blots. "
           "MY PICK: MEND 2 ALONE, at the share shown. Not mend 1; if the earth's orange is the fault to your eye, then mend 2 with the earth at a lesser share (about 0.8 of white), shown before it is laid. "
           "On your word the share goes into the floor's own make.py (the six pieces made anew by script, in a rev with its red test first); until then the game lays B.")
    fault = ("(1) Mend 2: the slabs lose their thickness and their weather; beside the walls' stone they read flat. (2) Mend 1: a checker of pale slabs on dark earth, darker blots where groups lie over each other; the brown body is lost in the earth. "
             "(3) All four: the deck is more tan and orange than any other floor of land 1 and reads as a paved yard, not as a stone bridge; the six groups recur; grass shows where the laying leaves a cell open (the keg lies at such a patch, so its number is of grass and slabs). "
             "(4) The bodies are drawn as on this tree, with the pale standing line that the ruling of Dec 4, 2026, 2:47 PM MT takes away; without it the smallest body leans on its colours alone, which is what OUT counts. "
             "(5) One tick of one level (LA1.5), still pictures: a thing that moves is found sooner than its still says. (6) At graphics_quality medium and low the deck thins; not shown here. (7) The stand-in gems lie in rows no play lays them in.")
    return eye, fault, reading


def main():
    numbers, pics, maps = load()
    N = numbers['windows']
    if os.environ.get('NUMBERS'):
        for win in WINDOWS:
            print(win, 'tick', N[win]['tick'], 'bodies', len(N[win]['bodies']), json.dumps(N[win]['mends']))
            for k in N[win]['table']:
                print(f"  {k:12s} n={N[win]['table'][k]['count']:2d} " + '  '.join(f"{BRIEF[f]} {cell(N, win, k, f):.0f} (least {cell(N, win, k, f, 'out_least'):.0f})" for f in FLOORS))
            print('  pictures', N[win]['pictures_drawn'])
        return
    eye, fault, numbers['reading'] = words(N)
    compose(numbers, pics, maps, eye, fault)


if __name__ == '__main__':
    main()
