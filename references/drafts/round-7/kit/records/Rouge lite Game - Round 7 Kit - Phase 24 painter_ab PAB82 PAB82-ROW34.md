# PAB82 row 34: AT4-3_m3_t1, third file (bare_r3_t1), the later pass

painter_ab, run Wed Dec 2 2026 at 12:06:04–12:06:17 PM MT (clock). Runner: job82b.py, a new file. job82.py was mailed with row 33 and is not edited. Every number below comes from PAB82-ROW34.tsv or PAB82-ROW34-OUTLINE.tsv and is MEASURED unless it is marked otherwise.

## A first run renamed, not deleted
The first run of job82.py on this row put all four d. plants on the few deepest laid px. Those plants overlapped, so each later plant overwrote the earlier ones (yellow 18 of 36, blue 0 of 25, body patch 0 of 64). The novel reader therefore came out NOT proved.

Every file from that run is kept with `_NOT-PROVED-d-plants-overlapped` added to its name. job82b.py changes one thing: plants go on laid px 4 or more px deep, spread along x, and are asserted to sit 34 px or more apart.

Between the two runs, only the d. plant lines, the d. bin, the disk and the clock differ (diff of the .tsv files).

## Inputs
All inputs are asserted by bytes and SHA-256 in load82.py and listed in the .tsv. All are 1672x941, and the masks and keys are binary.

## a. passed (definition 02)
- Plant proof: one px planted in each place reads outside 4, body 1, unresolved 1, fp_r1 outside REST 1, FAR 1, REST 1. Proved.
- Px changed against the first pass outside FAR|REST: 0. On body_matte_r1: 0. On unresolved_r1: 0. On paint_fp_r1 outside REST: 0.
- FAR: 8,021 changed, 0 equal. REST: 187 changed, 0 equal.
- Third file against the second file: 0 changed outside REST, 187 changed inside.
- Masks: FAR has 8,021 px in the box [370,433,1384,482). REST has 187 px in [354,437,1204,481). FAR&REST = 0.
- Keys: K7 has 8,021 px and equals FAR px for px. KC has 187 px and equals REST px for px. KL has 0 px; the left key is empty, so no px of REST was left as it was.
  - Shared px: K7&KC 0, K7&KL 0, KC&KL 0.
  - Union against FAR|REST: 0 extra, 0 missing.
- K7 against m7, shift (0,0): the offset is R +1, G 0, B +1 (the mode). 8,021 of 8,021 px match.
- KC against the raw call take, same grid, shift (0,0): the offset is R −5, G −5, B −4 (the mode). 186 of 187 px match.
  - The one other px is (355,476). The third file has (0,0,0) and the call has (3,0,0). That px equals the call plus the offset once it is clipped at 0, so it is clipping, not a second offset.
- KL against the first pass: 0 of 0 px (there are none).

## b. passed: lane, stroke, tint
Each detector was proved again on this parent.

| detector | old_mark must-fail | clean must-pass |
|---|---|---|
| lane | 21,378 of 26,969 | 0 |
| stroke | 3,049 | 0 |
| tint | 2,696 | 0 |

Hits on the third file, each with the first-pass hits after it:

| place | px | lane | stroke | tint |
|---|---|---|---|---|
| FAR | 8,021 | 0 (3,766) | 0 (527) | 0 (446) |
| REST from the call | 187 | 0 | 0 | 0 |
| REST left | 0 | – | – | – |
| ring with no mask, within 12 px | 5,614 | 0 | 0 | 0 |

The ring on body (502 px), unresolved (47 px) and fp_r1 (1,079 px) also has 0 hits for all three detectors.

## c. not judged
None of these tests has a proved must-fail and must-pass, so each is measured and not binned.

The L* steps are the laid side minus the other side.

| step | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| laid vs no-mask floor | −0.98 | −0.23 | 0.84 |
| laid vs fp_r1 paint | −0.24 | −0.23 | 0.84 |
| join, m7 px vs call px (122 / 86 px) | 7.07 | −0.40 | 2.99 |

