#!/usr/bin/env python3
"""Put the notes of notes.json on old rows of game-plan/LEAD-RULINGS.md.

    python3 notes_apply.py --root <copy of the repo>
    python3 notes_apply.py --root <copy of the repo> --check-only
    python3 notes_apply.py --root <copy of the repo> --check-only --notes-md NOTES.md

Standard library only. notes.json (beside this script, or --notes <file>) is a list:
    row    the old row, such as "LR153"
    by     the new row, such as "LR369" or "LR471 (5)"
    note   the full bracketed sentence, "(Read with LR369 of Nov 30, 2026: ... .)"
    where  "head" or "end"
    old    (optional) words of the old row that no longer hold; each must stand in the row
    from   (optional) which writer listed the note

How a note is placed:
- The row is the one line that starts "| LR153 | " AND splits into exactly four cells.
  (Nine numbers also head a two-cell line of an index table higher in the file; those
  lines are not rows and are passed over.) There must be exactly one such line.
- "head": directly after the second " | " of the line, the start of the Ruling cell,
  followed by one space. Where the cell already opens with one or more bracketed notes
  that begin "(Read with " or "(Added to on ", the new note goes after the last of them.
- "end": directly before the " | " that closes the Ruling cell, with one space before it.
- After the edit the row must still split into exactly four cells.

All notes are checked first, then applied. On any miss nothing is changed and the exit
code is 1. A note that already stands in its row, letter for letter, is left alone; a
second run therefore changes nothing and says so (exit 0). One line is printed per note:
the row, the line number, the length before and after.
"""
import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REL = Path('game-plan') / 'LEAD-RULINGS.md'
HEAD_OPENERS = ('(Read with ', '(Added to on ')


def cells_of(line):
    parts = line.split('|')
    if len(parts) < 3 or parts[0] != '' or parts[-1] != '':
        return None
    return parts[1:-1]


def close_of(text, start):
    """Index just past the bracket that closes the one opened at text[start]."""
    depth = 0
    for i in range(start, len(text)):
        if text[i] == '(':
            depth += 1
        elif text[i] == ')':
            depth -= 1
            if depth == 0:
                return i + 1
    return -1


def ruling_span(line):
    """(start, end) of the Ruling cell's text inside a four-cell line."""
    first = line.find(' | ')
    second = line.find(' | ', first + 3)
    third = line.find(' | ', second + 3)
    if first < 0 or second < 0 or third < 0:
        return None
    return second + 3, third


def head_place(line):
    start, end = ruling_span(line)
    pos = start
    skipped = 0
    while line.startswith(HEAD_OPENERS, pos):
        close = close_of(line, pos)
        if close < 0 or close >= end or line[close] != ' ':
            break
        pos = close + 1
        skipped += 1
    return pos, skipped


