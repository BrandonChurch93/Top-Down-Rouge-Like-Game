#!/usr/bin/env python3
"""patch_1450.py: ruling SND-27 of Project Planner (2:45 PM). Run once after patch_1440.py.
Five mends of words, so that this file says no less than the Music Plan as he got it. No list, no script result and no
figure changes. The patch reads MUSIC-PLAN.md and the plan at commit 5cf695e2 to check the words it cites."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
MP = open(os.path.join(HERE, 'MUSIC-PLAN.md'), encoding='utf-8').read()
PLAN = '/tmp/plan_5cf695e2/game-plan/'
ros = open(PLAN + 'ENEMIES-rosters.md', encoding='utf-8').read().split('\n')
eli = open(PLAN + 'ENEMIES-elites.md', encoding='utf-8').read().split('\n')
R1 = 'Every regular enemy gains a tougher tier starting on level 6 of its land'
E1 = 'Starting on Level 6 of each land, named elites appear in veteran trim'
assert ros[22].startswith('- Tougher tier from level 6') and R1 in ros[22]
assert eli[23].startswith('- **Level 6 veteran trim') and E1 in eli[23]
VET = sum(1 for l in eli if l.startswith('- **Veteran trim from Level 6'))
CELLS = ['2 minutes or more, loops', '2 to 3 minutes, loops', '3 minutes or more']
rows = {m.group(1): m.group(2) for m in re.finditer(r'\n\| (\d+) \| [^|]+ \| ([^|]+) \|', MP)}
assert [rows['1'], rows['3'], rows['4']] == CELLS, rows
for q in ('The win and loss pieces keep playing while the screen is up', 'No singing, with or without words.',
          'A second track for each land that takes over from level 6, when the veteran elites arrive',
          'a lord track of 3 minutes plays through once', '**It starts at once.**', '**It holds its energy.**',
          '**It can repeat.**', '**Room for the sound effects.**'):
    assert q in MP, q

def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('SOUND.frame.md', [
# 1, line 189 (5.6)
("the screen's sound and the stinger are the same piece, listed once, with the music (section 7).\n",
 "the screen's sound and the stinger are the same piece, listed once, with the music (section 7). "
 "After the stinger the screen's own piece plays and keeps playing while the screen is up, S024 on Victory and S026 on Defeat (section 7); "
 "he was told so (the Music Plan: `The win and loss pieces keep playing while the screen is up`).\n"),
# 2, line 1675
("- No track holds a horn, a spoken word or a choir with words (5.6).\n",
 "- What this list asks of every track (PROPOSAL): no horn, no spoken word and no singing, with or without words (5.6; the Music Plan: `No singing, with or without words.`). "
 "What he supplies is used as it is (`kit/06-ASSETS.md`, `Music and sounds`).\n"),
# 3a, line 1641
("(not in this list; eight rows are added if he picks them)", "(not in this list and no row is added; what the build does with one is said below)"),
# 3b, line 1661
("| no row (eight rows are added if he picks them) |", "| no row; plays in levels 6 to 10 of its land if he supplies it (below) |"),
# 3c, a new bullet after line 1669
("the status says which, and music never holds a gate.\n",
 "the status says which, and music never holds a gate.\n"
 "- PROPOSAL of Project Planner (Dec 2, 2026), following the Music Plan (`A second track for each land that takes over from level 6, when the veteran elites arrive`): "
 "if he supplies a second track for a land, it plays in levels 6 to 10 of that land and the land's first track plays in levels 1 to 5; the boss track and the lord track play as before. "
 "STATED for the level: the tougher tier of every regular and the veteran trim of every named elite start on level 6 of a land "
 "(`ENEMIES-rosters.md`, line 23, the bullet `Tougher tier from level 6`: `" + R1 + "`; "
 "`ENEMIES-elites.md`, line 24, the bullet `Level 6 veteran trim`: `" + E1 + "`, and the %d lines `Veteran trim from Level 6` under it). "
 "The file is named in `sound.musicFiles` under the land's row with the words second track. A land with one track plays it in all ten levels.\n" % VET),
# 4, line 1670
("no tolling bell and no chime tune (4.1, point 6); 2 minutes at least for a land and longer is better;",
 "no tolling bell and no chime tune (4.1, point 6); it starts at once; it holds its energy; it can repeat; 2 minutes at least for a land and longer is better;"),
("or a shorter one that can repeat; one composer or one pack where he can;",
 "or a shorter one that can repeat; it leaves room for the sound effects; one composer or one pack where he can;"),
# 5, line 1672
("A supplied track is used at its own length. The lengths in the table are",
 "A supplied track is used at its own length. STATED (`MUSIC-PLAN.md`, the table `The 13 tracks`): what he was asked for is longer than the generated line: "
 "`%s` for the menu, `%s` for the boss and `%s` for the lord, so a supplied lord track of that length plays through once. The lengths in the table are" % tuple(CELLS)),
])
patch('lay.py', [("'rulings/SND-26.received.txt',", "'rulings/SND-26.received.txt', 'rulings/SND-27.received.txt',")])
patch('notes.py', [
("checked by the patch against the document and `cues.tsv`.",
 "checked by the patch against the document and `cues.tsv`. "
 "Ruling SND-27 of Project Planner, 2:45 PM (`patch_1450.py`; the mail is whole in `rulings/SND-27.received.txt`): five mends of words that bring this file up to what he was told in the Music Plan "
 "(the Victory and Defeat pieces keep playing; what the list asks of a track; what the build does with a second track for a land; the four more things to check; the lengths he was asked for). "
 "No list, no script result and no figure changed. `point9.py` is the reading of the Music Plan against `music.tsv` and `cues.tsv` for the tempos; it is kept in the writer's folder."),
])
print('patch_1450: veteran trim lines counted:', VET)
