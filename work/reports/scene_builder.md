## THE SECOND SHA FOR THE ROUND AFTER T55: the stand-ins' pulse of a hit reads HitFlash_rgb (addendum 047); ring-spot's one part; the sector's step; O1886; the data builder's 65f097d5 and the SECOND T55 head merged under (Dec 7, 2026, 12:18 AM MT by my clock)

**681ea6245998f446024fe062bb63151c8a52a740**, agent/scene-t55, over 3b36797ca87432893972ee45016e8c13ff7aab20 (taken by the lead at 11:22 PM MT).
THE TREE'S src/data/MANIFEST.json IS MOVED, by the merge of the data builder's sha and by nothing of mine.

### (1) What lies over 3b36797c, in order

- 66ffc4e6d64bda838af5fd2344c3cf01d0f1f6ed: MERGE of the data builder's 65f097d575894c844f5bee030007e53bec5e1a40
  (addenda 046 and 047, the setting HitFlash_rgb = #FFF4DE). 39 paths (19 added, 20 changed), MEASURED by
  `git diff --cached --name-status` before the commit: none of src/scenes/level or tests/scenes/level.
- 913b1ab1e4a0ce0861cc153884f89af6b3248ed9: RED, 3 of 6 (tests/scenes/level/hit-flash-colour.test.ts 2 red,
  hit-flash-colour-read.test.ts 1 red; the helper tests/scenes/level/hit-pulse.ts).
- 351767f8ef501494727c548d260c9e26179776f6: THE CURE, and O1886 (kinds.ts, standin-style.ts, table.ts,
  flashing.test.ts).
- 2a02db01f0dcb07c0971dc22dfacd32281b8b42f: ring-spot.test.ts, the one part.
- d87eba3b27ec7657133bdb09872564c8675274be: the sector's step (shapes.ts, one line and its note).
- 681ea6245998f446024fe062bb63151c8a52a740: MERGE of the second T55 head 657fe2408c68602f7e04ca25c07482bc87446e52
  (tree 8af647f6, read back by `git rev-parse 657fe240^{tree}`). Six paths, the six the lead named, MEASURED
  the same way: none of my piece.

### (2) The 047 wiring

- THE FAULT: the stand-ins laid a hit foe in `COLOUR.flash`, 0xffffff typed in standin-style.ts: table.ts,
  enemy(): the whole body and its accent, and the striking part of a winding body that is hit.
- THE CURE: kinds.ts `hitFlashColour()` reads `settingWord('HitFlash_rgb')` (a colour as the plan writes one,
  thrown loud where it is none); enemy() lays the pulse in it. `COLOUR.flash` is gone from the stand-ins' style.
- THE KNIGHT (rule 4, "The knight is not ruled here. His own flash at a hit stays as it is built"): his row
  keeps plain white, now under a name of its own, `COLOUR.riderFlash`, with the rule beside it.
- THE TESTS, red first:
  - hit-flash-colour.test.ts, as the data stands: every part a hit turns on a body (Flashing on, and where the
    sink carries no word) is the setting's colour and no other; the striking part of a hit winding body the
    same; under Flashing reduced and off no part turns colour. It prints the colour it read: #fff4de
    (HitFlash_rgb = #FFF4DE).
  - hit-flash-colour-read.test.ts, THAT NO STAND-IN TYPES IT, by the deed and not by a search of the code:
    another colour stands in the data's place for the setting (the setting's own, every channel turned over)
    and the pulse laid must be that one; a painter that typed any colour, the data's own value included, lays
    its own and is red. The knight's row at a hit lays parts turned and none in that colour (rule 4).
- NOT TURNED, named with my pick: rule 1 names "the tint under Flashing reduced" as drawn in the colour. The
  stand-in's tint under Flashing reduced lays NO colour: it is the body's own colours, thinner (ALPHA.hitTint;
  the plan's "gentle 0.05 s opacity tint with no bright pulse", GAME-PLAN-settings.md l.97). My pick: it stays,
  a stand-in is seen only where a body has no pack; the test holds that no part turns colour there. To undo:
  one line of enemy().
- RULE 7, records and sheets that count a hit's white: I HOLD NONE that counts white pixels and made none
  anew. tests/scenes/level/flashing.test.ts counted the PARTS laid in the stand-in's white; it now counts them
  in the data's colour, read: #FFF4DE.
- WHAT PICTURE MOVES (STATED, no still made): a hit foe drawn by a STAND-IN (a body with no pack, a dev page
  without packs). Where the packs stand every body is its painter's, so no judged view moves by this wiring.

### (3) O1886, with the file in hand

kinds.ts `hitFlashMostPerS(word)` asks the data's `hitFlashMostPerS` (src/data/views.ts) and the pattern over
the plan's cell, with its kept number, is gone. A word that is none of the setting's three reads as the
setting's start, as before. The three numbers are the same (on 3, reduced 1, off 0: the data's
views.hitFlashMostPerS.perS); tests/scenes/level/model.test.ts l.548 still reads the plan's own cell against it.

### (4) ring-spot's one part (the lead's ruling of 11:22 PM MT)

tests/scenes/level/ring-spot.test.ts: the line that held the drawn ring on the camera's aim is dropped whole,
with the helper that read the rider's bag for it (one reading of `rider.own` fewer). The ring is held on the
boss's `ringShown` at every tick, as before. The riding test takes a named limit (RIDES_MS, 240,000).
MEASURED 11:28 PM MT: 3 passed, 0 failed as my tree stands; and 3 passed, 0 failed, tsc clean, with the rider
field builder's src/sim/rider/index.ts of ac9ae0c74eb2ec3eab8eed60ed0c4077aceb0fb5 laid over my tree (read by
gh api, committed nowhere, put back).

