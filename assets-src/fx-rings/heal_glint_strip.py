#!/usr/bin/env python3
"""A GLINT OF A HEAL GROWS IN, BEFORE AND AFTER, EVERY TICK OF ONE HEAL (Dec 12, 2026; the keeper's row O3435).

The fault: "THE FIRST GLINT OF A HEAL STANDS WHOLE ON THE HEAL'S FIRST TICK, WITH NO GROWING IN (RINGS.healGlints)".
The cure: src/world/effects/rings.ts (RINGS.healGlints `grow`, `growFrom`; motes()), the red first:
tests/world/effects/heal-first-glint.test.ts. This script makes NO still and removes nothing; it reads three sets of
stills made by the `stills` hand of assets-src/fx-rings/heal_points_sheet.py (ONE job of the dev page's own tool a
set: the page's own first ride of Borderland Keep level 1, the tick before the heal and every tick on end after it)
and writes ONE leaf and its record. Run from the repository's root:

  python3 -B assets-src/fx-rings/heal_glint_strip.py --before <folder> --after <folder> --none <folder>
          --cure <commit> --main <sha> --faults <file of words> [--look]
      the folders are under out/work/healpoints/; --cure is the commit of the cure (AFTER's painter is its painter,
      BEFORE's painter is the painter of its first parent); --main is said on the leaf, read by no one here;
      with --look the leaf and its record go to out/work/healpoints/leaves/glint-look-<n> (the first free n; nothing
      is written over), to be looked at before the faults are written; without it to assets-src/fx-rings/proof/,
      and the script stops if the record or the leaf stands there already.

PROVED before the leaf is written (the script stops where one fails), ON THE STILLS THEMSELVES AND THEIR RECORDS:
  1. AFTER's painter is the painter of --cure and BEFORE's is the painter of its first parent (their blobs at
     src/world/effects/rings.ts), two painters; the third set holds the heal muted and the two others do not;
  2. every still is the file its facts name (sha256), of one window and one seed; the three sets are every tick on
     end of one ride: tick for tick the knight at the same place, the bodies as many, the pixels a L equal;
  3. THE SETS ARE ONE PAGE BUT FOR THE HEAL, proved on the pictures and not by the commits (a set may be older than
     the cure's parent: the stills say whether the page moved): THE HEAL is what differs from the still with the
     heal muted; the ticks at which a heal is drawn are ONE RUN, the same in BEFORE and AFTER, with a tick before
     it and a tick after it in the sets at which the three stills are equal pixel for pixel; so outside the heal
     the three are equal at every tick;
  4. THE CURE TOUCHES THE GLINTS' FIRST TICKS ALONE: BEFORE and AFTER are NOT equal pixel for pixel at the heal's
     first tick; the ticks at which they differ are named, and at every other tick of the run they ARE equal;
     where they differ, every pixel that differs lies in ONE box a tick, no larger than GLINT_BOX px (one glint);
  5. THE SIZE, measured on the still: on the heal's first tick the heal as drawn (every pixel that differs from the
     muted still: the first glint and what is born with it) covers in AFTER under HALF the pixels it covers in
     BEFORE, in a box narrower and lower; and at no tick of the run does AFTER's heal cover more than BEFORE's.
No number of the game is typed here: the cuts, the times a pixel is drawn, GLINT_BOX and HALF are the sheet's own.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import heal_reads_sheet as H  # noqa: E402  (its readers alone: git, the guard's line)

PAINTER = 'src/world/effects/rings.ts'
WORK = 'out/work/healpoints/'
# The sheet's own frame, nothing of the game: the cut about the knight's place of the whole figure, px to the left, to
# the right, up and down; the px left about the heals' own box in the close cut; how many times a pixel is drawn in
# the close cut; the largest box (px a side) in which one tick's difference of BEFORE and AFTER may lie (one glint and
# its soft edge); the share of BEFORE's pixels AFTER's heal must stay under on the first tick.
ROOM = (70, 70, 150, 34)
EDGE = 10
TIMES = 2
GLINT_BOX = 64
HALF = 0.5
WINDOW_WORDS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}


def blob_of(commit):
    r = H.git('rev-parse', f'{commit}:{PAINTER}')
    if r.returncode != 0:
        S.die(f'{commit} holds no {PAINTER}: {r.stderr.strip()}')
    return r.stdout.strip()


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def main():
    p = argparse.ArgumentParser()
    for w in ('before', 'after', 'none', 'cure', 'main', 'faults'):
        p.add_argument(f'--{w}', required=True)
    p.add_argument('--look', action='store_true')
    a = p.parse_args()
    faults = Path(a.faults).read_text().strip()
    if not faults:
        S.die('the list of faults is empty')
    cure = H.git('rev-parse', '--verify', f'{a.cure}^{{commit}}').stdout.strip()
    parent = H.git('rev-parse', '--verify', f'{a.cure}^1^{{commit}}').stdout.strip()
    if not cure or not parent:
        S.die(f'no commit {a.cure}, or it has no parent')
    blobs = {'before': blob_of(parent), 'after': blob_of(cure)}
    if blobs['before'] == blobs['after']:
        S.die('the cure and its parent hold one painter')

    heads, facts = {}, {}
    for word, folder in (('before', a.before), ('after', a.after), ('none', a.none)):
        if not str(Path(folder)).startswith(WORK) or '..' in Path(folder).parts:
            S.die(f'{folder}: a folder under {WORK}')
        h = json.load(open(ROOT / folder / 'HEAD.json'))
        if h['painterOf'] is None or h['trial'] is not None:
            S.die(f'{folder}: a trial\'s stills go on no leaf')
        if h['painterBlob'] != blob_of(h['painterOf']):
            S.die(f'{folder}: its painter is not the painter of the commit it names')
        if word != 'none' and h['painterBlob'] != blobs[word]:
            S.die(f'{folder}: its painter ({h["painterBlob"]}) is not the painter wanted for {word} ({blobs[word]})')
        if bool(h['healMuted']) != (word == 'none') or h.get('riderHidden'):
            S.die(f'{folder}: the heal muted or not (or the knight hidden), against its place on the sheet')
        heads[word] = h
        j = json.load(open(ROOT / folder / f'FACTS-t{h["ticks"][0]}.json'))
        if j['replay'] is not None:
            S.die(f'{folder}: a stored ride, not the page\'s own')
        facts[word] = (j, {s['tick']: s for s in j['stills'] if s['mode'] == 'painted'})
    window = heads['after']['window']
    if any(h['window'] != window or h['ticks'] != heads['after']['ticks'] for h in heads.values()):
        S.die('the sets are not the same ticks of one window')
    ticks = heads['after']['ticks']
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        S.die('the stills are not every tick on end')
    seed = facts['after'][0]['seed']

    pics, place = {}, {}
    for t in ticks:
        fs = {}
        for word in ('before', 'after', 'none'):
            f = facts[word][1].get(t)
            if f is None:
                S.die(f'tick {t}: no still of it in {word}')
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != window or facts[word][0]['seed'] != seed:
                S.die(f'{path}: not the window {window} of the seed {seed}')
            if ('heal' in json.dumps(f.get('mutedRings', {}))) != (word == 'none') or f.get('riderHidden'):
                S.die(f'{path}: its facts name the heal muted or not (or the knight hidden), against its place on the sheet')
            fs[word] = f
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        for word in ('before', 'none'):
            if json.dumps(fs[word]['knight'], sort_keys=True) != json.dumps(fs['after']['knight'], sort_keys=True) or fs[word]['bodies'] != fs['after']['bodies'] or fs[word]['pxPerL'] != fs['after']['pxPerL']:
                S.die(f'tick {t}: the knight or the bodies do not stand alike in {word} and AFTER: not one ride')
        kn = fs['after']['knight'][0]
        place[t] = (int(kn['px']), int(kn['py']))    # for the cuts alone: no place is claimed on this leaf

    heal = {(word, t): (pics[word, t] != pics['none', t]).any(axis=2) for word in ('before', 'after') for t in ticks}
    runs = {}
    for word in ('before', 'after'):
        run = [t for t in ticks if heal[word, t].any()]
        if not run or run != list(range(run[0], run[-1] + 1)):
            S.die(f'{word}: the ticks at which a heal is drawn are {run}: one run is wanted')
        if run[0] == ticks[0] or run[-1] == ticks[-1]:
            S.die(f'{word}: the stills must hold a tick before the heal and one after its last')
        runs[word] = run
    if runs['before'] != runs['after']:
        S.die('the run of the heal is not the same ticks in BEFORE and AFTER')
    run = runs['after']
    quiet = [t for t in ticks if t not in run]   # there no heal is drawn in either: the three are equal pixel for pixel
    first, last = run[0], run[-1]
    h, w = pics['after', first].shape[:2]

    cells, differ = [], []
    for t in run:
        d = (pics['before', t] != pics['after', t]).any(axis=2)
        cell = {'tick': t, 'pxThatDifferBeforeAndAfter': int(d.sum()), 'healPx': {word: int(heal[word, t].sum()) for word in ('before', 'after')},
                'healBoxPx': {word: [b[2] - b[0], b[3] - b[1]] for word in ('before', 'after') for b in [box_of(heal[word, t])]}}
        if cell['healPx']['after'] > cell['healPx']['before']:
            S.die(f'tick {t}: AFTER\'s heal covers more pixels than BEFORE\'s ({cell["healPx"]}): the cure laid something larger')
        if d.any():
            b = box_of(d)
            cell['boxOfWhatDiffersPx'] = [b[0], b[1], b[2] - b[0], b[3] - b[1]]
            if b[2] - b[0] > GLINT_BOX or b[3] - b[1] > GLINT_BOX:
                S.die(f'tick {t}: what differs between BEFORE and AFTER lies in a box of {b[2] - b[0]}x{b[3] - b[1]} px, over {GLINT_BOX}: more than one glint differs')
            differ.append(t)
        cells.append(cell)
    if first not in differ:
        S.die(f'tick {first}, the heal\'s first: BEFORE and AFTER are equal pixel for pixel: nothing grew in')
    same = [t for t in run if t not in differ]
    if not same:
        S.die('BEFORE and AFTER differ at every tick of the heal: the cure reaches past the glints\' first ticks')
    c0 = cells[0]
    if not c0['healPx']['after'] < HALF * c0['healPx']['before']:
        S.die(f'tick {first}: AFTER\'s heal covers {c0["healPx"]["after"]} px, BEFORE\'s {c0["healPx"]["before"]}: not under {HALF} of it')
    if not (c0['healBoxPx']['after'][0] < c0['healBoxPx']['before'][0] and c0['healBoxPx']['after'][1] < c0['healBoxPx']['before'][1]):
        S.die(f'tick {first}: AFTER\'s heal is not narrower and lower than BEFORE\'s: {c0["healBoxPx"]}')

    # the close cut: every pixel of either heal at every tick with EDGE about it, about his place; the whole figure: ROOM
    x0, x1, y0, y1 = w, 0, h, 0
    for t in run:
        kx, ky = place[t]
        b = box_of(heal['before', t] | heal['after', t])
        x0, x1, y0, y1 = min(x0, b[0] - kx), max(x1, b[2] - kx), min(y0, b[1] - ky), max(y1, b[3] - ky)
    near = (-x0 + EDGE, x1 + EDGE, -y0 + EDGE, y1 + EDGE)

    def cut(word, t, room, times):
        kx, ky = place[t]
        bx = (kx - room[0], ky - room[2], kx + room[1], ky + room[3])
        if bx[0] < 0 or bx[1] < 0 or bx[2] > w or bx[3] > h:
            S.die(f'tick {t}: the cut about the knight runs past the window')
        c = pics[word, t][bx[1]:bx[3], bx[0]:bx[2]].astype(np.uint8)
        return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

    names = {'before': f'BEFORE (the painter of {parent[:8]})', 'after': f'AFTER (the painter of {cure[:8]}, the cure)'}
    rows = []
    for word in ('before', 'after'):
        rows.append((f'{names[word]}: THE TICKS AT WHICH THE TWO DIFFER, the heal alone and the knight\'s shoulders, each pixel drawn {TIMES} times. Under a cell: the tick, counted from the heal\'s first as 1; the pixels the heal covers; its box.',
                     [(f'{t - first + 1}: {c["healPx"][word]} px, {c["healBoxPx"][word][0]}x{c["healBoxPx"][word][1]}', cut(word, t, near, TIMES)) for t, c in zip(run, cells) if t in differ]))
    for word in ('before', 'after'):
        rows.append((f'{names[word]}: EVERY TICK OF THE HEAL in order, the knight whole, at the window\'s own size (a pixel a pixel).',
                     [(f'{t - first + 1}' + ('' if t in differ else ' ='), cut(word, t, ROOM, 1)) for t in run]))
    made = {word: heads[word]['made'] for word in heads}
    head = [
        f'The keeper\'s row O3435: "THE FIRST GLINT OF A HEAL STANDS WHOLE ON THE HEAL\'S FIRST TICK, WITH NO GROWING IN (RINGS.healGlints)". The cure ({cure}): a glint is laid small at its birth and is whole '
        f'a few ticks on, by even steps; under Reduce Motion nothing grows (not on this leaf: a test holds it). Its opacity, its place, its count and its whole size are kept; the motes are not touched.',
        f'The stills: the dev page\'s own first ride of Borderland Keep level 1 (seed {seed}, {WINDOW_WORDS[window]}\'s window {w}x{h}, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), '
        f'every tick from {ticks[0]} to {ticks[-1]}, three times: BEFORE (made {made["before"]}), AFTER (made {made["after"]}) and with the heal painted by nothing (the page\'s --mute heal, made {made["none"]}; not shown). '
        f'EVERY TICK OF THE HEAL IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The other three windows are NOT on this leaf.',
        f'PROVED by the script before this leaf was written, MEASURED ON THE STILLS THEMSELVES: three sets of one ride (tick for tick the knight at the same place, the bodies as many). THE HEAL is what differs from the '
        f'still with the heal muted: it is drawn on ticks {first} to {last}, ONE RUN of {len(run)} ticks, the same in the two; on the ticks {", ".join(str(t) for t in quiet)} the three stills ARE equal pixel for pixel, so '
        f'the three sets are one page but for the heal (the BEFORE set and the muted set are older than the cure\'s parent; this is why they may stand here). BEFORE and AFTER are NOT equal pixel for pixel at '
        f'{len(differ)} ticks of the run (counted from the heal\'s first as 1: {", ".join(str(t - first + 1) for t in differ)}; {min(c["pxThatDifferBeforeAndAfter"] for c in cells if c["tick"] in differ)} px differ at the least), '
        f'each time inside ONE box no larger than {GLINT_BOX} px a side (one glint); at the other {len(same)} ticks (marked =) they ARE equal pixel for pixel. '
        f'THE SIZE ON THE FIRST TICK, the heal as drawn (the first glint and what is born with it): BEFORE {c0["healPx"]["before"]} px in a box of {c0["healBoxPx"]["before"][0]}x{c0["healBoxPx"]["before"][1]} px; '
        f'AFTER {c0["healPx"]["after"]} px in a box of {c0["healBoxPx"]["after"][0]}x{c0["healBoxPx"]["after"][1]} px: under {HALF} of the pixels (wanted), narrower and lower. At no tick does AFTER\'s heal cover more pixels than BEFORE\'s.',
        S.LINE,
        H.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. A GLINT OF A HEAL GROWS IN: EVERY TICK OF ONE HEAL, BEFORE AND AFTER, a working look (the keeper\'s row O3435)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + faults])
    if a.look:
        n = 1
        while (ROOT / WORK / 'leaves' / f'glint-look-{n}').exists():
            n += 1
        S.OUT = ROOT / WORK / 'leaves' / f'glint-look-{n}'
    else:
        S.OUT = HERE / 'proof'
    record = S.OUT / f'heal-first-glint-{window}.measures.json'
    if record.exists():
        S.die(f'{record} stands: a record of a leaf is not written over')
    name, size = S.save(im, f'Dusk Knight - A glint of a heal grows in, every tick of one heal, BEFORE and AFTER, Borderland Keep level 1 from tick {first}, {WINDOW_WORDS[window]}, '
                            f'the painters of {parent[:8]} and {cure[:8]} - main {a.main[:8]}')
    out = {'window': window, 'main': a.main, 'cure': cure, 'itsParent': parent, 'painterBlobs': blobs, 'before': heads['before'], 'after': heads['after'], 'withTheHealMuted': heads['none'], 'seed': seed,
           'firstTickOfTheHeal': first, 'lastTickOfTheHeal': last, 'ticksEqualPixelForPixelInTheThree': quiet, 'ticksAtWhichBeforeAndAfterDiffer': differ, 'ticksOfTheRunAtWhichTheyAreEqual': same,
           'theLargestBoxOfOneTicksDifferencePxWanted': GLINT_BOX, 'theShareOfBeforesPixelsOnTheFirstTickWantedUnder': HALF, 'theShareMeasured': round(c0['healPx']['after'] / c0['healPx']['before'], 4),
           'closeCutAboutHisPlacePx': near, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': faults}
    record.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'first': first, 'last': last, 'quiet': quiet, 'differ': differ, 'share': out['theShareMeasured'], 'first tick': c0, 'near': near, 'leaf': out['leaf'], 'out': str(S.OUT)}))


if __name__ == '__main__':
    main()
