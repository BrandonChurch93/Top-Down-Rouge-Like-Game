# Landscape rightmost flight · 13476

The earned Longbow’s peak step fell from 86.637 to 47.560 px. The sharpest change in heading fell from 57.87° to 32.34°. The flight still occupies steps 8–23 of the 24-step choice, with one grant on the first HUD frame.

## Route and scope

The private baseline was trial 13373 (5af265d38b833e5d2cac055858ef5f028f544491) plus the verified 13388 and 13431 files and the 13459 diagnostic. No branch was fetched. Relative to 13431 the three deliverables are src/app/hand-portrait-choice.ts, tests/app/landscape-bow-13459.test.ts and this report.

The middle and right positions in a three-card native sideways hand now share the same long route. That route enters below the kind tag while shrinking, then rounds the turn toward the validated HUD destination once clear of the type. It still requires a positive dip and room for both legs. No item lookup, measured coordinate, new timing, layout change or new easing curve was needed. The left position and shorter rows keep their prior routing.

## Why the test failed first

The earlier probe checked geometry and grants, but only recorded speed. From (638,179.5) to (90,73), the direct trip is 558.253 px over 15 intervals. Even perfectly straight constant travel needs 37.217 px per interval. A 31 px ceiling cannot work. The new test budgets 1.5 times the direct mean (55.825 px), using the maximum slope of cubic smoothstep without rewarding a longer detour.

Every step must be positive. The first three speeds must increase and the last three decrease, with both end speeds at most half the direct mean. Adjacent displacements must turn at most 45° and differ by at most one direct mean in vector magnitude. These independent checks catch a sharp elbow even when both speeds are legal. The square must never grow, shrink more than 8 px per step or fall more than 13 px behind the ordinary size curve. It cannot exceed that curve apart from floating-point tolerance or undershoot the target.

RED reproduced the original diagnostic lines. The unchanged product failed six speed checks (steps 15–20), direction at 13 and 21, vector change at 21 and opening acceleration. Nothing else failed. The same test bytes ran GREEN.

| Measurement | RED | GREEN |
| --- | ---: | ---: |
| Path length (px) | 637.328 | 567.150 |
| Peak / minimum mean | 2.328 | 1.278 |
| Largest velocity change (px per step difference) | 58.646 | 27.162 |
| Largest speed increase | 24.891 | 20.100 |
| Largest speed decrease | 26.481 | 27.162 |
| Largest one-step shrink (px) | 5.030 | 7.350 |
| Largest size deficit (px) | 8.241 | 12.155 |

The earlier shrink and slightly stronger final braking are the tradeoffs. Travel now starts at 5.563 px and ends at 14.561 px. A small speed dip at the rounded join is allowed; the test does not require constant speed through a turn.

## Submitted geometry

Touch, 852 × 393, DPR 1, zero insets, 100% text, full motion. The first earned row was knight_lance, blight_curse, relic_trolls_heart. A direct tap at (214,220) selected position 0 at gate/combat 575/542. The second earned row was censer, iron_bulwark, longbow. A direct tap at (638,220) selected position 2 at 1133/1067.

The three heading layers faded from 1/0.62/1 to absent at step 12. The source stayed in place at card opacity. The moving copy remained fully bright and unclipped. All twelve slots and both previously equipped weapons stayed stable. No visible text, badge, lesson plate or occupied slot came within 2 px on any sampled frame. Minimum right-flight gaps were 2.001 px for text (rounded), 4 px for badges and 4 px for occupied slots.

Both clocks held during choice. Combat tick 1068 showed one rank-one Longbow, one filled pip and a single [78,61,24,24] image in W3 [76,59,28,28]. There was one additional card and one additional replay pick, with no duplicate grant.

Green center coordinates, square side, center displacement and signed axis gaps in pixels, rounded:

| Step | X | Y | Side | Travel | Text | Badge | Occupied |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 638.000 | 179.500 | 62.000 | — | 4.000 | 4.000 | 533.000 |
| 9 | 635.064 | 184.225 | 54.650 | 5.563 | 2.950 | 12.400 | 533.739 |
| 10 | 626.221 | 188.500 | 47.998 | 9.822 | 2.001 | 20.001 | 528.221 |
| 11 | 602.343 | 188.500 | 47.548 | 23.878 | 2.226 | 20.226 | 504.569 |
| 12 | 558.365 | 188.500 | 46.391 | 43.978 | 2.804 | 20.804 | 461.169 |
| 13 | 510.873 | 188.008 | 44.658 | 47.494 | 16.798 | 45.798 | 414.544 |
| 14 | 464.622 | 178.534 | 42.477 | 47.211 | 64.139 | 93.139 | 369.384 |
| 15 | 418.845 | 165.638 | 39.976 | 47.560 | 94.150 | 140.167 | 324.856 |
| 16 | 373.067 | 152.742 | 37.287 | 47.560 | 82.599 | 187.290 | 280.423 |
| 17 | 327.289 | 139.846 | 34.537 | 47.560 | 71.078 | 234.443 | 236.020 |
| 18 | 281.511 | 126.950 | 31.855 | 47.560 | 64.022 | 281.562 | 191.583 |
| 19 | 235.733 | 114.054 | 29.372 | 47.560 | 52.368 | 328.581 | 147.047 |
| 20 | 189.955 | 101.158 | 27.215 | 47.560 | 40.550 | 375.438 | 102.347 |
| 21 | 144.177 | 88.262 | 25.515 | 47.560 | 28.504 | 422.066 | 57.419 |
| 22 | 104.016 | 76.948 | 24.400 | 41.724 | 17.748 | 462.784 | 17.816 |
| 23 | 90.000 | 73.000 | 24.000 | 14.561 | 14.000 | 477.000 | 4.000 |

## Verification and limits

Both plan checks returned the pinned 336 bytes (56/54 ms). Both full single-thread no-emit checks exited cleanly with empty streams (31180/31147 ms). GREEN passed 14 tests in 11 files. All expected file and assertion names matched. No retries, skipped, todo or marked cases. The Lance diagnostic lines were unchanged. The compared uncolored structured lines matched 13431 for shield (36), A (3) and B (2).

| Stage | Result | ms | stdout / stderr bytes | Native JSON SHA256 |
| --- | --- | ---: | ---: | --- |
| rsingle | 1 failed | 11531 | 50909 / 12962 | 8f2e14460ddb0ab7743c2a204056470f7d61bad6c448fc21c24808cc028cecfc |
| gsingle | 1 passed | 11750 | 51295 / 0 | cf5bcf670114aa482c4c1193d9685a775d195071ccbce67b36224ecd1f0db5bc |
| ssingle | 1 passed | 11828 | 43573 / 0 | 421b2045a04654e3ab9678a00633e665753416262d10af7779ed718233aecf88 |
| agroup | 3 passed | 20445 | 22536 / 0 | 0897d1480f75aa51c93cd716e65c4d07cf60c16df17985e0bde477d2c63b69ea |
| bgroup | 9 passed | 49183 | 107643 / 0 | 3e09eabfd0106305b486466c85edbe89d4d13c20deee6df16244dc32b0552408 |

The copy retained its original Git index bytes. The checks used read-only porcelain plus full file content, mode and ID comparisons instead of trusting copied inode metadata. The auxiliary RED comparison noticed the node_modules directory timestamp after ignored cache creation. The read-only comparison excluding directory times confirmed the original RED seal, without another test run. All twelve GREEN before/after seals agreed.

These are discrete renderer submissions, not pixel masks, browser footage, between-frame guarantees or a real-device perceptual judgment. The rightmost evidence covers the earned Longbow route, not every possible offer or destination.
