# O3885 · A real hit during a long pose

Base: `3397e224360298177e785dc3714dd9da75d4db80` (trial/phase2-2889). The change is test-only. No game code, data, stored ride, setting, painter or timeout changed.

## Why this ride

Addendum 039, rule 4 requires the bar to ease back even when recoil interrupts a raised pose. A hit somewhere on the ride is not enough. The existing test measures a whole pose without recoil, within one card state and without a hold, then counts actual hits during that pose. It checks the painted bar on the real ride.

Both first-level rides remain ordinary cases, including the renewed all-upgrades ride. Both must contain short and long poses and pass all the bar checks. For the additional hit requirement I picked the other committed Land 1 all-upgrades clear at seed 0: LA1.5, not the same level. The replay register and files show the same computer cap, data hash, starter, mount and permanent ranks; LA1.5 has the pyre_nova loan. No ride was regenerated. The three cases run to their ends in order:

| Stored ride | Steps | Hit required in a long pose | SHA256 |
| --- | ---: | --- | --- |
| LA1.1 none | 43,498 | No | `4f01984a0abe8347ed9194b1689f837fe35d9e97f9c28c21629c6688a847982b` |
| LA1.1 all | 39,244 | No | `2f4ade79330ec4829197d1102351661f75dbe4dc175de08a9882121aa082d108` |
| LA1.5 all | 41,796 | Yes | `3767211d32b8b331b2f9e7908d4fbc1cd791eefae2527fd8ea91be7808f5a0ab` |

The O3885 expected-failure entry alone was removed from the skip list. Historical comments and the optional measure remain. To undo the pick, revert the test and its matching list change together.

## Measured on this base

Each run used the entire bar-eases file once, one worker, no file parallelism or filesystem module cache, and the default, JSON and as-marked reporters. BAR_SAY was absent. Each run had one optional measure skipped, no todos or snapshots, and an empty as-marked list.

- RED: only `it.fails` became `it`. Exit 1, three passes, one failure. LA1.1 all had zero hits in qualifying poses at the original line 314. The first verifier expected a literal pending assertion; Vitest reports `skipped` and counts it in `numPendingTests: 1`. The lead independently checked the retained report and authorized the next run.
- Revised file: exit 0, five passes in two passing suites, no failures. The rides took 97.559, 59.994 and 85.468 seconds respectively under the unchanged 240-second limit per ride. LA1.5 passed the positive-hit assertion. This proves a witness, not a specific enemy, tick or hit count.

## Verification boundary

The revised run's verifier refused a timestamp change on the empty `node_modules/.vite-temp` directory. The refusal and originals were kept. Offline comparison found identical directory identity, ownership, mode, links and size; only mtime and ctime changed during the run. Installed Vite 8.4.1, `dist/node/chunks/node.js` lines 38596–38614, 38651–38654 and 38791–38810, bundles the ESM config, writes and imports a temporary module there and requests its removal in a finally block. That explains the expected pattern, not the exact events: this directory had no event watch.

The separate TMPDIR watch recorded one directory creation and matching removal in the supervisor output checks. It ended empty at the original size. The refusal came before the full watch receipt was saved. All other dependency changes were confined to the Vitest result replacement and its parent timestamps. The cache tag, installed package bytes, archives, lock, source and Git seals matched their pre-run records. Both adopted test helpers exited zero in each run. No run was repeated. The revised native result is recorded here pending independent lead acceptance of the verification exception. This is not a full-suite or visual verdict.
