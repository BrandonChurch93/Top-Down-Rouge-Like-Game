#!/usr/bin/env python3
"""Score Q8 proof 1 replies. Usage: python3 score_q8.py KEYFILE REPLY.txt [REPLY.txt ...]
A reply line looks like 'floor NAME.png: row 412, column 88' or 'floor NAME.png: none'.
A mark finds a true line if the axis matches and it falls within tolerance_px.
The reading counts only if every reader finds the dummy's seam (Planner's Q8 rule)."""
import json, re, sys
key = json.load(open(sys.argv[1])); tol = key['tolerance_px']
F = {k['file']: k for k in key['floors']}
allfound = True
for rp in sys.argv[2:]:
    marks = {}
    for line in open(rp):
        m = re.match(r'\s*(floor \w+\.png)\s*:\s*(.*)', line)
        if m: marks[m.group(1)] = [(a.lower(), int(n)) for a, n in re.findall(r'(row|column)\s*(\d+)', m.group(2), re.I)]
    print('==', rp)
    for fl, k in sorted(F.items()):
        got = marks.get(fl, [])
        hits = [t for t in k['true_lines_floor_px'] if any(a == t['axis'] and abs(n - t['at']) <= tol for a, n in got)]
        false = [g for g in got if not any(g[0] == t['axis'] and abs(g[1] - t['at']) <= tol for t in k['true_lines_floor_px'])]
        print('  %s %-9s true %s found %s false marks %s' % (fl, k['kind'], [(t['axis'], t['at']) for t in k['true_lines_floor_px']], [(t['axis'], t['at']) for t in hits], false))
        if k['kind'] == 'dummy' and not hits: allfound = False
print('dummy found by every reader:', allfound, '-> reading', 'counts' if allfound else 'does NOT count')
