# Hand 10247: rank on the held first card

MEASURED on 26 Dec 2026 UTC, from trial/phase2-10201 at `716ceee3f515ce17f67243f975708f0fb2a632c5`. The first touch deal on the uncut 852 × 393 sideways phone at 100% text, device scale 1, did fit. Holding Knight’s Lance left only three instances of “New”: its rim tag and the other two rim tags. The missing fourth word was the rank of the inspected card.

## Why two reds

The first drawing in this case submits the entrance before the gate. The unit route in `src/app/hand-clerestory-route.ts` can carry that drawing to the fitted rest. The old blanket expectation that the row was not fitted prevented the same test from reaching its existing check for the rank on a hold.

Test commit `5d1f57543e27142fbd79166216fdf80d508888af` changes only that expectation and adds positive checks for this row. The other six parameter rows still require the unfitted result at that point. The three targets must be centered as a group, equal and equally spaced with positive gaps, inside the safe area, each hit box identical to the drawing and at least 48 points on each side. At rest there is no active detail, no private card copy and no tool help. The existing checks for rim tags, pips, hold, release, tools and pick remain.

## What changed on glass

Source commit `8bc786fe88be23844bc67e0f0a708f0bb02a021c` inserts the captured face’s localized `rankWord` just after the name in the inspection field list in `src/ui/lay-transept.ts`. It is conditional on `unit`, not on a literal item or a spelling. This path already requires a first-deal new item and excludes keyed and inset routes. No rim art, tag, card, title, caption, control or focus geometry changed.

The existing inspection routine measures the full list for all three cards and all four tool sheets before offering the row. It checks the actual line breaks and widths twice, keeps the 11-point text floor and the spacing for snapped stems and tails, and rejects a sheet taller than its available wing. Only the held target’s sheet is added, after the contact and target checks. The rest of the page does not depend on the new field. A successful fitted rest therefore also exercises the fit checks, not a screenshot judgment.

STATED basis: `kit/addenda/037-level-up-is-a-moment.md`, rules 2, 4 and 8, and `game-plan/GAME-PLAN-text.md` lines 141 and 146 distinguish the badge from the rank even though both read “New”. The row, margins, instrument paint, focus and HUD keep the decisions of 038, 044, 055, 057 and 059; the steering rules of 064 and 065 do not change. Look references viewed: UI3-1 for the painted choices and UI17-1 for the kit, with `kit/04-LOOK.md`. No painted text was copied.

## Native evidence

MEASURED once per state with the same four files, 26 named cases, no skipped, pending, todo, marked, unreported or snapshot cases. All times are UTC on 26 Dec; durations below are the runner’s own. The timeout wrapper returned 1 on each specified red and 0 on green. The two adopted children in each test stage exited 0. The output, JSON, marks, stock result cache, input and dependency seals and quiet drains were checked after each run.

| Start | State | Result |
| --- | --- | --- |
| 03:22:14 | Original, 30.74 s | 25 passed, 1 failed. Only `ordinary sideways: one rim New 100/852/393/1/on` at `tests/app/hand-sideways-large.test.ts:636:23`: expected false, got true. |
| 03:23:09 | Test change alone, 30.49 s | 25 passed, 1 failed. Only the same case at `:674:78` (formerly `:652:78`): expected four “New” labels after the hold, got three. |
| 03:27:37 | Test and source, 30.92 s | 4 files and 26 cases passed. The held card now supplies the fourth label. |

The first-row entrance trace showed x = 116, 328, 540 at y = 137, each 196 × 166.5, gaps 16, within (16, 12, 820, 357). The hold kept the resting labels and control poses; lifting restored the row and original rim rectangles. Reroll help appeared on its hold. Neither release picked; the fresh tap alone picked position 0 and equipped the Lance. The first deal carries its teaching caption. The separate earned second-deal reminder cases reported no missing reminder through seven holds and lifts, at 48 and 24 steps. These are distinct checks.

Stock Node 20.20.2 and npm 10.8.2, clean private directories; the Vitest 5.1.2 engine warning was present. From the checkout, with NODE and NPM_CLI absolute paths to that runtime and REPORT a new absolute JSON path outside the checkout for each run:

```sh
"$NODE" "$NPM_CLI" ci --ignore-scripts --no-audit --no-fund --no-update-notifier
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run \
  tests/app/hand-sideways-large.test.ts tests/ui/open-row-10150.test.ts \
  tests/ui/landscape-arrival-9940.test.ts tests/ui/touch-hint-10158.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$REPORT" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

The install ran once. The offline test stages used one thread each for Rayon, Tokio workers and Rolldown, two for the UV pool and two malloc arenas. Static inspection found no new value-import cycle or activated project evidence writer. The data set remained `0b511210bc4c021f6b069749c3f6e4e5be0a366255f32267ab5f7ac1630ef53a`. No rule, input, gate, timer, saved state or stored ride changed.

## Git supervision and limits

MEASURED: the first Git stage (03:24:23–03:25:05) failed after the test commit, before any push. All 26 direct commands exited 0. Following the index read one adopted child outlasted the 8-second drain; the guard stopped that verified child (signal 9, recorded −9), the other 51 adopted exits were 0, and the process tree drained. This was not a test failure. The failed stage remains recorded.

A separately authorized recovery (03:25:53–03:27:17, 84.291 s) rechecked the existing commit, parent, trailer, full tree and index, controls, exact text delta, source, dependencies, both red records and remote pins before publishing that commit. No add, commit or test was repeated. The Git-only drain allowance was 60 seconds per command; all 30 direct and 60 adopted exits were 0, the longest observed interval from direct exit to adopted reap about 31.36 seconds. The source push then completed with all 50 direct and 100 adopted exits 0.

UNKNOWN here: compiler and full-suite results, real browser composition, clipping and actual touch feel. The browser sheet, including the held panel and lift, remains separate. This report makes no visual approval or release claim.
