# Recipe: the Fireball's ball and blast (`fx-fireball`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_fireball.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The sheet is parted at its two widest clear gaps into the ball, the blast and the dying ring (`embers`). The blast's radius is MEASURED as the largest circle about the middle of its box still painted to half of its round (227 px on the sheet) and the blast and the ring are shrunk so that it is 200 px; the ball is shrunk by the same share times 0.45 (laid 195x78 px) and set with the middle of its round head on the canvas's middle. The dark between two flames within 5 px stays dark paint.
- `pieces/`: `ball`, `blast`, `embers` and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `ball`, `blast`, `embers`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 200 px stand for `w_fireball_radius_L_evolved` (the blast's radius; the flame's tongues reach past it, the body of the flame lies on it); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `fireballFlight` and `fireballBlast` of `src/world/effects/open.ts`, joined as `fireballFlightPainter(book)` and `fireballBlastPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Fireball ball and blast on the circle of the data beside FX4-4 and FX7-1 at the game size - 4013x4015.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1774x887, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-4 - Fire attack - 1672x941.png` (git blob 25639bca); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `FIREBALL`; `game-plan/BALANCE-weapons.md` l.128, the Fireball's row; `src/sim/weapons/fireball.ts` l.22 to l.28): the blast is 0.45 of its radius on the first tick and whole at 0.3 of its life, thins from 0.4 to nothing, and the dying ring shows from 0.3, is strongest at 0.65 and drifts out by 0.08 of the radius. Laid as paint at 0.6 (a body under it still shows) and as light, added, at 0.4. Every blast is turned by its own place, so the evolved weapon's five do not show one picture five times the same way up.
- PICK (the ball): it is drawn above its place on the ground by a half sine of the lob, at most half the blast's radius; it points the way it flies. The lob's time is the rules' (`w_fireball_lob_s`); the painter reads only the share.
- PICK (`cut.py`, `BALL_SHARE = 0.45`): at the blast's share the painted ball with its tail was two L long, longer than the knight; at 0.45 it is about 1.3 L.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_fireball.png` | `ball`, `blast`, `embers` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `24646145a09966bb9c9f479f359b5d1a902407813587f94e45df10d2e840661c` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1774x887): three pieces side by side with clear black between them: a ball of fire pointing right with a tail of flame; a round blast with a white-yellow heart and orange-red tongues; a hollow ring of dying red flame. No letter, no number, no ground, no knight, no body. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX4-4 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Covers what must be read: at its fullest the blast's white-yellow heart hides a Boar Raider under it for about a third of its life; the paint is see-through at 0.6 and the outline shows faintly.
- Reaches past what hurts: the flame's tongues and sparks reach about a fifth of the radius past the circle of the rules.
- Does not match the approved picture: FX4-4's blast is a tall bloom of flame with black smoke and scorched ground seen from the side; this one is a round burst seen from above with no smoke and no scorch. FX4-4's ball flies from the lance; here it is a ball alone.
- The evolved weapon's five blasts lie over one another as one bright mass; the five are not read apart.
- The ball has no shadow on the ground, so its height over the ground is read only from its rise.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX4-4 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## The prompt, whole

### `t1_fireball.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's fire attack: a fireball with a white-yellow core and an orange flame tail, and its blast, a burst of orange and yellow fire with a white-hot heart and deep red tongues at its rim. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one wide landscape sheet of exactly 3 separate effect pieces side by side, each centred in its own third with wide empty margins, so that none touches another or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no smoke column.

All three are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt.

Left piece, the fireball in flight: a small round ball of fire flying to the right, its head at the right a white-yellow core wrapped in orange flame, with a short tapering tail of orange and red flame streaming straight back to the left, about twice as long as the ball is wide. Exactly horizontal.

Middle piece, the blast at its fullest: a perfectly round burst of fire as wide as most of its third: a white-hot heart, a body of yellow and orange flame with tongues that all point straight outward from the centre like the rays of a sun, and a ragged rim of deep red flame tips and flying orange sparks. Round, the same in every direction, with no direction of its own.

Right piece, the same blast as it dies: the same size and roundness, but hollow: a broken ring of thin dark-orange and red flame wisps and scattered small embers, the middle empty and black.

Only fire colours: white, yellow, orange, red. No blue, no green, no grey smoke. Each piece glows against the black and its light falls off softly to pure black.
```
