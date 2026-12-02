#!/usr/bin/env python3
"""What reads the sheets of the readers, for build.py, render.py, resnap.py and view.py. ASCII only.
The scripts of game-plan/sound/ (budget.py, counts.py, cut.py, lib.py) do not use this file."""
from lib import *

R7 = os.path.dirname(HERE)

def reader_path(folder):
    """The copy in snap/ if resnap.py has taken one (so that a reader who rebuilds a sheet
    cannot move row numbers under the build), else the reader's live file."""
    for code, f in READERS:
        if f == folder:
            p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snap', code + '.tsv')
            if os.path.exists(p):
                return p
    return os.path.join(R7, folder, 'events.tsv')


def load_reader(code, folder):
    """Rows of one reader's events.tsv as dicts, with key 'key' = CODE:row. Tolerant of
    missing columns; faults are returned as a list of strings."""
    path = reader_path(folder)
    faults = []
    rows = []
    if not os.path.exists(path):
        return None, ['%s: no file %s' % (code, path)]
    with open(path, encoding='utf-8', newline='') as f:
        lines = f.read().split('\n')
    if lines and lines[-1] == '':
        lines.pop()
    if not lines:
        return [], ['%s: empty file' % code]
    head = [h.strip() for h in lines[0].split('\t')]
    for c in READER_COLS:
        if c not in head:
            faults.append('%s: column missing: %s' % (code, c))
    seen = set()
    for n, line in enumerate(lines[1:], start=2):
        if not line.strip():
            continue
        cells = line.split('\t')
        if len(cells) != len(head):
            faults.append('%s: line %d has %d cells, header has %d' % (code, n, len(cells), len(head)))
        d = {h: clean(cells[i]) if i < len(cells) else '' for i, h in enumerate(head)}
        for c in READER_COLS:
            d.setdefault(c, '')
        r = d['row']
        if r in seen:
            faults.append('%s: row number twice: %s' % (code, r))
        seen.add(r)
        d['reader'] = code
        d['key'] = '%s:%s' % (code, r)
        rows.append(d)
    return rows, faults


def load_all_readers():
    out = {}
    faults = []
    missing = []
    for code, folder in READERS:
        rows, fl = load_reader(code, folder)
        if rows is None:
            missing.append(code)
            continue
        faults += fl
        for d in rows:
            out[d['key']] = d
    return out, faults, missing


def split_members(cell):
    return [m.strip() for m in (cell or '').split(';') if m.strip()]
