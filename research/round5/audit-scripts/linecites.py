#!/usr/bin/env python3
"""Print every citation by line number in the plan, with the line it points to.

A citation is a file name ending in .md followed by line or lines and a number.
The file is looked for beside the plan's files first, then by its path from the
repo's root. Read the output by eye: the printed line should say what the
citation claims.

Usage, from the repo's root:
    python3 research/round5/audit-scripts/linecites.py .
Exit code 1 if a cited file is not found or a cited line is past the file's end.
"""
import glob
import os
import re
import sys

root = sys.argv[1] if len(sys.argv) > 1 else '.'
files = sorted(glob.glob(os.path.join(root, 'game-plan', '*.md'))
               + glob.glob(os.path.join(root, 'game-plan', 'boss-cards', '*.md'))
               + [os.path.join(root, 'PLAN.md')])
names = {os.path.basename(f): f for f in files}
pat = re.compile(r'`?((?:[A-Za-z0-9_./-]+/)?([A-Za-z0-9_-]+\.md))`?,?(?: section [0-9A-Za-z.]+,?)? lines? (\d[\d,]*)'
                 r'(?: (?:to|and|-) (\d[\d,]*))?')
bad = 0
for f in files:
    for i, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
        for m in pat.finditer(l):
            path, base, a, b = m.groups()
            a = int(a.replace(',', ''))
            b = int(b.replace(',', '')) if b else None
            cand = os.path.join(root, path)
            tgt = cand if os.path.isfile(cand) else names.get(base)
            if not tgt:
                bad += 1
                print(f'{os.path.relpath(f, root)}:{i}: {m.group(0)}  -> FILE NOT FOUND')
                continue
            tl = open(tgt, encoding='utf-8').read().split('\n')
            ctx = l[max(0, m.start() - 90):m.start()]
            print(f'{os.path.relpath(f, root)}:{i}: ...{ctx}[{m.group(0)}]')
            for n in ([a] if b is None else [a, b]):
                if n > len(tl):
                    bad += 1
                print(f'      {n}: ' + (tl[n - 1][:170] if n <= len(tl) else 'PAST THE END'))
sys.exit(1 if bad else 0)
