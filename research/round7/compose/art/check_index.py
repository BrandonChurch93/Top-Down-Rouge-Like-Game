#!/usr/bin/env python3
"""Checks on art_index.json. Exit code 0 only if all pass.
1 every path exists in the repo at rev (git object, read only)   2 every box lies inside its picture
3 ids are unique   4 status is one of the three   5 size and alpha match the picture   6 cells of one sheet do not overlap (warning)
7 a matte (an entry cut out of a painting with no clear ground) is a file in art/, as large as the entry's size, with clear and solid parts"""
import json, os, subprocess, sys, collections, itertools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from artlib import load, REPO, REV
d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_index.json')))
P = d['pieces']; bad = []; warn = []
tree = set(subprocess.check_output(['git', '-C', REPO, 'ls-tree', '-r', '--name-only', d['rev'], 'references']).decode().split('\n'))
ids = collections.Counter(p['id'] for p in P)
bad += [f'id twice: {i}' for i, n in ids.items() if n > 1]
sizes = {}
for p in P:
    paths = [p['path']] + ([p['earlier']['path']] if p.get('earlier') else [])
    for q in paths:
        if q not in tree: bad.append(f'{p["id"]}: no such path {q}')
    if p['path'] not in tree: continue
    if p['path'] not in sizes:
        im = load(p['path']); sizes[p['path']] = (im.size, im.mode)
    (W, H), mode = sizes[p['path']]
    if p['box']:
        x, y, w, h = p['box']
        if not (0 <= x and 0 <= y and w > 0 and h > 0 and x + w <= W and y + h <= H): bad.append(f'{p["id"]}: box {p["box"]} outside {W}x{H}')
        if p['size'] != [w, h]: bad.append(f'{p["id"]}: size is not the box size')
    elif p['size'] != [W, H]: bad.append(f'{p["id"]}: size {p["size"]} is not {W}x{H}')
    if p['alpha'] and mode != 'RGBA': bad.append(f'{p["id"]}: alpha true but mode {mode}')
    if p['status'] not in ('passed', 'working pick', 'stand-in'): bad.append(f'{p["id"]}: status {p["status"]}')
    if p.get('matte'):
        mp = os.path.join(os.path.dirname(os.path.abspath(__file__)), p['matte'])
        if not os.path.exists(mp): bad.append(f'{p["id"]}: no matte file {p["matte"]}')
        else:
            from PIL import Image
            m = Image.open(mp).convert('L'); lo, hi = m.getextrema()
            if list(m.size) != p['size']: bad.append(f'{p["id"]}: matte {m.size} is not the size {p["size"]}')
            if lo > 8 or hi < 247: bad.append(f'{p["id"]}: matte has no clear or no solid part ({lo} to {hi})')
    if p['status'] == 'passed' and not p.get('record'): bad.append(f'{p["id"]}: passed without a record')
by = collections.defaultdict(list)
for p in P:
    if p['box']: by[p['path']].append(p)
for path, L in by.items():
    for a, b in itertools.combinations(L, 2):
        if a['box'] == b['box']: continue
        ax, ay, aw, ah = a['box']; bx, by_, bw, bh = b['box']
        ox = min(ax + aw, bx + bw) - max(ax, bx); oy = min(ay + ah, by_ + bh) - max(ay, by_)
        if ox > 0 and oy > 0: warn.append(f'boxes overlap by {ox}x{oy} px: {a["id"]} and {b["id"]}')
print(len(P), 'pieces;', len(sizes), 'pictures opened;', len(bad), 'failures;', len(warn), 'warnings')
for b in bad: print('FAIL', b)
for w in warn: print('warn', w)
sys.exit(1 if bad else 0)
