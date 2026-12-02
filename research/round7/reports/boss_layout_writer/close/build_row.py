#!/usr/bin/env python3
"""Writes the two forms of LR496 from one source, row.md (P2C-132), after the Title writer's script for LR500.
rulings/LR496.md: the row on its own lines, no word added, dropped or changed.
row_summary.md:   the table's row, Ruling cell of 1,500 characters at most.
Checks itself: the file's paragraphs joined by a space are the row's cells (in memory, and again in the file as written)."""
import os
src = open('row.md', encoding='utf8').read().rstrip('\n')
assert src.startswith('| ') and src.endswith(' |') and '\n' not in src
cells = src[2:-2].split(' | ')
assert len(cells) == 4, len(cells)
num, title, ruling, why = cells
assert num == 'LR496'
heads = ['(1) What governs.', '(2) The Boss warning.', '(3) The Boss bar.', '(4) The Runner that gets away.',
         '(5) The bar is not drawn:', '(6) The pins.', '(7) Counts.', '(8) Stand-ins.', '(9) P2-53 is carried']
cut = []
for k in heads:
    assert ruling.count(k) == 1, k
    cut.append(ruling.index(k))
assert cut == sorted(cut) and cut[0] == 0
rpar = [ruling[a:b].strip() for a, b in zip(cut, cut[1:] + [len(ruling)])]
wstarts = ['P2C-51 (a): STATED by the writer', 'P2C-51 (b): one height', 'P2C-131 (a) 4 and 5, STATED by the lead',
           '`boss_warning 4`: MEASURED', '`boss_warning 1`: MEASURED', '`boss_warning 9`: Warframe',
           'Vampire Survivors and Survivor.io:']
assert why.startswith('STATED by Project Planner in the corrections')
wc = [0]
for s in wstarts:
    assert why.count(s) == 1, s
    wc.append(why.index(s))
assert wc == sorted(wc) and len(set(wc)) == len(wc)
wpar = [why[a:b].strip() for a, b in zip(wc, wc[1:] + [len(why)])]
assert ' '.join(rpar) == ruling and ' '.join(wpar) == why
ptr = 'Whole in game-plan/rulings/LR496.md.'
head = 'This is row LR496 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded, and where the summary in the table and this file differ, this file governs.'
out = ['# LR496. ' + title, '', head, '', '## Ruling', ''] + sum([[p, ''] for p in rpar], []) + ['## Why', ''] + sum([[p, ''] for p in wpar], [])
os.makedirs('rulings', exist_ok=True)
text = '\n'.join(out).rstrip('\n') + '\n'
open('rulings/LR496.md', 'w', encoding='utf8').write(text)
# the check again, on the file as it stands on the disk
back = open('rulings/LR496.md', encoding='utf8').read()
assert back.startswith('# LR496. ' + title + '\n\n' + head + '\n\n## Ruling\n\n')
body = back.split('\n\n## Ruling\n\n', 1)[1]
r_back, w_back = body.split('\n\n## Why\n\n')
assert ' '.join(r_back.strip('\n').split('\n\n')) == ruling and ' '.join(w_back.strip('\n').split('\n\n')) == why
S = open('summary_src.md', encoding='utf8').read()
sr, sw = [x.strip().replace('\n', ' ') for x in S.split('\n---\n')]
assert sr.endswith('This summary rules nothing by itself. ' + ptr) and sw.endswith(ptr)
assert len(sr) <= 1500, len(sr)
for ch in ('|', '\u2014', '!'):
    assert ch not in sr + sw
for i in range(1, 10):
    assert sr.count('(%d) ' % i) == 1, i
row = '| LR496 | %s | %s | %s |' % (title, sr, sw)
assert len(row[2:-2].split(' | ')) == 4
open('row_summary.md', 'w', encoding='utf8').write(row + '\n')
print('row.md %d characters; rulings/LR496.md %d characters on %d lines, %d paragraphs under Ruling and %d under Why; row_summary.md %d characters, its Ruling cell %d'
      % (len(src), len(text), text.count('\n'), len(rpar), len(wpar), len(row), len(sr)))
