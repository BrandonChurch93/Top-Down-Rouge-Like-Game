# PAB81 row 33: AT4-3_m2_t1_bare_r1_t1 (horse_builder_b)

painter_ab, read only. The runner is job81r.py, unchanged from the row-32 hand-in, and the loader is load81.py. The full record is PAB81-ROW33.tsv. Every detector was proved again on this parent, with no rule changed. Root's working picks; not Brandon's rule, not an approval. A count is not an approval; only Brandon approves a look.

## Inputs (MEASURED, asserted)
| file | bytes | sha256 |
|---|---|---|
| AT4-3_m2_t1_bare_r1_t1.webp (VP8L, 1672x941) | 2,132,902 | 8ae7c34e…b250cf |
| parent AT4-3_m2_t1.webp | 558,958 | 6d1fd8ed…5c0180 |
| key AT4-3_m2_t1_unwitnessed_key_r1.png (mode 1) | 459 | 0318c15f…32cb0d |
| m12 / m9 | as for row 32 | asserted |

The masks are mode L and binary, and their counts and boxes equal root's. The key has 157 px in 3 pieces, as root listed: 124 px in [355,439,382,477), 23 in [1190,446,1199,458) and 10 in [1184,465,1193,475).

The footprint shares 0 px with body, unresolved and UF. Not in root's list (MEASURED): unresolved and UF share 37 px. The old mark lies 22,066 px in fp, 4,510 in UF and 0 in neither.

## Registration, definition 03 (MEASURED)
- m12: 0,0 from 37 anchors, largest residual 1 px. Quiet-floor error after the sigma-25 blur is 1.34, 0.99 and 1.18 /255. Registered.
- m9: 0,0 from 44 anchors, residual 0 px. The same error is 2.88, 2.62 and 3.53 /255. Registered.

## Bins (definition 02)
| part | bin | measure | proof |
|---|---|---|---|
| a. | passed | 0 changed px outside fp, in body, in unresolved and in UF. 35,173 of 35,372 fp px changed | One px planted in each of no mask, body, unresolved, UF and fp read 4/1/1/1/1, with 35,371 equal: proved |
| b. lane colour | passed | 0 still hits in fp off the key and 0 in the no-mask ring; the parent has 16,832 in fp off the key | Must-fail: 20,088 of 26,576 old-mark px hit. Must-pass: 0 of 102,521 clean px near the window, and 0 of 1,414,328 in the frame. Proved |
| b. white stroke | passed | 0 off the key and 0 in the ring; the parent has 1,807 | Must-fail: 1,863 hit; 0 near the window, 91 in the frame. Proved |
| b. white tint | passed | 0 off the key and 0 in the ring; the parent has 1,640 | Must-fail: 1,918 hit; 0 near the window, 26 in the frame. Proved |
| c. | not judged | measured only, below | yardsticks at dx +1 dy +87 and dx +17 dy −81 |
| d. | passed | 0 novel-colour px off the key, 0 dark patches | Plants read: yellow 36/36, blue 25/25, body 32/64, m12 pose piece 35/100, shadow 195/280. Must-pass on both yardsticks: 0 and 0. Proved |

## Equal px and key (MEASURED)
- 199 fp px equal the parent, 157 of them on the key and 42 off it.
- The 42 off the key are single px or pairs, the largest 2 px. Places such as [1133,437), [832,472), [794,442) and 1 px places at x 1168 to 1183: these are px where the moment equals the parent exactly. All 42 are in the m12 or m9 part.
- Key px changed: 0 of 157.

Held on purpose, counted apart and not a fault of the take:
- On the key: lane 69 px, all unchanged, in [356,449,362,458) 28, [355,459,363,470) 23, [1190,450,1196,457) 16 and [1184,465,1186,467) 2. Stroke 8 and tint 10, all unchanged.
- In UF, the far end: lane 3,187 px (parent 3,187), stroke 48 (48), tint 268 (268), all unchanged.
- Novel colour on the key: 65 px, in [355,449,362,469) 51 and [1190,450,1195,456) 14. These are the key's own kept mark.

