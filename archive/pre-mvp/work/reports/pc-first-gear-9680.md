# First computer hand: keep the equipped rows

At 960 × 540, DPR 1, Text 100, the first lesson retires the build strip it would cover (H10). The replacement looks up the resident wave HUD, but the old size check admitted only the reference window. The empty space belonged to a rider who already had a sword.

## Scope

In `src/ui/binders/g2/hand-arcade-wide.ts`, use the existing `fullComputerBlock` projection check. From half size up to the reference, a full block has no inset or unused edge: the pinned HUD and centered hand scale together. Below reference only the live, settled opening with keys, DPR 1 and the input gate open qualifies. The check excludes the Banish question, which has its own strip. No new path for entrance, swap, choice, flight or reroll.

The existing binder still requires the actual resident file, due lessons, hidden strip and twelve distinct free homes. It binds a copy to the real build, checks clearance including children and inserts the rows without moving any card. No change to the lesson, input, animation, gameplay, data set, stored rides, approved pictures or old tests. The visual references are UI3-1 and UI17-1; these are composition checks, not rendered comparisons.

## What changed on the page

The new test rides the seeded Core with the pointer at (173, 320), then binds and composes the earned hand. Before the change there were zero visible slots at rest, card focus, Hold, Hold off, Banish, Banish off and after Cancel. All seven now show exactly the resident HUD projection: six per row, 36 × 36 px, x = 10, 49, 88, 127, 166, 205; y = 63 and 103.5. The bound rows match the equipped HUD, not sample equipment. The test compares the rest of the file and composed controls to the original binder, checks card bounds and checks for intersections with faces and lesson plates.

The question and the next hand retain their stock twelve slots. Picking the lance leaves the sword and lance in the build. The 125 and 150 readings retain their two rows; 1024 × 540 retains its stock reading. The unchanged 9615 file also exercises the reading without a resident wave HUD.

## Native checks

Base `50f2f9b68341a947cafe3979d35a9ef6878a0965`. Node 20.20.2, Vitest 5.1.2. Commands from the checkout; U denotes the private parent of the checkout and tool directory, with fresh private environments for each run.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-first-gear-9680.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/verified-suite-Red/suite.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-first-gear-9680.test.ts tests/ui/banish-prompt-new-9615.test.ts tests/ui/hand-focus-clearance.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/verified-suite-Green/suite.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED, Dec 25 2026 22:39:40–48 UTC, 7.770 s, exit 1: three passed, one failed at line 152, “resident gear at rest” (empty instead of twelve).
- GREEN, 22:43:21–36 UTC, 15.235 s, exit 0: 4 focused + 5 prompt + 4 focus clearance passed. No skipped, pending, todo, marked or snapshot cases in either result.

An earlier supervisor stop counted a temporary child directory against its parent's identity and interrupted the worker before any assertions. That failed startup is not a test result. The authorized fresh run checked the directory against a pinned descriptor and tracked child creation and removal separately. A later post-commit status helper exceeded its drain window; the test commit and clean tree were independently verified without repeating the commit or RED.

No browser, build, compiler or full suite here. A separate live browser sheet is still due for the actual artwork, moving frames, focus, tools, question and return across sizes.
