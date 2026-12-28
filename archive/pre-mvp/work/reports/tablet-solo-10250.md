# iPad opening deal: one New on the rim

On base `716ceee3f515ce17f67243f975708f0fb2a632c5`, the solo model expected the 125% opening hand to carry an extra New beside the pips. The live binder already removes that duplicate. Commit `f22919c677d5bf6aee3dab85957c19b6afa7c6df` changes only the expected opening-deal predicate and its comment in `tests/ui/hand-rack-solo-stage.test.ts`. The predicate still requires hand 1, operation 1.

## Why the two sizes agree

Addendum 037, rules 2, 4 and 6, puts New on the edge, leaves rank to the pips and detail on demand, and keeps the HUD rows rather than doubling them. The two New keys in `game-plan/GAME-PLAN-text.md:141–147` have distinct jobs. UI3-1 and UI17-1 set the visual reference; the tests do not render those pictures.

The test uses `windowOf('ipad')`: 2048 × 1536 device pixels, 1024 × 768 points at 2 pixels per point. Text sizes 100 and 125 do not resize the window. On the first unpaused, single earned hand, `firstCaptionHand` and `firstTabletCaption` in `src/ui/binders/level_up.ts` admit the resting three-card touch deal at both sizes. The non-100 guard requires operation 1 and touch, not a blanket refusal. The exact reference path also checks scale, density and safe rectangle.

`carriesCaptionForm` requires object identity with the loaded form for this mode, family and size. The independently read disk file is deeply equal but not that object. It must still bind and print both labels in separate safe boxes. For the held form, `fittedNewCaptions` checks matching words, one fitted tag crossing the rim, one plain interior rank, visible eligible new items and safe ink. It hides only the rank child. The comparison projects precisely those three omissions onto a copy of the independent baseline and checks the whole layout, controls and remaining items. It does not derive expected ink from the selected page.

## What ran

Private Node 20.20.2, npm 10.8.2, Vitest 5.1.2. Installation gave the Vitest engine warning; the stock Vite config imports the project's Node 20 compatibility module. No runner patch. From the checkout, with U the absolute private root, R its repo directory and S equal to S1 then S2, the commands were:

```sh
"$U/tool/bin/node" "$U/tool/lib/node_modules/npm/bin/npm-cli.js" ci --ignore-scripts --no-audit --no-fund --no-update-notifier
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/hand-rack-solo-stage.test.ts tests/ui/hand-rack-633-stage.test.ts \
  tests/ui/hand-rack-flow-stage.test.ts tests/ui/hand-rack-journey-stage.test.ts \
  tests/ui/hand-rack-modal-stage.test.ts --maxWorkers=1 --no-file-parallelism \
  --fsModuleCache=false --reporter=default --reporter=json \
  --outputFile.json="$U/$S.json" --reporter="$R/tools/lib/as-marked-reporter.mjs"
```

One install, one run per state, separate private homes and temporary directories. The five files contributed 2, 9, 2, 4 and 10 cases in command order. Native JSON and the marked-failure reporter agreed with the console; neither run had pending, skipped, todo, marked or snapshot cases.

| State | Exit | Native result | Runner time | JSON SHA-256 |
| --- | ---: | --- | ---: | --- |
| S1, stock | 1 | 26 passed, 1 failed | 29.50 s | `c8f7f684f6a2fec1cf913d2f8aba082e6080e38fb02407e428556f61aca78f32` |
| S2, test edit | 0 | 27 passed | 30.68 s | `291a6a0d099dba308ae613877af893c22a2c9efa022d1ef31dc32926ba61d583` |

S1 stopped the 125% solo journey at initial paint, line 369, in the stock-layout comparison at 291:27. The only diff was three received `hidden: true` flags on rank-word children. The 100% solo journey and all companion cases passed. S2 completed all 19 observations at each size.

## Submission and ink

The stock comparison occurs before crediting any mixed selector. The tablet hosts the opening receipt. On hover, pointer off, first tool down, return from Cancel and fresh tool down, 100% uses the margin and 125% uses ordinary ink. Both remain operation 1. Cancel spends nothing. Confirm spends the one Banish charge and replaces the middle card. Refill, pick down and queued choice use the margin at both sizes, not an extension of the stock opening exception. The next earned hand is ordinary and direct; it is not a first-hand receipt. The pick count reaches one, both lesson keys are recorded and the next hand opens at level three.

Each size had nine stable first-hand receipts with 12 native equipment slots staged and sent and no duplicate strip. Direct selector, prompt and swap observations are not receipts. Across those nine receipt phases plus the next hand, all 30 eligible card observations per size had exactly one clear badge, no later overlapping ink and no separate visible interior New. Opening badge boxes measured 128 × 48 pixels at 100% and 114 × 60 at 125%. Controls, positive-area overlaps, fit, opacity, whole stock items and the no-identity negative remain checked.

These are synchronous composition and submission models, not browser, GPU or visual proof. A real browser sheet remains separate. No production code, data set, stored rides, timings, controls, lessons or art changed.
