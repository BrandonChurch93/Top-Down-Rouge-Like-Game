# PAB82-A row 32: AT4-3_m1_t1, third file (bare_r3_t1), the later pass

painter_ab. Run Wed Dec 2 2026, 12:07:51–12:08:04 PM MT, by the clock.

The runner is job82c.py. It copies job82b.py and changes only the loader, load82r32.py, which adds ROW32 from root's PAB82-A bindings. The K7 key line is proved by plants in k7bands82c.py.

The numbers are MEASURED unless marked otherwise. They come from PAB82-ROW32.tsv, PAB82-ROW32-OUTLINE.tsv and PAB82-ROW32-K7BANDS.tsv.

The second file is take 2 (bare_r2_t2). Take 1 was not opened; no line of mine needed it.

## a. fault on one line; every other line holds
- Plants are proved: outside 4, body 1, unresolved 1, fp_r1 outside REST 1, FAR 1, REST 1.
- Px changed against the first pass:

| place | changed (rule 0 outside the masks) |
|---|---|
| outside FAR\|REST | 0 |
| body_matte_r1 | 0 |
| unresolved_r1 | 0 |
| paint_fp_r1 outside REST | 0 |

- Inside each mask:

| mask | px | changed | equal | where the equal px are |
|---|---|---|---|---|
| FAR | 7,493 | 7,464 | 29 | [342,451,348,458) 28; [350,439,351,440) 1 |
| REST | 368 | 340 | 28 | [342,456,346,464) 26; [360,479,361,480) 1; [353,479,354,480) 1 |

- Third file against the second file (take 2): 0 changed outside REST, 340 inside.
- Keys:

| key | px | in FAR | in REST | box |
|---|---|---|---|---|
| K7 | 7,464 | 7,464 | 0 | [349,437,1382,480) |
| KC | 340 | 0 | 340 | [340,458,370,480) |
| KL | 57 | 29 | 28 | [342,439,361,480) |

  - Shared px: 0 for each pair. Union against FAR\|REST: 0 extra, 0 missing.
  - So the three keys split the two masks with nothing shared and nothing missing.
  - The left key spans both masks. Its places are [342,451,348,464) 54, [350,439,351,440) 1, [353,479,354,480) 1 and [360,479,361,480) 1.
- KL against the first pass: 57 of 57 px are equal. The first pass also equals the parent on all 57 px. Parent mean L* there is 37.6.
- KC against the raw call take, shift (0,0): the offset is R −1, G −4, B −3 (mode). 338 of 340 px match.
  - The 2 others are (346,463) and (345,465). They equal the call plus the offset clipped at 0, which is clipping.
- K7 against m7, shift (0,0), proved by plants (7,464 / 7,463 / 5,930, as they must read): this is the FAULT line.
  - No single offset per channel holds. The best one, (−3,−6,−5), matches 2,785 of 7,464 px.
  - The K7 px are m7 plus 8 different offsets. Each fills one x-band, as in the table below.
  - Third file minus m7 ranges from R −4..−1, G −6..−5, B −5..−3.
  - Take 2 equals the third file on all 7,464 K7 px, so the bands come from the second file.

| offset R,G,B | px | place |
|---|---|---|
| (−3,−6,−5) | 2,785 | [1185,437,1263,479) |
| (−3,−6,−4) | 481 | [1263,438,1275,479) |
| (−4,−6,−4) | 914 | [1275,437,1299,478) |
| (−3,−6,−4) | 346 | [1299,438,1308,477) |
| (−3,−6,−3) | 782 | [1308,437,1328,479) |
| (−3,−5,−3) | 445 | [1328,440,1340,478) |
| (−3,−5,−4) | 1,476 | [1340,439,1382,478) |
| (−1,−6,−5) | 161 | [349,438,360,458) |
| (−2,−6,−5) | 74 | [370,476,394,480) 66; [360,438,361,446) 8 |

## b. passed: lane, stroke, tint
Each detector was proved again on this parent.

| detector | old_mark must-fail | clean must-pass |
|---|---|---|
| lane | 16,839 of 25,692 | 0 |
| stroke | 1,166 | 0 |
| tint | 1,140 | 0 |

Third-file hits, with the first-pass hits in brackets:

