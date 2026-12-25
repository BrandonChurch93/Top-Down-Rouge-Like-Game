# First Level Up on a touch tablet at 150% — Y9455

On the first open-pane pick, each of the three offers and the selected pane should carry one New badge and no second New beside the rank pips. The Lance still opens its own reading on a long press; lifting after that read neither chooses the card nor changes the selection. The detail is a separate reading, not a fourth offer.

## What changed and why

On trial/phase2-9326 at 8ff78d305b96ba532ea268493df795c307bf8e33, firstTabletCaption required the reference pixel density, dimensions, scale and coincident safe/design boxes. A different live tablet could never reach the existing per-face fit proof.

- Pick: keep the reference route intact. Outside it admit only the first touch pick with the open 150% pane. Recompute the LR515 window rule and require the current iPad family, dimensions, scale, density, block and safe box. This rejects a retained family on rotation without hardcoding a second window.
- Pick: reuse fittedNewCaptions after the detail has read its rank. The selected pane has its own control and fit check. Keep the rank unless the same face has a visible matching New badge, adequate word and ribbon room, and a safe projected rectangle. No change to Held/Found priority, other ranks, pips, selection, input, timing, lessons, receipts, or non-tablet code.
- Basis: kit/addenda/037 rule 4 and 052, kit/04-LOOK, game-plan/SCREENS-run.md and GAME-PLAN-text.md. The approved manifest names UI2-1 for the wide HUD and UI3-1 for Level Up. No art, outlines, words or layout assets changed. Image review belongs to the lead.

## Headless measurements

The new test earns the actual seeded first hand, sets touch and 150% text, waits for the input gate and rest, uses the loaded presenter source and committed kit, then holds the Lance for the configured long-press interval and lifts. It checks the three named offers, the pane on card:0, the copied-form fallback, pips, the fitted crossing badges and text inside each rank box. The measurement is composed text, not GPU pixels.

| Window | Before: redundant rank labels at rest / read / lift | After | Rim badges per phase |
| --- | --- | --- | --- |
| 2048×1536 DPR2 | 0 / 0 / 0 | 0 / 0 / 0 | 4 |
| 1024×768 DPR1 | 4 / 4 / 4 | 0 / 0 / 0 | 4 |
| 1000×750 DPR1 | 4 / 4 / 4 | 0 / 0 / 0 | 4 |

The first probe passed 3/3 before the fix: Control.over contains only pieces crossing the rim. That check stayed. The strengthened test additionally counted visible bound rank children and their composed ink separately. With the binder unchanged it failed only the two DPR1 cases on that new assertion, with one extra bound and printed rank per face at all three phases. The exact strengthened test then passed unmodified.

Node 20.20.2, npm 10.8.2, locked Vitest 5.1.2 (engine warning), one worker, no file parallelism or filesystem module cache, default/JSON/as-marked reporters. The initial probe and regression each ran only tests/ui/tablet-new-9455.test.ts. Green ran that file (3), hand-caption-stage.test.ts (8) and hand-bay-continuity-stage.test.ts (11) together. No skips, todos, marked failures or snapshot changes.

| Run | Passed / failed | Native report SHA-256 |
| --- | --- | --- |
| Rim probe | 3 / 0 | 9724295b3fa6241f9442dcee0f8942878b1527d307c5d3329176b4c9189fd658 |
| Strengthened before | 1 / 2 | c1c584d0d5f343b75ce0af815c7e76763c0cccba375e1a4f7c8c7cc908527604 |
| Focused after | 22 / 0 | 3fe260d94eed53df398d53a98ae619958cd7abd07d9dbe935c90719cd90305c9 |

Source, index, tool and installed dependency seals matched before/after each run; only expected Vitest caches and private outputs remained. Two private verification issues were retained: an early static resolver mistook a regular module for a directory, and the probe report reader expected an array rather than the asMarked envelope. Both were corrected outside the checkout. The original probe report was checked without replaying it. All adopted exits were zero; one short-lived process was reaped before its birth sample. No process was signalled by the supervisor.

Data set 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a unchanged; no stored ride moved. No browser, build, type check, full-suite or device-rotation claim. The lead owns the joined visual and release gates.
