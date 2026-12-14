# Recipe: the Runner's thrown knife, a painted piece (`fx-knife`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The pictures of `original/` were generated, by the model `gpt_image_2_6_flare` (OpenAI). TWO takes of three allowed, by the lead's ruling of Dec 5, 2026, 3:14 PM MT on the leg's sheet ("THE QUARREL STANDS IN for the build ... once the leg is green you may make up to THREE takes of a thrown knife and keep one, a sheet to me before it is wired (the knife beside the quarrel on the leg, wide and upright, 100 and 300 percent)"). The leg was green by its own tests when the takes were made (FX 41, 299e2488: tsc clean, the quick list 451 passed); no whole run had been made of it.

A working picture: Brandon has not seen it. IN THE GAME: NO. In no pack of the game.

## What it is for

The knives of the Runner's Knife Flick (kit card R2) on their leg from his hand to the root (`src/world/effects/strays.ts`, `flickLeg`): three of them, laid by the code with a shadow and a pale streak, with no line of a shot about them. Today the leg lays the pack's quarrel (`fx-quarrel/quarrel`) as a stand-in. The knife is not for the shots IN the lanes: those stay the plan's painted missile with its two lines.

## What is here

- `original/t1_knife_leaf.png`, `original/t2_knife_kite.png`: the pictures as the tool handed them, bytes untouched (sha256 in the table of takes; never saved again by a program, so each still carries its content credentials block `caBX`). `original/prompts.json` holds both prompts whole.
- `cut.py`: cuts the kept take by its alpha (alpha 1 to 11 left out), writes `pieces/knife.png` and `pieces/index.json` with what it measured, and `part.waits.json`.
- `part.waits.json`: the part for the packer, WAITING (the packer reads `part.json` alone). Its length stands for the setting `shot_body_max_len_L`, read by name; no size is typed. PICK K1 (`game-plan/BALANCE-feel.md` l.203: "a painted missile is at most `shot_body_max_len_L` long"): the knife takes the whole of it, as the quarrel does.
- `knife_sheet.py` and `proof/`: the sheet of the knife beside the quarrel on the leg and what was measured on its stills (`proof/knife-measured.json`).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in each call: `model: "gpt_image_2_6_flare"`. MEASURED on each file, read from its own PNG chunk `caBX` (C2PA; 23,588 bytes on take 1, 21,815 on take 2): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 2048x768 (take 1) and 2172x724 (take 2), RGBA.
- Passed in, both takes: `references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png` (git blob 7bac9d2f), whole, for the painted style and (take 1) the Fox's teal and brass; and `assets-src/fx-quarrel/original/t1_quarrel.png` (a kept take of mine), for the layout alone. Nothing rejected was passed in. Approved EN5-3 shows the Fox with NO knife: the knife's shape is of the prompt, not of an approved picture.
- The skills `media` and `user:reference-derby` were loaded before the takes.
- Date: Dec 5, 2026, 3:43 PM MT, the two calls side by side.

## Takes: 2 made, 1 kept (the tripwire of 12: 2; the lead's leave: 3, the third not spent)

