#!/usr/bin/env python3
"""Writes the two forms of LR508 from one source, row.md (P2C-132), after the Title writer's build_row.py.
rulings/LR508.md: the row on its own lines, no word added, dropped or changed.
row_summary.md:   the table's row, Ruling cell of 1,500 characters at most.
Checks itself: the file's paragraphs joined by a space are the row's cells. row.md is read and not written."""
import os
src = open('row.md', encoding='utf8').read().rstrip('\n')
assert src.startswith('| ') and src.endswith(' |') and '\n' not in src
cells = src[2:-2].split(' | ')
assert len(cells) == 4, len(cells)
num, title, ruling, why = cells
assert num == 'LR508'
rstarts = ['(1) What governs.', '(2) Settings. (a) The panel.', '(b) The head.', '(c) The groups.', '(d) The rows.',
           '(e) `REMAP KEYS`', '(f) Save.', '(g) `Save code copied.`', '(h) From Pause Import and Delete are dim.',
           "(i) A save notice's banner", '(j) At 125% and 150% the panel', '(k) Settings and its prompts are accepted',
           '(l) With packs (P2C-184', '(3) Counts.', '(4) Stand-ins.']
cut = []
for k in rstarts:
    assert ruling.count(k) == 1, k
    cut.append(ruling.index(k))
assert cut == sorted(cut) and cut[0] == 0
rpar = [ruling[a:b].strip() for a, b in zip(cut, cut[1:] + [len(ruling)])]
wstarts = ['STATED by Project Planner in the corrections', 'The copied notice (P2C-82 (a))', 'The tabs (P2C-135 (a))',
           'The off switch (P2C-131 (a) 8)', "A list's foot (P2C-147 (j), P2C-161 (e))",
           'Restore (P2C-184 (a), (g), P2C-189 (b)', "A list's foot and top since stamp 23",
           'The bar for rounds 3 and 4', 'From Part 2 (`research/round7/lead/g2/part2/menus_a.md`)',
           'Of the competitors the rulings say', 'What this row leaves out']
wc = []
for s in wstarts:
    assert why.count(s) == 1, s
    wc.append(why.index(s))
assert wc == sorted(wc) and wc[0] == 0
wpar = [why[a:b].strip() for a, b in zip(wc, wc[1:] + [len(why)])]
assert ' '.join(rpar) == ruling and ' '.join(wpar) == why
ptr = 'Whole in game-plan/rulings/LR508.md.'
out = ['# LR508. ' + title, '',
       'This is row LR508 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded, and where the summary in the table and this file differ, this file governs.',
       '', '## Ruling', ''] + sum([[p, ''] for p in rpar], []) + ['## Why', ''] + sum([[p, ''] for p in wpar], [])
os.makedirs('rulings', exist_ok=True)
body = '\n'.join(out).rstrip('\n') + '\n'
open('rulings/LR508.md', 'w', encoding='utf8').write(body)
# read back: the file's paragraphs are the row's cells
back = open('rulings/LR508.md', encoding='utf8').read().split('\n')
ir, iw = back.index('## Ruling'), back.index('## Why')
assert ' '.join(x for x in back[ir + 1:iw] if x) == ruling and ' '.join(x for x in back[iw + 1:] if x) == why
S = open('summary_src.md', encoding='utf8').read()
sr, sw = [x.strip().replace('\n', ' ') for x in S.split('\n---\n')]
assert sr.endswith('This summary rules nothing by itself. ' + ptr) and sw.endswith(ptr)
assert len(sr) <= 1500, len(sr)
for ch in ('|', '\u2014', '!', '*'):
    assert ch not in sr + sw
for n in range(1, 5):
    assert sr.count('(%d) ' % n) == 1 and ruling.count('(%d) ' % n) >= 1
assert '(5) ' not in ruling[:20] and ruling.count('(l) With packs') == 1 and 'twelve lettered parts' in sr
assert all(sr.count('(%s) ' % c) == 1 for c in 'abcdefghijkl')
row = '| LR508 | %s | %s | %s |' % (title, sr, sw)
assert row.count('|') == 5 and '\n' not in row
open('row_summary.md', 'w', encoding='utf8').write(row + '\n')
print('row.md %d characters; rulings/LR508.md %d characters on %d lines; row_summary.md %d characters, its Ruling cell %d'
      % (len(src), len(body.rstrip(chr(10))), len(out), len(row), len(sr)))
