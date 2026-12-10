# Maw of the Pit, the jaws on the ground: a cut of the evolved weapon's own icon, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 7:56 AM MT (the machine's clock). NO TAKE was made for this folder: the jaws are the evolved weapon's own icon (game-plan/GAME-PLAN-catalogue.md l.188, the Maw of the Pit; the planning's picture WE-EV9-3), cut by script. The base form's trap is the part beside it, `assets-src/fx-snare/`.

## What is here

- `original/Rouge lite Game - Round 4 WE-EV9-3 - Clean - 1254x1254.png`: a byte copy of `assets-src/items/original/`'s file of the same name, sha256 `674f4409f2a8f1030b8bd43a7d6211c6dffd171bc596d0de9f034337cbce50ae`. Kept bytes, never written.
- `cut.py`: cuts the jaws by the cut of `assets-src/fx-snare/cut.py` (the sha256 held to the items' recipe, id `evolved_maw_of_the_pit`; the icon is the whole picture) and TAKES THE CHAIN AND THE STAKE OFF: under the jaws' widest row, from the first row whose solid paint is narrower than a third of that widest row (row 729 of the trimmed icon), every row is cleared (48,363 px). A straight cut along one row of pixels; nothing above it is touched, nothing is painted in. It writes `pieces/open.png`, `pieces/index.json` and `part.json`.
- `pieces/open.png` (891x729): the jaws, open. `pieces/index.json`: the middle of their solid paint, the farthest solid paint from it (469.41 px), the part's radius (488.97 px), and the middle colour of the ember light in the jaws (`0xfbab17`), which tests/world/effects/snares.test.ts sets beside the three danger palettes.
- `part.json`: the part `fx-maw` for the pack `common`, one frame `open`; its size is the jaws' circle said as the radius the Maw's jaws bite in (`w_snares_snap_radius_L_evolved`): what is drawn is what bites.

## PICKS of the cut

- THE CHAIN AND THE STAKE ARE OFF: on the ground of the game they would lie across the floor as a tail under every jaw. SEEN on the piece: two small stubs of the chain's first link stand under the brass plate, in the rows the jaws' own lower rim still fills; left, since taking them out would be painting.
- THE JAWS ARE THE ICON'S, SEEN FROM THE FRONT, on a floor seen from above: said as a fault with the sheet. A picture of the jaws from above would be a take.
- The ember in the jaws is the icon's own paint: an amber, no red (measured; BALANCE-weapons.md l.1212).

## How to make it again

`python3 assets-src/fx-maw/cut.py` (Python 3 with numpy, Pillow, scipy; it reads `assets-src/fx-snare/cut.py`), then the pack (`npm run pack`, the sheets' builder's alone to commit).
