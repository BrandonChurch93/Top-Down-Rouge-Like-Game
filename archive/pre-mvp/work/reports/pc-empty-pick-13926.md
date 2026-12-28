# Y13926 · A blank click during the first keyboard choice

Local candidate on trial/phase2-13872, parent ac9e50b2b2d56c72c92b6000ea38a3738293b2f7, tree 25e99b56eb724ae4fa6eb6a1f7fc550d17b41079. The focused native regression is green. The separate fractional pointer/Shift comparison is **RED on both parent and candidate**, not waived or repaired here. This is not a passing batch or a release.

## What the player sees

The original Y13884 browser runs earned the first hand in LA1.1 at 960×540 CSS, DPR 1, backing 960×540, computer, Text 125%, full motion. The ring stayed on Lance during Digit2, then its release chose Blight Curse. On keys, the moving icon reached the empty second weapon seat. Moving and pressing the mouse on empty space (2,2) after C11 and releasing after C12 instead printed a second New under Blight and removed the moving icon through C23. Both first combat frames showed the same single rank-one Curse at W2. The broken part was the picture, not the award.

The candidate keeps one New on the surviving card and carries the bright icon to the seat despite the click. This is measured at the submitted composition boundary, not a new browser or hardware observation. The passive three expanded descriptions, held reading and tutorial arrangement are outside this change.

Original browser receipts remain private. A and B frames.jsonl SHA256 respectively:

- faed1d158570f7fef0e1b6a6a3b5fa914c1c761b259f6b24aefbf0f06db7d610
- 4a9ee5b5b71d426029367fe872b48a4a56b49e93e1d66b5e42d09a06fee699f5

A C12/C16/C23/HUD PNG numbers 157/161/168/169; B 158/162/169/170. First HUD G618/T556 PNG SHA256 4fb2760842bff593955d9734c078624999e4ff7c1d4a66c899aa732e4f959fb6 on both. Browser A C4 and B C10 were not captured; unknown. B move then down at 17698 ms (C11), up then click at 17714 (C12), all trusted. No fresh combat mouse sample in those browser runs; the app regression supplies it.

## Decisions and guards

Addendum 037 rules 6, 9, 10, 12 and 14 distinguish the accepted choice from later inputs, the simulation from the presentation, and motion from calm. In src/app/game.ts the existing lift proof covered fractional 125 and native 150, not native 125. Its absence let a later device change select ordinary paint. The dense demand path does not apply to this native window.

- Admit the first native full-motion PC125 keyboard lift to the existing keyFlight proof using fullPickBlock. Do not branch on client coordinates, a particular item, a key code, viewport pixels or the interruption step. Leave admission for all prior mixed blocks intact.
- Require a clean, live submitted picture, accepted first keyboard lift and original deal. Reuse the same source, chosen position, before array and card identities, overlay, gate, layout, window, text size, turns and UI checks. The existing dropped-submission, turn and release invalidations remain. A verified choice owns paint, not input. Keep explicit false only for the previous mixed blocks: treating a missing native proof as false would also suppress ordinary fallback cues.
- Do not change focus, pointer handling, learned device, aim, credits, game rules, gear, charge spending, saves, data or timings. No new data set or stored-ride migration. Equipment and pick inputs match before/after for the measured routes. No whole replay sweep or claim about unrelated layouts. No changes to Portico, demand, other projection files or existing tests.

## Red first, then the same test green

Fresh T5768 sparse checkout; 34 named refs, raw commit and both ordered parents, tree and index receipts, 76 integrated / 48 on disk, 15 final pins / 11 on disk, 16,625 selected files and 355,586,446 original bytes checked. Pinned Node 20.20.2, npm 10.8.2, clean private HOME, npm ci ignoring scripts with only the expected Vitest 5.1.2 engine warning; offline npm afterward. The two independent roots have the same relative-path dependency/runtime digest f58a28db4260adcecbe739375f9ec68c4f56ef31464443e541758ae8557c71b5 excluding stock caches.

The new app test uses real input listeners, app stepping and composition with the existing test convention of replacing GL, field assets and output. It records each rendered page rather than treating a non-null flight fraction as a draw. It earns the hand, settles for six rest submissions, holds Digit2 for 37 submissions, releases, and compares quiet keys against move/down at C11 and up/click at C12 on verified blank space. All 24 choice steps are observed per route. The 16.667 ms app cadence gives gate 618 at acceptance versus 617 in the 16 ms page trace; both freeze simulation tick 555.

