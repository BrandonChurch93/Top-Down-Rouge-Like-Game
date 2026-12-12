# The Wild Hunt: the sheet of the look as the game draws it; no picture of its own, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 3:10 PM MT (the machine's clock). NO TAKE was made for this folder and it holds no part of a pack: the look of the fusion is laid from pictures the common pack holds already. The fusion "Keeps from the Falcons: three falcons diving at the strongest, Shock. From the Longbow: arrows, pierce, Chill." (game-plan/BALANCE-weapons.md l.1121), and its sound is "two arrows hissing away on a curve, and a faint crackle of sparks riding with them" (game-plan/SOUND.md l.350). So: the falcons are the Storm Falcons' own painter and picture (assets-src/fx-falcon), the arrow is the Longbow's own picture (assets-src/fx-longbow, `fx-longbow/arrow`), the crackle is the strike the falcon itself strikes with (`fx-bell/strike`), and the storm trace behind the arrow is code alone in the Falcons' two colours.

A WORKING LOOK under the guard (Partner, Dec 9, 2026, 1:08 PM MT): not called finished before Brandon has approved the look sample.

## What is here

- `hunt_moments.py`: names, in a ride's scan, ONE arrow a case (alone, in a crowd, in a foe's danger mark) at four steps of its flight and the dive that strikes nearest in time to it at two. Its head says each rule.
- `hunt_sheet.py`: proves the stills and writes the leaves. Its head says each proof.
- `proof/`: the four leaves and `hunt-in-game.measures.json` (every cell's step, tick, place, sha256 of its pixels and of its twin's, and what was measured on it).
- The code that lays the look: `huntArrow` of `src/world/effects/hunt.ts` (the picks: `HUNT`); the look's line in `src/world/effects/weapons.ts`; its tests: `tests/world/effects/hunt.test.ts`.

## The sheet (Dec 9, 2026, 3:08 PM MT)

Stills of the game's own built page of 2c680ff135fb1332eb4d0f93a79a08f3b7d7ab0c (over main 988badfc; the page's record says that commit, not dirty), the real rules, seed 20261202, the fusion as the starter (the ride of the palest paving at the computer is cut at step 27220, one step before the chest at which a fusion as a starter ends the ride). THE TWIN: the same commit with the look's line laying nothing, a scratch build never committed (its page's record says dirty), the same steps of the same rides, cut by the same boxes. 72 cells: the darkest floor (LA1.1) and the palest paving (LA1.5), the computer (1920x1080) and the upright phone (1179x2556) at true size, each 560x440.

MEASURED by `hunt_sheet.py` before a leaf was written:
- no two of the 72 cells are equal pixel for pixel; every cell differs from its twin, by 1,263 pixels at the fewest;
- every still stood at the step and world tick of the ride's own reading, its state held against the ride by the page;
- THE ARROW, 48 pictures, all read (0 faint or covered): its foremost laid pixel against where the picture's point stands ahead of the rules' place, and the head's middle across its way: worst 3.13 px, mean 0.61 px (0 wanted). The worst is an arrow at its 2nd step that lies under the knight's own picture;
- THE FALCON, 24 pictures, all read: worst 19.19 px, mean 3.75 px (0 wanted). The worst is a bird in flight held down inside a foe's mark, read from 419 of the 961 px of its solid paint (the faint bird is read from its brightest part alone: a measure of a faint picture, said as it is); outside a mark the worst is 4.6 px, as on the Falcons' own sheet.

## How to make it again

```
node assets-src/fx-falcon/falcon_ride.mjs --weapon the_wild_hunt --name hunt --level LA1.1 --window wide --out out/work/hunt/rides
   (and LA1.5, and --window phoneUpright; a ride that prints DIED AT STEP n is made again with --until n-1)
python3 assets-src/fx-hunt/hunt_moments.py <scan.json> > out/work/hunt/moments/<level>-<window>.json
node tools/build.mjs
python3 assets-src/fx-falcon/falcon_stills.py out/work/hunt/moments/*.json --cell 560x440 --cases alone,crowd,mark --out out/work/hunt/cells/with
   (the twin: the look's line of weapons.ts laying nothing, kept in the tree until its stills are made, then restored; --out .../cells/without)
python3 assets-src/fx-hunt/hunt_sheet.py out/work/hunt/cells --main 988badfc --head <sha> --out assets-src/fx-hunt/proof
```

Node, Python 3 with numpy and Pillow, the headless browser of tools/browser.mjs. No more than two still jobs at once and none beside a tsc or a packer.

