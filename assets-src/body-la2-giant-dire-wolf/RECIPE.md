# Recipe: the Giant Dire Wolf (`enemy_la2_giant_dire_wolf`, the giant of EN12-2, Blackwood Weald), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 2 of the 17 planned takes made (look, move); 2 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `passed-in/EN12-2-dire-wolf-cut.png` (513x303, 242,208 bytes, sha256 `2aae046f6a476fc3730a33eea0fe3e22d53f92c7e6e9bb370feae4302c8a7d11`): the regular Dire Wolf (EN12-2, the top middle figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png` (git blob 8a322b0fde5655a6f93283589fc8b47ffbbf6eb4) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (800, 250), its box (544, 121, 1057, 424), 85,165 px of paint. No colour is changed.
- `passed-in/EN12-2-dire-wolf-crop.png` (561x351, 204,522 bytes, sha256 `d0eaece96a254962a4a35b26d59d92ffc7397ce5d7aeecab9c80d95bcf04fdb4`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (17 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 7:25 AM MT | `gpt_image_2_6_flare` | 1:1, 1536x1024 | 2,170,636 | `ee2bba72f23f07673bd2628661618f3ba139decc7a1258478f1ced28f38d5d1e` | `passed-in/EN12-2-dire-wolf-crop.png`; `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with finer fur; it differs least from its regular of the three, the build no heavier. MEASURED: the tool gave 1536x1024 where 1:1 was asked; no solid pixel on a canvas edge. |
| `original/t1_move.png` | move, take 1 | Dec 4, 2026, 8:32 AM MT | `gpt_image_2_6_flare` | 16:9, 2172x724 | 1,045,717 | `625e26025e76f917a64f7c1e2bf3201c73d3ea1b4cff1611ee5e71e2edd688fa` | `passed-in/look-giant-dire-wolf-crop.png`; `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`; the prompt `t1_move` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT: four figures apart, the look's own pose first, then the run's three keys (gathered, stretched, landing) at one scale, the head held low. MEASURED: the tool gave 2172x724 where 16:9 was asked; 4 figures stand apart; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA2-blackwood-weald.md` l.194 to l.201. The giant of the land's Pack Flanker. Parent EN12-2, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Run** (`game-plan/boss-cards/LA2-blackwood-weald.md` l.196, "wide Run arcs with head held low"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Walk** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, the gait Run.
- `t1_pace`: pace-1, pace-2, pace-3, the gait Walk.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.619, "sits back on its haunches, wings drooped, tongue out, chain collar slack".
- On this body, by its card: `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump". Keys: opening-1, opening-2.

## The takes, in their order (2 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 4 | move-1, move-2, move-3 | l.196 "wide Run arcs with head held low" |
| `t1_pace` | pace | 4 | pace-1, pace-2, pace-3 | l.196 "wide Run arcs with head held low" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.198 "entry, nose through gap, paws flash, ruff rises and eyes fix" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.198 "Rest, ears pivot and nose twitches" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.198 "Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.198 "Flinch, muzzle turns and near paw lifts, then ruff steadies" |
| `t1_cutintella` | cutin-tell-a | 3 | cutin-tell-1, cutin-tell-2 | l.199 "Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line" |
| `t1_cutintellb` | cutin-tell-b | 3 | cutin-tell-3, cutin-tell-4 | l.199 "Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line" |
| `t1_cutinstrike` | cutin-strike | 4 | cutin-strike-1, cutin-strike-2, cutin-strike-3 | l.199 "Impact: jaw leads under pale ruff; travel: spine lengthens as legs skim low"; l.155 "S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop"; l.157 "3 / 3 / 3, repainted at 2.5x" |
| `t1_cutinrecovery` | cutin-recovery | 4 | cutin-recovery-1, cutin-recovery-2, cutin-recovery-3 | l.199 "Recovery 3: front paws skid; rump steps in and eyes close; muzzle returns to flank" |
| `t1_pouncetella` | pounce-tell-a | 3 | pounce-tell-1, pounce-tell-2 | l.200 "Tell 4: ruff fans, eyes narrow; one paw presses, hind feet bunch; neck sweeps toward first lane; long muzzle holds level" |
| `t1_pouncetellb` | pounce-tell-b | 3 | pounce-tell-3, pounce-tell-4 | l.200 "Tell 4: ruff fans, eyes narrow; one paw presses, hind feet bunch; neck sweeps toward first lane; long muzzle holds level" |
| `t1_pouncestrike` | pounce-strike | 4 | pounce-strike-1, pounce-strike-2, pounce-strike-3 | l.200 "Three impacts: first jaw shoots under the ruff, second jaw flares with shoulders canted, third teeth close under low forehead" |
| `t1_pouncetravel` | pounce-travel | 3 | pounce-travel-1, pounce-crouch-1 | l.200 "One travel key each: legs stretch, muzzle fixed. Between lunges 0.15 s kit crouch" |
| `t1_pouncerecovery` | pounce-recovery | 4 | pounce-recovery-1, pounce-recovery-2, pounce-recovery-3 | l.200 "keys: paw slide, rump sits, flank pumps" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.198 "Death, legs fold carefully, chin drops, eye shuts, brief blight dust and short fading spray clear" |

17 takes if each holds at the first try; 42 keys: move 3, pace 3, entry 3, rest 3, opening 2, flinch 3, cutin-tell 4, cutin-strike 3, cutin-recovery 3, pounce-tell 4, pounce-strike 3, pounce-travel 1, pounce-crouch 1, pounce-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: cutin-tell 4 (l.199 "Tell 4"); cutin-recovery 3 (l.199 "Recovery 3"); pounce-tell 4 (l.200 "Tell 4"); pounce-strike 3 (l.200 "Three impacts"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la2-giant-dire-wolf/passed-in/EN12-2-dire-wolf-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la2-giant-dire-wolf/passed-in/look-giant-dire-wolf-crop.png` (1503x892, sha256 `12bd5a6d62f41e044e7b724580878855026036849e7c4a3ea02b3a8530018acc`, cut of `original/t1_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 0, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA2-blackwood-weald.md` l.197, "Painted apart: long jaws, eye and ear, ruff, paws, tail"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.196, "wide Run arcs with head held low"): three painted keys of the run and the look as its fourth (the look is the wolf at full stretch, as the approved regular is painted): four keys of the gait, as the Keep's giant has, on a sheet of four figures.
- PICK (`t1_pace`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.196, "wide Run arcs with head held low"): a walk of three keys beside the run, since the card's gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card. The fourth key of the walk's loop is pace-2 mirrored in time (pace-1, pace-2, pace-3, pace-2).
- PICK (`t1_entry`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "entry, nose through gap, paws flash, ruff rises and eyes fix"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "Rest, ears pivot and nose twitches"): three keys (still; the ears pivot; the nose twitches), as the Keep's giant rests on three.
- PICK (`t1_opening`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump"): two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep's giant has one key and breathes by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "Flinch, muzzle turns and near paw lifts, then ruff steadies"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_cutinstrike`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.199, "Impact: jaw leads under pale ruff; travel: spine lengthens as legs skim low"; `game-plan/ENEMIES-behaviours.md` l.155, "S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop"; `game-plan/ENEMIES-behaviours.md` l.157, "3 / 3 / 3, repainted at 2.5x"): three keys of the strike: the card's impact and its travel as the first two, the landing of the inherited move's own card as the third.
- PICK (`t1_pouncetravel`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.200, "One travel key each: legs stretch, muzzle fixed. Between lunges 0.15 s kit crouch"): one key of the travel for all three lunges (the card gives each lunge one travel key in the same words) and one key of the crouch between two lunges.
- PICK (`t1_pouncerecovery`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.200, "keys: paw slide, rump sits, flank pumps"): three keys, the three the card names after "keys:".
- PICK (`t1_death`; `game-plan/boss-cards/LA2-blackwood-weald.md` l.198, "Death, legs fold carefully, chin drops, eye shuts, brief blight dust and short fading spray clear"): three keys, as the Keep's giant dies on three; the dust and the spray are laid by code and by the effects, not painted into a key.

## NOT DONE

- The 15 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Dire Wolf of a 2D video game, cut from its approved sheet, image 2 (it is the top middle figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Dire Wolf, the giant of image 1. It is the same lean, rangy wolf grown huge: a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws open on pale fangs, an amber eye, the ears laid flat, and a few dry leaves and burrs caught in its fur. It runs low and stretched out toward the right with the head held low, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In the keys of the run a paw that is off the ground stands only a little above the ground line.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three, with figure 1 as the fourth, are the keys of its run, a low, long gallop with the head held low and level in every key, so that figures 2, 3, 1 and 4 played in a loop read as running; the line of the back stays at almost the same height:
2. Gathered: all four paws bunched close together under the belly, the back arched up, the hind paws set down ahead of where the forepaws stand, the head low and level.
3. The launch: the hind legs driving straight out behind with the hind paws still on the ground line, the forelegs lifted and reaching forward, the body beginning to stretch.
4. The landing: the forepaws set down on the ground line under the chest, the hind legs swinging forward beneath the belly, off the ground, the back beginning to arch.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pace.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are keys of its slow prowling walk, the head held low; the paws stay on or close to the ground line and the line of the back stays at the same height:
2. Walk one: the foreleg nearer the viewer and the hind leg farther from the viewer both set forward, the other two legs set back, all four paws on the ground line; the tail low.
3. Walk two, passing: the near foreleg straight under the shoulder, the far foreleg lifted and bent, the hind legs close together under the hips.
4. Walk three, the opposite step of figure 2: the far foreleg and the near hind leg set forward, the near foreleg and the far hind leg set back, all four paws on the ground line.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight.
2. Entry one, the nose through the gap: crouched low and creeping, the chest near the ground line, the nose pushed far forward and low, the ears laid back, the tail straight out behind.
3. Entry two, the paws flash: it bounds, both forepaws flung forward with the claws spread, the forequarters off the ground, the hind legs driving from the ground line.
4. Entry three, the ruff rises and the eyes fix: standing square on all four paws, the ruff bristled up big round the neck, the head raised and level, the amber eye fixed on the right, the lips lifted off the fangs.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its rest between attacks; it stands square on all four paws in the same place in all three, the head level, the mouth shut.
2. Rest one: both ears pricked forward, the eye on the right, the tail low.
3. Rest two, the ears pivot: one ear turned back and the other still forward, nothing else moved.
4. Rest three, the nose twitches: the nose lifted a little and pushed forward, the muzzle wrinkled, both ears forward again.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard itself.
2. Winded, breath in: it sits back on its hindquarters, the forelegs straight and the forepaws spread wide apart on the ground line, the head hung low, the ears splayed out sideways, the eye looking down, the mouth open, panting; the pale rib cage swelled out.
3. Winded, breath out: the same sitting pose with the ribs drawn in, the flank hollow, the head a little lower, the mouth still open.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; the paws stay near the same place.
2. Flinch one, the muzzle turns: the head jerked round and away from the right, the muzzle pointing back over the shoulder, the eye shut tight, the ruff blown up.
3. Flinch two, the near paw lifts: the weight rocked back on the hind legs, the forepaw nearer the viewer lifted off the ground and held bent against the chest, the head still half turned.
4. Flinch three, the ruff steadies: the paw set down again, the head back to the front, the ruff lying smooth, all four paws planted square.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_cutintella.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the first half of the wind-up of a short straight lunge toward the right; the paws stay planted in the same place, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the eyes across the muzzle and the forepaw spreads: it halts, the head lowered, the eye sighting along the muzzle toward the right, one forepaw stretched forward and planted with its toes spread wide.
3. Wind-up two, the tail tips inward: the body sinking lower, the tail curled in against the flank with its tip turned inward, the head still low and sighting.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_cutintellb.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the second half of the wind-up of a short straight lunge toward the right; the paws stay planted in the same place.
2. Wind-up three, the hips tuck and the ears flatten: the hips tucked under, the hind legs gathered and bunched beneath the body, the back rounded, both ears laid flat back.
3. Wind-up four, held, the teeth level along the line: fully coiled in a low crouch, the chest near the ground line, the head and the long muzzle dead level and pointing right, the lips drawn back and the teeth bared in one level line, the hind legs loaded like springs.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_cutinstrike.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In the keys of the lunge a paw that is off the ground stands only a little above the ground line.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the lunge itself, toward the right.
2. Strike one, the launch: the hind legs driving off the ground line, the open jaws leading the whole body, thrust forward under the pale ruff, the forelegs tucked up under the chest.
3. Strike two, the travel: at full stretch, the spine long and straight, all four legs skimming low just above the ground line, the jaws open, the tail streaming straight behind.
4. Strike three, the landing: the forepaws striking the ground line stretched out ahead, the hindquarters still high behind, the jaws snapping shut.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_cutinrecovery.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the lunge; it is open and off balance.
2. Recovery one, the front paws skid: both forelegs braced stiff out in front with the toes spread, the body leaning back against the slide, the hindquarters low.
3. Recovery two, the rump steps in: the hind legs stepped in under the body, the back humped, the head low, the eye closed.
4. Recovery three, the muzzle returns to the flank: standing on all four paws, the head turned back so that the muzzle points along its own flank, the tail low.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetella.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the first half of the wind-up of a chain of three lunges; the paws stay planted in the same place, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the ruff fans and the eyes narrow: standing tall, the ruff fanned out wide round the neck like a mane, the head high, the eye narrowed to a slit.
3. Wind-up two, one paw presses and the hind feet bunch: one forepaw pressed down hard ahead of it, the shoulder over it, and both hind feet bunched close together under the hips.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetellb.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the second half of the wind-up of a chain of three lunges; the paws stay planted in the same place.
2. Wind-up three, the neck sweeps: the neck swept round and down toward the right, the head low and turned along the line it will run, the ruff still fanned, the hind feet bunched.
3. Wind-up four, held, the long muzzle holds level: the whole body coiled low, the long muzzle held dead level and pointing right, the eye narrowed, the hind legs loaded.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pouncestrike.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In these keys a paw that is off the ground stands only a little above the ground line.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the three bites of a chain of three lunges, each as the lunge leaves the ground; each is a clearly different silhouette.
2. The first bite: the hind legs driving off the ground line, the lower jaw shot far forward under the ruff, the mouth half open, the forelegs tucked.
3. The second bite: the jaws flared wide open, the shoulders canted so that the near shoulder is high and the far one low, the forelegs reaching, the hind legs driving.
4. The third bite: the forehead lowered, the teeth closed tight under it, the neck driven forward and down, the hind legs driving.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetravel.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders. In the key of the travel a paw that is off the ground stands only a little above the ground line.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are what stands between the bites of the chain.
2. The travel: at full stretch in the air just above the ground line, all four legs stretched out, the muzzle fixed dead level and pointing right, the mouth shut.
3. The landing crouch: one forepaw planted on the ground line and the whole body compressed low over it, the hind feet under the hips, the muzzle already set level along the next line.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_pouncerecovery.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the chain; it is spent and open.
2. Recovery one, the paw slide: both forepaws slid out far ahead on the ground line, the chest low, the hindquarters still up.
3. Recovery two, the rump sits: it drops back and sits on its hindquarters, the forelegs straight, the head low.
4. Recovery three, the flank pumps: sitting, the head hung, the mouth open, the flank swelled out wide with breath.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Dire Wolf: a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns and no rider. Image 2 is the approved style sheet its kind comes from (the regular Dire Wolf is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, bushy tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its death; the dust and the spray are not painted here.
2. Death one, the legs fold: the forelegs folding under it, the chest sinking toward the ground line, the hindquarters still standing, the head held up.
3. Death two, the chin drops: lying on its belly with all four legs folded beneath it, the chin dropped on the ground line between the forepaws, the eye still open.
4. Death three, the eye shuts: lying flat and still, the chin on the ground, the eye shut, the ears slack, the tail limp on the ground line.

In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the mouth. No marks, no signs and no letters on anything.
