# Landscape center flight · 13431

The earned Iron Bulwark now travels at most 30.350 px per choice step instead of 58.151. The path measured across all 15 center displacements shortened from 428.259 to 369.558 px. Timing, the bright 62 px start, the 24 px HUD landing and the single grant are unchanged.

## Scope

Retained trial 13373 (5af265d38b833e5d2cac055858ef5f028f544491) with the five verified 13388 files. The published agent/landscape-ink-13388 head was 323d8629fc04c46134a2b9bcb4c3772f6e8ea2e9. This was not a checkout of the published branch. Relative to 13388 the changes are the middle route in src/app/hand-portrait-choice.ts, the new tests/app/landscape-shield-13419.test.ts and this report. The private 13419 probe already covered clearance and grants; it missed seven excessive steps because it did not measure center travel.

Only the middle of a three-card native sideways row with a side label and room for the diagonal can take the new route. It uses the fitted artwork, kind, name and validated HUD cue, never an item ID or a recorded coordinate. It does not change the outer routes, UI layers, card positions, labels, controls, timing or award logic. The rightmost card is not covered by the 31 px claim: a 548 px horizontal displacement to W3 alone exceeds 15 × 31 = 465 px.

## Feasibility and tradeoff

From (426,179.5) to (90,73) the straight distance is 352.474 px. But the early segment has to pass below Weapon, not through it. The measured Weapon spans x=338–389 and ends at y=162.5. Iron Bulwark begins at y=214.5. Two 2 px margins leave a 48 px opening. The earlier square still measured 49.807 px at step 11. Waiting for the old dip and then taking the long horizontal and vertical legs compressed most travel into the middle of the flight.

The moving copy now starts left while shrinking on the right of Weapon. It fits by step 10 and passes through the opening centered at y=188.5. The horizontal leg turns toward the actual seat only when even a 48 px square can clear the left margin. The rounded turn blends the horizontal and diagonal directions. Short acceleration and braking ramps match the incoming motion and finish at rest. Neither leg length nor an intermediate screen position is a test golden.

The earlier shrink is explicit. Size stays square, never increases and never exceeds the ordinary smoothstep size. Maximum deficit 12.1553 px (limit 13), largest single shrink 7.3499 px (limit 8). Lance retains its ordinary curve and Censer its original 9 px deficit limit. A center step must be positive and at most half the measured source side. The first and last steps must be less than a quarter side, with the first three increasing and last three decreasing.

## Submitted geometry

Fresh saves, 852 × 393 CSS, DPR 1, zero insets, touch only, 100% text, full motion. Normal title ride, idle earnings, direct taps without a held frame, no rerolls or tools. Lance at (214,220) gate/combat 575/542, then center Iron Bulwark at (426,220) 1133/1067. The second deal was Censer, Iron Bulwark, Longbow. First lesson then tools lesson at rest; neither text nor lesson plate persisted through either 24-step choice. Each flight was bright, safe and unclipped on steps 8–23, with the original art still in place. Both clocks held through choice. The first HUD at combat tick 1068 contained one rank-one Bulwark and one filled pip at W3, artwork [78,61,24,24] inside [76,59,28,28]. Replay pick positions were 0 then 1.

Green center trace in pixels, rounded. Gap is the smallest signed axis separation against submitted visible text and lesson plates. The selected type and badge rooms including the New backing were also checked for overlap. No overlaps or sub-2 px gaps; nearest gap 2.000875 px on step 10. New stayed at least 4 px away.

| Step | Center x | Center y | Side | Travel | Gap |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 426 | 179.5 | 62 | — | 4 |
| 9 | 423.064 | 184.225 | 54.650 | 5.563 | 2.950 |
| 10 | 414.243 | 188.5 | 47.998 | 9.803 | 2.001 |
| 11 | 396.314 | 188.5 | 47.548 | 17.929 | 2.226 |
| 12 | 367.843 | 188.5 | 46.391 | 28.471 | 2.804 |
| 13 | 337.493 | 188.5 | 44.658 | 30.350 | 3.671 |
| 14 | 307.176 | 188.376 | 42.476 | 30.317 | 9.586 |
| 15 | 278.552 | 181.994 | 39.976 | 29.327 | 39.460 |
| 16 | 252.104 | 167.560 | 37.287 | 30.130 | 67.253 |
| 17 | 225.888 | 152.268 | 34.537 | 30.350 | 88.000 |
| 18 | 199.672 | 136.975 | 31.855 | 30.350 | 74.048 |
| 19 | 173.457 | 121.683 | 29.372 | 30.350 | 59.997 |
| 20 | 147.241 | 106.391 | 27.215 | 30.350 | 45.783 |
| 21 | 121.025 | 91.098 | 25.515 | 30.350 | 31.341 |
| 22 | 98.027 | 77.682 | 24.400 | 26.626 | 18.482 |
| 23 | 90 | 73 | 24 | 9.292 | 14 |

## Evidence and limits

Plan checks passed (52/55 ms, same 336 bytes); both full single-thread no-emit checks were clean (31135/31364 ms). The strengthened test was sealed before RED and unchanged thereafter. RED failed only the seven strides ending on 15–21 and uneven initial acceleration. GREEN passed the same case and both earlier groups, 13 assertions across 10 files. All names matched the expected runs. No retries, skips, todos or marked cases. All six recorded geometry/clearance/fault JSON lines for the earlier group A matched the 13388 run exactly.

| Stage | Result | ms | stdout / stderr bytes | Native JSON SHA256 |
| --- | --- | ---: | ---: | --- |
| crsingle | 1 failed | 11663 | 43286 / 9376 | 1d1db1dc3be79a20f0f9f0ba3ed43b1f1208fb5b2236a9557052711a95600391 |
| cgsingle | 1 passed | 11701 | 43574 / 0 | e403a32fd0263a118ed6a01e599181012be469370394348796e816a5bcd737c8 |
| cagroup | 3 passed | 20349 | 22537 / 0 | 4ec5e417f5c4c16c846a72490d972a263c1d52e5e6393b18f632d88bd8f69d0a |
| cbgroup | 9 passed | 49517 | 107644 / 0 | 58d1b3aa139ac9a712715750f975362e6f2e46dd3b58e08c739a4aa0bc2e15b3 |

These are discrete app submissions at the renderer boundary. They show shorter steps, visible room in the layout and correct state changes, not a browser recording, real-device timing, pixel masks, interpolated-frame clearance or a perceptual verdict. No rightmost ride or other new route was tested.
