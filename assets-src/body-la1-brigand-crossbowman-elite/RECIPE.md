# Recipe: the elite of the Brigand Crossbowman (`enemy_la1_brigand_crossbowman`, form `elite`)

Kept by bodies_builder (Q3). Every claim below is MEASURED on the files of this folder unless it says otherwise. Written Dec 5, 2026, 5:59 AM MT. Newest on top after this head.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in each call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE: THE FIRST SHEET ONLY (the walk). WORKING KEYS, NOT APPROVED. NO ROW in `src/world/bodies/index.ts` yet: the row, its `top.json`, the line of `tests/world/bodies/keys.test.ts` and the change of `tests/world/bodies/two-lines.test.ts` (which holds the Crossbowman's register to one row today) come red first with his other own clips. The sheet of `proof/` was made with the row and the pack on my tree alone.

The regular is the knight's painter's body (`assets-src/body-la1-brigand-crossbowman/`): read here, never written. The elite is mine by the lead's word of Dec 5, 2026, 3:46 AM MT.

## The body in the plan

- `game-plan/GAME-PLAN-catalogue.md`: `enemy_la1_brigand_crossbowman`, Brigand Crossbowman, LA1, Regular: Skirmisher, base picture EN1-4 take 2, `Tougher: EN7-4; rim form: EN11-2`. The approved picture of his rim form is the upper right figure of the approved sheet EN11; its name is read from `src/data/catalogue.json` by the body's id (`assets-src/body-common/rimform.py`; the lead's word of Dec 5, 5:32 AM MT) and typed in no script.
- His drawn length: 1.35 L, the row Elite (`game-plan/BALANCE-feel.md` l.239), read by `make.py` from the plan's own line. In the four windows at zoom 1.00: 108.0, 133.0, 130.2, 130.2 px (wide, iPad, upright phone, sideways phone). The regular's: 0.70 L, the row Light (l.236): 56.0, 69.0, 67.5, 67.5 px.
- His keys: the column Elite of the clip table (`game-plan/ENEMIES-behaviours.md` l.622 to l.629: move 6, idle 3, arrival 4, wind-up 4, strike 4, recovery 3, hit 3, death 4: 31). The regular holds 23 by the column Regular (move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3), so every clip of the elite but the recovery is to be his own.
- SEEN on EN11-2 at its full size: the same man, cloak, hood, mask, quiver and crossbow as EN1-4, with a thin bright gold line round him; no crest, no new gear. So this elite holds no head layer.
- The quarrel's crimson: "the quarrel is crimson exactly as approved and the only crimson on him" (the lead, Dec 4, 2026, 9:32 AM MT, LR255). The regular's `quarrel.py` measures it key by key; `make.py` runs it on this folder (`own.json`, `afterCut`), and `keys/quarrel.json` holds the measure.

## Takes: 1 made, 1 kept (the lead's word of Dec 5, 2026, 3:46 AM MT: up to 10 a body for an elite). By clip: move 1. No clip is at 12 takes.

- Tool and model: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"`. MEASURED on the file's own `caBX` block: `gpt-image-2.6-flare`.
- Passed in, in this order: (1) `assets-src/body-la1-brigand-crossbowman/passed-in/EN1-4-crop.png` (the approved figure, a crop of an approved picture); (2) `assets-src/body-la1-brigand-crossbowman/passed-in/look-figure-1.png` (the first figure of the regular's kept walk).
- The prompt, whole: `original/prompts.json`.

| File under `original/` | Clip | Take of its clip | Size, bytes | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `e1_move.png` | move 6: the approved pose, then contact, down, passing, contact, down, passing | 1 | 2172x724, 961,383; the tool's file of 5:35 AM MT | `1503f48865aecacc7f2183f56e783f98784adecb3d21c30b1e4afc9f607aa573` | KEPT: `move-1` to `move-6`. One man, one crossbow, one loaded quarrel with its crimson head in every figure; nothing added. Figure 7's quarrel head lies on the picture's right edge (25 px of paint in the last column), looked at five times its size: the head is whole to its point. |

The take was looked at whole at its full size. It holds no title word, no brand, no other game's art, no person, no letter and no number.

## What is here, and how it is made

- `make.py` (the same file in the four elites' folders; changed in this commit): besides what it did, it runs the regular's own script named by `own.json` `afterCut` after the cut (here `quarrel.py`, with the file named by `copies`), takes the elite's own names of the quarrel's keys from `own.json` `quarrel`, and hands the regular's `derive.py` the danger's cue where the regular's `keys.json` holds `dangerCue`. MEASURED: the three other elites made again by the changed file: no file of their folders changed.
- MEASURED by its run: 25 keys at 405 px = 1.35 L (300.0 px a L), 19 of the regular byte for byte and 6 its own; the quarrel's test: 25 keys, 0 fail (the walk's six: 156 to 196 px of crimson in the box, 4 to 15 px outside it, at most 0.023 percent, the line 0.10).
- Frames of the part: 50 (25 keys and their 25 edge frames).
- `walk-proof.py <the approved sheet EN11>`: the first sheet. It reads the shown name, the base picture and the rim form from `src/data/catalogue.json` by the body's id, takes the floor's two places, a row and a stack from the Ogre-Knight's proof scripts (the regular's folder holds none of that name), and stops without a sheet as the Ogre-Knight elite's does.

