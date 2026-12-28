# Native upright first deal: entrance through first rest

The first hand now rises in the columns where it will stop. This is an app
submission check, not visual approval. It covers the first upright touch
deal at 100% text, not the C12 flying Lance over New (Y14961).

## Red before green

Base: b5246711b6a0bf78eb56fcccab97e060a16edfcd. Test-only commit
4377c206cffc36165059ba7f0a7eed3bb357781b produced two failures out of
four: both motion settings stacked the cards at x=105 until rest and
showed zero gear slots at the last entrance. The crossed touch and hidden
lesson controls passed. The [red report](portrait-deal-14919.md) at
66e0a1d31ee270ea0eb376b758ea3109bbb7e573 records the single-file run
(exit 1, 15 s). Its four output hashes matched the retained evidence.
Red JSON SHA-256: b226e3c988b5ed1a5a645e6dbcadbfd7bfe24b3d7718d3da419da75bbce3c640.

Fix: 78c1b2d3c72882852f8ffdce48d89ecc23eae1bb, directly above that report.
In src/app/game.ts:2029–2053, after wait/reuse and before install, a
ready, unmixed native entrance can use the same dressing as rest without
receiving a fitted grant. In src/ui/lay-nave.ts the private builder checks
the shared homes before applying the live clock, heading, level, card and
tool motion. A failed fit falls back to ordinary paint. No new layout
flag grants input. No change to choice, flight, settings or lesson timing.

## Evidence and limits

Seed 20261202, Ride with earned XP, 393 × 852 CSS pixels, DPR 3, first
level gained, tick 619, 16 kills. The offers were Lance, Blight and
Troll's Heart. The unchanged test checked every E0–47 and reduced E0–23
submission. Both last frames had gateTick = inputFrom = 639; rest was 640.
The 12 slots stayed above the dim and readouts below. Last entrance and
rest shared card x positions 48, 423, 789, lesson y=886.5, three New tags,
four tools and rail [48,1722,1083,292.5] in physical pixels. Rest y=1047;
the full-motion third card still had 0.07167 px of scheduled rise at E47.

Down on Lance at E47 then up at rest opened no detail, selected nothing
and earned no credit. A fresh visible tap picked position 0 once, added
Lance and credited only FIRST_CARD at close, both live and saved. In the
never-visible control, a separate core choice settled the hand with no
credit for either lesson; that choice is not evidence of a touch grant.
The test used memory saves and checked replay inputs, not a user's stored
rides. No save schema, replay rules or ride data changed, and no stored
ride was migrated or rewritten. No browser, GPU or full-suite claim.

## Independent clean run

An earlier work area's cache comparison could not be verified. Its run
is excluded. A fresh T5768 checkout matched the 73 named remote heads
before and after, with the new branch absent remotely. Tablet14859 and
Proof14859 agreed on the base tree, 87,597 paths and 4,649 test files.
The T selection matched 16,646 files, 355,921,160 bytes, all 121 integrated
pins and four final pins by Git ID and selected bytes. The only additions
before the fix were the test and its red report.

Node 20.20.2, npm 10.8.2, TypeScript 7.0.2, Vitest 5.1.2. Fresh install,
expected Vitest engine warning; offline thereafter for TYPE and STOCK.
The shell variables below denote the pinned executable, fresh results
directory and exact files in order. No retries or test filtering.

```sh
npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier
timeout -k 5 180 /usr/bin/nice -n 10 "$NODE" tools/plan-values.mjs --check
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/typescript/bin/tsc --noEmit --singleThreaded
set -- tests/app/portrait-deal-14919.test.ts tests/app/portrait-entrance-12720.test.ts \
  tests/app/portrait-rest-12602.test.ts tests/app/portrait-return-lesson-13080.test.ts \
  tests/app/portrait-long-press-13199.test.ts tests/ui/hand-nave-route.test.ts \
  tests/ui/hand-nave-save.test.ts tests/ui/hand-nave125-route.test.ts tests/app/hand-upright-large.test.ts
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default \
  --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Plan exit 0, 336 bytes. TYPE exit 0, 36 s, empty streams. STOCK exit 0,
64.00 s Vitest (65 s outer), empty stderr. All 9 files and 33 named test
cases passed (4, 2, 3, 1, 1, 10, 1, 8, 3); none skipped,
pending, todo or marked as expected failures. Both locks, 5,481 dependency
files, seven bin links and the runtime matched. The sole generated private
Vitest HOME file was checked by metadata only (owner, 0600, one link,
37 bytes). The ignored Vitest cache tag and results were counted separately.

| Evidence | SHA-256 |
|---|---|
| Unchanged test | f2e8caee427b66a76e2a052c82f31d0148fd18db5c60f7e846b58522d94ebfdb |
| Source diff, full-index binary, 12,792 B | 7ea88cca759aa20babd27ddb1d5466f63f3ad0b701ab6f610c21b74a8cb6e066 |
| Plan stdout | 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 |
| STOCK stdout, 92,861 B | 13a314a2976fa382256d5c12fb145ae76b15e92de1492badcd414af7bc59ae86 |
| STOCK JSON, 12,223 B | 866b7010605e257b575a0a4e10b2f7a3cf28053713b249cd2581a9918c2739a1 |
| As-marked, 21 B | 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1 |
| Sorted file and test-name pairs | 9699bb149eec84bd05415a7a68706754440e0e3ff6bb7582163f69a496726ec8 |
| Pre, post-TYPE and post-STOCK inventory | 23c0c7fa81d9289d0da193a893cd1da802fc6a4047ed27d9e228dbe499602097 |
| Preserved verification script | ea024e37d66191fdd6dd10eb87542ff6d3f19d12ada738c1b5d13cd77c22825d |
| In-memory metadata-only exception diff | d239f7fd222da68da8558aa719d5d1bd13bd9a1d40da0996dc58733864c5899d |
