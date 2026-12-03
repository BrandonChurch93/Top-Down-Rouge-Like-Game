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
- PICK (`rings.ts`, `RINGS.heal`, `.level`, `.revive`; `game-plan/ENEMIES-behaviours.md` l.629: "keep the space near the rider clear"): the three lights round the rider are rings whose line begins at his edge (1 of `rider_body_radius_L`) and opens away from him: to 2 for a heal, to 2.6 for a level, to 3.5 for a revive (the largest the piece is painted for). Nothing is laid on his body, but at a revive: the starburst at its heart, 6 of his radius across, gone by six tenths of the ring's life.
- PICK (one gold ring for a level and a revive, the starburst for a chest and a revive): five pieces for six looks; a revive is told from a level by its size and its starburst.
- PICK (`cut.py`, `UNIT_PX = 36`, `GLINT_SHARE = 0.5`): the rings keep the pixels they were painted with; the glints are halved, for they are laid at most 1.2 L across.
- PICK (the life): the scene's (`LIFE_S.ring` of its stand-in style); the painter reads the share alone.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_rings.png` | `gem`, `pickup`, `burst`, `heal`, `level` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ccc63d92286e5a51a092d1785d5a29d597fee60b2bbfa6b080359dfbad950e50` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (2048x768): five lights in one row on black: a blue-white glint of four points, a gold-white glint of four points with motes, a gold starburst, a thin green-gold ring with motes, a thin gold ring with short rays. No letter, no number, no symbol, no body, no ground. |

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
