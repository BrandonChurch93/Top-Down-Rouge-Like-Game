# Recipe: the field's small lights (`fx-rings`): a gem and a pickup taken, a chest dropped, a heal, a level, a revive

Kept by effects_painter (Q7; `work/SAMPLE-MAP.md`, section 1.7; the scene's stand-in `level.ring`, which the sheets' painter named as mine at 2:50 AM MT and the marks' painter split with me at 3:06 AM MT: the ring of a hit on the rider is his). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

No approved picture shows one of these lights and the plan has no words for their look (searched `game-plan/` for the heal's, the level's and the pickup's light: none): Brandon's eye is their only pass.

## What is here

- `original/t1_rings.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The sheet is parted at its four widest clear gaps, left to right: the blue glint (`gem`), the gold glint (`pickup`), the gold starburst (`burst`), the green ring (`heal`), the gold ring (`level`). The radius of each ring's line is MEASURED (the circle about its box's middle with the most paint on it): 127 px for the heal's, 126 px for the level's; each ring is scaled so that this radius is 126 px (3.5 times the 36 px that stand for the part's size). The starburst keeps the gold ring's share; the two glints are scaled to half of it. Each is set with its middle (a ring's box, a glint's brightest paint) on the middle of a canvas of 512 px.
- `pieces/`: `gem`, `pickup`, `burst`, `heal`, `level` and `index.json` (the sheet, its sha256, the radii, shares, boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): five frames, each with `from`, the tool's untouched file; pack `common`; `size`: 36 px stand for `rider_body_radius_L` (a hair more pixels a L than the pack keeps, so nothing is scaled up); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `ringLight` of `src/world/effects/rings.ts`, named for the seam in `installEffects()` of `src/world/effects/index.ts` as `('ring', look, ANY)` for the looks `gem`, `pickup`, `chest`, `heal`, `level`, `revive` (never `riderHit`); its tests: `tests/world/effects/rings.test.ts`.
- `proof.py` and `proof/`: `Dusk Knight - The small lights of a gem a pickup a chest a heal a level and a revive at the game size in the four windows - 4234x9913.jpg` (the six lights through their life on the dev page at each window's pixels a L, one figure of each at 4 times, and at half brightness); `Dusk Knight - The small lights in the real level at a level earned a heal and a pickup beside FX7-1 and the stand-ins - 3904x5837.jpg` (the page's own ride of the real rules, seed 20261202: a level earned whole at the wide window beside FX7-1; a heal, a pickup with a gem, a level about the rider at 100 percent and 4 times beside the scene's stand-in rings; the same tick in the other three windows).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 2048x768, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX5-3 - Holy attack - 1672x941.png` (git blob cbe6bf1a); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- The skills `media` (its `models/image-models.md` and `images/prompt-direction.md`) and `user:reference-derby` were loaded before.
- The danger colour: `research/round6/tools/danger_check.py` on the tool's file: 0.000% of the painted pixels in the window, PASS.
- Date: Dec 3, 2026, about 5:43 AM MT.

## PICKS

- PICK (`rings.ts`, `RINGS`; the scene's rows: `src/scenes/level/model.ts` l.402 to l.418, `ring(look, tick, x, y, size, follow)`): what each light is. A gem taken: the blue glint, 2 of the item's size from tip to tip (the size is `pickup_collect_radius_L`), paint at 0.8: the smallest and the faintest, for there are many. A pickup taken: the gold glint, 3 of its size. A chest dropped: the starburst, 3.6 of its size (the scene gives a chest's size larger by its own share), turning a little. Each opens from about six tenths of its size and fades with the square of the life left.
- (REPLACED on Dec 3, 2026 by the section "Redrawn inside LR290 and LR328" below: the three are rings no more.) PICK (`rings.ts`, `RINGS.heal`, `.level`, `.revive`; `game-plan/ENEMIES-behaviours.md` l.629: "keep the space near the rider clear"): the three lights round the rider are rings whose line begins at his edge (1 of `rider_body_radius_L`) and opens away from him: to 2 for a heal, to 2.6 for a level, to 3.5 for a revive (the largest the piece is painted for). Nothing is laid on his body, but at a revive: the starburst at its heart, 6 of his radius across, gone by six tenths of the ring's life.
- PICK (one gold ring for a level and a revive, the starburst for a chest and a revive): five pieces for six looks; a revive is told from a level by its size and its starburst.
- PICK (`cut.py`, `UNIT_PX = 36`, `GLINT_SHARE = 0.5`): the rings keep the pixels they were painted with; the glints are halved, for they are laid at most 1.2 L across.
- PICK (the life): the scene's (`LIFE_S.ring` of its stand-in style); the painter reads the share alone.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_rings.png` | `gem`, `pickup`, `burst`, `heal`, `level` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ccc63d92286e5a51a092d1785d5a29d597fee60b2bbfa6b080359dfbad950e50` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (2048x768): five lights in one row on black: a blue-white glint of four points, a gold-white glint of four points with motes, a gold starburst, a thin green-gold ring with motes, a thin gold ring with short rays. No letter, no number, no symbol, no body, no ground. |

## Redrawn inside LR290 and LR328: a heal, a level earned, a revive (Dec 3, 2026, 1:33 PM MT; a sheet before the rev)

The lead's ruling of Dec 3, 2026, 12:32 PM MT: "heal, level and revive are plain breaches of LR290 (a closed line, an opening front): redraw those three FIRST, as separated segments or rising motes on the knight, a sheet at play size and a crowd still to me before the rev." The rules, both read: `game-plan/LEAD-RULINGS.md` l.377 (LR290: danger alone owns the closed loop, the moving front and glow on the floor; "A ring-shaped cue is broken into separated segments") and l.415 (LR328 (1): "A harmless ring on the floor is separated segments"; (2): "A harmless effect that spreads is things in motion (puffs, flecks), never a line or band that travels"; (3): "Glow and light sit on a thing or a body, never on the bare floor").

- NO NEW TAKE. Two more pieces are cut by `cut.py` from the same kept original, `original/t1_rings.png` (generated, `gpt_image_2_6_flare`; sha256 `ccc63d92286e5a51a092d1785d5a29d597fee60b2bbfa6b080359dfbad950e50`), nothing repainted: `pieces/spark.png` (the largest free gold mote beside the pickup's glint, with a soft window about it; 33x34 px of paint; sha256 `63057af6d876b21fb6d52b0628a0e79a08e91b23add61a58a7ed177f6e716889`) and `pieces/dash.png` (28 degrees of the gold ring's pale line at its foot, its two ends faded over 5 degrees; 58x15 px of paint, kept at its place on the ring so that a turn about the canvas's middle lays it round; sha256 `397ca2fdc1841d9bfaef200dd404fa3981f3cf06d00333a4f39da016c83d9de5`). The five older pieces come out of the script byte for byte as before (MEASURED: their five sha256 before and after). `part.json` names two more frames, `spark` and `dash`. The frames `heal` and `level` (the two closed rings) are laid by no painter now: they leave `part.json` in the rev.
- WHAT EACH IS NOW (`src/world/effects/rings.ts`):
  - A heal (`RINGS.heal`, l.52; `motes`, l.99): ten motes, the gold mote in the painter's green tint `7dff6a`, born one after another over the first 0.35 of the life, each rising straight up on the knight and his horse and fading; laid as light on his picture. Nothing on the floor.
  - A level earned (`RINGS.level`, l.53; `RINGS.levelBurst`, l.56): the starburst on his breast, 3 of his radius from tip to tip, gone by half of the life; fourteen gold motes that rise on him.
  - A revive (`RINGS.revive`, l.54; `RINGS.reviveBurst`, l.57; `RINGS.reviveRing`, l.65; `dashes`, l.119): the larger starburst (3.6), eighteen gold motes, and five dashes in eight places a turn, 2.8 of his radius from his place, laid as PAINT (not added, no light), standing still, whole until 0.45 of the life and then fading. The three places behind his picture hold none: the scene lists a ring after the rider (`src/scenes/level/model.ts` l.521, l.524, l.527 call `ring(...)` for the three), and a dash there would lie over him.
- PICKS (each a share of the item's size, of the life or of a turn, a count or a colour; no length, speed or time of the game):
  - PICK (`rings.ts` l.52 to l.54): the heights the motes are born between and the starburst's lift 2.7 are read on the knight's picture in the real level at the wide window: his place is the ground under the horse; the horse's body, his breast and the tip of his plume stand about 1.7, 2.7 and 4.2 of `rider_body_radius_L` above it. STATED by eye on the stills, give or take 0.3. If the knight's picture changes its size these go wrong: the ring's item carries his radius and nothing of his picture.
  - PICK (`rings.ts` l.52, `tint`): a heal's green is a tint of the gold mote, not a second piece: the green mote of the tool's own heal ring is a yellow-green that read gold on the horse and the grass (seen in the first stills, not kept).
  - PICK (`rings.ts` l.111): every mote also fades with the whole life, so that the light as a whole falls from its first tick to its last.
  - PICK (`rings.ts` l.65; `cut.py` l.147 to l.149): five of eight places, 28 degrees a dash, 17 degrees of gap; tint `ffe9a8`, the pale gold of the ring's own line.
  - PICK (the life): still the scene's (`LIFE_S.ring`, `src/scenes/level/standin-style.ts` l.107); 21 ticks.
- THE STILLS AND THE SHEET (`redraw_proof.py`; the stills by `src/world/effects/dev/still.mjs`, the commands whole in the script's head): `proof/Dusk Knight - A Heal A Level And A Revive Redrawn Inside LR290 At Play Size Tick By Tick With Before And A Crowd Not In Main Yet - 2400x9805.jpg`; `proof/Dusk Knight - A Revive In The Crowd Painted At A Level Earned Tick 11563 With 138 Bodies Wide Not In Main Yet - 1920x1080.png`; `proof/Dusk Knight - A Level Earned In The Crowd Tick 9049 With 119 Bodies Wide Not In Main Yet - 1920x1080.png`. The real rules ridden by the dev page's own rider, seed 20261202, the wide window; NOT a committed replay. MEASURED on that ride, ticks 300 to 11700, in the view: 40 heals, 4 levels earned (ticks 910, 6335, 9045, 11559), no revive.
- NOT OF A RIDE: the revive. No ride of the page revives the knight, so the stills of a revive are the scene's ring of a level earned painted by the revive's painter (`--ringas level:revive`; `dev.ts`, `ringAs`, l.382). The picture is the revive's own; the place and the moment are a level's. The revive prompt, the push back and the safety window are not in these stills.
- WHAT A FRESH EYE WOULD FAULT (kinds of `kit/FAULTS.md`; no number):
  - One thing reads as another: at a level and a revive the Censer's ground (another piece of this painter, a faint gold round on the grass, not redrawn here) lies about the knight in this ride and reads as part of the light; the gem's and the pickup's glints at his feet in the same ticks too (they are redrawn after these).
  - Parts pass through each other: a dash is laid over an enemy that stands on it (seen at tick 11563, the lower left dash on a dying Boar Raider), for the scene lists the ring after the bodies. Under the bodies it would lie on the floor as paint should, and could then go round behind the knight too, still broken.
  - Empty or unfinished area: a heal's first two ticks show one or two motes; it is at its fullest from the fourth tick to the tenth. Forty heals in three minutes: it is kept small on purpose.
  - Covers what must be read: the revive's starburst whitens his breast and helm for the first two ticks.
  - Does not match the approved picture: none shows these lights; the motes are the smooth glow of the tool, not FX5-3's brush.
  - Flicker or pop: not judged; these are stills, no clip was made.
  - The other three windows: not made for this sheet.

## The Smite's rays (R76): the starburst laid at a hit (Dec 3, 2026, 1:50 PM MT; a sheet before the rev)

The lead's order of Dec 3, 2026, 12:32 PM MT: "you lay the short burst of rays (GAME-PLAN-systems.md l.177) in the rev after R72, a sheet first." The plan's line, read: `game-plan/GAME-PLAN-systems.md` l.177, the row Smite (Holy): "To be drawn: a short burst of rays at the hit".

- NO NEW TAKE AND NO NEW FRAME: the rays are the frame `burst` of this part as it is packed today (the gold starburst of `original/t1_rings.png`, generated, `gpt_image_2_6_flare`, sha256 `ccc63d92286e5a51a092d1785d5a29d597fee60b2bbfa6b080359dfbad950e50`).
- THE PAINTER: `smiteSpark` of `src/world/effects/smite.ts` (l.45), for the scene's spark of the look `smite` (the scene's rev 8, 05e31912 of agent/scene-29, not on main). Tests: `tests/world/effects/smite.test.ts` (9). NOT named in `installEffects()` yet: after the lead's word.
- PICKS (`smite.ts`, `SMITE_LOOK`; shares, a count; no length, speed or time of the game):
  - PICK (l.30, `across: 4.6`): from tip to tip 4.6 of the radius the hit's pieces are painted for (`enemy_fodder_body_radius_L`); a plain spark is about 3 of them. Larger than a plain hit, smaller than an elite's body.
  - PICK (l.32, l.33, `from`, `out`): the rays shoot out from 0.45 of their width to the whole in the first half of the spark's life.
  - PICK (l.35, `ends: 0.85`): gone before the spark's life ends: short. The life is the scene's (`LIFE_S.spark`, `src/scenes/level/standin-style.ts`): 9 ticks.
  - PICK (l.37, `turns: 12`): the rays stand at one of twelve turns by the item's id.
  - PICK (in place of the plain spark, not over it): one light at a hit; the rays have a white heart of their own.
  - PICK (l.57, the place): where a plain spark stands, `LOOK.hitLift` of `steel.ts` (l.60) above the hit's place. The spark's item carries no size of the body.
- THE STILLS AND THE SHEET (`smite_proof.py`, the commands whole in its head): `proof/Dusk Knight - The Smite Rays At The Hit On An Elite At Play Size Tick By Tick Beside The Plain Spark And A Crowd Not The Rules Smite Not In Main Yet - 2400x4026.jpg`; `proof/Dusk Knight - The Smite Rays On The Hits On An Elite In The Crowd Tick 11313 With 139 Bodies Wide Not The Rules Smite Not In Main Yet - 1920x1080.png`. The real rules ridden by the dev page's own rider, seed 20261202, the wide window; NOT a committed replay.
- NOT THE RULES' SMITE: MEASURED on that ride, ticks 300 to 11700: no event says smite (the ride with `--want censer` ends at tick 11701 with the Censer and the Lance at rank 2; Smite comes at rank 3). The dev page (`dev.ts`, `smites`, l.413; `--smites big`) lays the rays on the spark of every hit that no guard halved on an elite, a giant, a boss or a part, the bodies a Smite acts on (`src/sim/weapons/frame.ts` l.494, `isBig`): 31 such hits in the view on that ride.
- WHAT A FRESH EYE WOULD FAULT (kinds of `kit/FAULTS.md`; no number):
  - One thing reads as another: the same gold starburst is a chest dropped, a level earned and a revive; a Smite's is told by its place (on an enemy), its size and its nine ticks, not by its shape.
  - Covers what must be read / parts pass through each other: on an elite the hit's place is at his feet, so the rays stand low on him, as the plain spark does; in the first two ticks his white hit flash lies under them and they are a gold star on white.
  - Does not match the approved picture: FX5-3's Holy attack is a ring of rays with motes; this is the tool's smooth starburst.
  - Flicker or pop: not judged, no clip. A Censer of rank 3 pulses on every big body in its round: how often is not seen on a ride.
  - The other three windows: not made.

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the two sheets of `proof/`:

- Does not match the approved pictures: a smooth glossy glow of a program, with none of the brush of FX5-3's rings and motes; no approved picture shows one of these lights, so nothing says they are right but Brandon's eye.
- Two things read as one: on the yellow-green grass the heal's green-gold ring reads yellow, near the level's gold; they are told apart by size, by the level's rays and by the heal's motes, hardly by colour.
- Covers what must be read: a gem and a pickup are taken at the rider, so their glint lies on his body (the scene's stand-in ring lay there too); with many gems a second it would flicker on him. A revive's starburst covers him for the first six tenths of the ring's life.
- Low contrast: the gem's blue glint is a pale teal on the grass and all but lost on the stand-in rider's pale horse; the painted knight is darker (not in this tree).
- Not yet seen in the level: a chest dropped and a revive (neither came in the ride's first 6,660 ticks); they are proved on the dev page alone.
- The other three windows in the level are shown from the wide window's run, drawn larger than the game draws there (said on the sheet); at their own size the lights are proved on the dev page.
- Size against the approved pictures: the knight of FX7-1 is several times larger on the screen than the plan's rider (LR230, open with Brandon); the lights are sized to the rider of the rules.

## The prompt, whole

### `t1_rings.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's holy attack, rings and motes of warm golden light. Image 2 shows the same game at the small size things have in play, with its blue gems lying on the ground. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one wide landscape sheet of exactly 5 separate small light effects in a single level row, evenly spaced, each centred in its own fifth of the sheet with wide empty margins, so that none touches another or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no gems, no coins, no chest, no text, no letters, no numbers, no symbols, no labels, no frames, no lines between the pieces.

All five are seen flat from directly above, like light lying on a floor, with no perspective and no tilt, and each is round or the same in every direction. No red, no crimson, no magenta and no pink anywhere.

From left to right:
1. A small sparkle of pale blue-white light: a bright white heart with four short tapering points, up, down, left and right, and a faint soft blue glow round it. Small: about a third as tall as the sheet.
2. A small sparkle of warm gold-white light: a bright white heart with four short tapering points, up, down, left and right, a faint soft gold glow and four or five tiny gold motes close round it. Small: about a third as tall as the sheet.
3. A round starburst of warm gold light: a bright pale-gold heart with many short straight rays of gold of uneven length pointing outward in every direction, and tiny gold sparks between them. About two thirds as tall as the sheet.
4. A thin perfect ring of soft spring-green and pale gold light, empty and black in its middle, with a faint glow on both sides of its line and a dozen small soft motes of the same light scattered evenly along it. About two thirds as tall as the sheet.
5. A thin perfect ring of bright golden light, empty and black in its middle, with a bright pale core to its line, a soft gold halo outside it and many very short fine rays standing outward all round it. About two thirds as tall as the sheet.
```

## The rev of the rings and the rays (FX 17), Dec 3, 2026, 1:57 PM MT

- RULED by the lead, 1:52 PM MT, on the two sheets: the three rings are inside LR290 (2) to his eye; the Smite's rays stand in place of the plain spark; ONE rev for both, as working pictures with their faults named on the sheets; two frames cut by script from a kept original are no take.
- `cut.py` cuts `heal.png` and `level.png` no more (the two closed rings; they are still measured, for the starburst's share and the dash); `part.json` names five frames: `gem`, `pickup`, `burst`, `spark`, `dash`. MEASURED: the five pieces that stay are byte for byte what they were (sha256 before and after the run).
- `installEffects()` names the painter of the spark of the look `smite` (`src/world/effects/index.ts`), after the guard's; the look is the scene's from its rev 8 (05e31912) on, and on a tree before it the line answers nothing.
- NO TAKE: nothing was generated. Takes of this part: 1 made, 1 kept (`original/t1_rings.png`, generated, `gpt_image_2_6_flare`).
- OWED: the revive's dashes under the bodies (asked of the scene, a second item `reviveFloor`); a ride with a Smite of the rules; the other three windows; a clip.

## The pair of the scene's rev 9: the revive's floor, Reduce Motion (FX 18), Dec 3, 2026

- ORDERED by the lead, 2:35 PM and 2:40 PM MT. No take, no new piece: the frames are those of FX 17.
- `reviveFloor` (the scene's rev 9 dc5147cc lists two `ring` items at `revived`: `reviveFloor` after the weapons' ground shapes, under gems, gold, pickups, chests, the bodies and the knight; `revive` over the knight): the painter of `reviveFloor` lays the dashes and nothing else, the painter of `revive` the burst and the motes and nothing else (`src/world/effects/rings.ts`). Before, the one item over the knight laid both and left out the dashes that would have crossed his picture (`laid`); now a dash stands in every slot, since the floor is under him. `RING_LOOKS` holds `reviveFloor`.
- REDUCE MOTION (`rings.ts`, `REDUCE_MOTION`: the bit of `WorldFlags.reduceMotion`, `src/world/world.ts` l.55, rev 9): with the bit on the ring's item the motes do not rise or travel, the things taken are laid at their whole size from the first tick, the chest's glint does not turn; every light fades by the same ticks. The burst of a level and of a revive never grew or travelled, so it is the same either way. PICK (`game-plan/GAME-PLAN-settings.md` l.91 to l.106 names no weapon light: the rule is the other lights' own, by the lead's point 4). The scene's rev 9 sets the bit on the rider's item only; asked of the scene's builder (2:43 PM MT) to set it on the `ring` items. Until then nothing of the game sets it: the tests hold the painter, and the sheet lays the bit by the dev page (`dev.ts`, `reduceRings`). ANSWERED 3:34 PM MT (STATED by the scene's builder, not measured here): its rev 10 8ba8045e sets the bit on every `ring`, `spark` and `burst` item while the option is on.
- THE SHEETS (`pair_proof.py`; the stills of a never-pushed scratch that holds this branch, the scene's rev 9 and WEAPONS 12): `proof/Dusk Knight - The revive floor dashes under the bodies and the burst over the knight a stand-in ride wide 100 and 400 percent - 2400x1664.jpg` and `proof/Dusk Knight - Reduce Motion and the rise the revive lights off and on a stand-in ride wide 100 and 400 percent - 2400x2070.jpg`. A STAND-IN RIDE, THE LEVEL'S EVENT PAINTED BY THE REVIVE'S PAINTER (`dev.ts`, `reviveAtLevel`: the scene is handed a `revived` event in the place of each `levelEarned`).
- NOT THE CURE OF THIS PART: a hit's spark that stands through the revive prompt and the death moment (the lead's point 5). The spark's painters read `item.t` alone (`steel.ts`, `smite.ts`); the life of the effect is the scene's (`src/scenes/level/model.ts`, by `state.clock.tick`). Said to the scene's builder and to the lead. CURED BY THE SCENE (STATED by its builder, 3:34 PM MT, rev 10 8ba8045e): its own marks age by the gate's ticks, so a spark's `item.t` runs to its end under the revive prompt and the death moment.

## The Smite at brightness 100 and three cures: a sheet, nothing built (Dec 3, 2026, 9:09 PM MT)

The manager's word BUILD-36B by the lead (8:14 PM MT): "the body's white flash over the rays' first ticks, and a gold burst that reads as one more gold spark".

- NO TAKE, NO NEW FRAME, NO NEW PICTURE: every row lays the frame `burst` of this part (cut from `original/t1_rings.png`, generated, `gpt_image_2_6_flare`, sha256 `ccc63d92286e5a51a092d1785d5a29d597fee60b2bbfa6b080359dfbad950e50`). The count of this part stays 1 made, 1 kept.
- THE SHEET (`smite_cure_proof.py`; JPEG of quality 92 by `sheet_file.py`, three files): `proof/Dusk Knight - The Smite at brightness 100 on the named elite and in a crowd as it is and three cures wide 100 and 400 percent a dev page proof not in a rev part 1 of 3 - 2400x4060.jpg`, `part 2 of 3 - 2400x4061.jpg`, `part 3 of 3 - 2400x4061.jpg`. Cuts of approved FX5-4_m1 and FX5-3 stand on it, not repainted.
- THE STILLS: `replays/la1-1-none-seed-0.json`, seed 0, the wide window, ticks 17951 (the Ironclad Captain) and 33861 (an elite Gargoyle Hound in a crowd of 61) and the eight after each. As it is: agent/world-effects 3bb5d366. The cures A, B and C: a scratch tree off it, never pushed. What each cure is, whose file it touches, the pick (C) and what a fresh eye would fault: `work/reports/effects_painter.md`, the section of 9:09 PM MT.

## The Smite's rays as built, FX 21 (the cure C): a proof sheet of the four windows (Dec 3, 2026, 10:26 PM MT)

- NO TAKE, NO NEW FRAME, NO NEW PICTURE: `src/world/effects/smite.ts` lays the kept frame `burst` of this part (cut from `original/t1_rings.png`, generated, `gpt_image_2_6_flare`) squeezed to rays, as paint and as light. The count of this part stays 1 made, 1 kept.
- THE SHEET (`smite_built_proof.py`; JPEG of quality 92 by `sheet_file.py`, three files, each under 3 MB): `proof/Dusk Knight - The Smite rays as built FX 21 a cross laid as paint under its light the four windows beside approved FX5-4 m1 and FX5-3 100 and 400 percent a dev page proof part 1 of 3`, `part 2 of 3`, `part 3 of 3` (each name ends with its own size). Cuts of approved FX5-4_m1 and FX5-3 stand on it, not repainted.
- THE STILLS, made over the landed main 36e6bd11 (T36), every ride ridden as recorded (`rideAs` in each still's facts): the wide window `replays/la1-1-none-seed-0.json`, seed 0, ticks 17951 and 33861; the iPad, the upright phone and the sideways phone each its own judged ride of `judged/` (seed 20261202), one Smite found by `--find 300,46000`; the eight ticks after each. The ticks, the bodies and the three faults a fresh eye names: `work/reports/effects_painter.md`, the section of FX 21.

## The three glints before and now, at game size in a crowd: a sheet before a rev (BUILD-37 13; 12:05 AM MT, Dec 4, 2026)

- NO TAKE, NO NEW PICTURE IN THIS TREE: the sheet's NOW is a scratch tree, never pushed, whose three inked pieces (a chip, a tick, a star) are CUT BY SCRIPT from the kept `original/t1_rings.png` of this part (the lead, Dec 3, 1:52 PM MT: a cut by script of a kept original is not a take). Neither that cut nor the painter's change (`src/world/effects/rings.ts`) is in this tree: THE OLD GLINTS STAY (the manager's word). The count of this part stays 1 made, 1 kept.
- THE SHEET (`glints_crowd_proof.py`, words in `glints_crowd_words.json`; JPEG of quality 92 by `sheet_file.py`, two files, each under 3,000,000 B): `proof/Dusk Knight - The three glints before and now at game size in a crowd a gem a pickup and a chest wide 100 and 300 percent not in a rev part 1 of 2 - 2400x3663.jpg`, `part 2 of 2 - 2400x3663.jpg` (written anew Dec 4, 12:44 AM MT: its first words said the horse covered the chips and the crown; they are laid OVER him).
- THE STILLS: `replays/la1-1-none-seed-0.json`, seed 0, the wide window. A gem taken at tick 491; a pickup at ticks 779 and 16468 (63 bodies in the view); a chest opened at tick 17873 among the deaths that dropped it, and at tick 19968. BEFORE: agent/world-effects 63f674c6 (the glints as main holds them). NOW: the scratch tree.
- PROVED BY THE SCRIPT BEFORE THE SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT): each pair of stills set side by side is of one tick and one place of the knight and DIFFERS about the light (the pixels counted; a pair that does not differ stops the script).
- THE REDRAW AS IT STANDS IN THE SCRATCH TREE (to be built red first only on the lead's word): a gem, three small inked blue chips laid as paint; a pickup, a crown of six gold ticks that opens round an empty middle (another FORM); a chest, an inked starburst that lasts past the sparks of the deaths (AFTER them, my pick), with flecks.
