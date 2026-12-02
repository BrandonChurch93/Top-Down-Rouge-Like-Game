#!/usr/bin/env python3
"""numbers_check.py: every number in an edit's `new` must stand in its `old` or in the
ruling text the edit cites.

    python3 numbers_check.py            reads edits.json beside this script, prints the result
    python3 numbers_check.py > numbers_check.txt

How it reads:
- A number is taken with its unit when one follows: L, s, px, pt, % or degrees (also
  written -degree, -deg). In a run such as "0.00 to 2.10 L", "-90, 0 and +90 degrees" or
  "1.50 by 0.45 L" the unit of the last number counts for the ones before it.
- Citations (LR471 (13) point 3 and the like) and codes (LA8, FX6-2, L1) are taken out
  first: they are names, not measures.
- A number with a unit passes only if the same number with the same unit stands in `old`
  or in the cited lines. A number without a unit passes if the same number stands there
  with or without a unit. Signs are dropped (-45 and +45 are 45). The digits must be the
  same as written (2.1 is not 2.10).
- The cited lines are the `src` of each edit in edits.json: ruling file, first line, last line.
Leftovers are printed with the edit id. Each needs a line in READING.md. Exit code 0 when
the script ran; the count of leftovers is on the last line. Standard library only.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CITE = re.compile(r'LR\d+(?: \(\d+\))?(?:,? points? \d+(?:(?:, \d+)* and \d+)?)?')
CODE = re.compile(r'\b[A-Z]{1,4}\d+(?:-\d+[a-z]?)?\b')
NUM = re.compile(r'(?<![A-Za-z0-9_.#])[-+]?(\d+(?:\.\d+)?)(?:(?: ?(L|s|px|pt)(?![A-Za-z0-9])|(%)|[- ]?(degrees?|deg)(?![a-z])))?')
JOIN = re.compile(r'^(?:\s*(?:to|and|by|or|then|,|/|;)\s*|\s*,\s*(?:and|or)\s*|\s*(?:degrees |L )?(?:to|and|by)\s*)[-+]?$')


def tokens(text):
    text = CODE.sub(' ', CITE.sub(' ', text))
    found = []
    for m in NUM.finditer(text):
        unit = m.group(2) or m.group(3) or ('deg' if m.group(4) else '')
        found.append([m.group(1), unit, m.start(), m.end()])
    for i in range(len(found) - 2, -1, -1):
        a, b = found[i], found[i + 1]
        if not a[1] and b[1] and JOIN.match(text[a[3]:b[2]] + ('+' if text[b[2]] in '+-' else '')):
            a[1] = b[1]
    return [(v, u) for v, u, _, _ in found]


def span(path, first, last):
    with open(path, encoding='utf-8') as fh:
        lines = fh.read().split('\n')
    return '\n'.join(lines[first - 1:last])


def main():
    with open(os.path.join(HERE, 'edits.json'), encoding='utf-8') as fh:
        edits = json.load(fh)
    cache, left, checked = {}, [], 0
    print('numbers_check.py: %d edits read from edits.json' % len(edits))
    for e in edits:
        have = set(tokens(e['old']))
        for path, first, last in e['src']:
            key = (path, first, last)
            if key not in cache:
                cache[key] = set(tokens(span(path, first, last)))
            have |= cache[key]
        values = {v for v, _ in have}
        bad = []
        for v, u in tokens(e['new']):
            checked += 1
            ok = (v, u) in have if u else v in values
            if not ok and (v, u) not in bad:
                bad.append((v, u))
        for v, u in bad:
            where = 'same number stands with another unit or none' if v in values else 'number stands nowhere in old or the cited lines'
            left.append((e['id'], v, u, where))
    print('cited lines read:')
    for path, first, last in sorted(cache):
        print('  %s lines %d to %d' % (path, first, last))
    print('numbers checked in new strings: %d' % checked)
    if left:
        print('LEFTOVERS (each has a line in READING.md):')
        for i, v, u, where in left:
            print('  %s: %s%s (%s)' % (i, v, ' ' + u if u else '', where))
    print('leftovers: %d' % len(left))
    return 0


if __name__ == '__main__':
    sys.exit(main())
