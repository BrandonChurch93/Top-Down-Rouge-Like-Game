#!/usr/bin/env python3
# sent.py <dir> <regex> [<regex to exclude>]: prints every sentence of the kit files in <dir> that matches, with file and line.
import re, sys, os
d, pat = sys.argv[1], re.compile(sys.argv[2])
ex = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
n = 0
for root, _, fs in os.walk(d):
    for f in sorted(fs):
        if not f.endswith(('.md', '.json')) or f == 'NOTES.md': continue
        p = os.path.join(root, f); rel = os.path.relpath(p, d)
        for i, l in enumerate(open(p, encoding='utf-8'), 1):
            for s in re.split(r'(?<=[.:;]) (?=[A-Z`"\[(])', l.rstrip('\n')):
                if pat.search(s) and not (ex and ex.search(s)):
                    n += 1; print(f'{rel}:{i}: {s.strip()[:int(os.environ.get("W", "400"))]}')
print('sentences:', n)
