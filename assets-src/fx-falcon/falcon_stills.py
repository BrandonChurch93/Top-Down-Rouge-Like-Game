#!/usr/bin/env python3
"""
The stills of the Storm Falcons' sheet: for each level and window, the dives picked by falcon_moments.py, each
at its six steps, drawn by the GAME's own built page (assets-src/fx-pyre/pyre_views.mjs: the built site, the
page's own call for a still) and cut to a cell of TRUE SIZE about the place the rules give the bird on that
step (no scaling: a cell's pixel is the window's pixel).

  python3 assets-src/fx-falcon/falcon_stills.py out/work/falcon/moments/<level-window>.json [...] --out out/work/falcon/cells/<with|without>

Run twice over the same moments, on two builds of the page: WITH the look (the name off the list of looks that
wait) and WITHOUT it (the list as the head holds it); the cuts are the same boxes, so the sheet's script reads
what the look lays as the difference of the two. Writes <out>/<level>-<window>-<form>-<case>-<n>-<column>.png
and <out>/<level>-<window>.cells.json. The whole stills are removed as soon as their cells are cut (the disk).
Two page jobs at a time at most.

The same script cuts the stills of another weapon's sheet (the Iron Snares: assets-src/fx-snare/snare_moments.py
writes the same shape of moments): --cell <W>x<H> sets the cell for both windows; a moment's keys the falcons
alone have (flight, sinceTurn, the dive's counts) are carried where they stand and left empty where they do not.
A moment's key `own` (The Wild Hunt: assets-src/fx-hunt/hunt_moments.py, an arrow's way and its steps flown) is carried as it is.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
# The cell about the bird, window pixels (PICK of the sheet: the trace at its whole length and the lightning's circle inside it).
CELL = {'wide': (560, 440), 'phoneUpright': (560, 440)}
CASES = ['alone', 'crowd', 'mark']


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def run_views(replay, window, steps, out):
    cmd = ['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', out]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'falcon stills: the views of {replay} failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
    return json.load(open(os.path.join(ROOT, out, 'views.json')))


def main():
    out = sys.argv[sys.argv.index('--out') + 1]
    cell = None
    if '--cell' in sys.argv:
        word = sys.argv[sys.argv.index('--cell') + 1]
        cell = tuple(int(v) for v in word.split('x'))
    # --cases a,b,c: the rows another weapon's sheet names (the Plague Mire: assets-src/fx-mire/mire_moments.py)
    cases_asked = CASES
    cases_word = None
    if '--cases' in sys.argv:
        cases_word = sys.argv[sys.argv.index('--cases') + 1]
        cases_asked = cases_word.split(',')
    files = [a for a in sys.argv[1:] if not a.startswith('--') and a != out and (cell is None or a != word) and a != cases_word]
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    jobs = []
    for f in files:
        m = json.load(open(f))
        window = m['window']
        tag = f"{m['level'].lower().replace('.', '-')}-{window}"
        by_replay = {}
        for form, cases in m['cases'].items():
            for case in cases_asked:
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
        cw, ch = cell or CELL[window]
        for n, st, form, case, d in asks:
            still = by_step[st['step']]
            if still['run']['tick'] != st['tick'] or still['run']['step'] != st['step']:
                raise SystemExit(f"falcon stills: {replay} step {st['step']}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the ride's own reading says tick {st['tick']}")
            im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
            W, H = im.size
            cam = st['view']
            s = W / cam['w']
            bx = W / 2 + (st['x'] - cam['x']) * s
            by = H / 2 + (st['y'] - cam['y']) * H / cam['h']
            x0 = min(max(int(round(bx - cw / 2)), 0), W - cw)
            y0 = min(max(int(round(by - ch / 2)), 0), H - ch)
            name = f"{tag}-{form}-{case}-{n}-{st['col']}.png"
            im.crop((x0, y0, x0 + cw, y0 + ch)).save(os.path.join(ROOT, out, name))
            cells.append({
                'file': name, 'level': m['level'], 'window': window, 'form': form, 'case': case, 'col': st['col'], 'n': n, 'rank': d['rank'], 'step': st['step'], 'tick': st['tick'],
                'replay': replay, 'replaySha256': still['replaySha256'], 'stillSha256': still['sha256'], 'stillSize': [W, H],
                'stateEqual': still.get('stateEqual'), 'screen': still['screen'].get('id') if isinstance(still.get('screen'), dict) else still.get('screen'),
                'cut': [x0, y0, cw, ch], 'place': [bx - x0, by - y0], 'knight': [W / 2 + (st['knight'][0] - cam['x']) * s - x0, H / 2 + (st['knight'][1] - cam['y']) * H / cam['h'] - y0],
                'pxPerL': s, 'r': st['r'], 'flight': st.get('flight'), 'sinceTurn': st.get('sinceTurn'), 'state': st.get('state'), 'into': st.get('into'), 'own': st.get('own'), 'near': st['near'], 'marks': st['marks'], 'speed': st['speed'],
                'dive': {k: d[k] for k in ('id', 'firstStep', 'flightSteps', 'strikeSteps', 'flown', 'near', 'markSteps', 'bolt', 'tellSteps', 'armedSteps', 'liveSteps', 'markAt') if k in d},
                'pool': {k: st[k] for k in ('others', 'pool', 'mate', 'inside', 'pools', 'view', 'x', 'y') if k in st},
                'cellSha256': sha(os.path.join(ROOT, out, name)),
            })
        shutil.rmtree(os.path.join(ROOT, tmp))
        return tag, {'commit': views['commit'], 'dirty': views['dirty'], 'made': views['made'], 'browser': views['browser'], 'drawing': views['drawing']}, cells

    done = {}
    with ThreadPoolExecutor(max_workers=2) as pool:
        for tag, head, cells in pool.map(one, jobs):
            d = done.setdefault(tag, {'page': head, 'cells': []})
            d['cells'] += cells
            print(f'falcon stills: {tag}: {len(cells)} cells', flush=True)
    for tag, d in done.items():
        json.dump(d, open(os.path.join(ROOT, out, f'{tag}.cells.json'), 'w'), indent=1)
    print(f"falcon stills: {sum(len(d['cells']) for d in done.values())} cells to {out}")


if __name__ == '__main__':
    main()
