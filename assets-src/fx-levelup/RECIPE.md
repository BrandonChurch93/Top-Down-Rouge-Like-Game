# fx-levelup: the paint of the Level Up moment (sheets only)

No take is in this folder: nothing here was made by a picture model. The sheets are drawn by a script over stills of the built page. Nothing of it is cut into the game.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `stills.mjs`: takes the stills. Run from a built tree of main (here a worktree of main bb9f84f1 with its own node_modules and `dist`): `node <this folder>/stills.mjs <wide|phoneUpright> <ride json> <steps, comma> <out dir>`. For each step it saves `<window>-<step>.png` (interface on), `<window>-<step>.field.png` (interface off) and `<window>-<step>.json` (view, rider, xp, tick).
- `sheet.py`: lays the paint and the stand-ins over those stills and makes the sheets. `DK_MAIN=<short sha of the stills' main> python3 -u assets-src/fx-levelup/sheet.py`. Other names it reads: `DK_STILLS` (the folder of the stills), `DK_OUT` (default `proof/`), `DK_ADDENDUM_REF`.
- `faults/`: my own list of faults for each sheet, written after looking at the sheet; the script prints it at the sheet's foot.
- `proof/`: the nine sheets and `level-up-measures.json`.

## What the script reads by name, and types none of

- The times and shares `level_up_*`: the lines of `kit/addenda/037-level-up-is-a-moment.md` (from the tree, else from `origin/lead/addenda-037`).
- The layout: the plan's lines the addendum quotes (its line 86 computer, 87 upright phone). The danger colours: its line 117.
- The HUD's boxes: `src/ui/layouts/hud/hud_wave_<shape>.json`. The colours: `elite_rim_gold_rgb`, `veteran_ring_light_rgb`, `elite_rim_dark_rgb` of `src/data/settings.json`. The words: `run.card.title` of `src/data/text.json`. The typeface: `public/assets/ui/fonts/Vollkorn-wght.ttf`.
- Seed 20261202 deals the sparks. No wall clock, no Math.random: every state is a function of the moment's own time.

## The picks of the look

All in the `LOOK` table at the top of `sheet.py`, each with a line saying what it sets. They are PICKS of mine for the sheet; none is a setting of the game until the lead's look.

## The stills of these sheets

Main bb9f84f1, ride of la1-1 at start zoom 0.75, the step before a level: computer steps 360 (pale) and 7732 (dark), upright phone 3674 (pale) and 12380 (dark). Land 1 has one floor; pale and dark are the palest and the darkest of the ride's level-up moments by the drawn field under the paint.

## What the script proves before it saves

- every pair of stills set side by side differs (it dies on two equal);
- the ring's radius and middle are read back from the drawn still;
- the XP bar as drawn lies on the layout's box;
- the sparks alive never pass `level_up_sparks_most` (it dies if they do);
- nothing of the paint is left at the choice's end;
- the paint raises no pixel past its palest gold (it dies if it does);
- no sheet reaches 3,000,000 B (it dies if one does).
