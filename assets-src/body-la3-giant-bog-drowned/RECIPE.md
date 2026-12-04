# Recipe: the Giant Bog Drowned (`enemy_la3_giant_bog_drowned`, the giant of EN14-1, Blighted Mire), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 1 of the 13 planned takes made (look); 1 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `passed-in/EN14-1-bog-drowned-cut.png` (438x433, 239,466 bytes, sha256 `358571e86bfc8e78e1be60b19b77f56e83a9503a19b5c4ae09c0303f400b4fdb`): the regular Bog Drowned (EN14-1, the top left figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png` (git blob 667dcbb3fc04e8b348c361cdd72704a166f57b03) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (241, 256), its box (74, 40, 512, 473), 83,441 px of paint. No colour is changed.
- `passed-in/EN14-1-bog-drowned-crop.png` (486x481, 201,173 bytes, sha256 `847a862647e90bf3f888e8112fa0406033381c79e9f83b386d3a3bbc83f46cae`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (13 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 9:56 AM MT | `gpt_image_2_6_flare` | 1:1, 1254x1254 | 1,642,222 | `427778a63ac77a10e3a4f8553635eb9de29a38091a5dc30566840619ae016326` | `passed-in/EN14-1-bog-drowned-crop.png`; `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with more painted detail; the boathook in both hands, the shackle and its broken chain, no red. MEASURED: 1254x1254; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA3-blighted-mire.md` l.185 to l.192. The giant of the land's Swarmer. Parent EN14-1, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Walk** (`game-plan/boss-cards/LA3-blighted-mire.md` l.187, "shuffling Walk, water spills off leading knee"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Walk** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, move-4, the gait Walk.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.618, "leans on its cleaver, snout down, sides heaving, shield dragging".
- On this body, by its card: `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "Opening, leans on heel of pole, shoulders shake, eyes down". Keys: opening-1, opening-2.

## The takes, in their order (1 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 5 | move-1, move-2, move-3, move-4 | l.187 "shuffling Walk, water spills off leading knee" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.189 "entry, hook noses out, rags follow, wet eyes rise" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.189 "Rest, pole sinks across lap, eye follows wrist" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.189 "Opening, leans on heel of pole, shoulders shake, eyes down" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.189 "Flinch, hook swings out and wrist pulls chain, then eyes return" |
| `t1_hooktell` | hook-tell | 5 | hook-tell-1, hook-tell-2, hook-tell-3, hook-tell-4 | l.190 "Tell 4: foot plants in water, eyes forward; hook unthreads across hip; wrist cants back and eyes track marked tip; hook heel holds behind elbow" |
| `t1_hookstrike` | hook-strike | 4 | hook-strike-1, hook-strike-2, hook-strike-3 | l.190 "Impact: two hands draw hook through fan, no movement of feet, eyes on arc"; l.106 "S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle"; l.108 "3 / 3 / 3, repaint the regular pose set at 2.5x" |
| `t1_hookrecovery` | hook-recovery | 4 | hook-recovery-1, hook-recovery-2, hook-recovery-3 | l.190 "Recovery 3: shoulders bend; hook backs out as chain falls; eyes rise and arms level" |
| `t1_crytell` | cry-tell | 5 | cry-tell-1, cry-tell-2, cry-tell-3, cry-tell-4 | l.191 "Tell 4: hook turns mouth up, eyes down; wrists strike shackle once; neck stretches and eyes rise; water gathers under chin as pole takes weight" |
| `t1_crystrike` | cry-strike | 3 | cry-strike-1, cry-strike-2 | l.191 "Impact: drowned bellows as band starts; travel: coat flares as 0.50 s moving band reaches edge, Hit" |
| `t1_cryrecovery` | cry-recovery | 4 | cry-recovery-1, cry-recovery-2, cry-recovery-3 | l.191 "keys: pole slips, wrist catches then eyes level" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.189 "Death, knees drop, chain hangs still, coat spreads, face goes under, elemental vapour and short spray fade" |

13 takes if each holds at the first try; 37 keys: move 4, entry 3, rest 3, opening 2, flinch 3, hook-tell 4, hook-strike 3, hook-recovery 3, cry-tell 4, cry-strike 2, cry-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: hook-tell 4 (l.190 "Tell 4"); hook-recovery 3 (l.190 "Recovery 3"); cry-tell 4 (l.191 "Tell 4"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la3-giant-bog-drowned/passed-in/EN14-1-bog-drowned-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la3-giant-bog-drowned/passed-in/look-giant-bog-drowned-crop.png` (1225x1237, sha256 `4db11358b11de86e9d9f53dfc6553d616ec4528d71c1ec9f2b87e3cf7475585c`, cut of `original/t1_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 0, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA3-blighted-mire.md` l.188, "Painted apart: two hands and hook, shackle chain, head and eyes, coat"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA3-blighted-mire.md` l.187, "shuffling Walk, water spills off leading knee"): four keys of the walk, as the Keep's giant has (the regular's walk repainted at the giant's size); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The water that spills off the knee is the effects', not painted into a key.
- PICK (`t1_entry`; `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "entry, hook noses out, rags follow, wet eyes rise"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "Rest, pole sinks across lap, eye follows wrist"): three keys (level; the pole sinks; the eye follows the wrist), as the Keep's giant rests on three.
- PICK (`t1_opening`; `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "Opening, leans on heel of pole, shoulders shake, eyes down"): two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep's giant has one key and breathes by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "Flinch, hook swings out and wrist pulls chain, then eyes return"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_hookstrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.190, "Impact: two hands draw hook through fan, no movement of feet, eyes on arc"; `game-plan/ENEMIES-behaviours.md` l.106, "S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle"; `game-plan/ENEMIES-behaviours.md` l.108, "3 / 3 / 3, repaint the regular pose set at 2.5x"): three keys of the strike: the card's impact as the first, then the follow-through and the settle of the inherited move's own card, as the Keep's giant strikes on three.
- PICK (`t1_crystrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.191, "Impact: drowned bellows as band starts; travel: coat flares as 0.50 s moving band reaches edge, Hit"): two keys, the card's impact and its travel; the Keep's giant has one.
- PICK (`t1_cryrecovery`; `game-plan/boss-cards/LA3-blighted-mire.md` l.191, "keys: pole slips, wrist catches then eyes level"): three keys from the card's three phrases (the pole slips; the wrist catches; the eyes level).
- PICK (`t1_death`; `game-plan/boss-cards/LA3-blighted-mire.md` l.189, "Death, knees drop, chain hangs still, coat spreads, face goes under, elemental vapour and short spray fade"): three keys, as the Keep's giant dies on three; the vapour and the spray are laid by code and by the effects, not painted into a key.

## NOT DONE

- The 12 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Bog Drowned of a 2D video game, cut from its approved sheet, image 2 (it is the top left figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Bog Drowned, the giant of image 1. It is the same drowned dead man grown huge and heavy: blue-grey waterlogged skin, long lank moss-green hair over the shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain of a few links hanging from it, and a long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands and stretched out ahead of him toward the right. He stands stooped in mid shuffle, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the keys of his walk cycle, a slow dragging shuffle with the boathook carried level in both hands and stretched ahead of him, so that the four keys played in a loop read as walking; the top of the head reaches almost the same height in all four, he never crouches:
2. Contact A: the leg nearer the viewer is set forward, the knee bent and the boot flat on the ground, and the leg farther from the viewer, partly hidden behind, trails back with its toe dragging; a short stride. The pole is level at waist height, the hook well ahead of him.
3. Passing A: he stands on the near leg under the body, the far leg lifted a little and bent, passing the standing leg; the body rocked a little upright, the pole drawn back so that the hook is nearer to him.
4. Contact B, the opposite stride of figure 2: the far leg is set forward, the boot flat on the ground, and the near leg trails back behind the body with its toe dragging, the near boot clearly in sight at the rear. The pole level again, the hook well ahead.
5. Passing B: he stands on the far leg under the body, the near leg lifted in front with the knee bent and the boot off the ground; the pole drawn back, the chain swung forward from the wrist.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his entry into the fight; he stands in the same place in all three.
2. Entry one, the hook noses out: he is bent double in a deep crouch, the head down so that the hair hides the face, and the boathook pushed out low and level in front of him at knee height, the hook leading far ahead.
3. Entry two, the rags follow: he rises half way, the knees still bent, the ochre rags of the coat swung forward round his legs, the pole lifted to hip height, the face still turned down.
4. Entry three, the wet eyes rise: standing stooped at his full height, the head lifted, the pale eyes looking straight ahead toward the right, the pole held level across the body in both hands.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his rest between attacks; he stands stooped in the same place in all three, the boots planted, at the same height.
2. Rest one: the pole held level across the body in both hands at waist height, the head level, the eyes ahead.
3. Rest two, the pole sinks: both arms let down so that the pole hangs level across his thighs, the hook drooping, the shoulders sagged.
4. Rest three, the eye follows the wrist: the pole still low across the thighs, the head turned down and toward the viewer, looking at the shackled wrist, which is turned up a little so that the chain hangs clear.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose, breathing in and breathing out; he is open and does not guard himself, and the boots stand in the same place in both.
2. Winded, breath in: the boathook stood upright on the ground in front of him, its hook end up above his head and its butt end on the ground line, and he leans on it with both hands gripping the pole at chest height, the knees sagging, the head hung, the eyes on the ground; the shoulders raised and the chest full.
3. Winded, breath out: the same pose leaning on the upright pole, with the shoulders dropped lower and rolled forward, the chest hollow, the head hung lower between the arms, the chain hanging straight down from the wrist.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; the boots stay near the same place.
2. Flinch one, the hook swings out: the body knocked back, the head snapped away from the right, the hands thrown wide so that the pole swings out and up in front of him, held loosely, the hook high.
3. Flinch two, the wrist pulls the chain: a half step back, the weight on the rear leg; the shackled arm jerked in against the chest so that the short chain whips out level, the other hand alone holding the pole low with its hook on the ground line.
4. Flinch three, the eyes return: both hands on the pole again at waist height, the head back to the front, the pale eyes on the right again, the boots planted.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_hooktell.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a wide sweeping cut of the boathook; the boots stay planted in the same place in all four, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the foot plants: he halts with the leading boot stamped down flat and wide, the knees bent, the pole level at the waist, the head up, the eyes forward toward the right.
3. Wind-up two, the hook unthreads across the hip: he draws the pole back across his body, sliding it through the leading hand past his hip, so that the hook is now close in front of his belly and the butt end of the pole sticks far out behind him.
4. Wind-up three, the wrist cants back: the pole swung up and back over the rear shoulder, the shackled wrist bent back, the hook high behind his head against the empty background, the head turned to look back and up at the hook's tip.
5. Wind-up four, held: fully loaded, the torso twisted away to the rear, the weight sunk on the bent back leg, the pole held out level behind him at shoulder height with the hook at its far rear end, the rear elbow raised in front of the pole, the head turned forward again with the eyes on the right.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_hookstrike.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of the hook, swept forward, toward the right of the picture, the way he faces; in all three the hook is in front of him, on the right side of his body, never behind his back; the boots stay planted in the same place and he does not lunge.
2. Strike one, the hit: both arms swung round to the front and stretched out toward the right at chest height, the pole level and at its full reach, the curled hook at the very front of the figure against the empty background, the head low behind the arms, the eyes on the hook.
3. Strike two, the follow-through: the pole swept on across and down past the leading shoulder, the hook low in front of the leading knee, the shoulders turned past square, the chain flung out from the wrist.
4. Strike three, the overshoot and settle: the hook has swung through to rest low beyond the leading boot, its tip near the ground line, the torso bowed forward over the leading leg, the head down.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_hookrecovery.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the hook; he is open and off balance, and none of the three looks like a wind-up: the hook stays low and in front of him, never raised behind him.
2. Recovery one, the shoulders bend: hunched far forward over the pole, both arms hanging low, the hook on the ground line ahead, the head down.
3. Recovery two, the hook backs out: he drags the pole back toward himself along the ground line, the torso half straightened, the chain hanging straight down from the wrist.
4. Recovery three, the eyes rise and the arms level: stooped and nearly at his full height again, the head lifted, the eyes forward, the pole brought up level at the waist in both hands.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_crytell.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of his war cry; he stands in the same place in all four with the boots planted wide, and each pose is a clearly different silhouette from the one before.
2. Cry one, the hook turns mouth up: he stands the pole upright in front of him, its butt on the ground line and its hook above his head with the hook's opening turned upward, both hands low on the pole, the head bowed, the eyes down.
3. Cry two, the wrists strike the shackle: the pole leaning in the crook of his far arm, he lifts both forearms in front of his chest and knocks the far wrist down on the iron shackle of the near wrist, the elbows out wide, the chain jumping.
4. Cry three, the neck stretches: both hands back on the upright pole at chest height, the head thrown back, the neck stretched long, the face and its pale eyes turned up to the sky, the chest pushed out.
5. Cry four, held: he hangs his weight on the upright pole, both hands gripping it high above his head, the body leaning back from it with the arms straight, the head still back, the mouth shut tight, the beard hanging.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_crystrike.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the cry itself; the boots stand in the same place in both.
2. The bellow: the head and neck thrust far forward and level toward the right, the jaw hanging wide open, the body leaning into the cry from planted, bent legs, one hand holding the upright pole beside him, the shackled arm flung down and back behind the hip with the chain flying.
3. The cry carries: the same forward lean held, the jaw still open, and the rags of the ochre coat flared out wide behind and round him, lifted as by a wind from the front, the hair blown back.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_cryrecovery.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his recovery after the cry; he stands in the same place in all three.
2. Recovery one, the pole slips: straightening out of the lean, the jaw closing, the upright pole sliding through his loose hand and tipping forward away from him, the hook falling toward the right.
3. Recovery two, the wrist catches: the shackled hand snatched forward and caught the falling pole at its middle, the pole stopped at a slant in front of him, the knees bent, the head down toward the hands.
4. Recovery three, the eyes level: the stooped ready stance of image 1, the pole level in both hands, the eyes level and forward.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Bog Drowned: a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a straight pole with a curled hook at its end, held in both hands. Image 2 is the approved style sheet its kind comes from (the regular Bog Drowned is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist shackle with its short broken chain, rusty iron boathook and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are his death; the vapour and the spray are not painted here.
2. Death one, the knees drop: he has dropped on both knees, the body still upright, the pole slipping from the open hands and falling forward, the head sunk on the chest, the chain hanging straight and still from the wrist.
3. Death two, the coat spreads: pitched forward on hands and knees, the ochre rags of the coat spread out wide and flat round him on the ground line, the pole lying on the ground line in front, the head hanging low.
4. Death three, the face goes under: fallen flat, face down, a low heap of spread ochre rags and lank hair on the ground line, the face hidden, one arm stretched ahead beside the fallen pole, the shackle and its chain lying still.

In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, no signs and no letters on anything.
