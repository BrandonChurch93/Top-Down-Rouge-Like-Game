# O559 — keeping the Fae Glamour reservation

Y2870, enemies. Local agent/glamour-2870 on trial/phase2-2865, cd96423fb6f02f4758f3f7c4ad7ea02f1068d590. The targeted file is green. **Replay equivalence is not established:** both LA7.5 samples changed. Keep the full replay set as an integration gate; no replay or golden was written or run.

## Decision

Read game-plan/ENEMIES-behaviours.md:38,595–597 together. A step reserves the behaviour, not just one place in the land. Even with a spare place another body cannot start that behaviour until cancellation, or until the normal StartGap from the true tell expires. This applies to ordinary steps too, not just a Freeze. The existing step was shorter than the gap but charged it too early. Counting the carrier as an active card instead would risk blocking its own retest and would not protect a spare place.

In src/sim/enemies/index.ts the tick's book rebuilds a role hold from bodies with a place in a step. Glamour asks for the place at copy, before it sets step. Defer the start then, check the result immediately after that body's thought (before the next), and keep the hold through a step, including Freeze. On exit only a real tell stamps both the body's start and the book. This also covers a hand reusing a place without asking again. The existing own-place fast path stands. No new persistent key, timer, RNG draw, damage, cap, seed or data change. A rival that has already thought gets no second turn. An abandoned attempt adds no gap; ordinary warning-place accounting and other readiness checks still apply.

## Proof on the real driver

Only the O559 it.fails and its single tests/tools/skips.list.ts row were lifted. Existing titles and assertions, three scenes, four whole rides, aggregate and FILE_LIMIT_MS = 240000 remain. Added a non-lesson pair of Hounds with Cut-in cap above one, an immediate-start control, ordinary and frozen landings and a swept pop with the carrier's plain attack held back. The rival walks one tick, then stands in reach on its own flank; check signed offset, range, grace and move state. The control releases it at the formed copy, before a step. Start and gap boundaries use the observed step end and the plan's own gap.

First red refused as a fixture issue, before any runtime edit. Direct/adopted 1/0/0, 7 passed, 4 failed. The expected inside [107] appeared, but both spare landings got null instead of the predicted 97 (expected legal ticks 111 and 155); pop got null vs 83. The rival had been stopped on the exact centre line, not its assigned half (plan:125,129). Retained that run and changed the bed only with approval. No production timing was inferred from those nulls.

Revised red specified failures at assertion 3 (:241, [107] instead of []), 5 and 6 (:210, 97 instead of 111 and 155) and 7 (:210, null instead of 83), all others green. Exactly these occurred. Green used identical test bytes and order after the runtime edit.

| Scene | Revised red | Green |
| --- | --- | --- |
| Whole copy, no step | Rival tell 65 | Same |
| No hold, 82–96 | None inside; carrier tells | Same |
| Freeze, 82–140 | Rival 107, peak 2/cap 1; carrier moves, place lost | None inside, peak 1/cap 1; carrier tells, place kept |
| Spare, pre-step control | Immediate tell | Same |
| Spare, 82–96 | 97 | 111 = 96 + 15 |
| Spare, 82–140 | 97 | 155 = 140 + 15 |
| Pop, 82–83 | No rival tell at cancellation | 83, carrier moves and releases |

## FIGURE

Each row is 36,000 ticks starting with frost_horn. Red and revised red printed identical figures. Entries show revised red → green; H/E/W = Gloam Hound / Huntsman of the Glade / Will-o'-Wisp. Full and unread (hand) are subsets of nothing, not diagnoses of why a tell failed.

| Level, seed | Steps | H/E/W | Own tell | Nothing | Full | Unread |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| LA7.1, 20261202 | 3 | 2/1/0 | 2 | 1 | 0 | 0 |
| LA7.1, 20261203 | 1 | 1/0/0 | 0 | 1 | 0 | 0 |
| LA7.5, 20261202 | 17 | 10/0/7 | 11 → 12 | 6 → 5 | 0 | 1 |
| LA7.5, 20261203 | 21 → 23 | 10/0/11 → 11/0/12 | 13 → 19 | 8 → 4 | 0 → 1 | 3 → 0 |
| 144,000 ticks | 42 → 44 | 23/1/18 → 24/1/19 | 26 → 33 | 16 → 11 | 0 → 1 | 4 → 1 |

