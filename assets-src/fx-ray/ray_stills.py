#!/usr/bin/env python3
"""
The stills of the Saint's Ray's sheet: for each level and window, the sweeps picked by ray_moments.py, each at
its four steps, drawn by the GAME's own built page (assets-src/fx-pyre/pyre_views.mjs: the built site, the
page's own call for a still) and cut to a cell of TRUE SIZE about the knight's place on that step, as wide and
as high as the beam's whole reach about him and a margin (no scaling: a cell's pixel is the window's pixel).

  python3 assets-src/fx-ray/ray_stills.py out/work/ray/moments/<level-window>.json [...] --out out/work/ray/cells/<with|without>

Run twice over the same moments, on two builds of the page: WITH the look (the name off the list of looks that
wait) and WITHOUT it (the list as the head holds it); the cuts are the same boxes, so the sheet's script reads
what the look lays as the difference of the two. Writes <out>/<level>-<window>-<form>-<case>-<n>-<column>.png
and <out>/<level>-<window>.cells.json. The whole stills are removed as soon as their cells are cut (the disk).
Two page jobs at a time at most.
"""
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
MARGIN = 24   # PICK of the sheet: window pixels about the beam's reach in a cell
CASES = ['alone', 'crowd', 'mark']


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def run_views(replay, window, steps, out):
    cmd = ['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', out]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'ray stills: the views of {replay} failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
    return json.load(open(os.path.join(ROOT, out, 'views.json')))


def main():
    out = sys.argv[sys.argv.index('--out') + 1]
    files = [a for a in sys.argv[1:] if not a.startswith('--') and a != out]
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    jobs = []
    for f in files:
        m = json.load(open(f))
        window = m['window']
        tag = f"{m['level'].lower().replace('.', '-')}-{window}"
        by_replay = {}
        for form, cases in m['cases'].items():
            for case in CASES:
                if case not in cases:
                    continue
                d = cases[case]
                replay = d['scan'].replace('.scan.json', '.json')
                for n, st in enumerate(d['steps']):
                    by_replay.setdefault(replay, []).append((n, st, form, case, d))
        for replay, asks in by_replay.items():
            jobs.append((tag, m, window, replay, asks))

    def one(job):
        tag, m, window, replay, asks = job
        tmp = os.path.join(out, f"_still-{tag}-{abs(hash(replay)) % 10 ** 8}")
        views = run_views(replay, window, sorted({a[1]['step'] for a in asks}), tmp)
        by_step = {s['step']: s for s in views['stills']}
        cells = []
        for n, st, form, case, d in asks:
            still = by_step[st['step']]
            if still['run']['tick'] != st['tick'] or still['run']['step'] != st['step']:
                raise SystemExit(f"ray stills: {replay} step {st['step']}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the ride's own reading says tick {st['tick']}")
            im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
            W, H = im.size
            cam = st['view']
            sx, sy = W / cam['w'], H / cam['h']
            px = lambda x, y: (W / 2 + (x - cam['x']) * sx, H / 2 + (y - cam['y']) * sy)
            kx, ky = px(*st['knight'])
            side = min(W, H, 2 * (math.ceil(d['length'] * sx) + MARGIN))
            x0 = min(max(int(round(kx - side / 2)), 0), W - side)
            y0 = min(max(int(round(ky - side / 2)), 0), H - side)
            name = f"{tag}-{form}-{case}-{n}-{st['col']}.png"
            im.crop((x0, y0, x0 + side, y0 + side)).save(os.path.join(ROOT, out, name))
            beams = []
            for b in st['beams']:
                rx, ry = px(b['x'] - b['hx'], b['y'] - b['hy'])
                tx, ty = px(b['x'] + b['hx'], b['y'] + b['hy'])
                beams.append({'root': [rx - x0, ry - y0], 'tip': [tx - x0, ty - y0], 'halfPx': b['w'] * sx, 'touched': b['touched'], 'inReach': b['inReach'], 'marks': b['marks']})
            cells.append({
                'file': name, 'level': m['level'], 'window': window, 'form': form, 'case': case, 'col': st['col'], 'n': n, 'rank': d['rank'], 'step': st['step'], 'tick': st['tick'],
                'turned': st['turned'], 'life': d['life'], 'lengthL': d['length'], 'halfL': d['half'],
                'replay': replay, 'replaySha256': still['replaySha256'], 'stillSha256': still['sha256'], 'stillSize': [W, H],
                'stateEqual': still.get('stateEqual'), 'screen': still['screen'].get('id') if isinstance(still.get('screen'), dict) else still.get('screen'),
                'cut': [x0, y0, side, side], 'knight': [kx - x0, ky - y0], 'pxPerL': sx, 'beams': beams, 'touched': st['touched'], 'inReach': st['inReach'], 'marked': st['marked'],
                'sweep': {k: d[k] for k in ('from', 'life', 'beamCount', 'firstStep')},
                'cellSha256': sha(os.path.join(ROOT, out, name)),
            })
        shutil.rmtree(os.path.join(ROOT, tmp))
        return tag, {'commit': views['commit'], 'dirty': views['dirty'], 'made': views['made'], 'browser': views['browser'], 'drawing': views['drawing']}, cells

    done = {}
    with ThreadPoolExecutor(max_workers=2) as pool:
        for tag, head, cells in pool.map(one, jobs):
            d = done.setdefault(tag, {'page': head, 'cells': []})
            d['cells'] += cells
            print(f'ray stills: {tag}: {len(cells)} cells', flush=True)
    for tag, d in done.items():
        json.dump(d, open(os.path.join(ROOT, out, f'{tag}.cells.json'), 'w'), indent=1)
    print(f"ray stills: {sum(len(d['cells']) for d in done.values())} cells to {out}")


if __name__ == '__main__':
    main()
