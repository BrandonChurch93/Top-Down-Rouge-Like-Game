#!/usr/bin/env python3
"""THE TOUGHER OGRE-KNIGHT'S CHEEK SPIKES RIDE WITH HIS HEAD, WIND-UP KEY 1, BEFORE AND AFTER (ROW O3349 of
work/OWED.md; found by a fresh eye on the sheets of row O3336, Dec 12, 2026).

  python3 assets-src/body-la1-ogre-knight-elite/helm-spikes-proof.py --stage after    on the tree after the cure
  python3 assets-src/body-la1-ogre-knight-elite/helm-spikes-proof.py --sheet          the sheet and its record

THE STAGE is the regular's own (assets-src/body-la1-ogre-knight/windup-proof.py, stage), told this folder, as
windup-height-proof.py runs it: the bodies' dev page draws this body alone by the game's own painter in his idle
and through his card, a still every EVERY ticks and at each change of key, on the page's flat ground and on the
palest and the darkest place of each shown window's still of land 1's painted floor. The pack the page reads is
this tree's own trial pack under out/work/bodies/pack; the game's is Q1's to make.
BEFORE is the stage `after` of row O3336's sheet (out/work/bodies/windup-height/after): the cure of row O3336 is the
tree this cure stands on, and that stage says its own tree.

The sheet: the source (the body without its head and the head's layer of the key, before and after, on a flat
ground); the game's own stills cut at the head, each pixel HEAD_ZOOM times, on both places, before over after,
through the tell while key 1 is drawn; and the same stills whole at 100 percent in each shown window. The script
stops where the last still of key 1 is one picture before and after, where a still of another key shown differs
by more than differ.SEEN of 255, and where the two stages cut two places of a floor.
No size is typed: the windows' px a L are the stills' own; the cut, the zoom and the gaps are the sheet's layout.
"""
import importlib.util, io, json, os, subprocess, sys
from PIL import Image, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PART = os.path.basename(HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402

spec = importlib.util.spec_from_file_location('windup_height_proof', os.path.join(HERE, 'windup-height-proof.py'))
H = importlib.util.module_from_spec(spec)
spec.loader.exec_module(H)
W = H.W

PROOF = os.path.join(HERE, 'proof')
KEY = H.KEY
# where each stage's stills lie under out/work/bodies: (the folder, the stage's name in it)
KEPT = {'before': ('windup-height', 'after'), 'after': ('helm-spikes', 'after')}
STAGES = (('before', 'BEFORE'), ('after', 'AFTER'))
STEM = "Dusk Knight - The tougher Ogre-Knight's cheek spikes ride with his head, wind-up key 1, before and after"
# the commit before the cure (the failing test): what the folder held before is read from it
BEFORE = '7d719412d38bcf5bc1fb0a43cc32e7a87ef1a835'
# the sheet's own layout: the times a pixel of the source, the room round the place of the source in its own heights
SOURCE_ZOOM, ROOM = 3, 1.0
# What a fresh eye would fault, written after the look at the sheet at its full size (the painter's word, no measure).
EYE = os.path.join(HERE, 'helm-spikes-eye.json')


def read(which):
    W.KEPT, name = KEPT[which]
    return W.read_stage(name)


def before_blob(path):
    r = subprocess.run(['git', 'cat-file', 'blob', f'{BEFORE}:assets-src/{PART}/{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        H.stop(f'the store does not hold assets-src/{PART}/{path} of {BEFORE}')
    return r.stdout


def source_rows(font):
    layers = (('crest/nohead/' + KEY + '.png', 'the body without its head'), ('crest/head/' + KEY + '.png', "the head's layer"))
    was = {f: Image.open(io.BytesIO(before_blob(f))).convert('RGBA') for f, _ in layers}
    now = {f: Image.open(os.path.join(HERE, f)).convert('RGBA') for f, _ in layers}
    for f, word in layers:
        if was[f].tobytes() == now[f].tobytes():
            H.stop(f'{word} of {KEY} is the same picture before and after')
    places = json.load(open(os.path.join(HERE, 'crest.json'))).get('rides', {}).get(KEY)
    if not places:
        H.stop(f'crest.json names no place under `rides` for {KEY}')
    xs, ys = [x for c in places for x, _ in c], [y for c in places for _, y in c]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    side = int(max(w, h) * ROOM)
    size = now[layers[0][0]].size
    cut = (max(0, min(xs) - side), max(0, min(ys) - side // 2), min(size[0], max(xs) + side // 2), min(size[1], max(ys) + side // 2))
    rows = []
    for name, held in (('BEFORE', was), ('AFTER', now)):
        cells = []
        for f, word in layers:
            ground = Image.new('RGBA', held[f].size, H.PAPER + (255,))
            ground.alpha_composite(held[f])
            im = ground.convert('RGB').crop(cut)
            cells.append((im.resize((im.width * SOURCE_ZOOM, im.height * SOURCE_ZOOM), Image.NEAREST), word))
        rows.append((f"{name}, the source on the keys' canvas, no floor, each pixel {SOURCE_ZOOM} times: the body of {KEY} without its head (what shows where the head has travelled from); the head's layer", W.strip(cells, font)))
    return rows, {'cutOfTheSource': list(cut), 'layers': [f for f, _ in layers], 'place': places}


def window(stages, w, font, zoomed):
    cols = {which: H.columns(by, w) for which, (by, _) in stages.items()}
    if cols['before'] != cols['after']:
        H.stop(f'{w}: the two stages do not hold the same ticks')
    shown = cols['before']
    tell = [c for c in shown if c[0] == 'card' and c[2].endswith('key 1')]
    reach = None
    for which, (by, _) in stages.items():
        for clip, t, _ in shown:
            m = W.body_of(by[(w, clip, 'flat', t)])
            reach = m if reach is None else (reach | m)
    xs, ys = np.where(reach.any(axis=0))[0], np.where(reach.any(axis=1))[0]
    bw, bh = int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min())
    whole = (max(0, int(xs.min()) - 2 * W.GAP), max(0, int(ys.min()) - 2 * W.GAP), min(reach.shape[1], int(xs.max()) + 1 + 2 * W.GAP), min(reach.shape[0], int(ys.max()) + 1 + 4 * W.GAP))
    head = (int(xs.min()) + int(bw * H.HEAD_CUT[0]), max(0, int(ys.min()) - 2 * W.GAP), int(xs.min()) + int(bw * H.HEAD_CUT[2]), int(ys.min()) + int(bh * H.HEAD_CUT[3]))
    rows, differs = [], []
    for floor in ('palest', 'darkest'):
        for clip, t, word in shown:
            a, b = (Image.open(stages[s][0][(w, clip, floor, t)]['path']) for s in ('before', 'after'))
            what = f'{w}, {floor}, {word}: before and after'
            m, most = differ.measure(a, b), H.worst(a, b)
            cured = (clip, t, word) in tell
            if (clip, t, word) == tell[-1]:
                differ.must_differ(a, b, what)
                if m[1] == 0:
                    H.stop(f'{what}: no pixel differs by more than {differ.SEEN} of 255: the cure is not seen where the head has travelled furthest')
            elif not cured and (m is None or m[1] > 0):
                H.stop(f'{what}: a still of a key the cure does not touch differs by more than {differ.SEEN} of 255 in the two stages')
            differs.append({'floor': floor, 'still': word, 'cured': cured, 'differPx': m[0], 'byMoreThanSeenPx': m[1], 'mostOf255': most})
        if zoomed:
            for which, name in STAGES:
                by = stages[which][0]
                cells = []
                for clip, t, word in tell:
                    im = Image.open(by[(w, clip, floor, t)]['path']).convert('RGB').crop(head)
                    cells.append((im.resize((im.width * H.HEAD_ZOOM, im.height * H.HEAD_ZOOM), Image.NEAREST), word))
                rows.append((f"{name}, the game's own stills, the {floor} place of the floor ({W.NAMES[w]}), each pixel {H.HEAD_ZOOM} times: the head through the tell while its key 1 is drawn, a still every {W.EVERY} ticks", W.strip(cells, font)))
    for floor in ('palest', 'darkest'):
        for which, name in STAGES:
            by = stages[which][0]
            cells = [(Image.open(by[(w, clip, floor, t)]['path']).convert('RGB').crop(whole), word) for clip, t, word in shown[1:]]
            rows.append((f"{name}, the {floor} place of the floor, 100 percent ({W.NAMES[w]}): the tell's stills while its key 1 is drawn; the first still of its next key", W.strip(cells, font)))
    st = stages['before'][0][(w, 'card', 'flat', tell[0][1])]
    return rows, {'pxPerL': st['pxPerL'], 'zoom': st['zoom'], 'stills': [word for _, _, word in shown], 'cutAtTheHead': list(head), 'beforeAndAfterDiffer': differs}


def sheet():
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    stages = {which: read(which) for which, _ in STAGES}
    if json.dumps(stages['before'][1]['floors'], sort_keys=True) != json.dumps(stages['after'][1]['floors'], sort_keys=True):
        H.stop('the two stages cut two places of the floor')
    seed = json.load(open(os.path.join(ROOT, W.look.STILLS)))['seed']
    rows, source = source_rows(font)
    facts = {'made': f'assets-src/{PART}/helm-spikes-proof.py --sheet', 'seed': seed, 'every': W.EVERY, 'zoom': H.HEAD_ZOOM, 'source': source,
             'stages': {which: {'stills': 'out/work/bodies/' + '/'.join(KEPT[which]), 'tree': said['tree'], 'floors': said['floors']} for which, (_, said) in stages.items()}, 'windows': {}}
    others = cured = 0
    for i, w in enumerate(W.SHOWN):
        more, facts['windows'][w] = window(stages, w, font, i == 0)
        rows += more
        others = max([others] + [d['mostOf255'] for d in facts['windows'][w]['beforeAndAfterDiffer'] if not d['cured']])
        cured = max([cured] + [d['byMoreThanSeenPx'] for d in facts['windows'][w]['beforeAndAfterDiffer'] if d['cured']])
    eye = json.load(open(EYE))['lines'] if os.path.isfile(EYE) else ['WHAT A FRESH EYE WOULD FAULT: not yet looked at.']
    words = [
        f"THE BODY ALONE, as the game's own painter draws it (the bodies' dev page, each stage's own trial pack of its tree, his card's own clip), seed {seed}: the first two rows are the source, not the game; "
        f"every row under them is the game's own stills, at {H.HEAD_ZOOM} times a pixel by the nearest pixel at the head ({W.NAMES[W.SHOWN[0]]}), then whole at 100 percent ({' and '.join(W.NAMES[x] for x in W.SHOWN)}).",
        f"THE FAULT (row O3349): the head is a layer of its own that travels through the tell (crest.py, crest.json: an oval a key holds the head). In {KEY} the helm's two cheek spikes stand outside the oval: the oval cut them in two, "
        "the half outside it stayed on the body, and the body was filled behind the other half. A brown patch and half a spike stood in the air right of the face once the head had travelled.",
        "THE CURE, by code, no take and no paint by hand: crest.json names the spikes' place under `rides`; crest.py sends the whole of such a place with the head, leaves the ground under it, and makes the body's dark rim "
        f"there anew by the plan's own widths (game-plan/BALANCE-feel.md l.214). The makers run again move the four layers of {KEY} under crest/ and no other file.",
        f"PROVED by the script: the last still of key 1 differs before and after on each place and in each window (at most {cured} px of a still by more than {differ.SEEN} of 255); every still of another key shown parts from its twin by "
        f"{others} of 255 at most on a channel (each stage's trial pack is made anew). helm-spikes.json holds the counts.",
        "IN NO GAME YET: node pipeline/art/pack.mjs --check is red on the cure until the sheets' builder packs anew; it rides in no round by itself. A WORKING PICTURE, not called finished (the look sample is not yet approved).",
        *eye,
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the palest and the darkest place of each window's still of it.",
        W.STATUS,
        'BEFORE: ' + stages['before'][1]['tree'] + ' (the stage `after` of row O3336, STATED the tree of 6a8c9bec; the source of ' + BEFORE[:8] + '). AFTER: ' + stages['after'][1]['tree'] + '.',
    ]
    out = S.legend(W.stack(rows, bold), f"THE TOUGHER OGRE-KNIGHT'S CHEEK SPIKES RIDE WITH HIS HEAD, wind-up key 1, before and after, the body alone, {S.main_of()}", words)
    names = sorted(f for f in os.listdir(PROOF) if f.startswith(STEM))
    for f in names:
        os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {S.main_of()} - {out.width}x{out.height}.jpg"
    facts['sheet'] = {'file': file, 'bytes': S.write(out, os.path.join(PROOF, file))}
    facts['eye'] = eye
    json.dump(facts, open(os.path.join(PROOF, 'helm-spikes.json'), 'w'), indent=1)
    print(f"WROTE {file}, {facts['sheet']['bytes']} bytes")


if __name__ == '__main__':
    if sys.argv[1:] == ['--stage', 'after']:
        W.KEPT = KEPT['after'][0]
        W.stage('after')
    elif '--sheet' in sys.argv:
        sheet()
    else:
        sys.exit(__doc__)
