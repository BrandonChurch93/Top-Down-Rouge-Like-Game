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

## WORLD 4 (the lead's words of 4:27, 4:31 and 4:49 AM MT: KIT and FX 3 on top of WORLD 3, R40, what the painters mailed since, on main 4d7e88cd, T26)

- Holds WORLD 3 e5031175 whole and: the effects' aa2ce94e (FX 3, `fx-greatsword` in `common`), the kit's 5d5b8ad3 (`ui-kit` in `common`; `public/assets/ui/` written by `node pipeline/art/ui_kit.mjs`, Q8's script, 53 files, 8,716,756 bytes, committed here), the marks' 55a287a8 (MARKS 3: the plan's dark rim on the danger marks, the lead's ruling of 4:01 AM MT; `installField`), the bodies' 7d0cdb5f (BODY ELITE), the giants' 0c28c746 (the Siege-Breaker Ogre, 150 frames), the floors' 28023f5d (LOOT 2: the gems made anew, smaller). No conflict in any merge. 017e890e (WORLD 3 with FX 3 and the kit alone) was tested whole and pushed on the way: npm test 249 files, 248 passed, 1 skipped; 3,439 passed, 0 failed, 44 skipped; build 756 files.
- A RED OF THE JOIN, cured by its owner: BODY ELITE 2b0a6da3 with the giants' two lines failed tests/world/bodies/painter.test.ts l.225 (7 lines expected, 9 given: the bodies' own list takes the big bodies' in). Mailed to Q3 at 4:45 AM MT; 7d0cdb5f counts its own lines apart.
- R40: the door calls `installField()` once the shared pack stands (`void ready.then(...)`), so the field's numbers are painted on the kit's digits where the pack holds them. MEASURED: `level.number` is off the scene's list of stand-ins through the door (10 left, 11 on WORLD 3).
- THE 10 STAND-INS still listed through the door (MEASURED, `after.standInIds` of the proof's facts), and who owes each (STATED by work/SAMPLE-MAP.md 3.1 and 3.2 or my PICK, as in PACK.md's list): `level.enemy` Q3 and Q3B (the Ironclad Captain is Q3B's next rev); `level.enemy.form` Q3; `level.enemy.health` Q8's pieces are packed, the row of the contract is F's (CONTRACT 4), the painter Q6; `level.enemy.flash` the status marks, Q7; `level.elite.going` PICK: Q3 the body, Q6 the gold cue; `level.shot` PICK: Q7; `level.weapon.trace` Q7 (FX 3's frames are packed, the scene lists the shape in SCENE 18); `level.weapon.spark` and `level.guard.spark` Q7, STATED painted by `fx-steel`, yet the scene still lists them: Q7 with F; `level.ring` Q7 (heal, revive, level, gem, pickup, chest; the rider's hit is Q6's and painted).
- 4096 A SIDE: the plan's line is game-plan/STORES.md l.175 ("Sprite sheets are 4096 px a side at most"); the packer holds it (`MAX_SIDE`, PACK.md's PICKS). No line of the plan or the kit says 4096 stands on every device: l.174 makes WebGL 2 the base and l.213 leaves the phones UNKNOWN until Brandon names them. STATED from outside: WebGL 2 itself promises only 2048 (the OpenGL ES 3.0 floor; https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf), and of the WebGL 2 reports of web3dsurvey.com read Dec 3, 2026, all of Android give 4096 or more and all of iOS 8192 or more (https://web3dsurvey.com/webgl2/parameters/MAX_TEXTURE_SIZE). MEASURED here: 8192 on this machine's software drawing (kit/PROGRESS.md l.549). The loader does not ask the device today.
- `npm run art`: 14 parts, 2 packs, 3 sheets, 672 frames, 10,945,704 bytes. `la1` 580 frames, `la1-0.webp` 4096x2612 7,873,134 bytes, 49,085,072 bytes of picture memory (WORLD 3: 35,191,440); `common` 92 frames, 2048x728, 867,982 bytes, 5,963,776 bytes of picture memory. A level of land 1 holds 55,048,848 bytes of picture memory of the two packs.
- The page: the first load asks 902,986 bytes of the shared pack (WORLD 3: 508,671): FX 3's nine frames, which no run draws yet, are 354,556 of the sheet, the kit's thirteen 32,030. The script holds 67,147 bytes of `src/world/` (WORLD 3: 62,074). The level's start: 10,335,384 bytes of `la1` (WORLD 3: 7,839,645).
- `npm run marks`: FAIL, 13 faults, all the kit's (11 WebP originals the tool cannot read, the font). It is PASS below the kit. The tools builder's MARKS KIT c80eb0c4 is listed for the trial t27 (the lead, 4:49 AM MT); it is not on origin/agent/tools (its head d20e1c1e) nor under any name of the remote I could read, so marks with it is UNKNOWN to me: not run.
- The mipmap measure on this packing (the sheet 4096x2612): edges lost 19% and 34%; flicker 0.177% and 0.147% at zoom 1, 0.379% and 0.276% at the widest zoom. Off stands.
- MAIN 4d7e88cd (T26) merged, no conflict. The packs' bytes did not move by it; the run of the seed did (DV16), so the three pairs of stills were taken again: the Boar Raider pair 99,103 bytes and 292 parts as stand-ins, 209,070 bytes, 162 parts, 78 pictures painted; through the door at tick 1800: 4,985,107 bytes, 167 parts, 154 pictures; at tick 7200 (90 bodies: 64 Boar Raiders, 25 Gargoyle Hounds, 1 Ironclad Captain a stand-in): stand-ins 148,727 bytes and 823 parts, painted 4,974,043 bytes, 420 parts, 352 pictures. After the door's leave 10 and 14 pictures stay (the shared pack's); with the shared pack let go 0 pictures and 292 and 819 parts, the counts of no pack on disk.
- THE LEDGER (`pipeline/PICTURE-MEMORY.tsv`, made by `node src/app/doorways/picture-memory.mjs`, committed with this rev; `--check` PASS): 53 pictures under public/; the base 51 files, 47.2 MB (the kit's 50 under `public/assets/ui/` and `common-0.webp`); LA1 2 files, 49.1 MB; the peak, the base and LA1, 96.3 MB of the plan's 300 MB (game-plan/STORES.md l.175). `la1` alone was 35,191,440 bytes on WORLD 3 and is 49,085,072 now.
- CONTRACT 3 (src/sim/contract/README.md l.447 to l.459, "What each owner fills"): no row of the table names the sheets or a painter, and none of the four waiting flips (AnyShape, PickupKind, a null weapon, EVENT_TYPES) names a file of mine; tsc is clean on this main. Nothing of mine is owed to it.
- NOT DONE: no elite, Giant, Ogre, chest or guard's hit lies in my stills: STATED by their painters.

## WORLD 3 (the lead's words of 3:02, 3:15, 3:45 and 3:59 AM MT: what the painters handed since WORLD 2, on T23; no red or green-cluster gem in a pack; `npm run view` through the door; the mipmap measure again)

- Holds main 1f6cef35 (T23) and the newest rev each painter mailed me green before 4:15 AM MT: the bodies' 11e18eb3 (BODY WINGS, over BODY RIM daaa74fc and f9cbc8b3), the floors' b4eab3c5 (CHEST a68541e5, SOLIDS 867fdd50, GEMS 0a2fa363, FLOOR LAND), the giants' d477f413 (GIANT 2, over GIANT f8749277), the marks' 9417f6d8 (MARKS, over MARKS 1 b49ab56), the effects' 9f4da7a3 (FX 2, over 7fa6108, 3ad0a13 and FX 1 6a53fbe), the rider's a9afc1c0 (RIDER 2, over b9594977). No conflict in any merge. The door's `install()` calls `paintFloors()`, `installBodies()`, `installEffects()`, `installRider()`, `installBig()`, `installMarks()`. The kit (5d5b8ad3, over b36d3a50) is its own rev on top, see below. The effects' FX 3 aa2ce94e (4:17 AM MT, `fx-greatsword`) came after the pack was closed: WORLD 4.
- A FAULT OF THE JOIN, cured in my file: the marks' 9417f6d8 uses `ANY` in a table of rows as its file is read. Each painter imports `src/world/index.ts` and is imported by it, so once the door named the marks, the page stopped at its start ("Cannot access 'ANY' before initialization") and under the tests the rows read `undefined`. On the painter's own branch nothing showed it, since the door did not name the marks there. `ANY` and `FLAG` now lie in `src/world/sheets/words.ts`, which reads no painter, and `index.ts` gives them on in its first line; `tests/world/sheets/door.test.ts` holds that line first. No painter's file is touched.
- THE GEMS (HIS RULING 2 of the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT): the pack holds PA3's cyan shard, violet diamond and emerald peaks (Q2's GEMS 0a2fa363; my look at the three files; the small tier in the stills). Between 3:50 and 4:08 AM MT the three old gems were held out of the pack by `pipeline/art/held.json`, a list the packer and the door both read: it stays, empty, for the next picture that must not ship while its part's files stand.
- THE PROPS THAT SOUND (F's ask of 3:42 AM MT, STATED by F as the lead's pick of 3:06 AM): `feedProps(pack, feed)` and `propsInView(view)` in `src/world/index.ts`. A feed is asked only while its pack stands. No painter feeds it yet (Q2 told).
- The marks are code and stand with no pack: with no pack on disk the level draws 22 of the 25 stand-ins, through the door 11. The proof (`painted.mjs --door`) held "back on its stand-ins" to the stand-in still's count of parts; it now holds it to the count with no pack on disk (319 at tick 1800, 818 at tick 7200).
- `npm run marks` is not in `npm test`: a painter's green rev can fail it (the bodies' daaa74fc did, 18 faults of ASSETS.md, mended by f9cbc8b3), so I run it on every merge. On this rev: PASS, 102 pictures, 0 faults.
- `npm run art`: 11 parts, 2 packs, 3 sheets, 494 frames, 8,133,842 bytes. `la1` 424 frames, `la1-0.webp` 4096x1764 5,447,858 bytes, 35,191,440 bytes of picture memory (WORLD 2: 157 frames, 11,926,160); `common` 70 frames, 481,396 bytes, 3,080,192 bytes of picture memory. The Giant's 99 frames at 484 px took the sheet to 4096 wide, the widest a sheet may be.
- The page: the first load asks 508,671 bytes of the shared pack (WORLD 2: 1,427; the rider, his horse and the hits lie in it) and holds 62,074 bytes of `src/world/` in the script, by `node src/world/sheets/dev/bytes.mjs`, new and kept (WORLD 2's tree by it: 22,343, the number mailed then; the 23,275 and 35,091 of my notes between came of another command, which counted the bundle's wrapping too and is dropped). The level's start: 7,839,645 bytes of `la1` (WORLD 2: 3,568,667).
- The door keeps the shared pack for the page's life: after `leave(level)` the rider and the hits stay painted (10 pictures at tick 1800, 12 at tick 7200).
- THE LEDGER of picture memory (`pipeline/PICTURE-MEMORY.tsv`, the lead's rule of 3:59 AM MT) is not made: its tool is not on 1f6cef35.
- `npm run view` calls the door with no line of mine or of `tools/`: it opens the game's page, and the app's WORLD BOOT asks for the land and makes `game.draw()` wait for it. MEASURED in a scratch join of this branch (as of 59cda77e) and `origin/agent/screens` c37771d1 by `node src/world/sheets/dev/view-door.mjs`: the door says painted, the still of `npm run view` shows the painted ground, props and Boar Raiders. On this branch alone the script exits 1 (the app has no door here). Every committed replay is refused on this data set until the riders' RIDE T22, so the script makes its own short run in the page, NOT committed.
- The mipmap measure taken again on this packing (the sheet 4096x1764): edges lost 19% at zoom 1, 35% at the widest zoom; the flicker without and with mipmaps 0.178% and 0.157% at zoom 1, 0.380% and 0.261% at the widest zoom. Mipmaps stay off.
- The kit (5d5b8ad3, in place of b36d3a50) is its own rev on top: `node pipeline/art/ui_kit.mjs` writes `public/assets/ui/` (its own script, its own pack.json) and its part `ui-kit` (13 frames by code: the digits and the health bar) goes into `common`. With it `npm run marks` reads 13 faults, all of the kit: 11 WebP originals the tool cannot read and the font with no row; `tools/marks.mjs` is the tools builder's and Q8 asked the lead. So the rev below it, with the marks at PASS, is mailed beside it.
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
