# Landscape entrance frames | screens 052

On `agent/entrance-frame-10246`, production commit `1c2a28114da88e2d9ec1fe527cf6c20f4c853726` (tree `8ecdd4759e43a477bad4ee78e64d1da8382040a7`) follows `trial/phase2-10201` at `716ceee3f515ce17f67243f975708f0fb2a632c5`. Six TypeScript files changed, 28 lines added and 22 removed. The existing test identified a drawing ownership fault, not evidence of a visible defect.

## One projection of an already laid hand

Four entrances called `handParts(elements, m.parts, steady, m, capsOf, travel)` directly. They now pass the laid elements, that same non-null moment and `{ steady, travel }` through `boundHandFrame` (bound.ts:44) to `projectHandFrame` (binders/level_up.ts:47). Without separateFlight, shares is exactly m.parts. The binder uses the same strip-words capsOf and passes that same travel as argument six. No second screen bind, second measurement or new painter.

| src/ui path | Old call → new call | How the function arrives |
| --- | --- | --- |
| lay-second-transept.ts | 315 → 317 | bound.ts:142 → openingTransept → settle |
| lay-transept.ts | 398 → 398 | Existing import at line 12; only lines 15 and 398 changed |
| lay-transept125.ts | 596 → 598 | bound.ts:127 → ordinaryTransept125 → table125 |
| lay-transept150.ts | 661 → 663 | bound.ts:134 → ordinaryTransept150 → table150 |

The second row still compares draw.flashing with views.hitFlashMostPerS.order[0] using !==. The other three compare entranceFlash the same way. Each caller still measures the title and first card, copies the first rise across the row and runs layPaint before projection. The drop, peak, offsets and rises travel together. The original snapping, dimming, inspection and release logic stays after projection. The separate flight still suppresses only the stock flight and slot light; HUD projection still omits measurement and a missing frame still returns the original array.

The syntax walk covered 695 project code files including type dependencies, with the binder glob expanded and layout maps conservatively included. The value adjacency and all six cyclic components matched before and after. The component with bound.ts contains only it, hand-balcony.ts and hand-tympanum.ts. Bound initializes its registry from eager binder exports. It already imports three of these layout modules, so importing bound back at runtime would add cycles. Instead these three import only its function type and receive the function at call time. There is no new module initialization work.

## Evidence on the unchanged tests

On Dec 26 UTC, the original run started at 03:21:34 and took 45.96 s in Vitest. Exit 1: 42 passed and one failed. The only failure was fixed-hand-strip.test.ts:177, “no road that draws goes around bound: handParts is called by the hand's binder alone, the binders' list is read by bound alone, and no source takes the hand's binder by name”. At 208:20 the received list had precisely the four paths above in that order, each saying “calls handParts: a hand is drawn by the hand's binder alone, through bound”. The seven sibling cases passed.

After the change, the run started at 03:29:20 and took 45.20 s. Exit 0: 43 passed, 10 suites including nested suites, eight files, same membership and titles. The source check reached line 210, which requires both drawer and binder plus one registry owner. Both runs had zero pending, todo, marked, unreported or snapshot cases. The native JSON SHA-256 values were `f6a7e2f35b860c33f6d4ee561b8fec38c08e87b0ee157d553392bc339054e758` and `5565cc0277128075e2f443af8b7656e45441fd4fb39ea2831990fc68b8e9e0d8`.

| File stem | Case declaration lines | Cases | Representative passing title |
| --- | --- | ---: | --- |
| fixed-hand-strip | 111 × 4, 140, 159, 173, 177 | 8 | the files hold a centre of the top strip in at least one window: the cells above were of something |
| driven-hand-strip | 96 × 4, 111, 115, 127 | 7 | the driven core counts no moment for it: the app's gate is never shut on its hand |
| open-row-10150 | 363–367 | 5 | raises the first uncut unit row before taking one new tap |
| landscape-second-9958 | 316–321 | 6 | preserves ordinary phone input and records every full-motion Charges beat |
| landscape-pair-9959 | 294–299 | 6 | keeps inset facts with the held card alone |
| touch-hint-10158 | 266–267 | 2 | places a single shaded reminder through the rise, gate and seven finger lifts |
| landscape-entrance-9772 | 64, 194, 197 | 3 | fades the same table in place with a steady highlight under Reduce Motion |
| landscape-arrival-9940 | 250–255 | 6 | raises the inset second deal with flashing off |

Node 20.20.2, npm 10.8.2 (`npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier`; Vitest engine warning), Vitest 5.1.2. From the checkout, once per state with fresh private directories; U denotes the private root, R the checkout and OUT the state's absolute native.json path:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/capture/fixed-hand-strip.test.ts tests/capture/driven-hand-strip.test.ts \
  tests/ui/open-row-10150.test.ts tests/ui/landscape-second-9958.test.ts \
  tests/ui/landscape-pair-9959.test.ts tests/ui/touch-hint-10158.test.ts \
  tests/ui/landscape-entrance-9772.test.ts tests/ui/landscape-arrival-9940.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$OUT" \
  --reporter="$R/tools/lib/as-marked-reporter.mjs"
```

This is targeted evidence, not a full-suite, compiler or visual sign-off. The full quarter, compiler and browser sheet are still owed. Check the entrance and rest at 100%, 125% and 150%, including steady highlights and Reduce Motion, against UI3-1 and UI17-1. Under addenda 037 rule 7 and 057 the timer and boss centre must disappear while health, gold, kills and Pause keep their positions. No test, data set, stored ride, lesson, input rule or game timing changed.
