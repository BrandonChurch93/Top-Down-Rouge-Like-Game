# One New per face behind the PC Banish question

On the first earned hand, pressing Blight Curse with Banish armed replaces the tool layout with a prompt file. Its own hand was bound afresh. The reference-size caption rule did not cover the half-size PC, and the armed-tool projection (9534) stopped when the question opened. Each of the three cards contributed a rim tag and a second New above its pips.

## Change

In `src/ui/binders/g2/hand-guild.ts`, reuse the existing per-card checks after the stock binder has read the rank (037:4). With a question open, require the live built `banish_new` file at the current text scale, a valid new offer and Banish mode. Examine only rows before the panel dim. Hide only a matching duplicate rank line when that card has a single visible fitted New tag. Do not move anything. The armed tool without a question keeps its 150% gate.

This is the resting first deal, keys/mouse, non-touch DPR 1, smaller full PC block, not a redraw, moving hand, carried-item question or another device. No text, art, detail badge, animation, controls, gameplay, charge, timer, data set or stored ride changed. The approved UI3-1 and UI17-1 pictures and all prior tests remain untouched.

## Composed evidence

At 960 × 540, the test takes the title-to-hand route with the showcase seed 20261202, focuses Lance, toggles Hold on/off and Banish on/off, then arms Banish and presses card 1 (Blight Curse). It composes the complete underlay and the complete page, matching positive-alpha text records by the three disjoint drawn card columns. Counts and y coordinates below are in Lance, Blight Curse, Troll’s Heart order; y is the top of the composed text rect in pixels.

| Text | Before → after per face | Removed rank y | Retained tag y on all three |
| --- | --- | --- | --- |
| 100% | 2,2,2 → 1,1,1 | 250.75, 250.75, 241 | 190 (ink) |
| 125% | 2,2,2 → 1,1,1 | 249.75, 249.75, 237.75 | 174.75 (ink) |
| 150% | 2,2,2 → 1,1,1 | 227, 227, 213 | 139.75 (badge_gold) |

All nine remaining tag records match the original composed tags exactly. The panel can cover the middle card: these are draw records, not a claim of unobstructed pixels. The test compares the prompt suffix, controls, non-New items and layout against a separate stock bind. It also checks the ordinary reading and Cancel returning to pick with the same hand, charges, build, world tick, rider and enemies. At 150% it checks a real Greatsword 1→2 carried prompt (seed + 4), a paid Hold and a Found tag. Found uses a detached loan-state copy for a stock binder control, not a played loan run.

## Runs on 2026-12-25 UTC

Base `a842822dc52ded17bea6cc2eac9435e4872fec30`. An earlier setup stopped at drain and was not used. The first fixture in the fresh checkout failed at 22:00:40 (exit 1, 3 failures, 2 controls passed): composing one card in isolation lost shared plate lift on the third tag, so line 125 failed before counting. This was not evidence of the defect. That version and its outputs are retained separately. After authorization and verification, only the attribution of ink was corrected before the following proof.

Stock Node 20.20.2, npm 10.8.2 ci with scripts, audit, funding and update notifier disabled; Vitest 5.1.2 engine warning. Static closure checks before each proof found the same 479 modules, 738 assets, 41 globs, five existing cycles and no missing edges. From the checkout, U denotes its private parent. Each command used a fresh private home and temp area, offline, one worker.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/banish-prompt-new-9615.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/cred.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/banish-prompt-new-9615.test.ts tests/ui/pc-tool-new-9534.test.ts tests/app/prompt-caps.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/green.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED `b135eaf8f5b6aced6e6d726f6d1247465d7e24b2`, 22:02:11–20, 9.032 s, exit 1. Only line 143 failed at each text size: [2,2,2] instead of [1,1,1]. Cancel passed before that assertion. Both other tests passed.
- GREEN `a795a940fd392e9fa1251ec9536c64f8007e1085`, 22:03:36–51, 15.605 s, exit 0. All 11 tests passed across three files (four JSON suites), including the unchanged armed-tool and prompt-cap checks. Neither proof had pending, todo, marked or snapshot changes. JSON, marks, version-cache records, stdout, stderr and supervision logs retained privately.

Minimum effective RAM 15,530 MiB and free disk 92,565 MiB across these two proofs. Shared inherited max rose equally by 4,683 during RED and zero during GREEN; leaf, pod, local and other counters stayed fixed. No browser, screenshot, compiler, full suite or judgement here. A separate real browser sheet is still owed for focus, tool transitions, the dimmed sides, panel occlusion and return from Cancel at all three sizes.
