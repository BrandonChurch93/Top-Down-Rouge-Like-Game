# PAB82 row 33: AT4-3_m2_t1_bare_r3_t1, the later pass (horse_builder_b)

painter_ab, read only. Runners: job82.py, outline82.py and view82.py (a crop viewer), with load82.py; built from pab81/job81r.py, which is not edited. Records: PAB82-ROW33.tsv and PAB82-ROW33-OUTLINE.tsv. Root's working picks; not Brandon's rule, not an approval. A count is not an approval; only Brandon approves a look.

## Inputs (MEASURED, all asserted by bytes and SHA-256 as root bound them)
- First-pass take bare_r1_t1: 2,132,902 B.
- Second file bare_r2_t1: 2,132,862 B, VP8L.
- Third file bare_r3_t1: 2,132,618 B, VP8L.
- Raw call take call1_raw.png: 3,038,726 B, on the same 1672x941 grid.
- m7 AT96-3_m7_t1.webp: 539,526 B (VP8, lossy).
- Three keys and the two r2 masks, all mode L and binary.
- MEASURED: from_m7_key_r2.png is the same file as paint_fp_far_r2.png (same SHA, 5d075d98…).
- Mask counts: FAR 7,502 px [344,437,1382,481) and REST 674 px [332,439,1199,481). These equal RULE.txt.

## Keys (MEASURED)
- The three keys share 0 px pairwise. Their union equals FAR|REST: 0 px in the union outside the masks, and 0 px of the masks outside the union.
- Key m7 equals FAR px for px. Key call (564) plus key left (110) equals REST px for px.
- Key m7: every one of its 7,502 px equals m7 at shift (0,0) plus one offset, R −2, G −2, B −1.
- Key call: every one of its 564 px equals the raw call take at the same px plus one offset, R −6, G −7, B −5.
- Key left: all 110 px equal the first-pass take, in one place [332,456,350,480).

## Registration, definition 03 (MEASURED)
- m7 is registered at 0,0 from 44 anchors, with residual 0 px. Quiet-floor error after the sigma-25 blur is 4.78, 4.96 and 4.79 /255 on 1,388,422 px. Its pose locator has 4,427 px inside FAR|REST, which is the old mark that m7 lacks.
- The raw call take is registered at 0,0 from 44 anchors, with residual 0. Its error is 2.44, 2.84 and 2.64 /255. It equals the parent exactly on 0.12% of quiet floor, so it is a fresh picture, not a copy.

## Bins (definition 02)
| part | bin | measure | proof |
|---|---|---|---|
| a. | passed | 0 changed px outside FAR and REST | plants proved, see below |
| b. lane / stroke / tint | passed, each | 0 hits on the third file in FAR, in REST laid from the call, in REST left, and in the no-mask ring | each proved again on this parent |
| c. | not judged | measured only, below | no step or texture test has a proved must-fail |
| d. novel colour, dark patch | passed | 0 px each on the laid px | proved by plants and both yardsticks |
| d. body edge | not judged | the body locator is NOT proved | attribution STATED below |

Part a. in detail:
- The rule count is 0 changed px outside the masks. On body, on unresolved and on fp_r1 outside REST the count is also 0 each.
- FAR: 7,502 of 7,502 px changed. REST: 564 changed and 110 equal, the left px.
- Third file against the second: 0 changed px outside REST and 564 inside it.
- Second file against the first-pass take: 0 changed outside FAR and 7,502 inside.
- The proof planted one px each on a first-pass copy: in no mask, body, unresolved, fp_r1 outside REST, FAR and REST. It read 4/1/1/1/1/1 and is proved. The key split is proved too.

Part b. proofs on this parent:
- Lane must-fail: 20,088 of 26,576 old-mark px. Must-pass: 0 of 128,371 clean px near the window.
- Stroke must-fail: 1,863. Tint must-fail: 1,918. Both must-passes read 0.

## b. (MEASURED: third-file / first-pass / parent hits, of px)
| place | lane | stroke | tint |
|---|---|---|---|
| FAR | 0 / 3,060 / 3,060, of 7,502 | 0 / 24 / 24 | 0 / 255 / 255 |
| REST laid from the call | 0 / 196 / 196, of 564 | 0 / 32 / 32 | 0 / 23 / 23 |
| REST left (apart) | 0 / 0 / 0, of 110 | 0 | 0 |
| 12 px ring, no mask | 0 / 0 / 0, of 5,944 | 0 | 0 |
| ring, fp_r1 | 0 / 0 / 620, of 1,328 | 0 | 0 |
| ring, body | 17 / 17 / 17, of 805, at [336,447,342,451) | 0 | 0 |
| ring, unresolved | 0, of 64 | 0 | 0 |

