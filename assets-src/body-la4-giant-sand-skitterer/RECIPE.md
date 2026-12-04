# Recipe: the Giant Sand Skitterer (`enemy_la4_giant_sand_skitterer`, the giant of EN16-1, Scorched Wastes), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 1 of the 14 planned takes made (look); 1 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `passed-in/EN16-1-sand-skitterer-cut.png` (437x215, 103,364 bytes, sha256 `9b77820538110f69ededdb6faecd6a0cc628920941998dad61a316be67c8a803`): the regular Sand Skitterer (EN16-1, the top left figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png` (git blob 1cc3b9c4c7d559466542f218fc7104378f2f1ce3) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (268, 289), its box (55, 203, 492, 418), 33,041 px of paint. No colour is changed.
- `passed-in/EN16-1-sand-skitterer-crop.png` (485x263, 88,526 bytes, sha256 `fd21d37de4668df7794aa14a670ac197304c80827bbf8c9de4cd8981cfccf0d3`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (14 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 2:00 PM MT | `gpt_image_2_6_flare` | 1:1, 1536x1024 | 1,936,505 | `e49d71000dbfa9b3c43ad4c9616ad658e52d37dc034cfe909cd53771ac421d69` | `passed-in/EN16-1-sand-skitterer-crop.png`; `references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the first look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with more painted detail; heavier gold plates behind the head. The inside of the mouth is dark red, as the regular's is. MEASURED: the tool gave 1536x1024 where 1:1 was asked; 1 figures stand apart; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA4-scorched-wastes.md` l.201 to l.218. The giant of the land's Swarmer. Parent EN16-1, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Walk** (`game-plan/boss-cards/LA4-scorched-wastes.md` l.204, "Travels at Walk with a rapid, clattering six-legged scuttle straight toward the knight, antennae sweeping ahead"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Walk** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, the gait Walk.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.618, "leans on its cleaver, snout down, sides heaving, shield dragging".
- On this body, by its card: `game-plan/boss-cards/LA4-scorched-wastes.md` l.208, "Opening pose (held, and what breathes): 2 poses held and breathing". Keys: opening-1, opening-2.

## The takes, in their order (1 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 4 | move-1, move-2, move-3 | l.204 "Travels at Walk with a rapid, clattering six-legged scuttle straight toward the knight, antennae sweeping ahead" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.206 "3 poses. 1: long curved antennae and snapping mandibles burst through the sand wall. 2: broad cobalt-and-gold shell scrambles onto the arena floor. 3: halts wide-legged, mandibles clacking loud toward the knight" |
| `t1_rest` | rest | 3 | rest-1, rest-2 | l.207 "2 poses. 1: low braced stance, mandibles half-parted. 2: slight shell rise as legs shift weight" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.208 "Opening pose (held, and what breathes): 2 poses held and breathing"; l.208 "1: belly drops flat onto the sand, antennae drooping limp to the floor, wing-cases slightly parted and steaming. 2: abdomen heaves slowly while mandibles hang slack" |
| `t1_flinch` | flinch | 3 | flinch-1, flinch-2 | l.209 "2 poses. 1: front legs lift off the sand, antennae whipping backward. 2: claws dig back into the flagstones" |
| `t1_hooktell` | hook-tell | 4 | hook-tell-1, hook-tell-2, hook-tell-3 | l.212 "Tell (3 poses): front legs plant wide and shell lowers; antennae sweep back out of the way as the twin gold-edged mandibles spread wide apart; head pulls back coiled, eyes gleaming" |
| `t1_hookstrike` | hook-strike | 2 | hook-strike-1 | l.212 "Strike (1 impact pose across 0.10 s): mandibles snap violently inward crossing at centre across the Cone without feet lunging" |
| `t1_hookrecovery` | hook-recovery | 4 | hook-recovery-1, hook-recovery-2, hook-recovery-3 | l.212 "Recovery (3 poses across 0.50 s): head overextends forward; mandibles uncross slowly; front legs reset to Walk" |
| `t1_crytell` | cry-tell | 4 | cry-tell-1, cry-tell-2, cry-tell-3 | l.216 "Tell (3 poses): rears high onto its four hind legs, cobalt belly exposed; drums its front legs rapidly against its gold-trimmed wing-cases; throws mandibles wide and vibrates its parted shell plates" |
| `t1_crystrike` | cry-strike | 2 | cry-strike-1 | l.216 "Strike (1 impact pose across 0.5 s): resonant tremor wave starts outward to 2.5 L (Hit)" |
| `t1_cryrecovery` | cry-recovery | 4 | cry-recovery-1, cry-recovery-2, cry-recovery-3 | l.216 "Recovery (3 poses across 0.6 s): front legs drop onto the sand; wing-cases snap shut; lowers head to resume its scuttle" |
| `t1_deatha` | death-a | 4 | death-1, death-2, death-3 | l.210 "1: 0.12 s hitstop freeze with a dust ring. 2: gold shell ridge cracks down the centre. 3: antennae snap limp onto the floor. 4: giant scarab tips onto its side, legs curling tight. 5: shell plates flatten into sand-covered shards. 6: shards fade into desert grit over 1.0 s" |
| `t1_deathb` | death-b | 4 | death-4, death-5, death-6 | l.210 "1: 0.12 s hitstop freeze with a dust ring. 2: gold shell ridge cracks down the centre. 3: antennae snap limp onto the floor. 4: giant scarab tips onto its side, legs curling tight. 5: shell plates flatten into sand-covered shards. 6: shards fade into desert grit over 1.0 s" |

14 takes if each holds at the first try; 32 keys: move 3, entry 3, rest 2, opening 2, flinch 2, hook-tell 3, hook-strike 1, hook-recovery 3, cry-tell 3, cry-strike 1, cry-recovery 3, death 6. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: entry 3 (l.206 "3 poses"); rest 2 (l.207 "2 poses"); opening 2 (l.208 "2 poses"); flinch 2 (l.209 "2 poses"); death 6 (l.210 "6 poses"); hook-tell 3 (l.212 "Tell (3 poses)"); hook-strike 1 (l.212 "Strike (1 impact pose"); hook-recovery 3 (l.212 "Recovery (3 poses"); cry-tell 3 (l.216 "Tell (3 poses)"); cry-strike 1 (l.216 "Strike (1 impact pose"); cry-recovery 3 (l.216 "Recovery (3 poses"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la4-giant-sand-skitterer/passed-in/EN16-1-sand-skitterer-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la4-giant-sand-skitterer/passed-in/look-giant-sand-skitterer-crop.png` (1570x881, sha256 `22bec994918d522ce5c837a723f2875a4c6d1621db6b3f3149fbebf17f243b1b`, cut of `original/t1_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 0, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA4-scorched-wastes.md` l.205, "Painted apart: Twin gold-edged pincer mandibles"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA4-scorched-wastes.md` l.204, "Travels at Walk with a rapid, clattering six-legged scuttle straight toward the knight, antennae sweeping ahead"): three keys of the scuttle on a sheet of four figures (the body is broad); played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).
- PICK (`t1_hookstrike`; `game-plan/boss-cards/LA4-scorched-wastes.md` l.212, "Strike (1 impact pose across 0.10 s): mandibles snap violently inward crossing at centre across the Cone without feet lunging"): one key of the strike, the card's own count (`game-plan/ENEMIES-behaviours.md` l.108 gives the regular's move three; this card dresses it on one impact pose): a QUESTION to the lead, my pick the card.
- PICK (`t1_crystrike`; `game-plan/boss-cards/LA4-scorched-wastes.md` l.216, "Strike (1 impact pose across 0.5 s): resonant tremor wave starts outward to 2.5 L (Hit)"): the tremor wave is the effects'; the key is the body at the instant it starts.
- PICK (`t1_deathb`; `game-plan/boss-cards/LA4-scorched-wastes.md` l.210, "1: 0.12 s hitstop freeze with a dust ring. 2: gold shell ridge cracks down the centre. 3: antennae snap limp onto the floor. 4: giant scarab tips onto its side, legs curling tight. 5: shell plates flatten into sand-covered shards. 6: shards fade into desert grit over 1.0 s"): the card's six poses as six keys on two sheets: the first is the body struck rigid for the hitstop, the last is the low remains the code fades; the dust ring, the dust and the fade are laid by code and by the effects, not painted into a key.

