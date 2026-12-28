# Whole-ride app limits · Y2887b

Test-only pass on trial `f01876bd1c836498641888d63e87004a9cb57d60` plus the four edits below. The four files passed once together: **53 tests, 17 suites, no failures, skips, todos or snapshots**. No game code, fixture, assertion, title, saved ride or product setting changed.

## Static red and decision

The side-effect import of `tests/ui/fit/limit-loop.ts` sets the default test timeout. It does not replace an explicit test or hook argument. The existing real-loop floor is `RIDES_LOOP_MS = 240_000` in `tests/ui/fit/patience.ts`. Nine explicit sites fell below that floor and one used the correct number anonymously. This was a source check, not a measured timeout failure. I did not run the invalid limits.

Original lines in `tests/app/`:

| File | Old whole-ride arguments | Path into the real loop |
| --- | --- | --- |
| flow.test.ts | 378: 240,000 ms; 436, 472, 478: 120,000 ms | `ridden` via `makeCore`, including quiet, unopened-chest and repeat-hash cases |
| results.test.ts | 55: beforeAll; 94: Retry test, both 120,000 ms | `makeCore`, start a ride, step until its end |
| save-wiring.test.ts | 148: beforeAll, 120,000 ms | `page(new Map(), true)`, memory door and `createCore` |
| mount-road.test.ts | 102, 125, 139: local `RIDE_MS`, 180,000 ms | `wonPage`, memory door and `createCore`; the first site runs in four windows |

The quiet field substitutes enemies, director and boss, not the loop. The tests still call the core's step (`src/app/core.ts:3248,3379`) and the simulation's step (`src/sim/loop/sim.ts:108`). These are level runs, not picture-by-picture playback of a stored recording. I used the shared real-loop limit for all ten arguments, kept the side-effect import first, and removed only the obsolete mount-road constant and its comment. A longer limit could delay detection of a stall; the step bounds and assertions remain intact.

## Checks and measured run

I compared the edited bytes with the ten planned replacements, four imports and one two-line deletion. Rolldown syntax trees matched after normalizing only these edits and locations. The ordered list of 350 expect calls, 50 it sites, 13 describe sites and two beforeAll hooks was unchanged. The new import reaches a leaf already loaded by limit-loop; value and type-inclusive reachability and cycle memberships did not change. The test, setup and reporter value closure had no missing import or active mock. The two stock setup files and as-marked reporter were unchanged.

One stock Vitest 5.1.2 invocation on Linux x64, Node 20.20.2, npm 10.8.2; the expected Vitest engine advisory applied during installation. No timeout override, exclusion, retry, build or browser. From the checkout, with private paths for the report and reporter:

```sh
timeout -k 5 1340 nice -n 10 /usr/local/bin/node node_modules/.bin/vitest run \
  tests/app/flow.test.ts tests/app/results.test.ts tests/app/save-wiring.test.ts tests/app/mount-road.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$REPORT" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Vitest reported 42.72 s. Its file cache measured flow 12.052 s (25 tests), results 4.098 s (9), save-wiring 3.374 s (13), mount-road 11.071 s (6). The longest individual reported case was flow's repeat-hash check, 4,004.42 ms. The cache durations include work outside individual case timings. The native report's 17 suites comprise four files and 13 groups. All ordered titles matched, including wide, ipad, phoneUpright and phoneSideways. The marked list and stderr were empty. The command and its one adopted child exited zero.

| Retained evidence | Bytes | SHA-256 |
| --- | ---: | --- |
| Native JSON | 22,303 | `6418162d793a789b5b7d53bf73a34c744bc2f5829e9749bd66c6c70388fb6563` |
| As-marked JSON | 21 | `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1` |
| Gzip of both verbatim texts as a JSON pair | 3,827 | `51d2c990f130706d7ef04ca93c8da3a948a7e58bce63c2772ca68a7a0e749688` |
| Four-file full-index binary diff | 7,606 | `54da730eb454cdd62a7892fad9d90dee9772ae305ebd78a5f98ba15f78f7f1cb` |

This measures these four files on one machine, not the whole suite, a device, a picture or a release. It does not predict the time under load. The patch changes no runtime or visual behavior.
