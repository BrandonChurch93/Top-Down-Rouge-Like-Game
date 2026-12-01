#!/usr/bin/env python3
"""Lay a ruling in its four places. Usage: put_ruling.py P2C-NNN ROW "ALSO" "MAP TITLE" body.md
The body holds {TIME} once in its head; the clock is read here, in Mountain Time."""
import sys, subprocess, os, io
rid, row, also, title, body = sys.argv[1:6]
now = subprocess.check_output(['date', '+%-I:%M %p'], env=dict(os.environ, TZ='America/Boise')).decode().strip()
txt = open(body, encoding='utf-8').read().rstrip('\n') + '\n'
assert txt.count('{TIME}') == 1, 'body must hold {TIME} once'
assert txt.startswith(rid + ' ({TIME}).'), 'head must open with the id and {TIME}'
txt = txt.replace('{TIME}', now)
for bad in ('\u2014', '\u2013'):
    assert bad not in txt, 'long dash in body'
base = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(base, 'integrate3', 'rulings_out', rid + '.md')
assert not os.path.exists(out), out + ' exists'
open(out, 'w', encoding='utf-8').write(txt)
for f in ('g2/RULINGS-G2.md', 'g2/part2/PART2-CORRECTIONS-2.md'):
    p = os.path.join(base, f)
    s = open(p, encoding='utf-8').read()
    if not s.endswith('\n'): s += '\n'
    open(p, 'w', encoding='utf-8').write(s + '\n' + txt)
m = os.path.join(base, 'integrate3', 'P2C-MAP.tsv')
s = open(m, encoding='utf-8').read()
if not s.endswith('\n'): s += '\n'
open(m, 'w', encoding='utf-8').write(s + '\t'.join([rid, now, row, also, title]) + '\n')
print(rid, 'laid', now, len(txt), 'characters')
