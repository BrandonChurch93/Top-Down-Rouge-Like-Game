# Native tablet first choice at double density

At 100% text on a fixed 1024 by 768 touch viewport with a 2048 by 1536 backing surface, the submitted first choice now keeps the twelve HUD slots in place. The Lance reaches the second weapon slot before the grant.

## Failing test before the fix

The unchanged trial was 7f0def0d9adf10ddfa0105fdb4c56f5253dfc1e8, tree 0a1a60fa59c817797e1282371fa1b1b0ef638a8e. The retained 11840 run of tests/app/tablet-native-dense-11840.test.ts failed its one case before any production edits. Both lessons and the rack were present at rest, but choice centered the rack, duplicated New labels and left no bright Lance at step 23. Combat granted it once.

The exact test was kept unchanged: 13697 bytes, SHA-256 6dfa5df3f11b74bb8bdcd7b10cd0c153efd20c75984ef1f23f70bfb3f4f67cec. The failing JSON report had SHA-256 fac8ecb0edcd09c2bdf57de970728c02f0956bb70e50e00b0dc1ad8b02974081. This check used that prior result rather than repeating the failing run.

## Picks and reasons

- In src/app/hand-terrace.ts, admit the dense opening only at the tablet reference dimensions and density, with touch, zero system insets, 100% text, no pending window and an exact match to the current computed layout. Recheck at down. Matching geometry alone is not a receipt: keep the submitted frame, turnstile, both release endpoints and existing identity, state and layout checks.
- In src/app/hand-filigree.ts, extend only the first hand's first pick. Keep the original single-density condition for paid and entrance flows. Reuse the earned-hand renderer, generated target and existing motion timing rather than drawing a replacement strip or choosing a destination by position.
- Leave src/ui/binders/g2/hand-tracery.ts, the shared tablet and width rules, input, simulation, grant paths and all pre-existing tests unchanged. No fitted-path changes are included.

## Results and limits

The plan check and full TypeScript check passed. Three separate stock runs passed 14 ordinary cases, with no skipped, todo or expected failures:

- tests/app/tablet-fitted-pick-11732.test.ts: 9 of 9, including stale releases at 100%, 125% and 150%.
- tests/app/tablet-native-dense-11840.test.ts: 1 of 1. The passing JSON report had SHA-256 37da04a26b788c1dadcc954e3a4211bbf980cd644eb9a4c744cedc87b98f8755. At the tested touch point (181, 432.5), New labels went from three to one as faces left. The bright Lance moved from (124, 222.825) at step 22 to (124, 216) at step 23, matching the first HUD's 72 by 72 art box. Step 23 had no grant. The next combat tick had one pick and one rank-one Lance.
- tests/app/tablet-native-controls-11848.test.ts: 4 of 4. Normal single density kept the landing. Reduced motion at both densities used a stationary slot light without flight. A double-density resize during the press did not grant a pick.

These are submitted-composition and state checks, not a browser or visual review. They do not establish behavior at other densities, inset configurations or aspect ratios. The independent native 125% Troll's Heart failure at tests/app/tablet-pick-handoff-11721.test.ts:237 remains open for joint verification with 11806. That entire file was outside this isolated run; no individual cases were filtered.
