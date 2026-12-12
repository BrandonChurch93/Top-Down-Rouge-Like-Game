#!/usr/bin/env python3
"""
THE FIREBALL'S OWN BLAST AS THE GAME DRAWS IT, EVERY TICK, BEFORE AND AFTER TWO CURES (src/world/effects/open.ts,
fireballBlast, by the fit fireballOf of weapons.ts; game-plan/BALANCE-weapons.md, the Fireball). NO TAKE.

  the lead's word of Dec 10, 2026, 10:17 PM MT (fx92): "THE FIREBALLS OWN BLAST at 1.40 times its circle: the same line
  holds for it as for the burst, within a tenth before the piece is called finished, a failing test first"; and: "no look
  that moves is listed for a round on stills alone; a strip of every step in motion ... goes with the head".

THREE PAGES, ONE RIDE, the dev page's own first ride with the Fireball as the starter (nothing is laid by the page: the
rules fire the weapon and the scene lists the rules' own circle):
  AFTER   the head of the looks line;
  BEFORE  a LOCAL TRIAL, never pushed: that head with fireballBlast as it stood before the two cures;
  NONE    a LOCAL TRIAL, never pushed: that head with fireballBlast laying nothing: the twin the paint is measured against.
On each page, the tree clean:
  node src/world/effects/dev/still.mjs --starter fireball --windows wide --packed public/assets --out out/work/<dir>
       --bare --keeplooks fireball --keys <cast>:x@<a>+<a+1>+...      (the ticks after the cast, from two before the
       blast lands to two after the scene lets its circle go; the casts by `--starter fireball --shapes 600,1800`)
  and a HEAD.json beside the stills: {"commit": the page's, "trackedOrNewFilesChanged": 0, "made": ...}.
  python3 assets-src/fx-fireball/blast_sheet.py --before <dir> --after <dir> --none <dir> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. each page's tree was clean; AFTER's commit is the commit that last moved src/ of this tree; BEFORE and NONE each differ
     from it under src/ in src/world/effects/open.ts alone (git);
  2. the three sets are one ride: tick for tick the knight, the bodies and the Fireball's circle as the scene lists it are
     equal; the circle is one, of the first rank's radius by the data's name (no Area: no ride of the page reaches more);
  3. before the blast lands and after the scene lets the circle go, BEFORE and AFTER are each EQUAL PIXEL FOR PIXEL to
     NONE; from the landing to the last tick the scene lists the circle each is NOT equal to NONE, and BEFORE is NOT equal
     to AFTER; the ticks the blast hurts are the data's (`w_fireball_hit_s` by `sim_step_hz`) and the ticks the scene
     keeps the circle are the scene's (SHAPE_KEPT_S of src/scenes/level/kinds.ts), read by name and counted on the stills;
  4. THE REACH: the farthest pixel of paint from the circle's place as the scene lists it, over the circle's radius: AFTER
     within a tenth on its farthest tick and on no tick past the tenth; BEFORE past the tenth (else the leaf's claim is
     false);
  5. THE PLACE: on every tick the blast hurts the middle of the paint's box lies within ALLOW_PX of the circle's place
     (the offset is said, 0 wanted);
  6. AFTER's paint is nowhere larger than the pack's own frames;
  7. THE END: the paint of each tick WEIGHED (every channel's distance from the twin, summed over the still): AFTER falls
     on every tick from its strongest to nothing, no step takes more than END_STEP of the strongest, and the step from
     the last kept tick to nothing is the smallest; BEFORE stands on the kept ticks and is gone in one step that is NOT
     the smallest (else the leaf's claim is false).
No number of the game is typed here: the radius, the hit's time and the ticks a second are the data's by name, the frames'
sizes the pack's (public/assets/common/pack.json), the scene's kept time the scene's file's.
"""
import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
LOOK = 'fireball'
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the twin's (of 255): the burst's own line (assets-src/fx-hatchet/burst_sheet.py)
ALLOW_PX = 3.0    # the middle of the paint's BOX is read; the two pictures are turned by the place's own turn and their soft edge is not even about the anchor
TENTH = 0.1       # the lead's word (fx90, fx92): within a tenth of the circle
END_STEP = 0.3    # the most of the strongest tick's paint that may go between two ticks (the burst's own share, tests/world/effects/hatchet-burst.test.ts)
HALF = 184        # px of the ground a cell holds each way from the circle's place (the script stops if paint lies past it)
FRAMES = ('fx-fireball/blast', 'fx-fireball/embers')
RADII = 'w_fireball_radius_L'
OPEN = 'src/world/effects/open.ts'
RING = (236, 236, 240)   # the sheet's own line for the circle the rules hurt in: drawn by the sheet over a copy of a still, never by the game


