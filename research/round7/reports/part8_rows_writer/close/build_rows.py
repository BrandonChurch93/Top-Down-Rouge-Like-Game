#!/usr/bin/env python3
"""Build both forms of rows LR511 and LR512 from src/ (P2C-132).

    python3 build_rows.py            writes rows.md and rulings/LR<n>.md beside this script
    python3 build_rows.py <rows.md>  the same, with the table rows written to the named file

src/LR<n>.point.txt, .ruling.txt, .why.txt   the row as written, on its own lines
src/LR<n>.sum_ruling.txt, .sum_why.txt       the summary the table keeps

rulings/LR<n>.md is the row on its own lines: its title, one sentence, `## Ruling`,
`## Why`. No word is added, dropped or changed: joining the lines of a section with
single spaces gives the cell of the row, letter for letter. whole() below gives that
row on one line, which is what rows_check.py checks the file against.
rows.md keeps four cells a row: the number, the title, the summary of the Ruling
cell (at most 1,500 characters) and the short Why cell, each ending with the pointer.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / 'src'
FIRST, LAST = 511, 512
LIMIT = 1500
SENTENCE = ('This is row LR{n} of `game-plan/LEAD-RULINGS.md` written on its own lines; '
            'nothing in it is reworded, and where the summary in the table and this file differ, this file governs.')


def read(n, kind):
    return (SRC / f'LR{n}.{kind}.txt').read_text(encoding='utf-8')


def one_line(t):
    return re.sub(r'\s*\n\s*', ' ', t).strip()


def whole(n):
    """The row on one line, as it was built before P2C-132."""
    return f'| LR{n} | ' + ' | '.join(one_line(read(n, k)) for k in ('point', 'ruling', 'why')) + ' |'


def paragraphs(t, why=False):
    """Blocks of lines. Ruling: a blank line of the source starts a new block (one numbered
    point or one closing note a block; its lettered points keep their own lines).
    Why: the reasons of one numbered point are one block; every other line is its own."""
    out, cur, last = [], [], None
    for line in t.split('\n'):
        line = line.strip()
        if not line:
            if cur:
                out.append(cur)
            cur, last = [], None
            continue
        if re.match(r'(#|- |\* |> |\d+\. )', line):
            raise SystemExit(f'a source line would be read as Markdown structure: {line[:60]}')
        if why:
            m = re.match(r'For \((\d+)\)', line)
            key = m.group(1) if m else None
            if cur and (key is None or key != last):
                out.append(cur)
                cur = []
            last = key
        cur.append(line)
    if cur:
        out.append(cur)
    return out


def file_form(n):
    parts = [f'# LR{n}. {one_line(read(n, "point"))}', '', SENTENCE.format(n=n), '', '## Ruling', '']
    for p in paragraphs(read(n, 'ruling')):
        parts += p + ['']
    parts += ['## Why', '']
    for p in paragraphs(read(n, 'why'), why=True):
        parts += p + ['']
    return '\n'.join(parts).rstrip('\n') + '\n'


def table_row(n):
    return (f'| LR{n} | {one_line(read(n, "point"))} | {one_line(read(n, "sum_ruling"))} | '
            f'{one_line(read(n, "sum_why"))} |')


def main(argv):
    rows_path = Path(argv[0]) if argv else HERE / 'rows.md'
    (HERE / 'rulings').mkdir(exist_ok=True)
    rows = []
    for n in range(FIRST, LAST + 1):
        f = file_form(n)
        (HERE / 'rulings' / f'LR{n}.md').write_text(f, encoding='utf-8')
        r = table_row(n)
        rows.append(r)
        cells = [c.strip() for c in r.split('|')[1:-1]]
        print(f'LR{n}: rulings/LR{n}.md {len(f)} characters on {f.count(chr(10))} lines '
              f'(the row on one line: {len(whole(n))}); table row {len(r)} characters, '
              f'its Ruling cell {len(cells[2])} of {LIMIT}')
    rows_path.write_text('\n'.join(rows) + '\n', encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
