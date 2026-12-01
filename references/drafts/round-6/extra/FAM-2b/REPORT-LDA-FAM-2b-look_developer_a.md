# REPORT LDA-FAM-2b, look_developer_a

Written at 16:59 MT, Monday 30 November 2026. Candidate: `r6/pv/fam2b/site`, which is FAM-2 plus text-only changes. Stack: live (`bd7_base`) → BD7-2 → FAM-1 → FAM-2 → FAM-2b. Nothing is pushed or deployed; root deploys after painter_cd checks.

## 1. AT22-5 main times text (painter_cd, PCD18)

Under RULING-MARKS-WHO, a regular's shot draws no ground mark before release: the body's pose is the telegraph, and the released bolt is the only thing drawn. Every timing number in the old text is kept. Only the words naming an undrawn mark ("Bolt line", "with a moving tip") are removed. The Shards half of the line is unchanged, because those lines are still drawn.

Old (FAM-2, MEASURED from the rendered caption):
> Single Bolt: Bolt line tell 0.75 s with a moving tip, strike pose 0.14 s, projectile 5.00 L in up to 0.65 s (disk 0.22 L), recovery 0.54 s.

New (FAM-2b, MEASURED from the rendered caption):
> Single Bolt: tell 0.75 s (no line on the ground before release; the body's wind-up pose is the warning), strike pose 0.14 s, projectile 5.00 L in up to 0.65 s (disk 0.22 L; the released bolt is the only thing drawn), recovery 0.54 s.

The 0.22 L disk is the projectile itself in flight. MEASURED: the probe sees the disk only after release. The phone-width shot is `phone_AT22-5_f74_caption.png` (390 px CSS, scale 1.5, `?clip=AT22-5&f=74`). I checked it by eye: no clipping, no overlap, and the text reads cleanly.

## 2. Sweep by rule, main and tk pages

How the sweep works:
- `probe.js` with `pre.js` runs every clip × set (r5/r6) × copy (alone, crowd, stress, grey, rm, skip4) × frame. Per frame it records the mark families the canvas actually draws, taken from the M1 paint list (cone, lane/rect, band, Bolt line wL ≤ 0.25, disk, front). It also records the root ring, which is drawn outside M1 and flagged by its amber stroke #e8a33a, and the tk javelin head, flagged by fill #e63962.
- `texts.js` runs the real app and clicks every set and copy button. For each clip it collects every shown text: the caption (markNote, plan, times, family, R5/R6 notes, Keys shown, dev, crowd note), the `.note` copy line (which carries the Reduce Motion, stress and skip text) and the page header. It also looks for alt, title and aria-label attributes. MEASURED: the pages have none.
- `textcheck.py` works sentence by sentence. A sentence fails in either of two ways. First, it names a family the clip does not draw, unless the sentence says the shape is the hit shape and not drawn, or that there is no ground mark. Second, it says "no mark" where one is drawn. AT22-5 is split into its two attacks, the bolt and the shards, so a sentence that starts with "Single Bolt" is judged only against the bolt's paint. A sentence that points to FR-cone or FR-lane is judged against that clip's paint. Body words such as "copy outline", "steady outline instead of the rim flare" and "shield face" are not marks.
- Self-test (proves the test before it judges). Eight cases, MEASURED, all as expected: drawn cone named, pass; undrawn cone named, fail; "hit shape … not drawn", pass; "no ground mark" on a clip that draws a cone, fail; FR-lane pointer for a lane, pass; FR-lane pointer for a box, fail; shards Bolt lines, pass; "Single Bolt: Bolt line tell", fail.
- Must-fail: FAM-2 texts give 29 distinct contradictions, MEASURED. Must-pass: FAM-2b texts give 0, MEASURED. Outputs are `proofs/tc_fam2.txt` and `proofs/tc_fam2b.txt`.

In the table, the FAM-2 counts are sentence-level hits across views. The same sentence repeats in several views, so they sum above the 29 distinct.

| Page | Clip | Drawn families (canvas probe, all sets and copies) | Mark words in its shown text after FAM-2b, by family | Contradictions at FAM-2 → FAM-2b | Verdict | Fix |
|---|---|---|---|---|---|---|
| main | AT1-1 | none | cone: "cone"; front: "mark front"; mark: "ground mark" | 8 → 0 | consistent | dev: "Cone" → "hit shape" (2 places); times: "Cone 0.75 L, 55 deg" → "hit shape Cone 0.75 L, 55 deg, not drawn (MW1.3)"; Reduce Motion note: "no ground mark, so no mark front to step" |
| main | AT1-2 | main: front, lane, mark | front: "mark front"; lane: "lane"; mark: "mark" | 0 → 0 | consistent | none |
| main | AT1-3 | main: ring | cone: "cone"; front: "mark front"; mark: "ground mark"; ring: "circle", "ring" | 4 → 0 | consistent | "fan tip" → "tip of the hit shape" in dev and in the R6 note; Reduce Motion note as AT1-1 |
| main | AT1-4 | main: front, lane, mark | front: "mark front"; lane: "lane"; mark: "mark" | 0 → 0 | consistent | none |
| main | AT2-3 | none | front: "mark front"; lane: "lane"; mark: "ground mark" | 8 → 0 | consistent | dev: "lane end" → "end of the hit shape"; times: "travels the lane" → "travels the hit shape", "Charge lane FX6-2 1.50 by 0.52 L, two chevrons slide and stop at the far rim" → "hit shape Charge lane FX6-2 1.50 by 0.52 L, not drawn (MW1.3)"; Reduce Motion note as AT1-1 |
| main | AT3-1 | none | cone: "cone"; front: "mark front"; mark: "ground mark" | 10 → 0 | consistent | dev: "the Cone origin" → "the origin of the hit shape"; times: "(pale fan seam pushes out from the shield face to the rim)" dropped, "Cone 0.90 L, 70 deg" → "hit shape Cone 0.90 L, 70 deg, not drawn (MW1.3)"; Reduce Motion note as AT1-1 |
| main | AT18-4 | main: cone, front, mark | cone: "cone"; front: "mark front", "stripe", "sweep"; mark: "mark" | 0 → 0 | consistent | none |
| main | AT8-4 | main: front, lane, mark | front: "mark front"; lane: "lane", "lanes"; mark: "mark" | 0 → 0 | consistent | none |
| main | AT10-2 | main: front, mark, ring | front: "mark front"; mark: "mark"; ring: "ring", "ticks" | 0 → 0 | consistent | none |
| main | AT22-5 | bolt: disk; shards: Bolt line, disk, front, mark | Bolt line: "bolt lines", "line before release", "shard line", "shard lines", "thin lines"; disk: "disk", "disks"; mark: "ground mark" | 6 → 0 | consistent | times: the Single Bolt text is rewritten (old and new quoted above); dev: "off the bolt line" → "off the path of the bolt"; Reduce Motion note: "no line before release; the shard lines step their fronts at 0, 50, 90% of the shard tell" |
| main | AT28-5 | main: front, lane, mark | front: "mark front"; lane: "lane"; mark: "mark" | 0 → 0 | consistent | none |
| main | FR-cone | main: cone, front, mark | cone: "cone"; front: "mark front", "stripe", "sweep"; mark: "mark" | 0 → 0 | consistent | none |
| main | FR-lane | main: front, lane, mark | front: "mark front"; lane: "lane", "lanes"; mark: "mark" | 0 → 0 | consistent | none |
| tk | AT1-3 | main: ring | cone: "cone"; front: "mark front"; mark: "ground mark"; ring: "circle" | 4 → 0 | consistent | R6 note and dev: "fan tip" → "tip of the hit shape", "fan centre line" → "centre line of the hit shape", "Cone apex" → "apex of the hit shape"; Reduce Motion note as AT1-1 |
| tk | AT22-5 | bolt: javelin; shards: Bolt line, disk, front, mark | Bolt line: "line before release", "shard line", "shard lines", "thin lines"; mark: "ground mark" | 2 → 0 | consistent | Reduce Motion note as main AT22-5 |
| tk | AT28-5 | main: front, lane, mark | front: "mark front", "sweep"; lane: "lane"; mark: "mark" | 0 → 0 | consistent | none |


Two findings were not in PCD18:
- The Reduce Motion copy line read "mark front steps at 0, 50, 90% of the tell" on all five unmarked clips. Those clips have no front to step. It is now a per-clip `rmMarks` field. Clips with a mark keep the old text unchanged.
- AT3-1's "(pale fan seam pushes out from the shield face to the rim)" described a cone tell that is not drawn. It is dropped, and its numbers stay.

Left as is (working picks):
- The `.live` readout ("frame … t … loop … tell … key shown … p … fill …") shows state, not paint.
- The page header line "Floor, marks, crowd and timing are made by code" is page-level and true for the page.
- The `extra` field is never shown.
- Code comments are not shown text.

## 3. Attribution (house rule 21)

All 7 shown markNotes now read "(Project Planner's ruling MW1.x)" instead of "(RULING-MARKS-WHO MW1.x)". They are on main AT1-1, AT1-3, AT2-3, AT3-1 and AT22-5, and on tk AT1-3 and AT22-5.

MEASURED with `attrcheck.py`:
- FAM-2b: 72 captions cite MW; 0 lack "Project Planner's ruling MW"; 0 name Brandon.
- Must-fail, FAM-2: 72 captions cite MW; all 72 lack the attribution.

No words of Brandon's are quoted anywhere.

## 4. Proofs (all MEASURED)

| Proof | Must pass (FAM-2b) | Must fail | File |
|---|---|---|---|
| No Bolt line before release, main AT22-5 | 0 of 3048 frames with a mark. Also 0 on AT1-1 (1740), AT1-3 (3828), AT2-3 (1968) and AT3-1 (2040), and on tk AT1-3 (1800) and AT22-5 (1530). Same numbers as FAM-2. | Same build with `unmarked`/`noGroundMark` forced false: AT22-5 540 of 3048; AT1-1 576; AT1-3 576; AT2-3 708; AT3-1 708; tk AT1-3 288; tk AT22-5 270 | proofs/nomark_result.txt |
| Command stream unchanged against FAM-2, every clip | 0 differing frames on all 13 main clips (40932 frames) and all 3 tk clips (4710) | FAM-2 against FAM-1: main AT22-5 540 of 3048 differ, the other 12 clips 0. Forced-mark tk against FAM-2b: AT1-3 288, AT22-5 270, AT28-5 0. | proofs/stream_compare.txt |
| Frame CSV | byte-identical to FAM-2, main (6815377 B) and tk | (the CSV must-fail is the flash check below) | (cmp) |
| Flash on touch | 0 rows break the rule, main 40932 rows and tk 4710 | flash one frame late: 456 rows break (main), 36 (tk) | proofs/flashcheck_fam2b.txt |
| Stamps | `python3 tools/stamp.py`, then `--check`: "stale stamps: none" | copy with one byte added to app.js: "stale stamps: ['index.html']" | (shell) |
| Texts by rule | 0 contradictions | FAM-2 texts: 29 | proofs/tc_fam2*.txt |
| Attribution | 0 unattributed, 0 Brandon | FAM-2: 72 unattributed | proofs/attrcheck.txt |
| JS syntax | `node --check` passes on all 11 JS files | | |

The stream probe is deterministic. MEASURED: three independent runs, FAM-1, FAM-2 and FAM-2b, agree on every frame of the 12 clips FAM-2 did not touch. The same holds for the tk page.

## 5. Files

- `lda_fam_2b_vs_lda_fam_2.patch`: 7 files (app.js, app_tk.js, clips.js, clips_family.js, clips_tk.js, index.html, tk.html; the two HTML files carry stamps only). It applies with `patch -p2` inside a copy of `fam2/site`, and `diff -r` against `fam2b/site` is then identical. MEASURED.
- `lda_fam_2b_vs_live.patch`: the whole stack against `bd7_base/site`. It applies the same way and the result is identical. MEASURED.
- `lda_fam_2b_sha256.txt`: the 15 site files plus 222 img files. It verifies with `sha256sum -c` in `fam2b/site`. The img lines are identical to FAM-2's and to live's. MEASURED.
- `phone_AT22-5_f74_caption.png`
- `proofs/`: textcheck.py, attrcheck.py, cmpstream.py, pre.js, probe.js, texts.js and the result files.

Free disk at 16:58 MT: 2,883,915,776 B. MEASURED.

## 6. Open

- UNKNOWN: the full text of RULING-MARKS-WHO is not on my machine. The MW numbers come from the captions already approved and from root's messages.
- PROPOSAL: the wording "hit shape Cone 0.75 L, 55 deg, not drawn (MW1.3)" keeps the plan's numbers visible for reviewers. If Planner prefers the numbers gone, it is a one-line change per clip.
