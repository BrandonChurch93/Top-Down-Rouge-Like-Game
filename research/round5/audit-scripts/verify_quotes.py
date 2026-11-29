#!/usr/bin/env python3
"""List every string in quotation marks that is not Brandon's.

In this repo quotation marks are kept for Brandon's own words, and PLAN.md holds
his words whole. A quoted string passes when it is found inside a quoted passage
of PLAN.md. Anything else is listed.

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


def quoted(t):
    """Quoted passages of a text, line by line (a quote never runs over a line)."""
    out = []
    for line in t.split('\n'):
        out += re.findall(r'"([^"]+)"', norm(line))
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
