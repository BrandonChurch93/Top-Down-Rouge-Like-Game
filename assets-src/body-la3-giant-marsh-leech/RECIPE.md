# Recipe: the Giant Marsh Leech (`enemy_la3_giant_marsh_leech`, the giant of EN14-2, Blighted Mire), in takes

Kept by giants_painter (Q3B). Written by `make-prompts.py` of this folder through `src/world/bodies/big/dev/prepare.py`; edit those, not this file. Every claim below is MEASURED on the files of this folder and on the plan's lines it cites, unless it says otherwise.

**STATE: IN TAKES. 2 of the 17 planned takes made (look); 1 kept as working pictures, none approved: what Brandon has not seen is not approved. No key is cut and no `part.json` stands, so the game draws the scene's stand-in for this body.** Its takes are allowed since the partner's ruling of Dec 4, 2026, 7:16 AM MT (the manager's BUILD-52; the lead's mail of 7:23 AM MT), by the kit's own gates: each take names its model, the tool's file is kept untouched under `original/` with its sha256, each kept picture is a row of `ASSETS.md`, and a piece with no kept picture after 12 takes stops. The two pictures of `passed-in/` are cuts of an approved picture by script, not made ones. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `passed-in/EN14-2-marsh-leech-cut.png` (490x263, 161,042 bytes, sha256 `e09d2539bd911de83c2990dbf8ee5ae541a77576fa95ce07769e38115a082297`): the regular Marsh Leech (EN14-2, the top middle figure) cut off the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png` (git blob 667dcbb3fc04e8b348c361cdd72704a166f57b03) by the sheet's own alpha: the one island of paint above alpha 24 that holds the point (822, 278), its box (576, 157, 1066, 420), 57,744 px of paint. No colour is changed.
- `passed-in/EN14-2-marsh-leech-crop.png` (538x311, 136,841 bytes, sha256 `fa32a05578e731fefa728bbad72e3952fda0ec184b7489abd9ac2bb040b32c13`): the same cut laid on white with a margin of 24 px, the first picture passed in on the take of the look.
- `make-prompts.py`: what is this giant's own (who it is, what each key shows, the card's line each piece stands on). `original/prompts.json`: every prompt whole, by the file its take will make (18 prompts). `prepared.json`: the plan of the takes, the card's lines quoted, the gait and the opening pose.
- Checked by `tests/world/bodies/big/prepared.test.ts`: every quote stands on the line it is cited from, the cuts are the bytes named here, each sheet's prompt asks for exactly the figures its keys need, each take names its model, and the only pictures of the folder are the two cuts, the takes booked below (each the bytes of its sha256) and what lies under `proof/`.

## The takes made

From `takes.json` of this folder (the painter's book) and the files it names, MEASURED by `prepare.py`. Every call: tool `generate_image`, background transparent, the prompt and the pictures passed in as below.

| File | Piece, take | When | Model | Asked, got | Bytes | sha256 | Passed in | Kept | Why |
|---|---|---|---|---|---|---|---|---|---|
| `original/t1_look.png` | look, take 1 | Dec 4, 2026, 9:56 AM MT | `gpt_image_2_6_flare` | 1:1, 1651x953 | 1,444,604 | `a2fe6b40347dfb4e08f4b5a5c6060289d19c9565ef9089c57686ee54ae56f384` | `passed-in/EN14-2-marsh-leech-crop.png`; `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t1_look` of `original/prompts.json`, whole below | NOT KEPT | SHOWN to the lead as the look (in the sheet of the three looks) and NOT the look the sheets are asked from since take 2 (the lead's word of Dec 4, 2026, 10:30 AM MT: "the Leech's cut rim: YES, one retake of its look before its sheets"): the regular's kind, colours and pose with more painted detail; no red. FAULT, MEASURED: 1651x953 where 1:1 was asked, and the outline of the mouth's rim touches the right edge of the canvas (25 px of the column hold paint over alpha 24): the mouth's rim is cut by the canvas. The lead's eye says whether it is taken again before its sheets. |
| `original/t2_look.png` | look, take 2 | Dec 4, 2026, 10:47 AM MT | `gpt_image_2_6_flare` | 1:1, 1536x1024 | 1,803,913 | `da3ec72aea171c2aeb2d1e5d81769d6a476c093bebdd42095131a73677c08fee` | `passed-in/EN14-2-marsh-leech-crop.png`; `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`; `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`; the prompt `t2_look` of `original/prompts.json`, whole below | KEPT, a working picture | KEPT as the working look, the one retake the lead ordered (Dec 4, 2026, 10:30 AM MT): the same leech as take 1, the same pose, stripe and mouth, WHOLE inside the canvas: the mouth's rim stands 61 px inside the right edge and the tail's tip 75 px inside the left. A working picture: its sheets wait for the lead's eye on the looks. MEASURED: the tool gave 1536x1024 where 1:1 was asked; 1 figures stand apart; no solid pixel on a canvas edge. |

## The card

`game-plan/boss-cards/LA3-blighted-mire.md` l.194 to l.202. The giant of the land's Pack Flanker. Parent EN14-2, approved; the card: "parent art is not a drawn giant", so the giant's own painting is the first take (the look), and every sheet after it is passed the kept look as its reference pose.

## The gait

- The card's gait: **Run** (`game-plan/boss-cards/LA3-blighted-mire.md` l.196, "Run by drawing tail to mouth then sliding forward"). The move's keys are painted in that gait.
- In a rest: it stands or walks at **Walk** (the card's gait where a card names one; in a rest a giant stands or walks at Walk and never faster than its card's gait (the lead, Dec 4, 2026, 6:12 AM MT)).
- `t1_move`: move-1, move-2, move-3, the gait Run.
- `t1_pace`: pace-1, pace-2, pace-3, the gait Walk.

## The opening pose

- Owed by the plan: `game-plan/ENEMIES-bosses.md` l.616, "to be drawn" (the other lands' giants dress the Keep's idea in their own body).
- The idea, on the Keep's body: `game-plan/ENEMIES-bosses.md` l.619, "sits back on its haunches, wings drooped, tongue out, chain collar slack".
- On this body, by its card: `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "Opening, mouth sideways and coil flattened, tooth ring slowly expands". Keys: opening-1, opening-2.

