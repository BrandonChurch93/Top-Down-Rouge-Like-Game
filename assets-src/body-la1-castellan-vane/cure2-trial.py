#!/usr/bin/env python3
"""Castellan Vane, cure 2, A TRIAL: lays the rows of cure2.json into keys.json and cuts the keys anew, or takes them out.

The lead's word of Dec 5, 2026, 7:06 PM MT: the Phase II Banner's clip and the ends of Phase I's two strikes, whose
helms stand under the guard's (helm-table.py), `as ONE trial sheet by code, no take, nothing cut before my look: the
games own stills beside the guard`. The game's own stills want the keys in keys/ for the length of a ride, so:

    python3 assets-src/body-la1-castellan-vane/cure2-trial.py lay      keys.json gets the trial's rows; cut-keys.py, make-part.py, derive.py
    python3 assets-src/body-la1-castellan-vane/cure2-trial.py back     keys.json, keys/, edge/, flash/, part.json, marks.json as git's HEAD holds them

`lay` PROVES before it ends, and stops with `NOT PROVEN` where one does not hold: the keys that differ from HEAD's
are the trial's and no other, in keys/, edge/ and flash/; each of them came larger by one over its factor, within a
rounding; its foot's column and line are the ones it had. `back` proves that nothing of the folder's pictures or
records differs from HEAD any more. Neither is a cut: what a hand-in holds is what `back` leaves.
"""
import json, os, subprocess, sys


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


def _removes_nothing_by_git(*words):
    """THIS SCRIPT TURNS NO FILE OF THE TREE BY GIT (the prober's rules of the seats; the lead's knp10 (2)): where it
    called git to lay files back, it now stops and names the call. A COARSE STOP: turned finer when it is next needed."""
    raise SystemExit('this script turns no file by git: it would have called git ' + ' '.join(str(w) for w in words[:3]) + ' ...; that is done by hand, by the seat\'s keeper\'s word')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
REL = os.path.relpath(HERE, ROOT)
MADE = ['keys.json', 'keys', 'edge', 'flash', 'part.json', 'marks.json']
ROUND = 0.0015       # PICK (mine): how far a box's growth may stand from one over the factor (a box is whole px of some hundreds)


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout


def differ():
    return sorted(l[3:].strip().strip('"') for l in git('status', '--porcelain', '--', *[f'{REL}/{m}' for m in MADE]).split('\n') if l.strip())


def rows():
    trial = json.load(open(os.path.join(HERE, 'cure2.json'), encoding='utf8'))
    table = {r['sheet']: r for r in json.load(open(os.path.join(HERE, 'proof', 'helm-table.json'), encoding='utf8'))['rows']}
    out, keys = {}, {}
    for sheet in trial['sheets']:
        out[sheet] = {'over': table[sheet]['factor'], 'say': 'TRIAL (cure2.json): the sheet\'s helm against the guard, helm-table.py'}
        for k in table[sheet]['keys']: keys[k] = table[sheet]['factor']
    for sheet, names in trial['keys'].items():
        out[sheet] = {'keys': {k: table[sheet]['each'][k] for k in names}, 'say': 'TRIAL (cure2.json): each key\'s own helm against the guard, helm-table.py'}
        keys.update(out[sheet]['keys'])
    return out, keys


def lay():
    if differ(): stop(f'the folder differs from HEAD before the trial is laid: {differ()[:5]}')
    was = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))['keys']
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    new, keys = rows()
    for sheet in new:
        if sheet in spec.get('headOver', {}): stop(f'{sheet} is cut over a measure already')
    spec.setdefault('headOver', {}).update(new)
    with open(os.path.join(HERE, 'keys.json'), 'w', encoding='utf8') as f: f.write(json.dumps(spec, indent=1, ensure_ascii=False))
    for tool in ('cut-keys.py', 'make-part.py', 'derive.py'):
        r = subprocess.run([sys.executable, os.path.join(HERE, tool)], cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0: print(r.stdout[-2000:], r.stderr[-2000:]); stop(f'{tool} ended with {r.returncode}')
    now = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))['keys']
    moved = sorted(k for k in now if now[k] != was.get(k))
    if moved != sorted(keys) or set(now) != set(was): stop(f'the index moved in {moved}, the trial names {sorted(keys)}')
    want = sorted([f'{REL}/keys.json', f'{REL}/keys/index.json', f'{REL}/marks.json'] + [f'{REL}/{d}/{k}.png' for d in ('keys', 'edge', 'flash') for k in keys])
    got = differ()
    extra = [g for g in got if g not in want]; lack = [w for w in want if w not in got and not w.endswith('marks.json')]
    if extra or lack: stop(f'files that differ from HEAD and are not the trial\'s: {extra}; the trial\'s that do not differ: {lack}')
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    for k in sorted(keys):
        a, b = was[k], now[k]
        grown = ((b['box'][2] / a['box'][2]) * (b['box'][3] / a['box'][3])) ** 0.5
        if abs(grown - 1 / keys[k]) > ROUND: stop(f'{k} grew by {grown:.4f}, one over its factor is {1 / keys[k]:.4f}')
        if b['box'][1] + b['box'][3] != a['box'][1] + a['box'][3]: stop(f'{k}: its lowest paint left the line it stood on')
        # the foot's column: the stance's place on the canvas is the box's left and the stance within it
        if abs((b['box'][0] + b['stance'] if not b.get('mirrored') else b['box'][0] + b['stance']) - (a['box'][0] + a['stance'])) > 1: stop(f'{k}: its stance left the foot\'s column')
        print(f"{k:16s} over {keys[k]:.3f}: the factor {a['factor']:.5f} to {b['factor']:.5f}, the paint {a['box'][2]}x{a['box'][3]} to {b['box'][2]}x{b['box'][3]} px of the key, grown {grown:.4f}")
    print(f'LAID, A TRIAL: {len(keys)} keys cut larger; {len(got)} files differ from HEAD. Take it out with `back` before anything is committed.')


def back():
    _removes_nothing_by_git('checkout', 'HEAD', '--', *[f'{REL}/{m}' for m in MADE])
    left = differ()
    untracked = [l for l in left]
    if left: stop(f'after `back` these still differ from HEAD: {left[:8]}')
    print('BACK: keys.json, keys/, edge/, flash/, part.json and marks.json are HEAD\'s, byte for byte by git\'s status')


if __name__ == '__main__':
    {'lay': lay, 'back': back}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
