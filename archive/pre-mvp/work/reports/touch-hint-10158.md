# Reading the second hand at Text 125

After the first hand printed both lessons, the ordinary touch deal had no reminder. The spent lane returned the measured reminder only for reference insets. On an uncut unit-density phone it balanced the level pill against the card tags instead. The omission reproduced without a browser or a cleanup step.

The change in `src/ui/lay-transept125.ts` lets the already-qualified unit-density deal use `spentHint` too. It measures the existing `run.card.hint_read_all` string and its backing, keeps the tags below the equipment and follows the tools' light. A held reading replaces the reminder without changing the contact geometry. There is no new inset, lesson, admission rule or input clock. The uncut dense route and the existing inset case retain their previous branches.

## What the submitted pages showed

The new test uses an unnamed 852 × 393 touch window, device scale 1, zero insets, Text 125, a fresh in-memory ride and the ordinary presenter. It takes Knight's Lance, then earns the three new offers at level 3, hand 2, operation 1: Censer, Iron Bulwark and Longbow. It follows each entrance step, equality, rest, and the press, reading and lift of all three cards and four tools. It checks the real first pair of lessons separately. A centre-crossing backing sized to the measured line and padding must precede and contain that line. A tall inspection panel in a side gutter does not count, even with identical paint.

| Motion | Entrance steps | Equality step (zero-based) | Missing text and backing before | Missing after |
| --- | ---: | ---: | ---: | ---: |
| Full | 48 | 47 | 20 | 0 |
| Reduced | 24 | 23 | 33 | 0 |

Before the fix, both cases reached the final missing-reminder assertion at `tests/ui/touch-hint-10158.test.ts:263`. Both layers were absent from steps 43–47 or 6–23 respectively, at rest, and before and after each of seven readings. Neither the actual lesson nor the readings had a stray reminder.

After the fix, both resting pages placed the backing at (256.5, 89.706875), size 339 × 21.25 px. The pill-to-ink and card-to-count gaps were both 9 px; the top and bottom margins were both 24 px. The reminder cleared the equipment and tags. Inspected facts stayed with their owners; the XP bar, twelve slots, equipped lance, charges, pick history and first-ride record survived the holds and lifts.

## Verification

Base `c795c82200b6dfed72becdbc135cbe999cf6958b`. Test-only commit `6097c523c36f584d55ce88e46a6c123b56ec9345`; layout-only commit `6f8856e685606fe2161f8fb40a98979a9ca8e78e`. The test did not change between runs. A private static check initially mistook a wildcard directory for a release file. The corrected check compared physical matches with the full Git tree before any test; the post-change graph was unchanged.

One invocation per stage, from the checkout, Node 20.20.2 and Vitest 5.1.2. Here `U` denotes the private absolute parent of the checkout and `stage` was RED then GREEN, with fresh offline homes and temporary directories.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$U/tool/bin/node" node_modules/.bin/vitest run \
  tests/ui/touch-hint-10158.test.ts tests/ui/level-trio-10112.test.ts \
  tests/ui/level-row-10111.test.ts tests/ui/landscape-trio-10012.test.ts \
  tests/ui/landscape-pair-9959.test.ts tests/app/hand-transept125-geometry.test.ts \
  tests/app/hand-transept-pair.test.ts tests/ui/landscape-arrival-9940.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$U/$stage.json" \
  --reporter="$U/repo/tools/lib/as-marked-reporter.mjs"
```

- RED: exit 1, 49.31 s. Seven control files passed all 33 cases. Only the two new assertions failed.
- GREEN: exit 0, 49.14 s. Eight files, all 35 passed, empty stderr.
- Both runs: zero skipped, pending, todo, marked or unreported cases; no snapshots. The two JSON reports and stock cache agreed on the file set and outcomes.

These are composed-page and simulated contact checks, not a physical display measurement. The separate browser sheet, startup and full suite remain with integration. No gameplay, settings, generated layout, data set or stored ride changed.