## b. by place (MEASURED, still hits / parent hits / px)
| place | lane | stroke | tint |
|---|---|---|---|
| fp, m12 part | 0 / 14,733 / 30,564 | 0 / 1,795 | 0 / 1,523 |
| fp, m9 part | 0 / 2,099 / 4,651 | 0 / 12 | 0 / 117 |
| ring, no mask | 0 / 0 / 20,255 | 0 / 0 | 0 / 0 |
| ring, body | 0 / 0 / 68 | 0 / 0 | 0 / 0 |
| ring, unresolved | 0 / 0 / 24 | 0 / 0 | 0 / 0 |
| ring, UF (apart) | 434 / 434 / 1,104 | 32 / 32 | 42 / 42 |
| body in window | 38 / 38 / 1,382 (unchanged) | 0 / 0 | 0 / 0 |
| unresolved in window | 0 / 0 / 78 | 0 / 0 | 0 / 0 |

The source moments in fp (MEASURED): m12 has 357 lane px in 13 places, the largest [1082,439,1093,478) with 237 px. None of them lies in the part the still shows from m12. m9 has 0 lane, stroke or tint px in fp.

## c. Measured, not judged (L*, sigma-1, 4 px bands, floor only, UF left out)
| measure | still | parent (mark in) | yardstick 1 | yardstick 2 |
|---|---|---|---|---|
| edge step, top | −0.41 | 0.01 | −1.32 | −0.57 |
| edge step, bottom | 1.68 | 0.46 | 1.22 | −0.59 |
| edge step, left end | 6.20 | 7.34 | 2.30 | 1.29 |
| edge step, right end | −1.51 | −0.46 | −2.75 | −0.62 |
| join step (m9 − m12); RGB m12 85.2,72.3,52.7 / m9 84.5,72.2,53.3 | 0.33 | – | −2.16 | 2.95 |
| key piece 1 [355,439,382,477): kept − painted; RGB 119.9,67.5,65.4 / 83.2,71.3,49.4 | 4.29 | – | −1.49 | 0.85 |
| key piece 2 [1190,446,1199,458); RGB 130.4,75.7,81.3 / 84.1,68.6,51.3 | 5.91 | – | −5.98 | 0.66 |
| key piece 3 [1184,465,1193,475); RGB 87.0,56.5,51.1 / 84.0,69.4,56.0 | −2.37 | – | −3.27 | −1.82 |
| texture ratio, whole fp | 0.971 (4.543/4.679) | 2.599 | 0.965 | 1.016 |
| texture ratio, m12 part | 0.956 | – | 0.982 | 0.962 |
| texture ratio, m9 part | 1.013 | – | 0.832 | 1.325 |

How the join was found (MEASURED): each fp px was compared, by exact three-channel equality, with m12 and with m9.
- m12 only: 30,482 px [359,433,1081,484). m9 only: 4,650 px [358,437,1202,480). Both: 83 px. Neither: 157 px, which is exactly the key.
- The painter STATED m12 on 30,564 and m9 alone on 4,651. My m12-or-both count is 30,565 and my m9-only count is 4,650.
- The offset is 0: equal px need no offset.
- The join runs near x 1081 (bands of 345 and 218 px). A short m9 strip also runs along the left end at x 358 to 363.
- The key pieces keep the mark's red and white (key RGB above). A step there is the kept mark itself.

## d. (MEASURED)
- Novel colour off the key: 0 px. Dark patch: 0. No body, prop, glob, splash, cast shadow or mark is located in fp by the proved readers.
- Moment-difference reader: NOT proved (on the two yardsticks the moments differ on 967 and 1,238 px). As a locator only: 3,144 px in 16 places, mostly in the m9 part [1080,437,1202,479). Its counts move no bin.
- At 200% (STATED, my view), the join crop at x 1081 shows floor grain on both sides. The left-end crop shows the kept key stub by the toad's foot.
- Whether the floor reads as a patch is a look question for blind seats.

## Crops (200%, parent | still)
- PAB81-ROW33-AT4-3_m2_t1_bare_r1_t1-join-parent-still-200pct-native-315-413-435-504.png: the runner's pick, centred on the left-end strip.
- PAB81-ROW33-AT4-3_m2_t1_bare_r1_t1-join-x1081-parent-still-200pct-native-1020-413-1140-504.png
- PAB81-ROW33-AT4-3_m2_t1_bare_r1_t1-left-end-parent-still-200pct-native-335-413-485-504.png
- PAB81-ROW33-AT4-3_m2_t1_bare_r1_t1-right-end-UF-parent-still-200pct-native-1102-413-1393-504.png
