# O3099 · Locked level focus on the Land view

Dec 22, 2026. Screens app input, Phase 2. Base: `trial/phase2-2851` at
`96a386175abec10a43da7027638d7d8aea0a8b07`. Scope: a press on a locked
level stays on that seal when keys or a controller take over (kit addendum
055, rule 9; `game-plan/SCREENS-menus.md`, lines 581 and 587).

## What changed

The pointer picked the level but left keyboard focus on an earlier control.
The page calls `Focus.press` before the action and `Focus.sees` while the
pointer leads. The page passes no controls while waiting for a picture
(`src/app/game.ts`, lines 542, 2027 and 2047). Remembering a new focus only
when the screen first opens would miss a press within that same screen.

`src/app/inputs/intents.ts` now remembers the Land press until the first
nonempty focus reading or a change of screen. A later press replaces it.
The read uses that ID only on the Land view in `level_locked`, and only if
the live control with that ID is marked picked. The binder marks the
selected seal, not the Back or Start button (`src/ui/binders/land_view.ts`,
lines 274 and 731–735). No parsing of an ID or second unlock calculation.
An empty reading does not spend the handoff. A nonempty reading spends it
even if the ID is invalid, disabled or no longer picked. A later movement
therefore stays the player's. The controller-loss, refused-land and opener
returns retain priority. No change to the selection action, initial focus,
Confirm, Start, Back, pointer routing, layout, save or ride code.

In `tests/app/locked-seal-focus.test.ts` the four OWED 3 cases now run as
ordinary tests. The original titles, inputs and assertions remain. After
the original assertion, each case now also moves by keys to the first
locked seal, presses the last locked seal by pointer, waits with no controls,
then sends the shared key/pad Confirm intent. It checks the selected level
and focus, steps away, waits again and checks that the move holds. Only the
O3099 row was removed from `tests/tools/skips.list.ts`.

## Measured on the real core and composed controls

The stock Vitest runs used Node 20.20.2, one worker, no file parallelism,
no filesystem module cache, the default and JSON reporters and the project's
as-marked reporter. The pinned install issued the Vitest 5.1.2 engine
advisory. The same test blob `435b8a6b9c97e3f805497f592fd7c708e9545b14`
and ordered 20 titles were used before and after the production edit.

| Run | Files and result | Direct / adopted exits |
| --- | --- | --- |
| Red2, before fix | Locked seal focus: 16 passed, 4 failed, all OWED 3 at line 198 | 1 / 0, 0 |
| Green2, after fix | Locked seal focus: 20 passed, 2 suites | 0 / 0, 0 |
| Adjacent, after fix | Land seal picked 16, land seal Confirm starts 13, land gate 33: all 62 passed, 12 suites | 0 / 0, 0 |

Red2 showed the same 12 differences per window: wide, iPad, phone upright
and phone sideways. With the pointer or the keys leading into Land, after
0, 1 or 5 wins, the keys got seal 1 instead of the first locked seal
(2, 3 or 7 respectively) or seal 10. The additional same-moment sequence
came after the failing assertion, so it was reached on green, not on red.
All three credited runs had no skipped, pending, todo or as-marked passes,
no snapshots and no other failures. The gate tests use in-memory stores.

Native JSON SHA-256, in table order:

- `d266eeeffe65778c692131eb9fe41a185336278411e09afee401a8dc3ef440b9`
- `94d3133fda08c3bf3af047170e337e7b41bfadd0343f69d8f56bb9bfa317a082`
- `47c5d598044ba44351fecc567e0e7aacc5044fc846d7e5194c86e1c7dbb6511a`

## Limits

An earlier red launch is not counted: its supervisor stopped on the
temporary directory's transient extra link and did not prove exit status
or a full event trace. A later passive census found no tracked live
processes but cannot restore that history. Red2 was a separately authorized
run after repairing the guard. Its cache timestamps were verified offline
after correcting the private reader's field range, without rerunning it.
The first green preflight stopped before a test launch on a private output
path comparison. Green2 used a fresh directory. The credited runs each had
one scratch directory creation and removal, complete exit accounting and
unchanged source and index across the run.

These are targeted Node results, not a browser, hardware controller, touch
device, build, typecheck or full-suite result. The page's calls are modeled
in the test, not driven on a live page.
