# Recipe: the Greatsword's cut (`fx-greatsword`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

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
- PICK, working (Dec 13, 2026; ROW O2983 (a), the taming; the lead's fx174 (2) and fx181; `greatsword.ts`, `SWING.glow`): the light's whole strength is 0.1, a third of the 0.3 of the line above, which stays as it was written. With Flashing on the cut rose over its own paint under `reduced` by 0.3 of its own light, and the sword alone flashed over the lead's WORKING bar (0.8 of the safe area at blocks of 60 px; his figure, the plan names none, the web guide's limit is 1). The paint (`SWING.body`), the fill, `reduced` and `off` are not turned; the holy wings name their own shares. The figures and the sheet for the eye: `work/reports/effects_painter.md`, Dec 13, 2026, and `proof/`. To undo: 0.3 in `SWING.glow` and in `RISE_MOST` of `tests/world/effects/greatsword-tame.test.ts`.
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

## R72: the swing of a regular Boar Raider's Hook (Dec 3 2026; a sheet, nothing landed)

NO PICTURE WAS GENERATED AND NO TAKE WAS MADE for R72. The crescent is this part's own cut (`original/t1_swing.png`, generated by `gpt_image_2_6_flare`; the pieces `cut-110-1` to `cut-110-3` made from it by `cut.py`), squeezed by code onto the far edge of the card's cone: the named fallback's way (`kit/03-METHOD.md` l.112 as read on Dec 3 2026 at main 34a176cf, "one painted key of the effect, moved, scaled, turned and faded by code along the hit shape"). The take count of this part stays 1 made, 1 kept (the swing 1 of 12).

The order (the lead, 12:18 PM MT): "one thin crescent at the edge of the cone that follows the swing over the strike's ticks, no danger colour, never wider than the 55-degree cone nor further than 0.75 L, on a regular Boar Raider's Hook. Its tone and width are your PICK, named." The plan: `game-plan/ENEMIES-behaviours.md` l.84, "One thin crescent at the edge follows the swing; it does not hit beyond the Cone"; `game-plan/LEAD-RULINGS.md` l.590 (LR467), a regular's close strike lays no ground mark and "No red is added to the body".

Code: `src/world/effects/swing.ts` (`hookSwing`), the facts by name in `src/world/effects/index.ts` (`swingFacts`: the card's `reach_L` and `cone_deg`, the piece's arc and radius from its part, the untargetable share). NOT named by `installEffects()`: nothing is landed until the lead has ruled. Tests: `tests/world/effects/swing.test.ts` (every painted pixel of the three pieces inside the cone and the reach at sixteen aims; a control that is wider than the cone when not squeezed).

THE SEAM IS NOT BUILT. Agreed by mail with the scene's builder (12:22 PM MT): kind `swing`, one item for each living regular whose act is in `strike`, right after its body and its status marks, with the act's aim, state, since, until and card and the share spent; no stand-in; the lead cuts the line of `WorldKind`. On the sheet the dev page stands in for it (`dev/dev.ts`, `swings`).

PICKS (each in `src/world/effects/swing.ts`, `HOOK`):

