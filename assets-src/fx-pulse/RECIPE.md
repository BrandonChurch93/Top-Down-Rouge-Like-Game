# Recipe: the steel line's pulse, a look (`fx-pulse`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). It is A LOOK: one take, mailed to the lead before any keys (the lead's mails of Dec 4, 2026, 7:23, 7:51 and 8:21 AM MT: "The look first, one take, and to me before any sheet of keys"; "the sheet to me on the painted floor at the game's size before anything is cut"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. Nothing is cut from it, it is in no pack and no painter reads it: this folder has no `part.json` and no `pieces/`.

## What it is for

For the steel line's pulse (`src/world/effects/mutations.ts`, `pulseOf`; Ironclad's radius, `game-plan/BALANCE-build.md` l.148), which today is drawn with the Bulwark's wave (`assets-src/fx-bulwark/`). The measure of the look is the approved `FX4-1`.

## What is here

- `original/t1_pulse.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `proof/Dusk Knight - Look take 1 of the steel pulse laid on the built floor at the game size beside FX4-1 nothing cut 100 and 200 percent - 2400x3570.jpg`: the take whole beside the approved `FX4-1`, and the take laid over stills of the built game at the game's size. Made by `assets-src/fx-rot/look_proof.py` (one script for the three looks of Dec 4; what it proves on the stills before it writes a sheet is said in its head); the faults and the pick on the sheet are `assets-src/fx-rot/look_words.json`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "opaque"` were asked; the tool gave 1254x1254, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (git blob 4462123b). Nothing rejected was passed in.
- Date: Dec 4, 2026, 8:21 AM MT.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|
| `original/t1_pulse.png` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `499a18d7befb0ea648c5aa9142d9ba9d93dd6209edc4996fed5e03a57b4d9afa` | KEPT as the look's one take. Looked at whole at its full size: one ring of blue-white steel light on black, made of sweeping streaks, with small gold-white sparks and a few steel chips thrown outward all round; its middle empty. No letter, no number, no body, no ground, no red. MEASURED by `assets-src/fx-rot/look_proof.py`: its brightest round lies 440 px from its middle across and 404 px up and down (8 percent out of round); its sparks reach 568 px. |

## What a fresh eye would fault, and the pick (no number until the comparison sets exist)

On the sheet of `proof/`, at the game's size in the wide window and on the upright phone:

WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number until the comparison sets exist). 1. A CLOSED BRIGHT LOOP ON THE FLOOR: a closed loop and glow on the floor are danger's alone (game-plan/LEAD-RULINGS.md l.377); it is a wave that runs out and is gone in the short time a shape of one tick is shown, not a mark that lies, but a still of it reads as a ring on the ground. 2. PASSES THE RULES' REACH: the sparks fly 35 px (wide) and 53 px (upright) beyond the radius the rules push in; a body out there is not pushed. 3. DOES NOT MATCH THE APPROVED PICTURE in one thing: FX4-1 is a one-sided sweep of crescent arcs with warm sparks where it strikes; the take is an even ring, cool blue-white, nearer the frost's colour than polished steel. 4. CONFUSION: pale blue rings stand on the floor already (the freeze's mark about a body). 5. 8 percent out of round as painted (made round here by the script). 6. Covers the bodies that stand on the radius for its moment. MY PICK: THE LOOK HOLDS as a wave, with two mends at the cut, by script and with no new take: the sparks beyond the brightest round left out (or the ring scaled so that they end on the radius), and the ring broken into three or four crescents with gaps, turning as it runs out, so that it is never a closed loop. If the manager wants it warmer (steel and gold, less blue), that is one more take.

## The prompt, whole

### `t1_pulse.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack: sweeping arcs of bright white-silver light like the flash of a polished blade, with golden-white sparks and small steel chips flying where it strikes. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one square picture that holds exactly one effect piece: a ring-shaped shock wave of steel light, seen flat from directly above like a mark lying on a floor, with no perspective and no tilt. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no shield, no enemies, no creatures, no text, no letters, no numbers, no labels, no frame.

The piece is one perfectly round ring, centred in the picture, with wide empty black margins round it so that nothing touches the picture's edge. Its middle is empty black: a knight will stand there. The ring's band is thin, about a seventh of the ring's radius.

The band is made of crisp white-silver crescent streaks that sweep round the circle one after another, all the same way round, like the blade arcs of image 1 bent into a ring: a hot white hard edge on the outside of the band, cool blue-grey glints trailing off toward the inside. Just beyond the outside of the ring, all the way round, small golden-white sparks and a few tiny chips of steel are thrown straight outward. The ring is the same all the way round, with no gap and no brighter side.

Colours: white, silver, cool blue-grey, and a little warm gold-white in the sparks. No red, no pink, no purple, no green.
```
