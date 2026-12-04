# Recipe: the Censer's circle of smoke (`fx-censer`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the six weapons a run opens). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/t1_censer.png`: the sheet as the picture tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared) and the colour is divided by it, as `assets-src/fx-steel/cut.py` has it. The circle's thin golden rim is MEASURED along the level and the upright through the middle of the painted box: 458.5 px wide by 441.0 px tall as painted. It is laid round: shrunk so that the rim is 400 px from the middle both ways.
- `pieces/`: `smoke`, `wisps` (see "The wisps" below) and `index.json` (the sheet, its sha256, the boxes and sizes the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `smoke` and `wisps`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 400 px stand for `w_censer_radius_L_evolved` (the circle's radius: the thin golden rim); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `censerSmoke` of `src/world/effects/open.ts`, joined as `censerPainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/open.test.ts`. The proof: `proof/Dusk Knight - The Censer circle of smoke on the circle of the data beside FX5-3 and FX7-1 at the game size - 3924x3650.jpg`, made by `node src/world/effects/dev/still.mjs --open` and `python3 assets-src/fx-fireball/open_proof.py` (one script for the six weapons).

## The wisps: the Censer painted as smoke (Dec 3, 2026; a cut by script, not a take)

- ORDERED by the lead, Dec 3, 2026, 2:35 PM MT: "paint the Censer as smoke, no closed ring line, no picture that adds light" (`game-plan/LEAD-RULINGS.md` l.377, LR290 (1): a closed loop and glow on the floor are danger's alone; `game-plan/BALANCE-weapons.md` l.803: "A circle of holy smoke"). SEEN by the lead in the scene's still of its rev 8 (its own ride, tick 3062, wide): "a pale gold glow on the floor round the knight and a thin closed gold circle". That was `pieces/smoke.png` laid twice, once as paint and once as added light.
- `pieces/wisps.png`: CUT BY SCRIPT (`cut.py`, THE WISPS) FROM THE GENERATED ORIGINAL `original/t1_censer.png` (sha256 `ec6ed1f31b82e2573788dfd4e1566788df7810a513d2021db8fd5c599e175d1c`, model `gpt_image_2_6_flare`, the file says `gpt-image-2.6-flare`). No picture was generated for it; nothing is painted in. The script's rules, each a PICK said at its line: the smoke ends 386 px from the middle, inside the rim's own light (the rim's line is whitest from 392 to 404 px), thinning to nothing over 70 px; the round is parted into 5 puffs at the 5 places where the painted smoke is thinnest (82, 141, 199, 261 and 356 degrees; each clear for 5 degrees either way, the smoke thinning into it over 12); the alpha is made 3 times as strong, 1 at most; the colour is brought three quarters of the way to white. MEASURED on the cut (`pieces/index.json`, `wisps`): no circle about the middle is painted more than 0.7991 of the way round. UNDER THE CAP IS HELD BY THE PAINTER, NOT BY THE CUT (`src/world/effects/open.ts`, `CENSER.under`): MEASURED, a pixel of whole alpha laid at the cap itself read 0.349 to 0.353 on bare floor on the scratch that holds the scene's rev 9 (tick 9064, wide: one step of an 8-bit channel over the cap at 674 pixels, since the cap times 255 is no whole number); a ceiling of 0.96 on the cut's alpha was tried and did not hold through the pack (MEASURED: the pack's scaling rings, 496 pixels of the packed frame stand at whole alpha again, and one of them read 0.349 at tick 10320 of replays/la1-1-all-seed-0.json), so the ceiling is taken out of the cut and the painter lays the picture at 0.96 of the cap.
- WHY THE LAST TWO RULES: the first cut had only the mask. MEASURED on the trio's tree (this branch with the scene's rev 9 dc5147cc and WEAPONS 12 27f3970b), the page's own ride, tick 9064, wide: laid once as paint at the cap it could not be told from the grass (on a flat white floor: faint orange). The original is light on black: its alpha is that light (0.32 on the mean where it is painted) and its colour, divided by it, a full orange gold. As paint under a cap of `weapon_ground_alpha_max` that is a tenth of an orange tint. Smoke covers and is pale; so the cut makes it cover and makes it pale.
- `pieces/smoke.png` is unchanged (sha256 `eb4c38e54cbb53a876271c3b88c8b98e358c90ac7b991ad7e9c28630ae01912f`) and stays in the pack: the blight line's puff still lays it (`src/world/effects/mutations.ts`, `blightPuff`), with its rim and with added light. NOT IN THIS ORDER, named as a fault: that puff is the knight's too.
- THE PAINTER (`src/world/effects/open.ts`, `censerSmoke`, `CENSER_FRAME`): ONE picture, laid ONCE, as paint, at 0.96 (`CENSER.under`) of the plan's most for a ground effect times the brightness; never added. It turns by the tick of the rules as before.
- MEASURED by the dev page's measure (`src/world/effects/dev/measure.ts`, bare floor only), the trio's tree, own ride, tick 9064, wide: the first cut 0.349 at the greatest place, 0 floor pixels over the cap 0.35. The cut as it stands: see the report (`work/reports/effects_painter.md`, newest section).

- THE SHEETS: `proof/Dusk Knight - The Censer as smoke one picture laid once as paint no ring line no added light wide 100 and 400 percent - 2400x1846.jpg` (`assets-src/fx-rings/pair_proof.py`; the tree and the ride are said on it) and `proof/Dusk Knight - BUILD-33 11 b corrected the greatest ground opacity on bare floor and the place of the wrong reading wide - 2080x1913.jpg` (`measure_proof.py`: the measure of the ground effects by the bare-floor rule, the two kinds at once, and the two places where the tool's first rule read wrong; the first sheet of that measure was withdrawn and is not kept).
- MEASURED with the painter's lay at 0.96 of the cap (fca860fd on main f7c9f80a, wide, bare floor): the Censer's greatest 0.336 on the three rides scanned (373, 463 and 269 samples), 0 pixels over the cap; with the fire line's trail under it 0.353 at the greatest (90 of 255, one step of an 8-bit channel over the cap): there the scene's one ground layer is whole inside and is shown at the cap itself.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "1:1"` and `background: "opaque"` were asked; the tool gave 1254x1254, RGB, the black ground opaque.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX5-3 - Holy attack - 1672x941.png` (git blob cbe6bf1a); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:41 AM MT.

## PICKS

- PICK (`open.ts`, `CENSER`; `game-plan/BALANCE-weapons.md` l.138, the Censer's row, and l.1211, `weapon_ground_alpha_max`: "ground effects (Censer smoke, ...) never draw above this opacity anywhere, so a ground danger mark under them reads"; `src/sim/weapons/censer.ts`): the circle is always there, so it is kept faint. On the tick of its damage its paint and its light together are the plan's most for a ground effect, read by name in `index.ts` and typed nowhere; between two ticks it stays at that (`CENSER.rest` is 1: it does not breathe). Changed Dec 3, 2026, 7:56 AM MT (FX 13; the lead's yes at 7:55 AM MT): before, it fell to 0.55 of that between two ticks, and in the real level, where the circle's item stands at the end of the gap for as long as the weapon is carried, the smoke was nearly not seen on the painted grass. Of the two layers the paint is 0.65 and the mirrored light 0.35 of the whole. Changed Dec 3, 2026, 6:27 AM MT: before, the paint alone reached 0.49 on the tick and the light lay over it, above the plan's most. The middle is empty: the knight and what is at his side stay clear.
- PICK (it turns by `sink.now`, the tick of the rules): once in 16 of the weapon's slowest gaps between two ticks of damage (`w_censer_tick_s`, read by name in `index.ts`, `censerTurnTicks()`); its light turns the other way, mirrored. No clock of the wall.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `open.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 1 made, 1 kept (the tripwire's count: 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_censer.png` | `smoke` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ec6ed1f31b82e2573788dfd4e1566788df7810a513d2021db8fd5c599e175d1c` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1254x1254): one wreath of golden smoke with a thin golden circle through it and small golden motes, the middle empty and black. No letter, no number, no censer, no knight, no ground. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, the approved FX5-3 whole and the knight of FX7-1 beside it, each scaled to the wide window's width, and one figure at 400 percent):

- Low contrast: golden smoke on the yellow-green grass of the proof's ground is faint at rest; it would be fainter on a pale floor.
- Smoke lies outside what hurts: the wreath's haze reaches about a tenth of the radius past the golden rim.
- Covers what must be read: a Boar Raider standing in the wreath is tinted gold; its outline shows.
- Does not match the approved picture: FX5-3's holy attack is a bright burst of golden rays; this is a quiet ring of smoke, as a thing that is always there.
- One picture turning: the wreath's curls are the same curls all the time.
- Not yet seen in the level: the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Size against the approved pictures: the bodies and the knight of FX5-3 and FX7-1 are several times larger on the screen than the plan's 0.55 L body the proof is drawn at (LR230, open with Brandon); the effect is sized to the shape of the rules, not to the picture.

## The prompt, whole

### `t1_censer.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's holy attack: a circle of warm golden light on the ground with a thin bright golden rim, soft golden rays and drifting golden motes. Image 2 shows the same game at the small size things have in play. Match that painted style exactly: painterly brush strokes, rich saturated colour, crisp bright cores and soft falloff.

Draw one square picture of exactly 1 effect piece, centred, with an empty margin on every side so that it does not touch the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no grass, no knight, no horse, no weapon, no enemies, no creatures, no text, no letters, no numbers, no labels, no frames, no line between the pieces, no censer, no chain, no pillar of light, no beam.

The piece is seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt: the holy smoke of a censer lying round a knight as one perfect circle. Its rim is a thin bright golden line, an exact even circle. Inside the rim a wreath of soft pale-gold incense smoke curls round the circle in slow swirls that all turn the same way, densest near the rim and thinning toward the middle. The middle third of the circle is nearly empty and black, so that a rider standing there stays clear. A scatter of tiny bright golden motes drifts in the smoke. The circle is the same all the way round, with no gap, no start and no end.

Only holy colours: warm gold, pale yellow, white. No orange fire, no blue, no green, no red. The piece glows against the black and its light falls off softly to pure black.
```
