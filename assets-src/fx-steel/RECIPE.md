# Recipe: the Steel effects of a hit and of a death (`fx-steel`)

Kept by effects_painter (Q7, P12 of `work/SAMPLE-MAP.md`, section 3.2). Newest take last within its piece. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Every picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Whether generated pictures may ship in the game that is sold is open until Brandon names the account's plan.

## What is here

- `original/`: the two sheets as the picture tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block `caBX`). `original/prompts.json` holds every prompt whole, by the file it made. `original/not-kept/` will hold a take that is not in use; there is none yet.
- `pieces.json`: which piece stands in which cell of each sheet (3 columns by 2 rows), whether the sheet is a glow painted on black, and which point of the piece is its origin. `cut.py`: cuts the sheets into `pieces/<name>.png`, one canvas (1024x1024) with the piece's origin on its middle. A glow piece gets its alpha from its brightness (the brightest channel less a floor of 6 of 255 for the black) and its colour divided by that alpha, so that colour times alpha is the painted pixel again and the piece can be laid added to what lies under it; a matter piece keeps its pixels, but for the haze of alpha under 12 the tool leaves over the clear ground. Nothing is repainted. `pieces/index.json`: each piece's sheet, its sha256, its cell, its origin and its painted box.
- 12 pieces. Glow (laid added): `spark-1`, `spark-2` (the heart of a blow and its streaks), `spark-3` (the streaks flown out into a ring of embers), `guard-1`, `guard-2` (the cold glint of a blocked hit and its broken ring), `embers`. Matter (laid over): `dust-1`, `dust-2` (the dust at the feet, thick and then thin), `shards` (steel splinters), `blood-1`, `blood-2` (the spray whole and flown apart), `grit` (the dark dust that stands in the spray's place with `blood_effects` off).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the 12 frames, each with `from`, the tool's untouched file it was cut from; pack `common` (a hit looks the same in every land; ruled by /root/sheets_builder, Dec 3, 2:50 AM MT); `alpha: asis`.
- `proof.py`: makes the proof sheet in `proof/` from the strips that `src/world/effects/dev/still.mjs --strips` writes under `out/work/effects/` and from the approved pictures read out of git.
- The code that moves, scales, turns and fades the pieces: `src/world/effects/steel.ts`; its tests: `tests/world/effects/steel.test.ts`.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in every call: `model: "gpt_image_2_6_flare"`. MEASURED on both files, read from each file's own PNG chunk `caBX` (C2PA, 21,815 and 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `t1_glow.png`: `background: "opaque"` (asked as flat black), `aspect_ratio: "16:9"` (the tool gave 1536x1024). Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-2_m1 - Steel death with blood off moment 1 of 3 - 1672x941.png` (git blob 9e758e21); (2) `references/approved/Dusk Knight - Approved - FX4-3_m1 - Steel death with blood on moment 1 of 3 - 1672x941.png` (blob 3a9a05fe); (3) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b).
- `t1_matter.png`: `background: "transparent"` (a true transparent ground, RGBA), `aspect_ratio: "16:9"` (1536x1024). Passed in, in this order: (1) FX4-2_m1 (as above); (2) `references/approved/Dusk Knight - Approved - FX4-2_m2 - Steel death with blood off moment 2 of 3 - 1671x941.png` (blob 903cab37); (3) FX4-3_m1 (as above); (4) `references/approved/Dusk Knight - Approved - FX4-3_m2 - Steel death with blood on moment 2 of 3 - 1671x941.png` (blob b7be8782).
- Nothing else was passed in; no rejected direction; no working picture. `FX4-1` (the Steel attack) was read and not passed in: its subject is the swing, which is the next piece (P11).
- Date: Dec 3, 2026, 2:35 AM MT, both takes.

## PICKS

- PICK (`kit/03-METHOD.md` l.107, "the weapon in play, its projectile and its effect are painted pieces ... Trails, fades and spin are by code"; its named fallback l.109, "one painted key of the effect, moved, scaled, turned and faded by code"): the planned way and the fallback are near to one here. A death is laid from several painted pieces, each moved, scaled, turned and faded by code on the share of life the scene gives; no piece is a strip of animation frames. The planned technique was kept at its first try, so no fallback is logged.
- PICK (the same line; `src/contracts/world.ts`, the sink's 11th word `add`): the pieces that are light (sparks, embers, the guard's glint) were asked on flat black and are laid added, so they brighten what lies under them and need no edge; the pieces that are matter (dust, splinters, blood, grit) were asked on a transparent ground and are laid over.
- PICK (`game-plan/GAME-PLAN-settings.md` l.33, `blood_effects` off "replaces Steel blood sprays with dark dust and sparks carrying the same hit signal"): `grit` was painted as the dry counterpart of `blood-1`, the same size and direction, and with blood off it and `embers` are laid in the spray's place.
- PICK (`game-plan/GAME-PLAN-systems.md` l.59 and l.588, "blood is a short fading spray, never pools"): no piece is a pool, and at the end of a death's life nothing is laid (held by a test).
- PICK (`part.json`, size): 112 px of the source stand for `enemy_fodder_body_radius_L`, the radius a regular body's death is painted for, so that the flash with its streaks is about 0.77 L wide and the spray about 0.6 L long on a regular body, as the flash and the spray stand to the Boar Raider in FX4-2_m1 and FX4-3_m1 (STATED by eye on the approved pictures). A larger body's death is larger by the same share (`upTo: enemy_elite_body_radius_L`). No number of the game is typed: the size is the setting's.
- PICK (the shares of `LOOK` in `src/world/effects/steel.ts`): how far each piece grows, when the flash ends, when the spray parts and fades. Each is a share of the piece's painted size or of the effect's life, set by eye against FX4-2_m1 to _m3 and FX4-3_m1 to _m3; none is a length, a speed or a time of the game.
- PICK (`kit/03-METHOD.md` l.107, "Trails, fades and spin are by code"; the lead's word of Dec 3, 3:45 AM MT, "five deaths in one place hide the fall ... approved FX4-3 shows each body whole"): FX 2 thins the death for a crowd, by code and by script and with no new take. `pieces.json` gives `dust-1` and `dust-2` a `soften` of 18 pixels of the canvas: `cut.py` blurs colour and alpha together (premultiplied), so the painted lobes' dark rim is gone and the dust is soft as in FX4-2_m2; `original/t1_matter.png` is untouched, the two pieces are made anew by the script. In `LOOK`: the dust is laid at about half its width and at 0.55 of its alpha; the spray and the splinters stay about the body (`sprayGrow`, `shardGrow`); the embers of a death fly out to about a body's height beyond the body as thin streaks (`farGrow`) and are gone at 0.8 of the death's life (`emberGone`), before the body's last key ends (agreed with /root/bodies_builder, Dec 3, 3:08 AM MT).
- PICK (`game-plan/GAME-PLAN-settings.md` l.34, `vfx_brightness_pct` "dims player weapon effects"): the glow pieces' alpha is multiplied by the setting; the matter pieces are not light and stay.

- PICK (`game-plan/boss-cards/LA1-borderland-keep.md` l.27, the Giant Boar Raider's death, key 4: "it crumbles into a short dark-red spray and dust that fades over 1.0 s"; l.15, "a short fading spray, no pools, no dismemberment"; agreed with /root/giants_painter, Dec 3, 3:22 AM MT): a big body's spray is made of the same pieces with no new take (`BIG` and `bigDeathSpray` of `src/world/effects/steel.ts`). A spurt of the regular death's size for about each painted radius of the body's radius (4 for the Giant), one after another over the first 0.45 of the spray's life, each with a puff of `dust-2` under it; the puff is no larger than the pack holds pixels for (`part.json`, `upTo`), so nothing is stretched. Blood off: `grit` in the spurts' place. No flash, no ember: the blow is long past. It is no row of the seam: the giants' painter calls `bigDeathSpray(book)` of `src/world/effects/index.ts` after its last death key, with the place, the body's radius, the share of the spray's life and the facing. To undo: delete `BIG`, `bigDeathSpray` and the test `tests/world/effects/big-spray.test.ts`.

## Takes: 2 made, 2 kept (the tripwire's count, a piece: the glow pieces 1 of 12, the matter pieces 1 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_glow.png` | glow: the hit's spark (2 and its ember ring), the guard's glint (2), loose embers | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `3ce6e873f32e678c56a2df40e0f1b5eca6ed4ad837af366e9133c262d1e05f7b` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1536x1024): six pieces, each alone in its cell, flat black between them; no letter, no number, no frame, no danger colour (the guard's pieces are white and pale grey). The streaks are tapered and warm as in FX4-2_m1 |
| `original/t1_matter.png` | matter: dust (2), steel splinters, blood spray (2), dark grit | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `ff650bf83eb0019e12adebf9f65b27eee1ec9bd0616d66992cc9d82c497d984e` | KEPT. First take. Looked at whole at its full size (1536x1024, RGBA): six pieces, each alone in its cell on a clear ground; no letter, no number, no pool, no body. The blood is the dark crimson of FX4-3_m1 with small highlights; the dust is the tan of FX4-2_m1 |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`. After FX 2, on the sheets of `proof/` (the strip sheet, the four windows, the death at 100 and 400 percent, who draws what):

- In a crowd the flashes and the sprays of deaths that fall on one tick still stand side by side as one bright, busy patch for the flash's short time (the heart is gone at 0.3 of the life) and cover the chests of the falling bodies; approved FX7-1 and FX4-3 keep each spark apart and each body whole.
- At the game's size the spray is a few dark specks: blood on and blood off are near to one another at 100 percent, and tell apart at 400.
- The splinters are now so small that they are hardly seen at 100 percent; FX4-2_m2's are the body's own gear (a shield, an axe), which is the bodies' painter's to throw, not this piece's.
- The blow has no direction until the scene's angle is on main (R15, in SCENE 16): the spray flies to a side chosen by the body's id.
- The white slash of the approved pictures is the Greatsword's swing (P11), not part of this piece, and is not drawn yet.

Cured in FX 2 (they stood here after FX DEATH and FX 1): the dust's hard lobes with a dark outline; the embers that stayed within one body; the few large splinters; the dust rings and sprays wider than a body that lay over the gems. LESSENED, not cured: five deaths in one place. Each flash is now smaller than its body and the dust is thin, so at 9 ticks the falling bodies show; at 3 ticks five sparks and five sprays side by side still cover the chests of the five (the sheet `Who draws what`), where approved FX4-3 shows each body whole.

- The Giant's spray (the sheet `The Giant Boar Raider death spray over its last death key ...`, a page of my own, the body the giants' key faded by the page, not the level): the spurts are thin and few beside a body this large and rise from its top, not from all of it; the dust is a soft blur over a body of crisp pixels for the half second both show; with blood off the grit is hardly seen at 100%; no approved picture of a giant's death exists to set it beside.

## The prompts, whole

### `t1_glow.png`

```
Images 1 and 2 are approved effect paintings from a hand-painted medieval fantasy top-down game: look at the bright impact sparks where the white sword slash strikes the boar raiders and their shields: a white-hot round core, a warm golden-orange halo, and many short tapered orange-yellow streak sparks flying outward. Image 3 shows the same hit flashes at the small size they have in the game. Match that painted style exactly: chunky painterly brush strokes, crisp tapered streaks, saturated warm orange with white-hot centres.

Draw one wide landscape sprite sheet (3:2) of exactly 6 separate effect pieces, arranged in a grid of 3 columns by 2 rows, each piece centred in its own cell with wide empty margins so that no piece touches or overlaps another or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no characters, no weapons, no shields, no smoke, no text, no letters, no numbers, no labels, no frames, no grid lines.

Top row, left to right:
1. Impact spark, first moment: a white-hot round core with a golden-orange halo and about twenty short tapered streak sparks bursting outward in all directions, uneven in length, compact and punchy.
2. Impact spark, a different variation of the same moment: an irregular white-hot core stretched slightly along one diagonal, fewer but longer streaks, and a few tiny bright dots.
3. Impact spark, later moment: no core any more, only the streak sparks having flown outward into a loose ring of separate small orange ember dashes and dots, empty in the centre.
Bottom row, left to right:
4. Shield-block clash spark, first moment: a cold neutral silver-white four-pointed star glint with a small white core and a thin broken silver-white ring arc around it, and a few tiny white-grey metal chips; no orange and no blue in it: plain white and pale grey steel only.
5. Shield-block clash spark, later moment: the thin silver-white ring wider and broken into three or four arc segments, the star smaller and dimmer, a few chips further out; white and pale grey only.
6. Loose ember scatter: about a dozen small separate orange-yellow ember streaks and dots drifting outward and upward from one point, of different sizes, with no core.
Each piece is seen flat-on and glows against the black, its glow falling off softly to pure black.
```

### `t1_matter.png`

```
Images 1 and 2 are two moments of an approved effect painting from a hand-painted medieval fantasy top-down game (a steel sword slash killing boar raiders, shown without blood): look at the tan dust kicked up at their feet and the small pale steel shards flying off. Images 3 and 4 are the same death shown with blood: look at the short dark crimson sprays of flung drops. Match that painted style exactly: chunky painterly brush strokes, dark outlines, the same colours.

Draw one wide landscape sprite sheet (3:2) of exactly 6 separate effect pieces, arranged in a grid of 3 columns by 2 rows, each piece centred in its own cell with wide empty margins so that no piece touches or overlaps another or the picture's edge. Fully transparent background. No ground, no grass, no characters, no weapons, no shields, no glow, no cast shadow, no text, no letters, no numbers, no labels, no frames, no grid lines.

Top row, left to right:
1. Dust puff, first moment: a low compact tan-brown puff of kicked-up dirt in billowy painted lobes, with a few small flying clods, as under the boar raiders' feet in image 1.
2. Dust puff, later moment: the same dust spread wider and thinner, broken into soft separate wisps with gaps between them.
3. Flying steel splinters: about ten small sharp pale grey-white metal shards and chips scattered outward from an empty centre, each with a dark outline and one light facet, as the shards in image 2.
Bottom row, left to right:
4. Blood spray, first moment: a short arc of dark crimson blood flung toward the upper right: a thick streak at its base breaking into drops and beads, as on the boar raiders in image 3; opaque dark red with small lighter highlights; no pool and no body.
5. Blood spray, later moment: the same spray flown apart: only separate drops and small beads in a loose arc toward the upper right, thinner and smaller.
6. Dark dust burst: a compact fan of dark grey-brown dust and grit thrown toward the upper right with a few small dark clods: the dry counterpart of piece 4, the same size and direction, with no red in it.
```
