"""THE GATE'S WAY PAST A WALL, BEFORE AND MENDED, A SHEET (the sandbox prober's sheet of Dec 10, 2026, 6:10 AM MT,
his d41ebcc4, fault 5; the lead's fb21 of 6:19 AM MT: "a stone pillar stands in the line of the upper opening
beyond it"; row O2668 of work/OWED.md). The upper wall's gate of LA1.3 on the real game's own page, the field
alone, at the computer and the upright phone at their true size: the still BEFORE the mend beside the still
of the tree with the mend (src/world/floors/walls.ts, gateMiddle), one ride, one tick.
  python3 assets-src/walls-la1/proof_gate_way.py <before> <mended> <the tree before> <the tree mended> "<which main>"
Each folder is one run of tests/world/floors/dev/game-still.mjs --level LA1.3 --windows wide,phoneUpright
--in 2.4 --interface off --wait 1.5 --calm 8,1.1 --source --pack <the game's own packer's folder under out/>
and holds its stills (PNG) and FACTS.json.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before the page is written, for each window:
  1 the two stills are of one ride: tick, view, knight, health, count of bodies and legal ground (the facts);
  2 they are not equal, and each panel set beside another is not equal to it;
  3 every px in which they differ lies past the wall's face line (above it in the picture; GROW px allowed);
  4 px differ inside the gate's way (the plan's gate width about the wall's middle, by the facts' view), and no
    px differs farther from the way's side than the broadest thing of the land past a wall is broad.
It does not prove that nothing stands in the way in the mended still: tests/world/floors/walls.test.ts holds
that on the painter's own list. SHEET_DRY=1: the page under out/. It writes proof/gate-way-sheet.json."""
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
from proof_side_take import MODEL_WALL, INK  # noqa: E402

