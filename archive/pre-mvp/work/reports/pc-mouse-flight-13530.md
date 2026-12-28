# PC150 mouse: keep the earned picture in flight

At 960 × 540, DPR 1, Text 150%, Face, full motion and default flash, the chosen weapon now leaves the picture the mouse actually pressed. Blight Curse flies to W2. Thunder Bell no longer jumps at release and flies under its New label to W3. These are submitted app drawing commands and measured text bounds, not sampled pixels or final art approval.

## Reproduction

Base: T13430 (3b64ba424c4eb41bce9884065c19b922240350d9) with the PC calm, heading and large keyboard layer product files. Fresh account, default ride, Enter on Title only. A bare mouse click switches ownership; both hands are earned normally and chosen by hovering, pressing, holding and releasing the drawn target. No state injection.

The first failing observation exposed a mistaken assumption: the shortcut on the fallback picture is not where the held shortcut stood. Before changing product code, a separate clean run checked the held rim and the actual crossed word instead. Plan check and TYPE passed. STOCK failed tests/app/pc-mouse-flight-13530.test.ts (SHA-256 ad0940170cdbda38ee820a10230525a22712a36733fab1d96a1951921f5e2232). Both hands lacked a second picture throughout C8–23. Bell's source jumped from y 201.083 to 192.5 at C0, taking its shortcut off the rim.

## Decisions and measures

- The native hand has no build strip for the ordinary cue. Preserve the fitted first lesson and use the native vacant-slot cue on its animated row. On the return, reuse the fitted motion projection and depth rule because the ordinary row has the wrong launch point.
- Require the submitted art, same accepted primary mouse pick, unchanged live deal and matching projected origin. The keys lesson alone does not identify a mouse. Keep input acceptance, grants, clocks and lesson ownership outside the helper.
- The unchanged test now passes. Across each hand's hover, held frame and all 24 choice frames the stationary picture and marks stay anchored. C8 starts on that picture, C8–22 follow the scheduled smoothstep, and C23 matches the next HUD inset. Bell crosses the New backing at C11–16 and measured letters at C12–15. At C15 the source, flyer, backing and text are indices 51/52/53/54. The guest depth ranges remain intact.

| Pick | Gate / tick held | Origin (x, y), 52.25 × 50 | HUD (x, y), 30 × 30 | Grant at gate / tick | Lesson added on close |
| --- | --- | --- | --- | --- | --- |
| Blight Curse, position 1 | 579 / 555 | 341, 245.833 | 52, 66 | 580 / 556 | First card |
| Thunder Bell, position 0 | 1378 / 1331 | 33.75, 201.083 | 91, 66 | 1379 / 1332 | Card tools |

Plan check and TYPE passed again. Single-worker STOCK passed four selected cases: mouse, native keyboard, Xbox and DPR2 keyboard. No marked exceptions. The old diagnostic requiring an unmodified mouse page was not selected; it contradicts the new behavior. Xbox and DPR2 still lack a flyer and were checked for isolation, not repaired. The ride inputs, grants and lesson results matched before and after. No data set or stored ride changed. No claim for other deals, devices, motion settings or the full suite.