def plan(lines, notes):
    """Check every note; return (misses, steps). Works on a copy of the lines."""
    misses, steps = [], []
    work = list(lines)
    seen = set()
    for k, n in enumerate(notes, 1):
        tag = f'note {k}'
        if not isinstance(n, dict) or any(f not in n for f in ('row', 'by', 'note', 'where')):
            misses.append(f'{tag}: needs row, by, note and where')
            continue
        row, by, note, where = n['row'], n['by'], n['note'], n['where']
        tag = f'note {k} ({row} read with {by})'
        ok = True
        if not re.fullmatch(r'LR\d+', row):
            misses.append(f'{tag}: row is not of the form LR<n>'); ok = False
        if not re.fullmatch(r'LR\d+[\w (),]*', by):
            misses.append(f'{tag}: by does not begin LR<n> (as LR369, LR471 (5), LR303 and LR240)'); ok = False
        if where not in ('head', 'end'):
            misses.append(f'{tag}: where is neither head nor end'); ok = False
        if (row, by) in seen:
            misses.append(f'{tag}: a second note for the same row by the same ruling'); ok = False
        seen.add((row, by))
        for ch, nm in (('|', 'a | character'), ('\n', 'a line break'), ('"', 'a quotation mark'),
                       ('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('\t', 'a tab')):
            if ch in note:
                misses.append(f'{tag}: {nm} in the note'); ok = False
        if not (note.startswith('(') and note.endswith('.)')):
            misses.append(f'{tag}: the note does not open with a bracket and close with ".)"'); ok = False
        elif close_of(note, 0) != len(note):
            misses.append(f'{tag}: the brackets of the note do not pair'); ok = False
        if note.count('`') % 2:
            misses.append(f'{tag}: an odd number of code marks in the note'); ok = False
        opener = f'(Read with {by} of Nov 30, 2026: ' if where == 'head' else f'(Changed on Nov 30, 2026 by {by}: '
        if not note.startswith(opener):
            misses.append(f'{tag}: the note does not open "{opener}"'); ok = False
        if re.search(r'\b(scrap|crawl)', note, re.I):
            misses.append(f'{tag}: a banned word in the note'); ok = False
        if not ok:
            continue
        hits = [i for i, l in enumerate(work) if l.startswith(f'| {row} | ') and cells_of(l) is not None and len(cells_of(l)) == 4]
        if len(hits) != 1:
            misses.append(f'{tag}: {len(hits)} four-cell lines start "| {row} | ", wanted exactly one')
            continue
        i = hits[0]
        line = work[i]
        if note in line:
            steps.append((k, row, by, i, len(line), len(line), 'already there, left alone'))
            continue
        if f'(Read with {by} of Nov 30, 2026:' in line or f'(Changed on Nov 30, 2026 by {by}:' in line:
            misses.append(f'{tag}: the row already carries a note by {by} in other words')
            continue
        gone = [o for o in n.get('old', []) if o not in line]
        if gone:
            misses.append(f'{tag}: words the note answers are not in the row: {gone[0][:80]}')
            continue
        if where == 'head':
            pos, skipped = head_place(line)
            new = line[:pos] + note + ' ' + line[pos:]
            how = f'head, after {skipped} note(s) already there' if skipped else 'head'
        else:
            start, end = ruling_span(line)
            new = line[:end] + ' ' + note + line[end:]
            how = 'end'
        c = cells_of(new)
        if c is None or len(c) != 4:
            misses.append(f'{tag}: the row would no longer split into four cells')
            continue
        if cells_of(line)[0] != c[0] or cells_of(line)[1] != c[1] or cells_of(line)[3] != c[3]:
            misses.append(f'{tag}: a cell other than the Ruling cell would change')
            continue
        work[i] = new
        steps.append((k, row, by, i, len(line), len(new), how))
    return misses, steps, work


def write_notes_md(path, notes, lines):
    out = ['# Notes on old rows of `game-plan/LEAD-RULINGS.md`', '',
           'One row per note of `notes.json`, as `notes_apply.py` places it. The line is the line of the old row in the file as it stood on main (419 lines). The old row itself is not rewritten.', '',
           '| Old row | Line | Read with | Where | The old row\'s words that no longer hold | The note in full | Listed by |',
           '|---|---|---|---|---|---|---|']
    for n in notes:
        hits = [i for i, l in enumerate(lines) if l.startswith(f"| {n['row']} | ") and cells_of(l) is not None and len(cells_of(l)) == 4]
        ln = hits[0] + 1 if len(hits) == 1 else '?'
        old = '; '.join(('`` ' + o + ' ``') if '`' in o else ('`' + o + '`') for o in n.get('old', [])) or 'none: the note points on, it corrects nothing'
        out.append(f"| {n['row']} | {ln} | {n['by']} | {n['where']} | {old} | {n['note']} | {n.get('from', '')} |")
    Path(path).write_text('\n'.join(out) + '\n', encoding='utf-8')


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--notes', default=str(HERE / 'notes.json'))
    ap.add_argument('--notes-md')
    a = ap.parse_args(argv)
    target = Path(a.root) / REL
    if not target.is_file():
        print(f'MISS: no file {target}')
        return 1
    notes = json.loads(Path(a.notes).read_text(encoding='utf-8'))
    raw = target.read_text(encoding='utf-8')
    lines = raw.split('\n')
    misses, steps, work = plan(lines, notes)
    print(f'notes_apply.py: {len(notes)} notes for {target}')
    for k, row, by, i, before, after, how in steps:
        print(f'  note {k}: {row} read with {by}: line {i + 1}, length {before} -> {after} ({how})')
    if misses:
        print(f'MISSES: {len(misses)}. Nothing is changed.')
        for m in misses:
            print('  ' + m)
        return 1
    todo = [s for s in steps if s[4] != s[5]]
    if a.notes_md:
        write_notes_md(a.notes_md, notes, lines)
    if a.check_only:
        print(f'CHECK ONLY: {len(todo)} notes would be applied, {len(steps) - len(todo)} already stand. Nothing is changed.')
        return 0
    if not todo:
        print(f'NOTHING TO DO: all {len(steps)} notes already stand. The file is not changed.')
        return 0
    if len(work) != len(lines):
        print('MISS: the line count would change. Nothing is changed.')
        return 1
    tmp = target.with_suffix('.md.tmp')
    tmp.write_text('\n'.join(work), encoding='utf-8')
    tmp.replace(target)
    print(f'APPLIED: {len(todo)} notes on {len(set(s[1] for s in todo))} rows; {len(steps) - len(todo)} already stood. '
          f'The file has {len(work) - (work[-1] == "")} lines, as before.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
