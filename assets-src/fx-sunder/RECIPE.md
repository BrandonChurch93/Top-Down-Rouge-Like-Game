# Recipe: the Sunderlance's burst (`fx-sunder`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, sections 1.4 and 3.2: the starters; the evolved Lance is one of the four evolved forms a first run reached, section 1.4). Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_sunder.png`: the picture as the picture tool handed it, bytes untouched (`cmp` against the tool's output; sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the piece and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared), as the Greatsword's cut has it. The burst's rim is measured: the ellipse with the most light on it, sought about the white-hot heart (found: half axes 343.8 and 334.8 pixels, 0.951 of it lit); the painted rim, a little out of round, is laid round at 330 pixels (shrunk both ways, never grown); the rim's middle lies on the middle of a 1024 canvas. The flame tongues reach 369 pixels from the middle.
- `pieces/burst.png` and `pieces/index.json` (the sheet, its sha256, what the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frame `burst` with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 330 px stand for `w_lance_burst_radius_L_evolved` (the rim is the circle that hurts); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the piece: `sunderBurst` of `src/world/effects/starters.ts`, joined as `sunderPainter(book)` in `src/world/effects/index.ts` (`sunderLifeTicks()` beside it); its tests: `tests/world/effects/starters.test.ts`. The proof: `proof/Dusk Knight - The Sunderlance burst on the circle of the data beside FX7-1 at the game size - 3796x2353.jpg`, made by `node src/world/effects/dev/still.mjs --starters` and `python3 assets-src/fx-lance/starters_proof.py` (one script for the starters).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "opaque"` were asked; the tool gave 1254x1254, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png`; (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png`. The same two as the Lance's thrust (`assets-src/fx-lance/RECIPE.md`). Nothing rejected was passed in.
- Date: Dec 3, 2026, 6:30 AM MT.

## PICKS

- PICK (`game-plan/BALANCE-weapons.md` l.219: the evolved couched thrust "ends in a light burst of 1.2 L radius"; `src/sim/weapons/knight_lance.ts` l.90 to l.99; `kit/03-METHOD.md` l.107 and l.109): one painted key, sized to the circle of the data (`w_lance_burst_radius_L_evolved`, read by name; the item's radius over it), thrown open and faded by code. Its colours are those of the Lance's thrust (take 2 of `fx-lance`: white-hot, gold, amber), so that the burst reads as the end of that thrust.
- PICK (`starters.ts`, `SUNDER`): the rim is at 0.5 of the circle on the first tick and on it by 0.45 of the life, and never past it; from 0.3 of the life the light goes out by the square of what is left, gone on the last tick. Laid twice (paint at 0.7, then light, added, at 0.45). Every one a share; no length or time of the game is typed.
- PICK (`index.ts`, `sunderLifeTicks`; the same line of the plan and `w_lance_hit_s`): the rules lay the burst's circle for one tick, which no eye sees; the burst is shown for the time a thrust hurts (`w_lance_hit_s`, read by name), counted from the tick the circle was laid. The scene lists a shape gone from the rules for a short time of its own after (`src/contracts/world.ts`, kind shape, R24), which is what lets the burst be seen at all; the fit of `weapons.ts` (FX 7, held until SCENE 18 and WEAPONS 4 are on main) gives the painter its share of that life.
- PICK (`cut.py`, `RIM = 330`): under the painted rim both ways, so the piece is shrunk and never grown.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_sunder.png` | `burst` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `e7e84017108e5d76131963755c81ef40888604558721e81c1b0737ec29171bde` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1254x1254) and in two cuts at 100 percent: one round burst alone on flat black; a white-hot heart; straight rays and short flame tongues all round, warm white, gold, amber and orange; a thin gold rim, a little broken, closing it; the black shows between the rays; small gold sparks; no letter, no number, no lance, no ground, no red. `research/round6/tools/danger_check.py` (the copy in the scratch folder): 0 of 435,318 pixels in the danger window. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's circle at the wide window's pixels a L, FX7-1 beside it scaled to the wide window's width, one figure and the same part of FX7-1 at 400 percent):

- Reads as another thing: a saturated orange wheel of flame; beside the Fireball's blast it may be taken for fire and not for a Steel lance's burst (the same fault as the thrust's, take 2 of `fx-lance`). FX7-1's point is whiter and far smaller.
- Covers what must be read: a Boar Raider in the burst is under its white heart and its rays for the first half of its life; one on the rim keeps its outline.
- Does not match the approved picture: no approved picture shows this burst; FX7-1 shows the lance's point only. The thin, even rim is a drawn circle where the approved effects have none.
- Even spokes: the rays are regular as a wheel; a brush would break them.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a whole line away and not drawn; the burst is not yet named for a row of the seam (FX 7).
- NOT DONE: inside an enemy danger mark the burst must hold its light down (`game-plan/BALANCE-weapons.md` l.1208, "Sunderlance line and burst"; `effect_in_mark_alpha`): asked of the lead for `kit/REQUESTS.md` on Dec 3, 2026, 6:28 AM MT.

## The prompt, whole

### `t1_sunder.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a slash of light with a crisp white-hot leading edge, translucent streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: where the mounted knight's lance point strikes there is a warm burst, a white-hot heart with golden-orange flame and small gold sparks. Match that painted style and that warm burst exactly: painterly brush strokes, white-hot at the heart, warm gold and orange around it.

Draw exactly one effect piece, alone in the middle of a square picture, with a wide empty margin on every side so that it does not touch the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no knight, no horse, no lance, no weapon, no enemies, no dust, no smoke, no text, no letters, no numbers, no labels, no frame.

The piece is a round burst of warm light where a lance of light has struck, seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: a perfect circle, the same in every direction. At its centre a small white-hot heart. From the heart many straight rays and short golden-orange flame tongues shoot outward evenly all the way round, like the spokes of a wheel, warm white near the heart, pale gold further out, amber-orange at their ends. All the rays end on one clean circular rim: a thin bright ring of pale gold light, a little broken, that closes the burst. Between the rays the black shows through, so the burst is light and open, not a solid disc. A few tiny gold sparks just inside the rim. No red, no crimson, no pink, no blue, no green, no silver-grey, no star with long points, no lens flare streak across the picture.

The piece glows against the black and its light falls off softly to pure black just outside the rim.
```