## NOT DONE

- The 13 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Sand Skitterer of a 2D video game, cut from its approved sheet, image 2 (it is the top left figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Sand Skitterer, the giant of image 1. It is the same scarab grown huge, heavy and low-slung: a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one down the middle and bands across, with heavier, notched gold shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, set wide, two long curved antennae arching forward, a pair of scarred gold-edged pincer mandibles, half open, and small bright eyes. It stands low on all six legs, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are keys of its scuttle, a quick six-legged walk in which three legs step while three stand, so that the keys played in a loop read as scuttling; the shell stays level and at the same height in all three, the antennae reaching ahead:
2. Scuttle one: the front and the rear leg of the side nearer the viewer are reached forward, and the middle leg of that side is pushed back; all the claws on the ground line.
3. Scuttle two, between: every leg of the near side close to straight down under the edge of the shell, the front and the rear one lifted just off the ground line, the antennae swept a little apart.
4. Scuttle three, the opposite of figure 2: the middle leg of the near side is reached forward, and the front and the rear leg of that side are pushed back; all the claws on the ground line.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight.
2. Entry one, bursting through: the body pitched forward and low at the front, the head and the two front legs thrust far out ahead, the antennae flung straight forward, the mandibles wide open, the rear legs still bunched under the shell.
3. Entry two, scrambling: the shell tilted up at the front, all six legs spread and clawing in a scramble, each at a different reach, the antennae whipped back over the shell.
4. Entry three, the halt: stopped dead and level with all six legs braced wide, the head raised, the mandibles shut hard together and pointed toward the right, the antennae arched forward.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are its rest between attacks; it stands in the same place in both.
2. Rest one: a low braced stance, the shell close to the ground line, the six legs set wide, the mandibles half parted.
3. Rest two: the same stance with the shell risen a little higher on straighter legs, the weight shifted toward the rear legs, the mandibles half parted, the antennae swept a little wider.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose; it is open and does not guard itself, and it lies in the same place in both.
2. Winded, one: the belly dropped flat on the ground line, the six legs splayed out limp to the sides, both antennae drooped down so that their tips lie on the ground line in front, the two wing-cases parted a little along the middle ridge, a narrow dark gap between them.
3. Winded, two: the same flat pose with the rear of the shell swelled and lifted a little as it heaves, the gap between the wing-cases a little wider, and the mandibles hanging open and slack, their tips down.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are a flinch from a heavy blow; it stays near the same place.
2. Flinch one: the front of the body knocked up, the two front legs lifted off the ground and curled in, the head thrown up, both antennae whipped straight back over the shell.
3. Flinch two: down again, all six claws dug into the ground line with the legs bent hard and braced, the body pushed a little back, the antennae coming forward again.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_hooktell.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of a shearing bite of the two mandibles; the legs stay planted in the same place in all three, and each pose is a clearly different silhouette from the one before.
2. Wind-up one: the two front legs planted far apart and wide, the shell lowered at the front, the head down, the mandibles still half open, the antennae forward.
3. Wind-up two: both antennae swept right back, flat along the sides of the shell, and the two mandibles spread as wide apart as they go, like open tongs, clear against the empty background in front of the head.
4. Wind-up three, held: the head pulled back in under the front of the shell, coiled, the shell tilted up behind it, the wide-open mandibles drawn back with it, the small eyes bright, the front legs still planted wide.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_hookstrike.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 2 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
This one is the strike, thrown forward, toward the right of the picture; the legs stay planted and it does not lunge.
2. The bite: the head shot forward to its full reach, the two mandibles snapped shut and crossed over one another at the very front of the figure, against the empty background, the antennae still back.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_hookrecovery.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the bite; it is open, and none of the three looks like a wind-up: the mandibles are never spread wide and the head is never drawn back.
2. Recovery one: the head stretched too far forward and down, the crossed mandibles on the ground line, the rear of the shell tipped up, the front legs bent deep.
3. Recovery two: the head lifted a little, the mandibles uncrossed and a little apart, the shell levelling.
4. Recovery three: level again, the front legs stepped back in under the shell to their walking place, the mandibles half open, the antennae forward.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_crytell.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the wind-up of its call; it stands in the same place in all three, reared up on its four hind legs, and each pose is a clearly different silhouette from the one before.
2. Call one: reared high on the four hind legs, the body upright and tall, the segmented cobalt belly turned toward the right and in full sight, the two front legs held out in front, the head high.
3. Call two: still reared, the two front legs bent back over its own shoulders and striking down on the front of its gold-trimmed wing-cases, the head tucked.
4. Call three, held: still reared, the mandibles thrown wide open and the head stretched up, the two wing-cases parted and lifted a little away from the back, a clear dark gap between them, the front legs spread wide to the sides.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_crystrike.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 2 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
This one is the call itself.
2. The call: it has come down hard from the rear, the two front legs stamped on the ground line far out in front and straight, the body braced low behind them, the wing-cases still parted, the mandibles wide open, the antennae flung up and back.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_cryrecovery.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the call; it stands in the same place in all three.
2. Recovery one: the front legs let down loose on the ground line and bent, the body sinking level, the wing-cases still a little parted.
3. Recovery two: the wing-cases shut tight, the shell whole and smooth again along its middle ridge, the mandibles closing, the antennae coming forward.
4. Recovery three: the head lowered toward the ground line in front, the antennae arched forward, all six legs under the shell in the walking stance of image 1.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_deatha.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the first half of its death; the dust is not painted here.
2. Death one, struck: frozen rigid in the instant of the blow, all six legs stiff and straight, the body knocked a little up and back, the antennae and the mandibles flung wide.
3. Death two, the ridge cracks: the same stance sagging, and the gold ridge down the middle of the shell split by one dark jagged crack from front to rear.
4. Death three, the antennae fall: both antennae dropped limp and flat on the ground line in front, the head down, the legs giving way, the crack still on the shell.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_deathb.png`

Image 1 is the character to draw, the Giant Sand Skitterer: a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the head, and small bright eyes. Image 2 is the approved style sheet its kind comes from (the regular Sand Skitterer is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved antennae, the same pair of gold-edged pincer mandibles and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the second half of its death; the dust is not painted here.
2. Death four, on its side: tipped over on its side, the pale underside toward the viewer, all six legs curled in tight against the belly, the antennae slack.
3. Death five, flattened: the shell fallen in and flat, a low flat spread of cracked cobalt-and-gold shell plates lying on the ground line, the curled legs under them.
4. Death six, the last of it: a lower, smaller scatter of the same flat shell plates on the ground line, fewer and farther apart.

In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.
