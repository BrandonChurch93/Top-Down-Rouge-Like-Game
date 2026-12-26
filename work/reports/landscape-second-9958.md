# Charges, second earned hand: one effect until inspection

On the fitted Text 100 sideways touch deal, Longbow advertised “Your mount gains Frost Breath.” at rest, under another finger's read and again after release. This was positive-alpha composed text on the card itself, not a stray detail sheet. Rule 037 §4 calls for one effect on the passive face. This change fixes the fitted read only. The ordinary entrance and ordinary list still have separate problems below.

## What changed

Base `78a2840521ca07f0c7def837f446a03b86e39236`; red tests `e6375c1077474314c8ff3d47edd469e574afcc11`; cure `ff91d60c8ebfce916cdd377acc0eb7051c17d9a4`. The only production change is in `src/ui/lay-second-transept.ts`. Its former lines 164–179 measured a possible gain and unconditionally included it among the card children. Keep both the space and the line-fit rejection for every offer. Only include the row when the existing detail names that card. A passive gain is not a hidden or transparent child. No new copy, inputs, eligibility, clock, switches, saved rides, data, art or lesson changes. Manifest data set `0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a` unchanged (75 files, index and 22 typed modules checked).

This is not the 150% route. The pointer's ordinary entrance submission establishes a visit (`src/app/hand-pointer.ts`, `src/ui/second-window.ts:33–60,75–103`); a cold gate alone does not. The room is granted only at settled rest on the eligible visit, with matching contact for detail. Focus or a mere open state is not a grant. At `src/ui/bound.ts:127–129` the second hand can replace the already bound ordinary layout. The fitter still validates all faces and sheets, the lesson plate and identical control map; failed admission still returns ordinary. Reference insets use the existing pockets, uncut uses the side inspection. Neither needs a second gain. The eligibility checks and ordinary binder are untouched.

## Reproduction and measured results

Run the complete files below. The new tests use showcase seed 20261202, a fresh in-memory account, real first lesson, Knight's Lance tap, save retry, steering to gems and the next earned level (3, hand 2, op 1). No edited offers. Submit each entrance page, compose at rest and after another step, press each card and Hold through the pointer route, sample at half delay and at the configured threshold, release and recompose. An unrelated target is refused; short Longbow tap still selects it in full motion. Both motion settings exercise 852×393 uncut at DPR1 and DPR3, and the reference inset at DPR3. The “Charges gate”, “Charges read”, “Charges focus” and “Ordinary Charges” records are composed items and controls, not screenshots.

- Red: 8 passed, 5 failed in two files, exit 1. The first existing case at `tests/app/hand-transept-second.test.ts:427` collected exactly seven unsolicited gains: rest, cards 0 and 1, reroll, hold, banish and skip. The first four new cases at `tests/ui/landscape-second-9958.test.ts:313` failed only on that same sentence. Each full run reported 28 observations, calm 26: whole-page and on-card sightings at first rest, settled, early contact, other holds, lifts and (full only) short press. These are paired checks, not two copies. The genuine owner had one gain.
- Green: all 48 passed, exit 0. Both fitted variants in both motions had zero detail facts at first rest and no leaks in later audits. Censer showed Holy and Troll's Heart; Iron Bulwark showed Steel and Barding; Longbow showed Frost, Fletching, Stage 1 of 3, Frost Breath, its complete cold-cone benefit and the gain, each once. Hold supplied help without card detail. No hold spent, chose, altered build/XP or banked a lesson. The repeatable short-tap replay positions were 0 then 2.
- DPR3 composed pixels: x 348/984/1620, y 411, width 588, heights 499.5 uncut or 504 inset. The gain's held rectangle was (1650,838.5,528,39) at 33 px, leaving 33 or 37.5 px below. The three hits, effect positions, HUD/XP, pips, count badges and Charges plate stayed put across the read and release. Fitted checks cover artwork, partner icons, EVO, labels, kind and the full literal lines, not just row counts.
- Prior positive: the old H2 last-row check at former line 356 now uses the same literal gain via the same exact-once label and line/width/fit checks only for its held owner. Order below effect, size 33 and single line are explicit. For every other owner or passive face check actual gain absence and use effect as last row. Retain the cap/tail baseline and frame-band-plus-one clearance on the real last row, all tag plates, mutation/New badges, partner art, demand contents, collisions and prior controls. The new page-wide negatives also catch detached text. No prior test title removed or changed; tests frozen after red. Existing cadence, cold gate, unsubmitted, lost and painted gate cases all passed both runs.

