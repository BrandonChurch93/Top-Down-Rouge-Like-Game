# The Frostfire Maelstrom: the sheet of the game's own stills

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A WORKING LOOK until Brandon has approved the look sample (Borderland Keep level 1): nothing here is called finished.

## What is here

- No picture of its own and NO TAKE. The fire ring is the Pyre Nova's own ring (`src/world/effects/pyre.ts`, `assets-src/fx-trail`, `assets-src/fx-fireball`). The ice ring is a second cut of the Frost Horn's kept gust (`assets-src/fx-horn/cut_front.py`, `pieces/front-a.png`, `front-b.png`; that folder's RECIPE.md).
- The code that lays the look: `iceRing` of `src/world/effects/maelstrom.ts`, the look's line in `src/world/effects/weapons.ts` (`maelstromOf`: which ring a ring is, by the rules' word alone). Its tests: `tests/world/effects/maelstrom.test.ts`.
- `maelstrom_moments.py`, `maelstrom_stills.py`, `maelstrom_sheet.py`: the sheet (their heads say what each picks and proves). `proof/`: the four leaves and `maelstrom-in-game.measures.json`.

## The sheet of rev 1 (Dec 9, 2026, 8:27 PM MT)

Stills of the game's own built page of the branch head 8a9cb3d5 over main 988badfc, in a SCRATCH never committed and never pushed, undone by `git checkout` and `sheet_pack.mjs --undo`:

1. The rules' word for which ring a ring is, as the others' heads hold it and main does not yet: `what?: string` on `WeaponShape` (src/sim/contract/types.ts), carried by `show` (src/sim/weapons/frame.ts), said by the ring (src/sim/weapons/frostfire_maelstrom.ts: `what: r.fire ? 'fire' : 'ice'`), all three as the weapons builder's 40ec45d03ffeea0646c0937a285a24a45f8d6e20; handed to the item by the scene (src/scenes/level/model.ts, `shapeInto` and the kept copy) as the scene builder's 7f9e7675f05df4675e8787a99eb859bf71c6ef5a.
2. `frostfire_maelstrom` off `WAITS_ON_A_LOOK` (src/world/effects/index.ts).
3. The two frames laid in the common pack by the packer's own code: `node assets-src/fx-falcon/sheet_pack.mjs --parts fx-horn --add fx-horn:front-a,front-b` (153 by 135 px each at the pack's 98.5 px a L; every frame the pack holds stays byte for byte).

THE TWIN: the same scratch with `maelstromOf` laying nothing (bare: the game without the two rings, no trace either).

- The rides, made on the scratch (the rules with the word): `node assets-src/fx-pyre/pyre_ride.mjs --weapon frostfire_maelstrom --name maelstrom --level <LA1.1|LA1.5> --window <wide|phoneUpright> --kept --out out/work/maelstrom/rides`. A ride whose starter is a fusion dies where a chest draws the fusion a rank; the script says the step (`DIED AT STEP n`) and the ride is made again with `--until n-1`: 19614 (LA1.1, the computer), 19626 (LA1.1, the phone), 15100 (LA1.5, the computer), 14602 (LA1.5, the phone). Seed 20261202. The four replays' sha256 begin 9ff1e0b4, 34210b75, 51de9dab, ebb312ef.
- The moments: `python3 assets-src/fx-maelstrom/maelstrom_moments.py out/work/maelstrom/rides/<ride>.scan.json > out/work/maelstrom/rides/<ride>.moments.json`, run from the root. An attack is the ice ring and the fire ring that begins on the tick after the ice ring's last. One attack a case: alone, in a crowd, a foe's danger mark across a ring.
- The stills, twice at the same steps, each after `node tools/build.mjs`: `python3 assets-src/fx-maelstrom/maelstrom_stills.py out/work/maelstrom/rides/*.moments.json --out out/work/maelstrom/cells/<with|bare>`. Ages in steps from the ice ring's first: 3, 10, 20, 35, 39, 54 on the computer (a cell of 800x800), 3, 16, 35, 39 on the upright phone (1179x960, the window's whole width); under a mark each age is moved to the nearest step where the mark lies across the ring.
- The sheet: `python3 assets-src/fx-maelstrom/maelstrom_sheet.py out/work/maelstrom/cells --main 988badfc --head 8a9cb3d5 --out assets-src/fx-maelstrom/proof`.