## The takes, in their order (2 made)

| Take | Piece | Figures | Keys asked | The card |
|---|---|---|---|---|
| `t1_look` | look | 1 | none: the reference pose | the giant's own painting |
| `t1_move` | move | 4 | move-1, move-2, move-3 | l.196 "Run by drawing tail to mouth then sliding forward" |
| `t1_pace` | pace | 4 | pace-1, pace-2, pace-3 | l.196 "Run by drawing tail to mouth then sliding forward" |
| `t1_entry` | entry | 4 | entry-1, entry-2, entry-3 | l.198 "entry, narrow wake, tooth rim up, stripe bends into first coil" |
| `t1_rest` | rest | 4 | rest-1, rest-2, rest-3 | l.198 "Rest, mouth half open and tail rolls"; l.197 "Stripe creeps as body ripples at rest" |
| `t1_opening` | opening | 3 | opening-1, opening-2 | l.198 "Opening, mouth sideways and coil flattened, tooth ring slowly expands" |
| `t1_flinch` | flinch | 4 | flinch-1, flinch-2, flinch-3 | l.198 "Flinch, mouth pinches and head tucks, stripe kinks then rights" |
| `t1_cutintella` | cutin-tell-a | 3 | cutin-tell-1, cutin-tell-2 | l.199 "Tell 4: mouth dips, tail folds; stripe bunches into S shape; lip opens round, head leans to line; jaw rim holds aligned" |
| `t1_cutintellb` | cutin-tell-b | 3 | cutin-tell-3, cutin-tell-4 | l.199 "Tell 4: mouth dips, tail folds; stripe bunches into S shape; lip opens round, head leans to line; jaw rim holds aligned" |
| `t1_cutinstrike` | cutin-strike | 4 | cutin-strike-1, cutin-strike-2, cutin-strike-3 | l.199 "Impact: tooth ring darts onto lane; travel: stripe becomes straight, mouth stays level"; l.155 "S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop"; l.157 "3 / 3 / 3, repainted at 2.5x" |
| `t1_cutinrecovery` | cutin-recovery | 4 | cutin-recovery-1, cutin-recovery-2, cutin-recovery-3 | l.199 "Recovery 3: coil flops over; lip tucks; jaws point toward next intercept" |
| `t1_pouncetella` | pounce-tell-a | 3 | pounce-tell-1, pounce-tell-2 | l.201 "Tell 4: head rises higher than coil; tail hooks under; stripe spirals tight; teeth close to pinhole while mouth aims" |
| `t1_pouncetellb` | pounce-tell-b | 3 | pounce-tell-3, pounce-tell-4 | l.201 "Tell 4: head rises higher than coil; tail hooks under; stripe spirals tight; teeth close to pinhole while mouth aims" |
| `t1_pouncestrike` | pounce-strike | 4 | pounce-strike-1, pounce-strike-2, pounce-strike-3 | l.201 "Three impacts: jaw rim opens wide on first; sideways head whips open on second; low jaw rim shoots under stripe on third" |
| `t1_pouncetravel` | pounce-travel | 3 | pounce-travel-1, pounce-crouch-1 | l.201 "One travel key per lunge: extended wet stripe, jaws facing down-lane"; l.201 "the coast, coil and aim keys during each 0.15 s settling crouch" |
| `t1_pouncerecovery` | pounce-recovery | 4 | pounce-recovery-1, pounce-recovery-2, pounce-recovery-3 | l.201 "keys: ring squashes, body drops across itself, mouth expands with breath" |
| `t1_death` | death | 4 | death-1, death-2, death-3 | l.198 "Death, mouth closes, coil loosens, tail curls once, short fading blight spray clears" |

