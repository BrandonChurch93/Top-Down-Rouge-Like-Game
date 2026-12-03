# PAB81 row 32: AT4-3_m1_t1_bare_r1_t1 (look_developer_b)

painter_ab, read only. Runner job81r.py (from pab75/job75b.py; pab75 copies not edited), loader load81.py. Full record: PAB81-ROW32.tsv. Root's working picks; not Brandon's rule, not an approval. A count is not an approval; only Brandon approves a look.

A first run by job81.py is kept, renamed `_NOT-PROVED-a-plants-overlapped-unresolved-and-UF` (tsv and 4 crops). Its a.-proof failed: the "unresolved only" plant fell on one of 20 px that unresolved_r1 and unsupported_floor_r1 share. Its m12 registration also had only 2 anchors from 10 fixed spots. job81r.py changes four things: each plant sits in one mask only; anchors come from a 150 px grid; moment hits are given with their places; and the moment-difference reader is kept as an unproved locator. The counters themselves are the same.

## Inputs (MEASURED, all asserted)
| file | bytes | sha256 |
|---|---|---|
| AT4-3_m1_t1_bare_r1_t1.webp (VP8L, 1672x941) | 2,238,200 | 208dbeed…445819 |
| parent AT4-3_m1_t1.webp | 648,052 | 814a57c7…eef2a9 |
| key AT4-3_m1_t1_unwitnessed_key_r1.png (mode 1, 0 px) | 270 | fc9a2776…5864d2 |
| m12 AT4-3_m12_t1.webp (1671 wide; column 1671 no support, not stretched) | 569,250 | 34756df0…cb469552 |
| m9 AT4-3_m9_t1.webp | 556,722 | 10a6974c…2c4c87 |

The five masks are mode L and binary, and their counts and boxes equal root's. The footprint shares 0 px with body, unresolved and UF. MEASURED and not in root's list: unresolved and UF share 20 px. Old mark: 21,181 px in fp, 4,492 in UF and 19 in neither, those in [340,449,351,470).

## Registration, definition 03 (MEASURED)
- m12: translation 0,0, from 4 anchors, largest residual 0 px. Quiet-floor mean |RGB diff| after sigma-25 blur is 3.20, 3.92 and 3.24 /255 on 1,012,407 px. Registered.
- m9: translation 0,0, from 33 anchors, largest residual 1 px (one anchor best at dx −1). The quiet-floor figures are 4.96, 5.81 and 5.53 /255. Registered.
- Limit: the two moments' own floor grain differs from the parent's, so the unblurred anchor difference is 9 to 12 grey levels.

## Bins (definition 02)
| part | bin | measure | proof |
|---|---|---|---|
| a. | passed | 0 changed px outside fp, 0 in body, 0 in unresolved, 0 in UF. 34,491 of 34,492 fp px changed | One px planted in each of no mask, body, unresolved, UF and fp read 4/1/1/1/1, with 34,491 equal: proved |
| b. lane colour | passed | 0 still hits in fp, 0 in the no-mask ring (parent 14,429 in fp) | Must-fail: 16,839 of 25,692 old-mark px. Must-pass: 0 of 108,024 clean px near the window, 0 of 1,423,719 in the frame. Proved on this parent |
| b. white stroke | passed | 0 in fp, 0 in ring (parent 1,137 in fp) | Must-fail 1,166 old-mark px; 0 near the window. Frame spread: 149 px. Proved |
| b. white tint | passed | 0 in fp, 0 in ring (parent 875 in fp) | Must-fail 1,140; 0 near the window. Frame spread: 79 px. Proved |
| c. | not judged | measured only, below | yardsticks at dx +1 dy −87 and dx +1 dy +89 |
| d. | not judged | 0 novel-colour px; 1 dark place [707,471,715,476), 28 px, sent to 200%/400% attribution | Novel colour read the yellow, blue, body and m12-pose plants. Dark patch read the shadow plant (221 of 280). Must-pass on both yardsticks: 0 and 0. Both proved |

## Equal px, key and the far end (MEASURED)
- One fp px equals the parent, at [1154,475,1155,476). It is not on the key (the key has 0 px).
- Changed px in the key: 0 of 0.
- Old mark held in UF (apart, not a fault of the take): the still has 2,409 lane-colour px there and the parent 2,410. The still has 29 stroke px (parent 29) and 265 tint px (parent 265), all on unchanged px. The UF crop shows the far end from x ≈ 1185, with an oblique cut where it meets the painted fp (STATED, my 200% view).

