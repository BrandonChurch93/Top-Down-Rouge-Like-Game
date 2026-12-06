# Recipe: the Camp Looter's keys (`enemy_la1_camp_looter`, EN2-5)

Kept by bodies_builder (Q3; the lead's order of Dec 5, 2026, 3:44 AM MT: "land 1 in order: ... CAMP LOOTER"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

STATE (Dec 5, 2026, 1:59 PM MT): THE KEYS ARE TAKEN AND CUT (23 keys, 46 frames in `part.json`), on the lead's yes of Dec 5, 2026, 1:52 PM MT ("Picks 1 to 4 all YES: the keys are built on this look ... Takes up to 10 for the body"). NOT YET in a pack, not yet a line of `src/world/bodies/index.ts`, no play sheet: those wait for the machine (a whole run is on).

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

## Takes: 7 made, 7 kept (the look and six sheets of keys); 3 left of the lead's 10. No piece is at 12 takes.

The lead's word for them: the order of Dec 5, 2026, 3:44 AM MT (one take of the look a body); his ruling of Dec 5, 2026, 1:52 PM MT ("Takes up to 10 for the body").

| File under `original/` | What | Take | Size, bytes | sha256 of the tool's file | State |
|---|---|---|---|---|---|
| `t1_move.png` | the look: the approved pose (the two falling coins left off), then the four keys of his run (near step, rise, far step, drop) | 1 | 2172x724, 1,381,294; Dec 5, 2026, 1:27 PM MT | `4902f48292d86a0e6fa0e7c6aeeabef109f481b0f73d5c3188fa796d174120c4` | THE LOOK, NOT YET A KEY SHEET. Looked at whole at its full size on white in two halves: five foxes, one a figure; no letter, no number, no brand, no other game's art, no real person. Colour: see below. |
| `t1_idlehit.png` | the approved pose, then idle 2 (settled; the chest hitched up) and hit 2 (the flinch; catching himself) | 1 | 2172x724, 1,595,886; Dec 5, 2026, 1:53 PM MT | `881218265cc7c1a9d810ae732efb4b3a417d618a2186365f803f226bbd82d16e` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: idle-2 stands 26 px taller than idle-1 (asked: a shrug); the two idle keys differ little below the shoulders. |
| `t1_arrival.png` | the approved pose, then arrival 3 (lead foot; shoulders follow; stance opens) | 1 | 2032x774, 1,667,799; Dec 5, 2026, 1:53 PM MT | `fb41f831ffe41de36ad39609d12ed90b84ff8c0582d02f4250ad3d9e9d7f8233` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: arrival-1 and -2 read as a run more than a creep; the stance of arrival-3 is the idle's. |
| `t1_windup.png` | the approved pose, then the Back Kick's wind-up 3 (plants the lead foot and looks over the shoulder; raises the rear leg; leaned away, an arm thrown back over the chest) | 1 | 2172x724, 1,486,639; Dec 5, 2026, 1:53 PM MT | `ddb3692d56b33e9b9b6cdaa7ea86deaba17b5689c3514a515229e6cd9051560c` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: in windup-2 and windup-3 the head faces forward again (asked: looking back in all three), so only windup-1 looks over the shoulder; in windup-3 the thrown-back arm hides part of the chest and its gold (424 gold px against about 770). |
| `t1_strike.png` | the approved pose, then the Back Kick's strike 3 (the rear leg shot straight out behind; the leg dropping as the chest bends into flight; the leg under him) | 1 | 2138x736, 1,415,065; Dec 5, 2026, 1:53 PM MT | `89d3927e8af69168f40e72b504d5b4e7ad0ae43f608d9418ffc1d221116f88d5` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: strike-2 and strike-3 are near his run's keys (a reader may not tell the kick is over from them alone; the first key carries the kick). |
| `t1_recovery.png` | the approved pose, then recovery 3 (shoulders tip; catching the footing; back to the run) | 1 | 2172x724, 1,427,993; Dec 5, 2026, 1:53 PM MT | `2b48de6a46930732cc0442ad72d99da4c8743976bb870d30ba2ed66b5e28e6ef` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: recovery-1 is a tight crouch with both boots under him, 332 px tall against the run's 393 to 413: he may read as shrinking for a tick. |
| `t1_death.png` | the approved pose, then death 3 (struck; the fold to his knees; settled face down under the chest) | 1 | 1945x809, 1,207,170; Dec 5, 2026, 1:53 PM MT | `46e37b6945a219098e776f24abe0cdb8eb06830467044d58334b25fa606297d6` | KEPT. Looked at whole at its full size on a grey ground: one fox a figure, the chest on his back in every figure, no coin in the air; no letter, no number, no brand, no other game's art, no real person, no crimson. Faults: in death-1 a hand is flung forward with spread fingers; the settled key is 399 px long, longer than he is tall. |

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

## The keys (Dec 5, 2026, 1:59 PM MT)

`python3 assets-src/body-la1-camp-looter/cut-keys.py` (the Siege Sapper's cutter, his names in it): 23 keys into `keys/` by `keys.json`, each sheet scaled by ONE factor so that its first figure is 401 px tall (EN2-5's height on the approved sheet by the cutter's own rule), each key set with its lowest paint on one line and the middle of its paint's weight on one column. MEASURED by the cutter (`keys/index.json`): the factors 0.887 (move), 0.842 (idle and hit), 0.705 (arrival), 0.726 (wind-up), 0.754 (strike), 0.734 (recovery), 0.868 (death); every key fits the canvas of 768x640. `python3 assets-src/body-la1-camp-looter/derive.py`: 23 dark outlines into `edge/` (the pale line at the data's strength, 0) and 23 flash shapes into `flash/` (not in the part: the flash is by the rule in force, the white of the code). `part.json`: 46 frames (23 keys, 23 outlines), the sets move 4, idle 2, hit 2, arrival 3, windup 3, strike 3, recovery 3, death 3 (`game-plan/ENEMIES-behaviours.md` l.624 and the card's 3 / 3 / 3, l.486 to l.500).

ONE SCALE? A rough check by script, STATED not tested (the count of the fur's orange pixels a key, its root against the median): 0.89 (death-1, the head thrown up and half hidden) to 1.11 (death-3); the run's four 0.95 to 0.98; idle, hit and arrival 1.05 to 1.08. No key was scaled on its own.

NOT YET: the PAINTED line in `src/world/bodies/index.ts`, the pack, `top.json`, the play sheet (the run and the Sprint tick by tick on the floor: the lead's condition of 1:52 PM MT; if the rise hops there one take of the rise is the painter's without asking), the outline's ratio on his land's floor (rule 7).
