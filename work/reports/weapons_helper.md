# Weapons, the second hand (agent weapons_helper) — reports, newest on top

Labels: MEASURED (ran it; command and number), STATED (read, not run), UNKNOWN. Times are Mountain Time.

## THE MANAGER'S ASK, BUILD-46 item 13: the fights where the evolved Snares deal nothing (Dec 4, 2026, 5:30 AM MT)

Asked by the lead's mail of 4:46 AM MT; the mapper's row O1048. No src moved, nothing of tests/ committed:
this section is the whole of the commit. The 11 fights are the weapons' builder's (its mail of 4:47 AM MT,
row O742 of agent/weapons 90d773ba: rider `all`, the evolved Snares at rank_cap from tick 0, seeds 0 to 3).

THE ANSWER IN FOUR LINES
1. The seven are three bodies, each a Runner by its card, each the Dread form at 7:00 of a seventh level.
   By the card a Runner runs "always away from the rider" round a 9 L ring and leaves at 30 s. READ.
2. In all seven the Runner never touched a jaw: its hurt circle came no nearer than 0.07 to 2.35 L to any
   waiting jaw's trigger circle, 0 jaws sprang on it, it was targetable on every tick, and the fight ended
   in bossEscaped at 31.8 to 35.8 s. MEASURED, tick by tick.
3. But the body's flight is half the cause. In all seven the KNIGHT DID NOT CHASE: for the whole fight the
   rider's mind (bots/policy.ts) held one goal, a chest it never opened (5 fights) or a pickup it never took
   (2), and rode to and fro 0.9 to 3.4 L from it, or stood; the jaws lay round that spot and the Runner
   never came nearer to him than 4.57 to 10.00 L. Where the knight closed in (other seeds of the same
   levels, and four of the seven themselves on today's main) the same bodies sprang jaws and took 433 to
   1,294 of Snare damage. MEASURED.
4. The other four are bosses that stand (0.10 to 0.20 L/s), killed by the other weapons; no jaw landed
   within trigger reach of them, and the jaws other bodies sprang bit out of reach. MEASURED; a matter of
   where four jaws on the knight's diagonals fall, not of a rule.

READ (STATED), by `git show origin/main:<path>`:
- game-plan/boss-cards/LA4-scorched-wastes.md l.167 "Gold-Thief on a Sand Strider (Runner)", l.193 (escape);
  LA5-frostpeak-pass.md l.140 "Draugr Sled-Robber (Runner)", l.164 "always hittable", l.165 (escape);
  LA6-ashen-citadel.md l.139 "Ashen Tithe-Rider (Runner)", l.163 "always hittable", l.164 (escape).
  game-plan/ENEMIES-bosses.md l.1016, l.1051, l.1086: level 7, 7:00, the Dread form, "Runner, stronger form".
- The role, game-plan/ENEMIES-bosses.md: l.82 `boss_arena_radius_runner_L` = 9 L; l.541 "it runs at Run,
  always away from the rider, curving along the inside of the ring wall so it never corners itself ... The
  knight at full speed is faster than its Run, so a straight chase gains on it"; l.542 `runner.escape_s` =
  30 s; l.543 "it rides through the gate and is gone".
- Its code: src/sim/boss/runner.ts (the flight by `fleeStep` of role.ts, straight away from the rider and
  along the wall where the stride would meet it; `leaving` at the escape time; the event bossEscaped) and
  the lands' own runner-la4.ts, runner-la5.ts, runner-la6.ts. It does what the card says.
- The Snares, game-plan/BALANCE-weapons.md: l.134 "Evolved: four snares at 2.2 L round the knight at 45,
  135, 225 and 315 deg from the facing"; l.618 trigger 0.4 L, "a foe whose hurt circle touches this circle
  springs the snare"; l.619 6.0 s armed; l.620 12 alive; l.635 "jaws 0.6 L ... drop cooldown 3.0 s"; l.637
  "A foe following the knight's track walks over every snare of a drop", Area scales the ring. Code:
  src/sim/weapons/iron_snares.ts (`spring`: a waiting jaw springs on a targetable body inside its trigger).
  So a body that keeps more than the ring (2.75 to 3.28 L at these rides' Area of 1.25 to 1.49) and its own
  0.80 L and the 0.4 L off the knight touches a jaw only where the knight has gone from.
- The rider's mind, bots/policy.ts: `goalOf` (l.409) puts an unopened chest first, then what lies loose,
  and "Round the boss" (l.492) last; `steerOf` (l.546) sums for each of 16 headings the goal's pull against
  the pull of gems within his pickup radius of the place a look ahead on (`gatherPull`) and of the pile
  round him (`pilePull`); its own comment (l.446 to l.451) names a horn near the wall that "held him ... for
  the whole fight" and mends that for pickups (`takeable`), not for chests (`reachable`).

MEASURED. The tool is a scratch test, not committed (tests/sim/weapons/zz_trace.test.ts, md5 fc11d480...;
C's zz_maw ride with the boss, the knight and every jaw written each tick). On C's tree c015b474 (before
t38), where my rides give C's own lines again (LA4.7 seed 0: from 463 s, 0 of 971). The run was made
twice there (4:52:04 to 5:04:46 AM and, with the goal and the places added, 5:07:11 to 5:20:12 AM MT; 16
fights each, the same fight lines both times); neither was a whole run and other rides ran beside them (the
numbers are counts of a seeded ride, no times). One level of it: `TRACE_DIR=/tmp/x TRACE_LEVEL=LA4.7 TRACE_SEEDS=0,1,2,3
TRACE_BOSS=enemy_la4_gold_thief_on_a_sand_strider npx vitest run tests/sim/weapons/zz_trace.test.ts`.

| Fight | end | boss to knight, least / median (L) | nearest its hurt circle came to a waiting jaw's trigger (L) | jaws sprung by it | the knight's goal, ticks held of the fight's | knight to that goal from 5 s of the fight on, least to most (L) |
|---|---|---|---|---|---|---|
| LA4.7 s0 gold_thief | bossEscaped 32.1 s | 8.16 / 13.76 | 1.68 | 0 | a phial, 1835 of 1929 | 1.21 to 1.45 |
| LA4.7 s1 gold_thief | bossEscaped 31.8 s | 8.46 / 13.76 | 1.96 | 0 | a keg, 1841 of 1908 | 1.98 to 2.30 |
| LA4.7 s3 gold_thief | bossEscaped 35.8 s | 6.32 / 12.78 | 1.26 | 0 | a chest, 2145 of 2145 | 1.51 to 2.15 |
| LA5.7 s0 sled_robber | bossEscaped 35.6 s | 4.57 / 8.11 | 1.17 | 0 | a chest, 2138 of 2138 | 0.96 to 1.42 |
| LA5.7 s1 sled_robber | bossEscaped 33.4 s | 6.68 / 11.58 | 2.35 | 0 (2 sprang, the boss 11.37 and 12.02 L off) | a chest, 2004 of 2004 | 1.61 to 3.35 |
| LA5.7 s3 sled_robber | bossEscaped 34.8 s | 10.00 / 14.32 | 0.64 | 0 | a chest, 2089 of 2089 | 0.90 to 1.14 |
| LA6.7 s0 tithe_rider | bossEscaped 31.9 s | 6.96 / 14.77 | 0.07 | 0 | a chest, 1916 of 1916 | 0.98 to 0.98 (he stood: one place on 1747 ticks) |

In all seven: ticks not targetable 0; the Runner's path 3.24 to 3.33 L/s. The chest or pickup had lain
since 376 to 460 s of the level and the fights began at 452 to 468 s; in LA6.7 s0 the chest had been his
goal without a break for 78 s before the fight, in LA4.7 s3 for 27 s (a second scratch, zz_probe.test.ts,
md5 5a59f0cd..., 5:21:57 to 5:27:09 AM MT).

Why he does not reach it (the same probe, the sums of `steerOf` printed at 10 s of each fight by a copy of
bots/policy.ts that adds nine lines of printing, in the scratch alone): no danger mark, no body, no solid
within 3 L of the goal in 5 of 7 (the nearest in the other two 1.59 and 2.56 L off; `wayRound` gives the
goal itself in all seven). In six the sum's winner turns between two opposite headings every few ticks
(every third in LA5.7 s0; 20 thoughts a second): e.g. LA5.7 s0, the heading away from the chest -38.33
(gems in reach of the place a look ahead on -18.00, the pile -31.47, the goal +11.14) against -37.55 toward
it, and three ticks on the other way round; 151 to 325 loose things lay within the pile's reach of him.
He takes neither the chest nor the gems. In LA6.7 s0 the chest lies 8.41 L from the middle of the
9 L ring; standing wins (-23.69) over every heading: READ, the place a look ahead on toward it lies past the
wall (the case the comment at l.446 mends for pickups alone).

The controls, same tree, same tool: LA4.7 s2 (knight to 0.04 L; bossKilled; Snares 468 of 7177; 4 jaws
sprung, the boss's edge inside the trigger each time), LA5.7 s2 (0.71 L; 1294 of 6550), LA6.7 s1 (0.80 L;
433 of 7208); LA6.7 s2 and s3 (117 and 259: the knight held by a chest and a keg as above; 1 and 2 jaws
sprung by the Runner riding over ground he had left, 8.38 to 11.15 L from him).

On today's main (my tree f9fa1bd9 = 20f1bbd5, t38 landed, and comments of mine; 4:52:04 to 5:04:53 AM MT,
the first tool, beside the run above), the same 11: Snare damage 0 in LA5.7 s0, LA5.7 s3, LA6.7 s0 and
LA4.4 s1 alone, each ride number for number the ride of c015b474. Moved by t38: LA4.7 s0 547 of 5980, s1
713 of 6519, s3 712 of 6311 (the knight came to 0.11, 0.84, 1.05 L); LA5.7 s1 688 of 7748, bossKilled;
LA3.4 s2 373; LA5.2 s1 838; LA6.4 s1 847. `git diff c015b474 f9fa1bd9 -- bots` is empty (0 bytes): what moved
those rides is not the riders' code. UNKNOWN which part of t38.

The other four (c015b474):

| Fight | role | fight | boss's path | nearest its hurt circle came to an ARMED jaw's trigger (L) | jaws sprung, and the boss's edge from each at that tick's end (L) |
|---|---|---|---|---|---|
| LA3.4 s2 drowned_bell_captain | Warlord | 26.7 s, killed | 0.20 L/s | 0.46 | 7; 1.24 to 4.91 |
| LA4.4 s1 sand_khan_of_the_jackals | Warlord | 18.2 s, killed | 0.13 L/s | 0.52 | 5; 1.43 to 1.80 |
| LA5.2 s1 mammoth_bull | Warlord | 22.8 s, killed | 0.10 L/s | 0.45 | 2 (by huskarls); 0.87 and 1.04 |
| LA6.4 s1 twin_forge_wardens | Bombardier | 24.1 s, killed | 0.13 L/s | 0.77 | 1; 6.99 |

The knight's median distance from them 2.89 to 3.25 L (he rides "round the boss", l.492). The cause as the
ride tells it: a boss that stands springs a jaw only when one LANDS within 0.4 L and its own 0.80 L of it,
and the four jaws land on the knight's four diagonals at 2.2 L times Area; in these four fights none did,
and a jaw another body sprang bites 0.6 L times Area round itself, short of the boss. No rule keeps a
standing boss out. UNKNOWN: LA6.4 s1's damage by all weapons, 7528, against the body's 8009 at the start
(`enemyIds` names no second body there).

NOT DONE, not asked of me: BUILD-46 item 13's other line (the four rides of level 7 of land 7 that ended in
death). FOR THE RIDERS' OWNER, beyond the ask: a rider held beside an unopened chest for a whole fight, and
up to 78 s before it, is a fault of bots/policy.ts that reaches past the Snares' row (every Runner it lets
go, every chest it leaves). How far: UNKNOWN, not measured.

