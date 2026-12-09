# Recipe: the Iron Bulwark's wave (`fx-bulwark`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_bulwark.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The ring's rim is MEASURED along the level and the upright through the middle of its painted box (the brightest column of each outer quarter, the brightest row of each): 504.5 px wide by 478.5 px tall as painted. It is laid round: shrunk so that the rim is 400 px from the middle both ways.
- `pieces/`: `wave` and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `wave`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 400 px stand for `w_bulwark_radius_L_evolved` (the wave's radius: the rim); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `bulwarkWave` of `src/world/effects/open.ts`, joined as `bulwarkPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Iron Bulwark wave on the circle of the data beside FX4-1 and FX7-1 at the game size - 4440x4562.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "opaque"` were asked; the tool gave 1254x1254, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `BULWARK`; `game-plan/BALANCE-weapons.md` l.133: the wave grows from its start to its radius; `src/sim/weapons/iron_bulwark.ts` l.55 to l.60): the rules grow the wave's front tick by tick, so the painter grows nothing: the rim lies on the front the item gives. Whole until 0.55 of the wave's life, then thinning to 0.2. Paint at 0.7, light at 0.45.
- PICK (the ring is laid round): the painted ring was 5 percent wider than tall; a wave that hurts on a circle is drawn on a circle.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_bulwark.png` | `wave` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `9a51ae0ab61f40690b45de17ae666a83d67c488a91d32330b682ec9fac9edcab` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1254x1254): one ring of white and pale steel light, its rim crisp, short streaks pointing inward, the middle empty and black. No letter, no number, no shield, no knight, no ground. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX4-1 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Does not match an approved picture: no approved picture shows a shield's wave; the ring is made in the colours of FX4-1's steel attack.
- Covers what must be read: a Boar Raider on the rim is whitened while the rim passes it.
- The smallest wave (the first ticks) is a small white ring round the rider's disc, its streaks pressed together.
- The ring is one picture scaled: its rim is thinner in the small wave and thicker in the wide one; it does not turn.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX4-1 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## The prompt, whole

### `t1_bulwark.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack: a silver-white slash with a crisp white-hot leading edge, translucent pale silver streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one square picture of exactly 1 effect piece, centred, with an empty margin on every side so that it does not touch the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no shield.

The piece is seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: the shock wave of an iron shield, one perfect circle ring going outward. Its outer rim is a crisp white-hot line, an exact even circle all the way round. Just inside the rim is a band of translucent silver-white steel light, about a seventh of the ring's radius wide, made of short fine streaks that all point straight toward the centre, fading inward to nothing. A few tiny white glints sit on the rim. The whole middle of the ring is empty and black. The ring is the same all the way round, with no gap, no start and no end.

Only white and pale silver-grey steel light. No orange, no blue, no gold, no red. The ring glows against the black and its light falls off softly to pure black.
```