## Separate ordinary-path handoff

At this same seed, inspect the recorded locked steps and first rest. The ordinary layout is already made before the second-hand projection. `second-window.ts` refuses a room during entrance even at gate equality. See the ordinary face's partner and mount lines and element in `src/ui/binders/level_up.ts:721–731,839–842`, and ordinary detail at 1218. Fixing the fitted card cannot fix those pages. Do not extend a live rest permit backward to unlock them.

- Full motion: no visible card controls on steps 0–23, Censer 24–28, two cards 29–33, all three 34–47. Calm: none 0–5, all three 6–23. As each appears its element and partner are already printed, plus the gain with Longbow. One Charges lesson throughout. Zero visible slot.hud, bar.xp.track, corresponding gold fill or EVO words on every locked sample despite the scheduled XP pulse. The six locked traces were identical before/after (compact JSON lines for locked arrays, SHA-256 `b997571d35c0ae681425a2ce3cd5ad6ef0e927bf05abc819506d3f5115b7c301`).
- Last locked tick 910 at DPR3: list x 177, width 1698, y about 210/565.5/865.5. First rest tick 911: abrupt change to the horizontal row above, 12 slots, one XP track, three EVO words, one Charges lesson. No unavailable partner or element in the fitted owner reads. This is a real entrance discontinuity, not fixed here.
- DPR1 stays ordinary: x 59, width 566, y 70/188.5/288.5. All seven extra facts remain at rest and on tool inspection. Each held card repeats its own element and partner over the existing list. Sampled calm mouse-point, keys and controller focus on card 2 preserved real focus state and also used the ordinary list at both scales. Ordinary traces document defects; green does not certify their art or demand behavior. Other devices, fallback and malformed inputs did not gain any new admission path; not an exhaustive device or malformed-data sweep.

## Native checks

From the private checkout with U the private parent directory, Node 20.20.2, npm 10.8.2 (`ci --ignore-scripts --no-audit --no-fund --no-update-notifier`), Vitest 5.1.2. Each run used fresh private home, temporary and cache roots, offline after setup, one worker and the stock reporters. Exact arguments with the private root abbreviated:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-second-9958.test.ts tests/app/hand-transept-second.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/red/result.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-second-9958.test.ts tests/app/hand-transept-second.test.ts \
  tests/ui/landscape-arrival-9940.test.ts tests/ui/landscape-demand-9906.test.ts \
  tests/ui/landscape-caption-9823.test.ts tests/ui/landscape-entrance-9772.test.ts \
  tests/app/hand-sideways-large.test.ts tests/app/hand-transept-pair.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/green/result.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

Dec 26 UTC, direct runs 00:35:26.696–00:35:44.441 (17.745 s), 00:37:25.411–00:38:14.527 (49.116 s). Counts in argument order: 6, 7 then 6, 7, 6, 3, 5, 3, 13, 5. No missing, skipped, todo, marked, snapshot or fixture failures. Red stderr was the five assertion reports; green stderr empty. Private result JSON SHA-256: red `087ea952718a4b61f79b12cc11ec939b182c76d52a8c664dcef290bcfcad3f96`, green `c4c93fec2e5beb5bcac8be9675ea3c4f3af8885bb51c08d16204609b7b143350`. No compiler, browser, rendering, suite-wide or physical-device claim. Independent browser sheet, pixel review against UI3-1 and UI17-1, broader suite and integration remain separate.
