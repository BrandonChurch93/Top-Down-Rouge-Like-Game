#!/usr/bin/env python3
"""THE QUARRELMASTER'S BOLT IN THE REAL RIDE, THE FIT TICK BY TICK (the lead's word of Dec 5, 2026, 8:51 AM MT: "ride
that measure once more on a tick where no other mark lies under the bolt"; his ruling of 9:29 AM MT: the shaft at 0.7
to 0.8 of the disk's radius, measured first). Reads the stills of
    node src/world/effects/dev/still.mjs --windows wide --level 1.4 --slowed <ticks> --bareonly --noshots [--shaft 0.8] --out out/work/<name>
(the real ride of land 1's level 4, the Tracking Burst's three bolts; each tick once with the shots and once
without, `shotsHide`; the places are those the scene LISTED) and says for every bolt and tick the disk's farthest
point from a drawn pixel of the shot (sheet_proof.measure_flight, unchanged) against `shot_fit_tolerance_L`.
    python3 assets-src/fx-quarrel/bolt_ride_measure.py 0.7:qb3_07 0.8:qb3_08
Writes proof/bolt-ride-shafts-measured.json. Stops where the stills of two shafts at a tick are equal.
After the build (the lead, Dec 5, 2026, 10:07 AM MT: "your two scripts as its measure"):
    python3 assets-src/fx-quarrel/bolt_ride_measure.py --as=built 0.7:qbb_07 built:qbb_built
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp, arrowed_proof as ap


def load(name):
    folder = os.path.join(ROOT, 'out', 'work', name)
    facts = json.load(open(os.path.join(folder, 'slowed-wide.json')))
    return {(f['tick'], f['what']): (f, np.asarray(Image.open(os.path.join(folder, f['file'])).convert('RGB'))) for f in facts}


def main():
    srgb = ap.shadow_rgb(); height = sp.setting('shot_flight_height_L')
    out = {'rule': 'game-plan/BALANCE-feel.md, shot_fit_tolerance_L', 'shafts': {}}
    seen = {}
    args = sys.argv[1:]
    # --as=<tag>: another file than the mailed sheet's (proof/bolt-ride-<tag>-measured.json); a shaft named `built` is the game's own, no shaft named to the page
    tag = args.pop(0)[len('--as='):] if args and args[0].startswith('--as=') else 'shafts'
    for arg in args:
        shaft, name = arg.split(':')
        g = load(name)
        rows = []
        for t in sorted({t for t, _ in g}):
            f, after = g[(t, 'bare')]; bare = g[(t, 'noshots')][1]; px = f['pxPerL']
            shots = [{'groundPx': s['groundPx'], 'drawnPx': [s['groundPx'][0], s['groundPx'][1] - height * px], 'r': s['r'], 'way': s['way'], 'id': s['id'], 'wasPx': s['wasPx']} for s in f['shots']]
            if not shots:
                continue
            assert (after != bare).any(), (shaft, t, 'the still with the shots equals the one without')
            for other, o in seen.get(t, {}).items():
                assert (after != o).any(), (t, shaft, other, 'equal pixel for pixel')
            seen.setdefault(t, {})[shaft] = after
            for s, p in zip(shots, ap.flights_of(after, bare, shots, px, srgb)):
                rows.append({'tick': t, 'id': s['id'], 'radiusL': s['r'], 'wayDeg': round(float(np.degrees(s['way'])) % 360, 1), 'fitPx': p['fitFarthestPx'], 'missilePx': p['missilePx']})
        allowed = round(sp.setting('shot_fit_tolerance_L') * px, 2)
        fits = [r['fitPx'] for r in rows if r['fitPx'] is not None]
        out['shafts'][shaft] = {'stills': name, 'pxPerL': px, 'allowedPx': allowed, 'worstPx': max(fits), 'over': sum(1 for v in fits if v > allowed), 'of': len(fits), 'rows': rows}
        print(shaft, 'allowed', allowed, 'worst', max(fits), 'over', out['shafts'][shaft]['over'], 'of', len(fits), [r['fitPx'] for r in rows], flush=True)
    json.dump(out, open(os.path.join(HERE, 'proof', f'bolt-ride-{tag}-measured.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
