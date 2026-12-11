#!/usr/bin/env python3
"""WHERE A KEY'S BOOTS STOOD BEFORE ITS HEAD WAS RETAKEN (keys.json, `bootsOf`; row O1649 of the list).

  python3 assets-src/body-la1-castellan-vane/boots-before.py      from the repo's root

For each key keys.json names in `bootsOf.keys` it reads the key as the sha named there holds it (by `git show`, so
the before is the committed file and no copy) and counts, for every column of the canvas, the pixels of paint in the
key's lowest rows over the foot's line. It writes boots-before.json, which cut-keys.py reads: the cut slides the
key of today along the foot's line to where its own columns agree best with these.
  rows   the lowest FOOT share of the old key's own height, cut-keys.py's own share for a stance (read from its
         source, not typed), the tallest of the keys named;
  reach  how far the cut may slide a key, px of the key: REACH below, a PICK (the tool moved no boots farther than a
         tenth of it in the three retakes measured, Dec 10, 2026).
It changes no picture.
"""
import hashlib, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
REL = os.path.relpath(HERE, ROOT)
REACH = 60          # PICK, px of the key: the farthest slide asked of the fit


def stop(why):
    print('STOPPED, nothing written:', why, file=sys.stderr)
    sys.exit(1)


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv, named = spec['canvas'], spec['bootsOf']
    src = open(os.path.join(HERE, 'cut-keys.py')).read()
    paint = int(re.search(r'^ALPHA_MIN\s*=\s*(\d+)', src, re.M).group(1))
    foot = float(re.search(r'^FOOT\s*=\s*([\d.]+)', src, re.M).group(1))
    pics = {}
    for name, sha in named['keys'].items():
        got = subprocess.run(['git', 'show', f'{sha}:{REL}/keys/{name}.png'], cwd=ROOT, capture_output=True)
        if got.returncode != 0:
            stop(f'{sha} holds no key {name}: {got.stderr.decode().strip()}')
        pic = np.asarray(Image.open(io.BytesIO(got.stdout)).convert('RGBA'))[..., 3] > paint
        if pic.shape != (cv['height'], cv['width']):
            stop(f'{name} at {sha} is not of the canvas of today')
        if pic[cv['footY']:].any():
            stop(f'{name} at {sha} holds paint under the foot\'s line')
        pics[name] = (pic, hashlib.sha256(got.stdout).hexdigest())
    rows = max(round((cv['footY'] - int(np.where(p.any(1))[0][0])) * foot) for p, _ in pics.values())
    out = {'say': 'Made by boots-before.py from keys.json (`bootsOf`). `rows`: the lowest rows over the foot\'s line that are counted; `reach`: the farthest slide the cut asks; '
                  'a key\'s `columns`: the pixels of paint each column of the canvas held in those rows, from the column `first` on; `from`: the sha that holds the key as it was.',
           'rows': rows, 'reach': REACH, 'paintIsCoverOver': paint, 'keys': {}}
    for name, (pic, sha256) in pics.items():
        cols = pic[cv['footY'] - rows:cv['footY']].sum(0)
        xs = np.where(cols > 0)[0]
        out['keys'][name] = {'from': named['keys'][name], 'sha256': sha256, 'first': int(xs[0]), 'columns': [int(n) for n in cols[xs[0]:xs[-1] + 1]]}
    json.dump(out, open(os.path.join(HERE, named['record']), 'w'), indent=1); open(os.path.join(HERE, named['record']), 'a').write('\n')
    print(f"{named['record']}: {len(pics)} keys, the lowest {rows} rows")


main()
