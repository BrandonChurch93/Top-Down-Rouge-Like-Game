# Report of floors_builder (Q2, floors and props), newest on top

Start: Dec 3, 2026, 12:53 AM MT. Branch `agent/world-floors`.

## 1:59 AM MT, Dec 3: FLOOR (the numbers of the run are at the foot of this block)

What stands (branch `agent/world-floors`):

- `src/world/floors/`: `look.ts` (the floor's own picks), `layout.ts` (what is laid where: pure sums, no picture read), `index.ts` (the painter of the scene's row `ground`: `paintGround`, `paintFloors()` names it for the pack `la1`, `registerFloors` and `unregisterFloors` for a test), `frames.json` (made by `assets-src/floor-la1/make.py`).
- `assets-src/floor-la1/`: `original/` (five files of the tool, bytes untouched), `make.py`, the 20 made frames, `part.json` (each frame names its original under `from`), `RECIPE.md`, `prompts/`, `proof.py`, `proof/`.
- `tests/world/floors/`: `floor.test.ts` (16 tests), `floor_pixels.py` (the tests of LR330, point 1, on pixels at game size) with `layouts.json` and `readings.json`, `outline_measure.py` with `outline.json`, `dev/` (the dev page of the level's scene with the floor on, and `floor-still.mjs`, the stills of the real level; under tests/ since nothing of src/ outside the scene's folder may name the scene's dev page; no part of the built site).

How the field is laid (the order's words, each with where it is held):

- Behind the scene's row `ground`: the painter answers `lookFor('ground', ...)` and lays, in order, one box of the base's mean colour, the base, then the decals. It reads the item's box and the word of `graphics_quality`; it changes nothing (a test freezes the item).
- Mirrored and repeated, never stretched: the base tile (1254 px) is laid at the sharpest window's pixels a L (the iPad's, 98.53: computed by name from `config/showcase.json` and `view_area_L2`, `view_min_aspect`, `view_max_aspect` of `src/data/settings.json`), each neighbour its mirror image. No window shows it above the size it was painted.
- Two layers. One mirrored layer showed its mirror lines as a four-fold figure where four tiles meet (MEASURED: `readings.json`, calibration: 1.834). The base is laid twice, the second at half alpha moved by 0.382 and 0.618 of a tile, so no edge of one lies on an edge of the other (MEASURED: 0.535 to 1.3 over the ten layouts). The cost: a softer grain, and one more layer the size of the view.
- The lead's work list of FLOOR REF: (1) the lattice: the base holds grass only; paving, loose stones, flowers, worn earth and drifts of darker grass are decals laid by a hash of the cell (`mix32` of `src/core/rng`), each kind on its own grid, so no group repeats with the tile; earth and drifts lie at any of 256 angles, paving by quarter turns, stones and flowers are mirrored only. (2) the colour: base take 5 reads Lab 53, -9, 48.5 against LA1's grass 51.7, -10, 45; the drifts bring LA1's darker green, the earth its brown. (3) the slabs: grey bevelled stone, LA1 passed in.
- Sized from the level's field: LA1.1 is an endless Open Field, so the floor has no size of its own: it covers the box the scene's `ground` item gives (x2, y2), whatever the view.
- The decals are the first thing `graphics_quality` thins: `KEEP` high 1, medium 0.5, low 0.25; a lower word only takes decals away and never moves one; the base is never thinned (tests).

The tests of LR330, point 1 (`tests/world/floors/floor_pixels.py`, held to the code by `floor.test.ts` through the sha256 of the layouts and of every picture):

- SEAM: at every tile edge inside the picture, the step across the edge against the steps of the same picture elsewhere, fine and coarse. The base alone is held to 1.1 times the picture's median line. With the decals on, a line a decal crosses reads above the median as any such line does, so a tile line is held to the picture's own spread: no more than what 99 in 100 of all its lines stay under (`SEAM_RANK`). REPEAT: the contrast two neighbours share across a mirror line, against `LOUD`.
- Ten layouts: the four windows, each with the camera where four tiles meet and far out in the field, and the wide window at the three words of `graphics_quality`. MEASURED: no seam (the base alone, and the decals on) and no repeat found in any.
- Dummies that must fail, and do: a sloped tile laid plainly (a seam is found), the working reference mirrored in one layer (a repeat is found), the kept base in one layer alone (a repeat is found), the kept base laid plainly and not mirrored with the decals on (a seam is found by rank: 2.388 on the line against 1.586).
- The limit of it: `LOUD` 1.55 is my PICK, set between what my eye does not find (1.3 and under) and what it finds (1.8 and over). No plan or kit line gives the number, and no reviewer has looked.

The outline measure of LR323 (`tests/world/floors/outline_measure.py`; the sums are those of `research/round6/tools/mount_proof.py`), as far as it runs today: on the scene's stand-in bodies, in the stills of the real level at second 30 of seed 20261202, every body in view; the numbers are in `tests/world/floors/outline.json` and in the mail. Not run: LA1's painted bodies (none is built) and the proof's nine fixed patches.

PICKS (each marked in its file):

1. The base at the sharpest window's pixels a L (`assets-src/floor-la1/make.py`; LR330 point 1, never stretched).
2. A slab 0.27 L (`references/drafts/round-6/extra/ground/pair/NOTE.md` l.8); a clump of flowers 0.6 L; the longest worn patch 4 L; the longest drift 5 L (ruler on LA1).
3. The decals' cells, shares, turns and alphas (`src/world/floors/look.ts`, `DECALS`): by eye against LA1, thinner than it.
4. `KEEP` 1, 0.5, 0.25 (`game-plan/GAME-PLAN-settings.md` l.41 names no share).
5. The second layer: shifts 0.382, 0.618, alpha 0.5 (`look.ts`, `SECOND_LAYER`).
6. `LOUD` 1.55, `SEAM_TOL` 1.1 and `SEAM_RANK` 0.99 (`tests/world/floors/floor_pixels.py`).

The fallback of kit/03 was not needed: the planned technique (one painted calm floor, mirrored and repeated) stands at take 5 of the base. Base take 2, a take of this part that was not kept, was passed in to take 5 beside the crop of LA1 (the recipe says so).

NOT DONE:

- No one imports `src/world/floors/` yet, so the game shows no painted floor; only the floors' dev page does. Asked for kit/REQUESTS.md.
- `npm run art` and the pack's own trace are not on main at this rev: this branch holds them by a merge of `origin/agent/world-sheets` (a80fb60). MEASURED here: `npm run art -- --out <dir>` packs the part (22 frames, 2 sheets) and writes `from` on every frame of `pack.json` and its list `originals`. Nothing is written to `public/assets/` in this rev.
- `sink.quality` is not in the contract yet: the painter reads it where it stands and else the setting's word.
- The proof sheet of FLOOR REF (acfa0275) is still a PNG of 11 MB: as JPEG of quality 92 at its size it is 3.3 MB, over the 3 MB line. My pick: leave it, it predates the rule; say if it should be cut in two.
- The props (crate, food barrel): not begun.
- Faults a fresh eye would find: `assets-src/floor-la1/RECIPE.md`, its last section but one.

Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

The run, MEASURED at 1:59 AM MT on this tree (after the merges of `origin/main` 3da2954 and `origin/agent/world-sheets` a80fb60):

- `npm test`: 174 files, 2302 passed, 0 failed, 32 skipped. `npx tsc --noEmit`: exit 0. `npm run build`: exit 0, `dist/` 698 files, 13,674,779 bytes, 0 outside addresses.
- The whole run before these merges had 1 failed: `tests/scenes/level/standins.test.ts` (nothing outside the scene's folder may name its dev page). First my own dev page under `src/world/floors/dev/` (moved to `tests/world/floors/dev/`), then `src/world/sheets/dev/still.mjs` of the sheets' branch as I had merged it at 1:19 AM (d5ba984); the sheets' builder has since mended it, and the merge of a80fb60 brings that.
- `python3 tests/world/floors/floor_pixels.py`: pass. Repeat, the loudest of each layout with the decals on: 0.386 to 0.907; the base alone in its two layers: 0.535 to 1.3; line `LOUD` 1.55. Seam: no tile line over its line in any of the ten layouts, the base alone and the decals on. The four dummies that must be found were found.
- `python3 tests/world/floors/outline_measure.py` (line 3.0 to 1): the worst of the enemies' stand-ins on the floor: upright phone 3.605, wide 3.622, iPad 3.443, sideways phone 3.496; none under the line. The rider's stand-in: 2.662, 2.227, 2.496, 2.233 on the floor, and 2.029 on the stand-in ground itself: under the line before any floor is laid, so the stand-in's matter and not the floor's (my reading). Bodies measured: 11, 6, 10, 8.
- `python3 assets-src/floor-la1/make.py --check`: exit 0 (the 20 frames are what the script makes from the five originals).
- `node tests/world/floors/dev/floor-still.mjs --windows wide`: the floor on draws 104 pictures among 177 parts at second 30; requests to another site: 0.
- Takes made and kept: the floor reference 2 made, 1 kept; the base 6 made, 1 kept; the decals (paving, stones, flowers) 2 made, 2 kept; the earth 4 made, 1 kept; the drifts 2 made, 1 kept. No piece is near the tripwire of 12.
- Working minutes since 12:53 AM: 66.

## 1:02 AM MT, Dec 3: FLOOR REF

- MEASURED: `generate_image` is in the sandbox and takes reference pictures (two calls, both gave a file back); the skills `media` and `user:reference-derby` loaded.
- Takes of the floor reference: 2 made, 1 kept (take 2). The recipe, with both prompts whole and what take 1 lacked: `references/working/Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - RECIPE.md`. Ledger row: the last row of Pictures in `ASSETS.md`.
- Proof: `assets-src/floor-la1/proof/Dusk Knight - Floor reference take 2 beside LA1 at game size and 200 percent - 3416x2088.png` (LA1 at 1672x941 beside the floor laid mirrored and repeated at the wide window's 80 px a L, in the same 1672x941; under them a crop of each at 200%). Made by a script of mine in /tmp (Pillow 13.0.0): the mirrored block of four, repeated, scaled once by 80/96.4 with Lanczos.
- PICK 1: the reference reads at 96.4 px a L (slab side about 26 px against 0.27 L a slab: `references/drafts/round-6/extra/ground/pair/NOTE.md` l.8; 96.4 px a L is the plan's own reference scale, LR230). The field's code will take the scale by name from src/data and the window, not from this line.
- What a fresh eye would fault: in the recipe (the lattice of the five slab groups once mirrored; less of LA1's dark green and brown; flat brown slabs).
- Answered to /root/scene_builder on SEAM SHAPE dca88c53 at 1:01 AM MT: a negative sy to mirror top to bottom; the value of `graphics_quality` on the sink; no crack between pictures laid edge to edge.
