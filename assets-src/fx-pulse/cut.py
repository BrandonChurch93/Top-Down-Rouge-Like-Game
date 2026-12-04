#!/usr/bin/env python3
"""Writes the crescents of the steel line's pulse as files for the pack (pieces/), from the take as the picture
tool returned it (original/t1_pulse.png; bytes untouched), in the colour the lead ruled.

Run from the repository's root or from this folder: python3 assets-src/fx-pulse/cut.py

The keys are the keys of the sheet the lead ruled on (Dec 4, 2026, 9:21 AM MT: "the pulse's crescents in THE
OFFER's colour (yes, your pick: half toward steel white reads as steel and stands off the gems' blue)"), made by
the same functions (assets-src/fx-rot/look_proof.py, read here as a library): the take as paint by its light,
made round, mended (nothing beyond its brightest round but a soft edge; the ring broken into crescents), each
crescent a piece of its own from its own part of the round, its colour brought STEEL of the way to white.
Nothing is painted in.
Each piece is written on a canvas of its own with the round's middle on the canvas's middle (part.json's
anchor), so the painter turns every piece about the knight's place, at the take's own size (the master's).
THE SIZE (part.json): the brightest round's radius, MEASURED here, stands for the pulse's radius of the plan
(the second number of `mutation_steel_ironclad`, game-plan/BALANCE-build.md l.148), read by name here and
held to part.json by tests/world/effects/keys.test.ts.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as P  # noqa: E402

RADIUS = ('mutation_steel_ironclad', 1)   # the setting and the place in it of the pulse's radius, in L


def main():
    take = os.path.join(HERE, 'original', 't1_pulse.png')
    master, half, big = P.pulse_master()
    offer = P.steel(master)
    side = 2 * half
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index = {'take': 'original/t1_pulse.png', 'sha256': hashlib.sha256(open(take, 'rb').read()).hexdigest(),
             'shares': {'steel': P.STEEL, 'feather': P.FEATHER, 'gap': P.GAP, 'band': P.BAND, 'soft': P.SOFT}, 'crescents': P.CRESCENTS,
             'canvas': side, 'anchor': [side / 2, side / 2], 'radiusPx': round(float(big), 2), 'radiusSetting': RADIUS[0], 'radiusAt': RADIUS[1],
             'radiusL': P.setting(RADIUS[0])[RADIUS[1]], 'pieces': {}}
    made = []
    for q, (piece, box) in enumerate(P.pulse_crescents(offer, half)):
        canvas = Image.new('RGBA', master.size, (0, 0, 0, 0))
        canvas.paste(piece, box[:2])
        out = canvas
        a = np.asarray(out.split()[3])
        ys, xs = np.nonzero(a > 8)
        assert len(xs), q
        r = np.hypot(xs + 0.5 - side / 2, ys + 0.5 - side / 2)
        # PROVED on the written piece: nothing lies beyond the round's soft edge, and the piece keeps to its own part of the round
        assert r.max() <= big * (1 + P.FEATHER) + P.SMEAR, (q, 'the crescent passes the round', float(r.max()), big)
        name = f'crescent-{q + 1}'
        out.save(os.path.join(HERE, 'pieces', name + '.png'), optimize=True)
        made.append(np.asarray(out))
        index['pieces'][name] = {'file': f'pieces/{name}.png', 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'painted': int(len(xs)), 'farthestPx': round(float(r.max()), 2)}
    for i in range(len(made)):
        for j in range(i + 1, len(made)):
            assert (made[i] != made[j]).any(), ('two crescents are one picture', i, j)
            assert not ((made[i][..., 3] > 8) & (made[j][..., 3] > 8)).any(), ('two crescents lie on each other', i, j)
    c0, c1 = np.asarray(master).astype(float), np.asarray(offer).astype(float)
    w = c0[..., 3]
    b0, b1 = float(((c0[..., 2] - c0[..., 0]) * w).sum() / w.sum()), float(((c1[..., 2] - c1[..., 0]) * w).sum() / w.sum())
    assert b0 > 0 and abs(b1 - b0 * (1 - P.STEEL)) <= 1, ('the colour is not the take\'s brought toward white', b0, b1)
    index['blueOverRed'] = {'take': round(b0, 2), 'pieces': round(b1, 2)}
    with open(os.path.join(HERE, 'pieces', 'index.json'), 'w') as f:
        json.dump(index, f, indent=2)
        f.write('\n')
    print(json.dumps({k: v for k, v in index.items() if k != 'shares'}))


if __name__ == '__main__':
    main()
