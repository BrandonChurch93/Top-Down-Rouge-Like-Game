# verdicts_last3.py: the verdicts of the fourth reading (sound_coverage_checker, on the writer's rebuild after the rulings
# SND-17 to SND-19 of Project Planner; SOUND.md sha256 78f14baa..., copied 1:29 PM MT, Dec 2, 2026, in last3/).
# id -> (verdict, words). read.py uses a verdict of this file only when the row's text is the text of last3/cues.tsv and
# the build's SOUND.md names the four rows in 5.4 (`B142, B185, B409, B589`).
V4 = {
'D149': ('ok', 'Now one held note that swells and stops suddenly, many voices, no chord: as ruled (SND-19 point 2). Mended.'),
'A018': ('ok', 'Now `Three pebbles`: a count the ear can check (SND-19 point 3). Mended.'),
'R025': ('ok', 'The moment now says it plays also when `Skip` lands on the card at rest, and that the skipped sounds fade in about 80 ms (SND-19 point 5; SCREENS-run.md lines 633 and 677 at 5cf695e2). The description is as it was.'),
'B185': ('ok', 'One scream from the tell into the strike; the moment now says it is the sound of the strike as well. Stands under the exception of 5.4 (SND-19 point 1).'),
'B142': ('ok', 'One whine from the tell (0.9 s) into the strike (0.6 s), 1.5 s in all; the check now places the peak at 0.9 s within 0.05 s. Stands under the exception of 5.4 (SND-19 point 1).'),
'B409': ('ok', 'One blaze from the tell (0.9 s) into the strike (0.3 s), 1.2 s in all; the check now places the flare at 0.9 s within 0.05 s. Stands under the exception of 5.4 (SND-19 point 1).'),
'B589': ('ok', 'One screech from the tell (0.9 s) into the strike; the check now places the wing blow at 0.9 s within 0.05 s. Stands under the exception of 5.4 (SND-19 point 1).'),
}
