# Recipe: the Greatsword's cut (`fx-greatsword`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/t1_swing.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. It reads the sheet's left crescent (the cut), traces its outer rim, and bends it onto a true arc about the middle of a 1024 canvas, the rim 300 pixels from the middle, for every arc the data names (`w_greatsword_arc_deg` and `w_greatsword_arc_deg_evolved` of `src/data/settings.json`, read by the script, never typed: 110, 120 and 125 degrees today). For each arc it writes three keys of the sweep, `cut-<arc>-1` to `-3`: the blade 0.4 of the way, 0.7 of the way, and the whole arc. An early key holds the leading part of the crescent (the flare and the stretch behind it) at the painting's own proportions, its cut tail faded in; the last key is the whole crescent. Every key's tail lies where the whole arc's tail lies, so the keys of one cut are laid with one turn. A pixel's alpha is its painted light's brightest channel and its colour the light divided by it (the pieces are laid added).
- `pieces/`: the 9 pieces and `index.json` (for each: the sheet, its sha256, the arc, the swept share, how many pixels of the painting stand for a pixel of the piece along and across the band, the box its paint fills).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the 9 frames, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 300 px stand for `w_greatsword_radius_L_evolved`; `anchor` the canvas's middle (the sector's centre); `alpha: asis`.
- The code that lays the pieces: `src/world/effects/greatsword.ts`; its tests: `tests/world/effects/greatsword.test.ts`. The proof: `proof/`, made by `src/world/effects/dev/still.mjs --swing` and `swing_proof.py`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "4:3"` was asked; the tool gave 1774x887, RGBA, the black ground already clear. The call's word for `background`: UNKNOWN (it was not written down when the take was made; the prompt asks flat black).
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX4-2_m1 - Steel death with blood off moment 1 of 3 - 1672x941.png` (blob 9e758e21); (3) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing else; no rejected direction; no working picture.
- Date: Dec 3, 2026, about 3:08 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.107, "the weapon in play, its projectile and its effect are painted pieces ... Trails, fades and spin are by code"; l.109, "The shape that hurts comes from `src/data/`; the picture is sized to it"): the painted crescent is a free curve, wider than a third of a circle and no true circle. It is bent by script onto the sector of the data, one piece for each arc the data names, so that the picture's rim is the reach and its two ends are the sector's two edges, at every rank. This is the planned way (a painted piece), not the fallback.
- PICK (`game-plan/BALANCE-weapons.md` l.124, "Cut 1 (left side) sweeps from (arc minus 10) deg left of facing to 10 deg right, hit from 0.12 to 0.27 s; cut 2 (right side) mirrors it"): the sweep is shown by three keys over the cut's life (`SWING` of `greatsword.ts`: the whole crescent from half of the life on, thinning from 0.7 of it to 0.45 of its light at the end, never dark while the hit is live), and cut 2 is cut 1 mirrored about the sector's middle line. The leading end of the piece (the flare) is where the blade is.
- PICK (the same line, "the third cut is a full circle starting on the facing and turning clockwise"): no piece is bent for a whole circle; the widest piece is carried round with the blade (its flare at the blade's place), which stays inside the circle that hurts. Until the blade has gone the piece's own arc the keys of the sweep stand with their tail on the facing.
- PICK (`cut.py`, `ACROSS = 1.0`): across the band the painting keeps its own width (never scaled up), so the band at its widest is about three tenths of the reach. Shrunk to a fifth (1.45, tried first) it read as a line at the game's size; FX4-1's slash is a broad body.
- PICK (`greatsword.ts`, `SWING.body` and `SWING.glow`): the piece is laid twice in one place, as paint at 0.75 of its alpha and then as light, added, at 0.3. Laid as light alone it took the colour of the ground under it (green-white on grass) and its streaks ran together into one white patch; as paint it keeps its own silver and its streaks on any ground.
- PICK (the sheet's right half, the afterimage): not used. Its streaks have gaps and no rim that can be traced as one curve; the afterimage is the cut itself, faded by code (`kit/03-METHOD.md` l.107).
- PICK (`part.json`, size): 300 px of the canvas stand for `w_greatsword_radius_L_evolved` (the pack takes one setting that is one number; the ranks' radius `w_greatsword_radius_L` is a list). The painter scales by the item's own radius over that setting, so a reach of any rank fits.
- PICK (the sense of the sweep): CONTRACT 3's sector (ask W1) carries a middle and a half angle and no sense; the painter reads the item's `facing` as the sense (1 = clockwise on the screen = from the knight's left to his right). Asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: the swing 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_swing.png` | the cut (left half) and its afterimage (right half) | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `7674a3c351f8ccea3298198015c8094aa43f6eef1a82da46761932beb4a5b16a` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1774x887): two crescents, each alone in its half; white and pale silver only; no letter, no number, no body, no blade, no ground. The left crescent has the crisp bright rim, the streaks along the curve and the flare at its lower end that FX4-1's slash has. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the cut on the data's sector moment by moment at the wide window's pixels a L, FX4-1 scaled to the game's body and FX7-1 beside it, one moment at 300 percent):

- Does not match the approved picture: FX4-1's slash is several nested arcs, see-through, with a white-hot rim where it meets the bodies and a cool blue in its shade; this piece is one band, whiter and more solid, its rim no brighter than its body.
- Covers what must be read: a Boar Raider under the band's bright half is whitened for the cut's life (0.15 s by the data); its outline still shows.
- The bend shows: the band swells toward its leading end and its inner edge wavers, where FX4-1's arcs are clean curves.
- The first two keys are a short white smear, not a blade: the sword is the rider's painter's, and until it is drawn the first ticks of a cut have no blade in them.
- No hit sparks or flying grit along the rim as in FX4-1: those are the spark's (P12, drawn at each hit by the scene's list), not this piece's.
- Not yet seen in the level: the scene lists no item for a weapon's shape, so the proof is a page of this folder's own on a flat ground.

## The prompt, whole

### `t1_swing.png`

```
Images 1 and 2 are approved effect paintings from a hand-painted medieval fantasy top-down game: look at the great silver-white sword slash that sweeps in a wide curve in front of the knight: a crisp white-hot leading edge, a body of translucent pale silver streaks that follow the curve, thin bright speed lines, and a soft cool grey-white trailing haze. Image 3 shows such slashes at the small size they have in the game. Match that painted style exactly: painterly brush strokes, crisp tapered streaks that all follow the curve, white and pale silver-grey steel light only.

Draw one wide landscape sheet of exactly 2 separate effect pieces side by side, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no knight, no horse, no weapon, no blade, no enemies, no sparks of orange, no dust, no text, no letters, no numbers, no labels, no frames, no lines between the halves.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: each is a part of one perfect circle, an even band that curves like a third of a ring, bulging toward the right, its two ends at the upper left and the lower left of its half.

Left piece, the cut itself: a crescent slash that covers about a third of a circle. Its outer rim is a crisp white-hot line; inside the rim the band is filled with translucent silver-white streaks that run along the curve and thin out toward the inner side; the band is widest and brightest at its lower end (the leading end, a small white flare there) and tapers to a fine point at its upper end (the tail). No orange, no blue, no gold.

Right piece, the afterimage of the same cut a moment later: the same third of a circle, but faint and thin: only three or four separate fine silver-grey streaks following the curve with gaps between them, and a few tiny white glints along the outer rim; no bright rim, no flare.

Each piece glows against the black and its light falls off softly to pure black.
```
