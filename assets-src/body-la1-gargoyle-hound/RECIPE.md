# Recipe: the Gargoyle Hound's keys (`enemy_la1_gargoyle_hound`, EN1-2)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md`; the package's order "After BODY: the Gargoyle Hound"). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (copied with `cp`; sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block). `original/not-kept/` holds the take that is not in use, for the count and for a second eye. `original/prompts.json` holds every prompt whole, by the file it made.
- `passed-in/EN1-2-crop.png`: the Gargoyle Hound cut off the approved sheet by the sheet's own alpha and laid on white with a margin (597x363; the paint is 549x315; sha256 `a0a131066cc9f140a809c3c43cf4bc7ddeec4a2169647126e91225572b2158d9`), the first picture passed in. It is a crop of an approved picture, not a made one.
- `keys.json`: which key stands where on each sheet (`cal`: the scale figure). `cut-keys.py`: cuts the sheets into `keys/<name>.png`, one canvas (1152x640) and one foot point (576, 600) for all, each sheet scaled by one factor so that its first figure (asked as an unchanged copy of EN1-2) is 549 px long, as EN1-2 is on the approved sheet; each key's lowest paint on the foot line and the mean column of its alpha on the foot column. `keys/index.json`: each key's sheet, its sha256, its box and its factor (1.036 to 1.286).
- `derive.py`: makes of each key, by code and with no picture tool, `edge/<key>.png` (the dark edge and its ivory companion, LR323) and `flash/<key>.png` (the key's shape in white, for the hit flash). Its widths and colours are read from `src/world/bodies/plan-lines.json` (`game-plan/BALANCE-feel.md` l.214 to l.216), none typed. Not done there: the plan's line on gaps narrower than two pixels.
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): 23 keys, 23 edges, 23 flashes, each frame with `from`, the tool's untouched file its key was cut from (written by `derive.py` out of `keys/index.json`; the pack hashes that file into `pack.json`, `originals`). `marks.json` (by `derive.py`): every made file of `keys/`, `edge/` and `flash/` with its original's path and sha256.
- `proof.py`: makes the sheets of the keys in `proof/`. `level-proof.py`: makes the level's stills, sheets and clip in `proof/` from what `src/world/bodies/dev/still.mjs` wrote under `out/work/bodies/`; `proof/level-stills.json` is that run's own account (seed, second, tick, bodies, each painted body in the view, pixels a L, sha256 of each still). `proof/... timeline upright phone.tsv` is made and held by `tests/world/bodies/timeline.test.ts`.
- 23 keys: move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3 (`game-plan/ENEMIES-behaviours.md` l.624 on, the animation set of a regular; the card `Cut-in, Pack Flanker`, l.127 to l.137, for W, S and R).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. `background: "transparent"`, `aspect_ratio: "16:9"`, `model: "gpt_image_2_6_flare"` named in every call (the ruling of Dec 3, 1:11 AM MT). No take with `seedream_5`, none with the default choice.
- MEASURED on all 8 files, kept and not kept, read from each file's own PNG chunk `caBX` (C2PA, 21,815 or 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- Passed in, in this order, on every take: (1) `passed-in/EN1-2-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else; no rejected direction; no working picture.
- The ground: a true transparent background on all 8 takes (RGBA). No key colour was needed.
- Dates: Dec 3, 2026, 1:57 AM MT (seven sheets in one round, a clip a sheet) and 2:00 AM MT (the recovery again).
- Where it stands in the ruling "pictures are generated inside the look sample only": the Gargoyle Hound is the second regular of the sample's own level (LA1.1; MEASURED, the dev page's run of the real rules, seed 20261202: 15 hounds in the wide view at second 90, 26 at second 120) and the second body of this package's order, confirmed by the lead's mail of 2:08 AM MT ("the Gargoyle Hound next").

## PICKS

