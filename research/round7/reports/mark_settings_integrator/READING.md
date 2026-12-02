# READING of /root/mark_settings_integrator

`game-plan/GAME-PLAN-settings.md`, the danger marks. 19 edits, one file, 305 lines before and 373 after (17 edits and 367 lines at the first pass, 18 and 372 after the lead's answer A19, 19 and 373 after A19a; see `After A19` below). Lines below are the new file's unless `base` stands before them.

## (a) Every instruction of my rulings and what became of it

Points and settings that speak of paint, and where each stands:

| Ruling, point | What it says of paint | Where it stands now |
|---|---|---|
| LR333 point 2 | the hit tests the card's shape | E05 (116), E07 (131), E11 (144) |
| LR333 point 3 | the painted footprint, `mark_paint_outset_L` 0.47 L | E07 (130, the definition); named in E05 (116), E08 (142), E11 (144) |
| LR333 point 4 | a hit only with the pivot 0.15 L inside the painted edge | E07 (131). Its last sentence (`ClearancePad` not under 0.125 L, a check line) is `BALANCE-feel.md`'s: not applied here |
| LR333 point 5 | the front on the footprint, to its rim; danger art fills it | E06 (117), E07 (132) |
| LR333 point 6 | the Bolt's band 1.16 L, the beam inside as the track | E11 (144), E13 (152) |
| LR333 point 8 | which shape a test uses | E07 (137), E12 (146, contrast), E14 (184, the 12 px) |
| LR333 point 9 | what is not grown | E07 (136), E08 (142, the cue's own silhouette) |
| LR333 point 10 | hit and dodge moments in pictures | E07 (138) |
| LR333 point 11 | the overlay | E16 (228), E17 (372, Section 7) |
| LR333 points 1, 7, 12 | ground plane, the shot's lift, the gaps | Not paint of a mark. Not applied here (`BALANCE-feel.md`; 12 is changed by LR458 and LR471). E15 names `shot_flight_height_L` only as the place of the shot's settings |
| LR464 (1) | track whole from the first frame, faint then lit | E13 (152). Its start value 0.35 is overtaken by LR464 (9) and is not written |
| LR464 (3) | fronts by shape, `cone_front_inset_L` 0.17 L | E07 (133; the other families 134 and what a front is painted in 135, both from A19 point 8) |
| LR464 (4) points 1 to 8 | overlap: whole marks, order, wash cap, `mark_overlap_paint`, `mark_overlap_wash_cap`, `mark_draw_order` | E13 (161 to 169). Point 7's retired names and the first BD4 are history: not written |
| LR464 (4), reading 3 (`RULING-BOARDS-5.md` line 34) | one paint on every device, the dark line keeps its width | E13 (163, 168). It stands under the heading of BD4, so it is cited as LR464 (4), not (5) |
| LR464 (7) | the lit stretch's dark surround, `bolt_lit_surround = on` | E13 (154); its first looks E16 (231) |
| LR464 (9) points 1, 5, 6 | `bolt_track_ghost_strength` by land; the check; widen before recolour | E13 (153), E16 (230, 231) |
| LR464 (2), (5), (6), (8); (9) points 2, 3, 4, 7 | Brandon's pictures; BD6's withdrawn table; reasons | Not applied: no setting, or history |
| LR465 (1) point 2 | each front keeps its share of the way | E06 (117), E07 (133). The other points of M1 repeat LR333 and LR464; LR465 (2) to (5) rule reference pictures |
| LR466 | reference pictures laid by code | No game setting. Cited once, in E05 (116), by A19 point 7 |
| LR467 (1) points 1 to 5, (2), (5) | who gets a ground mark | E04 (109), short, without the lists of cards, which are `ENEMIES-behaviours.md`'s |
| LR467 (9) point 7 | the lit stretch read as the clock | E16 (231) |
| LR467 (3), (4), (6), (7), (8), (10); (9) points 1 to 6 | budget, calls, helpers, pictures, wording of other files | Not applied here: other files (regulars, sheets plan) |
| LR471 (2) point 2 and its setting line | what a preview is, `mark_state` | E13 (175). Points 1 and 3 to 6 are the way-out rule: other files |
| LR471 (2a) points 1 to 4 | the dashes, the three settings | E13 (176 to 180); its closing paragraph E16 (233) |
| LR471 (14) points 4, 7 | `mark_state` has a row in `BALANCE.md`; the sheet check | The row is feel_integrator's (FOR-OTHERS); the check E16 (233) |
| LR473 | the keepers are four: elite, giant, boss, lord | E04 (109) |
| LR474 (8) point 2 | Highlight doubles the shot's dark rim to 0.062 L; rim and bright line follow the palette | E03 (44), E02 (43), E15 (199) |
| LR474 (8) points 3, 6, 8 | tail in the core colour; the shadow over marks; a keeper's shot keeps its line | E02 (43), E09 (142), E15 (199) |
| LR474 (8) point 7 | `vfx_brightness_pct` and `graphics_quality` never dim a shot | E01 (34). The `graphics_quality` row (base 41) is not mine: FOR-OTHERS |
| LR474 (8) points 1, 4, 5 and the fallback steps | the shot's sizes | `BALANCE-feel.md`. Not applied here |
| LR477 (1) | `bolt_lit_surround_L` 0.025 L; `cone_arc_surround_L` 0.031 L | E13 (154), E10 (142, now `front_surround_L`, one setting for every front, A19 point 4). No Bolt in the neutral palette: already true (118, the neutral colours are for cues that do not hurt), nothing added |
| LR477 (2), (3), (4) | different times; ties, `bolt_tie_paint = grouped`; a wall | E13 (156, 157, 155); the exception also at 163 |
| LR458, LR475, LR476 | ways out, sheet QV, painting back | Nothing of paint in this file |

Settings: each is defined once, at the line given, and named once more in the list at line 111 (names only).

| Setting | Value | Defined at |
|---|---|---|
| `mark_paint_outset_L` | 0.47 L (owner `BALANCE-feel.md`) | 130 |
| `cone_front_inset_L` | 0.17 L, start value | 133 |
| `front_surround_L` (first named `cone_arc_surround_L`, LR477 (1)) | 0.031 L, never under 2 px | 142 |
| `bolt_track_ghost_strength` | 0.50; 0.65 on LA5 | 153 |
| `bolt_lit_surround`, `bolt_lit_surround_L` | on; 0.025 L | 154 |
| `bolt_tie_paint` | grouped | 157 |
| `mark_draw_order` | soonest_on_top | 164 |
| `mark_overlap_paint`, `mark_overlap_wash_cap` | stacked; 2 | 165 |
| `mark_state` | live or preview | 175 |
| `mark_preview_dash_L`, `mark_preview_gap_L` | 0.30 L; 0.20 L | 177 |
| `mark_preview_close_s` | 0.15 s | 180 |
| `regular_mark_min_travel_L`, `ground_mark_for_regular` | 2.0 L; none (owner `ENEMIES-behaviours.md`) | 109 |
| `shot_rim_dark_L` | named only, with Highlight's 0.062 L (owner `BALANCE-feel.md`) | 44 |

Not touched: the Reduce Motion row `Danger mark interior motion` (base 101). No ruling speaks of it and it stays true of a grown mark. A19 point 11 gives the preview's closing a Reduce Motion form in Section 3 (180). A19a then gave the closing its own row, directly after this one (102, E19); this row itself is as it was

## (b) Sentences I worded myself, in full

Everything else in the edits is the ruling's sentence, with a setting name or a citation set in, or the lead's sentence from A19, copied letter for letter (listed under `After A19`).

1. E01: `enemy shots in flight (LR474 (8) point 7),` set into the row.
2. E02: `and the coded lines and tail of an enemy shot in flight (LR474 (8) points 2 and 3)` set into the row.
3. E03: `and doubles the dark rim of an enemy shot in flight to 0.062 L (`shot_rim_dark_L`, owned by `BALANCE-feel.md`; LR474 (8) point 2).`
4. E04: `Who gets a ground mark is owned by `ENEMIES-behaviours.md` (`Show the area first`); this section owns how a mark is painted.`
5. E04, joined from LR467 (1) points 3 and 4 and (2): `A regular enemy's close strike, which starts at the body and reaches less than 2.0 L, and a regular enemy's shot before release have no ground mark: the wind-up is the warning, with the same painted wind-up keys, the same tell length and the same wind-up sound, and the shot is seen in flight.`
6. E04, LR467 (5) with the lord added by LR473: `Each such card keeps its mark shape as the mark when an elite, a giant, a boss or a lord uses the move; for a regular the field is `ground_mark_for_regular = none`.`
7. E04: `This is LR467 (1), (2) and (5) with LR473. LR467 follows Brandon's words of about 2:15 PM MT, Nov 30, 2026, which `PLAN.md` holds whole; the sentences above are Project Planner's reading of them, not his words.`
8. E04: `The paint settings of this section are the painter's and the build's. A player cannot change them, so they are no rows of the master settings table. Each has its value once, where its rule stands below:` (the thirteen names) `Named here and owned elsewhere: `mark_paint_outset_L` and the settings of a shot in flight (`BALANCE-feel.md`), `regular_mark_min_travel_L` and `ground_mark_for_regular` (`ENEMIES-behaviours.md`).`
9. E05: `Every damaging tell that has a ground mark` for `Every damaging tell` (the words on the mark family after it are A19 point 7's); `The footprint is the painted footprint: the card's shape grown outward by `mark_paint_outset_L` (`The painted footprint` below; LR333 point 3).`; `, grown as that subsection says.`; `The paint lies outside the card's shape by design and never moves the hit, which tests the card's shape (LR333 point 2). The edge never moves with the timer.`
10. E06: `It is drawn on the painted footprint, to its rim: each front keeps its share of the way, with the card's length replaced by the painted footprint's, and arrives at release (LR333 point 5, LR465 (1) point 2; each shape's front is in `The painted footprint` below).`
11. E07, the head: `PROPOSAL of Project Planner (LR333; the fronts LR464 (3)). MEASURED for it on a ladder sheet read by three fresh readers: with the rider's ground pivot 12 px inside a mark's drawn edge 100% of answers (48 of 48) say hurt, and the hit rule starts to hurt with the pivot 30.8 px outside the card's shape, where 94% of answers say safe. The fronts were judged by Project Planner's eye on Board A2, built by code. The in-engine look is `UNKNOWN` until the running build (LR90).`
12. E07, small words: the bullet heads (but for the three bullets on fronts, which are A19's); `The setting's owner is `BALANCE-feel.md`.`; `with one exception: the Bolt's track (`The Bolt's track` below)`; `and the contrast screen of `Paint dimensions and checks``; `moving preview` for the ruling's `preview`, so that it is not read as the dashed preview of LR471 (2).
13. E08: `from the outline of the painted footprint as laid on the screen (LR333 point 3; a cue that is not grown takes them from its authored silhouette;`
14. E09: none now. My clause on the shot's tail is inside the lead's sentence of A19 point 5, which replaces the whole of it.
15. E10: none now. My sentence on the Cone's arc is replaced by the lead's paragraph of A19 point 4.
16. E11: `A Bolt line's footprint is the path swept by the shot's disk, grown the same way: a 0.22 L line becomes a band 1.16 L across, painted as any mark is (LR333 point 6). The card's narrow beam, the 0.22 L Bolt track, is about 21.2 px across (...) and stays inside the band as the shot's track (`The Bolt's track` below). Do not widen the hitbox or add glow outside the painted footprint; the warning is grown by `mark_paint_outset_L` and by nothing else (LR333 points 2 and 3).`
17. E12 and E14: `no paint outside the painted footprint (LR333 point 8)`; `, measured from the painted footprint where a mark is grown (LR333 point 8)`.
18. E13, the Bolt's head: `PROPOSAL of Project Planner (LR333 point 6; LR464 (1), (7) and (9); LR477 (1) to (4)), judged by eye on boards built by code: Board C2 (four ways of painting the track), Board C5 (the lit stretch, on six lands, at one to one and at half size) and Board C6 (the faint stretch at the first frame, on eight lands, at half size for the phone). The in-engine look is `UNKNOWN` until the running build (LR90).`
19. E13: `Inside the Bolt's band the card's narrow beam is painted as the shot's track, in the palette's `Bright interior motion` colour.` (the ruling says `the paint's pale colour`); `The tip carries the Bolt's clock.` (the two sentences after it are A19 point 10's); `Its strength is `bolt_track_ghost_strength`, a start value for each land:`; `in the palette's `Dark outer rim` colour` (the ruling says `the palette's rim colour`).
20. E13: `Why (MEASURED by the builder on Board C5; the ratios computed by Project Planner from the builder's zone means): without the surround the lit stretch stands 1.17:1 to 1.31:1 against the faint stretch on the pale lands LA4, LA5 and LA8, and with it the lit stretch stands 9.67:1 against the surround on every land measured.`
21. E13, the overlap's head: `PROPOSAL of Project Planner (LR464 (4)), ruled after three blind readings of scenes painted by code. In the third, 24 fresh seats read four scenes at half size (the stand-in for the phones and the iPad) and at full size (the stand-in for the computer), and the paint below was called easiest in 35 of 48 votes. The readers are helper models looking at still pictures, not people playing, so the in-engine look is `UNKNOWN` until the running build (LR90).`
22. E13: `Why two (MEASURED by Project Planner's arithmetic on the builder's numbers):`; `It is one paint on every device, with no setting by device (LR464 (4)).`
23. E13, the preview's head: `PROPOSAL of Project Planner (LR471 (2) and (2a)). The sizes are start values, judged before the build on the sheet of R6 First Light (`ENEMIES-lords.md`) and on the second lane of S4 Cross Swoop (`ENEMIES-bosses.md`). Whether the dashes read cleanly is `UNKNOWN` until it is drawn.`
24. E13: `A live mark is painted as everything above says. A preview is the later mark of an attack in two beats:`
25. E15, whole, put together from LR474 (8) points 2, 3, 6 and 8: `PROPOSAL of Project Planner (LR474 (8)). An enemy shot in flight takes its colours from the same palette: laid by code round the painted missile, a dark rim in `Dark outer rim` outside and a bright line in `Bright interior motion` just inside it, and a tail in `Core stroke`; the painted missile itself carries no danger colour. Its shadow is drawn over floor and ground marks. An elite's, giant's, boss's or lord's shot wears the same look and keeps its line. The sizes, the order of drawing and every other setting of a shot in flight are owned by `BALANCE-feel.md`, beside `shot_flight_height_L`.`
26. E16: the heading `Paint checks for the first build (`UNKNOWN` until played)`; `PROPOSAL of Project Planner. Each is a look by eye in the running build (LR90); `check_settings.py` tests none of them.`; `Marks that overlap: looked at on a phone at arm's length and on a computer at the desk (LR464 (4)).`; `The preview, before the build, on a sheet: on the sheet of R6 and on the second lane of S4, whether the dashes read at the phone's size. If they do not, Project Planner changes the start values (LR471 (2a)).`
27. E17: `How the painted footprint, the Bolt's track and marks that overlap read in play, and the overlay of LR333 point 11: the paint checks for the first build at the end of Section 3.`

## (c) What does not fit, and what a builder still cannot paint from the section

As sent before A19, kept as the record. All thirteen are answered by A19 (`After A19` below); line numbers in this part are those of the first pass.

1. The task's point 5 says of overlap `the wash does not stack`. The rulings say the opposite: the wash stacks once and stops at two (LR464 (4) point 3, held by reading 3). I wrote the rulings, as the task's own line tells me to.
2. LR474 (8) point 2 says the shot's rim doubles `as a mark's does`. The file's Highlight row widens a mark's dark rim by +1.0 pt (6 px to 9 px), which is not a doubling. I wrote the shot's 0.062 L and left the mark's row as it is.
3. `bolt_track_ghost_strength` has a value and no unit: no ruling says what 0.50 is a share of (opacity of the bright colour over the wash, or a step in lightness). A builder must ask.
4. The cone's surround. The file said a front is backed with `up to 3 px` of dark paint `where a bright floor hides` it. LR477 (1) gives the cone's arc a surround of 0.031 L with no condition. I set the two side by side; whether the cone's surround is on every floor, and whether other fronts (a lane's band, ticks) ever get one, is not ruled.
5. `Core stroke` was `kept only for a card's inside markings`. LR474 (8) point 3 paints the shot's tail in it. I added the tail to that sentence (E09); the ruling does not name the line.
6. Two names for one thing: `bolt_lit_surround = on` (LR464 (7)) and `bolt_lit_surround_L` 0.025 L (LR477 (1)). Both are in, as ruled.
7. Line 115 still says `FX6 or FX8 footprint` and line 139 still names `research/round6/tools/mark_paint.py`. `RULING-M5b.md` R2 b calls FX6 and FX8 records, with FX11 and FX12 showing the look, and LR477 names `mark_paint7_bd7.py` the tool of record. No ruling of mine tells this file to change either name, so I left them.
8. Fronts are ruled for Cone, Lane and Disk only (LR464 (3)). A ring with a hole, a strip, a box (Clamp) and ticks have no front rule on the grown footprint beyond `to its rim`.
9. `From the apex` of a Cone: the card's apex or the grown outline's rounded back is not said. A hole or safe wedge narrower than twice 0.47 L closes when shrunk; what is painted then is not ruled.
10. The Bolt: the shape of the lit tip (round or square), and whether the band has any front besides the lit track, are not ruled.
11. The preview: how the run of dashes is fitted to a side (stretch the dash or the gap), where a preview stands in `mark_draw_order` against a live mark's lines and fronts, how the dashes close in 0.15 s, and what Reduce Motion does to that closing.
12. Highlight on: whether the Bolt's surround, the cone's surround and the preview's dashes widen with the 9 px edge is not ruled.
13. The new settings are not rows of the master settings table. They are not player options, and `check_settings.py` counts that table (32 rows, 31 active). They stand in the section's prose with one list of names (line 110).

## (d) Every UNKNOWN and every outside line an edit leans on

- `2:15 PM MT` (E04, the one leftover of `numbers_check.txt`): the name under which `PLAN.md` will hold Brandon's words, from `TASK-plan_record_integrator.md` line 31. `RULING-MARKS-WHO.md` gives only the first clock reading after his message, 2:17 PM MT. Until plan_record_integrator's edit lands, `PLAN.md` does not hold those words.
- `ENEMIES-behaviours.md`, `Show the area first`, with `regular_mark_min_travel_L` and `ground_mark_for_regular` (regulars_integrator); `mark_paint_outset_L`, `shot_rim_dark_L` and `shot_flight_height_L` in `BALANCE-feel.md` and the `mark_state` row in `BALANCE.md` (feel_integrator). The section points at them; they exist only when those edits land.
- UNKNOWN until the running build (LR90): every look in the section, and the seven checks at lines 228 to 234. UNKNOWN until drawn: whether the preview's dashes read (LR471 (2)).
- `check_settings.py` printed the same before and after, to the letter, again after A19 and A19a (`check_settings_before.txt`, `check_settings_after.txt`): `OVERALL: ALL CHECKS PASSED`. Run plain from a copy it stops on base and work alike, because the copies hold no pictures; `run_check_settings.py` feeds it the eight land pictures from git and changes nothing else. `check_feel.py` (art files missing in the copy) and `check_text.py` (line 528, `BESTIARY`) fail on base and work with the same output. All results: `checks.txt`.

## After A19 (the lead's answer of 7:24 PM MT, `integrate2/LEAD-ANSWERS.md` lines 276 to 312; small rulings N9 to N14, `integrate2/NEW-SMALL-RULINGS.md` lines 37 to 78)

Every sentence A19 gives in backticks stands in the file once, letter for letter (checked by script against the lead's file). Each fitted the line it was meant for; none was bent. The N rulings carry no LR number: the sentences are marked `PROPOSAL of Project Planner, Nov 30, 2026`, as A19 words them.

| A19 point (answers c) | What changed | Edit, new line |
|---|---|---|
| typo | `LR333 point 3). A shape's` has its space | E05 (116) |
| 3 (c3, N9) | where the boards and their code are; the strength is an opacity in a plain blend on sRGB values; the check `The blend` | E13 (150, 153), E16 (229) |
| 4 (c4, N10) | `front_surround_L` 0.031 L, one setting for every front, on every floor; in the list of names too | E10 (142), E04 (111) |
| 5 (c5, N11 point 1) | the `Core stroke` sentence corrected: band and fill at 0.82 strength, ticks are pale lines | E09 (142); its `old` now starts at the words `and` and `Core stroke`, as A19 says |
| 7 (c7) | `footprint of its mark family`, `FX6` and `FX8` records, `FX11` and `FX12` show the look (LR466). The tool's name at 142 stays | E05 (116) |
| 8 (c8, c9, N11) | the bullet on fronts is three bullets | E07 (133, 134, 135) |
| 9 (c9, N12 point 1) | an opening narrower than 0.94 L is painted closed | E07 (130) |
| 10 (c10, N12 point 2) | the lit stretch is the Bolt's only front; the track's ends are round | E13 (152) |
| 11 (c11, N13) | new bullet `Fitting`; `Over a live mark` is now `Order`; `Turning live` replaced, with Reduce Motion; one more sentence on the sheet | E13 (178, 179, 180), E16 (233) |
| 12 (c12, N14) | with Highlight the dashes take the edge's width and the two surrounds keep theirs; the check `Highlight on` | E18 (144; a new edit, base line 125, a later sentence than E11's in the same paragraph), E16 (234) |
| 1, 2, 6, 13 (c1, c2, c6, c13) | nothing to change in the plan | none |

A19a (the lead's answer of 7:34 PM MT, the same file, lines 316 to 320): Section 2 is headed `Exact list of what Reduce Motion changes` and did not name the preview's closing. One more edit, E19: a new row `A preview mark turning live`, directly after the row `Danger mark interior motion` (101), is line 102. Its words are the lead's, letter for letter. Its `old` is the end of row 101, which is mine; nothing is taken from the next row. Every line from 102 on moved down one, and the line numbers of this file are the numbers after A19a (part c keeps the first pass numbers).

`numbers_check.txt` after A19a: 198 tokens in 19 edits, 197 found, the same one leftover (`2:15 PM MT`, part d). The numbers of the A19 sentences are found in A19 and in N9 to N14, the spans added for E04, E05, E07, E09, E10, E13, E16, E18 and E19.

## Lines that moved (for writers who cite this file by line)

After A19 and A19a. Base 1 to 101 keep their numbers (34, 43 and 44 are changed in place). Base 102 to 107 are now 103 to 108; 108 to 110 are 113 to 115; 111 and 112 are 116 and 117; 113 to 120 are 118 to 125; 121 to 126 are 140 to 145; 127 is 146; 128 to 130 are 181 to 183; 131 is 184; 132 to 144 are 185 to 197; 145 to 167 are 200 to 222; 168 to 304 are 235 to 371 (add 67); 305 is 373.

New lines with no base line: 102 (the Reduce Motion row of the preview), 109 to 112 (who gets a mark, the list of names), 126 to 139 (`The painted footprint`), 147 to 180 (`The Bolt's track`, `Marks that overlap`, `A mark shown as a preview`), 198 and 199 (the shot's pointer), 223 to 234 (`Paint checks for the first build`), 372 (Section 7's pointer).

New places since the first pass (first pass line, then the line now):
- The new row of A19a is 102. The first pass lines 102 to 131 are 103 to 132.
- The bullet on fronts, 132, is three bullets, 133 to 135. All below it are down three: `Paint dimensions and checks` 137 to 142 is 140 to 145, `The Bolt's track` 145 to 154 is 148 to 157, `Marks that overlap` 156 to 166 is 159 to 169, `A mark shown as a preview` 168 to 174 is 171 to 177.
- The new bullet `Fitting` is 178. `Over a live mark`, 175, is `Order`, 179. `Turning live`, 176, is 180.
- From there add 4: 177 to 223 are 181 to 227, and the overlay, 224, is 228.
- The new bullet `The blend` is 229. The checks 225 to 228 are 230 to 233. The new bullet `Highlight on` is 234.
- From there add 6: 229 to 365 are 235 to 371, 366 is 372, 367 is 373.
- Changed in place since the first pass: 111 (the list of names), 116, 130, 142, 144, 150, 152, 153 and 233 (numbers now).
