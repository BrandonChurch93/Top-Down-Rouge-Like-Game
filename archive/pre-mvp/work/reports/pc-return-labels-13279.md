# PC 125%: one New label on each returning card

## Failing test first

On `3c9d52fcca5b63a8b44c21ab84a6a4b3e8a1a64e`, the single test in
`tests/app/pc-return-labels-13242.test.ts` failed at line 219 only. An earlier
fixture read the HUD before it loaded; that setup error is not the regression.
The test used for both comparisons reads HUD homes after reaching hand one.
Its SHA-256 stayed `7b39a6dbcda60d1390e4d5a98a24a546ba771102b42968117a9f3d66e8edd4e5`.

At 960×540, DPR 1, 125% text, keyboard Digit2 down and up picked Blight
Curse. The next earned hand showed Thunder Bell, Iron Bulwark and Longbow
in that order. Each visible card had both a rim and an inline New during
the entrance. Counts below are per submitted frame, not totals.

| Second hand | Visible cards | Before | After |
| --- | ---: | ---: | ---: |
| Steps 0–23 | 0 | 0 | 0 |
| Steps 24–28 | 1 | 2 | 1 |
| Steps 29–33 | 2 | 4 | 2 |
| Steps 34–47 | 3 | 6 | 3 |
| Four rest submissions | 3 | 3 | 3 |

## Cause and change

The smaller PC block in `src/ui/binders/level_up.ts` resolves duplicates
at rest. The ordinary entrance instead goes through `openingBadges` in
`src/app/hand-opening-badges.ts`, which rejected every hand after the first.
Only that entrance guard changed. At 125%, the hand number must match hands
shown, with one item grant for each prior hand. The 150% route stays first
hand only. No item, seed or window dimensions select the fix.

The original keyboard, isolated deal, first operation, focus, motion and
fitted window checks remain. Hidden rows keep their indices. An upgrade,
held card or loan cannot lose its rank through this path. A missing item
or mismatched row aborts the projection. The unchanged `fitOpeningRims`
requires one visible matching rim and one plain inline rank on that row,
equal nonempty wording, positive opacity, sufficient width and safe bounds.
Absent, ambiguous, clipped or nonfitting tags do not authorize hiding the
inline word. Only the redundant rank child is hidden. No lesson, focus,
choice, input, simulation, timing or geometry code changed.

## Verification

The same test now passes. All 104 hand submissions matched after accounting
for the 24 duplicate-label frames. No visible fresh face lost its rim.
The first hand still showed the first tip during entrance and both at rest;
the second had neither. The only pick was position 1 at gate 579. Both
lessons were credited, with Greatsword and Blight Curse at rank 1. The
second hand arrived at simulation tick 1331. The test checked 12 pinned
HUD slots, five pips per returning face, rise shares and fitted card boxes.

The controls and non-New items hash stayed
`08d1bbcbe02590c91ad0dd3d2ec6e9acc015be79114cd1ace1926efe012b587e`.
The complete rest items hash stayed
`2da31307671f7e20015e6e59278183aa0702f03a71379b491acfdda581ad2e87`,
including passive focus after settling.

Node 20.20.2, TypeScript 7.0.2 and Vitest 5.1.2. Commands below use the
pinned Node executable and a different empty results directory per run.
The focused invocation ran once on the baseline and once after the fix;
the plan, full type check and neighbor group ran once after the fix.

```sh
timeout -k 5 180 /usr/bin/nice -n 10 "$NODE" tools/plan-values.mjs --check
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/typescript/bin/tsc --noEmit --singleThreaded

stock() {
  timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" \
    --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
    --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" \
    --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
}
stock tests/app/pc-return-labels-13242.test.ts
# Set STAGE to another empty directory.
stock tests/app/pc-opening-badges-11862.test.ts \
  tests/app/pc-first-labels-11835.test.ts \
  tests/app/pc-large-first-lesson-11846.test.ts \
  tests/app/pc-near-lesson-11989.test.ts
```

Plan and full type checks exited 0. Focused: 1 failed before, 1 passed
after. Neighbors: 17 + 3 + 1 + 7 = 28 passed, covering first-hand stagger,
upgrade, reduced motion, size and gutter boundaries, choice and lesson
sequencing. No skips, todos, marked failures, timeouts or snapshot updates.

This is submitted UI evidence with external stage and clock boundaries,
not browser pixels. Only the specified route directly exercises the new
return branch. Later hands, missing tags and unusual inventories were
reviewed by guard logic, not independently played. No claim is made for
other input devices, chains, redraws, skipped grants or the full suite.
