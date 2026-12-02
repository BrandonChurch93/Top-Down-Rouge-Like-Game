# verdicts_last.py: the verdicts of the second reading (sound_coverage_checker, on the writer's last build,
# SOUND.md sha256 deb56c73..., copied 12:22 PM MT, Dec 2, 2026). id -> (verdict, words).
# read.py uses a verdict of this file for a row only when (a) the row's text is the text read at the second pass
# (same hash as in last/cues.tsv) and (b) the build's SOUND.md holds rule 6 as read then (`No other sound of the list is a bell`).
# A row read at the second pass and not named here, whose text differs from the first pass, is `ok`.
V2 = {
'M010': ('ok', 'Mended: each of the six takes has its own words in `SETS.tsv` (read: 6 rows). The row still has 6 takes against `up to 5` of 5.2; 5.2 names it as a set of surfaces.'),
'B001': ('tier', 'Words mended: each of the seven takes has its own words in `SETS.tsv` (read: 7 rows). Tier `should` for the entry of a boss or giant at 3.0 s stays with the lead.'),
'P008': ('ok', 'Mended: a small cow horn, no `war horn`.'), 'L004': ('ok', 'Mended: no bell, leans on nothing.'), 'L003': ('ok', 'Mended: a mailed fist on a shield boss, no bell.'),
'U013': ('ok', 'Mended.'), 'U015': ('ok', 'Mended.'), 'R019': ('ok', 'Mended: the sound is given in its own words.'), 'W005': ('ok', 'Mended.'), 'W033': ('ok', 'Mended.'), 'W062': ('ok', 'Mended.'), 'W072': ('ok', 'Mended.'),
'U006': ('ok', 'Mended: a far oak door, no war drum.'), 'E005': ('ok', 'Mended: no cry.'), 'A021': ('ok', 'Mended: two glops.'), 'A063': ('ok', 'Mended: the banner flutters evenly, no single event.'),
'X007': ('reword', 'The event is out and the loop is 4 s: mended. Form only: a space stands before a comma (`crackle , mid-high`). Hold: `crackle, mid-high`.'),
'X009': ('reword', 'The event is out and the loop is 4 s: mended. Form only: a space stands before a comma (`deep crackle , low`). Hold: `deep crackle, low`.'),
'M001': ('ok', 'Mended: 4 s, even from start to end.'), 'M002': ('ok', 'Mended: 4 s.'), 'M003': ('ok', 'Mended: 4 s.'),
'W051': ('ok', 'Mended: a rubbed bronze bowl, warm, mid pitch. (The flag `loop with a single event` on this row is a false flag of my script: `one ... note` is the held note.)'),
'W006': ('ok', 'Mended: no bell.'), 'R027': ('ok', 'Mended: a rubbed bronze bowl, no bell.'), 'S008': ('ok', 'Mended: no bells in the track.'), 'S032': ('ok', 'Mended: no horn.'),
'S030': ('reword', 'The horn is out: mended. `one soft bell stroke` stays, and rule 6 of 4.1 now says `No other sound of the list is a bell`. Hold: the bell out (a plucked harp note), or the stinger named in the table.'),
'S011': ('reword', 'As at the first pass, a light fault: rule 4 has the war horn as `one steady note`; this one `ends by sagging in pitch` with `a wet rattle`. Hold: steady, then a short fall at the very end.'),
'S015': ('reword', 'As at the first pass: rule 4 gives `a note that wavers or rises` to the small horns; this war horn `ends by bending slightly upward` and is blown `softly`. Hold: one low long steady note, smooth and too sweet, ends with a short natural fall.'),
'E081': ('ok', 'Mended: 1.15 s.'), 'E082': ('ok', 'Mended: 0.7 s.'), 'E083': ('ok', 'Mended: 0.7 s.'), 'E084': ('ok', 'Mended: 0.7 s.'), 'E085': ('ok', 'Mended: 0.7 s.'),
'A011': ('ok', 'Mended: plays while the rider is near the drawn prop.'), 'A022': ('ok', 'Mended.'), 'A024': ('ok', 'Mended.'), 'A028': ('ok', 'Mended.'), 'A029': ('ok', 'Mended: at the ring lock.'),
'B570': ('ok', 'Mended: the thud at the strike; the crack at the tell is the new row B706.'), 'B150': ('ok', 'Mended: the open note is out.'),
'B540': ('reword', 'Form: the ending stands twice (`no voice, no music. No voice, no music.`). Hold: one ending. The same in 11 more rows of group B (flags.tsv).'),
'B660': ('reword', 'plays_when says `one pouch and five coins`, sounds_like says `One small leather pouch and three coins`. Hold: five coins in both (or the count the card gives).'),
'W036': ('ok', 'The row is as it was; the table of rule 6 now holds the Doom Bell (`a large dark bronze bell`), so the bell stands in the order. Whether the order holds by ear is UNKNOWN until the listening stop.'),
'R024': ('ok', 'The row is as it was; the table of rule 6 now holds the evolution bell (`the only bell that swells`). A struck bell whose note swells is a hard thing to ask of a generator: to be tried at the listening stop.'),
'X024': ('reword', 'The row is as it was; the table of rule 6 now holds its bell, but under the name `the Storm Crown\'s flash`, a name that stands in no file of game-plan/. The row and the plan (GAME-PLAN-systems.md line 334) say `Radiant Glory`. Hold: `Radiant Glory` in the table.'),
}
