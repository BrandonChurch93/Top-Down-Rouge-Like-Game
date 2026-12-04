# Recipe: the Giant Mire Troll (`enemy_la3_giant_mire_troll`, the giant of EN14-3, Blighted Mire), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 1 of the 13 planned takes made (look); 1 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `passed-in/EN14-3-mire-troll-cut.png` (519x479, 476,004 bytes, sha256 `245b2dc3e1cb6cf86b0373ce5118a4d5f4aa60751a32a4a35df7830d82a68f02`): the regular Mire Troll (EN14-3, the top right figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png` (git blob 667dcbb3fc04e8b348c361cdd72704a166f57b03) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (1395, 273), its box (1134, 13, 1653, 492), 168,710 px of paint. No colour is changed.
- `passed-in/EN14-3-mire-troll-crop.png` (567x527, 399,583 bytes, sha256 `c8411b3baf6edaec8014d9570e203c9919558fd3b629b02c1e80d1ed0b5f06b7`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (13 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 9:56 AM MT | `gpt_image_2_6_flare` | 1:1, 1254x1254 | 2,556,793 | `ba1e4eac4f3f5a69c40a2458d4fca9e1afb5df17aee9d792fdafc545acc7faa6` | `passed-in/EN14-3-mire-troll-crop.png`; `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the look, a working picture for the lead's eye before any sheet of keys: the regular's kind, colours and pose with more painted detail; no red. MEASURED: 1254x1254; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA3-blighted-mire.md` l.204 to l.211. The giant of the land's Heavy Shieldbearer. Parent EN14-3, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Slow** (`game-plan/boss-cards/LA3-blighted-mire.md` l.206, "Slow wade, feet out and wide"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Slow** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, move-4, the gait Slow.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.621, "shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks".
- On this body, by its card: `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "Opening, chin slumps toward planted planks, club lowered and eyes half closed, ropes quiver". Keys: opening-1, opening-2.

## The takes, in their order (1 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 5 | move-1, move-2, move-3, move-4 | l.206 "Slow wade, feet out and wide" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.208 "entry, shield parts reeds, eyes appear over ropes, log rises" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.208 "Rest, shoulders breathe and club tip drips, eyes scan" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.208 "Opening, chin slumps toward planted planks, club lowered and eyes half closed, ropes quiver" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.208 "Flinch, club wrist twitches and nose jerks, eyes reset" |
| `t1_shovetell` | shove-tell | 5 | shove-tell-1, shove-tell-2, shove-tell-3, shove-tell-4 | l.209 "Tell 4: shield sights forward and eyes glare; rear wrist drags log out of water; log rises as left knee bows; nose hangs over shield, eyes pin cone" |
| `t1_shovestrike` | shove-strike | 4 | shove-strike-1, shove-strike-2, shove-strike-3 | l.209 "Impact: club chops down across warned cone, other shoulder keeps planks facing rider"; l.193 "Stamp, punch and lean without moving outside the pivot"; l.195 "3 / 3 / 3, repainted at 2.5x" |
| `t1_shoverecovery` | shove-recovery | 4 | shove-recovery-1, shove-recovery-2, shove-recovery-3 | l.209 "Recovery 3: club tip sticks; shield slackens as eyes squint; grip pulls wood up and gaze re-centres" |
| `t1_slamtell` | slam-tell | 5 | slam-tell-1, slam-tell-2, slam-tell-3, slam-tell-4 | l.210 "Tell 4: wedges club under boards, eyes above ropes; both arms lever shield upward; nose vanishes behind the plank and bare shoulder rises; free wrist grips the top, eyes now visible under it" |
| `t1_slamstrike` | slam-strike | 3 | slam-strike-1, slam-strike-2 | l.210 "Impact: shield lower edge slaps water and eyes close; travel: water band grows for 0.80 s, Heavy" |
| `t1_slamrecovery` | slam-recovery | 4 | slam-recovery-1, slam-recovery-2, slam-recovery-3 | l.210 "wet boards sink, arm strains, reeds rise and fall above bare back" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.208 "Death, planks fall apart from the silhouette as a dropped prop, not a broken body; knees settle, log rolls harmlessly, mire spray fades dry" |

13 takes if each holds at the first try; 37 keys: move 4, entry 3, rest 3, opening 2, flinch 3, shove-tell 4, shove-strike 3, shove-recovery 3, slam-tell 4, slam-strike 2, slam-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: shove-tell 4 (l.209 "Tell 4"); shove-recovery 3 (l.209 "Recovery 3"); slam-tell 4 (l.210 "Tell 4"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la3-giant-mire-troll/passed-in/EN14-3-mire-troll-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la3-giant-mire-troll/passed-in/look-giant-mire-troll-crop.png` (1267x1224, sha256 `c3483ab1f79007a8b593f2fb66cbb3411c2a627c3de6114ab7e4d787d1d01e9c`, cut of `original/t1_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 0, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA3-blighted-mire.md` l.207, "Painted apart: log, plank shield and ropes, moss shoulders, long nose and eyes, elbows"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA3-blighted-mire.md` l.206, "Slow wade, feet out and wide"): four keys of the wade, as the Keep's giant has four of its walk; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).
- PICK (`t1_entry`; `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "entry, shield parts reeds, eyes appear over ropes, log rises"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "Rest, shoulders breathe and club tip drips, eyes scan"): three keys (still; the shoulders up, the eyes one way; the shoulders down, the eyes the other way), as the Keep's giant rests on three; the drip off the club is the effects'.
- PICK (`t1_opening`; `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "Opening, chin slumps toward planted planks, club lowered and eyes half closed, ropes quiver"): two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep's giant has one key and breathes by code. The quiver of the ropes is small motion by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "Flinch, club wrist twitches and nose jerks, eyes reset"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_shovestrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.209, "Impact: club chops down across warned cone, other shoulder keeps planks facing rider"; `game-plan/ENEMIES-behaviours.md` l.193, "Stamp, punch and lean without moving outside the pivot"; `game-plan/ENEMIES-behaviours.md` l.195, "3 / 3 / 3, repainted at 2.5x"): three keys of the strike: the stamp, the card's impact as the chop, and the lean of the inherited move's own card (stamp, punch, lean), as the Keep's giant strikes on three.
- PICK (`t1_slamstrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.210, "Impact: shield lower edge slaps water and eyes close; travel: water band grows for 0.80 s, Heavy"): two keys, the card's impact and its travel; the band of water is the effects', not painted into a key.
- PICK (`t1_slamrecovery`; `game-plan/boss-cards/LA3-blighted-mire.md` l.210, "wet boards sink, arm strains, reeds rise and fall above bare back"): three keys from the card's three phrases; the rising and falling of the reeds between them is also small motion by code.
- PICK (`t1_death`; `game-plan/boss-cards/LA3-blighted-mire.md` l.208, "Death, planks fall apart from the silhouette as a dropped prop, not a broken body; knees settle, log rolls harmlessly, mire spray fades dry"): three keys, as the Keep's giant dies on three; the shield falls whole, as a dropped prop (the card), and the spray is laid by code and by the effects, not painted into a key.

## NOT DONE

- The 12 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Mire Troll of a 2D video game, cut from its approved sheet, image 2 (it is the top right figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Mire Troll, the giant of image 1. It is the same hunched, pot-bellied troll grown huge: warty mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet set wide with thick toes, a short thick log club with moss on it carried low in the hand nearer the viewer, and on the other arm a tall shield of rough upright planks lashed with three bands of rope, held upright in front of it toward the right. It stands hunched behind the shield, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its feet, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the keys of its slow wade, a heavy rolling walk with the feet turned out and set wide apart and the shield held upright in front, so that the four keys played in a loop read as walking; the top of the head reaches almost the same height in all four:
2. Contact A: the leg nearer the viewer is swung forward and out, the big foot flat on the ground and turned out, and the leg farther from the viewer, partly hidden, is set back; a short wide stride. The shield upright in front, the club hanging low at its side.
3. Passing A: it stands on the near leg, the body rolled over that leg, the far leg lifted a little with the knee out to the side; the club swung a little back.
4. Contact B, the opposite stride of figure 2: the far leg is swung forward and out, flat on the ground, and the near leg is set back behind the body, its bare foot clearly in sight at the rear. The shield upright in front, the club low.
5. Passing B: it stands on the far leg, the body rolled the other way, the near leg lifted in front with the knee out and the foot off the ground; the club swung a little forward.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight; it stands in the same place in all three.
2. Entry one, the shield first: it crouches low and wholly behind the shield, which is pushed forward at arm's length toward the right; only the crest of reeds and the mossy back show above and behind the planks, the club hidden low behind it.
3. Entry two, the eyes appear over the ropes: it rises behind the shield until the yellow eyes and the top of the long nose show just over the shield's top edge, looking toward the right.
4. Entry three, the log rises: standing hunched at its full height, the shield drawn in to its side of the body, and the log club lifted up to shoulder height in the near hand.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its rest between attacks; it stands hunched in the same place in all three, the feet planted wide, at the same height.
2. Rest one: the shield upright in front, the club hanging straight down with its tip just off the ground line, the eyes ahead.
3. Rest two, the shoulders breathe: the same, with the mossy shoulders raised and the chest full, the head turned a little toward the viewer, the eyes looking that way.
4. Rest three, the eyes scan: the same, with the shoulders let down, the head turned a little away from the viewer, the eyes looking that way over the shield's far edge.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard itself, and the feet stand in the same place in both.
2. Winded, breath in: the shield stood on its lower edge on the ground line in front of it, and the troll leaning on it with its shield arm folded along the shield's top edge and its chin sunk down on that arm, the long nose hanging over the planks, the eyes half closed; the club lowered, its tip resting on the ground line; the back raised and full.
3. Winded, breath out: the same pose with the back and shoulders sunk lower, the belly slack, the head slumped a little farther over the shield's top, the shield tilted a little toward the right under its weight.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; the feet stay near the same place.
2. Flinch one, the nose jerks: the head knocked back and up, the long nose thrown up toward the sky, the shield knocked in against its chest, the body leaning back.
3. Flinch two, the club wrist twitches: a half step back, the weight on the rear leg; the club arm jerked out wide behind it, the wrist bent so that the log points up, the shield dropped low so that the belly shows.
4. Flinch three, the eyes reset: the shield upright in front again, the head back to the front, the eyes on the right again, the club low.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_shovetell.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a chopping blow of the log over the shield; the feet stay planted in the same place in all four, and each pose is a clearly different silhouette from the one before.
2. Wind-up one, the shield sights forward: it squares the shield upright in front of it at arm's length toward the right, the eyes glaring over its top edge, the club still low behind it.
3. Wind-up two, the wrist drags the log: the club arm drawn far back behind the body, the log dragged along just above the ground line at the rear, its tip trailing, the shoulders turned.
4. Wind-up three, the log rises: the log swung up behind it to shoulder height, pointing up and back against the empty background, and the leading knee bent deep under the weight, the body sinking behind the shield.
5. Wind-up four, held: fully loaded, the log held high above and behind the head at the full stretch of the arm, clear against the empty background; the head pushed forward so that the long nose hangs over the shield's top edge, the eyes fixed toward the right.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_shovestrike.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the strike, thrown forward, toward the right of the picture, the way it faces; the feet stay in the same place and it does not lunge; the shield stays upright and facing the right in all three.
2. Strike one, the stamp: the leading foot stamped down, the log coming over the top, now straight up above the head at the top of its arc, the shield shoulder pushed forward.
3. Strike two, the chop: the log chopped down in front, over and past the shield's far edge, the arm straight, the log level at chest height and reaching far out toward the right at the very front of the figure, against the empty background.
4. Strike three, the lean: the log driven down to the ground line in front of the shield, its tip on the ground, the whole body leaning forward over the shield, the head low.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_shoverecovery.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the blow; it is open and unguarded, and none of the three looks like a wind-up: the log stays low and in front of it, never raised behind it.
2. Recovery one, the club tip sticks: bent forward, the log's tip stuck on the ground line in front, the club arm straight and pulling at it, the shield still upright.
3. Recovery two, the shield slackens: the shield arm dropped so that the shield swings open away from the body and tilts outward, the belly and chest uncovered, the eyes squinted shut, the log still down.
4. Recovery three, the grip pulls the wood up: the log pulled free and lifted to hip height, the shield coming back upright in front, the eyes open and on the right again.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamtell.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 5 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These four are the wind-up of a slam of the whole shield on the ground; it stands in the same place in all four with the feet planted wide, and each pose is a clearly different silhouette from the one before.
2. Slam one, the club wedged under the boards: it stoops and pushes the log's tip under the lower edge of the shield, which stands on the ground line in front of it, the eyes looking over the top rope band toward the right.
3. Slam two, both arms lever the shield upward: the shield prised up off the ground and tilting, lifted to knee height by the shield arm and by the log under it, the back straining.
4. Slam three, the nose vanishes: the shield heaved up in front of its face so that the head and the long nose are hidden behind the planks, the bare near shoulder risen high beside it, the log dropped to hang low in the near hand.
5. Slam four, held: the shield held high above its head in both arms, level like a roof, its planks seen from below and its front edge toward the right, the near wrist gripping its top edge, the log tucked under the near arm; the yellow eyes now in sight under the shield, fixed toward the right.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamstrike.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the slam itself; the feet stand in the same place in both.
2. The slam: the shield brought down hard in front of it, upright again, its lower edge struck on the ground line, both arms straight down on its top edge, the body bent over it, the eyes shut tight.
3. The slam carries: the same pose held, pressed lower over the shield, the knees bent deep, the crest of reeds on its back thrown forward by the blow, the eyes still shut.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_slamrecovery.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the slam; it is open from behind, and it stands in the same place in all three, bent over the shield.
2. Recovery one, the boards sink: bent double over the shield, which stands sunk on the ground line and leans away from it toward the right, both hands on its top edge, the head down behind the planks, the bare mossy back turned up and wholly uncovered.
3. Recovery two, the arm strains: one arm hauling back on the shield's top edge, the elbow raised high, the shield still leaning, the back still bent and uncovered, the crest of reeds standing up.
4. Recovery three: half risen, the shield pulled upright again in front, the head up, the log taken in the near hand again and hanging low, the crest of reeds fallen flat along the back.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Mire Troll: a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough upright wooden planks lashed together with three bands of rope. Image 2 is the approved style sheet its kind comes from (the regular Mire Troll is the top right figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of reeds, bare feet, log club, rope-lashed plank shield and colours as image 1, facing right in the same three-quarter side view as image 1, with the feet of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its death; the body is whole in all three, and the spray is not painted here.
2. Death one, the shield falls away: the shield arm open and limp, the shield, whole, tipping forward away from the body and falling toward the right, the knees buckling, the head sagging.
3. Death two, the knees settle: sunk on both knees, the body slumped forward with the arms hanging, the shield lying flat on the ground line in front of it, the log let go and lying on the ground line beside its knee.
4. Death three, fallen: collapsed forward over its own knees in a low mossy heap on the ground line, the head down, the shield flat in front, the log rolled a little away, the eyes shut.

In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything.
