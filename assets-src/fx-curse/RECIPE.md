# Recipe: the Blight Curse's vine and strike (`fx-curse`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_curse.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The sheet is parted at its widest clear gap, one above the other, into the vine and the strike. Both are scaled by 0.8 of the sheet's pixels; of the vine (1273 px long then) the middle 800 px are kept, its two ends cut square so that lengths of it can be laid end to end; it is set with the stem's row at its two cut ends (their mean) on the canvas's middle row, so that a length laid upside down still meets the next. The vine's dark stem and outlines, shut in by light within 13 px, stay dark paint (alpha from the light alone would make holes of them). The strike's radius at half of its round is MEASURED: 148 px.
- `pieces/`: `vine`, `strike` and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `vine`, `strike`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 800 px stand for `w_curse_jump_range_L` (the length of the vine piece; the vine is 159 px thick with its glow); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `curseVine` of `src/world/effects/open.ts`, joined as `cursePainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Blight Curse vine from body to body within the range of the data beside FX5-5 and FX7-1 at the game size - 4868x3443.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1672x941, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX5-5 - Blight attack - 1672x941.png` (git blob ee8fc064); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `CURSE`; `game-plan/BALANCE-weapons.md` l.140, the Blight Curse's row; `src/sim/weapons/blight_curse.ts`): the vine grows from the body it leaves and has reached the body it strikes at 0.35 of the jump's life; the strike is laid there from then on, growing from 0.6 of its size; both thin from 0.55 to 0.1. Whole lengths of the vine lie end to end, each a little longer or shorter than painted so that they end on the struck body, every other one upside down. Paint whole, light at 0.3.
- PICK (`cut.py`, `SHARE = 0.8`): the vine painted for the sheet was a hair's line at the size of the game (tried at 0.5: a thin light line); at 0.8 its stem and thorns are about a fifth of a L thick.
- PICK (the painter reads no size): the vine is as thick as painted for the range of the data, whatever the two bodies' distance.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_curse.png` | `vine`, `strike` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `8146d592af391a7972c99e2b351e61cee9755b0b020f31baf81eb66c27a43bcd` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1672x941): two pieces one above the other: a level thorny vine with a dark stem and a sick green glow; a round green splash of blight seen from above. No letter, no number, no body, no ground. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX5-5 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Low contrast: a green vine on the yellow-green grass of the proof's ground; the dark stem inside it is barely read at the size of the game.
- Does not match the approved picture: FX5-5's vines are thick, dark and thorned, wrapped round the bodies with dripping blight and bubbles; this is a thin lit vine between bodies and a round splash, wrapping nothing.
- Covers what must be read: the strike hides the middle of the Boar Raider it lands on for a moment.
- A short jump squeezes the one length of vine along its length; a long one shows the same length twice.
- The vine begins under the rider's disc: where it leaves his hand is the rider's painter's.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX5-5 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## The prompt, whole

### `t1_curse.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's blight attack: a dark thorny vine wreathed in sickly yellow-green light that leaps from one enemy to the next, with bursts of bright acid green where it strikes. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one wide landscape sheet of exactly 2 separate effect pieces, one above the other, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt.

Upper piece, a length of the curse's vine: one thorny vine lying exactly horizontal from the left to the right, about eight times as long as it is tall. A stem of bright yellow-green light, gently wavy but keeping to the middle line, with many short sharp thorns of the same bright green standing out on both sides, and a soft sickly green glow close round it. Its two ends are cut clean on the middle line, at the same height, so that copies of the piece can be laid end to end as one long vine. No leaves, no flowers.

Lower piece, the strike where the curse lands: a perfectly round splash of bright acid-green blight: a pale yellow-green heart, short thorny spikes of green pointing outward in every direction, a few small round bubbles and droplets round it. Round, the same in every direction, about as tall as its half allows.

