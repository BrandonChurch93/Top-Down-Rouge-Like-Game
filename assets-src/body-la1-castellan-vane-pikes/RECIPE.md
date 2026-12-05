# Castellan Vane's pike row (V3 Pike Wall): the clump, its keys and how it is laid

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Kept by knight_painter (Q4), by the lead's order of Dec 5, 2026, 3:44 AM MT (the lord's props with Vane) and its ruling of 7:16 AM MT, point 5 (the look is right; the clump as the part, laid by code side by side; the height not ruled). Written Dec 5, 2026, 8:26 AM MT (clock read at writing).

## What the card asks (game-plan/ENEMIES-lords.md, V3)

"Paint a separate pike row rising, standing and sinking; the safe gap has no pike silhouettes." Two rows on one broken diameter with a gap at the ring's middle; "Upright pikes block but do not hurt"; "The pikes are iron props, never a new regular or an add". Every figure of the card that the scripts use is read from `src/data` (`enemy-card-measures.json`, `enemy-cards.json`): none is typed.

## The take

- ONE take, kept: `original/t1_look.png` (the tool's file, untouched; sha256 `4751f2450fb1636c1f10ba2d94b6df69e73909e7887dd9074390fe7ddda0fa1d`), GENERATED with `gpt_image_2_6_flare`, named in the call; passed in: `references/approved/Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png` as a style reference. The prompt whole is in `original/prompts.json` (written by `make-prompts.py` before the take).
- It holds one clump of five iron pikes in four states: breaching, half risen, nearly up, standing and locked by a bar. No shadow is painted into it.

## The cut (`cut-keys.py`, `keys.json`, `keys/index.json`)

- `python3 assets-src/body-la1-castellan-vane-pikes/cut-keys.py` finds the four figures by the empty columns between them and lays each on a canvas of 400 by 900 with the middle of its five pikes on footX and its ground line on footY (200, 800).
- THE ANCHOR is the ground line: where the shafts go into the chips, read by eye at 300 percent on the take (`keys.json`, `groundY`, with its words). It is the row's spine. The front half of the collar of chips lies before it, and `keys.json` names that for each key in `ground`.
- ONE SCALE: the figures are held to the standing clump by the pitch of their five pikes. MEASURED (`keys/index.json`): `rise-1` factor 1.0775, 162 px high over the line, 331 px wide; `rise-2` factor 1.0338, 367 px high over the line, 320 px wide; `rise-3` factor 0.9935, 525 px high over the line, 316 px wide; `stand-1` factor 1.0, 719 px high over the line, 317 px wide. The standing clump is 719 px from its ground line to its tallest tip (`reference.heightPx`).
- THE BAR RUNS OFF BOTH SIDES of `stand-1` (the floors' builder's line by the lead, Dec 5, 2026, 8:24 AM MT: the bars of neighbour clumps meet end to end and the join shows otherwise). `cut-keys.py` (`bar_off`; `keys.json`, `barOff`, with its words) takes the bar's end cap off and lays the bar's own plain iron on outward, mirrored, to half the clump's pitch and 6 px more. MEASURED: the bar reached 137 px left and 140 px right of the foot and now reaches 149 px on both; half the pitch is 143.44 px, so two clumps a pitch apart lap by 12 px of the canvas. The paint is the take's own iron moved; no pixel is drawn by hand.
- FOR WHOEVER LAYS IT: four keys, one canvas, one foot anchor (`keys/index.json`: `canvas.footX`, `canvas.footY`); the step from clump to clump is `clumpPitchPx` of the canvas AT MOST (not the key's box: the collar and the bar lap the neighbour).
- THE SETS: `rise` (three keys), `stand` (one). The sinking is the rise's keys from last to first: not painted anew, so not a set (the giants' painter's rule: a set not painted anew is left out and said here).
- NOT WRITTEN: `part.json`. The part's size is its height, and the height is not ruled; no pack holds it.

## How the row is laid (`row-sheet.py`; a rule for whoever paints it in the game)

- The clumps stand side by side on the row's spine, each at the one scale the height gives. A clump's pitch is five times the pitch of its pikes (286.9 px of the canvas). A half of the row takes as many clumps as close it (its length over that pitch, rounded UP) and they are spread evenly over its length, so that the space between two clumps is never wider than between two pikes of one clump.
- The row is one thing among the bodies, by its spine: a body whose place is higher on the screen is drawn before it, one lower after it.
- THE CLOCK, as I would lay it (60 ticks a second): the strike is 21 ticks and the Heavy falls on tick 11; the lords' frame stands the prop from tick 12 to tick 79 (`src/sim/boss/lords/vane.ts`, strike). The three rising keys hold 3 ticks each from the prop's first tick, so that the locked row stands on the strike's last tick; the sinking is the same over the prop's last 9 ticks, so that iron shows only while the row still blocks.

## The sheets at the game's size (`proof/`, written by `row-sheet.py`)

`python3 assets-src/body-la1-castellan-vane-pikes/row-sheet.py 8 "<the tree of the stills>"` after `node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --base /out/work/rider/assets/ --lance 59 --few` and the same with `--window phoneUpright` (the floor and the knight are the build's scene on a step of my ride, once with him and once with him laid off the picture). The 8 is the ring's radius in L by the lords' builder's probe: STATED, his.

- `proof/Dusk Knight - Castellan Vane's pike row at two heights before and behind, upright phone - 2176x1394.jpg`
- `proof/Dusk Knight - Castellan Vane's pike row at two heights before and behind, wide window - 1816x1260.jpg`
- `proof/Dusk Knight - Castellan Vane's pike row closed across the ring, upright phone - 1215x2389.jpg`
- `proof/Dusk Knight - Castellan Vane's pike row closed across the ring, wide window - 1956x1910.jpg`
- `proof/Dusk Knight - Castellan Vane's pike row rising and sinking by the game's clock, wide window - 2888x926.jpg`
- `proof/row-sheet.json`: what the script measured.

MEASURED by the script before it writes (it stops otherwise):

- Wide window, the row at Vane's shoulder (1.804 L): 10 clumps a half; between two pikes of one clump 4 to 6 px bare, between two clumps 2 to 3 px; the widest hole in the line of chips 0 px; the gap 2.12 L between the innermost shafts and 2.04 L between the chips (the card: 2.1 L).
- Wide window, the row at the mounted knight's helmet (1.17 L): 15 clumps a half; between two pikes of one clump 2 to 4 px bare, between two clumps 2 to 3 px; the widest hole in the line of chips 0 px; the gap 2.11 L between the innermost shafts and 2.06 L between the chips (the card: 2.1 L).
- Upright phone, the row at Vane's shoulder (1.804 L): 10 clumps a half; between two pikes of one clump 3 to 7 px bare, between two clumps 3 to 7 px; the widest hole in the line of chips 0 px; the gap 2.13 L between the innermost shafts and 2.04 L between the chips (the card: 2.1 L).
- Upright phone, the row at the mounted knight's helmet (1.17 L): 15 clumps a half; between two pikes of one clump 3 to 4 px bare, between two clumps 2 to 3 px; the widest hole in the line of chips 0 px; the gap 2.12 L between the innermost shafts and 2.06 L between the chips (the card: 2.1 L).
- No two pictures set side by side on a sheet are equal; on the clock's sheet each key gives one picture and no two keys the same.

The two heights are the sheet's own, to be ruled: Vane's shoulder (1.804 L: his shoulder line read by eye on his key `p2-rest-1`, as a share of the Lord's drawn length) and the top of the mounted knight's helmet (1.17 L over his place, read by eye on the wide still). STATED, both: a ruler laid by eye.

## Does the row take the floor's rule (a standing solid gives way to what lies behind it)?

Not as built. READ, not run: on main 5c604899 the scene has no row for a raised solid (`src/scenes/level/kinds.ts` l.599: small, medium, long, pillar). On the scene's branch for T48 (`agent/scene-t48` a4fddd60, not landed) a live barrier is an item of the kind `solid` with the look `barrier`, laid among the bodies by its anchor, and "a barrier gives way to nothing" (`src/scenes/level/model.ts` l.1775 to l.1781, the scene builder's PICK: the giving is worked from a painter's picture, of which a barrier has none yet; to undo, walk the barriers in decideGives). The sheet's right column is the rule as this script reads `src/scenes/level/give-way.ts` (the foot whole; the part over it at the plan's share `effect_in_mark_alpha`, 0.4, in the columns a body lies behind; the ramps): a stand-in, STATED.

## What a fresh eye would fault (kit/FAULTS.md)

1. ONE THING READS AS ANOTHER: at Vane's shoulder the whole row, as the scene lays a raised solid today, hides the knight behind it to his helmet and the Battering Rammer whole (the sheet of the two heights, middle column). Cure: the lower height, or the giving of the standing solids for a barrier (the scene builder's), or both.
2. EMPTY OR UNFINISHED AREA: the solid is 0.8 L wide and the line of chips far thinner (the diagnostic strip): a rider is stopped short of the paint on both sides, against nothing he can see. Cure: one take of a band of broken paving as wide as the footprint, laid flat under the pikes (ground alone: it hides nothing).
3. DOES NOT MATCH (one clump repeated): the tips' heights repeat every five pikes and the eye finds the beat along a long row. Cure: one take of a second clump with other heights, the laying taking the two by turns.
4. FLICKER OR POP: `rise-1` is scaled up by its pikes' pitch and its collar is a little wider than the standing clump's; the collar changes by a few pixels of the canvas from key to key of the rise.
5. MOTION THAT STUTTERS: the rise is three keys of 3 ticks; the locked bar is there from one tick to the next. Not judged in motion: no clip is made (no film is committed).
6. PICTURE OUT OF STEP WITH THE CARD: the first tip stands on tick 12, one tick after the Heavy (tick 11; the card: "At 0.18 s: first pike tip"): on the Heavy's tick there is no prop to paint. No eye sees one tick; named.
7. VISIBLE SEAM OR EDGE, at the row's two ends: the bar now ends cut, with no cap, a little past the last pike. Not seen at the game's size on the sheets; it would show at a close view.
8. NO SHADOW under the row: none is painted into a key (the giants' painter's rule) and the sheets lay none.
9. THE FLOOR of the sheets is LA1.4's open ground; the lord's ward of flagstones is not laid, so the chips are not seen against paving.

## Not done

- The height is not ruled; `part.json` is not written; no pack holds a frame.
- Nothing lays the pikes in the game: the look `barrier` is one for the Battlement Gargoyle's block and for these rows, and no painter is named for the rows.
- No edge and no flash pictures: the pikes are not hit.