| place | px | lane | stroke | tint |
|---|---|---|---|---|
| FAR | 7,493 (29 of them left) | 0 (2,287) | 0 (11) | 0 (259) |
| REST from the call | 340 | 0 (120) | 0 (18) | 0 (6) |
| REST left | 28 | 0 | 0 | 0 |
| ring with no mask, within 12 px | 5,907 | 0 | 0 | 0 |

The FAR left px: FAR as a whole has 0 hits, so its 29 left px have 0 hits too.

Ring on body: 10 lane hits at [343,432,346,438). The parent, the first pass and the third file all have them, and the third file did not change those body px. Ring on unresolved: 0 hits.

## c. not judged
No test here is proved, so these are measured only. The L* steps are the laid side minus the other side.

| step | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| laid vs no-mask | 0.71 | −2.23 | 0.52 |
| laid vs fp_r1 paint | −1.35 | −2.23 | 0.52 |
| join, m7 vs call | 0.21 | −3.44 | 2.58 |
| laid vs left px | −9.29 | −0.38 | −3.33 |

For the laid vs left step, the laid side's mean RGB is (68.4, 56.5, 39.4) and the left side's is (115.8, 81.5, 69.2).

Texture ratio (high-pass L* SD of the laid px over that of a 12 px ring):

| part | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| m7 | 0.850 | 0.930 | 1.104 |
| call | 0.557 | 0.890 | 1.035 |

## d. novel and dark: passed
- Readers proved by plants: yellow 36 of 36, blue 25 of 25, body patch 27 of 64, cast shadow dark 191 of 360. Must-pass on two yardstick places: 0 and 0.
- Novel colour on the laid px: 0 in the m7 part, 0 in the call part. Dark patches: 0.
- STATED, my reading of the crops: I see no toe, shadow, cue or mark in the laid px. The far end and the call px read as floor.

## d. body edge: not judged
- The body locator is NOT proved: 61 of 503 must-fail px, and [8, 0] on the yardsticks.
  - It marks 1,703 px, and 1,702 of them are old-mark px, where the parent shows the lane colour.
- Mask px within 8 px of body_matte_r1:

| key | px | places |
|---|---|---|
| FAR | 141 | [349,438,358,458) 112; [342,451,348,458) 28; [350,439,351,440) 1 |
| KC | 196 | [340,460,368,480) 195; 1 more |
| KL | 57 | all of KL |

- Outline locator, outline82c.py: dark parent px (L* < 25) within 4 px outside the matte.

| key | px | places | mean L* parent / first pass / third file |
|---|---|---|---|
| K7 | 12 | [350,448,353,452) 6; [352,442,353,446) 4; [352,439,353,441) 2 | 18.8 / 18.8 / 22.1 |
| KC | 23 | [343,477,351,479) 10; [355,478,360,479) 5; [345,465,347,469) 5; 3 single px | 18.6 / 18.6 / 21.0 |
| KL | 4 | single px, left unchanged | 8.1 / 8.1 / 8.1 |

  Every px is listed in the OUTLINE .tsv.
- STATED, at 400% (crop body-edge-parent-overlay-third, native box 334,430,374,486): the parent shows the toad's dark outline on the 12 K7 px and the 23 KC px. The laid px keep a dark edge there, about 2–3 L* lighter.
- STATED: the left px at [342,451,348,464) lie in a pocket between two parts of the matte. There the parent shows the brown edge of the body, not floor. They are left exactly as the parent has them.
- I read no other laid px as body, skin or outline.

## Definition 03
| picture | translation | anchors | largest residual | quiet-floor mean abs RGB diff (σ25) | exactly equal to the parent |
|---|---|---|---|---|---|
| m7 | 0,0 | 14 | 0 px | 6.70 / 8.06 / 6.79 | 0.16% of quiet floor |
| raw call take | 0,0 | 32 | 0 px | 2.04 / 2.84 / 1.70 | 0.07% of quiet floor |

Both are registered. STATED: m7 has fewer anchors and a larger diff than on rows 33 and 34.

## UNKNOWN
- Why the m7 px carry 8 banded offsets. I opened no notes, scripts or mails.
- Whether the bands can be seen. That is for the blind seats.

## Files
The files are listed with bytes and SHA-256 in SHA256SUMS-ROW32. Nothing was written outside r6/marks/out/pab82/. No Git.
