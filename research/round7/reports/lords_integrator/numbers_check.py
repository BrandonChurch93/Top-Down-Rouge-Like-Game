#!/usr/bin/env python3
"""For each edit of edits.json: every number in `new` (with its unit: L, L/s, s, px, pt,
degrees, %) must stand in `old` or in the lines of the ruling the edit cites.

Run:  python3 numbers_check.py > numbers_check.txt
      (edits.json beside this script; the rulings are read where the lead keeps them)

What is not counted as a number of the plan, and is printed instead so that it can be seen:
- the citation itself (LR471 (11) point 13, LR458, LR29 and the like);
- digits inside a name or a path (R6, FX6, round7).
A number is looked for with the same unit. "35-degree" and "35 degrees" are the same.
Exit code 1 if any number is left over.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = '/home/user/workspace/dk_decisions/round7/lead'
W = 'g23/RULING-WIDTHS.md'
R = 'g23/RULING.md'
D = 'g23/RULING-D.md'
M = 'g23/RULING-MARKS-WHO.md'
A = 'integrate2/LEAD-ANSWERS.md'   # the lead's answers of 6:08 PM MT, block A3

# edit id -> list of (ruling file under lead/, first line, last line)
SPANS = {
    'LD01': [(W, 193, 193), (D, 30, 34), (W, 13, 13)],   # WD10 point 4; LR458 points 1 and 2; WD1 point 1
    'LD02': [(R, 29, 29), (R, 34, 34)],     # LR333 points 3 and 8
    'LD03': [(M, 19, 29), (M, 31, 31), (M, 44, 44)],  # MW1, MW2, MW6
    'LD04': [(W, 205, 205)],                # WD11 point 1
    'LD05': [(M, 27, 27), (M, 31, 31), (M, 44, 44)],  # MW1 point 3, MW2, MW6
    'LD06': [(W, 210, 210)],                # WD11 point 6
    'LD07': [(W, 210, 210)],
    'LD08': [(W, 211, 211)],                # WD11 point 7
    'LD09': [(W, 212, 212)],                # WD11 point 8
    'LD10': [(W, 213, 213)],                # WD11 point 9
    'LD11': [(W, 213, 213)],
    'LD12': [(W, 214, 214)],                # WD11 point 10
    'LD13': [(W, 221, 221)],                # WD11 point 13, B6
    'LD14': [(W, 310, 310), (W, 271, 271)], # WD14 point 8; point 1 for the report's place
    'LD15': [(W, 206, 206)],                # WD11 point 2
    'LD16': [(W, 218, 218)],                # WD11 point 13, D5
    'LD17': [(W, 208, 208)],                # WD11 point 4
    'LD18': [(W, 310, 310), (W, 271, 271)],
    'LD19': [(W, 219, 219), (A, 30, 30)],   # WD11 point 13, F4; the lead's answer A3 point 2
    'LD20': [(W, 310, 310), (W, 271, 271)],
    'LD21': [(W, 207, 207)],                # WD11 point 3
    'LD22': [(W, 209, 209)],                # WD11 point 5
    'LD23': [(W, 215, 215)],                # WD11 point 11
    'LD24': [(W, 220, 220)],                # WD11 point 13, R2
    'LD25': [(W, 20, 33)],                  # WD2 whole
    'LD26': [(W, 31, 31), (W, 309, 309)],   # WD2 "Why"; WD14 point 7, last item
    'LD27': [(R, 29, 29), (A, 32, 32)],     # LR333 point 3; answer A3 point 3
    'LD28': [(R, 29, 29), (A, 33, 33)],
    'LD29': [(R, 29, 30), (A, 34, 34)],     # LR333 points 3 and 4
    'LD30': [(W, 16, 16), (A, 35, 35)],     # WD1 point 4; answer A3 point 4
}

CITE = re.compile(r'LR\d+(?:(?:,| and)? \(\d+a?\)| points? \d+(?:(?:, | and )\d+)*)*')
NUM = re.compile(r'(?<![A-Za-z_\d.])(\d+(?:\.\d+)?)(?:(?:\s|-)?(L/s|L|s|px|pt|degrees?|%)(?![A-Za-z]))?')


def numbers(text):
    """Return (set of (number, unit), list of citations taken out)."""
    cites = CITE.findall(text)
    text = CITE.sub(' ', text)
    out = set()
    for m in NUM.finditer(text):
        unit = m.group(2) or ''
        if unit == 'degree':
            unit = 'degrees'
        out.add((m.group(1), unit))
    return out, cites


def main():
    edits = json.load(open(os.path.join(HERE, 'edits.json'), encoding='utf-8'))
    cache = {}
    left = 0
    total = 0
    print('numbers_check.py: every number in each `new`, looked for in `old` and in the cited ruling lines')
    print('rulings read under ' + LEAD)
    print()
    for e in edits:
        spans = SPANS.get(e['id'])
        if not spans:
            print('%s: NO RULING SPAN GIVEN' % e['id'])
            left += 1
            continue
        src = e['old']
        where = []
        for f, a, b in spans:
            if f not in cache:
                cache[f] = open(os.path.join(LEAD, f), encoding='utf-8').read().split('\n')
            lines = cache[f][a - 1:b]
            src += '\n' + '\n'.join(lines)
            where.append('%s %d-%d ("%s")' % (f, a, b, lines[0].strip()[:44]))
        have, _ = numbers(src)
        want, cites = numbers(e['new'])
        missing = sorted(want - have)
        total += len(want)
        shown = ', '.join(('%s %s' % n).strip() for n in sorted(want)) or 'none'
        print('%s (%s)' % (e['id'], e['ruling']))
        print('   ruling lines: ' + '; '.join(where))
        print('   numbers in new: ' + shown)
        print('   citations taken out, not checked as numbers: ' + (', '.join(sorted(set(cites))) or 'none'))
        if missing:
            for n in missing:
                same = [h for h in have if h[1] == n[1] and float(h[0]) == float(n[0])]
                other = [h for h in have if h[0] == n[0]]
                hint = ''
                if same:
                    hint = ' (same value written "%s %s" in the source)' % same[0]
                elif other:
                    hint = ' (the source has "%s" with unit "%s")' % other[0]
                print('   NOT FOUND: %s%s' % (('%s %s' % n).strip(), hint))
                left += 1
        else:
            print('   all found')
    print()
    print('%d edits, %d numbers checked, %d not found.' % (len(edits), total, left))
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
