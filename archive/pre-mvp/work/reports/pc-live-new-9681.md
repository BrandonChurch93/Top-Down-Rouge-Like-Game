# One New per resting computer card

Base 50f2f9b68341a947cafe3979d35a9ef6878a0965. Test b746e7ec79ecc23e5fbc68a6a9f6ecad9e8ec5f8; cure 207f932a48abf914cdca113da2abfd790e36fe66. This is a composition check, not a browser or rendered-picture decision.

## What repeated

The binder built both the rim tag and a rank line saying New. Its computer check admitted only the reference rectangle on the first hand. A smaller full block drew both, even after Banish was cancelled: the question already had its own correction, but the ordinary hand was bound afresh. The separate focused reading is not a second label on the face.

In src/ui/binders/level_up.ts, firstComputerCaption now lets a smaller full computer block use the existing fittedNewCaptions after binding and detail placement. It checks the actual safe rectangle as well as the design bounds. Only the matching plain rank line on that same new card is hidden. The source form must be the resident one. No change to how tags, pips, card size, text, controls or lessons are made. See kit/addenda/037-level-up-is-a-moment.md rule 4, kit/04-LOOK.md and approved UI3-1 and UI17-1.

The extension requires live non-touch DPR 1, keys vocabulary (including Mouse Face), a single gated and stationary original deal, no question or open detail, and a whole resting row. It covers ordinary first-hand pick, Hold and Banish and second-hand pick. The largest setting keeps its existing fitted presentation. The reference path, moving hands, paid redraws, separate prompt handling, controller and touch paths have no new treatment. Held, Found and actual upgrades do not qualify as repeated New. No change to inputs, simulation, timing, stored rides or data set; checked dataset hash 0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a.

## Counts

The test uses a fresh real core, seed 20261202, 960 by 540 at DPR 1. The mouse moves to (173,320) on the field and aims through the pointer and facing rules. No injected XP. Re-hit the composed controls without a further move. Count positive-alpha New text intersecting a drawn card or in that control's overhang, never by a whole-page text count. The first offers were Knight's Lance, Blight Curse and Troll's Heart. Taking Lance led to Censer, Iron Bulwark and Longbow.

| Check | Before, per face | After, per face |
| --- | --- | --- |
| First hand 100% and 125%, each at rest, parked, Hold on/off, Banish on/off, back from Cancel | 2, 2, 2 | 1, 1, 1 |
| Second hand 100%, rest and parked re-hit | 2, 2, 2 | 1, 1, 1 |
| First hand 150%, parked mouse with separate reading | 1, 1, 1 | 1, 1, 1 |

All 51 drawn face rectangles and retained tag text rectangles matched between the two logs. For example the first resting 100% face was (127.25,197,228.5,210.5); the retained label was (198.875,190,50,18), the removed line (195.75,250.75,151.25,14.5). At 150% the page still had four New texts, only three on cards. The ordinary comparisons use a detached form as a control for the rest of the binding. Cancel preserved the hand, charges, build, rider, tick and enemies. A real Greatsword upgrade and a 980 by 540 non-full block were controls.

## Execution

From the private checkout, U denotes the private parent. Stock Node 20.20.2, npm 10.8.2 ci --ignore-scripts --no-audit --no-fund --no-update-notifier, Vitest 5.1.2 (npm engine warning). Separate private environments, offline for tests. Static parser checks before both runs found the same dependency edges and five existing cyclic components. Each test file was run whole.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-live-new-9681.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/red.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-live-new-9681.test.ts tests/ui/pc-tool-new-9534.test.ts tests/ui/banish-prompt-new-9615.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/green.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED, Dec 25 2026 22:33:34–22:33:43 UTC, 8.946 s, exit 1. Two controls passed; only the 100/125 first-hand assertions at line 180 and the 100 second-hand assertion at line 193 failed, on the counts above. The first postflight helper itself stopped because it expected results.json alone. It found the additional stock CACHEDIR.TAG. The refusal was retained; after authorization a postflight-only check verified the exact 178-byte tag against the installed Vitest writer (cli-api.9v9AxcPO.js:5986,5999,6717), ownership, permissions, original logs, seals and results. No RED rerun.
- GREEN, 22:36:08–22:36:24 UTC, 16.561 s, exit 0. All 14 tests in three files passed: five new, four 9534, five 9615. Empty stderr. Both runs had no pending, skipped, todo, marked or unreported cases, no snapshots, and matched version 1 results caches. JSON SHA256: RED 775107c42e3652a98c05e230781692db1eab7773900f705a27e5339f56ecff16; GREEN ebb8c304bf413ea1ad21f3ba3a1d3dd47d314beee76a023bfae4446daccbcb56.

This checks modeled binding, projection and composition, not DOM delivery, a submitted rendering, real pixels, loading or GPU output. The second-hand measurement is at 100% only. The full suite and a real browser sheet with the parked cursor, focus, tool transitions and Cancel remain separate checks. No build, compiler, deployment or judgement here.
