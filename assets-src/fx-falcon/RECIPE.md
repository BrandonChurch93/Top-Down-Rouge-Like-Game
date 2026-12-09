# Storm Falcons, the falcon that dives: a cut of the weapon's own icon, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 5:20 AM MT (the machine's clock). NO TAKE was made for this folder: the bird is the weapon's own icon (the catalogue's picture WE5-1, game-plan/GAME-PLAN-catalogue.md l.28: "Spectral storm birds diving on prey."), cut by script.

## What is here

- `original/Rouge lite Game - Round 3 WE5 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name (itself a byte copy of `references/drafts/round-3/clean/`), sha256 `872faaa51d83d533905656b752b9327c7c859e60ea23e13f59f505592babe9b0`. Kept bytes, never written.
- `cut.py`: cuts the falcon. It reads the box, the join and the sha256 by the id `storm_falcons` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another, if the box cuts paint, or if the bird does not stoop to the lower right. It writes `pieces/dive.png`, `pieces/index.json` (the bird's own measures) and `part.json`.
- `pieces/dive.png` (492x497): the bird, no pixel repainted or scaled. `pieces/index.json`: the middle of its solid paint (the point laid on the rules' place of the dive), the farthest solid paint from it (324.24 px), the part's radius (337.75 px: the farthest solid paint stands a rim of 0.04 of it inside it), its beak, `ownRad` (the way the icon's bird flies, 0.702957 rad clockwise from the picture's right) and the bird's own violet and pale (the middle colours of its violet and of its pale paint: `0x6e53b2`, `0xf2f6fa`), which the painter lays its trace in.
- `part.json`: the part `fx-falcon` for the pack `common`, one frame `dive`; its size is the bird's circle said as the radius of the dive's strike (`w_falcons_strike_radius_L`, game-plan/BALANCE-weapons.md l.751 to l.797), with the word of the closer cut (`field_zoom_start`), as the hatchet's and the glaive's.
- `proof/`: the sheet of the look as the game draws it, and its measures.

## PICKS of the cut

- THE BIRD STANDS INSIDE THE CIRCLE THAT HITS: its farthest solid paint stands a rim of 0.04 of the strike's radius inside it (the hatchet's and the glaive's own rule, assets-src/fx-hatchet/part.json). Area grows the strike and the bird with it.
- The Storm Eagles (the evolved form) fly as the same picture: the evolved card's own picture (WE-EV10-1) is an eagle seen from the front, wings spread, and reads as no bird in flight when it is turned along a way. The lightning their dive calls is what tells them apart.
- The trace's colours are the bird's own (measured, not chosen by eye): never the danger colour (game-plan/BALANCE-weapons.md l.1212).

## How to make it again

`python3 assets-src/fx-falcon/cut.py` (Python 3 with numpy, Pillow, scipy), then the pack (`npm run pack`, the sheets' builder's alone to commit).

## The sheet of the look in the game (Dec 9, 2026, 6:15 AM MT; the lead's order of 3:57 AM MT)

`proof/Dusk Knight - Storm Falcons in the game, base and evolved, <floor>, <window> - main 988badfc - 3390x3354.jpg`, four leaves (the darkest floor and the palest paving, the computer and the upright phone; a row a dive: base and evolved, alone, in a crowd, in a foe's danger mark; six steps of the dive a row), `proof/falcons-in-game.measures.json` (every cell's step, tick, ride, sha256 and what was measured on it) and `proof/moments/` (the dives the sheet shows, as the picker named them). Made on the working head over main 988badfc; the cells are the window's own pixels, never scaled.

How it is made again, nothing of it committed outside this folder:

1. `node assets-src/fx-falcon/falcon_ride.mjs --level LA1.1|LA1.5 --window wide|phoneUpright` (seed 20261202; the Storm Falcons as the starting weapon; for LA1.5 on the computer `--kept`, the contract's switch of a test, since the plain ride dies at step 28,821 before the weapon evolves): a replay and a scan of every dive under `out/work/falcon/rides`.
2. `python3 assets-src/fx-falcon/falcon_moments.py <scan> > out/work/falcon/moments/<level>-<window>.json`: the dives shown (the picks are at the head of the script).
3. Two builds of the game's page, the stills cut from each by `python3 assets-src/fx-falcon/falcon_stills.py <moments...> --out out/work/falcon/cells/with|without`: WITH on a scratch that is never pushed (the look's name off `WAITS_ON_A_LOOK` in src/world/effects/index.ts, and `node assets-src/fx-falcon/sheet_pack.mjs`, which lays the part's one frame in the working tree's common pack by the packer's own hands; `--undo` takes it out again), WITHOUT on the head as it is.
4. `python3 assets-src/fx-falcon/falcon_sheet.py out/work/falcon/cells --main 988badfc --out assets-src/fx-falcon/proof`: the proofs, then the leaves. It breaks if two cells are equal, if a cell equals its twin, if a still did not stand at the ride's step, or if more than a tenth of a window's pictures are faint or covered.

MEASURED by the script on the day: 144 cells, none equal to another pixel for pixel, each unlike its twin without the look (the fewest pixels that differ: 1,726); the middle of the look's paint in the circle that hits against the rules' place lifted by the flight's height (0 wanted): in flight worst 10.45 px, mean 4.83 px over 44 pictures (the trace behind the bird is in the measure); the strike, base, worst 4.80 px, mean 2.20 px over 36; the strike under the lightning, evolved, worst 8.08 px, mean 2.98 px over 36; 4 of 120 pictures faint and not read for the place (each the 2nd step of a flight, where the bird is still coming in), none covered by a body or the interface.

## Rev 2, the sheet (Dec 9, 2026; the lead's ruling of 6:30 AM MT, 4)

The look of rev 2 draws from three parts: `fx-falcon` (its one frame, not touched by rev 2), `fx-eagle` (the Eagles' own bird, one take, and the two edges made by code) and `fx-eaglebolt` (the Eagles' own lightning, one take); each of the two new parts has its own RECIPE.md. The sheet of rev 2 is made as the sheet of rev 1, steps 1 to 4, with these differences and no other:

- Steps 1 and 2 are NOT run again: the same rides and the same moments (`proof/moments/`), so that a cell of rev 2 is the same dive at the same step as the cell of rev 1 in the same place of the leaf of the same floor and window.
- Step 3: `node assets-src/fx-falcon/sheet_pack.mjs` lays EVERY frame of the three parts in the working tree's common pack, one scratch sheet a frame (`common-scratch-<part>-<frame>.webp`), by the packer's own hands; `--undo` restores pack.json by git and removes every scratch sheet. Nothing of it is committed.
- Step 4 with `--rev 2`: the leaves are named `Storm Falcons rev 2 in the game ...` and the measures `falcons-rev2-in-game.measures.json`; the four leaves and the measures of rev 1 are not written. An evolved bird is measured against the eagle's own solid paint (`assets-src/fx-eagle/pieces/index.json`). THE EDGE is measured on each still of a flight and on its twin: the pixels about the place (1.5 circles that hit) that stand within 56 of 255, each channel, of the edge's own colour (the base's and the evolved's, read from `fx-eagle/pieces/index.json`); the script breaks if a flight clear of a mark shows no more of them than its twin.

MEASURED by the script on the day (Dec 9, 2026, 7:31 AM MT, the leaves; the edge added at 7:38 AM MT, the leaves byte for byte the same): 144 cells, none equal to another pixel for pixel, each unlike its twin without the look (the fewest pixels that differ: 2,328); the middle of the look's paint in the circle that hits against the rules' place lifted by the flight's height (0 wanted): in flight worst 9.84 px, mean 3.13 px over 48 pictures; the strike, base, worst 5.05 px, mean 2.47 px over 36; the strike under the lightning, evolved, worst 5.32 px, mean 1.69 px over 36; 0 of 120 pictures faint or covered. The edge, in flight, clear of a mark: base 23 to 906 px over 17 pictures (the twins at most 168), evolved 109 to 1,707 px over 19 pictures (the twins at most 77); in a mark, where the plan holds the look down: base 71 to 822 px over 7, evolved 11 to 550 px over 5.

THE SHEET FROM THE PACK (Dec 9, 2026, 1:09 PM MT; the lead's ruling of 9:05 AM, row O2275). The look has left the list of looks that wait over the packer's head 179327d9. `python3 assets-src/fx-falcon/falcon_stills.py out/work/falcon/moments/*.json --cases alone,crowd --out out/work/falcon/cells/with` on the build of d86757d2 itself (no scratch pack), the same into `cells/without` on a build with the name put back on the list (never committed), then `python3 assets-src/fx-falcon/falcon_sheet.py out/work/falcon/cells --main 988badfc --rev 4 --head d86757d2 --out assets-src/fx-falcon/proof`: four leaves and `falcons-from-the-pack-in-game.measures.json`.
