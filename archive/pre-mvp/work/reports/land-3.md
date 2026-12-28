# Land 3 (Blighted Mire): the team's notes

The team of Land 3 is the agent /root/boss_roles_builder (woken as such by the lead's mail of 1:51 PM MT,
Dec 9, 2026). Its line: agent/land-3. Newest on top. A figure is MEASURED where a named command or test
gave it, STATED where a probe of mine gave it (no probe is committed), UNKNOWN where nothing did.

## LAND-3 r9: D6 is lifted by its cure, on the join of the fifth round (8:11 PM MT, Dec 10, 2026)

ONE commit of tests alone and this record, ONE child of aab567c12d10895effef722df300c27f1e3c8214 (the
commit of tests the landing builder named as the parent, over the join of the fifth round
afdbda1a85a53b47ba82e147de19854bdfb04c4f). By R47 and R53, the lead's br175 ("one commit of tests alone,
yours, over the join that holds both") and br182 ("The D6 turn ... is yours alone"), and the landing
builder's mails of 7:43 and 8:01 PM MT. No file of `src/` is changed: no stored ride and no MANIFEST can
move by it; none was replayed. PICKS: none.

**What D6 was**: a Warlord's Call to Arms told an entry mark on the ring's wall where a solid of the
field stands, and the guard of that mark was born at the field's nearest free place beside it
(ENEMIES-bosses.md l.108; ENEMIES-behaviours.md l.29); the fourth, the sixth and the tenth level of the
land rode onto it. **The cure** is J2's ea3ee94d (`src/sim/boss/warlord.ts`, `entryMarks`;
`tests/sim/boss/warlord-marks-free.test.ts`), which the join holds (MEASURED: `git merge-base
--is-ancestor ea3ee94d afdbda1a` exit 0).

**THE FAILING TEST FIRST** (MEASURED on afdbda1a as it lay, alone, 7:46 to 7:51 PM MT): the three files
`tests/lands/la3/level-4-ride`, `level-6-ride` and `level-10-ride`: 3 files, 45 passed, 3 failed, 0
skipped; the three reds are the `it.fails` of EXPECTED FAIL D6, each "Error: Expect test to fail"; the
test beside it passed on all three. The landing builder MEASURED the same on afdbda1a with aab567c1 (his
mail of 8:01 PM MT: 1 red of 15, 1 of 15, 1 of 18).

**What the commit holds**:
- `tests/lands/la3/level.ts`: `HELPERS_OWED` and the `owed` arm are out (the `it.fails` and the test that
  stood beside it); the helpers' clause is asked whole on every level of the land, as before the mark.
  The head words say what D6 was and where it was cured. `besideCoveredMark` and the `beside` of
  `helpersHeld` stay as a reading for a red of the clause to come.
- `tests/tools/skips.list.ts`: the row of D6 is out, with a line of TAKEN OUT above the list.

**MEASURED on this tree before this record was added** (alone, 8:02 to 8:11 PM MT): `tsc --noEmit` exit 0;
`tests/lands/la3` whole: 15 files, 168 passed, 0 failed, 0 skipped (on each of the three levels the mark and
the test beside it give way to the one plain test: 14, 14 and 17 tests where 15, 15 and 18 stood); `node
tools/skips.mjs --check` exit 0 (169 places, 169 rows; afdbda1a held 171, MEASURED there at 7:46 PM MT, of
which aab567c1 lifts one of its own). The same turn on afdbda1a alone, before the parent
was named anew: 15 files, 168 passed, 0 failed, 0 skipped (7:52 to 8:01 PM MT).

**NOT RUN**: the whole `npm test` (the lead's T51), the build, the bots; nothing outside
`tests/lands/la3` but `tsc` and the skips' check.

**SEEN BESIDE IT, not mine to turn**: in `tests/tools/skips.list.ts` the words of the comment ADDED for
D6 (and the stretch of the history about Land 8's D1 to D6 above them) stand twice, a knot of an older
join; they are history and count nothing. One line to the keeper.

## LAND-3 r8: one stretch of open says its word once, ridden on the real loop in every fight of the five roles of the land (2:45 AM MT, Dec 10, 2026)

The lead's ld3p (1:08 AM MT, Dec 10): "Go on by your own picks: the doubles of bossOpen in the Bombardier and
the Runner of land 3". MY PICK: the cure stands already (src/sim/boss/role.ts, 74c98804eb, row O2473, taken
for round C, not on main 817cc4b7) and was held on the roles' fixture alone; what was owed is the ride on
the real loop, which its record named as not ridden. One test file of the land, no file of src/ moved.

WHAT A PLAYER HEARS: with the cure, a boss's open cue once for each stretch he stands open. Without it the
Bombardier and the Runner of this land said `bossOpen` false and true on one tick where one opening ran
into the next, and the sound asks the cue at each true (src/sound/signals.ts, READ; no sound was played or
heard by me).

THE TEST: tests/lands/la3/open-stretch-ride.test.ts, five holds, one a role (Skylord, Warlord, Bombardier,
Marksman, Runner). Every fight of the role in the land's ten levels, on the real modules from one tick
before the fight's mark, the knight with no weapon and kept whole (the test's hand), for 90 s of fight or
to the fight's end; each fight twice, by a knight who never steers and by one who steers at the boss by
real inputs. Clauses: no tick carries two `bossOpen` of the fight; they alternate from true; each says what
the fight's `open` is as its tick ends; and every role opened on some ride.
MEASURED (alone, 2:43:59 to 2:44:45 AM MT, with tsc before it; tsc exit 0): 5 passed. Its lines:
"LA3, Skylord: 8 rides, 43200 ticks of fight, 254 of bossOpen, 8 rides that opened, 0 faults";
"LA3, Warlord: 8 rides, 43200 ticks of fight, 78 of bossOpen, 8 rides that opened, 0 faults";
"LA3, Bombardier: 8 rides, 43200 ticks of fight, 190 of bossOpen, 8 rides that opened, 0 faults";
"LA3, Marksman: 8 rides, 43200 ticks of fight, 152 of bossOpen, 8 rides that opened, 0 faults";
"LA3, Runner: 6 rides, 12400 ticks of fight, 22 of bossOpen, 3 rides that opened, 0 faults".
With it in one run: tests/sim/boss/open-stretch-roles.test.ts and tests/tools/skips.test.ts, 3 files, 25
tests passed, 27.46 s; `node tools/skips.mjs --check` exit 0 (no mark is added: the file is green).
THAT THE TEST SEES THE FAULT (MEASURED between the clock reads of 2:41:18 and 2:43:59 AM MT, on a tree that is not in the sha: role.ts with the old
way put back by hand, `setOpen` sending at each change and the call's end sending nothing, then restored
from a copy; `git status` clean of it): 2 failed, 3 passed; "LA3, Bombardier: ... 198 of bossOpen ... 8
faults", "LA3, Runner: ... 28 of bossOpen ... 6 faults"; Skylord, Warlord and Marksman 0 faults, as the
fixture's finding said of this land.
READ ON THE WAY, NO FAULT BY MY READING: a Runner whose knight never comes within its first card's range
flees its whole escape clock and begins no attack and no opening (the role's PICK at l.550 of
ENEMIES-bosses.md: "it flees on at that place and plays the card on the first tick its When holds"); the
three rides of the knight who never steers hold no `bossOpen` for that reason.
NOT HELD HERE: the giants, the Breaker and the lord of the land (the frame's own stretches; the boss
builder's file and cure). NOT RUN: the whole `npm test`, `npm run build` (no file of src/ moved since the
build of f9012560), the other files of tests/lands/la3 (measured whole on f9012560, 2:09:57 to 2:34:13 AM).
PICKS (0 in src). In the test: the span of 90 s and the seed are the test's own; the time limit of a hold
is 480,000 ms by name. No stored ride, no MANIFEST moved. Free 5,333 MB.

