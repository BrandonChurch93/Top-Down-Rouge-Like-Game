# Recipe: the blight death's own burst, splash and stain, a look (`fx-rot`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). It is A LOOK: one take, mailed to the lead before any keys (the lead's mails of Dec 4, 2026, 7:23, 7:51 and 8:21 AM MT: "The look first, one take, and to me before any sheet of keys"; "the sheet to me on the painted floor at the game's size before anything is cut"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. Nothing is cut from it, it is in no pack and no painter reads it: this folder has no `part.json` and no `pieces/`.

## What it is for

For the rot's burst at a death (BUILD-47 2, the manager's ruling (b); `src/world/effects/mutations.ts`, `rotBurst` and `sporePuff`), which today lays the Blight Curse's strike (`assets-src/fx-curse/`): the sheet of the burst as built faulted it as a small pale splat of the Curse, not a body bursting into rot. The measure of the look is the approved `FX5-6`.

## What is here

- `original/t1_rot.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `proof/Dusk Knight - Look take 1 of the blight death burst splash and stain laid on the built floor at the game size beside FX5-6 nothing cut 100 and 300 percent part 1 of 2 - 2400x2468.jpg` and `part 2 of 2 - 2400x2469.jpg`: the take whole beside the approved `FX5-6`, and the take laid over stills of the built game at the game's size. Made by `assets-src/fx-rot/look_proof.py` (one script for the three looks of Dec 4; what it proves on the stills before it writes a sheet is said in its head); the faults and the pick on the sheet are `assets-src/fx-rot/look_words.json`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 1774x887, RGBA, the ground clear.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX5-6_m1 - Blight death moment 1 of 3 - 1672x941.png` (git blob 4f4059e3); (2) `references/approved/Dusk Knight - Approved - FX5-6_m2 - Blight death moment 2 of 3 - 1671x941.png` (git blob 223afa9c); (3) `references/approved/Dusk Knight - Approved - FX5-6_m3 - Blight death moment 3 of 3 - 1671x941.png` (git blob ede22911); (4) `references/approved/Dusk Knight - Approved - FX5-5 - Blight attack - 1672x941.png` (git blob ee8fc064); (5) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (git blob 4462123b). Nothing rejected was passed in.
- Date: Dec 4, 2026, 8:20 AM MT.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|
| `original/t1_rot.png` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `3f2230492da7efbc11b1c2127664fb521bb5b9af164ace63d30c8b2133355780` | KEPT as the look's one take. Looked at whole at its full size: three pieces side by side on a clear ground: an upright gout of yellow-green slime with dark thorny tendrils and drops; a round splash of acid-green slime with fat outward splashes and bubbles, seen from above; a round dark moss-and-brown stain with a ragged edge and three small twigs. No letter, no number, no body, no ground, no red. |

## What a fresh eye would fault, and the pick (no number until the comparison sets exist)

On the sheet of `proof/`, at the game's size in the wide window and on the upright phone:

WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number until the comparison sets exist). 1. UNREADABLE AT THE GAME'S SIZE: within a box of 31x42 px the burst is a small green shrub; its thorns, drops and bubbles are lost and it reads as a plant, not as a body bursting into slime. 2. DOES NOT MATCH THE APPROVED PICTURE: FX5-6 bursts well past the body with a wide bright pool; held in the body's box (the ruling) the take is smaller than the body it stands on, and the splash is hidden under the burst at +1. 3. LOW CONTRAST: yellow-green on grass; the stain at the plan's most for a ground effect is all but unseen at 100 percent, and only a little clearer at 300. 4. COVERS WHAT MUST BE READ: at +1 the burst covers the dying body's white flash whole. 5. LOST AMONG OTHER EFFECTS on both dark floors: hit sparks, blood and the white bodies beside it. 6. Too fine for its size: many small shapes with a thin outline where the game's bodies have a few large ones with a heavy outline. BESIDE WHAT IS BUILT TODAY it is the greener and the more like slime, but it is no brighter and no larger. MY PICK: NOT YET A LOOK TO CUT. One more take of the burst and the splash as ONE bold piece (three or four fat ropes of slime, a bright heart, a heavy dark outline, no small drops), judged again on this floor; the stain of this take is kept for it. Or, if the manager would rather: let the burst pass the body's box by a share, which is a ruling and not mine.

## The prompt, whole

### `t1_rot.png`

```
Images 1, 2 and 3 are three moments of one approved effect painting from a hand-painted medieval fantasy top-down game: an enemy dying of blight. In image 1 dark thorny vines grip the body and bright acid-green slime splashes at its feet; in image 2 the body melts into ropes of dark green and yellow-green slime over a glowing green pool; in image 3 only a faint dark stain is left on the grass. Image 4 is the approved blight attack of the same game. Image 5 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, a firm dark outline round every shape, crisp bright cores.

Draw one wide landscape sheet of exactly 3 separate effect pieces side by side in one row, each centred in its own third with wide empty margins, so that no piece touches another or the picture's edge. The background is empty and fully transparent everywhere: no ground, no grass, no floor shadow, no body, no creature, no knight, no horse, no weapon, no text, no letters, no numbers, no labels, no frames, no lines between the pieces.

Left piece, the burst that stands where a body dies: seen as the bodies of image 5 are seen, from above and a little from the front. An upright gout of thick blight slime, taller than wide, about four parts tall to three parts wide: a bright yellow-green core, heavy ropes and drips of dark moss-green slime rising and falling over it, two or three short dark thorny tendrils curling out of its top and sides, a few round bubbles. One compact, bold shape with a firm near-black green outline, simple enough to read when the whole piece is drawn only forty pixels tall. There is no body, no face and no creature inside it.

Middle piece, the splash at the dying body's feet: seen flat from directly above, with no perspective and no tilt. A round puddle of bright acid-green slime: a pale yellow-green heart, a thick dark green rim, a crown of short fat splashes thrown outward all round it, and a few round drops beyond them. Round, the same in every direction.

Right piece, the stain left on the ground afterwards: seen flat from directly above, with no perspective and no tilt. An irregular round blotch of dark moss-green and brown-black rot, like a damp stain soaked into earth: a ragged edge, a few smaller darker spots inside it and beside it, one or two tiny dead thorn twigs lying in it. Dull and dark: no glow, no bright colour, no bubbles. As wide as the middle piece.

Colours of the whole sheet: sick yellow-green, acid green, dark moss green, near-black green and a little dull brown. No red, no pink, no purple, no blue, no orange.
```