- Initial development precondition failed twice: the first rest draw did not yet have handFocus. Preserved 11.826 s result afa360dfcadcffbd31a2734b734d4cbb98b071e35fbde777793108b6fa00ccdf. Not a reproduction. Matched the measured settled and held submissions, retaining the Lance assertion.
- Final test SHA256 3ca6597b9958c5587fa4cc0ef710395cbd7fb2780fbb9dae4f9a00294e95729f unchanged between runs. On pristine production, exit 1 in 13.736 s, 1 pass / 1 fail, result eb4200f73bb9a6d61dcc1dd8061479da394407d33b8b6b6a0a382337f38c8e8c. Only interrupted B failed: C12–23 had 2 badges not 1, 1 art item not 2 and no bright traveler; also failed the C16 transit and C23 landing comparisons (38 soft assertion failures).
- Candidate exit 0 in 13.566 s, 2/2 pass, empty stderr, result 0e767bcc03cb813d4d93c01e3de1a5ab152b505d7eb4191aaddca898ab596970. Parsed A unchanged from parent; all 24 badge and art records now equal between A and B. Three New through C8, one C9–23. Bright second image C8–23 starts at (346,217.5) 52.25×50, passes (184.322,134.186) 40.014×39.001 at C16, seats at (52,66) 30×30 C23 exactly as first HUD, alpha 1 and darken 0. Card art separately fades to 1/12.
- Both versions wait through C23 with no pick, grant or charge change. HUD G619/T556 has one new rank-one blight_curse after greatsword, no relic, one position-1 pick at 618 and no stale face. B's next combat move to (805,235) gives one face at 619, side 1, vector (985,-172). No assertion of weapon impact.

## Controls and reproducibility

PLAN tools/plan-values.mjs --check exit 0, 0.059 s, 336 B SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TS 7.0.2 node_modules/typescript/bin/tsc --noEmit --singleThreaded exit 0, 35.081 s, both streams empty. Pinned Node with nice 10, limits 180 and 440 s respectively.

Each scoped run used a fresh result directory and this command with explicit file arguments:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Focused file tests/app/pc-empty-pick-13926.test.ts alone. Candidate controls in order under tests/app, each ending .test.ts: pc-mixed-13829 18/20, pc-125-mouse-13704 6/6, pc-key-empty-13813 8/8, pc-return-default-13327 1/1, aim-cancel-inside-13796 10/10, pc-pad-flight-13761 2/2, hand-blur-2553 4/4. Total 49/51 exit 1, 209.565 s, result f8c6fb69453198766274176fb622b6476e28c1becb3d5ba125f179d9629a41d3. These cover neighboring input, motion, other hands and blur/resize paths, not a dedicated C12 resize trial.

An independent fresh unmodified T checkout ran only tests/app/pc-mixed-13829.test.ts once: 18/20 exit 1, 79.319 s, result e706743110d32def391d8969f90a0dc5690e1799c426db66d6f18a260696b3fe. No skipped, todo or as-marked passes. Same file SHA256 9f06dc0f62277937cb8e4b631e13000c97159a78bba046cbedc69a7f4d62d488. Parent game.ts ba2e26d993fa6ae222df97c9c29571f316ef28e73d6cba8e15641ec50d778b38; candidate 36addffdae4743ecf1430dfa39d720574881248f7d367b52782c87db6967da14.

Both fail at line 100:28, changed.frames versus baseline.frames, PC125 pointer vs Shift H1 calm=false (24 records) and H2 calm=false (48 records). This is 1280×720 DPR 1.5, pointer origin, not the native keyboard origin. At C12–23 on the target hand the pointer control has two New labels; Shift has one. The missing inline box is 420×36 at (809.5,499.5) for H1 and (809.5,452) for H2. The badge remains. No assertion difference between checkouts: all 20 names and statuses identical; raw stderr byte-equal 25,862 B SHA256 ffc0383b0c2d7d7f7b6cf47f71f3ba019084a177ed9ab04ec5f11eff6f793eca. All 56 PC13821 JSON payloads in emitted order with LF after each also byte-equal, 403,761 B SHA256 01297e824aac0f5f74d302eb82c6a4c515472755d0f12d90757f51c3ff2b9314. This pair remains open for the separate dense work.