## HELPER ROWS rev 4, for t39: the Banner's comments cite the manager's ruling (Dec 4, 2026, 4:40 AM MT)

It takes the place of rev 3 (30ef5d70) for t39 and holds all of it. Branch agent/helper-enemies; code
3f34854220d7fb2051524b718cc0edd6fbfd6325 = rev 3, one commit of comments (1de44d0c), and origin/main
cdde0066 merged in (the manager's BUILD-43, 44, 45 under work/manager/, three files, no conflict); the rev
is the commit that adds this section.

- banner.ts, comments alone. The manager's mail BUILD-43, Dec 4, 2026, 3:27 AM MT, item 8, rules the
  Banner's four readings: three are the card's own words (the group; a linked regular still of the group;
  no step that ends inside the rider's circle) and the fourth (the free direction where the way directly
  away is blocked) stands as a pick. The three comments now cite that mail and no longer carry the word
  PICK; the fourth keeps it and names the ruling. PICKS of mine in the file: 1 (l.151), where rev 3 had 4.

MEASURED:
- Comments alone: `git diff f0c8dbf1 1de44d0c --numstat` gives banner.ts 12 lines in, 9 out (and rev 3's
  section of this report, 30 in), and none of banner.ts's is other than a `//` line (`grep -cvE "^[+-]\s*//"` over the diff's own lines: 0). `npx esbuild
  --loader=ts --format=esm` of banner.ts at f0c8dbf1 and at this rev: 7052 B each, the same sha256
  (ea13053f...43b45c). So the whole run of rev 3 (4:12 to 4:36 AM MT, alone, on f0c8dbf1: 865 files passed;
  12932 tests, 12865 passed, 0 failed, 52 skipped) stands for this code; no whole run was made on this rev.
- On 3f348542: `npx tsc --noEmit` exit 0; quick list `npx vitest run tests/sim/enemies
  tests/engine-math.test.ts tests/no-clock.test.ts`: 104 files, 104 passed; 1669 tests, 1668 passed, 0
  skipped, 1 todo (4:40 AM MT).
- Over origin/main cdde0066 the rev differs in src/sim/enemies/banner.ts,
  tests/sim/enemies/banner-seek.test.ts and this report (`git diff --name-only origin/main`).

NOT MEASURED on this rev: `npm run build` (STATED: rev 3's stands, the module being byte-equal once
transpiled).

## HELPER ROWS rev 3, for t39: the skip of the Banner's clauses comes out (Dec 4, 2026, 4:37 AM MT)

Owed by the lead's ruling of 1:11 AM MT, Dec 4 (the mapper's O950). Branch agent/helper-enemies; code
f0c8dbf1d2e9291590edbd5e542425f01cb80da0 = the landed main 20f1bbd5 (T38; it holds HELPER ROWS rev 2 and
DV33) merged in (cfd50adf, no conflict, the same tree as main) and one commit over it; the rev is the commit
that adds this section. Over main it differs in two files (MEASURED `git diff --name-only origin/main
f0c8dbf1`): src/sim/enemies/banner.ts, tests/sim/enemies/banner-seek.test.ts.

- banner-seek.test.ts: `describe.skipIf(!NAMED)` is a plain `describe`; the 17 clauses of l.410 always
  run. The one test that ran in a tree without the names (and its branch on the data) is gone: 17 tests.
- banner.ts, `seek`: the `has` before the two reads is gone; the hand reads both measures by `num`, which
  throws for a name the data does not hold, as every other measure of a card does. No other line moved.

RED CONTROL, MEASURED (the two names taken out of both cards in a copy of src/data/views.json, not
committed, restored by `git checkout`): `npx vitest run tests/sim/enemies/banner-seek.test.ts
tests/sim/enemies/banner.test.ts`: 2 files failed; 27 tests, 21 failed (all 17 of banner-seek, 4 of
banner.test.ts, whose Banner now throws in its move), 6 passed. With the data whole: green (below).

