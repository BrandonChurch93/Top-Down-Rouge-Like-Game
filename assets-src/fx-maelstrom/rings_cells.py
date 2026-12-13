#!/usr/bin/env python3
"""
The stills of the Frostfire Maelstrom's rings on the GAME's own built page: for one ride's moments
(rings_moments.mjs) the page's own still at each moment's step (assets-src/fx-pyre/pyre_views.mjs: the built
site of the tree checked out, the page's own call for a still), cut to a cell of TRUE SIZE (no scaling: a cell's
pixel is the window's pixel). ONE page job a call; the whole stills are removed as soon as their cells are cut.

  python3 assets-src/fx-maelstrom/rings_cells.py <moments.json> --replay <ride.json> --out <dir>

A ring's cell stands about the knight's place on the ground, the ring's middle by the rules, and holds the ring
at its last radius and PAST more on every side (never more than the window holds); a shatter's cell stands about
the beat's place, SHATTER_CELL across. Writes <out>/<window>-<asked>.png and <out>/<window>.cells.json: the page's
own record of its head and whether the tree was clean, and each cell's step, tick, cut and the place of the
knight (or of the beat) in it, as the rules' track and view of that step place it.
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
PAST = 0.6           # PICK, L: so far past the ring's last radius the cell reaches: the shards' tips and the fire's tongues
SHATTER_CELL = 3.0   # PICK, L: a shatter's cell, across


def main():
    moments = json.load(open(sys.argv[1]))
    replay = sys.argv[sys.argv.index('--replay') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    window = moments['window']
    tmp = os.path.join(out, f'tmp-{window}')
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    steps = sorted({m['show'] for m in moments['moments']})
    r = subprocess.run(['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', tmp], cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'rings cells: the views of {replay} failed:\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}')
    views = json.load(open(os.path.join(ROOT, tmp, 'views.json')))
    meta = {k: views[k] for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}
    cells = []
    still_of = {st['step']: st for st in views['stills']}
    for m in moments['moments']:
        im = Image.open(os.path.join(ROOT, tmp, f"s{m['show']}.png")).convert('RGB')
        W, H = im.size
        cam = m['view']
        per = W / cam['w']
        px, py = (m['knight'] if m['kind'] == 'ring' else m['at'])
        mx = W / 2 + (px - cam['x']) * per
        my = H / 2 + (py - cam['y']) * H / cam['h']
        side = 2 * (m['last'] + PAST) * per if m['kind'] == 'ring' else m.get('cell', SHATTER_CELL) * per   # a group of shatters names its own cell (shatter_moments.mjs)
        side = int(min(round(side), W, H))
        x0 = min(max(int(round(mx - side / 2)), 0), W - side)
        y0 = min(max(int(round(my - side / 2)), 0), H - side)
        cut = im.crop((x0, y0, x0 + side, y0 + side))
        name = f"{window}-{m['asked']}.png"
        cut.save(os.path.join(ROOT, out, name))
        cells.append({**{k: v for k, v in m.items() if k != 'view'}, 'file': name, 'window': [W, H], 'per': per, 'perY': H / cam['h'], 'cut': [x0, y0, side, side], 'middle': [mx - x0, my - y0],
                      # the page's own word on the state it stood in at this still: two pages are set side by side only on one hash
                      'hash': still_of[m['show']]['run'].get('hash'), 'replaySha256': still_of[m['show']].get('replaySha256'),
                      'sha256': hashlib.sha256(cut.tobytes()).hexdigest()})
    shutil.rmtree(os.path.join(ROOT, tmp))
    json.dump({'weapon': moments['weapon'], 'level': moments['level'], 'window': window, 'page': meta, 'steps': moments['steps'], 'cooldowns': moments['cooldowns'], 'shatters': moments['shatters'],
               'picks': {**moments['picks'], 'PAST': PAST, 'SHATTER_CELL': SHATTER_CELL}, 'cells': cells}, open(os.path.join(ROOT, out, f'{window}.cells.json'), 'w'))
    print(f"rings cells: {window}: {len(cells)} cells of {len(steps)} stills, the page of {meta['commit'][:8]} (dirty: {meta['dirty']})")


if __name__ == '__main__':
    main()
