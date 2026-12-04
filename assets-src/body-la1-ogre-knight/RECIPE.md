# Recipe: the Ogre-Knight's keys (`enemy_la1_ogre_knight`, EN1-3)

Kept by bodies_builder (Q3). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in each call. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

STATE, Dec 4, 2026, 8:20 AM MT: THE LOOK ONLY. Two takes of the move sheet, each shown to the lead at the game's size before any sheet of keys (the lead's orders of 7:23, 7:27 and 8:04 AM MT: take 1 was ruled NOT his look as it stood, for the shield; take 2 was ordered; "no third without my word"). No key is cut, no `part.json`, nothing in a pack or in the game.

## The body in the plan

- `game-plan/ENEMIES-rosters.md`, Land 1, 3. Ogre-Knight: Heavy Shieldbearer, `Size: 1.4x`, Heavy health, Hit damage, Slow speed, first met at Level 2. Look: `EN1-3` take 2, "Towering green-grey tusked ogre in rusted plate pauldrons and open iron cap, wielding a spiked iron morningstar and a tall iron-bound wooden tower shield bearing a yellow-gold chevron".
- Its drawn length: 1.05 L, the row Heavy (`game-plan/BALANCE-feel.md` l.238; l.244: a `Size: 1.4x` regular uses the Heavy row). In the four windows at zoom 1.00: 84.0, 103.5, 101.3, 101.3 px (wide, iPad, upright phone, sideways phone; 80.00, 98.53, 96.44, 96.44 px a L). EN1-3's paint on the approved sheet is 448x475 px: the length is its height.
- Its keys by the plan (`game-plan/ENEMIES-behaviours.md`, the clip table, the column `Heavy (1.4x moves use planted weight)`): move 6, idle 2, arrival 3, wind-up 3, strike 3, recovery 3 (Shield Shove, the card under `### Heavy Shieldbearer`), hit 3, death 4: 27 keys. NOT BUILT: `src/world/bodies/plan.ts` reads the columns Regular and Elite today; the Heavy column is read with this body's rev.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` asked (the tool gave 2172x724, RGBA, a true transparent ground). MEASURED on the file's own `caBX` block (C2PA): `gpt-image-2.6-flare`, `digitalSourceType` trainedAlgorithmicMedia.
- Passed in, in this order: (1) `passed-in/EN1-3-crop.png`, the approved figure cut off the approved sheet by the sheet's own alpha and laid on white with a margin (496x523; the paint is 448x475), by `cut-approved.py`; it is a crop of an approved picture, not a made one; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else: no rejected direction, no working picture.
- `passed-in/EN1-3-crop-alpha.png`: the same cut on nothing, for the proofs.
- The prompt, whole: `original/prompts.json`, by the file it made.

## Takes: 2 made (the tripwire's count, a piece: move 2 of 12)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_move.png` | the look; move (the approved pose, then the six keys of the walk) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a286502f9e084f47f0b6e207fc6875d34e6e16fe8596a6064cc48b88790a71f1` | SHOWN AS THE LOOK, Dec 4, 2026, 7:59 AM MT; RULED by the lead at 8:04 AM MT: not his look as it stands (the shield narrower and more edge-on than EN1-3's, its tilt moving from key to key; the last key's lifted knee reads as a second ball). Not moved to `not-kept/`: the lead may rule between the two takes. 7 figures of 7 asked; at the tool's size 266x321, 275x318, 264x296, 253x328, 272x317, 262x291, 248x332 px |
| `original/t2_move.png` | the same sheet asked again: the shield's full face and width as on EN1-3 at one tilt through all the keys, the green-grey skin, the stance of EN1-3 in the first figure, the mace's ball clear of the knee | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ad5d131ea4a81726d10b804eb8832a975becdaf3a22a9d60212728af6229956a` | SHOWN AS THE LOOK, Dec 4, 2026, 8:08 AM MT; the lead's word is awaited, no key is cut. 7 figures of 7 asked, in one row, none touching; at the tool's size 283x286, 264x296, 262x272, 246x321, 267x300, 268x280, 249x332 px |

Each take was looked at whole at its full size. Neither holds a title word, a brand, another game's art, a person, or a letter or number written as one. The chevron on the shield is EN1-3's own yellow-gold, an approved mark of the body, not the game's danger colour laid by a painter.

## What a fresh eye would fault (no number: the comparison sets do not exist; kinds of `kit/FAULTS.md`)

Take 2, beside EN1-3 and beside take 1:

- nearer to the approved picture than take 1 in what was asked: the shield's broad planked face is toward the viewer in all 7 figures with one broad chevron in its upper middle, at one tilt (it is a little narrower in the two passing keys, figures 4 and 7); the skin is green-grey; the first figure stands wide as EN1-3 does (283x286 at the tool's size: 0.99 wide to tall against EN1-3's 0.94; take 1's was 0.83).
- still does not match the approved picture: the first figure is no pixel copy (the shield's chevron sits a little lower and its rim is paler than EN1-3's; the loincloth is shorter).
- one key against the next, the size: the first figure crouches as EN1-3 does and the walk stands up out of that crouch, so with the sheet scaled by its first figure the walk's keys are 272 to 332 px tall against the first figure's 286: the two passing keys are 12 and 16 percent taller than the approved pose (at the wide window 94 and 97 px against the plan's 84). In take 1 they were 2 and 3 percent taller. A walk scaled to the plan's length by its tallest key would stand the contact keys under the plan's length instead.
- one key against the next, the mace: one ball in every figure and no second ball at the knee; in the two passing keys the ball lies before the lifted thigh and touches it.
- soft at source, as take 1: the figures stand 272 to 332 px tall on the sheet against EN1-3's 475.
- reads at the game's size, on the palest and on the darkest place of land 1's painted floor: an armoured brute behind a broad shield with one gold mark, a dark ball at the hip; the shield's face is the largest plain shape and stays where it is from key to key.

Take 1, as mailed at 8:04 AM MT: the first figure was not the unchanged copy asked (a narrower stance, 0.83 wide to tall against 0.94; the shield narrower and turned more edge-on, its chevron smaller and higher; the skin browner; the loincloth shorter); the shield's tilt and width changed from key to key; in the last key the knee's plate read as a second spiked ball; the figures 291 to 332 px tall against EN1-3's 475.

## Proof

- `proof/Dusk Knight - Ogre-Knight look, take 2, at the game size on land 1's painted floor beside EN1-3, four windows at 100 percent and wide at 300 - <W>x<H>.jpg` and `proof/look-measures-take-2.json`, by `look-proof.py original/t2_move.png original/t1_move.png` after `node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted` (the legend is on the picture). The floor is land 1's painted floor as the game's own window draws it at the run's first tick, cut at the palest and the darkest place of each window's still (the lead's word of 8:04 AM MT). MEASURED by the script before it writes: the approved figure's painted height is the plan's length within 1 px in every window (84 of 84.0, 103 of 103.5, 101 of 101.3, 101 of 101.3); each take holds 7 figures of 7 asked; 14 different pictures of 14; in every window the palest place and the darkest are two places.
- Take 1's own sheet, on the dev page's unpainted stand-in floor (the sheet mailed at 8:04 AM MT): `proof/Dusk Knight - Ogre-Knight look, one take, ... - 3114x1586.jpg`, `proof/look-measures.json`, made by this script as it stood at 122017fd.