- PICK (`kit/03-METHOD.md` l.89, "Keys are painted by image generation with the body's sheet passed in, cut to pieces, and packed"): one sheet a clip, with EN1-2 asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale; then cut by alpha into one file a key. The Boar Raider's way, unchanged.
- PICK (`game-plan/ENEMIES-animation.md`, section 3, the row of the regulars; `kit/03-METHOD.md` l.91): a regular is a whole painted key, with shadow, squash and tilt by code.
- PICK (`game-plan/BALANCE-feel.md` l.236, Light, drawn length 0.70 L; no setting holds it): `part.json` says 549 px of the source stand for 0.70 L, and the 549 px are EN1-2's LENGTH, nose to tail tip, not its height (315 px). Why the length: a hound lies along the ground; l.158 of the same file words the same 0.70 L as a "drawn height", which an upright body satisfies and a hound cannot without standing 1.22 L long over a body radius of 0.24 L; and on the approved sheet itself the Boar Raider's 426 px for 0.55 L give this hound 0.71 L of length. So the hound is 56 px long and about 31 px tall at the wide window. `tests/world/bodies/keys.test.ts` reads the plan's table in `src/data` and fails if the number parts from it.
- PICK (`game-plan/ENEMIES-behaviours.md` l.127 to l.137, the Cut-in: the wind-up lowers and coils, the strike is a low lunge "near ground level", the recovery skids and gathers): the three strike keys keep the belly within a paw's height of the ground, and no key holds a streak, dust or a ground mark (those are the effects' and the marks').
- PICK (the cut): a key is set by the mean column of its paint, not by the middle of its stance as the boar is, because a hound's paws part and close in a run; so the stretch of `strike-2` spreads both ways about the body's point, and the travel of the lunge is the rules' alone.

## Takes: 8 made, 7 sheets in use (the tripwire's count, a piece: move 1 of 12, idle and hit 1, arrival 1, wind-up 1, strike 1, recovery 2, death 1)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_move.png` | move | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `d91f5770ec4c10f9c072e28330c2935084fac8e5fcfaa42f5d119dd37bd3d7c1` | KEPT at the first take. The four keys of the gallop differ in the legs (gather, push-off, front landing, pull-through) and the push-off is plainly the long one. What it lacks is in the faults below (the first and the fourth key are near alike) |
| `original/t1_idlehit.png` | idle and hit | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `5569bfe9eb97166c624a7734fb39c0341b2976e69e39b78bf9c641688e1dc6c7` | KEPT at the first take. The two idle keys stand alike but for the chest, the wings and the tail tip; the first hit key rears onto the hind legs, the second braces low |
| `original/t1_arrival.png` | arrival | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ed3ec895a12f10c71134c1ef5717ba812114484541efb6aed78a2de280fc923f` | KEPT at the first take: forepaws down with the rump high, the deep crouch, the square stand |
| `original/t1_windup.png` | wind-up (Cut-in, W1 to W3) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `6ebfe35b0ebc59251e90ec84de23a0f9a5752152f0564061922e493b01e3c282` | KEPT at the first take: forelegs planted, hips dropped, the whole body pressed flat with the muzzle level: each key lower than the one before, as the card words it |
| `original/t1_strike.png` | strike (Cut-in, S1 to S3) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `73ee0b4359fa52df8f2e54fc289dcb5011d7dbb8517e4991f0d8fbc29c5af3e6` | KEPT at the first take: the drive off the hind legs, the full stretch with the forelegs spread, the tuck; all three near the ground |
| `original/not-kept/t1_recovery.png` | recovery (Cut-in, R1 to R3) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `585c48784c09ff178c18737581806afb522b70d02a96b6b9354ccd9ab62778ac` | NOT KEPT: in its third key the head was turned full to the viewer and drawn from the front with a short muzzle, so that it read as another creature; its first key also threw a foreleg far ahead |
| `original/t2_recovery.png` | recovery (Cut-in, R1 to R3) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a95891fd0add5350bccb32cf9854cb0e373dc2d3007563fd0903eb77a13add88` | KEPT. What take 1 lacked: the head of EN1-2 in every key. Added: one sentence that the head keeps the long muzzle in profile, pointing right, never turned to the viewer; the third key written again as a raised, alert head looking ahead |
| `original/t1_death.png` | death | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `fbfd4c6d75e11a4d0ab0639aa66a25d5259f018bcf639a902fc940b028e62985` | KEPT at the first take: struck with the eyes gone dark, fallen with a wing broken off, a low heap of stone with the horned head on it; no blood |

