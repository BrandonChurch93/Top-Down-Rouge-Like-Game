#!/usr/bin/env python3
"""patch_1300.py: ruling SND-15 of Project Planner (12:52 and 12:53 PM) and the numbers checker's points 1 to 3
of 12:55 PM on build b1a4ab11. Run once; kept for the record.
1. A set of surfaces is bought whole in the tier of its row (B001 in must, M010 in could): the sentence in 5.2, 9.3,
   BUDGET.txt and COUNTS.txt. The build already does it.
2. COUNTS.txt: cues that continue a cue of the Nov 27 list are counted among the sound effects alone; the stingers apart.
3. 5.2: the 24 rows of the music list are 18 tracks and 6 stingers.
4. B185 is the one named exception to the tell rule; 11.2 point 13 is closed."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
SET = "A row that is a set of surfaces (B001, M010; `SETS.tsv`) is bought whole in the tier of its row, since each take is another sound and not a variation (ruling of Project Planner, Dec 2, 12:52 PM)"
patch('SOUND.frame.md', [
("A rare sound has 1. The two rows with more takes are sets of surfaces (below). MEASURED among the {{= n(C['sfx_cues']) }} sound effects (the {{= len(music) }} music tracks, one take each, are rows of `cues.tsv` too and are not counted here):",
 "A rare sound has 1. The two rows with more takes are sets of surfaces (below). " + SET + ": the seven walls of B001 are bought in `must` and the six grounds of M010 in `could`. MEASURED among the {{= n(C['sfx_cues']) }} sound effects (the {{= len(music) }} rows of the music list, {{= C['music_tracks'] }} tracks and {{= C['stingers'] }} stingers, one take each, are rows of `cues.tsv` too and are not counted here):"),
("- The share is corrected from the first batch Brandon hears.",
 "- " + SET + ". So the figures of 9.5 count all seven takes of B001 in `must`; for every other `must` sound, takes 4 and up are bought in `should` (5.2).\n- The share is corrected from the first batch Brandon hears."),
("This scream (1.2 s on a tell of 0.9 s) is longer than its tell, against the tell rule of 5.4, because the card puts the scream pose at the start of the band; put to Project Planner. UNKNOWN whether the Great Roc's band should have a sound of its own; the card (`boss-cards/LA4-scorched-wastes.md`, line 124) names none.",
 "Closed for the Great Roc by ruling of Project Planner (Dec 2, 12:53 PM): B185 stays at its length (1.2 s on a tell of 0.9 s) as the one named exception to the tell rule of 5.4. The card puts the scream pose at the start of the band (STATED, `boss-cards/LA4-scorched-wastes.md`, line 124: `piercing scream pose as the 3 L shockwave band starts`), so the scream starts on the tell, carries over the start of the band, and is the sound of the strike as well. The card names no other sound for the band (its `Sounds needed`, line 134); none is added and no credit. The takeoff sound B183 follows when the band has finished."),
("It need not fill the tell, and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the strike.",
 "It need not fill the tell, and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the strike. One row is the named exception: the Great Roc's scream B185 (11.2 point 13)."),
])
patch('budget.py', [
("    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')\n",
 "    w('   A row that is a set of surfaces (B001, M010; SETS.tsv) is bought whole in the tier of its row, since each')\n"
 "    w('   take is another sound and not a variation (ruling of Project Planner, Dec 2, 12:52 PM).')\n"
 "    w('   Takes are counted here in the tier in which a take is bought: takes 4 and up of a must cue are bought')\n"),
])
patch('counts.py', [
("    js['from_old_list'] = len([c for c in cues if c['old_cue'].strip()])\n",
 "    js['from_old_list'] = len([c for c in cues if c['old_cue'].strip() and c['id'] not in music_ids])\n"
 "    js['from_old_list_music'] = len([c for c in cues if c['old_cue'].strip() and c['id'] in music_ids])\n"),
("    w('   bought (takes 4 and up of a must cue are bought in should). Both are right.')\n",
 "    w('   bought (takes 4 and up of a must cue are bought in should). Both are right.')\n"
 "    w('   A row that is a set of surfaces (B001, M010; SETS.tsv) is bought whole in the tier of its row, since each')\n"
 "    w('   take is another sound and not a variation (ruling of Project Planner, Dec 2, 12:52 PM).')\n"
 "    w('   Rows of the music list that continue a cue of the Nov 27 list, not counted above: %d.' % js['from_old_list_music'])\n"),
])
patch('src/words.txt', [
("B185 | when | * | warning (tell) of S3; the scream carries on over the start of the 3 L band, the strike | the coverage checker, 12:31 PM, fault 21: the card has the scream pose as the band starts",
 "B185 | when | * | warning (tell) of S3; the scream starts on the tell, carries on over the start of the 3 L band and is the sound of the strike as well | the coverage checker, 12:31 PM, fault 21, and the ruling of Project Planner, 12:53 PM: the card has the scream pose as the band starts"),
])
s = open('notes.py', encoding='utf-8').read()
k = [l for l in s.split('\n') if 'three readings of the writer (each a PROPOSAL, his to overrule)' in l]
assert len(k) == 1
num = k[0].split('.')[0]
new = (num + ". After the ruling of 12:40 PM the writer put three readings and one exception to Project Planner; all four are ruled (SND-15, 12:52 and 12:53 PM) and stand: "
       "a row that is a set of surfaces (B001, M010; `SETS.tsv`) is bought whole in the tier of its row, since each take is another sound and not a variation; "
       "the reserve of a number between two tiers is the share of 9.3 (a quarter of the credits of the calls bought); "
       "the heading of 6.12; and the Great Roc's scream (B185, 1.2 s on a tell of 0.9 s) is the one named exception to the tell rule (`SOUND.md` 11.2 point 13). "
       "Still a PROPOSAL of the writer alone: a stinger shorter than the 3 s that generated music must have (S019) is priced at 3 s and cut.")
open('notes.py', 'w', encoding='utf-8').write(s.replace(k[0], new))
