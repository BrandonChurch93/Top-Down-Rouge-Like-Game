#!/usr/bin/env python3
# newnum.py <dir> <older dir>: every number that stands in a changed line of <dir> and not in the nearest line of the same file in <older dir>.
# For reading by hand: is any of them a limit that he did not state.
import re, os, sys, difflib
new_d, old_d = sys.argv[1], sys.argv[2]
def nums(s):
    s = re.sub(r'https?://\S+|[0-9a-f]{7,}|LR\d+|S\d{3}|`[^`]*`', '', s)
    return re.findall(r'(?<![\w.])\d[\d,.:]*\d|(?<![\w.])\d', s)
for root, _, fs in os.walk(new_d):
    for f in sorted(fs):
        p = os.path.join(root, f); rel = os.path.relpath(p, new_d); q = os.path.join(old_d, rel)
        a = open(q, encoding='utf-8').read().split('\n') if os.path.exists(q) else []
        b = open(p, encoding='utf-8').read().split('\n'); old = set(a)
        for i, l in enumerate(b, 1):
            if l in old: continue
            m = difflib.get_close_matches(l, a, 1, 0.3); base = m[0] if m else ''
            new = sorted({n for n in nums(l) if n not in nums(base) and n not in ('2026', '2')})
            if new: print(f'{rel}:{i}: {new}')
