# The six-place ruler check, rebuilt (LR112; GAME-PLAN-systems.md section 7)

Helper: white_hart_judge. Nov 30, 2026, early morning MT. Repo e11161a, read only. Nothing edited or generated.
Scripts in this folder: `six_common.py`, `six_grid.py`, `six.py`. Outputs: `six.txt`, `six_results.json`, `six_table.md`, pictures `six_MO15-1.png`, `six_MO16-1.png`, `six_MO1-1.png`, `six_MO4-1.png` (91 px rig, 8x, grid every 10 px, bare coat tinted cyan, each window drawn green for pass and red for fail), `grid_*.png`.

## Short answer

1. The numbers on the reference chat's plate are the boxes its script drew, not the clear space. The true clear spaces are larger in most places.
2. No mount of the four I measured meets all six sizes as written. But only two sizes are really out of reach: the Blight flank patch (fails on all four) and the Holy air pocket (fails on all four under the lance; above the lance it passes on the horse and wolf and misses on the Hart by about 2 px). Everything else passes or sits within one pixel.
3. Fix: keep the six places, shrink those two sizes to what the mounts have, let Holy sit above the lance and overlap the mount's own body, count Blight as coat area, and write a one-pixel tie rule. Exact words below.

## (1) Plate numbers: boxes, not clear space

- MEASURED: `mount_proof.py` has no six-place check. Its last line prints "Complete six-place and antler/knight checklist separately." The check was never a tool.
- MEASURED: on `clean/Rouge lite Game - Round 6 MO16-1_plate1 - Clean - 1475x660.webp` the rig is 455 px high, so 5 plate px per rig px. The drawn brow-air box is about 50x23 plate px = 10x5, the printed number. The Blight box is about 36x25 = 7x5, as printed. The Holy air box about 45x29 = 9x6, as printed. The plate's own caption says "Candidate site sizes / minimum px".
- MEASURED: the brow-air box sits in open air that runs on to the right; the largest box that fits there is 22x18 px, not 10x5.
- So "8 of 11 under minimum" on the plate is not a finding about the Hart. It is a script that drew small boxes.

## (2) Table: size asked / largest that fits, at 91 px rig height

Method, MEASURED (`six.py`): B is rump to muzzle in px, read off the 91 px picture (tail, antlers, kit and rider left out). Sizes are section 7's shares of B, rounded up as section 7 says. For each place I set a window by hand on the 91 px picture. Inside it the region is bare coat (not red, gold or strap colour, rider's leg boxed out), or any body, or clear air on a padded canvas. The asked box is tried at every 5 degrees; "found" is the largest same-shape box that fits. "Within 1 px" marks results from 0.90 to 1.10 of the asked size.

| Place (share of B) | MO15-1 (B=71) | MO16-1 (B=71) | MO1-1 (B=71) | MO4-1 (B=85) |
|---|---|---|---|---|
| Fire, near hind limb end | 9 / 16 PASS | 9 / 17 PASS | 9 / 20 PASS | 11 / 30 PASS |
| Fire, near fore limb end | 9 / 17 PASS | 9 / 20 PASS | 9 / 21 PASS | 11 / 37 PASS |
| Fire, rear ground lane | 25 / 60 PASS | 25 / 60 PASS | 25 / 68 PASS | 30 / 45 PASS |
| Storm, nape ridge | 12x4 / 16x5 PASS | 12x4 / 17x6 PASS | 12x4 / 22x7 PASS | 14x5 / 23x8 PASS |
| Storm, croup ridge (other site) | 12x4 / 12x4 PASS (within 1 px) | 12x4 / 13x4 PASS (within 1 px) | 12x4 / 14x5 PASS | 14x5 / 12x4 FAIL |
| Storm, free tail | 5 / 10 PASS | 5 / 10 PASS | 5 / 17 PASS | 6 / 27 PASS |
| Steel, breast | 11x7 / 10x7 FAIL (within 1 px) | 11x7 / 13x8 PASS | 11x7 / 12x7 PASS (within 1 px) | 13x8 / 16x10 PASS |
| Steel, high rump | 11x7 / 10x7 FAIL (within 1 px) | 11x7 / 10x7 FAIL (within 1 px) | 11x7 / 12x8 PASS | 13x8 / 16x10 PASS |
| Blight, lower flank | 15x9 / 10x6 FAIL | 15x9 / 12x7 FAIL | 15x9 / 13x8 FAIL (within 1 px) | 17x11 / 16x10 FAIL (within 1 px) |
| Frost, muzzle | 9 / 19 PASS | 9 / 18 PASS | 9 / 19 PASS | 11 / 21 PASS |
| Frost, brow air under the lance | 10x8 / 22x18 PASS | 10x8 / 22x18 PASS | 10x8 / 22x18 PASS | 12x9 / 22x16 PASS |
| Frost, brow air above the lance | 10x8 / 15x12 PASS | 10x8 / 14x11 PASS | 10x8 / 24x20 PASS | 12x9 / 32x24 PASS |
| Frost, breath lane | 18 / 39 PASS | 18 / 39 PASS | 18 / 39 PASS | 22 / 45 PASS |
| Holy, shoulder root | 9x8 / 9x8 PASS (within 1 px) | 9x8 / 11x10 PASS | 9x8 / 11x10 PASS | 11x9 / 10x9 FAIL (within 1 px) |
| Holy, air under the lance | 13x8 / 11x7 FAIL | 13x8 / 10x6 FAIL | 13x8 / 5x3 FAIL | 16x9 / 10x5 FAIL |
| Holy, air above the lance | 13x8 / 11x7 FAIL | 13x8 / 11x7 FAIL | 13x8 / 30x18 PASS | 16x9 / 34x19 PASS |

