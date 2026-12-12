#!/usr/bin/env python3
"""
THE MOUNT'S FIRE TRAIL AS THE GAME DRAWS IT: EVERY TICK OF ITS FADE AFTER THE RIDER HALTS, AND ITS TURN, WITH IT
AND WITHOUT (src/world/effects/mutations.ts: TRAIL, trailFire, trailStretches; tests/world/effects/trail*.test.ts).
For the look sample's list (the giants' painter's lot IG, the picture TRAIL: "the mount's fire trail: its fade and
a turn"; the keeper's rows O776, the trail's weak half and the new fade, and O2740, "THE MOUNT'S FIRE TRAIL UNDER A
FIRE STARTER SHOWS FLAT BROWN PATCHES WITH STRAIGHT HARD EDGES AND A NOTCH AT EACH TURN", as cured).
NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

TWO SETS OF STILLS OF ONE RIDE, the dev page's own rider on Borderland Keep level 1 with a Fire starter (NOT a
stored ride, NOT the build: the stored rides hold no fire line), the computer's window, each on a clean tree of
one commit:
  WITH     node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir>
           --starter fireball --halt <h> --tick <t> --more <t+1>,...,<t+n>
           (--halt: from that tick the page's rider stands still, dev.ts `halt`: no new length is laid and the
           trail behind him dies where it lies; <t> a few ticks before <h>, <t+n> past the trail's last tick)
  WITHOUT  the same with --muteshapes mutation_fire: the trail's lengths painted by nothing (dev.ts, muteShapes;
           said in the facts);
  and a HEAD.json beside the stills: {"commit": the page's, "trackedOrNewFilesChanged": 0, "made": ...}.
  python3 assets-src/fx-trail/fade_strip.py --game <dir> --none <dir> --halt <h> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. both sets are of one commit, their trees clean, and src/ of this tree is that commit's (git);
  2. every still is the file its facts name (sha256); tick for tick the knight stands at the same pixel in the
     two, the bodies are as many and the pixels a L equal (one ride); WITHOUT's facts say the trail muted and
     WITH's say nothing muted;
  3. the ticks at which the two stills are NOT equal pixel for pixel are ONE RUN from the first still on (the
     trail as drawn), and a tick after it stands in the sets, where the two ARE equal pixel for pixel;
  4. from the halt on every pixel that differs lies inside the cut shown.
MEASURED on the stills, tick by tick, the trail being what differs from the still without it: its pixels, its box
in the window, the greatest change of a pixel (of 765, the three channels' range together); and THE FALLS: the
ticks at which a quarter or more of the trail's pixels of the tick before are gone (a length going out).
STATED beside it, from the scene's own list in the stills' facts (never used for the proof): how many lengths the
scene lists living and how many it keeps past their end, and the angle between one length and the next.
No number of the game is typed here: the pad, the quarter and the times drawn are the sheet's own frame.
"""
import argparse
import hashlib
import json
import math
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
LOOK = 'mutation_fire'
PAD = 14           # px of the still left about the trail's own box in the cut
TIMES = 3          # the turn's cut drawn so many times its size, not smoothed
A_ROW = 6          # cells in one row of the strip
FALL = 0.25        # a fall: so much of the trail's pixels of the tick before gone on one tick


