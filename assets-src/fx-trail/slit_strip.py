#!/usr/bin/env python3
"""
THE SLIT AT A JOINT OF THE MOUNT'S FIRE TRAIL, AS THE GAME DRAWS IT, IN MOTION: THE SECOND CURE, THE THIRD, AND WITHOUT
THE TRAIL (the keeper's row O2740; what the leaf of the second cure named itself, "the step at 94.9"). FOUND on that
leaf's own stills: along the long side of a turn's triangle a line of bare ground 1 px wide ran through the trail
(src/world/effects/mutations.ts, `triGrow`; a failing test first, 94034b69). This script sets the stills of the second
cure (BEFORE) beside those of the third (CURED) and the same moments without the trail.

It is turn_strip.py's own reading (the same ride, the same ticks, its proofs 2 to 5), with three things of its own:
  THE SETS: BEFORE is the second cure's set, out/work/trail-turn2/<degrees>-cured, not made again; CURED is
     out/work/trail-turn2/<degrees>-slit, made by this script; WITHOUT is out/work/trail-turn2/<degrees>-mute, not made
     again.
  THE COMMITS (in place of turn_strip.py's rule 1): from BEFORE's commit to CURED's, of all that is not a test, a
     record or a script of a part's folder (PAGE_NOT), the painter's file alone moves; WITHOUT is of the commit before
     BEFORE's, from which to BEFORE's the second cure's own paths alone move (turn_strip.py, CURE_PATHS), and in it the
     trail is painted by nothing. SAID on the leaf.
  THE SLIT, MEASURED ON THE STILL ITSELF: round the corner (its place STATED by the scene's list: it only says where
     to look), within RING of half the trail's width, the pixels that differ from the still without the trail by under
     turn_strip.py's BARE: bare ground inside the trail. Counted on every tick, BEFORE and CURED. THE SCRIPT STOPS, and
     no leaf is written, unless at every angle of SLIT_AT the count of the last still is over 0 BEFORE and lower CURED,
     the two stills are not equal pixel for pixel in the cut shown, and the trail is drawn in that cut (on a tick
     before a length is laid in the cut the cell says so). An angle of WHOLE_AT is laid whole (no
     triangle): the leaf says how many pixels differ there, whatever the count.

  python3 assets-src/fx-trail/slit_strip.py stills <degrees> --as <commit>
  python3 assets-src/fx-trail/slit_strip.py sheet --main <sha> [--look] [--faults "..."]
No number of the game is typed here: the cuts, the ring and the times drawn are the sheet's own frame.
"""
import argparse
import json
import sys
from pathlib import Path
from types import SimpleNamespace

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import turn_strip as T  # noqa: E402

S, R, ROOT = T.S, T.R, T.ROOT
T.KINDS = {'before': 'cured', 'cured': 'slit', 'without': 'mute'}
T.OVER_MUST_DIFFER = False
PAINTER = 'src/world/effects/mutations.ts'
PAGE_NOT = ('tests/', 'work/', 'assets-src/')   # what the page is not built of: tests, records, and the scripts and proofs of a part's folder (no picture of a part moves: said by the pack, which is main's)
SLIT_AT = (45, 90)   # steers whose joint is laid of the pieces of a turn
WHOLE_AT = (135,)    # a steer whose joint is laid whole: no triangle, the control
RING = 0.8           # the slit is counted within so much of half the trail's width about the corner
CUT = 2.0            # the strip's cut reaches so much of half the trail's width to every side of the corner
NEAR_CUT = 1.6       # and the corner's close cut so much
TIMES = 3            # the strip's cut drawn so many times its size, not smoothed
CLOSE = 8            # the corner's close cut drawn so many times its size, not smoothed
A_ROW = 6


def commits_rule(deg, heads):
    # by -z: a proof's name holds spaces
    moved = [p for p in R.git('diff', '--name-only', '--no-renames', '-z', heads['before']['commit'], heads['cured']['commit']).stdout.split('\0') if p and not p.startswith(PAGE_NOT)]
    if moved != [PAINTER]:
        S.die(f'{deg}: from the commit of BEFORE to that of CURED these paths of the page move: {moved}; wanted {PAINTER} alone')
    earlier = R.git('diff', '--name-only', '--no-renames', heads['without']['commit'], heads['before']['commit']).stdout.split()
    if earlier != T.CURE_PATHS:
        S.die(f'{deg}: from the commit of WITHOUT to that of BEFORE these paths move: {earlier}; wanted {T.CURE_PATHS} alone')
    if heads['without']['theTrailPainted'] or not heads['before']['theTrailPainted'] or not heads['cured']['theTrailPainted']:
        S.die(f'{deg}: WITHOUT alone is the set with the trail painted by nothing')


