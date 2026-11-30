# Rouge lite Game: K13a take 3, unchanged cut and separate proof

MEASURED: the unchanged cut is **FAIL**. Check 1 corner spread is 5 RGB levels against 4, and check 3 has six visible key-hue pixels against zero. The measured 83/84 px caps also fail check 11 at 51.798 dE. The unchanged revision 5 bounded search finds a 127/152 px cut that passes checks 4, 5, 7 and 11 on all five phone boxes at 1.846 dE. That is a slice-only remedy, not a pass for the picture.

- **MEASURED, the six pixels:** zero-based raw row 462, x = 382, 1234, 1235, 1236, 1237 and 1239 (cut-local row 202). All six remain inside the second GrabCut matte of the same raw, on its outermost pixel row at those points; no raw key-hue hit was more than two pixels inside that matte. No repaint was made.
- **MEASURED, the 5 against 4 spread:** reducing only the upper-right corner's 6 × 6 green channel by one level in memory brings the spread to 4. The key, mask band, cut box and every alpha sample are identical: zero pixels change, maximum alpha difference 0/255. The real raw still fails the spread gate.
- **MEASURED, K28:** the diagnostic half-open box is [35, 0, 1339, 861], size 1,304 × 861 px. It can feed all three section 8 gold Way 3 grain samples in current code at the tested sizes: divider and scroll thumb fit without reflection, and the widest nominal escape track uses the built-in mirror tile. It is not an ordered replacement for the whole field.

## Frozen record

STATED: take 3 was one change of method, an edit of take 1. MEASURED: the raw is 2,172 × 724 px and its SHA-256 is `db328f0dc1d9c2b0f7bf9ae8c1a98f75f9a25e2422887b592c93466fa2b388b9`. The frozen cut used the recorded control calibration and found one keyed piece at [75, 260, 2097, 464], 2,022 × 204 px. Key hue, outer-frame p99 (9/12), keyed part count and bounds, and the separate dark-contour check all pass.

- **Checks 4–8:** MEASURED 1,855 px of plain run, 9.183 run/depth against 7.919, and zero marks. Matched caps read 6.927 dE p90, 0.195% alpha difference and 0.005 width difference as a fraction of height. The native reading is zero confirmed OCR hits; it cuts three parts and clears the 180 px keyed short-side floor.
- **Check 11 at the original slice:** MEASURED own-run 51.798 dE, edge-fed feather 28.230 dE and mirror 51.798 dE, all fail the 2 dE line. On the sideways 120 × 52 left middle band, the exact pair itself is 51.798 dE against an interior p95 of 0.568. Once the shadow rows are excluded this band no longer has enough valid rows, so its masked reading is UNKNOWN rather than a pass.
- **Revision 5 bounded reslice:** MEASURED the first check-11-only candidate, 95/152 px at 1.862 dE, fails cap width (0.279/0.150). The first candidate that also passes 4/5/7 is 127/152 px: 1,743 px of clean run (8.629/7.919), cap tone 6.530 dE p90, alpha 0.119%, width 0.123. The largest exact seam step after reslicing is 1.846 dE and some exact steps still exceed their quiet own-run p95 (highest ratio 3.574). The search is a 4 px grid from the measured ends plus exact terminal positions; smaller off-grid remedies are UNKNOWN. The holder's two suggested example boxes do not replace these five ordered boxes.
- **Other checks:** 9, 10, 12 and 14 do not apply to the ordered own-run button. Check 13 is STATED as one take after the method changed.

| Phone box | Original dE | 127/152 px reslice dE |
|---|---:|---:|
| Upright 120 × 56 pt | 51.119 | 1.499 |
| Upright 361 × 56 pt | 50.812 | 1.534 |
| Sideways 120 × 52 pt | 51.798 | 1.467 |
| Sideways 272 × 52 pt | 50.934 | 1.846 |
| Sideways Buy 272 × 56 pt | 50.538 | 1.846 |

## Current compose: repeat of the Job 3 proof

MEASURED on the same passing slice geometry but under the separate current `Kit.plate` path: the five phone boxes read 0.971–1.011 dE with the own run, 1.334–2.726 with the K04 face, and 1.011–4.704 with the K28 face. Both fields keep the cap, rim and alpha pixels byte for byte. The native rim depths are 32/33 px and mean sRGB is 242.38/170.21/15.84. The 15 unlabelled cards are 1:1: five frozen original/reslice pairs and ten current own-run/field pairs. The separate table includes the device extremes from Job 3 plus both starting and resliced geometry.

MEASURED: supplemental OCR on the 54 current-compose lays returns 12 one-hit FAIL results. Every one is a compact probe box over the left rivet or its immediate shadow, labelled “2” or “a”; the proof shows a rivet, not printed writing. The numeric flags are preserved separately from the native zero-hit result.

For the K28 size check, MEASURED native field-edge deltas are +0.549, −0.994, −0.978 and −0.995 L* (top, bottom, left, right). At 2 field px/pt the conservative output envelopes ask for 1,280 × 48 px of grain for `divider`, 708 × 24 px for the turned `scroll:thumb` run study, and 1,520 × 24 px for `bar.escape.track` nominally, before subtracting caps. The field sampler runs those and the escape track's +30% width case (1,976 × 24 px) without stretching the field; the latter two use the reflected half of the tile. The widest thumb layout remains UNKNOWN and the Way 3 visual seam remains unjudged. The whole 1,536 × 1,024 K28 field still fails the 4 dE far-apart tone line.

The cut, frozen diagnostics, native slice files, 444 seam rows, proof cards, and separate matte and field records are in the tar. Companion scripts read saved outputs and write only private scratch. No verdict or art approval changes.
