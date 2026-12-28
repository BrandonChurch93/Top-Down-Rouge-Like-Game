# Hand test limits · Y2724

The first red was Y8727 on trial/level-up-2566 at ad0d201c880756891c45e5efa45463dadba40623. At tests/ui/patience.test.ts:145 Vitest reported 154 files below the minimum instead of the one allowed. This was an assertion about registered limits, not a timeout during play. The existing five cases in tests/app/tap.test.ts stay in KEPT (:100–102).

I stripped terminal colors from the supplied failure and counted only added rows: 153 distinct files (16 app, 137 UI), 1,219 cases. I matched the paths and blobs in order against 3f654a2ae7101eb1894ba84942689e0cc6e31921. The guard blob is da0e2d78d8b4a261c1aa04cd42715cd97fd8d364. SHA-256 of the failure: f2c4185d0a6d176c55c06d4ede0721496b95f4688823f0f2955a94594504f991; of the path lines: d83a4b41de180092061d10c5a46c9139a2642c4907219d276883dba42939d75c; of the blob ID, space, path lines: dbec9f19a2820a1fae569015aed7308655254dc294a5763ffc38a65f24f40f7e. Both lists end each row with LF.

## Decisions under addendum 052

I used the existing file defaults from tests/ui/fit/patience.ts:160–169 and the first-import convention in tests/ui/patience.test.ts:84–88. A file that drives the simulation takes limit-loop (240,000 ms); layout and loader checks alone take limit-files (60,000 ms). These are file defaults, not a claim that every case in a mixed file steps the simulation. The guard checks only the lower floor (:114–117), so the source evidence matters.

- 148 loop files, 1,105 deficient cases. I added the loop import to 147 files. Core.step reaches sim.step at src/app/core.ts:3248–3379. In tests/app/helpers.ts:108–124 stepTo advances the core, and toHand rides to Level Up and through its input gate. This includes tests/ui/laid.test.ts:9–10 despite its layout subject. The cadence test instead advances core.frame at tests/ui/hand-cadence-stage.test.ts:60,69–75.
- One exception: tests/app/first-hand-lesson-windows.test.ts already takes limit-loop first (:48) and imports RIDES_LOOP_MS (:65). Its iPad relic test (:2334) starts a ride (:2358–2361) and reaches core.step through toHand and until (:114–115,105). Its own 15_000 at :2437 overrides the default. I changed that argument only to RIDES_LOOP_MS.
- Five files, 114 cases, take the lower default. They check cold or retried layout loading, generated lessons and prompts without driving a ride. No other short explicit override was identified. Larger and other explicit budgets stay intact.

The test bodies, assertions, expected failures, fixtures, guard, config and shared limits are unchanged. No game code, data set, stored ride, replay, art or plan changed. A player sees the same screen; this test-only change has no new visual sheet. Stock validation with full public fixtures is still due separately. I did not run Vitest or a build, and do not claim the guard is green.

## Evidence by file

The counts are from the first red. Lines refer to the unedited base and point to a step, helper call, frame advance or representative layout-only check.

