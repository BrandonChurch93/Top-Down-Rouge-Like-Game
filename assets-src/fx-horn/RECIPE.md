# Recipe: the Frost Horn's gust (`fx-horn`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_horn.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The sheet is parted at its widest clear gap into the gust and the dying gust. Each fan's point, length and angle are MEASURED (the gust: 787 px long, 70 degrees; the dying gust: 778 px, 61 degrees). For every angle the data names (60, 80; `w_horn_angle_deg`, `w_horn_angle_deg_evolved`, read from `src/data/settings.json`, never typed) each fan is laid again turned about its point: every pixel keeps its distance from the point and its angle from the middle line is multiplied by the data's angle over the painted one, so the frost fills the cone of the rules and no more. The length is laid 440 px long, the point on the canvas's middle.
- `pieces/`: `gust-60`, `after-60`, `gust-80`, `after-80` and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `gust-60`, `after-60`, `gust-80`, `after-80`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 440 px stand for `w_horn_length_L_evolved` (the cone's length); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `hornGust` of `src/world/effects/open.ts`, joined as `hornPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Frost Horn gust on the cone of the data beside FX4-6 and FX7-1 at the game size - 4104x3803.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1774x887, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-6 - Frost attack - 1672x941.png` (git blob 040fc7f6); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `HORN`; `game-plan/BALANCE-weapons.md` l.131, the Frost Horn's row; `src/sim/weapons/frost_horn.ts`): the gust is half the cone's length on the first tick and whole at 0.3 of its life (it grows about its point, so it stays inside the cone); from 0.5 it thins to 0.15 while the dying gust shows to 0.75. Paint at 0.42 and light at 0.28 (changed Dec 3, 2026, 6:03 AM MT from 0.6 and 0.35, under which a body in the fan was hardly seen; approved FX4-6 shows its bodies whole).
- PICK (the painter picks the pair of the nearest angle of the data and makes it wider or narrower by what is left): the two angles of the data lie exactly on their pieces; an angle between them (a card that widens the cone, if one comes) is still filled.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_horn.png` | `gust-60`, `after-60`, `gust-80`, `after-80` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `21ccbb6322f5c0efb67c0b9de922a6eee9452d6b779955899f0321511c635685` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1774x887): two fans side by side, each with its point at the left and its arc at the right: a full gust of pale blue-white frost with shards of ice; a thinner dying gust. No letter, no number, no ground, no knight, no horn. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX4-6 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Covers what must be read: a Boar Raider inside the gust is tinted pale blue and its outline thins for the gust's life.
- Does not match the approved picture: FX4-6's frost (the approved frost attack) has its own shapes of ice on the ground; this fan is light and shards in the air and leaves no ice on the ground.
- The fan's far edge is a ragged line of shards, a little inside the arc of the rules in places and on it in others.
- At the point the fan is a thin white line under the rider's disc: the horn it comes from is the rider's painter's.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX4-6 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## A second cut of the same kept picture, NO TAKE: the frost of the Frostfire Maelstrom's ice ring (Dec 9, 2026, 8:05 PM MT)

- `cut_front.py` (its head says each step; it reads the gust of `original/t1_horn.png`, sha256 `21ccbb6322f5c0efb67c0b9de922a6eee9452d6b779955899f0321511c635685`, as `cut.py` reads and measures it): the far part of the gust, from 0.6 of the fan's measured length to its farthest paint, over the middle 0.8 of its measured angle, laid out straight (a row one circle about the fan's point, a column one ray from it) and cut into its two halves. Every pixel keeps its distance from the point; no colour is repainted and nothing is painted in. On each half the alpha alone is multiplied by a ramp up from the foot (48 rows) and in from each end (28 columns).
- `pieces/front-a.png` (216x190, sha256 `ff1293ba533b2614cfbc7370ad647ffbfbbd11eb738aa97a0bd6259752930b16`) and `pieces/front-b.png` (216x190, sha256 `4cb1552e6d100207fe2910c5822e777a5aea854e72747e36f4bf030635a18096`): the two halves of a band of 430x190. `pieces/front.json`: what the cut measured (the rows that hold paint, how far over the foot the frost is a body in BOTH halves: from 0.0947 to 0.8947 of the frame's height, the foot's row).
- `part.json`: the frames `front-a` and `front-b`, the anchor on the foot's row at the middle, at the part's own size (440 px stand for `w_horn_length_L_evolved`). Packed by /root/sheets_builder alone; until then the pack holds neither and the look waits.
- The code that lays them: `iceRing` of `src/world/effects/maelstrom.ts` (many short chords round the knight, the foot toward him); its tests: `tests/world/effects/maelstrom.test.ts`. The sheet of the game's own stills: `assets-src/fx-maelstrom/`.
- Make it again: `python3 assets-src/fx-horn/cut_front.py` (Python 3 with numpy, Pillow), then the pack.

## The same two halves a third time, NO TAKE: the shards of the Frostfire Maelstrom's shatter (O2489; Dec 9, 2026, 10:04 PM MT)

- No new piece and no new frame: `iceShatter` of `src/world/effects/maelstrom.ts` lays `front-a` and `front-b` as twelve narrow chords round the foe's place, the foot toward the foe, flying apart and going out with the share of life the scene's item says (the item: the scene builder's head 3d5c50d3, `src/scenes/level/kinds.ts`, MAELSTROM_SHATTER; on no tree of mine yet). Its lengths are shares of `status_icon_L`, read by name. Its tests: `tests/world/effects/shatter.test.ts`.
- `shatter_laid.mjs`: hands the painter the item as the scene says it at seven shares of its life and writes down every picture it lays (`proof/shatter-laid.json`). `shatter_look.py`: draws those of the pieces here, at 64.9 and 128.6 px a L (the computer's and the upright phone's of my earlier stills of the level), on a dark and a pale flat colour of the script, the last row the first three times as large; it breaks unless every picture is one of the two halves, none is drawn larger than its file, each share's paint differs from the one before, and the paint's middle stands at the item's place (`proof/shatter-look.measures.json`).
- NOT A STILL OF THE GAME: no floor, no body under it, no moving picture. The game's page comes with the weapon looks once the scene's head is on main.
- Make it again: `node assets-src/fx-horn/shatter_laid.mjs --out assets-src/fx-horn/proof/shatter-laid.json`, then `python3 assets-src/fx-horn/shatter_look.py --laid assets-src/fx-horn/proof/shatter-laid.json --out <look.png>`.
- A fresh eye would fault (kit/FAULTS.md's kinds): one thing reads as another (a wreath of frost that opens, a small ring, more than shards of broken ice: no single shard is told at the computer's size); flat (the first share is near white at its middle); empty or unfinished (not seen over a body, on a floor or moving).

## The prompt, whole

### `t1_horn.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's frost attack: a burst of pale blue-white ice crystals and freezing wind, sharp glassy shards with white edges and a cold cyan mist. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one wide landscape sheet of exactly 2 separate effect pieces side by side, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no horn.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt, and both have the same shape: a fan, like a slice of a round pie one sixth of the whole (60 degrees wide). The fan's sharp point is at the left, on the middle line of its half; its two straight sides open evenly up and down toward the right; its far end at the right is an even round arc. The fan is as long as it can be in its half.

Left piece, the gust of a frost horn at its fullest: the fan is filled with freezing wind: many fine pale blue-white streaks that all run straight outward from the point, a cold cyan mist between them, small sharp ice crystals carried along, growing larger toward the far arc, and along the far arc a bright jagged front of white-edged ice shards pointing outward. Brightest along the far arc, faint and narrow near the point.

Right piece, the same gust as it dies: the same fan, but thin: a few faint pale blue streaks, a scatter of small ice crystals and white frost flecks, most of them near the far arc; no bright front.

Only frost colours: white, pale blue, cyan. No orange, no yellow, no green, no purple. Each piece glows against the black and its light falls off softly to pure black.
```