# PICKS of this script's own (a sheet's measure, no number of the game).
GROW = 3                 # px: a piece is drawn larger than its file and smoothed
CUT_L = {'wide': (7.0, 3.9), 'phoneUpright': (7.0, 6.4)}   # L: the cut at 100 percent, wide and tall
WINDOWS = ('wide', 'phoneUpright')
WINDOW = {'wide': 'THE COMPUTER 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SAME = ('window', 'width', 'height', 'tick', 'step', 'view', 'rider', 'hp', 'enemies', 'bounds', 'gates', 'calm')
FAULTS = os.path.join(HERE, 'proof', 'gate-way-faults.txt')
MARK = "The upper gate's way past the wall, before and mended"
GATE = 'escape_gate_width_L'


def stills(folder):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    got = {}
    for s in facts['stills']:
        if s['interface']: continue
        path = os.path.join(folder, s['file'])
        assert pp.sha(path) == s['sha256'], (path, 'the still is not the picture the facts name')
        got[s['window']] = {**s, 'path': path}
    return facts, got


def one(w, a, b, gate_l, broadest_l):
    for k in SAME: assert k in a and a[k] == b[k], (w, k, a.get(k), b.get(k))
    W, H, v = a['width'], a['height'], a['view']
    ppl = W / v['w']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    bd = a['bounds']
    mid = (bd['x0'] + bd['x1']) / 2
    (xa, face), (xb, _) = px_of(mid - gate_l / 2, bd['y0']), px_of(mid + gate_l / 2, bd['y0'])
    A, B = pt.read(a['path']), pt.read(b['path'])
    apart = np.abs(A - B).max(axis=2) > 0
    assert apart.any(), (w, 'the two stills are equal')
    ys, xs = np.nonzero(apart)
    lie = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    # 3: past the face line alone.
    assert lie[3] <= face + GROW, (w, 'the stills differ on the field\'s side of the face line', lie, face)
    # 4: in the way, and no farther from it than the broadest thing is broad.
    in_way = int(apart[:, max(0, int(np.ceil(xa))):int(np.floor(xb)) + 1].sum())
    assert in_way > 0, (w, 'no px differs inside the gate\'s way')
    reach = broadest_l * ppl + GROW
    assert lie[0] >= xa - reach and lie[2] <= xb + reach, (w, 'the stills differ farther from the way than a thing is broad', lie, xa, xb, reach)
    return {'window': w, 'before': a['path'], 'sha256_before': a['sha256'], 'mended': b['path'], 'sha256_mended': b['sha256'], 'tick': a['tick'], 'enemies': a['enemies'], 'rider': a['rider'], 'view': v,
            'px_a_L': round(ppl, 3), 'the_face_line_row_px': round(face, 1), 'the_ways_columns_px': [round(xa, 1), round(xb, 1)], 'px_that_differ': int(apart.sum()), 'of_them_inside_the_way': in_way,
            'they_lie_in_px': lie, 'the_last_fall_of_the_knights_health_tick': a['calm']['lastFallTick'], 'calm_at_tick': a['calm']['calmAtTick']}


def main():
    if len(sys.argv) != 6: sys.exit(__doc__)
    d_before, d_mended = [os.path.relpath(os.path.abspath(q), ROOT) for q in sys.argv[1:3]]
    tree_before, tree_mended, main_words = sys.argv[3:6]
    dry = bool(os.environ.get('SHEET_DRY'))
    (fa, A), (fb, B) = stills(d_before), stills(d_mended)
    for k in ('level', 'seed', 'row', 'browser', 'drawing', 'ride'): assert fa[k] == fb[k], (k, fa[k], fb[k])
    assert fa['site']['packsFolder'] == fb['site']['packsFolder'] and fa['site']['packsFromTheFolder'] == fb['site']['packsFromTheFolder'], 'the two runs are not of one pack'
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    if not dry: assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
    gate_l = p25.setting(GATE)
    look = open(os.path.join(ROOT, 'src/world/floors/look.ts')).read()
    past = look[look.index('  past: {'):]
    names = past[past.index('frames: [') + 9:past.index(']')].replace("'", '').replace(' ', '').split(',')
    frames = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['frames']
    broadest = max(max(frames[n]['wL'], frames[n]['hL']) for n in set(names))
    got = {w: one(w, A[w], B[w], gate_l, broadest) for w in WINDOWS}
    numbers = {'made': 'python3 assets-src/walls-la1/proof_gate_way.py ' + ' '.join([d_before, d_mended, tree_before, tree_mended, json.dumps(main_words)]), 'dry': dry, 'the_tree_before': tree_before,
               'the_tree_mended': tree_mended, 'the_tree_of_this_script': head, 'main': main_words, 'GROW_px': GROW, 'the_gates_width_L': gate_l, 'the_broadest_thing_past_a_wall_L': broadest,
               'the_stills_made_by': [fa['made'], fb['made']], 'site': fb['site'], 'windows': list(got.values()), 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    title = f"Dusk Knight - Working - {MARK}, LA1.3, the computer and the upright phone at true size, {main_words}" + (' DRY' if dry else '')
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. No look is called finished by this sheet. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")

    def proved(f):
        l = f['they_lie_in_px']
        return (f"{WINDOW[f['window']]}: one ride, tick {f['tick']}, {f['enemies']} bodies, {f['px_a_L']} px a L; NOT EQUAL: {f['px_that_differ']:,} px differ (columns {l[0]} to {l[2]}, rows {l[1]} to {l[3]}), every one past the wall's face line "
                f"(row {f['the_face_line_row_px']}), {f['of_them_inside_the_way']:,} of them inside the gate's way (columns {f['the_ways_columns_px'][0]} to {f['the_ways_columns_px'][1]}), none farther from it than the broadest thing is broad.")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "The sandbox prober's sheet of the two gates of level 3 of Land 1 (Dec 10, 2026, 6:10 AM MT) and the lead's fb21 (6:19 AM MT): \"a stone pillar stands in the line of the upper opening beyond it\". NOT MEANT: the things of the land past a wall "
         "were stood by a hash of the place along the wall that knew no gate. THE MEND (src/world/floors/walls.ts, gateMiddle; a failing test first, tests/world/floors/walls.test.ts): past a wall no thing stands where its own breadth along the wall "
         f"would reach into the way of the gate, the plan's gate wide by name ({GATE}). A thing in the way is left out, not moved; every other thing stands where it stood. "
         "EACH ROW: the still BEFORE the mend, then the still of the tree WITH THE MEND, one ride and one tick, cut about the upper gate at 100 percent: the still's own px, not scaled (the true size of that window)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         "NO TAKE WAS MADE FOR THIS SHEET (0 made, 0 kept) and no picture of the game moves: the mend is of where things are stood, by script. "
         f"THE WALL AND ITS GATE are cut by script (assets-src/walls-la1/make.py) from kept working takes, generated, model {MODEL_WALL}; the walls' takes are 14 made, 14 kept as working pictures, 0 approved. "
         "THE GROUND, THE PAVING, THE FLOWERS, THE STONES AND THE PILLARS are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + f" ({pt.TAKES}). The knight, the bodies and what they throw are of other parts."),
        ('THE TREE AND THE RIDE',
         f"THE MENDED STILLS WERE MADE ON THE TREE {tree_mended} as committed; THE STILLS BEFORE on the same tree with ONE file laid over the working tree for the run and taken away after it: src/world/floors/walls.ts as {tree_before} holds it "
         f"(the commit of the failing test, before the mend). Both over {main_words} (a sheet with bodies: that main is later than the 9:28 PM main of Dec 4). This script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '. '
         f"THE GAME'S OWN PAGE FROM THE SOURCE (tests/world/floors/dev/source-site.mjs: no built site), read through window.showcase alone, the interface off; assets-src/ packed by the game's own packer into a folder under out/ and answered from there "
         f"({json.dumps(fb['site']['packsFromTheFolder'])} files of it asked for; nothing written into public/assets). THE RIDE is the tool's own rider by inputs alone, seed {fa['seed']}, no stored ride recorded or played; the row \"{fa['row']}\" in both windows. "
         f"{fa['drawing']}, browser {fa['browser']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         ' '.join(proved(f) for f in got.values()) + f" For each window the facts of the two stills are one (tick, view, knight, health, bodies, legal ground: asserted). {GROW} px are this script's own allowance for a piece drawn larger than its file. "
         f"The broadest thing past a wall: {round(broadest, 2)} L (src/world/floors/frames.json, read). NOT PROVED HERE: that nothing stands in the way in the mended still; the test holds that on the painter's own list, on all four walls. "
         "THE SHAKE: the knight stands and is hit; the tool waited its 8 seconds for a calm second and found none: " + '; '.join(f"{WINDOW[f['window']]}: the still lies {p35.ticks(f['tick'] - f['the_last_fall_of_the_knights_health_tick'])} after the last fall of his health" for f in got.values()) +
         ". The page gives no reading of the scene's shake, so either still may be moved or rolled a little; the two of a pair are of one tick and differ past the wall alone, so they are moved alike."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the two sides of the gate's way (the plan's gate width about the middle of the wall, by the facts' view), DARK GREY."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'gate-way-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    cuts = []

    def row(w):
        f = got[w]
        P, Q = [Image.open(os.path.join(ROOT, f[k])).convert('RGB') for k in ('before', 'mended')]
        W, H = P.size
        cw, ch = min(W, int(round(CUT_L[w][0] * f['px_a_L']))), min(H, int(round(CUT_L[w][1] * f['px_a_L'])))
        xa, xb = f['the_ways_columns_px']
        l = f['they_lie_in_px']
        box = pp.cut_about(W, H, (xa + xb) / 2, f['the_face_line_row_px'] + 0.9 * f['px_a_L'] - ch / 2, cw, ch)
        assert box[0] <= l[0] and l[2] <= box[2] and box[1] <= l[1] and l[3] <= box[3], (w, 'what differs is not whole in the cut', box, l)
        assert P.crop(box).tobytes() != Q.crop(box).tobytes(), (w, 'two panels set side by side are equal')
        cuts.append({'window': w, 'cut_px': list(box)})
        tk = [([round(e - box[0]) for e in (xa, xb)], INK, False)]
        return [(f"BEFORE THE MEND, 100 percent (the tree {tree_before[:8]}'s walls.ts)", P.crop(box), tk), (f"MENDED, 100 percent (the tree {tree_mended[:8]})", Q.crop(box), tk)]

    blocks = [(f"{WINDOW[w]} at its true size: {got[w]['px_a_L']} px a L, tick {got[w]['tick']}", [row(w)]) for w in WINDOWS]
    for h_, rs in blocks:
        width = max(2 * 28 + sum(p.width for _, p, _ in r) + 14 * (len(r) - 1) for _, rs2 in blocks for r in rs2)
        assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'gate-way-sheet.json'), 'w'), indent=1)
    for f in got.values(): print(proved(f))


if __name__ == '__main__':
    main()