Every take was looked at whole at its full size before it was cut, and every cut key again at the source's size with its edge. None holds a letter, a number, a title word, a brand, another game's art or a person. The amber of the eyes is EN1-2's own and is not the danger colour of a mark; the dead keys' eyes are dark. No key holds a ground mark, a trail, blood or dust.

## What a fresh eye would fault (no number: the comparison sets do not exist yet; kinds of `kit/FAULTS.md`)

- does not match the approved picture: EN1-2's two wings stand off the shoulders as clear ragged fans; in the run and the strike they are laid back and at 56 px read as a dark lump on the shoulders. The stone of the keys is a little smoother than EN1-2's chiselled hide. The plan's ivory companion edge (LR323) lies on a pale grey body, so in the level the hound reads paler than EN1-2 and its thin tail reads white.
- one key against the next: `arrival-1` (legs straight, rump and tail high) stands 430 px tall where the stand is 306 to 337, so the first arrival key reads as a larger hound for its 8 ticks. `hit-1` rears onto the hind legs like an upright body: a strong change of shape for 4 ticks.
- motion that stutters or floats: `move-1` (gather) and `move-4` (pull-through) show nearly the same legs, so the gallop reads by `move-2` (the long push-off) against the three others; at 4 keys in about 22 ticks the legs flicker more than they stride.
- one thing reads as another: in `death-2` the wing that broke off hangs over the body with no ground under it; in `death-3` the tail's end lies apart as a hook.
- crowd: where hounds and boars stand in one clump the hound's long body lies over three or four boars; the scene orders the bodies, not this painter.

## The prompts, whole

