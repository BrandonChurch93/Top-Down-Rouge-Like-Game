# sheets_builder: report (newest on top)

## FOR A PAINTER: what your folder holds and how you register (the lead's order of 2:33 AM MT)

1. The contract of a part's folder is `pipeline/art/PACK.md`, "A part's folder", on agent/world-sheets (WORLD 8d9775c3 or later): `assets-src/<part>/part.json` with `part`, `pack`, `size`, `anchor`, `frames`, and THE MARK: `from` (the tool's untouched file under `original/`, on the part or on a frame) or `"made": "code"`. A frame with neither is refused.
2. `pack`: the land in small letters (`la1`) for what one land shows; `common` for what every land shows (the rider, the effects, the shared shadow). `common` is loaded at boot and never released.
3. `size`: `{ px, setting, times }` by name from `src/data/settings.json`, or `{ px, L, pick }` where the data holds no such length (`pick` with the plan's file and line). `upTo` keeps pixels for a larger form of the same picture. `anchor`: `"feet"`, `"centre"` or `[x, y]` in the source's pixels, on the part or on a frame. `alpha`: `"clean"` or `"asis"`.
4. Limits: the pack scales every frame down to the sharpest window (98.53 px a L), never up; a frame may be at most 4096 a side after that; frames go onto as many sheets as it takes, so no part needs a sheet of its own. `alone` and `opaque` are for a tile that repeats.
5. `looks[]` only if my plain painter is to draw the thing (one frame at the item's place). A painter of your own names no look in the manifest.
6. Registering: your `src/world/<group>/index.ts` exports ONE function `install<Group>()` with no argument, safe twice, that loads and draws nothing. In it: `paint(pack, kind, look, form, painter)` for a painter whose frames lie in a pack (the line stands only while the pack does) or `register(kind, look, form, painter)` for code alone. Import `paint`, `register`, `lay`, `frameInfo`, `ANY`, `FLAG` from `'../index'`.
7. The door: you never edit `src/world/index.ts`. Mail me `<branch> <rev>` when it is green on main; I merge it, run `npm run art`, add your one call to `install()` and mail the lead the next WORLD rev: your part reaches main through it.
8. `public/assets/` and `src/world/sheets/packs.json` are committed by me alone (two branches that pack the same sheet collide). For your own proof: `npm run art -- --out out/work/<you>/assets` (never committed) and your dev page calls `install<Group>()` and `enter(pack, '/out/work/<you>/assets/')`. `npm run art -- --check` is whole only on a WORLD rev.
9. Not through the door: the interface kit (`public/assets/ui/`, its own script; my pack leaves alone a folder whose `pack.json` names its packer by a word).

## WORLD 3 (the lead's words of 3:02, 3:15 and 3:45 AM MT: what the painters handed since WORLD 2, on T23; no red or green-cluster gem in a pack; `npm run view` through the door; the mipmap measure again)

- Holds main 1f6cef35 (T23) and, each as its painter mailed it green or as the lead named it: the bodies' f9cbc8b3 (BODY RIM daaa74fc with its ASSETS.md rows mended), the floors' 867fdd50 (CHEST a68541e5, then SOLIDS), the effects' 3ad0a13 (FX DEATH 7fa6108 and the rev Q7 sent in its place; `fx-steel`, `installEffects()`), the rider's b9594977 (`installRider()`), the giants' f8749277 (GIANT, `installBig()`), the marks' b49ab560 (MARKS 1, `installMarks()`, all code). No conflict. The door's `install()` calls `paintFloors()`, `installBodies()`, `installEffects()`, `installRider()`, `installBig()`, `installMarks()`.
- THE GEMS (HIS RULING 2 of the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT): `pipeline/art/held.json` holds the three gems of `props-la1` back. The packer leaves the frames and their looks out and writes the looks under `held` in pack.json; the door gives a held look no painter, so the scene's stand-in gems show; `--check` faults a held frame in a pack. All three and not the red and the green alone: the ruling says before any gem is packed, and Q2's mail of 3:50 AM MT says pack no gem of this rev. Nothing of Q2's folders is touched. The row goes when Q2's GEMS rev comes.
- THE PROPS THAT SOUND (F's ask of 3:42 AM MT, STATED by F as the lead's pick of 3:06 AM): `feedProps(pack, feed)` and `propsInView(view)` in `src/world/index.ts`. A feed is asked only while its pack stands. No painter feeds it yet (Q2 told).
- The marks are code and stand with no pack: with no pack on disk the level draws 21 of the 25 stand-ins, through the door 11. The proof (`painted.mjs --door`) held "back on its stand-ins" to the stand-in still's count of parts; it now holds it to the count with no pack on disk (319 at tick 1800, 922 at tick 7200).
- The bodies' daaa74fc alone made `npm run marks` FAIL, 18 faults, all of ASSETS.md; mailed to Q3 at 3:12 AM MT, f9cbc8b3 came back and the marks PASS. `npm run marks` is not in `npm test`: a painter's green rev can fail it, so I run it on every merge.
- `npm run art`: 11 parts, 2 packs, 3 sheets, 482 frames, 8,061,724 bytes. `la1` 418 frames, `la1-0.webp` 4096x1756 5,395,896 bytes, 35,060,368 bytes of picture memory (WORLD 2: 157 frames, 11,926,160); `common` 64 frames, 461,240 bytes, 2,998,272 bytes of picture memory. The Giant's 99 frames at 484 px took the sheet to 4096 wide, the widest a sheet may be. `npm run marks`: PASS, 85 pictures, 0 faults.
- The page: the first load asks 486,316 bytes of the shared pack (WORLD 2: 1,427; the rider, his horse and the hits lie in it) and holds 59,471 bytes of `src/world/` in the script, by `node src/world/sheets/dev/bytes.mjs`, new and kept (WORLD 2's tree by it: 22,343, the number mailed then; the 23,275 and 35,091 of my notes between came of another command, which counted the bundle's wrapping too and is dropped). The level's start: 7,785,537 bytes of `la1` (WORLD 2: 3,568,667).
- The door keeps the shared pack for the page's life: after `leave(level)` the rider and the hits stay painted (10 pictures at tick 1800, 12 at tick 7200).
- `npm run view` calls the door with no line of mine or of `tools/`: it opens the game's page, and the app's WORLD BOOT asks for the land and makes `game.draw()` wait for it. MEASURED in a scratch join of this branch (as of 59cda77e) and `origin/agent/screens` c37771d1 by `node src/world/sheets/dev/view-door.mjs`: the door says painted, the still of `npm run view` shows the painted ground, props and Boar Raiders. On this branch alone the script exits 1 (the app has no door here). Every committed replay is refused on this data set until the riders' RIDE T22, so the script makes its own short run in the page, NOT committed.
- The mipmap measure taken again on this packing (the sheet 4096x1756): edges lost 18% at zoom 1, 34% at the widest zoom; the flicker without and with mipmaps 0.142% and 0.126% at zoom 1, 0.396% and 0.243% at the widest zoom. Mipmaps stay off.
- The kit (b36d3a50, mailed 3:24 AM MT) goes on top as its own commit: with it `npm run marks` reads 13 faults (11 WebP originals the tool cannot read, the font), which Q8 asked of the lead; `tools/marks.mjs` is the tools builder's.
- THE DISK: git's own background repack filled the machine twice (a `tmp_pack` of 3 GB each time; over 50 packs it starts by itself after a merge). Set `gc.auto 0` and `maintenance.auto false` in this clone, removed the two dead temp packs; nothing of the repo was lost (`git fsck` clean). One run of stills died of it and was taken again.
- NOT DONE: no elite, Giant, chest, pickup or guard's hit lies in my stills at tick 1800 or 7200 of this ride (the Giant comes at 5:00; this page's own rider falls at 4:33, tick 16,406, tried with `--at 300`): those painted pieces are STATED by their painters, not MEASURED by me. The marks' painted lane at tick 7200 shows no arrows of its direction, which the stand-in's lane has: Q6's to say whether that is meant. The giants' next rev (the cleaver, the walk and the entry retaken) is said to follow within the hour.

## WORLD 2 (the lead's order of 2:40 AM MT), branch agent/world-sheets

- Holds main d8ad8b5b (the first batch: SEAM 2, PACK 4244efc0, the gate's tools with `npm run marks`, the capture's tools, the parts register, the data set eaac330b), the floors' 73d7ef7d (FLOOR 2 d69d1144, the props, the ground's painter on the contract's `sink.quality`) and the bodies' ebae86da (Boar Raider and Gargoyle Hound). The bodies' be9d32d2 is newer and was not mailed to me: not merged. No conflict in any merge.
- `npm run art`: 5 parts, 2 packs, 3 sheets, 158 frames, 3,502,406 bytes; `la1` 3,501,774 bytes in two sheets, 11,926,160 bytes of picture memory. `npm run marks`: PASS, 0 faults.
- What the page asks for: at its first load the shared pack, 1,427 bytes, and 22,343 bytes of `src/world/` in the script (esbuild, minified, PixiJS and src/data left out); nothing of `la1`. At the level's start `la1`: 3,568,667 bytes (pack.json 66,893, la1-0.webp 1,297,186, la1-1.webp 2,204,588, the floor's base tile kept lossless).
- The pack leaves another script's folder of `public/assets/` alone: one with no `pack.json`, or with one whose `packer` is a word (efb9453e; agreed with Q8 and G3). By the lead's word of 2:40 AM no `pack.json` is owed in `public/assets/ui/` unless the tools builder says the marks need one.
- The stills were taken again on this tree; the data's move changed none of them (the same bytes as on the tree before main was merged). Numbers: PACK.md, PAINTED 1 and WORLD.
- Answered once each, in at most 10 lines: the giants', the marks', the knight's, the effects' and the kit's painters, the screens' helper (R5), the mapper. The lines for a painter are on top of this file.
- NOT DONE: as WORLD; the mipmap measure was not taken again on this packing.