17 takes if each holds at the first try; 42 keys: move 3, pace 3, entry 3, rest 3, opening 2, flinch 3, cutin-tell 4, cutin-strike 3, cutin-recovery 3, pounce-tell 4, pounce-strike 3, pounce-travel 1, pounce-crouch 1, pounce-recovery 3, death 3. A piece that has no kept picture after 12 takes stops there (ASSETS.md, The tripwire of takes).

Counts the card gives by a number, and the keys that answer them: cutin-tell 4 (l.199 "Tell 4"); cutin-recovery 3 (l.199 "Recovery 3"); pounce-tell 4 (l.201 "Tell 4"); pounce-strike 3 (l.201 "Three impacts"). Where the card gives a clip by its phrases and no number, the count is a PICK below.

## Tool, model, pictures passed in (the call as it will be made)

- Tool: `generate_image` of the workspace, `background: "transparent"`; `aspect_ratio: "1:1"` on the look, `"16:9"` on the sheets.
- Model: `model: "gpt_image_2_6_flare"` named in every call (the model of all the takes of the Keep's giant). Never the tool's default choice, never `seedream_5`.
- The look is passed, in this order: (1) `body-la3-giant-marsh-leech/passed-in/EN14-2-marsh-leech-crop.png`; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png`, whole; (3) `assets-src/body-la1-giant-boar-raider/passed-in/EN3-giant-boar-raider-crop.png`, the approved giant of EN3 cut off its sheet, as the one approved picture of a giant of a regular.
- The look goes to Brandon before a sheet is asked for (a picture he must see). Each sheet is then passed (1) the kept look cut by its alpha and laid on white, `body-la3-giant-marsh-leech/passed-in/look-giant-marsh-leech-crop.png` (1449x813, sha256 `761eb06ae75fe80d80164f2787a6dabffa61cf49922945c164e02a18028986c3`, cut of `original/t2_look.png`; paint on the tool's canvas edges, in px: left 0, right 0, top 0, bottom 0); (2) the approved sheet. No rejected direction is passed, and no other working picture.

## PICKS

- PICK (`kit/03-METHOD.md`, Bodies: keys by image generation with the body's approved picture passed in, one facing, each key alone on a ground the pack can cut by alpha): one sheet a clip, with the look asked first on every sheet as a figure of known size, so that a script brings every sheet to one scale (the way of the Keep's three big bodies).
- PICK (`game-plan/ENEMIES-bosses.md` l.623, "each giant is a separate painting"; this card's "to be drawn independently at boss size, not upscaled"): the look is painted anew from the parent, and the keys from the look; no key of the regular is enlarged.
- PICK (`game-plan/BALANCE-feel.md` l.240, "| Giant | 2.5x |"): the look's own length will stand for the class Giant's drawn length; the number is the plan's and is read from its table when `part.json` is made, not typed here.
- PICK (`game-plan/boss-cards/LA3-blighted-mire.md` l.197, "Painted apart: toothed ring and mouth inside, near and far coils, stripe segments, tail"): the keys are whole painted keys moved by squash and tilt by code, as the Keep's three big bodies stand today (`kit/03-METHOD.md`, the named fallback, open until Brandon names the account's plan). The parts the card names as painted apart are NOT prepared as layers; that waits on the same answer.
- PICK (`t1_move`; `game-plan/boss-cards/LA3-blighted-mire.md` l.196, "Run by drawing tail to mouth then sliding forward"): three painted keys of the run and the look as its fourth (the look is the leech half risen, between the slide and the drawing up): four keys of the gait, as the Keep's giant has, on a sheet of four figures.
- PICK (`t1_pace`; `game-plan/boss-cards/LA3-blighted-mire.md` l.196, "Run by drawing tail to mouth then sliding forward"): a creep of three keys beside the run, since the card's gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card: one low hump that travels from tail to head.
- PICK (`t1_entry`; `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "entry, narrow wake, tooth rim up, stripe bends into first coil"): three keys, one for each of the card's three phrases.
- PICK (`t1_rest`; `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "Rest, mouth half open and tail rolls"; `game-plan/boss-cards/LA3-blighted-mire.md` l.197, "Stripe creeps as body ripples at rest"): three keys (still; the tail rolls one way; the other way), as the Keep's giant rests on three; the creeping of the stripe is small motion by code.
- PICK (`t1_opening`; `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "Opening, mouth sideways and coil flattened, tooth ring slowly expands"): two keys, the tooth ring closed and expanded, so that the hold is alive by paint as well as by code (the card, l.5); the Keep's giant has one key and breathes by code.
- PICK (`t1_flinch`; `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "Flinch, mouth pinches and head tucks, stripe kinks then rights"): three keys, as the Keep's giant flinches on three.
- PICK (`t1_cutinstrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.199, "Impact: tooth ring darts onto lane; travel: stripe becomes straight, mouth stays level"; `game-plan/ENEMIES-behaviours.md` l.155, "S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop"; `game-plan/ENEMIES-behaviours.md` l.157, "3 / 3 / 3, repainted at 2.5x"): three keys of the strike: the card's impact and its travel as the first two, then the landing of the inherited move's own card.
- PICK (`t1_pouncestrike`; `game-plan/boss-cards/LA3-blighted-mire.md` l.201, "Three impacts: jaw rim opens wide on first; sideways head whips open on second; low jaw rim shoots under stripe on third"): three keys, the three impacts the card names.
- PICK (`t1_pouncetravel`; `game-plan/boss-cards/LA3-blighted-mire.md` l.201, "One travel key per lunge: extended wet stripe, jaws facing down-lane"; `game-plan/boss-cards/LA3-blighted-mire.md` l.201, "the coast, coil and aim keys during each 0.15 s settling crouch"): one key of the travel for all three lunges (the card gives each lunge one travel key in the same words) and one key of the crouch between two lunges: the card's coast, coil and aim in one painted key, the coast being the travel key held and the aim small motion by code.
- PICK (`t1_pouncerecovery`; `game-plan/boss-cards/LA3-blighted-mire.md` l.201, "keys: ring squashes, body drops across itself, mouth expands with breath"): three keys, the three the card names after "keys:".
- PICK (`t1_death`; `game-plan/boss-cards/LA3-blighted-mire.md` l.198, "Death, mouth closes, coil loosens, tail curls once, short fading blight spray clears"): three keys, as the Keep's giant dies on three; the spray is laid by code and by the effects, not painted into a key.