## THE MARK'S SHEET (a stand-in laid by hand, nothing built; the lead's word of Dec 9, 2026, 3:23 PM and 3:57 PM MT)

The ring is a stand-in of the dev page alone (src/world/effects/dev/dev.ts, `withHuntMarks`, `paintHuntMark`, `HUNT_MARK`); the game draws nothing of it. The rides are the Hunt's sheet's own (above). The moments are in `hunt_mark_moments.json`, chosen from a scan of each ride.

```
node src/world/effects/dev/still.mjs --packed public/assets --out <work> --windows wide --replay <ride> --huntmark scan:300,45000,10
node src/world/effects/dev/still.mjs --packed public/assets --out <work> --windows wide --replay <ride> --huntmark <tick>,<tick>,<tick> --near 3
   (a floor and a window a job; what it writes, huntmark-<window>-t*.png and huntmark-<window>.json, moved to <stills>/<LA11-wide and so on>)
python3 assets-src/fx-hunt/hunt_mark_sheet.py <stills> --main 988badfc --head <sha> --out assets-src/fx-hunt/proof
```

## THE MARK BY THE GAME'S OWN PAINTER, WHOLE AND THROUGH ITS FADE (Dec 9, 2026, 10:40 PM MT; the painter built, the item a dev page stand-in)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A WORKING LOOK (the lead's fx20). The painter is the game's (`huntMark` of `src/world/effects/hunt.ts`, the picks `MARK`, its tests `tests/world/effects/hunt-mark.test.ts`). The rules' word for the mark is on no main yet (the weapons builder's 14e03ea5), so the item is a stand-in of the dev page (`src/world/effects/dev/dev.ts`, `withHuntMarks`, the way `game`): a twin under each foe the rules hold marked, in the Pyre Nova's ring's layer (the layer the lead's row R215 asks of the scene), the foe's own radius, handed to the game's painter with the rules' word; its time left laid by hand. The rides and the moments are the mark's sheet's own (above; the `alone` and `crowd` moments of `hunt_mark_moments.json`).

```
ln -s /dev/shm/<work> out/work/<work>     (the still job serves its copy of the pack from INSIDE the repo: an --out outside it fails with "Failed to fetch")
node src/world/effects/dev/still.mjs --packed public/assets --out out/work/<work>/LA11-wide --windows wide --replay out/work/hunt/rides/<ride> --huntfade <tick>,<tick> --near 3
   (a floor and a window a job; it writes huntfade-<window>-t<tick>-{whole,fade,f0.75,f0.5,f0.25,last,over,cap,twin}.png and huntfade-<window>.json)
python3 assets-src/fx-hunt/hunt_fade_sheet.py <stills> --main 988badfc --head <sha> --out assets-src/fx-hunt/proof
```

- `hunt_fade_sheet.py`: proves the stills and writes the sheet. Its head says each proof (six).
- `proof/hunt-fade.measures.json`: every moment's place, ticks laid and ticks the painter saw, the ring measured on the still, the mean step of each cell.
- THE MOMENT SHOWN: the dev page draws a tick at the end of its step, so the painter sees the ticks laid less one; the job reads that share from the sink the game's painter was handed (`effectsDev.huntMarkDrawn`) and lays that much more. Every count of ticks on the sheet is what the painter saw.

## The mark on the game's own page, as a player meets it (Dec 10, 2026; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

- `mark_game_moments.py`, `mark_game_sheet.py` (their heads say what each picks and proves). `proof/`: "Dusk Knight - The Wild Hunts mark on the games page, laid, fading and gone, four windows, the page of 9d6bd0ab - main 57b00891 - 1476x1868.png", `hunt-mark-in-game.measures.json` and the moments of each window (`hunt-mark-in-game.<window>.moments.json`).
1. A ride a window: `node assets-src/fx-curse/rooted_ride.mjs --weapon the_wild_hunt --level LA1.5 --window <wide|ipad|phoneUpright|phoneSideways> --until 9000 --out out/work/rooted/hunt` (on land 1 level 1 the rules list no mark in 3,000 steps: a dive ends its foe there).
2. Its moments: `python3 assets-src/fx-hunt/mark_game_moments.py out/work/rooted/hunt/the_wild_hunt-la1-5-<w>.scan.json --out out/work/rooted/hunt/<w>.moments.json`.
3. Its cells, one page job at a time: `python3 assets-src/fx-curse/rooted_stills.py out/work/rooted/hunt/<w>.moments.json --replay out/work/rooted/hunt/the_wild_hunt-la1-5-<w>.json --out out/work/rooted/hunt/cells`.
4. `python3 assets-src/fx-hunt/mark_game_sheet.py --cells out/work/rooted/hunt/cells --main <sha> --head <sha of the page> --out assets-src/fx-hunt/proof`.

