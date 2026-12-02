#!/usr/bin/env python3
"""plan_points.py: the count of 11.2 point 9 of SOUND.md. How many files of the plan as pushed (PLAN.md, README.md
and game-plan/ at commit 5cf695e2, the copy named by PLAN_DIR) hold the file name LA8-dawnreach-terrace.md, the
file itself left out. Prints the count and the names."""
import os, sys
D = os.environ.get('PLAN_DIR', '/tmp/plan_5cf695e2')
NAME = 'LA8-dawnreach-terrace.md'
hits = []
for root, _, files in os.walk(D):
    for f in sorted(files):
        p = os.path.join(root, f)
        if f == NAME:
            continue
        try:
            if NAME in open(p, encoding='utf-8').read():
                hits.append(os.path.relpath(p, D))
        except UnicodeDecodeError:
            pass
hits.sort()
print('%d files of the plan hold the name %s: %s' % (len(hits), NAME, ', '.join(hits)))
