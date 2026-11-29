#!/usr/bin/env python3
"""A wider look at the names settings_xref.py does not read.

settings_xref.py reads only names in small letters with an underscore. This one reads
the names in code marks that carry a capital letter or a dot, such as `view_area_L2`
and `marksman.fan.angle_deg`, and lists those that never stand beside a number: not in
the first cells of a table row whose next cell is filled, and not followed in a line
by a number (with or without =, is, of, at, to or a colon).

Usage, from the repo's root:
    python3 research/round5/audit-scripts/settings_names_wide.py .
"""
import collections
import glob
import os
import re
import sys

# the helpers' working files and the rulings are records, not owners of settings
SKIP = {'README.md', 'SPINE.md', 'LEAD-NOTES-ROUND2.md', 'BOSS-CARD-FORMAT.md', 'LEAD-RULINGS.md'}

root = sys.argv[1] if len(sys.argv) > 1 else '.'
files = sorted(f for f in glob.glob(os.path.join(root, 'game-plan', '*.md'))
               + glob.glob(os.path.join(root, 'game-plan', 'boss-cards', '*.md'))
               if os.path.basename(f) not in SKIP)
tok = re.compile(r'`([a-z][A-Za-z0-9]*(?:[_.][A-Za-z0-9]+)+)`')
file_name = re.compile(r'\.(md|py|txt|json|jpg|png|csv|html|js|ts)$')
uses = collections.defaultdict(list)
valued = set()
for f in files:
    b = os.path.basename(f)
    for i, line in enumerate(open(f, encoding='utf-8'), 1):
        s = line.strip()
        cells = [c.strip() for c in s.strip('|').split('|')] if s.startswith('|') else []
        for m in tok.finditer(line):
            n = m.group(1)
            if file_name.search(n):
                continue
            uses[n].append((b, i))
            after = line[m.end():m.end() + 60]
            if re.match(r'\s*(?:=|is|:|of|at|to)?\s*[`(]?[-+]?[0-9.]*[0-9]', after):
                valued.add(n)
        if cells:
            for n in tok.findall(cells[0]):
                valued.add(n)
            for j, c in enumerate(cells[:4]):
                m = tok.fullmatch(c)
                if m and j + 1 < len(cells) and cells[j + 1]:
                    valued.add(m.group(1))

wide = [n for n in uses if re.search(r'[A-Z.]', n)]
left = sorted(n for n in wide if n not in valued)
print(f'{len(wide)} names with a capital letter or a dot; {len(left)} never beside a number')
for n in left:
    where = '; '.join(f'{b}:{i}' for b, i in uses[n][:4])
    print(f'  {n}  <- {where}')