Only blight colours: yellow-green, acid green, dark green. No purple, no orange, no blue, no red, no brown. Each piece glows against the black and its light falls off softly to pure black.
```

## The thread laid through the knight, Dec 10, 2026, 2:27 AM MT: one leaf of the game's own stills (a fault's row, no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working picture under the guard (fx20). No take was made. `thread_look.py` makes the leaf under proof/ from three stills of the game's own built page; its head says how (the ride by assets-src/fx-falcon/falcon_ride.mjs with `--weapon blight_curse --name curse`, the stills by assets-src/fx-pyre/pyre_views.mjs at each moment's step + 3, then the script with `--moments 2846,3391,8776`). The script breaks unless the stills are of the head named with a clean tree, each moment is a step on which the rules list ONE thread from the knight's own place, and that thread runs up the screen. It measures nothing on the picture and the leaf says so: the lines over the cells are the rules' own (the scan).

PICKS: AFTER 3 steps (the vine has grown out, the strike is laid); CELL 640 by 480 of the window's own pixels about the thread's middle; three moments of the first two and a half minutes of the ride, each a thread longer than 1.8 L within 25 degrees of straight up.

## The sweep of every shape rooted at the knight, Dec 10, 2026, 3:45 AM MT (the lead's fx50; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

How it is made again, one job at a time:
1. `node assets-src/fx-curse/rooted_ride.mjs --weapon <id> --level LA1.1 --window wide --out <dir> [--until N] [--set evolved]`: a ride of the real rules with that weapon as the starter, seed 20261202, and a scan of every shape listed. `--set evolved` sets the form for the list alone and writes the scan only.
2. `python3 assets-src/fx-curse/rooted_moments.py <scan> [--jumps] [--balls] [--after N]`: the kinds rooted at him and, for each, the step it runs to the right, down, to the left and up. `--jumps` for the Blight Curse, `--balls` for the two flails, `--after 0` for the Cathedral.
3. One build of the head (`node tools/build.mjs`), the tree clean.
4. `python3 assets-src/fx-curse/rooted_stills.py <moments> --replay <ride.json> --out <cells>`: one still a step of the built page, cut about the knight.
5. Look at every cell; write `rooted_verdicts.json` (through him yes or no, and what a fresh eye would fault).
6. `python3 assets-src/fx-curse/rooted_sheet.py --cells <cells> --lists <dir> --verdicts assets-src/fx-curse/rooted_verdicts.json --main <sha> --head <sha> --out assets-src/fx-curse/proof`: proves no two cells equal, every cell of the head clean and as large as its cut, then writes the leaves and `proof/rooted-sweep.measures.json`.

PICKS: NEAR 15 and WIDE 35 degrees, AFTER 3 steps (rooted_moments.py l.39 to 40); CELL 320, JUMP 480 px, LIFT 0.4 L (rooted_stills.py l.26 to 28); LABEL 600, CAP 40, LEAF 2500 px (rooted_sheet.py l.49 to 53). The root rule reads `rider_body_radius_L` of src/data/settings.json by name.

## The same steps before and after the scene's listing, Dec 10, 2026, 4:27 AM MT (the lead's fx51; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. The cells BEFORE: steps 1 to 4 of the sweep above, on the effects' line. For the Comet's blast: `rooted_moments.py <scan> --balls --blasts`.
2. The cells AFTER: the same moments and rides on a built page of a tree that holds the scene's listing (here a local trial branch, his head merged under this line; pushed nowhere), into a second folder.
3. Look at every pair; write `under_verdicts.json`.
4. `python3 assets-src/fx-curse/under_pairs.py --before <cells> --after <cells after> --main <sha> --verdicts assets-src/fx-curse/under_verdicts.json --out assets-src/fx-curse/proof`: proves each pair of one step and cut and not equal, names the equal steps, writes the leaves and `proof/under-pairs.measures.json`. Without `--verdicts` it writes working leaves for the look and no record.

PICKS: BLAST_OFF 0.3 L (rooted_moments.py l.40); LABEL 520, CAP 40, LEAF 2500 px (under_pairs.py l.41 to 44).

## The evolved forms on a page, Dec 10, 2026, 5:34 AM MT (the lead's fx52; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. A ride that REACHES the form: `rooted_ride.mjs --weapon <id> --level LA1.3 --window <window> --out <dir>`. The scan now holds the chests' and the recipes' events (`chests`) and the build at the end (`build`), so a ride that did not reach the form says why (src/sim/weapons/recipes.ts: the weapon at its cap, its relic held, a chest opened after).
2. `rooted_moments.py <scan> --form evolved --turns`: the moments of that form alone; `--turns` adds the earliest cut that is a whole turn about him (a sector whose half angle is the half turn), asked as `turn`.
3. The stills as before (`rooted_stills.py`); a `turn` is cut in the larger cell.
4. Look at every cell; write `rooted_after_verdicts.json`.
5. `rooted_sheet.py --cells <cells> --verdicts assets-src/fx-curse/rooted_after_verdicts.json --main <sha> --head <the page's sha> --windows wide,phoneUpright --no-list --tag "the evolved forms" --page "<what page>" --record rooted-evolved.measures.json --out assets-src/fx-curse/proof`: the same proofs as the sweep's, the list left out; a turn stands in a row of its own, one cell a window. `--kinds-of <sha>` reads the pairs from that commit's kinds.ts where another tree is checked out.

