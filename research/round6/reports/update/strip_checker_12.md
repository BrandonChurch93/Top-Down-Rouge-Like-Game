# Strip Checker 12 Report (Sheets AT78 to AT85)

Checked Nov 29, 2026, about 4:52 PM Mountain Time. All 24 strips (144 clean 1100x619 moments across AT78-1..AT85-3) and all 10 Round 5 gaps (#93, #94, #144..#151) were inspected against their full cards, reference body sheets (EN4, EN5, EN72..EN77), and Strip Tests plates.

## Counts

- Strips checked: 24 (18 three-moment stronger-form boss strips, 6 fifteen-moment Keep boss strips).
- Pass: 6 strips, AT82-3 and AT83-3 clean; AT84-1, AT84-2, AT85-2 and AT85-3 pass with Class 3 entry-wall floor change.
- Handled by lead ruling (4:49 PM MT Muster Line ruling, no entry here): 3 strips, AT79-2, AT81-2, AT83-2.
- Class 1 strips in entries.jsonl: 12 strips, 16 entries, 24 new pictures in all:
- Moments drawn again: 18 moments across 10 entries (AT78-1 m3 [1]; AT79-1 m1,m2 [2]; AT79-3 m1,m3 [2]; AT80-1 m1,m2,m3 [3]; AT80-3 m3 [1]; AT81-1 m3 [1]; AT81-3 m3 [1]; AT82-2 m3 [1]; AT84-3 m15 [1]; AT85-1 m1,m2,m3,m4,m15 [5]).
- Moments added: 6 moments across 6 entries (AT78-1 new after m1; AT79-1 new after m1; AT80-1 new after m2; AT81-1 new after m1; AT82-1 new after m2; AT83-1 new after m2).
- Class 2 strips in entries.jsonl: 6 strips, 6 by-code Plate entries, 0 pictures (AT78-2, AT78-3, AT80-2 purely Class 2; AT80-3, AT81-3, AT82-1 combined with Class 1).
- Class 3 floor drift (no entry): 7 strips (AT81-1 m2,m3; AT84-1..3 and AT85-1..3).
- Rulings and plan patches needed: 0 (no plan.patch or rulings.md written).
- Gaps settled in gaps.jsonl: 10 (4 plan has it, 3 picture stands, 3 sent back plus #150 sent back under lead's Muster Line ruling).

## What Was Measured and Why Each Decision Was Made

Method (MEASURED): Python (PIL and numpy) measured #CD2449 danger-colour bounding boxes, body-to-mark L ratios against boss scale (1.85 L in `game-plan/BALANCE-feel.md`, STATED, and each card's stated width/length in `game-plan/boss-cards/`), adjacent-moment pixel diffs (`mean` and `p99`), and border drift; all candidate faults were verified on clean 1100x619 moments pulled via `getclean.py`.

### Class 1 Body and Pose Faults

- AT78-1: m3 freezes m2's strike body and bright magma burst (`mean` diff 7.80/255, `p99` 66.0/255, MEASURED) instead of the 0.9 s braking skid; first horizontal run strike is missing before m2's angled run (STATED `ENEMIES-bosses.md` `Card B4`).
- AT79-1: m1 stands the Ember Wyrm flat on the floor with two-way lane arrows instead of climbing out of view with its shadow; m2 crouches on all fours facing SE while lane chevrons point NW (180 deg opposite, MEASURED); first SW-to-NE dive is missing.
- AT79-3: m1 paints three arms on the rider (extra hip arm with an invented small hook) plus strike sparks during the tell; m3 keeps that small hook and freezes the Hellhound's four legs, head and drool identically across m1..m3 (MEASURED). m2 passes all five tests and is kept.
- AT80-1: m1..m3 paint the toadstool crown rust-orange instead of EN74-1's glowing plum crown (STATED `LA7-gloaming-glade.md` `## Briar Boggart`), m2 never turns onto a second lane (`y=372..438` vs `y=347..416`, MEASURED), and the second run is missing. Staged after new EN33-1 and stronger EN74-1 picks.
- AT80-3: m3_t2 stands upright at 360 px (97% of m1's 370 px, MEASURED) instead of the card's flat seated fallen-mushroom Opening pose fanning her face.
- AT81-1: m3_t2 leaves all four wings spread wide (370 px span, gold hindwing eyes exposed, MEASURED) instead of the folded-wing, drooping-antennae S4/S1 Perch; shown strip omits the NW-to-SE first dive (note: clean `AT81-1_m2` take 1 in git already depicts this NW-to-SE dive if slotted after EN75-1 review).
- AT81-3: m3 drops EN75-3's chained second coffer and freezes the water-horse's stride from m1..m2 (MEASURED).
- AT82-1 and AT83-1: existing 3 moments pass body tests, and each adds 1 moment after m2 for the omitted second run/dive (STATED `B4` and `S4`).
- AT82-2: m3 loses EN76-2's inner second sun-disc halo and swaps the sceptre from the far/left hand (m1,m2) to the near/right hand (MEASURED).
- AT84-3: m15 leaves the wooden A-frame 3-keg rack and ground barrel standing bolt upright (`y=325..475`, MEASURED), failing `SHEETS-PLAN.md` line 1696 (`the death's last key has no part that reads as standing`, STATED).
- AT85-1: m1 clips a stone wingtip at top edge `y=0..48` on a shadow-only beat; m2..m4 omit EN5-1's carried masonry block (present in m1's shadow and m5..m7, m9..m14); m15 leaves a sharp airborne winged shadow under empty dust (MEASURED).
- Notes for lead's Muster Line entries: besides the file-lane fault covered by the 4:49 PM MT ruling, AT79-2 m2 dropped its burning 3-bar standard (and parked 6 knights on the NE wall through m3), and AT83-2 m2 dropped its right-hand gilt mace (MEASURED).

### Class 2 Mark Plates (80.0 px per L on Land Floor)

- AT78-2 (m1,m2): 8 short rays (`x<=783`) plus 2 half-length `#CD2449` stubs drawn inside the 2 empty gap slots, firing 9 bolts in m2 (MEASURED vs STATED 10 wall-reaching rays and 2 empty slots).
- AT80-2 (m1,m2): 9 short rays (`5+4`, `x<=965`) and 1 central gap instead of 10 wall-reaching rays and 2 empty slots (MEASURED).
- AT78-3 (m1,m2): 487 px ring vs 270 px boss pair = 1.67 to 2.09 L radius vs 3.5 L card radius (out by 40% to 52%, MEASURED; 7.0 L ring exceeds 1100 px frame).
- AT80-3 (m1,m2): 517 px ring vs 290 px skirts = 1.43 to 1.65 L radius vs 3.5 L (out by 53% to 59%, MEASURED) and 2 white arrowheads instead of 3 fissure marks.
- AT81-3 (m1,m2): 341 px cone reach behind 390 px horse = 1.40 to 1.62 L vs 3.0 L reach (out by 46% to 53%, MEASURED; 3.0 L cone clips left edge).
- AT82-1 (m1,m2): 56 px (`~0.78 L` foreshortened) and 42 px (`~0.55 L`) lanes vs 1.6 L body-wide lane (out by 51% to 65%, MEASURED).

### Class 3 Floor Drift (MEASURED on Round 5 Strip Tests Plates)

- AT81-1: m2 (11.158/255), m3 (12.233/255), Glade flower scatter shifts.
- AT84-1 (m5..m15: 9.312..10.706/255), AT84-2 (m5..m15: 9.810..11.426/255), AT84-3 (m5: 9.081, m15: 9.289/255), AT85-1 (m5..m7,m9..m15: 9.922..11.667/255), AT85-2 (m5: 9.132/255), AT85-3 (m5..m15: 11.942..13.173/255): all caused by `PR12-1` left entry stakes/gate in m1..m4 vs open LA1 floor in m5..m15 (`<= 4/255` within m5..m15).

## Waits for His Pick (Body Follow-ons Not Redrawn for Body Alone)

- Plain/stronger bosses under Round 6 body review (`PACKAGES.md` STATED): AT78-2 (EN56-2/EN72-2), AT78-3 (EN56-3/EN72-3), AT80-2 (EN74-2), AT82-1 m1..m3 (EN76-1), AT82-3 (EN76-3), AT83-3 (EN40-3/EN77-3 ark changing to iron-bound chest). Class 1 entries on AT78-1, AT79-1, AT79-3, AT80-1, AT81-1, AT81-3 and AT82-2 already stage after their Round 6 body picks.

## Moments Whose Card Gives No Fixed Time in Seconds

- W4 Muster Line Strike (AT79-2 m2, AT81-2 m2, AT83-2 m2): `ENEMIES-bosses.md` `Card W4` sets march pace (`at Run`), not a fixed second count.
- Keep 15-moment strips (AT84-1..3, AT85-1..3): `LA1-borderland-keep.md` and `ENEMIES-bosses.md` state Opening (`2.0 s`, or `1.5 s` on Runner AT85-3 m8) and Death (`0.12 s` hitstop + `1.0 s` fall/fade), while Entry (`m1..m4`), idle Rest cycle (`m5..m7`, loop `boss_rest_s` = `0.800 s` in Land 1) and Flinch (`m9..m11`) have no per-pose times on the card (UNKNOWN until the Round 6 animation file). Note: AT80 and AT81 captions printed `Time not supplied`, but `ENEMIES-bosses.md` supplies all `B4, M4, Bo4, S4, R4` times and `LA6` overrides `AT79-1` to `1.0 s` tell / `0.55 s` dive.

## Case Against Judgment Calls

- AT79-3 keeping m2 (PROPOSAL): m2's Hellhound shares the bound silhouette of m1/m3, so redrawing all 3 could vary m1 vs m2; however, m2 itself has two clean arms, exact props and a 2.75 L cone, so redrawing only m1 and m3 saves 1 call while curing the freeze.
- AT82-1 Class 2 Plate (PROPOSAL): the 56 px lane matches the Colossus's boot footprint in perspective, so a viewer might accept it; however, `Card B1` explicitly states `as wide as the body, 1.6 L`, putting 0.78 L outside the one-third rule.
- AT84-3 keeping m2..m7, m9..m11 ground keg (PROPOSAL): `EN4-3` includes a ground keg under the left paw (`LA1` line 832), which AT84-3 carried into Entry 2..4, Rest and Flinch; redrawing 10 extra moments for a portrait carry-over is outweighed by fixing m15's standing keg rack.

## Pages and Files Opened

- Local repo/briefs: `BRIEF6.md`, `PACKAGES.md`, `Dusk Knight - Round 5 decisions, recommendations.md`, `SHEETS-PLAN.md`, `ENEMIES-bosses.md`, `LA1-borderland-keep.md`, `LA6-ashen-citadel.md`, `LA7-gloaming-glade.md`, `LA8-dawnreach-terrace.md`, `round-5/README.md`, `EN4`, `EN5`, `EN72..EN77`, `AT10..AT15`, and all clean moments of `AT78..AT85`. External web pages opened: none needed (cards cite existing URLs; runtime Entry/Flinch pose durations remain UNKNOWN pending `telegraph_practice_judge`).
