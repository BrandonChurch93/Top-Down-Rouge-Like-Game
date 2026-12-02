#!/usr/bin/env python3
"""patch_1335.py: COUNTS.txt table 1, the note under it. The sentence on the sets (B001, M010) now stands straight
after the sentence that says the rule of takes 4 and up, as SND-20 point 1 of Project Planner asks (the same sentence
or the next); `Both are right.` moves behind it. Words only. Run once after patch_1330.py."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
patch('counts.py', [
("bought (takes 4 and up of a must cue are bought in should). Both are right.')", "bought (takes 4 and up of a must cue are bought in should).')"),
("w('   take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM).')", "w('   take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM). Both counts are right.')"),
])
