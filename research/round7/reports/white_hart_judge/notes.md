# White Hart second take (MO16-1): is 0.3995 a fail?

Helper: white_hart_judge. Written Nov 30, 2026 (just after midnight MT). Repo at e11161a, read only. Nothing edited, committed or generated.
Folder: `/home/user/workspace/dk_decisions/round7/white_hart_judge/` (scripts `repeat.py`, `pairs.py`, `detail.py`; their outputs `repeat.txt`, `pairs.txt`, `detail.txt`; pictures listed under (c)).

## Short answer

- The 0.3995 is real and repeats exactly, but it is 3 pixels out of 4,428 under the line. Changing only the resize filter moves it between 0.3959 and 0.4003. It is a tie with the line, not a measured fail.
- The line is not a "player would confuse them" line. 21 of the 28 pairs among the eight mounts Brandon already picked score under 0.400 at 76 px. The lowest is Giant Boar against Ivory War Bear at 0.285.
- By eye nobody would take the White Hart for the War Wolf, in either take.
- MO16-1 did the ordered fix (open gap above the forehead) but its whole outline is about 4% fatter, which is what moved the number. It has not been shown to pass the six-place ruler check; neither has MO15-1.

## (a) What the entry and rulings ask

- STATED (`python3 research/round6/tools/entry.py MO16`, same text in `references/ROUND6-bodies.md` line 1404): one edit of MO15-1. Change: lift or spread only the low inner antler tines to open space above and forward of the forehead below the lance. Keep everything else exactly. Test: `mount_proof.py check-shape` at 91 and 76 px full rig height, centred 50%-alpha mask, 1 minus IoU at least 0.400 and contour distance over height at least 0.035 against each of the eight mounts Brandon picked on Nov 28, 2026; IoU to MO15-1 at least 0.88; then, on a 91 px mask, both outer forks and a ruler check of the six mutation places. "No extra generator retry if it fails."
- STATED (`entry.py MO15`): prints the same two MO16-1 entries (the edit, and the by-code game-size proof). There is no separate MO15 entry in Round 6.
- STATED (`game-plan/LEAD-RULINGS.md` lines 168 to 174): LR111 makes the White Hart the ninth mount; "MO15-1 is its picture in the plan until its second take passes the six-place mutation clearance check". LR112 sets the six places and says "Keep MO15-1 until the new clean cut-out passes the six ruler checks, both fork checks and the silhouette thresholds at 91 and 76 px"; it also says "the zone sizes are our test values, not an external standard". LR113 is the rider edge and shadow. LR114 to LR117 are about enemy floor contrast, stag coats and chests; they do not touch this test. LR121 and LR134 (lines 178, 191) say the Loadout and Stable tiles use MO15-1 until the second take passes.
- STATED (`PLAN.md` line 85): the White Hart is Project Planner's proposal, approved by Brandon as part of the whole on Nov 29, 2026 about 3:48 PM MT. "He chose no detail of it, and it is his to change."
- Where 0.400 came from. STATED (`game-plan/GAME-PLAN-systems.md` line 350, "MEASURED baseline and PROPOSAL retake gate"; `research/round6/reports/update/mount_shape_judge.md` line 10): MO15-1's own nearest score was 0.417 at 91 px and 0.411 at 76 px, both against the War Wolf MO4-1. The gate "at least 0.400" is a proposal set just under that baseline. It is a guard against the retake drifting toward another mount. No source gives a study, a competitor or a guideline for 0.400. STATED (`research/round6/reports/review/mount_shape_judge.md` lines 46 to 55): the five rejected MO15 candidates scored 0.333 to 0.369 at their nearest, so 0.400 also sits between the Hart and the rejects.
- Precision the line was written to. STATED: the entry and section 7 write `0.400`. The tool's own code writes `1 - iou >= .40` (`mount_proof.py` line 331) and prints four decimals. `research/round6/README.md` line 163 writes "at least 0.40". So the three-decimal form is a way of writing, not a stated precision. No file states a measuring tolerance.
- I opened no competitor or guideline page for this task. The question is a tool-precision question. LR112's Game Accessibility Guidelines address is STATED there, not opened by me.

## (b) How repeatable the number is

MEASURED, `repeat.py`, full output in `repeat.txt`.

