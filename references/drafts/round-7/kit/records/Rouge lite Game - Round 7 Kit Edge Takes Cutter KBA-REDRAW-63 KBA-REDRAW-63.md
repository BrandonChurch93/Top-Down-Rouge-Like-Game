# KBA-REDRAW-63 · ROOT ONLY

MEASURED: The unchanged REDRAW-62 test found 24 faulted outside lines across the 20 attached pictures. All 18 finder-listed outside lines fault, and six other outside lines fault. The three finder-listed inner lines are not judged. I made one size-preserving take per picture. All 80 literal outer edges pass on read-back; 22 of 24 newly exposed inward lines pass. Banner red and the parchment corner still fault at that first inward line. I stopped both after one take.

## What was proved before judging

MEASURED: The runner loads the exact REDRAW-62 counter by SHA-256 and runs its original controls before opening the packet. Its must-pass continuous and clear lines read 11 px in one run and 0 px in no runs against 11 inward; its must-fail reads 5 px in 3 runs against 11 inward. Exactly 60% and two runs remain passing boundaries. No inward support remains not judged. Additional controls proved the alpha bin boundaries, the crossing of two cleared lines at one corner, detection of off-line RGB mutations including on clear pixels, and a must-pass and a must-fail on the first newly exposed inward line. No new threshold was used to judge the art.

STATED: Ink means alpha above zero. A line faults at three or more ink runs and strictly less than 60% of the next inward line’s ink in the same span. A clear line with inward support passes. On a take, I tested all four literal outside lines and, separately, depth 1 against depth 2 wherever depth 0 was cleared. The latter is the first line exposed by the clear, not a crop. A run note is not a new verdict on the frozen cutter, and the pass and fault counts here do not move any bin.

MEASURED: The two stored input ZIPs, manifest, and 20 RGBA members all matched byte count, SHA-256, mode and dimensions. Each of the 21 finder entries matches on ink, runs, next-line ink, and the integer parts of the printed medians. I kept half-unit medians in the TSV for health, XP, small iron, banner red, the parchment corner and the turning plinth. Their fractional RGB readings do not enter the test.

## Outside lines and straight spans

MEASURED: The TSV records one whole-line check for each picture and side, and a separate straight-span row. I tested 26 straight spans from cutter receipts bound to the exact raster; the other 54 have no proved straight span on this grid. Of the 26, 10 pass, 8 fault and 8 have zero inward ink in that span and are not judged. No fault is added by a straight span alone. For field text on the right, the whole line faults but the bound straight span passes with only one run. On the two older cosmetic frames, the recorded rail spans do not reach supported ink at the first two outer depths; the whole-edge findings on those frames do not judge their straight rails. UNKNOWN: The composer’s runtime raster choice and any other authored straight span. I did not reuse a slice from different pixels, infer a span from width, or draw a live scene.

MEASURED: The six outside faults not listed by the finder are below. Alpha triplets are counts in the order ≥128, 32–127, and 1–31. The TSV gives the same alpha split for every fault and its next inward line, including faults on bound straight spans and the two promoted faults.

| Picture and side | Ink px / runs / inward ink px | Alpha bins: line → inward |
|---|---:|---|
| badge.iron.webp, left | 15 / 6 / 102 | 7/8/0 → 102/0/0 |
| field.text.field.webp, right | 14 / 4 / 302 | 14/0/0 → 302/0/0 |
| redraw/banner.red.banner.png, top | 16 / 6 / 56 | 7/2/7 → 12/1/43 |
| redraw/card.frame.cosmetic.frame_5_t2.png, right | 18 / 5 / 1050 | 18/0/0 → 1050/0/0 |
| redraw/panel.parchment.ornament.corner.png, left | 5 / 3 / 11 | 0/2/3 → 1/1/9 |
| ribbon.caption.ribbon.webp, right | 128 / 14 / 242 | 127/1/0 → 242/0/0 |

## The three inner finder lines

MEASURED: In all three, the first ink is at depth 0, so no line lies outside the first ink. Below are the other lines lying outside the finder’s inner line. Depths 1 or 2 on the attached pictures are counts only. The REDRAW-62 proof reaches the literal outside line; under the ordered single clear it also tests the one exposed line. It does not judge a deeper discontinuity behind ink.

| Picture and side | Depths outside the finder line: ink px / runs | Finder line, not judged |
|---|---|---|
| Banner red, top | 0: 16/6, fault; 1: 56/7; 2: 450/8 | Depth 3: 78/10, 503 inward |
| Cosmetic frame 5 t2, top | 0: 3/2, passed; 1: 74/3 | Depth 2: 203/57, 1244 inward |
| Parchment ornament corner, left | 0: 5/3, fault; 1: 11/4; 2: 31/7 | Depth 3: 26/8, 53 inward |