MEASURED by the sheet's script before a leaf was written (it breaks otherwise; `proof/maelstrom-in-game.measures.json`): 60 cells, no two equal pixel for pixel, each unlike its bare twin (14,700 pixels at the fewest). The ice ring read on the still in 44 of 44: its middle off the knight's place 1.57 px in the mean, 6.16 px at the worst (the ice at its birth under a boss's mark that dims a part of its round, read from 50 of 72 rays; alone 1.0 px at the worst, in a crowd 1.67 px), 0 wanted; of the rules' band the look covers 96% in the mean, 85% at the least (a crowd's bodies over it). The fire ring read in 15 of 16 (the one covered: 4 steps old under the horse and a mark). The ice after the rules let it go: found where it ended in 9 of 9 stills 4 steps after its last; in 7 of 7 stills later than the scene's kept time (6 steps) no ray finds it. Covered pictures: 0 of 36 on the computer, 1 of 24 on the phone.

## What a fresh eye would fault (no number until the comparison sets exist)

In the record: work/reports/effects_painter.md, the entry of Dec 9, 2026 (FX35).

## The two rings on the game's own page, before and after the look left the list of looks that wait (Dec 10, 2026; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

- `rings_moments.mjs`, `rings_cells.py`, `rings_sheet.py` (their heads say what each picks and proves). `proof/`: four leaves "Dusk Knight - The Frostfire Maelstroms two rings on the games page, before cf3bde65 and after 8bbbfb42, <window> - main 57b00891 - <W>x<H>.jpg", `maelstrom-rings.measures.json`, and the moments of each window (`maelstrom-rings.<window>.moments.json`).
1. A ride a window: `node assets-src/fx-curse/rooted_ride.mjs --weapon frostfire_maelstrom --level LA1.1 --window <wide|ipad|phoneUpright|phoneSideways> --until 3000 --out out/work/rooted/mael`.
2. Its moments: `node assets-src/fx-maelstrom/rings_moments.mjs --level LA1.1 --window <w> --until 3000 --scan out/work/rooted/mael/frostfire_maelstrom-la1-1-<w>.scan.json --out out/work/rooted/mael/<w>.moments.json`.
3. The cells, once on the tree before (checked out and clean; the page is rebuilt from the tree checked out) and once on the tree after: `python3 assets-src/fx-maelstrom/rings_cells.py out/work/rooted/mael/<w>.moments.json --replay out/work/rooted/mael/frostfire_maelstrom-la1-1-<w>.json --out out/work/rooted/mael/<before|after>`, one window a call, one page job at a time.
4. `python3 assets-src/fx-maelstrom/rings_sheet.py --before <dir> --after <dir> --before-head <sha> --after-head <sha> --main <sha> --page "<the two pages>" --out assets-src/fx-maelstrom/proof`.

PICKS: rings_moments.mjs l.22 to 23 (INTO, SHATTERS, APART, SHATTER_AFTER); rings_cells.py l.27 to 28 (PAST, SHATTER_CELL); rings_sheet.py l.38 to 40 (LABEL, GAP, WITHIN).

What a fresh eye would fault (by the kinds of kit/FAULTS.md; no number): a young ring is drawn over the knight and hides his horse and legs (parts pass through each other; the scene's order, asked); the ice ring is one even bright hoop (flat or plastic material); the shatter is not seen on the game's page (the rules sent no beat of it on land 1 level 1 in 3,000 steps, nor on level 5 in 9,000).

