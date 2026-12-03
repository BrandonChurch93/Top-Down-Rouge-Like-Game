# Recipe: the fire line's trail (`fx-trail`)

Kept by effects_painter (Q7, FX 14: what the knight's mutations leave on the ground and in the air, `kit/03-METHOD.md` l.103; the lead's yes of Dec 3, 2026, 8:22 AM MT: ONE new take for the fire's trail under the ground cap). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/t1_trail.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the piece and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it; a dark line shut in by flame within 5 px keeps the flame's alpha. The band is MEASURED on the sheet: its white-hot middle is row 383 of 768; the rows whose mean alpha is half of the most or more run from 298 to 458; taken evenly about the middle the band is 170 px wide. The frame is 255 px long (one and a half band widths, out of the sheet's middle) and 340 px high (two band widths: the band is the middle half, the flame tips and sparks lie in the rest). Of the frame's rows the band's are painted 0.808 on the mean, the rows above it 0.119 and below it 0.070.
- `pieces/`: `trail` and `index.json` (the sheet, its sha256, the rows and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frame `trail` with `from`, the tool's untouched file; pack `common` (the mount is the same in every land); `size`: 170 px stand for 1 L; `anchor` the frame's middle; `alpha: asis`. The pack lays 1 L at 98.53 px at the most, so the piece is made smaller, never larger.
- The code that lays the piece: `trailFire` of `src/world/effects/mutations.ts`, named for the look `mutation_fire` of the scene's kind `shape` in `src/world/effects/index.ts` (`mutationLines`, `installEffects`); its tests: `tests/world/effects/mutations.test.ts`. The same file fits the frost line's breath to the Frost Horn's gust (`assets-src/fx-horn/`) and the steel line's pulse to the Iron Bulwark's wave (`assets-src/fx-bulwark/`): no new picture for either.
- The proof: `proof/`, made by `python3 assets-src/fx-trail/level_proof.py` from the stills its head names.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 2048x768, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - MU5-6 - Mutation on the horse Fire step 3 - 1448x1086.png` (git blob c65b7ed1); (2) `references/approved/Dusk Knight - Approved - FX4-4 - Fire attack - 1672x941.png` (blob 25639bca). Nothing rejected was passed in.
- Date: Dec 3, 2026, 8:27 AM MT.

## PICKS

- PICK (`part.json`, `size`; `game-plan/BALANCE-build.md` l.151: Fire 3, Scorched Earth, `mutation_fire_scorched_earth` = (1.00, 3.0, 1.12, 19.11), "Replaces trail width, life, damage and Burn basis"): the band is laid for the widest trail of the plan, 1.00 L. The three widths are the first numbers of three tuples and no single setting holds one, so `part.json` carries the L with this line beside it, and `tests/world/effects/mutations.test.ts` reads the tuple by name and fails if the two part. The code types no width: it reads the half width off the rules' capsule.
- PICK (`mutations.ts`, `TRAIL`; `game-plan/BALANCE-weapons.md` l.1211, `weapon_ground_alpha_max`: "ground effects (Censer smoke, ...) never draw above this opacity anywhere, so a ground danger mark under them reads"): the trail's paint (0.6) and its light (0.4) together are the plan's most for a ground effect, read by name in `index.ts`; the player's brightness can only lower it. A stamp burns whole for the first 0.35 of its life and dies down to 0.3 of itself on its last tick. All five are shares.
- PICK (one length a stamp): the rules lay one capsule from each place of the rear hoof to the next (`src/sim/weapons/mutation.ts` l.295; `game-plan/BALANCE-build.md` l.165: "Connect consecutive valid hoof stamps with one swept capsule so a fast mount leaves no gaps"). One length of the band is laid on each, turned along it and made as long as it is, its band as wide as the capsule. Every other stamp is laid end for end, told apart by its last tick over the ticks between two stamps (`mutation_fire_trail_cadence`, the first number, by name), so the same end of the picture meets itself where two stamps join.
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
- Passes the cap where two lie on each other: at a joint's corner and where the knight crosses his own trail two stamps overlap, and the two together can reach 1 - (1 - cap) squared.
- Seam: at a sharp turn two stamps meet at an angle and the band shows a notch on the outside of the turn.
- One picture stretched: every stamp is the same length of band made longer or shorter to fit, and it does not flicker.
- Does not match the approved picture's size: the knight of MU5-6 is several times the plan's size (LR230, open with Brandon).
- The breath and the pulse wear a weapon's picture: the frost breath is the Frost Horn's gust and the steel pulse the Iron Bulwark's wave, so a player cannot tell the mount's from the weapon's by the picture alone.
- The pulse was not seen in a ride: no ride of the dev page's rider reaches Steel 3; its still is the scene's own drawing of a shape the dev page showed it (said on the still).

## The prompt, whole

### `t1_trail.png`

```
Image 1 is an approved character painting from a hand-painted medieval fantasy top-down game: a mounted knight whose horse leaves a trail of burning ground behind its hooves, a band of fire with a white-hot line at its heart, golden-orange flame tongues along it and dark red embers at its edges. Image 2 is an approved effect painting from the same game: a fire attack, painterly flames in white-hot yellow, gold and deep orange. Match that painted style and those fire colours exactly: painterly brush strokes, crisp small flame shapes, white-hot at the heart, gold and orange around it, dark red embers at the edge.

Draw exactly one effect piece: a single straight band of burning ground, seen flat from directly above like a mark lying on a floor, with no perspective and no tilt. The band runs perfectly horizontally across the whole picture, from the left edge to the right edge, and is cut off cleanly by both edges. It is the same along its whole length: the same width, the same brightness, the same kind of flames everywhere, with no beginning, no end, no head, no tail, no taper and no bulge. It lies in the middle of the picture's height and is about one quarter of the picture's height wide, with a wide empty margin above it and below it.

Along the middle of the band runs a thin, slightly wavy white-hot line. From it many short flame tongues lick outward to both sides, upward and downward in the picture, leaning a little, golden yellow near the line and deep orange at their tips. Between the tongues lie small glowing embers and a few tiny gold sparks. The band's two long sides are ragged with small flame tips and fall off softly to black. The black shows through between the flames, so the band is light and open, not a solid bar.

The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no scorch marks, no smoke, no horse, no hooves, no hoofprints, no knight, no weapon, no enemies, no text, no letters, no numbers, no labels, no frame. No red-pink, no crimson glow, no blue, no green, no purple, no lens flare.
```
