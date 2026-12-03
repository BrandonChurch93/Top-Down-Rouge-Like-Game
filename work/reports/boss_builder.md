# J, the bosses (boss_builder): reports, newest on top

## J RINGSPOT e183bae (Dec 3, 2026, 2:00 AM MT)

Branch agent/boss, over J T21 0de83a5. Holds origin/main c3d63e1 (addendum 008). Built to kit/addenda/007-a-
ring-and-the-solids.md and the lead's glide pick of 1:30 AM MT. It moves src/sim/boss/index.ts and
tests/sim/boss/ringspot.test.ts and adds tests/sim/boss/ringshown.test.ts.

### What it holds

- THE SWITCH ON AGAIN: `RING_SLIDES_OFF_PROPS = true` (rule 2; rule 10's lever). The tests of the slide in a
  fight run again; the one that stood in for them with the switch off shows as skipped.
- RULE 2 AND 4 (`ringSpot`, as J WEDGE built it): the two names are read from the data, never typed.
  `way_out_clear_L` in src/sim/boss/kit.ts (`wayOutClearL: n('way_out_clear_L')`), handed to `ringSpot` by
  `lockSpot`; `boss_arena_slide_keep_inside_L` by `ctx.data.number` in `lockSpot` and in `glideRing`.
- RULE 6, THE WALL (`lockSpot`, `warning()`, `move()`): on every tick of the warning `fight.ring.x/y` is the
  spot the ring would lock at if the warning ended on that tick, taken from the knight's place of that tick
  and the props near him (`field.solidsNear` where the field gives it, else the state's list). It can jump as
  he passes a prop. At the lock it locks whole and at once at that tick's spot. No rule reads a gliding
  number: B's clamp, the entry, the way-out check and the steer read `fight.ring`.
- RULE 6, THE SHOWN SPOT (`glideRing`; two fields in `fight.own`, the mapper's B12, until CONTRACT 3 carries
  them). THE LAW, the lead's pick: a fixed length a tick, `knight_ride_speed_L_s x (ring.r -
  boss_arena_slide_keep_inside_L) / boss_arena_slide_keep_inside_L / stepHz`. The contract carries no top
  speed of the knight for a tick, so the setting stands for it (said in the PICK).
  - `ringShownOff {x, y}`, never null, is what the CAMERA reads: its aim is `(ring.locked ? ring : knight) +
    ringShownOff`. Through the warning the offset moves by the length at most toward the would-be spot's
    offset from the knight; at the lock it is counted from the locked centre; from then it moves by the
    length toward nothing and rests there. With no prop in reach it is {0, 0} on every tick, so the shown
    ring is centred on the knight however fast he rides.
  - `ringShown {x, y}` is what the SCENE reads: the spot of this tick, from the warning's first tick through
    'dead'. The camera runs before this module in a tick (the rider's step 5), so the spot of a tick is made
    of the offset the tick before left: it is the camera's own sum of that tick to the last bit. One spot.
    (The first form, d62006f, made the spot from this tick's offset, and the camera trailed it by one glide
    step: MEASURED on the bed, a cut of 0.012 L and 0.0038 L in the warning.)
- WHO READS `fight.ring` (MEASURED: `rg "boss\??\.ring|fight\.ring|ring\.locked" src` outside src/sim/boss and
  the contract): src/sim/rider/index.ts (the camera l.185 to l.212, the knight's clamp l.533), src/sim/enemies/
  clip.ts l.21, src/sim/field/index.ts l.533, src/ui/flow.ts l.27, src/scenes/level/model.ts l.230, l.630. So by
  the lead's point 5 `fight.ring` stays the wall's spot and the drawn spot is the new number.

### MEASURED

- e183bae, in a worktree of its own: `npm test` exit 0, 169 files, 2,253 passed, 0 failed, 35 skipped;
  `npm run build` exit 0; `npx tsc --noEmit -p .` exit 0. (A first run of it, beside a second heavy run on
  the same machine, had 1 failed: tests/scenes/level/going.test.ts timed out at 5,000 ms, 5,676 ms taken.
  Run again alone it passed: the count above.)
- tests/sim/boss alone: 16 files, 161 passed, 2 skipped.
- Bite of "the shown spot never steps": with the glide's length made nine times as long the test fails
  (`expected 0.9996 to be less than or equal to 0.1343`); put back, 4 passed, 1 skipped.
- THE BED (a scratch merge of e183bae with origin/agent/integration d493141, never pushed):
  - as it stands: 2 failed, both "from the ease's end to the fight's end the whole outer ring lies inside
    the HUD-clear rectangle" (run-wide-block tick 42909, run-wide tick 43071): B's camera still closes a slid
    ring by its catch-up after the lock.
  - with two changes that are B's and A's (the camera's aim `(ring.locked ? ring : r.pos) + ringShownOff` in
    src/sim/rider/index.ts; the bed's tests/sim/integration/ring.ts l.171 measuring `own.ringShown` in place
    of the knight's place and the locked centre): tests/sim/integration 10 files, 0 failed. tests/sim/rider/
    camera.test.ts then has 5 failed, all "a ring that slid at its lock is closed on by the catch-up rule":
    the slip is gone, the test is B's to rewrite to the glide. The text of the two changes went to B, F and A
    by mail at 1:58 AM MT.
- Rule 9's fourth measure, in a fixture on d62006f (one prop set at the wall `back` ticks before the lock,
  the knight still; a scratch test, not kept): a Medium prop on the lock's own tick leaves 0.867 L between the
  shown ring and the locked wall, closed in 7 ticks; one tick before 0.733 L, 6 ticks; five ticks before
  0.200 L, 2 ticks; a Small prop on the lock's tick 0.417 L, 4 ticks. By the law the most it can be is the
  whole slide, ring.r - keep = 4 L, closed in 30 ticks (STATED: arithmetic of the named numbers, no ride). In
  e183bae a jump shows a tick later, so each count is one tick more (STATED). The largest in real rides is
  NOT MEASURED yet.

### PICKS

One new in src/sim/boss/index.ts: the glide (`glideRing`). Two of J WEDGE's are no longer picks: the switch
and `ringSpot`'s rule are RULED by addendum 007 (rules 2, 4, 10) and their comments say so.

### NOT DONE

- Rule 5 (the walled fields): OWED. The state holds no map wall and LA1.1 is the Open Field; `ringSpot` takes
  the props only. The order of rule 5 is written in `ringSpot`'s comment as owed.
- Rule 7 on a walled field (the entry not counting on the 2 L): the entry walks the whole wall round and takes
  the first free place boss_entry_min_L from the knight, so it does not need the 2 L; not tested where the
  knight is less than 2 L inside, since no such lock exists before rule 5.
- Rule 8: the Runner's ring and a lord's ring are not built here.
- Rule 9's first three measures (the six rides; the locks with no spot free by field shape; the walled
  fields' cases).
- The bed is red with this rev alone (above): it goes green with B's camera read and A's line.
- J OVER (addendum 008) and J STEER: the next revs.

## J T21 f45fa88 (Dec 3, 2026, 1:24 AM MT)

Branch agent/boss. One rev for the three things of the lead's ruling of 12:56 AM MT, as changed by his
rulings of 1:02 and 1:09 AM MT and the manager's addendum 007 (kit/addenda/007-a-ring-and-the-solids.md).
Holds origin/main b9888f8. Over J WEDGE 6424912 it moves src/sim/boss/index.ts and, in tests/sim/boss/,
helpers.ts, pace.test.ts, ringspot.test.ts, warning.test.ts; it adds tests/sim/boss/elites-t0.test.ts.

### What it holds

- THE SLIDE OFF FOR T21: `export const RING_SLIDES_OFF_PROPS = false` (src/sim/boss/index.ts l.198). The
  two tests that ask for the slide in a fight run only with the switch on (`it.runIf`, not deleted, not
  weakened: they show as skipped); with it off one test runs in their place (the ring locks round the knight
  where he is, a prop at its wall or not, nothing moved, and the spot the slide would take is another one).
  The eight tests of `ringSpot` itself run either way. (a), the boss's body as a block, stays in.
- RED 1 (tests/sim/boss/pace.test.ts, "two openings a loop or more"; 3 Smash recoveries asked, 2 got, on
  6424912 + B's 191d7c17). MEASURED whose: with the switch off, still red; with the body left out of the
  way-out check, green: it is (a) with B's soft shove. The shove carries the test's still rider to the wall
  and the wall holds him inside the Ogre's body; from inside it no way out is found, so neither the Smash
  nor the plain attack starts and the Ogre rests (ENEMIES-bosses.md l.145, which addendum 007 rule 1 keeps
  as written). The mend is B's patch, taken as it came: the test's rider keeps within reach / 2 on the Ogre's
  side toward the ring's middle (`staysCloseInside`); the test's question is asked as before.
- THE FINDING AS A TEST OF ITS OWN (pace.test.ts, the lead's order of 1:09 AM MT): "a knight pinned against
  the wall by the boss's body is told no attack and the boss rests; once a ride along the wall has carried
  him clear the next attack is told". Eight places round the wall; pinned for four rests and an opening: no
  tell is laid, a rest is taken in an attack's place twice or more, the loop still ends in its opening;
  carried clear by way_out_clear_L, a tell is laid within a rest and an opening. MEASURED bite: with the body
  left out of the check it fails (`expected [ 'rest', 'opening' ] to include 'tell'`).
- J ELITES T0, as the section below (55e7a0b), unchanged.

### MEASURED

- On f45fa88 (holds origin/main b9888f8): `npm test` exit 0, 163 files passed, 0 failed; 2223 tests
  passed, 0 failed, 34 skipped; `npx tsc --noEmit -p .` exit 0; `npm run build` exit 0.
- On 7f07fc5 (this rev less the last commit, the pinned knight's test, and less main's b9888f8) merged with
  A's bed 8fe4a90 (scratch merge 5fc908b): `npm test` exit 0, 183 files passed, 0 failed; 2586 tests passed,
  0 failed, 34 skipped, 1 todo. Both of A's reds are green there (pace.test.ts; the bed's ring test of
  run-wide-block.test.ts, with the slide off).
- On f45fa88 merged with A's bed 8fe4a90 (scratch merge ea7d9e0): `npx vitest run tests/sim/boss` 15 files passed, 156 tests
  passed, 0 failed, 2 skipped (the two that ask for the slide). The whole `npm test` there was still running
  when this was written: NOT MEASURED here; A builds BED 21B on it.

### Built and taken back (not in this rev)

- da40c70 held a mend of my own in wayOut (a knight who stands in the boss's body is blocked only by the part
  of it he is not in), with a test that bit. The lead's ruling of 1:02 AM MT put the mend to t22 and the
  manager's addendum 007, rule 1, took it back: l.145 holds as written. It is out again since 42426d4; the
  block and its test are kept outside the repo in case the manager's answer on the shove brings it back.

### NOT DONE

- t22: J RINGSPOT (the would-be spot in `state.boss.ring.x/y` through the warning, the glide's number), the
  switch on again, J STEER (two witnesses: the Ogre held 429.5 s by Medium solid 6584 on my ride; A's ride,
  held 401.7 s by solid 9194), rule 5 of the addendum (the walled fields), the measures of rule 9.

## J ELITES T0 55e7a0b (Dec 3, 2026, 12:57 AM MT)

Branch agent/boss. 55e7a0b = cff5394 (the work, over J WEDGE 6424912) + a merge of origin/main 89d4251.
Moves src/sim/boss/index.ts, tests/sim/boss/helpers.ts, tests/sim/boss/warning.test.ts; adds
tests/sim/boss/elites-t0.test.ts. Nothing outside src/sim/boss and tests/sim/boss.

### What it holds

- RULED (the lead, 11:57 PM MT). The one call `ctx.modules.director.withdrawElites(state, ctx)` moved from
  `clearField` (1.0 s) to `warning()`, right after the `bossWarning` event and before
  `ctx.checkpoint('bossWarning')`. The PICK that held the withdrawal to 1.0 s is gone (one PICK fewer).
- The ordinary bodies, the shots and the marks still clear at 1.0 s (`clearField`, unchanged but for the call).
- The return is as before: `resumeElites` once after a middle boss dies, never after the last.

### Tests (tests/sim/boss/elites-t0.test.ts, 5)

- Fixture: the director is asked on the warning's first tick, before the checkpoint, for fights 0 and 1, and
  never again in that warning; the ordinary bodies leave at 1.0 s; resume once at the middle boss, never at
  the last.
- Real modules (`buildModules()`, A's bed `start`, `EveryTickRider`, `BED_SEEDS[0]`), two tests: an elite alive
  at the warning's first tick is `eliteWithdrawn` on that tick with his health kept in
  `state.director.heldElites`; no live hazard and no riderHit of his after it; `fieldCleared` exactly at
  ticks(1.0 s); `ringLocked` at ticks(boss_warning_s); `eliteReturned` with that health after the middle boss
  dies. At the last boss's warning the same, and no return.
- MEASURED bite: with the index.ts of 6424912 four of the five fail (`expected [] to deeply equal
  [eliteWithdrawn ...]`, `[60]` against `[0]`).

### MEASURED on 55e7a0b

- `npm test`: exit 0; 163 files passed, 0 failed; 2223 tests passed, 0 failed, 32 skipped.
- `npx tsc --noEmit -p .`: exit 0. `npm run build`: exit 0.

### The eight ends, before (6424912) and after (cff5394), MEASURED

`npx vitest run tests/sim/integration/run-` on each tree (my clone: main's field, no solid props of B's).
End ticks, kills and fight ticks are the same in all eight; the end hash moves in the six with a warning.

| ride | seed | death tick | hash before | hash after |
|---|---|---|---|---|
| scripted | 20261202 | 16902 (no warning) | 057c207e72948947 | 057c207e72948947 |
| purchases | 20261203 | 17442 (no warning) | a873f73c14bfc7d3 | a873f73c14bfc7d3 |
| away far | 20261203 | 21435 (giant not killed) | a305024243f68748 | 577af8242d878a18 |
| away straight | 20261203 | 19984 | ea0b7d3c3edcb9fc | ea6b1f7e6abd416f |
| every tick | 20261202 | 49054 (giant killed 28044, second fight 46224) | 7e1ec868450f9ac6 | 06ca42350bddee20 |
| wide window Computer | 20261202 | 31938 | 88b7d4a2cb35c0dd | 47c4f5cee472dc0f |
| wall with revive | 20261203 | 22958 | 751abd73d36606b7 | c7df07f17d937fd3 |
| wide-block | 20261202 | 26775 | ae790146ec0d81ba | 1d19d5d56a84451c |

### STATED

- The director's `withdrawElites` also calls `dropPending` (a waiting event and its marks), so those now drop
  on the warning's first tick too (ENEMIES-behaviours.md l.697, "Drop their active and pending hazards").

### NOT DONE

- A lord's warning: there is no lord in the module yet; the last boss stands in for "no return".
- The eight ends on a tree with B's solid props (A rides the staged tree).

## J WEDGE cc281a6 (Dec 3, 2026, 12:38 AM MT)

Branch agent/boss. cc281a6 = 65cba88 (the work) + a merge of origin/main 7d93ec3d. Over 99cf431 it moves
src/sim/boss/index.ts, tests/sim/boss/solids.test.ts, tests/sim/boss/wayout.test.ts and adds
tests/sim/boss/ringspot.test.ts. Nothing outside src/sim/boss and tests/sim/boss.

### What it holds

- (a) RULED (the lead, 12:13 AM MT, on ENEMIES-bosses.md l.144, l.145). In `wayOut` the boss's own body stands
  in the list of solids as one more round solid of its own radius: no place counts within way_out_clear_L / 2
  of its edge, no straight path runs through it, and a steered ride is slid round it as round a prop. My pick 2
  of b6bbeef (a place inside the boss counts) is gone.
- (b) THE LEAD'S PICK, behind `export const RING_SLIDES_OFF_PROPS = true` (index.ts l.197; false there undoes
  it, one line). At the lock `ringSpot(solids, knight, r, clear, keep)` gives the ring's middle: the knight's
  place where no prop makes a pocket there; else the nearest spot, within r - boss_arena_slide_keep_inside_L of
  the knight, where the wall crosses no prop and no prop stands inside with its edge nearer the wall than
  way_out_clear_L. The knight and the props are not moved.
  - The props read: `ctx.modules.field.solidsNear(state, ctx, knight, 2 r - keep)` where the field gives it
    (every prop a wall in the slide's reach could meet), else `solidsOf(state)`.
  - No legal spot in reach (the lead's pick): the spot of the list with the fewest pocket props, the nearest
    of those; the way-out check of (a) answers for what is left.
  - It terminates: the spots looked at are the knight's place, the foot of his place on each bounding edge
    (each prop grown by r; a circle of radius r - clear - end's radius round each round end; the reach circle)
    and the points where two such edges cross. With n props that is at most a fixed count of edges for each
    prop plus one, so a finite list, each spot looked at once, no loop that waits on a result.
- The entry place: `entryPlace` now holds boss_entry_min_L from the knight with or without a field's
  freePlace (a slid ring can put the marker's wall point nearer than that; it then goes round the wall).

### MEASURED (commands run in my clone, tree cc281a6, which holds origin/main 7d93ec3d)

- `npm test`: exit 0; 162 files passed, 0 failed; 2218 tests passed, 0 failed, 32 skipped.
- `npx tsc --noEmit -p .`: exit 0. `npm run build`: exit 0.
- `npx vitest run tests/sim/boss`: 14 files, 151 passed (was 13 files, 141).
- The wedge test bites: with the body taken out of the list (one line changed, then put back), the test
  "the measured wedge ..." of ringspot.test.ts fails with `expected 'tell' not to be 'tell'`; with it, the giant
  goes to `approach` and tells no Hook through the whole slot. The place is the lead's: ring centre
  (-148.099, -237.626), knight (-142.606, -236.347), Long solid 1992, giant (-142.757, -238.401), 2.06 L off.
- What (a) costs on open floor: over the 224 places of the giant's Hook and the 168 of the Ogre's Charge that
  wayout.test.ts tried before (boss from the middle to the wall, the rider at 8 bearings and 6 distances), the
  check now fails at 6 and 6: all twelve are the one place where the rider stood 0.24 L from the boss's
  centre, inside its body. With the rider never nearer than the two bodies touching, none fails (the tests
  "in a ring with no block the giant's Hook / the Ogre's Charge never fails it" hold again, on those places).

### The six rides (MEASURED; scratch tree, never pushed)

Tree: cc281a6 + origin/agent/rider-field 191d7c1 + origin/agent/enemies b4c411a + C ae34e6e (A's bed of the
wedge finding), with two scratch switches for "as is" and "(a) alone". Seeds 20261202 (s0), 20261203 (s1).
First lock at tick 18180 in every ride. "Still" is the longest run of ticks in the fight in which the knight's
place did not change. "In a pocket": the knight stands between the ring's wall and a prop that is partly
inside the ring, where the two are less than way_out_clear_L apart through him.

| ride | rules | giant | end tick | hits in the fight (the giant's own) | hits in a pocket (the giant's own) | s in a pocket | longest still, s | hash |
|---|---|---|---|---|---|---|---|---|
| s0 kiter | as is | not killed | 21706 death | 9 (9) | 8 (8) | 28.6 | 24.1 | 6bd825c3305c8a36 |
| s0 kiter | (a) | killed at 22449 | 43921 death | 1 (1) | 0 (0) | 41.0 | 36.5 | a1330cd1dfa5308c |
| s0 kiter | (a)+(b) | killed at 27354 | 46135 death | 1 (1) | 0 (0) | 0.0 | 0.3 | 046f1d1fbe69bb54 |
| s0 far | as is | not killed | 20445 death | 16 (1) | 10 (1) | 15.1 | 6.3 | d4a278aeaf63fe48 |
| s0 far | (a) | not killed | 20445 death | 16 (1) | 10 (1) | 15.1 | 6.3 | d4a278aeaf63fe48 |
| s0 far | (a)+(b) | killed at 27859 | 42688 death | 12 (0) | 0 (0) | 0.0 | 0.3 | 898e843a4e9286d6 |
| s0 straight | as is | not killed | 19846 death | 9 (9) | 0 (0) | 0.0 | 26.4 | ebcfb9c32597531d |
| s0 straight | (a) | not killed | 19846 death | 9 (9) | 0 (0) | 0.0 | 26.4 | ebcfb9c32597531d |
| s0 straight | (a)+(b) | killed at 26787 | 71900 no end (cap of 72000 steps) | 6 (1) | 0 (0) | 0.0 | 0.3 | 2ef22453e2f0e5a4 |
| s1 kiter | as is | not killed | 20633 death | 14 (2) | 5 (0) | 5.3 | 3.6 | 3d72652b82dbfbc3 |
| s1 kiter | (a) | not killed | 20633 death | 14 (2) | 5 (0) | 5.3 | 3.6 | 3d72652b82dbfbc3 |
| s1 kiter | (a)+(b) | not killed | 30250 death | 15 (1) | 0 (0) | 0.0 | 0.0 | 76d87db9ea88fff4 |
| s1 far | as is | not killed | 19966 death | 9 (7) | 7 (7) | 21.4 | 21.3 | 68d39c532c484e91 |
| s1 far | (a) | killed at 24693 | 38078 death | 3 (1) | 1 (1) | 100.2 | 100.0 | ef680a4bdbaf85be |
| s1 far | (a)+(b) | not killed | 21704 death | 16 (0) | 0 (0) | 0.0 | 0.0 | 73547ad91c20c08c |
| s1 straight | as is | not killed | 19636 death | 8 (8) | 0 (0) | 0.0 | 22.8 | ece2cf60e3df1d5c |
| s1 straight | (a) | not killed | 19636 death | 8 (8) | 0 (0) | 0.0 | 22.8 | ece2cf60e3df1d5c |
| s1 straight | (a)+(b) | not killed | 23877 death | 16 (0) | 0 (0) | 0.0 | 0.0 | 914b72f746adb992 |

Second fight (the Ogre), where a ride reaches it:

| ride | rules | lock tick | Ogre | s of fight | hits (the Ogre's own) | hits in a pocket (the Ogre's own) | s in a pocket | longest still, s |
|---|---|---|---|---|---|---|---|---|
| s0 kiter | (a) | 40629 | not killed | 54.9 | 5 (5) | 1 (1) | 1.9 | 0.0 |
| s0 kiter | (a)+(b) | 45534 | not killed | 10.0 | 1 (1) | 0 (0) | 0.0 | 0.0 |
| s0 straight | (a)+(b) | 44967 | not killed | 448.9 | 0 (0) | 0 (0) | 0.0 | 429.5 |

Giant killed: as is 0 of 6; (a) 2 of 6; (a)+(b) 3 of 6. With (a)+(b) no ride spends a tick in a pocket and none
takes a hit in one, in either fight; the longest still in the giant's fight is 0.3 s (as is: 3.6 to 26.4 s;
(a): 3.6 to 100.0 s). The ring's slide under (b): 0.52 L (s0) and 1.46 L (s1), measured from the knight's place
one tick before the lock (he rides 0.05 and 0.02 L in that tick). The three rides of s1 die to the helpers and
to contact (16, 15 and 16 hits, 0, 1 and 0 of them the giant's), the giant not killed.

### A FINDING OF THE RIDES, NOT OF THIS REV: the boss held by one prop

s0, straight, (a)+(b), the second fight: the Ogre is not killed and the knight is not struck for 429.5 s; the
ride reaches the bed's cap of 72,000 steps with no end. MEASURED at tick 50000: knight (-504.819, -182.034) on
the wall; Ogre (-514.977, -182.003), 10.16 L off; Medium solid 6584 at (-513.396, -181.757) exactly between
them, the Ogre's body touching it (gap 0.0000). The boss's walk slides and does not steer, the prop is square
across its way, and its Charge ends where its body meets the solid. This is the steering by feelers that I owe
(Decision 118), now with a measured case: a knight who stands still behind a prop is never reached.

### PICKS

Two new, both the lead's, both in src/sim/boss/index.ts: l.195 (the switch), l.229 (no legal spot: the fewest,
the nearest). One fell: the place inside the boss. The others stand as in b6bbeef.

### NOT DONE

- The faint ring of the warning still follows the knight; the would-be spot of (b) is not offered through the
  warning (F asked; see the question in the mail).
- No test of (b) on B's real field in my folder (the measure of 12:10 AM was a scratch test over B's
  `solidsNear`); the slide's share and lengths are in my mail of that hour.
- The boss's steering by feelers.
