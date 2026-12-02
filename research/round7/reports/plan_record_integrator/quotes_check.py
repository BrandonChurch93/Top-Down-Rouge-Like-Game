#!/usr/bin/env python3
"""Quotes check of the plan record integrator.

Every stretch between double quotation marks in the new strings of edits.json must be
found letter for letter in PLAN.md after edit P01 (task A1). The task asks this of every
stretch that follows HIS, his words or His message; this script checks every stretch,
which holds those, and says for each which of the three stands before it in its paragraph.
Each is printed with the PLAN.md line or lines it was found on.

    python3 quotes_check.py --root <work copy, after apply.py>

Exit code 1 if a stretch is not found. Python 3 standard library only.
"""
import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CUES = ('HIS', 'his words', 'His message')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    a = ap.parse_args()
    plan = open(os.path.join(a.root, 'PLAN.md'), encoding='utf-8').read()
    plan_lines = plan.split('\n')
    edits = json.load(open(os.path.join(HERE, 'edits.json'), encoding='utf-8'))
    bad = 0
    total = 0
    with_cue = 0
    for e in edits:
        new = e['new']
        if '\u201c' in new or '\u201d' in new:
            print('%s: a curly double quotation mark stands in new; not expected' % e['id'])
            bad += 1
        found = list(re.finditer(r'"([^"\n]+)"', new))
        if not found:
            continue
        print('%s  %s: %d stretches between double quotation marks' % (e['id'], e['file'], len(found)))
        for m in found:
            total += 1
            q = m.group(1)
            para_start = new.rfind('\n## ', 0, m.start())
            before = new[max(para_start, 0):m.start()]
            cues = [c for c in CUES if c in before]
            last = max(cues, key=lambda c: before.rfind(c)) if cues else None
            if last:
                with_cue += 1
            where = [i + 1 for i, l in enumerate(plan_lines) if q in l]
            tag = ('after ' + last) if last else 'no HIS, his words or His message before it in its section'
            if where:
                print('   found, PLAN.md line %s (%s): %s' % (', '.join(str(w) for w in where), tag, q))
            else:
                bad += 1
                print('   NOT FOUND in PLAN.md (%s): %s' % (tag, q))
    print()
    print('Total: %d stretches, %d of them after HIS, his words or His message; %d not found letter for letter in PLAN.md.' % (total, with_cue, bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
