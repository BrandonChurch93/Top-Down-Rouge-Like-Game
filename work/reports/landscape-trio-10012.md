# Landscape trio · Text Size 125 · second earned hand

The last locked picture now uses the same three measured lanes as the first choice on the native sideways phone. The entrance is still a picture, not a fitted grant. This change is based on trial `2f91a5ae88faec0dae709ce0866131f26d574960`; test `e71a2e3a89fcf9d17aaf664bb4d63c810971a47b` preceded production `2da259accc2a912b98844fb79ab1b0fb9dfc0d96`.

## Where the jump came from

The 125% presenter in `src/ui/bound.ts` reached a first-hand-only ordinary projection. The spent second hand therefore drew the stock list and pane during entrance. The real route in `src/app/hand-clerestory-route.ts` remembers an eligible opening before the input gate, can retain but not start that offer at equality, and needs rest before it can install the fitted table. A different layout appeared on that transition.

Only the 125% call now passes its existing flashing word. In `src/ui/lay-transept125.ts`, the live entrance verifies the held source, current lesson geometry and physical window, earned state, moment, spent pair and existing offer boundary. It shares the second deal's lane calculation, inset publication check and table, reserving inspections without showing them. Native travel, hand parts, paint depths and XP light read the existing schedule. Only travel is rounded. The clock yields to the heading; its level rolls within the pill. A full-light cover uses composition's covered-control rule without deadening the ink. It is not in the resting layout.

No input, schedule, gate, submission, lesson credit, data set or stored ride change. No changes to other text sizes, first deal selection, ordinary rest, inspection ownership or app route. UI3-1 and UI17-1 were consulted as references, not rendered evidence.

## What crossed the gate

Fresh save, seed 20261202, touch ride, Knight's Lance tap, then Level 3 hand 2 operation 1: Censer, Iron Bulwark, Longbow. These are observations, not new selector constants. Each trace covered every locked step from gate tick 890 through equality at 910 and the first rest at 911. The first hand had taught both lines; neither repeated.

Before the fix, the first picture already exposed “Evolves with Troll's Heart” in the pane at x1191. The last locked list was at x177, with Holy, Steel and Frost also disclosed; all 12 slots but no XP track. In all four native cases the last locked card and tool footprints now match the first rest, including hit rectangles and order. Locked controls are not enabled; the core refuses a rest on them. Positions below are composed device pixels, top left.

| Native 2556×1179, DPR3 | Steps | Flashing as played | Visible gold steps | Last locked and first rest card x; common y |
| --- | ---: | --- | --- | --- |
| Uncut, full | 48 | on | 1–7 | 348, 984, 1620; 391.5 |
| Uncut, reduced motion | 24 | off | 0–7 | 348, 984, 1620; 391.5 |
| Reference insets, full | 48 | reduced | 0–7 | 207, 930, 1653; 391.5 |
| Reference insets, reduced motion | 24 | reduced from on | 0–7 | 207, 930, 1653; 391.5 |

All three cards rose in full motion; none moved during the calm fade. The new test checks scheduled light, header, clock, XP, carried Lance, slots, counts, names, effects, tags, EVO, pips, hidden facts and subsequent real long presses. The existing whole files also cover tool and card reads, release, spending, cold and unsubmitted boundaries, and different paint cadences. The ordinary control is diagnostic only.

### Separate ordinary handoff

At 852×393 DPR1, full and calm, the list persists into first rest: x59 at y82, 189, 296 and pane x397 y82. Partner text is already visible at opening; the extra elements and partner remain at rest, with 12 slots and no XP track. Both complete ordinary trace lines were byte-identical before and after (combined SHA256 `63a5282ccc7f69641fb30141cd45d986bf5af7a8c45e30d4a6129bdc02b13897`). This is not a pass criterion for the list. The ordinary 125% owner needs a separate second-hand design: `ordinaryTransept125` still accepts only the first hand for DPR1 rest. `transeptDeal` asks `transeptWindow` in `src/ui/lay-transept.ts`, whose `transept125Window` check requires native scale 3. Do not extend that grant to DPR1 as a side effect of matching the entrance.

## Verification

Private Node 20.20.2, npm 10.8.2, Vitest 5.1.2. From the sparse checkout, U denotes the fresh private parent directory. Commands below show the actual file order. No compiler, game build, browser, capture, full suite, startup or visual grade here. The real browser sheet, type check and integration remain separate.

```sh
"$U/tool/bin/node" "$U/tool/lib/node_modules/npm/bin/npm-cli.js" ci --ignore-scripts --no-audit --no-fund --no-update-notifier

timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-trio-10012.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/red.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"

timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-trio-10012.test.ts tests/ui/landscape-second-9958.test.ts \
  tests/ui/landscape-pair-9959.test.ts tests/app/hand-transept-second.test.ts \
  tests/app/hand-transept-pair.test.ts tests/ui/landscape-arrival-9940.test.ts \
  tests/ui/landscape-demand-9906.test.ts tests/app/hand-sideways-large.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/green.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED, Dec 26 UTC 01:08:13.970–01:08:24.917, exit 1. Two ordinary passes, four fitted assertion failures only at line 279, “locked trio differs from earned lanes”. Each trace reported 19 issue categories including disclosure, missing XP and unlock jump. JSON SHA256 `cf02df47038f751ac8bc2238249ca7168de85bd213a80f4a23d5f49cbe69241f`.
- GREEN, 01:10:07.903–01:11:03.238, exit 0. All 52 tests passed across eight files (6, 6, 6, 7, 5, 6, 3, 13 in command order). Empty stderr, no fitted diagnostic spans. JSON SHA256 `8ee637c4d8694a7c78daae64dd6e00165c8076515eca1090a824934bf4a910cd`.
- No retries, skips, todos, marked failures or snapshots. The same test bytes ran on both sides. Static review used the installed syntax parser, checked the additional body release glob separately, and found no new value cycle. The data manifest's 51 non-provenance files matched. Logs, cache checks, resource and exit records remain private.
