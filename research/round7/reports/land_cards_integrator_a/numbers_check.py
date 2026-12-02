#!/usr/bin/env python3
"""Every number in an edit's `new` must stand in its `old` or in the ruling text it cites.

By /root/land_cards_integrator_a, Nov 30, 2026 (Mountain Time).

Usage:  python3 numbers_check.py [--rulings <lead folder>] > numbers_check.txt

For each edit of apply.py: the numbers of `new` are taken with their unit where
one stands beside them (L, s, px, pt, degrees, %). Left out before the search:
the citation itself (LR471 (8) point 1), and codes that are names and not sizes
(FX6-1, M1, B2, LA4-D1). A number passes when it stands, with the same unit, in
`old` or in the lines of the ruling file given for that edit below. Every number
that does not pass is printed with the edit's id. Exit code 1 if any is left.
"""
import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from apply import EDITS  # noqa: E402

W = 'g23/RULING-WIDTHS.md'
M = 'g23/RULING-MARKS-WHO.md'
# edit id -> list of (ruling file under lead/, first line, last line), lines counted from 1
SPANS = {
    'A1': [(W, 43, 47)], 'A3': [(W, 43, 47)], 'A4': [(W, 43, 47)],
    'A2': [(W, 90, 121)], 'B5': [(W, 90, 121)], 'C6': [(W, 90, 121)],
    'D11': [(W, 90, 121)], 'D12': [(W, 90, 121)],
    'B1': [(W, 51, 88)], 'C1': [(W, 51, 88)], 'C3': [(W, 51, 88)],
    'D6': [(W, 51, 88)], 'D7': [(W, 51, 88)],
    'B2': [(W, 143, 150)], 'B3': [(W, 143, 150)], 'B4': [(W, 143, 150)],
    'B6': [(W, 147, 153)], 'B7': [(W, 147, 153)], 'B8': [(W, 147, 153)], 'B9': [(W, 147, 153)],
    'B10': [(W, 132, 136)], 'B11': [(M, 44, 44)], 'C9': [(M, 44, 44)],
    'C2': [(W, 42, 42)],
    'C4': [(W, 132, 136)], 'D10': [(W, 132, 136)],
    'C5': [(W, 167, 167)],
    'C7': [(M, 19, 29), (M, 44, 44)], 'C8': [(M, 44, 44)],
    'D1': [(W, 160, 165)], 'D2': [(W, 160, 165)], 'D3': [(W, 160, 165)],
    'D4': [(W, 160, 165)], 'D5': [(W, 160, 165)], 'D13': [(W, 160, 165)],
    'D8': [(W, 166, 166)], 'D9': [(W, 166, 166)],
}

CITE = re.compile(r'LR\d+(?: \(\d+[a-z]?\))?(?: point \d+)?')
CODE = re.compile(r'\b[A-Z]{1,3}\d+(?:-[A-Z]?\d+)?\b')
NUM = re.compile(r'(?<![\w.])(\d+(?:\.\d+)?)(?:(-degree)|\s?(L|s|px|pt|degrees|deg)\b|\s?(%))?')


def numbers(text):
    t = CODE.sub(' ', CITE.sub(' ', text))
    out = []
    for m in NUM.finditer(t):
        unit = 'degrees' if m.group(2) else (m.group(3) or m.group(4))
        if unit == 'deg':
            unit = 'degrees'
        if (m.group(1), unit) not in out:
            out.append((m.group(1), unit))
    return out


def stands(num, unit, text):
    t = CODE.sub(' ', CITE.sub(' ', text))
    n = re.escape(num)
    if unit is None:
        return re.search(r'(?<![\w.])' + n + r'(?!\d|\.\d)', t) is not None
    if unit == 'degrees':
        u = r'(?:-degree|\s?degrees?\b|\s?deg\b)'
    elif unit == '%':
        u = r'\s?%'
    else:
        u = r'\s?' + unit + r'\b'
    return re.search(r'(?<![\w.])' + n + u, t) is not None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--rulings', default='/home/user/workspace/dk_decisions/round7/lead')
    a = ap.parse_args()
    cache = {}
    left = 0
    print('numbers_check: every number in `new` against `old` and the cited ruling lines')
    print('rulings folder: %s' % a.rulings)
    for e in EDITS:
        sp = SPANS.get(e['id'])
        if not sp:
            print('%s: NO RULING SPAN GIVEN' % e['id'])
            left += 1
            continue
        rt = ''
        for fn, lo, hi in sp:
            if fn not in cache:
                with open(os.path.join(a.rulings, fn), encoding='utf-8') as f:
                    cache[fn] = f.read().split('\n')
            rt += '\n'.join(cache[fn][lo - 1:hi]) + '\n'
        where = '; '.join('%s lines %d to %d' % s for s in sp)
        res = []
        for num, unit in numbers(e['new']):
            name = num + (' ' + unit if unit else '')
            if stands(num, unit, e['old']):
                res.append(name + ' [old]')
            elif stands(num, unit, rt):
                res.append(name + ' [ruling]')
            else:
                res.append(name + ' [LEFT OVER]')
                left += 1
        print('%-3s %-18s %s' % (e['id'], e['ruling'], where))
        print('      ' + (', '.join(res) if res else 'no number in new'))
    print()
    print('RESULT: %d edits, %d numbers left over' % (len(EDITS), left))
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
