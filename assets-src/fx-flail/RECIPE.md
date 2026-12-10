# Recipe: the Spiked Flail's ball and chain (`fx-flail`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the other three starters). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t1_flail.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. It clears the haze of alpha under 12, parts the sheet at its widest clear gap, sets the ball on a 1024 canvas by the middle of its painted box, and the chain, shrunk to half its painted size (painted a third as thick as the ball, a cable), by the middle of its box. `pieces/index.json` holds the ball's two radii MEASURED on the paint: 247.5 px to the spikes' points, 181 px of the iron round alone.
- `pieces/`: `ball`, `chain` and `index.json` (the sheet, its sha256, the boxes and lengths the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `ball`, `chain`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 214 px stand for `w_flail_ball_radius_L`: the middle between the iron round (181 px) and the spikes' points (247.5 px), so the disc that hurts runs through the spikes' middle; `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `flailBall` of `src/world/effects/starters.ts`, joined as `flailPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/starters.test.ts`. The proof: `proof/Dusk Knight - The Spiked Flail ball on its chain on the circle of the data beside FX7-1 at the game size - 4280x3520.jpg`, made by `node src/world/effects/dev/still.mjs --starters` and `python3 assets-src/fx-lance/starters_proof.py` (one script for the three starters).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 2107x746, RGBA, the ground clear.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:26 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.107 and l.109; `game-plan/BALANCE-weapons.md` l.126, the ball turns clockwise as the player sees it): the ball is one painted key, turned with its chain; its trail is by code: three copies of the ball behind it on its circle, each a fortieth of a turn behind the one before, at 0.32 of its alpha and falling by 0.55 each (`FLAIL` of `starters.ts`).
- PICK (`part.json`, size 214 px to `w_flail_ball_radius_L`): the disc that hurts runs through the middle of the spikes: the iron round is inside it, the points reach about a seventh of the radius past it.
- PICK (`starters.ts`, `FLAIL.chainFrom = 0.18`; `cut.py`, `CHAIN_SHARE = 0.5`): the chain runs from 0.18 of the way out (the knight's hand, not under his horse) to the ball's disc, in whole painted lengths each stretched or squeezed a little so that they end exactly there; it is laid half as thick as painted.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `starters.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_flail.png` | `ball`, `chain` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `3fe80334bc17991abdea3c0896b10c2ef904d1e5c76dc5a61385ebeed5fc02c9` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (2107x746): one round spiked ball of dark iron and one straight length of seven links, each alone in its half on a clear ground; grey-black iron with pale steel lights, a dark outline; no letter, no number, no handle, no hand, no red. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, FX7-1 beside it scaled to the wide window's width, one figure and the same part of FX7-1 at 400 percent):

- No approved picture shows a flail: nothing to set it beside but FX7-1's knight, for the size and the paint.
- Large beside a body: the ball with its spikes is nearly twice as wide as a Boar Raider (the data's radius, `w_flail_ball_radius_L`).
- The trail is three see-through copies of the ball, which take the ground's colour (green on grass); it is not a streak of steel light as FX4-1's is.
- The ball's light is painted from its upper left and turns with the chain, so the light swings round the ball as it circles.
- The chain's links lose their shape at the game's size: it reads as a dark grey cord.
- Not yet seen in the level: the scene lists no item for a weapon's shape, so the proof is a page of this folder's own on a flat ground, the rider a dark disc.

## The prompt, whole

### `t1_flail.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a silver-white slash with a crisp white-hot leading edge, translucent pale silver streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: the mounted knight's lance point glows white-hot where it strikes. Match that painted style exactly: painterly brush strokes, dark outlines on solid things, white and pale silver-grey steel light only.

Draw one wide landscape sprite sheet of exactly 2 separate pieces side by side, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. Fully transparent background. No ground, no grass, no knight, no hand, no handle, no enemies, no glow, no sparks, no blood, no cast shadow, no text, no letters, no numbers, no labels, no frames, no line between the halves.

Left piece, the head of a knight's spiked flail seen from directly above: one round ball of dark forged iron, about as wide as a third of the picture's height, with about ten short thick pointed iron spikes standing out all round its rim and a few more on its top, pointing at the viewer. Worn grey-black iron with pale steel highlights on the upper left of the ball and on the spikes' edges, small dents and scratches, a dark outline. It is perfectly round and looks the same from every side, so that it can be spun. No chain on it, no ring, no red, no rust-orange.

Right piece, a straight length of heavy iron chain seen from directly above, lying exactly horizontal: seven oval links of the same dark iron, alternately flat and on edge, each link clearly separate, with pale steel highlights and a dark outline. Both ends are cut clean in the middle of a link, so that copies of the piece can be laid end to end as one long chain. It is about a fifth as tall as the ball.
```
