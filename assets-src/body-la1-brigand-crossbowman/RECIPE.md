# Recipe: the Brigand Crossbowman's keys (`enemy_la1_brigand_crossbowman`, EN1-4)

Kept by knight_painter (Q4), by the lead's mail of Dec 4, 2026, 9:28 AM MT (two regular bodies of land 1, from the look to the last sheet, as the giants' painter does the regular Battering Rammer); the pattern is the bodies' builder's `assets-src/body-la1-boar-raider/` at 067b3dac1851e296e473389541e1adfe6750e69b. Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE: THE FIRST SHEET ONLY. No key is cut, no `part.json` is offered and no code is written before the lead's word on the first sheet.

## What is here

- `original/t1_move.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes). `original/prompts.json`: every prompt whole, by the file it made.
- `passed-in/EN1-4-crop.png`: the Brigand Crossbowman cut off the approved sheet by the sheet's own alpha (box 88, 507, 507, 912 of the sheet) and laid on white with a margin of 24 px (467x453; the paint is 419x405), the first picture passed in. `passed-in/EN1-4-cut.png`: the same cut with its alpha, for the sheets. Both are crops of an approved picture, not made ones.
- `look-sheet.py`, `look.json`: the first sheet. It parts the take into its figures, scales all by one factor, lays them at the game's size on land 1's floor at the palest and the darkest place beside the approved figure, proves on the pictures what it claims (the count of figures; no two keys equal; each laid figure read back from the drawn patch at the height the factor says) and stops with `NOT PROVEN` where one does not hold. It types no number of the game: the drawn length is read from `src/data/plan-tables/BALANCE-feel.json`, the pixels of one L from the floor still's `place.json`, the danger colours and their line from `research/round6/tools/danger_check.py` (read out of the tree by git). The floor's stills are the rider's (`out/work/rider/floor-r23/`, made for RIDER 23, not committed).
- `proof/Dusk Knight - The Brigand Crossbowman, first sheet, the walk at the game's size on land 1's floor beside the approved figure - 2400x3725.jpg` (2,757,661 B; a JPEG of quality 90, lowered from 92 because the sheet at 92 was over 3,000,000 B) and `proof/look-sheet.json`, its measures.

## The plan's lines

- `game-plan/ENEMIES-rosters.md` l.66 to 72; the card Single Bolt, `game-plan/ENEMIES-behaviours.md` l.240 to 250; Light health, drawn length 0.70 L (`game-plan/BALANCE-feel.md` l.236), read by the script from `src/data/plan-tables/BALANCE-feel.json`.
- The clip table of a regular, `game-plan/ENEMIES-behaviours.md` l.622 to 630: move 4 (near step, rise, far step, drop), idle 2, arrival 3, wind-up 3, strike 3, recovery 3, hit 2, death 3: 23 keys. Painted facing right in a three-quarter view, mirrored by code; shadow, squash and tilt by code.
- THE QUARREL (the lead, Dec 4, 2026, 9:32 AM MT; LR184 (a), LR199, LR255): it stays, crimson exactly as on the approved figure, and is the only crimson on him. On the bow in every key in which the bow is loaded (the walk, the wind-up); off the bow from the release through the strike; the bow empty in the recovery until the crank is down. The test at the key's cut size: outside the quarrel's box at most 0.10 percent of the body near the danger colour, inside it at least half as many such pixels as the approved figure holds (106).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` asked (the file came 2048x768, RGBA, a true transparent ground). MEASURED on the file's own PNG chunk `caBX`: `gpt-image-2.6-flare`. Not the tool's default choice, not `seedream_5`.
- Passed in, in this order: (1) `passed-in/EN1-4-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else.
- Date: Dec 4, 2026, 9:40 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.89; the bodies' builder's pattern): one sheet a clip, the approved figure asked first on every sheet as a figure of known size (`cal`, no key), so that one factor brings the sheet to the approved figure's scale.
- PICK (the lead's mail of 9:28 AM, `the first sheet (the look or the walk)`): the first sheet is the walk, so that the look and the four keys of the clip the body shows most are judged in one take.
- PICK (this folder's `look-sheet.py`): the figures of a take are parted by pieces of paint that hang together, not by empty columns: on this take one figure's paint stands in the same columns as its neighbour's without touching it, and the pattern's `cut-keys.py` (which parts by empty columns) would join them. To be carried into my copy of `cut-keys.py`, that one function, when keys are cut.

## Takes: 1 made, 0 cut (the tripwire of 12 with none kept: 1 of 12)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_move.png` | move | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a973f6a731d18289b85bbd7c76579cdd406d683aa6447f2a75fde8ff4227d0e3` | HELD for the lead's word on the first sheet. See the faults below |

Looked at whole at its full size: no title word, no brand, no other game's art, no person, no letter and no number.

## What a fresh eye would fault (`kit/FAULTS.md`), take 1

(1) DOES NOT MATCH THE APPROVED PICTURE, in small: figure 1 was asked as an unchanged copy and is drawn again: the quarrel's head is larger (172 px of the danger colour in its box at the cut's size for the approved figure's 106), the bow's limb is thinner and the quiver's bolts are other bolts; the hood, mask, cloak, bracers, belt, quiver and boots hold on all five. (2) NOT AS I ASKED: he walks with the bow at the shoulder, sighting, as on EN1-4; I asked it carried lower, at the chest. So the wind-up will not read by the bow's rise; it must read by the kneel, which is the plan's own word (ENEMIES-rosters.md l.69, drops into a wide kneeling brace). MY PICK: keep it; he is EN1-4 as approved and a skirmisher who walks aiming reads as the threat he is. (3) MOTION THAT STUTTERS OR FLOATS, to be judged in motion after the cut: the far step (move-3) stands 12 rows higher in the take and is 3.2 percent shorter than the others, so with the boots on one line his hood dips 13 px of the cut, 1.8 px at the game's size, once a cycle; the two step keys are near twins (both legs wear the same boot and trouser, so which leg leads is hard to read at 56 px) and the stride is long for a Walk: a fresh eye may see a two-beat shuffle, or feet that slide. (4) ONE THING READS AS ANOTHER, at the game's size: the mask and the eyes are lost in the hood (a dark hooded head); the quarrel's head is a crimson point of about 3 px; the forest-green cloak lies close to the grass's green at both places and he is parted from the floor by his dark outline alone (the rim by code comes after the keys). (5) THE CUT: the quarrel of one figure stands in the same columns as the next figure's rear boot (measured above), so the bodies' cut-keys.py, which parts by empty columns, joins them; this sheet parts by pieces of paint that hang together. MY PICK: that one function changed in my copy of cut-keys.py, said to the bodies' builder. Blurry, smeared, a seam, flat or plastic: none seen at full size. Looked at whole at full size: no letter, no number, no brand, no person.

## The measures of the first sheet (the script's own lines)

ONE FACTOR. The drawn length is the plan's Light row, 0.70 L (src/data/plan-tables/BALANCE-feel.json; game-plan/BALANCE-feel.md l.236), measured on the figure, top to boots: 405 px on the approved EN1-4. At the wide window's 80 px a L that is 56.0 px: the game's factor 0.13827 of the approved figure's pixels. The take's cal is 399 px on the same measure: the sheet's factor 1.01504; every key is scaled by that one factor times the game's, none alone.
AT THE KEY'S CUT SIZE (the approved figure's scale), width x height, the danger colour inside the quarrel's box and outside it:
   approved EN1-4: 419 x 405 px (+0.0 percent of the approved height); quarrel's box 106 px (at least half of the approved's 106); outside it 13 of 69224 px, 0.019 percent (within the line of 0.10)
   cal: 416 x 405 px (+0.0 percent of the approved height); quarrel's box 172 px (at least half of the approved's 106); outside it 6 of 73236 px, 0.008 percent (within the line of 0.10); feet at row 618 of the take
   move-1 near step: 444 x 404 px (-0.2 percent of the approved height); quarrel's box 191 px (at least half of the approved's 106); outside it 8 of 73156 px, 0.011 percent (within the line of 0.10); feet at row 616 of the take
   move-2 rise: 391 x 406 px (+0.2 percent of the approved height); quarrel's box 170 px (at least half of the approved's 106); outside it 17 of 67204 px, 0.025 percent (within the line of 0.10); feet at row 617 of the take
   move-3 far step: 465 x 392 px (-3.2 percent of the approved height); quarrel's box 169 px (at least half of the approved's 106); outside it 18 of 72547 px, 0.025 percent (within the line of 0.10); feet at row 605 of the take
   move-4 drop: 375 x 405 px (+0.0 percent of the approved height); quarrel's box 175 px (at least half of the approved's 106); outside it 4 of 64519 px, 0.006 percent (within the line of 0.10); feet at row 617 of the take
READ BACK FROM THE DRAWN PATCHES (the patch less the plain floor), height in px, drawn / by the factor: palest approved EN1-4 56/56; palest move-1 56/56; palest move-2 56/56; palest move-3 54/54; palest move-4 56/56; darkest approved EN1-4 56/56; darkest move-1 56/56; darkest move-2 56/56; darkest move-3 54/54; darkest move-4 56/56. No two keys are equal pixel for pixel.
THE TAKE'S GAPS: no column is empty between cal / move-1 near step, move-2 rise / move-3 far step (one figure's paint stands over the next one's in the same columns, not touching it): the figures are parted by pieces of paint that hang together, not by empty columns; the bodies' cut-keys.py parts by empty columns and would join them.
HOW IT IS LAID: the floor is the game's own page (land 1, level 1, the rider's floor stills of RIDER 23, no enemies); the painted knight stands at his place; each figure's boots rest on his feet's line, the first 1.3 L to his right; scaled with a Lanczos filter on colour weighed by cover (the pack's own filter is the sheets' builder's and may differ); no cast shadow, no rim, no squash: those are code and come after the keys. The palest place is the knight at (496, 672) of the wide still, mean lightness of the patch 127 of 255. The darkest place is the knight at (1024, 856) of the wide still, mean lightness of the patch 121 of 255.

## The prompts, whole

### `original/t1_move.png`

```
Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the approved style sheet he comes from (he is the bottom left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same hood, mask, cloak, bracers, quiver, boots, crossbow and colours as image 1, facing right in the same three-quarter side view as image 1, the feet resting on one invisible horizontal ground line and the top of the hood reaching almost the same height in all five: he moves in a low hunched prowl with both knees always bent, he never stands up straight, and the body rises and sinks only very slightly. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a wary skirmisher's prowl with the torso, hood, cloak and crossbow held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the LEFT leg (the one nearer the viewer) is stretched far forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands on the LEFT leg directly under the body, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched far forward, heel on the ground, and the LEFT leg (the near one) is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands on the RIGHT leg (the far one) under the body, the LEFT leg (the near one) lifted in front with the knee bent and the boot off the ground.

The crossbow, in every figure: it is exactly the crossbow of image 1 and exactly its size; it is loaded, the string drawn back, the one quarrel lying in its groove with its crimson diamond head showing beyond the front of the bow. In figures 2 to 5 he carries it in both hands at the ready: level, at chest height in front of him, pointing straight ahead to the right, the stock lowered clear of his face (he is not sighting along it; his head is up and he looks ahead over the bow), the whole curved bow and the quarrel's head held out clear of his body with empty background around them. The crossbow never points down or up, never changes hands, never grows or shrinks, and never loses its quarrel.

The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters, hanging behind him; the quiver stays at his rear hip with the same bolts in it.

COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.
```
