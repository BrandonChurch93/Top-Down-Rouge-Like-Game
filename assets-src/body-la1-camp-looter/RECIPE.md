# Recipe: the Camp Looter's keys (`enemy_la1_camp_looter`, EN2-5)

Kept by bodies_builder (Q3; the lead's order of Dec 5, 2026, 3:44 AM MT: "land 1 in order: ... CAMP LOOTER"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 1:30 PM MT): THE LOOK ONLY, ONE TAKE, at the game's size on land 1's painted floor beside EN2-5, to the lead before any sheet of keys. No key cut, no part, in no pack, no line of code.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The plan's lines

- `game-plan/GAME-PLAN-catalogue.md` l.229: `enemy_la1_camp_looter`, Camp Looter, LA1, `Regular: Plunderer`, picture `EN2-5`, `Tougher: EN8-5`.
- `game-plan/ENEMIES-rosters.md` l.114 to l.120: "Size: 1x | Stats: Light health, Graze damage on warned rear Back Kick (once per life), Run speed (Sprint bursts when chased) ... First met: Level 6"; l.116 "Red-fox-folk cutpurse in ragged brown tunic and boots sprinting hunched forward with an overflowing iron-bound wooden war chest strapped to his back, spilling gold coins, a chalice, and pearls"; l.117 "bolts away in frantic Sprint zigzags, dropping stray coins"; the tougher tier from level 6 (l.119).
- ITS CARD, `game-plan/ENEMIES-behaviours.md` l.486 to l.500, Back Kick, Plunderer: frames 3 / 3 / 3 (W1 plants the lead foot and looks over the shoulder, W2 raises the rear leg, W3 leaned away; S1 to S3; R1 to R3). The column Regular of the clip table (l.624): move 4, idle 2, arrival 3, hit 2, death 3.
- THE RULES (read, not run): `src/sim/enemies/plunderer.ts` (the gaits Run and Sprint; one Back Kick a life).
- SIZE: the row Light of `game-plan/BALANCE-feel.md` l.236 (drawn length 0.70 L; among `Size: 1x` regulars the health class picks the row, l.244); read from `src/data` by `look-proof.py`, never typed; laid along his HEIGHT, as the other upright regulars.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order: (1) `passed-in/EN2-5-crop.png` (394x449; the paint is 346x401 in 10 pieces: the figure with the two coins that fall behind him, cut off the approved sheet by the sheet's own alpha, on white with a margin; by `cut-approved.py`; a crop of an approved picture, not a made one); (2) the approved sheet EN2 (git blob `a094785d9c3574483365535cbd6fa553de94d89a`). Nothing else; no rejected direction; no working picture.
- The prompt, whole: `original/prompts.json`.

## Takes: 1 made (the look). No piece is at 12 takes.

The lead's word for it: the order of Dec 5, 2026, 3:44 AM MT (one take of the look a body).

| File under `original/` | What | Take | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_move.png` | the look: the approved pose (the two falling coins left off), then the four keys of his run (near step, rise, far step, drop) | 1 | 2172x724, 1,381,294; Dec 5, 2026, 1:27 PM MT | `4902f48292d86a0e6fa0e7c6aeeabef109f481b0f73d5c3188fa796d174120c4` | THE LOOK, NOT YET A KEY SHEET. Looked at whole at its full size on white in two halves: five foxes, one a figure; no letter, no number, no brand, no other game's art, no real person. Colour: see below. |

## The look sheet

`MAIN=c2535c66 FLOOR_MAIN=1fe21cdc python3 assets-src/body-la1-camp-looter/look-proof.py original/t1_move.png`: one sheet under `proof/` (two rows a window at 100 percent, the palest and the darkest place of that window's floor; the wide window again at 300 percent) and `proof/look-measures-take-1.json`. The floor is land 1's painted floor as the game's own window draws it; its stills were made when this branch held main 1fe21cdc and not again since main moved (the sheet says so). MEASURED by the script: the approved figure's painted height is 56 px at the wide window (the plan's 56.0), 69 at the iPad (69.0), 68 at both phones (67.5); the take holds 5 figures of 5 asked, 5 different pictures; scaled by ONE factor (its first figure to the plan's length) the five stand 56, 55, 58, 56, 55 px tall and 48, 44, 40, 47, 41 px wide at the wide window (69, 68, 71, 69, 67 tall at the iPad; 68, 67, 69, 67, 66 at the phones).

COLOUR, MEASURED on the paint (alpha over 200), mean red, green, blue; mean luminance (Rec. 709 on the stored values); mean of (largest less smallest channel): the approved figure 93.0, 64.5, 47.0; 69.3; 46.3. The take, all five figures together: 91.0, 63.1, 46.1; 67.8; 45.1. Strong red (red over 140, green and blue under 70): 425 px of 73,484 on the approved figure (0.58 percent), 2,657 of 433,210 on the take (0.61 percent): the deep orange of the fur's shade on both, the same share; no danger crimson was asked and none is seen at full size. STATED, not measured against the danger colour's own value.

## FAULTS a fresh eye would name on the look (no number: the comparison sets do not exist)

1. THE TWO STRIDES ARE NEAR ONE PICTURE: the near step (figure 2) and the far step (figure 4) differ in which leg leads, and at the game's size (56 px) no eye tells the legs apart: the run reads as stride, rise, stride, drop. It runs; it does not show a left and a right.
2. THE RISE STANDS BOLT UPRIGHT on one straight leg (figure 3, 2 px taller, 8 px narrower than the stride): beside the hunched strides it may read as a hop or a halt in a loop, not as the top of a sprint. Only a play sheet shows it.
3. THE TORN HEM changes shape from figure to figure (longer in 1 and 4, shorter in 3 and 5): a small flicker behind him.
4. On the darkest grass the brown tunic and the grey trousers lie near the floor's tone; the orange head and the pale iron of the chest carry him. The outline's ratio is not measured before he is in a pack (rule 7 of addendum 027: named before he is packed if under the gate).
5. The first figure is not a true copy of EN2-5: the chest's pearls hang a little lower and the hood sits fuller; the coins in the air are gone as asked.
6. HE HAS NO TAIL, as the approved picture has none (asked so). A fresh eye might ask where a fox's tail is; the plan's picture wins.

## PICKS (each to the lead in the look's mail)

- PICK 1: the keys are built on this look.
- PICK 2: NO COIN IN THE AIR on any key (the approved picture's two falling coins left off: painted into four run keys they would hang or flicker); "dropping stray coins" (`game-plan/ENEMIES-rosters.md` l.117) is asked as an effect of the scene, not painted into the body.
- PICK 3: THE SPRINT plays the same four run keys, faster by the gait's own speed read by name (the clip table gives a Regular one move clip of 4: `game-plan/ENEMIES-behaviours.md` l.624); no key of its own.
- PICK 4: the length laid along his height (0.70 L), chest and ears within it, as the Sapper's keg is within his.
