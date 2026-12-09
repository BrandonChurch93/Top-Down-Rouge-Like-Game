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
