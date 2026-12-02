#!/usr/bin/env python3
"""Every number in an edit's `new` must stand in its `old` or in the ruling it cites.

Run:  python3 numbers_check.py [--rulings <lead folder>] [--out numbers_check.txt]

It reads edits.json beside itself (written by apply.py) and, for each edit, the
line spans of the ruling files given in SPANS below.

What counts as a number:
- digits, with a decimal part if there is one, and the unit that follows where
  there is one: L, L/s, s, px, pt, degrees, %. "2.1 L" must be found as "2.1 L";
  a number with no unit ("= 2.5", "slot 6") must be found as that same number,
  with or without a unit. Numbers are compared as written ("2.1" is not "2.10").
- the words two to twelve and half, which must be found as the same word.
Not counted: the digits of a citation (LR471 (6) point 4, LR29) and of a
picture or card label (FX6-5, B3, M4), which are names and not sizes.

Exit code 1 if any number is left over. Python 3 standard library only.
"""
import argparse
import json
import os
import re
import sys

W = 'g23/RULING-WIDTHS.md'
R = 'g23/RULING.md'
A = 'integrate2/LEAD-ANSWERS.md'

# edit id -> list of (ruling file under the lead folder, first line, last line)
SPANS = {
    'BK01': [(W, 186, 190), (R, 34, 34)],
    'BK02': [(W, 190, 190)],
    'BK03': [(W, 127, 130), (W, 15, 15)],
    'BK04': [(W, 127, 130)],
    'BK05': [(W, 39, 39)],
    'BK06': [(W, 69, 71)],
    'BK07': [(W, 75, 75)],
    'BK08': [(W, 75, 75)],
    'BK09': [(W, 132, 133)],
    'BK10': [(W, 132, 134)],
    'BK11': [(W, 137, 137), (W, 25, 25), (W, 33, 33)],
    'BK12': [(W, 137, 137)],
    'BK13': [(W, 103, 105)],
    'BK14': [(W, 156, 156)],
    'BK15': [(W, 40, 40)],
    'BK16': [(W, 40, 40)],
    'BK17': [(W, 131, 131)],
    'BK18': [(W, 43, 46)],
    'BK19': [(W, 43, 46)],
    'BK20': [(W, 75, 76)],
    'BK21': [(W, 76, 76)],
    'BK22': [(W, 76, 76)],
    'BK23': [(A, 22, 22)],
    'BK24': [(A, 21, 21)],
}

CITE = re.compile(r'LR\d+(?: \(\w+\))?(?: point \d+)?')
LABEL = re.compile(r'\b[A-Z][A-Za-z]{0,2}\d+(?:-\d+)?\b')
NUM = re.compile(r'(?<![\w.])(\d+(?:\.\d+)?)(?:\s?(L/s|L|s|px|pt|degrees|degree|%)(?![\w]))?(?![\w]|\.\d)')
WORDS = re.compile(r'\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half)\b', re.I)


def tokens(text):
    """The set of (number, unit) pairs and number words in a text."""
    text = LABEL.sub(' ', CITE.sub(' ', text))
    out = []
    for m in NUM.finditer(text):
        unit = m.group(2) or ''
        if unit == 'degree':
            unit = 'degrees'
        out.append((m.group(1), unit))
    for m in WORDS.finditer(text):
        out.append((m.group(1).lower(), 'word'))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rulings', default='/home/user/workspace/dk_decisions/round7/lead')
    ap.add_argument('--out', default=None)
    args = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))
    edits = json.load(open(os.path.join(here, 'edits.json'), encoding='utf-8'))
    cache = {}
    lines = []
    left = 0
    total = 0
    for e in edits:
        spans = SPANS.get(e['id'])
        if spans is None:
            lines.append('%s: NO RULING SPAN GIVEN' % e['id'])
            left += 1
            continue
        src = e['old']
        where = []
        for rel, a, b in spans:
            if rel not in cache:
                cache[rel] = open(os.path.join(args.rulings, rel), encoding='utf-8').read().split('\n')
            src += '\n' + '\n'.join(cache[rel][a - 1:b])
            where.append('%s %d to %d' % (rel, a, b) if a != b else '%s %d' % (rel, a))
        have = set(tokens(src))
        have_bare = set(n for n, u in have if u != 'word')
        seen = []
        missing = []
        for n, u in tokens(e['new']):
            if (n, u) in seen:
                continue
            seen.append((n, u))
            ok = ((n, u) in have) if u else (n in have_bare)
            if not ok:
                missing.append((n, u))
        total += len(seen)
        shown = ', '.join(('%s %s' % (n, u)).strip() if u != 'word' else n for n, u in seen) or 'none'
        lines.append('%s (%s): %d numbers in new [%s]; ruling text read: %s' % (e['id'], e['ruling'], len(seen), shown, '; '.join(where)))
        for n, u in missing:
            left += 1
            lines.append('   LEFT OVER in %s: "%s" stands neither in old nor in the ruling lines given' % (e['id'], ('%s %s' % (n, u)).strip() if u != 'word' else n))
    lines.append('')
    lines.append('%d edits, %d different numbers checked, %d left over.' % (len(edits), total, left))
    text = '\n'.join(lines) + '\n'
    sys.stdout.write(text)
    out = args.out or os.path.join(here, 'numbers_check.txt')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(text)
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
