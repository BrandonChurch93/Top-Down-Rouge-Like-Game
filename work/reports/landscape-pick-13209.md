# Sideways phone first touch pick at Text 100

The sealed Lance regression failed on trial/phase2-13159 and passed after the drawing change. The original card and its single New badge now stay in their lane. The bright second picture flies into the native inset and stays there for the final choice frame. This result covers the app's submitted layout, not a browser, GPU or physical device.

## Change and boundary

The app remembered submitted upright rests but discarded the three-column sideways drawing on entry to an ordinary choice. The old fallback showed the stacked layout, six then two New labels, shifted slots, lost readouts and no settled Lance. The new submission guard also admits the first sideways deal at 100%. The shared departure rejects non-native windows, incomplete or changed racks, wrong lessons, focus/detail/keyed pages, changed turns, deal, layout, source or lost context. It requires the single displayed FIRST_CARD lesson, not CARD_TOOLS. It does not grant credit.

The native wave strip is rebound with its returning centre, field and readouts below the dim, twelve gear slots above. The existing hand projection poses the submitted rows once. Their outgoing roles become read-only. Only the selected item, not its evolution partner, supplies the separate cue. The existing cue uses the vacant slot for reduced-motion feedback and the native art geometry for flight and settlement. No simulation, input, eligibility for a press, award, fall, clock or old test changed.

## Reproduction and results

Baseline 3c9d52fcca5b63a8b44c21ab84a6a4b3e8a1a64e, tree ee652843b06364688de2c429483c5a596953e36b, sole parent e5444503ae003fd4f47d1c401d3df51d0f212900. Rechecked seven heads (SHA-256 0916974c7c1e257dcee3d37eb50869c9b48336d9be854d41cf36e1242f9dd48a), full 87,476 entries and T5768 selection 16,580 files, 354,856,818 bytes, 4,587 tracked tests, including the selected pin identities. Node 20.20.2, npm 10.8.2, TypeScript 7.0.2, Vitest 5.1.2. Existing private install; offline, independent fresh stage per command.

- src/app/game.ts +2/-1, 295778 bytes, SHA-256 824735f25b3fc425d62376a53fa6924e17013ac8198963c9dd03e730cfa47e74, blob 45d7cc11eb02852aa95ac968ef721903cdfa49cd.
- src/app/hand-portrait-choice.ts +27/-13, 10825 bytes, SHA-256 188b029cf22e8b52670d257f46c663bf9d6083411eb6df13129851891954c55a, blob 2d6332d80934960d7536db2d1bc223c8e181a3ea.
- Unchanged tests/app/landscape-pick-13151.test.ts, 14925 bytes, SHA-256 f6d24dd191bed4872885f82373d2d93f93d793be7bfb60f9a2e8893d0e1b3991, blob 2bff2d2c90b322faab6891a8bde2b8ab1573efa7.

Plan-values --check exit 0 (100 ms, 336 bytes stdout SHA-256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725); full tsc --noEmit --singleThreaded exit 0 (34753 ms, silent). Stock Vitest, one worker, no file parallelism or filesystem module cache, default + JSON + as-marked reporters. Each positive run exited 0 with empty stderr, exact file and assertion membership, no expected failures, skips, todos or timeouts. All five as-marked lists empty, SHA-256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

| Run | Files / passed of total | ms | Result JSON SHA-256 |
| --- | --- | ---: | --- |
| Baseline sealed, exit 1 at :281 | 1 / 0 of 1 | 11234 | 264cd9586a3b882956a3915568e18e35851c03eb489902f2e72195c4fe47fd05 |
| Fixed sealed | 1 / 1 of 1 | 11385 | ca99394f3402c86ffb40f2c47dd8e10a4db7a63c9723e120fe7ffbb380fb12d0 |
| Portrait | 10 / 22 of 22 | 68985 | c979d10dfc0d3dd629299a2270ec93077a595a85965ead308ba83e9b817b54bc |
| Sideways | 6 / 28 of 28 | 34341 | b71695eea50cd637eed6131557e0128b2169c3deb323bc8392a22d8fb448e253 |
| Tablet | 5 / 16 of 16 | 70014 | fb12164fa196c1406eb9aafb614ea583b42c1b4999402638e63ecb6b2482a5d9 |

Existing tests/app stems, .test.ts suffix:

- Portrait: portrait-banish-flight-12587, portrait-entrance-12720, portrait-heart-calm-12607, portrait-pick-labels-13128, portrait-rest-12602, portrait-return-departure-13145, portrait-return-gear-13066, portrait-return-labels-13064, portrait-return-lesson-13080, choice-panel-13019.
- Sideways: hand-new-exit, hand-sideways-large, hand-sideways-large-geometry, hand-transept-key, hand-transept-pair, hand-transept-route.
- Tablet: tablet-flight-10814, tablet-calm-10843, tablet-refit-choice-11783, tablet-slide-choice-12783, tablet-early-cancel-12530.

## Coordinates and limits

At 852 × 393 DPR 1, the observed three frames begin at x 116, 328, 540 and y 137, size 196 × 166.5. The first touch is (214, 220.25). Lance art remains (183, 161.5, 62, 62). The second weapon slot holds (46, 59, 28, 28) instead of the old (121.5, 12, 36, 36). Sixteen samples from step 8 through 23 reach (48, 61, 24, 24), centre (60, 73). Three held frames precede release. All 24 choice steps keep gate 566 / tick 542. The first HUD shows one rank-one Lance, one pick at 566 and clocks 567 / 543. No faults.

Remaining risk: at steps 7–8 the falling Blight frame can overlap fading tool amounts. The step 8 trace puts its bottom at 332.735. From lay-transept.ts and the native plan, the four round buttons start at x 301.5, 368.5, 435.5, 502.5 and y 321, size 48 square. Reroll, Hold and Banish count boxes start at x 330.8, 397.8, 464.8 and y 316.5, size 20 square; Skip starts at (494.5, 316.5), size 64 × 20. These are computed layout units, not measured glyphs. The sealed test does not check this overlap. Falls remain unchanged pending separate proof.

The sealed regression exercises normal motion and the first offer only, with external renderer, world and paint boundaries mocked. Adjacent cases include quiet feedback, different sizes, refit, mixed inputs and cancellation; they do not prove the same sideways 100% quiet path or other offers. No claim for later sideways deals, larger text, other pixel ratios, browser rendering, hardware or the full suite.
