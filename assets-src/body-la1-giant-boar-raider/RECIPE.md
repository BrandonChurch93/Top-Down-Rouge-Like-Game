# Recipe: the Giant Boar Raider's keys (`enemy_la1_giant_boar_raider`, the giant of EN3)

Kept by giants_painter (Q3B, P9 of `work/SAMPLE-MAP.md`, 3.2; its section 1.3). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block `caBX`). `original/not-kept/` holds the takes that are not in use. `original/prompts.json` holds every prompt whole, by the file it made; `make-prompts.py` writes it.
- `passed-in/EN3-giant-boar-raider-crop.png`: the Giant Boar Raider cut off the approved sheet EN3 by the sheet's own alpha and laid on white with a margin (478x532; the paint is 430x484), the first picture passed in on every take. `passed-in/EN3-giant-boar-raider-cut.png`: the same cut with its alpha, for the proof pictures. Both are crops of an approved picture, not made ones. `passed-in/t2-rest-2-crop.png`: the second figure of this piece's own take `original/t2_rest.png`, cut by its alpha and laid on white, passed in as image 3 of `t3_rest.png` only.
- `keys.json`: which key stands where on each sheet (`cal`: the scale figure; `unused`: a pose of a kept sheet that is no key; `stance`: the boots' own columns on the sheet for the three keys whose blade or shield stands on the ground beside the boots). `cut-keys.py` (Q3's, with the stance read on the body alone): cuts the sheets into `keys/<name>.png`, one canvas (1024x800) and one foot point (512, 740) for all, each sheet scaled by one factor so that its first figure (asked as an unchanged copy of the approved giant) is 484 px tall, as he is on EN3. The factors ran 0.998 to 1.192. `keys/index.json`: each key's sheet, its sha256, its box and its factor.
- `make-part.py`: writes `part.json` (what the pack takes): 33 keys, 33 edges, 33 flashes, each frame with `from`; the size is the plan's drawn length of the class Giant, read from the plan's table by its row. `derive.py` (Q3's, unchanged but for its path): `edge/<key>.png` (the dark edge and its ivory companion) and `flash/<key>.png` (the key's shape in white), and `marks.json` (every made file with its original's path and sha256).
- `keys-proof.py`: the kept keys beside the approved picture as one picture, in `proof/`.
- 33 keys, by the giant's own card (`game-plan/boss-cards/LA1-borderland-keep.md` l.185 to l.196): move 4 (the walk of the regular it grows from), rest 3, entry 3, opening 1, flinch 3, Hook tell 3, strike 3, recovery 3, Warcry Rally tell 3, strike 1, recovery 3, death 3.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "16:9"` on the sheets, `"1:1"` on the two edits of layers try 2.
- Model: `model: "gpt_image_2_6_flare"` named in every one of the 15 calls. MEASURED on all 15 files, kept and not kept, read from each file's own PNG chunk `caBX` (C2PA, 21,815 or 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`. None is `seedream_5`.
- Passed in, in this order: (1) `passed-in/EN3-giant-boar-raider-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png` (git blob b9d5c63e6f706eab3ac0eb7da9473aa999f1e016), on every sheet. `t3_rest.png` also (3) `passed-in/t2-rest-2-crop.png`. The two edits of layers try 2 were passed (1) alone. No rejected direction; no other working picture.
- The ground: a true transparent background on all 15 takes (RGBA). No key colour was needed.
- Date: Dec 3, 2026, 2:37 to 2:42 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the approved giant asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (Q3's way, `assets-src/body-la1-boar-raider/RECIPE.md`).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting (EN3 did this for the Keep)"): the giant's keys are painted from EN3's giant, not Q3's regular keys enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, Giant, drawn length 1.85 L; no setting holds it): `part.json` says 484 px of the source stand for 1.85 L.
- PICK (`game-plan/boss-cards/LA1-borderland-keep.md` l.185 to l.196, the giant's poses a clip): the counts of keys and what each shows are the card's; where the card says "held", the last key of the tell is the held one.

## Layers (the plan's way for a giant: the cleaver arm, the shield arm and the belt trophies painted apart)

Two tries are made and none is kept yet; the third is by code and is told in the report of the rev that holds it. Until a try holds, the keys above are whole painted keys, moved by squash and tilt by code (the named fallback of `kit/03-METHOD.md`), and that is an open item in the mail.

1. One sheet of parts in one picture (`original/not-kept/t1_layers.png`): the body came headless and the parts at three scales.
2. The approved figure edited in place, twice (`original/not-kept/t2_layers_body.png`, `t2_layers_arms.png`): the armless body is whole and close to EN3; the arms are not in register.

## Takes: 15 made, 11 sheets in use (the tripwire's count, a piece: move 1 of 12, entry 1, rest 3, opening and flinch 1, Hook tell 1, Hook strike 1, Hook recovery 1, Warcry tell 1, Warcry strike and recovery 1, death 1, layers 3 pictures in 2 tries)

| File as asked | Clip | Take | Model | sha256 of the tool's file | Size | Kept, and why |
|---|---|---|---|---|---|---|
| `original/t1_move.png` | move | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `8f8170606df01299d95f6fa733dcc6f310f88e39d2d962eb76fcd41476d35ead` | 2172x724 | KEPT at the first take. The four walk keys stand 467 to 497 px of the sheet against the scale figure's 468; legs change key to key (contact, passing, contact, passing); head, shield, cleaver and belt stay as on EN3 |
| `original/t1_entry.png` | entry | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `38d2c3777c5d6baa303112708df10afa84430614d29de142816319dfd1e84a2b` | 1536x1024 | KEPT at the first take: shoulders in shield first; the flat of the cleaver on the shield; snout and tusks up (the card's Entry 3) |
| `original/not-kept/t1_rest.png` | rest | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `8c1fb4b9265630f17c6a3758e47ee6c3537d3137609176f8c462500de81ea8be` | 1536x1024 | NOT KEPT: the cleaver laid on the shoulder shrank to about two thirds of EN3's blade and grew a pointed corner, and the snort key was the key before it with the head a hair lower (no new silhouette) |
| `original/t2_rest.png` | rest | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `dc004d7644c78863cda45a03ccdcbb96c09f9b8dbf98322ee49299282019a763` | 1536x1024 | KEPT for `rest-1` alone (its second figure, shield up). What take 1 lacked: the cleaver of EN3 on the shoulder and a snort that is its own pose. Added: the blade's size against his own leg, "square at its end, never pointed", the snort written as a new silhouette. What it still lacked: in its snort the cleaver lies on the shoulder with no hand on it (the rear fist hangs empty), so its third and fourth figures are no keys |
| `original/t3_rest.png` | rest | 3 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `d0c741a6202e65e26b5a3af43316f9ed0ab39476d3400ab514e54934795846f4` | 1536x1024 | KEPT for `rest-2` and `rest-3`. What take 2 lacked: a hand on the cleaver in the snort. Take 2's good shoulder pose was cut out (`passed-in/t2-rest-2-crop.png`) and passed in as image 3, asked as figure 2 unchanged, and the snort asked as that same figure with only the head and the shield changed |
| `original/t1_openflinch.png` | opening and flinch | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `bebc4ba48a87b9224a70877582d70c8ee53160cc49d7fc8a16f5312c0cd6e8b1` | 2172x724 | KEPT at the first take: winded, leaning on the planted cleaver, snout down, the shield's rim on the ground (Opening 1); shield knocked aside, step back, shield back up (Flinch 3) |
| `original/t1_hooktell.png` | Hook, tell | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `50db6a51ee9113fc617de16a4fdfadbe46243a861192fb9676330a33c1529088` | 1536x1024 | KEPT at the first take: cleaver drawn back at the rear hip; shield tucked and blade upright behind the mane; weight sunk, blade high above the head, jaw open (the card's tell 3, the last held) |
| `original/t1_hookstrike.png` | Hook, strike | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `f76c5e25251fb57c47864c8050e041197256c0fecf56fe6b5f6cd9613b815c94` | 1536x1024 | KEPT at the first take: the full reach to the front (S1), the follow-through across the body (S2), the overshoot low beyond the lead shin (S3); the blade is in front of him in all three |
| `original/t1_hookrecovery.png` | Hook, recovery | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `bc21a531bfdd0136c8558a8e769db25c8471ab662c8ad87cde2ce67ca5057b3f` | 1536x1024 | KEPT at the first take: cleaver low, a step forward, shield up; none of the three raises the blade behind him, so none moves back toward the tell |
| `original/t1_crytell.png` | Warcry Rally, tell | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `44cfdb8454795d3f790420c07f6071bca798e33fa973f34018238d3bf1f1ac0a` | 1536x1024 | KEPT at the first take: the cleaver's flat on the shield, the arm swung wide between the bangs, the head thrown back (the last held) |
| `original/t1_cryrelease.png` | Warcry Rally, strike and recovery | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `5f29a99982e08a8f37aeb392ecd7f183d1986a732a83b4eae6c093ea9bd889f3` | 2172x724 | KEPT at the first take: the bellow (strike 1); lowers the shield, snorts, lumbers on (recovery 3) |
| `original/t1_death.png` | death | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `a3d43045b58ccefacec0befad8d49e505076be7380a99f09bcf02b14c44056e5` | 1536x1024 | KEPT at the first take: drops the cleaver, sinks to his knees, falls forward on his shield; no wound and no blood in the picture (the spray is an effect, not his body) |
| `original/not-kept/t1_layers.png` | layers, try 1 (one sheet of parts) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `cde04041131c8c93d36c71647faa4b507174a2e007e10ee8f555eea4306f9fb2` | 1536x1024 | NOT KEPT: the body alone came without its head; the body stood 516 px against the whole figure's 600 on the same sheet and the arms at a third scale; the arms' shoulder ends are blunt stumps that do not sit under the pauldrons |
| `original/not-kept/t2_layers_body.png` | layers, try 2 (the approved figure edited in place: the body) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `5766a715a8cfd3ab21ec1b4b1d4ac99d3856b6f76f2b43320164e57942a32c88` | 1254x1254 | NOT KEPT as a layer yet (see Layers). What try 1 lacked: one scale and the head. Asked instead as an edit of the crop alone: "take away only" the two arms, the cleaver and the shield, the rest stroke for stroke. The body came whole, head and belt and legs as on EN3, the chest and hip painted in |
| `original/not-kept/t2_layers_arms.png` | layers, try 2 (the approved figure edited in place: the arms) | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `6059d4647bb1aac6fb9d6af1e1dc9ab4c07078bf6cc8540cc576cec9a490f844` | 1254x1254 | NOT KEPT: the arms came larger than on EN3 and not in their places; laid over the body of the same try the shield arm crosses the snout |

Every take was looked at whole at its full size before it was cut. None holds a title word, a brand, another game's art or a person, and none holds a letter or a number. The reds on him are the scarf and the rust of EN3, not the danger colour of a mark; no key holds a ground mark, a trail, blood or dust.

## What a fresh eye would fault (no number: the comparison sets do not exist yet; kinds of `kit/FAULTS.md`)

- does not match the approved picture: EN3's cleaver has a curved, bellied edge; in `hook-strike-1` to `-3`, `cry-tell-1` and on the shoulder in `rest-2` and `rest-3` it is drawn as a straight slab, and on the shoulder its end is notched and wider than its heel.
- one key against the next: the shield is on the leading arm in front in every key but `hook-strike-1`, where it swings back behind the near hip, and `cry-strike-1`, where it trails behind him; each is asked so by the pose, and each will be seen as a jump in a still.
- motion that stutters or floats: the two contact keys of the walk (`move-1`, `move-3`) show nearly the same legs, as on Q3's regular; the walk reads by the two passing keys and the code's bob.
- a thing the picture leaves out: the card's entry goes "through the stakes" and its death ends in "a short spray"; no key holds a stake or a spray (props are Q2's, the spray an effect).

## The prompts, whole

### `t1_move.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every figure resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders. The top of the mane reaches almost the same height in all five: he never crouches or squats, the body rises and sinks only very slightly.

Figure 1 is the exact pose of image 1, copied unchanged. Figures 2 to 5 are the four keys of his walk cycle, a slow, heavy, lumbering march with the torso, head, shield and cleaver held almost still while only the legs change, so that the four keys played in a loop read as walking:
2. Contact A: the leg nearer the viewer is stretched far forward, heel on the ground, and the leg farther from the viewer, partly hidden behind, is stretched far back, toe on the ground. A wide open stride.
3. Passing A: he stands upright on the straight near leg directly under the body, the far leg lifted and bent at the knee, passing beside the standing leg. The feet are close together.
4. Contact B, the opposite stride of figure 2: now the far leg is stretched far forward, heel on the ground, and the near leg is stretched far back behind the body, toe on the ground, its boot clearly visible trailing at the rear. A wide open stride with the legs swapped.
5. Passing B: he stands upright on the straight far leg under the body, the near leg lifted in front with the knee bent and the boot off the ground.
In figures 2 to 5 the shield is held up in front of his chest on the leading arm and the cleaver hangs low in the rear hand, blade down, clear of the leg.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_entry.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his entry into the fight.
2. Entry one: he shoulders forward shield first, the round shield thrust out ahead of him at chest height, his head ducked down behind its rim, the leading shoulder driving, the rear leg pushing, the cleaver held back low behind him.
3. Entry two: standing square, he bangs the flat of the cleaver against the face of the shield: the cleaver arm is brought across his chest so that the blade lies flat on the shield's front, held at chest height in front of him.
4. Entry three: he snorts, head thrown up, snout and tusks raised high, chest out, the shield lowered to his side at the hip, the cleaver held out low at the rear, feet planted wide.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_rest.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his rest between attacks; he stands in the same place in all three, feet planted, at the same height.
2. Rest one: on guard, the shield raised up in front of his chest and chin, the cleaver held low at the rear, weight even on both feet.
3. Rest two: the cleaver rests on his rear shoulder, the flat of the blade lying on the pauldron with the blade pointing up and back behind his head, the shield lowered a little in front of his belly.
4. Rest three: he snorts, the snout pushed forward and a little down, the nostrils flared, the mouth shut, the shoulders raised, the cleaver still on the rear shoulder, the shield at his belly.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_openflinch.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. Winded: he is spent and open. He leans on his cleaver like a cane: the cleaver's blade tip is planted on the ground line in front of his feet, his rear hand pressing down on the handle; his back is bent, the snout hangs down, the mouth open, panting; the shield arm hangs limp at his side so that the shield's lower rim drags on the ground line beside his leading foot.
The next three are a flinch from a heavy blow; the feet stay near the same place.
3. Flinch one: the shield is knocked aside, swung out wide away from his body, his chest exposed, the head jerked back, the eyes shut tight.
4. Flinch two: a half step back, the weight on the rear leg, the body leaning back, the shield arm still wide, the cleaver arm thrown out behind for balance.
5. Flinch three: he recovers, the shield pulled back up in front of his chest, the head lowered behind it, the feet planted again.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_hooktell.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of a wide horizontal cleaver hook; the feet stay planted in the same place in all three, and each pose is a clearly different silhouette from the one before.
2. Wind-up one: the cleaver drawn back: he halts with the lead foot planted flat, knees bent, and draws the cleaver hand back behind his rear hip, the broad blade pointing down and back, clear of the leg; the shield still forward at chest height.
3. Wind-up two: the shield tucked: the shield is pulled in tight against his chest and leading shoulder, his head ducked behind its rim; the torso twists away to the rear and the cleaver arm is pulled back behind him at shoulder height, the broad blade standing upright behind his mane against the empty background.
4. Wind-up three: fully loaded like a drawn bow, the weight sunk onto the bent back foot, the leading leg stretched out in front with only its heel down, the back coiled, the cleaver arm raised high above and behind his head with the broad blade standing clear above the mane against the empty background, the jaw open in a roar, the shield tucked at the chest.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_hookstrike.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of a wide cleaver hook that is thrown forward, toward the right of the picture, the way he faces; in all three the cleaver is in front of him, on the right side of his body, never behind his back; the feet stay planted in the same place in all three and he does not lunge.
2. Strike one, the hit: the cleaver arm stretched straight out toward the right at chest height as far as it goes, the broad blade at the very front of the figure, level, edge leading, against the empty background; the torso whipped round to the front, the rear heel planted, the shield swung back to his near hip.
3. Strike two, the follow-through across the body: the cleaver arm sweeps on down and across in front of his belly, the fist in front of the leading thigh, the broad blade pointing down and forward in front of the leading knee against the empty background, the shoulders rotated past square, the snout low behind the arm.
4. Strike three, the overshoot and settle: the cleaver has swung through to rest low beyond his leading shin, the blade tip near the ground line in front of the leading foot, the torso bowed forward over the lead leg, the head down, the shield coming back round toward the front at his side.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_hookrecovery.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after a heavy cleaver swing; he is open and off balance, and none of the three looks like a wind-up: the cleaver stays low and in front of him or at his side, never raised behind him.
2. Recovery one, cleaver low: hunched forward, the cleaver hanging low in front of his knees with the blade down, the head down, the shield arm out at his side, the chest open.
3. Recovery two, a step forward: he steps forward with the rear leg to catch his weight, the torso straightening, the cleaver dragged along low at his side, the shield at his hip.
4. Recovery three, shield up: standing nearly upright again, the shield raised back up in front of his chest, the cleaver low at the rear, the head up, the eyes forward.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_crytell.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of his war cry; he stands in the same place in all three with the feet planted wide, and each pose is a clearly different silhouette from the one before.
2. Cry one, the first bang: the shield held out in front of his chest, its round face toward the viewer, and the flat of the cleaver struck against the shield's face: the cleaver arm is across his chest and the broad blade lies on the shield.
3. Cry two, between the bangs: the cleaver arm swung wide open away from the shield, out behind him at shoulder height with the broad blade standing upright against the empty background, the shield still held out in front, the chest swelling, the mouth beginning to open.
4. Cry three, the head thrown back: the head thrown far back, the snout pointing up at the sky, the jaws wide open, the tusks up; the chest thrust out; both arms spread wide open, the shield out to the front side and the cleaver out to the rear side, both held away from the body at hip height.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_cryrelease.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. The bellow: he roars forward with his whole body: the head thrust forward and level, the jaws wide open toward the right, the tusks forward, the neck stretched, the body leaning into the roar from planted, bent legs, both arms flung down and back behind him, the shield and the cleaver trailing behind his hips.
The next three are his recovery after the roar.
3. Recovery one: he lowers the shield, the shield arm let down so that the shield hangs at his knee, the mouth closing, the shoulders dropping, the cleaver low at the rear.
4. Recovery two: he snorts, the head shaken low, the snout down and forward, the eyes shut, the shield still low, the body upright.
5. Recovery three: he lumbers on: the first heavy step forward with the leading leg, the shield coming back up toward his chest, the cleaver low at the rear, the eyes forward.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_death.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his fall; no wound, no blood, no cut parts.
2. Death one: struck rigid, the head thrown back, the cleaver slipping out of his opened rear hand and falling beside his leg, the shield still on his arm, the knees beginning to give.
3. Death two: he has sunk onto both knees on the ground line, the body upright but slumping, the head hanging forward, the empty rear hand hanging, the shield's rim resting on the ground in front of him, the cleaver lying on the ground beside him.
4. Death three: he has fallen forward and lies face down on top of his shield on the ground line, flat and limp, the round shield under his chest, the arms loose, the cleaver lying on the ground beside him, the eyes closed.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t1_layers.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sheet (3:2) that takes this one character apart into exactly four separate painted cut-out parts for a puppet animation, laid out in a single horizontal row with wide clear empty space between them so that no part touches or overlaps another and nothing is cut off by the picture's edge. All four parts are drawn at the same scale as each other, in the same three-quarter side view facing right, the same colours, outline, brush texture and light as image 1. Fully transparent background. No ground, no shadow, no text, no letters, no numbers, no labels, no arrows, no frames, no borders.
1. The whole character in the exact pose of image 1, copied unchanged (the reference).
2. The body alone, in the same pose and at the same size as figure 1, with both arms taken away at the shoulders: the head, mane, tusks, scarf, torso in its mail shirt, both big pauldrons, the belt with its four small helms, the fur kilt, both legs and boots. Where the arms and the shield covered the body in image 1, the body is painted in whole (the chest, the belly, the hip). No arm, no hand, no cleaver, no shield.
3. The cleaver arm alone: the rear arm from the top of the upper arm (a rounded shoulder end that will be hidden under the pauldron) down the furred upper arm, the plate bracer, the fist gripping the handle, and the whole broad cleaver, in the same pose as in image 1.
4. The shield arm alone: the leading arm from a rounded shoulder end down to the hand, carrying the whole round shield as in image 1, the shield's face toward the viewer.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything.
```

### `t2_rest.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (3:2) holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his rest between attacks; he stands in the same place in all three, feet planted, at the same height.
2. Rest one: on guard, the shield raised up in front of his chest and chin, the cleaver held low at the rear, weight even on both feet.
3. Rest two: he has swung the cleaver up to rest it on his rear shoulder: the rear fist is beside his ear, and the whole broad square blade, every bit as long and as broad as in image 1 (as long as his leg from the belt to the boot top, a third of his height), lies flat across the top of the rear pauldron and sticks far out behind his back against the empty background, its square notched end and rust stains plain to see; the shield is lowered in front of his belly.
4. Rest three, the snort: a clearly different silhouette from figure 3: he drops his head low and forward, the snout pointing down at the ground in front of him, the back rounded, the shoulders hunched up to his ears, the shield arm dropped so that the shield hangs at his thigh; the big cleaver still lies across his rear shoulder, the same full size.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything. The blade is square at its end in every figure, never pointed, and never smaller than in image 1.
```

### `t2_layers_body.png`

```
Image 1 is one painted game character, the Giant Boar Raider, on a plain white ground. Edit image 1. Keep the picture square, keep the figure at exactly the same size and in exactly the same place in the picture as in image 1, in the same hand-painted style with the same dark outline, colours, brush texture and light. Fully transparent background. No ground, no shadow, no text, no letters, no numbers, no labels.

Take away only these things: his rear arm with its plate bracer, fist and the cleaver, and his leading arm with its hand and the round shield. Everything else stays exactly as painted in image 1, stroke for stroke: the whole head with mane, ears, eyes, snout and tusks, the red scarf, both big pauldrons, the mail shirt and straps, the belt with its four small iron helms, the fur kilt, both legs and both boots. Where the arms, the cleaver and the shield covered him, paint in what lies behind in the same style: the side of the chest under the rear pauldron, the belly and hip behind the shield, the rest of the belt and the kilt, the thigh. The arms end hidden under the pauldrons: no stumps, no holes.
```

### `t2_layers_arms.png`

```
Image 1 is one painted game character, the Giant Boar Raider, on a plain white ground. Edit image 1. Keep the picture square, keep the figure at exactly the same size and in exactly the same place in the picture as in image 1, in the same hand-painted style with the same dark outline, colours, brush texture and light. Fully transparent background. No ground, no shadow, no text, no letters, no numbers, no labels.

Keep only two things, each exactly where it is and exactly as painted in image 1, stroke for stroke: first, his rear arm from under the pauldron down the furred upper arm, the plate bracer, the fist and the whole broad cleaver; second, his leading arm with its hand and the whole round shield. Take away everything else: the head, the pauldrons, the torso, the belt, the kilt, the legs and the boots are gone and that space is transparent. The two arms do not touch each other. Where an arm was hidden behind the body, finish it with a short rounded shoulder end.
```

### `t3_rest.png`

```
Image 1 is the character to draw, the Giant Boar Raider: a huge, heavy, upright boar-headed raider with a dark brown bristly mane, a pink snout, pale curved tusks, small angry eyes, brown fur, big layered riveted rusty iron plate pauldrons and plate bracers, a dark mail shirt, a red neck scarf, crossed leather straps, a belt hung with four small iron helms as trophies, a ragged fur kilt, heavy fur-trimmed brown leather boots, one broad square butcher's cleaver with a rust-stained notched blade in his rear hand, and one large round iron-rimmed wooden shield with a domed iron boss on his leading arm. Image 2 is the approved style sheet he comes from (he is the top right figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light. Image 3 is the same character in a resting pose that is already approved: the cleaver rests on his rear shoulder, the rear fist beside his ear gripping the handle.

Draw one wide landscape sprite sheet (3:2) holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same head, mane, tusks, pauldrons, mail, scarf, trophy belt of four small helms, fur kilt, boots, cleaver, shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
2. The exact pose of image 3, copied unchanged: the rear fist beside his ear grips the cleaver's handle, the broad square blade lies across the top of the rear pauldron and sticks out behind him, the shield in front of his belly.
3. The snort: the same pose as figure 2 in every part but the head and the shield: the rear arm, the rear fist beside the ear gripping the handle and the big cleaver across the shoulder are exactly as in figure 2, the legs and feet are exactly as in figure 2. Only this changes: he thrusts his head forward and down, the snout pushed out low in front of his chest, the nostrils flared wide, the eyes squeezed shut, the mane bristling up, the shoulders raised; and the shield sinks a little, to his hip.

The gear, in every figure: the cleaver is exactly the cleaver of image 1 and exactly its size, one broad square butcher's cleaver with a notched rust-stained blade; it never grows, never becomes a sword or an axe, and there is only one. The shield is exactly the shield of image 1 and its size, round, wooden, iron-rimmed, with the domed iron boss, on his leading arm; it stays in sight in every figure. The four small iron helms hang on the front of his belt in every figure. The pauldrons, the mail shirt, the red scarf and the fur kilt do not change from figure to figure. The helms are plain: no marks, no signs, no letters on anything. His rear hand grips the cleaver's handle in every figure; the cleaver never floats and the hand is never empty.
```