MEASURED on f0c8dbf1:
- `npx tsc --noEmit` exit 0. `npm run build`: "dist/ holds 3493 files, 100185253 bytes".
- Quick list `npx vitest run tests/sim/enemies tests/engine-math.test.ts tests/no-clock.test.ts`: 104
  files, 104 passed; 1669 tests, 1668 passed, 0 skipped, 1 todo.
- Whole, `nice -n 15 npm test`, 4:12 to 4:36 AM MT (1435.52 s), ALONE on this machine (I ran nothing
  beside it): 865 files, 865 passed, 0 failed; 12932 tests, 12865 passed, 0 failed, 6 expected fail, 52
  skipped, 9 todo. Against the lead's count on main (12,867 passed, 51 skipped, 12,933 tests): one test
  fewer (the one taken out), and one skipped more in my sparse clone, as in every run of mine.

PICKS: none new (the four of rev 1 stand at banner.ts l.151, l.161, l.164, l.183 now, MEASURED by `rg -n
PICK`: lines went out above them). NOT DONE: nothing of this line.

## HELPER ROWS rev 2: rev 1 merged with the landed main 43ae4af6 (T37) (Dec 4, 2026, 1:24 AM MT)

Code 05ced64b0984b5aecb2758e3e872f1c8024922e1 = rev 1 (47b8f49d) merged with origin/main 43ae4af6, no
conflict; the rev is the commit that adds this section. The merge moved none of my five files (MEASURED
`git diff --stat 47b8f49d 05ced64b -- <the five>`: empty) and 11 other files of src/sim/enemies and
tests/sim/enemies (the landing's). Over the landed main the branch differs in my five files alone
(MEASURED `git diff --name-only origin/main 05ced64b`).

MEASURED on 05ced64b: `npx tsc --noEmit` exit 0; quick list `npx vitest run tests/sim/enemies
tests/engine-math.test.ts tests/no-clock.test.ts`: 100 files, 100 passed; 1597 tests, 1579 passed, 17
skipped (the clauses of l.410, the data naming neither measure), 1 todo.
MEASURED on a scratch tree never pushed (53d3515e = 05ced64b + DV33 4fc5848f), the same quick list: 100
files, 100 passed; 1597 tests, 1596 passed, 0 skipped, 1 todo: the 17 run there and are green.
No whole run on the merge: the lead's word of 1:11 AM MT (the whole run of 12:46 to 1:08 AM MT on 095739ef
stands for the code where the merge moves no file of mine). That run was alone on this machine; so was the
union's of 12:23 to 12:45 AM MT. The hand-patched scratch run of 11:57 PM to 12:19 AM MT was worked beside
(my quick runs): by the lead's rule of 1:22 AM MT it is thrown away, and "no stored ride moved" stands on
the union's run alone (812 files, the 8 reds all of facing_flip_s).

The lead's rulings of 1:11 AM MT: QUESTION 1, the skip stays for t38 behind DV33; OWED FOR T39 on t38's
landed main: the skip comes out, red control shown. QUESTION 2: my pick stands. The four picks go to the
manager. `fac931de` in t38's list is an ancestor of this rev, not a rev of its own.

## HELPER ROWS rev 1: O36, the War Banner's seeking; of O35, the Back Kick's way out (Dec 4, 2026, 1:10 AM MT)

Branch agent/helper-enemies over main c4b8418a. Code 095739eff08dee561e675bcef6184b02dbb445ac; the rev is the
commit that adds this section (this file alone over it). The two rows were named by the enemies' agent
(its mails of 10:41 and 10:48 PM MT, Dec 3). Four files beside this one (MEASURED `git diff --name-only
origin/main 095739ef`): src/sim/enemies/banner.ts, src/sim/enemies/plunderer.ts,
tests/sim/enemies/banner-seek.test.ts, tests/sim/enemies/plunderer-wayout.test.ts.

ROW 1, O36 (game-plan/ENEMIES-behaviours.md l.410), in banner.ts, `seek`, the hand's way between two casts:
- A cast that may begin begins first, as before. Else, inside the rider's circle: one Slow stride directly
  away from him; where a solid or an ally's body stands in that step, sideways by the body's own side, then
  by the other; with none free it stands.
- Else, with a group (the regulars of the kind a rally links within the range of the Banner, one or more):
  one Slow stride toward the mean of their places, never past it; no step that ends inside the rider's
  circle (it stands where the next would).
- Else "follows the rider at Slow": the module's pursuit ('free') while a stride would not end inside the
  circle; there it stands.
- The two measures are read by name from the body's own card, `seekWithin_L` and `riderCircle_L`: the data's
  DV33 lays them on both cards (agent/data-views 4fc5848fc7b2c81487b8129cf2ace9efb06bd88a, the data's
  agent's mail of 12:18 AM MT; not landed, NOT merged here). I typed neither number. Where the data names
  neither, the Banner is the module's to move, as on main.
- Tests: banner-seek.test.ts, 18. Seventeen are a clause each and are SKIPPED BY THE DATA'S OWN WORD
  (`describe.skipIf(!NAMED)`, has() of both names on both cards) in a tree without DV33; they run by
  themselves in a tree with it. One always runs: the two names stand on both cards or on neither, and
  with neither the hand says 'free'. Red first: c95843d2 (the tests alone), then 62eb0eb2 (the hand).

ROW 2, of O35 only l.492 ("If the safe escape for the rider is not clear, continue running"): plunderer.ts
ALREADY asked the rider's way out of Host.place with the cone it would lay (ENEMIES 8, 111e3505: STATED,
read); no test held it, and the file's header still said NOT BUILT. This rev: the header's comment (no
code), and plunderer-wayout.test.ts, 5 tests on a bed whose host has a door of its own. Not red first:
the code stood. Their teeth, MEASURED by three mutations of plunderer.ts, each undone (`npx vitest run
tests/sim/enemies/plunderer-wayout.test.ts`): the cone not handed to the door, 1 red; the door asked
before the kick's own conditions, 2 red; a refusal that spends the kick and stands, 4 red. No gate is laid
or read (the enemies' agent's word of 10:48 PM MT). plunderer.ts goes back to the enemies' agent now
(my line to the lead, 12:20 AM MT).

MEASURED:
- On 095739ef (main c4b8418a + my rows, the data naming neither measure): `npx tsc --noEmit` exit 0;
  `npm run build`: "dist/ holds 3428 files, 95429915 bytes"; whole `nice -n 15 npm test`, 12:46 to 1:08 AM
  MT (1313.25 s): 777 files, 777 passed, 0 failed; 11766 tests, 11687 passed, 0 failed, 1 expected fail,
  69 skipped, 9 todo. The 69 skipped are main's 52 in my sparse clone and my 17.
- On a scratch union, never pushed, 0699c86e1ba65908b518c2a33788f5ea7778fad6 = trial/t37 8bfbdb14 + DV33
  4fc5848f + the bodies' mend a8312ce7 (without it the union fails tsc at src/world/bodies/plan.ts l.35,
  l.41) + 095739ef: tsc 0; whole `nice -n 15 npm test`, 12:23 to 12:45 AM MT (1340.01 s): 812 files, 806
  passed, 6 failed; 12195 tests, 12125 passed, 8 failed, 1 expected fail, 52 skipped, 9 todo. There
  banner-seek.test.ts ran all 18, green (the log's line "tests/sim/enemies/banner-seek.test.ts (18
  tests)"), m9.test.ts 38 green. The 8 failed all name facing_flip_s and are DV32's, none in a file of
  mine: tests/scenes/level/seam-bodies.test.ts 1, seam-rider.test.ts 1, tests/sim/contract/ticks.test.ts 1,
  tests/world/rider/double-turn.test.ts 1, painter.test.ts 3, reduce-motion.test.ts 1. The data's agent
  names their mends (its mail of 12:49 AM MT: 431b041f, 95c055dd, RIDER 18).
