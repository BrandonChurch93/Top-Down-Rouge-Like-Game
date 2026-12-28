# Y9458 — keep the first deal readable across a tablet turn

The same earned hand now shows the live combat readings, equipment and first
lesson after Resume. The deal, charges, input delay and teaching receipt are
not changed by this layout fix.

## Reproduction and cause

The red commit is `155849dab8435dbb9f5ff580f5f9d24beab39391`. The first green
commit retains its exact `tests/ui/rotation-9458/turn.test.ts`:

- Git blob `b745e730f8360e26b1501fdc70d750a2c55fcf28`
- SHA-256 `f3a5929150475b4622fded12a069a71641a28fbf6f57c560df4436304547480c`

Before the cure the rotation case failed 11 readout and lesson checks.
The three controls passed, including the once-only credit at close. At 150%
the upright fitter recognized native phone carriers but not the enlarged
portrait chosen by the window rule. The ordinary fallback kept the seven
choices without the readings. Simply widening admission would also fail:
at 768 × 1024 the safe top is 20.739240506329114 px, but the centred block
starts at 21 px. Its full height would project past the other edge. At
double density the block rounds in the opposite direction.

## Change and boundaries

Only `src/ui/lay-upright-large.ts` changes production behavior. The extra
carrier is limited to T150 H1 op 1, a first-run touch tablet at rest in pick
mode after a layout pause, with no reported insets. The window rule must
produce the current enlarged, height-limited portrait and the iPad family
on the swapped dimensions. The eligibility check uses the core's turn
count, not an input log or a hard-coded viewport. It does not prove the
previous physical dimensions. The route still requires the installed
opening picture during the pending guard; a cold observer is refused.

The existing compact comparison rail uses the measured gap to the pinned
tool row. The XP span and bottom tools use the real safe box, not the
rounded block origin. Badge art retains its full box and only the count
word gets vertical clearance. The reading rows reserve space around the
gain instead of assuming fractional child edges add up exactly. Actual
composed hits, ink, lesson, margins and paint must still pass preflight
and the installed page must match the proof. No simulation, shared
carrier, route, receipt, data or golden changed.

## Observations and verification

From 1024 × 768 at tick 621, HP 45, level 2, XP 0, kills 18, gold 0 and
Greatsword rank 1 survived freeze → view → thaw → pause → resume. The
three offers remained Knight's Lance, Blight Curse and Troll's Heart.
After the renewed 20 ticks, the composed hand had a current frame,
seven disjoint live actions, one New per card, four badges, three charges
and +1 XP on Skip. Card tops were at 667.5443 px and tool tops at
930.0253 px. The tools ended at 1003.2608 px, opposite the XP span's
20.7392 px top margin. The clock stayed out, 12 slots remained lit, and
the first lesson stood clear. Neither the live nor saved lesson list
credited it on Resume. Closing by a single pick credited it once.

Executed on Node 20.20.2 with locked dependencies, isolated stock Vitest
with `run --no-cache --no-file-parallelism --maxWorkers=1 --reporter=verbose`:

- `tests/ui/rotation-9458/turn.test.ts`: 4/4, byte-identical to red.
- `tests/ui/rotation-9458/geometry.test.ts`: 5/5, including both densities,
  pre-gate and mixed rejection, unturned portrait, inset and cold observer.
- `tests/app/hand-upright-large.test.ts`, `tests/app/hand-upright-earned-redraw.test.ts`
  and `tests/app/hand-tablet-earned-tools.test.ts`: 32/32, no name filter.
- Strict scoped TypeScript with `src/env.d.ts`, production file and geometry
  test passed. The frozen red test itself had four Offer narrowing errors
  and one unused binding; a separate follow-up can narrow it without
  changing the first green proof.

These are headless real-core and composition checks, not browser, texture
or physical-device evidence. The density-two check calls the fitter; the
submitted-page and close checks exercise density one. No claim is made
for all windows, held reads after a turn, the full suite or visual approval.
