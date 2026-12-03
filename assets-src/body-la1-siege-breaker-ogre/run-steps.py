#!/usr/bin/env python3
"""The Breaker Charge's run: the ground its painted steps take against the ground the rules cover.

    python3 assets-src/body-la1-siege-breaker-ogre/run-steps.py

MEASURED, no number of the game typed: the rules' side is read by name through
src/world/bodies/big/dev/run-ground.mjs (the Charge's length and pace, the ticks a second, the run's clip); the
painted side is read from keys/charge-strike-1.png to -4.png as they are packed (after the stance of keys.json),
at the part's own pixels a L (part.json, size).

A boot on the ground is a run of opaque columns in the lowest BAND rows of the key. Key 1 and key 3 are the two
contacts (a boot in front, the other on its toe behind); key 2 and key 4 hold one boot under the body. The same
boot is followed from key to key: how far it moves back against the body is how far the body must move forward
for that boot to stand still on the ground.
"""
import json, os, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
BAND = 30   # rows above the lowest opaque row that count as the ground (a measure of this script, not of the game)
GAP = 6     # columns of nothing that part two boots
ALPHA = 40


def boots(name):
    a = np.asarray(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))[:, :, 3] > ALPHA
    bottom = int(np.where(a.any(axis=1))[0][-1])
    xs = np.where(a[bottom - BAND:bottom + 1].any(axis=0))[0]
    runs, start, last = [], int(xs[0]), int(xs[0])
    for x in xs[1:]:
        x = int(x)
        if x > last + GAP:
            runs.append((start, last)); start = x
        last = x
    runs.append((start, last))
    return [(lo + hi) / 2 for lo, hi in runs]


def main():
    part = json.load(open(os.path.join(HERE, 'part.json')))
    px_per_l = part['size']['px'] / part['size']['L']
    rules = json.loads(subprocess.run(['node', 'src/world/bodies/big/dev/run-ground.mjs'], cwd=ROOT, check=True, capture_output=True, text=True).stdout.strip().splitlines()[-1])
    k = [boots(f'charge-strike-{i}') for i in (1, 2, 3, 4)]
    assert len(k[0]) == 2 and len(k[2]) == 2 and len(k[1]) == 1 and len(k[3]) == 1, k
    rear1, front1 = k[0]; under2 = k[1][0]; rear3, front3 = k[2]; under4 = k[3][0]
    moves = [front1 - under2, under2 - rear3, front3 - under4, under4 - rear1]   # px the body must move, key to key
    painted = [m / px_per_l for m in moves]
    out = {
        'pxPerL': round(px_per_l, 2),
        'rules': rules,
        'paintedStepL': [round(p, 3) for p in painted],
        'paintedCycleL': round(sum(painted), 3),
        'rulesCycleL': round(rules['groundACycleL'], 3),
        'rulesPoseL': round(rules['groundAPoseL'], 3),
        'cycleShare': round(sum(painted) / rules['groundACycleL'], 3),
    }
    print(json.dumps(out, indent=2))
    print(f"MEASURED: one cycle of the {rules['stepKeys']} step keys is painted over {out['paintedCycleL']} L of ground; the rules cover "
          f"{out['rulesCycleL']} L in the {rules['cycleTicks']:.2f} ticks the cycle takes ({out['cycleShare'] * 100:.1f} percent). Key to key the boot "
          f"on the ground asks for {', '.join(str(p) for p in out['paintedStepL'])} L where the rules give {out['rulesPoseL']} L a pose.")


if __name__ == '__main__':
    main()
