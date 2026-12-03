# Recipe: the Boar Raider's keys (`enemy_la1_boar_raider`, EN1-1)

Kept by bodies_builder (Q3, P4 of `work/SAMPLE-MAP.md` l.156). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes). `original/not-kept/` holds the take that was not kept, for the count and for a second eye. `original/prompts.json` holds every prompt whole, by the file it made.
- `passed-in/EN1-1-crop.png`: the Boar Raider cut off the approved sheet by the sheet's own alpha and laid on white with a margin (406x474; the paint is 358x426), the first picture passed in. It is a crop of an approved picture, not a made one.
- `keys.json`: which key stands where on each sheet. `cut-keys.py`: cuts the sheets into `keys/<name>.png`, one canvas (768x640) and one foot point (384, 600) for all, each sheet scaled by one factor so that its first figure (asked as an unchanged copy of EN1-1) is 426 px tall, as EN1-1 is on the approved sheet. `keys/index.json`: each key's sheet, its sha256, its box and its factor.
- `part.json`: what the pack takes (the pack's script is /root/sheets_builder's). `proof.py`: makes `proof/`.
- 23 keys: move 4, idle 2, hit 2, arrival 3, wind-up 3, strike 3, recovery 3, death 3 (`game-plan/ENEMIES-behaviours.md` l.624 on, the animation set of a regular; the Hook's card for W, S and R).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model: the default model (`model` not set). `background: "transparent"`, `aspect_ratio: "16:9"`.
- Passed in, in this order, on every take: (1) `passed-in/EN1-1-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png` (git blob da9a41463e4702f98ec2af32c27ff19d11298756). Nothing else; no rejected direction; no working picture.
- The Round 6 cut-outs and tell keys do not hold him (land 1 has the Houndmaster EN144-1 and Vane LB9-1; the tell keys are AT183-1 to AT185-1), so none was passed in. The Round 5 strip AT1-1 was read for the Hook's poses only and not passed in (it carries letters and the danger colour).
- The ground: the default model gave a true transparent background on all 8 takes (RGBA; 62 to 77 percent of a sheet has alpha under 10). No key colour was needed.
- Date: Dec 3, 2026, 12:56 to 1:02 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.89, "Keys are painted by image generation with the body's sheet passed in, cut to pieces, and packed"): one sheet a clip, with EN1-1 asked first on every sheet as a figure of known size, so that a script can bring every sheet to one scale; then cut by alpha into one file a key. Not one call a key: 23 calls would give 23 scales and 23 chances of another boar.
- PICK (`game-plan/ENEMIES-animation.md`, section 3, the row of the regulars; `kit/03-METHOD.md` l.91): a regular is a whole painted key, with shadow, squash and tilt by code. This is the plan's own way for the small bodies, so no fallback was taken.
- PICK (`game-plan/BALANCE-feel.md` l.235, Fodder, drawn length 0.55 L; no setting holds it): `part.json` says 426 px of the source stand for 0.55 L. `tests/world/bodies/keys.test.ts` reads the plan's table in `src/data` and fails if the two part.

## Takes: 8 made, 7 kept (the tripwire's count: the piece has its kept pictures at take 2 of the walk; 1 take each for the others)

| Take | File as asked | Clip | Try | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| t1 | `original/not-kept/t1_move.png` | move | 1 | `3b2a8d06859e9582196bbba0a51613dc5e5564e0d4394fbe3c4ab71f1984c68f` | NOT KEPT: the two step keys showed the same legs, and the fourth key (drop) squatted 13 percent lower than the others (365 px against 421 px of paint at one scale), so the walk would hop |
| t2 | `original/t2_move.png` | move | 2 | `93755879859528cec02aae8708eeb11227b0e6afe4cc4a2e5e2869f5fe18a9ff` | KEPT. What take 1 lacked: legs that change and one height. The prompt was written again around the legs alone (contact, passing, contact, passing; "he never crouches"); the four keys now stand 428 to 434 px tall |
| t1 | `original/t1_idlehit.png` | idle and hit | 1 | `8ef4323e3ae6d1f13c812d0ba2d9e57b7e9c6462c61e87cd4715d550c02cd5b9` | KEPT at the first take |
| t1 | `original/t1_arrival.png` | arrival | 1 | `0c9ae3ff82b3df5dbc47a4121c5c1cc4ccc7f2a80a701301c82c64e8fe36ff27` | KEPT at the first take |
| t1 | `original/t1_windup.png` | wind-up (Hook, W1 to W3) | 1 | `2122eece6883c0cb4ec0fa9d875de474ef5b043ddb2f9ae355bf4c153a74f866` | KEPT at the first take (the tool gave 1536x1024 for this one, 2172x724 for the others) |
| t1 | `original/t1_strike.png` | strike (Hook, S1 to S3) | 1 | `f7627e8525ec98ba111a1a0bcd9084f63540fb8337315e4c8ebacbe526601d85` | KEPT at the first take |
| t1 | `original/t1_recovery.png` | recovery (Hook, R1 to R3) | 1 | `0320a3f84457b52d91d9bc18efdddb84a3277962392624c404a9f6324ffd5b96` | KEPT at the first take |
| t1 | `original/t1_death.png` | death | 1 | `14395015dcfe1257d2d0f9734e6462fefde4eda17de811cbda4a68064cc427f5` | KEPT at the first take |

Every take was looked at whole at its full size before it was cut. None holds a letter, a number, a title word, a brand, another game's art or a person. The reds on him are the crimson tunic and scarf of EN1-1, not the danger colour of a mark; no key holds a ground mark, a trail, blood or dust.

