#!/usr/bin/env python3
# Joins parts/LR<n>.md (one row each, written as several lines for editing) into rows.md, one row per line.
import os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
order = [459, 460, 461, 462, 463, 464, 465, 466, 472]
out = []
for n in order:
    p = os.path.join(here, 'parts', 'LR%d.md' % n)
    if not os.path.exists(p):
        continue
    t = open(p, encoding='utf-8').read()
    t = re.sub(r'\s*\n\s*', ' ', t).strip()
    out.append(t)
open(os.path.join(here, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('rows.md:', len(out), 'rows;', ', '.join(r.split('|')[1].strip() for r in out))
