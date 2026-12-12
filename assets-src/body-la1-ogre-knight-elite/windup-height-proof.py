#!/usr/bin/env python3
"""THE TOUGHER OGRE-KNIGHT'S FIRST WIND-UP KEY AT HIS IDLE'S HEIGHT, BEFORE AND AFTER (ROW O3336; the lead's bod213 of
Dec 12, 2026, 3:37 AM MT, (d): "a sheet before and after at the game size on the palest and the darkest floor comes to
me with it: a picture of the game changes").

  python3 assets-src/body-la1-ogre-knight-elite/windup-height-proof.py --stage before   on the tree before the cure
  python3 assets-src/body-la1-ogre-knight-elite/windup-height-proof.py --stage after    on the tree after the cure
  python3 assets-src/body-la1-ogre-knight-elite/windup-height-proof.py --sheet          the sheet and its record

A stage is the regular's own (assets-src/body-la1-ogre-knight/windup-proof.py, stage), told this folder: the palest
and the darkest place of each shown window's still of land 1's painted floor are cut (out/work/bodies/FLOOR-PAINTED.json:
node src/world/bodies/dev/still.mjs --seed <the seed> --floor painted), and the bodies' dev page draws this body alone
by the game's own painter in his idle and through his card, a still every EVERY ticks and at each change of key, on
the page's flat ground with no shadow (for the measure) and on both places. The pack the page reads is this tree's own
trial pack under out/work/bodies/pack (pipeline/art/pack.mjs, told to write there); the game's is Q1's to make.

The sheet, each shown window at 100 percent, before over after on each place: the idle's first still, the stills of
the tell while its first key is drawn, the first still of its second key; and each pixel ZOOM times, nearest pixel, on
the darkest place: the idle's first still beside the first still of key 1 before and after. MEASURED on the flat stills: the body's
height at each of them. The script stops where a still of key 1 before and its still after are one picture, where a
still of any other key shown differs before and after by more than differ.SEEN of 255 (each stage's trial pack is made
anew: such a still may part from its twin by the rounding of a level), and where the two stages cut two places of a floor.
No size is typed: the windows' px a L are the stills' own; EVERY, ZOOM and the gaps are the sheet's own layout.
"""
import importlib.util, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PART = os.path.basename(HERE)
REG = os.path.join(HERE, '..', 'body-la1-ogre-knight')
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402

spec = importlib.util.spec_from_file_location('windup_proof', os.path.join(REG, 'windup-proof.py'))
W = importlib.util.module_from_spec(spec)
spec.loader.exec_module(W)
# the regular's stage and reader, told this folder
W.HERE, W.PART, W.KEPT = HERE, PART, 'windup-height'

PROOF = os.path.join(HERE, 'proof')
STAGES = (('before', 'BEFORE'), ('after', 'AFTER'))
KEY, LIKE = 'windup-1', 'idle-1'
STEM = "Dusk Knight - The tougher Ogre-Knight's first wind-up key at his idle's height, before and after"
HEAD_STEM = "Dusk Knight - The tougher Ogre-Knight's first wind-up key, the head's layer, the shield's corner and the crest, before and after, enlarged"
# the commit before the cure (the second failing test): what the folder held before is read from it
BEFORE = '20814898979e664209151af23a4b0573bd3f18b4'
# the head's sheet's own layout: the cut of a still at the head, of the body's reach (left, top, right, bottom of 1), the times a pixel, the flat ground under a layer
HEAD_CUT, HEAD_ZOOM, PAPER = (0.38, 0.0, 0.82, 0.34), 4, (96, 96, 96)
# What a fresh eye would fault, written after the look at the sheet at its full size (the painter's word, no measure).
EYE = os.path.join(HERE, 'windup-height-eye.json')


def stop(why):
    sys.exit(f'STOPPED, no sheet written: {why}')


def height(st):
    ys = np.where(W.body_of(st).any(axis=1))[0]
    return int(ys.max() - ys.min() + 1)


def worst(a, b):
    """The most a pixel of two stills of one size differs by, on a channel, of 255."""
    return int(np.abs(np.asarray(a.convert('RGB'), dtype=np.int16) - np.asarray(b.convert('RGB'), dtype=np.int16)).max())


