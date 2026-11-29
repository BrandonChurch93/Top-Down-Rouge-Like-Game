#!/usr/bin/env python3
"""List setting names that carry different numbers in different files of the plan.

It pairs names with values in table rows (the first cell may hold several names and
the second several values, split by commas) and in lines of the form name = value,
then prints every name whose number differs between two files. A hit is a place to
look, not always an error: a boss card may override a default on purpose.

Usage, from the repo's root:
    python3 research/round5/audit-scripts/settings_values2.py .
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
tok = re.compile(r'`([a-zA-Z][A-Za-z0-9.]*(?:_[A-Za-z0-9.]+)+)`')
vals = collections.defaultdict(list)


def tonum(s):
    s = s.strip().strip('`').strip()
    m = re.match(r'^\(?\s*(-?[0-9][0-9,]*(?:\.[0-9]+)?)\s*(%?)', s)
    if not m:
        return None
    x = float(m.group(1).replace(',', ''))
    if m.group(2) == '%':
        x = x / 100.0
    return x


def splitvals(cell):
    """Split on commas that are not inside brackets and are not thousands separators."""
    out, depth, cur = [], 0, ''
    i = 0
    while i < len(cell):
        ch = cell[i]
        if ch in '([':
            depth += 1
        if ch in ')]':
            depth -= 1
        if (ch == ',' and depth == 0
                and not (re.match(r'^[0-9]{3}(?![0-9])', cell[i + 1:i + 5] or '') and cur[-1:].isdigit())):
            out.append(cur)
            cur = ''
        else:
            cur += ch
        i += 1
    out.append(cur)
    return [o.strip() for o in out]


for f in files:
    b = os.path.basename(f)
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        s = line.strip()
        if s.startswith('|'):
            cells = [c.strip() for c in s.strip('|').split('|')]
            if len(cells) >= 2:
                names = tok.findall(cells[0])
                rest = tok.sub('', cells[0]).strip(' ,;and')
                if names and not rest:
                    vs = splitvals(cells[1])
                    if len(vs) == len(names):
                        for n, v in zip(names, vs):
                            vals[n].append((b, i, tonum(v), v[:50], 'table'))
                    elif len(names) == 1:
                        vals[names[0]].append((b, i, tonum(cells[1]), cells[1][:50], 'table'))
        for m in re.finditer(r'`([a-zA-Z][A-Za-z0-9.]*(?:_[A-Za-z0-9.]+)+)`\s*(?:=|is)\s*`?(-?[0-9][0-9.,]*\s*%?)', line):
            vals[m.group(1)].append((b, i, tonum(m.group(2)), m.group(2).strip(), 'inline'))
        for m in re.finditer(r'`([a-zA-Z][A-Za-z0-9.]*(?:_[A-Za-z0-9.]+)+)\s*=\s*`?\s*`?(-?[0-9][0-9.,]*\s*%?)', line):
            vals[m.group(1)].append((b, i, tonum(m.group(2)), m.group(2).strip(), 'inline2'))

n = 0
for name in sorted(vals):
    ent = [e for e in vals[name] if e[2] is not None]
    nums = {round(e[2], 6) for e in ent}
    if len(nums) > 1 and len({e[0] for e in ent}) > 1:
        n += 1
        print(name)
        for e in ent:
            print(f'    {e[0]}:{e[1]}  [{e[4]}]  {e[3]}')
print(n, 'names with differing numeric values across files')
