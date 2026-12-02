#!/usr/bin/env python3
"""patch_1420.py: ruling SND-25 of Project Planner (2:19 PM), after Brandon's words of the afternoon of Dec 2, 2026
(research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt). Run once after patch_1355.py. Words only:
A. the test first: the first batch is the test he asked for;
B. the music is supplied by him: 0 credits, no music is generated; 9.4 is a record of the line he did not choose;
C. which tracks: the list put to him, where his files stand, what plays where he supplies no file, what to look for;
D. music under Pause (5.6);
E. 11.3, Still his.
No row of cues.tsv, ORDER.tsv or music.tsv changes, and no number. render.py reads his new words for its check of quotes."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
HIS = open(os.path.join(HERE, '..', 'lead', 'mail', 'p196', 'HIS-DEC2-AFTERNOON.txt'), encoding='utf-8').read()
Q2 = "Of course I'd want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget"
Q3 = "I'll be supplying royalty, free music that is completely allowed for this product"
Q5 = ("Again, the music will be supplied by me probably before we start the chat. I'll go through the royalty, free music and pick out some tracks. "
      "Go ahead and brainstorm. How many different tracks we should have and what the vibes of those track should be. Feel free to research other games get inspiration.")
Q5B = "I'll go through the royalty, free music and pick out some tracks."
for q in (Q2, Q3, Q5, Q5B):
    assert q in HIS, q[:40]
assert ('"' + Q3 + '"') in HIS and ('"' + Q5 + '"') in HIS and (Q2 + '"') in HIS
FILE = '`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`'
DEC = 'decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated'
N3 = "{{= n(B['first_batch']['number']) }}"

def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('SOUND.frame.md', [
# ---- section 2: the quotes (A, B), inside the lines that stand
('propose a budget." [11 labs = ElevenLabs; affects = effects]\n',
 'propose a budget." [11 labs = ElevenLabs; affects = effects] '
 'HIS, Dec 2, 2026, 2:00 PM MT (dictated; ' + FILE + ', message 2, its last sentence; the pushed plan does not hold his words of that afternoon, that file keeps them): "' + Q2 + '" '
 '[the reading of Project Planner: tokens = ElevenLabs credits; side effects = sound effects; he states no number]\n'),
('HIS, Nov 27, 2026, on music: "I can use royalty, free music"\n',
 'HIS, Nov 27, 2026, on music: "I can use royalty, free music" '
 'HIS, Dec 2, 2026, 2:03 PM MT (' + FILE + ', message 3): "' + Q3 + '" '
 'HIS, Dec 2, 2026, 2:07 PM MT (the same file, message 5, its second paragraph): "' + Q5 + '" '
 '[the reading of Project Planner: the music of the game is supplied by him; none is generated]\n'),
# ---- section 2, Still his (A, B)
("1. The number. Section 9 proposes one and shows the arithmetic. Until he states a number for this game, nothing is generated.\n",
 "1. The number. Section 9 proposes one and shows the arithmetic. Until he states a number for this game, nothing is generated. "
 "First the number for the test he asked for (the first batch; the first number proposed for it is " + N3 + " credits, a PROPOSAL of Project Planner), then, after he has listened, the number for the rest.\n"),
("2. The music: generated with ElevenLabs inside the budget, or supplied by him at zero credits (section 7).\n",
 "2. The picks of the music tracks (section 7). The source of the music is no longer open: " + DEC + ".\n"),
# ---- section 3 (A, B)
("- The proposed budget is two lines, and you can say yes to one without the other (PROPOSAL; the numbers are yours to set):\n",
 "- The proposed budget is two lines. Line 1 is a PROPOSAL and its number is yours to set; line 2 is decided by you:\n"),
("- Before any credit is spent, three things are yours to say: the number (or none); the music, supplied or generated; and whose ElevenLabs account makes the sound, on which plan.",
 "- Before any credit is spent, two things are yours to say: the number (or none), first for the test; and whose ElevenLabs account makes the sound, on which plan. The music is decided: you supply it, and none is generated."),
("- A first number for the first batch alone (PROPOSAL of Project Planner; yours to take or leave): ",
 "- The test first (HIS, Dec 2, 2026, 2:00 PM MT; section 2): the first batch is the test you asked for; the first number proposed for it is " + N3 + " credits; nothing more is made until you have listened and state the next number. "
 "A first number for the first batch alone (PROPOSAL of Project Planner; yours to take or leave): "),
# ---- 5.6 (D, B)
("read Dec 2, 2026).\n- PROPOSAL: Victory and Defeat are one stinger each:",
 "read Dec 2, 2026).\n"
 "- PROPOSAL of Partner (Dec 2, 2026), taken by Project Planner; the plan was silent: while the Pause panel is open the music turns down and stays on. The drop is 6 dB, the value under the level-up hand, and the value is tried at the first listening stop (10.4). "
 "The map already holds the rule of play (`coverage.tsv`, the row `Music change: Pause, and the app in the background`): `Code lowers and dulls the music on Pause`. The dulling is a PROPOSAL of the land reader and is tried at the same stop.\n"
 "- PROPOSAL: Victory and Defeat are one stinger each:"),
("supplied with the tracks, or cut on the machine from the head or the end of a track at no credit, or generated with the music if Brandon chooses that.",
 "supplied with his tracks, or cut on the build machine from the head or the end of a track at no credit. The third way, generated with the music, fell away when he decided to supply the music (Dec 2, 2026)."),
# ---- 9.4 (B)
("- Supplied by Brandon (the recommendation): 0 credits.\n", "- Supplied by Brandon (decided by him on Dec 2, 2026): 0 credits. No music is generated.\n"),
("- Generated, one take of every track: ", "- Not chosen, a record: generated, one take of every track: "),
("Supplied with the tracks, or cut from them on the machine: 0 credits. Generated with the music at the same rate, one take each:",
 "Supplied with his tracks, or cut from them on the build machine: 0 credits. The third way fell away with the generated music, and its figures are a record: generated with the music at the same rate, one take each:"),
("Two limits on generated music that are not credits (both STATED,", "Two limits on generated music that are not credits, part of the same record (both STATED,"),
# ---- 9.5 (B)
("If the music is generated too, the number is {{=", "The music is supplied and adds 0 (decided by him on Dec 2, 2026). For the record, had it been generated too, the number would have been {{="),
# ---- 9.7 (B)
("5. The real charge for a minute of music on his plan.\n", "5. The real charge for a minute of music on his plan. It is no longer needed: no music is generated (decided by him on Dec 2, 2026).\n"),
# ---- 10.1 (A, B)
("His number, his words and the date are written in one file, and the generating script refuses to run without it.\n",
 "His number, his words and the date are written in one file, and the generating script refuses to run without it. "
 "The first batch is the test he asked for (HIS, Dec 2, 2026, 2:00 PM MT; section 2); the first number proposed for it is " + N3 + " credits (PROPOSAL of Project Planner); nothing more is made until he has listened and states the next number.\n"),
("allowed to reach sound effects only (and music only if he keeps the music line),", "allowed to reach sound effects only (not music: none is generated, decided by him on Dec 2, 2026),"),
# ---- 11.3 (E)
("1. The number for line 1, effects and ambience; or none.\n",
 "1. The number for the test (the first batch; the first number proposed for it is " + N3 + " credits), and after he has listened the number for the rest of line 1, effects and ambience; or none.\n"),
("2. The music: supplied or generated; if generated, one take or two. With it, where the stingers come from: supplied with the tracks, cut from them, or generated.\n",
 "2. The picks of the music tracks (section 7). The source of the music is no longer here: " + DEC + ". The stingers come with his tracks or are cut from them.\n"),
])

# ---- by line, where the anchor is a whole line
L = open('SOUND.frame.md', encoding='utf-8').read().split('\n')
def line_starting(a):
    k = [i for i, l in enumerate(L) if l.startswith(a)]
    assert len(k) == 1, (a, len(k))
    return k[0]
# section 3, line 2 (B)
i = line_starting("  - Line 2, music: the recommendation is that you supply it, at 0 credits")
L[i] = ("  - Line 2, music: decided by you on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: \"" + Q3 + "\"; section 2). "
        "You pick the tracks; the list that was put to you is in section 7. For the record only, the line you did not choose: {{= n(B['music_one_take_rounded']) }} credits for one take of every track, {{= n(B['music_two_takes_rounded']) }} for two (9.4). "
        "The {{= C['stingers'] }} stingers come with your tracks or are cut from them on the build machine at no credit.")
# 9.4, first sentence (B)
i = line_starting("MEASURED (computed by `budget.py` at {{= n(F['music_credits_per_minute']['value']) }} credits a minute")
L[i] = ("A record of the line he did not choose: the music is " + DEC + ", and the arithmetic below is kept so that the choice can be read. " + L[i])
# section 7 (B, C)
i = line_starting("- PROPOSAL, the recommendation: Brandon supplies the music at 0 credits")
L[i] = ("- Decided by him on Dec 2, 2026: supplied, 0 credits, no music is generated (HIS, Dec 2, 2026, 2:03 PM MT: \"" + Q3 + "\"; section 2). "
        "PROPOSAL: all of it from one composer or one pack, so that the eight lands sound like one game. The generated line is kept in 9.4 as a record of what he did not choose. The two sources are not mixed.")
new = [
 ("- Which tracks: he picks them himself (HIS, Dec 2, 2026, 2:07 PM MT: \"" + Q5B + "\"; section 2). PROPOSAL: a list was put to him on Dec 2, 2026 by Partner with Project Planner (the Music Plan): 13 places, "
  "which are this file's {{= B['music_by_tier']['must']['tracks'] }} `must` tracks with the Victory screen (S024) and the Defeat screen (S026), and six extras in this order: the Dawn Archon (S021), "
  "a second track for each land from level 6 (not in this list; eight rows are added if he picks them), the ending (S032), the credits (S033), the World Map (S028), the Store (S029). "
  "The first six to find: home, land 1, boss, lord, Victory, Defeat."),
 ("- PROPOSAL of Project Planner: his files are named to the build by an addendum of Project Planner and stand in `sound.musicFiles` of the config. "
  "This list keeps its {{= C['music_tracks'] }} rows; the tiers of the table are for the generated line and are not changed."),
 ("- What plays where he supplies no file (PROPOSAL of Project Planner): the World Map, the Store and the credits play the home track (S027 already says `every menu that has no track of its own`); "
  "the Dawn Archon's fight plays the lord track (S020); the ending plays the Victory piece (S024) once. A place of the 13 with no file yet is silent, the status says which, and music never holds a gate."),
 ("- What he was told to look for, so that the Builder knows what to expect of a supplied file (PROPOSAL, the Music Plan): instrumental only; no horn call (5.6); no tolling bell and no chime tune (4.1, point 6); "
  "2 minutes at least for a land and longer is better; Victory and Defeat as a calm piece of 1 minute or more, or a shorter one that can repeat; one composer or one pack where he can."),
]
L[i + 1:i + 1] = new
open('SOUND.frame.md', 'w', encoding='utf-8').write('\n'.join(L))

patch('SOUND.frame.md', [
("- The list below is the same for both routes. A supplied track is used at its own length. The lengths in the table are for the generated line only (PROPOSAL):",
 "- The list below names the places of the music. A supplied track is used at its own length. The lengths in the table are for the generated line only, a record now (PROPOSAL):"),
("- Beside the music question, for the store film (STATED,", "- Beside the music, for the store film (STATED,"),
("They are supplied with the tracks, cut from them on the machine, or generated with them (9.4), and they follow Music volume.",
 "They are supplied with his tracks or cut on the build machine from the head or the end of a track (5.6); the third way, generated, fell away with the generated music (9.4). They follow Music volume."),
])

# ---- render.py: the check of quotes reads his words of the afternoon too
patch('render.py', [
("    his += planmd\n",
 "    his += planmd\n"
 "    # his words of the afternoon of Dec 2, 2026, which PLAN.md at 5cf695e2 does not hold (ruling SND-25 of Project Planner)\n"
 "    his += open(os.path.join(R7, 'lead', 'mail', 'p196', 'HIS-DEC2-AFTERNOON.txt'), encoding='utf-8').read()\n"),
])

# ---- BUDGET.txt: the words of the music line, inside the lines that stand
patch('budget.py', [
("    w('5. Music (its own line, so that it can be struck)')",
 "    w('5. Music (decided by Brandon on Dec 2, 2026: supplied, 0 credits, no music is generated; what follows is a record of the line he did not choose)')"),
("supplied by Brandon (the recommendation, a PROPOSAL): 0 credits;", "supplied by Brandon (decided by him on Dec 2, 2026): 0 credits;"),
("    w('      generated with the music, one take each: %d credits; two takes: %d (not in the track figures above)' %",
 "    w('      not chosen, a record: generated with the music, one take each: %d credits; two takes: %d (not in the track figures above)' %"),
("    w('   The music columns are added only if the music is generated; supplied music adds 0.')",
 "    w('   The music columns are a record: the music is supplied (decided by Brandon on Dec 2, 2026) and adds 0.')"),
("    w('      supplied by Brandon (recommended):       0 credits')", "    w('      supplied by Brandon (decided by him on Dec 2, 2026): 0 credits; the two lines below are a record')"),
])

patch('notes.py', [
("- Line 2, music: supplied, 0; generated,", "- Line 2, music: supplied, 0 (decided by Brandon on Dec 2, 2026; no music is generated); not chosen, a record: generated,"),
("The test is `cut_test.py` and its print is `CUT-TEST.txt`.",
 "The test is `cut_test.py` and its print is `CUT-TEST.txt`. "
 "Ruling SND-25 of Project Planner, 2:19 PM (`patch_1420.py`; the mail is whole in `rulings/SND-25.received.txt`), after Brandon's words of that afternoon (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`): "
 "the first batch is the test he asked for; the music is supplied by him and none is generated, so 9.4 is a record; section 7 names the list of tracks that was put to him; 5.6 has the music under Pause. "
 "Words only: no row of `cues.tsv`, `ORDER.tsv` or `music.tsv` and no number changed. `render.py` reads his new words for its check of quotes."),
])
patch('lay.py', [
("'rulings/SND-23.received.txt',", "'rulings/SND-23.received.txt', 'rulings/SND-25.received.txt',"),
])

# ---- two more places that spoke of music as still to be generated (B)
patch('SOUND.frame.md', [
("which file formats the API gives, and how many minutes of music can be generated in a month.\n",
 "which file formats the API gives, and how many minutes of music could be generated in a month (a record now: no music is generated).\n"),
])
patch('budget.py', [
("each number is Brandon\\'s to set, and he can say yes to one line without the other)')",
 "the number of line 1 is Brandon\\'s to set; line 2 is decided by him)')"),
])
