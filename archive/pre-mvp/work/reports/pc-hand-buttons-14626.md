# Level Up mouse buttons · 14626

**BLOCKED for landing.** The new regression group passes, but four controller-loss cases failed in a source-extraction harness. This is a staging result, not clearance to merge.

## What changed

On 14542 (`9e6fff4df5247031aac6a42546fbf2602c241a3b`), only the left mouse button entered the card-release path. Other buttons fell through to the ordinary press action. A middle or right press could therefore start a choice before the player had released anything, contrary to `kit/addenda/037-level-up-is-a-moment.md` lines 112 and 136. The same route operated tools.

- `tests/app/pc-hand-buttons-14626.test.ts` (RED `85f4fa73`): earn the first hand through the real app loop at 960×540, DPR 2, computer 125%. Dispatch canvas down and window move/up against enabled submitted controls. Only the display, browser and world-loading boundaries are substitutes; the listeners, core, simulation and replay run.
- `src/app/game.ts` (fix `27f742e5`): after pointer tracking and controller-loss handling, return before acting on a hit for nonleft mouse buttons on Level Up or its Banish prompt. The latter is a separate screen where a charge can be spent. Do not reinterpret right as Back, suppress the context menu, or filter other menus. Primary tools still act on down. Card picks still require a matching release in the same deal. No changes to timing, keyboard, preview, touch, pen, data, replay code or fixtures.
- `work/reports/pc-hand-buttons-14626.md`: this record.

The guard deliberately leaves device changes and movement alone. A nonleft up on an armed pick cannot promote it: the existing release path retires the pick before checking for a left up. That chord observation is from code inspection, not a separate browser test.

## Evidence

Node 20.20.2, npm 10.8.2, locked install (expected Vitest engine warning). Stock Vitest, one worker, no file parallelism or filesystem module cache, default, JSON and as-marked reporters. No retries, skips, todo, marked failures or timeouts.

- RED: one file, 11/11 failed on nonleft down, exit 1, 22.93 s. Each button/mask pair (1/4, 2/2, 3/8, 4/16) on Blight Curse changed rest to choice. Middle also spent Hold and Reroll (1 to 0), asked for Banish, canceled its prompt, opened both tool modes and started Skip. JSON SHA256 `723270729b5a9c3bb1fa79329cd0e156c665f4b36cab63d2745302f977938dbf`.
- GREEN: same file and titles, 11/11 passed, exit 0, 25.52 s. No action on down, held move or lift; fresh left still selects on release, including Hold and Banish. Left Reroll, Skip and Banish confirmation still act on press. JSON SHA256 `c1b42552c2892efe513e3ea696739ba98b17ea67b504d4279e7972261a096a82`.
- Neighbors: 49/53 passed, exit 1, 83.58 s. Passing files under `tests/app/`: `pc-hover-14542` (11), `pc-repeat-entry-14442` (4), `hand-back` (8), `supplies-hand-dim-tools-take-no-press` (16), `aim-cancel-inside-13796` (10, including crossed and canceled presses). JSON SHA256 `5cd5fcd5db475ab291d6d9d7ae0bcab2943603b008ee0ffd75da8bf223092318`.
- Plan values check: exit 0, 336 bytes, SHA256 `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725`. TypeScript `--noEmit --singleThreaded`: exit 0, 34.20 s, both streams empty.

## Remaining blocker

All four cases in `tests/app/controller-lost-click-11901.test.ts` (bare field or Resume, read first or travel first) failed with `ReferenceError: previewMove is not defined`. The stack reaches the generated listener at line 92 via `onPointerMove`, move at 126 and the initial move at 154, before the tested dismissal press.

Lines 64–65 extract through `steerAll`, then resume at `caught` through `onPointerUp`. On 14542 that omits the definition of `previewMove` at game.ts:3312 but includes its call at 3875. The four-line change at 3699 in `onPointerDown` did not introduce either. This is static attribution, not a second run on the parent. A separate RED and repair are needed. No harness was changed or rerun. No full suite, built browser, physical mouse or visual verification is claimed here.
