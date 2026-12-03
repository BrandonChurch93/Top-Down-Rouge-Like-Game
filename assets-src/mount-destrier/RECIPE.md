# Recipe: the Destrier's layers (`mount_destrier`; MO1-1, KN1-1)

Kept by knight_painter (Q4, P5 of `work/SAMPLE-MAP.md` 3.2). Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block). `prompts/` holds every prompt whole, by the file it made.
- `passed-in/MO1-1-crop.png`: a crop of the approved MO1-1, passed in.
- `keys/`: 14 keys cut by `assets-src/rider/build-rig.py` (one script for the mount and the knight, since the layers join): `horse-gallop-1` to `-6` and `horse-halt-1`, `-2` (the horse's body and legs with saddle, saddle cloth and bridle, no mane, no tail; the six gallop keys at the tool's own pixels from `t2_horse.png`, the two halt keys from `t3_halt.png`, that sheet scaled by Lanczos so that its repaint of the standing horse is as wide as `t2_horse.png`'s: x0.46038), `mane-1` to `-3` and `tail-1` to `-3` (hair alone, scaled by Lanczos to the horse's pixels a L). `keys/index.json`: each key's sheet, the sheet's sha256, its box and its factor.
- `edge/<key>.png`: the dark edge and its ivory companion (LR323; `game-plan/BALANCE-feel.md` l.214 to l.216), widths and colours read from `src/world/bodies/plan-lines.json`, none typed. So that the rig keeps one outline and not one a layer: the horse's edge is left out round the tail's root, the mane's where the standing horse's neck lies under it. The tail lies under the rump by half its root inset (`rig-marks.json`, `tail.rootInset`), so no outline stands between the two. On a fine tip (a hair of the tail) the ivory companion moves to the allowed outer strip and the dark stays inside, as l.215 rules; `fine` is where the two inner bands of both sides would meet, a measure of the plan's own widths. `flash/<key>.png`: the key's shape in white, for the hit.
- `part.json` (written by the script): pack `common`; 337 px of the source are 1 L (PICK below); each frame its own anchor (the horse: the rider's place on the ground; the mane: its poll end; the tail: its root) and `from`, the tool's untouched file. `marks.json`: every made file with its original's path and sha256.
- Where the layers join is `src/world/rider/rig.json`, written by the same script from `assets-src/rider/rig-marks.json` (the painter's marks on the sheets) and from what it measures (the saddle cloth's middle, the ears, the rump of each key).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `background: "transparent"`, `aspect_ratio: "16:9"`, every call with `model: "gpt_image_2_6_flare"` named in it (never the default choice, never `seedream_5`). MEASURED on each file's own PNG chunk `caBX` (C2PA): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- The ground: a true transparent background on every take (RGBA, 1672x941; `t2_horse.png` came 1671x941, `t3_halt.png` 1672x941). No key colour was needed.
- Date: Dec 3, 2026: the first five takes of both folders 2:36 to 2:44 AM MT, `t2_horse.png` and `t3_cape.png` 3:32 AM MT, `t3_halt.png` 4:16 AM MT (`TZ=America/Boise date`).
- Passed in, in this order, on every take of both folders: (1) `assets-src/rider/passed-in/KN1-1-crop.png` (838x590: the left figure of the approved KN1-1, cut by the sheet's own alpha and laid on white with a margin; a crop of an approved picture, not a made one); (2) the approved sheet whole, `references/approved/Dusk Knight - Approved - KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png` (git blob 62959c111a1496ab6febb7bbfb618de1f684630b); (3) `assets-src/mount-destrier/passed-in/MO1-1-crop.png` (563x448: the top left of six of the approved `references/approved/Dusk Knight - Approved - MO1-1 - Destrier top left of six on sheet MO1 - 1672x941.png`, git blob 44180c1693069b0cfb0bb7588e4d71b3522954dd, laid on white). On the two takes of 3:32 AM MT a fourth picture went in after these three, the painter's own kept sheet of this build, so that the tool paints the same horse and the same cape again: `assets-src/mount-destrier/original/t1_horse.png` for `t2_horse.png`, `assets-src/rider/original/t1_rider.png` for `t3_cape.png`. Nothing else: no rejected direction, no other game's art.
- Passed in on `t3_halt.png`, in this order: (1), (2) and (3) as above; (4) `assets-src/mount-destrier/keys/horse-halt-1.png` as it stood at the rev a9afc1c0 (the standing horse cut from `t2_horse.png` by the script: this folder's own kept picture, no rejected direction).
- kit/02 marks MO1-1 `to confirm`: the horse is built to MO1-1 and KN1-1 as they stand, and the reading waits on Brandon's word.

## PICKS

- PICK (`kit/03-METHOD.md` l.96; `game-plan/ENEMIES-animation.md` l.36): layers. The horse's body and legs as painted keys with NO mane and NO tail; mane and tail as their own keys, so that a mutation can change them later.
- PICK (`game-plan/BALANCE-feel.md` l.19: the horse body, rump to muzzle, is 1 L, and no setting holds it): `part.json` says the standing horse's width on the tool's sheet (337 px on `t2_horse.png`, key `halt-1`, measured by the script) is 1 L.
- PICK (`game-plan/BALANCE-feel.md` l.212, the shadow stays on the rider's ground pivot, not on the lowest hoof): every key's anchor is the rider's place on the ground, under the saddle cloth's middle (the part of the body that does not bend). A key that stands on a hoof (`rig-marks.json`, `horse.touch.keys`: gallop 2 to 5, the painter's reading of the sheet; and both halt keys) has its own lowest hoof on the standing horse's ground line, so the body sinks and rises through the stride by what the script measures on each key; a key in the air (gallop 1 and 6) rides at the level of key 2, its hooves above the line. `tests/world/rider/keys.test.ts` holds this. Before this rev one drop served all six keys, and the stretched keys stood above the shadow.
- PICK (no line of the plan gives where the mane grows): the poll, where the mane begins, is marked a key (`rig-marks.json`, `horse.polls`), since the neck now reaches forward and sinks through the stride; the mane's withers end is the ear-to-cloth line the script measures.
- PICK (`game-plan/BALANCE-feel.md` l.214, narrow gaps stay open): the two pixels of clearance at the reference scale are read from `edge_dark_L`, which the same line gives as those two pixels (0 numbers typed); bracketed is read as what a disc of that clearance cannot enter from outside.
- PICK (no line of the plan names the count): six gallop keys and two halt keys. The eight were painted on one sheet, so that the tool paints one horse at one scale; the two halt keys were painted again together on `t3_halt.png` (`rig-marks.json`, `horse.swap`), the first of them a repaint of the standing horse that gives the scale, so the two stand in the same cloth and differ in the legs and the head only; three keys each of mane and tail, stepped there and back.

## Takes (5 made of the 12 a piece allows: horse keys 3, mane and tail 2; 5 kept in whole or in part, `t1_horse.png` out of use since `t2`)

| Take | File | sha256 | In use | What the take before lacked; why this one is kept |
|---|---|---|---|---|
| t1 | `original/t1_horse.png` | `e45328cc8085053269bfb9499f18bfe7a9bd4203b2a159835378d6d3cb338363` | no, since `t2_horse.png` (it made all 8 keys of the first rev; the file stays, untouched) | First take. Kept then: looked at whole at its full size; eight separate horses, the same horse in every one (saddle cloth of 3,750 to 4,012 red pixels in each, MEASURED), no mane, no tail, no rider, no letter, no number, no danger colour; the six gallop keys read as one stride, the two halt keys differ by the head. |
| t2 | `original/t2_horse.png` | `1a125634b4bdaebc90e4f1c39e57cf33671977f83bf32e615ac07b98393d4827` | yes: the six gallop keys (its two halt keys out of use since `t3_halt.png`; its first halt key still gives the marks and the scale) | What `t1_horse.png` lacked: the approved horse's neck and head. Its horse carried the head high and turned toward the viewer, so the lance could not pass above the head as it does in KN1-1. Asked again as the same eight keys with the neck reaching forward and low and the head in profile, `t1_horse.png` passed in beside the approved pictures so that the body, the saddle and the cloth stay the same horse. Kept: looked at whole at its full size, half by half; eight separate horses, no mane, no tail, no rider, no letter, no number, no danger colour; the head low and forward in every gallop key. |
| t3 | `original/t3_halt.png` | `d239fa3bd952690b37519a44d0df268f4ad523d23779d8786b818cce14f352e3` | yes: both halt keys | What `t2_horse.png` lacked: a second halt key whose legs shift. Its two standing figures had the same legs, and its second figure's saddle cloth sat higher and smaller than the first's, so the cloth jumped between the two keys of the halt. Asked as two figures on one sheet: the standing horse of `t2_horse.png` again, and the same horse resting its near hind leg on the toe, the near foreleg set back, the head a little lower, the cloth the same. Kept: looked at whole at its full size, figure by figure; the same horse, saddle and cloth twice, the hind leg rested on its toe in the second; no rider, no letter, no number, no danger colour. Not as asked: a small tuft of forelock stands between the ears of both (the mane's key lies over it). |
| t1 | `original/t1_manetail.png` | `34b82316254191ad9338a05c1b3647c80659955f9c8b1ad5cff8f70f9e68ca30` | yes: the three tails (lower row). Its three manes (upper row) are NOT in use | First take of the hair. The tails are kept: hair alone, a root stub at the right end, three different sways. The manes are not used: each was painted with an ear and a pointed tip, so that it reads as a bird's head. |
| t2 | `original/t2_mane.png` | `03657e1bc130b0fe9ce11fb99f8d06206be644c1767abe5eec6e475de6191611` | yes: the three manes | What t1 lacked: a mane that is hair only. Asked alone on its sheet, as a long narrow band with a clean growth line, with the words that no ear, head or beak stands on it. Kept: three bands of hair, the same length, the locks low, lifted and tossed; no letter, no number. |

## The prompts, whole

### `original/t1_horse.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Draw one wide landscape sprite sheet (16:9) holding exactly 8 figures of this one same horse WITHOUT its rider, in a grid of 4 columns and 2 rows, evenly spaced, with clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same horse at the same scale, facing right in the same three-quarter side view as image 1, wearing the same leather bridle with the reins lying short on the neck, the same empty brown leather saddle with its stirrup, and the same crimson caparison with scalloped gold trim and gold sunburst emblems as in image 1. The horse's barrel, saddle and caparison keep the same size, the same shape and the same level tilt in all eight figures; only the legs, the neck and the head move.

Important: every figure is drawn with NO mane and NO tail. The crest of the neck is bare smooth brown coat with no hair standing on it, there is no forelock between the ears, and the rump ends in a bare rounded croup with no tail hair at all. The mane and the tail are painted separately and laid over by the game. No rider, no knight, no lance, no cape.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figures 1 to 6 are the six keys of the horse's gallop cycle in order (top row left to right: 1, 2, 3, 4; bottom row: 5, 6), so that played in a loop they read as a full, powerful gallop:
1. Gathered, in the air: all four hooves off the ground and bunched under the belly, the forelegs folded at the knee, the hind legs swung forward under the body.
2. Hind landing: both hind hooves reach forward and touch the ground under the belly, the croup low; the forelegs still folded and lifted ahead of the chest.
3. Drive: the hind legs push off and stretch out behind the body, while both forelegs reach far forward ahead of the chest; the whole horse stretched long, neck and head reaching forward and a little lower.
4. Fore landing: the leading foreleg strikes the ground straight under the shoulder, the second foreleg just behind it; the hind legs trail straight out behind in the air.
5. Fore support: the body rolls forward over both forelegs, which slant back under the chest on the ground; the hind legs begin to fold and swing forward in the air.
6. Lift off: the forelegs leave the ground and fold up, the hind legs tucked forward under the belly, the head and neck rising a little, about to return to figure 1.

Figures 7 and 8 (bottom row, third and fourth) are the same horse standing still at a halt, all four hooves planted on the ground, still facing right in the same three-quarter view:
7. Standing square and alert, head up.
8. The very same standing pose with the same legs and hooves in the same places, the head and neck lowered a little and the near foreleg's knee slightly relaxed.
```

### `original/t1_manetail.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Draw one wide landscape sheet (16:9) of separate hair pieces for this horse, as loose cut-out parts for a layered game sprite: exactly 6 pieces in a grid of 3 columns and 2 rows, evenly spaced, with clear empty space between them so that no piece touches another and nothing is cut off by the picture's edge. There is NO horse body, NO head, NO legs, NO knight and NO cloth anywhere on the sheet: only hair. Every piece is the same dark brown, coarse, shaggy hair as the mane and the tail of the horse in image 1, with the same dark outline, the same brush texture and the same warm lighter brown strands.

Top row, three keys of the MANE alone, all three the same size: the whole mane of the horse of image 1 lifted off its neck as one piece, drawn at the same slant the neck has in image 1 (rising from the withers at the lower left up to the poll between the ears at the upper right), with a short forelock tuft at its upper right end. Its lower right edge, where it grows from the neck crest, is one clean smooth curve; its upper left side is ragged locks blown back toward the left by the wind of a gallop.
1. Mane, locks streaming back and low.
2. Mane, locks lifted higher, in the middle of a bounce.
3. Mane, locks tossed up and curling at their tips.

Bottom row, three keys of the TAIL alone, all three the same size: the whole tail of the horse of image 1 as one piece, its root (the dock, where it joins the rump) at the right end of the piece, the long hair streaming out toward the left.
4. Tail streaming straight back, level.
5. Tail lifted in an arc, its tip higher than its root.
6. Tail sunk in an arc, its tip lower than its root, the hair fanned a little.

Fully transparent background. No ground, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

### `original/t2_mane.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Draw one wide landscape sheet (16:9) of separate hair pieces for this horse, as loose cut-out parts for a layered game sprite: exactly 3 pieces side by side in one row, evenly spaced, with clear empty space between them so that no piece touches another and nothing is cut off by the picture's edge. Each piece is the MANE of the horse of image 1 and nothing else: only hair. There is NO horse, NO head, NO ear, NO eye, NO muzzle, NO neck, NO body, NO knight and NO cloth anywhere on the sheet; a piece must not look like an animal or a bird, and it has no pointed tip like a beak.

Each mane is one long narrow band of coarse dark brown hair with warm lighter brown strands, the same hair, dark outline and brush texture as the mane of the horse in image 1. The band is about four times as long as it is wide. It lies along a slanted line rising from the lower left (the withers end) to the upper right (the poll end), at the same slant the horse's neck has in image 1. Its lower right edge, where the hair grows out of the neck crest, is one clean, smooth, gently curved line with nothing below it. From that line the locks are blown up and back toward the upper left by the wind of a gallop, ending in short ragged tips. Both ends of the band are blunt tufts of hair. All three manes are the same length and the same hair; only the locks move:
1. The locks lying low and streaming back, close to the growth line.
2. The locks lifted a little higher, in the middle of a bounce.
3. The locks tossed highest, their tips curling.

Fully transparent background. No ground, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

### `original/t2_horse.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Image 4 is the sheet of this horse's eight keys as it stands now, painted to these images. Paint that sheet again, changing ONLY the neck and the head of each figure. Keep everything else of image 4 exactly as it is: the same eight figures in the same eight cells (4 columns, 2 rows), each at the same place and the same scale, the same legs and hooves in the same positions in every figure, the same barrel, the same empty brown leather saddle with its stirrup, the same crimson caparison with scalloped gold trim and gold sunburst emblems, the same colours, the same dark outline and brush texture. No figure touches or overlaps another and nothing is cut off by the picture's edge.

What is wrong in image 4 and must change: the neck is carried too upright and the head is held too high and turned toward the viewer. In image 1 the galloping horse stretches its neck FORWARD and low and its head is seen in clean side profile. Paint the necks and heads like image 1:
- In the six galloping figures (top row, and the first two of the bottom row) the neck reaches forward from the withers, sloping only a little upward, its crest a long low line; the head is carried well out in front of the chest, in pure side profile facing right (one eye, one nostril, the white blaze seen from the side as a narrow stripe), the nose pointing right and a little down. The top of the head, between the ears, is LOWER than the top of the saddle's front arch, so that a lance held level above the saddle would pass clear above the ears. The ears lie back. In the third figure (the long stretched drive) the neck and head reach furthest forward and lowest; in the first and sixth (gathered in the air) they are a little higher, but still forward and in profile.
- In the two standing figures (bottom row, third and fourth) the neck rises at a calm angle of about forty-five degrees, the head in the same clean side profile facing right; in the fourth the head and neck are lowered a little more than in the third.
The same leather bridle on every head, the reins lying short on the neck.

Important: every figure is drawn with NO mane and NO tail. The crest of the neck is bare smooth brown coat with no hair standing on it, there is no forelock between the ears, and the rump ends in a bare rounded croup with no tail hair at all. The mane and the tail are painted separately and laid over by the game. No rider, no knight, no lance, no cape.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

### `original/t3_halt.png`

```
Image 1 is the approved figure to match: a knight in silver plate armour with gold trim, a gold-visored helmet with a tall crimson feather plume, a red neck scarf and a long tattered crimson cape bearing a gold sunburst, couching a long lance with a dark red shaft and a long gold tip, riding a bay (warm brown) war horse with a dark brown mane and tail, a white blaze on its face, a leather bridle, a brown leather saddle and a crimson caparison (saddle cloth) with scalloped gold trim and gold sunburst emblems, seen in a three-quarter side view facing right, at a gallop. Image 2 is the approved sheet that figure comes from (its right side shows the same knight, the same lance and the same horse taken apart). Image 3 is the same horse and knight from another approved sheet. Match the hand-painted medieval fantasy game-sprite style of these images exactly: the same dark outline, the same chunky painterly brush texture, the same colours and materials, the same soft light from the top left.

Image 4 is this same horse standing at a halt, without its rider, as it is painted now for the game. Draw one wide landscape sprite sheet (16:9) holding exactly 2 figures of this horse side by side in one row, evenly spaced, both at exactly the same scale, with clear empty space between them so that they do not touch or overlap and nothing is cut off by the picture's edge.

- LEFT figure: image 4 painted again exactly as it is, unchanged: the same standing pose, the same four legs and hooves in the same places, the same neck and head in clean side profile facing right, the same barrel, the same empty brown leather saddle with its stirrup, the same crimson caparison with scalloped gold trim and gold sunburst emblems lying at the same place on the body.
- RIGHT figure: the very same horse a moment later, shifting its weight as a standing horse does. Its barrel, back, saddle, stirrup, caparison, chest, neck and bridle are IDENTICAL to the left figure: the same size, the same shape, the caparison hanging at the same place and the same height, covering the same part of the body. Only two things change. First, the legs: the near hind leg (the hind leg closest to the viewer) is RESTED, its hoof tipped up onto the toe with the heel lifted clear, the fetlock and hock bent and relaxed, the hoof set a little forward of where it stood, so the hip on that side drops slightly; the far hind leg stands straight and carries the weight; the near foreleg is set half a hoof's length further back than in the left figure, and the far foreleg stays where it was. All four hooves still end on the same ground level as in the left figure. Second, the head: carried a little lower and the nose a little further forward than in the left figure, still in clean side profile facing right, the ears turned slightly back.

What the last sheet lacked and this one must mend: its second standing figure had exactly the same legs as its first, so the standing horse looked frozen; and its caparison sat higher and smaller than on the first figure, so the cloth jumped between the two. Here the legs must clearly differ between the two figures and the cloth must not.

Important: both figures are drawn with NO mane and NO tail. The crest of the neck is bare smooth brown coat with no hair standing on it, there is no forelock between the ears, and the rump ends in a bare rounded croup with no tail hair at all. The mane and the tail are painted separately and laid over by the game. No rider, no knight, no lance, no cape.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.
```

## The rear hoof points (rule 8 of `kit/addenda/012-sizes-and-lengths.md`)

`python3 assets-src/mount-destrier/hoof-measure.py` reads the horse keys and `part.json`, changes no picture, and writes `proof/rear-hoof.json` and `proof/Dusk Knight - Rear hoof points measured on the mount's keys - 2288x842.png` (a sheet of the keys laid by script, with the pivot's line and the marks; no take). MEASURED 9:38 AM MT, Dec 3, 2026: at a gallop the rear hooves touch 0.138, 0.289 (`horse-gallop-2`) and 0.636 L (`horse-gallop-3`) behind the ground pivot, mean 0.354 L; at a halt 0.213, 0.214, 0.347, 0.433 L, mean 0.302 L. The method and its one judgement by eye are in the script's head.

## What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

- Against KN1-1 (does not match the approved picture): the mane is still thinner than the approved bushy one, though it now lies along the crest (`mane.overhang` raised); the tail is thinner too. The head is now low and forward, in profile, as the approved one.
- The halt is two keys: the standing horse and the horse resting its near hind leg, stepped at the idle's rate; the leg goes from standing to rested in one step, with no key between (motion that stutters). A tuft of forelock painted on the halt keys shows under the mane's poll end at a large size. The halt keys are scaled from a larger sheet and the gallop keys are not: at a large size the halt's brushwork is a little finer than the gallop's (does not match).
- The gallop's six keys are an eye's stride, not a studied one: the body's fall on key 3 is the largest step between two keys and may read as a jolt at a slow gallop (motion that stutters).
- The narrow gaps of `game-plan/BALANCE-feel.md` l.214 are left open within a key (the script lays no edge on background bracketed by paint within the clearance, and stops if one is filled; the count a key is `openGapPx` in `keys/index.json`). Not seen by it: a gap between two layers (the lance over the head, the tail by the hind leg).