## The first sheet (5:59 AM MT)

`proof/Dusk Knight - Brigand Crossbowman elite, the walk at the Elite's length with the rim beside its regular on land 1's painted floor, wide and upright phone at 100 and 300 percent (main 739c642a) - 2505x4108.jpg` and `proof/walk-measures.json`.

MEASURED heights above the feet's line, the elite's with its rim: wide, the regular 57, 56, 55, 55 px (the plan 56.0), the elite 109, 110, 110, 112, 115, 113 px (108.0 without the rim); upright phone, the regular 68, 67, 66, 67 px (67.5), the elite 131, 132, 132, 134, 138, 136 px (130.2). The approved EN1-4 painted 56 and 68 px, EN11-2 108 and 130 px. NOT DRAWN: iPad, sideways phone.

MEASURED mean colour of the paint off the dark line (red, green, blue; luminance): EN1-4 110, 89, 67; 92.2. EN11-2 128, 100, 63; 103.5. The regular's built `move-1` 102, 84, 62; 85.8. This elite's `move-1` 96, 79, 51; 80.2. The hood's teal: EN11-2 56, 101, 96; the elite's key 38, 80, 68.

FAULTS a fresh eye would name, mine, by the sheet at 100 and 300 percent:

1. HE IS DARKER AND DULLER THAN EN11-2 (the measure above: luminance 80 against 104; the hood most). The same kind as the elite Ogre-Knight's fault (d). Cures: a regrade of his keys by code (no take), or the wording of the next takes. Not regraded (the lead's word of 5:32 AM MT on the Ogre-Knight: regrade nothing now); for Phase 3's look list.
2. THE RIM is the game's ochre band outside the dark line (SEEN, its width not measured); EN11-2's is one thin bright gold line. SEEN: on the pale path the band reads weaker than on the dark grass. The rim is one code for every elite, not this body's.
3. THE REGULAR WALKS FOUR KEYS AND THE ELITE SIX (the plan's two columns): side by side their gaits differ. The two contacts (keys 1 and 4) are near twins in a side view, so the six read close to three played twice.
4. THE HEAD RISES 6 px at the wide window between the contact and the second down key (109 to 115 px): a stronger bob than the regular's 2 px.
5. THE QUARREL'S HEAD (SEEN, not measured on the stills): at the regular's size at 100 percent it reads as a red point, not as a head; on the elite it reads as a head.
6. NOT YET HIS OWN: idle, hit, arrival, wind-up, strike and death are still the regular's keys at the Regular column's counts.

A FRESH EYE (the knight's painter, the regular's own painter, by mail at about 6:02 AM MT Dec 5; a look, no gate; written here 6:03 AM MT). STATED by him, not measured by me: the hood, the mask, the quiver and the quarrel's head are his regular's hand. What parts from it:

7. THE LATH: on the elite a big recurve seen flat, two bowed limbs above and below the stock; in `move-4` the lower limb reads as a second bow under the first, where the regular's lath is a short flat bar across the stock's end (kind: one thing reads as another).
8. THE STRIDE: the legs are spread about as wide as he is tall in every key, a lunge held, so at 100 percent he reads as the regular's shooting stance sliding and not as a walk; beside EN11-2 he is crouched where the approved figure stands upright.
9. THE SIZE: 109 to 115 px over the six keys, 5 percent, will show as a swell in the loop (the same as my fault 4).

Cure of 7 to 9, and its cost: one more take of the walk (asked upright as EN11-2, a shorter stride, the lath as the regular's keys draw it), or for 9 alone the keys brought to one hood height by code (no take). MY PICK: no second walk take before his other five clips are kept; then one, if three takes or more remain of the ten. Named to the lead with the next sheet.