## WORLD and R8 (the lead's order of 2:08 AM MT), branch agent/world-sheets

- R8: `install(base?)` in `src/world/index.ts`, the app's one door. It calls the floors' `paintFloors()` and the bodies' `installBodies()`, starts the load of the shared pack `common`, and gives `{ ready, enter(level), leave(level), faults() }`. `enter` takes the level's id (`LA1.1`) or the land's code, never rejects, and answers false where there is no pack: the scene keeps its stand-ins. Its shape was mailed to /root/screens_app_builder at 2:27 AM MT. Tests: `tests/world/sheets/door.test.ts` (6).
- The three world branches stand together here: main d3960359, SEAM 2 1af14e7a (origin/agent/scene), the floors' 089329e1 (FLOOR 3c210fda and its props) and the bodies' 272b8895 (BODY 6432500b and the Gargoyle Hound). No conflict in any merge. The floors' branch brought the capture's `tools/view.mjs`, `views.mjs`, `walk.mjs`, `rates.mjs` with it (it had merged agent/capture); they are not mine and I did not touch them.
- `npm run art` on the joined tree: 5 parts, 2 packs, 3 sheets, 163 frames, 2,928,252 bytes; `la1` is 12,286,608 bytes of picture memory once loaded; 22 originals named by path and sha256. `public/assets/` is committed as the script wrote it.
- The stills (wide window, seed 20261202): the floor and the Boar Raider through the door at tick 1800; the level two minutes in at tick 7200 (Boar Raiders, Gargoyle Hounds, the food barrel); the Boar Raider's own pair at tick 1800 for PAINTED 1. Numbers and my look: `pipeline/art/PACK.md`, PAINTED 1 and WORLD. Every proof that shows a run was taken again on this tree.
- In the same run the door is tried with no pack on disk (false, faults named, 0 pictures) and left (the stand-ins' own count of parts again).
- The list of the scene's stand-ins and who paints each: PACK.md, the same section. MEASURED 25 ids on this rev, not 22.
- The loader's fault for a missing pack now reads the same whether the site answers 404 or its own page.
- Mipmaps measured a third time on the new sheet (2048x732): the ruling stands, off.
- No run-time probe: `npm run art` writes `src/world/sheets/packs.json` (the packs on disk), the loader reads it at build time and the door asks for no other pack; the check holds the list to `public/assets/`. Why: the capture's page counts a refused load as a fault (`tools/lib/game-page.mjs` l.63), so a land with no pack must cost no request.
- Agreed with /root/screens_helper_3 (R5) at 2:36 AM MT: `public/assets/ui/` is the interface kit's, written by its own script; my check leaves a folder with no `pack.json` alone and lets no part name a pack after it; its register carries the same mark (`originals`, `from`).
- NOT DONE: the app does not call `install` yet (G's WORLD BOOT); `npm run view` of the capture does not call it either, so a replayed view shows stand-ins. The load time on a phone or a graphics card is STILL UNKNOWN.

## PAINTED 1 (the lead's order of 1:39 AM MT), branch agent/world-sheets

- Joined with /root/bodies_builder: its rev 6432500b (my a80fb601 merged there, `from` on all 69 frames, body-common made by code) is merged here. `npm run art` wrote `public/assets/la1/` and `public/assets/common/`; they are committed as the script wrote them. The check is whole.
- The pair: `node src/world/sheets/dev/painted.mjs --what "Boar Raider"`: the real level at the wide window, seed 20261202, tick 1800, once with the stand-ins and once with the two packs entered; 27 bodies, 75 pictures (25 and 66 before main d3960359 was merged: the rules moved, every still of `pipeline/art/proof/` that shows a run was taken again on this rev). The two stills and the 400 percent sheet are in `pipeline/art/proof/`. The numbers and my look in words: `pipeline/art/PACK.md`, PAINTED 1.
- Mipmaps, MEASURED (`node src/world/sheets/dev/mip.mjs`): off against on at zoom 1 and at the widest zoom on the moving Boar Raiders. On costs 19% and 34% of the edges; the flicker is under 0.4% either way. RULING: off. Table in PACK.md.
- Load time on a phone or a graphics card: STILL UNKNOWN; the cloud machines draw in software only.
- A fault found and fixed on the way: PixiJS keeps the first load options it was given for an address, so a second load of a sheet with other options took the first ones. The measure's load with mipmaps goes under a name of its own. The game's load is not touched by it.
- A fault found and fixed: the dev pages asked the server for a favicon and logged a 404; they now name an empty icon.
- The floor (order 2) waits for the floors builder's FLOOR.
- The take of mine: its model, read from the file's content credentials before it was deleted, was `gpt-image-2.6-flare` (mailed to the lead at 1:40 AM MT).

## PACK, Q1 (P2 of work/SAMPLE-MAP.md 3.2), branch agent/world-sheets

Started 12:53 AM MT, Thursday December 3 2026. The full account of the pack is `pipeline/art/PACK.md`; this file holds what the mail has no room for.

### After the lead's word of 1:30 AM MT

- The command is `npm run art` and `npm run art -- --check` (the name `pack` is the reviewers' pack's, kit/05-ARCHITECTURE.md l.129, l.142). The one line of package.json is now `"art": "node pipeline/art/pack.mjs"`; /root/tools_builder was told. Where this report says "the pack" it means this command.
- THE MARK: a manifest names, as `from`, the tool's untouched file its frames were made from; the pack writes each original's path and sha256 into `pack.json` (`originals`, and `from` on each frame) and the check holds the original to that hash. A part made by code says `"made": "code"`. A frame with neither is refused. The pack reads an original only to hash it. A test proves the line, and that a changed original is named.
- The row in ASSETS.md's form is not written by the pack: ASSETS.md is not my file and its rows are added by whoever keeps the picture. `pack.json` is the packed files' row. QUESTION in the mail.
- The Boar Raider's trial below was run before `from` was owed: its `part.json` of 875c1de6 names no `from`, so today's pack refuses it until bodies_builder adds one line (`keys/index.json` there already holds each key's original and its sha256).

### What stands

| Thing | Where |
| --- | --- |
| `npm run art`, `npm run art -- --check` | `pipeline/art/pack.mjs`, `pipeline/art/lib/` (PNG read and write, picture work, the WebP writer) |
| The loader, `lay`, the plain painter of a manifest's look | `src/world/sheets/pack.ts`, `src/world/sheets/load.ts` |
| `enter`, `leave`, `entered`, `paint`, `frame`, `frameInfo`, `scaleFor` beside the scene's register | `src/world/index.ts` |
| The measure of the texture format | `pipeline/art/measure.mjs`, numbers in `pipeline/art/PACK.md` and `pipeline/art/proof/measure.json` |
| The code-made test part | `pipeline/art/test-part/` (`make.mjs`, `test-body/`, `test-floor/`) |
| The proof pages and their stills | `src/world/sheets/dev/` (`index.html` the sheets' own page, `level.html` the real level, `still.mjs`), `pipeline/art/proof/` |
| Tests | `tests/world/sheets/pack.test.ts`, `tests/world/sheets/loader.test.ts` |
| The one lent line | `package.json`: `"art": "node pipeline/art/pack.mjs"` |

The branch holds SEAM 9a597e20 (merged from agent/seam-pictures) and origin/main as of the rev.

### MEASURED

- The pack writes the same bytes on every run: a test packs the test part twice and compares the hashes of every file.
- `npm run art -- --check` on the repo: 0 parts, 0 packs, whole, exit 0 (no part's folder is on this branch). The tests break a pack three ways (a source changed since the pack, a packed file changed or laid there by hand, a frame's file gone) and the check names each and fails. The limits of 4096 a side and of 50 MB a file are read in the check's code; no test breaks them on a packed folder (one test lays frames into several sheets and finds none over the limit).
- Pixels a L: wide 80.00, iPad 98.53, both phones 96.44. The pack scales to 98.53 and never up.
- Texture format, Chromium 159.0.8154.6 on software drawing, median of 21 loads. Bodies sheet 1024x408: PNG 428,452 bytes, 10.3 ms; lossless WebP method 4 322,154 bytes, 12.6 ms; lossy 90 126,636 bytes, 15.5 ms, colour off by 9.88 on average and 87 at most. Floor 940x1673: PNG 3,073,102 bytes, 37.7 ms; lossless 2,482,446 bytes, 60.2 ms; lossy 90 586,946 bytes, 50.4 ms, colour off by 4.82 on average and 59 at most. Full table in PACK.md.
- RULING: lossless WebP for every sheet with alpha (25% under PNG on bodies, 19% on the floor). A floor tile that stands alone and is opaque may ask for lossy in its manifest; the default is lossless. `--format png` remains.
- The test pack: 12 frames, 2 sheets, 16,564 bytes in files, 331,364 bytes of picture memory.
- The real level with the test pack entered, seed 20261202, 30.00 s of the rules' clock: wide 126 pictures of 182 parts, iPad 113 of 172, upright phone 121 of 182, sideways phone 133 of 199. Before `enter` and after `leave`: 0 pictures, no painter asked. No address outside the page's server asked.
- A trial, not committed: the Boar Raider's folder of agent/world-bodies 875c1de6 (`part.json` and `keys/`, read by `git archive` into `out/work/`) packs as it stands: 23 frames, 1 sheet of 512x188, 106,294 bytes, 385,024 bytes of picture memory; `--check` whole, exit 0. I looked at the sheet: the edges are clean, no frame is cut.

### The picture tool

One test take was made (transparent PNG, 1254x1254, the tool's default model, before the lead's rule of 1:15 AM that every take names its model). It works in my sandbox. The take is not kept. Finding: of 1,572,516 pixels 1,347,833 were clear, 241 fully solid and 224,442 between, so the pack cleans alpha (12..236) by default. Takes made 1, kept 0.

### Mails sent

- /root/scene_builder, about 1:03 AM: what SEAM SHAPE lacked for the sheets (enter and leave, trimmed frames, anchors not clamped, `add`, filtering at load, frame names).
- /root/floors_builder and /root/bodies_builder, about 1:04 AM (11 minutes after the start): what a part's folder must hold.

### PICKS

11, each with its file and line, in `pipeline/art/PACK.md` under PICKS.

### NOT DONE

- Nothing in the app or the capture calls `enter(<land>)`: the built game shows stand-ins until one line is added outside my folders.
- `public/assets/` is empty: no part's folder is on main yet.
- The flash: `lay` does not pass the sink's 11th word `add`, which the contract does not name yet.
- UNKNOWN: load time on a phone or with a GPU (measured on software drawing only); shimmer of a moving body without mipmaps.
- The first full `npm test` of this package failed one test of the scene's folder (no file outside it may name its dev folder): a comment in my still script named it. Fixed; my level page uses the scene's public entry and a rider of its own.
