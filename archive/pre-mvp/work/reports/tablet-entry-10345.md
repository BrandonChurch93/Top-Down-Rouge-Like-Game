# Tablet: carry the first deal through its rise (10345)

Builder helper, Phase 2. Base `trial/phase2-10262` at `8ebc90024f8f7789db977acc09a407ecc1edabb6`. This is a submitted-scene check, not a screenshot, a browser verdict or a release check.

## What moved

An idle touch Ride on the ordinary 1024 × 768 tablet at 1×, zero insets, 125% text and full motion earned the first three offers without a state edit. At tick 621, gate 621, the first step was still dark. At step 30 (gate 624) the two exposed cards said New four times. At the final locked step 47 (gate 641, inputFrom 641), all three said it six times. The first rest (gate 642) said it three times. The title, card boxes, text layout and four tool positions also changed when the gate opened. The regression catches these together. Waiting only for a mixed-input rest at reference density misses this transition.

The held file is the ordinary tablet standard hand, not a generated one. The first-caption selector checks the live lesson and carried form. In the non-reference-density branch of `firstTabletCaption`, the closed-pane ordinary path rejects both a non-rest frame and a scale-one logical reference window. The fitted-caption check thus never owns this entrance; the one-open tablet bay does not own it either. At rest the presenter calls filigree → tablet → tracery. With a witnessed pre-hand touch, tracery measures both lesson plates, the current offers and the on-demand sheets together. It fits one upper badge row and preserves the rank in the read. The locked picture had still been using the other layout, with both a rim badge and a rank word.

## Decisions made by the Builder

- Use the same fit before the stagger hides any card. Use the actual held form, matching live lesson, current ordinary bind and idle contact continuity. Decline copied forms, missing or copied contacts, mixed input, and incompatible deals. Keep the rest, dense, reduced-motion, other scale and other family paths. No lookup by item name, tick or seed in the fix.
- Keep the original dim, ring and clock strip. Project the fitted body once with the live moment. Measure the title strike against the XP bar, scale its backing with the word and roll the figure inside the stationary pill. The three cards are side by side, not three vertically stacked rows; use the ordinary quarter-height eased rise on each and keep the tool fade.
- Reserve the lower lesson's exact space but show only the first lesson while locked. An entrance remains an ordinary submission, not a touch landing or a submitted pair. The first fitted rest still has to submit visibly. The input clock, pauses, simulation, charges, card choice, Hold, Skip, lesson rules, accessibility settings, data, stored rides, art and generated layouts are unchanged.

## Focused proof

New `tests/app/tablet-entry-10345.test.ts` (12,980 bytes, SHA-256 `3e5438522401fb6b6613140b79a399af5292d6125be8537d94013e9b72562943`) was unchanged across the two runs. It walks all 48 locked frames and first rest through real binding, selection, composition, preparation and submission. Checks include exposed selectors and tools, unready rests, visible ink and fitted rims, exact offer badges, rank pips, Evo, face layout, rise and light, equal outside margins, heading and tool destinations, equipment, receipt timing, a submitted long read and unchanged offers/build/charges/form. Negative controls use a copied form, missing touch, copied touch and mixed command. The held lesson pair is not credited by refresh alone.

From the checkout, with the private root and stage represented by U and S (S1 then S2), Node 20.20.2, Vitest 5.1.2, offline, fresh private environments:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/app/tablet-entry-10345.test.ts tests/ui/hand-rack-solo-stage.test.ts \
  tests/ui/tablet-first-tip-9621.test.ts tests/ui/tablet-new-9455.test.ts \
  tests/ui/tablet-tip-9535.test.ts tests/ui/scaled-tablet-9490.test.ts \
  tests/ui/turn-tablet-125.test.ts tests/app/hand-tablet-earned-tools.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/$S/result.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED, stock plus the new file: exit 1, 44 passed, one failure at line 188. Duplicates on steps 24–28 (2 on 1), 29–33 (4 on 2), 34–47 (6 on 3); heading mismatch 29–47, all four tool anchors 43–47, face and travel mismatches through 47. Vitest 43.91 s. JSON SHA-256 `c486161a90736754b9bfb6adc1c5f0992ac283238d03c6bf4dda2a8ec0011017`.
- GREEN, same command and cases after the two presentation edits: exit 0, 45 passed in eight files, Vitest 44.43 s. JSON SHA-256 `6c0b445fa7cac8f50b11a14469fc6e58c09541cc9cd72e1cebc8aa5a4d52f3c4`. Neither run skipped, deferred or counted a failure as marked. No retries of the game tests.
- Static checks found only one added value edge, to the already active live lesson module, with no new cycle. All 51 non-provenance data files matched the local manifest. A private pre-test reader initially tried to descend through an exact declaration file; the corrected resolver passed inert probes and the preflight before RED. That failure did not run the project.
- Limits: no compiler, full suite, real browser sheet, pixel comparison, GPU or release judgement here. The lead owns independent visual comparison at 0, 30, 47 and first rest, startup and integration checks.
