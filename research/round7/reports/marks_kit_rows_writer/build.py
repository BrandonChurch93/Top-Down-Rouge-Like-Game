#!/usr/bin/env python3
"""Builds rows.md from src/LR<n>.txt (sections @@POINT, @@RULING, @@WHY; one sentence group per line).
Lines of a section are joined with one space. Stops if a cell holds a pipe or is empty."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
out = []
for n in (467, 468, 469, 470, 471):
    t = open(os.path.join(HERE, 'src', 'LR%d.txt' % n), encoding='utf-8').read()
    m = re.match(r'@@POINT\n(.*?)\n@@RULING\n(.*?)\n@@WHY\n(.*)\Z', t, re.S)
    if not m:
        sys.exit('LR%d: sections not found' % n)
    cells = []
    for c in m.groups():
        c = ' '.join(l.strip() for l in c.strip().split('\n') if l.strip())
        if '|' in c or not c:
            sys.exit('LR%d: a pipe in a cell, or an empty cell' % n)
        cells.append(c)
    out.append('| LR%d | %s | %s | %s |' % (n, cells[0], cells[1], cells[2]))
open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
for l in out:
    print(l[:9], len(l))