T.commits_rule = commits_rule


def make_stills(a):
    T.make_stills(SimpleNamespace(degrees=a.degrees, commit=a.commit, mute=False, cured=False, kind='slit'))


def sheet(a):
    rows, record = [], []
    sets = [T.one_angle(d) for d in SLIT_AT + WHOLE_AT]
    if len({s['heads'][k]['commit'] for s in sets for k in ('cured',)}) != 1 or len({s['heads']['before']['commit'] for s in sets}) != 1 or len({s['heads']['without']['commit'] for s in sets}) != 1:
        S.die('the angles are not of one commit a set')
    commit, was, mute = (sets[0]['heads'][k]['commit'] for k in ('cured', 'before', 'without'))
    said = {'before': f'THE SECOND CURE ({was[:8]})', 'cured': f'THE THIRD ({commit[:8]})', 'without': 'the same moment WITHOUT the trail'}
    for s in sets:
        deg, ticks, t = s['deg'], s['ticks'], s['turn']
        last = ticks[-1]
        half = t['halfWidthStatedPx']
        place = {p['tick']: p['cornerPlaceInTheWindowStatedPx'] for p in s['perTick']}
        w, h = s['window']
        yy, xx = np.mgrid[0:h, 0:w]

        def bare(kind, tick):
            cx, cy = place[tick]
            ring = (xx - cx) ** 2 + (yy - cy) ** 2 <= (RING * half) ** 2
            return int(((np.abs(s['pics'][tick][kind] - s['pics'][tick]['without']).sum(axis=2) < T.BARE) & ring).sum()), int(ring.sum())

        def cut(kind, tick, reach, times):
            cx, cy = place[tick]
            r = int(reach * half)
            b = (max(0, int(cx) - r), max(0, int(cy) - r), min(w, int(cx) + r), min(h, int(cy) + r))
            c = s['pics'][tick][kind][b[1]:b[3], b[0]:b[2]].astype(np.uint8)
            return np.repeat(np.repeat(c, times, axis=0), times, axis=1), b

        counts = {tick: {kind: bare(kind, tick)[0] for kind in ('before', 'cured')} for tick in ticks}
        ring_px = bare('cured', last)[1]
        differs = {tick: int(np.any(cut('cured', tick, CUT, 1)[0] != cut('before', tick, CUT, 1)[0], axis=2).sum()) for tick in ticks}
        # the px of the cut in which the third differs from the still without: the trail as drawn there (none until a length is laid in the cut)
        drawn = {tick: int(np.any(cut('cured', tick, CUT, 1)[0] != cut('without', tick, CUT, 1)[0], axis=2).sum()) for tick in ticks}
        close = {kind: cut(kind, last, NEAR_CUT, CLOSE) for kind in ('before', 'cured', 'without')}
        box = close['cured'][1]
        if deg in SLIT_AT:
            if not (counts[last]['before'] > 0 and counts[last]['cured'] < counts[last]['before']):
                S.die(f'{deg}: bare px round the corner on the last still: before {counts[last]["before"]}, cured {counts[last]["cured"]}: the slit is not shown closed')
            S.differ([(k, close[k][0]) for k in ('before', 'cured', 'without')], f'{deg}: the corner\'s cuts')
            if drawn[last] == 0:
                S.die(f'{deg}: no trail is drawn in the cut of the last tick')
            if differs[last] == 0:
                S.die(f'{deg}: the cuts of the last tick, BEFORE and CURED, are equal pixel for pixel')
        end = s['perTick'][-1]
        kind_of = 'laid of the pieces of a turn' if deg in SLIT_AT else 'LAID WHOLE, no triangle: THE CONTROL'
        rows.append((f'A STEER OF {deg} DEGREES (the scene lists a joint of {t["turnStatedDeg"]}, {kind_of}). THE CORNER, tick {last}, {box[2] - box[0]}x{box[3] - box[1]} px of the still drawn {CLOSE} times its size, NOT smoothed: '
                     + ', '.join(said[k] for k in ('before', 'cured', 'without')) + f'. MEASURED ON THE STILLS: within {RING} of half the trail\'s width about the corner ({ring_px} px; the corner\'s place and the width STATED by the scene\'s list, {2 * half:.0f} px wide), '
                     f'the pixels that differ from the still without the trail by under {T.BARE} of 765, BARE GROUND INSIDE THE TRAIL: the second cure {counts[last]["before"]} px, the third {counts[last]["cured"]} px (0 wanted). '
                     f'The third differs from the second in {end["pxCuredDiffersFromBefore"]} px of the whole still, {differs[last]} of them within {CUT} of half the width about the corner'
                     + (', the cut of the strip below.' if deg in SLIT_AT else ': a joint laid whole lays no triangle, and what differs is said as counted. Its strip is not drawn: the leaf holds the joints the cure moves.'),
                     [(f'{k.upper()}, {deg} degrees, tick {last}, {CLOSE} times', close[k][0]) for k in ('before', 'cured', 'without')]))
        shown = cut('cured', last, CUT, 1)[1]
        # in motion: the joints laid of pieces; the control's corner alone (its stills are counted all the same, in the record)
        for k in range(0, len(ticks) if deg in SLIT_AT else 0, A_ROW):
            part = ticks[k:k + A_ROW]
            for kind in ('before', 'cured'):
                rows.append((f'{deg} DEGREES IN MOTION, {said[kind]}: a still every {T.STEP} ticks, ticks {part[0]} to {part[-1]} of {ticks[0]} to {last} (from the tick the rider turns to the tick he turns again); '
                             f'{shown[2] - shown[0]}x{shown[3] - shown[1]} px of the still about the corner drawn {TIMES} times its size, NOT smoothed (the window follows the rider, the cut stays on the corner: its place on each tick STATED). '
                             f'Under each: the bare px inside the trail round the corner on that still (until the newer length is laid the far half of the ring is ground).',
                             [(f'tick {tick}: ' + ('NO TRAIL in the cut yet' if drawn[tick] == 0 else f'{counts[tick][kind]} px bare' + (f'; {differs[tick]} px differ from the second cure' if kind == 'cured' else '')), cut(kind, tick, CUT, TIMES)[0]) for tick in part]))
        record.append({'degreesSteered': deg, 'jointListedDeg': t['turnStatedDeg'], 'laidOfThePiecesOfATurn': deg in SLIT_AT, 'ticks': ticks, 'cornerPlaceInTheWindowStatedPxByTick': {str(k): v for k, v in place.items()}, 'halfWidthStatedPx': half,
                       'ringPx': ring_px, 'cornerCutInTheWindowPx': box, 'stripCutOnTheLastTickPx': shown, 'theTurnReadOnTheLastStill': t,
                       'perTick': [{'tick': tick, 'barePxInTheRingBefore': counts[tick]['before'], 'barePxInTheRingCured': counts[tick]['cured'], 'pxCuredDiffersFromBeforeInTheStripsCut': differs[tick], 'pxOfTheTrailInTheStripsCutCured': drawn[tick],
                                    'pxCuredDiffersFromBeforeInTheWholeStill': p['pxCuredDiffersFromBefore']} for tick, p in zip(ticks, s['perTick'])]})
    made = R.made_when(commit)
    w, h = sets[0]['window']
    stamp = T.stamp_ticks()
    by = {r['degreesSteered']: r['perTick'][-1] for r in record}
    head = [
        f'WHAT IT IS: with the Fire line the horse leaves a trail of fire behind his rear hooves; the game lays it length by length, a length every {stamp} ticks (src/world/effects/mutations.ts). Row O2740. '
        f'HERE: THE SLIT AT A JOINT. A turn is filled with pieces cut of the trail\'s own picture; its triangles are cut with their fire beginning a few px of the picture inside their long side '
        f'and were laid with that side on the hard edge of the piece beside it, so a line of bare ground about 1 px wide ran through the trail there (the leaf of the second cure named it "the step at 94.9"). '
        f'THE THIRD CURE ({commit[:8]}; a failing test first, 94034b69): a triangle is laid larger about its right angle by as much as brings the first of its fire ON its line. No new picture, no take, no pack moves. '
        f'THE STILLS: the dev page\'s own rider on Borderland Keep level 1 with a Fire starter (--starter {T.STARTER}; seed {sets[0]["seed"]}, the computer\'s window {w}x{h}, {sets[0]["pxPerL"]:.2f} px a L, the pack as it stands on main {a.main[:8]}); '
        f'from tick {T.FROM} the page steers him in straight legs of {T.LEG} lengths, each turned the angle from the leg before (STATED: the dev page\'s --veer). NOT a stored ride, NOT the build. '
        f'The second cure\'s stills are of {was[:8]} and not made again; the third\'s of {commit[:8]} (made {made}); without the trail (--muteshapes {T.LOOK}) of {mute[:8]}, not made again. '
        f'It is no film: how it reads at speed is NOT SEEN here. The first stage of the Fire line alone, the computer\'s window alone.',
        f'MEASURED on the stills themselves, for each angle (the script stops otherwise): from {was[:8]} to {commit[:8]}, of all that is not a test, a record or a part\'s script, the painter\'s file alone moves; from {mute[:8]} to {was[:8]} the second cure\'s own paths alone; '
        f'three sets of one ride (tick for tick the knight at the same pixel, the bodies as many); every pixel that differs between two of the three lies in the trail\'s own box; in the cut shown the third and WITHOUT are NOT equal pixel for pixel on ' + '; '.join(f'{r["degreesSteered"]}: {sum(1 for p in r["perTick"] if p["pxOfTheTrailInTheStripsCutCured"] > 0)} of {len(r["perTick"])} ticks' for r in record) + ' (on the others no length is laid in the cut yet, said under the cell), the last tick among them; '
        f'at the joints laid of pieces the second cure and the third are NOT equal in the cut of the last tick, and THE BARE PX INSIDE THE TRAIL ROUND THE CORNER on the last still fall: '
        + '; '.join(f'{d} degrees: {by[d]["barePxInTheRingBefore"]} to {by[d]["barePxInTheRingCured"]}' for d in SLIT_AT)
        + '. THE CONTROL, a joint laid whole: ' + '; '.join(f'{d} degrees: {by[d]["barePxInTheRingBefore"]} and {by[d]["barePxInTheRingCured"]} px bare, {by[d]["pxCuredDiffersFromBeforeInTheWholeStill"]} px of the whole still differ' for d in WHOLE_AT)
        + '. The corner\'s place is STATED (the scene\'s list): it says where to look; what is counted is read on the drawn picture.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE MOUNT\'S FIRE TRAIL, THE SLIT AT A JOINT: THE SECOND CURE, THE THIRD, AND WITHOUT THE TRAIL, IN MOTION, a working look (row O2740)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = ROOT / 'out/work' / T.SCRATCH / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    look = f', look {len(list(S.OUT.iterdir())) + 1}' if a.look else ''
    name, size = S.save(im, f'Dusk Knight - The mounts fire trail at sharp turns of {" ".join(str(d) for d in SLIT_AT + WHOLE_AT)} degrees, the slit at a joint, the second cure, the third and without, in motion, Borderland Keep level 1, the computer, the page of {commit[:8]}{look} - main {a.main[:8]}')
    out = {'window': T.WINDOW, 'main': a.main, 'pageCured': sets[0]['heads']['cured'], 'pageBefore': sets[0]['heads']['before'], 'pageWithout': sets[0]['heads']['without'], 'thePathOfThePageThatMovesFromBeforeToCured': PAINTER,
           'made': made, 'seed': sets[0]['seed'], 'pxPerL': sets[0]['pxPerL'], 'veerFromTickStated': T.FROM, 'stampsALegStated': T.LEG, 'ticksOfAStamp': stamp, 'aPixelIsBareUnderThisChangeOf765': T.BARE,
           'theRingIsThisShareOfHalfTheTrailsWidth': RING, 'angles': record, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'slit-strip-wide-{commit[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'angles': [{'deg': r['degreesSteered'], 'last': r['perTick'][-1]} for r in record], 'leaf': out['leaf']}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    st = sub.add_parser('stills')
    st.add_argument('degrees', type=int)
    st.add_argument('--as', dest='commit', required=True)
    sh = sub.add_parser('sheet')
    sh.add_argument('--main', required=True)
    sh.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    sh.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
