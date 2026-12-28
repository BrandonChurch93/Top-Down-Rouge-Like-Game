# Y11303 · A second thumb at the first fitted step

A held second thumb that moved during a small physical resize was telling a direction from the borrowed picture after that picture had gone. The corrected app reports left at the first running step and draws the disc at the actual contact. This is a Node app-route measurement, not browser or device evidence.

## Rule and fault

- kit/addenda/064, rules 2–7: preserve the landing anchor, use the second thumb's vector, apply the stick's size and dead zone without sensitivity, keep the last direction inside the zone, stop telling on lift. The riding thumb keeps its own steering and ownership.
- game-plan/rulings/LR515.md:21: freeze the run through the 200 ms rest. On family change or more than 15% change of a side, ask Pause; otherwise auto-thaw. It specifies no renderer primitive.
- The held front scales 1024×768 into 1000×768; the old anchor at (960,384) appears at (937.5,384). A contact at 949 is right of that image but left of the landing anchor on the fitted glass. Applying only the image inverse fed the old space into the first fitted step. Waiting until paint would be late: steerAll gathers the face before core.frame consumes the relay and advances play.
- Before source edits, turn-thumb-11303.test.ts failed seven of nine cases. From G339 the move at G342 to (949,384) yielded right (+1,0) and the rim-limited disc x=971.71875 at G352/T340, G353/T341, G354/T342. Moving one CSS pixel right to 950 then yielded left. Mirror x=75 wrongly gave x=51 and left. The dead zone fabricated a right direction from neutral or overwrote a previous left. The same stale error survived a riding-thumb lift. A large turn showed Pause but retained the stick middle until a later reading. Up and cancel passed.

## Change and checks

- src/app/game.ts: a single rectangle measurement in each of the two move paths. The existing source point still serves steering. For an eligible known contact, calculate the aim point directly from client position and target size, independent of the borrowed picture's offset, together with the incoming point scale. No clipping of the input to the physical letterbox. At settled fit consume the existing turn count beside the existing press cancellation; unchanged counts do not release a finger.
- src/app/thumb-wire.ts: gate on existing downs only, excluding the rider and unrelated contacts while an aim owner exists. src/app/inputs/touch.ts: carry the separate aim sample through an unresolved movement trail too. The rider still replays the original trail. Once the owner is known, only the aim point is measured for direction and retained for drawing, never applied after a false inverse-space movement.
- Unchanged primary test SHA256 6243cc336387a11e9492b7796b27af617bb0a57fbfb4ce8553a7e27cf1e12491: all nine green. G352 through G354 disc x=949, face (−1,0); x=950 still left. Mirror x=75 right. Expanded window's left bar x=10 y=414 gives grid-normalized (−0.87397,+0.48598), disc limited along that bearing. Neutral x=960 tells nothing; returning to x=958 preserves left. No changes to steering vectors on held primary. Both orders of lift, cancellation and first Pause verified.
- Title → Ride through the live listeners and real frame relay in the app harness, coarse, DPR 1, no insets, initial 1024×768. Rendering, asset and browser boundaries are doubles as in turn-input-11211; painted circle data and actual rider state are separate checks. No forced game state. No changes to simulation, timers, priority, mouse semantics, replay format or previous tests.

## Additional contact test and diagnostic

The first companion thumb-settle-11303.test.ts (SHA256 4f516b9653964076970aa39ee8e040b541fdd50dc53101122e6a389b1e70ee87) is a preserved failed diagnostic, not a proposed test to land. Six passed; the unsettled case stopped at line 168 on [T32, frozen=true, borrowed=false] rather than [32,true,true]. It had demanded a borrowed Sprite even when the second landing came after the last submit. The exact failing samePicture predicate is not established. The app also supports direct rendering under the physical mapping. No pixel claim follows from either signal.

With lead approval, a separately named contract test thumb-contact-11303.test.ts (SHA256 803c5412c13c50c1cbf1bdb147b409705b2dc01bc2734243f1bd341ccb998f0c) measures all 12 held gates, tick, position, health, attack, old layout identity and physical backing. Only the unresolved route records rather than requires borrowing. No production change between these runs. All seven passed:

- Unsettled second owner moved before its first reading: 0/12 borrowed; first thaw G45/T33 steer (1000,0), face (−1,0), centers (170,620) and (960,384), discs (240.703125,620) and (949,384). Greatsword attack 1 still held [0,0]; attack 2 at G79/T67 opened at π. Owner-specific lifts stopped aim then steering.
- Stationary aim, one thumb alone, new landing blocked on the bridge then fresh neutral then outside, movement through neutral, large rotation followed by real Resume and old moves/lifts without revival. Separate committed cut retained [0] through the direction change, then [0,π] on the next cut in the same attack.

## Receipts

Fresh trial/phase2-11260 cc92963b210c35e3a17351b0b626ef07694c287d, T5768, 16476 selected files / 353446485 bytes. Node 20.20.2, npm 10.8.2; normal Vitest 5.1.2 engine warning. Pinned stock command, single worker, JSON plus default and as-marked, 440 s bound per selection. Native results (SHA256), in actual order:

| Selection | Exit | Seconds | Pass / fail | Native JSON |
|---|---:|---:|---:|---|
| Primary before | 1 | 12 | 2 / 7 | adb8d07233d187ebe25a06546181717a7c7837e2424db36aa80b3736225f9055 |
| Primary after | 0 | 12 | 9 / 0 | 007e9d98ee8562bdb58797181ab6106ccc51ca90680db93ef355e953ce0b4167 |
| Diagnostic | 1 | 11 | 6 / 1 | b5c1d4afbd962b3dcab19c6a3ae35eccbe7661abdfcafa373ebce7c3d1f10e1d |
| Controls | 0 | 31 | 222 / 0 | a879ebab0569e662b4c157096c0069805b4cab5837392ca87457415a82c97c5c |
| Contact contract | 0 | 11 | 7 / 0 | 28385dfd9a913d17d7f95003882ea908670b3fd60ab5db9d6be97f1a074b341f |

All native case names unique within file. Primary name membership identical. No skipped, todo, timeout, expected or as-marked failures. All as-marked SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. Successful selections had empty stderr. Controls: held-touch-pause 9, second-thumb-tells 9, second-thumb 35, thumb-wire 56, touch-chase 15, turn-exit-11212 4, turn-input-11211 6, facing_step 88.

No full suite, compiler, build, browser, graphic quality judgment, or physical pacing claim. No proof here of an interleaved device-scale change without a later movement sample. The failed diagnostic is retained separately from the proposed primary and contract tests.
