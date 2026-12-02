#!/usr/bin/env python3
"""patch_1250b.py: build.py takes the field `tier` in src/words.txt (missed in patch_1250.py). Run once; kept."""
p = 'build.py'
s = open(p, encoding='utf-8').read()
a = "if len(w) < 5 or w[1] not in ('sl', 'when', 'name'):"
assert s.count(a) == 1
s = s.replace(a, "if len(w) < 5 or w[1] not in ('sl', 'when', 'name', 'tier'):")
open(p, 'w', encoding='utf-8').write(s)