PICKS: mark_game_moments.py l.32 to 33 (INTO, EDGE); mark_game_sheet.py l.40 to 42 (CUT, BAND, SEARCH).

## CAP of the look sample's list: the mark and the waiting snare at the plan's cap (Dec 11, 2026; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

- `cap_states.py` (its head says what it picks and proves). `proof/`: "Dusk Knight - The Wild Hunts mark and the waiting Stormward snare at the plans cap, in a crowd and inside a danger mark, with and without, the computer and the upright phone, the page of 46d6e773 - main c8fa7029 - 2116x5571.jpg" and `cap-states-46d6e773.measures.json` (the moments, every cell's measures, the picks).
1. A ride a weapon and window (the real rules, the riders' own rider with the weapon as his starter, kept alive by the contract's switch of a test; NOT stored): `node assets-src/fx-falcon/falcon_ride.mjs --weapon <the_wild_hunt|stormward_snares> --name <hunt|stormward> --level <LA1.2|LA1.5> --window <wide|phoneUpright> --kept --dangers --until 14000 --out out/work/cap/rides` (on LA1.5 no mark of the Hunt stood inside a danger mark in 14,000 steps; on LA1.2 one does).
2. The moments: `python3 assets-src/fx-hunt/cap_states.py pick out/work/cap/rides/<the four>.scan.json --out out/work/cap/moments.json`.
3. The stills, on a clean tree of one commit, ONE page job at a time and in the foreground (a job stopped from outside takes the pack from under the page and the still is drawn with stand-ins; the script refuses such a still): a ride and window, `node src/world/effects/dev/still.mjs --replay <ride> --windows <w> --packed public/assets --tick <first> --more <the others> --out out/work/cap/<hunt|stormward>-<w>-with`, and the same with `--muteshapes <weapon>` into `...-without`.
4. `python3 assets-src/fx-hunt/cap_states.py sheet --dir cap --main <sha> --faults "..."` (`--look` first: a trial leaf under out/work/cap/leaves, no measures file).

PICKS: cap_states.py l.71 to l.81 (CLEAR, EDGE, CUT, ZONE, RIDER, BAND, SEEN, SECTORS, NEAR, PICTURE, TIMES). The cap is read by name (`weapon_ground_alpha_max`, src/data/settings.json; game-plan/BALANCE-weapons.md l.1211).

## e-hunt-renew of the look sample's list (O2559): a mark laid again while the old one fades, every tick (Dec 11, 2026; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

- `renew_strip.py` (its head says what it picks and proves). `proof/`: "Dusk Knight - A mark of the Wild Hunt laid again while the old one fades, every tick from 5822, with and without, Borderland Keep level 2, the upright phone, the page of 4615030c - main c8fa7029 - 5026x2155.jpg" and `renew-phoneUpright-4615030c.measures.json`.
1. The ride: that of CAP's step 1 for the Hunt on the upright phone (`--weapon the_wild_hunt --name hunt --level LA1.2 --window phoneUpright --kept --dangers --until 14000`). The computer's ride of the same length holds no mark laid again while the old one was in its fade.
2. `python3 assets-src/fx-hunt/renew_strip.py pick out/work/cap/rides/hunt-la1-2-phoneUpright-seed-20261202-none-kept-until-14000.scan.json --out out/work/renew/moments.json` (it prints the ticks).
3. The stills, on a clean tree of one commit, one page job at a time, in the foreground: `node src/world/effects/dev/still.mjs --replay <the ride> --windows phoneUpright --packed public/assets --tick <first> --more <the others> --out out/work/renew/phoneUpright-with`, and the same with `--muteshapes the_wild_hunt` into `out/work/renew/phoneUpright-without`.
4. `python3 assets-src/fx-hunt/renew_strip.py sheet --dir renew --main <sha> --faults "..."` (`--look` first for a trial leaf).

PICKS: renew_strip.py l.58 to l.66 (SAME, BEFORE, AFTER, CUT, RIMS, ARCS, REACH, LEAST, TIMES); ZONE, BAND, SEEN, EDGE are cap_states.py's.
