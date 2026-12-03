# PAB82-B item 2: row 33, the mended take (third file bare_r3_t2, with the three new keys)

painter_ab. Run Wed Dec 2 2026, 12:15:55–12:16:08 PM MT, by the clock.

Runners (all new files): job82d.py (a copy of job82b with only the loader and the crop names changed), load82t2.py, takes82d.py, outline82d.py and view82d.py. The figures come from PAB82-ROW33-T2.tsv, -TAKES.tsv and -OUTLINE.tsv and are MEASURED unless marked.

I did not open the maker's note, nor his edge_400 png. Everything here was measured without them.

## Take 2 against take 1 (takes82d.py)
| file | px changed | box | outside FAR\|REST | in FAR | in REST | equal to the first pass bit for bit |
|---|---|---|---|---|---|---|
| second file r2_t2 vs r2_t1 | 25 | [344,439,356,456) (one place) | 0 | 25 | 0 | 25 of 25 |
| third file r3_t2 vs r3_t1 | 25 | [344,439,356,456) (one place) | 0 | 25 | 0 | 25 of 25 |

Key changes:
- K7: 7,502 → 7,477 px. The 25 px at [344,439,356,456) were removed and none added.
- KC: 564, unchanged.
- KL: 110 → 135 px. The same 25 px were added and none removed.

## a. passed
- Plant proof: proved.
- Third file against the first pass: 0 px changed outside FAR|REST, 0 on body, 0 on unresolved, 0 on fp_r1 outside REST.
- FAR: 7,477 changed and 25 equal, at [344,439,356,456).
- REST: 564 changed and 110 equal, at [332,456,350,480).
- Third file against the second file (take 2): 0 changed outside REST, 564 inside.
- Keys:
  - K7 has 7,477 px, all in FAR.
  - KC has 564 px, all in REST.
  - KL has 135 px: 25 in FAR at [344,439,356,456) and 110 in REST at [332,456,350,480). Box [332,439,356,480).
  - The keys share 0 px between them. Their union has 0 extra and 0 missing px.
- K7 = m7 + (−2,−2,−1) at (0,0) on 7,477 of 7,477 px.
- KC = the raw call + (−6,−7,−5) on 564 of 564 px.
- KL = the first pass on 135 of 135 px.

## b. passed: lane, stroke, tint
Each detector was proved again on the parent. Lane must-fail is 20,088 of 26,576 px, must-pass 0.

| place | lane hits on the third file |
|---|---|
| FAR (first pass had 3,060) | 0 |
| REST laid from the call | 0 |
| REST left | 0 |
| FAR left (25 px) | 0, since FAR has 0 in all |
| no-mask ring within 12 px | 0 of 5,944 |

Stroke and tint also have 0 hits everywhere.

The body ring has 17 lane px at [336,447,342,451). They are unchanged body px, and the parent has the same ones.

## c. measured, not judged
| measure | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| step, laid vs no-mask | 0.95 | 0.75 | −0.86 |
| step, laid vs fp paint | −0.87 | | |
| step at the m7/call join | 1.04 | −2.15 | 4.19 |
| step, laid vs left | 4.88 | 2.30 | 1.37 |
| texture ratio, m7 part | 0.958 | 1.033 | 1.062 |
| texture ratio, call part | 0.648 | 1.238 | 0.751 |

No test here is proved.

## d.
- Novel colour and dark patch: passed. Both readers are proved, with 0 and 0 px.
- STATED: I read nothing in the laid px that is not floor.
- Body locator: NOT proved (145 of 592). The body-edge line is not judged.

## Outline locator again on take 2 (not proved; nothing is binned by it)
- The locator finds 61 px in the masks: dark parent px within 4 px outside the matte. This is the same set as before.
- 48 of them are now keyed KL, at [332,439,356,468). Their mean L* is 13.3 in the parent and 13.3 in take 2, against 20.4 in take 1.
- 13 laid px still lie on the outline:

| key | px | places | mean L* parent | take 1 | take 2 |
|---|---|---|---|---|---|
| K7 | 7 | [347,448,352,453) 5; [345,454,347,456) 2 | 19.2 | 27.2 | 27.2 |
| KC | 6 | [353,479,359,480) | 23.6 | 23.7 | 23.7 |

- The 13 px, as (x, y, parent L*, take 2 L*):
  - K7: (351,448,17,31), (350,449,15,31), (349,450,15,28), (348,451,16,24), (347,452,25,23), (346,454,23,25), (345,455,24,29).
  - KC: (353–358,479), parent 22–25, take 2 23–25.
- The maker put back 25 px. All 25 are on my locator's outline px: they are 25 of the 32 K7 outline px I reported. The other 7 are still laid.
- So there are two counts: my locator gives 32 K7 + 6 KC = 38 laid outline px in take 1, and he put back 25. My locator is not proved, so nothing is binned by the difference.
- STATED, my reading at 400% (crop native 328,434,372,484): the outline of the toad in take 2 reads continuous and dark along the masks. On the 7 K7 px left at [345,448,352,456), take 2 is lighter than the parent, by up to 16 L*.

## Definition 03
The registration of m7 and of the raw call is the same as in PAB82 row 33. Both are at 0,0, with 44 anchors each and residual 0.

## Files
Files are listed with bytes and SHA-256 in SHA256SUMS-ROW33-T2. Nothing was written outside r6/marks/out/pab82/. No Git.
