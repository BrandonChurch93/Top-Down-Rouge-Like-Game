# Castellan Vane's pike row (V3 Pike Wall): the clump, its band of broken paving, the keys and how they are laid

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Kept by knight_painter (Q4), by the lead's order of Dec 5, 2026, 3:44 AM MT (the lord's props with Vane) and its rulings of 7:16 AM (the look is right; the clump as the part, laid by code side by side), 8:24 AM (the floors' builder's line: a clump a picture with a foot anchor; the bar off both sides), 8:29 AM (the height; the row gives way; the band; the sinking) and 8:36 AM MT (the first tip left as built and named; one sinking played both ways). Written Dec 5, 2026, 8:55 AM MT (clock read at writing).

## What the card asks (game-plan/ENEMIES-lords.md, V3)

"Paint a separate pike row rising, standing and sinking; the safe gap has no pike silhouettes." Two rows on one broken diameter with a gap at the ring's middle; "Upright pikes block but do not hurt"; "The pikes are iron props, never a new regular or an add". Every figure of the card that the scripts use is read from `src/data` (`enemy-card-measures.json`, `enemy-cards.json`): none is typed.

## The takes (2 made, 2 kept)

- `original/t1_look.png` (the tool's file, untouched; sha256 `4751f2450fb1636c1f10ba2d94b6df69e73909e7887dd9074390fe7ddda0fa1d`), GENERATED with `gpt_image_2_6_flare`, named in the call; passed in: `references/approved/Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png` as a style reference. One clump of five iron pikes in four states: breaching, half risen, nearly up, standing and locked by a bar.
- `original/t1_band.png` (the tool's file, untouched; sha256 `706d3ef7f3b8c7e7d001ae71f2a9cd62afb05677008ba223c9a121fe8f6594c1`), GENERATED with `gpt_image_2_6_flare`, named in the call; passed in: `original/t1_look.png` as a style reference. One flat band of broken paving seen from over it, running off both edges of the picture (the lead's ONE take, 8:29 AM MT).
- The prompts whole are in `original/prompts.json` (written by `make-prompts.py` before each take). No shadow is painted into either.

## The cut (`cut-keys.py`, `keys.json`, `keys/index.json`)

- `python3 assets-src/body-la1-castellan-vane-pikes/cut-keys.py` (after Vane's `make-part.py`: it reads his px a L). It finds the four figures of the look take by the empty columns between them and lays each on a WORKING canvas at the take's own size (400 by 1100, foot 200, 800: `keys.json`, `work`) with the middle of its five pikes on the foot's column and its ground line on the foot's row.
- THE ANCHOR is the ground line: where the shafts go into the chips, read by eye at 300 percent on the take (`keys.json`, `groundY`, with its words). It is the row's spine. The front half of the collar of chips lies before it, and `keys.json` names that for each key in `ground`.
- ONE SCALE: the figures are held to the standing clump by the pitch of their five pikes (`keys/index.json`, `factor`): `rise-1` 1.0775, `rise-2` 1.0338, `rise-3` 0.9935, `stand-1` 1.0.
- THE BAR RUNS OFF BOTH SIDES of `stand-1` (the floors' builder's line: the bars of neighbour clumps meet end to end and the join shows otherwise). `cut-keys.py` (`bar_off`; `keys.json`, `barOff`, with its words) takes the bar's end cap off and lays the bar's own plain iron on outward, mirrored, to half the clump's pitch and 6 px more. MEASURED on the working canvas: the bar reached 137 px left and 140 px right of the foot and now reaches 149 px on both; half the pitch is 143.44 px. The paint is the take's own iron moved; no pixel is drawn by hand.
- THE HEIGHT, RULED (`keys.json`, `height`: 1.17 L, a marked PICK the lead ruled YES at 8:29 AM MT: "the mounted knight's helmet, a pick, marked, shown to Brandon"). The plan names no height for the row.
- THE PART'S OWN SIZE: every key is brought down from the working canvas by one share (0.45063) to Vane's px a L (276.82: his `reference.heightPx` over the Lord row's drawn length), so that the standing clump is 324 px from its ground line to its tallest tip (`keys.json`, `reference.heightPx`; MEASURED after the cut: 324 px). The canvas is 187 by 502, the foot 91, 361 (`keys.json`, `canvas`; the script stops if either number parts from what it works out); the foot lies 0.026 and 0.049 px off a whole pixel. WHY: at the take's own size the keys were over four times the picture memory, sharper than the lord who raises them, and land 1's row has little left (the sheets' builder's ledger).
- MEASURED (`keys/index.json`, px of the canvas): `rise-1` 73 high over the line, 150 wide, 23 under it; `rise-2` 165 high over the line, 144 wide, 22 under it; `rise-3` 237 high over the line, 142 wide, 21 under it; `stand-1` 324 high over the line, 143 wide, 21 under it.

## The band of broken paving (`keys.json`, `band`; `cut-keys.py`, `band_keys`)

- THE RULING (8:29 AM MT): "a flat band of broken paving as wide as the footprint (0.8 L) under the pikes ... it must not read as a danger mark (no red, no line of a mark), it comes with rise-1 and goes with the sinking, and the gap stays clean paving."
- IT IS ITS OWN KEYS, NEVER BAKED UNDER A CLUMP: the scene thins the part of a clump over its foot where a body lies behind it; the ground is not thinned. Three keys, `band-1` to `band-3`, each one clump's step of the band on the clump's own canvas and anchor, taken by turns along the row (clump n takes key n modulo three).
- A key is two strips of the take, one behind the ground line and one before it, lapping under the chips. Each strip is cut along the dark earth between the stones (the cheapest way down between two columns: `seam`), a little wider than the clump's step, so that neighbours lap; where no way of earth alone ran, the cut crosses a stone and lays the take's own darkest colour along it, so that the stone reads as a broken one (`keys/index.json`, `band.keys.*.dearest`).
- THE DEPTH is the card's: the footprint is read from `src/data/enemy-card-measures.json` (never typed) and the band's body, the median of its edge, is made as deep; its loose stones lie a little beyond. MEASURED on the laid row (`proof/row-sheet.json`): 0.8 L deep in the wide window, 0.8 L on the upright phone, against the card's 0.8 L; 2.05 L and 2.05 L bare between the band's two ends at the gap (the card: 2.1 L).
- MEASURED (`keys/index.json`, px of the canvas): `band-1` 122 behind the line, 120 before it, 16 and 17 over half a step to the sides; `band-2` 120 behind the line, 117 before it, 16 and 14 over half a step to the sides; `band-3` 116 behind the line, 120 before it, 15 and 16 over half a step to the sides.
- NO RED and no line of a mark is in it: grey stone and dark earth, a ragged edge.

## For whoever lays it

- `part.json` (written by `make-part.py`): 7 frames, pack `la1`; size 324 px for 1.17 L; anchor [91, 361]; the sets `rise` (three keys), `stand` (one), `band` (three). PICK (`make-part.py`, `KIND`, `LOOK`): the look is asked as kind `solid`, look `la1_castellan_vane_pikes`; the kind is the scene's own for a raised barrier; no plan line names the look and the floors' builder may ask another name. A clump's frames say `lies: stands`, the band's `lies: flat` (FrameStand of `src/contracts/world.ts`); no `top` is given (the shafts stand apart).
- THE STEP from clump to clump is `clumpPitchPx` (129.27 px of the canvas) AT MOST, not the key's box: the collar, the bar and the band lap the neighbour. A half of the row takes as many clumps as close it (its length over that pitch, rounded UP), spread evenly.
- THE BAND lies flat on the floor under every body and under the clumps, on the clump's own anchor; it is never thinned and nothing stands behind it. It is there from the first rising key's first tick to the last sinking key's last tick; none is laid in the gap.
- THE CLUMP is one thing among the bodies, by its spine, and GIVES WAY as the standing solids do (the lead's ruling of 8:29 AM MT; the cut is the scene's: the scene builder's branch for T48, which I have read about and not run).
- THE SINKING IS NOT A SET: it is the rise's three keys from last to first (the giants' painter's rule: a set not painted anew is left out and said here).
- NO EDGE AND NO FLASH: the row is a prop and is not hit; its dark outline is in the painting.

## The clock (60 ticks a second; read from src/data by `row-sheet.py`)

- The strike is 21 ticks and the Heavy falls on tick 11; the lords' frame stands the prop from tick 12 to tick 79 (`src/sim/boss/lords/vane.ts`, strike; READ, not run).
- THE RISE: the three rising keys 3 ticks each from the prop's first tick, so that the locked row stands on the strike's last tick.
- THE FIRST TIP IS LEFT AS BUILT AND NAMED (the lead, 8:36 AM MT): it stands on tick 12, one tick after the Heavy (tick 11; the card: "At 0.18 s: first pike tip"), since on the Heavy's own tick there is no prop to paint; the keys are laid so that the rise can start a tick earlier, and the ready cure is a row for the mapper.
- ONE SINKING, 9 TICKS, PLAYED BOTH WAYS (the lead, 8:29 AM and 8:36 AM MT): over the last 9 ticks before the prop's `until` (the first tick after the recovery), so that iron shows only while the row still blocks; or, after an early end (a gate, a death, a Rise again, which takes the row at once), over the 9 ticks from the tick it was taken, as a picture that blocks nothing (the scene's, asked for T49).

## The sheets at the game's size (`proof/`, written by `row-sheet.py`)

`python3 assets-src/body-la1-castellan-vane-pikes/row-sheet.py 8 "<the tree of the stills>"` after `node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --base /out/work/rider/assets/ --lance 59 --few` and the same with `--window phoneUpright` (the floor and the knight are the build's scene on a step of my ride, once with him and once with him laid off the picture). The 8 is the ring's radius in L by the lords' builder's probe: STATED, his.

- `proof/Dusk Knight - Castellan Vane's pike row before and behind, upright phone - 2176x867.jpg` (670,950 B)
- `proof/Dusk Knight - Castellan Vane's pike row before and behind, wide window - 1816x812.jpg` (547,032 B)
- `proof/Dusk Knight - Castellan Vane's pike row closed across the ring, upright phone - 1215x1814.jpg` (838,225 B)
- `proof/Dusk Knight - Castellan Vane's pike row closed across the ring, wide window - 1956x1430.jpg` (1,044,311 B)
- `proof/Dusk Knight - Castellan Vane's pike row rising and sinking by the game's clock, wide window - 2888x998.jpg` (971,624 B)
- `proof/row-sheet.json`: what the script measured.

MEASURED by the script before it writes (it stops otherwise):

- Wide window, the row 1.17 L high: 15 clumps a half; between two pikes of one clump 2 to 3 px bare, between two clumps 2 to 3 px; the widest hole in the line of chips 0 px; no bare hole in the band between two clumps; the gap 2.11 L between the innermost shafts, 2.05 L between the chips, 2.05 L between the band's ends (the card: 2.1 L).
- Upright phone, the row 1.17 L high: 15 clumps a half; between two pikes of one clump 3 to 4 px bare, between two clumps 2 to 3 px; the widest hole in the line of chips 0 px; no bare hole in the band between two clumps; the gap 2.12 L between the innermost shafts, 2.06 L between the chips, 2.05 L between the band's ends (the card: 2.1 L).
- No two pictures set side by side on a sheet are equal; on the clock's sheet each key gives one picture and no two keys the same.
- STATED: the thinning on the sheet of before and behind is this script's stand-in of `src/scenes/level/give-way.ts` (the foot whole; the part over it at the plan's share `effect_in_mark_alpha`, 0.4, in the columns a body lies behind; the ramps). The scene's own cut is not run here.

## What a fresh eye would fault (kit/FAULTS.md)

1. ONE THING READS AS ANOTHER: the band reads as a strip of dark cobbles, or the footing of a low wall, more than as paving the pikes broke through: its stones are rounded, set in dark earth, and on LA1.4's open ground it is darker than the floor about it. Cure: judge it on the lord's ward of flagstones once that is laid; if it still reads so, one take of split flagstone slabs in the ward's own colour.
2. FLICKER OR POP: the band comes whole on the first rising key's tick, under tips that barely show, and goes whole on the last sinking tick. Cure: the laying fades it over the first key's 3 ticks by the game's clock (a line of the laying, no picture), or one take of the band cracking open in three keys.
3. DOES NOT MATCH (one clump repeated): the tips' heights repeat every five pikes and the band every three clumps; the eye finds the beat along a long row. Cure: one take of a second clump with other heights, the laying taking the two by turns.
4. VISIBLE SEAM OR EDGE, the band: where a strip's cut crosses a stone the stone ends in a dark lip, and at the row's two ends the band ends nearly straight. Not seen at the game's size on the sheets; it would show at a close view.
5. FLICKER OR POP: `rise-1` is scaled up by its pikes' pitch and its collar is a little wider than the standing clump's; the collar changes by a pixel or two of the canvas from key to key of the rise.
6. MOTION THAT STUTTERS: the rise is three keys of 3 ticks; the locked bar is there from one tick to the next. Not judged in motion: no clip is made (no film is committed).
7. PICTURE OUT OF STEP WITH THE CARD: the first tip stands one tick after the Heavy. Left as built and named by the lead's ruling; no eye sees one tick.
8. VISIBLE SEAM OR EDGE, at the row's two ends: the bar ends cut, with no cap, a little past the last pike. Not seen at the game's size on the sheets.
9. NO SHADOW under the row: none is painted into a key (the giants' painter's rule) and the sheets lay none.
10. THE FLOOR of the sheets is LA1.4's open ground; the lord's ward of flagstones is not laid, so neither the chips nor the band are seen against paving.

## Not done

- Nothing lays the pikes or the band in the game: the floors' builder's picket stands in until he lays these keys; the band needs a layer under the bodies.
- No pack holds a frame: the sheets' builder packs the part with Vane, once.
- No test of this folder: the giants' painter's test of keys (`tests/world/bodies/big/keys.test.ts`) names its bodies by a list and this part is not in it.