| File | Cases below minimum | Evidence | Base line |
| --- | ---: | --- | ---: |
| tests/app/first-hand-lesson-windows.test.ts | 1 | Core.step | 105 |
| tests/app/hand-porch-choice-stage.test.ts | 3 | Core.step | 40 |
| tests/app/hand-porch-owner.test.ts | 3 | Core.step | 35 |
| tests/app/hand-porch-stage.test.ts | 2 | Core.step | 47 |
| tests/app/hand-save-earned-redraw.test.ts | 2 | Core.step | 28 |
| tests/app/hand-sideways-large-geometry.test.ts | 1 | Core.step | 63 |
| tests/app/hand-sideways-large.test.ts | 5 | Core.step | 83 |
| tests/app/hand-tablet-earned-tools.test.ts | 27 | Core.step | 263 |
| tests/app/hand-transept-geometry.test.ts | 1 | Core.step | 182 |
| tests/app/hand-transept-key.test.ts | 3 | Core.step | 222 |
| tests/app/hand-transept-pair.test.ts | 5 | Core.step | 84 |
| tests/app/hand-transept-route.test.ts | 4 | Core.step | 76 |
| tests/app/hand-transept-second.test.ts | 7 | Core.step | 232 |
| tests/app/hand-transept125-geometry.test.ts | 1 | Core.step | 196 |
| tests/app/hand-upright-large.test.ts | 3 | Core.step | 80 |
| tests/app/hand-wide-earned-detail.test.ts | 18 | Core.step | 92 |
| tests/ui/hand-aisle-stage.test.ts | 9 | Core.step | 48 |
| tests/ui/hand-alcove-stage.test.ts | 3 | Core.step | 32 |
| tests/ui/hand-arcade-stage.test.ts | 6 | Core.step | 86 |
| tests/ui/hand-arch-stage.test.ts | 5 | Core.step | 16 |
| tests/ui/hand-archway-stage.test.ts | 2 | toHand | 45 |
| tests/ui/hand-arclet-registry-stage.test.ts | 3 | Core.step | 53 |
| tests/ui/hand-balcony-stage.test.ts | 6 | Core.step | 59 |
| tests/ui/hand-banks-stage.test.ts | 60 | toHand | 35 |
| tests/ui/hand-baton-stage.test.ts | 4 | Core.step | 39 |
| tests/ui/hand-bay-continuity-stage.test.ts | 11 | Core.step | 78 |
| tests/ui/hand-bay-route-stage.test.ts | 13 | Core.step | 74 |
| tests/ui/hand-beacon-stage.test.ts | 7 | Core.step | 119 |
| tests/ui/hand-beam-stage.test.ts | 12 | Core.step | 53 |
| tests/ui/hand-bower-stage.test.ts | 7 | Core.step | 46 |
| tests/ui/hand-cadence-stage.test.ts | 5 | core.frame | 60 |
| tests/ui/hand-cairn-stage.test.ts | 5 | Core.step | 44 |
| tests/ui/hand-caption-join-stage.test.ts | 4 | Core.step | 55 |
| tests/ui/hand-caption-stage.test.ts | 8 | Core.step | 55 |
| tests/ui/hand-chapel-stage.test.ts | 9 | Core.step | 63 |
| tests/ui/hand-cistern-stage.test.ts | 7 | Core.step | 56 |
| tests/ui/hand-clasp-stage.test.ts | 1 | Core.step | 90 |
| tests/ui/hand-clerestory-caption716-stage.test.ts | 2 | Core.step | 77 |
| tests/ui/hand-clerestory-pointer-stage.test.ts | 20 | Core.step | 75 |
| tests/ui/hand-clerestory-route-stage.test.ts | 10 | Core.step | 73 |
| tests/ui/hand-clerestory-save-stage.test.ts | 3 | Core.step | 84 |
| tests/ui/hand-clerestory-turn643-stage.test.ts | 1 | Core.step | 75 |
| tests/ui/hand-cloister-caption-safety-stage.test.ts | 8 | Core.step | 66 |
| tests/ui/hand-cloister-caption-stage.test.ts | 1 | Core.step | 61 |
| tests/ui/hand-cloister-join-stage.test.ts | 7 | Core.step | 38 |
| tests/ui/hand-cloister-route-stage.test.ts | 2 | Core.step | 58 |
| tests/ui/hand-cloister-stage.test.ts | 6 | Core.step | 49 |
| tests/ui/hand-coin-stage.test.ts | 1 | Core.step | 79 |
| tests/ui/hand-compass-stage.test.ts | 3 | Core.step | 49 |
| tests/ui/hand-confirm-stage.test.ts | 7 | Core.step | 72 |
| tests/ui/hand-cove-stage.test.ts | 9 | Core.step | 36 |
| tests/ui/hand-credit-stage.test.ts | 32 | stepTo | 34 |
| tests/ui/hand-dais-stage.test.ts | 10 | Core.step | 72 |
| tests/ui/hand-descent-stage.test.ts | 7 | Core.step | 40 |
| tests/ui/hand-dial-stage.test.ts | 10 | Core.step | 48 |
| tests/ui/hand-face-stage.test.ts | 9 | stepTo | 35 |
| tests/ui/hand-fanlight-stage.test.ts | 9 | Core.step | 43 |
| tests/ui/hand-ferry-stage.test.ts | 3 | Core.step | 42 |
| tests/ui/hand-filigree-stage.test.ts | 2 | Core.step | 130 |
| tests/ui/hand-flagstone-controls-stage.test.ts | 4 | Core.step | 116 |
| tests/ui/hand-flagstone-rank-stage.test.ts | 6 | Core.step | 81 |
| tests/ui/hand-flagstone-stage.test.ts | 4 | Core.step | 140 |
| tests/ui/hand-flight-stage.test.ts | 6 | Core.step | 84 |
| tests/ui/hand-focus-clearance.test.ts | 4 | Core.step | 100 |
| tests/ui/hand-folio-stage.test.ts | 2 | Core.step | 57 |
| tests/ui/hand-ford-stage.test.ts | 4 | Core.step | 16 |
| tests/ui/hand-gable-stage.test.ts | 5 | Core.step | 57 |
| tests/ui/hand-gallery-stage.test.ts | 9 | Core.step | 67 |
| tests/ui/hand-gatehouse-stage.test.ts | 2 | Core.step | 112 |
| tests/ui/hand-gatekeeper-stage.test.ts | 12 | Core.step | 48 |
| tests/ui/hand-guild-stage.test.ts | 6 | Core.step | 71 |
| tests/ui/hand-herald-stage.test.ts | 4 | Core.step | 52 |
| tests/ui/hand-hud-stage.test.ts | 9 | stepTo | 26 |
| tests/ui/hand-inspect-stage.test.ts | 11 | Core.step | 37 |
| tests/ui/hand-jamb-stage.test.ts | 5 | toHand | 42 |
| tests/ui/hand-keel-stage.test.ts | 7 | Core.step | 139 |
| tests/ui/hand-keystone-stage.test.ts | 5 | Core.step | 43 |
| tests/ui/hand-lancet-association.test.ts | 1 | Core.step | 87 |
| tests/ui/hand-lancet-save.test.ts | 1 | Core.step | 86 |
| tests/ui/hand-lantern-stage.test.ts | 12 | Core.step | 36 |
| tests/ui/hand-latch-stage.test.ts | 11 | Core.step | 30 |
| tests/ui/hand-ledge-stage.test.ts | 4 | Core.step | 30 |
| tests/ui/hand-lesson-geometry.test.ts | 3 | toHand | 7 |
| tests/ui/hand-lesson-stage.test.ts | 88 | stepTo | 36 |
| tests/ui/hand-lift557-stage.test.ts | 12 | Core.step | 51 |
| tests/ui/hand-locket-stage.test.ts | 7 | Core.step | 97 |
| tests/ui/hand-mantle-stage.test.ts | 3 | Core.step | 292 |
| tests/ui/hand-marginalia-stage.test.ts | 27 | Core.step | 168 |
| tests/ui/hand-merlon-stage.test.ts | 10 | Core.step | 101 |
| tests/ui/hand-narthex-stage.test.ts | 1 | Core.step | 245 |
| tests/ui/hand-nave-route.test.ts | 10 | Core.step | 76 |
| tests/ui/hand-nave-save.test.ts | 1 | Core.step | 71 |
| tests/ui/hand-nave-stage.test.ts | 9 | Core.step | 39 |
| tests/ui/hand-nave125-route.test.ts | 8 | Core.step | 84 |
| tests/ui/hand-oriel-stage.test.ts | 7 | Core.step | 67 |
| tests/ui/hand-padlint-stage.test.ts | 14 | Core.step | 60 |
| tests/ui/hand-parchment-stage.test.ts | 2 | Core.step | 203 |
| tests/ui/hand-pause-stage.test.ts | 5 | Core.step | 49 |
| tests/ui/hand-plate-stage.test.ts | 2 | toHand | 26 |
| tests/ui/hand-porchway-stage.test.ts | 10 | Core.step | 43 |
| tests/ui/hand-portal-stage.test.ts | 7 | Core.step | 111 |
| tests/ui/hand-portico-stage.test.ts | 7 | Core.step | 50 |
| tests/ui/hand-quay-stage.test.ts | 13 | Core.step | 38 |
| tests/ui/hand-quote-stage.test.ts | 10 | Core.step | 33 |
| tests/ui/hand-rack-633-stage.test.ts | 9 | Core.step | 163 |
| tests/ui/hand-rack-flow-stage.test.ts | 2 | Core.step | 148 |
| tests/ui/hand-rack-journey-stage.test.ts | 4 | Core.step | 148 |
| tests/ui/hand-rack-modal-stage.test.ts | 10 | Core.step | 150 |
| tests/ui/hand-rack-solo-stage.test.ts | 2 | Core.step | 155 |
| tests/ui/hand-read-stage.test.ts | 8 | Core.step | 55 |
| tests/ui/hand-reel-stage.test.ts | 8 | Core.step | 133 |
| tests/ui/hand-refill-611-stage.test.ts | 9 | Core.step | 169 |
| tests/ui/hand-refill-display554-stage.test.ts | 8 | Core.step | 49 |
| tests/ui/hand-refill-witness-stage.test.ts | 4 | Core.step | 43 |
| tests/ui/hand-relief-stage.test.ts | 7 | Core.step | 47 |
| tests/ui/hand-renewal-stage.test.ts | 6 | Core.step | 40 |
| tests/ui/hand-ringway-stage.test.ts | 3 | toHand | 34 |
| tests/ui/hand-saddle-stage.test.ts | 10 | Core.step | 162 |
| tests/ui/hand-sanctuary-stage.test.ts | 8 | Core.step | 164 |
| tests/ui/hand-sconce-stage.test.ts | 10 | Core.step | 59 |
| tests/ui/hand-seam-stage.test.ts | 3 | Core.step | 95 |
| tests/ui/hand-sheet561-stage.test.ts | 20 | Core.step | 55 |
| tests/ui/hand-signet-stage.test.ts | 5 | Core.step | 101 |
| tests/ui/hand-sill-stage.test.ts | 4 | Core.step | 39 |
| tests/ui/hand-spacing-stage.test.ts | 8 | Core.step | 159 |
| tests/ui/hand-span-stage.test.ts | 8 | Core.step | 185 |
| tests/ui/hand-spandrel-return-guards-stage.test.ts | 1 | Core.step | 45 |
| tests/ui/hand-spandrel-stage.test.ts | 2 | Core.step | 51 |
| tests/ui/hand-spire-stage.test.ts | 8 | Core.step | 68 |
| tests/ui/hand-steeple-stage.test.ts | 6 | toHand | 24 |
| tests/ui/hand-stride-stage.test.ts | 2 | Core.step | 53 |
| tests/ui/hand-submit-stage.test.ts | 10 | Core.step | 16 |
| tests/ui/hand-tabard-stage.test.ts | 5 | toHand | 35 |
| tests/ui/hand-temple-stage.test.ts | 5 | Core.step | 63 |
| tests/ui/hand-terrace-stage.test.ts | 8 | Core.step | 46 |
| tests/ui/hand-title-stage.test.ts | 10 | Core.step | 42 |
| tests/ui/hand-tools-stage.test.ts | 13 | Core.step | 37 |
| tests/ui/hand-tower-stage.test.ts | 4 | Core.step | 118 |
| tests/ui/hand-tracery-stage.test.ts | 6 | Core.step | 51 |
| tests/ui/hand-transit-stage.test.ts | 8 | Core.step | 95 |
| tests/ui/hand-turnstile-stage.test.ts | 8 | Core.step | 45 |
| tests/ui/hand-tympanum-stage.test.ts | 6 | Core.step | 74 |
| tests/ui/hand-vault-stage.test.ts | 7 | Core.step | 26 |
| tests/ui/hand-vigil-stage.test.ts | 3 | Core.step | 37 |
| tests/ui/hand-wicket-stage.test.ts | 1 | Core.step | 31 |
| tests/ui/hand-witness-stage.test.ts | 1 | Core.step | 26 |
| tests/ui/hand-writ-stage.test.ts | 3 | Core.step | 47 |
| tests/ui/laid-cold.test.ts | 2 | layout only | 23 |
| tests/ui/laid.test.ts | 7 | stepTo | 10 |
| tests/ui/lay-hand-lessons.test.ts | 58 | layout only | 46 |
| tests/ui/lay-prompt.test.ts | 52 | layout only | 49 |
| tests/ui/teaching-cold.test.ts | 1 | layout only | 38 |
| tests/ui/teaching-retry.test.ts | 1 | layout only | 42 |