## LAND-3 r7: D4 is lifted by its cure; two lendings to the enemies' builder (2:38 AM MT, Dec 10, 2026, by the clock read at 2:37:59; a first stamp of 2:39 was written with no clock read and is mended here)

Words only, no test of the land moved by this commit. WHERE THIS RECORD STANDS, my pick: on the line
agent/boss-2-rows, over c8e9b5124b36f2207d43b5f974929c94c8018b43, since the lead's ld3r (1:48 AM MT, Dec 10)
took 62666c8e "in the place of 3979d8be and cc5e44c5" and that line holds Land 3's r6 under it; agent/land-3
stays at cc5e44c50551683e0087bf9f8d466e6d3210fa6b until a piece of the land alone is owed, so that the file
has one history and no knot.

D4 IS LIFTED. The cure is the boss roles' builder's (my other hat), `a993e530cb8cec94c0b5459ecb1e5c7a983588ef`
(the keeper's row O2447): by R47 the mark of tests/lands/la3/queen-call-ride.test.ts and its row of
tests/tools/skips.list.ts went out in that sha. MEASURED on the real loop, LA3.2 (alone, 1:54 to 1:56 AM MT,
and again in the measure of f9012560, 2:09:57 to 2:34:13 AM MT): 4 passed; 4 of the Rookery Call, each
followed by a Feeding Reach, 12 helpers, 0 marks of theirs on a tick of a Feeding Reach (before: 8), 606
askings a living helper stood on under a Feeding Reach, 0 of them held by no hold. The ride's first test
changed one line, said in its head words and in work/reports/boss_roles_builder.md (THE THREE ROWS): "her
helpers made a mark" cannot hold after the cure; the tick-by-tick count stands in its place.
WHAT A PLAYER SEES: the Queen's called mosquitoes begin no Dive from the Rookery Call through the Feeding
Reach and its opening. On the bot's ride every helper is felled inside the hold, so there they never attack
(MEASURED: "of 12 helpers seen living in her fight 0 lived a tick free of the hold"); my pick: as the card
says (LA3-blighted-mire.md l.96, l.116), no change.
THE TABLE OF r6 READS NOW: D1 lifted (2e38a8a5, on main); D3 stands as an expected fail twice (the enemies'
builder's cure 807f9be3, not on main 817cc4b7); D4 lifted (a993e530, handed, not on main).

TWO LENDINGS TO THE ENEMIES' BUILDER, BY NAME (the land order: "no file outside ... unless its owner lends it
by name"; here I am the owner who lends).
- 2:10 AM MT, Dec 10: tests/lands/la3/level.ts, the helpers clause alone (`helpersHeld` and its head words).
  HIS FINDING (his mail of 2:08 AM MT, STATED): on main 817cc4b7 joined with his taken heads,
  tests/lands/la3/level-4-ride.test.ts was red in the helpers clause: "Marsh-Gas Ferryman:
  enemy_la3_bog_drowned first seen on tick 40820 stands on no told mark ... and -0.7762398233510623 L off
  the wall"; the boss asked a helper at a wall point that is a solid of the field, and spawn bore it to the
  field's free place inside. HIS PICK, taken: the clause gains a fourth place (a helper of a through-the-wall
  fight with no call, not within its radius of the wall, is right where its own place is free and its radial
  wall point is not). MY THREE CONDITIONS: both halves must hold; each such helper is counted and said in the
  clause's line as "N moved off a solid of the field on the wall" with the plan's line (ENEMIES-behaviours.md
  l.29) and his mail's date; no number typed and nothing else of la3 moves.
- 2:17 AM MT, Dec 10: tests/lands/la3/ride.ts, three fields on `SeenBody` beside `wallOff` (ringX, ringY,
  ringR; number or null, null outside a locked ring), written by the watcher where it writes `wallOff`;
  nothing else of ride.ts. He reads the field's free place on the ride's last state; by his word that
  reading errs only to red, and I asked that sentence in the clause's head words.
WHERE IT STANDS (his mail of 2:26 AM MT, STATED): the landing builder MEASURED level-4-ride 14 of 14 on the
join 01ed7086, the ride there not meeting the solid, so the red is gone and the case latent; he writes the
fourth place on my newer `helpersHeld` and ride.ts once round C is main and hands it in with his next head.
MY PICK ON THE OTHER READING (the boss asks a free wall point, ENEMIES-bosses.md l.108): not owed now; I
asked him to name it to the keeper as a row of the boss builder's seam.

## LAND-3 r6: main of the round B2 under the line, the record of the clearing cure, the mends (1:22 AM MT, Dec 10, 2026)

The lead's ld3p (1:08 AM MT, Dec 10): "MAIN IS NOW 817cc4b7e9933ebde92fd85ac76a8306f95982e7 (the round B2 of
T62 landed 12:51 AM MT Dec 10; it moves the data set and the stored rides; one known red on it,
tests/world/bodies/ice-phial.test.ts l.90, the bodies builders); merge it under your line only where your
order says so or your next piece needs it". My order of ld3n says it: "the Land 3 record: after the main of
B2". One head over r5 (ef06cb8a34ac72d8907a940b4e6ef9693570cb7a). No file of src/, bots/, data, config or
plan is written by me in it; no stored ride and no MANIFEST moved by me (main moved both in B2).

| Commit | What |
| --- | --- |
| 6ae20b59b8 | the merge of main 817cc4b7 under r5 (no rebase; `-X no-renames`); one conflict, `tests/tools/skips.list.ts` |
| a3ecfb3ab1 | `tests/lands/la3/find.test.ts`: the stale words of its head mended; this record |

### The merge

