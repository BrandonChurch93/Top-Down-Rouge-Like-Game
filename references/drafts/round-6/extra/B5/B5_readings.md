# B5: 7 code-only joins, readings for desk and Planner

MEASURED on native RGB with the same widened geometry for old and new. Danger = danger_check.py window in the traced old footprint minus the traced matte. Δa* = absolute mean difference against the 40 px clean ring and is informational only. Seam = channel-mean absolute RGB difference across 8 px inside/8 px outside, blurred separately at 15 px, after omitting both posed silhouettes and shadows. Limit = paired markless m3 +3 of 255. The tolerance columns give maximum movement under one-pixel shifts and game-width resize/return with Lanczos or Bicubic; seam tolerance includes movement of the paired control. Centered 0 may move above 0 under those probes.

| No. / moment | Take | Window px (± tol) | Δa* (± tol) | Seam / limit (margin ± tol) |
|---|---|---:|---:|---:|
| 01 AT163-2_m1 | Old failed t2 | 54 ± 10 | 0.718 ± 0.034 | 1.283 / 4.108 (+2.825 ± 0.154) |
| 01 AT163-2_m1 | New wider join | 0 ± 7 | 0.014 ± 0.021 | 1.537 / 4.108 (+2.571 ± 0.171) |
| 02 AT163-2_m2 | Old failed t2 | 0 ± 1 | 0.704 ± 0.029 | 0.998 / 3.467 (+2.469 ± 0.163) |
| 02 AT163-2_m2 | New wider join | 0 ± 1 | 0.099 ± 0.037 | 1.720 / 3.467 (+1.747 ± 0.223) |
| 03 AT165-2_m1 | Old failed t2 | 1248 ± 49 | 1.474 ± 0.013 | 1.169 / 4.352 (+3.183 ± 0.118) |
| 03 AT165-2_m1 | New wider join | 0 ± 52 | 0.929 ± 0.016 | 1.428 / 4.352 (+2.923 ± 0.547) |
| 04 AT165-2_m2 | Old failed t2 | 326 ± 27 | 1.092 ± 0.024 | 0.947 / 4.417 (+3.470 ± 0.735) |
| 04 AT165-2_m2 | New wider join | 0 ± 18 | 1.223 ± 0.023 | 2.562 / 4.417 (+1.854 ± 0.756) |
| 05 AT167-2_m1 | Old failed t2 | 308 ± 37 | 1.328 ± 0.021 | 0.717 / 3.882 (+3.165 ± 0.172) |
| 05 AT167-2_m1 | New wider join | 0 ± 6 | 0.106 ± 0.018 | 0.862 / 3.882 (+3.021 ± 0.182) |
| 06 AT167-2_m2 | Old failed t2 | 285 ± 28 | 0.348 ± 0.006 | 0.058 / 4.228 (+4.169 ± 0.816) |
| 06 AT167-2_m2 | New wider join | 0 ± 0 | 0.074 ± 0.005 | 0.546 / 4.228 (+3.682 ± 0.713) |
| 07 AT169-2_m1 | Old failed t2 | 306 ± 22 | 1.955 ± 0.038 | 3.142 / 3.362 (+0.220 ± 0.246) |
| 07 AT169-2_m1 | New wider join | 5 ± 4 | 2.005 ± 0.046 | 3.165 / 3.362 (+0.197 ± 0.311) |

LR229 notes: among the six centered zeros, five acquire 1–52 danger-window pixels under a tested perturbation. AT167-2 m2 stays zero across the tested variants. AT169-2 m1 is nonzero (5 ± 4), and its seam margin is a tie (+0.197 ± 0.311). A zero in the study mask is not proof that no old paint remains; see below. The AT163 m2 old failed take also reads zero in that same mask.

## Exact copy, fringe and author observations

All outputs decode losslessly. Native RGB is identical to Round 5 outside the join mask and the listed 3 px fringe recolours. Every other matte pixel is unchanged. The source was the already-drawn t1 floor, integer registered, not rescaled, and retains the shadow as painted in that floor. AT165 t1s are one column narrower and m1 uses a (+1, 0) integer shift; the sampled area is entirely in bounds.

| No. / moment | Window in changed floor | Window in entire floor mask | Fringe: changed / still in window after recolour | Unchanged window px in traced matte (inner 3 px / deeper), near the footprint | Author observation at review scale (not a desk tick) |
|---|---:|---:|---:|---:|---|
| 01 AT163-2_m1 | 0 | 0 | 21 / 0 | 31 / 119 | Crimson line and red floor between and under the boots and beside the hook. |
| 02 AT163-2_m2 | 0 | 0 | 0 / 0 | 1 / 5 | Crimson line and red floor under the front sole, behind both boots and near a lantern. |
| 03 AT165-2_m1 | 0 | 0 | 0 / 0 | 274 / 303 | Red patches in the gaps around the lowered gold standard and below its points. |
| 04 AT165-2_m2 | 0 | 0 | 0 / 0 | 53 / 70 | Red floor under the standard, behind the head and a pale patch among the points. |
| 05 AT167-2_m1 | 0 | 0 | 98 / 0 | 11 / 0 | Clear red mark under the forefoot; red flecks below the tusks and trunk. |
| 06 AT167-2_m2 | 0 | 0 | 0 / 0 | 0 / 0 | Small pink crescent at the base of the spray, visible in the 200% crop. |
| 07 AT169-2_m1 | 5 | 5 | 40 / 0 | 6 / 96 | Red floor under both boots, through the cape gaps and at the sword tip. |

The excluded matte is a manual trace of an opaque Round 5 frame, not a source alpha channel for that pose. It includes some visibly red floor through pose and prop gaps. These pixels are not exempt as inherited body paint. The separate standalone-cutout measurements do not identify which residual pixels are body versus floor. Keep the exact Round 5 bytes and draft caption `mark not to scale, see plate` on any unapproved or failed moment. The numbered board has no verdicts; no tile was changed.

## Inherited Round 5 body identities

MEASURED once per separate named clean cut-out with its own alpha, at native size. Final game-size cut-out share UNKNOWN. This does not measure or reclassify the posed raster.

| Affected strip | Named body | Pixels in window / body pixels (native share) |
|---|---|---:|
| AT163-2 | EN67-2 Drowned Bell-Captain | 0 / 542,216 (0.000%) |
| AT165-2 | EN69-2 Sand-Khan of the Jackals | 0 / 693,597 (0.000%) |
| AT167-2 | EN71-2 Mammoth Bull | 0 / 973,256 (0.000%) |
| AT169-2 | EN73-2 Marshal of Ruin | 3,805 / 708,853 (0.537%) |

Draft fringe note where a recolour occurred: `Old floor-mark colour only moved out of the danger window in the 3 px traced fringe; lightness kept before RGB rounding.` The measured maximum absolute L* movement after 8-bit RGB rounding is 0.172 across the 3 affected joins. Deep body or prop pixels were not recoloured. See candidate_construction.json for exact source hashes, shifts, counts and CLI records.