## What a fresh eye would fault (no number: the comparison sets do not exist yet; kinds of `kit/FAULTS.md`)

- does not match the approved picture: the front flap of the tunic changes from key to key (long and pointed in `arrival-3`, `windup-2`, `death-1`; short in the walk); the cleaver's blade is longer in `strike-1` and `strike-2` than in EN1-1; the buckler is drawn behind the body through the strike.
- motion that stutters or floats: the two contact keys of the walk (`move-1`, `move-3`) show nearly the same legs; the walk reads by the two passing keys. `idle-2` stands 34 px taller than `idle-1` at the source's size (8 percent), the most a hold may move.
- one thing reads as another: at 44 px the cleaver held low reads as part of the arm; it reads as a blade only in the wind-up and the strike (which is where it must).

## The prompts, whole

### `t1_move.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Walk, near step: the near leg reaches forward with its heel just touching down, the far leg pushes off behind, the buckler shoulder leads, the cleaver hangs low at the rear.
3. Walk, rise: the body at its highest, standing tall over the straight near leg, the far leg passing under the body with the knee bent.
4. Walk, far step: the far leg reaches forward with its heel touching down, the near leg pushes off behind, the cleaver arm swings slightly forward.
5. Walk, drop: the body at its lowest, weight sinking onto the bent far leg, the near leg passing under the body.
A heavy trudging march, shoulders hunched, head low and forward.
```

### `t2_move.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, the feet resting on one invisible horizontal ground line and the top of the mane reaching almost the same height in all five: he never crouches or squats, the body rises and sinks only very slightly. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a heavy trudging march with the torso, head, buckler and cleaver held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the LEFT leg (the one nearer the viewer) is stretched far forward, heel on the ground, and the RIGHT leg (the one farther from the viewer, partly hidden behind) is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands upright on the straight LEFT leg directly under the body, the RIGHT leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched far forward, heel on the ground, and the LEFT leg (the near one) is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands upright on the straight RIGHT leg (the far one) under the body, the LEFT leg (the near one) lifted in front with the knee bent high and the boot off the ground.
```

### `t1_idlehit.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Idle, settled: standing still with both feet planted apart, weight settled low, shoulders dropped, the cleaver hanging at his side and the buckler held loosely in front.
3. Idle, breath in: the same standing pose with the chest lifted and the shoulders raised a little, the head up, the cleaver tip lifted slightly.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the buckler arm thrown up, eyes squeezed shut, feet still planted.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his feet, the head coming back down with a snarl.
```

### `t1_arrival.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Arrival, first step: striding in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the buckler held close.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and boar head pushed forward and low, the cleaver trailing behind.
4. Arrival, stance opens: both feet planted wide, the chest squared and opened, the buckler swung out to the front and the cleaver lifted ready at his side, a challenging snarl.
```

### `t1_windup.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of a horizontal cleaver hook; the feet stay planted in the same place in all three.
2. Wind-up one: he halts with the lead foot planted flat and lowers his shoulders, knees bent, head ducked, the cleaver starting to draw back.
3. Wind-up two: the torso twists away to the rear, the cleaver pulled far back behind him at shoulder height, the buckler tucked tight against the chest.
4. Wind-up three: fully loaded like a drawn bow, the back arched and coiled, the cleaver raised high and far behind his head, the jaw open in a roar, the tusks forward, the rear heel dug in.
```

### `t1_strike.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of a horizontal cleaver hook swung from behind him across his front; the feet stay planted in the same place in all three and he does not lunge.
2. Strike one: the cleaver arm snaps forward, fully stretched out in front of him at chest height with the blade leading, the heel planted, the torso whipped round to the front, the buckler pulled back to the hip.
3. Strike two: the cleaver drawn through the centre, the arm sweeping low across the front of his body, the blade pointing down and forward, the shoulders rotated past square.
4. Strike three: the follow-through, the cleaver arm crossed beyond his near shoulder to the far side of the body, the torso twisted fully through, the head following the blade.
```

### `t1_recovery.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after a heavy cleaver swing; he is open and off balance and the feet stay near the same place.
2. Recovery one: hunched and overbalanced forward, the cleaver hanging low past his knees on the far side, the head down, the buckler arm flung out behind for balance.
3. Recovery two: pulling the cleaver arm back in under his ribs, the torso beginning to straighten, still bent, breathing hard.
4. Recovery three: resetting the lead foot, standing nearly upright again with the buckler coming back to the front and the cleaver returning to his side.
```

### `t1_death.png`

```text
Image 1 is the character to draw, the Boar Raider: a stocky upright boar-headed raider with a dark brown bristly mane, pink snout, two pale curved tusks, brown fur, rusty layered riveted iron pauldrons and bracers, a crimson tunic with a red neck scarf, crossed leather straps and a belt with a square buckle, fur-trimmed brown leather boots, a square butcher's cleaver with a rust-stained blade in his rear hand, and a small round iron-rimmed wooden buckler with an iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top left figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale and the same height, with the same armour, tusks, cleaver, buckler and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his fall; no wound, no blood, no cut parts.
2. Death one: locked in a recoil, twisted away from a blow, head thrown back, arms flung open, the cleaver slipping from his fingers, the body rigid.
3. Death two: folding, one knee buckled to the ground, the torso slumping forward and sideways, the buckler dropping, the head lolling.
4. Death three: dropped whole and limp on his side on the ground line, lying flat, the cleaver and buckler lying beside him, eyes closed.
```
