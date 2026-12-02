#!/usr/bin/env python3
"""List every string in quotation marks that is not Brandon's.

In this repo quotation marks are kept for Brandon's own words, and PLAN.md holds
his words whole. Any other string given word for word stands in code marks.
Quotation marks inside code marks are code and are not read. A quoted string
passes when it is found inside a quoted passage of PLAN.md. Anything else is
listed.

Usage, from anywhere in the repo:
    python3 research/round5/audit-scripts/verify_quotes.py <files>
    python3 research/round5/audit-scripts/verify_quotes.py --plan <other PLAN.md> <files>
Exit code 1 if any quoted string is not found.
"""
import re
import sys
from pathlib import Path


def norm(t):
    t = (t.replace('\u201c', '"').replace('\u201d', '"')
          .replace('\u2018', "'").replace('\u2019', "'"))
    return re.sub(r'\s+', ' ', t)


def uncode(line):
    """The line without the quotation marks that stand inside its code spans."""
    n, mask, i = len(line), [False] * len(line), 0
    while i < n:
        if line[i] == '\\' and i + 1 < n:
            i += 2
            continue
        if line[i] != '`':
            i += 1
            continue
        j = i
        while j < n and line[j] == '`':
            j += 1
        k, p, close = j - i, j, -1
        while p < n:
            if line[p] != '`':
                p += 1
                continue
            q = p
            while q < n and line[q] == '`':
                q += 1
            if q - p == k:
                close = p
                break
            p = q
        if close < 0:
            i = j
            continue
        for x in range(i, close + k):
            mask[x] = True
        i = close + k
    return ''.join(c for x, c in enumerate(line) if not (mask[x] and c in '"\u201c\u201d'))


def quoted(t):
    """Quoted passages of a text, line by line (a quote never runs over a line).

    Quotation marks inside a code span or a fenced block are not read.
    """
    out, fence = [], False
    for line in t.split('\n'):
        if line.lstrip().startswith(('```', '~~~')):
            fence = not fence
            continue
        if fence:
            continue
        out += re.findall(r'"([^"]+)"', norm(uncode(line)))
    return [q.strip() for q in out if q.strip()]


def main(argv):
    plan = Path(__file__).resolve().parents[3] / 'PLAN.md'
    if argv[:1] == ['--plan']:
        plan, argv = Path(argv[1]), argv[2:]
    his = quoted(plan.read_text(encoding='utf-8'))
    bad = 0
    for name in argv:
        qs = quoted(Path(name).read_text(encoding='utf-8'))
        miss = []
        for q in qs:
            short = q.rstrip('.,;:')
            if not any(q in h or (short and short in h) for h in his):
                if q not in miss:
                    miss.append(q)
        print(f'== {name}: {len(qs)} quoted strings, {len(miss)} not found in a quoted passage of PLAN.md')
        for q in miss:
            print('   NOT FOUND:', q[:160])
        bad += len(miss)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
