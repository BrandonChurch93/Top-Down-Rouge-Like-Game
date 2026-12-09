# Land 3 (Blighted Mire): the team's notes

The team of Land 3 is the agent /root/boss_roles_builder (woken as such by the lead's mail of 1:51 PM MT,
Dec 9, 2026). Its line: agent/land-3. Newest on top. A figure is MEASURED where a named command or test
gave it, STATED where a probe of mine gave it (no probe is committed), UNKNOWN where nothing did.

## LAND-3 r3: the differences carried as expected fails, a green head for a round (3:48 PM MT, Dec 9, 2026)

By the lead's mail ld3d of 3:42 PM (rule R47 for every land, ruled 3:41 PM: "a land head rides a round only
green"), which changes his YES of 2:55 PM under r2 below. One sha over r2's
735ff4f891c9f36db3768198b47c73c661f24b02; main is not merged anew.

### What moved

- tests/lands/la3/giant-leech-bile.test.ts: the two clauses of D1 are `it.fails`, named "EXPECTED FAIL D1 (game-plan/boss-cards/LA3-blighted-mire.md l.200, ENEMIES-bosses.md l.612; the cure is enemies_builder's): ..." and "EXPECTED FAIL D1 (game-plan/boss-cards/LA3-blighted-mire.md l.200, ENEMIES-behaviours.md l.548 to l.557; the cure is enemies_builder's): ...", in the form Land 2 wrote (its tests/lands/la2/level.ts at 3587cc70, owedName, read by gh api raw, no fetch). What each holds did not move; "the ride is the case" stays a plain test, so the expected fails fail for their own reason: the giant fights alone and completes his cut.
- tests/lands/la3/first-meetings.test.ts: the two clauses of D3 are `it.fails.each` over the cells written in another order than the roster (`parted`, worked out from the data: today level 4 alone; no level is typed), named "EXPECTED FAIL D3 (game-plan/ENEMIES-behaviours.md l.703, l.709, l.646; the cure is enemies_builder's, the director): level %i ...". The first clause on every other cell of the land is a plain test as before (5 of them, green).
- tests/tools/skips.list.ts (lent by the rule: "each place has its row in tests/tools/skips.list.ts in the same sha"): 4 rows, as `node tools/skips.mjs --rows` prints the places; owner enemies_builder (the owner of the cure); lifts: the cure by its file and plan lines, the difference of this report, and the keeper's row of it. A note of the adding stands in the file's head as the others do.
- How a cure flips one is written in the head of each test file: `it` for `it.fails` (`it.each` for `it.fails.each`), the words "EXPECTED FAIL Dn (...): " off the name, the row out of the list; vitest reds an expected fail that passes until that is done.

### MEASURED (each alone, `pgrep` 0 before each; the tree is the one committed, this entry apart)

- `node tools/skips.mjs --check`: exit 0. "tests/ holds 142 places ... in 90 files of 2571 read: 12 skip, 60 skipIf, 32 runIf, 18 todo, 20 fails"; "the kept list ... holds 142 rows"; "PASS: the kept list holds every one, and every row of it stands in the code". Before this rev: 138 places, 138 rows, 16 fails.
- `GIT_NO_LAZY_FETCH=1 npx vitest run tests/lands/la3 tests/tools/skips.test.ts`, 3:45:33 to 3:46:30 PM, exit 0: 4 files passed, 30 tests: 26 passed, 4 expected fail, 0 failed, 0 skipped, 54.51 s. Of them my folder: 3 files, 16 tests, 12 passed and the 4 expected fails; the tool's own test: 14 passed.
- `npx tsc --noEmit -p .`, 3:46:37 to 3:46:55 PM: exit 0, 0 lines.
- `npm run build`, 3:46:55 to 3:47:40 PM: exit 0, "dist/ holds 1008 files, 156940522 bytes", paths not relative 0, outside addresses that could be loaded 0 (my clone holds the json of assets-src and not its paintings, as r2 says).
- NOT RUN: the whole `npm test` (T51); no ride anew (no src moved; the tables of r1 and r2 stand).
- Free disk: 6640 MB at 3:48 PM.

### Picks of this rev

1. The D3 clauses are expected fails only on the cells where the plan's order and the roster's part, found from the data; the other cells keep a plain test. Reason: a plain test that is green today must stay a guard, and no level number is typed.
2. `lifts` of the four rows names the cure and "the keeper's row of it" with no number. Reason: the rows went to the keeper at r1 and the newest pushed list (OWED rev 219, 874784f8) was written before them; I type no number I have not read. UNKNOWN: the rows' numbers.

### Answered by the lead (3:42 PM)

- Q1 (the Mud Lurker on one minute of the land): the pick stands, the plan as written, no test, the row with the keeper; Land 5 found the same of the Ice Burrower; the lead carries it to Brandon once, with the first played levels of the lands.
- The json of assets-src taken back: fine.

## LAND-3 r2: the differences, their failing tests, and the parts' lines (3:34 PM MT, Dec 9, 2026)

The tree measured: b0fc5c7879071df2184156dfe0aaf15c51358018 (r1's 805406d5 and the commit of the land's find)
with the two ride tables of this rev in the working tree. The sha handed in adds to it this report and those
two tables alone (three .md files; no test reads them), so no code of it is unmeasured. No src, bots, data,
config, plan or MANIFEST file is touched by this line; no stored ride moved; no boss land file is edited, so
the boss builder's head fac5da5b is NOT merged (the lead's guard of 2:01 PM asks it only before such an edit).

### MEASURED (each alone: no vitest, tsc or bots process of mine beside it, `pgrep` 0 before each)

