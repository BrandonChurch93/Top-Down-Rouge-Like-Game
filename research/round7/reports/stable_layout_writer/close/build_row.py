#!/usr/bin/env python3
"""Writes the two forms of LR504 from one source, row.md (P2C-132).
rulings/LR504.md: the row on its own lines, no word added, dropped or changed.
row_summary.md:   the table's row, Ruling cell of 1,500 characters at most.
Checks itself: the file's paragraphs joined by a space are the row's cells.
After the Title writer's build_row.py for LR500. row.md is read only."""
import os
src = open('row.md', encoding='utf8').read().rstrip('\n')
assert src.startswith('| ') and src.endswith(' |') and '\n' not in src
cells = src[2:-2].split(' | ')
assert len(cells) == 4, len(cells)
num, title, ruling, why = cells
assert num == 'LR504'

def cut_at(text, starts):
    at = []
    for s in starts:
        assert text.count(s) == 1, s
        at.append(text.index(s))
    assert at == sorted(at) and at[0] == 0, at
    par = [text[a:b].strip() for a, b in zip(at, at[1:] + [len(text)])]
    assert ' '.join(par) == text
    return par

heads = ['What governs.', 'The Stable, every shape.', 'The Stable, shape by shape.',
         'Mount won.', 'Counts.', 'Stand-ins.']
rstarts = ['(%d) %s' % (i, h) for i, h in enumerate(heads, 1)]
# point (5) is long: it stands on the lines its own sentences open
inner5 = ['Counted without render, 4:55 to 4:58 PM MT',
          'Counted without render again, 5:21 to 5:29 PM MT',
          "After the first farm round's pictures at 150%",
          'After the second round two more rules were laid',
          'The sentence on counts.',
          'Counted without render (MEASURED by the writer): 8:43',
          "Counted without render on the library's stamp 23",
          'Round 3 was drawn whole on the farm',
          'For round 4, the last drawing,',
          'Round 4 was drawn whole on the farm',
          'Known items (P2C-194 (ab))']
rstarts = rstarts[:5] + inner5 + rstarts[5:]
rpar = cut_at(ruling, rstarts)
wstarts = ['STATED by Project Planner in the corrections',
           'Why the stall shows the chosen mount (P2-48)',
           'Why tiles with no names (P2C-65)',
           "Why the mount's box (P2C-85)",
           'Risk ended (P2-44']
wpar = cut_at(why, wstarts)
ptr = 'Whole in game-plan/rulings/LR504.md.'
out = ['# LR504. ' + title, '',
       'This is row LR504 of `game-plan/LEAD-RULINGS.md` written on its own lines; nothing in it is reworded, and where the summary in the table and this file differ, this file governs.',
       '', '## Ruling', ''] + sum([[p, ''] for p in rpar], []) + ['## Why', ''] + sum([[p, ''] for p in wpar], [])
os.makedirs('rulings', exist_ok=True)
body = '\n'.join(out).rstrip('\n') + '\n'
open('rulings/LR504.md', 'w', encoding='utf8').write(body)
# read back: the file's paragraphs are the row's cells
back = open('rulings/LR504.md', encoding='utf8').read().split('\n\n')
i, j = back.index('## Ruling'), back.index('## Why')
assert back[0] == '# LR504. ' + title
assert ' '.join(back[i + 1:j]) == ruling
assert ' '.join(x.rstrip('\n') for x in back[j + 1:]) == why
S = open('summary_src.md', encoding='utf8').read()
sr, sw = [x.strip().replace('\n', ' ') for x in S.split('\n---\n')]
assert sr.endswith('This summary rules nothing by itself. ' + ptr) and sw.endswith(ptr)
assert len(sr) <= 1500, len(sr)
for n in range(1, len(heads) + 1):
    assert sr.count('(%d) ' % n) == 1, n
for ch in ('|', '\u2014', '!', '\n'):
    assert ch not in sr + sw
row = '| LR504 | %s | %s | %s |' % (title, sr, sw)
assert len(row) <= 12000, len(row)
open('row_summary.md', 'w', encoding='utf8').write(row + '\n')
print('row.md %d characters; rulings/LR504.md %d characters on %d lines, %d paragraphs under Ruling and %d under Why; row_summary.md %d characters, its Ruling cell %d'
      % (len(src), len(body.rstrip('\n')), len(out), len(rpar), len(wpar), len(row), len(sr)))
