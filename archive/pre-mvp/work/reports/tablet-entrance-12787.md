# First touch offer at 150%: one teaching position through unlock

On trial/phase2-12734 at a18993e86f4e9dc593f8646f7d618aefc1eb44cb, the first lesson changed position and wrapping on the first resting submission without any card or tool press. The locked entrance used the carried one-line plate. Only rest used Cistern and Grotto's measured side lane. This is independent of cancellation and occurred both with and without caps queries.

## Layout change

The iPad presenter in src/app/hand-filigree.ts now measures the held standard form with a frame-free copy of the live facts for this idle, touch-only first entrance (150%, reference window, DPR 1, selector zero). No simulated tick, projected action, synthetic rest or request for a missing form. In src/ui/binders/g2/hand-grotto.ts, grottoEntrance requires one matching carried plate in both bindings and the held teaching form. It reuses place and wrap: the banner, pinned HUD, grown targets, badges, open pane, reference lesson clearance, native type and studs determine the fit. Failure leaves the original unchanged.

Only the original plate's array position takes the measured replacement. No measured control or other measured element is submitted. Cards rise from below their measured resting edge, and the title still uses its own scheduled drop and scale. No change to the ordinary submission/credit path, gate, pause, tool handling, HUD, equipment, effects or rest reader. The placement is not a landing. This preserves the distinction between showing and earning the lesson (O2673/O2747; kit/addenda 037 rules 6–15, 038 clearance, 044 and 055–057). No change to level_up.ts, input, assets, settings or stock expectations.

## Paired reproduction

The frozen tests/app/tablet-entrance-12784.test.ts (10,361 bytes, SHA256 5ae03ba4e7541498b184325eca2f59798b1c22049248c6eb4ad88fed403679e1) drives the app through menu touches with a test host, not a browser. Seed 20261202, 1024×768, 18 kills, HP 45, combat tick 621. Each cadence ran with no reader and with capsShown after each submission. Each run recorded 48 entrance submissions and three rests. The 16.667 ms cadence visits every step 0–47; 17/17/16 ms also exercises repeated and skipped steps.

- RED: four of four failed the same location/wrap assertion at line 203. Entrance text (336.5, 209, 351, 48) on plate (306.5, 209, 411, 48) changed to the right-hand two-line lane at rest.
- GREEN: four of four passed. All 204 submissions had “Choose a” / “weapon or relic” at 30 px, text (720, 137.75, 226, 72), plate (690, 117.25, 286, 108). Every recorded field other than plate, text rect and lines matched RED. No first or tools credit appeared while open, no card awarded, no additional render or caps from a read. The paired row arrays matched exactly within each cadence (SHA256 of JSON.stringify(out): 9beec80e7a5808dae723bcfb8b376879cfbef0554c547cb0857e313bd91c3477 and 0c472db6ca0729100ad6cda44f75dc7899a84fb9ed4e83a7f0c88b8fbcbd6f37).

## Verification

Pinned Node 20.20.2, offline after installation. Plan check 0.057 s, 336 B stdout 450833f3; full tsc --noEmit --singleThreaded 42.839 s, silent. Both exited zero. Stock Vitest single worker, no file parallelism or fs module cache, default/JSON/as-marked reporters. No skips, todo, marked tests, timeouts or retries.

| Run | Exit | Seconds | Passed | SHA256 prefixes stdout / stderr / JSON / marked |
|---|---:|---:|---:|---|
| Frozen RED | 1 | 15.754 | 0/4 | 5630d2c8 / 12630ba7 / 25cabe37 / 318be916 |
| Same GREEN | 0 | 21.396 | 4/4 | 96808589 / empty / 7cce2704 / 318be916 |
| Existing focused | 0 | 121.789 | 82/82 | ddceafd0 / empty / ac2bf485 / 318be916 |

Existing tests/app files (.test.ts): tablet-early-cancel-12530 (4), tablet-entrance-11033 (4), tablet-bay-cue-11306 (15), hand-pause (5), hand-tablet-earned-tools (27), tablet-dense-entrance-11948 (2). Existing tests/ui files (.test.ts): hand-grotto-stage (6), hand-cistern-stage (7), hand-bay-continuity-stage (12).

The two tracked edits add 44 lines (git diff SHA256 8f1cdc2fb33f4ca9caeb90b959555920b65468119222f64207cda8d178fb32f0). The original selected bytes, index, dependency inventory and seven named refs were rechecked. No commit or publication. This is focused submission evidence, not full-suite, browser, device, performance or visual approval. The additional binding and composition cost per eligible entrance frame is unprofiled. Other offers, changed input ownership, non-reference geometry and a later combined tree are not certified by this pair.