- `GIT_NO_LAZY_FETCH=1 npx vitest run tests/lands/la3`, 3:28:38 to 3:29:35 PM: 3 files (1 passed, 2 failed), 16 tests: 12 passed, 4 failed, 0 skipped, 53.93 s. The 4 are the difference tests, red by design: D1's two, D3's two.
- The owners' tests of Land 3, read only (12 files: tests/sim/boss/{bombardier,breaker,marksman,runner,skylord,warlord}-la3.test.ts, tests/sim/boss/lords/baron-{cards,fight,front}.test.ts, tests/sim/enemies/lingering-bile.test.ts, tests/sim/enemies/elites/{bile-belly-troll,coven-mire-witch}.test.ts), 3:29:42 to 3:29:50 PM: 12 files passed, 220 tests passed, 0 failed, 0 skipped, 5.29 s.
- `npx tsc --noEmit -p .`: FIRST, 3:29:55 to 3:30:16 PM, exit 1, 75 lines, every one of tests/world/effects/* (17 files) reading a json of assets-src, a folder my sparse checkout had dropped at r1; `npm run build` then stopped there (3:30:21 to 3:30:40 PM, "build: FAIL at tsc"). No line was of tests/lands, src or bots. THEN I took back the json files of assets-src alone (one line more in my clone's own .git/info/sparse-checkout, `/assets-src/**/*.json`: 1,199 files, 21 MB; the paintings stay out, no fetch of a branch, nothing committed) and ran both again: tsc 3:31:08 to 3:31:27 PM, exit 0, 0 lines; `npm run build` 3:31:32 to 3:32:20 PM, exit 0, "dist/ holds 1008 files, 156940522 bytes", paths not relative 0, outside addresses that could be loaded 0. UNKNOWN: whether a clone that holds the paintings of assets-src builds another dist; the lead's trial in a fresh clone holds them.
- The rider `all`, 5 seeds a level: `node bots/levels.mjs --land 3 --windows wide --rider all --seeds 5 --jobs 2 --out tests/lands/la3/rides/levels-all.md`, niced, 2:42:32 to 3:19:52 PM, exit 0. I WORKED BESIDE IT (probes, a tsc, a vitest of my folder): its wall time is no measure of speed; its rows are rides of fixed seeds. Its build line reads cb3c3008a2, my head at its start; the commits made while it ran touch tests/ and work/ alone. Table below.
- The kept-alive test rider, ridden again on this tree with the riders' head under it: `node bots/levels.mjs --land 3 --windows wide --jobs 2 --out tests/lands/la3/rides/levels-kept-alive.md`, niced, 3:19:57 to 3:28:25 PM, exit 0, alone but for my reads of its log. Its head line now reads "The tree holds main 988badfc", build b0fc5c7879 (r1's table read a stale ref, said there). 10 of 10 levels clear, 0 throw; the ten rows are r1's, figure for figure.
- NOT RUN: the whole `npm test` (the lead's T51: no owner runs it before handing in). NOT RIDDEN: the rider `expected` (on Lands 2 to 8 he is today the rider none, by the riders builder's word: NOT RIDDEN AS THE PLAN MEANS HIM); any window but wide; the app's grant of the land's armour and mount at a run's end.
- Free disk: 6648 MB at 3:34 PM.

### The rider `all`, 5 seeds a level (tests/lands/la3/rides/levels-all.md)

"10 of 10 levels reach their own end (clear) in every ride; 0 do not. Of 50 rides, 50 reach the level's own
end, 0 end another way, 0 throw." So the land is ridable to its end by the plan's strongest rider on every
seed ridden, and by the rider none on 6 rides of 50 (r1's table): the two ends of the plan's riders; what
lies between is the rider expected, not ridden.

| Level | Seed 0: the end | Ticks | Waves | Elites | Fights won | Most alive, any of the 5 rides |
| --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | clear at 10:00 | 39349 | 10 of 10 | 5 of 5 | 2 of 2 | 122 |
| LA3.2 | clear at 10:00 | 39083 | 10 of 10 | 5 of 5 | 2 of 2 | 152 |
| LA3.3 | clear at 10:00 | 41289 | 10 of 10 | 5 of 5 | 3 of 3 | 138 |
| LA3.4 | clear at 10:00 | 40393 | 10 of 10 | 5 of 5 | 3 of 3 | 169 |
| LA3.5 | clear at 10:00 | 41919 | 10 of 10 | 5 of 5 | 3 of 3 | 141 |
| LA3.6 | clear at 10:00 | 43761 | 10 of 10 | 5 of 5 | 3 of 3 | 175 |
| LA3.7 | clear at 10:00 | 43962 | 10 of 10 | 5 of 5 | 2 of 3 | 174 |
| LA3.8 | clear at 10:00 | 46985 | 10 of 10 | 5 of 5 | 3 of 3 | 174 |
| LA3.9 | clear at 10:00 | 44576 | 10 of 10 | 5 of 5 | 3 of 3 | 162 |
| LA3.10 | clear at 15:00 | 66633 | 15 of 15 | 5 of 5 | 3 of 3 | 194 |

- Seed 0's ticks, waves, fights and sound cues equal the kept-alive's row for row: the rider all never came to the floor that keeps the test rider alive on that seed. The column Most alive differs because the table takes it over the level's rides (bots/levels-ride.ts l.910).
- Over the 50 rides the table counts: ringLocked 140, bossKilled 138, bossEscaped 2 (in 2 rides: the known kind, a Runner that rides out ends its fight with no kill; LA3.7's "2 of 3" is one of them), lordKilled 5 in 5 rides, eliteArrived 250, landRuleMet 50 in 50 rides, revived 0.
- The most bodies alive in any ride, 194 (LA3.10), lies under the caps of the row computer that the table itself prints beside it.

### The differences: each a failing test of tests/lands/la3/ and one line to the owner of the folder to be cured

| | The difference | The plan | The build on main 988badfc | The failing test | Told to |
| --- | --- | --- | --- | --- | --- |
| D1 | The Giant Marsh Leech lays no Lingering Bile | game-plan/boss-cards/LA3-blighted-mire.md l.200 ("A completed Giant Cut-in can leave the regular's pool at its actual landing point. Use the unscaled rule"); game-plan/ENEMIES-bosses.md l.612 (LR74: "it also carries its land's rule wherever its regular carries it ... Giant Marsh Leech (Lingering Bile)"); the rule itself, game-plan/ENEMIES-behaviours.md l.548 to l.557 | MEASURED by the test: in 60 s of the giant's fight of LA3.2, fought alone, he completes 20 Giant Cut-ins and 0 pools are laid. Read in the code: `carries()` of src/sim/enemies/landrule.ts admits the forms regular and elite alone, and the boss's frame ends the land rule's sequence in src/sim/boss/index.ts | tests/lands/la3/giant-leech-bile.test.ts: "a completed Giant Cut-in leaves the regular's pool: one at least over the ride" and "the giant's pool is the unscaled rule's: its ring, its tell, its live time, one Graze" (2 red; "the ride is the case" green) | enemies_builder (the cure, by his word of 1:58 PM: the land rule is his until the carve to src/sim/enemies/lands/la3.ts stands); boss_builder told, the giant's frame being his |
| D3 | Level 4 teaches the War Banner before the Flier | game-plan/ENEMIES-behaviours.md l.703 ("In each two-item cell the comma is order, not simultaneity"), the row of LA3 l.709 ("Flier, War Banner"), l.646 ("`Lesson A` means the first new regular role in that level's first-meeting entry ... `Lesson B` means the second") | MEASURED by the test, the real loop of LA3.4 from its first tick: the first War Banner arrives at tick 3647, the first Flier at tick 10806. Read in the code: src/sim/director/plan-of-level.ts takes the lessons in the roster's order of bodies (newRoles, lessonRoles), and the roster writes the Swamp Hag before the Plague Mosquito. STATED (my probe, no test of mine): the same on level 4 of Lands 1, 2 and 7 | tests/lands/la3/first-meetings.test.ts: "level 4 ("Flier, War Banner"): the director's lessons are the cell's, in the cell's order" and "level 4 ("Flier, War Banner") in the real loop: the first role of the cell arrives before the second" (2 red; the other levels' rows green) | enemies_builder (the director is his) |

The cures' state, by the enemies builder's mail of 3:25 PM (STATED, his word): D1's cure (the giants' snag and
pool) is in hand, one sha by 6:30 PM MT; D3's cure (the order of level 4's two new roles, all 8 lands, the
director) waits for the data's view on main. His carve stands and is handed to the lead, not yet on main
(e4963e9b80bae81e12df763e79f4c642c871e572 on agent/enemies-lands): the land's file is to be
src/sim/enemies/lands/la3.ts (Lingering Bile); until the lead opens the cures to the lands' teams a
difference stays a failing test here and one line to him. I fetched nothing of it.

A fault of mine, mended in this rev: the test of D3 and my lines of 2:4x PM cited the plan's "comma is order"
as l.692 / l.694; it is l.703 (the section's head l.701, the table's head l.705, the row of LA3 l.709). The
comments of the test are mended; what the test holds did not move. A correcting line went to enemies_builder
and to the keeper at 2:52 PM.

D2, a difference of the bots and no fault of the game (so no failing test of the land: the game is held
green, below): no rider of bots/run.mjs or of the plain bots/levels.mjs lays `RunStart.loan`, where the app
lays it at Ride (src/app/core.ts: `start.loan = loanAt(start.level, start.poolUnlocks)`). So no table of
LA3.3 in tests/lands/la3/rides/ shows the land's find, Plague Mire, in a first hand. One line to the riders'
builder at r1; the cure is his.

### Held green by a test of the land (no difference)

tests/lands/la3/find.test.ts, the land's find (GAME-PLAN-systems.md l.188, l.189; GAME-PLAN-exact-rules.md
l.67 E1 and l.69 E2), 4 tests green:

- the reveal schedule finds one weapon in the land, on the level the Store names for it (LA3 level 3);
- no other level of the land lends a weapon, and the find is lent no more once it is bought;
- THE REAL LOOP of that level with the start laid as the app lays it: the first hand opens with the find in
  its first place, a new weapon, marked as the place that met a guarantee, and once only;
- THE REAL LOOP with no loan in the start (as the bots lay it): the first hand does not hold the find.

### Read against the plan and found as the plan says (STATED: my probes and my reading, unless a test is named)

- The levels: ten rows of src/data/levels.json; the fights' order and clocks in the rides are the data's; the lord stands in level 10 alone and its length is the data's (the kept-alive table: 15 minutes ridden).
- The waves: the first meetings of levels 1 to 6 are the cells of ENEMIES-behaviours.md l.709 but for D3's order; the veteran trims from level 6; the elites' slots and the two named elites.
- The elites: the numbers of Acid Stampede, Belly Belch, Drowned Toll and Mire Grasp equal their cards in the probe (the third ring and the flank spill from level 6).
- The three giants: each plays its regular's attacks at the giant's size ("Giant Heavy" is the plan's own word of the role, ENEMIES-bosses.md l.610 and l.971); the one difference is D1.
- The six bosses: each has its role file and test of the boss builder (src/sim/boss/<role>-la3.ts, tests/sim/boss/<role>-la3.test.ts, six of each on main); the signatures were seen as beats with their marks.
- The lord: the phases, the six beats' shapes, `lordKilled` at his fall (the kept-alive ride of LA3.10); tests/sim/boss/lords/baron-*.test.ts are the lords builder's.
- The rule of the land: a regular's Cut-in, a Venom Toad's glob and a Bloat Corpse's Lit Fuse each leave the pool, and `landRuleMet` is said; the Broodmother splits into three; the Sapper's radius and the tougher tier's radius are the card's.
- The finds: Plague Mire (held by the test above); the data's `unlockOf` names the armour of the land and the Aurochs as the lord's, LA3 level 10. NOT PLAYED: the grant itself at the app's end of a run (src/app/settle.ts, the screens' builders').
- The tougher tier's health: the cards say a class up (ENEMIES-behaviours.md l.88, l.137, l.250, l.287, l.421, l.447; BALANCE.md l.230), and a tougher body of Land 3 keeps its plain class and health in my probe (STATED). NO DIFFERENCE IS RAISED: it is the lead's ruling of Dec 7, 2026, 9:22 AM MT, reading (a), written as a PICK at src/sim/enemies/index.ts l.1094 to l.1097 and src/sim/director/tier.ts l.10 to l.11 ("nothing of health, damage or experience moves with it"), with its way back named there. It reaches every land; it is said here once so that no team of a land raises it again.
- The helpers of the fights (the lead's rule of Dec 6: a helper of a beat enters on a mark told through the beat's tell). My probe of the 28 fights of the land, 120 s each, the knight standing: the Mosquito Queen's Fliers (4 of 4 in each of her 4 fights), the Bell-Captain's guards (6 of 6 in each of his 4) and the Giant Bog Drowned's Warcry Rally (6 of 6) each enter on a point of `BossFight.entryMarks` that was told before; the Ferryman's Bog Drowned and the Smuggler's two Marsh Leeches come through the ring wall with no mark, as their kits' own lines say (ENEMIES-bosses.md l.362 "called at the start of each loop in through the ring wall", l.546, l.107 "through the ring wall or on an entry mark"); the Colossus, the Hydra-Spawn and the two other giants bring none, nor the Baron (ENEMIES-lords.md l.213: "Helpers: None"; his first phase alone was seen in that probe, the knight dealing no harm).
- The Plague Mosquito is seen on level 2 before its lesson only as the Skylord's called helpers; the plan allows it (ENEMIES-behaviours.md l.703: "Main bosses and named elites can preview a mixed role outside the regular list").

### Questions that reach beyond my piece (to the lead, each with my pick)

- Q1, the wave rows: two bodies of the roster are met once in the land. The director's own resolved rows of the ten levels (STATED: my probe that prints `resolvedRows` of src/sim/director/plan-of-level.ts; Sw Swarmer, PF Pack Flanker, HS Heavy Shieldbearer, Sk Skirmisher, Sa Sapper, Sp Splitter, WB War Banner, Fl Flier, Bu Burrower; the Plunderer comes by the gold event, not by a row):

| Level | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | Sw | PF+Sw | Sw+PF | PF+Sw | Sw+PF | Sw+PF | Sw+PF | Sw+PF | Sw+PF | Sw+PF |
| LA3.2 | Sw | HS+Sw | Sw+PF | Sk+Sw | Sw+PF+Sk | Sw+HS | Sw+PF | Sw+PF | Sw+PF+Sk | Sw+HS |
| LA3.3 | Sw | Sa+Sw | Sw+PF | Sp+Sw | Sw+PF+Sk | Sw+HS | Sw+PF | Sw+PF | Sw+Sp+Sk | Sw+Sa |
| LA3.4 | Sw | WB+Sw | Sw+PF | Fl+Sw | Sw+PF+Sk | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |
| LA3.5 | Sw | Bu+Sw | Sw+PF | Sk+Sw | Sw+PF+Sa | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |
| LA3.6 | Sw | PF+Sw | Sw+PF | Sk+Sw | Sw+PF+Sa | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |
| LA3.7 | Sw | PF+Sw | Sw+PF | Sk+Sw | Sw+PF+Sa | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |
| LA3.8 | Sw | PF+Sw | Sw+PF | Sk+Sw | Sw+PF+Sa | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |
| LA3.9 | Sw | PF+Sw | Sw+PF | Sk+Sw | Sw+PF+Sa | Sw+HS | Sw+Fl+PF | Sw+PF | Sw+Sp+Sk | Sw+Fl |

  LA3.10 (15 minutes): 0:00 Sw, 1:00 PF+Sw, 2:00 Sw+PF, 3:00 Sk+Sw, 4:00 Sw+HS+PF, 5:00 Sw+HS, 6:00 Sw+Fl, 7:00 Sw+Sp, 8:00 Sw+Sk, 9:00 Sw+PF+Fl, 10:00 Sw+HS, 11:00 Sw+Fl, 12:00 Sw+WB, 13:00 Sw+Sk+Sp, 14:00 Sw+PF+Fl+WB.

  So the Mud Lurker (Burrower) arrives in one minute of the land, the lesson of level 5, and the Swamp Hag (War Banner) in the lesson of level 4 and in two minutes of level 10; levels 6 to 9 are one and the same row. It is the plan's own letter: in "Telegraphed Charger or Flier or Burrower" (ENEMIES-behaviours.md l.659, l.662, l.664) the Flier is tried first and was never in the block before, so the Burrower is never reached; in "Splitter or Summoner or War Banner" (l.661) the Splitter is. The build follows the slot rule (l.645); whether the plan means a body of the roster to be met once is the plan's question and reaches every land with a Flier and a Burrower. The lord's card leans on the Mud Lurker as a teacher (ENEMIES-lords.md l.214: "Read the Mud Lurker bubble ... the local Mud Lurker and Fen Hydra-Spawn teach moving around anticipation marks"). PICK: left as the plan's slot order gives; no test (no line is broken); a row to the keeper.
- F1 (r1, below): the Sapper's lesson minute of level 3. PICK: no test and no tuning; a row for the play review. ANSWERED by the lead at 2:55 PM: the pick stands, a row to the keeper, no number tuned (the row went at r1).
- The red tests. The four tests of D1 and D3 are plain failing tests: a main that takes this line before the cures is red by them. ANSWERED by the lead at 2:55 PM: YES, they stay plain failing tests and land with their cures in one head, so no main is red by them. So this rev, like r1, is not for a round until the cures stand with it.

### The old seat's rows the keeper moved to me (his rev 219, 2:50 PM: "your pick stands")

Read by gh api raw (no fetch). None is built now: the lead's order of 1:51 PM is Land 3. The picks, as they
were written, with their reasons:

- O417 (at R3's place the Fox leaves its trail to plant its feet though it has not shied; LA1's l.178 against l.575, the row's lines): PICK, as the row holds it: built as the cards read, each by its own line. The other way (R3 held back while the rider is on the trail ahead) changes the When of card R3, a word of the plan, and is not mine to take; nothing is built for it.
- O1091 (a share off the shared bar for each ring of one Lob, up to three; the second body open one tick late): PICK, as the row holds it: left as built. A share a ring is the card's letter (the manager read it so, BUILD-49) and a number to feel in play; tick for tick is one move in the role's file if it is ever ordered.
- O1441 (the escape bar's ticks, the todo of tests/sim/boss/runner.test.ts): PICK: the todo stands. The plan names no rate, and by the lead's standing word an unnamed number keeps its motion off behind a test marked todo.
- O1644 and O1840 (the Fox Plunder-Rider's Knife Flick: the knives leave the lanes' locked root behind him; the whole mount turned to the aim gallops backward, and the fox runs under the boss's bars): PICK: no build now, as the lead ruled O1644 on Dec 5; both are rows of how a strike looks and wait on the look (addendum 052, the guard). UNKNOWN, not read by me: whose file draws the fox under the bars.

### Step (4): the 35 parts of unit land-3 (parts/PARTS.json), a line a part

All 35 stand `stand-in` on main 988badfc. "Behaviour built" below means: the sim plays it today and my
probe or a test of its owner saw it (STATED unless a test is named); "a picture later" waits on Brandon's
yes to the look sample (addendum 052, the guard) and is no work of now.

Bodies, regular (the roster's rows 25 to 34, game-plan/ENEMIES-rosters.md l.264 on):

- `enemy_la3_bog_drowned` (Swarmer, level 1): behaviour built (Hook, Raking Pair seen); data whole; a picture later: the body's sheet and the tougher tier from level 6.
- `enemy_la3_marsh_leech` (Pack Flanker, level 1): behaviour built (Cut-in, its pool of Lingering Bile seen); data whole; a picture later: body, tougher tier, the pool's three drawings (shared with the land rule).
- `enemy_la3_mire_troll` (Heavy Shieldbearer, level 2): behaviour built (Shield Shove, the frontal guard); data whole; a picture later: body and tougher tier.
- `enemy_la3_venom_toad` (Skirmisher, level 2): behaviour built (Acid Glob and Puddle, its pool); data whole; a picture later: body, tougher tier, one glob and the splash drawings.
- `enemy_la3_bloat_corpse` (Sapper, level 3): behaviour built (Lit Fuse, Dead Fuse chain, its pool); data whole; needs a ruling of balance before a picture: the lesson minute of level 3 (finding F1, the r1 entry below; the lead's word of 2:55 PM: a row for the play review, no number tuned); a picture later: body, tougher tier, the debris layer.
- `enemy_la3_leech_broodmother` (Splitter, level 3): behaviour built (Shell Snap, three children at its end); data whole; a picture later: body, tougher tier, the child.
- `enemy_la3_swamp_hag` (War Banner, level 4): behaviour built; needs the cure of D3 (she is taught before the Flier, the plan says after: ENEMIES-behaviours.md l.703, the row l.709; the enemies builder's word: it waits for the data's view on main) and the lead's word on the wave rows (question Q1: she is in no wave of levels 5 to 9); a picture later: body, tougher tier, the Rally's bone outline, links and pennant as its card draws them (ENEMIES-behaviours.md l.416 to l.419).
- `enemy_la3_plague_mosquito` (Flier, level 4): behaviour built (Dive seen); needs the cure of D3 (the lesson's order); a picture later: body with its shadow, tougher tier.
- `enemy_la3_mud_lurker` (Burrower, level 5): behaviour built (seen at its lesson); needs the lead's word on the wave rows (Q1: it is in no wave after level 5); a picture later: body above and under ground, tougher tier, the eruption ring.
- `enemy_la3_sunken_peddler` (Plunderer, level 6): behaviour built (the gold event, the burst and its rest read from the data, src/sim/enemies/plunderer.ts); not ridden down by a bots rider, so its purse is NOT MEASURED here; a picture later: body, tougher tier.

Bodies, elite (rows 35 and 36):

- `enemy_la3_bile_belly_troll` (Charger + Sapper, level 1): behaviour built (both attacks' numbers equal to the card in my probe); data whole; a picture later: body at 1.8x and its two attack parts below.
- `enemy_la3_coven_mire_witch` (Summoner + Buffer, level 2): behaviour built (both attacks' numbers equal to the card in my probe, the third ring from level 6); data whole; a picture later: body at 1.8x and its two attack parts below.

Bodies, the three giants (2.5x):

- `enemy_la3_giant_bog_drowned` (Swarmer): behaviour built (Giant Hook, Warcry Rally seen in the rides); data whole; a picture later: the giant's body (to be drawn, rosters l.262).
- `enemy_la3_giant_marsh_leech` (Pack Flanker): behaviour built but for the land rule: needs the cure of D1 (a completed Giant Cut-in leaves no pool; in hand at the enemies builder, one sha by 6:30 PM MT, STATED); a picture later: the giant's body and the pool at the rule's size.
- `enemy_la3_giant_mire_troll` (Heavy Shieldbearer): behaviour built (Bulwark Slam seen); data whole; a picture later: the giant's body.

Bodies, the six bosses and the lord (each has its role file and test of the boss builder: src/sim/boss/<role>-la3.ts, tests/sim/boss/<role>-la3.test.ts):

- `enemy_la3_drowned_colossus` (Breaker, signature Bellside Sinkhole): behaviour built; data whole (boss-cards/LA3 l.31 to 37); a picture later: body, bell and clapper painted apart, the sinkhole's disk.
- `enemy_la3_fen_hydra_spawn` (Marksman): behaviour built (Tracking Burst, Fall Back, Fan Volley seen); the bots' rider is hurt by his own steering here (the riders' known RIDERS-AT), so the harm rows of this fight are no reading of the boss; a picture later: body and bolts.
- `enemy_la3_marsh_gas_ferryman` (Bombardier): behaviour built (Fuse Roll, Powder Ring seen; its helper, one Bog Drowned a loop, comes through the ring wall as its kit says, ENEMIES-bosses.md l.362); old-seat rows O1987 wait in bombardier-la5, none in la3; a picture later: body, keg, ring.
- `enemy_la3_bloodfen_mosquito_queen` (Skylord): behaviour built (Swoop, Feeding Reach, Rookery Call seen); data whole; a picture later: body, shadow, the called fliers.
- `enemy_la3_drowned_bell_captain` (Warlord, signature Empty-Bank Clapper): behaviour built; data whole (boss-cards/LA3 l.139 on); a picture later: body, lantern, the two bank bells painted apart.
- `enemy_la3_toadback_smuggler` (Runner): behaviour built; he rode out once in the kept-alive ride (LA3.7, `bossEscaped`: the known kind, a Runner that rides out ends its fight with no kill); a picture later: body, pouches.
- `enemy_la3_the_drowned_baron` (lord, src/sim/boss/lords/baron.ts, tests/sim/boss/lords/baron-*.test.ts): behaviour built (phases, the six beats' shapes, lordKilled seen in the kept-alive ride of LA3.10); reached by no rider none (the r1 table below); a picture later: body and the six attack parts below.

Attacks (the picture of a mark or an effect; the rule of each is built and read from src/data/attack-cards.json or boss-cards.json):

- `attack_la3_bile_belly_troll_acid_stampede`: behaviour built (the lane and its bile pools equal to the card); a picture later: lane fill, pool.
- `attack_la3_bile_belly_troll_belly_belch`: behaviour built (ring equal to the card; the flank spill from level 6); a picture later: ring, spill.
- `attack_la3_coven_mire_witch_drowned_toll`: behaviour built (spots and aura equal to the card); a picture later: spots, aura.
- `attack_la3_coven_mire_witch_mire_grasp`: behaviour built (two rings, a third from level 6); a picture later: the rings.
- `attack_la3_the_drowned_baron_anchor_fall`: behaviour built (seen as a beat with its mark); a picture later.
- `attack_la3_the_drowned_baron_bog_gates`: behaviour built (seen as a beat with its mark); a picture later.
- `attack_la3_the_drowned_baron_mire_breath`: behaviour built (seen as a beat with its mark); a picture later.
- `attack_la3_the_drowned_baron_undertow_mooring`: behaviour built (seen as a beat with its mark); a picture later.
- `attack_la3_the_drowned_baron_the_toll_returns`: behaviour built (seen as a beat with its mark); a picture later.
- `attack_la3_the_drowned_baron_empty_basin`: behaviour built (seen as a beat with its mark); a picture later.

Ground and sound:

- `LA3` (land_ground): no behaviour of its own (the land's ground carries no rule: Lingering Bile is the foes'); data: the land's row of SPINE l.65; a picture later: the sunken bog's ground.
- `level.ground.LA3` (scene_stand_in): the stand-in ground the scene lays today; nothing to build before the look; a picture later replaces it.
- `S003` (music_line, marked `gone` in PARTS.json): nothing to build by this team; the sound's own tool holds what is owed (tests/sound/owed.json, never by hand); no ElevenLabs credit is spent.

### Picks of this rev (each inside my piece; none in a file of src)

1. The difference tests stay plain failing tests (the lead's YES of 2:55 PM).
2. D2 (the bots lay no loan) is no failing test of the land: the game is held green by find.test.ts and the cure is the riders builder's. Reason: a test of mine that is red for a tool's start would say a fault of the game that is none.
3. Q1 (a body of the roster met once in the land): no test, a row to the keeper. Reason: no line of the plan is broken; the slot rule gives it.
4. The tougher tier's health: no difference raised (the lead's ruling of Dec 7, written in src as a PICK with its way back).
5. The helpers through the ring wall (the Ferryman's, the Smuggler's): no difference. Reason: their kits' own lines say the wall by name, which the lead's rule of Dec 6 allows.
6. The json of assets-src taken back into my sparse checkout, the paintings left out. Reason: tsc and the build could not be measured without it, and the whole folder would leave under 3 GB free.
7. The old seat's five rows: as written under their own head above.

### Faults of mine

- r1 said tsc printed "76 lines" in my clone: it was 75; the 76th was my own echo of the exit. Said here, r1's entry left as history.
- The plan line of "the comma is order" (l.703, not l.692 / l.694): above.
- r1's kept-alive table carried a stale ref in its head line: ridden anew in this rev, the figures unmoved.

### Not done

- No cure (none is mine: the folders are their owners').
- Nothing of the look: no painting, no generated picture (the order; addendum 052's guard).
- Step (2) was read line by line for the levels, the waves, the giants, the bosses' kits, the lord's card, the rule and the finds against the rides, the data and my probes; what stands "as the plan says" above is STATED, not held by a test of mine, but where a test of the land or of an owner is named. A number of a boss's or the lord's card that the owners' 220 tests do not hold is not held by me either.

## LAND-3 r1: the rides of the ten levels (2:44 PM MT, Dec 9, 2026)

The tree: main 988badfcc1f3260a6bc346f61221a67cef699955 with the riders' head
80837e566f20bf26ff07136bce843b9247b104b7 merged under this line (bots/ and tests/bots/ alone, by the riders
builder's mail of 2:21 PM; it is not on main yet: the lead lands it). No src file is touched by this line.

### What was ridden, and how (MEASURED: the commands' own exits and tables)

- Ten tables in the form of bots/out/LA1.1.md, one a level: `node bots/run.mjs --level LA3.<n> --seeds 5 --rider none --out tests/lands/la3/rides/LA3.<n>.md`, n = 1 to 10, two commands side by side, each niced (nice -n 15). Began 2:23:17 PM, the last ended 2:42:32 PM. Every command: exit 0, "bots: PASS 5 of 5 rides reached an end without error". Every table's replay of seed 0, played again from its file: equal at every checkpoint and at the end. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 37bf23c527 (the merge; tables 1 to 9) and cb3c3008a2 (table 10 ended after my first commit; the same src and bots).
- One table of the kept-alive test rider, seed 0, the ten levels, the wide window: `node bots/levels.mjs --land 3 --windows wide --jobs 1`, began 1:54:13 PM, exit 0 at 2:08:15 PM, on main 988badfc BEFORE the riders' head was merged. Its head line reads "The tree holds main fe55e8f6": that is my clone's stale origin/main ref of that hour (mended at 2:22 PM by git update-ref, the riders builder's word), not the tree; its "build 988badfcc1" is the tree. It is ridden again over this line's head after the rider `all` (queued) and the file then replaced.
- I WORKED BESIDE THESE RIDES (probes, vitest of my folder, tsc): the tables are rides of fixed seeds and do not move by it, but every wall time above is that of a loaded machine and is no measure of speed.
- Free disk: 6,830 MB at 2:42 PM.

### The land's table: the rider `none`, 5 seeds a level (from the ten tables)

| Level | Ends (none, 5 seeds) | Health lost a minute (band 25 to 40%) | Worst minute (band 60 to 90%) | Defeats by minute of the wave clock | First card | Fights won (all 5 runs) | Elites killed a run (median) | Most alive | Replay of seed 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | clear 2, death 3 | 29.6% met | 57.0% at the edge | 2:00 to 3:00: 2; 3:00 to 4:00: 1 | 29.8 s | 4 | 0 | 165 | equal, 113 of 113 |
| LA3.2 | clear 3, death 2 | 17.1% at the edge | 70.5% met | 9:00 to 10:00: 2 | 30.3 s | 8 | 4 | 204 | equal, 113 of 113 |
| LA3.3 | death 5 | 58.5% not met | 84.6% met | 1:00 to 2:00: 3; 2:00 to 3:00: 1; 3:00 fight: 1 | 38.8 s | 0 | 0 | 75 | equal, 48 of 48 |
| LA3.4 | death 4, clear 1 | 32.8% met | 62.1% met | 3:00 fight: 2; 3:00 to 4:00: 1; 5:00 to 6:00: 1 | 25.1 s | 4 | 1 | 163 | equal, 41 of 41 |
| LA3.5 | death 5 | 37.9% met | 83.0% met | 2:00 to 3:00: 2; 3:00 to 4:00: 1; 4:00 to 5:00: 1; 5:00 to 6:00: 1 | 37.6 s | 3 | 0 | 158 | equal, 68 of 68 |
| LA3.6 | death 5 | 43.1% at the edge | 85.2% met | 1:00 to 2:00: 1; 2:00 to 3:00: 1; 3:00 fight: 2; 4:00 to 5:00: 1 | 59.8 s | 1 | 0 | 159 | equal, 53 of 53 |
| LA3.7 | death 5 | 32.7% met | 60.5% met | 3:00 fight: 2; 4:00 to 5:00: 2; 6:00 to 7:00: 1 | 29.1 s | 3 | 1 | 112 | equal, 76 of 76 |
| LA3.8 | death 5 | 38.9% met | 62.1% met | 1:00 to 2:00: 1; 3:00 fight: 3; 3:00 to 4:00: 1 | 32.9 s | 0 | 0 | 163 | equal, 45 of 45 |
| LA3.9 | death 5 | 42.3% at the edge | 70.7% met | 2:00 to 3:00: 3; 3:00 fight: 1; 3:00 to 4:00: 1 | 34.3 s | 0 | 0 | 113 | equal, 43 of 43 |
| LA3.10 | death 5 | 35.1% met | 72.4% met | 2:00 to 3:00: 1; 4:00 to 5:00: 1; 5:00 fight: 3 | 40 s | 0 | 0 | 143 | equal, 55 of 55 |

Read with the riders builder's words (his mail of 1:55 PM): on Lands 2 to 8 the rider `expected` of both
commands is today the rider `none`, a knight with no bought rank: THE EXPECTED RIDER IS NOT RIDDEN AS THE
PLAN MEANS HIM, and no band of BALANCE.md l.45 to l.50 is read against these clears. The test rider is blind
to a wind-up with no mark and is hurt by his own steering in a Marksman's fight (the Fen Hydra-Spawn of
LA3.3, LA3.6, LA3.8 and LA3.9): the tables' own heads say so.

What the table shows all the same:

- Every level of Land 3 loads and is ridden; no ride threw (50 of 50 ended by a route of the game: 6 clears, 44 defeats).
- The rider `none` reaches a level's own end on levels 1, 2 and 4 only (2, 3 and 1 of 5). On levels 3 and 5 to 10 no ride of his reaches the end; on levels 3, 8, 9 and 10 none wins a fight; the lord is met by none of them (LA3.10: 3 of 5 fall in the first fight at 5:00).
- Health lost a minute is inside its band (25 to 40%) or at its edge on nine levels of ten. The one "not met" is LA3.3 (58.5%), and 3 of its 5 defeats fall in the minute 1:00 to 2:00, the Sapper's lesson: finding F1 below.

### The kept-alive test rider, seed 0 (he cannot fall: a level ridden to its own end)

| Level | The end | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | Most alive |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | 120 |
| LA3.2 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | 152 |
| LA3.3 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 138 |
| LA3.4 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | 169 |
| LA3.5 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 136 |
| LA3.6 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 175 |
| LA3.7 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | 174 |
| LA3.8 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 165 |
| LA3.9 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 144 |
| LA3.10 | the level's own: clear at 15:00 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | 150 |

10 of 10 levels reach their own end, 0 throw. The one fight not won: LA3.7, 2 of 3: the Toadback Smuggler
rode out (`bossEscaped`), the known kind (a Runner that rides out ends its fight with no kill).

### F1, a finding of the rides (no line of the plan is broken; it reaches every land's level 3)

LA3.3, the minute 1:00 to 2:00 (the lesson of the Sapper, here the Bloat Corpse): the five rides of the rider
`none` lose 429.0 health in it (MEASURED, the table's "What the riders lose health to": the touch of the
Bloat Corpse 37 hits, 223.6; Lit Fuse 3 hits, 72.5) and 3 of the 5 fall in it. Why (STATED, my probe that
plays seed 1's replay again): in the 45 s from 1:00, 150 Bloat Corpses arrive of 368 arrivals of the whole
ride; 38 fall with a kill event and 102 leave with none (their own blasts and the Dead Fuse chains); 10 to 16
stand at a time and the field holds 19 to 25 bodies in all. Each chain empties the field under its minimum,
the top-up fills a quarter of the shortfall a second (BALANCE.md l.289, `topup_share_per_s`), and the lesson's
profile gives 60 of 100 arrivals to the Sapper (BALANCE.md l.208): about three Sappers a second where the
flow alone would bring about one a second of every role. Every rule in it is the plan's own.
PICK (rule 24: it reaches beyond my piece, so it goes to the lead with my pick): no test (no line to hold it
to), a row to the keeper of what is owed for the play review; the lever, if Brandon wants one, is the plan's
(a share or a cap of the lesson's minute), never a number tuned in the build.

### Runs thrown away (the lead's rule: named with both times)

- `node bots/levels.mjs --land 3` with the riders none and all: began 2:11:50 PM, killed by me at 2:22:02 PM unfinished (the riders' head had come at 2:21 PM and I took the LA1.1 form; the rider `all` is queued again in the levels form).
- Two starts of the queue at 2:22:42 PM and 2:22:58 PM, killed within seconds (the first would have printed the stale main fe55e8f6 in every head; in the second a stray xargs doubled the processes). The clean start: 2:23:17 PM.

### Not ridden

- The rider `all` (bots/levels.mjs --rider all --seeds 5): riding now, began 2:42:32 PM; its table comes with r2.
- The rider `expected`: NOT RIDDEN AS THE PLAN MEANS HIM (above). The campaign of the land (level after level with what a clear buys): not ridden. bots/run.mjs with the rider all: not ridden.
- The whole `npm test`: not run (the lead's T51). `npm run build`: not run for r1 (this line holds tests/ and work/ files alone).

### My clone, said once

- The sparse checkout no longer holds assets-src (`!/assets-src/`, to free 5.7 GB; nothing fetched or deleted of git's own). So `tsc --noEmit` in my clone prints 76 lines, every one of tests/world/effects/* reading a json of assets-src or following from it, none of tests/lands/, bots/ or src/ (MEASURED 2:35 PM, beside the rides). A fresh clone holds the folder.
- A fault of mine: my first two mails of this task (to the lead and to the riders builder) were stamped 1:58 PM and 2:00 PM with no clock read; the machine read 1:53 to 1:54 PM. Every time in this file is from a clock read.

### Picks of r1

- PICK (the riders builder's count, his mail of 1:55 PM): 5 seeds a level for a first table.
- PICK (the lead's order, "your own folder"): the tables lie in tests/lands/la3/rides/, a folder of data beside the tests; nothing under bots/out/, no stored ride moved, no MANIFEST moved.
- PICK (no line of the plan): the kept-alive table is kept beside the plan's riders' tables because it alone shows each level to its own end; it is a test rider's and no reading of balance.
