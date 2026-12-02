#!/usr/bin/env python3
"""Lists the sentence pieces of a ruling file that do not stand in a row as built, as the check cuts them.
The writer reads the list and, where each piece is reworded on purpose, keeps it as the row's list of reworded pieces.
Usage: python3 lay_in/missing.py LR516 P2C-184 [letters to drop] ...   (prints; changes nothing)
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); CLOSE = os.path.dirname(HERE)
sys.path.insert(0, CLOSE)
import build_rows, rows_check
row = ' '.join(next(it for it in build_rows.build() if it['name'] == sys.argv[1])['whole'])
args = sys.argv[2:]
i = 0
while i < len(args):
    name = args[i]; drop = ''
    if i + 1 < len(args) and not args[i + 1].startswith('P2C-'):
        drop = args[i + 1]; i += 1
    i += 1
    src = rows_check.text_of(rows_check.LEAD + 'integrate3/rulings_out/%s.md' % name)
    whole = '\n'.join(l for l in src.split('\n') if not any(l.startswith('- (%s) ' % x) for x in drop))
    seen = set()
    for s in rows_check.sentences_of(whole):
        if s not in row and s not in seen:
            seen.add(s); print(s)
