# Native landscape first hand: riding through the first draw

On 14946 (`1f8abad1d10310af74c616a9bdd27507c5298899`), a single active riding thumb counts as mixed input. That correctly blocks interaction, but also rejected the native entrance at its first draw. Lifting after that draw could not convert the installed ordinary entrance mid-rise. The three stacked rows, right title and missing rack/XP snapped to columns at rest. Idle entry and tests starting at rest missed this ordering.

## Scope

`game.ts` identifies one primary touch that actually landed on the live ride and owns the stick alone. A new contact, including one outside the canvas, cannot inherit that identity. A clean lift during entrance retains it for paint only. `hand-clerestory-route.ts` carries it from the installed HUD through the native passive first hand only, checking it on both sides of render. The existing single-input rule still governs rest and picks. No change to input commands, timing, layout assets, lesson submission or save rules.

## Measured on the app loop

Test-only base `7d2f9fba9444a294bb4a8b114f13e9977397a50d`: 2 failed (held through E0), 2 passed (lift one tick before H1). The earlier HUD-filtered harness missed steering during the teaching caption and is not evidence. The corrected cases start steering at T8 on that caption, 852×393 CSS, DPR 3, zero insets, 100% text, seed 20261202.

| Motion | H1 / gate | Lift before / after first draw | Previously missing rack and XP if held | Fresh Lance pick |
| --- | --- | --- | --- | --- |
| Full | 429 / 449 | 428 / 429 | E0–47 | 451 |
| Reduced | 456 / 476 | 455 / 456 | E0–23 | 478 |

All four now retain 12 field slots and one XP track. Terminal title, cue and card rectangles match rest; card centers are 214, 426 and 638 CSS pixels. Zero terminal actions, seven at rest. One first-card cue, no submitted pair or early pick. Only the fresh rest tap selects Lance once and records first-card in UI and save. The four entry and close records match the red run.

Nine additional reduced-motion controls: pen and an intervening outside contact remain ordinary; second touch, replacement, cancellation, mouse and key reject continuity on the next draw. A clean E1 lift retains columns. A thumb held into interactive rest still gets ordinary rows and its lift selects nothing. This last transition is deliberately outside the preview exception.

## Verification and limits

Plan check passed; full single-threaded TypeScript check passed with empty streams. One serial stock run: 47 passed, zero skipped, todo, marked failures or errors. Files under `tests/app`: landscape-ride-entry-15000 (13), hand-transept-route (4), landscape-opening-14897 (4), landscape-density-14886 (3), sideways-thumbs-13700 (4), stick-anew (16), hand-transept-key (3). Native JSON SHA-256: red `35f8938753c533542431ef9805ef54d8e343148206a70ea63a6c4274acbe55b6`; green `d15c4b5e6a7fc52a0ab6041e00f3d759f2f9525d731842908d700ae0e8fb1d9d`.

These are submitted composition and action checks with synthetic events and renderer boundaries, not browser pixels, hardware or a full-suite run. Interruption probes check early fallback, not every later mixed-input action. No claim for other windows or the appearance of a held-through-rest transition.