- No stored ride, owed list or table by path moves with the seeking: MEASURED on a second scratch tree,
  never committed (3dc4587d + the two numbers laid by hand into a copy of views.json, to see what moves
  before DV33 was pushed; the copy is deleted): whole run 11:57 PM to 12:19 AM MT, 777 files, 1 failed,
  tests/data/behaviour-numbers.test.ts alone (the hand-laid copy had no provenance: the scratch's own
  fault); 11765 tests, 1 failed.

PICKS: 4 new, all in src/sim/enemies/banner.ts, each with ENEMIES-behaviours.md l.410; ROW 2 has none.
Each changes what a player meets.
- l.153, "a free direction": directly away first, then sideways by its side, then the other, else stand; a
  way is free when the whole step is open and ends in no ally's body.
- l.163, "the nearest group ... within 3.50 L": the group is every regular of the rally's kind within that
  length of the Banner, one or more; its middle is the mean of their places.
- l.166, "eligible regulars" (l.410) against "An eligible unbuffed ally" (l.414): a linked regular is still
  of the group, so the Banner stays with the pack it has rallied.
- l.185, "Stop outside the rider's 1.25 L circle if allies block retreat": it takes no step that ends inside
  the circle, blocked or not.

NOT DONE: the octagon skin and the refresh's pulse (l.415, l.428: pictures, not this row); the Plunderer's
gates (l.488: the enemies' agent's, behind the seam).

## SIGNS LA1 rev 2: the landed main 36e6bd11 (T36) merged, one test more (Dec 3, 2026, 10:23 PM MT)

Code 7a950ade33aba5b7f471dbba1193a3021924a901 = rev 1 (04ae1f55), one commit (905692eb: a test) and the
merge of origin/main 36e6bd11, no conflict. The rev is the commit that adds this section: this file alone
over 7a950ade. Over the landed main it differs in my five files alone (MEASURED `git diff --name-only
origin/main HEAD`: the two sources, the two tests, this file).

- The test more (the lead's ruling of 9:17 PM MT: the jam's range is the Fall Back's own When, "One test that
  the two are one number"): tests/sim/boss/marksman-la1.test.ts, "the jam's range and the Fall Back's When are
  one number". The kit's When of a fixture's own data is made wider: a rider outside the data's range jams
  it. Made narrower: a rider inside the data's range does not, the spin through. Untouched: he jams it.
- The lead's rulings of 9:17 PM MT on my two questions: both picks stand (the first throw lost: no time of
  sniffing; the jam's range: the Fall Back's When).

MEASURED on 7a950ade:
- `npx tsc --noEmit`: exit 0. `npm run build`: "dist/ holds 3428 files, 95428797 bytes".
- Whole, `nice -n 15 npm test` (9:58 to 10:21 PM MT, 1370.22 s): 777 files, 775 passed, 2 failed; 11780 tests,
  11711 passed, 7 failed, 1 expected fail, 52 skipped, 9 todo.
- The 7 failed are the same seven, of the two unhanded files: roles-table.test.ts l.78, l.86, l.98 twice;
  roles-wired.test.ts l.87, l.92 twice. No other red.
- Skipped, 52 against my last run's 51: the one more is the landed tests/sim/integration/box-readers.test.ts
  l.258 (it runs only with OUT set), MEASURED by the two logs' lines of skipped files. My clone is sparse
  (tests/ui/carry.test.ts and tests/tools/review.test.ts skip where research/ and the kit's parts are not
  checked out), so my skipped is not a fresh clone's.

WHICH OF THE SEVEN PICKS CHANGE WHAT A PLAYER MEETS (the lead's ask of 9:17 PM MT):
- marksman-la1.ts l.62, yes: after the loop's last Fan Volley the Reload begins at the recovery's end, so the
  window there is the recovery's length, not the whole of quarrel.crank_wind_s (he is open in the Reload).
- marksman-la1.ts l.80: the lead's ruling now, no pick.
- marksman-la1.ts l.122, yes: the window is counted from the recovery's first tick, not from the strike's.
- marksman-la1.ts l.136, yes, under a Freeze alone: the window is longer by the hold.
- bombardier-la1.ts l.85, no: a sound's tick.
- bombardier-la1.ts l.112, yes: a horse that is moved at all on a tick (a push, a slide to a stop) has not
  stood; the time is counted from the tick its place stays.
- bombardier-la1.ts l.134, yes at a later throw: it stands open only when the rings drawn have burst.

NOT DONE: as rev 1 (the hook is the roles' agent's; nothing measured in a whole fight of the frame; no
painter's line; no word for B023's end).

## SIGNS LA1: Crank Wind and Hold Still, the two land-1 signatures no file held (Dec 3, 2026, 9:17 PM MT)

Branch agent/signs-la1 over main 7a5b39ce. The order: the lead's mail of 8:30 PM MT; the hook: the lead's
ruling of 8:39 PM MT (my sha rides the roles' agent's hook rev; I touch neither roles.ts nor its two table
tests nor tests/sound/owed.json). The rev is the commit that adds this section; its code is 2be1d7ef plus
four lines of one comment (bombardier-la1.ts, a plan line's number set right: ENEMIES-bosses.md l.159).

What it holds, a line a thing:
- src/sim/boss/marksman-la1.ts: Crank Wind (LA1-borderland-keep.md l.64 to l.70). `crankWind()` for
  `marksman(frame, [crankWind()])`. The Fan Volley's recovery starts the spin (`quarrel.crank_wind_s`); a rider
  within the Fall Back's range on a tick of the spin jams it: the role stands open for `quarrel.jam_open_s`
  and B024 is said. Already within as the strike ends: the jam takes the recovery's place. The spin is over
  when a Tracking Burst's tell or the Reload begins. State: fight.own['marksman.la1'] { left, jams, jammed };
  `crankSpins(fight)` for the picture.
- src/sim/boss/bombardier-la1.ts: Hold Still (l.92 to l.99). `holdStill()` for `bombardier(frame,
  [holdStill()])`. The ticks the horse has stood are counted every tick. A throw of a Keg Lob that comes after
  `badger.still_s` stood is lost (B033): the first throw by `staggers` on the wind-up's last tick (nothing is
  drawn; the keg is dropped at once); a later throw by `rings` answering none (the kit cancels it and those
  after, the rings drawn burst), then `recovers` drops the keg. The drop: B034, B540, open for
  `badger.singed_paw_open_s`, no blast. State: fight.own['bombardier.la1'] { x, y, still, lost, drops, dropped }.
- tests/sim/boss/marksman-la1.test.ts, 17 tests; tests/sim/boss/bombardier-la1.test.ts, 15 tests: one test a
  clause (Sees, Happens, Can do, Never, Stronger form), the sounds, and an M9 line each. Each makes its role
  itself with the signature handed in. Expected numbers are read from the data (settings, kit cards).
- Neither signature lays a hazard, a ground mark or a box. M9 lines: in a loop with a jam (a dropped keg)
  every mark of the body is a kit card's of its land card, and none is first seen in the jam (the sniff, the
  stand).

RED FIRST. MEASURED 8:47 PM MT on 6098f6ed (tests and bare state): `npx vitest run
tests/sim/boss/marksman-la1.test.ts tests/sim/boss/bombardier-la1.test.ts`: 2 files, 30 tests, 23 failed, 7
passed. Green on 2be1d7ef: 2 files, 32 passed (two tests added with the code: a Freeze holds the spin; a
loss whose Keg Lob a Rise again breaks off owes no yelp). One test of mine was changed for its own fault: the
fumble's event carries a field more than the test listed (toEqual became length and toMatchObject).

MEASURED on 2be1d7ef:
- `npx tsc --noEmit`: exit 0.
- Quick list, `npx vitest run tests/sim/boss tests/engine-math.test.ts tests/no-clock.test.ts
  tests/sound/owed.test.ts`: 144 files, 142 passed, 2 failed; 2573 tests, 2547 passed, 7 failed, 10 skipped,
  9 todo.