def ringed(cell, cx, cy, r):
    im = Image.fromarray(cell.copy())
    ImageDraw.Draw(im).ellipse((cx - r, cy - r, cx + r, cy + r), outline=RING, width=1)
    return np.asarray(im)


def pic(path):
    return np.asarray(Image.open(ROOT / path).convert('RGB')).astype(np.int16)


def page(folder):
    head = json.loads((S.WORK / folder / 'HEAD.json').read_text())
    if head['trackedOrNewFilesChanged'] != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    j = json.loads((S.WORK / folder / f'keys-{WINDOW}-bare.json').read_text())
    return head, j, sorted(j['stills'], key=lambda s: s['tick'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--before', required=True)
    ap.add_argument('--after', required=True)
    ap.add_argument('--none', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()

    (hb, jb, sb), (ha, ja, sa), (hn, jn, sn) = page(a.before), page(a.after), page(a.none)
    commit = R.git('log', '-1', '--format=%H', '--', 'src').stdout.strip()
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die('src/ of the tree is not the commit that last moved it: commit first, then the stills')
    if R.git('diff', '--quiet', commit, ha['commit'], '--', 'src').returncode != 0:
        S.die(f'AFTER ({ha["commit"][:8]}) is not src/ of this tree ({commit[:8]})')
    for word, h in (('BEFORE', hb), ('NONE', hn)):
        moved = R.git('diff', '--name-only', ha['commit'], h['commit'], '--', 'src').stdout.split()
        if moved != [OPEN]:
            S.die(f'{word} ({h["commit"][:8]}) differs from AFTER under src/ in {moved}: {OPEN} alone is wanted')
    if not (ja['seed'] == jb['seed'] == jn['seed']) or not ([s['tick'] for s in sa] == [s['tick'] for s in sb] == [s['tick'] for s in sn]):
        S.die('the three sets are not the same ticks of one seed')
    hz = S.setting('sim_step_hz')
    kept_s = re.search(r'^export const SHAPE_KEPT_S = ([0-9.]+);', (ROOT / 'src/scenes/level/kinds.ts').read_text(), re.M)
    if not kept_s:
        S.die('src/scenes/level/kinds.ts says no SHAPE_KEPT_S')
    kept = round(float(kept_s.group(1)) * hz)
    hit = round(S.setting('w_fireball_hit_s') * hz)
    radius_l = S.setting(RADII)[0]
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    fr = {k: pack['frames'][k] for k in FRAMES}
    file_w, file_h = max(f['w'] for f in fr.values()), max(f['h'] for f in fr.values())

    c = None
    ticks, cells = [], {'before': {}, 'after': {}, 'none': {}, 'ringedBefore': {}, 'ringedAfter': {}}
    for s, b, n in zip(sa, sb, sn):
        if not (s['rider'] == b['rider'] == n['rider']) or not (s['bodies'] == b['bodies'] == n['bodies']):
            S.die(f'tick {s["tick"]}: the three stills are not one moment of one ride')
        cs = [[x for x in f['shapes'] if x['look'] == LOOK] for f in (s, b, n)]
        if not (cs[0] == cs[1] == cs[2]) or len(cs[0]) > 1 or (cs[0] and cs[0][0]['shape'] != 'circle'):
            S.die(f'tick {s["tick"]}: the scene does not list one circle of the Fireball, the same on the three pages')
        if not cs[0] and not ticks:
            S.die(f'tick {s["tick"]}: the first still must hold the circle')
        # a tick after the scene has let the circle go: the cell is cut where the circle was last listed (its place in the window of the tick before)
        listed = bool(cs[0])
        c = cs[0][0] if listed else c   # noqa: F821
        if abs(c['sizeL'] - radius_l) > 1e-9:
            S.die(f'tick {s["tick"]}: the circle\'s radius {c["sizeL"]} is not the first rank\'s of {RADII} ({radius_l})')
        per = s['rider']['pxPerL']
        r = c['sizeL'] * per
        pa, pb, pn = pic(s['file']), pic(b['file']), pic(n['file'])
        row = {'tick': s['tick'], 'theSceneListsTheCircle': listed, 'circlePx': [round(c['px'], 2), round(c['py'], 2)], 'radiusPx': round(r, 2), 'endAt': c.get('endAt'), 'keptUntil': c.get('keptUntil'),
               'pxBeforeNotAfter': int((pa != pb).any(axis=2).sum())}
        x0, y0 = int(round(c['px'])) - HALF, int(round(c['py'])) - HALF
        if x0 < 0 or y0 < 0 or x0 + 2 * HALF > pa.shape[1] or y0 + 2 * HALF > pa.shape[0]:
            S.die(f'tick {s["tick"]}: the cut runs past the window')
        cut = lambda p: p[y0:y0 + 2 * HALF, x0:x0 + 2 * HALF].astype(np.uint8)   # noqa: E731
        for word, p in (('before', pb), ('after', pa)):
            d = (np.abs(p - pn) >= SEEN).any(axis=2)
            m = {'pxNotEqualToNone': int((p != pn).any(axis=2).sum()), 'pxOfPaint': int(d.sum()), 'paintWeighed': int(np.abs(p - pn).sum())}
            if m['pxOfPaint']:
                ys, xs = np.nonzero(d)
                box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
                far = float(np.hypot(xs - c['px'], ys - c['py']).max())
                m.update({'paintBoxSizePx': [box[2] - box[0] + 1, box[3] - box[1] + 1], 'farthestPaintPx': round(far, 2), 'farthestPaintOverTheCirclesRadius': round(far / r, 3),
                          'middleOfThePaintsBoxOffTheCirclesPlacePx': [round((box[0] + box[2]) / 2 - c['px'], 2), round((box[1] + box[3]) / 2 - c['py'], 2)]})
                if box[0] < x0 or box[1] < y0 or box[2] >= x0 + 2 * HALF or box[3] >= y0 + 2 * HALF:
                    S.die(f'{word} tick {s["tick"]}: paint lies past the cell')
            row[word] = m
            cells[word][s['tick']] = cut(p)
            cells['ringedBefore' if word == 'before' else 'ringedAfter'][s['tick']] = ringed(cut(p), c['px'] - x0, c['py'] - y0, r)
        cells['none'][s['tick']] = cut(pn)
        ticks.append(row)

    # 3. THE TICKS, counted on the stills
    drawn = [t['tick'] for t in ticks if t['before']['pxNotEqualToNone']]
    if not drawn or drawn != list(range(drawn[0], drawn[-1] + 1)):
        S.die(f'BEFORE is not drawn on one run of ticks: {drawn}')
    land, gone = drawn[0], drawn[-1]
    if [t['tick'] for t in ticks if t['after']['pxNotEqualToNone']] != drawn:
        S.die('AFTER is not drawn on the ticks BEFORE is drawn on')
    if any(t['theSceneListsTheCircle'] != (t['tick'] <= drawn[-1]) for t in ticks):
        S.die('the ticks the scene lists the circle on are not the stills\' ticks to the last tick paint is seen')
    by = {t['tick']: t for t in ticks}
    ends = {t['endAt'] for t in ticks if t['endAt'] is not None}
    if len(ends) != 1:
        S.die(f'the stills hold no kept tick of the circle, or more than one end: {ends}')
    last = ends.pop()
    until = {t['keptUntil'] for t in ticks if t['keptUntil'] is not None}.pop()
    if last - land + 1 != hit:
        S.die(f'the blast is drawn from tick {land} and the rules list it to {last}: {last - land + 1} ticks, the data says {hit}')
    if until - last != kept or gone != until:
        S.die(f'the scene keeps the circle to tick {until} ({until - last} ticks, {kept} by SHAPE_KEPT_S) and paint is last seen on tick {gone}')
    if ticks[0]['tick'] > land - 2 or ticks[-1]['tick'] < gone + 1:
        S.die('the stills must hold two ticks before the blast lands and one after the scene lets the circle go')
    for t in range(land, gone + 1):
        if not by[t]['pxBeforeNotAfter']:
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
    live = list(range(land, last + 1))
    # 4. THE REACH
    reach = {w: {t: by[t][w].get('farthestPaintOverTheCirclesRadius', 0) for t in range(land, gone + 1)} for w in ('before', 'after')}
    far = {w: max(reach[w], key=reach[w].get) for w in reach}
    if not (1 - TENTH <= reach['after'][far['after']] <= 1 + TENTH):
        S.die(f'AFTER: at its farthest (tick {far["after"]}) the paint reaches {reach["after"][far["after"]]} times the circle\'s radius: within a tenth is wanted')
    if reach['before'][far['before']] <= 1 + TENTH:
        S.die(f'BEFORE reaches {reach["before"][far["before"]]} times the circle at its farthest: the leaf claims it lay past the tenth')
    # 5. THE PLACE
    offs = {w: max((by[t][w]['middleOfThePaintsBoxOffTheCirclesPlacePx'] for t in live), key=lambda o: max(abs(o[0]), abs(o[1]))) for w in ('before', 'after')}
    for w, o in offs.items():
        if max(abs(o[0]), abs(o[1])) > ALLOW_PX:
            S.die(f'{w}: the middle of the paint\'s box lies {o} px off the circle\'s place on a tick the blast hurts')
    # 6. NEVER LARGER THAN ITS FILE
    widest = {w: max(max(by[t][w]['paintBoxSizePx']) for t in range(land, gone + 1) if by[t][w]['pxOfPaint']) for w in ('before', 'after')}
    if widest['after'] > min(file_w, file_h):
        S.die(f'AFTER: the paint\'s box is {widest["after"]} px, larger than the pack\'s frame ({file_w}x{file_h})')
    # 7. THE END
    falls = {}
    for w in ('before', 'after'):
        heavy = [by[t][w]['paintWeighed'] for t in range(land, gone + 1)]
        top = heavy.index(max(heavy))
        falls[w] = {'strongestTick': land + top, 'steps': [round((v - (heavy[top + i + 1] if top + i + 1 < len(heavy) else 0)) / max(heavy), 4) for i, v in enumerate(heavy[top:])],
                    'keptTicksOverTheStrongest': [round(by[t][w]['paintWeighed'] / max(heavy), 4) for t in range(last + 1, gone + 1)]}
    fa, fb = falls['after']['steps'], falls['before']['steps']
    if any(f <= 0 for f in fa):
        S.die(f'AFTER: from its strongest tick the paint does not fall on every tick: {fa}')
    if max(fa) > END_STEP:
        S.die(f'AFTER: {max(fa)} of the strongest paint goes between two ticks; {END_STEP} at the most is wanted')
    if fa[-1] > min(fa):
        S.die(f'AFTER: the step from the last kept tick to nothing ({fa[-1]}) is not the smallest of the fall: {fa}')
    if fb[-1] <= min(fb) or max(falls['before']['keptTicksOverTheStrongest']) - min(falls['before']['keptTicksOverTheStrongest']) > 0.01:
        S.die(f'BEFORE: the ring does not stand on the kept ticks and go in one step that is not the smallest, as the leaf claims: {fb}')

    cap = lambda w, t: f'tick {t}' + ('' if land <= t <= gone else ': NO paint, equal to NONE') + (f': paint to {by[t][w]["farthestPaintOverTheCirclesRadius"]:.2f} of the circle' if by[t][w]['pxOfPaint'] else (': too faint to count' if land <= t <= gone else ''))   # noqa: E731
    row = lambda w, ts: [(cap(w, t), cells[w][t]) for t in ts]   # noqa: E731
    keptrun = list(range(last + 1, gone + 2))
    S.differ(row('before', live) + row('after', live) + [('none', cells['none'][land])], 'the ticks the blast hurts')
    S.differ(row('before', keptrun[:-1]) + row('after', keptrun[:-1]), 'the kept ticks')
    marks = [land + 1, far['before'], last, last + 1]
    rows = [
        (f'BEFORE ({hb["commit"][:8]}, a local trial: the head with the blast as main draws it): THE {hit} TICKS THE BLAST HURTS, ticks {land} to {last}. Each cell {2 * HALF}x{2 * HALF} px of the ground at 100 percent, the circle\'s place in its middle; the circle\'s radius is {by[land]["radiusPx"]:.0f} px.', row('before', live)),
        (f'AFTER ({ha["commit"][:8]}): THE SAME {hit} TICKS OF THE SAME RIDE.', row('after', live)),
        (f'BEFORE: THE {kept} TICKS THE SCENE KEEPS THE CIRCLE, ticks {last + 1} to {gone}, and the tick after: the ring stands at one strength and is gone in one step.', row('before', keptrun)),
        (f'AFTER: THE SAME TICKS: the ring thins to nothing.', row('after', keptrun)),
        (f'WITH THE CIRCLE THE RULES HURT IN DRAWN OVER A COPY OF THE STILL BY THE SHEET (a line of the sheet\'s, not of the game), ticks {", ".join(str(t) for t in marks)}: BEFORE the four on the left, AFTER the four after them; then THE SAME RIDE WITH THE BLAST NOT LAID (NONE, {hn["commit"][:8]}), ticks {land}, {far["before"]} and {gone}: the twin every still is measured against.',
         [(f'BEFORE, tick {t}', cells['ringedBefore'][t]) for t in marks] + [(f'AFTER, tick {t}', cells['ringedAfter'][t]) for t in marks] + [(f'NONE, tick {t}', cells['none'][t]) for t in (land, far['before'], gone)]),
    ]
    made = R.made_when(ha['commit'])
    said = lambda f: ', '.join(f'{x:.2f}' for x in f)   # noqa: E731
    head = [
        f'WHAT IT IS: the Fireball, a weapon a run may open with: the ball is lobbed, lands, and its blast hurts in a circle for {hit} ticks ({hit / hz:.2f} s); the scene lists that circle {kept} ticks more. The painter lays two pictures on it: the flame and a ring of embers. No take, no frame more. '
        f'THE LEAD\'S WORD (Dec 10, 2026, 10:17 PM MT, fx92): the blast\'s paint reached 1.40 times the circle the rules hurt in; "the same line holds for it as for the burst, within a tenth". CURE 1 ({ha["commit"][:8]}): both pictures are laid whole and smaller, so that the farthest paint a player sees ends a twentieth inside the circle. '
        f'CURE 2, found on the first strip of this leaf: on the ticks the scene keeps the circle the ring stood at one strength and was gone in one step; now it thins to nothing, the most first. '
        f'The stills: the dev page\'s own first ride of Borderland Keep level 1 with the Fireball as the starter (seed {ja["seed"]}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build). Nothing is laid by the page: the rules fire the weapon. '
        f'EVERY TICK THE BLAST IS DRAWN ON IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. THE CAP OF AREA IS NOT ON THIS LEAF (no ride of the page reaches it): there the reach is held by the test alone, on the packer\'s frames, at every rank\'s radius and at the cap.',
        f'MEASURED on the drawn stills against their twins with the blast not laid ({ha["commit"][:8]}, made {made}; three pages, one ride: tick for tick the knight, the bodies and the circle equal; a pixel is the paint\'s where a channel stands {SEEN} of 255 or more from the twin; a tick\'s paint is WEIGHED as every channel\'s distance from the twin, summed): '
        f'the blast is drawn from tick {land} to tick {gone} on both pages ({hit} ticks of the rules by the data, {kept} kept by the scene), and before and after those ticks every still is EQUAL PIXEL FOR PIXEL to its twin; on every tick between BEFORE and AFTER are NOT equal. '
        f'THE REACH: BEFORE at most {reach["before"][far["before"]]:.2f} times the circle\'s radius (tick {far["before"]}); AFTER at most {reach["after"][far["after"]]:.2f} (tick {far["after"]}); within a tenth wanted. '
        f'THE PLACE: on the ticks the blast hurts the middle of the paint\'s box lies at most {offs["before"][0]:+.1f}, {offs["before"][1]:+.1f} px off the circle\'s place BEFORE and {offs["after"][0]:+.1f}, {offs["after"][1]:+.1f} px AFTER (0 wanted; the pictures are turned by the place\'s own turn and their soft edge is not even). '
        f'THE SIZE: the paint\'s box is at most {widest["before"]} px BEFORE and {widest["after"]} px AFTER; the pack\'s frames are {fr[FRAMES[0]]["w"]}x{fr[FRAMES[0]]["h"]} and {fr[FRAMES[1]]["w"]}x{fr[FRAMES[1]]["h"]} px: AFTER is nowhere larger than its file. '
        f'THE END: BEFORE the paint stood at {said(falls["before"]["keptTicksOverTheStrongest"])} of its strongest on the kept ticks and the last step to nothing took {fb[-1]:.2f}; AFTER it stands at {said(falls["after"]["keptTicksOverTheStrongest"])}, and from the strongest tick ({falls["after"]["strongestTick"]}) there goes, tick by tick, {said(fa)}: no step over {END_STEP}, the last the smallest. '
        f'The script stops if any of this fails.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE FIREBALL\'S BLAST WITHIN A TENTH OF THE CIRCLE THAT HURTS, AND ITS RING THINNING TO NOTHING: EVERY TICK, BEFORE AND AFTER, a working look', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.after / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Fireballs blast within a tenth of the circle that hurts and its ring thinning to nothing, every tick, before and after, level 1, the computer, the pages of {hb["commit"][:8]} and {ha["commit"][:8]} - main {a.main[:8]}')
    if not a.look:
        out = S.OUT / f'fireball-blast-wide-{ha["commit"][:8]}.measures.json'
        if out.exists():
            S.die(f'{out} stands: a record of a leaf is not written over')
        out.write_text(json.dumps({'window': WINDOW, 'main': a.main, 'pages': {'before': hb, 'after': ha, 'none': hn}, 'made': made, 'seed': ja['seed'], 'seenFrom': SEEN, 'allowPx': ALLOW_PX, 'tenth': TENTH, 'endStep': END_STEP,
                                   'ticksTheBlastHurts': hit, 'ticksTheSceneKeepsAShape': kept, 'landsAtTick': land, 'lastTickOfTheRules': last, 'lastTickDrawn': gone, 'radiusL': radius_l, 'frames': fr,
                                   'farthestPaintOverTheCirclesRadius': {w: reach[w][far[w]] for w in reach}, 'theTickItReachesFarthest': far, 'largestOffsetOnTheTicksItHurtsPx': offs, 'widestPaintBoxPx': widest,
                                   'theEnd': falls, 'ticks': ticks, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps({'land': land, 'last': last, 'gone': gone, 'reach': {w: reach[w][far[w]] for w in reach}, 'offs': offs, 'widest': widest, 'falls': falls, 'leaf': name, 'bytes': size}))


if __name__ == '__main__':
    main()