### (5) The sector's step (the lead's order of 10:54 PM MT, the marks painter's ask)

src/scenes/level/shapes.ts, makeDynamicShape: a sector's step is `Math.PI / 48` where it was `Math.PI / 24`:
the ring's own fineness (ringOf, 8 bands of 12 steps).
- DOES A RULE READ THE POLYGONS? NO. MEASURED by rg: `makeDynamicShape` is read by src/scenes/level/view.ts
  alone (l.16, l.1515); no file of src/sim or src/core imports from src/scenes (rg of the imports: comments
  only). The `./shapes` the weapons read is src/sim/weapons/shapes.ts, another file.
- THE COST, BY A PROBE OF MINE THAT NO TEST HOLDS (so STATED by the lead's rule; the probe is kept at
  out/work/scene/cap/sector-probe.test.ts.txt, in no commit): the stored ride replays/la1-5-all-seed-0.json
  made again by the real rules (42,119 steps, at a view of 0.75, read from the ride), one picture a step, laid
  through the scene's rows with the painters of src/world named (install(), the packs la1 and common held):
  - the heaviest picture: step 37,172 (tick 36,200), 138 sectors at once: 131 of the marks painter's warnings
    (warning/sector/tell) and 7 of weapons' shapes (stand-ins). Their corners: 2,672 before, 4,954 now.
  - over the ride: 7.2 sectors a picture; 274 corners a picture before, 522 now; a sector in 39,444 of the
    42,119 pictures.
  - made anew in a picture (a size not asked the picture before): 44 at the most (step 37,168), 0.31 on the mean.
  - making all 138 of the heaviest picture, timed under Node: 0.78 and 0.81 ms before (two runs), 0.81 ms now.
  NOT MEASURED: a frame's time in a browser, on a phone or at all. The picture of that step holds 1,031 parts
  beside 13 pictures (the bodies were stand-ins in the probe: discs of 24 corners each), so the corners the
  sectors add are fewer than the bodies' own.
- THE MARKS PAINTER'S RED TEST, tests/world/marks/rim-fine.test.ts of f6fa5604, laid over my tree with the
  line (read by gh api, committed nowhere, taken out): 3 passed, 0 failed, tsc clean, 11:49 PM MT.
- WHAT PICTURE MOVES (STATED, no still made): every picture with a fan or a part of a ring: its far arc lies
  nearer the true circle. Named to the capture builder with this hand-in.

### (6) What moves

- NO STORED RIDE by my piece (STATED: paint and tests alone, src/scenes/level; none ridden). On this tree every
  stored ride reads MOVED by the data set (the data builder's d4e5fbe5): none made anew, by the lead's order.
- Pictures: (2) and (5) above.

### (7) MEASURED

All on 681ea6245998f446024fe062bb63151c8a52a740, one run at a time, each ALONE (beside the first only reading
files and writing this draft outside the tree: light work, no test, no build, no git that writes):
- THE QUICK LIST (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app), as the data stands (field_zoom_start 0.75): 499 files, 6,253 passed, 0 failed, 3 skipped (5 expected
  fail, 1 todo), 11:50:53 PM to 12:04:25 AM. With 1.00 laid over src/data/settings.json (committed nowhere, put
  back): 499 files, 6,252 passed, 0 failed, 3 skipped, 12:04:25 to 12:17:14 AM.
- `npx tsc --noEmit -p .`: no line, 12:17 AM.
- `nice -n 15 npm run build`: exit 0, "build: dist/ holds 987 files, 151855596 bytes (144.82 MiB)", 12:18 AM.
- The trailer check `git log 657fe240..HEAD --format="%h|%(trailers:...)|%s"`: 40 commits (the data builder's
  among them), no line with an empty middle field, the two merge commits included.
- Before the merges' last, on the piece: the 25 test files of tests/scenes/level and tests/app that read the
  flash, the stand-ins' colours or the most flashes a second: 25 files, 206 passed, 0 failed (11:26 PM).
- NOT RUN: the whole npm test (not ordered); tests/data (the data builder's); no ride, no bots, no play proof.
- Free disk: 2,776 MB after the build (df). The second head's fetch and merge took about 14 MB.

### (8) PICKS

`node tools/picks.mjs` (work/PICKS.md put back after the count): 247 rows under src/scenes/level and
tests/scenes/level, as at 3b36797c: no PICK added and none gone. Named in (2), not a PICK line of the code: the
stand-in's tint under Flashing reduced lays no colour.
Named again, working picks that stand: the tell's layer (pinned by no test, waits on the lead's ruling);
FORMS_OF_KIND; the edges' place and the stand-in's dark line (3b36797c); a Bleed tick under one reads 1 (O1903).

### (9) NOT DONE, and what is next

- THE FLIP of MARK_EDGES_LISTED (O1896), the next sha: the marks painter's MARKS 101
  6fd18d0c2b20b47da543881ab4c11276527e78af (his ce1821a9 with the second T55 head) and the contract's
  6da2950b8c7aaf48bb48eabd4a687a2d3e60b74f merged under; riderBox filled in view.ts on every sink an edges item
  is laid into; `makerOf(h)` in the place of my own reading; my stand-in word dropped for the contract's; red
  first (a hurting mark's two lines drawn once and only once, the maker's and the knight's box left out).
- O1898, the snag's ending handed to the painter: not begun; I have not read the lead's mail of 11:19 PM on it
  (it did not come to me): I ask for the row's words.
- The reader of riderHit's `pos` (O1881, waits on the lead). The Bleed tick that reads 1 (O1903, the lead's).
- No still, no sheet, no ride in this sha.

