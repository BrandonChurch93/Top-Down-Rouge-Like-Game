# faults_strips_b: 18 terminal pictures of Group 3 (attack strips)

Written Nov 30, 2026, about 12:10 AM MT. All 18 lines of the slice were done; none in depth beyond what is below.
Per-picture rows: `faults.jsonl` (same folder). Side-by-side pictures I looked at: `pairs_1.jpg` to `pairs_6.jpg` (left the reference, right the take shown), `zoom_1.jpg`, `zoom_2.jpg` (the lane leftovers at 200%, counted pixels in cyan), `extra.jpg` (AT175-1_m1 take 2 and m1r take 2; AT82-2 m1 beside AT172-2_m3; the top of AT175-1_m4), `at169_guards.jpg`.

## Counts by class

| Class | Count | Pictures |
|---|---|---|
| C, the way was wrong | 8 | AT163-2_m1, AT163-2_m2, AT165-2_m1, AT165-2_m2, AT167-2_m1, AT167-2_m2, AT169-2_m1 (the join stopped short of the body); AT175-1_m1 (a passing replacement, m1r take 2, already exists) |
| A, the test is wrong | 7 | AT170-1_m2, AT170-1_m2a, AT170-1_m3, AT171-1_m1a, AT171-1_m3, AT172-1_m2a, AT173-1_m2a |
| B, a hair | 2 | AT168-1_m1a (3.9% over), AT175-1_m4 (4.6% over) |
| F, one sharper take | 1 | AT172-2_m3 (sceptre in the other hand) |
| D, E | 0 | |

## The two causes that account for 17 of 18

### Cause 1: the lane was left under the body (7 pictures)

- MEASURED by eye on all 7 (`pairs_1.jpg` to `pairs_3.jpg`, `zoom_1.jpg`, `zoom_2.jpg`): the floor away from the body is clean and joins with no seam. A block of the old lane is still under and beside the body: a dull red box, usually with its bright edge line. It shows at reduced size, not only at 200%.
- MEASURED: the danger-window count understates it. `danger_check.py` counts pixels within dE 20 of #CD2449 or #E63962, which is only the bright edge. The dull fill is not counted.

| Picture (take 2) | Danger-window px, mine | README | Old-lane px still there (upper bound) | Spread, px |
|---|---|---|---|---|
| AT163-2_m1 | 225 | 225 | 14,787 | 370 x 150 |
| AT163-2_m2 | 6 | 6 | 14,160 | 576 x 163 |
| AT165-2_m1 | 1,678 | 1,678 | 5,128 | 158 x 151 |
| AT165-2_m2 | 415 | 301 | 2,842 | 518 x 136 |
| AT167-2_m1 | 417 | 417 | 12,617 | 567 x 108 |
| AT167-2_m2 | 285 | 285 | 4,478 | 443 x 109 |
| AT169-2_m1 | 899 | 448 | 28,638 | 680 x 231 |

"Old-lane px still there" = pixels in the old lane's rows that were at least a* 12 redder than the floor median in Round 5 and are unchanged and still that red in the shown take. It is an upper bound: a red body part in those rows (the Marshal's mantle and flames, the Sand-Khan's mace glow) is counted too. Numbers in `lane_stub.json`. My two higher danger counts (AT165-2_m2, AT169-2_m1) are whole-picture counts; the README's are likely inside a region (UNKNOWN which).
- MEASURED, not in the README: AT169-2_m1 take 2 still has two pieces of pale knights by the arch (`at169_guards.jpg`). The entry's line "no pale see-through figure remains" fails; the reviewer's note names only the pixels.
- STATED (LANDED.json): take 1 of each had 0 danger pixels inside the mask; it failed only on the outside-mask difference (7.87 to 13.51 against 6). So the generator did paint the floor back under the body. Take 2 is a join by code (`r6/code/hb_join_w4.py`) of take 1 over the Round 5 picture inside a hand-recorded mask, and that mask stopped at a margin round the body.
- So the count of 6 or 225 is not a hair. These seven are not near misses. The rule itself is floor_join_judge's; my input to it: a join whose mask leaves a margin round the body cannot pass this entry, and the pass line must count the tinted fill, not only the danger window.

### Cause 2: the border line measures paint grain and the reference's own marks (9 pictures: the 7 A and the 2 B)

