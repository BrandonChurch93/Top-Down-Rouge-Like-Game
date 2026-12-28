# Y11293 · Stationary mouse through a physical resize

On trial/phase2-11260, cc92963b210c35e3a17351b0b626ef07694c287d, a stationary mouse could reverse the knight’s aim one step after the view settled. The fault was a stale point, not the combat rules. In the unmodified game, shrinking 1280 × 768 to 1200 × 768 places the old picture at (0, 24), 1200 × 720. A move to client (580, 144) maps to (618⅔, 128) in that picture. That is left of 640 but right of 600. With no further motion, the real clock and listeners told left-up on tick 34, then right-up on 35 and 36. Growth to 1360 with x = 700 reversed the error.

## Repair

After the CSS dimensions are installed in sizeCanvas (original game.ts:1268–71), project the last client point through the same toCanvas used by a real move. This covers placing a held picture, replacing it and fitting the settled view. The head that thaws still reads the held picture; the next reads the fitted field. There is no call to an input handler. A retired hover stays retired, and no button, pointer ownership, warning, departure, key, thumb or timing decision changes.

Travel and aim need different coordinates. Count straight-line travel, including the origin of a spent Controller lost contact, in CSS pixels; scale the existing dead-zone threshold by CSS pixels per logical pixel. For a normal page that factor is 1 / DPR; for a held picture it also includes drawn width / source width. A named fit uses its existing CSS scale. This keeps motion and threshold in like units without treating a change of mapping as travel or discarding small real moves. An entitled mouse still aims and steers from logical pixels. No data, setting, save format, replay format, stored ride or existing test changed. New live inputs can of course record a corrected bearing or steer. Tests used memory saves.

## Evidence

Fresh isolated T5768 checkout, all nine branch pins matched. Verified single parent, tree, index, all selected contents and modes, tests and Tablet11260 pins. Node 20.20.2, npm 10.8.2, clean install ignoring scripts (expected Vitest engine warning only). Vitest 5.1.2 via Check11260 STOCK, nice 10, 440 s cap, serial with one worker, fresh report directories, default, JSON and as-marked reporters. No skipped, todo, marked, unexpected empty or timed-out tests. All successful runs had empty stderr.

| Run | Exit | ms | Passed / total | JSON SHA-256 |
| --- | ---: | ---: | ---: | --- |
| Original, new cursor test | 1 | 9729 | 6 / 12 | 09796369c3c1423cc8e85db5c51dacde8cb242780058e4b9c82f29c584939855 |
| Repair, identical cursor test | 0 | 9647 | 12 / 12 | c7c1bf8c4dd635f5288217c0ca3073bd07db8617da718976c760a38fe2e98af6 |
| Native turns | 0 | 29045 | 21 / 21 | be26f64c33d84eac20291eeaa1433a8bc295f1ca377a35c0aa25fbae049a20ed |
| Native controls and additional invariants | 1 | 63722 | 271 / 272 | 54f676821523f6e743702bc2baa70328c51f12c6685768a9485a85f28b743125 |
| Corrected invariant oracle alone | 0 | 12076 | 4 / 4 | 23908f807e0991fdc8c7cebdf29004afc078ade644d7efadbeb4cacfea91230c |

The six original failures were shrink, grow, before, vertical, dead zone and hold. With the repair (580, 144) stayed left-up for all three samples, and growth stayed right-up. The suite also checks motion after fitting, repeated resize, DPR2 with an inset, touch silence and rearming, Off and release. Native turns: 11211 (6), 11212 (4), 11220 (2), 11227 (6), 11226 (3). Native controls: controller-lost-free-mouse (19), controller-lost-held-key-thumb-click-moves-nothing (12), face-bearing (17), face (14), mouse-lesson-only-while-the-mouse-steers (11), mouse-steer (4), mouse-steered-first-ride-shows-its-lesson (34), pointer-upright (9), pointer-voice (31), resize-take-up-interruptions (2), steer-rest (6), thumb-wire (56), turn-keeps-hand-focus (53). All 268 passed.

The additional file checked cumulative movement across a fit at DPR1 and DPR2, key priority and blocked down, and a retired hover on an earned 150% desktop hand. Its only failure was my final click oracle at line 182: expected replay [1], received [] one frame after a fresh lift. Addendum 037 rule 12 holds the choice for 0.40 s. With lead approval I changed only this new oracle: assert slot 1 on every step 0–23 with neither replay pick nor early card, then exactly [1] and one more card. The same four cases passed. No production change after the first green. Final coverage is 305 distinct passing cases in 20 files across runs, not one combined run.

## File seals and limits

- src/app/game.ts: 279645 B, SHA-256 95c51f222ba546564fa44a8690ad1971843769151211463ae84ab8af25ae52f2 → 280286 B, b6e64564148c561f7ceca06dad1ddd36a4b85d8c902b7caa8584a9b957e55ad0 (+23/−10).
- tests/app/viewport/turn-cursor-11293.test.ts: new, 10560 B, eee7b6fe90add0ed50fb8a886ab1e4d4c32b4c18d6c11d1cdff02dbd8b9a77d8 throughout.
- tests/app/viewport/turn-cursor-invariants-11293.test.ts: new, initially 10310 B, 1fccb26f7a6f9e7be2ba8986385c8285e8cf191651689e64f8202b7f680c5a6a; corrected 10713 B, 239d287322c00044cd487044686c0f0bbff2e1dc7e50e0a0a8fb00181cc4c0da.

Display, world asset and painter boundaries use the 11211 pattern. This is clocked app evidence, not a browser, graphics, full-suite, typecheck, build or deployment result. It does not establish a fix for any independent thumb issue or externally transformed canvas.
