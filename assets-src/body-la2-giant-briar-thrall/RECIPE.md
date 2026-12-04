# Recipe: the Giant Briar Thrall (`enemy_la2_giant_briar_thrall`, the giant of EN12-1, Blackwood Weald), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 2 of the 13 planned takes made (look, move); 2 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `passed-in/EN12-1-briar-thrall-cut.png` (438x408, 251,645 bytes, sha256 `db04d776e77e29e50f3de11f69927fc62b32997fb62b2543d1300515571c0ff7`): the regular Briar Thrall (EN12-1, the top left figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png` (git blob 8a322b0fde5655a6f93283589fc8b47ffbbf6eb4) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (250, 250), its box (62, 49, 500, 457), 81,680 px of paint. No colour is changed.
- `passed-in/EN12-1-briar-thrall-crop.png` (486x456, 210,923 bytes, sha256 `b66c9f46c87c4bcd830c4624cc716d1c7393d0ac51e2dc70ed2acfebe66a5a3e`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (13 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 7:25 AM MT | `gpt_image_2_6_flare` | 1:1, 1254x1254 | 1,709,318 | `f9910f8303a4b2c6df92a58425a6266b201b5df4ccc004f6fcfc917f302c0df8` | `passed-in/EN12-1-briar-thrall-crop.png`; `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with more painted detail; no weapon, the eye sockets alone glow, no red. MEASURED: no solid pixel on a canvas edge; its highest twig ends one row under the top. |
| `original/t1_move.png` | move, take 1 | Dec 4, 2026, 8:32 AM MT | `gpt_image_2_6_flare` | 16:9, 2172x724 | 1,899,977 | `d5a8be31ee2f25e8d171970a5492d05926574608372ba454171e9eec7f4b4bf7` | `passed-in/look-giant-briar-thrall-crop.png`; `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`; the prompt `t1_move` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT: five figures apart, the look's own pose first, then the walk's four keys (contact, passing, contact, passing) at one scale, the crown at one height; reads as the look's body in every key. MEASURED: the tool gave 2172x724 where 16:9 was asked; 5 figures stand apart; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA2-blackwood-weald.md` l.184 to l.192. The giant of the land's Swarmer. Parent EN12-1, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Walk** (`game-plan/boss-cards/LA2-blackwood-weald.md` l.186, "jerky Walk, narrow hips and elbows bigger than knees"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Walk** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, move-4, the gait Walk.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.618, "leans on its cleaver, snout down, sides heaving, shield dragging".
- On this body, by its card: `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs". Keys: opening-1, opening-2.

## The takes, in their order (2 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 5 | move-1, move-2, move-3, move-4 | l.186 "jerky Walk, narrow hips and elbows bigger than knees" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.188 "entry, leaf apron rises, claws uncurl, sockets peer out" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.188 "Rest, crown sways and fingers fold, eyes level" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.188 "Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.188 "Flinch, crown slews while free wrist folds, sockets recover" |
| `t1_hooktell` | hook-tell | 5 | hook-tell-1, hook-tell-2, hook-tell-3, hook-tell-4 | l.189 "Tell 4: toe roots spread, sockets lower; fingers hook sideways; elbows fan, eyes set; claws form a wide notch" |
| `t1_hookstrike` | hook-strike | 4 | hook-strike-1, hook-strike-2, hook-strike-3 | l.189 "Impact: paired claws snap across the fan on one beat, eyes through gap"; l.106 "S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle"; l.108 "3 / 3 / 3, repaint the regular pose set at 2.5x" |
| `t1_hookrecovery` | hook-recovery | 4 | hook-recovery-1, hook-recovery-2, hook-recovery-3 | l.189 "Recovery 3: wrists sag; one foot comes under hips; sockets lift as wrists close" |
| `t1_crytell` | cry-tell | 5 | cry-tell-1, cry-tell-2, cry-tell-3, cry-tell-4 | l.191 "Tell 4: wrists cross ribs; hooks rake ribs; narrow crown bends back, eyes high; sockets hold as fingers open at chest" |
| `t1_crystrike` | cry-strike | 3 | cry-strike-1, cry-strike-2 | l.191 "Impact: hollow trunk groans, head stretches and band starts; travel: loose apron flares while band grows" |
| `t1_cryrecovery` | cry-recovery | 4 | cry-recovery-1, cry-recovery-2, cry-recovery-3 | l.191 "keys: claws to hips; crown tips down; apron and eyes settle" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.188 "Death, crown drops, claws flatten, apart-painted leaves and brief sap spray fade" |

13 takes if each holds at the first try; 37 keys: move 4, entry 3, rest 3, opening 2, flinch 3, hook-tell 4, hook-strike 3, hook-recovery 3, cry-tell 4, cry-strike 2, cry-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: hook-tell 4 (l.189 "Tell 4"); hook-recovery 3 (l.189 "Recovery 3"); cry-tell 4 (l.191 "Tell 4"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la2-giant-briar-thrall/passed-in/EN12-1-briar-thrall-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la2-giant-briar-thrall/passed-in/look-giant-briar-thrall-crop.png` (1236x1199, sha256 `cd1092321d306c21f15b4177e65eabe7d0504978c13550af0b6b0ad56a9e92ad`, cut of `original/t1_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 1, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA2-blackwood-weald.md` l.187, "Painted apart: twig crown, leaf apron, rooted hips and long claw hands"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.186, "jerky Walk, narrow hips and elbows bigger than knees"): four keys of the walk, as the Keep's giant has (the regular's walk repainted at the giant's size); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).
- PICK (`t1_entry`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "entry, leaf apron rises, claws uncurl, sockets peer out"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "Rest, crown sways and fingers fold, eyes level"): three keys (eyes level; the crown sways; the fingers fold), as the Keep's giant rests on three.
- PICK (`t1_opening`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs"): two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card: "keep every hold alive, never frozen for longer than 0.25 s", l.5); the Keep's giant has one key and breathes by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "Flinch, crown slews while free wrist folds, sockets recover"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_hookstrike`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.189, "Impact: paired claws snap across the fan on one beat, eyes through gap"; `game-plan/ENEMIES-behaviours.md` l.106, "S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle"; `game-plan/ENEMIES-behaviours.md` l.108, "3 / 3 / 3, repaint the regular pose set at 2.5x"): three keys of the strike: the card's impact as the first, then the follow-through and the settle of the inherited move's own card, as the Keep's giant strikes on three.
- PICK (`t1_crystrike`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.191, "Impact: hollow trunk groans, head stretches and band starts; travel: loose apron flares while band grows"): two keys, the card's impact and its travel; the Keep's giant has one.
- PICK (`t1_cryrecovery`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.191, "keys: claws to hips; crown tips down; apron and eyes settle"): three keys, the three the card names after "keys:".
- PICK (`t1_death`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.188, "Death, crown drops, claws flatten, apart-painted leaves and brief sap spray fade"): three keys, as the Keep's giant dies on three; the falling leaves and the spray are laid by code and by the effects, not painted into a key.

## NOT DONE

- The 11 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Briar Thrall of a 2D video game, cut from its approved sheet, image 2 (it is the top left figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Briar Thrall, the giant of image 1. It is the same stooped husk bound in pale grey-tan roots and brambles, grown huge and gaunt: a skeletal body of twisted root with the ribs showing through rotted ochre sackcloth, a tall ragged crown of thorny twigs on its bowed head, warm amber light in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms dangling forward that end in long root-claw hands with long jointed root fingers, an apron of dead ochre leaves hanging from its hips, and root-wrapped bare feet with splayed toe roots. It stands stooped, in the pose of image 1, both arms reaching forward and down. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the keys of its walk cycle, a jerky, stiff-kneed walk on narrow hips with the long arms dangling forward, so that the four keys played in a loop read as walking; the top of the crown reaches almost the same height in all four, it never crouches:
2. Contact A: the leg nearer the viewer is stretched forward, heel on the ground, and the leg farther from the viewer, partly hidden behind, is stretched back, toe on the ground; a narrow stride. Both long arms dangle forward with the elbows turned out, the claws at knee height.
3. Passing A: it stands on the straight near leg under the body, the far leg lifted and bent at the knee, passing the standing leg; the body jerked a little more upright, the arms swung back so that the claws hang beside the hips.
4. Contact B, the opposite stride of figure 2: the far leg is stretched forward, heel on the ground, and the near leg is stretched back behind the body, toe on the ground, its root foot clearly in sight at the rear. Both arms dangle forward again, the claws at knee height.
5. Passing B: it stands on the straight far leg under the body, the near leg lifted in front with the knee bent and the foot off the ground; the arms swung back, the claws beside the hips.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight; it stands in the same place in all three.
2. Entry one, the apron rises: it rises out of a deep crouch, the knees bent low, the apron of dead leaves lifted and flared out wide round its hips, both claw hands curled shut against its chest, the head bowed so far that the twig crown hides the face.
3. Entry two, the claws uncurl: standing stooped, both arms brought out in front of it at belly height, the long root fingers uncurled and spread wide open, palms down, the apron hanging again.
4. Entry three, the sockets peer out: the head pushed forward and lifted from under the crown, the two amber sockets looking straight ahead toward the right, the arms hanging forward, the claws open.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its rest between attacks; it stands stooped in the same place in all three, the feet planted, at the same height.
2. Rest one, eyes level: the head level, the amber sockets looking straight ahead, both arms hanging forward, the long fingers open and loose.
3. Rest two, the crown sways: the head tilted over toward the viewer so that the twig crown leans to that side, the shoulders following a little, the arms hanging as before.
4. Rest three, the fingers fold: the head level again, the long fingers of both hands folded shut into loose hooks, the wrists turned in toward the thighs.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose, breathing out and breathing in; it is open and does not guard itself, and the feet stand in the same place in both.
2. Winded, breath in: the body sagged forward, both arms hanging straight down, limp, so that both wrists hang below the belt of the leaf apron and the slack claws nearly touch the ground line; the head hung, the amber sockets looking down at the ground; the chest of root ribs swelled out.
3. Winded, breath out: the same sagged pose with the ribs pulled inward, the chest hollow and narrower, the shoulders a little lower, and the leaves of the apron lifted and stirred to one side.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; the feet stay near the same place.
2. Flinch one, the crown slews: the head knocked round toward its back, the twig crown slewed far over, the face turned away from the right, the body leaning back, both arms thrown up loose in front.
3. Flinch two, the free wrist folds: a half step back, the weight on the rear leg; the arm nearer the viewer flung out wide behind for balance, the other arm folded in against the ribs with its wrist bent and its claw hooked shut.
4. Flinch three, the sockets recover: the head back to the front, the amber sockets on the right again, both arms low and forward, the feet planted.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_hooktell.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a wide raking hook of both claw hands; the feet stay planted in the same place in all four, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the toe roots spread: it halts with the feet planted wide, the toe roots of both feet spread flat and gripping the ground line, the knees bent, the head lowered, the amber sockets looking down and ahead, the arms still hanging.
3. Wind-up two, the fingers hook sideways: both forearms brought up in front of the belly, the long fingers of both hands bent into hooks and turned sideways like two rakes.
4. Wind-up three, the elbows fan: both arms drawn back to its rear side at shoulder height, the two big knobbly elbows raised and spread wide behind the body like a fan, against the empty background; the head up, the amber sockets fixed straight ahead toward the right.
5. Wind-up four, held, the claws form a wide notch: fully loaded, the torso twisted away to the rear, the weight sunk on the bent back leg; both arms held high and back behind the rear shoulder, the two claw hands side by side with every finger spread, making one wide notched rake that stands clear above and behind the crown against the empty background.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_hookstrike.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike of the hook, thrown forward, toward the right of the picture, the way it faces; in all three both claw hands are in front of it, on the right side of its body, never behind its back; the feet stay planted in the same place and it does not lunge.
2. Strike one, the hit: both arms whipped round to the front and stretched straight out toward the right at chest height as far as they go, the two claw hands side by side at the very front of the figure with the fingers spread, against the empty background; the head low between the two arms, the amber sockets looking forward through the gap between the hands.
3. Strike two, the follow-through: the paired claws swept on across and down past the leading shoulder, the arms crossing in front of the leading thigh, the shoulders turned past square, the head low behind the arms.
4. Strike three, the overshoot and settle: the claws have swung through to hang low beyond the leading shin, the fingertips near the ground line, the torso bowed forward over the leading leg, the head down.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_hookrecovery.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the hook; it is open and off balance, and none of the three looks like a wind-up: the claws stay low and in front of it or at its sides, never raised behind it.
2. Recovery one, the wrists sag: hunched forward, both arms hanging low in front of the knees, the wrists limp, the long fingers trailing toward the ground line, the head down.
3. Recovery two, one foot comes under the hips: it steps the rear foot forward under its hips, the torso half straightened, both arms dragging low at its sides.
4. Recovery three, the sockets lift as the wrists close: stooped and nearly at its full height again, the head lifted, the amber sockets forward, both hands drawn in beside the hips with the fingers closing.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_crytell.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of its war cry; it stands in the same place in all four with the feet planted wide, and each pose is a clearly different silhouette from the one before.
2. Cry one, the wrists cross the ribs: both wrists crossed over the rib cage, each claw hand laid flat on the opposite side of the ribs, the elbows out, the head bowed.
3. Cry two, the hooks rake the ribs: the arms uncrossing, each hand dragged outward across the ribs to its own side of the chest with the fingers hooked, the elbows lifted high and wide.
4. Cry three, the crown bends back: the head thrown far back, the narrow twig crown bent back behind the shoulders, the face and its amber sockets turned up to the sky, the chest pushed out, the hands at the sides of the chest.
5. Cry four, held: the head still thrown back with the sockets high, and both hands now held open in front of the chest, the long fingers spread wide, the palms turned out.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_crystrike.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the cry itself; the feet stand in the same place in both.
2. The groan: the head and neck stretched far forward and level toward the right, the jaw hanging wide open, the chest hollow, the body leaning into the cry from planted, bent legs, both arms flung down and back behind the hips with the claws spread.
3. The cry carries: the same forward lean held, the jaw still open, and the apron of dead leaves flared out wide round the hips with its leaves lifted, the arms still back.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_cryrecovery.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the cry; it stands in the same place in all three.
2. Recovery one, the claws to the hips: straightening out of the lean, both claw hands brought to rest on its hips, the jaw closing.
3. Recovery two, the crown tips down: the head bowed, the twig crown tipped forward and down over the face, the hands still on the hips.
4. Recovery three, the apron and the eyes settle: the stooped ready stance of image 1, the apron hanging straight, the amber sockets level and forward, the arms hanging forward.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Briar Thrall: a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with splayed toe roots, and no weapon. Image 2 is the approved style sheet its kind comes from (the regular Briar Thrall is the top left figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long root-claw hands and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its death; the leaves that fall and the spray of sap are not painted here.
2. Death one, the crown drops: the knees buckling, the head fallen forward on the chest, the twig crown dropped down over the face, both arms falling loose.
3. Death two, the claws flatten: on its knees, the body pitched forward, both claw hands flat on the ground line in front of it with the fingers splayed flat, the head hanging between the arms.
4. Death three, fallen: collapsed forward on the ground line, a low heap of roots, sackcloth and dead leaves, the arms stretched flat in front, the eye sockets dark with no light in them.

In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.
