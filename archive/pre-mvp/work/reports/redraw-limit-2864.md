# Earned upright redraw: two test limits

Both upright redraw tests now use `RIDES_LOOP_MS` from `tests/ui/fit/patience.ts`. Both passed on the single stock run. The change is one named import and two third arguments of `it` in `tests/app/hand-upright-earned-redraw.test.ts`. It changes no game time, assertion, input, fixture, title, data, setup, reporter or other test.

## Static red, before editing

On `trial/phase2-2851` at `96a386175abec10a43da7027638d7d8aea0a8b07`, the only two Vitest cases in the file had explicit `60_000` limits at lines 527 and 631. Those are one quarter of the real-loop minimum: `patience.ts:163–169` distinguishes `READS_FILES_MS = 60_000` from `RIDES_LOOP_MS = 240_000`. The defect was the limit, not an observed timeout. Neither case was deliberately run with the wrong limit.

Both call `fresh` (old lines 400, 530), which opens an in-memory Map via `memoryDoor` and creates a real core with seed 20261202. Both earn hands 1 and 2 (415/428 and 537/546). The bounded `advance` loop steers towards gems for the second hand and calls `c.step()` (65–80); `earn` checks the live XP, input gate and hand. In `src/app/core.ts`, `step` (3248) calls `stepRules` (3253/3260), which calls `sim.step(sent)` (3379). The core gets the rules from `src/app/rules.ts` and `src/sim/index.ts`; see `src/sim/loop/sim.ts:108`. A touch surface and memory store do not replace this loop.

The peer `tests/app/hand-save-earned-redraw.test.ts` imports `../ui/fit/limit-loop` first. That module sets the default via `vi.setConfig`; it does not fix explicit shorter limits. Here the two explicit slots take the named number directly, as in `first-hand-lesson-windows.test.ts`. No new default or timeout override was introduced.

## Static green

The new import is at line 38; the limits are at 528 and 632. Exact byte comparison after only those substitutions matched. Both parser passes found the same two direct `it` bindings, the same 153 `expect` call sites and no mock in the target. SHA256 of the ordered extracted expect expressions: `787f8f56b2a4dc1c5dd9fd751c316d0b5e467fc220bb2b486da2589c260d5d4c`. The whole normalized AST matched at `dd7f27f4e5448cc63a84d0472e2efabe547cc47ff51faec0a94d5a5fc2ca0c28` after removing only location fields, the added import and normalizing the two timer slots.

| File | Bytes | Git blob | SHA256 |
| --- | ---: | --- | --- |
| Upright test before | 34402 | `9292616cfaa07a60a1f1b459c72a3cec48bcbfe4` | `dacde1496e60402524341e4b032365c482cb683d6965ad5d4343d3943a733611` |
| Upright test after | 34468 | `90481aad4ff94b83420369a0fd0ea27a04db1016` | `2acc5108c5568d8db024529de2c2956b68aa461ee8d5fcecfdd3fbbe1f9b68c2` |
| patience.ts | 13713 | `e4cdaa066bc608055acb0240f05d6ffc8578ff1f` | `7cef19bec8d66645dbc1ecc1b6a6347543cc164825b9ed2ffb600cee4cdc84c7` |
| limit-loop.ts | 414 | `d1a10737c299ed8fb96c0c5e12aa3595b8b1ca7b` | `b0f31888db62c69fe5d83195187dcf83a075d0baf78ca92bdeabe3fdc63923eb` |
| hand-save-earned-redraw.test.ts | 12403 | `d2c7cf51080f200349db5a394d5ba24cffb3da36` | `b1399ce252c517b51173d441a91257342d9cf03d155544c442f02ace1d51f87c` |

The raw full-index binary Git diff for the tracked test is 1681 bytes, SHA256 `78ba54c663b5b748c87c24953c8aa2472aa5e86c0ebee27e71b9eea241940925`. The local branch is `agent/redraw-limit-2864`, without upstream. The checked trial and index stayed pinned. The older hand-limits report is in the tree but not the assigned sparse projection; no extra blobs were fetched.

## What was checked

The full tree had 87,126 entries. The 16,394 selected files included all 7,594 source paths and 5,184 test paths including all 4,419 test files. Raw projected index SHA256: `f10ffb0220d25d20101cfdc79d4381c49b69e21ea2a9c5b0d3b4604bc4540dec`. The syntax inventory used the installed Rolldown parser, not project execution. Across 6,359 JS/TS inputs it separated type-only, value, dynamic, glob and declaration contexts. The target plus Vite config, both setup files and as-marked reporter gained only the dependency-free patience module: static closure 1071 → 1072; including value lazy paths 6252 → 6253; including type paths 6408 → 6409. No unresolved path in these cuts, no new cycle. This is potential reachability, not a count of loaded modules.

