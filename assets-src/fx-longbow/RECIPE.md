# Recipe: the Longbow's arrow (`fx-longbow`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the other three starters). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_arrow.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the piece and paints nothing. It clears the haze of alpha under 12, shrinks the arrow (painted 1,942 px long) to 480 px long and to twice that share across, and sets it on a 1024 canvas with the root of its steel head, on the shaft's line, on the canvas's middle (found by the script: the foremost column where the paint is as thin as the shaft; 54 px behind the point).
- `pieces/`: `arrow` and `index.json` (the sheet, its sha256, the boxes and lengths the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `arrow`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 60 px stand for `w_longbow_arrow_radius_L`: the arrow is 8 radii long, its head's root on the disc's middle; `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `arrowFlight` of `src/world/effects/starters.ts`, joined as `arrowPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/starters.test.ts`. The proof: `proof/Dusk Knight - The Longbow arrow in flight on the disc of the data beside FX7-1 at the game size - 3720x3392.jpg`, made by `node src/world/effects/dev/still.mjs --starters` and `python3 assets-src/fx-lance/starters_proof.py` (one script for the three starters).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 2172x724, RGBA, the ground clear.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:26 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.107 and l.109): one painted key, turned to the way it flies (from where it was a tick before to where it is). The disc that hurts is the data's (`w_longbow_arrow_radius_L`); the arrow is 8 of its radii long (`part.json`), about one and three quarters of a Boar Raider's drawn length, with the root of its head on the disc's middle.
- PICK (`cut.py`, `THICK = 2.0`): the arrow is laid twice as thick as painted. Painted true its shaft is under 2 pixels wide at the wide window and is lost on the grass (seen on the dev page at 1.0 and at 1.5).
- PICK (`starters.ts`, `arrowFlight`): no trail. A faint copy of the arrow behind it, and then the arrow stretched backward from its head, both showed a second set of feathers (seen at 400 percent). A trail would be a piece of its own.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `starters.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_arrow.png` | `arrow` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `dcecb5671b498b0edf8c4efcaa88d9f26e2ad29b1e71f05f3eba5590a432def9` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (2172x724): one arrow, alone, straight and level, pointing right, on a clear ground; pale wood, a steel leaf head, grey-white feathers, a dark binding, a dark outline; no letter, no number, no bow, no hand, no red. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, FX7-1 beside it scaled to the wide window's width, one figure and the same part of FX7-1 at 400 percent):

- Does not match the approved picture's weight: FX7-1's bolt in flight is thick, with broad fletchings and a streak behind it; this arrow is slim and has no trail (the bolt's colour is the danger's and is rightly not the arrow's).
- Hard to see at the game's size: a thin pale line with a small bright head on grass, though laid twice as thick as painted.
- Laid thicker than painted, the head and the feathers are broader than a true arrow's at 400 percent.
- No shadow under it and no lift above the ground: it lies flat on the field.
- Not yet seen in the level: the scene lists no item for a weapon's shape, so the proof is a page of this folder's own on a flat ground, the rider a dark disc.

## The prompt, whole

### `t1_arrow.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a silver-white slash with a crisp white-hot leading edge, translucent pale silver streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: the mounted knight's lance point glows white-hot where it strikes. Match that painted style exactly: painterly brush strokes, dark outlines on solid things, white and pale silver-grey steel light only.

Draw one wide landscape sprite of exactly 1 thing, centred, with wide empty margins on every side. Fully transparent background. No ground, no grass, no bow, no bowstring, no knight, no hand, no enemies, no glow, no trail, no speed lines, no sparks, no cast shadow, no text, no letters, no numbers, no labels, no frames.

The thing: one war arrow in flight seen from directly above, lying exactly horizontal and pointing to the right, about six times as long as it is wide at its feathers. A slim straight shaft of pale ash wood; at the right end a narrow leaf-shaped head of bright forged steel with a pale highlight along one edge; at the left end three short fletchings of grey-white goose feather, trimmed straight, with a dark binding of thread in front of them and a small nock at the very end. A dark outline round the whole arrow, painted in the same chunky brush strokes as the weapons in image 2. No red, no crimson, no gold, no blue.
```
