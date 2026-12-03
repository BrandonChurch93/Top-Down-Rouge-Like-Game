# PAB81 row 34: AT4-3_m3_t1_bare_r1_t1 (knight_builder_b)

painter_ab, read only. Runner: job81r.py, unchanged from rows 32 and 33. Loader: load81.py. Full record: PAB81-ROW34.tsv. Every detector was proved again on this parent, with no rule changed. Root's working picks; not Brandon's rule, not an approval. A count is not an approval; only Brandon approves a look.

## Inputs (MEASURED, asserted)
| file | bytes | sha256 |
|---|---|---|
| AT4-3_m3_t1_bare_r1_t1.webp (VP8L, 1672x941) | 2,056,046 | 9e3f89d8…fd0172 |
| parent AT4-3_m3_t1.webp | 501,830 | ea3f11e9…2f981f5d |
| key AT4-3_m3_t1_unwitnessed_key_r1.png (mode 1, 114 px) | 397 | in the tsv |
| m12 / m9 | as for row 32 | asserted |

- The masks are mode L and binary, and their counts and boxes equal root's.
- The key has 114 px in 2 pieces, as root gave: 82 in [361,467,391,477) and 32 in [1197,437,1204,447).
- The footprint, body, unresolved and UF share 0 px pairwise.
- Old mark: 22,038 in fp, 4,897 in UF and 34 in neither, those in [360,447,371,472). All 34 lie in unresolved_r1 and are unchanged.

## Registration, definition 03 (MEASURED)
- m12: translation 0,0 from 38 anchors, largest residual 1 px. Quiet-floor error after a sigma-25 blur is 1.65, 1.50 and 1.24 /255. Registered.
- m9: translation 0,0 from 46 anchors, residual 0. The same error is 0.87, 0.94 and 1.50 /255. Registered.

## Bins (definition 02)
| part | bin | measure | proof |
|---|---|---|---|
| a. | passed | 0 changed px outside fp, in body, in unresolved and in UF. 35,054 of 35,212 fp px changed | One px planted in each of no mask, body, unresolved, UF and fp read 4/1/1/1/1, with 35,211 equal: proved |
| b. lane colour | passed | 0 still hits in fp, 0 in the no-mask ring (parent 17,610 in fp off the key) | Must-fail: 21,378 of 26,969 old-mark px hit. Must-pass: 0 of 96,956 clean px near the window, 0 of 1,416,155 in the frame. Proved |
| b. white stroke | passed | 0 in fp, 0 in ring (parent 2,522) | Must-fail: 3,049 hit; 0 near the window; 180 in the frame. Proved |
| b. white tint | passed | 0 in fp, 0 in ring (parent 2,249) | Must-fail: 2,696 hit; 0 near the window; 37 in the frame. Proved |
| c. | not judged | measured only, below | yardsticks at dx +7 dy +77 and dx +19 dy −83 |
| d. | not judged | 0 novel-colour px; 1 dark place [708,472,715,477), 28 px, for attribution | Plants read: yellow 36/36, blue 25/25, body 46/64, m12 pose piece 85/100, shadow 214/280. Must-pass on both yardsticks: 0 and 0. Proved |

## Equal px, key and far end (MEASURED)
- 158 fp px equal the parent: 114 on the key and 44 off it, in 1 to 2 px places. The largest off the key are [1156,443) and [1070,437), 2 px each. In these px the moment itself equals the parent.
- Key px changed: 0 of 114.
- The key pieces show no lane, stroke or tint hits: 0 each.
- Held in UF (apart, not a fault of the take): lane 3,766 px in one place [1185,444,1374,472), the same as the parent's 3,766. Stroke 527 (parent 527), tint 446 (parent 447). All on unchanged px.

## b. by place (MEASURED, still hits / parent hits / px)
| place | lane | stroke | tint |
|---|---|---|---|
| fp, m12 part | 0 / 15,002 / 29,847 | 0 / 2,192 | 0 / 1,879 |
| fp, m9 part | 0 / 2,608 / 5,251 | 0 / 330 | 0 / 370 |
| fp, on key (apart) | 0 / 0 / 114 | 0 / 0 | 0 / 0 |
| ring, no mask | 0 / 0 / 20,031 | 0 / 0 | 0 / 0 |
| ring, body | 0 / 0 / 497 | 0 / 0 | 0 / 0 |
| ring, unresolved | 0 / 2 / 100 | 0 / 0 | 0 / 0 |
| ring, UF (apart) | 306 / 306 / 733 | 33 / 33 | 51 / 52 |
| body in window | 0 / 0 / 2,344 | 0 / 0 | 0 / 0 |
| unresolved in window | 0 / 2 / 126 | 0 / 0 | 0 / 0 |

