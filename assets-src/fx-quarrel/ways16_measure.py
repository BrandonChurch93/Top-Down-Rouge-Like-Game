#!/usr/bin/env python3
"""THE FIT OF THE ARROWED SHOT ON SIXTEEN WAYS (the lead's ruling of Dec 5, 2026, 9:29 AM MT: "the shaft at 0.7 to
0.8 of the disks radius, a sheet and a drawn test on sixteen ways first"). Reads the stills of
    node src/world/effects/dev/still.mjs --quarrel floor:<T> --quarrelways 16 --shafts 0.7,0.75,0.8 --points <release.json> --windows <w> --level 1.5 --out out/work/q16_<w>
(sixteen stand-in flights in a copy of the state, each on its own way a sixteenth of a turn apart, drawn by the
GAME's painter src/world/effects/shots.ts with the shaft named; the game's file is not touched) and measures, on the
drawn stills alone, the rule of game-plan/BALANCE-feel.md l.205 (`shot_fit_tolerance_L`): the disk's farthest point
from a drawn pixel of the shot, the measure of sheet_proof.measure_flight unchanged (pixels' middles), and beside
it the same distance to the drawn pixel's SQUARE (told, no gauge). Stops where two stills set side by side are equal.
    python3 assets-src/fx-quarrel/ways16_measure.py [--as=quarrelmaster] wide:q16_wide ipad:q16_ipad phoneSideways:q16_side phoneUpright:q16_up
"""
import json, os, sys
import numpy as np
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp, arrowed_proof as ap


def main():
    srgb = ap.shadow_rgb()
    out = {'rule': 'game-plan/BALANCE-feel.md, shot_fit_tolerance_L', 'toleranceL': sp.setting('shot_fit_tolerance_L'), 'windows': {}}
    args = sys.argv[1:]
    tag = args.pop(0)[len('--as='):] if args and args[0].startswith('--as=') else 'crossbowman'
    for arg in args:
        window, name = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', name)
        facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
        px = facts[0]['pxPerL']
        fb, bare = sp.load(folder, facts, 'bare')
        assert len({sh['r'] for sh in fb['seen']['shots']}) == 1
        m = {'pxPerL': px, 'radiusL': fb['seen']['shots'][0]['r'], 'radiusPx': round(fb['seen']['shots'][0]['r'] * px, 2), 'tick': facts[0]['tick'], 'level': facts[0]['level'], 'allowedPx': round(sp.setting('shot_fit_tolerance_L') * px, 2), 'shafts': {}}
        stills = {}
        for f in facts:
            if not f['what'].startswith('game-shaft-'):
                continue
            shaft = f['what'][len('game-shaft-'):]
            _, arr = sp.load(folder, facts, f['what'])
            assert f['opts']['shaft'] == float(shaft) and f['opts']['shots'] == 'game', f['opts']
            assert (arr != bare).any(), (window, shaft, 'equals the bare still')
            for other, o in stills.items():
                assert (arr != o).any(), (window, shaft, other, 'equal pixel for pixel')
            stills[shaft] = arr
            # the game's painter tells the page nothing of what it laid: the places are those the page SAID in the bare still (the
            # same sixteen flights, settled: no lead), and the measure itself reads the drawn pixels about each
            per = ap.flights_of(arr, bare, fb['seen']['shots'], px, srgb)
            assert len(per) == 16, (window, shaft, len(per))
            ways = sorted((round(float(np.degrees(p['way'])) % 360, 1), p['fitFarthestPx']) for p in per)
            fits = [w[1] for w in ways]
            m['shafts'][shaft] = {'worstPx': max(fits), 'passes': bool(max(fits) <= m['allowedPx']), 'waysOver': [w[0] for w in ways if w[1] > m['allowedPx']],
                                  'byWayDeg': {str(w[0]): w[1] for w in ways}, 'missilePx': sorted(p['missilePx'] for p in per)[::15],
                                  'unlikeBarePx': int((np.abs(arr.astype(int) - bare.astype(int)).sum(axis=2) > 0).sum())}
        out['windows'][window] = m
        print(window, 'r', m['radiusL'], 'px/L', px, 'allowed', m['allowedPx'], {s: (v['worstPx'], len(v['waysOver'])) for s, v in m['shafts'].items()})
    json.dump(out, open(os.path.join(HERE, 'proof', f'ways16-{tag}-measured.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
