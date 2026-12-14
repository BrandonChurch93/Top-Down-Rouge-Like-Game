# ribbon.card: the state tag of a Level Up card

A WORKING PICTURE, NOT APPROVED. It is not called finished before Brandon approves the look sample.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What it is

`ribbon.card.png`, a PNG, RGBA: a cream ribbon with a gold rim and notched ends; the ends fixed, the middle a run. The order: the lead, Dec 9, 2026, 3:00 PM MT (fb1), with the kit builder's lines (a) to (e); the plan's lines are research/round7/compose/STAND-INS.md l.312 (level_up 131) and l.180 (O6). Its size, caps, run and inner edges stand in `ribbon.json`, as a plate's row of `assets-src/ui-kit/kit.json` says them, with the status `not approved`.

It is bound in NO row of the game. The kit builder binds it; this folder writes nothing of `binds.json`, `pipeline/art/ui_kit.*`, `public/assets/ui` or `src/`.

## How it is made

By script, with no generated take (takes made for this piece: 0, kept: 0).

    python3 assets-src/ui-ribbon-card/make.py            writes ribbon.card.png and measured.json
    python3 assets-src/ui-ribbon-card/make.py --check    makes both again and compares; exit 1 when one differs

The script reads no clock and no random number, and holds its numbers in `ribbon.json`. Its head says each step. In short:

- MADE OF `references/kit/parts/redraw/ribbon.card.png`, take 2 of the kit's earlier round (RO6; painted by look_developer_a; its model is not in the records read for this piece: UNKNOWN), sha256 in `ribbon.json`. The register's own word on it is a fault of its long run (references/kit/parts/kit_parts_status.tsv l.257). It stays where it is, untouched.
- THE RUN is one column, the median of the take's middle row by row, laid at every column between the caps: every column of the run is alike (held by the script). Each cap goes over into it evenly over its last `join` columns.
- THE FACE is found on the picture (brighter than a luma, solid, hanging together with a px of the middle, bounded by the rim's own dark line) and toned to THE CREAM: the take's px over the take's face, times the cream, channel by channel, so the take's light and shade stay.
- THE RIM keeps the take's px.

## Where each colour was measured (none is typed)

`ribbon.json`, `colours`, names for each its approved picture, its box and its rule; `measured.json`, written by the script, holds what it read. The approved picture is `references/approved/Dusk Knight - Approved - UI3-1 - Level up screen - 1672x941.png`, held to the sha256 of `references/approved/MANIFEST.sha256`.

- The cream: the letters of the first card's line "Damage +15%" of UI3-1, their px brighter than the ground they stand on.
- The gold: not changed. The rim of this picture is measured beside the rim of UI3-1's Evolve Ready tag and the frame of its third card: a low, a middle and a high of each, in `measured.json`.

Neither approved picture (UI3-1, UI17-1) shows a cream notched ribbon: UI3-1's Evolve Ready tag is a gold plate with clipped corners and its Mutation tag a dark pill. That is why the outline and the rim's relief are the take's.

## Picks, each with its reason (rule 24: decided inside the piece)

- PICK: a new picture by script; take 2 untouched (the kit builder's yes, Dec 9, 3:07 PM MT).
- PICK: the cream is that of UI3-1's cream letters, NOT the card's parchment as first said to the kit builder. Reason, MEASURED by the script (`measured.json`, `not_kept`): the parchment measures tan, and a face of it does not stand off the card's own parchment (seen on a scratch picture, on no sheet). STAND-INS l.312 says "a cream ribbon".
- PICK: caps wide enough to hold the notches and the join, the same left and right; `clear_from` is where the face begins in the rows of the notches' points (held by the script).
- PICK: the word on the cream in the kit's own ink, the style `ink_text` of src/data/ui/styles.json, for the look. Reason, MEASURED by look.py on the drawn stills: it holds no less contrast than the gold word holds on the dark pill today (the four colours are in `proof/look-sheet.json`).
- PICK: the look draws the four state tags the game has today (New, Evolve Ready, Mutation, Held). STAND-INS l.312 names a fifth, Found; no layout of the game holds one (the kit builder knows none either).

## The look sheet

    python3 assets-src/ui-ribbon-card/lay.py      writes trial.json, and lay.json and lay-wider.json under out/work/floors/ribbon/
    node tests/world/kit/stills.mjs --source --windows wide,ipad --out out/work/floors/ribbon/before level_up/hand_held_card
    node tests/world/kit/stills.mjs --windows wide,ipad --lay out/work/floors/ribbon/lay.json --trial assets-src/ui-ribbon-card/trial.json --out out/work/floors/ribbon/after level_up/hand_held_card
    node tests/world/kit/stills.mjs --windows wide,ipad --lay out/work/floors/ribbon/lay-wider.json --trial assets-src/ui-ribbon-card/trial.json --out out/work/floors/ribbon/wider level_up/hand_held_card
    python3 assets-src/ui-ribbon-card/look.py "<what the tree is>"

The stills are the game's own composer and painter, through the kit's trial of its stills tool ("the tool's trial, NOT a moment of the game"). `look.py` proves on the stills, before it writes the page, that the three states differ, that the ribbon is drawn (the drawn face is the measured cream), that the ink holds the contrast of today, and that no two panels of a card are equal; what it proved is in `proof/look-sheet.json`. What a fresh eye would fault is in `proof/look-faults.txt`, written by hand after the look, and on the sheet.

## What the look found, for whoever binds it

At the boxes of today the word stands over the notches: the pill's ends take less of a tag's room than the ribbon's notches do. `lay-wider.json` lays each state tag wider by that difference and sets the row over a card anew about its middle. It is a look of what the ribbon asks of a layout, not a layout.

## The look's stills made again by main's tool: the same bytes (Dec 9, 2026, 10:19 PM MT; row O2404 of work/OWED.md)

MEASURED: `tests/world/kit/stills.mjs` as main 988badfcc1f3260a6bc346f61221a67cef699955 holds it (read by gh api, no fetch; sha256 `29e0cc0dfcfd7ef196f96339f330d704e52e5cc5caa4b30686b5fe2ba809be4f`; it differs from this tree's in four lines for two, inside the path of `--other`) was laid as a scratch file beside the floors' tests, its bytes untouched, and the three runs above were made with it on the tree c4cf3f5a055fec21fad9fbb502d1bacaa98957cc. Each of the six stills (before, after, wider; the computer and the iPad) is, to the byte, the still the sheet was made of (the sha256 of each in `proof/look-sheet.json`). The scratch file and the stills are deleted; nothing of the kit's folder was written. The sheet stands on a run now, not on a reading.

## Not done

- No row of ASSETS.md: the sha holds this folder and the floors builder's record alone (the lead, Dec 9, 3:17 PM MT). A row is due when the picture is bound.
- Text 125 and 150, the phones (they keep the pill) and a state Found are not drawn.
- The approved pictures are not in a sparse tree: the script then reads them from out/work/approved/ under the same names (its head says how they are got), held to the same sha256.

## The two words on every git of a script (row O3855 of work/OWED.md; Dec 14, 2026). No take, no picture changed, the script not run

- K1's rule for the seats: every git, in a script as by hand, carries `-c gc.auto=0 -c maintenance.auto=false`. CURED in this folder: `look.py`, its one call, one line. Turned by one script of sed with the scripts of the floors' folders, 51 in all; the whole of it, its counts, its sums and the failing test first are told in `../floor-la1/RECIPE.md`.
- NOT RUN, before its cure or after it. Its text was parsed (python `ast.parse`), which is no run: its first run after this head is its proof.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
