# PAB82-B item 3: row 34, the mended take (third file bare_r3_t2, new call and left keys)

painter_ab, run Wed Dec 2 2026 at 12:17:17–12:17:30 PM MT, by the clock. The runners are the same new files as for item 2: job82d.py, load82t2.py, takes82d.py, outline82d.py and view82d.py. Figures come from PAB82-ROW34-T2.tsv, -TAKES.tsv and -OUTLINE.tsv and are MEASURED unless marked.

I did not open the maker's note, his edge_400 png or his scripts zip. The second file and the m7 key are the ones PAB82 named.

## Take 2 against take 1 (takes82d.py)
- Second file: there is no take 2. The file is bare_r2_t1, as PAB82 named it, which agrees with what the maker stated.
- Third file r3_t2 against r3_t1: 6 px changed, box [354,467,363,478). They fall in 3 places: [354,476,356,478) 3, [362,467,363,469) 2 and [358,474,359,475) 1.
  - All 6 are in REST: 0 outside the masks, 0 in FAR.
  - All 6 equal the first pass bit for bit.
- Keys:
  - K7: unchanged at 8,021 px.
  - KC: 187 → 181 px; those 6 px were removed.
  - KL: 0 → 6 px; the same 6 were added.

## a. passed
- The plant proof holds.
- 0 px changed outside the masks, on body, on unresolved, and on fp_r1 outside REST.
- FAR: 8,021 changed, 0 equal.
- REST: 181 changed, 6 equal (the 3 places above).
- Third file against the second file: 0 changed outside REST, 181 inside.
- Keys: K7 = FAR, and KC|KL = REST. The keys share 0 px pairwise; the union has 0 extra and 0 missing.
- K7 = m7 + (+1,0,+1) on 8,021 of 8,021 px.
- KC = the call + (−5,−5,−4) on 181 of 181 px. The clipped px (355,476) of take 1 is now a left px.
- KL = the first pass on 6 of 6 px.

## b. passed: lane, stroke, tint
The detectors were proved again on this parent. Lane must-fail is 21,378 of 26,969, must-pass 0.

Third-file hits for all three detectors:
- FAR: 0 (the first pass had 3,766 / 527 / 446).
- REST-call: 0 of 181.
- REST-left: 0 of 6.
- No-mask 12 px ring: 0 of 5,614.
- Body ring: 0 of 502.

## c. measured, not judged
| measure | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| step, laid vs no-mask | −0.96 | 0.02 | 0.63 |
| step, m7/call join | 7.07 | 0.67 | 2.25 |
| step, laid vs left (39/6 px) | 7.83 | 3.33 | −4.29 |
| texture ratio, m7 part | 1.012 | 0.972 | 1.074 |
| texture ratio, call part | 0.781 | 1.055 | 0.543 |

## d.
- Novel colour: passed. The reader is proved and finds 0 px.
- Dark patch: not judged.
  - The reader is proved, and it marks one place of 25 px at [361,469,367,475) on laid call px. Its run floor is 25 px.
  - MEASURED: σ4-blurred L* there is 22.2–23.0, against the threshold of 23.04.
  - The same reader on take 1 marks 24 px there, under the run floor. One more px is counted in take 2, because the 6 left px are slightly darker (8.7 against 9.2).
  - STATED, at 400% (crop native 340,455,385,485): the place reads as darker olive floor shading along the toad's edge, as the parent shows it. I see no shadow, toe or mark there. This is my reading, not a test, so the line stays not judged.
- Body edge: not judged. The body locator is NOT proved (49 of 388).

## Outline locator on take 2 (not proved; nothing is binned by it)
The locator finds 11 px in the masks, the same 11 as in take 1.

| keyed in take 2 | px | places | mean L* parent / take 1 / take 2 |
|---|---|---|---|
| KL (left) | 6 | [354,476,356,478) 3; [362,467,363,469) 2; [358,474,359,475) 1 | 8.7 / 9.2 / 8.7 |
| KC, still laid | 5 | [361,468,364,471) 3; [359,473,360,474) 1; [356,477,357,478) 1 | 22.2 / 24.0 / 24.0 |

The 5 laid px, as (x, y, parent L*, take 2 L*): (363,468,22,32), (362,469,24,27), (361,470,20,25), (359,473,24,21), (356,477,22,16).

The two counts differ. My locator counted 11 laid outline px in take 1. He put back 6, all of them among my 11, which leaves 5.

## Definition 03
Same as PAB82 row 34:
- m7 at 0,0, with 46 anchors and residual 0.
- Raw call at 0,0, with 46 anchors and residual 0.

## Files
SHA256SUMS-ROW34-T2 lists bytes and SHA-256. Nothing was written outside r6/marks/out/pab82/. No Git.