## NOT DONE

- The 16 sheets not yet taken; the keys; `part.json`; the look's approval by Brandon. Nothing of this body is in a pack.
- The layers the card names as painted apart (above).

## The prompts, whole

### `t1_look.png`

Image 1 is the regular Marsh Leech of a 2D video game, cut from its approved sheet, image 2 (it is the top middle figure there). Image 3 is how this same game paints a giant of one of its regulars: a figure painted large, with a heavier build and finer detail, the same dark ink outline and the same soft light from above. Do not copy the character of image 3 and nothing it wears or carries.

Draw one single figure, alone, on a fully transparent background, in a square picture: the Giant Marsh Leech, the giant of image 1. It is the same leech grown huge and fat: one thick limbless body ringed all along with fine segments, olive brown on the back, one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point and curls on the ground, and at the front end a round sucker mouth turned toward the right, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes. The body lies along the ground at the tail and rises in one bend to the lifted mouth, in the pose of image 1. It is painted as its own large painting, not image 1 enlarged: the same kind, the same colours and the same materials, with more and finer painted detail everywhere, as a figure two and a half times as tall as image 1 would show.

The whole figure is in the picture from the top of it to its underside and the tip of its tail, as large as the picture allows with a clear empty margin all round; it faces right, in exactly the three-quarter view of image 1, seen from the game's camera, above and looking steeply down. Match image 2's drawing exactly: bold crisp dark ink outline, strong colour blocks, fine high-definition painted detail, soft shading lit from above.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