- Whole, `nice -n 15 npm test` (8:53 to 9:13 PM MT, 1224.55 s): 748 files, 746 passed, 2 failed; 11359 tests,
  11291 passed, 7 failed, 1 expected fail, 51 skipped, 9 todo. The comment's four lines were edited while it
  ran (about 8:58 PM): the whole run's tree is 2be1d7ef with or without them; the two files, tsc, engine-math
  and no-clock were run again on the rev itself (below).

MEASURED 9:15 PM MT on the rev's code (cb960b7f; this section's later commit changes this file alone):
- `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/sim/boss/marksman-la1.test.ts tests/sim/boss/bombardier-la1.test.ts
  tests/engine-math.test.ts tests/no-clock.test.ts tests/sound/owed.test.ts`: 5 files passed, 54 tests passed.
- `npm run build`: "dist/ holds 3341 files, 94090418 bytes".

THE RED I EXPECT, two files and not the one I named at 8:41 PM: all seven are of the two files not being
handed in roles.ts, in the roles' agent's two tests:
- tests/sim/boss/roles-table.test.ts, 4 tests: l.78 (a file of an unknown word), l.86 (handed to no role),
  l.98 twice (one test a file).
- tests/sim/boss/roles-wired.test.ts, 3 tests: l.87 (watches every signature file), l.92 twice (one test a
  file).
The roles' agent's word (J2, 8:59 PM MT): its hook rev holds my sha and adds, red first, the hand in
roles.ts, the two words and the keepers in both tests, and the fall of owed.json.

SOUND (named to the sound agent, 8:54 PM MT). Said here by `sayMoment`: B024 quarrel_fumble on the jam's tick;
B033 badger_sniff on the tick of the loss; B034 badger_yelp and B540 fuse_sputter on the tick of the drop.
Not said here: B023 quarrel_crank_clatter, the data's pair with the Fan Volley's recovery beat. STATED
(index.ts playingOf, stoodFor): in a jam that takes the recovery's place no recovery beat is said, so B023
is silent there; UNKNOWN by measure until the hook. The four lines of tests/sound/owed.json that fall with
the hook: "B024 bossBeat enemy_la1_brigand_quarrelmaster|B024", "B033 bossBeat enemy_la1_powder_badger|B033",
"B034 bossBeat enemy_la1_powder_badger|B034", "B540 bossBeat enemy_la1_powder_badger|B540".

PICKS, seven, each in its file with the plan's file and line:
- marksman-la1.ts l.62: the spin is the Fan's recovery's and the rest's; an attack's tell or the Reload ends
  it (card l.65 names the time alone; l.68, l.59, l.53).
- marksman-la1.ts l.80: "within 2.5 L" (card l.66) is read as the Fall Back's own When (kit card M3,
  ENEMIES-bosses.md l.335): the settings name no length for the jam.
- marksman-la1.ts l.122: the spin's first tick is the recovery's first tick (card l.59; cues.tsv B023).
- marksman-la1.ts l.136: the spin is counted on the ticks the role is not held by a Freeze (LR67, role.ts).
- bombardier-la1.ts l.85: the sputter is said on the yelp's tick (cues.tsv B540 names no time between).
- bombardier-la1.ts l.112: "stood still" is a place unchanged from one tick to the next (card l.94, l.95).
- bombardier-la1.ts l.134: the keg is dropped when the rings drawn have burst, at once where none is drawn
  (card l.94 names no time of the sniffing).

NOT DONE:
- The hook (roles.ts, the two table tests, owed.json): the roles' agent's.
- Nothing is measured in a whole fight of the frame (the game, the bots): the files play only where a test
  hands them in.
- The picture: the spinning crank, the hoof-dust, the hunting ears, the sniff and the paw have no painter's
  line; the state they are read from is named above.
- B023's end ("the sound ends when the window ends", cues.tsv): no word is said for it; sound-ends.json
  pairs none.
- The merge of the landed t36: when the lead mails it.

