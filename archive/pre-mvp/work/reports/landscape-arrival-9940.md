# 052 · Level 3 arrives on its own three lanes

Text Size 150%, phone sideways, first ride by touch. On parent `fbaa474737cd9a8ebfd90abd960b4ca7e65be4c3`, taking the Lance and earning the next deal exposed the first card’s partner before the cards arrived. The last locked frame was still a list and detail pane. The first frame accepting a press was a row.

## Why the picture changed

The rest-only request in 9906 mirrors a real boundary. In `src/app/game.ts` around 1538–1541 and 1724–1726 the presenter keeps the stock hand as well as the ordinary picture. The phone route in `src/app/hand-clerestory-route.ts` waits for rest and the input gate before fitting a touch deal. It remembers the installed opening; it does not supply its layout. In `src/ui/bound.ts` the ordinary presenter asks for the 150% projection, but `ordinaryTransept150` admitted only the first entrance, and only at one pixel per point. The stock pane was what remained. Suppressing a line there would still leave a moving target at unlock.

The change in `src/ui/lay-transept150.ts` admits the second entrance to the same table that lays out the earned rest. At three pixels per point only that entrance gets the added route: uncut or the reference grid with the actual reference insets. The live lesson, exact held form, hand sequence, cards, Charges due, touch device, open index, absence of focus/detail and fit checks still apply. The existing table measures travel and places the paint, XP highlight, heading, level roll, cards and tools from the moment’s shares. No advance of rest, no fitted grant for the opening, no new interaction path. No tick, item string or measured rectangle from the trace was added to the selector.

Only the projection changed in production. No change to the data set, stored rides, simulation, lesson credit, input, timing, text, approved pictures, 100% or 125% paths. UI3-1 and UI17-1 are look references, not evidence of a rendered match.

## How the fault was caught

Test-only `c206e54913ff8f336ef2007189bfae1229bde37d` precedes fix `fceb2fb9731181ede1da9e7ecb33460aa8d2677c`. The new file’s Git blob is `0030ff890bc8f6411e7b99a179b498bd3e026606` in both. No earlier test changed.

Each case earns both hands in a fresh in-memory account. The test uses live core facts, bound stock callback, ordinary dressing and composition, the phone route where applicable, installation and frame submission with an identity render surface. It checks the resulting controls and visible items on every step, not just the destination layout. The second deal is Censer, Iron Bulwark, Longbow in that order.

- RED, Dec 26 UTC 00:14:29, 10.45 s runner time, exit 1. Six of six failed only at `tests/ui/landscape-arrival-9940.test.ts:244`, the collected frame differences. Every case showed “Evolves with Troll's Heart” from step 0 through the last locked frame. Holy, Steel and Frost began at 24, 29 and 34 respectively in full motion, all at 6 with reduced motion. The HUD and Charges checks differed throughout. Every case changed card geometry on unlock.
- GREEN, Dec 26 UTC 00:16:09, 37.24 s runner time, exit 0. All 37 passed in six files. Both runs matched every forecast assertion name and suite, zero skipped, pending, todo, marked or snapshot tests. The second run had empty stderr. No retries. The stock results cache was checked separately against file names, statuses, durations and run times.

## Measurements

Across 216 locked compositions (three windows × 48 full and 24 reduced steps), no diagnostic differences remained. In all six cases the last locked step (47 or 23) was at gate tick 910, equal to inputFrom, and the next rest at 911. The core rejected rests on visible cards and tools during entrance. At unlock all three cards were enabled. Their IDs, drawn rectangles and hit rectangles matched the last locked picture exactly.

Drawn rectangles in device pixels, rounded here to three decimals. The comparison itself uses the unrounded values.

| Window | Left edges, in order | Widths | Top | Height |
| --- | --- | --- | ---: | ---: |
| 852 × 393, DPR 1, uncut | 25 / 293.5 / 562 | 259 / 259 / 265 | 151.126 | 151.646 |
| 2556 × 1179, DPR 3, uncut | 75 / 880.5 / 1686 | 777 / 777 / 795 | 453.378 | 454.938 |
| 2556 × 1179, DPR 3, reference insets | 204 / 850.5 / 1692 | 619.5 / 814.5 / 660 | 519.75 | 394.250 |

The unchanged 9906 trace independently recorded no extra detail in any of the three full-motion entrances. Zero cards were visible through step 23, one at 24–28, two at 29–33, three at 34–47. Each card rose in its own lane. With reduced motion the row faded in place. The new test checked name and attack light against the scheduled shares, no text fitting on those labels, safe card bounds, EVO count, tool badge fade, twelve build slots, Lance art, XP track and Charges caption. It checked for unwanted element, partner and mount detail throughout. Holding Longbow after unlock revealed its element, partner and gain; lifting cleared the read. Focus on Censer could still reveal its partner. Picks stayed at the first Lance choice; build, charges, offers and seen lessons held through the reads.

One contiguous gold XP interval per case. Full motion on the ordinary window with Flashing on lit steps 1–7. Full motion uncut DPR 3 with reduced Flashing and inset DPR 3 with Flashing off lit 0–7. All reduced-motion cases lit 0–7: ordinary off, uncut on (effective reduced), inset reduced.

## Reproduction

Private Node 20.20.2, npm 10.8.2, Vitest 5.1.2. Install: `"$U/tool/bin/node" "$U/tool/lib/node_modules/npm/bin/npm-cli.js" ci --ignore-scripts --no-audit --no-fund --no-update-notifier`. Only the anticipated Vitest engine warning. The offline static import scan before each run returned the same 6,420 files, 6,265 reachable without type-only edges and no unresolved imports. No new dependency edge.

From the checkout, with U the private root and P the absolute checkout, the two separate runs used fresh private homes, temporary and XDG directories, npm caches, offline mode and single-thread limits for Rayon, Tokio and Rolldown. The shell notation below expands to the runner arguments used. Counts for GREEN, in argument order: 6, 3, 3, 5, 13, 7.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-arrival-9940.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$U/RED/result.json" \
  --reporter="$P/tools/lib/as-marked-reporter.mjs"

timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/landscape-arrival-9940.test.ts tests/ui/landscape-demand-9906.test.ts \
  tests/ui/landscape-entrance-9772.test.ts tests/ui/landscape-caption-9823.test.ts \
  tests/app/hand-sideways-large.test.ts tests/app/hand-transept-second.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$U/GREEN/result.json" \
  --reporter="$P/tools/lib/as-marked-reporter.mjs"
```

## Still owed

These measurements describe composed objects and core acceptance, not captured pixels or a browser event loop. The production browser sheet still needs the dark opening, first visible beats, motion and reduced fade, last lock, first unlock and held reads, with actual glyphs, clipping, effects and touch delivery checked at the three windows. No compiler, full suite, game build, device or browser run here. No claim about unmeasured configurations or visual approval.
