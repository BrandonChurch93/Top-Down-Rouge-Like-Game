# Recipe: the Ogre-Knight's keys (`enemy_la1_ogre_knight`, EN1-3)

Kept by bodies_builder (Q3). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in each call. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

STATE, Dec 4, 2026, 8:03 AM MT: THE LOOK ONLY. One take, shown to the lead at the game's size before any sheet of keys (the lead's order of 7:23 and 7:27 AM MT). No key is cut, no `part.json`, nothing in a pack or in the game.

## The body in the plan

- `game-plan/ENEMIES-rosters.md`, Land 1, 3. Ogre-Knight: Heavy Shieldbearer, `Size: 1.4x`, Heavy health, Hit damage, Slow speed, first met at Level 2. Look: `EN1-3` take 2, "Towering green-grey tusked ogre in rusted plate pauldrons and open iron cap, wielding a spiked iron morningstar and a tall iron-bound wooden tower shield bearing a yellow-gold chevron".
- Its drawn length: 1.05 L, the row Heavy (`game-plan/BALANCE-feel.md` l.238; l.244: a `Size: 1.4x` regular uses the Heavy row). In the four windows at zoom 1.00: 84.0, 103.5, 101.3, 101.3 px (wide, iPad, upright phone, sideways phone; 80.00, 98.53, 96.44, 96.44 px a L). EN1-3's paint on the approved sheet is 448x475 px: the length is its height.
- Its keys by the plan (`game-plan/ENEMIES-behaviours.md`, the clip table, the column `Heavy (1.4x moves use planted weight)`): move 6, idle 2, arrival 3, wind-up 3, strike 3, recovery 3 (Shield Shove, the card under `### Heavy Shieldbearer`), hit 3, death 4: 27 keys. NOT BUILT: `src/world/bodies/plan.ts` reads the columns Regular and Elite today; the Heavy column is read with this body's rev.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` asked (the tool gave 2172x724, RGBA, a true transparent ground). MEASURED on the file's own `caBX` block (C2PA): `gpt-image-2.6-flare`, `digitalSourceType` trainedAlgorithmicMedia.
- Passed in, in this order: (1) `passed-in/EN1-3-crop.png`, the approved figure cut off the approved sheet by the sheet's own alpha and laid on white with a margin (496x523; the paint is 448x475), by `cut-approved.py`; it is a crop of an approved picture, not a made one; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else: no rejected direction, no working picture.
- `passed-in/EN1-3-crop-alpha.png`: the same cut on nothing, for the proofs.
- The prompt, whole: `original/prompts.json`, by the file it made.

## Takes: 1 made (the tripwire's count, a piece: move 1 of 12)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_move.png` | the look; move (the approved pose, then the six keys of the walk) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a286502f9e084f47f0b6e207fc6875d34e6e16fe8596a6064cc48b88790a71f1` | KEPT AS THE LOOK, Dec 4, 2026, 7:59 AM MT. Whether its six walk keys are cut is not decided: the lead sees the look first. 7 figures of 7 asked, in one row, none touching; at the tool's size 266x321, 275x318, 264x296, 253x328, 272x317, 262x291, 248x332 px |

The take was looked at whole at its full size. It holds no title word, no brand, no other game's art, no person, and no letter or number written as one. The chevron on the shield is EN1-3's own yellow-gold, an approved mark of the body, not the game's danger colour laid by a painter.

## What a fresh eye would fault (no number: the comparison sets do not exist; kinds of `kit/FAULTS.md`)

- does not match the approved picture: the first figure was asked as an unchanged copy of EN1-3 and is not one. Its stance is narrower (266x321 against 448x475: 0.83 wide to tall against 0.94), the tower shield is narrower and turned more edge-on, with its chevron smaller and higher on the face; the skin reads browner than EN1-3's green-grey; the loincloth is shorter. At the game's size (84 px) the shield's face is the part that reads, and it reads smaller than on EN1-3.
- one key against the next: the shield's tilt and width change from key to key (it is widest in figure 4); the morningstar swings forward and back by more than the walk asks; in figure 7 (the lifted leg) the knee's plate reads as a second spiked ball beside the morningstar.
- soft at source: the figures stand 291 to 332 px tall on the sheet against EN1-3's 475, so a key cut from this sheet is enlarged by about 1.5 before it is shrunk to the game's size; at 84 to 104 px it does not show, at 300 percent it would.
- reads at the game's size: an armoured brute behind a tall shield with one gold mark, a dark ball at the hip; the tusks and the cap are a few pixels.

## Proof

- `proof/Dusk Knight - Ogre-Knight look, one take, at the game size on land 1's floor beside EN1-3, four windows at 100 percent and wide at 300 - <W>x<H>.jpg` and `proof/look-measures.json`, by `look-proof.py` (the legend is on the picture). MEASURED by the script before it writes: the approved figure's painted height is the plan's length within 1 px in every window (84 of 84.0, 103 of 103.5, 101 of 101.3, 101 of 101.3); the take holds 7 figures of 7 asked, 7 different pictures.
