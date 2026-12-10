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

## ADDED Dec 6, 2026, 4:52 AM MT: BUILT, the body in flight (the lead's ruling of 4:30 AM MT)

The lead: "RIME GLAIVE: B, the short haft (169 px of the haft out, the head untouched). ... The trace twice as wide over a 1 px dark edge: yes ... The chips on the way back stay as drawn. The icon on a card stays the whole cut; only the body in flight is B." And his rule for every thrown weapon: "a thrown weapon's body in flight may be cut shorter in the haft by script so its head reads at 100 percent in the closer view; the head's pixels are never touched and the card's icon is never touched". NO TAKE.

- `python3 assets-src/fx-glaive/cut_flight.py` makes `pieces/flight.png` (407x344, sha256 `d07c2969490a1149c155c778060556c67f8b84d421e8f72c994f816db0f94366`), `pieces/flight.json` and `part.json` with the very function the ruled sheet was made with (`shortened`): 168.65 of 641.78 px out of the haft. MEASURED by the script, which stops if it is not so: of the 36978 px of paint over the cut, 0 moved (211 px of alpha 0 lost a stray colour that no one sees); the farthest solid paint stands 236.84 px from the point it turns about, and 246.87 px stand for the hit radius (`w_glaive_radius_L`), so its paint lies within the hit circle less the rim of 0.04.
- `pieces/glaive.png`, the card's icon's cut, is read and not written.
- The part: pack `common`, one frame `flight`, its anchor the point it turns about. `public/assets/` and the packs' list are the sheets builder's alone: this folder commits neither.
- The painter: `src/world/effects/glaive.ts`; its test, red first: `tests/world/effects/glaive.test.ts`.
- `original/Rouge lite Game - Round 3 WE4 Icons - Clean - 1672x941.png` is a byte copy (sha256 `75b2ab77973ddbf216968511e2d08524b34106f1c777c27eff9681183a3ce000`) of `assets-src/items/original/`'s file, made by the script: the packer wants the untouched file a frame was made from inside the part's folder.
- The trace (0.06 L wide, twice the sheet's, over 1 device px of the plan's dark edge) and the chips are laid by code in the blade's two colours as `cut.py` read them: no frame more. The chips are flat triangles of the two colours, NOT corners of the blade's own paint as on the ruled sheet: a painter can lay no part of a frame, and the common pack has no room for six frames more.
- THE TRACE AND THE CHIPS LIE IDLE until the scene tells the glaive's way (the contract's line (B) of T52, `size2` 1 and `angle` on a flown circle): on the main of T51 the glaive and its shadow alone are laid.
- NOT BUILT, a row of the Phase 3 list by the lead's point 4: the broad arc of ice of the plan's draft picture.

### The sheet of the BUILT look (5:09 AM MT)

- The stills, one ride a window and its bare twin (four runs, two at a time, never beside a tsc or a packer): `node src/world/effects/dev/still.mjs --windows wide --level 5.3 --zoom 0.75 --out out/work/hg_w --keys "900:hatchets1t12R,940:hatchets1t12L,980:hatchets1t3L,1020:glaiveOt14L,1060:glaiveBt44L,1100:glaiveOt4L,1140:glaiveNt14L" --after 0` (then `--out out/work/hg_w_bare --bare`; then `--windows phoneUpright` into `out/work/hg_p` and `hg_p_bare`). The first run packs the art from `assets-src/` into `<out>/assets` (the others take `--packed <that folder>`); its `common/pack.json` is kept as `out/work/hg_pack_common.json` and the copy of the pack thrown away. The keys of this weapon: glaiveOt14L, glaiveBt44L, glaiveOt4L, glaiveNt14L (the dev page's stand-ins, `src/world/effects/dev/dev.ts`, flashHere).
- `DK_MAIN=06f459f6 python3 -u assets-src/fx-hatchet/sheet_built.py glaive` (`DK_LOOK=1` for the rows alone): `proof/Dusk Knight - Rime Glaive BUILT the short haft, the trace twice as wide over a dark edge, the chips on the way back, by the game's painter, computer and upright phone at the closer view - main 06f459f6 - 3064x1471.png` (807192 B) and `proof/glaive-built-measures.json`; the faults and the pick: `faults/built.txt`, written after looking.
- MEASURED by the script on the drawn stills against their bare twins: the shadows within 0.87 px (computer) and 0.44 px (upright phone) of the place the shape was laid at (0 wanted); the farthest paint of a body 0.984 and 0.985 of the hit radius from its wanted middle (1 the bound); THE FRAME IS DRAWN 1.077 AND 1.298 TIMES ITS FILE (57x48 px at the packer's 98.534446 px a L): the bound "never drawn larger than its file" is not kept until the sheets builder's `upToTimes` is in the packer and in this part.json.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## ADDED Dec 6, 2026, 6:46 AM MT: the trace as slivers (the lead's rulings of 5:22 and 5:47 AM MT; no take)

- `python3 assets-src/fx-glaive/deep.py`: reads the blade's own deep blue from `pieces/flight.png` (the darkest tenth of its bluest tenth of solid paint) and writes `pieces/deep.json`; the painter's `GLAIVE_CUT.deep` is held against it by `tests/world/effects/glaive.test.ts`. No picture is written.
- `DK_MAIN=06f459f6 python3 -u assets-src/fx-glaive/sheet_sliver.py` made the one sheet "trace built today beside the sliver" (790925e3) and `faults/sliver.txt`. IT IS NOT RUN AGAIN: it holds the picks of that hour and stops against today's painter (the wake that dies, 27decd36, and the way read from `size2`, 79d7ec5c, came after it). The same holds for `assets-src/fx-hatchet/sheet_built.py` since the tongue's cut (6e77c162). A mailed sheet is not made again.
- The proof of the wake that dies is a film, as ruled (never committed): `still.mjs --clip 4` on level 3 of land 1, computer and upright phone, mailed 6:11 AM MT.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