MEASURED: On A, red banner top depth 1 faults at 56 ink px in 7 runs against 450 inward, bins 12/1/43 against 15/1/434. Parchment left depth 1 faults at 11 in 4 against 31, bins 1/1/9 against 3/1/27. The cosmetic frame’s top depth 0 passes because it has only two runs; its separate right-side clear stays within the requested edge test. No deeper line was cleared on any of these.

PROPOSAL: Hold the two stopped takes as evidence, not as picks. Before ordering another clear or judging any of the three inner lines, establish which line is an exposed body edge versus intentional feather or ornament behind existing ink. Prove that distinction on a must-pass intact stepped or antialiased edge and a must-fail planted interrupted interior line, with the outer ink held, and prove that the proposed mask never crosses intact material. Until then these inner lines are not judged and no smaller take is proposed under this order.

## Takes and prior cut names

MEASURED: The size-preserving take cleared the union of each picture’s faulted outside lines. That is 24,497 selected pixel positions across the packet, with 2,909 changed RGBA tuples, including two formerly alpha-zero RGB tuples on banner red. All 7,080,770 off-line RGBA tuples are exactly unchanged across the 20 decoded takes. PNG and lossless WebP were verified after reading back the saved files; a second counter using consecutive groups verified edge rows and independently compared the decoded members from the stored ZIPs to the inputs. No take B, second clear, or re-cut was made.

MEASURED: An “exact” prior cut below means the current attachment is byte-identical to my cut or replay output. “Related only” means I cut the named earlier take and can compare it to this raster, but the exact installed take is UNKNOWN. The difference counts compare all four straight RGBA channels. The K22 replay used the old internal frame_3 name for the exact bytes now attached as frame_4. The table’s recheck is for cleared sides’ exposed whole lines only, not a blanket straight-span or on-screen pass.

| Attached picture | Side(s) cleared in A | First inward recheck | Prior cut from my record |
|---|---|---|---|
| badge.iron.webp | Top, left | Passed | Exact K30A t2 guide |
| bar.groove.track.track.webp | Top | Passed | Exact K29 t2 |
| bar.health.track.track.webp | Top | Passed | Exact K29 t1 |
| bar.xp.track.track.webp | Top | Passed | Related K08 t2, 14 px different on row 1; installed take UNKNOWN |
| button.small.gold.normal.webp | Bottom | Passed | Exact K14G t1 |
| button.small.iron.normal.webp | Top | Passed | Exact K14 t2 |
| cap.bumper.cap.webp | Top, right | Passed | Exact K26 t1 |
| card.frame.cosmetic.frame_2.webp | Left | Passed whole; straight unsupported | Exact K21 t2 |
| card.frame.cosmetic.frame_4.webp | Top | Passed whole; straight unsupported | Exact K22 t2 |
| chip.selected.webp | Top | Passed | Related K09 t2, 117 px different; installed take UNKNOWN |
| field.text.field.webp | Top, right | Passed | Exact K14 t2 |
| key.wide.cap.webp | Top | Passed | Exact K17B t1 |
| redraw/banner.red.banner.png | Top | Fault, stopped | Exact R3.13_t1 |
| redraw/bar.boss.track.track.png | Bottom | Passed | Exact R3.22_t2 |
| redraw/button.disabled.plate.png | Top | Passed | Related R3.3_t3, 1833 px different on row 0; installed take UNKNOWN |
| redraw/card.frame.cosmetic.frame_5_t2.png | Right | Passed | Related RA1.5L_t2 Lay B, 2666 px different; installed take UNKNOWN |
| redraw/panel.parchment.ornament.corner.png | Left | Fault, stopped | Exact R3.33_t1, cut 2 |
| redraw/plinth.turning_t2.webp | Top | Passed | Related R3.32_t2, 389 px different; installed take UNKNOWN |
| ribbon.caption.ribbon.webp | Top, right | Passed | Related K18B t1, 112 px different on right edge; installed take UNKNOWN |
| stepper.plate.plate.webp | Top | Passed | Related K18A t1, 12 px different on left edge; installed take UNKNOWN |

STATED: I was familiar with earlier stock and redraw views from cutter work. This order was by code only and adds no eye, look or live-placement verdict. The frozen verdicts remain the record. None of the twelve later composed reads started. No Git, generator, paint, or write under game was used.

## Reproduce

STATED: `PYTHONDONTWRITEBYTECODE=1 python kba_redraw63.py --prove` runs only the controls. Omitting `--prove` reads the three bound inputs, reads the prior named records and writes under scratch. The runner defaults to the sibling REDRAW-62 runner and verifies its SHA; use `--edge-counter` if it is elsewhere. The previous runner is included as a dependency, unchanged. Existing takes are verified and not replaced. The TSV identifies each take and stored ZIP by bytes and SHA-256 and keeps the off-line proof per file.
