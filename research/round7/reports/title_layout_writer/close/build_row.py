#!/usr/bin/env python3
"""Writes the two forms of LR500 from one source, row.md (P2C-132).
rulings/LR500.md: the row on its own lines, no word added, dropped or changed.
row_summary.md:   the table's row, Ruling cell of 1,500 characters at most.
Checks itself: the file's paragraphs joined by a space are the row's cells."""
import re, sys, os
src = open('row.md', encoding='utf8').read().rstrip('\n')
assert src.startswith('| ') and src.endswith(' |') and '\n' not in src
cells = src[2:-2].split(' | ')
assert len(cells) == 4, len(cells)
num, title, ruling, why = cells
assert num == 'LR500'
heads = ['What governs.', 'Title.', 'Main menu.', 'Resume panel.', 'Abandon confirm.',
         'Counts,', 'Stand-ins,', "Brandon's."]
cut = []
for i, h in enumerate(heads, 1):
    k = '(%d) %s' % (i, h)
    assert ruling.count(k) == 1, k
    cut.append(ruling.index(k))
assert cut == sorted(cut) and cut[0] == 0
rpar = [ruling[a:b].strip() for a, b in zip(cut, cut[1:] + [len(ruling)])]
wstarts = ['The doors move and the column does not scroll', 'The doors keep their pictures',
           'Capitals on the large plates', '`ABANDON` for `CONFIRM`', 'A stacked prompt keeps',
           'Four doors in one row on the phones', 'The four doors on the iPad and the computer',
           'The stretched plate is not built around', 'The ways on stay in view',
           "A locked door's reason as a notice", 'An icon reads on its ground',
           '`button.warn` stays the tinted iron', 'Elsewhere: Vampire Survivors']
wc = [0]
for s in wstarts:
    assert why.count(s) == 1, s
    wc.append(why.index(s))
assert wc == sorted(wc)
wpar = [why[a:b].strip() for a, b in zip(wc, wc[1:] + [len(why)])]
assert ' '.join(rpar) == ruling and ' '.join(wpar) == why
ptr = 'Whole in game-plan/rulings/LR500.md.'
out = ['# LR500. ' + title, '',
       'This is row LR500 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded, and where the summary in the table and this file differ, this file governs.',
       '', '## Ruling', ''] + sum([[p, ''] for p in rpar], []) + ['## Why', ''] + sum([[p, ''] for p in wpar], [])
os.makedirs('rulings', exist_ok=True)
open('rulings/LR500.md', 'w', encoding='utf8').write('\n'.join(out).rstrip('\n') + '\n')
S = open('summary_src.md', encoding='utf8').read()
sr, sw = [x.strip().replace('\n', ' ') for x in S.split('\n---\n')]
assert sr.endswith(ptr) and sw.endswith(ptr)
assert len(sr) <= 1500, len(sr)
for ch in ('|', '\u2014', '!'):
    assert ch not in sr + sw
row = '| LR500 | %s | %s | %s |' % (title, sr, sw)
open('row_summary.md', 'w', encoding='utf8').write(row + '\n')
print('row.md %d characters; rulings/LR500.md %d characters on %d lines; row_summary.md %d characters, its Ruling cell %d'
      % (len(src), len('\n'.join(out)), len(out), len(row), len(sr)))
