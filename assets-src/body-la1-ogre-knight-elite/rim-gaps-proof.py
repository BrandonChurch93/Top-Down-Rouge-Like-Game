#!/usr/bin/env python3
"""THE DARK EDGE CLOSES A HOLE OF A TOUGHER BODY THAT THE RIM LEAVES NO FLOOR IN, BEFORE AND AFTER (ROW O3370 of
work/OWED.md; found blind by floor reader 4 on Dec 12, 2026: a flat gold fleck in the gap between the tougher
Ogre-Knight's arm and his belly).

  python3 assets-src/body-la1-ogre-knight-elite/rim-gaps-proof.py --stage after    on the tree after the cure
  python3 assets-src/body-la1-ogre-knight-elite/rim-gaps-proof.py --sheet          the sheet and its record

THE STAGE is the regular's own (assets-src/body-la1-ogre-knight/windup-proof.py, stage), told this folder, as
windup-height-proof.py and helm-spikes-proof.py run it: the bodies' dev page draws this body alone by the game's
own painter in his idle and through his card, a still every EVERY ticks and at each change of key, on the page's
flat ground and on the palest and the darkest place of each shown window's still of land 1's painted floor. The
pack the page reads is this tree's own trial pack under out/work/bodies/pack; the game's is Q1's to make.
BEFORE is the stage `after` of row O3349's sheet (out/work/bodies/helm-spikes/after): the cure of row O3349 is
the tree this cure stands on, and that stage says its own tree.

The sheet: the source (the key as the game lays it whole, baked/, of the four tougher parts this cure reaches,
each cut at the largest hole the cure closes in it, before and after, on a flat ground); the game's own stills of
the tougher Ogre-Knight cut at his largest closed hole, each pixel GAP_ZOOM times, on both places, before over
after, through the tell while its key 1 is drawn; and the same stills whole at 100 percent in each shown window.
The script stops where a part's key is one picture before and after, where the first still of the tell does not
differ at the hole by more than differ.SEEN of 255, and where the two stages cut two places of a floor.
A sheet over the sheets' limit (S.LIMIT) is cut by its pairs of rows (a BEFORE row and the AFTER row under it,
never parted), in their order, into parts that each stay under it: every part wears the whole legend and says
which part of how many it is.
No size is typed: the windows' px a L are the stills' own; the cuts, the zooms and the gaps are the sheet's layout.
"""
import importlib.util, io, json, os, subprocess, sys
from PIL import Image, ImageFont
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PART = os.path.basename(HERE)
COMMON = os.path.join(HERE, '..', 'body-common')
sys.path.insert(0, COMMON)
import sheet as S   # noqa: E402
import differ       # noqa: E402


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


H = module('windup_height_proof', os.path.join(HERE, 'windup-height-proof.py'))
W = H.W

