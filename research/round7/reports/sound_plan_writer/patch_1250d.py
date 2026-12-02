#!/usr/bin/env python3
"""patch_1250d.py: one sentence of 5.6 said more than the ruling SND-14 says. Run once; kept for the record."""
p = 'SOUND.frame.md'
s = open(p, encoding='utf-8').read()
a = "a sound effect holds no chord. The wordless voices of the lord of land 8 (D142, D149, D156, D160) are many voices on one held note;"
b = "the wordless voices of the lord of land 8 (D142, D149, D156, D160) are many voices on one held note, not a chord;"
assert s.count(a) == 1
open(p, 'w', encoding='utf-8').write(s.replace(a, b))
