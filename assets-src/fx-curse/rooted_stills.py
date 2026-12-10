#!/usr/bin/env python3
"""
The stills of the sweep: for one ride's moments (rooted_moments.py), the GAME's own built page at each moment's
step (assets-src/fx-pyre/pyre_views.mjs: the built site, the page's own call for a still), cut to a cell of TRUE
SIZE about the knight (no scaling: a cell's pixel is the window's pixel). ONE page job a call; the whole stills
are removed as soon as their cells are cut (the disk).

  python3 assets-src/fx-curse/rooted_stills.py <moments.json> --replay <ride.json> --out out/work/rooted/cells

Writes <out>/<weapon>-<level>-<window>-<form>-<kind>-<way>.png (a jump's name ends with its step: a ride gives more
than one) and <out>/<weapon>-<level>-<window>.cells.json (the
page's own record of the head and whether the tree was clean, and each cell's step, tick, cut and the knight's
place in it as the rules' track and view of that step place it).
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CELL = 320       # PICK, px of the window: the knight and the root of a shape on every side of him
JUMP = 480       # PICK, px: a jump's cell, about the thread's middle; and a whole turn's, about the knight
LIFT = 0.4       # PICK, L: the cell's middle stands this far over his place on the ground, so that his picture is in the middle


def main():
    moments = json.load(open(sys.argv[1]))
    replay = sys.argv[sys.argv.index('--replay') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    tag = f"{moments['weapon']}-{moments['level'].lower().replace('.', '-')}-{moments['window']}"
    tmp = os.path.join(out, f'tmp-{tag}')
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    steps = sorted({m['show'] for m in moments['moments']})
    cells = []
    meta = None
    if steps:
        r = subprocess.run(['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', moments['window'], '--steps', ','.join(map(str, steps)), '--out', tmp], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            raise SystemExit(f'rooted stills: the views of {replay} failed:\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}')
        views = json.load(open(os.path.join(ROOT, tmp, 'views.json')))
        meta = {k: views[k] for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}
        for m in moments['moments']:
            im = Image.open(os.path.join(ROOT, tmp, f"s{m['show']}.png")).convert('RGB')
            W, H = im.size
            cam = m['view']
            per = W / cam['w']
            kx = W / 2 + (m['knight'][0] - cam['x']) * per
            ky = H / 2 + (m['knight'][1] - cam['y']) * H / cam['h']
            if m['asked'].startswith('jump'):
                s = m['shape']
                mx = W / 2 + ((s['x0'] + s['x1']) / 2 - cam['x']) * per
                my = H / 2 + ((s['y0'] + s['y1']) / 2 - cam['y']) * H / cam['h']
                size = JUMP
            elif m['asked'] == 'turn':
                mx, my, size = kx, ky - LIFT * per, JUMP    # a whole turn about him: the larger cell holds the circle whole
            else:
                mx, my, size = kx, ky - LIFT * per, CELL
            x0 = min(max(int(round(mx - size / 2)), 0), W - size)
            y0 = min(max(int(round(my - size / 2)), 0), H - size)
            cut = im.crop((x0, y0, x0 + size, y0 + size))
            name = f"{tag}-{m['form']}-{m['kind']}-{m['asked']}" + (f"-s{m['show']}" if m['asked'].startswith('jump') else '') + '.png'
            cut.save(os.path.join(ROOT, out, name))
            cells.append({**{k: v for k, v in m.items() if k != 'view'}, 'file': name, 'window': [W, H], 'per': per, 'cut': [x0, y0, size, size], 'knightAt': [kx - x0, ky - y0],
                          'sha256': hashlib.sha256(cut.tobytes()).hexdigest()})
        shutil.rmtree(os.path.join(ROOT, tmp))
    json.dump({'weapon': moments['weapon'], 'level': moments['level'], 'window': moments['window'], 'page': meta, 'kinds': moments['kinds'], 'forms': moments['forms'], 'steps': moments['steps'],
               'end': moments['end'], 'body': moments['body'], 'cells': cells}, open(os.path.join(ROOT, out, f'{tag}.cells.json'), 'w'))
    print(f"rooted stills: {tag}: {len(cells)} cells of {len(steps)} stills" + (f", the page of {meta['commit'][:8]} (dirty: {meta['dirty']})" if meta else ''))


if __name__ == '__main__':
    main()