### `t1_move.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of its run cycle, a fast, low, bounding gallop close to the ground, so that the four keys played in a loop read as running. The wings are folded back flat along the shoulders and the tail streams out straight behind in all four:
2. Gather: the back is arched up, all four paws are bunched close together under the belly, the hind paws planted just behind the forepaws, head low and forward.
3. Push-off: the hind legs have driven straight out behind, the forelegs reach straight out ahead, the whole body is stretched long and flat and low, only the hind toes still touch the ground line.
4. Front landing: both forepaws have landed on the ground line under the chest, shoulders taking the weight, the hind legs are lifted and swinging forward under the body, the rump higher than the shoulders.
5. Pull-through: the hind paws are planted under the belly, the forepaws are just lifting off and curling up toward the chest, the back level, head thrust forward.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_idlehit.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 and 3 are the two keys of its idle, figures 4 and 5 the two keys of its flinch when hit:
2. Idle A: it stands still on all four paws, legs braced a little apart, head held low and level, jaws slightly open in a quiet snarl, wings folded, tail hanging in a low curve.
3. Idle B: the same stand with the chest and shoulders risen a little as if breathing in, the head lifted slightly, the wings lifted a little off the shoulders, the tail tip curled upward.
4. Hit A: it flinches hard away from a blow from the right: the head and neck are thrown back and up, the eyes squeezed shut, the jaws wide, one forepaw lifted off the ground, the body rocked back onto its haunches, the wings jolted open.
5. Hit B: it catches itself: all four paws are back on the ground and spread wide, the body low and braced, the head ducked below the shoulders, eyes open and glaring forward again.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_arrival.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of its arrival, as it drops onto the field and comes ready:
2. Landing: it comes down from a leap, both forepaws just touching the ground line with the forelegs straight, the hindquarters still high in the air behind, the tail up, the stubby wings spread open for balance.
3. Crouch: it has landed and sunk deep, all four legs bent, the belly almost on the ground line, the head low, the wings half folded, the tail lashing to one side.
4. Ready: it has risen to stand square on all four paws, head up and turned forward, jaws open in a snarl, wings folded, tail raised.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_windup.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of the wind-up of its pounce, a warning the player must be able to read at a glance, each key lower and more coiled than the one before:
2. Plant: both forelegs are planted stiff and straight ahead of the chest, the head is level and thrust forward, pointing along the line it will leap, the hindquarters still standing at their full height, the wings folded.
3. Gather: the hips have dropped and the hind legs are folded tight under the belly like springs, the back sloping down from the shoulders to the rump, the stubby wings flared out to the sides for balance, the tail stiff.
4. Coiled: the whole body is pressed low, the belly brushing the ground line, the muzzle flat and level just above the ground, the shoulders bunched high and coiled above the head, the wings laid back flat, the tail straight out behind. It is plainly about to spring.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_strike.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of its pounce, a fast low lunge that skims the ground and ends in a snapping bite; it never rises high into the air, the belly stays within a paw's height of the ground line in all three:
2. Drive: it launches off its hind legs, which are thrust out straight behind with the toes still on the ground line, the forepaws just leaving the ground and reaching forward, the body a low rising wedge, the jaws opening.
3. Stretch: the full reach of the leap: the forelegs are spread wide and stretched far ahead with the claws out, the torso drawn out long and flat, the hind legs trailing straight behind, the jaws wide open in a snapping bite, the wings swept back flat, the tail straight.
4. Tuck: it comes down: the forepaws reach for the ground line under the chin, the hind legs are tucked up under the belly, the back rounded, the jaws snapped shut.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_recovery.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of its recovery after the pounce has landed, as it skids to a stop off balance and then gathers itself; it never rears back or coils again:
2. Skid: it has landed heavily on its forepaws, which are braced wide apart and stiff ahead of the body, the chest low, the hindquarters still high and swinging round behind, the tail whipping to the side, the head down.
3. Settle: the haunches have swung back under the body and sat low, the hind paws planted, the forelegs still braced, the back level, the wings half open, the head beginning to lift.
4. Look: it stands square on all four paws again, the head raised and turned to look back over its shoulder toward the viewer's left, jaws slightly open, the wings folded, the tail curled.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t1_death.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of its death, a stone statue breaking; there is no blood and no flesh, only stone:
2. Struck: it staggers, the forelegs buckling at the knees, the head thrown up and back, the jaws open, the amber eyes dimmed to dark, a few dark cracks running across its shoulder and flank.
3. Falling: it has toppled onto its side, the legs stiff like a fallen statue's, one wing snapped off and lying beside it, the cracks wide across the body, the eyes dark.
4. Rubble: it lies as a low heap of broken grey stone on the ground line: the cracked head with its two horns resting on the pile, chunks of the body, a broken wing and a piece of the tail beside it, the eyes dark. The heap is low and no longer than the hound was.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```

### `t2_recovery.png`

```
Image 1 is the character to draw, the Gargoyle Hound: a four-legged gargoyle hound carved of grey weathered stone, its whole hide chiselled and faintly cracked like rough granite, with a broad muscular chest, two small ragged stone bat-wings on its shoulders, two dark swept-back brow horns and a small dark horn at the back of the skull, glowing amber eyes, open jaws with pale stone fangs, heavy paws with dark claws, and a long tapering whip-like stone tail. Image 2 is the approved style sheet it comes from (it is the top middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same grey stone colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 4 full-body figures of this one same creature in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another, not even with a tail tip or a wing tip, and nothing is cut off by the picture's edge. Every figure is the same hound at the same scale and the same body length, with the same stone hide, the same two small wings, the same horns, the same amber eyes, fangs, claws, tail and colours as image 1, facing right in the same three-quarter side view as image 1, its paws resting on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no motion lines, no streaks, no glow, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 4 are the three keys of its recovery after the pounce has landed, as it skids to a stop off balance and then gathers itself; it never rears back or coils again. In all three the head keeps exactly the long wolf-like muzzle of image 1 seen from the side, in profile, pointing to the right; the face is never turned to the viewer and never drawn from the front.
2. Skid: it has landed heavily on its forepaws, which are braced wide apart and stiff ahead of the body, the chest low, the hindquarters still high and swinging round behind, the tail whipping up, the head down near the forepaws.
3. Settle: the haunches have swung back under the body and sat low like a dog half sitting, the hind paws planted, the forelegs still braced straight, the back sloping down to the rump, the wings half open, the head beginning to lift.
4. Look: it stands square on all four paws again at its full height, the neck raised and the head lifted high and alert, the muzzle level and pointing right, as it looks ahead for its next prey, jaws slightly open, the wings folded, the tail curled up.

In every figure it stays a heavy stone statue come alive: it never becomes a living furry wolf or dog, never grows larger wings, never loses a horn, and its wings stay small, ragged and stubby, far too small to fly.
```
