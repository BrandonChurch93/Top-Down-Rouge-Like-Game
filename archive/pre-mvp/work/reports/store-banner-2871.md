# Y2871 — Store save warnings on sideways phones

Base: trial/phase2-2865, cd96423fb6f02f4758f3f7c4ad7ea02f1068d590. Scope: O3466-3, game-plan/SCREENS-menus.md:511 (BN). The Store's fixed preview and BUY panel stay put. The warning takes the top of the stock window, followed by the form's gap and a scroll frame tall enough for a whole row.

## Decision

The previous height check returned without a banner on 46 carried file/trouble pairs. Storage missed 30 at 100% and two at 150%; other-tab missed five at 100% and nine at 150%. None were missing at 125%.

Only when a sideways stock list fails the original height test, work on copies. Measure the shortfall from the bound stock, column form and gap. For the tight 150% forms, share the remaining blank height above, between and below the two banner rows. This saves 3.5–14.5 layout units without changing any text or button box size. At 100% the grid gives the missing 9.5–78 units from the picture wells instead. Pictures retain contain fit. Keep the name and lower marks anchored to the foot, the tag at the top, the selection rim around the tile and the sibling placeholder inside it.

Start the first shelf at the top. Count each earlier shelf once regardless of column count, retain headings and trailing space, and clamp the record's scroll. The page still computes scroll reach from the bound boxes. Reject invalid geometry before applying changes. No new imports or parts, changes to generated layouts, data, wording, rides, or edits to store.ts. The banner-free binder path and already fitting columns do not use this fallback. Undo by reverting the scoped binder and test changes together.

## One red and one green

Both used the same tests/ui/binders/column-banner.test.ts, SHA256 85ad63e38401db5e20df38933a7ece86f4c48bd1cdf1b9bc5bfed291a9e9eb9f. Ordered title inventory (11 triples) SHA256 dae9f72575e9d20af82b585558a714879bdd3fb80897b3914be8cd1742971254. The three expected failures were declared before red: required columns, full-stock choices and phoneSideways Store on the page.

- Red: direct exit 1, 8 passed and exactly those 3 failed. 686/732 eligible pairs laid, 46 missing. 357 choices reached, 129 missing warnings. Sideways Store on the page had zero instead of one.
- Green: direct exit 0, 11/11 passed in 3 suites. 732/732 eligible pairs laid, zero faults. Store: 180 each computer, iPad and sideways phone. Upgrades: 48, 72 and 72. The 280 without an adjacent list remain with the general law.
- Full-stock green: 81 items × 3 text sizes × 2 troubles = 486/486. Compared stock order, identity, picked tile, picture and name fields; composed at each selected control's reach, checked whole tile, live control, touch minimum, selection by press and warning offers.
- Refused storage from Main: one banner and two live offers on all four Store windows, including phoneSideways. Wide Upgrades without a list remains the separate O3467 exception. No marked, skipped, todo or snapshot cases.

## Reproduction and limits

From the checkout, with new private absolute JSON paths and the checkout's absolute reporter path, each invocation was:

```
timeout -k 5 625 nice -n 10 /usr/local/bin/node node_modules/.bin/vitest run tests/ui/binders/column-banner.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json=<private>/result.json --reporter=<checkout>/tools/lib/as-marked-reporter.mjs
```

Red/green guarded stages took 29.58/29.35 s including checks and drain. Each had fresh private homes, one matching temporary-directory create/delete pair, metadata-only token checks and the expected Vitest cache. No project reruns. Native JSON SHA256 red 50862164e6297ff5a0a441584dacffff100e145ed47460fac6bad29a9dab80e6, green cb6c6219b941dbd57860b407a0416971663e9ffaeeb52b2f14ce74a0bf976755. Both empty-mark sidecars: 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

Evidence is confined to the named stock spec, including its page harness, on the pinned sparse checkout. No browser, visual review, real profile, compile, build or wider suite. The measurements describe the current carried forms and stock, not arbitrary future layouts.
