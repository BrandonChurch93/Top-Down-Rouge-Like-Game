# One New per armed PC card

On trial `560ccb70498edcdc46aa4d414195db820fc0be62`, the first Level 2 hand at 960×540, DPR 1 and 150% text carried both the rim badge and the rank line saying New. This happened with Hold help (E2.01h) and Banish help (E2.02). A separate card reading is entitled to its own New. Counting words over the entire page would miss that distinction.

## Scope

Arming either tool takes the opening hand out of its ordinary fitted presentation. The stock binder retires the duplicate at reference scale, not at the half-scale PC block. In `src/ui/binders/g2/hand-guild.ts`, the desktop pass now checks the first settled deal, op 1, on the matching loaded armed layout for a full, downscaled, non-touch PC block at 150%, DPR 1. It hides only the matching rank words on a new, unheld, non-loan card when one visible fitted New badge crosses that card’s upper rim. Other readings keep their own lines. No new module edge was needed.

No edits to shared binders, lessons, phone or tablet layouts, pictures, controls, text, gameplay, animation, timers, data set or stored rides. The added test uses the real core, binding and composition. It focuses and activates the tool controls directly, not through a browser pointer. It compares controls and all other composed items with a separate stock bind and compares the armed layout with only the redundant lines hidden.

## Native checks

- RED (2026-12-25 UTC 21:20:30.069–21:20:38.894, 8.825 s, exit 1): two failures of four. Both tool cases at `tests/ui/pc-tool-new-9534.test.ts:94:52` measured [2, 2, 2] instead of [1, 1, 1] for Knight’s Lance, Blight Curse and Troll’s Heart. Both controls passed.
- GREEN (21:22:06.230–21:22:44.228, 37.997 s, exit 0): both measured [1, 1, 1]. All 59 tests passed in eight files: focused 4, Balcony 6, Tympanum 6, Guild 6, Portico 7, Portal 7, Quay 13 and Sconce 10. Neither run skipped tests, had todos, marks or snapshots.
- Controls exercise tool help, focus, cancellation, ordinary detail, unchanged charges and deal at 100/125/150%, plus a Greatsword rank change and a paid Hold at 150%. The duplicate-count check targets 150% only.

Commands from the checkout, with `U` denoting the fresh private parent directory, separate offline homes and caches per run, Node 20.20.2 and Vitest 5.1.2:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-tool-new-9534.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/red.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run tests/ui/pc-tool-new-9534.test.ts tests/ui/hand-balcony-stage.test.ts tests/ui/hand-tympanum-stage.test.ts tests/ui/hand-guild-stage.test.ts tests/ui/hand-portico-stage.test.ts tests/ui/hand-portal-stage.test.ts tests/ui/hand-quay-stage.test.ts tests/ui/hand-sconce-stage.test.ts --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$U/green.json" --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

The counts measure composed visible text, not pixels. The real browser sheet, including the exact mouse route and caption timing, remains due separately. This branch did not run a game build, browser, compiler or full suite.