- Join mean RGB: m7 side (103.5, 88.9, 61.4), call side (72.7, 62.6, 41.8).
- Laid vs left and laid vs the floor next to unresolved: there are no px, so these were not measured.

The texture ratio is the high-pass L* standard deviation of the laid px over that of a 12 px ring around them.

| part | third file | yardstick 1 | yardstick 2 |
|---|---|---|---|
| laid from m7 | 1.012 | 0.959 | 1.067 |
| laid from the call | 0.864 | 0.917 | 0.558 |

STATED, my 400% reading of the call-px-1 crop: the call px right of the toad, about [372,470,400,481), read as a darker olive band than the m7 floor next to them. That band is the 7.07 join step. Whether it is a fault is for the blind seats.

## d. novel and dark: passed
- Readers proved with job82b.py:
  - Plants (novel, dark, of px): yellow (36, 0, 36), blue (25, 0, 25), body patch (37, 0, 64), cast shadow (0, 257, 360).
  - Must-pass on the two yardstick places: (0, 0) of 8,208 px each.
- Laid px with a colour the parent's ring floor does not show: 0 in the m7 part, 0 in the call part.
- Laid dark patches: 0.
- STATED: in the crops I see no toe, shadow, cue or mark in the laid px. That is my reading, not a test.

## d. body edge: not judged
- The body locator is NOT proved: 49 of 388 must-fail px read as body, and the must-pass reads [6, 0].
  - It marks 4,282 laid px as body-like. 4,280 are old-mark px, where the parent shows the lane colour, not body. 2 are not, at [1230,443,1232,444).
  - The locator also marks 5 KC px at [363,468,365,471).
- Mask px within 8 px of body_matte_r1:
  - FAR: 10 px at [370,478,379,480).
  - REST from the call: 85 px at [354,467,370,481) (84) and [374,480,375,481) (1).
  - REST left: 0.
- Outline locator (outline82.py; dark parent px, L* < 25, within 4 px outside the matte):
  - K7: 0 px.
  - KL: 0 px.
  - KC: 11 px in 3 places: [361,467,364,471) 5, [354,476,357,478) 4, [358,473,360,475) 2.
  - Mean L* on those KC px: parent 14.8, first pass 14.8, third file 15.9.
  - The px (x, y, parent L*, third L*): (362,467,4,7), (362,468,14,20), (363,468,22,32), (362,469,24,27), (361,470,20,25), (359,473,24,21), (358,474,19,12), (354,476,12,15), (355,476,0,0), (355,477,4,1), (356,477,22,16).
- STATED, at 400% (crop body-edge-parent-overlay-third, native box 340,455,385,485): in the wedge of REST between the matte and the lane, the parent shows the toad's dark outline on those 11 KC px. The laid call px there carry a dark edge at about the same L*. I read no other laid px as body, skin or outline.

## Definition 03
| picture | translation | anchors | largest residual | quiet-floor mean abs RGB diff (σ25) | exactly equal to the parent |
|---|---|---|---|---|---|
| m7 | 0,0 | 46 | 0 px | 2.20 / 2.93 / 2.61 | 0.54% of quiet floor |
| raw call take | 0,0 | 46 | 0 px | 3.53 / 3.63 / 2.52 | 0.11% of quiet floor |

Both are registered.

## UNKNOWN
- Whether the 2 body-like non-old-mark px at [1230,443,1232,444) are anything: the locator is not proved, and I did not read those px.
- The painters' intent: I opened no notes, sheets, scripts or mails.

## Files
Files are listed with bytes and SHA-256 in SHA256SUMS-ROW34. The runners are job82b.py, load82.py, outline82.py and view82.py. The crops are 6 PNGs. The log is .run34b.log, and the first run is kept _NOT-PROVED.

Nothing was written outside r6/marks/out/pab82/. No Git.
