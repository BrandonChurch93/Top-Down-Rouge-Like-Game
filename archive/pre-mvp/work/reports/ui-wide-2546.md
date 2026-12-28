# Y2546 · Earned wide keyboard hand

Base: trial/level-up-2519 and agent/ui-focus-2518 at `31bb572f09e4907db2416afd95c73fab38537253`, tree `3e03be82276d7917ec982ef3df226a4b47f1764f`. The retained checkout was clean. Main remained pinned to `40919ba5005996b1f85b0218f126c685e028b74e`.

## Failure and repair

The first-deal keyboard decoration was rejected, not lost by input handling. With the raised PC100 row, the painted tag top is 380. The lower gap is 888 − 882.4 = 5.6. The 56-high queue-backed pill therefore wanted y318.4–374.4; the upper lesson ends at 319 and needs a 2.8 guard. The y321.8 minimum rejected that candidate. No keyboard wings reached the page.

In `src/ui/binders/g2/hand-arcade-wide.ts`, try the normal queue height first. Only if it fails above the raised first hand, try the live level's own height, requiring room for its full line. Keep the width, text, style, scaling and horizontal padding. Require positive gaps, the existing full guard and the painted gap balance from addendum 038. The second hand retains its own rail and standard height. The split reading starts beyond both focus strokes and the same rounded clear foot as the charges plate.

- Accepted first level plate: x855, width 210, y322.4–374.4, type 30. The existing pill.dark three-slice skin scales both caps uniformly by 52/90; their combined 46.8 leaves 163.2 of centre run. Top clearance is 3.4; painted pill/tag and reading/count gaps are both 5.6.
- The rejected split candidate started at y822. Both visible wings now run 824–882.4. The three 457×421 card targets still equal their draws at y394–815. Gold ends at 821 and the dark stroke at 822 (exclusive), leaving two rows before the wings and the charges lesson. First and charges plates stay at y266–319 and 824–877. No changes to tools, choices, input, animation, lesson ownership, simulation, save or replay.
- An intermediate 56-high fit passed within the 1 pt rule (2.2 vs 2.8 gaps; commands 85498 and 64417). It was not retained. The authorized native level height gives exact balance without shrinking type or moving either lesson.

## Evidence

Local stock Vitest, --maxWorkers=1. Raw combined stdout/stderr SHA-256 below, including original colour codes.

- Untouched RED 80897: `tests/app/hand-wide-earned-detail.test.ts:3663`, wide keys Text 100 H1 rest 0: [false,false] instead of [false,true]. One selected failure, 66 unselected; log `9a0fad05262e738d4ab0d680eb0e4b976bfbc6aa592fcacd4939ce70a644a35d`. The unchanged driver's file SHA-256 is `b9135e8f92950bb2888299c5bff5782ad26427e212dd765d6471d81bacf28bab`.
- Temporary measurement 65625 confirmed y318.4 against 321.8. Direct earned test RED 79356: the reading did not fit. The probe was removed. The final `tests/ui/hand-focus-clearance.test.ts` additionally exercises the actual presenter bind, banner handling and handPortico. It checks 12 incoming and 12 composed homes, mixed input refusal and recovery, real level ink and slices, stable targets and two new text-bearing wings on every focus. Stock coverage separately drives outside down/up and first/second hand submission.
- Selected native-fit GREEN 52719: 2/2 selected, log `19180f375ab7e3882e41695b4c35e17cb701989a37b41114b7abce850998a013`.
- Complete GREEN 97578: 315/315, 12 files, 165.16 s, log `cbf04836f65ca6fa8049a8a044c61593462b7dcd43c1953d2d546d9773c6db4b`. Under tests/app: hand-wide-earned-detail 67, first-hand-lesson-windows 71, controller-lost-focus-returns 28, hand-focus 5, focus-ring 5, held-tag 17, first-hand-pick-step-caption 49. Under tests/ui: hand-focus-clearance 4, hand-portico-stage 7, hand-credit-stage 32, hand-marginalia-stage 27, hand-lesson-geometry 3. No skips, timeout edits or stubs. Free minima disk/shm/effective memory: 17,856,626,688 / 4,171,915,264 / 5,662,470,144 bytes; PID headroom 27,936.

No compiler retry, full project suite, build, deployment, browser, physical reconnect, pixel capture or replay run here. The geometry and focus-return tests are separate evidence, not a rendered reconnect check. Lead retains integration, visual and release decisions.
