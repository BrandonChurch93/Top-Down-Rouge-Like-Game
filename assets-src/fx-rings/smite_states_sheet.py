#!/usr/bin/env python3
"""
THE SMITE'S CROSS AS THE GAME DRAWS IT ON TODAY'S MAIN, IN TWO STATES, EVERY TICK OF ONE SMITE, WITH IT AND WITHOUT
(src/world/effects/smite.ts: smiteSpark; tests/world/effects/smite.test.ts).
For the look sample's list (the giants' painter's lot IG, the picture e-smite: "the Smite at full brightness and
under Reduce Motion with Flashing off"; the keeper's row O871: "the Smite at full brightness: whether it wants a
ray frame of its own"; "a still of the cross under Reduce Motion, with Flashing off and at brightness 100").
NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

FOUR SETS OF STILLS OF ONE STORED RIDE as recorded, the computer's window, each on a clean tree of one commit:
  B = node src/world/effects/dev/still.mjs --windows wide --packed public/assets --replay <ride> --tick <t> --more <t+1>,...,<t+n>
  asis        B --out out/work/<dir>/asis                  as built: effect brightness 100, Flashing on, no Reduce Motion
  asis-none   B --norays                                   the same, the spark of the look smite painted by nothing
  calm        B --scenereduce --flashing off               the scene's own Reduce Motion on and the player's Flashing off, as the app hands them
  calm-none   B --scenereduce --flashing off --norays
  (the Smite's tick found by `--replay <ride> --find 600,20000`: "smite: ... in the view; the first: ...")
  python3 assets-src/fx-rings/smite_states_sheet.py --dir <dir> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. the four sets are of one commit, their trees clean, and src/ of this tree is that commit's (git);
  2. every still is the file its facts name (sha256); tick for tick the knight stands at the same pixel in the
     four, the bodies are as many (one ride); the facts of the two WITHOUT say the rays muted and those of the two
     WITH do not; the facts of both calm sets say the scene's Reduce Motion and Flashing off, the others neither;
  3. in each state the ticks at which WITH and WITHOUT are NOT equal pixel for pixel are ONE RUN (the cross as
     drawn), with a tick before it and a tick after it in the sets where the two ARE equal pixel for pixel;
  4. at every tick of a run every pixel that differs lies inside the cut shown;
  5. the two states are two: on the ticks of the cross the stills WITH of the two states are not equal.
MEASURED on the stills, tick by tick and state by state, the cross being what differs from the still without it:
its pixels, its box (tip to tip as drawn), its weight (the summed change of the three channels over 765: how many
whole pixels of full change it comes to) and the greatest change of a pixel; and OF THE HIT AS THE PLAYER SEES IT,
cross and body and all: the bright pixels of the cut shown (brightness 0.2126 R + 0.7152 G + 0.0722 B over BRIGHT
of 255, of the PNG stills, not of this leaf).
No number of the game is typed here: the cuts, BRIGHT and the times drawn are the sheet's own frame.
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
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
ROOM = 90          # px of the still left about the cross's own box in the strip's cut
NEAR = 36          # the same in the cut drawn TIMES as large
TIMES = 3
BRIGHT = 230       # of 255: a pixel brighter than this is counted as the hit's light (as assets-src/fx-rings/smite_settings_built_proof.py counts it)
STATES = (('asis', 'AS BUILT: effect brightness 100, Flashing on, no Reduce Motion'),
          ('calm', 'REDUCE MOTION WITH FLASHING OFF, effect brightness 100 (the scene\'s own Reduce Motion and the player\'s Flashing off, as the app hands them)'))


def page(folder):
    h = json.load(open(S.WORK / folder / 'HEAD.json'))
    if h.get('trackedOrNewFilesChanged') != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    facts = [json.load(open(p)) for p in sorted((S.WORK / folder).glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{folder}: one FACTS file is wanted, {len(facts)} stand')
    return h, facts[0], {s['tick']: s for s in facts[0]['stills'] if s['mode'] == 'painted'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    sets = {f'{st}{tw}': page(f'{a.dir}/{st}{tw}') for st, _ in STATES for tw in ('', '-none')}
    head0, facts0, s0 = sets['asis']
    ticks = sorted(s0)
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        S.die('the stills are not every tick on end')
    if R.git('diff', '--quiet', head0['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {head0["commit"][:8]}')
    pics = {}
    for name, (hd, fj, st) in sets.items():
        if hd['commit'] != head0['commit'] or sorted(st) != ticks or fj['seed'] != facts0['seed'] or fj['replay'] != facts0['replay'] or not fj['replay']:
            S.die(f'{name}: not the same commit, ticks, seed and stored ride as the first set')
        for t in ticks:
            f = st[t]
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW or f['brightnessPct'] != 100:
                S.die(f'{path}: not the window {WINDOW} at effect brightness 100')
            if ('noRays' in f) != name.endswith('-none'):
                S.die(f'{name}, tick {t}: the facts\' word of the rays does not fit the set')
            calm = f.get('sceneReduceMotion') is True and f.get('flashing') == 'off'
            if calm != name.startswith('calm') or (not calm and ('sceneReduceMotion' in f or 'flashing' in f)):
                S.die(f'{name}, tick {t}: the facts\' word of Reduce Motion and Flashing does not fit the set')
            if json.dumps(f['knight'][0]['px']) != json.dumps(s0[t]['knight'][0]['px']) or f['knight'][0]['py'] != s0[t]['knight'][0]['py'] or f['bodies'] != s0[t]['bodies'] or f['pxPerL'] != s0[t]['pxPerL']:
                S.die(f'{name}, tick {t}: the knight or the bodies do not stand as in the first set: not one ride')
            pics[name, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    h, w = pics['asis', ticks[0]].shape[:2]
    per = s0[ticks[0]]['pxPerL']
    differs = {(st, t): np.abs(pics[st, t] - pics[f'{st}-none', t]).sum(axis=2) for st, _ in STATES for t in ticks}
    runs = {}
    for st, _ in STATES:
        run = [t for t in ticks if differs[st, t].any()]
        if not run or run != list(range(run[0], run[-1] + 1)) or run[0] == ticks[0] or run[-1] == ticks[-1]:
            S.die(f'{st}: the ticks at which the two differ are {run}: one run with a tick before and one after is wanted')
        runs[st] = run
    first = min(r[0] for r in runs.values())
    last = max(r[-1] for r in runs.values())
    boxes = []
    for (st, t), d in differs.items():
        if d.any():
            ys, xs = np.nonzero(d)
            boxes.append((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    own = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))

    def cut_of(room):
        c = (own[0] - room, own[1] - room, own[2] + room, own[3] + room)
        if c[0] < 0 or c[1] < 0 or c[2] > w or c[3] > h:
            S.die('a cut about the cross runs past the window')
        return c

    cut, near = cut_of(ROOM), cut_of(NEAR)

    def close(name, t, box=cut, times=1):
        c = pics[name, t][box[1]:box[3], box[0]:box[2]].astype(np.uint8)
        return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

    def bright(name, t):
        c = pics[name, t][cut[1]:cut[3], cut[0]:cut[2]].astype(np.float64)
        return int(((0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]) > BRIGHT).sum())

    cells = {st: [] for st, _ in STATES}
    for st, _ in STATES:
        for t in ticks:
            d = differs[st, t]
            row = {'tick': t, 'brightPxOfTheCutWith': bright(st, t), 'brightPxOfTheCutWithout': bright(f'{st}-none', t)}
            if d.any():
                ys, xs = np.nonzero(d)
                row.update({'pxOfTheCross': int(len(xs)), 'boxPx': [int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min())],
                            'weight': round(float(d.sum()) / 765, 1), 'greatestChangeOf765': int(d.max())})
                S.differ([('with', close(st, t)), ('without', close(f'{st}-none', t))], f'{st}: the cuts of tick {t}')
            else:
                if (pics[st, t] != pics[f'{st}-none', t]).any():
                    S.die(f'{st}, tick {t}: not of the run and not equal pixel for pixel')
                row.update({'pxOfTheCross': 0})
            cells[st].append(row)
    both = [t for t in runs['asis'] if t in runs['calm']]
    for t in both:
        S.differ([('as built', close('asis', t)), ('calm', close('calm', t))], f'the two states at tick {t}')
    by = {st: {c['tick']: c for c in cells[st]} for st, _ in STATES}
    full = {st: max((c for c in cells[st] if c['pxOfTheCross']), key=lambda c: c['weight']) for st, _ in STATES}
    shown = [t for t in ticks if first - 1 <= t <= last + 1]

    def say(st, t):
        c = by[st][t]
        if not c['pxOfTheCross']:
            return f'{t}: NO CROSS (the two equal); bright {c["brightPxOfTheCutWith"]}'
        return f'{t}: {c["boxPx"][0]}x{c["boxPx"][1]} px, weight {c["weight"]}; bright {c["brightPxOfTheCutWith"]}'

    ft = full['asis']['tick']
    wx0, wx1 = max(0, own[0] - 560), min(w, own[2] + 310)
    wy0, wy1 = max(0, own[1] - 340), min(h, own[3] + 250)
    whole = lambda name: pics[name, ft][wy0:wy1, wx0:wx1].astype(np.uint8)   # noqa: E731
    S.differ([('with', whole('asis')), ('without', whole('asis-none'))], 'the window\'s cut')
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), tick {ft}, where the cross as built weighs the most: WITH the cross on the left (the game), the same moment WITHOUT it on the right. '
             f'A cut of {wx1 - wx0}x{wy1 - wy0} px of the {w}x{h} window.',
             [(f'AS BUILT, WITH, tick {ft}', whole('asis')), (f'AS BUILT, WITHOUT, tick {ft}', whole('asis-none'))]),
            (f'THE CROSS CLOSE, each state at the tick its cross weighs the most, with it and without: {near[2] - near[0]}x{near[3] - near[1]} px of the still drawn {TIMES} times its size, NOT smoothed.',
             [(f'{"AS BUILT" if st == "asis" else "REDUCE MOTION, FLASHING OFF"}, {"WITH" if not tw else "WITHOUT"}, tick {full[st]["tick"]}', close(f'{st}{tw}', full[st]['tick'], near, TIMES)) for st, _ in STATES for tw in ('', '-none')])]
    for st, words in STATES:
        rows.append((f'{words}. WITH THE CROSS (the game): EVERY TICK, ticks {shown[0]} to {shown[-1]}; {cut[2] - cut[0]}x{cut[3] - cut[1]} px of the still at the window\'s own size. '
                     f'Under each: the cross\'s box tip to tip, its weight, and the bright pixels of the cut, cross and body and all.', [(say(st, t), close(st, t)) for t in shown]))
        rows.append(('THE SAME STATE WITHOUT IT: the same ticks, the spark of the look smite painted by nothing. Under each: the bright pixels of the cut.', [(f'{t}: bright {by[st][t]["brightPxOfTheCutWithout"]}', close(f'{st}-none', t)) for t in shown]))
    made = R.made_when(head0['commit'])
    line = lambda st: ', '.join(f'{c["boxPx"][0]}x{c["boxPx"][1]}' for c in cells[st] if c['pxOfTheCross'])   # noqa: E731
    weigh = lambda st: ', '.join(str(c['weight']) for c in cells[st] if c['pxOfTheCross'])   # noqa: E731
    lit = lambda st, k: ', '.join(str(by[st][t][k]) for t in shown)   # noqa: E731
    head = [
        f'WHAT IT IS: a hit that takes the Smite\'s bonus is shown by a gold cross of four rays on the body struck (src/world/effects/smite.ts, as built; nothing of the game moves here). '
        f'The stills: the stored ride {facts0["replay"]} as recorded (seed {facts0["seed"]}, the computer\'s window {w}x{h}, {per:.2f} px a L, the pack as it stands on main {a.main[:8]}; the dev page on the real rules, NOT the build), '
        f'the first Smite of the rules in the view, on the giant of Borderland Keep level 1 in his ring, every tick from {ticks[0]} to {ticks[-1]}, four times: the two states, each as the game draws it and with the cross painted by nothing (the dev page\'s --norays). '
        f'All of {head0["commit"][:8]} (made {made}). EVERY TICK OF THE CROSS IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The other three windows, a Smite on a regular or an elite in a crowd, and the lower brightnesses are NOT on this leaf.',
        f'MEASURED on the stills themselves (four sets, one ride: tick for tick the knight at the same pixel, the bodies as many): '
        f'AS BUILT the stills with and without are NOT equal pixel for pixel on ticks {runs["asis"][0]} to {runs["asis"][-1]}, ONE RUN of {len(runs["asis"])}; UNDER REDUCE MOTION WITH FLASHING OFF on ticks {runs["calm"][0]} to {runs["calm"][-1]}, ONE RUN of {len(runs["calm"])}; '
        f'on every other tick of each state the two ARE equal pixel for pixel; every pixel that differs lies inside the cuts shown; on the {len(both)} ticks both states lay a cross their stills are not equal. '
        f'THE CROSS\'S BOX tip to tip, tick by tick: as built {line("asis")} px; under Reduce Motion with Flashing off {line("calm")} px. '
        f'ITS WEIGHT: as built {weigh("asis")}; under Reduce Motion with Flashing off {weigh("calm")}. '
        f'THE HIT AS THE PLAYER SEES IT, the bright pixels of the cut (over {BRIGHT} of 255), ticks {shown[0]} to {shown[-1]}: as built with the cross {lit("asis", "brightPxOfTheCutWith")}, without it {lit("asis", "brightPxOfTheCutWithout")}; '
        f'under Reduce Motion with Flashing off with the cross {lit("calm", "brightPxOfTheCutWith")}, without it {lit("calm", "brightPxOfTheCutWithout")}. '
        f'On {sum(1 for t in both if by["calm"][t]["brightPxOfTheCutWith"] <= by["asis"][t]["brightPxOfTheCutWith"])} of the {len(both)} ticks both states lay a cross the hit under Reduce Motion with Flashing off holds no more bright pixels than as built; '
        f'on {sum(1 for t in both if by["calm"][t]["weight"] > by["asis"][t]["weight"])} of them the cross weighs MORE against its own twin than as built.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE SMITE\'S CROSS AT FULL BRIGHTNESS AND UNDER REDUCE MOTION WITH FLASHING OFF, EVERY TICK OF ONE SMITE AS THE GAME DRAWS IT, WITH IT AND WITHOUT, a working look (the look sample\'s list, the picture e-smite; row O871)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.dir / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Smite cross as built and under Reduce Motion with Flashing off, every tick, with it and without, the giant of Borderland Keep level 1 from tick {first}, a stored ride, the computer, the page of {head0["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': head0, 'made': made, 'ride': facts0['replay'], 'seed': facts0['seed'], 'pxPerL': per, 'brightFrom': BRIGHT, 'crossOwnBoxInTheWindowPx': own, 'cutInTheWindowPx': cut, 'closeCutInTheWindowPx': near,
           'runs': {st: [runs[st][0], runs[st][-1]] for st in runs}, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'smite-states-wide-{head0["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'runs': out['runs'], 'own': own, 'boxes': {st: line(st) for st in runs}, 'weights': {st: weigh(st) for st in runs}, 'bright': {st: [lit(st, 'brightPxOfTheCutWith'), lit(st, 'brightPxOfTheCutWithout')] for st in runs}, 'leaf': out['leaf']}))


if __name__ == '__main__':
    main()