In every row before and after: longest 14 ticks, zero held, inside, gone or still running. These counts do not exercise the Freeze case or prove replay stability. Different legal start times can change later encounters. In particular leave LA7.5 seed 0 for the full replay gate.

## Reproduction and custody

Board2865 TYPE projection O1569.rules, native Node 20.20.2/npm 10.8.2. The first private root was retired: corrected a prelaunch alias comparison by exact resolved identity, then C1 had 45 local issuer failures across 15 registry requests, zero installed files. Separate AB2/C2, new root and cache with inherited TLS intact, same cumulative clock and gross including the first root and 256 MiB reserve. One approved H on two sealed inactive AB1 packs only. Verified 98 lock entries, 54 selected, 5,480 package files plus hidden lock and seven bins. P static inventory: main 6,524, run 296, config 8; corrected a private writer-name check offline without repeating the scan. Closure SHA-256 4c06222a392d1a134239d712127d7149033217055273b0e09586cbd381516a49. Data: 75 files, 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a. No compiler, neighbouring tests or other game commands.

Stock invocation from checkout (absolute private RUN and checkout ROOT per run):

```sh
/usr/bin/timeout -k 5 1160 /usr/bin/nice -n 10 /usr/local/bin/node node_modules/.bin/vitest run tests/sim/enemies/glamour-reservation.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$RUN/native.json" --reporter="$ROOT/tools/lib/as-marked-reporter.mjs"
```

Fresh HOME/TMPDIR/XDG per run, scrubbed runtime overrides, Rayon/Tokio/Rolldown 1, UV pool/allocator arenas 2. Subreaper PID/birth, WNOWAIT, ECHILD and five quiet samples plus final; no distress or signals. Compared raw index and streamed physical tree with sealed inventories instead of duplicating full snapshots. Private results cache and tag reconciled, empty .vite-temp, one temporary directory create/delete pair per run, secret metadata only. Full native output, stdout, stderr, sidecars, titles, cache, traces, receipts and monitors retained separately. No skipped, pending, todo or snapshot changes. Sidecar asMarked empty in every run.

| Run | Seconds incl. boundaries/drain | Direct/adopted | Suites passed | Tests passed | Native bytes | gzip-9 pair bytes |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Refused red | 204.976 | 1/0/0 | 1/3 | 7/11 | 10099 | 1418 |
| Revised red | 204.657 | 1/0 | 1/3 | 8/12 | 10529 | 1475 |
| Green | 205.579 | 0/0 | 3/3 | 12/12 | 6950 | 1158 |

SHA-256, pair = UTF-8 compact JSON array of verbatim native and marked texts, gzip level 9:

```
test revised/green 4fec60303e16feab0db8c593bd908ebd8c6a2aba67cc684d3f2ef7092a01a280
titles revised/green 6a70001c988f8d746915a3d561bd3538ee5592db6b57eaed541fa8f37b98de48
sidecar 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1
refused native 3ba45cfbbf706700b9e3be069b8e9a197aac217c72060b19d7025637407b9c80
refused pair 7987cf011a331d4edf70467f197e7c7bab2f3e006d4a56907f59a82ecdb909b8
refused receipt 8a7e739223b5e25c9c50078fec292ba42c869403c5e54e2f1af3f37ebd9ba1fd
red native 82dc674db268a0157d1a2dea7f8548af73d2f807e9694d2676bfb4e9f7d16913
red pair 60f5fd0992cc7a0ae192b90e2e98b6d03242894efb90727ebc99d1c451be5462
red receipt 8a1409a87132daa2fbc0d3d566f6f3f554fb429718360da487e476ac2ef190fe
green native d862189c36ab8cb83862f38362b006d3cf96b349b8704c4d5d47eaec8a3a7197
green pair 8f27cd1f9ca45f4de95b4a4168fa4352e61d2b6566b41787ca8d7c8e52bac362
green receipt 6e1fa97c063080a7047b3d4631484a9389134118c472e0e2f8f60705fdb3de0e
```
