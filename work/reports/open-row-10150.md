# First Level Up on an uncut landscape touch phone

On the first ride at 852 × 393 CSS and physical pixels, Text 100, the phone used the ordinary stacked page. The measured landscape route admitted the native-density window but not this unit-density first deal. By the time the controls unlocked, the page had already exposed details, omitted the gear and XP track, and placed every card at x = 59.

## Change

- `src/ui/lay-transept.ts` admits the unnamed, uncut, unit-scale touch window with live first-ride lesson geometry at Level 2, hand 1, operation 1. It uses the existing card, lesson, HUD, motion and XP drawing paths. This is not a normalized native-density window.
- `src/app/hand-clerestory-route.ts` carries the passive entrance into the submitted page. A lookup alone does not establish visibility. The route checks the live hand, source, frame, page, lesson, layout and contact before continuing; the equality beat is not an early grant.
- No settings, data set, stored rides, generated layouts, assets, public API, input handlers, timing, lesson debt or gameplay changed. The original controls were not edited.

## What the live presenter showed

On base `c795c82200b6dfed72becdbc135cbe999cf6958b`, the first enabled page had y positions 70, 188.5 and 288.5, seven extra detail readings, zero gear slots and no XP track. On the repair, the last locked and first enabled pages both had three 196 × 166.5 cards at x = 116, 328 and 540, y = 137. That leaves 116 pixels on each side and 16 between cards. The page had 12 gear slots, one XP track at (16, 12) sized 764 × 10, one first-card lesson and no unsolicited details.

The five fresh-ride cases covered every locked step: 48 each with full motion and flashing on, reduced or off; 24 each with calm motion and flashing requested on or off. Calm reduced the on request. All three cards rose with full motion and none moved in calm. The gold pulse appeared on steps 1–7 with full flashing and 0–7 otherwise. The final locked tick equalled inputFrom (562 here); all three cold presses were declined. Each card had one New label. The test checks the badge count for each visible card and at least two pixels of gear clearance during entry.

For each of three cards and four tools, a short hold kept details private, a long hold opened the selected detail, and release restored the settled page without spending. One subsequent tap picked position 0 once, equipped the Lance and credited the first-card lesson, not the tool lesson. These are presenter measurements, not screenshots.

## Test history

1. `ccd683a` added the original failing test. The first RED exited 1 after 44.293 s: 29 controls passed and the five new cases failed at line 198 (three y positions instead of one).
2. The initial repair run exited 1 after 44.976 s. All controls passed, but the new test counted seven plain dark pills instead of five. Two were pinned gold and kills HUD plates. The test-only child `7ed92f8` distinguishes the two named plates by exact pinned rectangles and requires every remaining pill to belong to a visible card. It does not discard an arbitrary region.
3. A file-only copy refused startup in 0.333 s because the config validator could not distinguish sparse paths from missing files without Git. No cases ran there. The independent Git baseline used physical copies of the pinned packs, shallow boundary and installed dependencies, with no remote. Checkout reported an invalid object for sparse-excluded proof JPEG `12572724fa54429de33fce4d9a9c24aef41c8e1d`. The full index matched, including its S entry; all 13,601 distinct selected blobs were present. The 16,449 selected files and the configuration paths were verified before testing.
4. Corrected RED on unchanged 10113 production exited 1 in 43.937 s. Only the same five line-198 failures remained. GREEN on the same corrected test and the original sealed repair, committed as `d512ea8`, exited 0 in 46.575 s. All 34 cases in eight whole files passed. Neither batch had skips, todos, marks or snapshots. The corrected test SHA-256 was `fb5ec731e3dd51a30a74e1910b86974f0ff690754b2ab0f2fcafc8aa9f0b1cc7` in both.

## Native command and limits

Node 20.20.2 and npm 10.8.2 were private to the job. Dependencies came from `npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier` with the locked archives checked; npm warned about the Vitest 5.1.2 engine. Tests ran offline, sequentially, in separate private homes and temporary directories. Below, U is the private root, CHECKOUT is the respective absolute checkout and RESULT is a fresh absolute JSON path outside it. Run from CHECKOUT:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/open-row-10150.test.ts tests/ui/level-row-10111.test.ts \
  tests/ui/level-trio-10112.test.ts tests/app/hand-transept-geometry.test.ts \
  tests/app/hand-transept-key.test.ts tests/app/hand-transept-route.test.ts \
  tests/ui/landscape-row-10011.test.ts tests/ui/landscape-second-9958.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$RESULT" \
  --reporter="$CHECKOUT/tools/lib/as-marked-reporter.mjs"
```

The static closure retained five existing multi-module cycles and introduced none. The corrected RED and GREEN JSON SHA-256 values were `06af32b0fcfa9c65053cf46cdaa9244dde905515f2e33192d59cb6c2a8951847` and `4b15f096214389149a5851cc434b8fec5f67336602d5fa9786209923f0aecd0b`. Earlier guard refusals and failed runs remain in private evidence. This was not a full suite, compiler, build, browser or device run. The real browser sheet, startup checks and integration remain separate.
