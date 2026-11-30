# Round 6 faults with their next step: summary

Written Nov 30, 2026 (Mountain Time) by second_pass_assembler. Everything proposed here is the triage helpers' and the lead's PROPOSAL; Brandon chose none of it.

## What was merged

- MEASURED: the eight triage files hold 14 + 13 + 15 + 10 + 23 + 23 + 19 + 18 = 135 lines; `fixes.json` holds 135 rows; no picture appears twice.
- MEASURED: newest landing on origin/main is the ninth, commit fe0717e (fetched; no newer landing). Its LANDED.json shows 163 pictures with a fault, and README section "Faults shown at terminal review" has 163 lines; the two lists hold the same 163 codes.
- MEASURED: all 135 triaged pictures are still shown with a fault in the ninth landing. 163 - 135 = 28 are in none of the eight files: `undiagnosed.json`.
- MEASURED: three triaged rows show a newer take than the one the helper read (AT151-1_m3, AT172-1_m2a, AT173-1_m2a: take 3). AT172-1_m2a also carries a second fault no helper saw (lane centreline 1.048 L from m2's). Flagged STALE in `fixes.json`.
- STATED: every `next`, `why` and `test` comes from the triage files; `route`, `ruled`, `method`, `after`, `needs_ruling`, `flag` and `step` are mine. Where I rewrote `next` to follow a ruling, the helper's words are kept in `next_triage`.
- UNKNOWN: I opened no picture and re-ran no tool. LR226's place test uses a 25 px blur; the helper's numbers used 12 px, so the 11 border rows are not yet measured under the ruled test.

## Counts by group and route

| Group | rescore | code | compose | draw | entry | brandon | Total |
|---|---|---|---|---|---|---|---|
| 1 marks, plates, icon | 2 | 2 | 0 | 6 | 0 | 0 | 10 |
| 2 bodies | 10 | 25 | 0 | 3 | 3 | 1 | 42 |
| 3 strips | 12 | 15 | 0 | 9 | 1 | 0 | 37 |
| 4 screens | 11 | 9 | 23 | 0 | 3 | 0 | 46 |
| All | 35 | 51 | 23 | 18 | 7 | 1 | 135 |

Rows already settled by a ruling: LR223 27, LR226 18, LR228 6, LR225 1; total 52. Rows that wait on a question: 67. Rows that wait on another row first (`after`): 14.

Class in the triage files: A 36, B 21, C 62, D 15, F 1. Class F (one row, AT172-2_m3) is not in the brief's list: a real picture fault beside a test fault.

## The ten most common next steps

1. 23 rows: Compose the screen by code from kit parts on a layout in pt, words set by code (M7); 16 of these are sideways-phone screens laid out again for 393 pt (LR223).
2. 16 rows: Keep the picture; correct the test line or the tool, prove it (M2), measure again.
3. 11 rows: Keep the old body pixel for pixel; cut or draw the one new part alone and paste it by code at the stated size (the eight veterans, the scarab ball, the second slab, the second bell).
4. 10 rows: Paste a ruled button plate by code over the wrong one (Skip on UI59, BACK on Settings and UI82).
5. 8 rows: Change a harmless cue so it has no filled floor shape, closed loop, apex or glow (M6), then make the plate again by code.
6. 8 rows: Border faults: take the LR226 place test (25 px blur, masked, 9 of 255); over it is listed as class 3, not a fault; no new take.
7. 7 rows: Leftover old marks: cover first, else remove all by code with the LR226 mask (old footprint widened 8 px less the body matte).
8. 6 rows: Measure the touch rectangle, not the drawn plate (LR223); the picture stands and the drawn size is written.
9. 6 rows: Lay the card-size lanes or marks by code on the moment (M5), then run the blind sort as the entry says.
10. 5 rows: Draw the Boggart's slab once as a prop cut-out and place it by code at card size (M1).

Next two: 5 rows, Draw bowstrings by code as straight lines between tagged anchors. 5 rows, Kept control under the floor: Keep followed, size written, no fault (LR223).

## Where the eight files contradict each other

1. EN96-1 (Cap-Blight Toadstool). faults_bodies_a: darken the lower rows by code, value x0.70. faults_bodies_c (in its EN140-4 row): stretch the bottom third sideways x1.2, or change the 23 px line. Same picture, two ways.
2. The flyer size line. faults_bodies_a (EN108-1): longest side on screen 2.40 L, torso 0.60 to 0.74 of it. faults_bodies_b (EN113-1, EN114-3): scale the tagged core to 1.60 L and let the span follow, or keep 2.40 L and write the core as 1.25 to 1.40 L. Same test line, two rewrites.
3. Bowstrings by code. faults_bodies_a (EN106-1): a generator edit removes the string, then a pale 3 px line with a 1 px dark edge, tip to tip. faults_bodies_b (EN112-1, EN117-1, EN122-2, EN126-2): erase and draw by code, 1.5 game px wide (about 13 px native), through the draw hand where a hand draws. EN117-1 is the tougher form of EN106-1, so the two must carry one string.
4. The slab. faults_bodies_a wants a new stone drawn alone at 1.5 x 1.0 x 0.4 L for EN99-1; faults_bodies_b copies the slab already on EN126-1 (0.785, in line) or scales by 0.83; faults_strips_a takes AT136-1 take 1 m2's slab as the look. Three sources for one prop.
5. The touch floor. faults_screens_a reads it as drawn frame plus padding and offers a scale by code (1.03 to 1.075); faults_screens_b reads it as plate plus half the gap to its neighbour and asks for a one-pixel tolerance. LR223 settles that the floor is the touch rectangle but not how it is measured.
6. UI58-3, inside faults_screens_a: m1 and m2 keep take 2 and re-set only the help lines; m3 composes all four moments from one template; m5 accepts or scales the row. I routed all four to compose (M7).
7. BACK plate, inside faults_screens_b: upright Settings lifts the 51.5 pt BACK of UI82-1_m1_c take 2; sideways Settings sets a 104 px kit plate. UI82-1_m1_c is itself a fault (captions), so the donor is not a passed picture.
8. UI66. faults_screens_a asks for a new entry for each base picture; LR223 says kept, no fault. The ruling wins; rows rewritten.
9. Border blur. faults_strips_b measured with a 12 px blur; LR226 rules 25 px. The ruling wins; the rows need measuring again.
10. M4 against the triage: EN106-1 and EN109-1 are sent to a third edit after two edits failed. Flagged; question 5 in needs_ruling.md.

## Order the rows force (M3)

EN99-1 before EN99-1_plate1, EN126-1 and AT136-1 m1 to m4. EN96-1 before EN140-4. EN101-1 before EN142-1. EN106-1 before EN117-1. EN108-1 before EN119-1. EN110-1 before EN120-2. EN112-1 before EN122-2. EN100-2 before EN100-1 before AT156-2_m3.

## The 28 not diagnosed

All 28 are new in the ninth landing (none was in the eighth). By tile: UI61-3 1, UI61-4 1, UI63-3 1, UI64-1 1, UI70-3 1, UI70-4 1, UI73-2 1, UI73-3 2, UI73-4 1, UI85-3 2, UI86-1 2, UI86-2 4, UI86-3 6, UI86-4 3, AT96-3 1. 27 are screens; one is a strip copy (AT96-3_m4_c). Listed only, not diagnosed. STATED from SECOND-PASS.md: LR228 names UI86, LR223 names UI61-4, UI63-4, UI64-1 as kept controls, and LR226 covers leftover marks such as AT96-3; whether each of the 28 falls under those rulings is UNKNOWN until someone reads them.

## Files

- `fixes.json`: 135 rows. Keys: pic, tile, group, route, ruled, method, next, class, sure, fault, entry, way, after, needs_ruling, flag, step, take_shown, take_triaged, take_changed_since_triage, device, readme9_line, readme9_fault, fault_text_changed_since_triage, next_triage, saw, checked, why, test, source.
- `undiagnosed.json`: 28 rows.
- `needs_ruling.md`: 13 questions.
- `build.py`: the merge and the routing table (the three STALE flags and `take_changed_since_triage` were added to fixes.json after it ran); `LANDED_fe0717e.json`: the copy used.