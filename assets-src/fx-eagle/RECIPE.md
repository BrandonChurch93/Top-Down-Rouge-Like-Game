# Recipe: the Storm Eagles' bird in its dive, and the pale edge of both storm birds (`fx-eagle`)

Kept by effects_painter (Q7), for O2234, the Storm Falcons rev 2 (the lead's ruling of Dec 9, 2026, 6:30 AM MT, 4: "the Eagles own picture and lightning: YES, your two takes (a diving eagle, a violet lightning), as rev 2 of the Storm Falcons"). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture `original/t1_eagle_dive.png` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_eagle_dive.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `original/Rouge lite Game - Round 3 WE5 Icons - Clean - 1672x941.png`: a byte copy (sha256 `872faaa51d83d533905656b752b9327c7c859e60ea23e13f59f505592babe9b0`) of the file of the same name of `assets-src/fx-falcon/original/` and `assets-src/items/original/`: the packer wants the file a frame was made `from` inside the frame's own part, and the falcon's edge is made from the falcon's outline. NO TAKE; its own row of `ASSETS.md` stands.
- `cut.py`: makes the three pieces and paints nothing of the bird. Its head says each step. The eagle is trimmed to its paint, not scaled, not repainted; the faint glow that touches the tool's upper edge (17 px on the first row, none of them solid) is thinned over 16 rows.
- `pieces/dive.png` (1215x1214): the eagle. MEASURED by the cut (`pieces/index.json`): the middle of its solid paint [656.6, 578.5], its farthest solid paint 742.9 px from it, the beak at [1200.5, 987.4], `ownRad` 0.64471 (the way the picture's bird flies: the painter turns it by this).
- `pieces/rim.png`, `pieces/falcon-rim.png`: THE EDGE, MADE BY CODE, NO TAKE: A SOFT LIGHT of ONE colour about the bird's solid outline, whole nowhere (the lead's pick of Dec 9, 2026, 8:56 AM MT, from the leaf of rev 3, `assets-src/fx-falcon/proof/`: "THE SOFT LIGHT, on both birds, as you tried it"; the band of rev 2 is set aside and is made only by `cut.py --band`, into `out/work/`, for that leaf): at its most on the outline, falling to nothing outward (the eagle's own; the falcon's, read from `assets-src/fx-falcon/pieces/dive.png` as it stands and scaled by the two parts' sizes, 1.762457). The colour is measured, not typed: the middle colour of the brightest paint of the storm's own crackle: `0xd697ff` of the Eagles' own strike (`assets-src/fx-eaglebolt/pieces/strike.png`), `0x7fd7ff` of the Thunder Bell's (`assets-src/fx-bell/pieces/strike.png`).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's alone): the frames `dive`, `rim`, `falcon-rim`; pack `common`; `size`: 595.27 px stand for `w_falcons_strike_radius_L`, the same setting as the falcon's part, so one scale lays the bird and its edge.
- The code that lays them: `stormFalcon` of `src/world/effects/falcons.ts`; its tests: `tests/world/effects/falcons.test.ts`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "transparent"` were asked; the tool gave 1254x1254, RGBA.
- Passed in, in this order (copies were handed to the tool and are not kept twice; each is in the repository under the path named): (1) `assets-src/fx-falcon/pieces/dive.png` (sha256 `bcbbacada68831a32dca4bd9a15ce848cdb2cd1f336cf59627826e62195e6dda`), the falcon as the game flies it, for the pose, the angle, the outline and the painted style; (2) `assets-src/items/original/Rouge lite Game - Round 4 WE-EV10-1 - Clean - 1254x1254.png` (sha256 `2154869cea80b29758df181175dfbcabcbad190f60759c02c7f5f9c10673ba94`), the evolved card's own picture of the Storm Eagles (the item `evolved_storm_eagles` of `assets-src/items/recipe.json`), for the bird. Nothing rejected was passed in.
- Date: Dec 9, 2026, 7:08 AM MT (the clock read before the call, 7:09 AM after it).

## PICKS

- PICK (`cut.py`, `WIDER = 1.3`; `game-plan/GAME-PLAN-catalogue.md` l.191, the Storm Eagles): the eagle's farthest solid paint stands 1.3 times the circle that hits, where the falcon's stands inside it: a larger bird than the falcon, and one that is read at the game's size (my fault 5 of rev 1: the bird is small).
- PICK (`cut.py`, `PEAK = 0.85`, `REACH = 0.19`, `UNDER = 0.03`; the first a share of whole, the others shares of the part's radius; the lead's ruling of Dec 9, 2026, 7:56 AM MT, "no solid band, the fall-off begun at the outline", and his pick of 8:56 AM): the light is at its most ON the outline, 0.85 of whole, and falls to nothing over 0.19 of the radius outside it by the square of what is left of the way (as far as the band of rev 2 reached: 0.07 whole and 0.12 soft); it lies 0.03 under the outline so that no gap shows. MEASURED on the two pieces by `tests/world/effects/falcons.test.ts`: no pixel whole; the most 213 of 255 on both (the first pixel off the outline has already begun to fall); 0.10 (the eagle's) and 0.08 (the falcon's) of the edge's pixels lie within a tenth of that most, where the band of rev 2 held 0.41 and 0.38.
- PICK (`cut.py`, `BRIGHT = 250`): the crackle's paint that counts as its brightest, for the edge's colour.
- PICK (`cut.py`, `TOP = 16`): the rows over which the glow cut by the tool's upper edge thins.

## Takes: 1 made, 1 kept

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_eagle_dive.png` | `dive` (and the outline of `rim`) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `54038ce6d72f8b58d50b60943fedf4ffbbb5f8d639a04aaa3962cdc23ea571e2` | KEPT. First take. Looked at whole at its full size: one eagle stooping to the lower right, seen as the falcon is, both wings swept up and back, talons forward, a white head and a golden beak, a thick dark outline, thin violet-white lightning along both wings and streaming from their tips. No letter, no number, no ground, no second bird, no red. The glow of one wing tip's lightning touches the upper edge (17 px, faint). The narrow rim of light the prompt asked for is not on it: the edge is made by code. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`; the sheet of the game is `assets-src/fx-falcon/proof/` (rev 2) and its list is in the report.

- Does not match the approved picture: the evolved card (WE-EV10-1) shows the eagle from the front, wings spread; this is the same bird from the side, in a dive. No picture Brandon has approved shows it so.
- One thing reads as another: at the game's size the lightning on the wings is a few bright pixels; the bird is told from the falcon by its size, its white head and its violet edge more than by its lightning.
- The edge is one flat colour and a soft light: on the palest paving the falcon's is faint (seen on the leaf of rev 3). ACCEPTED by the lead (Dec 9, 2026, 8:56 AM MT): in the red and green colour set the falcon's light is near the pale line of a danger mark in hue; they differ by form, so it stands.

## The prompt, whole

### `t1_eagle_dive.png`

```
Image 1 is a spectral storm falcon from a hand-painted medieval fantasy top-down game, in a steep dive toward the lower right: wings swept up and back, talons reaching forward, beak leading at the lower right, a thick dark outline. Image 2 is the same game's storm eagle, seen from the front: dark violet-grey feathers with pale silver tips, a white head, a golden beak and talons, and violet-white lightning crackling along its wings.

Draw ONE bird and nothing else: the storm eagle of image 2 in the diving pose of image 1. It dives toward the lower right, seen from the same side and at the same angle as the falcon of image 1: both wings swept up and back behind it, its talons reaching forward under it, its white head and golden beak leading at the lower right. It is clearly an eagle, bigger and heavier than the falcon: a broad chest, a large white head, broad wings with long finger feathers. Thin violet-white lightning crackles along the trailing edges of both wings and streams a short way behind them, and a narrow rim of pale blue-violet light edges the whole bird.

Match the painted style of image 1 exactly: painterly brush strokes, rich saturated colour, the same thick dark outline around the whole bird and the same level of detail. The bird fills most of the square picture, whole, with a clear empty margin on every side: no feather, no lightning and no talon touches the picture's edge.

Transparent background and nothing else: no ground, no sky, no clouds, no shadow, no prey, no rider, no other bird, no frame, no text, no letters, no numbers, no symbols. Colours: dark violet-grey, silver-white, violet, and gold for the beak and talons only. No red, no crimson, no pink, no orange, no green.
```
