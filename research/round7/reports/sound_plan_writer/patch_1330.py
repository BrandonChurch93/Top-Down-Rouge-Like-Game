#!/usr/bin/env python3
"""patch_1330.py: rulings SND-17 point 1 (the words), SND-19 points 1 and 4 and SND-20 of Project Planner
(1:07, 1:22 and 1:24 PM), and the numbers checker's mail of 1:22 PM. Run once after patch_1325.py.
- The exception of the sets (B001, M010) stands in the sentence after the rule of the fourth and later takes at each
  of the three places where the rule is said: SOUND.md 5.2, BUDGET.txt section 2, COUNTS.txt table 1.
- 5.4: the rule of a row that is one file for a tell and its strike, in the words of the ruling; the check of
  B142, B409 and B589 gains the clause on where the hardest point falls.
- 11.2 point 13: the Great Roc stands under the exception of 5.4. Point 14: the checker's sheet by its path.
- 9.5: why the calls of must are fewer than the takes of the must rows; both counts by script.
No sound, no length and no figure changes."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

SETS = ("A row that is a set of surfaces (the rows of `SETS.tsv`: B001, seven walls; M010, six grounds) is bought whole in the tier of its row. "
        "Each take is the only take of its surface, so it is a first take and not a further take. The rule that the fourth and later takes of a `must` sound are bought in `should` does not reach it "
        "(rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM): the seven walls of B001 are bought in `must` and the six grounds of M010 in `could`.")
patch('SOUND.frame.md', [
# 5.2
("a sound heard many times a second has up to 5 takes; the fourth and fifth are bought in tier `should`. A sound heard about once a second has up to 3. A rare sound has 1. The two rows with more takes are sets of surfaces (below). "
 "A row that is a set of surfaces (B001, M010; `SETS.tsv`) is bought whole in the tier of its row, since each take is another sound and not a variation (ruling of Project Planner, Dec 2, 12:52 PM): the seven walls of B001 are bought in `must` and the six grounds of M010 in `could`.",
 "a sound heard many times a second has up to 5 takes; the fourth and fifth are bought in tier `should`. " + SETS +
 " A sound heard about once a second has up to 3. A rare sound has 1. The two rows with more takes are the two sets (below)."),
# 5.4
("A row that is one file for the tell and the strike starts on the first frame of the tell and may run to the end of the strike; it is never longer than the two together. There are four such rows, and each says so in its own moment: B142, B185, B409, B589 (ruling of Project Planner, Dec 2, 12:58 PM; found by the coverage checker).",
 "Where a body makes one unbroken sound from its tell into its strike, the row is one file as long as the two together, and the strike has no second sound. It starts on the first frame of the tell and is never longer than the two together. "
 "There are four such rows, and each says so in its own moment: B142, B185, B409, B589 (PROPOSAL; rulings of Project Planner, Dec 2, 12:58 PM and 1:22 PM; found by the coverage checker). "
 "If the attack is cleared before the strike, the fade rule of this section holds. For B142, B409 and B589 the check of the row says where the hardest point of the sound falls (the peak of the whine, the flare, the wing blow): at the end of the tell, 0.9 s, within 0.05 s; "
 "a take that misses is moved by trimming or padding its head on the machine, at no credit. B185 is one scream with no point to place."),
# 11.2 point 13
("Closed for the Great Roc by ruling of Project Planner (Dec 2, 12:53 PM): B185 stays at its length (1.2 s on a tell of 0.9 s) as one of the four rows that are one file for the tell and the strike (5.4).",
 "For the Great Roc, ruled by Project Planner, Dec 2: it stands under the exception of 5.4. B185 stays at its length (1.2 s on a tell of 0.9 s) as one of the four rows that are one file for the tell and the strike."),
# 11.2 point 14
("(STATED by the coverage checker, `sound_coverage_checker/CHECK.md`, section 4;", "(STATED by the coverage checker, `research/round7/reports/sound_coverage_checker/CHECK.md`, section 4;"),
# 9.5
("{{BUDGET_TOTALS}}\n\nThe first thing to drop if the number must be smaller than the list",
 "{{BUDGET_TOTALS}}\n\nThe calls of `must` ({{= n(B['summary']['must']['takes']) }}) are fewer than the takes of the `must` rows ({{= n(C['by_tier']['must']['takes']) }}): takes 4 and 5 of a `must` sound with five takes are bought in `should` (5.2).\n\nThe first thing to drop if the number must be smaller than the list"),
])

# BUDGET.txt: the rule first, the sets in the next sentence
s = open('budget.py', encoding='utf-8').read()
L = s.split('\n')
i0 = [i for i, l in enumerate(L) if "w('   A row that is a set of surfaces (B001, M010; SETS.tsv) is bought whole" in l]
i1 = [i for i, l in enumerate(L) if "w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')" in l]
assert len(i0) == 1 and len(i1) == 1 and i1[0] == i0[0] + 4 and "in should. COUNTS.txt table 1" in L[i1[0] + 1], (i0, i1)
new = [
 "    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')",
 "    w('   in should. Not so a set of surfaces (the rows of SETS.tsv: B001, seven walls; M010, six grounds): it is')",
 "    w('   bought whole in the tier of its row. Each take is the only take of its surface, so it is a first take and')",
 "    w('   not a further take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM). In the order of part 9 every')",
 "    w('   take of a set stands with the first takes of its tier, straight after its first one. A set is never')",
 "    w('   bought in part. COUNTS.txt table 1 counts every take in the tier of its cue. Both are right.')",
]
L[i0[0]:i1[0] + 2] = new
open('budget.py', 'w', encoding='utf-8').write('\n'.join(L))

# COUNTS.txt: the same order and the same words
s = open('counts.py', encoding='utf-8').read()
L = s.split('\n')
k = [i for i, l in enumerate(L) if 'A row that is a set of surfaces (B001, M010; SETS.tsv) is bought whole' in l]
assert len(k) == 1 and 'take is another sound and not a variation' in L[k[0] + 1], k
ind = L[k[0]][:len(L[k[0]]) - len(L[k[0]].lstrip())]
L[k[0]:k[0] + 2] = [
 ind + "w('   Not so a set of surfaces (the rows of SETS.tsv: B001, seven walls; M010, six grounds): it is bought whole in')",
 ind + "w('   the tier of its row. Each take is the only take of its surface, so it is a first take and not a further')",
 ind + "w('   take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM).')",
]
open('counts.py', 'w', encoding='utf-8').write('\n'.join(L))

# the check of the three rows whose hardest point falls at the end of the tell
patch('build.py', [
("        cue['check'] = check_text(L, cue['loop'], is_music)\n",
 "        cue['check'] = check_text(L, cue['loop'], is_music)\n"
 "        if cid in PEAK_AT_TELL_END:\n"
 "            cue['check'] += ('; the hardest point of the sound (%s) falls at 0.9 s +/-0.05, the end of the tell; a take that misses '\n"
 "                             'is moved by trimming or padding its head on the machine, at no credit' % PEAK_AT_TELL_END[cid])\n"),
("\n\ndef check_text(length, loop, music):",
 "\n\n# rows that are one file for a tell and its strike and have a point to place (ruling SND-19 of Project Planner, point 1)\n"
 "PEAK_AT_TELL_END = {'B142': 'the peak of the whine', 'B409': 'the flare', 'B589': 'the wing blow'}\n"
 "\n\ndef check_text(length, loop, music):"),
])
