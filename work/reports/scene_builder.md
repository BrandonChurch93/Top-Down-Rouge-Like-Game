## THE OTHER READERS OF THE SCENE'S LIST THAT COULD COUNT A MARK BY ID AND KIND (the lead's ask of 11:24 AM MT; Dec 7, 2026, 11:26 AM MT by my clock)

Mailed at 11:26 AM MT. Found by `rg` over src, tests, tools and pipeline for `.list(`, `model.out`,
`kind === 'hazard'` and `edges`, less src/scenes/level and tests/scenes/level. Nothing built.

- YES: tests/sim/boss/role-corners.measure.test.ts l.230 (the same filter by id and kind as bombardier-la8
  l.742). It prints "N items of M hazards" and asserts nothing on N; a measure file, skipped in a run
  (MEASURED skipped on 7b5a080c). The boss roles builder's pen: `it.edges !== true`.
- NO (STATED, read): tests/sim/boss/lords/live-shape.measure.test.ts l.170 (find); tests/world/marks/role-lanes
  l.237 (find); slabs l.119 and line-holed l.99 (leave out `line`; the edges' listing carries `line` and
  `edges`, model.ts lineOf); ring-fence-wired l.141 (walks every listing, expects no count); cross-swoop,
  teeth-wired, sweep-beam-wired, box-row, tick-cover (each holds `edges !== true` since MARKS 103).
- NO (MEASURED passed on 7b5a080c): tests/sim/integration/box-readers.test.ts l.180 (`some`), the five tests
  of tests/world/rider (the item of kind rider alone), tests/world/marks whole in the quick list at both views.