| Take | File | sha256 | Bytes | Size | Kept | Why |
|---|---|---|---|---|---|---|
| 1 | `original/t1_knife_leaf.png` | `5aea710d63fa374113b52608679f248d19821be95f89c124343dcf65d05d675b` | 1,461,628 | 2048x768 RGBA | YES (my pick; the lead's ruling on the sheet open) | one knife alone, level, point to the right: a ring pommel of worn brass, a grip bound in teal cord between two brass bands, a stub of a brass guard, a broad leaf blade of bright steel with a ridge and four nicks, a dark painted outline; no letter, no number, no glow, no pink |
| 2 | `original/t2_knife_kite.png` | `a000fee3f86bb40e1ca39a879e2f8a59c215097098b941da32878e21d4b316a8` | 912,380 | 2172x724 RGBA | NO | one dagger of a single piece of blued iron, a leather thong on its tang, bright ground edges; clean, but at the size it is drawn its dark flat reads as an arrowhead or a spear's head, not a knife |

## What was measured on the takes

- The danger colour (`research/round6/tools/danger_check.py`): take 1: 448,569 px of body, 0 in the danger window, 0.000 percent: PASS. Take 2: 417,161 px, 0 in the window: PASS.
- `cut.py` on take 1: the knife is 1878 px long (that length stands for `shot_body_max_len_L`); its breadth is 237 px at the pommel (0.1262 of its length), 207 px at the grip (0.1102) and 363 px at the blade (0.1933); the piece is 1895x384; 11,245 px of alpha 1 to 11 left out; the paint's middle lies -0.5 px across and 0.0 px down from the piece's middle (the piece is laid by its centre).
- Beside the quarrel (1999 px long; 331 px at the vanes, 87 at the shaft, 284 at the head): the knife at its narrowest (the grip) is 2.5 times as broad as the quarrel at its shaft, each as a share of its own length.
- ON THE DRAWN STILLS (`knife_sheet.py`, `proof/knife-measured.json`, a trial pack of a side tree): wide 1920x1080: the knife 40 x 8 px drawn for the pack's 40.0 x 7.8, the quarrel 40 x 7 for 40.0 x 6.9; upright phone: the knife 47 x 9 for 48.2 x 9.4, the quarrel 48 x 9 for 48.3 x 8.3; on the release tick the knife lays 1.34 (wide) and 1.38 (phone) times the quarrel's pixels; the pieces' own pixels about the place the page said at worst 1.2 px (0 wanted).

## What a fresh eye would fault (the kinds of kit/FAULTS.md)

- one thing reads as another: at 100 percent the knife is a pale spindle with a dark butt: a blade, but the ring, the binding and the guard are not seen as such; three close on one another read as one pale bundle near the hand and on the root.
- does not match the approved picture: approved EN5-3 shows the Fox with no knife at all; the knife's shape is mine.
- blurry where it should be sharp: the ridge, the nicks and the cord are lost at the size drawn.
- light that does not agree: the blade's highlight is painted along one edge and turns with the piece.
- the picture hides the play: UNKNOWN on a pale floor (the sheet's stills stand on one floor, level 1.5's).

## The prompts, whole

`t1_knife_leaf.png`:

```
Image 1 is an approved painting of three characters from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, warm worn metal, rich but muted colours) and for the colours of the fox raider on the right (deep teal cloth, gold-trimmed brass). Do not draw any character, animal, chest or coin from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt.

Draw exactly one object, alone: a single small throwing knife, lying perfectly level with its point to the right and its pommel to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no hand, no fingers, no sheath, no ground, no shadow, no glow, no trail, no motion streak, no sparks, no blood, no text, no letters, no numbers, no runes, no symbols, no maker's mark, no frame.

The knife, from left to right:
- a small round ring pommel of worn brass;
- a short straight grip, about one third of the knife's length, bound in criss-crossed deep teal cloth cord with two thin brass bands;
- a very short, stubby brass crossguard, only a little broader than the blade;
- a broad leaf-shaped blade of bright polished steel, about two thirds of the knife's length, widest a third of the way along and tapering to a sharp point, with a raised middle ridge, one bright highlight along the upper edge, a cool grey shade along the lower edge and a few small dark nicks.
The whole knife is stout and easy to read as a knife when drawn very small: about three and a half times as long as it is broad at its widest, symmetrical about its long axis, with a clean dark painted outline of even weight all the way round it.

Colours: bright steel, grey shade, worn brass, deep teal cord, dark brown-black outline. No red, no pink, no crimson, no magenta, no purple anywhere. Flat even light, no cast shadow, no reflection of a scene in the blade.
```

`t2_knife_kite.png`:

```
Image 1 is an approved painting of three characters from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, warm worn metal, rich but muted colours). Do not draw any character, animal, chest or coin from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt.

Draw exactly one object, alone: a single bandit's throwing dagger forged from one piece of iron, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no hand, no fingers, no sheath, no ground, no shadow, no glow, no trail, no motion streak, no sparks, no blood, no text, no letters, no numbers, no runes, no symbols, no maker's mark, no frame.

The dagger, from left to right:
- a flat tail with a small round hole through it, of the same dark iron;
- a short, narrow, flat tang grip, about one third of the dagger's length, wrapped in plain tan-brown leather thong;
- no crossguard at all: the grip swells straight into the blade with two small square shoulders;
- a broad kite-shaped blade, about two thirds of the dagger's length, widest right after the shoulders and tapering in two straight edges to a sharp point; the flat of the blade is dark blued forge-black iron with hammer marks, and both cutting edges are a broad band of bright ground steel that shines pale, so the blade reads as a bright arrowhead shape with a dark middle.
The whole dagger is stout and easy to read as a blade when drawn very small: about three times as long as it is broad at its widest, symmetrical about its long axis, with a clean dark painted outline of even weight all the way round it.

Colours: pale bright steel edges, dark blue-black iron, tan-brown leather, dark brown-black outline. No red, no pink, no crimson, no magenta, no purple anywhere. Flat even light, no cast shadow, no reflection of a scene in the blade.
```

## The part waits (Dec 5, 2026, 3:51 PM MT)

- The packer's file is `part.waits.json`, not `part.json`: the packer reads `part.json` alone, and the game's packs are the sheets builder's to commit.
- To make the sheet's pack (a trial pack outside the repository): copy the file to `part.json` in a side tree and run `node pipeline/art/pack.mjs --src assets-src --out <folder> --format png` there; the stills take it by `--packed <folder>` and lay the knife by `--legpiece fx-knife/knife`.
- It is renamed to `part.json` in the rev that lays the knife in the game: after the lead's yes on the sheet, with the sheets builder's count of the common pack's frames after it (ONE frame more).

## The part is the packer's (Dec 5, 2026, 4:06 PM MT)

- RULED by the lead, Dec 5, 2026, 4:01 PM MT: take 1 is the leg's piece for the Runner's Knife Flick, the leg only (the lanes' shots stay the scene's), for T50; the quarrel stays the piece where a pack holds no knife; no third take.
- `part.waits.json` is `part.json` from this rev on (`cut.py` writes `part.json`); the lines above that name the waiting file tell how it stood until then. The pack is the sheets builder's to make and commit; his count of the common pack with this one frame: 233 frames, still one sheet (STATED by him, Dec 5, 3:56 PM MT; MEASURED when he packs it).
- The code: `src/world/effects/strays.ts` `LEG_KNIFE`, `legPieceOf(book)`: the knife where the pack holds `fx-knife/knife`, else the quarrel. A still of the stand-in is made by `--legpiece fx-quarrel/quarrel`.
- `knife_built_proof.py`: proves on the drawn stills that the built leg is the sheet's knife pixel for pixel, and that a pack with no knife lays the quarrel (`proof/knife-built-measured.json`).

## The knife in its lane (Dec 11, 2026, 5:38 PM MT): the piece is in the game's pack and the lanes' shot is the knife

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

- What stood above ("IN THE GAME: NO", "the leg only") tells how it stood on Dec 5. Since then the piece is in the common pack (`public/assets/common/pack.json`, the frame `fx-knife/knife`, 49x10 px; the sheets builder's commit), the leg lays it, and the contract says whose missile a shot is (`WorldItem.by`, ct86, on my own ask). The lead's fx133 of Dec 11, 2026, 5:08 PM MT: "Your next (the enemy shots that are no quarrel, the Runners knives first): go on".
- NO TAKE for it: the kept take 1 is the knife of the lane.
- The code: `src/world/effects/shots.ts`: `THROWN` (the body of the data that looses a missile, and the frame its missile is: the Fox alone today), `thrownBy`, `KNIFE` (the knife's own figure for the plan's two lines, measured on `pieces/knife.png`), `knifeShot`. A body that is not named in `THROWN`, and a pack without the frame, lay the arrow as before.
- The test first: `tests/world/effects/shot-knife.test.ts` (RED 3d9bab98: 8 passed / 5 failed; GREEN 6c134ae5: 13 passed).
- `lane_sheet.py`: the strip of every tick of one flight, BEFORE and AFTER, and what it measures on the drawn stills (its head tells the three pages and every check; it stops where one fails). To make it again: its head's commands, on the head of the looks line and on two local trials (BEFORE: `THROWN` empty; NONE: `shotPainter` returns at once for an item of the kind `shot`), then `python3 assets-src/fx-knife/lane_sheet.py --before knife/before --after knife/after --none knife/none --main <main's sha> --faults "..."` with `DK_STILLS` unset (out/work).
- The flick was found by `node src/world/effects/dev/still.mjs --level 1.6 --windows wide --packed public/assets --out <dir> --shotscan 0,36000`: the Fox's three knives first stand live at tick 14527 of the dev page's ride (seed 20261202), once in 36,000 ticks.
- `proof/Dusk Knight - The Runners knife in its lane, the Foxs own knife where the game drew an arrow, every tick of one flight, before and after, Borderland Keep level 6, the computer, the pages of cf2fc7a2 and 3a73c2c7 - main c8fa7029 - 2358x2907.png` (2,450,476 B) and `proof/knife-lane-wide-3a73c2c7.measures.json`.
- MEASURED on the stills (Dec 11, 2026, 5:29 PM MT; the pages 3a73c2c7, cf2fc7a2 and 715efb8e, the two last local trials, never pushed): knives listed on ticks 14527 to 14541 (15 ticks, the card's 0.25 s); on each BEFORE is not equal to AFTER and neither to NONE; before and after the three stills are equal pixel for pixel. On 32 drawn knives (13 not measured: near the release, off the window's edge, or under a neighbouring lane's edge lines): the middle of the breadth at most +0.10 px off the place the scene lists lifted by `shot_flight_height_L` (0 wanted); the butt at most -0.51 px, the point at most -2.16 px (short: its lines run out thinner than a pixel) off the frame's length with the two lines; the breadth at most 15.21 px for 14.27 wanted. The knife is laid 32.0x6.3 px in that window (64 px a L at the Fox's ring) for a frame of 49x10: no larger than its file.
- NOT A TWIN: the page's `--noshots` takes the lane with the knife (the lane is the knife's hazard's own mark): about 199,000 px of each flight still. Said in still.mjs.
- What a fresh eye would fault: on the leaf, whole.

## The knife held at its line's end (row O2569; Dec 14, 2026, 5:52 AM MT): the sheet

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
No sheet already made is made again for the line and nothing already sent is rewritten.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

- NO TAKE for it: the kept take 1 is the knife. The cure itself is the commit `cfa14163eaef81fa8339ce47f23d47ad7b5a3dcc`, its cast taken out by `8dc1e8a51c41112b6395c5c57dd433fbe0a5e276` (`src/world/effects/shots.ts`, `thrownShot`, `heldBack`: the piece drawn back along its way so that its foremost place stands on the end of its line; the shadow stays on the ground place; a PICK marked there with its undo). This head adds the sheet the lead's fx200a asks ("Row O2569 does not close before the cast is out and the sheet is read."), its script, and two words of the dev page's tool.
- `line_end_sheet.py`: its head tells the three sets, every proof and every measure; it stops and writes nothing where one fails. It reads no git and types no number of the game.
- THE SHARE OF THE TICK, found on the first making (my slip, owned in my record): the scene lays a missile between the place it was and the place it is by the share of the tick a picture is drawn at; the tool's stills of `--keys` were drawn at the share 0, a tick's START, where the knife lies a whole step short of its line's end, so the three sets made first held BEFORE and AFTER EQUAL BYTE FOR BYTE on all four ticks (MEASURED: the sums files `after.md5` and `before.md5` of those sets, one sum, b7007a992582b36c8b45f29e1aafef0c). The tool's new word `--keysshare <0..1>` (default 0: what it drew before) draws the stills of `--keys` at that share and writes it into each still's record as `share`; the sheet's sets are drawn at the share 1, a tick's END.
- To make it again, on a tree that holds this head, from the repository's root, each set into a folder of its own (`DK_STILLS` unset; out/work): `node src/world/effects/dev/still.mjs --level 1.6 --windows wide --packed public/assets --out <dir> --bare --keepshots --keys 14539:knife@0+1+2+3 --keysshare 1`, three times: on the tree as it stands (after); on a local trial, never committed, with ONE line turned, `const back = 0;` (before: the undo the PICK names); on a local trial, never committed, whose shot's painter lays nothing (none). Then the sums of the sets of the share 0 beside them, and `python3 -B assets-src/fx-knife/line_end_sheet.py <the tree's full sha> 212 "<what a fresh eye would fault>"`. The two trials and the order are written whole in my record's entry of this head (the scripts knife3.sh and knife4.sh, read by floor reader 2 and the prober before their one run each).
- PICKS, mine inside my piece (the plan is silent on a sheet's making): BEFORE is the undo of the PICK on today's file, not the tree of before the cure (that one does not fit the joined tree); four stills a set (the knife's last three ticks and the tick after, the control: `--keys 14539:knife@0+1+2+3`); the page's own rider, not a stored ride; the knife followed is the scene's item 212 (of the Fox's three the one that stands whole in the window and flies the nearest to level); the stills at the share 1; the second page's cells 0.75 L each way.
- UNKNOWN: whether a wall cuts any of these lines (the search does not tell it). STATED, the finder's: `work/OWED.md` l.3296 (14 px beyond the mark's end, another ride and data set); not claimed again.
- THE FIRST RUN OF THE SCRIPT STOPPED (5:46 AM MT, exit 1): the cut's name was 260 bytes, over the disk's 255, and two pages lay written without the cut and the measures. My slip (I lengthened the name and did not count it; the script wrote file by file). Since then the script holds every name to 255 bytes and makes every byte before it writes a file: all or nothing. The two pages of that run are no sheet.
- `proof/Dusk Knight - The Runners knife held at its lines end before and after at the end of each tick the computer a working look page 1 of 2 - 1500x2385.jpg` (1,079,614 B: what a player sees, the window's own size), `... page 2 of 2 - 1612x2938.jpg` (1,414,730 B: the end of the line, 4 times the window's size, not smoothed), `... a cut of page 2 the band of tick 14541 - 1612x570.png` (74,996 B: the cut for the lead, the page's own pixels) and `proof/line-end.measures.json` (written by the script; never typed by hand).
- MEASURED by the script on the drawn stills (Dec 14, 2026, 5:52 AM MT; the tree 87037cff0a174c968d732bfa550865072fafd609 with this head's tool laid; seed 20261202; the computer's window): on ticks 14539 and 14540 BEFORE and AFTER differ in 0 px; on tick 14541 in 1118 px; on tick 14542, the control, the three stills are equal pixel for pixel. The followed knife 212 on tick 14541: the farthest paint +10.35 px BEFORE and +3.37 px AFTER against the lifted end of its line (above 0 is beyond the end; the two lines about the figure are 4 px by the data and lie beyond the piece's foremost place); the piece drawn 6.98 px back. Knife 213 on that tick: +10.72 px BEFORE, +2.18 px AFTER, drawn 8.54 px back. Knife 214 is not measured on any tick (its band runs past the window).
- STATED (reckoned, the painter's own sum; not measured on a still): on tick 14541 knife 212 has 8.0 px left to its line's end and a lead of 16.01 px, so a hold of 8.01 px is due; the hold is seen over 0.1322 of that tick, its end. At a tick's start no hold is drawn on any of the four ticks. How many pictures the game draws a tick is not read here.
- NOT PROVED: why knife 212 is measured 6.98 px back where 8.01 px is reckoned (my reading: the measure counts only paint that stands 9 of 255 or more off its twin, and the knife's dark line over a dark ground is not counted). No hunt was made.
- NOT SHOWN: any window but the computer's; any other flick; how it reads at speed (no film was made).
- What a fresh eye would fault (the kinds of kit/FAULTS.md; no number): LOOKED AT by the painter on the two pages of the first run (the same stills; that run stopped before its cut). One thing reads as another: at the window size the knife is a pale sliver inside a heavy pink and dark outline, and the hold, some seven pixels, is not told from BEFORE without the enlarged page. Parts pass through each other: AFTER the two lines about the figure still lie over the dark edge line at the end of the lane by their own breadth; only the piece itself stops at the end. Visible seam or edge: enlarged, the outline is stepped in hard pixels. Flat or plastic material: the shadow is a faint grey smudge. Motion that stutters or floats, flicker or pop: UNKNOWN, these are stills; the piece holds while its shadow goes on for a small part of one tick and is gone on the next, which a film alone can show.