def page(folder):
    h = json.load(open(S.WORK / folder / 'HEAD.json'))
    if h.get('trackedOrNewFilesChanged') != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    facts = [json.load(open(p)) for p in sorted((S.WORK / folder).glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{folder}: one FACTS file is wanted, {len(facts)} stand')
    stills = {s['tick']: s for s in facts[0]['stills'] if s['mode'] == 'painted'}
    return h, facts[0], stills


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', required=True)
    ap.add_argument('--none', required=True)
    ap.add_argument('--halt', type=int, required=True, help='the tick handed to the page as --halt (STATED: the facts do not hold it)')
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    hg, jg, sg = page(a.game)
    hn, jn, sn = page(a.none)
    if hg['commit'] != hn['commit']:
        S.die('the two sets are of two commits')
    if R.git('diff', '--quiet', hg['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {hg["commit"][:8]}')
    if sorted(sg) != sorted(sn) or jg['seed'] != jn['seed'] or jg['replay'] is not None or jn['replay'] is not None:
        S.die('the two sets are not the same ticks of the page\'s own ride of one seed')
    ticks = sorted(sg)
    if ticks != list(range(ticks[0], ticks[-1] + 1)) or not ticks[0] < a.halt < ticks[-1]:
        S.die('the stills are not every tick on end from before the halt')
    pics, differs = {}, {}
    for t in ticks:
        g, n = sg[t], sn[t]
        for f in (g, n):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
        if 'mutedShapes' in g or LOOK not in json.dumps(n.get('mutedShapes', {})):
            S.die(f'tick {t}: WITH names a muted shape, or WITHOUT does not name the trail muted')
        if json.dumps(g['knight'], sort_keys=True) != json.dumps(n['knight'], sort_keys=True) or g['bodies'] != n['bodies'] or g['pxPerL'] != n['pxPerL']:
            S.die(f'tick {t}: the knight or the bodies do not stand alike in the two: not one ride')
        pics[t] = tuple(np.asarray(Image.open(ROOT / f['file']).convert('RGB')).astype(np.int16) for f in (g, n))
        differs[t] = np.abs(pics[t][0] - pics[t][1]).sum(axis=2)
    run = [t for t in ticks if differs[t].any()]
    if not run or run != list(range(ticks[0], run[-1] + 1)) or run[-1] == ticks[-1]:
        S.die(f'the ticks at which the two differ are {run[:1]}..{run[-1:]}: one run from the first still, ended before the last, is wanted')
    last = run[-1]
    quiet = [t for t in ticks if t > last]
    for t in quiet:
        if (pics[t][0] != pics[t][1]).any():
            S.die(f'tick {t}: after the run and not equal pixel for pixel')
    h, w = pics[ticks[0]][0].shape[:2]
    per = sg[ticks[0]]['pxPerL']
    cells = []
    for t in run:
        ys, xs = np.nonzero(differs[t])
        lengths = [s for s in sg[t]['shapes'] if s['look'] == LOOK]
        cells.append({'tick': t, 'pxOfTheTrail': int(len(xs)), 'greatestChangeOf765': int(differs[t].max()),
                      'boxInTheWindowPx': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                      'knightPlacePx': [sg[t]['knight'][0]['px'], sg[t]['knight'][0]['py']],
                      'statedByTheScene': {'lengthsLiving': sum(1 for s in lengths if 'endAt' not in s), 'lengthsKeptPastTheirEnd': sum(1 for s in lengths if 'endAt' in s)}})
    by = {c['tick']: c for c in cells}
    falls = [{'tick': t, 'pxTheTickBefore': by[t - 1]['pxOfTheTrail'], 'px': by[t]['pxOfTheTrail'] if t in by else 0,
              'greatestChangeTheTickBefore': by[t - 1]['greatestChangeOf765'],
              'keptPastItsEndOnThatTick': sum(1 for s in sg[t]['shapes'] if s['look'] == LOOK and 'endAt' in s)}
             for t in [*run[1:], last + 1] if (by[t]['pxOfTheTrail'] if t in by else 0) <= (1 - FALL) * by[t - 1]['pxOfTheTrail']]
    if not falls or falls[-1]['tick'] != last + 1:
        S.die('the trail\'s last tick is not a fall: read the stills')
    # his place in the picture after the halt: from which tick it stands
    stood = next(t for t in ticks if all(sg[u]['knight'] == sg[ticks[-1]]['knight'] for u in ticks if u >= t))
    shown = [t for t in ticks if t >= a.halt and t <= last + 1]
    x0 = min(by[t]['boxInTheWindowPx'][0] for t in shown if t in by) - PAD
    y0 = min(by[t]['boxInTheWindowPx'][1] for t in shown if t in by) - PAD
    x1 = max(by[t]['boxInTheWindowPx'][2] for t in shown if t in by) + PAD
    y1 = max(by[t]['boxInTheWindowPx'][3] for t in shown if t in by) + PAD
    if x0 < 0 or y0 < 0 or x1 > w or y1 > h:
        S.die('the cut about the trail runs past the window')
    cut = (x0, y0, x1, y1)

    def close(i, t, times=1, box=cut):
        c = pics[t][i][box[1]:box[3], box[0]:box[2]].astype(np.uint8)
        return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

    for t in shown:
        if t in by:
            b = by[t]['boxInTheWindowPx']
            if b[0] < cut[0] or b[1] < cut[1] or b[2] > cut[2] or b[3] > cut[3]:
                S.die(f'tick {t}: pixels differ outside the cut shown')
            S.differ([('with', close(0, t)), ('without', close(1, t))], f'the cuts of tick {t}')
    # the turn: the trail whole at the halt's tick, its own box, TIMES as large
    tb = by[a.halt]['boxInTheWindowPx']
    turn = (max(0, tb[0] - PAD), max(0, tb[1] - PAD), min(w, tb[2] + PAD), min(h, tb[3] + PAD))
    S.differ([('with', close(0, a.halt, TIMES, turn)), ('without', close(1, a.halt, TIMES, turn))], 'the turn\'s cut')
    lengths = [s for s in sg[a.halt]['shapes'] if s['look'] == LOOK and 'endAt' not in s]
    ways = [math.degrees(math.atan2(s['p2y'] - s['py'], s['p2x'] - s['px'])) for s in lengths]
    turns = [round(abs((ways[i + 1] - ways[i] + 180) % 360 - 180), 1) for i in range(len(ways) - 1)]
    kx, ky = by[a.halt]['knightPlacePx']
    wx0, wx1 = max(0, kx - 560), min(w, kx + 400)
    wy0, wy1 = max(0, ky - 300), min(h, ky + 220)
    whole = lambda i: pics[a.halt][i][wy0:wy1, wx0:wx1].astype(np.uint8)   # noqa: E731
    S.differ([('with', whole(0)), ('without', whole(1))], 'the window\'s cut')
    fall_at = {f['tick'] for f in falls}

    def say(t):
        if t not in by:
            return f'tick {t}: NO TRAIL (the two equal)'
        return f'tick {t}: {by[t]["pxOfTheTrail"]} px, most {by[t]["greatestChangeOf765"]}' + (' <- A LENGTH GONE' if t in fall_at else '')

    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), tick {a.halt}, the tick the rider halts on: WITH the trail on the left (the game), the same moment WITHOUT it on the right. '
             f'A cut of {wx1 - wx0}x{wy1 - wy0} px of the {w}x{h} window; the knight stands at the right end of the trail.',
             [(f'WITH, tick {a.halt}', whole(0)), (f'WITHOUT, tick {a.halt}', whole(1))]),
            (f'THE TURN (row O2740): the same tick, the trail whole: {len(lengths)} lengths end on end, each turned {", ".join(str(d) for d in turns)} degrees from the one before '
             f'(STATED by the scene\'s list; the page\'s rider rides one steady round, no sharper turn stands in any ride I hold). {turn[2] - turn[0]}x{turn[3] - turn[1]} px of the still drawn {TIMES} times its size, NOT smoothed: '
             f'an edge here is an edge of the game\'s own picture.',
             [(f'WITH, tick {a.halt}, {TIMES} times', close(0, a.halt, TIMES, turn)), (f'WITHOUT, tick {a.halt}, {TIMES} times', close(1, a.halt, TIMES, turn))])]
    for k in range(0, len(shown), A_ROW):
        part = shown[k:k + A_ROW]
        rows.append(((f'THE FADE (row O776), WITH THE TRAIL (the game): EVERY TICK from the halt, ticks {shown[0]} to {shown[-1]}; {cut[2] - cut[0]}x{cut[3] - cut[1]} px of the still at the window\'s own size (100 percent). '
                      f'Under each: the trail\'s pixels and the greatest change of a pixel (of 765).') if k == 0 else '', [(say(t), close(0, t)) for t in part]))
    made = R.made_when(hg['commit'])
    fell = '; '.join(f'tick {f["tick"]}: {f["pxTheTickBefore"]} px to {f["px"]} (the greatest change the tick before {f["greatestChangeTheTickBefore"]} of 765)' for f in falls)
    gaps = [falls[i + 1]['tick'] - falls[i]['tick'] for i in range(len(falls) - 1)]
    head = [
        f'WHAT IT IS: with the Fire line the horse leaves a trail of fire behind his rear hooves that burns what stands in it; the game lays it length by length (src/world/effects/mutations.ts, as built; nothing of the game moves here). '
        f'The stills: the dev page\'s own rider on Borderland Keep level 1 with a Fire starter (--starter fireball; seed {jg["seed"]}, the computer\'s window {w}x{h}, {per:.2f} px a L, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build: '
        f'the stored rides hold no fire line), every tick from {ticks[0]} to {ticks[-1]}, twice: as the game draws it, and with the trail painted by nothing (the dev page\'s --muteshapes {LOOK}). '
        f'From tick {a.halt} the page holds the rider still (STATED: --halt {a.halt}), so no new length is laid and the trail dies where it lies. Both of {hg["commit"][:8]} (made {made}). '
        f'EVERY TICK OF THE FADE IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The first stage of the Fire line alone; the two wider bands and the other three windows are NOT on this leaf.',
        f'MEASURED on the stills themselves (two sets, one ride: tick for tick the knight at the same pixel, the bodies as many): the two are NOT equal pixel for pixel on ticks {run[0]} to {last}, ONE RUN; '
        f'on the {len(quiet)} ticks after ({", ".join(str(t) for t in quiet)}) they ARE equal pixel for pixel; from the halt on every pixel that differs lies inside the cut shown. '
        f'THE TRAIL is what differs from the still without it: {by[a.halt]["pxOfTheTrail"]} px at the halt. '
        f'IT GOES OUT A LENGTH AT A TIME, EACH WHOLE ON ONE TICK ({len(falls)} falls of a quarter or more of its pixels; between two falls it loses or gains under a quarter): {fell}. '
        f'Between the falls: {", ".join(str(g) for g in gaps)} ticks. THE LAST LENGTH dims before it goes: the greatest change of a pixel falls from {by[a.halt]["greatestChangeOf765"]} at the halt to {by[last]["greatestChangeOf765"]} on its last tick, and then nothing. '
        f'On the tick of each fall the scene still lists that length, kept past its end ({", ".join(str(f["keptPastItsEndOnThatTick"]) for f in falls)} such on those ticks, STATED by the scene\'s list): the painter lays nothing of a length whose burn has ended. '
        f'HIS PLACE IN THE PICTURE stands from tick {stood} (it creeps {abs(by[a.halt]["knightPlacePx"][0] - sg[ticks[-1]]["knight"][0]["px"])} px across after the halt: the camera coming to rest, not the trail).',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE MOUNT\'S FIRE TRAIL, EVERY TICK OF ITS FADE AFTER A HALT AND ITS TURN, AS THE GAME DRAWS IT, WITH IT AND WITHOUT, a working look (the look sample\'s list, the picture TRAIL; rows O776, O2740)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.game / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The mounts fire trail, every tick of its fade after a halt and its turn at {TIMES} times, with it and without, a Fire starter, Borderland Keep level 1 from tick {a.halt}, the computer, the page of {hg["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': hg, 'pageOfTheStillsWithout': hn, 'made': made, 'seed': jg['seed'], 'pxPerL': per, 'haltStated': a.halt, 'cutInTheWindowPx': cut, 'turnCutInTheWindowPx': turn,
           'turnsOfTheLengthsAtTheHaltDegStated': turns, 'firstTickOfTheStills': ticks[0], 'lastTickOfTheTrail': last, 'ticksEqualPixelForPixel': quiet, 'hisPlaceStandsFromTick': stood,
           'falls': falls, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'fade-strip-wide-{hg["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'last': last, 'quiet': quiet, 'cut': cut, 'turn': turn, 'turns': turns, 'falls': falls, 'stood': stood, 'leaf': out['leaf']}))


if __name__ == '__main__':
    main()
