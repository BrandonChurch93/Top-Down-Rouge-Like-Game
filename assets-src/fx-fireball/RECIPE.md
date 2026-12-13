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

## The blast within a tenth of its circle, and the ring thinning to nothing (Dec 11, 2026, 5:01 PM MT; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

- THE LEAD'S WORD (Dec 10, 2026, 10:17 PM MT, fx92): "THE FIREBALLS OWN BLAST at 1.40 times its circle: the same line holds for it as for the burst, within a tenth before the piece is called finished, a failing test first, and it comes after the shots word"; and: "no look that moves is listed for a round on stills alone; a strip of every step in motion, or a film, goes with the head".
- CURE 1, the reach (`src/world/effects/open.ts`; RED e42a2ef9, GREEN 28005c90): the two pictures' own facts are named once (`FIREBALL_PAINT_REACH`, `FIREBALL_RING_REACH`: how far each shows paint a player still sees, in its circle's radius, MEASURED on the packer's frames and held to them by the test) and `FIREBALL_ENDS_AT` (PICK, a share: the farthest seen paint ends a twentieth inside the circle, the burst's own reason). Both pictures are laid whole and smaller; nothing is cut. Wildfire Volley's burst reads the same two facts (`hatchets.ts`). The Comet Flail's fireballs are laid by the same painter and move with it.
- CURE 2, the end, found on the first strip (RED 71719b78, `tests/world/effects/fireball-end.test.ts`; GREEN 5fbc2897): on the ticks the scene keeps the circle after the rules let it go (R94: `endAt`, `keptUntil`) the ring stood at one strength and was gone in one step. Now it stands at its whole size and is laid at the square of the kept time left, the kept ticks counted with one more. PICK: the square, so that the most goes first and the last step is the smallest.
- THE TOOL: `src/world/effects/dev/still.mjs --keeplooks fireball` (09279ede): the shapes of the looks named are written beside each still of `--keys`, so a sheet reads the rules' own circle as the scene lists it.
- THE STILLS, three pages of one ride, one job at a time, the free disk read every 3 seconds by the job's own loop (least 2,910 MB): `node src/world/effects/dev/still.mjs --starter fireball --windows wide --packed public/assets --out out/work/fb/<page> --bare --keeplooks fireball --keys 828:x@40+41+...+61` (the casts by `--starter fireball --shapes 600,1800`: one every 96 ticks from tick 60; the cast of tick 828 lands well inside the window; the cast of 348 ran off its lower edge on the kept ticks and the script refused it). AFTER: the head (d197a55e). BEFORE: a LOCAL TRIAL, never pushed (`trial-fb-before`, 06f4af1c: the three lines of `fireballBlast` that size the pictures as they stood, and no thinning). NONE: a LOCAL TRIAL, never pushed (`trial-fb-none`, e4520e57: the blast lays nothing). A HEAD.json beside each set. 22 stills a page of about 5.4 MB: removed when the leaf was made.
- THE SHEET: `python3 assets-src/fx-fireball/blast_sheet.py --before fb/before --after fb/after --none fb/none --main <sha> [--look] --faults "..."`; its head says the seven things it proves before a leaf is written.
- MEASURED by the script on the stills (`proof/fireball-blast-wide-d197a55e.measures.json`): by git BEFORE and NONE differ from AFTER under src/ in `src/world/effects/open.ts` alone; tick for tick the knight, the bodies and the circle are equal on the three pages; the blast is drawn from tick 870 to 887 (12 ticks of the rules by `w_fireball_hit_s` and `sim_step_hz`, 6 kept by the scene's SHAPE_KEPT_S); the two stills before and the two after are EQUAL PIXEL FOR PIXEL to NONE on both pages; BEFORE and AFTER are NOT equal on any tick between. THE REACH (the farthest pixel a channel of which stands 9 of 255 or more from the twin, over the circle's radius of 128 px): BEFORE 1.40, AFTER 0.95 (0.951 on tick 884). THE PLACE: the middle of the paint's box at most -2.3, +1.5 px off the circle's place BEFORE and -1.9, -1.3 px AFTER on the ticks the blast hurts (0 wanted; the pictures are turned by the place's own turn and their soft edge is not even). THE SIZE: the paint's box at most 335 px BEFORE and 228 px AFTER; the pack's frames are 324x327 and 289x306 px. THE END: BEFORE 0.14 of the strongest paint on each of the six kept ticks, then gone; AFTER 0.12, 0.08, 0.05, 0.03, 0.01, 0.00, and from the strongest tick (875) no step takes more than 0.23 of the strongest and the last is the smallest.
- NOT ON THE LEAF: the cap of Area (no ride of the dev page reaches it); the test holds the reach on the packer's frames on every rank's radius, the evolved one and each at the cap. STATED by arithmetic, not measured: at the evolved radius and the cap of Area the flame is laid about 1.2 times its file in the computer's window (before the cure about 1.8 times). The four windows: the computer's alone.
- THE LEAF: `proof/Dusk Knight - The Fireballs blast within a tenth of the circle that hurts and its ring thinning to nothing, every tick, before and after, level 1, the computer, the pages of 06f4af1c and d197a55e - main c8fa7029 - 4614x2495.jpg` (2,822,326 B).
- WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), on the leaf: the fire reads as a smaller blast than before, its bright middle about two thirds of the circle that hurts, and a body at the circle's rim is hurt where only thin flame or the ring is seen (the price of the line ruled: the farthest SEEN paint ends at the circle, not the strong paint); on the first two ticks a small ball in a large circle; motion UNKNOWN on stills (one picture at one turn, grown and thinned). Not mine, on both pages: the white of a hit body under the fire, the hit's number and the deaths' spray over the flame, grey dust at the feet of the dying.