- NO (STATED, rg): the rules read state.hazards; src/world/rider/index.ts names no hazard;
  tools/lib/judged-ride.mjs l.764 counts state.hazards; tests/capture, tests/app/*.mjs, tools/walk.mjs and
  tools/playproof.mjs name neither model.out nor a kind of the list.
- NO (STATED): one painter on the kind hazard (src/world/marks/index.ts l.79), which knows `edges`
  (paint.ts l.1326). Dev pages: src/world/marks/dev/tick-cover.ts and hazardsOf (in-mark.ts l.360) leave out
  `line`; src/world/effects/dev/dev.ts inMarkMask makes a mask; src/world/bodies/dev/ice-turn.mjs a set of ids.
- NOT READ: the unlanded heads of the other builders.

## THE RED OF bombardier-la8 ON THE FIRST CUT OF T57: my answer to the lead's order of 11:17 AM MT (Dec 7, 2026, 11:22 AM MT by my clock)

Mailed at 11:21 AM MT. Nothing built, no test of tests/sim/boss changed, nothing pushed onto another branch.

### (1) What of my line under 25d226a7 is on main c1274b26: nothing, it never came
- MEASURED, `git log c1274b26..25d226a7`: 17 commits. Mine, 13: the flip (a7141da4 RED, ec359a5b), the two
  doors (73057731 RED, dd1daf6e), O1898 (44e11d7d RED, 24dd4185), the burst's life (0cbc66ce RED, 24727498),
  the cost script c97c7aa1, the show that stands (b780dcad RED, e7bda9f3), row (c) (751071e5 RED, 25d226a7).
  The marks painter's MARKS 103 44a8176c (not on main). Three merges: d4106bf8 (MARKS 101 6fd18d0c, on main),
  6f15268c (main 82bb6099), 7e3b636c (MARKS 103).
- MEASURED, `git cat-file -e c1274b26:<path>`: main lacks src/scenes/level/patch-fades.ts, dev/mark-edges-cost.mjs,
  tests/scenes/level/less-edges.ts and the tests mark-doors, mark-edges-view, mark-edges-painted, death-burst-life,
  show-stands, snag-fade; src/contracts/level-scene.ts on main names neither setMarkPalette nor setHighlightAttacks.
- It is the base of every sha handed since 2:08 AM MT: c97c7aa1, 7b68dc99, 19f51796, d67f7aea, c90d4ef1, 350c7457
  (MEASURED: `git merge-base --is-ancestor 25d226a7` for c90d4ef1 and 350c7457; `git log --first-parent
  c1274b26..350c7457` for the others).

### (2) One item on main, two on the cut
- MEASURED: MARK_EDGES_LISTED is false on main (kinds.ts l.463) and on c7b52d26, true on 25d226a7 (l.477), on
  350c7457 and on the cut d95c206c (l.503; read by gh api raw).
- The flip (the lead's order of Dec 6, 11:22 PM MT) lists every mark that hurts once more after the last
  weapon's shape: kind hazard, the same id and shape, `edges: true`. tests/sim/boss/bombardier-la8.test.ts
  l.742 asks by id and kind and finds both. MEASURED on 7b5a080c: `npx vitest run
  tests/sim/boss/bombardier-la8.test.ts` = 1 failed, 33 passed, "expected [ 'hazard', 'hazard' ] to deeply
  equal [ 'hazard' ]".

### (3) What the cut holds of the line
- MEASURED by blob shas (`gh api .../contents/<dir>?ref=` at c7b52d26 and d95c206c against `git ls-tree -r`
  of 350c7457 and of c1274b26; src/scenes, src/scenes/level, its dev/, src/scenes/test, src/contracts,
  tests/scenes/level, the files of each folder itself): the cut equals 350c7457 in every file but
  tests/scenes/level/mark-edges-painted.test.ts (the two lent lines e14125b9 and 5c1b751c); c7b52d26 equals
  main in every file. Cut less join: 17 src files and 40 test files.
- MEASURED by `gh api .../compare/<sha>...d95c206c` (behind 0): 350c7457, 0b50ad4f, 25d226a7, bbd34d6f and
  67a294a0 are all ancestors of the cut. So the line comes in by the contract builder's piece AND by my
  350c7457 under the effects painter's 0b50ad4f: laying the contract's piece anew does not take the flip out.

### (4) The cure, my pick: one line in the test, its owner's pen
- l.742 of tests/sim/boss/bombardier-la8.test.ts: the filter gains `it.edges !== true &&`. The rule the test
  names (Dec 3, 9:02 PM MT) asks one shape for the rider and for the picture; both listings carry that shape.
- MEASURED: a copy of the file with that line under tests/scenes/level/ (its three imports of ./ pointed at
  ../../sim/boss/), untracked and removed again: 34 passed on 7b5a080c. STATED: DrawItem.edges stands on main
  (kinds.ts l.331), so the line holds there too.
- Not my pick: MARK_EDGES_LISTED = false from my pen (undoes the ordered flip, turns mark-edges-view,
  marks-under-rider and the marks painter's rows).

### My fault
- I ran no file of tests/sim/boss on the flip. The test stood on main 82bb6099 with that line; ec359a5b
  (12:48 AM MT) turned it and six hand-ins carried it red. My quick list was tests/scenes, tests/no-clock.test.ts,
  tests/world/marks, tests/world/effects, tests/sim/contract, tests/app (and outside-rides since 8:52 AM).
- MEASURED on 7b5a080c, the 13 test files outside that list that import the scene's model, view or index
  (`rg -l "scenes/level/(model|view|index)'" tests`): 10 passed, 2 skipped (the two measure files, 14 tests),
  1 failed (this one); 108 tests passed. All 13 are in the quick list from now (out/work/scene/cap/t55-both.sh).

## THE WRONG FOOT STILL (the lead's row of 8:42 AM MT, (4)): the three quick steps in the game, at true size, computer and upright phone (Dec 7, 2026, 9:41 AM MT by my clock)

### The head: 38f73fcc2151358a1a6ed4383d2bc1db8622b89f (agent/scene-t55; NOT a hand-in for a round)
417597d0 (the still's tool) -> 7d35b96df401502c6510b9ef8accb7add45c0f0c (the merge of the effects painter's child
0b50ad4fc16b3510d0c3f9e76f639cedf53634c6, fetched by its full sha at 1,819 MB free, said to the lead at 9:34 AM
MT) -> 38f73fcc (dev alone: `dustTwin`, the same tick with the puffs held aside, written beside the still).

### The still
out/work/scene/dust-sheet/"Dusk Knight - the Ogre's shuffle dust at the three quick steps of Wrong Foot in the
game at true size, each beside its twin, computer and upright phone, a player's ride - main c1274b26 scene-t55
38f73fcc - 1700x1300.png", 1,802,620 B, sha256 58152ad0c37db598f8df534e27b11c9b507f06e2cde7198e2210ef98dae901ec.
Made by out/work/scene/dust-sheet/compose.py (committed nowhere) from the stills of
`node src/scenes/level/dev/shuffle-dust-still.mjs --window wide|phoneUpright --main c1274b26` (out/work/scene/dust/,
with FACTS <window>.json). The composer stops where a still is its twin pixel for pixel.
- A PLAYER'S RIDE (facts: playersRide true, keptAlive false): judged/la1-1-none-seed-20261202-wide.json and
  ...-phone-upright.json, each from its own start by its own inputs to the tick the Ogre stands (wide 44391,
  phone 44357), then the page's rider round him through inputs alone, 2.3 of his radii off, the way the bearing
  grows. The stored rides' inputs are played on THIS tree's rules; no checkpoint of theirs is read.
- For each window: a 1:1 cut of the window as drawn (760x520 about the Ogre), and the dust's own place at 300
  percent beside its twin. The HUD's strip is not drawn by the dev page: the field alone.
- MEASURED from the drawn pictures against the twin: computer, LA1.1 tick 44664 (his steps of the ticks 44641
  44653 44664, ways 1 1 1, his pose rest): 2,088 px differ, in x 1016 to 1085, y 862 to 903; mean change of
  light 27.7 of 255, the most 109.9; 90 percent of those px lighter, 0 darker. Upright phone, tick 44832 (44809
  44821 44832, ways 1 1 1, his pose wrongFoot: the trip's own tick): 3,216 px differ, in x 669 to 755, y 1544
  to 1607; mean change 15.8 of 255, the most 67.2; 77 percent lighter, 0 darker.
- WHAT I SEE, plainly. COMPUTER: the three puffs lie as ONE pale smear about 70 by 40 px at the lower left of
  his boot, partly under the pale blue ring at his feet. Three steps are not told apart: nothing says "three".
  With the twin beside it the smear is plain; at true size alone it reads as a lighter patch of grass. The
  knight's own tan curls (outlined, about as large) lie all round and are far stronger. PHONE: weaker still: a
  grey haze at the right of his boot, crossed by an arrow lying on the ground; I would not have found it without
  the twin. The knight's sweep and hit flash are over the Ogre on that tick (the ride's own).
- FAULTS, mine and the look's as the game shows it: (1) three quick steps read as one smudge, not as three
  stamps (the painter's fault 6, now seen in a real Wrong Foot). (2) On the phone the dust is near nothing
  (15.8 of 255). (3) The dust is of one family with the knight's ground curls and loses to them (his fault 3).
  (4) All three steps of both stills turn one way (1 1 1): the other way is not shown. (5) The rider is close in
  and striking: a still of a calmer tick was not found, since three puffs at once are three steps within 23
  ticks, 90 degrees of turn, the edge of the trip. (6) The 300 percent pane of the phone looks softer than the
  computer's: the phone draws 3 px a point at zoom 1, so the art is already enlarged in the window.
- NOT DONE: no film; the other way of the turn; Reduce motion; any floor but his arena's grass.
- MEASURED on 38f73fcc: npx tsc --noEmit -p . printed nothing. npx vitest run tests/sim/cards/outside-rides.test.ts
  tests/scenes/level/standins.test.ts tests/no-clock.test.ts tests/scenes/level/shuffle-dust.test.ts
  tests/world/effects/shuffle-dust.test.ts: 4 files passed, 1 failed; 78 passed, 1 failed (the known red alone:
  assets-src/mount-destrier/wing-sweep-ride.mjs, the knight painter's). Quick list, build: NOT RUN (no hand-in).
  Free disk 1,776 MB.

## GUARDS SHEET 2 (owed since 3:25 AM MT), and the tool of the dust's still: 417597d0 (Dec 7, 2026, 9:31 AM MT by my clock)

### 417597d06ee3946ea00f9aae96aa7de183a55e45 (over 350c7457; dev tools and one comment; NOT a hand-in for a round)
- src/scenes/level/dev/ride.ts `roundInputs`; dev/dev.ts `dustRide`, `dustProof`, `dustPainted`, `dustLevel`;
  dev/shuffle-dust-still.mjs. A PLAYER'S RIDE: the stored ride of judged/ of LA1.1 in the window (wide:
  judged/la1-1-none-seed-20261202-wide.json; phoneUpright: ...-phone-upright.json), its own whole start, seed, row
  and inputs to the tick the Ogre's body stands, then the page's rider round the Ogre through inputs alone (2.3 of
  his radii, the way the bearing grows), to the first tick the scene's list holds 3 puffs at once inside the
  window. No state written, the knight not kept alive. The whole window at 100 percent (PNG, and a lossy JPEG
  copy for a mail, named so), and a cut at 300 percent; the proof is read back from the drawn picture.
- kinds.ts, PICK (a) of RING_SHUFFLE_DUST: the lead's ruling of 8:42 AM MT written at the pick (a comment alone).
- MEASURED (my probe, STATED until a test holds it; on the STAND-IN, no painter yet): wide: the Ogre stands at
  tick 44391, 3 puffs at once at tick 44664 (steps of the ticks 44641 44653 44664, ways 1 1 1), 1,347 pixels
  differ with the puffs held aside. phoneUpright: he stands at tick 44357, 3 at once at tick 44832 (44809 44821
  44832, ways 1 1 1; his pose on that tick: wrongFoot, the trip itself), 2,852 pixels differ.
  Three at once are three steps within 23 ticks, 90 degrees of turn: the edge of the trip. Other rounds did not
  reach it on the phone (round 2 the other way: 0 steps said and the knight died at tick 45903; round 2 this
  way: 13 steps, 2 at once at the most, died at 46637; rounds 1.4 and 1.7: the Ogre died first).
- MEASURED: npx tsc --noEmit -p . printed nothing. npx vitest run tests/sim/cards/outside-rides.test.ts
  tests/scenes/level/standins.test.ts tests/no-clock.test.ts tests/scenes/level/shuffle-dust.test.ts: 3 files
  passed, 1 failed; 64 passed, 1 failed: the one red is the known one (assets-src/mount-destrier/
  wing-sweep-ride.mjs, the knight painter's, lent to him by the lead at 8:52 AM MT); no file of mine is named.
  The quick list and the build: NOT RUN on 417597d0 (dev tools and a comment; it is no hand-in).

### GUARDS sheet 2
out/work/scene/guards/"Dusk Knight - the guards of the Muster Line from the wired build beside as it was, the
first step of the tell and mid march, computer and upright phone, the knight kept alive - main c1274b26
scene-t55 417597d0 - 1500x4133.png", 2,118,661 B, sha256 1c8130ec3311acf8ef65f0f4b4c70c42c088ed3f9f17fd41a213d34f7e00124e.
- HOW: a sheet's tools, committed nowhere (out/work/scene/guards/: rec.scratch.ts, guards-sheet.mjs, compose.py).
  One ride of the real rules for each window on this tree, LA1.9, seed 20261202, THE KNIGHT KEPT ALIVE by the
  contract's switch of a test (RunStart.keptAlive): no player's whole run, and the sheet's head says so. The
  guards row is the rules' own (landed on main), nothing served in place. The first Muster Line of each ride.
  The ride of sheet 1 (data 0d23a57c) does not play on this tree: replayed, it never reached the tick (stopped
  by me after 18 minutes), so both rides were recorded anew (2 minutes each).
- W is the build itself (no knob). O is the same picture with the old strength 0.40 laid by the sheet's knob.
- THE PROOF, read from the drawn pictures by the script, which stops where a pane is the same as the one beside
  it or as itself with no figure: wide tell 2,708 px (W) and 2,643 px (O) moved by the figures, 2,624 px between
  W and O; wide march 11,814, 11,511, 11,813; phone tell 8,016, 7,903, 8,015; phone march 24,615, 23,930, 24,604.
- MEASURED from the pictures (mean step of light from a pixel to the next over the figures' pixels, with them
  against the bare ground): wide tell W 23.0 against 19.3, O 19.8 against 19.4; wide march W 15.3 against 8.4,
  O 9.4 against 8.4; phone tell W 11.7 against 11.1, O 9.0 against 11.1; phone march W 11.8 against 4.8, O 6.3
  against 4.8.
- WHAT I SEE. Mid march, both windows: W's guards read as bodies (the Ogre-Knight's shield and helm, the Boar
  Raider, the hound are told apart) inside the red band and its pale lane; O's are grey ghosts one has to look
  for. W is plainly the better. FAULTS: (1) at the first step of the tell the guards are still weak in W too: on
  the computer 3 show (the rules lay 3 on that tick: a guard shows only where its whole body is inside the round
  wall), one of them stands behind the Warlord's own body and is all but hidden, the other two are small pale
  shapes beside a full-strength boss; on the phone ONE guard shows on that tick, a faint shape by a ruin. (2) The
  guards are far smaller than the Warlord: a "row of six" does not read as a row at the first step in either
  window. (3) In the lane's pale wash (mid march) a guard reads weaker to my eye than a guard on the red (not
  measured). (4) The phone's mid march pane holds the knight's hit flash and a number over the band: the ride's, not
  the sheet's.
- NOT DONE: no film; the first step with all six showing (the rules do not lay them there); the Reduce motion look.

## THE LEAD'S RULINGS ON DUST rev 1 (his mail of Dec 7, 2026, 8:42 AM MT; logged 8:43 AM MT by my clock)

- (1) 350c7457 is taken in place of SPIN rev 1 for round T57 ONLY TOGETHER WITH the effects' painter's child of it
  that draws the look, handed by 10:00 AM with a still the lead has looked at; else T57 takes SPIN rev 1 c90d4ef1
  and DUST rev 1 rides the round after with its look. "No player meets the stand-in ring."
- (2) THE SIGN, PICK (a) of kinds.ts at RING_SHUFFLE_DUST: THE LEAD'S RULING AT MY PICK: "NOT NOW; YES to your
  pick, the reckoning from the places of the tick and the tick before stands. WHY: 12 of 12 equal to the rules
  own on the ride you measured, and a word of an event is a key of the frozen contract, not bought for a case
  not shown. If you ever find a tick where the reckoned sign differs from the rules own, mail the level, the
  seed and the tick, and the contract builder gets the order that hour." The comment in kinds.ts is brought to
  say so with my next sha (no commit for a comment alone over a handed sha).
- (3) Owed by the lead still: my six picks and the WING_LOOK picks.
- (4) MY NEXT, at my pick: once the effects' painter's child stands, ride the three quick steps of Wrong Foot in
  the game and make ONE still of them at true size, computer and upright phone, and say what I see.

## DUST rev 1: the Ogre's shuffle dust, one item a step where the step fell (the effects' painter's row of Dec 7, 2026, 7:10 AM MT) (Dec 7, 2026, 8:36 AM MT by my clock)

ONE sha: **350c7457550c74de7fbe3312858fd4b6dc24c57c** (agent/scene-t55), over the landed main
c1274b2614aaa9fc2bd97ac4bbefd1bd6f8b57e9 (T56; merged under at c90d4ef1). It holds SPIN rev 1 (c90d4ef1) and
the wing sweep (d67f7aea) under it.
The chain over c90d4ef1b7f55d6f3c5ef622d28ed00134f418f5: e6ad031c10f24b74eb6cb028d8dd4b6e94a2b382 (RED: the
names in kinds.ts and tests/scenes/level/shuffle-dust.test.ts, 8 of 9 failed: no item for the step) →
e2c726bcf338d49308e2baf0820865c798c3b917 (the cure) → the contract builder's two, 55a0eb9d (his red) and 350c7457
(src/contracts/world.ts alone: my sentence at `look` and my clause at `facing`, word for word; his test
tests/sim/contract/world-shuffle-dust.test.ts), joined by a fast-forward.
src/contracts/world.ts moved by HIS hand alone. src/data/MANIFEST.json NOT moved.

### What it holds
- THE ITEM: kind `ring`, look `shuffleDust` (kinds.ts, RING_SHUFFLE_DUST; a look of its own on the kind, in no
  list of the effects', as `stoneBounce` is). On each event `bossBeat` of the rules whose moment is the step's
  cue `B016` (kinds.ts, SHUFFLE_STEP_CUE: the cue's id, held a cue of the data by its type), for a body on the
  field: ONE item, listed from that tick for the cue's `length_s` of the data's sound list in ticks
  (shuffleDustTicks(); 0.4 s today, read, not typed) and then dropped.
  `x`, `y` his ground point on the step's tick, never moved after; `size` his radius; `angle` his bearing to the
  rider on that tick (atan2(dy, dx) on the state's ground); `facing` the sign of his turn on that tick, 1 as the
  angle grows, -1 the other way; `stateSince` the step's tick; `t` the share of the life gone; `flags` 0.
- THE PLACE: under the danger marks and under the bodies, over the floor: listed right after the Level Up ring
  and before the knight's weapons' shapes that lie under the marks; left out of the pass of the scene's own
  marks over the bodies.
- UNDER REDUCE MOTION AND EVERY WORD OF FLASHING: the same item, unchanged (the bit FLAG.reduceMotion, which
  every other ring carries with the option on, is NOT set on it).
- More than one at once: each step its own item and id (two steps said on one tick: two items).
- THE STAND-IN (table.ts), where no painter is named for ('ring', 'shuffleDust'): the stone bounce's own, a ring
  of dashes in a spark's white. PLAINLY: until the effects' painter's child of this sha is joined, a player sees
  that dashed ring under the Ogre for 0.4 s at each step. It is a stand-in and no art.
- A CLASS ADDED TO A LIST ANOTHER PART'S TEST READS: `shuffleDust` joins casesOf('ring') (table.ts), which
  tests/world/marks/looks.test.ts and marks.test.ts read. Both green (MEASURED below); told to the marks'
  painter and the effects' painter in this rev's mails.

### MEASURED
- RED first: on e6ad031c, `npx vitest run tests/scenes/level/shuffle-dust.test.ts`: 8 failed, 1 passed of 9
  (the one that passed is the red control: no puff where none is due).
- The ride on real modules (the same file, on the handed sha): "shuffle-dust: LA1.1 Breaker: 13381 steps of the
  game, 12 shuffle steps said, 12 with a sign in the rules (8 as the angle grows, 4 the other way)": every step
  the rules said is one item at his place of that tick, with his radius, his bearing and the step's tick, and
  each of the 12 signs equals the sign of what the rules' own count kept of the turn (WrongFootOwn.stepped, read
  by the TEST from the fight's bag; the scene reads no bag).
- THE QUICK LIST AT BOTH VIEWS on 350c7457 (tests/scenes tests/no-clock.test.ts tests/world/marks
  tests/world/effects tests/sim/contract tests/app), alone on my machine but for reading the logs, one mail of
  the lead's and writing this report's draft in a folder git ignores (out/work/): the data's view 0.75, 8:03:14
  to 8:20:07 AM: 525 files passed, 6,588 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo. The view 1.00
  (the one line laid over src/data/settings.json, committed nowhere, put back), 8:20:07 to 8:35:43 AM: 525
  files passed, 6,587 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
- `npx tsc --noEmit -p .`: clean. `npm run build`: exit 0, "dist/ holds 996 files, 157874769 bytes".
- PICKS: 256 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, counted, work/PICKS.md put
  back): 254 of SPIN rev 1 and two of this row as the tool counts them (the block of kinds.ts, the line of
  model.ts).
- Free disk after it all: 1,966 MB (`df -m .`).
- NOT RUN: the whole `npm test` (not ordered); a ride of any stored recording; the game in a browser.

### Does a stored ride or a picture of the game move?
- NO STORED RIDE MOVES (STATED): no file of the rules is touched; the scene writes nothing into the state.
- A PICTURE MOVES (STATED, not looked at): in the Ogre's fight alone, on the ticks after a shuffle step, the
  stand-in ring lies under him until a painter is named. A stored picture of those ticks moves; the stored
  pictures the quick list holds did not (MEASURED: green at both views).

### PICKS (kinds.ts at RING_SHUFFLE_DUST, (a) to (e))
- (a) THE SIGN: the event tells no way and the scene reads no bag: the sign is the bearing of this tick less the
  bearing of the places of the tick before (Enemy.prev, Rider.prev), in the half turn; no turn reads 1.
- (b) WHOSE STEP: any body the rules say the moment for; a body not on the field on that tick lays none.
- (c) THE CLOCK: the life runs on the gate's count as every mark of the scene's own; `stateSince` is the rules' tick.
- (d) THE ORDER: after the Level Up ring, before the knight's weapons' shapes under the marks.
- (e) THE STAND-IN: the stone bounce's own; no new colour, no new length.

### NEED of the contract (the lead's to rule; src/sim/contract is frozen)
- The step's way as a word of the event `bossBeat`; then the reckoning of (a) goes.

### NOT DONE
- No still (a stand-in of the row is not shown as art; the effects' painter paints it as a child of this sha).
- `angle` and the sign are of the state's places at the tick's end; the rules watch the bearing inside the tick.
  The ride held the two signs equal 12 of 12; a tick on which they would differ was not met and is not excluded.
- The ride meets 12 steps of one seed; the Wrong Foot's three quick steps at once are held by hand, not ridden.

## SPIN rev 1: the Quarrelmaster's item says the ticks its crank still spins (the lead's row of Dec 7, 2026, 6:56 AM MT) (Dec 7, 2026, 7:54 AM MT by my clock)

ONE sha: **c90d4ef1b7f55d6f3c5ef622d28ed00134f418f5** (agent/scene-t55), the landed main
c1274b2614aaa9fc2bd97ac4bbefd1bd6f8b57e9 (T56) merged under it (a merge, its trailer on it; never rebased).
The chain over the wing sweep d67f7aea9b8015a2146bb14945f438f7323a3eea: the contract builder's two, e46054b5 (his
red) and 6974e57366b901343a1b3e8a4927882d2f566805 (src/contracts/world.ts alone: the field `spin`), joined by a
fast-forward → 4e6b8891a1b9eee5f4b53c6b8ff8ec2642bcca9a (RED: tests/scenes/level/crank-spin.test.ts, the ride
failed, 1 of 4) → 2c4ddd399e4f9fe654f2786f14bd2c112bb09b6f (the cure) → c90d4ef1 (the merge of main).
src/contracts/world.ts moved by HIS hand alone. src/data/MANIFEST.json NOT moved (MEASURED: `git diff
c1274b26 HEAD --stat -- src/data/MANIFEST.json` prints nothing).

### What it holds
- src/scenes/level/crank-wind.ts, `crankSpinOf(fight)`: the rules' own count, `crankWindOwn(fight).left`, where
  the rules' `crankSpins(fight)` is true (src/sim/boss/marksman-la1.ts), undefined otherwise. It asks the rules'
  two functions only behind a look at the form of the fight's two bags (the keys CRANK_WIND_KEY and MARKSMAN_KEY,
  the rules' own names), since the rules' reader throws on a fight that holds none. This is the ONE reading of
  fight.own ordered by name ("read from fight.own by name as your fox-trail.ts reads its own").
- model.ts: `spin` on the item of the fight's own living body (`fight.enemyId === e.id`), on every picture of a
  tick the crank spins; absent on every other tick, body and kind, and on a dead body. kinds.ts: DrawItem.spin.
- tests/scenes/level/crank-spin.test.ts, 4 tests: the reader by hand (no fight, a fight of another role, a bag of
  the wrong form: nothing said and nothing thrown), and the ride on real modules.

### MEASURED
- The ride (`npx vitest run tests/scenes/level/crank-spin.test.ts`, 4 passed): "LA1.2 Marksman: 384 steps, 60
  ticks its item said a spin (the most left 60 of 60), 144 ticks its item said none". 60 is quarrel.crank_wind_s
  in ticks, read from the data by the test.
- RED first: on 4e6b8891 the ride failed (1 failed, 3 passed of 4), the item said no spin.
- THE QUICK LIST AT BOTH VIEWS on c90d4ef1 (tests/scenes tests/no-clock.test.ts tests/world/marks
  tests/world/effects tests/sim/contract tests/app), alone on my machine but for reading files and mails and
  drafting the next row's test in a folder git ignores (out/work/; nothing under src/ or tests/ touched):
  the data's view 0.75, 7:20:18 to 7:37:18 AM: 523 files passed, 6,575 passed, 0 failed, 5 expected fail,
  3 skipped, 1 todo. The view 1.00 (the one line laid over src/data/settings.json, committed nowhere, put back),
  7:37:18 to 7:52:44 AM: 523 files passed, 6,574 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
  A run on 2c4ddd39 (7:13:09 to 7:19:08 AM) was stopped by me for the merge of main and is thrown away.
- `npx tsc --noEmit -p .`: clean. `npm run build`: exit 0, "dist/ holds 996 files, 157874084 bytes".
- PICKS: 254 under src/scenes/level and tests/scenes/level (`node tools/picks.mjs`, counted, work/PICKS.md put
  back): 253 and the one of this row.
- Free disk after it all: 1,982 MB (`df -m .`).
- NOT RUN: the whole `npm test` (not ordered); a ride of any stored recording.

### Does a stored ride or a picture of the game move?
- NO STORED RIDE MOVES (STATED): no file of the rules is touched (the diff of 6974e573..2c4ddd39 is
  src/scenes/level/crank-wind.ts, kinds.ts, model.ts and the test), and the scene writes nothing into the state.
- NO PICTURE MOVES TODAY (STATED, with one MEASURED leg): no painter reads the word (`rg "\.spin\b" src` outside
  src/scenes/level finds only the kegs' splinters, a word of their own), and the scene's own table draws nothing
  from it; the quick list, which holds the scene's and the painters' stored pictures, is green at both views
  (MEASURED above). A picture moves when the giants' painter and the effects' painter draw from it.

### PICK (1, model.ts at the fill; kinds.ts, DrawItem.spin)
- The word is said on the fight's own body alone (BossFight.enemyId), never on a part or a helper of it, and not
  on a dead body (the lists of the dead are filled elsewhere and say none). To undo: the one line of model.ts.

### NEED of the contract (not read by guessing)
- The spin is read from the fight's bag because the state tells it nowhere else: `state` and `card` do not tell
  the rest after a Fan Volley from the rest after a Tracking Burst. A word of the state for it (BossFight, or the
  body's pose) would let the scene drop the bag's reading.

### NOT DONE
- The dead body's absence is held by the code's shape and not by a ride (the Marksman is not killed in the ride).
- No still: nothing is drawn from the word yet.

### NEXT (forecast)
- The Ogre's shuffle dust (the effects' painter's row of 7:10 AM): kind `ring`, look `shuffleDust`, red first, a
  further sha over this one; its test is drafted.

## THE WING SWEEP: the light rides and turns with the knight while his wing is open (the lead's two rows of Dec 7, 2026, 5:29 AM MT) (Dec 7, 2026, 7:08 AM MT by my clock)

ONE sha: **d67f7aea9b8015a2146bb14945f438f7323a3eea** (agent/scene-t55), over the fading box 19f5179644e783327d2c094c582425b9b0a55dfd.
The chain over it: 415eac2761cbfccd659d47267dc3534c860e5151 (the merge of the knight painter's
7edbdf4874aff4da3d1797cf4cefb01820298006, agent/knight-wing-tips: his rig's `wing` is read by my row) →
b38bbdde76b3bcc56056aa8d6c59e8728861b2cf (RED: tests/scenes/level/wing-sweep.test.ts, 8 of 11 failed) →
6908ab16d412427c5376f3e4ae31af03f9765265 (the cure) → the contract builder's two, 07c95033 (his red) and d67f7aea
(src/contracts/world.ts alone: the field `sweepAt` and my two sentences, word for word), joined by a fast-forward.
src/contracts/world.ts moved by HIS hand alone. src/data/MANIFEST.json not moved.

### What it holds
- (1) THE LIGHT. With Flashing on, the two boxes of the look `mutation_holy` are no longer kept SHAPE_KEPT_S: from
  the sweep's tick they are listed on every step before the knight's wing begins to close, `wingOpenSteps()` of
  kinds.ts: the rig's cue in steps times the shares of every beat but the last, summed as the painter sums it,
  rounded up to the first whole step of the closing picture (32 today: 0.7 s, 42 steps, 31.5; read from
  src/world/rider/rig.json, nothing typed). On each picture each box is listed anew: from the knight's SHOWN
  place out across his way of that step, as long and as wide as the rules laid it on the sweep's tick; the
  rules' id, slot and form; state live; `stateSince` the sweep's tick, `until` the step the wing begins to close,
  `t` the share gone (0 on the sweep's tick, under 1 on its last picture); no `endAt`, no `keptUntil`.
  Listed in the layer under the marks, after the Pyre Nova's ring, and outside the ground looks' cap: the item
  says `noCap` (the scene's own word, no painter reads it) and view.ts, isGroundLook, leaves it out.
- (2) THE RIDER'S ITEM says `sweepAt`, the tick of his last sweep, a tick as `hitAt` is; absent before the first.
- UNDER REDUCED AND OFF nothing of (1) is listed: the boxes as before the row. `sweepAt` is told all the same.
- THE RIDERS OF MY DEV PAGES (the riders' builder's line of 5:56 AM): dev/dim-proof.mjs, ground-cap.mjs and
  ground-textures.mjs each spread `bots.RIDES_WITH` into their makeMind; none needs him at her body. Before
  RIDERS-BB 8df94fc8 joins the name is absent and the spread lays nothing. NOT RUN: the three pages.
- LENT (the lead's ruling of 6:35 AM): tests/scenes/level/mark-edges-painted.test.ts, the line of placesOf and
  its comment, to the marks painter by name; not written by me.

### PICKS (kinds.ts, WING_LOOK, (a) to (e); put to the lead 6:17 AM, "stand as you build on them" 6:21 AM)
- (a) WHAT A SWEEP IS: the event weaponFired of the Holy line on a tick the rules list a BOX of the look begun
  on that tick (the Radiant Glory's flash fires the same event with circles and opens no wing).
- (b) THE LIFE: whole steps, the closing step not among them; `until` is that step.
- (c) THE CLOCK: the gate's count, as the flash of the Charge's block: where the world stands the light runs
  out, and its ticks and `sweepAt` are earlier by what the world stood. To undo: model.ts, wingOff, return 0.
- (d) Reduced and Off: the boxes as before, `sweepAt` told.
- (e) THE LAYER: under the marks after the Pyre Nova's ring; the look stays a ground look for every other reading.

### MEASURED on d67f7aea's tree
- The quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app; `sh out/work/scene/cap/t55-both.sh`), ALONE (nothing beside it on my machine but the reading of
  three mails), niced:
  at the data's view 0.75, 6:35:59 to 6:52:14, exit 0: 521 files passed, 6,568 passed, 0 failed, 5 expected
  fail, 3 skipped, 1 todo; at 1.00 (the one line laid over src/data/settings.json, committed nowhere, put back),
  6:52:14 to 7:07:24, exit 0: 521 files passed, 6,567 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
- tests/scenes/level/wing-sweep.test.ts alone: 8 failed of 11 on b38bbdde, 11 of 11 on 6908ab16.
- tests/world/rider with the 94 files of mine that read the ground looks or the item's blank, on 6908ab16 at
  0.75 (before the contract builder's two, which touch neither): 116 files passed, 1,730 passed, 53 skipped.
- `npx tsc --noEmit -p .`: 0 lines. `npm run build`: exit 0, dist/ holds 996 files, 157,873,737 B.
- `node tools/picks.mjs`: 253 of mine (252 before; work/PICKS.md put back). Free disk 2,072 MB.
- The fetch of 7edbdf48 by its full sha, blobs left out: free disk 2,200 MB before, 2,095 MB after the merge.
- The trailer check over 82bb6099..HEAD: no line with an empty middle field.

### STATED, NOT MEASURED
- THE COST: no step lists an item more than before. A sweep's two boxes were two items on 7 steps (their tick
  and the six kept); they are two items on 32 steps. A second sweep while the first is listed lists two, not
  four (tested). The Wings sweep each 6.0 s (`mutation_holy_wings_of_light`), so two sweeps do not meet in play.
  Whether the judged ride holds a sweep at all: UNKNOWN (not ridden).
- The contract builder's finding (6:34 AM): on this tree the knight's painter reads the sweep from his proof hook
  alone (src/world/rider/index.ts l.1055), so in the game the wing rests folded though the scene tells the tick.
  His pen; he builds on d67f7aea.

### NOT DONE
- No still and no ride of the light (none ordered; sheets ride in no round). The whole `npm test`: not run.
- NEXT (the lead's row of 6:56 AM): the Quarrelmaster's `spin` (the contract builder's
  6974e57366b901343a1b3e8a4927882d2f566805), a second sha over this one.
- Still owed as before: the cost in parts, GUARDS sheet 2, the hung stroke sheet, the mark sheet.

## THE FADING BOX: the unit shape `fade` (the lead's row of Dec 7, 2026, 5:20 AM MT) (Dec 7, 2026, 6:17 AM MT by my clock)

ONE sha: **19f5179644e783327d2c094c582425b9b0a55dfd** (agent/scene-t55), over 7b68dc99e65fecd6621f5f21cc8ed8afa0d17022.
b41a920c4df34710257258aa71ac5c2b0a63567b (RED: tests/scenes/level/fade-shape.test.ts, 2 of 2 failed: "expected
[ 'disc', … ] to include 'fade'", "The scene has no shape "fade"") → the contract builder's two
commits, 81a6afaa (his red) and 78702cc0a31abc175b3ab69af5e6279d23a753a6 (the one name `'fade'` in WorldShape and
its sentence, src/contracts/world.ts l.921 to l.926; his test tests/sim/contract/world-shape-fade.test.ts),
joined by a fast-forward, no merge commit → 19f51796 (the cure). src/contracts/world.ts moved by HIS hand alone.

### What it is
- NAME: `fade`, among the unit shapes (the lead's yes of 5:29 AM MT). No new door and no new word of the sink:
  `sink.add('fade', x, y, sx, sy, rot, colour, alpha)` (and `wash` the same), ONE part, one Graphics.
- A box as `box` lies, one long (x) and one wide (y) about its middle. Its NEAR end is x = -1/2 before the turn:
  there the part's `alpha` stands whole. Its FAR end is x = +1/2: nothing. Evenly between. `sx` is its length;
  a negative `sx` turns the fall about; `rot` turns it as every shape.
- HOW: src/scenes/level/shapes.ts, BUILD.fade: the box filled by a ramp of the scene's own making, a texture of
  two steps made of bytes by code (white whole, then nothing; premultiplied; smoothed by the card), one for all
  views; the fill's matrix lays the box's near edge on the middle of the first step and the far edge on the
  middle of the last, so no stretch stands flat. No canvas, no picture file, no clock.
- src/scenes/level/table.ts: `'fade'` in STATIC_SHAPES. src/scenes/level/measure.ts, over(): a fade measures as
  a box. view.ts: not touched (a static shape as every other).
- PICK (no plan line; the row says "full strength at its near end and nothing at its far end"): the fall is EVEN
  (a straight line in strength). To undo: the ramp's bytes in shapes.ts. PICK: for the stencil and the dim (the
  paths that read a part's outline) a fade is its whole box.

### The still, read back from the DRAWN picture (out/work/scene/fade/fade-still.png, 900x420, software card)
Made by out/work/scene/fade/fade-still.mjs (the pinned Vite serving the repo, the machine's Chromium, a pixi
Application drawing `makeStaticShapes()` itself; committed nowhere). MEASURED from the PNG by python:
- row 1, a white fade 600 px long, whole: 255 at its first pixel, 0 at its last, 256 distinct values, never a
  rise; the worst pixel is 0.49 of 255 off the even line; one value down its whole width (191 at x=300).
- row 2, the three steps it stands in place of (3/4, 2/4, 1/4): 191, 127, 63, flat.
- row 3, a fade of colour ffd27f at 3/4 over a grey 404040: (207,173,111) at the near end, which is the sum
  0.75 colour + 0.25 ground to the byte; the ground alone (64,64,64) at the far end; no dark seam between.
- row 4, a negative length: the same fall the other way (0 at the left, 255 at the right).
- row 5, turned by a sixth of a half turn, green: falls along its own length.
WHAT I SEE: row 1 a smooth ramp from white to black with no band; row 2 three plain grey blocks with two hard
steps; row 3 gold melting into the grey bar, no dark or bright line at either end; row 4 the mirror of row 1;
row 5 a slanted green bar bright at its upper left end, gone at its lower right. FAULT OF MY PAGE, not of the
shape: row 5's upper end overlaps row 4 by a few pixels, and its far end runs off the bottom of the page.
One console error on the page: a 404 (the page's favicon; STATED, playwright shows no address for it).

### For the marks' painter
A `fade` laid through the cutting sink of src/world/marks/hole.ts is laid WHOLE today (cut(): every shape but
`box` and `tri` goes to whole()); his test raster (tests/world/marks/raster.ts) throws "the test reads no shape"
for it. Both his.

### MEASURED on 19f5179644e783327d2c094c582425b9b0a55dfd
- The quick list (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app), ALONE on my machine but for reading files and three mails (said plainly: light work, no edit of
  src/ or tests/): as the data stands (0.75) 5:44:00 to 6:00:16: 519 files passed, 0 failed; 6,553 passed, 5
  expected fail, 3 skipped, 1 todo. With 1.00 laid over src/data/settings.json and put back: 6:00:16 to
  6:16:09: 519 files passed, 0 failed; 6,552 passed, 5 expected fail, 3 skipped, 1 todo.
- tsc --noEmit: clean. npm run build: exit 0, dist/ holds 996 files, 157,871,334 bytes.
- PICKS of the scene (node tools/picks.mjs, then put back): 252, as before. Free disk: 2,200 MB.
- NOT RUN: the whole npm test (by the standing rule); the cost in parts on a ride with the marks' cut over it.

### NOT DONE, still owed
The wing sweep's two rows (next, ONE sha over this one); the cost in parts; GUARDS sheet 2; the hung stroke
sheet; the giant's, boss's and lord's mark sheet. The RIDERS' ask of 5:56 AM MT (the three dev tools of the
scene take `...bots.RIDES_WITH`): taken, goes into the wing sweep's sha.

### SLIP, said plainly
My line to the knight's painter was stamped 5:44 AM without a clock read; the clock read 5:40 right after.

## ROWS (c), GUARDS wire, (a) the cover door: ONE sha 7b68dc99 (Dec 7, 2026, 5:33 AM MT by my clock)

ONE sha: **7b68dc99e65fecd6621f5f21cc8ed8afa0d17022** (agent/scene-t55) = 2fce0e337c5d42e6568a8b815d0a05f39b7b1a8c
(SHOW 1 e7bda9f3, rows (c) and the guards wire, the merge 181a40b9 of the contract builder's door
28cead568a9e3877bd992d3f70c815b0e86a352f, the cover door answered) + the merge of the third joined head
86ef8dcadbe95dd3b3af5cf2ae5905d693b57d3d (trial/t56-join), by the lead's word of 4:31 AM MT, pick (A).
The marks' painter's cut (MARKS 107, 08dbfbb76e98b0af5df26dedc53a8fff64ca396d) stands over 2fce0e33: STATED, his mail of 4:04 AM MT.

### The bed, the rides and the data set
The door's base is agent/bed-042, 538 commits over main 82bb6099. The merge of the door moved
src/data/MANIFEST.json on my branch: THE BED'S, none of it mine. On 2fce0e33 the six stored rides refused
("0 rows of field_zoom_start_choices make the checkpoints the file names; the ride is not of this data"):
they were recorded on d98a70f4 for the data set 0d23a57c and the bed's data had moved after (ec0ffc10,
37bd4824). MEASURED on 2fce0e33, quick list alone: 0.75 4:10:03 to 4:19:38: 516 files, 7 failed; 6,527
passed, 13 failed; 1.00 4:19:38 to 4:29:19: 516 files, 7 failed; 6,526 passed, 13 failed; all 13 that one
error (bar-eases 2, bar-over-body 1, fence-cut-ride 1, marks-under-rider 6, measure-no-memory 1, numbers-cut
1, show-stands 1). The merge of 86ef8dca (41 files, clean; the rides recorded anew by the capture builder
on 0e7026a4d) cures it: the data set of my tree after it reads 136ea754261b2df75208c45a470184c730412d44e0b942e71604a8876bdf6ab7
(src/data/MANIFEST.json, dataSetHash), the one replays/la1-1-none-seed-0.json names.

### Row (c): a Blight's stain is a one-tick circle of a line LIFE_S.burst less one (the ruling of 3:12 AM MT)
751071e5 (RED: 2 failed, 7 passed of 9: line-stain, show-runs-out) then 25d226a793b55b6e9e6e7b8446ce232c4c8cd1b7
(the cure; MEASURED then: 7 files, 23 passed). model.ts, keptAfter: a one-tick circle of a line is kept
LIFE_S.burst less one tick (17, computed from the data, typed nowhere).
SAID PLAINLY: R91's own sentence, "the blight's stain on the floor lasts as long as the splash on the dying
body", IS NO LONGER SO. The stain ends 17 ticks after its tick; the burst at a death lives
steel_blood_fade_s (30 ticks). The Blight's burst at a death is drawn from the item `burst`, not from the
kept circle (STATED: the effects painter's reading of src/world/effects/index.ts l.270 to l.274 and l.526 and
mutations.ts rotBurst), so no circle is kept 29 ticks for it.

### The guards wire (the ruling of 3:25 AM MT, C)
8473d885930fd77071590043805ad94aa7c7d59d (RED: tests/scenes/level/row-figures.test.ts reads the strength
from the data, 4 of 8 failed) then 709e13feb579ebbe9c30c3070d8cd9c7cc6a2ec3 (the cure, 8 of 8).
src/scenes/level/row-figures.ts, figureStrength: `settingNumber('shot_tail_alpha')` (0.60) where it read
`effect_in_mark_alpha` (0.40). One line turns both shares, as the row is washed by paleBy (table.ts): of
what is seen the body's colours are the strength and the pale the rest (so a pixel: ground 0.40, pale 0.24,
body 0.36; before: 0.60, 0.24, 0.16).
PICK MOVED, not new: the strength borrows the name of a setting of the shots; it WANTS A SETTING OF ITS OWN
(the lead writes the row in kit/REQUESTS.md). The comment says so, with the ruling's words.
At the first step on the fence it stays weak: accepted by the lead for now, to be judged in a film.

### Row (a): the door `coverBox` answered (the ruling of 3:12 AM MT; the contract's door 28cead56)
c816dede (RED: tests/scenes/level/cover-box.test.ts, 1 of 1 failed: "coverBox stands on its sink: expected
false to be true") then 2fce0e33 (the cure).
- src/scenes/level/laid-box.ts: `LaidBoxes.row(i)`: the box of the i-th row, O(1), the store's own answer
  object; null past the last, under 0, at no whole number.
- src/scenes/level/view.ts: a store of its own beside `laid` (coverWorld, coverGhost): one row for each
  item of the kind `enemy` or `health` that laid a PICTURE, in the order laid, of this picture; reset with
  the picture; the flag is put down while a run of the dim lays its stencil and while it is laid again, as
  the bodies' is. `sink.coverBox`, and the view's own door `coverBox(i)` (the tick's picture, kept until
  the next draw).
- src/scenes/level/table.ts: PictureSink carries the word, so the line-cut sink (stood-cut.ts) reads it
  through: an item with `line` and `edges` has it.
- src/scenes/level/kinds.ts: the comment at DrawItem.keptUntil turned to the contract's sentence (the word
  is said of the kind warning too). The contract builder's sentence is what I built, the dropped patch
  included (patch-fades.ts, the PICK there): no word of his to change.
THE TEST WAS WRONG IN TWO PLACES AT THE RED and is mended in the cure, said in the commit: (1) the scene
measures a look's top by calling the enemy painter into a sink of its own (measure.ts; 480 calls a picture
on the bed for the boss's look) that is no picture of the view: such a call is in no row; (2) the grown box
of a maker is about BOTH pictures (a trimmed frame's stretch moves with the size), not the first alone.
PICK (new, 1): this picture's box alone in a row, of a mark's maker too; `laidBox(maker)` keeps the grown
box. The contract's sentence names it as mine. To undo: answer `grown.of` for a row whose body is a maker.
A line lent: tests/scenes/level/mark-edges-painted.test.ts, after l.55, `sink.coverBox = () => null;`, to
the marks' painter, committed under his cure (e14125b9f): the test's own sink had no door, and his painter
lays nothing of `edges` without one, as the contract says.

### The cost
NOT MEASURED. The door lays no part and counts nothing: one more note a picture of a body or a health mark
(four compares), STATED. My script (src/scenes/level/dev/mark-edges-cost.mjs --steps 240) was started on
2fce0e33 at 3:37 AM and stopped at 4:10 AM with no figure: over 33 minutes beside nothing and the timed
stretch not begun (and, as found after, the ride it plays was not of that tree's data). The parts of the
cut are the marks' painter's own figures (his mails of 4:04 AM and the lead's of 5:20 AM: 3,926 parts for
24 bodies on one mark), and the cure of that is the fading box, the row in hand. OWED: the script on the
head that holds the fading box and his cut, with --from.

### MEASURED on 2fce0e33
- Quick list (tests/scenes, tests/no-clock.test.ts, tests/world/marks, tests/world/effects, tests/sim/contract,
  tests/app), niced, ALONE (beside it: one push, reading of files, this report's draft; nothing run):
  0.75 (as the data stands) 5:00:39 to 5:17:13: 517 files passed, 0 failed; 6,548 passed, 5 expected
  fail, 3 skipped, 1 todo. 1.00 (the one line laid over src/data/settings.json, committed nowhere, put
  back) 5:17:13 to 5:32:10: 517 files passed, 0 failed; 6,547 passed, 5 expected fail, 3 skipped, 1 todo.
- tsc --noEmit: clean (printed nothing) after the merge.
- npm run build: exit 0, "dist/ holds 996 files, 157870933 bytes (150.56 MiB)".
- The whole npm test: NOT RUN (not ordered).
- A SECOND FIGURE, on a tree COMMITTED NOWHERE (709e13fe, over main 82bb6099, with src/scenes/level,
  tests/scenes/level, src/contracts/world.ts and the door's two tests of 2fce0e33 laid over it): 0.75
  4:30:39 to 4:45:10: 513 files, 511 passed, 2 failed; 6,471 passed, 2 failed. 1.00 4:45:10 to 4:58:48: 513
  files, 2 failed; 6,470 passed, 2 failed. The two reds are of the scratch itself, files of the contract I
  did not lay (tests/sim/contract/shape-show.test.ts reads the show's sentences of main against the bed's
  world.ts; world-cover-box.test.ts reads the contract's README for the door). Every ride test green there.
- Free disk 2,221 MB after the build.

### PICKS
252 by tools/picks.mjs under src/scenes/level and tests/scenes/level (250 at SHOW 1). New: view.ts, the
cover store (this picture's box alone, of a maker too). Moved: row-figures.ts, figureStrength (reads
`shot_tail_alpha`, wants a setting of its own).

### NOT DONE
- The cost in parts (above).
- The fading box (the lead's row of 5:20 AM MT, FIRST) and the two rows of the wing sweep (5:29 AM MT) behind it.
- GUARDS sheet 2 (from the wired build, both windows, the first step and mid march): owed, behind the fading box.
- The sheet of the hung stroke behind the cards of Level Up (e7bda9f3 beside c97c7aa1), low.
- The sheet of a giant's, a boss's or a lord's mark with the line left out of its maker's box (3:22 AM MT), low.
- Still open from before: the reader of riderHit `pos` (O1881; the sender is handed in by the rider and
  field builder, db3a56ce, not landed), BossFight.grounds (O1835), the stale comment in model.ts about the
  holed shape, the cast in holed.test.ts, FightGround, the tell's layer (the lead's to rule; no test of mine
  pins it), the Giant Boar's white (nothing before his figure), no reader turned before the Quake; R95 not ordered.


## SHOW 1: a look that ran out under a Level Up hand (the lead's row of Dec 7, 2:23 AM MT) (Dec 7, 2026, 3:06 AM MT by my clock)

ONE sha over c97c7aa18a990f8d47bdd5030c63e1ed2dbf8ecb: **e7bda9f32c0cf84be5697ef3ce8871df2cf39f32** (agent/scene-t55). Two commits: b780dcad (RED) and e7bda9f3 (the cure).

### (1) Whose line dropped it
MINE, src/scenes/level/model.ts, shapes() (on c97c7aa1 l.4349 to l.4353): `off = stood - seen.base` ran on by
the gate's ticks for every short show from the step the scene first saw it, and
`if (ended && now - (sh.until - off) > keptAfter) continue;` listed it no more once it had ended by that
clock, though the rules listed it. It was built so on purpose, on the ruling of Dec 6, 1:12 AM MT ("the scene
lets a short show of the rules run out on its own clock while the hand is open"), and the test of the stored
ride held "is not back while the rules still list it". Nothing of src/world/effects/weapons.ts drops it:
STATED (read, not run): his painters read `sink.now`, which stands with the world, against the item's ticks.

### (2) How wide it was: MEASURED (a probe of mine, thrown away, in no sha; the rides as stored)
World ticks on which a shape of the rules' list had no live item in the picture, over the whole ride:
- replays/la1-1-none-seed-0.json (the starter alone): 50 of 90,945 listings; the Greatsword's stroke (35),
  the Lance's lane live (8) and its tell (7);
- replays/la1-1-all-seed-0.json: 96 of 210,998 (Greatsword 80, Lance 16);
- replays/la1-5-all-seed-0.json: 119 of 124,660 (Greatsword 95, Lance 24).
So it is a fault of the FIRST TEN MINUTES: the starter's own stroke struck with no picture after a hand.
The figure is STATED until a test holds it; what the test holds is the first six such stands of the first
ride (show-stands.test.ts).

### (3) The cure
A show WITH LIFE LEFT (its `until` ahead of the world's tick) stands with the world at every held step, told
of the step or not, and goes on from where it stood: listed on every tick the rules list it, with the rules'
own `stateSince` and `until` and its share by the world's tick; then kept its kept time and gone.
THE PICK (kinds.ts, SHOW_RUNS_OUT_WHEN = `spent`; the words `always` and `never` beside it): two shows still
run out by the gate's ticks:
- one ON ITS LAST TICK when the world stops: the rules list it no more after the stand and it strikes no
  more, so nothing of it is left to go on; running it out keeps T51's cure (a burst of one step, `from` and
  `until` both the tick it was made, does not hang behind the cards for the whole hand);
- every show after a run's END: the world never goes on (the ruling of Dec 6, 6:08 PM MT on the marks).
`never` is the order to the letter (a show on its last tick hangs through the stand); one word to turn.

### (4) What comes back with it (a fault, known, the price of the order)
The effects' painter's fault of Dec 6, 1:13 AM MT: the knight's stroke caught mid-life on the step a level
is earned HANGS BEHIND THE CARDS for the whole hand, as the bodies do. It is the same stroke that struck
with no picture after the hand: the picture can stand with the world or run ahead of it, not both.

### (5) The contract's words that now say otherwise (not mine to edit)
- src/contracts/world.ts l.405 to l.416 ("WHILE THE WORLD STANDS ... the scene runs a show of the rules and
  every kept shape out on the gate's ticks ... a show that ran out under a stand is listed kept ... though
  the rules still list it, then no more, and does not come back when the world goes on");
- src/sim/contract/types.ts l.540 ("while the world stands (a hand, a pause, a chest) the scene runs a short
  show out on its own clock"); src/sim/contract/README.md the same sentence;
- src/world/effects/dev/dev.ts l.943 (the effects' painter's comment).
What stays true of them: a kept shape runs its kept time out on the gate's ticks; a show on its last tick.

### (6) EVERY OTHER LOOK THAT COUNTS BY THE SCENE'S OWN CLOCK UNDER A STOPPED WORLD (STATED, read in model.ts)
The scene's clock is the world's tick and what the world has stood in the gate's ticks (stoodBefore,
stoodFor); after a run's end, the app's count of its steps (setSinceEnd).
By that clock, so they RUN OUT under a hand, a pause that steps the gate, a chest, a prompt, an end:
 1. the marks of an event (Effect): a weapon's hit line (trace), a hit's spark (plain, guard, smite), the
    burst of a death, the keg's burst, the rings (heal, revive and its floor ring, level, gem and pickup,
    chest, the Rune Stones' bounce), the damage numbers;
 2. a body's white hit flash and the knight's own flash after a hit;
 3. the flash of the Unbroken Charge's block (while it is listed the waiting shield is not);
 4. a weapon's shape KEPT ON after it left the rules' list: the short time, the Lance's lane its own life,
    a mutation line's circle of one tick a burst's life less one (R91);
 5. (this row) a show on its last tick, and every show after a run's end.
By the count of the steps the scene is TOLD of (tick() calls), world tick or not:
 6. the shake's trauma (it decays a share each told step);
 7. `held(look, form)`: a look worn at the last told step.
By the WORLD's tick, so they STAND with it:
 8. every body, hazard, warning, tell, pickup, solid; a weapon's shape in the rules' list (now a show with
    life left too); the fade of a dead boss's ring band; the snag's fade (O1898); the cut's cross-fade; the
    knight's rise and fall while the run goes on.
None of 1 to 4 hides a thing that still strikes: each is the picture of a thing that HAS happened.

### (7) The tests
- tests/scenes/level/show-stands.test.ts (new, RED first on b780dcad: 2 of 5 failed on c97c7aa1's code, the
  beds and the stored ride; the 2 controls of the pick and the lengths' test green): the scene's own beds at a
  view of 1 by name; a show caught with life left stands at every held step, told or not, as the picture of
  the step the world stopped on; when the world goes on it is listed on every tick the rules list it, with
  their ticks and its share by the world's tick; then kept the short time and gone. The two controls of THE
  PICK (last tick; after an end). On the stored ride replays/la1-1-none-seed-0.json: at every hand and chest
  that opens on a shape with life left (the first six), the shape stands and is in the picture, live, on
  every tick the rules list it after.
- TURNED: show-runs-out.test.ts (4 tests: the run-out is a last tick's; ran out does not come back; halfway
  stands and goes on; the stored ride stands and is seen on every listed tick) and show-word.test.ts (a long
  worded show caught on its last tick). They held the ruling of Dec 6, 1:12 AM MT; the order of Dec 7,
  2:23 AM MT replaces it.

### (8) MEASURED on e7bda9f3's own tree
- QUICK LIST (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app; `nice -n 15 npx vitest run <the list>`), one run after the other; LIGHT WORK BESIDE BOTH, said
  plainly: code read, three files of another head read by gh api, one still looked at, three scripts of a
  sheet written in out/work/ and not run, this report drafted in /tmp, two low mails. No browser, no vite, no
  test beside them.
  - at the data's view (field_zoom_start 0.75), 2:37:13 to 2:51:17 AM MT: 511 files passed, 0 failed; 6,460
    tests passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
  - at a view of 1.00 (the one line laid over src/data/settings.json, committed nowhere, put back), 2:51:18
    to 3:04:27 AM MT: 511 files passed, 0 failed; 6,459 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
- `npx tsc --noEmit -p .`: clean (no line).
- `nice -n 15 npm run build`, 3:05:05 to 3:05:25 AM MT: exit 0; "dist/ holds 987 files, 151858825 bytes".
- PICKS: `node tools/picks.mjs` (2,908 picks in 626 files); the lines of src/scenes/level and
  tests/scenes/level: 250 (249 on c97c7aa1); work/PICKS.md put back by `git checkout`, in no commit of mine.
- THE TRAILER CHECK over main 82bb6099: 77 commits, no line with an empty middle field.
- NOT RUN: the whole `npm test` (the standing order); no ride of the bots; no still (the row asks none).
- Free disk: 2,700 MB (`df -m /`). No new clone or tree.
- The breadth's figures of (2) are a thrown probe's: STATED.

### (9) PICKS, NOT DONE, QUESTIONS, A SLIP
PICK (one, new): kinds.ts, SHOW_RUNS_OUT_WHEN = `spent` (the order names no last tick and no end; the
ruling of Dec 6, 1:12 AM MT and T51 are kept for the show that has nothing left in the world).
NOT DONE: the contract's three sentences of (5), not mine; the effects' painter's comment; no still.
QUESTION 1: `spent` or `never`? MY PICK `spent`, built.
QUESTION 2: the stroke hung behind the cards for the whole hand (4) is the price. MY PICK: it stands; the
cure of both at once would be the RULES not striking with a show whose picture ran out, which is not mine.
A SLIP of mine: a low mail to the boss roles' builder was stamped 2:39 AM when my clock read 2:37:47 (stamped
without reading the clock).

## THE FLIP of MARK_EDGES_LISTED (row O1895) with its cost on a ride; the two doors of the danger marks in the scene's contract; O1898, the Briar Snag's fade; the Steel spray's life from the data: ONE sha over main 82bb6099 (Dec 7, 2026, 2:08 AM MT by my clock)

**c97c7aa18a990f8d47bdd5030c63e1ed2dbf8ecb**, agent/scene-t55, over main 82bb60995024b81c7349015be89c2c66b506280a (merged under) and over
681ea6245998f446024fe062bb63151c8a52a740 (taken by the lead at 12:28 AM MT).
THE TREE'S src/data/MANIFEST.json DIFFERS FROM MAIN'S, by the data builder's 65f097d5 that 681ea624 carries, and
by nothing of mine (`git diff --name-only 82bb6099 HEAD -- src/data`: MEASURED, seven paths; `git log
--no-merges 82bb6099..HEAD -- src/data` names two commits, both under his 65f097d5: MEASURED by `git merge-base --is-ancestor`).

### (1) What lies over 681ea624, in order

- d4106bf87ec5edd11c315d0198486459deeefa7b: MERGE of the marks painter's MARKS 101
  6fd18d0c2b20b47da543881ab4c11276527e78af (his painter of a mark's edges, with the contract's 6da2950b under it).
- a7141da4b71c23499ec9831a2f247410424b19b3: RED. 5 of 12 tests of 3 files (mark-edges-view.test.ts new,
  mark-edges.test.ts, mark-line.test.ts), and tsc red on the view's door `riderBox`, not yet built.
- ec359a5b4589f86eb0b94f3f1e3c8a908f6dabc4: THE FLIP.
- 7305773153369ca4e8273f8c263f2740d666ab20: RED by tsc alone (mark-doors.test.ts: LevelScene names neither door).
- dd1daf6e9918cb8f71710dadeec138bc6883d480: the two members in src/contracts/level-scene.ts.
- 6f15268ce6fbb39a4208d8197a5517712f691e4b: MERGE of main 82bb60995024b81c7349015be89c2c66b506280a. One path,
  work/PICKS.md, main's own blob c49ed781 as it stands there (MEASURED: `git diff --cached --name-status`
  before the commit, `git ls-files -s work/PICKS.md` after it). The fetch was by the full sha, and the one
  blob by its name after the merge asked for it (GIT_NO_LAZY_FETCH=1).
- (the thrown run: a quick list begun 12:49 AM on dd1daf6e was killed 3.5 minutes in for the merge of main; one
  begun 12:54 AM on 6f15268c ended RED at the data's view, 5 files and 44 tests of tests/world/marks, each
  counting a model's rows of a mark and finding its `edges` once more: the marks' painter's to cure.)
- 44e11d7d924397e3b4584e13521d46d146f89823: RED. O1898: 3 of 6 tests of snag-fade.test.ts (the scene lists
  nothing of a Briar Snag from its endAt); patch-fades.ts, the memory, not yet read.
- 24dd4185a539f7eef0859e057bd34ac9a7e05eb1: O1898, the cure (model.ts, kinds.ts): 7 of 7.
- 0cbc66cee691fd5301998ca1e4f5f59fe3be5b56: RED. The Steel spray: 8 tests of 7 files (death-burst-life.test.ts
  new; burst-line, held, model, numbers-cut, marks-held, numbers-end, line-stain, show-runs-out turned);
  kinds.ts `deathBurstTicks()`, not yet read by the model.
- 24727498cecbc45fba2bc063a1e901af67cae67d: the cure (model.ts): the 8 green.
- 7e3b636cc01cd4169169ca95bd800f19b4ae71bf: MERGE of the marks' painter's MARKS 103
  44a8176c215c9383444f1bab72d811fa31d1e765 (his five test files read the rows less the edges' listing; one
  commit over my 6f15268c). Six paths: his five tests and his report. Fetched by its full sha, the six blobs
  by their names after the merge asked for the first (GIT_NO_LAZY_FETCH=1).
- c97c7aa18a990f8d47bdd5030c63e1ed2dbf8ecb: the cost's script, src/scenes/level/dev/mark-edges-cost.mjs, and two doors of the dev page
  for it (dev.ts: `sceneDev.markEdges(on)`, `sceneDev.edgesNow(drawn)`). Nothing of the game.
- (a second thrown run: a quick list begun 1:17:55 AM on 7e3b636c was killed at 1:25:57 AM, in the data's
  view, with no red read, to lay the script before the one run on the head that is handed in.)

### (2) The flip

- kinds.ts: `MARK_EDGES_LISTED = true`. Every mark that hurts is listed once more, as its `edges`, right
  after the last of the weapons' shapes; that item is the mark's first with `edges: true`, and the painter
  of the marks lays of it the two edge lines alone (src/world/marks/paint.ts, edgesOf).
- model.ts: a hazard's `maker` is the rules' own reading, makerOf (src/sim/contract/maker.ts), on every
  listing of a mark that hurts: an enemy's, a boss's and a lord's alike; none where no body made it.
- view.ts: `sink.riderBox`, the box about the pictures of the knight's own item laid so far in this picture
  (null where none), kept apart for the world and for the ghost; the door `LevelView.riderBox()` beside
  `laidBox(id)`. table.ts: `PictureSink.riderBox`.
- NOT TURNED, by name: the line above the bodies (R123, addendum 029) and its `isLined`; the hidden mark's
  `entry.maker`. QUESTION 1 below.
- THE SWITCH OF THE VIEW: `markEdges` (true); a test that asks a mark's listing on the ground and not its
  edges takes a model with the edges off BY NAME (tests/scenes/level/less-edges.ts, modelLessEdges).

### (3) The tests

- mark-edges-view.test.ts (new, red first): through the view and a painter registered by the test: a
  hurting mark's lines are listed once and only once more; the sink of that listing answers the maker's laid
  box and the knight's box; both are the boxes of the DRAWN pictures (read back from the parts laid).
- mark-edges-painted.test.ts (new): THE TREE'S OWN PAINTER of the marks (installMarks) through layItem and a
  recording sink. Free: the two lines whole, in both halves of the mark. The knight's box about the whole
  mark: nothing. His box over one half: no place of a line lies in that half, and lines stand in the other.
  The same for the maker's box. Both halves at once: nothing. A place of a line is read from the part as the
  contract says its shape (an `annulus`'s round, a `sector`'s arc, a `tri`'s or a `box`'s middle); a shape
  the test does not know throws.
- mark-edges.test.ts, mark-line.test.ts: turned for the switch.
- TURNED, the O1378 guard, marks-under-rider.test.ts: every listing of a mark stands under the knight BUT
  its `edges` item, which must stand after him, with the mark's first listing before him; the stored ride
  expects edges where MARK_EDGES_LISTED says so. Said to the lead in the mail.
- 12 tests take modelLessEdges(): box-no-length, box-square, hazard-mark, holed, lane-ride, line-wall-cut,
  mark-fronts, mark-line-on, muster-band, ring-fence-cut, stampede, wall-clip. laid-box-grown,
  row-figures and weapon-shapes hold the edges by name (off, or over the last shape).

### (4) The two doors (the lead's ruling of 12:28 AM MT, the app builder's ask of 12:29 AM MT)

- src/contracts/level-scene.ts: `setHighlightAttacks?(on: boolean | null): void` and
  `setMarkPalette?(word: string | null): void`, in the form of the five. The word of the palette is the stored
  choice's own value (default, red_green, blue_yellow); null takes it back to the setting's start; an empty
  word throws; both stand through reset(). The view carried both already (R30): nothing of it moves.
- mark-doors.test.ts: the scene held by the contract's type takes both; red by tsc before the members.
- THE CALLER is the app's (src/app/display-doors.ts), not mine: until it calls, a player's safe palette
  still moves nothing on the field. NOT DONE by me.

### (5) O1898: a Briar Snag that ran out is listed on through its card's harmless fade (the lead's order of 12:28 AM MT)

- WHAT THE VIEW HANDS, AND UNDER WHICH WORD: the patch's own item, listed on as it last stood (kind `warning`,
  the neutral look, form `live`, its place, size, `liveAt` and `mark`), with `endAt` the rules' own
  Hazard.endAt (the first tick the rules list it no more) and **`keptUntil`** = endAt + the ticks of the
  card's Recovery (`landRuleAttack(card).numbers.recovery_s`, 0.30 s for the Briar Snag: 18 ticks at the
  rules' 60), the first tick it is listed no more. The share of the fade spent at a picture is
  (sink.now - endAt) / (keptUntil - endAt). No event is read; no Hazard.own is read.
- src/scenes/level/patch-fades.ts (new): the memory. A patch is one whose card is of the land rules' attacks
  (`views.landRuleAttacks.order`), a plain neutral, with the printed mark of the family of the lingering
  patch; seen live, and gone from the rules' list on its own endAt, it is kept for the card's Recovery.
  model.ts reads it in tick() and list(); kinds.ts: `DrawItem.keptUntil` said of a warning, and the switch
  `PATCH_FADE_LISTED` (true; `SceneModel.patchFade`): off, the list is as it was before the row.
- UNTIL THE MARKS' PAINTER READS THE WORD (his row O1883) the patch is laid on as it stood at its last live
  tick: MEASURED by a probe of mine, thrown away, not held by a test, so STATED: his painter lays the same 27
  boxes at alpha 1.00 on each of the 18 ticks of the fade as on the live ticks. So today more is shown than
  slows, for 0.30 s. A PLAYER SEES a snag that no longer slows for 0.30 s: the fault of this sha alone.
- tests/scenes/level/snag-fade.test.ts (7): the rules' own bed (tests/sim/enemies/driver.ts, at a view of 1
  by name) and the rules' own leaveSnag. The card names the fade in the data and the site's rest is no
  shorter; listed by the rules to the tick before endAt, then by the scene to keptUntil as it last stood,
  then no more; a snag the rules take off before its endAt, in its tell or live, gets no fade; a patch on no
  card of the land rules ends as before; the switch off by name lists nothing on; reset() forgets.
- NEED, one line of src/contracts/world.ts asked of the lead: `keptUntil` is said there of a kept shape
  alone. MY PICK, built: the same word on a warning. Nothing of the contract is edited by me.

### (6) The Steel fall's spray lives the data's steel_blood_fade_s (the lead's ruling of 12:31 AM MT)

- kinds.ts: `deathBurstTicks()` = `ticksOf(settingNumber('steel_blood_fade_s'))`, exported for the effects'
  painters (agreed with the effects' painter by mail, 1:02 AM MT: the item's `t` alone times his picture,
  he reckons the shares of the cut, the fan and the spray inside it; no contract line).
- model.ts: the burst at a death lives it, and the kept circle of a mutation line's one tick beside it one
  tick less (R91). 30 ticks where 18 stood (computed from the data, not typed in the tree).
- ONE LIFE FOR EVERY DEATH, as the effects' painter asked to be told: a regular's, an elite's, a giant's, a
  part's, a child's, a helper's, a lord's and a boss's burst live the same ticks (death-burst-life.test.ts
  rides every form of ENEMY_FORMS).
- `LIFE_S.burst` (standin-style.ts) stays the stand-in's own figure, read by the chest ring's sum alone.
- WHAT MOVES BESIDE IT: `held(look, form)` holds a dead body's look to the later end of the dead body's
  listing and the burst's (30 ticks where the longest death of the clip table is 27): held.test.ts turned.
- THE BURST IS THE EFFECTS' PAINTER'S by our split (his deathPainter, src/world/effects/steel.ts): his
  tests/world/effects/flashes.test.ts l.370 and keys.test.ts l.297 and his dev.ts l.844 still read
  LIFE_S.burst. They are GREEN on this sha (MEASURED in the quick list below) and say a thing that is no
  longer so; he cures them over this sha, red first, as agreed.

### (7) O1895, the cost of the edges on the heaviest moment of a ride, before and after (the lead's order of 1:13 AM MT)

`node src/scenes/level/dev/mark-edges-cost.mjs --steps 240`, alone on the machine, 1:32:52 to 1:39:24 AM MT,
on this sha's tree. Facts: out/work/scene/edges/COST.json (git ignores it).
- THE RIDE: the stored ride replays/la1-5-all-seed-0.json (land 1's fifth level, the one of the repo with a
  boss), played again on the dev page by the real rules, window wide 1920 x 1080, the page BUILT as the site
  is, the game's packs entered. The dev page's own rider meets too few marks to weigh them (0 to 2 hazards
  at every stop of a ride of land 1's first level, MEASURED by an earlier try).
- THE HEAVIEST MOMENT: the scout drew the ride at 1,404 stops, every 30 ticks, with the edges' switch off
  and on; an edge was laid at 270 of them; the most parts of the edges at a stop were 453, at the tick
  35,088 (3 hazards, 100 bodies). The 240 ticks about it were timed, tick by tick, 228 of them (12 were
  read back from the canvas instead).
- DRAW CALLS: the same before and after on every one of the 240 steps; the most a picture 69 and 69; at the
  step of the most edges 50 and 50. The edges ride the batches that stand.
- PARTS: the most the edges added to one picture 612 (tick 35,085: 1,833 before, 2,445 after, a third
  more); an edge was laid on 56 of the 240 steps; on those, 394 parts more a picture in the mean.
- THOUSANDTHS OF A SECOND, a picture drawn and put on the canvas, ON A SOFTWARE RENDERER (SwiftShader: this
  machine has no card; a card's times are UNKNOWN): median 612.373 before, 614.718 after; 95th 786.469
  and 812.050; worst 864.928 and 858.384. On the 53 timed steps with an edge: median 664.354 before,
  679.777 after; after less before, step by step: mean 14.391, median 8.944. On the 175 timed steps with NO
  edge the same difference is mean 5.876, median 5.998: so some 6 of those thousandths are the measure's own
  and not the edges' (the two pictures are one there). What is left is some 3 to 9 thousandths on a picture
  of some 660, between one half and one and a half hundredths of it.
- THE TWO STATES DIFFER: of the 12 steps read back, 3 had an edge and each of those differed (7,158, 6,160
  and 3,854 pixels); the 9 with no edge differed in none. The script fails where no step read differs.
- WHAT I TOLD THE LEAD AT 1:15 AM AND WAS WRONG: "no part is painted twice". The contract's word
  (src/contracts/world.ts, WorldItem.edges) is that the mark is listed WHOLE first, its two lines with it,
  under the weapons, and its two lines ONCE MORE over them. So the lines are laid twice, and the parts above
  are the second laying.

MY OWN LIST OF FAULTS of the edges as built:
1. The two lines are laid twice, under the weapons and over them. Where a line is not opaque it reads denser
   than before, with no weapon near. UNKNOWN how much: no still of mine; the after sheet is the effects'
   painter's.
2. The edges lie over every body but the knight and the mark's maker: the dark outer line now crosses a
   third body that stands on the mark, as the pale line already did (R123).
3. The knight and the maker are left out by a BOX about their laid pictures, not by their outline: the lines
   stop at the box's side, a little short of the body.
4. A third more parts in the heaviest picture read. No draw call more; the time on a card is UNKNOWN.
5. The edges lie under the sparks, traces and bursts of a hit, the gold cues, the keg in the air and the
   numbers (the ruling of Dec 6, 10:03 PM MT names the first three; the rest is a PICK of model.ts).

### (8) MEASURED on c97c7aa1's own tree

- QUICK LIST (tests/scenes tests/no-clock.test.ts tests/world/marks tests/world/effects tests/sim/contract
  tests/app; `nice -n 15 npx vitest run <the list>`), one run after the other, nothing else of mine running
  but light work (this report drafted in /tmp; model.ts read for one line to the mapper at 2:07 AM):
  - at the data's view (field_zoom_start 0.75), 1:40:22 to 1:54:11 AM MT: 510 files passed, 0 failed; 6,455
    tests passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
  - at a view of 1.00 (the one line laid over src/data/settings.json, committed nowhere, put back), 1:54:11
    to 2:06:59 AM MT: 510 files passed, 0 failed; 6,454 passed, 0 failed, 5 expected fail, 3 skipped, 1 todo.
- `npx tsc --noEmit -p .`: clean (no line), after the last commit.
- `nice -n 15 npm run build`, 2:07:32 to 2:07:53 AM MT: exit 0; "dist/ holds 987 files, 151858638 bytes".
- `node src/scenes/level/dev/mark-edges-cost.mjs --steps 240`: exit 0; its figures are section (7).
- PICKS: `node tools/picks.mjs` (2,907 picks in 626 files), `rg -c` of the lines of src/scenes/level and
  tests/scenes/level: 249 (247 on 681ea624); work/PICKS.md put back by `git checkout`, in no commit of mine.
- THE TRAILER CHECK over main 82bb6099: 75 commits, no line with an empty middle field.
- NOT RUN: the whole `npm test` (the standing order); no ride of the bots; no stored ride recorded.
- Free disk at the hand-in: 2,721 MB (`df -m /`). Under 3 GB, said once already; no new clone or tree made.
- THROWN AWAY, with their times: the quick lists of 12:49 AM (killed at 3.5 minutes for the merge of main),
  of 12:54 AM to 1:07:54 AM (RED at the data's view: the marks' painter's five files, 44 tests; cured by his
  MARKS 103), and of 1:17:55 to 1:25:57 AM (killed with no red read, to lay the cost's script first).

### (9) PICKS, NOT DONE, QUESTIONS

PICKS of this sha (each in its comment, with the plan's file and line):
- patch-fades.ts: a patch the rules take off before its endAt gets no fade (game-plan/ENEMIES-elites.md
  l.143 and ENEMIES-behaviours.md l.543 name the fade at the end of the live time alone).
- kinds.ts, deathBurstTicks: the record of a death names no element, so every death's burst lives the Steel
  row's figure (game-plan/ENEMIES-behaviours.md l.59, l.63 to l.68).
- model.ts: the edges lie right after the last weapon's shape, under the cues, the keg and the numbers (as
  on 3b36797c; not new).
- THE TELL'S LAYER and FORMS_OF_KIND stay working picks, as ruled; no test of mine pins the tell's layer.

NOT DONE:
- The caller of setMarkPalette and setHighlightAttacks: the app's (the screens' app builder's).
- The fade's three keys of a Briar Snag: the marks' painter's (O1883); he is told the word `keptUntil`.
- The effects' painter's cure of his own tests and dev page over this sha (the Steel spray).
- The one line of src/contracts/world.ts that says `keptUntil` of a warning: asked, not edited by me.
- A time on a real card for the edges: UNKNOWN; this machine draws by software.
- No still and no sheet in this sha: the after sheet of O1895 is the effects' painter's, the edges' sheet the
  marks' painter's (he films on this sha once the lead has it).
- Later rows, untouched: the reader of riderHit `pos` (O1881), BossFight.grounds (O1835), the Giant Boar's
  white, no reader turned before the boss builder's Quake.

QUESTIONS, each with my pick, built on it:
1. Addendum 029 rule 6, "no line above the bodies until its maker can be named": every hurting mark names
   its maker now where makerOf reads one. MY PICK: `isLined` and the hidden mark's `entry.maker` stay as
   they are in this sha; turned only on the lead's word.
2. `keptUntil` on a warning in src/contracts/world.ts. MY PICK: the same word as a kept shape's.
3. THE FLIP rides with O1898 and the Steel spray in this ONE sha (they were built over it before the order
   of 1:23 AM said "the round after"). MY PICK: one sha, since each is green on it and each has its own
   switch (MARK_EDGES_LISTED, PATCH_FADE_LISTED) or its one function (deathBurstTicks) to undo.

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