- PICK, the tone (`swing.ts` l.39; LR467 (2), `game-plan/LEAD-RULINGS.md` l.590; the default danger colours of `game-plan/GAME-PLAN-settings.md` l.197): `efe8da`, the pale steel of the Raider's cleaver, a touch warm so that it is not the knight's own cold silver cut. Tried beside it on the sheet: plain white.
- PICK, paint and no light (`swing.ts` l.45): the piece is laid once, over, at its whole alpha, never added, so that many of them cannot light a crowd. Tried: 0.7 of its alpha, fainter on LA1's grass.
- PICK, the width (`swing.ts` l.51): the depth of the crescent is 1.6 times the depth at which the piece's rim lies on the cone's edge from side to side. Tried: 1 (the thinnest, a hair at play size) and 2.4 (rounder, its tips fall back toward the body).
- PICK, the keys (`swing.ts` l.124, `hookKeyAt`): the piece's three keys split the strike evenly, as the body's three strike keys do ("Frames to draw: 3 / 3 / 3", `game-plan/ENEMIES-behaviours.md` l.86).
- PICK, the sense (`swing.ts` l.114, `senseOfAim`): the sweep runs from the upper side of the screen to the lower, as the painted cleaver comes down; the act carries an aim and no sense.
- PICK, the brightness (`swing.ts` l.134; `game-plan/GAME-PLAN-settings.md` l.34): `vfx_brightness_pct` does not dim it: the setting dims the player's weapon, explosion and mutation layers, and this is an enemy's (`kit/03-METHOD.md` l.110: it "dims the player's effects and nothing of an enemy's").
- The fit (`swing.ts` l.82, `fitOf`): the piece is squeezed along the aim and shrunk as a whole until its furthest painted point lies on the reach, so nothing passes the reach and nothing leaves the cone. Not a pick: the order's two bounds.

The sheet: `proof/Dusk Knight - R72 the swing of a regular Hook tick by tick with and without and a crowd - 2800x9024.jpg`, made by `hook_proof.py` (its head names every run). Looked at whole in four tiles and in cuts at its full size. The stills are my own rides of the dev page's rider on the real rules, seed 20261202, NOT committed replays; branch `agent/world-effects` on main 34a176cf. What the stills are not: the scene does not list the kind; on all rows but the last cut of the tries the scene is shown a copy of the state without the hit shapes of the regulars' Hooks (which main still paints as danger marks); two rides have the rider told to stand still from a tick; the two stills of twenty are not of a ride.

