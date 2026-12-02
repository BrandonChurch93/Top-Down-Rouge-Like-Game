#!/usr/bin/env python3
"""patch_1250n.py: NOTES.md after the ruling SND-14 of Project Planner, 12:40 PM. Run once; kept for the record."""
p = 'notes.py'
L = open(p, encoding='utf-8').read().split('\n')
def idx(prefix):
    k = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(k) == 1, (prefix, len(k))
    return k[0]
i = idx('## 5. Questions for Project Planner')
L[i + 1:i + 1] = ['', "Ruled by Project Planner at 12:40 PM (SND-14), and done in this build (`patch_1250.py`, `patch_1250b.py`, `patch_1250f.py`, `patch_1250c.py`): 3b (the six stingers are music and stand on the music line with their IDs; D076, D142, D149, D156, D160 are one note, tuned by the build), 3d (the tell rule of 5.4; 11.2 point 12 is closed), the tiers (`must` for M012, B001, U001, U002, R009, R021, R029; W026 and W027 stay in 11.2 point 3), the order under a stated number (10.2, `cut.py`), the first batch as a stage of its own, his letters (a quote carries the letters of `PLAN.md`; `render.py` checks it), and the five kinds of 11.2 point 14. The points 3b and 3d below are kept as they were asked."]
i = idx('- The tiers of group B are the elite and boss reader')
L[i] = "- The tiers of group B are the elite and boss reader's. The writer changed none; Project Planner made B001 `must` at 12:40 PM."
i = idx('## 5. Questions for Project Planner')
j = i - 1
while L[j].strip() == '':
    j -= 1
num = int(L[j].split('.')[0]) + 1
L.insert(j + 1, "%d. After the ruling of 12:40 PM, three readings of the writer (each a PROPOSAL, his to overrule): a row that is a set of surfaces (B001, M010; `SETS.tsv`) is not held to three takes in `must`, since each take is another sound and not a variation, so all seven walls of B001 are bought in `must`; the reserve of a number between two tiers is the share of 9.3 (a quarter of the credits of the calls bought), not a quarter of what is left; a stinger shorter than the 3 s that generated music must have (S019) is priced at 3 s and cut. One row breaks the tell rule: the Great Roc's scream (B185, 1.2 s on a tell of 0.9 s), kept because the card puts the scream at the start of the band (`SOUND.md` 11.2 point 13)." % num)
open(p, 'w', encoding='utf-8').write('\n'.join(L))
