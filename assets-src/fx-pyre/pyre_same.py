#!/usr/bin/env python3
"""
IS THE SHEET OF THE PYRE NOVA IN THE GAME STILL WHAT THE HEAD DRAWS? The sheet of Dec 9, 2026, 4:47 AM MT
(proof/Dusk Knight - Pyre Nova in the game, ...; proof/pyre-in-game.measures.json) was made of a scratch with
the look's name off the list of looks that wait. Now the name is off the list in the head itself. This script
draws every still of that sheet anew by the GAME's own built page of the tree in hand (pyre_views.mjs), from
the sheet's own record (the ride, the step, the cut), and says, a cell:

  SAME    the cell's pixels are the sheet's, pixel for pixel (sha256 of the RGB bytes, as pyre_sheet.py reads them);
  CHANGED they are not.

  python3 assets-src/fx-pyre/pyre_same.py --out out/work/pyre/cells

It also writes the cells and their records to <out> as pyre_stills.py does (<level>-<window>.cells.json), so
that pyre_sheet.py can make the sheet anew of them where a cell has changed. It breaks if a ride is not the
sheet's own (sha256), or if the page does not stand at the step and the world tick the sheet's record names.
Two page jobs at a time at most. Nothing is typed of the game: every number here is read from the record.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RECORD = os.path.join(HERE, 'proof', 'pyre-in-game.measures.json')
MADE_BY_THE_SHEET = ('pixelsSha256', 'measured', 'floorLight', 'read')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def run_views(replay, window, steps, out):
    cmd = ['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', out]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'pyre same: the views of {replay} failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
    return json.load(open(os.path.join(ROOT, out, 'views.json')))


def main():
    out = sys.argv[sys.argv.index('--out') + 1]
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    record = json.load(open(RECORD))
    jobs = {}
    for c in record['cells']:
        jobs.setdefault((c['replay'], c['window']), []).append(c)

    def one(job):
        (replay, window), cells = job
        tmp = os.path.join(out, f"_still-{abs(hash((replay, window))) % 10 ** 8}")
        views = run_views(replay, window, sorted({c['step'] for c in cells}), tmp)
        by_step = {s['step']: s for s in views['stills']}
        made = []
        for c in cells:
            still = by_step[c['step']]
            if still['replaySha256'] != c['replaySha256']:
                raise SystemExit(f"pyre same: {replay} is not the sheet's ride: sha256 {still['replaySha256']}, the sheet's {c['replaySha256']}")
            if still['run']['tick'] != c['tick'] or still['run']['step'] != c['step']:
                raise SystemExit(f"pyre same: {replay} step {c['step']}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the sheet's record says tick {c['tick']}")
            im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
            if list(im.size) != c['stillSize']:
                raise SystemExit(f"pyre same: {replay} step {c['step']}: the still is {im.size}, the sheet's {c['stillSize']}")
            x0, y0, cw, ch = c['cut']
            cell = im.crop((x0, y0, x0 + cw, y0 + ch))
            cell.save(os.path.join(ROOT, out, c['file']))
            rgb = np.asarray(cell)
            now = {k: v for k, v in c.items() if k not in MADE_BY_THE_SHEET}
            now.update({'stillSha256': still['sha256'], 'stateEqual': still.get('stateEqual'), 'cellSha256': sha(os.path.join(ROOT, out, c['file']))})
            made.append((now, hashlib.sha256(rgb.tobytes()).hexdigest() == c['pixelsSha256'], still['sha256'] == c['stillSha256']))
        shutil.rmtree(os.path.join(ROOT, tmp))
        page = {'commit': views['commit'], 'dirty': views['dirty'], 'made': views['made'], 'browser': views['browser'], 'drawing': views['drawing']}
        print(f"pyre same: {replay} in {window}: {sum(1 for m in made if m[1])} of {len(made)} cells the sheet's own", flush=True)
        return page, made

    done = {}
    same = changed = whole = 0
    names = []
    page = None
    with ThreadPoolExecutor(max_workers=2) as pool:
        for page, made in pool.map(one, jobs.items()):
            for now, cell_same, still_same in made:
                tag = f"{now['level'].lower().replace('.', '-')}-{now['window']}"
                done.setdefault(tag, {'page': page, 'cells': []})['cells'].append(now)
                same += cell_same
                changed += not cell_same
                whole += still_same
                if not cell_same:
                    names.append(now['file'])
    for tag, d in done.items():
        json.dump(d, open(os.path.join(ROOT, out, f'{tag}.cells.json'), 'w'), indent=1)
    total = same + changed
    print(f"pyre same: the page of commit {page['commit']}{' (dirty)' if page['dirty'] else ''}, {page['made']}: {total} cells drawn anew; SAME as the sheet's, pixel for pixel: {same}; CHANGED: {changed}; whole stills the same byte for byte: {whole} of {total}")
    for n in sorted(names):
        print(f'pyre same: CHANGED {n}')


main()