Transparent background everywhere outside the figure: no ground, no floor, no cast shadow, no dust, no glow around the figure, no falling leaves, no drops, no second figure, no rider, no text, no letters, no numbers, no labels, no frames, no borders.

### `t1_move.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are keys of its fast crawl, which it makes by drawing its tail up to its mouth and then sliding forward; the mouth stays turned toward the right in all three:
2. Crawl one, the tail drawn up: the body bunched into one high tight arch like an inchworm, the tail end pulled forward to just behind the mouth end, both ends on the ground line, the stripe bent over the arch.
3. Crawl two, the launch: the tail end pressed on the ground line and the front half thrown forward and up, the body a long rising slant, the mouth leading high toward the right.
4. Crawl three, the slide: the body stretched out long and low along the ground line at its full length, almost straight, the stripe a straight band, the mouth level and just clear of the ground, the tail tip trailing.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pace.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are keys of its slow creep, low and unhurried; the whole underside stays on or close to the ground line and the mouth is carried low, turned toward the right:
2. Creep one: the body long on the ground line with one low hump in its rear half, the mouth low at the front.
3. Creep two: the same long body with the low hump moved to its middle, the tail tip lifted a little.
4. Creep three: the same long body with the low hump just behind the head, the head lifted a little on it, the tail flat.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_entry.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its entry into the fight.
2. Entry one, the narrow wake: the body stretched long, low and thin along the ground line, the mouth shut small and pointed toward the right.
3. Entry two, the tooth rim up: the front third reared straight up from the ground, the mouth opened round and turned toward the right, the ring of teeth showing whole, the rest of the body still long on the ground.
4. Entry three, the stripe bends into the first coil: the rear half drawn round into one flat loop on the ground, the stripe bending round with it, the front reared above the loop, the mouth toward the right.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_rest.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its rest between attacks; it lies in the same place in all three, in one loose flat loop with the front reared a little.
2. Rest one: the loose loop, the front reared to half its height, the mouth half open toward the right.
3. Rest two, the tail rolls: the same, with the tail tip lifted off the ground and curled over in a small upward roll.
4. Rest three: the same, with the tail tip rolled the other way, flat and outward, and the head swayed a little toward the viewer.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_opening.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the same winded, spent pose; it is open and does not guard itself, and it lies in the same place in both.
2. Winded, one: the whole body slumped flat on the ground line in one squashed, flattened loop, wider and lower than at rest, the head fallen on its side on the ground in front so that the mouth faces the viewer, the mouth small, the teeth close together.
3. Winded, two: the same flattened pose with the mouth gaped wide open, the ring of teeth spread to its full width, the dark red throat showing, the body a little fuller behind the head.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_flinch.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are a flinch from a heavy blow; it stays near the same place.
2. Flinch one, the mouth pinches: the reared front knocked back toward the left, the mouth pinched shut to a small pucker, the body behind it thrown into a sharp bend.
3. Flinch two, the head tucks: the head pulled down and in against its own body, tucked behind a raised bend, the stripe bent in a sharp kink, the tail lashed up.
4. Flinch three, the stripe rights: the front reared again toward the right, the mouth half open, the stripe in one smooth curve, the tail down.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_cutintella.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the first half of the wind-up of a straight darting lunge; it stays in the same place, and each pose is a clearly different silhouette.
2. Wind-up one, the mouth dips, the tail folds: the head lowered until the mouth nearly touches the ground line in front, and the tail folded forward flat along the body's own side.
3. Wind-up two, the stripe bunches into an S: the whole body drawn back into a tall upright S like a spring, two full bends one over the other, the stripe following the S, the mouth at the top turned toward the right.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_cutintellb.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the second half of the same wind-up; it stays in the same place, bunched in the tall S.
2. Wind-up three, the lip opens round: bunched in the tall S, the mouth opened to a full round ring toward the right, all the teeth showing, the head leaned forward out over the front of the S.
3. Wind-up four, held: the S pressed down lower and tighter, loaded, the head stretched level toward the right just above the ground line, the open ring of the mouth held dead level and square to the right.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_cutinstrike.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the lunge itself, thrown toward the right of the picture; the mouth leads in all three.
2. Strike one, the launch: the tail end still bunched in one bend on the ground line, the front half shot out level toward the right, the mouth wide open at the very front.
3. Strike two, the travel: the whole body one straight level line just above the ground line, at its full length, the stripe dead straight, the open mouth level at the front, the tail tip straight behind.
4. Strike three, the landing: the front end down on the ground line with the mouth shut on it, the body behind it buckling up into one bend as the rear catches up.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_cutinrecovery.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the recovery after the lunge; it is open, and none of the three looks like a wind-up: the body stays low and slack, never bunched in a tall S.
2. Recovery one, the coil flops over: the raised bend fallen over on its side, the body a slack heap of two loose bends on the ground line, the head down.
3. Recovery two, the lip tucks: the head lifted a little, the mouth shut, its rim tucked in to a small pucker, the body dragging itself straight.
4. Recovery three, the jaws point: the front reared to half its height, the mouth half open and turned toward the right, the body in one loose bend.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetella.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the first half of the wind-up of a chain of three lunges; it stays in the same place, and each pose is a clearly different silhouette.
2. Wind-up one, the head rises higher than the coil: the body drawn into a flat coil on the ground and the front half reared straight up out of it like a tall neck, the mouth at the very top, shut, turned toward the right.
3. Wind-up two, the tail hooks under: the same tall rear, with the tail brought round and hooked under the coil's front like a foot braced against the ground, the neck leaning back.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetellb.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the second half of the same wind-up; it stays in the same place.
2. Wind-up three, the stripe spirals tight: the body wound into a tight upright spiral of three turns like a coiled spring, the stripe winding round it, the head on top drawn back.
3. Wind-up four, held: the tight spiral pressed down, loaded, the head stretched forward from its top toward the right, the mouth closed down to a small round hole with the teeth meeting, aimed dead level.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pouncestrike.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are the three bites of the chain, one for each lunge, each thrown toward the right; the mouth is at the very front in all three.
2. First bite: the body stretched level toward the right, the mouth opened to its very widest, the rim flared back, the whole ring of teeth showing.
3. Second bite: the body stretched toward the right with the head whipped over on its side, the open mouth turned half toward the viewer, the neck in a sharp sideways bend.
4. Third bite: the head driven low along the ground line, under the level of its own stripe, the open mouth skimming the ground at the front, the body arched up behind it.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pouncetravel.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 3 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These two are the travel of one lunge and the crouch between two lunges.
2. The travel: the whole body one long straight line in the air just above the ground line, stretched to its full length, the stripe straight, the mouth open and facing straight toward the right.
3. The crouch between two lunges: landed and gathered again, the body in one tight low coil on the ground line, the head drawn back low over the coil, the mouth nearly shut, aimed toward the right.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_pouncerecovery.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its recovery after the chain; it is open, and it lies in the same place in all three.
2. Recovery one, the ring squashes: the head down on the ground line, the mouth pressed against the ground and squashed to a flat oval, the body behind it sagging.
3. Recovery two, the body drops across itself: the body fallen in a slack heap, one bend lying across another, the head lying on top of its own body, the mouth shut.
4. Recovery three, the mouth expands: the same slack heap with the head lifted a little and the mouth opened wide and round, the body fuller behind the head.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t1_death.png`

Image 1 is the character to draw, the Giant Marsh Leech: a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no arms, no fins and no horns. Image 2 is the approved style sheet its kind comes from (the regular Marsh Leech is the top middle figure): match its hand-painted fantasy game-sprite style exactly, the same dark outline, the same fine painted detail and material textures, the same colours and the same soft light from above.

Draw one wide landscape sprite sheet holding exactly 4 full-body key poses of this one same character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no pose touches or overlaps another and nothing is cut off by the picture's edge. Every pose is the same character at the same scale, with the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same round mouth with its ring of pale teeth, the same pointed tail and colours as image 1, facing right in the same three-quarter side view as image 1, with the underside of the body of every pose resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no swing trails, no sound lines, no breath cloud, no glow around the figure, no falling leaves, no drops, no text, no letters, no numbers, no labels, no frames, no borders.

The poses, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose).
These three are its death; the spray is not painted here.
2. Death one, the mouth closes: the reared front sinking, the mouth shut tight to a small pucker, the head drooping toward the ground.
3. Death two, the coil loosens: the body slack and spread in one wide loose loop flat on the ground line, the head down on the ground.
4. Death three, the tail curls once: lying flat, long and slack on the ground line, the mouth shut, the tail tip curled over once in a small ring.

In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, no signs and no letters on anything.

### `t2_look.png`

The prompt of `t1_look.png` above, whole, and after it this last paragraph (whole in `original/prompts.json`):

Mind this above all, since the last try got it wrong: the WHOLE leech is inside the picture and nothing of it is cut off by the picture's edge. Leave a wide empty transparent margin on all four sides, at least a tenth of the picture's width between any part of it and each edge; the round rim of the mouth at the right and the tip of the tail are both whole and well inside the picture. Draw it a little smaller if it would not fit.