def columns(by, w):
    """The stills of a row, in order: the idle's first, the tell's stills while its first key is drawn, the first of its second key."""
    card = sorted(t for (ww, clip, floor, t) in by if ww == w and clip == 'card' and floor == 'flat')
    key = {t: by[(w, 'card', 'flat', t)]['key'].split('/')[-1] for t in card}
    first = [t for t in card if key[t] == KEY]
    if not first or first[0] != card[0]:
        stop(f'{w}: the card\'s first still lays {key[card[0]]}, not {KEY}')
    nxt = min(t for t in card if t > first[-1])
    idle = min(t for (ww, clip, floor, t) in by if ww == w and clip == 'idle' and floor == 'flat')
    idle_key = by[(w, 'idle', 'flat', idle)]['key'].split('/')[-1]
    if idle_key != LIKE:
        stop(f'{w}: the idle\'s first still lays {idle_key}, not {LIKE}')
    return [('idle', idle, f'idle, key 1')] + [('card', t, f'tell {t}, key 1') for t in first] + [('card', nxt, f'tell {nxt}, key {key[nxt][-1]}')]


def window(stages, w, facts):
    from PIL import ImageFont
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    cols = {which: columns(by, w) for which, (by, _) in stages.items()}
    if cols['before'] != cols['after']:
        stop(f'{w}: the two stages do not hold the same ticks')
    shown = cols['before']
    reach = None
    for which, (by, _) in stages.items():
        for clip, t, _ in shown:
            m = W.body_of(by[(w, clip, 'flat', t)])
            reach = m if reach is None else (reach | m)
    xs, ys = np.where(reach.any(axis=0))[0], np.where(reach.any(axis=1))[0]
    x0, x1 = max(0, int(xs.min()) - 2 * W.GAP), min(reach.shape[1], int(xs.max()) + 1 + 2 * W.GAP)
    y0, y1 = max(0, int(ys.min()) - 2 * W.GAP), min(reach.shape[0], int(ys.max()) + 1 + 4 * W.GAP)   # the shadow lies under the feet
    rows, differs = [], []
    for floor in ('palest', 'darkest'):
        for which, name in STAGES:
            by = stages[which][0]
            cells = [(Image.open(by[(w, clip, floor, t)]['path']).convert('RGB').crop((x0, y0, x1, y1)), word) for clip, t, word in shown]
            rows.append((f"{name}, the {floor} place of the floor, 100 percent ({W.NAMES[w]}): the idle's first still; the tell's stills while its key 1 is drawn, a still every {W.EVERY} ticks; the first still of its next key", W.strip(cells, font)))
        for clip, t, word in shown:
            a, b = (Image.open(stages[s][0][(w, clip, floor, t)]['path']) for s in ('before', 'after'))
            what = f'{w}, {floor}, {word}: before and after'
            m, most = differ.measure(a, b), worst(a, b)
            if clip == 'card' and word.endswith('key 1'):
                differ.must_differ(a, b, what)
            elif m is None or m[1] > 0:
                # the trial pack is made anew for each stage and lays its frames anew: a still of an untouched key
                # may part from its twin by the rounding of a level, never by more than a pixel an eye tells (differ.SEEN)
                stop(f'{what}: a still of a key the cure does not touch differs by more than {differ.SEEN} of 255 in the two stages')
            differs.append({'floor': floor, 'still': word, 'cured': clip == 'card' and word.endswith('key 1'), 'differPx': m[0], 'byMoreThanSeenPx': m[1], 'mostOf255': most})
        if floor != 'darkest':   # the harder floor for a dark body; both floors at ZOOM pass the limit of a sheet's bytes
            continue
        cells = []
        k1 = shown[1]
        for which, clip, t, word in (('before', *shown[0]), ('before', *k1), ('after', *k1)):
            im = Image.open(stages[which][0][(w, clip, floor, t)]['path']).convert('RGB').crop((x0, y0, x1, y1))
            cells.append((im.resize((im.width * W.ZOOM, im.height * W.ZOOM), Image.NEAREST), f"{'the idle, key 1' if clip == 'idle' else which + ': the wind-up, key 1, its first still'}"))
        rows.append((f"Each pixel {W.ZOOM} times, the {floor} place ({W.NAMES[w]}): the idle's first still; the first still of the wind-up's key 1 before; the same still after", W.strip(cells, font)))
    st = stages['before'][0][(w, 'card', 'flat', shown[1][1])]
    h = {which: {word: height(by[(w, clip, 'flat', t)]) for clip, t, word in shown} for which, (by, _) in stages.items()}
    facts['windows'][w] = {'pxPerL': st['pxPerL'], 'zoom': st['zoom'], 'stills': [word for _, _, word in shown], 'bodyHeightPxOnTheFlatStills': h, 'beforeAndAfterDiffer': differs}
    i, k, n = shown[0][2], shown[1][2], shown[-1][2]
    line = (f"{W.NAMES[w]}, {st['pxPerL']:.2f} px a L (zoom {st['zoom']}): MEASURED on the stills of the page's flat ground, the body's height: the idle's first still {h['before'][i]} px; "
            f"the wind-up's first still BEFORE {h['before'][k]} px ({h['before'][k] - h['before'][i]:+d} from the idle), AFTER {h['after'][k]} px ({h['after'][k] - h['after'][i]:+d}); "
            f"the first still of the next key {h['before'][n]} px before and {h['after'][n]} px after.")
    return W.stack(rows, bold), line, max(d['mostOf255'] for d in differs if not d['cured'])