Limits of this measure (say them to anyone who reuses it):
- It is generous. Windows overlap (on the Hart the breast, shoulder root and nape share one triangle of neck, about 350 px), so it does not prove all six fit at once without sharing coat. The coat colour test lets some of the knight's arm into the nape window. UNKNOWN: whether six separate boxes fit together.
- Windows are hand set from the pictures; another hand would move results by a pixel or so.
- Only three of the nine mounts are measured (Hart in both takes, Destrier MO1-1, War Wolf MO4-1). The other six are UNKNOWN. STATED (`research/round6/reports/update/mount_shape_judge.md`, "Other eight, by eye only"): that report judged the Boar and Aurochs as failing by eye and the Sabre Cat and Drake at risk.

What the table says:
- Fire, Storm, Frost: pass on all four, mostly with room to spare. Storm passes at the nape on all four.
- Frost brow air already passes on MO15-1 (22x18 under the lance forward of the brow, 15x12 above it). The second take gains nothing on this ruler (14x11 above). The second take was ordered on an eye judgement, "tines crowd the forehead"; by ruler it was not needed.
- Steel: within one pixel on the Hart (10x7 against 11x7). Pass on horse and wolf.
- Blight 0.20B x 0.12B: fails on all four. The saddle cloth and the rider's boot cover the barrel. Largest bare piece: 10x6 (MO15-1), 12x7 (MO16-1), 13x8 (horse), 16x10 (wolf).
- Holy air 0.18B x 0.10B: the lance runs just over the neck on every mount, so under the lance there is 5x3 to 11x7 px. Above the lance the horse and wolf have 30x18 and 34x19. The Hart has its antlers there: 11x7.
- Hart, the two takes: MO15-1 misses Steel twice (1 px), Blight and Holy air. MO16-1 misses Steel rump (1 px), Blight and Holy air. The difference between the takes is inside one pixel everywhere. Neither passes section 7 as written; nor do the horse or the wolf.

## (3) The fix

What each line has to show (STATED, section 7 "The six lines"; pictures MU5 to MU10 not opened by me):
- Fire: embers, then flame, at the hooves and a trail behind. Drawn on top and behind. Needs the limb ends and the ground lane. Met.
- Storm: mane or crest and tail turn white-gold. A recolour of parts that exist, plus sparks on top. Needs the ridge and tail. Met.
- Steel: plates on chest, then flank and rump. Drawn on top of coat. Needs coat to sit on, not air.
- Blight: the coat itself changes (patches, then grey-green, then bark). A recolour. It reads by how much bare coat shows, not by one rectangle.
- Frost: frosted muzzle, then ice horns and beard, then a crown; breath ahead. Drawn on top of the head and in air ahead. Met.
- Holy: a thin halo, then small wings, then wide wings "kept clear of the rider". Light drawn on top. It must not hide the rider; it does not need empty air behind it.