- ONE conflict, `tests/tools/skips.list.ts`: main's rows taken whole; the two D1 rows of
  `tests/lands/la3/giant-leech-bile.test.ts` are gone with main (the enemies' builder lifted mark and row
  in the sha of his cure, 2e38a8a5, which B2 landed); my D4 row of `tests/lands/la3/queen-call-ride.test.ts`
  stays (the keeper's row O2447; the cure is mine as J2, not in this head).
- Free disk before the merge 6,066 MB, after 5,696 MB (the draw the lead warned of: 370 MB here).

### What of Land 3 stands on main now, and what does not

| | State on main 817cc4b7 | In this head |
| --- | --- | --- |
| r4 (c8a608da, the watched ride a level) | landed in B2 | under |
| the clearing cure (f7795ac8, below) | landed in B2 | under |
| D1, the giant Leech's Lingering Bile | CURED by the enemies' builder (2e38a8a5): the two clauses are plain tests, their rows out, the head's words mended by him | as main |
| D2, the bots lay no loan | CURED by the riders' builder (6b83ebfc): `bots/riders.ts`, `riderStart` lays `loanAt` | the head of `find.test.ts` mended to say so |
| D3, the order of level 4's two lessons | NOT on main: the enemies' builder's lift (807f9be3) is not in 817cc4b7 | `first-meetings.test.ts` unchanged: the two expected fails and their rows stand; the words of its head are mended in the round that brings his sha |
| D4, the Queen's called Mosquitoes attack in her Feeding Reach | r5 is not on main | the expected fail and its row stand; the cure is J2's next piece |

### THE CLEARING CURE, its record (owed since ld3j; the sha was handed and TAKEN for B2 without one)

`agent/land-3-clearing` f7795ac8ba01b122b59952b0d08a1cd5a3d1d3cf, ONE commit over the join 290c4dcc of the
landing (the lead's ld3j of 8:59 PM MT, Dec 9, on the landing builder's red of 8:55 PM): a clause of the
watched rides read every body laid after the clearing as a fault, and on the join a regular first SEEN one
tick past the clearing read as laid after it.
- RED first, on the join: 9:00:25 to 9:02:26 PM MT, exit 1 (1 failed, 13 passed).
- GREEN, one script, alone, 9:02:38 to 9:11:56 PM MT: tsc 0; `tests/lands/la3` and the skips' test, 14
  files, 173 tests (171 passed, 2 expected fails), 506.57 s; `node tools/skips.mjs --check` exit 0 (160
  rows); build 0 (1010 files); free 6,096 MB.
- PICK (game-plan/ENEMIES-bosses.md l.612, LR74; game-plan/boss-cards/LA3-blighted-mire.md l.200; l.517 of
  ENEMIES-behaviours.md: the plan clears the field at a giant's fight and names nothing of a body first
  seen a tick after): "laid after the clearing" is read as "first seen past it", and only a giant's
  clearing is the plan's. To undo: read the tick a body was laid from the state where the watcher keeps it.

### MEASURED (alone; 1:11:32 to 1:21:33 AM MT, Dec 10, on the tree of a3ecfb3ab1, the mend of find.test.ts then uncommitted; nothing ran beside it but reads of files)

- `npx tsc --noEmit -p .`: exit 0.
- `npx vitest run tests/lands/la3 tests/tools/skips.test.ts`: 15 files passed, 177 tests (174 passed, 3
  expected fails: D3 twice, D4 once), 545.31 s.
- `node tools/skips.mjs --check`: exit 0 (161 rows).
- `npm run build`: exit 0 (dist/ holds 1010 files).
- Free disk after: 5,536 MB.

NOT RUN: the whole `npm test` (T51); every folder but `tests/lands/la3` and `tests/tools/skips.test.ts`.
main's known red (`tests/world/bodies/ice-phial.test.ts`, the bodies' builder's) is not in what I ran.

### What a player sees

Nothing new: this head moves no rule of the game. D4 stands as r5 wrote it (a player who keeps off the
Mosquito Queen sees her mosquitoes dive while her Feeding Reach is told), to its cure.

## LAND-3 r5: the Mosquito Queen's call ridden, and a difference found on it, D4 (6:08 PM MT, Dec 9, 2026)

The lead's ld3h (5:14 PM): "until then the call of the Mosquito Queen on LA3.2, 5 and 9 if a kept-alive ride
can reach it, your pick". A kept-alive ride reaches it, by a knight who keeps off her. On that ride the call,
its helpers and the Feeding Reach after it are held by a test, and one difference of the build from the plan
is found and carried as an expected fail (R47). One head over r4's
c8a608da610a5117cbf59571de8affb60e1cce51 (r4 stays the head TAKEN for B2; this one is not for B2). Main is
not merged anew; no boss land file is edited, so the boss builder's head is not merged; no src, bots, data,
config, plan or MANIFEST file is touched; no stored ride moved; the data set did not move. Written beside
tests/lands/la3/: tests/tools/skips.list.ts (one row and its ADDED note, by R47) and this file.

### A MEND of r4's record: why the fighter never met her call

r4 wrote that on LA3.2, 5 and 9 "the kept-alive rider killed her before a call". That is wrong, and I had
not probed it when I wrote it. What happens (read in src/sim/boss/skylord.ts, seen in my probes: STATED):
the bed's fighter stands in her touch, and the role's way-out check (game-plan/ENEMIES-bosses.md l.144)
finds that a knight in her touch cannot ride out of the shriek's ring within the call's tell, so it plays
Block Drop in the call's place, loop after loop. On LA3.7 she is the run's first fight of the level's row
and the fighter is still riding to her at her first loop, so one call is played there. The reach the check
counts ((the call's tell less the frame's margin) by the knight's ride speed) falls a little short of the
shriek's ring, while the plan's own card says "ride to the perch and hit it" and then "be outside 3 L when
it shrieks" (ENEMIES-bosses.md l.457). That is a question of the plan, not of this land: the keeper has its
row (my mail of 5:29 PM), for Brandon. WHAT A PLAYER SEES of it: a player who fights the Queen at her
side never hears her call and never sees her mosquitoes; she drops on him in its place.

### What it holds

- tests/lands/la3/ride.ts: `KeepsOff(fights, off)`, a rider of the bed: the bed's fighter everywhere but in
  the fights named, where he rides to the ring's middle, or, while the boss stands nearer the middle than
  `off`, to the place `off` from the boss on the line from the boss through the middle; he stands when
  within a step of it and swings at nothing there. He counts his askings there and his nearest. The watcher
  takes the rider it watches (the fighter as before when none is named), and a seen hazard now keeps the
  last tick it stood not spent (`lastStood`). `landRide(place, rider?, who?)`: the ten level rides call it
  as before.
- tests/lands/la3/level.ts: the helpers' clause is one function, `helpersHeld(ride)`, called by the ten
  level rides as before (the same checks, not one taken away) and by the new ride.
- tests/lands/la3/queen-call-ride.test.ts (new; 4 tests, one whole watched kept-alive ride of LA3.2, the
  first level whose row holds a fight of hers, the bed's first seed, a view of 1 by name, the level's
  loan):
  1. the ride is the case: a Clear before the cap, no fault of the bed's guards, her fight won, a call
     told, helpers seen, a Feeding Reach told, marks of her helpers made;
  2. the call's helpers (ENEMIES-bosses.md l.453, l.455, l.105 to l.108; LA3 card l.96): r4's clause of
     the helpers of a fight, whole; each helper a Flier, first seen in the strike of a call, no call over
     the card's count;
  3. the loop (LA3 card l.116): every Feeding Reach is first told no sooner than the card's recovery
     after a Rookery Call's strike, with no mark of hers between, and what she tells next is a Swoop;
  4. EXPECTED FAIL D4: no attack of a called helper is told or stands on a tick of a Feeding Reach.
- tests/tools/skips.list.ts: the row of the fourth (owner boss_roles_builder; lifts: the keeper's row
  O2447), and an ADDED note in the header.

### D4, the difference (one row beside D1 and D3 of r2's table, below)

| | The difference | The plan | The build on main 988badfc | The failing test | Told to |
| --- | --- | --- | --- | --- | --- |
| D4 | The Queen's called Plague Mosquitoes attack in her Feeding Reach | game-plan/boss-cards/LA3-blighted-mire.md l.96 ("Helpers: S3 admits Plague Mosquitoes as regular Fliers. They never take part in the Feeding Reach beat and may not attack during it"); l.116 ("no Plague Mosquito attack tells or other attacks may overlap it") | MEASURED by the test (the flip below): on the ride of LA3.2 there were 3 of the Feeding Reach and 8 marks of her helpers, and all 8 (each a Dive of a Plague Mosquito) stood on a tick of a Feeding Reach; 5 of the 8 were first told after the Feeding Reach's own tell began. Read in the code: src/sim/boss/skylord.ts writes no `Enemy.holdAttackUntil`; src/sim/boss/skylord-la3.ts names the hold under WAITS; src/sim/enemies/index.ts (`heldBack`) honours the word where a role writes it | tests/lands/la3/queen-call-ride.test.ts: "EXPECTED FAIL D4 (...): no attack of a called helper is told or stands on a tick of a Feeding Reach" (1 expected fail; its three fellows green) | boss_roles_builder (I, as J2: the Skylord's role is mine), a sha of its own after B2; the keeper, row O2447 (given 5:55 PM, laid in OWED rev 223) |

The flip, to read that the clause fails for that reason alone: with `it` for `it.fails` (never committed)
`npx vitest run tests/lands/la3/queen-call-ride.test.ts`, alone, niced, 5:54:33 to 5:56:36 PM: exit 1; 4
tests: 3 passed, 1 failed, the one red D4's clause, "expected [ ...(8) ] to deeply equal []", its eight
lines each "a Dive of a enemy_la3_plague_mosquito stood from tick ... to ..., the Feeding Reach from ...
to ...". The committed file holds `it.fails` once (`rg -c "it\.fails\("` gives 1).

NOT a fault of the first ten minutes (Land 3; and a player meets it only where her call is played).

The cure, as I mean to build it (mine, as J2; not begun; after B2, the boss builder's round-B head merged
under, a failing test first): the role holds its helpers by `Enemy.holdAttackUntil` through a word a
signature may say (no land's `if` in skylord.ts), from early enough that no Dive begun before stands into
the beat, to the beat's end. The stored rides of LA3 that hold a fight of hers with a call would move with
it; that is said in the cure's hand-in, not here. The lines of skylord-la3.ts that name the loop "l.110"
are stale (the card's loop line on main is l.116; l.110 is empty): mended with the cure, the file being
edited then.

### MEASURED (each alone on this machine: `pgrep -fa "vitest|tsc|levels.mjs|replay|bots"` counted 0 before the run; stamps from the clock)

On the tree of fdbc69664b0f8c8a54241b31b38cba1fb82ef057 (the handed sha adds this entry alone to it), one script, one thing after another,
nothing beside it:

- `GIT_NO_LAZY_FETCH=1 npx tsc --noEmit -p .`, niced (nice -n 15), 5:57:20 to 5:57:39 PM: exit 0, no line.
- `LA3_SEEN=out/work/la3-seen GIT_NO_LAZY_FETCH=1 npx vitest run tests/lands/la3 tests/tools/skips.test.ts`,
  niced, 5:57:39 to 6:06:44 PM: exit 0. 15 files: 15 passed, 0 failed. 177 tests: 172 passed, 0 failed, 0
  skipped, 0 todo, 5 expected fail (r3's four: D1 two, D3 two; and D4). 542.06 s by vitest's own line.
- `node tools/skips.mjs --check`, 6:06:44 to 6:06:49 PM: exit 0; 143 places, 143 rows (142 at r4, and
  D4's).
- `npm run build`, niced, 6:06:49 to 6:07:46 PM: exit 0; dist/ 1008 files, 156940522 bytes (dist/ removed
  after; never committed).
- Free disk after: 6,239 MB (6:07 PM).

Before it, each alone and niced, the new file by itself: 5:52:07 to 5:54:07 PM with `it.fails`: exit 0, 1
file, 4 tests: 3 passed, 1 expected fail; then the flip above. Between them only the wording of two
printed lines moved, no check.

NOT RUN: the whole `npm test` (the lead's T51); any other folder's tests; a ride of the plan's riders;
the ride on LA3.5 and LA3.9.

### The ride's own lines (MEASURED: printed by the tests of the run above)

- the knight who keeps off her on LA3.2: 42352 steps of a cap of 72000, the end clear; he kept 3.36 L off
  her on 3898 askings, the nearest 0.0017364726992242156 L; 3 of the Rookery Call, 3 of the Feeding Reach,
  9 helpers, 8 marks of theirs. (The nearest: she came down on him; his keeping off is a place he rides
  to, not a wall.)
- helpers: Giant Marsh Leech 0 helpers, the most at once 0 of a cap of 0; Bloodfen Mosquito Queen 9
  helpers (9 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall
  by the kit's word), the most at once 3 of a cap of 4.
- the loop: 3 of the Rookery Call, 3 of them followed by a Feeding Reach; her marks in the order told:
  Block Drop, Swoop, Rookery Call, Feeding Reach, Swoop, Block Drop, Swoop, Rookery Call, Feeding Reach,
  Swoop, Block Drop, Swoop, Rookery Call, Feeding Reach, Swoop, Block Drop.
- D4: 8 times a mark of a helper stood on a tick of a Feeding Reach (3 of the Feeding Reach, 8 marks of
  her helpers).

### What a player sees, by this piece

Nothing new in the game: no file of it is touched. What the test now holds of what he sees: a player who
keeps away from the Mosquito Queen hears her call; dashed marks show at the ring's edge and up to three
Plague Mosquitoes come in on them; after she has rested from the call she opens the Feeding Reach, and
then dives again. What it shows that the plan forbids (D4): while the cone of the Feeding Reach is being
told and while it bites, her mosquitoes go on telling and making their own dives at him, two or three in
a beat, where the plan gives him that beat against her alone.

### PICKS of r5 (6; all in tests/lands/la3/, none in src)

1. queen-call-ride.test.ts: the knight keeps the shriek's reach and his own body off her middle, about
   the ring's middle (ENEMIES-bosses.md l.457 "be outside 3 L when it shrieks" names the ring, no place
   to stand). Why: nearer, the way-out check swaps the call away; backing off along the wall, her perch
   comes down on him and the call is lost the same way (my probes: STATED).
2. queen-call-ride.test.ts: one level is ridden, the first whose row holds her (LA3.2). LA3.5 and LA3.9
   are NOT ridden: the same card, role and helpers; each is a whole ride more for no line more of the
   plan (the lead's "LA3.2, 5 and 9 ... your pick").
3. queen-call-ride.test.ts: "during the Feeding Reach beat" (LA3 card l.96, l.116) is read as every tick
   on which the cone's mark stands, told or live (the card names the beat, no ticks); an "attack" of a
   helper as a mark of his that can hurt, told or live.
4. queen-call-ride.test.ts: a helper counts as of a call when first seen from the call's strike to its
   end (ENEMIES-bosses.md l.455 "Strike, 0.6 s: ... Up to three Fliers enter at the edges").
5. queen-call-ride.test.ts: a call with no Feeding Reach after it is no fault of the loop (LA3 card l.116
   "If the outward route fails the check, omit the signature"); how many were followed is printed.
6. ride.ts, KeepsOff: where the boss stands on the ring's middle within a body's breadth, the knight
   goes `off` from her on the line from her through himself (no plan line; a rider's rule, so that he
   never stands still under her).

The difference's number, D4, follows D1 and D3 of this land (D2, the loan, was the riders' and is cured
at their 6b83ebfc).

### Notes

- This head is over r4 and waits for B2: when the lead names the new main, it is merged (no rebase), the
  folder measured anew on that tree, and ONE sha handed in for the round after.
- After B2, each a sha of its own, as J2: the cure of Land 5's D5 (O2432, beat.ts); the cure of D4
  (O2447, skylord.ts with skylord-la3.ts).
- The head comment of find.test.ts turns stale when B2 lands (r4's note); unchanged here.

### NOT DONE

- The cure of D4 (mine, after B2). The four cures of D1 and D3 (the enemies builder's); Q1 and the
  way-out question (the keeper's rows).
- The ride on LA3.5 and LA3.9. The armour of the land in the Store; the plan's riders on the watched bed.
- No stored ride, no MANIFEST, no src, no config moved. work/PICKS.md not written.

## LAND-3 r4: a watched ride a level, and the plan's lines of the land held on it (5:08 PM MT, Dec 9, 2026)

The piece I named to the lead at 3:58 PM (his ld3e: "what is left of unit land-3 that hangs neither on round
B nor on a cure of the enemies builder"): what r2 only STATED of the land is now held by tests of
tests/lands/la3/ on the real loop. One head over r3's 41562e71648a557fcd239d077f833e77d15a2ff2; main is not
merged anew; no boss land file is edited, so fac5da5b is not merged; no src, bots, data, config, plan or
MANIFEST file is touched; no stored ride moved; tests/tools/skips.list.ts is not touched (no new mark).

### What it holds (all under tests/lands/la3/)

- ride.ts: the bed's fighter, watched (the bed's first seed, kept alive, a view of 1 by name, the level's
  loan laid as the app lays it). The watcher reads the state at every asking and writes down each body,
  hazard, hand and call of entry marks as first seen; it writes nothing into the state. cells.ts: the
  land's row of the plan's table of first meetings, from the data.
- level.ts and level-1-ride.test.ts to level-10-ride.test.ts (a file a level, so a red names its level and
  the rides go side by side): 14 clauses a level. The four of the first land's rides (ends by a Clear
  before the cap; every fight began and ended by a kill or a Runner's escape; chests and recipes one for
  one; the bed's guards find no fault), and ten of the plan:
  1. the pool of the land's rule is the card's ring, tell, live time, a Graze once, laid by one of the
     heading's three carriers (ENEMIES-behaviours.md l.548 to l.557);
  2. the cap of pools at once, the level's (l.523, l.550);
  3. no pool laid over one that waits or stands (l.519);
  4. the site's rest (l.523);
  5. no pool past the field's clearing of a fight's warning (l.517; ENEMIES-bosses.md l.60);
  6. no regular role met before the level its cell names (l.701 to l.714);
  7. no tougher body before the data's level of the tougher tier (l.703);
  8. the Splitter's brood never over the roster's count, and a whole brood seen (l.340);
  9. the helpers of a fight (ENEMIES-bosses.md l.105 to l.108): the cap, bodies of this land, the
     clearance from the rider, on a told mark or through the wall;
  10. the named elites: every hazard under a name the catalogue lists for its body, by its card's class;
      the Troll Bile Pools by their card's ring, tell and cap, the veteran's pools from the data's level
      (ENEMIES-elites.md l.170, l.174, l.177).
- level-10-ride.test.ts adds three: the lord's fight order (ENEMIES-lords.md l.211), no helper of his
  (l.213), and his first fall gives his mount and opens the next land, carried by the app's settlement
  (l.43; GAME-PLAN-exact-rules.md l.89, l.127; src/app/settle.ts read, not written).
- rides/levels-kept-alive-windows.md: the kept-alive test rider in the other three windows.

### What the rides showed that I had read wrong, and now hold as the code and the plan have it

Three clauses were red on my first writing; each was my reading, none a difference:
- A pool of a body that fell in its strike is laid at the strike and told "after parent damage ends"
  (l.551): the hazard stands some ticks before its tell begins and says so itself (the contract's
  Hazard.tellAt). The tell is counted from that tick: the card's own on every pool of the ten rides.
- From the veterans' level the Belly Belch leaves Troll Bile Pools too (l.170, Flank Bile Spill): the same
  pool by the wake's card, under the same cap. Held so, and never before the data's level.
- A helper whose told mark the rider stands nearer than the clearance comes through the wall, the
  clearance from him (the frame's reading of l.108 with l.630, the lead's word of Dec 2, 7:58 PM, written
  at entryOf of src/sim/boss/index.ts). Seen once in the ten rides (LA3.1, the Giant Bog Drowned's first
  call: one of six). Held as that and counted apart in the ride's line. WHAT A PLAYER SEES: a dashed mark
  near him stays empty and that helper steps out of the wall 2 L from him with no mark of its own. I do
  not call it a difference: the ruling is the lead's and the plan's two lines hold together only so.

### MEASURED (each alone on this machine: `pgrep -fa "vitest|tsc|levels.mjs|replay|bots"` counted 0 before each; stamps from the clock)

On the tree of 35101cbb4f88a6acc1dbc935e5ac37816d16cc1d (the handed sha adds this entry alone to it):

- `LA3_SEEN=out/work/la3-seen GIT_NO_LAZY_FETCH=1 npx vitest run tests/lands/la3 tests/tools/skips.test.ts`, niced
  (nice -n 15), 4:56:24 to 5:04:59 PM: exit 0. 14 files: 14 passed, 0 failed. 173 tests: 169 passed, 0
  failed, 0 skipped, 0 todo, 4 expected fail (r3's four: D1 two, D3 two; the cures the enemies builder's).
  510.82 s by vitest's own line.
- `node tools/skips.mjs --check`, 5:05:06 to 5:05:12 PM: exit 0; 142 places, 142 rows (as at r3).
- `GIT_NO_LAZY_FETCH=1 npx tsc --noEmit -p .`, 5:05:12 to 5:05:33 PM: exit 0.
- `npm run build`, 5:05:38 to 5:06:39 PM: exit 0; dist/ 1008 files (dist/ removed after; never committed).
- Free disk after: 6,243 MB (5:07 PM).

Thrown away, by rule (2): the folder's first whole run, alone, 4:43:58 to 4:55:02 PM on cd9409fc: exit 1,
14 files (13 passed, 1 failed), 173 tests (168 passed, 1 failed, 4 expected fail), 659.43 s. Its one red
was the helpers' clause of mine on LA3.1 (the third reading above), re-laid; it is not this head's
figure. Every level run before 4:36 PM was beside other work of mine and is no measure. The rides in the
windows (below) were ridden beside my own work: their counts are the tool's, their wall time is no measure.

NOT RUN: the whole `npm test` (the lead's T51); any other folder's tests; a ride of the plan's riders.

### The rides' own lines (MEASURED: printed by the tests of the run of 4:56:24 PM; the bed's first seed)

The lord's fight, LA3.10:

    LA3.10, The Drowned Baron: 47 attacks from tick 60886 to 71179 (B1 B3 B1 B1 B3 B1 B1 B3 B1 B1 B3 B1 B1 B3 B1 B1 B3 B4 B3 B2 B4 B3 B2 B4 B3 B2 B4 B3 B2 B4 B3 B2 B6 B3 B5 B6 B3 B5 B6 B3 B5 B6 B3 B5 B6 B3 B5); a phase 17, 15, 15; the plain fallback in a card's place 0 times; the order B1 B3 B1 | B4 B3 B2 | B6 B3 B5
    LA3.10: 0 helpers first seen from tick 60886 to 71179
    LA3.10: the lord's fall gives mount_aurochs (the data opens it by: First clear LA3 level 10, The Drowned Baron) and opens land 4

The ten levels, a clause a line:

    LA3.1: 18 pools of Lingering Bile (Pack Flanker 17, a body gone before its pool 1); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.1: the most pools of Lingering Bile at once 1 (on tick 4288), the level's cap 1
    LA3.1: 18 pools; 0 laid over one that still waited or stood
    LA3.1: 10 pairs of pools on one site, one after the other's end; the least wait 163 ticks, the site's rest 90 ticks
    LA3.1: 0 pools seen past a fight's clearing
    LA3.1: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600
    LA3.1: 0 tougher bodies; the tougher tier from level 6
    LA3.1: 0 Splitters of the wave, 0 broods (); the roster's count 3
    LA3.1: Giant Bog Drowned 12 helpers (11 on a told mark, 1 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 6 of a cap of 6; Marsh-Gas Ferryman 9 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 9 through the wall by the kit's word), the most at once 3 of a cap of 3
    LA3.1: 1 named elites (enemy_la3_bile_belly_troll); 3 hazards of theirs (Acid Stampede, Bile-Belly Troll 2; Belly Belch, Bile-Belly Troll 1); 1 Troll Bile Pools, the most at once 1, the level's cap 1
    LA3.2: 49 pools of Lingering Bile (Pack Flanker 5, a body gone before its pool 10, Skirmisher 34); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.2: the most pools of Lingering Bile at once 1 (on tick 9029), the level's cap 1
    LA3.2: 49 pools; 0 laid over one that still waited or stood
    LA3.2: 6 pairs of pools on one site, one after the other's end; the least wait 283 ticks, the site's rest 90 ticks
    LA3.2: 0 pools seen past a fight's clearing
    LA3.2: the regular roles met, in the order of their first bodies: Swarmer at 60, Heavy Shieldbearer at 3600, Pack Flanker at 7200, Skirmisher at 10800
    LA3.2: 0 tougher bodies; the tougher tier from level 6
    LA3.2: 0 Splitters of the wave, 0 broods (); the roster's count 3
    LA3.2: Giant Marsh Leech 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Bloodfen Mosquito Queen 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 4
    LA3.2: 2 named elites (enemy_la3_coven_mire_witch, enemy_la3_bile_belly_troll); 12 hazards of theirs (Drowned Toll, Coven Mire-Witch 7; Mire Grasp, Coven Mire-Witch 2; Acid Stampede, Bile-Belly Troll 2; Belly Belch, Bile-Belly Troll 1); 1 Troll Bile Pools, the most at once 1, the level's cap 1
    LA3.3: 43 pools of Lingering Bile (Pack Flanker 8, Skirmisher 34, a body gone before its pool 1); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.3: the most pools of Lingering Bile at once 1 (on tick 7623), the level's cap 1
    LA3.3: 43 pools; 0 laid over one that still waited or stood
    LA3.3: 11 pairs of pools on one site, one after the other's end; the least wait 98 ticks, the site's rest 90 ticks
    LA3.3: 0 pools seen past a fight's clearing
    LA3.3: the regular roles met, in the order of their first bodies: Swarmer at 60, Sapper at 3600, Pack Flanker at 7200, Splitter at 10800, Skirmisher at 14400, Heavy Shieldbearer at 18000
    LA3.3: 0 tougher bodies; the tougher tier from level 6
    LA3.3: 463 Splitters of the wave, 176 broods (16 of 1, 39 of 2, 121 of 3); the roster's count 3
    LA3.3: Fen Hydra-Spawn 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Toadback Smuggler 2 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 2 through the wall by the kit's word), the most at once 2 of a cap of 2; Drowned Colossus 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0
    LA3.3: 2 named elites (enemy_la3_bile_belly_troll, enemy_la3_coven_mire_witch); 9 hazards of theirs (Acid Stampede, Bile-Belly Troll 2; Belly Belch, Bile-Belly Troll 1; Drowned Toll, Coven Mire-Witch 4; Mire Grasp, Coven Mire-Witch 2); 1 Troll Bile Pools, the most at once 1, the level's cap 1
    LA3.4: 71 pools of Lingering Bile (Pack Flanker 13, Skirmisher 39, a body gone before its pool 19); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.4: the most pools of Lingering Bile at once 2 (on tick 7573), the level's cap 2
    LA3.4: 71 pools; 0 laid over one that still waited or stood
    LA3.4: 30 pairs of pools on one site, one after the other's end; the least wait 105 ticks, the site's rest 90 ticks
    LA3.4: 0 pools seen past a fight's clearing
    LA3.4: the regular roles met, in the order of their first bodies: Swarmer at 60, War Banner at 3600, Pack Flanker at 7209, Flier at 10800, Skirmisher at 14400, Heavy Shieldbearer at 18000, Splitter at 19415
    LA3.4: 0 tougher bodies; the tougher tier from level 6
    LA3.4: 240 Splitters of the wave, 89 broods (8 of 1, 14 of 2, 67 of 3); the roster's count 3
    LA3.4: Giant Mire Troll 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Drowned Bell-Captain 12 helpers (12 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 5 of a cap of 6; Marsh-Gas Ferryman 9 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 9 through the wall by the kit's word), the most at once 3 of a cap of 3
    LA3.4: 2 named elites (enemy_la3_bile_belly_troll, enemy_la3_coven_mire_witch); 9 hazards of theirs (Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 1; Drowned Toll, Coven Mire-Witch 5); 2 Troll Bile Pools, the most at once 2, the level's cap 2
    LA3.5: 68 pools of Lingering Bile (Pack Flanker 15, Skirmisher 38, a body gone before its pool 15); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.5: the most pools of Lingering Bile at once 2 (on tick 7488), the level's cap 2
    LA3.5: 68 pools; 0 laid over one that still waited or stood
    LA3.5: 26 pairs of pools on one site, one after the other's end; the least wait 98 ticks, the site's rest 90 ticks
    LA3.5: 0 pools seen past a fight's clearing
    LA3.5: the regular roles met, in the order of their first bodies: Swarmer at 60, Burrower at 3600, Pack Flanker at 7200, Skirmisher at 10800, Sapper at 14400, Heavy Shieldbearer at 18000, Splitter at 19435, Flier at 21600
    LA3.5: 0 tougher bodies; the tougher tier from level 6
    LA3.5: 248 Splitters of the wave, 79 broods (9 of 1, 10 of 2, 60 of 3); the roster's count 3
    LA3.5: Drowned Colossus 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Toadback Smuggler 2 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 2 through the wall by the kit's word), the most at once 2 of a cap of 2; Bloodfen Mosquito Queen 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 4
    LA3.5: 2 named elites (enemy_la3_bile_belly_troll, enemy_la3_coven_mire_witch); 11 hazards of theirs (Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 1; Drowned Toll, Coven Mire-Witch 5; Mire Grasp, Coven Mire-Witch 2); 2 Troll Bile Pools, the most at once 2, the level's cap 2
    LA3.6: 89 pools of Lingering Bile (Pack Flanker 31, Skirmisher 45, a body gone before its pool 13); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.6: the most pools of Lingering Bile at once 2 (on tick 4445), the level's cap 2
    LA3.6: 89 pools; 0 laid over one that still waited or stood
    LA3.6: 52 pairs of pools on one site, one after the other's end; the least wait 96 ticks, the site's rest 90 ticks
    LA3.6: 0 pools seen past a fight's clearing
    LA3.6: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600, Plunderer at 8400, Skirmisher at 10800, Sapper at 14400, Heavy Shieldbearer at 18000, Splitter at 18176, Flier at 21600
    LA3.6: 2630 tougher bodies, the first a Skirmisher (enemy_la3_venom_toad, regular) on the wave's tick 10800; the tougher tier from level 6
    LA3.6: 292 Splitters of the wave, 88 broods (4 of 1, 10 of 2, 74 of 3); the roster's count 3
    LA3.6: Fen Hydra-Spawn 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Drowned Bell-Captain 12 helpers (12 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 5 of a cap of 6; Marsh-Gas Ferryman 6 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 6 through the wall by the kit's word), the most at once 3 of a cap of 3
    LA3.6: 2 named elites (enemy_la3_coven_mire_witch, enemy_la3_bile_belly_troll); 13 hazards of theirs (Drowned Toll, Coven Mire-Witch 6; Mire Grasp, Coven Mire-Witch 3; Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 1); 2 Troll Bile Pools, the most at once 2, the level's cap 2
    LA3.7: 107 pools of Lingering Bile (Pack Flanker 44, Skirmisher 57, a body gone before its pool 6); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.7: the most pools of Lingering Bile at once 2 (on tick 3861), the level's cap 2
    LA3.7: 107 pools; 0 laid over one that still waited or stood
    LA3.7: 73 pairs of pools on one site, one after the other's end; the least wait 98 ticks, the site's rest 90 ticks
    LA3.7: 0 pools seen past a fight's clearing
    LA3.7: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600, Plunderer at 8400, Skirmisher at 10800, Sapper at 14400, Heavy Shieldbearer at 18000, Splitter at 19420, Flier at 21600
    LA3.7: 2945 tougher bodies, the first a Pack Flanker (enemy_la3_marsh_leech, regular) on the wave's tick 3600; the tougher tier from level 6
    LA3.7: 246 Splitters of the wave, 83 broods (1 of 1, 12 of 2, 70 of 3); the roster's count 3
    LA3.7: Bloodfen Mosquito Queen 6 helpers (6 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 3 of a cap of 4; Toadback Smuggler 2 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 2 through the wall by the kit's word), the most at once 2 of a cap of 2; Drowned Colossus 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0
    LA3.7: 2 named elites (enemy_la3_coven_mire_witch, enemy_la3_bile_belly_troll); 6 hazards of theirs (Drowned Toll, Coven Mire-Witch 6); 0 Troll Bile Pools, the most at once 0, the level's cap 2
    LA3.8: 88 pools of Lingering Bile (Pack Flanker 39, a body gone before its pool 10, Skirmisher 39); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.8: the most pools of Lingering Bile at once 2 (on tick 3896), the level's cap 2
    LA3.8: 88 pools; 0 laid over one that still waited or stood
    LA3.8: 48 pairs of pools on one site, one after the other's end; the least wait 135 ticks, the site's rest 90 ticks
    LA3.8: 0 pools seen past a fight's clearing
    LA3.8: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600, Plunderer at 8400, Skirmisher at 10800, Sapper at 14400, Heavy Shieldbearer at 18000, Splitter at 19383, Flier at 21600
    LA3.8: 3857 tougher bodies, the first a Pack Flanker (enemy_la3_marsh_leech, regular) on the wave's tick 3600; the tougher tier from level 6
    LA3.8: 283 Splitters of the wave, 84 broods (4 of 1, 12 of 2, 68 of 3); the roster's count 3
    LA3.8: Drowned Bell-Captain 12 helpers (12 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 4 of a cap of 6; Fen Hydra-Spawn 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Drowned Colossus 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0
    LA3.8: 2 named elites (enemy_la3_coven_mire_witch, enemy_la3_bile_belly_troll); 16 hazards of theirs (Drowned Toll, Coven Mire-Witch 7; Mire Grasp, Coven Mire-Witch 3; Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 3); 4 Troll Bile Pools, the most at once 2, the level's cap 2
    LA3.9: 101 pools of Lingering Bile (Pack Flanker 40, Skirmisher 52, a body gone before its pool 9); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.9: the most pools of Lingering Bile at once 2 (on tick 4144), the level's cap 2
    LA3.9: 101 pools; 0 laid over one that still waited or stood
    LA3.9: 94 pairs of pools on one site, one after the other's end; the least wait 95 ticks, the site's rest 90 ticks
    LA3.9: 0 pools seen past a fight's clearing
    LA3.9: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600, Plunderer at 8400, Skirmisher at 10800, Sapper at 14400, Heavy Shieldbearer at 18000, Splitter at 19507, Flier at 21600
    LA3.9: 6299 tougher bodies, the first a Plunderer (enemy_la3_sunken_peddler, regular) on the wave's tick 8400; the tougher tier from level 6
    LA3.9: 297 Splitters of the wave, 89 broods (13 of 2, 76 of 3); the roster's count 3
    LA3.9: Marsh-Gas Ferryman 9 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 9 through the wall by the kit's word), the most at once 3 of a cap of 3; Bloodfen Mosquito Queen 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 4; Fen Hydra-Spawn 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0
    LA3.9: 2 named elites (enemy_la3_coven_mire_witch, enemy_la3_bile_belly_troll); 15 hazards of theirs (Drowned Toll, Coven Mire-Witch 7; Mire Grasp, Coven Mire-Witch 3; Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 2); 3 Troll Bile Pools, the most at once 2, the level's cap 2
    LA3.10: 130 pools of Lingering Bile (Pack Flanker 52, a body gone before its pool 14, Skirmisher 64); a radius of 0.5 L, a tell of 36 ticks, live 150 ticks
    LA3.10: the most pools of Lingering Bile at once 2 (on tick 3921), the level's cap 2
    LA3.10: 130 pools; 0 laid over one that still waited or stood
    LA3.10: 58 pairs of pools on one site, one after the other's end; the least wait 98 ticks, the site's rest 90 ticks
    LA3.10: 0 pools seen past a fight's clearing
    LA3.10: the regular roles met, in the order of their first bodies: Swarmer at 60, Pack Flanker at 3600, Plunderer at 10800, Skirmisher at 10800, Heavy Shieldbearer at 14400, Splitter at 19446, Flier at 21600, War Banner at 43200
    LA3.10: 9841 tougher bodies, the first a Plunderer (enemy_la3_sunken_peddler, regular) on the wave's tick 10800; the tougher tier from level 6
    LA3.10: 513 Splitters of the wave, 165 broods (10 of 1, 18 of 2, 137 of 3); the roster's count 3
    LA3.10: Drowned Colossus 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0; Drowned Bell-Captain 12 helpers (12 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 4 of a cap of 6; Lord 0 helpers (0 on a told mark, 0 moved to the wall from a mark the rider stood too near, 0 through the wall by the kit's word), the most at once 0 of a cap of 0
    LA3.10: 2 named elites (enemy_la3_bile_belly_troll, enemy_la3_coven_mire_witch); 9 hazards of theirs (Acid Stampede, Bile-Belly Troll 3; Belly Belch, Bile-Belly Troll 1; Drowned Toll, Coven Mire-Witch 5); 2 Troll Bile Pools, the most at once 2, the level's cap 2

Read across the ten (the same lines, counted): 764 pools of the land's rule, every one the card's ring,
tell and live time, none laid over another, none past a clearing, never more at once than the level's cap
(1 on LA3.1 to LA3.3, 2 from LA3.4), the least rest of a site 95 ticks (LA3.9) against the card's 90. Helpers: the
Drowned Bell-Captain 12 a fight, all on told marks (LA3.4, 6, 8, 10); the Giant Bog Drowned 12 (11 on told
marks, 1 moved to the wall); the Marsh-Gas Ferryman 9 through the wall (LA3.1, 4, 9; 6 on LA3.6); the Toadback
Smuggler 2 through the wall (LA3.3, 5, 7); the Bloodfen Mosquito Queen 6 on told marks on LA3.7 and 0 on
LA3.2, 5, 9, where the kept-alive rider killed her before a call: her call on those three levels is NOT
SEEN by this piece. (MENDED at r5, above: he did not kill her before a call; the way-out check played
Block Drop in the call's place. The call is ridden at r5 on LA3.2.) No fight over its cap; no helper of another land; none nearer the rider than the
clearance. The lord called none.

### The rides in the other windows (rides/levels-kept-alive-windows.md)

`node bots/levels.mjs --land 3 --windows ipad,phoneUpright,phoneSideways --jobs 2 --out
tests/lands/la3/rides/levels-kept-alive-windows.md`, niced, 3:57:41 to 4:22:24 PM, exit 0 (beside my own
work: no wall time claimed). The tool's own lines: 10 of 10 levels reach their own end in every ride; of
30 rides 0 throw; 0 sound cues fired that the list does not name. The caps, the director's count judged by
whether a body of an event stood alive at the step: cap_phone 150, highest 149 (LA3.10, phoneUpright),
holds; cap_event_phone 220, highest 183 (LA3.7, phoneSideways, 9:02), holds; cap_ipad 220, highest 145,
holds; cap_event_ipad 300, highest 172, holds; the computer's row not ridden. LA3.7's "Fights won 2 of 3"
is the Smuggler's escape (a Runner's fight ends so by its card), as in r1. This is the kept-alive TEST
rider: it says the levels stand in three shapes of window, nothing of balance.

### What a player sees, by this piece

Nothing new: no file of the game is touched. What the tests now hold of what he sees in the Blighted Mire:
the green pools the Flankers, Skirmishers and Sappers leave are always told before they bite, never
stacked, never more than the level allows, and gone by the time a fight's warning clears the field; no
role and no tougher body comes earlier than the plan's table says; a boss's helpers come where the ground
told him they would, or out of the wall where the kit says so, never on top of him; the Baron runs his
three phases in the card's order with no helpers, and his first fall hands over the aurochs and opens the
Ashen Wastes' gate (land 4). The four differences of r3 stand as they stood (D1, D3; the cures the enemies
builder's); F1 and Q1 unchanged.

### PICKS of r4 (7; all in tests/lands/la3/, none in src)

1. level.ts: a helper counts as on its told mark within its own radius of it (ENEMIES-bosses.md l.108
   names the mark, no tolerance).
2. level.ts: "through the wall by the kit's word" is allowed only to the Bombardier's and the Runner's
   helpers, where no mark was told (ENEMIES-bosses.md l.362; l.546 with l.85).
3. level.ts: a helper on the wall beside an empty told mark that the rider stood nearer than the
   clearance is the frame's move, not a fault (l.108 with l.630; the lead, Dec 2, 7:58 PM).
4. level.ts: a pool's tell is counted from the hazard's own tellAt, not from its laying
   (ENEMIES-behaviours.md l.551).
5. elites.ts: a Troll Bile Pool is known by the card its bag names, whichever attack left it, and all
   stand under the one cap (ENEMIES-elites.md l.170, l.177).
6. level-10-ride.test.ts: the lord's grant is held as the app's settlement of a level won (mount, next
   land); the armour's opening in the Store is not held here (GAME-PLAN-exact-rules.md l.89, l.127).
7. ride.ts: what a ride saw may be written to out/work/ (git-ignored) when LA3_SEEN names a folder; never
   committed, read by no test (a reader's help; no plan line).

### Notes

- ld3f (R53): this head holds no mark whose cure is the riders' 6b83ebfc (the loan was D2, never a mark
  here); that sha is not fetched and not merged. The head comment of find.test.ts ("no ride of the bots
  lays a loan") turns stale when B2 lands with it; a word for the round after, not a fault.
- The seam Land 8 asked of the Bombardier is its own head on its own line (e48cc4a8, taken for B2 by the
  lead's ld3g); its record is work/reports/boss_roles_builder.md on that line. Nothing of it is here.
- Land 5's failing test for the place of a blow at the signature's `hit` (tests/lands/la5/
  sign-hit-place.test.ts at e04bb4e9, EXPECTED FAIL D5, owner boss_roles_builder) is mine to cure in
  beat.ts in a sha of its own over round B; not begun.

### NOT DONE

- The Mosquito Queen's call on LA3.2, 5 and 9 (not seen: killed first); a fight ridden alone would show it.
  (MENDED at r5, above: not "killed first"; ridden at r5 on LA3.2.)
- The armour of the land in the Store; the plan's riders (`expected`, `all`) on the watched bed.
- The four cures (D1, D3: the enemies builder's); Q1 (the keeper's row).
- No stored ride, no MANIFEST, no src, no config moved. work/PICKS.md not written.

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