PROOF = os.path.join(HERE, 'proof')
KEY = H.KEY
# the tougher parts the cure reaches (tests/world/bodies/rim-gaps.test.ts holds the same four), this one first
PARTS = (PART, 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-brigand-crossbowman-elite')
# where each stage's stills lie under out/work/bodies: (the folder, the stage's name in it)
KEPT = {'before': ('helm-spikes', 'after'), 'after': ('rim-gaps', 'after')}
STAGES = (('before', 'BEFORE'), ('after', 'AFTER'))
STEM = "Dusk Knight - The dark edge closes a hole of a tougher body that the rim leaves no floor in, before and after"
# the commit before the cure (the failing test): what the folders held before is read from it
BEFORE = '64b5330f203b24d543515239352e284ef2e3947e'
# the sheet's own layout: the times a pixel of the source and of a still at the hole, the room round the hole in its own sizes
SOURCE_ZOOM, GAP_ZOOM, ROOM = 3, 4, 3.0
# the sheet's own layout: a part is closed where one more pair of rows would bring it over this share of the sheets' limit (S.LIMIT)
FIT = 0.95
# What a fresh eye would fault, written after the look at the sheet at its full size (the painter's word, no measure).
EYE = os.path.join(HERE, 'rim-gaps-eye.json')


def read(which):
    W.KEPT, name = KEPT[which]
    return W.read_stage(name)


def git(*words):
    r = subprocess.run(['git', *words], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        H.stop('git ' + ' '.join(words) + ': ' + r.stderr.decode()[:200])
    return r.stdout


def largest_closed(part):
    """The key of a part in which the cure closes the largest hole, by the part's gaps.json and the pictures before and after: (px, key, the hole's box, the key before)."""
    said = json.load(open(os.path.join(ROOT, 'assets-src', part, 'gaps.json')))['keys']
    if not said:
        H.stop(f'{part}: gaps.json names no key')
    best = None
    for key in ([KEY] if part == PART and KEY in said else sorted(said)):
        was = Image.open(io.BytesIO(git('cat-file', 'blob', f'{BEFORE}:assets-src/{part}/baked/{key}.png'))).convert('RGBA')
        now = Image.open(os.path.join(ROOT, 'assets-src', part, 'baked', key + '.png')).convert('RGBA')
        if was.size != now.size:
            H.stop(f'{part}: baked/{key}.png is of two sizes before and after')
        where = (np.asarray(was).astype(int) != np.asarray(now).astype(int)).any(axis=2)
        if not where.any():
            continue
        marked, n = nd.label(where)
        sizes = np.asarray(nd.sum(where, marked, range(1, n + 1)))
        i = int(sizes.argmax())
        ys, xs = np.nonzero(marked == i + 1)
        got = (float(sizes[i]), key, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), was)
        if best is None or got[0] > best[0]:
            best = got
    if best is None:
        H.stop(f'{part}: no key that gaps.json names differs from its picture of {BEFORE[:8]}')
    return best


def source_rows(font):
    cells, facts = {'BEFORE': [], 'AFTER': []}, {}
    for part in PARTS:
        px, key, box, was = largest_closed(part)
        now = Image.open(os.path.join(ROOT, 'assets-src', part, 'baked', key + '.png')).convert('RGBA')
        if was.tobytes() == now.tobytes():
            H.stop(f'{part}: baked/{key}.png is the same picture before and after')
        side = int(max(box[2] - box[0], box[3] - box[1]) * ROOM)
        cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
        cut = (max(0, cx - side), max(0, cy - side), min(now.width, cx + side), min(now.height, cy + side))
        for name, held in (('BEFORE', was), ('AFTER', now)):
            ground = Image.new('RGBA', held.size, H.PAPER + (255,))
            ground.alpha_composite(held)
            im = ground.convert('RGB').crop(cut)
            cells[name].append((im.resize((im.width * SOURCE_ZOOM, im.height * SOURCE_ZOOM), Image.NEAREST), f'{part[len("body-la1-"):]}, {key}'))
        facts[part] = {'key': key, 'largestHolePx': px, 'hole': list(box), 'cutOfTheSource': list(cut)}
    rows = [(f"{name}, the source on the keys' canvas, no floor and NO RIM, each pixel {SOURCE_ZOOM} times: the key as the game lays it whole (baked/), cut at the largest hole the cure closes in it: "
             "the paper shows through the hole before, the dark edge fills it after", W.strip(cells[name], font)) for name in ('BEFORE', 'AFTER')]
    return rows, facts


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
    whole = (max(0, int(xs.min()) - 2 * W.GAP), max(0, int(ys.min()) - 2 * W.GAP), min(reach.shape[1], int(xs.max()) + 1 + 2 * W.GAP), min(reach.shape[0], int(ys.max()) + 1 + 4 * W.GAP))
    # the hole in the still: where the first still of the tell differs most widely before and after, on the flat ground
    first = tell[0]
    a, b = (np.asarray(Image.open(stages[s][0][(w, first[0], 'flat', first[1])]['path']).convert('RGB')).astype(int) for s in ('before', 'after'))
    if a.shape != b.shape:
        H.stop(f'{w}: the first still of the tell is of two sizes in the two stages')
    seen = np.abs(a - b).max(axis=2) > differ.SEEN
    marked, n = nd.label(seen)
    if not n:
        H.stop(f'{w}: the first still of the tell differs nowhere by more than {differ.SEEN} of 255: the cure is not seen')
    sizes = np.asarray(nd.sum(seen, marked, range(1, n + 1)))
    gy, gx = np.nonzero(marked == int(sizes.argmax()) + 1)
    side = int(max(gx.max() + 1 - gx.min(), gy.max() + 1 - gy.min()) * ROOM)
    cx, cy = int(gx.mean()), int(gy.mean())
    gap = (max(0, cx - side), max(0, cy - side), min(a.shape[1], cx + side), min(a.shape[0], cy + side))
    rows, differs = [], []
    for floor in ('palest', 'darkest'):
        for clip, t, word in shown:
            p, q = (Image.open(stages[s][0][(w, clip, floor, t)]['path']) for s in ('before', 'after'))
            what = f'{w}, {floor}, {word}: before and after'
            m, most = differ.measure(p, q), H.worst(p, q)
            if (clip, t, word) == first:
                differ.must_differ(p, q, what)
                if m is None or m[1] == 0:
                    H.stop(f'{what}: no pixel differs by more than {differ.SEEN} of 255: the cure is not seen on this place')
            differs.append({'floor': floor, 'still': word, 'first': (clip, t, word) == first, 'differPx': None if m is None else m[0], 'byMoreThanSeenPx': None if m is None else m[1], 'mostOf255': most})
        if zoomed:
            for which, name in STAGES:
                by = stages[which][0]
                cells = []
                for clip, t, word in tell:
                    im = Image.open(by[(w, clip, floor, t)]['path']).convert('RGB').crop(gap)
                    cells.append((im.resize((im.width * GAP_ZOOM, im.height * GAP_ZOOM), Image.NEAREST), word))
                rows.append((f"{name}, the game's own stills, the {floor} place of the floor ({W.NAMES[w]}), each pixel {GAP_ZOOM} times: the gap between his arm and his belly through the tell while its key 1 is drawn, a still every {W.EVERY} ticks", W.strip(cells, font)))
    for floor in ('palest', 'darkest'):
        for which, name in STAGES:
            by = stages[which][0]
            cells = [(Image.open(by[(w, clip, floor, t)]['path']).convert('RGB').crop(whole), word) for clip, t, word in tell]
            rows.append((f"{name}, the {floor} place of the floor, 100 percent ({W.NAMES[w]}): the tell's stills while its key 1 is drawn", W.strip(cells, font)))
    st = stages['before'][0][(w, 'card', 'flat', first[1])]
    return rows, {'pxPerL': st['pxPerL'], 'zoom': st['zoom'], 'stills': [word for _, _, word in shown], 'cutAtTheHole': list(gap), 'largestDifferPx': int(sizes.max()), 'beforeAndAfterDiffer': differs}


def sheet():
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)
    stages = {which: read(which) for which, _ in STAGES}
    if json.dumps(stages['before'][1]['floors'], sort_keys=True) != json.dumps(stages['after'][1]['floors'], sort_keys=True):
        H.stop('the two stages cut two places of the floor')
    seed = json.load(open(os.path.join(ROOT, W.look.STILLS)))['seed']
    under = git('merge-base', 'HEAD', 'origin/main').decode().strip()
    rows, source = source_rows(font)
    gaps = {p: json.load(open(os.path.join(ROOT, 'assets-src', p, 'gaps.json'))) for p in PARTS}
    closed = {p: {'keys': len(g['keys']), 'holes': sum(k['holes'] for k in g['keys'].values()), 'px': sum(k['px'] for k in g['keys'].values()), 'reachPx': g['reachPx'], 'clearancePx': g['clearancePx'], 'narrowGapsLeft': g['narrowGapsLeft']} for p, g in gaps.items()}
    facts = {'made': f'assets-src/{PART}/rim-gaps-proof.py --sheet', 'seed': seed, 'every': W.EVERY, 'zoom': GAP_ZOOM, 'over': under, 'source': source, 'closed': closed,
             'stages': {which: {'stills': 'out/work/bodies/' + '/'.join(KEPT[which]), 'tree': said['tree'], 'floors': said['floors']} for which, (_, said) in stages.items()}, 'windows': {}}
    least = None
    for i, w in enumerate(W.SHOWN):
        more, facts['windows'][w] = window(stages, w, font, i == 0)
        rows += more
        least = min(x for x in [least, *[d['byMoreThanSeenPx'] for d in facts['windows'][w]['beforeAndAfterDiffer'] if d['first']]] if x is not None)
    eye = json.load(open(EYE))['lines'] if os.path.isfile(EYE) else ['WHAT A FRESH EYE WOULD FAULT: not yet looked at.']
    said = '; '.join(f"{p[len('body-la1-'):]} {c['holes']} holes in {c['keys']} keys, {c['px']} px of the keys' own" for p, c in closed.items())
    left = '; '.join(f"{p[len('body-la1-'):]} {c['narrowGapsLeft']}" for p, c in closed.items())
    words = [
        f"THE FIRST TWO ROWS are the source of four parts, not the game, and wear no rim. Every row under them is the tougher Ogre-Knight alone as the game's own painter draws him (the bodies' dev page, each stage's own trial pack of its tree, "
        f"his card's own clip), seed {seed}: at {GAP_ZOOM} times a pixel by the nearest pixel at the gap ({W.NAMES[W.SHOWN[0]]}), then whole at 100 percent ({' and '.join(W.NAMES[x] for x in W.SHOWN)}).",
        "THE FAULT (row O3370; floor reader 4, blind, at the game's size): the elite rim is the body's own shape laid round it in the rim's dark and then in its gold (src/world/bodies/regular.ts, RIM_ROUND; "
        "game-plan/LEAD-RULINGS.md l.232), so its two lines stand inside every hole of the body. A hole narrower than the rim's two sides holds no floor and reads as a flat gold fleck on the body: the gap between his arm and his belly.",
        "THE CURE, by code, no take and no paint by hand: assets-src/body-common/rim-gaps.py, run by each tougher part's make.py, lays the plan's edge dark (game-plan/BALANCE-feel.md l.214) in edge/<key>.png over every hole whose "
        "every pixel lies within the rim's reach of the body at the smaller of the plan's two proofs; the key itself stays its regular's file; baked/ and crest/ follow by bake.py and crest.py. A hole the rim leaves floor in stays a hole.",
        "LEFT AS IT LIES, by the plan's own line (BALANCE-feel.md l.214, \"do not fill background bracketed by foreground within two pixels of clearance\"): a hole that is one of the plan's narrow gaps. The gold still stands in those, "
        f"no wider than the dark edge's clearance: {left} (the maker's count, gaps.json).",
        f"CLOSED, by each part's gaps.json: {said}.",
        f"PROVED by the script: the key shown of each part is another picture before and after; the first still of the tell differs at the gap on each place and in each window (at least {least} px of a still by more than {differ.SEEN} of 255). "
        "rim-gaps.json holds the counts. Every key of the part is made anew, so every still may differ.",
        "IN NO GAME YET, AND RED IN TWO PLACES UNTIL THE SHEETS' BUILDER PACKS ANEW AND THE JUDGE RUNS AGAIN: tests/world/bodies/outline-judge.test.ts for the four parts and node pipeline/art/pack.mjs --check. "
        "A WORKING PICTURE, not called finished (the look sample is not yet approved).",
        *eye,
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the palest and the darkest place of each window's still of it.",
        W.STATUS,
        f"THE TREES: BEFORE {stages['before'][1]['tree']} (the stage `after` of row O3349; the source of {BEFORE}). AFTER {stages['after'][1]['tree']}. Both stand over {under} and not over 02dfdff035c829feb1a1b9021385ca3a125d15e6.",
    ]
    title = f"THE DARK EDGE CLOSES A HOLE OF A TOUGHER BODY THAT THE RIM LEAVES NO FLOOR IN, before and after, the tougher Ogre-Knight alone, over {under[:8]}"

    def laid(some, i, n):
        said = [] if n == 1 else [f"THIS IS PART {i} OF {n} of one sheet, cut in its order at the sheets' limit of size, a BEFORE row always with its AFTER row. The words under are the whole sheet's: the source's two rows lead part 1."]
        out = S.legend(W.stack(some, bold), title + ('' if n == 1 else f', part {i} of {n}'), said + words)
        held = io.BytesIO()
        out.convert('RGB').save(held, 'JPEG', quality=92)
        return out, held.tell()

    pairs = [rows[i:i + 2] for i in range(0, len(rows), 2)]
    if any(len(p) != 2 or not p[0][0].startswith('BEFORE') or not p[1][0].startswith('AFTER') for p in pairs):
        H.stop('the rows are not pairs of a BEFORE row and its AFTER row')
    parts = [[]]
    for pair in pairs:
        if parts[-1] and laid(parts[-1] + pair, len(parts), len(rows))[1] > S.LIMIT * FIT:
            parts.append([])
        parts[-1] += pair
    for f in sorted(f for f in os.listdir(PROOF) if f.startswith(STEM)):
        os.remove(os.path.join(PROOF, f))
    facts['sheets'] = []
    for i, some in enumerate(parts, 1):
        out, _ = laid(some, i, len(parts))
        file = f"{STEM}, {'' if len(parts) == 1 else f'part {i} of {len(parts)}, '}over {under[:8]} - {out.width}x{out.height}.jpg"
        facts['sheets'].append({'file': file, 'bytes': S.write(out, os.path.join(PROOF, file)), 'rows': [word for word, _ in some]})
        print(f"WROTE {file}, {facts['sheets'][-1]['bytes']} bytes, {len(some)} rows")
    facts['eye'] = eye
    json.dump(facts, open(os.path.join(PROOF, 'rim-gaps.json'), 'w'), indent=1)


if __name__ == '__main__':
    if sys.argv[1:] == ['--stage', 'after']:
        W.KEPT = KEPT['after'][0]
        W.stage('after')
    elif '--sheet' in sys.argv:
        sheet()
    else:
        sys.exit(__doc__)
