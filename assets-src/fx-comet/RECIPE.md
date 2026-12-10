# Comet Flail, the comet on its chain: a cut of the fusion's own icon, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 11:03 AM MT (the machine's clock). NO TAKE was made for this folder: the ball, its wreath of flame and its tail are the fusion's own icon (game-plan/GAME-PLAN-catalogue.md l.204, the Comet Flail; the planning's picture WE-FU4-3, a WORKING PICK, NOT APPROVED), cut by script. The chain is the Spiked Flail's own (`assets-src/fx-flail/`), the fireball of each full circle the Fireball's own (`src/world/effects/weapons.ts`, `fireballOf`): nothing of either is in this folder.

## Why a cut and not a take

The icon shows the whole look the plan words (game-plan/BALANCE-weapons.md l.1137: "The ball is a burning comet, radius 0.5 L"; game-plan/SOUND.md l.353: "A burning ball 0.5 L wide circles the knight"): a spiked molten ball in a wreath of flame, on a chain, with a long tail of fire that bends about the handle. The rules lay a ball that turns about THE KNIGHT at the reach they give; so the tail is unrolled by the script and laid again by the painter along the ball's true circle. Code alone carries it; a take would be asked for only if the lead faults the tail as a still flame (said with the sheet).

## What is here

- `original/Rouge lite Game - Round 4 WE-FU4-3 - Clean - 1254x1254.png`: a byte copy of `assets-src/items/original/`'s file of the same name, sha256 `7272d401f39036be64d6a42933a484dba6c49583f80e6a459b6aefda50226bcc` (the item `comet_flail` of `assets-src/items/recipe.json`). Kept bytes, never written.
- `cut.py`: makes the pieces. Its head says each step. MEASURED by it (`pieces/index.json`): the ball's middle on the icon [1017.0, 487.1], THE PART'S RADIUS 228.62 px (the circle that hits: the smallest circle about the iron's black outline, the chain's side left out, so that the spikes' tips stand on it and the flame alone lies outside it); the stub of the ball's last link at -166.81 degrees, so the ball is turned until that stub points along -x (toward the knight).
- `pieces/ball.png` (714x714, the middle at [357, 357]): ALL the icon's paint inside the circle that hits: the molten ball, its seven spikes, the stub of its last link, and the flame that lies over it. Laid whole whatever the player's Effect brightness (iron, as the Flail's ball).
- `pieces/wreath.png` (the same frame and middle): the icon's flame OUTSIDE that circle, out to 1.55 radii, the tail's side left to the tail. Answers to Effect brightness.
- `pieces/tail-0.png` to `tail-7.png`: THE TAIL UNROLLED. The script fits a circle through the middle line of the icon's flame behind the ball, reads the flame along that line (6.321 radii long) and writes it STRAIGHT, cut into 8 pieces 0.6777 radii apart, each running 0.35 of a step over its neighbours with a soft end, so that the painter can lay them along any circle with no gap at the joins. +x of a piece is the way the ball goes, +y is inward (toward the knight).
- `pieces/index.json`: every measure above, the sha256 of each piece, and THE FLAME'S TWO COLOURS as measured on the icon: pale `0xfd9602`, ember `0xfa4501` (the sparks' colours; tests/world/effects/comet.test.ts sets them beside the three danger palettes).
- `part.json`: the part `fx-comet` for the pack `common` (packed by /root/sheets_builder alone), ten frames; `size`: 228.62 px stand for `f_comet_comet_radius_L` times 1.65 (`area_mult_cap`, read by name by the cut) = 0.825 L, THE LARGEST BALL THE RULES CAN LAY, with the closer cut `field_zoom_start`: no frame is ever drawn larger than its file.
- `comet_moments.py`, `comet_sheet.py`: the sheet of the game's own stills (their heads say what they prove); `proof/`: its leaves and measures.
- The code that lays them: `cometFlail` of `src/world/effects/comet.ts`; its tests: `tests/world/effects/comet.test.ts`.

## What the cut changes on the picture (said plainly)

- The picture comes clean, on nothing: its own alpha is the paint. The chain beyond the ball's last link and the handle are left out (the game lays the Flail's own chain).
- THE BALL AND THE WREATH ARE TURNED by 346.8 degrees about the ball's middle (resampled once) so that the last link points at the knight.
- THE TAIL IS RESAMPLED: unrolled from its bend about the icon's handle onto a straight line. No pixel is painted in; the colours are the icon's own.
- No letter, no number, no red of a danger palette (MEASURED on the two colours; BALANCE-weapons.md l.1212).

## PICKS of the cut and of the look

- PICK (`cut.py`; game-plan/BALANCE-weapons.md l.1137, "radius 0.5 L"): THE CIRCLE THAT HITS IS THE BALL WITH ITS SPIKES; the flame about it is outside the circle and hurts nothing. What is drawn solid is what hits.
- PICK (`cut.py`, the thresholds under `read` of `pieces/index.json`): what counts as flame (bright and saturated paint), as iron and as the chain's glint; none a number of the game.
- PICK (`src/world/effects/comet.ts`, `COMET`; BALANCE-weapons.md l.126: the Flail's ball turns clockwise): the tail lies BEHIND the ball on its own circle about the knight, about 86 degrees of it at the plan's chain and radius; each piece narrows and widens across by up to 16 percent once in 12 ticks, the pieces out of step; seven sparks of the two colours are shed behind and flung outward. All by the tick of the rules.
- PICK (the same; l.1209): the flame answers to the player's Effect brightness, the ball and its chain do not.
- PICK (`src/world/effects/weapons.ts`; l.1137, "Each full circle hurls one fireball"): the fireball and its blast are the Fireball's own painters. KNOWN FAULT: the fireball leaves THE KNIGHT, as the Fireball's does, not the comet: the item of the blast names the knight's place and not the ball's.

## How to make it again

`python3 assets-src/fx-comet/cut.py` (Python 3 with numpy, Pillow, scipy; `COMET_CUT_DEBUG=<path>` writes a picture of what it read), then the pack (`npm run pack`, the sheets builder's alone to commit).
