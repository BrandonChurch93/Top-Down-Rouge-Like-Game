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
| `npm run art -- --src <dir> --out <dir>` | other folders (the test part goes to `out/work/pack-test/`) |
| `npm run art -- --format png` | sheets as PNG by Node alone (no Python); the game loads either |
| `node pipeline/art/test-part/make.mjs` | draws the test part's PNGs anew by code |
| `node src/world/sheets/dev/still.mjs` | packs the test part and stills it at the four windows into `pipeline/art/proof/`: on the sheets' own page and in the real level (`--seed`, `--at` seconds) |
| `node pipeline/art/measure.mjs` | the measure of the texture format, below |
| `node src/world/sheets/dev/painted.mjs --what "<piece>"` | the pair of a painted piece: one tick of the real level at the wide window, with the stand-ins and with the packs of `public/assets/` entered, and the place where they differ at 400 percent |
| `node src/world/sheets/dev/mip.mjs` | the measure of mipmaps on a moving body, below |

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
| `size.px`, `size.setting`, `size.times` | `px` pixels of the source stand for `times` (1 if absent) times the setting of `src/data/settings.json`, which must be a length in L. No number of the game is typed. |
| `size.L`, `size.pick` | for a look value the data does not hold: `px` pixels stand for `L`; `pick` must say why, with a file and a line, or the part is refused. |
| `size.upTo` | optional: a second setting in L. The picture is also drawn for things up to that size (an elite of the same look), so the pack keeps more pixels, never more than the source has. |
| `anchor` | the point of the picture that lies on the thing's x, y of the rules, its place on the ground. `"feet"`: the middle of the paint across (the alpha's centre of mass), the lowest painted row. `"centre"` (default): the middle of the painted box. `[x, y]`: pixels of the source file from its top left; in a `sheet`, of one cell. A frame may carry its own. |
| `from` | THE MARK (the partner's ruling of 1:16 AM MT): the tool's untouched file, or a list of them, that the frames were made from, inside the part's folder (`original/...`). On the part for all its frames, or on a frame for that frame. The pack reads the file only to take its sha256; it never writes it. A frame with no `from` is refused. |
| `made` | `"code"`: no generated picture stands behind this part (the test part; a floor drawn by a script). Then no `from` is named. |
| `alpha` | `"clean"` (default): alpha 12..236 stretched to 0..255. `"asis"`: kept. |
| `frames[].file` | one picture a file; trimmed to its paint. |
| `frames[].sheet`, `grid` | a grid of columns by rows, cut by alpha into `<name>_0 ..` in reading order. An empty cell is a warning at the pack and a fault at the check. |
| `frames[].alone` | its own file, no neighbours, no border: for a floor tile that repeats or mirrors. |
| `frames[].opaque` | no trim, no alpha cleaning; every pixel opaque. |
| `frames[].lossy` | a quality from 1 to 100, for an `alone`, `opaque` file only: lossy WebP (see the measure). Absent: lossless. |
| `looks[]` | optional: the frames of a kind, a look and a form (`*` for every one; the words of `src/contracts/world.ts`), in named sets. With no painter named by code, the plain painter draws the set `walk` (or the first), a frame every `ticksPerFrame` ticks; `"faces": "left"` for pictures painted looking left. |

## What the pack does

| Step | What | From |
| --- | --- | --- |
| Read | PNG by Node's zlib (`lib/png.mjs`): 8 and 16 bit, grey, colour, palette, with or without alpha | new |
| Clean | alpha 12..236 to 0..255 | `research/motion-test/tools/slice.py` l.22 |
| Cut | joined painted parts (alpha above 40, eight sides) go to the cell their centre of mass lies in; the soft edge three pixels around is kept | slice.py, components |
| Trim | to the painted box | `pack_atlas.py`, alpha_bbox |
| Scale | down to the sharpest window, Lanczos 3 in premultiplied colour; never up | pack_atlas.py l.48 |
| Lay | shelves, tallest first, 4 px of the frame's own border around it, as many sheets as it takes | pack_atlas.py l.25, l.76, shelf_pack |
| Write | lossless WebP, read back and compared pixel by pixel before it is kept; `pack.json` | new |

The two research scripts were read by `git show` and are unchanged.

MEASURED, `sharpest()` of pack.mjs from `config/showcase.json` and `view_area_L2`, `view_min_aspect`, `view_max_aspect` by the rule of `src/core/window.ts`:

| Window | Pixels for 1 L |
| --- | --- |
| wide 1920x1080 | 80.00 |
| iPad 2048x1536 | 98.53 |
| upright phone 1179x2556 | 96.44 |
| sideways phone 2556x1179 | 96.44 |

The pack keeps 98.53 px a L. `tests/world/sheets/pack.test.ts` holds this sum equal to `visibleArea()`.

Same bytes on every run: no clock, no random number, a fixed order (by size, then by name), colour under a clear pixel set to 0. MEASURED by the test "gives the same bytes on a second run". STATED: the WebP bytes are those of this machine's libwebp; another version may write other bytes for the same pixels, so the check compares the committed files with `pack.json` and encodes nothing.

## pack.json

| Field | Meaning |
| --- | --- |
| `pack`, `packer`, `format`, `pxPerL` | the name; the shape's version (1); `webp` or `png`; the pixels for 1 L the pack was cut for |
| `sheets[]` | `file`, `width`, `height`, `bytes`, `sha256`, and `lossy` where a file is lossy |
| `parts{}` | a part's `sizeL`, `pxPerL`, and `unitL` with `setting` where the size names one |
| `frames{}` | by `<part>/<frame>`: `sheet`, `x`, `y`, `w`, `h` in pixels; `wL`, `hL` the size it stands for in L; `ax`, `ay` the anchor in shares of the frame; `from`, the originals it was made from, by path |
| `looks[]` | the manifests' looks, their frames by full name |
| `sources{}` | every file the pack read (manifests and pictures) with its sha256 |
| `originals{}` | the mark: every original a frame was made from, by its path in the repo, with its sha256. From a sheet's frames to their `from` to this line, each shipped file is traced to its marked original. |
| `memoryBytes` | the sheets once loaded, 4 bytes a pixel: a line for the ledger of picture memory (game-plan/STORES.md l.175) |

## In the game

All of it is given by `src/world/index.ts`, the one file the scene reads.

| Name | What |
| --- | --- |
| `enter(pack, base?)` | loads `<base><pack>/pack.json` and its sheets; true once the pack's painters stand. Under Node it answers false and asks for no file. |
| `leave(pack)` | the pack's painters leave the register, its textures are freed. |
| `paint(pack, kind, look, form, painter)` | names a painter whose frames lie in a pack. Its line is in the register only while the pack's textures stand; before, and after `leave`, `lookFor` answers null and the scene lays its stand-in. |
| `register`, `unregister`, `lookFor`, `ANY`, `FLAG` | the scene builder's, as in SEAM SHAPE dca88c53 and SEAM 9a597e20 |
| `frame(name)` | the texture of `<part>/<frame>`: a sub-rect of its sheet, the pack's anchor as `defaultAnchor`, no trim, no turn. Null where no pack entered holds it. |
| `frameInfo(name)` | the frame's `wL`, `hL`, `ax`, `ay`. |
| `lay(sink, name, x, y, scale, mirror, rot, tint, alpha)` | lays a frame with its anchor on x, y at the size the pack says. Painters call this, never `sink.picture` with sizes of their own. |
| `scaleFor(part, size)` | a thing's radius over the part's `unitL`. |

The scene does not call `enter` (the scene builder's ruling 8 of 1:06 AM MT): whoever shows the scene does. Today nothing in the app or the capture calls it, so the built game shows stand-ins until that one line is asked for in kit/REQUESTS.md.

What a painter owes (ruling 7 as corrected at 1:18 AM MT): the body, its shadow, its form mark and the flash. The scene keeps over a painted body the slow ring, the status marks, the health mark and the going's cue. The flash needs the sink's 11th word `add`, which the contract does not name yet; `lay` does not pass it.

The pack reads `assets-src/` and writes only under `public/assets/` (or `--out`). It never writes in a part's folder and never saves the tool's file again: it reads only the files a manifest names, and a packed sheet is a new file.

## The check

`npm run art -- --check` exits 0 only when all of these hold. It reads; it encodes nothing.

1. Every manifest is well formed and every file it names is there.
2. Every frame a manifest names is in its pack's `pack.json`.
3. Every source's sha256 in `pack.json` is the source's sha256 now, and `pack.json` names no source that no manifest names.
4. Every original a manifest names stands in `pack.json` with its sha256 of now (an original that has changed is named: it is never changed), and `pack.json` names no other.
5. Every packed file is the one `pack.json` names (sha256), with the size it says.
6. No sheet is over 4096 a side.
7. No file is of the limit of `config/showcase.json` `repo.maxFileMb` (50 MB) or more.
8. No file lies in a pack's folder that `pack.json` does not name, and no pack is left that no part goes to.

A folder of `assets-src/` with no `part.json` is a NOTE, not a fault.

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

UNKNOWN: the load time on a phone and on a graphics card (measured here in software only). UNKNOWN: the bytes of a whole land (no painted sheet exists yet).

## PAINTED 1: the Boar Raider through the whole path

MEASURED on the joined rev (bodies' 6432500b merged): `npm run art` packs `assets-src/body-la1-boar-raider/` (69 frames, each with its `from`) into `public/assets/la1/la1-0.webp`, 512x500, 190,858 bytes, 1,024,000 bytes of picture memory, and `assets-src/body-common/` (made by code) into `public/assets/common/common-0.webp`, 128x32, 632 bytes. `la1/pack.json` holds 8 originals by path and sha256. `npm run art -- --check`: 2 parts, 2 packs, 2 sheets, 70 frames, whole, exit 0.

`node src/world/sheets/dev/painted.mjs --what "Boar Raider"` (facts in `proof/boar-raider-pair.json`): the real level at the wide window, seed 20261202, tick 1800 (30.00 s of the rules' clock), 27 bodies, all of the look `enemy_la1_boar_raider`. The page calls the bodies' `installBodies()` once and `enter` for `common` and `la1` from `/assets/`, as the game will.

| Picture | File | Bytes | Parts | Of them pictures |
| --- | --- | --- | --- | --- |
| the stand-ins | `proof/Dusk Knight - Boar Raider stand-in, seed 20261202 tick 1800 - 1920x1080.png` | 99,516 | 294 | 0 |
| painted | `proof/Dusk Knight - Boar Raider painted, seed 20261202 tick 1800 - 1920x1080.png` | 186,741 | 169 | 75 |
| both at 400 percent | `proof/Dusk Knight - Boar Raider stand-in and painted at 400 percent - 1928x1080.jpg` | | | |

The numbers are of this rev's rules (main d3960359 merged; the same seed gave 25 bodies before that merge, and the stills were taken again).

My look: every body of the tick is painted, with its shadow under its feet and its light rim; none is cut, none has a box or a seam around it, and each stands on the place its stand-in stood. A body is 44 pixels tall at the wide window (0.55 L), so the face is a few pixels; that is the plan's size for this class, not the pack's. The knight, the coin and the floor are still stand-ins: no painter is named for them.

## The measure of mipmaps

`node src/world/sheets/dev/mip.mjs` (facts in `proof/mipmaps.json`). MEASURED on the real level at the wide window, seed 20261202, tick 1800, the Boar Raider's packs entered once without and once with mipmaps (PixiJS 8.23.0, Chromium on software drawing; the sheet of 512x500 stood with 1 level and with 10). 16 pictures of the one tick, the draw's alpha stepping from 0 toward 1, so that the bodies move by parts of a pixel. `edge` is the summed step of brightness between neighbours in the bodies' box (higher is crisper); `flicker` is how much that sum swings over the 16 pictures, its standard deviation over its mean.

| Zoom of the rules' camera | Pixels of the sheet a screen pixel | Mipmaps | Edge | Flicker |
| --- | --- | --- | --- | --- |
| 1 | 1.23 | off | 1,252,076 | 0.168% |
| 1 | 1.23 | on | 1,017,952 | 0.126% |
| 1.25 (`boss_camera_max_zoom_out`) | 1.54 | off | 1,045,979 | 0.364% |
| 1.25 | 1.54 | on | 691,062 | 0.363% |

RULING: mipmaps stay off. With them the bodies lose 19% of their edges at zoom 1 and 34% at the widest zoom, and the flicker they take away is 0.04 and 0.001 of a percent, on a swing that is already under 0.4%. My look at the sheet `proof/Dusk Knight - mipmaps off and on at 400 percent, zoom 1 above and the widest zoom below - 1928x1088.jpg` (off left, on right): off, the dark rim, the tusks and the shield's ring read; on, the body goes soft at zoom 1 and muddy at the widest zoom, the face is lost. No shimmer shows in either. The loader keeps `mipmaps` as an option of `enter` for this measure alone.

STILL UNKNOWN: the load time on a phone and on a graphics card. No machine here can answer it: the cloud machines draw in software (kit/shared/PERPLEXITY-FACTS.md, as `tools/browser.mjs` says), so the times of the format's measure are software times.

## PICKS

| Pick | Rests on |
| --- | --- |
| Sheets are packed a land (`pack`), loaded and released as one | kit/05-ARCHITECTURE.md l.90; game-plan/STORES.md l.175 |
| At most 4096 a side | game-plan/STORES.md l.175 |
| Lossless WebP, one set | work/SAMPLE-MAP.md l.216 (D7); the measure above |
| The pack scales down to the sharpest judged window (98.53 px a L) and never up | the four windows of config/showcase.json; the camera only zooms out (`boss_camera_max_zoom_out`, src/data/settings.json) |
| 4 px of border around a frame, filled with the frame's own edge | research/motion-test/tools/pack_atlas.py l.25, l.76 |
| Alpha cleaned 12..236 by default | slice.py l.22; MEASURED on my one test take: 241 pixels at 255 of 224,683 not clear |
| No mipmaps, linear filtering | MEASURED, The measure of mipmaps above: with mipmaps a body loses 19% to 34% of its edges and gains nothing that shows; mipmaps also add a third to picture memory (game-plan/STORES.md l.175). |
| Frames are trimmed, with no `Texture.trim`; the anchor may lie outside 0..1 | the scene builder's ruling 1 on SEAM SHAPE dca88c53 |
| A pack's painters stand in the register only while its textures stand | the scene builder's rulings 6 and 8 |
| `npm run art` needs Python with Pillow; the check and the tests do not | kit/PROGRESS.md l.211, l.264 |
| The source's size: 4 times the wide window (320 px a L) | work/SAMPLE-MAP.md l.216 (D7) |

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
| iPad | `proof/Dusk Knight - test sheet in the level - 2048x1536.png` | 419,375 | 27 | 201 | 113 | 26 |
| upright phone | `proof/Dusk Knight - test sheet in the level - 1179x2556.png` | 420,284 | 27 | 204 | 123 | 26 |
| sideways phone | `proof/Dusk Knight - test sheet in the level - 2556x1179.png` | 412,535 | 27 | 217 | 130 | 26 |

MEASURED in each window: before `enter` 0 pictures and no painter asked; after `leave` 0 pictures and no painter asked; no address outside the page's own server was asked for. Taken again on this rev's rules (main d3960359 merged), as the Boar Raider's pair was.

In each still, from the top: the disc at six classes' radii with the rules' round as a white edge; the manifest's look by the plain painter, eight things a frame apart, the right four mirrored; the same look at the six radii; posts on their feet with the rules' round, every second one mirrored.
