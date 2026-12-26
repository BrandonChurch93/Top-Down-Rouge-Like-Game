# Unit-density sideways phone: second earned hand

At 100% text the ordinary unnamed, uncut 852 × 393 touch window has one physical pixel per unit. Both the opening geometry check and the live visit check expected the native reference density. The generated stack survived into play; changing just the passive face or just the first paint would leave a different surface across the gate.

## Change

- Base `130d509c5f7dce63881538861d4e0600c28920d8`; diagnostic test `8d1fb5efa81a4766cd7a05e14ca0364299247ee4`; production `b5be33c7e539293bf98f015217464b92a164b8be`.
- In `second-window.ts`, check real unit scale, exact reference extent, raw zero insets, canonical computed layout and the opening state of the first ride's second deal. Use the fresh rank-one weapon family, not a seed, timestamp or list of names. Retain the native route's guards.
- In `lay-second-transept.ts`, signal a successful opening fit for that UI and moment only after the existing routine measures the row and inspection pockets. Its own HUD, Charges plate, card faces, hand parts and displacement rounding use the actual layout. A failed fit keeps the ordinary page.
- The fit is not a grant. Installation still needs the live owner, lesson and eligible state. Only visible submission establishes the visit. Equality can renew but cannot originate it. The locked page stays inert; the rest map and contact checks govern reading. No changes to inputs, simulation, settings, data, stored rides, progression, animation clocks, supplied layouts or lesson credits.

## Composed-page evidence

The new test earns the deal through a Lance pick, binds and presents each entrance step, checks the equality boundary and compares the first two playable pictures. It then holds and releases all three cards and four tools, verifies owner-specific text and restored items without a spend, and taps Longbow. The replay picks are [0, 2] after the tap.

| First playable picture | RED | GREEN |
| --- | --- | --- |
| Card x / y | 59 / 70, 188.5, 288.5 | 116, 328, 540 / 137 |
| Width × height | 566 × 96.5, 78, 80 | 196 × 166.5 each |
| Equipment slots / XP tracks / EVO labels | 0 / 0 / 0 | 12 / 1 / 3 |
| Unrequested extra lines | 7 including Fletching and Frost Breath | 0 |

Each full-motion run covered 48 steps with all three rises. Each calm run covered 24 with none. The XP pulse occupied steps 1–7 with full motion and flashes on, 0–7 with reduced flashes or calm (off/on). All four per-step audits were empty, including clock, Charges, lights, paint and final control footprints. Both margins were 116; the XP track was (16, 12, 764, 10).

## Focused runs

Node 20.20.2, same paths and flags both times. Here NODE is the private runtime, OUT the respective private run directory; paths are relative to the repository.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run \
  tests/ui/level-row-10111.test.ts tests/ui/landscape-row-10011.test.ts \
  tests/ui/landscape-trio-10012.test.ts tests/ui/landscape-second-9958.test.ts \
  tests/ui/landscape-pair-9959.test.ts tests/app/hand-transept-second.test.ts \
  tests/app/hand-transept-pair.test.ts tests/ui/landscape-arrival-9940.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$OUT/native.json" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

- RED, Dec 26 UTC 01:37:16, 55.290 s, exit 1: all 42 controls passed. Only the four added cases failed at the row assertion (three distinct y values instead of one). Native JSON SHA-256 `fd9ca466c9c70ee4dd72cbeba4edb613ca635628322f1eaef1088b4c0c671f8f`.
- GREEN, 01:41:39, 56.713 s, exit 0: 8 files, 46 passed, unchanged test. Native JSON SHA-256 `189faa807a4549355b757f8c600b93ececf53ce54212d75437e41ff3f5dcfd2a`. Neither run skipped or marked cases or changed snapshots.

These checks cover composed output, not rendered pixels. Full-suite, browser motion and visual-sheet verification remain separate. No build, browser, generator or deployment ran here.