- MEASURED (`measure.py`, `base.py`; outer 16 px at 1100 px wide, as the README states it): the Round 5 strips' own later moments, against their own m1, score AT78-1 8.5 and 9.3; AT80-1 8.7 and 9.9; AT81-1 9.4 to 15.8; AT82-1 11.1 and 13.1; AT82-2 10.5 and 12.3; AT83-1 12.0 and 16.4; AT85-1 10.0 to 15.4 (14 moments). So on these strips a limit of 9 is at or under what the generator does when it paints the same floor twice. (Measured on JPEG copies from `clean_copy.py`; the Round 5 tool's exact rubric may differ: UNKNOWN. The Round 5 README says 299 of 334 strips held within its limit.)
- MEASURED: blurred 12 px first, the same Round 5 moments score 1.9 to 5.5 (those Round 5 listed as drifting: 7.6 to 9.4). The Round 6 takes shown score: AT168-1_m1a 2.9; AT170-1 1.9, 3.2, 2.4; AT171-1 6.0 and 6.2; AT172-1_m2a 3.0; AT172-2_m3 4.1; AT173-1_m2a 8.2; AT175-1_m4 2.0. The one take with a truly different view, AT175-1_m1 take 1, scores 17.9.
- MEASURED: with the reference's marks also masked out of the border (crude mask: border pixels of the reference redder than its border median by a* 10, grown 12 px; it keeps 14% to 64% of the border), every take scores 1.8 to 3.7, and AT175-1_m1 take 1 scores 14.0. The blurred, mark-masked line separates the wrong picture from the right ones cleanly; the unblurred line does not.
- MEASURED by eye: in AT81-1, AT82-1, AT82-2 and AT83-1 the reference m1 has lanes or bolt lines running out through its border, and the new moment was told to paint none (code lays marks). AT171-1_m3's entry asks for 0 danger pixels and a border equal to m1's lane-crossed border: the two lines cannot both pass. Its take 1 scored 9.712 only because it kept the red lane. README lines 305 to 307 and 310 say the same for AT172, AT173 and AT175.
- STATED (LR95): class 3, floor or view drift between moments, is listed and not drawn. A border line that makes a right body terminal for floor grain works against that ruling.
- Proposed line, for the lead to set on all Round 5 strips: outer 16 px at 1100 px wide, both pictures blurred 12 px, border pixels under a mark of the reference dropped, at most 6 of 255, plus a reviewer's tick "same land, view and zoom". The threshold 6 comes from about 40 values on 7 strips: it is a proposal, not a calibrated number.

## The one change of method

Give every strip one floor plate with no body and no mark, and build each moment by code on it.

1. Per strip, make the bare floor once: an edit of the Round 5 m1 that takes out the body and every mark (or the land's clean floor cropped to the strip's view).
2. Draw each new or redrawn body against that plate, or cut it from a take, and lay it with its shadow on the plate by code, with the mask made from the pictures (where the take differs from the plate), not by hand.
3. Lay every mark by code on a copy, as now.

Then the floor is the same to the pixel in every moment, a lane can never be left under a body, a moment with no mark is never compared with a marked border, and the border line can stay strict. It would have avoided 16 of the 18 (not AT172-2_m3, a body fault, and not AT175-1_m1's lost camera, though the plate would have fixed that too).
The case against: "code lays marks, never bodies" (LR95). Pasting a drawn body by code is not drawing a body by code, but the lead must say so; and a cut-out edge round fur, flames or dust needs a soft matte and a 200% tick. The cheaper half-step is to change only the two tests (count the tinted fill; blur and mask the border line) and extend the join mask to the body edge.

## How far these rulings reach

- MEASURED (`references/ROUND6-ENTRIES.json`): 16 entries carry a 9 of 255 border line (24 pictures); 8 entries are "painted lane taken out" edits (22 pictures). In the README's terminal list, all 11 border faults and all 7 join-stopped faults are in this slice.
- The floor-plate method would touch every strip that Round 7 redraws or adds a moment to.

## Odd things

1. AT172-2_m3 take 2: the sceptre is in the hand on the left of the picture; in AT82-2 m1 it is in the hand on the right (`extra.jpg`). The entry was written to fix exactly this. The README lists only the border. MEASURED by eye; medium sure, because the figure is turned a little differently.
2. AT169-2_m1 take 2: two pale knight pieces left (above).
3. AT175-1_m1: the take shown is take 1 (far view, wrong). AT175-1_m1r take 2 passed and is the right picture (border 8.81 by my measure). The terminal listing looks stale.
4. AT170-1: the whole new strip is 1536x1024 (3:2). Round 5 AT80-1 was 1672x941 and so is every other strip here. No entry line names the picture shape, so nothing failed on it.
5. AT171-1_m1a and AT173-1_m2a: the entry asks for a live lane; the words rightly kept it out of the drawing; the by-code mark copy (`_c`) was not made. AT168-1_m1a_c and AT170-1_m2a_c take 2 exist and passed on top of takes listed as terminal.
6. `/tmp/dk_clean` was emptied by someone else while I worked. `measure.json` names reference files there; rerun `clean_copy.py <tile> --width 0` before rerunning `measure.py`.

## Not done

- No tool-exact repeat of the run's "3 least-changing 12% bands" rubric against its numbers (mine gives 9.48 for AT168-1_m1a where the run gives 9.3473).
- AT171-1_m3's folded-span line, AT173-1_m2a's eight wings and statue head, AT170-1's crown hue: not checked.
- Take 1 of each picture was measured for its border only, not opened, except where shown.
- No competitor or guideline reading: nothing here is a design choice.

## Commands

    cd /home/user/workspace/tdr_r6 && python3 research/round6/tools/clean_copy.py AT73-2 --width 0   (and AT75-2 AT77-2 AT78-1 AT79-2 AT80-1 AT81-1 AT82-1 AT82-2 AT83-1 AT85-1)
    cd /home/user/workspace/dk_decisions/round7/faults_strips_b && python3 measure.py && python3 base.py && python3 montage.py && python3 build.py