def sheet():
    stages = {which: W.read_stage(which) for which, _ in STAGES}
    if json.dumps(stages['before'][1]['floors'], sort_keys=True) != json.dumps(stages['after'][1]['floors'], sort_keys=True):
        stop('the two stages cut two places of the floor')
    seed = json.load(open(os.path.join(ROOT, W.look.STILLS)))['seed']
    facts = {'made': f'assets-src/{PART}/windup-height-proof.py --sheet', 'seed': seed, 'every': W.EVERY, 'zoom': W.ZOOM,
             'stages': {which: {'tree': said['tree'], 'keys': {k: v for k, v in said['keys'].items() if k == KEY}, 'floors': said['floors']} for which, (_, said) in stages.items()}, 'windows': {}}
    parts, lines, others = [], [], 0
    for w in W.SHOWN:
        body, line, most = window(stages, w, facts)
        parts.append(body)
        lines.append(line)
        others = max(others, most)
    whole = Image.new('RGB', (max(p.width for p in parts), sum(p.height for p in parts)), W.GROUND)
    y = 0
    for p in parts:
        whole.paste(p, (0, y))
        y += p.height
    keys = {which: said['keys'][KEY] for which, (_, said) in stages.items()}
    idle_h = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys'][LIKE]['box'][3]
    eye = json.load(open(EYE))['lines'] if os.path.isfile(EYE) else ['WHAT A FRESH EYE WOULD FAULT: not yet looked at.']
    words = [
        f"THE BODY ALONE, as the game's own painter draws it (the bodies' dev page, each stage's own trial pack of its tree, his card's own clip with its lean and its sink), at the game's size with no zoom of the sheet's, seed {seed}; "
        f"the upper rows of each window at 100 percent on both places, its last row each pixel {W.ZOOM} times by the nearest pixel on the darkest place.",
        f"THE FAULT (row O3336): assets-src/body-la1-ogre-knight/keys.json names windup-1 under toHeightOf idle-1 (the lead's ruling of Dec 6, 2026, 7:09 PM and 7:19 PM MT: key 1 of the wind-up at the idle's height, no step at the tell's first still); "
        f"this folder was cut before that word. On the keys' canvas: idle-1 {idle_h} px high; windup-1 BEFORE {keys['before']['box'][3]} px, AFTER {keys['after']['box'][3]} px. "
        "THE CURE is the folder's own makers run again (make.py, crest-height.py, make.py, then body-common/bake.py --again), no take, no paint by hand: windup-1 in its 8 forms, keys.json, keys/index.json, and crest.json, "
        "where the head's oval of windup-1 and the shield's place are moved with the key (the makers alone cut the head's layer by the oval of the key as cut before: it took the pauldron and left the iron cap; never committed). Every other key is the same file.",
        *lines,
        f"The stills of the wind-up's key 1 before and after differ; every other still shown (the idle, the next key) parts from its twin by {others} of 255 at most on a channel (each stage's trial pack is made anew and lays its frames anew; the cause is not measured): "
        f"the script proves both and stops at a difference over {differ.SEEN} of 255 (windup-height.json holds the counts).",
        "IN NO GAME YET: node pipeline/art/pack.mjs --check is red on the cure until the sheets' builder packs anew; it rides in no round by itself. A WORKING PICTURE, not called finished (the look sample is not yet approved).",
        *eye,
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the palest and the darkest place of each window's still of it.",
        W.STATUS,
        'BEFORE: ' + stages['before'][1]['tree'] + '. AFTER: ' + stages['after'][1]['tree'] + '.',
    ]
    out = S.legend(whole, f"THE TOUGHER OGRE-KNIGHT'S FIRST WIND-UP KEY AT HIS IDLE'S HEIGHT, before and after, the body alone, {' and '.join(W.NAMES[w] for w in W.SHOWN)}, {S.main_of()}", words)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    facts['sheet'] = {'file': file, 'bytes': size}
    facts['eye'] = eye
    facts['head'] = head_sheet(stages, seed)
    json.dump(facts, open(os.path.join(PROOF, 'windup-height.json'), 'w'), indent=1)
    for line in lines:
        print(line)
    print(f'WROTE {file}, {size} bytes')


