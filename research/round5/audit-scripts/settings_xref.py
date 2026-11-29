#!/usr/bin/env python3
"""List setting names that are used in the plan but never given a value.

A name is a word in code marks with an underscore, such as `view_area_L2`. It counts
as given a value when it is the first cell of a table row, or is followed in a line
by =, is or a colon and a number. Many hits are not settings: sound names, ids, text
keys and values that a boss card overrides.

Usage, from the repo's root:
    python3 research/round5/audit-scripts/settings_xref.py . undefined
    python3 research/round5/audit-scripts/settings_xref.py . multi
The second form lists names that head a table row in more than one file.
"""
import collections
import glob
import os
import re
import sys

# the helpers' working files are records, not owners of settings
SKIP = {'README.md', 'SPINE.md', 'LEAD-NOTES-ROUND2.md', 'BOSS-CARD-FORMAT.md'}

root = sys.argv[1] if len(sys.argv) > 1 else '.'
files = sorted(f for f in glob.glob(os.path.join(root, 'game-plan', '*.md'))
               + glob.glob(os.path.join(root, 'game-plan', 'boss-cards', '*.md'))
               if os.path.basename(f) not in SKIP)
tok = re.compile(r'`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`')
defs = collections.defaultdict(set)   # name -> files where it is given a value
uses = collections.defaultdict(lambda: collections.defaultdict(list))
for f in files:
    b = os.path.basename(f)
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        names = tok.findall(line)
        if not names:
            continue
        s = line.strip()
        first = None
        if s.startswith('|'):
            cells = [c.strip() for c in s.strip('|').split('|')]
            m = tok.fullmatch(cells[0]) if cells else None
            if m:
                first = m.group(1)
            else:
                # the first cell may hold several names
                for n in (tok.findall(cells[0]) if cells else []):
                    defs[n].add(b)
        if first:
            defs[first].add(b)
        for m in re.finditer(r'`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`\s*(?:=|is|:)\s*[`(]?[-0-9.]', line):
            defs[m.group(1)].add(b + ' (inline)')
        for n in names:
            uses[n][b].append(i)

mode = sys.argv[2] if len(sys.argv) > 2 else 'undefined'
if mode == 'undefined':
    und = [n for n in uses if n not in defs]
    print(f'{len(uses)} names used; {len(defs)} given a value; {len(und)} never given a value in a table first cell or in a line')
    for n in sorted(und):
        where = '; '.join(f'{b}:{",".join(map(str, ls[:4]))}' for b, ls in sorted(uses[n].items()))
        print(f'  {n}  <- {where}')
elif mode == 'multi':
    for n in sorted(defs):
        tbl = sorted(x for x in defs[n] if '(inline)' not in x)
        if len(tbl) > 1:
            print(n, tbl)
