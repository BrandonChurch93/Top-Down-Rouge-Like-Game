# Recipe: the Storm Eagles' own lightning, a bolt and its strike (`fx-eaglebolt`)

Kept by effects_painter (Q7), for O2234, the Storm Falcons rev 2 (the lead's ruling of Dec 9, 2026, 6:30 AM MT, 4: "the Eagles own picture and lightning: YES, your two takes (a diving eagle, a violet lightning)"). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_eagle_bolt.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing, by the Thunder Bell's own functions (`assets-src/fx-bell/cut.py`, read from that file, not copied): alpha from the painted light, the colour divided by it; the sheet parted at its widest clear gap. The strike is kept at its own pixels; its radius is MEASURED as the largest circle about the middle of its box still painted to half of its round: 219 px, and that is the part's size. The bolt is shrunk (0.406497) so that it is 1.6 of those radii tall; its anchor is its striking point, the middle of the paint in its lowest rows; the painted bolt runs off the sheet's upper edge, so the alpha of its upper fifth (70 rows) thins to nothing.
- `pieces/`: `bolt.png` (165x350), `strike.png` (719x625) and `index.json` (the boxes, the sizes, and the lightning's own colour `0x7a17ff`, the middle colour of the strike's solid light, which the eagle's trace is laid in).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's alone): the frames `bolt`, `strike`; pack `common`; `size`: 219 px stand for `w_falcons_bolt_radius_L_evolved` (the lightning's own radius, `game-plan/BALANCE-weapons.md` l.780).
- The code that lays the pieces: `stormFalcon` of `src/world/effects/falcons.ts`; its tests: `tests/world/effects/falcons.test.ts`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1774x887, RGB, the black ground opaque.
- Passed in, in this order (copies were handed to the tool and are not kept twice; each is in the repository under the path named): (1) `assets-src/fx-bell/original/t1_bell.png` (sha256 `d9a361f3e930e3110c3ea0b23f9aea9ec13d69855ad39ffcac4d0200e1c20c5e`), the Thunder Bell's kept take, for the lay of the sheet and the painted style; (2) `assets-src/items/original/Rouge lite Game - Round 4 WE-EV10-1 - Clean - 1254x1254.png` (sha256 `2154869cea80b29758df181175dfbcabcbad190f60759c02c7f5f9c10673ba94`), the evolved card's own picture of the Storm Eagles, for the colour of their lightning. Nothing rejected was passed in.
- Date: Dec 9, 2026, 7:08 AM MT (the clock read before the call, 7:09 AM after it).

## PICKS

- PICK (`cut.py`, `BOLT = 1.6`): the bolt is 1.6 of the lightning's radii tall: about as tall as rev 1 stood the Thunder Bell's bolt for the Eagles.
- The Thunder Bell's own, kept: the circle that hurts lies where half of the round is still light (`LEVEL`); the bolt's upper fifth thins (`TOP`).

## Takes: 1 made, 1 kept

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_eagle_bolt.png` | `bolt`, `strike` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `b304add62d5910a36ca4b9afb6f95f6bfba7ffd4a0fdc49ed2eb5a1b0327c1c2` | KEPT. First take. Looked at whole at its full size: two pieces side by side on flat black: an upright bolt of white lightning with a violet glow, more forked than the Thunder Bell's, its striking point at the bottom; a round burst of violet-white forking arcs seen from above. No letter, no number, no bird, no cloud, no ground. MEASURED on the sheet: of its lit pixels one is more red than blue and one more green than red: no blue-cyan and no red in it. The bolt runs off the upper edge of the sheet. |

## What a fresh eye would fault (no number until the comparison sets exist)

- One thing reads as another: a bolt and a round burst are the Thunder Bell's shapes in another colour; told apart by the violet and by the bolt's forks.
- Flat or plastic material: the strike's arcs are painted on a violet haze that reads as a stain where it is laid as paint over a pale floor.
- Four Eagles lay one picture four times in a volley.

## The prompt, whole

### `t1_eagle_bolt.png`

```
Image 1 is an approved effect sheet from a hand-painted medieval fantasy top-down game: on flat black, a jagged blue-white lightning bolt that strikes down from above, and beside it the round crackling burst where a bolt lands, seen flat from directly above. Image 2 is the same game's storm eagle, wreathed in violet-white lightning: it shows the colour of the eagles' own lightning.

Draw one wide landscape sheet laid out exactly as image 1: exactly 2 separate effect pieces side by side, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. Paint them in the same painted style as image 1 (painterly, crisp bright cores, soft falloff), but as the eagles' lightning of image 2: VIOLET, not blue. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no bird, no eagle, no feathers, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no clouds.

Left piece, one lightning bolt: a single jagged bolt that runs straight down from the top of its half to a sharp point at the bottom, about four times as tall as it is wide: a white-hot core with a rich violet glow, four or five sharp zigzags, and three or four thin side forks that branch off like twigs. It stands upright; its lowest point is its striking point. Its shape is clearly different from the bolt of image 1: more forked, more ragged.

Right piece, the strike where the bolt lands, seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: a perfectly round burst: a white-hot heart, a ring of violet light, and many thin crackling arcs of violet-white lightning running outward from the centre in every direction, some of them forking, with tiny white sparks at their ends. Round, the same in every direction.

Only storm-violet colours: white, bright violet, deep purple, pale lilac. No blue, no cyan, no red, no crimson, no pink, no magenta, no orange, no yellow, no green. Each piece glows against the black and its light falls off softly to pure black.
```
