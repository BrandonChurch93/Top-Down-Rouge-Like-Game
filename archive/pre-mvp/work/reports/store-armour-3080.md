# Store Armour on the shelf and plinth · Y3080

MEASURED Dec 23, 2026 on the Phase 2 trial, 1f841432da1cd4b2ca078fbe332eaf0b0267575a. This is a local proposal on agent/store-armour-3080, not a commit, a merge, a published build or an approval of the look.

## What the player sees

On Armour, the grid shows each mounted set facing forward, including land and achievement locks. Choosing one shows that same set in its original colours, larger, on the turning stand. The arrows change its facing without turning the stock. A rider wearing Lion Knight in Fire can inspect Tourney Champion without colouring it Fire, equipping it or spending gold. A Gravewarden newly earned keeps its NEW on the tile and tab while that tab stands. These are the existing code stand-ins; page pictures and visual acceptance are separate.

## Picks and reasons

- GAME-PLAN-systems §10 and SCREENS-menus UI16-2 put the turning purchase preview here; UI8-2 puts wearing a look elsewhere. GAME-PLAN-catalogue lines 36–54 give Knight's Plate plus 18 sets: eight land, four start-sale, six achievement. Line 62 says Original Colours preserves the selected armour. All 19 IDs agree with the existing material table and the carried Armour grids. No invented ID, image, new inventory or price.
- Extend only the Store's existing mounted pass after tags, pointed rules and banner packing. Give standDye the tile ID or selected ID as armour and dye_default as finish. Keep zero degrees in stock and turnOf on the plinth, tag exclusion, clips and the common sideways 100% storage cap. Unknown materials still draw nothing. No change to input, swipe, snap, reveal, purchase, lock, grant, NEW, wallet, worn gear, save or Outfitter logic. No new value import or boot operation.
- A turned sibling provides a placeholder, not the selected card's dimensions. Keep the front box. For a turned Armour file with no front sibling use that file's own box and remove the old purple TURNED label before dressing. Leave unrelated tabs alone. Static check: all 98 carried Armour files have 19 stock picture wells and a preview; 12 have the turned placeholder.
- Preserve both complete given and born comparisons in g2-view, including a born turned file facing forward. In g2-turn compare the entire dressed node at independently calculated left and right angles instead of demanding the old purple word. Require distinct nonempty poses and a return to the complete front screen; retain non-Armour equality and the sibling, no-sibling, name and length checks.

## Evidence

MEASURED on the original product first: 17 passed, 6 failed of 23, 3 files, 5 suites including groups. Four new checks failed for missing mounted children (default, Tourney Champion, Blackwood Weald and phone stock). The born Store equality failed at focus_tab_stock_buy_computer.json and the turned equality at tab_armour_computer.json turn_left. No other failures. Only then was src/ui/binders/store.ts edited.

MEASURED after the fix: 64 of 64 passed in 7 files, 13 suites including groups. No pending, skipped, todo, marked failures, snapshots or stderr. Pre-read titles, groups and outcomes matched both native reports and sidecars. No repeat. The table gives assertion counts, with the original product column showing passes / total.

| File under tests/ui | Original | Fixed |
|---|---:|---:|
| store-armour-3080.test.ts | 0/4 | 4/4 |
| binders/g2-view.test.ts | 9/10 | 10/10 |
| binders/g2-turn.test.ts | 8/9 | 9/9 |
| store-stand-2928.test.ts | not run | 9/9 |
| store-cloth-2994.test.ts | not run | 10/10 |
| binders/store.test.ts | not run | 17/17 |
| store-turn-caps.test.ts | not run | 5/5 |

The new checks cover all 19 original finishes and selections, owned/short/lord/deed states, an affordable confirm, a nondefault in-memory save, eight poses and a fractional turn. The sideways phone checks scroll the selected last row at 100/125/150%, calm and with storage warning, count both NEW tags and remove just the thumbnail to prove its ink disappears while controls and the large figure remain. Actual browser pixels, physical inputs, full-suite results and final painted quality are UNKNOWN here.

## Custody

MEASURED: the data set and stored rides did not move. Only the binder and three tests above differ from the source projection. No simulation, data, replay, judged file or save format changed. No stored ride was replayed as part of this focused check.

The fresh sparse TYPE projection verified the raw commit, tree, 16,400 paths and 18 Store pins. The index remained on the trial; git diff --check passed. Offline parsing covered 6,365 source, test and helper files. Product globs: 17 eager/583 matches, 51 lazy/6,071, plus seven explicit touch JSON imports. The six sideways and one tablet test imports are separate. Focused value reachability before the new test: 5,962 potential nodes including lazy targets, 12 eager/552 and 48 lazy/5,651. Only the new test joined this closure. No review-only door, computed ledger reader, generator or build writer was needed by the focused tests. There were 17 judged files, 37 replay fields with repeats and five null film views.

Private checks in seconds: AB 29.855; C 18.052 (only the known Vitest engine advisory); P 50.934; red 38.981; green 48.622. The elapsed totals include retained private preflight corrections for literal array globs, export-only packages and nested it.each calls, not retries of the tests. Test launches: red direct 1 / adopted 0, green 0 / 0. All other Git and package reaps were zero. Private cache writes, paired temporary writes and empty scratch verified. No compiler, build, browser, deployment, new art or real account used.

Native red JSON 16,227 bytes SHA256 b0c58010d7ad7b0f447f7c8ae6511a8a6c02e128956c489373b31d651ae3e8f1. Native green JSON 26,677 bytes SHA256 fcb5416a079f783e9f9463b8c1ccaaa5eaf1b46521bf3c335d7ebbebf340074a. Both as-marked sidecars are 21 bytes SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.
