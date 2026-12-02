# verdicts_last2.py: the verdicts of the third reading (sound_coverage_checker, on the writer's build after the lead's
# ruling of 12:40 PM; SOUND.md sha256 b1a4ab11..., copied 12:50 PM MT, Dec 2, 2026, in last2/). id -> (verdict, words).
# read.py uses a verdict of this file only when the row's text is the text of last2/cues.tsv and the build's SOUND.md holds
# the table of rule 6 as read then (`the flash of Radiant Glory`). A row read then, changed since the reading before and
# not named here, is `ok`.
V3 = {
'X024': ('ok', 'The row is as it was; the table of rule 6 now names it `the flash of Radiant Glory`. Mended.'),
'D149': ('reword', 'The lead ruled `many voices on one held note` (12:40 PM). The row has no chord (one note at a time), but it is not one held note: the voices `step it up four times`, five pitches in 1.3 s, about a quarter of a second each. Hold: one held note that swells and stops suddenly; or the lead says a stepped note is within the ruling, and then two steps, not four, in 1.3 s.'),
'D156': ('ok', 'Many voices on one low note, a silence, then the note one step higher: no chord. Two notes one after the other; within the ruling as I read it, the lead may hold otherwise.'),
'D142': ('ok', 'Many voices hold one low note: as ruled.'), 'D160': ('ok', 'Many bass voices on one short held note: as ruled.'), 'D076': ('ok', 'One low sustained tone: as ruled.'),
}
