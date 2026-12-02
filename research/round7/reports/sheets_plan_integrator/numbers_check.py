#!/usr/bin/env python3
"""Every number an edit adds must stand in its `old` or in the ruling lines the edit cites.

Usage (from anywhere):
    python3 numbers_check.py [--lead <folder of the rulings>] [--base <untouched copy of the repo>]

It reads edits.json beside it (written by apply.py). For each edit it takes what `new` adds to `old` and lists:
1. numbers with a unit (L, s, px, pt, degrees, %): each must stand, number and unit, in `old` or in the cited lines;
2. numbers without a unit and numbers written as words (two, three, twice ...): the same test;
3. references, which are not sizes: LR numbers (must be in the edit's ruling field, in `old` or in the cited lines),
   picture and land codes (must be in the cited lines, or in the base file when --base is given),
   and the date Nov 30, 2026.
A number found nowhere is a LEFTOVER; each leftover needs a line in READING.md. Exit code 1 if there is one.

Standard library only.
"""
import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEAD = '/home/user/workspace/dk_decisions/round7/lead'

# Ruling file and line span, per edit. Paths are under the lead's folder.
W, P8, M5B, MO, R = ('g23/RULING-MARKS-WHO.md', 'g23/RULING-PART8.md', 'g23/RULING-M5b.md',
                     'g23/MARKS-ORDER-ref-chat.md', 'g23/RULING.md')
A18, NS = 'integrate2/LEAD-ANSWERS.md', 'integrate2/NEW-SMALL-RULINGS.md'   # the lead's answer A18 and its small rulings
SOURCES = {
    'S10-codes-AT-tile': [(A18, 264, 264), (W, 27, 28)],
    'S10-codes-short-strip': [(A18, 264, 264)],
    'S11-codes-AT183': [(A18, 260, 260)],
    'S10-UI17-title': [('RULINGS-6.md', 11, 13)],
    'S10-UI54-glamour': [(P8, 36, 48), (W, 27, 27), (W, 46, 46), (A18, 267, 267), (W, 97, 103)],
    'S10-G3-who': [(W, 19, 46), (W, 56, 56), (W, 86, 86), (W, 100, 102), (P8, 24, 25), (P8, 52, 52), (P8, 56, 56), (A18, 264, 264)],
    'S11-rules-paint': [(R, 27, 38), (MO, 15, 23), (MO, 47, 47), ('g23/RULING-BOARDS-2.md', 13, 13),
                        ('g23/RULING-BOARDS-4.md', 32, 39), ('g23/RULING-BOARDS-6.md', 45, 47),
                        ('g23/RULING-BOARDS-7.md', 15, 20), (P8, 155, 160), (P8, 170, 189), (M5B, 61, 61), (W, 27, 28)],
    'S11-rules-bolt-width': [(R, 32, 32), (W, 28, 28), (W, 38, 38)],
    'S11-glance-records': [(M5B, 33, 37), (M5B, 62, 62), (MO, 42, 42), (P8, 32, 32), (P8, 44, 48), (P8, 54, 54),
                           (P8, 66, 66), (P8, 75, 80), (P8, 93, 93), (R, 33, 33), (W, 27, 28),
                           (A18, 256, 256), (A18, 261, 261), (A18, 266, 266), (NS, 31, 35)],
    'S11-plates': [(R, 29, 29), (MO, 18, 18), (M5B, 28, 28), (W, 27, 28), (W, 46, 46)],
    'S11-preview-who': [(W, 27, 28), (W, 33, 33), (W, 46, 46), (P8, 13, 30), (M5B, 45, 45), (A18, 262, 262)],
}

UNIT = r'(?:L|s|px|pt|degrees|%)'
NUM_UNIT = re.compile(r'(?<![\w.])(\d+(?:\.\d+)?)\s?(' + UNIT + r')(?![\w])')
BARE = re.compile(r'(?<![\w.\-])(\d+(?:\.\d+)?)(?![\w.]*\d)(?![\w])')
WORDS = re.compile(r'\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|once|twice|both|half)\b', re.I)
LRREF = re.compile(r'LR(\d+)')
CODE = re.compile(r'\b((?:AT|FX|UI|EN|PR|MO|SC|LB|KN|LA)\d+(?:-\d+)?)\b')
# Things that carry digits and are not sizes. They are taken out before numbers are looked for.
STRIP = [
    re.compile(r'LR\d+(?: \(\d+\))?(?: [a-d]\b)?(?:,? ?\(\d+\))*'),      # LR467 (1); LR466 (2) b; LR459 (1), (2), (3)
    re.compile(r'points? \d+(?:, \d+)*(?:,? and \d+)?'),                # point 3; points 3 and 4
    re.compile(r'Nov 30, 2026'),
    re.compile(r'(?:Round|section|moment) \d+'),
    CODE,
]


