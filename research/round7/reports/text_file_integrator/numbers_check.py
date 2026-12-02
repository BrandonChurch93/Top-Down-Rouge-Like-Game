#!/usr/bin/env python3
"""Every number in an edit's `new` must stand in its `old` or in the text of the ruling it cites.

    python3 numbers_check.py            reads edits.json beside it, prints the result
    python3 numbers_check.py > numbers_check.txt

A number is a run of digits (with a decimal point or thousands commas) that does not follow a letter,
a digit, a dot or an underscore, so the digits inside a code or a key (UI54-1's 54, la7, EN30) are not
numbers; a number that follows a hyphen or a slash is one (the 1 of UI54-1, the 12 of 300/12/1).
Its unit is taken with it where it has one: L, s, px, pt, degrees (or the sign), %.
A number with a unit must stand with the same unit; a number without one may stand with or without.
A citation in the form LR<n> or LR<n> (<point>) is a ruling's name by the lead's map, not a number of
the plan, and is left out.
For the text file's rows the task names a second source for the letters, Part A of the lead's file
`dk_compose/list/text_file_edits_r6.md`; a number found only there is printed as such and still counts
as left over, with a line in READING.md.
The lead's answers of Nov 30, 2026 (integrate2/LEAD-ANSWERS.md, block A4, and block A5 point 6) gave
some edits their words letter for letter; for those edits the block is read as ruling text too.
The lead's small ruling N3 (integrate2/NEW-SMALL-RULINGS.md) is read the same way for A05.
Exit code 0 when nothing is left over, 1 otherwise. Python 3 standard library only.
"""
import json
import os
import re
import sys

LEAD = '/home/user/workspace/dk_decisions/round7/lead/'
PART_A = ('/home/user/workspace/dk_compose/list/text_file_edits_r6.md', 9, 88)
R6, R7, P8 = LEAD + 'RULINGS-6.md', LEAD + 'RULINGS-7.md', LEAD + 'g23/RULING-PART8.md'
# ruling -> the file and line span(s) of its text
SPANS = {
    'LR349 (4)': [(R6, 52, 52)],
    'LR349 (5)': [(R6, 52, 52)],
    'LR355': [(R6, 61, 61)],
    'LR359': [(R6, 65, 65)],
    'LR400': [(R6, 138, 138)],
    'LR404': [(R6, 143, 143)],
    'LR456': [(R6, 210, 210)],
    'LR457': [(R6, 211, 211)],
    'LR356': [(R6, 62, 62)],
    'LR358': [(R6, 64, 64)],
    'LR374': [(R6, 86, 86)],
    'LR390': [(R6, 125, 125)],
    'LR396': [(R6, 134, 134), (R7, 7, 7)],
    'LR399': [(R6, 137, 137)],
    'LR408': [(R6, 147, 147), (R6, 108, 108)],   # M31 is `Rule BN.`; rule BN is line 108
    'LR409': [(R6, 148, 148)],
    'LR418': [(R6, 160, 160)],
    'LR441': [(R6, 192, 192)],
    'LR460 (5)': [(R7, 11, 11)],
    'LR474 (1)': [(P8, 36, 48)],
}
ANSWERS = LEAD + 'integrate2/LEAD-ANSWERS.md'
# edits whose words (or part of them) the lead gave in block A4; B16 in block A5 point 6
# (A02 is here for point 6 of A4 alone: the 12 of `300/12/1` and `300/12/2` is Part A's size for `fine` and stands)
FROM_A4 = ['A01', 'A02', 'A03', 'A06', 'A11', 'B01', 'B07', 'B08', 'B09', 'B10', 'B11', 'B12', 'B13', 'B14', 'B15']
FROM_A5 = ['B16']
# the lead's small ruling N3 of 6:17 PM MT gave A05 one more row (`menu.save.unreadable`)
SMALL = LEAD + 'integrate2/NEW-SMALL-RULINGS.md'
FROM_N3 = ['A05']


def block(head, path=None):
    """(first line, last line) of the block of LEAD-ANSWERS.md (or of `path`) whose heading begins with `head`."""
    with open(path or ANSWERS, encoding='utf-8') as f:
        ls = f.read().split('\n')
    a = next(i for i, l in enumerate(ls) if l.startswith(head))
    b = next((i for i in range(a + 1, len(ls)) if ls[i].startswith('## ')), len(ls))
    return a + 1, b


NUM = re.compile(r'(?<![A-Za-z0-9_.])(\d[\d,]*(?:\.\d+)?)(\s?(?:degrees|px|pt|L|s|°|%)(?![A-Za-z0-9]))?')
CITE = re.compile(r'LR\d+(?: \(\d+[a-z]?\))?')


def span(path, a, b):
    with open(path, encoding='utf-8') as f:
        return '\n'.join(f.read().split('\n')[a - 1:b])


def numbers(t):
    out = []
    for m in NUM.finditer(CITE.sub(' ', t)):
        n = m.group(1).rstrip(',').replace(',', '')
        u = (m.group(2) or '').strip() or None
        out.append((n, 'degrees' if u == '°' else u))
    return out


def has(pool, n, u):
    return any(pn == n and (u is None or pu == u) for pn, pu in pool)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    edits = json.load(open(os.path.join(here, 'edits.json'), encoding='utf-8'))
    part_a = numbers(span(*PART_A))
    left = 0
    print('numbers_check: %d edits' % len(edits))
    for e in edits:
        if e['ruling'] not in SPANS:
            print('%s  %s  NO SPAN GIVEN for this ruling' % (e['id'], e['ruling']))
            left += 1
            continue
        spans = list(SPANS[e['ruling']])
        if e['id'] in FROM_A4:
            spans.append((ANSWERS,) + block('## A4.'))
        if e['id'] in FROM_A5:
            spans.append((ANSWERS,) + block('## A5.'))
        if e['id'] in FROM_N3:
            spans.append((SMALL, 1, 3))   # the file's head carries the day of all its rulings
            spans.append((SMALL,) + block('## N3.', SMALL))
        where = ', '.join('%s lines %d to %d' % (p.replace(LEAD, ''), a, b) for p, a, b in spans)
        pool_old = numbers(e['old'])
        pool_rul = [x for p, a, b in spans for x in numbers(span(p, a, b))]
        seen, in_old, in_rul, miss = [], 0, 0, []
        for n, u in numbers(e['new']):
            if (n, u) in seen:
                continue
            seen.append((n, u))
            if has(pool_old, n, u):
                in_old += 1
            elif has(pool_rul, n, u):
                in_rul += 1
            else:
                miss.append((n, u, has(part_a, n, u) and e['id'].startswith('A')))
        print('%s  %s  (%s): %d different numbers in new; %d stand in old, %d more in the ruling, %d left over'
              % (e['id'], e['ruling'], where, len(seen), in_old, in_rul, len(miss)))
        for n, u, a in miss:
            left += 1
            print('    LEFT OVER %s%s: %s' % (n, ' ' + u if u else '',
                  'not in old, not in the ruling; stands in Part A of text_file_edits_r6.md (lines 9 to 88)' if a
                  else 'not in old, not in the ruling, not in Part A'))
    print('Left over in all: %d. %s' % (left, 'Each has a line in READING.md.' if left else 'Nothing to explain.'))
    return 1 if left else 0


if __name__ == '__main__':
    sys.exit(main())
