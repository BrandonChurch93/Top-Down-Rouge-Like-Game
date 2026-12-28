# Sideways first pick: keep rejected cards above the fading tools

The new regression failed on the four-file 13209 candidate. Limiting the two rejected cards' travel to the room above the tool counts fixed the collision. The two focused and 66 adjacent assertions passed. This is a submitted-layout and projected-kit check, not a browser or pixel readback.

## Evidence before the change

The earned sideways 852 × 393 touch hand at DPR 1, Text 100, normal motion showed Lance, Blight and Heart. The test pressed the submitted first card, held for three frames and followed the pick through all 24 steps and the next HUD. Its sole failure was the final comparison at landscape-fall-13228.test.ts:287. All 45 fault keys were clearance or contact between Blight or Heart and the tool buttons, plates or digits.

- Step 6: the projected rim left less than the required 2 pt above the counts.
- Steps 7 and 8: 15 projected bounds overlaps each. Across both frames, 14 round surface contacts reached a card floor and six tool or digit centres lay inside one. These are overlapping categories, not distinct damage counts.
- Step 8: Blight's snapped rim ended at 333 and its tiled floor at 328.141. The Hold count box (397.8, 316.5, 20, 20) painted later, with its centre inside that floor. Card alpha was 0.298 and tool alpha 0.111. Neither was invisible.

## Presentation change

Only the native first sideways touch departure admitted by 13209 uses the cap. In src/app/hand-portrait-choice.ts the topmost visible submitted tool begins at its count plate. Subtract the layout plan's row clearance and the resting card bottom, then take the smaller of that distance and the binder's normal quarter-height travel. Here 316.5 − 2 − 303.5 = 11 pt instead of 41.625 pt. The distance, not a screen coordinate, is bounded before multiplying by the existing cubic fall share. The original row carries its art, badges and fade. No input, grant, lesson, award, time, chosen pulse, quiet ring or other presenter changes.

The final lit sample at step 8 now has y = 144.725652, bottom = 311.225652 for both rejects. The new test checks monotonic cubic movement, uncut projected surfaces, art alignment, alpha, stable tools, clearance, frozen clocks and one final award. Comparing the old and new 13151 JSON traces changed only those two sampled y values. All 16 flight samples, native 24 × 24 landing, HUD and single pick at gate 566 matched.

## Independent delta from 13209

- src/app/hand-portrait-choice.ts +14/-0, 11679 bytes, 167 LF, SHA-256 65cbd4077c586324d46fec842b5966fe21fe0bb97d397be7d93f3584d2747a83, blob bdc2a6d9fa177d1e39b80e650e7dd6b1453e7d60. Excluding new lines 10, 97–100 and 138–146 reproduces 13209 SHA-256 188b029cf22e8b52670d257f46c663bf9d6083411eb6df13129851891954c55a, blob 2d6332d80934960d7536db2d1bc223c8e181a3ea.
- tests/app/landscape-fall-13228.test.ts new, 14885 bytes, 288 LF, SHA-256 1c27e1ac316f97e9d47f6a41fca9976c1c30d57dbe86568a1124196e1e5bac51, blob cd6007d4f41af63827d56ac04bc0c711cdb4d124.
- This report is new. The 13209 game.ts, sealed 13151 regression and original report remain unchanged. Base commit 3c9d52fcca5b63a8b44c21ab84a6a4b3e8a1a64e.

## Verification

Node 20.20.2, TypeScript 7.0.2 and Vitest 5.1.2 on the same private T5768 setup. Before and after the cap, plan-values --check exited 0, stdout 336 bytes SHA-256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. Full tsc --noEmit --singleThreaded exited 0 silently in 39839 and 34647 ms. Stock Vitest ran serially in fresh stages with one worker and no module cache. The three adjacent groups are the exact file sets named in landscape-pick-13209.md. Native file and assertion names matched prior results.

| Run | Files | Passed / total | Exit | ms | Result JSON SHA-256 |
| --- | ---: | ---: | ---: | ---: | --- |
| Before: 13228 only | 1 | 0 / 1 | 1 | 13775 | 714206bd11726c35686a456725179349adcb07885e3fdbfaf325881099a5ba59 |
| After: 13228 and 13151 | 2 | 2 / 2 | 0 | 16463 | 38dbfaba19b239840e052c4e239f77a9c1ffd6c38d57849edbc1a082e2529c88 |
| Portrait | 10 | 22 / 22 | 0 | 70535 | 61442229624e2a8ecc0976218d7febc4b4891369aaa820e5bd0952b3b4f4b87b |
| Sideways | 6 | 28 / 28 | 0 | 37013 | 13c39406a439a32ec21cf491b8311d5ae7c2ae427e0d9b3dc384cff6b71dd295 |
| Tablet | 5 | 16 / 16 | 0 | 72763 | dd908a1824c656c583283664bdb99050ffc3fbf05a40bed4fa7568d6f2db60f5 |

Only the baseline assertion produced stderr (18733 bytes, SHA-256 47a11261ad6d3f2efd81d7a486edb6e9a9b79b00307ee80a0a92677853e2171a). No skipped, todo, expected, as-marked or timed-out cases. All empty as-marked reports have SHA-256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. The app tests replace external renderer, world and paint boundaries. No new direct evidence for other choices, reduced motion at this size, hardware or the full suite.