- The 17 body px are on body_matte_r1, unchanged in all three pictures. They are the parent's own px.
- At 200% (crop far-end-…-1167-429-1390-489, panels parent | first pass | third file): the far end of the lane is gone in the third file (STATED).

## c. Measured, not judged (L*, sigma-1, 4 px bands, laid side minus other side; body and unresolved left out)
| edge | third file | yardstick 1 (dx +5 dy +87) | yardstick 2 (dx +37 dy −77) |
|---|---|---|---|
| laid vs no-mask floor (1,761 / 1,824 px) | 0.93; RGB 86.5,76.1,56.4 / 84.2,72.8,55.6 | 0.73 | −0.87 |
| laid vs first-pass paint (420 / 426 px) | −0.87; RGB 83.8,71.2,50.8 / 86.8,73.5,52.7 | 0.73 | −0.87 |
| m7 px vs call px, the join (286 / 186 px) | 0.90; RGB 81.5,70.4,51.0 / 79.2,66.7,43.8 | −2.12 | 4.18 |
| laid vs left px (112 / 86 px) | 2.51; RGB 75.5,64.1,45.3 / 71.7,57.7,38.2 | 3.87 | 1.32 |
| texture ratio, laid from m7 (in/ring) | 0.962 | 1.034 | 1.064 |
| texture ratio, laid from the call | 0.654 | 1.238 | 0.751 |

Limits:
- For the first two rows the yardstick measures the moved laid shape against all floor around it, so it gives one value for both kinds of neighbour.
- The call texture covers 564 px only.
- Edge against unresolved-adjacent floor: 0 px on the outer side, so no value.

## d. (MEASURED, and STATED where said)
Readers:
- Plants in the laid px: yellow 36/36, blue 25/25 and body patch 33/64 by the novel-colour reader. The cast-shadow plant read 104 of 360 by the dark reader.
- Must-pass on both yardsticks: 0 and 0.
- On the third file: 0 novel-colour px in the m7 part and 0 in the call part, and 0 dark patches.
- No toe, shadow, cue or mark is located in the laid px by the proved readers.

Body edge:
- The body locator (parent colour nearer a body colour than any floor colour) is NOT proved. It must-failed on only 145 of 592 matte-edge px, and it flags old-mark red, not body.
- Outline locator (PAB82-ROW33-OUTLINE.tsv, a locator, not proved): the parent's black outline runs outside body_matte_r1 all round. Outside the masks, 85% of the 1 px ring is dark (L* < 25), as are 88% of the 2 px ring, 72% of the 3 px ring and 56% of the 4 px ring. The masks start 2 to 4 px out from the matte.
- Mask px within 4 px of the matte where the parent is dark, by key:
  - laid from m7: 32 px in [344,439,356,456). Parent mean L* 13.7, third file 26.1; the outline's outer edge is lightened there.
  - laid from the call: 6 px in [353,479,359,480), with L* 23.6, the same in both.
  - left: 23 px in [332,456,344,468), unchanged.
- STATED, my 400% reading (crop body-edge-parent-overlay-third-…-328-434-372-484; panels parent | parent with matte in cyan and masks in yellow | third file): the toad's black outline hugs the cyan matte edge. The masks' left edge runs along it, about 1 to 2 px off it.
- STATED: on the 32 px of key m7 in [344,439,356,456), the parent shows the outer fringe of that outline. The third file still shows a continuous outline there, slightly lighter on its outer side.
- STATED: on the 6 call px in [353,479,359,480) and the 23 left px, the parent shows the dark floor and outline at the toad's foot.
- I name these as px where the parent shows the outline (body). It is a 400% reading, not a proved count; d. stays not judged on this part.

## Crops (bytes in SHA256SUMS-ROW33)
- far-end-parent-first-third-200pct-native-1167-429-1390-489
- call-px-1, 2 and 3 parent-first-third 400% (329-429-392-490, 1180-436-1209-468, 1174-455-1203-485)
- body-edge-parent-third-400pct-native-326-433-373-486
- body-edge-parent-overlay-third-400pct-native-328-434-372-484
