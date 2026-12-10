# Recipe: the fire line's trail (`fx-trail`)

Kept by effects_painter (Q7, FX 14: what the knight's mutations leave on the ground and in the air, `kit/03-METHOD.md` l.103; the lead's yes of Dec 3, 2026, 8:22 AM MT: ONE new take for the fire's trail under the ground cap). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_trail.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the piece and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it; a dark line shut in by flame within 5 px keeps the flame's alpha. The band is MEASURED on the sheet: its white-hot middle is row 383 of 768; the rows whose mean alpha is half of the most or more run from 298 to 458; taken evenly about the middle the band is 170 px wide. The frame is 255 px long (one and a half band widths, out of the sheet's middle) and 340 px high (two band widths: the band is the middle half, the flame tips and sparks lie in the rest). Of the frame's rows the band's are painted 0.808 on the mean, the rows above it 0.119 and below it 0.070.
- `pieces/`: `trail` and `index.json` (the sheet, its sha256, the rows and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frame `trail` with `from`, the tool's untouched file; pack `common` (the mount is the same in every land); `size`: 170 px stand for 1 L; the frame's own `anchor`, the middle of the frame as `cut.py` cut it, [127.5, 170] in pixels of the piece: the white-hot line (the pack trims a frame to its paint, here 340 rows to the 267 that hold any, `pieces/index.json`, `paintedRows`, so the middle of the trimmed frame is not the middle of the band; MEASURED in FX 15, see the correction below); `alpha: asis`. The pack lays 1 L at 98.53 px at the most, so the piece is made smaller, never larger.
- The code that lays the piece: `trailFire` of `src/world/effects/mutations.ts`, named for the look `mutation_fire` of the scene's kind `shape` in `src/world/effects/index.ts` (`mutationLines`, `installEffects`); its tests: `tests/world/effects/mutations.test.ts`. The same file fits the frost line's breath to the Frost Horn's gust (`assets-src/fx-horn/`) and the steel line's pulse to the Iron Bulwark's wave (`assets-src/fx-bulwark/`): no new picture for either.
- The proof: `proof/`, made by `python3 assets-src/fx-trail/level_proof.py` from the stills its head names.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 2048x768, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - MU5-6 - Mutation on the horse Fire step 3 - 1448x1086.png` (git blob c65b7ed1); (2) `references/approved/Dusk Knight - Approved - FX4-4 - Fire attack - 1672x941.png` (blob 25639bca). Nothing rejected was passed in.
- Date: Dec 3, 2026, 8:27 AM MT.

## PICKS

- PICK (`part.json`, `size`; `game-plan/BALANCE-build.md` l.151: Fire 3, Scorched Earth, `mutation_fire_scorched_earth` = (1.00, 3.0, 1.12, 19.11), "Replaces trail width, life, damage and Burn basis"): the band is laid for the widest trail of the plan, 1.00 L. The three widths are the first numbers of three tuples and no single setting holds one, so `part.json` carries the L with this line beside it, and `tests/world/effects/mutations.test.ts` reads the tuple by name and fails if the two part. The code types no width: it reads the half width off the rules' capsule.
- PICK (`mutations.ts`, `TRAIL`; `game-plan/BALANCE-weapons.md` l.1211, `weapon_ground_alpha_max`: "ground effects (Censer smoke, ...) never draw above this opacity anywhere, so a ground danger mark under them reads"): the trail's paint (0.6) and its light (0.4) together are the plan's most for a ground effect, read by name in `index.ts`; the player's brightness can only lower it. A stamp burns whole for the first 0.35 of its life and dies down to 0.3 of itself on its last tick. All four are shares.
- PICK (one length a stamp): the rules lay one capsule from each place of the rear hoof to the next (`src/sim/weapons/mutation.ts` l.295; `game-plan/BALANCE-build.md` l.165: "Connect consecutive valid hoof stamps with one swept capsule so a fast mount leaves no gaps"). One length of the band is laid on each, turned along it and made as long as it is, its band as wide as the capsule: the frame is the pack's own (trimmed), sized by the capsule's width over the part's size (`index.ts`, `trailBandL`: the first number of `mutation_fire_scorched_earth`, by name). Every other stamp is laid end for end, told apart by its last tick over the ticks between two stamps (`mutation_fire_trail_cadence`, the first number, by name), so the same end of the picture meets itself where two stamps join.
- PICK, RULED by the lead on Dec 3, 2026, 9:02 AM MT (FX 15; `game-plan/BALANCE-weapons.md` l.1211: "never draw above this opacity anywhere"): THE STAMPS OF ONE PICTURE ARE CAPPED AS ONE (`mutations.ts`, `trailStretches`). The sink can lay a picture over or added and nothing else, so two lengths that share a place always add up; the cap is held by geometry. The trail remembers the rectangles it has laid in the picture being made (and nothing older: a picture is over when the sink's `now` changes or a stamp comes again). A stamp is cut along its way at every place where its lines across meet a rectangle laid before, and in each stretch it lays only what its own opacity is over the opacities already there: nothing over a length as strong as itself, the rest over embers. So at every place the lengths together are never more than the strongest stamp there alone, and that one is under the cap. Each stretch is the whole length of the picture drawn as short as the stretch is. The stamps come oldest first (the rules' own order), so the older fire keeps its place and the newer is cut.
- PICK (drawn only while the rules list it): a stamp the rules let go hurts no more and is not shown; the scene's short keeping of a gone shape is not used for it.
- PICK (the breath and the pulse, `mutations.ts`, `breathOf` and `pulseOf`): the rules list each for ONE tick (`mutation.ts` l.368 and l.265) and the scene lists a gone shape on for a short time of its own. Their picture's life is counted from the tick they were laid over the ticks of `w_lance_hit_s`, the shortest time a hit of the data lasts and the one the scene's keeping covers (as the Sunder's burst, `weapons.ts`, `lanceOf`). The pulse's front runs from 0.35 of the rules' radius out to it.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_trail.png` | `trail` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `57a7ccdccb373a409b02a105d2b54406a143dbf164d29e72e65bf4b57468395f` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (2048x768) and in two halves at 100 percent: one level band of painted flame from edge to edge, a white-hot line through its middle, tongues of gold and orange to both sides, dark red embers and small sparks at its sides, flat black above and below. No letter, no number, no horse, no hoof, no ground. The danger colour's test of this workspace (`/tmp/danger_check.py`, the share of the painted pixels inside the active danger colour's window) gave 0.000 percent. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the real level LA1.1 at the four windows, crops at 100 percent, the approved MU5-6, MU10-3 and MU5-3 below):

- Low contrast: under the plan's cap for the ground the trail is a quiet warm stain on the grass; at stage 1 it is about 34 px wide at the wide window. MU5-6 shows a bright solid band of fire.
- Colour drifts: the white-hot line through the middle turns pale on green grass at that opacity; it reads as a light seam more than as heat.
- Lies over what it should lie under: the scene lists every weapon's shape over the bodies (`src/scenes/level/model.ts`, its PICK at the listing), so the trail tints a body standing on it; a thing on the ground should lie under the bodies. The order is the scene's.
- CURED in FX 15 (was: passes the cap where two lie on each other). What the cure costs: a notch at a turn. A picture's rectangle is wider than its band (the flame tips), and a stamp lays nothing where its lines across meet an older rectangle as strong as itself; so at a turn the newer stamp begins later across its whole width, and on the outside of the turn nothing lies there. At the dev rider's round (10 degrees a stamp of 1 L, MEASURED) the stretch left out is about 0.06 L, 5 px at the wide window; at a right angle it is the half height of the picture, about 0.35 L at stage 1. Where the knight turns on the spot the newest stamps are short and most of each is left out.
- The older fire wins: where fresh fire crosses embers the fresh stamp is laid weaker there (its own over the embers'), which is right in the sum but the fresh flame's own drawing is fainter at that place.
- Seam: at a sharp turn two stamps meet at an angle and the band shows a notch on the outside of the turn.
- One picture stretched: every stamp is the same length of band made longer or shorter to fit, and it does not flicker.
- Does not match the approved picture's size: the knight of MU5-6 is several times the plan's size (LR230, open with Brandon).
- The breath and the pulse wear a weapon's picture: the frost breath is the Frost Horn's gust and the steel pulse the Iron Bulwark's wave, so a player cannot tell the mount's from the weapon's by the picture alone.
- The pulse was not seen in a ride: no ride of the dev page's rider reaches Steel 3; its still is the scene's own drawing of a shape the dev page showed it (said on the still).

## Correction of FX 14, MEASURED in FX 15

FX 14 (98c7a044) drew every stamp with the frame taken as `cut.py` cut it, 340 rows high, the band half of it. The pack trims a frame to its paint (`pipeline/art/pack.mjs`, `buildPart`: 255x340 to 255x267, `hL` 1.5706 L) and places the anchor of a part that says `centre` on the middle of the trimmed frame. So the band lay about 27 percent wider than the rules' capsule (340 / 267) and its white-hot line 8.5 pixels of the piece off the line of the hooves. The FX 14 proof sheet shows that too-wide band. FX 15 reads the pack's own frame and the part's size, and `part.json` names the anchor; `tests/world/effects/mutations.test.ts` now builds its frame with the pack's own script instead of assuming one. The pixels of `pieces/trail.png` did not change (sha256 6784bafb30cd240a6e4115b6be2be28568c1e4a9f3ef283b2a94e8b39469ac9c), so no sheet and no byte of picture memory changes; the pack's JSON does (the frame's `ay`).

## The weak half (FX 19; the lead's yes of Dec 3, 2026, 4:50 PM MT)

No picture was generated: the frame is cut again by script from the kept original `original/t1_trail.png` (GENERATED, `gpt_image_2_6_flare`; sha256 `57a7ccdccb373a409b02a105d2b54406a143dbf164d29e72e65bf4b57468395f`, bytes untouched). A cut by script is not a take: the count stays 1 made, 1 kept.

- A PICK, not a fault by a plan line (taken by the lead): no line of the plan or the kit says the rider's own trail must be told from the floor; the plan holds it down (`game-plan/BALANCE-weapons.md` l.1211). The reason: a patch hurts over its full width for its whole life (`game-plan/BALANCE-build.md` l.149 to l.151) and the picture is sized to the shape that hurts (`kit/03-METHOD.md` l.110).
- PICK (a), `cut.py`, `GAIN` 2: after the band is measured on the light as painted, the frame's alpha goes to 1 - (1 - alpha) squared; the colour, the band (170 px), the frame (255x340) and its painted rows (28 to 295) are as before. `pieces/index.json` says it: `gain`, and of the band's painted pixels the share under half alpha, as painted 0.1388 (`bandFaintAsPainted`) and as written 0.0526 (`bandFaint`). `pieces/trail.png`: sha256 `91d08bf8efef95af7dc096b0579d37dd43ddc32546815bac682eed7e42b0b0f9` (was `6784bafb30cd240a6e4115b6be2be28568c1e4a9f3ef283b2a94e8b39469ac9c`; MEASURED: `GAIN` 1 writes those old bytes again).
- PICK (b), `src/world/effects/mutations.ts`, `TRAIL.fadeFrom` 0.35 to 0.6 and `TRAIL.endTo` 0.3 to 0.6: a stamp burns whole for six tenths of its life and its embers die down to six tenths of itself.
- MEASURED by `told.py` (the painter's own measure: NOT TOLD where the colour distance from the floor under it is no greater than the floor's own grain there), wide, the stored ride `replays/la1-1-none-seed-3.json`, the share of the trail's pixels NOT TOLD, and the weak half's share of the trail:

| Tree | tick 480 (stage 1 STATED) | tick 10860 (stage 2 STATED) |
|---|---|---|
| before (fca860fd) | 16.1 percent; weak half 32.2 | 20.0 percent; weak half 43.3 |
| (a) alone | 9.5 percent; weak half 21.7 | 14.8 percent; weak half 35.1 |
| (b) alone | 13.8 percent; weak half 27.8 | 15.4 percent; weak half 30.1 |
| both (this rev) | 7.3 percent; weak half 17.4 | 9.8 percent; weak half 19.7 |

- (a) alone carries 75 and 51 percent of the gain in NOT TOLD and 71 and 35 percent of the gain in the weak half: more than a third by each, so (a) stays (the lead's rule of 4:50 PM MT).
- THE CAP HOLDS, MEASURED in all four trees at both ticks: 0.349 the greatest share laid, 0 floor pixels over `weapon_ground_alpha_max`.
- The sheet (made before the rev, of the same two picks and the same frame bytes): `proof/Dusk Knight - The fire trail weak half and its cure before and now on grass and paving wide 100 and 400 percent not in a rev - 2400x4911.jpg` (`weak_proof.py`).
- What a fresh eye would fault, for Brandon's eye: under the cap the trail is a warm stain and not the bright band of the approved picture (MU5-6, "Mutation on the horse Fire step 3"); on paving it reads as stones stained orange; nothing says how long a patch has left; the band's edge is harder and a little wider to the eye; the oldest stamps stay as patches with an edge and a gap.
- UNKNOWN: stage 3 (no ride reaches it); the other three windows; brightness under 1; every floor that is not LA1.1's grass or paving.

## The second cut, `pieces/front.png` (Dec 6, 2026; NO TAKE)

`python3 assets-src/fx-trail/cut_front.py` reads `pieces/trail.png` as `cut.py` wrote it and multiplies its ALPHA by a ramp down the rows: whole from the top to 6 rows under the seam's row, then a half cosine to nothing over 12 rows more (both PICKS of the script, of the picture and none a number of the game). No colour is touched, nothing is scaled, nothing is painted in. What is left is the white-hot seam and ONE side of its flame: the piece of a fire that travels, the Pyre Nova's ring (`src/world/effects/pyre.ts`; the lead's cure (d) of Dec 6, 2026, 1:53 AM MT, "the approved picture's flame leans OUTWARD, the way the ring travels, with its bright seam toward the inner side ... Try it by laying the piece off its middle or by a second piece"). The frame `front` of `part.json` has the same anchor as `trail`, the seam. MEASURED by the script (`pieces/front.json`): paint on rows 28 to 188 of 340, 0.4176 of the frame's height over the seam and 0.0529 under it; the flame's body (the rows on which at least half of the columns hold paint of over a quarter of full alpha) 0.3294 over the seam. FIRST CUT, SET ASIDE on the first stills of the ring: 10 rows and a fade of 24; the roots of the other side's tongues stood under the seam as a red patch on every chord. Held by `tests/world/effects/pyre.test.ts` (the piece's file against the frame the pack makes of it) and by `tests/world/effects/mutations.test.ts` (the part's frames).

## The third cut, the ends and the turns (Dec 10, 2026; NO TAKE)

The lead's order of Dec 10, 2026, 11:13 AM MT, on the fault a fresh eye named on the arsenal's leaves (`assets-src/fx-arsenal/proof/`, the close picture of the Fireball): with a fire starter the trail the horse leaves in the first seconds on Borderland Keep level 1 is two flat patches with straight hard edges and a notch where the way turns. "Soft ends on the first and last stamp of a run, the notch filled, the failing test first; the piece cut from the takes original, no new take."

`python3 assets-src/fx-trail/cut_ends.py` reads `pieces/trail.png` as `cut.py` wrote it and writes eleven pieces and `pieces/ends.json` (what was made, each piece's size, painted rows and columns and sha256). No colour is touched, nothing is scaled, nothing is painted in: every piece is the trail's own px with its ALPHA multiplied by a share, or a crop of them.

- `soft-a`, `soft-b`, `soft-ab`: the whole picture, its alpha falling to nothing toward its right end, its left end, or both, over the END third of its length (85 of 255 px: half the band's 170 px, the round end of the rules' capsule at the picture's own scale; a PICK), by a half cosine along a ROUND end: on a row v off the seam the fall is over 85 * sqrt(1 - (v/V)^2) px, V the painted half height on that side. The end is a half ellipse; no straight cut is left.
- `mend-a`, `mend-b`: what `soft-a` and `soft-b` took off, trail minus soft, px for px a whole number (MEASURED by the script on the files it wrote: soft + mend = trail on every px). A stamp is laid with a soft end before the painter can know that a next stamp will join it; when one does, the mend is laid over the soft end and the two are the whole picture again.
- `side-a`, `side-b`: a square of the picture's middle over the seam (142 px) and under it (125 px): one half of the band alone, for the half of a stamp that is free at a turn.
- `tri-a`, `tri-b`: the same squares cut to a right triangle, its point on the seam at the square's left end: the piece of the inner half a turn leaves bare.
- `fan-a`, `fan-b`: a wedge of the same halves 15 degrees wide (a PICK: drawn narrower, its far edge parts from a round one by under one part in a hundred), its point on the seam: laid side by side, each drawn as wide as its share of the turn, they fill the outer wedge.

Every number above is a PICK of the picture; none is a number of the game. `part.json` names the eleven frames; the pack holds them when the sheets' builder has packed the part (asked of him by one line), and until then the painter lays the trail as before (`src/world/effects/mutations.ts`, `trailFire`: a frame the book does not hold is not asked for).

What a fresh eye would fault, said before any still: a soft end lies INSIDE the last stamp, so the trail's picture ends a third of a stamp short of the place the rules' capsule still hurts a foe (it was half a band short before, where the capsule's round end was never drawn); the pieces of a turn are the band's own px squeezed into small places and may read as smeared at 3 times; under the ground's cap the whole trail stays a warm stain and not the bright band of MU5-6.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## The prompt, whole

### `t1_trail.png`

```
Image 1 is an approved character painting from a hand-painted medieval fantasy top-down game: a mounted knight whose horse leaves a trail of burning ground behind its hooves, a band of fire with a white-hot line at its heart, golden-orange flame tongues along it and dark red embers at its edges. Image 2 is an approved effect painting from the same game: a fire attack, painterly flames in white-hot yellow, gold and deep orange. Match that painted style and those fire colours exactly: painterly brush strokes, crisp small flame shapes, white-hot at the heart, gold and orange around it, dark red embers at the edge.

Draw exactly one effect piece: a single straight band of burning ground, seen flat from directly above like a mark lying on a floor, with no perspective and no tilt. The band runs perfectly horizontally across the whole picture, from the left edge to the right edge, and is cut off cleanly by both edges. It is the same along its whole length: the same width, the same brightness, the same kind of flames everywhere, with no beginning, no end, no head, no tail, no taper and no bulge. It lies in the middle of the picture's height and is about one quarter of the picture's height wide, with a wide empty margin above it and below it.

Along the middle of the band runs a thin, slightly wavy white-hot line. From it many short flame tongues lick outward to both sides, upward and downward in the picture, leaning a little, golden yellow near the line and deep orange at their tips. Between the tongues lie small glowing embers and a few tiny gold sparks. The band's two long sides are ragged with small flame tips and fall off softly to black. The black shows through between the flames, so the band is light and open, not a solid bar.

The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no scorch marks, no smoke, no horse, no hooves, no hoofprints, no knight, no weapon, no enemies, no text, no letters, no numbers, no labels, no frame. No red-pink, no crimson glow, no blue, no green, no purple, no lens flare.
```
