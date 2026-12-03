# Recipe: the Knight's Lance's thrust (`fx-lance`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the other three starters). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/t1_lance.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared), as the Greatsword's cut has it. The upper streak is parted 60 pixels behind the flare's heart: in front `thrust-tip` (painted 191 pixels long, laid 128 long, its height untouched), behind it `thrust-body` (painted 1,277 long, laid 480 long, its height untouched: the code stretches it to the lane). The lower streak is `after` (painted 1,281 long, laid 480 long). Each lies on a 1024 canvas with its foremost point on the middle row at the canvas's middle.
- `pieces/`: `thrust-tip`, `thrust-body`, `after` and `index.json` (the sheet, its sha256, the boxes and lengths the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `thrust-tip`, `thrust-body`, `after`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 87 px stand for `w_lance_lane_width_L` (the band of painted light is 58 px at its body and 82 px at the flare: about two thirds of the lane's width); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `lanceThrust` of `src/world/effects/starters.ts`, joined as `lancePainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/starters.test.ts`. The proof: `proof/Dusk Knight - The Knight's Lance thrust on the lane of the data beside FX7-1 at the game size - 3944x3382.jpg`, made by `node src/world/effects/dev/still.mjs --starters` and `python3 assets-src/fx-lance/starters_proof.py` (one script for the three starters).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1672x941, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:26 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.107 and l.109; `game-plan/BALANCE-weapons.md` l.125, the Lance's lane): the painted streak is one length; the lane of the data is many (`w_lance_jab_length_L`, `w_lance_couch_length_L`, the evolved 12 L). The point keeps its painted shape and the streak behind it is stretched along the lane by code, so the picture is as long as what hits at every rank. The point's foremost paint lies on the foremost point of the rules' capsule (the lane's far end plus its half width; `src/sim/weapons/knight_lance.ts` l.69 to l.76 tests a capsule).
- PICK (`part.json`, size 87 px to `w_lance_lane_width_L`): the light is about two thirds as wide as the lane that hurts. A lance is thin; a streak as wide as the lane read as a beam. So a body at the lane's edge is hit by no paint: stated among the faults.
- PICK (`starters.ts`, `LANCE`): the point starts at 0.35 of the lane and is out by 0.3 of the thrust's life (fast, then standing); from 0.55 of the life the thrust thins to 0.3 of its light while the afterimage shows to 0.7; never dark while the hit is live. Laid twice as the Greatsword's cut is (paint at 0.75, then light, added, at 0.3). Every one a share; no length or time of the game is typed.
- PICK (`cut.py`, `TIP_LEN = 128`): the painted point's fore ray is shortened to two thirds, or the point would be more than a third of the jab's lane.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `starters.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_lance.png` | `thrust-tip`, `thrust-body`, `after` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `e94c3177f90393563979884a9acccc0ac435a7858d44f8e768eed4c0ef5ca574` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1672x941): two straight streaks, one above the other, each alone in its half; white and pale silver only; a spearhead of light with a four-pointed flare on the upper; separate faint lines on the lower; no letter, no number, no shaft, no ground. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, FX7-1 beside it scaled to the wide window's width, one figure and the same part of FX7-1 at 400 percent):

- Does not match the approved picture: FX7-1's lance point is a warm white-orange burst on a red lance held by the knight; this is a cool white streak with no lance in it. The lance itself is the rider's painter's.
- The picture is narrower than what hurts: about two thirds of the lane's width (the PICK above); a body grazed at the lane's edge is struck by no paint.
- Stretch shows on the long lanes: at the evolved 12 L the streak's brush lines are pulled into long even stripes.
- Covers what must be read: a Boar Raider under the white point is whitened for the thrust's life; its outline still shows.
- The first key is a short white wedge at the rider, part under his body's disc on the proof.
- Not yet seen in the level: the scene lists no item for a weapon's shape, so the proof is a page of this folder's own on a flat ground, the rider a dark disc.

## The prompt, whole

### `t1_lance.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a silver-white slash with a crisp white-hot leading edge, translucent pale silver streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: the mounted knight's lance point glows white-hot where it strikes. Match that painted style exactly: painterly brush strokes, dark outlines on solid things, white and pale silver-grey steel light only.

Draw one wide landscape sheet of exactly 2 separate effect pieces, one above the other, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no knight, no horse, no lance shaft, no weapon, no enemies, no orange sparks, no dust, no text, no letters, no numbers, no labels, no frames, no line between the halves.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt, and both are perfectly straight and horizontal, pointing to the right, about five times as long as they are tall.

Upper piece, a lance thrust made of light: a long straight narrow streak of white steel light flying to the right. Its right end is a sharp white-hot point shaped like a slim spearhead, with a small four-pointed white flare on the very tip. Behind the point the streak is a straight even band of translucent pale silver lines that all run exactly left to right, brightest along the middle line, thinning and fading to nothing at the left end. No curve anywhere. No orange, no blue, no gold, no red.

Lower piece, the afterimage of the same thrust a moment later: the same length and place, but faint: only four or five separate fine straight silver-grey lines with gaps between them and a few tiny white glints near the right end; no bright point, no flare.

Each piece glows against the black and its light falls off softly to pure black.
```
