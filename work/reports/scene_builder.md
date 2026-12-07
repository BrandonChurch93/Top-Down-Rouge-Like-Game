## THE ROUND AFTER T55, ONE SHA: the shake cure, a status's tick is no blow, the marks' edges behind a switch that is off, the knight's bar over his own picture; O1700 is already inside; the T55 trial head merged under (Dec 6, 2026, 11:21 PM MT by my clock)

**3b36797ca87432893972ee45016e8c13ff7aab20**, agent/scene-t55: the T55 trial head
9909ab68e4cf39ee658bd6d89d853088275ffc59 merged under the piece (merge commit 8e58d023cd4abe84543e2b8d376cd6c12213f062,
never rebased), which stood over the T55 hand-in ae9e1bda00fde911d0548aedab0b79ff3b5014cd. THE MERGE TOUCHED NO FILE OF
THE PIECE (MEASURED: `git diff --cached --name-status` of the merge named nothing under src/scenes/level or
tests/scenes/level; 647 added, 181 changed, 1 deleted, all of others). The piece itself moves nothing of src/data and
nothing outside src/scenes/level and tests/scenes/level.

### (1) The shake cure (the lead's ruling of 9:55 PM; the mapper's O1877)

- RED 1980983451ce7969c37c7ede3a0d016bf8bcf541 (new tests/scenes/level/strike-shake.test.ts; model.test.ts and
  neutral-hazard.test.ts turned): MEASURED 4 tests red on it.
- CURE 735912ab23eccd7493b9cca90c89b19b336f8bcb: the jolt of a boss's hazard of class Heavy or Crushing at the step it
  turns live is gone from model.ts (and its memory `hazardLive`); `slamShakeL` and its PICK are gone from kinds.ts.
  The hit on the knight shakes by its class as before (Graze or Hit 0.14 L, Heavy 0.20, Crushing 0.28: every figure
  read from the data by riderHitShakeL). No list of named slams.
- Held by strike-shake.test.ts: (a) a boss's strike that hits nobody shakes nothing of its own, of any class, from
  its tell's first step to its strike's last; (b) the hit on the knight shakes by its class once, at the step it
  lands and not at the strike's first.

### (2) Row B: a tick of a status is no blow (the lead's ruling of 10:03 PM; the mapper's O1879)

- RED 1814df1c5725a138b1b8efffe093fdad2d34f4ab (tests/scenes/level/status-tick-flash.test.ts): MEASURED 3 of 4 red.
- CURE 487916b20becc74a5d1ff81167ac3255f8f1ab73, model.ts l.1585 on (case enemyHit): where `e.kind === 'status'` the
  scene begins no flash and stamps nothing on the cap (hitFlashMostPerS), lists no trace from the knight and no
  spark, does not throw the body (no moments.hit), and jolts nothing. ITS NUMBER STAYS, by the ruling.
- Held: ticks alone flash a body at no step; a blow inside the cap's rest after a tick flashes as if the tick had
  not been, at every step of the rest; a tick lists no trace, no spark and does not throw the body, its number
  stays (each with a red control of a blow that does all of it).
- SEEN, NOT CHANGED, named again: (i) a GUARDED tick of a status now lists no guard spark either (it went with
  "its spark"); (ii) a tick's number is `Math.max(1, Math.round(amount))` (model.ts l.1617), so a Bleed tick of
  0.09 reads "1" wherever the setting Damage numbers shows it; (iii) the jolt skipped for a tick is STATED only:
  the light hits' amounts are 0 in the data (pipeline/OVERRIDES.tsv l.2 and l.3), so no test can tell it by its
  size.

### (3) Row A: the edges of a danger mark over the weapons' shapes, the switch OFF (rulings of 9:57 and 10:03 PM; O1878)

- RED 4df921b939b309e182813f08ab1ee5d373c5825f (the word, the switch, its doors and the test; nothing lists the
  item): MEASURED 2 of 3 red. CURE 52d1a74c4036e7e34f4a8d63458992af439d3b99.
- THE WORD (my stand-in of the contract's): src/scenes/level/kinds.ts l.330 `edges: true | undefined` on DrawItem.
  THE SWITCH: kinds.ts l.462 `export const MARK_EDGES_LISTED: boolean = false`. THE DOORS: SceneModel.markEdges
  (model.ts l.574) and LevelView.markEdges (view.ts l.613), each starting as the switch says.
- THE LISTING (model.ts l.3315 notes, l.4177 lists): with the switch on, every item of the kind `hazard` of the
  picture (an enemy's mark, the field's, a boss's and a lord's, tell and strike, holed or whole; never a shot nor a
  `warning`) is listed once more right after the last of the weapons' over-shapes, with `line: true` AND
  `edges: true` and every other field of its first listing. So the order is: ... [knight] ... [shots] [the weapons'
  over-shapes, the cut's arc among them] [EDGES] [gold cues] [the keg] [traces, sparks, bursts] [numbers].
- THE STAND-IN (table.ts l.618, hazardLine): for `edges` a dark line on the mark's edge and the pale line right
  inside it, no fill; a sector and a lane with round ends lay none (the stand-in has no part for them, as for the
  029 line).
- Held by tests/scenes/level/mark-edges.test.ts, in the four windows of Phase 1 and at three parts of a picture:
  the switch stands off and the list with it off says the word nowhere; with it on every mark that hurts is listed
  once more right after the last weapon's shape (the Greatsword's live sector laid over all of them), with both
  words and every other field of its first, a shot and a warning not, the first listings still under every body,
  the arc still over the bodies and the knight, the rest of the list equal item for item to the list with the
  switch off, and the readers of marks (hazardsOf) counting each once; the stand-in's parts of the edges are the
  same with and without the arc over the mark and come after the arc's own.
- WHAT THIS IS NOT: the ruling's red ("the pixels of a mark's lines are equal with and without a weapon effect over
  them") is held of the LIST and of the stand-in's PARTS in their order, not of pixels of a page: with the switch
  off nothing is painted, and the painted marks do not know the word yet.
- DOES THE MARKS' PAINTER LIST THE LINES A SECOND TIME? No: the scene lists the item a second time; the painter
  paints, for an item with `edges`, the dark outer and the pale inner line and nothing else (no fill, no front), as
  the ruling orders it of him. Until he does, an item with `edges` AND `line` paints as the 029 line (the pale edge
  alone) in a painter that reads `line` only: that is why the item carries both.
- NEEDS for the flip (told to the contract builder at 10:07 and 10:11 PM): the word `edges?: true` on WorldItem;
  the maker of a boss's and a lord's mark (today set for owner `enemies` alone); the knight's laid box by a word of
  the sink (the view notes laid boxes for items of kind enemy only).

### (4) O1700 (the lead's row of 10:23 PM): the ring wall's solids are ALREADY filled, inside ae9e1bda

- The scene fills `solids` on the item of kind arenaWall since RED d58cdf7ec6dd63c6e786fafc811bf1ab0f492db0 and CURE
  e7dcb318e1ff4121e36ed84a5f38c7a8df44dcd2, both inside the T55 hand-in ae9e1bda (it is the mapper's O1846, answered
  to him at 9:55 PM): src/scenes/level/wall-solids.ts (reachesBand) and model.ts wallOf (l.4647 on). The floors'
  builder's rg ran on a tree over main 6315bbcc, which holds neither: his measure is right of main and not of T55.
- What is filled: every solid of state.field.solids that the ring did not clear (clearedAt) and whose body reaches
  the band (from the ring's radius to that and boss_arena_band_L), in the field's order, each the five numbers of
  its own item (x, y, size = radius, x2, y2 = half spine, 0 0 for a round one): the contract's form at
  src/contracts/world.ts l.736. Absent where none reaches. PICKS as marked in wall-solids.ts (every class of the
  map's solids; only those that reach; whether the solid is in the window is not asked).
- Held by tests/scenes/level/wall-solids.test.ts (3 tests, red first at d58cdf7e).
- THE JOIN WITH HIS 9874b2af, MEASURED at 10:52 PM on the merged tree: his src/world/floors/ring-wall.ts and his
  tests/world/floors/ring-wall.test.ts of 9874b2afb1623e418b6c1b802045ca279ab8ca64 laid over my tree (committed nowhere,
  put back): tsc clean; `npx vitest run tests/world/floors/ring-wall.test.ts tests/scenes/level/wall-solids.test.ts
  tests/scenes/level/arena-wall.test.ts`: 3 files, 25 passed, 0 failed (his "it keeps off the foot of a solid of the
  map that stands in the band" among them). So: his painter gives way to the list, in the form the scene fills, and
  the scene fills it. NOT measured: one picture of the game with a pillar on a ring's line.
- No stored ride moves by it: a picture's word alone (STATED: the scene reaches no rule; MEASURED only that the
  diff touches nothing of src/sim and src/data).

### (4b) The knight's own picture never covers the bar under his mount (the lead's row of 10:34 PM, his yes of 10:46 PM)

- WHAT LAID THE 12 PX: his painter, src/world/rider/index.ts l.757 to l.768 (poseAt): the plan's flinch,
  game-plan/BALANCE-feel.md l.252, "a crisp visual flinch offset rider_hit_recoil_L = 0.18 L over rider_hit_recoil_s
  = 0.12 s away from the attacker". A dealer over him throws his picture 0.18 L down; the bar's top stands half
  contact_shadow_h_L (0.12 L) under his place (mount-bar.ts). The scene listed the bar right before his item, so his
  picture and the white of his flash lay over it. On the phone an L is fewer pixels and the throw is the same share
  of the bar's room, so by this reading the phone is covered too where the dealer stands over him: the effects
  painter's "on the phone the bar stayed" is then of that hit's direction (STATED, not measured by me).
- THE PLAN names no layer of the bar against his picture (game-plan/GAME-PLAN-settings.md l.32: "Shows or hides the
  thin health bar under the mount during a run"); the ruling of Dec 5, 4:23 PM spoke of the foes' bodies.
- RED cc7fcc98fa95b33bb604b82c84c2eb133ceb5845 (new tests/scenes/level/bar-over-knight.test.ts; mount-bar-door.test.ts
  and mount-bar-sheet.test.ts turned from "before the knight's own item" to "right after it"): MEASURED 3 tests red
  ("expected 76 to be 78": the bar one place before him). CURE 3b36797ca87432893972ee45016e8c13ff7aab20: model.ts, the
  one call of mountBarItem moved to right after his item is whole.
- Held, in the four windows: (a) RED CONTROL by his painter's own rule (poseAt at the hit's step): a hit dealt from
  straight over him throws his picture down farther than the bar's top stands under his place; one dealt from under
  him throws it up; (b) at the step before a hit, the hit's and every step of the throw, at two parts of a picture:
  one bar, listed right after his own item, after every enemy's body and health mark, before every number.
- WHAT THIS IS NOT: a measure of pixels on a page. The effects painter holds that measure; I made no still.
- STORED PICTURES: none made anew by me, none drawn. BY RULE a picture moves only where his painted picture reaches
  the bar: the 0.12 s after a hit that throws him downward (the bar now stands over his legs and his white there),
  and a rise's golden aura where it reaches under his shadow. Which judged view that is: UNKNOWN.

### (5) What moves of the stored stills and the judged views

- NO STORED RIDE MOVES (judged/*.json, replays/*.json): the diff is of src/scenes/level alone. STATED for the rides'
  hashes: no ride was ridden (rides only where an order asks).
- THE JUDGED VIEWS, by rule and NOT measured (no ride, no still made): named to the capture builder at 11:20 PM.
  - By Row B: every judged view of play can move. Every judged ride starts with the Greatsword
    (start.loadout.starter), each cut that lands adds Bleed (src/sim/weapons/greatsword.ts l.77) and a tick of it is
    dealt as an EnemyHit of kind status at each step (src/sim/weapons/frame.ts l.1373): before this sha each such
    tick could flash the body (white), list a spark and a trace from the knight and throw the body back; now none.
    So: sample still1 to still4 and clip; land-1 still1 to still4 and clip; rider still1, still3 and clip; arsenal
    still1 to still4 and clip; screens-run still1 to still14 and clip (the field under the screens); game still2 to
    still4 and clip; screens-menus clip (its ride).
  - By the shake cure: only a view taken inside the 0.22 s after a boss's or a lord's Heavy or Crushing strike
    turned live without hitting the knight. Candidates, the views in a fight: sample still2, land-1 still2 and
    still3, rider still1, screens-run still1 and still5 to still14, game still3, and the clips that cross a fight.
  - Not moved: the menus' stills (screens-menus still1 to still4, game still1, rider still2).
- Row A moves nothing: the switch is off (MEASURED: mark-edges.test.ts, the list with the switch off).

### (6) MEASURED on 52d1a74c, nothing beside the runs but reading and this file's draft

All on 3b36797ca87432893972ee45016e8c13ff7aab20, one run at a time, each alone (nothing beside it but reading files
and writing this draft outside the tree; said plainly: light work, no test, no build, no git that writes):
- THE QUICK LIST (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app), as the data stands (field_zoom_start 0.75): 497 files, 6,247 passed, 0 failed, 3 skipped (5 expected
  fail, 1 todo), 10:52:23 to 11:06:13 PM. With 1.00 laid over src/data/settings.json (committed nowhere, put back):
  497 files, 6,246 passed, 0 failed, 3 skipped, 11:06:13 to 11:19:22 PM.
- `npx tsc --noEmit -p .`: no line, 11:19 PM.
- `nice -n 15 npm run build`: exit 0, "build: dist/ holds 987 files, 151854773 bytes (144.82 MiB)", 11:20 PM.
- Before the merge, on 52d1a74c4036e7e34f4a8d63458992af439d3b99 (the piece without the bar's row, over ae9e1bda): the
  quick list 0.75: 486 files, 6,083 passed, 0 failed, 3 skipped (10:15:36 to 10:29:02 PM); 1.00: 486 files, 6,082
  passed, 0 failed, 3 skipped (10:29:03 to 10:41:23 PM).
- The trailer check `git log 9909ab68..HEAD --format="%h|%(trailers:...)|%s"`: no line with an empty middle field,
  the merge commit included.
- NOT RUN: the whole npm test (not ordered); no ride, no bots, no play proof; no still and no sheet.
- Free disk: 2,808 MB after the build (df). Under 3 GB, said once: the trial head's fetch and checkout took about
  450 MB (3,264 MB before it).

### (7) PICKS

`node tools/picks.mjs` (work/PICKS.md put back after the count): 247 rows under src/scenes/level and
tests/scenes/level (246 at the T55 hand-in). Gone: slamShakeL's (kinds.ts). New, two:
- src/scenes/level/model.ts, the edges' place: right after the last weapon's shape, under the gold cues, the keg and
  the numbers (the ruling orders them against the weapons' shapes and the sparks, traces and bursts only).
- src/scenes/level/table.ts, hazardLine: the stand-in's dark line of a mark (COLOUR.rim at the warning edge's
  strength; the stand-in had none).
Named again, working picks that stand: the tell's layer (not pinned by a test, waits on the lead's ruling);
FORMS_OF_KIND.

### (8) NOT DONE

- The flip of MARK_EDGES_LISTED (a later row, not mine alone); no pixel proof on a page; no still, no sheet.
- The reader of riderHit.pos (the contract's 4b88ec4a is not on main; the mapper's O1881 waits on the lead).
- planFlashesMostPerS (kinds.ts) still reads the plan's table by a pattern; the data names hitFlashMostPerS since
  main 6315bbcc (the data builder's mail of 10:14 PM; the mapper's rev 160). Mine, a later row, nothing a player
  meets.
- The 047 wiring (the stand-ins' white of a hit reads HitFlash_rgb): a SECOND sha over this one, over the data
  builder's 65f097d5. The one part of ring-spot.test.ts that the camera cure ac9ae0c7 turns: in that second sha. The
  sector's step in shapes.ts (the marks painter's ask): after them, measured first.
- The contract's words of 6da2950b (edges, makerOf, riderBox): read when they are on main; my stand-in word goes then.
- The stale comment of model.ts about the holed shape and the cast of holed.test.ts (the contract's 12d5bc7b);
  FightGround; the tell's layer (waits on the lead's ruling); Giant Boar Raider's white (after the capture
  builder's figure); no reader turned before the Quake.

## THE SHAKE AT A LORD'S STRIKE: read and measured, no code (the lead's row of 9:50 PM; Dec 6, 2026, 9:54 PM MT by my clock)

On my own tree, agent/scene-t55 ae9e1bda (main 6315bbcc's Castellan Vane; NOT the join with LORD 65 0899d962). By a
probe test that is deleted and committed nowhere: the lords' own fixture (tests/sim/boss/lords/helpers.ts: the lords'
frame, the REAL rider's takeHits, every other module a stub, so no weapon of the knight strikes), the scene's
LevelView in a window of 1920x1080, the view laid as the rules' ringFit gives it for the lord's ring (r 8 L on the
computer's 24 x 13.5 L with its top strip 2.59375 L: need 1.54, cap 1.25, so zoom 1.25, 64 px to the L), Screen shake
100, each picture drawn at the step's own end (share 1). By the standing rule a probe's figure is STATED until a test
holds it: these were run by me once, and no test holds them.

### (1) What adds shake at step 0 of V1's strike

- src/scenes/level/model.ts l.1512 to l.1516 (tick): a hazard that turns `live` at this tick, whose owner is `boss`
  and that is no neutral mark, jolts by slamShakeL(class). src/scenes/level/kinds.ts slamShakeL: `Crushing` the
  range's high end (camera_shake_boss_slam_max_L, 0.28 L), `Heavy` its low end (camera_shake_boss_slam_min_L,
  0.20 L), a `Graze` or a `Hit` 0. It is a PICK of mine, marked there (BALANCE-feel.md l.177 "boss slams and crushes
  apply 0.20 to 0.28 L" names no attack and no class).
- V1 Gate Sweep is `Heavy` (ENEMIES-lords.md V1; the hazard read in the probe: "Gate Sweep/live/Heavy/boss"). So at
  step 0 of the strike: a jolt of 0.20 L, trauma 0.20 / 0.28 = 0.7143, whoever stands where.
- THE KNIGHT'S OWN WEAPON HITS ARE NOT WHAT IS SEEN: they add nothing today. model.ts l.1605 jolts a light hit by
  camera_shake_light_hit_min_L (a crit by ..._max_L), and both are 0 in the data (src/data/views.json, "overridden":
  true, over the plan's "0.03 to 0.05 L"). MEASURED in the probe's read of the scene's numbers: lightMinL 0,
  lightMaxL 0.
- The hit on the knight (model.ts l.1678, riderHitShakeL): by the hit's class, `Heavy` 0.20 L again (SOUND.md l.259,
  row M012: "when the hit is of class Heavy (20%) or Crushing (35%), such as a boss slam; the shake is 0.20 to
  0.28 L"; the manager's order of Dec 2, 10:03 PM), a `Graze` or `Hit` 0.14 L. Two jolts are not summed: the larger
  stands (model.ts, jolt).
- The decay: each step the trauma keeps 1 - 1/ticksOf(0.22 s) of itself; under a hundredth it is 0.

### (2) The offsets step by step, the knight standing in the fan (he is hit at tick 275, seven steps after step 0)

| step of the rules | tick | trauma | most move, L | most move, px | x, px | y, px | roll, deg | a corner by the roll, px |
|---|---|---|---|---|---|---|---|---|
| tell | 267 | 0.0000 | 0.0000 | 0.00 | 0.00 | 0.00 | 0.000 | 0.00 |
| strike | 268 | 0.7143 | 0.2000 | 12.80 | 10.71 | -11.56 | -0.279 | 5.36 |
| strike | 269 | 0.6633 | 0.1857 | 11.88 | -10.78 | -5.18 | -0.262 | 5.04 |
| strike | 270 | 0.6159 | 0.1724 | 11.03 | -8.02 | -4.44 | -0.104 | 2.00 |
| strike | 271 | 0.5719 | 0.1601 | 10.25 | -6.38 | 1.36 | 0.039 | 0.76 |
| strike | 272 | 0.5310 | 0.1487 | 9.52 | 2.05 | -7.23 | 0.428 | 8.23 |
| strike | 273 | 0.4931 | 0.1381 | 8.84 | -5.36 | -2.64 | -0.560 | 10.77 |
| strike | 274 | 0.4579 | 0.1282 | 8.20 | -4.80 | -3.00 | 0.010 | 0.20 |
| strike | 275 | 0.7143 | 0.2000 | 12.80 | 3.66 | -7.31 | 0.268 | 5.15 |
| strike | 276 | 0.6633 | 0.1857 | 11.88 | -7.21 | -5.76 | 0.566 | 10.87 |
| strike | 277 | 0.6159 | 0.1724 | 11.03 | -5.55 | -8.86 | 0.667 | 12.82 |
| strike | 278 | 0.5719 | 0.1601 | 10.25 | 1.29 | 2.05 | 0.446 | 8.58 |
| strike | 279 | 0.5310 | 0.1487 | 9.52 | -4.55 | 5.94 | 0.042 | 0.82 |
| strike | 280 | 0.4931 | 0.1381 | 8.84 | -2.41 | -7.32 | 0.151 | 2.90 |
| strike | 281 | 0.4579 | 0.1282 | 8.20 | -1.95 | 6.39 | 0.464 | 8.93 |
| strike | 282 | 0.4252 | 0.1191 | 7.62 | -2.85 | 4.10 | -0.103 | 1.99 |
| strike | 283 | 0.3948 | 0.1105 | 7.07 | 2.38 | 0.48 | -0.006 | 0.12 |
| strike | 284 | 0.3666 | 0.1027 | 6.57 | -6.17 | -1.33 | 0.277 | 5.33 |
| strike | 285 | 0.3404 | 0.0953 | 6.10 | 4.24 | -2.15 | 0.124 | 2.39 |
| strike | 286 | 0.3161 | 0.0885 | 5.66 | 2.02 | -5.13 | -0.059 | 1.13 |
| strike | 287 | 0.2935 | 0.0822 | 5.26 | 3.52 | -1.47 | 0.312 | 6.00 |
| strike | 288 | 0.2726 | 0.0763 | 4.88 | 2.74 | 3.09 | -0.316 | 6.08 |

The move is of the picture's pivot (the picture goes the other way by the same count). The most a point moves by the
move alone is the fourth column; the roll adds the last column at a corner. After the strike's last step the shake
runs on through the recovery for 30 steps more, under 1 px from about tick 303.

### (3) A strike that hits nobody

- One that is no slam or crush BY ITS CLASS (`Graze`, `Hit`): 0, nothing of its own.
- But a boss's `Heavy` or `Crushing` hazard shakes at the step it turns live WHETHER IT HITS OR NOT. The same V1 with
  the knight moved behind Vane during the tell (hp 100 to the end, no riderHit):

| step of the rules | tick | trauma | most move, L | most move, px | x, px | y, px | roll, deg | a corner by the roll, px |
|---|---|---|---|---|---|---|---|---|
| tell | 267 | 0.0000 | 0.0000 | 0.00 | 0.00 | 0.00 | 0.000 | 0.00 |
| strike | 268 | 0.7143 | 0.2000 | 12.80 | 10.71 | -11.56 | -0.279 | 5.36 |
| strike | 269 | 0.6633 | 0.1857 | 11.88 | -10.78 | -5.18 | -0.262 | 5.04 |
| strike | 270 | 0.6159 | 0.1724 | 11.03 | -8.02 | -4.44 | -0.104 | 2.00 |
| strike | 271 | 0.5719 | 0.1601 | 10.25 | -6.38 | 1.36 | 0.039 | 0.76 |
| strike | 272 | 0.5310 | 0.1487 | 9.52 | 2.05 | -7.23 | 0.428 | 8.23 |
| strike | 273 | 0.4931 | 0.1381 | 8.84 | -5.36 | -2.64 | -0.560 | 10.77 |
| strike | 274 | 0.4579 | 0.1282 | 8.20 | -4.80 | -3.00 | 0.010 | 0.20 |
| strike | 275 | 0.4252 | 0.1191 | 7.62 | 2.18 | -4.35 | 0.160 | 3.07 |
| strike | 276 | 0.3948 | 0.1105 | 7.07 | -4.29 | -3.43 | 0.337 | 6.47 |
| strike | 277 | 0.3666 | 0.1027 | 6.57 | -3.30 | -5.28 | 0.397 | 7.63 |
| strike | 278 | 0.3404 | 0.0953 | 6.10 | 0.77 | 1.22 | 0.266 | 5.11 |
| strike | 279 | 0.3161 | 0.0885 | 5.66 | -2.71 | 3.54 | 0.025 | 0.49 |
| strike | 280 | 0.2935 | 0.0822 | 5.26 | -1.43 | -4.36 | 0.090 | 1.73 |
| strike | 281 | 0.2726 | 0.0763 | 4.88 | -1.16 | 3.81 | 0.276 | 5.31 |
| strike | 282 | 0.2531 | 0.0709 | 4.54 | -1.70 | 2.44 | -0.062 | 1.18 |
| strike | 283 | 0.2350 | 0.0658 | 4.21 | 1.41 | 0.29 | -0.004 | 0.07 |
| strike | 284 | 0.2182 | 0.0611 | 3.91 | -3.67 | -0.79 | 0.165 | 3.17 |
| strike | 285 | 0.2026 | 0.0567 | 3.63 | 2.52 | -1.28 | 0.074 | 1.42 |
| strike | 286 | 0.1882 | 0.0527 | 3.37 | 1.20 | -3.06 | -0.035 | 0.67 |
| strike | 287 | 0.1747 | 0.0489 | 3.13 | 2.10 | -0.88 | 0.186 | 3.57 |
| strike | 288 | 0.1622 | 0.0454 | 2.91 | 1.63 | 1.84 | -0.188 | 3.62 |

### Against the lead's reading ("a sweep that hits nobody shakes nothing of its own; the hit on the rider shakes 0.14 L once")

- Today is NOT that: the sweep shakes 0.20 L at its first step by its class alone, and the hit on the knight shakes
  0.20 L (Heavy), not 0.14 L.
- To make it that: (a) model.ts l.1515, the jolt of a boss's live hazard, goes out or is kept for attacks NAMED slams
  and crushes (the plan names none: a list is wanted, or a word on the card); (b) the knight's hit stays as it is, or
  takes 0.14 L for every class, which would part from SOUND.md l.259 (M012 says 0.20 to 0.28 L for Heavy and
  Crushing). Both are one line each, and their tests (tests/scenes/level/model.test.ts and the other files there that read the
  shake: not read through by me for this row).

### UNKNOWN

- The same on the joined head with LORD 65 (not in my tree; not named to me), and on the page itself: the zoom the
  lords' builder's film stood at, and the share its pictures were drawn at (a picture at share 0 shows the step
  before's shake, so on the page step 0's jolt can be first seen one picture later).
- Why the light hits are overridden to 0 in the data (not mine; read only).

## T55, SEVENTH REV, THE HAND-IN FOR THE ROUND AFTER T54: agent/scene-t55 at ae9e1bda00fde911d0548aedab0b79ff3b5014cd (Dec 6, 2026, 8:53 PM MT by my clock)

ONE sha over main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 (T54 landed). It is rev 6 (ea0107bd: rev 5 fd68d9af and
ROW B) merged with that main (e50cdfe9960d63c3127401756fc48df1a1ad59cb, the head the readers were given), and ONE
child over the merge. src/data/MANIFEST.json is not moved by a commit of mine (the merge brings main's).

### The child over e50cdfe9 (why the sha is not the readers')

The lead's mail of 8:26 PM: the layer of a tell's one listing "stands as your working pick for this sha ... and no
test of yours may pin the layer before that". My test of rev 6 pinned it (two expects). ae9e1bda takes them out and
says the working pick in the comment. It differs from e50cdfe9 by two files: tests/scenes/level/
tell-listed-once.test.ts (the two expects of the layer and their helper out; 3 tests still) and src/scenes/level/
model.ts (two lines of COMMENT, no code). `git diff --stat e50cdfe9 ae9e1bda`: 2 files changed, 11 insertions, 17
deletions. The readers' quarters are of e50cdfe9: on ae9e1bda the changed test file is MEASURED by me (below), the
rest of the whole run is theirs on the parent.

### The merge

`git merge --no-ff --no-commit 6315bbcc...`: "Automatic merge went well", no conflict; tsc no line; commit e50cdfe9
with the trailer. `git log 6315bbcc..HEAD --format="%h|%(trailers:...)|%s"`: no line with an empty middle field
(MEASURED before each push). A SLIP of mine at the merge, said plainly: my check for missing blobs ran `git cat-file`
with no GIT_NO_LAZY_FETCH and it fetched blobs one by one for about four minutes (108 MB) before I stopped it; the
last 112 were then fetched by name in one call. Nothing of the repo was changed by it.

### MEASURED

- The quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app), each alone on the machine:
  - as the data stands (0.75), ON e50cdfe9: 483 files, 6,074 passed, 0 failed, 3 skipped (5 expected fail, 1 todo),
    8:24:28 to 8:38:04 PM.
  - with 1.00 laid over src/data/settings.json and put back, ON ae9e1bda: 483 files, 6,073 passed, 0 failed, 3
    skipped (5 expected fail, 1 todo), 8:38:53 to 8:51:34 PM.
  - ON ae9e1bda at 0.75, the changed file and its two neighbours alone (tell-listed-once, sword-reach-ground,
    lance-band-ground): 3 files, 9 of 9.
  - NOT RUN: the whole quick list at 0.75 on ae9e1bda itself (its parent's stands above; the child moves one test
    file and comments).
- `npx tsc --noEmit -p .` on ae9e1bda: no line.
- `nice -n 15 npm run build` on ae9e1bda: exit 0, "dist/ holds 945 files, 145719718 bytes".
- Picks: 246 rows of my folders (rev 5 had 245: one new, model.ts shapes; the test's own PICK went out with the
  expects). work/PICKS.md put back.
- Free disk: 1,487 MB (8:52 PM).
- THE WHOLE npm test: NOT RUN by me, by the lead's order of 8:26 PM (readers in quarters on e50cdfe9). STATED, the
  readers' lines to me: quarter 1 of 4 GREEN (floor reader 1: 470 files passed, 3 skipped, 0 failed; 8,509 tests
  passed; plan check and tsc exit 0; 8:27:00 to 8:48:39 PM); quarter 4 of 4 GREEN (floor reader 4: 471 files passed,
  2 skipped, 0 failed; 7,059 tests passed; 8:26:36 to 8:51:07 PM). Quarters 2 and 3: UNKNOWN to me at this stamp.

### What the sha holds over main 6315bbcc (all of T55; each is told in full in the sections below)

1. Rev 4 (60bb07dd): the ring of a stone's bounce says the event's way; and what was in it before.
2. Rev 5 (fd68d9af): the flash of a body and the scene's own marks run out after the end; `arc` on a flown circle;
   O1797 held by a test on the stored ride of land 5; LevelView.ownMarks (Row A); the contract's c7f761dd whole.
3. Rev 6 (ea0107bd): ROW B, a tell of the Greatsword's sector or the Lance's capsule is listed once with no reach
   twin, live or kept. Its layer is a WORKING PICK the lead rules; no test holds it.

### PICKS and QUESTIONS (named again)

- The tell's layer (model.ts, shapes): where its first listing stands today, not the ground under the marks. The
  lead rules it. The effects' painter is told (my mail of 8:19 PM).
- FORMS_OF_KIND stays a PICK.

### NOT DONE

- The contract's step two (LaidShape.shape becomes HazardShape): not named to me by its builder.
- FightGround (groundsOf): no order.
- The Giant Boar Raider white for 3 pictures of every 30 (the capture builder's sighting): nothing built, by the
  lead's word, before his figure.

## T55, SIXTH REV: agent/scene-t55 at ea0107bddf0841c6ea23b1a997cfdf51f4b2b7c2 (Dec 6, 2026, 8:19 PM MT by my clock)

Over rev 5 (fd68d9af, taken at 7:19 PM for the round after T54). The lead's order of 7:19 PM: ROW B red first, and
one more strip of a death in a crowd. Two commits, nothing else. src/data/MANIFEST.json is not moved. The landed main
of T54 is not named to me yet: nothing is merged, the whole npm test is NOT RUN.

### What it holds

1. ROW B: THE TELL OF A KNIGHT'S WEAPON IS LISTED ONCE, ON ITS OWN LAYER, WITH NO REACH TWIN (the lead's 6:34 PM and
   7:19 PM). It waited on nothing. Red 20be6818c397329b20a08ce86c39ca1cb675d917 (2 of 3 red: "expected [ 'reach',
   'tell' ] to deeply equal [ 'tell' ]"), cure ea0107bd (3 of 3).
   - model.ts (shapes): with `reach`, a shape of SHAPES_REACH_UNDER_THE_MARKS (the Greatsword's sector, the Lance's
     capsule) whose phase is `tell` is passed over; a kept one whose last listing said `tell` too. Its first listing is
     untouched: once, the rules' own phase in `state`, where it stood before. From the tick it strikes it is listed
     twice as before (reach, then its first listing). kinds.ts: SHAPE_TELL, the one word.
   - tests/scenes/level/tell-listed-once.test.ts, every window of Phase 1, at three shares of a picture: a tell of each
     of the two shapes is listed once with the state `tell`, in the layer of the live one's first listing and over the
     layer of the reach; RED CONTROL the live shape beside it twice; a circle of the sword's look (no row) once; a tell
     that goes live is listed twice from that tick; a tell that left the list without a strike is kept once at the
     most, as `tell`. Bed at a view of 1 by name; no number of the game typed.
   - STATED: no weapon of the two says a tell today on a ride (the weapons builder's tells row is not landed), so no
     picture of a ride moves by this rev.
   - PICK, and a QUESTION: "on its own layer" is read as the layer the shape's first listing has today (the sword's
     over the knight). The effects' painter asked at 5:58 PM for the knight's weapon's tell "on the ground under every
     danger mark's fill and every body (where the reach is)". I did not move it there: the ruling's words are "on its
     own layer", and a move of every tell to the ground would put a diving falcon's own circle (a tell while the bird
     rises) under the bodies. To undo or to turn: the one condition in model.ts, or a list of the tells that lie on the
     ground. Told to the effects' painter in this rev's mail.
2. THE STRIP OF A DEATH IN A CROWD UNDER MANY HITS (the lead's 7:19 PM: "one hit foe alone is in the cut").
   - NO STORED RIDE HAS ONE. MEASURED by a probe test (deleted, committed nowhere): of the five rides of replays/ two
     end in death; la1-1-death ends with one white body (the wolf of the first sheet), la1-1-death-revive with one; the
     three others end in clear. So the ride is one of the real rules made for the strip: the stored ride la1-1-death's
     own taps to step 12,638, then no hand (a steer of 0, 0: he stands in the pack). It ends in death at step 12,662,
     tick 12,422. Found by a scan of 99 such rides (the tap's last step from 11,900 to 12,782 by 9): 52 end with no
     white body, 28 with one item, 9 with two, 3 with three, 4 with four, 3 with five items (a body is listed as more
     than one item: by eye five foes are white in the cut). The ride's file (sim.replay()) is out/work/scene/film/
     crowd-death-la1-1-death-T12638.json, 91,866 B, sha256 19f89bf3...63cbb4, committed nowhere.
   - Stored rides with the revive bought (la1-5-all-seed-0) cannot give one: the prompt stands between the last hit and
     the end, and the flash runs out under it (four such rides: 0 white bodies at the end of three, 2 of one).
   - THE SHEET: out/work/scene/film/"Dusk Knight - the flash after the death in a crowd under many hits, before beside
     after (ten pictures from the ending step) - main d76bc4f5 - 3510x772.jpg", 972,907 B, sha256
     afd9c640ab084db93d3cdaea804ecaaf442342123b6d4067139b5361148dae48. Made by out/work/scene/film/crowd-sheet.py from
     two films of the built page (end-film.mjs, 1920x1080, 60 pictures to the second): BEFORE a build of rev 4
     60bb07dd, AFTER the build of rev 5 fd68d9af (Row B's two commits touch nothing a flash reads), both over main
     d76bc4f5.
   - MEASURED, the script's proof before it writes (pixels of the cut 340x280 that differ before/after by more than 24
     of 255; white pixels before; white pixels after), by the picture after the ending step: 0: 0, 9,718, 9,718;
     1: 16,598, 9,718, 8,212; 2: 17,876, 9,718, 8,040; 3: 19,178, 4,481, 2,126; 4: 20,662, 4,481, 86; 5: 21,515,
     4,482, 42; 6: 21,628, 4,480, 42; 7: 20,847, 4,480, 36; 8: 23,748, 4,482, 37; 9: 28,047, 4,484, 40. The sheet is
     refused unless every pair from 3 on differs and the before holds more white.
   - WHAT I SEE. The ending step, both rows alike: the knight and his horse are one flat white shape (his own pulse of
     the last hit) and left of him a pack of hounds is white under the Greatsword's pale fan, with blood spurts and
     sparks. BEFORE: the knight's white ends at picture 3 after; the five hounds stay flat white shapes on every
     picture to the tenth, the fan and the sparks stand still. AFTER: from the first picture after the end the hounds
     are their own pictures again, the sparks fly outward and fade, the fan thins out; by pictures 7 to 9 the upper two
     hounds are pale red and half gone (they died of that sweep and fade out, as in play). FAULTS I see: in the after
     row the knight is still white on pictures 1 and 2 while the hounds beside him are not (his pulse is a longer one;
     it ends at 3 in both rows: not a thing this row moved); the fireball beside the horse stands still in both rows
     (the rules step no more; it is a thing of the rules' list, not of the scene's clock). Neither is new.

### MEASURED on ea0107bd

- The quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app), alone on the machine (I wrote nothing beside it but the draft of this report):
  as the data stands (0.75): 480 files, 5,979 passed, 0 failed, 3 skipped (5 expected fail, 1 todo), 7:51 to 8:05 PM;
  with 1.00 laid over src/data/settings.json and put back: 480 files, 5,978 passed, 0 failed, 3 skipped, 8:05 to
  8:17 PM.
- `npx tsc --noEmit -p .`: no line.
- `nice -n 15 npm run build`: exit 0, "dist/ holds 944 files, 145798379 bytes".
- `node tools/picks.mjs`, then `rg -c` on my folders: 247 rows (2 new: model.ts shapes, tell-listed-once.test.ts);
  work/PICKS.md put back.
- Free disk: 1,698 MB (8:18 PM). Old proof stills of landed rounds of mine thrown away for it (out/work/scene/ash,
  muster, fox, aim, four old films).
- NOT RUN: the whole npm test (it is ordered once, on the head merged with T54's landed main).

### NOT DONE

- The merge of T54's landed main and of the contract's step two (LaidShape.shape becomes HazardShape): neither is
  named to me yet.
- A reading of FightGround (groundsOf): no order.

## T55, FIFTH REV: agent/scene-t55 at fd68d9af31ab9a5ec55464fb5c4869e30a528af3 (Dec 6, 2026, 7:16 PM MT by my clock)

Over rev 4 (60bb07dd, noted for the round after T54). The lead's orders of 6:08 PM and 6:34 PM. It holds the contract's
c7f761ddfa4e6aaf3f3cb9b17b3e836a86f6461a merged (de3a585b; taken at 6:16 PM in place of 5f285342).
src/data/MANIFEST.json is not moved.

### What it holds

1. THE FLASH OF A BODY RUNS OUT AFTER THE END (the lead's row of 6:08 PM, his yes of 6:34 PM). Red 39c32285 (2 of 3),
   cure d8c16f57. model.ts (setSinceEnd, endSteps, stoodFor), view.ts (setSinceEnd hands its word to the model),
   tests/scenes/level/flash-after-end.test.ts.
   - THE CAUSE IS WHERE IT WAS READ, and one step wider: the flash and every mark of the scene's own age on the count
     "the world's tick and what the gate has stood" (model.ts, stoodFor). On the page the app steps no rules after the
     end, so the gate stands too, and that count stood still: the flash, the hit spark and the Greatsword's picture all
     stood. The fall did not, because the app tells the view its own count (setSinceEnd, R79).
   - THE CURE: the model is told the same count and reads it after an end where it is told; the greater of it and the
     gate's, never the sum.
   - The test: (1) by hand; (2) the gate's count and the app's are one count; (3) a real ride as the page ends it (the
     first of seeds 1 to 12 whose standing ride ends with a white body: seed 8).
2. `arc` ON A FLOWN CIRCLE (src/contracts/world.ts l.388 to l.392). Red a2d9d4fc (1 of 6), cure 45561972. model.ts
   (shapeInto), tests/scenes/level/rune-stones.test.ts (E): `arc` = WeaponShape.sinceTurn on a circle whose shape says
   flight; 0 where the rules say none, at a turn, and on a circle of no flight whatever it says. No weapon writes the
   word yet (the weapons builder's, rune_stones.ts first), so on a ride `arc` is 0 today: STATED.
3. O1797 HELD BY A TEST (db32fd6e): tests/scenes/level/fence-cut-ride.test.ts plays replays/la1-5-all-seed-0.json by
   the whole game's rules; at every step a ring stands locked, the item of a round mark that passes the face carries
   `paintCut.ring`, the fight's own, and one wholly inside carries none. No tick and no id of the ride is typed.
   MEASURED at 0.75: 1,380 steps with such marks, 1,080 warnings past the face, 73 strikes past it, 1,371 inside, 3
   warnings past it at one step (three of the Powder Ring's four; the fourth lies inside), 67 s. RED CONTROL, run by
   hand: the model's line that says the fence taken out, the test fails with 2,306 faults (first: gate tick 13432,
   hazard 92, Fuse Roll, 0.854 L past the face). It holds the word the cut is made by, not the pixels.
4. ROW A, `LevelView.ownMarks(id, x0?, y0?, x1?, y1?)` (the lead's 6:34 PM, for the apps builder's edge marker). Red
   d14071a0 (2 of 2; tsc 20 lines), cure fd68d9af. src/scenes/level/own-marks.ts (new), view.ts, tests/scenes/level/
   own-marks.test.ts. Each entry `{ hazard, phase, x, y, over }`: the rules' id of the hazard; `tell` or `live`; its
   own place as painted in the canvas's pixels (a fan's apex, a round mark's middle, a lane's first end; the shake
   counted); whether the box asked touches THAT mark as painted. Empty: none. The name was mailed to the apps builder
   at 6:50 PM. The test reads the place back from the drawn container itself (its toGlobal), standing and shaken, in
   every window of Phase 1.
5. NO CLASS added to a list another part's test reads. One new file of src/scenes/level/ (own-marks.ts).

### ROW B: IS A KNIGHT'S WEAPON'S TELL LISTED TWICE TODAY (the lead's 6:34 PM; STATED, read from the code)

YES, for two shapes and no other: a `sector` of the look of the Greatsword and a `capsule` of the look of the Lance.
kinds.ts l.1635 to l.1638 (SHAPES_REACH_UNDER_THE_MARKS) names them by look and kind alone; model.ts l.3270 lists them
once more under the marks (`this.shapes(..., SHAPE_LAYER.underMarks, true)`), and its `ofThis` (l.4255) asks the look
and the kind and never the phase, so a shape of either in the phase `tell` is listed on its own layer with the state
`tell` AND under the marks with the state `reach` (l.4314, l.4342). Every other weapon's shape is listed once, on its
strike's own layer, whatever its phase. Nothing built: the order waits.

### MEASURED on fd68d9af

- Quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract tests/app)
  at the data's view 0.75: 479 files, 5,976 passed, 0 failed, 3 skipped, 5 expected fail, 1 todo (6:50 to 7:03 PM).
- The same with field_zoom_start 1.00 laid over src/data/settings.json, committed nowhere, put back: 479 files,
  5,975 passed, 0 failed, 3 skipped, 5 expected fail, 1 todo (7:03 to 7:15 PM). Beside the two runs I looked at the
  sheet and read this file's old sections; no file of src or tests was touched.
- `npx tsc --noEmit -p .`: no line. `nice -n 15 npm run build`: exit 0, 944 files, 145,798,322 B.
- Picks: 245 rows in my folders (`node tools/picks.mjs`, PICKS.md put back), 2 new.
- Whole npm test NOT RUN (the lead's rule: no owner runs it before handing in). Free disk 1,622 MB.

### THE STRIP OF TEN AND THE STILL UNDER DEFEAT

`Dusk Knight - the flash after the death, before beside after (ten pictures from the ending step, and under Defeat) - main d76bc4f5 - 3510x1288.jpg`
(1,081,305 B, sha256 2a4ee1190b286241e331815f1957cc9a0c5ce67771046177eb6b053e38a114c3), out/work/scene/film/, by
`python3 out/work/scene/film/flash-sheet.py` from two films of the BUILT page (out/work/scene/film/end-film.mjs:
autopilot, the stored ride la1-1-death, death at tick 12799, Flashing on, the canvas's own pictures at true size):
BEFORE the build of rev 4 (60bb07dd), AFTER the build of d8c16f57. The flash's code is the same in fd68d9af
(`git diff d8c16f57 fd68d9af -- src/scenes/level` touches shapeInto, own-marks.ts and the view's new word alone).

- MEASURED by the script, which refuses to write the sheet where pictures 3 to 9 after the end do not differ: pixels
  that differ before/after by more than 24 of 255, picture k after the ending step: 0, 374, 11,891, 12,735, 12,948,
  13,661, 14,310, 14,424, 13,796, 14,609; under Defeat (picture 131 after) 0.
- WHAT I SEE, BEFORE: the knight is flat white on the ending step and two more, then rears. The hit wolf at the lower
  left is a flat white shape on all ten. The Greatsword's white fan and the red hit spark stand at full strength on
  all ten.
- WHAT I SEE, AFTER: the wolf is white on the ending step and one more, a spark burns over him on pictures 2 to 5,
  and from 6 he is his own grey picture. The fan plays on and is nearly gone by 9. The knight as before.
- UNDER DEFEAT the two windows are the same (0 pixels differ): the knight lies fallen at the left, the Defeat screen
  over the field. So the white body did NOT last under Defeat in this ride before the cure either (STATED by a probe
  of mine: 923 near-white pixels in the wolf's box up to the last picture before Defeat is laid, 0 from then on,
  where the field is cleared for the screen); what Brandon saw white is the 111 pictures of the fall.
- FAULTS said plainly: one hit foe alone is in this cut (the model listed 2 white bodies of 43 at this end; the other
  is outside the cut). The knight's own three white pictures at the end are the lethal hit's flash (O1801, no row of
  mine). The sheet is a look, not a test: the test is flash-after-end.test.ts.

### PICKS (new, 2)

- model.ts, stoodFor: every mark of the scene's own that ages on that count (the flash, the sparks, the bursts, the
  rings, the numbers, the Charge's block, a weapon's kept picture) runs out by the app's count after the end, not the
  flash alone; the greater of the gate's count and the app's, never their sum. To undo: return `byGate`.
- own-marks.ts (one block, the lead's "your pick of the name and the shape"): the owner is Hazard.ownerId, of a
  boss's mark too; a live mark is one that stands, from its tell on, and says its phase; the apex is the item's own
  place; every mark of the body is answered; danger marks alone; the canvas's own pixels; under a shake's roll the
  box asked is the upright box of the ground about the plate's corners (more, never less).

### NOT DONE

- Whole npm test: NOT RUN. No ride (npm run bots) and no play proof: not ordered.
- The tell of a knight's weapon listed once (ROW B): read only, as above.
- FightGround (groundsOf, in the merged contract): not read by the scene; waits for the order.
- The edge marker itself is the apps builder's; his marker on ownMarks is not measured by me.
- T54's landed main is not merged: not named yet.

### QUESTIONS, each with my pick (I build on the pick)

- ownMarks counts a mark from its TELL on and says the phase. My pick: so; the marker's rule picks.
- The merge of c7f761dd carries the contract's whole head (grounds f5874216, passesGates, the hole's readers): my
  pick is that "c7f761dd IS TAKEN" means all of it; the scene reads none of the three yet.

## T55, FOURTH REV: agent/scene-t55 at 60bb07dd0a387cb0222185bc70749a5c1de9b86f (Dec 6, 2026, 6:23 PM MT by my clock)

Over rev 3 (869a69d7, taken for the round after T54). The lead's yes of 5:41 PM and his word of 5:56 PM: "the stoneBounce
row red first with angle, size2 AND stateSince written as the contract words". src/data/MANIFEST.json is not moved.

### What it holds

1. THE RING OF A STONE'S BOUNCE SAYS ITS WAY AND ITS TICK (src/contracts/world.ts, the sentence at the look
   `stoneBounce`). Red 80314394 (2 of 5), cure 60bb07dd. model.ts (onEvent, weaponFired; effect()), kinds.ts
   (WAY_TOLD, WAY_NOT_TOLD: the contract's two words of `size2`), tests/scenes/level/rune-stones.test.ts (C), (D).
   - `angle` = the event's own `way` (src/sim/contract/events.ts, weaponFired.way) and `size2` = WAY_TOLD where the
     rules tell one; `angle` 0 and `size2` WAY_NOT_TOLD where they tell none (a return on a lone target). A way
     straight to the right (0) is TOLD: held by (C).
   - `stateSince` = the event's tick on every such ring.
   - (D) rides the weapon's REAL rules on the weapons' own bed (tests/sim/weapons/helper.ts, read, not written):
     every bounce of a stone's life with no foe (each tells a way) and with one lone foe (the return tells none);
     the test fails where either kind is not met.
2. A CLASS ADDED TO NO LIST another part's test reads. WAY_TOLD and WAY_NOT_TOLD are new names of kinds.ts only.

### MEASURED on 60bb07dd

- Quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract tests/app)
  at the data's view 0.75: 472 files, 5,938 passed, 0 failed, 3 skipped, 5 expected fail, 1 todo (5:56 to 6:09 PM).
- The same with field_zoom_start 1.00 laid over src/data/settings.json, committed nowhere, put back: 472 files,
  5,937 passed, 0 failed, 3 skipped, 5 expected fail, 1 todo (6:09 to 6:21 PM). Beside this second run I wrote one
  test file of the next row in my own folder (no src touched); it was moved out of the tree before tsc and build.
- `npx tsc --noEmit -p .`: no line. `nice -n 15 npm run build`: exit 0, 944 files, 145,796,335 B.
- Picks: 243 rows in my folders (`node tools/picks.mjs`, PICKS.md put back), 1 new.
- Whole npm test NOT RUN (the lead's rule: no owner runs it before handing in). Free disk 1,699 MB.

### PICK (new, 1)

- model.ts, at the bounce: `stateSince` is the RULES' tick of the event (e.tick), not the gate's count the ring ages
  on (Effect.born). The sentence says "the bounce's tick" and names no count; the two are one while the world runs.
  To undo: `born`.

### NOT DONE

- No still: the ring's stand-in does not show the way (the effects' painter's ring does, his c7ea7e0e, not merged).
- `arc` on the flown circle (the contract's c7f761dd, world.ts l.388 to l.392): not built; waits for the lead's word
  that the sha is taken. My pick: merge it by its full sha then and write `arc` = WeaponShape.sinceTurn, 0 where absent.
- The tell of a knight's weapon listed once on the ground (the effects' painter's ask of 5:58 PM): waits for the row.

### WHICH TEST WOULD HOLD THE FIGURES OF THE FOUR LOOKS (the lead's ask of 5:56 PM)

- O1797 (no warning paint past the fence): a test of mine, tests/scenes/level/, that plays la1-5-all-seed-0 to tick
  13480 by `createSim` and reads the laid parts of hazards 94 to 97 from the sink: each part's mask is the ring's
  inner line. It holds the cut, not the pixels; the pixels are the capture builder's proof.
- O1798 (the Rally's ring open over the bar): tests/scenes/level/aura-clear-of-bar.test.ts holds the word the scene
  writes (`size2`, the far corner of the bar); the painted gap is the marks' painter's (tests/world/marks).
- O1799 (the fan fills the sector): the effects' painter's, tests/world/effects: his painter's parts against the
  shape's sector. None of mine.
- O1801: no figure of mine to hold; the knight's painter's reading.

## THE FOUR LOOKS OF T53 ON THE BUILT PAGE OF MAIN d76bc4f5 (Dec 6, 2026, 5:52 PM MT by my clock; no code moved)

The lead's order of 5:11 PM (2) and 5:41 PM: O1797, O1798, O1799, O1801, each yes or no with the frame named.

### Method (MEASURED where a command is given, else STATED)

- The page: dist/ built from main d76bc4f5fa369c3bba11f42389b0def180772ee1, checked out detached in my clone, then the
  tree put back on scene-t55 at 869a69d7. MEASURED: `nice -n 15 npm run build`, exit 0, 944 files.
- Pictures: the page's own canvas, wide window 1920x1080, each kept picture one frame of a 60 Hz stamp.
- O1797, O1798, O1799: `?mode=autopilot&replay=replays/<ride>.json&window=wide` on the stored rides, by
  out/work/scene/film/look-film.mjs (ignored by git). Between the kept stretches the stamp ran as a 10 Hz screen and the
  draws onto the screen were left out; every kept picture and the 12 ticks before it were painted in full.
- O1801: `?mode=live`, the pointer on RIDE, the knight left standing, by out/work/scene/film/true-film.mjs
  (LEAD_HZ=20), as at 9:29 AM.
- The sheet (out/work/scene/film/looks-sheet.py, ignored): 2400x2444, 1,536,295 B, sha256
  f3bbed87a6e5931cb0a10fc661811b3c608ef321090b1537013e9b68f213b614. Its script counts, for each pair of neighbouring
  cells of a row, the pixels that differ by more than 24 of 255 and refuses to write the sheet where a pair is at 0
  outside O1801. MEASURED: 1,707 to 135,802 px a pair; pictures 20/21 and 21/22 of the fall are at 0 (the finding).
- EVERY FIGURE BELOW IS OF MY OWN PROBE: no test holds it. Read each as STATED until one does.

### What I saw

| Row | Answer | Frame | What is in it |
|---|---|---|---|
| O1797 | YES | tick 13480, la1-5-all-seed-0 | The Powder Ring's red warning discs (hazards 94 to 97, tell from 13422) end at the fence's white line. Probe: 42,463 px redder than tick 13419 inside the line, 0 on it (3 px each side), past it 8 specks of 34 to 132 px, two of them at the fuses of kegs 95 and 96. |
| O1798 | YES for the Rally's ring | ticks 5446, 5466, 5497, la1-1-all-seed-0 | The Shield-Wall Rally of Captain 361 (tell 5440 to 5494, strike to 5506): the dashed ring stands open over his small bar; no dash crosses the bar in any looked frame. ONE Rally only, the Captain at the window's lower edge. |
| O1799 | YES | tick 71, la1-1-all-seed-0 | The Greatsword's sector (rOuter 2.5 L, halfAngle 0.96, hurt on ticks 67 to 75): a pale fan with straight edges fills it and a white slash sweeps the rim. Probe: 97.0 to 98.8 percent of the sector's 55,453 px differ from tick 66 by more than 6 of 255 on each of the nine ticks; the picture lingers on ticks 76 and 77. |
| O1801 | NO | pictures 20, 21, 22 of the death at tick 1915 | Still one flat white shape of knight and horse in the riding pose, the same picture three times (9,149 near-white px in a 260x260 cell; 28 to 41 on every other picture). The fall plays from picture 23. Ending step to Defeat: 111 pictures, 1.850 s. |

### Faults seen beside the rows

1. NEW, FIRST TEN MINUTES (1:31 of level 1), told to the lead at 5:52 PM: the interface's edge marker (a dark rounded
   plate with a small arrow) is laid on the Ironclad Captain's own body while half of him is still in the window, and
   on ticks about 5470 to 5516 of la1-1-all-seed-0 it lies across his small bar (clearest 5500 to 5511; the bar's red
   count falls from about 905 to 1009 px to 350 to 610). My pick of owner: the screens' edge marker
   (src/ui/edge-marker.ts, src/app/elite-cue.ts), not the scene.
2. For O1807 (boss roles): at tick 13480 keg 95 stands OUTSIDE the fence (7.76 L from the ring's middle, the ring
   6 L), lit and unwarned; keg 96's middle is 6.71 L out, on the fence; one keg sits on a ruin of the map.

### NOT DONE

- A second Rally with the Captain in the middle of the window.
- No test holds a figure of this section. Whole npm test NOT RUN (no code moved).
- The films are thinned to the named frames for disk (1,703 MB free after it).

## T55, THIRD REV: agent/scene-t55 at 869a69d7c8326be03becfc8e7f1b0bc43be6a4a2 (Dec 6, 2026, 5:33 PM MT by my clock)

For the round after T54 (the lead's order of 4:46 PM and his yes of 4:48 PM). Over rev 2 (1e5da35b, taken for T54).
Under it besides: MAIN d76bc4f5fa369c3bba11f42389b0def180772ee1 (round T53 landed), merged by its full sha (6b7a773f),
and the CONTRACT'S e05eb983321d6e60023539381fbac23a90cc1f27 (WorldItem.seen, WorldItem.solids, Hazard.seen, seenSpent),
merged by its full sha (5d6819e3). Both merges were automatic, no conflict. src/data/MANIFEST.json is not moved by me.

### What it holds, a line a thing

1. THE SIX GUARDS FROM Hazard.figures (the lead's 3:19 PM (1) and his yes of 4:46 PM). Red 6ad5da99 (5 of 6), cure
   b86ec727; the gate by the body's own line: red 0bd66532, cure 52e2e7ad. New: src/scenes/level/row-figures.ts; model.ts
   (in the bodies' order, beside the kegs); table.ts (paleBy); kinds.ts (DrawItem.pale, the scene's own word, not a word
   of src/contracts/world.ts). Test: tests/scenes/level/row-figures.test.ts (7 tests).
   - For each figure of a hazard in its tell or live: ONE item of the kind `enemy`: the look of its body, the form
     `regular`, its place, the radius a regular of that body has in the rules, facing the march's way; no speed and no
     first tick (the bodies' painter then plays the walk and no arrival), no act, flags 0, no bar, no status mark, no
     number. Among the bodies by its foot (over a body higher up, under one lower down, over every mark and the band).
   - LAID: every part the painter lays for it is thinned to the strength; each picture is laid again as its own shape
     in the plan's pale neutral, so that what is seen of both is the strength and the pale's part of it the rest.
   - PICKS (6, in the file's header): ONLY WHERE A PAINTER ANSWERS THE REGULAR LOOK BY ITS OWN LINE (a painter named for
     every look is none: so today land 1 alone shows guards; else no figure and the band alone); HOW STRONG:
     `effect_in_mark_alpha` (the plan's one number for an effect inside a danger mark; the plan says "see-through" and no
     share); HOW PALE: `neutral_cue_inner_rgb`; THE ID IS 0 (the contract: "a figure has no id"); A SPENT HAZARD shows
     none; THE WAY IT FACES is the printed box's way along x (right where it says none).
2. THE RING WALL SAYS THE SOLIDS THAT KEEP THEIR PLACE (WorldItem.solids, kind arenaWall alone; the contract's words of
   4:20 PM). Red d58cdf7e, cure e7dcb318. New: src/scenes/level/wall-solids.ts (reachesBand); model.ts (wallOf);
   kinds.ts (DrawItem.solids). Test: tests/scenes/level/wall-solids.test.ts (3 tests).
   - The map's solids (state.field.solids) the ring did not clear (Solid.clearedAt) whose body on the ground reaches the
     band (from the ring's radius to that and boss_arena_band_L, from the wall item's own x, y, size), in the field's
     order, each the five numbers of its own item (x, y, size, x2, y2); never a raised barrier (a list of its own, not
     read); none reaches: the word is absent. The dead fight's wall says them still. The list is the scene's own, used
     again from picture to picture.
   - The band's reading is the contract's pick and the field's own (`d + radius > ring.r && d - radius < outer`): a
     solid that touches a reach and no more does not reach.
   - PICKS (3, in wall-solids.ts): every class of the map's solids, a gate too; only those that reach (the least the
     word asks); whether the solid stands in the window is not asked (more is said, never less).
3. A STRIKE SEEN AND HURTING NO MORE SAYS SO ON ITS ITEM (WorldItem.seen 'spent'). Same red and cure. model.ts (hazard,
   musterBands; the mark's line copies it); kinds.ts (DrawItem.seen). Test: tests/scenes/level/seen-spent.test.ts (5).
   - On every item of the rows `hazard` and `warning` listed for a hazard whose word is 'spent' (seenSpent, the ONE
     reading): its mark, the mark's line, a neutral notice, the Muster Line's plain band; in its tell and in its strike.
     Nothing on a hazard with no word or with 'hurting'; never 'hurting' on an item; nothing on a shot or another kind.
   - The scene's own stand-in reads nothing of it: it lays the strike as one that hurts (the word: "more is warned of,
     never less"). The marks' painter is the reader.
4. THE MUSTER LINE'S BAND FOR THE EFFECTS' PAINTER (my five answers of 4:16 PM; his ask of 4:50 PM and his finding of
   5:04 PM). Red f9f61430, cure f1c6a1d7; the gate: red 0bd66532, cure 52e2e7ad. muster-band.ts (MUSTER_BAND_KIND,
   _LOOK, _FORM, musterWay, musterSide); model.ts (musterBands). Test: muster-band.test.ts (11 tests, 5 new).
   - Where a painter answers kind `burst`, look 'muster.band', form 'live' BY ITS OWN LINE, the band is listed for it IN
     PLACE OF the plain capsule, same place of the order, id the hazard's: the two ends (the first the gap's), the
     radius, `angle` the march's way, `t` the share of the march, `value` the side (1 or -1; the way out from the gap is
     (-sin(angle), cos(angle)) * value), liveAt, endAt; the ring's fence cut where it reaches over the wall.
   - HIS FINDING, CURED BEFORE IT RODE: the effects name the death's painter for every look of the kind `burst`, so
     lookFor answered 'muster.band' with the death's painter on every tree with the effects, and my first gate (f1c6a1d7)
     would have handed the band to it: no band at all. The gate now asks that the painter is not the line of a look no
     one names (as the facing mark's is asked). On this tree no own line stands: THE PLAIN CAPSULE STANDS (a stand-in).
   - PICKS (2): with no box the march's way is a quarter turn back from the capsule's way out; a disc's side is read
     from the printed mark (the side of the march's line through the ring's middle on which the box's middle lies),
     since the hazard says no side and the fight's bag is not read; 0 where neither says it.
5. THE DEV LOOK (869a69d7): dev.ts loadMuster(row, share, guards), guardsProof(); dev/muster-still.mjs --guards.

### SEEN (out/work/scene/muster/, 6 stills, FACTS.json; hand-laid row on the demo state, packs entered, wide; made on
869a69d7 over main d76bc4f5 by name; NOT a ride of the rules, NOT a still of the game; the band is a stand-in)

MEASURED by the script, read back from the drawn picture: with the six figures held aside 9,849 px differ in the tell
(x 340 to 420), 19,463 at a third of the march (x 671 to 785), 21,384 at two thirds (x 1098 to 1212); the band's own
proof as in rev 2 (140,249 and 142,779 px).
What I see, faults included:
- Tell: at the start wall, each side of the aisle, pale grey-white ghosts of the Boar Raider and the Gargoyle Hound on
  the Stampede's wash, facing the march's way, no rim, no bar. One stands half on the ring's stakes (my bed lays them a
  row's depth inside the wall: the bed's doing, not the rules').
- Live: inside the darker band three ghosts a side: the Boar Raider, the Hound, the Ogre-Knight with his shield, each
  whole, in a walk pose.
- FAULT: THEY ARE FAINT. On the red band they read as figures at 200 percent and weakly at 100. By my pick only 0.40 of
  a figure is seen and of that 0.60 is the pale: the body's own colours are 16 in 100 of what is seen.
- FAULT of the bed: the demo's own crowd stands on the row and hides two of the six; the wide window cuts the row's ends
  (the ring is taller than the window), so the guards nearest the wall are off it.
- The contact shadow of a figure is thinned with it; I see none under the ghosts.

### MEASURED on 869a69d7c8326be03becfc8e7f1b0bc43be6a4a2 (alone on my machine but for this report's writing; free disk 1,637 MB)

- The four files of the row, `npx vitest run tests/scenes/level/muster-band.test.ts tests/scenes/level/row-figures.test.ts
  tests/scenes/level/seen-spent.test.ts tests/scenes/level/wall-solids.test.ts` (on 52e2e7ad, before the dev page's
  commit, which moves no rule): 4 files, 26 passed, 0 failed.
- THE QUICK LIST (tests/scenes, tests/no-clock.test.ts, tests/world/marks, tests/world/effects, tests/sim/contract,
  tests/app), the data as it stands (view 0.75), 5:07:16 to 5:20:05 PM: 472 files passed, 0 failed; 5,936 passed,
  0 failed, 3 skipped, 5 expected fail, 1 todo. Beside it: git reads and one mail (light work, said plainly).
- THE QUICK LIST with the view of 1.00 laid over src/data/settings.json (committed nowhere, put back; git status
  clean after), 5:20:05 to 5:32:03 PM: 472 files passed, 0 failed; 5,935 passed, 0 failed, 3 skipped, 5 expected fail,
  1 todo. Beside it: reading my own report file and one mail.
- `npx tsc --noEmit -p .`: exit 0 (5:32 PM).
- `nice -n 15 npm run build`: exit 0 (5:32 PM); dist 944 files, 145,796,184 B; 0 paths not relative; 0 outside
  addresses that could be loaded.
- PICKS: `node tools/picks.mjs` (work/PICKS.md put back after): 242 rows under src/scenes/level and
  tests/scenes/level; new with this rev 11 in three files' headers (row-figures.ts 6, wall-solids.ts 3,
  muster-band.ts 2 more).
- NOT RUN: the whole npm test, bots, the play proof, the gate.

### NOT DONE

- The whole npm test: NOT RUN (the standing rule: no owner runs it before handing in).
- A STILL OF THE GAME with the Muster Line: none. No maker writes Hazard.figures on this tree (J2b: his next row after
  the wall, over the contract's 700a5c41); the effects' own band (bec39778 on agent/world-effects) is not on it either.
- No case of 'muster.band' in the table's casesOf('burst') (STATED): the look is listed only where the effects' own
  line stands, and its sheet is the effects' painter's.
- The Lance's band near-end look, a look at the bolt tail 0e00abdb: as before.
- A reader of `seen` in the scene's stand-in marks: none, by the word ("more is warned of, never less").

### QUESTIONS, each with my pick (I build on it unless the lead says no)

1. THE GUARDS ARE FAINT (above). My pick: leave the strength at `effect_in_mark_alpha` and the pale's part as built
   until a still of the game shows them on the effects' band; if they must read stronger it is one function
   (figureStrength) or the pale's part in paleBy. The plan gives no number.
2. THE PENNANT (MARKS 79), answered 4:47 PM and ruled 4:48 PM: it keeps its place in the depth order; closed.

## THE GUARDS' WALKS, READ FIRST (the lead's 3:19 PM (1); Dec 6, 2026, 4:41 PM MT by my clock)

"You read first whether every land with a stronger Warlord holds a walk of all three." NO: ONE LAND OF EIGHT DOES.
MEASURED (a script of mine over src/data/levels.json, src/data/rosters.json and public/assets/*/pack.json on the
tree of 1e5da35b; not a test):
- Every one of the eight lands has a stronger Warlord in two of its levels (LA1: levels 9 and 10; LA2: 8, 10; LA3: 8,
  10; LA4: 8, 9; LA5: 7, 9; LA6: 8, 9; LA7: 8, 10; LA8: 7, 9).
- The three guards of a land are its regulars of the behaviours Swarmer, Pack Flanker and Heavy Shieldbearer (the
  rules' own list, src/sim/boss/warlord.ts GUARDS; LR99).
- LA1 (Boar Raider, Gargoyle Hound, Ogre-Knight): the pack public/assets/la1 holds the regular look of all three,
  each with a `move` set (4, 4 and 6 pictures).
- LA4 and LA5: the packs hold three giants each and NO regular: none of the three guards. (LA4's giants are the same
  three bodies as giants, each with a `move` of 3, 3 and 4; LA5's are the giant Frost Draugr, Glacial Ram and Snow
  Stalker: no Icebound Huskarl in any form.)
- LA2, LA3, LA6, LA7, LA8: no pack in public/assets.
MY PICK for the build of the guards: where the land's pack holds the regular look with a `move` set, that body in its
walk, washed; where it holds none, NO figure is drawn for that guard and the band alone is seen (never a body of
another land, never a giant shrunk). To undo: one function that answers the look of a guard.

## T55, SECOND REV: agent/scene-t55 at 1e5da35b873e31dfcba7a77bc51c4d9978073578 (Dec 6, 2026, 4:39 PM MT by my clock)

Over rev 1 (790a5664, taken by the lead at 4:00 PM). Under it besides: the contract's ONE SHA 72f16450 (PartStand.fall
and WorldItem.stand.fall, WorldItem.boltTold and boltOver, Hazard.figures), merged by its full sha (a7093b33); the
contract's 3b210862 lies under it (MEASURED, git merge-base --is-ancestor, exit 0). NOT over the trial's second head
bb603347 and not over a newer main: I merge main when the lead names it and measure again there.

### What it holds, a line a thing

1. THE MUSTER LINE'S ROW SEEN WHERE IT HURTS (the lead's 3:14 and 3:19 PM; card W4, game-plan/ENEMIES-bosses.md
   l.519 to l.528; the mapper's row O1774). Red 1fbe5eea (4 of 6), cure f3e94198. New: src/scenes/level/muster-band.ts;
   model.ts (musterBands, called right after the gust). Test: tests/scenes/level/muster-band.test.ts (6 tests).
   - On every tick a side of the row is LIVE the scene lists ONE item more for it: kind `hazard`, THE HAZARD'S OWN ID
     (so two items of one id stand in the list on those ticks: the printed mark and the band), the capsule's two ends
     and its radius from Hazard.shape as the tick holds it, form 'live', t 1, the danger look of a capsule of the
     hazard's class, the hazard's two ticks, NO `mark`. After every mark of the ground (and the gust) and before every
     body. In the tell (the shape is the way-out lane) and spent: nothing more than before.
   - No new word of the contract is read; nothing of the fight's bag is read: the hazard alone.
   - PICKS (4, in the file's header): the row is known by its name (kitCard('W4').name, as the rules write
     Hazard.attack); the band is the tick's shape as it stands, nothing laid between two ticks; from the capsule, not
     from the mark's box cut to the row's depth; a side with no floor (a radius of nought or less) lists nothing.
   - IT IS A STAND-IN and is never shown as art: the band's own picture is the effects' painter's (his round after
     his bolt; my answers to his five asks went to him at 4:16 PM: ends and half depth from the capsule; the angle the
     march's way from the printed mark; t the share of the march; the FIRST end is always the gap's, so no bit; under
     the bodies and over the marks' fills; kind `burst`, look 'muster.band', listed only where his painter answers and
     then IN PLACE OF the plain capsule).
   - MY OWN LOOK (1e5da35b: dev.ts loadMuster and musterProof, dev/muster-still.mjs; out/work/scene/muster/, not
     committed; main 7e5612b0 by name, wide 1920x1080, the land's packs entered). THE ROW IS LAID BY HAND on the demo
     state, as the test's bed lays it: NO ride of the rules, no still of the game. MEASURED by the script, of the
     drawn picture: with the row's hazards under another name 140,556 pixels differ at a third of the march (x 642 to
     796, y 0 to 1079) and 143,161 at two thirds (x 1069 to 1222); in the tell no band is listed (the proof says -1).
     SEEN at a third and at two thirds: over the Stampede's pale red wash, which lies from the row's back to the far
     wall, a strip a shade darker and redder with a thin dark rim, one above the aisle and one below, round at both
     ends; the floor behind the row is clear grass. It reads as "the row is here", plainly, and as nothing of a row
     of guards. SEEN in the tell: the two way-out lanes' wash over the whole ring, darker in its left half, the
     aisle a thin line; no band. FAULTS: the round end at the gap bites a notch into the aisle's corner (the rules'
     stand-in shape); the strip runs off the top and bottom of the window past the ring's wall on a wide window (the
     capsule's far end touches the wall, the wash is not cut to the ring there: my hand-laid bed, UNKNOWN in a ride);
     bodies stand on the band unwashed; the script wrote an empty cut (0 wide) for the tell: its own fault, thrown away.
2. THE SIDE A LYING PART FELL TO (the lead's 3:38 PM; contract 3cc9457d). Red 8ec5a962 (1 of 7), cure 8e0d9973
   (bodies.ts: the kept stand of a part copies `until` and `fall` where written). A living part already carries it:
   the item's `stand` is the state's own object, handed on (model.ts). Test: tests/scenes/level/part-stand.test.ts
   (7 tests, 2 new). The rules do not write `fall` on my tree (the role's maker's ce3745f0 is his own): the tests lay it.
3. THE BOLT'S TWO NUMBERS (R-BOLT-1, R-BOLT-2; the lead's yes of 2:25 PM; contract b1617a8f). Red eb2e1b78 (3 of 10),
   cure 6dc13f7c. bolt-paths.ts (BoltPath.first, .over), kinds.ts (DrawItem.boltTold, boltOver), model.ts (toldShare,
   boltNumbers). Test: tests/scenes/level/bolt-pieces.test.ts (10 tests, 4 new).
   - boltTold: on every item that carries a boltPath, the FIRST piece's share of its tell, the same reckoning as a
     told hazard's own `t`; written only while that piece is told.
   - boltOver: how many of the list's leading pieces are over.
   - PICK (bolt-paths.ts l.38): a piece that is SPENT and still stands in the state counts as over, as one that has
     left the state does. To undo: count only those gone from the state.

### For a play review (the lead's 4:02 PM)

A CLEARED CROWD STANDS BEHIND THE LEVEL UP HAND AND CRUMPLES WHEN THE PLAYER HAS PICKED. The ash runs by the step of
the world; every body stands still under a hand. STATED (a probe I wrote and threw away; no test holds it): on LA1.1,
seed 1, the clearing's own step (tick 1260) also carries the Level Up (fieldCleared, xpGained, pickupCollected x3,
levelEarned, handOpened), and the world's clock stood 21 pictures (card_input_delay_s, 0.35 s) under the hand before
the dev rider picked. The play copy does it too, and longer: the guard is the rules' own (src/sim/contract/types.ts l.257: a pick is refused before it; src/app/core.ts l.1147), and the world stands under the hand until the player picks: at least 21 pictures, in play as long as he reads the cards (STATED, read; not ridden). The
screens' builder of the Level Up moment was told at 4:02 PM. The other way (the ash runs under the hand) is not built.

THE GEMS OVER THE ASH: the scene's own order (model.ts): the gems are listed BEFORE the dead and the ash, so a gem
lies under an ash and is seen through it as the ash thins. STATED (read). Nothing built.

### MEASURED on 1e5da35b (one run at a time, niced; beside the quick list I read files, wrote this report in /tmp and sent one mail: light work; nothing beside the build)

- Quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract tests/app),
  `nice -n 15 npx vitest run <the list>`, AS THE DATA STANDS (view 0.75): 457 files passed, 0 failed; 5,735 tests
  passed, 0 failed, 5 expected fail, 3 skipped, 1 todo; 4:15:22 to 4:27:00 PM.
- The same WITH THE ONE LINE LAID over src/data/settings.json (field_zoom_start 1.00; committed nowhere, put back):
  457 files passed, 0 failed; 5,734 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo; 4:27:00 to 4:37:53 PM.
- `npx tsc --noEmit -p .`: exit 0.
- `npm run build`: exit 0; dist/ holds 942 files, 144,817,804 B; paths not relative 0; outside addresses that could
  be loaded 0.
- Own three files alone on 6dc13f7c (before the dev page's commit): 3 files, 23 passed, 0 failed.
- `node src/scenes/level/dev/muster-still.mjs --main 7e5612b0`: exit 0, the figures of row 1 above.
- THE WHOLE npm test: NOT RUN.
- Free disk: 1742 MB at 4:39 PM.

### PICKS

MEASURED, `node tools/picks.mjs` (work/PICKS.md put back by git checkout, not committed): 2,661 picks in 572 files;
rows whose file lies under src/scenes/level/ or tests/scenes/level/: 237 in 34 files. (Rev 1's "254 in 45" was
counted another way that I cannot show again: take this count.) New in this rev: muster-band.ts (4, in one header the
tool counts as 1), bolt-paths.ts l.38 (a spent piece is over).

### NOT DONE

- THE SIX GUARDS of the row (Hazard.figures; the lead's 3:19 PM (1)): not built: the rules write no figures yet (the
  role's maker's side), and whether every land with a stronger Warlord holds a walk of all three bodies is NOT READ yet.
- THE BAND'S OWN PICTURE: the effects' painter's round.
- A STILL OF THE GAME with a Muster Line: none: the role's maker's 6964392f is not on my tree; my look is a hand-laid row.
- THE LANCE's band's near end under the horse (the effects' painter's ask of 3:13 PM): not looked at: his ee9a5b38
  is not on my tree.
- The effects' painter's bolt tail 0e00abdb reads my one shot item's boltPath and flown: not on my tree, not looked at.
- THE WHOLE npm test: NOT RUN (the standing order).
- Rev 1's rows stand as they were (the Fox's trail, the ash).

## T55, FIRST REV: agent/scene-t55 at 790a56646d80c6a090bf0eee7b91702d678a70fe (Dec 6, 2026, 3:59 PM MT by my clock)

Branch scene-t55, pushed as agent/scene-t55. Under it: the taken scene-t54 3751345a (which holds 2533cafe, the cure
of the hand-made beam of tests/scenes/level/mark-fronts.test.ts: MEASURED, git merge-base --is-ancestor 2533cafe
3751345a, exit 0) and the contract's 3b210862 (WorldItem.path), merged by its full sha (b4533ea5).
NOT over the trial's second head bb603347: I merge main when T53 lands and measure again there.

### What it holds, a line a thing

1. THE FOX'S DUST TRAIL (the lead's 1:47 PM: "red first ... your three picks YES; one still"). Red f8178cf8, cure
   dd084f69, the dev page's ride and still be595bd2. New: src/scenes/level/fox-trail.ts; model.ts (foxTrail).
   Test: tests/scenes/level/fox-trail.test.ts (2 tests, the real loop on LA1.3: 420 steps, 180 ticks with a trail,
   the longest 90 places).
   - Listed as a warning of the look `trail` with WorldItem.path the list of the fight's bag AS IT STANDS (no copy),
     at the Runner's SHOWN place, first over the floor: under every danger mark, the splash, the Level Up ring and
     the knight's ground shapes. The one reading of fight.own, ordered by name.
   - PICKS: no form, no t and no ticks on the item; listed from one place on; no body, no trail; id 0; the test
     checks the list's first and last place alone; listed only where a painter answers.
   - THE STILL (made on be595bd2, main 7e5612b0, wide 1920x1080 and a cut at 300 percent; out/work/scene/fox/).
     MEASURED by the script, of the drawn picture: 1,238 pixels differ with the trail held aside, in the box
     1420,200 to 1502,482; 90 places. SEEN: the Fox on his boar at the ring's right wall; a faint pale cream dashed
     line of about four dashes runs up from his head along the inside of the ring. FAULTS: faint against the grass;
     about four dashes show of 90 places; fainter toward the far end; the boar faces left and down while the trail
     runs up (the body's facing is not mine); no HUD on a dev page.
2. THE ASH OF THE CROWD CLEARED AT A BOSS'S WARNING (the lead's 2:14 PM; game-plan/ENEMIES-bosses.md l.67: "each
   crumples and fades to grey ash in 0.4 s"). Red 5b2808c0 (4 of 5), cure c00a8547, the film's ride and script
   cbfcefe2, the test's cure for the view of 1.00 790a5664. No change of the rules.
   - bodies.ts: `AshBody`, `BodyMoments.ashes`, `cleared(id, tick, x, y)`: the last picture of a body is kept for
     `field_clearing_ash_fade_s` (proseNumber, src/data/views.json) in ticks.
   - model.ts: on the tick an event `fieldCleared` is heard, every departure of that tick with no credit, of an
     ordinary enemy (not an elite), that the rules' own `onScreen` (src/sim/boss/index.ts) finds on the screen is
     kept; `SceneModel.ashes()`; each is listed as its body's item with `DrawItem.ash`, the share run, with the
     dead, under every living body.
   - table.ts (`ashBy`): by the one share the picture sinks to its foot, thins, and turns to `neutral_cue_inner_rgb`.
   - Tests: tests/scenes/level/cleared-ash.test.ts, 6 tests at the data's view (5 at 1.00: the sixth is the one
     more of the closer view). The last RIDES THE REAL LOOP on LA1.1 to its first warning (limit 240,000 ms, the
     wave's clock put `ev_boss_clear_s` before the fight, the knight's health filled). MEASURED: at 0.75, 1,284
     steps, the clearing at tick 1260, 88 bodies taken off, 39 left on the screen, 39 ashes kept 24 ticks; at 1.00,
     62 taken off, 33 left, 33 ashes, 2 looks at an ash the window had left behind.
   - A RED OF MY OWN, FOUND BY THE QUICK LIST AT 1.00 on cbfcefe2: the ride asked every ash in every picture; at
     1.00 one ash of 33 leaves the window in the ash's last tick (tick 1283, alpha 0) and the list rightly holds
     nothing outside the picture. Cured in the test alone (790a5664): every ash that stands whole in the window.
   - PICKS: the grey is `neutral_cue_inner_rgb`; crumple to nothing at the foot, the fade and the grey together by
     the one share; laid with the dead under living bodies; a stand-in's body too; the screen asked again with
     state.view after the step and the body's kept radius; no mark of health and no status mark on an ash.
   - THE FILM (not committed; made on cbfcefe2, main 7e5612b0): out/work/scene/ash/"Dusk Knight - the cleared
     crowd's ash at a boss's warning - LA1.1 tick 1260 wide - main 7e5612b0 scene-t55 cbfcefe2 - 1920x1080.mp4",
     1,686,656 B, sha256 87067f5a5325b6f58f6cb4efc007409cf4e326e79dc03cb5111e78884496bcb9, 341 pictures at 60 a
     second (5.68 s): 119 at true speed, then the ticks 1254 to 1290 held 6 pictures each. Four stills beside it
     (ticks 1259, 1266, 1272, 1282) and FACTS.json. Script: src/scenes/level/dev/ash-film.mjs.
     MEASURED by the script, of the drawn pixels: 43 of 43 pictures with an ash whose time has not run out differ
     with the ashes held aside (1,821 to 47,321 pixels); 49 bodies taken off, 49 left on the screen, 49 ashes.
     SEEN (the four stills and two pictures cut from the film's slow part): tick 1259 a crowd of brown raiders
     and grey hounds left of the knight in the warning's ring, his weapons firing; tick 1266 every one of them
     is grey, about a third lower and see-through, a blue gem over each; tick 1272 small grey smudges under the
     gems; tick 1282 gems alone. FAULTS: from about a third of its time the ash is small and faint, so the eye
     reads a quick shrink more than a crumple to ash; the gems the rules drop where each body stood lie over the
     ash from its first tick and draw the eye; one brown body lies among the grey ones (STATED, my reading: a
     body the knight killed on those ticks, the dead's own fade, not an ash); THE CLOCK STOOD ON THE CLEARING'S
     TICK FOR 21 PICTURES (0.35 s) and the ash stands whole through them, barely greyed, then runs its 24 ticks
     (UNKNOWN which screen holds the clock there; the ash runs by the world's tick as every body does); no ash
     is painted (the effects painter is asked nothing yet: the picture is the body's own, crumpled); no HUD on a
     dev page.
3. THE DEV PAGE: `sceneDev.foxRide`, `foxTrailProof`, `ashRide`, `ashStep`, `ashNow`, `ashProof`; scripts
   fox-trail-still.mjs and ash-film.mjs. Nothing of them is in dist/.

### MEASURED

- Quick list (tests/scenes, tests/no-clock.test.ts, tests/world/marks, tests/world/effects, tests/sim/contract,
  tests/app), niced, one at a time, light work beside (this file written, mails read):
  - on cbfcefe2 at 0.75, 3:23:23 to 3:34:58 PM: 454 files passed, 5,706 passed, 5 expected fail, 3 skipped, 1 todo.
  - on cbfcefe2 at 1.00, 3:34:58 to 3:45:48 PM: 453 passed, 1 FAILED (the ash's ride, above), 5,704 passed.
  - on 790a5664 at 1.00, 3:47:17 to 3:58:22 PM: 454 files passed, 0 failed; 5,705 passed, 5 expected fail, 3 skipped, 1 todo, exit 0.
  - on 790a5664 at 0.75: tests/scenes/level/cleared-ash.test.ts alone, 6 passed (the one file that differs from
    cbfcefe2); the whole quick list at 0.75 NOT run again on 790a5664.
- tsc: `npx tsc --noEmit -p .` exit 0 on 790a5664. npm run build: exit 0 on 790a5664; dist 942 files, 144,816,720 B; 0 paths not relative; 0 outside addresses that could be loaded.
- PICKS: `node tools/picks.mjs` 2,658 in 571 files (work/PICKS.md put back, not committed); mine (src/scenes/level, tests/scenes/level) 254 in 45 files.
- The whole npm test: NOT RUN (the standing rule). Free disk: 1,775 MB.

### NEEDS of the contract (no reading by guessing)

- The Fox's trail as a thing of the state (it is read from fight.own by the one order that names it).
- A Departure says not HOW a body left (cleared on the screen, cleared off it, removed far off): the scene asks
  the rules' onScreen again after the step.

### AGREED WITH OTHER SEATS, nothing built yet

- R-BOLT-1 and R-BOLT-2: `WorldItem.boltTold`, `WorldItem.boltOver` (the contract builder's words of 2:51 PM), the
  writing mine in model.ts where boltPath is written; his sha about 4:05 PM.
- THE STANDARD'S FALL: `fall?: 1 | -1` on WorldItem.stand (the contract's 3cc9457d); the carrying mine, red first.
- THE MUSTER ROW (O1774; the lead's yes of 3:19 PM): first the band alone from Hazard.shape of the two live
  hazards; then the six guards from `Hazard.figures?: HazardFigure[]`, `HazardFigure { body: DataId; x; y }`
  (the contract builder's name, J2b's yes, written on the tell too). The band as a picture: the effects painter,
  after his bolt, a sheet first; he asks five things of the item (the capsule cut at the wall, the march's way, t
  the share of the march, a look `muster.band` with a bit for the square end at the gap, listed under the guards
  and over the mark's fill).
  STATED: all eight lands hold a stronger Warlord (src/data/levels.json); the row's guards are the land's own
  three regulars that W1 calls (warlord.ts GUARDS), so a land whose called guards are drawn has their walks.
  UNKNOWN: which lands' packs are built.
- A SLIP: three mails to other seats were stamped 3:24 PM without a clock read; the clock read 3:21 PM after.

### NOT DONE

- O1778 (the mapper's rev 148, "the knight's fall on the real page is not looked at on one tree that holds both
  sides"): DONE BEFORE IT WAS WRITTEN, not anew: my section below, "The film of the death moment on T52's joined
  head" (9:29 AM MT), on trial/t52 797e7172, which held both sides: two films of the built page and two sheets
  step by step, what I saw and the faults. Said to the mapper in one line. NOT looked at again on main 7e5612b0.
- The effects painter's ee9a5b38 and 550b367f are not merged by me; the Lance's band's near end under the horse
  is not looked at.
- Carried: steel_blood_fade_s (HOLD until "go 30"); 041's sideways-phone sheet; beam, swing and falcon cut at a
  map wall's inner face; weaponFired.way; the dead fuse's pop (R195); Hung Chain A6; the pennant's size; O1693;
  the lords' bolt still; the still of the real bent Lure Bolt; the Skylord's block row; land 2's rows O1737,
  O1741, O1742.

### QUESTIONS, each with my pick (I build on the pick)

- The ash is small and faint from a third of its time. Pick: leave the one share; if Brandon wants more ash, the
  effects painter paints an ash and the scene hands him the share.
- The damage figure on a lifted bar: later. The first picture of a hold shows two eighths: leave.

## T54, THE SHORT ROUND AFTER T53: agent/scene-t54 at 3751345ab3b13f9958abbd73e1e77995f29742a3 (Dec 6, 2026, 2:24 PM MT by my clock)

Branch scene-t54, pushed as agent/scene-t54. Under it: the T53 one sha d297c198 (main 7e5612b0), the contract's
1a9e8d12 (Hazard.pieceOf, src/sim/contract/pieces.ts, WorldItem.boltPath, the stricter frontStrays of sweep.beam;
it holds the lords' ed565ac6 and the marks painter's a9b6bdc1), the effects painter's 6e89ab3c (the Lance's line
reads the state; the Level Up show).

### What it holds, a line a thing

1. THE BAR'S REST UNDER THE CHEST'S PANEL (the lead's 1:00 PM, point 1). Red d7eedb96, cure 1aacf11d. The small
   bar of a body and the facing mark rest (are not listed) under every stage of the chest's overlay.
   PICK: under every stage of that overlay, not the panel's open stage alone.
2. THE LANCE'S KEPT BAND ON THE GROUND (the lead's 12:16 PM). Red 47407ae1, cure e4a4f23a. The Lance's capsule is
   listed twice: on the ground, under the bodies and under the danger marks, with the state `reach` (the pale band,
   kept over the steps of shape_kept_s), and as before over the bodies (the live thrust). The effects painter's
   6e89ab3c paints the band for the first and the thrust for the second alone; both stand on this sha.
   PICK: the fusion's lane (the Unbroken Charge) is not in this row.
3. A BOLT OF SEVERAL PIECES IS ONE SHOT, AND ITS PIECES CARRY ONE LIST (the lead's 12:29 and 1:00 PM, point 5).
   Red b25b35dd, cure 2533cafe. New: src/scenes/level/bolt-paths.ts; src/scenes/level/model.ts (shots, boltShot);
   kinds.ts (DrawItem.boltPath). Test: tests/scenes/level/bolt-pieces.test.ts (6 tests, a made bolt of 4 pieces
   over 6 ticks at four alphas; pieceStrays of the contract finds nothing in the bed).
   - What is read: Hazard.pieceOf through thingOf and piecesOf, piecePathOf, Hazard.mouth, Hazard.flown and the
     shapes. Nothing of a hazard's bag.
   - On the ground: every piece in its tell is listed as before, an item a piece; each carries `boltPath`, the same
     array on all of them and on the shot: the mouth, each joint once, the tip (the two outer places moved out by
     the half breadth).
   - In flight: ONE item `shot` under the thing's id (the first piece's) for the whole flight. Its head runs over
     all the pieces live on the tick by their lengths (no leap at a joint); `angle` is the way of the piece the head
     is on; `x2,y2` the place at the tick's first moment; `from` the mouth; `flown` the way along the bent line.
   - PICKS: (a) the head's share of a tick is laid over ALL the live pieces of the thing; (b) the line is read on
     every tick on which all the thing's standing pieces are in their tell, into one array, frozen from the first
     live tick; a bolt never seen told has no list; (c) pieces the bolt has not come to stay listed on the ground
     during the flight (the marks painter said yes, 1:40 PM); (d) the tell stays n items, each with the list, so a
     painter that does not read the list still paints the whole danger.
   - LIMITS (STATED): `liveAt` and `endAt` of the one shot are the head piece's; a bolt whose maker writes no mouth
     and that the scene never saw told says the first-seen end of its piece; at the bolt's own two ends J2's maker
     lays what is left shorter than the breadth as a short capsule ACROSS the line (his word of 1:38 PM, the same
     as every straight bolt today): on that one tick `angle` is read from that shape; the ground's marks are listed
     by mark_draw_order, so the pieces of one thing come far piece first and another thing's mark can stand between.
   - J2's maker with the word itself is agent/boss-2 ab543e55 (his word, STATED); it is not in this tree, so no
     picture of the real Lure Bolt is made here.
4. THE MADE BEAM OF tests/scenes/level/mark-fronts.test.ts (3dabbe04): turned to the contract's frontStrays of
   1a9e8d12 (a beam's fan begins at its point; the live beam begins half its breadth from it). The two reds the
   lords builder met on his join 82e4c854 (1:41 PM). No line of src.

### MEASURED

- 2533cafe (before the effects painter's merge), alone on my machine: view 0.75, 1:37:34 to 1:51:07 PM, the 20
  paths of my union list: 512 files passed, 0 failed; 8,173 passed, 5 expected fail, 56 skipped. View 1.00 (one
  line laid over src/data/settings.json, committed nowhere, put back), 1:51:07 to 1:58:56 PM, tests/scenes,
  tests/no-clock.test.ts, tests/world/marks, tests/world/effects: 280 files passed, 0 failed; 3,561 passed, 5
  expected fail, 3 skipped. npm run build exit 0 (1:58:56 to 1:59:11 PM).
- 3751345a (with 6e89ab3c): tsc exit 0. View 0.75, 2:00:23 to 2:11:42 PM, tests/scenes, tests/no-clock.test.ts,
  tests/world/effects, tests/world/marks, tests/app: 369 files passed, 0 failed; 5,085 passed, 5 expected fail, 3
  skipped, 1 todo. Beside it: one mail written and files read, nothing run.
  View 1.00 and the build: view 1.00 (laid, put back), 2:12:34 to 2:23:19 PM, the same five paths: 369 files passed, 0 failed;
  5,085 passed, 5 expected fail, 3 skipped, 1 todo. npm run build exit 0 (2:23:19 to 2:23:35 PM). Alone but for files read
  and a report drafted outside the tree.
- NOT RUN: the whole npm test (the standing rule: no owner runs it before handing in). The union list was not run
  again on 3751345a: what 6e89ab3c moves outside tests/scenes, tests/world/effects and tests/app is assets-src and
  his report.
- Free disk: 1,709 MB (df -m /, 2:23 PM): under 3 GB, said; no new clone or tree; I stop under 0.5 GB.

### THE STILL (out/work/scene/aim/t54-3751345a/, git ignores it)

"Dusk Knight - the Lance striking, riding up, down, aslant up right, aslant down left, wide - main 7e5612b0
scene-t54 3751345a - 1048x1048.png" (2,426,329 B), made by src/scenes/level/dev/aim-stills.mjs (the dev page's own
door png(1), the real rules, the knight with the Lance alone, tick 10 of each ride). MEASURED by the script before
the sheet was written: every pair of the four panels differs, the least by 269,115 pixels of 270,400.
What I see: in each panel the Lance's fire runs from the knight the way he rides (up, down, up right, down left),
bright at its far tip. Under it lies a pale, faint band of the lane's breadth from the knight to the tip; in the
panel riding down it reads clearly as a pale strip under the fire from his feet on; riding up it shows at the two
sides of the fire above his head; aslant it shows beside the horse's legs and runs under the horse. One fire and
one band a panel: nothing is painted twice that I can see. FAULTS: no enemy stands in any panel (tick 10 of a
ride: 0 bodies), so "under the bodies" is shown under the knight and his horse alone; the band is faint on the
bright grass and a reader may miss it in the panels up and aslant; the knight's held lance points to the side
while the thrust goes up or down (the knight's picture, not this row).

### PICKS (MEASURED: node tools/picks.mjs, then work/PICKS.md put back)

2,650 in 570 files on 3751345a; mine (src/scenes/level, tests/scenes/level) 249 lines in 44 files. New in this
round: bolt-paths.ts and model.ts (the pieces row, (a) to (d) above), the bar's rest, the Lance's band.

### THE LEAD'S TWO QUESTIONS OF 2:14 PM ON THE CAPTURE BUILDER'S CLIP (STATED: read, nothing run, the clip not seen)

The scene has no camera: it draws state.view as the rules write it and adds the shake alone. The camera is
src/sim/rider/index.ts (the rider field builder's).
- (2) IN A RING ON THE UPRIGHT PHONE. The ring does not fit the width at the cap (1.00), so by the plan's l.176
  and that file's l.255 to l.256 the rectangle is the field camera's with no pull of the ring: his rest 0.47 down
  the WHOLE window (restOffset, l.627), the lead of l.173 kept (it goes to nothing only as the rectangle comes to
  stand on a ring: `leadY * (1 - onY)`, and onY is 0 there), the catch-up. At 1.00 the window is 26.5 L tall
  (12.23 L wide by the plan's l.137; 2556 over 1179): the lead's cap of 1.20 L is 4.5 percent of it, the lead at
  the base speed 1.00 L is 3.8 percent. So 44 is NOT the rest; it is the rest less the lead while he rides DOWN the
  screen (47 less up to 4.5), and it would be a fault only if he stood still or rode upward in that frame. The
  bare lower third is the plan's geometry: the ring's outer span is 12.8 L of 26.5 L, and under a knight at 47
  percent lie 14 L of window; standing at the ring's middle he has 6.4 L of ring and about 7.6 L (29 percent)
  of ground beyond the wall under it.
- (3) THE TOP WALL UNDER THE STRIP AND THE TRAY. The hold of l.175 (heldAtEdge, l.546) DOES count the band the
  interface covers: on the top side the wall's inner face stops camera_wall_overscan_L under the lower of the
  strip's foot and the tray's (hudFoot; R96). But it holds at a wall of the MAP alone (state.field.bounds). A
  RING's wall is held by nothing on the upright phone: with the knight more than about 1.8 L under the ring's
  middle its top wall is under the strip (12.46 L above him to the window's top, 4.24 L of strip at 16 percent,
  6.4 L to the wall). If the wall in the clip is a ring's, that is the plan as written (l.137, l.176: normal
  follow, markers for what is beyond). If it is the top wall of a walled MAP, it is a fault of the hold and I
  need the clip's level and tick to say more.
  WHAT IT COSTS TO HOLD A RING'S TOP WALL UNDER THE TRAY ON THE UPRIGHT PHONE: a hold of the up-and-down axis in
  src/sim/rider/index.ts as addendum 019's rule 2 has for the other windows (the ring's 12.8 L fit the 22.3 L
  under the strip): not the scene's, a change of the plan's camera (Brandon's word first), and the knight then
  leaves his rest place near the ring's lower wall. My pick: say it to the rider field builder as a question
  for Brandon; nothing of the scene moves.

### NOT DONE

- The whole npm test. A still of the bent Lure Bolt (J2's ab543e55 is not in my tree; the painters' halves of
  boltPath are not built: the marks painter joins the pieces in a row of his own, the effects painter has it behind
  the Greatsword's sheet).
- THE FOX'S DUST TRAIL (the lead's 1:47 PM, for the round after): not started. Cost said at 1:59 PM: about 1 hour.
- Carried: steel_blood_fade_s (HOLD until "go 30"); 041's sideways-phone sheet; the cut of a beam, a swing and a
  falcon at a map wall's inner face; weaponFired.way; the dead fuse's pop (R195); Hung Chain A6; the pennant's
  size; O1693; the lords' bolt still; the Skylord's block row; land 2's rows O1737, O1741, O1742.

### QUESTIONS, each with my pick (built on unless the lead says no)

- A damage figure on a lifted bar: later. The first picture of a hold shows two eighths: leave.
- A word that tells a told piece of a bolt that its neighbour toward the mouth is gone (the marks painter's ask
  to the lead): my pick is none; he joins always, and the share left unpainted at that one joint lies where the
  bolt's own body is drawn.


# Agent F (scene_builder): reports, newest on top

Every claim is MEASURED (run by F: the command and the number), STATED (read, not run) or UNKNOWN.
Times are Mountain Time, read from the machine clock (`TZ=America/Boise date`).

## T53: my one sha, d297c198 on main 7e5612b0 (12:55 PM MT by my clock, December 6)

The sha: **d297c198ae6c12e2779d4cb82067726e8283450e** (agent/scene-line-wall). Merged in it, each by `git merge` (no rebase, no
force; every merge commit ends with the trailer): main 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee (since 8f2011fd), the
contract builder's 1a559bc9525187d6a3c7cbbd7ebf84b1bd32a194, the effects painter's 07cdd9917888deb598a009297fe3491cb09aabc4
(over his c4e61a97, by the lead's word of 12:16 PM), the marks painter's MARKS 67 53f92b12b37a737718528bb884295e61abe4da33
(over 164e09ab and 25065972, by the lead's words of 12:10, 12:16 and 12:29 PM), the sheets builder's pack
97e6985bc9447791e22abff5673c2fee8d951f6a (the lead's 12:29 PM; with it bodies fb7aa504, knight 89f93902, floors 111bb7b3). src/data/MANIFEST.json: not moved by me.

### What it holds (a line a thing)
- Way A, the aura of a held enemy's bar (the lead's 10:23 and 10:56 AM): built; its sheet TAKEN AS BUILT (11:54 AM),
  the one dash that meets a neighbour's bar on the computer's steps 0 to 2 a NAMED LIMIT of the lead.
- The effects painter's two rows (handed in earlier, on d3af5865 and before).
- Addendum 041, the scene's half (c8a370b3 red, 8 of 10 failed; ee6dbd24 cure, 10 passed): `hiddenDangers()` on
  the view names, step by step, the danger marks whose marker shows; `setDrawnOver(rects | null)` tells the scene
  where the interface is drawn over the window. See "041" below.
- paintCut.ring (cc1eee81 red, 4 of 5 failed; e0eec44b cure): a ground mark whose grown reach passes the locked
  ring's face carries the rules' ring on its first listing and on its line's listing (beside the walls' boxes).
- The five words of a mark kept whole (da7fcdda red, 4 of 5 failed; 383f3d58 cure): sweep.beam, sweep.head,
  sweep.against.head, cone.front, ring.front, read by the contract's markFrontOf; the front in WorldItem.part with
  the keys of its word and no other.
- The data builder's row 1 (cf4d5e3c): `bar_lift_pose_steps`, `bar_lift_ease_steps` read by settingNumber; the
  typed PICK gone; one test holds the names.

### MEASURED on d297c198 (by my clock; whole runs niced, one at a time)
- tsc: `npx tsc --noEmit -p .` exit 0, on the merged tree before the commit (12:32 PM) and again after the runs (12:54 PM).
- The quick (union) list as the data stands (view 0.75), 12:32:49 to 12:46:25 PM: **506 files passed, 0 failed;
  8,095 passed, 0 failed, 8 expected fail, 56 skipped.** The list: tests/scenes, tests/no-clock.test.ts,
  tests/world/floors, tests/sim/contract, tests/world/sheets, tests/world/marks, tests/ui/programs-made.test.ts,
  tests/ui/ride-list.test.ts, tests/world/effects, tests/sim/boss/lords/neutral-marks.test.ts, tests/world/rider,
  tests/world/bodies, tests/sim/integration/box-readers.test.ts, tests/sim/enemies/elites/cards-window.test.ts,
  tests/sim/enemies/elites/cleave-window.test.ts, tests/tools/picture-helpers.test.ts,
  tests/sim/boss/role-kill.test.ts, tests/tools/parts.test.ts, tests/app/death-moment.test.ts,
  tests/sim/rider/death-moment.test.ts. Beside it: mail read and answered, the log polled; nothing else. Green.
- With the view of 1.00 laid over src/data/settings.json (`sh /tmp/lay100.sh`; committed nowhere; put back with
  `git checkout -- src/data/settings.json`, `git status --short` empty after), 12:46:25 to 12:54:09 PM:
  tests/scenes, tests/no-clock.test.ts, tests/world/marks, tests/world/effects: **276 files passed, 0 failed;
  3,513 passed, 0 failed, 8 expected fail, 3 skipped.** Beside it: one mail read; nothing else. Green.
- `npm run build`: exit 0 (12:54:09 to 12:54:24 PM); dist 942 files, 144,807,731 B; 0 outside addresses that
  could be loaded. (The build's check of the approved pictures says NOT CHECKED in a sparse clone: 172 of 172
  files of references/approved are not checked out here; the check is not weakened, it is not run by me.)
- Picks: `node tools/picks.mjs` 2,638 picks in 564 files in the whole tree (work/PICKS.md put back with
  `git checkout -- work/PICKS.md`); in my two folders 244 lines with the word in 42 files (`rg -c`).
- Free disk: 1,773 MB after the runs (2,155 MB before the sheets builder's pack was fetched by its full sha at
  12:31 PM, before the lead's disk rule of 12:32 PM reached me; no temp pack left). Under 3 GB: no new clone
  or tree; I stop under 1 GB.
- THROWN AWAY, both times named: a union run on 5c3884ff (12:12:04 to 12:24:54 PM: 499 files, 3 failed; 5
  failed tests: sweep-beam-wired 3, sheets held 1, sheets passed 1), made before the shas changed; and a union
  run on 89ff59ad begun 12:26:00 PM and killed by me at 12:31 PM to join the pack. Neither is the hand-in's.

### NOT RUN
- The whole `npm test` (by the lead's rule: no owner runs it before handing in), bots, the play proof, the gate.
- No still and no sheet was made on this head.

### NOT DONE, each with its reason
- The fifth row (the bodies builder's WorldSink row): kit/REQUESTS.md ends at R199 and holds no such row (STATED,
  read), and the contract's `picture(frame, x, y, sx, sy, rot, tint, alpha, ax?, ay?, add?, cutFoot?)` has no
  word for it. It waits on the row and the word.
- The sixth row, `steel_blood_fade_s`: HELD by the effects painter's word of 11:56 AM (his Steel death's shares are
  tuned for 18 steps; his law "lasts no longer than the death" would go red at 30). My pick stands: ONE life of
  its own for the death's burst, exported by name, read from the data, when he mails "go 30". Until then the
  typed `burst: 0.3` of standin-style.ts stands (it is also the line's flash and the chest ring: those keep it).
- 041's sheet of the phone held sideways: NOT MADE. The marker is laid by the interface ("drawn as the plan's
  entry chevron is drawn", rule 5), and nobody lays it yet: the scene names the marks, no chevron is drawn. A
  sheet of the window without the marker would show nothing the addendum asks. It is owed when the app builder
  reads `hiddenDangers()`.
- The Lance's kept band under the bodies (the lead's 12:16 PM): a row of the short round, nothing now.
- The picture of beam, swing and falcon cut at a map wall's inner face; `weaponFired.way`; the dead fuse's pop
  (R195); the older backlog rows (Hung Chain A6, pennant size, O1693, the lords' bolt still, the Skylord block
  row, land 2's O1737, O1741, O1742).

### Reds on the head that are not mine
None. The three sentences of tests/world/marks/sweep-beam-wired.test.ts that wait on the Sovereign's word
`sweep.beam` are `it.fails` in MARKS 67 (EXPECTED FAIL until the lords print the word with the widened print; the
lead's order of 12:16 PM: the word rides the short round after T53). The two reds of tests/world/sheets
(held.test.ts, passed.test.ts: `fx-keg/puff-soft` not in land 1's pack), which came with the effects painter's
1abc8480 and which I MEASURED on 5c3884ff, are cured by the sheets builder's pack 97e6985b, merged here on the
lead's word of 12:29 PM. That merge also brought the code of bodies fb7aa504, knight 89f93902 and floors 111bb7b3
that his pack stands on: measured here by the list above and by nothing more.

### 041: what is built, and rule 6 in my words
- Which marks (rule 2): an item of the kind `hazard` on the ground (never a `warning`, never a `shot`), of a
  strike that hurts (no neutral cue, none that is spent), of no family that has its own entry chevron.
- Hidden as drawn (rule 3): the share is counted on the middles of a lattice of HIDDEN_GRID by HIDDEN_GRID laid in
  the mark's own frame, over the paint AS PAINTED (in-mark.ts, inPaintedMark: the card's shape grown by
  `mark_paint_outset_L`, cut at the walls, its hole read). A place is hidden where it lies outside the rectangle
  the rules show (State.view) or under a rectangle told by `setDrawnOver`.
- When (rule 4): share at or over `hidden_hazard_marker_share` AND the true gap from the knight's place to the
  paint at or under `hidden_hazard_marker_reach_L`; both read from the data, neither typed.
- RULE 6, WHAT KEEPS IT FROM FLICKERING: NOTHING IS HELD OVER. The marker stands on the step rule 4 names and
  on no other (rule 8). What is steady is what the two halves are read on: (a) once a step, at the rules' tick
  (model.ts, tick, after decideGives), never once a picture; (b) on State.view, which no shake moves; (c) on
  places fixed to the MARK, so a window that slides over a standing mark hides one place after another and never
  one place twice; (d) on the true gap, so a steady ride away crosses the reach once. Held by the test "rule 6:
  on a steady ride away the marker comes once and goes once, and no picture between two steps moves it"
  (tests/scenes/level/hidden-mark.test.ts). A hold of some steps would want a named setting and breaks "on no
  other": none is laid.
- NAMED LIMIT: a rider who weaves across the bound crosses it as often as he weaves; nothing damps that.

### paintCut.ring: the cost, as the lead asked (STATED, read in the code; not timed)
While a ring stands locked: one hypot and one compare a ground mark a picture. One ring object and one cut object
for the whole model; nothing is made a picture. For a line that the walls cut too, a Map of at most 16 cuts
(ring and boxes together). With no locked ring: one read of state.boss a picture.
The word is on EVERY ground mark, any owner, hazard and warning alike (the marks painter's 12:10 PM: "no fewer").

### The lead's question of 11:54 AM (3): the rider's bar and facing mark under the reward card
YES, inside what the scene already hears; no new door. `state.run.overlay.kind` is in the state, and
`mountBarHidden` (model.ts) is the ONE rule of the bar and of the facing mark (addendum 036, rule 8). Today it
rests them in the death moment and under the Revive prompt, and LISTS them under a level-up hand and a chest's
panel by my PICK (mount-bar.ts l.16 to l.22: a bar that went out and came back would blink at every level). To
rest them under a chest's panel is one condition and one test. MY PICK: under the chest's panel alone; the
level-up hand as it stands. Not built: it waits on the lead's word.

### PICKS of this stretch
2,638 in 564 files in the whole tree; 244 lines in 42 files of mine. New in this stretch:
- HIDDEN_GRID = 24 (hidden-mark.ts): the fineness of the share's count; the scene's own, no number of the game.
- `hasEntryChevron`: a family that has a chevron has it on ANY step of the mark (the interface's own list,
  src/ui/edge-marker.ts eventMarks, read by a test).
- `setDrawnOver(rects | null)` takes shares of the window (as the contract's HudRect), null where not told.
- No hold in rule 6 (above).
- paintCut.ring on every ground mark (any owner, hazard and warning).
- A beam with a printed mark is a ground mark and no missile (footprint.ts isShot, as it stood; said again).
- FORMS_OF_KIND stays a PICK (the lead's standing word).

### NEEDS (what the scene cannot see or do alone)
- The top strip's drawn pieces are counted only once the app calls `setDrawnOver` each time they change; until
  then a mark under the strip is counted as seen. QUESTION: who lays the chevron? MY PICK: the app builder reads
  `hiddenDangers()` and lays it where the plan's entry chevron is laid; I build on that.
- The paint outside a locked ring's fence still counts as paint in the hidden-mark share: not accounted. MY
  PICK: leave it (a boss's ring is on screen; the cut paint lies outside the ring where no rider rides).
- A bent bolt of several hazards (the second boss roles' builder's question of 12:20 PM): the scene lists each
  piece as a shot of its own; one drawn bolt wants a word of the CONTRACT on Hazard (my pick `pieceOf`), not the
  bag. Answered to him 12:26 PM; a row of T54 if the lead gives it.

### Open QUESTIONS carried, each with my pick (named again as ordered)
- The damage figure on a lifted bar: later.
- The first picture of a hold shows two eighths: leave.
- The neighbour's bar touched by the aura's dash: NAMED LIMIT by the lead (closed).

### Slips of mine in this stretch (said plainly)
- Three mails stamped with a time I had not just read: the 9:59 AM mail stamped 10:02; the 11:27 AM mail to
  the data builder stamped 11:29, unread; the 11:38 AM mail stamped a minute after the last read.
- c8a370b3 (the red of 041) made `decideHidden` not private so that tsc held while nothing called it; the
  cure made it private again.
- My line of 12:11 PM to the lead named the three of sweep-beam-wired as waiting on the lords' builder; by the
  lead's order of 11:59 AM to him (not known to me then) the word is not printed in T53: no debt of his.


## The film of the death moment on T52's joined head, and my tests on it (9:29 AM MT by my clock, December 6)

The joined head: trial/t52 797e71729274bd59c1f731250efa93e05b2f2d06, tree 810cb2678973854ca7ef8126934790d49d2be636
(said back: `git rev-parse 797e7172^{tree}`); it holds my 193572b9 (`git merge-base --is-ancestor`). Measured on
that tree itself, checked out detached; nothing of it merged into a branch of mine, no file of another changed.

### MEASURED on 797e7172 (by my clock)
- tsc: `npx tsc --noEmit -p .` exit 0 (9:00 AM).
- tests/scenes, the data as it stands (view 0.75), alone, 8:59:36 to 9:05:45 AM: 165 files passed, 0 failed;
  861 passed, 0 failed, 3 skipped.
- tests/scenes with the view of 1.00 laid over src/data/settings.json (committed nowhere, put back), 9:22:46 to 9:28:43 AM: 165 files
  passed, 0 failed; 861 passed, 0 failed, 3 skipped. Beside this run I made the phone's sheet (one pass of
  ffmpeg and of the picture script) and looked at pictures: light work, said plainly; it stayed green.
- `npm run build`: exit 0 (9:06 AM); dist 3,785 files, 145,953,573 B; 0 outside addresses that could be loaded.
- NOT RUN: the whole `npm test`, the quick list of the other parts, bots, the play proof, the gate.
- Free disk: 2,294 MB (under 3 GB: said once; my rehearsal pictures thrown away; no new clone or tree;
  the films' own pictures, 576 MB, are kept until the film is read, then thrown away).

### How the film was made (said plainly, because it is not the machine's own clock)
- The built page of that head as a visitor gets it: dist/, `mode=live`, a fresh save, the page's own loop
  (requestAnimationFrame, src/app/game.ts `loop(t)`), the ride begun by the pointer on RIDE, the hands' first
  card taken by the pointer, the knight left standing until he dies. No door of the capture, no replay, no
  tool's step.
- THIS MACHINE DRAWS BY SOFTWARE (SwiftShader) and is far from true speed. MEASURED on the page's real clock
  (my rehearsal on a local join of 193572b9 and the apps builder's 2f1e11a8, the same code): the computer's
  window painted 3.6 pictures a second, the upright phone 2; the ride ran at about a third of its speed; a
  stalled frame paused the ride 12 times in one ride (the software-card pause, known); the death moment took
  6.4 s on the computer and 10.6 s on the phone instead of the data's 1.8 s. A film of that is no film of
  the game.
- So the stamp the page's loop is handed is not the machine's: each picture the page paints is told that one
  frame of a 60 Hz screen has gone by (the stamp of requestAnimationFrame is the only clock that loop reads),
  and each painted picture is taken from the page's own canvas (one canvas, nothing else on the page: read
  back) right after the callback that painted it. The film lays them 60 to the second: what a 60 Hz screen
  that keeps its pace shows, every picture of it painted by the page's own code. Before the knight's health
  fell to 12 the stamp ran as a 30 Hz screen's, only to shorten the wait; every kept picture is of the 60.
  No kept picture is left out (the script counts the gaps: 0 on both).
- Scripts (out/work/scene/film/, ignored, not in the repo): true-film.mjs, true-make.py.

### The files (out/work/scene/film/, none committed; each under 3,000,000 B)
- "Dusk Knight - the death moment on the built page computer true speed - T52 797e7172 - 1280w.mp4",
  1,030,219 B, sha256 8a73bd1ed417aa4a8c44fc180230cf03d3f418aa0293e0b53afe40471cb9110d; 371 pictures, 6.18 s
  (2.3 s before the end, the moment, 2 s of Defeat); the window's 1920x1080 scaled to 1280x720.
- "Dusk Knight - the death moment on the built page upright phone true speed - T52 797e7172 - 590w.mp4",
  952,154 B, sha256 465dad5bf9556debb750cbb67ae94d7fec62cb0eb602179a23dea98215adae1c; 381 pictures, 6.35 s;
  the window's 1179x2556 scaled to 590x1280.
- "Dusk Knight - the death moment step by step computer true size - T52 797e7172 - 2160x1048.png",
  1,535,037 B, sha256 f23fe5fe87043e5f29eb23dab192920798bdae8f4bab78de88e45cbdea9aa602: 24 stills, every sixth
  picture (0.1 s), from 0.3 s before the end to 2.0 s after it, the knight's place at true size.
- "Dusk Knight - the death moment step by step upright phone true size - T52 797e7172 - 2160x1128.png",
  1,880,807 B, sha256 a7b6f5f5c3cb5623ce0c4dbddb614ce20057a020f9e801b510a7bdf1265e7e53: the same of the phone.
- The sheets' proof (true-make.py, before each sheet is written): of the 23 pairs of neighbouring stills 12
  differ and 11 DO NOT on each sheet. The 11 are no fault of the sheet: they are the stretches of the film in
  which nothing in the cell moves (fault 2 below); the script names them.

### What I see (both windows the same unless said), faults included
1. THE FALL PLAYS. On the ending step the health bar under him and the gold arrow go out, no damage figure
   hangs in the air, the horse rears, the knight goes off backwards over its tail with his lance and lies on
   the ground 0.53 s after the end; the horse comes down and stands. The white standing shape of the 7:38 AM
   finding is gone.
2. FAULT, the largest: MOST OF THE MOMENT STANDS STILL. MEASURED on the whole pictures, picture by picture:
   they move for 0.53 s (32 pictures); then NOTHING on the page moves for 0.52 s; the horse drops in two
   jumps of one picture each, 1.07 s and 1.28 s after the end (computer; 1.07 and 1.28 on the phone too);
   then nothing moves for 0.55 s; then Defeat. Of 1.85 s about 1.3 s are a still picture: it reads as a
   hitch, not as a held last look. The fall's pictures are the rider painter's; the scene hands the steps
   since the end evenly (every one of the first 32 pictures differs).
3. FAULT: THE FIRST THREE PICTURES OF THE FALL ARE A FLAT WHITE SHAPE of knight and horse (0.05 s), already
   reared: the hit's white at full strength over the fall's first pictures. There is no picture between the
   riding pose and the rear: the pose jumps inside one picture, under the white.
4. FAULT: DEFEAT DOES NOT RISE. It is laid whole in one picture, 1.85 s after the end on the computer (111
   pictures) and 1.83 s on the phone (110); the field dims in that same picture; no fade, no slide, no ease.
   After it nothing on the page moves (120 pictures the same).
5. THE FIELD IS STILLED AT ONCE on the ending step and stays a still picture: the foes stop in mid stride,
   the gems hang, the Censer's smoke rings stand. One foe stands on the fallen knight's legs and is drawn
   over him through the whole moment.
6. DEFEAT ON THE COMPUTER: the panel stands right of the middle (from 27% to 97% of the width). Left of it a
   painted strip of the fallen knight shows (a quarter of the width, a seventh of the height), hard-edged,
   over the dimmed live field; the rest of that painting is under the panel. STATED: the plan gives that
   painting as the "Full background" (game-plan/SCREENS-run.md l.850). The field's own fallen knight and
   horse are under the panel. Not mine (the screens'); UNKNOWN whether it is known.
7. DEFEAT ON THE UPRIGHT PHONE: the same panel, 70% of the width and a quarter of the height, right of the
   middle, in the middle of a tall window with dimmed field above and below; its type is small for a phone;
   no painted strip is to be seen. Not mine; UNKNOWN whether it is known.
8. Seen, not judged: on the phone the knight wears a white rim for the last 0.3 s and more before the end
   (after the hit that took him to 4.5); on the computer, whose last hit before the end was older, none.
   The damage figure "5" of that hit lies on his bar on the phone's first still.
9. NOT SEEN, said so: no sound is in the film; the film holds one death each, both by a walking foe's touch
   in the first land, standing still (0:31 on the computer, 0:28 on the phone); a death by a danger mark, a
   death under a boss's bar, a death while moving and the revive prompt are not in it.

### Since the cut, on my branch (not in T52; for T53)
- WorldItem.part, the swept fan's part that hurts, copied from the rules' live shape: red 03a111e8 (4 of 7
  fail), cure f620dc184f5e7f29b8dcd3836af22fa43b9e5948 (agent/scene-line-wall). MEASURED on f620dc18, 8:51:55
  to 8:59:00 AM: `npx vitest run tests/scenes tests/no-clock.test.ts tests/sim/contract tests/world/marks`:
  302 files passed, 0 failed; 3,010 passed, 3 skipped (light reading and one fetch beside it). tsc 0. The
  view of 1.00 and the build: NOT RUN on it. No maker prints a word of the sweep on that head: held by the
  made state alone.

### NOT DONE
- Addendum 041's marker (next; red first); the Boreal Sweep's wiring (waits for the marks painter's reds);
  weaponFired.way (the weapons builder's 58eeeff4 is in the round: read after the landing); the two counts of
  the bar from the data; the dead fuse's pop.

## T52 CUT: the knight's fall's door, the numbers cut at a ride's end, the bar's cure, the patch's family (Dec 6, 2026, 8:27 AM MT by my clock)

Branch agent/scene-line-wall, sha 193572b926687b5f064959c823da58f87e30ae39 (main fe55e8f662cc799016622cd89effe24964f967b4 merged, 1fb23ca2;
the contract builder's 62420992ce1b7cccd53c4ffcb503878b03b1719c merged, by the lead's word of 8:02 AM MT).

### The four rows of this morning, a line a thing
- THE KNIGHT'S FALL ON THE PAGE (the lead's order of 7:39 AM MT; red 7528a4e1, cure 0ead460b, branch
  agent/scene-fall merged). THE FAULT: on the real page he stood as a white standing shape through the death
  moment and under Defeat. CAUSE (STATED, read): the fall's age is sink.sinceEnd, the gate's ticks since the
  end (view.ts; ruled Dec 3: "the gate counts on"); the rules do count the gate after the end when stepped,
  but the app takes no step of the rules after the end (src/app/core.ts; tests/app/death-moment.test.ts holds
  the gate unchanged), so sinceEnd never passed one tick. THE CURE, my side: one door on the scene's view,
  `setSinceEnd(steps: number | null)`: the calls of the app's loop since the ending step, 0 on that step's
  picture, counting on under Defeat and Victory; null: not told, the gate's count as before (the tools, a
  replay stepped past its end). sink.sinceEnd = the told count + the loop's share. A count under zero or
  not finite throws. No rule, hash, replay or state is touched.
  - THE TEST (tests/scenes/level/since-end.test.ts, 4 clauses; 2 new, red first): a ride of the real rules
    to its death that is stepped no more: untold, one picture of the fall at every picture of the moment
    (the red control, the fault itself); told, the count on the sink is the told one at every step and
    share, the painter's own rule (src/world/rider, fallAt, over ticksOf(death_moment_s)) gives more than
    one picture, the last the fall's own last (lying), and he lies on under Defeat; gate, world tick and log
    unmoved. By hand: a told count stands over the gate's, says nothing while the run lives, outlives a
    reset, throws where it is no count.
  - THE APP'S SIDE is the apps builder's (agent/screens-t52 b12f04f5, his head 2f1e11a8): `TakesSinceEnd`
    of src/app/world.ts, told before scene.draw at every paint. NOT RUN: his side with mine on one tree; the
    page with a fall played; the film the lead ordered (wide and upright phone, the page's own clock) is
    OWED and follows the cut.
  - rider.prev a stride off pos under a closed gate (the lead's word of 8:02 AM MT): DOES NOT BEAR on the
    fall or on any body's place. STATED (read): under a closed gate, the end included, the scene draws every
    body at share 1 (model.ts, shareOf gives STANDS_AT where gateClosed(state); the rider at l.2585 to 2604),
    so the knight is laid at pos, never between the two. Held by tests/scenes/level/stands-at-one.test.ts and
    by since-end.test.ts (`now` stands at the world's tick + STANDS_AT), both in the run below.
- THE FIELD'S NUMBERS ARE CUT ONCE THE RIDE HAS ENDED (the lead's ruling of 7:25 AM MT; red a8d8c852, cure
  1b7bd635, the bed made anew 640f3367). `numbersCut` reads state.run.end beside the overlay and Pause, every
  route alike. No line of the plan wants a number that fades under the dim (searched game-plan/ for the
  damage numbers: GAME-PLAN-settings.md l.38 says which hits get one, BALANCE-feel.md l.153 to 161 their
  floors; none speaks of a screen).
  - THE TEST (tests/scenes/level/numbers-end.test.ts, 2 clauses): three rides of the real rules to a death
    (every hit numbered by the setting's own word `all`): 3 of 3 die with numbers in the air; none is listed
    at the lethal step, at any picture of the death moment as the app counts it, or on the first picture on
    which src/ui/flow.ts runScreen says Defeat. On the demo state: every route of an end (clear, death,
    endRun, restart, leave), not ticked and ticked, and the ending step's own hits; the other marks stand.
  - A FAULT OF MY OWN FIRST WRITING, found by my own run and cured before this hand-in: its bed stood on
    replays/la1-1-death-revive.json, which is recorded anew every round; over the landed main it dies with
    no number in the air and the bed fell (run on 64a17b7d: 1 failed, the control, not the rule).
  - THE STILLS (out/work/scene/end/, ignored; `node tools/view.mjs --replay replays/la1-1-death-revive.json
    --tick 13974 --window wide [--interface off]`, the ride AS IT STOOD OVER main 06f459f6, tree a8d8c852
    before, 1b7bd635 after): with the interface the two stills are the SAME bytes (sha256 ca0cda712826...):
    on that ride the two figures lay under the Defeat panel. Without it they differ: PROVED by the script
    (out/work/scene/end/prove.py: stops where the stills do not differ) in 1,444 px inside x 759 to 832, y
    385 to 427. Sheet "Dusk Knight - the field at the first frame of Defeat before and after the numbers cut
    wide true size - main 06f459f6 - 1078x586.png", 548,787 B, sha256 bc0839e4c7c4...
    WHAT I SEE: before, two gold "14" with a dark rim stand left of a shield bearer who is struck (a spark on
    him); after, none; all else the same. On BOTH the knight, his mount and his lance are a white standing
    shape: the fault of the row above, seen here first. The lead's own case (a big gold "2" on Defeat inside
    a ring) is NOT made again: no stored ride dies in a ring.
  - PICK (model.ts, numbersCut; game-plan/GAME-PLAN-systems.md l.115): the cut begins at the ending step
    itself, the death moment included; the state carries no word of the moment.
- THE PATCH'S FAMILY (the contract builder's mail of 7:44 AM MT, the glyph's ruling; red c0cfddcd, cure
  193572b9): the scene's cast disc asks markFamilyOf(mark.kind) === `patch`, so `patch.cross` (the Hex-Cross
  Root Glyph, the elites builder's 80df9fee) is a patch from its first tick; `mark` hands the whole word on.
  tests/scenes/level/patch-cast.test.ts, one clause more, the pointed words read from DANGER_MARK_KINDS.
- THE BAR (below, as drafted before the landing): the cure, the held bodies, the three strips.

### The bar and the unmailed work of before, a line a thing
- THE BAR'S FAULT AND ITS CURE (red 5174bff1, cure 9103a7b0; src/scenes/level/model.ts, barRise). The Captain's
  raised tell stands a hair over the bar's edge (top about 1.59 L, edge about 1.53 L); a hit's recoil draws him
  under it (1.515 to 1.56 L); the rule asked his painter WITH the hit on his item, so the pose it had foreseen
  ended unforeseen and the bar fell back in ONE step. The pose is now asked with `hitAt` off his item (handed
  back as it was, try/finally): a recoil neither ends nor begins a pose. Draw only; no step of the rules moved.
  - MEASURED before (BAR_SAY=1 npx vitest run tests/scenes/level/bar-eases.test.ts -t "a measure", the four
    stored rides, wide, view 0.75): 35 lifted tells of the Captain, 22 fell 10 to 16 px in one step.
  - MEASURED after (the same command): 35 lifted tells, each whole for its 26 steps, 0 one-step falls. One
    artefact stays: tick 8199 of la1-1-all, the ease begins on the step he dies.
  - THE RED TEST (tests/scenes/level/bar-eases.test.ts): two stored rides of land 1 EACH TO ITS END
    (la1-1-none-seed-0, la1-1-all-seed-0); red before the cure at ticks 8587 and 6181; the second ride bites
    only where a hit landed inside a pose of the count or more, and says so of itself.
  - EVERY BODY WHOSE BAR LIFTS (35835521): the clause follows every body of a form with health that the list
    lays a small bar over, whatever its form. MEASURED on the two rides: the bodies met are the Captain (named
    elite) and the land's elites (boar raider, gargoyle hound), 12 bodies. NOT MET on a ride: a giant or a boss
    with a small bar (in a fight the bar at the top shows them; land 1's first level has none outside one).
- HELD BODIES MET ON REAL RIDES (the lead's order of 4:58 AM MT). MEASURED (the same measure): 295 held steps
  of elites on the four rides, 8 holds; 6 lifted: gargoyle hounds 23 steps (29.3, 20.7, 15.3, 20.7 px), boar
  raiders 23 steps (29.4 px) and 60 steps (31.7 px); the Captain's two holds of 60 steps are not lifted (the
  measure: drawn up to his bar's rest in 0 of their steps; not looked at in a picture).
- THE THREE STRIPS (out/work/scene/bar/, ignored; made by tests/scenes/level/dev/bar-strip.py (a0dc8293; moved out of src by d96e7316) from the
  frames `node tools/view.mjs --replay replays/la1-1-all-seed-0.json --tick <t> --clock world --window wide
  --clip <s> --keep-frames --no-still` keeps; tree 9103a7b0 over main 06f459f6; the lift under each cell READ
  FROM THE DRAWN PICTURE; the lead of a picture over the measure's step proved by the ground's shift):
  1. "... la1_ironclad_captain Heavy Cleave tell lifted and eased wide true size - main 06f459f6 - 2264x1039.png",
     2,834,554 B, sha256 866e2fd648a6...; ticks 5814 to 5851, 38 cells, the bar read in 38; lifted in 26
     pictures (5820 to 5845); most lift 16 px; most change in one step 3 px; 5 hits inside the strip; the
     picture's lift within 0.98 px of the measure's in every cell.
     WHAT I SEE: he raises the blade and holds it; the bar climbs 2, 4, 6, 8, 10, 11, 14, 15 px, stands at 15
     to 16 px clear over the blade's tip, and comes down 14, 14, 13, 11, 9, 7, 5, 4, 2, 0. Three cells run he
     is white from a hit twice (5822 to 5824, 5843 to 5845): the bar goes on easing through both. The strike
     begins with the bar back at its rest. Faults: none of the bar's; an arena line (pink) crosses the top of
     the first row's cells behind the bar.
  2. "... la1_ironclad_captain Shield-Wall Rally strike at its rest wide true size - main 06f459f6 - 2278x685.png",
     1,427,787 B, sha256 e150b70cae5c...; ticks 5625 to 5642, 18 cells; the measure says his pose reaches the
     bar's rest in 6 steps (5631 to 5636); lifted in 0 pictures (a pixel of rounding, -1 px in 5 cells).
     WHAT I SEE: he swings the blade up over his head for six steps; the blade's tip touches the bar's lower
     left end in about three cells; the bar does not move. As ruled (a short pose: no lift).
  3. "... la1_boar_raider no card held no act lifted and eased wide true size - main 06f459f6 - 1788x939.png",
     2,373,984 B, sha256 3d04ea296dcf...; ticks 28480 to 28514, 35 cells, the bar read in 35; held 23 steps
     (28486 to 28508); lifted in 22 pictures; most lift 30 px; most change in one step 8 px.
     WHAT I SEE: the ice of a Freeze stands over him, its tallest shard up to where the bar rests; the bar
     climbs over the ice 8, 10, 15, 19, 22, 25, 29 px, stands, and comes down 25, 22, 18, 14, 10, 8, 4, 0.
     So the held lift IS over the ice (my guess of before, now seen). FAULTS SEEN, both small:
     (i) THE FIRST PICTURE OF A HOLD SHOWS TWO EIGHTHS AT ONCE (0 then 8 px, where an eighth is 3.7 px): a
         hold is not foreseen and the page draws the step's end. Twice an eighth is inside what the test
         allows; a card's long pose, foreseen, begins with one eighth (strip 1).
     (ii) A DAMAGE FIGURE LIES ON THE LIFTED BAR (the "34" over cells 28493 to 28507): a figure starts at the
         bar's top AT ITS REST, so it starts on a lifted bar and hides part of its fill until the bar is down.
     Also seen and no fault of the rule: the bar at its rest stands about 45 px over him while he recoils
     (his hit keys are 1.14 to 1.25 L tall, his walk's tallest key 1.45 L; the rest is over the walk, as
     ruled Dec 6, 12:57 AM MT), and a regular raider walks between him and his bar in the first cells.
  PROVED by the script before each strip was written (MEASURED, its own stops): --lifted: the bar is off its
  first cell's row in some picture and never moves more in a step than twice an eighth of its most lift and
  a pixel; --rests: on that row in every picture while the measure says his pose reaches the rest in some.
- UNMAILED T52 WORK OF BEFORE, all on this sha:
  - THE RUNE STONES' TWO LINES (red bdd3d3a2, cure 36bb64e9; the effects painter's ask of 2:47 AM MT): a
    bounce's ring of the look `stoneBounce` on the kind `ring` (NOT in RING_LOOKS: a list another part's test
    holds equal), and a flown circle's way and step. The stone's new way is not at hand: angle 0.
  - WeaponShape.show (red 742a2d06, cure aeb46d21): a show that says so is a show of the scene whatever its
    ticks; a shape that does not say it is read by its ticks as before.
  - Hazard.flown (red 372b7eb3, cure b5e1d225): read as T51 words it, the way to the FIRST end of the tick's
    piece, the head the picture's share more.
  - T52's measure of a warning hidden at the step it hurts and its sheet's tools (96e2e51e, b461cb83,
    6406dc3a, 507e231d, 645a15e1): tests/scenes/level/warning-seen.test.ts (a measure, WARNING_SAY), dev
    scripts; nothing built of the edge marker (B waits for addendum 041).
  - The bar's dev tools (c9a028f5, a0dc8293).

### MEASURED on 193572b926687b5f064959c823da58f87e30ae39 (by my clock; each run alone, niced, nothing beside it but a draft of this file written in /tmp)
- tsc: `npx tsc --noEmit -p .` exit 0 (8:27 AM).
- My own tests and the quick list, the data as it stands (view 0.75), 8:09:08 to 8:20:34 AM: `npx vitest run
  tests/scenes tests/no-clock.test.ts tests/world/floors tests/sim/contract tests/world/sheets tests/world/marks
  tests/ui/programs-made.test.ts tests/ui/ride-list.test.ts tests/world/effects
  tests/sim/boss/lords/neutral-marks.test.ts tests/world/rider tests/world/bodies
  tests/sim/integration/box-readers.test.ts tests/sim/enemies/elites/cards-window.test.ts
  tests/sim/enemies/elites/cleave-window.test.ts tests/tools/picture-helpers.test.ts tests/sim/boss/role-kill.test.ts
  tests/tools/parts.test.ts tests/app/death-moment.test.ts tests/sim/rider/death-moment.test.ts`: 471 files
  passed, 0 failed; 7,378 tests passed, 0 failed, 56 skipped, 3 expected fail; 683.66 s.
- tests/scenes with the view of 1.00 laid over src/data/settings.json (committed nowhere, put back), 8:21:03
  to 8:26:33 AM: 165 files passed, 0 failed; 861 passed, 3 skipped; 328.47 s.
- `npm run build`: exit 0 (8:27 AM); dist 3,785 files, 145,592,954 B; 0 paths not relative, 0 outside
  addresses that could be loaded.
- Runs before it, thrown away or of an older sha: 0ead460b (the door alone over main, agent/scene-fall) 7:43:17
  to 7:53:48, 400 files, 6,861 passed, 0 failed, 53 skipped; 64a17b7d 7:54:31 to 8:05:52, 1 failed (the bed of
  numbers-end, cured by 640f3367; I deleted old stills of out/work/scene beside that run); the run begun
  7:39:51 on 1fb23ca2 was killed at 7:40:40 for the lead's new order.
- Free disk: 3,286 MB (it was 1,988 MB at 7:54 AM; 1.3 GB of my own old proof stills of landed rounds under
  out/work/scene/ thrown away, the lead's rule of 3:36 AM MT).
- src/data/MANIFEST.json: not moved by me (main's own, by the merge). No rule is touched: no ride's hash
  moves, no stored or judged ride is made anew for this head.
- NOT RUN: the whole `npm test` (the lead's rule), `npm run bots`, the play proof, the page check, the gate;
  the apps builder's side on one tree with mine; the film.

### PICKS
214 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, counted, work/PICKS.md put back);
213 before this morning. New: numbersCut's (the cut begins at the ending step, the death moment included;
game-plan/GAME-PLAN-systems.md l.115). The two counts of the bar stay PICKS in kinds.ts until the data
builder's rows are on main (addendum 039: read from the data from that row on).

### NOT DONE
- THE FILM of the death moment on the built page (wide and the upright phone, the page's own clock): owed,
  follows the cut (it needs the apps builder's head on one tree with mine).
- B (the edge marker of addendum 041): not built; its two settings are not on main (the data builder's
  eacd2e13); red first; with it the stick and buttons at a phone's foot in the masks and the boss's bar.
- THE BOREAL SWEEP'S STRIKE as a ground mark (the lead's row of 7:54 AM MT, T53 unless green): not begun; the
  marks painter writes the red and the picture first.
- The dead fuse's pop (two `burst` items, `dead_fuse` under the bodies' feet, `dead_fuse_smoke` over them):
  one row of mine once the effects painter's child sha is on main.
- The two counts of the bar (20 and 8) are still PICKS in kinds.ts: read from the data the rev the data
  builder lands `bar_lift_pose_steps` and `bar_lift_ease_steps`.
- WorldItem.part (the copy) and weaponFired.way (the stone's new way): on this head by the contract's merge,
  NOT READ yet by the scene (way: after the weapons builder's sha). The Skylord's bag: no contract word, as ruled.
- The two small faults of strip 3 are not cured (questions below).
- The whole `npm test`: NOT RUN (the lead's rule: no owner runs it before handing in).

### QUESTIONS, each with my pick
1. A damage figure on a lifted bar (strip 3, ii). MY PICK: the figure starts over the bar where the bar
   stands on the step of the hit (the lift added to its start, kept with the figure), a row of T52 after B;
   not built now.
2. The first picture of a hold shows two eighths (strip 3, i). MY PICK: leave it (4 px more in one picture
   of a frozen body, inside the ruling's "never in one step" as the test words it: twice an eighth).

## T52'S ROW, FIRST: THE MEASURE WITH THE STRIP'S DRAWN PIECES COUNTED, IN THE FOUR WINDOWS; written Dec 6, 2026, 5:59 AM MT by my clock (`TZ=America/Boise date`, read before this line)

Order: the lead's mail of 5:45 AM ("the same measure in the three other windows with the strip's DRAWN pieces counted, so the setting is ruled on four windows and not on the computer's 34 %"). On agent/scene-line-wall 645a15e180cb76c33116480432aee25ef5db8af0: `src/scenes/level/dev/hud-mask.py` (new), `tests/scenes/level/warning-seen.test.ts` (reads the masks when written out). No code of the game.

- THE MASKS (MEASURED, `python3 src/scenes/level/dev/hud-mask.py --ride la1-1-none-seed-0 --steps 6816:wave,20000:giant`): the game's own stills of the four windows (tools/view.mjs --window all, the interface on against off, alpha 1, the build of this tree over main 06f459f6), a pixel that differs is under a drawn piece; two masks a window: a WAVE (step 6816, the screen hud_wave) and WITH A GIANT'S BAR STANDING (step 20000, boss_bar / bar_giant). Under a drawn piece, of the whole window: wide 8.09% / 10.37%; ipad 8.36% / 10.96%; phoneUpright 5.70% / 9.17%; phoneSideways 7.95% / 10.99%. Of the strip's depth: wide 35.3% / 47.5%; ipad 35.4% / 48.0%; phoneUpright 26.0% / 41.7%; phoneSideways 28.7% / 41.6%. SEEN (the masks laid as pictures): the top bar, the level and health plate, the twelve slots, the clock, the two counters and the pause at the right; with a giant, his bar and name plate under the clock; nothing at the foot (the stills carry no stick).
- THE MEASURE (MEASURED, `WARNING_SAY=1 npx vitest run tests/scenes/level/warning-seen.test.ts`, 5:55:11 to 5:58:42 AM, 209.51 s, 3 passed; the same 30,720 beds, 12,246 begun and hurt). HIDDEN AS DRAWN = outside the window + inside it under a drawn piece (wherever the piece stands), of the painted mark at the first step it hurts. Cells of 4 px; the grid 40 x 40.
- The knight STANDS: 0% in every window, view and mask.
- ANY WARNING, the knight moving, cases hidden by half or more / all cases, at 0.75, 0.80, 1.00. In a wave: wide 134/710, 127/767, 84/858; ipad 120/759, 98/812, 45/877; phoneUpright 172/765, 176/809, 120/912; phoneSideways 95/528, 105/593, 113/803. With a giant's bar: wide 161, 168, 142; ipad 158, 143, 100; phoneUpright 211, 215, 146; phoneSideways 161, 184, 216. Cards with such a case: 9 to 19 of 20 to 23 in a wave, 16 to 23 with the bar. The most of one mark under a piece: 36% to 85% in a wave, 73% to 100% with the bar.
- A WARNING WITHIN HIS RIDE WHILE IT HURTS, worst hidden as drawn, at 0.75 / 0.80 / 1.00. In a wave: wide 50 / 52 / 41%; ipad 48 / 46 / 28%; phoneUpright 50 / 52 / 43%; phoneSideways 37 / 52 / 48%: EVERY ONE OF THESE WORSTS IS OUTSIDE THE WINDOW (Chain-Snare Orbit mostly), with nothing of it under a piece; the most under a piece within his ride is 8 to 11% wide, 9 to 10% ipad, 7 to 22% phoneUpright, 10 to 16% phoneSideways. With a giant's bar: the same but the sideways phone, 67 / 63 / 67% (Acid Stampede, he rides across, all of it under the giant's bar).
- HOW OFTEN A SHARE WOULD FIRE WITHIN HIS RIDE (cases at or over a quarter, a third, a half / all, at 0.75 | 0.80 | 1.00). In a wave: wide 7, 2, 1 / 69 | 11, 9, 2 / 89 | 6, 4, 0 / 101; ipad 10, 5, 0 / 85 | 5, 5, 0 / 86 | 1, 0, 0 / 105; phoneUpright 21, 11, 4 / 86 | 16, 16, 4 / 94 | 10, 8, 0 / 104; phoneSideways 13, 5, 0 / 60 | 8, 2, 2 / 67 | 10, 5, 0 / 95. With a giant's bar: wide 20, 14, 1 | 25, 22, 2 | 13, 5, 0; ipad 23, 13, 0 | 16, 5, 0 | 6, 0, 0; phoneUpright 25, 11, 4 | 21, 16, 4 | 11, 8, 0; phoneSideways 24, 21, 12 | 23, 18, 15 | 30, 19, 9.
- MET ON THE STORED RIDES (wide): of 73 hurting marks, hidden as drawn by half or more: 0 in a wave's strip, 1 with the giant's bar mask (the hound's Crossing Pair, 5.06 L from him; with the step's own still it was 16.6%).
- THE EARLIER FIGURES STAND CORRECTED: the sheet's "1.4%" and "16.6%" are of each step's own still (pixel for pixel); the masks' cells give 17% for that Heavy Cleave only under the GIANT mask (no giant stood at step 6816): the two masks are two states of the strip, and a mark is under the one that stands.
- WHAT IT SAYS FOR THE SETTING: at a half, the marker fires for a warning within his ride in 0 to 4 of 60 to 105 cases in a wave (and those are outside the window, not under the strip); nearly all its firings (45 to 216 a window and view) are warnings he has ridden away from. MY PICK for the ruling: the share a THIRD (it fires 0 to 16 times within his ride in a wave, 0 to 22 with the bar), and the marker only for a mark whose paint lies within a named reach of him; else at a half it is a mark for what cannot hurt him. Both are settings; both PICKS until ruled.
- NOT MEASURED: a stick or buttons at a phone's foot (the stills carry none); the boss's bar (only a giant's); a larger text size (the first of textScales alone); the worst shape of a card is chosen by outside + the strip's depth, not by outside + pieces; bosses' cards, crowd elites, a knight faster than his ride, as before.

## T52'S ROW: HOW MUCH OF AN ELITE'S WARNING CAN BE HIDDEN WHEN IT BEGINS TO HURT, AND ONE SHEET OF TWO OFFERS (nothing built); written Dec 6, 2026, 5:40 AM MT by my clock (`TZ=America/Boise date`, read before this line)

Order: the lead's mail of 3:48 AM. On agent/scene-line-wall 6406dc3ae73dadffacdb706306c27dd7e88880e5 (over b5e1d225; holds main 06f459f6): `tests/scenes/level/warning-seen.test.ts` (the measure; a plain run is 1 passed, 2 skipped) and `src/scenes/level/dev/warning-sheet.py` (the sheet). No code of the game changed.

### (a) The measure, by the rules

- MEASURED, `WARNING_SAY=1 npx vitest run tests/scenes/level/warning-seen.test.ts` (5:23:55 to 5:25:36 AM, 100.75 s; out/work/scene/t52/warning-seen.json): the elites' own bed (tests/sim/enemies/elites/bed.ts, every card of PLAYS), the real rider and his real camera, in the four windows of config/showcase.json (windowView: wide 24.00 x 13.50 L, strip 2.59 L; ipad 20.78 x 15.59, 3.21; phoneUpright 12.23 x 26.50, 5.96; phoneSideways 26.50 x 12.23, 2.94), at the views 0.75 (the data's start), 0.80 and 1.00. The elite on four sides of the knight at five shares of the card's own When distance; the knight STANDS, rides AWAY, TURNS away, or rides ACROSS. 30,720 beds asked; in 12,246 the card began by the rules and hurt. Read at the first live step of each hurting shape: the share of the PAINTED mark (the shape grown by mark_paint_outset_L, a 40 x 40 grid) outside the window, and the share inside it but within the strip's depth (hudTop of the view times the zoom, the rules' own word).
- PICK: 0.80 is no row of field_zoom_start_choices (0.67, 0.75, 0.83, 1.00); it is laid as ordered, by a made data whose start it is. To undo: the list VIEWS of the test.
- THE KNIGHT STANDS: 0% hidden, every card, every window, every view (3,053 cases). The rule that lets a card begin only with every hurting shape whole in the window under the strip (src/sim/enemies/elites/play.ts, inFull) holds. Everything below comes from the camera moving in the 51 to 84 steps between the card's beginning and its first hurt.
- THE KNIGHT MOVES, worst case, ANY warning: 100% hidden in all four windows at all three views (e.g. Chain-Collar Lash of the Houndmaster, the elite above him, he rides away, 51 steps; the body 100% too). Of 20 to 23 cards that begin, 9 to 16 can be wholly hidden and 16 to 23 at least half. A wholly hidden one lies 2.8 to 8.2 L from him (1,025 cases); it is within his ride while it hurts in ONE place alone, the sideways phone at 0.75 (Acid Stampede and Obsidian Lance-Charge, 2.8 L from him, hurting 35 and 36 steps, all of it in the strip's depth).
- THE KNIGHT MOVES, a warning WITHIN HIS RIDE WHILE IT HURTS (the paint no farther than his radius, the paint's outset and its live steps times his stride): wide 62% / 52% / 57% at 0.75 / 0.80 / 1.00; ipad 48% / 46% / 54%; phoneUpright 52% / 52% / 43%; phoneSideways 100% / 97% / 67% (Acid Stampede and Obsidian Lance-Charge, the elite beside him, he rides across: all of it in the strip's depth, none outside). Seven cards: Acid Stampede, Cardinal Bastion March, Chain-Snare Orbit, Heavy Cleave, Judgement Halberd-Cross, Obsidian Lance-Charge, Twin-Blade Rush. Outside the window (not the strip) the worst of these is 52% (wide 0.80, Chain-Snare Orbit, the elite below him).
- MET ON THE STORED RIDES AS RECORDED (MEASURED, the same command, 5:30:52 to 5:32:45 AM, 113.48 s; warning-met.json; the five files of replays/, all of land 1 in the window wide): 138 marks of an elite, a named elite or a boss began; 65 are the Captain's Shield-Wall Rally (ENEMIES-elites.md l.44: zero damage, no danger mark) and are set aside. Of the 73 hurting: 15 with some paint hidden, 1 wholly (an elite hound's Crossing Pair, 5.06 L from him, view 1.00), none other over 24%. The nearest: Heavy Cleave, 19% in the strip's depth with the knight 0.65 L from the paint (la1-1-none-seed-0, step 6816, view 0.794). The boss's nine marks: 0%.
- WHAT "UNDER THE STRIP" IS IN THE PICTURE (MEASURED by the sheet's script, the game's stills with the interface against without): in the window wide 34.3% and 35.5% of the strip's depth is a drawn piece, the rest open ground. The Heavy Cleave above: 20.3% of its painted px in the strip's depth, 1.4% under a drawn piece (the clock). The hound's mark: 100% in the depth, 16.6% under a piece; his body 194 of 3,709 px.
- NOT MEASURED: the bosses' cards in the bed (their camera is the ring's); the crowd's elite forms in the bed (their guard is the body's box alone: src/sim/enemies/index.ts underHud); a knight faster than his ride (dash, haste); the strip's drawn pieces in the iPad and the phones (no stored ride of replays/ is of those windows; judged/ holds phone rides, not read here); a ride at 0.75 from its start (the stored rides widen from 0.78).

### (b) The sheet

- `Dusk Knight - T52 an elites warning under the top strip as drawn and two offers nothing built - main 06f459f6 scene b461cb83 - 2000x1226.png` (1,143,721 B, sha256 889d012a4533de0a2a62f6b7158dd5f30d38e24b0770d9313bcef84f5fd75fb4), out/work/scene/t52/, by `python3 src/scenes/level/dev/warning-sheet.py --main 06f459f6 --scene b461cb83`. Two real cases of the stored rides (the two above), each three panels at true size (640 x 420 px of the window's top): as it stands; OFFER A, the interface's pieces at 0.35 of their strength over the painted mark (plain + 0.35 x (with - plain), soft edge 10 px: exactly a piece drawn at that share); OFFER B, the kit's attack-entry chevron form (the composed marker's backing and guide arrow, src/ui/edge-marker.ts l.163) on the HUD-safe border under the strip (edge_marker_inset_below_top_hud_L, read from the data), at the middle of the covered part, in the drawn mark's own colour.
- The stills are the game's own, alpha 1 (tools/view.mjs: gamePng), of the build of this branch's tree b461cb83, which holds main 06f459f6 and my unlanded revs since 8539ed56.
- MEASURED BY THE SCRIPT before the sheet is written (each a stop): the mark has pixels in the window; some are covered by the interface as DRAWN (with against plain); the panels differ pair by pair (case 1: stands|A 6,732 px, stands|B 3,132, A|B 9,864; case 2: 7,780, 3,133, 10,913); offer A read back from its drawn panel stands at 0.35 over the mark.
- SEEN, case 1 (Heavy Cleave): as it stands the cone's rim runs under the clock 01:51 and is hidden for the width of two digits; the rest of the cone, the Captain and the knight's side of it are plain. A: the clock is pale and the rim reads through it; the clock is still readable. B: a dark plate with a salmon arrow stands inside the cone, 0.3 L under the strip's depth, pointing up; it covers a piece of the cone's floor and tells nothing the visible cone does not.
- SEEN, case 2 (the hound): as it stands the hound and his small red mark sit under the clock 06:19, the mark's upper half behind the digits; THE KIT'S GOLD ELITE ARROW ALREADY STANDS under him (the optional arrow of offscreen_arrows). A: the mark and the hound read through the pale clock. B: the chevron stands under the gold arrow, over a damage number: two marks for one thing. FAULTS OF THE SHEET: both offers are cut in, not drawn by the game; B's chevron is not the kit's pulse and its place is the script's reading of the HUD-safe border; no iPad and no phone case; 0.35 and 10 px are the sheet's own figures.

### What each costs, and my pick

- OFFER A costs: the strip (the apps builder's) reads the hurting marks' paint in the window every frame and draws each piece over one at a lower strength: one new setting (the strength), an ease so it does not flicker, a word for Reduce Motion. The health and the level read worse at the moment a blow comes. It cures NOTHING outside the window. On the wide window it buys little (1.4% and 16.6% of a mark's px in the two real cases).
- OFFER B costs: the list of BALANCE-feel.md l.127 widens (today: lanes of bosses, lords and events) to the hurting warning of an elite hidden by more than a share: a ruling and one new setting (the share). src/ui/edge-marker.ts entryChevrons reads it (the kit's and the apps builder's). More marks on the border (the ring's 43 chevrons were ruled clutter): one a hazard at most. It must take the place of the elite's gold arrow where both would stand. It says WHERE, never the shape.
- MY PICK: B, cut to what the measure shows: only for a mark hidden by half or more of its paint (outside or in the strip's depth), one a hazard, in the gold arrow's place. Why: it is the one offer that serves a warning outside the window as well as under the strip; it is the plan's own always-on family, already built; and the part of a warning that is hidden is the part farthest from the knight (he stands in the window's middle), so where it lies is what he needs. A is my second, for the iPad and the phones alone, if the lead's look finds a plate hiding a shape there: NOT MEASURED there.
- A THIRD WAY, not asked, said once: every hidden case is the camera moving after the card began. The rules' guard at the beginning could ask a margin (the strip's depth and the knight's ride for the card's steps): that is the elites builder's and a change of when cards begin; not measured.

## THE BAR'S EASED LIFT (the lead's ruling of 4:21 AM MT, Dec 6), handed in 4:52 AM MT by my clock

ONE sha: 1d9475c109ed3e36a1cf37237fbf2b5d72db4df2 on agent/scene-line-wall, a child of the T51 hand-in 8539ed56 (which holds main 06f459f6 and the contract's c0122670 by merges). Between the two: the Pyre Nova ring (red 87cd53e2, cure e30760d4), then the bar (red 1ebdce45, cure 1d9475c1). Draw only: no file of the rules, the data or the contract moved.

WHAT IT HOLDS
- (a) NO LIFT for a pose under the ruling's count (20 steps): the bar keeps its place and is drawn over the weapon.
- (b) A pose of the count or more: the bar rises an eighth a step from the pose's first step, stands its gap over him as drawn in the middle, and comes down an eighth a step to the pose's last; at its rest on the step before and the step after.
- A HOLD of the rules (Enemy.stunUntil: a stun, a Freeze) is a pose of its own, from the first tick the scene saw it (bodies.ts, heldSinceOf: new) to the rules' own end; the same count, the same ease.
- Nothing kept from picture to picture: SceneModel.barRise asks the body's painter, with his own item, at the whole steps about the picture's moment, within the state of his card. The hold's first tick is the one memory, written in tick() like the Freeze's.
- kinds.ts: BAR_LIFT_POSE_STEPS, BAR_LIFT_EASE_STEPS (the ruling's two counts, once each). bar-clip.mjs's other way (barHeldDev) is left as it was.
- THE PYRE NOVA RING (the effects painter's ask of 2:18 AM): the weapon's shape of kind `ring` of pyre_nova is an item of kind `shape`, look `pyre_nova`, listed right after the floor's own rings and before the first hazard's fill: under every mark, every body and the knight. Test: tests/scenes/level/pyre-ring-ground.test.ts.

MEASURED (each alone on this machine, niced; I wrote this report's draft in /tmp beside the first, nothing of the tree)
- `npx tsc --noEmit -p .`: 0.
- As the data stands (0.75), tests/scenes whole and the quick list in one run, 4:36:10 to 4:46:15: 387 files passed, 6,570 tests passed, 0 failed, 3 expected fail, 53 skipped, 602.63 s. Log out/work/scene/cap/bar-ease-075.log.
- With field_zoom_start 1.00 laid over src/data/settings.json (committed nowhere, put back, `git status` clean after), tests/scenes whole, 4:46:23 to 4:51:03: 161 files, 849 passed, 0 failed, 277.71 s.
- `npm run build`: 0; dist 3,734 files, 140,020,471 B, 0 paths not relative, 0 outside addresses that could be loaded.
- RED FIRST, on 1ebdce45 (`npx vitest run tests/scenes/level/bar-eases.test.ts`): 2 failed of 2: "a raise of one step under the count, tick 88: the bar keeps its place: expected 2.0216 to be close to 1.7215"; "ironclad_captain, tick 5563: a pose of 6 steps moved the bar: expected 0.2436 to be less than 1e-9". Green on 1d9475c1.
- THE HOLD'S ROW BITES: with the hold's share set to 0 in the working tree (not committed), the demo test failed "a hold of the count, step 1 of the raise: expected 0 to be greater than 0.0997"; put back.
- ON THE STORED RIDE la1-1-none-seed-0 (BAR_SAY=1, bar-over-body.test.ts, on the cure): the Captain (body 292), 5,075 steps read: off its rest on 141 steps, the most 15.6 px (before the cure: 290 steps, 51.9 px); in his short poses his weapon stands up to 42.5 px over the bar's lower edge, the bar drawn over it. In his first 1,021 steps (bar-eases.test.ts): 3 whole poses at the bar's rest, 2 of them short and unmoved, 1 whole spell off the rest, 26 steps long.
- PICKS of my folders: 211 (`node tools/picks.mjs`, then `git checkout -- work/PICKS.md`); 207 at the T51 hand-in.
- Free disk: 3,467 MB.

NOT RUN / NOT DONE
- The whole `npm test`: NOT RUN (the lead's word of 3:36 AM). The page measure: NOT RUN.
- No clip of the eased bar was made: what it looks like in motion is UNKNOWN until one is.
- The cost of a picture: NOT MEASURED. STATED: a body drawn clear under its bar is asked once a picture as before; one drawn up to it is asked at most 41 times (the count of steps on either side), a held one at most 82.
- A HELD BODY ON A REAL RIDE: not seen. On the ride as stored the Boar Raider (body 672) was read for 60 steps, none of them held, his bar at its rest in all. The hold's lift is held by the demo state's test alone. My line in the T51 hand-in that he was lifted 31.7 px "while frozen" I cannot show again on this ride: read it as UNKNOWN.
- A raise that runs across two states of a card (a raised tell into a raised strike) is two poses, each counted alone: STATED from the code, not met on the ride.
- Still owed, in the order of 3:15 AM: the Rune Stones' two lines, WeaponShape.show, Hazard.mouth and flown; then WorldItem.part (the contract's c58e5595) and the T52 row of 3:48 AM (the measure and the one sheet).

PICKS IN THIS REV
1. "A pose" is the steps he is drawn up to the bar's rest in, one after another, within ONE state of his card (model.ts, barRise).
2. The ease lies INSIDE the pose: the bar is at its rest on the step before he rises and the step after he comes down, so no bar moves in the first steps of a strike; it lies on the weapon for part of the pose's first and last 8 steps.
3. A pose longer than 20 steps is asked 20 steps on either side and no farther; a taller key coming into that reach raises the bar by an eighth a step at the most.
4. The two counts are named in kinds.ts, not read from the data: I may not write src/data. ASKED: two settings (my pick of names: `bar_lift_pose_steps`, `bar_lift_ease_steps`).
5. Pyre Nova: the ring lies over the Level Up ring and a line's splash, is not of the capped ground layer, and the fusion's ring is not moved.

## T51 HAND-IN: rev 3 over main 06f459f6 and the contract's c0122670; the numbers cut under a screen; the bar's clip both ways (Dec 6, 2026, 4:16 AM MT by my clock)

Branch `agent/scene-line-wall`, HEAD `8539ed56f590dc9f90780f55663b13df029569a7`. It holds main 06f459f606e86668a4520d2e1f8d8023a53359e4 by the merge 247ffdac and the contract's T51 head c01226708c6fbcbedde59e87f0283aa4197ed1d3 by the merge 3e78fa30 (the lead's mails of 3:29 and 3:48 AM). MANIFEST moved by the merge of main alone, not by me.

### What it holds over rev 3 (faab4bd0, held for T51 at 3:15 AM)

1. THE MEASURING ASKS KEEP NO MEMORY (the lead's 3:15 AM, point 3), f4056d2d: `tests/scenes/level/measure-no-memory.test.ts`. One stored ride drawn twice, first with every measuring ask of a body's painter refused, then with every one passed on; the two draw lists are equal step for step. GREEN. MEASURED before the merge (`MEASURE_SAY=1 npx vitest run tests/scenes/level/measure-no-memory.test.ts`, alone, 3:17 to 3:20 AM, 160 s): 41,825 steps, 6,302,215 parts laid in each drawing, 70,425 bars, 29,200 measuring asks; looks asked of: boar raider (elite), gargoyle hound (elite), giant boar raider, ironclad captain (named elite), siege breaker ogre (boss); 10 looks painted. Its limit is a named 900,000 ms. After the merge the ride is the one stored anew on the T50 trial (41,833 steps) and the test is green in the whole of tests/scenes below.
2. THE BAR'S CLIP, BOTH WAYS (the lead's 3:15 AM, point 2), 8c30fcdf: `src/scenes/level/dev/bar-clip.mjs`, the dev page's doors `barClipTo`, `barClipStep`, `barClipFollow`, `barHeld`, and the model's switch `barHeldDev` (false as made, held by a line of bar-over-body.test.ts; no setting, no flag of the game). The clips are below. None is committed.
3. THE FIELD'S NUMBERS ARE CUT AT THE STEP A SCREEN OPENS THAT HALTS THE FIELD (the lead's 3:02 AM, row 2). THE ROW STANDS: red 035b6c53, cure 8b4bb851.
   - RED, MEASURED on the stored ride of land 1 as stored (`NUMBERS_SAY=1 npx vitest run tests/scenes/level/numbers-cut.test.ts` on 035b6c53): a number of the field was listed on 261 of 483 steps under the Level Up hand (the first at step 7,310), 98 of 126 under a chest's reveal, 11 of 63 under its evolve or fuse choice, 41 of 126 under its summary. The hand opened over standing numbers 12 times, the chest 5 times.
   - CURE (`numbersCut` in model.ts): while `state.run.overlay` or `state.run.pause` stands, the numbers are dropped in tick() (those of the steps before and of the opening step's own hits) and none is listed in list() (a state the scene was not ticked with too). Every other mark runs its length as before; nothing comes back when the field goes on; a new number runs whole.
   - GREEN, MEASURED on 8b4bb851: 0 of 483, 0 of 126, 0 of 63, 0 of 126; the field itself shows a number on 24,349 of 41,035 steps. On the demo state: the hand, the hand with its Banish prompt, the chest's three stages, the Revive prompt, and Pause in its four stages, each in three ways (opens over numbers; opens and closes within their life; the opening step's own hits).
   - NOT HELD, and why: the lost-controller prompt and the evolution's reveal are the app's own layers; the state carries no word of them, so the scene cannot see them (A NEED: a word of the state, or the app cuts by its own door). The lost-controller prompt is the apps builder's row (the lead's 3:15, point 4).
4. A STORED RIDE IS MADE AGAIN AT THE VIEW IT WAS RECORDED AT (`tests/scenes/level/stored-ride.ts`), found at the merge: the rides stored anew on the T50 trial begin at the data's 0.75, and a ride's file carries no word of its view. My three ride tests laid the ride at no view by name; on the new main that is another ride (2,310 steps under one Level Up hand). The helper reads the view from the ride itself: the ride as stored where the rules' checkpoint of its start is the file's; else the row of `field_zoom_start_choices` that alone makes the file's next checkpoints (tick, world tick, cause). MEASURED: the four stored rides read 0.75 as the data stands (as stored) and 0.75 again with 1.00 laid over the data. `marks-under-rider.test.ts` reads its rides by the same helper (8539ed56): its two reds at a laid-over view, known since T50, are cured (MEASURED below).
5. THE BAR ON THE RIDE AS STORED (44129d6c): the view widens step by step from step 1,240 for a long while, so the test now reads every step against one rest (the bar's rest is one length of the ground at every view) and a stunned or frozen body does not count as walking. MEASURED (`BAR_SAY=1 npx vitest run tests/scenes/level/bar-over-body.test.ts`): the Ironclad Captain (body 292) 8,363 steps, walking the mark stands 9.1 to 39.3 px over him, nearest of all steps 3.7 px, off its rest on 290 steps, the most 51.9 px at step 6,626 (STATED: the closer view makes a lift more pixels; the 41.1 px of rev 3 was read at no view); the Boar Raider (body 672) 4,241 steps, 8.0 to 42.6 px, off its rest on 60 steps, all of them while he is FROZEN: the ice of a Freeze is drawn over him and the bar stands 31.7 px higher, clear of the ice. That is the working way's own reading (never on the body as drawn); it is named here because it is a lift outside a card's pose, for the lead's look with the clip.

### The clips (the lead's 3:15 AM, point 2): MEASURED by the script, which PROVES of the drawn pixels that the two halves differ

Left half: the game's way (the bar lifted only in a raised pose), marked by a white square. Right half: the other way (the bar never lifted). The band under each half says the act: grey none, yellow tell, red strike, blue recover. A frame a tick, 60 frames a second: true speed. Made from the tree before the merge with `field_zoom_start` 0.75 laid (now the data's own value); the names say main 054cb0ea and view075. Under 3,000,000 B each; none committed.

| | wide (computer, closer view) | upright phone |
|---|---|---|
| file | `bar-clip-wide-view075-main-054cb0ea.mp4` | `bar-clip-phoneUpright-view075-main-054cb0ea.mp4` |
| bytes | 2,564,180 | 2,140,992 |
| sha256 | 743b733bf7f813d368d7047ee2da8114adb0c37926cc88a0b86e2e673998a25b | e4c88529ffd58c6258ebf90c51f6f18254a1ffc0c079e74224e8d1b3cf5b52f1 |
| picture | 988x500, 94.71 px to L | 1248x630, 119.78 px to L |
| ride | seed 1, body 103, the tell at tick 9,736 | seed 1, `--edge 6`, body 92, the tell at tick 5,508 |
| frames | 272 (4.53 s): none 89, tell 54, strike 12, recover 27, none 90 | the same acts |
| the halves differ | in 6 of 272 frames (ticks 9,793 to 9,798: the strike's first 6); 0 frames of no act | in 6 frames (ticks 5,565 to 5,570) |
| the lift, read from the picture | 26, 25, 23, then 48, 47, 46 px | 33, 32, 30, then 62, 61, 59 px |

WHAT I SEE, plainly. In the game's way the bar stands clear over the sword's tip through the strike. In the other way the sword's tip crosses the bar for those 6 frames. The lift lasts 6 frames (a tenth of a second), goes up in two steps and falls back at once: at true speed it reads as a twitch of the bar, and it does draw the eye for that instant. Through the whole tell (the sword behind his head) nothing differs. FAULTS: the phone clip needed `--edge 6` (at 9 no tell began inside the window); the clips are of one card, the Shield-Wall Rally, and say nothing of the ice (point 5).

The three stills (rev 3, main 054cb0ea, the 400-percent crops): `captain-bar-t5420-wide-400-main-054cb0ea.png` (41c47cff…67f6: walking, the bar at its nearest walking gap), `captain-bar-t7462-…` (37a93c10…6c25: walking, at its farthest), `captain-bar-t5819-…` (b8310ed3…ab37: the Rally's strike, lifted 41 px).

### MEASURED on 8539ed56 (alone; nothing beside the runs but the writing of this file)

- `npx tsc --noEmit -p .`: 0.
- AS THE DATA STANDS (`field_zoom_start` 0.75): tests/scenes whole and the quick list in ONE run (`nice -n 15 npx vitest run tests/scenes` and the quick list's paths, with tests/sim/contract/shape-show.test.ts), on 44129d6c, 3:56:40 to 4:06:53 AM: 385 files, 6,565 passed, 0 failed, 3 expected fail, 53 skipped; 611.86 s.
- After that run ONE test file changed and no src (marks-under-rider.test.ts, 8539ed56). It was run alone as the data stands, 4:12:35 to 4:15:06 AM: 1 file, 7 passed, 0 failed; 149.18 s.
- WITH `field_zoom_start` 1.00 LAID over src/data/settings.json (committed nowhere, put back by `git checkout`), on 8539ed56, tests/scenes whole, 4:07:35 to 4:12:15 AM: 159 files, 844 passed, 0 failed, 0 skipped; 278.20 s. The two reds of marks-under-rider at a laid-over view, known since T50, are gone.
- A RED OF MINE ON THE WAY, cured before this sha: the whole of tests/scenes on 8b4bb851 (3:45:10 to 3:50:21 AM) had 1 failed, 843 passed: bar-over-body on the ride as stored (it grouped the steps by the view, and the view widens every step). Cured in 44129d6c (point 5).
- `npm run build`: 0 (4:15 AM): dist/ holds 3,734 files, 140,019,401 B; paths not relative 0; outside addresses 0.
- NOT RUN: the whole `npm test`; the page's measure (tests/app/page-check.mjs); no ride of the bots.
- Free disk 3,472 MB (`df -m /home/user`). It was 2,236 MB after the merge's fetch; I deleted the checked-out copy of assets-src in my own report worktree under /tmp (a working copy, nothing committed, no file another seat reads).

The whole `npm test` is NOT RUN (the lead's ruling of 3:31 AM).

### PICKS (207 of mine by `node tools/picks.mjs`; work/PICKS.md put back). New in this hand-in

1. `src/scenes/level/model.ts`, `numbersCut`: every screen of the rules and Pause halt the field; the window rule's freeze does not; a number cut does not come back (exact-rules.md l.193).
2. `tests/scenes/level/stored-ride.ts`: a stored ride's view is read from its checkpoints (exact-rules.md l.193).
3. Question 6 as before (the working way: the bar lifted only in a raised pose); the lead rules it on the clips.

### NOT DONE

The Pyre Nova ring on the ground; the Rune Stones' two lines; the reading of WeaponShape.show (merged, not read by the scene); Hazard.mouth and flown; row (e) of land 2, the window's dark under the bodies: NOTHING TO BUILD IN T51, by the floors builder's answer of 3:58 AM (STATED by him: no item, painter, layer or look value of the game draws it; land 2 is in no pack and on no list; the one picture is his mock by script, where the dark is laid last over the bodies, the order the lead ruled against at 3:17 AM). Agreed between us: the dark is fixed to the WINDOW, over the floor, under every danger mark and every body; when land 2 is back on the list he hands its shape and depth as look values of src/world/floors/look.ts and one paint call, and the red test of the scene's order is mine; the T52 row of 3:48 AM (warnings under the strip or off the window); the stills on the phone and of the Houndmaster; the backlog of rev 2's report.

## T51 rev 3: the elite's bar a few pixels over his drawn body at every view (Dec 6, 2026, 3:08 AM MT by my clock)

Branch `agent/scene-line-wall`, HEAD `faab4bd031569c7bf9d6a611c91b4f79d317e77e`, over rev 2 (a2024e62, taken 2:10 AM). It holds main 054cb0ea (`git merge-base --is-ancestor`: 0; `git ls-remote` reads main at 054cb0ea at 3:08 AM) and `agent/contract-t51` 6b6654e5 as rev 2 did; no merge in this rev. `src/data/MANIFEST.json` is not moved. Order: the lead's ruling of 12:57 AM point 3, forwarded by the elites builder at 2:10 AM ("the bar sits a few pixels over the top of his drawn body at every view").

### What it holds (red first: f8f3e72f; cures 27b8d0bd, 87fc38f7; the test's print faab4bd0)

1. THE BAR'S REST. An elite's, a giant's or a boss's bar stands one gap (the mark's own fill-height, what it has always kept over a top) over the highest the body is DRAWN while it walks and while it stands. The painter is asked once a look, form, radius and painter: a second of whole steps walking and a second standing (`model.ts` `restTopOf`, `REST_SPEEDS`; `measure.ts` `drawnTopOver`, class `Drawn`). Where a painter lays nothing the old one top stands (`bodyTopL`, then the class's length).
2. IT HOLDS STILL over a walk and a rest: no hop with the stride.
3. IT IS LIFTED only where a pose is drawn nearer the mark's lower edge than the mark's dark rim (`bodies.ts` `paintedHealthBarRim`), and then stands the gap over him as drawn. The mark's lower edge is read off the painter (`measure.ts` `lowUnder`): the painted mark's lower edge is not its top mirrored (a pose touched it by 0.006 L before that).
4. The damage numbers and the cues of such a body start over the resting bar, as before over the one top.
5. The moment the painter is asked for in the draw is `state.clock.tick + shareOf` (the view's `sink.now`): no machine clock.

### MEASURED

- `npx tsc --noEmit -p .` on faab4bd0: exit 0.
- `BAR_SAY=1 npx vitest run tests/scenes/level/bar-over-body.test.ts` on faab4bd0, alone, the data as it stands: 1 file passed, 3 tests passed. Its print (the stored ride `replays/la1-1-none-seed-0.json` laid at ZOOM_NONE by name, 80 px a length, the real painters of the packs la1 and common):
  - Ironclad Captain (namedElite, body 276, radius 0.43 L, 5152 steps, 3428 walking): walking, the mark stands 7.1 to 30.7 px over him (steps 5540 and 7622, the world's ticks 5420 and 7462); nearest of all steps 2.8 px; pushed off its rest on 235 steps, the most 41.1 px at step 5939 (tick 5819, the strike of Shield-Wall Rally).
  - Boar Raider (elite, body 655, 60 steps, all walking): 7.7 to 26.2 px; pushed off its rest on 0 steps.
  - The gap is 0.101 L = 8.1 px. On the old model.ts (the red, f8f3e72f) the Captain walked at least 0.603 L = 48 px under the mark.
- `nice -n 15 npx vitest run tests/scenes` whole on 87fc38f7 at a view of 1.00: 157 files passed, 841 tests passed, 0 failed (2:51:58 to 2:55:41 AM). Alone on my machine.
- The same with `field_zoom_start` 0.75 laid over `src/data/settings.json` (committed nowhere, put back; `git status --short` empty), on the code of 87fc38f7 before its commit: 156 files passed, 1 failed; 839 tests passed, 2 failed, both the two stored rides of `marks-under-rider.test.ts` that are red at 0.75 since rev 1 (rule 10 of addendum 036: the rides are stored anew on the T50 trial) (2:49:01 to 2:51:43 AM).
- The quick list on 87fc38f7: 355 files passed; 4897 passed, 1 expected fail, 44 skipped, 0 failed (2:56:12 to 3:04:31 AM). Alone.
- `npm run build` on 87fc38f7: exit 0; dist/ 3727 files, 137,124,292 B; outside addresses 0; paths not relative 0.
- faab4bd0 over 87fc38f7 changes `tests/scenes/level/bar-over-body.test.ts` alone (two words more in its print: the world's tick and the body's id); that file and tsc were run on it, the three runs above were not run again.
- PICKS of `src/scenes/level` and `tests/scenes/level` by `node tools/picks.mjs`: 205 (202 before this rev). `work/PICKS.md` put back.
- Free disk: 3,216 MB (`df -m /home/user`, 3:08 AM).
- NOT RUN: the whole `npm test` (by the gate ruled for T50: tsc, tests/scenes whole, the quick list, build). No ride (`npm run bots`, the play proof).

### The stills (out/work/scene/bar/, main 054cb0ea in each name; none committed)

Made by `node src/scenes/level/dev/turn-strip.mjs --ride replays/la1-1-none-seed-0.json --window wide --id 276 --tick T --still --main 054cb0ea --out out/work/scene/bar`: the dev page with the game's packs entered plays the stored ride's inputs on the real rules, 1920 by 1080, 80 px a length. STATED of the door: it draws by the page's `png(0, …)`, the picture of the tick's beginning; and the page does not hold the ride's checkpoints (`tools/view.mjs --replay` refuses this ride on this tree, "1 of 18 equal": the stored rides are stale until rule 10), so it is the ride the test rides, not the one recorded.

- `captain-bar-t5420-wide-{100,400}` (sha256 26b4bf67…, 41c47cff…): the Captain walking at the right edge of the window, shield forward, sword low. The bar stands close over his plume, clear of it, whole and red. Read off the picture: 14 px from the last red row of the fill to the first near-black row under it (the mark's lower rim and the body's gold outline lie inside those 14). FAULT SEEN: none of the bar; the 400 crop is cut by the window's edge because he stands at it.
- `captain-bar-t7462-wide-{100,400}` (3d3ef00c…, 37a93c10…): the Captain in a low stride of his walk in a crowd of hounds, a shock ring at his feet. The bar is higher over him here (27 px read the same way): this is the far end of the walk, the price of a bar that does not hop. FAULTS SEEN: a hit spark and a hound and a grey heap lie in the space between bar and head, and the spark is drawn over the bar's middle; a second bar (another elite's) stands left of it at the same height over a horseman.
- `captain-bar-t5819-wide-{100,400}` (7b2f1789…, b8310ed3…): the strike of Shield-Wall Rally, sword raised over his head, the ring of the rally about him. The bar is lifted and stands clear over the sword's tip (18 px read the same way); it does not lie on the weapon. Against t5420 it is 41 px higher over his feet: that is the hop.
- STATED: the three readings in px are a script's reading of one column band of each still (red rows, then near-black rows), a probe of mine and no test; the test's figures above are the MEASURED ones.
- NOT MADE: a still on the upright phone and one of the Houndmaster (the elites builder's two sightings); the test holds every view by `windowPx` of the three Phase 1 windows on the demo state.

### PICKS (205; new in this rev, all in `src/scenes/level/model.ts` and `bodies.ts`)

- "a few pixels" = the gap the mark has always kept: one fill-height of the mark (0.101 L at radius 0.43 L).
- "the top of his drawn body" = the highest he is drawn walking and standing; a pose is read alone only where it reaches the mark.
- The rest is asked over one second of whole steps a speed (`2 × ticksOf(1)` askings a look, once).
- The threshold of a lift is the mark's dark rim.
- The rest's speeds: undefined (he walks) and 0 (he stands).

### QUESTION, with my pick

BUILD-37 point 5 (the manager: "one number a body (its highest drawn top over all its poses), the bar above it, the same for every pose", "neither lies on a raised weapon nor hops") and the ruling of 12:57 AM cannot both hold: over all poses the Captain's one top is 1.964 L, 48 px over his walking head. MY PICK, built: the bar never lies on a raised weapon and hops only in a raised pose (235 of the Captain's 5152 steps, up to 41 px). The other way (never lift: the bar holds still always and the raised sword is drawn across it) is one line of `model.ts` (`healthLift` returns the rest alone).

### TOLD to other parts

- BODY PAINTERS are now asked OUTSIDE the draw too, on a measuring sink (`measure.ts` `drawnTopOver`; a test tells it by `measuresTop(sink)`), with an item that is no body of the state (id 0, no moments) and with `now` 0 to `ticksOf(1)`. STATED (grep of `src/world/bodies`, not run): the world's body painters keep no memory between askings.
- `tests/world/bodies/big/mark.test.ts` (the world's) still holds `paintedHealthBarLiftOver` over the ONE top; the scene now uses that only where a painter lays nothing. The test is green and not mine to change.
- Three spy painters of my own tests now count the draw's askings alone (`seam.test.ts`, `seam-bodies.test.ts`, `mark-line.test.ts`).
- The elites builder's line of 3:07 AM ('chevrons' for three more cards; his pick: list 'chevrons' beside 'lane' in `footprint.ts`): it is listed since 1ea9539d on this branch (`CUT_BEHIND = ['lane', 'stampede', 'chevrons']`); main's file has not got it yet. Answered to him.
- The contract builder's clause on a show (03962d7b, 3:01 AM): it stands as he wrote it. Answered to him.

### CORRECTION, mine

My line of 2:48 AM to the sixth reader ("the dim 164 and 96 are the field's damage numbers, mine") was STATED from a crop and was wrong: I had not read the layout files. The lead's reading of 3:02 AM is right (pieces of the layouts' stand-in field). Told to the sixth reader.

### NOT DONE, in my order

1. The lead's row of 3:02 AM (2): the test on a real ride whether a number of the field is drawn under a halting screen (Level Up hand, chest, evolution reveal, evolve or fuse choice, banish prompt, lost-controller prompt). Next.
2. Pyre Nova's ring on the ground (the effects painter, 2:18 AM).
3. Rune Stones: `stoneBounce` and the way of a flying circle (the effects painter, 2:47 AM).
4. `WeaponShape.show` read by the scene (when 03962d7b is on main); Hazard.mouth and Hazard.flown (when J2b's are on main).
5. The pennant's size with the effects painter; 6/7/8 px by 1 of 255; O1693; the lords' bolt still; the Skylord block row; the spent rows; the rest of R95.

## T51 rev 2: a short show runs out where the world stands, the Level Up ring on the ground, level.ground named a fallback (Dec 6, 2026, 2:07 AM MT by my clock)

Branch `agent/scene-line-wall`, HEAD `a2024e62f607eada13ef4641bc0d187d3a30b495`, over rev 1 (220e9ff7). It holds main 054cb0ea and `agent/contract-t51` 6b6654e5, as rev 1 did; no merge in this rev. `src/data/MANIFEST.json` not moved.

### What it holds, a row a thing (each red first)

1. A SHORT SHOW OF THE RULES RUNS OUT ON THE SCENE'S OWN CLOCK WHERE THE WORLD STANDS (the effects painter's ask 2, the lead's ruling of 1:12 AM). Red 9736f73d, cure 81df072a. `kinds.ts` `shortShowTicks()`; `model.ts` `isShortShow`, and in `shapes()` the count of ticks the world has stood. A shape of a weapon that is no flight, whose told life is under the short time, and that has its end still ahead (or was a short show one tick ago with the same end, or is a mutation line's flash) is a short show. While the world stands its item's `stateSince`, `until`, `endAt` and `keptUntil` are given earlier by what the world has stood since the show was first seen, so a painter that reads `sink.now` (which stands with the world) reads the scene's clock. Past its end it is listed kept for the kept time, then no more, though the rules still list it. A kept shape's kept time runs out during a stand the same way.
2. THE LEVEL UP RING LIES ON THE GROUND (the effects painter's ask 1, the lead's ruling of 1:12 AM). Red e93300b2, cure 4263ba80, and a2024e62 for `model.test.ts`. `kinds.ts` `RINGS_UNDER_THE_MARKS = ['level']`; `model.ts` `isRingUnderMarks`: the item (kind `ring`, look `level`, as before) is listed after the floor and a line's splash and before the first mark's fill, so under every hazard's fill and every body; it follows the knight as before. A LIST ANOTHER PART'S TEST MAY READ MOVED: `level` left the rings listed over the knight (`take-rings.test.ts`, OVER_HIM).
3. level.ground IS NAMED A FALLBACK (the lead's row of 1:04 AM). Red fba3f848, cure 25bf03ce, 5f36becf. `standins.ts` `FALLBACK_WORD = 'FALLBACK'`, `FALLBACKS = ['level.ground']`; the line's `endsWhen` begins with the word. `STAND-INS.md` made anew by its tool (a section "Fallbacks"). `tests/scenes/level/fallbacks.test.ts` (bed at ZOOM_NONE by name).

### MEASURED

- `npx tsc --noEmit -p .` on a2024e62: exit 0.
- `nice -n 15 npx vitest run tests/scenes` whole on a2024e62 at a view of 1.00: 156 files passed, 838 tests passed, 0 failed, 0 skipped (1:51:55 to 1:55:30 AM). Beside it I read files (rg, sed) and nothing else.
- The same with `field_zoom_start` 0.75 laid over `src/data/settings.json` (committed nowhere, put back, `git status --short` empty): 155 files passed, 1 failed; 836 passed, 2 failed (1:55:30 to 1:58:00 AM). The two reds are the known ones: `marks-under-rider.test.ts`, the stored rides la1-1-death.json and la1-1-death-revive.json, which wait for the rides stored anew (addendum 036, rule 10).
- The quick list on a2024e62 (the list of rev 1 and `tests/tools/parts.test.ts`, `tests/sim/contract/world-kept-until.test.ts`): 354 files passed; 4894 passed, 1 expected fail, 44 skipped, 0 failed (1:58:14 to 2:06:19 AM). Beside it I read files and looked at two stills; nothing else ran.
- `npm run build` on a2024e62: exit 0; dist/ 3727 files, 137,122,706 B; paths not relative 0; outside addresses that could be loaded 0.
- The real ride `tests/replays/la1-1-none-seed-0.json` in `show-runs-out.test.ts`: the level is earned at step 3672 (tick 3592) with the greatsword's stroke living from 3589 to 3597; by a print of mine (not held by the test as figures) the stroke is gone at the 12th held step of a hand of 20 and never comes back. What the test holds: it is listed at the hand's first step and at no step past the short time and the kept time.
- `fallbacks.test.ts`: with `registerFloors()` the floors' painter lays the ground of every Phase 1 window and the stand-in lays nothing of it; `standInIdsLeft(FIRST_LAND)` loses exactly `FALLBACKS`; with no painter the stand-in lays it.
- PICKS of `src/scenes/level` and `tests/scenes/level` by `node tools/picks.mjs`: 202 (199 before this rev). `work/PICKS.md` put back.
- Free disk: 3,244 MB (`df -m /home/user`, 2:06 AM).

### STATED

- `src/world/index.ts` l.239: "A pack that does not load throws: the stand-ins go on showing". So level.ground is drawn only where the pack la1 does not stand: on no page a player reaches with the pack loaded.
- The mapper's tool reads `standins.ts` by a line that begins `{ id: '`: the lines of `FALLBACKS` do not match it, so its count is as before until it reads the new list.

### PICKS (new, 3)

- `kinds.ts` `shortShowTicks`: the ruling says "short" and names no length; I took `card_input_delay_s` of the data (game-plan/BALANCE-feel.md l.537), the data's start value and never the player's own setting.
- `model.ts` `isShortShow`: (a) a show is told by its told life alone; (b) every stand lets it run out (the hand, the pause, a chest), not the hand alone.
- `model.ts`, the list: the ring over a line's splash (the ruling names no order between the two).

### NOT RUN

- The whole `npm test`: NOT RUN (the lead's gate ruling for T50, taken as the model for T51).
- The page (`line-wall.mjs`): not run again; no line of the pale line or the wall's cut moved.
- No still of this rev: the ring's third look is the effects painter's to send.

### NOT DONE, and needs

- A show of ONE tick that is no mutation line's flash (a burst, a thread, a beam's flash: `from` and `until` both the tick it is made) cannot be told from a standing thing's first tick by the contract, so it still hangs through a stand. NEED: a word on the weapon's shape that tells a show from a standing thing.
- Long told things (snares, pools, paths, bolts) stand with the world, by design.
- `src/contracts/world.ts`: the words for `endAt`, `keptUntil`, `stateSince`, `until` want one sentence: after a stand they are earlier by what the world stood.
- The elite's health bar a few px over his drawn body (the elites builder's sighting of 1:36 AM): not begun in this rev; next.

## T51 rev 1: the pale line cut at a map's wall, the Frost Horn's cone under the knight, the way forward by the contract's word, a boss's part (Dec 6, 2026, 1:26 AM MT by my clock)

Branch `agent/scene-line-wall`, HEAD `220e9ff73f949fc4e8f3ab679d64d168af674c16`. Base: `agent/scene-cap` 6161514b (T50, taken). It holds main 054cb0ea (MEASURED: `git merge-base --is-ancestor origin/main HEAD`, yes, 1:00 AM) and `agent/contract-t51` 6b6654e5 by three merges (2f517e2d, a11d416a, 6b6654e5), each with the trailer. It does NOT hold trial/t50 b3531f06 (a trial branch: read only).

### What it holds, a row a thing (each red first)

1. THE PALE LINE IS CUT AT A MAP'S WALL (the lead's ruling of 12:02 AM and word of 12:04 AM). `model.ts`: `wallBodiesOf`, `lineCutOf`, `wallBoxes`, `lineCuts`: the walls of a walled map that the grown mark reaches go as capsules into `paintCut.boxes` of the mark's LINE item alone (the second listing); the first listing carries none, so no pixel of any paint moves. Red 43ffb57f, cure e3ae8b10; the page's measure and its switch (`SceneModel.lineWallCut`, `sceneDev.lineWallCut(on)`, `src/scenes/level/dev/line-wall.mjs`) 40432586. Tests: `tests/scenes/level/line-wall-cut.test.ts` (10).
2. THE FROST HORN'S CONE LIES UNDER THE KNIGHT (the lead's ruling (a) of 12:23 AM). `kinds.ts` `HORN_LOOK`; `[HORN_LOOK, 'sector']` in `SHAPES_UNDER_THE_KNIGHT`, plain and evolved. Red d2d922f8, cure f1541115. A LIST ANOTHER PART READS MOVED: the effects and weapons painters are told in the mail.
3. THE WAY FORWARD IS THE CONTRACT'S WORD (addendum 036, rule 1; the contract builder's `wayForward(state)`). `aim.ts`: `aimWay` is gone, `aimAngle(state) = angleOfWay(wayForward(state))`; no line of the scene reads `rider.faceTold` or `rider.faceToldDir`. Red dc88db18, cure 46cad853.
4. A BOSS'S PART SAYS HOW IT STANDS AND DIES WITH ITS BOSS (the lead's order of 12:48 AM). `kinds.ts` `DrawItem.stand` (the contract's key `WorldItem.stand`, a11d416a): on a living part's item the state's `Enemy.stand` as it is, on no other item. `bodies.ts` `BodyMoments.partsFell(state.departed)`, called in `model.ts` before the tick's look: a part of the boss's whose record of leaving (no credit) stands on the tick its holder's record says a kill with the credit is kept as a dead body: `deadAt` that tick, at the record's place, with the word of its last living tick (the contract's 6b6654e5, on my no to the first reading). Red 4fe78bbc, cure 488cb315, then 8aee391a, 7769d32a, 220e9ff7 (words and the bed's view). Tests: `tests/scenes/level/part-stand.test.ts` (5), `tests/scenes/level/part-stand-ride.test.ts` (1, the real loop).

### MEASURED

- `npx tsc --noEmit -p .` on 220e9ff7: exit 0 (1:25 AM).
- `nice -n 15 npx vitest run tests/scenes` whole on 7769d32a at a view of 1.00: 154 files passed, 829 tests passed, 0 failed, 0 skipped (1:08:32 to 1:12:07 AM). Beside it I read files (rg, sed) and nothing else. Since 7769d32a only words moved in src (the merge of 6b6654e5: comments of `src/contracts/world.ts`, a README, one contract test; and a comment of `kinds.ts`): MEASURED by `git diff --cached -- src`, no line that is not a comment.
- The same with `field_zoom_start` 0.75 laid over `src/data/settings.json` (committed nowhere, put back, `git status` clean): 153 files passed, 1 failed; 827 passed, 2 failed (1:12:13 to 1:14:45 AM, alone). The two reds are the known ones: `marks-under-rider.test.ts`, the stored rides `la1-1-death.json` and `la1-1-death-revive.json`, which wait for the rides recorded anew on the T50 trial (addendum 036, rule 10; the lead's mail of 12:54 AM).
- The quick list on 220e9ff7, alone (the list of the hand-ins before, and `tests/sim/contract/{part-stand,world-part-stand,way-forward,world-line-walls}.test.ts`, `tests/sim/boss/role-kill.test.ts`): 350 files passed; 4864 passed, 1 expected fail, 44 skipped, 0 failed (1:17:00 to 1:25:00 AM).
- `npm run build` on 220e9ff7: exit 0 (1:25:09 to 1:25:23 AM).
- THE PAGE, the marks painter's painter the judge: `node src/scenes/level/dev/line-wall.mjs --main 054cb0ea…` on 220e9ff7, exit 0 at both views. The script proves in each window that the picture before the cut and the picture now differ, that the same state drawn twice differs in 0 px, and that the paint (the line switched off) moved 0 px. Line pixels past the upper wall's bound, BEFORE then NOW, at 1.00: wide 2843 then 0, ipad 4142 then 0, phoneUpright 3282 then 0, phoneSideways 3988 then 0; the farthest before 1.85 L past. With 0.75 laid over: 4768, 7338, 5943, 7095, each then 0.
- The real ride (`part-stand-ride.test.ts`, LA1.6, the Warlord, seed 20261202; the test's hand holds his health at the least a body has from the first step a part stands in his fight): killed at tick 933; 1 part stood the step before; 1 kept dead in the window at the record's place. A living part's item was read 692 times, 0 of them with a word: the boss roles' builder has not written `Enemy.stand` yet.
- PICKS of `src/scenes/level` and `tests/scenes/level` by `node tools/picks.mjs`: 199 (198 before this rev). The new one: `bodies.ts`, `partsFell` (three readings in the one block, below). `work/PICKS.md` put back.
- Free disk: 3,250 MB (`df -m .`, 1:25 AM).

### NOT RUN

The whole `npm test` (the trial's, by the lead's gate ruling for T50). No ride of `npm run bots`.

### What I saw in the stills (out/work/scene/line-wall/, made by the script, not committed)

- `wide-PAIR-main054cb0ea-220e9ff7.png` and `phoneUpright-PAIR-…` (before OVER now, a view of 1.00): byte for byte the stills of 40432586 (`cmp`). Before, the pale pink line of the round mark, of the ring and of the lane runs on over the wall's stone and the gate; now it ends at the wall's line. On the ground's side the two look the same. FAULTS SEEN, not of this row: the paint and its dark rim still show through a gap of the battlement and over the gate past the wall in both halves (the first listing's; the rest of R95); a horizontal bar crosses the lane just under the wall in both; a white stand-in body stands at the right edge of the phone sheet.
- `wide-PAIR-close-x4-main054cb0ea-220e9ff7-unsaved.png` (0.75 laid over, so `unsaved`): before, the big ring's pink line runs over the wall up to the battlement; now it ends at the wall's foot. The paint's dark rim shows at the battlement's gap in both. A painted armoured body is cut by the sheet's right edge; a small grey winged beast stands in the red mark.

### PICKS of this rev

- `bodies.ts`, `partsFell` (game-plan/boss-cards/LA1-borderland-keep.md l.138): (a) whose kill: the part's holder (Enemy.parent, else the fight's body), and where the scene knows no holder any body of a fight's form killed with the credit on that tick; (b) listed as long as its boss's dead body; (c) in the order of the dead right before its boss where it stood inside his body circle (the ruling of Dec 5, 6:19 PM for the living), else after him.
- Repeated: the scene cures the pale line, the boxes on the LINE's item alone (the lead's word of 12:04 AM).

### STATED

- The lords builder's note of 12:48 AM (a held lord's pike row moves its `until`): the scene keeps no `until` from the raise. `gone-barriers.ts` l.229 to l.235 rebuilds `stood` from the state's barriers every tick, and `model.ts` l.2182 reads `Barrier.until` at each picture. Read, not run on his branch.

### NOT DONE

- A wall among the solids of a field with no legal ground (no `state.field.bounds`) gives the line no box.
- `paintCut.ring`, `paintCut.wedges` and the first listing's boxes: the rest of R95 (parked, agent/scene-paintcut 5a42ad9b).
- The four sides: the page's measure is of the UPPER wall alone; the face against the bound on the other three is UNKNOWN until the floors builder's sheet.
- The line's raster on the ground's side is not the uncut line's, 1 px aside (gained/lost at 1.00: wide 166/0, ipad 230/2, phoneUpright 919/80, phoneSideways 240/0): the marks painter's to judge, told at 1:00 AM.
- No painter reads `stand` yet, and no still of a part: the giants' painter's and the boss roles' builder's revs.
- The rows that came since: the Level Up ring on the ground under the bodies and the stroke caught on the level's step (the effects painter, 1:13 AM); `level.ground` of the stand-ins (the lead, 1:04 AM); the backlog (the 6/7/8 px by 1 of 255, O1693, the lords' bolt still, the Skylord block row).

## T50, THE CHILD FOR no-wait: THE GROUND LOOK BY A MADE RIDE (6161514b) (written Dec 6, 12:14 AM MT by my clock; a hand-in)

Branch agent/scene-cap, sha 6161514b769035cfe114a085611911032ec1365c: 816f2b91 and two commits, of
tests/scenes/level/no-wait.test.ts alone (ceaa4843 the cure; 6161514b one comment of it, which said more of
the stored ride than was measured). No src. MANIFEST not moved.

- WHAT IT WAS: "the ground cap" played replays/la1-1-all-seed-0.json to its first ground look. On the union
  of the trial (816f2b91 + weapons e31796fc + marks e2cf0d99 with DV70) the stored inputs play another ride:
  it shows no ground look in its 39,365 steps, and after them a hand of cards is up and its clock stands at
  tick 23,705 (MEASURED, 12:07 AM, a line of the test's own printed and taken out again; WHY it plays so is
  UNKNOWN): l.286, `expected null
  not to be null`.
- WHAT IT IS: the ride is begun anew: the stored ride's start, seed and cap row, with the first weapon of
  GROUND_SHAPE_LOOKS that is no mutation line (the Censer) carried from the start, stepped by the real rules
  with no input. Its ground look stands at step 1. The ride is then held for the time of the data's
  `arrival_grace_s` more, no box under a filter at any step. Everything else the test held, it holds.
  The loop's bound is the stored ride's count of steps.
- A FIRST TRY THAT FAILED, said because it is a fact of the picture: a circle of the look mutation_fire laid
  by hand on the state after a first step is listed, and the ground looks' layer stays not shown (no part
  laid in it; 12:02 AM). Not followed: STATED, the effects painter lays nothing for that look as a circle of
  the form base where the knight holds no such line. The ride with the Censer needs no such guess.
- MEASURED: `npx tsc --noEmit -p .` exit 0. The file on the union (0.75 by DV70): 1 file, 5 passed, 12:09
  AM, 4 s (it was 1 failed, 4 passed there). The file on scene-cap as the data stands: 5 passed; with the
  one line of 0.75 laid over src/data/settings.json, committed nowhere, put back: 5 passed.
  `nice -n 15 npx vitest run tests/scenes` on 6161514b, alone, 12:15:03 to 12:18:38 AM: 151 files, 810
  passed, 0 failed, 0 skipped (and the same figures on ceaa4843, 12:10:32 to 12:14:06 AM). The file's run on
  the union was of ceaa4843's code; 6161514b differs from it by the comment. Disk 3,329 MB free.
- NOT RUN on 6161514b: the quick list, the build, the whole npm test (a test file alone moved; their figures
  stand as measured on af213ec0).
- RED FIRST: the red is the test as it stood, on the union and on the lead's dry join d951385d; on scene-cap
  alone it was green, so no red commit stands on the branch.
- T51, RULED 12:04 AM: the pale line of a mark is cut at a map's wall by the scene: the map's walls as
  capsules in WorldItem.paintCut.boxes of the LINE's item alone. The marks painter's word of 12:07 AM: his
  line is cut by the boxes of its own item today; a box is the spine's TWO ENDS and size = the radius, the
  spine half a depth outside the bound, and the depth must cover what the view shows past the wall.

## T50, ONE TEST FILE MORE (816f2b91), THE STILLS OF THE FORWARD WEAPONS, AND TWO FORECASTS OF THE TRIAL (written Dec 5, 11:59 PM MT by my clock; a hand-in)

Branch agent/scene-cap, sha 816f2b9192d8b6a840a2d271cd32203188d330f5: af213ec0 and one commit, of
tests/scenes/level/entry-mark.test.ts alone. Taken by the lead at 11:55 PM. MANIFEST not moved.

### 0. MEASURED

- 816f2b91: `npx tsc --noEmit -p .` exit 0; `npx vitest run tests/scenes/level/entry-mark.test.ts` 1 file, 2 passed.
  tests/scenes whole, the quick list and the build stand as measured on af213ec0 (the section below) and were
  NOT run again on 816f2b91: it touches no src. The whole npm test: NOT RUN.
- THE SCRATCH UNION, a local branch never pushed: af213ec0 (then 816f2b91) + the weapons' agent/weapons
  e31796fcf61f7ee3d382051f9bf4668bd7667dd6 + the marks painter's agent/world-marks-facing
  e2cf0d9917a64138d1aaea6f9d33a87488e96d5f (which holds DV70 846db94d: field_zoom_start 0.75, the eleven
  facing_blade settings). Both merges automatic; tsc 0. It is a union of my own making: what it shows is
  STATED of the trial until the trial holds it.
  - tests/scenes whole on it (with af213ec0), 11:47:56 to 11:50:49 PM: **3 files failed, 4 tests failed, 806
    passed**: entry-mark.test.ts l.69 (`expected 'facing' to be 'entry'`: the test took every warning of his
    radius for an entry mark, and with the facing painter laid the quiet mark is listed too; CURED in 816f2b91,
    2 passed on the union after); marks-under-rider on la1-1-death.json and la1-1-death-revive.json; and
    no-wait.test.ts l.286 (`expected null not to be null`: the stored ride la1-1-all-seed-0.json shows no
    ground look in its steps on the new aim at the closer view; the weapons builder found the same at 11:37
    PM, and I ran it alone, 11:38:04 to 11:39:10 PM, 1 failed, 4 passed). The last three wait for the rides
    recorded anew (addendum 036, rule 10). The lead's ruling of 11:55 PM: if no-wait is still red after, its
    ground look is laid by a made state as a child on the trial.
  - my quick list on it (with 816f2b91), 11:52:12 to 11:58:45 PM, alone but for two mails: **5 files failed,
    8 tests failed, 4,625 passed, 44 skipped, 1 expected fail**. Mine: the three above. Not mine:
    tests/ui/ride-list.test.ts 4 (each stored ride "is of this tree's data"); tests/sim/enemies/elites/
    cards-window.test.ts ("Mire Grasp, Coven Mire-Witch begins in the open: expected false to be true");
    tests/world/floors/courtyard.test.ts (phoneSideways, "expected 4.688... to be less than 4.621...").
- THE STILLS: `node src/scenes/level/dev/aim-stills.mjs --window wide --label
  union-scene-af213ec0-weapons-e31796fc-marks-e2cf0d99`, exit 0 at 11:28 PM: 13 sheets, each a forward weapon
  carried alone on LA1.1 (seed 20261202), ridden up | down over aslant up right | aslant down left, 1048 by
  1048. The script reads every pair of panels of a sheet pixel by pixel and writes the sheet only where all
  differ: the least a pair differs by is 266,764 of 270,400 pixels (the Cathedral). Sizes 2,266,060 to
  2,356,000 B. Names: aim-<weapon>-wide-main-054cb0ea-union-scene-af213ec0-weapons-e31796fc-marks-e2cf0d99.
  They lie in out/work/scene/mail-aim-union/ (git ignores it); mailed to the lead, ten and three.
- Disk: 3,369 MB free at 11:30 PM (`df -m`).

### 1. WHAT I SEE ON EACH SHEET (looked at, each; faults included)

On every sheet the knight's picture shows right ridden up, down and aslant up right, and left ridden aslant
down left; his picture's lance stays level. The quiet mark is a dark blade with a pale hairline, standing off
his body about a length of him, and it points the way ridden wherever a weapon's own picture does not cover it.

- Greatsword: the white arc lies 45 degrees to the left of the way ridden in all four (the first of its two
  side cuts). Ridden up, the arc's bright end lies over the blade of the mark.
- Knight's Lance, Unbroken Charge: the fire beam goes the way ridden, listed under his picture: ridden up it
  rises from behind his plume. The blade is seen at the beam's root ridden down and aslant down left, and is
  hidden by the beam ridden up and aslant up right.
- Frost Horn: the cone goes the way ridden from his place on the ground. FAULT: ridden up it is painted OVER
  him (he is seen through the ice), and aslant up right it crosses his lance and the horse's head. (The lead,
  11:55 PM: its sector joins the shapes under the knight in T51.)
- Frost breath (mutation_frost): a pale wedge that begins ahead of him at the mark's place, the way ridden.
- Spiked Flail: thrown the way ridden; ridden up the chain is drawn over his body. No blade is seen: the ball
  lies where the mark is.
- Fireball (tick 102, bodies about): a line of fire lies along the way he rode, BEHIND him on four of four,
  and its burst ahead of him ridden down. Not judged: asked of the weapons builder.
- Iron Snares (the tell, tick 13): a pale stand-in circle BEHIND him on four of four. Not judged: the same.
- Storm Falcons: a white stand-in circle ahead of him the way ridden.
- Rune Stones: a small white stand-in circle within about half a length of his place on the ground; the still
  shows no way.
- Cinder Hatchets (tick 7): two white stand-in circles overlapping at the horse's feet; FACTS.json says the
  shape points 15 degrees off the way; the still shows no way.
- Saint's Ray: a white stand-in outline of its box, begun on the way ridden and turning clockwise (tick 16),
  drawn over him ridden up.
- Cathedral of Dawn: a thick white stand-in ring about his feet and three beams through him as outlines, over
  him; the star turns with the way ridden, and being the same turned half round, up and down show one star,
  as do the two aslant.
- THE WHITE OUTLINES are looks no painter draws yet (the lead, 11:55 PM: owed looks, to the effects painter).

### 2. NOT DONE

- The whole npm test; tests/scenes whole on 816f2b91 itself (see 0).
- A still of the upright phone, the iPad or the sideways phone: the sheets are of the wide window alone.
- The child for no-wait on the trial: waits for the lead's word after the rides are recorded anew.

## T50, ONE SHA MORE: THE AIM BY THE CONTRACT'S WORD, THE QUIET MARK'S RULES, THE CLOSER VIEW'S ROWS (written Dec 5, 11:26 PM MT by my clock; a hand-in)

Branch agent/scene-cap, sha af213ec016d652aaefc70365887e67369e37c433, over the taken bec6f8fe. It holds main
054cb0eab64119687111e5304adfd9751b198574, the contract's agent/contract-t50 f9681fcd742a84ca6edf30c5265322b5468d5497
by a merge (89003f5c) and the rider's agent/rider-field-dir f8ab88035a60cc5f78e7ba4847dc473c26dbd195 by a merge
(b4a78056) (MEASURED: `git merge-base --is-ancestor` each, exit 0). src/data/MANIFEST.json not moved.
It does NOT hold DV70, the weapons' facingDir or the marks painter's blade: the union is the trial's.

### 0. MEASURED (the gate ruled at 10:08 PM; THE WHOLE npm test: NOT RUN, it is the trial's)

- tsc: `npx tsc --noEmit -p .` exit 0 on af213ec0.
- tests/scenes whole (`nice -n 15 npx vitest run tests/scenes`), 11:13:50 to 11:17:23 PM on af213ec0, the data as
  it stands (field_zoom_start 1.00): **151 files passed of 151; 810 tests passed, 0 failed** (211 s).
- The quick list (the command of every hand-in of mine), 11:17:23 to 11:25:21 PM on af213ec0:
  **342 files passed of 342; 4,799 tests passed, 0 failed, 44 skipped, 1 expected fail** (476 s).
- `nice -n 15 npm run build`: exit 0 at 11:25:36 PM on af213ec0 (dist 3,727 files, 137,118,285 B, 0 paths not
  relative, 0 outside addresses that could be loaded).
- Beside those three, which ran one after another: reading files, reading addendum 037, `git ls-remote`, this
  report's draft. Nothing written under src/ or tests/, no browser, no other vitest.
- THE CLOSER VIEW (the rule of 7:56 PM), with the one line `field_zoom_start` 0.75 laid over
  src/data/settings.json, committed nowhere and put back (`git status --short` empty after):
  - before the cures, on 6b96135a: tests/scenes **8 files failed, 14 tests failed, 792 passed**
    (out/work/scene/cap/closer-075.log);
  - after them, on 7e3b2a71, 11:03:23 to 11:05:57 PM: **1 file failed of 151; 2 tests failed, 808 passed**
    (out/work/scene/cap/closer-075-cured2.log). The two are the stored rides la1-1-death.json and
    la1-1-death-revive.json of tests/scenes/level/marks-under-rider.test.ts, l.141 `expected 0 to be greater
    than 0`: played at a view the ride was not recorded at, the knight meets no danger mark before he dies
    (0 steps with a mark listed of 12,957 and of 14,059; at 1.00 it is 1,956 and 2,023). No mark was listed
    over him. NOT CURED BY ME: the rides are recorded anew once on the T50 trial (addendum 036, rule 10) and the
    test is the guard against an empty field; it will be red on a tree that holds DV70 until then.
  - af213ec0 differs from 7e3b2a71 by that one test file alone (below); it was not run again at 0.75.
- PICKS of the scene: 198 (`node tools/picks.mjs`, counted, work/PICKS.md put back).
- Disk: 3,426 MB free at 11:25 PM (`df -m`).

### 1. WHAT IT HOLDS

1. THE PRIVATE PAIR IS UNDONE (the ruling of 10:44 PM). src/scenes/level/aim.ts is one line:
   `aimWay(state) = rider.faceTold !== undefined ? { x: rider.faceTold, y: 0 } : rider.dir`. No line of the scene
   reads rider.own for it; AIM_FROM_THE_PRIVATE_PAIR is gone. Every place of the scene that knew two sides reads
   it: the quiet mark's angle (model.ts l.2465), the sweeps' sense (l.1167, l.3528), the Charge's block (l.1340),
   the Lance's and a blow's angle (l.3564, l.4066).
   RED FIRST: 2d0464aa, tests/scenes/level/aim-way.test.ts 7 failed, 4 passed of 11 (the bed lays the private
   pair a quarter turned from rider.dir; and the lead's test, "a told side with a ride straight up: the mark
   lies level to the told side"). CURE d17e31e9: 3 files, 17 passed.
2. THE QUIET MARK GOES WITH THE BAR UNDER HIS MOUNT (addendum 036, rule 8). model.ts `mountBarHidden(state)`
   (health 0 or the rider down, or the Revive prompt) is the one rule of the bar and of the mark.
   RED FIRST df561a0d (1 failed, 11 passed of 12); cure 6b96135a.
3. THE LEAD'S LINE OF 10:57 PM: MY LAYER DOES NOT DIM THE ITEM (warning, facing). The scene multiplies nothing
   by Effect brightness: it hands `sink.brightnessPct` to the painters, and the dim inside a danger mark lays a
   second time only a look whose painter says `dimInMark`. Held by the new
   tests/scenes/level/facing-mark-plain.test.ts (2 tests): the item is the same under Reduce motion, every
   Flashing word and Guide arrows off; inside a live danger mark, under every Effect brightness, its painter's
   part reaches the picture ONCE at the strength asked, with a red control (a listed look is laid twice, the
   second at `effect_in_mark_alpha`). No cure was needed, so no red of the scene stands before it.
4. THE BOSS BUILDER'S ROW J 59 (the lead's mail of 11:09 PM): ALREADY HELD. CUT_BEHIND (footprint.ts l.41) is
   `['lane', 'stampede', 'chevrons']` since 1ea9539d, which is in the taken bec6f8fe and not yet in main
   (MEASURED: `git merge-base --is-ancestor`); model.ts l.3809 cuts by it; tests/scenes/level/hazard-mark.test.ts
   l.272 on holds the list and the cut of every kind. His reading was of main.
5. THE CLOSER VIEW'S ROWS (the rule of 7:56 PM; addendum 035, rule 3). demoScene and capScene take the zoom a
   field starts at. Laid at ZOOM_NONE by name, not being about the view: ground-layer's bed, view (2 tests),
   seam (1), map-walls' bed, model (the shake's amounts; the sizes), screen-shake-door's bed. The causes: at a
   closer view the demo's marks lie across its solids, so the view lays the 20 parts of a line's cut about a
   solid that the table does not give (the counts 560/540, 568/548, 438/418); no window is larger than the map
   at 0.75; a hand stands during the elite's cue at 0.75 (coming.test.ts now reads the picture's own moment and
   camera). ONE MORE TEST where the rule reads the view: screen-shake-door, "at a closer view (every row of
   field_zoom_start_choices): the move is the plan's amount times the zoom; the roll is the same angle".
6. TESTS THAT TURNED THE KNIGHT BY HIS PICTURE'S SIDE ALONE turn rider.dir with it (run.ts, `rideLevel`):
   charge-seams (3 places), seam-marks, seam-rider, weapon-shapes (2). They were red under the undo, rightly.
7. marks-under-rider: the knight's own quiet mark is held under him like every mark and is NOT counted as a mark
   the ride put on the field (with the painter laid it is listed at every step, and the guard against an empty
   field would have passed on it alone).
8. THE DEV PAGE'S AIM RIDE and src/scenes/level/dev/aim-stills.mjs (8b1249ca, e451bad4): each forward weapon
   carried alone, ridden right, up, down and aslant; the script proves the panels of a sheet differ or exits 1.

### 2. PICKS (198 of the scene; one new, one gone)

- NEW, model.ts at the quiet mark (addendum 036, rule 8: "hidden where that bar is hidden, by the scene's rule
  for that bar"; "No setting for the player is added"): the player's Health bar under mount turned OFF, and a
  pack with no health mark, do NOT take the mark away (rule 7 has it "always" point where the weapons strike).
  To undo: `this.mountBarOn &&` before the rule's call.
- GONE: AIM_FROM_THE_PRIVATE_PAIR.

### 3. NOT DONE

- The whole npm test: NOT RUN (the trial's, by the ruling of 10:08 PM).
- The stills of each forward weapon up, down and aslant beside the knight: owed at the cut, mailed apart; the
  ones made so far are of a probe (the weapons' c6b6d5ce patch over main 054cb0ea) and are STATED.
- The two stored rides at 0.75 (0 MEASURED above): the trial's recording.
- Frost Horn's cone is painted OVER the knight when he rides up (seen on the probe's sheet; T51, my pick: its
  sector joins SHAPES_UNDER_THE_KNIGHT).
- The 6, 7 and 8 pixels by 1 of 255: the cause is not named (a row of T51, by the lead's word).
- Addendum 037 (Level Up): read; no row of it is the scene's ("no new door of the scene").

## T50: THE GROUND CAP, AND THE WAY HIS FORWARD WEAPONS GO IN THE SCENE (written Dec 5, 10:36 PM MT by my clock; a hand-in)

Branch agent/scene-cap, sha bec6f8fe5a50205bfc26b17a40d6272ecf3536aa. It holds main 054cb0eab64119687111e5304adfd9751b198574 by a merge
(84da241c), the marks painter's agent/world-marks-word 2f0fd331 by a merge (e17d4985, the lead's yes of 10:01 PM)
and the knight's painter's agent/knight-aim 344e1b0e by a merge (7cf3fc10, the lead's word of 10:08 PM).
Main had not moved at 10:25 PM (MEASURED: `git fetch origin main; git rev-parse origin/main`).
src/data/MANIFEST.json not moved.

### 0. MEASURED (the gate the lead ruled at 10:08 PM; THE WHOLE npm test: NOT RUN, it is the trial's)

- tsc: `npx tsc --noEmit -p .` exit 0 on bec6f8fe.
- tests/scenes whole (`nice -n 15 npx vitest run tests/scenes`), 10:23:43 to 10:27:12 PM on bec6f8fe:
  **150 files passed of 150; 806 tests passed, 0 failed** (207 s). Beside it: reading only (no file written
  under src/ or tests/, no browser, no build).
- The quick list of the parts that walk the picture (the command of every hand-in of mine: tests/scenes/level,
  no-clock, world/floors, sheets, marks, effects, rider, bodies, and the contract's and the lords' tests of
  the picture), 10:27:37 to 10:35:31 PM on bec6f8fe:
  **341 files passed of 341; 4,795 tests passed, 0 failed, 44 skipped, 1 expected fail** (472 s). Beside it:
  reading, a scratch file under /tmp, this report's draft, one mail to the marks painter; nothing written
  under src/ or tests/, no browser.
- `nice -n 15 npm run build`: exit 0 at 10:35:45 PM on bec6f8fe (dist 3,727 files, 137,118,381 B, 0 paths not
  relative, 0 outside addresses that could be loaded).
- THE PAGE, the cap (dev page from source, the game's packs, the machine's Chromium, LA1.1 seed 20261202;
  `node src/scenes/level/dev/ground-textures.mjs`):
  - BEFORE the cure (3,000 steps, exit 1): from 0.75 wide 2 textures at once (512x512 and 1024x1024), ipad 4,
    phoneUpright 2, phoneSideways 2; from 1.00 one at once, but over the rectangle's step in 11 to 67 pictures.
  - RED, the whole ride (ipad, 18,000 steps, exit 1, ended 9:38:55 PM): from 0.75 4 at once, 865 of 865 ground
    pictures over a step, greatest rectangle 671 by 672 px; from 1.00 2 at once, 311 over a step.
  - AFTER (3,000 steps, the four windows, both starts, exit 0 at 10:00:32 PM): at most 1 at once, 0 over a
    step, 0 standing with no ground look; sides in steps of 128 (384 to 768).
  - GREEN, the whole ride on the cap's final code e17d4985 (`--windows ipad --label green`, 10:07:46 to
    10:20:27 PM, exit 0; src/ untouched while it ran, a file no one imported and tests were written beside it):
    from 0.75: 900 pictures, 865 with the ground looks shown, at most 1 texture standing, sides {640x640: 574,
    512x512: 184, 768x768: 97, 640x768: 4, 512x640: 3, 640x512: 2, 768x640: 1}, 0 with no ground look, 0 over
    the rectangle's step, 0 shown and drawn into none, greatest rectangle 671 by 672 px (step 1620), buffers
    1.6 MB. From 1.00: 900 pictures, 862 shown, at most 1, sides {512x512: 644, 640x640: 164, 384x384: 53,
    384x512: 1}, 0, 0, 0, greatest 591 by 591 px (step 13900), buffers 1.0 MB.
    The aim's commits after e17d4985 touch model.ts, kinds.ts, aim.ts and no file of the cap: the page was NOT
    measured again on bec6f8fe (STATED: `git diff --stat e17d4985 bec6f8fe -- src/scenes/level`).
- THE LOOK DID NOT MOVE to the eye; it is NOT the same bit for bit in three stills of eight. The censer's
  smoke before and after, at 100 percent, the four windows from 1.00 and 0.75, step 3000 (`--compare
  before,after`; the script PROVES the stills differ where they should: its control, two stills of one label
  that show two views, differ in 3,145,600 pixels): 0 pixels differ in five; **6** (ipad 1.00), **7**
  (phoneSideways 1.00) and **8** (wide 0.75) differ in three, each by 1 of 255 on one channel, each inside the
  ground looks' rectangle. Cause UNKNOWN. Ruled out by measure: the frame and the projection (91788ebe made
  them the engine's own and the count did not move), the texture's scale mode. STATED reading: the engine's
  filter samples its pool texture a float's error off the texel centres where mine does not.
  Sheets (before | after | the pixels that differ in white), out/work/scene/ground-cap/PAIR-before-after/,
  eight files of 642,364 to 1,243,901 B, attached to the mail.
- SEEN by me, all eight: the mounted knight on grass and flagstones inside the censer's ring of eight pale
  see-through curls of smoke with a darker rim; left and right the same to my eye; the third panel black but
  for 6 to 8 single white pixels in three sheets. A FAULT I see in one (phoneUpright 0.75): the Lance's orange
  beam is painted over the horse's legs. That is the old layering, on main bb9f84f1; this rev cures it (row a).
- PICKS: 198 of src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, 10:35 PM on bec6f8fe; 194 at
  dee1a915; work/PICKS.md put back with `git checkout`).
- Free space of my disk: 3,553 MB (`df -m .`, 10:35 PM).

### 1. What the rev holds, a line a thing (red first; the commit named)

THE GROUND CAP (the lead's order of 8:18 PM):
- The ground looks' layer is drawn into ONE texture the scene owns (src/scenes/level/ground-cap.ts), no larger
  than the layer's rectangle on the screen rounded up one step (ground-step.ts, CAP_STEP_PX 128, a PICK), and
  none stands where no ground look does. Red 9713e6fc, cure 1ea9539d, the frame's bind 91788ebe.
  paint.ts untouched. The engine's names used are its typed public ones (renderer.renderTarget.bind,
  getBindState, finishRenderPass; globalUniforms.push, pop; RenderTexture, RenderContainer, Rectangle): no
  inner name.
- A CLASS ADDED to a list another part's test may read: the picture's box now holds children labelled
  'ground cap turn' (two) and 'ground cap shown'.
- The maker's word `chevrons` in CUT_BEHIND (the lead's 8:05 PM), with the marks painter's test cure merged.
- A barrier told lowered on the very tick of its `until` no longer ends before its time (gone-barriers.ts);
  LOWERED_IS_SPENT stays false. The Pike Wall cure stands as taken.

THE AIM (the lead's orders of 10:01 and 10:08 PM; Brandon's word of 9:31 PM). Red 2e3e4cd8 (7 failed, 3
passed), cure 5bb1510c; the breath: red 30c84cce (1 failed, 10 passed), cure bec6f8fe.
- (a) THE LANCE'S BEAM UNDER THE KNIGHT: the look knight_lance (and unbroken_charge) of form capsule joined
  SHAPES_UNDER_THE_KNIGHT; tests/scenes/level/under-knight-shapes.test.ts holds four rows now.
- (b) THE PLACES THAT KNEW TWO SIDES, each read against a way of any direction (src/scenes/level/aim.ts:
  aimWay, angleOfWay, aimAngle):
  1. the sweep's sense (which way the Greatsword's arc is swept): by the way's angle now, two places;
  2. the Unbroken Charge's block: its angle is the way's;
  3. a blow's angle where the event tells none: the way's;
  4. a hit on the knight with no body that dealt it: thrown against the way.
  LEFT TWO-SIDED ON PURPOSE: the knight's picture flip (rider.facing is his picture's side, the weapons
  builder's word); the tie of an elite going off (it matches the app's cue, src/ui/edge-marker.ts leavingOf).
- WHERE A FORWARD WEAPON'S PICTURE BEGINS: the breath's second place is the knight's painter's
  `aimAt(knight, now, way, 'muzzle')` for the breath's OWN direction (its sector's dir), live and kept, so a
  kept breath begins where it went. muzzle.test.ts follows (its bed lays the sector's dir to the side faced).
  The scene has no other forward weapon whose picture begins at a point of the knight's: the Lance's beam, the
  Charge's block, the Greatsword's arc and the rest are drawn from the rules' shape itself.
- (c) THE QUIET MARK, the scene's half: one item (kind warning, look `facing`, id FACING_MARK_ID, the
  knight's shown place, angle = the way's, his radius, flags 0), listed among the floor's things, under the
  first danger mark and every body, by ONE switch (kinds.ts, FACING_MARK), and only where a painter is
  registered for the look by its own name. NOTHING IS DRAWN YET on this sha: the marks painter's painter
  (agent/world-marks-facing) and the data's names (addendum 036) are not on main. NO STILL of the mark.

### 2. PICKS of this rev (each marked PICK in the code with the plan's file and line)

- AIM_FROM_THE_PRIVATE_PAIR (aim.ts): until the rider's step writes rider.dir, the scene reads the rider's
  private pair (own.dirX, own.dirY) first, then rider.dir, then (facing, 0); where the player tells a side
  (faceTold) that side stands. The lead's ruling of 10:10 PM allows the pair "until the write stands"; the
  weapons builder's mail of 10:15 PM says do not read it. My pick is the lead's; ONE LINE to undo.
- The Charge's capsule goes under the knight with the Lance's (the same beam along his way).
- The quiet mark's place among the floor's things (after the ground looks, before the first danger mark).
- A hit with no body is thrown against the way he rides (it was: against his side).
- CAP_STEP_PX 128. The look `facing` is NOT in WARNING_LOOKS / casesOf('warning') (as the roar's gust: an
  item of the scene's own; tests/world/marks/looks.test.ts holds WARNING_LOOKS equal to the marks' cases with
  a card, and cardOf throws for this look). The marks painter is told.

### 3. NOT DONE (each named, none hidden)

- THE WHOLE npm test on this sha: NOT RUN (the lead's ruling: the trial's).
- THE STILLS of each forward weapon riding up, down and aslant: NOT in this sha. The weapons' aim rule is not
  on main 054cb0ea (it is on agent/weapons-aim-proof c6b6d5ce, a branch for reading only), so on this sha every
  forward weapon still goes to a side and a still would show nothing new. They follow in my next sha.
- THE CLOSER VIEW's eight rows (the lead's 7:56 PM) and which of my tests lay a view of 1: NOT in this sha;
  measured and said before the cut.
- The ghost layer (the picture kept before a cut) keeps the engine's AlphaFilter: one more texture may stand
  for the length of a cut's fade. A resolution other than 1: unmeasured.
- The three stills' 6 to 8 pixels: cause UNKNOWN (above).
- O1693 (the pale warning mark over Castellan Vane's legs), a still of a lord's live bolt line, the Skylord's
  block row (waits on agent/boss-2), the rows that end `spent` and vanish in a step: T51.
- Backlog as it stood at dee1a915: R115, the ice's form, O1452, paintCut (agent/scene-paintcut 5a42ad9b), R129,
  B668, markOver's fill, O1194, O1336, O1378, O1620, O1697, the standard's health item, the Gargoyle aloft,
  the model.test shake doubt at the closer view, FORMS_OF_KIND a PICK. The app calls none of the five Display
  doors (O1675 to O1679).

## T50: THE CONTRACT'S T49 WORDS READ, THE GUST'S SETTLE, THE PIKE ROW'S BOX, THE LOOP CURE MERGED (written Dec 5, 9:15 PM MT by my clock; a hand-in)

Branch agent/scene-t50, sha dee1a915c3f35d8b929cfb54bcdae37569860854. It holds main
bb9f84f150ca31cc1bc0f703a460adb27c46fc08 by a merge (be0ffa67) and the loop cure 834eeabf by a merge (32609540);
main had not moved when the run ended (MEASURED 9:14 PM: `git fetch origin main; git rev-parse origin/main`).
src/data/MANIFEST.json not moved.

### 0. MEASURED

- THE WHOLE RUN, ALONE, on dee1a915 (`nice -n 15 npm test`, then `nice -n 15 npm run build`), 8:02:08 PM to
  9:14:31 PM MT: plan-values check passed, tsc 0, vitest **1,476 files passed of 1,476; 23,571 tests passed,
  0 failed, 103 skipped, 8 expected fail, 15 todo** (4,319 s); `npm run build` exit 0 (dist 3,727 files,
  137,108,994 B, 0 paths not relative, 0 outside addresses that could be loaded). Beside it I did only light
  work and say so plainly: reading files, writing scratch files under out/work (git ignores it), two mails (8:20 and 8:30 PM),
  two `git fetch` of main. No vitest, no browser, no build beside it. Nothing under src/ or tests/ was edited.
- A whole run A, 7:13 to 7:17 PM, was thrown away (I worked beside it and cut it; both times named).
- The quick list on the same tree before it, 7:53 to 8:01 PM: 335 files, 4,305 passed, 44 skipped, 1 expected
  fail, 0 failed.
- PICKS: 194 of src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, 8:02 PM on dee1a915; 170 at T49;
  work/PICKS.md put back with `git checkout`).
- Free space of my disk: 3,752 MB (`df -m .`, 9:14 PM).

### 1. What the rev holds, a line a thing (each red first unless said; the commit named)

- The Rallying Roar's gust handed to the marks' painter, tell and strike (83e8d8b1), and ITS SETTLE (08a00efd, on the landed main; red first: "LA1.6 Warlord, tick 523, alpha 0: one gust at rest: expected +0 to be 1").
- held(look, form) (36c86db8). setDamageNumbers (2ece76a1), fieldDamageNumbers (2a64e522), setScreenShake
  (7953e4b0), setMountHealthBar (dd50d85c): the scene's doors of the Display group.
- The numbers' stack with its cap (f2530833, 264c6beb, ef4824ad), and its sheet's script (ede79d8f).
- The health bar under the mount: stand-in and sheet (dfbaf187, d5f9221c), then wired (dd50d85c).
- FLOORS 37: the Block Drop's shadow item (cc6008d9). The Gargoyle aloft: NOT built (he has no picture yet).
- FX 40: the Great Barrel on its spot, its burst, the blast of each keg (46c87b50); the keg in the air and the
  keg set on the ground (5531ce85); the rolling keg of the Fuse Roll (383f36fd).
- MARKS 27, the scene's piece: the Reduce Motion bit on every hazard and warning row (5b1fd7ff).
- THE LENT LINE: tests/world/marks/rim.test.ts l.120 (0bd4e4fd), lent by the lead's mail of 5:15 PM for one
  change: the count of rows of kind health skips the look `mount`. Nothing else of tests/world/marks is touched.
- The ring's fade at every end of a ring, read from ringFell (49d3498c; the lead's row of 5:23 PM).
- A dead enemy's item says whether the body died aloft: `state` 'aloft' where DeadBody.air is set (8b8335d4;
  the lead's row of 6:00 PM; bodies.ts DEAD_ALOFT). The doc line of src/contracts/world.ts is ASKED of the
  contract builder (6:06 PM): WorldItem.state says today "absent ... on a dead body".
- A boss's part inside its boss's own body circle is laid right before its boss (de2507cb; the lead's ruling
  of 6:19 PM on the Warchief's standard laid over him). tests/scenes/level/part-under-boss.test.ts, red first:
  "wide, alpha 0: on his place: expected [ 7, 36 ] to deeply equal [ 36, 7 ]".
- A boss's item says where its body is and the tick that word began (9a11eaa0; the lead's row of 6:57 PM, IN):
  DrawItem.pose (Enemy.pose: 'air', 'out'; nothing on the ground) and DrawItem.poseSince. The two fields of
  WorldItem are ASKED of the contract builder (7:08 PM); until then a painter reads them through a cast.
- The part under its boss, held on the real ride (1de7166e): LA1.6 Warlord, seed 20261202, a part's item read
  125,932 times inside his circle (113,881 on his very place), 17,588 outside; red control on the model of
  8b8335d4: "tick 241, alpha 0, part 2: inside his circle, right before him: expected 1 to be -1".
- THE LOOP CURE (834eeabf, handed in 7:38 PM, its own section below) is merged here (32609540).
- THE PIKE ROW'S BOX IS THE BOX OF ALL ITS STANDING PICTURES (dee1a915; the lead's row of 7:45 PM, red first).
  tests/scenes/level/pike-row-box.test.ts, 4 tests on the la1 pack with the floors' raised painter; red on
  493dc96a, 3 of 4 (MEASURED 8:01 PM with src/scenes/level stashed): "wide: expected [ undefined ] to deeply
  equal [ 'under', 'over' ]" (the knight behind the row's middle was under nothing), the same for a row turned
  a sixth of a half turn, and "expected undefined to be defined" (a danger mark under the row's west end
  thinned nothing). Cause: the floors' raised painter lays a standing row as one picture a clump (15 for
  Vane's row) and the scene took the LAST picture alone as the solid.
- THE CONTRACT'S T49 WORDS, read by the scene on the landed main (bb9f84f1; commits 703b3b02, 81fee1d4, 4c34bec7, 493dc96a), each red first:
  the gust's settle (gustSettleStepOf, gustSettleReachL of the marks' painter); BossFight.entryMarks by
  entryMarksOf; Barrier.what, Barrier.from and the event barrierEnded; Hazard.mouth and Hazard.flown;
  WorldPainter.wholeOverFoes.

### 2. The reds I made and what I had not run

- seam-bodies red: made at f2530833 (the numbers' stack), found 4:37 PM, cured. I had not run that file.
- tests/world/marks/rim.test.ts red: made at dd50d85c (the mount bar is a row of kind health, look `mount`,
  id 0), found by the quick list at 5:14 PM. I HAD NOT RUN the marks' folder after dd50d85c. Cured by the lent line.
- tests/scenes/level/seam-rider.test.ts: its "on him alone" for the Reduce Motion bit is now him and every
  hazard and warning row (5b1fd7ff).

### 3. PICKS and readings to name (the count: 194 of src/ and tests/scenes/level by tools/picks.mjs; 170 at T49)

- The mount's bar: length = contact_shadow_w_L (0.75 L), height 0.1355 L (MEASURED from FACTS), top on the
  shadow's lower edge, corner radius 0.2743 L; the item's look `mount`, kind health, id 0; no Revive prompt
  drawn; the level-up hand and chest panel: drawn with it.
- The numbers: NUMBER_CLEAR_PX = 2 is canvas pixels; the ruling's three numbers are named in kinds.ts and have
  no plan row; a number in flight holds its body's look in held(); the stack is laid on the tick by that
  tick's painters; the drop shadow.
- setScreenShake: the whole is the setting's start.
- The kegs (kegs.ts, header): the let-go tick; what a keg is; the barrel among the bodies by its foot; the life
  of a burst asked of the effects' module by name (`greatBurstLifeTicks`, `kegBlastLifeTicks`); a strike of a
  ring gone from the state is drawn from where it stood last (86 of the ride's strikes); a keg set off early
  is held only by the hand-laid test (0 on the real ride); keg_lob's x2, y2 = the owner's place at the scene's
  first sight of the ring (the contract hands no lock place); keg_set from the tell's FIRST tick (Bo3's
  wind-up "0.8 s inside the tell" is a note in the data; the rules run no clock of it); none on a Fuse
  Roll's end ring.
- The rolling keg (kegs.ts, header, rollOf): the lane is the printed mark's box; the front point is as far
  along the heading as the live shape reaches; no keg in the tell; between two ticks it lies between the
  front of the tick before and this tick's; among the bodies by its front point.
- The ring's fade: bossKilled is read beside ringFell (the same tick wherever both are sent), so a stream with
  no ringFell (TELLS_NEW_EVENTS off, a test's hand) still fades; a ring that never locked fades nothing.
- fight.own READINGS, by name: the Warlord's `attack`, `phase`, `from`, `until`, `banner`, `gust` (roar-gust.ts;
  one row to the contract builder); the Skylord's, unchanged: `attack`, `hazard`, `phase`, `blocks`, `gone`.
- The dead body aloft: the word rides WorldItem.state (a dead body's item had none); to undo, one line of
  layDead. If the contract builder gives it a field of its own, it moves in one commit.
- The part under its boss (model.ts, heldParts): the boss of a part is Enemy.parent and, where none is
  written, the fight's body (BossFight.enemyId); inside = the part's own place nearer the boss's than his body
  radius, in the picture listed; only where the two lie at one level of the order (a boss aloft, a part that
  winds up: as before); the part takes its boss's height in the order, so a body between the two by its feet
  lies under both.
- The boss's pose: a body of the form `boss` alone (a giant, a part and a helper say neither); 'under' is
  handed on as written; the step is given for the ground too; the names `pose`, `poseSince` are mine.
- The T49 words: (1) an entry mark is listed for as long as the fight carries the word (form ENTRY_TELL before
  liveAt, ENTRY_LIVE after); the bag readings stay as the fallback for a fight that carries none. CORRECTED: on
  main bb9f84f1 the Warlord, the Bombardier and the Skylord DO write BossFight.entryMarks (STATED: `rg -ln
  entryMarks src/sim` names warlord.ts, skylord.ts, bombardier.ts); my earlier line "no boss module writes it"
  was read on an older tree. (2) LOWERED_IS_SPENT = false (gone-barriers.ts): an end told 'lowered' is read by
  the old two-tick reading (early = shattered), see NEEDS. (3) Hazard.flown is read as the way behind the
  capsule's second end at the tick. (4) wholeOverFoes is read beside the round-raised-solid stand-in, which
  stays until a painter says the word (none does: STATED, `rg -ln wholeOverFoes src` names the contract, the
  README and my model.ts alone).
- THE PIKE ROW'S BOX (model.ts decideGives, measure.ts turnedBoxOf): no painter's word says how many of a
  solid's pictures stand. The stand-in: a solid of class barrier whose shape is a capsule takes the box of
  EVERY picture its painter lays (GiveWay.flat 0); every other solid keeps the old reading, the LAST picture
  alone (flat = pictures - 1). To undo: one line (allStand). The need is listed below.
- FORMS_OF_KIND stays a PICK.

### 4. NOT DONE, and needs

- A NEED (the rolling keg is built on a stand-in): the Bombardier writes no Hazard.mouth or Hazard.flown for
  the rolling keg (STATED: read in the T49 trial head 06dea629, src/sim/boss/bombardier.ts names neither).
  The scene reads the front from the hazard's own shape on its printed lane box; no bag is read.
- A NEED: every field.lower of src/sim is called with no word (STATED: the lords' frame.ts, skylord.ts, the
  ridges, the elites), so every early end of a barrier is told 'lowered'. Read as spent, the lords' pike
  rows would stop sinking (the lead's ruling of 9:29 AM (4)). The owners say 'shattered' where a thing breaks;
  then LOWERED_IS_SPENT turns true in one line.
- A NEED: addPart (src/sim/boss/role.ts) writes no Enemy.parent, which contract 3A3 gives a part ("the id of
  the body that holds it"). The scene falls back to the fight's first body: right for the Warlord, a guess for
  a part of a second body of a shared bar.
- A NEED: the Skylord's block says no Barrier.what (only the lords' pikes and the elites' ridge do), so the
  falling block's item carries none.
- A NEW NEED: a painter's word for how many of its pictures stand (or that all do). Until it is said the scene
  reads class barrier + capsule as "all stand" (the pike row's box above).
- A FINDING: the floors' one painter of the look `barrier` serves pike rows and blocks, so wholeOverFoes on
  that painter cannot tell them apart; the word wants a painter of the block's own, or the scene's stand-in stays.
- roundBlockRadius (skylord-blocks.ts) stays until boss-2 is on main.
- The Gargoyle aloft (FLOORS 37): waits for his picture.
- The app calls none of setMountHealthBar, setDamageNumbers, setScreenShake, setBrightness, setBlood yet (the
  mapper's rows O1675 to O1679): the doors stand on my side; the callers are the app builder's. His answer on
  the ONE test of the Display group: not received.
- Numbers over the knight and over his bar: Phase 3 look rows, the lead's.
- No still of the ring's break at an escape: the floors builder's sheet 41, made again, is its proof.
- The whole jpegs of the evolved big_hits sheets are over 3,000,000 B and were never attached; the PART pngs were.
- The marks painter's note of 7:27 PM (MARKS 31, e1babfbc: a `warning` row of look capsule, form tell, mark
  `stampede` wears the chevron train from the row's first end toward its second): NOT acted on. No order of
  the lead names that row for the scene yet, and the scene lists no such row today (STATED).
- THE CLOSER VIEW (the lead's low note of 7:56 PM, my eight rows at field_zoom_start 0.75): NOT in this rev;
  the round after. READ, not run (STATED): the doubt of model.test is the TEST's bound and no fault of the
  scene. model.ts l.2342 to 2345: the move is trauma x maxL x min(1, zoom) (so that it keeps its share of the
  window in a closer view, the ruling of Dec 4, 1:01 PM), the roll is trauma x maxRad x noise with no zoom in
  it: the picture rolls by the SAME angle at 0.75 as at 1.00. The test reads the trauma back as
  amplitudeL / maxL, which is the trauma only at a view of 1 and over; at 0.75 it reads three quarters of it,
  so the bound comes out a quarter too tight (the rider and field builder's own figures agree: 0.00785 / 0.75 = 0.01047, over the 0.01036 got). Cure, with the eight rows: the bound
  divides by min(1, zoom) too, and ONE more test of the shake at the closer view.
- Backlog, unchanged: R115, the ice's form, O1452, paintCut (agent/scene-paintcut 5a42ad9b), R129, B668,
  markOver's fill, O1194, O1336, O1378's stored rides, O1620, the standard's health item.

### 5. Said after the run began (mails of 8:05 to 8:40 PM), none of it in this sha

- THE GROUND CAP (the lead's high row of 8:18 PM): a child over this sha; red first; its own section when handed.
- The eight closer-view rows, the word `chevrons` in CUT_BEHIND (footprint.ts l.38, in the round the
  contract's word rides), O1693 (the pale warning mark over Castellan Vane's legs at a tell of his sweep): after it.
- THE SKYLORD'S BLOCK ON boss-2 99a55400 (the roles' builder's line of 8:30 PM, answered 8:30 PM; his yes of
  8:40 PM; STATED, nothing run against boss-2): (b) a block told 'shattered' is drawn shattered; one told
  'lowered' falls to the bag's gone[n].ended as today, so a time that is over and a signature's take are
  drawn spent: read as it is, the role builds nothing. (c) a block a Swoop's lane ends at is lowered and
  raised again in ONE tick under a NEW barrier id: today the scene would list the old id as a block that went
  and give the new one a new `since`. MY ROW for the round boss-2 lands in, red first: a barrier that went in
  a tick in which blocks[] still holds its number under another solid is no end, and the new barrier's item
  keeps the old one's `since`. Readings: blocks[n].id and blocks[n].solid alone, both already listed.

## THE LOOP CURE: THE ROUNDS A DANGER MARK IS ASKED UNDER A SOLID'S BOX ARE BOUNDED (written Dec 5, 7:38 PM MT by my clock; a hand-in)

Branch agent/scene-markunder, sha 834eeabffd7bb4c2f8c198377a2bd16bc3a3ae28: ONE child of trial/t49c
c95ca20446fd6522cb96f7d7aa1019deab13071d (MEASURED: `git log -1 --format=%P`), the tree main bb9f84f1 holds.
Three paths: src/scenes/level/mark-under.ts (new), src/scenes/level/model.ts (markUnder moved out, 2 lines
in, 25 out), tests/scenes/level/mark-under-rounds.test.ts (new, 4 tests). src/data/MANIFEST.json not moved.

THE FAULT (found by the rider field builder, 7:15 PM MT; read by the lead on c95ca204 and c2535c66): markUnder
covered a box by ceil(longer side / shorter side) rounds, whatever the sides. decideGives hands it, for each
column of a painted long solid, what stands over the foot between the solid's two sides; where the foot ends
one rounding step past a column's edge that box is 8.88e-16 L wide and 2 L high: 2,251,799,813,685,249 rounds,
and scene.tick never returns.

THE CURE (src/scenes/level/mark-under.ts):
- MARK_SLIVER_L (1/1024 L, a PICK): a box narrower or lower than that holds nothing to hide; markRoundsOf
  gives 0 and markUnder false (the rider field builder's pick).
- MARK_ROUNDS_MOST (64, a PICK): markRoundsOf never gives more, whatever is handed (its last line; a side that
  is no number or without end gives the bound). A box longer than 64 of its shorter side is covered by 64
  WIDER rounds, each over its own stretch of the longer side from corner to corner, so no mark under it is
  missed. A box of 64 rounds or fewer is asked exactly as before: no paint of such a box moves.

RED FIRST, BY A COUNT (MEASURED 7:26 PM, model.ts as c95ca204 has it, out/work/scene/t50/freeze-red.log): the
test's own mock of in-mark.ts counts every asking and throws past (columns + 1) x MARK_ROUNDS_MOST:
"Error: a mark was asked 321 times under one solid: past the 320 rounds the bound allows". 1 failed, 3 passed.
GREEN after the cure: 4 of 4 (freeze-green.log).

THE FOUR TESTS: (1) the bound and the sliver are named; markRoundsOf for every pair of 133 sides (1e-12 L to
7e12 L, 0, -1, NaN, without end, the least float, the sliver and a step under it) is a whole count from 0 to
the bound, 0 for a sliver; (2) markUnder asks a far mark exactly markRoundsOf times for 34 x 34 boxes from
1e-12 L to 3e4 L, and a box held to the bound (1 L by 256 L) finds a small mark at each of 257 places along
it, upright and lying; (3) at each window of phase 1, a long solid three of its radius wide laid at the first
place where its foot ends a rounding step past its last column's edge (searched, not typed; width under
1e-12 L), a mark under its west end: the tick ENDS within (columns + 1) x the bound askings, and the first
column still thins while the sliver's column stands over it; (4) THE SWEEP KEPT: all 80 levels of the 8
lands, every standing solid within 300 L of the start (land 1's pack held, the floors' own painters): no
column over its foot is a sliver and none asks for more than the bound.

MEASURED:
- (4)'s own line: 80 levels, 80,644 standing solids, 80,644 painted, 162,210 columns over their foot, least
  width 0.027430229126423455 L, MOST ROUNDS 10, widest box 2.973579 L. 1.1 s.
- `nice -n 15 npx vitest run tests/scenes tests/no-clock.test.ts` 7:27 to 7:29 PM: 126 files, 713 passed,
  0 failed (freeze-scenes.log).
- tsc --noEmit: 0 on the committed tree.
- THE QUICK LIST on 834eeabf's tree, 7:30 to 7:37 PM, alone: 312 files, 4,231 passed, 44 skipped, 1 expected
  fail, 0 failed (freeze-quick.log).
- NOT RUN: the whole npm test, npm run build. Free disk 3,771 MB.
- PICKS: 172 of src|tests/scenes/level on this tree (170 at T49), the two new ones mark-under.ts l.21, l.33.

THE LEAD'S TWO QUESTIONS OF 7:23 PM (scratch tests, not committed; logs in out/work/scene/t50/):
(a) VANE'S PIKE ROWS: NO SLIVER. MEASURED (vane.log): the lords' own made scene of V3 (tests/sim/boss/lords/
    vane-pikes-after-hit.test.ts's scene: lordFixture, the field's real raise, the knight in the clean
    middle) at LA1.10, ring (0, 0) r 8: two barriers, capsules r 0.4, half length 3.075, at x +-4.525, y 0,
    level. Through the floors' painter of the raised barrier and decideGives's own lines: 2 columns each,
    0.4 L and 0.088 L wide over the foot; no column under 0.001 L, none over 64 rounds.
    SEEN ON THE WAY, NOT CURED, a question below: the box the scene measures for a pike row is 0.516 L wide
    at the row's far end only (x 7.512 to 8.028 of a row from 1.05 to 8.0; `pictures` 15): measure.ts,
    turnedBoxOf takes the LAST picture a painter lays as the solid (its PICK, written for a shadow and one
    picture), and a pike row is fifteen.
    THE OTHER RAISED KINDS OF LAND 1 (STATED, by reading every caller of field.raise in src/sim): boss
    rings (runner.ts) are circles, and a circle has one column as wide as its box: no sliver by
    construction. The other callers are named for lands 2 to 8 (marksman-la2/la4, breaker-la3/la7/la8,
    bombardier-la5, skylord, ridges of LA4, the elites' ridge): not read further.
(b) THE TIMING, 600 steps of SceneModel.tick, one danger mark under the barrier's box, one barrier, nothing
    else (performance.now in a scratch test; timing-before.log on c95ca204's model.ts, timing-after.log):
    - Vane's row (r 0.4, half length 3.075): before median 0.037 ms, worst 2.44 ms; after 0.037, 2.84.
    - the sweep's sliver (a `barrier` capsule of NO length, r 0.5, whose box stands 1.07e-6 L past its
      foot): BEFORE median 8.85 ms, worst 44.4 ms a step; AFTER median 0.026 ms, worst 0.99 ms.

A CORRECTION OF MY 7:21 PM MAIL: it said a raised long barrier can stall. What the sweep measured was a
capsule of class `barrier`; the six slivers it printed were all capsules of no length (hx 0, hy 0), and with
(a) above the reason is plain: a row with a length is measured by its last picture, not by its foot. Whether
any rule raises a capsule of no length is UNKNOWN (STATED: I found none). So the stall is MEASURED for that
shape only, and not for any row a land-1 fight lays.

QUESTION, with my pick: the pike row's box (above). My pick: a row of T50, red first: the box of a row is the
box of all its standing pictures; until then a pike row gives way at its far end's last pike only.

## T50, THE TWO SHEETS FOR A RULING: THE NUMBERS' STACK AND THE MOUNT'S HEALTH BAR (written Dec 5, 4:20 PM MT by my clock; NOT a hand-in: no whole run yet)

Branch agent/scene-t50, sha d5f9221ca933bc3515dbe1e14e30e55a1735063b (holds main c2535c66 by ancestry, MEASURED:
`git merge-base --is-ancestor origin/main HEAD`). tsc 0 at that sha (MEASURED, `npx tsc --noEmit -p .`). No whole
run on it: the rev is not handed in. Every picture is under out/work/scene/ (git ignores it); none is committed.
All stills are of the scene's dev page: THE FIELD ALONE, no HUD (the page has none).

### A. The numbers' stack (the lead's ruling of 2:55 PM), as built beside the cure

Built red first: f2530833 (the stack), 264c6beb (a stack moves as one), ef4824ad (the readers). Script:
`node src/scenes/level/dev/number-stack-still.mjs --windows ipad|phoneUpright --main c2535c66`, LA1.1, seed 1, the
knight kept alive, the same tick of the same ride in both cells. On each cell in bars: pale = numbers in view,
amber = pairs whose laid boxes meet, red = let go by the cap since the ride's start. MEASURED by the script:

| window | setting | tick | bodies in view | as built: numbers, pairs that meet | cure: numbers, pairs that meet | let go | PROVED to differ |
|---|---|---|---|---|---|---|---|
| iPad | all | 40823 (680.38 s) | 100 of 109 | 38, 37 | 31, 4 | 238 | 71,583 px |
| iPad | big_hits | 40823 | 100 of 109 | 3, 3 | 3, 2 | (the same ride) | 2,467 px; off beside it 50,720 px |
| upright phone | all | 33507 (558.45 s) | 101 of 104 | 20, 4 | 20, 2 | 147 | 23,186 px |
| upright phone | big_hits | 33506 | 101 | 1, 0 | 1, 0 | | THE SAME pixel for pixel: the script refused the sheet, none exists |

- The pairs that still meet in the cure, split by the reader (numbersNow): iPad `all` 4, every one two numbers at
  their OWN places whose bodies walked them together after they were born; iPad big_hits 2 (1 walked, 1 with a
  number the stack laid); phone `all` 2 (1 with a number more than half faded, which the ruling lets lie; 1 walked).
- SEEN, iPad `all`: as built is one heap about the knight in which no figure can be read; in the cure each figure
  can be read, a few still touch, and the figures two steps up stand far from the body they belong to. A figure
  still lies on the knight himself, as before. The values differ between the two cells: after the cap lets a
  body's figure go, that body's next hit starts a new small figure (the sum starts anew).
- Only 2 ticks of that ride had 100 bodies in the upright phone's view; under big_hits 58 of the iPad's 160
  crowded ticks had any number in view and 1 had two that meet.
- The second eye's four crops: whether they were made under big_hits is STATED only (I did not make them).
- Files (out/work/scene/number-stack/): Bp-stack-mainc2535c66-ipad-tick40823-all-PART.png 1,545,770 B;
  Bp-...-big_hits-and-off-PART.png 1,533,156 B; Dp-stack-mainc2535c66-phoneUpright-tick33507-all-PART.png
  1,386,188 B. The WHOLE-window sheets are jpeg; the iPad big_hits one is 3,354,195 B, over the proof's limit,
  and is not attached.

### B. The health bar under the mount (the lead's ruling of 3:17 PM: a sheet first, nothing wired)

Built: dfbaf187 (src/scenes/level/mount-bar.ts, `SceneModel.mountBarDev`, null in the game: NOTHING is listed on
a ride; tests/scenes/level/mount-bar-sheet.test.ts, 4 tests, red first), d5f9221c (the page's doors mountBarOf
and mountBarBack, the script). Script: `node src/scenes/level/dev/mount-bar-still.mjs --main c2535c66`.

What the stand-in is (PICKS, each in mount-bar.ts): the marks painter's paintHealth AS IT IS (his word, 3:52 PM),
called with the radius whose mark is as long as the knight's contact shadow (contact_shadow_w_L): 0.2743 L; its
top on the shadow's lower edge (contact_shadow_h_L / 2 under his place). Height, groove, gold rim and the fill's
red are the ENEMY mark's own (one scale; no length-only painter is built; the red is NOT measured against the
HUD's). `under` = listed before every enemy body; `over` = after every enemy body and enemy health mark, under
the knight's own item.

How the sheet is made: a ride of the real rules (LA1.1, seed 1, kept alive, numbers at the setting's start), every
tick from 600 s to 680 s read for the one at which the most living bodies' rounds meet the bar's box; at that
tick the knight, every body and the view are moved together onto another place of the ground (the page's hand,
put back after). The floors are MEASURED: the mean light of the drawn ground about the bar, the bodies not
listed, at each place of a grid of 2.5 L steps out to 15 L that lies on the legal ground and is clear of every
prop, solid and chest by 4 L; the palest and the darkest of them. Two rows (palest, darkest; the row's mean
colour at its left), seven cells: off, UNDER at full, half, a tenth, OVER at full, half, a tenth. Over a cell in
bars: pale = the health asked, red = the fill's drawn length in hundredths of the full cell's, amber = the share
of the bar's pixels shown under the pack.

MEASURED by the script (each cell PROVED to differ from the one before it; counts are pixels of the whole window):

| window | tick | bodies on the bar's box | bar's box px | floors' light of 255 (palest, darkest; places read) | under: shown of the bar's px | under: as over paints them | fill read back at 100, 50, 10 |
|---|---|---|---|---|---|---|---|
| wide | 37759 (629.32 s) | 2 | 60.0 by 10.8 | 133.1, 110.3 (71) | 62 of 100 | 6 of 100 | 100, 50.9, 11.3 |
| iPad | 40793 (679.88 s) | 3 | 73.9 by 13.4 | 136.6, 112.0 (78) | 78 of 100 | 24 of 100 | 100, 49.2, 9.2 |
| upright phone | 40641 (677.35 s) | 1 | 72.3 by 13.1 | 131.0, 106.8 (70) | 99.7 of 100 | 93 of 100 | 100, 49.2, 9.5 |
| sideways phone | 36175 (602.92 s) | 5 | 72.3 by 13.1 | 135.2, 111.3 (66) | 50 of 100 | 5 to 7 of 100 | 100, 50.8, 9.5 |

Differ, cell from the one before it (px): wide palest 352, 72, 86, 550, 154, 126; iPad palest 759, 160, 201, 817,
262, 208; upright phone palest 880, 253, 200, 502, 255, 200; sideways phone palest 443, 163, 48, 875, 217, 182
(the darkest rows within a few px of these; the logs out/work/scene/t50/mountbar-still-*.log).

SEEN, each sheet looked at:
- wide at 100 and at 300 (A-...-at100.png 783,883 B, A-...-at300.png 272,925 B): OVER reads at once at every
  health: a red fill on a dark groove in a thin gold rim with pointed ends. UNDER: a wolf lies across the right
  two thirds of the bar; what shows is a red stub at the left and a sliver of the rim, the same at full, half and
  a tenth to the eye. At 300 the bar's own height is about a third of the wolf's body.
- iPad (B, 799,737 B): UNDER shows the left half, the right half is under a wolf. OVER reads.
- upright phone (D, 769,275 B): only ONE body meets the bar in the whole stretch, so UNDER and OVER are nearly
  one picture there; it is no proof of a pack. A white beast shape stands beside the bar (a body in its hit flash).
- sideways phone (C, 784,595 B): five bodies; UNDER leaves a red speck, nothing to read; OVER reads. An enemy's
  own health mark is in view at the cell's lower right, larger than the knight's bar (its radius UNKNOWN: not read).
- FAULTS SEEN: (1) OVER, the bar lies on the back of the wolf that stands under the horse and can be taken for
  that wolf's own health mark. (2) UNDER, the health cannot be read while a pack presses from below, which is
  when it matters. (3) The two floors of LA1.1 that the grid found differ little (both are grass, one with pale
  paving): light 131 to 137 against 107 to 112 of 255; the bar reads on both. A floor paler or darker than
  these further from the ride's place is UNKNOWN. (4) The white outline about the knight is the rider's own
  picture at that tick, not the sheet's.
- A place of the first run was dropped: before the grid was held clear of props the darkest place on wide had a
  prop over the bar (the under cells showed 102 px against 343 on the palest, and two cells were one, so the
  script refused the sheet). The rule of 4 L came from that.

My pick for the ruling: OVER the bodies, as an enemy's health mark is over them; fault (1) is the price.

### Rows taken since (no code yet)

Floors sheet 37 (the Block Drop's falling item), FX 40 (great_burst, great_barrel in the bodies' depth order, one
test that a keg set off early draws its blast on the barrel's tick), Marks 27 (chevrons way b, in threes), the
gust settle (after T49 lands), zoom sheet 2 (when the field rule is handed to me).

## WHEN A DEAD FIGHT'S LAST PICTURE IS OFF THE FIELD (the sheets' builder's question of 2:33 PM; written Dec 5, 2:51 PM MT by my clock)

Read on agent/scene-t49 f58369b8 (src = main c2535c66 + the scene's T49). STATED = read in the code, not run. The tick
counts are a probe of mine (a scratch vitest file that printed the scene's own functions, 2:50 PM, deleted, not
committed): STATED until a test holds them. Nothing built.

### (1) The body of a boss, a giant, a lord after the record
- The record is the event `enemyKilled` (model.ts, onEvent, case 'enemyKilled'): `moments.killed` (bodies.ts,
  BodyMoments.killed) keeps a DeadBody with `until = tick + deadBodyListedTicks(form)` (bodies.ts l.208).
  Probe: a regular, an elite, a helper 27 ticks (the plan's longest Death clip, 0.44 s); form `giant` 68 ticks
  (boss_death_hitstop_s + boss_death_fall_s); form `boss` 180 ticks (a PICK: the form tells no lord from a boss, so
  both take lord_death_s where it is the longer).
- It is LISTED (model.ts, list, layDead, l.2244 to 2271) only while `now + alpha < until`, only in view (`seen`) and
  only while a painter answers (`lookFor('enemy', look, form)`). What is drawn of those ticks is the painter's
  (src/contracts/world.ts, WorldItem.deadAt: it draws nothing once its own death is spent): UNKNOWN to me per body.
- A LORD: the killing hit is not the record. He stands in state.enemies, alive, through the step `dying`
  (src/sim/boss/lords/frame.ts, lock: lord_death_s, probe 180 ticks) and the scene draws him as a living body
  (kinds.ts, drawnStage). Then `finish` sends enemyKilled and the 180 ticks above begin. So up to 360 ticks from the
  killing hit. STATED.
- THE RUNNER THAT ESCAPES (src/sim/boss/index.ts, leave): removed `faded`, no enemyKilled, and the scene reads no
  `bossEscaped`: he is in no picture from that tick on. STATED. (The Plunderer, no fight's body, is drawn on through
  his gate by gate-leaving.ts until he has crossed.)
- AT THE RUN'S END (the last boss, a lord): the clock stops, so `until` never comes and the dead body stays listed on
  the still field behind Results. STATED.
- The burst (model.ts, case 'enemyKilled': kind `burst`, `look` the dead body's look, `form` its form): 18 ticks
  (LIFE_S.burst). Whether the effects' painter wears the body's frames for it: UNKNOWN, his.
- No corpse lies, no after-image. A flash on the dead item for the flash's length, inside the listing.

### (2) Parts, helpers, marks
- Parts and helpers: clearMade (src/sim/boss/index.ts l.3353) removes them `faded` at the death's or the escape's
  tick, with no enemyKilled: the scene keeps nothing of them; their last picture is the last before that tick. STATED.
  A lord's helpers at his lock (frame.ts, lock, `cancel`): UNKNOWN (not read).
- A body that perished at its own blast (Departure.blast, O1608): kept until recoverUntil (bodies.ts, blasted).
- The boss's hazards are `spent` at that tick; a shape that left the rules' list is listed 6 ticks more (model.ts,
  keptAfter l.372, `keptUntil` l.2832; a mutation line's flash 17). The marks' painter's frames.
- The ring's band: 48 ticks after `bossKilled` (model.ts l.848, arenaBandFadesS).
- A boss's barrier that ended: 30 ticks flat or 9 sinking (gone-barriers.ts); look `barrier`, the floors'.
- Elites taken off at a warning (model.ts, goings): up to the warning's end or 180 ticks. Not a fight's body.
- REDUCE MOTION'S GHOST (view.ts, fade, dropGhost): for 12 ticks after a cut the picture before the cut stands as one
  cached texture made of sprites that wear the frames of that picture.

### (3) The seam: my pick
YES to the scene answering, from its MEMORY and not from its last picture (a dead body off the view is in no picture
and may come into view inside its time): `held(look, form): boolean` on the scene, true while a living body of the
state wears it, or a dead body, a blast body, a going, a gate leaver or a burst of it is not yet spent, or the ghost
stands. It needs one line of src/contracts/level-scene.ts (the lead's). T50, red first, on the lead's word; nothing
of it is built. With it one rule for the caller: let a group go AFTER the scene's `tick` and BEFORE its `draw` of
that tick, never between a `draw` and the render.

### (4) A group let go while a sprite holds its texture
- The view asks `frameOf(name)` anew for every part of every picture (view.ts, picture l.1157, the piece l.1280).
  Null: the part is NOT LAID. That is no stand-in: the stand-in is laid only where `lookFor` answers null for the
  item (table.ts, layItem l.1483). So, STATED: if the group's LINES leave the register with its textures, a living
  body of it shows its stand-in, a dead or blast body is not listed at all (model.ts l.2267, l.2302) and the
  stand-in's burst shows at a death; if the textures go and the line stays, the body is drawn by nothing.
- A pooled sprite keeps its last texture until the next `draw`: there it is hidden (view.ts, hide) or handed its new
  texture (sprite, l.1229). No throw as long as `draw` runs before the next render: STATED, NOT RUN. A render of the
  old stage with no `draw` of the scene before it (a paused loop, a still by window.game.draw() alone): UNKNOWN,
  wrong picture or a throw.
- A place's own window on a sheet (view.ts, `layer.cuts`, a Texture on the sheet's source) keeps the source's name
  until that place lays a piece again; it is hidden meanwhile. Whether that holds memory back: UNKNOWN.
- The ghost's 12 ticks: UNKNOWN whether the engine redraws the cached picture when a texture under it is let go.

## SCENE T49: THE HAND-IN (agent/scene-t49 `f58369b810eed3802ad4f40a2295a1e0617b539b`; written Dec 5, 2:47 PM MT by my clock; a first stamp said 2:48, not read from the clock)

It holds main `c2535c667522c30a533a7c697ab913909764f26d` (T48) by the merge `c5dbf3114e563d5a5a5046c2c916c92a5f154d0c`
(a merge, no rebase, no force; tsc 0 at the merge). src/data/MANIFEST.json is not moved by me.

### The whole run, as it is
MEASURED, `nice -n 15 npm test` then `nice -n 15 npm run build` on f58369b8, 1:40:16 PM to 2:45:31 PM MT, ALONE (beside it I
wrote text into a draft of this report under out/work/ at 1:40 PM and received mails; nothing else ran):
- the plan-values check and `tsc --noEmit`: passed (vitest ran after them).
- vitest: **1,386 files: 1,385 passed, 1 failed. 22,527 tests: 22,403 passed, 1 failed, 6 expected fail, 102 skipped,
  15 todo.** 3,889.05 s.
- THE ONE RED IS MY CHECKOUT'S, NOT THE REV'S: tests/world/kit/ui_kit.portraits.test.ts (KIT 39, O1502, new with T48), its
  row "ships each body as portraits/make.py cut it ...", `ENOENT ... references/approved/MANIFEST.sha256` at l.117 after
  18 ms (no time limit). My sparse checkout holds nothing of references/. I took that ONE file into it
  (`git sparse-checkout add /references/approved/MANIFEST.sha256`, 25,923 B; not all of references/) and ran the file
  alone at 2:46 PM: 1 file, 6 passed, 0 failed, 5.38 s. No second whole run was made. A builder with a sparse checkout
  without references/ meets the same red from T48 on.
- `npm run build`: exit 0 (2:45:31 PM); dist/ 3,720 files, 133,508,658 B; paths not relative 0; outside addresses 0.
- Before it, the quick list on f58369b8, 1:34 to 1:40 PM, alone: 218 files, 2,714 passed, 0 failed, 0 skipped
  (out/work/scene/t49/quick6.json).
- PICKS of src|tests/scenes/level: 170 (`node tools/picks.mjs`, 1:34 PM; work/PICKS.md checked out again).
- Free disk after the run: 4,395 MB (`df -m .`, 2:45 PM).

### NOT DONE
- Zoom sheet no. 2 (four windows, HUD on, the app's page, at the rule's value at 0:05, 2:00, 6:00): waits on the rider
  field builder's rule.
- The contract's T49 words (Barrier.what/from, barrierEnded, wholeOverFoes, Hazard.mouth/flown/mark fuse/tellAt,
  BossFight.entryMarks, WorldItem.lanedAt/what): not adopted; its one sha is not handed yet.
- `roundBlockRadius` stays until the roles' builder's footprint (agent/boss-2 e1320166) is on main.
- The kegs; the gust's row (the lead's 2:46 PM: T50, one child over main after T49); R115; the ice's form.
- The app's call `door.enter(level, levelLooks(level))`: the screens' builder's or the app's (T50).
- O1633, numbers on numbers (the second eye's a2, a3, a5): NOT cured; O1633's number through ANOTHER body's pill: a new row.

### QUESTIONS, each with my pick
1. O1633, a number that would lie on another number: my pick, a number whose laid box would cross a laid number's box
   is moved up clear of it (laidBoxOf; the plan settles no rule for numbers that pile). Nothing built until the word.
2. The faded number of crop a6 reads as lying under the pack: a look to rule; my pick, it stands (the order is right).
3. O1524: the hard edge and the bright tip are the plan's sentence (BALANCE-weapons.md l.1208 to 1210): they stand; the
   greenish ring is UNKNOWN and the effects' painter's.

### Told to other parts in this rev
- R120 moves the knight's item's `look` (the knight's painter, 11:54 AM). The breath's `x2`, `y2` (the effects' painter).
- levelLooks (the sheets' builder and the screens' builder, 1:34 PM).

## AFTER T48 LANDED (main c2535c66 merged at 1:20 PM MT, merge c5dbf311)
- O1636, a held body is laid by its feet (e50dcb47). The second eye's stills b1, b2 (1:21 PM, tree 839ab0a2 = main 1fe21cdc) show the lead's condition: the Giant's soles lower than a frozen hound's feet, the hound over his chest. Cause read in the code: winds(e) put a body in its tell or strike over the pack, and the rules hold a frozen body with its act as it was. Cure: winds(e, now) is 0 while now < e.stunUntil. RED FIRST 1:25 PM, 2 failed of 4 (held-red.log); 4 of 4 after. PICK: a held body warns of nothing (ENEMIES-behaviours.md l.81). UNKNOWN: whether that is all the still shows (no ride made).
- O1633, the second eye's six crops judged, one line each to the mapper at 1:27 PM: a1, a4 the 1fe21cdc fault (cured STATED on 5cf6bc27); a2, a3, a5 numbers on numbers, the scene's, NOT cured, no cure picked; a6 no fault of order, a faded number reads as under the pack.
- The sinking row takes the floors' PIKE_SINK_TICKS (86060d5b): red first 1:27 PM, "expected 30 to be 9". Departure.blast read plainly, blastOf gone.
- The two wrappers hand cutFoot on (cecf09fd): thinBy the twelfth number; cutBy and layCut with every piece (PictureSink.part's sixteenth, the scene's own) and with the whole picture where the sink cannot cut; view.ts holds a piece's box to the rows over the cut. RED FIRST 1:30 PM, 3 failed of 4; the view test's own share and count were wrong (I had 1/4 and "more than one piece": at 1/4 the foot and the whole ramp go and one piece is left), changed to the foot and half a ramp step, and red again without the cure at 1:32 PM (3 failed of 4, wrapped-red2.log); 4 of 4 with it.
- levelLooks(level) (f58369b8): a plain reading of levelBodies; adds `picture` alone. 3 of 3. Told to the sheets' builder and the screens' builder at 1:34 PM.
- MEASURED: quick list on f58369b8, 1:34 to 1:40 PM, alone: 218 files, 2,714 passed, 0 failed, 0 skipped (quick6.json). PICKS of src|tests/scenes/level: 170 (node tools/picks.mjs, 1:34 PM; work/PICKS.md checked out again).
- NEW PICKS since 5cf6bc27: cut = a step larger than the drift's most in one tick; shake x smaller of 1 and zoom; a held body is laid by its feet. GONE: BARRIER_SINK_TICKS stand-in; blastOf stand-in.

## THE FIELD'S ZOOM PICKS, BUILT GUARDED (1c3a58c5, 1:12 PM MT Dec 5)
- (a) THE CUT. kinds.ts `FIELD_ZOOM_RATE`, `fieldDriftPerTick(table?)`: absent 0, not a number throws, else value x stepSeconds(). model.ts: SceneModel(driftPerTick = fieldDriftPerTick()); stepped = |zoom - before| > CUT.sameZoom + driftPerTick. Reason (the lead's, 1:01 PM): unexempt, each start of a drift laid a cross-fade and a ring's step during a drift got none.
- (b) THE SHAKE. amplitudeL x min(ZOOM_NONE, view.zoom); roll left.
- MEASURED: red first 1:04 PM, 4 failed of 7 (out/work/scene/t49/zoom-red.log); green 7 of 7 at 1:12 PM; quick list 1:06 to 1:11 PM alone: 196 files, 2,429 passed, 0 failed, 0 skipped (quick5.json); after it two PICK comment lines only, tsc 0, 4 files 36 passed.
- PICKS: cut = step larger than the drift's most in one tick (BALANCE-feel.md l.178); shake x smaller of 1 and zoom (BALANCE-feel.md l.177).
- NOT RUN: whole npm test, build, PICKS count.

## ADDED 12:59 PM Dec 5 (to fold into the T49 hand-in's report)
- O1633 part 1 (42ef5277) and part 2 (98f8aa6b first form, 5cf6bc27 final): tests number-follows.test.ts, number-beside.test.ts (6); red first 12:22, 12:24, 12:25, 12:37 PM; sheets out/work/scene/number/ (12, all looked at; 36 cases proved to differ, 10,254 to 35,407 px); mailed 12:59 PM. Faults that remain: another body's pill, numbers on numbers. PICKS: judged each picture; side right/left.
- O1636 closed as planned unless the second eye's still shows the Giant's feet lower.
- The zoom's door and script (66b1efea), sheets mailed 12:58 PM; report on agent/scene-32 8288880f. Picks offered: cut = a step larger than the drift's most in one tick; shake times min(1, zoom). NOT BUILT.
- Read for T49: floors' 8041524f (falling), enemies' 8a8c67e9 (Departure.blast writer), seam levelLooks(level) proposed to the sheets' builder 12:13 PM.
- 12:35 PM mails: screens app builder + lead (HUD see-through; bodyBox not exported, bodyTopL the truer top; mounted boss width UNKNOWN).
- Slip: my first zoom labels broke standins.test (no letter drawn in the scene's folder): found by running the test before the commit, labels taken out.

## SCENE T49, rev 1 (agent/scene-t49), Dec 5, 2026

Order of the work, mine (the lead's 9:54 AM: "the blocks drop and the early end are the round after"): the
mapper's rows first (O1546, O1519), then the Skylord's block (its fall, `lanedAt`, the bag's end), then,
once T48 is main, the words that land with it.

### What it holds
1. O1546 (the marks' painter's finding): past its set number (view.ts, DYNAMIC_SHAPES_KEPT) the view lets go
   only of the made shapes the LAST PICTURE DID NOT ASK FOR; a shape asked for in every picture is made once
   and stands. Before, all were destroyed at once and the standing ones made anew.
   Test, red first (11:25 AM, 1 failed of 1): tests/scenes/level/dynamic-shapes.test.ts.
2. THE SKYLORD'S BLOCK, read from its bag by name (src/scenes/level/skylord-blocks.ts):
   - the falling block: kind solid, look barrier, form '', state `falling` (BARRIER_FALLING), where it will
     lie, as wide and as long, form `falling` too (listed only where a painter of that form answers: the
     foot's habit, so a painter of every form never draws it standing), `stateSince` the strike's first tick, `until` the tick it lands, `t` the share
     of the fall; id the hazard's; over every body and the shots, under the weapons' shapes; for a painter
     alone (the stand-in lays nothing: its warning is the landing ring).
   - `lanedAt` on the item of a block that lies (and its foot's) and on its kept item once gone.
   - the kept item's `state` of a block is the bag's word (`gone[n].ended`: shattered; spent and taken: spent).
   Test, red first (11:32 AM, 1 failed of 1): tests/scenes/level/skylord-blocks.test.ts, a ride of LA1.4's
   Skylord on real modules (72,000 steps): 693 ticks with a falling block, 77 landings held to the block that
   then lay, 11,474 ticks with a lying block (5,642 laned), 2,280 with a gone one (2,250 shattered, 30 spent).

3. R112, R122, THE BREATH FROM THE MUZZLE (6041fa61): the breath's sector (mutation_frost) carries in `x2`,
   `y2` its own point moved by (the muzzle of the knight's painter, `muzzleAt` of src/world/rider/index.ts,
   less the knight's shown place), live and kept; only where a painter answers for the rider and before the
   run's end. Test, red first (11:46 AM, 3 failed of 3): tests/scenes/level/muzzle.test.ts.
4. R120, THE MOUNT'S MUTATION IN THE KNIGHT'S LOOK (ee4adef5; src/scenes/level/mount-look.ts): the rider's
   item's `look` is `<line><stage>` of build.mutation (the element lowercased; '' with none). Test, red first
   (11:49 AM, 2 failed of 4): tests/scenes/level/rider-mutation.test.ts. THIS MOVES THE KNIGHT'S ITEM'S LOOK:
   told to the knight's painter (11:54 AM).
5. THE DEV DOOR OF THE BREATH (0b30efed): `loadBreath` and src/scenes/level/dev/breath-still.mjs; it proves
   control and now differ before a sheet is written.
6. THE SHATTERED ROW SINKS WHERE IT STOOD (d0b1e02d; the lead's ruling (4) of 9:29 AM): the kept item of a
   ROW (a barrier with a spine) that ended before its time stands among the bodies by its ground anchor, in
   the place of the order it stood in, for BARRIER_SINK_TICKS, with `brokenAt`, `state` shattered, `t` the
   share of the sinking; no foot, no ticks of a standing one, gives way to nothing. A round block and a row
   whose time ran out lie flat as before. Test: tests/scenes/level/shattered-row.test.ts, written with the
   code and shown red by the undo (12:00 PM, 1 failed of 4); barrier-end.test.ts's row moved to it.
   The new words of (C) of the contract's sentence mailed to the contract builder (12:02 PM).
7. O1608, THE SAPPER KEPT AT ITS BLAST (95c9dd1c): a record of state.departed that carries `blast`
   (Departure.blast, T48) keeps the body's own item (enemy; its look, form, side, card and aim) at the place
   it left: `state` strike, `stateSince` the tick it left, `until` strikeUntil; then recover until
   recoverUntil; no `deadAt`. Test, red first (12:05 PM, 2 failed of 3): tests/scenes/level/sapper-blast.test.ts
   (the record laid by the test's hand). The writer is the enemies' builder's, agent/enemies-t49 8a8c67e9
   (his mail of 12:07 PM, STATED; not a hand-in). Told to the bodies' builder (a mail stamped 12:08 PM; see the slip below).

### The readings of fight.own, each by name (the lead's order of 11:22 AM)
`fight.own.skylord`: `attack`, `phase`, `hazard`; `blocks[n].id`, `blocks[n].solid`, `blocks[n].lanedAt`;
`gone[n].id`, `gone[n].lanedAt`, `gone[n].ended`. On the hazard of `hazard`: `liveAt`, `endAt`, its shape, and
its bag's `footprint`. (Standing from before: `own.warlord` and `own.skylord` `phase`, `attack`, `from`,
`until`, `marks`; a giant's flat `marks`, `attack`, `hazard`; `ringShown`.)

### PICKS new in this rev
- skylord-blocks.ts, roundBlockRadius: a round block's radius while it falls is half of card S2's `across_L`,
  read from the data (the bag says no size of a round block before it lies). Asked of the roles' builder: the
  round block's footprint in the hazard's bag.
- model.ts, the falling block's place in the list: over the shots, under the knight's weapons' shapes.

- model.ts, the breath's second place: the sector's own point moved by the muzzle's offset from the knight's
  shown place (no line of the plan says the breath's start).
- model.ts, the muzzle is read only where a painter answers for the rider and before the run's end.
- mount-look.ts: the words of the mount's look (`<line><stage>`), and their order where two lines stand.
- gone-barriers.ts, BARRIER_SINK_TICKS: a stand-in for the floors' PIKE_SINK_TICKS until it is on main.
- model.ts: the shattered row stands where it stood (the ruling names the sinking, not the place).
- model.ts: the body kept at its blast is laid with the dead, under every living body.
- model.ts: the body kept at its blast is listed only where a painter answers for it.
- skylord-blocks.ts: form `falling` on the falling block.

### Stills looked at
out/work/scene/breath/ (dev page, wide, main 1fe21cdc; a control over now, proved to differ, 901 to 1,128
px): stage 1 the horse's face pale, stage 3 a pale crest too, the body brown; the fall plume at the cone's
near upper side stands slightly nearer the nose in "now" and is still a few pixels off it (the effects'
painter's breath does not read x2, y2 yet: STATED by him, 11:55 AM); two grey discs with spikes in the cut
are demo bodies with no painter at LA1.1 (stand-ins), in both pictures.

### Needs
- The contract's WorldItem has no `lanedAt` and no word `falling` (asked of the contract builder, 11:39 AM).
- The floors' painter does not read `falling` at 16d9ce3e: it would draw a whole standing block for the
  fall's ticks. The two must land in one round (told to the floors' builder, 11:39 AM).

### A slip of mine
Two mails (to the bodies' builder and the enemies' builder, of the Sapper's item) carry the time 12:08 PM,
which I did not read from the clock: the clock read 12:06 PM before them and 12:07 PM after, and the
enemies' builder's answer is stamped 12:07 PM. They left at 12:06 or 12:07 PM. The two mails of 12:02 PM
(the contract builder, the floors' builder) were stamped between a reading of 12:01 and one of 12:02.

## THE FIELD'S ZOOM: THE SHEETS AND THE LIST (the lead's order of Dec 5, 12:39 PM MT; written Dec 5, 12:58 PM MT by my clock)

NOTHING OF THE GAME IS BUILT. agent/scene-t49 `66b1efea94cb0cd5228664012ffac595a35848b4` (on main `1fe21cdc`; not a
hand-in: no whole run on it) holds two things of the dev page alone: the door `viewAt(factor)` / `viewBack()`
(src/scenes/level/dev/dev.ts: the page's hand on state.view's w, h and zoom for ONE picture, put back before the
ride goes on, so no rule reads it) and the script src/scenes/level/dev/zoom-still.mjs.

### 1. The sheets (out/work/scene/zoom/, git ignores it; FACTS.json and run.log beside them)

MEASURED: `node src/scenes/level/dev/zoom-still.mjs --main 1fe21cdc`, exit 0, 12:55 PM. A ride of the real rules on
level 1 of land 1 (seed 1, the dev rider, the knight kept alive by the contract's switch of a test), stopped at
5.00 s and 120.00 s of the clock; at each stop the SAME state is drawn at 0.67, 0.75, 0.83 and 1.00.

- Whole windows, each picture at half size, closest first and today's 1.00 last (2 by 2; the upright phone 4 in a
  row): `A1-zoom-wide-0m05`, `A2-zoom-wide-2m00`, `B1-zoom-ipad-0m05`, `B2-zoom-ipad-2m00`,
  `C1-zoom-phoneSideways-0m05`, `C2-zoom-phoneSideways-2m00`, `D1-zoom-phoneUpright-0m05`,
  `D2-zoom-phoneUpright-2m00`, each `-main1fe21cdc.jpg`, 812,857 to 1,153,810 B.
- Crops at 100 percent of the device's pixels, 0.75 left of 1.00, the knight with the two regulars nearest him:
  `F-zoom-crop-ipad-075-beside-100-2m01-main1fe21cdc.png` (2,486,706 B; tick 7266) and
  `H-zoom-crop-phoneUpright-075-beside-100-2m01-main1fe21cdc.png` (1,756,512 B; tick 7244).
- NO WORD stands on a sheet: tests/scenes/level/standins.test.ts lets the scene's folder draw no letter (my first
  form wrote labels and that test went red on it; I took the labels out, not the test). Over each picture two bars
  say it: the upper bar is the zoom's share of the picture's width, the lower one a ruler of pieces 1 L long.
- MEASURED, the script's own proof that the pictures differ, each from the one before it on its sheet: between
  518,335 and 518,364 of 518,400 px (wide), 786,011 to 786,389 of 786,432 (iPad), 753,227 to 753,987 of 754,020
  (the two phones); the crops by the whole picture at 0.75 against 1.00: 3,145,325 of 3,145,728 px (iPad),
  3,013,153 of 3,013,524 (upright phone). A pair that did not differ fails the script.
- MEASURED, pixels a L at 0.67 / 0.75 / 0.83 / 1.00: wide 119.40 / 106.67 / 96.39 / 80.00; iPad 147.07 / 131.38 /
  118.72 / 98.53; both phones 143.94 / 128.59 / 116.19 / 96.44. Against the pack's cut of 98.53 px a L, 0.75 draws
  it 1.08 (wide), 1.33 (iPad) and 1.31 (phones) times its cut; 0.67 draws it 1.21, 1.49 and 1.46 times.
- MEASURED, bodies in view of those alive (the crowd is the one the rules made at 1.00), at 0.67 / 0.75 / 0.83 /
  1.00: at 5 s wide 7, 8, 9, 9 of 13; iPad 7, 7, 8, 9 of 13; sideways phone 7, 8, 8, 9 of 13; upright phone 8, 10,
  10, 12 of 13. At 120 s wide 3, 3, 6, 9 of 45; iPad 11, 19, 25, 32 of 53; sideways phone 5, 5, 6, 12 of 48; upright
  phone 4, 7, 8, 9 of 46.

WHAT I SEE (all ten looked at, the crops at their own size):

- Every whole picture: the grass floor runs to every edge at every zoom, no seam, no bare strip, no tile line; the
  props (the broken wall, the ring of stones, the stump) are cut cleanly by the window's edge. At 2:00 a danger
  lane crosses each window and its two lines read at every zoom.
- At 0:05 the knight and a dozen fodder: at 0.75 the knight reads as a figure and not a token, most on the phones
  and the iPad; on the wide window 0.75 is a small step (1.08 times the pack's cut).
- At 2:00 the closer views lose the crowd: the pack of hounds that fills the lower right of the iPad at 1.00 is
  half out of the picture at 0.75 and nearly gone at 0.67; on the wide window 3 bodies of 45 are left in view.
  What comes at the knight comes from outside the picture.
- The crops: enlarged 1.31 to 1.33 times, the knight, his horse and the hounds keep their dark outlines and
  their shapes; nothing breaks into blocks. They are SOFTER than at 1.00: the knight's mail and the red of his
  cloak lose their finest lines, and the grass softens most (the largest flat of fine grain). It reads as a
  painted picture a little out of focus, not as a fault of the drawing. A pack cut for 131 px a L would cure it.
- FAULTS OF THE SHEETS, not of the game: no HUD stands on them (the dev page draws the field alone); F's lower
  hound is half under a hit's spark; in H the knight stands on a lane's edge and a second lane's mark crosses the
  cut; no wall of a walled map is in them (level 1 is the open field).

### 2. THE LIST, by reading: what in the scene assumes a zoom of 1 or more (STATED but where it says MEASURED)

1. THE CAMERA assumes nothing: `cameraAt` (model.ts l.1760 to 1776) draws state.view as it stands, between two
   ticks by `lerp`; the view fills the canvas by `k = max(width / cam.w, height / cam.h)` (view.ts l.657).
   MEASURED by the sheets: the door writes w, h and zoom under 1 and the scene draws them.
2. CULLING assumes nothing: `seen` (model.ts l.1849) is the camera's own halves, the shake's reach and
   `size x RATIO.cull`. A closer view lists fewer things.
3. THE FLOOR assumes nothing: the ground's item is `cam.w + 2 reach` by `cam.h + 2 reach` (model.ts l.1856); the
   floors' painter lays its box a tile past every edge and tiles the box (src/world/floors/index.ts l.33 to 43).
   MEASURED in the 32 pictures: no seam at an edge.
4. THE WALLS' DEPTH assumes nothing: `mapWallDepths` (kinds.ts l.833 to 845) works from view.w, view.h and
   `hudTop x zoom` and is never less than `camera_wall_overscan_L`. NOT SEEN in a still (the open field). One
   small thing: it reads the view of the TICK, not the camera between two ticks; a drift's gap there is one
   tick's drift, far under the overscan.
5. THE TOP STRIP IN L is `view.base.hudTop x view.zoom` in four places (kinds.ts l.835; model.ts l.664, l.863,
   l.2738): right at any zoom so long as the rules keep w = base.w x zoom and h = base.h x zoom.
6. MARKS AND NUMBERS: `pointL = pxPerPt / k` and `pixelL = 1 / k` are set at every picture (view.ts l.660 to
   662). So a damage number and every floor of a line or digit (table.ts l.130 to 139, l.1252; the painters'
   `widths`) keep their device pixels at any zoom. What is set in L grows with the view: a mark's line is 1.33
   times as thick at 0.75, a stand-in health bar (standin-style.ts l.254 to 260, by the body's radius) grows with
   its body. So at 0.75 a number is the same size over a body 1.33 times larger. No fault, a look to judge.
7. THE SHAKE IS IN L (model.ts l.1840, `trauma x camera_shake_max_L`): at a closer view it is larger on the
   screen. Computed from the data's ceiling and the measured pixels a L: 27.6 px on the iPad at 1.00, 36.8 px at
   0.75. The culling's reach follows the amplitude (l.1848), so nothing is bared.
8. REDUCE MOTION'S CUT (model.ts l.741 to 756): ANY change of the rules' zoom after a tick it stood at starts one
   0.20 s cross-fade and sets the camera on the view as it stands. A drift that never stops makes ONE at its
   first tick; a drift that a driver stops and starts makes one at EVERY start.
9. THE GHOST OF A CUT (view.ts l.630): its texture is capped at the canvas's longer side: assumes nothing.
10. THE ELITES' CUES (model.ts l.873 to 890) read the rules' view at the tick: they follow.
11. THE PACK is cut at 98.53 px a L and is drawn larger than its cut for the first time (figures in 1).
12. NOT THE SCENE'S, seen in passing: src/sim/contract/types.ts l.1665 says "zoom is 1 outside a ring fight
    (ZOOM_NONE)", and hash.ts rule 6 leaves a zoom of ZOOM_NONE out of the hash: a field's zoom under 1 enters the
    hash from the first tick (the contract builder's and the replay's to weigh).
13. MY TESTS: none holds the zoom at 1 or more (`rg zoom tests/scenes/level`, read); floors.test.ts and
    map-gate.test.ts ride lists of zooms of their own.

### 3. The lead's two working picks

- THE DRIFT EXEMPT FROM THE CROSS-FADE: I AGREE, and the fact is row 8: unexempt, a drift that the crowd's driver
  stops and starts lays a 0.20 s ghost of the picture before over a change no eye can see, at every start. MY PICK
  of how, the easiest to undo and no change to the contract: a cut is a step of the zoom LARGER than the drift's
  own most in one tick, computed from the rider field builder's named rate and the tick's length (no number
  typed); a ring's step under Reduce motion is far over it. I need the setting's name from him.
- THE SHAKE'S L TIMES THE ZOOM: I AGREE for the field (under 1.00 it keeps today's pixels), with ONE FACT AGAINST
  the plain form: view.zoom is one number, so the same line would lift a ring's shake (zoom over 1.00) over the
  plan's "hard ceiling" in L (game-plan/BALANCE-feel.md l.177) and change every ring fight of today. MY PICK:
  times the smaller of 1 and the zoom, so that nothing of today's rings moves.

NOT BUILT: either pick, anything of the game. NOT RUN on 66b1efea: a whole npm test, the build (the quick list was
green on 5cf6bc27, the commit before it: 195 files, 2,422 passed, 0 failed, 0 skipped; 66b1efea adds the dev door
and the script alone; MEASURED on it: tsc 0, and tests/scenes/level/standins.test.ts with tests/no-clock.test.ts,
2 files, 8 passed).

## THE SCENE'S ONE SHA FOR T48: THE LINE'S SWITCH WITH ITS CURE, THE ENTRY MARKS, THE BARRIERS, O1082 AND THE PAINTERS' ASKS (written Dec 5, 11:20 AM MT by my clock)

### 1. THE HAND-IN: agent/scene-t48 `203d22b9f3df925195fc84c1371d096a1607549b`

- It holds the landed main of T47, `1fe21cdc332245c9fd7e1812825e96689e230025`, by a merge (never rebased, never forced; the merge commit
  ends with the trailer). src/data/MANIFEST.json is NOT moved by me. Written outside src/scenes/level/ and
  tests/scenes/level/: ONE line, src/contracts/world.ts, WorldKind, the member `arenaWall` (lent by name,
  the lead's ruling of 6:15 AM).
- THE FLIP AND ITS CURE ARE IN THIS ONE SHA (the lead's ruling of 7:43 AM): `MARK_LINE_LISTED` true
  (d0170d96, merged in) and "no line where a raised solid stands" (68c9a9c6), red first.
- MEASURED, the quick list before the whole run (the eleven paths of my quick list by `npx vitest run ... --reporter=json`: on 5f352b75, the
  merge, 9:54-9:59 AM: 186 files, 2,393 passed, 0 failed, 0 skipped; on the tree of 203d22b9 before its
  commit, 10:06-10:11 AM: 187 files, 2,397 passed, 0 failed, 0 skipped; tsc 0 at each commit).
- MEASURED, the whole run, ALONE (`nice -n 15 npm test`, then `nice -n 15 npm run build`, on 203d22b9, 10:12:34 to
  11:18:37 AM: TEST EXIT 0; 1,300 files, 1,300 passed, 0 failed; 21,232 tests: 21,119 passed, 0 failed, 6
  expected fail, 91 skipped, 16 todo; vitest's own duration 3,951.52 s; BUILD EXIT 0 at 11:18:52 AM. No
  other run stood beside it on my machine. Beside it I did light work only, said plainly: reads by rg and
  git (no fetch of a pack), writing this report, looking at stills, mails. The lead's mail of 10:14 AM
  (the shared disk at 0 bytes, 10:08 to 10:10 AM): this run began after it; the quick list of 10:06-10:11
  ran across it and ended green with its file written).
- Free space of the disk: 5,526 MB free of 25,189 MB at 11:19 AM (`df -m .`). I deleted the worktree /tmp/cut-wt (2.7 GB)
  at 10:01 AM; its work in hand (paintCut, R95, R128) is parked as agent/scene-paintcut
  5a42ad9b79677b40f9161f58be68102944843484: not measured, not a hand-in.
- PICKS: 157 lines of src/scenes/level and tests/scenes/level in work/PICKS.md as tools/picks.mjs writes it
  on this sha (141 on d0170d96); the file restored by `git checkout -- work/PICKS.md` and not committed.

### 2. WHAT IT HOLDS, A LINE A THING, EACH WITH ITS RED FIRST

Red-first logs are scratch (out/work/scene/t48/*.log, not committed); each is MEASURED by me on the tree
before its cure.

1. O1082 (61bb56da, d3e24aed): the Plunderer's leaving through a gate is drawn on, thinning, on the escape
   beat (gate-leaving.ts, DrawItem.thins; tests/scenes/level/gate-leaving.test.ts); the rally's aura held
   by a test (neutral-aura.test.ts); the dev door `loadGateLeaving`.
2. THE FLIP (d0170d96): reported in the section below this one; its whole run stands in the lead's ledger.
3. THE CURE OF THE FLIP (68c9a9c6, 103a304f): a mark's pale line is laid less what the standing solids
   laid at full strength (stood-cut.ts; view.ts). RED FIRST 8:13 AM: 2 failed of 3 with the view's wiring
   taken out ("a line at (..), where a solid stands whole: expected 1 to be +0"); green 3 of 3. One switch
   of the view, `lineCut` (the undo, rule 13, and the stills), held by the same test.
   PICKS: what stands = the parts a standing solid laid at FULL strength (a part thinned because the solid
   gives way to the mark keeps the line over it: BUILD-57, point 9, the mark is never hidden); a picture
   is cut by its TRIM BOX, not its outline (the scene knows no outline); a round stand-in solid as a
   16-gon about it (ROUND_SIDES); a half round is taken whole; the stand-in's `edge`/`edgeThin` ring near
   a stood thing is laid as an annulus so that it can be cut.
4. `cast` and the word `patch` (85fe0102): DrawItem.cast, the live discs of one cast on every item of it,
   MARK_PATCH held as a plain string (tests/scenes/level/patch-cast.test.ts).
5. `arenaWall` and `gates` (85fe0102): the ring's wall as a kind of its own, right after the ring's item,
   with the rules' gates on both (arena-wall.test.ts). THE KIND IS NEW IN ITEM_KINDS AND WorldKind: told to
   the marks', effects', bodies', floors' painters and the contract builder by mail (8:30 AM).
6. A raised solid's END (85fe0102): kept as kind solid, look barrier, `brokenAt`, `t`, `state`
   'shattered' | 'spent' (gone-barriers.ts; barrier-end.test.ts). PICKS: BARRIER_GONE_TICKS = 30
   (CLEARED_SHOW_TICKS); spent = gone at or past its `until`; listed FLAT. `lanedAt`: NOT handed (a need).
7. A missile's flight (85fe0102): `angle`, `from`, `flown` on a shot (shot-flights.ts; shot-flight.test.ts).
8. THE ENTRY MARKS OF THE ROLES' CALLS (a4fddd60, reworked in afd46191): the lead's order of 7:30 AM. RED
   FIRST 7:51 AM: 3 failed of 3, so the marks' painter's finding was TRUE: the game drew no entry mark at
   Call to Arms nor at Rookery Call. Cure: wallMarks reads own.warlord.marks and own.skylord.marks while
   the bag says phase `tell`, attack `call` (entry-marks.ts). MEASURED: role-entry-marks.test.ts rides
   both on real modules (LA1.6 Warlord: 72 ticks of tell, 4 marks; LA1.4 Skylord: 66 ticks, 3 marks).
   THE WORD OF THE ITEM is the ruling of 8:19 AM (which reached me first by the marks' painter's mail of
   8:21 AM, then in the lead's mail of 8:24 AM): x, y the rules' point ON the wall, x2, y2 the ring's
   middle, size2 the ring's radius, angle 0; "the painter shifts and turns; never both". The first build
   (a4fddd60, by the ruling of 7:36 AM) moved the mark inward itself; that is taken out, and the tests
   written red-first were REWRITTEN after the red, twice (said plainly). A giant's Warcry marks the same
   way. Until the marks' painter's T48 lands, a ring-named mark is drawn on the wall as before.
   THIS IS A NEW READING OF fight.own (the roles' bags), ordered by name; it needs a contract word (asked).
9. THE LORDS' SPAWN MARKS (a4fddd60): a boss-owned plain neutral hazard of the printed kind `spot` is
   handed as warning, look entry, `mark` 'spot', size the rules' radius, size2 0, angle the turning. RED
   FIRST: 3 failed of 3 (spawn-red.log). PICK: the turn = 2 pi x SPOT.turn x t (the marks' part's word).
10. A STATUS MARK SAYS ITS BODY'S FORM (a4fddd60): the lead's ruling of 7:43 AM. RED FIRST: 1 failed of 2.
    The ice stays '' on this sha (the ice's painters were registered for '' alone). The bodies' builder
    has since named them with ANY (ac50f646, agent/world-bodies-lines, his mail of 8:49 AM): the ice's
    form follows in the rev after his lands. ON THIS MAIN the
    bodies' ANY is not in (MEASURED: `git merge-base --is-ancestor ac50f646 e540cad4` says no, and main
    1fe21cdc has e540cad4's tree): the ice stays ''.
11. A RAISED BARRIER GIVES WAY, AND CARRIES ITS TICKS (05cdfedd): the lead's ruling of 8:29 AM. RED FIRST
    8:31 AM: 3 failed of 4 (barrier-red.log); ONE line of the test's bed was changed after the red (the
    knight is stood before the barrier at the start of the (b) test). `until` = Barrier.until; PICK:
    `since` = the tick the scene first saw it (undefined on a state shown by hand). It moves NO picture on
    this main: no painter answers for `barrier` (MEASURED by rg at 8:29 AM on 5c604899; again
    by rg over src/world and src/app on 203d22b9 at 10:16 AM: no hit; the floors' builder's T48 hand-in
    16d9ce3e brings the painters, his mail of 11:18 AM).
12. THE PATCHES OF ONE CAST ARE ONE WASH (0bede973): the marks' painter's ask of 8:50 AM (the lead's word
    of 5:37 AM: the join rides T48). view.ts washMark answers one number for the items that carry the same
    `cast` array. RED FIRST 9:00 AM: 1 failed of 11 ("a wash part of the item 6: expected 0.00048828125 to
    be 0.000244140625"; cast-wash-red.log); the test's first red, a minute before, was for a wrong reason
    (the stand-in lays no wash for a LIVE mark, so the test now registers a painter of its own): said
    plainly. STATED limit: another mark's wash listed BETWEEN two patches of a cast lets the cast lie twice
    on a pixel all three cover (the gate knows the last mark alone); marks are listed by liveAt.
13. The dev doors `loadLinedSolids` and `lineCut` (861a9846, 103a304f), for the stills alone.
14. THE BARRIER'S WORDS (0bea158a): agreed with the floors' builder by mail, 9:05-9:10 AM, before he typed
    one (the lead's thing 4 of 9:03 AM). Where the rules say the knight passes a locked barrier, its item
    says `state` 'passing' and a `hole`, a square about his DRAWN place, new each picture; after he leaves,
    `stateSince` with the hole kept as it last stood. The barrier is listed ONCE MORE with the form `foot`,
    after the wall feet (R116's habit), under every mark and every body, ONLY where a painter registered
    for (solid, barrier, 'foot') answers; a painter of every form is not one, and the stand-in lays none.
    RED FIRST 9:10 AM: 6 failed, 4 passed of 10 (barrier-words-red.log). ONE of the six, the red control
    ("expected 1 to be greater than 1"), was the fault of the test's bed (its solid stood out of view),
    cured in the bed by one named word: said plainly. The early end with its sinking ticks: T49, by the
    floors' builder's `PIKE_SINK_TICKS`.
15. THE FALLEN BLOCK NEVER THINS OVER A BODY (0bea158a): the lead's thing 3. 05cdfedd did NOT tell the block
    from the pike row. Now a raised solid with NO spine skips the rule that gives way to a body hidden
    behind it; the pike row keeps it. PICK: it still gives way to a danger mark under it and to the knight
    behind it. A stand-in: the lasting word is a word on the painter (asked of the contract builder, T49).
16. THE SLOWED MARK UNDER ITS BODY (0bea158a): the lead's thing 1 (O1445). RED FIRST 9:12 AM: 1 failed of 8
    ("under the body 27 in wide: expected [] to deeply equal [ 'slowed' ]"; slowed-red.log). PICK: right
    before its OWN body, not under every body (kinds.ts, STATUS_UNDER); status.test.ts's helper was widened
    to read both sides of the body.
17. THE VIEW READS `cutFoot` (203d22b9): the twelfth number of a sink's `picture`, the contract's
    builder's sentence on agent/contract-t48 461e781b (his mails of 9:59 and 10:02 AM; the lead's ruling of
    9:15 AM, which I know by his sentence alone): "The sink of the draw reads it (the scene's,
    src/scenes/level/view.ts)". Nobody ordered it of me by name; I built it because the sentence names my
    view and an unread number shows a ring wall's foot whole. view.ts, cutFootOf: the frame's rows from its
    top down to the cut, laid as a piece, so nothing is moved or stretched. RED FIRST 10:05 AM: 3 failed, 1
    passed of 4 (cutfoot-red.log: "expected Texture not to be Texture", "expected 1 to be +0"); the one
    green was the red control (absent, 0, under 0: the frame whole). Green 4 of 4.
    NOT DONE of it, said plainly: the two wrappers of the scene that hand a painter's call on (table.ts: a
    solid that gives way, a thing that thins as it leaves) do not say the number, and the frame is then
    WHOLE (the contract's own leave: "more is seen, never less"); they cannot say it before the word's
    type is on main. A frame that lies turned in its sheet is laid whole. No painter says the number on
    this main: it moves no picture yet (STATED, rg cutFoot over src: the view alone).

### 3. THE STILLS, AND WHAT I SAW

All are scratch (out/work/scene/, git ignores it), made by the dev page's own door (sceneDev.png), NOT by
window.game.draw(); every one was made on 5f352b75 (the merge of main 1fe21cdc into scene-t48), one commit
under the hand-in; the commit over it (the reader of cutFoot) moves no picture, since no painter says the
number (STATED, not measured by a second set of stills). Each name says the main: `main1fe21cdc`.

- out/work/scene/t48/sheet-line-cut-main1fe21cdc.png: the pale line with the cure OFF | ON, three crops a
  window, four windows, x4. MEASURED by the sheet's script (cut-sheet2.py asserts each whole pair and each
  crop pair differ): pixels that differ: wide 1,389, ipad 1,890, phoneUpright 1,683, phoneSideways 2,188
  (the same four counts as on main 5c604899).
  WHAT I SEE: cure off, the pale pink line of a danger mark runs over the low wall, the pillar and the
  round ruin; cure on, it stops where the solid's picture begins and goes on behind it. FAULTS: the line
  is cut at the picture's TRIM BOX, not at the stones: beside the pillar and over the wall's flowers it
  ends a few pixels short of the stone, in the air (the stated pick; the scene knows no outline).
- out/work/scene/t48/sheet-line-off-on-main1fe21cdc.png: the line OFF | ON with its cure (what this
  hand-in changes in the game), same form. MEASURED by the same script: pixels that differ: wide 1,574,
  ipad 2,170, phoneUpright 1,029, phoneSideways 2,413.
  WHAT I SEE: line off, a mark's rim is lost where another mark's wash lies over it; line on, each mark's
  pale rim is drawn once more over the washes, so every ring reads whole where two overlap. Where a solid
  is THINNED because it gives way to the mark (the pillar in the wide and ipad rows) the line is drawn
  over the thinned stone (the stated pick: the mark is never hidden). FAULTS: two crops of the sheet show
  a black bar at their left edge: the crop's box reaches past the picture's edge, a fault of my sheet,
  not of the game. No body stands in these crops.
- out/work/scene/t48/line-cut-main1fe21cdc-wide-cut.png (the whole picture, wide) and
  look-slowed-main1fe21cdc.png (its crop x6 about three slowed bodies): WHAT I SEE: the ring with its
  wall and banners, the knight in the middle, the crowd, bodies in ice, four danger marks at the left and
  right over three solids. The slowed mark is a pale blue ring on the ground and each slowed body's legs
  stand OVER its ring (thing 1 of 9:03 AM). FAULT, the painter's and not the list's: the ring's middle
  sits at the feet, so most of it lies before the body like a puddle and little of it behind. I see no big
  form slowed in this state: the big form of O1445 is NOT shown by any still of mine.
- out/work/scene/gate/sheet-gate-leaving-main1fe21cdc-wide-x2.png (O1082): steps 0, 1, 3, 5, 7 of the
  Plunderer's leaving, the gate's crop x2. MEASURED by its script: every pair of the five crops differs;
  steps 7 and 12 are THE SAME in the crop (he is gone by 7), so 12 is left off the sheet.
  WHAT I SEE: step 0, he stands at the gate's line with a gold spark at his feet; 1, moved up into the
  gate; 3, fainter and further in; 5, a faint shape; 7, nothing. FAULTS: the gate is the stand-in, a block
  of black and grey stripes in the map's wall (no painted gate on this main), and he walks OVER the
  stripes, not behind anything.
- NOT MADE: a still of a barrier with its band (no painter answers for `barrier` on this main), of an
  entry mark at the roles' calls, of a lord's spawn mark, of a cut foot (no painter says it).

### 4. THE LEAD'S QUESTION OF 7:30 AM: "which of these moves a judged still"

STATED, none measured against the lead's list of judged stills (I do not hold it):
- The entry marks: with the word of 8:19 the scene moves no mark itself. NEW marks appear in every picture
  of the tell of Call to Arms (LA1.6) and of Rookery Call (LA1.4), where none was drawn.
- The lords' spawn marks (V6, W4, G4): the look changes from the neutral `spot` to `entry` in every picture
  that holds one.
- The cure: a picture changes only where a standing solid's whole part lies on a danger mark's pale line.
- The three stored rides (LA1.1) hold no call and no lord: no stored ride moves by these (STATED).

### 5. NAMED AGAIN (picks I build on, new readings, needs)

- PICKS, each marked in the code with its plan line: the cure's five (3 above); BARRIER_GONE_TICKS and
  BARRIER_END, gone barriers flat; `since` of a barrier; the boss's `spot` as the entry look and
  spawnMarkTurn; the shot's `from` (where the scene first saw it) and `flown` (the path, tick by tick);
  the gate's leaving (way, speed, end). FORMS_OF_KIND stays a PICK.
- NEW READING OF fight.own, ordered by name (7:30 AM): own.warlord, own.skylord (phase, attack, from,
  until, marks). No other bag is read anew.
- NEEDS: a contract word for the roles' bags; the bodies' ice painter registered with ANY; `lanedAt`; a
  `from` on Barrier and the end's own word; ONE word on Barrier that says what it is (asked of the
  contract builder in the lead's name, 8:41 AM); Departure.blast for the Sapper; the Bombardier's bag.
- THE LEAD'S FIVE OF 9:03 AM, answered by mail at 9:26 AM: (1) built, 16 above; (2) the gust's hang: T49,
  my pick that the count of ticks is the marks' painter's own named word, capped by the recovery's end;
  (3) built, 15 above; (4) built, 14 above; (5) the block's drop: T49, my pick a solid item, look barrier,
  state `falling`, stateSince the strike's first tick; a NEED: the rules' word that says which hazard is a
  falling block (asked of the boss roles builder, 9:26 AM).
- THE BOSS ROLES BUILDER'S ANSWER (his mail of 9:28 AM, STATED by him from reading skylord.ts at 2162ff7a,
  nothing run by him or me): the falling block is told by fight.own.skylord (`attack` 'drop', `hazard` the
  hazard's id; on that hazard liveAt = the strike's first tick, endAt = the landing); `lanedAt` stands on
  fight.own.skylord.blocks[n], and a gone block in fight.own.skylord.gone[n] (`at`, `ended`). THESE ARE NEW
  READINGS OF fight.own (hazard, blocks, gone), not ordered by name yet: NOT BUILT; asked of the lead with
  my pick (read them, T49).
- THE LEAD'S QUESTION OF 9:29 AM: "say whether any cast of land 1 can meet" the one wash's limit. NO, STATED
  by reading, no ride run for it: (a) on this main no hazard is printed with the kind `patch` at all (the
  word is not in HAZARD_MARK_KINDS, src/sim/contract/types.ts; rg over src/sim finds no maker of it), so
  the one wash is reached by no ride yet; (b) when the word comes: land 1's casts of patches are the
  Caltrop Spills (src/sim/boss/runner.ts l.649, marksman.ts l.711, beat.ts l.690), each made in ONE call
  with ONE liveAt, so its patches stand in a row in state.hazards (addHazard pushes; the sweep of the
  spent keeps the order), and the scene's sort by liveAt is a stable one: another mark with the same
  liveAt lies before or after the whole row, never inside it. The limit is met only by a cast whose
  patches go live on different ticks; I found none (UNKNOWN for the elites' patches, play.ts l.1454,
  which print no `patch` today).
- FOR T49's KEGS (the boss roles builder's mail of 9:34 AM, his 6fde56c8 on agent/boss-2, not on main):
  fight.own.bombardier.roll: `heading`, `fx`, `fy`, `id` (read only while id is not -1); the picture's
  middle is set back along the heading by the drawn radius. A NEW READING OF fight.own, ruled by the lead
  at 8:49 AM by his word; NOT BUILT (the lead, 8:24 AM: no build of the kegs before this hand-in).
- MY FAULT: a mail to the floors' builder stamped 9:14 AM was sent near 9:08 AM without a clock read.
- RULED FOR T49 (costed by mail 8:29, 8:38 AM): the kegs (rows burst or spark, never shot or hazard); the
  Sapper kept at its blast; a shattered barrier stands and sinks 9 ticks (the painter's word), a spent
  one flat.
- THE ROAR'S GUST (the lead, 7:54 AM, the round after): MY PICK of the row: `warning`, look `gust`. Why:
  it is the row every mark that is no danger rides already (looks neutral, entry, solid); in the scene
  only the kind `hazard` (and a shot) is a danger: for the dim (in-mark.ts), the pale line, the giving way
  of a solid (model.ts, decideGives (a)) and the jolt; a warning is laid under every danger mark; and the
  marks' painter's page is built on it. UNKNOWN: whether a guard of another part counts the kind
  `warning` as a danger; I found none in tests/ outside the scene's (rg, STATED).

### 6. NOT DONE

- The standard's health item: NOT built. The Warlord's standard is a body of the form `part` with a health
  of its own (warlord.ts, addPart with spec.full), but so are the clapper, the Bombardier's part and the
  Skylord's block, whose health is the boss's (body.maxHp); the one word that tells them apart is in the
  body's `ai` bag (ai.part), which the scene does not read. A NEED: a word of the rules for "this part
  bears a bar of its own". MY PICK until then: no item.
- The O1082 stills on this main: made, section 3.
- The mapper's O1452 (three things the scene still makes on the card inside a ride): not begun.
- Backlog, unchanged: paintCut (R95, R128), R129, B668, R112, R115, R120, R122, markOver's fill, O1194's
  three picks, six stored rides for O1378's guard, the kept still under Level up, the Charge's armed
  shape, O1336.

### 7. NOT RUN, NAMED

- No ride (npm run bots, the play proof): none was ordered of me.
- No still on 203d22b9 itself: the stills are of 5f352b75, one commit under it.
- THE UNION WITH THE CONTRACT'S 461e781b (the lead's mail of 10:27 AM): NOT MERGED into my sha. MEASURED
  in a throwaway merge in my own clone at 11:19 AM (`git merge --no-ff --no-commit 461e781b`, then
  aborted, the scratch branch deleted, nothing pushed): the merge is clean, tsc exit 0, and ten files, 45
  tests, 45 passed (tests/sim/contract/world-cut-foot, world-cast-gates, world-shape-of, mark-patch-fuse;
  tests/world/marks/footprints; tests/scenes/level/cut-foot, patch-cast, wash, arena-wall; no-clock). The
  union's whole run: NOT RUN.
- No ride of the Hart's wall (the mapper's O1547 was answered from the code, STATED).
- The elites' patches against the one wash's limit: UNKNOWN.

### 8. T49, AS IT STANDS ON MY LIST (nothing of it built)

- The kegs (burst, never shot or hazard: the lead, 8:36 AM; the effects' painter's four shapes of 10:06
  AM, my answer of 10:12 AM: looks keg_lob, keg_set, keg_blast, keg_roll on the kind `burst`), the
  Sapper kept at its blast (Departure.blast, in the contract's 461e781b), the gust with its hang.
- The gone barrier standing and sinking by the floors' `PIKE_SINK_TICKS` (his 16d9ce3e); the block's drop;
  `lanedAt` on the fallen block's item (the floors' builder's line for kit/REQUESTS.md, 11:20 AM, the
  lead's yes of 11:19 AM).
- The two wrappers pass cutFoot (the lead, 10:27 AM).
- The contract's T49 words (his mail of 11:13 AM: Barrier.what and from, the event barrierEnd,
  the painter's word, Hazard.mouth and flown, BossFight.entryMarks): my answer goes to him before 12:30 PM;
  with entryMarks the scene reads no bag of the roles any more.
- The list of a level's bodies handed to the world (`levelBodies`, the enemies' builder's mail of 11:10
  AM, the lead's yes of 11:09 AM).
- The mapper's rows: O1546, O1519, O1524, O1452.

## THE LINE'S SWITCH ON, AS ONE SHA OF ITS OWN (FOR T48), AND THE JOIN OF T47 (written Dec 5, 7:37 AM MT by my clock)

### 1. THE HAND-IN: agent/scene-line-on `d0170d96cb859796944ac4ac2c5b04adccdb1146`

- ONE commit on the scene's T47 sha as merged with the landed main of T46: its parent is
  d6fa73911105a85d4107a59d09ca07a991868e33 (= 009e34b5 merged with main
  5c6048991dc6201c6fff1fdd63265e876e0c529c). origin/main read 5c604899 at 7:36 AM (`git ls-remote`): T47 HAS
  NOT LANDED, so this sha holds the main of T46; I merge T47's main when it lands (never rebase, never force)
  and say what was run on the merge. It rides T48 (the lead's word of 6:08 AM: "for T47 if in by 6:55 AM, else
  T48"; it was not in by 6:55).
- What it holds, three files (MEASURED: `git show --stat HEAD`): src/scenes/level/kinds.ts
  (`MARK_LINE_LISTED` true, its comment rewritten: the PICK "OFF in this rev" is gone);
  tests/scenes/level/mark-line-on.test.ts (new, 3 tests); src/scenes/level/dev/dev.ts (the dev door
  `loadLined(row)`, for the stills alone). src/data/MANIFEST.json is NOT moved. Nothing outside
  src/scenes/level/ and tests/scenes/level/ is written.
- RED FIRST, MEASURED: mark-line-on.test.ts on the tree with the word still false: 3 failed of 3; with the
  word true: 3 passed of 3.
- MEASURED, the quick list before the whole run (6:22:59 to 6:27:46 AM, out/work/scene/line-on/quick.json):
  153 files, 1,950 tests passed, 0 failed, 0 skipped.
- MEASURED, the whole run, ALONE: `nice -n 15 npm test` then `nice -n 15 npm run build` on d0170d96
  (out/work/scene/line-on/whole.log), START 6:28:03 AM, TEST EXIT 0 at 7:30:18 AM, BUILD EXIT 0 at 7:30:34 AM:
  1,241 files passed of 1,241; 20,408 tests passed, 0 FAILED, 80 skipped, 6 expected fail, 17 todo (20,511);
  the plan-values check and tsc --noEmit 0 (the first two parts of `npm test`); the build 0. Duration
  3,723.60 s. tests/world/kit/ui_kit.icon.test.ts did not red (4,661 ms).
- WHY IT RAN 62 MINUTES AND NOT 49: the last file standing was tests/sound/deaf.test.ts (the sound's, not
  mine), one worker alone for about 19 minutes (7:11 to 7:30 AM). On this main it rides, while it is imported,
  the first level AND the three levels the plan's review samples of each of the eight lands, both ways (commit
  c252d94e2, "the deaf rides go beyond a land's first level"); on the T47 run it rode the first levels alone.
  STATED from the file and the two logs; nothing of it failed. A whole run on this main is about an hour.
- LIGHT WORK BESIDE THE RUN, said plainly; the run is green and I hold that none of this takes from it, but
  it is the lead's to judge: reading files with rg and sed; mails (6:29, 6:45, and reading four); five
  `git fetch --filter=blob:none` (agent/enemies-pack, agent/world-floors, agent/world-effects, trial/t47,
  agent/riders-t47-rides) and one fetch of 540 named blobs (the paths that differ between this sha and the
  riders' 07d68872, about 200 MB into .git), all with GIT_NO_LAZY_FETCH=1 where a tree was read; `git
  ls-remote`; one new sparse worktree /tmp/t48-wt (3 MB) in which drafts for T48 were WRITTEN AS TEXT and
  nothing was run; ps, df, wc on the log. No vitest, no tsc, no vite, no browser, no checkout in the run's
  tree until BUILD EXIT stood in the log.
- Free space of the disk: 3,380 MB free of 25,189 MB (`df -m /`, 7:36 AM); 3,677 MB at 6:30 AM. No new
  clone or node_modules.
- PICKS: 141 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, then
  `git checkout -- work/PICKS.md`); 142 on 009e34b5. GONE (1): "OFF in this rev" (kinds.ts). COME: none.

### 2. THE STILLS, AND WHAT I SAW

Made on d0170d96 (main 5c604899 in the name), by out/work/scene/line-on/still.mjs: the scene's dev page
(src/scenes/level/dev/index.html) with the machine's own Chromium through tools/browser.mjs; the demo state
with TWO MARKS LAID BY HAND at the knight (the door `loadLined`), the real painters and the LA1.1 pack; each
picture taken by the page's own `png` door, switch off and switch on, the state the same. NOT a ride, NOT
`window.game.draw()`. The cost of the second listing on a real card is UNKNOWN: no measure of it is in the
tree.

- `sheet-line-main5c604899-four-windows-off-on.png` (sheet.py): the four windows of Phase 1, off | ON.
- `sheet-line-main5c604899-four-windows-where-it-shows-x3.png` (zoom.py): for each window the four places
  where the two pictures differ most, x3, off | ON. MEASURED BY THE SCRIPT, which asserts that each window's
  pair differs and that EACH crop pair differs before it writes the sheet: pixels that differ, wide 831,
  ipad 1,367, phoneUpright 1,115, phoneSideways 1,195.
- The marks were read back from the DRAWN picture: two large rings of pale red with a dark and a pink edge
  stand in every still, each with an inner ring.

What I see, faults included:
1. With the switch OFF the mark's edge passes UNDER every body: a boar raider, a hound, a body white with
   the hit flash, the grey disc of a stand-in, each hides the edge where it stands on it.
2. With the switch ON a thin PALE PINK line, one or two pixels wide, is drawn along the mark's edge OVER
   those same bodies (raiders, hounds, the white hit-flash bodies, a frozen blue body, the stand-in's grey
   disc and its white ring, the swing arcs, the Captain's feet and the lower rim of his shield). The dark
   band of the edge stays under the body: the line alone crosses it. It is easy to see on a dark body and
   on the grey disc, hard to see on a white hit-flash body.
3. The knight and the numbers and health marks stand OVER the line in every window: no line crosses him.
4. FAULT, with my pick: the line is ALSO drawn over STANDING SOLIDS. In phoneUpright it crosses the corner
   of a ruin's stone block and the foot of a stone pillar, so the mark reads as painted up the stone. That
   is my own earlier PICK (the line is listed after the last body, and a raised solid is listed among the
   bodies by its foot). My pick: left as it is in this sha (the switch alone, as ordered); for T48 I offer
   the cure "no line where a raised solid stands" as its own red-first thing, if the lead says yes.
5. FAULT of the stills, not of the game: the demo state's bodies are a crowd laid by hand around two marks
   larger than any attack of land 1; a real ride shows fewer bodies on an edge. And my first try, the demo
   state as it stands, gave the SAME picture off and ON in phoneUpright (no body stood on an edge): hence
   the door that lays the marks at the knight.
6. I saw no picture in which the line is drawn where the mark's own edge is not, and none with the mark's
   fill drawn twice.

### 3. THE JOIN OF T47 (the lead's mails of 6:28, 6:31, 7:03, 7:32 AM)

- The red the enemies' builder met (tests/scenes/level/marks-under-rider, 1 case, on D PACK 2): the file
  pins no figure; it plays every file of replays/ through the scene and asks, of each ride, (a) that some
  step lists a mark and (b) that no mark stands after the knight. The red was (a) for
  replays/la1-1-none-seed-3.json on the old ride. My pick (a asked of the rides together) was ruled YES at
  6:31 AM and is NOT NEEDED now: see below. The edit stays unbuilt.
- MEASURED on the riders' sha 07d68872ace85333e7f0d0b49a28faff03db6b1f (one child of trial/t47 967c5937,
  the three rides recorded anew), alone, after the flip's run had ended:
  `npx vitest run tests/scenes/level/marks-under-rider.test.ts`: 1 file, 6 passed, 0 failed, 136 s. Steps
  with a mark listed: la1-1-all-seed-0 2,419 of 39,019; la1-1-none-seed-0 6,543 of 41,837;
  la1-1-none-seed-3 1,293 of 13,375.
  `npx vitest run tests/scenes/level` (7:33:27 to 7:35:52 AM, out/work/scene/join/level.json): 98 files
  passed of 98, 610 tests passed, 0 failed, 0 skipped; `npx tsc --noEmit -p .` exit 0, run beside it.
- NO PIN MOVED, NO CHILD MADE. NOT RUN by me on 07d68872: any test outside tests/scenes/level, the build,
  a whole run.

### 4. ANSWERS GIVEN, AND WHAT STANDS OPEN

- To the effects' painter (6:45 AM): the spark's `form` and `size2` are as he picked, built in commit
  6e2029ec0 of the T47 hand-in (tests/scenes/level/spark-body.test.ts), not on main 5c604899. The shot's
  `angle`, `from`, `flown` are DRAFTED for T48 and not run.
- To the lead (5:59 AM): the Rally's ring; ruled at 6:15 AM, "no cure of yours".
- NOT DONE, all for T48 on T47's landed main: O1082 (the gate's leaving; agent/scene-t48 d3e24aed, not
  handed in); the word `patch` and the cast's discs; `arenaWall` and `gates`; the Gargoyle block's end; the
  shot's three facts; the standard's health item; the entry marks of Call to Arms and Rookery Call (the
  lead's orders of 7:30 and 7:36 AM: red first, turned in, one drawn radius inward); the mapper's O1452.

## THE SCENE'S ONE SHA FOR T47: THE RAISED SOLID DRAWN, R88, R131, THE CHARGE'S SEAMS, THE AIM, THE SHOT AT ITS HEIGHT (written Dec 5, 5:44 AM MT by my clock)

### 1. THE HAND-IN: agent/scene-t47 `009e34b51496aaaee462f00b7224c4dba73d0afe`

- Made from the T46 hand-in 279c7f307980d47c9653542ae2f07c1874197911 (which holds the landed main of T45,
  739c642a341e7e1b8c9d7a00e1d868af4a47ebbf, by a merge). origin/main read
  739c642a at 5:44 AM by my clock (`git fetch origin main`; `git merge-base --is-ancestor origin/main HEAD`:
  yes): T46 HAS NOT LANDED, so this sha is handed in on the main of T45, as the lead's mail of 4:45 AM foresaw.
  No merge was needed and none was made; when T46's main lands I merge it (never rebase, never force) and say
  what was run on the merge.
- src/data/MANIFEST.json is NOT moved (MEASURED: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json`
  is empty). Nothing outside src/scenes/level/ and tests/scenes/level/ is written (MEASURED:
  `git diff --name-only 279c7f307 HEAD | rg -v "^(src|tests)/scenes/level/"` gives nothing).
- MEASURED, the whole run, ALONE: `nice -n 15 npm test` then `nice -n 15 npm run build` on 009e34b5
  (out/work/scene/t47/whole.log), START 4:45:13 AM, TEST EXIT 0 at 5:33:40 AM, BUILD EXIT 0 at 5:33:55 AM:
  1,216 files passed of 1,216; 19,799 tests passed, 0 FAILED, 81 skipped, 6 expected fail, 15 todo (19,901);
  the plan-values check and tsc --noEmit 0 (they are the first two parts of `npm test`); the build 0.
  Duration 2,896.90 s. tests/world/kit/ui_kit.icon.test.ts did not red.
- MEASURED, the quick list before it (4:40 to 4:45 AM, out/work/scene/t47/quick.json), on 009e34b5: 1,928
  tests passed, 0 failed, 0 skipped.
- Free space of the disk: 4.0 GB free of 25 GB (`df -h /home/user`, 5:44 AM). No new clone, worktree
  or node_modules was made.
- Light work beside the whole run, said plainly: this report's text was written while it ran, and three
  `git` readings (log, rev-parse, fetch of main with GIT_NO_LAZY_FETCH=1). No browser, no vite, no vitest.
- PICKS: 142 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, then
  `git checkout -- work/PICKS.md`; 135 on 279c7f30). COME (8): the shot's height has no easing from a muzzle
  (kinds.ts, shotLiftL); the shot's shadow is laid with its missile (table.ts, shot); an enemy's item says its
  act's aim in `angle` (model.ts); a raised solid gives way to nothing (model.ts); the block's life (kinds.ts);
  the ghost layer of a cut is not dimmed (view.ts); a lord's body has the form `boss` (bodies.ts); the guarded
  spark's ticks in the painter's words (model.ts). GONE (1): the data names the hitstop and the fall of a
  boss's death now (bodies.ts).

### 2. WHAT IT HOLDS, a line a thing, each red first

| Thing | Order | Red first | Test | Sha |
|---|---|---|---|---|
| A RAISED SOLID IS DRAWN: each seen barrier of `state.field.barriers` is an item `solid` of the look `barrier`, at its place, among the bodies by its ground anchor; it leaves the list on the step it leaves the rules (`lowerBarrier`, and `barriersStep` at `until`) | lead 3:56 and 3:59 AM | 6 of 6 | barrier.test.ts | a7e1cdbf |
| R88: the listed looks dimmed inside a mark as painted and about a drawn missile, by one bit of the stencil | T47 list; O1223 | 9 of 14 | dim.test.ts, dim-view.test.ts | a7e1cdbf |
| R131: the pennant's item `status/rallied` | T47 list | 5 of 8 | (7407d387) | 7407d387 |
| The Charge's two seams (O961): `shape/unbroken_charge/sector/block`; an armed shape listed as any shape | T47 list; effects' painter 2:08 AM | 7 of 10 | (7407d387) | 7407d387 |
| A dead giant listed for the data's hitstop and fall (R21) | T45's rest | 1 of 11 | (7407d387) | 7407d387 |
| A wind-up's first step takes the aim's side | lead 3:24 AM | red first | enemy-mirror.test.ts | 6e2029ec |
| No enemy's bar under the Revive prompt | lead 2:15 AM | red first | no-bar-under-revive.test.ts | 6e2029ec |
| The spark's two words: the struck body's `form` and its radius in `size2` | lead 2:58 AM | red first | spark-body.test.ts | 6e2029ec |
| An enemy's item says the aim of its act in `angle` | giants' painter 4:14 AM, on the lead's 4:02 AM | 1 of 4 | enemy-aim.test.ts | be19d5d4 |
| A shot in flight drawn the plan's `shot_flight_height_L` up the screen, over a shadow on its ground point | T47 list | 4 of 5, and 1 of dim-view, 1 of in-mark | shot-height.test.ts | 8ec0702d |
| An old sentence of kinds.ts on R71 mended | lead 4:22 AM, point 2 | (words) | - | 8ec0702d |

O642 (the lead's 3:53 AM: "your test holds that no cone is drawn at the Hook"): STATED, held already by
tests/scenes/level/hazard-mark.test.ts l.100 to l.134 (a hazard of the mark kind `none` is listed as nothing
at all, every shape, a missile neither); nothing new built.

### 3. THE RAISED SOLID

- CAUSE (STATED, by reading, as the marks' painter found it): model.ts listed `state.field.solids` alone; a
  barrier stands in `state.field.barriers`.
- THE LOOK IT WEARS until its painters' pictures stand: the stand-in of a solid of its shape, a round one as
  a Small solid, one with a spine as a Long solid (table.ts, SHAPED_SOLIDS; PICK). A painter registers
  ('solid', 'barrier'): the floors' builder for the fallen block, the knight's painter for Vane's pikes (the
  lead, 3:59 AM). `barrier` is NOT in SOLID_CLASSES: no floor painter is asked for it by that list.
- PICK: a raised solid gives way to nothing (BUILD-57 point 9 names a prop).
- STILLS, made by out/work/scene/barrier/still.mjs on the scene's dev page (door `loadBarriers`), from main
  739c642a and this branch, the demo crowd, row computer:
  out/work/scene/barrier/barrier-main739c642a-{wide,ipad,phoneUpright,phoneSideways}{,-none}.png and the
  sheet sheet-barrier-main739c642a.png. MEASURED by the script: each pair (none, with) differs, in all five
  windows; errors none. A stand-in laid on a dev page: read back from the DRAWN picture (the pixel at the
  long's middle 179,171,149 in all four).
- SEEN, all four windows: a pale grey long bar up and left of the knight and a pale grey round up and right
  of him, flat, with a darker rim and a small middle mark: they read as plain stone, not as a wall of the
  keep. FAULTS: a stand-in, no height, no painted face; on phoneUpright a pale round thing of the demo lies
  over the round's right edge (it is in the control too); nothing shows that the long one is pikes.

### 4. R88, THE DIM INSIDE A MARK

- HOW: one bit of the picture's stencil (src/scenes/level/dim.ts, DIM_BIT; the wash's count keeps the other
  seven). Before the first listed thing of a picture that holds a mark or a missile, the marks' own shapes
  (as painted) and a round of `shot_clear_radius_L` about each drawn missile are laid for the bit; every run
  of listed things is laid twice, as asked where the bit is not set and at `effect_in_mark_alpha` where it
  is. A picture with no mark and no missile makes no turn at all (dimFacts.runs 0).
- PICK: the ghost layer of a cut (the picture before a cut, shown for the cross-fade) is not dimmed.
- THE PROOF ON THE PIXELS IS MY OWN PROBE: `node src/scenes/level/dev/dim-proof.mjs` (PASS; 8 min 1 s; run on
  009e34b5; log out/work/scene/dim/proof.log). NO TEST HOLDS THESE FIGURES: they are STATED by the lead's
  rule of 2:20 AM until one does; what the tests hold is the laying (the turns, the two runs, the shares).
  Software card (the machine's Chromium), ride LA1.1 seed 20261202 at tick 4922 (lance 1, censer 1, holy
  mutation 2), the cap crowd, row computer:

| Window | differ outside a mark | differ inside | darker | brighter | probe: stencil only | probe: inMark only | draw+render off | on |
|---|---|---|---|---|---|---|---|---|
| wide 1920x1080 | 0 | 8,029 | 6,214 | 1,630 | 12 | 347 | 406.1 ms | 451.7 ms |
| ipad 2048x1536 | 0 | 13,251 | 10,338 | 2,583 | 9 | 504 | 598.3 ms | 665.7 ms |
| phoneUpright 1179x2556 | 0 | 13,403 | 10,490 | 2,626 | 16 | 519 | 576.9 ms | 628.9 ms |
| phoneSideways 2556x1179 | 0 | 10,567 | 8,094 | 2,235 | 60 | 510 | 561.5 ms | 620.5 ms |

- READ: nothing changes outside a mark. "Brighter" inside: a DARK listed part dimmed lets the mark under it
  show (the dim is a lower alpha, not a darker colour). "Stencil only" and "inMark only" are the edge pixels
  where the laid shape and `inMark`'s answer differ: under 0.1% of the pixels inside, at the outline.
- COST: about +9 to +12% of draw and render on the software card with about 1,500 mark parts laid for the
  bit; draw() alone +0.3 to +0.5 ms. ON A REAL CARD: UNKNOWN. The memory figure of Dec 4 is STATED.
- STILLS (main 739c642a and this branch; the names say the ride, not the main: the three sheets below say
  it): out/work/scene/dim/dim-LA1.1-20261202-<window>-{control-off,on,probe}.png, the crop
  crop-wide-off-on.png, and sheet-dim-main739c642a-{ipad,phoneUpright,phoneSideways}-off-on-probe.png (the
  script proves off, on and probe differ in each).
- SEEN, all four windows: OFF, the lance's flame lies bright over the red lane mark right of the knight and
  hides it. ON, the flame is whole up to the mark's edge and faint inside it, the mark and the bodies in it
  readable through it. PROBE (a listed magenta sheet over all): whole outside, thinned exactly inside each
  mark's painted outline; sparks, numbers and the white bursts lie over it, undimmed, as they are not listed.
  FAULTS: the cut at the mark's edge is hard (the flame steps from bright to faint on one line); on
  phoneUpright the flame's tip past the mark's far edge is bright again, a small detached flare; a greenish
  ring under the flame shows through inside the mark.

### 5. THE SHOT AT ITS HEIGHT

- WHAT: the item says the ground point as before (the rules' place). The stand-in lays a shadow on it (as wide
  as the disk, `shot_shadow_h_share` as tall, `contact_shadow_rgb`, `shot_shadow_alpha`) and the missile and
  its tail `shot_flight_height_L` up the screen. `inMark` and the dim's round are about the DRAWN missile
  (BALANCE-feel.md l.206). Every number read from the data.
- PICKS: no easing of the height from a muzzle (l.204: no painter names a muzzle in this tree); the shadow is
  laid with its missile, so over a body it passes (l.205 asks it with the contact shadows).
- NOT DONE of this row: the drawn release point (the effects' painter, 4:30 AM: release.json of the knight's
  painter, agent/bodies-q4-sheet 822105f3, not on main); the sight glint on W3; the tail of
  `shot_tail_len_L` (the tail is still the last tick's travel); the two rim lines; the shadow as an item of
  its own among the contact shadows; the item's way, travel and owner's attack (the effects' painter's ask
  O1398: rows of kit/REQUESTS.md follow from the lead).
- STILLS: out/work/scene/shot/shot-main739c642a-<window>{,-none}.png, sheet-shot-main739c642a.png (door
  `loadShot`; MEASURED by the script: each pair differs; the drawn pixel at the missile's place 255,247,214
  in all four, at the ground point about 80,78,30, darker than the grass). SEEN, all four: a small pale round
  over a small flat dark oval on the grass, right of the knight; it reads as a thing in the air. FAULTS: a
  plain ball, no bolt, no tail in this still (it is laid at the tick's start), no rim.

### 6. NAMED, as the rules ask

- (a) THREE MAILS BORE STAMPS NOT READ FROM THE CLOCK: "3:24 AM" to the pipeline builder, "3:27 AM" (a mend)
  to the lead, "3:40 AM" to the knight's painter; mended at 3:33 AM. Every stamp since is read.
- (b) NEW WORDS ANOTHER PART READS: the spark's `form` and `size2` (effects' painter, contract's builder); the
  status look `rallied`; the shape state `block` of `unbroken_charge`/`sector`; the wash's count is 7 bits;
  the solid look `barrier`; an enemy item's `angle` (giants' painter); the dim's turns in the view.
- (c) The 3:13 AM mail's PICKS line was mended at 3:23 AM (4 come, 2 gone).
- (d) NEED: the weapons' rules lay no `armed` shape of the Charge. MY PICK: src/sim/weapons/unbroken_charge.ts
  shows a sector at the knight, dir his facing, phase `armed`.
- (e) THE AIM'S COUNT (MEASURED earlier, out/work/scene/aim/count-aim3.log): wind-ups begun against their
  aim over the nine stored rides, before 18, now 0.
- (f) THREE LINES OF src/contracts/world.ts that follow and are not mine: an enemy item's `angle` (built,
  PICK), `cast` (T48), `gates` (T48).
- (g) O1336: I give the quarrel no look at its end in this sha, so I am not yet a reader of an elite shot's end.

### 7. THE FIVE ASKS OF THE MARKS' PAINTER'S TABLE (the lead, 3:56 AM), a line each, NOTHING BUILT

1. A hazard's item says its card: the seam is the contract's (R71's word); my item hands the printed kind on
   in `mark` today. Settled with the marks' painter at 4:27 AM as the word `patch` with `cast`: mine, T48.
2. A role's entry marks listed as the giants' are: the seam is the roles' builder's and the contract's (a
   field of the fight the scene may read; I read no bag by guessing). Mine to list once it stands: T48 or after.
3. The Fox's dust trail as a neutral warning with its own word: the roles' builder lays a hazard with an
   effect and a mark word (R71's neutral kinds, a new word); I list it as any neutral; the marks' painter
   paints. Round after the word.
4. The Roar's gust: the same seam as 3.
5. A health item for the standard: mine (FORMS_WITH_HEALTH has no part); MY PICK: an item `health` of the
   prop's id where the rules give the standard a health; T48, after the cast.

### 8. NOT DONE, AND WHAT WAS NOT RUN

- THE FLIP OF `MARK_LINE_LISTED`: not made. It is ordered as a sha of its own on T46's LANDED main, and main
  read 739c642a (T45) when this run began. It follows on the landed main, test turned red first, a still of
  each window by the door that draws true.
- The Crossbowman's sight glint and release point (section 5). The field under a standing Level up hand
  (MY PICK stands: a door of the view that says "this picture's list equals the last one's"; not built).
- T48 after this: O1082 (the Plunderer through a gate), `patch` and `cast`, `gates`, the standard's health.
- NOT RUN: `npm run bots`, the play proof, the closing gate, a real card, any ride of a boss fight with a
  raised block (the barrier is proved on the demo state and by the field's own step, not in a played fight).
- MEASURED AFTER THE WHOLE RUN, alone, the guard of the card's programs on the page this sha built:
  `node tests/ui/programs-page-check.mjs` (out/work/scene/t47/guard.log), exit 0, PASS: wide (computer, 240 by
  135), 39,096 steps of 39,096, 39,100 pictures, 605 s (10 min 9 s of the clock): 8 programs made before the
  ride's first step, no program of the card made inside the ride. So the dim's turns make no program in a
  ride. The other six stored rides: NOT RUN.

## THE SCENE'S ONE SHA FOR T46 ON THE LANDED MAIN OF T45: R134, O1378'S GUARD, O893, O1217, THE TURN, THE BOX'S ENDS (written Dec 5, 3:22 AM MT by my clock)

### 1. THE HAND-IN: agent/scene-r134 `279c7f307980d47c9653542ae2f07c1874197911`

- A merge (with the trailer; no rebase, no force) of 601ac353989bdc3408e4de4e5679b051a97e5715 and the landed
  main of T45 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf. It holds the guard agent/screens-3-guard
  9541c0685ec0390881d46112cd18f2115267cd67 by the merge 02aaf053 (the lead, 1:34 AM). src/data/MANIFEST.json is
  NOT moved against this main (MEASURED: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json` is empty;
  the data's 9bd68100, which the turn merged, is in T45's main). Files of it that main does not hold, MEASURED
  by `git diff --name-status origin/main HEAD`: src/scenes/level/{bodies, laid-box, measure, model, view}.ts,
  dev/dev.ts, dev/programs.mjs, dev/turn-strip.mjs; tests/scenes/level/{enemy-mirror, figure-under, ice-under,
  laid-box-grown, marks-under-rider, no-wait}.test.ts (new), flip-none and seam-bodies (changed); the guard's
  four files under tests/ui/ and its report work/reports/screens_helper_3.md (the third screens helper's, by
  the merge the lead named; none of them written by me).
- A RED OF MY OWN, FOUND BY THE QUICK LIST AND CURED BEFORE THE HAND-IN (never mailed red): on 02aaf053 the
  quick list (2:15:50 to 2:18:39 AM, out/work/scene/guard/quick-pre.json) stood at 135 files, 1,700 passed,
  10 FAILED, all `ReferenceError: document is not defined`: the warm cap's `new AlphaFilter` stood in the
  view's constructor (0cd28d56), and the engine makes a filter's program by asking its adapter for a canvas,
  which a test's node with no page cannot give. Red in tests/scenes/level/{field-standins, floors, in-mark,
  laid-box-grown, mark-line, mark-over, seam-18, seam, since-end, view}.test.ts. THE CURE (601ac353, view.ts,
  `canMakeACanvas`): the filter is made only where the adapter's own door gives a canvas; on a page nothing
  changes (the guard's whole ride below is the proof that the program still stands before the first step), in
  a node with no page the box stands with no filter, and nothing is drawn there. MEASURED after it: the ten
  and no-wait.test.ts, 11 files, 69 tests passed, 0 failed. MY FAULT in the order of work: 0cd28d56 and
  9c7858b2 were pushed after no-wait.test.ts and the guard test alone, not after the scene's own folder.
- MEASURED, the quick list on 279c7f30 (`npx vitest run tests/scenes/level tests/no-clock.test.ts
  tests/world/floors tests/sim/contract/world-shape-of.test.ts tests/world/sheets tests/world/marks
  tests/sim/contract/world-laid-box.test.ts tests/ui/programs-made.test.ts tests/ui/ride-list.test.ts`,
  2:22 to 2:26:36 AM; out/work/scene/t46/quick.json): 143 files, 1,866 tests passed, 0 failed, 0 skipped.
  tests/ui/ride-list.test.ts, red 15 of 15 on 02aaf053 with main's old rides, is green with T45's rides.
  `npx tsc --noEmit` exit 0.
- MEASURED, THE WHOLE RUN, ALONE and niced (`nice -n 15 npm test`, then `nice -n 15 npm run build`; log
  out/work/scene/t46/whole.log; beside it on this machine: one `git push`, two `git diff` of names, polls of
  the log, and the writing of this text; no other test, browser or build): `npm test` 2:26:42 to 3:11:49 AM,
  exit 0: 1,207 files passed, 0 failed, 0 skipped; 19,839 tests: 19,737 passed, 0 failed, 6 expected fail,
  81 skipped, 15 todo (2,697.41 s); plan-values OK and tsc 0 within it; tests/world/kit/ui_kit.icon.test.ts
  green. `npm run build` exit 0 at 3:12:05 AM: dist 3,671 files, 122,566,317 B.
- MEASURED, THE GUARD'S WHOLE RIDE on this sha's built page (`node tests/ui/programs-page-check.mjs`, alone,
  after the whole run; log out/work/scene/t46/guard.log): 3:12:13 to 3:22:05 AM,
  exit 0: "programs: PASS  wide (computer, 240 by 135), 39096 steps of 39096, to the ride's end, 39100
  pictures, 587 s: no program of the card is made inside the ride"; last line `programs: PASS`. 8 programs
  made before the ride's first step: six at step 0 with no screen up (batch, color-matrix, two blurs, mask,
  graphics) and two at step 0 on the screen hud (the batch with the flat word, dusk-flat; and a twin of 834 +
  435 letters, the alpha filter's). Beside it: reading of files and one `git diff`; the PICKS count.
  BEFORE IT, on 02aaf053 with the join's three rides laid in the working tree only (1:56:22 to 2:06:31 AM,
  out/work/scene/guard/proof.log): PASS, 39,096 steps of 39,096, 591 s, 8 programs before the first step.
- PICKS of the scene and its tests on this tree: 135 MEASURED (`node tools/picks.mjs`, `rg -c` of the
  scene's rows, work/PICKS.md put back by `git checkout`). It was 133 on cc2187bb. MEASURED by `git diff origin/main HEAD` of
  the two folders: four PICKs come (the turn's lock, bodies.ts; the box kept from a body's first mark,
  laid-box.ts; a figure's place under the top interface, model.ts; the view's own door read for a body's box,
  view.ts) and two go (the two of the old turn in bodies.ts, which the plan's line now settles).
- Free disk: 4.2 GB of 25 after the whole run and the build (`df -h /`).

### 2. R134: THE FLAT PROGRAM AND THE GROUND CAP'S ARE MADE BEFORE A RIDE'S FIRST STEP

- THE FAULT, MEASURED on the built page of cc2187bb (src/scenes/level/dev/programs.mjs, a stored ride played
  by the game's own door, the card's `linkProgram` counted with the step it fell in; the stored ride
  la1-1-all-seed-0): the engine's batch program with the flat word (the scene's FlatPicture, `flat`) was made
  at step 133 (the first flat picture of the field), and the AlphaFilter of the ground looks' cap at step 699
  (the first ground look), both inside the ride.
- THE CURE (view.ts, `warm`, `warmCap`; exported words `WARM_PICTURE = 'warm'`, `WARM_CAP = 'warm cap'`), by
  the SAME path the game's sink uses and no call of the card by hand:
  (a) ONE FLAT PICTURE DRAWN OFF THE SCREEN: a FlatPicture of the engine's own white pixel, a pixel clear of
  the canvas's first corner, the scene's own child after the field and before the frame, in no list of the
  model. It stands in every picture, so the program is made by the land's first picture, which the app draws
  with no step and waits for, and again at once after a lost drawing context.
  (b) ONE PIXEL UNDER AN AlphaFilter of the cap's own settings at strength none, on the canvas's first pixel
  (a filter whose picture lies outside the canvas is not run), which lays nothing. It is shown only in the
  pictures before a ride's first step (`reset()` shows it, `tick()` hides it): a filter is a pass of its own.
- THE RED FIRST: tests/scenes/level/no-wait.test.ts, 5 tests: 4 of 5 red without the cure, 5 of 5 green with
  it (MEASURED, both).
- MEASURED on the built page (tree cc2187bb with the cure; out/work/scene/programs/PROGRAMS-cure.json,
  cure.log), all four windows: 8 programs before the first step, the flat program and the alpha-filter among
  them; after the first step only the screens' color-matrix-filter at step 419 in wide, ipad and the upright
  phone (the screens' own, cured in T45 by d9a527bc5), none in the sideways phone. THE CURE HOLDS BOTH
  PROGRAMS (the mapper's O1368 and its UNKNOWN of 1:51 AM): the guard's ride above finds none inside the ride.
- THE COST AT THE LOAD: not measurable against the noise. The land's first picture, one run each (STATED as a
  probe's figures, no test holds them): wide 1,340.3 ms before (the page's clock) and 1,315.5 ms after (node's
  clock); ipad 1,670.2 after; the upright phone 1,642.3 before and 1,679.8 after; the sideways phone 1,833
  after. The two clocks differ, so the pairs are a size and no proof of a gain or a loss.
- EVERY OTHER PLACE OF THE SCENE WHERE A THING IS FIRST MADE AT ITS FIRST SHOWING (STATED, read):
  src/scenes/level/flat-picture.ts (the flat word): before the ride, by (a).
  view.ts `groundOf` (the cap's AlphaFilter): its PROGRAM before the ride, by (b); its room (the filter's
  texture and frame buffer) is still made inside the ride at the first ground look: A ROW, cost UNKNOWN.
  After a lost context inside a ride the cap's program is made again at the next ground look: A ROW.
  view.ts `cacheAsTexture` (Reduce motion's ghost at a cut): a room made at the cut: A ROW, cost UNKNOWN.
  view.ts `new Texture` (a window on a sheet already on the card): nothing made on the card.
  shapes.ts GraphicsContext: geometry, the graphics program stands before the ride (the guard's list).

### 3. O1378: THE GUARD THAT NO DANGER MARK IS LISTED AFTER THE KNIGHT

- tests/scenes/level/marks-under-rider.test.ts (9c7858b2) rides the three stored rides of replays/ and reads
  the scene's list at every tick: no item of a danger mark is listed after the knight's. WHAT IS LISTED AFTER
  HIM, and by which ruling: a missile (`shot`); the upper part of a standing solid (BUILD-57, point 9(c)); a
  body lower on the screen than he; the weapons' shapes; gold cues and numbers. It rides those three rides
  alone: a land they never reach is not held by it (NOT DONE: the other six stored rides).

### 4. STACKED UNDER IT SINCE T44, NAMED AGAIN (the sections "O893, O1217, THE ENEMY'S TURN" and "THE BOX'S ENDS" below tell them whole)

- O893: a damage figure is kept under the top interface's lower edge (its PICK in model.ts; new word
  `SceneModel.setScreen`). O1217: no ice for a body under ground.
- THE ENEMY'S TURN by the plan's line (`enemy_mirror_deadzone_share`, `enemy_mirror_hold_s`; the side locked
  through a wind-up and its strike, a PICK at bodies.ts l.116). MEASURED on the stored ride: turns 26,921
  before, 29,186 after; turns inside a wind-up or a strike 112 before, 0 after. THE QUESTION HELD, with my
  pick (MENDED at 3:27 AM: this line and my 3:13 AM mail first misnamed it as "the lock through the recovery
  too", which was never asked and which the plan's line forbids: "then allow it in recovery or movement"):
  18 wind-ups of the measured ride begin with the body turned against its aim; on a wind-up's FIRST step,
  shall the side be taken from the aim (`act.dir`) where it leans past the dead share, the hold not waited
  for, and locked from there? MY PICK: YES; NOT built in this sha (the ruling of Dec 4, 11:03 PM gives the
  first step to the ordinary rule); built in the T47 sha on my pick unless the lead says no. The data's `enemy_turn_hold_s` is read by no line of the scene after this lands.
- THE BOX'S ENDS (O1347; laid-box.ts `GrownBoxes`, two PICKs): a mark's maker is answered the box about every
  picture laid for it since its mark first stood. Words of the view: `LevelView.laidBox(id)`,
  `LevelView.markLine`. `MARK_LINE_LISTED` stays false (kinds.ts l.240): the marks' painter says at 2:27 AM
  that this main holds its reader of the line (MARKS 23, MARKS 24) and that its rehearsal with the word set
  true by hand held pair for pair on 18 ticks; THE FLIP IS NOT IN THIS SHA (its own red-first and whole run:
  T47, on the lead's word).

### 5. NOT DONE, AND WHAT I DID NOT RUN

- THROWN AWAY: the whole run of 5eaa7109 (12:38:51 to 12:51:48 AM) was stopped for R134 and counts for nothing.
- NOT RUN on 279c7f30: `npm run bots`, the play proof, the gate; the four windows' programs measure
  (dev/programs.mjs) on this sha (run on cc2187bb with the cure; the guard rides wide alone); any still.
- NOT DONE: the PICK at bodies.ts l.172 (the boss's death: `boss_death_hitstop_s`, `boss_death_key_s`,
  `boss_death_fall_s` stand in the data now, the pipeline's builder, 1:32 AM) is not undone; paintCut (R95,
  R128); the box's measures 1 and 3 on the other six rides; the flip of `MARK_LINE_LISTED`.
- FOR T47, each red first, one sha with its own whole run: R88 (the how measured first: the listed looks laid
  twice in two boxes under one stencil of the marks as painted and the missiles' rounds; warmed before the
  ride if the stencil links a program); R131 (the look rallied); the Unbroken Charge's two seams (O961, the
  effects' painter's words of 2:08 AM); no enemy's bar while the Revive prompt is up (ruled 2:15 AM); the
  Crossbowman's shot at the bow's height with its small shadow and the sight glint on W3; with the third
  screens helper, whether the field under a standing Level up hand need be drawn anew each picture.
- THE RING AT THE WALL (closed, the lead 2:05 AM): the Ironclad Captain's slowed mark (item `status`, look
  `slowed`, id 602), listed after its body and so over the wall's stones; 396 of 907 pale pixels left of the
  bound's line, 13 px = 0.16 L past it; no cure before Brandon's eye.

## R123 HANDED IN ON THE LANDED MAIN OF T44; THE BOX'S ENDS AS THEY STAND (written Dec 5, 12:34 AM MT by my clock)

### 1. THE HAND-IN: agent/scene-r123 `cc2187bbb34772f4f38f485d561007faaf482958`

- A merge (with the trailer; no rebase, no force) of e981ad194656c7ff5529f72682443957220ff9dc and the landed main
  of T44 f66c178ee9f7fc7c641195aee51167059aedc21a. src/data/MANIFEST.json is NOT moved (MEASURED: `git diff --stat
  f66c178e HEAD -- src/data/MANIFEST.json` is empty).
- HOLDS: R123's scene side as the section "R123 as it stands" below tells it (the second listing of a danger mark
  as its pale line with `line` and `maker`, after the solids lower than every body and before the health marks;
  the sink's `laidBox`; the stand-in's line), the switch `MARK_LINE_LISTED` OFF (addendum 029 rule 12: the game
  lists no line; the flip is one word, on a tree that holds the marks' reader of `line`, `maker` and `laidBox`,
  which this main does not hold: STATED, `rg "function lineOf|laidBox" src/world/marks/paint.ts` finds nothing on
  it), and the dev tools of the three owed measures. New public words of the view: `LevelView.laidBox(id)` and
  `LevelView.markLine` (told to the screens' builder and the contract's at this hand-in).
- MEASURED, the quick list before the whole run (`npx vitest run tests/scenes/level tests/no-clock.test.ts
  tests/world/floors tests/sim/contract/world-shape-of.test.ts tests/world/sheets tests/world/marks`, 11:52:10 to
  11:54:21 PM): 127 files, 1,646 tests passed, 0 failed, 0 skipped. `npx tsc --noEmit` exit 0.
- MEASURED, THE WHOLE RUN, ALONE and niced (`nice -n 15 npm test`, then `nice -n 15 npm run build`; log
  out/work/scene/r123/whole.log; beside it on this machine: reading files, polls of the log, and the
  writing of this text; no other test, browser or build; the box's measure had been stopped before it):
  `npm test` 11:54:28 PM to 12:32:51 AM, exit 0: 1,153 files passed, 0 failed; 18,483 tests: 18,384 passed,
  0 failed, 6 expected fail, 78 skipped, 15 todo (2,293.12 s); plan-values OK and tsc 0 within it;
  tests/world/kit/ui_kit.icon.test.ts green. `npm run build` exit 0 at 12:33:07 AM: dist 3,657 files,
  119,136,813 B. Free disk after it: 7.3 GB of 25 (`df -h /`).
- PICKS of the scene and its tests on this tree: 133 MEASURED (`node tools/picks.mjs`, `rg -c` of the scene's
  rows, work/PICKS.md put back by `git checkout`).
- NOT DONE: rule 10's batches and frame time with the line listed; a still of the line drawn on a landed tree
  (no landed tree holds a reader of `line`).
- NOT IN IT, stacked on it and pushed, for the round after T45's cut: O893 and O1217 (agent/scene-o893), the
  enemy's turn (agent/scene-turn, which merges agent/data-views 7de59484 and so moves the data set), the box's
  ends (agent/scene-box 1c096f14d028b2701241f1c52514fa6160f58c30): one sha on this main with its own whole run.

### 2. THE BOX'S ENDS (the lead, 11:03 PM point 1; O1347): BUILT on agent/scene-box, NOT handed in

- THE CURE (src/scenes/level/laid-box.ts, `GrownBoxes`; view.ts): for a body that an item of the kind hazard
  listed in the picture names as its `maker`, the sink's `laidBox` answers the box about every picture laid for
  that body since a mark of it first stood, each taken about the body's place of its own picture and set about
  its place of this one, grown and never shrunk; forgotten in the first picture that lists no mark of the body
  and at a level's end (`reset`). null as before where the maker laid nothing in this picture. Every other body:
  this picture's box alone. No object is made at a picture but the row of a maker newly seen.
- PICKS, two: one box a BODY and not one a mark (laid-box.ts; the ruling says "its mark"; a second mark of the
  same body laid while the first stands is cut by the box grown since the first; to undo, key the store by the
  mark's id); the view's own door `LevelView.laidBox(id)` keeps the box of the last picture alone (view.ts
  `boxOf`; the grown box is the world sink's answer; to undo, answer the grown one there too).
- RED FIRST, MEASURED: tests/scenes/level/laid-box-grown.test.ts (its own limit 60,000 ms): 1 of 1 failed without
  the cure ("a narrower picture leaves the box as wide as it grew"), passes with it; with mark-line.test.ts and
  tests/sim/contract/world-laid-box: 3 files, 15 passed, 0 failed.
- THE CONTRACT'S SENTENCE: sent to the contract builder at 11:45 PM; STATED by its mail of 11:54 PM: laid as worded
  in src/contracts/world.ts on agent/contract-world-sentences 302f47416287964843bf2f854619fc6ba631b7ec, handed to
  the lead, to be merged only in a round that holds this rev.
- MEASURE 1, the nine stored rides, PART DONE (three rides; the measure was stopped at 11:51 PM to leave the
  whole run alone; the other six follow). Each ride is played in node by the real rules with the scene's view
  ticked and DRAWN at every tick, the game's painters standing on the committed packs (their frames' boxes and
  anchors read from public/assets/*/pack.json; no pixels: a box is its frames' numbers). Scratch, not committed:
  `npx vitest run --config out/work/scene/box/vitest.config.ts` on scene-box 5f49e9ae, begun 11:42:16 PM. A mark
  is counted where its maker has a kept box; "grew": its kept box past the box at the mark's first picture.

| ride (seed 20261202) | window | marks with a maker and a box | whose box grew | the most it grew, px | by | pictures drawn |
|---|---|---|---|---|---|---|
| judged ...-ipad | ipad | 15 | 15 | 53.9 | Ironclad Captain, Heavy Cleave | 45,852 |
| judged ...-phone-sideways | phoneSideways | 27 | 27 | 52.7 | Ironclad Captain, Heavy Cleave | 46,375 |
| judged ...-phone-upright | phoneUpright | 20 | 20 | 52.7 | Ironclad Captain, Heavy Cleave | 44,650 |

  Every counted mark's box grew (a body's picture changes from pose to pose through a tell). The kept box stood
  over the picture's own box by 75.7, 74.1 and 74.1 px at the most.
- MEASURE 3, the box is of the picture alone, MEASURED in the same run on those three rides: each ride played with
  the view drawn at every tick and played again with no view at all ends on the same hash (eb0f5834bbfd7d32,
  55e1da0a27d8ab1a, 573d5dda1611a958) with every checkpoint the same (121, 121, 118). The hashes are not the
  files' own: the stored rides were made on another data set (the files' `dataHash`), as the lead's mail of
  11:50 PM says they are made anew on T45's join; the end's route, tick, gold, level and kills equal the files'.
- MEASURE 2, the strip of MARKS 23's worst tell, MEASURED: ride judged/la1-1-none-seed-20261202-phone-upright.json,
  ticks 31260 to 31271 (the file's steps 31643 to 31654), the Crossing Pair's lane (hazard 371, its tell from tick
  31221), maker the elite Gargoyle Hound (body 1208); upright phone, 12 steps, at 200 percent; every tick drawn
  from 31220 on (41 pictures before the first cell). Made by `node src/scenes/level/dev/turn-strip.mjs --ride ...
  --window phoneUpright --id 1208 --tick 31260 --draw-from 31220 --cells 12 --columns 6 --room 4 --times 2 --line
  --out out/work/scene/box/strip --name tell-after|tell-before --main aad6367d` on a NEVER-PUSHED union in my
  working tree: scene-box 1c096f14 with the marks' painter of agent/world-marks-dense 1d8973e3 laid over
  src/world/marks (hole.ts, index.ts, numbers.ts, paint.ts, wall-cut.ts) and the line listed by the page's own
  switch; BEFORE is the same with view.ts and laid-box.ts of agent/scene-turn 44cc860e. tsc 0 on both; the tree
  was put back clean after (`git status --short` empty). The main under both is aad6367d (the names say so).
  - THE SHEET (before above, after below, each cell cut to the maker and the line's ends about it):
    out/work/scene/box/strip/box-ends-worst-tell-before-above-after-below-phoneUpright-200-main-aad6367d.png,
    4440 by 592, 1,882,984 B, sha256 7066838d4287f34aa49539adfa00dab1567b8c7e094bab1d713f4f77cdd520ce. MADE BY A
    SCRIPT THAT PROVES THE STILLS DIFFER (out/work/scene/box/pair.py, scratch; it refuses the sheet where a cell is
    the same): MEASURED 12 of 12 cells differ, 3,252 px in all (164 to 444 a cell; facts PAIR.json).
  - THE BOX, step by step, px (width by height): BEFORE 155.3x84.4, 155.3x84.4, 155.3x84.5, 162.9x86.5, 162.8x86.0,
    162.9x86.4, 163.0x87.3, 163.0x87.4, 162.9x86.4, 162.8x85.7, 162.9x86.3, 163.0x87.5 (it widens AND narrows,
    rises AND falls: 4 of the 11 changes are a shrinking in width or height). AFTER 158.3x99.4, 158.3x99.4,
    158.3x99.5, 164.3x100.4, then 164.3 to 164.4 by 100.4 to the end: it grows at tick 31263 by 6.0 px and never
    shrinks.
  - WHAT I SEE, faults included: a grey hound with a gold edge mid-leap over a crowd of Boar Raiders, a hit
    spark on it in every cell, wholly white in the first cell (a hit flash); the lane's pale pink line runs round
    the lane's end under it and stops at the two sides of the hound. In the lower row the gap is taller (the line's
    left end starts lower, the right end stops higher) and stands still from cell to cell; in the upper row the
    ends move by a pixel or two between cells. To the eye at 200 percent the two rows are NEARLY THE SAME: the
    flicker cured here is at most 1.25 px of the box's height and 0.18 px of its width a step (1.85 px of height
    over the nine steps after the pose changes), but for the one step of 7.6 px wide and 2.0 px high at tick 31263. The line lies OVER the Boar Raiders (the pale line is over every body but the maker, by the rule).
    The crowd moves under it, so the line's own change from cell to cell is not counted apart.

## O893, O1217, THE ENEMY'S TURN: BUILT, PUSHED, NOT HANDED IN (written Dec 4, 11:32 PM MT by my clock)

Three branches stand stacked and pushed; NONE is a hand-in (the hand-in is one sha on the landed main of T44, when
the lead names it, with its one whole run):
- agent/scene-r123 `e981ad194656c7ff5529f72682443957220ff9dc`: R123 (switch OFF) and the two dev tools.
- agent/scene-o893 `ed9c38a1e23e9e62f92f99c0099ca97284c7a169`: that, O893, O1217.
- agent/scene-turn `44cc860e77ee528514bf57aeaa9ad9504396cddb`: that, a merge of agent/data-views
  `7de594844b24e747e9a81953d5308d7002e5cecf` (the lead's word of 11:03 PM, point 2; IT MOVES src/data/MANIFEST.json,
  the data's move and not mine), the turn, and the dev page's replay door.
MEASURED on 44cc860e's tree: `npx tsc --noEmit` exit 0; the quick list (`npx vitest run tests/scenes/level
tests/no-clock.test.ts tests/world/floors tests/sim/contract/world-shape-of.test.ts tests/world/sheets`), 11:28:21 to
11:30:07 PM: 107 files, 738 passed, 0 failed, 0 skipped. NO WHOLE RUN on any of the three: NOT DONE until the main is named.
PICKS of the scene and its tests: 133 MEASURED (`node tools/picks.mjs`, then `rg -c` of the scene's rows; work/PICKS.md
put back by `git checkout`).

### 1. O893: a figure never lands under the top interface

- THE CURE (src/scenes/level/model.ts, `setScreen` and the private `keepUnder`; measure.ts, `figureTopOver`; view.ts's
  resize tells the model the screen in points and the field numbers): a damage figure whose laid top would stand
  over the strip's lower edge (the `hudTop` the scene already reads) is laid lower, by exactly what it stood over,
  for its whole life. Nothing of the rules is read anew. PICK, two readings, both in `keepUnder`'s comment: the
  figure is moved down and not hidden; the edge is the strip's own lower edge and not each HUD piece's box.
- RED FIRST, MEASURED: tests/scenes/level/figure-under.test.ts (20 tests: the stand-in and the committed pack's
  painter, each window; limit 60,000 ms of its own): 10 of 20 failed before the cure
  (out/work/scene/o893/red1.json), 20 of 20 pass with it (green1.json).
- THE COUNT ASKED, MEASURED on the four landed judged rides of seed 20261202 (`HUDFIG_TAG=before|after npx vitest
  run --config out/work/scene/o893/vitest.config.ts`; before 10:58:40 to 11:04:33 PM on e981ad19's tree, after
  11:05:31 to 11:11:05 PM on 0933ba3f's tree; out/work/scene/o893/before|after/HUDFIG-<window>.json). A figure is
  counted once, at any step of its life:

| window | figures | laid top over the strip's edge, before | after | touched by any HUD piece, before | after | middle under a piece, before | after |
|---|---|---|---|---|---|---|---|
| wide | 1,829 | 231 | 0 | 31 | 2 | 21 | 2 |
| ipad | 877 | 91 | 0 | 7 | 3 | 6 | 3 |
| phoneUpright | 781 (782 after) | 13 | 0 | 4 | 2 | 3 | 1 |
| phoneSideways | 1,482 | 473 | 0 | 198 | 7 | 153 | 6 |

- WHAT IS LEFT, plainly: 14 figures over the four rides still touch a HUD piece. They are pieces that lie UNDER the
  strip's lower edge (the boss warning's banner and words, the relic slots on the wide windows): the rule ordered is
  the strip's edge and it is kept; those pieces are the second reading of the PICK. Not cured, not hidden.

### 2. O1217: a body under the ground wears no ice

- THE CURE (model.ts: the ice of a held body is listed only where the body's pose is not the one under the ground,
  `POSE_UNDER` of bodies.ts). RED FIRST, MEASURED: tests/scenes/level/ice-under.test.ts, 2 of 4 failed before
  (out/work/scene/o893/o1217-red1.json); with the three neighbours (ice-of-a-body, status, dead-frozen) 4 files, 17 passed.

### 3. THE ENEMY'S TURN (the lead, 10:49 PM point 2 and 11:03 PM point 2; O1330)

- WHAT IS BUILT (src/scenes/level/bodies.ts): for an ENEMY `facingDeadShare()` reads `enemy_mirror_deadzone_share`
  (0.10; it read `facing_flip_deadzone`, 0.15, which the mount keeps) and `enemyTurnHoldS()` reads
  `enemy_mirror_hold_s` (0.12 s; it read the pick `enemy_turn_hold_s`, 0.10 s). The side is held from the first step
  of a wind-up to the last of the strike (`TURN_LOCKED_STATES`): the wind-up's first step is the last the ordinary
  rule runs. PICK (ENEMIES-behaviours.md l.618 names the lock and not the step it falls on; the lead's YES of
  11:03 PM). A strike seen with no wind-up before it is locked from its first step. The Dec 3 PICK of the enemy's
  turn is gone. NOBODY OF THE SCENE READS `enemy_turn_hold_s` ANY MORE: it is free the day this lands (the pipeline
  builder is told with the hand-in).
- RED FIRST, MEASURED: tests/scenes/level/enemy-mirror.test.ts, 8 tests, 6 of 8 failed before the cure
  (out/work/scene/turn/red1.json); seam-bodies.test.ts and flip-none.test.ts mended to the plan's names; the three
  files 23 passed.
- THE COUNT OF TURNS, MEASURED (`npx vitest run --config out/work/scene/turn/vitest.config.ts`, 11:13:57 to
  11:20:40 PM, on 117ed04d; 10 of 10 tests passed; the run's exit was 1 for a SECOND scratch file in the same folder,
  a draft whose import path was wrong, since deleted: named so nobody reads the exit as the count's). Each of the
  nine stored rides is played once by the real rules in node (its end tick is the file's own in all nine); at every
  tick the SAME state is read by the memo as it was (a copy of bodies.ts at ed9c38a1) and as it is. A turn is a
  living body whose drawn side changed from one tick to the next. Facts: out/work/scene/turn/TURNS.json.

| ride | turns before | now | in view before | now | inside a wind-up or strike, before | now | wind-ups | begun against the aim |
|---|---|---|---|---|---|---|---|---|
| judged/la1-1-none-seed-20261202-ipad | 4,706 | 4,984 | 4,402 | 4,614 | 21 | 0 | 659 | 3 |
| judged/la1-1-none-seed-20261202-phone-sideways | 4,571 | 4,832 | 4,185 | 4,390 | 19 | 0 | 711 | 3 |
| judged/la1-1-none-seed-20261202-phone-upright | 4,389 | 4,803 | 4,326 | 4,726 | 23 | 0 | 587 | 1 |
| judged/la1-1-none-seed-20261202-wide | 4,160 | 4,399 | 3,971 | 4,163 | 18 | 0 | 667 | 0 |
| judged/la1-1-none-seed-20261203-phone-upright | 1,985 | 2,234 | 1,971 | 2,201 | 8 | 0 | 335 | 3 |
| judged/la1-1-none-seed-20261205-wide | 1,374 | 1,593 | 1,260 | 1,443 | 9 | 0 | 292 | 3 |
| replays/la1-1-all-seed-0 | 2,084 | 2,365 | 1,727 | 1,913 | 3 | 0 | 209 | 1 |
| replays/la1-1-none-seed-0 | 3,182 | 3,458 | 2,949 | 3,163 | 11 | 0 | 578 | 2 |
| replays/la1-1-none-seed-3 | 470 | 518 | 452 | 489 | 0 | 0 | 236 | 2 |
| ALL NINE | 26,921 | 29,186 | 25,243 | 27,102 | 112 | 0 | 4,274 | 18 |

- WHAT IT SAYS, plainly, faults included: THE ENEMIES TURN MORE OFTEN NOW, NOT LESS: 2,265 more turns over the nine
  rides (8.4 %). The lock takes away the 112 turns inside a wind-up or strike; the plan's narrower dead zone (0.10
  for 0.15) adds more than the longer hold (0.12 s for 0.10 s) and the lock take off. By body, before to now: Boar
  Raider 17,984 to 19,494; Gargoyle Hound 8,279 to 9,038; Ironclad Captain 284 to 294; Giant Boar Raider 267 to
  269; Siege Breaker Ogre 107 to 91. Which of the two numbers adds how much is NOT MEASURED (one run, both changed).
- WIND-UPS BEGUN AGAINST THE LOCKED AIM, MEASURED: 18 of 4,274 (0.42 %), all 18 in view: the body's side at the
  wind-up's first step is not the side its aim (`act.dir`) leans to, with the aim outside the dead zone; it then
  holds that side through the wind-up and the strike. The ordinary rule reads the way the body is told, moves or
  stands to the knight, never the aim, and waits out the hold: that is where the 18 come from (STATED, read from
  the code; not measured apart). The worst of each ride by how far the aim leans sideways: seven are Gargoyle Hounds
  on the card "Cut-in, Pack Flanker" (leans 0.11 to 0.83), one is the Giant below; the 20261202 wide ride has none.
- THE STILL OF THE WORST, MEASURED (`node src/scenes/level/dev/turn-strip.mjs --still --ride
  judged/la1-1-none-seed-20261203-phone-upright.json --window phoneUpright --id 1654 --tick 18640 --name
  worst-wind-up --main aad6367d`, exit 0; made on a tree whose main is aad6367d, the 9:55 PM main):
  - out/work/scene/turn/worst-wind-up-phoneUpright-400-main-aad6367d.png, 1,369,126 B, sha256
    263106e2d5f720b2dc573670cc4ecb5e730f1fd8446454b9fcb6c0a7b5172539 (the body cut out at 400 percent);
    ...-100-main-aad6367d.png, 7,136,527 B, sha256 f33879d23f25a344e3f7bd3536ec807ad2ce3d139f7ee8124eef06374aded254
    (the whole upright phone).
  - WHAT I SEE in the cut: a Giant Boar Raider 43 steps into its 66-step wind-up (card G1), blade raised, standing
    in its own red danger circle inside a wider pink ring. ITS SNOUT AND SHIELD POINT RIGHT; its aim leans 0.93 to
    the LEFT and the knight stands 454 px to its left (the page's own numbers, in the FACTS file). It winds up with
    its back to the man it strikes at: that is the fault the count names, and it stays so to the strike's last
    step. Also in the cut: a fireball over a piece of wall at the left, a hit spark at the Giant's feet, a gold
    figure "1124" cut by the top edge. The mark is a circle about the body, so the blow lands the same either way;
    the picture is what is wrong.
- THE STRIP OF A BOAR RAIDER THROUGH A CHARGE, MEASURED (`node src/scenes/level/dev/turn-strip.mjs --ride
  judged/la1-1-none-seed-20261202-wide.json --window wide --id 27 --tick 892 --cells 84 --columns 12 --room 4 --name
  boar-charge --main aad6367d`, exit 0): out/work/scene/turn/boar-charge-wide-main-aad6367d.png, 3072 x 2002,
  4,871,753 B, sha256 ebc67e6f8d8c14d4c54b9fafdf46fca07edec454e346c2e07eafdcab7ab3dcb8; every cell's facts in
  out/work/scene/turn/boar-charge-FACTS.json. One cell a step at 200 percent, 12 a row, steps 892 to 975: 2 walking,
  42 of the wind-up (yellow bar), 6 of the strike (red), 20 of the recovery (blue), 14 walking (grey stub).
  - WHAT I SEE: in the first two cells the knight's horse covers the upper left of the cell and the Raider walks
    out from behind it. Through all 42 cells of the wind-up it stands with its shield to the LEFT and its axe raised
    behind it to the right, the side never changing (its aim is (-1.00, 0.06): left). In the 6 red cells it swings
    and a white arc stands to its LEFT. Through the 20 blue cells it stands, still turned left. In the first grey
    cell (step 962, it walks off at (+1.94, -1.41)) the shield is on the RIGHT: it turned on the first step after
    the recovery. No turn inside the wind-up or the strike.
  - FAULTS OF THE STRIP, plainly: it is ONE strip of the new rule and no before-and-after pair, because on this ride
    the old rule did not turn inside any Boar Raider charge either (MEASURED by a scratch scan, out/work/scene/turn/
    scan/: 22 whole charges of regular Boar Raiders on the 20261202 wide ride, a turn inside 0 of them before and 0
    now); the 112 turns the lock removes were not hunted down body by body. The Raider's "charge" in the data is a
    42-step wind-up, a 6-step strike and a 20-step recovery in which the rules write no velocity: the body does not
    run in it. A second Raider walks into the lower edge of the last cells. No type is on the picture.
- THE DEV PAGE'S REPLAY DOOR (dev.ts: `startReplay`, `replayTo`, `replayStep`; turn-strip.mjs): a stored ride is
  played on the page by the real rules with the file's own inputs, the packs entered; the script refuses a window
  that is not the ride's shape. It writes nothing into the state. No test of its own (a dev tool, not in dist/).

### NOT DONE

- No whole run and no build on these three branches. The hand-in on the landed main of T44.
- The box's ends (O1347), O1194's three picks, R129, R112, R115, R120, R122.
- The split of the 2,265 more turns between the dead zone and the hold.

### QUESTION, with my pick

- The 18 wind-ups begun against the aim: on a wind-up's FIRST step, shall the side be taken from the aim (`act.dir`)
  where it leans past the dead share, the hold not waited for, and locked from there? It would make the 18 nought and
  is one branch in bodies.ts. MY PICK: YES. NOT BUILT: your word of 11:03 PM rules the first step to the ordinary
  rule, so I hold to that until you say.

## THE THREE OWED MEASURES; R123 AS IT STANDS; ROWS TAKEN (written Dec 4, 11:02 PM MT by my clock; two ranges and one cause mended at 11:02 PM, the stamp itself read from the clock then)

BRANCH agent/scene-r123 `e981ad194656c7ff5529f72682443957220ff9dc` (pushed; NOT a hand-in: R123's hand-in waits for
the landed main of T44, as ordered). It holds R123 (18e09ea874740e6a3fd1cc4adc08215dbd44b011, switch OFF) and the two
dev tools of the measures below. MANIFEST not moved by me. tsc 0 MEASURED on e981ad19 (`npx tsc --noEmit -p .`).

### 1. THE FLASH: a real ride, the made flash beside the stored frames (owed since R116; the lead, 9:17 PM, point 3)

- THE COMMAND: `node src/scenes/level/dev/flash-ride.mjs --steps 300 --scout 30 --kept`, 10:39:24 to 10:58:34 PM,
  exit 0, on 18e09ea8 with the dev edits now in e981ad19. Facts: out/work/scene/flash/RIDE.json (git ignores it).
- WHAT IT IS: the BUILT site (vite build, minified), LA1.1, seed 1, the dev rider, the knight kept alive by the
  contract's own test switch; headless Chromium 159, SOFTWARE drawing (SwiftShader). Per window the ride is scouted
  every 30 s for its fullest stop, ridden again to it, then 300 steps one by one; each step is the rules' step and
  the scene's tick once, then ONE picture each way of the same state (stored frames; made flash), the order
  alternating step by step; timed from outside the page.
- MEASURED, worst step in ms, stored / made (median step; steps of the 300 with a flash, most shapes a picture):
  - wide 1920x1080, cap row computer, from 660 s, 99 to 127 bodies: 358.629 / 394.307 (297.681 / 294.566; 285, 174)
  - ipad 2048x1536, cap row ipad, from 570 s, 98 to 123 bodies: 650.166 / 497.543 (406.279 / 406.431; 137, 33)
  - phoneUpright 1179x2556, cap row phone, from 270 s, 115 to 121 bodies: 475.280 / 514.162 (370.077 / 374.698; 75, 30)
  - phoneSideways 2556x1179, cap row phone, from 270 s, 118 to 128 bodies: 483.688 / 486.956 (387.972 / 389.054; 52, 2)
  - made over stored: worst step 1.099, 0.765, 1.082, 1.007; median step 0.990, 1.000, 1.012, 1.003.
  - DRAW CALLS, most in a picture, stored / made: 75 / 75, 55 / 55, 23 / 23, 5 / 5; steps where the two counts
    differ: 0 of 1,200. Stored flash frames still laid when the flash is made: 0. Page errors 0, outside calls 0.
- WHAT IT SAYS, plainly: the two ways cost the same within this measure's noise. The medians lie within 1.2 % of
  each other in every window; the worst steps swing both ways (the iPad's worst stored step, 650 ms, had NO flash
  in its picture; the wide's two worst are different ticks), so the worst-step pair is the noise of a software
  draw and not the flash. The made flash adds no draw call on any step.
- FAULTS OF THE MEASURE, named:
  - NOT AT THE CAP. The dev rider's ride of LA1.1 never fills a cap row: 127, 123, 121, 128 bodies at the most
    against 450, 300, 220, 220. The order asked for "each window's cap"; a real ride that reaches it I do not have.
    The made flash at the cap on a LAID crowd is R116's own measure (the report section of R116).
  - SOFTWARE DRAWING: a picture costs 290 to 400 ms here, about all of it the software fill. On a graphics card:
    UNKNOWN. The ratio is what this measure can carry; the milliseconds are not a frame time of the game.
  - Light work ran beside it (file reads and writes under out/work/, one git fetch, two git shows, one low mail).
    A thing I cannot explain and did not chase: phoneSideways shows 5 draw calls at the most and no flash frame
    of a part kept, with 24 to 80 bodies painted. UNKNOWN why it is so few; both ways show the same 5.
- MY READING FOR THE RULING (the lead's to make): nothing measured here speaks against the flash frames leaving
  the packs; the proof that would settle it is one ride on a graphics card, which this machine does not have.

### 2. markOver's cost (owed with R123's reader)

- THE COMMAND: `npx vitest run --config out/work/scene/markover/vitest.config.ts`, 10:33 PM, on 18e09ea8; facts
  out/work/scene/markover/COST.json, the same on ea488a24 in COST-old-ea488a24.json. A node measure, no picture.
- MEASURED, ms a picture for every body asked once, at 0 / 1 / 8 / 32 marks (before, on ea488a24, in brackets):
  - wide, 450 bodies: 0.006 / 0.082 / 0.657 / 1.463 (0.006 / 0.048 / 0.669 / 1.547); the worst holed mark 0.153 (0.155)
  - ipad, 300 bodies: 0.008 / 0.042 / 0.440 / 1.077 (0.009 / 0.041 / 0.450 / 1.109)
  - phone, 220 bodies: 0.006 / 0.028 / 0.325 / 0.779 (0.006 / 0.030 / 0.338 / 0.836)
  - the fallback a painter would use without it (inMark asked 12 times a body): 1.4 to 10.3 ms.
  - the yes-counts equal the fallback's but at 32 marks: wide 399 against 398, phone 200 against 194 (markOver
    reads the whole box, the fallback 12 points of it).
- R123's second listing costs markOver nothing measurable: in-mark.ts skips an item that says `line`.

### 3. The under-knight pulse's draw calls, before R124 against now, at the cap rows (owed with R124)

- THE COMMAND: `node src/scenes/level/dev/under-knight-calls.mjs`, 10:58:40 to 11:00:10 PM, exit 0, on 18e09ea8
  with the dev edits; facts out/work/scene/r124/CALLS.json. The dev page's crowd at each window's own cap row
  (450, 300, 220, 220 bodies, 24 hazards), the game's packs entered, the pulse's circle and the breath's sector
  laid by hand at the knight as the rules lay them; 1, 2, 3 and 5 ticks on. No ride of the rules. Software drawing.
- MEASURED, draw calls of a picture with neither shape / both listed over the knight (before R124) / as listed
  now: 51 / 51 / 51 in every one of the 16 cases (four windows, four ages). Parts laid: before = now in all 16
  (wide 3,867 to 3,981; ipad 2,868 to 2,944; phones 2,355 to 2,412), 3 to 7 over the picture with neither.
- THE TWO STATES ARE TWO PICTURES, MEASURED by the script (it fails where they are one): pixels that differ,
  before against now, at 2, 3, 5 ticks on: wide 1,299 / 1,487 / 1,424; ipad 1,974 / 2,245 / 2,185; phoneUpright
  1,893 / 2,161 / 2,077; phoneSideways 1,892 / 2,153 / 2,090. At 1 tick on they differ in 0 pixels in all five
  windows. Why: UNKNOWN, not chased (my guess, not measured: at its first tick the two shapes lie wholly clear
  of the knight's picture, so the pass they are in changes no pixel). I looked at no still of these.
- R124 moved the pass and cost no draw call.

### R123 as it stands (18e09ea8, in e981ad19; the hand-in follows on the main the lead names)

- kinds.ts `MARK_LINE_LISTED = false` (addendum 029 rule 12; the flip is one word, on a tree that holds the marks'
  reader and its mend 92cb7451 / 1d8973e3), `isLined(h)`, DrawItem `line` and `maker`; model.ts lists the second
  item after the solids lower than every body and before the health marks; in-mark.ts skips `line`; table.ts the
  stand-in's `hazardLine` and `PictureSink.laidBox?`; view.ts `LaidBoxes` (laid-box.ts), `LevelView.laidBox(id)`,
  `LevelView.markLine` (to tell: screens_app_builder, contract_builder, at the hand-in).
- MEASURED: tests/scenes/level/mark-line.test.ts, 11 tests; red first 9 of 11 failed; switch OFF, the quick list
  86 files, 526 passed, 0 failed; tsc 0. With the switch ON by hand over main, 4 of the marks' tests red (the
  marks' painter has mended them on agent/world-marks-dense 92cb7451: STATED by its mail of 10:44 PM, with its own
  measure of 28 files, 1,070 passed on a scratch union with my 18e09ea8).
- NOT DONE: the whole run (one, alone, on the hand-in's merge); rule 10's batches and frame time with the line
  (main alone has no reader of `line`; a local never-pushed union is the place); a drawn still with the line.

### The sweep's hit, ruled (the lead, 10:49 PM, point 1)

- NO PLAYED PATH DRAWS THE STAND-IN KNIGHT'S WHITE GROUND RING (src/scenes/level/table.ts l.455): it is drawn by the
  stand-in painter alone, which answers where no pack's painter is registered, on dev pages and in tests. STATED
  (read: the app enters the common pack before the first picture and the knight's painter answers; no still made).

### Rows taken (my mail to the lead, 10:51 PM)

- THE ENEMY'S TURN (the lead 10:49 PM point 2; the mapper's O1330), for T45, red first, on the main that holds DV49:
  an enemy's dead zone reads `enemy_mirror_deadzone_share`, the hold `enemy_mirror_hold_s`, the side locked while
  `Enemy.act.state` is 'tell' or 'strike' (the contract has it: no seam is needed). PICK told: the wind-up's first
  step is the last step the ordinary rule runs. The measure owed: the turns over the nine stored rides before and
  after, and a Boar Raider's charge step by step.
- O1217 (the bodies' builder; the lead ruled): no frozen item for a body in the pose under ground. T45, red first.
- MARKS 23's row of the box's ends: mine; PICK told: laidBox for the maker of a standing mark answers the box about
  every picture laid for that body since its mark first stood, grown and never shrunk, forgotten with the mark.
  Built unless the lead says no. The graze named for Phase 3 is not mine.
- Then, as ordered: O893 (the before-count is running now), O1194's three picks, R129.

### A fault of my own, named

- My count of Dec 3 of the figures under the top interface took a device pixel for a point. It is wrong on a
  window whose device scale is not 1 (both phones, the iPad). The count is made again for O893 with the point
  read from the window, before and after the cure; the Dec 3 numbers are withdrawn for those three windows.

## THE LORDS' STAGE READERS, FOR T44 (written Dec 4, 10:11 PM MT by my clock)

THE SHA: agent/scene-stages `78a66a822308b4f6a5e4f3bf1b115987a9b81140` = R116 d9197d46 + the readers
`d0a182272d0e6f0b90738d3b01d853e302c22c34` + the merge of main e72159e37b65f10ae78241cfa8d759b338da1fe3 (t43
landed; the merge ends with the trailer). Handed in by mail at 10:11 PM. MANIFEST not moved by me.

- THE ORDER (the lead, 8:04 PM): "a lord in a break or dying must draw as the fight draws: the ring kept at its
  place, the arena item in the fight's form ... both lines hold break and dying with fight, red first by a test
  that lays a snapshot in each stage by hand ... No draw may change while the switch is off".
- WHAT: src/scenes/level/kinds.ts `drawnStage(stage)`: 'break' and 'dying' say 'fight'; 'warning', 'fight' and 'dead'
  as they are. model.ts reads it where the ring's last drawn place is kept for the band (ringSeen) and where the
  arena's item takes its form. table.ts unchanged: the item never says break or dying, so ARENA_STAGES stays
  warning, fight, dead (the lords' builder named that line; no change is needed there).
- STATED (read): the scene's other readers of the stage (model.ts, the ring's shown spot, the going's end, the
  lord's ring wall; lord-props.ts) test 'warning' or 'dead' alone and hold through both stages as written. The
  lords' frame sends bossKilled at the END of dying, with the stage 'dead' (src/sim/boss/lords/frame.ts, finish),
  so the band's fade starts there and the ring stands through the death's seconds.
- RED FIRST, MEASURED: tests/scenes/level/lord-stages.test.ts, 5 tests, TEST_MS 60,000. With drawnStage saying the
  stage as it is: 5 failed of 5 (out/work/scene/stages/red1.json). With the form alone: 4 failed of 5, each at the
  death's picture, the band left where the fight's first tick drew the ring (red2.json). Then 5 of 5 (green1.json).
  The test lays the demo's fight locked off the knight, one tick of the fight, three ticks held in the stage with
  the shown spot gliding, then the death; with the role 'lord' and with none; in the three windows of Phase 1; and
  holds every list equal to the same ticks held in 'fight'.
- NO DRAW CHANGES WITH THE SWITCH OFF. MEASURED: drawnStage gives the same word for the three stages written today
  (the test's first case); tests/scenes/level and no-clock, 83 files, 495 passed, 0 failed before the merge
  (quick1.json); with main merged and the floors', the sheets' and the contract's new test beside: 103 files, 695
  passed, 0 failed (quick2.json). STATED: src/sim/boss/lords/seam.ts l.158 is the one line of src/sim that writes
  'break' or 'dying', behind LORD_WRITES_BREAK_AND_DYING_STAGES (false, l.126). No ride of a lord was run.
- THE WHOLE RUN on 78a66a82, alone, `nice -n 15 npm test; nice -n 15 npm run build`, 9:34:02 to 10:10:58 PM: 1129
  files, 1129 passed, 0 failed; 17682 tests passed, 0 failed, 6 expected fail, 78 skipped, 15 todo; tsc 0; build
  exit 0, dist 3657 files, 119268799 B. Disk free 7.6 GB after it. Beside it: reading, drafts under out/work/, one
  low mail (to the sample mapper). No tree edit.
- A RUN THROWN AWAY: a whole run on d0a18227 started 9:23:14 PM was stopped by hand at 9:31:30 PM, when the lead's
  mail of 9:30 PM named the landed main; nothing of it is claimed.
- PICKS: 129, none new.
- A FAULT OF MINE: the low mail to the sample mapper was stamped 9:36 PM with no clock read; it was about 9:34 PM.
- NOT DONE: no still (the picture of a break is the picture of the fight, by the test); the three owed measures.

## R116, THE FEET OF A MAP'S WALLS UNDER THE DANGER MARKS, FOR T44 (written Dec 4, 9:18 PM MT by my clock)

THE SHA: agent/scene-r116 `d9197d46eda785e2800872291f7f9bee8ddbf9fa`, three commits over my R124 head
9b1c7fc6db1c868a9ff1759fc68fc3bd659c451f (TAKEN; that was less work than a branch over the main t43 leaves, which
did not stand yet). It holds 425af596 and the cut af162fd8; not the doc commit 2e2aa8ec (addendum 029 alone).
src/data/MANIFEST.json not moved by me.

### What it holds
- c4c25b51f81817c5cd17bc46068d5d981d0cad1f: each wall of a map is listed ONCE MORE, the same item with the form
  `foot`, right after the ground and before the danger marks; the walls above stay where they were (form ''); no
  order is turned for a strip. src/scenes/level/wall-foot.ts (`WALL_FOOT_FORM`, `isWallFoot`), model.ts
  (`mapWalls(..., form)`), table.ts layItem (a foot is handed to a painter of the form `foot` alone: never to the
  wall's painter of every form, and it has no stand-in). tests/scenes/level/wall-foot.test.ts, 7 tests; three older
  tests of mine now leave the feet out of what they call a wall or an edge (edge-order, map-walls, mark-under-edge).
- 42e089ef5ddc1902fecaf3f7d9a4fa921ed098b0: LENT (the lead, 8:34 PM, with the floors builder's yes of 8:36 PM):
  tests/world/floors/walls.test.ts l.254 to l.256, in the truer form: for each side one item of the walls' own form
  AND one of the form MAP_WALL_FOOT. Nothing else of that file.
- d9197d46: the dev page's state `loadWallFoot` and src/scenes/level/dev/wall-foot-still.mjs (the proof's maker).
- THE WORD `foot` IS SAID TWICE: the floors' keeper (tests/world/floors/walls.test.ts l.465) lets no code of src/ but
  solids.ts name the walls' file, so the scene says 'foot' itself and my test holds it to the floors' MAP_WALL_FOOT.
- PICK, one new (model.ts, the listing of the feet): the order names the two ends (after the ground, before the
  danger marks) and no place among the floor's own things between them: right after the ground item, so under flat
  solids, props, a boss's ring, a lord's props and splashes. To undo: move the block down.

### MEASURED
- RED FIRST: tests/scenes/level/wall-foot.test.ts before the build 3 failed of 7 (out/work/scene/r116-red2.json; a
  first red, 6 of 7, r116-red1.json, was the word missing and proves less), then 7 of 7 (r116-1.json).
- ANOTHER PART'S RED FOUND AND CURED: tests/world/floors/walls.test.ts 2 failed with the first build
  (r116-quick2.json): l.465 cured on my side (no import of the floors' file), l.254 by the loan. Then 21 of 21.
- THE QUICK LIST on the tip: `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/world/floors`:
  92 files, 603 passed, 0 failed (r116-quick3.json); tsc 0.
- THE WHOLE RUN on d9197d46, `nice -n 15 npm test; nice -n 15 npm run build`, 8:40:24 to 9:17:46 PM: 1126 files,
  1123 passed, 3 failed; 17665 tests passed, 5 failed, 6 expected fail, 79 skipped, 15 todo; build exit 0, dist
  3655 files, 114100558 B. THE 3 RED FILES ARE THE CUT'S OWN, the same as on 9b1c7fc6: tests/ui/words-made.test.ts
  (3), tests/world/sheets/held.test.ts (1), tests/world/sheets/passed.test.ts (1). No "No space left" in the log:
  the run crossed the lead's window of 8:42 to 8:43:40 PM and reads whole.
  BESIDE THE RUN, said plainly: I read files, wrote two drafts under out/work/ (git ignores it), deleted old
  stills of mine under out/work/scene/ and /tmp/gate-wt/out/ (about 2.8 GB freed, at 8:59 PM) and one `git fetch`
  at the start. No edit of the tree, no second run.
- PICKS: 129 under src/scenes/level/ and tests/scenes/level/ (`node tools/picks.mjs`, then
  `git checkout -- work/PICKS.md`); 128 at 9b1c7fc6.

### THE PROOF (out/work/scene/r116/, made by wall-foot-still.mjs; software drawing; a dev page's state, no ride)
The state: bounds of the Courtyard's size laid by hand on the demo state, the upper wall a quarter of the view's
height over the middle; a live ring at its foot on the left, a lane in its tell along the face on the right. Three
cells: BEFORE (the foot painted by nothing: the picture before R116); the RED CONTROL (the foot laid with the wall
above, over the marks); NOW. The script FAILS where two cells are the same picture, where no foot is painted and
where the foot and a mark do not overlap. The modes are set by the register of src/world/ on the page alone.
MEASURED, each window at 100 percent ("seen" = px of the foot's own stretch under a mark where the mark shows):

| window | foot px | foot and mark | mark seen NOW | under the control | now vs control |
|---|---|---|---|---|---|
| wide | 7269 | 2794 | 2788 | 1145 | 2803 px differ, most 176 of 255 |
| ipad | 9388 | 3857 | 3850 | 1468 | 3855 px, most 42 |
| phoneUpright | 1119 | 721 | 711 | 343 | 1735 px, most 141 |
| phoneSideways | 12619 | 6007 | 5997 | 2648 | 6043 px, most 139 |

THE ONE LINE: in each of the four windows a mark at the foot lies over the shade and the small things: 2788 of 2794
(wide), 3850 of 3857 (ipad), 711 of 721 (phoneUpright), 5997 of 6007 (phoneSideways) px of foot-under-mark show the
mark, against 1145, 1468, 343 and 2648 with the foot laid over. The few px not counted: STATED, my guess, the
mark's strength rounds to no change there; not measured further.
Wide: before against now 7022 px differ; foot under against foot over with NO marks 0 px (the foot alone is the same
picture in both places). PhoneUpright: the same 958 px, so something of the floor crosses the foot there (STATED,
my guess: the demo's ring band).
SEEN BY ME in wide-PAIR.png and phoneUpright-PAIR.png: BEFORE, the wall with no shade and no stones at its foot;
CONTROL, a dark band of shade and small stones and flowers lie over the upper part of the marks along the face;
NOW, the shade and the stones lie under the marks, the lane's red and its pale edge unbroken at the face.
FAULTS SEEN, none of them R116's: the ring's far part shows past the wall's top as a dark arc in the dusk beyond
(the dev mark carries no walls' clip; R99's own behaviour); demo bodies and their health bars stand across the wall;
the demo's grey ring band crosses the picture; a painted gate stands in the wall's run.

### NOT DONE
- No ride and no still of a real map: the proof is the dev page's state.
- The draw calls with a pulse live before and after R124 at the cap rows, and markOver's cost in the new way: owed,
  with the piece after.
- The worst step of a real ride with the made flash beside the stored frames (the lead, 9:17 PM): owed.

## R124 AND markOver, ONE HAND-IN FOR T44 (written Dec 4, 8:26 PM MT by my clock)

THE SHA: agent/scene-r124 `9b1c7fc6db1c868a9ff1759fc68fc3bd659c451f` = R124 `52ffa16c0f89cb96c75d2da809be7897809959d1`
(over the flash 8edd9c24) + the merge of the cut origin/trial/t43 af162fd867bc8706cc4cddd8f743ac5f4a58e017
(`a71dd81232183e7d9eb430b7241956e14f090ef9`, it ends with the trailer) + markOver as a commit of its own. It holds
425af596. Files: src/scenes/level/ and tests/scenes/level/ alone. src/data/MANIFEST.json not moved by me. The sink's
form as the painters read it from af162fd8 is unchanged by R124; markOver is one more optional word on it.

### R124: the knight over his own steel pulse and frost breath (the lead, 5:29 PM and 5:34 PM)
- WHAT: the pulse's circle and the breath's sector are listed in a pass of their own, after every enemy with its
  marks and the health marks, before a take's rings and the knight. Before, they lay among the knight's weapon
  shapes, over him. kinds.ts `SHAPES_UNDER_THE_KNIGHT`, `isShapeUnderTheKnight`; model.ts `shapeLayer`, `SHAPE_LAYER`.
- THE CAPSULE of the pulse (look mutation_steel) is NOT in the row: it stays as (iii) of 4:00 PM has it, for R122.
- RED FIRST, MEASURED 6:51 PM: tests/scenes/level/under-knight.test.ts before the build 3 failed of 3
  (out/work/scene/r124-red1.json), with half of it 2 failed of 3 (r124-red2.json), then 3 passed.
- A WHOLE RUN ON 52ffa16c ALONE (before the cut was merged), MEASURED 7:03:34 to 7:41:45 PM: 1092 files, 17211
  passed, 0 failed, 6 expected fail, 78 skipped, 15 todo; build 0, dist 3655 files, 115474998 B.
- THE STILL, out/work/scene/r124/wide-PAIR.png (wide, 5 ticks on, twice the size; made by
  src/scenes/level/dev/under-knight-still.mjs, which FAILS where two cells are the same picture). Three cells of
  one state: neither shape; the RED CONTROL (both listed over the knight, as before); as listed now. MEASURED:
  control against now differ by 27 px at 1 tick on, 1270 at 2, 1654 at 3, 2053 at 5 (most 241 of 255), all in the
  box [893,437,1031,485] about the knight; neither against now 46924 px at 5 ticks. SEEN by me: in the control a
  white blade of the pulse lies across the knight's head and banner; now the knight stands over it. The other
  blades and the pale sector of the breath are the same in both and still lie over the enemies. FAULT SEEN: none
  new; the breath's sector is faint at this age and hard to tell from the floor at 100 percent.
- NOT MEASURED: the draw calls of a picture with a pulse live, before against after (a third run of shapes splits
  no batch that I know of, but I did not count it). It is a still of a dev page, not a ride of the rules.

### markOver on the scene's sink (the contract's word, src/contracts/world.ts l.626)
- WHAT: `sink.markOver(x0, y0, x1, y1)`: does paint of an enemy's danger mark lie in this box of the ground. Read
  by a painter that lays a thing over a mark (the ice of a held body). in-mark.ts, table.ts (`PictureSink.markOver?:
  WorldSink['markOver']`), view.ts, tests/scenes/level/mark-over.test.ts.
- CHANGED AGAINST ea488a24 (the round-c build): the contract says "the answer is never false where paint of a mark
  lies in the box, and may be true where the grown shape is cut away". The old build halved the box
  MARK_OVER_HALVINGS times and said NO for a last cell that was neither clear nor full; that could say no where a
  thin stroke crossed the cell. Now such a cell says YES. So a yes can be wrong by at most the outset and one
  finest cell's reach (half the box's diagonal / 2^MARK_OVER_HALVINGS) from the paint; a no is never wrong.
- RED FIRST, MEASURED about 7:46 PM: the rewritten test against the old last-cell-no: 1 failed of 4 ("sector tell
  ... expected false to be true", out/work/scene/r124/markover-red.json); with the build mark-over and in-mark 12
  passed of 12 (markover-2.json).
- NOT RE-MEASURED: what it costs a picture. The numbers of 3:45 PM (out/work/scene/markover/NOTES.md) are of the
  old way; the new way ends a walk sooner, never later, by reading; not run.
- PICK: MARK_OVER_HALVINGS (in-mark.ts), the fineness. No reader of it is in this sha: the bodies' builder lays the
  ice by it on its side.

### The whole run on the tip, on the cut
`nice -n 15 npm test; nice -n 15 npm run build` on 9b1c7fc6, MEASURED 7:47:51 to 8:24:59 PM, alone but for light
work of mine (reading files, a git fetch, drafts written under out/work/, which git ignores and no test reads):
- npm test EXIT 1: 1125 files, 1122 passed, 3 failed; 17658 tests passed, 5 failed, 6 expected fail, 79 skipped,
  15 todo. tsc 0 (the run reached vitest).
- THE THREE RED FILES ARE ALL OF THE LEAD'S LIST OF 7:34 PM (expected on the bare cut until the join):
  tests/ui/words-made.test.ts (3 tests, a stored hash), tests/world/sheets/held.test.ts (1) and passed.test.ts (1)
  (149 frames of a held part in a pack). None is of the scene; nothing else is red. The stored-rides test, the
  replay proofs and the picture-memory tests of that list were NOT red in my run.
- npm run build EXIT 0: dist 3655 files, 114100312 B.
- The quick list on the same tip, MEASURED 7:47 PM: `npx vitest run tests/scenes/level tests/no-clock.test.ts`:
  81 files, 483 passed, 0 failed.
- PICKS of the scene: 128 (`node tools/picks.mjs`, then counted in work/PICKS.md and the file put back): 126 at
  the flash, +1 the place of the new pass (model.ts), +1 MARK_OVER_HALVINGS.

### NOT DONE, in the order it now stands (the lead, 8:04 PM and 8:22 PM)
1. R116, the feet of a map's walls listed after the ground and before the marks: NEXT, a piece of its own.
2. R123 whole (the second listing with `line` and `maker`, `laidBox`, the door for the giant's box): drafted
   under out/work/scene/r123/, not applied, not compiled.
3. The scene's reading of a lord's 'break' and 'dying' (model.ts l.643, l.1671; table.ts ARENA_STAGES).
4. R112, R115, R120, R122 (the capsule's place of (iii) with it).
5. OWED: the worst tick of a real ride on the built page in the four windows, made against stored, and the
   reduced flashing on the crowd, once the painters lay their side by shapeOf. On a graphics card: UNKNOWN.

## THE FLASH MADE AT THE DRAW, THE PROOF (written Dec 4, 6:48 PM MT by my clock)

ORDERED: the lead, 1:21 PM, moved to the front at 4:17 PM and its terms said again at 4:19 PM: "the body's layer
alone; no texture memory of its own; no pixel further than 1 of 255 from today's stored flash frame on the kinds
drawn today; the worst tick's frame time and its draw calls before and after, on the built page; red first";
"say which way ... and what it costs in batches a flashing body. No look changes."

THE SHA: agent/scene-flash `8edd9c245dbb6b944853136c98678e7ed053f263` = SCENE 45c f78aca0a + the flash (82844a30, 5a66b7c1) merged with
trial/t42's joined head 425af596e6babe54958e0d45224100337bb146eb (it holds 5e31edd5, the lead's 5:50 PM: "a
hand-in for the round after is made on a head that holds this one"), by two merges (the cut 4948a563 first), the
proof page's mend between them. src/data/MANIFEST.json not moved by me. Files: src/scenes/level/ and
tests/scenes/level/ alone.

### The answer in five lines
- WHICH WAY: a shader on the body's own batch. No filter, no picture made, no texture, no frame buffer.
- BATCHES A FLASHING BODY: 0. MEASURED in the four windows at their cap rows, every body struck: 51 draw calls a
  picture with today's stored frames, 51 with the shapes made at the draw (51 with nobody struck).
- THE PICTURE: no pixel further than 1 of 255 from today's, on the crowd and on every stored flash frame of a
  whole key (360 frames), each drawn both ways and read back from the canvas.
- TEXTURE MEMORY OF ITS OWN: none. The card was asked for 0 textures, 0 texture fills and 0 frame buffers by the
  made way; for 1 program (the engine's batch program with one line more).
- TIME: a picture at the cap, made over today: by the median 0.999 to 1.017 in the four windows, by the worst
  picture 1.006 to 1.058 (table below). Two runs of the same mode spread as far (see THE TIME); software drawing,
  see UNKNOWN. I do not call it free: I call it not told apart from today's by this machine.

### What is built (src/scenes/level/flat-picture.ts, view.ts, table.ts)
- A picture of the scene is a Sprite of the scene's own kind (`FlatPicture`) with one word, `flat`. The scene's own
  pipe hands it to the ENGINE'S OWN batcher as the engine's sprite pipe does, with one number more on its five
  corners (the corner's rounding number, 0 or 1 for the engine, 2 for the word). A batcher that holds such a
  picture draws with the engine's own batch program and one line more: `if (vFlat > 0.5) outColor = vec4(outColor.a);` (the picture's colour is its
  alpha: a white shape, premultiplied); the engine's tint and strength apply after it as to any picture.
- The sink's word (PICK: the scene's own name until the contract's stands): `shapeOf?(frame, x, y, sx, sy, rot,
  rgb, alpha, ax?, ay?, add?)`: the frame's own alpha in one colour, laid where and as `picture` lays the frame.
  Absent on a measuring sink and on the sink that cuts a giving solid's picture: the painter then lays its stored
  frame, as today.
- WHAT OF THE ENGINE IS REACHED, said plainly (pixi.js 8.23.0, each a name its types declare): a pipe of one's own
  (`ExtensionType.WebGLPipes`), `BatchableSprite`, `renderPipes.batch.addToBatch`, the element's `_batcher` and the
  batcher's `shader`, and an override of `collectRenderablesSimple` (marked internal by the engine) so that a
  renderer made before the file was loaded is given the pipe. A step of the engine's version must re-run the
  test and this proof.
- Once a batcher has held a shape it keeps the word's program (pictures without the word are drawn by it as by
  the engine's own: the line is one test a pixel). The times below hold that cost.

### RED FIRST (MEASURED)
- 4:37 PM, `npx vitest run tests/scenes/level/flat-picture.test.ts`: the module not there: the file failed, its tests not run.
- 4:38 PM, the module there, the view unwired: 2 failed of 6 ("sink.shapeOf is not a function"), 4 passed.
- 4:40 PM, wired: 7 passed of 7; tsc 0. (out/work/scene/flash-red.json, flash-red2.json, flash-green.json)

### THE PROOF (MEASURED, `node src/scenes/level/dev/flash-proof.mjs --pictures 40`, on this sha, alone)
THE PAGE: my dev page of the flash (src/scenes/level/dev/flash.html), BUILT by the pinned Vite as the site is
(target es2022, minified) into out/work/scene/flash/site and served from there with the packs of public/assets;
Chromium 159.0.8154.6, drawing by software (SwiftShader). NOT the game's own dist: the game's page cannot show the made way until the
bodies' painters lay the word, so on this page a patch of the page's own turns each stored flash frame of a whole
key the painters lay into `shapeOf` of the key's frame. The painters are the world's own, unchanged.
THE STATE: the dev crowd at the window's event cap (the cap row of the window, read from the rules), every body
carrying the flash bit (set by the page round the painter's call), the land's packs loaded (LA1.1).

| window | bodies | flash pictures today: whole keys + parts of keys | shapes made | draw calls: unstruck / stored / made | crowd, stored against made | the sheet laid APART (frames in passes), stored against made | the sheet STACKED, stored against made (said, not the order's term) | ms a picture, median: today / made | worst: today / made | the scene's draw alone, ms: today / today through the page's patch / made | asked of the card by the made way: textures / fills / frame buffers / programs |
|---|---|---|---|---|---|---|---|---|---|---|---|
| wide 1920x1080, row computer | 450 | 442 + 400 | 442 (+ 400 kept stored) | 51 / 51 / 51 | 975 px, most 1 | 360 in 5: 812 px, most 1 | 450 in 1: 1215 px, most 1 (0 px over 1) | 411.848 / 412.4 | 478.279 / 491.923 | 2.242 / 2.616 / 2.805 | 0 / 0 / 0 / 1 |
| ipad 2048x1536, row ipad | 300 | 295 + 250 | 295 (+ 250 kept stored) | 51 / 51 / 51 | 1135 px, most 1 | 432 in 4: 1036 px, most 1 | 600 in 2: 2969 px, most 2 (1 px over 1) | 542.289 / 551.36 | 594.568 / 598.285 | 1.948 / 1.873 / 2.305 | 0 / 0 / 0 / 1 |
| phoneUpright 1179x2556, row phone | 220 | 216 + 200 | 216 (+ 200 kept stored) | 51 / 51 / 51 | 723 px, most 1 | 440 in 2: 402 px, most 1 | 440 in 2: 2299 px, most 1 (0 px over 1) | 483.063 / 482.626 | 527.044 / 557.767 | 1.451 / 1.613 / 1.411 | 0 / 0 / 0 / 1 |
| phoneSideways 2556x1179, row phone | 220 | 216 + 200 | 216 (+ 200 kept stored) | 51 / 51 / 51 | 857 px, most 1 | 360 in 6: 1351 px, most 1 | 440 in 2: 2141 px, most 1 (0 px over 1) | 479.878 / 483.312 | 557.922 / 569.444 | 1.554 / 1.75 / 1.669 | 0 / 0 / 0 / 1 |

- "stored against made": both pictures read back from the canvas (gl.readPixels), every pixel, every channel.
  The control of the reading: the same picture drawn twice differs in 0 pixels; the struck crowd differs from
  the unstruck one in 342239 pixels (wide): the flash is in the picture that is compared.
- THE SHEET: in the painter's place a body lays one key and over it that key's flash, stored or made, mirrored
  every second, at three turns, five colours, four strengths, every seventh added: all 360 stored flash frames of
  a whole key in the two packs (body-la1-boar-raider-elite 31, body-la1-boar-raider 23, body-la1-gargoyle-hound-elite 31, body-la1-gargoyle-hound 23, body-la1-giant-battering-rammer 35, body-la1-giant-boar-raider 33, body-la1-giant-gargoyle-hound 37, body-la1-ironclad-captain 42, body-la1-ogre-knight 27, body-la1-siege-breaker-ogre 53, mount-destrier 16, rider 9).
  APART (the order's term, one flash frame against its made shape): each frame in a cell of its own
  (12 across the crowd's ground), none over another, at four sizes: no pixel over 1 of 255 in any window. The
  table's count is of the frames laid in all passes of a window: a pass holds as many cells as the page
  fits, so a count over 360 lays some frames twice; the script fails where fewer than 360 are laid.
  STACKED (harder than the order's, said plainly): a frame on every body where the body stands, at 0.5 to 2.2
  times its size, see-through shapes over see-through shapes: wide most 1 (0 px over 1), ipad most 2 (1 px over 1), phoneUpright most 1 (0 px over 1), phoneSideways most 1 (0 px over 1).
  MEASURED: no single frame differs by 2 (the sheet laid apart), and in the crowd as the painters draw it
  (every body struck, bodies over bodies) no pixel does. STATED, my reading: where a stacked pixel reaches 2,
  the layers' differences of 1 have added up. So a place of the game where see-through flash shapes lie over
  each other (the player's `flashing` at reduced, a fading body) may show 2 in a rare pixel: NOT MEASURED there.
- WHY 1 AND NOT 0 (STATED, my reading, not measured): the shape is read from the key's place in the sheet and the
  stored frame from its own; the same alpha read at another place of a sheet rounds differently in the last bit.
- THE TIME is of 40 pictures a mode, each timed from outside the page (the page reads no clock), the modes taken
  in turns of ten, a call into the page (0.9 ms) taken off. made over today, median: wide 1.001, ipad 1.017, phoneUpright 0.999, phoneSideways 1.007.
- The worst of the 40, made over today: wide 1.029, ipad 1.006, phoneUpright 1.058, phoneSideways 1.021: all five
  above 1 in this run. THE SPREAD OF THE MEASURE ITSELF (MEASURED): the run before this one (on 0b888a62, 60
  pictures a mode, same script) gave by the median wide 426.5 over 422.3, ipad 560.2 over 564.2, phoneUpright
  494.8 over 496.7, phoneSideways 492.6 over 490.4, and by the worst 511.8 over 492.7, 654.1 over 618.7, 563.4
  over 591.1, 574.7 over 537.5 (above and below 1); the stills' run of this sha (10 pictures, wide) gave today's
  worst 518.751 against made 431.665, where this run has 478.279 against 491.923. So today's own worst moves by
  8 of 100 between two runs, and no ratio above is further from 1 than that. STATED, my reading: a cost of the
  way, if there is one, is below what this machine can tell; it is not shown to be none.
- The scene's draw alone (the table's last but one column: the scene's own work before the card's, in ms) is
  2.242 today, 2.616 today through the page's patch, 2.805 made on the wide window; on the phone upright 1.451,
  1.613, 1.411. The patch is the page's (it reads each frame's name); the painters' own call would not pay it.
- "The worst tick" here is the crowd at the cap with EVERY body struck at once: a state the page makes, harder
  than any tick of a ride. The worst tick of a real ride is NOT MEASURED (see NOT DONE).

### The packs, read as files (MEASURED, `python3 out/work/scene/flash/files.py`, public/assets at this sha)
- common and la1 hold 474 flash frames. 360 are of a whole key: each has its key's box, and its alpha is
  its key's alpha exactly (0 of 255 apart in all 360), all white. These are the frames the made way replaces.
- 104 are of a PART of a key (the two elites' `flash-head-` and `flash-nohead-`, 26 + 26 each): they are NOT the
  shape of the frame of their name (`head-`, `nohead-` hold the outline too; all but one have another box, and
  that one's alpha differs). The made way cannot make them from a frame the pack holds. On this page they stay
  stored (400 of the 842 flash pictures of the wide crowd: the elites' rim rings while a head travels).
- 10 more have another box than the frame of their name (mount-destrier: `flash-frost-1-horse-*`, new with this
  cut's common pack, each a pixel or two smaller than `frost-1-horse-*`): kept stored too, by the same rule (the
  page makes a shape only where the stored frame and the key have one box). The page counted 10 such.
- STATED, not mine: the sheets' builder counted la1 alone at an earlier pack (work/reports/sheets_builder.md).

### THE STILL PAIR (out/work/scene/flash/wide-PAIR.png, made by out/work/scene/flash/pair.py, which PROVES before it lays)
MEASURED by the script on the whole stills (1920x1080): unstruck against stored 342239 px differ; stored
against made 975 px differ, most 1 of 255, 0 over 1; the sheet stored against made
255 px, most 1. The place shown (420x300 px at 1020, 420, three times as large) is the
cell the flash changes most, picked by the script.
WHAT I SEE, looked at by me: top row, the crowd unstruck (boars, hounds, two elites with their gold rim, gems,
two red marks, a health bar; some bodies already white: my reading, STATED, bodies the dev crowd's own fight has just hit); beside
it every body a flat white shape, the elites' gold rim still round them; the stored cell and the made cell look
the same to my eye, shape for shape. Bottom row, the sheet: large bodies with their flash over them in white, red
and pale blue at several strengths; stored and made look the same. FAULTS SEEN: none between stored and made. The
first cell of the bottom row is left empty.

### What it needs of others (no build of mine)
- THE BODIES' BUILDER and THE KNIGHT'S PAINTER: where they lay `<part>/flash-<key>` of a whole key today, lay
  `sink.shapeOf('<part>/<key>', ...)` with the same numbers when the sink has the word, else the stored frame.
  Until they do, the game draws as today: nothing of this rev changes a picture of the game.
- THE CONTRACT'S BUILDER: the word's name on WorldSink (mine: `shapeOf`).
- THE 104 PART FRAMES AND THE 10 OF THE HORSE'S FROST: a decision, not mine. Either they stay stored, or the pack gains the two parts WITHOUT the
  outline as keys (then they are made too), or the rim and the hit are laid from the whole key while a head
  travels (a look change: not taken, "No look changes").
- THE SHEETS' BUILDER: by the lead's 4:19 PM (3), no flash frame leaves a part.json before the lead's word.

### PICKS (new, 1), NOT DONE, UNKNOWN
- PICK: the sink's word is the scene's own (`PictureSink.shapeOf`, table.ts) until the contract names it.
- One PICK fewer in kinds.ts: `solidOverKnightShare` is RULED (the lead, 3:53 PM, Q1: 0.40); the comment says so.
- FAULT 5 of 45c cured: the dev page names its icon (`data:,`). Not measured again by the probe.
- NOT DONE: the worst tick of a real ride on the game's own built page, before and after (it needs the painters'
  side); the player's `flashing` at `reduced` on the crowd (the tint goes the same way: a colour and a strength,
  covered by the sheet's colours and strengths, not by the painter's own call); lands 2 to 8 (no packs of theirs
  hold flash frames I could read); the memory of a going ride after the frames leave (the lead's own figures).
- UNKNOWN: the time on a graphics card. This machine draws by software (SwiftShader), where a picture costs
  411.848 ms; the ratio made over today is what the table can say, not the milliseconds.
- A commit of this branch before the tip (5a66b7c1) is RED in tests/scenes/level/standins.test.ts (the proof
  script named an address and the page asked for the packs' lists itself); mended in the tip. The tip is the hand-in.

### THE WHOLE RUN (MEASURED, on 8edd9c245dbb6b944853136c98678e7ed053f263, the main clone, niced, node_modules a real folder)
- `nice -n 15 npm test; nice -n 15 npm run build`: started 6:07:02 PM, npm test exit 0 at 6:47:18 PM, build exit 0 at 6:47:37 PM.
- vitest: 1091 files passed of 1091; 17208 tests passed, 0 failed, 6 expected fail, 78 skipped, 15 todo (17307); 2404 s. tsc 0 (in npm test). The plan-values check 0.
- build: dist 3655 files, 115474654 B.
- ALONE but for light work of mine, said plainly: I read files (rg, sed), mended one sentence of the scratch report script and read two mails beside it; no test, no build, no browser, no proof beside it.
- The quick list before it (6:06 PM): tsc 0; `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 79 files, 476 tests passed, 0 failed.
- THROWN AWAY: a first whole run on 0b888a62 (the union with the bare cut 4948a563), started 5:28:03 PM, was KILLED by me at 5:55 PM, unfinished, because the lead's 5:50 PM asks for a head that holds the joined t42. No number of it is used.
- PICKS of the scene: 126 (`node tools/picks.mjs`, then the count of `src|tests/scenes/level` lines; work/PICKS.md checked out again, in no commit): one new (table.ts, `shapeOf`), one fewer (kinds.ts, ruled).

### NOT BEGUN (the mapper's O1282 names them for the round after t42; said so that no line of mine reads as done)
R112 and R122 (the mutation rows; the line's far end `muzzleAt`), R115 (a ring's gates handed to a painter), R120 (the rider's mutation in `look`), R123 (the second listing with `line` and `maker`, `laidBox`), R124 (the pulse's circle and the breath's sector under the knight; the capsule stays by the lead's 5:34 PM), markOver over the contract's word (agent/scene-round-c ea488a24, its quick list not run), R116 (the wall's foot). Next in my order: R124 as a rev of its own over this sha.
- THE GIANT'S BOX (the lead's 4:56 PM (2)), my pick: YES, the box should follow the picture's own width, read from the view's `laidBox` of R123 through a door on the scene; built with R123. Until then the box stays as it is: a strip of him beside the marker at 0.5 L outside the window is a named fault.

## SCENE 45c, the hand-in on the union with trial/t41 (written Dec 4, 4:31 PM MT by my clock)

THE SHA: agent/scene-45c `f78aca0a5ba3dd6bc803235fba44cf86514c6cd9` = 45c `a7bd0f99d8d145ced3a70e32692e22ed2f536040`
merged with trial/t41 `19c2c122991fa47588853dd9fd7093ef282a8f51` (a merge commit, the trailer its last line). No
code after the merge. src/data/MANIFEST.json not moved by me.

MEASURED, the whole run on that sha, in the main clone (a node_modules of its own), niced, one at a time:
`nice -n 15 npm test; nice -n 15 npm run build`, started 3:53:46 PM MT, the tests ended 4:29:21 PM, the build 4:29:37 PM.
- npm test: exit 0. plan-values check passed; tsc 0; vitest 1051 files passed, 0 failed, of 1051; 16599 tests
  passed, 0 failed, 6 expected fail, 78 skipped, 15 todo (16698); 2124.55 s. NO RED FILE.
- npm run build: exit 0; dist/ 3655 files, 115468088 bytes; 0 paths not relative; 0 outside addresses that could
  be loaded.
- ALONE BUT FOR LIGHT WORK, said plainly: beside it I pushed two branches, sent mails, read code by `git show`,
  `rg` and `sed`, and read one package's version with node. No vitest, no tsc, no browser, no build beside it.
- The quick list before it (3:36 PM): tsc 0; 78 files, 469 tests passed.
- PICKS of the scene: 126 (121 at 45b), `node tools/picks.mjs` then the count of `src|tests/scenes/level` lines.

THE LEAD'S RULINGS OF 3:53 PM, as this sha stands under them:
- Q1 YES: the solid over the knight at 0.40 (`solidOverKnightShare`). The comment there still says "until the lead
  picks": STATED, to be set right in the next rev (no code changes with it).
- Q2 YES: the level's walls stay as they are. FAULT 1 is no fault of the build; the map's edge walls take their
  foot from the floors' cut with R116.
- Q3 YES: (b) stays on boxes. FAULTS 2 and 3 (the pillar gives way while a body shows beside its narrow shaft; a
  head shows over a small stone) are NAMED FAULTS of this rev, cured when the top by column is had. The ramps'
  steps (3; 2) stay unmarked.

FAULT 5, THE 404, NAMED (MEASURED 4:30 PM, `node out/work/scene/s45c/icon-probe.mjs`): the resource is
`/favicon.ico` of the dev server. My dev page (src/scenes/level/dev/index.html) names no icon, so the browser asks
the server's root for one; the dev server answers 404 (`GET /favicon.ico 404`). The browser asks once and keeps the
answer, so it shows at the first window's load alone (load 0: the one error, at /favicon.ico; load 1: none). The
browser's driver does not hand that request to a page's listener, which is why my measure saw the console's line
and no address. It is NOT of the built page: index.html and dist/index.html name their icon as `data:,`. Cure, in
my next rev: the same line in my dev page.

FAULT 4 (a cut picture differs from the whole by 1 to 16 of 255 over the foot): UNKNOWN still; not probed since
the sheet. Owed before the look sample, by the ruling.

NOT IN THIS SHA: R116 (the edge walls' feet); markOver (built red first on agent/scene-round-c
`ea488a248be5228aa15a9d7d76b7dea4295cf26f`, its quick list not run, the contract's word on
agent/contract-mark-over 8e3f8ba7 not yet on a trial); the flash made at the draw (moved to the front at 4:17 PM);
the effects' painter's three rows of 4:00 PM; the rider's mutation word in look; the cures of faults 2 to 4.

## SCENE 45c: the solid gives way over its foot, the sheet (written Dec 4, 3:31 PM MT by my clock)

ORDERED: the lead, 2:18 PM ("SCENE 45b, a1ef8d8d ... does NOT ride as it stands ... ONE SHEET AGAIN before it
rides"), outcomes (1) to (6); 2:47 PM, "45c: go on". "No whole run before the sheet; the whole run with the
hand-in after my word."

THE BRANCH: agent/scene-45c, a7bd0f99d8d145ced3a70e32692e22ed2f536040 (`git rev-parse HEAD`, read back with `git ls-remote`). Five commits on
a1ef8d8d (45b): 4a9d991b (the ruling), 65c8f431 (a turned picture), 92efb736 (a painted shadow), 09b566e6 (what
stands of a solid), a7bd0f99 (a column that is all foot). Files: src/scenes/level/ and
tests/scenes/level/ alone. MANIFEST not moved. NOT A HAND-IN: no whole run, and trial/t41 is not merged into it.

### What is built, by the ruling's numbers
- (1) THE FOOT IS NEVER THINNED. The foot is the part of a solid's picture under the top of its own ground shape,
  column by column (give-way.ts, `footTop`: exact for a circle and for a capsule). What gives way is the part of
  the picture over that line. Where the two meet: a ramp of 3 steps, each a quarter of the radius high (PICK).
  No painter was asked and no word of the contract.
- (2) A LONG SOLID IN PARTS: its picture is cut in columns as wide as its radius (PICK), in the picture's own
  frame (a wall's picture is turned as its spine runs, so the frame is turned with it). Each column gives way by
  what lies behind that column, with 2 columns of ramp at each end of a stretch (PICK). STATED: the lead's "the
  sink draws a part of a picture already" was not so; the scene's own sink got one word, `PictureSink.part` (a
  window of a picture), in table.ts and view.ts. It is no word of src/contracts and no painter changes.
- (3) (b) BY ITS LETTER: a living body gives the solid way only when its picture's box lies between the solid's
  two sides and under its top in every column it reaches into. A body half behind a pillar leaves it whole.
- (4) THE FADE: 0.15 s (`mark_preview_close_s`, PICK of the setting) = 9 ticks in and 9 out, counted in ticks
  and laid between two ticks by the picture's share, so every picture rate and a replay draw the same. The same
  under Reduce Motion.
- (5) THE SHARE over the foot: 0.40 (`effect_in_mark_alpha`) for (a) and (b). For (c) the knight lies over the
  foot and under the part over the foot, which is laid right after him; its share is 0.40 in the code until the
  lead picks (PICK, kinds.ts `solidOverKnightShare`); the sheet shows 0.40 and 0.25 side by side.
- (e) stands as built in 45b.
- Two things the real pictures asked for: (i) the floors' solids lay a PAINTED SHADOW as a picture first; it is
  never cut and never thinned (PICK: the last picture a solid's painter lays is the solid, the ones before it lie
  flat). (ii) A solid, or a column of one, whose picture stands no higher than its foot gives way to nothing.
- NOT IN IT: the map's edge walls and gates (classes `wall`, `gate`: R116, the round after).

### The sheets (four, a window each; attached to the mail from out/work/scene/s45c/, copies under work/reports/scene_builder/s45c/)
MEASURED, `node out/work/scene/s45c/measure.mjs` (the dev page, level LA1.1's painted solids, software drawing) then
`python3 sheet.py FACTS.json FACTS.json RIDES.json`: the script reads every still by its sha256, counts the pixels
that differ in each pair of cells and stops where a pair shown as two states does not differ by more than 16 of
255 in any pixel, or where a frame of the strip is the same as the frame before it. It did not stop.

| window | sheet (sha256 of the file in its place) | bytes |
|---|---|---|
| wide 1920x1080 | `575c098b9cb7898b02d1e5258b9c6eb265f3f4fd14c12c5a8766a4b727e626d0` | 2,662,522 |
| ipad 2048x1536 | `392d7adfa6522ff410b877ce08a2873c775d18fceff0db0543fd4454771636c3` | 2,763,303 |
| phoneUpright 1179x2556 | `128a14a3425122874ff615e747f2d2bd143233d6db56ad2b74b4512d4021727f` | 2,702,661 |
| phoneSideways 2556x1179 | `c951f2eff722e78448b51656229d2ea79579ab282a6015000c2f18447c0d4c42` | 2,631,624 |

The pairs, R93 against 45c, pixels of the cell that differ / of them by more than 16 of 255:

| cell | wide | ipad | phoneUpright | phoneSideways |
|---|---|---|---|---|
| (a) a danger mark behind the pillar | 5,062 / 1,315 | 6,026 / 1,991 | 7,528 / 1,912 | 3,648 / 1,956 |
| (b) a body behind the stone, inside its width | 7,913 / 2,202 | 9,164 / 3,175 | 9,745 / 3,209 | 9,362 / 3,248 |
| (b) a body half behind the pillar | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| (c) the knight behind the stone, 0.40 | 7,914 / 2,418 | 9,167 / 3,481 | 9,738 / 3,553 | 9,367 / 3,683 |
| (c) the knight behind the stone, 0.25 | 7,904 / 2,402 | 9,164 / 3,490 | 9,737 / 3,517 | 9,365 / 3,662 |
| (e) a body that died before the stone | 4,062 / 3,549 | 6,185 / 5,392 | 5,878 / 5,200 | 5,908 / 5,151 |
| (2) the long wall, level, a mark behind its right end | 9,392 / 103 | 14,431 / 172 | 15,033 / 251 | 14,707 / 322 |
| (2) a long wall askew, a mark behind its right half | 13,401 / 471 | 20,165 / 751 | 18,180 / 598 | 24,157 / 563 |
| the knight at 0.40 against 0.25 (at the sheet's size) | 12,964 | 19,096 | 18,720 | 18,916 |
| the strip: frames, the fewest pixels a frame differs from the one before | 27, 900 | 27, 1,353 | 27, 1,325 | 27, 1,305 |

### (6) The cost of a picture at each window's cap (MEASURED, the same run; software drawing, a shared machine,
two niced rides beside it: the times are for comparing R93 with 45c in one run, not for a frame budget)

| window, bodies | solids | R93: draw calls, parts, draw() ms | 45c: giving way (columns), draw calls, parts, draw() ms | 45b (its file written 1:37 PM): seen through, draw calls, parts, draw() ms |
|---|---|---|---|---|
| wide, 450 | 0 | 49, 3548, 1.816 | 0 (0), 49, 3548, 1.7706 | 0, 49, 3548, 2.0305 |
| wide, 450 | 3 | 49, 3554, 1.7712 | 1 (1), 49, 3558, 1.7914 | 3, 49, 3554, 1.8826 |
| wide, 450 | 8 | 49, 3564, 1.7901 | 3 (7), 49, 3592, 1.7939 | 8, 49, 3564, 1.9981 |
| ipad, 300 | 0 | 49, 2638, 1.42 | 0 (0), 49, 2638, 1.2764 | 0, 49, 2638, 1.3724 |
| ipad, 300 | 3 | 49, 2644, 1.3367 | 1 (1), 49, 2648, 1.4258 | 3, 49, 2644, 1.5152 |
| ipad, 300 | 8 | 49, 2654, 1.3774 | 5 (9), 49, 2688, 1.4303 | 8, 49, 2654, 1.4433 |
| phoneUpright, 220 | 0 | 49, 2187, 1.2299 | 0 (0), 49, 2187, 1.0389 | 0, 49, 2187, 1.1331 |
| phoneUpright, 220 | 3 | 49, 2193, 1.0737 | 0 (0), 49, 2193, 1.2192 | 2, 49, 2193, 1.2427 |
| phoneUpright, 220 | 8 | 49, 2203, 1.1597 | 3 (7), 49, 2229, 1.43 | 7, 49, 2203, 1.1863 |
| phoneSideways, 220 | 0 | 49, 2194, 1.1835 | 0 (0), 49, 2194, 1.0683 | 0, 49, 2194, 1.1067 |
| phoneSideways, 220 | 3 | 49, 2200, 1.1901 | 1 (1), 49, 2204, 1.0222 | 3, 49, 2200, 1.1486 |
| phoneSideways, 220 | 8 | 49, 2210, 1.0228 | 3 (7), 49, 2238, 0.9897 | 8, 49, 2210, 1.2486 |

The solids of a cap row: 0, then the open field's share in view rounded up (3), then `courtyard_pillar_count` (8),
laid by the page among the bodies of the cap. Draw calls: the same with and without (the cut parts batch with the
rest). Parts: a column that gives way adds its pieces (the most here: 34 parts more, of thousands).

### (6) The rides (MEASURED: `out/work/scene/s45c/rides/run.sh LEVEL WINDOW`, a scratch vitest file, node)
The real loop (bots/levels-ride.ts, `levelRide`, the kept-alive test rider, the app's window rule, seed 0), the real
solids' painters (the packs of public/assets/common and la1 held, `registerSolids`). At every tick of the rules the
same state is shown to 45c's model and to a copy of a1ef8d8d's (45b); counted: the solids not laid whole at that tick.

| level | window (cap row) | ticks | solids of the rules at the first tick | 45b: mean, most, share of ticks with any | 45c: mean, most, share of ticks with any | by class, 45b / 45c (solid-ticks) |
|---|---|---|---|---|---|---|
| Walled Courtyard LA1.3 | ipad (ipad) | 39,932 | gate 4, pillar 8, wall 8 | 0.138, 2, 13.3% | 0.050, 1, 5.0% | pillar 5527 / pillar 2008 |
| Walled Courtyard LA1.3 | phoneSideways (phone) | 40,295 | gate 3, pillar 8, wall 6 | 0.149, 2, 14.2% | 0.075, 2, 7.4% | pillar 5987 / pillar 3041 |
| Walled Courtyard LA1.3 | phoneUpright (phone) | 41,077 | gate 4, pillar 8, wall 8 | 0.101, 2, 10.0% | 0.035, 1, 3.5% | pillar 4169 / pillar 1446 |
| Walled Courtyard LA1.3 | wide (computer) | 40,417 | gate 4, pillar 8, wall 8 | 0.142, 2, 13.9% | 0.069, 1, 6.9% | pillar 5728 / pillar 2777 |
| Bridge LA1.5 | ipad (ipad) | 40,717 | gate 5, long 1, medium 2, small 2, wall 5 | 0.070, 2, 6.9% | 0.029, 1, 2.9% | medium 325, small 2506 / small 1193 |
| Bridge LA1.5 | phoneSideways (phone) | 40,702 | gate 5, long 1, medium 2, small 2, wall 7 | 0.052, 2, 4.8% | 0.021, 1, 2.1% | long 448, medium 829, small 823 / long 234, small 604 |
| Bridge LA1.5 | phoneUpright (phone) | 40,708 | gate 3, long 1, medium 2, small 2, wall 5 | 0.032, 1, 3.2% | 0.007, 1, 0.7% | medium 582, small 734 / small 277 |
| Bridge LA1.5 | wide (computer) | 40,841 | gate 5, long 1, medium 2, small 2, wall 5 | 0.078, 2, 7.8% | 0.022, 1, 2.2% | long 1078, medium 238, small 1885 / long 86, small 799 |

Every ride ended `clear`, none threw. The most bodies alive in a ride: 124, 126, 128, 130, 131, 138 (the rider kills fast; the cap itself is the page's measure above).

### What I see in the four sheets (SEEN, each sheet opened and read in crops; the faults first)
- FAULT, the walls hardly give way at all. The real long wall's picture stands 0.17 L over the top of its ground
  shape (radius 0.5 L), level or askew: it is nearly all foot. By ruling (1) only its topmost stones thin; a
  mark's edge behind it stays hidden under the foot. The lead's test ("the corner of the mark shows through, the
  rest of the wall stands whole") holds only in that thin top line; to the eye the wall stands whole in every
  window. The Medium stone is all foot (its picture's top is under its ground shape's top): it never gives way.
- FAULT, (b) is judged on boxes. The body's picture is taken as a box as wide as it is high, the solid as its
  ground shape raised by its picture's height. The pillar's shaft is narrower than its block foot, so in the
  strip the body is called hidden (ticks 3, 4, 13, 14) while a strip of it still shows beside the shaft. The
  scene has no outline of a picture to judge by (NEED below).
- FAULT, (b) behind the real stone and pillar is rare by the rules: straight behind a Small stone or a pillar
  the nearest lawful place leaves a Fodder body's head over the top, so the solid stands whole (the cell "(b)
  a body half behind the pillar": THE SAME, 0 pixels). The cell that gives way has the body 0.18 L aside of
  the stone's middle, where its box clears the top by a hair.
- FAULT, a cut picture is not the whole picture to the last bit: where a solid gives way, most of the pixels that
  differ over its FOOT differ by 1 to 16 of 255 (the table's first number against its second). I see no seam and
  no change at 2 times the size; the cause is UNKNOWN (not run down).
- (a) the pillar: the part over the block foot is thinned, the mark's ring reads through it; the foot stands
  whole; the three steps read as a soft edge, no hard line.
- (b) the stone: R93 hides the body whole (nothing of it is seen); 45c thins the stone's upper part and the body
  reads through it, the stone's lower half and its flowers whole.
- (c) the knight: R93 lays him over the stone, he reads as standing on it. 45c: the stone's foot is whole under
  his horse's legs and the stone's upper part lies over the legs, faint at 0.40 and fainter at 0.25. At 0.25 the
  stone's top is hard to make out against the horse; at 0.40 it reads as a stone he is behind.
- (e) the Elite that died before the stone: R93 laid the stone's foot and rubble over its head and shoulders;
  45c lays the body over the stone, whole.
- The strip: the pillar's upper part goes in 9 even steps from tick 3 to tick 11 (thinnest from 11 to 14) and
  comes back in 9 from tick 15 to tick 23 (whole again at 23). MEASURED on the wide strip's stills: the mean
  difference of a patch of the pillar's top from the last frame falls 15.82, 14.06, 12.31, 10.55, 8.79, 7.06,
  5.38, 3.62, 1.90, 0 over ticks 14 to 23. I see no jump between two frames; the block foot never changes.
- One page error in the log, at the first window's load only: "Failed to load resource: 404". Playwright's
  response and requestfailed hooks on the context did not name it; which resource is UNKNOWN (a browser's own
  favicon request behaves so; STATED, not proved). 45b's log was not kept to compare.

### NEEDS (no word of the contract gives the scene these; nothing was guessed from the bag)
- A picture's OUTLINE (or the top of what stands, column by column): the scene measures a picture's box alone.
  With it (b) could be judged on what is seen, and the foot of a wall could be the wall's painted foot rather
  than the ground shape. For the walls the floors' builder cuts wall from foot (R116); the same cut for the
  open field's `long` would answer the first fault.
- A word that tells a picture that LIES FLAT (a painted shadow) from one that STANDS. PICK meanwhile: the last
  picture a solid's painter lays is the solid.

### PICKS
MEASURED: `node tools/picks.mjs`, then `rg -c '^- \`(src|tests)/scenes/level' work/PICKS.md`: 126 lines (121 at 45b);
work/PICKS.md checked out again after the count, not in any commit.
New readings with 45c. Marked `PICK` in the code, each with its reason and how to undo it: the columns' width
(the solid's radius); the fade's length (`mark_preview_close_s`, 0.15 s); the knight's share (0.40 until the lead
picks); a body's picture box (as wide as high); (b) on boxes; (a) on a column's box; the knight's box (the mount's
half length, the rider's radius); the last picture is the solid; the solid is its ground shape raised by its
picture's height. NOT marked `PICK`, written in give-way.ts as the scene's own drawing fineness from the ruling's
own words ("two or three steps", "a step or two"): the ramp over the foot (3 steps, a quarter radius each) and
the ramp at a stretch's ends (2 columns). Say so if they are to be marked.

### NOT DONE
- No whole run (by the order). MEASURED on a7bd0f99 with the dev door out (`git status --short` empty): `npx tsc --noEmit`
  exit 0; `nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts`: 78 files passed of 78, 469 tests
  passed, 0 failed, 0 skipped (run beside the sheet's script, light work). No `npm test`, no `npm run build`.
- trial/t41 (19c2c122) is not merged into the branch; the hand-in sha will hold it by a merge, with its whole run.
- The map's edge walls and gates do not give way (R116, the round after).
- The cause of the cut picture's faint difference, and the name of the 404.
- The held work stands held: R116, the flash at the draw, the status item, `mutation_steel` under the knight and
  R114's capsule, `hitFlashMostPerS`, R113, R95, R98, R100, R88.

### QUESTIONS, each with my pick
- Q1 the knight's share over him, 0.40 or 0.25 (the sheet's two cells). MY PICK: 0.40; at 0.25 the stone's top
  is lost against the horse and he reads again as standing on it.
- Q2 the walls: by ruling (1) as built they stand whole but for a line of stones. MY PICK: leave them so this
  round (a low wall hides 0.17 L of ground behind it, less than a Fodder body's height), and take the wall's
  foot from the floors' cut when R116 gives it.
- Q3 (b) on boxes: MY PICK: keep it as built until a picture's outline can be had; it errs toward giving way
  a few ticks early beside a narrow shaft, never toward hiding a body.

## SCENE 45b: the solid gives way (BUILD-57, point 9), the sheet first (written Dec 4, 1:40 PM MT by my clock)

ORDERED: the lead, 12:17 PM (BUILD-57, point 9 (a) to (e), (g)) and 12:20 PM: SCENE 45 and R93 come back "ON ONE
SHEET FIRST with its cost a picture", with the three stills of R93 committed on a branch. The lead, 1:09 PM: R99
stands; "A keeper of yours on the items' bounds, red first, with your next rev." The lead, 1:25 PM: R99 rides as
built this round, the walls' feet are R116 for the round after.

THE BRANCH: agent/scene-45b, a1ef8d8dfcf4f68ea2c106bd6506954ce24b5b8f (`git rev-parse HEAD`, read back with
`git ls-remote`). It is SCENE 45 (agent/scene-solid-anchor d17aa2c5) merged over the handed e450684b (merge
13bb6fd3), then three commits: 92c6ed0b (the solid gives way), 88914b96 (the keeper on the edge's items),
a1ef8d8d (a flier aloft). Base 0592589f. Files: src/scenes/level/ and tests/scenes/level/ alone. MANIFEST not
moved. Handed in by mail with its whole run (below).

### The means, one for all three (kit/03-METHOD.md l.33: the solid gives way, never the mark or the body)
A standing solid is SEEN THROUGH: its item says `seenThrough`, a share, and the scene lays its picture at that
share through its own sink (table.ts, `thinned`). No word of the contract was needed, and no painter changes.
- What a solid's picture covers is MEASURED from its painter: the model hands the painter a sink that lays
  nothing and keeps the box of every `picture` part (measure.ts, `boxOf`); shapes (the shadow) are not counted.
  With no painter, or a pack not entered, the box is the foot's own.
- (a) a danger mark (kind hazard, as painted: the outset counted) that reaches under the box: seen through.
- (b) a living body laid under the solid (higher up than its anchor) with the middle of its picture in the
  box: seen through. A body that winds up or is aloft is laid over every solid and asks nothing.
- (c) the knight higher up than the anchor with his picture reaching the box: the solid is seen through AND
  laid right after him in the list, so he is never under a whole solid and never reads as riding on it.
- (e) a body that died before a solid (as low as its anchor or lower, its picture reaching the solid's) is
  laid right after that solid, as it was alive; one that died behind it stays under it. An elite going off the
  same. A flier (Enemy.pose 'air', the contract's own word; the contract's builder's mail of 1:24 PM) is laid
  over every standing solid, under the bodies that wind up; dead, it stays over the solid it died over.
- The share is the plan's own for a thing drawn over a danger mark, `effect_in_mark_alpha` (0.40): PICK.
- At once, no fade: PICK (the easiest to undo; a fade needs a moment kept a solid).

### MEASURED
- Red first, `npx vitest run tests/scenes/level/solid-gives-way.test.ts`: with model.ts and table.ts as they
  were, 6 failed, 2 passed; with them, 8 passed. The flier's test: 1 failed, 8 passed, then 9 passed.
- The keeper, tests/scenes/level/mark-under-edge.test.ts (3 tests; a Walled Courtyard with a gate in each wall
  and a mark on each wall's line, each gate's line and each corner, and a Bridge with its two rails, in the
  four judged windows: no place of a mark as painted that lies on the legal ground is inside the body of a
  wall's or a gate's item). The model already held it, so the red is by a turned line, said plainly: the lower
  wall's middle put on the bound, 2 failed, 1 passed; a solid's item twice its radius, 2 failed, 1 passed; as
  it stands, 3 passed. It keeps the ITEMS. What a wall's PICTURE lays inside the ground is the floors'
  builder's measure (NOT 0: its mail of 1:24 PM) and R116's cure.
- The quick list, `nice -n 15 npx vitest run tests/scenes/level`: 76 files, 454 passed, 0 failed. tsc 0 lines.
- Four tests of mine that pinned the old laying were mended on my side: seam.test.ts (2) and view.test.ts (1)
  read a thing's stand-in through `layRow` of run.ts (the row's parts at the item's own share), and
  cleared-solids.test.ts counts a painter's calls from the laying on (the model asks a standing solid's
  painter once more a picture, to measure it).
- PICKS 121 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, counted, work/PICKS.md put
  back). New: kinds.ts (the share), table.ts (the picture thinned and not the shadow), model.ts (a body's
  picture as wide as it is high; the three conditions' edges; a flier under a wind-up; no fade).

### THE SHEETS (work/reports/scene_builder/s45b/ on this branch; each a copy from out/work/scene/s45b/, each hash taken from the file in its place)
Made by sheet.py from stills of ONE dev page that lays the same state twice: as R93 laid it (a switch of the
page's own, never committed: apply-door.py) and as SCENE 45b lays it. MEASURED, the stills are PROVED to
differ before a sheet is made: the script counts the pixels that differ in each pair of cells at the still's
own size and stops at 0 (PAIRS.json): wide (a) 7,572 of 97,920, (b) 10,159, (c) 10,278, (e) 274; iPad 11,383,
15,390, 15,594, 409 of 148,405; upright phone 12,204, 14,737, 14,914, 380 of 142,352; sideways phone 11,039,
14,760, 14,944, 377 of 142,352. The long wall's pair is THE SAME in three windows (0 pixels) and is drawn so,
with the words on the sheet; in the upright phone it differs (23,775 of 175,770: see below).
Land LA1.1's own packs, every thing by its painter; software drawing (SwiftShader, Chromium 159.0.8154.6).
- "Dusk Knight - SCENE 45b the solid gives way, R93 over the solid seen through, wide - 2896x1688.jpg",
  1,394,884 B, sha256 89bf8b75f19b540ddd1e679a8032b6946eff6298f8a9b2ec81e353f8ceeeee8c
- "... ipad - 3556x2020.jpg", 1,928,165 B, 8f00124393414dd5046e36ba2660085d82b22918b370bdab5797f0cb4431dd52
- "... phoneUpright - 3482x1984.jpg", 1,816,398 B, ddd87223e649ba559cfea32e7e47117fc69cdeffd5bbc836a30caea65c938a2a
- "... phoneSideways - 3482x1984.jpg", 1,758,423 B, b9619f2cb7e75c5353b2d4712732c6827e0f006754ecbb9b641854fefe4b6859
- (g) the three stills of R93, as mailed before: "Dusk Knight - R93 a standing solid among the bodies, before
  over after, wide - 1920x984.jpg" (718,780 B, 91e2a28dbf238c4135aa520ebebe7274b7440eb6e13b1a66963fb3c21a75344b),
  "... phoneUpright - 1179x1168.jpg" (527,391 B, 99834291768fe7510ec6c4c971e569c8c8b13b97fcf280af881b76d56e0bb392),
  "Dusk Knight - R93 the knight right north of a pillar stays over it, wide at 200 percent - 1040x840.jpg"
  (231,156 B, c1c00c6585584fb8d546942a7557680489859c0f2043d683a784679ad9e400e3).

WHAT I SEE in each sheet (five columns, R93 over, the solid seen through under; each cell at twice its size):
- (a) R93: the upper strip of the round mark is gone behind the pillar. Seen through: the whole strip reads
  through a pale pillar. FAULT: the pillar at 0.40 over the pink of the mark is faint; its outline is still
  there, its stones are hard to tell.
- (b) R93: nothing of the Raider behind the stone is seen. Seen through: he is seen whole, pale, through the
  stone. FAULT: the stone and the flowers at its foot nearly go into the grass; as a thing that stops a body
  it reads much weaker than whole.
- (c) R93: the knight reads as riding on the stone, his mount's legs cut by it. Seen through: his mount is
  whole, the stone a pale shape over its legs. FAULT: the stone is still drawn over him, at 0.40: his legs are
  veiled, not clear.
- (e) R93: the dying Raider's head lies under the stones at the foot. Seen through: he is over them, as he
  was alive, and the stone is whole. A small change (274 pixels at wide).
- The long wall: its picture is low, so the Raider north of it was never hidden and it does not give way; the
  two cells are the same but in the upright phone, where the window is narrow, the pillar's mark reaches under
  the wall and the WHOLE wall goes pale for one corner of a mark under it. FAULT, the plainest of the sheet.
- The same in all four windows; nothing clipped, no word cut.

### THE COST OF A PICTURE (MEASURED by measure.mjs, each window's cap row of bodies, solids at hashed places; FACTS.json)
| window | bodies | solids | draw calls R93 / gives | draw() ms R93 / gives | seen through |
| wide | 450 | 0 / 3 / 8 | 49 / 49 each | 2.26 / 2.03, 1.86 / 1.88, 2.04 / 2.00 | 0, 3, 8 |
| iPad | 300 | 0 / 3 / 8 | 49 / 49 each | 1.41 / 1.37, 1.45 / 1.52, 1.34 / 1.44 | 0, 3, 8 |
| upright phone | 220 | 0 / 3 / 8 | 49 / 49 each | 1.17 / 1.13, 1.12 / 1.24, 1.14 / 1.19 | 0, 2, 7 |
| sideways phone | 220 | 0 / 3 / 8 | 49 / 49 each | 1.20 / 1.11, 1.15 / 1.15, 1.14 / 1.25 | 0, 3, 8 |
No draw call more, no part more (the same parts, some at a lesser strength). draw() moves by at most 0.12 ms
and not one way: inside the spread of the five runs of each (FACTS.json, allDrawMs). A picture drawn and put
on the canvas, 380 to 545 ms in software, moves inside its spread too. UNKNOWN: a real GPU.
THE COST THAT IS NOT IN MILLISECONDS, and the one to judge: AT THE CAP NEARLY EVERY SOLID IS SEEN THROUGH (3
of 3 and 8 of 8, 7 of 8 in the upright phone), because in a crowd there is nearly always a body behind each.
So in the thick of a level the props stand pale most of the time, and they change at once as bodies pass.

### PICKS a judge may want turned (each one line to undo)
1. The share 0.40. A higher share keeps the solid readable and veils more of what is behind.
2. The whole picture goes pale for any part of a mark under it (the long wall above). The other reading, the
   solid thinned only where the mark lies, needs a cut picture (a mask), which the sink does not have: a NEED.
3. (b) counts a body by the middle of its picture. A crowd makes this nearly always true; the other reading
   (only where NO part of the body shows beside the solid) gives way far less often and is one line.
4. No fade.

### THE WHOLE RUN on a1ef8d8d (MEASURED, 1:38:38 PM to 2:13:14 PM MT by my clock, niced, in the main clone)
- `nice -n 15 npm test`: plan-values check and tsc passed; vitest 996 files, 995 passed, 1 failed; 14,809 tests:
  14,728 passed, 5 failed, 6 expected fail, 57 skipped, 13 todo; 2,066 s. THE RED: tests/bots/bar-view.test.ts,
  5 of 17, the one the lead named at 12:31 PM as not mine on a union with 0592589f; no other red.
- `nice -n 15 npm run build`: exit 0; dist/ 3,649 files, 112,764,615 B; 0 paths not relative; 0 outside
  addresses that could be loaded.
- Beside the run: this report's writing and one commit of seven pictures in the scratch tree, then nothing
  (light work, said plainly; no other run, no build, no browser).

### NOT DONE
- R116 (the walls' feet under the marks): the round after, by the floors' builder's `form` 'foot'.
- No still of a flier: land 1's pack was not asked for one; the order is kept by the test alone.
- A boss aloft says no pose today (the contract's builder's mail: src/sim/boss writes none): it is laid by
  its feet until it does. Not mine.
- The cap's stills were not looked at one by one (24 pictures, hashed in FACTS.json, not kept as files).
- The thawed item (the bodies' builder's row, the lead's mail of 1:35 PM): answered YES as written, at
  1:37 PM; built in a rev after this one.
- The flash made at the draw (the lead's order of 1:21 PM): after the landing mail, a proof first.

## The round after the larger trial: SCENE 46 to 54 on the trial's head, without SCENE 45 (written Dec 4, 1:02 PM MT by my clock)

ORDERED: the lead, 11:58 AM: merge the trial's head origin/trial/t39 0592589fb65cbc9928d859da74709862bbc6639e,
whole run alone on the union, ONE sha by 2:15 PM. The lead, 12:17 PM (BUILD-57, point 9): SCENE 45 does not
land with a mark's strip hidden behind a pillar; my line of 12:18 PM: SCENE 45 and R93 leave the round and come
with their sheet; the lead, 12:20 PM: taken, the hand-in is the branch on the trial's head with no commit of
SCENE 45.

THE SHA: e450684b667058aa9b5c0407e9120415d04b7f5e (agent/scene-round-b), read with `git rev-parse HEAD` and read back with `git ls-remote`.
Its base is 0592589f itself (`git merge-base` gives it); nine commits over it, each with the trailer, each
under src/scenes/level/ and tests/scenes/level/ alone (`git diff 0592589f --name-only`: 18 files, none
outside). MANIFEST not moved by me.

HOW IT WAS MADE, plainly. SCENE 46 to 53 were first built on agent/scene-enemy-hit, which stands on SCENE 45
(d17aa2c5). When SCENE 45 left the round I made scene-round-b from 0592589f and picked the eight commits over
(`git cherry-pick`), so the eight have new shas here and their first shas stay on agent/scene-enemy-hit,
unforced and unrebased. Two picks met SCENE 45's lines in model.ts and were joined by hand (SCENE 49: the
small method `solidItem` came over with it; SCENE 52: the lines of the standing solids left out). SCENE 54 was
built on scene-round-b itself. When SCENE 45 comes back it is merged over this and the same two places meet
again.

### What it holds, a line a thing (each red first; the red and the green MEASURED by `npx vitest run <file>`)
- SCENE 46, R109 (the lead, 11:51 AM): a hit whose `source` is the enemy lists no trace, jolts nothing and is
  credited to no slot; the flash and the spark stay. Its number is one word, `ENEMY_HIT_NUMBERED` of kinds.ts
  (false: none in any setting, the lead's pick until the manager's word). enemy-source-hit.test.ts: 3 failed,
  1 passed, then 4 passed.
- SCENE 47, R94: a kept shape's item says `keptUntil`, the last tick the scene lists it. kept-until.test.ts,
  1 test.
- SCENE 48, R105: the dead item of a body that showed `frozen` at its last living tick keeps FLAG.stunned.
  On a dead item the bit says the Freeze alone (a plain stun gives none). dead-frozen.test.ts: 1 failed, 1
  passed, then 2 passed. NOT SEEN: a Freeze laid on the very tick of the death (the scene looks at a body once
  a tick, after the events, and a dead body is not looked at).
- SCENE 49, R106 and the floors' builder's ask of 11:50 AM: the ground's item and a gate's item carry the
  state's own `field.bounds`, as a wall's item does under R80. ground-bounds.test.ts: 1 failed, 1 passed, then
  2 passed; wall-bounds.test.ts now lets the ground and a gate carry them.
- SCENE 50, the clipsMark row (the lead, 5:52 AM): a mark's picture is cut at the solids the contract's
  `clipsMark` names, so a gate cuts as the wall does; before, the picture read `class === 'wall'` by hand and
  showed a mark whole behind a gate where the rules cut it. wall-clip.test.ts: 2 failed, 22 passed, then 24.
- SCENE 51, BUILD-55's cap: a body begins a flash at most three times a second with Flashing on, once
  reduced, never off; the Smite has no case. The three is the plan's cell "avoid >3 flashes/s"
  (GAME-PLAN-settings.md l.353), read from the plan's table in the data; the one is `flash_vignette_pulse_max_per_s`.
  flash-cap.test.ts: 6 failed, 8 passed, then 14 passed; model.test.ts reads on's count.
- SCENE 52, R99 (the lead, 10:30 AM, "as picked"): a walled map's walls and gates are listed after everything
  painted on the floor (marks, ground shapes, a revive's floor paint, the safety's ring), under the loose
  things and every body; the walls first, then the gates. edge-order.test.ts: 2 failed, then 2 passed;
  map-walls.test.ts's order line turned with it.
- SCENE 53, R108: a line's splash at a death (the death's burst that says a mutation line) is listed on the
  floor, under every danger mark and every body; a burst that says no line stays over the bodies. The stain
  that stays is not this item: it is the line's own shape, kept by `keptUntil`. splash-order.test.ts: 1
  failed, then 1 passed.
- SCENE 54, R104's first half and BUILD-57 10 (e): the ice of a held body says `stateSince` (the first tick
  of the hold as the scene saw it) and `until` (Enemy.stunUntil), never status.frozenUntil; and the ice
  sorted with its body has its test (as built since R78: farther body, its ice, nearer body, its ice).
  ice-of-a-body.test.ts: 1 failed, 2 passed, then 3 passed; seam-18.test.ts and rider-rise-fall.test.ts let
  the ice say the two ticks.

### MEASURED on e450684b
- The quick list first: `nice -n 15 npx vitest run tests/scenes/level`: 73 of 73 files, 436 passed, 0 failed, ended 12:24 PM.
- THE WHOLE RUN, in the main clone on a node_modules of its own, niced: `nice -n 15 npm test`, begun 12:25:15 PM,
  ended 1:01:24 PM (vitest's own count 2,160.71 s). plan-values: equal. tsc: no line. vitest: 993 files, 992
  passed, 1 failed; 14,791 tests: 14,710 passed, 5 failed, 6 expected fail, 57 skipped, 13 todo.
- THE ONE RED FILE is tests/bots/bar-view.test.ts, 5 of its 17: the riders' test the lead named at 12:31 PM
  (mended on eeb09f67, which this branch does not hold, as ordered: the rev touches nothing of tests/bots). Not
  mine, not mended. Every other file green; no time-limit red, tests/world/kit/ui_kit.icon.test.ts green.
- WHAT RAN BESIDE IT, said plainly: no other run, build or picture work. Light work alone: `git fetch`, `git
  show` of BUILD-57 and addendum 025 from origin/main, `rg` and `sed` in game-plan/, and this report's text
  written to /tmp. By the lead's word of 8:13 AM that takes nothing from the run.
- `npm run build`, right after, alone: exit 0, ended 1:01:40 PM; dist/ holds 3,649 files, 112,760,801 B; paths
  not relative 0; outside addresses that could be loaded 0.
- `npx tsc --noEmit -p .` again after the run: 0 lines.

### PICKS: 114 of the scene's (`node tools/picks.mjs`, the lines of src/scenes/level and tests/scenes/level counted, work/PICKS.md put back). New in this rev, each in a comment with its line:
1. kinds.ts, `ENEMY_HIT_NUMBERED = false`: the lead's pick to the manager; one word switches it.
2. kinds.ts, `NO_BLOW_ANGLE`: the spark of an enemy's hit has no way of a blow (the event names no place the
   blast came from).
3. kinds.ts, hitFlashMostPerS: the count in a second is laid as an EVEN REST (a third of a second between
   two starts with Flashing on), as the one a second was laid before. Stricter than the ruling's letter: two
   hits nearer than a third of a second show one flash. The other reading (three starts at once, then none
   for the rest of the second) is one line of model.ts.
4. model.ts, R99: the edge lies under the gems, the gold, the pickups and the chests.
5. model.ts, R108: the splash lies under every danger mark, so no mark is veiled by it.

### NEEDS (no word in the contract or the data; not read by guessing)
- The data has no name for the plan's most flashes a second (GAME-PLAN-settings.md l.353, "avoid >3
  flashes/s"): the scene reads the plan's table cell by its words. A named number is the pipeline's.
- enemyHit names no place a blast came from: the spark of an enemy's hit carries no way.
- The data's `camera_shake_light_hit_min_L` and `max_L` are 0 today, so R109's test counts the jolts at the
  model's own door and not by a moved picture.
- src/contracts/world.ts: a doc line each for `bounds` on the ground's and a gate's item (today it says
  "Absent: on every other item"), for FLAG.stunned on a dead item (R105), for `stateSince` and `until` on the
  ice (R104; the contract's builder wrote the sentence on agent/contract-round 1973a66f, not on this head).

### TOLD TO OTHER PARTS (no class was added to a list another part's test reads; these are what each sees change)
- The floors' painter: `bounds` on the ground's and a gate's item; the walls and gates now come after the
  marks and the floor's paint in the list.
- The marks' painter: a mark with the key beside a gate now comes with cut pieces, as beside a wall.
- The bodies' builder: three flashes a second with Flashing on (its dev tool
  src/world/bodies/big/dev/window-moments.mjs l.146 calls `hitFlashMostPerS()` with no word and now gets on's
  count, a wait of a third of a second); FLAG.stunned on the dead item of a body that died in a Freeze; the
  ice's two ticks.
- The effects' painter: no trace for an enemy's hit; the splash under the marks; `keptUntil`.

### NOT DONE
- SCENE 45 (R93) and its sheet for BUILD-57, point 9 (a), (b), (c), with the three stills committed on a
  branch; 9 (e), the dead on their side of a solid and a flyer over every solid (the word on Enemy is asked of
  the contract's builder by a row).
- The thaw's own item (R104's second half; addendum 025, rule 9: with the painted ice, nothing waits).
- R98: what is left of it after BUILD-57 10 (e) is the cone's place alone: the breath's cone listed after the
  bodies (and so over their ice, which is sorted with them) and under the health marks, the knight and the
  shots; today a weapon's shape that is no ground shape is listed after the shots. Not built.
- R95 `paintCut` (the type is on agent/contract-round, not on this head); R107 the ring's gates (the floors'
  builder paints them by BUILD-57, question 1); R100; R88; the flash made from the key (the sheets' cut).
- The film of a pack at one flash a second and at three; the wall's built still with the interface on; the
  dead under ground with the bodies' builder; `BossFight.openIds`; O722, O865, O922, O959, O1082; the take's
  ring still; RIDER_FORM to `RiderItemForm`.
- No still was made for this rev: the nine things are words on the list and its order, and each has its test.
  What each LOOKS like (the walls over a mark's unclipped end, the splash under a mark, three flashes a second
  on a pack) is owed with the sheet and the film named above, and nothing here says it was looked at.

### QUESTIONS, each with my pick (the manager's seat has ended, 12:48 PM: they are the lead's)
1. R99 against BUILD-57, point 9 (a). With the walls and gates listed after the marks, a map's wall hides the
   part of a danger mark that laps onto the wall's body. A mark that carries the key is cut there by the rules
   and by its picture (SCENE 50), so nothing of it is hidden; a mark WITHOUT the key (an attack a wall does not
   stop) would have its end under the wall's picture. The plan: `An active mark always draws over terrain`
   (ENEMIES-behaviours.md l.25) and the same line has `Boundary walls and Sand Ridges still stop the attacks
   their own cards name`. MY PICK: R99 stands as ruled at 10:30 AM (the wall is the field's edge and no prop,
   no legal ground lies under its picture, and the grey pill of the safety ring at a wall is the fault R99
   ends); the unclipped mark's end at a wall is shown on SCENE 45's sheet as its fourth case. To turn it is one
   block of model.ts moved back before the marks (and edge-order.test.ts with it).
2. The flash's count laid as an even rest (pick 3 above), stricter than "at most three in any one second".
   MY PICK: the even rest, since a pack hit by one sweep then flashes as one beat and not as a stutter.
3. R109: ruled at 12:48 PM (no number in any setting; flash and spark stay). Nothing is open; the switch stays
   one word for Brandon's later word.

## The scene's final for the larger trial, the gates' landed main, and BUILD-56's lines (written Dec 4, 11:10 AM MT by my clock)

The lead's landing mail of 10:30 AM: main c4e49921194f085fe13acf34129f40f56903ac34 (the gates landed).

THE SHAS, each read with `git rev-parse HEAD` and read back from the remote with `git ls-remote`:
- 8184343588f38c05cb36b683ca6919a71248696f (agent/scene-burst-word): SCENE 43 and 44 (aec9c50d) merged with
  c4e49921. MEASURED alone: `npx tsc --noEmit -p .` 0 lines; `nice -n 15 npx vitest run tests/scenes/level`
  60 of 60 files, 385 passed, 0 failed (10:31:17 to 10:33:01 AM). PICKS 103.
- 343429a8717e96d6e0a2980af1fc53a673aad6aa (agent/scene-turn-hold): SCENE 33 to 41 (7b4d4479) merged with
  c4e49921. MEASURED alone: tsc 0; quick list 63 of 63 files, 401 passed, 0 failed (10:36:52 to 10:38:34 AM).
  PICKS 109.
- bf0afbc438cf3dd03fd9b9c5eaa72eb4e240b15d (agent/scene-t39-union): THE FINAL, a true merge of the two above
  (parents 343429a8 and 81843435), the trailer on it, no conflict (kinds.ts and model.ts joined by git).
  MEASURED alone: tsc 0; quick list 65 of 65 files, 407 passed, 0 failed (10:39:03 to 10:40:44 AM);
  `nice -n 15 npm test` exit 0: 893 of 893 files, 13,288 passed, 0 failed, 6 expected fail, 52 skipped,
  13 todo (10:41:49 to 11:08:27 AM, vitest's own 1,590.93 s; /tmp/wholeU.log); `npm run build` exit 0
  (0 paths not relative, 0 outside addresses; /tmp/buildU.log). Nothing ran beside the whole run. PICKS 110.
  The lead's word of 11:07 AM: this sha rides the trial.
- 03e0b2ea8fb1fae0fb3c60e3ac95c01ecf433f3f (agent/scene-solid-anchor): SCENE 45 (cdc9295f) merged with
  c4e49921, for the round after the trial. MEASURED alone: tsc 0; quick list 61 of 61 files, 391 passed
  (10:33:42 to 10:35:22 AM). PICKS 105. NOT DONE: no whole run on this merge, and it does not yet hold
  SCENE 33 to 41.

TWO FAULTS OF MINE, both said to the lead by mail:
- My 10:35 AM mail said SCENE 41's code was in main already. MEASURED afterwards
  (`git merge-base --is-ancestor <sha> origin/main`): main held SCENE 42 (7d720607) and nothing of SCENE 33
  to 41 (6ea7523e and 7b4d4479 are no ancestors of it), and SCENE 43 and 44 were built on the walls' landed
  main, so aec9c50d did not hold them either. Set right at 10:41 AM with the union above.
- agent/scene-t39 470feb3f4f373e5093c5e431b20d6faf0971867d is the union's tree (19bfcf20, the same tree as
  bf0afbc4) on a commit with one parent: I made a branch in the middle of the merge and git dropped the
  second parent. It stands on the remote, unforced, and is not to be taken.

STORED RIDES: the union moves none. STATED: the scene reads the state and writes none. MEASURED beside it:
tests/scenes/level/forms-held.test.ts plays the three rides of replays/ by their inputs, green in the whole
run. The replay tool itself was not run by me.

BUILD-56 AND THE THREE ASKS (the lead's mails of 11:07 and 11:09 AM). All STATED, read in the code; nothing
of this section is built. Each is a rev after the trial, red first, with SCENE 45 before them.
- THE THAW. The tick is told with no new word of the rules: 'frozen' in Enemy.shown at the last tick the
  model saw, gone at this one, on a body still listed. The item `status`/`frozen` carries no tick today
  (model.ts l.1480 to l.1485: place, radius, facing, flags). To build: `stateSince` (the first tick the
  scene saw 'frozen' on the body) and `until` (Enemy.stunUntil, the contract's own field; never
  status.frozenUntil, the weapons' bag) on that item, and one item more, `status`/`thaw`, from the thaw's
  tick. ASKED of the contract through the lead: a doc line of src/contracts/world.ts (l.199 to l.209) that
  names kind status for `stateSince` and `until`. PICK to come with the rev: how long `thaw` is listed is
  the painter's own length, read as a kept shape's is; a body that dies on the thaw's tick gets none.
  `thaw` is a look added to the list the bodies' tests read: told to the bodies' builder in that rev's mail.
- MARKS AND ICE. Nothing to build in the list: a mark's item is the same whether the pack is held, and the
  ice is one item a body at the body's place and radius (tests/scenes/level/status.test.ts l.76, l.104).
  NOT HELD by a test: that the mark is still seen between held bodies, which is the ice's painted width. A
  drawn test is owed (a mark between two bodies, free and held, the mark's pixels counted in the gap).
- THE BREATH. effect_in_mark_alpha is in the data (src/data/settings.json l.1562, 0.40), and
  shot_clear_radius_L (0.45): no new row. The order picked (R98): bodies, the breath's cone, the ice of
  every held body in the bodies' order, health marks, the knight, shots, the other weapons' shapes. Cost:
  a far held body's ice over a nearer body that overlaps it; the cone under the knight.
- THE RING'S GATES (BossFight.ring.gates, src/sim/contract/types.ts l.1279: dir, open): mine to list, with
  a stand-in and a look sheet. BOUNDS ON THE GROUND'S ITEM: mine. FLAG.stunned ON A DEAD ITEM: mine, as
  answered at 10:12 AM.

## Four lines asked, read only, nothing built (written Dec 4, 10:12 AM MT by my clock)

Asked by the lead at 9:28 and 9:38 AM (owed again at 9:56 AM, point 6), and the contract's word of 9:14 AM.
All four are STATED: read in the code, nothing run.
- A DEAD ITEM KEEPS FLAG.stunned WHEN THE BODY DIED INSIDE A FREEZE. The bit is free on a dead item: the model
  sets only the veteran's bit and the flash on one (model.ts, "The bodies that died"). The cost: one word kept
  for each living body each tick in the memory the dead are made from (bodies.ts, BodyMoments.tick, a loop
  that runs today), and one OR for each dead item of a picture; nothing more in a frame. Two things to settle
  in its row: on a LIVING item the bit says any stun (Enemy.stunUntil: a Freeze, a Breaker stunned at a wall,
  a lord's hold), so "inside a Freeze" is read from the rules' own word of what the body showed at its last
  living tick (Enemy.shown holds 'frozen'), and on a dead item the bit then means ice alone; and a body frozen
  and killed on one tick was never seen frozen by the scene, so it carries the bit only if the state still
  holds it, frozen, when the death's event comes. My pick: the bit by `shown` 'frozen' at the last tick the
  scene saw it alive.
- THE FROST BREATH'S CONE UNDER A HELD BODY'S ICE AND OVER THE BODIES (R98). It can: the ice is an item of its
  own (kind status, look 'frozen', R78), listed right after its body among the bodies; the cone is a weapon's
  shape, listed after the bodies, the knight and the shots. The way: every 'frozen' item of a picture is kept
  and laid after the weapons' shapes in place of right after its body. The cost in frame time: none found to
  expect (the same items; R93's measure found no draw call more from a pack laid among another). The cost in
  the ORDER: that ice then lies over every body in front of its own, over the knight where he stands south of
  a frozen body, over the shots, and over every other weapon's look, not the breath's alone. My pick: so
  built only if the ice may lie over the knight; else the ice over the breath's cone alone has no place in
  one list (it would want the cone's look laid in two parts, by the effects' painter).
- THE SAFETY RING AT A WALL (R99) AND THE GREY PILL. On the larger trial's tree the walls lie UNDER the floor's
  paint in my order: the map's walls are listed first after the ground, before the danger marks, the weapons'
  ground looks, the revive's floor ring and R85's ring (model.ts of 6ea7523e, l.1332). My pick of the two
  ways: THE WALL DRAWN OVER THE FLOOR'S PAINT (the map's walls and a gate in their line listed after the
  floor's paint, still under every body). One move in the list covers every floor paint at once (the ring, a
  pool, the glory, a mark's stair at a wall), needs no word in the contract and no painter to read a cut, and
  a wall is already drawn as deep as a window can show past its face (kinds.ts, mapWallDepths), so nothing
  beyond it is left bare. What it does not stop: the flecks, which are no floor paint; they rise in front of
  the north wall's face, which is where a fleck at the wall's foot is. The grey pill beyond the top wall in
  the knight's painter's stills (cb061f32, looked at by me in the wide one) is MY STAND-IN for the field's
  gate at the wall's middle: a solid of the class gate is drawn "as a Long solid is" (table.ts l.988), a grey
  capsule with its spine line, no painter being named for it.
- R94, `keptUntil` (the contract's mail of 9:14 AM, agent/contract-t39 028c227a): the sentence says my R91
  rightly (a mutation line's circle of one tick is listed on ticksOf(LIFE_S.burst) ticks in all: its own and
  the burst's life less one after it; model.ts, keptAfter). NOT FILLED: the field is not on main and my
  branch merges main only; red first when it lands.

## SCENE 45: R93, a standing solid is listed among the bodies by its ground anchor (written Dec 4, 10:11 AM MT by my clock)

ORDERED: the lead, 8:47 AM: "R93, from the floors' sheet O343: a standing solid is listed among the bodies by
its ground anchor (kit/02-SUBJECT.md l.82) in place of under every body (model.ts l.1211). Red first; as SCENE
45, for after the larger trial; say which stored rides and stills move, and what it costs per frame at each
window's cap."

Branch agent/scene-solid-anchor, rev cdc9295f43b58ae627bf3814eb14102a6f525d66, over SCENE 44 (aec9c50d551396a468bc9f645401590296821e35), which
holds main 5a9039bf100bd8ffb7dadcd70078bfbf69cc238c.

### What it holds
- `src/scenes/level/kinds.ts`: `STANDING_SOLIDS` (the classes that stand) and `solidAnchorY` (a solid's anchor).
- `src/scenes/level/model.ts`: a solid of those classes that no ring cleared is no longer listed with the
  ground's things; it is laid among the living bodies: right before the first body whose drawn y is its
  anchor's or more. So a body higher up the screen lies under it, a body lower down over it. Two solids by
  their anchors, then their ids. Nothing else of the list moved; no rule of the game is touched.
- `tests/scenes/level/solid-anchor.test.ts`, new, 6 tests, each with a time limit of its own (60,000 ms).
  RED FIRST, MEASURED (`npx vitest run tests/scenes/level/solid-anchor.test.ts`, the names in kinds.ts and the
  model as it was): 5 failed, 1 passed; with the model's change: 6 passed.
- Five older tests of mine pinned the old order (a solid under every mark and every body) and are moved to the
  new one: cleared-solids, model (the LAYER table), solids, weapon-shapes, wind-up. MEASURED before they were
  moved: 5 files failed of 60 (5 tests failed, 380 passed); after: 60 files, 385 passed.

### MEASURED
- tsc: `npx tsc --noEmit -p .`: 0 lines.
- The quick list alone: `npx vitest run tests/scenes/level`: 60 files, 385 passed, 0 failed.
- The other parts' tests that read the scene (22 files: `rg -l "scenes/level" tests`, mine left out; the
  floors' solids, courtyard and props among them): 22 files, 527 passed, 0 failed. No other part's test reads
  the order of a solid in the list; no list another part's test reads has a class more.
- The whole run in the main clone on that rev (`nice -n 15 npm test`, 9:44:35 to 10:10:57 AM): 884 files of 884
  passed; 13,221 tests passed, 0 failed, 6 expected fail, 52 skipped, 12 todo. No other run stood beside it;
  beside it I read files, looked at stills and wrote three small JPEGs (light work, said plainly).
- `npm run build` (10:10:57 to 10:11:08 AM): exit 0; paths in dist/index.html that are not relative: 0; outside
  addresses that could be loaded: 0.
- PICKS under src/scenes/level and tests/scenes/level: 104 (102 at SCENE 44: one mark gone, the flat solid's; three
  new marks that hold the seven readings below) (`node tools/picks.mjs`, counted, the file put back).

### WHICH STORED RIDES AND STILLS MOVE
- RIDES: none. MEASURED by the whole run above: every stored replay's checkpoints are as they were (the
  replay tests pass); STATED why: two files of the scene changed and no file of the rules.
- A PICTURE'S HASH HELD BY A TEST: none moved (MEASURED: the whole run has no failure).
- STORED STILLS (the painters' proofs under assets-src/*/proof, 359 pictures by `git ls-files`, made by their owners
  through the scene): none is made again by a test. STATED, not measured picture by picture: a still moves
  when it is made again if a living body, a danger mark, a gem, a coin, a pickup, a chest, a breakable prop, a
  ground look of a weapon, a dead body or an elite going off lies within a standing solid's picture. The
  floors' sheet O343 is the one that shows the fault itself and is the one to make again.
- MY OWN DEV STILLS (out/work/scene, git ignores them): the demo's four solids stand at the picture's sides
  with no body behind them; UNKNOWN whether one of them moves, none was made again but the ones below.

### WHAT IT COSTS A PICTURE, AT EACH WINDOW'S CAP
MEASURED on a scratch tree at this rev with a dev door laid by a script and never committed
(out/work/scene/r93/apply-r93-door.py, r93-measure.mjs; FACTS.json beside them). One page shows the same
state in both orders (the door empties and fills STANDING_SOLIDS). The crowd is the cap row's (dev.ts, load
'cap': 450 bodies in the wide window, 300 on the iPad, 220 on each phone; the settings cap_event_<row>), the
game's packs entered (shared and land 1, no fault), the solids painted by the floors' painter. Three counts
of solids at hashed places of the view: 0; 3 (the open field's prop_density_per_100L2 times the view, 2.27,
rounded up); 8 (courtyard_pillar_count, more than a window shows of a courtyard at once).
Chromium 159 headless, drawn in software (SwiftShader), so the times are this machine's and not a phone's.

| window (row, bodies) | solids | draw calls before / R93 | parts before / R93 | draw() alone, ms, before / R93 | drawn and put on the canvas, ms, before / R93 |
|---|---|---|---|---|---|
| wide 1920x1080 (computer, 450) | 0 | 49 / 49 | 3548 / 3548 | 1.850 / 1.808 | 407.7 / 410.3 |
| | 3 | 49 / 49 | 3554 / 3554 | 1.960 / 1.967 | 393.1 / 399.8 |
| | 8 | 49 / 49 | 3564 / 3564 | 1.897 / 1.910 | 414.5 / 392.5 |
| iPad 2048x1536 (ipad, 300) | 0 | 49 / 49 | 2638 / 2638 | 1.299 / 1.423 | 522.0 / 522.6 |
| | 3 | 49 / 49 | 2644 / 2644 | 1.308 / 1.311 | 518.9 / 520.2 |
| | 8 | 49 / 49 | 2654 / 2654 | 1.381 / 1.290 | 545.1 / 536.6 |
| upright phone 1179x2556 (phone, 220) | 0 | 49 / 49 | 2187 / 2187 | 1.091 / 1.206 | 464.1 / 458.5 |
| | 3 | 49 / 49 | 2193 / 2193 | 1.128 / 1.133 | 463.8 / 457.0 |
| | 8 | 49 / 49 | 2203 / 2203 | 1.091 / 1.110 | 459.7 / 474.4 |
| sideways phone 2556x1179 (phone, 220) | 0 | 49 / 49 | 2194 / 2194 | 1.200 / 1.039 | 464.7 / 470.6 |
| | 3 | 49 / 49 | 2200 / 2200 | 1.143 / 1.070 | 454.2 / 459.3 |
| | 8 | 49 / 49 | 2210 / 2210 | 1.165 / 1.119 | 464.1 / 486.7 |

Each time is the middle of 5 (200 calls of draw(); 20 pictures drawn and put on the canvas), the cost of a
call into the page taken out. WHAT IT SAYS: the draw calls and the indices drawn are the same number before
and after in all 12 rows (the engine's batch holds the solids' pack beside the bodies'); the two rows with 0
solids differ by as much as the rows with 8 (0.12 ms of draw() on the iPad with no solid at all), so the
order's cost is under what this measure can tell apart: no cost found. The model's own work more: one sort of
the solids in view (3 to 8 things) and one compare a body. FAULTS OF THE MEASURE: I read files beside part of
it (rg, git show: light, said plainly); the hashed places lay solids over bodies as the rules never would; one
404 of the dev page in the wide window's first load, which resource UNKNOWN (no pack reported a fault).

### THE STILLS (out/work/scene/r93/, looked at by me)
The show: one solid of each class in a row, a body right north and right south of each as near as the rules
let it stand, a danger mark (a tell, a circle) whose middle lies north of the pillar; the demo's ring wall is
in the picture too. Made in the four windows in both orders; sheet.py PROVES each pair differs before it makes
a sheet. MEASURED: wide 9,055 pixels differ, iPad 13,615, upright phone 15,701, sideways phone 13,187, all of
them inside the sheet's crop; the lists differ as ordered (before: solid 1 to 4, the hazard, the bodies;
R93: the hazard, the four bodies north, solid 1 to 4, the four bodies south, the rider).
- `Dusk Knight - R93 a standing solid among the bodies, before over after, wide - 1920x984.jpg` and `...
  phoneUpright - 1179x1168.jpg`. WHAT I SEE. Before: the Boar Raider north of the standing stone is drawn on
  the stone's face, and the Hound north of the pillar stands on the pillar's top; the danger mark's wash lies
  over the pillar and tints it. R93: the stone hides that Raider WHOLE (a body of 0.2 L right behind a Small
  solid is not seen at all); the pillar hides the Hound but for its back and tail over the pillar's top; the
  pillar is drawn clean over the mark and hides the mark's wash behind it (a strip as wide as the pillar, from
  its foot to its top); the long wall's east end, washed by the mark before, is clean. The Medium ruin and the
  Long wall are low: the bodies north of them are clear of their pictures and nothing changes there. The
  bodies south of each solid are whole in both orders.
- `Dusk Knight - R93 the knight right north of a pillar stays over it, wide at 200 percent - 1040x840.jpg`:
  R93's order, the knight as near north of the pillar as the rules let him. WHAT I SEE: his mount's legs and
  belly are drawn over the pillar's top; he reads as riding on the pillar. This is as before R93 and is the
  question below.
- A solid's contact shadow is laid by the floors' painter in the solid's own item, so it now lies over the
  feet of a body right north of it (STATED from src/world/floors/solids.ts l.94; not seen in the stills at 100
  percent).

The three JPEGs by sha256 (taken from the files in their place): wide sheet 91e2a28dbf238c4135aa520ebebe7274b7440eb6e13b1a66963fb3c21a75344b
(718,780 B); upright phone sheet 99834291768fe7510ec6c4c971e569c8c8b13b97fcf280af881b76d56e0bb392 (527,391 B);
the knight c1c00c6585584fb8d546942a7557680489859c0f2043d683a784679ad9e400e3 (231,156 B). None is committed.

### PICKS (each in a comment with its line; all in kinds.ts or model.ts)
1. Every class of a solid prop stands (small, medium, long, pillar); the ruling says "a standing solid" and
   names no class. To undo for a class: drop it from STANDING_SOLIDS.
2. The anchor is the middle of the shape as the rules hold it (the floors' painter lays the picture "with its
   ground pivot on the place the rules hold"). One number a solid: a long wall that runs askew is sorted by
   its middle, so a body north of its lower end can be drawn over it. An order by where the body stands along
   the wall can run in a circle between three things and is not built.
3. At one height with a body the solid lies under it.
4. A solid lies under every body that winds up or strikes, wherever it stands (such a body is laid over the
   pack so that its warning is seen, an older PICK; a warning behind a pillar warns nobody).
5. The dead and the elites going off stay under every living body and so under every standing solid: a body
   that dies south of a pillar's picture is drawn under the pillar for its death.
6. A solid a lord's ring cleared, the map's walls and a gate stay where they lay, under every mark.
7. The knight, the health marks, the shots, the weapons' looks over the bodies and the numbers stay over
   every solid.

### NEEDS (no word in the contract; not read by guessing)
- A FLYER. The plan lets flyers pass over every interior prop (BALANCE-feel.md l.332) and the contract's
  Enemy holds no word for one (src/sim/contract/solids.ts l.10 says so). So a flyer is sorted by its place as
  the rest are: flying over a pillar it is drawn behind it while north of the anchor and before it south of
  it. Needed to mend: a word on Enemy that it flies; then a flyer is laid over every solid.

### QUESTIONS, each with my pick
1. The knight north of a pillar is drawn over its top (the still). My pick: KEEP for this rev (the plan keeps
   him over every body; R93 names the bodies). The other reading, the knight sorted by his anchor as the
   bodies are, hides him behind a pillar and is one line; it wants a word.
2. A standing solid now hides the part of a danger mark behind its picture (before, a mark lay over every
   solid: BALANCE-feel.md l.326, a solid never blocks "danger marks", which is a rule of what stops and not
   of what is seen). My pick: KEEP; what is hidden is the strip behind the picture, where a body is hidden
   too. If the mark must be read through a solid: the solid's picture dimmed inside a mark, which is R88's
   means and belongs to that rev.
3. A small body right behind a Small solid is hidden whole. My pick: KEEP (it is what the order means); the
   health mark of a hurt body still lies over the solid.

### NOT DONE
- No still from a ride of the real rules (the show is a made state on the dev page); no still of a flyer, of
  a death behind a solid, of the stand-in solids (no painter); land 1's pictures alone.
- The cost on a real graphics card: not measured (software drawing).

## The 60 ticks before the Smite at 14274 on the upright phone's judged ride: measured, no rev (written Dec 4, 9:02 AM MT by my clock)

ASKED: the lead, 8:55 AM: "guarded or not, and whether an unguarded hit began a flash on that body in ticks
14214 to 14273", on the ride the effects' painter's script plays (agent/world-effects 514ef647,
assets-src/fx-rings/smite_settings_windows_proof.py l.54: judged/la1-1-none-seed-20261202-phone-upright.json,
tick 14274).

HOW: a scratch tree at 514ef647; a dev door `flashRide` laid by out/work/scene/flash/apply-flash-door.py (never
committed, taken off after): the file is played from its start on the real rules, a SceneModel is ticked with
every step's events as the app ticks it, every enemyHit event of the window is kept as it came, and at every
tick the ids of the bodies whose item carries FLAG.flash in the scene's list. `node
out/work/scene/flash/flash-ride.mjs --replay judged/la1-1-none-seed-20261202-phone-upright.json --from 14100
--to 14290 --hit 14274`, exit 0. The ride is the file's: 37 of 37 checkpoints made to tick 14290 have the
file's tick, cause and hash (the file holds 120; its buildCommit is bc913752).

MEASURED: the body is id 419, enemy_la1_boar_raider, form elite. The Smite at 14274 (weapon censer, amount
4.48) is NOT guarded. An unguarded hit DID begin a flash on it at 14267, seven ticks before: the rest of 60
ticks (PICK hitFlashMostPerS) left the Smite's flash out. Every hit on it from 14207 to 14274, all unguarded:

    tick    weapon      amount   Smite   began a flash
    14207   greatsword  12       no      yes (flag at 14207, 14208, 14209)
    14222   greatsword  0.12     no      no
    14226   censer      4.48     yes     no
    14237   greatsword  0.12     no      no
    14252   greatsword  0.12     no      no
    14267   greatsword  0.12     no      yes (flag at 14267, 14268, 14269)
    14274   censer      4.48     yes     no

So 14274 is not the first Smite on him in that stretch (14226 began none either), and the flash he got at
14267 was spent on a hit of 0.12. MY PICK, sent on by the lead, not built before a word: a Smite's hit begins a
flash whatever the rest; the rest stays for every other hit. NOT DONE: no still (the door reads the list and
draws nothing); the other windows' rides.

## Addendum 019's field stills in the repo, the Cross Swoop's second lane, SCENE 43 and 44, the Smite's flash (written Dec 4, 8:59 AM MT by my clock)

### (1) Addendum 019's three sheets and their scripts, committed at the lead's word of 8:55 AM (no rev, no whole run)

WHERE: work/reports/scene_builder/019/ (PICK of place: the lead's word was "under your work folder on your
branch"; the folder beside this file is the reading easiest to undo). The three sheets, PNG, bytes as mailed at
8:54 AM (sha256 from the files in their place):
 - sheet i   da4d3be00e5a50034d9654d4ddc41d59e23e844860142e1d740e0bfb6f9090f1  960,373 B  1920x1722
 - sheet ii  66d566e89b0244b7cadc1a13e7901658a866d0ceb9843890651381a3c43e3fde  613,371 B  1920x1148
 - sheet iii ab24345b0460d669ba4168e028e38f84657975fb5898c9e3ec51fc8022966a85  816,167 B  1920x1557
and 019-field.mjs (the ride and the stills), apply-dev-door.py (lays the dev door on a scratch tree, never
committed into src/), sheet.py (proves each pair differs, then writes the sheet), FACTS-asbuilt.json,
FACTS-rule.json, PAIRS.json, RING-ROWS.json. The single stills (16 marked, 16 bare) stay in out/work/scene/019/
on the build machine: they are not in the repo. The scripts read tools/lib.mjs by a path from out/work/scene/019/
and are kept here as they ran: to run them again, copy the folder to out/work/scene/019/ of a scratch tree.

HOW: AS BUILT is main cdde0066; UNDER THE RULE is trial/tw bc913752 (read only, never merged). Each tree plays
the capture's stored replays through a dev door on the scene's dev page; every checkpoint of each file is the
file's own (MEASURED by the door: createSim is given the file's buildCommit; without it 0 checkpoints matched,
a fault of my first door, mended before any still).

MEASURED (python3 sheet.py, exit 0; PAIRS.json): 8 pairs of 8 differ between the two trees, bare still against
bare still, pixel by pixel: (i) LOWER 586,528, MIDDLE 439,204, UPPER 613,063 of 2,073,600; (ii) MIDDLE 655,516,
UPPER 652,245 of 2,073,600; (iii) LOWER 117,364, MIDDLE 232,550, UPPER 263,199 of 1,862,400.
MEASURED (FACTS-*.json): (i) as built the view's middle runs 7.288 L up and down over the ride, under the rule
0.738 L. (ii) as built, UPPER, at a map wall the knight's top stands 82.8 px above the top strip's line; under
the rule 0.0 px. (iii) at 1920x970 as built the zoom is locked at 1.2384 and the knight's top stands 39.2 px
above the line; under the rule the zoom is 1.25 and the view runs 0.520 L.

FAULTS OF THE SHEETS, said in the mail too: (i) and (ii) are two different rides (the trees' rules differ, so
the stored inputs lead to different places): the pair shows the camera, not one moment twice. In (ii) the
rule's ride has no map wall in view, so its 0.0 px is not a wall's case. In (iii) the LOWER still is shaken by
6.7 px. The top strip's line is drawn from the state (hudTop x zoom: 267.0 px at wide, 186.4 px at 1920x970),
not from a drawn interface: the dev page draws none.

### (2) The Cross Swoop's second lane (the preview that turns live) on the upright phone: a measure, no rev

ASKED: the lead, 7:47 and 8:47 AM: "Ride that one lane on the upright phone on the same scratch ... with the
same pairs; a line and a still, no rev unless it fails." It does not fail.

HOW: the same door as the Moth's lane below, on a scratch tree at SCENE 44 (aec9c50d), with two more words:
the attack's name and "previews count". `node out/work/scene/moth/moth-lane.mjs --windows phoneUpright
--attack "Cross Swoop" --which 1 --preview`: real rules, LA7.7, seed 1, the dev rider, the contract's test
switch keptAlive ON, the upright phone (1179x2556, 3 px a point, 96.44 px a L), stand-in bodies. The lane is the
second boxed lane of the attack "Cross Swoop" in the ride: hazard 193, mark kind `stampede`, 10.7651 L long,
1.8 L wide; mark.from 13644 with mark.preview true, tellAt 13769 (preview false from here), liveAt 13853,
endAt 13918. The Moth of LA7.7 on seed 1 is the form that has the Cross Swoop (MEASURED: it came).

MEASURED, the list, all 273 ticks (LOG-LA7.7-seed1-CrossSwoop-lane1-standin-phoneUpright.json):
 - the preview, 124 ticks (13645 to 13768): the item is listed whole (0 to 10.7651 L) in 124 of 124.
 - the warning, 84 ticks (13769 to 13852): whole in 84 of 84. No tick of the 273 without an item: the lane does
   not blink where the preview turns to the warning or the warning to the strike.
 - the strike, 65 ticks (13853 to 13917): the far end is the lane's far end in 65 of 65; the near end is the
   back of the hurt shape in 65 of 65 and never moves back (whole in the first 10, where the hurt shape's back
   still lies before the lane's start). At 13853: 0 to 10.765. At 13885: 3.665 to 10.765 (his middle at
   4.565). At 13917: 8.965 to 10.765.

MEASURED, the drawn picture (FACTS-LA7.7-seed1-CrossSwoop-lane1-standin.json; each still twice in one state,
with the lane's hazard and with it dropped; the script fails on a pair that does not differ: 4 pairs of 4
differ; 0 page errors, 0 outside requests):

    still (tick)              cut at    ahead of the cut, differing   behind the cut, differing
    preview middle (13706)    0         172,617 of 180,227            none behind
    warning middle (13811)    0         177,536 of 180,227            none behind
    strike, first (13853)     0         146,933 of 180,228            none behind
    dive middle (13885)       3.665 L   91,755 of 118,863             18 of 61,366

WHAT I SEE in the four stills (looked at each): preview middle: the second lane lies pale and dull across the
ring from lower left to upper right while the first lane, orange, is still live with the Moth on it at the
left edge; the two cross near the knight. Warning middle: the second lane is orange, the Moth sits on it drawn
see-through, the lane showing through him. Strike, first tick: the lane whole and orange, the Moth at its
upper end. Dive middle: orange from the Moth to the lower end, plain grass behind him, the cut a straight edge
across the lane just behind his body. FAULTS AND LIMITS: stand-in bodies only (no painted twin was run for
this lane); one window, as asked; keptAlive ON; the dev page draws no interface, so nothing here says what the
top strip covers on the phone; a thin orange line runs from the Moth toward the knight in the dive's still, not
of the lane (UNKNOWN which item draws it; 991 differing pixels lie off the lane in that pair, 6,873 at the
strike's first tick, which I did not trace).

### (3) SCENE 43 (c924c086), TAKEN 8:13 AM, and SCENE 44 (aec9c50d), received 8:47 AM in SCENE 43's place in the larger trial

SCENE 43, agent/scene-burst-word c924c086af681c5d4a28e9501518cc7e2a1a0058 (code 4aae5bb7, then main 5a9039bf
merged, the merge carrying the trailer): model.ts `lineAbout` sets a burst's `state` to the mutation line's id
where the rules' shape is a line's (PICK, listed); tests/scenes/level/burst-line.test.ts. MEASURED red first 2
failed, 2 passed; after 4 passed. Whole run on 4aae5bb7, 7:42:17 to 8:09:20 AM: 882 of 882 files, 13,213
passed, 0 failed, 6 expected fail, 52 skipped, 12 todo; build exit 0.

SCENE 44 (R91), agent/scene-burst-word aec9c50d551396a468bc9f645401590296821e35: a mutation line's circle of
one tick is listed for LIFE_S.burst (18 ticks) where it was SHAPE_KEPT_S (6 after its own, 7 in all): model.ts
`keptAfter` and `isLineFlash` (a circle whose `until` is its `stateSince`, of a mutation line); kinds.ts, one
doc line; tests/scenes/level/line-stain.test.ts (2 tests, a named limit of 60,000 ms). MEASURED red first 1
failed, 1 passed; after 2 passed; quick list 59 files, 379 passed; tsc 0 lines; whole run ALONE 8:17:59 to
8:44:48 AM: 883 of 883 files, 13,215 passed, 0 failed, 6 expected fail, 52 skipped, 12 todo; build exit 0;
PICKS 102, 0 new.

READERS OF THE KEPT SHAPE (STATED, read in the code, not measured by a ride): the one-tick circles of lines are
in src/sim/weapons/mutation.ts: the steel pulse (l.316), the storm's sparks (l.403), the holy glory (l.522, a
ground look), the blight's puff (l.549) and its spread (l.560).
 - the capped ground layer: the holy glory is a ground look, so it now stands in the ground layer 18 ticks
   where it stood 7; the cap's order is not changed.
 - inMark: reads hazards and warnings, not kept shapes: not changed.
 - the film's ticks: the painters' own life for these flashes is ticksOf(w_lance_hit_s) = 8 ticks; the scene
   listed 7 before, so the pulse, the sparks and the puff now show their 8th tick; a stored film that shows one
   of these flashes moves by that tick. I ran no film against it: UNKNOWN which stored ones show one.
 - `endAt` on a kept shape is the last tick of the RULES' list (src/contracts/world.ts l.231 to 232), which for
   these is stateSince; the ticks the scene lists run from stateSince to stateSince + ticksOf(LIFE_S.burst) - 1.
   A painter cannot read the scene's last tick from the item today: the need is R94 (a field of its own, laid on
   kept shapes alone, once the contract names it).
A FAULT I FOUND AND DID NOT MEND (told in the hand-in): at a gate the burst runs by the gate's ticks (stoodFor)
and the kept shape by the rules' clock, so over a gate the two can part by the gate's length.

MY SLIPS in this round's mails, set right here: one stamp ("8:20") was written without reading the clock; one
("8:46") was a minute ahead of the clock; and I wrote "MEASURED by reading" of the list above, which is STATED.

### (4) The Smite's white flash on the upright phone's elite at tick 14274 (answered 8:55 AM, by reading)

STATED: the scene leaves a hit's flash out in two cases: the PICK hitFlashMostPerS (one flash a second on one
body; a flash lasts HitFlash_s, 3 ticks; model.ts l.669), and a guarded hit (ENEMIES-behaviours.md l.163);
and where flashing is Off. UNKNOWN at the time of the answer which of them held at 14274: the lead asked at
8:55 AM for the 60 ticks before it to be measured on the stored ride: NOT DONE in this section.

## The Moth's lane on a real ride of LA7.7: a measure and a still, no rev (written Dec 4, 7:44 AM MT by my clock)

ASKED: BUILD-47 point 3 and BUILD-49 point 2: "what is drawn of the marked lane while he flies it, tick by tick
from the warning to the strike's end, on level 7 of land 7"; "on the tick the strike goes live and at the middle
of the dive, is the lane ahead of him drawn whole, and does what lies behind him fade".

HOW: the scene's dev page on a scratch tree (main 878347f4 with SCENE 43's 4aae5bb7; a dev door `mothRide` laid
by out/work/scene/moth/apply-moth-door.py, never committed), run by out/work/scene/moth/moth-lane.mjs. The run
is of the real rules (createSim with the registry's modules) on LA7.7, seed 1, the wide window, ridden by the
dev rider (dev/ride.ts), with the contract's test switch keptAlive ON (src/sim/contract/types.ts,
RunStart.keptAlive: a hit lands and is counted, the knight's health never falls under 1): a new save's knight
would not live to the Moth at 3:30. The scene is ticked with every step's events, as the app ticks it; a second
SceneModel is ticked beside it and its list read at every tick for the lane's item. The lane is the first
hazard of the boss with a printed footprint of a kind the scene clears behind its body (footprint.ts,
CUT_BEHIND), no preview.

WHAT CAME: the Dread Death's-Head Moth (enemy_la7_deaths_head_moth, form boss), attack Swoop, hazard 134, mark
kind `stampede`, a box 10.5616 L long and 1.8 L wide (ring wall to ring wall), `mark.from` 12993, liveAt 13077,
endAt 13141 (last tick with the hazard 13140); the hurt shape is a capsule that travels.

MEASURED, the list, all 148 ticks (LOG-LA7.7-seed1-lane0-standin-wide.json; the painted run's rows are the
same, bit for bit):
 - the warning, 84 ticks: the lane's item is listed whole (0 to 10.5616 L) in 84 of 84; no tick without an item.
 - the strike, 64 ticks: the item's far end is the lane's far end in 64 of 64; its near end is the back of the
   hurt shape (which lies 0.9 L behind the Moth's middle; his radius is 0.6, so the cut never crosses him) in
   64 of 64, and never moves back. At 13077: 0 to 10.562. At 13109: 3.646 to 10.562 (his middle at 4.546). At
   13140: 8.762 to 10.562.

MEASURED, the drawn picture (FACTS-*.json; each still is taken twice in one state, with the lane's hazard and
with it taken off by dev.ts dropHazard, and the two PNGs are compared pixel by pixel; the script fails on a pair
that does not differ: 6 pairs of 6 differ). The lane's rectangle on the canvas is 80,118 pixels at 64.92 px a L.

    still                    cut at    ahead of the cut, differing   behind the cut, differing
    stand-in, tell middle    0         79,899 of 80,118              none behind
    stand-in, live first     0         63,784 of 80,118              none behind
    stand-in, dive middle    3.646 L   40,218 of 52,462              0 of 27,656
    painted,  tell middle    0         79,186 of 80,118              none behind
    painted,  live first     0         68,410 of 80,118              none behind
    painted,  dive middle    3.646 L   40,599 of 52,462              3,327 of 27,656 (from 3.192 L on)

   The pixels ahead that do not differ are the Moth's own disc over the lane (seen in the difference picture I
   made of the stand-in pairs: the rectangle whole, a round hole with spikes where he is); in the warning he is
   drawn over it see-through (the painted tell-middle still: a dim disc on the lane, the lane half filled from
   its start), so the pixels under him differ there. The painted mark's pixels behind the cut all lie within 0.454 L of it: the painter's
   outset (mark_paint_outset_L, 0.47).

SO: ahead of him the lane is drawn whole on the tick the strike goes live and at the middle of the dive. Behind
him it does not fade: it is not drawn from the tick he has passed, at once (game-plan/ENEMIES-animation.md
l.113: "the lane behind it is cleared"; the lead's rulings of Dec 3, 7:21 AM and 8:14 AM MT). Nothing was
mended. A fade over time behind him would be a new thing: my pick is to leave it cleared.

THE STILLS (out/work/scene/moth/stills/, 12 files; the one mailed: moth-LA7.7-seed1-lane0-painted-wide-
dive-middle-with.png, sha256 ec181db1254f635f2aabc3c5c119dae914bfa7ba20088e005a5951d695cbc6de, 185,240 B). I
looked at three: the stand-in mid-dive (an orange rectangle with square ends from the Moth's back to the right
wall, the ring's band purple, nothing behind him), the painted live-first (a crimson lane with a pale pink edge
and round corners from the left wall to the right, the Moth at its left end) and the painted mid-dive (the
same lane with a dark edge, from just behind him to the right wall). FAULTS SEEN: the Moth is the stand-in
disc with purple spikes and a white pointer (public/assets holds the packs common and la1 only, so
enterWorld gave land false, no fault); the painted lane's far round end lies over the ring's wall band and a
little outside it; the paint begins under his body, 0.45 L behind the hurt shape's back; the knight is painted
and clear of the lane.

NOT DONE: the Cross Swoop's second lane (a preview, filled after the first dive) was not ridden; one seed and
one window only.

## SCENE 42, a gate's stand-in told from the wall it stands in (written Dec 4, 7:44 AM MT by my clock)

THE REV: agent/scene-gate 7d7206074208e04d3ee73c037eaecd23831205b8: the code at
332504dbd0890b3b83a545ab2f1919e2a0852c48 over origin/trial/tw bc913752c035a9fe2df326e28c20f86b9ac1672b, and
the merge of main 878347f4bb55fb5a94ddf38b8c92cb2437a6e703 at the tip. TAKEN by the lead for the gates' trial
(his mail of 7:38 AM). It is NOT on agent/scene-32. It does not move src/data/MANIFEST.json.

ORDERED: the lead, Dec 4, 6:17 AM, 6:26 AM and 6:31 AM MT: "a GATE's stand-in is told from the wall it stands
in, so that the eye sees where a Plunderer leaves ... the plainest form that reads at 100 percent in the five
windows, your pick, said as a PICK, red first, one still".

WHAT IT HOLDS:
 - src/scenes/level/table.ts, gateOpening(), called at the end of solid() for the look `gate`: over the wall's
   own stand-in parts, which stay first and unchanged (the frame), one dark box on the solid's middle, along
   the wall min(gateWidthL(), the solid's whole length) and across the solid's own depth, and GATE.bars pale
   boxes of GATE.barShare of their pitch across that depth. A cleared gate sinks as the wall does, with no
   opening. A round gate (no spine) takes the x axis as its way.
 - src/scenes/level/kinds.ts, gateWidthL(): the plan's escape_gate_width_L.
 - src/scenes/level/standin-style.ts: GATE (bars 5, barShare 0.4: the stand-in's own style, no number of the
   game) and the colours gateOpening and gateBar. standins.ts and STAND-INS.md: the row's text.
 - tests/scenes/level/map-gate.test.ts, 6 tests (its own limit 60,000 ms); tests/scenes/level/wall-clip.test.ts:
   the line that said a gate has the same parts as the wall now says the wall's parts first and more after.
 - ONE PICK: table.ts, gateOpening (game-plan/BALANCE-feel.md l.307 names no look of a gate). To undo: drop the
   call in solid().
 - No word of the gates' contract was needed: the item's look `gate` is the solid's class, as before.

MEASURED:
 - Red first: `npx vitest run tests/scenes/level/map-gate.test.ts` before the drawing: 5 failed, 1 passed (the
   one that reads the style's names). After, with map-walls and standins: 3 files, 21 passed.
 - A FIRST WHOLE RUN, THROWN AWAY, my fault: on 0b0bd747, niced, alone, 6:39:32 to 7:05:26 AM MT: exit 1; 881
   of 882 files passed; 13,214 passed, 1 failed: tests/scenes/level/wall-clip.test.ts, my own line that still
   said "a gate is drawn as the wall". I had not run the quick list before it. Mended in 332504db (test only).
 - Quick list on 332504db: `npx vitest run tests/scenes/level` 58 files, 379 passed; tsc 0 lines.
 - THE WHOLE RUN on 332504db, niced, alone, 7:07:48 to 7:33:35 AM MT: `nice -n 15 npm test` exit 0; 882 of 882
   files; 13,215 passed, 0 failed, 6 expected fail, 52 skipped, 12 todo; tsc 0 inside it. `npm run build` exit
   0 at 7:33:46. Beside it: reading files and git objects, one git fetch, writing two scratch scripts under
   out/work/ and laying a dev door in the scratch tree's dev.ts; no vitest, no build, no browser.
 - On 7d720607 (main merged), alone: tsc 0 lines; `npx vitest run tests/scenes/level` 58 files, 379 passed.
 - PICKS of src|tests/scenes/level by tools/picks.mjs on this tree: 102 (the file put back), 1 of them new.
STATED: the diff from trial/tw to main 878347f4 touches no file of src/ or tests/ (git diff --stat: records,
the stored and judged rides, config/showcase.json, kit's text). It moves no stored ride: it draws, and reads
nothing the rules read. The 73 test files that read main's new rides were NOT run by me on 7d720607.

THE STILLS (out/work/scene/gate/stills/, FACTS-gate.json and FACTS-beside.json; made by
out/work/scene/gate/gate-still.mjs on a scratch union: trial/tw + A's contract-gate ec907f99 + the t39 rev
6ea7523e + B's gates c0737387 + this rev's drawing at 0b0bd747, with a dev door `gateRide` laid, never
committed). Real rules, LA1.6 (a Walled Courtyard), seed 1, the knight steered at the south wall until he
stands still; the field's twin, no HUD; no shake, no outside request, no page error.
    gate-wide-LA1.6-south.png             e6460461c1fd05108590bfe6f27c968fb1888b9d851f8a3ae1fa48c93e7adc97  102,783 B  (tick 1091, at the gate)
    gate-phoneUpright-LA1.6-south.png     5f237f8f7c539590446bf69e20b26e4cd2f0b2e250333757b23d624a1f810211  139,242 B  (tick 1091, at the gate)
    beside-wide-LA1.6-south.png           e5b50b8611b539068f57ecdc0a3dc8299a527b595a5c97fb54ab3e221a08d430  101,424 B  (tick 1161, 3 L beside it; mailed)
    beside-phoneUpright-LA1.6-south.png   f749cbf0a3688831ae941a319e09bb6377c97192696e2fb8e1143cadd155d820  144,284 B  (tick 1161, 3 L beside it; mailed)
WHAT I SAW in all four: along the window's bottom the flat grey-beige wall slab with its dark line at the
grass; in it a pill with a dark outline and round ends (the gate's solid drawn as the wall's capsule) and in
the pill's middle a black opening with five pale upright bars. It reads as a barred opening and is unlike the
slab at 100 percent on wide (80 px a L) and on the upright phone (96.4 px a L). FAULTS: the frame is a pill
lying on the slab, not masonry; on wide the window's bottom edge cuts the opening (about 1 L of its 1.5 L
depth shows); with the knight at the gate his body and his swing's pale arc cover part of the bars; the bars
are stripes, no painted gate. The lead looked at the two mailed and asked no mend (7:38 AM).
NOT DONE: stills in the other two windows (ipad, phoneSideways).

## SCENE 41, the enemy's turn hold read from the data (written Dec 4, 6:29 AM MT by my clock)

THE REV: agent/scene-turn-hold 7b4d4479feb3acbd5d0ea83d614e091f210297e0. It is NOT on agent/scene-32 and not
part of the t39 rev (6ea7523e). It stands over the data's DV35, 37eecbdbc187af960e3f4ea46a03d6daebf39702
(origin/agent/data-views), merged at dd170dd9b, so it MOVES src/data/MANIFEST.json through DV35 and through
nothing of mine; and over main 94be93b7326f39246fff706fff778b841a15136f, merged at the tip.

WHAT IT HOLDS (commit 54acf1cea06d598ee2df417f67b1f2710ea0b746, the lead's order O918):
 - src/scenes/level/bodies.ts: enemyTurnHoldS() returns pickNumber('enemy_turn_hold_s'), the data's row; the
   scene's own constant ENEMY_TURN_HOLD_S is gone. No number of it is typed in src/scenes any more.
 - tests/scenes/level/seam-bodies.test.ts: the expected hold is read from the data by the same name.

MEASURED:
 - Red first, on the merge of DV35 before the line: `npx vitest run tests/scenes/level/seam-bodies.test.ts`,
   1 failed, 10 passed. After: seam-bodies, flip-none and seam-rider together, 28 passed, 0 failed.
 - Whole run on 7b4d4479, niced, alone on the machine from 6:03:14 AM to 6:28:29 AM MT (`nice -n 15 npm test`):
   870 files of 870 passed; 12,891 tests passed, 0 failed, 6 expected fail, 52 skipped, 9 todo; tsc 0 lines
   (inside npm test); exit 0. Beside it I only read files and git objects and sent mail: no vitest, no build,
   no browser, no worktree made.
 - `npm run build` after it, alone: exit 0 at 6:28:41 AM MT.
 - PICKS of src/scenes/level and tests/scenes/level by tools/picks.mjs: 108 (the file put back, not committed).
STATED: no stored ride moves (the rev changes where a number of the picture is read from, not a rule); the
whole run's stored rides are green, which is the measure of it.
NOT DONE: nothing of this rev. The turn hold's row is a PICK of the data (pickNumber), not of the scene.

## R88 before any build: how, memory, cost; and the Moth's lane (written Dec 4, 5:56 AM MT by my clock)

NOTHING OF THIS IS ON A BRANCH. The numbers are from a trial of the method in a scratch (/tmp/r88-wt, at
0eea9c62, never committed, never pushed), measured through the scene's own dev page by a script of the scratch
(out/work/scene/r88/measure.mjs). No rev is handed in here.

HOW (my pick): the dim is laid by the picture's stencil, with no layer of its own. Before the first listed part
of a picture the scene writes one bit of the stencil (colour off) wherever a danger mark is painted and within
shot_clear_radius_L of a drawn missile; each run of listed parts is then laid twice, once where the bit is not
set at full strength and once where it is set at effect_in_mark_alpha. The order of the picture and the
blending of each part stay as they are; two marks that lie over each other dim once; the mark is never touched.
The wash gate's count keeps the low seven bits. Why not the lead's guess (the listed looks into one layer, the
marks cut out of it, the layer laid): the listed looks stand at two places of the order (the ground looks under
the bodies, the weapon shapes over them), so it takes a texture of the window for each (2 x 12.05 MB at
1179x2556) and loses the parts' own blending against what lies between them.

WHERE THE BIT IS SET, three ways, MEASURED against R87's answer (inPaintedMark, asked for every pixel of the
upright phone's window, 3,013,524 px, 24 marks at the cap; a flat listed part laid over all as the probe):
 (a) the marks' painter's own WASH parts, laid again into the stencil: 76,011 px that R87 answers inside are
     not dimmed (14.6% of 519,964), 0 the other way. CAUSE, MEASURED: the wash stops inside the mark's edge
     band; with the edge's parts added the difference goes (b).
 (b) ALL of the marks' painter's parts (wash and edge), laid again into the stencil: 527 px R87-only, 16 px
     stencil-only (0.10% of the marks' area, at the rims). The bit is then the mark as painted, by the painter's
     own function called again; no shape of it is copied. MY PICK.
 (c) the scene's own grown shape, a part a mark (in-mark.ts's shapes): NOT BUILT, not measured; fewest parts.

MEMORY, MEASURED (the stores asked of the graphics card, read at the calls): with the dim on, ONE store more: a
depth-and-stencil buffer of the ground looks' own texture, 512x512 on the bed (1,048,576 B at 4 B a pixel); at
most the window's, 1179x2556 (12,054,096 B), where ground looks span it. The window's own picture asks nothing
new (its stencil is there for the wash gate). A first try grew the ground looks' texture to the window (a
texture and a buffer of 1179x2556 each); cured by leaving the stencil's parts out of the layer's bounds.

COST, MEASURED on the bed (dev page, the cap row of the phone: the crowd at cap_event_phone with 24 hazards;
1179x2556; packs entered; the weapon shapes of the ride LA1.1 seed 20261202 at tick 5,210, all taken as listed;
draw and render, median of 3, each run ALONE but where said; THE BED DRAWS IN SOFTWARE (SwiftShader), so the
milliseconds are a software rasteriser's and only the share and the counts carry):
 - 4 weapon shapes (the ride's own), (a): 464.7 -> 500.3 ms a picture (+35.6, +7.7%); parts 2,352 -> 2,551.
 - 4 weapon shapes, (b): 466.5 -> 526.8 ms (+60.3, +12.9%); parts 2,352 -> 3,871.
 - 72 weapon shapes (the ride's, 18 times; the plan's estimate is 71 weapon bodies, BALANCE-weapons.md
   l.1205), (a): 564.3 -> 687.8 ms (+123.5, +21.9%); parts 2,505 -> 2,857; pictures 1,754 -> 1,916.
 - 72 weapon shapes, (b): 570.3 -> 737.9 ms (+167.6, +29.4%); this one run was made while I edited files and
   searched beside it (no test, no build), so it is the weakest of the four.
 - thrown away: the first run of (b) at 4 shapes (512.2 -> 605.9 ms), made while I checked out a worktree.
 - draw calls of one picture (counted at the card's door, the same on any machine): 61 -> 71 at 4 shapes,
   197 -> 343 at 72, the same for (a) and (b); indices at 4 shapes 68,298 -> 76,704 (a), -> 185,712 (b).
 - the scene's own draw() without the render: 1.27 -> 1.41 ms (a), 1.29 -> 1.62 ms (b), at 4 shapes.
 - the picture itself, dim on against off, the ride's 4 shapes: (a) 4,807 px differ, (b) 5,528 px differ, all
   inside marks as R87 answers, 0 outside; the greatest step 49 of 255. LOOKED AT (out/work/scene/r88/
   crop-cover.png and probe-crop-all.png): the censer's smoke inside the marks is fainter with the dim on, the
   marks are as they were, nothing else moved; the probe's dimmed places are the marks' own round shapes, whole
   to their dark rims.
NOT MEASURED: a real graphics card (none on this machine); the cross-fade's ghost layer; a part of the kit laid
under a Pixi mask at the same time (the trial skips the check the wash gate makes); (c).
THE COST IS NOT SMALL IN SOFTWARE and UNKNOWN on a card. What it is made of: the listed pictures laid twice
(any way of R88 pays that: +9 pictures at 4 shapes, +162 at 72) and the marks laid twice more into the stencil
((b): +1,339 parts a target over (a)). My pick stays (b), with (c) as the cheaper way if the lead rules the
cost too high: (c) costs a second description of the marks' shapes, which (b) does not.

THE WORD: `dimInMark`. The contract has no place for it today: a painter is a bare function (src/contracts/
world.ts l.421, A's) and the register takes kind, look, form and painter (src/world/index.ts l.41). My pick: an
optional word on the painter itself (`WorldPainter & { dimInMark?: true }`, one line of A's at l.421), read by
the scene where it asks lookFor; a stand-in is never listed. Until the line is there the scene reads the word
through a cast and the build holds no list of weapons of its own.

THE MOTH'S LANE (the lead's question of 5:24 AM, O1066; STATED from the code, not ridden on LA7.7): YES, the
lane's mark stays drawn in its live look while he flies it, cleared behind him, until the hazard is spent or
gone. The scene draws what the state's hazard carries: the Swoop's hazard carries a printed footprint
(Hazard.mark, src/sim/boss/skylord.ts, laneMark: the whole lane's box, kind `stampede`, from the tell's first
tick; its comment l.415 to l.421: "It stands whole through the strike, while the hazard's shape is the leading
part that hurts and travels"). src/scenes/level/model.ts, hazard() (l.1776 to l.1800 at 6ea7523e), draws the
printed lane, and while the hazard is live, no preview, and of a kind of footprint.ts l.38 (`lane`, `stampede`)
cuts it behind the hurt shape, or behind the owner's body where that is farther on. THE PLAN'S LINE:
game-plan/ENEMIES-animation.md l.113, "A travelling body keeps its speed ... the lane behind it is cleared";
and the lead's rulings of Dec 3, 7:21 AM and 8:14 AM MT. A live hazard that carried no `mark` would be drawn
as its hurt shape alone (the 0.9 L sweep where he is).

## SCENE 39 (R85), SCENE 40 (R87) and their whole run (written Dec 4, 5:17 AM MT by my clock)

THE TWO REVS, each over the t39 candidate 59d588e7f7697ee6839e883f8090eee17d34c042 (so each sha carries SCENE 33
to 38 too): SCENE 39 (R85) 3f56efe8a55c3f7341399ec03d1ec128cf2edee6; SCENE 40 (R87)
6ea7523e2243c78e4008d4cd04db649aae3a7fad, over SCENE 39. The commit over them holds this file alone.

MEASURED, THE WHOLE RUN ON 6ea7523e (my clone, real node_modules, started 4:52:09 AM MT, ended by 5:15 AM, ALONE:
I waited on it and ran nothing beside it; two mails were written meanwhile): `nice -n 15 npm test >
/tmp/whole40.log`, exit 0: plan-values check passed, tsc 0, vitest 870 files passed of 870; 12,888 passed,
0 failed, 6 expected fail, 52 skipped, 9 todo (12,955); 1,399.93 s. `nice -n 15 npm run build` after it, alone:
exit 0 (dist/ 3,493 files, 100,187,504 B; 0 paths not relative; 0 outside addresses that could be loaded).
tests/world/kit/ui_kit.icon.test.ts did not red in it.
WHICH MAIN: the union is with main 20f1bbd537436b05142e0382ac900c2ad0f3337e. Main has since gone to
ad9e467ebd81f05cdcab41c0110fb45e270e72f2; MEASURED `git diff --name-only 20f1bbd5 origin/main`: 12 files, all
under kit/ and work/ (0 outside them); MEASURED by search: no test opens one of the twelve (tests/sim/contract/
steps.test.ts opens work/PHASE-1-MAP.md, which did not move). I did not merge it and did not run again: the
handed sha is the one the run was made on. NOT MEASURED: a whole run on the union with ad9e467e.

PICKS, MEASURED (`node tools/picks.mjs`, the scene's rows of work/PICKS.md counted, the file put back): 108
(105 before), each by its line at 6ea7523e: src/scenes/level/model.ts l.1329 (the ring's place among the floor
paint), src/scenes/level/table.ts l.1252 (the ring's form is no case of the stand-ins), src/scenes/level/
in-mark.ts l.149 (the paint beside a cut sector's sides).
TAKEN (the lead, 5:21 AM MT): 6ea7523e for t39 in 99baba95's place; no second whole run for the twelve files;
R85 rides t39 only if the knight's rev and A's contract-knight are handed in before its list closes (the lead
says by 7:30 AM); if not, on his word, one rev of SCENE 33 to 38 and R87 without R85. Nothing prepared for
that case.

### SCENE 39, R85: the ring of the knight's safety is an item of its own (3f56efe8a55c3f7341399ec03d1ec128cf2edee6)

THE ORDER: kit/REQUESTS.md R85 (the lead, 3:45 AM): the knight's item is drawn once, over the bodies; the ring
of his safety after a revive is an item of kind `rider` of its own, listed with the floor paint, under every
body. The contract's word (A, R86): `RiderItemForm = '' | 'safetyRing'`, on agent/contract-knight
bc45d6bae098f685f77fccaa7fefab58ec541be4, not on main yet.
WHAT IT HOLDS:
- kinds.ts: `RIDER_FORM = { own: '', safetyRing: 'safetyRing' }` and `isKnight(it)` (kind rider and not the
  ring's form). STAND-IN: the two words are typed in kinds.ts until `RiderItemForm` is on main; then RIDER_FORM
  is held to it by type.
- model.ts: `riderWord(state)`, one judge for both items ('down' when the run ended by his death, else 'risen'
  while rider.reviveSafetyUntil is not 0). The ring's item is made right after the floor paint (reviveFloor) and
  before the loose things, only while that word is 'risen'; it carries the knight's x, y, size, size2, facing,
  flags, state, stateSince and until. PICK: its place inside the floor paint (right over the revive's paint).
- table.ts: the scene's own stand-in table lays nothing for the ring's form (the painter draws it); casesOf
  ('rider') stays the knight's one case. PICK: the form is no case of the stand-ins, because it holds no
  stand-in id (adding it broke seam.test.ts "keeps standIns() true").
- 22 readers in 14 test files find the knight by `isKnight` and no longer by `kind === 'rider'` alone
  (flashing.test.ts l.115 and seam-rider.test.ts l.182 left as they were on purpose: they want every rider item).
- NEW tests/scenes/level/safety-ring.test.ts (6 tests, RING_TEST_MS 60,000, read from no clock).
MEASURED red first: safety-ring.test.ts 5 failed, 1 passed before the model's lines; after them the scene's
folder, tests/no-clock.test.ts, tests/world/rider and tests/world/effects: 85 files of 85, 693 passed, 0 failed
(out/work/scene/limits/level7.json); tsc 0.
WHAT IT NEEDS TO BE DRAWN RIGHT: the knight's painter's rev (agent/world-rider-21
dc25f500b29a5b366632e050e0d05ccae521fb93, STATED by its mail of 5:06 AM: the ring's form painted apart, the
knight once; LOOKED AT by it on a union with 3f56efe8). WITHOUT that rev the knight's painter, which answers
any form of kind rider, draws the knight a second time under the bodies while he is risen. NOT MEASURED by me:
no still of the two revs together.
A LIST ANOTHER PART READS: none new. tests/world/rider has five readers of `kind === 'rider'`: told to the
knight's painter (mail of 4:47 AM); it takes the ring by its own constant.

### SCENE 40, R87: inMark answers by the mark as painted (6ea7523e2243c78e4008d4cd04db649aae3a7fad)

THE ORDER: kit/REQUESTS.md R87 (the lead, 4:18 AM): for a danger mark, the card's shape grown outward by
mark_paint_outset_L on every side, a true offset with round corners (game-plan/BALANCE-feel.md l.189); the
missile's half (shot_clear_radius_L) as it was.
WHAT IT HOLDS: in-mark.ts `markOutsetL()` (settingNumber('mark_paint_outset_L')) and `inPaintedMark(it, x, y,
outset?)`: the distance from the point to the card's shape is at most the outset. Circle, ring, sector and
capsule by the card; a square-ended lane where the marks' painter draws one (FUNCTIONS CALLED, not copied:
`squareEnded` of src/world/marks/paint and `paintNumbers().squareLanes` of src/world/marks/numbers); the
rectangle is the row's own when size2 is over 0, else the one that holds the capsule; a hole (R81) is shrunk by
the outset; a cut mark (`inCutGrown`): a piece that reaches the card's rim reaches the painted rim. `inMark`
answers by it. `inHazardItem` is as it was (the rules' own touch, not the paint).
PICK (in-mark.ts l.149): the paint beside a cut sector's two sides is not counted (the plan says the paint is
clipped after it is grown and names no way). STATED: the marks' painter does not read `cut` today.
NOT CALLED: the marks' painter has no function that answers "is this point in the paint"; it strokes a path.
The outset is read from the setting both sides read. NEED, if the two are to be one: such a function of the
marks' painter (src/world/marks), which is not mine.
MEASURED red first: tests/scenes/level/in-mark.test.ts 2 failed before; 8 passed after. The judge in the test
is the rules' `shapeTouchesRider(paintedShape, p, p, outset)`. Then the scene's folder, no-clock, world/rider,
world/effects, world/marks and tests/sim/integration/box-readers.test.ts: 95 files of 95, 1,072 passed, 0
failed (out/work/scene/limits/level8.json); tsc 0.
SENT: the sha to the effects' painter (4:52 AM), for effect_in_mark_alpha.

### NOT DONE (in the lead's order)
- R88 (a listed weapon's pictures at effect_in_mark_alpha, to the pixel): the line to the lead comes first (how,
  the memory, the frame's cost MEASURED on my bed); nothing built.
- The enemy's turn hold over DV35 37eecbdbc187af960e3f4ea46a03d6daebf39702 (O918).
- Addendum 019's field stills (O1038): waits on the capture's replay files and steps.
- The gate's trial items (wall-clip.ts l.95, its two test lines); BossFight.openIds; O722; O865; O922; O959.

### ANSWERED: the effects' painter's question of 5:11 AM
Its stills of replays/la1-1-none-seed-0.json differ between its a843c543 and the same with 99baba95 in 0 to
840 px near the knight's feet. STATED from the code (not measured on its stills): SCENE 35 ae70074c alone; a
take's rings are listed right before the knight where they were over him (the lead's ruling of 2:15 AM).

## SCENE 37 (R84), SCENE 38 (R81), the merge of the landed main and the whole run for t39 (written Dec 4, 4:37 AM MT by my clock)

THE CANDIDATE FOR T39: agent/scene-32 59d588e7f7697ee6839e883f8090eee17d34c042, the merge of main
20f1bbd537436b05142e0382ac900c2ad0f3337e (t38 landed) over 7d8ee32b448771568ff470b161916bf6929bc28a. It holds
SCENE 33 b896f0be (the limits' audit), SCENE 34 66b5868a (the readers of HazardShape), SCENE 35 ae70074c (the
take's rings; the going in cuedBodies), SCENE 36 a12e5224 (R80), SCENE 37 5f7a0ae9 (R84), SCENE 38 7d8ee32b
(R81). The commit over it holds this file alone.

MEASURED, THE WHOLE RUN ON THAT UNION (59d588e7, my clone, real node_modules, started 4:13 AM MT, ALONE: I
waited on it and ran nothing beside it): `nice -n 15 npm test > /tmp/whole39.log`, exit 0: plan-values check
passed, tsc 0, vitest 869 files passed of 869; 12,879 passed, 0 failed, 6 expected fail, 52 skipped, 9 todo
(12,946); 1,383.55 s. `nice -n 15 npm run build` after it, alone: exit 0 (0 paths not relative, 0 outside
addresses that could be loaded). `npx tsc --noEmit -p .` on 59d588e7 before the run: 0 lines (the two lines
of src/world/bodies/plan.ts are gone with t38).
THROWN AWAY: a whole run on a scratch f9f0fee9 (7d8ee32b + trial/t38), started 3:55 AM, stopped by me at 4:11 AM
at the lead's landing mail ("a whole run on a union with THIS main"): it was not on this main. No count of it
is claimed.
THE EARLIER RUNS (below) stand as what they were: on trial/t38, not on this main.

### SCENE 37, R84: the blight's shape is a ground look (5f7a0ae9d629a6d6999a3a8e4cd2892342bb54a3)

THE ORDER: the lead, 3:40 AM: "mutation_blight is listed with the ground looks in src/scenes/level/kinds.ts ...
Red first, for t39". The mapper's O1011.
WHAT IT HOLDS: kinds.ts GROUND_SHAPE_LOOKS = mutation_fire, censer, mutation_holy, mutation_blight. Every
reader goes by that list (isGroundShape): the blight's puff is now in the ground's one capped layer, under
the bodies and the knight. No other line of the scene moved.
MEASURED red first: tests/scenes/level/weapon-shapes.test.ts 1 failed of 7 before the word; after it the six
ground tests (weapon-shapes, ground-layer, ground-cap, wash, revive-floor, land-ground): 6 files, 38 passed.
A LIST ANOTHER PART READS: src/world/effects/dev/dev.ts reads GROUND_SHAPE_LOOKS: told to the effects' painter
(mail of 3:54 AM, the sha named).
NOT MEASURED: no opacity on a picture; the effects' painter's sheet is the judge.

### SCENE 38, R81: a hazard's and a warning's item carries its hole (7d8ee32b448771568ff470b161916bf6929bc28a)

THE ORDER: the lead, 3:17 AM: "an optional `hole` on the hazard's WorldItem ... you fill it in model.ts
hazard() and your stand-in reads it". The contract's word: agent/contract-t39
4f8615a48c922dfab581414a71c8341a964db621 (WorldItem.hole on the kinds hazard and warning).
WHAT IT HOLDS: kinds.ts DrawItem.hole (the same seven fields, said as the contract says them) and its reset in
blankItem; model.ts holeOf(shape: HazardShape): undefined on a whole shape, else laneOf(shape.hole): x, y and
x2, y2 the two ends, size the half width, size2 the half length, angle the way; a hole with no length is its
middle with 0, 0, 0. It takes HazardShape, so it compiles before Hazard.shape flips and after. The item's own
places stay the whole mark's. table.ts holeEdge: the stand-in lines the hole's four sides thin and pale
(COLOUR.warning's line, never the danger's colour: LA7-gloaming-glade.md l.53) over the mark.
MEASURED red first: tests/scenes/level/holed.test.ts with the field declared and not filled: 3 failed, 2
passed; filled: 5 passed. The scene's folder and no-clock on 7d8ee32b: 62 files, 388 passed, 0 failed
(out/work/scene/limits/level5.json). Over the contract's word, on a scratch never pushed (c39ede7a =
trial/t38 + 7d8ee32b + 4f8615a4, no conflict): tsc 0 lines; holed, wall-bounds, seam-18 and the contract's
world-hole and world-bounds tests: 5 files, 22 passed.
PICK (1, table.ts l.527): the stand-in still FILLS the hole and only lines it; its parts are whole shapes laid
over each other and none cuts another. The marks' painter is the one that leaves it unfilled.
STATED: no rule lays a holed shape today, so no item of a real run carries a hole yet; the tests make the
hazard by hand, with every number read from the data.
Mailed 3:54 AM: the contract's agent and the marks' painter (the fill's sha and how the hole is said).

### R80, the three revs of one trial

Mine a12e52240cdb5b4da10940160fdec7b78c7a4ba2 (in 59d588e7); the contract's 63d9779693a8615d922f3cb40a664cc123063307
(under 4f8615a4 and 30e4cfbf on agent/contract-t39); the floors' reading at agent/world-floors
7e6651b837f918056efa2fa5f08722007b1b3e6f (STATED by its mail of 3:23 AM; not run by me).

### R85 (the safety ring's item), R86, R87 and the enemy's turn: NOT DONE, in this order

- R85: my line to the lead (3:47 AM): a second item of kind rider breaks no reader of src/; it breaks 25
  lines in 16 of my test files (20 that find the first item of kind rider, 3 that take the first body, 2
  counts) and one stand-in row; all go through one named helper in the rev. The contract's word is R86:
  agent/contract-knight bc45d6bae098f685f77fccaa7fefab58ec541be4 (RiderItemForm). Rides the knight's trial.
- R87 (the lead, 4:18 AM): inMark answers by the mark as painted (grown by mark_paint_outset_L); a rev of its
  own, red first, its sha to the effects' painter and the lead.
- The enemy's turn hold (O918): bodies.ts l.79, l.186, model.ts l.429, dev/dev.ts l.270, l.305, l.333 move to
  pickNumber('enemy_turn_hold_s') once DV35 (37eecbdbc187af960e3f4ea46a03d6daebf39702) is on main: a rev that
  reads the pick is red alone before it.
- Addendum 019's stills (B, 3:54 AM): the capture makes the app's stills with the bar, the film and the clip;
  I make the field's twin at the same steps from its replay file (agreed 3:58 AM). Not started.
- Still owed from before: a still of the take's ring; the gate's rev (wall-clip.ts l.95); BossFight.openIds
  once it is filled; O722, O865, O922, O959.

PICKS: 105 lines of work/PICKS.md name a file of src/scenes/level or tests/scenes/level (MEASURED:
`node tools/picks.mjs`, then `rg -c`, the file put back); it was 104 at SCENE 36: the one more is the hole's.

A CORRECTION to my answer to the bodies' builder (earlier this night): zoom 1.00 on the sideways phone is
95.54 px a L; tick 24,738 lies in neither span I named; the table holds no 96.4.

## SCENE 36 (R80: a map's wall carries the legal ground) and the whole run that replaces the one below (written Dec 4, 3:23 AM MT by my clock)

THE ORDER. The lead's mail of 2:56 AM: "R80 ... on the MAP_WALL item a field bounds = the state's own
field.bounds (the legal ground's four edges in L: x0, y0, x1, y1; null where the way is open), read and not
kept, as lordRing is on the ground's item. The contract agent writes the field in src/contracts/world.ts, YOU
fill it in mapWalls, the painter reads it; t39 behind the walls' trial, red first; the three revs ride ONE
trial and each names the other two shas."

REV: a12e52240cdb5b4da10940160fdec7b78c7a4ba2 on agent/scene-32, its parent the report's commit 8835b48a on
ae70074c. Files: src/scenes/level/kinds.ts (DrawItem.bounds: Bounds | undefined, the contract's own Bounds),
src/scenes/level/model.ts (mapWall sets it to the state's own object; item() clears it on every item used
again), tests/scenes/level/wall-bounds.test.ts (new, 2 tests, limit BOUNDS_TEST_MS 60,000).
THE OTHER TWO: the contract's word, agent/contract-t39 63d9779693a8615d922f3cb40a664cc123063307 (A's mail of
3:05 AM). The painter's reading: no sha mailed to me yet (asked of the floors' builder at 2:58 AM). UNKNOWN.

WHAT IT HOLDS. Every item of kind solid with the look 'wall' that the scene lays from state.field.bounds
carries `bounds`, the rules' own object; undefined on every other item, and on a wall drawn as a solid in a
state with no bounds. No PICK: the ruling says the object and the place. My test reads the scene's own item
(DrawItem), so that the rev compiles alone on main; the seam is the contract's rev.
MEASURED red first: wall-bounds.test.ts with the field declared and not filled, 2 failed of 2; filled, 2 passed.
MEASURED on a12e5224: `nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts --reporter=json`:
62 files, 386 passed, 0 failed, 0 skipped (out/work/scene/limits/level4.json).
MEASURED over the contract's word, on a scratch never pushed (d435da5fd83ad292784725f21dc3f4ab6937fbd9 =
trial/t38 aeaaa6a4 + a12e5224 + 63d97796, no conflict): `npx tsc --noEmit -p .` 0 lines; wall-bounds,
map-walls, seam-18, seam-bodies and the contract's tests/sim/contract/world-bounds.test.ts: 5 files, 32 passed.

THE WHOLE RUN FOR T39, on the tip (it replaces the run on ae70074c's scratch named in the section below).
SCRATCH, never pushed: fd4b09b1899b1124235da93bcec429cb61ed29f6 = a12e5224 merged with origin/trial/t38
aeaaa6a4cc4fa9bafb5ac09426ac0d6d249e050d, no conflict.
MEASURED, `nice -n 15 npm test`, started 2:59 AM, 1,386.62 s: plan-values check passed, tsc 0, vitest 869 files
passed of 869; 12,877 tests passed, 0 failed, 6 expected fail, 52 skipped, 9 todo (12,944).
ALONE: nothing ran beside it on my machine; I only waited on it (mails came in and were read, none answered
and no file read until it ended).
MEASURED, `nice -n 15 npm run build` on the same scratch, after it, alone: exit 0; 0 paths not relative, 0
outside addresses that could be loaded.

RULED SINCE THE SECTION BELOW (the lead, 3:17 AM): R81, a word for a hole: an optional `hole` on the hazard's
WorldItem, the contract agent writes it and mails me the sha, I fill it in hazard() and my stand-in reads it;
until then my pick stands (the hole filled). "The riders' view rule" asks nothing of the scene.

DATA (the pipeline's mail of 3:08 AM): pickNumber('enemy_turn_hold_s') is pushed at agent/data-views
d46837949f78e3ea29f49d76feab498d1962c31e, not landed. STATED. My reader (bodies.ts, ENEMY_TURN_HOLD_S) is NOT
moved: a rev of mine that reads the pick is red alone on a main that does not hold it, and my branch merges
main only. QUESTION for the lead in the hand-in mail; my pick: I move it in the rev after the data lands on main.

PICKS: 104 (unchanged by SCENE 36).

NOT DONE: as the section below, less its QUESTION (answered) and with R81's fill added (waits on the contract's sha).

## SCENE 34 and SCENE 35 (the holed shapes; the two rings; a going named in cuedBodies) and the whole run for t39 (written Dec 4, 2:54 AM MT by my clock)

THE ORDERS. The contract's mail of 1:55 AM (THE FLIP of Hazard.shape to HazardShape: mend my readers on my own
branch for t39, mail the lead the sha and the probe's count; "WHO TESTS THE HOLE: YOU, as the painter"). The
lead's mail of 2:15 AM (1: the chest's ring alone lives longer, the number mine, "39 if you see no harm"; 2: the
rings gem and pickup are listed under the knight and over the enemies, red first; the other rings stay). The
lead's YES of 12:30 AM on my ask (e): "the coming's rule mirrored for a going (the scene names goings in
cuedBodies, the app lays no square while it does); red first" (the map's O921).
Files touched: src/scenes/level/ (model.ts, kinds.ts, footprint.ts, dev/ride.ts), tests/scenes/level/ and this
report. src/data/MANIFEST.json is not moved. Nothing of src/sim/contract or src/contracts is changed.

REVS on agent/scene-32, each on the one before: b896f0be39c7230a6a6a5467c95fa433e0a1c237 (SCENE 33, the limit
audit, the section below), 66b5868ac9712fda14c961e91aef5f0596e9ef99 (SCENE 34),
ae70074c780618505488c71a0b662b52fe2f2e09 (SCENE 35). The tip is not yet merged with a landed main: t38 has
not landed as I write, and by the wait rule the hand-in is made on the landing mail.

### SCENE 34: a hazard's shape with a hole (66b5868a)

WHAT IT HOLDS. Every reader of a hazard's shape in the scene takes HazardShape and says by name that it fills
the hole (wholeOf), as the contract's table asks:
- dev/ride.ts shapeCentre; footprint.ts laneOf and keptLane (pattern A: the helper opens with wholeOf);
- model.ts hazard(): the item is laid from wholeOf(h.shape), and clipOf reads clipCentre(wholeOf(h.shape));
  isShot: a holed shape is no missile;
- tests/scenes/level/wall-clip.test.ts inShape (the contract's row "shapeTouchesRider, B widens it").
- tests/scenes/level/holed.test.ts, new, 3 tests, limit HOLED_TEST_MS 60,000.
MEASURED red first: holed.test.ts before the mend, 2 failed of 3; after, 3 passed.
MEASURED, THE PROBE (in a scratch worktree on 66b5868a, never committed, reverted by `git checkout
src/sim/contract`): `shape: AnyShape;` flipped to `shape: HazardShape;` in interface Hazard (types.ts) and in
interface LaidShape (modules.ts, with its import); `npx tsc --noEmit -p . | rg "src/scenes|tests/scenes"`:
0 lines. (599 `error TS` lines stood in other folders, none mine.)
PICK (1, model.ts hazard()): the hole is FILLED in the picture. NEED, one line for the lead: DrawItem
(src/contracts/world.ts) has no word for a hole, so a holed mark is painted whole and the strip behind the
stone is painted as danger; wrong toward danger only (it warns of ground that is safe, never the other way).
My pick: an optional `hole` box on the hazard's item, read by the marks' painter and by my stand-in. Until
then the painter's test the contract asks of me ("a holed mark is drawn with its hole") is NOT DONE.

### SCENE 35 (ae70074c)

1. THE RINGS OF A TAKE. kinds.ts RINGS_OF_A_TAKE = ['gem', 'pickup'], a list of looks and no number. model.ts
   list(): a ring of one of these looks is listed right before the rider's item, after every enemy, its status
   marks, its swing and its health mark; it is left out of the marks' pass, so it is listed once. The rings
   heal, level, chest and revive stay over him as listed; the revive's floor paint stays under every body.
   To undo: isTakeRing gives false.
2. THE CHEST'S RING. It lives LIFE_S.burst + LIFE_S.ring (standin-style.ts: 0.3 s and 0.35 s, 18 + 21 = 39
   ticks at the rules' 60 steps a second). PICK (1, model.ts l.763): the number is the sum of two names of the
   scene's own, so it types no number and moves with them. WHY 39: the burst of the death that dropped the
   chest lives LIFE_S.burst from the same tick, so the ring then stands a whole ring's life clear of it; I see
   no harm in it (the ring is at the chest's place, not on the knight). The painter reads the life from the
   item, as the lead said: no rev of its is needed.
3. A GOING IN cuedBodies. Interface Going gains `listed`. In tick(), after the goings are stepped, each going
   is named in cuedBodies while his way is not done (his middle less than a body's width past the edge of the
   rules' view, less the slack) and he is no farther outside the view than a body is culled at; goings first,
   in the order they were taken off, then the comings. list() lists his gold cue exactly where the tick said
   so, and not otherwise; his body stays by the picture's own test. PICK (1, model.ts tick()): by his place at
   the tick and the rules' view at the tick, without the shake and without the share between two ticks (the
   same reading as the coming's), so on the tick his way ends a picture may show his body with no cue.
   TOLD TO THE SCREENS' APP in the hand-in mail: cuedBodies now names an elite going off, by the id he had.
4. tests/scenes/level/model.test.ts: the order test sets the take's ring apart as it sets a winder's part
   apart, and asks that it lies before the rider and after every enemy.

MEASURED red first: take-rings.test.ts before the build, 2 failed of 3 (the order; the chest's life);
cued-going.test.ts before the build, 3 failed of 3. After: 3 passed and 3 passed.
MEASURED, a red of my own making, found and mended before the commit: with the rings moved, model.test.ts
"lays the kinds in the one fixed order" failed (expected 10 to be greater than or equal to 13: a take's ring
now lies before the rider). It is the test's table that was behind the ruling, not the draw; mended as line 4.
MEASURED on ae70074c: `nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts --reporter=json`:
61 files, 384 passed, 0 failed, 0 skipped (out/work/scene/limits/level3.json). `npx tsc --noEmit -p .` on the
branch alone: 2 lines, both src/world/bodies/plan.ts (l.35, l.41), which a8312ce7 in t38 mends; none mine.
NO STILL was made of the take's ring under the knight: the order is measured in the list, not seen by me in a
picture. NOT DONE.

### The whole run for t39, on a scratch with t38 (the wait rule of 1:53 AM)

SCRATCH, never pushed: e78ffce29c4272fe3b08981a76412c0600e7da10 = ae70074c merged with origin/trial/t38
aeaaa6a4cc4fa9bafb5ac09426ac0d6d249e050d, no conflict.
MEASURED, `nice -n 15 npm test`, started 2:27 AM, 1,393.71 s: plan-values check passed, tsc 0, vitest 868
files passed of 868; 12,875 tests passed, 0 failed, 6 expected fail, 52 skipped, 9 todo (12,942).
HOW ALONE: no test, tsc, build or page ran beside it. I did read files beside it (rg and sed, a few seconds
in all) and sent one mail (to the floors' builder). If that is not alone by the rule, say so and I run it again.
MEASURED, `nice -n 15 npm run build` on the same scratch, after the run, alone: exit 0; 0 paths not relative,
0 outside addresses that could be loaded.
THROWN AWAY, both named: a whole run started 1:51 AM on scratch 122b1f526f471cbf519281b48e75023f444233af
(962a2f18 + a8312ce7 + 431b041f), alone, 1,326 s: 3 files failed, 816 passed; 5 tests failed, 12,159 passed.
The scratch was wrongly put together by me: it held my turn rev without RIDER 18 (54a2b72e), and the lead's
word is "the three together or none". The 5 reds were tests/world/rider/painter.test.ts (3),
double-turn.test.ts (1) and reduce-motion.test.ts (1). No fault of a rev; the run above replaces it.

### The walls' union and ring-spot.test.ts l.179 (the lead's order of 2:49 AM)

MEASURED on scratches never pushed (trial/t38 + ae70074c + DV34 a18fda51 + the contract's 155b71f2 + the
rider's walls): with the rider's 73786902, ring-spot.test.ts 1 failed, 2 passed (expected y -0.2533, received
0.0667); with the rider's b07b3c1d in its place (scratch 2bfa31cf501592ae7639a55a798a4cc356a70b17), 3 passed,
the test untouched; the scene's folder and no-clock there: 61 files, 384 passed, 0 failed; tsc 0 lines.
Neither my test nor my draw was wrong: the rider's aim had taken the room's lift, by the rider's own word,
and the rider mended it. In those scratches three of the rider's own test files conflicted in the merge
(tests/sim/rider/camera.test.ts, camera-shown.test.ts, camera-walls.test.ts); I took the rider's side of each,
in the scratch alone. STATED: that is the rider's branch against t38, and nothing of mine.

### An answer given beside this (the floors' builder, 2:40 AM)

STATED, not run: the stand-in's inner face of a map's wall lies exactly at the bound (the spine at the bound
less half the depth, the foot half the depth each way); the picture's camera is the rules' view of the tick
before and of this tick, by the picture's alpha, where the model was shown both; the scale is the larger of
the two fits. Their 2 px on the wide window is, by my reading, an alpha under 1 with the view moving in x.
UNKNOWN: I did not measure their still.

PICKS: 104 under src/scenes/level and tests/scenes/level by `node tools/picks.mjs` (101 before these revs: the
filled hole, the chest's life, the going's tick); work/PICKS.md is not in a commit of mine.

NOT DONE: the hole in the picture (the NEED above); a still of the take's ring; the gate's rev (wall-clip.ts
l.95, the gate's stand-in, eventNotHeld); enemy_turn_hold_s from the data; BossFight.openIds (after J fills
it); O722, O865, O922; the Skylord's block part.

QUESTION: "the riders' view rule" in the lead's mail of 2:15 AM: I hold no order by that name. My pick: it
asks nothing of the scene until a mail says what.

## SCENE 33 (the limit audit of the scene's tests) and the four answers mailed after rev 3 (written Dec 4, 1:50 AM MT by my clock; this section mended 1:50 AM)

THE ORDERS: the lead's mails of Dec 4, 1:22 AM (rule 1: a test's time limit is a named number of milliseconds
of its own, at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a pack,
a carried file or decodes pictures; none stands on vitest's own 5,000) and 1:34 AM (NEXT, in this order:
BUILD-24's count on 43ae4af6, BUILD-41B's two lines, the floors' painter's lines and the bodies' question,
the limit audit). No file outside tests/scenes/level/ and this report is touched; no file of src/ at all.
src/data/MANIFEST.json is not moved. Scratch files named here are under out/work/scene/ (git ignores it).

REV: b896f0be39c7230a6a6a5467c95fa433e0a1c237, its parent 347fa716 (rev 3's merge 44fba762 with the report on
it). It is tests alone: 15 files, each change a named constant and an it()'s third argument.

### The audit

HOW IT WAS READ. Every test file of tests/scenes/level/ (57) was searched for the rules' own loop (createSim,
buildModules, firstRideStart), for a read of the tree (readFileSync, readdirSync, a node: import, a pack) and
for a decoded picture (none decodes one). Then the whole folder was run alone with vitest's JSON reporter
(out/work/scene/limits/level.json) and every test's own time was read from it.

WHAT STOOD BEFORE (fd23714e, in rev 3): LONG_TEST_MS = 240,000 in coming, going, since-end, rider-rise-fall,
stands-at-one and sim; PATIENCE_MS = 600,000 on the three rides of forms-held.

WHAT THIS REV ADDS, each a named constant with the rule's date in its comment and "No number of the game":

| the class | the file | the tests | the name and the limit |
|---|---|---|---|
| rides the real loop | seam-rider.test.ts | "says the same end on a run of the real rules" | LONG_TEST_MS 240,000 |
| rides the real loop | forms-held.test.ts | the red control that runs createSim | PATIENCE_MS 600,000 (the file's own) |
| reads a carried file | forms-held.test.ts | "there are stored rides to play" (readdir of replays/) | PATIENCE_MS 600,000 |
| reads a pack | field-standins.test.ts | all 5 (public/assets/common/pack.json) | PACK_TEST_MS 60,000 |
| reads files of the tree | standins.test.ts | 4 (STAND-INS.md, the walks of src/scenes/level) | FILES_TEST_MS 60,000 |
| reads files of the tree | ground-cap.test.ts | the walk of src/ | FILES_TEST_MS 60,000 |
| reads files of the tree | parts.test.ts | the read of the register | FILES_TEST_MS 60,000 |
| a long made-up run | wall-clip (1), table (2), cued (1), entry-mark (1), model (1), view (1), box-square (2), seam-bodies (1) | 10 tests | HEAVY_TEST_MS 60,000 |
| a long made-up run | coming.test.ts | 2 tests by hand (262 ms and 220 ms alone) | LONG_TEST_MS 240,000 (the file's own) |

PICK (mine, easy to undo; it is of the test machine, no number of the game): a made-up run that rides no rule
and reads no file is outside the rule's two classes, yet the rule's last words say a limit that falls under a
loaded whole run is the test's fault. So every such test that took 200 ms or more ALONE has a named 60,000 of
its own; the slowest was wall-clip's "a round mark, a ring and a sector with the key" at 1,751 ms. The tests
under 200 ms alone (the rest of the folder) still stand on vitest's 5,000: at 200 ms a test falls only under
a slowing of 25 times. If "none" is meant of every test, the mend is one named line a file; say so.

MEASURED after the rev (b896f0be's tree, alone, niced):
`nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts --reporter=json`: 58 files, 375 tests,
375 passed, 0 failed, 0 skipped, exit 0 (out/work/scene/limits/level2.json). Before the heavy limits, the
folder alone: 57 files, 373 passed (level.json); the ten slowest tests of it: forms-held 40,098 ms, 35,187 ms,
11,123 ms, 6,134 ms; coming 5,616 ms; stands-at-one 5,130 ms; rider-rise-fall 4,257 ms; since-end 3,254 ms;
sim 1,800 ms; wall-clip 1,751 ms. Every one of them has a named limit now.
`rg -c "^\s*\}, [A-Z_]+_MS\);" tests/scenes/level/*.test.ts`: 37 tests in 20 files carry a named limit.
`npx tsc --noEmit -p .` on b896f0be: exit 1 by src/world/bodies/plan.ts l.35 and l.41 alone (2 lines; DV32's,
mended by a8312ce7, in t38's head); on a scratch of b896f0be with a8312ce7 and 431b041f merged, not
committed: exit 0.
NOT RUN on this rev: the whole `npm test` and `npm run build`. The rev touches no file of src/ and none of the
files the landing made anew; the whole run of rev 3 (821 files, 12,169 passed, 0 failed, on b7206330) is the
last whole one. A whole run on the merge with t38's landed main is owed before this rides t39.

### BUILD-24 on main 43ae4af6 (mailed 1:36 AM)

MEASURED in a worktree of 43ae4af6 after `npm run build`:
`node out/work/scene/p5/strikes.mjs wide 60 still none 20261202 0 43ae4af6-every60`: 43,076 steps to tick
42,651, the level clear; 466 strikes of the Giant and the Ogre and their kin, 466 after a tell, 0 with no
tell, 42 with a ground mark; errors 0, faults 0, 718 pictures. Every row equals the run on 36e6bd11. The
output is under out/work/scene/p5/43ae4af6-every60/.

### BUILD-41B, the two lines asked (mailed 1:41 AM); nothing is built

Both are read from the four judged rides (judged/la1-1-none-seed-20261202-{wide,ipad,phone-upright,
phone-sideways}.json) replayed by the rules, each end equal to the file's; scratch
out/work/scene/b41/zz-b41.test.ts.txt, tables B41-<window>.json. MEASURED:

- 6 (c), a tell that begins with part of its mark under the top strip: the Heavy Cleave told 65 times (15, 16,
  17, 17 by window); 0 of 65 began with any part of the mark under the strip's band; 5 of 65 had part of it
  there at a later tick of the tell (wide 1, sideways 4).
- 7 (b), the flash of a telling body: the Giant's Hook tells flashed on 225 of 4,668 ticks, 4.8 % (61 of
  1,212; 59 of 1,158; 50 of 1,086; 55 of 1,212), in 78 of 85 tells; the first Giant alone 90 of 1,938, 4.6 %,
  in 31 of 35 tells.

### The floors' painter's lines (mailed to /root/floors_builder 1:30 AM, the lead told at 1:36 AM)

STATED from the code of rev 2: a map wall is an item of kind `solid`, look `wall` (MAP_WALL), ids -1 left, -2
right, -3 top, -4 bottom (MAP_WALL_IDS); x, y the middle of its band, x2, y2 half its spine, radius half its
depth; the depths from `mapWallDepths(bounds, state.view, out)` in kinds.ts (three sides 3.0 L, the top the
strip and 3.0 L); the order ground, walls, props and gates, ground marks, bodies; a gate is an item of its own
look `gate`. Nothing of the scene stands against the reading "lower and side walls as tops, the top wall alone
shows a face". NEED: the painter is handed neither the bounds nor the camera; if it wants them that is a line
of the contract's.

### The bodies' question: 92.11 px a L against 96.4 on the sideways phone (mailed 1:41 AM)

STATED: no rule of the scene's makes it; view.ts l.414 draws state.view as the rules hand it. The camera is
the rider module's (src/sim/rider/index.ts l.221 to l.227, ringFit l.116 to l.131, the ease l.244 to l.263).
MEASURED on the judged sideways ride (scratch zz-zoom.test.ts.txt, out/work/scene/b41/ZOOM-phone-sideways.json):
at zoom 1.00 the window shows 95.54 px a L; the zoom is off 1.00 only in ticks 18,001 to 23,802 (the Giant's
ring, r 6, to 1.25: 76.43 px a L) and 41,714 to 44,072 (the Ogre's ring, to 1.25). Tick 24,738 lies in neither
span: by this table the zoom there is 1.00. So on this ride 92.11 px a L (a zoom of 1.037) can stand only as
a moment of the ease inside one of the two spans, and it is no place the camera rests. UNKNOWN: which ride
and which measure gave the bodies' agent 96.4 and tick 24,738; this table does not hold 96.4 at any zoom.

### Main moved under this rev

MEASURED `git fetch; git rev-parse origin/main`: f71328908c0c1d9cc195303acdf81c38d991aac2, two addenda of the
kit over 43ae4af6 (017 the bodies a cap counts, 018 the knight's room above a ring; `git diff --stat
43ae4af6 origin/main`: 3 files of kit/addenda/). STATED: neither names the scene; 018's frame is the rider
module's camera, which the scene draws as handed. Not merged: no word of the lead's that main moved.

### NOT DONE, carried

The going's rule (e) mirrored in cuedBodies (red first, a rev of its own); wall-clip.ts l.95 to
`clipsMark(solid)` with wall-clip.test.ts l.93 and l.286 (the gates' trial); the gate's own stand-in drawing;
ENEMY_TURN_HOLD_S to `pickNumber('enemy_turn_hold_s')` and the facings proof made anew (t39, waits on the
data's sha); `stronger` to the further picture (O722); the Skylord's 'block' part with no bar; O865 and O922
(no mend ordered); O920's candidate is not asked of A by me.

## SCENE 32 rev 3 (a world that stands is drawn at alpha 1) and rev 2 (the wall from the bounds alone), with the walls' trial proof (written Dec 4, 1:29 AM MT by my clock)

THE ORDERS: the lead's mails of Dec 4: 12:30 AM (rev 1 taken; (e) YES; O918), 12:44 AM (the ruling "A WORLD
THAT STANDS IS DRAWN AT ALPHA 1"; the manager's BUILD-41A on the walls' depth), 12:57 AM (rev 2 taken in rev
1's place; sink.now: YES to the pick; the depths: YES to the pick); of Dec 3: 11:30 PM (BUILD-39, points 1
and 2), 11:34 PM (the rule for sheets). No file outside src/scenes/level/, tests/scenes/level/ and this
report is touched. src/data/MANIFEST.json is not moved. Every script, table and still named here is under
out/work/scene/ (git ignores it).

REVS: rev 2 e5d632343360be7080a48057880c5b376aa0ecbb (the wall from the bounds alone); rev 3
a91f5a3940b8f861ecbabb1eebe535f6ab7662d0 (alpha 1), its parent rev 2.

### Rev 3: a world that stands is drawn at alpha 1

THE FAULT ON MAIN, MEASURED (scratch out/work/scene/stands/zz-stands.test.ts.txt on the app's own loop through
tests/app/helpers makeCore and core.frame; table ALPHA-main.json; on e5d63234, whose src/app, src/sim and
src/contracts equal main c4b8418a: `git diff --stat origin/main -- src/app src/sim src/contracts` empty).
src/app/game.ts l.554 to l.562 hands the scene `alpha = core.frame(frameS)` at every picture, the gate closed
or open; under a closed gate 0 world ticks run and alpha is the accumulator's carry alone. 12 pictures under
Pause (the knight's stride 0.0667 L, 7 enemies moving) and 12 under a hand (10 moving), the same in both:

| the display | alpha over 12 pictures | places the knight is drawn at | spread, wide window |
|---|---|---|---|
| 60 Hz exact | 0, constant | 1 | 0 px |
| 59.94 Hz | creeps 0.001 a picture | 12 | 0.06 px in 12 pictures (a slow saw of one stride) |
| 120 Hz | 0.512 / 0.012 turn about | 2, 0.0333 L apart | 2.67 px |
| 144 Hz | 12 unlike shares | 12, over 0.0611 L | 4.89 px |
| 60 Hz with 0.2 ms of jitter | 0.002 to 0.036 | 12, over 0.0023 L | 0.18 px |

Every enemy that moved on the last tick is drawn the same way. So a player on a 120 or 144 Hz display SEES
the knight and the moving bodies tremble by up to a stride under a hand, a prompt, Pause and after the death.

THE MEND (src/scenes/level/model.ts, `shareOf(state, alpha)` and `STANDS_AT`; view.ts draw()): while the gate
is closed, read from the state by the contract's own `gateClosed` (src/sim/contract/state.ts: an overlay, a
pause, a freeze, the phases victory, defeat, ended), the list is made at share 1, every body at its `pos`;
the cut's cross-fade (cutFade) and the painters' moment (`sink.now` = tick + 1) stand with it. With the gate
open the share is the loop's, as before. No word from game.ts is needed and no line of the contract.
`sink.sinceEnd` keeps the loop's own share: the gate's ticks run while the world stands, so the fall still
moves at every picture (the PICK of rev R79 stands, its comment says why the share there is the frame's).
The ruling names four states (a hand, the revive prompt, Pause, the death moment); `gateClosed` holds a chest,
a freeze and a victory as well: the same reading of "while the gate is closed", no PICK of mine.
How a picture passes into and out of a stand: at the closing the bodies step on from their eased place to
`pos` (the rest of one stride, forward); at the opening the next tick's `prev` is that `pos`: nothing jumps back.

RED FIRST, MEASURED: tests/scenes/level/stands-at-one.test.ts on rev 2: 2 failed of 2 ("expected [ …(7) ] to
deeply equal [ …(7) ]" under Pause, "[ …(26) ]" under a hand: two lists at unlike shares were not one). After
the mend: 2 passed. It holds: a ride of the real rules with the knight ridden to and fro; under Pause (asked
at 6 steps of the closed gate), under each hand and each revive prompt at the step it opens, and in the death
moment (6 steps): the gate is closed, the knight and at least one shown enemy moved on the last tick (so the
proof asks something), the lists at shares 0, 0.25, 0.75, 1 are one list, the knight's and each moving
enemy's item stands at the rules' `pos`, cutFade is one number; THE CONTROL with the gate open: the knight's
item lies between `prev` and `pos` by the share and shares 0 and 1 give unlike places. The shares are the
test's own, no number of the game. tests/scenes/level/since-end.test.ts now asks `now` = tick + STANDS_AT
after the end and under a hand, and tick + the share while the world runs.

EVERY READER OF sink.now WHOSE VALUE MOVES BY IT (the lead's order of 12:57 AM), STATED from
`rg "\.now\b" src/world` (dev pages left out): under a closed gate each now reads tick + 1 at every picture
where it read tick + the loop's share (and tick + 0 in a still, which the page draws at alpha 0):
 - src/world/rider/index.ts l.457 to l.461 (the pose; the fall reads sinceEnd, which did not move)
 - src/world/bodies/regular.ts l.192 (the pose) and l.261 (the flash's age)
 - src/world/bodies/big/painter.ts l.35 and big/elite.ts l.240 (the moment)
 - src/world/bodies/ice.ts l.106 to l.134 (its one-instant memory: equal at every share now)
 - src/world/effects/status.ts l.86 (the beat), open.ts l.275 (the turn), weapons.ts l.76, l.145, l.178,
   l.197 (ages), mutations.ts l.82, l.399 (ages)
 - src/world/marks/paint.ts l.431 (a live mark's age)
 - src/world/floors/things.ts l.101 (the hover), src/world/sheets/pack.ts l.131 (a prop's frame)
NO TEST OF ANOTHER PART READS THE VIEW'S sink.now, STATED: `rg -l LevelView tests` outside tests/scenes/level
names tests/world/floors/dev/courtyard.ts alone (a dev helper); the painters' tests make their own sink. So no
line went to the effects' and the marks' painter. The whole run below is the measure of it.
WHAT MOVES IN A STILL: a still of a closed gate (the page draws it at alpha 0) now shows every moving body a
stride on (at `pos`, not `prev`) and every painter one tick on. Whether a stored picture of the tree is
compared pixel for pixel with such a still I did not read: the whole run below is the measure (0 failed).
NOT MEASURED: the play proof and the stored films, which are made outside npm test.

MEASURED on rev 3: `npx tsc --noEmit -p .` exit 0. THE WHOLE RUN IN THE WAIT, on a scratch union that is
never pushed: b720633068d6a48e389593cc9b17a135b7464ce7 = the union of rev 2's run (24e60338) + RIDER 18's report tip 5ad62eb0 + rev 3
a91f5a39. `nice -n 15 npm test`: begun 12:59 AM, ended 1:22 AM MT: plan-values ok, tsc exit 0,
vitest 821 files, 821 passed; 12,169 passed, 0 failed, 52 skipped, 1 expected fail, 10 todo; 1,341 s; exit 0.
ALONE: nothing ran beside it on my machine but the reading of its log, the writing of this text and git. `nice -n 15 npm run build`: exit 0 (paths not relative 0,
outside addresses 0); one tsc of mine ran beside the build.

### Rev 2: the wall is drawn from the bounds alone

WHAT IT HOLDS: model.ts list() lays the four walls of `state.field.bounds` first, wherever the state holds the
legal ground, and skips a solid of the class `wall` there (the field's own wall, as deep as the rules' pick:
BUILD-39 point 1, "The solid's depth is camera_wall_overscan_L; the drawing is another matter"); a gate of the
field's is drawn, over the wall, by the wall's row, and is registered a stand-in (standins.ts, STAND-INS.md).
With no legal ground in the state a wall among the solids is drawn as it lies. Red first:
tests/scenes/level/map-walls.test.ts ("expected [-1,-2,-3,-4] to include 4"), two tests in the place of
"stands down". The walls are now listed before the solids (they were after): MEASURED
out/work/scene/walls2/ORDER.json: on LA1.3, 1.6, 1.9, 4.3 the least gap of any solid to a wall is 4.95 L, on
LA1.5, 1.8, 7.5 it is 3.5 L at tick 600, so no solid of today lies on a wall's drawing.

MEASURED on rev 2: the scene's folder 56 files, 371 passed; tsc exit 0. THE WHOLE RUN on the scratch union
24e60338fca8d22a4858a161cda4d0e2d9198b24 (trial/t37 8bfbdb14 + a8312ce7 + 431b041f + e5d63234 + RIDER 18 as it
stood on agent/world-rider-17 31f26077; never pushed), `nice -n 15 npm test`, begun 12:30 AM, ended 12:54 AM:
820 files, 820 passed; 12,167 passed, 0 failed, 52 skipped, 1 expected fail, 10 todo; 1,414 s; exit 0. My
stills and builds ran beside it at nice 19. `nice -n 15 npm run build` there: exit 0 (paths not relative 0,
outside addresses 0). Rev 1's five reds (tests/world/rider) are gone with RIDER 18 in.

THE DEPTH OF THE TOP WALL (the manager's BUILD-41A, 12:42 AM; kinds.ts mapWallDepths), wide / ipad / upright
/ sideways, the strip 2.594 / 3.207 / 5.957 / 2.940 L (State.view.base.hudTop at zoom 1, read from the stills'
states): DRAWN: the strip + 3.0 L = 5.594 / 6.207 / 8.957 / 5.940 L. SHOWN at the hold of the walls' trial:
the strip + the overscan = 4.094 / 4.707 / 7.457 / 4.440 L (MEASURED on the stills, below), which is rule 6's
depth. The manager's bands in clear view, 2.381 / 2.657 / 3.538 / 2.573 L, lie inside what is shown. The
1.5 L more than rule 6 is the spare for a shake (PICK, kinds.ts mapWallDepthL; the lead's YES of 12:57 AM):
no still shows it.

### The walls' trial proof (BUILD-39 point 2): the top wall at the hold, per window, LA1.6 and LA1.5

TWO SCRATCH UNIONS, never pushed: AFTER 2f8bfc56ea93fe8e02235092d2cbae7914623a2f = rev 2 e5d63234 + the
field's walls and hold d9dfc3c51dc67f41654d10fe2937731b1d0cb19d (tsc 0, build exit 0); BEFORE
e2ffed591e07c35ae0a5cbec259a14c6cd8996a1 = rev 1's tip 3615c576 + d9dfc3c5 (build exit 0). Under
out/work/scene/hold/: hold.mjs (the built page, `?mode=probe&scene=game&window=NAME`, the judged start of the
window, the level set, the knight ridden up until the view and he stand 90 steps; the picture with the
interface off and on; HOLD.json), measure.py (before, after, sheets; sheets/MEASURE.json), zz-shake.test.ts.txt
(the scene's shake at each still's tick on the same ride, proved the same by equal view and rider; SHAKE.json).
THE SHEETS (each made by measure.py, which proves each pair before it lays it; 2,984,994 B and 2,964,012 B,
not committed): "Dusk Knight - Top wall at the hold, before and after the wall drawn from the bounds, five
windows, LA1.6 - 2095x1234.png" and the same for LA1.5.

MEASURED, 8 pairs (wide, ipad, phoneUpright, phoneSideways on LA1.6 at tick 357 or 358 and on LA1.5 at tick
252): each pair stands on one state (view, rider, bounds, tick equal) and is not equal pixel for pixel;
the wall's face by the state stands 1.5 L under the strip's lower side in all 8; the face found on the picture
(the first row of the wall's four colours #2e2a22 #857e6d #8c8474 #b3ab95 read upward from the floor) is within
0.4 px of the state's face moved by the scene's shake in all 8.

| window, level | pixels that differ | shown past the face, L | not the wall's colours in the strip's depth, BEFORE | AFTER |
|---|---|---|---|---|
| wide LA1.6 | 652,743 | 4.094 | 396,054 | 0 |
| wide LA1.5 | 658,887 | 4.094 | 399,360 | 0 |
| ipad LA1.6 | 995,945 | 4.707 | 639,292 | 0 |
| ipad LA1.5 | 1,008,072 | 4.707 | 647,168 | 0 |
| phoneUpright LA1.6 | 901,613 | 7.457 | 668,055 | 0 |
| phoneUpright LA1.5 | 915,537 | 7.457 | 677,925 | 0 |
| phoneSideways LA1.6 | 1,147,485 | 4.440 | 720,202 | 0 |
| phoneSideways LA1.5 | 1,157,005 | 4.440 | 725,904 | 0 |

BEFORE, 99 to 100 % of the strip's depth is no wall (2.575 to 5.973 L of floor behind the interface, past the
wall's thin band). AFTER, nothing in the strip's depth is anything but the wall. Above the face, the pixels
that are not the wall's (about 1 %) stand within about 1 L of the face: the knight, enemies, the rolled edge.

WHAT I SEE in the two sheets: before, grass behind the interface above a thin grey band of wall; after, the
grey stand-in wall from its face to the window's top in all four windows, on both levels. FAULTS: the
stand-in's dark rim at the face grows with the wall's depth (about 0.33 L on the wide window, a thin line
before); the pale top and the dark middle line are flat stand-in paint, no stone; on LA1.6 the face is
slightly slanted and off its place at the stills' tick, which is the scene's shake (a roll up to 0.0041 rad,
a move up to 0.08 L; SHAKE.json); enemies stand at the face partly over the rim; the knight's head and lance
lie over the wall. A first measure with a palette of one colour was wrong and is not used.

### The merges with the landed main 43ae4af6 (t37 landed as it stood; the lead's mail of 1:22 AM MT)

Three merge commits, each ending with the trailer, each the next one's parent, none rebased:
 - THE TURN REV: f4ebc8abcd201c27c723d725fc936bcdfececaf5 = scene-flip 95c055dd + main 43ae4af6.
 - SCENE 32 REV 2: 19a79cb7372f0cf027efc13c29e5a499d605df6e = e5d63234 + f4ebc8ab.
 - SCENE 32 REV 3: 44fba762694fc3c6b6fddedccea49b17cbe6e9c2 = a91f5a39 + fd23714e (the time limits, below) + 19a79cb7.
THE QUICK LIST ON EACH MERGE, MEASURED (`npx vitest run tests/scenes/level`): f4ebc8ab 51 files, 343 passed, 0
failed; 19a79cb7 56 files, 371 passed, 0 failed; 44fba762 57 files, 373 passed, 0 failed. The last two ran
beside each other.
TSC ON EACH MERGE, MEASURED (`npx tsc --noEmit -p .`): EXIT 1 on all three, the same 2 errors, both in the
bodies' file: src/world/bodies/plan.ts(35,40) and (41,75), TS2339 "Property 'value' does not exist on type
'never'". They come with the data's DV32 952e02c6, which each of the three holds, and are mended by the
bodies' a8312ce7, the first of t38's head. With a8312ce7 and 431b041f merged on a scratch (never pushed):
tsc EXIT 0 on all three (f0d89318 over f4ebc8ab, bace3fe5 over 19a79cb7, 5ddd5324 over 44fba762). No error is
in a file of the scene's.
THE TIME LIMITS (the lead's rule 1 of 1:22 AM MT), fd23714e4f092dfaeac2ddfca0079e905601cc11: the named limit
of the tests that ride the real rules is 240,000 ms in going, coming, since-end, rider-rise-fall,
stands-at-one and sim (sim.test.ts stood on vitest's own 5,000). It is in rev 3's merge and not in the whole
run of rev 3 (which ran a91f5a39): the quick list on 44fba762 is its measure. NOT DONE: the same read of
every other test file of the scene's for a limit of its own (a later rev).
NONE OF MY REVS touches a file the landing made anew by a line of mine; src/data/ is moved in them by the
data's DV31 and DV32 alone, which are in t38's head by their own shas.

### PICKS, OWED, NOT DONE

PICKS: 101 in src/scenes/level and tests/scenes/level (tools/picks.mjs, read and put back). New in rev 2:
kinds.ts MAP_WALL (the bounds' drawing alone; to undo: list the field's wall as well). New in rev 3: view.ts
draw() (`now` stands with the bodies under a closed gate; the lead's YES of 12:57 AM; to undo: `alpha`).
OWED: O918, the typed hold at src/scenes/level/bodies.ts l.109 (ENEMY_TURN_HOLD_S), for t39 with the data's
pickNumber('enemy_turn_hold_s').
NOT DONE: the going's rule mirrored (question (e), YES of 12:30 AM; red first, a later rev); the gate's own
stand-in drawing (the gate's rev); O722's `stronger` (waits for the contract's word on main); the elite's bar
over a standing head (logged, no work now); main 8d0a4a31 not merged (the lead's word: at the landing mail).
UNKNOWN: how the trembling looks on a real 120 Hz display (measured on the loop's numbers, not seen).

## SCENE 32 rev 1 (with SCENE FLIP rev 2): the walls from the bounds and as deep as a window shows, the turn's rev, cuedBodies, Guide arrows, the bar (rule and lift), the Censer, O773, O722 (written Dec 4, 12:25 AM MT by my clock)

THE ORDERS: the lead's mails of Dec 3: 8:33 PM (O722), 10:42 PM and 10:51 PM (the walls), 10:48 PM (BUILD-37,
points 3 (d) to (g), 4, 5), 10:57 PM (BUILD-38), 11:20 PM (the turn, RULED), 11:30 PM (BUILD-39); the mapper's
rows of 10:07 PM (O773). Every script, table
and still is under out/work/scene/ (git ignores it). No file outside src/scenes/level/, tests/scenes/level/
and this report is touched. src/data/MANIFEST.json is moved by the merge of the data's DV32 952e02c6 alone (the lead's order).

THE WHOLE RUN IN THE WAIT, MEASURED, on a scratch union that is never pushed: 31fc20e5 = trial/t37 8bfbdb14
+ a8312ce7 (the bodies' mend of plan.ts; the tree's blob of src/world/bodies/plan.ts is a8312ce7's, 0695526a)
+ 431b041f (the contract's ticks test) + scene-32 db846186 (which holds scene-flip 95c055dd, DV31 8a1c5e60 and
DV32 952e02c6). `nice -n 15 npm test`, begun 12:01 AM, ended 12:24 AM MT Dec 4: plan-values ok, tsc exit 0,
vitest 818 files: 815 passed, 3 failed; tests 12,156 passed, 5 failed, 52 skipped, 1 expected fail, 10 todo;
1,352 s; exit 1. THE 5 REDS are all in tests/world/rider, the rider painter's tests of the squash, which ask
a turn that takes time and meet facing_flip_s at 0: double-turn.test.ts l.37 (1), painter.test.ts l.161,
l.189, l.212 (3), reduce-motion.test.ts l.61 (1). They are RIDER 18's (the three go together); none is in a
file of the scene's. `nice -n 15 npm run build` on the same tree: exit 0 (paths not relative 0, outside
addresses 0). The scene's folder on db846186 by itself: 56 files, 370 passed; tsc exit 0.
THE FIRST WHOLE RUN (scratch 8e081b7f = trial/t37 + 95c055dd, plan.ts mended by hand) DOES NOT STAND (the
lead, 12:13 AM): 810 files, 806 passed, 4 failed; 12,106 passed, 6 failed (the five above and the contract's
ticks test l.63, since mended by 431b041f), 52 skipped; 1,411 s. It found the two reds of the union that are
no fault of the scene's: plan.ts (TS2339 at l.35 and l.41 with all 30 names in the data) and the ticks test.

THE CENSER'S CIRCLE AGAINST THE KNIGHT (the lead's question of 12:14 AM), MEASURED on db846186 (scratch
out/work/scene/censer/zz-censer.test.ts.txt, CENSER-draw.json; replays/la1-1-none-seed-0.json's inputs through
createSim and the model): the circle is listed on 39,490 ticks under one id; in the rules it lies on rider.pos
on all of them; drawn at the shares 0, 0.25, 0.5, 0.75, 1 the circle's item and the knight's are 0 L apart on
39,417 ticks, and at the share 1 on every tick. The exceptions: (1) the shape's first tick (873): it has no
last place, 0.067 L apart at the share 0; the lead: no mend in the game. STATED from the effects' dev page
(flashHere lays a Censer by hand under a fresh id and the still is shown at the share 0): that is the 5.5 to
6.6 px of its stills. (2) the last 72 ticks (40,291 to 40,362, clock.held cleared): rider.pos stands and
rider.prev stays a stride (0.0733 L) off: the knight's own picture is off his place between two ticks; sent
by the lead to the rider's agent.

THE REVS, ONE A COMMIT (branch agent/scene-32):
- 7ca247eb O773: the props of a lord's fight by the lords' lordProps(fight); no view and no data built a picture.
- 929365be O722: the model's row of a body writes WorldItem.picture: a regular (Enemy.form regular alone,
  RULED by the lead 10:33 PM) of the tougher tier, a lord's phase from the second on. NOT DONE:
  a boss no lord in its stronger form (BossFight.stronger is not on main: after t37 lands).
- 638084f4 THE WALLS (stand-in, the lead's YES of 10:42 PM): a Long solid along each bound of
  state.field.bounds, drawn OUTSIDE the inner face, look of the stand-in `level.solid.long` (its text widened
  in standins.ts and STAND-INS.md; no new id, parts/PARTS.json untouched); the class `gate` by the wall's row
  (10:51 PM). No camera change. tests/scenes/level/map-walls.test.ts, 6 tests, red first (5 failed);
  wall-clip.test.ts holds a gate as the wall. When the field lays walls as solids of class `wall` (A's seam on
  agent/integration, not landed), the stand-in from the bounds is taken out and the row WALL takes over:
  NOT DONE here, it waits on the field. wall-clip.ts moves to A's table word after A's table is on main
  (A, 11:03 PM: the clip does not move in this cut).
- THE TURN'S REV (BUILD-38 as RULED by the lead at 11:20 PM; branch agent/scene-flip, tip 95c055dd, merged
  here by abd1d218; ba4265b8, this branch's older form of it, is gone in that merge):
  e701f207 the merge of DV32 952e02c6 (facing_flip_s 0.10 to 0 by a row of the overrides); 4b74725a the rev;
  95c055dd the model's line of imports from the contract as on main (so it merges clean with trial/t37).
  1. AN ENEMY'S TURN STAYS: its hold between two turns is the scene's own ENEMY_TURN_HOLD_S / enemyTurnHoldS()
     (bodies.ts; a PICK, 0.10 s typed, held by two tests to the plan's number in
     src/data/provenance/settings.json, facing_flip_s.overridden.plan_value). AN OWED LINE OF THE SCENE'S: it
     goes when the data's pickNumber('enemy_turn_hold_s') is on main (the lead, 11:39 PM: t39). THE TYPED
     NUMBER IS src/scenes/level/bodies.ts l.109 (`export const ENEMY_TURN_HOLD_S = 0.10;`), read at l.111 by
     enemyTurnHoldS(); BUILD-40 5 (a): it stands for the one trial t38 and is a fault after it.
  2. THE RIDER's flip reads facing_flip_s by riderFlipS(); at 0 a turn's turnFrom is the turn itself and no
     squash is laid; the flip's code stays and runs above 0.
  3. The dev sheets' spans: devMarkTicks() (dev/demo-state.ts; twice arrival_grace_s, a PICK).
  4. Tests: flip-none.test.ts (4, the setting mocked to 0), seam-rider.test.ts (the flip by the file's own
     hand: the plan's number from the provenance), seam-bodies.test.ts. MEASURED: red first on DV32's tree,
     5 failed of 28; then 28 passed with the row and 28 passed with main's settings laid back.
  NO ENEMY'S PICTURE CHANGES, MEASURED: replays/la1-1-none-seed-0.json played through the model, every
  enemy item's facing at every tick: 1,802,331 items, 4,152 bodies, 3,263 turns, sha256
  28aea1a5732f6574ae5e29f52f18fb4beef890d68ce2a77c42f6d3f58c9d4fb6 on main bced987f (setting 0.1) and on the
  rev (setting 0): equal (out/work/scene/flip/FACINGS-*.json).
- 1942feaa and db846186 BUILD-39, point 1 (addendum 016, rule 6): A WALL IS DRAWN AS DEEP AS A WINDOW CAN SHOW
  PAST ITS FACE, and one stretch more for a shake (kinds.ts mapWallDepths, model.ts mapWalls): the stretch
  (camera_wall_overscan_L) on the three sides with no strip; the strip's depth (view.base.hudTop times the
  zoom) and the stretch on the top side; half the surplus in place of the stretch on an axis where the
  rectangle is larger than the map. The depth reads the view's size, strip and zoom, never its place: the
  wall does not change as the camera moves. A PICK: the surplus is read on the WINDOW for the three sides
  (today's hold) and on the HUD-clear rectangle with the strip for the top side (the ordered hold), so that
  nothing is void under either camera. STATED from the code: the top wall is the strip and two stretches
  deep, the other three two stretches (as before) where the window is not larger than the map.
  tests/scenes/level/map-walls.test.ts: 8 tests. Red first: the test of the hold under the strip (every
  judged window under its composed strip, at no zoom and at boss_camera_max_zoom_out, three places along the
  top wall: "expected 3 to be greater than or equal to 4.09375"). The test of a window larger than the map
  was GREEN before the change (the upright phone on the Bridge shows 2.25 L past each rail, under the old
  3.0 L): it is a guard, no red.
  1942feaa DOES NOT COMPILE (a quote inside a string of standins.ts, pushed in one chain with the commit: my
  fault); db846186 mends it two minutes later. Never hand in 1942feaa.
  NOT DONE: the proof asked for the walls' trial (per window, the top wall at the hold on LA1.6 and LA1.5,
  nothing void in the strip's depth): it waits on the camera's hold in the sim; no still was made of it.
- 760ae787 cuedBodies(): on SceneModel and LevelView, the ids of the elites whose COMING cue the pictures of
  the last tick() list, filled at tick() as G asked (the app lays its markers before the draw). list() draws
  the coming cue of exactly those. tests/scenes/level/cued.test.ts, 3 tests, red first (3 failed).
- da424309 BUILD-37 3 (f): setGuideArrows(on) on the model and the view; on until called; off: no going cue
  and no coming cue is listed and cuedBodies() names nobody; it stands through reset().
  tests/scenes/level/guide-arrows.test.ts, 4 tests, red first (4 failed). THE ANSWER TO (f): NO, the two cues
  did not read the setting before this rev (the scene had no word to hear it by). The app has to call it
  with core.store.guideArrows(): G's.
- 396f2833 BUILD-37 5, THE RULE: no small bar over a body whose health the large bar at the top shows
  (barAtTopShows: the bodies of the fight that stands, enemyIds, else enemyId). An elite and a named elite
  keep theirs. The damage figure over a giant and a boss starts at the same height as before.
  tests/scenes/level/bar-top.test.ts, 5 tests, red first (3 failed).
- 1893f54f BUILD-37 4, THE CENSER: no code moved. The scene's item of the Censer's shape is sized to the
  circle that hits (item.size = the shape's r) at every rank of w_censer_radius_L, the evolved one and one
  past it; held now by a test in weapon-shapes.test.ts. The painter scales his smoke by item.size.
- 8c5ed66a BUILD-37 5, ONE NUMBER A BODY: the health mark over a painted body lies one fill-height above the
  body's own top (src/world/bodies/top.ts, bodyTopL: the highest drawn top over all its poses), the same in
  every pose; a painted body that says no top keeps the class's drawn length. seam-marks.test.ts: 9 tests
  (the control: three went red by the code before the expected values were read from bodyTopL).
  MEASURED on the demo state (out/work/scene/b37/TOPS-demo.txt), the lift of the mark's middle in L, was to now:
      Boar Raider elite 1.561 to 1.887; Gargoyle Hound elite 1.561 to 1.409; Ironclad Captain 1.561 to 2.332;
      Giant Boar Raider 2.144 to 3.059; Siege Breaker Ogre 2.144 to 3.755 (the last two bear no bar when the
      top shows them; the number serves their damage figure).
  NOT IN IT: the elite's rim by code (bodyTopOf needs the sink; the model has none): the rim's few px stand
  inside the fill-height of clear air.

BUILD-37 3 (d), THE STILL OF STEP 21158: UNKNOWN BY MEASUREMENT. The painter's still was made on his
never-pushed scratch 3e3a1681 from `node bots/run.mjs --level LA1.1 --seeds 1 --rider none` (41,522 steps).
MEASURED today: the same command gives 41,072 steps (out/work/bots/LA1.1/none/seed-0.json), so that step is
not the same tick. STATED from his picture and the code: the clock stands at 05:00 with no boss bar, two dim
squares lie exactly over the two gold coming cues and one opaque square stands at the left with no cue. The
squares follow the bodies' x, which is the standing marker's way (guideMarkers: a living elite off the ground
shown); a withdrawal's square is held where he left. Today (O717 on main: the square ends at eliteReturned)
only the standing marker can stand beside a coming cue, and cuedBodies() is what takes it away.

THE STILLS, each looked at (the built page of 8c5ed66a, the wide window, the bots' ride LA1.1 rider none
seed 0 of 41,072 steps; `node out/work/scene/b37/find.mjs wide out/work/bots/LA1.1/none/seed-0.json
out/work/scene/b37/ride`, exit 0, no page error; whole pictures 1920 by 1080 of about 5.1 MB, the halves
`-half.png` of about 1.2 MB beside them). The app of this build does not read cuedBodies yet (G's).
- (e) going-step18350-tick18090 (the warning of the Giant Boar Raider, 90 ticks of its 180 left): BOTH MARKS
  OF ONE BODY. The going Captain stands by a chest low in the ring with the scene's gold double chevron under
  him, pointing down; the app's dim square with its small arrow stands on the bottom border about 1.5 body
  lengths to his left. going-step18395-tick18135 (45 left): his head alone shows at the bottom border, about
  200 px of 1430 to the RIGHT of the app's square, which has not moved (the view went on with the knight).
  going-step18428-tick18168 (12 left): he is gone, the square alone stands. FAULT SEEN: the two marks are
  never at one place, and the square does not stand where he leaves.
  MY PICK for (e): the coming's rule, mirrored: while the scene lists a body's going cue the app lays no
  square of that body; when the scene lists it no more, the app's square stands to the warning's end. The
  scene would name the goings in cuedBodies() too (one list; not built: at your word).
- (g) captain-coming-step20397-tick19993: THREE MARKS IN ONE STACK over the Captain coming up through the
  bottom border after the Giant's fight: his head at the border, the app's dim square on it, his red health
  bar above the square, and the scene's gold double chevron above the bar. A second dim square stands at the
  top, under the HUD's row, with no body in sight. The Giant stands at the knight in a red lane.
  captain-coming-step5544-tick5424 (01:30, the Captain's first coming, top right): the app's square and the
  scene's gold chevron right under it, at the right border below the pause button; no body in sight yet.
- THE BAR: giant-no-bar-step18909-tick18649: the Giant Boar Raider in his ring beside the knight, hurt
  (1,408 of 1,760), NO small bar over him, the large bar at the top shows it; a figure 378 stands well above
  him. elite-bar-step12198-tick11998: a Boar Raider elite, hurt, his red bar over him; FAULT SEEN: the bar
  stands about half a body length of air over his head (the number is his wind-up's top, the highest of his
  poses, and he stands); a Captain low at the left bears his bar the same way. named-bar-step10437-tick10257:
  the Captain striking, his bar above his raised blade.

THE WALLS, MEASURED before (out/work/scene/walls/): WALLS-la1.json: bounds on LA1.3, 1.6, 1.9 (-18 to 18
both ways) and LA1.5, 1.8 (y -11 to 11), none on the other five; WALLS-la1-6-ride.json (a ride of LA1.6,
46,422 steps, clear): the knight 0 ticks past a bound; 287 bodies of 3,645 went with their centre past one.
Stills looked at: walls-phoneSideways-LA1.6-tick13497-half.png (a flat pale grey band along the top, mostly
behind the HUD strip, and down the left with a dark rim line, the corner filled, no void, no parapet
picture; the knight still behind the name plate) and walls-wide-LA1.5-small.png (the Bridge's lower rail a
flat grey band across the bottom, the knight against it, no void). The LA1.3 corner still FAILED: not cited.

HUD FIGURES ON 36e6bd11 (out/work/scene/hudfig-36e6bd11/), MEASURED before: wide 21 of 695 figures touched
the HUD, iPad 4 of 341, upright phone 8 of 1,469, sideways phone 92 of 1,231.

PICKS NEW IN THIS REV (each marked in the code): MAP_WALL_IDS (a bound has no id: under zero) and
mapWallDepthL and mapWallDepths (kinds.ts); the gate by the wall's row (table.ts); the cue's distance test
taken at the tick (model.ts); ENEMY_TURN_HOLD_S (bodies.ts) and devMarkTicks (dev/demo-state.ts);
barAtTopShows (kinds.ts). The picks' list counts 99 lines of the scene's (`node tools/picks.mjs`, then
`rg -c` on the scene's paths; work/PICKS.md put back, not committed); 91 before. O722's form regular is RULED now, a pick no more.

ASKS: (1) two optional lines in src/contracts/level-scene.ts, the lead's or A's: `cuedBodies?(): readonly
number[]` and `setGuideArrows?(on: boolean): void`; G reaches them by an optional interface of his own until
then. (2) The rider's painter: with the row his five tests of the squash are red (tests/world/rider:
double-turn l.37, painter l.161, l.189, l.212, reduce-motion l.61); they are RIDER 18's.

NOT DONE: O825 (the rides of LA2.10, 3.10, 4.10 never reached a lord; STATED: a lord's live boltLine is
listed as ground and as a shot, model.ts hazard(); it needs a made state); O781's leftovers; O869; the
going in cuedBodies (at your word); the wall as a solid of class `wall` (waits on the field).

## SCENE 31 rev 1: hudTop by the bar's kind, figures under the HUD, a Runner's and a lord's ring, the wind still, O850 (written Dec 3, 10:23 PM MT by my clock)

THE ORDER: the lead, 8:49 PM MT (after O845 measure 1), with the 8:06 PM list (the wind still, O850) and BUILD-24's
count of two rides (7:43 PM). ONE FILE OF THE REPO IS NEW, a test (tests/scenes/level/field-standins.test.ts);
no file of src/ is touched. Every script, scratch test, table and still is under out/work/scene/ (git ignores
it): hudtop/, hudfig/, rings/, wind/, p5/. The scratch tests stood untracked in worktrees and are kept there by
their names (zz-hudtop, zz-cue, zz-rings, zz-hudfig .test.ts).

(6) hudTop BY THE KIND OF BAR: DOES THE PICTURE STEP? (the lead's order of 8:49 PM MT)
HOW, MEASURED: a scratch tree, never pushed: trial/t36 3e2a662d with the screens' bf45bac6 merged in
(/tmp/t36f-wt); THE APP'S CORE UNDER NODE, NOT THE BUILT PAGE (createCore with the real modules, the window of
config/showcase.json), started with each judged ride's own start and seed (LA1.1, rider "none", seed
20261202) and steered at every step by the riders' policy, as the judged rides are made. The judged files
hold no input `view` (they are made in node with no app), so only the app's core shows the change. One
scratch test, untracked: `npx vitest run tests/scenes/level/zz-hudtop.test.ts`, 4 passed; every tick's view
is in out/work/scene/hudtop/<window>.json, the tables of 30 ticks before to 90 after in TABLE-<window>.txt.
The wide ride ended as the judged one does (44,946 steps, tick 44,380, clear).
WHEN THE NUMBER CHANGES, MEASURED: once a ride, BETWEEN the two fights, never at one: 92 ticks after the
Giant's fight is over, with no fight on hand, when the zoom is back at 1.00 (STATED: src/app/core.ts l.1066
to l.1078, one input `view` when the next fight's bar is of another kind, sent after `boss_camera_ease_s`).
    window          the number, L   tick of the change   the Giant's fight over   zoom at the change
    wide            2.594 to 3.338  23,424               23,332                   1.0000
    iPad            3.207 to 4.191  23,451               23,359                   1.0000
    upright phone   5.957 to 6.315  23,658               23,566                   1.0000
    sideways phone  2.940 to 3.842  23,805               23,713                   1.0000
THE CAMERA AT THAT TICK, MEASURED: NO STEP AND NO EASE: nothing of the camera moves by it. The centre's move
at the tick of the change is the move it had the tick before (the knight rides on in the wide ride):
    window          move at the tick, px   the tick before   change of the move, px   zoom
    wide            5.70                   5.74              0.036                    1.0000, unchanged
    iPad            0.03                   0.03              0.002                    unchanged
    upright phone   0.01                   0.01              0.001                    unchanged
    sideways phone  0.06                   0.06              0.005                    unchanged
(the largest move of one tick in the 121 ticks: 9.12, 8.77, 9.08, 8.62 px, all the knight's riding.)
WHERE THE NUMBER DOES SHOW, MEASURED: at the Ogre's warning the zoom eases over 90 ticks from 1.00, as at
the Giant's, to another end: wide 1.2500 (the Giant's 1.1736; the captioned block asks 1.2596, over the cap
of 1.25, so 0.10 L of the 0.40 L band is cut, 6 px; the 6 L floor fits), iPad 1.1231 (the Giant's 1.0338),
upright none (cap 1.00), sideways 1.25 both. The largest step of the zoom in a tick 0.00417.
WHAT COULD STEP, STATED (read, not seen in a ride): three readers take the number straight at the tick:
the scene's coming cue of an elite from above (src/scenes/level/model.ts l.470, l.1433: held at the strip's
lower side), the rules' ring of an event (src/sim/director/index.ts l.396) and the screens' safe rectangle.
A cue held at the strip at that tick would drop by the change times the zoom in one tick: 59.5 px wide,
97.0 iPad, 34.5 upright, 87.0 sideways. Whether one stood there in these rides: see below.
THE PLAN'S EASE, STATED: game-plan/BALANCE-feel.md l.172 to l.176 and l.136 (`boss_camera_ease_s` = 1.5 s,
l.447) ease the ZOOM at a ring; no line gives an ease for the strip's height.
THE COMING CUE AT THE TICK OF THE CHANGE, MEASURED (`npx vitest run tests/scenes/level/zz-cue.test.ts` in the
same scratch tree, 4 passed, 138 s; the core's every tick fed to a SceneModel, out/work/scene/hudtop/CUE-<window>.json):
at the tick of the change NO cue was held at the strip in any of the four rides (wide and upright: no cue at
all; iPad and sideways: one cue each, held at another edge, moved 0.02 and 0.01 L in the tick). So no step was
SEEN. It can be: of the cue ticks of each ride up to its change, held at the strip's lower side were 530 of 702
wide, 131 of 535 iPad, 0 of 223 upright, 594 of 733 sideways.
MY PICK: nothing to mend in the camera. The one thing that could step is the cue's `top` (mine, model.ts); if
you want it eased, the model eases `top` over `boss_camera_ease_s` from the old number to the new: your word first.

(ii) FIGURES UNDER A HUD PIECE, the four judged rides
NOT ON THE LANDED t36: counted on main 5c18b0b9's four judged rides (judged/la1-1-none-seed-20261202-<window>.json)
before t36 landed (36e6bd11, 9:54 PM MT, which made the four rides anew). The count on the landed rides is NOT
DONE in this rev (the scratch test wants one line mended for t36's StepReport); it is the next thing I run.
HOW, MEASURED: `npx vitest run tests/scenes/level/zz-hudfig.test.ts` in a worktree of 5c18b0b9 (4 passed): each
ride replayed in node, every tick's figures from the scene's model (SceneModel), each figure's box by the
painter's own sums (the digits' widths and height at its size), against the box of every element the live
screen shows at that tick (the screens' bound + composed layout of the window). out/work/scene/hudfig/HUDFIG-<window>.json.
    window     figures  touched by a piece  middle under one  wholly in one | figure ticks  touched
    wide       695      21                  15                9             | 43,457        599
    iPad       341      4                   4                 3             | 23,271        227
    upright    1,469    8                   8                 8             | 85,968        91
    sideways   1,231    92                  83                73            | 71,813        936
WHICH PIECES, MEASURED:
- wide (touched ticks: hud 148, boss warning 10, boss bar 441): the clock's words 13 figures, the clock's
  flourishes 5, the experience bar 2, relic slots 3 to 5 and weapon slots 3 to 5 one figure each (the "111" of
  O845 5(a), tick 34,453), the health bar, the kills plate and Pause 1 each; the boss warning banner 1; the
  boss's bar and name plate 1 (id 26275, value 3,663, tick 43,877) for 275 ticks; the Level clear pill 1 (39 ticks).
- iPad: the boss health bar 2 figures (172 ticks); the clock 2; the experience bar 2; the Level clear pill 1.
- upright: the boss warning banner 7 figures (77 ticks); the kills plate 1; the gold plate 1.
- sideways: the clock's words 58 figures (527 ticks); the clock's flourishes 34; the experience bar 28; the gold
  plate 2; the boss health bar 1 (144 ticks).
THE LIMITS: a "(words)" piece is the box of its text, not its letters; the shake is not counted; a figure under a
screen that is not live (level-up, chest) is counted apart and not above. The sideways phone is the worst by far:
the clock sits where the knight's blows land on what comes from above.

(iii) A RUNNER'S AND A LORD'S RING, once each in the four windows
WHICH FIGHTS (my call): the RUNNER = LA1.6's first fight (210 s, ring 9 L, plain bar), the level's own ground
(walled: the view stops at 19.5 L); the LORD = LA1.10's third fight (900 s, ring 8 L, captioned bar).
HOW, MEASURED: the same scratch tree (t36 + the screens' rev F), the app's core under node, the judged start
with `level` changed, the riders' policy every step, `keptAlive: true` and `firstRun: false` (my call: the ride
must reach the fight); `npx vitest run tests/scenes/level/zz-rings.test.ts` 8 passed (1,088 s);
`node out/work/scene/rings/read.mjs` prints the lines; every tick of each fight in rings/<window>-<who>.json.
    ride              ask / cap / zoom      zoom eases, ticks   lock     fight ticks  marker laid (side)        body part under strip  knight's least room
    wide Runner       1.724 / 1.25 / 1.25   12,601 to 12,690    12,780   2,091        155 (top)                 166                    3.014 L
    iPad Runner       1.518 / 1.25 / 1.25   12,601 to 12,690    12,780   2,149        237 (top)                 273                    2.970 L
    upright Runner    1.538 / 1.00 / 1.00   none                12,780   2,037        415 (right 205, left 210) 0                      3.031 L
    sideways Runner   2.025 / 1.25 / 1.25   12,601 to 12,690    12,780   2,165        392 (bottom 194, top 198) 219                    -0.753 L
    wide lord         1.653 / 1.25 / 1.25   79,325 to 79,414    79,504   17,106       0                         141                    3.076 L
    iPad lord         1.474 / 1.25 / 1.25   87,114 to 87,203    87,293   16,584       0                         116                    3.542 L
    upright lord      1.374 / 1.00 / 1.00   none                83,429   14,407       0                         96                     5.784 L
    sideways lord     2.004 / 1.25 / 1.25   80,632 to 80,721    80,811   15,401       237 (top)                 623                    2.837 L
In all eight the outer ring (the floor and its band) is never whole in the clear rectangle (0 ticks), as the
ask over the cap says it cannot be. The zoom's largest step 0.00417 a tick in every one that zooms. Every lord's
ride ended on the run's clear (ticks 96,682, 103,949, 97,908, 96,284); the marker is laid on every tick the
body's centre is outside the safe rectangle (the two counts are the same in all eight).
WHAT I SAW IN THEM, each for its owner (nothing of mine built on any):
1. THE KNIGHT UNDER THE STRIP, sideways phone, the Runner (MEASURED): for 208 ticks (13,466 to 14,944 by parts)
   the knight stands above the strip's lower side, by up to 0.753 L; 452 of the 2,165 locked ticks he has less
   than the 3.0 L of BALANCE-feel.md l.176. The view's top stands at -19.50 L all that while: the map-edge hold
   (l.175, `camera_wall_overscan_L`; src/sim/rider/index.ts l.297 to l.302) is laid AFTER the keeping (l.290
   to l.296) and counts no strip, so at the top wall (its inner face at -18.0 L, read back from the hold: 19.50 less the
   1.5 L overscan) 2.17 L of the floor lies under the strip. iPad Runner: 93
   ticks under 3.0 L (least 2.970 L), the view's bottom held at +19.50. The riders' file, a reading of the
   plan (which of l.175 and l.176 yields at a wall under the strip). MY PICK: at the top wall the hold lets the
   view go on by the strip's height while a ring is locked (the void shown lies under the strip): the manager's.
2. THE CAMERA SWINGS IN THE WIDE RUNNER'S WARNING (MEASURED): the would-be spot (`ring.x`) jumps 1.99 L from
   one side of a prop to the other six times (ticks 12,664, 12,729, 12,734, 12,738, 12,761, 12,780) as the
   rider crosses its line; the shown ring and the camera glide after it (addendum 007 rule 6, glideRing,
   src/sim/boss/index.ts l.456) at up to 19.2 px a tick and turn about within a tick (the change of the camera's
   move 29.59 px at tick 12,739; the other seven rides 7.9 to 19.5 px). The boss's and the riders'.
3. THE SIDEWAYS LORD'S 2.837 L is at the ride's last ticks (28 ticks to 96,284), the zoom easing back after the
   lord is dead with the ring still called locked: the keeping eases out with the blend. No fault read in it.
4. THE SCREEN THROUGH A LORD'S FIGHT is `boss_bar/bar_giant` (17,106 ticks wide), then `bar_level_clear` 72:
   said as seen, the screens'.
5. PART OF THE BODY UNDER THE STRIP is counted by the body's circle against the strip's lower side: 96 to 623
   ticks a ride; in the sideways lord's 623 of 15,401.

(iv) THE WIND STILL (the Gargoyle Hound; the dev page, the real rules, seed 1)
MEASURED: `node src/scenes/level/dev/wind-still.mjs --body enemy_la1_gargoyle_hound` (exit 0; 71.77 s of the
clock, the hound 36 of 44 ticks into its tell, acts by the rules, card "Cut-in, Pack Flanker") and the same with
`--unhurt` (exit 0; 83.25 s, 36 of 44). Stills out/work/scene/wind/wind-wide-100.png, wind-wide-400.png,
wind-wide-unhurt-100.png, wind-wide-unhurt-400.png; their hashes in FACTS.json and FACTS-unhurt.json there.
WHAT I SEE, having looked at each:
- wind-wide-100: the dev field with no HUD; the knight in the middle with his sweep's white outline; one hound to
  his left a little larger than the five that walk, an orange wedge at its head; two props and a red pickup. At
  100 percent the wound-up hound is told from the others by the wedge alone; its greater size is hard to see.
- wind-wide-400: the wound-up hound is longer and lower than the walking ones below it, its nose toward the
  knight, the orange wedge under its nose; a pale cross (a blow's mark) lies over its middle and hides part of
  it: FAULT of this still, the body was hit in the tell (the reason `--unhurt` is there).
- wind-wide-unhurt-400: the wound-up hound clear of marks, top right: longer than the walkers, the orange wedge at
  its nose pointing at the knight, and a small dark red crescent with a white fleck on its back's rim that the
  walkers do not have. I cannot say from the still what the crescent is meant to be (FAULT: it reads as a wound,
  not a wind-up). A pale cross lies half over another hound, lower left. Every body is the stand-in shape (a
  grey oval with two spikes), not a painted one.
- wind-wide-unhurt-100: as the first, the wound-up hound right of the knight.

O850: THE TWO STAND-INS THE KIT ENDS (`level.number`, `level.enemy.health`)
NO RED COULD BE HAD, MEASURED: the door drops both by itself. New test tests/scenes/level/field-standins.test.ts,
green at once (`npx vitest run tests/scenes/level/field-standins.test.ts`, 5 passed): with no pack held both
ids stay on the list; with the committed public/assets/common/pack.json held and `installField()` run, both
leave `standInIdsLeft(land)` in every land and no other id moves; every case of the two rows has its painter;
the rows lay pictures and no stand-in shape; `LevelView.standIns()` names neither.
PICK (B), a question for you: the static list (standins.ts l.18, l.38, and STAND-INS.md) keeps both rows, as it
keeps every row that has a painter (the list says what the code can still draw where no pack is held; PARTS.json
is the register's). If "end the two rows" means the rows leave the static list too, say so: my pick is no.

BUILD-24: THE STRIKES OF TWO RIDES (the built page of main, `node out/work/scene/p5/strikes.mjs wide 3 still none <seed>`)
ON THE LANDED TREE 36e6bd11, MEASURED (mailed 10:05 PM MT): a worktree at 36e6bd11, `npm run build` exit 0,
`node out/work/scene/p5/strikes.mjs wide 60 still none 20261202 0 36e6bd11-every60` exit 0 (9:58 to 10:04 PM MT):
the same ride (43,076 steps to tick 42,651, clear), every step's state read on the built page: 466 strikes, 466
after a tell, 0 with no tell, 42 with a ground mark in the tell; page errors 0, picture faults 0. A QUICK ride:
a picture only every 60th tick (718 drawn), so it counts the state the page holds, not each picture. Its 14 rows
are the same as the two whole rides' below to the letter; of the hazards' rows one name differs (the Crossing
Pair's now carries `[mark lane]`), no count.
BEFORE IT, MEASURED, two whole rides of the judged wide ride (LA1.1, rider "none", seed 20261202, a picture every third
step), each exit 0: the first on the built page of fc03d98d, the second on main 5c18b0b9 (8:40 to 9:46 PM MT,
3,950 s). Each: 43,076 steps to tick 42,651, the run's clear (kills 6,223, run level 30), 14,223 pictures
drawn, picture faults 0, page errors 0.
    ride                 strikes   after a tell   with no tell   with a ground mark in the tell
    first (fc03d98d)     466       466            0              42
    second (5c18b0b9)    466       466            0              42
The 14 rows of strikes, the hazards' lives and the forms are the same in the two files to the letter (compared
as text). By body: the Boar Raider's Hook 78 regular, 2 event, 1 helper (tell 42 ticks); the Gargoyle Hound's
Cut-in 342 regular, 1 event (44); the Captain's Rally 5 (54) and Heavy Cleave 1 (57); the Giant Boar's Giant Hook 6
and G1 2 (54 to 66); the elite Hound's Crossing Pair 6 (51); the elite Boar's Raking Pair 2 (46); the Ogre's B1
13, B2 1, B3 6 (60 to 78). The 424 strikes with no ground mark in the tell are the regulars', the event's and
the helper's Hook and Cut-in, whose cards give the tell no mark (the body's wind-up is the tell: the still above).
The facts: out/work/scene/p5/<build>/P5-FACTS-wide-still-none-20261202.json, and eight stills of the second
ride (the tell and the strike of the event's Hook, the helper's Hook, the event's Cut-in, the elite's Raking
Pair), which I looked at in one sheet of cuts about the body at 200 percent (p5/5c18b0b9/sheet.png). WHAT I SEE:
painted bodies on the painted ground, the knight standing still (the ride's way) among gems and gold lying thick.
The event's Hook: a crowd of some fifteen Boar Raiders at the knight's left; WHICH one winds up I cannot tell in
the tell's cut (FAULT for the eye: no body stands out); a spark where it strikes. The helper's Hook: one raider
behind the knight, a great white flashed body at the right edge in the tell; in the strike the knight is all
white (his hurt flash) under a sweep's arc. The event's Cut-in: a grey hound above the knight, sparks on him;
in the strike the knight is white again with a figure "24" at his feet. The elite's Raking Pair: a pale red
lane on the ground under the knight in the tell, brighter in the strike: the one of the four whose tell reads
at once. The white flash hides the knight in two of the four strikes.

THE WHOLE RUN ON THIS REV
MEASURED on 5f463909 (scene-31 with main 36e6bd11, t36 landed, merged in; the code this rev hands), alone
but for the quick strike ride of 9:58 to 10:04 PM MT in another tree: `nice -n 15 npm test` (9:59 to 10:23 PM
MT) exit 0: the plan-values check and tsc clean, vitest 778 files passed of 778, 0 failed; 11,713 tests passed,
1 expected fail, 52 skipped, 9 todo. `npm run build` exit 0. PICKS of the scene 91 (`node tools/picks.mjs`, the
lines of src/scenes/level and tests/scenes/level; work/PICKS.md put back, not committed): none new in this rev.
The commit over it holds this report alone.

NOT DONE: nothing mended in the camera, the cue, the ring or the hold (each waits for a word); the HUD figures
are on 5c18b0b9's rides, not t36's; (6) and the rings are the app's core under node, not the built page (no
picture was drawn in them); the rings rode one seed and one fight each; O722 waits for the contract's rev; the
list of the report below stands (lordProps, the lord's boltLine, the Hook and Cut-in stills, O760, 6(b) in three windows).


## O845 with BUILD-36B: the camera, the marks and markers on the built page, the ring table, hudTop, the figures (written Dec 3, 8:46 PM MT by my clock)

THE ORDERS: the lead, 7:43, 8:06 and 8:14 PM MT (the manager's word BUILD-36B, 8:09 PM MT). NOTHING IS BUILT and
no file of the repo is touched: the scripts, their JSON and the stills are under out/work/scene/o845/ (git ignores
it); the one scratch test stood untracked in a worktree of main and is kept there as zz-o845.test.ts.txt.

HOW, MEASURED: the built page (dist/) of main 5c18b0b9, probe mode, the game; the capture agent's four judged
rides of that main (judged/la1-1-none-seed-20261202-<window>.json, recorded on 5cf870e5), each in its own window,
stepped to its end with no picture between, page errors 0, each ending on Victory:
- `node out/work/scene/o845/camera.mjs <window> <ride>` (7:48 to 7:58 PM MT, exit 0 four times): the arrivals.
- `node out/work/scene/o845/o845b.mjs <window> <ride> [step] [stop]` (8:31 to 8:34 PM MT, exit 0 four times, and
  three more to a step): every tick, for every boss, giant and named elite: its centre and circle against the
  rectangle shown (`state.view`), the strip, and the HUD-safe rectangle (the strip's lower edge + 0.30 L, the
  other three edges 0.50 L in: the data's views edge_marker_inset_below_top_hud_L and
  edge_marker_inset_sides_bottom_L, BALANCE-feel.md l.405); for every tell of it the ticks its mark stands (the
  rules' hazard of that body in its tell), how much of the mark is in the window and clear of the strip (41 to
  120 points of the shape; a lane's by its centre line), the ticks an attack-entry chevron stands and the ticks
  the boss's edge marker stands. `node out/work/scene/o845/summary.mjs` prints the lines below from the JSON.
- THE LIMIT OF IT: the page gives no call for the HUD's elements, so the chevron and the marker are counted BY
  THE SCREENS' RULE on the page's state (src/ui/edge-marker.ts l.109 bossMarker, l.196 entryChevrons; src/app/game.ts
  l.260 to l.285), not read from the drawn HUD; one still (below) shows the marker drawn at a tick the count says.
- "The strip" is the rules' own `view.base.hudTop` times the zoom (the boss's block, plain): 2.59 L wide, 3.21 L
  iPad, 5.96 L upright phone, 2.94 L sideways phone.
- `npx vitest run tests/scenes/level/zz-o845.test.ts` in the worktree (2 passed, 70 s): the ring table by the
  rules' own `ringFit`, and the figures of the wide ride through the scene's model.

### 1. A line a body and a window (the judged rides, LA1.1)
THE OGRE (boss, the last fight), HIS FIRST CHARGE TELL (card B1, 78 ticks, a lane):
| window | the tell's ticks | mark stands | mark in the window | mark clear of the strip | chevron | edge marker | his centre past an edge |
|---|---|---|---|---|---|---|---|
| wide | 41,572 to 41,650 | 78 | 78, whole | 78 | 0 | 0 | 0 |
| iPad | 41,599 to 41,677 | 78 | 78, whole | 78 | 0 | 0 | 0 |
| upright phone | 41,806 to 41,884 | 78 | 78, whole | 78 | 0 | 15 (ticks 41,816 to 41,830) | 0 (his circle across the left edge 19 ticks) |
| sideways phone | 41,953 to 42,031 | 78 | 78, whole | 78 | 0 | 0 | 0 |
So on the upright phone the lane's mark stands whole in the window for the whole tell; the marker stands for the
15 ticks his centre is outside the HUD-safe rectangle (within 0.50 L of the left edge) and not for the 4 more
his circle is across the edge with his centre inside the rectangle; no chevron stands at any tick.
ALL THE OGRE'S TELLS OF THE RIDE: wide 12 tells, 786 ticks; iPad 12, 780; upright 8, 534; sideways 9, 548: the
mark stands at every tick of every tell and some of it is in the window and clear of the strip at every tick
(least share clear at a tick: the Slam's cone, 0.68 wide, 0.84 upright, 0.75 sideways); chevron 0; marker 15
(upright, above) and 0. Outside his tells: upright 41 ticks outside the safe rectangle, marker 41 of 41, centre
past the edge 10 ticks; sideways 3 and 3; wide and iPad 0.
THE GIANT BOAR RAIDER (a boss fight that is not the last; form `giant`): wide 29 tells, 1,602 ticks; iPad 29,
1,602; upright 30, 1,638; sideways 32, 1,764: mark at every tick, in the window and clear of the strip at every
tick; chevron 0; in no tell is he outside the safe rectangle. Outside his tells, upright only: 52 ticks his
circle is across a side edge, 47 outside the safe rectangle, marker 47 of 47. He is under the strip at no tick
in any window.
THE CAPTAINS (named elites, two a ride). By l.127 the boss-icon marker is for "an active Boss, Lord, or Runner":
the screens' rule gives a Captain none (0 ticks) and gives him the gold guide arrow while that option is on.
| window | ticks alive | centre past an edge | centre under the strip | Heavy Cleave: tells, ticks, mark in window and clear | Heavy Cleave ticks outside the safe rectangle | Rally tells begun or run with his centre past an edge |
|---|---|---|---|---|---|---|
| wide | 27,320 | 7,115 | 2,742 | 15, 855, 855 | 0 | 13 of 54 |
| iPad | 30,599 | 9,967 | 4,271 | 16, 912, 912 | 1 | 17 of 61 |
| upright phone | 27,313 | 7,824 | 3,556 | 17, 969, 969 | 7 | 15 of 53 |
| sideways phone | 16,305 | 3,215 | 2,934 | 17, 969, 969 | 116 | 9 of 34 |
The Heavy Cleave is his strike that hurts: in no window does one begin or run with his centre past an edge, and
its cone is in the window and clear of the strip at every tick. The Shield-Wall Rally hurts nobody (a buff,
ENEMIES-elites.md l.568) and is the one he tells from past the edge and from under the strip. He goes as deep
as the strip is (deepest 2.59, 3.21, 5.93, 2.94 L above its lower edge).
NO OFF-SCREEN ATTACK IN THE MEASURE: in the four rides no tell of the Ogre or the Giant begins or runs with his
centre past an edge, so l.105's case (a strike that originates off screen) did not occur. If it did: STATED from
src/ui/edge-marker.ts l.196, the screens' rule lays a chevron only for the director's events (a hazard whose
`own.event` is stampede or ring), none for a boss's or a lord's lane. That is a gap against l.105 and l.127's
list ("Breaker Charge ... Lord strikes"), the screens', not built by me and not seen to bite in LA1.1.

THE CAPTAIN'S FIRST ARRIVAL (born at tick 5400 in all four), at the tick the rules call him on screen
(Enemy.onScreenTick, his circle's first crossing):
| window | edge | his centre | against the strip's lower edge | whole circle clear of the strip | first tell |
|---|---|---|---|---|---|
| wide | top | 0.39 L above the top edge (tick 5422) | 2.98 L above it | tick 5837, 6.92 s later | Shield-Wall Rally at tick 5681, his centre 0.23 L ABOVE the top edge |
| iPad | left | 0.35 L past the left edge (tick 5431), 1.30 L under the top | 1.90 L above it | tick 5537, 1.77 s later | tick 5603, 5.29 L below it |
| sideways phone | left | 0.35 L past the left edge (tick 5408), 2.32 L under the top | 0.62 L above it | tick 5426, 0.30 s later | tick 5432, 0.82 L below it |
| upright phone | right | 0.36 L past the right edge (tick 5408) | 4.28 L BELOW it: not under the strip | tick 5418 | Heavy Cleave at tick 5464, 6.20 L below it |
His circle is 0.43 L. The second Captain (ticks 23,333 to 23,714, the camera still easing back from a ring) comes
in at the bottom edge on wide, iPad and sideways phone and at the right edge on the upright phone: under no strip.
AGAINST THE GIANTS' PAINTER'S FIGURES (STATED by the lead: under the strip on iPad 3.70 L and upright phone
6.64 L; 0.43 L past the right edge on the sideways phone): mine differ. On these rides he is under the strip on
wide, iPad and sideways phone and not on the upright phone, and comes in at the left on the sideways phone.
WHY, in part: he reads another ride. Point 6 below finds his wide place in replays/la1-1-none-seed-0.json (a
computer's ride), not in the judged rides; a computer's ride shown in a phone's window is not that phone's own
camera (point 4). His iPad and phone figures I did not reproduce: UNKNOWN.

THE OGRE AT HIS FIRST CHARGE TELL (card B1), the first tick of the tell:
| window | tick | zoom | his centre | his circle (0.60 L) |
|---|---|---|---|---|
| upright phone | 41,806 | 1.00 | 0.69 L inside the LEFT edge | 0.09 L inside it |
| iPad | 41,599 | 1.03 | 5.34 L inside the left edge | inside |
| wide | 41,572 | 1.17 | 8.68 L inside the left edge | inside |
| sideways phone | 41,953 | 1.25 | 11.46 L inside the right edge | inside |
On the upright phone his circle is in view and his painted body is not: the painter's 0.61 L past the edge is his
picture's half width past a centre 0.69 L inside (STATED: 0.69 + 0.61 = 1.30 L, not measured by me). I read the
LEFT edge where the lead's mail says right.
At his birth (tick 41,746) his centre is 0.53 L inside the left edge and his circle 0.07 L past it.

THE STILLS, the interface on, looked at by me (sha256 from the file in its place, first 20 hex):
- o845-phoneUpright-tick41806-tell_..._ogre_3471 (7a91186dc0c8e4e116df): the Ogre at the left edge, cut by it
  through his left side; his red health mark pokes in from the edge; the Charge's lane runs from him up and right
  across the ring, its near corner out of view; the ring's left wall is cut by the left edge, its right wall is in
  view; the boss's plate and bar under the row. No edge marker is seen for him.
- o845-wide-tick5681-tell_..._captain_209 (dd4c0c455efca03aedfe): the Captain is NOT in the picture; two arcs of
  his Rally's mark come down from under the row beside the clock; a marker box and the gold chevrons stand under
  the row where he is.
- o845-wide-tick5422-onscreen (ff76ed9a53052a8c0f9c), o845-ipad-tick5431-onscreen (f8d149444d9be7a838ad): a
  sliver of him at the top (wide) and in the top left corner behind the experience bar (iPad), the gold chevrons
  by him and a marker box under the row.
- o845-phoneSideways-tick5408-onscreen (47c1729a86ecf8931f86): a sliver of him at the left edge beside the
  weapon slots, gold chevrons and a marker box by him.
- o845-phoneUpright-tick5408-onscreen (94e45450e98b41067416): a sliver of him at the right edge at the knight's
  height, far under the row, with the chevrons and the marker box.


MORE STILLS OF THIS MEASURE, the interface on, looked at by me:
- o845c-phoneUpright-...-step42545-tick41816-marker (de66187dd016c8043222): the Ogre half cut by the left edge
  in his tell; the lane's mark whole, from him up and right through the knight; THE MARKER IS DRAWN: a dark tile
  with a white chevron and a gold skull, lying over the Ogre's own legs, its chevron pointing UP and not at the
  edge he is cut by. FAULT as I see it (the screens'): a marker for a body in view covers the body.
- o845b-phoneUpright-...-step42574-tick41845-..._mid (2d18684806b93bc38363): the Ogre whole at the left, a
  figure 25 and his health mark over him, the lane whole.
- o845b-phoneUpright-...-step18451-tick18231-side_..._giant_boar_raider_814 (5c74893d7bfaedb1d869): the Giant
  0.59 L inside the left edge, his left third and half his health mark cut by it; the ring's left wall is past
  the left edge and its right wall is in view; no marker (his centre is inside the safe rectangle).
- o845b-phoneUpright-...-step7392-tick7272-under_..._captain_209 (99524322b2f85224eceb): the Captain at the
  lower edge of the strip beside the slot rows, his health mark over him in view; a stampede's lane across the
  field with its entry chevron tile at the left edge (the one chevron the screens lay).
- o845b-phoneUpright-...-step25201-tick24900-under_..._captain_875 (8d142be21eba2cc3a01c): the second Captain
  with his head and health mark behind the lower slot row, a crowd around him.

### 2. The ring table as built (BALANCE-feel.md l.141 to l.149)
MEASURED by the rules' own `ringFit` (src/sim/rider/index.ts l.121) on the four judged rides' start views, the
band counted (0.40 L a side, l.132) and hudTop the plain block; the 6 L rows MEASURED on the page besides
(both fights of each ride, the zoom at the ring's lock and its greatest: 1.17, 1.03, 1.00, 1.25):
| window | ring | zoom asked | cap | zoom taken | view (L) | clear height (L) | fits across | fits down | markers |
|---|---|---|---|---|---|---|---|---|---|
| wide | boss 6 L | 1.1736 | 1.25 | 1.1736 | 28.17 x 15.84 | 12.80 | yes | yes | 0 ticks in the ride |
| wide | lord 8 L | 1.5404 | 1.25 | 1.25 | 30.00 x 16.88 | 13.63 | yes | NO | not ridden |
| wide | runner 9 L | 1.7238 | 1.25 | 1.25 | 30.00 x 16.88 | 13.63 | yes | NO | not ridden |
| iPad | boss 6 L | 1.0338 | 1.25 | 1.0338 | 21.49 x 16.12 | 12.80 | yes | yes | 0 ticks |
| iPad | lord 8 L | 1.3569 | 1.25 | 1.25 | 25.98 x 19.49 | 15.48 | yes | NO | not ridden |
| iPad | runner 9 L | 1.5184 | 1.25 | 1.25 | 25.98 x 19.49 | 15.48 | yes | NO | not ridden |
| upright phone | boss 6 L | 1.0470 | 1.00 | 1.00 | 12.23 x 26.50 | 20.55 | NO (the floor's 12.0 L fits, the band does not) | yes | 88 ticks (Giant 47, Ogre 41) |
| upright phone | lord 8 L | 1.3742 | 1.00 | 1.00 | 12.23 x 26.50 | 20.55 | NO | yes | not ridden |
| upright phone | runner 9 L | 1.5378 | 1.00 | 1.00 | 12.23 x 26.50 | 20.55 | NO | yes | not ridden |
| sideways phone | boss 6 L | 1.3785 | 1.25 | 1.25 | 33.13 x 15.28 | 11.61 | yes | NO (0.39 L of the floor, 1.19 L with the band) | 3 ticks (Ogre) |
| sideways phone | lord 8 L | 1.8093 | 1.25 | 1.25 | 33.13 x 15.28 | 11.61 | yes | NO | not ridden |
| sideways phone | runner 9 L | 2.0247 | 1.25 | 1.25 | 33.13 x 15.28 | 11.61 | yes | NO | not ridden |
The manager's arithmetic agrees to the digit (1.17, 1.03, 1.38, a lord on the iPad 1.36). The markers follow
from where the body stands (the screens' rule, a row does not switch them): counted in the 6 L ring alone; no
lord's or runner's ring was ridden in this measure. Where the ring does not fit, what is built is l.176: the
rider's camera (src/sim/rider/index.ts, STATED) clamps the fitting axis and blends on the other.
WITH THE CAPTIONED NUMBER (arithmetic by the same formula from the screens' STATED numbers of 8:28 PM MT, not
run): a level's last fight on wide would ask 12.8 / (13.5 - 3.338) = 1.26, just over the cap of 1.25 (today 1.17
fits); the iPad 1.12 (fits); the sideways phone 1.53 (today 1.38, over the cap both ways); the upright phone
stays at 1.00. So the Ogre's ring stops fitting down on wide by 0.1 L once hudTop is the captioned block.

### 3. hudTop: what the camera reads today
STATED from the code: the rules' camera reads `state.view.base.hudTop` every tick (src/sim/rider/index.ts l.127
ringFit, l.286). The number comes ONCE AT THE RUN'S START (RunStart.view.hudTop, src/app/core.ts l.287
`hudTopShare(lay, textSizePct)`: the boss's block, plain) and again only with an input `view` (a window or a
Text-size change: core.ts l.889, l.1080; sim.ts l.185). So today it is one number a RUN, not one a fight; no
caption moves it; the captioned number is never taken. The scene reads the same number times the zoom
(src/scenes/level/model.ts l.488, l.1463, the coming cue) and takes whatever the state holds: it needs no
change when the app hands the fight's number in.

### 4. The two places at step 19264 of replays/la1-1-all-seed-0.json
MEASURED (`o845b.mjs phoneSideways|phoneUpright replays/la1-1-all-seed-0.json 19264 stop`, tick 18,802). THE
RIDE IS A COMPUTER'S (capRow computer, start view 24 x 13.5 L, hudTop 2.59): its camera holds 28.17 x 15.84 L at
zoom 1.17, and the scene covers a window of another shape with it (view.ts l.393, the greater of the two
scales). So the sideways window shows 28.17 x 12.99 L of it (1.43 L cut at the top and at the bottom) and the
upright window 7.31 x 15.84 L (10.43 L cut at each side): neither is that window's own camera.
- sideways (26c1655e7c455c850349 with the HUD, 8d5e63b5aa5a15bb5ad8 bare): the Giant (575.8 of 1,760 health)
  is 5.71 L under the window's top. With the HUD the gold figure 1223 over his health mark is hidden by the
  boss's bar, only its feet showing; bare, it stands whole between the knight and the mark. SEEN as the lead saw.
- upright (e9f0cca53bb5c47ac4bc, beeb8db5385e04312624): the Giant's centre is 0.63 L inside the window's right
  edge; his right side and the right half of his health mark are cut by it; the figure 1223 is whole at this
  tick, its last digit at the edge.
WHAT THE PLAN'S CAMERA RULE GIVES: nothing for a ride played in a window it was not ridden in; a phone's own
ride carries its own view (the judged rides above: the Giant under the strip at no tick, across a side edge 52
ticks on the upright phone). A figure under a HUD piece is point 5.

### 5. The figures (step 34882 of judged/la1-1-none-seed-20261202-wide.json)
(a) WHY NO FIGURE OVER THE CAPTAIN. MEASURED: the scratch test's watch of steps 34860 to 34890 and the page's
two stills at step 34882 (tick 34,459; b445dc744bfd09d84807 with the HUD, e267930554c354266421 bare). He is hit
at step 34876 (tick 34,453) by mutation_holy for 111.48, a Smite, and the scene lays the figure 111 that tick,
1.73 L above his centre, rising. At step 34882 it is 3.44 L under the window's top, and THE HUD'S LOWER SLOT ROW
COVERS IT (the rows end about 278 px, 3.48 L, under the top: read off the still). Bare, 111 stands whole over
his health mark. He himself is not under the rows: his centre is 5.33 L under the top and 2.73 L below the
strip's lower edge; his health mark shows just under the lower row. One line: the figure is drawn and the HUD
lies over it. To note with it: outside a boss fight the slot rows reach deeper (3.48 L) than the number the
camera calls the strip (2.59 L on wide).
(b) FIGURES ON ONE ANOTHER. THE PLAN HAS NO LINE for figures at one place (searched game-plan/ for the damage
numbers' rows: BALANCE-feel.md l.153 to l.161 sets the smallest sizes; GAME-PLAN-settings.md l.38 says which
hits show a figure: crits, Smite, evolved and boss hits by default). The scene's own rule, a PICK already
listed (src/scenes/level/model.ts, the figures): one body wears one figure and its hits are added to it;
figures of different bodies are not kept apart. COUNT, MEASURED in that ride (the scene's model's `number`
items at every tick, each boxed by the painter's sums of src/world/marks/field.ts: its digits' count times the
digit step wide, a digit tall): 694 figures in the window in the ride; 84 of them touch another figure's box at
some tick; 1,117 of the 22,774 ticks with a figure hold a touching pair; at most 13 figures at once and at most
8 touching at once (tick 40,264). At step 34882 the stills show them: 7 over 7 over 11 on one another by the
Boar Raider, and a 7 and a 3 side by side that read as 73 (the lead's "7, 73, 11"). LIMIT: no painter is
registered in node, so a figure's height over a health mark is the stand-in's there; the page's may differ by
the mark's height.

### 6. The Captain at the wide window's top right corner (the lead, 8:41 PM MT)
The ride is replays/la1-1-none-seed-0.json (a computer's; found by trying step 5551 in the four la1-1 rides of
main: in the others he is elsewhere). MEASURED (`o845b.mjs wide replays/la1-1-none-seed-0.json 5551 stop`,
errors 0): Captain 275, born at tick 5400; the rules call him on screen at tick 5415, 0.94 L inside the right
edge and 0.39 L above the top edge; at step 5551 (tick 5431) his centre is 0.56 L inside the right edge, 0.49 L
under the top edge and 2.11 L ABOVE the strip's lower edge: under the strip, in the corner. Of his first 32
ticks his centre is past an edge 24 and under the strip 8, outside the HUD-safe rectangle all 32.
THE MARKER: the boss-icon edge marker stands 0 of 32 ticks. He is a named elite, and l.127 gives that marker to
"an active Boss, Lord, or Runner"; the screens' rule follows it. What stands for him, SEEN in the still with
the HUD (66d605507836e64fb522; bare 05ba6167da5cf5bf42bd): his feet poke in at the very corner over the end of
the experience bar; under the Pause box a dim guide-arrow tile with a small chevron pointing up at him (the
HUD's, with the guide arrows on), and under it the scene's gold double chevron (the coming cue), pointing down
into the field. Bare, the double chevron alone. So: under the strip he has the gold arrow and the cue, and no
boss marker; a giant of a boss fight would have the boss marker there (the rule counts the strip: its safe
rectangle begins 0.30 L under it), but in the four judged rides no Giant or Ogre is under the strip at any tick.

WHAT THE PLAN'S CAMERA RULE GIVES THERE
1. The Ogre, upright phone. game-plan/BALANCE-feel.md l.137 and l.176: the camera "never zooms out", "follows the
   knight normally inside the ring, and uses HUD-safe edge markers for anything beyond the side edges"; the table,
   l.146: "Floor fits (12.0 L)", edge markers "Yes (when off-centre)". The window is 6.11 L to a side (l.103) and
   the wall line is 6.00 L from the ring's middle (l.132), and a boss enters at the ring's wall
   (ENEMIES-bosses.md l.79). So the plan's camera, exactly followed, shows a boss on the wall line with his centre
   0.11 L inside the edge when the knight is at the ring's middle: the picture measured here (0.69 L) is the
   plan's rule and kinder than its middle case. The marker's border (l.405) is 0.50 L inside the edge and a marker
   is pinned for a centre OUTSIDE it: at 0.69 L he is inside it and gets none; at the middle case he would get
   one. No line of the plan keeps a boss's painted body inside the upright phone's window.
2. The Captain. ENEMIES-elites.md l.18: an elite "enters from an unblocked camera edge" with a gold edge arrow.
   BALANCE-feel.md l.398: the spawn band is past the visible screen edge. l.404: the logical camera rectangle
   takes in "the area beneath the top HUD strip". l.405: the marker's border is 0.30 L below the strip. l.172 to
   l.174: the camera rests on the knight, leads him and catches up; no line turns it to a body that arrives. So
   the plan's camera, exactly followed, lets an elite come in at the top edge, or at a side within the strip's
   depth, under the HUD: what the player is given is the gold arrow and the marker. Both are seen in all four.
3. NOT the camera's, named because the same measure shows it: on wide the Captain's first tell starts with his
   centre 0.23 L above the top edge, behind the row (he follows a rider riding away; by the rules he is on screen
   since tick 5422, his circle 0.20 L inside). BALANCE-feel.md l.105 forbids "regular enemies" a tell off screen
   and names "only bosses, lords, and authored cross-screen events" as the ones that may begin off screen. Whose:
   the elites' rules, not the scene's. Not measured further.


4. ADDED with BUILD-36B's quotes: l.137 and l.127 are kept on the upright phone as measured (zoom 1.00 in both
   fights; the marker stands at every tick the Ogre's or the Giant's centre is outside the HUD-safe rectangle,
   88 of 88). l.105's chevron is not built for a boss's lane (the screens') and was not called for in LA1.1.

WAYS ON, none built (each changes the plan's camera or its spawn rule: the lead's word first)
- (a) Leave the camera; count the strip's depth out of the "unblocked" edges of an arrival (the rules' spawn
  place, the director's and the elites'). The smallest change, and none to the camera. MY PICK if one is wanted.
- (b) Leave everything; the marker and the arrow are the plan's answer (what stands now).
- (c) The upright phone's Ogre: pin a marker by the painted body's side and not the centre (the screens'), or
  hold the camera on the ring's middle across the narrow side in a boss fight (the rider's step; against l.137).

## SCENE clip rev 1: the walls' clip of a mark's picture, A STAND-IN in front of a wall (written Dec 3, 8:26 PM MT by my clock)

THE ORDER (the lead, 5:31 PM and 6:31 PM MT): "The scene cuts the mark's picture at the same walls ... say
whether the cut is exact or a stand-in"; "a stand-in never less than what hurts, named so in its report".
THE ANSWER: A STAND-IN. On a way no wall stands in, the cut is exact (the mark's own rim). In front of a wall
the picture is cut in slices of a turn's 240th part, each slice reaching as far as the farther of the wall's
face at its two sides: so the shown mark is never less than what hurts and is more than it only inside a
wall's body. MEASURED below: places that hurt and are not shown 0; places shown that do not hurt, on the
floor 0.

THE SHAS, on agent/scene-clip: e555d9c2 is the clip's code and test. Under it: rev 14 (agent/scene-30) and
the contract's key agent/integration 90b093df (merge 9bc2b9f5: `clipCuts`, `clipWalls`, `clipCentre` with a
sector's centre), which trial t36 holds. 409c96ad990822d1b3c5fb1ad913986c1802612e is the merge of main
5c18b0b9 (T35), no conflict: THE TREE THAT WAS RUN WHOLE. Over it only rev 14's report (merge fbf6b4cf) and
this section, no code: the sha handed in is named in the mail. The clip cannot stand without the key: it
lands with 90b093df or after it, never before (the lead: "none lands a reader before the key"). Rev 14 does
not need the clip. J LANES 0393820e (the lead, 7:43 PM MT: "the clip needs J LANES, which is in t36") is NOT
in this branch: it is not on main, and my branch merges main only. Nothing of the clip reads a box's lane.

WHAT IT HOLDS
- src/scenes/level/wall-clip.ts (new): `wallCut(cx, cy, r, solids, dir, half)`: null = whole, [] = the
  middle stands in a wall, else pieces {from, to, r} rising with no gap between them. A round mark, a ring
  and a sector of half a turn or more: once round. A narrower sector: across its own wedge. Each wall's
  side is asked once of the contract's `firstHit` with radius 0, the question the rules ask; at a wall's
  silhouette the tangent's length. `inCut(pieces, cx, cy, x, y)`: a place is in the mark where any piece
  holds it. `SLICES_A_TURN` 240 and `SIDE_HAIR` are the picture's own (no number of the game).
- kinds.ts: DrawItem `cut`, the scene's own until WorldItem.cut is in src/contracts/world.ts (the lead's
  YES of 6:31 PM MT; the contract's agent holds my words for his rev for t37).
- model.ts: `clipWalls(state)` once a tick; a hazard's item carries `cut` only where the rules cut:
  `clip === 'walls'`, not a shot, shape circle, ring or sector, and the printed middle equal to
  `clipCentre(shape)`. Anything else is laid whole.
- in-mark.ts: `inHazardItem` reads `cut` (the contract's agent, 6:53 PM MT, STATED by him: his box-readers
  through my model, 0 differ of 165,832 and 0 of 140,572 places).
- table.ts: the stand-in's draw lays a wedge a piece; and the PICK below.
- dev/dev.ts `loadClip`, dev/clip-still.mjs: the stills.
- tests/scenes/level/wall-clip.test.ts (24 tests).

PICK (1 new; the scene's count 91): table.ts `WALL_SOLID`, l.983. A solid of class `wall` is drawn by the
scene's own stand-in as a Long solid (a spine) or a Small one (round). Before, the scene's draw THREW on it
("The scene has no row for the solid class "wall""): no map with a wall could be drawn at all. No painter
is asked for it and SOLID_CLASSES is unchanged (the floors' painter's test reads that list). Easiest to
undo: one row.

MEASURED (on e555d9c2 where no other sha is named)
- `WALL_CLIP_OUT=1 npx vitest run tests/scenes/level/wall-clip.test.ts`: 24 passed. Its lattice (a step of
  U/4, 5,325 places a mark, 12 lays of walls, a circle, a ring, a tell and 8 sectors each) against the
  contract's `clipCuts`: missed 0 in every row; farthest shown place from a wall 0.000 U.
- By hand at a step of U/16 (about 83,490 places, 12 lays): missed 0 in every lay; shown and not hurting 7
  to 284 places, every one inside a wall's body; on the floor 0. At 720 slices: over 3 to 105, floor 0.
  240 was taken: pieces 16 to 241 a mark.
- The subset (the scene's, the marks', the effects', the rider's, the floors', capture, app; 124 files,
  with `--testTimeout 120000` because the page ride held the machine): 123 passed, 1 failed, 1508 tests
  passed. The one: tests/world/effects/rings.test.ts, red on my tree without the effects' pair 06ba4ccb
  (known since rev 12; main holds the pair now, and the file is green in the whole run below).
- `npm run build` on 409c96ad: MEASURED 8:06 PM MT, exit 0 (outside addresses that could be loaded 0).
- WHOLE RUN, MEASURED: `nice -n 15 npm test` on 409c96ad itself, alone, 8:06 to 8:25 PM MT, exit 0.
      Test Files  752 passed (752)
      Tests  11330 passed | 1 expected fail | 52 skipped | 9 todo (11392); vitest's own 1157.09s
  plan-values check and tsc --noEmit: its first two steps, passed. tests/ui/paint-clip.test.ts, the one
  time-limit red of rev 14's run under load, is green in it.
- PICKS of the scene: MEASURED 91 by tools/picks.mjs on 409c96ad.
- src/data/MANIFEST.json: not moved by me; whatever of it moved came with main's merge and the key's.

THE STILLS (out/work/scene/clip/, FACTS.json beside them with each sha256; made by dev/clip-still.mjs on a
laid scene, not a ride: no rule of today lays a wall, see NEEDS). Each a pair, keyed and whole, at 100 and
200 percent. Looked at by me at 200 percent:
- round, keyed: the disc ends along the wall's face and a wedge of shadow lies behind the post; nothing of
  the mark behind the wall. FAULTS: no rim line on a cut mark; a saw-tooth stair along the wall's face,
  lying on the wall's rim; sparse dark specks along the slices' seams.
- ring (a tell), keyed: the band and the growing fill are cut the same way; the same faults.
- sector, keyed: the wedge pointing down ends at the wall; the teeth are plainest at its right side.
- the whole pair of each: the mark painted over wall and post, with its rim line.
- pixels of the cut that differ within a pair: 194,452, 190,856 and 123,152 of 1,018,080.

NEEDS, none read by guessing
1. WorldItem.cut in src/contracts/world.ts (the contract's agent, for t37). Until a painter reads it he
   paints the mark whole: on the page the marks' painter paints a hazard, so THE PAGE SHOWS NO CUT YET
   (STATED; whole is more than what hurts, never less). The marks' painter is told in a low mail.
2. No rule of src/sim lays a solid of class `wall` or a hazard with `clip: 'walls'` today (STATED by grep
   on e555d9c2): the clip is proved on laid scenes only. A ride's still waits for the first maker.
3. A solid of class `gate` still throws in the scene's draw: no row, no word of the plan for its picture.
4. A mark printed off what hurts (a footprint whose middle is not `clipCentre`) with the key is laid whole:
   the contract gives no middle to cut the print from.
5. A capsule and a box with the key: the contract cuts nothing there (clip.ts), and so does the scene.

NOT DONE: an exact cut (a polygon along the wall's face in place of slices); the rim line of a cut mark;
a wall's own picture (the stand-in draws it as a Long or a Small solid).

## SCENE 29 rev 14: Reduce Motion's bit on every spark and ring (O817) (written Dec 3, 8:07 PM MT by my clock)

THE SHAS, on agent/scene-30 (agent/scene-29 stays at rev 13 922d02aa, which trial t36 holds):
- 8929a809: the order of 6:12 PM MT (O817). src/scenes/level/model.ts: the going's cue and the coming's cue
  (kind `ring`, looks `going` and `coming`), the two rings the model lays itself, carry FLAG.reduceMotion
  while the option is on. src/scenes/level/kinds.ts: the bit's doc says so. New test
  tests/scenes/level/reduce-motion.test.ts (3 tests): every item of the kinds spark, ring and burst of a
  ride with the option on carries the bit, and none with it off.
- 0c0fe822: tests only. tests/scenes/level/rider-rise-fall.test.ts and since-end.test.ts: the two tests
  that ride the real rules to a death get the long test's time (LONG_TEST_MS, 60 s; no number of the game).
  MEASURED under the page ride's load: 4.8 s and 3.5 s of the 5 s limit, red by the limit alone.

RED FIRST, MEASURED before the fix: `npx vitest run tests/scenes/level/reduce-motion.test.ts`: 2 of 3 failed
(the going's cue and the coming's cue with the option on and no bit). The third passed: the sparks (the
Smite's with them), the burst and a heal's ring have carried the bit since rev 10 afa4a3b4. That rev was
not on main fc03d98d (it is on 5c18b0b9): STATED, why the effects' painter still saw the rays on the copy then up.
After the fix: reduce-motion, going, coming, marks-held, seam-rider: 5 files, 43 passed, 0 failed.

A CLASS ADDED TO WHAT ANOTHER PART READS (the lead's rule of 6:36 PM MT): the items of kind `ring` with
look `going` and `coming` now carry FLAG.reduceMotion. The marks' painter paints them: told in the rev's mail.

- db21a7959cfe3ebda7740ae53fe92e611632181c: the merge of main 5c18b0b9 (T35), no conflict. Main holds the
  effects' pair 06ba4ccb and WEAPONS 13 b015c8b6 now, so no scratch is needed: the run is on the branch itself.
  The sha handed in is the one commit over it that holds this report and no code (named in the mail).

WHOLE RUN, MEASURED: `nice -n 15 npm test` on db21a795 itself, 7:44 to 8:05 PM MT, exit 1.
    Test Files  1 failed | 747 passed (748)
    Tests  1 failed | 11276 passed | 1 expected fail | 51 skipped | 9 todo (11338); vitest's own 1250.70s
  THE ONE RED IS A TIME LIMIT, named with both times (the lead's line of 7:43 PM MT): tests/ui/paint-clip.test.ts,
  "in every carried file with a window that cuts ...", "Test timed out in 5000ms" at 5358 ms. The run was NOT
  alone: my four page rides for O845 ran beside it from 7:48 to 7:58 PM MT (Chromium on three of the four cores).
  Run again alone on the same sha at 8:05 PM MT (`nice -n 15 npx vitest run tests/ui/paint-clip.test.ts`):
  1 file, 3 passed, 0 failed, that test 2723 ms. Not the scene's file; the file is one of the five the lead named.
  No other file failed. A second whole run was not made (the lead: no whole run to pass the time).
plan-values check and tsc --noEmit: the first two steps of that run, passed (it reached vitest).
`npm run build` on db21a795: MEASURED 8:06 PM MT, exit 0 (outside addresses that could be loaded 0).
PICKS of the scene: MEASURED 90 by tools/picks.mjs (no new one).
src/data/MANIFEST.json: not moved by me; whatever of it moved came with main's merge.

OWED, closed by this sha: O817 8929a809.
NOT DONE in rev 14: nothing of the order is left out. The bit is laid on the item; what a painter does
with it is the painter's (STATED: the effects' and the marks' painters read it; not measured by me).

## SCENE 29 rev 13, its whole runs, the two lanes' tests and the hair (written Dec 3, 6:30 PM MT by my clock)

THE SHAS, all on agent/scene-29 over main fc03d98d:
- bac3f60a: rev 13's code and its own tests (the section under this one).
- 5c1efe1b, d67ef210: tests only. tests/scenes/level/lane-read.ts (new, no test of its own): a live lane's
  item held against the cut, a round lane as before, a square one by its rectangle (the cut to the far flat
  end; the two ends the capsule that lies in what is left, or one place where less is left than it is wide;
  nothing left = the far end's middle, no width). lane-ride.test.ts and stampede.test.ts read it.
  lane-ride.test.ts l.74 (the boss's builder, 5:54 PM MT): what of the body hurts reaches the lane's back
  edge; his drawn circle may still stand behind a lane that starts at his front.
- 45e74f5dde083b97c193da6fe4e2c05979fb0f72: the hair, its own commit, tests/scenes/level/stampede.test.ts
  alone (the lead's ruling of 6:12 PM MT): "never grows back" and "something is cut" take a rounding of the
  sum, ROUNDING_L = 1e-9 L, with its reason in the test. It sits on rev 13, not on rev 12 53a3a8da: rev 13
  holds the file (a box's kept lane is no longer "the far end where it was", so the two live branches of
  that test read lane-read.ts), and a hair cut on rev 12 would not merge with it.
WHY THE TESTS MOVED WITH REV 13: with the boss's and the roles' lanes carried as boxes (agent/boss-lanes
0393820e, agent/boss-2 c889fb69, neither on main) a lane cut to less than it is wide is now the rectangle
that is left, its two ends one place. MEASURED before the tests moved: the boss's own line laid over
0393820e + rev 13 went red at tick 377 (the item's x2, y2 no longer the lane's far end).

WHOLE RUN 1, MEASURED: `nice -n 15 npm test`, alone, 5:45 to 6:04 PM MT, scratch 626a4ef9 (never pushed) =
main fc03d98d + bac3f60a + WORLD 13 rev 2 06ba4ccb (the effects' pair, which rev 12's `reviveFloor` needs)
+ WEAPONS 13 b015c8b6, merged in that order, no conflict.
    exit 0; vitest's own 1141.36s
    Test Files  722 passed (722)
    Tests       10996 passed | 1 expected fail | 51 skipped | 12 todo (11060)
WHOLE RUN 2, MEASURED: the same command, alone, 6:08 to 6:27 PM MT, scratch 6fa2fe68 (never pushed) =
agent/boss-2 507abdd3 (code c889fb69) + agent/boss-lanes 0393820e + d67ef210 + 06ba4ccb + b015c8b6, merged
in that order, no conflict.
    exit 1; vitest's own 1130.36s
    Test Files  9 failed | 719 passed (728)
    Tests       10915 passed | 1 expected fail | 51 skipped | 12 todo (10979); no test failed
    the 9: tests/bots/{bands,elites,levels,plan,policy,record,riders,run,solids}.test.ts, each at its
    import: "ENOENT ... research/round8/model/balance_model_corrected_output.txt". A FAULT OF MY SCRATCH,
    not of a rev: the new worktree was laid without the three research files the sparse set names.
    After that file was checked out, on the same scratch: `nice -n 15 npx vitest run tests/bots`: 12 files,
    165 passed, 0 failed (68 s). So every file of the run passed, 9 of them in a second step. NOT one
    unbroken green run: said as it is.
tsc --noEmit: the second step of both runs, passed in both (each reached vitest).
THE HAIR'S FILE, MEASURED after both runs, 45e74f5d: `npx vitest run tests/scenes/level/stampede.test.ts`
on my tree (fc03d98d, c889fb69 absent): 2 of 2 passed. 45e74f5d + c889fb69 (scratch 586ff9f6):
stampede and lane-ride, 2 files, 4 passed. 6fa2fe68 + 45e74f5d: stampede, lane-ride, box-square, 3 files,
15 passed. No whole run holds 45e74f5d (the lead: "by a path check, no whole run of its own").
`npm run build` on 45e74f5d's tree: MEASURED exit 0 (paths not relative 0, outside addresses that could be
loaded 0). PICKS of the scene: 90.

THE ORDER OF LANDING: rev 13 (45e74f5d) with or before the boss's 0393820e and the roles' c889fb69, never
after: without rev 13 their one line each is red; rev 13 without them is green (run 1; the two tests on my
tree). The marks' painter (6:08 PM MT, STATED by him): his rev on agent/world-marks-stampede eecce9f6 reads
the row's size2 and angle; without it the drum, the Wheel and the Gore are painted 0.161 L and 0.217 L
outside the card (more than hurts, never less).

OWED, closed by these shas: O809 (the hair) 45e74f5d. NOT in rev 13: O817, the lead's order of 6:12 PM MT
(FLAG.reduceMotion on every spark and ring): rev 13's whole run had begun; it is the next rev's, red
first. BUILD-24's wind-still on fc03d98d: after this mail.
FROM THE LORDS (LORD 23 13c6c830, not on main; 6:16 PM MT, STATED): a lord's live boltLine is `once` with
the line or its front as Hazard.shape, no swept shot; the scene's GROUND_AND_SHOT would list it as a shot
too. Not looked at yet: for the rev that takes `lordProps`.

## SCENE 29 rev 13 (written Dec 3, 5:44 PM MT by my clock): the box readers' table's two rows of the scene

The order: the lead's mails of Dec 3, 5:27 PM MT (the table, rows (2) and (3) of the scene, and the 22
lines) and 5:31 PM MT ("a box's item with square ends in inHazardItem; laneOf for a box not longer than
wide, with size2 and angle as the marks' painter asks, red first"). Base: main fc03d98d (merge fdc65fa9).

WHAT IT HOLDS
- `src/scenes/level/footprint.ts`, `Lane`: two more, `half` (half the length of a box's rectangle, flat end
  to flat end) and `way` (the direction of its length, radians, atan2 of src/core/math.ts). 0 or absent =
  round ends or a point. Optional, because a reader outside the scene writes a Lane with five fields
  (tests/sim/integration/box-readers.test.ts on agent/integration e16c82c2, STATED).
- `laneOf`: a box says its rectangle whole. Longer than wide: the capsule that lies in it, as before, with
  half and way. Not longer than wide: the two ends are one place, the box's middle, r its half width, half
  and way its length and turn (the marks' painter's ask, the lead's mail of 5:05 PM MT). The PICK that read
  such a box as a square is gone with its doc.
- `keptLane`: a square lane is cut along its own way (its ends may be one place); what is kept is the
  rectangle from the cut to the far flat end, said as laneOf says a box, also where less is left than the
  lane is wide. Nothing left = the far end's middle, r 0 (as a box with no length). A capsule: unchanged.
- `model.ts`: a lane's row carries `size2` = half and `angle` = way (0 and 0 on a capsule; the look stays
  'capsule'). A weapon's box with no length has size 0 (the hazard's reading, now the weapon's too).
- `in-mark.ts`, `inHazardItem`: a lane's item with `size2 > 0` is its rectangle, square ends and corners;
  else the round stretch as before.
- `table.ts` (the stand-in): a square lane, its warning and a weapon's box are drawn as the rectangle.
- tests: `tests/scenes/level/box-square.test.ts` (new, 11), `box-no-length.test.ts` (one changed, one new).

RED FIRST, MEASURED: `npx vitest run tests/scenes/level/box-square.test.ts` before any code of the rev:
8 failed, 3 passed (11). The weapon's box with no length: 1 failed before its line. After: box-square,
box-no-length and hazard-mark 24 passed; box-no-length and weapon-shapes 12 passed.

THE COUNTS, MEASURED (the test's own lattice: unit settingNumber('rider_hurt_radius_L'), 8 ways, sizes
[8,1] [6,2] [3,3] [2,3] [1,4] in units, the reference src/sim/rider/geometry.ts boxTouchesRider with
radius 0, the rim within a hair left out; one run with the counts printed, the print not committed):
- laneOf's rectangle against the box: 153,202 places asked, 9,523 inside, 0 missed, 0 over. The same boxes
  read by the two ends alone, boxes not longer than wide: 70,286 asked, 181 missed, 4,359 over.
- the model's item read by inHazardItem: 462,102 asked, 28,569 inside, 0 missed, 0 over. Round ends on the
  long boxes: 251,244 asked, 618 missed, 0 over. Not longer than wide read as before: 210,858 asked, 1,647
  missed, 7,488 over.
- keptLane's kept rectangle: 847,320 asked, 57,206 inside, 0 missed, 0 over; 56 remainders shorter than
  wide. Those read by the two ends alone: 101,040 asked, 107 missed, 3,699 over.

THE TABLE'S TEST AS THE PROOF, MEASURED: origin/agent/integration e16c82c2's
tests/sim/integration/box-readers.test.ts copied into the tree for the run and taken out again (never
committed), BOX_READERS_OUT read. 9 passed both times.
- as it is: inHazardItem, boxes longer than wide 165,832 asked, 412 differ (412 missed, 0 over); not longer
  than wide 140,572 asked, 6,100 differ (1,098 missed, 5,002 over). The same numbers as before rev 13,
  because that test makes its item itself (its l.154 to l.157: x, y, x2, y2, size) and says no size2.
- with that one line saying `size2: lane.half, angle: lane.way` (what the model's row carries): 0 differ,
  0 missed, 0 over on both rows. NEED of the integration's: that line, or the item taken from the model.
- its rows "laneOf + marks fill squared" put the marks' fill together from the two ends (its l.138 to
  l.153): a square box turned 33,596 asked, 868 differ (370 missed, 498 over); shorter than wide 87,092
  asked, 8,220 differ (60 missed, 8,160 over); both unchanged by rev 13 and both the reading by ends. They
  read 0 when the fill is taken from size2 and angle, which is the marks' painter's next rev (his ask), not
  the scene's. keptLane's row: 80 asked, 0 differ, as before.

THE 22 LINES, the scene's two (STATED from the code, pinned by tests):
- footprint.ts `isShot` (`s.kind === 'capsule'`): a missile is a disk swept over the tick, which is a
  capsule by its making; a box stands where it is laid. A live `once` box is ground and is drawn as a lane
  (box-square.test.ts, "a live once box is ground, never a shot": MEASURED green). A box never reaches the
  shot's row.
- model.ts, the shot's row (`s.kind === 'capsule'` after isShot): reached only where isShot said yes, so a
  box never reaches it. `boltLine` with a box as the flying shape lists the ground alone (same test).
If the rules ever fly a box as a missile, isShot is the one line to open; nothing does on main (STATED).

THE BOSS'S CRACK (boss_builder's mail of 5:18 PM MT, agent/boss-lanes, read not merged): a live hazard with
mark `lane` whose shape is the stand-in capsule, along or across the rectangle, keeps its printed lane
whole: keptLane takes nothing where the hurt shape's back lies at or behind the lane's back edge
(box-square.test.ts, two cases, MEASURED green). No look of the scene breaks. NOT MEASURED on a ride: the
branch is not on main.

WHAT A READER OF A LANE'S ROW MUST KNOW
- Every box's row says `size2` (half length) and `angle` (way) now, on boxes longer than wide too. The key
  is `size2 > 0`, never "the two ends are one place": a square box turned has its two ends a rounding apart
  (MEASURED: the table's 3.55e-15 L is that kind of distance).
- A reader of the two ends alone (the marks' painter today, src/world/marks/paint.ts CARD_OF.capsule:
  STATED) paints as before rev 13 on boxes longer than wide and on a square not turned, and on the rest a
  square 2w by 2w not turned: over along the lane, short at the corners where turned. That is not less
  than before rev 13 on any box (the ends and r of laneOf are the same as before; only the cut's remainder
  shorter than wide moved, from the far end's square to the middle of what is left).
- A cut that lands exactly on the far flat end leaves a point, r 0.

MEASURED on the rev's tree: tsc --noEmit exit 0. The scene's subset (tests/scenes/level, no-clock,
engine-math, world/marks, world/effects, the door's sheet, capture, app, world/rider, the boss's way out):
118 files, 1,444 passed, 1 expected fail, 1 failed in 119 s: tests/world/effects/rings.test.ts l.60, the
effects' list without `reviveFloor`. It is rev 12's, not rev 13's: rev 12 put `reviveFloor` into the
scene's list and the effects' pair that answers it is on agent/world-sheets, not on main (the same file
on fc03d98d alone: MEASURED 19 passed). The whole run is therefore on a scratch with that pair, as rev
12's was (the section above this one, when it is run). PICKS of the scene: 90 (91 less laneOf's).

NOT DONE: the contract's `mark` doc in src/contracts/world.ts (l.232 to l.240) does not say size2 and angle
on a lane's row (not mine: asked of the lead). The holed shape (HazardShape 'holed') is not read by the
scene. Hazard.clip: not begun, the key is on no branch yet (MEASURED 5:44 PM MT: `git grep clip` over
origin/agent/contract, contract-3, contract-3a2 src/sim/contract finds no key). The page ride: waits for
the main that holds t35.

## SCENE 29 rev 12, its whole run (written Dec 3, 5:25 PM MT by my clock)

MEASURED: `nice -n 15 npm test` (the plan-values check, tsc --noEmit, vitest run), alone on the machine, in
a scratch tree that is never pushed: trial/t34 5e001e6f + rev 12 295f46dc (code c74f5cbd) + WORLD 13 rev 2
06ba4ccb (origin/agent/world-sheets, which holds the effects' pair) + WEAPONS 13 b015c8b6, merged in that
order with no conflict (scratch 13e281f8). No tip mail named a main; this is the set the lead's mail of
5:01 PM MT names for the trial after t34.
    exit 0; 1157 s by the shell, vitest's own 1148.91s
    Test Files  721 passed (721)
    Tests       10984 passed | 1 expected fail | 51 skipped | 12 todo (11048)
    red files   none
tsc --noEmit is the second step of that command and passed (the run reached vitest). `npm run build`:
MEASURED exit 0 on the rev's own tree at c74f5cbd (22 s; paths not relative 0, outside addresses that could
be loaded 0); NOT run on the scratch.
BUILD-36, the lead's question of 5:01 PM MT, answered in the mail: footprint.ts `laneOf` sets where a
lane's two ends lie and its half width, from the printed shape (Hazard.mark.shape where a mark that is not
`none` stands, else Hazard.shape): a capsule as it is, a contract box as the capsule lying in it end to
end, which the marks' painter squares back to the box; `keptLane` moves the first end at the cut. With the
card's rectangle carried as the contract's box in the mark, the ends are right with no change of mine.
NOT IN REV 12: a box shorter than it is wide (still a square 2w by 2w, footprint.ts l.71's PICK); rev 12
holds the box with no length alone. It is the next rev's, a test red first.

## BUILD-32B 6(b) (written Dec 3, 4:50 PM MT by my clock): what the interface's pieces hide of a danger mark under the top strip, sideways phone, a ring's fight, the built page

UNKNOWN until now; MEASURED here. No code of the game is changed by it.
THE RIDE: LA1.1, window phoneSideways 2556x1179, the bots' rider "none" kept alive, seed 20261202, made in
node by the real rules (44,998 steps, world tick 44,371, route clear) and played from its replay on the
built page (dist/) of c74f5cbd, probe mode, the game; page errors 0. (The rider "all" on the same seed:
2,222 ticks of a ring's fight and no ground mark reached the strip's band, so that ride shows nothing.)
THE MEASURE (out/work/scene/p5/hud-hide.mjs and hud-hide.py, git-ignored, as the other rides of p5): at
every tick of a fight with a ring (8,453 ticks) every hazard the scene lays on the ground is asked how much
of its printed shape lies in the strip's band, by the rider's reader `shapeGap`; 5 hazards had a part
there, and each is shown at its worst tick twice, with the interface and without. A pixel "under a piece"
is one where the two pictures differ. The shape's pixels are counted by `shapeGap` at each pixel's middle
(the shape that is printed; the painter's outset about it is not counted). STATED: the picture's middle is
the view's middle (model.ts l.930 to l.937); a shake would move it by some pixels.
THE STRIP: `view.base.hudTop` times the zoom = 283.5 px of 1,179 (24.0%); the zoom in the ring 1.25.
THE PIECES: the two pictures differ on rows 36 to 356. In the band (rows 0 to 283) on 294,915 of 725,904
pixels (40.6% at tick 42435; 294,875 to 294,937 over the five ticks), columns 177 to 2,378. BELOW THE BAND, rows 284 to 356, columns 177 to 710, on 36,756
pixels: the lower row of the weapon slots reaches 72 px under the strip the rules hold. And one small
piece at the foot, rows 1,037 to 1,094, columns 1,120 to 1,197 (3,709 pixels).
THE MARKS (pixels of the printed shape; in the band; of those under a piece; share):
    tick 18589  Warcry Rally (G1, the Giant's ring), tell, a ring     116,889;   8,594;   7,722;  90%
    tick 42435  Quake Stomp (B3, the Ogre), live, a sector            103,036;  21,027;  20,837;  99%   and 1,143 below the band
    tick 42710  Breaker Charge (B1), live, a lane                      77,544;  32,766;  19,371;  59%
    tick 43039  Quake Stomp, tell, a sector                           527,274;  61,623;  36,784;  60%
    tick 43738  Quake Stomp, tell, a sector                           527,266; 132,195;  76,939;  58%   and 1,812 below the band
Of the pixels under a piece nearly all are changed by 16 steps of a channel or more (tick 43738: 76,133 of
76,939): the pieces are solid plates, no veil.
WHAT I SEE (four cuts looked at, the interface on the left, off on the right, 200%; tick 43039's not):
    tick 18589: the top of the Rally's pink disc and the Giant's own number "73" and health mark lie
      under the boss's name plate ("Giant Boar Raider") and bar; the timer lies on the ring's wall.
    tick 42435: the Quake's live band, red, runs under the boss's bar and the lower edge of the name
      plate ("Siege-Breaker Ogre"); its upper edge cannot be seen with the interface on.
    tick 42710: the Breaker Charge's live lane, red, runs up to the right through the name plate, the
      boss's bar and the long bar at the top; about half of its part in the band shows between them.
      A field number ("699") and a part's health mark are hidden by the plate as well.
    tick 43738: the Quake's tell, an outlined half disc with a brown wash, lies under the timer, the name
      plate, the boss's bar, the long top bar and the knight's own bar at the left.
    The whole top of tick 42435 at 50% (the fifth still): two rows of six weapon slots at the left, dark
      squares with pips and NO PICTURE of a weapon in them (the screens', not the scene's: told as seen).
WHAT IT MEANS FOR THE SCENE: the scene draws every mark whole to the canvas's edge and reads `hudTop` for
the coming cue's place alone; nothing of the scene moves a mark out from under a piece. Whether a mark
in the band should be lifted over the pieces, or the pieces thinned in a fight, is not the scene's to
pick: a QUESTION in the mail.
Stills (out/work/scene/attach/, sha256 from the file in its place):
    r12-hud-phoneSideways-seed20261202-none-tick18589-hazard255-with-left-without-right-200pct.png  5548cc8a86056d00c10704c21e79067d1f44cbeae187dd913b0ad591bbbaf6ab
    r12-hud-phoneSideways-seed20261202-none-tick42435-hazard557-with-left-without-right-200pct.png  d7c94bf5d64e35038fccadf5c1716e78e1cc07f89778f94461de18bd8b2056b4
    r12-hud-phoneSideways-seed20261202-none-tick42710-hazard558-with-left-without-right-200pct.png  055dcdecedfbd4e3c6712a8c1209679b18e8ee2516efb845f36caebccc4f5a7d
    r12-hud-phoneSideways-seed20261202-none-tick43738-hazard563-with-left-without-right-200pct.png  caf222c7cf48a493f2ee07275adcd9cc9365006d5cbc83b275338b9753e5a848
    r12-hud-phoneSideways-seed20261202-none-tick42435-top-420px-with-interface-50pct.png            8c8225036686b9a0cc462cb98e442560491f0c30ca72c8db157e34cef58b4b0a
NOT DONE: the other three windows; a ride with more than one seed; the count with the painter's outset.

## SCENE 29 rev 12 (written Dec 3, 4:39 PM MT by my clock): a box with no length is its middle only; the props of the lords' view; the ground layer shown at the cap's floor

Three orders: the lead's of 4:12 PM MT (the box with no length), of 4:05 PM MT (the props of lordView) and
of 4:28 PM MT (89 of 255 or less). It stands on rev 11 b172f254 (main f7c9f80a). THE WHOLE RUN of this rev
is at the foot of this section.

(A) A BOX WITH NO LENGTH (hx = hy = 0, half width w) IS DRAWN AS ITS OWN MIDDLE ONLY.
    Before: src/scenes/level/footprint.ts `laneOf` gave such a box a lane of no length with the radius w,
    and `keptLane` kept w to each side; the stand-in and the marks' painter both drew a SQUARE as wide as
    the box. The lead's STATED "nothing is seen" of model.ts l.1584 was not so: MEASURED below.
    Now: `laneOf` gives it both ends at the middle and the radius 0; `keptLane` takes nothing of its half
    width. The row is still laid (PICK 1 below).
    RED FIRST, MEASURED on the old code: `npx vitest run tests/scenes/level/box-no-length.test.ts
    tests/scenes/level/hazard-mark.test.ts`: 6 failed (5 new, 1 changed), 7 passed. After: 13 passed.
    tests/scenes/level/box-no-length.test.ts (5 tests): a box of half width 6 rider radii with no length;
    the row's ends and size are held to the rider's own reader (src/sim/rider/geometry.ts,
    `boxTouchesRider`) place by place: wherever the row's drawn lane holds a place, that reader says the
    rider there is touched, and the places the old square held and the reader does not are named as the
    red control. tests/scenes/level/hazard-mark.test.ts l.215 to l.216 changed with it.
    THE PICTURE, on the dev page (not the game's page; LA1.1's demo state, window wide 1920x1080, 80 px to
    an L; a hazard of a box with no length, half width 2.160 L = 172.8 px, laid by the page's
    `sceneDev.loadPoint`): `node src/scenes/level/dev/point-still.mjs --windows wide`, which counts the
    pixels that differ from the same picture without the hazard. MEASURED:
      BEFORE (b172f254's code)  stand-in 86,741 pixels, the farthest 172.5 px = 2.156 L from the middle;
                                marks' painter 165,054 (tell) and 165,127 (live), the farthest 2.626 L.
      AFTER                     stand-in 0 pixels (nothing is seen); marks' painter 5,700 pixels, the
                                farthest 37.5 px = 0.469 L from the middle (tell and live alike).
    WHAT I SEE (each looked at): after, tell, marks' painter, 400%: one small pink square with a dark
    edge and one dark line down its middle, on the grass in the middle of the cut, about as wide as a
    footman; the demo's other marks lie about it. After, live, marks' painter, 100%: the same small
    square, filled, below the knight. Before, tell, marks' painter, 400%: one pink square that fills the
    whole cut. Before, tell, stand-in, 100%: a square outline as wide as the box.
    FAULT, said plainly: the marks' painter still draws a square of about 0.47 L to each side for a thing
    that hurts at its middle alone. It is the plan's outset laid about every danger mark
    (`mark_paint_outset_L`) and its edge, about a lane of no size; it is his to say whether a point wears
    it. Told to him in this rev's mail. Nothing as wide as the box is drawn.
    Stills (out/work/scene/attach/, sha256 from the file in its place):
      r12-point-after-tell-painted-400.png   566d193cdbeca97c254de9d449934156a3bb3cda187c0c157693f0b6b1791493
      r12-point-after-tell-painted-100.png   3df23620e02b790b9d60ee2759947199c1c243da3824ce7efab386dae7d23f6d
      r12-point-after-live-painted-100.png   d65d7bfaf2504dc457e746611c32bf0d3f249ca7a02e4f57aa8d0317633ce6eb
      r12-point-after-live-painted-400.png   3a0fdbdd8f01a279c3611c35ee339645bc7d5beec93e1895226de05d4b42105b
      r12-point-after-tell-standin-100.png   27713d7589fa1ed6ba3b25fd74445e2ffe25f54345dcdd0344008f64d046f5d3
      r12-point-after-tell-standin-400.png   ca5ace47f411443e9ffac674cdd6b588a36ef98d42385ed9a799b62f2f8999f6
      r12-point-before-tell-painted-400.png  5a01ef3f80e8e5eba73135239426701207f031a975b9ba46210eb2306aa2f679
      r12-point-before-live-painted-100.png  fd936c74de8cedaadd5dd4d077804ab375caf0ed48f0faad13d24ab215bbd0a8
      r12-point-before-tell-standin-100.png  9289d80aadbfa0b19342c12a83bdb4b6191093d8e3f8cf73b9b347b99ff07d59
    NOT DONE: a WEAPON's shape that is a box with no length (model.ts, the weapon-shape row, `it.size =
    s.w`; table.ts `case 'box'`) still lays two end lines as wide as the box. STATED by grep: no weapon
    of the data lays a box with no length today. UNKNOWN: whether the bots' and the Warlord's readers
    agree place by place; my test holds the row to the rider's reader alone.

(B) THE PROPS OF THE LORDS' VIEW (lordView) ARE DRAWN.
    New src/scenes/level/lord-props.ts: `lordProps(fight, body)` asks the lords' `lordView` (src/sim/boss/
    lords/index) for a fight whose role is the lords' and that is not over, and `trailOf` gives the part
    of a seam behind the body that travels it. model.ts `lordProps`, called after the ring and before
    the hazards, lays each prop as a `warning` row of the look `neutral`, with ids below zero and the
    prop's own two ticks:
      a seam   a thin lane (shape `capsule`) from the seam's first end to the lord's drawn place on it;
      a solid prop (the pikes) and a false figure (`copy`)   not laid here;
      every other prop (the Sovereign's `rim` is the one today)   the neutral mark of its own shape.
    tests/scenes/level/lord-props.test.ts (8 tests; the lords' index is mocked in part, since the seam is
    not on main): MEASURED 8 passed.
    NOT DONE: no still of the seam. The seam is on the lords' branch (LORD 21 7cbabae9), not on main, and
    my branch merges main only; on main `lordView` gives no prop of the kind `seam`. STATED, not seen:
    the marks' painter draws a neutral capsule as a lane's two broken sides. NOT DONE: the Queen's false
    figures (BossFight.figures, B14) are not drawn; ring.next (B13) is drawn only through the `rim` prop.
    NEED, to the lords' agent: `lordView` takes the game's data and builds a view each picture; the scene
    builds the data once (lazily) and lets the view allocate. A reader of the props that takes the fight
    alone and allocates nothing would be the scene's.

(C) THE GROUND LAYER IS SHOWN AT THE CAP'S FLOOR: 89 OF 255, NOT 0.35.
    kinds.ts `groundShownAt()` = floor(weapon_ground_alpha_max x 255) / 255 (`CHANNEL_WHOLE` = 255, a fact
    of an 8-bit screen, no number of the game); view.ts shows the layer's one filter at it. A part's own
    strength inside the layer stays its share of the cap itself.
    RED FIRST, MEASURED: tests/scenes/level/ground-cap.test.ts changed to hold the filter to the floor and
    the floor to 89 steps or less: 1 failed on rev 11's code ("expected 89.25 to be close to 89"). After:
    ground-cap.test.ts 6 passed, ground-layer.test.ts 5 passed (its l.119 changed with it).
    WHERE THE ALLOWANCE LAY: not in the vitest file but in src/scenes/level/dev/ground-cap.mjs (rev 11's
    l.146, "within one step of an 8-bit channel"). It is cut: the measure now fails on any pixel over
    the cap, and its control (cap off) is unchanged.
    THE MEASURE ON THE PIXELS, MEASURED: `node src/scenes/level/dev/ground-cap.mjs --seed 1 --ticks 20000`
    (51 s on this machine, without --time; exit 0). Tick 19294, 13 ground shapes of 2 kinds, 69 pairs
    over each other. Capped, in each window: the greatest opacity on a pixel 0.3490 (89 of 255), pixels
    over the cap 0.
      wide 1920x1080           108,709 pixels the looks lie on; control (cap off) greatest 0.5647, 3,869 over
      ipad 2048x1536           164,790; control 0.5647, 5,856 over
      phoneUpright 1179x2556   157,899; control 0.5647, 5,639 over
      phoneSideways 2556x1179  157,966; control 0.5647, 5,666 over
    THE SAME MEASURE ON REV 11's SHOWING (the layer at 0.35, one line of kinds.ts put back, then
    restored): exit 1; the greatest 0.3529 (90 of 255) in all four windows, over the cap on 1,327 (wide),
    2,036 (ipad), 1,889 (phoneUpright), 1,888 (phoneSideways) pixels. So the measure sees what the
    effects' painter saw, and rev 11's "at or under the cap" stood only by the allowance.
    The effects' painter's own seed, MEASURED: `--seed 20261202 --ticks 12000 --windows wide`: my script
    picks tick 4437 (3 ground shapes of 2 kinds), greatest 0.3490, 0 over; 16 s. NOT MEASURED: his tick
    11580 and his pixel 1072,539: my script picks its own tick and I did not ride his.
    WHAT I SEE in r12-ground-cap-wide-capped.png (looked at): the demo field with the ring; about the
    knight a faint amber wash, round, a few L across, and faint amber lanes through it; every body and
    the grass read through it. It is fainter than a danger mark would be. No fault seen.
      r12-ground-cap-wide-capped.png   8dc1c9f405bea2e9607a640955bf6fe2e110c3a5d681aeb51c1cda854646dcf0
      r12-ground-cap-wide-control.png  3b94e3d38ac05ae78e3f1e12dcaee317bdf6c1c1ad2fc1da2e8dd48a8f13ac0c
    STATED, not measured: why the floor holds. The layer is drawn to its own picture and shown once at
    89/255; over black and over white the two readings then differ by 255 - 89 = 166 steps at the least,
    a whole number, on every pixel, so no rounding lifts one over.

MUTATIONS, MEASURED (each one line changed, the named tests run, the line put back):
    the call of lordProps dropped                  lord-props.test.ts  5 failed, 3 passed
    the call moved to after the hazards            lord-props.test.ts  1 failed, 7 passed
    `p.solid ||` dropped                           lord-props.test.ts  1 failed, 7 passed
    `|| p.kind === PROP_COPY` dropped              lord-props.test.ts  1 failed, 7 passed
    footprint.ts l.88 (`half === 0`) dropped       box-no-length.test.ts 4 failed (with hazard-mark: 9 passed)
    view.ts shows the layer at the cap again       ground-cap + ground-layer  3 failed, 8 passed

PICKS: 91 in src/scenes/level and tests/scenes/level (MEASURED: `node tools/picks.mjs`, counted, the file
put back; 87 at rev 11). The four new:
    1. footprint.ts l.79   the row of a box with no length is laid with no size, not left out.
    2. model.ts l.1640     the seam's half width is the stand-in's trace width (the plan says "thin").
    3. model.ts l.1643     the seam wears the look `neutral` with the shape `capsule`; no new look.
    4. model.ts l.1650     a prop of a kind the scene has no word for is the neutral mark of its shape.

MEASURED on this rev before the whole run: `npx tsc --noEmit` exit 0. `npm run build` exit 0 (paths not
relative 0; outside addresses that could be loaded 0). The scene's subset (tests/scenes/level and the
parts that read it, 108 files): 107 passed, 1 failed; 1315 tests: 1313 passed, 1 failed, 1 expected fail;
108.04 s. The one red is tests/world/effects/rings.test.ts l.55, the stopgap of rev 10 that is green
with the effects' pair (fca860fd), which is not on main.

## SCENE 29 rev 11 (written Dec 3, 4:02 PM MT by my clock): the ground effects' cap, held by a test and a measure

The lead's question of 2:48 PM MT and its order of 2:51 PM MT (BUILD-33 11(b); game-plan/BALANCE-weapons.md
l.1211, `weapon_ground_alpha_max`: ground effects "never draw above this opacity anywhere"). NOTHING OF THE
GAME'S DRAWING IS CHANGED: the ground looks have lain in one drawn layer, shown once at the cap, since rev 6
bfdf52e3. This rev adds what holds it. It stands on rev 10 8ba8045e (main f7c9f80a).

WHAT IT HOLDS:
(a) tests/scenes/level/ground-cap.test.ts (6 tests, vitest, no canvas: the view's own bookkeeping). A test's
    painter answers for every ground kind (kinds.ts, GROUND_SHAPE_LOOKS) with two shapes, a picture and a
    picture that adds light, at strengths under the cap, at it and whole; two stamps of each kind lie on one
    place. Held: every part lies in the one layer; the layer's one filter stands at the cap, read from the
    data; no part inside is over the whole; none of a ground look lies outside it; a kind with a painter
    and one with none (the stand-in) lie in the same layer. RED CONTROLS: with the cap switched off the
    same parts lie at the strengths asked with no filter and pass the cap; the same painter on a shape that
    is no ground look lies outside the layer at its own strengths. And: no file of src/ but view.ts and the
    dev page's folder names the switch.
(b) src/scenes/level/dev/ground-cap.mjs, the measure on the pixels, on the dev page with the game's packs
    entered. THE COMMAND, as named to the tools' agent:
      node src/scenes/level/dev/ground-cap.mjs --seed 1 --ticks 20000        (add --time for the times)
    It rides the real rules in node (LA1.1, the bots' rider "all", kept alive), finds the tick where the
    most ground kinds stand at once and lie over each other, lays those shapes about the knight on the dev
    page in each window of config/showcase.json, and reads every pixel: the ground looks' box alone drawn
    over black and over white, opacity = 1 - (white - black) / a channel's whole. The greatest is to be at
    or under the cap within one step of an 8-bit channel. RED CONTROL: the same with the cap off is to read
    over the cap. Exit 1 where the cap is passed, where the control is not over it, where a ground look's
    part lies outside the layer, where a pack did not stand, where the ride holds no such tick, or on an
    error of the page. Stills and FACTS.json go to out/work/scene/ground-cap/ (git ignores it). It does not
    stand in npm test (the lead's word: no file of the repo runs a browser there).
(c) src/scenes/level/view.ts: `setGroundCapped(on)`, the switch of the red control, for a test and the dev
    page alone; with it off the ground looks stay in their box, laid plainly. Nothing of the game calls it
    (held by (a)'s last test). src/scenes/level/dev/dev.ts: `enterWorld`, `loadGroundCap`, `groundOpacity`
    on the page's `window.sceneDev`.

MEASURED, the pixels (`nice -n 5 node src/scenes/level/dev/ground-cap.mjs --seed 1 --ticks 20000 --time`,
on this rev's tree, exit 0, "passed"; Chromium 159.0.8154.6, drawn in software (SwiftShader); the cap 0.35
from the data; one 8-bit step is 0.0039):
- The ride: LA1.1, seed 1, rider "all", to tick 20000; a ground look stood on 111,020 shape-ticks of
  mutation_fire and 8,280 of censer. The tick taken: 19294, 13 ground shapes of 2 kinds (the Censer's
  circle and 12 capsules of the fire trail), 69 pairs over each other. Painted on the page:
  mutation_fire, censer, mutation_holy (the painters' own work, not the stand-in's).
- In each window: parts in the layer 68 = parts the ground looks laid 68 (none outside).

  | window | CAPPED greatest | pixels over cap + a step | pixels covered | CONTROL (cap off) greatest | control's pixels over |
  |---|---|---|---|---|---|
  | wide 1920x1080 | 0.3529 | 0 | 108,709 | 0.5647 | 3,869 |
  | ipad 2048x1536 | 0.3529 | 0 | 164,790 | 0.5647 | 5,856 |
  | phoneUpright 1179x2556 | 0.3529 | 0 | 157,899 | 0.5647 | 5,639 |
  | phoneSideways 2556x1179 | 0.3529 | 0 | 157,966 | 0.5647 | 5,666 |

  0.3529 is 90 of 255, the 8-bit step next above 0.35 (89.25 of 255): the layer's alpha rounded by the
  canvas. The measure allows that one step and no more.
- An earlier run on the tree before the merge (seed 20261202, 6000 ticks, wide alone) held the Censer over
  two boxes of mutation_holy: capped 0.3529, 0 over; control 0.5412, 13,256 over. So all three ground
  kinds have been measured against another, in two rides.
- NOT MEASURED: three kinds on one pixel in a ride (none of the six rides searched held the three at once over each other: seed
  20261202 to tick 6000, seeds 1, 2, 3, 5, 7 to tick 20000 on the tree before the merge, seed 1 again on
  this one); the vitest (a) holds every kind in the one layer, and
  the layer is shown once, so the count of kinds does not enter. UNKNOWN on a real graphics card: every
  number here is from software drawing.

MEASURED, the times (the same run, `--time`): the dev page's crowd of the cap row `computer` with the
ride's 13 ground shapes laid in it; medians of 5 runs, each 400 calls of draw() and 60 pictures drawn and
rendered; the cost of the calls themselves taken off.

  | window | parts | draw() alone, cap ON | draw() alone, cap OFF | draw + render, ON | draw + render, OFF |
  |---|---|---|---|---|---|
  | wide | 3813 | 1.928 ms | 1.928 ms | 402.4 ms | 389.6 ms |
  | ipad | 3801 | 1.930 ms | 2.014 ms | 594.6 ms | 591.3 ms |
  | phoneUpright | 3792 | 1.987 ms | 2.066 ms | 556.0 ms | 551.4 ms |
  | phoneSideways | 3794 | 1.959 ms | 2.155 ms | 570.7 ms | 562.9 ms |

  READ PLAINLY: draw() alone (the scene's own work, no pixel) is the same with the layer and without it,
  within the run's noise (the differences go both ways). "Draw + render" is SOFTWARE rendering of a whole
  window on this machine's two cores and says nothing of a real card's frame time; the layer costs 0.6 to
  3.3 percent of it here. What the layer costs on a card (one filter pass over the layer's box) is
  UNKNOWN on this machine. It is "the crowd's ride" only in this sense: the page's crowd of the cap row
  stands still at one state; it is not a ride through time.

LOOKED AT (out/work/scene/ground-cap/, the eight stills; wide's two side by side at 100 percent, the three
other windows' capped ones): capped, the Censer's circle is a faint gold haze with a thin lighter rim
round the knight and the fire trail a faint orange streak up and to the left; where they cross nothing
grows brighter. Control: the same two, clearly brighter, and brightest where the circle and the trail
cross. Bodies, marks and floor are the same in both. FAULTS SEEN, none of this rev: a pale square stands
by one body left of the knight, there in both stills (what lays it I have not traced; it is no ground
look: the layer's parts are all counted above); two bodies are flat grey ovals with a dark rim (stand-ins
of the demo state); the Censer
still shows a closed rim line (the effects' painter's sheet, ruled at 2:35 PM MT, his pair fca860fd is
not in this tree).

MEASURED on this rev's tree:
- `npx tsc --noEmit 2>&1 | wc -l`: 0.
- The same list of tests as rev 10's: 106 files, 105 passed, 1 failed; 1302 tests, 1300 passed, 1 failed,
  1 expected fail, 0 skipped. My folder: 44 files, 282 tests, none failed. The one red is rev 10's
  (tests/world/effects/rings.test.ts l.55, the effects' pair's).
- `npm run build`: exit 0; not relative 0; outside addresses that could be loaded 0.
- MUTATIONS of view.ts against ground-cap.test.ts and ground-layer.test.ts, each RED: the clamp of a
  picture's alpha in the layer removed (3 failed); the clamp of a part's removed (3); the filter's alpha
  set whole (3); the switch made dead, the filter always on (1); and on the earlier cut of the file the
  ground's routing into the layer removed (2). The switch named in a file of the game (1 failed).
- PICKS: 87, none new.

NOT DONE: as rev 10's list, less the ground cap. The narrow type of RING_LOOKS stays a stopgap until the
effects' pair fca860fd is on main (main's rings.test.ts still compares with `riderHit`; narrowed before it,
tsc is red).

## SCENE 29 rev 10 (written Dec 3, 3:32 PM MT by my clock): on the landed main f7c9f80a

The code is afa4a3b4 (before the merge) and the merge of origin/main f7c9f80a over it, 9517a416; this
section is the commit after. The merge moved no file of src/scenes/level/ or tests/scenes/level/ (main
holds none of rev 6 to rev 10 yet), and no line of mine was mended for it: contract 3B's wider types
(Hazard.shape an AnyShape, EnemyHit.weapon a null, Pickup.kind a PickupKind) compile as they stand.
src/data/MANIFEST.json is main's own in the merge; I moved nothing in it.

WHAT IT HOLDS (src/scenes/level/model.ts and the tests named):

1. THE GOING'S ITEM CARRIES `size2` (the lead's YES of 2:35 PM MT on the marks' painter's ask): the top of
   his health mark over his place for a form of FORMS_WITH_HEALTH, 0 for any other, as on the coming's
   item. tests/scenes/level/going.test.ts.

2. THE COMING CUE'S TIME (the lead's "weigh it"; a PICK, model.ts l.457). WEIGHED: the marks' painter's ask
   was to count the cue's time from the tick his body is under the top HUD strip. TAKEN, in this reading:
   the count starts at the first tick the rules have him on screen AND a part of his box (`pos.y + radius`)
   is under the strip's lower side. WHAT IT CHANGES: (a) only a cue from ABOVE and only in a window with a
   top strip: it outlasts the rules' `arrival_grace_s` by the ticks he is wholly behind the strip, so the
   cue is still up when his body first shows; (b) the other three edges and a view with no strip are as
   they were, to the tick; (c) the rules are not touched: his arrival's grace (no attack) ends when the
   rules say, so for those ticks the cue stands while he may already strike. That gap is the price; the
   other reading (the cue ends with the grace) leaves him unseen and uncued at once, which is the fault
   the painter measured. (d) A body that stays behind the strip keeps no cue for ever: once the rules hold
   him no more the cue goes. To undo: one line (`shown` is the rules' tick at once).
   tests/scenes/level/coming.test.ts, "a cue from above lasts its time from the tick his body is under
   the strip".

3. A MARK OF THE LOOK `neutral` LIES UNDER EVERY OTHER MARK (game-plan/ENEMIES-elites.md l.43, "under all
   danger marks"; a PICK, model.ts l.1101: the line names the Captain's aura alone and a hazard does not
   name its footprint's family on this main, R71 not being on it, so every mark with an effect that is no
   solid's and hurts nobody is laid first). tests/scenes/level/neutral-hazard.test.ts.

4. THE SCENE'S OWN MARKS AGE BY THE GATE'S TICKS (the effects' painter's ask 1 of 2:43 PM MT; a PICK,
   model.ts l.34, in the place of the old pick "a mark stands still while the rules do"): a trace, a spark,
   a burst, a ring and a number are born at their event's tick plus the ticks the world had stood before
   it, and their age is read from the count a hit's flash is read from. So a spark laid on the tick before
   the revive prompt or the death moment runs out its own length under it and does not hang for the whole
   hold. It still stands where the gate itself stands (the same picture asked twice).
   tests/scenes/level/marks-held.test.ts.

5. THE BIT `reduceMotion` ON `ring`, `spark` AND `burst` ITEMS while the option is on (the effects'
   painter's ask 2), and on no other item. tests/scenes/level/marks-held.test.ts.

MEASURED on 9517a416's tree (the merge; this commit adds this file alone):
- `npx tsc --noEmit 2>&1 | wc -l`: 0.
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects tests/world/sheets/door.test.ts tests/capture tests/app tests/world/rider
  tests/sim/boss/roles-wayout.test.ts`: 105 files, 104 passed, 1 failed; 1296 tests, 1294 passed, 1 failed,
  1 expected fail, 0 skipped. My folder in it: 43 files, 276 tests, none failed. tests/no-clock.test.ts 2
  of 2, tests/engine-math.test.ts 14 of 14.
- THE ONE RED is not mine to mend: tests/world/effects/rings.test.ts, "answers every ring of the scene but
  the hit on the rider" (the list lacks `reviveFloor`, a ring rev 9 added): green with the effects'
  painter's pair, which is NOT on origin/agent/world-effects e94bc65e at 3:30 PM MT (`git grep reviveFloor
  origin/agent/world-effects -- src/world tests/world`: no line). The three reds of tests/world/marks and
  the one of tests/world/sheets/door.test.ts that rev 9 named are green on this main.
- `npm run build`: exit 0; paths in dist/index.html that are not relative 0; outside addresses that could
  be loaded 0.
- `node src/scenes/level/dev/still.mjs --windows wide`: out/work/scene/level-wide.png, sha256
  ad592792afabcbc4ae47129d90b6a199a33563620dc568e1c64d95493ee393fd, 35 bodies, 12 hazards, 564 parts,
  requests to another site 0. LOOKED AT: the stand-ins' page as before; the five large bodies of the upper row with
  their bars above, the purple ring, the two tan sectors and the two tan capsules of the
  marks, the numbers 24, 40, 8 and 650; nothing new is wrong in it and nothing of this rev shows in it
  (no elite is coming from above in that state).
- MUTATIONS, each run against the tests of its line and each RED but one: the cue's `shown` set to the
  rules' tick at once (1 failed); `shown` one tick late (4 failed); the going's `size2` line dropped (1);
  two mutants of the neutral sort (1 each); a burst stamped by the world's tick, a heal's ring
  stamped by the world's tick (2 each); the return of a spent mark removed (1); a number aged by the
  world's tick (1); `burst` taken out of the stilled kinds (1); the bit set on every item (1). ONE MUTANT
  STAYS GREEN: `markTick = now` in tick()'s cull of spent marks. It is housekeeping (when a spent mark
  leaves the scene's own table); the list itself drops a spent mark at once, so no picture differs. It is
  not held by a test.
- PICKS of my folders: 87 (`node tools/picks.mjs`, then `rg -c` on the lines of src/scenes/level and
  tests/scenes/level; work/PICKS.md put back, none of it committed). Rev 9 had 85: three new (the cue's
  time, the neutral marks under the others, the marks by the gate's ticks), one gone (the old "stands
  still").

NOT DONE:
- The whole `npm test` on a never-pushed scratch of the landed main + this rev + the effects' painter's
  pair: the pair is not pushed (above). Owed as soon as it is, on trial/t34's tip as the lead's mail of
  3:30 PM MT orders.
- The page ride on the landed main and the stills of a Hook's wind-up and a Cut-in at play size.
- The bar over a painted body by the painters' one number: `bodyTopL(look, form)` is on
  origin/agent/world-bodies a9c8eeae and the giants' `bigTopL` on agent/world-giants d34a109b, neither on
  main. Read by name when the sheets' painter's WORLD rev lands them. The bodies' painter's pick that the
  bar keeps its place when a body freezes is mine too.
- The ground layer's cap: a rev of its own after this one (the test, the page's script, the times).
- R71's words by name (then the neutral rule may be narrowed to the aura); O407, O443; BUILD-30 3(b)'s
  test; RING_LOOKS as a narrow type; the Warlord's pose `toPlace`; a part's health mark: left, as ruled.

## SCENE 29: the answers owed by the lead's mail of 1:52 PM MT, in full (written Dec 3, 2:30 PM MT by my clock; the code of rev 9 is dc5147cc, this section a commit of the report alone after it)

(1) THE DARK ROUNDED SQUARE UNDER THE CAPTAIN'S FEET. STATED by reading, not run: it is not the scene's.
No row of the draw table lays a dark rounded square. It is the app's HUD cue of an elite that went off at
the boss's warning (`withdrawCues`, src/ui/edge-marker.ts l.328, called from src/app/game.ts l.270;
src/app/elite-cue.ts), pinned on the border he left by. Whether it is meant to lie there is the app's
builder's to say.

(3) R12, WHERE THE BAR IS LIFTED TO TODAY. Over a painted body the bar's middle lies
`drawnHeightL(r) + r*RATIO.hpTall + (r*RATIO.hpTall*RATIO.hpBackTall)/2` over the body's place
(src/scenes/level/bodies.ts l.56 to l.63): the lower side of its dark back one fill-height above the drawn
length of the body's class in game-plan/BALANCE-feel.md l.233 to l.242 (an Elite 1.35 L, l.239). The class
is picked by the least body radius of the table that is not under the body's own, the tallest row of it
(PICK, bodies.ts l.32). That a bar lies over a body at all is a PICK (bodies.ts l.52: the plan's lines on a
health bar are the HUD's). Over a stand-in: `healthBarLift` (standin-style.ts l.242). A number starts at the
mark's top. SEEN in the giants' painter's two stills of 1:59 PM MT: the Boar Raider giant's raised cleaver
and the Ogre's raised club stand above the class's drawn length, and the bar lies on them. The lift does
not know a pose's raised arm: a NEED (the painter's drawn top for the pose). My pick: leave the lift until
a painter can say its drawn top.

(4) THE CENSER. One still: out/work/scene/attach/rev8-censer-before-rev6-and-at-rev8-wide-100-and-300pct.png,
sha256 e180db26668262869fb4cee2bdd16f9923594153e746abb9a63cb85cf47e9ce8, 1312 by 1066. Top row: rev 8 with
rev 6's one line undone (the `add` picture laid on the world's own layer); bottom row: rev 8. Left the wide
window at 100 percent, right at 300. One state in both rows: LA1.1, MY OWN RIDE (seed 20261202, "all"),
tick 3062, state hash 1e3c387ba2957e3b. Rev 5's own shots are of another state (the main moved under the
ride), so the "before" is rev 8 with the one line undone, not rev 5's tree. LOOKED AT: before, the gold
glow and the thin ring line are clearly brighter; at rev 8 both are fainter; the ring line is a thin closed
gold circle in both; the knight and the bodies are the same in both.
DOES LR290 (2) REACH THE KNIGHT'S OWN GROUND? By the plan's lines: LR290 (2) (game-plan/LEAD-RULINGS.md
l.377) speaks of "a harmless cue", LR162's marks, and no line calls a weapon's effect a cue; a weapon's
effect has its own rules (game-plan/BALANCE-weapons.md l.1208 to l.1212: brightness held down in a mark,
`weapon_ground_alpha_max`, never the danger colour). But LR290 (1) is said without a limit: "Danger alone
owns ... a closed loop ... and glow on the floor", and BALANCE-weapons.md l.803 calls the Censer "A circle
of holy smoke". MY PICK: yes in (1)'s sense. The Censer is drawn as smoke, a thing, with no closed ring
line and no picture that adds light. That is the effects' painter's sheet; the scene's cap stays and the
undo is not needed.

(5a) WHAT THE SCENE ASKS OF A CHILD AND OF A PART. Nothing more than of any body: an item of kind `enemy`,
`look` its body's id (a boss's part carries its boss's id: src/sim/boss/role.ts, addPart, l.915), `form`
the rules' word; the painter is the one `lookFor('enemy', id, form)` names, else the stand-in's regular body
with no form mark. No health mark for either (FORMS_WITH_HEALTH, kinds.ts l.443: elite, namedElite, giant,
boss). QUESTION: should a part that is a target show its health? My pick: leave. STATED: no rule of today
gives a body the form `child` (spawnChild gives `regular` or `helper`, src/sim/enemies/index.ts l.1369);
parts come from src/sim/boss/warlord.ts (l.978 the standard, l.1037 the clapper). MEASURED: the pairs the
rides showed are in rev 9's section above; no `child` and no `part` among them.

(5b) WHICH TEST ASKS FOR THE PLAN'S OTHER FORMS (LR65). A veteran elite: tests/scenes/level/seam-18.test.ts
l.166 (R46, FLAG.veteran). A boss's pose: seam-18.test.ts l.284 (R7, R19, the fight's pose). A tougher
form, a stronger boss form and a lord's phases: NO test of the scene asks for them, and WorldItem has no
field for them (BossFight.phase and phases are in the rules' contract): a NEED. My pick: a field on the
item when the contract's owner cuts it.

(6) THE REVIVE'S DASHES. Settled with the effects' painter (its word of 1:58 PM MT): a second item, kind
`ring`, look `reviveFloor`, under every body; in rev 9.

## SCENE 29 rev 9: the swing (R72), a revive's floor paint, the harmless rings broken, the table of forms held by a test (BUILD-33, 3), a flash that ends where the world stands and at a rise (written Dec 3, 2:26 PM MT by my clock)

Branch `agent/scene-29`. One commit on rev 8 05e31912 (dc5147cc), with this report. Built on the main of rev 8
(470a8a74, T32; origin/main 3717e06c is not merged: t33d rides on it); `src/data/MANIFEST.json` not moved.
Ordered by the lead's mail of 1:52 PM MT and the effects' painter's word of 1:58 PM MT.

### What it holds

1. THE SWING (R72). `'swing'` on the line of WorldKind (src/contracts/world.ts, lent) and in ITEM_KINDS
   after `status`. One item for each living body of form regular (`SWING_FORMS`) whose own act is in
   `strike` (`SWING_STATE`), right after its body and its status marks: `id` the body's, `look` the body's
   id of the data, `form`, `x`, `y` its drawn place, `size` its radius, `facing` and `flags` the body's,
   `angle` = atan2 of the act's locked `dir`, `state`, `stateSince`, `until`, `card` the act's, `t` the share
   of the strike that is spent (0 for a strike of no length). NO stand-in: the row's list is empty and
   nothing is laid with no painter; `casesOf('swing')` is the bodies in SWING_FORMS. The demo state holds
   one regular in a Hook's strike (dev/demo-state.ts).
2. A REVIVE'S FLOOR PAINT. At `revived` two items of kind `ring`: look `reviveFloor` (new word of
   RING_LOOKS) listed right after the weapons' ground shapes (outside the one capped ground layer: view.ts
   caps `shape` alone), under the gems, the gold, the pickups, the chests, every body and the knight; and
   look `revive` where it was, over the knight. Same x, y, size, t; both follow him. The stand-in's one
   ring of dashes is laid by the floor's item; `revive` lays nothing of the stand-in (PICK).
3. THE HARMLESS RINGS (the lead's YES of 1:52 PM MT): the stand-ins of a chest (the boss's ring, the ring
   of a touched one), a purse, a pickup's halo, a burst, a guard's spark and the knight's ground ring are
   laid with `dash`, no closed line. STAND-INS.md says so.
4. THE TABLE OF FORMS, HELD FROM THE OTHER SIDE (BUILD-33, point 3). FORMS_OF_KIND is wider: a Regular
   also as `child`, a Boss and a Lord also as `part`; ENEMY_FORMS holds the contract's nine words; `child`
   and `part` are drawn as the regular body with no form mark (`PLAIN_FORMS`). New test
   tests/scenes/level/forms-held.test.ts plays each stored ride of replays/ by its inputs (today's rules;
   the data hash is not asked) and a circling ride of each land's first level, and is red on any pair of
   body and form on the field that the table lacks. Two red controls in the file.
5. A FLASH WHERE THE WORLD STANDS (the knight's painter's finds of 1:37 PM and 2:19 PM MT). The flash of
   a hit (the knight's pulse, his capped pulse, a body's flash) now ends by the gate's ticks while the
   world's tick stands (a prompt, a pause, the end), and does not come back when the world goes on (PICK).
   The knight's pulse ends at a rise (PICK); `hitAt` stays: it is still his last hit.

### MEASURED (on the tree of the commit, before the commit; nothing changed after the runs)

- `npx tsc --noEmit -p .`: 0 lines.
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects tests/world/sheets/door.test.ts tests/capture tests/app tests/world/rider
  tests/sim/boss/roles-wayout.test.ts` (/tmp/r9.log): 99 files, 96 passed, 3 failed; 1151 tests, 1145
  passed, 5 failed, 1 expected fail. My folder: 42 files of 42 passed. tests/no-clock.test.ts and
  tests/engine-math.test.ts passed. The 5 red, all of other parts: the 4 of rev 8
  (tests/world/sheets/door.test.ts R46, tests/world/marks/marks.test.ts, 3) and ONE NEW that this rev
  makes: tests/world/effects/rings.test.ts l.55 (the scene's RING_LOOKS holds `reviveFloor`, the effects'
  list not yet: green with the effects' painter's pair).
- tests/scenes/level/forms-held.test.ts alone, run again after its two log lines were added (the only
  change after the run above): 7 tests passed in 97.2 s (/tmp/forms2.log): the three stored rides take
  35 s, 48 s and 8 s, the eight land rides 5.7 s together. This is the test's cost on this machine.
- `npm run build`: exit 0 (/tmp/r9-build.log; 2911 files, 0 paths not relative, 0 outside addresses).
- MUTATIONS, each run and each red, each restored (cmp with the kept copy): the swing's item listed as
  another kind: swing.test.ts 4 of 4 failed; the floor's item not listed, and listed at the end: revive-
  floor.test.ts 2 of 4 failed each; `dash` back to `edge` on a touched chest, on a burst, on the knight's
  ground ring: harmless-rings.test.ts 2, 2 and 1 of 4 failed; `revive` laying the stand-in again: revive-
  floor.test.ts 1 failed; the flash's count without the standing ticks, and without the ticks stood before:
  flashing.test.ts 1 of 8 failed each; no end at a rise: flashing.test.ts 1 failed; `event` taken from the
  Regular's row: forms-held.test.ts 3 of 7 failed, naming "enemy_la1_boar_raider as event" and
  "enemy_la1_gargoyle_hound as event" (/tmp/mutforms.log).
- The pairs of body and form the rides put on the field, as the test's own log says them
  (/tmp/forms2.log). The stored rides la1-1-all-seed-0 and la1-1-none-seed-0, each: boar_raider as
  regular, elite, event, helper; gargoyle_hound as regular, elite, event; giant_boar_raider as giant;
  ironclad_captain as namedElite; siege_breaker_ogre as boss. la1-1-none-seed-3: boar_raider as regular,
  event; gargoyle_hound as regular; ironclad_captain as namedElite. The land rides, all as regular: LA1.1
  boar_raider, gargoyle_hound; LA2.1 briar_thrall, dire_wolf; LA3.1 bog_drowned; LA4.1 sand_skitterer;
  LA5.1 frost_draugr; LA6.1 ash_thrall; LA7.1 redcap_cutthroat; LA8.1 marble_acolyte.
  No `child` and no `part` was seen on any ride: the two words are in the table by reading alone (STATED).
- `node src/scenes/level/dev/still.mjs --windows wide`: out/work/scene/level-wide.png, sha256
  ad592792afabcbc4..., 1920x1080, bodies 35, parts 564, requests to another site 0. LOOKED AT: the boss's
  chest stands in a gold ring of dashes, the touched chest in a white ring of dashes, the purse and the
  four pickups each in a ring of dashes; the elite's, the named elite's, the giant's and the boss's form
  marks are closed lines as before. FAULTS SEEN: the knight's ground ring cannot be told under the crowd
  of bodies and the weapons' lines at the middle; the swing shows nothing here (no stand-in, and the dev
  page registers no painter); the picture holds no revive.

### PICKS

85 in my folders (`node tools/picks.mjs`, then counted and work/PICKS.md restored), 82 at rev 8. New:
- src/scenes/level/table.ts l.992: the stand-in of a revive is laid by the floor's item alone.
- src/scenes/level/model.ts l.935: a flash ends by the gate's ticks where the world stands
  (game-plan/GAME-PLAN-settings.md l.96, l.97 give its seconds and no clock).
- src/scenes/level/model.ts l.604: the knight's pulse ends at a rise.
Widened, not new: src/scenes/level/kinds.ts l.249 (FORMS_OF_KIND: + `child`, + `part`).

### CLASSES ADDED TO LISTS ANOTHER PART'S TEST READS

- ITEM_KINDS: + `swing` (tests/world/marks/marks.test.ts reads `casesOf` by kind).
- RING_LOOKS: + `reviveFloor` (tests/world/effects/rings.test.ts l.55: red until the effects' pair).
- ENEMY_FORMS, `casesOf('enemy')`: + `child` for every regular body, + `part` for every boss and lord.

### NOT DONE

- The page ride and the Hook and Cut-in stills: owed on the main that holds t33d's landing.
- The Captain's aura listed first among the hazards (ENEMIES-elites.md l.43): needs HazardMark.kind on my
  base; after the merge.
- `size2` on the GOING's item (asked by the marks' painter, 2:13 PM MT): not handed. An elite going off is
  drawn with no health mark (tests/scenes/level/going.test.ts l.397), so the honest value stays 0.
- The marks' painter's point (3) of 2:13 PM MT (the coming cue's time counted from the tick his body's top
  is under the strip): not weighed yet.
- R12: the bar's lift does not know a pose's raised weapon (the giants' painter's two stills of 1:59 PM MT):
  a need, no code.
- R71's words by name; O407, O443; the BUILD-30 3(b) test; RING_LOOKS as a narrow type; the Warlord's pose.

### NEEDS (the contract gives the scene no way to see the thing)

- A tougher form, a stronger boss form and a lord's phases (LR65): WorldItem has no field for them, and no
  test of the scene asks for them.
- The drawn top of a painted body in its pose (R12): the scene lifts a bar and a number by the class's
  drawn length, and a raised cleaver or club stands above it.

## SCENE 29 rev 8: the Smite's spark (R76), the window's height and cap row (R77), the gate's ticks since the end (R79), the frozen body, the coming cue under the top strip, the stand-in rings as dashes (written Dec 3, 1:09 PM MT by my clock)

Branch `agent/scene-29`. Commits on rev 7 f0826fa4: 9133e59a (the rev), then this report. Built on the main
of rev 7 (470a8a74, T32); `src/data/MANIFEST.json` not moved. Ordered by the lead's mails of 12:37 PM, 12:48 PM
and 12:58 PM MT.

### What it holds

1. R76, THE SMITE'S SPARK. The spark of a hit whose event says `smite` carries the look `smite`
   (`SPARK_SMITE`, kinds.ts; model.ts l.516). `SPARK_LOOKS` (now in kinds.ts) is '', guard, smite. The rays
   are the effects' painter's. The scene's stand-in: the plain cross and an upright cross over it, pale gold.
2. R77, on the sink (src/contracts/world.ts l.320 and l.326, lent): `heightPx` beside `widthPx` (the
   window's height in device pixels, written at resize) and `capRow` ('phone', 'ipad', 'computer').
3. R79, on the sink (src/contracts/world.ts l.302, lent, and one doc line on `now`): `sinceEnd` = the
   gate's ticks since the run's end, absent while the run lives. `now` is not moved after the end. The
   end's gate tick is read from the rules' own checkpoint `end` of `state.log.checkpoints`
   (`endGateTick`, kinds.ts), so a view that saw no tick of the ride says the same count.
   MEASURED in the test's ride of the real rules: at the step that ended the run `state.run.gateTick`
   equals the checkpoint's gate tick (the count is 0 plus the share), then one a step while
   `state.clock.tick` stands.
4. THE FROZEN BODY (R78's answer; the form agreed with the bodies' painter, 12:56 PM MT): where
   `Enemy.shown` holds 'frozen', one item of kind `status`, look `frozen`, form '', right after its body:
   the body's id, drawn place, radius, facing and flags. It stands in the place of the item `stunned` (a
   Freeze writes `stunUntil` too); FLAG.stunned stays on the body's own item. No new word of the contract.
   The scene's stand-in: a pale blue see-through square over the body.
5. THE COMING CUE (the lead's two YES of 12:10 PM MT, asked by the marks' painter): `y2` is held under
   the top strip as the rules hold it (`state.view.base.hudTop` times `state.view.zoom`, L of the view
   shown), and `size2` = how far over the body's place the top of its health mark is, in L (0 on a form
   with no health mark).
6. THE STAND-IN RINGS OF THE ROW `ring` (the lead's YES of 12:58 PM MT): laid with the shape `dash`, not a
   closed line: a pickup taken, a heal, a level, a chest dropped, a rise.

### MEASURED (on 9133e59a's tree, before the commit; nothing changed after the runs)

- `npx tsc --noEmit -p .`: 0 lines.
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects/rings.test.ts tests/world/sheets/door.test.ts tests/capture tests/app tests/world/rider`
  (/tmp/r8.log): 87 files, 85 passed, 2 failed; 981 tests, 977 passed, 4 failed. My folder: 38 files of 38
  passed. tests/no-clock.test.ts and tests/engine-math.test.ts passed. The 4 red are the same 4 of rev 7,
  of other parts: tests/world/sheets/door.test.ts R46 (the class `hitTint`, the sheets' painter's row) and
  tests/world/marks/marks.test.ts, 3 tests (green with WORLD 9 13f452fb, MEASURED at rev 7 in a scratch
  tree; not run again with this rev).
- `npm run build` (/tmp/r8-build.log): exit 0; paths in dist/index.html that are not relative 0; outside
  addresses in dist/ that could be loaded 0.
- Mutations, each run against its test and put back (python3 /tmp/mut.py): the cue's top without the strip
  1 failed; `size2` 0 1 failed; `sinceEnd` without the share 2 failed; the view's own sight before the
  checkpoint 1 failed; no `smite` look 1 failed; smite over guard 1 failed; the stun's item kept on a
  frozen body 2 failed; no frozen item 2 failed; the ring back to `edgeThin` 1 failed; `capRow` fixed to
  one word 1 failed; `heightPx` = the width 1 failed.
- A first form of the Smite's stand-in with a line of its own (`level.smite.spark`) made
  tests/scenes/level/parts.test.ts red (the register parts/PARTS.json is the pipeline's and holds no such
  line): taken back before the commit, see PICK 6.
- PICKS in my folders: 82 (`node tools/picks.mjs`, `rg -c` on the lines of src/scenes/level and
  tests/scenes/level; work/PICKS.md put back, not committed). 76 at rev 7; the six new are below.

### PICKS of this rev

1. `src/scenes/level/kinds.ts` l.848: a hit a guard halved that is a Smite's too shows the guard's spark.
2. `src/scenes/level/kinds.ts` l.411: on a frozen body the item `frozen` stands in the place of the item
   `stunned` (agreed with the bodies' painter).
3. `src/scenes/level/view.ts` l.303: `sinceEnd` carries the share between two steps, as `now` does (agreed
   with the knight's painter).
4. `src/scenes/level/view.ts` l.305: a state made by hand with an end and no checkpoint of it: counted from
   the gate's tick at which this view first drew that end.
5. `src/scenes/level/view.ts` l.316: `capRow` is the run's row (`state.meta.capRow.name`), the row the
   window rule chose at the run's start, not a row worked out again from the window drawn now.
6. `src/scenes/level/table.ts` l.967: the Smite's stand-in is a look of `level.weapon.spark`, with no line
   of its own in the stand-ins' list (a new line stands in no register until `npm run parts` runs again).
The PICK at `src/scenes/level/model.ts` l.1306 (the rectangle of the coming cue) is rewritten, not new.

### The stills, looked at (the dev page's made-up state at the wide window, no ride; painted bodies)

- `out/work/scene/attach/rev8-dev-page-wide-frozen-body-ice-block-stand-in-400pct.png` (sha256
  99da34692ec3). What I see: a red body with a pale, see-through square laid over it; the body shows
  through, dulled; the top of the body's picture stands out over the square's upper edge (the square is
  sized by the body's radius, the picture is taller). No stun mark beside it. A second frozen body of the
  still stands in the crowd by the knight and is hard to tell there.
- `out/work/scene/attach/rev8-dev-page-wide-chest-ring-of-dashes-200pct.png` (sha256 620bb9fc9b94). What I
  see: three chests. On the left one a small yellow ring of separated dashes (the row `ring`, a chest
  dropped). Round the middle chest a thin closed gold ring and round the right one a thick closed pale
  ring: those two are parts of the chest's own stand-in (the lord's chest, the set's mark; table.ts l.852
  and l.853), not the row `ring`, and are NOT broken by this rev.
- No still holds the Smite's spark: the dev page's state has no such hit. Its picture is held by the test
  alone (tests/scenes/level/model.test.ts).

### Told to the other parts (by mail, with the sha)

The effects' painter (the look `smite`; the stand-in rings as dashes), the bodies' painter (the item
`frozen`; `heightPx`, `capRow`), the knight's painter (`sinceEnd`, 0 at the end's step MEASURED), the marks'
painter (the cue's `y2` and `size2`; the status look `frozen`), the app's builder (`sinceEnd` counts on
`state.run.gateTick`), the sheets' painter (three new fields of the sink).

### NOT DONE

- The page ride on the main that holds T33, with the stills of a Hook's wind-up and of a Cut-in at play
  size: owed when that main stands.
- The two closed rings of the chest's stand-in (above): not in the lead's yes; asked.
- The marks' painter's word of 1:08 PM MT: the plan lays the Captain's aura "under all danger marks"
  (game-plan/ENEMIES-elites.md l.43), an order of my rows: not looked at in this rev.
- R71's four words read by name, the item `swing` (R72), O407 and O443, BUILD-30 3 (b), the narrow type of
  RING_LOOKS: as listed at rev 7.

## SCENE 29 rev 7, the flash rev: the flash by the word, the knight's capped pulse (R75), the rise's safety and the fall on the rider's item, the slow's ring as dashes (written Dec 3, 12:50 PM MT by my clock)

Branch `agent/scene-29`. Commits on rev 6 08e5cea9: 4485c112 (the rev), c2d805e2 (the merge of origin/main
470a8a74, the landing of T32; `src/data/MANIFEST.json` moved by main in that merge, not by me), then this report.
Ordered by the lead's mails of 12:29 PM and 12:37 PM MT and the manager's BUILD-31 (items 2 and 8 (d)).

### What it holds

1. THE WORD. `LevelScene.setFlashing?(word: string | null)` (src/contracts/level-scene.ts l.61, an optional
   line cut on the lead's word of 12:10 PM MT; agreed with the app's builder: handed after setQuality). The
   three words are `FLASHING` of `kinds.ts`: the first is the data's start (`settingWord('flashing')`), then
   reduced, off. null takes the word back (on). A word that is none of the three throws by name. The view
   writes the same word on `sink.flashing` for the painters (it stood on the door before this rev).
2. THE LIST BY THE WORD (`model.ts`, setFlashing's doc and the rider's lines):
   - on: as before. A hit body carries FLAG.flash, the knight his pulse (FLAG.flash) for `flash_hit_pulse_s`.
   - reduced: the knight carries NO flash; for the same ticks he carries FLAG.hitTint (8192), and his
     painter lays the pulse at its cap. An enemy's flash flag stays: its painter reads `sink.flashing` and
     lays the gentle tint in the flash's place.
   - off: no flash flag on any body, alive or dead, and no capped pulse (game-plan/GAME-PLAN-systems.md
     l.608). The knight's hit stays on his item (hitAt, endAt) for the outline of addendum 012 rule 7.
3. R75, the two lines lent of src/contracts/world.ts: `hitTint?: 8192` in WorldFlags (l.64) and the doc of
   `state`, `stateSince`, `until` (l.198 on): those three may stand on the rider.
4. THE RISE'S SAFETY AND THE FALL, by the three fields that stand (the lead's ruling of 12:37 PM MT, no new
   field). On the rider's item: `state` 'risen', `until` = the rules' `rider.reviveSafetyUntil` while it is
   not 0, `stateSince` the tick of the event `revived` where the scene saw it; `state` 'down' and
   `stateSince` = `state.run.end.tick` from an end whose route is death (the lethal hit with no revive left
   and the press of Fall alike). The scene lays nothing of either on the floor. The ring `revive` is still
   listed (the lead's (6)).
5. THE SLOW'S MARK (BUILD-31 8 (d), LR290 (2)): the scene's stand-in of the status `slowed` is the shape
   `dash` (ten separated dashes, no closed line, no fill, no glow), at the body's radius times 1.15, as
   before in place and colour. `BROKEN_RING_SHAPES` (`table.ts`) names the shapes that are no closed line.
6. The scene's stand-in of a hit enemy by the word (dev page and wherever no painter stands): white under
   on, its own colours a little thinner under reduced (`ALPHA.hitTint`, a look value of the stand-in), as
   if not hit under off. `level.enemy.flash` of the stand-ins' list says so (standins.ts, STAND-INS.md).

### MEASURED (on c2d805e2, the merged tree)

- `npx tsc --noEmit -p .`: 0 lines.
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects/rings.test.ts tests/world/sheets/door.test.ts tests/capture tests/app tests/world/rider`
  (/tmp/r7-d.log): 86 files, 84 passed, 2 failed; 978 tests, 974 passed, 4 failed, 0 skipped. My folder:
  37 files of 37 passed. tests/no-clock.test.ts and tests/engine-math.test.ts passed. The 4 red are of
  other parts and read lists of mine:
  - tests/world/sheets/door.test.ts, "gives every flag a bit of its own" (R46): FLAG gained `hitTint` in
    this rev (and held `reduceMotion` before it); the row is the sheets' painter's on my word, mailed.
  - tests/world/marks/marks.test.ts, 3 tests (the row warning `solid`; the row ring riderHit, 0 cases; the
    unknown look): red before this rev, of rev 4b and rev 5's lists, told to the marks' painter then.
- `npm run build` (/tmp/r7-build2.log): exit 0; paths in dist/index.html that are not relative 0; outside
  addresses in dist/ that could be loaded 0.
- The new tests, each with a control that goes red: tests/scenes/level/flashing.test.ts (6 tests),
  tests/scenes/level/rider-rise-fall.test.ts (2 tests: a ride of the real rules with the Revive bought, in
  which he dies, rises and dies; and by hand), tests/scenes/level/status.test.ts (the slow's shape).
  Mutations run before the commit, each put back: without `r.until` 2 failed; `end !== null` for any route
  1 failed; `stateSince = now` 1 failed; the slow back to `edgeThin` 1 failed; the stand-in's gentle look
  off 1 failed.
- The lead's check of 12:48 PM MT, in a scratch tree: rev 6 08e5cea9 with 3619d19e, 13f452fb and 46bfbb64
  merged in (no conflict): `npx tsc --noEmit -p .` 0 lines; `npx vitest run tests/scenes/level
  tests/no-clock.test.ts tests/engine-math.test.ts`: 37 files of 37 passed, 254 tests passed, 0 failed.
- PICKS in my folders: 76 (`node tools/picks.mjs`, then `rg -c` on the lines of src/scenes/level and
  tests/scenes/level; work/PICKS.md put back, not committed). Two new, below.

### PICKS of this rev

1. `src/scenes/level/model.ts` l.308: the capped pulse lasts as the pulse does (`flash_hit_pulse_s`), with
   Reduce Motion or without; `reduce_motion_rider_hit_tint_s` times nothing of the list (settings l.97's
   steady tint lies inside the hurt's outline, which holds one strength for the whole safety, BUILD-31
   2 (c)). Agreed with the knight's painter by mail. To undo: the rider's lines that read the word.
2. `src/scenes/level/kinds.ts` l.914: the two words 'risen' and 'down' (`RIDER_STATE`). Agreed with the
   knight's painter by mail (no other word asked for by 12:50 PM MT).

### The still, looked at

`out/work/scene/attach/rev7-dev-page-wide-slowed-body-ring-of-dashes-400pct.png` (sha256 1144e3f6af22,
a crop of the dev page's wide still at 400 percent, stand-ins, the made-up state of the dev page, no ride).
What I see: a red stand-in body right of centre with short blue dashes at its rim, gaps between them, no
closed blue line; below it a body drawn flat white (a hit body with the word on) with the same dashes. The
dashes lie close on the body's dark rim and are thin: at play size they read weakly, weaker than the
closed ring did. FAULT SEEN, not of this order: at the right edge a closed thin cyan circle round another
body. It is the stand-in of the row `ring`, look gem (a pickup's pulse, colour 0x4fd1ff), a harmless cue
as a closed line. The rows' real pictures are the effects' painter's; the scene's stand-in rings (pickup,
gem, heal, level, chest, revive) are closed lines still. My pick: break the stand-ins in the next rev.

### THE HELPERS' PAGE RIDE (owed from 12:10 PM MT), MEASURED on main 34a176cf, before ENEMIES 18

`node out/work/scene/p5/strikes.mjs wide 3 still none 20261202` in a tree of main 34a176cf with its own
dist: LA1.1, seed 20261202, rider none, way still. From the FACTS file
(`out/work/scene/attach/P5-FACTS-wide-still-none-20261202-main-34a176cf.json`, sha256 8417e1aebc07):
steps 19742, pictures drawn 6469, faults [], errors [], last tick 19400.
- The helper (`enemy_la1_boar_raider | helper | Hook, Swarmer`): 1 strike, 1 with a tell of 42 ticks, first
  at tick 18845, no floor mark in the tell.
- Regular Hook 51 strikes, 51 with a tell (42 ticks). Regular Cut-in 148, 148 with a tell (44 ticks).
- Live hazards: Hook 14, Cut-in 148, each with no tell of its own on that main (they go with kind none).
- The still `out/work/scene/attach/la11-seed20261202-none-helper-id1964-hook-tell-tick18837-left-strike-
  tick18845-right-main-34a176cf-400pct.png` (sha256 df97983631dd), looked at: left, the tell at tick
  18837: the small helper (id 1964) left of the knight, leaning back away from him; the wind-up reads at
  400 percent and is small at play size (radius 13.6 px); no floor mark. Right, the strike at tick 18845:
  the helper let go toward the knight, the knight a flat white shape (the flash, word on), and a small
  dark closed ring at the hooves: the Hook's live hazard as that main lists it.
- NOT DONE: the same ride on the main that holds T33 (rev 6, ENEMIES 18). Owed when it lands.

### Painters that read the word for an enemy's tint, by file (STATED, read in the tree)

- src/world/bodies/regular.ts l.212 (the bodies' painter: it said yes by mail, 12:31 PM MT).
- src/world/bodies/big/painter.ts l.50 and src/world/bodies/big/elite.ts l.258 (the giants' painter: mailed).
- src/world/rider/index.ts l.225 (the knight's painter: agreed).
- src/world/marks/numbers.ts l.235 reads `settingWord('flashing')`, the data's start, not the sink.

### R78 (STATED)

The rules can tell the two: `Enemy.shown` (src/sim/contract/types.ts l.577 to l.581, E14) holds `frozen`
while the weapons' Freeze stands; a lord's hold writes `stunUntil` alone. The scene does not read `shown`
in this rev. The lead's word of 12:48 PM MT: list the frozen body's fact for the bodies' painter in the
rev with R76 and R77, the form agreed with it, no new word of the contract where what stands can say it.

### NOT DONE, and needs

1. The rider's stand-in shows no capped pulse under reduced: his picture is his painter's.
2. NEED: after an end by death the rules run no world tick, so `state.clock.tick` stands and with it
   `sink.now` (view.ts l.294); `state.run.gateTick` counts on (tests/sim/rider/death-moment.test.ts). A
   fall timed on `sink.now` does not move. `death_moment_s` stands in src/data and is read by no code of
   src/ (MEASURED: `rg -l death_moment_s src` gives the three files of src/data only). My pick, not
   built: after such an end the scene hands `now` moved on by the gate's ticks since the end. I told the
   knight's painter at 12:40 PM MT that the name is in no file of src/: false, corrected to it by mail.
3. R76, R77, the frozen fact, the coming cue clear of the top strip and `size2`: the next rev.
4. The page ride on the landed main with kind none, and the stills of a Hook's wind-up and a Cut-in.

## SCENE 29 rev 6: the ground looks as one layer at the most of a ground effect (R70); a hazard of mark kind none is nothing at all (written Dec 3, 12:25 PM MT)

Branch `agent/scene-29`. `src/data/MANIFEST.json` not moved by me. Commits on 42a1bf34: bfdf52e3 (the
layer, kind none, their tests), bfbeb693 (the dev page's still), e2459aeb (a comment: the pick below), then
this report. origin/main stands at d6a3d888 (MEASURED, `git fetch origin main` at about 12:22 PM MT): nothing to merge.

### What it holds

1. R70, the lead's yes of 12:03 PM MT ("one layer shown at the cap"). `src/scenes/level/view.ts`: every part
   of an item of the kind `shape` whose look is a ground look (`GROUND_SHAPE_LOOKS`: mutation_fire, censer,
   mutation_holy) is laid in ONE layer of the picture's box (`GROUND_LAYER`), a container shown through one
   `AlphaFilter` at `weapon_ground_alpha_max` (`kinds.ts`, `groundAlphaMax()`, read by `settingNumber`;
   game-plan/BALANCE-weapons.md l.1211, l.1334). Inside the layer a part is laid at its alpha over that
   most. So one normal part alone is drawn as strong as it asked, and parts that lie over each other are
   drawn at the most times what they cover together, never over the most. The layer stands among the box's
   children at the place of the list where the first ground look comes (after every thing listed before
   it, before every thing after), is moved only when that place changes, and is hidden in a picture with
   no ground look. A wash gate that stands open before the layer is shut by a turn right before it, on the
   picture the wash is counted in. The fade's second picture (the ghost) has a layer of its own by the same code.
2. Kind none, the lead's ruling of 12:10 PM MT ("a hazard of mark kind none is listed as nothing at all, a
   missile neither"). `src/scenes/level/footprint.ts`, `isShot`: a live `once` capsule whose mark is of
   kind none is no shot. With the enemies' ENEMIES 18 (kind none on a body's own blows) the cream dot under
   a Hound's Cut-in goes; a missile carries no mark and stays seen. NOT MEASURED on a ride: ENEMIES 18 is
   not on my tree.
3. The tests named, as ordered ("name the test that holds 'a hazard with mark kind none paints nothing',
   or add it with its red control"): `tests/scenes/level/hazard-mark.test.ts`, "lists nothing at all for a
   hazard of the kind `none`, in its tell and live, whatever its shape and whether it is spent by its first
   hit" (16 cases: capsule, circle, sector, ring; once or staying; tell or live; RED CONTROL in each: the
   same hazard with its mark taken off is listed), and the older "lays nothing on the ground for the kind
   `none` ...", whose line on the live capsule now expects nothing.

### MEASURED

- `npx tsc --noEmit -p .`: no output, exit 0 (on e2459aeb).
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects/rings.test.ts tests/world/sheets/door.test.ts` on e2459aeb: 43 files (41 passed, 2 failed); 409 tests: 405 passed, 4 failed, 0 skipped (/tmp/r6-d.log). The 4
  failed are the same other parts' tests as in rev 5 (marks.test.ts x3: the looks `neutral`, riderHit, the
  unknown look, green with MARKS 14 by its painter's own measure; door.test.ts: R46's flags), none of mine.
  Mine alone (`tests/scenes/level`, no-clock, engine-math): 37 files, 254 passed, 0 failed (/tmp/r6-b.log, on
  bfdf52e3's tree before the dev page's two files).
- `npm run build` on e2459aeb: exit 0; dist/ holds 2782 files, 73,312,497 bytes; 0 paths not relative; 0 outside addresses that could be loaded (/tmp/r6-build3.log).
- New tests: `tests/scenes/level/ground-layer.test.ts` (5 tests) and one in `wash.test.ts`. Red controls
  RUN: with the division by the most taken out of `view.ts` the two tests of strength fail (2 failed, 3
  passed); with the `none` line taken out of `isShot` two tests of hazard-mark fail; with the turn before
  the layer hidden the layer's part is drawn with the gate open (asserted inside the test).
- The dev page, `node src/scenes/level/dev/ground-still.mjs` (the demo state, the stand-in's flat fill of
  the first ground look, 0, 1 and 3 circles on one place; software drawing; opacity measured on the canvas
  in an 8 px square as (with - without) / (the fill's colour - without)):
  one look 0.2989 (asks 0.3); three looks 0.3505 (the most is 0.35; three laid plainly 0.657). The 0.0005
  over 0.35 is within one step of an 8-bit channel there (UNKNOWN which rounding; not looked into).
  CONTROL, the same script with the layer switched off in `view.ts` (then put back): three looks 0.6548.
  Facts `out/work/scene/rev6/FACTS.json` (67bceb173fbb), control `out/work/scene/rev6/control/FACTS.json`
  (e1569e8ac4a2), git-ignored.
- The built page (dist of bfdf52e3, build exit 0), `node out/work/scene/p5/shots.mjs LA1.1 20261202 all
  3062,4532 wide`, against rev 5's stills of the same states (1136d635; state hashes 9a42d74cd2955aad and
  7bd921fbf2569723 on both): 0 page errors. Tick 3062 (the Censer alone): 57,162 pixels differ, at most
  26 of 255 on a channel. Tick 4532 (the Censer and two holy boxes): 58,374 differ, at most 39.
- PICKS of my folders: 74 (`node tools/picks.mjs`, then `work/PICKS.md` put back), one more than rev 5.

### SEEN (each still looked at by me)

- `out/work/scene/attach/rev6-wide-ground-0-1-3-looks-and-3-with-the-layer-off-300.png` (95db0f955ad2), five
  cuts at 300 percent side by side, the dev page's stand-ins: the knight is a white oval, an enemy a red
  disc, the ground flat dark green. First: no look. Second: one pale green disc beside the knight. Third:
  three on one place, a little paler than one, the ground still plainly seen through it. Fourth (the layer
  off): the same three as a much whiter disc, the ground nearly lost. No fault seen in the first three.
- `out/work/scene/attach/la11-seed20261202-all-tick4532-rev5-1136d635-left-rev6-bfdf52e3-right-300pct.png`
  (b8377db520d1), the built page, rev 5 left, rev 6 right: the knight with lance on the grass, two wolves,
  two raiders; a tall pale green box (the two holy boxes end to end, the scene's stand-in) and the Censer's
  round smoke about him. Right: the box is nearly as before; the Censer's warm glow and its pale ring line
  are FAINTER than left, the grass less yellowed.
  FAULT TO JUDGE: that is the Censer's additive picture (its glow), which now adds to the layer and not to
  the ground. So a ground look's ADDITIVE picture is no longer drawn as it was alone; only its normal parts
  are. It is the pick below.

### PICKS (74 in my folders; new in this rev: 1)

- `src/scenes/level/view.ts`, `picture()`: a ground look's additive picture is laid inside the layer
  (BALANCE-weapons.md l.1211, "never draw above this opacity anywhere"; the plan says nothing of a picture
  that adds light). To undo, one line: lay a picture with `add` in the picture's own layer. Told to the
  effects' painter (about 12:22 PM MT by my clock), whose Censer it changes.

### Told to other parts

- The effects' painter: the Censer's glow under the layer (above), and yes to its R72 seam (kind `swing`).
- The knight's painter: the bit `hitTint`, 8192, set by the scene for `reduce_motion_rider_hit_tint_s`.
- The screens agent: the scene reads `state.view.base.hudTop * zoom` for the top strip; `setFlashing(word)`
  after `setQuality`.
- No list another part's test reads moved in this rev.

### NOT DONE

- The helpers' own page ride (running since 12:04 PM MT in the worktree of main 34a176cf; its end comes as
  a report-only rev).
- The flash rev (off: no flash flag; reduced: `hitTint` on the knight, an enemy's flag stays): after this,
  by the lead's order of 12:10 PM MT. It needs `hitTint?: 8192` in `src/contracts/world.ts` (WorldFlags),
  which is not mine.
- The `coming` cue held clear of the top strip, and `size2` = the top of the health mark: the next rev.
- The reader of R71's four words; the item `swing` (R72): after the contract's lines are on main.
- No ride of the rules with ENEMIES 18: the Cut-in's dot going is proved by test alone.

## SCENE 29 rev 5, a report-only rev: the page ride's end, the event Gargoyle Hound's Cut-in (written Dec 3, 12:00 PM MT)

No code moved since a261e413. This closes the "NOT DONE at this writing" of the section below.

MEASURED: `node out/work/scene/p5/strikes.mjs wide 3 still none 5 28000` in a worktree of main 34a176cf
(`dist/` built there from 34a176cf), 11:18 to 11:59 AM MT, exit 0. LA1.1, seed 5, the no-upgrades rider kept
alive, never steering, the wide window (1920 x 1080), every third step pictured: 28,403 steps, world tick
28,000, 9,336 pictures drawn and checked, 0 faults, 0 page errors. Facts:
`out/work/scene/p5/34a176cf/P5-FACTS-wide-still-none-5.json` (4e976b76b4ed), git-ignored.

The strikes of the ride, each counted by the rules' own state at every step (strikes; with a tell before
it; without; ticks of the tell; with a mark on the floor in the tell):

| Body, form, card | Strikes | With tell | Without | Tell, ticks | Floor mark in the tell |
|---|---|---|---|---|---|
| Boar Raider, regular, Hook | 58 | 58 | 0 | 42 | 0 |
| Gargoyle Hound, regular, Cut-in | 120 | 120 | 0 | 44 | 0 |
| Ironclad Captain, Shield-Wall Rally | 6 | 6 | 0 | 54 | 6 |
| Ironclad Captain, Heavy Cleave | 7 | 7 | 0 | 57 | 7 |
| Boar Raider, ELITE, Raking Pair | 2 | 2 | 0 | 46 | 2 |
| Boar Raider, EVENT, Hook | 2 | 2 | 0 | 42 | 0 |
| Giant Boar Raider, Giant Hook | 6 | 6 | 0 | 54 to 66 | 6 |
| Giant Boar Raider, G1 (War Cry) | 2 | 2 | 0 | 54 to 66 | 2 |
| Gargoyle Hound, elite, Crossing Pair | 3 | 3 | 0 | 51 | 3 |
| Gargoyle Hound, EVENT, Cut-in | 1 | 1 | 0 | 44 | 0 |

No helper struck in this ride (helpers are born at tick 18673; the helper's Hook is shown by the probe of
the section below, seed 20261202). So of the four the lead named: three by the page ride, one by the probe.

The event Gargoyle Hound's Cut-in (id 3586, tell 27527 to 27571, strike 27571 to 27587), 400 percent:
- `out/work/scene/p5/34a176cf/crops/p5-wide-tick27563-tell_enemy_la1_gargoyle_hound_event_Cut_in_Pack_Flanker-400pct.png`
  (043b57c4ffc5). SEEN: two Gargoyle Hounds at the knight's left on the grass, among blue gems, a flask and
  coins. The upper one, at the crop's centre (the event body), lies flat and stretched, head toward the
  knight: the pose of the tell. The lower one runs. NO mark on the floor. The tell is seen as a pose alone,
  about 55 px long on the page; nothing tells an event Hound from a regular one.
- `...tick27571-strike_...-400pct.png` (dfdc7fc80f05). SEEN: the same Hound in a leaping pose, legs out; a
  small cream dot under its hind legs (the strike's hazard, a capsule of radius 0.047 L with no `mark`,
  painted as a danger mark of that size); the other Hound has run on to the right; a burst of fire and
  sparks at the knight's cape (a weapon's, not the Hound's).
  FAULT seen, the same as the event Boar Raider's: the strike paints a mark it never showed in its tell. In
  this ride the live hazards with no hazard of the tell before them: Hook 22 and Cut-in 121 of the pictured
  steps (the facts file, `lives`).

## SCENE 29 rev 5: no hazard with an effect under a danger look (the look `neutral`); the holy line with the ground looks (R69); BUILD-24's strikes on main's built page; the four owed (written Dec 3, 11:47 AM MT)

Branch `agent/scene-29`. `src/data/MANIFEST.json` not moved by me. Code commit 1136d635; then the merge of
origin/main d6a3d888 (six files under `kit/` alone: MEASURED, `git diff 1136d635 110dfdf3 --stat`), 110dfdf3;
then this report. A PAIR with the marks' painter's MARKS 14 (the lead's ruling of 11:34 AM MT).

### A correction of rev 4's report, first

The line of the rev 4 section below that says the elites' marks with effect none moved from `hazard` to
`warning` is FALSE: the elites write them with raw 0 where the class is null (`src/sim/elites/play.ts` l.388,
READ), so they were warnings already. What rev 4's rule moved: the Sapper's Dead Fuse (`src/sim/enemies/sapper.ts`
l.185 to l.187, raw > 0) and the Skirmisher's reserve (`skirmisher.ts` l.81 to l.83, radius 0, never live).
Mailed to the lead at 11:22 AM MT.

### What rev 5 holds

1. `WARNING_NEUTRAL = 'neutral'` (kinds.ts), a look of the row `warning`. A hazard with an effect that is no
   solid is listed under it, with its geometry in `shape` and that geometry's fields as a hazard's item has
   them (as `solid`). An event's warning (no effect, raw 0) keeps its shape's look. `WARNING_LOOKS` is now
   the four shapes, `entry`, `solid`, `neutral`. `WARNING_DANGER_LOOKS` names the looks of the row that a
   painter paints in a danger family (the four shapes). `isPlainNeutral(h)`.
2. The stand-in draws `neutral` as it draws `solid` (the shape's edge in pieces, pale, no fill): the two are
   told apart by the marks' painter. Agreed with the marks' painter by mail (11:42 AM MT, its word: every
   field stands; it paints the rim in separated pieces, graphite and off-white, no fill, steady).
3. The test the lead ordered, `tests/scenes/level/neutral-hazard.test.ts`, "lists no hazard with an effect
   under a danger look ...": every effect (none, slow, solid) x every class x tell and live x five shapes
   (a box among them) x three raws. RED CONTROL in the same test: the judge says danger of the same shape
   with no effect (hurting, and as an event's warning), and of an effect's item put back under its shape's
   look as main had it. MEASURED beside it: with the model's new branch switched off (one line, put back
   after) the file is 3 failed, 3 passed, the first red "none circle Graze tell raw undefined: warning
   circle: expected true to be false".
4. R69: `mutation_holy` is in `GROUND_SHAPE_LOOKS`: listed under the bodies and the knight.
5. `dev/dev.ts`: the dev ride's count of warnings reads `isNeutralHazard`.

### MEASURED (Dec 3, on 1136d635's code; the merge after it moved kit text alone)

- `npx tsc --noEmit -p .` on 110dfdf3: exit 0 (11:45 AM MT).
- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts tests/world/marks
  tests/world/effects/rings.test.ts tests/world/sheets/door.test.ts` on 110dfdf3 (11:46 AM MT): 42 files,
  398 passed, 4 failed, 0 skipped. The scene's own folders with no-clock and engine-math alone: 36 files, 247
  passed, 0 failed (11:38 AM MT, before R69's one word; the 42-file run holds them all again).
  THE FOUR REDS are the other parts' tests, the same four as rev 4b, each cured by a rev of its owner:
  `tests/world/marks/marks.test.ts` "the row warning: the scene names its looks" (no case `solid` on main;
  with MARKS 13 no case `neutral` until MARKS 14), "the row ring riderHit ... 0 cases", "a look nobody knows
  never throws ..."; `tests/world/sheets/door.test.ts` "gives every flag a bit of its own" (reduceMotion,
  WORLD 8).
- `npm run build` on 1136d635: exit 0 (11:41 AM MT).
- No whole `npm test` (the lead's word of 6:55 AM MT).
- PICKS of the scene's folders: 73 (`node tools/picks.mjs`, then `rg -c`; the file put back). One new:
  `src/scenes/level/kinds.ts`, WARNING_NEUTRAL: a slow hazard rides under `neutral` until its maker writes a
  look for it.

### What rev 5 does NOT change on a page: the pixels wait for MARKS 14 (MEASURED)

The built page of 1136d635 with main's marks' painter, the same state as main's page (LA1.3, seed 20261202,
rider all kept alive, wide, tick 3894, state hash 32d5ce00a447ef2e): the three Dead Fuses are still crimson
danger circles. Pixels that differ from main 34a176cf's page: all inside the box 865,485 to 1010,528 (at the
knight). Why (READ, `src/world/marks/paint.ts` l.133 to l.141): the marks' painter of main draws a look it
has no case for as "a plain circle of the mark's size ... painted as the danger mark it may be". The same for
the Captain's Shield-Wall Rally (LA1.1, tick 5480): rev 4b's page and rev 5's page differ in 0 pixels.
Stills, each looked at:
- `out/work/scene/p5/cmp/la13-tick3894-main-mine-diff-200.png` (dd415d9395ff): main left, rev 4b middle,
  the difference right. Three overlapping crimson circles with dark rims, alike on both; in their boxes 0
  of 84,681, 0 of 85,264, 0 of 84,972 pixels differ.
- THE TWO STILLS OF THE RALLY, and a third:
  `out/work/scene/p5/rev5/rally-la11-tick5480-main34a176cf-left-4b-f484d3a5-middle-rev5-1136d635-right-100pct.png`
  (4d9295aab00e). SEEN in each: the Captain, gold outline, sword raised, in a crimson circle 3 L in radius
  with a dark and pale double rim and a second double rim inside it (the front of the tell, nearly out), a
  red wash over grass and paving. A danger mark in every sense; nothing neutral or bone-gold. The three
  alike; main against the others differs in 499 pixels of the crop, at the knight's side.

### BUILD-24's open point: the strikes on main 34a176cf's built page

All on `dist/` built from main 34a176cf in a worktree (`/tmp/main-wt`), the wide window, the rider kept
alive. Two ways, each said:
(a) THE PAGE RIDE, every third picture drawn and checked as in the ride of 10:19: `node
out/work/scene/p5/strikes.mjs wide 3 still none 5 28000` (LA1.1, seed 5, the no-upgrades rider, never
steering). Started 11:18 AM MT; at this writing 18,000 of 28,403 steps, 5,880 pictures drawn, 0 faults, 0
page errors. NOT DONE at this writing: its end, with the event Gargoyle Hound's Cut-in (tick 27571 in node);
it follows as a report-only rev.
(b) THE PROBE: the ride made in node by the real rules, played by the page from its replay, the page set to
the tick (`out/work/scene/p5/shots.mjs`).

| Body | Way | Level, seed, rider | Tell from, strike at | Still at 400 percent (sha256, first 12) |
|---|---|---|---|---|
| elite Boar Raider, Raking Pair | (a) | LA1.1, 5, none | 10964, 11010 | `p5/34a176cf/crops/p5-wide-tick11001-tell_..._Raking_Pair_elite_Swarmer-400pct.png` (a7849b31f6a5); strike `...tick11010-strike_...` (f84d7ecd9f4d) |
| elite Boar Raider, Raking Pair | (b) | LA1.3, 20261202, all (the elites agent's ride: its ticks 5780 and 5826, id 302, the same here) | 5780, 5826 | 200 percent: `p5/elite/la13-elite-boar-tick5815-200pct.png` (2d131520073b), `...tick5826...` (901788ad0690) |
| event Boar Raider, Hook | (a) | LA1.1, 5, none | 14880, 14922 | `...tick14914-tell_..._event_Hook_Swarmer-400pct.png` (a679845f7ddb); strike `...tick14922-strike_...` (191e116e1674) |
| helper Boar Raider, Hook (one of 12 helpers of the Giant's War Cry) | (b) | LA1.1, 20261202, none, never steering | 18803, 18845 | `p5/helper/...tick18830-tell-helper-Hook-400pct.png` (737a2f04e795); strike (b2a1e1aea252); four ticks at 200 percent (4cf1d555daa6) |
| event Gargoyle Hound, Cut-in | (a) | LA1.1, 5, none | strike 27571 in node | NOT DONE at this writing |

(All under `out/work/scene/`, git-ignored.) WHAT I SEE, faults included:
- Elite, LA1.1 tick 11001 (tell): the elite Boar Raider, large, gold outline, under the knight's horse (the
  horse's legs lie over his head). Round him a danger cone with a dark and a pale rim, rounded, pointing up
  at the knight; a hit spark on his leg. A regular Boar Raider below. The tell is seen: the mark, and the
  body's raised arm at the top right, half under the horse. Tick 11010 (strike): the mark is gone (the
  hazard is spent on its tick), the elite leans into the swing, the horse's legs are white (the knight's
  hit flash), a round blue spark with a grey ring lies over the elite's head (the guard spark), blood spots,
  a hound in white flash. FAULT seen: at the strike nothing on the floor says where it lands; the cone is
  shown for the tell alone.
- Elite, LA1.3 tick 5815 (tell): the elite Boar Raider with gold outline, cleaver raised, a pale-rimmed
  crimson capsule mark at his feet toward the lower right, half under him; behind, two large crimson circles
  (a Lit Fuse and its like); three brown discs with a white arrowhead are stand-ins of bodies with no sheet.
  Tick 5826 (strike): the mark is a pink line alone, the elite swings, the knight stands over him.
- Event Boar Raider, tick 14914 (tell): a Boar Raider under the flail's chain, at the horse's hind legs,
  arm up; NO mark on the floor (a regular's card, LR467 (1)). Small and half hidden: the chain and the
  knight lie over him. Tick 14922 (strike): a pink cone with a pale rim appears under him for the strike's
  ticks, the knight is white (hit), a grey ring lies at the knight's feet (main's floor ring at his hit;
  rev 4 takes it away). SEEN, a question for the enemies' side: a regular's strike paints a danger cone for
  its six live ticks though it had none in its tell (the hazard carries no `mark`; `mark.kind` 'none' would
  hide it, `src/scenes/level/footprint.ts` l.49 to l.57).
- Helper, tick 18830 (tell): the helper Boar Raider stands at the horse's tail, a small pale cleaver raised
  at the upper left; the horse's rump and the cape cover half of him; the Giant at the right edge; no mark.
  Tick 18845 (strike): the knight a white shape, a grey ring at his feet, the helper bent forward at his
  left. Nothing tells a helper from a regular in the picture (same sheet, no outline of its own).
- Tick 18700, the same ride: the Giant's War Cry live, a wide crimson ring round the knight and the Giant.

### The four owed of 11:02

1. A Boar Raider in its tell beside a walker at 400 percent, the stand-in's edge alone: DONE on rev 4b's
   page, and corrected. The circle of my still of tick 3062 is the Censer's, the effects' painter's paint
   (below), no stand-in. A stand-in's edge shows only for a shape with no painter: in the ride (LA1.1, seed
   20261202, rider all) those are `mutation_holy` (a box, 142 shape-ticks to tick 30000), `mutation_frost`
   (a sector, first at tick 19655) and `mutation_storm` (a circle, first at tick 24283) (MEASURED in node, `out/work/scene/p5/find-standin.mjs`). Tick 4532:
   `p5/owed1/la11-seed20261202-all-tick4532-main34a176cf-400pct.png` (a27f2c2f39a6) and
   `...-scene-f484d3a5-400pct.png` (ff06f09b6867); 22,149 of 52,800 pixels of the crop differ. SEEN on
   main: a flat mint wash over the bar, the Boar Raider in its tell (cleaver up) and the horse's legs pale
   green under it. SEEN on rev 4b: no wash, a mint line round each of the two bars, the Boar Raider and the
   horse's legs in full colour; a second Boar Raider and a Hound walk at the right, the same in both. FAULTS
   of rev 4b's: the line is bright and about 2 px wide and crosses the horse's legs; where the two bars meet
   at the knight the two lines lie side by side as one fat band.
   With rev 5 (R69) the holy bars are ground looks: `p5/rev5/la11-seed20261202-all-tick4532-rev5-1136d635-400pct.png`
   (9a0119956efe). SEEN: the mint wash lies on the grass, the Boar Raider in its tell and the horse's legs
   stand over it in full colour; no line.
2. The pixels of the marks with effect none on a built page: answered above (unchanged until MARKS 14).
3. BUILD-30 3(b)'s test: NOT DONE. The contract's CONTRACT 3C a14f166a (HoledShape, HazardShape, wholeOf,
   touchesHoled) is on `agent/integration`, not on main, and flips no field. STATED, the scene's readers of
   `Hazard.shape` that will each be named and tested: `model.ts` l.1346 (the item's geometry: the painter of
   the tell), `model.ts` l.1367 with `footprint.ts` keptLane (the lane's cut), `footprint.ts` l.42 (isShot),
   `dev/ride.ts` l.57 (the dev ride's fleeing).
4. Which test goes red if the two lists part: told at 11:10 (the marks' `marks.test.ts`, and now its
   `looks.test.ts`, STATED by the marks' painter).

### The grass inside the weapon's circle warmer than outside: whose paint (MEASURED)

The effects' painter's Censer (`src/world/effects/weapons.ts` l.179, READ). At LA1.1, seed 20261202, rider
all, tick 3062 the state holds one weapon's shape: `censer`, base, live, a circle of 1.8125 L at the knight;
on the page that is centre 958,567 px, radius 145 px. Mean colour of main's page inside (0.6 to 0.95 of the
radius) 182,147,61; on the rim (0.97 to 1.03) 209,171,67; outside (1.1 to 1.4) 156,131,57. Rev 4b's and rev
5's pages: 182,147,61; 206,169,67; 156,131,57.

### Addendum 013

The scene reads `rider_body_radius_L` (kinds.ts, riderRadius): the entry mark's size and the lengths of the
scene's tests. It reads no hoof point and places no trail: the trail is a shape of the rules.

### NOT DONE

- R70 (the ground looks as one layer at the cap): not in this rev. A question below.
- The page ride's end and the event Gargoyle Hound's still; the helpers' own page ride (the probe alone).
- BUILD-30 3(b)'s test (above). The narrow type of RING_LOOKS (waits for the effects' test).
- The marks' painter's three asks of 11:42 on `coming` (the heads under the top bar; the interface's elite
  plate over the cue at the bottom and side edges; `size2` = the top of his health mark): not in this rev.

### QUESTIONS, each with my pick

1. R70. I find no setting of 0.35 for it in `src/data` or the plan's settings (searched: `rg "0\.35"
   game-plan/GAME-PLAN-settings.md`, two rows, neither it). One layer wants the view to draw the ground
   looks into a group flattened once: my pick, each ground item laid at its own strength over the cap and
   the group shown at the cap, so that one look alone is as it is today and two over each other never pass
   the cap. I need the cap's name in the data.
2. A regular's strike paints a danger cone for its live ticks (seen above). My pick: the enemies' side
   says `mark.kind` 'none' on a card with no mark, and the scene already hides it.

## SCENE 29 rev 4b: main 34a176cf merged (it holds T31's 2b954df4); what goes red where the scene's lists and the painters' part (written Dec 3, 11:10 AM MT)

Branch `agent/scene-29`, for t33. `src/data/MANIFEST.json` not moved by me. The merge commit is 7103cd7e;
this rev's own commit follows it. Files of mine moved after the merge: `src/scenes/level/kinds.ts`,
`src/scenes/level/model.ts` (a comment), `tests/scenes/level/model.test.ts`.

FOUND AT THE MERGE, AND SAID FIRST: rev 4 bd06a9a4 was green on its base and is NOT green with main.
- `npx tsc --noEmit` on the merged tree, before any cure: exit 1, one line, tests/world/effects/rings.test.ts
  (55,75) TS2367: the effects' painter's test compares each word of the scene's RING_LOOKS with `riderHit`,
  and rev 4 took that word out of the list's type. CURED ON MY SIDE: RING_LOOKS is typed as a list of words
  (`readonly string[]`; RingLook keeps its narrow type from a list beside it), marked STOPGAP in kinds.ts.
  tsc exit 0 after it; tests/world/effects/rings.test.ts green (in the run below).
- Four tests of two other parts are red on the merged tree and are NOT mine to cure (MEASURED, 11:09 AM MT:
  `nice -n 10 npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts
  tests/world/effects/rings.test.ts tests/world/marks tests/world/sheets/door.test.ts`: 42 files, 397
  passed, 4 failed, 0 skipped; the same four and no other in a run with all of tests/world at 11:06 AM MT:
  72 files, 826 passed, 4 failed, 4 skipped, 1 todo):
  1. tests/world/marks/marks.test.ts, "the row warning: the scene names its looks, 12 cases": the look
     `solid` has no case in the marks' painter. This is the test that goes red when the scene's list of
     warning looks and the painter's cases part (the lead's question of 11:02 AM MT).
  2. tests/world/marks/marks.test.ts, "the row ring riderHit: the scene names its looks, 0 cases": the
     painter still registers `ring|riderHit` and the scene names no such look now (addendum 012, rule 7).
  3. tests/world/marks/marks.test.ts, "a look nobody knows never throws the picture away": its list of
     looks said once gains `warning solid`.
  4. tests/world/sheets/door.test.ts, "gives every flag a bit of its own": the scene's FLAG has
     `reduceMotion` (rev 2, R63; the contract has it, src/contracts/world.ts l.55) and the world's FLAG
     (src/world/sheets/words.ts on main) has not. This one is rev 2's, not rev 4's: the test's line that
     holds the two lists to each other came to main after my base (82cea57a, WORLD 5), so it was not red on
     the tree I measured rev 2 on. STATED, read and not run: origin/agent/world-sheets-7c bf55cb4a and
     world-sheets-7 2acf3a03 have `reduceMotion` in words.ts.
  So SCENE 29 can land green only with the marks' painter's cases (`solid`; the `riderHit` row gone; and
  `coming`, which origin/agent/world-marks 2804c03f has, STATED) and the sheets' flag in the same trial.
- On the built page of the merged tree the marks' painter does not throw at a look it has no case for (its
  third test above: a plain circle, the look said once). STATED from that test's name and its red line.

WHAT ELSE THIS REV HOLDS
- `ENTRY_MARK_LOOK` is `WARNING_ENTRY` again: the stop-gap of 7:50 AM MT is over, since the marks' painter's
  case for `entry` stands on main (src/world/marks/paint.ts, ENTRY_LOOK, l.367 and l.376, READ). The entry
  marks of a boss's call go to the painter's neutral cue. model.test.ts now asks the word of every entry
  mark. NOT MEASURED on a built page yet (the still is owed with point 5's ride of the Giant's War Cry).
- The neutral rule's comment: `slow` with the others is the contract's own word, no pick (the lead's
  reading, 11:02 AM MT). PICKS in my folders: 72 (73 less this one; MEASURED below).

MEASURED on this rev's tree (11:09 AM MT): tsc exit 0; the run above; `node pipeline/parts.mjs --check`
PASS; `nice -n 10 npm run build` exit 0, 0 outside addresses.

## SCENE 29 rev 4: the gold cue of an elite coming on (R67); no floor ring at the knight's hit; his flash by the plan's name; a weapon's shape by its edge alone; a hazard with an effect is neutral, a solid's its own look (written Dec 3, 10:55 AM MT)

Branch `agent/scene-29`, for t33, on rev 3's e4e3f7fd. `src/data/MANIFEST.json` not moved. Nothing of
`src/contracts/`, `src/sim/`, `src/world/` moved. Files: in `src/scenes/level/` kinds.ts, model.ts, table.ts,
standin-style.ts, standins.ts, STAND-INS.md, dev/dev.ts, dev/ride.ts, dev/neutral-still.mjs (new); in
`tests/scenes/level/` coming.test.ts (new), neutral-hazard.test.ts (new), weapon-shapes.test.ts,
seam-rider.test.ts, seam.test.ts, going.test.ts, table.test.ts.

LISTS ANOTHER PART READS, MOVED BY THIS REV
- `RING_LOOKS` loses `riderHit` (the scene lists no such ring now). The marks' painter still registers
  `ring|riderHit` (src/world/marks/index.ts l.30; tests/world/marks/marks.test.ts l.369 expects it): it is
  reached by no item now. tests/world/marks stayed green on this branch (MEASURED below).
- The row `ring` gains the look `coming`, by form of ELITE_FORMS (casesOf('ring')).
- `WARNING_LOOKS` gains `solid`. On main 261d92f5 the marks' painter is named for every look of `warning`
  and its `cardOf` has no case for `solid` (as it had none for `entry`): the picture would throw at the first
  hazard whose effect is solid. No rule of this branch's base makes one (the contract has no such word yet:
  `rg "effect: '(none|slow|solid)'" src/sim` gives `none` alone), so no built page can reach it today. The
  case is the marks' painter's, before the contract owner's `solid` has a maker.
- No other part's test reads `WARNING_LOOKS` or `casesOf('warning')` (STATED from `rg` over tests/ and src/
  outside my folders: 0 lines).

WHAT IT HOLDS

1. The gold cue of an elite coming on through an edge of the view (R67; the lead's ruling of 10:31 AM MT:
   three events, the first arrival, the far-behind re-entry, the return after a middle boss).
   - An item of its own: kind `ring`, look `coming`, `id` and `form` the elite's, `x`, `y` his drawn place
     (between two ticks as his body), `size` his radius, `facing` his body's side, `angle` the way he comes
     (into the view), `flags` 0, `t` 0 until the rules have him on screen, then the share of
     `arrival_grace_s` spent (between two ticks too); gone at the grace's end, with him, and at reset().
     `x2`, `y2` (asked by the marks' painter, 10:27 AM MT): his drawn place held to the view of this picture,
     equal to `x`, `y` once he is inside. In the list after the going's cues, before the scene's own marks.
   - Read from the body, not from an event. The row as built differs here from my words of 10:24 AM MT: the
     three events are one fact on the body, `Enemy.onScreenTick < 0` on a living body of ELITE_FORMS (the
     rules write -1 at his making, at the far-behind recovery, src/sim/enemies/index.ts, and at his return),
     and the far-behind re-entry sends no event at all. `eliteReturned` and `eliteArrived` are not read.
   - PICKS: (a) the way he comes is a right angle to the nearest edge of the rules' view at his last tick
     outside (of two equal the first of left, right, up, down; the mirror of the going's rule), set anew at
     every tick outside and kept once on screen; (b) its length is `arrival_grace_s`, counted from the tick
     the rules have him on screen; (c) `x2`, `y2` are held to the whole view of the picture, not to the part
     clear of the top HUD strip; (d) it is listed only within the spawn margin and his body's own allowance
     of the view: farther off he is the app's to point at (src/ui/edge-marker.ts pins a gold marker for
     every living elite outside the HUD-safe rectangle already, STATED).
   - A NEED: the field's HUD row height is not on the state (State.view.base.hudTop is the boss's block),
     so the scene cannot hold `x2`, `y2` clear of the strip. Through the top edge a head of the cue can lie
     under the HUD strip; the app's own marker shows there.
   - The stand-in (`level.elite.going`): the going's two gold points, the way he comes, laid from `x2`, `y2`
     so that they are inside the view while he is outside it, and ahead of his body as the going's once he
     is in, with no leap between. A painter named for `ring`, `coming` takes the item whole.

2. No ring on the floor at the knight's hit (the lead's 10:25, 4a; addendum 012, rule 7): the `riderHit`
   case lays none; `COLOUR.ring.riderHit` and `LIFE_S.riderFlash` are gone.

3. The knight's flash at a hit lasts `flash_hit_pulse_s`, read by its name (4b; GAME-PLAN-settings.md l.96,
   "0.05 s local warm-white hit pulse"). PICK: l.96 names the pulse of a hit and not whose.

4. The stand-in of a weapon's shape draws the shape's edge alone and lays no fill over bodies (the lead's
   ruling of 10:31 AM MT; PICK, a stand-in's look, R60 stands): a line inside the shape, the thin edge's
   share of its size, held at the screen's floor, for every geometry (circle, capsule, sector, ring, box).
   A shape that lies on the ground (GROUND_SHAPE_LOOKS: the fire line, the Censer; listed under the bodies)
   keeps its faint wash.

5. A hazard that is no danger mark is read from its effect too (the lead's order of 10:41 AM MT; BUILD-30
   point 2 (e), (f)). `isNeutralHazard` (kinds.ts): raw 0, or any `effect`. Such a hazard is listed on the
   row `warning`, never on `hazard`, whatever its raw; a boss's does not shake the picture; the dev rider
   (dev/ride.ts) does not flee it. One whose effect is `solid` has the look `solid` (WARNING_SOLID), its
   geometry in `shape`, and the stand-in draws the edge of its shape in separate pale pieces: no fill, no
   line that closes, nothing that grows, no colour of a hurt (ENEMIES-behaviours.md l.562; LR290).
   - PICKS: (a) every effect reads as neutral, `slow` with them (types.ts, H4/H5: "it is no danger mark";
     no family is named for `slow`); (b) the look `solid` on the row `warning` (the seam has no word);
     (c) `solid` is read as a word, since the contract of this branch's base has `none` and `slow` only.
   - A change of what is listed today: the elites' marks made with `effect: 'none'` and no class
     (src/sim/enemies/elites/play.ts l.356) were `hazard` items and are `warning` items now, look = shape.
     [CORRECTED Dec 3, 11:22 AM MT: FALSE. They were warnings already (raw 0). See rev 5's section, top.]
     On the built page both rows are the marks' painter's and both go to its `paintDanger` (STATED from
     src/world/marks/paint.ts on main), so the pixels should not differ; NOT MEASURED on a built page.
   - HONEST LIMIT: on the built page the row `warning` is the marks' painter's, and it paints an event's
     mark as a danger mark. So "none of danger's shapes" for a solid is true of the scene's stand-in only,
     until the marks' painter has the case `solid`.

MEASURED (Dec 3, the tests ended 10:53 AM MT, the build 10:54 AM MT, by the logs' own times; on the tree of code commit f009bf60)
- `npx tsc --noEmit`: exit 0.
- `nice -n 15 npx vitest run tests/scenes/level tests/world/marks tests/world/rider tests/world/floors
  tests/world/kit tests/tools/parts.test.ts tests/no-clock.test.ts tests/engine-math.test.ts`: 49 files,
  456 passed, 0 failed, 0 skipped. No whole `npm test` (the lead's 6:55 AM MT).
- `node pipeline/parts.mjs --check`: PASS.
- `nice -n 15 npm run build`: exit 0; paths not relative 0; outside addresses 0.
- PICKS in my folders: 73 (`node tools/picks.mjs`, counted in work/PICKS.md, the file put back); 66 at rev 3.
- On a run of the real rules (coming.test.ts, the last test; firstRideStart, seed 1, wide, kept alive,
  standing still, the first card of each hand): the first elite arrived at tick 5400 (the Ironclad
  Captain), the cue was listed from that tick with `t` 0 while he was outside, then over his grace, and
  was gone at its end; the stand-in's points lay inside the view at every tick.

RED CONTROLS (each: the line broken, the test file run, red; the file put back and compared)
- coming.test.ts: no cue while outside, 7 red; the way not kept once on screen, 8 red; `x2` not held to the
  view, 4 red; `t` a tick early, 2 red; the stand-in laid from his body, 2 red; not forgotten at reset, 1
  red. NOT a red: taking out the model's own tidy-up at the grace's end leaves the tests green (the list
  drops a spent cue by itself; the tidy-up only frees the entry).
- seam-rider.test.ts: a ring laid again at his hit, 1 red; the flash a tick longer, 1 red.
- weapon-shapes.test.ts: a ring over the bodies filled again, 1 red; a capsule's end a whole half disc, 1
  red; a sector's side laid outside the cut, 1 red.
- neutral-hazard.test.ts: neutral read from the raw alone, 5 red; the dev rider reading the raw alone, 1
  red; a solid's mark listed as an event's, 2 red; a solid's mark an unbroken edge, 1 red; a boss's solid
  shaking, 1 red.

STILLS (`node src/scenes/level/dev/neutral-still.mjs`, wide, 1920x1080; out/work/scene/rev4/, FACTS.json;
the demo state with marks laid by hand, no ride of the rules, no pack: every mark is the scene's stand-in)
- rev4-wide-elite-outside-whole-100 (346a4dbe9fe2): the Greatsword's cut is a thin white line of an arc
  and two straight sides over the bodies, no wash on them. Two gold points stand at the right edge, a
  quarter down, pointing left, where the elite waits outside. FAULT: the long white lines to the far
  bodies (the demo's traces) read stronger than the cut's edge.
- rev4-wide-elite-outside-marks-300 (1bb832b89635): the three solid's marks, pale blue-white pieces, over
  the same three shapes as danger's tells (filled amber). The round is twelve dashes; the lane is three
  dashes a side and three at each end. FAULTS: the cut's pieces are stubby squares, since its sides are
  short beside the line's width, and they crowd at its inner arc, so it reads as scattered tiles more than
  as a bracket; the pieces are the event warning's pale colour, not the "tan" of l.562 (the stand-in has
  one colour for the neutral family); bodies stand over the marks, as over every ground mark.
- rev4-wide-elite-outside-edge-300 (4f6f346d29e1): the two gold points inside the right edge, the elite
  not in the picture.
- rev4-wide-elite-inside-edge-300 (6801b8ca6c1d): the elite half inside the edge; the two gold points
  ahead of his body, pointing into the view, clear of it.
- rev4-wide-elite-inside-whole-100 (ba1e1a4649f7): the whole picture a tick after he is on screen: the
  elite's red body cut by the right edge, a quarter down, his health bar over him, the two gold points
  just left of him. The cut, the solid's three pale marks and the amber tells are as in the first still.
  FAULT: the gold points are small beside the boss's stand-in next to them and are easy to miss at 100%.

NOT DONE
- BUILD-30 point 3 (b), the painter of the tell as a named reader of the hole: the contract of this
  branch's base has no hole on a hazard. Owed when the contract owner's revision is on main.
- The lead's point 5 (one strike each of the elite Boar Raider, the event bodies, the six helpers on the
  built page of main, the tell seen): not begun.
- No still of a solid's mark or of the coming cue on a built page with the packs: the first has no maker,
  the second has its painter on agent/world-marks (not merged here; trial branches are read only).
- `ENTRY_MARK_LOOK = WARNING_ENTRY`: waits for the marks' painter's case on main.
- BUILD-30 point 3 (d): the scene draws no ivory line round either strip of land 7's Quake. MEASURED:
  `rg -n -i "ivory|\blee\b|safe_gap" src/scenes/level -g '*.ts'` gives 0 lines of drawing (the boss
  agent's finding stands; there is no other road in my folder).

HONESTY NOTE ON REV 3'S REPORT: its "200 px" for the War Cry's rim "measured on the still" was read by eye
from the picture, not by a script. It stands as STATED, not MEASURED.

## SCENE 29 rev 3: keptLane takes AnyShape, a box read truly (for CONTRACT 3B); and BUILD-24 AGAIN on main 261d92f5 (written Dec 3, 10:20 AM MT)

Branch `agent/scene-29`, for t33. Code head 52457424 (on rev 2's 7afb9698); this report is the commit after it.
`src/data/MANIFEST.json` not moved. Nothing of `src/contracts/` moved by this rev. Two files:
`src/scenes/level/footprint.ts`, `tests/scenes/level/hazard-mark.test.ts`.

The order (the lead, 10:12 AM MT; the contract's owner, 10:12 AM MT): with Hazard.shape an AnyShape, tsc has
one line, `keptLane(lane, h.shape)` in model.ts, whose taker took `hurt: Shape`. "keptLane takes AnyShape
and draws or narrows every kind truly (a box is not skipped in silence: a test with a box)".

What it holds
- `keptLane(lane, hurt: AnyShape, body)`. A box that hurts is read by the rule the capsule and the circle
  have (the PICK that was there: behind is behind the hindmost point of the shape that hurts now, along the
  lane): its hindmost corner, which is its middle less the reach of its half vector along the lane and less
  its half width times the share of it that lies along the lane. A box with no length has no way it lies:
  its half width is taken whole, as a circle of that radius. A sector and a ring lie along no lane and clear
  nothing, as before; the comment says so by name. No new PICK: the box is under the same one (66 in my
  folders, MEASURED as in rev 2).
- The other readers of Hazard.shape in my folder, STATED from `rg "h\.shape"`: model.ts l.1274 takes an
  AnyShape already and lays a box as a lane (laneOf); footprint.ts l.42 asks whether the shape is a capsule
  (a shot is a capsule that travels; a box is none) and narrows by the kind's own word.
- NOT MEASURED by me: tsc with the contract's flip put on (src/sim/contract/ is not mine to edit, not even
  for a trial); the contract's owner has a probe and is asked to run it on this sha.

Tests (hazard-mark.test.ts, in the test of the kept lane; the count of tests is the same, 230)
- a box along the lane, across it, askew by half a right angle, turned end for end, with no length, past
  the far end, behind the start, with the body's circle behind it; a live lane whose hurt shape is a box,
  in the picture's item; a ring and a sector leave the lane whole.

Controls (MEASURED: footprint.ts copied to /tmp, broken, `npx vitest run
tests/scenes/level/hazard-mark.test.ts`, put back, `cmp` equal)
- D, the box's half width not read: 1 failed, 6 passed.
- E, a box skipped (the lane whole): 1 failed, 6 passed.

MEASURED on 52457424
- `npx tsc --noEmit`: no output, exit 0.
- `nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`: 34 files,
  230 passed, 0 failed, 0 skipped.
- `node pipeline/parts.mjs --check`: PASS.
- `nice -n 15 npm run build`: exit 0; dist/ holds 2708 files, 69388074 bytes; paths not relative 0; outside
  addresses that could be loaded 0.
- No whole `npm test` (not owed).

### BUILD-24 AGAIN (the lead's order of 9:41 AM MT), MEASURED, done 10:18 AM MT

On main 261d92f5 in a worktree (/tmp/main-wt, sparse as my clone; `npm run build` exit 0 there), its built
page `?mode=probe&scene=game&window=wide`, LA1.1, seed 20261202, my own ride (rider `all`, kept alive,
recorded by tools/lib/judged-ride.mjs recordRide; no committed replay): 39583 steps, ticks 1 to 38714, the
level cleared (end: route clear, tick 38714, banked gold 1290, run level 32, kills 5429). Three passes, the
scripts and their facts kept under out/work/scene/b24/ (git ignores it):
- `node out/work/scene/built-b24.mjs wide 6`: a picture (renderGame) every 6 ticks over the whole level,
  6,460 pictures, 0 thrown; page errors (pageerror and console error) 0.
- `node out/work/scene/built-b24-cry.mjs wide`: a picture at every tick of the giant's card G1 (tell,
  strike, recovery), 252 pictures, 0 thrown, 0 page errors.
- `node out/work/scene/built-b24-kinds.mjs wide`: one still for each kind of strike at four fifths of its
  tell, 10 stills, 0 thrown, 0 page errors.

The War Cry is the card G1, its hazard "Warcry Rally" (a ring to 2.5 L). Twice in the ride: tell 18613 to
18679 (66 ticks), strike 18679 to 18709, recovery to 18745; tell 19150 to 19204 (54 ticks), strike 19204 to
19234, recovery to 19270. UNKNOWN why the first tell is 12 ticks longer than the second (the card says 0.9 s);
the Giant Hook's tells are 54 to 66 too. At 7:48 AM MT on 7fcf9876 the picture threw at 18600 and 18626
("The marks have no shape "entry""); on this main `ENTRY_MARK_LOOK` is 'circle' (kinds.ts l.393, STATED).

Strikes (Enemy.act going to `strike`), each with the tell the state held before it:

| body, form, card | strikes | after a tell | no tell | tell, ticks | a hazard in its tell |
|---|---|---|---|---|---|
| Boar Raider, regular, Hook | 8 | 8 | 0 | 42 | 0 |
| Gargoyle Hound, regular, Cut-in | 49 | 49 | 0 | 44 | 0 |
| Ironclad Captain, named elite, Shield-Wall Rally | 20 | 20 | 0 | 54 | 20 |
| Ironclad Captain, named elite, Heavy Cleave | 13 | 13 | 0 | 57 | 13 |
| Giant Boar Raider, giant, Giant Hook | 4 | 4 | 0 | 54 to 66 | 4 |
| Giant Boar Raider, giant, G1 (War Cry) | 2 | 2 | 0 | 54 to 66 | 2 |
| Gargoyle Hound, elite, Crossing Pair | 1 | 1 | 0 | 51 | 1 |
| Siege-Breaker Ogre, boss, B1 | 2 | 2 | 0 | 66 to 78 | 2 |
| Siege-Breaker Ogre, boss, B2 | 1 | 1 | 0 | 72 | 1 |
| Siege-Breaker Ogre, boss, B3 | 1 | 1 | 0 | 72 | 1 |
| all | 101 | 101 | 0 | 42 to 78 | 44 |

The two regulars' hazards (Hook 8, Cut-in 49) are laid at the strike with no tell phase of their own: by
game-plan/ENEMIES-behaviours.md l.81 a regular has no ground mark, the wind-up is the warning. What is drawn
for them before the strike is the painted wind-up pose alone.

What I saw
- The tell (tick 18660, attached as a crop of the fight's ring, 23d9755a8f3f): the painted Keep floor, the
  fight's grey ring, six entry marks at its wall drawn as small broken circles (my stop-gap look, not the
  plan's dashed grey; the ring's band covers a part of each), the Giant Boar Raider painted, cleaver raised
  and shield forward, at the middle of a red ring mark with a dark rim, a pale inner line and its filling
  band at about seven tenths, his health bar and a gold number over him, a hit spark and a weapon's line on
  him, the knight outside the mark at the lower right. The mark's painted rim is at 2.5 L grown by the
  plan's 0.47 L (200 px at 68.2 px a L, measured on the still). Fault: the knight's pale weapon wash lies
  over the mark's rim beside him.
- The strike (tick 18694, attached, 6d7b4d1afe28): the band a red disc with a dark rim and a small hole at
  the middle round the giant, who is mid-swing; six Boar Raiders stand on the six entry marks; the knight
  outside, below. The same fault: the wash over the rim.
- The ten stills of kinds (out/work/scene/b24/kinds-sheet-0.png, -1.png): a ring for the Shield-Wall Rally,
  a fan for the Heavy Cleave, a cone for the Giant Hook, a lane for the Crossing Pair and for the Ogre's
  B1, a circle for B2, a wide fan for B3; the two regulars with no mark, painted, small, beside the knight.
  Faults: at 24408 the elite Hound is hidden under its own hit flash, sparks and two damage numbers; the
  slowed ring on the elite and on the Ogre is the thin blue stand-in circle; the Ogre's fan tints a pillar
  that stands in it (the scene's order, the PICK at model.ts l.836 on main: a mark is laid over a solid).

UNKNOWN / NOT DONE
- 5 ticks of 6 outside the War Cries were not drawn. The other windows, other seeds, other riders.
- The elite Boar Raider (on the field from 10800), the event bodies and the six helpers struck 0 times in
  this ride: nothing of theirs is measured.
- A fault of my own tool, found and said: the json beside the first pass's stills holds the places of the
  chunk's last tick, not of the still's (the page's state is a live object). The cry pass's json has it for
  its `pos` and `rider` too. No number of this report is read from those fields; the third pass copies them.

The lead's question (10:02 AM MT), a danger mark over or under a solid standing in it: no line of the plan
settles it. It is the scene's PICK, marked at src/scenes/level/model.ts l.836 on main (l.876 here), on
game-plan/BALANCE-feel.md l.326 (a solid never blocks a danger mark) and kit/02-SUBJECT.md l.105 (a mark
over the floor, under the crowd); the lead's finding 151.4 of kit/PROGRESS.md has it: "Pick: leave it".

## SCENE 29 rev 2: R63, the rider's item says the end of his hit's safety and Reduce Motion (written Dec 3, 9:55 AM MT)

Branch `agent/scene-29`, for t33. Code head 87a644d1 (on rev 1's 23005148); this report is the commit after
it. `src/data/MANIFEST.json` not moved. `src/contracts/world.ts` MOVED by one more thing than rev 1's word
`status`: the optional flag `reduceMotion?: 4096` in `WorldFlags`. The lead's mail of 9:41 AM MT asks for "a
flag on his item; the name is yours"; a flag of an item is a bit of `WorldFlags`, so I took the file as lent
for that one line, as it was for `veteran` (R46). If that was not meant: the line and its comment leave
world.ts, and `FLAG.reduceMotion` of src/scenes/level/kinds.ts stays the scene's own (kinds.ts then drops
`satisfies WorldFlags` for that one name, as it would have for `veteran`). Nothing else of `src/contracts/`.

The two names, for the knight's painter (Q4)
- `endAt` on the rider's item (`WorldItem.endAt`, a field the contract has already): the tick at which the
  safety his last hit began ends. It comes and goes with `hitAt` and `angle`: absent until his first hit of
  the model's life, then held until the next hit or a reset. So the outline's span is `hitAt` to `endAt`.
- `reduceMotion`, bit 4096 of `flags` (`WorldFlags.reduceMotion`): set on the rider's item in every picture
  while the player's Reduce Motion is on, hit or not; on no other item. `hitAt`, `angle` and `endAt` are
  given the same under both settings (MEASURED, the test below).

What it holds
- model.ts: at the event `riderHit` the scene reads `state.rider.safetyUntil` once and keeps it. The rules
  write that timer at the landing, in the event's own tick (STATED, src/sim/rider/index.ts l.1127:
  `rider.safetyUntil = tick + ticks(lord ? lord_hit_grace_s : safety_after_hit_s)`), so the kept tick is
  the end of the safety that hit began. Two other rules raise the timer later with no hit (l.1659 a revive,
  l.1698 an overlay's safety): the kept tick does not follow them, since the order asks for the timer "as
  that hit set it".
- kinds.ts: `FLAG.reduceMotion`; the comment of `DrawItem.endAt` says the rider's reading.
- The scene draws nothing new: no outline, no jolt of the knight. Both are the painter's.

PICK (1 new; 66 in my folders, was 65. MEASURED: `node tools/picks.mjs`, then
`rg -c "^- \`(src|tests)/scenes/level" work/PICKS.md` = 66; work/PICKS.md put back, not committed)
- src/scenes/level/model.ts, at the event `riderHit`: the event carries no end of the safety
  (src/sim/contract/events.ts), so the scene reads the state's timer at the tick it is told of the hit and
  does not work the two settings out again (which of the two a hit took, lord or not, is not on the event
  either). To undo: one line. A NEED of the contract only if this is ever wrong: the tick on the event.

Tests (tests/scenes/level/seam-rider.test.ts, 3 new; seam.test.ts, 1 moved)
- on a made state: no `endAt` before a hit; the test lays the timer as the rules do (the event's tick plus
  `ticksOf(settingNumber('safety_after_hit_s'))`), the hit's picture says that tick; the timer is then moved
  by `revive_safety_s` with no hit and the item still says the hit's end, at three places between two ticks;
  a second hit by `lord_hit_grace_s` says the new end; a reset forgets hit and end; no body carries `endAt`.
- on the real rules (createSim, the first ride, the wide window, the rider standing, kept alive, for 64
  lengths of the safety): at each `riderHit` the item says the event's tick and that tick plus
  `ticksOf(settingNumber('safety_after_hit_s'))`, and that equals `state.rider.safetyUntil` in that tick;
  between hits it stays the last hit's; more than one hit landed (the test fails if not).
- Reduce Motion: the bit is absent while off; on, it is on the rider before any hit, at the hit, and at
  three places between two ticks, and on no other item of the list; `hitAt`, `angle` (checked against the
  striker's place) and `endAt` are the same on and off; off again, the bit goes.
- seam.test.ts: the names the scene's FLAG has and the world's FLAG has not yet were `veteran` alone and are
  now `veteran` and `reduceMotion`. No test of another part moved. STATED: src/world/sheets/words.ts types
  its own bits as `WorldFlags` and compiles with the optional name unset (tsc clean, MEASURED below).

Controls (MEASURED: model.ts copied to /tmp, broken, `npx vitest run tests/scenes/level/seam-rider.test.ts`,
put back, `cmp` equal)
- A, the timer read at every picture and not kept: 1 failed, 10 passed (the test of the end).
- B, the bit set only after a hit: 1 failed, 10 passed (the test of Reduce Motion).
- C, the kept end not cleared at a reset: 11 passed, NOT RED. The end is only given while `hitAt` is, and
  a reset clears `hitAt`, so the line cannot be seen from outside; it is there for tidiness only. Said, not
  hidden.

MEASURED on 87a644d1
- `npx tsc --noEmit`: no output, exit 0.
- `nice -n 19 npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`: 34 files,
  230 passed, 0 failed, 0 skipped (was 227).
- `node pipeline/parts.mjs --check`: PASS.
- `nice -n 15 npm run build`: exit 0; dist/ holds 2708 files, 69387938 bytes; paths not relative 0;
  outside addresses that could be loaded 0.
- No whole `npm test` (none is owed of me, the lead's 6:55).

NOT DONE
- The outline and the jolt themselves: the painter's (Q4), not the scene's.
- `FLAG` of src/world/index.ts does not carry the bit yet (not my file): a painter reads 4096 by
  `WorldFlags.reduceMotion` until it does.
- kit/addenda/012-sizes-and-lengths.md is named in two comments and is on main 261d92f5, not on this branch
  until main is merged (the lead says when).
- No still: nothing of the picture changes by this rev with no painter reading the two names.

## SCENE 29: the kind `status` (R62): a body's slowed ring, stun mark and gold dot as items of their own (written Dec 3, 9:41 AM MT)

Branch `agent/scene-29`. For t33. Code head cffb1f59; this report is the commit after it. It stands on SCENE
28's head f0608389 (received for t32, not on main yet: the mend of standIns() it reads is there), and so on
main d2f4fe5b; main is merged again when the lead says it moved. `src/data/MANIFEST.json` not moved.
`src/contracts/world.ts` MOVED by the one word `status` in `WorldKind` (lent, the lead's mail of 9:30 AM MT;
R62), after `enemy`; nothing else of `src/contracts/`. Every other file is of `src/scenes/level/`,
`tests/scenes/level/` and this report.

What it holds
- kinds.ts: `ITEM_KINDS` gains `status` between `enemy` and `health`; `STATUS_MARKS` (each look with the bit
  of the body's flags it stands for: slowed, stunned, gold) and `STATUS_LOOKS`.
- model.ts: right after each living body's item, one item of the kind `status` for each of the three facts
  the body carries, in the order slowed, stunned, gold. Each has the body's id, its drawn place (x, y), its
  radius as `size`, its facing and its flags; form `''`, t 0. An elite going off has none; a dead body has
  none. A winding body's second item (over the rider) has none: the marks stay with the body's first item.
- table.ts: the row `status` lays a look by the stand-in `level.enemy.flash` where no painter of src/world/
  is named for it, and by the painter where one is (`register('status', look, ...)`). The body's row lays
  none of the three any more. `Row.over` and `KEPT_OVER` are gone: the scene lays nothing over a painted
  thing. `casesOf('status')` is the three looks with the form `''`.
- standIns(): `level.enemy.flash` is tied to the land's bodies and to the three looks, and leaves when all
  of them have painters; before, it could never leave. Its line in standins.ts and STAND-INS.md says so.
- The ids left on land 1 are the same 8 by this change (STATED, from the cases; not run on a built page).

What changed to the eye, with no painter (STATED from the code; SEEN on the still below)
- The stand-in's slowed ring was laid under the silhouette and is now laid over it, since it is an item
  after the body. It is a thin ring wider than the body's radius; where a silhouette reaches past its
  radius (a wing, a spike) the ring now crosses it and before lay under it.
- Nothing else of a stand-in's picture moved: the same shapes, places, sizes and colours.

Tests (tests/scenes/level/status.test.ts, new, 8 tests)
- the looks and their bits; the table asked for exactly the three;
- in every window of Phase 1, at three places between two ticks: each body's marks follow it with no other
  item between, are exactly the facts the state gives it (read from Enemy.slowMult, stunUntil, carriesGold),
  and carry the body's id, place, radius, facing and flags; each look is seen at least once;
- a body with no fact has none; one with all has three in order; a stun that is over has none;
- an elite going off has none, whatever he carried;
- each look by the stand-in: one part, the ring about the body and wider, the stun mark over its top, the
  dot within it, faint on a body nothing can aim at; a look the scene does not know throws;
- a painter of one look takes that look alone and reads the body's id, place, radius and flags;
- a painted body's marks by the stand-in, a stand-in body's marks by their painter;
- `level.enemy.flash` leaves with the last of the bodies and the three looks, and names what is open.
Moved with the kind: model.test (the layers: `status` lies among the bodies), table.test (the body's picture
no longer changes with the three facts; each look is a picture of its own), seam.test (nothing is kept over
a painted body; every id can leave look by look), wind-up.test and cleared-solids.test (the marks move among
the bodies as the bodies' own order does, so they are counted and the other kinds held to their order).

CONTROLS, MEASURED (each put back, `cmp` clean)
- a mark listed for every body whatever it carries: status.test fails (2);
- the body's flags not written on the mark: status.test fails (1);
- one look not asked of the table: seam.test and status.test fail (3);
- the body's row laying a gold dot again: table.test fails (1).

MEASURED on cffb1f59 (Dec 3, 9:38 to 9:39 AM MT)
- `npx tsc --noEmit`: clean.
- `nice -n 15 npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`:
  34 files, 227 passed, 0 failed, 0 skipped.
- `nice -n 15 npx vitest run tests/world tests/scene.test.ts` with two of my files, on the tree before the
  commit: 32 files, 457 passed, 0 failed, 4 skipped (the painters' tests that read the scene's list hold).
- `node pipeline/parts.mjs --check`: PASS. `nice -n 15 npm run build`: exit 0.
- The whole `npm test`: NOT RUN (not owed, the lead's mail of 6:55 AM MT).

Still (out/work/scene/, git ignores it; looked at)
- `node src/scenes/level/dev/still.mjs --windows wide`: level-wide.png (sha256 ac9765ec287b), the demo state
  from the source, 35 bodies, 560 parts, 0 requests to another site. A crop of its middle is
  attach/scene29-status-demo-wide-crop.png (8e0df4a166e2).
- What I see: gold dots inside four bodies (three red, one grey); thin pale blue rings about four bodies to
  the right of the knight, one of them white from a hit; small dashed yellow rings over the tops of three. FAULTS: the slowed ring
  is one thin line and is hard to find among the weapon's sweep and the white hit bodies; a dashed ring over
  a body's top reads as a mark and does not say "stunned" by itself. Both are the stand-in's as it was.

PICKS: 65 in my folders (`node tools/picks.mjs`, counted and put back), none new.
- Not a PICK, the lead's ruling: the order of a body's marks is the order the ruling names them.

NOT DONE
- No built-page ride and no count of ids on a built page for this rev (no ride was ordered).
- `ENTRY_MARK_LOOK` = `WARNING_ENTRY` again: waits for the marks' `entry` case on main.
- `FORMS_OF_KIND` read from the data's table: waits for that table.

## SCENE 28: ground shapes under the bodies (R60), the stand-in list by the land in hand, the lanes' ride, on main d2f4fe5b (written Dec 3, 9:24 AM MT)

Branch `agent/scene-28`. For t32. Over SCENE 27's listed head 3adc6c36 (which stays on `agent/scene-27`) and
main d2f4fe5b (T30 LANDED, merged 2b24fd6d, the trailer on it). Code head 54a49002; this report is the commit
after it. `src/data/MANIFEST.json` not moved. No file outside `src/scenes/level/`, `tests/scenes/level/` and
this report. The section below ("so far") holds the cut behind the body and the death's cure, both on this rev.

1. R60 (the lead's mail of 9:02 AM MT), d54a3fbb
- The painter's claim CHECKED, right: model.ts laid every weapon's shape after the bodies.
- Now: `GROUND_SHAPE_LOOKS` (`mutation_fire`, `censer`; kinds.ts) are listed after the danger marks and
  before the gems, the gold, the pickups, the chests and every body; every other shape where it was.
  PICK (BALANCE-weapons.md l.1211): over the danger marks, so an enemy's mark is not hidden by the trail.
- Test: weapon-shapes "lists a shape that lies on the ground under the bodies, a body on a trail over it;
  every other shape over them (R60)": reads the order of the list with a body on a trail, the live shape and
  the kept one, and holds the two looks to the rules' own ids (censer.id, mutationId('fire')).
- CONTROLS, MEASURED (each put back): the live list's filter off: fails; the kept list's filter off: fails;
  `isGroundShape` always false: fails.
- TOLD to the effects' painter: the order of the list moved for these two looks.

2. standIns() (the lead's mail of 9:02 AM MT), 692e8015
- The painter's claim CHECKED. MEASURED before the mend, built page of trial t30 with my folders laid over,
  LA1.3: 20 ids, the painter's 20. RIGHT for trace, shape, shot, ring and (in part) spark: `casesOf` gave
  those kinds one case no thing has (table.ts, the old l.1005, `default: return [[NO_SUCH, NO_SUCH]]`), which
  only a painter of every look and every form answers. INEXACT in one word: "whatever is painted": a line
  (ANY, ANY) did take an id off (burst and number left that way). Spark was painted ('', ANY) and
  ('guard', ANY) and still stood: that is the fault as he says it.
- Now (table.ts): `casesOf(kind, land?)` names real cases for every kind, each one the model writes and a
  painter can name look by look; `standInCases(land?)` gives each id its own cases; `standInIdsLeft(land?)`
  and `standInsWhy(land?)` are read off them; `view.standIns()` asks with the land of the level last listed
  (model.landInHand()), and with no land before the first list (then every land's, as before).
  What the land narrows: the floor (its own), the bodies (its bestiary, each in the forms it can show), with
  them the health marks and the deaths, and the solids. What an id is tied to: a floor to its land, a solid
  to its class, a spark to its look, the form's mark to every form but `regular`, the going to the elites'
  forms and the cue's look.
- PICKS (4 new, marked in the code):
  a. kinds.ts FORMS_OF_KIND: the data has no table of the forms a body can be listed in. Read the widest
     way: a Regular as regular, elite, helper and event; a Named elite, Giant, Boss, Lord in the one form
     (a lord is `boss`, contract types.ts l.454). A NEED: such a table in the data, or the lead's word.
  b. kinds.ts shapeCases: every weapon of the data (base, evolved), every fusion, every mutation line is
     taken to lay a shape. STATED (rg `show(` in src/sim/weapons on main d2f4fe5b): blight_curse.ts calls none,
     so its look may never be listed; a painter's line for it (look, ANY) is what empties the id.
  c. table.ts: the class `pillar` is drawn by the table and listed by no rule of today (src/sim/field/
     solids.ts l.168), so it is asked for with no land only.
  d. table.ts: a shot is asked for in both phases (its form is its hazard's phase).
- LAND 1, MEASURED on the built page of this rev (`npm run build`, then `node out/work/scene/built-lane.mjs
  wide LA1.3`, build 54a49002, probe mode, `showcase.info().standIns.scene`): 8 ids left, from 20.
  Why each stays (the cases: MEASURED by `standInCases('LA1')`; which have a painter: STATED, read from
  public/assets/la1/pack.json and src/world/ on main d2f4fe5b):
  - `level.enemy` (52 cases: 22 bodies of LA1's bestiary in their forms) and `level.enemy.form` (42): the
    pack paints the Boar Raider, the Gargoyle Hound, the Giant Boar Raider, the Ironclad Captain and the
    Siege-Breaker Ogre; 17 bodies of the land have no painter in any form.
  - `level.enemy.health` (22): no painter of the kind `health` is named at all.
  - `level.elite.going` (14): the cue (ring `going`, 2 forms) has no painter; 8 regulars and the Houndmaster
    have no painter in an elite's form.
  - `level.shot` (8): no painter of the kind `shot`.
  - `level.weapon.trace` (54: 48 of `shape`, 6 of `trace`): no painter of `trace`; of `shape` none on main
    (the effects' painter's lines for the mutations are on his branch, for WORLD 7).
  - `level.ring` (7): `riderHit` has a painter; pickup, gem, heal, level, chest, revive have none.
  - `level.enemy.flash`: CANNOT LEAVE BY A PAINTER. The scene lays it over every painted body (`Row.over`:
    the slowed ring, the stun mark, the gold carrier's dot). A NEED and a question to the lead (below).
  Left the list for land 1: `level.weapon.spark`, `level.guard.spark` (both painted), `level.solid.small`,
  `.medium`, `.long` (the three classes the rules list are painted), `level.ground.LA2` to `.LA8` (not this
  land's floor).
- Tests (seam.test.ts): "keeps standIns() true ..." (reworked: the bodies' forms, `standInsWhy`); "lets every
  stand-in leave by painters named look by look, with none of every look ..." (every case registered by its
  own look and form, for no land and for land 1: the list empties but for what is kept over a painted thing;
  one case taken back brings back exactly its ids); "asks every kind for looks the model writes and a painter
  can name ..." (the shapes' looks against the data's weapons, fusions and the rules' mutationId; slots;
  sparks; rings; shots among the hazards' looks); "narrows the list to the land in hand ..." (the scene's
  own list after a level is listed).
- CONTROLS, MEASURED (each put back): a ring asked for by a look no thing has: "asks every kind ..." fails;
  the view asking with no land: 2 tests fail; the pillar asked for under a land: fails.
- QUESTION, `level.enemy.flash`: MY PICK: the slowed ring, the stun mark and the gold dot stay the scene's
  and the id stays on the list until the bodies' painter takes them from WorldItem.flags (they are there
  today) and says so; then the scene's `over` goes in one rev with his. Not done alone: it would lay each
  mark twice or not at all for a rev.

3. The lanes' ride and the built page, 54a49002
- tests/scenes/level/lane-ride.test.ts (2 tests), on the boss's own fixture (tests/sim/boss/helpers.ts, read,
  not changed): the Siege-Breaker's Charge and the giant Charger's lunges, every tick of the first loop: one
  ground mark a lane, whole in the tell, live cut at the back of what hurts or of the body's circle where
  that is farther back, never growing back, never across the body. CONTROL, MEASURED: the body never read:
  the Charge's test fails (the Ram's passes: there the hurt's back is the farther one).
- The built page, MEASURED (the run above; my own ride, seed 20261202, the last rider of the bots, kept
  alive; no committed replay, as ruled; errors 0, faults 0, 1 lane seen, first at tick 12840). Stills under
  out/work/scene/built-lane-28m/ (git ignores it); what I see:
  - tick 12879, the tell (as-it-is sha 1c7dea19ad78): the whole lane from the Ogre at the ring wall to its
    far end, the fill grown to about half with its edge line. FAULTS: the stump and the paving in the lane
    are tinted by the mark; the health bar over the Ogre is the stand-in's; the pale sector and disc at the
    knight are the weapons' stand-in washes; a blue ring at the Ogre's feet is the scene's slowed mark.
  - tick 12944, the strike (as-it-is sha f58a522177c4): the lane begins behind the Ogre's circle, bare grass
    behind it, kept ahead to the far end. FAULTS: his painted back comes right up to the cut edge; his head
    and club stand over the lane's far side edge; the stump in the lane is tinted; a stand-in trace line and
    a pale capsule run from the knight to the hit; the damage number 106 sits on the stand-in health bar.

MEASURED on 54a49002, 9:17 to 9:19 AM MT: `npx tsc --noEmit` clean; `nice -n 15 npx vitest run
tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`: 33 files, 219 passed, 0 failed, 0
skipped; `node pipeline/parts.mjs --check` PASS; `npm run build` exit 0. Whole `npm test`: not run (not
owed). PICKS: 65 of mine (`node tools/picks.mjs`, counted, the file put back), 5 new on this rev.

NOT DONE
- `ENTRY_MARK_LOOK` back to the entry's own look: waits for the marks' painter's case on main (WORLD 7).
- The Loose Drum: not drawn, as ordered.
- The "why" on the built page itself is not read from the page (the page gives the ids alone).

## SCENE 28, so far: the cut behind the body, the death by the painters of the picture (written Dec 3, 8:48 AM MT)

Branch `agent/scene-28` (code 2226bcc8, over SCENE 27's listed head 3adc6c36, which stays where it is on
`agent/scene-27`). The lead's mail of 8:41 AM MT. For t32. NOT YET A FINISHED REV: the merge of main waits
for T30 LANDED, and with it the ride test and the built-page still on the rev.

ON THE REV
- The cut edge (the lead's ruling: "the lane's cut lies at the back of the body's circle where that is
  farther back than the hurt shape's back, so it never crosses the painted body"): `keptLane(lane, hurt,
  body)` (footprint.ts). The body is the hazard's owner (`Hazard.ownerId`), living, at the place the picture
  draws it (between `prev` and `pos`); a hazard of no body, or of a body that is gone, is cut as before.
  PICK (new, footprint.ts): a body whose circle does not touch the lane's band or lies past either end is
  not read (a lord beside the herd he sends). To undo: drop the test of `onLane`.
- The search you asked for (figures the model keeps from an event with something read off the registered
  painters). Read: every `lookFor`, `topOver`, `drawnHeightL` of src/scenes/level/ (`rg`), and what calls
  them. FOUND: 1 beside the number, in the picture: the death (`enemyKilled`, model.ts). Whether the dead
  body was kept and whether a burst was made were both asked at the death. CURED the same way: both are kept
  at every death; the list asks the painters at each picture (`burstShown`; the dead body's own test was
  there). Bars, pips, status marks, the elite's rim and the callout: STATED, none keeps a painter's answer;
  each is read off the state and the painters at the list. `table.ts` (`wholeKindPainted`,
  `standInIdsLeft`): asked when called, nothing kept.
  A second, NOT a picture and NOT touched: the props' sound signals (prop-sounds.ts) ask the painted world's
  feeds once a tick ("each answering only while its pack's textures stand"), so a page whose pack comes in
  later sends `scene.propInView` later. That is the sound's, by its own design; listed as seen.
  STATED, a side of the cure: a burst that is not shown (a painted death with no painter of the burst) now
  takes a place of the scene's cap of marks, where before it was never made.
- Tests: hazard-mark "keeps a live lane ..." holds the body's cases (wider body, body ahead, off the band,
  past each end, touching from the side, the owner in the picture at alpha 0 and a half, gone, none);
  seam-bodies "one step is one picture: a death ...": two models over one made run, one ticked with no
  painter and one with, every picture of the two one list, with the painter in and with it gone.
- CONTROLS, MEASURED (each put back): the old model.ts stashed: both tests fail (2 failed, 16 passed of the
  two files); `onLane` not asked: the lane test fails; the body never read: the lane test fails.
- MEASURED on 2226bcc8, 8:45 to 8:48 AM MT: `npx tsc --noEmit` clean; `npx vitest run tests/scenes/level
  tests/no-clock.test.ts tests/engine-math.test.ts`: 32 files, 213 passed, 0 failed, 0 skipped;
  `node pipeline/parts.mjs --check` PASS; `npm run build` exit 0. Whole `npm test`: not run (not owed).
- PICKS in my folders: 60 (1 new). MANIFEST not moved.

SEEN, the built page with the new cut (scratch: trial t30 1827c42b with this rev's files laid over,
`node out/work/scene/built-lane.mjs wide LA1.3`, exit 0, no error, no fault; LA1.3 seed 20261202, Breaker
Charge, tick 12944 live; `out/work/scene/attach/scene28-built-lane-t30-overlay-LA1.3-live12944-cut-at-body-200.png`,
86ba44366000, as it is on the left, stand-ins on the right):
- The lane's square back edge now lies behind the Ogre's circle (the ring round his feet), a little clear
  of it, with bare grass behind; before it ran across his back foot. From the facts file: the body's back
  lies 27 px farther back along the lane than the back of what hurts.
- Faults: his painted back and cape come right up to the cut edge (the picture is wider than the circle
  there), and his head and shoulder stand over the lane's far side edge. The cut no longer crosses his feet;
  it is not clear of the whole painted body. A stump inside the lane is tinted with it.

NOT DONE: merge of main (T30 not landed at 8:48, origin/main b370ceda); the ride test and the built still
on the rev; `ENTRY_MARK_LOOK` back (MARKS 8 not on main); the Loose Drum (no contract word).

## SCENE 27, the 77 of step 40047: one step is one picture (written Dec 3, 8:38 AM MT)

Branch `agent/scene-27`. The lead's mail of 8:30 AM MT, point 2; the marks' painter's (Q6's) case of 8:40 by its stamp.

WHICH IS AT FAULT: neither the stills' clock nor the number's life. It was the number's HEIGHT, and the fault was the scene's (mine).
- STATED (read): the game's page ticks the scene on every step of the rules with that step's events
  (`src/app/core.ts` onStep, `src/app/game.ts` scene.tick), whether or not a picture is drawn between; a
  number's `born` is the event's tick and its life is the setting's. So age and fade are one on both paths.
- STATED (read, the cause): `SceneModel.number()` reckoned how far over the body the figure starts at the
  HIT, from the painters registered then, and kept it. A page stepped from the replay's start with no
  picture between has no pack in yet (the packs come in at the first picture), so the hit of step 40014 got
  the stand-in's height; a page that drew step 40009 first had the painters, and got the painted one.
- THE CURE (on the rev): the figure keeps what its body was (look, form, radius) and the height is reckoned
  at each picture (`numberLift`, model.ts), by the painters registered at the picture. No number of the game
  moved; the rules are not touched.
- MEASURED: Q6's own command on this tree (main 7fcf9876 and this rev), its replay
  (`la1-1-none-seed-0-on-7fcf987.json`), `node src/world/marks/dev/still.mjs --replay <it> --steps 40047
  --painted --interface off` and again with `--steps 40009,40047`: both exit 0, 113 checkpoints met each, and
  the two stills of step 40047 are one file, sha256 49165a9fbbbb (`cmp`: the same). Before the cure Q6 had
  225e56c1b73b and 821d88c877b6, 1,304 px apart.
- SEEN (the still, cropped 3x, `out/work/scene/attach/scene28-77-step40047-one-picture-300.png`, ab6a22e16902):
  a pale, far faded "77" standing high over the Ogre's health bar, clear of it, over the road's edge: the
  height Q6's still 1 had. Faults seen: the health bar under it is a plain red box with a black rim (no
  painted track in this view); the figure is nearly lost against the road where it crosses it.
- The test: `tests/scenes/level/seam-marks.test.ts`, "one step is one picture": a hit with no painter
  registered, then the painters, against the painters then the hit, for every living body of the demo;
  the two must be one, must differ from the bare one, and go back when the painters go. CONTROL, MEASURED:
  with the old model.ts (`git stash push src/scenes/level/model.ts`) it fails ("enemy_la1_boar_raider
  regular: expected +0 to be 0.55"), 1 failed, 7 passed; put back, it passes.
- One older test of mine read a bare figure after the painter was in and leaned on the kept height
  ("starts a damage number over a painted body clear of the mark's top"): it now reads the bare one first.
- MEASURED on this rev, 8:36 AM MT: `npx tsc --noEmit` clean; `npx vitest run tests/scenes/level
  tests/no-clock.test.ts tests/engine-math.test.ts`: 32 files, 212 passed, 0 failed, 0 skipped.
- MEASURED on the code of this rev, 8:39 AM MT: `node pipeline/parts.mjs --check` PASS; `npm run build` exit 0
  (paths not relative 0, outside addresses that could be loaded 0).
- PICKS in my folders: 59 (none new). MANIFEST not moved.

NOT DONE: the merge of main (T30 not landed at 8:38), and with it the ride test and the built-page still on
the rev (ready on scratch, as below). Other kinds whose height or place is kept at the event from a
registered painter: UNKNOWN, not searched beyond the number.

## SCENE 27, since a29b391b: the Stampede's case, the controls, the ride and the built-page still made ready (written Dec 3, 8:31 AM MT)

Branch `agent/scene-27`. The lead's rulings of 8:14 and 8:16 AM MT; the three things owed before it rides.

ON THE REV (243da71d and this report)
- `footprint.ts` `CUT_BEHIND = ['lane', 'stampede']`: a live footprint of either kind is kept from the back
  of what hurts (its hindmost middle along the footprint's way, less its radius) to the far end. The way is
  the footprint's own; a hurt shape of no length (the herd's disc) is read as it is. A preview
  (`HazardMark.preview`) is never cut and stands at `t` 0; from the tick its key is cleared the tell's share
  is counted from `Hazard.tellAt`.
- `tests/scenes/level/stampede.test.ts` (2 tests) on the boss roles' builder's fixture
  (`roleFixture(skylord, 'Skylord', true)`, tests/sim/boss/role-helpers.ts, read and not changed): the Cross
  Swoop's second lane is whole as a preview and through its own tell, its share by `tellAt`, then cut from
  the herd's back, the far end kept, never growing back, more than half the lane cleared by the dive's end.
  The Swoop's lane and the cross's first lane: with no mark (today's main) drawn from what hurts, as before;
  with a mark, by the same rule. WHICH REV OF J2's IT NEEDS: the second lane's half needs nothing new; the
  first lanes' marked half needs J2 STAMPEDE MARK, agent/boss-2 c6620c8d. MEASURED on the scratch tree below
  with that rev's skylord.ts laid over it: 2 passed, and with `stampede` out of CUT_BEHIND both tests fail
  (so the marked branch is the one that ran).
- `tests/scenes/level/hazard-mark.test.ts`: the kinds of CUT_BEHIND, the whole-lane hurt shape (nothing
  cut), a preview whole, a disc of no length.
- CONTROLS, each put back after, each fails its one test and no other of the file: an unmarked `once`
  capsule no shot (fails tests 1 and 4); kind `none` laid; `mark.from` not read; a box not drawn in;
  `tellAt` not read; `preview` not read for `t`; `stampede` not cut; a live preview cut. On the stampede
  test: `stampede` not cut, the radius left out of the cut, `tellAt` not read, an unmarked lane drawn
  another way: each fails. PLAINLY: "`preview` not read for `t`" does NOT fail the stampede test (the
  Skylord writes `tellAt` at the first dive's end, which gives 0 by itself); the hand-laid test holds it.
  I wrote "5 of the 7 new tests have no control" in the first mail: the count was 4 tests (5 things).
- MEASURED 8:19 AM MT on 243da71d: `npx tsc --noEmit` clean; `npx vitest run tests/scenes/level
  tests/no-clock.test.ts tests/engine-math.test.ts`: 32 files, 211 passed, 0 failed, 0 skipped.

MADE READY ON A SCRATCH TREE, NOT ON THE REV (main has no lane of J's until T30 lands; the order is to merge
main only after "T30 LANDED"). The scratch tree: a worktree of origin/trial/t30 1827c42b, for reading and
running only, never merged, with this rev's files of my folders and the two lent lines laid over it.
- THE RIDE ON J'S REAL LANES: `tests/scenes/level/lane-ride.test.ts` (2 tests; kept in out/work/ until the
  merge, since it cannot pass on a tree without the giants). The boss's module on its own tests' fixture
  (tests/sim/boss/helpers.ts), every other module a stub: it is a walk of the boss, NOT a ride of the whole
  rules. The Siege-Breaker's first loop (Breaker Charge: a lane that stays, the hurt a leading edge) and the
  Giant Battering Rammer's first loop (two Giant Rams and the Wall Breaker: `once` lanes, the footprint a
  box, the hurt the ground the body swept). Every tick: one ground mark and no shot; in the tell the whole
  lane and the share by `tellAt`; in the strike the lane from the back of what hurts, on the lane's line,
  never growing back, never beginning ahead of the body's middle. MEASURED: 2 passed; `lane` out of
  CUT_BEHIND: both fail; a marked `once` capsule a shot: the giant's fails ("['hazard', 'shot']").
  Seen in it: Giant Ram, 72 ticks of tell and 42 of strike, the lane 2.9 L, all of it cleared by the end.
- THE BUILT PAGE: `npm run build` exit 0 on the scratch tree; `node out/work/scene/built-lane.mjs wide
  LA1.3` (probe mode, the game, seed 20261202, the knight kept alive by the test's switch, the ride recorded
  by the bots' rider `all`, route clear at tick 41165), stepped a step at a time to the Siege-Breaker's
  first Charge. No page error, no fault of a picture. Two pictures, each as it is and under the stand-ins'
  view; the copy mailed is the four cut out at 200 percent:
  out/work/scene/attach/scene27-built-lane-t30-overlay-LA1.3-tell12879-live12944-200.png 99f267d65089.
  WHAT I SEE. Tick 12879, the tell (39 of 78 ticks): the Ogre at the ring's wall on the left; a crimson
  lane with square ends and a dark outline runs from behind him up and right across the ring to the knight;
  the half nearer the Ogre is filled denser, a dark line across the lane where the fill's front stands. A
  pale round wash of the knight's own lies over the lane's far end. Tick 12944, the strike: the Ogre has
  run about half the lane; the lane now begins at a square edge that crosses his body about at his back
  foot and runs to its far end as before; behind him the grass is bare. FAULTS, plainly: the edge of the
  cut passes through the Ogre's painted body and not behind all of it (the hurt shape's back lies ahead of
  the sprite's back; my pick 3); the cut end is square here (the marks' painter squares a lane) where my
  stand-in's is round; a hit spark of the knight's weapon lies on the Ogre in the strike's picture.
- BOTH are run again on the rev after the merge, and the test committed then.

THE STEP AND THE PICTURE (the lead's 8:30, point 2): asked of Q6 at 8:30 AM MT for the exact case; not
answered yet. STATED from my code: a number lives `LIFE_S.number` from its event's tick, and the scene
takes events only in `scene.tick(state, events)`.

## SCENE 27: a hazard's printed footprint, the live lane cut behind its body, the rider's turnFrom (written Dec 3, 8:10 AM MT)

Branch `agent/scene-27`, on SCENE 26 (it holds 22 to 26; the stopgap `ENTRY_MARK_LOOK` is still in). The
lead's ruling of 7:59 AM MT (BUILD-28 2d), R53's half of the scene (7:21 AM MT) and Q4's rule of 8:03 AM MT.
main 717d0290 and T30 are NOT merged (the order: only after "T30 LANDED"). `src/data/MANIFEST.json` not moved.

WHAT IT HOLDS
- `src/contracts/world.ts` (lent for the one field): `WorldItem.mark?: string`, the kind of the printed
  footprint (`Hazard.mark.kind`) on a ground mark; absent where the hazard carries none.
- `src/scenes/level/footprint.ts` (new, no state): `printedOf`, `isShot`, `isGround`, `laneOf`, `keptLane`.
  A live `once` capsule with a footprint is ground, not a missile; with none it is a shot, as before.
  The kind `none` lays nothing on the ground; a footprint is not laid before `mark.from`.
- `src/scenes/level/model.ts`: a hazard with a footprint is drawn from `mark.shape`, not from the shape that
  hurts; its kind is written on the item; a box is given as the capsule that lies in it (Q6 squares a lane
  by `len + 2r`, src/world/marks/shapes.ts l.72 to 76, so the rectangle that holds the capsule is the box);
  a LIVE mark of the kind `lane` is kept only from the back of the shape that hurts to its far end (R53: the
  part behind the body cleared, the part ahead kept); in the tell the whole lane stands. The tell's share is
  counted from `Hazard.tellAt` where the maker wrote it (else from the tick the scene first saw it).
- `turnFrom` on the rider's item wherever `since` is, by Q4's rule to the letter (the flip is
  `facing_flip_s` in ticks, read from the data). `WorldItem.turnFrom?: number` is in
  src/contracts/world.ts with its comment (lent by the lead at 8:09 AM MT, the second lent line of the rev).
- `src/scenes/level/dev/dev.ts` (`sceneDev.loadLane`) and `dev/lane-still.mjs`: the still of a lane.

PICKS (3 new, 2 to 4 below; the list of my folders stands at 59, MEASURED `node tools/picks.mjs`,
work/PICKS.md put back). The first is no pick any more: it was ruled.
1. RULED: footprint.ts `GROUND_AND_SHOT = ['boltLine']`: a swept shot is listed twice while live, the ground of its
   footprint and the shot of its own shape (the disk is a thing the player sees fly). Every other kind is
   ground only. RULED so by the lead at 8:09 AM MT; the comment keeps the plan line it rests on.
2. footprint.ts `laneOf`: a box shorter than it is wide has no capsule inside it along its length; it is
   given as a capsule of no length, as wide as the box is long (a round spot). No maker writes one today.
3. footprint.ts `keptLane`: "behind the body" is read as behind the hindmost point of the shape that hurts
   in this tick (game-plan/ENEMIES-animation.md l.113), since the state gives the scene the hurt shape and
   not the body's own back. For a giant's lunge (a capsule swept from last tick's place to this tick's) the
   cut is a tick's travel behind the body, not at its back.
4. model.ts: `Hazard.preview === true` is shown at the first moment of its tell (t 0), for the seam has no
   word for "a preview". NEED: a word on the item, or a look, for a previewed mark (the Skylord's stampede).

MEASURED 8:09 AM MT, and again at 8:11 AM MT on the tree of this rev after the lent `turnFrom` line
- `npx tsc --noEmit`: clean. `npx vitest run tests/scenes/level tests/no-clock.test.ts
  tests/engine-math.test.ts`: 31 files, 209 passed, 0 failed, 0 skipped. `node pipeline/parts.mjs --check`:
  PASS. `npm run build`: exit 0, 0 outside addresses, 0 paths that are not relative.
- Controls, each put back after: (1) no cut of a live lane: 1 failed (the kept-lane test); (2)
  `GROUND_AND_SHOT` emptied: 1 failed (the swept-shot test); (3) a marked `once` capsule still a shot: 1
  failed (the ground test); (4) `turnFrom = now`: 1 failed (the turnFrom test). The tests for `none`,
  `mark.from`, the box, `tellAt` and `preview` had NO control run.
- The turnFrom test walks Q4's two rows by the data's own flip (turns at 10, 13, 16, 19, 22 and at 10, 11,
  12 scaled to the flip in ticks) and holds each `turnFrom` against the rule computed in the test.

THE STILL (`node src/scenes/level/dev/lane-still.mjs`, exit 0, no page error, nothing asked of another site)
The dev page, wide window 1920x1080, the demo state with a lane laid on it by hand as a giant's lunge keeps
one (`once`, `mark` of the kind `lane` with a box); NO ride of the rules, NO pack entered: the mark is my
stand-in's, not Q6's painter. The lane runs from y 626 to 1030 px at x 960, half width 43.2 px. Copies in
out/work/scene/attach/ (hashes from the copies), each the lane cut out at 200 percent:
- scene27-lane-wide-tell-200.png ce3239f3a255: the whole lane as one pale orange capsule from under the
  knight's foes to the wall band, a darker fill grown down about half of it. No fault seen in the lane; it
  lies over one stand-in foe at its top and over the gate band at its foot, as any ground mark would.
- scene27-lane-wide-live-quarter-200.png 0ac83bf75bc2: the body a quarter along (y 749). The lane begins at
  y 677, a round end, and runs whole to 1030; above 677 the ground is bare. 677 is the back of the hurt
  capsule (749 less the step less the half width), as keptLane says.
- scene27-lane-wide-live-three-quarters-200.png 941722d5209d: the body at y 907; the lane begins at y 836
  and ends at 1030; all above it bare.
- FAULTS and limits, plainly: no body is drawn on the lane (the hand-laid hazard has no enemy of its own),
  so the picture shows where the lane is cut and not the cut against a body; the cut end is round, not
  square, since a lane travels as a capsule; the two sticks and the gate band of the dev page lie in the cut.

NOT DONE
- No ride with J's real lanes (J GIANTS 2 is not on main until T30 lands) and no still on the built page.
- The whole `npm test`.
- `ENTRY_MARK_LOOK` back to `WARNING_ENTRY`: when Q6's case is on main.

TOLD TO OTHER PARTS: Q6 (the marks' painter can read `item.mark`; a hazard of the kind `none` is no longer
listed; a box lane comes as the capsule that lies in it), Q4 (`turnFrom`, the rev, where it is carried).

## SCENE 26: STOPGAP, the entry mark's look back to a circle's (written Dec 3, 7:53 AM MT)

Branch `agent/scene-26`, on SCENE 25 2d82deea (it holds 22 to 25). The lead's order of 7:50 AM MT.

- `src/scenes/level/kinds.ts`: `ENTRY_MARK_LOOK = 'circle'`, with the comment that names the cure (the case
  for `entry` in `cardOf`, src/world/marks/paint.ts l.53, ordered of Q6) as the line that takes it out:
  when that case is on main the constant reads `= WARNING_ENTRY` again. `src/scenes/level/model.ts`
  (wallMarks): the one line, `it.look = ENTRY_MARK_LOOK`. `WARNING_ENTRY` and `WARNING_LOOKS` stand as they
  were (the row of warnings still names `entry`, so a test of Q6 over every look the scene can lay finds it).
- `tests/scenes/level/entry-mark.test.ts` (new, 2 tests): the marks' painters registered as the built page
  registers them (`installMarks`), a War Cry call walked from the first tick of its tell to the tick after
  it is spent in the three windows of Phase 1, two pictures a tick, every thing laid through `layItem`: no
  throw; each entry mark laid by the painter with at least one part. PLAINLY: the state is the scene's demo
  state with the call put on it by hand as the boss's module keeps it (fight.own: attack, hazard, marks),
  its ring holder given the form `giant`; it is NO ride by the rules to the giant, and the built page was
  not run again on this rev.
- `tests/scenes/level/model.test.ts`: the entry marks are found by `ENTRY_MARK_LOOK`.
- MEASURED control: with `ENTRY_MARK_LOOK = WARNING_ENTRY` the new test fails with "wide, tick 60: ... The
  marks have no shape "entry" (warning 0, look "entry")"; put back, it passes.
- MEASURED 7:52 AM MT on the working tree that became this rev: `npx tsc --noEmit` clean; `npx vitest run
  tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`: 30 files, 201 passed, 0 failed, 0
  skipped; `node pipeline/parts.mjs --check` PASS; `npm run build` exit 0, 0 outside addresses.
- NOT DONE: a ride by the rules through the War Cry in a test (about 18600 ticks with the knight kept alive:
  too long for my folder's quick list); the built page on this rev; the whole `npm test`.
- What is seen changes: an entry mark is painted as a round danger mark of the knight's radius (as before
  R27), not as an entry mark of its own. NOT looked at on a still of this rev.

## The Hound's and the Captain's stills of main's built page, looked at (written Dec 3, 7:55 AM MT)

Stills of main 7fcf9876's built page (wide, LA1.1, seed 20261202, my ride B), taken for the lead's question
of 7:36 AM and looked at now; copies under out/work/scene/built-main-7fcf9876/ (ignored by git).

- Captain, tick 5752, 46 of 57 ticks into Heavy Cleave (file c5391bfef5b3): painted, gold rim, his curved
  blade raised high over his head; a crimson wedge with a dark and a pink edge runs from him down and right
  along his aim, an inner arc showing how far the tell has run; a red health bar over him. The strike is
  told plainly, by the body and by the ground. Cut at 200 percent: attach copy
  main-7fcf9876-built-wide-tick5752-captain-heavy-cleave-200.png.
- Captain, tick 5623 (Shield-Wall Rally, 44 of 54): NOT looked at and cannot be: my script wrote both of the
  Captain's stills to one file name, so the later one overwrote it.
- Hound, tick 4073, 36 of 44 ticks into Cut-in (file d57fb2a1f700): five Hounds are in the picture, all
  painted. Four gallop; one, right of the knight, is drawn low and flat with its legs tucked, facing left
  as the tell's aim does (-0.98, 0.19). I take it for the winding one; UNKNOWN by place (my mapping of a
  place of the rules to the app's canvas is wrong, so I did not prove which body it is). No mark on the
  ground belongs to it. At 100 percent the crouch is a small difference (a body about 60 px long). Cut at
  400 percent, the five side by side: main-7fcf9876-built-wide-tick4073-five-hounds-400.png.

## SCENE 25: main 7fcf9876 merged; the wind-up seen in four windows; the ring-spot still in the other three; four rows of update 17; the scene's side of O59 (written Dec 3, 7:48 AM MT)

Branch `agent/scene-25`, on SCENE 24 801f78e0 (it holds 22, 23 and 24): five commits of code before the
merge (8b14bd59, ba22a960, 59e3f7b0, 38651a5b, 55648452), the merge of main 7fcf9876 (T29) 6dd91211, one
commit after it (b55160cd, DV18's two words) and this report. `src/data/MANIFEST.json` not moved (it is
main's: `git diff origin/main -- src/data/MANIFEST.json` gives no line).

Outside my folders, one file, two fields, each named by a mail of the lead: `src/contracts/world.ts`,
`WorldSink.flashing?: string` (mail of 7:05 AM) and `WorldSink.inMark?(x, y): boolean` (mails of 7:21 and
7:22 AM), as R30 lent the file for the palette. Nothing else of the contract is touched. No class and no
word is added to a list another part's test reads.

What it holds:

- **The wind-up in a run of main, four windows (the lead's (1)).** `node src/scenes/level/dev/wind-still.mjs
  --windows wide,ipad,phoneSideways,phoneUpright`: a run of the merged tree, the acts by the rules (no dev
  stand-in), stopped at the first tick a Boar Raider is 34 of the 42 ticks of its Hook's tell (0.8 and a
  little: 34/42 = 0.81, the first tick at or past 0.8). No code of the scene changed for it.
  PLAINLY: the page is the scene's dev page, which enters no pack, so every body on these stills is a
  stand-in and the wind-up seen is the scene's code. It is no proof of the built page: there every body of
  LA1.1 is painted and the scene lays no wind-up by code (the next section).
- **The ring-spot still in the other three windows (the lead's (2)).** `ring-spot-still.mjs --hud --windows
  a,b,c`: the run is started as the app starts it, with the top HUD strip told to the rules
  (`composedHudShare()`, the device scale of the window from src/scenes/test/plan-values.json);
  `sceneDev.ringSpot()` gains `stripL` and the facts gain the view's y less the shown ring's y with half
  the strip added, which is 0 where rule 4 of the camera holds. The HUD itself is the app's and is not on
  these stills: the strip is only told to the rules. Run again on the merged tree (the rides differ from
  T28's: the data set moved). STATED (read): `fight.ringShown` is a written field on main
  (src/sim/boss/index.ts l.2030) and the scene reads it first (model.ts, `shownRing`).
- **O59, the scene's side (the lead's (3)).** `bodies.ts`: where its owner tells `Enemy.facing` (E4 of the
  contract), a body turns by the told way, under the same dead zone and hold as before; a told way of no
  length, and a body not told, face the way it moves (standing: to the rider), as before. `model.ts`: an
  elite's place takes the side the body is drawn with at that tick, so an elite that goes upward or
  downward keeps the side it was last seen with. STATED (read on origin/trial/t29b, `git grep facing --
  src/sim/enemies`; not read again on 7fcf9876): the enemies' fill writes no `Enemy.facing` yet, so nothing
  of this shows in a ride until it does; O59 can close on the scene's side.
- **Q2's row (the pillar in the demo state).** `src/scenes/level/dev/demo-state.ts`: the one pillar stands
  at the right, between the boss and the Medium stone, clear of the food barrel and of the boss's bar. No
  rule changes.
- **Q6's row 1, `sink.flashing`.** The word of the player's `flashing` on the sink, handed by
  `LevelView.setFlashing(word | null)` as the palette is (an empty word throws by the setting's name).
  NEED of the app (G): to call `setFlashing` with the live word; until then the field is absent and a
  painter reads the setting's start.
- **Q7's row R50, `sink.inMark(x, y)`.** `src/scenes/level/in-mark.ts`, pure, over the list that is being
  laid: true inside any item of the kind `hazard` of this picture (round, lane, sector, ring; the rim
  counts), from its tell on until it is gone, by the lead's ruling of 7:22 AM (BALANCE-weapons.md l.1208
  and l.1210 beside it, no PICK); true within `shot_clear_radius_L` of the place an enemy missile (an item
  of the kind `shot`) is drawn at, between two ticks too. An item of the kind `warning` (an event's mark,
  an entry mark) is no danger mark (src/sim/contract/types.ts l.761 to l.764). One PICK: the radius is
  measured from the missile's drawn place, its own size not added (BALANCE-feel.md l.206 does not say from
  its middle or its rim).
- **DV18's two words.** `kinds.ts`: `MARK_DRAW_ORDER = settingWord('mark_draw_order')` and
  `MARK_OVERLAP_PAINT = settingWord('mark_overlap_paint')`; my two PICKs of the words are gone and
  seam-18.test.ts reads the words from the data.

MEASURED (Dec 3, 7:35 AM MT, on b55160cd, the last commit of code; main 7fcf9876 in the tree):

- `npx vitest run tests/scenes/level tests/no-clock.test.ts tests/engine-math.test.ts`: 29 files, 199
  passed, 0 failed, 0 skipped (SCENE 24: 27 files, 179, without engine-math; new here: 5 of
  in-mark.test.ts, 1 of seam-bodies.test.ts, the R30 test widened). `npx tsc --noEmit`: no line.
  `node pipeline/parts.mjs --check`: PASS. `npm run build`: exit 0, dist/ 2536 files, 0 paths not relative,
  0 outside addresses that could be loaded. The whole `npm test` NOT run (the lead's order of 6:55 AM).
- Controls (run on 55648452, before the merge; not run again after it, the files they break are
  unchanged by the merge but for kinds.ts): each a one-line break of the source, run and restored (cmp):
  the tick ignores the told way; the first look ignores it; an elite's place always left; in-mark: a tell
  not counted (3 fail), a sector read as the whole round, a missile read by its lane, no inner radius, the
  view hands no list, a warning counted. 9 controls, 9 bite.
- in-mark against the rules' own test of a shape (`shapeTouchesRider` of src/sim/rider/geometry.ts with a
  rider of no radius): the same answer at all 841 places of a grid over each of 5 shapes, in the tell and
  live (8410 answers), each shape with places inside and outside (a test of in-mark.test.ts, in the 199).
- PICKS: 56 lines of my own files (`node tools/picks.mjs`, lines that open with a path of src/scenes/level
  or tests/scenes/level). My earlier counts (59 at SCENE 24, 60 before the merge) also took lines of other
  parts that name my folders; by that looser count it is 62 now (main brought four such lines). Gone: the
  two words of DV18. New: in-mark.ts l.59, the missile's radius.
- The wind-up rides (`node src/scenes/level/dev/wind-still.mjs --windows
  wide,ipad,phoneSideways,phoneUpright`, exit 0, 7:31 AM; my own ride of the merged tree, seed 1, no
  committed replay read; out/work/scene/wind/FACTS.json):

| window | tick (clock) | acts by | the body's card | tell | enemies on the field | page errors, requests outside |
| --- | --- | --- | --- | --- | --- | --- |
| wide | 8165 (136.08 s) | rules | Hook, Swarmer | 34 of 42 | 40 | 0, 0 |
| ipad | 9227 (153.78 s) | rules | Hook, Swarmer | 34 of 42 | 75 | 0, 0 |
| phoneSideways | 8645 (144.08 s) | rules | Hook, Swarmer | 34 of 42 | 55 | 0, 0 |
| phoneUpright | 14901 (248.35 s) | rules | Hook, Swarmer | 34 of 42 | 105 | 0, 0 |

  Before T29 the same script read "acts by dev" and an empty card; now the rules give the tell. In all five
  the winding body has no hazard of its own in the list (the Hook's tell lays none; the wind-up is the
  body's own mark).
- The ring-spot rides (`node src/scenes/level/dev/ring-spot-still.mjs --hud --windows
  ipad,phoneSideways,phoneUpright --seeds 2,3`, exit 0, 7:32 to 7:34 AM, my own rides of the merged tree; no
  committed replay read; 179 ticks of the warning read a ride):

| window | seed | top strip (share) | zoom at the end | ring off the knight (ticks, most) | shown behind the would-be spot, most | largest step a tick: shown, would-be spot | view y less shown y, half the strip added, after the ease |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ipad | 2 | 0.2057 | 1.034 | 85, 1.819 L | 3.592 L | 0.194 L, 3.657 L | 9.3e-15 (all 90 ticks) |
| ipad | 3 | 0.2057 | 1.034 | 121, 0.863 L | 0.067 L | 0.133 L, 0.075 L | 9.3e-15 (all 90 ticks) |
| phoneSideways | 2 | 0.2405 | 1.25 | 163, 1.129 L | 2.237 L | 0.2 L, 2.261 L | 0.415 to 1.337 L |
| phoneSideways | 3 | 0.2405 | 1.25 | 151, 1.799 L | 3.537 L | 0.2 L, 3.603 L | -0.141 to 1.274 L |
| phoneUpright | 2 | 0.2248 | 1 | 25, 0.984 L | 0.061 L | 0.067 L, 0.067 L | 3.61 to 3.97 L |
| phoneUpright | 3 | 0.2248 | 1 | 117, 1.96 L | 3.718 L | 0.199 L, 3.784 L | 2.18 to 4.60 L |

  In every ride: the shown ring's largest step a tick 0.2 L or less, also where the would-be spot jumps
  2.26 to 3.78 L in one tick; every tick the ring is off the knight has a pocket round him (off him with no
  pocket: 0 ticks); the would-be wall at most 2.9e-14 L deep in a prop; the least gap of a prop inside it
  1.1599999999999868 L (clear 1.16).
- What the table says, plainly. iPad: the view stands on the shown ring moved up by half the strip to the
  bit, on every tick after the ease (rule 4), in both seeds: the camera takes no jump. Sideways phone: the
  ring does not fit under this strip at the cap (zoom 1.25), and the view's y is not rule 4's (up to 1.34 L
  off). STATED (src/sim/rider/index.ts l.152 to l.157 as read on T28; not read again after the merge): that
  is the camera's rule 5 for a window wider than tall, the y a weight of the field camera; it is the
  rules', not the scene's, and I measured only that it is so. Upright phone: the zoom stays 1 and the view
  follows the knight (at most 0.96 L from him in seed 2, 0.69 L in seed 3), the ring's side walls at or
  past the edges, as ENEMIES-bosses.md l.81 says.

Stills of the wind-up (out/work/scene/wind/, a whole picture and a cut at 400 percent a window; I looked
at all eight; no text on any):

- wide, wind-wide-100.png 062f9a6816e8, cut b4be095c77a0: the knight left of the middle, a line of grey
  swarm bodies and red Boar Raiders running down to the right to a lord with its banner and bar. In the
  cut: one red body at the lower left carries an amber wedge on its right side, pointing right and a
  little up (its aim 0.82, -0.57), toward the swarm; the other two red bodies carry none. FAULTS to say:
  a pale slanted cross (a hit's mark of the same tick) lies over the winding body and dims it; the wedge
  is small beside the body (about a third of its width).
- ipad, wind-ipad-100.png 0dabb6ee7462, cut 92a696d75a72: the knight beside a Medium stone, a red body
  touching him at the right with a large amber wedge pointing left at the knight's blue pointer (aim
  -0.99, 0.16): the clearest of the four. A second, small amber wedge shows over a grey body below: it
  is another body's, half hidden under the swarm (FAULT to say: a wind-up can be covered by a body drawn
  later).
- phoneSideways, wind-phoneSideways-100.png ca5fe14d42d4, cut d316683ea124: a column of swarm bodies
  running down to the knight; the lowest red body carries the amber wedge on its left, pointing left and up
  (aim -0.90, -0.44), toward the knight; two red bodies above it carry none.
- phoneUpright, wind-phoneUpright-100.png 87c1cd3d67a6, cut b2e82b470925: the thickest: the knight's lance
  sweep runs through a knot of some hundred bodies and a lord. In the cut the winding body is at the top
  left, its amber wedge at its lower right. FAULTS to say: the cut is hard to read: the sweep's pale wash
  and five or more white hit crosses lie over the body and its wedge, a lord's larger wedge and two health
  bars stand in the same cut, and one cannot tell at a glance which wedge is the Raider's. The wind-up is
  drawn; in a knot like this it is not plainly seen.

Stills of the ring spot (out/work/scene/ring-spot/, 17; I looked at each; marks as in SCENE 24: black
slanted cross = the shown ring's middle, white upright cross = the view's middle, white square = the spot
the wall would lock on, white ring on a prop = it makes a pocket round the knight; no HUD on any):

- ipad seed 2, `rest` aa205560efe2: the ring whole in view, its lower rim on the bottom edge (FAULT to
  say); the knight above the middle, the cross in the square below him; a Long stone across the lower band,
  ringed white; a swarm coming in at the lower left. `behind` d0a2fdce56a8 (one tick later): the white
  square has jumped above the knight, empty, the slanted cross stays below him alone: the shown ring did
  not jump. `last` 858d3b08a76f: cross in square on the knight, a Long stone inside at the right, not
  ringed (the ring is on the knight), the upright cross above by half the strip.
- ipad seed 3, `rest` 0242ede550ef and `behind` 1811faa4b4df: the knight at the ring's middle, cross in
  square just below him; a Long stone across the upper left band, ringed; in `behind` a Small stone under
  the lower band too; gems to the upper right. `last` 5d89188a1834: the ring whole, the Long stone outside
  at the left, cross in square on the knight.
- phoneSideways seed 2, `rest` 5eafebae7106: the ring from under the top edge to the bottom edge; a Small
  stone ringed inside at the right; a fan of gems at the left. FAULT to say: the top of the ring lies in
  the top 0.24 of the height, where the app's strip will stand over it (the strip is not drawn here).
  `behind` 399801327b9f: the square has jumped up and left of the knight, empty; the crosses stay. `last`
  765abe719b60: cross in square on the knight, the ring whole.
- phoneSideways seed 3, `rest` 14b7a58bd7ab: the knight above and left of the ring's middle, a Long stone
  ringed inside at the lower right. `behind` ffde7cf90a65: the square has jumped up and left past the
  knight, empty; the slanted cross stays at the lower right. `last` 1d0a3f72c639: a Medium stone ringed
  inside at the top, cross in square on the knight.
- phoneUpright seed 2, `rest-last` 1b383467bb00 and `behind` 111f541481bc: the ring wider than the window,
  both side walls at or past the edges; cross in square on the knight; a Long stone ringed inside at the
  right; a second Long stone at the left edge in `rest-last`, ringed.
- phoneUpright seed 3, `rest` cfa77c2912d8: the knight right of the ring's middle, cross in square to his
  lower left; a Long stone across the upper band and a Medium stone on the lower right band, both ringed.
  `behind` 976123170aa2: the square has jumped above the knight, empty; the slanted cross stays at the
  lower left. `last` eddb8513d95d: cross in square on the knight, a Long stone inside, not ringed.
- The demo stills (`node src/scenes/level/dev/still.mjs`, exit 0 on the merged tree): level-wide.png
  26e0eed01088, level-ipad.png 5cb594f20730, level-phoneUpright.png 9eca0b43177e, byte-same as before the
  merge: the pillar, a small grey round stone, whole at the right between the boss and the Medium stone,
  under no barrel and no bar.

Attached to the mail (copies in out/work/scene/attach/, hashes taken from the copies):
scene25-wind-wide-400.png b4be095c77a0; scene25-wind-ipad-400.png 92a696d75a72;
scene25-wind-phoneSideways-400.png d316683ea124; scene25-wind-phoneUpright-400.png b2e82b470925;
scene25-ring-spot-ipad-seed2-behind.png d0a2fdce56a8; scene25-ring-spot-phoneSideways-seed3-behind.png
ffde7cf90a65; scene25-ring-spot-phoneUpright-seed3-behind.png 976123170aa2; scene25-demo-wide-pillar.png
26e0eed01088.

The lead's question of 7:36 AM (BUILD-24: does a strike of LA1.1 come with nothing drawn before it), my
half, answered by mail at about 7:47 AM (the mail's own head says 7:49: I typed it ahead of the clock). MEASURED on main itself: a worktree at 7fcf9876 (/tmp/main-wt, sparse as
my clone), `npm run build` exit 0, dist/ served, `?mode=probe&scene=game&window=wide`, LA1.1, seed 20261202,
by a script of mine under that worktree's out/work (not committed; it reads `window.showcase`):

- FAULT of main: the picture throws in the Giant Boar Raider's War Cry: "The marks have no shape "entry"
  (warning 0, look "entry")", first at tick 18600 (5:10), again at 18626. The scene lays the entry marks of
  a boss's call as `warning` items of the look `entry` (model.ts l.1155 on main; kit/REQUESTS.md R27, asked
  by the marks' painter); the marks' painter is named for every look of `warning` and its `cardOf`
  (src/world/marks/paint.ts l.53) has no case for it. The cure is the marks' painter's; a stopgap of mine,
  if ordered, is one line (the look back to `circle`). UNKNOWN: whether a rev of Q6 not on main holds it;
  what a visitor's page does when a picture throws (not run in `live`).
- Ride A, a standing knight kept alive: stops at the first level-up hand (tick 603). At tick 432 a Boar
  Raider regular is 34 of 42 ticks into Hook: painted, its cleaver arm raised behind it, unlike the walking
  one beside it; no part by code; about 32 px wide at 100 percent (cut at 400 percent: attach copy
  main-7fcf9876-built-wide-tick432-hook-tell-400.png 2571dfd836b4).
- Ride B, my own ride of the rider `all`, kept alive (39205 steps, cleared), played by the page from its
  replay to tick 18626 with a picture every 30 ticks: 619 drawn, 2 threw (above), no other page error.
  Forms seen: boar_raider regular (tick 60), gargoyle_hound regular (3600), ironclad_captain namedElite
  (5400), boar_raider event (7290), boar_raider elite (10800), giant_boar_raider giant (18180). Each has a
  painter (STATED: public/assets/la1/pack.json; src/world/bodies/index.ts l.20, l.21), so no body of LA1.1
  is a stand-in once the pack stands and nothing winds up by the scene's code on the built page.
- STATED (read on main): for a painted body the scene lays nothing by code: model.ts l.1064 skips the
  striking part where `lookFor('enemy', look, form)` answers; table.ts l.928 to l.939 calls the painter and
  then only `enemyOver` (l.369 to l.375: the slow ring and the marks). The seam tells the scene nothing of a
  painter's keys, so it cannot fall back card by card.
- Looked at: the tick 432 cut, and the giant 53 of 66 ticks into Giant Hook at tick 18326 (painted, a
  crimson cone on the ground before it). NOT looked at: the Hound (Cut-in, tick 4073) and the Captain
  (Rally 5623, Heavy Cleave 5752): the stills were taken but my cut missed the bodies (I map a place of
  the rules to the app's canvas wrongly). No tell of an elite Boar Raider reached 0.8 in the ride; no elite
  Hound came.

The lead's question of 7:43 AM (the dark squares along the edges), answered by mail at 7:45, STATED: not the
scene's; the app's guide markers (src/app/game.ts l.229 to l.237, src/ui/edge-marker.ts l.240, l.248).

STATED, the lead's question of 7:05 AM, answered by mail at 7:09: the order of the layers is floor, solids,
the arena ring, marks, pickups, bodies by y, the rider, shots (model.ts l.2 to l.4); a mark lies over a
solid's picture by BALANCE-feel.md l.326 and a PICK of mine; the mend, if one is ruled, is the scene's.

STATED, `veteran`: on main src/contracts/world.ts still reads `readonly veteran?: 2048` (WORLD 4 keeps its
own type in src/world/sheets/words.ts); the contract file is not mine and no mail names that line, so I
changed nothing there.

NOT DONE, each waiting on a thing named:

- R53's half (the live lane drawn from `Hazard.mark`, the part behind the body cleared): when J's LANE
  MARK 107993b8 is on main (it is not in 7fcf9876). Seen while reading for it, a thing to mend then:
  model.ts `isShot` reads a live capsule with `once` as a shot, so a `once` lane of the giants would be
  listed as a missile until `Hazard.mark` tells them apart.
- The whole `npm test`: not run. The controls: not run again after the merge.
- UNKNOWN: whether the sideways phone's ring under the strip is as the manager means it (rule 5 lets the
  far wall out of view; here it is the near top under the strip). It is the camera's, not mine.
- UNKNOWN: whether a wind-up hidden under a later body or under a hit's cross (the faults above) is to be
  mended by the order of the layers; no line of the plan I know settles it. My pick if asked: leave the
  order, since BALANCE-feel.md l.326 and DV18 settle the marks and not a body's own wind-up.

## SCENE 24: the owed picture: the faint ring near a prop, the camera's aim marked (written Dec 3, 6:55 AM MT)

Branch `agent/scene-24`, on SCENE 23 5066cee6: one commit of code (7b0fb920) and this report. Nothing
outside my folders. `src/data/MANIFEST.json` not moved. Main in the tree: b636686e (not merged since; main
stood at 5e88c7a7, a planning record, at 6:52 AM, and no mail has said to merge it).

What it holds (the dev page and a script; nothing of the game's picture changed):

- `sceneDev.ringSpot()` (src/scenes/level/dev/dev.ts): a boss's ring of the run shown, read from the state
  and nothing written: the spot the wall would lock on at this tick (BossRing.x, y), the spot the ring is
  drawn on (`shownRing` of model.ts, now exported: the field `BossFight.ringShown`, else the same name in
  the fight's bag, as the lead ordered at 4:38 AM), the knight, the middle of the rules' view, each in L
  and in pixels of the canvas; and the solid props of addendum 007's rule 2, measured twice: against a
  ring round the knight (does the prop make a pocket there) and against the ring as it would lock.
- `src/scenes/level/dev/ring-reach.ts`: that measure, pure (the nearest and farthest point of a round and
  of a long solid from a spot; the side, the gap, the depth, the pocket). The wall is the ring's radius;
  the band outside it is not counted, as the rules count none.
- `src/scenes/level/dev/ring-spot-still.mjs [--seeds 1,2,3] [--windows wide]`: rides of its own (the dev
  rider, the real rules, the tree it is run from; no committed replay is read) to the first boss's
  warning. Every tick of the warning is read; then the seed is ridden again and up to three ticks are
  stilled (`rest`, `behind`, `last`), with the script's own marks laid over the picture. The second ride
  must hold the first ride's tick to the last bit or the script fails. Stills and FACTS.json go to
  out/work/scene/ring-spot/ (git ignores it).
- The marks, which are the script's and in no build: a black slanted cross (white rim) = the middle of the
  ring as shown, which by the contract is the camera's aim; a white upright cross (black rim) = the middle
  of the rules' view, where the camera stands; a white square = the spot the wall would lock on, wide
  enough to frame the crosses where the three are one; a white ring on each prop that makes a pocket round
  the knight (what the ring slides off). No word is written on a still: the scene's folder may name no
  typeface (tests/scenes/level/standins.test.ts). That the stills are from my own ride is said here, in
  the script's head and in FACTS.json's place, not on the picture.

MEASURED (Dec 3, 6:51 to 6:54 AM MT, on 7b0fb920; the tests and tsc run again at 6:54 on this report's commit):

- `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 27 files, 179 passed, 0 failed, 0 skipped
  (3 new, tests/scenes/level/ring-reach.test.ts). `npx tsc --noEmit`: no line. `node pipeline/parts.mjs --check`: PASS.
- Three controls on ring-reach.ts, each red and restored (`cmp`): a prop inside near the wall counted no
  pocket (2 failed); a long prop read by its middle only (1 failed); the depth the greater reach (1 failed).
- The new test holds the measure against the rules' own `ringSpot` (src/sim/boss/index.ts) in seven cases
  made of the data's lengths: a pocket round the knight by my measure where the rules slide the ring, none
  where they leave it; where the rules put the ring, the wall no deeper in the prop than the arithmetic's
  slack and a prop inside no nearer the wall than way_out_clear_L.
- `node src/scenes/level/dev/ring-spot-still.mjs` (seeds 1 to 8, the wide window 1920 x 1080, the row
  `computer`; exit 0; the run before the commit gave the same 22 hashes). The warning stands from tick 18000 (300 s), 179
  ticks read a seed after its first, the ring locked at tick 18180; 1432 ticks in all:
  - the ring would lock off the knight on 825 of the 1432 ticks, by 1.88 L at most; on each of the 825 a
    prop makes a pocket round the knight by my measure, and on no tick is the ring off him without one;
  - at the would-be spot the wall is at most 4.1e-14 L deep in a prop (the arithmetic; no crossing), and
    a prop whole inside is at least 1.1599999999999646 L from the wall (way_out_clear_L is 1.16);
  - the would-be spot jumps by up to 3.507 L in one tick (seed 2, as the knight passes a long prop); the
    shown ring then moves 0.2 L a tick at most (the knight's own step is 0.067 L) and is up to 3.445 L
    behind the spot it glides to;
  - the camera: on each of the 720 ticks read after `boss_camera_ease_s` the middle of the rules' view is
    the shown ring's middle to the last bit (0 L); the zoom of this window is 1;
  - 22 stills; each stilled tick of the second ride is the first ride's (22 of 22).
- PICKS of my folders (`node tools/picks.mjs`, then the file put back): 59, as before. None new.

The three stills I attach, each looked at (copies in out/work/scene/attach/, hashes from the copies):

- scene24-ring-spot-wide-seed3-rest.png, sha256 5ad7f394fd36 (tick +177, 302.95 s). The faint ring, a grey
  band, stands whole in the window. The knight is left of its middle and a little above, 1.88 L off. A
  medium stone, marked with the white ring, stands inside at the right, 1.16 L from the wall: a ring
  round the knight would have run through it. The two crosses lie on one another in the square at the
  picture's middle: shown, camera and would-be spot are one within 2 pixels (0.022 L). A small stone lies
  outside at the left. Pickups lie about. No boss yet. Nothing wrong seen. Stand-ins all.
- scene24-ring-spot-wide-seed2-rest.png, sha256 621a2931139f (tick +148, 302.467 s). The ring is 1.72 L up
  and right of the knight. A long stone at the lower left, marked, touches the wall from outside (0 L).
  FAULT SEEN: the band lies over the stone's right end, tinted. The band is drawn outside the wall, 0.40 L
  wide, as BALANCE-feel.md l.132 has it, and the rules clear a prop outside by the radius, not by the
  band's outer edge. A large heap of blue pickups lies left of the knight.
- scene24-ring-spot-wide-seed2-behind.png, sha256 b333fcf86b8a (tick +149, one tick later). The knight has
  ridden 0.067 L; the would-be spot (the square) has jumped 3.5 L to the lower left, onto the heap; the
  faint ring and the camera (the crosses, at the middle) have not followed yet. So for some ticks the
  faint ring is drawn with the long stone under its band while the rules would now hold that stone whole
  inside: rule 6's glide, seen.
- Not attached, looked at: seed1-rest (tick +63, in the camera's ease: the view 0.256 L from the shown
  ring; the wall touches a long stone above and a medium one below, the band over both; the scene shook
  that picture by 0.027 L, under 3 pixels, and the marks are laid without the shake).

STATED, not run: the fight's field `ringShown` is not written on this tree (the boss writes its bag;
J's rev 664d8549, in t29, is said to write the field); the scene reads either. Whole `npm test` and
`npm run build`: NOT RUN (the lead's word of 5:40 AM: focused folders beside a trial).

NOT DONE: the picture in the other three windows (the script takes `--windows`; not run); the contract's
sum `(ring.locked ? ring : rider.pos) + ringShownOff` not checked (the field is absent on this tree and I
do not read the bag for it: the camera's place is read instead, from `state.view`); a ring past its lock;
DV18's words, `veteran`, O59 (each waits for its rev on main).

QUESTION, with my pick: the band over a prop that touches the wall from outside (seed2-rest). My pick:
leave it; the stone under the band reads as the wall meeting a stone, and the knight cannot stand there.
The other reading is the boss's: clear props by the band's outer edge. Nothing of the scene changes
either way.

## SCENE 23: R36, the going's gold cue as an item of its own; propsInView; the wind-up's share and curve from the data (written Dec 3, 6:34 AM MT)

Branch `agent/scene-23`, on SCENE 22 3d797b09: two commits (8337de93, e68b62a2) and this report. Outside my
folders: `src/contracts/world.ts`, lent for R36's row (the lead's mail of 4:31 AM): the words of the look
`going` on the kind `ring`; no type changed. `src/data/MANIFEST.json` not moved. Main in the tree: b636686e.

What it holds:

- R36 (kit/REQUESTS.md; asked by the marks' painter): the gold cue of an elite going off at a boss's warning
  is an item of its own: kind `ring`, look `going` (kinds.ts, RING_GOING), `id` the elite's, `form` his form
  (elite, namedElite), `x`, `y` his shown place in the same picture, `size` his radius, `angle` the way he
  goes, `facing` his, `t` the share of his going spent (between two ticks too), `flags` 0. One for each
  going elite the picture lists, and none else. The body's row lays no cue any more, over a stand-in or
  over a painted body; a painter named for (`ring`, `going`) takes the cue whole.
  - Where it lies (PICK): among the scene's own marks, where its kind lies: over the bodies, the health
    marks, the knight, the shots and the weapons' shapes, under the marks that began in play and the
    numbers. Before this rev the two gold points were parts of the body's item, under the living bodies.
  - The stand-in's id `level.elite.going` is the ring row's now (and the body's row's, for his unpainted
    body): it leaves the list when (`ring`, `going`) has a painter for both forms and the body's row is
    painted whole.
- `propsInView` (WORLD 3, on main): prop-sounds.ts asks src/world/index.ts `propsInView(view)` once a tick
  of the rules, with the rules' view, where no source of the scene's own is named (`setPropSource`, kept
  for a proof page and the tests). The feeds answer only while their pack stands, so no prop sounds that is
  not drawn. The scene says itself which are in view, as before.
- The wind-up of a stand-in (DV17, on main): the share the wound-up pose is reached at is
  `settingNumber('tell_last_key_share')`, and the travel to it is the plan's curve of the travel into the
  last key (`proseNumber('tell_last_key_curve_x1' ... 'y2')`, kinds.ts, lastKeyTravel), in the place of the
  constant 0.8 and of a plain ease-out. One PICK less (the constant), one re-worded (a stand-in has no
  keys: its one travel is read as the travel into the last key).

MEASURED:

- `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 26 files passed, 0 failed; 176 tests passed, 0
  failed, 0 skipped. `npx tsc --noEmit`: no line. `node pipeline/parts.mjs --check`: PASS. No whole
  `npm test`, no build: NOT RUN.
- Controls, red and restored (`cmp`): 7. R36, by going.test.ts and seam.test.ts: `t` by the tick alone; the
  cue at his place of the tick and not of the picture (not red at first: the test read it in his halt,
  where he stands; mended, then red); the cue over the body still (2 tests); the going's id never dropped.
  propsInView, by prop-feed.test.ts: the world's feed not asked (2 tests). The wind-up, by wind-up.test.ts:
  the plain ease-out in the curve's place; another share (3 tests).
- Still: `node src/scenes/level/dev/still.mjs --going --windows wide`, going-wide-2-third (sha256 first 12
  ed12254c3131, the same bytes on a second run after the last commit; the demo state, no ride): three
  elites going, one to the left, one to the right, one down, each with two gold points ahead of him the
  way he goes; the one at the bottom edge is half out and his points are past the edge. Faults: stand-in
  bodies and points; the demo's other marks crowd the picture. Whether a pixel moved against SCENE 22 by
  the cue's new layer: NOT MEASURED (in this still no body lies over a cue).

PICKS: 59 by `node tools/picks.mjs` (59 before: one new, one gone).

- New: src/scenes/level/model.ts, the layer of the going's cue (ENEMIES-elites.md l.19 names none).
- Gone: kinds.ts, WIND_REACHED_SHARE (the data holds it).

NOT DONE:

- R36's row in the kit stays open until the marks' painter paints the cue (told it by mail, 6:27 AM).
- DV18's two words (not on main: origin/main is b636686e); `veteran` without `?` (WORLD 4 not on main);
  Enemy.facing (O59, after D's fill).
- The picture of the faint ring near a prop with the camera's aim marked (owed since SCENE 18): not made.
- propsInView against a real pack in a browser: NOT RUN (the test replaces the loader, as the world's own
  test does); no pack on main names a feed that I found (STATED, `rg feedProps src/world`: the door alone).

## SCENE 22: main b636686e merged; R28, the cap of the washes of marks that lie over each other (written Dec 3, 6:23 AM MT)

Branch `agent/scene-22`, on SCENE 21 510fd482: the merge of main b636686e (ee0cd4c1) and one commit. Outside
my folders: `src/contracts/world.ts`, lent (the sink word `wash`, the lead's mail of 5:17 AM; one sentence at
l.178 on, the lead's mail of 6:11 AM; no type of an item changed). `src/data/MANIFEST.json` not moved.

What it holds:

- The sink word `wash` (src/contracts/world.ts, WorldSink, optional, beside `add`, the same arguments): a
  shape laid as a part of a danger mark's wash. All the wash parts one thing lays in one picture are one
  wash. The one who draws lays a wash on no pixel where `mark_overlap_wash_cap` washes of things laid
  earlier already lie (settingNumber, 2 in this data). Fronts and lines go through `add`, uncounted. A
  painter writes `(sink.wash ?? sink.add)`: where the word is absent the part is laid as any part.
- How (src/scenes/level/wash.ts, view.ts): one counter a pixel, the graphics card's stencil; the wash of a
  mark is laid where the count is under the cap, and adds one. A mark's own parts that lie over each other
  (a capsule's box and its two ends) lay and count once: each mark has its own depth and a pixel takes a
  mark's wash only where the depth is not that mark's. The gate is turned by nodes of the scene's own in
  the layer (label `wash gate`), before a mark's wash and after it, and once at the picture's end, where
  the count is cleared. A picture with no wash has no such node and touches neither buffer.
- The table: the faint whole fill of a hazard's tell goes through `wash`. Two PICKs, below.
- world.ts l.178 on: a circle's `x2`, `y2` are the knight's shown place in the same picture (R48), written.
- Proof script: `node src/scenes/level/dev/wash-still.mjs --windows wide,ipad,phoneUpright,phoneSideways
  [--texture]`: n circles of one tell in a row, each over the next; the canvas read at a point of every
  count (0 to n), against the colour the cap gives and the colour no cap would give; exit 1 on NOT HELD.

MEASURED:

- `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 25 files passed, 0 failed; 173 tests passed, 0
  failed, 0 skipped. `npx tsc --noEmit`: no line. `node pipeline/parts.mjs --check`: PASS. No whole
  `npm test`, no build: NOT RUN (the trial is the judge, the lead's mail of 5:40 AM).
- Controls, red by tests/scenes/level/wash.test.ts and restored (`cmp`): 4. One wash more than the cap (4
  tests red); a depth test that does not tell a mark from itself (4 red); the count lost between two marks
  (1 red); the table lays the tell's fill as any part (2 red).
- On the graphics card (the machine's own Chromium, headless), 4 marks, cap 2, in four windows (wide
  1920x1080, ipad 2048x1536, phoneUpright 1179x2556, phoneSideways 2556x1179), the same numbers in each:
  ground 61,90,52; 1 wash over 119,117,58; 2, 3 and 4 over 160,135,62 (no cap would give 188,148,64 and
  208,158,66). HELD, exit 0. Run twice: the eight stills are the same bytes.
- The same with `--texture` (the whole picture drawn into one texture first, with antialias, and that onto
  the canvas): HELD in the four windows, the same numbers. This is a texture pass like the one of Reduce
  motion's cross-fade, set by the proof page; the cross-fade's own code in view.ts was NOT run with washes.
- A control of the script itself: the first build of the gate cleared the count between two marks, and
  the script read NOT HELD with the uncapped colours.
- Stills (out/work/scene/wash/, sha256 first 12, from the files in place): wash-wide 9e04e843d94e,
  wash-ipad 866932230ce5, wash-phoneUpright 0785d1808e05, wash-phoneSideways d1642b627284,
  wash-wide-texture 018ecdf353a3, wash-ipad-texture 62e7a31e975f, wash-phoneUpright-texture 5b68a94b8c89,
  wash-phoneSideways-texture 819e84a42214.
- Looked at: wash-wide and wash-phoneUpright-texture. Four orange circles in a row above the knight, each
  over the next, inside the purple ring. The two end slivers are one wash (paler), all the middle is one
  even tone: no darker band where three or four lie. The four edge lines are whole and cross each other
  (lines are not capped). Faults: the row lies partly over the purple ring's band and under a chest's pale
  ring in the upright phone (the proof's own framing, not the game's); the marks are the stand-in's.

PICKS: 59 by `node tools/picks.mjs` (57 on the merge alone); 2 new:

- src/scenes/level/kinds.ts, MARK_OVERLAP_PAINT = `stacked` (GAME-PLAN-settings.md l.167), until DV18's word
  is on main; the view throws by name on any other word.
- src/scenes/level/table.ts, hazard(): a strike's one fill is its front and is not counted (l.167, l.168).

NOT DONE, and needs:

- The painted marks do not use the word yet: src/world/marks/paint.ts lays its wash through `sink.add`
  (STATED, read on origin/agent/world-marks). Until the marks' painter writes `(sink.wash ?? sink.add)`
  for its wash, the cap holds on the stand-in alone. R28's row stays open in the kit (not mine).
- The stand-in's second fill of a tell (the one that grows) is not counted and stacks where tells lie over
  each other. The proof reads the marks at the tell's start, where that fill has no size. It ends with the
  painted marks, whose one wash climbs.
- A picture (a sheet's cell) cannot be a wash: the word takes a shape only.
- Where a mask of Pixi's holds the stencil of the target, the washes of that pass are laid uncounted (the
  gate does not turn). No mask is in src/ today (STATED, by search).
- Which washes are kept: the count follows the order painted, as the plan says (GAME-PLAN-settings.md
  l.167, "In painting order, a mark's wash is not laid on a pixel where two washes already lie"). With
  `mark_draw_order` soonest on top the soonest mark is painted last: where more than the cap lie it is
  its wash that is held back; its fronts and lines show whole (STATED from the code; the proof's marks
  land on one tick).
- Cost, NOT MEASURED in frames: each mark with a wash breaks the batch twice (one node before, one after).
- Next, in the order the lead holds: DV18's two words once on main, R36, veteran, O59, propsInView.

## SCENE 21: R48, a circle's second place is the knight's shown place (written Dec 3, 6:01 AM MT)

Branch `agent/scene-21`, on SCENE 20 225fdae8: one commit (c95b3543) and a second that mends this report's words. Outside my folders:
nothing. `src/data/MANIFEST.json` not moved. Main is not merged in (my tree holds 4d7e88cd; R48's row was
read from origin/main 69ba195c, `git show origin/main:kit/REQUESTS.md`, l.64).

- R48 (kit/REQUESTS.md; asked by the effects' painter): on an item of kind `shape` that is a circle, `x2`
  and `y2` are the knight's shown place in the same picture (the rider item's own `x`, `y`: between two
  ticks as he is). Also on a circle kept on after it left the rules' list: the knight as shown now. A
  circle's `x`, `y`, `size` are untouched; a capsule, a box, a sector and a ring keep their second place.
  model.ts, two lines. The stand-in of a circle reads no second place: no pixel of a stand-in moves (STATED).
- Test: tests/scenes/level/weapon-shapes.test.ts, one new test, three windows, four shares between two ticks.

MEASURED:

- `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 24 files passed, 0 failed; 165 tests passed, 0
  failed, 0 skipped. `npx tsc --noEmit`: no line. No whole `npm test`, no build: NOT RUN.
- Controls, red by the new test and restored (`cmp`): 4. A live circle not given it; a kept circle not
  given it; every shape but a box given it (3 tests red); the knight's place of the tick and not of the picture.

PICKS: none new (56). NOT DONE: the words of `src/contracts/world.ts` l.178 on (a circle: "`x`, `y`,
`size` = r") do not name the second place; that file is not lent for this. R48's row in kit/REQUESTS.md
stays `open` (the kit is not mine).

## SCENE 20: a winding body's striking part over the rider, in a warning's colour; the sheet and the strip (written Dec 3, 5:59 AM MT)

Branch `agent/scene-20`, on SCENE 19 9dcd3498: three commits (64997156, 008c2f42, cd10e8bc) and this
report's own. 64997156 alone is red by one test (a typeface word in the still's script); 008c2f42 cures it.
Outside my folders: nothing. `src/data/MANIFEST.json` not moved.

### What it holds

- The striking part is an item of its own (kind `enemy`, the scene's own field `windPart`), laid right after
  the rider and before the shots and the knight's weapons' shapes (model.ts; the lead's ruling of 5:40 AM MT).
  The body's own item lays no point any more. Only where the stand-in lays the body: a painted body gets no
  second item (its painter's keys are its wind-up). A giant and a boss: none.
- Its colour is a warning's (the stand-in's ground-mark colour of the middle class, `COLOUR.tell.Hit`, an
  orange), not the body's accent. Reason, MEASURED in a still: a Boar Raider's accent is the cream of the
  knight's mount, and a cream point over the mount could be told by its dark rim alone.
- Dev only: `wind-still.mjs --strip` (one whole tell and strike, tick by tick), `--unhurt` (a body not hurt
  since its tell began), `--later N` (the same tell N ticks on); `sceneDev.windStep`, `windNow`.

### MEASURED

- `npx vitest run tests/scenes/level tests/no-clock.test.ts` on cd10e8bc: 24 files passed, 0 failed; 164
  tests passed, 0 failed, 0 skipped. `npx tsc --noEmit`: no line. `node pipeline/parts.mjs --check`: PASS.
- The same on the scratch tree (cd10e8bc + origin/agent/enemies 7adb2899; never pushed, deleted): 24 files,
  164 passed; tsc no line.
- No whole `npm test`, no build (the order): NOT RUN.
- Controls, red by the new test and restored (`cmp`): 5. No second item (2 red); a painted body gets one
  too; the accent's colour; the point not moved with the drawn-back body; the parts laid after the shots.

### In how many of four it reads at 100 percent

Stills on the scratch tree, "acts by rules", the same tool and the same four moments as SCENE 19 (a Boar
Raider 34 of 42 ticks into its Hook's tell). Sheet: out/work/scene/wind/wind-sheet.png (sha256 a9ea048dcef04d79...),
five rows, each the window at 100 percent on the left (480 x 360 about the body) and at 400 on the right.

- Row 1, wide, SCENE 19's moment: NOT READ. Only an orange sliver shows beside a white X. That X and a
  bright streak are the knight's own blow on the Raider, laid over the point by the ruling's order.
  MEASURED: the Raider is gone 2 ticks later (`--later 2`: "no longer in its tell (gone)"): the still is the
  blow that fells it. A Gargoyle Hound above it winds up too and its orange point reads at 100.
- Row 2, wide, the first moment a Raider winds up not hurt since its tell began (`--unhurt`, 211.30 s): READ.
  An orange point on a dark rim on the Raider's front, plain at 100. (The knight is white in it: he is hit.)
- Row 3, ipad: READ. The orange point lies over the mount's shoulder, where SCENE 19 hid it.
- Row 4, phoneUpright: READ, a weapon's X across the body beside it.
- Row 5, phoneSideways: READ, over the hound in front.
- So: 3 of 4 at SCENE 19's four moments; in wide it reads at the first moment the body is not under a blow.
  The knight's blow on a body covers that body's point for the blow's few ticks, in every window: that is
  what "under the knight's weapons' shapes" costs. Hashes of the stills: FACTS.json and FACTS-unhurt.json.

### The strip (motion)

out/work/scene/wind/wind-strip-wide.png (sha256 e7084ae512138921...; STRIP-FACTS.json), wide window, 200
percent, 52 cells of 288 px, 10 a row: tell 1 to 42, strike 1 to 6, 4 ticks of recovery; "acts by rules";
the ride's 16th tell of a Boar Raider (516.72 s), the first that lasts through its strike with its body not
hurt. Under each cell a bar and no type (the scene's folder may hold no typeface): yellow through the tell,
red through the strike, as long as the share run; a grey stub after. The body's first hazard is laid at
strike 1 (MEASURED: `firstHazardOfIt`), none before: nothing changed in when a mark is laid.

What I see: the Raider stands under the knight, aim up at him. From about tell 3 an orange point grows on
its front, over the mount's legs; the body swells and sinks back through the first two rows and holds
from tell 34. At strike 1 the body jumps up toward the knight and the point shrinks to nothing by strike 6.
FAULTS: it is a crowded moment (8:36 of the run): a hound stands in front of the Raider's lower half, wound
up too with its own point, from row 2 on; in the last row weapon marks and other Raiders crowd the cell and
the strike is hard to follow. The cell is cut about the rules' place, so the knight rides out of it.

### PICKS (56 rows of work/PICKS.md name my folders; SCENE 19: 54)

New: the striking part over the knight (model.ts; ENEMIES-behaviours.md l.81 against BALANCE-feel.md l.19;
the lead's ruling); its colour a warning's, one for every card, since the item carries no damage class
(table.ts; ENEMIES-behaviours.md l.81).

### NOT DONE

- R48 (ordered after SCENE 20): its row is on origin/main 69ba195c and not on this tree (main 4d7e88cd);
  it is the next rev.
- The NOT DONE list of SCENE 19 stands.

## SCENE 19: a regular's and an elite's wind-up by code (BUILD-24 point 1); the solid class `pillar` (written Dec 3, 5:37 AM MT)

Branch `agent/scene-19`, made from SCENE 18 15d20b30 (main 4d7e88cd under it). Three commits: 55117cd4,
245772cc, 26365063, and this report's own after them. Outside my folders: nothing (`src/contracts/world.ts`
not touched in this rev). `src/data/MANIFEST.json` not moved. Nothing of `src/world/`, `src/sim/`,
`src/scenes/test/`, `tools/`, `pipeline/`, `work/PICKS.md`.

### Which cure

The state on the scene's item, with a wind-up by code on the stand-in. The scene reads `Enemy.act` (state,
since, until, dir) of a living regular, elite or named elite and draws the stand-in wound up through the
tell and let go at the strike. The rules' side is D's ENEMIES ACT (origin/agent/enemies 7adb2899, which
holds 300ef162 "Enemy.act for every attack card of a regular's body").

- MEASURED: on this branch alone (main 4d7e88cd's rules) no regular's `act` is written, so a run of it shows
  no wind-up. With D's rev merged over this branch in a scratch tree (never pushed, deleted), a run shows it:
  the stills below say "acts by rules".
- STATED: a run of main shows the wind-up once SCENE 19 and D's ENEMIES ACT are both on main. NOT MEASURED on
  any main.

### What it holds

- (a) The wind-up (kinds.ts `windShare`, `WIND_UP_FORMS`; model.ts; table.ts `enemy`; standin-style.ts
  `RATIO.wind*`). Through a tell: the body is drawn back along the locked aim by 0.7 of its radius and
  swells by 0.3, reached at 0.8 of the tell and held to its end; its shadow, its form's mark and its slow
  ring keep the place the rules hold. A striking part, a point in the body's accent colour on a dark rim,
  grows ahead of the body along the aim. At the strike's first tick the body is let go, 0.6 of its radius
  ahead of its place, and comes back to it by the strike's end. Recovery and walking lay the same parts as
  before. Between two ticks the wind-up moves with the picture's own share. A giant and a boss lay none; a
  painted body lays none over itself (the painter's keys answer there).
- A body that winds up or strikes is laid after every body that does not (one sort key), so the pack in
  front of it does not hide it.
- (b) `tests/scenes/level/wind-up.test.ts`, 4 tests: `windShare`; an item at `tell` lays other parts than
  the same item at `move`, for a regular and an elite, drawn back for exactly
  `ticksOf(enemyAttackNumber('Hook, Swarmer', 'tell_s'))` ticks (42 at 60 Hz, read, not typed), the shadow
  where the rules hold it, let go at the strike, recovery equal to walking; the order; none on a giant or a
  boss nor over a painted body.
- (c) The stills, below.
- (d) Nothing changes in when a mark is laid: the warning, hazard and ring rows and the model's passes over
  them are not touched by this rev (STATED from the diff: `git diff 15d20b30..26365063 --stat` names
  kinds.ts, model.ts, table.ts, standin-style.ts, standins.ts, STAND-INS.md, dev/, and two test files;
  MEASURED: the 158 tests of SCENE 18 pass beside the 4 new and one more of the solids; no other test file moved).
- `pillar`: `SOLID_CLASSES` and `SOLID_ROW` take the contract's class `pillar`, drawn as `small` (the same
  parts, the same stand-in id). tests/scenes/level/solids.test.ts holds it. The demo scene's solid 4 is a pillar.
- Dev only (src/scenes/level/dev/): `rideTo('windUp', seconds)`, `sceneDev.windUpOf(body)`, a stand-in of
  `Enemy.act` written from the rules' own bag only where the rules write none (the dev page alone; the
  scene never reads the bag), and `dev/wind-still.mjs`.

### MEASURED

- `npx vitest run tests/scenes/level tests/no-clock.test.ts` on 26365063: 24 files passed, 0 failed; 163
  tests passed, 0 failed, 0 skipped (SCENE 18: 23 files, 158).
- `npx tsc --noEmit`: no line.
- No whole `npm test` and no `npm run build` on this rev, as the order says: NOT RUN.
- `node pipeline/parts.mjs --check`: PASS (run at 245772cc; no stand-in id moved since; `level.enemy` gained words).
- The same tests on the scratch tree (this branch + origin/agent/enemies 7adb2899): 24 files, 163 passed;
  tsc no line.
- Controls, each one line broken, red by the named test, the file restored (`cmp`): 9. No wind on the item
  (2 red); the wind not between two ticks; a giant winds too; no hold after 0.8 (2 red); not let go at the
  strike (2 red); the order without the wind key; `pillar` not as small; the item's place not given back
  after the draw; no shadow (1 red).

### The stills (out/work/scene/wind/, not in the repo; FACTS.json beside them holds every sha256)

Made by `node src/scenes/level/dev/wind-still.mjs --windows wide,ipad,phoneUpright,phoneSideways` on the
scratch tree, the real level, acts by the rules. In each: a Boar Raider (regular), 34 of 42 ticks into its
Hook's tell, hazards of that body 0, and one Boar Raider walking. Console errors 0, outside addresses 0.
Whole window at 100 percent and a cut-out at 400.

| window | px a L, radius | sha256 100 (first 16) | sha256 400 (first 16) |
|---|---|---|---|
| wide 1920x1080 | 80.0, 16.0 px | 2b6836c72d569a5b | a8455053f0023fe2 |
| ipad 2048x1536 | 98.5, 19.7 px | c757670989b46099 | 35a8bf5a1f165674 |
| phoneUpright 1179x2556 | 96.4, 19.3 px | d10edf7956266890 | 173e4c7ce9bb237d |
| phoneSideways 2556x1179 | 96.4, 19.3 px | af54efadbe28bc51 | 076afa9738634f69 |

The same eight stills made on this branch alone, with the dev page's stand-in acts (out/work/scene/wind-dev/,
"acts by dev"), are byte for byte the same files (MEASURED: `cmp`, 8 of 8): D's acts and the dev stand-in
give this Raider the same tell.

What I see, faults included:

- wide: the winding Raider stands at the pack's edge, left of the knight, plainly larger than the two
  walking Raiders in the pack. FAULT: its striking part cannot be told apart: the knight's weapon ring, a
  pale streak and a white X lie over it. A Gargoyle Hound just above it winds up too, and its pale point on
  a dark rim, aimed down at the knight, is plain at 400 and readable at 100.
- ipad: the winding Raider stands behind the knight, larger than the walking one below it. FAULT: its
  striking part, aimed at the knight, lies under the knight and his mount; only a pale sliver shows at the
  mount's shoulder. At 100 percent nothing but a red body behind the knight is seen.
- phoneUpright: the cream point on its dark rim is plain on the Raider's front at 400 and readable at 100
  as a small pale wedge; a weapon X crosses the body, not the point.
- phoneSideways: the point is plain, laid over the hound in front of it (the order key's work; before it the
  hound hid half of it); readable at 100.
- In every still the draw-back shows only as a larger body standing off its shadow: a still cannot show
  the travel. NOT MEASURED: how it reads in motion.
- So the order's "(a) reads in all four windows": in these four moments the striking part reads in two
  (the phones) and is covered in two (wide by the knight's weapon effects, ipad by the knight himself). The
  swollen body is seen in all four, but only against a walking one beside it.

### PICKS (54 rows of work/PICKS.md name my folders; SCENE 18: 50)

New in this rev, each a comment with the plan's file and line:

1. `WIND_REACHED_SHARE = 0.8` (kinds.ts; ENEMIES-animation.md l.47): the plan settles the number, the data
   does not hold it on this main. A constant until the data's view carries it.
2. The travel into the wound-up pose: plain ease-out 1 - (1 - u)^2 (kinds.ts; ENEMIES-animation.md l.49
   names a cubic, DV17 names `tell_last_key_curve_*`, not on this main).
3. The look: drawn back, swollen, a striking part of the accent colour (table.ts; ENEMIES-animation.md l.29,
   l.50; the lead's pick of 5:17). The plan's squash of 8% and tilt of 8 degrees are not drawn on a stand-in.
4. A winding or striking body laid over the bodies that do neither (model.ts; ENEMIES-behaviours.md l.81).
5. The forms that wind up by code: regular, elite, namedElite (kinds.ts; the lead's order).
   `pillar` as small is the lead's own ruling (BALANCE-feel.md l.305), no pick of mine.

### Faults and needs

- The striking part can lie under the knight and under his weapons' effects (above). See the question.
- Through a tell the stand-in is drawn up to 0.7 of its radius off the place where it is hurt; the shadow
  keeps that place.
- `act.dir` is not on the WorldItem, so a painter of src/world/ cannot aim a painted wind-up by it: a need,
  if a painter asks.
- Data: the 0.8 share and the tell's curve, from DV17, for picks 1 and 2.
- The rules: D's ENEMIES ACT on main; without it this rev draws nothing new in a run.

### NOT DONE

- No whole `npm test`, no build, no ride (the order).
- R28's wash cap and the sink word `wash`; `mark_draw_order` and `mark_overlap_paint` read from the data
  (DV18 c56a8316 is not on main); R36's look `going` on kind `ring`; `veteran` without `?` (WORLD 4);
  Enemy.facing (O59, after D's fill); `propsInView` (WORLD 3); the picture of the faint ring near a prop.

### QUESTION, with my pick

The striking part hidden by the knight: lay it as an item of its own after the rider and under the shots and
the knight's weapons' shapes (R24 keeps those on top), for a regular and an elite. My pick: yes, as SCENE 20,
about 25 minutes; the weapon effects that cross it last a few ticks, the knight's cover lasts the whole tell.

## SCENE 18: the ring at the shown spot; R24, R38, R39, R29, R27, R28 (order), R30, R22, R46, R47, R7/R19; the ground's lord ring; CONTRACT 3's lines (written Dec 3, 5:10 AM MT)

Branch `agent/scene-18` (`agent/scene` and `agent/seam-pictures` stay at SCENE 17 5a7c428f, which trial t27
holds). It holds main
4d7e88cd (T26 LANDED) by one merge commit, and SCENE 17 5a7c428f under it. Outside my folders: only
`src/contracts/world.ts`, lent by the lead's mails of 4:31 and 4:38 AM MT. `src/data/MANIFEST.json` not moved.
Nothing of `src/world/`, `src/sim/`, `src/scenes/test/`, `tools/`, `pipeline/`, `work/PICKS.md`.

### MEASURED on 1ccdf21c's tree (the report's own commit comes after and moves this file alone)

- `nice npm test`: exit 0. Test files: 350 passed, 0 failed, 0 skipped (350). Tests: 4,667 passed, 0 failed, 92 skipped, 11 todo (4,770).
- `nice npm run build`: exit 0. dist/ holds 703 files, 18,568,780 bytes; paths not relative: 0; outside addresses: 0.
- `npx tsc --noEmit`: no line (inside npm test, and alone before it).
- The scene's own: `npx vitest run tests/scenes/level tests/no-clock.test.ts`: 23 files, 158 passed, 0 failed (run again after the whole run).
- `node pipeline/parts.mjs --check`: PASS (the stand-ins' ids did not move; `level.weapon.trace` gained words).
- Controls, each one line broken, the scene's tests red by the named test, the file restored (`cmp`): 16.
  ring not between two ticks (2 tests red); R28 no sort; R46 living body no bit; R46 one level late; R29 no
  liveAt; R47 no width; R39 measured top dropped; R38 share not handed; R30 highlight stuck; lordRing kept on
  a dead fight; lordRing on the rules' ring; R19 pose not read; R19 until wrong; R24 not between two ticks;
  R24 sense flipped; R24 kept one tick short. (R22's control of a6e1f83a: one red and restored; a second
  showed that the line that resets `riderTurnedBefore` at a reset cannot be seen by a test: STATED, it stays.)
- PICKS in my folders: 50 rows of work/PICKS.md name `src/scenes/level` or `tests/scenes/level` (SCENE 17: 43) (`node tools/picks.mjs`, then `git checkout -- work/PICKS.md`).

### Row by row: in, or not and why

| Row | | What stands |
|---|---|---|
| The ring at the shown spot (4:38) | IN | The `arena` item, faint and locked, stands on `fight.ringShown` (typed, CONTRACT 3), else `fight.own.ringShown`, else `ring.x, y` (model.ts `shownRing`), between two ticks as every body (`ringAt`: the spot of this tick and of the one before). Tests, `ring-spot.test.ts`: the order field, bag, ring; between two ticks, the lock, the death; and the real boss with the real rider through a warning in which a prop appears at the wall (early and late): between two ticks the drawn ring moves by no more than the knight's move plus the glide's step, the camera's aim (`state.rider.own.cam.ax, ay`) and the drawn ring are one spot on every tick, nothing steps at the lock. The comment once at l.682 is set right. |
| The dead ring's band | IN, said | The band stays where the ring was last DRAWN while locked (`ringSeen` keeps the shown spot, not `ring.x, y`). Where the shown spot had closed on the locked centre, that is the locked centre, as before. Where the boss dies before the glide closed, the band stays at the last shown spot and does not jump to the wall's centre: the band is then off the wall's true middle by what the glide had left. |
| The ground's lord ring (Question 1) | IN | `lordRing { x, y, r }` on the ground's item while `fight.role === 'lord'`, the ring is locked and the fight not dead; x, y = the shown spot of that picture. Q2 told at 4:53. STATED: nothing on main writes `role`, so it is absent in every run of today. |
| R24 | IN | Kind `shape`: one item for each of `state.shapes` (wording in world.ts, `WorldItem.shape`). Sense of a sector's sweep on `facing` (1 = clockwise), by the sector's middle beside the knight's facing at the tick the shape was last in the list. Kept 0.1 s after it leaves the list, with `endAt`. Stand-in: the shape washed faint in the slot's colour, under the stand-in id `level.weapon.trace` (a new id would need `pipeline/parts.mjs`, not mine). The demo state lays the Greatsword's first cut. STATED: nothing on main writes `state.shapes` (C's WEAPONS 4). Q7 told at 5:01. |
| R38 | IN | Kind `health`, one item for each living body with a bar, after the bodies, under the rider. |
| R39 | IN | A number starts over the painted mark: the scene lays the `health` painter once into a measuring sink (`measure.ts`, `topOver`) and takes the top of what it lays; Q6's `healthTopL` is not imported (it is not on main, and the measure holds for any painter). |
| R29 | IN | `liveAt`, `endAt` on hazard, warning and shot items; an entry mark carries its call's. |
| R27 | IN | An entry mark's look is `entry` (`WARNING_ENTRY`). |
| R28 | HALF | The order is IN: the marks are listed latest strike first, the soonest laid last (on top), ties in the state's order. The wash's cap of two is NOT built: it is a count per pixel (GAME-PLAN-settings.md l.167, l.171, "one counter per pixel (a stencil)"), a painter lays its own wash, and the sink has no word that says "this part is wash"; the view has no counting stencil. It needs a word on the sink for a wash part and a pass in the view. |
| R30 | IN | `sink.highlightAttacks`, `sink.markPalette`; the view's `setHighlightAttacks`, `setMarkPalette`. Absent until the app calls them (G). |
| R22 | IN | `sinceBefore` on the rider's item (a6e1f83a). |
| R46 | IN | `FLAG.veteran` = 2048 on a named elite's item, living, going off and dead, from the level the elites' cards name (6, read from the cards' line "Veteran trim from Level N"). In `WorldFlags` it is optional until `FLAG` of src/world/index.ts carries it. |
| R47 | IN | `sink.widthPx`, the window's width in device px, at every picture. |
| R7, R19 | IN | `state`, `stateSince`, `until`, `card` on a living body's item: `Enemy.act`, and `BossFight.pose` as `state` for a body of the fight. `first` is the painter's to reckon (the lead's row). STATED: nothing on main writes `act` or `pose` yet (D, J POSE). |
| CONTRACT 3's lines | DONE | `dev/ride.ts` `shapeCentre` takes an `AnyShape`; `model.test.ts` l.302 writes past `PickupKind` by a cast and compiles with it; `Solid.clearedAt` and `fight.ringShown` are read typed. A's `part() {}`, `child() {}` rows stand. |
| R32 | WORD | `DYNAMIC_SHAPES_KEPT = 96` (view.ts l.25) is no budget of the scene: it is the size of a pool. A shape made for its numbers (a sector, an annulus through `sink.add` with p0, p1) is kept by those numbers; when more than 96 are held, and no picture before a cut holds them, all are dropped and made anew at need (view.ts `dropDynamicShapes`). Nothing is refused and nothing is left undrawn; a fill that steps its inner share every frame costs a remake each time the pool turns over. A painter that wants no churn steps the share in a few fixed stops or lays a picture. |
| R33 | WORD | The marks (rows hazard, warning, arena) lie in the one world layer, on the ground and the solids, under every body; the row `ring` is the scene's own mark over the bodies. The scene lays no grade, no filter and no light over any row today: nothing dims hazard, warning, arena or ring. `brightnessPct` is handed to painters and applied by none of the scene's own rows. When a light pass is built it must lie under these four rows or leave them out: that is the light owner's to keep. |
| R35 | WORD, the plan has the line | game-plan/BALANCE-feel.md l.134 to l.137 and its table (l.139 on): the camera eases out during the warning only where the ring does not fit, capped at 1.25 (computer, iPad, sideways phone); on the upright phone it never zooms out, "follows the knight normally inside the ring, and uses HUD-safe edge markers for anything beyond the side edges"; the table's last column names the windows where the boss, the gates and the lanes are told by edge markers. So a lane longer than the window, and the boss off the upright phone's window, are the plan's own case, carried by the edge markers (src/ui/edge-marker), not by the camera. The camera is the rider module's (`state.view`); the scene draws the view it is given. Nothing for the manager. |
| R36 | WORD, not built | Today the gold cue is the scene's own part over the `enemy` item that carries `FLAG.leaving` (stand-in `level.elite.going`), laid over a painted body too, so no painter can take it. My pick, for the next rev if the lead says yes: a look of its own on the kind `ring` (`going`), listed at the elite's place with his way in `angle`, so that a marks' painter registers `ring`, `going`; the over-part goes once it is painted. |
| R45 | NOT, and why | The Hart's arrow lies in `fight.own['runner.la2']`: a bag. The scene reads no bag by guessing (the standing order); it comes with R26's contract word for a signature's neutral ground. |

### PICKS new in this rev (each marked `PICK` in a comment with the plan's line)

1. The health marks lie under the knight (model.ts; BALANCE-feel.md l.19).
2. `MARK_DRAW_ORDER = 'soonest_on_top'` as a constant of kinds.ts: src/data has no row `mark_draw_order` (GAME-PLAN-settings.md l.113, l.166). Asked of the data agent through the lead: the names `mark_draw_order`, `mark_overlap_paint`.
3. `measure.ts`: a part's turn is not reckoned in the top of a painted mark.
4. `veteranFromLevel` reads the level off the cards' line: src/data has no setting of it.
5. The veteran is a NAMED elite (ENEMIES-elites.md l.24), not every elite (ENEMIES-animation.md l.32 says "Elite").
6. A weapon's shape lies over the bodies, the knight and the shots (no line of the plan orders it).
7. `SHAPE_KEPT_S = 0.1` (R24 names no length).
8. A sector on the facing itself, and a whole round, turn clockwise (BALANCE-weapons.md l.124).

### NOT DONE

- The picture for the status (the faint ring near a prop, wide, the camera's aim marked): not made; no still tool of mine stages a warning at a prop yet.
- The wash's cap of R28; R36; R45 (above).
- The rest of F's row of CONTRACT 3 (README l.455): a hazard's `mark`, the box in a hazard, `ring.next`, `ring.gates`, the fight's `figures`, `Enemy.shown`, `Enemy.pose`, `Enemy.facing`, `propBroken` for R17, `eliteWithdrawn.pos`. None is drawn yet.
- A weapon's shape is not between two ticks in its very first tick.
- `propsInView` (WORLD 3) is not read.

### Needs, for others

- Q1: `veteran: 2048` in `FLAG` of src/world/index.ts; then `veteran` in `WorldFlags` loses its `?`.
- G: the app calls `setHighlightAttacks`, `setMarkPalette` (with setQuality, setBlood, setBrightness) and drains `takeSignals`.
- J: `fight.role`, `fight.pose`, `Enemy.act` on the fight's bodies. D: `Enemy.act`. C: `state.shapes`.
- The data agent: the settings' names `mark_draw_order`, `mark_overlap_paint`; R21's names.
- The contract: a word on the sink for a wash part (R28); R26's neutral ground (R45).

## SCENE 17: the floors' wiring (the ground's look by the land's code), R12's number, R20's listing, the gems' stand-in colours by the manager's ruling (written Dec 3, 4:02 AM MT)

Branch `agent/seam-pictures` (and `agent/scene`, the same commit). It holds main 1f6cef35 (T23 LANDED), by a
merge of my own before the lead's word of it, because 1f6cef35 held SCENE 15 and the floors' painter. It does
NOT hold T24 (the lead: wait for T24 LANDED). Outside my folders: one doc line in `src/contracts/world.ts`,
lent by the lead's mail of 3:06 AM ("the doc line in world.ts"): `look` of a ground is the code of the land
the level lies in (`LA1` to `LA8`), '' where no level stands behind it. `src/data/MANIFEST.json` not moved.

### What it holds

- The floors' wiring (the lead's word T22 LANDED, 3:15 AM MT).
  - `model.ts`: the ground's item carries `look` = the code of the land the run's level lies in, read from
    `state.meta.start.level` through `parseLevelId` and the data's `levels` (`landCodeOf`, lands.ts). A land
    the data lacks throws by its number.
  - `table.ts`: the ground's row lays the land's stand-in floor (`landFloorParts`, lands.ts) for every land
    after the first, and Phase 1's ground for the first land and for '' (a ground with no level behind it).
    An unknown code throws by name. `GROUND_LOOKS` is the list of the lands' codes; `casesOf('ground')` is
    one case a land; `DRAW_TABLE.ground.standIns` is one stand-in a land, in the same order.
  - `standins.ts`: `STAND_INS` is the stand-ins of every level and then the seven of the lands
    (`level.ground.LA2` to `level.ground.LA8`), at the end, so that `pipeline/parts.mjs` and
    `parts/PARTS.json` stay as they are (MEASURED: `node pipeline/parts.mjs --check` PASS, 2,310 stand-in
    parts; `tests/tools/parts.test.ts` green). `STAND-INS.md` regenerated from the list.
  - `standInIdsLeft()` drops the ground's stand-ins land by land: a painter named for `('ground', 'LA5', '')`
    takes `level.ground.LA5` off the list and no other's. A painter named for `('ground', ANY, ANY)` answers
    for every land: that is what `src/world/floors/index.ts` l.33 does on main, so today it would lay LA1's
    painted ground under every land. Told to the floors' painter (Q2): name the floor for `LA1` alone.
  - `dev/lands.ts` no longer overrides the table: it writes the land's code into the demo state's level
    id, so the dev page and its stills run through the wiring itself.
- R12's damage number (the lead's mail of 3:45 AM: "the number is F's, SCENE 17"). Since SCENE 16 a number
  over a painted body with a health mark starts clear of the mark's top. New: over a painted body with no
  health mark (a regular, a helper) it starts clear of the body's drawn top (`drawnHeightL`, the plan's
  table BALANCE-feel l.233 to l.242), where over a stand-in's disk it starts at the blow's place as before.
- R20 (the giants' painter's ask, the lead's mail of 3:45 AM): a dead giant or boss stays on the scene's
  list past the regular's time. `deadBodyListedTicks(form)` in `bodies.ts`: a regular as before (the longest
  death of the plan's clip table); a body of a fight (`FIGHT_FORMS`: giant, boss; a lord's body has the form
  boss) for `lord_death_s`. That is a PICK and a stand-in: the plan gives a boss 0.12 s of hitstop and 1.0 s
  of fall (ENEMIES-bosses.md l.223, l.231, STATED) and the data names neither yet (R21, DV17); the lord's
  3.0 s (STATED, ENEMIES-lords.md l.892) covers both, and a painter draws nothing once its own death is
  spent. To undo when R21's names are in the data: their sum for a giant and a boss.
- The gems (HIS RULING: the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 2, "F: the stand-in
  colours follow the data"). The data names no colour of a gem but its edge (`gem_edge_rgb`; `gem_tier_breaks`
  is the two breaks alone: MEASURED by reading `src/data/settings.json`). The stand-in's three colours are
  now cyan, violet, emerald, small to large, in `standin-style.ts`, cited as his ruling; the pink large gem
  and the green middle gem are gone. The shape stays one diamond a tier: the three shapes are the painted
  gems'. If DV17 brings the colour words into the data, the stand-in reads them then.

### MEASURED

- `npm test` (the whole of it, run on the tree of commit a67fdcfb, 3:54 to 4:01 AM MT; this report file was
  laid in after the run and is the only thing changed since): exit 0; 242 test files, 241 passed, 0 failed,
  1 skipped; 3,222 tests passed, 0 failed, 43 skipped; `tsc --noEmit` clean inside it.
- `npm run build`: exit 0; dist/ holds 703 files, 18,241,746 bytes; 0 paths that are not relative; 0 outside
  addresses that could be loaded.
- The scene's own tests (`npx vitest run tests/scenes/level/`): 20 files, 141 tests passed, 0 failed; with
  `tests/tools/parts.test.ts`: 21 files, 158 passed. (Set right at 4:05 AM MT: this line and my mail of
  4:02 AM said 21 files for the scene's own; 21 is the count with the parts' test.) New: `land-ground.test.ts` (7 tests), `gems.test.ts` (2), two in
  `seam-bodies.test.ts` (R20), one in `seam-marks.test.ts` (R12's number); `standins.test.ts` lets an id end
  in a land's code only where the data holds that code and the line is one of the lands' stand-ins.
- Six controls, each a line of the source broken, the scene's tests run red, the file put back and compared
  (`cmp`): the ground with no land (4 tests red); every land laying LA2's floor (2 red); the ground's
  stand-ins leaving only all at once (1 red); a dead boss listed as a regular (2 red); no lift over a painted
  body with no bar (1 red); a pink large gem (1 red). All six restored.
- Stills (`node src/scenes/level/dev/lands-still.mjs --windows wide`; `--windows phoneUpright --lands
  LA2,LA5,LA8`), under `out/work/scene/lands/`, each seen by me; sha256 first 16 from the files:
  LA1-wide c90a6933a076b895, LA2-wide c2cbccca77102e19, LA3-wide aa3815cd6e6dfb1b, LA4-wide 92556c9ee0bc356a,
  LA5-wide 79e81304c41161bf, LA6-wide 302af3c2d33bd632, LA7-wide 3db1fcdad074e421, LA8-wide d458c2966916ffc7,
  LA2-phoneUpright 1a7be03cbd30b120, LA5-phoneUpright 8128fd853b85d953, LA8-phoneUpright 35edcf2c22947d70.
  What I see: the same demo scene on eight grounds. LA1 the green of Phase 1 with tufts; LA2 a dark grey
  floor with dark roots and tufts; LA3 brown with dark pools and reeds; LA4 orange sand with level ripples;
  LA5 pale blue-grey with white drifts and thin dark cracks; LA6 dark basalt with a square grid of joints
  and orange embers; LA7 deep green moss with pale dots; LA8 pale marble with square joints and faint gold
  rings and stars. The three gems at the top left are cyan, violet and green, small to large.
  Faults seen: on LA4, LA5 and LA8 (the pale grounds) the pale tells (the orange disks, the cream sector, the
  white trace lines) and the white elite stand weakly against the ground; the barrel at the right is half
  under a hit's number (an old fault of the demo's layout); on the upright phone the demo's ring is wider
  than the view and is cut at both sides (the demo's layout, not the floor). LA2's ground reads as grey,
  not as a forest's green: it is the plan's median ground of the land, as its table gives it.

### PICKS

One new: `src/scenes/level/bodies.ts` l.117, `deadFightBodyListedS` (R20's listing by `lord_death_s` until
R21's names). MEASURED by `node tools/picks.mjs` (work/PICKS.md put back after, not committed): 43 in my
folders, of 435 in 127 files on this tree.

### NOT DONE, and why

- R19 (the fight's body carries state, until, card, first): not in this rev. On this tree the fight's state
  is only in `state.boss.own`, the boss's own bag, which the scene does not read. CONTRACT 3 brings the typed
  ways (`BossFight.pose`, `Enemy.act` with state, since, until, card): on main with T24. MEASURED by
  `git grep` on origin/trial/t24 (2a4755c1): nothing under `src/sim/boss/` writes `pose` on the fight or
  `act` on a body yet, so after T24 the scene's read gives "absent" until J writes them. `first` (the first
  loop's extra tell) has no word in CONTRACT 3: a need, or a painter reckons it from `until - since` against
  the card's own tell. SCENE 18 takes R19 with CONTRACT 3's lines, on T24 LANDED.
- Rule 5 of addendum 009 (a decal the Arena line puts outside the rim is not drawn inside a lord's locked
  ring): not built. This corrects my SCENE 16 mail, which said it was taken into the floors' wiring. The
  rule's own bound is "if today's fields seed no such decal, nothing is built": the rules' fields seed no
  decal. Of the stand-in floors' marks only LA6's embers and loose cracks are near what l.466 names (STATED;
  the stand-ins of LA7 and LA8 have no pool, l.555, l.655). To build it for a painted floor the ground's item
  must carry the lord's locked ring, and the scene must tell a lord's fight: CONTRACT 3's `BossFight.role`
  ('lord') is the typed word, written by nobody on trial/t24 (MEASURED, same grep). My pick: after T24, on
  the lead's leave for the doc line, the ground's item carries the locked ring of a fight whose `role` is
  'lord', in a named field, and Q2's floor and my stand-in keep those decals out of it.
- The kind `health` and the painted digits: wait on the marks' painter (Q6) with Q8's pieces (the lead's
  ruling of 3:45 AM).
- The props' feed: `propsInView(view)` comes with WORLD 3 (Q1's mail of 3:52 AM); read when it is on main.
- CONTRACT 3's lines (dev/ride.ts, model.test.ts, `clearedAt` typed, `part`, `child`, `propBroken`): on T24.

## SCENE 16: the way out for the scene's signals, the show of a prop a lord's ring cleared (addendum 009), R11, R12, R14 to R18, the dev test's mend, the war chest's row (written Dec 3, 3:39 AM MT)

Branch `agent/seam-pictures` (and `agent/scene`, the same commit). It holds main fa0ae7a1 (T22 LANDED), by a
merge. Outside my folders, each lent by a lead's mail: the type's line `takeSignals?()` in
`src/contracts/level-scene.ts` (mail of 3:06 AM, Q1); in `src/contracts/world.ts` the field `clearedAt?` with
its comment on WorldItem (mail of 3:06 AM, addendum 009: "the prop's WorldItem carries `clearedAt`, as R9 does
for the rider"; R9 lent the comment, this adds one optional field beside it: say if that was more than was
lent and I take it out of the type and keep it on the scene's own item), for R11, R14, R15, R16 (mails of
3:10 and 3:16 AM): `pixelL?`, `blood?`, `brightnessPct?` on WorldSink and the comments of `angle`, `look` and
`form` for a spark and a burst, and for R17 (mail of 3:26 AM, "with the tick it broke in `brokenAt`"):
`brokenAt?` on WorldItem with its comment (the same caveat as `clearedAt?`). `src/world/`, `src/sound/`, `src/scenes/test/`, `src/sim/contract/`,
`src/data/MANIFEST.json`: not touched.

### What it holds

- `LevelScene.takeSignals?(): { trigger: string; key: string }[]` in the contract (the lead's Q1). The
  signals the scene has for the sound since the last taking, in the order they arose; the taking empties
  them. The app drains it after each tick of the rules and hands them to the sound's session. Optional: a
  scene without it has none. `LevelView.takeSignals()` is what it was in SCENE 15; only its comment moved.
- The show of a cleared solid (kit/addenda/009-a-lords-ring.md, rules 2 and 3; the lead's two mails of 3:06
  and 3:08 AM). `model.ts` reads `state.field.solids` itself and no longer `solidsOf(state)`, since the reader
  of what blocks leaves a cleared solid out. A solid whose entry carries `clearedAt` is listed, where every
  solid is listed (right after the ground: beneath every danger mark, every prop, every body), for
  `CLEARED_SHOW_TICKS` ticks from that tick, with `clearedAt` and `t` = the share of the show spent
  (`(now + alpha - clearedAt) / CLEARED_SHOW_TICKS`, 0 to 1), and then no more. It adds no event, no mark of
  the scene's own, no signal for the sound.
- `clearedAtOf(solid)` in `model.ts`: the one place the word is read, by its name and guarded
  (`typeof === 'number'`), until the rules' contract types it (`Solid.clearedAt?: number`, A's CONTRACT 3 or
  3B). A solid without it stands. When the type lands the cast goes out: a rev of one line.
- The stand-in (`table.ts`, `solid()`): with `clearedAt` it lays the shadow, the rim, the stone and the pale
  top, and not the class's mark. All of it thins by `1 - t`; the top comes down onto the foot and draws in to
  nothing; the shadow comes up under the foot; the foot keeps its place and its size. Its own stone colours
  to the end: no flash, no ring, no burst, no colour of danger.
- A painted prop: a painter registered for `('solid', look, form)` gets the same item and the scene lays
  nothing of its own (the table's standing rule), so "a painted prop leaves by the same show, drawn from
  `clearedAt`" is the painter's from the item: `clearedAt` (tick), `t` (0 to 1), `x`, `y`, `size` (the foot's
  radius), `x2`, `y2` (a capsule's half spine), `look` (the class), `id`.
- A mend met on the way, in the standing picture too: `solidFoot()` laid a long solid's foot as a box with a
  whole disc at each end, so the three lay over one another. At full strength that shows nowhere; thinned it
  showed as two brighter rounds at the ends (I saw it in the first stills). It is now the table's own
  `capsule()`: a box and two half discs that meet. `tests/scenes/level/solids.test.ts` asks for the halves,
  their places, their turn outwards and no whole disc in a long foot.
- The dev page: `sceneDev.loadCleared(row, after, clear)` and `node src/scenes/level/dev/still.mjs --cleared`
  (six stills a window: standing, the tick of the clearing, a third, two thirds, the last tick, a tick after).
  The page stamps `clearedAt` on the demo state's three solids itself; no rule does it yet.

### The eight asks (R11, R12, R14 to R18): all eight taken, two of them on a stand-in reading

- R11 (the bodies' painter): `WorldSink.pixelL?`, the length of one device pixel in L in the window drawn
  (`pointL` stays the length of one point). `view.ts` sets it in `lay()` as 1 over the device pixels an L
  takes, and gives it as `LevelView.pixelL()`; the scene's own parts get it too (`PartSink.pixelL?`). A line
  by code that is a whole number of `pixelL` wide is a whole number of device pixels. Optional in the type so
  that a sink made by a test or by the lead's measuring scene stays whole; the scene always sets it.
- R12 (the bodies' painter, with Q8): the health mark over a painted body clears the body as drawn. Where a
  painter answered for the body, the mark's lower side (its dark back's) lies the height of its fill above
  the drawn length of the body's class over its feet; over a stand-in it lies where it lay. The drawn length
  is read from the plan's table (game-plan/BALANCE-feel.md l.233 to l.242, columns `Enemy class`, `Body
  radius (L)`, `Drawn length (L)`, through `src/data/`): the elite's is the 1.35 L of l.239 and no number of
  it is typed. No line of the plan places a bar over a body (its health-bar lines are the HUD's, the boss
  bar's and the one under the mount, GAME-PLAN-systems.md l.551 and l.556): laid by a PICK, below. A hit's
  number over a painted body rises from the top of that mark and no longer from the stand-in's.
- R14 (the effects' painter): `WorldSink.blood?: boolean` and `WorldSink.brightnessPct?: number` beside
  `quality`; the app sets them as it sets quality, by `LevelView.setBlood(on | null)` and
  `LevelView.setBrightness(pct | null)` (null = not handed; a negative share is refused aloud). The number
  is the setting's as it is written (`vfx_brightness_pct`), not rescaled. Absent on the sink = the app has
  not handed it: a painter then takes the data's default itself.
- R15 (the effects' painter): a spark's and a burst's item carry the direction of the blow in `angle`
  (radians). The rules' events enemyHit and enemyKilled name the place the blow landed and the weapon, and
  neither where it came from nor its way, so the scene stands in: the way from the rider to the place of
  the hit, his facing where the two are one place. A PICK, below, and an ask of CONTRACT 4 (told to the
  mapper): the blow's direction, or its origin, on enemyHit and enemyKilled.
- R16 (the effects' painter): a burst's item carries the dead body's data id in `look` and its form in
  `form`; the scene asks the register by them (`lookFor('burst', look, form)`), so a painter registered for
  ('burst', ANY, ANY), as Q7's is, still answers.
- R17 (the floors' painter): a prop that broke stays on the list with the tick it broke in `brokenAt`, where
  it stood, with its look, its size and `t` (the share of the time spent, 0 towards 1), for
  `BROKEN_SHOW_TICKS` ticks, under the props that stand, for a painter alone: where no painter answers for
  `('prop', look, '')` nothing is listed and the stand-in's prop is gone at the break, as it was. The state
  DROPS the prop at the break (`src/sim/field/index.ts` l.429, `breakProp`, the one place on main a prop
  leaves `state.field.props`) and sends no event of it. So the scene stands in (`broken-props.ts`): a prop
  the list held at the tick before and holds no more broke in this tick; read from two ticks that follow
  each other only, nothing over a jump of the state. A PICK, below. It reads the state's list and not the
  field's bag. The ask: the break's own word, an event with the prop's id, class and place, or the prop kept
  with the tick it broke. My pick: CONTRACT 4 (3B is cut; the stand-in holds till then); told to the mapper.
  The risk of the stand-in, said plainly: a prop that leaves the list some other way one day (a cull, a
  clearing) would be shown as broken.
- R18 (the rider's painter): under Reduce motion the rider's item carries no `since`; his `facing` is said
  as ever. The setting off again: the tick of his last turn, as before.
- The lead's line 2 of 3:26 AM, the fault of `tests/scenes/level/standins.test.ts` l.70: the test now reads
  an outside file's code with its comments taken out (the same `strip` the folder's other checks use) and
  holds what it held: the dev folder's path in no import, dynamic import, glob, address or entry outside the
  folder. It proves its own reading: six ways of reaching the folder are each seen, four comments that name
  it are each not. Not loosened to `from '...'` lines alone, so a dynamic import or an entry of the page is
  still caught.
- The lead's line 3, the floors' painter's ask: the demo state (`dev/demo-state.ts`; the list is there, not
  in `table.ts`) shows a war chest: its row of chests and props is six places now (elite, boss, elite
  touched, war, the two props). A test holds that the demo shows every source of `CHEST_SOURCES`.
- For the contract agent (A's mail of 3:26 AM, two lines owed so that CONTRACT 3's last cut can go in):
  `dev/ride.ts` `shapeCentre` reads a shape that is neither circle, capsule nor ring by a box's words (x, y
  the middle; hx, hy; w), and `tests/scenes/level/model.test.ts` writes its unknown pickup kind past the
  type. Both compile on today's main and are meant to compile on the cut; MEASURED on today's only.

### Rule 5 of the addendum (the ground's dressing): nothing is built

STATED (read, not run). Today's fields seed no ground decal at all: the rules' field holds gems, coins,
pickups, chests, props and solids, and `src/sim/contract/types.ts` l.593 says "ground decal is no solid and
is never in the list"; the scene draws the ground as one flat item with no decal on it. So no decal can lie
inside a locked ring, and nothing is built.
What will make it a case, so that it is not forgotten: (1) my land floors, built and not yet wired
(`src/scenes/level/lands.ts`; the wiring is the rev after T22 LANDED): LA3 lays dark still pools, LA5 thin
blue cracks, LA6 basalt slabs with embers in them. LA6's card (ENEMIES-lords.md l.466) puts molten cracks
beyond the rim, LA7's (l.555) and LA8's (l.655) their pools. With that rev the ground's row must leave those
marks out inside a locked lord's ring: I take it into that rev. (2) The floors painter's painted decals
(branch `agent/world-floors` held LA1's only when I read it): theirs to judge against LA1's line 53 ("grass
and whole pieces of rubble stay beyond the rim").

### MEASURED

- `npm test`: exit 0. 236 files: 235 passed, 0 failed, 1 skipped; 3,196 tests: 3,153 passed, 0 failed, 43 skipped
  (the lead's trial of fa0ae7a1: 230 files passed, 1 skipped; 3,124 passed, 42 skipped). Run on the tree of
  this rev before this file was laid in; the file is the one thing added after the run.
- `npm run build`: exit 0. dist/ holds 702 files, 14,882,022 bytes; paths in dist/index.html that are not relative:
  0; outside addresses in dist/ that could be loaded: 0.
- `npx vitest run tests/scenes/level/`: 18 files, 129 passed, 0 failed, 0 skipped (113 at SCENE 15; 5 new in
  `cleared-solids.test.ts`, 4 in the new `seam-marks.test.ts`, 5 in the new `broken-props.test.ts`, 1 in
  `seam.test.ts`, 1 in `seam-rider.test.ts`).
- Controls of R17, R18 and the row, run on the last tree, each a break of one line, put back and `cmp`
  ("restored" printed): `since` kept under Reduce motion (1 red); a broken prop listed with no painter (1
  red); no `brokenAt` on it (3 red); a jump of the state read as a break (1 red); no war chest in the demo
  (1 red).
- Controls of the five asks, each a break of one line in `src/`, the scene's tests run, the file put back and
  `cmp` against the kept copy ("restored" printed): the bar over a painted body not lifted (1 red, run again
  on the last tree); the gap above the drawn height left out (1 red, run again on the last tree); `pixelL`
  set to a point's length (3 red); blood always on (1 red); no `angle` on a spark or a burst (3 red); a burst
  without its form (1 red); a number not lifted over a painted body (1 red). The five not run again were
  run before one test's own fault was mended (a painter left registered from one window into the next), with
  that test red beside them; counts are the reds beyond it.
- Controls, each a break of one line in `src/`, the test run, the line put back and `cmp` against the kept
  copy: the show never ends (2 red); `t` not set (2 red); the stand-in ignores `clearedAt` (1 red); the top
  does not come down (1 red). After the mend of the foot, before the tests were moved to it: 2 red
  (`solids.test.ts`, the ends; `cleared-solids.test.ts`, the foot), which is the tests seeing the shape.
- Stills, `node src/scenes/level/dev/still.mjs --cleared` (exit 0, 18 stills, 0 requests to another site, no
  error of the page), under `out/work/scene/` (git ignores it), sha256's first 16:
  wide 0-standing 504807db72df7b05, 1-cleared 66fe3c9505746dfa, 2-third 44f16febe41f6cb7, 3-two-thirds
  647270a4f9ba4080, 4-last-tick e1546dc06ca062e0, 5-after 812dba1f0edca1f9;
  ipad 9767de3acf2cd3b6, 58cf733a580b70a0, 85df11825890eb8c, abfb760881a8382e, c76db036e80bb0bc,
  a0c131ce297ae304; phoneUpright a521e1449a002032, 2772de276c424b98, 9441053f4a00dbde, bee190624ea07c71,
  046058503752ed32, fdbc0763347dc9ca. Parts at wide: 506 standing, 503 through the show (the three class
  marks gone), 483 after (the three solids gone).

### What I see in the stills

(The eighteen stills of the cleared show were made before the demo's row of chests took its sixth place and
before the eight asks: the solids' own pictures are not touched by either, the chests and props in them stand
a place off from today's. Not made again.)

Looked at: the six of wide whole and two of its solids (the round one at the right, the long one at the left)
cut out large; ipad and phoneUpright at four stops each, small.
- Standing: the three grey stones as they were, each with its class's mark on a pale top.
- The tick of the clearing: the mark on the top is gone at once and the stone is still whole. FAULT, small:
  the mark does not fade, it is there one tick and not the next. It is a dark thin line on a pale top and no
  flash; I left it, since from the lock the prop blocks nothing and the mark is what says "this blocks".
- A third: the stone is darker and flatter, the pale top about half its width and lower, the shadow shorter.
- Two thirds: a faint dark round with a small pale dot (the long one: a faint dark bar with a thin pale
  line); the grass tufts of the ground show through it.
- The last tick: all but gone; a ghost of the rim can be found if looked for. A tick after: bare ground.
- It reads as a stone going down into the ground and not as a thing struck: nothing brightens, nothing grows.
  FAULT of the look: as it thins it goes darker before it goes clear, since the dark rim lies under the
  stone and shows through it. A painted prop will not have this.
- The hazards, the ring, the bodies, the chests, the HUD: the same in all six. In the demo state the three
  solids lie outside the demo's arena ring, so no still shows a stone going from inside a ring, and none
  shows a danger mark lying over a fading stone (the test holds that order at every tick, for the four kinds
  of danger mark; the picture does not show it).
- In the first stills (before the mend) the long stone showed two brighter rounds at its ends through the
  fade; in these it is one even shape.

### PICKS

42 in my folders by `node tools/picks.mjs` (430 in 126 files in the tree; `work/PICKS.md` put back, not
committed). New in this rev, six:
- `src/scenes/level/broken-props.ts` l.14: `BROKEN_SHOW_TICKS` = the cleared solid's `CLEARED_SHOW_TICKS`. No
  plan line gives a break's length; the one length the build has for a prop leaving the picture is taken,
  and no new number is typed. A painter whose break is shorter draws nothing once its own is spent.
- `src/scenes/level/broken-props.ts` l.34: a prop gone from the list between two following ticks broke.
- `src/scenes/level/bodies.ts` l.32: which row of the plan's table a body's radius reads its drawn length
  from. The item carries a radius and no class: the rows of the least radius that is no smaller than the
  body's, the tallest of them (two classes may share a radius); a body wider than every row takes the
  tallest row's length grown by its radius over that row's.
- `src/scenes/level/bodies.ts` l.52: where the health mark lies over a painted body: its lower side the
  height of its fill above the drawn length. No plan line places it.
- `src/scenes/level/model.ts` l.963: the blow's direction read as rider to hit place (R15).
- `src/scenes/level/standin-style.ts` l.108, `CLEARED_SHOW_TICKS = 30` (the addendum's rule 3
gives no length; the lead's mail of 3:06 AM: "fades over 30 ticks"). It is a number typed in my folder and
not a setting of the plan: if the plan takes it as a named setting, the constant becomes a `settingNumber`.
Readings that are not numbers, said here and not marked: the class's mark goes at the lock's tick; the top
draws in to nothing as it comes down ("sinks to its foot").

### NOT DONE

- No still of a real clearing: no rule on main stamps `clearedAt` (the field's `clearSolids` and the lords
  are not on main). The stills are of the demo state stamped by the dev page.
- No still at phoneSideways (the three windows of Phase 1 only).
- The feed of sounding props from `src/world/` (Q1, WORLD 3) and the app's draining of `takeSignals` (G): asked
  by mail, theirs. Until the first, `setPropSource` in my folder stands and nothing in a run gives a prop.
- The floors' wiring, rule 5's decals with it: the rev after T22 LANDED. The faint ring at
  `fight.own.ringShown`: on the lead's word after B CAMERA. CONTRACT 3's rows (`part`, `child`, `Enemy.act`
  to the item's `state`, `until`, `card`; `clearedAtOf` to the typed field): when it lands.
- R12 covers the health mark and the hit's number. The stun's mark over a painted body still lies at the
  stand-in's height. No still of a painted body with its bar: no painter is on my tree; the test holds the
  heights at the three windows.
- R15's true direction and R17's true break: not in the rules' events (see above); both stand-in readings.
- No still of a broken prop or of a painted war chest: no painter of either is on my tree. One still made after the row's
  change, `node src/scenes/level/dev/still.mjs --windows wide` (exit 0, 0 requests to another site, parts
  554): `out/work/scene/level-wide.png` sha256 bc6f520095c53eb2..., `level-wide-standins.png`
  f0004853fe62c0a1.... Seen in the row of chests, cut out large: four chests left to right, the elite's
  brown with a thin gold ring, the boss's gold with a wide ring, the touched elite's brown with a thick pale
  ring, the war chest dark red with no ring; then the crate and the barrel. FAULT, not new (the barrel
  stands where it stood): the barrel at the right end lies half under a hit's number and close over the
  big body's health mark.
- `setQuality`, `setBlood`, `setBrightness` are on the view and not in the LevelScene contract: the app (G)
  has to call them on the view, or the lead lends the contract's line for them.
- The kind `health` (the health mark as an item of its own, so that the interface kit's painted bar can
  come in by a painter): offered to Q8 for a rev after the floors' wiring; not built. Whose painter under
  `src/world/` lays the kit's digits and bar is the lead's to name.

### Needs (standing, none new but the last)

The shake slider's setter; "this hazard is a warning"; the ring's gap; the boss's entry marks; weapon swings;
a tell's start; sizes of ground things; `pos` on eliteWithdrawn and on riderHit; G's `setQuality` call; a feed
of sounding props; the app draining `takeSignals`; `Solid.clearedAt` typed in the rules' contract; new: the
blow's direction (or origin) on enemyHit and enemyKilled (CONTRACT 4); a prop's break as an event or a kept
entry (CONTRACT 4); the app's calls of `setBlood` and `setBrightness`.

## SCENE 15: the props' sounds, R9 (the rider's moments), no stand-in burst over a painted death, the going's tie (written Dec 3, 2:43 AM MT)

Branch `agent/seam-pictures` on SEAM 2 1af14e7a (main d3960359). The whole `npm test` and `npm run build` are in
the mail `SCENE 15 <rev>`: run on the tree that holds this file. Outside my folders: the comment on WorldItem in
`src/contracts/world.ts` (lent by the lead's mail of 2:37 AM for R9; words only, no field).
`src/world/`, `src/sound/`, `src/scenes/test/`, `src/sim/contract/`, `src/data/MANIFEST.json`: not touched.

### What it holds

- The lead's line 1 (going.test.ts l.200, 5,298 ms of 5,000 ms): already mended in 1af14e7a, and the two
  reports (A, J) came from the tree before it. One test a window, and a named limit `LONG_TEST_MS` on the
  long ones; what they assert is what it was. MEASURED in the whole `npm test` of 1af14e7a: the file 3,351 ms
  for 11 tests, the longest test 769 ms. This rev's whole-run time is in the mail.
- `src/scenes/level/prop-sounds.ts` (new), the lead's line 3. `soundingProps()`: the cues of
  `src/data/sound.json` whose `plays_when` names "the drawn prop", in the data's order, a looping one marked
  (`loop === 'loop'`); none typed. `PropSounds`: the scene's memory, moved once a tick of the rules. A prop
  that comes into the rules' view gives `{ trigger: 'scene.propInView', key }` once; a looping one that
  leaves gives `{ trigger: 'scene.propOutOfView', key }`; both again each time it comes back. In view: any of
  the prop inside `state.view` (its place and its half size `r`). `setPropSource(find)`: who says where the
  sounding props stand, asked once a tick with the view. `SceneModel.takeSignals()` and `LevelView.takeSignals()`
  hand the signals since the last taking.
- `tests/scenes/level/prop-sounds.test.ts` (new, 7 tests, 1 of them skipped on main's tree). Expected lines
  are worked out from the data, apart from the scene's own reading. The seventh is the sound owner's proof,
  `expect(unsent('scene', sent)).toEqual([])` and the count of `linesFrom('scene')`: it runs when
  `src/sound/lines.ts` is in the tree (read by `import.meta.glob`, so that tsc holds without it) and is
  skipped, visibly, until then. MEASURED with the sound's files laid in for one run and taken out again
  (origin/agent/sound 309e551, `src/sound/` whole): 7 passed, 0 skipped; `git status` clean of them after.
  Control, MEASURED: with the model's `this.props.tick(state)` taken out, 4 of the 6 fail.
- R9, the rider's moments (`model.ts`; `tests/scenes/level/seam-rider.test.ts`, new, 5 tests). The `rider`
  item carries `speed` (the length of `state.rider.vel`, L a second, 0 at a halt); `hitAt` (the tick of the
  last riderHit; absent before the first) and with it `angle` (radians: from the body that struck to the
  rider, where `riderHit.from` names a body that stands on the field at another place than his; else against
  his facing, pi facing right, 0 facing left); `since` (the tick his facing was last another than at the tick
  before; absent until it changes). `angle` is 0 while he was never hit. A reset forgets all. No pixel of
  the stand-in rider reads them.
- No stand-in burst over a painted death (`model.ts`, enemyKilled). Where `lookFor('enemy', look, form)`
  answers, the dead body is listed and the scene's own burst is not laid (the bodies painter's pick, 2:20 AM).
  A burst that a painter answers for (`lookFor('burst', form, '')`) is listed at every death, beside a
  painted body too: the effects painter (2:38 AM) registers ('burst', ANY, ANY) and would otherwise never be
  asked once the bodies are painted. With no painter at all the burst is the death, as before.
  `seam-bodies.test.ts`: the three cases asserted (7 tests).
- The going's tie (`model.ts`, startGoing; my pick taken by the lead at 1:04 AM): an elite straight above or
  below the view's middle goes to the side the rider faces, the side the app's cue stands on
  (`src/ui/edge-marker.ts`, `leavingOf`). New test in going.test.ts: four windows, the middle and four edges,
  the rider facing each side: the scene's way is the cue's side every time, and both sides were decided by a
  tie. The older test "goes faster than Run ..." read "the left" for four equal edges: it now reads the side
  by the rider's facing.
- Controls, MEASURED before the commit, each restored after (`cmp` with the kept file): the burst laid always
  and the tie left as it was: 3 tests fail (the dead body's, the faster-than-Run one, the new border one).
  One break at a time, 1 test red each: the painted burst not listed; the rider's speed 0; no way where no
  body struck; the way towards the body; the first tick counted as a turn; the turn kept over a reset.

### Stills, looked at (out/work/scene/seam/, made again on this tree)

`node src/scenes/level/dev/seam-still.mjs --windows wide` and `--windows ipad,phoneUpright,phoneSideways`.
MEASURED: all four runs exit 0, requests to another site 0 in each window. The 16 files were made on the tree
before R9 and the painted burst's line were written; the wide four, made again after them, are the same
bytes (`sha256sum` against the list kept before: no difference). The other twelve were not made again.
What I see in the four `-dead` stills (sha256, first 16: wide e372f9f1f5584ed1, ipad d05943b705a41012,
phoneUpright 33c817bd5c9af614, phoneSideways b8c7f6f9cf1c0aca):
- No burst ring in any of the four (SEAM 2's had one over the slab).
- At the kill's place: the white cross of the hit's spark, a gem dropped there, and in three of them the
  lance's trace as a thin grey line to it. These are the scene's marks of the hit, not of the death.
- Fault of the still, not of the scene: the test painter's dead body (the same picture half as tall, half as
  strong) lies under the gem and the spark and is hard to make out at the whole picture's size. Enlarged
  (wide, eight times) it is there: a flat teal box under the gem. The log says "dead bodies on the list 1"
  in each.
- The rest is as in SEAM 2: the knight, the grass tufts of the test ground, the stones, the gems.

### PICKS: 7 in the files of SEAM 2 and of this rev

- `src/scenes/level/bodies.ts` l.13, l.34 (as in SEAM 2).
- `src/scenes/level/model.ts` l.362: no stand-in burst where a painter answers for the body; a painted burst
  is listed always (was: a burst over both).
- `src/scenes/level/model.ts` l.376: a rider's hit no body dealt throws him against his facing (new, R9).
- `src/scenes/level/model.ts` l.742: the dead under the living (as in SEAM 2).
- `src/scenes/level/prop-sounds.ts` l.39: "near the drawn prop" is read as in view (the sound owner's lines
  carry in view and out of view, no distance).
- `src/scenes/level/prop-sounds.ts` l.80: a prop is said once when it comes into view, never again "at gaps"
  (the gap has no setting; the sound's engine can repeat a cue while its prop is in view).

### NOT DONE, and needs

- No signal leaves the scene in the app: `src/contracts/level-scene.ts` (the lead's) has no word for it.
  Need: `takeSignals?(): { trigger: string; key: string }[]` on LevelScene, drained by the app after each
  tick and handed to the sound. Until then `LevelView.takeSignals()` is there under that name.
- No prop sounds in a real run: nobody lays a sounding prop, so nobody calls `setPropSource`. Need: the
  painter that lays a banner, a stream, a brazier says where they stand, keyed by the cue id (or by a prop
  name, when the sound's pairing names props). My pick for the place of that word: a query registered in
  `src/world/index.ts` (the sheets builder's), which the scene asks instead of its own `setPropSource`.
- R9's "or from the hit's place": the rules' `riderHit` holds no place (src/sim/contract/events.ts l.36).
  Need: `pos` on riderHit, for a hit a mark or a shot dealt. Until then the PICK above.
- The burst beside a painted death: two painters now meet there (Q3's death, Q7's burst). The scene lists
  both and judges nothing; which is seen is theirs to settle, or the lead's.
- Distance: a looping prop's cue "fades with the distance" (the data). The scene sends no distance; the
  sound's Signal has two fields. If the sound wants it, the key cannot carry it: a third field is the sound's.
- The floors' wiring of SCENE 14 (ground row calls `landFloorParts`, the ground item's look, `LAND_STAND_INS`
  into the register): not in this rev; it needs one doc line in `src/contracts/world.ts` and moves the parts
  register. Asked of the lead.
- t22's faint ring at `fight.own.ringShown`: on the lead's word after B CAMERA. CONTRACT 3's rows (`part`,
  `child`, R7's `state`, `until`, `card`): after it lands.
- Standing needs, unchanged: shake-slider setter; "this hazard is a warning"; the ring's gap; the boss's
  entry marks; weapon swings; a tell's start; sizes of ground things; `pos` on eliteWithdrawn.

## SEAM 2: the bodies' asks 2 to 6, the picture's words, the ground's reach (written Dec 3, 2:05 AM MT)

Branch `agent/seam-pictures`, commit 862a1e2 on SEAM 9a597e20 (main f878077c), then main d396035 (t21) merged in.
The whole `npm test` and `npm run build` are in the mail `SEAM 2 <rev>`: run on the tree that holds this file.
Outside my folders: `src/contracts/world.ts` (named by the lead's mail of 1:30 AM). `src/scenes/level/model.ts`
is mine but was not named by that mail: the bodies' 2 to 6 cannot be given without it. `src/world/`,
`src/scenes/test/`, `src/sim/contract/`, `src/data/MANIFEST.json`: not touched.

### What it holds

- `src/contracts/world.ts`. (a) `picture(..., ax?, ay?, add?: boolean)`: the eleventh word, the picture laid
  additive. (b) `readonly quality?: string` on WorldSink. (c) the doc words: a whole frame is the texture as
  given; a negative sx or sy mirrors about the anchor; an absent anchor is the texture's `defaultAnchor` (the
  middle where the texture names none); anchors are not clamped. And four fields on WorldItem, each
  `number | undefined`, by the names the bodies' painter already reads (origin/agent/world-bodies,
  `src/world/bodies/clip.ts`): `speed` (L a second, the length of the rules' `vel`), `since` (the tick the
  body first stood on screen: `Enemy.onScreenTick` where it is 0 or more), `hitAt` (the tick of its last hit
  that was not guarded), `deadAt` (the tick it died: only a dead body has it).
- `src/scenes/level/bodies.ts` (new): `BodyMoments`, the scene's memory of a body, moved once a tick.
  Facing: a body turns only where its sideways speed is more than `facing_flip_deadzone` of its whole speed,
  and no sooner than `facing_flip_s` after its last turn; a body that stands keeps the side it had. This holds
  for stand-ins too. `deadBodyListedS()`: the longest "over X s" of the row `Death` of the plan's table `Clip`
  (0.44 s on today's plan; read, not typed).
- `src/scenes/level/model.ts`: every living enemy's item carries `speed`, `since`, `hitAt` and the steady
  `facing`. An enemy that dies is kept on the list for `deadBodyListedS()` at the place it died, with
  `deadAt`, speed 0 and the facing, since and hitAt it had, laid under every living body: only where
  `lookFor('enemy', look, form)` answers. With no painter nothing is kept and the list is what it was.
- `src/scenes/level/table.ts`: the enemy's row and its `over` lay nothing for a dead item (no stand-in, no
  health mark, no status mark): the painter alone draws it. `PictureSink.picture` is the contract's.
- No new FLAG for "dead": a new bit would move `src/world/index.ts`, the sheets builder's; `deadAt` says it.
- `tests/scenes/level/seam-bodies.test.ts` (new, 6 tests). Each bites: I broke the hold, the dead zone, the
  listed time, the guarded hit and the speed in turn, and each break turned a test red (MEASURED before the
  commit, on the tree before the merge; not run again after it).
- `src/scenes/level/dev/seam.ts`, `seam-still.mjs`: the test painter draws a dead body flat (half its height,
  half its strength); a fourth still a window (`-dead`); `--reach` and its control `--less`.

### The ground's reach, MEASURED (the floors' ask)

The ground item's `x2`, `y2` are the view's width and height plus twice the shake's reach
(`model.ts` l.603 to l.609: the shake's move, and its roll times the half width plus the half height).
`node src/scenes/level/dev/seam-still.mjs --reach` (exit 0): a real run of seed 1 ridden to 330 s, the ground
laid as one box of exactly x2 by y2 in a colour nothing else wears, a picture read every 0.5 s at three
shares of the tick, and every pixel of the canvas's outermost line asked whether it stayed the clear colour.

| window | size | pictures | rim px a picture | pictures with a bare pixel | shaken pictures | largest shake | largest roll | zoom | ring locked |
|---|---|---|---|---|---|---|---|---|---|
| wide | 1920x1080 | 1,980 | 6,000 | 0 | 39 | 0.1041 L | 0.00413 rad | 1.000 | 165 |
| ipad | 2048x1536 | 1,980 | 7,168 | 0 | 38 | 0.1041 L | 0.00721 rad | 1.000 | 165 |
| phoneUpright | 1179x2556 | 1,980 | 7,470 | 0 | 6 | 0.1041 L | 0.00743 rad | 1.000 | 165 |
| phoneSideways | 2556x1179 | 1,980 | 7,470 | 0 | 53 | 0.1041 L | 0.00416 rad | 1.000 to 1.047 (180 pictures) | 165 |

The control, `--reach --less 0.1 --until 20` (exit 0: it fails where no pixel is bare): the box 0.1 L smaller
leaves the whole rim bare in 120 of 120 pictures in each window. So the reading sees a gap where there is one.
What this does not measure: a zoom other than 1 in three of the four windows (the rules never zoomed there
in this run); a shake larger than 0.1041 L (STATED: the plan's ceiling `camera_shake_max_L` is 0.28 L, BALANCE-feel.md l.177); any seed but 1; a picture between
the 0.5 s looks. The numbers are in `out/work/scene/seam/REACH.json` and `REACH-control.json` (git ignores them).

### Stills, MEASURED and seen

- `node src/scenes/level/dev/seam-still.mjs` (exit 0, 16 stills, 0 requests to another site). The five
  `painted` stills are equal by sha256 to SEAM's (cbe00b876ad8e438, 85fc04ef8157b2cd, c9b041f25f6df541,
  0533ac7ba1c73878) and `nothing` at wide is again 7eea8ffb89baa2c4.
- `node src/scenes/level/dev/still.mjs --run --windows wide`, nothing registered: the seven stills are equal
  by sha256 to those before SEAM (`diff out/work/scene/seam/before/SHA256 out/work/scene/seam/after2/SHA256`
  prints nothing). So the steady facing changed no body in these seven pictures; that it changes a body at
  all is shown by the test alone, not by a still.
- The dead stills (first 16 of each sha256): wide at 71.72 s 1d76f3f210dde99e; ipad at 49.72 s
  ac691d05cac755cb; phoneUpright at 35.42 s 990d62b2e56e77ff; phoneSideways at 36.72 s f814d8d6d168f81b.
  What I see: in each, one Boar Raider has just died by the knight's lance; where it stood lies a flat,
  half-strength cyan slab, under the stand-in's burst (a pale ring with a white cross). Faults: the burst
  covers most of the slab, in phoneSideways nearly all of it, so the still shows that a dead body is drawn and
  not much of how; in ipad the dropped gem sits over it too. The living squares, the knight and the grass are
  as in the painted stills.

### going.test.ts (the lead's fault of 1:53 AM)

The long test (every edge, form, ride, Reduce motion and taking, for every tick of a warning, in five
windows) is now one test a window: four tests of about a quarter of the work each, asserting what the one
did, and the sums that were asked of the four windows together (every taking seen going, some taken later
seen, the test bites, each went off in sight) are now asked of each window, which is more. The file's two
long tests carry a named timeout, `LONG_TEST_MS`, with its reason in a comment. Nothing is skipped.
MEASURED alone: `npx vitest run tests/scenes/level/going.test.ts`, 11 tests passed, the file 3,295 to 3,680 ms,
the longest single test 758 ms
(`--reporter=verbose`). Its time in the whole run is in the mail.

### PICKS: 4

- `src/scenes/level/bodies.ts` l.13: an enemy turns by the mount's two settings (BALANCE-feel.md l.519, l.520).
- `src/scenes/level/bodies.ts` l.34: every dead body is listed for the longest death of the plan's table
  (ENEMIES-behaviours.md l.629); a painter stops drawing when its own is spent.
- `src/scenes/level/model.ts` l.331: the scene's burst is laid over a painted death too, as its own kind.
- `src/scenes/level/model.ts` l.694: the dead are laid under every living body.

### NOT DONE

- The bodies' ask 1 (the state of a body: its act and the tick it began): R7, CONTRACT 3 (`Enemy.act`).
- `setQuality` is called by nobody yet (G's, through CONTRACT 3); `enter(pack)` is G's.
- A going elite and an elite's place keep the old facing rule (the way they go).
- t22 (the shown ring by `own.ringShown`, J's last form of 1:58 AM), the form row `part` (B15), the SCENE 14
  wiring edits after T21 LANDED: on the lead's orders.
- The sound owner's line of 2:03 AM (`scene.propInView` / `scene.propOutOfView` for A009 to A028): the scene
  draws no prop of those today and `src/sound/lines.ts` is not on main; not built, no order of the lead's yet.

## SEAM, step 2 of R1 (written Dec 3, about 1:13 AM MT)

Branch `agent/seam-pictures`, on top of SEAM SHAPE dca88c53 with `agent/scene` 5aedd74f merged in. The whole
`npm test` and `npm run build` of this rev are in the mail `SEAM <rev>`: they are run on the tree that holds
this file. Nothing of `src/world/` or `src/contracts/` is touched after step 1. `src/data/MANIFEST.json` not moved.

### What it holds

- `src/scenes/level/table.ts`: `layItem(it, sink, painting?)` asks `lookFor(kind, look, form)` before a row
  lays its stand-in. No painter: `row.parts` exactly as before. A painter: the painter, then `Row.over.parts`
  (what the scene keeps over a painted thing). Only the enemy's row has an `over`: the slow ring, the status
  marks, the health mark, the going's cue. The form's mark, the shadow, the body and the flash are the painter's
  (the lead's word of 1:04 AM; my ruling 7 to the quality agents said the scene keeps the form's mark: corrected
  in the mail of this rev). The old sink keeps its name `PartSink` (lands.ts is untouched); `PictureSink` adds `picture(...)`, `now?`, `quality?`.
  `casesOf(kind)`, `wholeKindPainted(kind)`, `standInIdsLeft()` answer what is still laid as a stand-in.
- `src/scenes/level/kinds.ts`: `asWorldItem`, `bodyIds()`, `COIN_LOOKS`; two compile-time checks that the
  scene's kinds and flags are the contract's (`KINDS_ARE_THE_SEAMS`, `FLAG ... satisfies WorldFlags`).
- `src/scenes/level/view.ts`: a pool of sprites beside the pool of shapes, slot by slot, so a picture part is
  drawn in the order the parts were laid; no sprite is ever made while nothing is registered. A frame the
  register does not hold is not drawn (a painter registers only once its frames stand: ruling 6). `sink.now` is
  tick + alpha; `sink.quality` is absent until someone calls `setQuality(word)`. In the `standins` view a
  painter's parts are not flag-tinted; the scene's own parts over it are. `standIns()` is the list filtered by
  `standInIdsLeft()`. `setFrameSource(find)` is for a dev page and a test only. `counts()` gains `pictures`.
- `tests/scenes/level/seam.test.ts`, 7 tests; `tests/scenes/level/run.ts`: the recorder also records pictures.
- `src/scenes/level/dev/seam.html`, `seam.ts`, `seam-still.mjs`: the proof page. A texture drawn by code on a
  canvas (no picture file), registered for `('enemy', 'enemy_la1_boar_raider', ANY)`. Not in the built site.

### MEASURED

- Nothing registered, before and after, wide 1920x1080, the real run of seed 1 at seven stops
  (`node src/scenes/level/dev/still.mjs --run --windows wide`, before on agent/scene 5aedd74f, after on this
  tree): all seven stills equal by sha256 (`diff` of `out/work/scene/seam/before/SHA256` and `after/SHA256`
  prints nothing). First 16 of each: 0m30 7eea8ffb89baa2c4, 2m00 17f507b91815c61e, ambush b24b86ace029f036,
  event-ring fc714f779e5bc265, helpers 53552bd3c7157b93, rally 6b481b7e6c53d243, ring cebf8625bac64af3.
- `node src/scenes/level/dev/seam-still.mjs` (seed 1, 30 s of the clock, twelve stills, exit 0, 0 requests to
  another site, Chromium 159.0.8154.6, software drawing). Its `nothing` still at wide is again 7eea8ffb89baa2c4.

  | window | size | bodies in the run | parts, nothing | parts, painted | pictures | sha256 of the painted still (first 16) |
  |---|---|---|---|---|---|---|
  | wide | 1920x1080 | 27 | 276 | 120 | 26 | cbe00b876ad8e438 |
  | ipad | 2048x1536 | 30 | 124 | 82 | 7 | 85fc04ef8157b2cd |
  | phoneUpright | 1179x2556 | 29 | 289 | 121 | 28 | c9b041f25f6df541 |
  | phoneSideways | 2556x1179 | 27 | 281 | 119 | 27 | 0533ac7ba1c73878 |

  Each painted body is 2 parts (a coded shadow, one picture) where its stand-in was 8: 276 - 120 = 26 x 6.

### What I see in the stills (looked at each, `out/work/scene/seam/`)

- wide, painted: every Boar Raider is a cyan square with a dark cross and edge and a yellow corner, standing
  where its red blob stood in the `nothing` still, a soft dark shadow under its foot. The pack at the left
  shows the corner top right (facing right); the lone body right of the knight shows it top left: the mirror by
  a negative sx works. The squares overlap in the pack in the same order as the blobs did. Knight, grass and
  cursor are unchanged. Fault: the square is 2 radii wide and so is narrower than the blob (the stand-in's
  silhouette overhangs its radius); that is the test painter's size, not the seam's.
- wide, painted, standins view: the ground and the knight are flag-tinted; the squares keep their own colours:
  a picture is no stand-in and does not wear the flag.
- ipad, painted: 7 squares in picture round the knight, the same look. The ride differs by window (the view
  is part of the run), so the pack is elsewhere than at wide.
- phoneSideways, phoneUpright, painted: the pack as squares up and left of the knight, small at these zooms but
  each square whole, corner and cross readable at full size.
- Not shown by these stills: a health mark, a status mark or the going's cue over a painted body (no elite
  and no hurt body stands at 0:30); the tests show them (seam.test.ts, third test), a still does not.

### Rulings and what the contract's file still owes (asked of the lead, src/contracts/world.ts is his)

1. `picture(..., ax?, ay?, add?: boolean)`: the eleventh word, blend 'add', for the flash (sheets 4). The view
   takes it today; a painter typed by the contract reaches it by a cast to the scene's `PictureSink`.
2. `readonly quality?: string` on `WorldSink` (floors 2), and `setQuality(word)` on the scene's contract or the
   app's hand-over: the view has `setQuality`, nobody calls it, so the word is absent in the game today.
3. Words for the doc: a negative sx or sy mirrors; an absent anchor is the texture's own `defaultAnchor`;
   anchors are not clamped; "the whole frame" is the texture as the register gives it (trimmed or not).
4. `enter(pack, base?)` and `leave(pack)` are the sheets' (WorldRegister). The scene does not call them: my
   pick is that whoever shows the scene calls `enter` at level entry.
5. `level.enemy.flash`, `level.enemy.health`, `level.elite.going` stay on `standIns()` when every body is
   painted: the scene still lays them (status marks, health mark, the going's cue). `level.enemy` is dropped
   only when every body id of the data with every form has a painter: LA1 alone does not drop it.

### NOT DONE

- The bodies' asks 2 to 6 (speed, since, hitAt, dead bodies listed with FLAG dead, the facing's dead zone and
  hold): a second rev, not in this one. Ask 1 (the attack's state, until, card) waits for CONTRACT 3: the
  enemy's `ai` is a bag the scene does not read by guessing.
- The floors' no-crack points: (a) the ground item's x2, y2 already cover the shake's and the zoom's reach
  (STATED, not measured in this rev); (b) the view rounds no sprite; (c) clamped sampling is the loader's.
- No still with a health mark or a going's cue over a painted body.
- The wiring edits of SCENE 14 (after T21 LANDED), the glided ring of addendum 007 (t22).

### R6: can dev/still.mjs draw the real level from a committed replay at a given tick in a named window?

No (STATED, read of the script). It has `--run [--seed N] [--windows a,b]`: the real rules ridden by the dev
rider (dev/ride.ts), stilled at seven stops of its own in the named windows of config/showcase.json (about 9 s
for wide). What is reusable for the capture agent: the page served from source by the pinned Vite, the window
by name, the scene drawn at an alpha and read as a PNG (`sceneDev.show`, `sceneDev.png`), the refusal of any
outside request. What is not there: reading `replays/*.json`, feeding its inputs, stopping at a named tick.

## SCENE 14 (written Dec 3, 12:50 AM MT)

Branch `agent/scene`. The whole `npm test` and `npm run build` of this rev are in the mail `SCENE 14 <rev>`,
not here: they are run on the tree that holds this file, after it is committed.

Holds main b43b11d (merge 9cf1eca). New files only (Wave 0 rule 2); no file that existed was changed.
`src/data/MANIFEST.json` not moved.

### Thing 1: the leaving elite at the right edge, his marker elsewhere

What F could and could not see: Screenshot 30 is not in the repo, so F did not see it. UNKNOWN: the tick of the
screenshot, and which mark "his flag marker" is. F's reading (STATED, from src/ui/edge-marker.ts and
src/app/elite-cue.ts): it is the app's gold withdrawal cue (G's), which stands on the border on his side at
the share of the view where he stood at the withdrawal tick, is not tracked, and shows while
`state.boss.stage === 'warning'`.

MEASURED, real rules, F's own dev rider (`rideInputs` of the scene's dev page; NOT `npm run bots`), a
temporary vitest file (deleted, never committed), rules of main 7d93ec3, windows ipad and wide, seeds 1, 2, 5:
warning at tick 18000, 2 elites withdrawn at tick 18060 (main still withdraws 1.0 s into the warning),
`warningUntil` 18180.

| window, seed | scene of this branch (SCENE 13): last tick a going elite is in the picture | scene of main a57249e2 (SCENE 11's model, same rules): the same |
|---|---|---|
| ipad 1 | 18118 (62 ticks before the fight) | 18118 |
| ipad 2 | 18088 (92 before) | 18087 |
| ipad 5 | 18113 (67 before) | never in the picture |
| wide 1 | 18152 (28 before) | 18088 |
| wide 2 | 18103 (77 before) | never |
| wide 5 | never in the picture | never |

In all 12 runs: no going elite in the picture at the fight's first tick. An earlier run of the same measure
(ipad, seeds 1 to 6, this branch): last listed 18127, 18099, 18148 in seeds 1, 2, 5; never listed in 3, 4, 6.
(The two runs differ by a few ticks because the first counts "listed by the model", the second "inside the
picture".)

What this says, plainly:
- F did NOT reproduce "a going elite in sight after the fight's start", with either scene, in these runs. So
  F cannot say from a measure that f7b9f7f7 mends the screenshot's fault.
- STATED (the code): main a57249e2 carries SCENE 11's model, where the going lasts `boss_warning_s` from the
  withdrawal, so with a withdrawal at 1.0 s he could still be going up to 1.0 s into the fight. SCENE 13
  (f7b9f7f7) ends every going at `BossFight.warningUntil`, whenever the withdrawal came; its test holds for a
  withdrawal at the warning's first tick and at 1.0 s (tests/scenes/level/going.test.ts). With J ELITES T0 the
  withdrawal comes at tick 0 of the warning and the going has the whole warning.
- What is left, and it is not mended by f7b9f7f7 or by the ruling: the elite and the cue keep two different
  things. The going elite walks a line of the world to the nearest side border; the cue is pinned to a share
  of the view. While the camera stands still they agree (he leaves through the border at the cue's height);
  when the knight rides during the warning they drift apart, and at some tick the elite is half out of the
  picture at one place while the cue stands at another. If that is what Screenshot 30 shows, it is the going
  as built plus the cue as built, and the mend is on one of two sides (QUESTION 1).
- One tie differs today: when the elite stands exactly above or below the knight (rx === 0) the app's cue
  takes the knight's facing for the side, the scene takes left. NOT mended: it is one line of an existing
  file (model.ts) and Wave 0 allows new files only. F's pick: align it to the app's rule in the first rev
  after T21 LANDED.

### Thing 2: the warning's faint ring at the would-be spot

J's answer (mail, 12:45 AM MT, STATED): on agent/boss 6424912 `state.boss.ring {x, y, r, locked}` stands from
the warning's first tick; through the warning it is the knight's place each tick; at the lock it jumps to
ringSpot. J asked the lead to write ringSpot into `ring.x/y` on every warning tick (same field), as its own rev
after J ELITES T0.

The scene already draws the faint ring at `state.boss.ring.x/y` and nowhere else (model.ts l.630 to 631), so it
needs no change when J's rev lands. New test, MEASURED: `npx vitest run tests/scenes/level/ring-spot.test.ts`
-> 1 passed: with the ring's spot off the knight in the warning, the arena item is at the spot (not at the
knight), faint (the band alone at the plan's share, no wall), follows the spot over three ticks at alphas 0,
0.5, 1, and at the lock it is at the same place and size with the wall begun. MEASURED that it bites: with
model.ts changed by hand to draw the unlocked ring at the knight the test fails (`expected { x: 0, y: 0 } to
deeply equal { x: 1.5, y: -1.2 }`); model.ts restored (cmp equal).

NOT DONE: no picture of it and no ride, because no rule offers the spot yet. Until J's rev, what the player
sees is unchanged: the faint ring with the knight, and a jump at the lock when the ring slides.

### Thing 3: the floors of lands 2 to 8, and the part ids

New files:
- `src/scenes/level/lands.ts`: a floor for every land of `levels` after the first (LA2 to LA8). The ground
  colour is the plan's "Median ground hex (Lum)" row of the land (game-plan/GAME-PLAN-settings.md l.212 to
  221, read through `planTable`), the marks follow the land's words in game-plan/SPINE.md l.62 to 69: LA2
  leaf litter and roots, LA3 pools and reeds, LA4 ripples and stones, LA5 drifts and cracks, LA6 slab joints
  and embers, LA7 tufts, silver roots, bluebells, toadstools, LA8 paving joints, gold circles and
  four-pointed stars. Laid from the shapes the table already has, each mark inside its own cell of
  `GROUND_TILE_L`, placed by a hash of the cell: no random, fixed to the world.
- `src/scenes/level/parts.ts`: the part keys. A stand-in's key is `scene_stand_in:<its id>`, a land's floor is
  also `land_ground:<code>` (the mapper's scheme, the mapper's PICK, mail of 12:38 AM MT).
- `src/scenes/level/dev/lands.html`, `dev/lands.ts`, `dev/lands-still.mjs`: a dev page and its stills.
- `tests/scenes/level/lands.test.ts` (8 tests), `tests/scenes/level/parts.test.ts` (4 tests, the 4th skipped
  where `parts/PARTS.json` is absent), `tests/scenes/level/ring-spot.test.ts` (1 test).

THE FLOORS ARE NOT WIRED INTO THE GAME. The game draws the Phase 1 ground in every land until table.ts and
model.ts (existing files) are touched: three small edits, waiting for T21 LANDED (the ground row calls
`landFloorParts` when `hasLandFloor(code)`; the model sets the ground item's `look` to
`landCodeOf(state.level.land)`; `LAND_STAND_INS` joins `STAND_INS` and STAND-INS.md is made again). The dev
page sets the ground row at run time for the asked land: that is a stand-in of the wiring, in the dev page
alone.

MEASURED:
- `npx vitest run tests/scenes/level/lands.test.ts tests/scenes/level/parts.test.ts` -> 2 files, 11 passed,
  1 skipped (the register test: no parts/PARTS.json on this branch).
- The same with the register of origin/agent/parts 20bbc10 put in place by hand (then removed): 11 passed,
  1 FAILED: `scene_stand_in:level.solid.small` is not a line. The register of 20bbc10 was made from main's
  STAND-INS.md (22 rows); this branch has 25 (the three solids of SCENE 12, in t21). Every `land_ground:<code>`
  is there. STATED (the mapper): `npm run parts` run again after both branches are on main adds them. So: the
  one who merges agent/parts and agent/scene runs `npm run parts` once, or that test is red.
- `node src/scenes/level/dev/lands-still.mjs --bare` -> 64 stills in out/work/scene/lands/ (8 lands, 4
  windows: wide, ipad, phoneUpright, phoneSideways; each with the demo scene on it and bare), FACTS.json with
  each file's sha256; Chromium 159.0.8154.6, SwiftShader.
- The ground's luminance: the test computes the WCAG luminance of each land's hex and holds it to the plan's
  figure at the plan's places (LA2 0.068, LA3 0.087, LA4 0.390, LA5 0.397, LA6 0.090, LA7 0.122, LA8 0.368).

What F saw in the stills (all eight sheets and the crops looked at):
- Every land reads as its own ground in all four windows; bodies, the ring, solids and chests read on all.
- FAULT, LA4 (sand): the stand-in tell's faint orange fill, the orange capsule and the gold rings and numbers
  nearly vanish. The scene's tell has no dark rim.
- FAULT, LA5 and LA8 (pale grounds): white bodies, the white weapon trace and the pale sector read weakly.
- FAULT, LA8: the faint gold inlay circles of the floor look like the gold rings of a chest or an elite.
- Small: LA6's embers are the coin's hue; LA7's pale roots and LA4's pale ripples are lines as the weapon
  trace is (made fainter after the first look).
- LA1 is the Phase 1 green ground, untouched (its colour is not the plan's median: QUESTION 2).

UNKNOWN: the contrast of each mark of the game on each patterned floor (not measured; only the base colour's
luminance is held). No ride on a land other than the first.

### PICKS
None new in this rev. Standing: 22 to 30, digit-height, the five of the elite's going, solids-flat. The part
key scheme is the mapper's PICK.

### NOT DONE
- The floors' wiring; the side tie of the going; both wait for T21 LANDED (existing files).
- The forms (a shot that travels, a fuse and blast, a pool that stays, a dive, a break from under the
  ground): wait for CONTRACT 3.
- Part ids on bodies, weapons, fusions, pickups, mounts, mutation stages: today only the scene's own
  stand-ins and the floors carry a key. The register has no kind for pickups and statuses (the mapper).
- Marks that read on the pale and the sand grounds (a dark rim on tells, bodies and the trace): not built.
- No `npm run bots`, no play proof, no fresh clone run in this rev.
- Earlier: Reduce motion's tints, the sector's and capsule's edge lines, the band's inward ticks, cross-fade
  stills beyond wide.

### QUESTIONS, each with F's pick
1. The going elite and the cue drift apart when the camera moves. Either the cue follows him (it needs his
   place: `pos` on eliteWithdrawn was "no, not now", and the scene's own going is not visible to the app), or
   he does not walk and fades where he stands. F's pick: leave both as they are until the manager says which;
   it is a ruling on the cue (G's) as much as on the scene.
2. LA1's ground is 0x3d5a34 (luminance about 0.086, computed by hand), the plan's median for LA1 is #95842F
   (0.231). F's pick: leave LA1 until the lead says; it is one row of lands.ts.
3. A floor a land as its own stand-in row (`level.ground.LA2` to `LA8`) next to `land_ground:<code>`. F's
   pick: yes.
4. The gem edge's "3:1" on the ground (game-plan/BALANCE.md l.352) is in no named value of src/data, so no
   test of F holds it on the new floors. F's pick: ask the data agent for the name after CONTRACT 3.

### CONTRACT 3
F's lines went to /root/phase1_mapper before 1:15 AM MT (3.3 items 2, 3, 5, 11 and four asks the list lacked).
The mapper's five lines to F (12:47 AM MT) answered at 12:49 AM MT: yes to D's `Hazard.mark` (still lacking
the tell's first tick when `mark` is absent), yes to no `form` field (read by `Hazard.attack` from the data;
still lacking a shot's place one tick before), yes to `state.shapes` for a swing (`n` stable through a
shape's life; angles in radians), yes to `Enemy.pose`, yes to `Enemy.facing` as a vector, yes to `rallyUntil`
and `attackBeat`.

### Needs standing (the contract gives the scene no way to see these)
The shake slider's setter; a word for "this hazard is a warning"; the ring's gap as named fields; a boss's
entry marks; a weapon's swing; the tick a tell starts; an enemy's facing; the sizes of ground things; `pos`
on eliteWithdrawn; the ring's would-be spot through the warning (J, same field, coming).
