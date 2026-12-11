# Recipe: the Thunder Bell's bolt and strike (`fx-bell`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_bell.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The sheet is parted at its widest clear gap into the bolt and the strike. The strike's radius is MEASURED as the largest circle about the middle of its box still painted to half of its round (215 px on the sheet) and the strike is shrunk so that it is 72 px. The bolt is shrunk to 420 px tall and set with its striking point (the middle of the paint of its lowest 8 rows) on the canvas's middle. The painted bolt runs off the sheet's upper edge, so the alpha of its upper 90 rows is thinned evenly to nothing; no colour is changed.
- `pieces/`: `bolt`, `strike` and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `bolt`, `strike`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 72 px stand for `w_bell_strike_radius_L` (the strike's radius); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `bellBolt` of `src/world/effects/open.ts`, joined as `bellPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Thunder Bell bolt and strike on the circle of the data beside FX5-1 and FX7-1 at the game size - 4640x4301.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1774x887, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX5-1 - Storm attack - 1672x941.png` (git blob 20a55b2f); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `BELL`; `game-plan/BALANCE-weapons.md` l.135, the Thunder Bell's row; `src/sim/weapons/thunder_bell.ts`): the bolt stands upright on the screen with its foot on the place it lands (a bolt from the sky seen from above, as FX5-1 shows it); whole until 0.3 of the strike's life, gone at 0.55; from 0.2 it is laid mirrored, so the one piece flickers as two. The strike grows from 0.7 to 1.1 of its radius and thins from 0.4 to nothing. Paint at 0.75, light at 0.6.
- PICK (`cut.py`, `BOLT = 420`): the bolt is about six of the strike's radii tall (about 2 L): tall enough to read as from the sky, short enough to stay near its body.
- PICK (`cut.py`, `TOP = 90`): the top of the bolt thins to nothing over its upper fifth, since the painting is cut by the sheet's edge.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.
- PICK CHANGED, Dec 10, 2026, 3:18 PM MT (the keeper's row O2743, "the Thunder Bell's strike reads as a hit spark, not a bolt from above"; `open.ts`, `BELL.boltUntil`, `BELL.boltGone`; `game-plan/BALANCE-weapons.md` l.1197, the bolts' live span; `tests/world/effects/bell-reads.test.ts`, red first): the bolt stands whole until 0.6 of the strike's life and is gone at 0.95 (were 0.3 and 0.55). The rules list a strike for the ticks of `w_bell_hit_s` and the scene says 0 on the first and 1 on the last: under the old shares the bolt stood whole on two of them, thinner on a third, and the later half showed the strike on the ground alone. Now it stands whole on four, thinner on the fifth; on the last nothing of the Bell is drawn, as before (the strike's own thinning to nothing, not cured). The Storm Eagles' lightning keeps the old two shares as its own (`falcons.ts`, `FALCONS.boltUntil`, `boltGone`): its look does not move. NO TAKE, no piece changed, the pack untouched. A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.
- The leaf of that change, of the game: `python3 assets-src/fx-bell/bell_reads_sheet.py stills bell/before --as <the commit before>` with that commit's two painters laid into the tree and taken out again, `... stills bell/after --as <the commit after>`, then `... sheet --before bell/before --after bell/after --main <main> --faults "<what a fresh eye would fault>"` (`--look` first: a leaf into scratch, to be looked at). One peal of the dev page's own first ride with the Bell as the starter, tick by tick; the script's head says what it proves before it writes; the record is `proof/bell-reads-game-wide.measures.json`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_bell.png` | `bolt`, `strike` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `d9a361f3e930e3110c3ea0b23f9aea9ec13d69855ad39ffcac4d0200e1c20c5e` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1774x887): two pieces side by side: an upright forked bolt of white lightning with blue edges, its striking point at the bottom; a round burst of blue-white sparks seen from above. No letter, no number, no bell, no cloud, no ground. The bolt runs off the upper edge of the sheet. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX5-1 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Covers what must be read: the bolt's foot and the strike hide the Boar Raider they land on for the bolt's life; a bolt that lands below the knight on the screen stands over the knight.
- The evolved weapon's chain from body to body has no piece: it is not painted (stated in the mail as not done).
- As it thins over the grass the white of the bolt turns pale yellow-green for a moment.
- Three bolts at once are one picture three times, two of them mirrored from the flip on; they are read as alike.
- Does not match the approved picture: FX5-1's lightning forks across the field from the lance with scorched ground; this one falls from above on each body and leaves no mark.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX5-1 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## The prompt, whole

### `t1_bell.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's storm attack: jagged blue-white lightning bolts that strike down from above, each ending in a round crackling burst of electric blue sparks on the ground. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one wide landscape sheet of exactly 2 separate effect pieces side by side, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no bell, no clouds.

Left piece, one lightning bolt: a single jagged bolt that runs straight down from the top of its half to a sharp point at the bottom, about four times as tall as it is wide: a white-hot core with an electric blue glow, three or four sharp zigzags, and two or three short thin side forks. It stands upright; its lowest point is its striking point.

Right piece, the strike where a bolt lands, seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: a perfectly round burst: a white-hot heart, a ring of electric blue light, and many short thin crackling arcs of lightning running outward from the centre in every direction, with tiny white sparks at their ends. Round, the same in every direction.

Only storm colours: white, electric blue, pale violet-blue. No orange, no yellow, no green, no red. Each piece glows against the black and its light falls off softly to pure black.
```
