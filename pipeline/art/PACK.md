# PACK: the path of a picture from a source file to the screen

Package Q1 of the quality team (P2 of work/SAMPLE-MAP.md, section 3.2). Owner: sheets_builder. Written Dec 3, 2026 (Mountain Time).
Labels: MEASURED (run here, the command beside it), STATED (read in a file named), UNKNOWN, PICK (mine, with the line it rests on).

## The path in one look

1. A painter lays pictures and one `part.json` in `assets-src/<part>/`.
2. `npm run art` cuts, trims, scales and packs them into `public/assets/<pack>/`: sheets and one `pack.json`. Nothing else writes there.
3. Whoever shows a level calls `enter(pack)` of `src/world/index.ts`; the loader of `src/world/sheets/` turns the sheets into textures.
4. A painter registered for a kind, a look and a form lays frames with `lay(sink, name, x, y, ...)`; the scene's sink draws `frame(name)`.
5. `npm run art -- --check` says whether what lies in `public/assets/` was made from the sources as they are now.

## Commands

| Command | What it does |
| --- | --- |
| `npm run art` | every `assets-src/<part>/part.json` into `public/assets/<pack>/` |
| `npm run art -- --check` | writes nothing; exit 0 only when all the lines of "The check" hold |
| `node pipeline/art/items.mjs --report` | writes nothing; a line an item icon: its size, its bytes, what the rule cleared in its box |
| `python3 pipeline/art/items_proof.py` | the proof sheet of the item icons as they ship, under `assets-src/items/proof/` (no part of the game) |
| `node pipeline/art/pictures.mjs --report` | writes nothing; a line a picture of the menus: its name, its size, its bytes in the file and once loaded |
| `npm run art -- --src <dir> --out <dir>` | other folders (the test part goes to `out/work/pack-test/`) |
| `npm run art -- --format png` | sheets as PNG by Node alone (no Python); the game loads either. ANY OTHER WORD (`--help`, a flag typed wrong, a flag with no word after it, a flag twice) is REFUSED by name, exit 2, before anything is read or written: no flag is guessed (`flagsOf`; tests/world/sheets/pack-command.test.ts) |
| `node pipeline/art/test-part/make.mjs` | draws the test part's PNGs anew by code |
| `node src/world/sheets/dev/still.mjs` | packs the test part and stills it at the four windows into `pipeline/art/proof/`: on the sheets' own page and in the real level (`--seed`, `--at` seconds) |
| `node pipeline/art/measure.mjs` | the measure of the texture format, below |
| `node src/world/sheets/dev/painted.mjs --what "<piece>"` | the pair of a painted piece: one tick of the real level at the wide window, with the stand-ins and with the packs of `public/assets/` entered, and the place where they differ at 400 percent |
| `node src/world/sheets/dev/mip.mjs` | the measure of mipmaps on a moving body, below |
| `node src/world/sheets/dev/side.mjs` | the guard on the device's largest picture, through the app's door in the real level: the loader held to 2048 px, the land refused by name, the still of what such a device shows (The device's largest picture, below) |
| `node src/world/sheets/dev/view-door.mjs` | whether `npm run view` shows the painted world: what the app's door did in the game's page, and the still `npm run view` makes of it (`npm run view` and the painted world, below) |

The name is `art`, not `pack` (the lead's word of 1:30 AM MT: kit/05-ARCHITECTURE.md l.129 and l.142 give `pack` to the reviewers' pack). The file stays `pipeline/art/pack.mjs`.

`npm run art` needs python3 with Pillow for lossless WebP, as `npm run data` does (STATED, kit/PROGRESS.md l.211). `--check`, `--format png` and `npm test` need no Python (kit/PROGRESS.md l.264: `npm test` stays hermetic).

## A part's folder

`assets-src/<part>/part.json` beside the pictures. The pack reads only the files the manifest names: `original/`, `RECIPE.md` and anything else are left alone.

```json
{
  "part": "boar-raider",
  "pack": "la1",
  "size": { "px": 768, "setting": "enemy_light_body_radius_L", "times": 10 },
  "anchor": "feet",
  "from": "original/take-3.png",
  "frames": [
    { "name": "idle", "file": "idle.png" },
    { "name": "walk", "sheet": "walk.png", "grid": "4x2" },
    { "name": "floor_a", "file": "floor-a.png", "alone": true, "opaque": true }
  ],
  "looks": [
    { "kind": "enemy", "look": "enemy_la1_boar_raider", "form": "*", "sets": { "walk": ["walk_0", "walk_1"] }, "ticksPerFrame": 6 }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `part` | the folder's name; small letters, digits, `-`, `_`. Frames reach the game as `<part>/<frame>`. |
| `pack` | the sheets it goes to: a land (`la1`) or `common`. One pack is loaded and released as one. |
| `size.px`, `size.setting`, `size.times` | `px` pixels of the source stand for `times` (1 if absent) times the setting of `src/data/settings.json`, which must be a length in L. No number of the game is typed. `px`, `times` and `L` are numbers as JSON writes them: one typed in quotes is refused. |
| `size.L`, `size.pick` | for a look value the data does not hold: `px` pixels stand for `L`; `pick` must say why, with a file and a line, or the part is refused. |
| `size.upTo` | optional: a second setting in L. The picture is also drawn for things up to that size (an elite of the same look), so the pack keeps more pixels, never more than the source has. A row that is a list of lengths is refused: one length, by its name. |
| `size.closer` | optional: the name of a start of the view, `"field_zoom_start"` (a plain number of `src/data/settings.json` above 0 and not over 1). The part is cut at the pack's size OVER that value, so the field's closest view draws it at its own pixels and does not enlarge it. The source must hold that many pixels a L, or the part is refused by name. Or the name of a LIST of such starts, `"field_zoom_start_choices"`: the LEAST row of the list is taken, so the part is cut for the closest view of any start a ride may begin at (the five status marks). See "The closer view". |
| `anchor` | the point of the picture that lies on the thing's x, y of the rules, its place on the ground. `"feet"`: the middle of the paint across (the alpha's centre of mass), the lowest painted row. `"centre"` (default): the middle of the painted box. `[x, y]`: pixels of the source file from its top left; in a `sheet`, of one cell. A frame may carry its own. |
| `from` | THE MARK (the partner's ruling of 1:16 AM MT): the tool's untouched file, or a list of them, that the frames were made from, inside the part's folder (`original/...`). On the part for all its frames, or on a frame for that frame. The pack reads the file only to take its sha256; it never writes it. A frame with no `from` is refused. |
| `edge` | optional, one word: `"baked"`. The dark edge of the part's bodies is painted into each key by its painter's script (the edge and the key on the key's own canvas), so the part lists NO frame named `edge-...`; the packer refuses such a frame on such a part, and any other word. The packer changes no pixel for it: it carries the word to `pack.json parts{}.edge`, and `frameInfo(name)` says `baked: true` on every frame of the part, so a painter draws the key alone. Absent: the edge, where the part has one, is a frame of its own (`edge-<key>`), as before the word. PICK (the lead's ruling of Dec 6, 2026, 12:49 AM MT, the bodies builder's way 5b: "behind one word of the pack that says whether the edge of a body is baked or a frame of its own, so every other body draws as today"; tests/world/sheets/baked.test.ts). To undo: take the word out of the part and list its `edge-` frames again. |
| `made` | `"code"`: no generated picture stands behind this part (the test part; a floor drawn by a script). Then no `from` is named. |
| `alpha` | `"clean"` (default): alpha 12..236 stretched to 0..255. `"asis"`: kept. |
| `frames[].file` | one picture a file; trimmed to its paint. |
| `frames[].sheet`, `grid` | a grid of columns by rows, cut by alpha into `<name>_0 ..` in reading order. An empty cell is a warning at the pack and a fault at the check. |
| `frames[].alone` | its own file, no neighbours, no border: for a floor tile that repeats or mirrors. |
| `frames[].opaque` | no trim, no alpha cleaning; every pixel opaque. |
| `frames[].lossy` | a quality from 1 to 100, for an `alone`, `opaque` file only: lossy WebP (see the measure). Absent: lossless. |
| `frames[].repeat` | `true`, for an `alone`, `opaque` file only: a tile that joins itself (its right edge meets its left, its bottom its top). Its sheet is named `repeat` in pack.json and is loaded with the address mode `repeat`, so that the floor's drawer lays it as one repeating picture. The word moves no byte of the picture; whether the tile joins is its painter's proof, not the packer's. `"x"` or `"y"` beside `true` (the lead's ask of Dec 4, 2026, 1:06 AM MT, for the map walls' runs): a run that repeats along that axis alone; its sheet carries the same word and is loaded with that axis repeating and the other held at its edge (`addressModeU`, `addressModeV`), so that the colour of the run's far long side never mixes into its near one. A see-through run (the floors' ask of Dec 4, 2026, 2:40 AM MT: a wall with gaps between its merlons and a shade at its foot) says `"alone": true` and `"x"` or `"y"` with no `opaque`, in a part whose `"alpha"` is `"asis"`: it is a sheet of its own, no side of it trimmed (its two ends are the join), its anchor that of the whole picture, its alpha not cleaned, the picture the same bytes as with no word. Any other value, `true` on a see-through frame, an axis on a see-through frame of a part that does not say `"asis"`, or the word on a packed frame, is refused by name. Absent: the sheet is loaded as before. |
| `frames[].lies`, `frames[].top` | What stands and what lies flat (`FrameStand` of `src/contracts/world.ts`; the floors' builder's asking of Dec 4, 2026): `lies` is `"flat"` or `"stands"`; `top`, on a frame that stands, is a list of shares from 0 to 1, baked by its painter on the frame as the packer trims it. The packer checks the shape, carries both untouched into the pack's frame record and reads nothing from them; a sheet of cells says neither (`tests/world/sheets/stand.test.ts`). |
| `looks[]` | optional: the frames of a kind, a look and a form (`*` for every one; the words of `src/contracts/world.ts`), in named sets. With no painter named by code, the plain painter draws the set `walk` (or the first), a frame every `ticksPerFrame` ticks; `"faces": "left"` for pictures painted looking left. A `looks` that is no list, and a look, a frame or a whole manifest that is no `{ }`, is refused by its word (`tests/world/sheets/part-words.test.ts`). |

## What the pack does

| Step | What | From |
| --- | --- | --- |
| Read | PNG by Node's zlib (`lib/png.mjs`): 8 and 16 bit, grey, colour, palette, with or without alpha | new |
| Clean | alpha 12..236 to 0..255 | `research/motion-test/tools/slice.py` l.22 |
| Cut | joined painted parts (alpha above 40, eight sides) go to the cell their centre of mass lies in; the soft edge three pixels around is kept | slice.py, components |
| Trim | to the painted box | `pack_atlas.py`, alpha_bbox |
| Scale | down to the sharpest window, Lanczos 3 in premultiplied colour; never up | pack_atlas.py l.48 |
| Lay | shelves, tallest first, 1 px of the frame's own border around it (`PAD`; The border, below: 2 px from Dec 5 to Dec 8, 2026, and the planning's atlas kept 4), as many sheets as it takes | pack_atlas.py l.25, l.76, shelf_pack; the lead's ruling of Dec 5, 2026, 1:50 PM MT and his GO of Dec 8, 2026, 11:41 AM MT |
| Write | lossless WebP, read back and compared pixel by pixel before it is kept; `pack.json` | new |

The two research scripts were read by `git show` and are unchanged.

## The border

RULED ANEW, Dec 8, 2026, 11:41 AM MT (the lead's GO on the sheets' builder's offer, work/reports/sheets_builder.md, "THE ONE OFFER": "THE OFFER: GO, the sheets laid tighter, both rules"): the border around every frame is 1 px, what a draw reads and no more (`PAD = FILTER_REACH`), in the place of 2. With it the widths of a sheet are free in steps of 4 px (The lay, below). What follows this block is the ruling of Dec 5 as it was written, kept for its reasons and its figures; where it says 2 px, twice the reach, read 1 px, the reach, from Dec 8. Ruled YES on both rules on Dec 8, 2026, 2:32 PM MT, when a drawn still was shown not to be byte for byte what it was (The lay, below); laid on main's line by the lead's order of Dec 9, 2026, 6:47 AM MT.

WHY 1 IS ENOUGH. The reason of Dec 5 stands as it was: every sheet is loaded with linear filtering and no mipmaps, and a linear read takes the pixels on either side of its point and no further, so a draw reads ONE pixel past a frame's edge. That pixel is the frame's own border. Two frames lie two pixels apart, twice the reach; no read of the one reaches the other.

THE SEAM PROOF AT 1 PX, MEASURED Dec 8, 2026, and anew Dec 9, 2026 on 5a14557c with the same counts in every one of the 8 views (`node src/world/sheets/dev/border.mjs`, exit 0; seed 20261202, tick 1800, 72 to 195 pictures of the test pack on the field a view; Chromium 156.0.8078.48 on software drawing; 8 views, 4 windows by 2 zooms; facts in `proof/border.json`):

| Compared | Pixels that differ, of a whole picture | The most a pixel differs, of 255 |
| --- | --- | --- |
| 2 px against 4 px, THE FLOOR: neither can show a neighbour, so this is the rounding of a frame lying at another place of another sheet | 6 to 81 | 1 |
| 1 px against 2 px | 2 to 92 | 1 |
| no border against 1 px, THE RED CONTROL | 289 to 1,265 | 37 to 88 |

So 1 px shows nothing 2 px does not: it differs from 2 by one step of 255 at the most, as 2 differs from 4, and a pack with no border is told from it in every view. `proof/Dusk Knight - a frame's edge at 800 percent with no border, 1 px and 2 px, the closest view above and the widest ring below - 2320x872.jpg`. NOT MEASURED: a card that is not software drawing.

WHAT HOLDS IT FROM Dec 8: `tests/world/sheets/border.test.ts` (the border is the reach or more, two frames lie twice the reach apart or more, AND the door's own load asks linear filtering and no mipmaps: red the day mipmaps are turned on for the game, another filter is asked, or a border under the reach is laid); `tests/world/sheets/lay.test.ts` (on the packed files: every frame inside its sheet with its border, no two frames' borders over each other). To undo: `PAD = 2 * FILTER_REACH` in `pipeline/art/pack.mjs` and `npm run art`.

A LEAD'S RULING of Dec 5, 2026, 1:50 PM MT, on the sheets' builder's pick and figures of 1:47 PM MT: the border around every frame is 2 px, in the place of 4. It changes a pick of this file, not the plan. The 4 was the PLANNING'S PICK: the motion test's atlas kept it (`research/motion-test/tools/pack_atlas.py` l.25, `PAD = 4`; l.76, extrude) and this packer took it over unmeasured. The border is still filled with the frame's own edge.

WHY 2 IS ENOUGH. The game loads every sheet with linear filtering and with no mipmaps (`src/world/sheets/load.ts`: `scaleMode: 'linear'`, `autoGenerateMipmaps` false in the door's load). A linear read takes the pixels on either side of its point and no further, at every size a frame is drawn, so a draw reads ONE pixel past a frame's edge (`FILTER_REACH` of `pipeline/art/pack.mjs`). The border is twice that (`PAD = 2 * FILTER_REACH`), so two frames lie four times the reach apart. With mipmaps a read of a smaller level takes pixels two, four, eight apart and the border would have to grow with them: the measure of mipmaps below loads with them, on a dev page alone, and is no part of the game.

WHY NOW. MEASURED Dec 5, 2026 on main c2535c66 with the Skull-Banner Warchief (the giants' f925f736) and Castellan Vane's keys (the knight's painter's 5bbb9062), the same tree packed twice (`npm run art`, `node pipeline/art/dev/levels.mjs --write`, `node src/app/doorways/picture-memory.mjs`):

| Border | Land 1 once loaded | LA1.10 | The shared pack | The ledger's peak of 300 MB | The iPad's played peak of 290 MB |
| --- | --- | --- | --- | --- | --- |
| 4 px | 187,681,936 B | 149.7 MB | 13,926,400 B | 301.8 MB, FAIL | 263.0 MB |
| 2 px | 175,414,416 B | 139,353,232 B | 13,172,736 B | 290.7 MB | 252.6 MB |

At 4 px the paint is 76.7% of a sheet and the paint with its border 85.4%; no picture is smaller at 2, only the empty pixels between two frames are fewer. With Vane's three keys cut anew (723191b7) the pack at 2 px stands at 174,849,168 B for land 1, 138,787,984 B for LA1.10, the peak 290.1 MB and the iPad's played peak 252.1 MB.

WHAT HOLDS IT.

| What | Where |
| --- | --- |
| The number has one home: `PAD`, made of `FILTER_REACH`; every test that knows the border reads it by name | `pipeline/art/pack.mjs`; `tests/world/sheets/pack.test.ts`, `lay.test.ts` |
| THE REASON: the border is twice the reach or more, AND the door's own load asks every sheet of the shared pack and of a level's land with linear filtering and no mipmaps. Red the day mipmaps are turned on for the game, another filter is asked, or a border of 1 is laid (both taken red by hand on Dec 5, 2026 and put back) | `tests/world/sheets/border.test.ts` |
| THE SEAM PROOF, by eye and by pixels: the test part packed with no border, with 2, 4 and 8 px, each entered in the REAL level and the same tick drawn at the closest view (zoom 0.67, a PICK named in the tool) and at the widest ring (`boss_camera_max_zoom_out`), in the four windows | `node src/world/sheets/dev/border.mjs`; facts in `proof/border.json` |

THE SEAM PROOF, MEASURED Dec 5, 2026 (seed 20261202, tick 1800, 71 to 189 pictures of the test pack on the field a view; the machine's Chromium 156 on software drawing; 8 views, 4 windows by 2 zooms):

| Compared | Pixels that differ, of a whole picture | The most a pixel differs, of 255 |
| --- | --- | --- |
| 4 px against 8 px, THE FLOOR: neither can show a neighbour, so this is the rounding of a frame lying at another place of another sheet | 3 to 56 | 1 |
| 2 px against 4 px | 7 to 49 | 1 |
| no border against 2 px, THE RED CONTROL | 182 to 998 | 29 to 54 |

So 2 px shows nothing 4 px does not: it differs from 4 by no more than 4 differs from 8, and a pack with no border is told from it in every view. `proof/Dusk Knight - a frame's edge at 800 percent with no border, 2 px and 4 px, the closest view above and the widest ring below - 2320x872.jpg`. NOT MEASURED: a card that is not software drawing; the real packs drawn at 2 beside 4 (the proof is on the test part, which the level draws through the same register and the same loader).

To undo: `PAD` back to the planning's 4 and `npm run art`; the ledger then fails with the Warchief packed.

MEASURED, `sharpest()` of pack.mjs from `config/showcase.json` and `view_area_L2`, `view_min_aspect`, `view_max_aspect` by the rule of `src/core/window.ts`:

| Window | Pixels for 1 L |
| --- | --- |
| wide 1920x1080 | 80.00 |
| iPad 2048x1536 | 98.53 |
| upright phone 1179x2556 | 96.44 |
| sideways phone 2556x1179 | 96.44 |

The pack keeps 98.53 px a L. `tests/world/sheets/pack.test.ts` holds this sum equal to `visibleArea()`.

### The closer view (addendum 031, rule 15; addendum 035, rule 7)

That density is the sharpest window's at a view of 1.00. A level starts at `field_zoom_start` (src/data/settings.json, read by name by `closeView()` of pack.mjs) and widens to 1.00; a ring only widens further (`boss_camera_max_zoom_out`). At a start under 1.00 a window shows its pixels for 1 L divided by the start, and the pack is drawn larger than it is cut. MEASURED by the sum of `closeView()`; the test "says what the field's closest view asks of the pack" holds this table to that sum and the sum to `visibleArea()`:

| Window | px a L at 1.00 | drawn, times the cut | px a L at 0.75 | drawn, times the cut |
| --- | --- | --- | --- | --- |
| wide 1920x1080 | 80.00 | 0.81 | 106.67 | 1.08 |
| ipad 2048x1536 | 98.53 | 1.00 | 131.38 | 1.33 |
| phoneUpright 1179x2556 | 96.44 | 0.98 | 128.59 | 1.31 |
| phoneSideways 2556x1179 | 96.44 | 0.98 | 128.59 | 1.31 |

So at 0.75 the pack is drawn up to 1.33 times larger than cut (the iPad), 1.31 on both phones and 1.08 on the computer, for the level's first `field_zoom_hold_s` and less and less until the view stands at 1.00 (addendum 031, rules 3 to 5). No picture is scaled up by the packer for it: a source that holds the pixels is cut denser, or the frame is drawn enlarged by the linear filter.

What is cut denser, RULED by the lead on Dec 5, 2026, 10:08 PM MT, on my count of 10:06 PM: the knight and his mount, as one child in T51 (MEASURED on Dec 5 in a scratch root: +1.39 MB beside every level; today the rider's frames 0.62 MB and the destrier's 1.16 MB); the regulars not before the door lets a fight's group go, since land 1's eight (10.60 MB of frames today, all eight on LA1.10, the heaviest level) would take about 8.2 MB more by area (STATED, not packed) of a ledger that stands at 291.3 MB of 300. NOT MEASURED: how the pack reads drawn 1.31 to 1.33 times larger; the scene's sheet of the enlarged look says it. Until that child lands every part is cut at 98.53 px a L and the close view enlarges all of it.

THE WORD OF THE CLOSER CUT, BUILT (the lead's row of Dec 5, 2026, 11:22 PM MT; his order of Dec 6, 1:56 AM MT on the knight painter's proposal, and his ruling of 2:03 AM: ONE way, the word of part.json). A part's manifest may say `"size": { ..., "closer": "field_zoom_start" }`. The packer's sum is `cutOf(part, target)`: the pack's pixels for 1 L, times the part's `upTo`, times 1 over the value of the setting the word names (1 for a part that does not say it), never more than the source holds. No number is typed: at a start of 1.00 the sum is the old one; at 0.75 such a part is cut at 131.38 px a L, what the iPad draws. A frame's `wL` and `hL` do not move, so the scene lays it at the same size on the ground; `parts[<part>]` of pack.json says `pxPerL`, what it was cut at, and `closer`, the setting's name. A part that does not say the word is cut as before it, byte for byte. A part whose source holds fewer pixels than the asked cut is REFUSED by name (the packer never scales a picture up), and so is a word that names no start of the view. `tests/world/sheets/close.test.ts` holds all of it on the packer's test parts at every start the data offers, and every part of the game's packs to its manifest. WHO SAYS IT (the lead, 2:03 AM): the knight and his mount (the knight painter writes it), land 1's props (the floors builder); the Boar Raider and the Gargoyle Hound the round after the baked-edge proof. NOT every regular: STATED by this sum, land 1's 13 regular groups hold 24.66 MB and would take 19.2 MB more, 10.35 MB of it on LA1.10, the heaviest level: near 307 MB of the ledger's 300.

A CLOSER CUT THAT WAITS (Dec 6, 2026, 3:48 AM MT, the sheets builder's pick mailed to the lead; his line of 2:46 AM MT: nothing rides a landing that takes the ledger's peak over 297.0 MB on the built tree): `pipeline/art/held.json`, `"closer_waits"`, a list of `{ "part", "why" }`. The part keeps its word in its part.json, its painter's file; `npm run art` cuts it at the pack's own size and pack.json tells no `closer` of it, so the drawing reads the size the pack holds. A row that names a part with no word is a fault of the packer. Today one row: `props-la1`. MEASURED on the join of T51 by `node src/app/doorways/picture-memory.mjs`: 297,177,696 B with land 1's props at the closer cut, over the line by 177,696 B. The row leaves when the tool reads the room on the built tree. Held by tests/world/sheets/close.test.ts.

THE WORD ALSO TAKES THE LIST OF THE STARTS, AND THE FIVE STATUS MARKS GO INTO `common` PIXEL FOR PIXEL (Dec 8, 2026; the lead's order of 8:57 AM MT: "the five frames status-mark/<look> (bleed, burn, chill, rot, shock) entered with a pack that every land loads, your pick which"; his ruling of 9:18 AM MT on my lines of 9:12 and 9:13 AM: the pack `common`, no sheet added, "THE FIVE GO IN PIXEL FOR PIXEL BY YOUR WAY (A): the packers word closer also takes field_zoom_start_choices and reads its least row by name", the folder `assets-src/status-mark/` mine). WHY: the marks painter's cut is held to "cut at no fewer px a length than the closest view of any window draws it" (kit/PROGRESS.md l.1284, as tests/world/marks/status-pictures.test.ts l.9 quotes it): it lies at the pack's size over the least row of `field_zoom_start_choices`, which is MORE than the pack's size over `field_zoom_start`, the one start the word took. With the old word the packer would have made each mark smaller once (bleed 32x48 to 29x43, MEASURED in a scratch pack) and a ride begun at the least start would have drawn it enlarged. THE WORD NOW: `"closer"` names a plain number above 0 and not over 1, as before, OR a list of such numbers, whose least row is taken (`startOf()` of pipeline/art/pack.mjs); every other row is refused by the part's name. No number is typed. NO OTHER PART MOVES: no part named a list (it was refused), and a part that names the one start is cut as before; MEASURED (the report of Dec 8): of 395 files under public/assets the two of `common` alone are other bytes, and the 301 older frames of `common` keep their pixels' sizes and their lengths. THE PART: `assets-src/status-mark/` is laid by `node pipeline/art/dev/status-mark.mjs` from the marks painter's list `assets-src/marks/status/pack.json` (which five, the file and the sha256 of each, the references each was cut from, his px a L): COPIES of his five cuts and of the two references, since the packer takes a part's files from the part's own folder alone. His files stay the ones of record; after a recut of his, the script lays the copies anew (`--check` says where they differ) and `npm run art` packs them. tests/world/sheets/status-marks.test.ts holds the copies to his files byte for byte and the frames of the shipped sheet to his cuts pixel for pixel. Working pictures, not approved. To undo: take the folder out and run `npm run art`; the word's list may stay, it changes no part that does not say it.

THE EIGHT REGULARS OF LAND 1 AT THE CLOSER CUT (Dec 7, 2026, 9:53 PM MT; the lead's ruling of 9:35 PM MT on the forecast of 9:22 PM: "THE CLOSER CUT ... YES, hand it in for the round after as ONE sha over the pack 4ee5ee4a"). The eight rows of `closer_waits` have left `pipeline/art/held.json` (the Ogre-Knight, the Brigand Crossbowman, the Siege Sapper, the Battering Rammer, the Warhorn Herald, the Rookery Gargoyle, the Carrion Crow Swarm, the Camp Looter), and the list is empty: every part of land 1 that says the word is cut at 131.38 px a L, with the Boar Raider and the Gargoyle Hound of before. No part.json is touched and no picture is made anew: `npm run art` cuts the same originals denser. MEASURED on the pack: the eight groups 6,458,368 B of picture memory before and 11,370,496 B after (4,912,128 B more); land 1's pack 194,996,368 B and 199,908,496 B; its files 39,271,700 B and 40,454,530 B; eight sheets and `pack.json` written, no other file of `public/assets/`. MEASURED by `node src/app/doorways/picture-memory.mjs` on the tree: the peak 286,499,440 B before and 291,411,568 B after, with LA1.10; by level in `pipeline/art/LEVELS.tsv`. NOT cut closer: the two tougher pictures that are painted (`body-la1-brigand-crossbowman-tougher`, `body-la1-warhorn-herald-tougher`: their part.json says no word, their painter's file), the giants, the bosses and the lord (the lead's ruling of Dec 6, 6:26 AM MT: "Giants, bosses, the lord: never"). The sheet, today beside the closer cut in the four windows at true size: `pipeline/art/proof/Dusk Knight - the 8 bodies of land 1 today beside the closer cut, the four windows at true size - 4598x1677.png`, its record `pipeline/art/proof/closer-eight-sheet.json`, made by `src/world/sheets/dev/closer-eight-still.mjs` (once on each tree) and `closer-eight-sheet.py`.

Same bytes on every run: no clock, no random number, a fixed order (by size, then by name), colour under a clear pixel set to 0. MEASURED by the test "gives the same bytes on a second run". STATED: the WebP bytes are those of this machine's libwebp; another version may write other bytes for the same pixels, so the check compares the committed files with `pack.json` and encodes nothing.

## pack.json

| Field | Meaning |
| --- | --- |
| `pack`, `packer`, `format`, `pxPerL` | the name; the shape's version (1); `webp` or `png`; the pixels for 1 L the pack was cut for |
| `sheets[]` | `file`, `width`, `height`, `bytes`, `sha256`, `lossy` where a file is lossy, and `repeat` where the file is a tile that joins itself: `true` (`src/world/sheets/load.ts` gives that sheet `addressMode: 'repeat'`), or `"x"` or `"y"` for a run that repeats along one axis (that axis `repeat`, the other `clamp-to-edge`); no other sheet is told of an address mode (`tests/world/sheets/repeat.test.ts`) |
| `parts{}` | a part's `sizeL`, `pxPerL`, and `unitL` with `setting` where the size names one; `edge`: `"baked"` where the part's manifest says so (its edge is in its keys; no frame of the pack carries the word, `frameInfo` says `baked: true` on the part's frames) |
| `frames{}` | by `<part>/<frame>`: `sheet`, `x`, `y`, `w`, `h` in pixels; `wL`, `hL` the size it stands for in L; `ax`, `ay` the anchor in shares of the frame; `from`, the originals it was made from, by path; `lies` and `top` where the part's manifest says them, untouched |
| `looks[]` | the manifests' looks, their frames by full name |
| `sources{}` | every file the pack read (manifests and pictures) with its sha256 |
| `originals{}` | the mark: every original a frame was made from, by its path in the repo, with its sha256. From a sheet's frames to their `from` to this line, each shipped file is traced to its marked original. |
| `memoryBytes` | the sheets once loaded, 4 bytes a pixel: a line for the ledger of picture memory (game-plan/STORES.md l.175) |
| `sheets[].group`, `groups{}` | THE GROUPS (below): a sheet's group by name, absent on a sheet of the pack's base; and by the group's name its `parts`, its `sheets` (their places in `sheets[]`) and its `memoryBytes`. `memoryBytes` of the pack is still the whole: the base and every group. Absent on a pack with no group (the shared pack). |

## In the game

All of it is given by `src/world/index.ts`, the one file the scene reads.

| Name | What |
| --- | --- |
| `install(base?)` | THE APP'S ONE DOOR (kit/REQUESTS.md, R8). Names the floor's painter (`paintFloors` of src/world/floors/) and the bodies' (`installBodies` of src/world/bodies/), starts the shared pack's load (`common`), and gives `{ ready, enter(level), leave(level), faults() }`. `enter('LA1.1')` loads the land's pack (`packOf`: the land's code in small letters) and answers true once its pictures stand; false, never a throw, where there is no pack, where a load failed, and under Node: the scene then draws its stand-ins. `leave(level)` frees the land; the shared pack stays. It asks only for a pack of `src/world/sheets/packs.json`, the list `npm run art` writes beside the loader and the check holds to `public/assets/`: a land with no pack costs no request, so no page logs a file that is not there (the capture's page counts such a line as a fault, `tools/lib/game-page.mjs` l.63). |
| `enter(pack, base?)` | loads `<base><pack>/pack.json` and its sheets; true once the pack's painters stand. Under Node it answers false and asks for no file. |
| `leave(pack)` | the pack's painters leave the register, its textures are freed. |
| `paint(pack, kind, look, form, painter)` | names a painter whose frames lie in a pack. Its line is in the register only while the pack's textures stand; before, and after `leave`, `lookFor` answers null and the scene lays its stand-in. |
| `register`, `unregister`, `lookFor`, `ANY`, `FLAG` | the scene builder's, as in SEAM SHAPE dca88c53 and SEAM 9a597e20 |
| `frame(name)` | the texture of `<part>/<frame>`: a sub-rect of its sheet, the pack's anchor as `defaultAnchor`, no trim, no turn. Null where no pack entered holds it. |
| `frameInfo(name)` | the frame's `wL`, `hL`, `ax`, `ay`. |
| `lay(sink, name, x, y, scale, mirror, rot, tint, alpha)` | lays a frame with its anchor on x, y at the size the pack says. Painters call this, never `sink.picture` with sizes of their own. |
| `scaleFor(part, size)` | a thing's radius over the part's `unitL`. |

The scene does not call `enter` (the scene builder's ruling 8 of 1:06 AM MT): whoever shows the scene does. The app calls `install()` at boot, `await world.enter(levelId)` before it shows a level and `world.leave(levelId)` at its end (R8; the shape was mailed to the screens builder on Dec 3, 2:27 AM MT). Until that call is on main the built game shows stand-ins; the capture's `npm run view` needs the same call to show a painted level.

What a painter owes (ruling 7 as corrected at 1:18 AM MT): the body, its shadow, its form mark and the flash. The scene keeps over a painted body the slow ring, the status marks, the health mark and the going's cue. The sink's 11th word `add` (SEAM 2, 1af14e7a) lays a picture additive; `lay` does not pass it, a painter that needs it calls `sink.picture`.

The pack reads `assets-src/` and writes only under `public/assets/` (or `--out`). It never writes in a part's folder and never saves the tool's file again: it reads only the files a manifest names, and a packed sheet is a new file.

## The groups: a level loads its own bodies

The lead's rulings of Dec 5, 2026, 2:05 and 3:51 AM MT: "a part's group on sheets of its own, ONE pack.json a land, a level loading its own groups, the same level again loading nothing and the slowing re-ask", and the fetch ahead. Why: a land with every body painted is over the plan's 300 MB as one pack (FORECAST in work/reports/sheets_builder.md), and a level shows a share of its land's bodies.

| What | How | Where |
| --- | --- | --- |
| A group | a part all of whose looks are bodies of the field (the kind `enemy`; a look held back counts) is a group of its own, by the part's name. Every other part (the floor, the walls, the props) is the pack's base. The shared pack's groups are named by a table of their own (The groups of the shared pack, below). PICK: every body a group of its own. | `groupOf` of `pipeline/art/pack.mjs` |
| The lay | the base is laid first, as before; then each group on sheets of its own, the groups by name. No frame of a group shares a sheet with the base or with another group. A painter's line still says `pack: 'la1'`; a frame's name does not change. | `buildAll` |
| What a level shows | read from the made data: the roster's regulars first met on that level or an earlier one; the body of each elite slot of the level, a named one in every form and a regular one as `elite`; the level's fights by their card, and the lord where a fight is his. | `needsOf`, `groupsOf` of `src/world/sheets/levels.ts` |
| A body's form | the list names a body by three words: the look, the form, and the picture of its Bestiary entry (`Need` of `levels.ts`; the picture is the one the scene hands a painter, `picture` of src/contracts/world.ts). A regular's TOUGHER FORM (the lead's line of Dec 5, 2026, 4:20 AM MT; game-plan/GAME-PLAN-systems.md l.453) is the form `regular` in the picture 2, on a level from the setting `tier2_from_level` on. Its painter makes it a part of its own, so a group of its own, whose look in `part.json` says `"picture": 2`; the pack carries the word. From that level on the level loads BOTH groups, the plain form's and the tougher form's (the lead's ruling of Dec 7, 2026, 9:40 AM MT: the tougher forms arrive one role at a time beside plain ones, game-plan/ENEMIES-behaviours.md l.717 to l.719); where no tougher form is painted it loads the plain one's alone, which the painter draws. Two are painted today, the Brigand Crossbowman's and the Warhorn Herald's. | `needsOf`, `pictured`; `picture` of a row of `looks` |
| What the scene adds | `door.enter(level, shown)`: the caller may say the bodies the level can show, a row a body (`Shown` of `levels.ts`: the look, the director's form, the picture where the further one is worn; on a level of the tougher tier a regular stands twice, in the first picture and then in the further, the lead's rulings of Dec 7, 2026, 9:40 AM and 3:07 PM MT). Their groups are JOINED to the level's own; the list never takes a group away, and a look the pack does not hold adds nothing. A form the pack names no row of (`event`, `helper`, `child`, `part`) falls to the look's `regular` row, as a line's group does. So a body an event or a helper brings stands at the level's start and is no longer met as a late asking. MEASURED Dec 5, 2026 by the director's own `levelBodies` for every level of the made data (`shownOf` of `pipeline/art/dev/levels.mjs`; the table below is made with it): the join adds no group to any level of land 1 today, since the pack holds no row of the three looks the director bears and the level's own readings do not (the Rookery Gargoyle, the Camp Looter, the Carrion-Crow Swarm: not painted). NOT DONE: `ahead` fetches by the next level's own readings alone; the app's caller does not hand the list yet (the scene's `levelLooks`, agent/scene-t49 f58369b8, is its source). | `partsOfShown`, `groupsOf(json, level, shown)`; `enter`, `bring`, `quiet` of `src/world/index.ts` |
| A line's group | the row of the pack's `looks` with the line's kind, look and form names the part, the part its group; a form the pack names no row for (`event`, `helper`) wears the look's `regular` row. | `groupOfLine` of `src/world/sheets/pack.ts` |
| The load | `enter('LA1.1')` of the door loads the base and that level's groups together. A sheet of the base that does not come fails the land, as before. `enter('LA1')`, the land's code alone, loads the land whole (a dev page, a measure). | `loadPack(pack, base, mipmaps, pick)` of `src/world/sheets/load.ts`; `enter(pack, base, mipmaps, level)` |
| The same level again | asks for no file and makes no texture: what stands is what the level names. A land that stands and is entered for another level keeps what both show, lets go what the new one does not, loads what it adds. | `bring` of `src/world/index.ts` |
| A frame of a group that does not stand | is not known: `frame(name)` and `frameInfo(name)` answer null, its lines are out of the register, the scene lays its stand-in. | `hold(json, groups)`, `holdGroup`, `dropGroup` |
| A body the list did not name | (a rule that births a body of no roster row, slot or fight of that level) is asked for at its first sight: the first `lookFor` that finds its line waiting loads its group. The stand-in shows until the sheet is decoded. Each such asking is kept in `askedLate()`. A KNOWN GAP: that sheet goes to the card in the picture that first draws it, not before the land's first step. | `sight` |
| A group that does not come | is no failed land: `enter` answers true, `missing(level)` is empty, `faults()` names it (`la1/<group>: why`), its bodies are stand-ins. It is asked again on a slowing clock: after `ASK_AGAIN_AFTER` askings of `lookFor` that found its line waiting, then after twice as many each time it fails again. src/ holds no clock, so the clock is the sight of the body. Never every picture. | `ask`, `ASK_AGAIN_AFTER` |
| The level ahead | `door.ahead(level)`, called by the app once when `level` is entered: the files of the groups the next level of the same land adds are asked of the net and dropped, so the browser's own store holds them. Nothing is decoded and no texture is made; the decode stays at that level's `enter`. Nothing after a land's last level. STATED, not measured on a host: whether the later load is served from that store is the host's cache headers'. | `fetchAhead` of `load.ts` |

What each level loads is kept in `pipeline/art/LEVELS.tsv` (a row a level: the bytes by the ledger's own count, the base, the groups, the land whole, the groups' names), made by `node pipeline/art/dev/levels.mjs --write` after `npm run art`; tests/world/sheets/groups.test.ts holds the file to the packs on disk and the made data. The game reads none of it: it is for the ledger and the played check.

T48's PACKING (Dec 5, 2026, written 10:23 AM MT; the lead's rulings of 9:17, 9:54, 10:04 and 10:21 AM MT). Land 1 takes six parts more: Castellan Vane (186 frames, 3 sheets, 36,503,552 B once loaded) with his pike wall (7 frames of the kind `solid`, so in the base, which grows by 65,536 B), the regular Battering Rammer without his 27 flash frames (54 frames, 2,539,520 B), the Brigand Quarrelmaster (46 frames, 4,947,968 B), the elite Ogre-Knight (171 frames, 10,518,528 B), the elite Brigand Crossbowman (62 frames, 5,111,808 B) and the Siege Sapper (34 frames, 724,992 B): 1,833 frames on 24 sheets, 31,015,192 B in files, 173,522,064 B whole. The heaviest level is LA1.10, Vane's own, with 135,543,952 B. The ledger counts a land by its heaviest level (the prober's row, `src/app/doorways/level-table.mjs`, from `LEVELS.tsv`): its peak is 280.6 MB of 300 and the iPad's played row 246.3 MB of 290 (MEASURED by `node src/app/doorways/picture-memory.mjs`; by the land whole the same pack would stand over the line). The Powder-Badger and the Fox Plunder-Rider are passed by (`held.json`, `passed`); each is packed on the lead's word, with a scratch pack's figures first. If the played check fails on a union, the lead's order of leaving is the Quarrelmaster first, then the Rammer.

NOT DONE: a painter's line is named by kind, look and form, with no picture, so the door finds ONE group for a line (`groupOfLine`: the first row of that look and form). When the first tougher form is painted its painter's line needs the picture in its name, or the two groups of one look stand and fall together: the bodies' builder's word.

NOT DONE: the app leaves a level before it enters the next (`WorldBoot.begin` of src/app/world.ts), so between two levels of one land the base and the shared groups are decoded again, as before the groups; `bring` keeps them where the app enters the next level without leaving.


## The groups of the shared pack: a weapon's pictures

The lead's ruling of Dec 9, 2026, 3:42 PM MT on the sheets builder's pick: "the weapon pictures in groups of the shared pack held from the weapon's taking"; "all groups stay held at load as today until the load in mid-run is measured". Why: every weapon's look lands in the shared pack, which is loaded whole for the whole game, and a run holds a few weapons of them.

| What | How | Where |
| --- | --- | --- |
| The table | `src/world/effects/held-by.json`, the effects painter's, beside the code that draws (his word of Dec 9, 2026, 10:53 PM MT; held by his `tests/world/effects/held-by.test.ts`): by a part's name either `"always"` or the ids of the weapons and fusions whose holding draws it (an evolved weapon keeps its id; a fusion is an id of its own). The packer reads it and writes no word of it; it moves in the commit that moves a painter. | `SHARED_GROUPS`, `SHARED_ALWAYS`, `sharedGroupsOf` of `pipeline/art/pack.mjs` |
| A group | a part of the shared pack the table names is a group of its own, by the part's name; its `weapons` ride in `groups{}` of the pack's JSON. An `"always"` part and a part the table does not name are of the base: drawn whatever the run holds (the rider, a status, a number, a part a painter falls back to). An `"always"` part is never put in a group: the painter's fall-backs are true only while it is held at load. A name that is no part of the shared pack is a fault of the pack. | `groupOf(part, shared)`, `buildAll` |
| The lay | as a land's: the base first, then each group on sheets of its own. No frame's name, size, anchor or pixel moves; only the sheet it lies on and its place. | `buildAll` |
| The load, today | the shared pack is entered with no level, so every sheet of it is loaded with it, the groups' too: ALL HELD AT LOAD, as before the groups. Nothing is loaded in mid-run. | `enter(SHARED)` of `src/world/index.ts`; `loadPack` with no `pick` |
| What a weapon's taking will ask | the groups whose `weapons` name the weapon. NOT CALLED by the game yet: it waits for the measure of a load in mid-run and for the scene's call. | `groupsOfWeapon` of `src/world/sheets/pack.ts` |
| Held by | `tests/world/sheets/shared-groups.test.ts`: the group of a named part, the lay, the frames unmoved, the table on disk against the pack on disk and the made data's weapons. | |

## The stages: LA1.10 never holds its middle fights and its lord together

RULED by the lead, Dec 7, 2026 (9:35 PM MT, (b): "STAGED LOADING: YES ..., in your narrow form, on LA1.10 alone";
11:33 PM, the form and the test rows (a) to (f); 11:40 PM, the contract and the last resort; 11:43 PM, the way
back; Dec 8, 12:30 AM, not under the Pause; 2:35 AM, the screen at rest and the last resort one sheet a
picture). The door's own words are in `src/world/index.ts` (THE STAGES OF A LEVEL) and `src/world/sheets/levels.ts`
(`STAGED`, `stagesOf`); `tests/world/sheets/staged.test.ts` holds every line below.

No two fights stand at once (game-plan/ENEMIES-bosses.md l.117; GAME-PLAN-exact-rules.md l.81), so the bodies of
the two middle fights and the body of the lord are never drawn together. The level's groups are read from the
made data by name (`src/data/levels.json`, the level's `fights`): `early`, the groups only the fights before the
last need (the Warchief, his standard, the Ogre); `late`, the groups only the last fight needs (the lord). A group
anything else of the level needs stands the whole level.

| | what stands on the card | when |
|---|---|---|
| the first stage | the base and every group of the level but `late` | from the level's start |
| the turn | `early` leaves; `late` is decoded from its kept bytes | once every fight before the last is in the state's `fightsDone`, at the first picture where the scene asked for no look of `early` for a whole picture AND a hand, a chest or a prompt stands (`run.overlay`; NOT the Pause, see below) |
| the last stage | the base and every group of the level but `early` | `late`'s sheets are given back to be sent, all in one picture, at the picture after the first one such a screen STANDS AT REST in (the page's word, see below); by the last resort one a picture inside the lord's warning's length; and at the picture of the warning's first step at the latest |

- **The bytes.** The files of `early` and `late` are fetched with the level and kept packed (`LoadedPack.keep`:
  a Blob a file, plain memory, no picture memory) for the level's whole stay; a kept group is decoded from its
  bytes (`createImageBitmap`, an `ImageSource` as the engine's loader makes one). The turn and the way back ask
  the net for nothing. A level that is not staged keeps no bytes.
- **No card work on a running field.** The leaving and the sending are done under a standing screen. THE LAST
  RESORT, where no such screen stood: one warning's length (`lord_entry_warning_s`, by name) before the lord's
  hour (`at_s` of the last fight, by name) `early` leaves and the decode begins; the sheets are given back ONE A
  PICTURE once they are decoded, inside the warning's length, so that no one picture of a running field carries
  them all (the lead, Dec 8, 2:35 AM, (3); the group stands as one, the loader's answer, and its sheets then go
  a picture each); what is not yet sent at the picture of the warning's first step is sent in that picture,
  before the scene draws it (ENEMIES-lords.md l.26: the lord stands at the gate from the warning's first step).
  A screen that rests in the middle of it takes what is left in one picture. While the Pause stands no work of
  the last resort is done (the wave clock stands there too): it goes on at the Resume.
- **The screen at rest** (the lead, Dec 8, 2:35 AM, (2)). The sending under a screen is one long picture (STATED:
  0.5 to 0.9 s on a software card); under a Level Up hand it fell in the middle of the hand's entrance, which
  stood still for it. So the sending waits until the screen stands at rest: a hand whose input has opened (its
  entrance, choice and swap over), the Treasure show past its reveal, a prompt at once. The hand's film is
  counted by the page (src/app/hand-moment), not held in the state: the page says it, the third thing of
  `tend(level, state, atRest)`. PICK: the sheets go in the picture AFTER the first one the page calls at rest (a
  prompt's too): what stands on the glass through a long picture is the picture before it, and sent in the first
  picture at rest the sheets held the last frame of the hand's entrance there (STATED by the probe's strip). The
  first picture at rest is drawn and shown, then the sheets go. The leaving of `early` and the decode do not wait for it. A screen that fell
  before it rested sent nothing; a page that says nothing has not said the screen rests. NOT BUILT, the next step
  if a real device or Brandon's eye shows a stand-still: one sheet a picture under the screen too.
- **Not under the Pause.** The picture after a long one is a stalled frame (src/app/frame-clock.ts, `next`);
  under a hand, a chest or a prompt the page tells the rules nothing of it (src/app/core.ts, `standsUnder`), under
  a Pause that stands it does, and a Resume pressed during the long picture is taken back by it (STATED by
  `tests/world/sheets/dev/staged-probe.mjs case=pause`). So the turn waits for a hand, a chest or a prompt, and a
  ride that meets none of them goes by the last resort. Opened only by the lead's word on that stall.
- **No picture ever missing.** A look of a staged group asked for while its group is not there is asked for in
  that asking (`sight`) and its sheets are given back as soon as they stand, whatever the field does.
- **The stage is read from the state alone** (`fightsDone`, `boss`, `clock.wave`, `run.overlay`, `run.pause`): a
  ride taken up after the Ogre's death loads `late` at the start and not `early`. The same level again (Retry,
  Restart) after the turn is brought back to the first stage from the kept bytes, by the door's `enter` (awaited
  before the ride's first step) or, where the page did not enter again, at the new ride's first `tend`.
- **The contract with the page** (`WorldDoor.enter(level, shown, ride)` and `WorldDoor.tend(level, state, atRest)`):
  the played game hands the ride's state (null at the press) at every beginning of a ride and calls `tend` once a
  picture before the scene is drawn, with its word whether the standing screen rests, sending what it gives back
  and telling `carded`. The answer of `enter` is
  waited for before the ride's first step and the page's clock begins anew at it (the picture its sheets are
  sent in is a first picture of `src/app/frame-clock.ts`: no step, the card waited for). THE DRIVEN DRIVE HANDS
  NOTHING: with no third thing the level is loaded whole, as before, and `tend` gives nothing.
- **The sums.** `node pipeline/art/dev/levels.mjs --write` keeps `pipeline/art/STAGES.tsv`, a row a stage (what
  the level holds of its land's pack in it, the groups away, the bytes kept packed); `LEVELS.tsv` still says the
  level whole. A staged level weighs its heaviest stage.
- **The dev build and the probe** (no part of the page's build): `tests/world/sheets/dev/staged.vite.config.mjs`
  builds the page with the probe's own door beside it; `tests/world/sheets/dev/staged-probe.mjs` measures the
  turn under each screen (`case=hand`, `chest`, `prompt`; `strip=DIR` keeps the browser's pictures across the
  long one), the way back (`case=retry`, `again=N` before a turn) and the last resort (`case=resort`) there.

## The device's largest picture

The plan cuts a sheet to 4096 px a side at most and names WebGL 2 as the base (game-plan/STORES.md l.175, l.174). STATED: WebGL 2 itself promises 2048 px and no more ([OpenGL ES 3.0](https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf), the least MAX_TEXTURE_SIZE); the survey of devices names none under 4096 today ([Web3D Survey](https://web3dsurvey.com/webgl2/parameters/MAX_TEXTURE_SIZE)). A texture over a device's side is not drawn, or is drawn black, and says nothing. So the loader asks the device (the lead's ruling of Dec 3, 2026, 5:52 AM MT, on WORLD 4's pick 1):

- `deviceSide()` of `src/world/sheets/load.ts` reads WebGL's `MAX_TEXTURE_SIZE` once, of a WebGL 2 context of its own on a canvas that is never shown, and lets that context go at once. Null under Node and on a page that gives no such context: then nothing is refused here.
- `loadPack` reads `pack.json`, which names every sheet's `width` and `height`, and refuses the pack where a sheet is over that side (`overSide` of `src/world/sheets/pack.ts`) BEFORE a sheet is asked for: no byte of a picture that could not be drawn is fetched. The words: `The pack la1 was not loaded: its sheet la1-0.webp is 4096 by 4056 px, and this device draws no picture over 2048 px a side (WebGL MAX_TEXTURE_SIZE).`
- The door (`install`) keeps the line in `faults()` as `la1: <the words>` and answers false to `enter`: the scene draws the land on its stand-ins. A pack whose sheets fit is loaded as ever, so on such a device the shared pack (one sheet, 2048 px wide) stands and the rider, his horse and the hits are painted.
- `holdSide(px)` holds the loader to a side for a test and for the proof's page; no part of the game calls it.

MEASURED (`node src/world/sheets/dev/side.mjs --box 743,77,983,347`, facts in `proof/device-side.json`; Chromium on software drawing, the wide window, seed 20261202, tick 1800, the app's door at `/assets/`): the device here answers 8192. Held to 2048: `ready` true (the shared pack), `enter('LA1.1')` false, one fault, the words above; asked of `/assets/` in all: `common/pack.json`, `common-0.webp`, `la1/pack.json`, and no sheet of `la1`; the level draws 395 parts, 133 of them pictures (the rider and his horse, 120 of them the lays of his hurt's outline; WORLD 7: 275 and 13), on the stand-ins' ground with the stand-ins' bodies. Asked anew (8192): the same door stands whole, 360 parts, 359 pictures. The still: `proof/Dusk Knight - the level through the door on a device held to 2048 px, la1 refused, seed 20261202 tick 1800 - 1920x1080.png`; beside the whole door at 400 percent: `proof/Dusk Knight - the door on a device held to 2048 px (left, la1 refused) and whole (right) at 400 percent - 1928x1080.jpg`. `tests/world/sheets/side.test.ts` holds it under Node with a page that answers a side of its own (7 tests).

What it does not do: it does not cut a land's sheets smaller for such a device (one set of sheets, work/SAMPLE-MAP.md l.216), and it shows the player no word; `faults()` is the app's to read.

## The lay

RULED (the lead, Dec 4, 2026, 2:32 PM MT; kit/addenda/028): a sheet is 2048 px a side at most in EVERY pack, the shared one and the lands' alike, and a body's layers lie on ONE sheet, a kind's keys together. `MAX_SIDE` of `pipeline/art/pack.mjs` is the data's `shipped_picture_side_max_px`, read by name from `src/data/settings.json`; `PLAN_SIDE` is the plan's ceiling `sprite_sheet_side_max_px` (game-plan/STORES.md l.175), read by name too. The packer types neither (`tests/world/sheets/lay.test.ts`, red first on the two typed lines).

How the frames are laid (`together` of `pipeline/art/lib/image.mjs`, `setOf` and `LAYERS` of `pack.mjs`):

- A SET is a key and its layers: `<part>/<key>` with `<part>/edge-<key>`, `flash-`, `rim-`, `head-` and `nohead-` where such frames stand. A name is taken for a layer only where what is left of it is a frame of the same part.
- A set is never cut: when a sheet is full, the next set goes to the next sheet with every frame of it.
- A KIND is a part (the text before the `/`). A kind's sets follow each other, so its sheets are a row and no sheet begins a kind before the kind before it is ended.
- Which sets a sheet holds is decided by the old way of the lay (`layBy`, the first of `LAYS`): every frame placed in a free rectangle, the lowest first and then the leftmost, the tallest frames first; tighter than shelves where the frames of one sheet are of many heights.
- THE TIGHTER LAY (the lead's word of Dec 6, 2026, 5:09 AM MT; `tightest`): the frames a sheet holds are then laid by EVERY way of `LAYS` (five orders: the tallest, the largest, the widest, the longest side, the longest way round, by three placing rules: the lowest free rectangle; the one that leaves the fewest rows; the fewest rows and then the snuggest fit) at every width from the packer's side down in steps of 4 px (`WIDTH_STEP` of `lib/image.mjs`, the lead's GO of Dec 8, 2026, 11:41 AM MT; until then at the widths of a power of two alone), and the fewest pixels are kept. Of two lays of the same pixels the first tried stays, so a sheet no way betters lies as it lay. Every frame keeps its size and its sheet: no picture is made smaller, only empty rows go.
- THE SHAKEN LAY (the sheets' builder's row, "the empty room of the sheets", the lead's word of Dec 10, 2026, 2:38 AM MT; `shaken`, which `together` calls where it called `tightest`): after the ways, from each of the 4 best lays of that field that are of different ways (`SHAKE_STARTS`), the ORDER of the frames is shaken: one frame is taken out of the order and put in at another place, the width is moved by up to two steps, and the lay is kept where the sheet is no larger; `SHAKE_WORK / frames` times a start (`SHAKE_WORK` 600,000 frames placed: a sheet of many frames is shaken less often). The fewest pixels of all are kept; where the shaking finds no fewer than the ways, the ways' lay stays as it was, and a sheet of one or two frames is not shaken. The numbers are a seeded row (`SHAKE_SEED`, the film's seed; no clock, no `Math.random`), begun anew for every sheet, so the same frames land in the same places on every machine. Every frame keeps its size, its sheet and its pixels: only where it lies changes.
- A tile that joins itself (`repeat`) keeps a sheet of its own, as before.
- TOLD BY ITS SIZE: no sheet takes the size of a sheet of a pack made before it (`told` of `pack.mjs`). The played check (`tests/doorways/picture-memory-check.mjs`, `land-held.mjs`) tells a land's sheets on the card by the sizes that are theirs and no other picture's; where two packs would lay a sheet of one size, the later one is made a clear row taller until its size is free. Two sheets of ONE pack may share a size. A sheet at the full side and a tile of its own cannot be made taller: such a pair is printed as a warning and the check is the one to be cured. MEASURED Dec 4, 2026, 8:50 PM MT: `la1-2` and `la4-0` were both 2048x2040 and the check was red in each window (8 of land 1's 9 sheets told); `la4-0` is now 2048x2041 (8,192 B more loaded, 4 B more in files) and `lay.test.ts` holds it (red first, 1 of 7).

`tests/world/sheets/lay.test.ts` holds it on the packed files (57 tests from Dec 8, 2026, 10 before; 91 from Dec 10 with the shaken lay's, below; the tighter lay's are the ways named and the fewest pixels kept at every width of the step, `together` laying each sheet the shaken way and never in more pixels than the tightest, the border on the packed files, and, a test a sheet, 46 of them, no sheet of the game's packs that any way of `LAYS` lays in fewer pixels at any width of the step; red first on Dec 8: those 46): the packer at the data's named side, under WebGL 2's promise and under the plan's ceiling; no sheet of the game's packs over the promise; the layers' names; no frame of any pack with a layer of its key on another sheet; a kind's sheets a row; sets whole.

MEASURED, THE SHAKEN LAY (Dec 10, 2026, `npm run art` on ad18bfdd's tree with the lay's code; 717 s on this machine; STATED, a scratch run: the shaking of land 1's 34 sheets alone took 256 s): 85 parts, 6 packs, 65 sheets, 3,247 frames, 62,727,726 B in files (before: 62,723,848; 3,878 B MORE to load, the sheets being lossless and a lay another row of bytes). Loaded: 286,835,776 B where 293,066,832 B were, 6,231,056 B back: land 1 whole 182,527,184 (before 186,786,128; 4,258,944 less), land 4 20,348,160 (536,768 less), land 5 19,552,064 (375,232 less), land 7 20,164,992 (447,232 less), land 8 20,622,720 (606,912 less), the shared pack 23,620,656 (5,968 less: one sheet lost the clear row that told it from a land's sheet of its size; no frame of it moved, the shaking bettered none of its sheets). All 3,247 frames are pixel for pixel the frames of the lay before, and the 3,238 that lie with others keep their border of 1 px; 2,622 moved on their sheet, none changed its sheet or its size; 43 of the 65 sheets were written anew. The ledger's peak (`src/app/doorways/picture-memory.mjs`): 292.2 MB of 300 MB (before 295.2); land 1 by its heaviest level LA1.10: 124,531,856 B (before 127,525,968; 2,994,112 less); the iPad's played sum 243.5 MB of the tripwire of 290 (before 246.5). What more work gives was measured on four of land 1's sheets before the pick of `SHAKE_WORK` (its comment in `lib/image.mjs`). `tests/world/sheets/lay.test.ts` holds it (91 tests): never more pixels than the tightest way and fewer on made lists, every frame whole and none over another, the same places for the frames in another order and once more; and ON THE PACKED FILES every sheet of 3 to 31 frames lies as `shaken` lays it, each frame in its place (21 sheets today; red first on 15 of them before the packing). A sheet of more frames is held by the ways alone (no way of `LAYS` lays it in fewer pixels): its shaking is the packer's minutes and no test's.

MEASURED, THE TIGHTER LAY (Dec 6, 2026, `npm run art` beside T51's third head, the tree d01f2a86 the lead tested for the landing; the same bytes as on the lay's own tree f9275d26): 65 parts, 4 packs, 41 sheets, 3,077 frames, 51,760,884 B in files (before: 51,806,808; 45,924 B less to load). All 3,077 frames keep their size and their sheet and are pixel for pixel the frames of the lay before; 2,373 moved on their sheet; 32 of the 41 sheets were written anew. The ledger's peak (`src/app/doorways/picture-memory.mjs`): 294,476,332 B of 300 MB, before 298,392,108: 3,915,776 B back. Land 1 by its heaviest level LA1.10: 139,502,736 B (before 143,385,744); land 1 whole 206,103,696 B (before 213,255,312); the iPad's played sum 252.9 MB of the tripwire of 290 (before 256.8). `proof/Dusk Knight - the tighter lay, two sheets of land 1 before and after - 2120x1506.jpg`: `la1-19` and `la1-1` at half size, before beside after.
MEASURED, THE LAY OF Dec 9, 2026 (widths in steps of 4 px and the border of 1 px; `npm run art` on 5a14557c, the sha of the Storm Falcons' frame, by the lead's order of Dec 9, 2026, 6:47 AM MT; the same lay was measured on Dec 8 on 6c46e032, the sha of the Censer's pack, and not taken): 76 parts, 6 packs, 47 sheets, 3,245 frames, 60,292,252 B in files (before: 60,363,542; 71,290 B less to load). All 3,245 frames are pixel for pixel the frames of the lay before, and each of the 3,244 that lie on a sheet with others has 1 px of its own edge around it (read from the sheets, frame by frame). 3,244 moved; ONE changed its sheet, `walls-la1/run_left_3_foot` from `la1-1` to `la1-0`, both of the land's base: with the thinner border the first sheet holds one set more by the old way of `together`. Loaded, before and after: the shared pack 16,252,928 and 15,679,296 B; land 1 whole 199,974,032 and 187,274,576 B; land 1 by its heaviest level LA1.10 135,978,128 and 128,014,416 B; `la4` 22,790,144 and 20,884,928; `la5` 21,463,040 and 19,927,296; `la7` 22,036,480 and 20,612,224; `la8` 22,499,328 and 21,229,632 B. The ledger's peak: 287,765,695 B of 300 MB, before 296,303,039: 8,537,344 B back. The cost: the lay tries up to 497 widths a sheet where it tried up to 6; `npm run art` took 10 min 5 s where it took 4 min 29 s (the Falcons' pack, the same machine, the same day), and `lay.test.ts` lays each sheet again in a test of its own (175 s for the file, run among its four folders).
WHAT A DRAWN STILL DIFFERS BY, MEASURED Dec 9, 2026 (`node src/world/sheets/dev/painted.mjs --door`, LA1.1 through the door, seed 20261202, ticks 1800 and 5400, the four windows, 23 to 77 bodies and 197 to 433 pictures a still; Chromium 156.0.8078.48 on software drawing; the tool drawn twice from one lay gave the same bytes on Dec 8, not drawn twice on Dec 9). NOT byte for byte: the lay of Dec 9 against the lay before differs on 1,935 to 3,328 pixels of a still (of 2,073,600 to 3,145,728), every one by ONE step of 255, none by two. THE CONTROL, the widths in steps of 4 px with the border left at 2 px (laid to `out/work/` alone): 1,778 to 3,082 pixels against the lay before, every one by one step; and the border of 1 px against that control 1,751 to 2,935, every one by one step. So what a still differs by is the rounding of a frame read at another place of a sheet, the floor of the seam proof (The border), and any lay that moves a frame has it; the border of 1 px adds nothing to it that the eye or the count can tell.
WHICH READER NEEDS A SIDE OF A POWER OF TWO: none. `src/world/sheets/load.ts` loads each sheet linear, with no mipmaps; only a tile that joins itself is set to repeat, and it lies on a sheet of its own (1094x1094 today, no power of two); the played check tells a land's sheets by their sizes (`told`), whatever they are; WebGL 2 holds a picture of any size. The widths stayed powers of two in the lay of Dec 6; widths in steps of 4 px are taken on Dec 8, 2026 (below).

MEASURED on the join's packs of trial/t43 (24523517, `npm run art`): `common` 255 frames on one sheet of 2048x1788 (3,732,162 B in files, 14,647,296 B loaded; at 4096: one sheet of 4096x1260, 20,643,840 B); `la1` 1,368 frames on 9 sheets (2048x2024, 2048x2048, 2048x2040, 2048x2028, 2048x2024, 2048x2032, 2048x2012, 1024x80 and the floor's repeating base 1094x1094; 20,987,428 B in files, 121,506,960 B loaded; at 4096: 3 sheets, 120,130,704 B); `la4` 309 frames on 3 sheets (2048x2040, 2048x2000, 1024x632; 4,602,982 B in files, 35,684,352 B loaded; at 4096: one sheet, 34,013,184 B). Frames with a layer on another sheet: 0 (the first cut at 2048 by shelves: 32 in `la1`).

### A sheet and the card

A sheet goes to the card the first time a picture is drawn from it, and PixiJS lets the card's copy go again when nothing drew from it for a minute of the machine's clock (`GCSystem`, `gcMaxUnusedTime`). With a land on eight sheets a sheet is first used, or used again, in mid play. Two things hold against it:

- (a) A sheet is never let go while its pack stands. `loadPack` sets `autoGarbageCollect` false on each sheet's source after the load (a picture made from an image answers true whatever `data` asks: `ImageSource` writes it after its options). `release()` lets the sheet go with its pack. `tests/world/sheets/keep.test.ts`, red first.
- (b) The door names the sheets that stand: `sheets(level)` of `install()`, the shared pack's first. The loader holds no renderer and sends nothing; the one who holds it sends each sheet after `enter(level)` and before the land's first step. `missing(level)` names the packs of a level that are on the door's list and do not stand.

### The cost of the drawing

`node pipeline/art/dev/draws.mjs --replay <stored ride> --from <step> --pictures 100 --blind [--packs <folder>] --label <name>` plays a stored ride on the built page in a window of `config/showcase.json` and reads, a picture: the draw calls and the time. The way to the step is not drawn (`--blind`: a draw call to the window is counted and not handed on) but for its last 120 steps. After each picture the tool waits for the card itself (the context's `finish` and one pixel read back). `--finish-only` is the clock as it was first built: on a software card `finish` returns before the picture is drawn, the page runs ahead of the card, and the wait for the whole queue falls on one later call (`msOwedAfterTheLast` of the record names what the card still owed). Every upload, every picture let go and every program made is logged with its step (`toTheCard`); every picture of the way and of the measure over 50 ms is named with the calls that held it. `--packs` answers `common` and `la1` from another folder, so that two lays are measured under one build. Records in `out/work/draws/` (not committed).

## The check

`npm run art -- --check` exits 0 only when all of these hold. It reads; it encodes nothing.

1. Every manifest is well formed and every file it names is there.
2. Every frame a manifest names is in its pack's `pack.json`.
3. Every source's sha256 in `pack.json` is the source's sha256 now, and `pack.json` names no source that no manifest names.
4. Every original a manifest names stands in `pack.json` with its sha256 of now (an original that has changed is named: it is never changed), and `pack.json` names no other.
5. Every packed file is the one `pack.json` names (sha256), with the size it says.
6. No sheet is over the packer's side (`MAX_SIDE`, the data's `shipped_picture_side_max_px`: 2048 px).
7. No file is of the limit of `config/showcase.json` `repo.maxFileMb` (50 MB) or more.
8. No file lies in a pack's folder that `pack.json` does not name, and no pack is left that no part goes to.

A folder of `assets-src/` with no `part.json` is a NOTE, not a fault.

The check also holds `src/world/sheets/packs.json` to the packs on disk. A folder of `public/assets/` is this pack's when its `pack.json` names its `packer` by number. Any other folder (none, or a `pack.json` whose `packer` is a word: the interface kit's `public/assets/ui/` with `"packer": "ui_kit"`, agreed with the screens' helper and the kit's builder on Dec 3, 2:36 and 2:45 AM MT) is another script's: the check leaves it alone with a note, the pack never writes in it or removes it, and no part may name a pack after it.

## The measure of the texture format

kit/06-ASSETS.md l.354 leaves the format UNKNOWN; the mapper's pick D7 (work/SAMPLE-MAP.md l.216) is lossless WebP.

MEASURED Dec 3, 2026, `node pipeline/art/measure.mjs`; headless Chromium 159.0.8154.6, software drawing. Samples: six painted cut-outs of round 6 packed to one sheet of 1024x408 with alpha, and a painted flat floor of 940x1673, opaque (read from git by blob, not copied). Load: the file fetched from this machine and decoded to a bitmap, the median of 21. Colour off: the largest channel's difference to the source, colour times alpha, of 255.

| Sheet | Format | Bytes | Load ms | Encode ms | Colour off, mean | Colour off, max |
| --- | --- | --- | --- | --- | --- | --- |
| bodies | PNG (Node) | 428,452 | 10.3 | not timed | 0 | 0 |
| bodies | PNG (Pillow, optimize) | 425,726 | 10.1 | 129 | 0 | 0 |
| bodies | WebP lossless, method 6 | 316,308 | 12.7 | 3,596 | 0 | 0 |
| bodies | WebP lossless, method 4 | 322,154 | 12.6 | 239 | 0 | 0 |
| bodies | WebP lossy 90 | 126,636 | 15.5 | 3,984 | 9.88 | 87 |
| bodies | WebP lossy 75 | 91,946 | 12.7 | 3,981 | 13.48 | 105 |
| floor | PNG (Node) | 3,073,102 | 37.7 | not timed | 0 | 0 |
| floor | PNG (Pillow, optimize) | 3,058,888 | 33.5 | 436 | 0 | 0 |
| floor | WebP lossless, method 6 | 2,431,392 | 61.5 | 8,774 | 0 | 0 |
| floor | WebP lossless, method 4 | 2,482,446 | 60.2 | 439 | 0 | 0 |
| floor | WebP lossy 90 | 586,946 | 50.4 | 636 | 4.82 | 59 |
| floor | WebP lossy 75 | 292,658 | 32.5 | 471 | 7.86 | 73 |

The edge at 100%: `proof/Dusk Knight - texture format, the edge at 100 percent - 956x322.jpg`. Three pairs from left to right: lossless, lossy 90, lossy 75; each over mid grey and over a dark ground; under each, its upper left corner four times larger. The sheet is a JPEG of quality 92 by the lead's rule, so the numbers above, taken on the pixels, are the measure; the picture shows the kind of harm.

What it shows:

- Lossless WebP is 25% under PNG on the bodies and 19% under on the floor, pixel for pixel the same.
- It loads 2.3 ms slower on the bodies' sheet and 22.5 ms slower on the floor, once, when a land is entered.
- Lossy WebP is 2.5 to 3.5 times smaller on the bodies but moves the colour by 10 of 255 in the mean; in the crop the orange of the wing is washed out. The alpha was kept lossless in these files, so the outline is the same.
- On the opaque floor, lossy 90 is 4.2 times smaller than lossless and moves the colour by 5 of 255 in the mean.
- Method 6 is 1.8% (bodies) and 2.1% (floor) smaller than method 4 and takes 15 and 20 times as long to write.

RULING (mine, the order of Q1 gives it to the measure):

- Every sheet with alpha is lossless WebP. D7 stands.
- Written with method 4, effort 75.
- A floor is lossless by default. `"lossy": <quality>` on an `alone`, `opaque` frame is there for a floor whose bytes rule; the floor builder and the lead decide when a land's floor bytes are known. No frame with alpha can take it.
- PNG stays as `--format png`, for a machine with no Python.

UNKNOWN: the load time on a phone and on a graphics card (measured here in software only). MEASURED on the pack cut for the round after the ninth (Dec 12, 2026, 6:57 PM MT; held to the packs by `tests/world/sheets/pack-md-bytes.test.ts`, the keeper's row O3002; the ONE pack of the sixth round, Dec 11, 2026, gave la1 42,393,101), the bytes of a whole land, its sheets and its `pack.json`: la1 42,192,530 (34 sheets 41,142,858, `pack.json` 1,049,672); la4 4,216,473; la5 3,610,998; la7 4,073,883; la8 4,046,945.

## PAINTED 1 and WORLD: the floor, the props and the bodies through the whole path

WORLD 14 (on main fc03d98d, t34 landed, over WORLD 13 rev 2: the screens' rev D2 3b2b07e3, whose 87 layouts of `remap_keys` and `settings` are a source of the kit's register; FX 19 rev 2 3370bb09; RIDER 15 96bccbf6; the kit's f4f49551, KIT 14; the floors' 2a52e3db) packs one frame anew, `fx-trail/trail`, cut again by the effects' script, its box unmoved: `common-0.webp` stays 2048x1780 and is 2,860,716 bytes (WORLD 13 rev 2: 2,864,596), the pack 16,648,668 bytes (16,652,548), THE FIRST LOAD 2,915,755 bytes (2,919,635); `la1`, the ledger and every still stand to the byte; `npm run kit` on the tree that holds the 87 layouts left `kit/register.json` and `pack.json` as they were (185 parts on 174 pictures, 178 files, 23,022,469 bytes); KIT 14 then took the band off the 7 frames that cannot be read (the register and `pack.json` alone moved: 178 files, 23,021,707 bytes; no picture). `reduceMotion` and `hitTint` are plain keys of the door's FLAG (main's scene holds both) and `AHEAD` is empty. WORLD 13 rev 2 (WORLD 13 and FX 18 8bb40996, FLOOR 9 52410f3d, MARKS 17 1febd7cc) packs one frame more, `fx-censer/wisps`: `common` 137 frames, `common-0.webp` 2048x1780, 2,864,596 bytes, 14,581,760 bytes of picture memory once loaded (WORLD 11 to 13: 136 frames, 2048x1740, 2,805,202, 14,254,080), `common/pack.json` 55,039 (54,694); the pack 1,158 frames, 16,652,548 bytes; THE FIRST LOAD 2,919,635 bytes (WORLD 11 to 13: 2,859,896); `la1` as WORLD 13's. WORLD 13 (on main f7c9f80a over WORLD 12: FLOOR 8 6652b020, which holds FLOOR 7, RIDER 14 b7c947da, the kit's a057d358, the bodies' 9ce0660c) packs FLOOR 8's eleven decals made again (`paving_a` to `paving_f`, `wear_a` to `wear_e`) and the three gems made again, no frame name new or gone: `la1-0.webp` stays 4096x4056 and is 12,115,908 bytes (WORLD 12: 12,178,812), `la1/pack.json` 446,963 (446,944), the pack 16,593,154 bytes (16,656,058), the level's start 14,234,915 (14,297,800); `common` and the first load stand to the byte; the stills and the script's bytes below are WORLD 13's and the table's la1 bytes are WORLD 11's but for these. WORLD 12 (on main f7c9f80a, t33d landed; RIDER 13 912a71eb, the giants' 044c15cb, BODY TOP a9c8eeae, the kit's ca531dde) changes no packed file: the table, the first load and the files' bytes below stand to the byte (`git diff f53d2864 -- public/assets` empty); the script and the stills are WORLD 12's. MEASURED on the joined rev of WORLD 11 (WORLD 10 rev 2 d867e296 and, on top of it, main 3717e06c (one file of research/ more), the rider's ab4a99b2 (RIDER 12: 4 new keys, `mount-destrier` `horse-rear-1`, `horse-rear-2` and `rider` `fall-1`, `fall-2`, each with its `edge-` and its `flash-`: 12 frames, which took `common-0.webp` from 2048x1756 to 2048x1832 and the pack from 1,145 to 1,157 frames), the effects' e94bc65e (FX 17 rev 2: of `fx-rings` the frames `spark` and `dash` are new and the closed rings `heal` and `level` are gone, so the part still has 5 frames and the sheet went from 2048x1832 to 2048x1740, lower than WORLD 10's; the look `spark`/`smite` is named), the kit's 33dcbe0a (KIT 8: the licence's frame with its `from`; the gloss commit c6f21ca8: `bar.fill.gold` gives its gloss; KIT 9: the dead plates' standing check; `public/assets/ui/` by `npm run kit`: 182 parts on 171 pictures, 6 by code, 1 lacking, 175 files, 22,520,560 bytes; no picture changed; rev 2: KIT 10 c40bbb15, the two dead plates' rows say `painted_as`, and the screens' tip 87234d42 merged in, whose layouts of `evolution` are a source of the register: 22,520,645 bytes), the marks' 64ec6c8d (MARKS 16 over MARKS 15: the four neutral families of R71, the bracket in form B, the coming cue clear of the health mark and under the top strip; no picture), the bodies' b1c59adb (BODY ICE: the veteran's ring, the ice block of a Freeze by code, the hit under `sink.flashing`; no frame), the giants' f443f1dc (its pair: the bodies' `hitLookOf` and `reducedHitTint`; no frame) and the floors' 918f8fa0 (FLOOR 6: a test of the Courtyard's pillars; no frame). `npm run marks`: PASS, 345 pictures read, 0 not read, 0 faults (FX 17's first rev c9b265ec was a FAULT there: its new row named the original with no model; cured in its rev 2). The table's row `common` is WORLD 11's; the row `la1` did not move. What WORLD 10 held, as it was written then: WORLD 9 13f452fb and, on top of it, WORDS 1 2c7b2bee merged in (its layouts are a source of the kit's register, which was made anew on that tree; rev 2 d867e296: the kit's c6f21ca8 packed), main 470a8a74 (T32 LANDED, Dec 3, 12:48 PM MT: of the stills the level two minutes in moved by bytes, 5,148,917 to 5,149,291, the others are the same to the byte) and the kit's 596cad74 (KIT 7: each picture of the kit carries its `hold`, "run" or "menus", in `kit/register.json` and on its row of `public/assets/ui/pack.json`; two pairs of the same bytes ship as one file each; `public/assets/ui/` by `npm run kit`: 182 parts on 171 pictures, 6 by code, 1 lacking, 175 files, 22,520,070 bytes; run 117 pictures, menus 54). No source of the pack moved by them: `npm run art` left every packed file as WORLD 7 has it. `npm run marks`: PASS, 343 pictures read, 0 not read, 0 faults (judged on the staged tree: it names the files of public/ by git's index, so a file the kit's run removed is a fault until its removal is staged). The door's FLAG carries `hitTint` beside `reduceMotion`, both read by name (`AHEAD` in `src/world/sheets/words.ts`). What WORLD 9 held, as it was written then: WORLD 8 bc9c8a4d and, on top of it, main d6a3d888 (text records of the kit and of the progress alone), the kit's 013fa433 (KIT 6 rev 4: the wells' masks of the tracks, a row for `knob.round`; `public/assets/ui/` by `npm run kit`: 182 parts on 173 pictures, 6 by code, 1 lacking, 177 files, 23,043,253 bytes), the rider's 18f9fdd6 (RIDER 10: the painter reads the contract's `turnFrom`) and the marks' 4e111960 (MARKS 14: the look `neutral` of the row warning, the bracket in tan; no picture). No source of the pack moved by them: `npm run art` left every packed file as WORLD 7 has it, and every still is the same to the byte as WORLD 8's. `npm run marks`: PASS, 343 pictures read, 0 not read, 0 faults. What WORLD 8 held, as it was written then: WORLD 7 c53cf967 and, on top of it, main 34a176cf (T31 LANDED 2b954df4, Dec 3, 11:01 AM MT, and two text records of the kit), the kit's 212e8161 (KIT 6 rev 3 over rev 2a ba186153: Pause, every painted icon of the carried screens, the sixty parts; `public/assets/ui/` by `npm run kit`: 181 parts on 167 pictures, 6 by code, 1 lacking, 171 files, 23,012,752 bytes), the marks' 96ec3bdc (MARKS 10 to 13: every row registered guarded, the row ring/coming, the screens' floor fields, the solid's broken bracket, the ring of a hit on the rider let go; no picture), the effects' 9ba58d9f (FX 16: the statuses and the Blight Curse's shape named; no new frame), the rider's 02c2232a (RIDER 9: the hurt's outline of kit/addenda/012 rule 7, steady under Reduce Motion; `FLAG` carries `reduceMotion` for it, read by its name). No source of the pack moved by them: `npm run art` left every packed file as WORLD 7 has it. `npm run marks`: PASS, 342 pictures read, 0 not read, 0 faults. What WORLD 7 held, as it was written then: WORLD 6 4ae95788 and, on top of it, main d2f4fe5b (T30 LANDED, Dec 3, 9:08 AM MT: the run of the seed moved again, so every still was taken again), the effects' a8bbea84 (FX 15 over FX 14 98c7a044: the frame `trail` names its anchor and the painter reads the trimmed frame; FX 14: `fx-trail`, one frame, the eighteenth part of the shared pack, which took `common-0.webp` from 2048x1744 to 2048x1756 and the pack from 1,144 to 1,145 frames), the kit's 87d038f1 (KIT 6 rev 1 over KIT WELLS 1a2cfc74 over KIT 5 5ec532ee: `public/assets/ui/` by `npm run kit`, 74 parts on 67 pictures, 71 files, 11,555,434 bytes; KIT 4 was 56 files, 8,733,919) the marks' e818fa33 (MARKS 9: the row ring/going, the gold cue of an elite going off; no picture) and the giants' f2b5dc9b (over 2a77aebe: tools of the proof's page and proofs alone; no packed file moved by it). `npm run marks`: PASS, 246 pictures read, 0 not read, 0 faults. Twenty-seven parts are packed; in the table below the row `common` is WORLD 7's and the row `la1` did not move. What WORLD 6 held, as it was written then: WORLD 5 86378726 and, on top of it, MARKS 8 90df7886 (with MARKS 7 746a7efd), FX 13 38d55968, BODY CROSSING d63a51c8, RIDER 8 4df09352 and FLOOR 5 rev 4 f0c24e39 (the floor test's line back): no source of the pack moved by them, `npm run art` left every packed file as it was; the stills were taken again and one moved by bytes, the level two minutes in): main 7fcf9876 (T29 LANDED: SCENE 21, ENEMIES ACT, WEAPONS 4, DV18; the run of the seed moved, so every still was taken again) with the giants' 189ad0e2 (OGRE 2 and OGRE 3: the Captain's rally-strike cut again, the Ogre's charge-strike in 5 keys, 159 frames; GIANTS CODES: each card shows its own keys, a first loop's tell is reckoned from the item), the bodies' d63a51c8 (BODY CROSSING and BODY CUTS over BODY HEADS over BODY CLIPS: each elite's own clips, 31 keys and 109 frames of the head's layer; the elite hound's landing key painted again), the effects' 38d55968 (FX 6 to FX 13: eight new parts in the shared pack, the last the Sunderlance's burst; the rings of kind `ring`, the weapons on kind `shape`, the thinning by `graphics_quality`), the rider's 5fe0dca2 (RIDER 6: the flip never of no width; RIDER 7: `sinceBefore` read from the contract; RIDER 8: the scene's `turnFrom` read where the item carries it), the kit's 9209210e (KIT 4: `public/assets/ui/` by its own script, 56 files, 8,733,919 bytes, the guide arrow and the close icon as pieces), the floors' f0c24e39 (FLOOR 4, the paving anew; FLOOR 5 rev 2 0a4b3886, the Courtyard's pillar from its second take; and the painter lays the pillar) and the marks' 90df7886 (MARKS 5: the health mark painted beside the numbers; MARKS 6: the look `entry`, and a look unknown never throws; MARKS 7 and 8: round ends for a swept shot's line, and only where the data's shape is `line`). `npm run marks`: PASS, 229 pictures read, 0 not read, 0 faults. Twenty-six parts are packed; the table below is WORLD 5's. What WORLD 4 held, as it was written then: main 4d7e88cd (T26: the run of the seed moved with the data set DV16, so the stills were taken again; the packs' bytes did not move), the floors' 6fa34936 (FLOOR 3 8ee6575f: the base in one layer of 1,094 px, the wear, the slabs; before it FLOOR 2, the props and their breaking, the gold, CHEST, SOLIDS, GEMS and LOOT 2: PA3's three gems, FLOOR LAND), the bodies' 11dd6563 (BODY RIM, BODY WINGS, BODY ELITE: the elite of both regulars with a death of its own; BODY CREST: each elite's head as a layer of its own, 81 frames more an elite), the giants' f7d52ed4 (GIANT 2, the Siege-Breaker Ogre, 150 frames, and the Ironclad Captain, 168 frames), the marks' 43ae036b (MARKS 4, its proofs moved to `assets-src/marks/proof/`; MARKS 3: the hazard, the warning, the arena, the ring of a hit on the rider, by code, with the plan's dark rim; the field's numbers on the kit's digits), the effects' 40eb9895 (FX 5: `fx-steel`, `fx-greatsword`, `fx-lance`, `fx-flail` and `fx-longbow`, in the shared pack; the Giant's death spray by code), the rider's 3a7ff491 (RIDER 4 on RIDER 3: the cape's edge and fall, the halt keys anew, the cape's look by name) and the kit's 6a27cc69 (`ui-kit` in the shared pack; `public/assets/ui/` by its own script, 54 files, 8,721,844 bytes, the face's licence `fonts/OFL.txt` beside the face) and the tools' b8208bd2 (BUILD LICENCE, on MARKS KIT c80eb0c4 and MARKS FLOOR: without it the build refuses the licence's two addresses). `npm run marks` (the tools builder's): PASS, 195 pictures read, 0 not read (WORLD 3 e5031175: 102 pictures, 0 faults). `npm run art` packs eighteen parts of `assets-src/` (WORLD 2, 54c7c73c: five parts, `la1` 157 frames, `la1-0.webp` 2048x688, 1,297,186 bytes, 11,926,160 bytes of picture memory; `common` one frame, 632 bytes. WORLD 3, e5031175: eleven parts, `la1` 424 frames, 4096x1764, 5,447,858 bytes, 35,191,440; `common` 70 frames, 481,396 bytes, 3,080,192):

| Pack | Parts | Frames | Sheets | Bytes | Picture memory once loaded |
| --- | --- | --- | --- | --- | --- |
| `la1` | `body-la1-boar-raider` 69, `body-la1-boar-raider-elite` 202, `body-la1-gargoyle-hound` 69, `body-la1-gargoyle-hound-elite` 202, `body-la1-giant-boar-raider` 99, `body-la1-ironclad-captain` 168, `body-la1-siege-breaker-ogre` 159, `floor-la1` 31, `props-la1` 22 | 1,021 (WORLD 4: 911) | `la1-0.webp` 4096x4056, 12,178,812 (WORLD 4: 4096x3708, 10,736,156); `la1-1.webp` 1094x1094 (the floor's base tile, alone and opaque), 1,672,044 | 13,850,856 | 71,240,848 (WORLD 4: 65,539,216) |
| `common` | `body-common` 1 (made by code), `fx-bell` 2, `fx-bulwark` 1, `fx-censer` 1, `fx-curse` 2, `fx-fireball` 3, `fx-flail` 2, `fx-greatsword` 9, `fx-horn` 4, `fx-lance` 3, `fx-longbow` 1, `fx-rings` 5, `fx-steel` 12, `fx-sunder` 1, `fx-trail` 1, `mount-destrier` 48, `rider` 27, `ui-kit` 13 (made by code) | 136 (WORLD 10: 124; WORLD 6: 123; WORLD 4: 104) | `common-0.webp` 2048x1740, 2,805,202 (WORLD 10: 2048x1756, 2,964,290; WORLD 6: 2048x1744, 2,914,726; WORLD 4: 2048x780, 940,236) | 2,805,202 | 14,254,080 (WORLD 10: 14,385,152; WORLD 6: 14,286,848; WORLD 4: 6,389,760) |

`la1/pack.json` holds 90 originals by path and sha256, `common/pack.json` 25, and every frame a `from`. `npm run art -- --check`: 27 parts, 2 packs, 3 sheets, 1,157 frames, 16,656,058 bytes, whole, exit 0 (WORLD 10: 1,145 frames, 16,815,146 bytes; WORLD 6: 26 parts, 1,144 frames, 16,765,582 bytes; WORLD 4: 18 parts, 1,015 frames, 13,358,842 bytes). The land's first sheet stands 4,056 px high of the 4,096 a sheet may be (game-plan/STORES.md l.175; WORLD 4: 3,708): 40 px are left, so the next part of land 1 opens a sheet more, which the pack does by itself (`shelves`, held by `tests/world/sheets/pack.test.ts`). A level of land 1 holds 85,494,928 bytes of picture memory of the two packs (WORLD 10: 85,626,000; WORLD 6: 85,527,696); the ledger `pipeline/PICTURE-MEMORY.tsv` (`node src/app/doorways/picture-memory.mjs`, `--check` PASS) counts every picture under public/, the kit's 171 with them: the base 172 files, 128.5 MB; LA1 2 files, 71.2 MB; the peak 199.7 MB (WORLD 10: 174 pictures, the base 128.6 MB, the peak 199.9 MB; WORLD 8: 170 pictures, the base 128.3 MB, the peak 199.5 MB; WORLD 7: 70 pictures, the base 68.3 MB, the peak 139.6 MB: the step is KIT 6 rev 3's hundred pictures more; WORLD 6: 55 pictures, the base 55.6 MB, the peak 126.8 MB; WORLD 4: 113.2 MB; the plan's danger line is about 300 MB, game-plan/STORES.md l.175). The elite's frames are the regular's keys again at the Elite's length with a rim by code (STATED by the bodies' builder): with the Giant they are most of what `la1-0.webp` grew by. The Giant's 99 frames took the sheet from 2048x1652 (2,763,618 bytes, before the giants' rev) to 4096 wide, the widest a sheet may be (game-plan/STORES.md l.175); when it is 4096 high too the packer opens a third sheet.

THE FIRST LOAD is 2,859,896 bytes on WORLD 11, 154,567 less than WORLD 10's (RIDER 12's 12 frames took it to 3,133,712: the sheet 114,708 bytes more, `common/pack.json` 4,541 more; FX 17's two closed rings gone and two small pieces in took the sheet down by 273,796 and `common/pack.json` by 20). It was 3,014,463 bytes on WORLD 7 to WORLD 10 (FX 14's `fx-trail` took it from 2,964,284: the sheet 49,564 bytes more, `common/pack.json` 615 more, 5 of them FX 15's anchor). It was 2,964,284 bytes on WORLD 5 and WORLD 6 (WORLD 4: 980,473): the effects' eight new parts of FX 6 to FX 12 (`fx-bell`, `fx-bulwark`, `fx-censer`, `fx-curse`, `fx-fireball`, `fx-horn`, `fx-rings`, `fx-sunder`, 19 frames) took the shared sheet from 2048x780 to 2048x1744 and from 940,236 to 2,914,726 bytes; the weapons' pieces among them are named on the scene's kind `shape` by FX 7 (in the effects' 57bcf9a2; STATED by the effects' painter, Dec 3, 7:52 AM MT). They stay in `common` by the lead's ruling of 5:52 AM MT (pick 2), and the first load's bytes are named in every report. Before that it grew most by FX 3: `fx-greatsword`, 9 frames at 300 px that no run draws until the scene lists the weapon's shape, is 354,556 bytes of the shared sheet; the kit's 13 frames (the digits and the health bar) are 32,030. FX 5's three parts and RIDER 3's new frames add 72,254 bytes to the shared sheet together (867,982 to 940,236).

HELD BACK: `pipeline/art/held.json` names frames the pack does not take, each row with its reason. Empty today. It was made for the gems: HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, ruling 2) took the red gem and the green cluster out and asked that the three gems be retaken to PA3 before any gem is packed; the row held `props-la1` `gem_tier0`, `gem_tier1`, `gem_tier2` back from 3:50 AM MT until the floors' 0a2fa363 brought the cyan shard, the violet diamond and the emerald peaks (MEASURED: my look at the three files and the still of tick 7200). How a row works: the part's files stay as their painter wrote them; `npm run art` leaves the frames and every look that shows one out, `pack.json` names those looks under `held`, the door gives a painter named by code for such a look no place (`heldBy` of `src/world/sheets/pack.ts`), and the scene lays its stand-in; `--check` faults a held frame that lies in a pack (`tests/world/sheets/held.test.ts`).

What the page asks for, MEASURED as the files' bytes (a host may send the JSON smaller):

| When | Files | Bytes |
| --- | --- | --- |
| the page's first load (`install()`): the shared pack | `common/pack.json` 154,905, 19 sheets 6,661,422 | 6,816,327 (the pack cut for the round after the ninth, Dec 12, 2026; the ONE pack of the sixth round, Dec 11, 2026: 6,795,482; WORLD 14: 2,915,755 with one sheet; WORLD 13 rev 2: 2,919,635; WORLD 11 to 13: 2,859,896; WORLD 2: 1,427; WORLD 3: 508,671; WORLD 4: 980,473; WORLD 6: 2,964,284; WORLD 10: 3,014,463; the rider, his horse, the effects and the field's digits lie in it) |
| the page's first load: the code of `src/world/` in the page's script: `node src/world/sheets/dev/bytes.mjs` (the door bundled and minified by esbuild; of the bundle only what comes of files under `src/world/`: the data, the sim and PixiJS are in the page already) | | 591,868 (the ONE pack of the sixth round, Dec 11, 2026; WORLD 2, 54c7c73c, by the same script: 22,343; WORLD 3: 62,074; WORLD 4: 83,942; WORLD 6: 103,637; WORLD 7: 107,754; WORLD 8: 117,029; WORLD 10: 117,583; WORLD 11 rev 2: 126,446; WORLD 12: 128,061; WORLD 13: 128,682; WORLD 13 rev 2 and WORLD 14: 130,152): bodies 183,223, marks 140,116, effects 116,152, floors 107,430, rider 19,121, the sheets 13,976, the door 11,850 |
| the level's start (`enter('LA1.1')`): the land's pack | `la1/pack.json` 1,049,672, 10 of the 34 sheets (the base's and those of the level's own bodies: `la1-0`, `-1`, `-2`, `-5`, `-6`, `-17`, `-18`, `-20`, `-23`, `-28`) 16,563,516 | 17,613,188 (the pack cut for the round after the ninth, Dec 12, 2026; the ONE pack of the sixth round, Dec 11, 2026: 17,804,091; WORLD 14: 14,297,800 with two sheets; WORLD 2: 3,568,667; WORLD 3: 7,839,645; WORLD 4: 12,818,655; the step of WORLD 5 is BODY CLIPS, 49 frames more an elite, the Ogre's 9, the pillar's 3 and FLOOR 4's paving) |

The door's `install()` asks no file of the `la1` pack; the app asks the land's list at the Title by the door's word `warm` (`src/app/game.ts` l.666, READ, not seen on a page by the sheets' builder), so the land's files are on the net before a level's start. What `install()` itself loads is the shared pack: what every land shows (the rider, the horse, the hits) lies in `common` by its painters' choice, and the door loads `common` at boot. Of the level's start, 1,793,078 bytes are the floor's one base tile (`la1-2.webp`), kept lossless; the floors' builder may set `"lossy": 90` on it (the measure of the texture format: about a quarter of the bytes, colours off by 4.82 of 255 on the mean), which is its choice and Brandon's eye, not the pack's.

The stills are of the real level at the wide window (1920x1080), seed 20261202, cap row `computer`, on this page's own rider (a slow round; `src/world/sheets/dev/level.ts`), each tick stilled twice: with nothing entered, then with the pictures. Nothing else differs between two pictures of a pair.

| What | Command | Tick | Bodies | Stand-in: bytes, parts | Painted: bytes, parts, of them pictures |
| --- | --- | --- | --- | --- | --- |
| the Boar Raider (PAINTED 1): `installBodies()` and `enter` of `common` and `la1`, the floor's painter not named | `node src/world/sheets/dev/painted.mjs --what "Boar Raider"` | 1800 | 27, all `enemy_la1_boar_raider` | 101,332, 297 (before main f7c9f80a: 100,545, 295) | 210,489, 165, 78 (WORLD 12: 210,533; before main f7c9f80a: 209,768, 163) |
| the floor and the Boar Raider (WORLD): the app's door, `install('/assets/')` and `enter('LA1.1')` | `node src/world/sheets/dev/painted.mjs --what "floor and Boar Raider" --door --box 743,77,983,347` | 1800 | 27 | 101,332, 297 | 5,222,438, 359, 358 (WORLD 12, before FLOOR 8: 5,165,931, 360, 359; WORLD 7: 240, 239; the 120 more are the lays of the rider's hurt outline, RIDER 9; the rider and his horse painted; the floor FLOOR 4's paving) |
| the level through the door two minutes in | `node src/world/sheets/dev/painted.mjs --what "the level through the door" --door --at 120` | 7200 | 91, all painted: 66 Boar Raiders, 24 Gargoyle Hounds, 1 Ironclad Captain | 149,381, 824 | 5,195,621, 496, 443 (WORLD 13, before FX 18: 5,200,979, 497, 444; WORLD 12, before FLOOR 8's layout of the paving: 5,148,637, 503, 450; WORLD 11, before main f7c9f80a: 5,149,316 and 449 pictures: the ring of a hit on the rider, `level.ring`, is a picture since that main, MEASURED on 85c97db0 with no rev of WORLD 12; 6 stand-ins named where 7 were; WORLD 7 to 9, before main 470a8a74: 149,350 and 5,148,917; WORLD 6, on main 7fcf9876: 469, 453; the lane across the field is the marks' painter's; the Captain's health mark is painted, MARKS 5) |

The files are `proof/Dusk Knight - <what> stand-in, seed 20261202 tick <tick> - 1920x1080.png`, the same with `painted`, and `proof/Dusk Knight - <what> stand-in and painted at 400 percent - 1928x1080.jpg`; the facts are in `proof/boar-raider-pair.json`, `floor-and-boar-raider-pair.json` and `the-level-through-the-door-pair.json`. In the first row the crate is painted too: the pack `la1` names the props' looks itself, so they stand as soon as the pack does.

The door is tried in the same run, MEASURED: with a base that holds no pack (the tools' server answers 404 for it since WORLD 8, as a plain host of files does; before that it answered the root index.html, whose script it could not transform, and its log said so: the case of a host that answers its own page is held by `tests/world/sheets/door.test.ts`), `ready` and `enter` answer false, `faults()` names `common` and `la1`, each once (since WORLD 9: the door asks for the shared pack anew at each level's start while it does not stand, and before that each try added the same line again), and the level draws 0 pictures; after the door's `leave` the land's pack stands no more and the pictures left are those of the shared pack, which the door keeps for the page's life (the rider, his horse and the hits: 133 pictures at tick 1800, 120 of them the lays of the hurt's outline, 18 at tick 7200); with the shared pack let go too (`leaveShared()` of the proof's page, which also takes back the two rows of the field that hang on no pack, the numbers and, since MARKS 5, the health mark) the level draws 0 pictures and the same count of parts as with no pack on disk (295 at tick 1800, 856 at tick 7200: the stand-ins, and the marks on the ground, which are code and stand with no pack; the stand-ins alone are 295 and 824). The scene lists 25 stand-ins on this main (470a8a74, T32 LANDED: the 25 of land 1; on main d6a3d888 and before, since SCENE 21, it listed 32, with the grounds of lands 2 to 8, `level.ground.LA2` to `LA8`). Through the door 7 are still listed in these two stills (WORLD 9: 16, with the seven grounds of the other lands, `level.weapon.spark` and `level.guard.spark`; 10 on WORLD 4; `level.enemy.health` went with MARKS 5): `level.enemy`, `level.enemy.form`, `level.enemy.flash`, `level.elite.going`, `level.shot`, `level.weapon.trace`, `level.ring` (`proof/the-level-through-the-door-pair.json`, `after.standInIds`). The scene keeps a row's ids while one look of it has no painter (`standInIdsLeft` of src/scenes/level/table.ts).

My look. Tick 1800: the field is the painted grass of FLOOR 2 with its worn paving, tan wear, stones and flowers, with no seam and no repeat that I can find in the window; every Boar Raider is painted with its shadow under its feet and its light rim, none is cut, none has a box around it, and each stands where its stand-in stood; the crate is painted. Tick 7200: the Gargoyle Hounds are painted among the Boar Raiders and the food barrel is painted. A regular body is 44 pixels tall at the wide window (0.55 L): the plan's size for the class, not the pack's. Still stand-ins in these pictures: the knight and his mount, the Small solid (the stone disc), the gems, the pouch, the elite (the Ironclad Captain, his form mark and health mark), the stampede's warning lane and the hit shape.

### The stand-ins of the level's scene, and who paints each

MEASURED: `src/scenes/level/standins.ts` holds 25 ids on this rev (the sample map counted 22 at its time, work/SAMPLE-MAP.md l.122). The owner is STATED by work/SAMPLE-MAP.md 3.1 and 3.2 where a package names the thing, and is my PICK where none does (marked).

| # | Stand-in | Painted by | State on this rev |
| --- | --- | --- | --- |
| 1 | `level.ground` | Q2 floors (P3), /root/floors_builder | painted (FLOOR, `floor-la1`) |
| 2 | `level.rider` | Q4 rider (P5), /root/knight_painter | painted (the knight on the destrier, `rider` and `mount-destrier` in `common`; MEASURED in the stills of WORLD 3) |
| 3 | `level.enemy` | Q3 bodies (P4, P8, P9), /root/bodies_builder; the giants Q3B, /root/giants_painter | Boar Raider and Gargoyle Hound painted, their elites too (STATED by the bodies' builder, BODY RIM; no elite stands in my stills); Giant Boar Raider painted (STATED by the giants' painter, GIANT f8749277: it comes at 5:00 and this page's own rider falls at 4:33, tick 16,406, so no Giant lies in my stills); Ironclad Captain, Siege-Breaker Ogre stand-ins |
| 4 | `level.enemy.form` | Q3 bodies (P8 elite rim, P9; the scene's ruling 7: the painter owes the form mark) | stand-in |
| 5 | `level.enemy.health` | Q8 interface kit (P13) | painted since the field's install (MEASURED by reading main 5c18b0b9: `src/world/index.ts` l.232 calls `installField` once the shared pack stands; `src/world/marks/index.ts` l.96 registers `health`; `src/world/marks/field.ts` l.16 names the frames `health_track`, `health_fill`, `health_rim`). SEEN by the kit's builder on its four sheets (STATED by it, Dec 3, 2026, 8:02 PM MT); not in my stills. This line said `stand-in` until WORLD 15 |
| 6 | `level.enemy.flash` | the flash: Q3 bodies (ruling 7), STATED by it as painted for the two bodies (frames `flash-<clip>-<n>`); the status marks: Q7 effects (P14, R4) | flash painted for 2 bodies; marks stand-ins |
| 7 | `level.elite.going` | PICK: Q3 bodies the body, Q6 marks the gold cue (no package names it) | stand-in |
| 8 | `level.hazard` | Q6 marks (P7), /root/marks_painter | painted by code (MARKS 1; the lane in the still of tick 7200) |
| 9 | `level.warning` | Q6 marks (P7) | painted by code (MARKS 1; STATED, I did not tell it from the hazard in my stills) |
| 10 | `level.arena` | Q6 marks (P7) | painted by code (MARKS 1; STATED, no arena stands in my stills) |
| 11 | `level.shot` | PICK: Q7 effects (no package names an enemy's shot) | stand-in |
| 12 | `level.gem` | Q2 floors and props (P10) | painted (PA3's three tiers, `props-la1`, GEMS 0a2fa363; the small tier MEASURED in the stills of WORLD 3) |
| 13 | `level.coin` | Q2 (P10) | painted (coin, pouch, purse, `props-la1`) |
| 14 | `level.pickup` | Q2 (P10) | painted (food, horn, keg, phial, `props-la1`; STATED by the floors' builder, none lies in my stills) |
| 15 | `level.chest` | Q2 (P10) | painted for the forms elite, boss and war (`props-la1`; STATED, none lies in my stills) |
| 16 | `level.solid.small` | PICK: Q2 (the land's prop sheet; P10 names only the breakables) | painted (SOLIDS, `floor-la1` `solid_*`; the stump in the still of tick 7200) |
| 17 | `level.solid.medium` | PICK: Q2, as 16 | painted (SOLIDS; STATED) |
| 18 | `level.solid.long` | PICK: Q2, as 16 | painted (SOLIDS; STATED) |
| 19 | `level.prop` | Q2 (P10), /root/floors_builder | painted (crate and food barrel, `props-la1`) |
| 20 | `level.weapon.trace` | Q7 effects (P11, waits on R3) | stand-in |
| 21 | `level.weapon.spark` | Q7 effects (P12), /root/effects_painter | STATED painted by Q7 (`fx-steel` in `common`); MEASURED: the scene still lists the stand-in through the door |
| 22 | `level.guard.spark` | Q7 effects (P12) | as 21 |
| 23 | `level.burst` | Q7 effects (P12); the bodies draw the fall, the burst draws flash, sparks, dust and blood or grit over it (agreed between Q3 and Q7) | painted (`fx-steel`) |
| 24 | `level.ring` | Q6 marks: the ring of a hit on the rider alone; the heal, revive, level, gem, pickup and chest rings Q7 (agreed between them, 3:06 AM MT) | the rider's hit painted by code (MARKS; STATED); the others stand-ins |
| 25 | `level.number` | Q8 the digits (`ui-kit` in `common`), Q6 the painter (`installField`, kit/REQUESTS.md R40) | painted where the shared pack holds the kit's digits (MEASURED: off the scene's list through the door) |

## The measure of mipmaps

`node src/world/sheets/dev/mip.mjs` (facts in `proof/mipmaps.json`). MEASURED on the real level at the wide window, seed 20261202, tick 1800, the bodies' painters named and the packs `common` and `la1` entered once without and once with mipmaps (PixiJS 8.23.0, Chromium on software drawing; taken again on WORLD 7, main d2f4fe5b, on the packing of WORLD 5, the sheet `la1-0.webp` 4096x4056, which stood with 1 level and with 13). 16 pictures of the one tick, the draw's alpha stepping from 0 toward 1, so that the bodies move by parts of a pixel. `edge` is the summed step of brightness between neighbours in the bodies' box (higher is crisper); `flicker` is how much that sum swings over the 16 pictures, its standard deviation over its mean.

| Zoom of the rules' camera | Pixels of the sheet a screen pixel | Mipmaps | Edge | Flicker |
| --- | --- | --- | --- | --- |
| 1 | 1.23 | off | 1,272,264 | 0.159% |
| 1 | 1.23 | on | 1,033,024 | 0.146% |
| 1.25 (`boss_camera_max_zoom_out`) | 1.54 | off | 1,053,562 | 0.374% |
| 1.25 | 1.54 | on | 689,544 | 0.252% |

RULING: mipmaps stay off. With them the bodies lose 19% of their edges at zoom 1 and 35% at the widest zoom; the flicker is 0.013 of a percent lower at zoom 1 and 0.122 lower at the widest zoom, on a swing that is under 0.4% either way (the bodies are BODY WINGS' now, their edges cut again: the numbers without mipmaps moved with the pictures, not with the packing). On the packing before the Giant (the sheet 2048x1652) the same measure gave with mipmaps 1,046,297 and 0.137% at zoom 1, 702,305 and 0.263% at the widest zoom; with the Giant and before the solids (4096x1612) 1,048,291 and 0.146%, 706,145 and 0.317%; with the solids (4096x1756) 1,048,532 and 0.126%, 706,417 and 0.243%, against 1,283,979 and 0.142%, 1,067,794 and 0.396% without. On the packing of WORLD (8d9775c3, the sheet 2048x732) the same measure gave edges 1,283,989 and 1,047,889 at zoom 1, 1,067,791 and 704,688 at the widest zoom, and a flicker of 0.143 and 0.155, 0.396 and 0.304: the loss of edges is the same within a point on every packing, and without mipmaps the numbers do not move with the packing; with them the flicker moves by more from packing to packing than mipmaps change it at zoom 1. What mipmaps do buy is the widest zoom's flicker, a quarter to a third less of a swing that is 0.4% of the edges; it is paid with a third of the edges. My look at the sheet `proof/Dusk Knight - mipmaps off and on at 400 percent, zoom 1 above and the widest zoom below - 1928x1088.jpg` (off left, on right): off, the dark rim, the tusks and the shield's ring read; on, the body goes soft at zoom 1 and muddy at the widest zoom, the face is lost. No shimmer shows in either. The loader keeps `mipmaps` as an option of `enter` for this measure alone.

## `npm run view` and the painted world

`npm run view` (tools/view.mjs, the capture's) has no drawing of its own: it opens the game's page of the build, loads the replay there and reads the canvas. The painted world comes into that page by the app's door alone, so the judged views show painted pieces from the rev on in which the app calls `install()` (G's WORLD BOOT, `src/app/world.ts`), with no line in `tools/` and none here: the app asks for the land at the run's start (`core.onRun`), holds the promise among its pending loads, and `game.draw()`, which `gamePng` calls, waits for them before it draws. A view can not be taken between the asking and the answer.

MEASURED by `node src/world/sheets/dev/view-door.mjs` (record `proof/view-door.json`), in a scratch join that was never pushed: this branch as it stood at 59cda77e (main d8ad8b5b, the floors' 3a26af26, the bodies' daaa74fc; before T22, the effects and the rider) with `origin/agent/screens` c37771d1, which holds WORLD BOOT. The game's page says of its door `{ level: 'LA1.1', entering: false, painted: true, faults: [] }`; it asked for `la1/pack.json` and both sheets, each answered 200; `npm run view -- --replay <the run> --tick 530 --interface off` wrote `proof/Dusk Knight - npm run view through the app's door, seed 20261202 step 530 - 1920x1080.png` (4,927,670 bytes, sha256 27fe3973f1d3): the painted ground, the props and the Boar Raiders. On this branch alone the same command says the app has no door and exits 1: the app here does not call `install()` yet.

NOT DONE, and not mine: every replay of `replays/` is of the data set before DV15 and `npm run view` refuses each by name (`ReplayDataSetError`), so no judged view can be made on d8ad8b5b until the riders commit replays of this data set. The script's run is one made in the page from a committed replay's `start` on the seed of `config/showcase.json`, with no input, to the step before the first hand opens; `npm run view` names it as NOT committed.

STILL UNKNOWN: the load time on a phone and on a graphics card. No machine here can answer it: the cloud machines draw in software (kit/shared/PERPLEXITY-FACTS.md, as `tools/browser.mjs` says), so the times of the format's measure are software times.

## The single pictures: the item icons (OWED O798)

Not a pack. A screen places an item's icon by its name, one picture at a time, so the 54 are single files: `public/assets/items/<id>.webp`, the address a screen's layout names as `art/cache/<id>.webp` (the binding is the screens' own rev). `npm run art` writes them after the packs, by `pipeline/art/items.mjs`, from `assets-src/items/recipe.json` and the 31 originals of `assets-src/items/original/` (byte copies of the reference rounds' pictures under `references/drafts/`); `npm run art -- --check` holds the folder to both. The folder's `pack.json` names its packer by a word (`items`), so the pack leaves it alone, and it has the shape `npm run marks` reads (`sheets[]` the files, `frames{}` each traced to its original). The recipe and the rule of the cut: `assets-src/items/RECIPE.md`.

ALL 54 ARE WORKING PICKS, NOT APPROVED (the lead's yes of Dec 3, 2026, 6:48 PM MT, condition (a)); the recipe, `pack.json` and the rows of `ASSETS.md` say so. Nothing is repainted: a plain crop, a neighbour's paint cleared by the planning's own rule only.

MEASURED on WORLD 15 (`npm run art`; `node pipeline/art/items.mjs --report`):

| What | Number |
| --- | --- |
| files, bytes | 54, 3,386,868 (the largest 111,964; the pack.json beside them is no picture) |
| picture memory if all 54 are held at once | 35,410,816 bytes; this is the worst case and the ledger's row (`pipeline/PICTURE-MEMORY.tsv`, group `base`) until the screens' hold is measured |
| the ledger's peak with them | 217.4 MB of the plan's 300 MB by main 5c18b0b9's ledger script (the base 139.1 MB, the kept bytes of the menus' files 7.1 MB, LA1 71.2 MB); main 5c18b0b9 without them: 182.0 MB (the base 103.7 MB). By WORLD 14's script, which held the menus with the base, it was 237.5 MB against 202.0 MB |
| THE FIRST LOAD | unchanged, 2,915,755 bytes: no file of `public/assets/items/` is asked for by `install()` or by any code yet |
| long side | at most 432 px: 41 scaled down, 13 as cut (their source is smaller) |
| the time of `npm run art` | 86 s with them (17 s are theirs) |

THE TWO PICK-UP PICTURES (OWED O1456, Dec 5, 2026; the screens' ask of 8:50 AM MT, built on the sheets builder's own pick, the lead not yet having ruled): `pickup_heal` (283 by 375, as cut, 41,798 bytes) and `pickup_gold` (432 by 293, scaled down from 434 by 294, 47,642 bytes), cut as the 54 are from sheets PA4 and PA3 of round 3 by the planning's index's own boxes; 61 places of `src/ui/layouts/level_up` name them. MEASURED on trial/t47 dea696f3 (`npm run art`; `node src/app/doorways/picture-memory.mjs`): 56 files, 3,476,308 bytes (89,440 more); picture memory if all 56 are held at once 36,341,620 bytes (930,804 more); 33 originals; the four packs are byte for byte as they were; the ledger's peak 259.2 MB of 300 MB (258.1 before); the iPad's played peak as the record has it, 223.9 MB of 290 MB (the record was made before the two and no screen binds them yet: what a ride holds with them is UNKNOWN until the played check is run on the binding). THE FIRST LOAD is not changed by them: no code asks for a file of `public/assets/items/` at the first load. The table below is as it was measured on WORLD 15, before the two.

THE HEAL CARD'S PICTURE IS THE ROAST HAUNCH (the lead's order of Dec 7, 2026, 7:02 PM MT; `references/kit/KIT-PARTS.md` l.283 withdraws the red heart vial of PA4 and says "This one drawing is the pickup's reference on the field and the Heal card's picture"; OWED O1755): `pickup_heal` is cut by the same script and the same rule from the floors builder's take of the pickups (`assets-src/props-la1/original/pickup_sheet_t1.png`, a byte copy under `assets-src/items/original/`), the cut-out the field's `pickup_food` is cut from: box [46, 178, 485, 404], one joined piece, nothing cleared, scaled down to 432 by 360, 39,508 bytes (the vial: 283 by 375, 41,798 bytes). No picture was generated and no pixel repainted; the id is kept, so no layout moved. MEASURED on the tree over 8dfcc4aa (`npm run art`): 56 files, 3,474,018 bytes (2,290 fewer); picture memory if all 56 are held at once 36,539,200 bytes (197,580 more); 33 originals; of `public/assets/` two files moved (`items/pickup_heal.webp`, `items/pack.json`), every pack is byte for byte as it was; the ledger's peak 286,499,440 bytes of 300 MB (286,304,150 before). The largest any window draws it (the wells of `hand_fallback_only`, fit contain): wide 159 by 132 px, iPad 268 by 223, sideways phone 250.5 by 209, upright phone 289.5 by 241; the film's wide window (the wide layout doubled) 318 by 265: under the file everywhere. No red, by the plan's one measure (`game-plan/GAME-PLAN-settings.md` l.121): 0 % of its body in the danger window (`tests/world/sheets/items.test.ts`; the vial 4.68 %). THE FIRST LOAD: no code asks for a file of `public/assets/items/` at the first load; it is 8 bytes less in each of the four windows (wide 60 files, 10,483,667 bytes; 10,483,675 before), the row of `pickup_heal` in `src/ui/item-ink.json`, which the page's script carries (made by `tests/ui/binders/item-ink.py`, run as it stands; that one row moved).

The word of cost mailed on Dec 3, 2026, 6:45 PM MT named 35,196,544 bytes: that trial cut each icon to its paint. The files are cut to the planning's box (or are the whole picture) with no trim, so that a layout's box holds an icon as the composed screens do; that is 214,272 bytes more.

What a layout draws (MEASURED over the 10,419 places where a layout of `src/ui/layouts` names an item; `tests/world/sheets/items.test.ts` holds it): the longest side drawn is 351 px on the computer, 430 px on the iPad, 429.7 px on the upright phone, 414 px on the sideways phone; no file that was scaled down is drawn larger than it is. Three files that are as large as their source are drawn above it somewhere: `rune_stones` (315 by 351; 1.20 times), `pyre_nova` (365 by 358; 1.18 times), `fireball` (338 by 356; 1.07 times). The source holds no more pixels.

## The menus' pictures (OWED O1501 to O1503)

Not a pack. A screen of the menus places a whole picture by a name: `public/assets/pictures/<id>.webp`, the name on its row of `sheets[]` in `public/assets/pictures/pack.json` (`name`). Made by `pipeline/art/pictures.mjs` inside `npm run art` from `assets-src/pictures/recipe.json`, never by hand; `npm run art -- --check` holds the folder as it holds the item icons (a file, a row, the recipe or a picture that moves is named).

| Name | File | From | Size | Bytes in the file | Once loaded |
| --- | --- | --- | --- | --- | --- |
| `picture.knight` | `knight.webp`, lossless, the alpha whole | the knight's painter's `assets-src/rider/plinth/knight-plinth.png` (his `plinth.json`: cut from five kept originals of the rider and the destrier; a working pick, not approved), untouched | 710 by 501 | 208,128 | 1,422,840 |
| `picture.LA1` | `land1.webp`, lossy at 90, opaque | approved LA1, a byte copy under `assets-src/pictures/original/` (row in `ASSETS.md`), whole | 1672 by 941 | 671,308 | 6,293,408 |

MEASURED Dec 5, 2026 on main c2535c66 (`npm run art`; `node src/app/doorways/picture-memory.mjs`): each file carries the ledger's word of the menus (`hold`: `menus`), so the ledger counts the two with the menus' files and with no land; the kept bytes of the menus' files go from 12.4 to 13.2 MB and the ledger's peak from 287.0 to 287.9 MB of 300 MB; the iPad's played row stays 249.1 MB of 290 MB. THE FIRST LOAD: unchanged by this folder until a screen asks a name; no code asks one in this rev.

PICK, land 1 lossy at 90 (MEASURED on the file): 671,308 bytes against 2,634,984 lossless (3.9 times smaller); the colour moves by 3.1, 2.1 and 4.9 of 255 in the mean (red, green, blue). The picture memory is the same either way; the 1.96 MB saved are bytes of the fetch and of the ledger's kept files. The knight has alpha, so he is lossless as every frame with alpha is.

Why `land1.webp` and not `la1.webp`: the ledger reads a land's code as a word of a path as that land's sheet (`groupOf`, `src/app/doorways/picture-memory.mjs`); `tests/world/sheets/pictures.test.ts` holds that no file of this folder is named so.

Nothing is cut, scaled or repainted here. A picture of another size is its painter's to make and the recipe's to name.

## PICKS

| Pick | Rests on |
| --- | --- |
| Sheets are packed a land (`pack`), loaded and released as one | kit/05-ARCHITECTURE.md l.90; game-plan/STORES.md l.175 |
| At most 2048 px a side in every pack (`shipped_picture_side_max_px`, read by name), under the plan's 4096 (`sprite_sheet_side_max_px`) | kit/addenda/028 l.11; game-plan/STORES.md l.175 |
| A pack with a sheet over the device's MAX_TEXTURE_SIZE is refused by name before a sheet is fetched; the device is asked on a context of the loader's own | game-plan/STORES.md l.174, l.175; the lead's ruling of Dec 3, 2026, 5:52 AM MT (WORLD 4, pick 1) |
| Lossless WebP, one set | work/SAMPLE-MAP.md l.216 (D7); the measure above |
| The pack is cut at the density of the sharpest judged window at a view of 1.00 (98.53 px a L); a source is scaled down to it and never up. The field's close view (`field_zoom_start`) draws it up to 1 / `field_zoom_start` times larger than cut (The closer view, above); no part is cut denser but by a ruling on its megabytes | the four windows of config/showcase.json; kit/addenda/031-the-fields-view-starts-closer.md, rule 15 (l.46), and kit/addenda/035-the-start-value-is-three-quarters.md, rule 7 (the value, 0.75 from T50; lead/addenda-035 348beb8c); a ring only widens (`boss_camera_max_zoom_out`, src/data/settings.json); the lead's ruling of Dec 5, 2026, 10:08 PM MT |
| 1 px of border around a frame from Dec 8, 2026 (`PAD`, what a linear read takes past an edge; the lead's GO of 11:41 AM MT; The border), filled with the frame's own edge. Before, from Dec 5: 2 px of border around a frame (twice what a linear read takes past an edge). Was 4, the planning's pick, until Dec 5, 2026: at 4 the ledger's peak was 301.8 MB of 300 with the Warchief packed, at 2 it is 290.7 MB on the same tree, and the seam proof shows no pixel that 4 does not (The border, above) | the lead's ruling of Dec 5, 2026, 1:50 PM MT; research/motion-test/tools/pack_atlas.py l.25, l.76 (the 4, and the fill); MEASURED, The border |
| Alpha cleaned 12..236 by default | slice.py l.22; MEASURED on my one test take: 241 pixels at 255 of 224,683 not clear |
| No mipmaps, linear filtering | MEASURED, The measure of mipmaps above: with mipmaps a body loses 18% to 34% of its edges and gains nothing that shows; mipmaps also add a third to picture memory (game-plan/STORES.md l.175). |
| Frames are trimmed, with no `Texture.trim`; the anchor may lie outside 0..1 | the scene builder's ruling 1 on SEAM SHAPE dca88c53 |
| A pack's painters stand in the register only while its textures stand | the scene builder's rulings 6 and 8 |
| `npm run art` needs Python with Pillow; the check and the tests do not | kit/PROGRESS.md l.211, l.264 |
| The source's size: 4 times the wide window (320 px a L) | work/SAMPLE-MAP.md l.216 (D7) |
| The item icons are single files of at most 432 px, never a sheet | the lead's yes of Dec 3, 2026, 6:48 PM MT (O798, questions 2 and 3); the largest a layout draws: 430 px (`tests/world/sheets/items.test.ts`) |
| The item icons are lossy WebP of quality 90, method 4, the alpha whole | research/round7/compose/art/artlib.py l.68 (the planning's own cache); `assets-src/items/recipe.json`, `quality.pick` |
| The menus' pictures are single files at their own size: the knight lossless, land 1 lossy at 90 (opaque; the measure above: on the opaque floor lossy 90 is 4.2 times smaller than lossless and moves the colour by 5 of 255 in the mean) | the lead's order of Dec 5, 2026, 9:19 AM and 11:37 AM MT (O1501 to O1503); `assets-src/pictures/recipe.json` |

## The test part and the proof

`pipeline/art/test-part/`: two parts made by code (`make.mjs`), no generated take. `test-body`: a disc of the light body's radius, a standing post anchored at its feet, a soft round, a grid of eight cut by alpha. `test-floor`: an opaque tile that repeats.

MEASURED, `node src/world/sheets/dev/still.mjs` (facts in `proof/stills.json`): the test pack is 2 sheets, 16,564 bytes in files (256x172, 14,812 bytes; 197x197, 1,752 bytes), 331,364 bytes of picture memory.

| Window | Still | Bytes | Pictures drawn |
| --- | --- | --- | --- |
| wide | `proof/Dusk Knight - test sheet - 1920x1080.png` | 178,139 | 128 |
| iPad | `proof/Dusk Knight - test sheet - 2048x1536.png` | 455,781 | 128 |
| upright phone | `proof/Dusk Knight - test sheet - 1179x2556.png` | 462,954 | 144 |
| sideways phone | `proof/Dusk Knight - test sheet - 2556x1179.png` | 452,911 | 144 |

In each window, before `enter`: 0 pictures, 27 stand-ins, 0 files asked. After `enter`: 0 stand-ins, 0 frames missing. After `leave`: 27 stand-ins again.

These four are of the sheets' own page (`src/world/sheets/dev/index.html`), whose sink is its own and follows the scene's rulings.

In the REAL level, through the seam (SEAM 9a597e20: the scene asks `lookFor` for each thing and draws what the painter lays with pooled sprites). The page `src/world/sheets/dev/level.html` holds the build's scene (`createLevelScene`) on the build's render path, on a run of the real rules: seed 20261202, cap row computer, ridden by inputs alone to 30.00 s of the rules' clock. Two painters are named for the test pack: the ground (the test tile over the view) and every enemy (a coded shadow and the turning test body, half its width drawn as the body's radius). The knight, what lies on the ground and the weapons stay stand-ins: no painter is named for them.

| Window | Still | Bytes | Bodies in the run | Parts drawn | Of them pictures | Painters asked |
| --- | --- | --- | --- | --- | --- | --- |
| wide | `proof/Dusk Knight - test sheet in the level - 1920x1080.png` | 260,568 | 27 | 219 | 129 | 26 |
| iPad | `proof/Dusk Knight - test sheet in the level - 2048x1536.png` | 419,273 | 27 | 201 | 113 | 26 |
| upright phone | `proof/Dusk Knight - test sheet in the level - 1179x2556.png` | 420,284 | 27 | 204 | 123 | 26 |
| sideways phone | `proof/Dusk Knight - test sheet in the level - 2556x1179.png` | 412,535 | 27 | 217 | 130 | 26 |

MEASURED in each window: before `enter` 0 pictures and no painter asked; after `leave` 0 pictures and no painter asked; no address outside the page's own server was asked for. Taken again on this rev's rules (main d3960359 merged), as the Boar Raider's pair was.

In each still, from the top: the disc at six classes' radii with the rules' round as a white edge; the manifest's look by the plain painter, eight things a frame apart, the right four mirrored; the same look at the six radii; posts on their feet with the rules' round, every second one mirrored.