QUESTIONS, each with my pick:
1. The first throw lost: how long does it sniff before the yelp? My pick: no time (sniff, yelp, sputter on one
   tick), the easiest to undo. The other reading (it holds the keg for the throw's tell) needs a door of the
   role's: a stand that opens after a time.
2. The jam's range: the card writes 2.5 L and no setting names it. My pick: the Fall Back's When (M3). The
   other: a setting of its own in the data (the plan's, not mine).

## OWED O26: the hand-in, the whole runs on the landed main and on the trial's tip (Dec 3, 2026, 4:12 PM MT)

It lands through the first weapons agent's sha: WEAPONS 13, code 504a0670 (C's word, 4:05 PM MT: my file
tests/sim/weapons/fire_beat.test.ts taken unchanged in its f71c3732). The section below says what the file is.
MEASURED: `git diff --stat origin/agent/weapons HEAD -- src tests` on my 5d5b670a against C's b015c8b6: empty.

Whole runs, MEASURED by me, niced (nice -n 15), one at a time:
- On 5d5b670a (my branch: main f7c9f80a, T33D landed, + C's f71c3732 + my file), 3:31 to 3:50 PM MT:
  `npm test` exit 0, 657 files passed, 0 failed; 10,163 passed, 1 expected fail, 47 skipped, 14 todo.
  `npx tsc --noEmit` exit 0. `npm run build` exit 0 (dist/ holds 3302 files).
- On a scratch never pushed, 309aa87f, parents trial/t34 5e001e6f and my 5d5b670a (the lead's mail of 3:40 PM
  MT), 3:51 to 4:10 PM MT: `npm test` exit 0, 708 files passed, 0 failed; 10,864 passed, 1 expected fail,
  47 skipped, 13 todo. `npx tsc --noEmit` exit 0. `npm run build` exit 0 (dist/ holds 3338 files).
  C's own whole run on trial/t34 5e001e6f + 504a0670 gave the same files and passed counts (STATED, its mail).

The tsc errors named below (C's head on main 3717e06c) are gone on the landed main: tsc exits 0 on both trees.

PICKS: none new. NOT DONE: nothing of this order. QUESTIONS: none.

## OWED O26 and O27: `weaponFired` and my six files; one test file (Dec 3, 2026, 3:11 PM MT)

The lead's order of 2:51 PM MT (work/OWED.md rev 15, origin/agent/phase2-map 71372bdb, my section).

O26, in one line: it does NOT stand on main 3717e06c. Each of my six weapon files says `weaponFired` through
the first weapons agent's frame, and has since CONTRACT 3 came to main (4d7e88cd) and WEAPONS 5/6 (T30).
- MEASURED (`git show origin/main:src/sim/weapons/<file> | rg -c "beat\(f,"`): saints_ray 1, rime_glaive 2,
  rune_stones 5, storm_falcons 3, stormward_snares 2, the_wild_hunt 0 (it says its beats through `cycle` and
  the Falcons' `flock`).
- MEASURED (`rg -n "cycle\(|dropOnCooldown\(|flock\("`): saints_ray l.37, rime_glaive l.68, rune_stones
  l.204 and the_wild_hunt l.166 call `cycle` with its default beat `fire`; stormward_snares l.139 calls
  iron_snares' `dropOnCooldown` (which calls `cycle`); storm_falcons says `fire` in `flock` (l.231).
- STATED (read): frame.ts `beat` emits the event with no switch; events.ts names `weaponFired` in EVENT_TYPES.
- The gap that did stand: contract3.test.ts counts `fire` against the slot's count of attacks for the first
  agent's weapons, for the Falcons and for the Hunt, and not for my other four. The new file closes it.

What the rev holds: one new file, tests/sim/weapons/fire_beat.test.ts, 17 tests. No file of src/ is changed.
- Each of the six (first and last rank; the two fusions): it says `fire`, and every beat names the slot's item,
  its index in the build and its form.
- saints_ray, rime_glaive, rune_stones (first and last rank) and stormward_snares: the count of `fire` equals
  `slot.own['attackNo']` (asserted past nothing), and each `fire` is where the knight stands. The count is the
  slot's own (C's word of 2:57 PM MT: it is the count its pattern means, where the weapon calls `cycle` with
  the default name; all four do, lines above). No number is typed; the span and the foe's place are settings.
- Its helpers (`watch`, `span`, `carried`) are its own; nothing of contract3.test.ts is exported or copied.

Red before, MEASURED. The test is green on main as it stands (O26 does not stand), so red was shown by two
controls, each restored after (`git status --short` clean but for the new file):
- frame.ts `beat` made to emit nothing: `npx vitest run tests/sim/weapons/fire_beat.test.ts` 17 failed of 17
  (run on a6bf9aaf, main 3717e06c merged, and again on that with C's 27f3970b merged).
- rune_stones.ts l.204 made to say a second `fire` in the same call: 2 failed (rune_stones, Rank 1 and
  Evolved, the count test), 15 passed.

MEASURED on the commit's tree (a6bf9aaf + merge of origin/agent/weapons 27f3970b + the file), 3:02 to 3:10 PM:
- `npx vitest run tests/sim/weapons/fire_beat.test.ts`: 1 file, 17 passed, 0 failed.
- `nice -n 15 npx vitest run tests/sim/weapons tests/engine-math.test.ts tests/no-clock.test.ts`: 62 files,
  1406 passed, 0 failed, 1 skipped. (On a6bf9aaf + the file, before C's merge: 62 files, 1361 passed, 1 skipped.)
- `npx tsc --noEmit`: exit 1, three errors, none in a file of the weapons: src/scenes/level/model.ts l.1266
  (AnyShape) and tests/sim/boss/warlord-ride.ts l.182, l.187. They come of CONTRACT 3B (in C's head) meeting
  main's files before T33 lands; STATED: origin/trial/t33d changes both files (`git diff --stat`). On a6bf9aaf
  alone tsc exits 0 (MEASURED 2:53 PM). So this sha is for C only, and no hand-in to the lead rides on it.
- NOT RUN: a whole `npm test`, `npm run build`. They are owed on the landed main (the lead's order) and wait
  for the lead's mail of the T33 tip.

O27: answered by the lead (2:51 PM MT): my pick stands, the Stormward's snared spot as the code has it.

How it lands: through the first weapons agent's sha (C's word, 2:57 PM MT), as before.

PICKS: none new. QUESTIONS: none.

## CONTRACT 3 on T26: stopsShots for the Glaive, the Stones and the Hunt's arrows; two shapes (Dec 3, 2026, 5:06 AM MT)

The rev is the commit that adds this section. It holds main 4d7e88cd (T26) and origin/agent/weapons 406bb517
(C's cut of CONTRACT 3: frame.ts `beat`, `show`, `shotStop`, `contract3Events`; C's fills of my six files).
Three merges, none with a conflict. No whole `npm test` on it: C's whole run held the two cores (C's word of
4:53 and 5:02 AM MT: my own files and tsc only); C carries the rev in WEAPONS 5 and runs it whole there.

What is mine in it (four files of src/sim/weapons, one new test file; frame.ts and contract3.test.ts untouched):
- rime_glaive.ts: a barrier with `stopsShots` ends a glaive at its near edge, on the out leg and the back leg
  alike. What stood in the stretch before the edge is hit, nothing past it; the glaive is gone there, says the
  beat `end` at the edge (`last` true when no glaive of the weapon flies after it) and is not caught.
- rune_stones.ts: the same barrier ends a stone in flight at its near edge and the stone says `end` there. It
  does not turn at the barrier as at the box's edge, and a hit in that last stretch turns it to no next foe; a
  hit there with nowhere to go still pays its returns (a return is no flight).
- the_wild_hunt.ts: its arrows end at the barrier's near edge as the Longbow's; each arrow is now a shape in
  flight (a capsule from where it was to where it is, one id for its flight, under the fusion's id).
- storm_falcons.ts: the Storm Eagles' lightning is said as a circle of its own radius on the tick it strikes
  (C's cut had the dive's circle only; the scene had no way to the lightning's radius).
- tests/sim/weapons/stops_shots.test.ts, 17 tests: each of the three with a barrier that stops shots, with one
  whose flag is false and with one that has none (the last two give the same facts); the Ray and the Falcons
  behind such a barrier do what they do with none (hits, beats and shapes equal); the Hunt's dives strike
  behind it while its arrows end at it; the arrows' shapes tick after tick; the lightning's circle.

PICKS, three new, each in its file with the plan's file and line (game-plan/ENEMIES-behaviours.md l.564:
"Straight floor-level projectiles from either side, including the rider's arrows, terminate at the near edge
with a small sand puff, no bounce or penetration; area spells and explicitly airborne travel keep their card
rules"). The line names the arrows and no other weapon:
1. rime_glaive.ts: the glaive is such a shot and is gone at the edge. I had mailed C "it turns back at the
   near edge"; on reading the line's own words ("terminate", "no bounce") I took the reading that invents no
   turn. To undo: one line, named in the comment (the out leg then ends at the edge and the glaive comes home).
2. rune_stones.ts: the stone is such a shot and ends at the edge. I had mailed C "it turns as at the box's
   edge"; the line says "no bounce". To undo: turn it by the barrier's normal in place of ending it.
3. the_wild_hunt.ts: a homing arrow is the rider's arrow, each tick's stretch straight; it ends at the edge.
MEASURED `rg -o PICK` on my six files: saints_ray 2, rime_glaive 3, rune_stones 6, storm_falcons 9 (8 mine,
1 C's: `quiet`), the_wild_hunt 6, stormward_snares 4.

For C (frame.ts is C's): the PICK in the comment of `shotStop` (frame.ts l.176 to l.178) says "of the weapons'
shots the Longbow's arrows alone are straight floor-level shots. The Wild Hunt's arrows curve, a hatchet, a
glaive and a stone are thrown and turn". With this rev three of those read `shotStop`; the comment wants a mend.

C's fills of my six files, read line by line (STATED): nothing found wrong. The beats: ray `end`; glaive
`catch`; stones `bounce` (a turn, a box edge, a return of LR78 by game-plan/SOUND.md l.313) and `end`;
falcons `summon`, `fire`, `land`; the Hunt `quiet`; Stormward `jump` (a jump and a return, SOUND.md l.311).
One thing missing, added: the lightning's circle above.

MEASURED (5:04 AM MT, on the tree of this rev before this file was added):
- `npx tsc --noEmit`: exit 0.
- `npx vitest run` on stops_shots, contract3, the unit and real test of each of my six, engine-math: Test
  Files 15 passed (15); Tests 514 passed (514).
NOT MEASURED on this rev: the whole `npm test`, `npm run build`.

## ON T22 — rev 6376fe8, then a comment's mend + this file (Dec 3, 2026, 3:28 AM MT)

6376fe8 = 7e13f09 + merge of origin/main fa0ae7a (T22 LANDED). No conflict; origin/agent/weapons had nothing
new (778be87, already in). On top, one commit: the comment of tests/sim/weapons/stormward_snares.real.test.ts
set right (no assertion changed), and this file.

MEASURED on 6376fe8:

- `npm test`, 3:16 to 3:25 AM MT: exit 0; Test Files 258: 257 passed, 0 failed, 1 skipped; Tests 3650: 3607 passed, 0 failed, 43 skipped.
- `npx tsc --noEmit`, 3:26 AM MT: exit 0. `npm run build`, 3:26 AM MT: exit 0; dist/ 702 files, 14.21 MiB.
- The two fusions' rides again, 3:26 AM MT (`RIDE_FACTS=/tmp/f.txt npx vitest run tests/sim/weapons/the_wild_hunt.real.test.ts tests/sim/weapons/stormward_snares.real.test.ts`: 2 files, 2 passed). The rider's rules changed in t22, and the rides with them:
  - the_wild_hunt fusion: fight at tick 18180, stopped at 18780; dealt 24146.7 (in the fight 1384.7, to the boss 1384.7); rider's health 80.0; an active second 78.40 of 308; replay true at 40 checkpoints.
  - stormward_snares fusion: fight at tick 18180, stopped at 18780; dealt 15294.0 (in the fight 122.8, to the boss 122.8); rider's health 86.1; an active second 65.08 of 235; replay true at 43 checkpoints.
- So Stormward Snares now strikes the boss in the real loop (122.8), where on c2a144d it dealt nothing in the fight. The test asserted neither way and still does; its comment said the boss walks over no snare, which was true of one ride only, and is set right. After the mend, 3:27 AM MT: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/weapons/stormward_snares.real.test.ts tests/engine-math.test.ts`: 2 files, 15 passed. The whole npm test was NOT run again after the comment's mend (a comment alone changed).

## ON BATCH 1 — rev b9d0426 + this file (Dec 3, 2026, 3:05 AM MT)

b9d0426 = 6329ac4 + merge of origin/main d8ad8b5 (BATCH 1 LANDED) + merge of origin/agent/weapons 778be87
(the weapons agent's merge of my 6329ac4, three stand-ins' end, its mend of real_ride.ts's `marks`). Both
merges had no conflict; I mended nothing and changed no file of mine.

MEASURED on b9d0426:

- `npm test`, 2:55 to 3:04 AM MT: exit 0; Test Files 250: 250 passed, 0 failed; Tests 3552: 3518 passed, 0 failed, 34 skipped.
- `npx tsc --noEmit`, 3:04 AM MT: exit 0. `npm run build`, 3:04 AM MT: exit 0; dist/ 702 files, 14.20 MiB.

STATED: the readers' guesses of the weapons that give way to DV15's views are in the weapons agent's
src/sim/weapons/plan_words.ts; my files read through it (`planWord`) and through `proseNumber`, and hold no
reader of their own. No change of mine is owed for DV15 until that file's names move.

## A real ride a fusion — rev c2a144d + this file (Dec 3, 2026, 2:49 AM MT)

c2a144d = 656230e + merge of origin/agent/weapons 3c180de (the weapons agent's real_ride.ts that takes a
fusion; it holds main d396035) + two new files of mine, nothing else:

- `tests/sim/weapons/the_wild_hunt.real.test.ts`
- `tests/sim/weapons/stormward_snares.real.test.ts`

Both to the frame of the weapons agent's frostfire_maelstrom.real.test.ts: the fusion owned from the start at
the rank cap in the form 'fusion', the first level to the first fight and a checkpoint's time into it.

MEASURED on c2a144d:

- `npm test`, 2:39 to 2:48 AM MT: Test Files 215: 215 passed, 0 failed; Tests 3124: 3089 passed, 0 failed, 35 skipped.
- `npx tsc --noEmit`, 2:49 AM MT: exit 0. `npm run build`, 2:49 AM MT: exit 0; dist/ 698 files.
- The two rides alone, 2:38 AM MT (`RIDE_FACTS=/tmp/f.txt npx vitest run tests/sim/weapons/the_wild_hunt.real.test.ts tests/sim/weapons/stormward_snares.real.test.ts tests/engine-math.test.ts`: 3 files, 16 passed). The facts lines:
  - the_wild_hunt fusion: fight at tick 18180, stopped at 18780; rank 5, 4 weapons; dealt 24248.0 (in the fight 1324.6, to the boss 1324.6); rider's health 70.0; a second 77.47, an active second 78.47 of 309; row 101.9/137.9; replay true at 40 checkpoints.
  - stormward_snares fusion: fight at tick 18180, stopped at 18780; rank 5, 4 weapons; dealt 14573.2 (in the fight 0.0, to the boss 0.0); rider's health 86.2; a second 46.56, an active second 65.64 of 222; row 61.7/190.3; replay true at 45 checkpoints.

Stormward Snares deals nothing in this ride's fight, and its test does not ask it to (named in the test).
MEASURED 2:36 AM MT by a throwaway test that printed the fight (not committed): from the fight's third second
the knight stands still at x -39.03 facing the boss, whose centre is at x -39.47 (hurt radius 0.8 L); the
snares fall behind him at x -38.2, -37.3, -36.4; the nearest is 1.27 L from the boss's centre and springs at
1.2 L (trigger 0.4 L + hurt radius 0.8 L), so it is 0.07 L short, and the boss is the one body on the field.
In the same throwaway run the Iron Snares at rank 1 stood 0.36 L past the boss, its snare 1.16 L from the
boss's centre, and sprang. So whether the boss is struck there hangs on where the knight comes to stand; the
test asserts neither that it is nor that it is not. That a boss on a snare takes the snap, the bolt and its
returns is held in stormward_snares.test.ts on the test's own bodies, not in the real loop (STATED).

One fault found, not mended (the file is not mine to touch now): real_ride.ts reads `own['marks']` of the
ridden weapon as the Blight Curse's list of bodies; The Wild Hunt keeps its own marks under the same key in
another shape, so its facts line prints `removedCursed 2103`, a number that means nothing. No assertion reads
it. My pick: I rename The Wild Hunt's key (one word in the_wild_hunt.ts and its test) when the weapons agent
says I may touch the file.

## ON T21 — rev 260c0c5 + this file (Dec 3, 2026, 2:19 AM MT)

260c0c5 = 97ddf21 + merge of origin/main d396035 (T21 LANDED). The merge had no conflict; I mended nothing.
No file of mine changed. src/data/MANIFEST.json is main's (MEASURED: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json` prints nothing).

MEASURED on 260c0c5:

- `npm test`, 2:09 to 2:18 AM MT: Test Files 210: 210 passed, 0 failed; Tests 3116: 3081 passed, 0 failed, 35 skipped.
- `tests/sim/integration/run-wall.test.ts`, red on 1b09fe5, is green here (it is one of the 210).
- `npx tsc --noEmit`, 2:18 AM MT: exit 0.
- `npm run build`, 2:18 AM MT: exit 0; dist/ 698 files, 13.08 MiB; 0 paths not relative; 0 outside addresses.

Why run-wall was red before (MEASURED 1:32 AM MT): it passed in my clone on main b9888f8 and f878077 (13 passed,
4 skipped) and failed on 1b09fe5, which held b9888f8. The files 1b09fe5 held beyond main were the weapons'
(src/sim/weapons, tests/sim/weapons). Which of them moved the ride was not looked for (UNKNOWN).

NOT DONE at this rev, as below: a real ride a fusion (done since, see above).

## WEAPONS-2, C2 + C3 — rev 1b09fe5 + this file (Dec 3, 2026, 1:26 AM MT)

Branch agent/weapons-2. 1b09fe5 = my Stormward Snares b01fe1b + merge of origin/agent/weapons 679cb94 (the
weapons agent's Cathedral of Dawn and its merge of my b01fe1b) + merge of origin/main b9888f8. The weapons
agent has merged all of my work up to b01fe1b into agent/weapons (679cb94). The commit on top of 1b09fe5 holds
this file alone. src/data/MANIFEST.json is not moved (MEASURED: `git diff --stat b2d80f9 HEAD -- src/data/MANIFEST.json` prints nothing).

### What the rev holds of mine

C2, four weapons, ranks 1 to 5 and the evolved form, one new file each (commits 6ce22b8, df48168, 2ebdad8, 866caa2):

- `src/sim/weapons/saints_ray.ts` (Saint's Ray, its evolved form), `tests/sim/weapons/saints_ray.test.ts`, `saints_ray.real.test.ts`
- `src/sim/weapons/rime_glaive.ts`, `tests/sim/weapons/rime_glaive.test.ts`, `rime_glaive.real.test.ts`
- `src/sim/weapons/rune_stones.ts`, `tests/sim/weapons/rune_stones.test.ts`, `rune_stones.real.test.ts`
- `src/sim/weapons/storm_falcons.ts`, `tests/sim/weapons/storm_falcons.test.ts`, `storm_falcons.real.test.ts`
- `src/sim/weapons/registry.ts`: one import and one LIST line a weapon.

C3, my two fusions of the split with the weapons agent (it wrote Cathedral of Dawn and Frostfire Maelstrom):

- `src/sim/weapons/the_wild_hunt.ts` (Storm Falcons + Longbow), `tests/sim/weapons/the_wild_hunt.test.ts` (b9c8865).
  For it storm_falcons.ts exports `Flock` and `flock(f, spec)`; the Falcons' own tick is one call of it. No rule of the Falcons changed (MEASURED: its 53 tests pass, below).
- `src/sim/weapons/stormward_snares.ts` (Thunder Bell + Iron Snares), `tests/sim/weapons/stormward_snares.test.ts` (b01fe1b).
  It imports of iron_snares.ts only `dropOnCooldown`, `spring` and the type `Snare`; no rule of the snare is copied.
- `src/sim/weapons/registry.ts`: one import and one LIST line a fusion. `tests/sim/weapons/registry.test.ts`: my two ids off `NOT_YET` (the list is empty at 1b09fe5).

Files that stood before Wave 0 and that I edited: registry.ts and registry.test.ts (named by the mails), and nothing else. The weapons agent added `export` to `inBeam` in my saints_ray.ts for its Cathedral (its commit c824f62; agreed).

### MEASURED

- `npm test` on 1b09fe5, 1:20 to 1:25 AM MT: Test Files 184: 183 passed, 1 failed; Tests 2751: 2718 passed, 1 failed, 32 skipped.
- The one failure: `tests/sim/integration/run-wall.test.ts` "in a real fight a push meets the ring's wall" (`expected 0 to be greater than 0`). MEASURED 1:18 AM MT that it fails the same way before any Phase 2 weapon: `git checkout b2d80f9 && npx vitest run tests/sim/integration/run-wall.test.ts`: 1 failed, 12 passed, 4 skipped. Not of the weapons. I did not look for its cause (UNKNOWN).
- `npx tsc --noEmit` on 1b09fe5, 1:25 AM MT: exit 0.
- `npm run build` on 1b09fe5, 1:25 AM MT: exit 0; dist/ 698 files, 13.06 MiB; 0 paths not relative; 0 outside addresses.
- My ten test files, 1:20 AM MT, on b01fe1b (`npx vitest run tests/sim/weapons/{saints_ray,rime_glaive,rune_stones,storm_falcons,the_wild_hunt,stormward_snares} --reporter=json`): saints_ray 40, rime_glaive 48, rune_stones 63, storm_falcons 53, the_wild_hunt 19, stormward_snares 21, each `.real.test.ts` 2; 252 passed, 0 failed.
- The check rows the tests hold: each C2 weapon's `One target` and `Crowd` for ranks 1 to 5 and the evolved row; The Wild Hunt and Stormward Snares their fusion row's `One target`, `Crowd` and `Boss in reach` (Stormward: 61.7, 190.3, 65.9; the returns of LR78 are counted in `Boss in reach` alone, as check_weapons.py does).
- The real rides of C2 (the `.real.test.ts` files; the lines below are what the rides printed at 12:30 to 12:49 AM MT, kept in /tmp/p2_*.txt; the rides ran again inside the npm test above and passed, but I did not read their printed numbers again). All eight: fight at tick 18180, stopped at 18780, replay true.
  - Saint's Ray: base dealt 3516.5 (to the boss 73.4); evolved 25833.1 (431.8).
  - Rime Glaive: base 3615.6 (99.4); evolved 6376.1 (931.5).
  - Rune Stones: base 3828.2 (75.4); evolved 14920.2 (350.4).
  - Storm Falcons: base 4777.6 (172.8); evolved 11109.4 (779.2).

### PICKS (26 marked `PICK` in code; MEASURED by `rg -o PICK <file> | wc -l`)

The weapons agent's mail to the lead counts 25 (C2 16); my count of the markers in storm_falcons.ts is 8, which makes C2 17.

- `src/sim/weapons/saints_ray.ts` (2): the attack's end is the sweep's own length (BALANCE-weapons.md l.871, l.139); for a guard a beam's pass is a direct hit from the knight's place (l.845).
- `src/sim/weapons/rime_glaive.ts` (2): a spare glaive of Quiver flies at the nearest again (l.539); the guard's place of a hit is where the glaive's stretch of this tick began (the manager's ruling of Dec 2, Part 1 point 1).
- `src/sim/weapons/rune_stones.ts` (5): one stone's fan spacing is the two stones' (BALANCE-build.md l.24); Quiver's extras take the left edge first (l.24); a stone passing through a body on its list lands no hit, the returns alone pay (BALANCE-weapons.md l.105, l.100); the guard's place of a hit (the same ruling); the 10 x 10 L box goes with the knight (l.703, l.714).
- `src/sim/weapons/storm_falcons.ts` (8): a round in which every foe has its two dives goes at the strongest again (l.769); a falcon waits at its even share of the circle, the turning is the picture's (l.137, l.766); a dive whose target is gone strikes where it last stood (l.137); a falcon is free when its strike ends (l.137); the guard's place of a hit (the same ruling); the dive's Shock is laid after its hits and lightning of the tick (l.771, BALANCE-build.md l.88); the first round starts on the first tick carried (l.71); a falcon Quiver added calls no lightning (BALANCE-build.md l.24).
- `src/sim/weapons/the_wild_hunt.ts` (5; BALANCE-weapons.md l.1121, l.1122): the settings the fusion's row does not name are its parents' (w_falcons_*, w_longbow_range_L, _arrow_radius_L, _windup_s, _anim_s); every dive lays Shock; the mark is laid on the tick the dive strikes, on a target still standing, and a later dive starts its time again; while a marked foe is in reach every arrow goes at marked foes (nearest first, in turn, spares at the nearest marked again), else the Longbow's rule; an arrow homes on its foe until it has hit it or it is gone, then flies straight.
- `src/sim/weapons/stormward_snares.ts` (4; l.1106, l.1107, l.1593, l.1239): "the snared spot" is the place of the foe that sprang the snare (the trigger circle, 0.4 L, is wider than the bolt's strike circle, 0.35 L, so a bolt on the snare's own place would miss the foe that sprang it); the strike circle and its span are the Bell's, sized by Area; every bolt hit and jump lays Shock, a return none; the Bleed time, which the fusion's row does not set, is the Snares' at their last rank.

### Limits of the proof (STATED)

- Stormward's `Crowd` test follows the frame's way (helper.ts `crowdReads`, iron_snares.test.ts `followed`): a clump of foes on one spot, so every foe is inside the bolt's strike circle and the jumps play no part in that reading. The jumps are held by the behaviour tests (two jumps a gap apart, the range from the body last hit, the returns). A crowd spread so that the bolt chains was not measured against the column (UNKNOWN).
- The real-ride tests assert what a ride must hold, not what one ride happened to give.

### NOT DONE

- No `.real.test.ts` for a fusion: tests/sim/weapons/real_ride.ts `ride()` reads `checkRows(item)`, which has no fusion row, and that file stood before Wave 0. The weapons agent reads the order as asking it of C1 and C2 only, and lists it NOT DONE too.
- `weaponFired` is emitted by no weapon file (it is a contract-3 item; mailed to the mapper at 12:31 AM MT).
- The five stand-ins of mutation.ts: the weapons agent's, after T21 LANDED.

### Questions, each with my pick

1. A real ride for each fusion: wanted? My pick: yes, after T21 LANDED, by one small change of real_ride.ts (a fusion's row by `fusionRow`), written by whoever owns that file.
2. Stormward's "snared spot": the foe that sprang the snare, or the snare's own place? My pick stands in code (the foe); to undo it is one line of `call` in stormward_snares.ts.