def lines_of(lead, name, a, b):
    ls = (Path(lead) / name).read_text(encoding='utf-8').split('\n')
    return [(i, ls[i - 1]) for i in range(a, b + 1)]


def find(token_re, want, old, cited):
    """Where a token stands: 'old', or 'file:line', or None."""
    if any(m == want for m in token_re(old)):
        return 'old'
    for name, i, line in cited:
        if any(m == want for m in token_re(line)):
            return f'{name}:{i}'
    return None


def units(t):
    return [f'{n} {u}' for n, u in NUM_UNIT.findall(t)]


def stripped(t):
    for rx in STRIP:
        t = rx.sub(' ', t)
    return t


def bares(t):
    t = NUM_UNIT.sub(' ', stripped(t))
    return BARE.findall(t)


def words(t):
    return [w.lower() for w in WORDS.findall(t)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lead', default=LEAD)
    ap.add_argument('--base', default=None, help='untouched copy of the repo; codes are then also looked for in the base file')
    a = ap.parse_args()
    edits = json.loads((HERE / 'edits.json').read_text(encoding='utf-8'))
    out, left = [], 0
    out.append('numbers_check: every number an edit adds, and where it stands.')
    out.append(f'Rulings read under {a.lead}. Line spans are given per edit.')
    out.append('')
    for e in edits:
        added = e['new'].replace(e['old'], ' ', 1)
        cited = []
        for name, s, t in SOURCES[e['id']]:
            cited += [(name, i, l) for i, l in lines_of(a.lead, name, s, t)]
        out.append(f"== {e['id']}  ({e['ruling']})")
        out.append('   cited: ' + '; '.join(f'{n} lines {s} to {t}' if s != t else f'{n} line {s}' for n, s, t in SOURCES[e['id']]))
        seen = set()
        for kind, fn in (('with unit', units), ('no unit', bares), ('in words', words)):
            for tok in fn(added):
                if (kind, tok) in seen:
                    continue
                seen.add((kind, tok))
                where = find(fn, tok, e['old'], cited)
                if where is None:
                    left += 1
                    out.append(f'   LEFTOVER ({kind}): {tok}')
                else:
                    out.append(f'   ok ({kind}): {tok}  <- {where}')
        if not seen:
            out.append('   no number added')
        # references
        base_text = (Path(a.base) / e['file']).read_text(encoding='utf-8') if a.base else ''
        cited_text = '\n'.join(l for _, _, l in cited)
        own = set(LRREF.findall(e['ruling']))
        for n in sorted(set(LRREF.findall(added)), key=int):
            if n in own:
                w = 'the edit\'s ruling field'
            elif re.search(r'LR' + n + r'\b', e['old']):
                w = 'old'
            elif re.search(r'LR' + n + r'\b', cited_text):
                w = 'cited lines'
            elif base_text and re.search(r'LR' + n + r'\b', base_text):
                w = 'base file (a ruling the file already cites)'
            else:
                w = None
            if w is None:
                left += 1
                out.append(f'   LEFTOVER (ruling number): LR{n}')
            else:
                out.append(f'   ref: LR{n}  <- {w}')
        for c in sorted(set(CODE.findall(added))):
            if re.search(r'\b' + re.escape(c) + r'\b', e['old']):
                w = 'old'
            elif re.search(r'\b' + re.escape(c) + r'\b', cited_text):
                w = 'cited lines'
            elif base_text and re.search(r'\b' + re.escape(c) + r'\b', base_text):
                w = 'base file'
            else:
                w = None
            if w is None:
                left += 1
                out.append(f'   LEFTOVER (code): {c}')
            else:
                out.append(f'   ref: {c}  <- {w}')
        out.append('')
    out.append(f'{len(edits)} edits read. Leftovers: {left}.' + ('' if left else ' Every number added stands in old or in the cited ruling lines.'))
    text = '\n'.join(out) + '\n'
    (HERE / 'numbers_check.txt').write_text(text, encoding='utf-8')
    print(text, end='')
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
