#!/usr/bin/env python3
"""Adds the section of rows LR333 to LR477 to game-plan/LEAD-RULINGS.md, after LR332, once.

    python3 add_rows.py --root <copy of the repo> [--check-only]

What it lays, in this order: one empty line, the head (lead/integrate2/assemble/head.md, which
ends with the table's two header lines as the file's other sections write them), then the 145
rows of the five writers' rows.md, sorted by LR number.
What it proves before it writes and again on the file after: 145 rows; LR333 to LR477 complete
and in order; each row exactly four cells; no number twice; no row of that range anywhere else
in the file; the file's last old row is LR332.
A second run finds the section in place, letter for letter, proves the same and changes nothing.
Standard library only. It reads the lead's and the writers' folders and writes only under --root.
"""
import argparse, pathlib, re, sys
R7 = pathlib.Path('/home/user/workspace/dk_decisions/round7')
HEAD = R7 / 'lead' / 'integrate2' / 'assemble' / 'head.md'
WRITERS = ['run_rows_writer', 'menu_rows_writer', 'board_rows_writer', 'marks_kit_rows_writer', 'part8_rows_writer']
REL = pathlib.Path('game-plan') / 'LEAD-RULINGS.md'
TABLE = '| No. | Point | Ruling | Why |\n|---|---|---|---|\n'
FIRST, LAST = 333, 477

def cells_of(line):
    parts = line.split('|')
    if len(parts) < 3 or parts[0] != '' or parts[-1] != '':
        return None
    return parts[1:-1]

def num_of(line):
    m = re.match(r'\| LR(\d+) \| ', line)
    return int(m.group(1)) if m else None

def gather():
    rows, per, bad = {}, {}, []
    for w in WRITERS:
        t = (R7 / w / 'rows.md').read_text(encoding='utf-8')
        if not t.endswith('|\n'):
            bad.append('%s/rows.md does not end with a closed row' % w)
        ls = t.rstrip('\n').split('\n')
        per[w] = len(ls)
        for l in ls:
            n = num_of(l)
            c = cells_of(l)
            if n is None:
                bad.append('%s: a line that is not a row: %r' % (w, l[:60])); continue
            if c is None or len(c) != 4:
                bad.append('%s: LR%d has %s cells' % (w, n, 'no' if c is None else len(c)))
            if any(not x.strip() for x in (c or [])):
                bad.append('%s: LR%d has an empty cell' % (w, n))
            if n in rows:
                bad.append('LR%d stands twice in the writers\' files' % n)
            rows[n] = l
    want = list(range(FIRST, LAST + 1))
    miss = [n for n in want if n not in rows]
    extra = sorted(n for n in rows if n not in want)
    if miss: bad.append('rows missing: %s' % miss)
    if extra: bad.append('rows outside LR%d to LR%d: %s' % (FIRST, LAST, extra))
    return rows, per, bad

def prove(text, section, where):
    """The proofs on a whole file text."""
    bad = []
    lines = text.split('\n')
    four = [(i, num_of(l)) for i, l in enumerate(lines) if num_of(l) is not None and cells_of(l) is not None and len(cells_of(l)) == 4]
    new = [(i, n) for i, n in four if FIRST <= n <= LAST]
    nums = [n for _, n in new]
    if nums != list(range(FIRST, LAST + 1)):
        bad.append('%s: the four-cell rows of LR%d to LR%d are not 145, complete and in order (found %d)' % (where, FIRST, LAST, len(nums)))
    any_cells = [num_of(l) for l in lines if num_of(l) is not None and FIRST <= num_of(l) <= LAST]
    if len(any_cells) != len(nums):
        bad.append('%s: %d lines start with a number of the range, %d of them four-cell rows' % (where, len(any_cells), len(nums)))
    if len(set(nums)) != len(nums):
        bad.append('%s: a number stands twice' % where)
    if new:
        i0 = new[0][0]
        if [i for i, _ in new] != list(range(i0, i0 + len(new))):
            bad.append('%s: the rows are not one unbroken block' % where)
        old_before = [n for i, n in four if i < i0]
        if not old_before or old_before[-1] != 332:
            bad.append('%s: the row before the section is not LR332' % where)
    if not text.endswith('|\n'):
        bad.append('%s: the file does not end with a closed row and a line break' % where)
    if text.count(section) != 1:
        bad.append('%s: the section stands %d times, letter for letter' % (where, text.count(section)))
    return bad, len(nums)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args()
    p = pathlib.Path(a.root) / REL
    t = p.read_text(encoding='utf-8')
    head = HEAD.read_text(encoding='utf-8')
    rows, per, bad = gather()
    if not head.startswith('## Rulings of Nov 30, 2026, 10:12 AM to 4:57 PM MT') or not head.endswith('\n' + TABLE):
        bad.append('head.md does not open with its heading or does not end with the table\'s two header lines')
    if TABLE not in t:
        bad.append('the file\'s other sections do not write the table header as head.md does')
    if bad:
        for b in bad: print('MISS ' + b)
        print('FAILED: nothing changed'); return 1
    print('rows read: ' + ', '.join('%s %d' % (w, per[w]) for w in WRITERS) + '; %d in all' % len(rows))
    section = head + ''.join(rows[n] + '\n' for n in range(FIRST, LAST + 1))
    if '\n| LR%d | ' % FIRST in t or head.split('\n')[0] in t:
        bad, n = prove(t, section, 'the file as it stands')
        if bad:
            for b in bad: print('MISS ' + b)
            print('FAILED: a section of these rows stands in other words; nothing changed'); return 1
        print('PROVED on the file as it stands: %d rows, LR%d to LR%d complete and in order, each four cells, none twice, after LR332' % (n, FIRST, LAST))
        print('OK: the section already stands, letter for letter; nothing changed'); return 0
    if not t.endswith('|\n') or t.endswith('\n\n') or num_of(t.rstrip('\n').split('\n')[-1]) != 332:
        print('MISS the file does not end with the row LR332 and one line break'); print('FAILED: nothing changed'); return 1
    out = t + '\n' + section
    bad, n = prove(out, section, 'the file as it would stand')
    if bad:
        for b in bad: print('MISS ' + b)
        print('FAILED: nothing changed'); return 1
    print('PROVED: %d rows, LR%d to LR%d complete and in order, each four cells, none twice, after LR332' % (n, FIRST, LAST))
    if a.check_only:
        print('OK (check only): lines %d before, %d after' % (t.count('\n'), out.count('\n'))); return 0
    p.write_text(out, encoding='utf-8')
    print('OK: %s: lines %d before, %d after (1 empty line, %d of the head, %d rows)' % (REL, t.count('\n'), out.count('\n'), head.count('\n'), n))
    return 0

if __name__ == '__main__':
    sys.exit(main())
