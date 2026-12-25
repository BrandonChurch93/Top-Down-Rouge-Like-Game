# Portrait tablet at 125%: keep gear on the field

The ordinary upright hand used its own build strip instead of the combat rows.
Counting slots alone missed the difference. On the second hand the strip
could supply 12 slot rectangles, but inside the panel. The hand also put
level, health and gold after the play shade and supplied no kills figure.
This is a layer and location problem, not a missing level in the simulation.

## Change

On trial `560ccb70498edcdc46aa4d414195db820fc0be62`, the test came first
(`87b46ef706e029328634e20d36ca2d17ede1926f`), then the presenter change
(`bcf439ef88a528e10334e040cf31664c499fe2fb`). Only
`src/ui/lay-upright-gear.ts` changes runtime behavior.

The live touch presenter now accepts an enlarged, height-limited upright
block in a tablet window on a first, non-model ride at 125%. It checks the
current window rule, including tablet fit with swapped axes, not an earlier
orientation or a particular pixel size. It requires an unnamed 1x window
without insets, the tablet cap row, and a settled ordinary pick on the first
or second hand. Focus, key legends, held detail, a Banish question, redraw,
chain or transition do not qualify. The phone, driven, reference, 100% and
150% paths keep their existing predicates.

Under 037 rules 6–7 the combat pins replace the hand pins before the shade;
the timer stays out. The bound weapon and relic rows go above the shade
without the panel's duplicate strip. The same fitter accounts for the
safe-to-block offset and requires the existing two-unit clearances. If the
native rows or space are unavailable it keeps the ordinary page. No new
imports, state, input handling, lesson rules, timers, wording or art.
No changes to the data set, saved rides or replays.

## Checks on 2026-12-25 UTC

From the checkout with private Node 20.20.2 and stock Vitest 5.1.2, one
offline run per stage. In the commands below U is the private job root;
the checkout and the two external output directories are beneath it.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/turn-tablet-125.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/RED/suite.json" --reporter="$U/checkout/tools/lib/as-marked-reporter.mjs"

timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/turn-tablet-125.test.ts tests/ui/hand-nave125-route.test.ts \
  tests/ui/portrait-live-lessons.test.ts tests/app/hand-upright-large.test.ts \
  tests/app/hand-upright-earned-redraw.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/GREEN/suite.json" --reporter="$U/checkout/tools/lib/as-marked-reporter.mjs"
```

- RED, 21:31:37.267–21:31:45.073 (7.806 s), exit 1: phone passed;
  cold and turned each stopped at line 123 from line 172, on hand two.
  The pinned level before the shade was undefined instead of 3. Neither
  reached the final combined assertion. The missing kills and the separate
  strip follow from the stock layout and binding, not a second failed
  assertion. See the upright 125% hand JSON at 399–514 and 742–769,
  `binders/level_up.ts` at 944–959 and `bind.ts` at 202–208.
- GREEN, 21:36:18.209–21:36:45.709 (27.500 s), exit 0: 19 passed in
  five files (3, 8, 3, 3, 2 in command order), unchanged tests. Both
  runs had no pending, todo, marked or snapshot cases.

The new cases use 768×1024 cold and 1024×768 turned into 768×1024,
Pause and Resume, DPR 1. On each settled hand they check the 12 painted
homes and held item art, safe bounds and separation from the panel,
lesson plates and controls, readout values and draw order, and seven
non-overlapping card/tool targets. They compare tool and lesson content
with stock, read Reroll by holding it, pick card zero and earn hand two.
A 390×844 phone stays on its ordinary page. The neighboring tests cover
touch receipts, mixed input and 150% lessons and redraws.

## Verification limits

The install verifier initially rejected the versioned Node types archive
root. Offline verification reconciled it without reinstalling. Two static
checks stopped on discovery order and overlapping direct and glob imports;
the sealed streams reconciled, including the two direct binders in
`bound.ts`. Existing value edges and cycles were unchanged. The RED gate
paused on the earlier assertion described above. Separate guard stops for
a disk-floor comparison and a malformed inspection request occurred before
source edits. The stored final disk reading and a four-field inspection
probe were checked before continuing. No test launch was repeated.

These are core and composition checks, not rendered browser proof. An
independent browser sheet for cold and resumed hands, their spacing and
the held state is still owed. No build, compiler or full suite was run here.
