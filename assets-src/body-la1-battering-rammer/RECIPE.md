# Recipe: the Battering Rammer's keys (`enemy_la1_battering_rammer`, EN2-2)

Kept by giants_painter (Q3B) by the lead's word of Dec 4, 2026, 9:04 AM MT ("it is yours from look to last sheet"; the folder is the painter's, the code under `src/world/bodies/` and the format of a regular's keys stay /root/bodies_builder's, read at its 977a6dbb3d9523aab1e7bbe315b131df78482982 without a merge). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in each call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE, Dec 4, 2026, 9:10 AM MT: THE FIRST SHEET ONLY (the walk), one take, shown to the lead beside EN2-2 at the game's size on land 1's painted floor before any other sheet is taken (the lead's order of 9:04 AM MT). No key is cut, no `part.json`, nothing in a pack or in the game. A WORKING PICTURE: what Brandon has not seen is not approved.

## The body in the plan

- `game-plan/ENEMIES-rosters.md`, Land 1, 7. Battering Rammer (l.90 to l.96): Telegraphed Charger, `Size: 1.4x`, Medium health, Heavy damage, Walk gait, first met at Level 3. Look: `EN2-2`, "Massive bare-armed scarred brute wearing a riveted wedge-shaped iron ram-plate helmet with coiled ram horns and a studded leather pauldron, charging bare-fisted with head lowered".
- Its look is the approved EN2's own painting (the lead, 9:04 AM MT: "no separate look take unless the first sheet does not hold").
- Its drawn length: the row Heavy of `game-plan/BALANCE-feel.md` l.238 (l.244: a `Size: 1.4x` regular uses the Heavy row whatever its health class), read from `src/data` by the scripts and typed nowhere.
- Its keys by the plan (`game-plan/ENEMIES-behaviours.md`, the clip table, the column `Heavy (1.4x moves use planted weight)`): move 6, idle 2, arrival 3, wind-up 3, strike 3, recovery 3 (the card `Ram, Telegraphed Charger`, l.203 to l.212), hit 3, death 4: 27 keys, seven sheets (STATED by /root/bodies_builder in its mail of 9:07 AM MT and read in the table: the Heavy column, not the Regular one).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` asked (the tool gave 2079x756, RGBA, a true transparent ground: 79 percent of its pixels clear, none solid on an edge of the canvas). MEASURED on the file's own `caBX` block (C2PA): `gpt-image-2.6-flare`, `digitalSourceType` trainedAlgorithmicMedia.
- Passed in, in this order: (1) `passed-in/EN2-2-crop.png`, the approved figure cut off the approved sheet by the sheet's own alpha and laid on white with a margin (516x464; the paint is 468x416), by `cut-approved.py`; a crop of an approved picture, not a made one; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN2 - Borderland Keep regular enemies 6 to 10 - 1672x941.png` (git blob a094785d9c3574483365535cbd6fa553de94d89a). Nothing else: no rejected direction, no working picture.
- `passed-in/EN2-2-crop-alpha.png`: the same cut on nothing, for the proofs.
- The prompts, whole: `original/prompts.json`, by the file each made, written by `make-prompts.py`; and under "The prompts, whole" below.

## Takes: 1 made (the tripwire's count, a piece: move 1 of 12; 12 is a tripwire, not a cap)

| File as asked | Clip | Take | Made | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|---|
| `original/t1_move.png` | move (the approved pose, then the six keys of the walk) | 1 | Dec 4, 2026, 9:10 AM MT | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `51dbed95f88b57e7cadc09324598399964cb80aadfc695b5d8aa674529087cbb` | KEPT, a working picture, SHOWN to the lead as the first sheet; no key is cut before the lead's word. 7 figures of 7 asked, in one row, none touching, none on an edge; at the tool's size 301x241, 269x290, 253x251, 201x318, 283x300, 234x258, 203x323 px |

The take was looked at whole at its full size. It holds no title word, no brand, no other game's art, no person, no letter and no number.

## What a fresh eye would fault (kinds of `kit/FAULTS.md`; no number of a comparison set)

- beside EN2-2: the first figure is no pixel copy (its lunge is a little longer and lower: 301x241 at the tool's size, 1.25 wide to tall against EN2-2's 1.13); the helmet, the horns, the studded pauldron, the forearm bands, the rag and the boots are EN2-2's in all 7.
- one key against the next, the size: the approved pose is a low lunge and the walk stands up out of it, so with the sheet scaled by its first figure the walk's keys stand 251 to 323 px tall against the first figure's 241; the two rising keys are a third taller than the lunge is tall and stand 7 percent over the plan's length.
- one key against the next, the legs: the far step (figure 5) differs from the near step (figure 2) by the trailing boot and the arms more than by the legs' swap.
- soft at source: the figures stand 241 to 323 px tall on the sheet against EN2-2's 416.
- reads at the game's size on the palest and on the darkest clean cut of land 1's painted floor: a ruddy bare-armed brute under a pale iron wedge with one horn's coil, the helm the largest plain shape, held low and forward in every key.

## Proof

- `proof/Dusk Knight - Work In Progress - Battering Rammer first sheet, the walk, at the game size on land 1's painted floor beside EN2-2, 100 percent and 300 - <W>x<H>.jpg` and `proof/first-sheet-measures.json`, by `look-proof.py <FACTS of a still> original/t1_move.png` (the legend is on the picture). The still is the game's own wide window in the committed replay `la1-1-none-seed-0`, made earlier by `src/world/bodies/big/dev/still.mjs` under `out/` (not committed; its FACTS file says fight 0, the moment `rest` at 0.5; its sha256 is in the measures). The figures are laid by the script: no shadow, no outline pair.

## PICKS

- PICK (`game-plan/BALANCE-feel.md` l.238, l.244; the way of `assets-src/body-la1-gargoyle-hound/part.json`, "longer than it is tall, so the length is taken and not the height"): EN2-2's paint is 468x416, longer than tall in its lunge, so the plan's drawn length is taken along its width. To undo: scale by the walk's standing height, which makes the lunge shorter than the plan's length.
- PICK (`game-plan/ENEMIES-behaviours.md`, the clip table, Move: Regular "near step, rise, far step, drop"; Heavy "6 frames ... Add the last heel plant and shoulder lag, not two identical holds"): the six keys in the order near step, heel plant, rise, far step, drop, shoulder lag, so that the six loop as one stride of two steps with the weight sunk after each.

## The prompts, whole

### `t1_move.png`

Image 1 is the character to draw, the Battering Rammer: a massive, broad, bare-armed brute with ruddy sunburnt scarred skin and huge knotted arms, whose whole head is hidden inside a riveted wedge-shaped iron ram-plate helmet, a tall plate of dull scratched iron that comes to a blunt point below the chin, with one small dark eye slit and a big coiled ram horn on each side of it. He wears a studded brown leather harness with one thick studded leather pauldron over his near shoulder and round iron studs down its strap, two riveted iron bands round his near forearm, a leather belt with a small brass buckle, a short tattered rust-red rag hanging from the belt, ragged shaggy brown hide trousers and heavy iron-shod leather boots. He carries nothing: both hands are bare clenched fists. Image 2 is the approved style sheet he comes from (he is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 7 full-body figures of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same wedge-shaped iron helmet and coiled horns, the same studded pauldron and harness, the same iron forearm bands, belt, rust-red rag, hide trousers, boots and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet or the lowest part of every figure resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no speed lines, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders, and no coloured outline or halo round any figure. The figures are drawn smaller than usual so that all 7 fit side by side in the one row with empty space between every two of them; the row is never broken into two rows.

Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, the same proportions (he is a little longer than he is tall). Figures 2 to 7 are the six keys of his walk cycle: not a charge and not a run, but the slow planted trudge of a very heavy brute between his charges. He walks hunched, the heavy iron helmet carried low and forward on a bull neck, the back rounded, the fists hanging clenched beside his thighs and swinging only a little, opposite to the legs. He lets his whole weight sink onto a leg before the other foot leaves the ground, and the rear shoulder lags a little behind each step. In figures 2 to 7 he stands taller than in figure 1, since he walks and does not lunge, but he is plainly the same man at the same scale: the helmet, the arms and the boots are exactly as large as in figure 1. Each of the six shows the legs in a plainly different place from the other five:
2. Near step: the LEFT leg (the one nearer the viewer) is stretched forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched back, toe on the ground. An open stride, the body at middle height.
3. Heel plant: both boots flat on the ground, the LEFT knee in front bent deep with the whole weight sunk onto it, the body at its LOWEST, the helmet dipped, the RIGHT leg behind still on the ground with its heel just peeling up. Clearly lower than figure 2.
4. Rise: he stands on the straight LEFT leg directly under the body, the body at its HIGHEST, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
5. Far step, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched forward, heel on the ground, and the LEFT leg (the near one) is stretched back behind the body, toe on the ground, its boot clearly visible trailing at the rear. An open stride with the legs swapped.
6. Drop: both boots flat on the ground, the RIGHT knee (the far one) in front bent deep with the whole weight sunk onto it, the body at its LOWEST, the helmet dipped, the LEFT leg (the near one) behind still on the ground with its heel just peeling up. Clearly lower than figure 5.
7. Shoulder lag: he stands on the straight RIGHT leg (the far one) under the body, the body at its HIGHEST, the LEFT leg (the near one) lifted in front with the knee bent and the boot just off the ground, about to stamp down, while the near shoulder and its studded pauldron still hang back behind the hips, a beat late.

The helmet, in every figure: it is exactly the helmet of image 1 and exactly its size, the same iron wedge with its one small dark eye slit and the same two coiled horns; it always hides the whole face, it is never lifted, never opened and never lost, and no second horn pair, spike or crest is added.

The hands, in every figure: bare clenched fists, empty. He holds no weapon, no log, no ram, no shield, no chain and no tool, and nothing hangs from his arms.

The skin, the leather and the rag, in every figure: the same ruddy scarred skin, the same brown studded leather and the same short rust-red rag as in image 1.