PICKS: none new (CELL 320, JUMP 480 for a turn, rooted_stills.py l.26 to 27; LABEL 600, CAP 40, LEAF 2500, rooted_sheet.py l.56 to 60).

## The iPad and the sideways phone, the Fireball's own blast, and the Thunder Bell's strike over him, Dec 10, 2026, 6:16 AM MT (the lead's fx52 and fx54; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. The rides as before, `--window ipad` and `--window phoneSideways`; the Fireball as the starter on `wide` and `phoneUpright`, the WHOLE ride (the first 6,000 steps give no blast across him).
2. `rooted_moments.py <scan> [--jumps] [--balls] [--blasts] [--form F] [--turns] [--after N]`: `--blasts` for the Comet Flail and the Fireball (a blast whose circle holds the knight: late in its tell and on its second live step, one below him and one above).
3. The stills as before (`rooted_stills.py`), one job at a time.
4. Look at every cell at true size; write `rooted_ipad_verdicts.json` (a row a weapon, a level, a form and a kind; `blast` is a kind).
5. `rooted_sheet.py --cells <cells>[,<cells>] --windows ipad,phoneSideways --no-list --tag "the iPad and the sideways phone" --page "<what page>" --record rooted-ipad-sideways.measures.json --main <sha> --head <the page's sha> --kinds-of <the page's sha> --verdicts assets-src/fx-curse/rooted_ipad_verdicts.json --out assets-src/fx-curse/proof`. The Fireball's leaf: the same with `--cells <a folder of the Fireball's books and cells alone> --windows wide,phoneUpright --tag "the Fireballs own blast, the computer and the upright phone" --record rooted-fireball-blast.measures.json`. A row of the kind `blast` is laid as a jump's row, its words under each cell.
6. `bell_stills.py --cells <cells> --main <sha> --head <the page's sha> --page "<what page>" --out assets-src/fx-curse/proof`: the cells named in its CELLS (found by the eye) side by side at their own size; it breaks where two are equal, where a cell is not as large as its cut, or where a cell is not of the page named, clean.

PICKS: GAP 6, EDGE 16 (bell_stills.py l.28 to 29); the others as before (CELL 320, JUMP 480, rooted_stills.py l.26 to 27; BLAST_OFF 0.3, rooted_moments.py l.40; LABEL 600, CAP 40, LEAF 2500, rooted_sheet.py).

## The Thunder Bell's strike under the knight, before and after (O2656), and what else lies over him, Dec 10, 2026 (no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. The ride: `node assets-src/fx-curse/rooted_ride.mjs --weapon thunder_bell --level LA1.1 --window ipad --until 6000 --out out/work/rooted/bell`.
2. The Bell's moments: `python3 assets-src/fx-curse/bell_moments.py out/work/rooted/bell/thunder_bell-la1-1-ipad.scan.json > out/work/rooted/bell/thunder_bell-la1-1-ipad.moments.json` (kept: proof/bell-under.moments.json).
3. The cells, once on the tree before the cure and once on the tree after it (each checked out and clean; the page is rebuilt from the tree checked out): `python3 assets-src/fx-curse/rooted_stills.py <moments> --replay out/work/rooted/bell/thunder_bell-la1-1-ipad.json --out out/work/rooted/bell/before` (and `.../after`).
4. `python3 assets-src/fx-curse/bell_under_sheet.py --before <dir> --after <dir> --before-head <sha> --after-head <sha> --main <sha> --page "<the two pages>" --over "<what the list still says>" --out assets-src/fx-curse/proof`.
5. What the scene lists over him on a step: `node assets-src/fx-curse/over_him.mjs --weapon thunder_bell --window ipad --steps 684,768,2068`.
6. The storm line: `node assets-src/fx-curse/storm_moments.mjs --weapon thunder_bell --window ipad --until 6000 --out out/work/rooted/bell/mutation_storm-la1-1-ipad.moments.json` (kept: proof/storm-over.moments.json), its cells by rooted_stills.py as in 3 (`--out out/work/rooted/bell/storm-before`), then `python3 assets-src/fx-curse/storm_stills.py --cells <dir> --main <sha> --head <sha> --page "<the page>" --listed "<what the list says>" --out assets-src/fx-curse/proof`.

