# Recipe: the knight's layers (the rider; KN1-1)

Kept by knight_painter (Q4, P5 of `work/SAMPLE-MAP.md` 3.2). Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program). `prompts/` holds every prompt whole, by the file it made.
- `passed-in/KN1-1-crop.png`: a crop of the approved KN1-1, passed in.
- `rig-marks.json`: the painter's marks, in pixels of each sheet (where the knight sits, where the cape hangs, where the mane and the tail grow) and the lengths read off KN1-1. `build-rig.py`: cuts every layer of the knight and of the mount, scales the hair and the cape, makes `edge/` and `flash/`, and writes both `part.json`, both `keys/index.json`, both `marks.json` and `src/world/rider/rig.json`. No number of the game is typed in it.
- `keys/`: `knight` (the knight's body with his lance and his plume, no cape; the tool's own pixels) and `cape-1` to `-3` (the cape alone, streaming, scaled by Lanczos to the knight's pixels a L) and `cape-hang-1` to `-3` (the cape painted hanging, for the halt, scaled so that it hangs from its clasp as far as the streaming cape reaches). `edge/knight.png`: the outline pair, left out where the horse lies under him in every key; the cape has none (`game-plan/BALANCE-feel.md` l.212). `flash/`: each key's shape in white.
- `part.json`: pack `common`; 924.7 px of the source are 1 L (PICK below); the knight's anchor is his seat, the streaming cape's its collar, the hanging cape's its clasp.
- `rigdraw.py`: lays the layers as `src/world/rider/index.ts` does, for the proofs. `flip-proof.py`: cuts the turn tick by tick from the proof clip, at the clip's own pixels. `proof.py`: makes `proof/Dusk Knight - Rider keys beside KN1-1 and MO1-1 - 3600x1900.png` (its rows are told at the script's top; no word stands on the picture).
- The level's proofs: `src/world/rider/dev/proof.mjs` (the build's scene on the rules stepped by the inputs of `replays/la1-1-none-seed-0.json`, the world entered by the app's door after `installRider()`) writes into `proof/` a still a window, the clip and `level.json` (what was measured); `level-proof.py` lays each still beside the approved sheets KN1 and SC1, every picture at its own pixels, and cuts the rider at 100 % and 400 % beside KN1-1. Made by `npm run art -- --out out/work/rider/assets`, then `node src/world/rider/dev/proof.mjs --clip 330 --seconds 5 --still 1900`, then `python3 assets-src/rider/level-proof.py`. The replay is of the data set `c6ca5081`, this tree holds `eaac330b`: the build's own player refuses the file, and the page plays its inputs on this tree's rules, so the ride shown is not the recorded one.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `background: "transparent"`, `aspect_ratio: "16:9"`, every call with `model: "gpt_image_2_6_flare"` named in it (never the default choice, never `seedream_5`). MEASURED on each file's own PNG chunk `caBX` (C2PA): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- The ground: a true transparent background on every take (RGBA, 1672x941; `t2_horse.png` came 1671x941). No key colour was needed.
- Date: Dec 3, 2026: the first five takes of both folders 2:36 to 2:44 AM MT, `t2_horse.png` and `t3_cape.png` 3:32 AM MT (`TZ=America/Boise date`).
- Passed in, in this order, on every take of both folders: (1) `assets-src/rider/passed-in/KN1-1-crop.png` (838x590: the left figure of the approved KN1-1, cut by the sheet's own alpha and laid on white with a margin; a crop of an approved picture, not a made one); (2) the approved sheet whole, `references/approved/Dusk Knight - Approved - KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png` (git blob 62959c111a1496ab6febb7bbfb618de1f684630b); (3) `assets-src/mount-destrier/passed-in/MO1-1-crop.png` (563x448: the top left of six of the approved `references/approved/Dusk Knight - Approved - MO1-1 - Destrier top left of six on sheet MO1 - 1672x941.png`, git blob 44180c1693069b0cfb0bb7588e4d71b3522954dd, laid on white). On the two takes of 3:32 AM MT a fourth picture went in after these three, the painter's own kept sheet of this build, so that the tool paints the same horse and the same cape again: `assets-src/mount-destrier/original/t1_horse.png` for `t2_horse.png`, `assets-src/rider/original/t1_rider.png` for `t3_cape.png`. Nothing else: no rejected direction, no other game's art.
- kit/02 marks MO1-1 `to confirm`: the horse is built to MO1-1 and KN1-1 as they stand, and the reading waits on Brandon's word.

## PICKS

- PICK (`kit/03-METHOD.md` l.96; `game-plan/ENEMIES-animation.md` l.36): layers. The rider's upper body and his lance are one painted key (the lance stays in his hand; the code moves the whole knight), the cape is its own three keys.
- PICK (`game-plan/BALANCE-feel.md` l.19): 1 L is the horse from rump to muzzle, 427 px on KN1-1's left figure by the marks of `rig-marks.json`; the knight stands 338 px there from helm to foot, 0.792 L, which is 732 px on the tool's sheet: so `part.json` says 924.7 px are 1 L. The cape reaches 0.82 L on KN1-1 and is scaled to that.
- PICK (no line of the plan gives a hanging cape): at a halt the cape is its own three painted keys (`t3_cape.png`), hung by the clasp at the knight's collar and swung a little by the tick; the tail is turned down about its root and swings the same way (`rig-marks.json`, `halt`, `capeHang`): a look, no number of the game.
- PICK (`game-plan/ENEMIES-animation.md` l.36, layers; the lead's word of 3:28 AM MT: at least the two keys the horse's stride asks, by layers, no new take if a shift does it): the knight stays one painted key and the stride moves him. Each gallop key carries how far he rises from the saddle and how far he leans (`rig-marks.json`, `knight.ride`: shares of L and radians, the painter's eye against the horse's keys, no number of the game); with the horse's own rise and fall under him he stands at six different places through a stride. The cape's collar turns with him.
- PICK (`facing_flip_s`, read by name): the flip's width is read at the middle of each tick of the rules, so that across the flip's ticks the rider is never laid with no width; before this rev the middle tick laid him at width 0, a blank tick between the two facings.

## Takes (3 made of the 12 a piece allows; 3 kept in whole or in part)

| Take | File | sha256 | In use | What the take before lacked; why this one is kept |
|---|---|---|---|---|
| t1 | `original/t1_rider.png` | `568aa1d752ec5d57f5668a2424c44e462775e515e41e4dd7e43c0b1cff0c72d2` | yes: the three capes. Its knight (top left) is NOT in use | First take. The capes are kept: the same cloth and sunburst three times, level, lifted, dipping, the collar at the right end; no letter. The knight is not used: he crouches forward with his shin thrown back and both hands on the lance, where the approved knight sits upright with his lower leg hanging. |
| t2 | `original/t2_rider.png` | `3984bb90266456ef1b21f3284e6ba5fd06f5477937be6b8bc900d118c944ecea` | yes: the knight | What t1 lacked: the approved seat. Asked alone and large, upright, the near leg hanging, the lance couched in one hand and drawn whole. Kept: looked at whole at its full size; the same armour, helm, plume, scarf and lance as KN1-1, no cape, no horse, no letter, no number, no danger colour. |
| t3 | `original/t3_cape.png` | `c3fa6d303f9d8aaec149304d84800a28cf8b59bdc8abcf80b9dbeb63c3e0c789` | yes: the three hanging capes | What the takes before lacked: a cape that hangs. At a halt the streaming cape was turned down about its collar, so its sunburst stood tilted and its folds ran the wrong way. Asked as three keys of the same cape hanging at rest from a clasp at the upper right, the sunburst upright, `t1_rider.png` passed in beside the approved pictures so that the cloth is the same. Kept: looked at whole at its full size, half by half; the same crimson cloth, sunburst and torn hem three times, swayed a little differently; no knight, no letter, no number, no danger colour. |

## The prompts, whole

### `original/t1_rider.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Draw one wide landscape sheet (16:9) of separate parts of this knight for a layered game sprite, in a grid of 2 columns and 2 rows, with clear empty space between the four cells so that nothing touches or overlaps and nothing is cut off by the picture's edge. There is NO horse, NO saddle and NO saddle cloth anywhere on the sheet.

Top left cell, the knight alone WITHOUT his cape: exactly the knight of image 1, at the size he has there, in the same three-quarter side view facing right, seated in the same riding seat as if astride an invisible horse (leaning a little forward, both knees bent, the near leg hanging astride with the armoured foot where the stirrup would be), with the same silver plate armour and gold trim, the same gold-visored helmet with its tall crimson feather plume streaming back, the same red neck scarf, and the same lance couched level under his right arm, its dark red shaft and long gold tip pointing to the right, drawn whole from its butt behind him to its tip. He wears NO cape: his back plate and shoulders are fully painted where the cape would hang. The cape is painted separately.

The other three cells (top right, bottom left, bottom right) each hold the CAPE alone, with no knight: three keys of the same tattered crimson cape of image 1 with its gold sunburst emblem and its darker ragged, torn trailing edge, at the same size it has on the knight, streaming out toward the left in the wind of a gallop. Its narrow gathered collar end, where it is fastened at the knight's shoulders, is at the right end of each piece. All three capes are the same size and the same cloth.
Top right: the cape streaming back level, as in image 1.
Bottom left: the cape billowing upward, its middle lifted in a wave, its tattered end curling up.
Bottom right: the cape dipping, its middle sunk in a wave, its tattered end flicking downward.

Fully transparent background. No ground, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

### `original/t2_rider.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Draw one wide landscape picture (16:9) holding ONE figure only, large and centred, whole, nothing cut off by the picture's edge: the knight of image 1 lifted off his horse, as a loose cut-out part for a layered game sprite. There is NO horse, NO saddle, NO saddle cloth, NO reins and NO cape anywhere in the picture.

He is exactly the knight of image 1, in exactly the pose he has there, in the same three-quarter side view facing right, as if the horse had been erased from under him and he stayed where he sat: he sits UPRIGHT, his back straight and almost vertical, not crouching and not leaning forward. His near leg hangs astride: the thigh slants down and a little forward from the hip to the knee, the shin hangs almost straight down from the knee, and the armoured foot is level at the bottom, toes to the right, where the stirrup would be. Only the near leg is seen. His near arm is bent at his side and couches the lance under the armpit with ONE hand, the gauntlet gripping the shaft in front of his chest; the lance lies level, tilted up only a very little, its plain butt end behind his elbow, its dark red shaft and long gold tip pointing to the right, drawn whole from butt to tip. The same silver plate armour with gold trim, the same round pauldron, the same gold-visored helmet with its tall crimson feather plume streaming back to the left, the same red neck scarf. He wears NO cape: his back plate and both shoulders are fully painted where the cape would hang.

Fully transparent background. No ground, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

### `original/t3_cape.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Image 4 is a sheet of loose parts of this knight as they stand now; its three capes (top right, bottom left, bottom right) are this knight's cape streaming in the wind of a gallop. They are the cloth to match: the same tattered crimson cape, the same gold sunburst emblem, the same darker ragged torn lower edge, the same size of cloth.

Draw one wide landscape sheet (16:9) holding exactly 3 pieces in one row of 3 columns, evenly spaced, with clear empty space between them so that no piece touches another and nothing is cut off by the picture's edge: three keys of that SAME cape, alone, HANGING AT REST, as it hangs when the knight sits still on his standing horse, seen in the same three-quarter side view as image 1 with the knight facing right. There is NO knight, NO horse, NO saddle and NO lance anywhere on the sheet: only the cape.

In each piece the narrow gathered collar end, where the cape is fastened at the knight's shoulders, is at the TOP RIGHT of the piece. From there the cloth falls by its own weight: down the knight's back and then slanting down toward the lower left, as it would drape over the croup of his horse, in soft long folds that run along the fall of the cloth. The cloth is not blown by any wind and does not stream out level. The gold sunburst emblem sits in the middle of the hanging cloth and stands UPRIGHT, not tilted and not turned on its side. The ragged torn edge is at the bottom left end. Each cape is as long, from collar to torn edge, as the capes of image 4, and all three are the same size and the same cloth.
Left piece: hanging still.
Middle piece: the same hang, the lower half swung a very little outward to the left, as in a light breath of air.
Right piece: the same hang, the lower half fallen a very little inward to the right, the folds a little deeper.

Fully transparent background. No ground, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

## What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

- Against KN1-1 (does not match the approved picture): the lance shows its butt knob behind the elbow, where the approved one is hidden by the arm; the knight sits a little more upright.
- One painted key of the knight: his rise and lean through the stride are a shift and a turn of that key, not a second painted pose; his arm and leg do not give at the joints (flat or plastic motion; motion that floats, if the rise is seen against a still leg).
- At a halt the hanging cape covers the horse's croup and the saddle cloth's rear emblem; the step from the streaming cape to the hanging one is a cut on the tick the rider stops, not a fall (flicker or pop).
- A turn begun inside an unfinished flip starts from the full width again, since the painter holds no memory and today's item names one turn only: a jump of width on that tick (flicker or pop), to be seen on `proof/Dusk Knight - Rider turn tick by tick, own ride of la1-1-none-seed-0 - 2160x1200.png`, rows 3 and 4. The painter already reads `sinceBefore` from the item and then takes the turn up where the first stood; asked of the lead as a line for `kit/REQUESTS.md`.
- On a hit the whole rider is a flat white shape for as long as the scene's flag stands (one thing reads as another).
- At the game's size the outline pair takes much of the lance's width, so the lance reads pale more than red (the plan's widths, `game-plan/BALANCE-feel.md` l.214 to l.216; the lead's word of 3:28 AM MT: the plan's widths are kept).