The 2 parent lane hits in unresolved sit on unchanged px. The still reads 0 there because the run-of-4 rule breaks once the fp px beside them are painted. This is a limit of the detector, not a change.

Source moments in fp (MEASURED): m12 has 379 lane px in 13 places, the largest [1082,437,1094,480) with 252 px. 0 of them lie in the part the still takes from m12. m9 has 0 lane, stroke or tint px in fp.

## c. Measured, not judged (L*, sigma-1, 4 px bands, floor only, UF left out)
| measure | still | parent (mark in) | yardstick 1 | yardstick 2 |
|---|---|---|---|---|
| edge step, top | −0.49 | 0.73 | −0.27 | 0.72 |
| edge step, bottom | 0.26 | −0.10 | 0.35 | −0.53 |
| edge step, left end | −5.72 (251 in / 63 out px) | −2.30 | 0.18 | −0.92 |
| edge step, right end | −3.37 | 0.16 | −0.48 | −1.21 |
| join step (m9 − m12); RGB m12 83.7,71.9,57.6 / m9 85.2,72.7,57.1 | 0.33 | – | 0.47 | −0.53 |
| key piece [1197,437,1204,447) 32 px, kept − painted; RGB 88.6,74.3,60.3 / 89.8,75.1,59.4 | 0.02 | – | −3.80 | 0.48 |
| key piece [361,467,391,477) 82 px; RGB 93.1,75.3,51.4 / 83.7,70.9,49.5 | 1.74 | – | 1.68 | 1.68 |
| texture ratio, whole fp | 1.066 (4.509/4.230) | 3.137 | 0.972 | 1.034 |
| texture ratio, m12 part | 1.057 | – | 0.990 | 0.980 |
| texture ratio, m9 part | 1.115 | – | 0.860 | 1.304 |

How the join was found (MEASURED): I compared each fp px with m12 and with m9 by exact three-channel equality.
- m12 only: 29,767 px [363,435,1075,482).
- m9 only: 5,251 px [1070,436,1198,481).
- Both: 80. Neither: 114, which is exactly the key. Offset 0.
- The join is between x 1066 and 1079, with bands of 168 and 170 px.

The painter STATED m12 on 29,847 px [363,435,1075,482) and m9 on 5,251 px [1070,436,1198,481). That matches my m12-or-both count (29,847) and my m9-only count (5,251).

## d. (MEASURED, and STATED where said)
- Novel colour: 0 px.
- Dark patch: [708,472,715,477), 28 px. The parent is also dark there on 1.00 of it, and 0.00 of it lies next to the body.
- At 400% (crop with parent, still, m12 and m9), it is the same floor crevice as on row 32, just below the old mark's lower edge. The parent and m12 show it at those px (STATED, my attribution; a locator is not ownership).
- Moment-difference reader: NOT proved, because the moments differ on 1,673 and 1,282 yardstick px. As a locator only: 3,415 px in 15 places, mostly in the m9 part [1080,437,1198,481). It moves no bin.
- At 200% (STATED, my view), the left end by the toad shows floor with no red left in the still.
- The look goes to blind seats.

## Crops
- PAB81-ROW34-AT4-3_m3_t1_bare_r1_t1-join-parent-still-200pct-native-1012-415-1132-502.png
- PAB81-ROW34-AT4-3_m3_t1_bare_r1_t1-left-end-parent-still-200pct-native-341-415-491-502.png
- PAB81-ROW34-AT4-3_m3_t1_bare_r1_t1-right-end-UF-parent-still-200pct-native-1104-415-1395-502.png
- PAB81-ROW34-AT4-3_m3_t1_bare_r1_t1-d-place1-parent-still-200pct-native-700-464-723-485.png
- PAB81-ROW34-AT4-3_m3_t1_bare_r1_t1-d-place1-parent-still-m12-m9-400pct-native-680-450-745-495.png
