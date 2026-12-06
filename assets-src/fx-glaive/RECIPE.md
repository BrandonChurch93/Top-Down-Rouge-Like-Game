# Rime Glaive, the glaive: the sheet of the plan's words and a draft laid by script

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 6, 2026, 4:23 AM MT (the machine's clock). NO TAKE was made for this folder (the lead's order of Dec 6, 12:30 AM MT: each "on a sheet first with your faults and pick, then built red first"; a take only after the sheet is mailed and only by a line to the lead). Nothing here is loaded by the game: no `part.json`, no painter, in no pack.

## What is here

- `cut.py`: cuts the glaive from `assets-src/items/original/Rouge lite Game - Round 3 WE4 Icons - Clean - 1672x941.png` (sha256 `75b2ab77973ddbf216968511e2d08524b34106f1c777c27eff9681183a3ce000`; read where it lies, NO COPY made in this folder), by the box, the join and the sha256 of the id `rime_glaive` in `assets-src/items/recipe.json`; it types none of them and dies if the file's sha256 is another. It writes `pieces/glaive.png` (518x473 px, sha256 `ee325809c02797effa110b4aa0337547f0fb8b38ab7a0e9185eda4ad6997b01e`; no pixel repainted or scaled) and `pieces/index.json` (the two ends of its length, the butt, the blade's box and tip, the blade's two ice colours as read from its paint).
- `sheet.py`: makes the two sheets under `proof/` and `proof/glaive-sheet-measures.json`. THE DRAFT IS LAID BY THE SCRIPT ON BARE STILLS OF THE DEV PAGE, not by the game. It reads the plan's words by file and dies if a file does not hold them; it reads every size, speed and time of the game by name from `src/data/settings.json`; it refuses to lay a picture larger than its file; it proves before it writes a sheet that every picture differs from the bare still and every two of a row differ, and measures the drawn glaive's size and place on the picture itself.
- `faults/sheet.txt`: my own list of faults and my pick, written after looking at every row.

## PICKS of the draft (none is in the game)

- A is the icon whole, the smallest circle about it laid to `w_glaive_radius_L` less a rim of 0.04 (game-plan/BALANCE-weapons.md l.526 "glaive hit radius; Area scales it").
- B, THE DRAFT: the head 1.3 times A's (as the hatchets' other column). The glaive whole is already as wide as the hit circle, so the script takes 169 of the 642 px of its length out of the haft under the upper steel band (slid along the haft's own line, the two parts cross-faded over 4 px); the head is not touched (references/drafts/round-3/prompts/WE4_t1.txt l.13 "A short haft with a long hooked blade"). The shorter picture is made in the script's memory; no file of it is kept until it is built.
- 3 turns a second about the middle of the smallest circle about the picture (game-plan/sound/cues.tsv l.44 "flung flat from the hand ... the first turn of a spinning edge").
- LIFT 0.5 of `shot_flight_height_L`, as the stone and the hatchet, over the plan's shadow by its names (game-plan/BALANCE-feel.md l.200).
- Born at and caught at the knight's seat (`src/world/rider/rig.json`, STATED), on its lane after 1.0 L and off it over the last 1.0 L (cues.tsv l.44 and l.46 "caught in a leather gauntlet").
- The outbound trace: a stroke every 3 ticks, 1.5 ticks long, 0.03 L wide, gone in 18 ticks, in the blade's two colours; the way back: no trace, a corner of the blade's own ice shed every 3 ticks, gone in 20 (WE4_t1.txt l.13 "The outbound trace is a thin broken line and the return sheds small angular chips").
- The path is the sheet's own by the plan's words and names (speed, throw, second throw): straight out at the nearest body of the still and straight back; not the rules' flight.

## How to make it again

`python3 assets-src/fx-glaive/cut.py`, then the four bare stills (`src/world/effects/dev/still.mjs --bare`, level 5.3, zoom 0.75, key `900:stones1t20`, one window each into `out/work/gl_w_bare`, `gl_i_bare`, `gl_p_bare`, `gl_s_bare`; `assets-src/` whole in the checkout, or the knight and the land's ground are not in the pack), then `DK_MAIN=<the main the branch that made the stills holds> python3 assets-src/fx-glaive/sheet.py` (`DK_LOOK=1` writes the rows alone to /tmp for a look before the faults are written). The script refuses to write over a sheet that stands.