PICKS: bell_moments.py l.25 to 27; bell_under_sheet.py l.32 to 35; storm_stills.py l.26 to 28; storm_moments.mjs l.52; over_him.mjs l.17.


## The evolved Lance and Greatsword on the iPad on level 3, Dec 10, 2026, 10:00 AM MT (my own row by rule 24; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. The rides: `node assets-src/fx-curse/rooted_ride.mjs --weapon knight_lance --level LA1.3 --window ipad --out <rides>` and the same with `--weapon greatsword` (one after another). MEASURED: the Lance 51,018 steps, Sunderlance from step 44,183; the Greatsword 47,529 steps, Crimson Oath from step 19,818; both end with the route clear, 5 chests each.
2. The moments: `rooted_moments.py <scan> --form evolved` (the Lance), `--form evolved --turns` (the Greatsword). A CURE OF THE SCRIPT WITH IT: a cut that is a whole turn is never taken as one of the four ways (`is_whole_turn`). The rules write a direction into a whole turn too, and on this ride the first whole turn was written up the screen: it stood in the cell of the way up, in the small cell, and had no cell of its own. The four leaves made before are not touched by it: in their records no cell of a way stands on the step of its turn (MEASURED from `proof/rooted-evolved.measures.json` and `proof/rooted-ipad-sideways.measures.json`); whether a LATER whole turn stood in a way's cell there was UNKNOWN when this was written; MEASURED at 10:43 AM: FOUR did (the section below).
3. The stills as before (`rooted_stills.py`), one job at a time, on the built page of the head.
4. Look at every cell at true size; write `rooted_ipad_l3_verdicts.json`.
5. `rooted_sheet.py --cells <cells> --windows ipad --no-list --tag "the evolved forms on the iPad on level 3" --floor "<words of the level>" --record rooted-ipad-level-3.measures.json --main 57b00891 --head <the page's sha> --verdicts assets-src/fx-curse/rooted_ipad_l3_verdicts.json --out assets-src/fx-curse/proof`. The sheet now takes ONE window (a leaf four cells broad, its title fitted to that breadth) and `--floor` (the level's standing words say "the first level on which a ride reached this form", which is not true of the iPad: its ride of level 1 reached both).
6. What the scene lists over him on a step: `over_him.mjs` now takes `--level`.

PICKS: none new (CELL 320, JUMP 480, rooted_stills.py; NEAR 15, WIDE 35, rooted_moments.py; LABEL 600, CAP 40, LEAF 2500, rooted_sheet.py).

## Four cells of the Crimson Oath on the earlier leaves were whole turns under a way's name: made anew, Dec 10, 2026, 10:43 AM MT (no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

FOUND, MEASURED from the moments the leaves of my record's entries of 5:34 and 6:16 AM were made of (`proof/rooted-whole-turns-found.json`: 16 cells of a way, 4 with the half angle of the half turn): the iPad on level 1 TO THE LEFT (step 36,876), the upright phone on level 1 TO THE LEFT (38,012), the upright phone on level 3 DOWN THE SCREEN (27,944), the computer on level 3 TO THE LEFT (29,399). Each showed a whole turn in the small cell under the name of a way. The sideways phone's cells and every other weapon's hold none (no other sector of a leaf is a whole turn). Those leaves are not made again; these two stand beside them.

1. The four rides anew, one after another: `node assets-src/fx-curse/rooted_ride.mjs --weapon greatsword --level <LA1.1|LA1.3> --window <ipad|phoneUpright|wide> --out <rides>`.
2. `rooted_moments.py <scan> --form evolved --turns` (with `is_whole_turn`): every cell of a way now has a half angle under the half turn.
3. `rooted_stills.py`, one page job after another, on the built page of the head, its tree clean.
4. The cells of each level in a folder of their own; `rooted_sheet.py --cells <the level's cells> --windows ipad,phoneUpright` (level 1) and `--windows wide,phoneUpright --floor "level 3 of land 1"` (level 3), `--no-list --tag "the four ways made anew where a whole turn stood under a way's name, level N, ..." --record rooted-turns-level-N.measures.json --verdicts assets-src/fx-curse/rooted_turns_verdicts.json`.
5. What the motes over him are: `over_him.mjs --weapon greatsword --window ipad --steps 36924,36855 --level LA1.1` (the heal's ring).

