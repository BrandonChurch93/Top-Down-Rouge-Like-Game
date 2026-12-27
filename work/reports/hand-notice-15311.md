# Hand picture notice before paint

On `3e85cd4fb71f92946dab84038b599b0d774affac`, the game told the kit which item pictures were coming before it prepared the held card's rim. The single painter call then used `paintPage`. The stock hand-switch check expects the notice immediately before the call that shows the final picture.

## Change

In `src/app/game.ts`, `showScreen` keeps the composed or cross-faded frame in `submittedFrame`. After the existing hand preparation, it determines the painter-only `picture`, calls `kit.shows` once if supported, then calls `painter.show` on the next line. The kit copies the upcoming addresses when the switch is on. The press lookup reads the current controls; the feedback helper returns the original frame or copies the item list and changes one rim on the copy. Neither operation needs the kit's notice.

The held rim is feedback, not a choice. Submission, hit testing, stale and identity checks, caches, the flight source and the stored item list still use the underlying frame. Reversing the two local renames and moving the notice back in memory reproduced the original source byte for byte. No tests, game data, input rules, grants or stored replay files changed.

## Measured on 27 December 2026 UTC

Before editing, the stock run of `tests/ui/hand-switch.test.ts` passed six tests and failed only the notice clause at 57:63 (index −1, expected greater than zero). Exit 1 in 628 ms. The next adjacency assertion was not reached.

After editing, the plan-values check and single-threaded no-emit type check exited 0 in 51 ms and 30,858 ms respectively. One stock Vitest run passed all 51 cases across the eight files below in 82,438 ms, exit 0, empty stderr. File and assertion names matched the expected set; neither run had marked failures, skips or todos.

| Test file | Passed |
| --- | ---: |
| tests/ui/hand-switch.test.ts | 7 |
| tests/app/pc-press-feedback-14943.test.ts | 15 |
| tests/app/pc-native-hold-14731.test.ts | 3 |
| tests/app/pc-native-release-14775.test.ts | 9 |
| tests/app/pc-native-secondary-14797.test.ts | 2 |
| tests/app/pc-mouse-flight-13530.test.ts | 1 |
| tests/app/pc-empty-pick-13926.test.ts | 2 |
| tests/app/pc-switch-13778.test.ts | 12 |

These are source and app tests, not a full gate. No stored ride was run, and no browser, device or pixel observation was made.
