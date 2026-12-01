# HBA-B8-r2: where I differ from the maker (look_developer_a)

Written at 21:04 Mountain Time. I opened the maker's report and lda_b8_r2_proofs.tgz between 21:02:48 and 21:03:53, after my table was saved and hashed at 21:02:48 (HBA-B8-r2-read.tsv, sha256 c2148baad74868ca36299857214ade1f437b516a9b0823fbb8c445bf7ea083cd). The table has not been edited since. The one reading I took after opening the report (the CSV) is in HBA-B8-r2-addendum.tsv.

## Where we differ

| # | Point | Maker (STATED) | Mine (MEASURED) | What the difference is |
|---|---|---|---|---|
| 1 | Point 7 | 0 wrong in every stress run (36 of 36 in R at 0.40, 774 of 774 out at 1) | 3 of 487 box readings, 2 effects: index and tk stress frame 192, effect 1, at 1.00 while 39.57 px and 21.24 px from the drawn missile px | At frame 192 the picture's alpha is 0.49999999999999734. The code's test, alpha × fade ≥ 0.5, says nothing is drawn. My px test, alpha ≥ 128/255, finds px. One 8-bit level decides it, so I bin it as a TIE and do not settle it. Everything else agrees: 0 wrong. |
| 2 | Point 7, step 1 effects | UNKNOWN whether its box-rule must-fail (5, 5 and 4 wrong) is the same as my 14 | My 14 step 1 readings are 8 distinct effects, and all 8 are now right | Only my side can answer this. The 8 are listed in the table. |
| 3 | Point 4 bin | 0 over, worst 3.491 px "main r5 alone f106"; binned as pass | The same count and worst. The worst is on r6 and r5 alike at f106. Bin TIE, because 3.491 px is inside my 0.5 px noise of the 3.856 px gate | The bin differs; the numbers agree. |
| 4 | Point 1, javelin shadow size | 21 to 22 × 10 to 11 px | 20 to 21 × 9 to 11 px. On index frames 87, 90 and 101 the height reads 9 px (1.6 px from 10.6) | The read rules differ: mine is the whole-px extent at half the inner alpha, through the centre. Mine is a TIE. |
| 5 | Point 1, shadow centre | offset ≤ 0.028 px (javelin), ≤ 0.016 px (shard) | ≤ 0.24 px (javelin), ≤ 0.35 px (shard) | Both pass the 0.5 px gate. Mine is the alpha-weighted centre from the pixels, which is coarser. |
| 6 | Point 1, soft edge | 90%-to-10% edge of 1 to 2 px, against "ruled feather 1.93 px" | Ramp width median 1.58 px (javelin), 1.53 px (shard), against 0.02 L = 1.93 px with a 0.5 px tolerance | The measures differ; both are inside. |
| 7 | Point 3, javelin tail | length 42.5 to 43.5 px; a0 0.597 to 0.604; width 7 → 3 px; end share 0.429 (main), 0.355 to 0.571 (tk) | length 43.0 to 44.0 px; a0 0.593 to 0.613; width fit start 6.00 to 6.37 px, end 1.93 to 2.23 px (end/start about 0.32 to 0.35) | Mine is an alpha-weighted width fitted along the tail, against SHOT_PICS h 6.316 px (6.316 and 2.105 px, 0.6 px tolerance). Every one of my 702 frames is inside. The maker's own whole-px read is coarse, as it says. |
| 8 | Point 3, shard tail width | start 3.75 to 5.75 px, end 1 to 3.5 px; end share 0.18 to 0.81 | start 3.40 to 3.81 px, end 1.10 to 1.49 px over 1,620 frames, against 3.61 and 1.20 px | Mine passes; the maker calls its own reading too thin to read finely. |
| 9 | Frame counts | 39 javelin and 90 shard frames per run (main r6, r5 and tk alone) | Shadows: 78 javelin and 85 shard clean shot-frames. Tails: 702 and 1,620 | The selection rules differ. Mine keeps only shadows with no cover and shards set apart, and reads tails on every hurting frame of every copy. |
| 10 | Words | 72 captions cite MW, all "Project Planner's ruling MW"; 0 name Brandon | 9 uses of "ruling" in the source text outside comments, all "Project Planner's ruling"; 0 Brandon | The units differ: the maker counts rendered captions, I count places in the code. Neither finds an exception. |
| 11 | Entry line 2 | Picture cut, middle 21 px: min 4.32, median 5.32, max 5.98 px; rendered main min 4, tk min 3.23 to 4.6 px; "4.0 px at the narrowest" | Picture alpha ≥ 0.5, middle 21 drawn px (65 source columns): 3.99 to 5.98 px; middle 21 source columns: 4.65 to 5.98 px | The window differs. My narrowest, 3.99 px, matches the maker's 4.0 px. I did not read a rendered frame. Not binned. |
| 12 | Highlight in red_green | not reported | Not judged. On frame 94, red_green reads 3.43 px and, with Highlight, 6.46 px, while its line px equal default's (which reads 6.10 px) | My reader's fault, not the build's: 54 of the new picture's 269 edge px are within 60 RGB of the red_green dark #0A1633. |
| 13 | Shard bright line | not reported | TIE, as in step 1: median of frames 2.23 px against 2.02 px; 36 of 1,620 frames are beyond 0.3 px, all inside the tie band | The shard is unchanged, so this is not new. |
| 14 | Step 1 tk any-alpha (340 against 5,103) | 332 by pixel square; did not reproduce my 340 | Not re-read in r2 | Step 1 only. Not a line of this read. |

## Where we agree

- Point 4, javelin: 0 of 753,474 over, worst 3.491 px = 0.0362 L; tk worst 3.432 px; at any alpha, 3.000 px (tk f107).
- Length: main 47 to 48 px, tk 47.14 to 48.51 px, a TIE within 1 px.
- Tip lead: up to 0.1407 L (tk), a TIE; middle offset -0.86 to +0.09 px.
- Point 2, danger colour: 0, and 0 within 40 RGB of #240812 at any alpha.
- Draw commands: 918 of 4,578 AT22-5 frames differ (612 main and 306 tk), and 0 elsewhere.
- Stamps: none stale.
- Patch plus shot files = the candidate (diff -r empty).
- CSV: read by me after opening the report, through the page's own ?dump=csv frame table, the text that "Save the frame table (CSV)" saves. Step 1 and r2 are byte for byte the same on both pages.
  - main: 6,817,249 B, sha256 bfc33a181ac9d8fb7f4fa43c2d8b7a4425afc37042937149859f47056fdada9e;
  - tk: 1,051,124 B, sha256 1342272d3c9b393817b5c1f10bda67567bf75ef3a0dcde5686ff64ab6716fbad.
  - Both match the maker's shas. Must-fail: one changed byte in a copy is caught on both pages. The bin is passed, recorded in the addendum because it was read after opening.