So the three choices in the question are each right for one kind of part:
- Recolours (Blight, Storm): test bare area, not a pocket.
- Parts drawn on top of the animal (Steel, Frost on the head, Holy's wing root): test bare coat under the part. This is what section 7 already does, and it passes within a pixel.
- Parts of light in air (Holy's halo and wings): the part may overlap the mount's own neck, mane or crest and may sit above the lance. Clear air matters only against the rider, the lance tip and Frost's box.
- I do not recommend "smaller parts everywhere". Eleven of the thirteen sizes are already met or within one pixel.

What a part must do to read at game size (PROPOSAL; no outside source opened for this, so the numbers rest on the measurements above and on LR113's own 3.0:1 rule):
- Its shortest side at 91 px is at least 6 px (about 0.08 B), or it is a recolour of at least 0.06 B squared of coat.
- It holds 3.0:1 against what is behind it, floor or body (the LR113 measure).
- It never sits on the rider, cape or lance tip, and never uses the danger colour (section 7, Stacking).
- Two lines never share a place.

### Replacement words for section 7 ("Six places on every mount")

Replace the intro sentence "Shares apply before raster rounding: round minimum pixel sizes up." with:

> Shares apply before raster rounding: round each size to the nearest pixel. Measure the largest box of the asked shape that fits, at any angle, in bare coat (for a part that sits on the animal) or in clear air (for a lane). A result within one pixel of the asked size on either side is a tie and is judged by eye. The plate must print the space found, not the box drawn.

Replace the Steel cell's size "at least `0.15 B × 0.09 B`" with "at least `0.14 B × 0.09 B`".

Replace the Blight cell with:

> Bare coat between the cloth hem and the knees and hocks, not on tack, wings or rider: at least `0.06 B²` in total, with one piece at least `0.12 B × 0.08 B`. Blight is a change of the coat itself, so it is tested by how much coat shows. The whole existing coat may change, but this much must stay visible after Steel and Holy are layered; avoid Storm's ridge and tail.

Replace the Holy cell with:

> Leading shoulder socket and a halo place near it. Keep a `0.12 B × 0.10 B` near-side shoulder root in bare coat. Keep a halo place of `0.15 B × 0.09 B` in front of the rider, above or below the lance shaft. Holy is light drawn on top: up to a third of the halo place may lie over the mount's own neck, mane, crest or antler. None of it may lie on the rider, cape, lance tip or Frost's brow place. Allow one wing to project to each side; an occluded far root is tagged on the mount, never on the rider. On the Gryphon use its own two folded wings, not a second pair.

Replace, in "MEASURED baseline and PROPOSAL retake gate", the sentence "Run `research/round6/tools/mount_proof.py check-shape` on the clean alpha cut-out and tick the six separate, ruler-checked zones. Failure of one test is failure of this take, not approval to add another generator call." with:

> Run `research/round6/tools/mount_proof.py check-shape` on the clean alpha cut-out (a score from 0.395 to 0.405 is a tie, judged by eye) and the six-place measure (largest box that fits; within one pixel is a tie). A clear miss of one test is failure of this take, not approval to add another generator call.

### Replacement words for LR112 (first cell)

> PROPOSAL: All ridden mount art reserves six distinct places: Fire distal limbs and rear ground; Storm rear nape/back ridge and tail; Steel breast and high rump; Blight bare coat below the cloth; Frost muzzle, brow and forward breath; Holy leading shoulder and a halo place in front of the rider. Use the sizes in `GAME-PLAN-systems.md` §7, measured on a separate 91 px mask as the largest box that fits; within one pixel is a tie judged by eye. A part that sits on the animal needs bare coat under it. A recolour (Blight) needs bare area. A part of light (Holy) may overlap the mount's own body by a third and needs clear air only against the rider, the lance tip and Frost. Keep MO15-1 until Brandon picks between it and the second take; both meet the six places as measured on Nov 30, 2026 (two results within one pixel), both outer forks are present by eye, and the silhouette score of the second take is a tie with its line.

And in LR112's evidence cell add: "MEASURED Nov 30, 2026 (`dk_decisions/round7/white_hart_judge/six_place.md`): as first written, Blight `0.20 B × 0.12 B` and Holy air `0.18 B × 0.10 B` were met by none of MO15-1, MO16-1, MO1-1, MO4-1 at 91 px; the other sizes were met or within one pixel."

How the four score under the new words (MEASURED from the same run, PROPOSAL sizes):
- Steel 10x6 at B=71: smallest found 10x7. Pass on all four.
- Blight piece 9x6 at B=71 (10x7 at B=85): found 10x6, 12x7, 13x8, 16x10. Pass on all four; MO15-1 by one pixel. Bare coat in my flank window: 372, 380, 544, 585 px = 0.074, 0.075, 0.108, 0.081 B squared against 0.06. Pass on all four.
- Holy halo 11x6 at B=71 (13x8 at B=85): above the lance found 11x7, 11x7, 30x18, 34x19. Pass on all four; the Hart by one pixel before any overlap allowance.
- Holy shoulder root on the wolf stays a one-pixel tie (10x9 against 11x9).

What it touches: section 7 applies to all nine mounts and to the 18 mutation ranks (MU5 to MU10). In Round 6 only the MO16-1 entry cites the ruler check. The six mounts not measured here need the same run before any mutation picture is ordered on them.

Case against: the new sizes are fitted to three mounts, two of them near the edge on the Hart, so they could be read as moving the line to where the picture is. A halo that overlaps the antler may be hard to see against a white antler; that needs the 3.0:1 test on a drawn part, which does not exist yet. Blight as "area" will let a mount pass with coat in scraps unless the one-piece rule is kept.

Not done: MU5 to MU10 pictures not opened; six mounts not measured; no competitor or guideline page opened; the all-six-at-once fit not tested; no tool written into the repo (`six.py` here is a draft of one).

Housekeeping: my first run let Python write `research/round6/tools/__pycache__/mount_proof.cpython-314.pyc` in the read-only worktree (untracked, ignored by git). I left it because other helpers' cache files sit in the same folder. Later runs write none.

## Added later on Nov 30, 2026: the tool and the board

- `six_place.py` is the measure as a tool, with `six_windows.json` (blocks for MO15-1, MO16-1, MO1-1, MO4-1). Its header says what it measures, what it does not, and how to run it from the repo root. It prints size asked, space found and PASS, TIE or FAIL per place, and writes `six_out/six_place_<code>.png` and `six_out/six_place.json`.
- MEASURED: `six_place.py --as-written` reproduces the table above exactly: 64 of 64 cells (size asked, space found, scale, pass or fail) equal `six_results.json`. Output in `six_out_as_written.txt`.
- MEASURED, sizes of the replacement words (`six_out.txt`): MO15-1 11 PASS, 3 TIE, 0 FAIL of 14 (ties: Steel high rump 10x6, Blight piece 9x6, Holy shoulder root 10x8 against 9x7). MO16-1 14 PASS. MO1-1 14 PASS. MO4-1 13 PASS, 1 TIE (Holy shoulder root 10x9).
- One thing is stricter than the first run: the halo place now leaves out the rider's body and the air column above the helm (`rider_upper` in the windows file), so a halo cannot sit over the knight's head. With a third of the box allowed over the mount's own body the Hart still finds 16x9 (first take) and 18x10 (second take) above the lance, against 11x6 asked.
- Board for Brandon: `Dusk Knight - White Hart, first and second take.jpg` (2496x1778), made by `board.py`. Opened and checked: five labels, nothing clipped or overlapping.
- `git status` in the worktree shows `prompts/08-round-6-the-fixes.md` and `research/round6/tools/stag_coat.py` as modified. Not by me; I wrote nothing there after the cache file noted above.

## Follow-up 3, Job 1: the six mounts LR225 point 4 names (written Nov 30, 2026 12:46 AM MT)

How: windows set by hand from 8x gridded pictures of each 91 px rig, added to a copy of the repo's six_windows.json (`six_windows_ten.json`, built by `make_nine.py`; the repo is untouched). Run with the repo tool at commit 8f1c7ee: `python3 -B research/round6/tools/six_place.py --repo . --windows <folder>/six_windows_ten.json --out <folder>/six_out_ten --mount MO7-1 ...`. The four mounts already measured give the same counts from this file (MEASURED: 11/3/0, 14/0/0, 14/0/0, 13/1/0). I opened all six tinted pictures and moved two windows (below). Text output: `six_out_ten_repo_tool.txt`, `six_out_ten_kitbox.txt`. Pictures: `six_out_ten/six_place_<code>.png`, `six_out_ten_kitbox/`.

| Mount | B | PASS / TIE / FAIL of 14 | Lines that tie or fail | What I see there |
|---|---|---|---|---|
| Giant Boar MO7-1 | 76 | 13 / 1 / 0 | Steel breast TIE, 10x7 against 11x7 | Real, not the window. The cloth hangs over the shoulder, so bare chest is a strip under its hem. My first window also caught the cheek and gave 19x12; I moved it off the head. |
| Aurochs MO2-2 | 88 | 14 / 0 / 0 | none | Brow air under the lance is thin (13x10 against 12x9) because the horn sits there; above the lance it is 29x22. My first breast window caught the head; moved, still 18x12. |
| Sabre Cat MO9-3 | 72 | 13 / 1 / 0 | Holy shoulder root TIE, 9x7 against 9x7 | Mixed. The cloth edge and the boot do crowd the shoulder (real), and the tool reads some dark spots as kit, which breaks the coat (tool). |
| Ivory War Bear MO5-3 | 93 | 14 / 0 / 0 | none | Tail is a stub, about 8 px by eye against 6 asked. Croup ridge ties (16x5) but the neck ruff passes (29x10). The grey harness strap counts as coat (tool limit); margins are wide. |
| Ember Wingless Drake MO14-2 | 93 | repo tool 5 / 0 / 9; with kit boxes 14 / 0 / 0 | Repo tool fails Fire both limb ends, Storm ridge, Steel both, Blight both, Frost muzzle, Holy root | Tool error, not the picture. The drake's own body is red, so the colour test reads it as red kit. With the kit marked by hand boxes every place passes: spine ridge 22x7 on the neck and 18x6 on the croup, tail 18, breast 22x14, rump 23x14, flank 22x14, muzzle 23, shoulder root 18x14. Halo under the lance ties (13x8); above the lance 31x18. |
| Pale Grey Gryphon MO12-3 | 86 | 14 / 0 / 0 (repo tool and kit boxes) | none | Crest feathers 25x7 to 27x8, lion tail 15, beak 16 to 19, fore talons 16 to 29, breast 20x14. Halo under the lance is short by a pixel (12x7 to 13x8); above the lance 34x21. The folded near wing is counted as coat. |

All numbers MEASURED. Span ends are hand-read: the Drake's rump is the least sure (tail tapers), about 5 px either way; no verdict changes within that.

**Does any mount lack a place?** No, by this ruler. No picture has to change before a mutation picture is ordered. What has to be written into the mutation's design per mount (PROPOSALS):
- Boar: Steel's breast piece sits over the cloth front or on the neck and cheek, not on bare chest (one pixel short there).
- Sabre Cat: Holy's wing root starts above the cloth edge on the shoulder top; keep it small.
- Aurochs: Frost coats the existing horns (STATED, section 7); the crown goes above the lance.
- Drake and Gryphon: the halo goes above the lance. Storm sits on the spine ridge and on the crest feathers (STATED, MU9; room MEASURED). Gryphon's Holy lights its own wings (STATED, section 7).
- Bear: Storm's tail cue will be small; the ruff carries it.

**What this does not settle.** The tool checks each place alone. It does not prove six looks fit at once (its own header says so). The earlier by-eye report (`research/round6/reports/update/mount_shape_judge.md`) failed the Boar and the Gryphon "as stacked" and the Aurochs for the "literal empty brow"; those are stacking and wording points and still stand as risks. A rough count only: Blight's bare coat less two Steel boxes of the minimum size still clears the asked area on all six (Boar 617 of 347, Aurochs 636 of 465, Cat 569 of 311, Bear 675 of 519, Drake 624 of 519, Gryphon 724 of 444). Real plates are bigger than the minimum box, so a full-stack picture is the true test. UNKNOWN until one is made.

**Tool change proposed (not made in the repo).** `six_place_kitbox.py` in my folder is the repo tool plus six lines: a mount block may carry `"kit_boxes": [[x0,y0,x1,y1], ...]`; when present, kit is those boxes and the colour test is off. Needed for the Drake; makes no difference to the Gryphon's verdicts. Without it the repo tool will fail any red or gold animal. Second limit to write into the header: spotted coats (Sabre Cat) lose some coat to the colour test, so their coat numbers read low.

Not done: no full-stack check; straps and harness not masked by hand; no competitor or guideline page opened (this job was measuring, not a design choice).
