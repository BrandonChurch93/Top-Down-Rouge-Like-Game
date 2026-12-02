#!/usr/bin/env python3
"""Writes both forms of the rows from one source, parts/ (P2C-132, row LR514).

parts/LR<n>.md           one row, written on several lines for editing: line 1 is "| LR<n> | <Point> |",
                         then the Ruling cell's lines (the last ends " |"), then the Why cell's lines
                         (the last ends " |"). Joined with one space the lines are the row.
parts/LR<n>.summary.md   only for a row over 12,000 characters: the summary for the Ruling cell,
                         a line "====", the Why cell of the table row.

Written:
rows.md                  one line per row. A row of 12,000 characters or less is the row whole.
                         A longer one keeps its Point cell, the summary and the short Why.
rulings/LR<n>.md         a longer row written whole on its own lines: every source line a paragraph.
                         No word is added, dropped or changed: the paragraphs joined with one space
                         are the row's Ruling and Why cells letter for letter (rows_check.py proves it).
Python 3 standard library only."""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = [487, 488]
LIMIT = 12000
SENTENCE = ('This is row LR%d of `game-plan/LEAD-RULINGS.md` written on its own lines, '
            'one point to a paragraph; nothing in it is reworded.')

def cells(n):
    """Point, the Ruling cell's lines, the Why cell's lines, from parts/LR<n>.md."""
    raw = open(os.path.join(HERE, 'parts', 'LR%d.md' % n), encoding='utf-8').read()
    lines = [l.strip() for l in raw.split('\n') if l.strip()]
    head = lines[0]
    m = re.match(r'\| LR%d \| (.*) \|$' % n, head)
    if not m:
        sys.exit('parts/LR%d.md: line 1 is not "| LR%d | <Point> |"' % (n, n))
    point = m.group(1).strip()
    ends = [i for i, l in enumerate(lines) if i > 0 and l.endswith(' |')]
    if len(ends) != 2 or ends[1] != len(lines) - 1:
        sys.exit('parts/LR%d.md: wanted two lines ending " |" after line 1 (the Ruling\'s last and the Why\'s last), found %d' % (n, len(ends)))
    ruling = lines[1:ends[0] + 1]
    why = lines[ends[0] + 1:]
    ruling[-1] = ruling[-1][:-2].rstrip()
    why[-1] = why[-1][:-2].rstrip()
    for l in [point] + ruling + why:
        if '|' in l:
            sys.exit('parts/LR%d.md: a | inside a cell: %s' % (n, l[:60]))
    return point, ruling, why

def row(n, point, ruling, why):
    return '| LR%d | %s | %s | %s |' % (n, point, ruling, why)

def main():
    os.makedirs(os.path.join(HERE, 'rulings'), exist_ok=True)
    out, said = [], []
    for n in ORDER:
        point, ruling, why = cells(n)
        whole = row(n, point, ' '.join(ruling), ' '.join(why))
        path = os.path.join(HERE, 'rulings', 'LR%d.md' % n)
        if len(whole) <= LIMIT:
            out.append(whole)
            if os.path.exists(path):
                os.remove(path)
            said.append('LR%d a row, %d characters' % (n, len(whole)))
            continue
        sp = os.path.join(HERE, 'parts', 'LR%d.summary.md' % n)
        if not os.path.exists(sp):
            sys.exit('LR%d is %d characters and has no parts/LR%d.summary.md' % (n, len(whole), n))
        s = open(sp, encoding='utf-8').read().split('\n====\n')
        if len(s) != 2:
            sys.exit('parts/LR%d.summary.md: wanted the summary, a line "====", the Why' % n)
        s_ruling = re.sub(r'\s*\n\s*', ' ', s[0]).strip()
        s_why = re.sub(r'\s*\n\s*', ' ', s[1]).strip()
        out.append(row(n, point, s_ruling, s_why))
        doc = ['# LR%d. %s' % (n, point), '', SENTENCE % n, '', '## Ruling', '']
        for l in ruling:
            doc += [l, '']
        doc += ['## Why', '']
        for l in why:
            doc += [l, '']
        open(path, 'w', encoding='utf-8').write('\n'.join(doc))
        said.append('LR%d a file, %d characters whole, %d paragraphs; its table row %d characters, the summary %d'
                    % (n, len(whole), len(ruling) + len(why), len(out[-1]), len(s_ruling)))
    open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('rows.md: %d rows' % len(out))
    for x in said:
        print(x)

if __name__ == '__main__':
    main()