## b. by place (MEASURED, still hits / parent hits / px)
| place | lane | stroke | tint |
|---|---|---|---|
| inside fp, m12 part | 0 / 12,667 / 29,369 | 0 / 1,087 | 0 / 787 |
| inside fp, m9 part | 0 / 1,760 / 5,100 | 0 / 50 | 0 / 88 |
| inside fp, neither part | 0 / 2 / 23 | 0 / 0 | 0 / 0 |
| 12 px ring, no mask | 0 / 0 / 20,317 | 0 / 0 | 0 / 0 |
| 12 px ring, body | 0 / 0 / 33 | 0 / 0 | 0 / 0 |
| 12 px ring, unresolved | 2 / 2 / 68 (unchanged px) | 0 / 0 | 0 / 0 |
| 12 px ring, UF (apart) | 338 / 339 / 1,057 (unchanged) | 18 / 18 | 38 / 38 |
| body in window | 10 / 10 / 1,135 (unchanged) | 0 / 0 | 0 / 0 |
| unresolved in window | 2 / 2 / 147 (unchanged) | 0 / 0 | 0 / 0 |

Carried-over mark (MEASURED): m12 itself has 359 lane-colour px inside fp, in 13 places; the largest is [1082,440,1093,479), 239 px. They all lie in columns where the still shows m9, and only 2 of them fall in the part the still takes from m12. The still shows 0 lane px there. m9 has 0 lane, stroke or tint px in fp.

## c. Measured, not judged (L* steps: sigma-1 blur, 4 px bands, floor only, UF left out)
| measure | still | parent (mark in) | yardstick 1 | yardstick 2 |
|---|---|---|---|---|
| edge step, top | −0.78 | 0.10 | 0.90 | −0.66 |
| edge step, bottom | 1.66 | 1.24 | 0.71 | 0.78 |
| edge step, left end | 2.74 | 4.99 | 0.16 | 0.99 |
| edge step, right end | −1.78 | 0.02 | −1.43 | −1.48 |
| join step (m9 band − m12 band) | −0.37; RGB m12 85.2,71.3,52.3 / m9 82.6,69.6,52.9 | – | 1.85 | 0.60 |
| texture ratio (high-pass L* std, in/ring), whole fp | 0.853 (4.527/5.307) | 2.074 | 1.034 | 0.961 |
| texture ratio, m12 part | 0.848 | – | 0.978 | 0.988 |
| texture ratio, m9 part | 0.882 | – | 1.317 | 0.788 |

- Key-piece steps: none; the key has 0 px.
- How the join was found (MEASURED): I took still − moment for each moment. For each column, I took the median of that difference over fp px. A px counts as showing that moment where every channel is within 1 of the column median.
- Join result: m12 only 28,888 px [358,431,1069,486); m9 only 5,070 px [355,436,1201,480); both 511; neither 23, in 4 places at x 363 and 1062 to 1068.
- STATED by the painter: m12 on 29,377 and m9 on 5,115. The join bands are 282 px on the m12 side and 201 on the m9 side, near x 1069.

The offset he laid (MEASURED, still − moment on the px it shows):
| moment | px | mean R,G,B | min | max | largest abs |
|---|---|---|---|---|---|
| m12 | 29,399 | −3.80, −5.04, −5.08 | −52, −21, −28 | 3, 4, 2 | 52, 21, 28 |
| m9 | 5,581 | −3.56, −5.17, −5.03 | −22, −18, −15 | 6, 3, 4 | 22, 18, 15 |

The column median of still − m12 runs from about −7 (x 555 to 655) to −1 to −4 (x 755 to 1055). At x 355 it is +14.5, +11, +4.5 (full list in the tsv).

## d. (MEASURED, and STATED where said)
- Novel colour: 0 px.
- Dark patch: [707,471,715,476), 28 px. The parent is dark there too on 1.00 of its px, and 0.00 of it lies within 12 px of the body. At 400% (the parent, still, m12 and m9 crop), it is the dark crevice between two floor clumps just below the old mark's lower edge. The parent and m12 both show it at the same px (STATED, my attribution; a locator is not ownership).
- Moment-difference reader: NOT proved, because the two moments differ by sigma-1 dE76 > 10 on 620 and 892 px of the two yardstick places. It is kept as a locator only: 3,474 px in 30 places, the largest [1080,437,1177,479), 2,038 px, mostly in the m9 part. Its counts move no bin.
- No body, prop, glob, splash or cast shadow is located in fp by the proved readers.
- The look of the painted floor goes to blind seats.

## Limits
- The texture inside is lower than the ring (0.85), where the yardsticks give 0.96 to 1.03; the m9-part yardsticks spread from 0.79 to 1.32.
- The join was found by a per-column median, which tolerates 1 level. 23 px fit neither moment.
- 400% crop: PAB81-ROW32-AT4-3_m1_t1_bare_r1_t1-d-place1-parent-still-m12-m9-400pct-native-680-450-745-495.png.