MEASURED (the dev page's `--strikes`, the wide window):

- The page's own ride, ticks 300 to 11701 (the run ends there): 16 regular Hooks began their strike; the most in strike at one tick 1; the most in wind-up or strike 2; at every strike the knight was 1.96 to 3.51 L away (he rides on during the wind-up), so every swing of that ride falls on open floor.
- The rider standing from tick 1500, to 2949 (the run ends there): 12 strikes, each 0.66 to 0.84 L from the knight; the most in strike 1, in wind-up or strike 2.
- The rider standing from tick 7400 in the crowd, to 7681 (the run ends there): 4 strikes; the most in strike 1, in wind-up or strike 1.
- The plan's cap: "At most two Swarmer Hooks in progress; at most three from LA6 onward" (`game-plan/ENEMIES-behaviours.md` l.80).
- On the six stills of the strike on air against the ones without: the furthest changed pixel 0.72 L from the body's drawn place, the widest 24.6 degrees from its aim (the card: `reach_L` and half of `cone_deg`).
- The strike that reaches the knight, in the agreed order: 71, 80, 168, 162, 341, 376 pixels of the window differ tick by tick; laid after the knight: 141, 182, 333, 347, 481, 498.

What a fresh eye would fault (kinds of `kit/FAULTS.md`; no number until the comparison sets exist):

- Empty or unfinished area: in a strike that REACHES the knight the cone's edge lies at his own feet, and in the agreed order (under the knight) his picture hides nearly all of the crescent; the hit is told by the knight's flash and the marks' ring, the swing is not seen. It is seen whole only when the strike falls on open floor.
- One thing reads as another: on open floor the crescent lies about a body's width from the Raider and is not joined to its cleaver, so alone it can read as a pale feather or a dropped thing; aimed up the screen it lies over the Raider's own head (the reach is counted from the body's place on the floor, the picture stands up from it).
- Flicker or pop: it lives six ticks; a still shows more than play does. Not judged in motion: no clip was made.
- Blurry where it should be sharp: at 100 percent the piece is some 44 by 6 pixels; its rim and streaks are not told apart at that size.
- Does not match the approved picture: no approved key shows a regular's swing; none is set beside it.
- A crowd: by the rules, one or two crescents among fifty bodies are hard to find at all. Twenty forced at once (which the cap forbids) read as a comb of pale slivers along the rim of the pack that faces the knight, laid under the bodies drawn after them: busy at that rim, the bodies still read, nothing on the ground, no colour of danger. Closed on a standing knight they are almost wholly under bodies and the knight.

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

## R72 landed: the swing as the scene lists it (FX 18), Dec 3, 2026

- RULED by the lead, 1:52 PM MT: the swing lands under the knight, as a working picture, paired with the scene's item kind `swing` (rev 9 dc5147cc: one item for each living regular body whose act is `strike`, right after its body and its status marks; `angle` the locked aim, `t` the share of the strike). `installEffects()` names the kind for every look and form (`src/world/effects/index.ts`, the last line). The dev page lays no swing of its own where the scene's `ITEM_KINDS` holds `swing` (`dev.ts`, `swings`).
- No take, no new piece: the picture is the Greatsword's crescent of this folder, as on the sheet of R72.
- THE SHEET (`assets-src/fx-rings/pair_proof.py`): `proof/Dusk Knight - R72 the swing of a regular Hook listed by the scene of rev 9 under the knight wide 100 and 400 percent - 2400x1464.jpg`.

## Where his weapons strike, THE BUILD (the lead's ruling of Dec 6, 2026, 10:35 AM MT): the sheet and the films

- No take, no new piece: the Greatsword's fill and the Lance's band are drawn shapes of one colour (`src/world/effects/reach.ts`), no picture of the pack.
- THE STILLS (the same ride and blow as the first sheet's; the tree of 08496e4f, main fe55e8f6 in the branch; the pack of the working tree in `out/work/pack_now/assets`), for each window `W` of `wide`, `phoneUpright` and each floor (`--level 1.1` the darkest, `--level 1.5` the palest), into `out/work/build_<w|p>_<dark|pale>`:
  - `node src/world/effects/dev/still.mjs --windows W --level <l> --zoom 0.75 --starter greatsword --meet 900 --reach greatsword --reachfrom 900 --reachstate <today|ground|none> --reachages 1,4,8,10,12,14 --reachnear 2.2 --reachcrowd 7 --packed out/work/pack_now/assets --out <out>`
  - `node src/world/effects/dev/still.mjs --windows W --level <l> --zoom 0.75 --starter knight_lance --meet 900 --reach knight_lance --reachfrom 900 --reachstate <today|none> --reachages 3,8,13,15,17,18,19,20,22 --reachnear 2.8 --reachcrowd 6 --reachphase tell --packed out/work/pack_now/assets --out <out>`
  - `ground`: the page lists a twin of the Greatsword's sector on the ground under the marks with the state `reach` (the stand-in for the scene's ordered row; it comes out when his row is on a main). `today`: nothing listed for the reach. `none`: the weapon's paint off.
- THE SHEET: `DK_MAIN=fe55e8f6 DK_SHA=08496e4f python3 assets-src/fx-greatsword/build_sheet.py` (`DK_LOOK=1`: the pages to `/tmp/build/pages`, no faults read, nothing written to `proof/`). It reads the first sheet's stills too (`out/work/reach_*`, `reach_sheet.py`'s recipe). It PROVES before writing: the stills set side by side differ; the wedge's radius and half angle, the band's half width and ends, read on the stills; the fill gone with the cut's light; the band gone after the last kept step; the kept lane held on the floor (the floor's own travel found by laying the stills over each other). The faults are read from `faults/build.txt`, written after looking. The numbers: `proof/build-measures.json`.
- THE FILMS (not committed; mailed): `node src/world/effects/dev/still.mjs --windows W --level <l> --zoom 0.75 --starter <weapon> --meet 900 --reach <weapon> --reachfrom 900 --reachstate <ground|today> --reachfilm <pictures> --packed out/work/pack_now/assets --out <out>` writes one picture a step of the scene from tick 900 (and a json of each picture's tick, step and shapes); set to a film at 60 a second, true speed and then a quarter (each picture four times), by ffmpeg in two passes to a size under 3,000,000 B (libx264, bt709 written and named). The films were made on the tree of the merge aa5b92a9 (main 7e5612b0).
- THE PROBE of the in-between (read by the sheet; tree of the merge aa5b92a9): `node src/world/effects/dev/still.mjs --windows wide --level 1.1 --zoom 0.75 --starter knight_lance --meet 900 --reach knight_lance --reachfrom 900 --reachstate today --reachages 13,15,17,18 --reachnear 2.8 --reachcrowd 6 --reachphase tell --reachalpha 1 --packed out/work/pack_now/assets --out out/work/probe_alpha1`. The stills and the films are drawn at the start of the in-between (`--reachalpha`, 0 unless asked): a body is drawn where it stood a tick before.

## The reach on the palest paving: today beside two ways to be found (the lead's row for T54 of Dec 6, 2026, 12:05 PM MT): a SHEET, nothing built

- No take, no new piece, no change of the game: `src/world/effects/reach.ts` is as handed in. The two ways are words of the dev page alone (`src/world/effects/dev/dev.ts`, `reachWay`): `stronger` draws the game's own painter of the fill with the strength named in the place of `REACH.alpha`; `line` lays, by the page, one thin arc inside the wedge's rim over the fill as built (`REACH_LINE`: colour 0x2e3848 at 0.5, 0.035 L broad, shorter at each side by `REACH.softRad`, going out with the fill; the three are the sheet's picks). The fill lies on the ground by the page's stand-in for the scene's row (`withReachTwins`).
- THE STILLS (the dev page of f65cf304, main 7e5612b0 in the branch; the pack of the working tree in `out/work/pack_now/assets`), for each window `W` of `wide`, `phoneUpright` into `out/work/gs_pale_<w|p>`, one run after another (two runs into one folder at once fail on the pack's copy):
  - `node src/world/effects/dev/still.mjs --windows W --level 1.5 --zoom 0.75 --starter greatsword --meet 900 --reach greatsword --reachfrom 900 --reachstate ground --reachway <built|stronger:0.5|stronger:0.64|line> --reachages 1,5 --reachnear 2.2 --reachcrowd 7 --packed out/work/pack_now/assets --out <out>`
  - the same with `--reachstate none --reachway built` (the weapon's paint off) and `--reachstate today --reachway built` (no fill listed): the twins the script reads the paint against.
- THE SHEET: `DK_MAIN=7e5612b0 DK_SHA=f65cf304 python3 -u assets-src/fx-greatsword/pale_sheet.py` (`DK_LOOK=1`: the pages to `/tmp/gs/pages`, no faults read, nothing written to `proof/`). It PROVES before writing: every still of one blow, one tick, the knight at one pixel; the stills and the pieces shown not equal pixel for pixel; each stronger fill reads the stronger on the paving; the wedge's radius and half angle and the line's radius, breadth and reach round the arc read on the stills. The faults are read from `faults/pale.txt`, written after looking. The numbers: `proof/pale-measures.json`.
- The darkest floor was read apart and is on no sheet (the same command with `--level 1.1`, the computer alone, `--out out/work/gs_dark_w`; a probe of mine, no script kept: STATED).
- Written 1:59 PM MT, Dec 6, 2026 (clock read).


## The fill at 0.5: the Lance's band before beside after, and the Greatsword's two sides near him (the lead's ruling of Dec 6, 2026, 2:14 PM MT; for T54)

- No take, no new piece. WHAT MOVED IN THE GAME: `src/world/effects/reach.ts` alone (`REACH.alpha 0.5`, `layers 24`, `bandLayers 24`, `softRad 0.15`, new `softNear 0.1`; the band's layers no longer than the lane's round end allows). The dev page (`src/world/effects/dev/dev.ts`) hands the Lance's own item to the game's line twice, once with the state `reach` (the band alone) and once as it is: a STAND-IN for the scene's row e4a4f23a, which is not on this tree; the band therefore lies at the lane's own item, over the bodies.
- THE STILLS OF THE BAND (the computer; the pack of the working tree in `out/work/pack_now/assets`), one run after another, `<l>` 1.5 the palest paving and 1.1 the darkest floor, `<state>` `ground` (the band) or `today` (no band):
  - `node src/world/effects/dev/still.mjs --windows wide --level <l> --zoom 0.75 --starter knight_lance --meet 900 --reach knight_lance --reachfrom 900 --reachstate <state> --reachages 13,15,17,19 --reachnear 2.8 --reachcrowd 6 --reachphase tell --packed out/work/pack_now/assets --out out/work/lb_w_<pale|dark>_<after|before|bare>`
  - AFTER: the tree of a871a932 (the band's code is the same at 006c65a4). BEFORE: the same tree with `reach.ts` as it stood at 550b367f laid in its place for the run and put back after (0.32, 12 layers; `git diff --quiet` said so). BARE: the state `today`.
- THE STILLS OF THE FILL (the computer, the palest paving): `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --starter greatsword --meet 900 --reach greatsword --reachfrom 900 --reachstate ground --reachway built --reachages 1,5 --reachnear 2.2 --reachcrowd 7 --packed out/work/pack_now/assets --out <out>`:
  - BEFORE and the still with no fill: those of the sheet of 2:00 PM (`out/work/gs_pale_w`: `--reachway stronger:0.5`, and `--reachstate today`; the tree of f65cf304).
  - THE TRIAL, in no commit: `reach.ts` of 550b367f with `softRad: 0.3` and `layers: 24` laid in for one run with `--reachway stronger:0.5` (`out/work/gs_soft_0.3`), then put back.
  - THE FIRST BUILD: the tree of 3069cc25 (`out/work/gs_built_w`). AS BUILT: the tree of 006c65a4 (`out/work/gs_built2_w`).
  - Trials looked at and on no page (each `reach.ts` of a871a932 with one setting moved for one run, then put back): `softRad` 0.12, 0.15, 0.2 and 0.3 with `softNear 0.1`.
- THE SHEET: `DK_MAIN=7e5612b0 DK_SHA=006c65a4 python3 assets-src/fx-greatsword/t54_sheet.py` (`DK_LOOK=1`: the pages to `/tmp/gs/pages`; `DK_ONLY=band|near`: one page). It PROVES before writing: the stills of a row are of one blow, one tick and the knight at one pixel; the stills and the pieces shown are not equal pixel for pixel; the band after reads the stronger; the band reads no stronger than the fill's own strength; no px of the band AFTER lies outside the rules' lane (1 px of grace), no px of a fill over 1 px past the rules' rim. The faults are read from `faults/t54-band.txt` and `faults/t54-near.txt`, written after looking. The numbers: `proof/t54-measures.json`.
- THE FILM (not committed; mailed): `node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --starter greatsword --meet 900 --reach greatsword --reachfrom 900 --reachstate ground --reachfilm 96 --packed out/work/pack_now/assets --out out/work/gs_film` on the tree of 006c65a4: 96 pictures, ticks 901 to 976 (two blows: ticks 933 to 941 and 949 to 957); set to a film at 60 a second, true speed and then a quarter, by ffmpeg in two passes (libx264 at 2650k, bt709 written and named): `Dusk Knight - Greatsword reach at 0.5 on the palest paving, softRad 0.15 with softNear, true speed then a quarter, computer - main 7e5612b0 - 1920x1080.mp4`, 2,662,718 B, sha256 67e70c792e6bc520a85c9435af8c2be8c2888d6bff61a8037398ab4139ff8f42. The pictures were deleted after.
- NOT MADE: the upright phone, the iPad, the sideways phone; a film of the Lance's band.
- Written 3:12 PM MT, Dec 6, 2026 (clock read 3:11:54 PM).

## The blow under Flashing: a sheet of four ways (Dec 6, 2026, 7:06 PM MT; a stand-in of the dev page, nothing of it in the game)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

- WHY: the lead's ruling of Dec 6, 2026, 6:44 PM MT on the bodies builder's finding (a white sweep over the Powder-Badger, alike under every word of Flashing) and my answer of 6:41 PM: the added light of a knight's blow is a bright strike flare by game-plan/GAME-PLAN-settings.md l.36; under reduced and under off it is not laid and the paint stays. This sheet shows it before any file of the game moves.
- THE STAND-IN (`src/world/effects/dev/dev.ts`: `glowAt`, `reachWay('glow', share)`): the game's own lines of `greatsword` and `knight_lance` handed a sink that lays each picture of ADDED LIGHT at the share named (0: not at all) and every other call as it is. `blowNow` now says the names of the living in the blow and how far each stands off a sector's middle (`named`, `namedOff`).
- THE STILL TOOL (`src/world/effects/dev/still.mjs`, the mode `--reach`): `--flashing reduced|off` hands the scene the player's word (the pictures are named `<state>-flashing-<word>`); `--reachway glow:<share>`; `--reachbody <word>` waits for a blow with a living body of that name in it; `--reachbodyoff <radians>` and no further off the sector's middle than that.
- THE STILLS (two jobs at a time, never beside a tsc; the pack of T53's main in `out/work/pack_t53/assets`), `$C` = `node src/world/effects/dev/still.mjs --level 1.5 --zoom 0.75 --starter greatsword --meet 900 --reach greatsword --reachages 1,2,3,4,5,6,7,8 --packed out/work/pack_t53/assets`:
  - the crowd, `fl_c_*`: `$C --windows wide,phoneUpright --reachfrom 900 --reachnear 2.2 --reachcrowd 7`
  - the Badger, the computer, `fl_d_*`: `$C --windows wide --reachfrom 13016 --reachwithin 600 --reachnear 3 --reachcrowd 1 --reachbody powder_badger` (the cut that began at tick 13018)
  - the Badger, the upright phone, `fl_b_*`: the same with `--windows phoneUpright --reachfrom 12990` (the cut that began at tick 13014)
  - each with `--reachstate today` (`_on`); `--reachstate today --flashing reduced --reachway glow:0` (`_plan`); `... --reachway glow:0.5` (`_half`); `--reachstate today --flashing off --reachway glow:0` (`_off`); `--reachstate none` with no word, `--flashing reduced`, `--flashing off` (`_bareon`, `_barered`, `_bareoff`: the twins with the blow's painter laying nothing); `--reachstate today --flashing off` (`_today_off`: the game as it is under off)
  - the Badger's own white shape of a hit, `fl_v_on`: `$C` with `--windows wide --reachfrom 12990 --reachwithin 600 --reachages 1,2 --reachnear 3 --reachcrowd 1 --reachbody powder_badger --reachstate today`
- THE SHEET: `DK_MAIN=d76bc4f5fa369c3bba11f42389b0def180772ee1 python3 assets-src/fx-greatsword/flashing_sheet.py` (`DK_LOOK=1`: the rows alone to `/tmp/gs/fl_look`; the faults in `faults/flashing.txt` were written after they were looked at). It PROVES before writing: every way is the same blow at the same ticks with the knight on the same pixel; no still shown equals its twin; no two pictures side by side are equal. Numbers: `proof/flashing-measures.json`.
- WHY THE BADGER'S CUT IS ANOTHER TICK IN EACH WINDOW: each window's ride is its own (the rules call bodies by the window's view); and of the Greatsword's two cuts by turns (the left side, then the right: game-plan/BALANCE-weapons.md l.120 to l.124, read in `src/sim/weapons/greatsword.ts`) a foe he faces stands at the inner edge of both (read from the state by the still tool on every cut that had him in it in 1,500 ticks of each window's ride from tick 12990: 0.87 to 0.98 radians off the middle of a cut whose half angle is 0.96; a figure of my own probe, STATED until a test holds it), so one cut's picture crosses his box and the other's does not.
- NOT MADE: the Lance, the six other files with an added light, the darkest floor, the iPad, the sideways phone, a film. The stills are deleted (the measures and the sheet are kept).
