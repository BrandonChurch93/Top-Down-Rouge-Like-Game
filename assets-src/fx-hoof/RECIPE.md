# Recipe: the Badger's hoof-dust, the kick (`fx-hoof`)

Kept by effects_painter (Q7). Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). ONE take, by the lead's ruling of Dec 7, 2026, 9:50 AM MT on the film of the hoof-dust K ("THE FILM LOSES K. RULED by my ruling of 8:09 AM (b): YES, ONE take as you describe it (two or three small shapes of dry earth thrown back from a hoof, the dark outline of the game, its angle; laid small and whole at the hind hooves early in the stride and gone quickly, one firm beat a stride); a sheet before any build, on the fill of a tell and on bare earth, computer and upright phone at true size, beside the game as it is"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. No `part.json` stands here, so the packer leaves the folder out; the page's still tool lists the cut pieces in its own COPIED pack alone (`src/world/effects/dev/still.mjs --scratchpieces`), and nothing of the game draws them.

## The plan and the rule

- game-plan/boss-cards/LA1-borderland-keep.md l.93 (Hold Still, Sees): "a small ring of hoof-dust puffs under the horse with every stride. When the horse stops, the puffs stop". l.245: "the hoof-dust shows him why it works".
- The rules count the ticks he has stood (`src/sim/boss/bombardier-la1.ts`, HoldStillOwn.still). Nothing of the rules is read by this folder.

## What is here

