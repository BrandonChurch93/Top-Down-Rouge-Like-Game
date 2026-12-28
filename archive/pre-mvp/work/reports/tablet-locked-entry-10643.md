# Tablet: ignored touches during the first deal (10643)

Phase 2 screen helper, addendum 052. Base `65599ec110a62ae91f9f60b365cbc6797db0a5cd`. This is a private working-tree repair and a submitted-scene check, not a browser, pixel, release or whole-suite verdict.

## What the player sees

On the first touch ride at tablet Text 125, touching a card and Reroll just before the deal opens should do nothing. The last card finishes its small rise, the tools brighten in place and the lower lesson appears at rest. Each new card still has one New on its rim and a readable rank in pips. Neither lifting the old fingers nor reversing their lift order should pick or spend anything. A fresh press and release can choose or Reroll normally.

## Cause and picks

- The entrance fitted by `traceryEntrance` uses an ordinary frame, not a tablet landing. At the last closed step the gate tick already equals inputFrom; the moment still bars a rest. With no fitted gate, `game.ts` replaced the idle Ride touch before synchronous hit refresh. A down on this ordinary frame cannot prove a new tablet contact. This lost the witness needed by the first rest, even with the primary finger alone.
- The ordinary fallback restored the taller cards and centred tool row. Its rim badge and rank word both say New. This is not two renders combined: the test counts visible text items on one submitted page and separates the rim from the interior of each face.
- Keep only the same idle touch that `hand-filigree.ts` used on the successful entrance. Track the installed receipt, held source and visible surface in `game.ts`. On a touch, require that same live frame and page, intact witness, clear input and one visible card or tool hit. Do not replace the idle witness for this ignored down, even if another ignored finger overlaps. The frame's own current check includes the deal, moment, step, ride and layout. A stale, blocked or mixed page, changed contact or pending tap/rest cannot use this exception.
- Do not approve a touch, retarget a release or skip normal dispatch. There is no new landing, fitted receipt or lesson credit. The rest still earns the pair by visible submission. No change to rank binding, long reads, timers, animation, other tablet sizes, other families, data, simulation, replay or storage. No stored ride was rewritten. The 51 non-provenance data files matched the manifest; no claim of a complete replay sweep.

## Measured proof

The one new app test uses the clock drive, real event listeners and an in-memory save. Node supplies the event host and a non-GPU sink. It uses the shared real-loop limit as its first import. Seed 20261202, touch 1024 × 768 at 1×, logical scale 1, Text 125, full motion, flashing on and 0.35 s delay. The earned offers were Knight's Lance, Blight Curse and Troll's Heart. At tick 621, gate 641, step 47/48, the pair is uncredited. Compare each interrupted phase to its corresponding untouched phase, including first rest at gate 642 and rest after lifts.

Two earlier admission stops concerned interpreter identity and an index stat refresh, not game behavior. The first untouched control then caught an incorrect test assumption: the last card's hit and draw y still travel from 309.52196296296296 to 309.5. That failure did not authorize a product edit. Only the control was corrected to project rest back by each card's height times the cube of its remaining rise divided by four, without tolerance. The original evidence was kept. The corrected test below was identical across RED and GREEN: 12,021 bytes, SHA-256 `628e87a0736cdbf21ffe44849fddce47fab1baa646b44d80f761a6f1c11d8d12`.

- RED, unmodified product: one failure at the final comparison, line 238. Both fingers, opposite lift order and primary alone each differed at held and released rest. In all six comparisons the heading moved, all three card and all four tool targets changed, the pair was false and each card showed one rim New plus one interior New, with five pips and one filled. The untouched control, ignored inputs and fresh actions passed. Exit 1, 17.47 s runner; JSON SHA-256 `96fd38d414c2578c196b0842295055670d0c693ef592c2d6cb5633993aab1b9c`.
- GREEN after the two app edits: 1/1, exit 0, 17.99 s. Exact title, card and tool hit/drawn comparisons passed; three rim New, zero interior, five pips and one filled per card. Pair true at rest. Old contacts caused no action, read, focus, build or charge change. Fresh taps at current centres, including reuse of a lifted ID, recorded exactly one pick of position zero or one Reroll with one charge spent. JSON SHA-256 `29500cb5e8cc52f053b5d83131e1206ee08d6ea364cddfd4393450fd50d48260`.
- Separate stock group: 29/29 (2 + 27), exit 0, 26.58 s. Includes the submitted long read retaining rank, copied-form and mixed-contact declines, cancellation, crossing between cards and fresh taps. This is not a separate stale-surface fault injection in the new clock test. JSON SHA-256 `3b771b8912f271de069da1d1c0af7a5a7c179fb5ddccbcfbaa4359f472aafe33`.
- Zero skipped, deferred or marked in these three runs. Static syntax/dependency closure unchanged across RED and GREEN (7,465 nodes, 6,549 active); separate stock closure 7,322 / 6,265. No compiler, custom probe credit, GPU or browser run.

From the private checkout with Node 20.20.2 and Vitest 5.1.2, offline, independent private environments and output directories. Set the arguments to the new file alone for RED and GREEN, then the two existing files together for the separate stock check:

```sh
set -- tests/app/tablet-locked-entry-10643.test.ts
# Stock group instead: set -- tests/app/tablet-entry-10345.test.ts tests/app/hand-tablet-earned-tools.test.ts
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default \
  --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```
