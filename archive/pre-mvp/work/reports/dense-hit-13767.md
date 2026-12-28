# Y13767 — keep the submitted dense second hand under the first mouse click

Base: 3222d457783495a40f46f15c8c4177f73c93eb40. This is a local trial result, not a release or browser measurement.

## Failure and contract

LR493(3) keeps tools stationary. Addendum 037 lines 75, 110–112 and 136 keeps tool presses immediate, but a card needs both ends of the gesture on the same card after the guard. Addendum 065 keeps facing separate from click ownership.

In the real clock app with graphics boundaries replaced, use a fresh save, fine pointer, 960×540 CSS, DPR2, 1920×1080 backing, no insets and 150% text. Enter by keyboard, wait for the earned first hand to stand, press Digit2 for one frame and release. After Blight Curse reaches the HUD, let the earned second hand finish its entrance. At simulation 1331, gate 1374, send primary left down, one frame and same-point up without a prior mouse move.

Before the patch, the device switch preceded synchronous control lookup. Only the keyboard path kept Guild's second-hand layout. The lookup used an unseen ordinary hand, not the one that had just rendered. Of 30 unique 150% points, 18 produced the wrong outcome:

- CSS (173,178), (173,311), (85,465) and (139,465) had no submitted card or tool. Down focused card 0; release yielded pick 0 at gate 1375 and granted Thunder Bell rank 1. The first card hit box in backing pixels was [48,357.366,594.5,262] before the switch and [48,306.5,594.5,624.5] on the mouse layout.
- Blank y=500 at x=398 spent Reroll (1 to 0, operation 2) and x=562 started Skip on down at gate 1374. At x=453 and 507 the app armed Hold and Banish without spending.
- The four displayed tool centers and six interior points on Reroll and Hold were dropped. The 125% comparison used a different layout and passed all 24 points.

## Change

In `src/app/hand-portico.ts`, identify successful Guild rest geometry and allow its continuation under an actual pointer. In `src/app/game.ts`, record the returned visible submission, keep the matching rest through focus and refresh, and check current and submitted owners at both ends of a card press and at tool down. A retained pick is bound to the live hand, screen/deal, mode, layout, turn, surface and backing dimensions. Interruption retires the gesture. The existing departure layout and layer use the actual motion settings. No synthetic keyboard device, new lesson receipt, coordinate table, payment, timing, save or simulation change.

## Checks

Pinned Node 20.20.2, T sparse checkout. Plan-values matched; TypeScript 7.0.2 `--noEmit --singleThreaded` passed with empty streams. Each stock group ran once, one worker, no file parallelism or FS module cache, default, JSON and as-marked reporters. All exited 0 with empty stderr and no marked, skipped or todo cases. Counts below are native tests, not individual expect calls. Names omit `tests/app/` and `.test.ts`.

- Dense (1 file, 2 tests, 121 s): dense-hit-13762 (2), byte-identical to the failing regression.
- Related (9 files, 63 tests, 32 s): controller-lost-early-11843 (2), controller-lost-lift-11916 (7), controller-lost-click-11901 (4), controller-lost-free-mouse (31), controller-lost-mouse-cancel-12002 (10), hand-tool-values (2), hand-whole-choice-press (2), pc-large-first-lesson-11846 (1), hand-blur-2553 (4).
- Integrated (23 files, 64 tests, 269 s): entrance-heading-13453 (2), entrance-large-13477 (1), face-card-release-13584 (6), face-edge-13556 (3), landscape-bow-13459 (1), landscape-fit-13594 (20), landscape-ink-13367 (1), landscape-pick-13151 (1), landscape-return-pick-13243 (1), landscape-shield-13419 (1), landscape-wide-13561 (4), mouse-first-click-13585 (2), pc-125-mouse-13704 (6), pc-dense-hand-13707 (1), pc-flash-calm-13487 (2), pc-large-layer-13458 (1), pc-mouse-flight-13530 (1), pc-pick-layers-13392 (1), pc-return-calm-13402 (1), pc-return-large-13355 (1), pc-return-large-calm-13420 (1), sideways-entry-13602 (2), sideways-thumbs-13700 (4).

Full-motion direct matrix: 24 unique fresh rides per size, background, seven centers, paired inner/outer top and bottom of card 0, paired inner/outer top, bottom and right of Reroll and Hold. Replay, gear, charges and tool modes matched. At 150% all four erroneous card grants disappeared. Shown tool centers at y=488 and x=85,139,821,875 worked. All five granted 150% picks had the selected item's opaque step-23 image and first HUD image at [182,132,60,60]. The bare landing preserved all seven drawn and hit rectangles. Thus dynamically added mouse centers coincided with shown centers: the former y=500 points were not directly repeated on green. Reduced motion was covered separately on keyboard, not by the dense mouse pair. No physical input, browser visibility or frame-rate claim.
