# Recipe: the War Banner's aura, pennant and refresh pulse (`fx-banner`)

Kept by effects_painter (Q7). The row O36 of the mapper's list, ordered by the lead on Dec 4, 2026, 9:11 PM MT: "FIRST A SHEET, NOTHING BUILT INTO THE GAME".

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- NO TAKE and NO PIECE: nothing of this part was made by a picture model, nothing of it is in a pack (`part.json` is absent on purpose: `npm run art` takes nothing from this folder).
- `aura_proof.py`: makes the sheet from stills of the dev page and lays nothing itself. It PROVES that the stills of every row differ each from each and MEASURES on the drawn stills the outline's middle against the stand-in bearer's drawn place, its radius against the card's reach (`range_L` of `src/data/views.json`, by name), how far a raised end climbs past the footprint, what of it shows under the danger mark, its light against the floor, and the pennant's and the pulse's painted size. It stops where a claim does not hold.
- `aura_words.json`: the sheet's words (what was asked and how it is drawn; my own list of faults and my pick; the seam, as questions).
- `proof/`: the sheet in five parts and `aura-measured.json` (every row's numbers).
- The painters of the sheet: `src/world/effects/dev/banner.ts` (PICKS B1 to B9, each with the plan's line), a file of the dev page alone: `src/world/effects/index.ts` does not name it and the game loads none of it. The doors of the dev page: `bannerHere`, `bannerShown`, `pennantsHere`, `pennantsShown` and the scan `ralliesSeen` of `src/world/effects/dev/dev.ts`; the stills: `--banner` and `--rallies` of `src/world/effects/dev/still.mjs`.

## How the sheet is made again

```
S=rally:circle:mine:warm,march:octagon:mine:warm,rally:circle:built:warm,rally:circle:aura:warm,rally:circle:mine:plain,rally:circle:mine:gold
node src/world/effects/dev/still.mjs --windows wide --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/ban_a_wide --banner 12600,17850 --sets $S --shares 0.1,0.2,0.33,0.8 --at 2.0,-0.3 --mark sector,0.5,0,0.6 --pulse 2,5,9
node src/world/effects/dev/still.mjs --windows phoneUpright --replay judged/la1-1-none-seed-20261202-phone-upright.json --out out/work/ban_a_phoneUpright --banner 7200,13200 --sets $S --shares 0.1,0.2,0.33,0.8 --at 1.6,-1.2 --mark sector,0.5,0,0.6 --pulse 2,5,9
python3 assets-src/fx-banner/aura_proof.py out/work "<the tree, in words>"
```

The ticks are the darkest and the palest window of each stored ride with enemies in view (`--floor 300,<the ride's end>,150` of the same tool: the median light of the window every 150 ticks). The stills were made on agent/world-effects at 76a50ba314fb6dce77dfb1c31c81ce0b80c69a38.

## What is not here

Nothing is built: no painter in `src/world/effects/index.ts`, no look in the scene, no test under `tests/world/effects/`. The seam is asked of the lead as questions on the sheet's last row.