- `original/t1_hoof_kick.png`: the picture as the tool handed it, bytes untouched (never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `passed-in/`: the two pictures passed in.
- `cut.py`: cuts the six pieces by the alpha (the haze of alpha 1 to 11 left out, 43,997 px), nothing scaled, nothing repainted: `pieces/kick-1-young.png` to `kick-3-young.png` (the instant after the hoof struck), `pieces/kick-1-late.png` to `kick-3-late.png` (the same three a moment later), and `pieces/index.json` with what it measured: each box in the take, its size, its painted px and THE ROOT (where the hoof struck; PICK: the middle of the lowest tenth of the paint of the piece's right third: the take was asked with the root at the lower right, the dust thrown back to the left).
- `firm.py`: NO TAKE. Grows the outline of each cut piece outward by code, in the piece's own outline colour, to the breadth of the dark edge the bodies wear (`edge_dark_L`, game-plan/BALANCE-feel.md l.214, read by name from src/data/settings.json) at the size the sheet lays it: `firm/kick-*.png`, `firm/index.json` (the outline before 7 or 8 px of the take, after 13 px; 12.74 wanted).
- `hoof_dust_film.py`, `proof/`, `faults/`: the film and strip of K (the offer before this take, LOST by the lead's look of 9:50 AM MT) and, newer, the sheet of the kick.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 1536x1024, RGBA (not 16:9).
- Passed in, two pictures: (1) `passed-in/EN4-3-crop.png`, the cut of `references/approved/Dusk Knight - Approved - EN4 - Borderland Keep bosses A - 1672x941.png` (git blob f76ea397), the box 1110,140 to 1672,880: the Powder-Badger (EN4-3) alone, the same file the kegs' takes passed in (`assets-src/fx-keg/passed-in/EN4-3-crop.png`), for the painted style and the dark outline; (2) `passed-in/horse-gallop-1.png`, a copy of `assets-src/mount-destrier/keys/horse-gallop-1.png` (a kept key of the knight's horse, the knight's painter's own file, read and not written), for the weight of the outline and the size of one hoof. The prompt forbids any horse, hoof, badger or character in the picture. Nothing rejected was passed in.
- The skills `media` and `user:reference-derby` were loaded in this job before the take.
- Date: Dec 7, 2026, 10:11 AM MT (the clock read after the tool answered).

## Takes: 1 made, 1 kept as a working picture (the tripwire of 12: 1)

| take | file | bytes | sha256 | size | kept |
|---|---|---|---|---|---|
| 1 | `original/t1_hoof_kick.png` | 1,569,696 | ff204836363a00ad9e586323e3dd736de9f96f4966dde8edc6a81feb47c21de6 | 1536x1024 RGBA | YES, for the sheet |

- What was asked and what came: six pieces in two rows of three, none touching (`cut.py` proves no paint on a border between two cells): three young kicks (247x196, 275x199, 301x245 px) and the same three later (377x244, 399x276, 430x288 px), each a few billows of tan dust with a few dark clods (LOOKED AT, not counted by a program), every form in a dark outline (MEASURED by `firm.py`: 7 or 8 px wide at the piece's rim), thrown to the left from a root at the lower right. As asked. The mean colours of the pieces: (136,101,68) to (154,116,77).
- The danger colour (`research/round6/tools/danger_check.py` of main c1274b26, read by its path with no fetch): 268,128 px of body, 0 in the danger window, 0.000 percent: PASS. (The tool notes that the sheet is more than one body; no piece holds a px of the window, since the whole holds none.)
- On the picture: no letter, no number, no title word, no character, no brand. LOOKED AT at its own size on the page's flat ground colour.
- WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, before the sheet: (one thing reads as another) the billows are round and cloud-like, nearer a puff of smoke than thrown earth, and it is the clods and the tan that say earth; (does not match the approved picture) no approved picture shows hoof-dust, so it is matched to the Badger's painting by its outline and finish alone; (flat or plastic material) none seen at its own size. What the sheet finds of it in the game stands in `faults/` and in the report.

## The sheet of the kick (Dec 7, 2026, 10:33 AM MT; a scratch, nothing built)

- THE ORDER (the lead, 9:50 AM MT): "a sheet before any build, on the fill of a tell and on bare earth, computer and upright phone at true size, beside the game as it is".
- THE STILLS: `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets --scratchpieces assets-src/fx-hoof/pieces:la1:fx-hoof-scratch,assets-src/fx-hoof/firm:la1:fx-hoof-firm --hoof 13687,13712,13716,13721,13764,13768,13773 --hoofways bare,F,H --out out/work/hs_w`, and the same with `--windows phoneUpright --out out/work/hs_p`. One ride a window, the reins never let go, so the stride of tick 13762 falls on bare earth while the third throw's tell is still on. `--scratchpieces` lists the pieces in the run's own COPIED pack (under `--out`), a sheet each, by the pack's own px a L; `public/assets` is never written.
- THE DRAFT: `src/world/effects/dev/hoof.ts`, ways `F` (the cut pieces) and `H` (the pieces of `firm/`): the kick by the stride's own tick, its root on the hind hoof as the knight's rig marks it (`src/world/rider/rig.json`, `fallPlay.hoof`, the standing key), mirrored for a horse drawn looking left; the young piece, then the opened piece, both at one scale; whole until `thinFrom`, gone by `goneBy`. Each share of `HOOF_KICK` is a PICK of the sheet, none a number of the game.
- THE SHEET: `kick_sheet.py` (`DK_MAIN`, `DK_HEAD`): `proof/Dusk Knight - The Badgers hoof-dust, the kick of the one take beside the game as it is, on the fill of a tell and on bare earth, computer and upright phone at true size, a scratch - main c1274b26 - 1604x1487.png` and `proof/kick-measures.json`. It PROVES on the stills, and dies where it cannot: on every tick the three stills (the game as it is, F, H) are of one size and no two equal pixel for pixel; no px differs from the game as it is outside the box the page laid (1 px of leave); each side's offset from the laid side is written.
- WHAT A FRESH EYE WOULD FAULT: `faults/kick.txt`.
- THE TAKE AS A LOOK: `proof/Dusk Knight - The hoof-dust kick, the one take whole on a flat green, a working picture - 1152x768.png`: the take whole, laid on a flat green at three quarters of its file's size, nothing else changed.

## The film of the kick H (Dec 7, 2026, 11:03 AM MT; a draft on the dev page, nothing built; the film is committed nowhere)

- THE ORDER (the lead, 10:43 AM MT): "(c) YES, ONE film before any build: H beside the game as it is, through a tell and stopping, both windows, true speed then a quarter; say in its mail whether the young piece turning into the opened one pops and whether one kick a stride reads as a beat."
- THE STILLS (the two at once, never beside a tsc or a packer): `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets --scratchpieces assets-src/fx-hoof/pieces:la1:fx-hoof-scratch,assets-src/fx-hoof/firm:la1:fx-hoof-firm --halt 13766 --hooffilm 13676:130 --hoofway H --hoofbox 800,700,600,380 --out out/work/hf_w`; the phone: `--windows phoneUpright --hoofbox 480,1940,400,460 --out out/work/hf_p`. `--halt` lets the page's rider drop the reins at that tick (the dev page's rider alone; nothing of the rules).
- THE FILM AND THE STRIP: `DK_MAIN=<main> DK_HEAD=<head> python3 -u assets-src/fx-hoof/kick_film.py` (`DK_PROVE_ONLY=1` proves and makes neither). It proves on the drawn pictures before it makes anything (the cut, he is in it, one ride, they differ and no px differs past the piece's reach, through a tell, when he stops) and writes `proof/kick-film-measures.json`, the strip under `proof/` and, in `out/work/mail`, the film.
- THE FILM: 1818x458, 60 pictures a second, 10.83 s, 2,709,154 B: the ride once at true speed, then once at a quarter; four panes, each a part of its window's cut at 100 percent. It is SOFTER than the game (the cap of 3,000,000 B): MEASURED by reading it back, see `proof/kick-film-measures.json`. Six makes, one kept: the first three (a larger picture; true speed twice; the encoder's own sharing of the bytes) and the fifth (no picture built from the one after it) stood softer or no sharper and were deleted, none sent; the sixth is the fourth's recipe made again by the script as committed.
- WHAT A FRESH EYE WOULD FAULT: `faults/kick-film.txt`.

## The kick BUILT (Dec 7, 2026; the lead's order of 11:53 AM MT; a working picture, Brandon has not seen it)

- THE PART: `part.json` (part `fx-hoof`, pack `la1`): the six pieces of `firm/`, each by its root of `firm/index.json`, from `original/t1_hoof_kick.png`; size 247 px (the first kick's young piece as cut, `pieces/index.json`) for 0.601965 L = the horse's length of the knight's rig x `HOOF_KICK.wide` x `HOOF_KICK.room` (src/world/effects/hoof.ts). `tests/world/effects/hoof-dust.test.ts` holds the file to those names. The packer makes the frames; this folder commits no pack.
- THE PAINTER: `src/world/effects/hoof.ts`, the ring of the look `hoofDust` (a word proposed to the scene). The growth, the three kinds and the going are there, as ruled; no second take.
- THE MEGABYTES (MEASURED by packing twice to scratch folders, webp): +25,513 B of files, +32,768 B of picture memory once loaded, the la1 pack alone.
- To read the pack's bytes again: `node pipeline/art/pack.mjs --out <scratch folder>` with and without `part.json` in this folder, and the la1 line of each.

## The film of the built kick (Dec 7, 2026, 12:41 PM MT; the film is committed nowhere)

- THE STILLS: `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed /tmp/pk_with --halt 13766 --hooffilm 13676:130 --hoofway B --hoofbox 800,700,600,380 --out out/work/hb_w`; the phone: `--windows phoneUpright --hoofbox 480,1940,400,460 --out out/work/hb_p` (the pack made before by `node pipeline/art/pack.mjs --out /tmp/pk_with`). The way B is the game's own painter (src/world/effects/hoof.ts) handed the item a stride would be.
- THE FILM AND THE STRIP: `DK_MAIN=<main> DK_HEAD=<head> python3 -u assets-src/fx-hoof/kick_built_film.py` (`DK_PROVE_ONLY=1` proves and makes neither). It is `kick_film.py` with the built way and two proofs more, both read from the drawn px: the growth (the young piece spans more picture by picture, its lowest px kept against the root) and the going (four pictures, each weaker, then the game as it is). It writes `proof/kick-built-film-measures.json`, the strip under `proof/` and, in `out/work/mail`, the film.
- THE FILM: 1818x458, 60 pictures a second, 10.83 s, 2,710,620 B: the ride once at true speed, then once at a quarter. One make, kept. THE VIEW at the Badger's fight in this ride: 1.00 (MEASURED from the stills' facts: 80.00 px a L on the computer, 96.44 on the upright phone, the rows of pipeline/art/PACK.md l.147 and l.149 at 1.00).
- WHAT A FRESH EYE WOULD FAULT: `faults/kick-built-film.txt`.

