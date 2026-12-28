# Dense PC Level Up: keep the kind clear of the flying picture

At 125% text on a 960 by 540 PC window at DPR 2, Thunder Bell crossed behind
the Weapon plaque on its way to the third HUD slot. The picture was bright and
unclipped. Those checks alone missed the obstruction on choice steps 12–16
after taking Blight Curse on the first hand and Thunder Bell on the second.

## Layout rule

Under 037:4,6,12, the kind identifies the card; New and Mutation describe its
state. The state ribbons keep their upper-rim positions, widths and order.
In the compact computer layout, when the kind extends over the well's exit,
`src/ui/binders/g2/hand-demand.ts` seats it under the title, level with the
partner portrait and EVO. The portrait and EVO move together just far enough
to preserve the gutter. The layout uses the available room, not an item name,
chosen position or animation step. A press does not move the label.

On the second hand the Weapon plaque is at (215, 427.5), size 147 by 45 in
backing pixels. The partner pair moves 9 pixels right. The gaps are 11 to the
well, 5.5 to the partner and 10.5 to both title and pips. Text stays at 32.5
pixels on the plaques. The card target remains 574.5 by 330.5 at rest.

## Regression and controls

The first comparator wrongly treated a positive light as sufficient during
the rise, and a physical column as a permanent control ordinal. An initial
rise of zero is transparent. When siblings fall away the remaining controls
renumber, but the cards do not change columns. The corrected test derives
visibility from positive light and rise and an incomplete fall. It checks
absent faces as well as each visible card's name, compact ordinal, original
column, border, hit rectangle, plaque and word. The mouse route uses no
connected controller; a simulated controller has its own route.

On base `5c08d1902d38d550bb2c45664156f826575e6aa1`, the corrected regression
failed all four cases before the layout change. The three full-motion routes
showed the same five crossings; the reduced-motion controller case failed
the fixed placement check without a flying copy. The identical regression
then passed all four cases. It checked all 24 submissions on both hands for
each route, including the keyboard-to-mouse pick at (183, 327).

The smallest separation from a plaque was 5.984 backing pixels on the second
hand at step 12, and 13 on the first. The check uses the larger separating
axis gap for each pair of rectangles, testing both the raw moving box and
the fitted picture against the actual printed plaques. These are submitted
layout measurements, not a browser recording or sampled pixels. All 96
moving boxes and their fitted rectangles matched before and after. At step
23 the 60 by 60 pictures matched the first occupied HUD boxes at (104, 132)
and (182, 132). Each pick granted one rank-one weapon once. Input, timing,
flight, rewards, game data and replay logic did not change.

The unchanged controls passed: 13392 (1), 14039 (12), 14040 (16) and 14193
(8). Plan validation and the post-change TypeScript check passed. There were
no skipped or pending cases in the regression or controls.

| Evidence | SHA-256 |
| --- | --- |
| Layout source | `4964c63f153ace03f2d979ae87a9275fb8d9ecb4df7a491abe7d3fe39b66730e` |
| `tests/app/pc-kind-clear-14283.test.ts` | `2d07456d6bae45d5d86278aba43578ee5d87f8c58ac7dac907429ec709d7225d` |
| Corrected regression before, JSON | `657457981bac69250d4b99cab73d3ddff25fd913ac2266ca627740655d387fdf` |
| Identical regression after, JSON | `6e2906fe9a285d924c38a2ba1a27158440707a7ca5d6ad16d39b01dce07937a7` |
| Four control files, JSON | `1907a0df1faa18dfb1419c70898a355ebe31bc72787a1ab724cfc785eae9d19c` |
