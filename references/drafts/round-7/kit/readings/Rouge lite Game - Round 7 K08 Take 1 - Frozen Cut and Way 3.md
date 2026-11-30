# Rouge lite Game: K08 take 1, frozen cut and separate Way 3 proof

MEASURED: the frozen cut passes the slot only. Checks 1 and 2 pass on the whole sheet: measured key (250,3,251), corner spread 3/4, frame p99 10/12, six pieces of six and no tiny islands. Minimum margin is 42 px, minimum gap 26 px, and nothing touches. Both minima miss the painter's 48 px target. Actual raw is 1,671 × 941 px, one pixel narrower than asked. Every part clears OCR, the dark fringe subcheck, and the 180 px keyed size floor.

## Frozen cut and painted names

| Painted piece | Cut size | Check 3, visible hue | Frozen checks 4, 5, 7 and 8 |
|---|---:|---|---|
| Slot | 415 × 414 | 0, PASS | Fixed whole; size PASS |
| Art well | 565 × 542 | 237, FAIL | Fixed whole; size PASS |
| Dark scroll track | 207 × 539 | 1, FAIL | Frozen file `scroll.thumb.webp`; wrong scan axis; 169/538 vs 360/540 and three marks, FAIL; endpoints and exports UNKNOWN |
| Gold scroll thumb | 206 × 539 | 581, FAIL | Frozen file `scroll.track.webp`; wrong scan axis; 161/539 vs 360/540 and two marks, FAIL; endpoints and exports UNKNOWN |
| Boss bar track | 734 × 191 | 28, FAIL | 663/190 vs 366/180, PASS; mirror 5.230 dE, 0.872% alpha mismatch, cap width delta 0.0052, PASS; three slices |
| XP bar track | 819 × 191 | 13, FAIL | 689/190 vs 362/180, PASS; mirror 2.882 dE, 0.439% alpha mismatch, equal cap widths, PASS; three slices |

Both bars have zero measured interior marks. There are 860 visible key-hue pixels across the five failing parts. The dark and gold scroll names are visually verified from their original positions and copied byte for byte under the painted names in the separate supplement. Their original filenames and check rows remain in the frozen record.

## Separate read down the scroll strips

- **Dark track, MEASURED:** Turning the original cut as the compose code does gives a 485 px run over 205 px depth, or 2.366 against 2.000. Four separate dark cross-depth marks fail the interior mark line. The pooled scan reaches the far edge and does not support a pair of caps. Checks 5, 8 and the Way 3 cap join remain UNKNOWN; no guessed crop was substituted.
- **Gold thumb, MEASURED:** The same oriented read gives 466/205 = 2.273 against 2.000, with no interior marks. Its 25/48 px top/bottom caps fail mirror tone at 22.872/10 dE; alpha difference 1.269% and relative cap width delta 0.112 pass. Three separate vertical crops show the measured slice positions, not eligible art.

## Checks 10, 11 and 13

The frozen check 10 row cannot test these parts: it is marked not applicable even though the order names Way 3. The frozen check 11 is UNKNOWN on every part with a run. The supplement uses the unchanged compose Way 3 lay at grain gain 0.35, with the K04 iron cut and K28 take 2 gold leaf as diagnostic inputs. It includes native median cross-sections and raw trace CSVs. The row comparison is a PROPOSAL, not a frozen threshold: the number of fully opaque rows whose slow L* spread exceeded their short-scale residual was 139/182 for boss, 152/182 for XP, 190/204 for dark scroll and 204/204 for gold scroll. These readings do not support a row-stability pass.

| Way 3 case | Greatest dE at the exact cap/run pair | Greatest dE in any complete ±2 pt window |
|---|---:|---:|
| Boss 225 × 16 pt upright | 2.755 | 50.573, FAIL |
| Boss approx. 300 × 16 pt sideways | 3.176 | 50.573, FAIL |
| XP 386 × 12 pt upright | 2.724 | 19.046, FAIL |
| XP approx. 836 × 12 pt sideways | 2.724 | 19.046, FAIL |
| Gold thumb, proposed 96 pt long × stated 6 pt wide | 24.034 | UNKNOWN: caps are only 2/4 px at phone scale |
| Dark track, 6 pt wide | UNKNOWN: endpoints absent | UNKNOWN: endpoints and phone lengths absent |

The large bar window peaks are inside painted caps, separate from the exact join values. The exact pairs also exceed the 2.0 phone threshold, so neither bar's current Way 3 joins pass. Separate wide computer lays show exact-join peaks of 5.466 and 4.422 dE for boss and XP; no phone verdict is inferred from those. The thumb's proposed lay has a visible join, but there are no stated phone length extrema and even this sampled length cannot fit both complete windows. No bounded reslice or experimental edge cut was made.

Check 13 is STATED, not a pixel check: this is the first take of the method and does not trigger the two-try method change. The holder is waiting for root's direction. The frozen record and game files are untouched.
