# Iron Snares, the trap on the ground: a cut of the weapon's own icon, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 7:56 AM MT (the machine's clock). NO TAKE was made for this folder: the trap is the weapon's own icon (the catalogue's picture WE4-3, game-plan/GAME-PLAN-catalogue.md l.23: "Toothed iron traps left in the rider's wake."), cut by script. The Maw of the Pit's jaws are the part beside it, `assets-src/fx-maw/`.

## What is here

- `original/Rouge lite Game - Round 3 WE4 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name, sha256 `75b2ab77973ddbf216968511e2d08524b34106f1c777c27eff9681183a3ce000`. Kept bytes, never written.
- `cut.py`: cuts the trap. It reads the box, the join and the sha256 by the id `iron_snares` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another, if the box cuts paint, or if any paint stands outside the part's circle. It writes `pieces/open.png`, `pieces/index.json` (the trap's own measures) and `part.json`. Its cut is read by `assets-src/fx-maw/cut.py` too.
- `pieces/open.png` (423x393): the trap, open, no pixel repainted or scaled. `pieces/index.json`: the middle of its solid paint (the point laid on the rules' place of the snare), the farthest solid paint from it (229.0 px; the farthest paint of any strength 229.8 px), the part's radius (238.55 px: the farthest solid paint stands a rim of 0.04 of it inside it), and the trap's own pale iron and dark iron (the middle colours of its pale and of its dark grey paint: `0xd5cfc8`, `0x3d3734`), in which the painter lays the strokes of a snap.
- `part.json`: the part `fx-snare` for the pack `common`, one frame `open`; its size is the trap's circle said as the radius of the circle that springs a snare (`w_snares_trigger_radius_L`, game-plan/BALANCE-weapons.md l.603 to l.640), with the word of the closer cut (`field_zoom_start`), as the hatchet's, the glaive's and the falcon's.
- `proof/`: the sheet of the look as the game draws it, and its measures.

## PICKS of the cut

- THE IRON STANDS INSIDE THE CIRCLE THAT SPRINGS IT: its farthest solid paint stands a rim of 0.04 of the trigger's radius inside it. The snap's own radius is the burst's, laid by code (src/world/effects/snares.ts).
- ONE FRAME: the trap open. Its jaws shut at the snap by code (the picture drawn lower than it is high); a picture of a shut trap would be a take (asked of the lead with the sheet).
- The strokes' two colours are the trap's own (measured, not chosen by eye): greys, never the danger colour (game-plan/BALANCE-weapons.md l.1212).

## How to make it again

`python3 assets-src/fx-snare/cut.py` (Python 3 with numpy, Pillow, scipy), then the pack (`npm run pack`, the sheets' builder's alone to commit).