def before_blob(path):
    """A file of this folder as the commit before the cure holds it (read from the store, nothing drawn from the remote)."""
    import subprocess
    r = subprocess.run(['git', 'cat-file', 'blob', f'{BEFORE}:assets-src/{PART}/{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        stop(f'the store does not hold assets-src/{PART}/{path} of {BEFORE}')
    return r.stdout


def head_sheet(stages, seed):
    """The head's layer, the shield's corner and the crest at the first wind-up key, before and after, enlarged (the
    lead's bod214 of Dec 12, 2026, 5:13 AM MT: "on it also the head layer, the shields corner and the crest at the
    first wind-up key before and after, enlarged, since its box moves"). A sheet of its own: both on one pass the limit
    of a sheet's bytes."""
    import io
    from PIL import ImageFont
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    layers = (('crest/head/' + KEY + '.png', "the head's layer"), ('crest/nohead/' + KEY + '.png', 'the body without its head'), ('baked/' + KEY + '.png', 'the key as the game lays it at no travel'))
    was = {f: Image.open(io.BytesIO(before_blob(f))).convert('RGBA') for f, _ in layers}
    now = {f: Image.open(os.path.join(HERE, f)).convert('RGBA') for f, _ in layers}
    if all(was[f].tobytes() == now[f].tobytes() for f, _ in layers):
        stop("the head's layers of the key are the same picture before and after")
    crest = {'before': json.loads(before_blob('crest.json')), 'after': json.load(open(os.path.join(HERE, 'crest.json')))}
    # the cut of the source: where the head's layer lies before or after, and as much again to each side (the shield's corner)
    box = None
    for im in (was[layers[0][0]], now[layers[0][0]]):
        b = im.getbbox()
        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    w, h = box[2] - box[0], box[3] - box[1]
    cut = (max(0, box[0] - w // 2), max(0, box[1] - h // 2), min(now[layers[0][0]].width, box[2] + w // 2), min(now[layers[0][0]].height, box[3] + h // 2))
    rows = []
    for name, held in (('BEFORE', was), ('AFTER', now)):
        cells = []
        for f, word in layers:
            ground = Image.new('RGBA', held[f].size, PAPER + (255,))
            ground.alpha_composite(held[f])
            cells.append((ground.convert('RGB').crop(cut), word))
        rows.append((f"{name}, the source on the keys' canvas, no floor, at the source's own size: the head's layer of {KEY} with its crest; the body without its head, the shield's corner on it; the key whole", W.strip(cells, font)))
    facts = {'cutOfTheSource': list(cut), 'layers': [f for f, _ in layers], 'stills': []}
    for w_ in W.SHOWN[:1]:
        cols = columns(stages['before'][0], w_)
        tell = [c for c in cols if c[0] == 'card' and c[2].endswith('key 1')]
        reach = None
        for which, (by, _) in stages.items():
            for clip, t, _ in tell:
                m = W.body_of(by[(w_, clip, 'flat', t)])
                reach = m if reach is None else (reach | m)
        xs, ys = np.where(reach.any(axis=0))[0], np.where(reach.any(axis=1))[0]
        bw, bh = int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min())
        x0, x1 = int(xs.min()) + int(bw * HEAD_CUT[0]), int(xs.min()) + int(bw * HEAD_CUT[2])
        y0, y1 = max(0, int(ys.min()) - 2 * W.GAP), int(ys.min()) + int(bh * HEAD_CUT[3])
        for floor in ('palest', 'darkest'):
            for which, name in STAGES:
                by = stages[which][0]
                cells = []
                for clip, t, word in tell:
                    im = Image.open(by[(w_, clip, floor, t)]['path']).convert('RGB').crop((x0, y0, x1, y1))
                    cells.append((im.resize((im.width * HEAD_ZOOM, im.height * HEAD_ZOOM), Image.NEAREST), word))
                rows.append((f"{name}, the game's own stills, the {floor} place of the floor ({W.NAMES[w_]}), each pixel {HEAD_ZOOM} times: the head and the shield's corner through the tell while its key 1 is drawn, a still every {W.EVERY} ticks", W.strip(cells, font)))
        facts['stills'].append({'window': w_, 'cutOfTheStill': [x0, y0, x1, y1], 'ticks': [t for _, t, _ in tell]})
    k = {s: crest[s]['heads'][KEY] for s in crest}
    eye = json.load(open(EYE))['lines'] if os.path.isfile(EYE) else ['WHAT A FRESH EYE WOULD FAULT: not yet looked at.']
    words = [
        f"THE HEAD OF {KEY}, row O3336. The head is a layer of its own that travels through the tell (crest.py, crest.json: an oval a key holds the whole head; `stays` names the shield's place, which stands in front of his jaw and inside the oval).",
        f"The cure cuts {KEY} to the idle's height, so its box on the keys' canvas moves and with it the head: crest-height.py moves the key's oval and the shield's place by the two boxes of keys/index.json, and make.py cuts the layers anew. "
        f"The oval of {KEY} in crest.json, BEFORE {k['before']}, AFTER {k['after']} (middle, half width and half height, lean; px of the keys' canvas).",
        "THE UPPER TWO ROWS are the source, not the game: the three layers of the key on a flat ground. THE LOWER FOUR are the game's own stills of the other sheet, cut at the head. "
        f"NOT SHOWN: the {', '.join(W.NAMES[x] for x in W.SHOWN[1:])} enlarged; the flash forms of the layers.",
        "IN NO GAME YET: node pipeline/art/pack.mjs --check is red on the cure until the sheets' builder packs anew; it rides in no round by itself. A WORKING PICTURE, not called finished (the look sample is not yet approved).",
        *eye,
        "THE SHEET'S FLOOR (lower four rows) is land 1's painted floor as the game draws it: the palest and the darkest place of the window's still of it.",
        W.STATUS,
        'BEFORE: ' + stages['before'][1]['tree'] + f' (the source of {BEFORE}). AFTER: ' + stages['after'][1]['tree'] + '.',
    ]
    out = S.legend(W.stack(rows, bold), f"THE TOUGHER OGRE-KNIGHT'S FIRST WIND-UP KEY: THE HEAD'S LAYER, THE SHIELD'S CORNER AND THE CREST, before and after, enlarged, {S.main_of()}", words)
    for f in os.listdir(PROOF):
        if f.startswith(HEAD_STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{HEAD_STEM}, {S.main_of()} - {out.width}x{out.height}.jpg"
    facts['sheet'] = {'file': file, 'bytes': S.write(out, os.path.join(PROOF, file))}
    print(f"WROTE {file}, {facts['sheet']['bytes']} bytes")
    return facts


if __name__ == '__main__':
    if '--stage' in sys.argv:
        W.stage(sys.argv[sys.argv.index('--stage') + 1])
    elif '--sheet' in sys.argv:
        sheet()
    else:
        sys.exit(__doc__)
