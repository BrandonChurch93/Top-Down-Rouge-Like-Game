#!/usr/bin/env python3
"""
THE HOLE AT THE POINT OF A JOINT'S WEDGES, AS THE GAME DRAWS IT, IN MOTION: THE THIRD CURE, THE FOURTH, AND WITHOUT THE
TRAIL (the keeper's row O2740; what the lead's eye named on the leaf of the third cure: "a short dark notch at the
joint"). The wedges that fill the outer side of a turn are cut bare at their point and all meet ON the joint, so a
hole of bare ground stood there (src/world/effects/mutations.ts, `TRAIL_ENDS.fanTipPx`; a failing test first,
69f5df88). This script sets the stills of the third cure (BEFORE) beside those of the fourth (CURED) and the same
moments without the trail.

It is turn_strip.py's own reading (the same ride, the same ticks, its proofs 2 to 5), as slit_strip.py reads it, with
three things of its own:
  THE SETS: BEFORE is the third cure's set, out/work/trail-turn2/<degrees>-slit, not made again; CURED is
     out/work/trail-turn2/<degrees>-dot, made by this script; WITHOUT is out/work/trail-turn2/<degrees>-mute, not made
     again.
  THE COMMITS (in place of turn_strip.py's rule 1): from BEFORE's commit to CURED's, and from WITHOUT's to BEFORE's,
     of all that is not a test, a record or a script of a part's folder (PAGE_NOT), the painter's file alone moves; in
     WITHOUT the trail is painted by nothing. SAID on the leaf.
  THE HOLE, MEASURED ON THE STILL ITSELF: about the corner (its place STATED by the scene's list: it only says where
     to look), within RING of half the trail's width, the pixels that differ from the still without the trail by under
     turn_strip.py's BARE: bare ground inside the trail; and the WEAKEST pixel there (how little the still differs from
     the still without, of 765). Counted on every tick, BEFORE and CURED. THE SCRIPT STOPS, and no leaf is written,
     unless at every angle of HOLE_AT the count of the last still is over 0 BEFORE and lower CURED, and at EVERY angle
     the two stills are not equal pixel for pixel in the cut shown and the trail is drawn in that cut. An angle of
     COUNTED_AT is said as counted, whatever the count.

  python3 assets-src/fx-trail/dot_strip.py stills <degrees> --as <commit>
  python3 assets-src/fx-trail/dot_strip.py sheet --main <sha> --read "<the clock of the reading>" [--look] [--faults "..."]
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
T.KINDS = {'before': 'slit', 'cured': 'dot', 'without': 'mute'}
T.OVER_MUST_DIFFER = True   # the wedges of a joint laid whole meet on the joint too: the fourth cure moves it
PAINTER = 'src/world/effects/mutations.ts'
PAGE_NOT = ('tests/', 'work/', 'assets-src/')   # what the page is not built of: tests, records, and the scripts and proofs of a part's folder
HOLE_AT = (90,)          # steers at whose joint the hole is CLAIMED closed on the still (the script stops otherwise)
COUNTED_AT = (45, 135)   # steers said as counted
RING = 0.3           # the hole is counted within so much of half the trail's width about the corner (the test's own reach: three tenths of the half band)
CUT = 1.0            # the strip's cut reaches so much of half the trail's width to every side of the corner
NEAR_CUT = 0.8       # and the corner's close cut so much
TIMES = 6            # the strip's cut drawn so many times its size, not smoothed
CLOSE = 16           # the corner's close cut drawn so many times its size, not smoothed
A_ROW = 6


def commits_rule(deg, heads):
    for a, b in (('before', 'cured'), ('without', 'before')):
        # by -z: a proof's name holds spaces
        moved = [p for p in R.git('diff', '--name-only', '--no-renames', '-z', heads[a]['commit'], heads[b]['commit']).stdout.split('\0') if p and not p.startswith(PAGE_NOT)]
        if moved != [PAINTER]:
            S.die(f'{deg}: from the commit of {a.upper()} to that of {b.upper()} these paths of the page move: {moved}; wanted {PAINTER} alone')
    if heads['without']['theTrailPainted'] or not heads['before']['theTrailPainted'] or not heads['cured']['theTrailPainted']:
        S.die(f'{deg}: WITHOUT alone is the set with the trail painted by nothing')


T.commits_rule = commits_rule


def make_stills(a):
    T.make_stills(SimpleNamespace(degrees=a.degrees, commit=a.commit, mute=False, cured=False, kind='dot'))


def sheet(a):
    rows, record = [], []
    sets = [T.one_angle(d) for d in sorted(HOLE_AT + COUNTED_AT)]
    if any(len({s['heads'][k]['commit'] for s in sets}) != 1 for k in ('cured', 'before', 'without')):
        S.die('the angles are not of one commit a set')
    commit, was, mute = (sets[0]['heads'][k]['commit'] for k in ('cured', 'before', 'without'))
    said = {'before': f'THE THIRD CURE ({was[:8]})', 'cured': f'THE FOURTH ({commit[:8]})', 'without': 'the same moment WITHOUT the trail'}
    for s in sets:
        deg, ticks, t = s['deg'], s['ticks'], s['turn']
        last = ticks[-1]
        half = t['halfWidthStatedPx']
        place = {p['tick']: p['cornerPlaceInTheWindowStatedPx'] for p in s['perTick']}
        w, h = s['window']
        yy, xx = np.mgrid[0:h, 0:w]

        def hole(kind, tick):
            cx, cy = place[tick]
            ring = (xx - cx) ** 2 + (yy - cy) ** 2 <= (RING * half) ** 2
            change = np.abs(s['pics'][tick][kind] - s['pics'][tick]['without']).sum(axis=2)
            return int(((change < T.BARE) & ring).sum()), int(change[ring].min()), int(ring.sum())

        def cut(kind, tick, reach, times):
            cx, cy = place[tick]
            r = int(reach * half)
            b = (max(0, int(cx) - r), max(0, int(cy) - r), min(w, int(cx) + r), min(h, int(cy) + r))
            c = s['pics'][tick][kind][b[1]:b[3], b[0]:b[2]].astype(np.uint8)
            return np.repeat(np.repeat(c, times, axis=0), times, axis=1), b

        counts = {tick: {kind: hole(kind, tick)[0] for kind in ('before', 'cured')} for tick in ticks}
        weakest = {tick: {kind: hole(kind, tick)[1] for kind in ('before', 'cured')} for tick in ticks}
        ring_px = hole('cured', last)[2]
        differs = {tick: int(np.any(cut('cured', tick, CUT, 1)[0] != cut('before', tick, CUT, 1)[0], axis=2).sum()) for tick in ticks}
        # the px of the cut in which the fourth differs from the still without: the trail as drawn there (none until a length is laid in the cut)
        drawn = {tick: int(np.any(cut('cured', tick, CUT, 1)[0] != cut('without', tick, CUT, 1)[0], axis=2).sum()) for tick in ticks}
        close = {kind: cut(kind, last, NEAR_CUT, CLOSE) for kind in ('before', 'cured', 'without')}
        box = close['cured'][1]
        S.differ([(k, close[k][0]) for k in ('before', 'cured', 'without')], f'{deg}: the corner\'s cuts')
        if drawn[last] == 0:
            S.die(f'{deg}: no trail is drawn in the cut of the last tick')
        if differs[last] == 0:
            S.die(f'{deg}: the cuts of the last tick, BEFORE and CURED, are equal pixel for pixel')
        if deg in HOLE_AT and not (counts[last]['before'] > 0 and counts[last]['cured'] < counts[last]['before']):
            S.die(f'{deg}: bare px about the corner on the last still: before {counts[last]["before"]}, cured {counts[last]["cured"]}: the hole is not shown closed')
        end = s['perTick'][-1]
        kind_of = 'THE HOLE CLAIMED CLOSED: the script stops unless the bare px fall' if deg in HOLE_AT else 'said as counted, whatever the count'
        rows.append((f'A STEER OF {deg} DEGREES (the scene lists a joint of {t["turnStatedDeg"]}; {kind_of}). THE CORNER, tick {last}, {box[2] - box[0]}x{box[3] - box[1]} px of the still drawn {CLOSE} times its size, NOT smoothed: '
                     + ', '.join(said[k] for k in ('before', 'cured', 'without')) + f'. MEASURED ON THE STILLS: within {RING} of half the trail\'s width about the corner ({ring_px} px; the corner\'s place and the width STATED by the scene\'s list, {2 * half:.0f} px wide), '
                     f'the pixels that differ from the still without the trail by under {T.BARE} of 765, BARE GROUND INSIDE THE TRAIL: the third cure {counts[last]["before"]} px, the fourth {counts[last]["cured"]} px (0 wanted); '
                     f'the WEAKEST pixel there differs from the still without by {weakest[last]["before"]} of 765 in the third and by {weakest[last]["cured"]} in the fourth. '
                     f'The fourth differs from the third in {end["pxCuredDiffersFromBefore"]} px of the whole still, {differs[last]} of them within {CUT} of half the width about the corner, the cut of the strip below.',
                     [(f'{k.upper()}, {deg} degrees, tick {last}, {CLOSE} times', close[k][0]) for k in ('before', 'cured', 'without')]))
        shown = cut('cured', last, CUT, 1)[1]
        for k in range(0, len(ticks), A_ROW):
            part = ticks[k:k + A_ROW]
            for kind in ('before', 'cured'):
                rows.append((f'{deg} DEGREES IN MOTION, {said[kind]}: a still every {T.STEP} ticks, ticks {part[0]} to {part[-1]} of {ticks[0]} to {last} (from the tick the rider turns to the tick he turns again); '
                             f'{shown[2] - shown[0]}x{shown[3] - shown[1]} px of the still about the corner drawn {TIMES} times its size, NOT smoothed (the window follows the rider, the cut stays on the corner: its place on each tick STATED). '
                             f'Under each: the bare px inside the trail about the corner on that still and its weakest pixel (until the newer length is laid the far half of the ring is ground).',
                             [(f'tick {tick}: ' + ('NO TRAIL in the cut yet' if drawn[tick] == 0 else f'{counts[tick][kind]} px bare, weakest {weakest[tick][kind]}' + (f'; {differs[tick]} px differ from the third' if kind == 'cured' else '')), cut(kind, tick, CUT, TIMES)[0]) for tick in part]))
        record.append({'degreesSteered': deg, 'jointListedDeg': t['turnStatedDeg'], 'theHoleClaimedClosed': deg in HOLE_AT, 'ticks': ticks, 'cornerPlaceInTheWindowStatedPxByTick': {str(k): v for k, v in place.items()}, 'halfWidthStatedPx': half,
                       'ringPx': ring_px, 'cornerCutInTheWindowPx': box, 'stripCutOnTheLastTickPx': shown, 'theTurnReadOnTheLastStill': t,
                       'perTick': [{'tick': tick, 'barePxInTheRingBefore': counts[tick]['before'], 'barePxInTheRingCured': counts[tick]['cured'], 'weakestPxInTheRingBeforeOf765': weakest[tick]['before'], 'weakestPxInTheRingCuredOf765': weakest[tick]['cured'],
                                    'pxCuredDiffersFromBeforeInTheStripsCut': differs[tick], 'pxOfTheTrailInTheStripsCutCured': drawn[tick], 'pxCuredDiffersFromBeforeInTheWholeStill': p['pxCuredDiffersFromBefore']} for tick, p in zip(ticks, s['perTick'])]})
    made = R.made_when(commit)
    w, h = sets[0]['window']
    stamp = T.stamp_ticks()
    by = {r['degreesSteered']: r['perTick'][-1] for r in record}
    head = [
        f'WHAT IT IS: with the Fire line the horse leaves a trail of fire behind his rear hooves; the game lays it length by length, a length every {stamp} ticks (src/world/effects/mutations.ts). Row O2740. '
        f'HERE: THE HOLE AT THE POINT OF A JOINT\'S WEDGES. The outer side of a turn is filled with wedges cut of the trail\'s own picture; each wedge is cut bare at its point, where it is too thin to be drawn, '
        f'and every wedge about a joint is laid with its point ON the joint, so the bare points met there as a small hole of bare ground (the lead\'s eye on the leaf of the third cure: "a short dark notch at the joint"). '
        f'THE FOURTH CURE ({commit[:8]}; a failing test first, 69f5df88): in the point of each wedge at the joint a copy of that wedge is laid, small both ways alike, and a copy in the copy\'s point, until under half a px of the picture is left bare. No new picture, no take, no pack moves. '
        f'THE STILLS: the dev page\'s own rider on Borderland Keep level 1 with a Fire starter (--starter {T.STARTER}; seed {sets[0]["seed"]}, the computer\'s window {w}x{h}, {sets[0]["pxPerL"]:.2f} px a L, the pack as it stands on the tree of {a.main}, read {a.read}); '
        f'from tick {T.FROM} the page steers him in straight legs of {T.LEG} lengths, each turned the angle from the leg before (STATED: the dev page\'s --veer). NOT a stored ride, NOT the build. '
        f'The third cure\'s stills are of {was[:8]} and not made again; the fourth\'s of {commit[:8]} (made {made}); without the trail (--muteshapes {T.LOOK}) of {mute[:8]}, not made again. '
        f'It is no film: how it reads at speed is NOT SEEN here. The first stage of the Fire line alone, the computer\'s window alone.',
        f'MEASURED on the stills themselves, for each angle (the script stops otherwise): from {was[:8]} to {commit[:8]} and from {mute[:8]} to {was[:8]}, of all that is not a test, a record or a part\'s script, the painter\'s file alone moves; '
        f'three sets of one ride (tick for tick the knight at the same pixel, the bodies as many); every pixel that differs between two of the three lies in the trail\'s own box; in the cut shown the fourth and WITHOUT are NOT equal pixel for pixel on ' + '; '.join(f'{r["degreesSteered"]}: {sum(1 for p in r["perTick"] if p["pxOfTheTrailInTheStripsCutCured"] > 0)} of {len(r["perTick"])} ticks' for r in record) + ' (on the others no length is laid in the cut yet, said under the cell); '
        f'at every angle the third cure and the fourth are NOT equal in the cut of the last tick. THE BARE PX INSIDE THE TRAIL ABOUT THE CORNER on the last still, the third to the fourth (and the weakest pixel, of 765): '
        + '; '.join(f'{d} degrees{" (CLAIMED: it falls)" if d in HOLE_AT else " (as counted)"}: {by[d]["barePxInTheRingBefore"]} to {by[d]["barePxInTheRingCured"]} px ({by[d]["weakestPxInTheRingBeforeOf765"]} to {by[d]["weakestPxInTheRingCuredOf765"]})' for d in sorted(by))
        + '. The corner\'s place is STATED (the scene\'s list): it says where to look; what is counted is read on the drawn picture.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE MOUNT\'S FIRE TRAIL, THE HOLE AT THE POINT OF A JOINT\'S WEDGES: THE THIRD CURE, THE FOURTH, AND WITHOUT THE TRAIL, IN MOTION, a working look (row O2740)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = ROOT / 'out/work' / T.SCRATCH / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    look = f', look {len(list(S.OUT.iterdir())) + 1}' if a.look else ''
    name, size = S.save(im, f'Dusk Knight - The mounts fire trail at turns of {" ".join(str(d) for d in sorted(by))} degrees, the hole at a joints point, the third cure, the fourth and without, in motion, Borderland Keep level 1, the computer, the page of {commit[:8]}{look} - main {a.main[:8]}')
    out = {'window': T.WINDOW, 'main': a.main, 'mainReadAt': a.read, 'pageCured': sets[0]['heads']['cured'], 'pageBefore': sets[0]['heads']['before'], 'pageWithout': sets[0]['heads']['without'], 'thePathOfThePageThatMovesFromBeforeToCured': PAINTER,
           'made': made, 'seed': sets[0]['seed'], 'pxPerL': sets[0]['pxPerL'], 'veerFromTickStated': T.FROM, 'stampsALegStated': T.LEG, 'ticksOfAStamp': stamp, 'aPixelIsBareUnderThisChangeOf765': T.BARE,
           'theRingIsThisShareOfHalfTheTrailsWidth': RING, 'angles': record, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'dot-strip-wide-{commit[:8]}.measures.json'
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
    sh.add_argument('--main', required=True, help='the full sha of the tree whose pack the page drew')
    sh.add_argument('--read', required=True, help='the clock of that reading, as read')
    sh.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    sh.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
