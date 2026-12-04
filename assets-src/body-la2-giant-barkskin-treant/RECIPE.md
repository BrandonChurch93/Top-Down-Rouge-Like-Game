# Recipe: the Giant Barkskin Treant (`enemy_la2_giant_barkskin_treant`, the giant of EN12-3, Blackwood Weald), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 1 of the 13 planned takes made (look); 1 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `passed-in/EN12-3-barkskin-treant-cut.png` (536x459, 468,432 bytes, sha256 `f40e25ef0aff3095bb109c62ae5da420a48e80675ded0d8d3dbd46ad634a12d0`): the regular Barkskin Treant (EN12-3, the top right figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png` (git blob 8a322b0fde5655a6f93283589fc8b47ffbbf6eb4) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (1380, 280), its box (1109, 36, 1645, 495), 167,380 px of paint. No colour is changed.
- `passed-in/EN12-3-barkskin-treant-crop.png` (584x507, 395,531 bytes, sha256 `0247c0cd79896e3128fd66a89bf7fd2238b9bb5d299ae50cc4f33c729cd8b9a9`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (13 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 7:25 AM MT | `gpt_image_2_6_flare` | 1:1, 1254x1254 | 2,717,816 | `82204517f880d1c995e2764b00e984c7077565231f9e15a1585025952dd33b70` | `passed-in/EN12-3-barkskin-treant-crop.png`; `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with more painted detail; the shield on its arm, no weapon, no red. MEASURED: 9 solid pixels on the right canvas edge, the shield's outer plank cut by a hair; no key is cut from a look. |

## The card

`game-plan/boss-cards/LA2-blackwood-weald.md` l.203 to l.210. The giant of the land's Heavy Shieldbearer. Parent EN12-3, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Slow** (`game-plan/boss-cards/LA2-blackwood-weald.md` l.205, "Slow shuffling square steps"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Slow** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, move-4, the gait Slow.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.621, "shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks".
- On this body, by its card: `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "Opening, leans over planted slab, eyes low; warm sap breathes in the seams". Keys: opening-1, opening-2.

## The takes, in their order (none made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 5 | move-1, move-2, move-3, move-4 | l.205 "Slow shuffling square steps" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.207 "entry, bark slab first, rooted toes follow, red-amber eyes peer over edge" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.207 "Rest, main arm rolls while eyes check sides"; l.206 "At rest the shield tilts forward and cap lips tremble" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.207 "Opening, leans over planted slab, eyes low; warm sap breathes in the seams" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.207 "Flinch, caps shake and eyes dip, then shield returns" |
| `t1_shovetell` | shove-tell | 5 | shove-tell-1, shove-tell-2, shove-tell-3, shove-tell-4 | l.208 "Tell 4: slab squares, eyes over rim; club roots fan out; torso turns over anchored foot, gaze narrows; root club holds wide and eyes fix" |
| `t1_shovestrike` | shove-strike | 4 | shove-strike-1, shove-strike-2, shove-strike-3 | l.208 "Impact: club rakes in a backhand, slab stays planted and eyes tip into fan"; l.193 "Stamp, punch and lean without moving outside the pivot"; l.195 "3 / 3 / 3, repainted at 2.5x" |
| `t1_shoverecovery` | shove-recovery | 4 | shove-recovery-1, shove-recovery-2, shove-recovery-3 | l.208 "Recovery 3: hand hangs, shield opens; fingers regain bend; eyes square above bark" |
| `t1_slamtell` | slam-tell | 5 | slam-tell-1, slam-tell-2, slam-tell-3, slam-tell-4 | l.209 "Tell 4: club hand grips shield corner, eyes rise; slab tilts up past caps; elbows open into a broad arch; hold slab upright with eyes through the gap" |
| `t1_slamstrike` | slam-strike | 3 | slam-strike-1, slam-strike-2 | l.209 "Impact: slab edge gouges the ground; travel: shelf caps bob as warned band grows" |
| `t1_slamrecovery` | slam-recovery | 4 | slam-recovery-1, slam-recovery-2, slam-recovery-3 | l.209 "wrists bend over slab, back seam opens, sap breathes and shoulders settle" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.207 "Death, knees give, slab drops flat, cap fringe sags, ash and brief sap flecks fade" |

13 takes if each holds at the first try; 37 keys: move 4, entry 3, rest 3, opening 2, flinch 3, shove-tell 4, shove-strike 3, shove-recovery 3, slam-tell 4, slam-strike 2, slam-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: shove-tell 4 (l.208 "Tell 4"); shove-recovery 3 (l.208 "Recovery 3"); slam-tell 4 (l.209 "Tell 4"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la2-giant-barkskin-treant/passed-in/EN12-3-barkskin-treant-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, as `passed-in/` of this folder will hold it; (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA2-blackwood-weald.md` l.206, "Painted apart: rectangular shield, shoulder caps, root club arm, face and fingers"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.205, "Slow shuffling square steps"): four keys of the shuffle, as the Keep's giant has four of its walk; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).
- PICK (`t1_entry`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "entry, bark slab first, rooted toes follow, red-amber eyes peer over edge"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "Rest, main arm rolls while eyes check sides"; `game-plan/boss-cards/LA2-blackwood-weald.md` l.206, "At rest the shield tilts forward and cap lips tremble"): three keys (still; the arm rolls, the eyes one way; the eyes the other way), as the Keep's giant rests on three; the trembling of the caps is small motion by code.
- PICK (`t1_opening`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "Opening, leans over planted slab, eyes low; warm sap breathes in the seams"): two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep's giant has one key and breathes by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "Flinch, caps shake and eyes dip, then shield returns"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_shovestrike`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.208, "Impact: club rakes in a backhand, slab stays planted and eyes tip into fan"; `game-plan/ENEMIES-behaviours.md` l.193, "Stamp, punch and lean without moving outside the pivot"; `game-plan/ENEMIES-behaviours.md` l.195, "3 / 3 / 3, repainted at 2.5x"): three keys of the strike: the card's impact as the first, then the follow-through and the lean of the inherited move's own card (stamp, punch, lean), as the Keep's giant strikes on three.
- PICK (`t1_slamstrike`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.209, "Impact: slab edge gouges the ground; travel: shelf caps bob as warned band grows"): two keys, the card's impact and its travel.
- PICK (`t1_slamrecovery`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.209, "wrists bend over slab, back seam opens, sap breathes and shoulders settle"): three keys from the card's four phrases: the sap's breathing is small motion by code on the second.
- PICK (`t1_death`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.207, "Death, knees give, slab drops flat, cap fringe sags, ash and brief sap flecks fade"): three keys, as the Keep's giant dies on three; the ash and the flecks are laid by code and by the effects, not painted into a key.

## NOT DONE

- The 12 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Barkskin Treant of a 2D video game, cut from its approved sheet, image 2 (it is the top right figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Barkskin Treant, the giant of image 1. It is the same squat walking oak stump grown huge, as wide as it is tall: a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on its leading arm a tall rectangular slab of oak bark held squarely in front of it as a shield, mossy, with orange shelf caps growing on it. It stands square, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the keys of its walk, a slow, heavy shuffle in short square steps with the slab held squarely in front and the body almost still while only the legs change, so that the four keys played in a loop read as shuffling forward; the feet are never lifted high and the top of the head stays at the same height:
2. Step A: the foot nearer the viewer slid a short step forward, flat on the ground line, the far foot a short step behind it; the body leaning a little over the forward foot.
3. Square A: the far foot dragged up level with the near foot, both feet side by side under the body, the body sunk a little, the shoulder caps settled.
4. Step B, the opposite step of figure 2: the far foot slid a short step forward, flat, the near foot a short step behind it, in sight at the rear.
5. Square B: the near foot dragged up level with the far foot, both feet side by side, the body risen to its full height again.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight.
2. Entry one, the bark slab first: the slab pushed out ahead of it and held upright, the body almost wholly hidden behind it, only the shoulder caps, the root club arm and the feet showing round its edges.
3. Entry two, the rooted toes follow: it steps out, the leading foot set down beside the slab with its root toes spread wide on the ground line, the slab drawn a little aside so that the chest shows.
4. Entry three, the eyes peer over the edge: standing square behind the slab held up in front of its chest and chin, the two red-amber eyes glowing just above the slab's top edge.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its rest between attacks; it stands square in the same place in all three, the feet planted, the slab tilted a little forward in front of it.
2. Rest one: the eyes forward over the slab, the root club arm hanging at its side.
3. Rest two, the main arm rolls: the club shoulder rolled forward and up, the root club lifted a little beside the hip, the eyes glancing to its rear side.
4. Rest three, the eyes check the other side: the club arm rolled back down, the eyes glancing toward the viewer, the shoulder caps tipped a little.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard itself, and the feet and the slab stand in the same place in both.
2. Winded, breath in: the slab's lower edge planted on the ground line in front of its feet and the whole body leaning heavily forward over the slab's top edge, the head hung low over it, the eyes low, looking at the ground, the root club arm hanging limp; the seams of the bark across its back and shoulders opened wide, with warm amber sap showing in them.
3. Winded, breath out: the same leaning pose sunk a little lower, the shoulders dropped, the seams of the bark nearly closed with only a thin line of warm amber sap in them.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; the feet stay near the same place.
2. Flinch one, the caps shake: the slab knocked aside, swung out wide away from the body, the chest uncovered, the body rocked back, the orange shoulder caps jolted up and tilted.
3. Flinch two, the eyes dip: a half step back, the head sunk down between the shoulders so that the eyes are half hidden and half shut, the slab still wide, the club arm thrown out behind.
4. Flinch three, the shield returns: the slab pulled back squarely in front of the chest, the eyes open above its edge, the feet planted again.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_shovetell.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a wide backhand rake of the root club from behind the planted slab; the feet stay planted in the same place in all four, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the slab squares: both heels grounded, the slab set squarely upright in front of it with its lower edge on the ground line, the eyes glowing just over its top rim.
3. Wind-up two, the club roots fan out: the club arm lifted out to its rear side, the thick root fingers of the club spread wide open like a fan against the empty background.
4. Wind-up three, the torso turns: the torso turned away to the rear over the anchored leading foot, the club arm carried round behind it, the eyes narrowed to slits over the slab.
5. Wind-up four, held, the club holds wide: the root club held out wide and high behind the rear shoulder, clear of the body against the empty background, the fingers spread, the eyes fixed on the right, the slab still planted in front.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_shovestrike.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike, thrown forward, toward the right of the picture, the way it faces; the slab stays planted on the ground line beside it in all three and the feet do not leave their place.
2. Strike one, the hit: the root club swung round in a backhand and stretched straight out toward the right at chest height as far as it goes, at the very front of the figure, the fingers spread, against the empty background; the head tipped forward, the eyes on the club.
3. Strike two, the follow-through: the club swept on across and down in front of the body, low in front of the leading leg, the shoulders turned past square, the leading foot stamped flat.
4. Strike three, the lean: the club hanging low beyond the leading foot, the whole body leaning forward over that foot, the head down.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_shoverecovery.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the strike; its guard is off, and none of the three looks like a wind-up: the club stays low, never raised behind it.
2. Recovery one, the hand hangs and the shield opens: the club hand hanging limp and low in front, the slab swung open away to its side so that the chest is uncovered.
3. Recovery two, the fingers regain their bend: the root fingers curling shut again, the club arm drawn back to the hip, the slab still held open at the side.
4. Recovery three, the eyes square above the bark: the slab back squarely in front of it, the eyes level just above its top edge.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamtell.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a slam of the slab into the ground; it stands in the same place in all four with the feet planted wide, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the club hand grips the corner: the root club hand gripping the slab's upper corner, so that both arms hold the slab in front of it, the eyes lifted.
3. Wind-up two, the slab tilts up: the slab lifted off the ground and tilted, its top edge risen above the orange shoulder caps.
4. Wind-up three, the elbows open: the slab hoisted above the head, both elbows opened out wide so that the two arms make one broad arch under it.
5. Wind-up four, held: the slab held high and upright above the head in both arms, the eyes glaring forward through the gap between the arms under the slab.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamstrike.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the slam itself; the feet stand in the same place in both.
2. The slam: the slab driven straight down, its lower edge sunk into the ground line in front of the feet, both arms straight down on it, the body bowed over the slab.
3. The shock carries: the same planted pose, the body sprung up a little from the blow, the orange shoulder caps bobbed upward and tilted.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamrecovery.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the slam; the slab still stands in the ground in front of it and it is open from the back.
2. Recovery one, the wrists bend over the slab: both wrists bent over the slab's top edge, the arms hanging on it, the head low behind it.
3. Recovery two, the back seam opens: hunched far forward over the slab, the long seam of the bark down its back split open, with warm amber sap showing along the line of the back.
4. Recovery three, the shoulders settle: the seam closed, the shoulders settled, it straightens and pulls the slab upright out of the ground in front of it.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Barkskin Treant: a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a shield, mossy, with orange shelf caps growing on it. Image 2 is the approved style sheet its kind comes from (the regular Barkskin Treant is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall bark slab shield, short legs, root toes and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of it, with clear empty space between the shield and the picture's edge and between it and the next pose.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its death; the ash and the flecks of sap are not painted here.
2. Death one, the knees give: both knees buckling, the body sinking, the slab slipping from its arm and tipping forward.
3. Death two, the slab drops flat: the slab fallen flat on the ground line in front of it, the body on its knees and slumped forward over the slab, the club arm slack.
4. Death three, the caps sag: a slumped heap of bark on the fallen slab, the orange shelf caps sagging and drooped, the eyes dark with no light in them.

In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, no signs and no letters on anything.
