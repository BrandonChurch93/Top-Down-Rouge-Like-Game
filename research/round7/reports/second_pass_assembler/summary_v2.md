# Second pass, fixes file version 2: summary

Written Nov 30, 2026, 1:36 AM, Mountain Time, by the second-pass assembler. Built by `build_v2.py` under `lead/DECISIONS-SECOND-PASS.md`. Everything here is the lead's PROPOSAL carried into rows; nothing here is Brandon's approval of a picture. This is the first build with the lead's rulings on the reports written over it (`lead/RULINGS-ON-REPORTS.md`, R1 to R4, dated 1:35 AM MT by the lead; rows in `v2_part_rulings.py`). It is before the merge of the three drafters' `entry_changes.json` and `verdict_changes.json`.

## How to read the file

- `fixes_v2.json` has 269 rows for 267 pictures. `take` and `verdict_now` are the shown take and its verdict at the eleventh landing (`/tmp/LANDED_11.json`); a change of verdict or of shown take is said in `flag` and `next`.
- A picture that is to be made has `take` null and `verdict_now` `not made`; its name is mine and is the lead's to give.
- A row that depends on another keeps its work route (for example `by code`) with the other row in `after`. The route `waits` is used only for the bodies that LR-B9 holds back behind their plain body.
- Rulings are cited by placeholder: LR231 to LR237 (the lead), `LR-B<n>`, `LR-S<n>`, `LR-U<n>` (the drafts' own numbers). M1 to M9 are cited as what they became.
- No row has the route `build check`. A test line that only the running game can show is marked `Build check (LR235)` inside the `test` of its row (10 rows).

## Counts

By group and route (MEASURED by this script on the file):

| group | by code | join | re-test | stands | waits | generator edit | generator new | compose | build check | all |
|---|---|---|---|---|---|---|---|---|---|---|
| bodies | 21 | 1 | 10 | 1 | 7 | 2 | 4 | 0 | 0 | 46 |
| strips | 14 | 0 | 18 | 1 | 0 | 8 | 0 | 0 | 0 | 41 |
| plates and marks | 65 | 0 | 5 | 0 | 0 | 2 | 0 | 0 | 0 | 72 |
| cues | 8 | 0 | 0 | 2 | 0 | 0 | 6 | 0 | 0 | 16 |
| screens | 6 | 0 | 3 | 5 | 0 | 0 | 0 | 80 | 0 | 94 |
| all | 114 | 1 | 36 | 9 | 7 | 12 | 10 | 80 | 0 | 269 |

By wave:

| wave | what it is | rows | bodies | strips | plates and marks | cues | screens |
|---|---|---|---|---|---|---|---|
| 1 | no generator, waits on nothing | 145 | 31 | 29 | 69 | 2 | 14 |
| 2 | generator, waits on nothing | 20 | 6 | 6 | 2 | 6 | 0 |
| 3 | waits on a row of wave 1 or 2 | 13 | 8 | 1 | 0 | 4 | 0 |
| 4 | waits on a row of wave 3 | 11 | 1 | 5 | 1 | 4 | 0 |
| 5 | screens composed next round (leaves the second pass) | 80 | 0 | 0 | 0 | 0 | 80 |

Verdict now: fault 178, not made 9, pass 82. Rows flagged as a verdict change: pass to fault or to work 75; fault to pass 13.

Where the rows come from: 135 from the first file, 46 diagnosed since, 86 more that the decisions file changes or adds (of these 9 are pictures to be made).

## The rows that go to the generator

23 rows. None is a whole screen. No row asks the generator for a size in L, px or percent: code scales and places.

1. **EN106-2** (bodies, generator edit, wave 2). One generator edit on take 2, one change: the dark bars on the feathers are painted as pale silver-grey barring (the card's moon-pale owl, game-plan/ENEMIES-bosses.md line 710). Pass in take 2 and a mask made by code that holds the outline. Must not change: the outline, the size, the pose, the log, the eyes and every colour that is not a dark feather bar. No size in L, px or percent is asked of the generator (LR229 (4)). No gamma lift is used: it does not reach the line.
2. **EN116-1** (bodies, generator edit, wave 2). Code first builds the target outline: take 1's mask with the mantle wings cut back to knee width and swept to one side, run through lord_phase_check.py until it scores 0.60 or less. Then one generator edit of take 1 with that black shape passed in as the outline to fill. One change only: the mantle. Must not change: everything outside the mantle.
3. **EN145-2** (bodies, generator new, wave 2). Size to be confirmed: the sizes named below are the proved ones (heads 0.65 to 0.80 L across) and are not adopted yet (R2). Tried first: the staff lengthened by 0.10, 0.15 and 0.20 L by code so the new head stands clear above the figure, with heads of 0.30 to 0.50 L; the smallest head that reads 0.045 or more with lost_old at most 0.02 is the one written, after the lead has looked at the picture. The generator's part does not change with the size: it paints the head alone and code scales it. Show take 1 now, in place of take 2 (LR-B11). Generator paints the new head alone, as a cut-out on a plain ground, nothing else: a four-armed cross-star standard head, each arm 0.40 L from the centre with a root 0.20 L wide, or 0.35 L with a root 0.30 L (0.20 L arms as the entry asks read 0.000). The palm orb of the plain card stays in the danger colour. Pass in: the Round 5 veteran EN93-2 for its look, and a black mask of the head's outline made by code (LR-B11: outline pass-ins are black masks). No size in L, px or percent is asked of the generator (LR229 (4)): code scales the painted head to the size above and lays it over the old head's end on the untouched Round 5 veteran EN93-2. Must not change: every pixel of EN93-2 outside the replaced head.
4. **EN145-4** (bodies, generator new, wave 2). Size to be confirmed: the sizes named below are the proved ones (heads 0.65 to 0.80 L across) and are not adopted yet (R2). Tried first: the staff lengthened by 0.10, 0.15 and 0.20 L by code so the new head stands clear above the figure, with heads of 0.30 to 0.50 L; the smallest head that reads 0.045 or more with lost_old at most 0.02 is the one written, after the lead has looked at the picture. The generator's part does not change with the size: it paints the head alone and code scales it. Generator paints the new head alone, as a cut-out on a plain ground, nothing else: two stacked crystal crescents, each 0.40 L across, the upper turned against the lower (0.30 L as the entry asks reads 0.013). The ice shards of the Round 5 veteran stay, because the Round 5 picture is kept (LR-B8). Pass in: the Round 5 veteran EN93-4 for its look, and a black mask of the head's outline made by code (LR-B11: outline pass-ins are black masks). No size in L, px or percent is asked of the generator (LR229 (4)): code scales the painted head to the size above and lays it over the old head's end on the untouched Round 5 veteran EN93-4. Must not change: every pixel of EN93-4 outside the replaced head.
5. **EN146-3** (bodies, generator new, wave 2). Size to be confirmed: the sizes named below are the proved ones (heads 0.65 to 0.80 L across) and are not adopted yet (R2). Tried first: the staff lengthened by 0.10, 0.15 and 0.20 L by code so the new head stands clear above the figure, with heads of 0.30 to 0.50 L; the smallest head that reads 0.045 or more with lost_old at most 0.02 is the one written, after the lead has looked at the picture. The generator's part does not change with the size: it paints the head alone and code scales it. Generator paints the new head alone, as a cut-out on a plain ground, nothing else: an eight-point halberd head 0.65 L across with arm roots 0.18 L wide (0.25 L as the entry asks reads 0.000; 0.65 L with 0.12 L roots reads 0.039, inside the tie band). The LR70 gold rim is drawn by code (LR202). Pass in: the Round 5 veteran EN94-3 for its look, and a black mask of the head's outline made by code (LR-B11: outline pass-ins are black masks). No size in L, px or percent is asked of the generator (LR229 (4)): code scales the painted head to the size above and lays it over the old head's end on the untouched Round 5 veteran EN94-3. Must not change: every pixel of EN94-3 outside the replaced head.
6. **EN99-1_slab** (bodies, generator new, wave 2). Generator paints one prop alone, as a cut-out with its shadow: the Boggart's stone slab. Proportions: 1.50 long, 1.00 tall, 0.40 thick; two spirals on one long face; a silver-birch-root grip on one short end, outside the slab's length. Look: the slab of AT136-1 take 1 moment 2, passed in. No size in L, px or percent is asked of the generator: code scales the cut-out to 1.50 by 1.00 by 0.40 L. One prop serves EN99-1, EN126-1 and AT136-1.
7. **AT108-3_m10** (strips, generator edit, wave 2). One generator edit on the Round 5 AT16-3 m12 picture with its marks removed (the markless floor): the gargoyle in this moment's pose on that floor, at the strip's own body size (the strip's Round 5 gargoyle is passed in as the size and look guide). Must not change: the floor painting, the view. Marks are laid by code after. No size in L, px or percent is asked of the generator.
8. **AT108-3_m5** (strips, generator edit, wave 2). One generator edit on the Round 5 AT16-3 m12 picture with its marks removed (the markless floor): the gargoyle in this moment's pose on that floor, at the strip's own body size (the strip's Round 5 gargoyle is passed in as the size and look guide). Must not change: the floor painting, the view. Marks are laid by code after. No size in L, px or percent is asked of the generator.
9. **AT111-1_m5** (strips, generator edit, wave 2). One generator edit of take 1 with the Battering Rammer cut-out (EN3-5) passed in: the helpers are that body, not four-legged beasts. Must not change: floor, view, the lord. Halberd line as reworded: the butt on the ground puts the head above the crest.
10. **AT172-2_m3** (strips, generator edit, wave 2). One generator edit of AT82-2 m1 (Round 5), not a fresh draw: the sceptre in the hand on the right side of the picture, the left hand empty, both halo rings nested, every pink line gone. Must not change: floor, view, body size, everything but the sceptre hand and the halos. Marks are laid by code after.
11. **AT178-3_m3** (strips, generator edit, wave 2). One generator edit of the shown take: the second stone hangs in the air until K5, as the card has it; nothing else. Must not change: floor, view, body, the first stone. Marks are laid by code after.
12. **AT178-3_m4** (strips, generator edit, wave 2). One generator edit of the shown take: the second stone hangs in the air until K5, as the card has it; nothing else. Must not change: floor, view, body, the first stone. Marks are laid by code after.
13. **AT152-3_m2_c** (plates and marks, generator edit, wave 2). One generator edit: paint back the bare stone floor of Round 5 AT152-3 m2 where the old magenta block stands beside the cape, inside a mask over that block only. Code restores every pixel outside the mask and lays the warning cone again at the card's numbers.
14. **AT96-3_m4_c** (plates and marks, generator edit, wave 2). One generator edit: paint back the floor of m4 where the 212 px stub by the glob's shadow and the 138 px strand of the old line stand, inside a mask over those two only. Code restores every pixel outside the mask and lays the disc again by code.
15. **PR15-4** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the dig cue: a neutral tan swirl of flying sand, a loose spiral with no ring edge and no dark eye, no danger colour. One cut-out. Pass in the board PL-PR15 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to the outer arm reaching 1.50 L from the Strider (3.00 L across) (sizes from BALANCE-feel) and lays it on the board.
16. **PR15-5** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the downdraft: a fan of pressed grass and dust, a wedge of 60 degrees. Pass in the board PL-PR15 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to 4.00 L long, 60 degrees (sizes from BALANCE-feel) and lays it on the board.
17. **PR17-2** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the heat wedge: a pale shimmer wedge of heat, no danger colour. Pass in the board PL-PR17 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to a 20 degree wedge reaching the wall (sizes from BALANCE-feel) and lays it on the board.
18. **PR17-5** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the Marshal aura, in its two states: separated segments with the neutral ally pennant (LR162), never one closed ring, no glow on the floor, no hot core line. State 1, a guard inside: the segments are warm amber. State 2, no guard inside: the segments are ash grey (they flicker in the game; the picture shows them grey). Two cut-outs, one for each state; code lays them side by side on the board. The segments and the pennant keep their shape in both states; the colour is what changes in the picture. Pass in the board PL-PR17 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to 6.00 L across (radius 3.00 L) (sizes from BALANCE-feel) and lays it on the board.
19. **PR19-4** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the Horse-Thief shadow: a soft cast shadow, plum-charcoal, with no solid black. Its last 1.00 L is the shadow of the Hob's own head with its two ears, a tone darker than the stretch. Three to five separated silver glints sit on that head's edge and never join into a rim. Neutral, never the danger colour. One cut-out. Pass in the board PL-PR19 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to 3.00 by 1.00 L, the head being the last 1.00 L (sizes from BALANCE-feel) and lays it on the board.
20. **PR20-6** (cues, generator new, wave 2). Generator paints one cue alone, as a cut-out on a plain ground: the Watch hand: one inlaid hand through the centre, wall to wall, no orb and no end glow. Pass in the board PL-PR20 for the land's look. No size in L, px or percent is asked of the generator: code scales the cut-out to 12.00 L long (sizes from BALANCE-feel) and lays it on the board.
21. **EN140-4** (bodies, waits, wave 3, after EN96-1). Waits on EN96-1. Then one generator edit on the passed plain EN96-1: colours only, nothing of shape. After it, code darkens the basket by the same factor as EN96-1.
22. **AT140-2_m2** (strips, generator edit, wave 3, after AT140-2_m1). After AT140-2_m1 carries the 4.80 L lane: one generator edit under M5 on that marked picture: the body at its landing on the end of the lane; body only. Must not change: floor, view, the marks. If it fails twice, the body's matte is moved by code.
23. **AT156-2_m3** (strips, generator edit, wave 4, after EN100-1). After EN100-1 stands: one generator edit with the picked Phase II cut-out (EN100-1) as image 1, held still. Asked: only the m2 floor and shadow under it, and the train lifted so two veil hems show with floor between them. Must not change: the body's outline and size.

Rows that are not on the list now but may join it (31): a by-code step or a re-test comes first, and the generator is asked only if that fails.

- EN144-2 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN144-3 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN145-1 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN145-3 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN145-5 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN144-1 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN144-4 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN145-6 (by code, wave 1): if the part cannot be lifted cleanly from take 2, the part alone is painted
- EN99-1 (by code, wave 3): may need one masked generator edit of the grip if the join shows at 200%
- EN109-1 (by code, wave 1): fallback is one generator edit of four parts if the lift reads as a wash at 200%
- AT116-1_m2 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT116-1_m3 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT100-4_m8 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT151-1_m3 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT162-3_m1 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT162-3_m2 (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT132-2_m1a (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT132-2_m1b (re-test, wave 1): if the re-test fails this row moves to the generator list (edit under M5)
- AT168-1_m1a (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT170-1_m2 (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT170-1_m2a (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT170-1_m3 (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT171-1_m1a (by code, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT171-1_m3 (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT172-1_m2a (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT173-1_m2a (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT175-1_m4 (re-test, wave 1): a fail on the torso line or the tick sends it back as an edit on the Round 5 markless floor (then it joins the generator list)
- AT152-3_m3_c (by code, wave 1): fallback is one masked generator edit if the by-code fill shows at 200%
- AT93-1_m6 (by code, wave 1): fallback is one masked generator edit if the overlay does not cover the painted cone
- AT135-1_m2b (re-test, wave 1): if it fails this row moves to the generator list
- AT140-1_m2b (re-test, wave 1): if it fails this row moves to the generator list

## Rows whose proof is owed

239 of 269 rows have the whole proof owed; 12 are proved in part (the tool or a reading is proved, a dummy, a tick or a run is still owed); 18 are proved (by a helper's run or by a ruling that names the case).

- Screens to be composed (80 rows): owed for every one. The method is proved on the Pause pilot only (STATED by the pilot's notes).
- Proof being run again (1 row): EN101-1. The line is now 36 px in the largest single enclosed region after a 5 by 5 closing, tie band 30 to 42 (R2, R4). What is read so far is all enclosed px: Round 5 EN36-4 reads 0, take 2 reads 92 to 110 (MEASURED, `rulings_drafter_bodies/proof/ring_scan.json`); the reading on the largest region is owed (the bodies drafter runs it).
- Size to be confirmed (3 rows): EN145-2, EN145-4, EN146-3. The proved head sizes are not adopted (R2); the dummies with a lengthened staff are owed.
- The other rows, by group:
  bodies (27): EN96-1, EN99-1_slab, EN99-1, EN126-1, EN100-2, EN102-3, EN104-1, EN108-1, EN113-1, EN114-3, EN109-1, EN110-1, EN110-2, EN112-1, EN126-2, EN116-1, EN117-1, EN120-2, EN122-2, EN140-4, EN142-1, EN119-1, EN122-1, EN127-2, EN129-1, LB10-2, EN136-2
  strips (39): AT116-1_m2, AT116-1_m3, AT100-4_m8, AT151-1_m3, AT162-3_m1, AT162-3_m2, AT132-2_m1a, AT132-2_m1b, AT123-1_m1a, AT123-1_m1b, AT126-1_m1a, AT126-1_m1b, AT133-1_m4, AT136-1_m1, AT136-1_m2, AT136-1_m3, AT136-1_m4, AT168-1_m1a, AT170-1_m2, AT170-1_m2a, AT170-1_m3, AT171-1_m1a, AT171-1_m3, AT172-1_m2a, AT173-1_m2a, AT175-1_m4, AT172-2_m3, AT108-3_m5, AT108-3_m10, AT111-1_m5, AT156-2_m3, AT178-3_m3, AT178-3_m4, AT151-1_m2, AT93-1_m6, AT140-2_m1, AT140-2_m2, AT135-1_m2b, AT140-1_m2b
  plates and marks (72): EN99-1_plate1, AT163-2_m1, AT163-2_m2, AT165-2_m1, AT165-2_m2, AT167-2_m1, AT167-2_m2, AT169-2_m1, AT152-3_m2_c, AT152-3_m3_c, AT96-3_m4_c, AT96-2_plate1, AT169-1_m1_c, AT169-1_m1a_c, AT169-1_m2_c, AT132-1_m3, AT112-2_plate1, AT93-2_m1_c, AT93-2_m2_c, AT93-2_m3_c, AT93-2_m4_c, AT93-2_m5_c, AT122-2_m1_c, AT122-2_m2_c, AT143-3_m2_c, AT108-3_plate1, AT108-3_plate2, AT141-1_plate1, AT151-1_plate1, AT151-3_plate1, AT152-1_plate1, AT152-2_plate1, AT152-3_plate1, AT153-1_plate1, AT157-1_plate1, AT157-2_plate1, AT157-3_plate1, AT157-4_plate1, AT158-1_plate1, AT158-2_plate1, AT158-3_plate1, AT159-1_plate1, AT142-2_plate1, AT143-1_plate1, AT144-1_plate1, AT145-1_plate1, AT145-1_plate2, AT145-2_plate1, AT145-2_plate2, AT145-2_plate3, AT145-2_plate4, AT146-1_plate1, AT146-1_plate2, AT146-1_plate3, AT146-1_plate4, AT146-2_plate1, AT146-2_plate2, AT146-2_plate3, AT146-2_plate4, AT146-2_plate5, AT147-1_plate1, AT147-1_plate2, AT147-1_plate3, AT147-1_plate4, AT148-1_plate1, AT148-2_plate1, AT148-2_plate2, AT148-2_plate3, AT149-1_plate1, AT149-2_plate1, AT150-1_plate1, AT140-2_plate1
  cues (14): PR15-4, PR15-5, PR17-2, PR17-5, PR19-4, PR20-6, PL-PR15, PL-PR15_plate1, PL-PR17, PL-PR17_plate1, PL-PR19, PL-PR19_plate1, PL-PR20, PL-PR20_plate1
  screens (3): UI59-1_m2, UI59-2_m3, UI68-3_m1_c

Proved rows: EN144-2, EN144-3, EN145-1, EN145-3, EN145-5, EN146-4, MO16-1 (stands), UI66-2_m3_c (stands), UI66-3_m2_c (stands), UI66-3_m3_c (stands), UI66-3_m4_c (stands), UI66-3_m5_c (stands), UI86-1_plate2, UI86-2_plate2, UI86-3_plate2, UI86-4_plate2, UI61-3_m1, UI64-1_m3.

Proved in part (what is still owed is said in each row's `proof`): EN144-1, EN144-4, EN145-6, EN146-1, EN146-2, EN100-1, EN106-1, EN106-2, AT175-1_m1, AT111-1_m4, PL-PR21, PL-PR21_plate1.

## What changed against the first file

The 135 pictures of the first file, first-file route against the route now (a picture with two rows is counted on its first row):

| first file | now | pictures | which |
|---|---|---|---|
| by code | by code | 32 | EN144-2, EN144-3, EN145-1, EN145-3, EN145-5, EN96-1, EN99-1_plate1, EN100-2, EN104-1, EN106-1, EN110-1, EN110-2 and 20 more |
| by code | compose | 7 | UI59-3_m2, UI59-3_m4, UI69-3_m1_c, UI69-3_m7_c, UI69-3_m8_c, UI80-3_m3, UI82-1_m2_c |
| by code | waits | 4 | EN126-1, EN120-2, EN122-2, EN140-4 |
| by code | generator new | 3 | EN145-2, EN145-4, EN146-3 |
| by code | re-test | 3 | AT116-1_m2, UI59-1_m2, UI59-2_m3 |
| by code | generator edit | 1 | EN106-2 |
| by code | join | 1 | EN127-2 |
| compose | compose | 23 | UI58-3_m1, UI58-3_m2, UI58-3_m3, UI58-3_m5, UI58-4_m1, UI59-4_m1, UI59-4_m2, UI59-4_m3, UI59-4_m4, UI68-4_m1, UI69-2_m6, UI69-3_m6_c and 11 more |
| entry change | compose | 3 | UI59-3_m1, UI59-3_m3, UI82-1_m1_c |
| entry change | by code | 2 | EN146-4, AT133-1_m4 |
| entry change | waits | 2 | EN117-1, EN142-1 |
| for Brandon | stands | 1 | MO16-1 |
| generator | by code | 12 | EN99-1, EN109-1, AT136-1_m1, AT136-1_m2, AT136-1_m3, AT136-1_m4, PL-PR15, PL-PR15_plate1, PL-PR17, PL-PR17_plate1, PL-PR20, PL-PR20_plate1 |
| generator | generator edit | 3 | EN116-1, AT172-2_m3, AT156-2_m3 |
| generator | re-test | 3 | AT162-3_m1, AT132-2_m1a, AT132-2_m1b |
| re-score | re-test | 21 | EN146-1, EN100-1, EN101-1, EN102-3, EN108-1, EN113-1, EN114-3, EN129-1, LB10-2, AT116-1_m3, AT100-4_m8, AT151-1_m3 and 9 more |
| re-score | stands | 7 | PL-PR21, PL-PR21_plate1, UI66-2_m3_c, UI66-3_m2_c, UI66-3_m3_c, UI66-3_m4_c, UI66-3_m5_c |
| re-score | compose | 6 | UI68-3_m3_c, UI69-3_m2_c, UI69-3_m4_c, UI75-3_m3, UI77-1_m2, UI78-3_m1 |
| re-score | waits | 1 | EN119-1 |

In words:

- Screens: no screen goes back to the generator or is patched by code as a picture. All screen faults are `compose` and leave the second pass (LR231). The five UI66 pictures stand (LR223 (4), LR-U9). The six size-only pictures I had as re-score are `compose` (question 10).
- Veterans: all are made by code on the untouched Round 5 veteran, or have the new head painted alone (EN145-2, EN145-4, EN146-3). Three pictures shown as pass become faults under the v2 tool (EN144-1, EN144-4, EN145-6); two are ties for three blind readers (EN146-1, EN146-2).
- The Boggart's slab is one new prop; EN99-1, its plate, EN126-1 and AT136-1 m1 to m4 are placed by code behind it. In the first file these were generator draws.
- EN109-1 and the cue boards were generator draws; they are by code now (EN109-1 with one fallback edit; the boards after six cut-outs painted alone).
- The entry-change route is gone: Round 6 entries are not edited (LR237). A corrected Change or Test is written on the row.
- MO16-1 is no longer a question for Brandon in this file: LR233 names MO15-1 as the White Hart.
- Strips: the border-line rows are re-tests under LR226 (6) with the two added lines; the place rows are re-tests under LR-S17 at 0.5 L; AT132-2 m1a and m1b were generator edits and are re-tests first. No row asks for the words "not to scale".
- New keys: `take`, `verdict_now`, `proof`, `wave`. Old keys (fault, saw, checked, entry, device and others) are folded into `why` or left in `fixes.json`.

## What the lead's rulings on the reports changed (R1 to R4)

The first build was reported at 1:25 AM MT with eight rows needing a ruling. The lead ruled on all eight (`lead/RULINGS-ON-REPORTS.md`, dated 1:35 AM MT). Rows changed, 23 in all:

- EN146-4 (R2, R4): the second bell is 0.30 L across (dummy reads 0.058, MEASURED). Still by code, wave 1.
- EN101-1 (R2, R4): 5 by 5 closing; line 36 px in the largest single enclosed region; tie band 30 to 42. Still a re-test, wave 1; the proof is being run again.
- EN106-2 (R2, R4): was by code (gamma 0.9), now `generator edit`, wave 2: the dark feather bars painted as pale silver-grey barring, outline held by a mask. Only the log is left out of the camouflage measure; the outer 2 px is not. It joins the generator list.
- EN145-2, EN145-4, EN146-3 (R2): still `generator new`, wave 2, but flagged `size to be confirmed`. The proved head sizes (0.65 to 0.80 L across) are not adopted; a lengthened staff with heads of 0.30 to 0.50 L is tried first. What the generator paints does not depend on the size.
- PR15-4, PR17-5, PR19-4 (R1): the forms are the lead's. PR15-4 is a loose spiral of flying sand with no ring edge and no dark eye. PR19-4 is a soft plum-charcoal shadow whose last 1.00 L is the Hob's head and ears, with separated silver glints. PR17-5 is drawn in two states (amber segments with a guard inside; ash grey when empty): two cut-outs on one row. The boards PL-PR15, PL-PR17, PL-PR19 and their plates say the same (6 rows).
- AT132-1_m3 (R3): the caption is printed again by code as `Recovery 0.6 s`. Which picture name carries it is still UNKNOWN to me.
- UI85-2_m2, UI86-2_m2, UI86-2_m6, UI86-3_m2, UI86-4_m2 (R4): verdict change fault to pass under LR236, as look references. Each tile prints `The HUD here is not the reference (LR236)`. Their compose rows stay (wave 5).
- UI56-1 (R4): this is the row on the HUD's own tile. It existed in the first build; it now carries the Pause fault of the five moments and names each with its size: UI85-2_m2 37.5 by 38.9 pt, UI86-2_m2 and UI86-2_m6 48.1 by 46.0 pt, UI86-3_m2 44.3 by 42.0 pt, UI86-4_m2 33.2 by 36.5 pt (STATED by README and LANDED at the eleventh landing). It is the upright phone's tile; three of the five moments are iPad and one is the sideways phone, and LANDED_11 holds no HUD tile for those shapes.
- UI68-3_m1_c (R4): was `compose` with a question, now `re-test`, wave 1: take 4 is measured under LR-U1 and LR-U5; it stays pass if every control and word is whole and inside the safe box, else it is a fault of shape and becomes a compose row.

Counts moved by these rulings: by code 115 to 114; compose 81 to 80; re-test 35 to 36; generator edit 11 to 12; wave 1 stays 145; wave 2 19 to 20; wave 5 81 to 80; the generator list 22 to 23; fault to pass 8 to 13.

Record steps that ride on wave 5 rows (they are by code and can be done now, but the picture has one fault and so one row): the five HUD-only moments (verdict to pass, the LR236 line on the tile) and every compose row flagged `verdict change: pass to fault` (the fault is written now, the screen is composed next round).

## Rows that need a ruling (0)

None now. The eight of the first build are ruled (section above).

## Anything I could not route, or routed on a guess

Rows flagged `needs check` (20): the route is given, but a fact is UNKNOWN to me and the drafters' files should confirm it.

- Gate at the top (LR-S10), 14 plates of AT151, AT152, AT153, AT157, AT158, AT159: which of them draw a gate-relative mark at the bottom is UNKNOWN. Each row says: mirror if the gate is at the bottom, else no change.
- AT108-3_plate1 and _plate2 (LR-S8): which plate holds which tell is UNKNOWN.
- AT135-1_m2b and AT140-1_m2b: which moment shows the third lunge (3.3 L painted against 2.25 L) is UNKNOWN; m2b is my reading.
- AT132-1_m3 caption (LR-S4, R3): the words are ruled (`Recovery 0.6 s`), but no AT132-1 picture is in LANDED_11, so the picture that carries this caption is UNKNOWN.
- UI56-1 is the only HUD tile in LANDED_11 (upright phone). It carries the Pause fault of all five HUD-only moments (R4), though three are iPad and one is the sideways phone. If the drafters' files name a HUD tile for those shapes, the fault moves there at the merge.

Not routed (no row):

- Other pictures that say Dawnreach (a fault of words under L6): not swept. Only UI70-3 is known.
- Other upright pictures with a control or word above y 60 or outside the safe box (LR-U5 with no exception for the HUD): not swept. Only UI56-1 and UI67-3_m3_c have rows.
- AT93-3 m5 to m8 (LR-S11): no row, because the entry calls the ring a harmless root ring and nothing is laid again.
- AT102-3_plate1 and AT115-1_plate1 (LR-S6): no row; they exist and pass.
- Rulings LR-S3, LR-S21, LR-S22, LR-S26, LR-S27 and LR-B2, LR-B3, LR-B13, LR-U2, LR-U12, LR-U14, LR-U15: I found no picture whose verdict they change beyond the rows above. The drafters' `verdict_changes.json` will add or confirm at the merge.
- R3 adopts a re-test for AT135-2 and a minimum-area rectangle for AT117-3. Neither picture has a row yet; they come with the strips drafter's merge files. The same holds for R2's LR-B13 (plus or minus 1.3 points) and the six wingspan entries of LR-B5.
- The three cards and BALANCE-feel section 6 whose words R1 changes are the lead's to edit; no row here edits them.
- EN100-2: if whole-figure scale does not bring crown and brooch within 4 px, no second way is ruled; the row comes back to the lead.

## Checks

`check_v2.py` output is in `check_v2_output.txt`:

```
rows: 269
PASS  1. every row has exactly the 13 keys
PASS  2. route is one of the nine
PASS  3. group is one of the five
PASS  4. every pic is in /tmp/LANDED_11.json, or its flag says why not (9 rows are pictures to be made: EN99-1_slab, AT132-1_m3, AT140-2_plate1, PR15-4, PR15-5, PR17-2, PR17-5, PR19-4, PR20-6)
PASS  5. take and verdict_now equal the shown take in LANDED_11
PASS  6. no row waits on a row that is not there
PASS  7. a row that waits is in a later wave than the row it waits on; waves 3 and 4 name a row
PASS  8. wave 1 holds no generator route; wave 2 holds only generator routes; wave 5 is compose and only compose
PASS  9. no empty next, test or why
PASS  10. no empty proof
PASS  11. no picture has two rows unless every such row says "two faults" in flag (pictures with two rows: UI61-3_m1, UI64-1_m3)
PASS  12. every why cites a ruling (LR number, LR-B, LR-S, LR-U) or a question of the decisions file
PASS  13. all 135 rows of the first file are here
PASS  14. all 46 pictures diagnosed since are here (46 found in the three files)
PASS  15. no screen fault goes to the generator as a whole screen
PASS  16. a row whose verdict_now is pass says why it is here (verdict change, tie, needs ruling, re-test of a shown pass)
PASS  17. the words "not to scale" are never asked for

needs ruling: []
needs check : ['AT132-1_m3', 'AT108-3_plate1', 'AT108-3_plate2', 'AT151-1_plate1', 'AT151-3_plate1', 'AT152-1_plate1', 'AT152-2_plate1', 'AT152-3_plate1', 'AT153-1_plate1', 'AT157-1_plate1', 'AT157-2_plate1', 'AT157-3_plate1', 'AT157-4_plate1', 'AT158-1_plate1', 'AT158-2_plate1', 'AT158-3_plate1', 'AT159-1_plate1', 'AT135-1_m2b', 'AT140-1_m2b', 'UI56-1']
FAILS: 0
```