## The blast where it lands on the knight, every tick, both forms (Dec 11, 2026, 9:57 PM MT; no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

- THE ROW: O2651 (the pair `fireball`, `circle` of the scene's `SHAPES_UNDER_THE_KNIGHT`, src/scenes/level/kinds.ts; the lead's sc167 of Dec 10, 2026, 4:45 AM MT). The look sample's list asks the picture of it; by fx92 it is a strip of every tick.
- THE RIDE (scratch, not stored): `node assets-src/fx-falcon/falcon_ride.mjs --weapon fireball --look fireball --every --name fireball --level LA1.1 --window wide --kept --dangers --until 60000 --out out/work/lines/rides`. `--every` writes a lean line on the steps where the look lays nothing, so the scan tells where the knight stood on every step.
- THE PICK: `python3 assets-src/fx-fireball/over_knight.py pick <scan> --form base|evolved --out out/work/lines/<name>/moments.json`: the blast that lands nearest the knight among those that fit, by the script.
- THE STILLS, four sets of one ride, one job at a time, the free disk read by the job's own loop: the game; `--muteshapes fireball`; `--hiderider`; both. Each by `node src/world/effects/dev/still.mjs --replay <ride> --windows wide --tick <first tick less one> --more <the strip's ticks>` into `out/work/lines/<name>/game|nofire|norider|neither`. The still of `--tick` is a throwaway: the page lays `--hiderider` from the second still on.
- THE SHEET: `python3 assets-src/fx-fireball/over_knight.py sheet --dir lines/<name> --main <sha> [--look] [--of N --leaf K] --faults "..."`. It stops unless: the stills are of one head with no change under src/; each still stands at the share 0 of its tick; the knight's picture is found on every tick; on every hurting tick the game's still differs from both twins; no two cuts side by side are equal. Each still is read by the width of its own view (the camera may draw nearer from tick to tick).
- THE LEAVES: `proof/Dusk Knight - The Fireballs blast where it lands on the knight, the form evolved|base, every tick from ..., leaf K of 2, ...jpg` and `proof/e-fireball-over-the-knight-<form>-wide-<sha8>-leaf-K-of-2.measures.json`.
- MEASURED: the knight is drawn whole over the blast on every tick of both strips; the figures stand in work/reports/effects_painter.md, the entry of this time.