- As the tool runs it (`python3 research/round6/tools/mount_proof.py --repo . check-shape "<MO16-1 clean webp>"`): 76 px MO4-1 1 minus IoU 0.3995, FAIL; every other line passes; IoU to MO15-1 0.9404 (91 px) and 0.9328 (76 px). Same as the reference chat's figure. `check-shape BASELINE` gives MO15-1 0.4171 and 0.4105, same as the plan.
- Exact count: intersection 2,659 px, union 4,428 px, 1 minus IoU 0.399503. One pixel is worth 0.00023. The gap to 0.400 is 3 pixels.
- Resize filter only (8 variants, OpenCV and PIL, on all mounts): 0.3974 to 0.4003. Two of them land over the line (INTER_CUBIC 0.4001, PIL BOX 0.4003) and two more at 0.3999. On the Hart only: 0.3959 to 0.3986.
- Picture scaled plus or minus 1% and 2% before the tool: 0.3994 to 0.3995 (the tool rescales to 76 px anyway).
- One source row or column trimmed (a whole-pixel shift of the source is undone by the tool's crop, so this is the nearest thing): 0.3975 to 0.3998.
- Coverage threshold 0.45 to 0.55 instead of 0.50: 0.3985 to 0.3998.
- All mounts at 75 or 77 px instead of 76: 0.3984 and 0.4135. Hart alone at 75 or 77: 0.4095 and 0.4057.
- Mask shifted one pixel on the 76 px grid: 0.3959 to 0.4479. Seven of eight shifts pass. The tool's box-centre placement happens to sit close to the worst alignment (the true closest alignment within 4 px is 0.3959 at one pixel right; for MO15-1 it is 0.4062).
- Spread over all 36 variants: 0.3959 to 0.4479, sd 0.012; 12 of 36 at or over 0.400. Leaving out the one-pixel shifts and height changes (which change the question a little), the spread from filter, threshold, trim and scale alone is 0.3959 to 0.4003, about plus or minus 0.002.
- Answer: a gap of 0.0005 is well inside the spread. The test cannot tell 0.3995 from 0.4000.
- But one thing is not noise. MO16-1 scores lower than MO15-1 in 34 of 36 variants, by 0.011 on average (the two exceptions are the 77 px runs). The second take is really a little closer to the Wolf than the first. Cause, MEASURED (`detail.txt`, `overlays76.png` right panel): the second take's outline is fatter all round. Solid pixels at full size 564,277 against 534,713 (plus 5.5%) in almost the same box (1410x1008 against 1412x1002); mask area at 76 px 3,197 against 3,075 px (plus 4.0%); 170 px only in take 2 against 48 px only in take 1. The extra overlap with the Wolf's body is from that fringe, not from the antlers.

## (c) What I saw

Pictures made by `pairs.py` (order left to right: MO15-1, MO16-1, MO4-1):
- `game_size_LA7_1x.png` (91 px rigs on the Land 7 floor at 96.4 px per L, where the Hart is won), `game_size_LA7_4x.png` (same, enlarged 4x), `game_size_LA8_1x.png`.
- `full_size_side_by_side.jpg` (700 px high on grey).
- `brow_zoom_MO15_left_MO16_right.jpg` (the forehead, antler roots and lance, 2x).
- `overlays76.png` (76 px masks: MO15-1 on Wolf, MO16-1 on Wolf, MO16-1 on MO15-1; red = first only, blue = second only, white = both).

MEASURED (looked):
- Hart against Wolf at game size: not confusable. The Hart is a smooth white animal with thin legs and dark hooves, a short tail and two tall branching antlers above the lance. The Wolf is grey and shaggy, long and low, with a thick brush tail, big paws, pointed ears under the lance and an open jaw. Even at 1x the antlers and the colour separate them at a glance. In the overlay the two share only the knight, cape and saddle; that shared rider is why any two mounts score near 0.4 on this measure.
- MO16-1 against MO15-1 at game size (1x): I could not tell them apart without knowing where to look. At 4x the middle of the antlers is slightly cleaner in MO16-1.
- At full size, the ordered fix: in MO15-1 two low inner tines stand upright in the middle, between the two beams, right over the forehead. In MO16-1 they are gone; each beam now has one tine sweeping up and outward, and there is a clean open V above the forehead down to the lance. So the fix was done. It was a redraw of the inner tines more than a "lift".
- Both outer forks are kept. Coat, pose, tack, knight and cape look the same.
- Keep line, small breaks: the whole picture is slightly softer (sharpness 40.9 against 42.7, MEASURED in `detail.txt`); the outline is fatter (see b); the underside of the gold lance tip has a darker, thicker edge; a stray hair line above the lance tip in MO15-1 is gone.
- Clear box above the lance between the antlers at 91 px, crude measure (`detail.txt`): MO15-1 12x8 px, MO16-1 7x17 px. Taller, narrower. The Frost brow pocket asks 0.14B x 0.10B = 10x8 px at B = 71. Under the lance, forward of the brow, both have the same 24x9 px of clear air. So by ruler the gain is unclear, even though by eye the V is cleaner.
- Six-place plate, STATED from the reference chat's `clean/Rouge lite Game - Round 6 MO16-1_plate1 - Clean - 1475x660.webp` (opened): it prints "candidate site sizes / minimum px" for both takes. The numbers are almost the same for both, and 8 of 11 are under their minimum (for example nape ridge 9x3 against 12x4, lower flank 7x5 against 15x9, brow air 10x5 against 10x8). The plate says "Materials and forks: desk review." README line 527: "clearance measurements are not baseline mutation approval." UNKNOWN: whether those are true clear spaces or just the boxes the script drew. Either way no file shows the six-place ruler check passed, for either take.

## (d) The other mounts against each other

MEASURED, `pairs.py`, `pairs.txt`. Same function (`mount_proof.centred` and `outline_distance`), the eight picked mounts, 28 pairs.

- 76 px: 21 of 28 pairs are under 0.400. Median 0.371. Lowest: Giant Boar MO7-1 against Ivory War Bear MO5-3, 0.2847 (contour 0.0257). Then Boar against Aurochs 0.2922, Aurochs against Gryphon 0.3103, Aurochs against Bear 0.3118, Boar against Gryphon 0.3376.
- 91 px: 20 of 28 under 0.400. Median 0.377. Lowest: Boar against Bear 0.2920.
- 16 of 28 pairs are also under the 0.035 contour line at both sizes.
- The Hart's lowest score, either take (0.3995 or 0.4105), is higher than three quarters of the pairs Brandon already accepted. The eight picks would fail this gate against each other 21 times.

## (e) Recommendation

1. Rule the outline result a pass at the precision of the line. Reason: the tool compares to `.40`; 0.3995 is 0.40 to two places; the gap is 3 pixels and smaller than the change from swapping the resize filter; and the line is a drift guard set from MO15-1's own score, far above what the picked mounts hold against each other. Record it as "outline: met, a tie within measuring error", not as a fault.
2. No further take. The entry bars it, and a new take would chase 3 pixels. The number moved because the outline got fatter, not because of the antlers.
3. MO16-1 has still not passed its entry. The six-place ruler check and fork check are unproven (plate numbers under minimum for both takes). By LR111 and LR112 MO15-1 therefore stays the plan picture for now, which is what the run already does (README lines 67, 96, 265, 271, 527; LR121; LR134). Nothing downstream changes today.
4. The six-place sizes need their own look: if the plate's numbers are true, the White Hart cannot meet section 7's sizes at 91 px in either take, and the same sizes apply to all nine mounts. I did not get to this.
5. What Brandon is shown: MO15-1 and MO16-1 side by side at game size on the Land 7 floor and at full size, with the War Wolf MO4-1 third as the nearest other mount, plus the 2x forehead crop. One sentence: "Two takes of the White Hart: the second clears the two small tines over its forehead so a Frost crown has room, and is otherwise the same animal; neither looks like the War Wolf. Which one is the mount's picture?" Project Planner's proposal to him: the second take if the six-place check clears it, else the first.

Proposed text changes (not made):
- `mount_proof.py` line 331 and the entry's Test: state the tolerance. Suggested: fail only under 0.395 (the line less the measured filter spread, rounded), and print "tie, judge by eye" from 0.395 to 0.405.
- `GAME-PLAN-systems.md` line 350: add that 0.400 is a drift guard from MO15-1's 0.411, and that picked mounts score 0.285 to 0.467 against each other.
- `LANDED.json` and README lines 271, 413: MO16-1 take 1 from "fails-test" to "outline tie; six-place check open".

Case against: a line is a line, and the entry said failure of one test is failure of the take. The second take is measurably a little closer to the Wolf (0.011, a real effect), slightly softer and fatter, so the Keep line was not fully held. And passing it changes nothing a player sees at game size.

What it touches: one entry uses `check-shape` (MO16-1). Six places name MO15-1 as the working picture (four README working picks, LR121, LR134). How many other outline tests in Round 6 sit this close to their own lines: UNKNOWN, not counted.

Not done: no competitor or guideline pages opened; the six-place ruler check not rerun; LA1 to LA6 floors not viewed; `r6/code/MO16-1_proof.py` not found on disk to read.

## Follow-up 3, Job 2: which take is the White Hart's picture (written Nov 30, 2026 12:46 AM MT)

Labels: MEASURED = I ran it or looked. STATED = a file or person says so. UNKNOWN = not known.

Facts held by Project Planner (STATED, his message): MO15-1 is the picture Brandon saw on the board "White Hart beside the stags already seen" before he approved the nine recommendations as a whole on Nov 29; MO16-1 is the one second take those recommendations ordered. Brandon chose no detail of either (STATED, PLAN.md line 85).

| Question | MO15-1, first take | MO16-1, second take |
|---|---|---|
| Reads as a noble white hart at game size on the Land 7 floor | Same. MEASURED by looking at `game_size_LA7_1x.png`: I cannot tell the two apart at 1x. | Same. |
| Apart from the War Wolf (outline, 76 px) | 0.411 (STATED, section 7 line 350). Further from the Wolf. | 0.3995 (MEASURED). Closer to the Wolf by 0.011 in 34 of 36 filter variants, because its outline is about 4% fatter. |
| Carries the rider | Same rider, saddle, cape, pose, lance (MEASURED by looking at `body_native_first_left_second_right.jpg`; outline overlap of the two takes 0.94 at 91 px). | Same. |
| Antlers | Fuller rack. Two upright inner tines stand in the centre and touch the lance. Thin, crisp dark line. | Open V between the beams, one inner tine each side sweeping out. Cleaner centre at 4x (`brow_zoom_MO15_left_MO16_right.jpg`). |
| Face | Same shape. Crisper line. | Same shape. Slightly softer. |
| Full size (Store, 1400 px wide) | Crisper (sharpness 42.7). One faint stray hair line above the lance tip. | Softer (40.9). A heavier, softer dark fringe all round: tail, legs, hooves, belly, antlers. A dark smear under the gold lance tip. 5.5% more solid pixels. |
| Six mutation places (repo tool, re-run today) | 11 PASS, 3 TIE, 0 FAIL of 14. Ties within one pixel: Steel high rump 10x6, Blight piece 9x6, Holy shoulder root 10x8 against 9x7. | 14 PASS. The three extra passes are 1 to 3 px each, and part of that is the fatter dark outline being counted as coat. |
| Frost crown room | Under the lance 22x15, above the lance 16x11, both PASS against 10x7. | 22x16 and 14x10, both PASS. The open V gives a tidier pocket if the crown must sit between the antlers. |

Case for MO15-1: it is the same animal at game size, the crisper picture at Store size, further from the Wolf, and a cleaner input for the 18 mutation pictures (a soft fringe is copied and grows with each edit). It fails no mutation place. It is the picture Brandon saw.

Case for MO16-1: cleaner antler centre, no tines touching the lance, and it clears all 14 mutation lines with a pixel or two to spare. It did what its order asked on the antlers.

Flaws that would show: in the game, none in either (MEASURED at 1x and 4x on Land 7; Lands 1 to 6 not viewed). In the Store, MO16-1's fringe and lance smear show at full size; MO15-1's stray hair line is one thin line and is a small clean-up.

**Pick: MO15-1. About 70% sure.** The player sees no difference in play, so the choice turns on full-size quality and on what the mutation pictures are built from, and MO15-1 is better on both. What would flip it: if Frost stage 3 must put its crown between the antlers above the lance, or if a full-size look by Brandon prefers the open V. A third option that is not the easy way: keep MO15-1 and, if the centre tines bother at Store size, order one edit of MO15-1 that only opens the antler centre and keeps every other pixel (PROPOSAL, not ordered).

Not done: the dark fringe was judged by looking and by the solid-pixel and sharpness numbers, not by a band-width count. Sharpness of the other eight mounts for comparison: UNKNOWN, not measured. No competitor or guideline page opened.
