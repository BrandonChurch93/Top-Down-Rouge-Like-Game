# Recipe: the Destrier's layers (`mount_destrier`; MO1-1, KN1-1)

Kept by knight_painter (Q4, P5 of `work/SAMPLE-MAP.md` 3.2). Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block). `prompts/` holds every prompt whole, by the file it made.
- `passed-in/MO1-1-crop.png`: a crop of the approved MO1-1, passed in.
- `keys/`: 14 keys cut by `assets-src/rider/build-rig.py` (one script for the mount and the knight, since the layers join): `horse-gallop-1` to `-6` and `horse-halt-1`, `-2` (the horse's body and legs with saddle, saddle cloth and bridle, no mane, no tail; the tool's own pixels), `mane-1` to `-3` and `tail-1` to `-3` (hair alone, scaled by Lanczos to the horse's pixels a L). `keys/index.json`: each key's sheet, the sheet's sha256, its box and its factor.
- `edge/<key>.png`: the dark edge and its ivory companion (LR323; `game-plan/BALANCE-feel.md` l.214 to l.216), widths and colours read from `src/world/bodies/plan-lines.json`, none typed. So that the rig keeps one outline and not one a layer: the horse's edge is left out round the tail's root, the mane's where the standing horse's neck lies under it. The tail lies under the rump by half its root inset (`rig-marks.json`, `tail.rootInset`), so no outline stands between the two. On a fine tip (a hair of the tail) the ivory companion moves to the allowed outer strip and the dark stays inside, as l.215 rules; `fine` is where the two inner bands of both sides would meet, a measure of the plan's own widths. `flash/<key>.png`: the key's shape in white, for the hit.
- `part.json` (written by the script): pack `common`; 323 px of the source are 1 L (PICK below); each frame its own anchor (the horse: the rider's place on the ground; the mane: its poll end; the tail: its root) and `from`, the tool's untouched file. `marks.json`: every made file with its original's path and sha256.
- Where the layers join is `src/world/rider/rig.json`, written by the same script from `assets-src/rider/rig-marks.json` (the painter's marks on the sheets) and from what it measures (the saddle cloth's middle, the ears, the rump of each key).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `background: "transparent"`, `aspect_ratio: "16:9"`, every call with `model: "gpt_image_2_6_flare"` named in it (never the default choice, never `seedream_5`). MEASURED on each file's own PNG chunk `caBX` (C2PA): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- The ground: a true transparent background on every take (RGBA, 1672x941). No key colour was needed.
- Date: Dec 3, 2026, 2:36 to 2:44 AM MT (`TZ=America/Boise date`).
- Passed in, in this order, on every take of both folders: (1) `assets-src/rider/passed-in/KN1-1-crop.png` (838x590: the left figure of the approved KN1-1, cut by the sheet's own alpha and laid on white with a margin; a crop of an approved picture, not a made one); (2) the approved sheet whole, `references/approved/Dusk Knight - Approved - KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png` (git blob 62959c111a1496ab6febb7bbfb618de1f684630b); (3) `assets-src/mount-destrier/passed-in/MO1-1-crop.png` (563x448: the top left of six of the approved `references/approved/Dusk Knight - Approved - MO1-1 - Destrier top left of six on sheet MO1 - 1672x941.png`, git blob 44180c1693069b0cfb0bb7588e4d71b3522954dd, laid on white). Nothing else: no rejected direction, no working picture, no other game's art.
- kit/02 marks MO1-1 `to confirm`: the horse is built to MO1-1 and KN1-1 as they stand, and the reading waits on Brandon's word.

## PICKS

- PICK (`kit/03-METHOD.md` l.96; `game-plan/ENEMIES-animation.md` l.36): layers. The horse's body and legs as painted keys with NO mane and NO tail; mane and tail as their own keys, so that a mutation can change them later.
- PICK (`game-plan/BALANCE-feel.md` l.19: the horse body, rump to muzzle, is 1 L, and no setting holds it): `part.json` says the standing horse's width on the tool's sheet (323 px, key `halt-1`, measured by the script) is 1 L.
- PICK (`game-plan/BALANCE-feel.md` l.212, the shadow stays on the rider's ground pivot, not on the lowest hoof): one anchor for all eight horse keys, set from the saddle cloth's middle (the part of the body that does not bend), under the standing horse; at a gallop the body rides lower by what the script measures, so that the hoof that reaches furthest down in the six keys touches the ground where the standing hoof does.
- PICK (no line of the plan names the count): six gallop keys and two halt keys on one sheet, so that the tool paints one horse at one scale; three keys each of mane and tail, stepped there and back.

## Takes (count by piece: horse keys 1, kept 1; mane and tail 2, kept 2)

| Take | File | sha256 | In use | What the take before lacked; why this one is kept |
|---|---|---|---|---|
| t1 | `original/t1_horse.png` | `e45328cc8085053269bfb9499f18bfe7a9bd4203b2a159835378d6d3cb338363` | yes: all 8 keys | First take. Kept: looked at whole at its full size; eight separate horses, the same horse in every one (saddle cloth of 3,750 to 4,012 red pixels in each, MEASURED), no mane, no tail, no rider, no letter, no number, no danger colour; the six gallop keys read as one stride, the two halt keys differ by the head. |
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

## What a fresh eye would fault (by the kinds of `kit/FAULTS.md`; no picture gets a number)

- Against KN1-1: the horse carries its head higher and its neck more upright than the approved figure, whose neck reaches forward; the mane and the tail are thinner than the approved bushy ones.
- The two halt keys differ little (the head alone); the legs do not shift.
- The gallop's six keys are an eye's stride, not a studied one: key 5 and key 6 are close.
- Not done: the plan's line on gaps narrower than two pixels (the edge may close the gap between two legs at the game's size).
