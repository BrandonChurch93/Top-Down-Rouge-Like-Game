#!/usr/bin/env python3
"""ONE RIDE FILMED TWICE, WITH THE KNIGHT'S WEAPON AND WITH NONE, JOINED TICK FOR TICK (Q6's proof).

    python3 -B src/world/marks/dev/edges-pair.py --with-dir <stills> --bare-dir <stills> --stem <window>-<steer>
        --labels <label>,<label>,... --out-dir <folder> [--also <label>,...]

The lead's acceptance of the marks' edges over the weapons' effects (Dec 6, 2026, 10:03 PM MT): "the lines
equal with and without the weapon". A mark that changes from tick to tick (a giant's lane, cut shorter
behind the giant as it leaps) holds the same lines in no two ticks, so edges-game-sheet.py cannot count it
across ticks. Here the same ride is filmed a second time by the same probe with the weapon taken out of the
knight's hand shortly before (the probe's hand: that second ride is HELD, no player gets it), and each step
of the first is set beside the SAME step of the second.

IT PROVES BEFORE IT WRITES, step by step: the two rides stand on the same tick, with the same view, the
same place of the rider and of the mark's maker, the same health of the rider and the same marks (id, phase
and `seen`). Any of these false: nothing is written, exit 1. It then writes <out-dir>/<stem>.json and the
stills, those of the ride with no weapon under the label `bare-<label>`, for edges-game-sheet.py:

    ... edges-game-sheet.py --dir <out-dir> --stem <stem> --without bare-<label> --with <label> --expect none

No number of the game is typed here.
"""
import argparse, json, os, shutil, sys

WHO = 'edges pair'
ap = argparse.ArgumentParser()
ap.add_argument('--with-dir', required=True)
ap.add_argument('--bare-dir', required=True)
ap.add_argument('--stem', required=True)
ap.add_argument('--labels', required=True)
ap.add_argument('--out-dir', required=True)
ap.add_argument('--also', default='', help='steps of the ride with the weapon joined as they are (a still with no mark, for --bare of the sheet)')
a = ap.parse_args()


def ride(folder):
    facts = json.load(open(os.path.join(folder, a.stem + '.json')))
    return facts, {s['label']: s for s in facts['stills']}


with_facts, with_rows = ride(a.with_dir)
_, bare_rows = ride(a.bare_dir)
same = lambda s: (s['tick'], s['view'], s.get('lord') and (s['lord']['x'], s['lord']['y']), (s['rider']['x'], s['rider']['y'], s['rider']['hp']),
                  [(m['id'], m['phase'], m.get('seen')) for m in s['marks']])
labels = a.labels.split(',')
bad = []
for label in labels:
    if label not in with_rows or label not in bare_rows:
        bad.append(f'no step "{label}" in both rides')
    elif same(with_rows[label]) != same(bare_rows[label]):
        bad.append(f'the rides differ at "{label}": {same(with_rows[label])} with the weapon, {same(bare_rows[label])} with none')
if bad:
    for line in bad:
        print(f'{WHO}: REFUSED: {line}')
    sys.exit(1)
os.makedirs(a.out_dir, exist_ok=True)
stills = []
for label in labels:
    for folder, row, name in ((a.bare_dir, bare_rows[label], 'bare-' + label), (a.with_dir, with_rows[label], label)):
        shutil.copyfile(os.path.join(folder, f'{a.stem}-{label}.png'), os.path.join(a.out_dir, f'{a.stem}-{name}.png'))
        stills.append({**row, 'label': name, 'file': os.path.join(a.out_dir, f'{a.stem}-{name}.png')})
for label in [l for l in a.also.split(',') if l]:
    if label not in with_rows:
        raise SystemExit(f'{WHO}: REFUSED: no step "{label}" in the ride with the weapon')
    shutil.copyfile(os.path.join(a.with_dir, f'{a.stem}-{label}.png'), os.path.join(a.out_dir, f'{a.stem}-{label}.png'))
    stills.append(with_rows[label])
json.dump({**{k: v for k, v in with_facts.items() if k != 'stills'}, 'stills': stills}, open(os.path.join(a.out_dir, a.stem + '.json'), 'w'))
print(f'{WHO}: {len(labels)} steps of {a.stem} stand in both rides on the same tick, view, rider, maker and marks: joined in {a.out_dir}')
