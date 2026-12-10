#!/usr/bin/env python3
"""
The stills of the Pyre Nova's sheet: for each level and window, the moments picked by pyre_moments.py, the
steps of the ring's growth judged worst, each drawn by the GAME's own built page (pyre_views.mjs) and cut to
a cell of TRUE SIZE around the knight (no scaling: a cell's pixel is the window's pixel).

  python3 assets-src/fx-pyre/pyre_stills.py out/work/pyre/moments/<level-window>.json [...] --out out/work/pyre/cells

Writes <out>/<level>-<window>-<form>-<case>-a<age>.png and <out>/<level>-<window>.cells.json. The whole
stills are removed as soon as their cells are cut (the disk). Two page jobs at a time at most.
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

# PICK (the lead's order of Dec 9, 2026, 3:57 AM MT: "the steps of the rings growth you judge worst"). Ages
# in steps of the rules from the ring's first live step. Base, one ring of 36 steps: the flames at the hooves
# under the horse; the band crossing the horse's body; the band half grown; the thin last step. Evolved, two
# rings 30 steps apart, 66 steps: the first ring leaving the horse; the first ring at its last steps with the
# second at the hooves; the first ring fading out (the scene keeps a ring some steps after the rules' last,
# a step fainter each) while the second crosses the horse; the thin last step. The upright phone shows three
# of each four (its cell is the window's whole width).
AGES = {
    'wide': {'base': [3, 9, 18, 35], 'evolved': [6, 33, 38, 65]},
    'phoneUpright': {'base': [3, 12, 35], 'evolved': [6, 33, 65]},
}
# The cell around the knight, window pixels: the evolved ring at the closest camera plus its flames.
CELL = {'wide': (800, 800), 'phoneUpright': (1179, 960)}
CASES = ['standing-alone', 'gallop-alone', 'crowd', 'mark']
PART = (0.12, 0.8)


def steps_of(case, v, ages):
    steps = sorted(int(s) for s in v['lines'])
    first = steps[0]
    want = [first + a for a in ages]
    if case != 'mark':
        return want
    # Under a mark: each age moved to the nearest step where the mark lies ACROSS the ring.
    part = [s for s in steps if PART[0] <= v['lines'][str(s)]['markShare'] <= PART[1]]
    got = []
    for w in want:
        left = [s for s in part if s not in got]
        got.append(min(left, key=lambda s: (abs(s - w), s)) if left else w)
    return sorted(got)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def run_views(replay, window, steps, out):
    cmd = ['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', out]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'pyre stills: the views of {replay} failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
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
                v = cases[case]
                replay = v['scan'].replace('.scan.json', '.json')
                for s in steps_of(case, v, AGES[window][form]):
                    by_replay.setdefault(replay, []).append((s, form, case, v))
        for replay, asks in by_replay.items():
            jobs.append((tag, m, window, replay, asks))

    def one(job):
        tag, m, window, replay, asks = job
        tmp = os.path.join(out, f"_still-{tag}-{abs(hash(replay)) % 10 ** 8}")
        views = run_views(replay, window, sorted({a[0] for a in asks}), tmp)
        by_step = {s['step']: s for s in views['stills']}
        cells = []
        cw, ch = CELL[window]
        for step, form, case, v in asks:
            still = by_step[step]
            line = v['lines'][str(step)]
            if still['run']['tick'] != line['tick'] or still['run']['step'] != step:
                raise SystemExit(f"pyre stills: {replay} step {step}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the ride's own reading says tick {line['tick']}")
            path = os.path.join(ROOT, still['file'])
            im = Image.open(path).convert('RGB')
            W, H = im.size
            cam = line['view']
            kx = W / 2 + (line['x'] - cam['x']) * W / cam['w']
            ky = H / 2 + (line['y'] - cam['y']) * H / cam['h']
            x0 = min(max(int(round(kx - cw / 2)), 0), W - cw)
            y0 = min(max(int(round(ky - ch / 2)), 0), H - ch)
            age = step - v['firstStep']
            name = f"{tag}-{form}-{case}-a{age:02d}.png"
            im.crop((x0, y0, x0 + cw, y0 + ch)).save(os.path.join(ROOT, out, name))
            cells.append({
                'file': name, 'level': m['level'], 'window': window, 'form': form, 'case': case, 'rank': v['rank'], 'step': step, 'age': age,
                'tick': still['run']['tick'], 'replay': replay, 'replaySha256': still['replaySha256'], 'stillSha256': still['sha256'], 'stillSize': [W, H],
                'stateEqual': still.get('stateEqual'), 'screen': still['screen'].get('id') if isinstance(still.get('screen'), dict) else still.get('screen'),
                'cut': [x0, y0, cw, ch], 'knight': [kx - x0, ky - y0], 'pxPerL': W / cam['w'], 'camera': cam,
                'rings': line['rings'], 'bodies': line['bodies'], 'markShare': line['markShare'], 'speed': line['speed'],
                'volley': {k: v[k] for k in ('firstStep', 'lastStep', 'speedMin', 'speedMax', 'bodiesMax', 'bodiesMean', 'inViewMax', 'markShareMax', 'markPartSteps', 'marks', 'hpMin')},
                'cellSha256': sha(os.path.join(ROOT, out, name)),
            })
        shutil.rmtree(os.path.join(ROOT, tmp))
        return tag, {'commit': views['commit'], 'dirty': views['dirty'], 'made': views['made'], 'browser': views['browser'], 'drawing': views['drawing']}, cells

    done = {}
    with ThreadPoolExecutor(max_workers=2) as pool:
        for tag, head, cells in pool.map(one, jobs):
            d = done.setdefault(tag, {'page': head, 'cells': []})
            d['cells'] += cells
            print(f'pyre stills: {tag}: {len(cells)} cells', flush=True)
    for tag, d in done.items():
        json.dump(d, open(os.path.join(ROOT, out, f'{tag}.cells.json'), 'w'), indent=1)
    print(f"pyre stills: {sum(len(d['cells']) for d in done.values())} cells to {out}")


if __name__ == '__main__':
    main()
