#!/usr/bin/env python3
"""patch_1250e.py: 11.2 point 3 names W026 and W027 (ruling SND-14, point 1). Run once; kept for the record."""
p = 'SOUND.frame.md'
s = open(p, encoding='utf-8').read()
a = "Their sounds are in group W; a sound with no picture breaks 5.9 until the picture exists."
b = ("Their sounds are in group W; a sound with no picture breaks 5.9 until the picture exists. "
     "The block (W026, `must`) and the shield ready again (W027, `should`) keep their tiers (ruling of Project Planner, Dec 2, 12:40 PM): "
     "this is a gap of the plan, not of the list; the picture of the block and of the ready shield is not in the plan, and Project Planner carries it to Brandon.")
assert s.count(a) == 1
open(p, 'w', encoding='utf-8').write(s.replace(a, b))