Whole-source globs: 17 eager / 583 matches, 51 lazy / 6071; 12 additional test globs. The target's value closure has 13 eager / 564 and 49 lazy / 5675, including the 24 laid-map entries, not the 12 hand-confirm or 384 pack entries. Seven literal caption JSON imports are separate from globs, as are the six wide and one tablet static test references. The bound/hand-tympanum/hand-balcony component was already present. Current core, touch, thumb wire, marginalia, first-hand lesson, level-up and bound inputs were checked against the trial, not borrowed from an earlier run.

## Other app timers, read only

The static screen covered 500 app test files. Before editing, 387 directly imported limit-loop, 39 limit-files and 254 patience (overlap allowed). Among the 54 `hand-*.test.ts` files, 40 used limit-loop and seven named RIDES_LOOP_MS in their text; this makes eight. The local `test` arrow at `hand-wide-earned-detail.test.ts:580` calls `check`; it is not a Vitest title. No Vitest import alias was found in the app scan.

There were seven direct numeric Vitest case limits: two at 60,000, four at 120,000 and one at 240,000. After this edit there are five, none at 60,000. The following are separate review leads, not edits or test results. Counts below are source sites, not expanded parameterized cases.

- `flow.test.ts:436,472,478` and `results.test.ts:94` still explicitly take 120,000 for rides. `flow.test.ts:378` has a literal at the floor. The 120,000 hooks at `results.test.ts:55` and `save-wiring.test.ts:148` also loop through core steps but are beforeAll, not cases.
- `mount-road.test.ts:32` sets RIDE_MS to 180,000. Its three sites (102, 125, 139) use wonPage, which steps a quiet-field core to the end.
- Shorter fixture rides deserve separate classification: the kept branches in `export-notice-list-moved.test.ts` (WALKS_A_LIST_MS 120,000; five sites) and `export-notice-over-words.test.ts` (READS_CARRIED_FILES_MS 60,000; two sites) call keepRide on a quiet-field core. In contrast, `ride-fetch.test.ts` has its own local step around fetches, and `forms.test.ts` distinguishes reads from rides. A method name alone is not evidence of simulation. This scan is not proof about every indirect callback.

## One stock green run

Native Node 20.20.2 and npm 10.8.2, locked install without scripts. All 98 official lock entries were screened, 54 cached archives verified against SHA512 SRI, 5480 installed regular files (209057216 bytes) matched, plus the hidden lock and seven bin links. npm gave the known Vitest 5.1.2 engine advisory. No network after install. The only test command, with private output paths abbreviated:

```text
timeout -k 5 630 nice -n 10 /usr/local/bin/node node_modules/.bin/vitest run tests/app/hand-upright-earned-redraw.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json=<private>/native.json --reporter=<repo>/tools/lib/as-marked-reporter.mjs
```

One suite passed, two ordinary passes in source order, no skips, todo, failures, snapshot changes or marked failures. Vitest reported 9.19 seconds total. The stage including supervision and seals took 24.695 seconds. Timings are observations on this sandbox, not a new timeout policy.

| Title | ms |
| --- | ---: |
| Earned upright 150 H2: only the fresh Reroll replacement can teach charges after a missed opening | 1010.104391 |
| Earned upright 150 H2 op2: 038 literal frame gap, reading rail diagnostic, outer margins and gear | 818.406037 |

| Evidence | Bytes | SHA256 |
| --- | ---: | --- |
| stdout | 815 | `73575cd1cc2fb8282b0c5acc13fbb1e330c4e1827fcb7aa2306d00ae74b1e31f` |
| stderr | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| Native JSON | 1359 | `d062027141c63189c20fad01d08acc88bb36bd6be4b69fd128bbc0e3decfa4d4` |
| As-marked JSON (empty list) | 21 | `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1` |
| Verbatim two-string JSON, UTF-8, no trailing LF | 1512 | `09bedda57e491add2f7d8e1cf47c154f005f16fed5b5954f60ec77a73d81fcfb` |
| Same pair, gzip level 9 | 584 | `d9bee3665430c71e24deb6626146c3c5d066e67ba63d51b75a6423ce64303e98` |

Ordered title-map SHA256: `4b0d4b0158e4a5a4b10d3487b19b814df7f346d99fd48d702e049e9ca09f6669`. The stock cache recorded one nonfailed file, version 1, duration 1893.922791 ms. Only the expected cache tag and result were added under node_modules, plus an empty .vite-temp directory. The private Vitest token was checked by metadata only. One 21-character temporary child directory was created then removed, with no other direct child activity; the empty 0700 parent retained device, inode and two links, 60 bytes before and after.

Through this run, direct and adopted statuses were all zero, including the test supervisor's direct 2074@358172 and adopted 2095/2096@358207 (PID@birth tick). Minimum free disk, shm, host-available and limiting cgroup memory were 17982095360, 4171915264, 7092719616 and 6370471936 bytes; minimum spare PIDs 27949. No memory or PID events. Maximum sampled gap 1.027 s rounded up. Cumulative positive disk charge through this run including reserve: 1252225024 bytes. Monitoring is sampled, not a claim to see every transient.

No visual difference is inferred because the edit changes only test limits. This was not a browser, visual, build, typecheck, full-suite, device or release verification.
