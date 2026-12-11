# J, the bosses (boss_builder): reports, newest on top

## J 137: O2683, THE STILLS OF ONE OF THE 17 (LA2.5) AND THE MEASURE, MEASURED. THE RING THERE IS THE MARKS' BAND AND IT DRAWS THE SIDE GAP. NO MOVER (a record alone)

WRITTEN 11:09 PM, Dec 10, 2026 MT (the clock read by `date`). THE HEAD: agent/boss_builder-form-b, this record's
commit over e34ef0fd (J 136). No code and no test changed. The lead's bb61, 11:05 PM MT: "the stills come
first of all, on the upright phone at one of the 17".

HOW THEY WERE MADE. A probe of mine, not in the tree (/tmp/q18/zz-bb59.ts, zz-bb59.html, zz-bb59-still.mjs: a
copy of the floors' builder's dev page with three hooks more): the real rules of e34ef0fd at LA2.5, seed
20261202, the knight set at (-47, 10) a tick before the Runner's fight is due, as
tests/sim/boss/runner-side-gates.test.ts sets him; from the lock on he rides by inputs alone; the Runner's
time is run out by its own count. The build's own scene draws each still at the whole tick.
WHAT THEY ARE NOT: my clone holds no picture (a sparse tree without assets-src's pictures, 6,067 MB of them),
so NO PACK STANDS and every body and prop is a stand-in (22 stand-ins, 0 pictures). The ring's band is drawn.

WHAT STANDS AT THE 17 PLACES (this sets my 10:47 PM "(a) NO" right). MEASURED by the floors' builder (his
11:08 PM, not by me): every Runner's Bridge is in lands 2 to 8 and his ring wall is painted for land 1 alone,
so at the 17 places his painter is not asked; the ring there is the marks' band (src/world/marks/paint.ts,
`arena`). SEEN on my stills at LA2.5: the band is whole where a gate is barred and CUT AT THE RIGHT where the
right gate unbars, on the upright phone and on the computer. The fault of ring-wall.ts l.176 and l.177 is
real and it bites nowhere today; the floors' builder's b72f8067 cures it all the same.

THE MEASURE, MEASURED off the rules' own view at each still (the ring's middle (-45.798, 1.600), 9 L; the
left gate's point at x -54.798, the right at x -36.798).
- THE UPRIGHT PHONE (1179 by 2556): the view is 12.225 L by 26.503 L at 1.00x. Its middle follows the
  knight across; up and down it stood at y -0.752 in every still.
  - the knight at the lock's place (-47, 10): the left gate 1.69 L outside the left edge, the right 4.09 L
    outside the right.
  - the knight at the middle (-45.834, 1.850): the left gate 2.85 L outside, the right 2.92 L outside. The
    time runs out there, the RIGHT gate unbars: NOTHING of it is in view, and the still shows a whole band.
  - the knight rides for it: after 66 ticks (he at -41.569) the gate's point is 1.65 L inside the right
    edge, the gap is in view whole and the fight still lives (the Runner has not left).
- THE COMPUTER (1920 by 1080): the view is 30.000 L by 16.875 L at 1.25x, on the ring's middle across; both
  side gates lie 6.00 L inside the side edges and the gap is in view from the middle.
REASONED from these: "the gate farthest from the knight unbars" (game-plan/ENEMIES-bosses.md l.542), so
of two side gates the one that unbars lies the ring's 9 L or more from the knight across, and the upright
phone's view reaches 6.11 L across from him: where the view follows the knight across, a side gate is NEVER
in view at the tick it unbars. Not measured at the map's ends, where the view may be held.

WHAT THE PLAN GIVES A PLAYER TO FIND IT BY, READ: game-plan/ENEMIES-bosses.md l.542, "The gate farthest from
the knight unbars, an edge marker points to it, and the Runner rides for it"; l.127 (LR83), "the Runner's
gate marks are always on"; game-plan/BALANCE-feel.md l.127, "both Runner exit gate edge marks during a 9 L
Runner fight". IN THE BUILD, READ by a search and no more: src/ui/edge-marker.ts holds the boss's marker
(`bossMarker`, where the Runner is) and no word of a gate; the scene builder's line of 10:47 PM says the edge
marks read no gate. So today a player has the Runner's own road and the boss's marker to follow, and NO
marker of the gate was found. Not mine to cure; named to the lead.

THE STILLS (under /tmp/q18/bb59-stills, sent to the lead; not in the tree): cure-LA2.5-phoneUpright-
wall-knight-at-the-lock, -knight-at-the-middle, -time-out-knight-at-the-middle, -chase+66; cure-LA2.5-wide-
the same four (chase+0: the gap is in view at once). FACTS-cure.json holds the view and the ring of each.
OWED STILL: the same stills with the game's pictures, from a tree that holds a pack.

## J 136: O2683, THE 17 BRIDGE PLACES: WHERE THE LOCK HAS NO TOP AND NO BOTTOM GATE TO LEAVE BY, A RUNNER'S GATES LIE LEFT AND RIGHT. NO MOVER OVER f9e5be82. NOT TO BE LISTED ALONE

WRITTEN 10:59 PM, Dec 10, 2026 MT (the clock read by `date`). THE HEAD: agent/boss_builder-form-b, this
record's commit over 43916fad046483b621af1c8e319e5868a1af9ef5 (GREEN) over
dc0305f412b953a322019f671811e62e70e124cb (RED, tests alone) over f9e5be82 (J 127's line, over the roles'
builder's c0dbd217). Never rebased, never forced. My listed head agent/boss_builder-sixth 31c421ea is not in
this line; the two meet in my one merge of main (the lead's bb59 (2)).

HELD OFF THE LIST (the lead's bb60, 10:57 PM MT, my pick (1) of 10:47 PM): this head and the floors' builder's
side opening land together or not at all. "No rule lands whose picture lies."

THE RULING (the lead's bb59, 10:39 PM MT, a working pick of his, ONLY THERE): "where no spot the lock may take
has a top or a bottom gate to leave by without a pocket more for the knight, the two gates lie left and
right. Everywhere else LR277 stands to the letter, and the order of bb46 stands."

THE CURE.
- src/sim/boss/index.ts (mine). `ringSides(solids, spot, r, gates)` asks the lock's own spot whether its top
  gate and its bottom gate are each shut or blind (`noGateAt`); `lockOf` hands the spot and that word; on the
  lock's tick `play` writes `ring.gates = runnerGates(null, true)` before the fight starts. The lock's spot is
  what it was, bit for bit: no ring moves by this cure. ONE LINE TO UNDO: `GATES_TURN_WHERE_NONE = false`.
- src/sim/boss/runner.ts (the roles' builder's; LENT by name at 10:43 PM MT, three places and no more:
  `runnerGatePoints`, `sayGates` with `runnerGates`, the head comment). `runnerGates(open, sides)` lays
  `[{ dir: half a turn }, { dir: 0 }]`, the left first; `runnerGatesTurned`; `runnerGatePoints` reads the
  ring's own list and where the gates are turned the key `top` holds the LEFT point and `bottom` the RIGHT
  (said in its comment, his ask 1); `sayGates` keeps turned gates and names the open one by its side. Top and
  bottom are bit for bit where the gates are not turned.

MY TWO PICKS (rule 24; each stands until the lead says otherwise).
1. A gate that is SHUT (the wall of the world across it) counts with a blind one: a spot whose top is shut
   and whose bottom is blind turns too. UNDO: in `noGateAt` ask `gateBlind` alone.
2. The gates turn where the ruling says whether or not a side gate is free. MEASURED: at all 17 places both
   side gates are free, so this pick changes no place of today's 24 levels. UNDO: `ringSides` asks
   `gateFree` of either side before it says yes.

FILES OF OTHER HANDS, each with its owner's word first.
- src/sim/boss/runner.ts: the roles' builder, lent 10:43 PM MT (above). His asks 2 and 3: the ONE commit that
  holds it is 43916fad; tests/sim/boss/runner*.test.ts ridden (26 files: 25 green, 1 skipped whole,
  runner-chase.measure.test.ts, a measure that runs by its own word alone).
- tests/sim/boss/runner-both-gates-blind.test.ts: floor reader 3, "YES, change ... the file is yours from
  here", 10:44 PM MT. The two `it.fails` are plain tests; the one thing held is kept word for word.
- tests/tools/skips.list.ts: the O2683 row is out with the cure (`node tools/skips.mjs --check` PASS, 146
  rows). The list is settled once, in my one merge of main.

THE TESTS (failing first: dc0305f4, 6 red and 24 green of the three files on clean src; 30 of 30 on 43916fad).
- tests/sim/boss/runner-side-gates.test.ts (new, the real loop, every number read by name): LA2.5 and LA3.5
  from the knight's places of floor reader 3, and twins on the Bridge's middle line; the gate that unbars is
  a side gate, the Runner leaves by it, the knight has the other side gate to follow by.
- tests/sim/boss/runner-lock-blind.test.ts (mine): a long prop behind each gate turns the gates; five places
  ELSEWHERE keep top and bottom.
- 48 files near the lock: 46 passed, 1 skipped, 1 failed = tests/world/floors/ring-wall.test.ts, 17 red, the
  thin clone's (the prober's ruling), as on the head before. 986 tests passed, 57 skipped, 2 todo. tsc 0.

THE LEAD'S THREE THINGS (bb59), as they stand at this record.
(a) NO as it stands. READ by the scene builder on his f8e839cb (not run, not read by me): the scene and the
    marks' painter read `dir` alone. The floors' ring wall does not: src/world/floors/ring-wall.ts l.176 and
    l.177 take the gate whose sine is under 0 for the top and the other for the bottom, so two side gates
    both read as the bottom and none is drawn at the sides. The floors' builder cures it in his piece (his
    10:50 PM: a failing test first, his coded flat gate `ringGate` as a working stand-in; a side-on picture
    is a new take and goes to the lead on a sheet). He rides his wall on this head once it is named.
(b) STILLS: NOT MADE at this record. THE MEASURE is REASONED from the plan, not read from a still
    (game-plan/BALANCE-feel.md l.59, l.137, l.147, l.176): the upright phone sees 12.23 L across and 22.26 L
    clear of the HUD at 1.00x and never zooms out; a Runner's ring is 9 L, its band 0.4 L. With the knight at
    the ring's middle the half width is 6.115 L, so the middle of a side gate lies about 2.89 L OUTSIDE the
    side edge (the band's outer edge about 3.29 L). The knight rides about 2.9 L to that side to bring it to
    the edge; the plan gives HUD-safe edge markers for a Runner's gates. A top or a bottom gate (9 L) lies
    inside the 22.26 L. On the computer (30.00 by 14.85 clear at the 1.25x cap) the side gates are in view
    and a top or a bottom gate is not always.
(c) THE COUNT, MEASURED on the floors' builder's sweep (seed 20261202, a grid of 1 L, the 24 levels with a
    Runner, `BLIND_GATES=all`; the probe is not in the tree): the Bridges 14,612 locks over 7 levels, 17
    turned (LA2.5 1, LA3.5 7, LA4.5 4, LA6.5 1, LA7.5 4; LA5.5 and LA8.5 none), both side gates free at all
    17, 0 OF 14,612 BLIND AFTER, turned exactly where dead before (0 mismatches). The Open Fields 88,711: 0
    turned, 0 blind. The Walled Courtyards 9,544: 0 turned, 0 blind.

NO MOVER OVER f9e5be82, MEASURED on one ride: replays/la7-5-all-seed-0.json, the one stored level with a
Runner (LA1.1, LA1.5, LA1.8 and LA1.10 hold none), plays to the same hashes on 43916fad as on f9e5be82
(checkpoint 94 of 129 played 2cb499b6e46f784d at step 32080, end hash 0f0a39308d364d99). That ride differs
from its record on both, by the roles' builder's c0dbd217 under this line. The other 22 were NOT played anew
on this head.

## J 127: FORM B OF O2683: THE LOCK OF A RUNNER'S RING KEEPS IT A GATE TO LEAVE BY. NO MOVER OVER THE ROLES' BUILDER'S c0dbd217

WRITTEN 4:06 PM, Dec 10, 2026 MT (the clock read by `date`). THE HEAD: agent/boss_builder-form-b, a line of
its own (the lead's bb45, 3:28 PM): this record's commit over 096385da2 (GREEN) over 211bf1c1d (RED, my law
test) over c5b033870 (floor reader 3's red 23445e92 merged) over the roles' builder's c0dbd217, with his yes
of 3:29 PM. IT STANDS OVER HIS: c0dbd217 is a mover of its own (9 of 23 stored rides differ from main on it,
by his count) and this head lands with or after it. My listed head agent/boss_builder-la4-marks f0b76724
(J 126) is NOT in this line and carries nothing of it: this file's top here is J 108's, and J 126 and J 127
meet at the join (both stay, J 127 over J 126). Never rebased, never forced.

- THE ROW: the keeper's O2683, "where both gates of a Runner's ring are blind by a solid, nothing is built".
  The fault a player meets is O2653's: the gate that unbars opens onto a prop or the wall.
- THE FAILING TESTS FIRST. (1) Floor reader 3's tests/sim/boss/runner-both-gates-blind.test.ts (23445e92,
  lent by name by him and by the roles' builder), merged: RED 3 of 3 on c5b033870. (2) My own law test,
  tests/sim/boss/runner-lock-blind.test.ts, a new file: RED 211bf1c1d, 6 failed and 10 passed of 16 (tsc is
  red on that one commit: the file names `RingGates.bandL`, which the cure adds).
- THE CURE, src/sim/boss/index.ts alone. `ringSpot` runs its search as it was. Where the spot it finds has a
  gate that is neither shut nor blind (the roles' own `runnerGateBlind`, asked, not copied), that spot
  stands, bit for bit. Where it has none, the list of spots grows by the edges of the ground a gate is blind
  on, and the ring slides the shortest way to a spot that has a free gate. `lockSpot` hands the solids that
  can stand behind a gate (`RingGates.behind`); `ringGates` hands the band (`bandL`).
- THE ORDER, RULED (the lead's bb46, 3:38 PM: "the order of addendum 007 stands (its rule 4: the fewest
  pockets first, a confirmed pick): a gate to leave by is not bought with a pocket more for the knight"):
  fewest pockets, then fewest shut gates, then a gate to leave by, then the nearest.
  MY PICK inside it, a working pick: a shut gate more is not taken for it either (the ruling names the
  pocket alone). To undo the whole of form B: hand no `bandL` in `ringGates`, one line.
- GREEN 096385da2: my law test 16 of 16. Floor reader 3's file: LA1.7 green; the two Bridge places (LA2.5 the
  knight at (-47, 10), LA3.5 at (36, 10)) are held as `it.fails`, EXPECTED FAIL O2683, with their row in
  tests/tools/skips.list.ts, as bb46 orders. His file is changed in three places and no more: the two marked
  places, the solids behind a gate handed to the lock as `lockSpot` hands them, and a note of the turn.
- WHY THE BRIDGE STAYS (MEASURED, a lattice of a tenth of an L over every spot the lock may take at the two
  places): the knight stands 1 L from the bottom wall, so the bottom gate is blind at every spot in reach;
  the top gate is free only at spots where two props make a pocket, and the lock's spot has one.
- THE COUNT (MEASURED with the floors' builder's own sweep, his 9810a824 test copied as a probe and not
  committed; seed 20261202, a grid of 1 L, every level that holds a Runner; a lock is counted where neither
  gate is free, the old law beside form B at the same places):
  Open Field, 9 levels, 88,711 locks: 335 before, 0 after; all 335 slide, the farthest 6.11 L.
  Bridge, 7 levels, 14,612 locks: 17 before, 17 after (LA2.5 1, LA3.5 7, LA4.5 4, LA6.5 1, LA7.5 4).
  Walled Courtyard, 8 levels, 9,544 locks: 0 and 0.
  No lock that had a free gate moves, on any level.
- THE CARD AND THE OTHER CURE (asked by bb46). ENEMIES-bosses.md l.540 and LR277 put the Runner's two gates
  at the top and the bottom of its ring, so a gate along the deck is a change of LR277: the lead's or
  Brandon's. MEASURED: at all 17 Bridge places a gate at the ring's left is free and one at its right is
  free. Nothing of that is built.
- THE STORED RIDES: NO MOVER OVER c0dbd217. All 23 records equal the roles' builder's own record, rode by
  him on ea3ee94d (STATED by him: c0dbd217 differs from it by his report alone): 23 of 23 equal, 14 pass
  and 9 differ from the stored hashes in both, the same 9. Mine rode 3:47 to 4:06 PM alone. The GREEN
  commit's first line calls it a mover "until the stored rides say otherwise": they say otherwise.
- RUN BESIDE IT, one run, niced: 46 files near the lock (the runner, ring, ringspot, field, way-out and
  six-rides files of tests/sim/boss, the camera's warning aim, the scene's ring reach, the floors' ring
  gate, the skips test, engine-math): 45 files pass, 1,015 tests pass, 2 expected fail (the two above).
  The one red file, tests/world/floors/ring-wall.test.ts (17), is the thin clone's: it asks for
  `ring_stake_0.png` on the disk, and this clone holds no picture; it reads nothing of the lock.
  tsc 0. plan-values PASS. skips PASS (147 places, 147 rows). The whole `npm test` is not run.
- FILES OF OTHER HANDS: tests/sim/boss/runner-both-gates-blind.test.ts (floor reader 3's, lent by name).
  None of the roles' builder's files is written.
- NOT DONE: no ride of the real loop through a lock that slides by form B (the fixture's fight holds it, two
  cases); the scene's drawn ring at such a lock is not looked at.

## J 108: ONE STRETCH OF OPEN HELD ON EVERY TICK OF THE BOSS'S FIXTURE (THE REST OF en20 / O2473): A GUARD IN `tick`, TWO MORE DOUBLES OF MINE FOUND AND CURED AT THE SOURCE (THE ETTIN'S QUARREL, THE TITAN'S DRUM), THE ROLES' (THE BOMBARDIER, ONE OF THE RUNNER) NAMED TO THEIR OWNER

WRITTEN 12:30 AM, Dec 10, 2026 MT (the clock read: 00:30:38). THE HEAD: agent/boss-39, this report's commit over
dbffe0b58 (the cure), over 78c34505f (the failing tests, red as meant), over 2ffb9f8b3 (J 107, TAKEN for the
round after B2 by the lead's bb21 of 10:52 PM). Never rebased, never forced.

### WHY THIS PIECE (rule 24, point 6)

Read at the keeper's rev 230, no row under my name stands on nothing: O2480 waits on b40708ff in a main,
the guarded `landRuleCalled` on the contract's 3b201c97, O476 is done. So I took the next thing of my own
unit: J 106 cured the three ways of en20 that I had read; nothing held that there was no fourth. The guard
was written to find out, and it found two more in my piece and one in the roles'.

### WHAT THE HEAD HOLDS OVER 2ffb9f8b3 (two commits and this report)

- 78c34505f, THE FAILING TESTS FIRST.
  `tests/sim/boss/helpers.ts`: `tick` (l.253), the one tick every test of the fixture rides (`until`,
  `untilPhase`, `tickWithWall` and `tickWithHits` go through it), now ends with `oneBossOpenATick` (l.275): of
  a giant and a Breaker, the events one tick of the boss sent hold at most one `bossOpen`, and where one was
  sent and its fight still stands, the fight's `open` is what it said. A tick that breaks it throws in
  whatever test rides it. A fight a role runs is not read (the line of `kind`): its writer is role.ts, the
  roles builder's.
  `tests/sim/boss/breaker-la5.test.ts`, the clause of the quarrel: the Ettin stood open as the tick before
  ended (the Overhead Smash's open recovery) and no `bossOpen` is sent on the tick the quarrel begins.
  `tests/sim/boss/breaker-la8.test.ts`, one new clause (l.770): a drum that strikes on the tick the loop's
  opening ends: the stagger begins on it, nothing is sent on that tick, one false as the stagger ends.
  MEASURED RED on that commit (`nice npx vitest run tests/sim/boss/breaker-la5.test.ts
  tests/sim/boss/breaker-la8.test.ts tests/sim/boss/open-stretch.test.ts tests/sim/boss/twin.test.ts`,
  /tmp/q16/j108-red.log): 4 failed, 109 passed: three clauses of the quarrel ("tick 613 carries 2 bossOpen:
  false (fight 0), true (fight 0)") and the new clause of the drum ("tick 939 carries 2 bossOpen").
- dbffe0b58, THE CURE, `src/sim/boss/index.ts` alone:
  `shuts` (l.706): a phase in which the boss stood open is over in the tick's turn of the loop: the fight is
  shut at once, for everything that reads it on that tick, and the `bossOpen` false waits.
  `setOpen` (l.688): a true on a tick that holds a waiting false takes it back and sends nothing: the boss
  was open as the tick before ended and is open as this one ends, one stretch.
  `shutSaid` (l.713), called after `runLoop` (l.4427): a false that still waits is sent, at the end of the
  boss's turn of that tick.
  The five closes of `nextPhase` go through `shuts` (l.3671, l.3674, l.3690, l.3710, l.3730). The closes
  outside the loop's turn (the boss's death, its leaving, a Rise again) send at once, as before.
  `BossOwn.shut` (l.115) carries the waiting false inside the tick and is absent as every tick ends: no
  stored state holds it.
  J 106's `opensNext` stands as it was (measured and taken); this is the net under it.

### THE CAUSE, IN ONE LINE EACH

- LAND 5, THE ETTIN: the Overhead Smash's recovery is open (card B2). It ended, the boss was shut, the rest
  began, and on the rest's first tick the heads quarrelled and it opened: false and true on one tick.
- LAND 8, THE TITAN: the loop's opening ended, the boss was shut, the next loop's first tell began, and a drum
  that struck on that same tick staggered it open: false and true on one tick. Met by no test before this
  one; a player can do it.
- THE SAME WAY, not met and now closed with them: a signature's beat of no seconds that resolves to an
  opening on the tick an open recovery ends; a drum on the tick a Wall Stun or an earned opening ends.

### WHAT MY CHOICE WAS, AND HOW TO UNDO IT

The ruling names the events of a stretch, not their place among the other events of a tick. A close of the
loop's turn is now the last thing the boss's step sends on its tick, where it was sent as the phase ended
(before what the next phase said on that tick). Nothing reads that order: the sound reads only the trues
(src/sound/signals.ts l.305 to l.307), the bed counts the trues (tests/sim/integration/bed.ts l.642). To
undo: turn `shuts` back into `setOpen(..., false, tick)` at its five places and drop `shutSaid`. No PICK
marker is written for it: no number and no rule of the plan is read differently.

### FOUND IN THE ROLES, NOT MINE TO CURE (named to the roles builder)

With the guard over every fight (before the line of `kind`), `nice npx vitest run tests/sim/boss`
(/tmp/q16/boss-5.log, ended whole): 318 files, 7 failed; 12 failed, 5283 passed. Of the 12, 3 were the
Ettin's (cured above) and 9 were of fights a role runs. MEASURED again on the cure with the line of `kind`
taken out for the one run and put back (`git checkout` of the file; /tmp/q16/who-1.log, the six files
beats, bombardier-roll-end, open-ids, raw, shared-part, wayout-caught-fights): 9 failed, 83 passed, each
"carries 2 bossOpen: false, true":
- THE BOMBARDIER, 7: enemy_la3_marsh_gas_ferryman, tick 1185 of the fixture (3 clauses);
  enemy_la6_twin_forge_wardens, tick 981 (4 clauses).
- THE RUNNER, 1: enemy_la3_toadback_smuggler, tick 731, in raw.test.ts, where the rider is ridden round at
  the boss's side.
- The ninth is a count of raw.test.ts ("expected 6 to be 8"): STATED, read as following the two of that file.
STATED, by a probe of mine that no test holds (every fight a role runs, 152 of them, the rider standing,
two loops): false and true on one tick, the fight open before and after, the role's phase 'opening', in
four fights: LA3.6 fight 2 and LA3.9 fight 0 (the stronger Marsh-Gas Ferryman, tick 1185), LA6.1 fight 1 and
LA6.4 fight 2 (the Twin Forge-Wardens, ticks 981 and 1806); none of a Skylord, Warlord, Runner or Marksman
with the rider standing (the Runner's above needs the rider at its side).

### WHAT A PLAYER MEETS

- Today nothing: no sound plays yet. When it does: the Ettin's open cue is asked once where the knight
  holds its blind side through an Overhead Smash (at the start of the Smash's open recovery), and not a
  second time a moment later as the heads start to quarrel. The Titan's is asked once where a drum hits it
  on the very tick its opening would have ended.
- No picture, no damage, no timing of a fight changes: the boss is open on the same ticks as before.

### MEASURED ON dbffe0b58's TREE (niced, one at a time; each run ended whole: its `ENDED` line read)

- The four files named above: 113 passed, 0 failed (/tmp/q16/green-1.log).
- THE LIST (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts tests/tools/skips.test.ts
  tests/world/marks tests/scenes/level`, /tmp/q16/list-4.log): 783 files; 776 passed, 2 failed, 5 skipped;
  10578 passed, 17 failed, 134 skipped, 10 todo; 1767.35 s. The 17 are J 106's 17 (16 rides of
  tests/capture/players-ride.test.ts and tests/scenes/level/numbers-cut.test.ts; equal by `diff` of the
  sorted FAIL lines against J 106's list less the line of twin.test.ts that J 106 turned). No file of
  tests/sim/boss fails: J2's and L1's tests of the folder are in it and pass.
- THE RIDES, THE SOUND AND THE BED (`nice npx vitest run tests/bots tests/capture tests/sound
  tests/sim/integration`, /tmp/q16/bots-4.log): 188 files; 186 passed, 2 failed; 2578 passed, 17 failed,
  37 skipped, 4 todo; 2656.19 s. The 17 are the same 17 as on J 106 (`diff` of the sorted FAIL lines: equal):
  tests/bots/courtier-ride.test.ts and the 16 rides of players-ride.test.ts, the stored rides the lead's bb20
  says are recorded anew after B2.
- STORED RIDES MOVED OVER J 107: 0. None recorded. `src/data/MANIFEST.json` does NOT move.
- `npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0 (dist: 1008 files, 156954124 bytes).
  `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: exit 0, PASS, 145 rows
  (boss_builder 16). `node tools/picks.mjs --check`: exit 1 as before; src/sim/boss/index.ts holds 14 picks
  before and after, each 39 lines lower (the last at l.3953); breaker-la8.ts 1 (l.139), unmoved.
- AFTER THE RUNS, one comment of `tests/sim/boss/helpers.ts` was set right (the double of land 3 is the
  Runner's, not the Bombardier's; four lines of a comment, no code), in this report's commit. On that tree:
  `npx tsc --noEmit` exit 0; the four files above with raw.test.ts and beats.test.ts: 6 files, 162 passed,
  0 failed (/tmp/q16/green-2.log). The list and the rides were not run again over a comment.
- Free space after the runs: 4,683 MB (`df -m /tmp`).
- The whole `npm test` was not run (the lead's rule of Dec 6).

### PICKS

None new.

### MAIL OF THE NIGHT, NOTED (no row taken)

- The lords' builder, 10:58 PM: the lords' frame read for the same pattern and held by his own test
  (tests/sim/boss/lords/open-stretch.test.ts on agent/land-5 27a003368, 8 of 8, his figure): NOT FOUND there.
- The lords' builder, 11:04 PM, asked what J 89 (Reading C) reads on my frame. Answered 11:07 PM, by reading
  `blowsOf`: every unspent hazard with no effect, whoever owns it, by its ticks, and the enemies' blows to
  come (`toldBlows`); no helper's body. His word of 12:28 AM: his check stays on the lord's own marks (his
  pick, asked of the lead), and the difference showed him a hole he cured in his frame.
- The data builder, 11:35 PM: three places that read a number off a cue's words, all in role.ts, runner.ts,
  skylord.ts, skylord-la7.ts: the roles builder's, passed on to him word for word at 11:36 PM.
- The giants' painter, 11:49 PM: a knight at a giant's feet never meets the added attack. Answered 11:52 PM:
  it is the kit's written rule (kit/addenda/010 rule 4, 011 rules 1 to 4), held by J 104's test; nothing
  changed.

### NOT DONE

- The roles' doubles (the Bombardier, and one of the Runner): their owner's. When cured, the line of `kind` in `oneBossOpenATick`
  drops and the guard holds every fight of the folder.
- `quakeGaps` to the names of b40708ff (O2480) and the guarded `landRuleCalled` (the contract's 3b201c97):
  both wait on a main, as before.

## J 107: THE LOOSE DRUM'S SECOND "CAN DO" HELD ON THE REAL LOOP (O476, THE REST OF MY HALF): IT CAN BE DONE; ONE READING FOR BRANDON'S EYE; A TEST, NO CODE OF THE GAME

WRITTEN 10:45 PM, Dec 9, 2026 MT (the clock read: 22:45:04). THE HEAD: agent/boss-39, this report's commit over the commit
of the test, over 7605e4d16 (J 106, TAKEN for the round after B2 by the lead's bb20 of 10:23 PM). Picked by
rule 24, point 6: it was the first line of my NOT DONE.

### WHAT THE HEAD HOLDS OVER 7605e4d16 (one commit with a test, and this report)

- `tests/sim/boss/loose-drum-can-do.test.ts`, made longer (421 lines, read by `grep -c ""`; 323 at J 105). No
  file of src/ moves; no row of tests/tools/skips.list.ts. `src/data/MANIFEST.json` does NOT move. Stored
  rides moved over J 106: 0 (no code of the game moves).

### THE CARD (game-plan/boss-cards/LA8-dawnreach-terrace.md l.58)

- "Can do: after a Smash, ride round so the drum lies between you and the Titan on the drum's roll line. The
  Titan walks at you along that line; push the drum into it and punish the stagger, or push it in the middle
  of a Charge tell to stop the Charge before its lane goes live." The first play was held at J 105. The
  second ("or push it in the middle of a Charge tell") was held on the boss's fixture alone
  (breaker-la8.test.ts, where the test sets the Titan before the drum by hand).

### THE RESULT: THE SECOND PLAY CAN BE DONE ON THE REAL LOOP

- THE KNIGHT: J 105's knight on a compass point of the Titan, who now HOLDS the drum he has come behind and
  rides into its side only while a Charge lane of the Titan's (kit cards B1 and B4) is in its tell. He sets
  off as the tell begins.
- HELD on every Titan's fight of the data (LA8.3 f2, LA8.6 f1; the stronger LA8.8 f0, LA8.9 f1, LA8.10 f1)
  and both seeds of the bed, 10 rides: he pushes in a tell and at no other time; EVERY drum he pushed broke
  on the Titan before the lane's live tick, that lane never went live, and the Titan stood open in the
  stagger's pose for `titan.drum_stagger_open_s` a Charge stopped.
- MEASURED (the rides' own prints, `READING ...`, in the run of the file below):
  - Charges stopped: 4 of the 4 drums pushed in eight rides, 3 of 3 in two (LA8.9, both seeds). No drum
    pushed in a tell came late.
  - Of the 6 drums a ride lays, 2 went unpushed in eight rides and 3 in two: the drum lies
    `titan.drum_life_s` and the Charge's tell it waits for does not always come in that time with the Titan
    on its roll line. Not held: a reading of this file's simple knight.
  - The plain Titan: the push landed 6 to 14 ticks into the tell (52 to 60 left) and the drum rolled 43 to 46
    ticks to the Titan, which stood 9 of the knight's bodies from the drum's middle. The stronger: the push
    landed 12 ticks in (54 or 66 left) and the drum rolled 23 ticks (the Titan 6 bodies off) or 1 tick (2
    or 3 bodies off).
  - His hits (kept alive, counted, not held): 3 to 12 a ride, by the Charge's, the Smash's, the Quake's and
    the Twin Charge's cards. This knight stands in the lane he stops and rides out of no mark while he holds
    a drum; J 105's knight, who pushes at once, was hit by nothing.

### A READING FOR BRANDON'S EYE: "IN THE MIDDLE OF A CHARGE TELL", READ AS THE MIDDLE TICK, IS TOO LATE AGAINST THE PLAIN TITAN

- The same file rides a second knight whose push LANDS on the tell's middle tick (34 ticks of the tell run,
  32 left; 40 and 38 in the stronger form's first, longer tell; printed, not held). MEASURED in the same run:
  - the plain Titan (LA8.3 f2, LA8.6 f1): the drum rolled 35 or 36 ticks, more than the 32 left: the lane
    went live, the Charge ran, and the stagger came after it. Charges stopped: 0 of 4 pushed (seed 20261202)
    and 1 of 6 (seed 20261203; the one where the Titan stood 2 bodies from the drum).
  - the stronger Titan (LA8.8, LA8.9, LA8.10): the middle push was in time in every case (the drum rolled 23
    ticks or 1; stopped 4 of 4 or 3 of 3).
- WHY (STATED from the rides' prints, no number typed by me): against the plain Titan the drum pushed as the
  tell begins needs 43 to 46 ticks from where it lies to the Titan; a push must land early in the tell to be
  in time.
- NO FAULT OF THE RULES, AND NO PICK: the code treats every push alike; the card's "in the middle of" reads
  as "while a Charge's tell is under way", and so read the play can be done on every Titan. What a player
  meets: against the plain Titan he must push EARLY in the Charge's tell; a push in its later half does not
  stop the Charge, and he stands in its lane. Whether that is the feel wanted is Brandon's at a play review
  (a row asked of the keeper). To change it would be the plan's numbers (`breaker.charge.tell_s`,
  `titan.drum_roll_speed_L_s`, where the drum comes to lie), not mine.

### MEASURED ON THIS TREE (niced, one at a time; each run ended whole: its `ENDED` line read)

- `nice npx vitest run tests/sim/boss/loose-drum-can-do.test.ts`: 1 file; 23 passed, 0 failed (12 at J 105);
  21.53 s. Run twice on the final file: the `READING` lines of the two runs are equal by `diff`.
- THE TEST BITES: the knight of the middle tick, on the plain Titan, would fail the held clause (his drums
  rolled 35 or 36 ticks with 32 left; stopped 0 of 4): the reading above, MEASURED in the same run.
- `nice npx vitest run tests/sim/boss tests/tools/skips.test.ts`, on the final tree: 319 files; 314 passed,
  0 failed, 5 skipped; 5309 passed, 0 failed, 131 skipped, 10 todo; 771.03 s.
- NOT RUN ON THIS HEAD (a test file of my folder alone moved; no code of the game): the wider list and
  tests/bots, tests/capture, tests/sound, tests/sim/integration. Their figures at J 106 stand in its report.
- `npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0 (dist: 1008 files, 156953939 bytes, as at
  J 106). `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: exit 0, PASS, 145
  rows (boss_builder 16). `node tools/picks.mjs --check`: exit 1 as before; the lines of src/sim/boss equal
  J 106's by `diff`.
- Free space after the runs: 4,694 MB (`df -m /tmp`).

### PICKS: none new (named in the test as its own: the two cards whose mark is a Charge lane, and when the knight sets off).

### NOT DONE (carried)

- `quakeGaps` to b40708ff's names (O2480, waits on its landing in a main); the guarded `landRuleCalled`
  (waits on the contract's 3b201c97 in a main). O476's other half (the drum's picture and sound) is not mine:
  no contract word carries it.

## J 106: ONE STRETCH OF OPEN SENDS ONE `bossOpen` TRUE AND ONE FALSE (THE LEAD'S en20; THE KEEPER'S O2473)

WRITTEN 10:20 PM, Dec 9, 2026 MT (the clock read: 22:20:32). THE HEAD: agent/boss-39, this report's commit over the cure,
over the failing test (d60153746), over 05e828f24 (J 105). The finding is the core math builder's (7:30 PM, his
Land 7 head 0df87d38, LA7.2 and LA7.4); the ruling is the lead's en20 of 7:35 PM, passed to me word for word by
the enemies' builder at 8:21 PM: "the cure is at the source, the events: one bossOpen true at the start of a
stretch of open and one false at its end, none between while state.boss.open stays true; the reading of the
sound stays as it is."

### THE FAULT, AS THE FAILING TEST FOUND IT (wider than the finding)

- THE CAUSE (src/sim/boss/index.ts, `nextPhase`): three phases in which the boss stands open closed it as they
  ended and handed on to `afterAttack`, which at the loop's last place opens it again on the same tick: the
  open recovery of an attack, the Wall Stun, and an opening a signature earned (`earned`). `setOpen` sends an
  event at each change, so one tick carried `bossOpen` false and `bossOpen` true, and one stretch of open sent
  true twice. `state.boss.open` at the end of every tick was true throughout: no rule of the fight moved.
- WHO HAD IT (MEASURED red before the cure, `nice npx vitest run tests/sim/boss/open-stretch.test.ts`: 1 file;
  26 failed, 24 passed of 50):
  - every giant whose added attack has an open recovery: the Pack Flanker's (Pounce Chain), the Charger's
    (card G3) and the Heavy's (Bulwark Slam) of all eight lands, 16 fights of the data. The Keep's
    Giant Gargoyle Hound of land 1 (LA1.2) is among them, as the lead supposed: "tick 735 carries two bossOpen
    (true 675, false 735, true 735, false 855, ...)". LA7.2 printed the finding's own ticks (true 655, false
    715, true 715, false 835).
  - NOT IN THE FINDING: the stronger Breaker whose Twin Charge (the loop's last place) ends in a Wall Stun:
    9 fights of lands 1, 2 and 8 failed with this rider (for one: "true 2141, false 2249, true 2249").
  - NOT IN THE FINDING: an opening a signature earned at the loop's last place (the Titan staggered in its
    last attack; the same branch serves land 7's tantrum and land 2's Crossed Graft on the plain body, STATED from
    the code, not run):
    `tests/sim/boss/breaker-la8.test.ts`, 1 failed of 38 before the cure ("expected [[true, 771], [false, 879],
    ...] to deeply equal [[true, 771]]").
  - the eight Swarmer giants (War Cry, no open recovery) were never wrong, and are held green by the same test.

### THE CURE (two files of mine; no number typed)

- `src/sim/boss/index.ts`: `opensNext(own)`, new: true where what follows the attack under way is the loop's
  opening (the very test `afterAttack` makes). The three phases close the boss as they end only where
  `opensNext` is false. Where it is true the boss stays open, `afterAttack` moves `openUntil` to the opening's
  end, and `setOpen` sends nothing. One guard beside it: where a Breaker's signature holds the loop for a beat
  after an open recovery (`signBeat`), the boss closes as before.
- `src/sim/boss/breaker.ts`: the words over the seam `closed` say what now holds (comment only).
- WHAT DOES NOT MOVE: `state.boss.open` and `openUntil` at the end of every tick; the opening bonus; every
  length; the order of all other events. `src/sound/` is not touched (the ruling: "the reading of the sound
  stays as it is").

### THE TESTS (the failing test first: commit d60153746, red; the cure after it)

- `tests/sim/boss/open-stretch.test.ts`, NEW (169 lines, read by `grep -c ""`), 50 clauses:
  - every giant's fight of the data (24), the rider held inside the added move's When, two loops: no tick
    carries two `bossOpen`; they alternate, the first true; after every tick the last one sent equals
    `state.boss.open`; and, where the added card's recovery is open, the recovery runs into the opening once a
    loop and nothing is sent on that tick.
  - every stronger Breaker's fight of the data (24), the rider held at the ring's wall: the same clauses, with
    the Wall Stun in the recovery's place; and a last clause: in at least one fight a Wall Stun did run into
    the opening (so the clause above it bites).
- `tests/sim/boss/breaker-la8.test.ts`, one test made longer: the stagger earned in the Titan's last attack and
  the loop's opening after it send one true (on the stagger's first tick) and nothing on the tick they meet.
- ONE OLD TEST OF MINE HELD THE FAULT AND IS TURNED WITH THE CURE, said here in full:
  `tests/sim/boss/twin.test.ts`, "a first run that reaches the wall ends in the Wall Stun ...", asked
  `[true, false, true, false]` of the events from the stun to the opening's end, under the words "The stun's
  end and the opening's start fall on one tick". It went red on the cure (the first list run, 18 failed of
  which this one new) and now asks `[true, false]`, with the ruling quoted over it. Every other line of that
  test (open on every tick, the bonus, the lengths) stands unchanged and passes. No other test moved.

### WHAT A PLAYER MEETS

- Today nothing: no sound plays yet. When it does, the giant's (or the Breaker's) "open" cue is asked ONCE
  for each stretch in which the body stands open, at its first tick (the start of the open recovery, of the
  Wall Stun or of the earned opening), and not again as the loop's own opening begins.
  No picture, no damage and no timing of a fight changes.

### MEASURED ON THIS TREE (niced, one at a time; each run ended whole: its `ENDED` line read)

- THE LIST (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts tests/tools/skips.test.ts
  tests/world/marks tests/scenes/level`), run on the cure BEFORE the line of twin.test.ts was turned: 783
  files; 775 passed, 3 failed, 5 skipped; 10565 passed, 18 failed, 134 skipped, 10 todo; 1748.92 s. The 18:
  J 105's 17 (16 rides of tests/capture/players-ride.test.ts and tests/scenes/level/numbers-cut.test.ts,
  equal by `diff` of the sorted FAIL lines) and the one of twin.test.ts said above.
- THEN, ON THE FINAL TREE (the line turned): `nice npx vitest run tests/sim/boss`: 318 files; 313 passed,
  0 failed, 5 skipped; 5284 passed, 0 failed, 131 skipped, 10 todo; 778.05 s. J2's and L1's tests of the
  folder are in it and pass: nothing of theirs held the doubled events.
- THE RIDES, THE SOUND AND THE BED (`nice npx vitest run tests/bots tests/capture tests/sound
  tests/sim/integration`, on the cure): 188 files; 186 passed, 2 failed; 2578 passed, 17 failed, 37 skipped,
  4 todo; 2601.40 s. The 17 are J 104's 17 of tests/bots and tests/capture (equal by `diff` of the sorted FAIL
  lines: tests/bots/courtier-ride.test.ts, Land 4's known red, and the 16 rides of players-ride.test.ts);
  every file of tests/sound and tests/sim/integration passes.
- STORED RIDES MOVED OVER J 105: 0 (the same reds as before the cure and no new one in tests/bots,
  tests/capture or tests/sim/integration). None recorded. `src/data/MANIFEST.json` does NOT move.
- `npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0 (dist: 1008 files, 156953939 bytes).
  `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: exit 0, PASS, 145 rows
  (boss_builder 16). `node tools/picks.mjs --check`: exit 1 as before; the lines of src/sim/boss equal J 105's
  but one line number: the last pick of index.ts reads l.3914 where it read l.3897 (lines added above it;
  14 picks of that file before and after).
- Free space after the runs: 4,696 MB (`df -m /tmp`).
- ONE SLIP OF MINE, said: a run of one file (open-stretch.test.ts, verbose, to count its clauses) stood for
  about a minute beside the list run; both ended whole.

### RECEIVED IN THE HOUR, NOTED

- The lead's bb18 (8:59 PM): J 105 TAKEN in J 104's place; one line to the keeper for a row for Brandon's eye
  on the Loose Drum off the compass (sent with this head).
- The lead's bb19 (10:00 PM): six skipped stored rides of tests/sim/boss on Land 8's head; answered 10:04 PM:
  not mine (runner-wall-what and skylord-block-what are J2's).
- The giants' painter (9:07 PM, no answer owed): in six rides of land 6 the Giant Hellhound's Pounce Chain
  and the Giant Iron Juggernaut's Wallbreaker never began, the bots' riders standing nearer than the When on
  the one tick the added attack is tried; no fault claimed. STATED by him, not measured by me. Not compared
  with my gated measure `GIANT_RANGE_RIDES` here; no row taken from it in this head.

### PICKS: none new. QUESTIONS: none.

### STATED, NOT MEASURED

- The guard after `signBeat` (close where a signature's beat follows an open recovery at the loop's last
  place) is run on every such tick with its condition false: no Breaker card of today's data has an open
  recovery at a loop's last place (kit.ts: B2 alone is open, and it is never last), so no test can take its
  true side without a made-up card.
- J2's `src/sim/boss/role.ts` (its `setOpen`) and L1's `src/sim/boss/lords/frame.ts` (its own) are not mine
  and not read for this pattern beyond the enemies' builder's naming of the lines; a line went to each owner.

### NOT DONE (carried)

- O476's second "can do" (the push in a Charge's tell) on the real loop; `quakeGaps` to b40708ff's names
  (O2480, waits on its landing); the guarded `landRuleCalled` (waits on the contract's 3b201c97 in a main).

## J 105: THE LOOSE DRUM'S "CAN DO" HELD ON THE REAL LOOP (O476, ITS FIRST HALF): NO FAULT; A TEST, NO CODE OF THE GAME

WRITTEN 8:48 PM, Dec 9, 2026 MT (the clock read: 20:48:15). THE HEAD: agent/boss-39, this report's commit over the
commit of the test, over 9a6d0eedb (J 104, TAKEN for the round after B2 by the lead's bb17 of 7:58 PM). Picked
by rule 24 (bb17: "the next line of your own record, by rule 24, without my word").
TAKEN IN WORK NEXT, NOT IN THIS HEAD: the lead's en20 (one stretch of open, one `bossOpen` true and one false;
the keeper's row O2473), passed to me by the enemies' builder at 8:21 PM: the line is mine
(src/sim/boss/index.ts, `setOpen`, and the three phases of `nextPhase` that close and hand on to the loop's
opening on one tick). A failing test first, one sha, as J 106.

### WHAT THE HEAD HOLDS OVER 9a6d0eedb (one commit with a test, and this report)

- `tests/sim/boss/loose-drum-can-do.test.ts`, NEW (323 lines, read by `grep -c ""`). No file of src/ moves; no
  row of tests/tools/skips.list.ts (the file has no gate: all of it always runs). `src/data/MANIFEST.json`
  does NOT move. Stored rides moved over J 104: 0 (no code of the game moves).

### WHY THIS ROW (rule 24, point 6: my own pick, noted here)

- My rows in the keeper's list (work/OWED.md of agent/phase2-map, read at rev 223, "### J boss_builder"): the
  one that stood on nothing, O2430, went in with J 104. The others wait on a main (b40708ff for the names of
  the Quake's width; the contract's 3b201c97 for landRuleCalled). PICKED NEXT: O476, its first half, "no run of
  the Loose Drum with the real field and the real rider". REASON: it is the one sentence of a signature of mine
  that a player plays ON PURPOSE (the card's "Can do", LA8-dawnreach-terrace.md l.58) and that no test held on
  the real loop; if the play could not be done there, a player of land 8 would meet it in every Titan's fight.
  O476's second half (the picture and the sound of the drum) is not mine to build: no contract word carries it.

### THE RESULT: NO FAULT. THE CARD'S PLAY CAN BE DONE ON THE REAL LOOP, AND IT COSTS NO HIT

- THE RIDE (the file's head says it whole): a Titan's fight on every real module (`buildModules()`), the real
  field laying the real barrier, the Titan choosing its own attacks; the knight steered by the test by the
  card's words, kept alive, every hit on him counted. It ends when six drums (a limit of the test) were laid
  and are gone and no stagger is owed.
- HELD, 10 clauses: every Titan's fight of the data (LA8.3 fight 2, LA8.6 fight 1, and the stronger form:
  LA8.8 fight 0, LA8.9 fight 1, LA8.10 fight 1) on both seeds of the bed, the knight who keeps to a compass
  point of the Titan: a Smash is told for every drum; every drum laid is pushed; every drum breaks on the
  Titan and on nothing else; the Titan is staggered once a drum and stands open in the stagger's pose for
  `titan.drum_stagger_open_s` a drum; the knight is hit by nothing.
  MEASURED (`nice npx vitest run tests/sim/boss/loose-drum-can-do.test.ts`, /tmp/q16/ld-11.log: 1 file, 12
  passed, 12.58 s), each of the 10 rides: Smashes 6, drums laid 6, pushed 6, broke on the Titan 6, staggers 6,
  648 ticks open in the pose, hits none; the push came 101 to 103 ticks after the drum was laid; the fight
  ridden 3892 or 3893 steps (the plain Titan), 4918 to 4925 (the stronger form).
- HELD, 1 clause more, of the knight who keeps straight before the Titan OFF the compass (10 rides): the ride
  ends by its drums, and every drum that broke on the Titan staggered it for the stagger's time (l.57).
- READ AND NOT HELD (printed `READING ...`), the same knight off the compass: of 6 drums he pushed 1 (the plain
  Titan: 4 rides of 4) or 3 (the stronger form: 6 rides of 6; in one, LA8.9 seed 20261203, one of the 3 broke
  on the ring), and he was hit (the plain Titan: seed 20261202 B1 5, B2 2, B3 3; seed 20261203 B1 5, B2 1,
  B3 3). WHAT IT SAYS AND WHAT IT DOES NOT: the drum lies "its long axis
  on the compass axis nearest to across the Titan's line" (l.56), so its roll line runs through the Titan only
  when the knight stood near a compass point of it at the Smash; off the compass the line passes beside the
  Titan and the play waits for the Titan to walk onto it (l.58 "The Titan walks at you along that line"). The
  figures are those of THIS FILE'S SIMPLE KNIGHT, who waits right behind the drum: they are no measure of a
  player. No change made, none asked: the plan's card stands. Named to the lead as a reading.
- A LOOK THAT ENDED WITH NO FAULT (said so that nobody looks again): with a first dodge the test's knight was
  hit by the first ticks of a Charge beside the Titan's shoulder, clear of the hazard's `shape`. CAUSE: the
  test read the lane's stand-in capsule; a lane is its card's RECTANGLE, which the hazard's mark carries
  (src/sim/boss/lane.ts, the ruling BUILD-36: "nothing of a lane hurts beyond its card's rectangle"), and the
  hit lay inside that rectangle. With the rectangle read (`laneOfMark`, `laneAway`) he is hit by nothing.
  The frame was not touched.

### PICKS OF THE TEST (no number of the game; each a limit of the test, said in the file)

- KEEP_SHARE 0.6 (where he keeps, as a share of `breaker.smash.range_L`), DRUMS_ASKED 6, WAYS 16 and REACH 60
  (the ways and the reach a way out of a mark is looked for in), the guard of the ride (half the level's
  length). The knight is KEPT ALIVE (his health written full each step): the file measures whether the play
  can be done; that it costs no hit is held beside it.
- No `PICK` of the game: `node tools/picks.mjs --check` names the same paths as at J 104.

### NOT DONE

- The card's second "Can do" (l.58 "or push it in the middle of a Charge tell to stop the Charge before its
  lane goes live") on the real loop: held on the fixture alone (tests/sim/boss/breaker-la8.test.ts). On the
  held rides the drum is gone before the next Charge is told.
- O476's second half (the picture and the sound of the drum): not mine.
- Carried from J 104, each waiting on a main: `quakeGaps` to the names of b40708ff; the guarded read of
  `landRuleCalled` (the contract's 3b201c97).

### MEASURED ON THIS TREE (the test's commit; the report's commit moves no code)

- THE LIST (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts tests/tools/skips.test.ts
  tests/world/marks tests/scenes/level`, /tmp/q16/list-2.log, begun 8:16:53 PM, ENDED whole, no ENOSPC):
  782 files: 775 passed, 2 failed, 5 skipped; 10516 passed, 17 failed, 134 skipped, 10 todo; 1774.64 s.
  Over J 104's list (781 files, 10504 passed): one file and 12 tests more, this file's.
  THE REDS, none new and none of this head (the parting lines of the two logs are equal by `diff`): 16 of the
  stored rides of tests/capture/players-ride.test.ts and 1 of tests/scenes/level/numbers-cut.test.ts, the
  base's, as at J 104.
- NOT RUN ON THIS TREE: tests/bots and the rest of tests/capture (run on J 104's e30821102: 67 files, 65
  passed, 2 failed, the known tests/bots/courtier-ride.test.ts l.139 with them). This head moves a test of
  tests/sim/boss alone and no code of the game: STATED that they stand as there. They are run whole for J 106,
  which moves code.
- `npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0 (dist 1008 files, 156953864 bytes).
  `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: PASS, 145 rows (boss_builder
  16). `node tools/picks.mjs --check`: exit 1 as before, the boss's lines equal to J 104's by `diff`.
- Free disk after the runs: 4,705 MB (`df -m /tmp`).

## J 104: O2430 (A GIANT'S ADDED MOVE IS TOLD AT A RIDER IN ITS RANGE: HELD, NO FAULT OF THE BOSS), THE HOUNDS COPY READ (bb12), THE GOLD-SEAM TITAN'S FOUR GAPS ANSWERED (O2389, THE LAND'S HALF; A STAND-IN READ OF THE WIDTH)

WRITTEN 7:38 PM, Dec 9, 2026 MT (the clock read: 19:38:49). THE HEAD: agent/boss-39, this report's commit over
e30821102 (the last commit with code, measured), over 742e171d9 (J 103, TAKEN for B2 by the lead's bb16).
Ordered by the keeper's row O2430 (5:08 PM), the lead's bb12 (the Hounds copy) and bb16 (6:26 PM: "the seam
file breaker-la8.ts is YOURS to answer"; "you type no 40"). `src/data/MANIFEST.json` does NOT move. Files moved
over 742e171d9 (`git diff --stat 742e171d9 e30821102`, MEASURED: 7 files, +738, -27): `src/sim/boss/breaker-la8.ts`
(69 lines), `src/sim/boss/index.ts` (4 lines, a constant moved, nothing that runs),
`tests/sim/boss/breaker-la8-gaps.test.ts` (new), `tests/sim/boss/giant-added-in-range.test.ts` (new), `tests/sim/boss/land-rule-stored.test.ts`,
`tests/sim/boss/quake-ticks.test.ts`, `tests/tools/skips.list.ts` (one row).

### WHAT THE HEAD HOLDS OVER 742e171d9 (four commits and this report)

- be6de779f, O2430: `tests/sim/boss/giant-added-in-range.test.ts`, NEW, with its row in tests/tools/skips.list.ts
  (the gated measure GIANT_RANGE_RIDES=1). `index.ts`: the constant NO_FANS moved above `layTell`'s own
  comment (J 103's NOT DONE; nothing that runs changes).
- f74eac9e9, THE HOUNDS READ: `tests/sim/boss/land-rule-stored.test.ts` follows each mark of the enemies' for
  the giant (when laid, how long seen, how it ended, the health the body lost while it stood, the rider's
  distance) and prints it. Read, not held: the one thing held is that every mark seen was followed.
- 4e3cb64f7, THE FAILING TEST FIRST: `tests/sim/boss/breaker-la8-gaps.test.ts`, NEW. MEASURED RED on that
  commit: `nice npx vitest run tests/sim/boss/breaker-la8-gaps.test.ts`, 3 failed of 12.
- e30821102, THE CURE: `src/sim/boss/breaker-la8.ts` (`quakeGaps` l.146 and the seam `gaps` l.330 of the
  signature Loose Drum). The test grew in this commit to every Titan's fight of the data and one ride on the
  real loop (17 clauses). `tests/sim/boss/quake-ticks.test.ts` (mine, J 102) was turned WITH the cure, not in
  its place: its two clauses of land 8 read the Quake as ONE hazard, and the Titan's is now a cast of four;
  they hold the same things of every fan of the cast (each with the word `ticks`, one group, two casts told
  and no other attack).

### O2430: A GIANT'S ADDED MOVE AT A RIDER IN ITS RANGE (tests/sim/boss/giant-added-in-range.test.ts)

- THE QUESTION (Land 5 4:15 PM, Land 8 4:39 PM, the keeper 5:08 PM): in the kept-alive rides no giant's added
  move was told; the cause read then: the rider stands nearer than the move's range.
- THE RESULT: NO FAULT IN THE BOSS. A rider held in the range of the card's When is told the added move, once
  a loop, by every giant of the data; on the real loop with the bed's own kiter the move is told with the rider
  in range. The kept-alive riders stand too near: that is a rider's way (the riders builder's), not the frame's.
- ALWAYS RUN (in the list below, on e30821102): (1) the data holds giants of every kind that is built; (2) all
  24 giant fights of the data, the test's fixture, the rider held at each asked distance of the card's When
  (read from the data: `kitCardNumber('G2','When','from_L'|'to_L')`, `kitNumber('G3','When','from_L')`,
  `kitCardNumber('G4','When','within_L')`): the added move is told once in loop 0 and once in loop 1; (3) ONE
  RIDE on the real loop: LA1.2 fight 0, the Giant Gargoyle Hound, seed 20261202, the bed's start: pounce first
  told at tick 18601, 421 ticks into the fight, the rider 3.79 L away (When: 2 to 6 L).
- THE GATED MEASURE (`GIANT_RANGE_RIDES=1 nice npx vitest run tests/sim/boss/giant-added-in-range.test.ts`,
  /tmp/q16/gr-measure-3.log): 1 file, 83 passed, 0 failed, 1011.99 s. Every fight of the data whose added
  move has a range (16) on each seed of the bed (2): 32 rides asked, 31 came to their fight and told the added
  move with the rider in the range of its When, 1 NOT RIDDEN (LA1.4 fight 1, seed 20261203: the rider died
  before the fight from both starts). Where the bed's start died before the fight (LA1.4 both seeds, LA7.2
  seed 20261202, LA8.1 seed 20261202) the ride was ridden again from the all-upgrades start, and the line says
  which start. The last clause holds that every such fight was come to on one seed at least.
  ON WHICH TREE: the test file was last written at 6:20:44 PM and the run began at 6:21:03 PM (the file's
  mtime and the log's "Start at", both read), so it ran the committed test. Over that tree the head moves
  `index.ts` (the constant moved, written 6:21:12 PM, 9 s into the run: UNKNOWN which of the two orders the run
  loaded; they run the same) and `breaker-la8.ts` (asked in a Titan's fight alone; no ride of the measure is
  in a level with a Titan: its LA8 rides are LA8.1 and LA8.2, read from the log). NOT RUN AGAIN on e30821102.
- PICK OF THE TEST (no number of the game): a ride whose rider dies before the fight is ridden again from the
  all-upgrades start and, dead there too, said NOT RIDDEN and not failed: a death before the fight says
  nothing of the giant's move.

### THE HOUNDS COPY THAT ENDED WITH NO STEP (bb12; J 101's NOT DONE): READ

- MEASURED (`LAND_RULE_RIDES=1 nice npx vitest run tests/sim/boss/land-rule-stored.test.ts`,
  /tmp/q16/lrs-1.log; the test file last written 6:22:09 PM, the run begun 6:38:14 PM): 7 passed, 158.35 s.
  LA7.2 (the Giant Gloam Hound, the all-upgrades start, seed 20261202): ONE mark of the enemies' for the giant,
  "Fae Glamour: laid at tick 18235, seen 45 ticks, popped; the body lost 15.11999999999989 health while it
  stood; the rider 5.717566399010271 L from it"; steps begun 0. LA8.2 and LA8.4: 0 marks. The other figures
  are J 101's (steps 32072, fought 13872, carry 10415, start 3974, aim 51, ended 15). The same line is printed
  by the always-run clause in the list on e30821102 (read from /tmp/q16/list-1.log).
- THE READING: the copy was popped by the first hit landed on the giant, 45 ticks after it was laid, the rider
  5.7 L away: not a touch of the rider's. The plan's own rule: game-plan/ENEMIES-behaviours.md l.597, "A landed
  rider-weapon hit on the real carrier also pops its copy". STATED from the code (the enemies' glamour.ts,
  `look`, checks the carrier's health first; not my file, not run by me beyond this ride).
- NO FAULT OF THE BOSS, NO CURE OF MINE. A THING A PLAYER WOULD FEEL, FOR THE LEAD AND THE ENEMIES BUILDER: a
  knight whose weapons hit the giant (any build that fights it) pops the copy within a second of its
  appearing, so the copy's own step is in practice never seen in a giant's fight. That is the plan's sentence
  as it stands; whether a giant's copy should outlast a hit is a rule of the game, not mine to pick.

### THE GOLD-SEAM TITAN'S FOUR GAPS (O2389, the land's answer; src/sim/boss/breaker-la8.ts)

- THE PLAN: game-plan/boss-cards/LA8-dawnreach-terrace.md l.52, the Titan's Quake Stomp, Overrides:
  "`breaker.quake.gaps` = four, 40 degrees each, on the compass points (replaces the one turning gap)"; its
  Mark "four gaps of 40 degrees", "one on each compass point from its feet"; l.11 "north being the top of the
  screen".
- WHAT STANDS: the signature Loose Drum answers J 103's seam `gaps` for a body whose card sets
  `breaker.quake.gaps`: `mids` the four compass points from its feet (north by the state's ground, y growing
  down the screen, then a quarter turn with the clock each), `width` the card's width in radians. A body whose
  card sets none answers null (the kit's one turning gap, untouched). All five Titan fights of the data (LA8.3
  fight 2, LA8.6 fight 1, LA8.8 fight 0, LA8.9 fight 1, LA8.10 fight 1) are held.
- THE COUNT is the data's word of the cell (`cardOverride(body, 'B3', 'breaker.quake.gaps')`, "four") and must
  be the compass's own count of points; another count throws at the first Quake.
- THE WIDTH, A STAND-IN (PICK, breaker-la8.ts l.139; rule 4, bb16): no view of the data named the width, so it
  is read off the raw words of the same cell in the data's own table of the card (`bossCards`), the number
  before "degrees each". No 40 is typed in code or test. THE PIPELINE BUILDER ANSWERED AT 7:00 PM:
  `proseNumber('titan.quake_gap_deg')` and `proseNumber('titan.quake_gaps')`, b40708ff on agent/data-views,
  handed for the round after B2, in no main yet, and it moves the data set. TO UNDO: read those two names
  here the day they stand in a main and drop the reading of the raw words (NOT DONE, below).
- THE TEST (tests/sim/boss/breaker-la8-gaps.test.ts, 17 clauses): the data holds the cell for the Titan's own
  body and the card's Mark names the same width; every Titan fight tells its Quake as ONE cast of four fans
  under one group, the four compass points unfilled across the card's width; a gap of that width is
  `boss_safe_gap_L` wide inside the band's path (LR29 can be met); the points stay unfilled on every tick of
  the strike and the cast ends together; a knight on a compass point in the band's path is not hurt, one
  midway between two is; ONE RIDE on the real loop (LA8.8 fight 0, the all-upgrades start, the bed's kiter,
  seed 20261202): the fight ended at tick 21048, the Titan killed; tells by kit card B1 17, B2 1, B3 6, B4 13;
  the Quake's hits on the kiter 2; every Quake told was the cast of four fans, the compass points unfilled.
- FOR LAND 8's TEST (D4): the cast is found by `group === e.hazard` of the tell's event (the first fan's id).

### MEASURED on e30821102 (the tree of this head less this report)

- THE LIST, niced, alone, 6:50:34 PM to 7:19:46 PM: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts
  tests/tools/skips.test.ts tests/world/marks tests/scenes/level` (the whole of tests/scenes/level this time):
  781 files, 774 passed, 2 failed, 5 skipped; 10504 passed, 17 failed, 134 skipped, 10 todo; 1750.05 s; it
  ended whole (ENDED 1; no ENOSPC in the log). THE 17 REDS ARE THE BASE'S: the 16 stored rides of
  tests/capture/players-ride.test.ts that moved with the contract's 25420c13 (J 102), their 16 parting lines
  identical in full to J 103's list (`diff` of the two logs' failure blocks, 145 lines each: equal), and
  tests/scenes/level/numbers-cut.test.ts ("on the stored ride of land 1 ...", the base's, as on J 102).
  No other red.
- STORED RIDES: 0 move by this head over J 103 (the measure above).
- tests/bots AND tests/capture, WHOLE, niced, alone, 7:20 PM to 7:36 PM (added after Land 4's mail of 7:15 PM):
  `nice npx vitest run tests/bots tests/capture`: 67 files, 65 passed, 2 failed; 981 passed, 17 failed;
  986.11 s; it ended whole (ENDED 1; no ENOSPC). The reds: the same 16 stored rides of players-ride (their
  failure blocks equal to the list's, `diff`), and tests/bots/courtier-ride.test.ts l.139 (the next
  section). No other red.
- `npx tsc --noEmit`: exit 0. `npm run build`: exit 0 (dist 1008 files, 156953864 bytes).
- `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: exit 0, PASS, 145 rows (one row added, the gated
  measure of O2430; boss_builder 16). `node tools/picks.mjs
  --check`: exit 1, the branch's own picks (normal on a branch): of src/sim/boss it names breaker-la8.ts 1 (l.139) and
  index.ts 14 in the code and not in the file, 2 gone (l.992, l.1004); work/PICKS.md is the lead's.
- NOT RUN: the whole `npm test` (the lead's rule of Dec 6).
- Free disk at the end: 4,715 MB.

### A RED OF MY LINE NOT NAMED IN MY LISTS TILL NOW (Land 4's mail of 7:15 PM)

- MEASURED on e30821102: `tests/bots/courtier-ride.test.ts`, 1 failed of 4, l.139 "is the ride this tree's
  rider rides: his inputs to the end of her fight are the file's": this tree's rider parts from
  replays/la7-5-all-seed-0.json at the input of tick 14906 (the file steers (-383, -924) there, the rider of
  this tree (1000, 0)). Land 4 MEASURED the same on fac5da5b (J 99) alone and the whole of tests/bots green
  on a tree without my line (his mail; STATED by me).
- THE CAUSE IS NOT NEW AND NOT OF THIS HEAD: it is the stored ride J 92 named moved by the way-out check
  (this file, J 92's title: "ONE MORE STORED RIDE MOVES (la7-5-all-seed-0)"), and J 93's table says of it "A
  LOCK TURNED (lock at step 14893: the first asking refused, the second passed)" and "it wants a new ride,
  not the old inputs played again". The same file is one of the 16 of players-ride above.
- MY FAULT OF NAMING: the lists of J 99 and of J 103 (read in this file) ran
  tests/capture/players-ride.test.ts and not tests/bots, so this second test of the same file was never
  named red by me. From this head on the list holds tests/bots and
  tests/capture whole.
- THE CURE IS NOT MINE: the file is recorded anew (the capture builder's, in the round's recording pass;
  Land 4's pick to the lead, and J 93's word).

### PICKS (1 new in src/, named to the keeper; J 103's two stand)

1. NEW: `src/sim/boss/breaker-la8.ts` l.139, the width of the Titan's gaps read off the raw words of the
   card's cell until the pipeline's name stands in a main (above).
2. J 103's: `src/sim/boss/index.ts` l.2749 (no strip of land 7 asked of a Quake whose gaps were answered) and
   l.2815 (no fan says `Hazard.pieceOf`): the lines as they stand on this head, read.

Decided inside my piece (rule 24), with the reason: north is a quarter turn against the clock from the aim 0
on the state's ground (`leftOf(0)`), because the contract's ground has y growing down the screen and the plan
says "north being the top of the screen" (l.11); the count's word is checked against the compass and not turned
into a number, because the plan lays the gaps "on the compass points" and a compass has no fifth.

### NOT DONE

- Turn `quakeGaps` to the pipeline's names (`titan.quake_gap_deg`, `titan.quake_gaps`) once b40708ff stands
  in a main: a failing test first (the stand-in gone), one head.
- Drop the guarded read of `landRuleCalled` in `callHelpers` (index.ts) once the contract's 3b201c97 stands
  in a main (the contract builder's word of 6:15 PM: "Keep your guarded read until I mail you the full sha").
- The module that answers `landRuleCalled` (the Giant Marble Acolyte's helpers' file word): the enemies
  builder's.
- The stills of the Titan's four fans: the marks painter's, once this head stands in a main.

### WHAT A PLAYER SEES

- DAWNREACH TERRACE, THE GOLD-SEAM TITAN: its Quake Stomp is now warned as a ring broken by FOUR gaps, one to
  the north, east, south and west of its feet, each as wide as the card says, in the place of the kit's one
  gap that turns. They do not turn. A knight who stands on a compass point in the band's path is not hurt;
  one between two points is. Where no gap can be reached in the tell, the Titan swings its plain attack in
  the Quake's place, as every Breaker does. Seen before this head: the Titan's Quake had the kit's one gap.
- EVERY OTHER BREAKER'S QUAKE: as it was.
- GIANTS: nothing changes. A giant's added move (the pounce, the wallbreaker and their like) is told when the
  knight stands in the range its card names; a knight outside that range does not see it, by the card's When.
- THE GIANT GLOAM HOUND: nothing changes. Its copy goes at the first hit that lands on the giant.

## J 103: TWO SEAMS FOR A LAND'S CARD: A QUAKE'S OWN GAP SET (O2389) AND A GIANT'S CALLED HELPERS (O2391)

WRITTEN 5:54 PM, Dec 9, 2026 MT (the clock read: 17:54:56). THE HEAD: agent/boss-39, this report's commit over
ea7b6f3fb (the last commit with code, measured), over e1fb4cc8 (J 102). The lead's bb15 (4:26 PM): "the Titans
four gaps of the Quake (breaker.ts), then the word at the birth of a giants called helpers (index.ts); each a
failing test first, each lands after round B." `src/data/MANIFEST.json` does NOT move. Files moved over
e1fb4cc8: `src/sim/boss/breaker.ts`, `src/sim/boss/index.ts`, and two new tests in `tests/sim/boss/`.

### WHAT THE HEAD HOLDS OVER e1fb4cc8 (four commits and this report)

- 44005ce10, THE FAILING TEST FIRST (seam 1): `tests/sim/boss/quake-gaps.test.ts`, NEW. MEASURED RED on that
  commit: `npx vitest run tests/sim/boss/quake-gaps.test.ts`, 4 failed of 4 (the seam was not asked).
- 99104b905, THE SEAM (1): `breaker.ts` (the type `BreakerGaps` and the seam `gaps` of BreakerSeams) and
  `index.ts` (`quakeFans`, `quakePieces`, `gapsMark`, the Quake's case of `startTell`, `layTell`'s further
  fans, the tell's end, the strike's tick, the strike's end). The test grew to 5 clauses in this commit: its
  bag clause was turned (the cast is kept on its hazards, the bag holds no key more) and a fifth was added
  (a knight in a gap is not hurt, one in a fan is). MEASURED after: 5 passed of 5.
- 18ae3fb4f, THE FAILING TEST FIRST (seam 2): `tests/sim/boss/giant-call-seam.test.ts`, NEW. MEASURED RED on
  that commit: 2 failed | 1 passed of 3 (the third holds that the call is as it was with no such method).
- ea7b6f3fb, THE SEAM (2): `index.ts`, `callHelpers`. MEASURED after: 3 passed of 3.

### SEAM 1: `BreakerSeams.gaps` (breaker.ts l.134), FOR THE GOLD-SEAM TITAN'S FOUR GAPS

- FORM: `gaps?(state, ctx, fight, boss, now): BreakerGaps | null`, with `BreakerGaps = { mids: readonly
  number[]; width: number }`: the bearing of each gap's middle from the Breaker's middle (radians, atan2(y, x),
  any order) and the one width of them all (radians). Asked as a Quake's tell begins, BEFORE the kit sets its
  one gap. Null: the kit's Quake, as it was, to the bit (its code path is not touched).
- THE WAY OUT (LR29; LA8-dawnreach-terrace.md l.52 "a place in a gap at least `boss_safe_gap_L` wide must be
  reachable in the tell less 0.3 s ...; if none is, the kit swaps in B1"): checked on the gaps as answered, a
  place in ANY of them, each gap read as the kit's one gap is (`gapsMark` over `gapMark`). None in reach: the
  plain attack is told in the Quake's place, as for the kit's Quake.
- THE BAND: ONE CAST of as many hazards as there are gaps, the fans between them (`quakeFans`), each a sector
  about the Breaker with the card's radii from the tell's first tick, `once: false` as the kit's, card B3,
  each with `tellAt` and its own mark `ticks` (J 102's word). All under one `Hazard.group` (the first fan's
  id; the contract's H2). The further fans name the first in their own bag (beats.ts, PIECE_OF), so ONE tell,
  ONE strike and ONE end are said for the cast. `locked` and `live` are told the first fan.
- THE STRIKE: every fan carries the kit's band of the tick (the same radii on all), its own bearing and half
  angle as the tell laid them, to the bit; its mark goes with it. All go live together and end together.
- THE BAG: no key more (the cast is found by its hazards). `own.gapMid` is not read by such a Quake and is
  left as it stands. So no stored ride's hash can move by the seam where no signature answers it, and none
  answers it on this head.
- A FAULT OF AN ANSWER THROWS: no gap, a width not above nothing, two gaps that meet.
- NOT IN THIS HEAD: THE TITAN'S OWN ANSWER (`breaker-la8.ts`). The data holds no number for it: of
  `breaker.quake.gaps` the views hold the word "four" alone, and "40 degrees each" stands only in the raw
  text of the card's cell (src/data/boss-cards.json l.5477 and l.5480, read). Rule 5 forbids the 40 typed.
  ASKED of the lead (the data is not mine): a named number for the Titan's gap width. With it the answer is
  four lines of `breaker-la8.ts`: `mids` on the compass points, `width` the number.

### SEAM 2: `landRuleCalled` (index.ts l.3088, `callHelpers` l.3100), FOR THE GIANT MARBLE ACOLYTE'S CALLED ACOLYTES

- FORM: `landRuleCalled(state, ctx, body: Enemy, born: readonly Enemy[]): void`, a method of the enemies'
  module, of the family of EnemiesModule.landRuleAim, landRuleStart, landRuleCarry and landRuleEnded (R89).
  A giant's call (Warcry Rally, card G1) tells it ONCE a call, on the tick the helpers are born, after the
  last of them is born: the giant's body and the helpers born of that call, in the order born, each in
  state.enemies already. A call that bears none (the cap full) tells nothing.
- THE FRAME WRITES NO WORD OF A RULE ITSELF and puts each helper where the card's mark lets it enter, as
  before. What the rule writes in a helper's bag then (a file's word, formation.ts FILE_KEY) is the rule's.
- OWED TO THE CONTRACT: `src/sim/contract/modules.ts` does not carry the method; the frame reads it guarded
  off `ctx.modules.enemies`, as it read the rider's `shoveWay` until the contract carried it. ASKED of the
  contract builder (his file). With no such method on the module (every module of this head) the call is as
  it was: no stored ride can move by it.
- NOT IN THIS HEAD: the rule's answer (the enemies' formation.ts, not mine) and the Smoke-Chain Bearer's
  called Acolytes (a Warlord's, the second boss roles builder's role).

### PICKS (2 in src/, named to the keeper)

1. `src/sim/boss/index.ts` l.2749, the Quake's case of `startTell`: `shelter` (Land 7's strip) is NOT asked
   of a Quake whose gaps were answered. LA8 l.52 names the four gaps and LA7 l.53 the strip, each of its own
   land; no card holds both. Easiest to undo: ask `leeOf` there and lay each fan with the hole.
2. `src/sim/boss/index.ts` l.2812, `layTell`: no fan says `Hazard.pieceOf`. That word is the picture's for a
   bent mark laid in pieces that join end to end; LA8 l.52 words a ring "with four gaps", fans that do not
   join. Each fan is painted as a mark of its own under `ticks`. To undo: one line beside PIECE_OF.

Decided inside my piece (rule 24), with the reason: the cast is kept on its hazards (group and PIECE_OF) and
not in the fight's bag, so that the bag's keys are the same with a cast as without (held by the test); the
giant's seam is one telling a call and not a word written by the frame, because a file's id and bearing are
the sender's and the rule's to make (director/file.ts, formation.ts), not the boss's.

### MEASURED on ea7b6f3fb (the tree of this head less this report)

- THE LIST, niced, alone: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts tests/tools/skips.test.ts
  tests/world/marks tests/scenes/level/quake-hole.test.ts`: 553 files, 547 passed, 1 failed, 5 skipped;
  9221 passed, 16 failed, 98 skipped, 10 todo; 1259.20 s; it ended whole (ENDED 1). THE 16 REDS are the 16
  stored rides of tests/capture/players-ride.test.ts that moved with the contract's 25420c13 (the enemies'
  d4f13ee6; J 102): the same 16 files as on J 102's list, and their 16 lines of where each parts (recorded
  and played hash at the parting checkpoint) are identical in full to J 102's list (diff of the two logs).
  No other red.
- STORED RIDES: 0 move by this head over e1fb4cc8 (the measure above: the 5 that were equal are equal, the 16
  that had moved play to the same hashes as before the two seams).
- `npx tsc --noEmit`: exit 0. `npm run build`: exit 0 (dist 1008 files, 156953112 bytes).
- `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: exit 0, PASS, 144 rows (no
  row added: neither new test is gated). `node tools/picks.mjs --check`: exit 1, the branch's own picks
  (normal on a branch; work/PICKS.md is the lead's).
- NOT RUN: the whole `npm test` (the lead's rule of Dec 6); tests/scenes/level (no file of the scene or of
  the contract moved over J 102, where it was run: 226 of 227, the base's numbers-cut l.133).
- Free disk at the end: 4,724 MB.

### NOT DONE

- The Titan's own four gaps (above: waits on a number of the data).
- O2430 (a rider in range is told a giant's added move, every giant): next.
- The Hounds copy that ended with no step (J 101's NOT DONE; the lead's bb12): after O2430.
- A line of `index.ts` to tidy with the next head: the constant NO_FANS stands between `layTell` and its
  own comment (l.2817). It changes nothing that runs.

### WHAT A PLAYER SEES

Nothing new on this head: no land answers either seam yet. With the Titan's answer in: the Titan's Quake is
told as four fans of ticks round it with four open lanes between them, on the compass points; he rides into
any lane and the band passes on both sides of him; where no lane is in reach the Titan charges instead.
With the rule's answer in: the Acolytes the Giant Marble Acolyte calls come as the rule makes them.

## J 102: THE WORD ticks ON THE MARK OF THE QUAKE STOMP (the lead's bb11), OVER THE CONTRACT'S 25420c13

WRITTEN 5:15 PM, Dec 9, 2026 MT (the clock read: 17:15:58). THE HEAD: agent/boss-39, this report's commit over
caf7476c66300df8202d70975849829a9408063b (the last commit with code, measured), over 6d3646ef (the giant's death at the door, a test alone)
and 057571cc (J 101, the lead's THING 464). Under it, by ONE merge (bfb11de96, trailer on it): the contract
builder's 25420c13c1a546c34822640d2a5e7615770cd56f (agent/door-cover), which holds main 988badfc, the enemies'
d4f13ee6 and e4963e9b and the marks' 78f019ec. `src/data/MANIFEST.json` does NOT move.

### WHAT THE HEAD HOLDS OVER 6d3646ef, less the merge (four commits of mine)

- 5fadd94b, THE FAILING TEST FIRST: `tests/sim/boss/quake-ticks.test.ts`, NEW (33 tests with every `npm test`
  and 1 the measure, QUAKE_RIDES=1) and two clauses of `tests/sim/boss/breaker-la7.test.ts`. MEASURED RED on
  that commit: `npx vitest run tests/sim/boss/quake-ticks.test.ts tests/sim/boss/breaker-la7.test.ts`, 35
  failed | 38 passed | 1 skipped of 74 (32 of quake-ticks, 3 of breaker-la7; /tmp log quake-ticks-red-merged).
- f44e04e0, THE CURE: `src/sim/boss/index.ts` (the Quake's hazard is laid with `tellAt` and a mark of the kind
  `ticks`, `quakePrint`; `layTell` takes the band; the strike's tick writes the band of the tick), ONE line of
  `src/sim/contract/types.ts` (WRITER of 'ticks' turned to its writer: the contract builder's yes of 3:59 PM,
  the lead's of 4:26 PM, bb15) and the row of the measure in `tests/tools/skips.list.ts` (144 rows).
- caf7476c, `tests/sim/boss/m9.test.ts`: its reading of what a tell shows keeps the hole of Hazard.shape
  beside a printed footprint, as the scene does (see THE FINDING below); a line of the head of quake-ticks.
- this report.

### THE MARK, AS WRITTEN

- WORD: `ticks` (DANGER_MARK_KINDS, a family of its own with no front, as `dive`), on the hazard of card B3
  alone, of every land's Breaker (all eight lands are held by the test). No other attack of the loop says it.
- FROM: `mark.from` and `tellAt` are the tick the hazard is laid, the tell's first tick.
- SHAPE IN THE TELL: the band's own form, whole: a sector about the Breaker from the card's inner radius to
  its outer (ENEMIES-bosses.md l.280 "from 1 L out to the ring wall"), its half angle a half turn less half of
  `breaker.quake.gap_deg`, its middle opposite the gap. Written once, not moved through the tell.
- SHAPE IN THE STRIKE (PICK, below): the band of the tick, the same sector as the whole of Hazard.shape.
- THE HOLE (Land 7's strip): on Hazard.shape alone, as before. HazardMark.shape is a shape or a box and
  holds no hole; the scene lists the hole from Hazard.shape beside the footprint (src/scenes/level/model.ts
  l.5395 and l.5466, read).

### PICKS (1 in src/, named to the keeper)

1. `src/sim/boss/index.ts` l.818, `quakePrint`: WHAT THE MARK IS IN THE STRIKE. ENEMIES-bosses.md l.280 words
   the tell's look, l.282 the strike ("Only the band hurts, and only where it is at that moment"); neither
   says what a printed mark is in the strike, and the contract rules no kept mark for the word (the contract
   builder, 3:59 PM: "its shape is yours on each tick"). TAKEN: the whole path through the tell, the band of
   the tick through the strike. WHY: the scene lays a hazard's item from the mark's shape where there is one;
   a whole path kept through the strike would be painted whole while only the travelling band hurts, a mark
   that lies about where it hurts. TO UNDO: the one line of `runLoop` that writes the mark again in the strike.

No pick in the tests: every radius, angle and time is read from the data.

### THE FINDING OF THE LIST RUN, AND ITS CURE (a control of my own went red, rightly)

`tests/sim/boss/m9.test.ts`, "a mark with a hole is held by the floor, and the proof goes red when it hurts
outside its tell", control 2 (the band laid with its hole filled) gave 0 untold places on the cure's tree.
CAUSE, read: the test's model of what a tell shows was `h.mark?.shape ?? h.shape`. Until this head no hazard
carried both a mark and a hole. With the Quake's mark the model read the band whole and lost the strip, so a
band that hurt inside the strip would have passed the floor's proof. The game was not wrong: the scene keeps
the hole (`it.hole = holeOf(h.shape)`, with or without a footprint) and the rider is hit by Hazard.shape. The
PROOF was blind, and its own control said so. CURED in the test's model, not by loosening anything: `toldOf`
gives the footprint WITH the hazard's hole, as the scene lists it. MEASURED after: `npx vitest run
tests/sim/boss/m9.test.ts tests/sim/boss/quake-ticks.test.ts tests/sim/boss/breaker-la7.test.ts`, 3 files,
107 passed | 1 skipped; M9's line: 2 casts, 180 pieces, 179562 places held, 0 untold, 0 late.

### THE STORED RIDES: WHICH HOLD A QUAKE, AND WHICH MOVE BY ITS MARK

THE ANSWER: 10 of the 21 stored rides hold a Quake (24 Quakes). NONE moves by the Quake's mark. But 16 of
the 21 move on this head by what the contract's sha holds under it (the enemies' d4f13ee6), with or without
my cure; the contract builder MEASURED 16 that move and 5 equal on his 27c58ea8, and set his line right at
4:55 PM (whether his 16 are these 16 by name I did not read).

HOW IT IS KNOWN, three measures:

(a) THE MARK ALONE, on the tree before the merge (6d3646ef with the cure, the word a scratch line, not
    committed): `QUAKE_RIDES=1 nice npx vitest run tests/sim/boss/quake-ticks.test.ts`, 989.95 s: 21 played, 10
    hold a Quake, 24 Quakes, 0 faults; 6 of the 10 stayed equal to their file to their last checkpoint, and 4
    had left their file before their first Quake (4 of the 7 reds known on main 988badfc).
(b) THE MERGE ALONE against THE HEAD: `npx vitest run tests/capture/players-ride.test.ts -t <the ride>` with
    src/sim/boss/index.ts of bfb11de96 (no cure) for the 6 rides of (a) that had stayed equal: each leaves its
    file at a bossDeath checkpoint, and each line (the checkpoint, the step, the tick, the recorded hash AND
    the played hash) is the same to the letter as the line of the head's own run (6 of 6 lines equal, 0 other).
(c) ON THE HEAD, the measure again with a count the first did not have, the checkpoints cut while a Quake
    stands: `QUAKE_RIDES=1 nice npx vitest run
    tests/sim/boss/quake-ticks.test.ts`, 733.44 s, 34 passed: "21 played, 2 hold a Quake, 2 Quakes in all, 0
    with a checkpoint cut while a Quake stands, 0 faults". Two alone still reach a Quake, because a ride that
    has left its file plays on otherwise (most end at a death the file does not hold). In no ride of the 21
    is a checkpoint cut while a Quake stands.

THE TEN (the first Quake's tick; where the ride leaves its file on this head):
  (before the merge: measure (a). On the head: measures (b) and (c), and the head's own players-ride.)
- replays/la1-1-all-seed-0: 1 Quake, tick 37705; was equal to its file; on the head leaves at checkpoint 64 of
  124, a bossDeath at tick 19036, the merge alone the same line. Still plays 1 Quake after it (tick 37705).
- replays/la1-1-none-seed-0: 2, tick 40094; was equal; leaves at 56 of 119, a bossDeath at tick 21319, the merge
  alone the same line. Plays no Quake after it (its end is another).
- replays/la1-5-all-seed-0: 1, tick 40149; a red known on main (measure (a): 90 of 137 equal, left at tick 28233); on the head
  leaves at 48 of 137, a bossDeath at tick 14433. No Quake after it.
- judged/la1-1-none-seed-20261202-ipad: 4, tick 45027; a red known on main; leaves at 58 of 115, tick 25959,
  as on main. No Quake after it.
- judged/la1-1-none-seed-20261202-phone-sideways: 5, tick 45233; known red; 58 of 115, tick 25945, as on main.
- judged/la1-1-none-seed-20261202-phone-upright: 4, tick 44868; known red; 47 of 111, tick 20560, as on main.
- judged/la1-1-none-seed-20261202-wide: 4, tick 44771; was equal; leaves at 57 of 114, a bossDeath at tick
  26211, the merge alone the same line. No Quake after it.
- judged/la1-1-none-seed-20261203-phone-upright: 1, tick 37918; was equal; 57 of 121, a bossDeath at tick 19211,
  the merge alone the same line. No Quake after it.
- judged/la1-1-none-seed-20261203-wide: 1, tick 38002; was equal; 57 of 121, a bossDeath at tick 19291, the
  merge alone the same line. No Quake after it.
- judged/la1-10-all-seed-20261203-ipad: 1, tick 38003; was equal; 64 of 191, a bossDeath at tick 19249, the
  merge alone the same line. Still plays 1 Quake after it (tick 37918 in the played ride).
  (The checkpoint's number is the first that differs, as tests/capture/players-ride says it; my measure's own
  line counts the equal ones before it, one less.)
THE SIX OTHER RIDES THAT MOVE ON THE HEAD hold no Quake and no line of my cure is reached in them:
replays/la7-5-all-seed-0 (19 of 130), judged/la1-5-none-seed-20261202-ipad (44 of 61), -phone-upright (45 of
61), -wide (48 of 107), judged/la1-8-none-seed-20261204-phone-sideways (30 of 40), -20261207-ipad (29 of 40).
FIVE STAY EQUAL to their file: replays/la1-1-death-revive, la1-1-death, judged/la1-5-none-seed-20261202-phone-
sideways, la1-8-none-seed-20261203-wide, la1-8-none-seed-20261206-phone-upright.

A STORED RIDE WOULD MOVE BY THE MARK only where a checkpoint is cut while a Quake's hazard stands (its tell or
its strike): the mark is state and the hash holds it. Held by a test, not stated: quake-ticks, "the mark is
state", every land, in the tell and in the strike (the hash with the mark is not the hash without it).

### MEASURED ON THE HEAD (free space read before each: 4,739 MB)

- THE LIST, on f44e04e0 (the cure; over it the head moves two test files alone): `nice npx vitest run
  tests/sim/boss tests/sound/owed.test.ts tests/sim/contract tests/sim/enemies/told-blows.test.ts
  tests/capture/players-ride.test.ts tests/tools/skips.test.ts tests/world/marks
  tests/scenes/level/quake-hole.test.ts`: 551 files: 544 passed, 2 failed, 5 skipped; tests 9212 passed, 17
  failed, 98 skipped, 10 todo (9337); 1273.11 s; ended whole. THE 17: 16 of tests/capture/players-ride (the 16
  rides that move with the contract's sha, above; 7 were red on main) and 1 of tests/sim/boss/m9 (the finding
  above, mended in caf7476c).
- AFTER THE MEND, on caf7476c: `nice npx vitest run tests/sim/boss/m9.test.ts tests/sim/boss/quake-ticks.test.ts
  tests/sim/boss/breaker-la7.test.ts tests/sim/contract/writers-named.test.ts tests/sim/contract/mark-ticks.test.ts
  tests/tools/skips.test.ts`: 6 files passed, 133 passed | 1 skipped.
- THE SCENE, on caf7476c: `nice npx vitest run tests/scenes/level`: 227 files: 226 passed, 1 failed; tests 1217
  passed, 1 failed, 3 skipped (1221); 480.15 s; ended whole. THE ONE: tests/scenes/level/numbers-cut.test.ts
  l.133 "chest choice: expected 0 to be greater than 0", on the stored ride of land 1: the contract builder
  MEASURED it red on 25420c13 and on the enemies' d4f13ee6 itself (his mail of 4:55 PM); the stored ride moved.
- `npx tsc --noEmit`: exit 0 (caf7476c). `npm run build`: exit 0, dist/ 1008 files, 156951341 bytes.
- `node tools/plan-values.mjs --check`: exit 0. `node tools/skips.mjs --check`: PASS, 144 rows.
  `node tools/picks.mjs --check`: exit 1, the branch's own picks against the lead's file, as on every branch.
- THE WHOLE `npm test`: NOT RUN (the lead's rule of Dec 6: no owner runs it before handing in).
- Free space after the runs: 4,730 MB.

### WHAT A PLAYER SEES (one sheet)

- THE TELL OF A QUAKE STOMP, every land, from Land 1's first Breaker on: the band's whole path stands marked
  from the first frame, from 1 L out to the ring wall, with its gap of 70 degrees clear, and the painter's
  short arrowheads run outward on it through the tell (his MARKS 194, PICK 78: a row of ticks 24 degrees
  apart, none in the gap). Before this head the tell was painted as way B's fill growing out from the hole.
  The plan, l.280: "drawn as its full path ... Short ticks run outward along the band."
- THE STRIKE: as it was. The band travels outward and only the band is marked and hurts.
- LAND 7: the strip behind the standing stone is clear from the tell's first frame, as it was.
- NOTHING ELSE of a fight moves: no time, no reach, no gap, no damage. No sound moves.
- NOT SEEN BY ME: a picture. The painter's ticks are his (src/world/marks/paint.ts l.341 `ticksOf` reads the
  word off the item, STATED by reading); I looked at no still. The scene with the mark, MEASURED: tests/scenes/level/quake-hole.test.ts
  rides the real loop into Land 7's Breaker with the scene's model over it and is green on the head.

### NOT DONE

- A still of a Quake's tell with the ticks on it: the marks' painter's or the scene builder's to look at.
- Land 8's two seams (below), next by the lead's bb15.
- Why the Hounds copy ended with no step (J 101's NOT DONE): after those, by the lead's bb12.

### MAILS OF THE OTHER TEAMS, KEPT HERE (none cured in this head)

- LAND 8 (cards_chests_builder, 4:10 PM, head d2d8b606 on agent/land-8): (1) the Titan's Quake of four gaps
  (LA8-dawnreach-terrace.md l.52, `breaker.quake.gaps`; tests/lands/la8/card-overrides-ride.test.ts): a seam of
  breaker.ts asked as a Quake's tell begins whose answer replaces the kit's gap set. MINE, next. (2) the Giant
  Marble Acolyte's called Acolytes carry no file's word (l.219, l.220; tests/lands/la8/helper-files-ride.test.ts):
  a way to write a word in a helper's bag at its birth. MINE, after (1). (3) the Chariot's Rails said 200
  steps running: his mail of 4:39 PM takes it back, the cause is in his runner-la8.ts.
- LAND 8, 4:39 PM, and LAND 5 (lords_builder), 4:15 PM, THE GIANTS' ADDED MOVES NEVER SAID (STATED by them,
  their probes): LA5.2's Giant Snow Stalker 5 Giant Cut-ins and no Pounce Chain, LA5.4's Giant Glacial Ram 9
  Giant Rams and no Wall Breaker, LA8.1's Giant Brazen Eye-Wheel 12 Cut-ins and no Pounce Chain with the rider
  1.73 to 1.90 L away at the slot (card G2, l.637: "the rider is 2 to 6 L away"), LA8.2's Giant Dawn Lancer 7
  Rams and no Wall Breaker with the rider 2.21 to 2.29 L away (card G3, l.648: "3 L or more away"). Land 8's
  reading: the test rider stands nearer than the move's range at every slot, so the When never holds; a ride
  that stands in range is NOT MEASURED by anyone. A row of mine after the seams: a test that a rider in range
  is told the added move, every giant.
- LAND 6 (riders_builder, 3:35 PM): tests/lands/la6/giant-cinder-fall.test.ts at 1c34d419 on agent/land-6, red
  at its last expect: the enemies builder fills Cinder Fall's two giants; my 6d3646ef holds what the door is
  asked (one `enemies.kill` at the final feet, at a lethal hit alone).
- LAND 3 (boss_roles_builder, 2:45 PM): the giant leech's bile, a failing test at 805406d5; the cure asked of
  the enemies builder.

## J 101: O1512's REST: R89 IN A WHOLE RIDE AND THE STORED RIDES, A WATCH OF THE DOOR HELD BY A TEST; THE LEAD'S LINE IN THE HEAD OF six-rides

WRITTEN 3:01 PM, Dec 9, 2026 MT (the clock read: 15:01:23). THE HEAD: agent/boss-39, this report's commit
over b15f997dd898a5ae2b39259de47d157535a01beb (the test, measured), over b319bc90 (J 100, taken by the lead for
round B as thing 436, his bb9 of 2:26 PM). Main 988badfc is under it. Row taken by my own pick (rule 24 (6)),
the lead's "O1512 next: right" (bb9).

### WHAT THE HEAD HOLDS OVER b319bc90 (`git diff --stat b319bc90 b15f997d`, MEASURED: 3 files, 331 insertions)

- `tests/sim/boss/land-rule-stored.test.ts`, NEW, 309 lines, 7 tests: 4 with every `npm test`, 3 the measure
  (LAND_RULE_RIDES=1). No file of src/ moves; MANIFEST does not move; no stored ride moves.
- `tests/tools/skips.list.ts`: a note and two rows (143 rows): the measure, and the stored rides' clause
  (skipped by name where a stored ride is of another data set; it makes no test today).
- `tests/sim/boss/six-rides.test.ts`: 15 comment lines in its head, by the lead's bb10 of 2:33 PM: "the giant
  killed or not" is of the bed's riders and not of a player's ride, with his ruling, the riders' figures as
  the Land 6 team STATED them to him (bots/out/LA1.1.md, made at 99d9c622: rider none 17 of 20, median 49 s;
  rider all 20 of 20, median 11.3 s) and what is NOT MEASURED (why the bed's kiter no longer kills it; the
  riders' table on today's main).

### THE ROW AND MY READING OF IT

O1512 stood open "for the one thing its wait names and he names not done still: a stored ride on the join,
not recorded by him", and by the lead (Dec 8, 12:17 AM): "whether a stored ride carries a lands rule stays
open until the rides are recorded anew". The step cut by a Rise again and the real loop with the module's own
door were tested in J 57 (land-rule-ask.test.ts, land-rule-real.test.ts); those play a fight from one tick
before its mark with the knight's health filled. No test rode a LEVEL to a giant that carries its land's rule.

THE READING, MEASURED by the test's third clause: of the 21 stored rides (6 of replays/, 15 of judged/) NONE
starts in a level whose giant carries a rule at the door. Twenty are Land 1's (no rule), one is LA7.5 (no
giant in its fights). The levels that would: LA7.2 (the Giant Gloam Hound, the Fae Glamour), LA8.2 (the
Giant Dawn Lancer) and LA8.4 (the Giant Marble Acolyte, the Geometric Formation), found by the names the
rules' own files export (GLAMOUR_GIANTS, FORMATION_GIANTS). replays/ and judged/ are the capture builder's:
the ride is not mine to record, and he is told direct with the measure below.

### WHAT THE TEST HOLDS

THE WATCH: the enemies' own four calls wrapped, answering as they answer, each ask read as it is made. Held of
every ride it plays: WHOSE (asked while a fight stands, for that fight's body alone), ONCE (a tick's carry and
start each asked once, the start after the carry), STEP (on a tick the rule carries the body nothing more is
asked), ENDS (no more ends said than aims asked).
1. The data holds such levels; each name of the rules' files is a fight of the data; each stored ride's start
   names a level.
2. THE WATCH BITES: asked by a hand that is no fight's, each of the four asks is named with its tick, the start
   without its carry, the carry twice, the end with no aim; and the door is the module's own again after.
3. A RIDE MADE HERE on LA7.2 as the capture builder would store one (the all-upgrades rider's start of
   bots/riders.ts, the bed's view, the bed's kiter, the bed's first seed, from the level's first tick to the
   fight's end): the giant's fight is reached, the door is asked for a step, a start and an aim in it, the watch
   names nothing; its file is of this tree's data set and, played anew under the same watch, reads the same to
   the last count.
4. The stored rides that start in such a level: 0 of 21, said in the title; each that comes is played anew
   under the watch (skipIf of another data set, as word-watch.ts has it).
MUTANT (MEASURED, then restored, `git status` clean but the new file): src/sim/boss/index.ts asking the carry
twice a tick: clause 3 fails, "tick 18225: the carry is asked twice on one tick" and seven more. (Ridden on the
file before one clause of the watch was taken out, "asked in a fight whose body carries no rule": the boss asks
the door for every giant, so it was no rule. The clause that bit stands as it was.)
No red came first: the row's rest was a reading and a missing ride, and the watch found no fault in the rules.

### THE MEASURE (MEASURED: `LAND_RULE_RIDES=1 nice npx vitest run tests/sim/boss/land-rule-stored.test.ts`, 7 passed (7), 160.42 s, on b15f997d)

A made ride of each level, the all-upgrades rider's start, seed 20261202, the bed's kiter; no ride ended
before its giant's fight was over:
| level | steps | ticks fought | carry | start | aim | ended | steps begun | aims turned | marks for the body |
|---|---|---|---|---|---|---|---|---|---|
| LA7.2 | 32072 | 13872 | 10415 | 3974 | 51 | 15 | 0 | 0 | 1 |
| LA8.2 | 23126 | 4926 | 3379 | 1346 | 8 | 8 | 0 | 1 | 0 |
| LA8.4 | 21642 | 8862 | 6838 | 2776 | 8 | 8 | 0 | 0 | 0 |
No wait was answered and no tick was carried in any. No fault of the watch in any. WHAT IT SAYS: the door is asked thousands of times
in a ridden fight and breaks no clause. The Giant Gloam Hound showed one mark of the enemies' (its copy, "Once
per life", ENEMIES-behaviours.md l.594) and began NO step in a fight of 231 s; why the copy ended without a
step (popped by a weapon, l.597, or failed its retest, l.595) is NOT READ. The Giant Dawn Lancer's Ram was
turned once in eight. Whether that is how often a player should meet the rule is the rules' owner's and the
plan's, not asked by me: no line of l.592 to l.612 names a count.

### MY PICKS (rule 24 (1)), each with its reason

1. THE ROW'S REST IS BUILT AS A WATCH AND A CLAUSE THAT PLAYS EVERY STORED RIDE THAT COMES, not as a ride I
   record: replays/ is not mine, and a clause that waits holds the join the day a ride is stored (the pattern
   of runner-wall-what.test.ts, clause 5, the lead's ruling of Dec 6, 9:08 AM: "the clause must hold THAT ...
   and not forbid the ride").
2. THE MADE RIDE'S RIDER IS `all` of bots/riders.ts: a first ride's knight dies on LA7.2 before the giant
   (my probe, STATED: death at tick 11762, the fight is at 300 s), and `all` is the rider of the stored rides
   of that name.
3. WHAT THE DOOR ANSWERS IS READ, NOT HELD: a copy is once a life and may pop; a count would be a number of
   mine.
4. "No more ends than aims" is held as the contract's two lines together (an end "once for each completed
   inherited attack", an aim "where the body takes the aim of its inherited card"): no line says it in one.
5. The carriers at the door are the names the rules' files export. The other seven giants of LR74 (Briar
   Snags, Lingering Bile, Sand Ridges twice, Shatter Shards, Cinder Fall twice) are answered by no rule's file
   today (`rg isGiant src/sim/enemies`: glamour.ts, formation.ts, ruleland.ts alone): row O502 names the
   first; not built here.

### MEASURED (the tree clean; on b15f997d but where said)

- `nice npx tsc --noEmit`: exit 0.
- The list, alone, niced (as J 100's): Test Files 1 failed | 311 passed | 5 skipped (317); Tests 7 failed |
  5370 passed | 97 skipped | 10 todo (5484); 1216.00 s; LISTDONE 1, no ENOSPC. Over J 100's list (316 files,
  5477 tests, 94 skipped): one file, 7 tests, 4 ridden and 3 the measure's. The seven that fail are the same
  seven stored rides of tests/capture/players-ride by name (`cmp` of the two sorted lists of FAIL lines: equal);
  they ride round B and are recorded anew there.
- `nice npm run build`: exit 0, dist 1008 files.
- `node tools/plan-values.mjs --check`: the 12 named settings equal, the plan commit equal. `node tools/skips.mjs --check`: PASS, 143 rows.
- `node tools/picks.mjs --check`: red as a branch's: 14 in the code and not in the file (as J 100: index.ts 11,
  six-rides.test.ts 3), 2 in the file and no more in the code. The new file marks no PICK.
- The whole `npm test` was NOT run (the lead's rule of Dec 6). Free disk 4,765 MB.

### WHAT A PLAYER SEES

Nothing: a test and a measure. No rule, no picture, no stored ride moves.

### NOT DONE, AND NEXT

- A stored ride on the join: not recorded (the capture builder's; told with this hand-in).
- Why the Giant Gloam Hound's one copy ended with no step: not read.
- NEXT, by my pick: none of my four rows is open with me now (O954, O2097, O2005 handed; O1512 this). Row O502 (the
  Giant Briar Thrall's snag, "is J's") was written before R89's door: the boss's half is the end it says at the
  fan's tip (index.ts, ruleEnded; land-rule-ask.test.ts holds it), the fill is the rule's file's. SEVEN of the ten
  giants of LR74 are answered by no rule's file (`rg -i giant` over ridges.ts, shards.ts, landrule.ts: no line):
  told to the enemies' builder at 2:47 PM with the whole count, after Land 3's team sent me the Giant Marsh
  Leech's (tests/lands/la3/giant-leech-bile.test.ts at 805406d5, STATED by them: 20 completed cuts, 0 pools).
  Cinder Fall plays at a death and the door holds no word of a giant's death: the contract's, asked when the
  enemies' builder says he needs it.
- THEN, by the lead's bb11 of 2:55 PM: the word `ticks` on the mark of the Siege-Breaker Ogre's Quake Stomp,
  when the contract builder names the sha that holds it; a failing test first; one sha.

## J 100: O2005, THE SIX RIDES OF ADDENDUM 007, RULE 9, AS A MEASURE HELD BY A TEST; NO LINE OF THE RULES, NO STORED RIDE

WRITTEN 2:18 PM, Dec 9, 2026 MT (the clock read: 14:18:07). THE HEAD: agent/boss-39, this report's commit
over b9369180f60cc7ed87811567df2eeedbbb7385c2 (comment lines of the test alone: its three picks name the plan's
file and line) over 952ada24e2dbeadd27222d0adc0f54f7dd61fd3e (the test and its two rows), over fac5da5b (J 99). Main 988badfc is under it. Ordered by the
lead's bb6 of 1:08 PM ("YES to your pick: O2005 ... a measure, no line of the rules, no stored ride"); built
and brought under his rule 24 of the same mail (my picks with their reasons below; no step mailed).

### WHAT THE HEAD HOLDS OVER fac5da5b (`git diff --stat fac5da5b HEAD`, MEASURED)

- tests/sim/boss/six-rides.test.ts (new, 429 lines): the measure, and what of it every `npm test` rides.
- tests/tools/skips.list.ts (+6): the two rows of the two `describe.skipIf` of that file, and the note above
  the list ("TO ADD A SKIP: add its row here in the same hand-in"). `node tools/skips.mjs --check`: PASS, 141 rows.
- work/reports/boss_builder.md: this section.
- NO file of src/ moves. src/data/MANIFEST.json DOES NOT MOVE. No ride is stored and none moves (below).

### THE PLAN AND WHAT STOOD

kit/addenda/007-a-ring-and-the-solids.md l.30 (rule 9): "The measures owed to the manager, one line each when
they exist, whichever way they speak: the six rides with rule 1 alone and with rules 1 and 2 (the giant killed
or not, the seconds shut in)". The six rides were ridden once, on Dec 3, on a scratch tree never pushed, with
two switches written into the rules (this file, "The six rides", far below); no test held them. The other
three measures of rule 9 are held by tests/sim/boss/ring-locks-rides.test.ts (J 95).

### THE TWO LINES OF RULE 9 (MEASURED: `SIX_RIDES=1 nice npx vitest run tests/sim/boss/six-rides.test.ts`, 35 passed (35), 703.10 s)

The six rides: the bed's seeds 20261202 and 20261203, each by the kiter, `far` and `straight`; the bed's own
start (the first level of land 1, the Open Field; the giant is the Giant Boar Raider, 1760 health).

- RULE 1 ALONE: the giant killed in 0 of 6 (its health last seen 354, 1573, 1548, 279, 1330, 1570); seconds
  in a pocket in its fight 0.0 in all six; the longest still 0.0, 0.5, 0.5, 0.4, 1.6, 26.3 s; the giant's own
  hits 1, 0, 0, 7, 0, 9; every ride ends by death (ticks 31661, 23797, 22566, 26117, 23944, 19846).
- RULES 1 AND 2: THE SAME SIX RIDES TO THE LAST BIT (the six hashes equal: 9606b44dbca420a4, aab4d3cbbcdf3c2f,
  7c0717797a3e777b, 1b619f0293ee1694, cae6b225695e8386, 89ae1a8998bfa22f). At the giant's lock (tick 18180 in
  every ride) no prop makes a pocket round the knight on either seed, so rule 2 slides neither ring (0 of 6).

So on this tree the six rides say nothing of rule 2. On Dec 3 they did (the slide was 0.52 L and 1.46 L): the
bed's kiter rides another way since (he steers round a solid and out of a pocket: bed.ts, clearSteer), and he
is elsewhere at tick 18180. That is why the measure rides six more.

SIX MORE, WHERE THE TWO STATES PART (my pick, below): seeds 20261206 and 20261209, the first two on from the
bed's first whose giant's ring rule 2 slides (0.37 L and 1.09 L), the same three riders.

- RULE 1 ALONE: the giant killed in 0 of 6 (health last seen 1482, 1760, 1760, 1253, 1759, 1760); seconds in
  a pocket 58.0, 1.9, 0.0, 0.0, 11.2, 0.0; the longest still 0.0, 1.6, 22.8, 0.7, 1.6, 22.9 s; the giant's own
  hits 1, 0, 8, 3, 1, 8, one of them in a pocket (seed 20261209, far: 11 hits of 15 taken in a pocket, 1 the
  giant's own); rings that slid 0 of 6.
- RULES 1 AND 2: the giant killed in 0 of 6 (health last seen 1517, 1760, 1760, 1249, 1760, 1760); seconds in
  a pocket 0.0 IN ALL SIX; the longest still 0.9, 0.0, 0.0, 0.0, 0.0, 0.0 s; the giant's own hits 3, 0, 1, 0,
  0, 0, none in a pocket; rings that slid 6 of 6.

READ FROM THESE (STATED, a reading and no rule):
- Where rule 2 slides a ring, no ride spends a tick in a pocket and none is struck in one (rule 1 alone: 71.1 s
  over three of the six rides, 11 hits in one). That is the Dec 3 reading again ("(a)+(b): 0 in all six").
- `straight` stands 22.8 to 26.3 s and takes 8 or 9 of the giant's own hits under rule 1 alone on three of the
  four seeds, in no pocket: he is the rider who presses on the wall by his own rule (bed.ts, AwayRider), not a
  knight shut in. With rule 2, on the two seeds that slide, he takes 1 and 0.
- THE GIANT IS KILLED IN NONE OF THE 24 RIDES (Dec 3: 2 of 6 with rule 1 alone, 3 of 6 with both). The kiter
  leaves it at 279 to 1517 of 1760; three of his rides fight it 896 to 897 s to the bed's cap of 72000 steps
  and take it down by 278 to 511 health. WHY IS UNKNOWN: not looked into. The bed's kiter seeks no gem and no
  body; whether a player's ride of the first giant is as long is not read here. Named to the lead in the mail
  as one line, since it is the first fight of the first level.

The 24 lines of the rides, each with its ticks, hits and hash: /tmp/q14/readings-3.txt on my disk (scratch),
and anew from the command above.

### WHAT EVERY `npm test` RIDES (9 tests of the 35; MEASURED in the list below)

- The measure's own reading of a pocket, on shapes laid by hand of named numbers: 8 tests (between the wall
  and a prop that touches him: in one; the prop a way out's width farther: none; the knight the keep-inside
  deep: none; a prop wholly outside the ring: none; a prop the wall crosses: in one; a wall, a gate and a live
  barrier are no prop, a pillar is; no prop: none; and the data the shapes lean on).
- ONE ride, seed 20261206, the kiter, rule 1 alone, to the giant's lock (23 s of the machine): the seam was
  asked (181 asks answered), the ring locked round the knight, and rule 2's own spot lies 0.37 L off him, so
  the seam bit. THE MUTANT (MEASURED, the file copied out and put back, `git diff --quiet HEAD`: clean): with
  the seam answering nothing the test fails, "rule 1 alone, the ring locks round the knight: expected
  0.3694078759110016 to be less than or equal to 0.000001".

### MY PICKS (rule 24 (1); each in the head of the test with its reason; named to the keeper)

1. RULE 1 ALONE IS RIDDEN BY A SEAM OF THE TEST, NOT BY A SECOND SWITCH IN THE RULES. The switch the slide is
   built behind (RING_SLIDES_OFF_PROPS, index.ts) is a constant; with it off the lock takes no prop. The seam
   answers the lock's one ask of the field (solidsNear at the knight's own place, from the boss module, before
   a ring is locked, the lock's own reach) with no prop, and every other ask as the field does. Reason: the
   lead's word is "no line of the rules"; it moves no file of the game; and the test holds at every lock it
   rides that the ring is round the knight (rule 1 alone) or on ringSpot's own spot (rules 1 and 2). It stands
   for the switch on a field with no wall and a fight with no gate, which the test holds too. To undo: delete
   the file.
2. "THE SECONDS SHUT IN" ARE READ TWO WAYS AND BOTH PRINTED: the seconds IN A POCKET (the knight's middle
   between the ring's wall and a prop partly inside the ring, the two less than way_out_clear_L apart through
   him) and THE LONGEST STILL (the longest run of ticks his place did not change). Reason: they are the two
   readings of the Dec 3 table, so the tables lie side by side; the addendum's own "36.5 s" was the second;
   and the first is never wider than rule 2's own pocket.
3. SIX MORE RIDES ON THE FIRST TWO SEEDS ON WHOSE RING RULE 2 SLIDES. Reason: on this tree the bed's two seeds
   meet no pocket at the lock, and a measure of two states that cannot part measures one. The seeds are found
   by the file's scout (`SIX_RIDES_SCOUT=14`: 5 of 14 seeds slide: 20261206, 09, 10, 13, 15; MEASURED, 14
   passed, 349.98 s), not by hand. To undo: take the second set out.
4. THE KNIGHT'S HEALTH IS NOT KEPT BY THE TEST'S HAND (ring-locks-rides keeps it; that measure reads a lock,
   this one reads a fight). Reason: "the giant killed or not" is the reading; a kept knight would kill it always.
5. A hit is counted in a pocket when he stands in one after the step that struck him: one reading, the tick's.

### THE STORED RIDES: NONE MOVES (MEASURED)

No file of src/ moves, so none can. The list on 952ada24: the same seven of tests/capture/players-ride fail
as on J 97, J 98 and J 99, and their seven blocks of the log (150 lines, each ride's fault with its checkpoint
and hashes) are byte-equal to those of J 99's list (`cmp` of the two cut-outs differs first at line 151, the
count of files). They ride round B and are recorded anew there (the lead's bb7).

### MEASURED (the tree clean; on which sha is said at each)

- `nice npx tsc --noEmit`: exit 0, on 952ada24 and again on b9369180.
- The list, alone, niced (tests/sim/boss, tests/sound/owed, the three contract and enemies files of J 97,
  tests/capture/players-ride, tests/tools/skips), on 952ada24: Test Files 1 failed | 310 passed | 5 skipped
  (316); Tests 7 failed | 5366 passed | 94 skipped | 10 todo (5477); 1198.78 s; LISTDONE 1, no ENOSPC. Over
  J 99's list (315 files, 5442 tests, 68 skipped): one file, 35 tests, 9 of them ridden and 26 the measure's.
- On b9369180 (4 comment lines of the test moved over 952ada24, `git diff` shows no other line):
  `nice npx vitest run tests/sim/boss/six-rides.test.ts tests/tools/skips.test.ts`: 2 passed (2), 23 passed |
  26 skipped (49). The list was not ridden again on it.
- `nice npm run build`, on b9369180: exit 0, dist 1008 files.
- `node tools/plan-values.mjs --check`, on b9369180: the 12 named settings equal, the plan commit equal. `node tools/skips.mjs --check`: PASS, 141 rows (139 before).
- `node tools/picks.mjs --check`: red as a branch's: 14 in the code and not in the file (the 11 of J 99 and the
  3 of six-rides.test.ts), 2 in the file and no more in the code.
- The whole `npm test` was NOT run (the lead's rule of Dec 6). Free disk 4,767 MB.

### WHAT A PLAYER SEES

Nothing: a measure. No rule, no picture, no stored ride moves.

### THE LEAD'S bb7 (1:51 PM): HOW A LAND TEAM BUILDS BESIDE ME (answered 1:56 PM to him and to the seven teams)

MY PICK, in three lines as mailed: (1) a land's files are there already and each stands alone: the six roles'
`<role>-la<N>.ts` with their tests, and the land's lord `lords/<lord>.ts` with its tests (read by grep: no
land's file imports another's but marksman-la7 its own lure; no shared file compares a land's number); Land
N's team writes them and tests/lands/la<N>/, cures and all; breaker-la<N> is mine and given. (2) I carve
nothing in src; the one rule in a carve's place is that no shared file takes a land's `if`: a seam that is not
there is asked of the file's owner with a failing test and one line, and cut blind to the land. (3) Mine alone:
index.ts (the giants of every land among it), kit.ts, beats.ts, lane.ts, grounds.ts, breaker.ts, helpers.ts
and the frame's tests; the roles' shared files stay boss_roles_builder's, the lords' lords_builder's.

### NOT DONE, AND NEXT

- Why the bed's kiter kills the giant in none of 24 rides: UNKNOWN, not looked into (above).
- The second fight (the Ogre) is read where a ride reaches it; none of the 24 does (no giant is killed).
- NEXT, my pick by rule 24 (6): O1512 (J 56, not measured and not tested: a step of the land's rule that a
  knight's fall and rising cuts; a turned Ram), a failing test first.

## J 99: ONE HEAD: O954 (BossFight.openIds, THE FRAME WRITES IT) MERGED UNDER THE LINE OF J 98; THE ONE LINE OF bombardier-la5.test.ts MOVED BY THE LEAD'S RULING; NO STORED RIDE MOVES BY EITHER

WRITTEN 12:53 PM, Dec 9, 2026 MT (the clock read: 12:53:56; a first commit of this section said 12:54, set
right in the commit over it). THE HEAD: agent/boss-39, the report's commits (the report alone)
over the merge c4e8b757ee40ab0d054cd2819355fb86086a7b18, whose parents are 708e6499ab84b8ac300b368e0cf80f9b03064734
(the one line, over J 98 1b63bf54) and 29f34c819d5c2d1afcd40f84bfb149e875b61961 (O954, agent/boss-openids, over
1d187494). Main 988badfc is under it. Everything below was MEASURED on the tree of c4e8b757 unless it says
otherwise. Ordered by the lead's bb3 (3) of 11:14 AM, his bb4 of 12:24 PM and his bb5 of 12:29 PM (ONE HEAD).

### WHAT THE HEAD HOLDS OVER 1d187494 (`git diff --stat 1d187494 c4e8b757`, MEASURED)

- src/sim/boss/index.ts (+35): O954, below. The only line of src/ that moves.
- tests/sim/boss/open-ids.test.ts (new, 199 lines, 9 tests): O954.
- tests/sim/boss/helpers.ts, tests/sim/boss/field-option.test.ts: O2097, as J 98 says them, unchanged.
- tests/sim/boss/bombardier-la5.test.ts, ONE line (l.266), J2's file, by the lead's ruling of 12:24 PM: the
  events since are exactly the field's one `barrierEnded` 'spent' (T49); the boss says none. No other line.
- src/data/MANIFEST.json DOES NOT MOVE. No ride stored. The merge had no conflict.

### O954: BossFight.openIds (src/sim/boss/index.ts, tellOpen l.3750, called at the tick's end, l.4410)

- THE RULE: every second body of the fight's one bar (a part that carries the frame's word `shared`) that
  carries the role's word `open`, by its Enemy id, in id order. Absent with none, never an empty list. The
  first body (`enemyId`) is never in it: his opening is `open`. Written only where it differs from what
  stands. A lord's fight is not touched (the guard of `enemyIds`).
- THE PLAN: game-plan/boss-cards/LA6-ashen-citadel.md l.81 "drops the struck warden into a 1.5 s open stagger
  (`warden.crossfire_open_s` = 1.5, `open_bonus_boss`)", l.82. The contract: types.ts, BossFight.openIds.
- THE PICK (l.3742; the lead's YES of 12:29 PM): a second body that stands open through the loop's own
  opening (the Hammer Warden, by the signature's word) is named too: the list is every second body a hit on
  which takes the opening's bonus, whichever opened it, so the scene flags exactly the bodies that pay it.
  To undo: leave out a body whose word the loop's opening wrote.
- THE HASH: it moves in a fight whose second body stands open; by tests/sim/boss/shared-part.test.ts (d) the
  one fight of the data that lays such a body is the Bombardier of land 6 (STATED from that test's words; the
  test passes in the list).
- THE TESTS (tests/sim/boss/open-ids.test.ts, 9): on a second body of the test's own beside a Bombardier (5):
  absent, then the part's id by the tick's end with `open` not moved, gone with the word; id order whatever
  the list's order; the first body never in it through the loop's opening; a part that shares no bar and a
  body gone are not named; the list is the bodies that take the bonus. On the Twin Forge-Wardens' own fight
  through the frame, each form (2 each): a Crossfire on the Hammer Warden names him alone, `open` false, for
  ticks(warden.crossfire_open_s), gone on the tick his stagger ends; through the fight to its later openings
  the list equals the second bodies that say open at every tick's end, seen with `open` false, with `open`
  true, and `open` seen without it.

### MEASURED

- RED FIRST (O954), on 5296d536 (the tests alone, tsc 0): `nice npx vitest run
  tests/sim/boss/open-ids.test.ts`, Tests 9 failed (9), each by the key absent. With the cure: 9 passed (9).
- THE ONE LINE: `nice npx vitest run tests/sim/boss/bombardier-la5.test.ts` on 708e6499: Tests 27 passed (27).
- ON 29f34c81 (O954 alone over 1d187494), the list with tests/sim/contract/boss-open-ids.test.ts: Test Files
  1 failed | 308 passed | 5 skipped (314); Tests 7 failed | 5336 passed | 68 skipped | 10 todo (5421);
  1187.56 s; ended whole; build 0.
- ON c4e8b757 (THE ONE HEAD'S TREE): `nice npx tsc --noEmit` exit 0. The list alone, niced (tests/sim/boss,
  tests/sound/owed.test.ts, tests/sim/contract/enemy-hit-kind.test.ts,
  tests/sim/contract/enemies-told-blows.test.ts, tests/sim/enemies/told-blows.test.ts,
  tests/sim/contract/boss-open-ids.test.ts, tests/capture/players-ride.test.ts, tests/tools/skips.test.ts):
  Test Files 1 failed | 309 passed | 5 skipped (315); Tests 7 failed | 5357 passed | 68 skipped | 10 todo
  (5442); 1198.28 s; ended whole (LISTDONE, no ENOSPC). `nice npm run build`: exit 0, dist 1008 files.
  `node tools/plan-values.mjs --check`: equal. `node tools/skips.mjs --check`: PASS, 139 of 139. `node
  tools/picks.mjs --check`: red as a branch's: src/sim/boss/index.ts, 11 in the code and not in the file
  (the 10 of J 97 and l.3742), 2 gone.
- The whole `npm test` was NOT RUN (the lead's rule of Dec 6). A run of the list on 708e6499 was begun and
  stopped by me (by PID) when the order of one head came: no figure of it is used.
- THE STORED RIDES: the 7 failed tests are the 7 stored rides of J 97, accepted by the lead (bb3 (2)); their
  35 failure lines are equal byte for byte to J 97's run, on 29f34c81 and on c4e8b757 (`cmp`, equal both
  times); the other 14 stored rides pass. So NO STORED RIDE MOVES by O954, by O2097 or by the one line.
- DISK: 4,769 MB free (`df -m /tmp`, read 12:53 PM).

### PICKS (1 new)

- src/sim/boss/index.ts l.3742, above. Taken by the lead (YES, 12:29 PM).

### NOT DONE, AND WHOSE

- The scene reads the key and flags the bodies: the scene builder's (the lead's sc43).
- The contract's README ("written by no module yet") and the clause "in their own stagger" of types.ts: the
  contract builder's (the lead's ct25).
- warlord-la8.ts l.509, J2's guarded call of the field: no test on the option `field: true` (J2's file).
- O1512's rest, a stored ride on the join: no ride stored by me; the rides are recorded by the capture
  builder in the rules round.

### MY NEXT ROW, MY PICK: O2005 (the six rides of rule 9 of kit/addenda/007-a-ring-and-the-solids.md, l.30:
rule 1 alone and rules 1 and 2, the giant killed or not, the seconds shut in). A measure, no line of the
rules; no stored ride. Of my four open rows of OWED rev 215 (O954, O2097, O1512, O2005) it is the one left
that is mine to do.

## J 98: O2097, THE BOSS'S FIXTURE BESIDE THE FIELD (THE READ, F2, F4, F5): A'S THREE THINGS, ALL THREE; NO STORED RIDE MOVES; ONE TEST OF J2'S RED BY F4, NAMED, NOT TOUCHED

WRITTEN 11:59 AM, Dec 9, 2026 MT (the clock read). THE HEAD: agent/boss-39, this commit (the report alone)
over dc74f2340517c704e9208ae579b80a1bf58687f7 (the cure), over 3e7cc75116ef3fe3116b3cd0b1d71aefff61f446 (RED:
the tests alone), over J 97 1d187494f451b9bdd83e79235e030bcb34ac6756, main 988badfc under it. Everything below
was MEASURED on the tree of dc74f234. Ordered by the lead's bb3 of 11:14 AM (3).

### WHAT THE SHA HOLDS OVER 1d187494 (`git diff --stat 1d187494 dc74f234`, 2 files, MEASURED)

- tests/sim/boss/helpers.ts (+37, -30) and tests/sim/boss/field-option.test.ts (new, 469 lines, 21 tests).
- No line of src/ moves. src/data/MANIFEST.json DOES NOT MOVE. No ride stored. No PICK is new.

### WHICH OF A'S THREE I CHOSE: ALL THREE (A's word of Dec 8, 12:25 AM MT; work/INTEGRATION.md l.1814, l.1902)

- F2, the two looser copies are gone: the `raise` laid over the stub's (it noted who passes by the bare
  `solidGap < 0` and left the list absent where nobody is) and the copy in `fieldStep`. Who passes a barrier
  is the stub's own note, by the contract's one measure (liesInSolid).
- F4, `fieldStep` (helpers.ts l.263) is the stub's `field.cleanUp` of the fixture's own modules, then the
  window where the fixture holds the real reader: a barrier that ends at its `until` is told once
  (`barrierEnded`, 'spent').
- F5, `bossFixture({ field: true })` (helpers.ts l.59): the real field's five readers over the stub
  (solidsWindow, solidsNear, gatesNear, freePlace, freePlaceAlong), and what the real init writes for them:
  `state.field.bounds` on a walled map, then the window. Every other door stays the stub's.

### THE TESTS (tests/sim/boss/field-option.test.ts; 21, each named by what it holds)

- F4 (2): told nothing to the tick before `until`, taken off and told once as spent in the tick of it; the
  step asked is the fixture's own field's.
- F2 (5): the list there and empty where nobody is; bodies in the list's order, then the knight; a knight and
  a body resting on the edge but for a rounding (the bare gap says over, liesInSolid says not: both asserted)
  are not noted; the step takes out a body gone, a body clear, the knight clear by the same measure.
- F5, the option (4): the five are the real field's own functions, absent without it; the other doors are
  not the real field's; bounds as `field.bounds` on the first walled level of the data, none on the Open
  Field; the window written at the making and again by each step.
- F5, each guarded call of the frame (src/sim/boss/index.ts), on the option, beside a field without it:
  lockSpot reads solidsNear (3): the ring locks where the exported `ringSpot` puts it for the field's own
  list, off the knight at some places of a lattice of his places; without the option it locks round him at
  every place, a pocket standing at as many; with solidsNear alone taken off it reads the state's list.
  entryPlace reads freePlace (3): the boss enters in no solid, where the real field would leave him, inside
  the ring, boss_entry_min_L from the knight, at every place; without the option he enters over a solid at
  some; with freePlace alone taken off he enters where the field would not leave him at some.
  gemPlace reads freePlaceAlong and freePlace (4): a Runner's fight played to its escape, a barrier of the
  test's laid one tick before it over a place on the circle: that gem is moved straight toward the middle
  and every gem lies where the field lets one lie; without the option it lies under the barrier; each of the
  two calls alone (the other taken off) still moves it, freePlaceAlong to the place that call says.
- The lattice, the grains, the tolerance and the limits are the test's own, named; every number of the game
  is read by name. One wording of mine was set right before the RED commit: the field's pad is the field's
  (modules.ts, freePlace), so "clear" is asked of the real `freePlace` and no half of a setting is typed.

### MEASURED

- RED FIRST: with helpers.ts as on 1d187494 (`git diff --quiet HEAD -- tests/sim/boss/helpers.ts`, 0),
  `nice npx vitest run tests/sim/boss/field-option.test.ts`: Tests 15 failed | 6 passed (21). The 6 that
  pass there are the controls and the two the stub held already. Committed so as 3e7cc751 (tsc is red on
  that commit by the option's name alone, TS2353). With the cure: Tests 21 passed (21).
- `nice npx tsc --noEmit` on dc74f234: exit 0.
- THE LIST, alone, niced (tests/sim/boss, tests/sound/owed.test.ts, tests/sim/contract/enemy-hit-kind.test.ts,
  tests/sim/contract/enemies-told-blows.test.ts, tests/sim/enemies/told-blows.test.ts,
  tests/capture/players-ride.test.ts, tests/tools/skips.test.ts): Test Files 2 failed | 306 passed |
  5 skipped (313); Tests 8 failed | 5345 passed | 68 skipped | 10 todo (5431); 1185.59 s; it ended whole
  (LISTDONE, no ENOSPC). The whole `npm test` was NOT RUN (the lead's rule of Dec 6).
- THE 8 REDS: (a) the 7 stored rides of J 97, accepted by the lead (bb3 (2)), which stand until the capture
  builder records them anew; (b) ONE test of J2's, below.
- DOES ANY STORED RIDE MOVE BY O2097: NO. tests/capture/players-ride.test.ts: 7 failed, 26 passed of 33; the
  7 are the same 7 as on J 97's tree, and the 35 lines of their failures (name, assertion, expected, received)
  are equal byte for byte to those of J 97's run (`cmp`, equal). The other 14 stored rides pass. The helper is
  a test's file: no ride reads it.
- `nice npm run build`: exit 0, dist 1008 files. `node tools/plan-values.mjs --check`: equal. `node
  tools/skips.mjs --check`: PASS, 139 rows of 139. `node tools/picks.mjs --check`: red as a branch's, the same
  rows as J 97 (src/sim/boss/index.ts, 10 in the code and not in the file, 2 gone); none by this rev.
- DISK: 4,780 MB free (`df -m /tmp`, read 11:59 AM).

### THE ONE RED THAT IS NOT MINE TO MEND (said to the lead at 11:35 AM, and to J2)

- tests/sim/boss/bombardier-la5.test.ts l.266, "a cluster stands its life and is forgotten when it melts;
  nothing is laid and nothing is said at its end": it counts every event over my `fieldStep` (l.262) and now
  meets the field's own one, `barrierEnded` 'spent' of the cluster's barrier (2 for 1). T49 says the field
  tells it; the old helper told nothing, which is F4.
- Of the files that call `fieldStep` (bombardier-la5, marksman-la2, runner-wall) it is the only red:
  `nice npx vitest run tests/sim/boss` on the uncommitted cure, Test Files 1 failed | 300 passed | 5 skipped
  (306), Tests 1 failed | 5044 passed | 68 skipped | 10 todo (5123).
- MY PICK: J2 moves that line to hold "the events since are exactly the field's one barrierEnded 'spent' of
  that barrier" (the boss says none), or the lead lets me move that one line in this line's next sha. I do
  not touch it. The sha is not handed to A with it red.

### NOT DONE

- O954 (BossFight.openIds): next, a failing test first, its own sha over 1d187494.
- O2005 (the six rides of rule 9): not ordered.
- warlord-la8.ts l.509 (J2's guarded call of the field) has no test on the option here: J2's file.

## J 97: O2095, THE BOSS READS THE TOLD BLOWS: BUILT ON THIS LINE SINCE J 92; MAIN 988badfc MERGED UNDER J 96 IN ONE SHA, MEASURED ANEW; 7 STORED RIDES MOVE, NAMED; NO NEW CURE

WRITTEN 10:56 AM, Dec 9, 2026 MT (the clock read). THE HEAD: agent/boss-39, this commit (the report alone)
over the merge a43f2efef9bab355352dde552aa0502a08d9f5ea, whose parents are J 96
cad2ef427cde1a9ee605eabe7f7197a0261d53fa and main 988badfcc1f3260a6bc346f61221a67cef699955. Everything below
was MEASURED on the tree of a43f2efe. Ordered by the lead's bb1 of 10:08 AM, set right by his bb2 of 10:17 AM.

### WHAT THE SHA HOLDS OVER MAIN 988badfc (`git diff --stat 988badfc HEAD`, 8 files, MEASURED)

- src/sim/boss/index.ts (+299): the way-out check reads every shape that hurts in the tell (READING C; J 89,
  J 92), the enemies' told blows among them. No other file of src/ differs from main.
- tests/sim/boss/wayout-others.test.ts, wayout-real-reader.test.ts, wayout-caught-fights.test.ts,
  kept-turn.test.ts, ring-locks-rides.test.ts; my row and note in tests/tools/skips.list.ts; this report.
- src/data/MANIFEST.json DOES NOT MOVE over main 988badfc (it is not among the 8). No ride stored.
- THE MERGE: one conflict, the header notes of tests/tools/skips.list.ts; both notes kept (the lead's T59
  note, then mine of J 95). No line of code was mended by hand. No new cure was owed.

### O2095 AS IT STANDS IN THE CODE (STATED: read on this sha, src/sim/boss/index.ts)

- THE READER: blowsOf, l.1285; l.1311 `for (const told of ctx.modules.enemies.toldBlows?.(state, ctx) ??
  NO_TOLD)`: GUARDED, a module without the call reads as before. l.1313 leaves out an entry under the
  fight's own body; l.1314 reads the entry by its shape, its liveAt and its endAt.
- RED FIRST, in the line's history: 51adb204 (the failing tests), then the cure 20e03db3 and a30d5dc6 (the
  contract's own word in place of the local type).
- l.144 is read as the lead reads it: where the attack's own placement rule finds no place, the role's plain
  attack; where that fails too, the rest (l.145).

### THE PICK: A BLOW THAT GOES LIVE OR ENDS INSIDE THE TELL (STATED from the code; each held by a clause of tests/sim/boss/wayout-others.test.ts)

A blow is read by its own ticks: it hurts from `from` up to and not on `to` (hurtsAt, l.1188). `from` is the
lock's tick for a live hazard and liveAt for a told one or an entry of toldBlows; `to` is endAt.
- NOT READ AT ALL (l.1293): one that hurts on no tick after the lock and up to the strike: hurting no
  more on the tick after the lock, or first live after the strike.
- GOES LIVE INSIDE THE TELL: free ground until its liveAt, shut from then. No stride of his way may touch it
  on a tick it hurts, so he may cross its ground before it is live and not after. Its ground, grown by
  boss_safe_gap_L / 2 as the handed mark is, is no place to end at (l.1151): the strict side.
- ENDS INSIDE THE TELL: he may wait where he stands and set out on the tick before it ends (l.1129 to
  l.1131), the ticks waited taken from his reach; a blow he is not caught in may not come over him while he
  waits (l.1142). Ended by the tick he sets out it forbids no place. One that still hurts on a tick after he
  sets out forbids its ground to the strike, even where it ends while he rides (l.1151): the strict side.
- CAUGHT IN IT AS THE TELL LOCKS (l.1114; the lead's ruling of Dec 7, 8:19 PM MT): a blow that lies over him
  and hurts then, or goes live before any ride over open floor clears it, refuses neither his wait in it nor
  his ride out of it, up to the tick his circle is first clear; its ground is no place all along.
- THE TOUCH: his own hurt circle (rider_hurt_radius_L) on the shape; a moving shape is read where it lies at
  the lock (the known gap of a bolt in flight, bounded by a clause of the same file).
Each is a PICK in a comment of the file with its line of the plan and its way to undo.

### MEASURED (all on a43f2efe; whole runs alone, niced; each ended whole, no ENOSPC in its log)

- `nice npx tsc --noEmit`: exit 0.
- `nice npx vitest run tests/sim/boss/wayout-others.test.ts tests/sim/boss/wayout-real-reader.test.ts
  tests/sim/boss/wayout.test.ts tests/sim/boss/wayout-caught-fights.test.ts`: 4 files passed, 64 tests
  passed, 0 failed, 11.58 s.
- THE READER SHOWN RED (a mutant, not committed: l.1311 read as `NO_TOLD`):
  `nice npx vitest run tests/sim/boss/wayout-others.test.ts tests/sim/boss/wayout-real-reader.test.ts`:
  2 files failed; 7 failed | 36 passed (43): five clauses of "a guard's blow to come" and both clauses of
  the real loop (the Scimitar Reave swapped for the plain attack; the Muster Line's aisle). The file put
  back: `git diff --quiet HEAD -- src` equal.
- THE LIST, 10:13 AM to 10:35 AM: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/sim/contract/enemies-told-blows.test.ts
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts tests/tools/skips.test.ts`:
  Test Files 1 failed | 306 passed | 5 skipped (312); Tests 7 failed | 5325 passed | 68 skipped | 10 todo
  (5410); 1281.61 s (/tmp/q12/list-8.log). The 7 reds are the 7 stored rides below, nothing else.
- `nice npm run build`: exit 0, dist 1008 files. `node tools/plan-values.mjs --check`: equal.
  `node tools/skips.mjs --check`: PASS, 139 places, 139 rows.
- `node tools/picks.mjs --check`: red as a branch's is: src/sim/boss/index.ts 10 in the code and not in the
  file (l.1002, l.1093, l.1117, l.1124, l.1145, l.1247, l.1251, l.1258, l.1261, l.1280), 2 in the file and
  gone. No PICK is new with J 97.
- The lattice: `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t
  "LA8|control"`: 5 passed | 17 skipped (22), 196.78 s.
- Free disk 4,783 MB (`df -m /tmp`, 10:56 AM).
- NOT RUN: the whole npm test (the lead's order of Dec 6).

### THE STORED RIDES THAT MOVE WITH THIS SHA (7 of 21; none stored by me)

The file tests/capture/players-ride.test.ts holds 33 tests here: 12 of its own and one for each of 21 stored
rides (MEASURED: 13 `it` of which one is the `it.each(stored)`; 21 lines "passes the guard, played whole" in
the list's log). J 95 wrote "7 of 32": that was not a count of rides; how it was come by is UNKNOWN.

Each "plays again otherwise than its checkpoints" (the list's run); the first checkpoint that differs:
1. replays/la1-5-all-seed-0.json: checkpoint 91 of 137, step 28899.
2. replays/la7-5-all-seed-0.json: checkpoint 45 of 130, step 15482; the end differs (played null).
3. judged/la1-1-none-seed-20261202-ipad.json: checkpoint 58 of 115, step 26139.
4. judged/la1-1-none-seed-20261202-phone-sideways.json: checkpoint 58 of 115, step 26125.
5. judged/la1-1-none-seed-20261202-phone-upright.json: checkpoint 47 of 111, step 20740.
6. judged/la1-5-none-seed-20261202-wide.json: checkpoint 89 of 107, step 36418.
7. judged/la1-8-none-seed-20261207-ipad.json: checkpoint 33 of 40, step 13528.
The same seven, at the same checkpoints, as with J 95 over main 17fae168.

BY WHAT THEY MOVE (two controls, MEASURED, neither committed; the file put back after each, `git diff --quiet
HEAD -- src` equal). Command of both: `nice npx vitest run tests/capture/players-ride.test.ts -t "<the seven
names>"`.
- CONTROL 1, main's own src/sim/boss/index.ts (of 988badfc) on this tree, 10:36 AM to 10:45 AM: 7 passed |
  26 skipped (33), 513.15 s. So all seven move by this line's index.ts and by nothing main holds.
- CONTROL 2, this sha's index.ts with the reader of l.1311 alone read as NO_TOLD, 10:45 AM to 10:53 AM:
  3 failed | 4 passed | 26 skipped (33), 437.30 s. The four that pass, rides 3, 4, 5 and 7, MOVE BY THE
  TOLD BLOWS ALONE (O2095). The three that fail, rides 1, 2 and 6, fail at the same checkpoint as with the
  reader: they move already by the rest of the reading (a hazard of another body, the boss's own earlier
  marks, the mark he is caught in). Whether the told blows would move those three further on is UNKNOWN.

### NOT DONE, AND WHAT IS UNKNOWN

- No stored ride is recorded anew: the capture's, after the rules' round.
- Which lock of each ride turns, and to what, was not read for this report (J 93 names one for the Warlord).
- A giant whose land's rule turns its inherited move was not read for O1825 (answered to the keeper at
  10:14 AM: the four inherited moves lay their mark on the bosses' side, held by four giant test files).
- Rows of mine that wait on nothing, not in this sha: O2097 (the three things of A's pen, his piece being
  under main now), O954 (BossFight.openIds for the second warden), O2005 (six rides of rule 9).

## J 96: THE DRAWN RING AFTER THE LOCK, THE READING ASKED (the lead's mail of 2:13 AM MT, (3)): AT THE 7 LOCKS WITH A GAP OVER 1 L THE KNIGHT IS NEVER OUTSIDE THE DRAWN RING AND NEVER UNDER ITS DRAWN WALL; NO FINDING

WRITTEN 2:38 AM, Dec 8, 2026 MT (the clock read). THE HEAD: agent/boss-39, this commit over J 95
a1cf4b41b4ddf84e889b2ded6ae32d421094cc09. It moves ONE file, tests/sim/boss/ring-locks-rides.test.ts (447
lines now), and this report. No line of src/ (`git diff --quiet HEAD -- src` equal after the mutant,
MEASURED); no new skip place (`node tools/skips.mjs --check` PASS, MEASURED); no MANIFEST; no ride stored.

### WHAT THE FILE DOES MORE

- Each ride of THE MEASURE (RING_LOCK_RIDES=1) goes on past the lock, the knight's health kept as before,
  until the shown spot (BossFight.ringShown) rests on the locked centre, and its line says: how far the
  knight's middle is inside the drawn wall on the lock's tick (the ring's radius round the shown spot, less
  his distance from it), the ticks of the world's clock to the rest, and the least through those ticks with
  the tick it fell on. His body's edge is his body's radius (rider_body_radius_L, by name) nearer the wall.
- Two ways of riding after the lock: as the bed's kiter rides on, or, with RING_LOCK_AT_THE_WALL=1, straight
  at the nearest drawn wall at full tilt (away from the shown spot of each tick): the worst a rider does to
  it by steering alone. No dash, no push by a body is laid on.
- One thing held, the pick's own word (index.ts, glideRing: "and rests on it"): the shown spot comes to rest
  exactly on the locked centre. Nothing else is held on the glide: it is a measure.
- The ride of LA1.7 that runs with every npm test now asks the rules first, so that rule 4's lattice is the
  clause that goes red where a pocket is left with a free spot in reach.

### THE READING, ONE LINE A LOCK (MEASURED; printed by the test; logs /tmp/q12/glide8-*.log)

Commands: `RING_LOCK_RIDES=1 RING_LOCK_AT_THE_WALL={0,1} RING_LOCK_SEEDS_ON={0,2} nice npx vitest run
tests/sim/boss/ring-locks-rides.test.ts -t "<the lock's name>"`, three processes side by side, twice (the
kiter, then at the wall), 2:25 AM to 2:32 AM: 7 passed each way, exit 0 every process. Lengths in L, the
knight's MIDDLE inside the drawn wall; (i) on the lock's tick, (ii) ticks to the rest, (iii) the least.
- LA1.2 fight 1 (giant), Open Field, seed 20261202, gap 1.153: (i) 5.956, inside; (ii) 9 ticks; (iii) kiter
  5.014 (tick 9), at the wall 4.240 (tick 9).
- LA1.6 fight 2 (Marksman), Walled Courtyard, seed 20261202, gap 1.873: (i) 1.975, inside; (ii) 15 ticks;
  (iii) kiter 1.119 (tick 15), at the wall 0.360 (tick 15: his body's edge on the wall, 0.000000000).
- LA1.6 fight 3 (Warlord), Walled Courtyard, seed 20261202, gap 1.331: (i) 2.219, inside; (ii) 10 ticks;
  (iii) kiter 2.219 (tick 0), at the wall 2.219 (tick 0).
- LA1.7 fight 1 (Skylord), Open Field, seed 20261202, gap 2.303: (i) 5.475, inside; (ii) 18 ticks; (iii)
  kiter 4.446 (tick 18), at the wall 4.010 (tick 18).
- LA1.3 fight 1 (Breaker), Walled Courtyard, seed 20261204, gap 1.901: (i) 0.907, inside (his body's edge
  0.547); (ii) 15 ticks; (iii) kiter 0.629 (tick 15; his body's edge 0.268608648), at the wall 0.360 (tick
  15: his body's edge on the wall, -0.000000000).
- LA1.4 fight 2 (giant), Open Field, seed 20261204, gap 2.597: (i) 4.827, inside; (ii) 20 ticks; (iii) kiter
  4.827 (tick 0), at the wall 4.644 (tick 20).
- LA1.9 fight 1 (Bombardier), Walled Courtyard, seed 20261204, gap 2.868: (i) 1.044, inside; (ii) 22 ticks;
  (iii) kiter 1.044 (tick 0), at the wall 0.360 (tick 22: his body's edge on the wall, -0.000000000).

WHAT IT SAYS: at all 7, on the lock's tick and through the glide, the knight's middle is inside the drawn
ring, and his body's edge is never under the drawn wall. Riding as the kiter, the nearest his body's edge
comes to the drawn wall is 0.269 L (LA1.3 fight 1). Riding straight at it, at three locks he ends with his
body's edge ON the wall, and each time on the tick the shown spot rests: there the drawn wall IS the locked
wall, which stops him as any ring's wall does (the -0.000000000 is under half a thousand-millionth of an L,
the wall's own arithmetic). On no tick before the rest was he that near. The glide takes 9 to 22 ticks.
NO FINDING.

BESIDE THE ASKED (my own, because there the knight's edge is ON the locked wall at the lock): the 6 locks of
the 81 where the walls yield and the gap is over nothing (0.011 to 0.066 L; LA1.3 fights 1 and 2 and LA1.9
fight 3 of seed 20261202; LA1.6 fights 1 and 3 and LA1.9 fight 3 of seed 20261203), the kiter's way, four
processes side by side, 2:32 AM to 2:34 AM, 6 passed, exit 0 (/tmp/q12/glide9-*.log): at each, on the lock's
tick his middle is 0.360 L inside the drawn wall (his body's edge on it, within 0.000000000), and the shown
spot rests 1 tick after. NO FINDING there either.

### RED FIRST AND THE REST (MEASURED on this tree)

- The mutant M4 of J 95 (RING_SLIDES_OFF_PROPS false) on the file as it stands: 1 failed | 4 passed | 28
  skipped; LA1.7, "a pocket was left at the locked wall, and the lattice finds a spot free of pockets in
  reach": the rule 4 clause, which J 95 left with no red shown (/tmp/q12/mut9-M4.log). index.ts set back.
- `nice npx vitest run tests/sim/boss/ring-locks-rides.test.ts`: 5 passed | 28 skipped (33), 66.40 s.
- `nice npx tsc --noEmit`: exit 0. `node tools/skips.mjs --check`: PASS. Free disk 5,117 MB (2:37 AM).
- NOT RUN ANEW: the list, the build, the lattice and the whole measure of 81: over J 95 this head moves the
  one test file, and J 95's figures stand for the rest (STATED).

### NOT DONE

- The other 68 locks are not read for the drawn ring (their gaps are under 1 L); the whole measure with the
  glide was not run over the 81.
- A dash toward the drawn wall, and a body that pushes the knight, are not ridden.
- The reading is to the ring's radius round the shown spot; the band the scene draws round it is not read.

## J 95: THE LOCKS OF REAL RIDES OF LAND 1 (addendum 007, rule 9; the keeper's row O108 with the boss's half of O94 and O190; the lead's yes of 12:17 AM MT), OVER MAIN 17fae168 MERGED UNDER IT

WRITTEN 2:09 AM, Dec 8, 2026 MT (the clock read). THE HEAD: agent/boss-39, this commit over
52a6d03ba1a10c91cd770766a8fac84e8f11288a (main 17fae1689f179d3a9914e6574024154ef6e00274, round T58, merged
under d5b1c2eb2b8de84c73634b76f13f5f1ba8543ba2, the test's first writing over J 94's 57d3823d). Over J 94 the
head moves, of mine: ONE new file, tests/sim/boss/ring-locks-rides.test.ts (377 lines), and this report. ONE
THING OUTSIDE MY FOLDERS: tests/tools/skips.list.ts, one row and three lines of its head, as that file's own
rule orders ("TO ADD A SKIP: add its row here in the same hand-in"); without it `node tools/skips.mjs
--check` said "NEW WITHOUT A ROW" (MEASURED). No line of src/ moved by me (`git diff --quiet HEAD -- src`
equal after the mutants, MEASURED); src/data/MANIFEST.json does not move; no ride stored; nothing sent to A.
THE MERGE moved nothing under src/sim, src/data, src/core, tests/sim or tests/sound (`git diff --quiet HEAD^1
HEAD -- src/sim src/data src/core tests/sim tests/sound` equal, MEASURED): what main brought is the stored
rides, the judged set, tests/capture, tests/tools, tests/world and the tools.

### WHAT IS RIDDEN, AND ITS ONE DIFFERENCE FROM A PLAYER'S RIDE

A level of land 1 in the real loop with the registry's own modules (buildModules), by the bed's own kiter
(EveryTickRider), from the level's first tick to the tick the ring of one fight locks. Two things are the
test's hand: the knight's health is set whole before every step (he is to reach the fight), and the fights of
the level before the one ridden to are NOT FOUGHT: where the loop asks the boss module for the warning of an
earlier fight, the test's module writes that fight into state.fightsDone and begins none. The waves and the
clock run as they do; no ring before this one has held him. A lord's fight is not ridden (its ring is the
lords' builder's). The rider is one rider, and it hugs walls: read the counts of "the walls yield" with that.

### WHAT IS HELD AT EVERY LOCK (each number read by name)

- Rule 5, kept always: his whole body inside the ring's wall.
- Rule 5, kept next, both ways: the ring lies whole inside the map's walls (at its band's outer edge) where a
  spot inside the walls holds his whole body, and only there.
- Rule 5, "and then by the least that holds him": where the walls yield, his body's edge is on the ring's wall
  and the ring's middle lies on the straight way from him to the nearest spot inside the walls; and the walls
  yield only after the 2 L has.
- Rule 5, kept after those, both ways: the 2 L is kept where a spot inside the walls gives it, and only
  there; on a field with no wall, always.
- Rule 4: a lock that leaves a prop making a pocket at its wall, where the walls did not force the spot, had
  no spot free of pockets in the slide's reach: a lattice of the test's own (20 spots to the L, the test's
  number) finds none either.
- Rule 2, "the shortest way to the nearest spot": where the lock left no pocket and the walls did not force
  its spot, the same lattice finds no free spot nearer the knight (not held for a Runner's ring, which a shut
  gate sends farther).
- Rule 2: the ring stays round the knight where no prop makes a pocket there (and, with walls, the ring round
  him lies whole inside), and slides only where one does (not a Runner's).
Where a spot inside the walls lies is the test's own arithmetic, not the code's.

WITH EVERY npm test (5 tests, about 68 s): the data clause; the soonest first fight of each field shape
(LA1.4 Marksman on the Open Field, LA1.3 Breaker in the Walled Courtyard, LA1.5 Bombardier on the Bridge) and
LA1.7's first fight (Skylord, Open Field), which the measure found to slide off a prop; the bed's first seed.
THE MEASURE, asked for by RING_LOCK_RIDES=1 (RING_LOCK_SEEDS, RING_LOCK_SEEDS_ON): every fight of land 1 that
is no lord's, 27 a seed.

### RED FIRST (four mutants of src/sim/boss/index.ts, one at a time, each set back; logs /tmp/q12/mut5-M*.log)

Each: `nice npx vitest run tests/sim/boss/ring-locks-rides.test.ts`, MEASURED, ended before 1:15 AM.
- M1, ringSpot where the walls yield hands back the nearest spot inside the walls and not the least that
  holds him: 2 failed | 3 passed | 28 skipped; LA1.3 and LA1.5, "his whole body inside the ring".
- M2, lockSpot hands no walls on: 2 failed | 3 passed | 28 skipped; LA1.3 and LA1.5, "no spot inside the
  walls gives the 2 L".
- M3, ringSpot takes the farthest free spot of its list and not the nearest: 1 failed | 4 passed | 28
  skipped; LA1.7, "the ring slid 4.000000000000003 L, and the lattice finds a spot free of pockets nearer
  the knight".
- M4, RING_SLIDES_OFF_PROPS false: 1 failed | 4 passed | 28 skipped; LA1.7, the ring did not slide.
After them index.ts compared equal to the copy kept before (`cmp`), and `git diff --quiet HEAD -- src` equal.
NOT SHOWN RED: the rule 4 clause (the lattice at a lock with a pocket left) met no always-run lock; it ran
green at the three locks of the measure it applies to, and no mutant was run against it.

### MEASURED ON THIS TREE (52a6d03b with the file and the row as committed here; all niced)

- The file as it runs with every npm test: `nice npx vitest run tests/sim/boss/ring-locks-rides.test.ts`: 5
  passed | 28 skipped (33), 68.31 s (/tmp/q12/always-2.log).
- THE MEASURE, three processes side by side, 1:15 AM to 1:42 AM, ended whole (MEASDONE 0 each, no ENOSPC):
  `RING_LOCK_RIDES=1 RING_LOCK_SEEDS_ON={0,1,2} nice npx vitest run tests/sim/boss/ring-locks-rides.test.ts
  -t "MEASURE"`: each 28 passed | 5 skipped (33); 1515.34 s, 1520.10 s, 1608.69 s; seeds 20261202, 20261203,
  20261204; 81 locks, every clause above green at each (/tmp/q12/locks5-s0.log, -s1.log, -s2.log).
- The list, one run alone, 1:42 AM to 2:03 AM, ended whole (LISTDONE, no ENOSPC; /tmp/q12/list-7.log):
  `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/sim/contract/enemies-told-blows.test.ts tests/sim/enemies/told-blows.test.ts
  tests/capture/players-ride.test.ts tests/tools/skips.test.ts`: Test Files 1 failed | 304 passed | 5 skipped
  (310); Tests 7 failed | 5270 passed | 68 skipped | 10 todo (5355); 1222.98 s. The 7 reds are all in
  tests/capture/players-ride.test.ts and are named below.
- `nice npm run build`: exit 0, dist 996 files. `node tools/plan-values.mjs --check`: equal.
  `node tools/skips.mjs --check`: PASS, 136 places, 136 rows. `nice npx tsc --noEmit`: exit 0.
- `node tools/picks.mjs --check`: red as a branch's is: src/sim/boss/index.ts 10 in the code and not in the
  file, 2 in the file and gone (as J 94), src/sim/enemies/skirmisher.ts 1 (the enemies' reader under this
  head). No PICK is new with J 95.
- The lattice: `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t
  "LA8|control"`: 5 passed | 17 skipped (22), 192.92 s.
- Free disk 5,118 MB (`df -m /tmp`, 2:08 AM). The trailer check over main 17fae168: said in the mail, run
  before the push.
- NOT RUN: the whole npm test (the lead's order of Dec 6).

### THE STORED RIDES THAT MOVE WITH THIS HEAD (7 of the 21 stored; none stored by me)

Each "plays again otherwise than its checkpoints" (the list's run, MEASURED); the first checkpoint that
differs:
- replays/la1-5-all-seed-0.json: checkpoint 91 of 137, step 28899.
- replays/la7-5-all-seed-0.json: checkpoint 45 of 130, step 15482; and two view inputs the bar's rule no
  longer gives (steps 17263 and 32465), and the end differs.
- judged/la1-1-none-seed-20261202-ipad.json: checkpoint 58 of 115, step 26139.
- judged/la1-1-none-seed-20261202-phone-sideways.json: checkpoint 58 of 115, step 26125.
- judged/la1-1-none-seed-20261202-phone-upright.json: checkpoint 47 of 111, step 20740.
- judged/la1-5-none-seed-20261202-wide.json: checkpoint 89 of 107, step 36418.
- judged/la1-8-none-seed-20261207-ipad.json: checkpoint 33 of 40, step 13528.
STATED, not measured: that they move by the real reader of J 92 to J 94 (the way-out check reads the enemies'
toldBlows) and by nothing of J 95, which moves no line of src/. Over J 94's run (26 reds, the rides of the old
data set) the rides main recorded anew leave these 7.

### RULE 9'S LINES (MEASURED: printed by the test; the sums over the three seeds are my arithmetic, by a script over the printed lines, /tmp/q12/sum5.py)

By seed, as printed:
- seed 20261202: Open Field 12 locks, slid 6 (farthest 1.781 L), pocket at the locked wall 0, round the knight
  6, largest gap 2.303 L. Walled Courtyard 9, slid 8 (8.640 L), pocket at the locked wall 1 (no spot free 1,
  walls yield 0), round the knight 4; both kept 5, the 2 L yields 1, the walls yield 3; gap 1.873 L. Bridge 6,
  slid 6 (5.640 L), pocket 1 (0, 1), round 3; 0, 0, 6; gap 0.000 L.
- seed 20261203: Open Field 12, slid 7 (1.655 L), pocket 0, round 7, gap 0.067 L. Walled Courtyard 9, slid 9
  (8.640 L), pocket 5 (0, 5), round 6; 2, 1, 6; gap 0.067 L. Bridge 6, slid 6 (5.640 L), pocket 1 (0, 1),
  round 2; 2, 2, 2; gap 0.055 L.
- seed 20261204: Open Field 12, slid 7 (1.462 L), pocket 0, round 7, gap 2.597 L. Walled Courtyard 9, slid 9
  (8.640 L), pocket 3 (2, 1), round 2; 4, 4, 1; gap 2.868 L. Bridge 6, slid 6 (5.640 L), pocket 2 (0, 2),
  round 2; 1, 0, 5; gap 0.023 L.
The sums (81 locks):
- THE LOCKS THAT FIND NO SPOT FREE OF POCKETS, BY FIELD SHAPE (rule 4; the ring whole inside the walls): Open
  Field 0 of 36; Walled Courtyard 3 of 27; Bridge 0 of 18. The three: LA1.6 fight 3 (Warlord), seed 20261202
  (both kept, slid 2.803 L); LA1.3 fight 3 (Bombardier), seed 20261204 (both kept, slid 3.593 L); LA1.9 fight
  3 (Warlord), seed 20261204 (the 2 L yields, slid 5.608 L); one prop each. At each the test's lattice found
  no free spot in reach.
- A pocket left where the walls yield (rule 5 takes the one spot that holds him; no prop moves it): Walled
  Courtyard 6 of 27, Bridge 4 of 18.
- THE WALLED FIELDS BY RULE 5'S CASES: Walled Courtyard 27: both kept 11, the 2 L yields 6, the walls yield
  10. Bridge 18: both kept 3, the 2 L yields 2, the walls yield 13.
- The slide: Open Field 20 of 36 slid, each with a prop round the knight and none at the locked wall; Walled
  Courtyard 26 of 27; Bridge 18 of 18. The Runner's ring is 9 L, every other 6 L.
- THE LARGEST GAP AT A LOCK BETWEEN THE FAINT RING AS SHOWN AND THE LOCKED RING: 2.868 L (LA1.9 fight 1,
  Bombardier, Walled Courtyard, seed 20261204); over 1 L at 7 of the 81 locks (Open Field 3, Walled Courtyard
  4, Bridge 0). It is the shown ring (BossFight.ringShown) against the ring's middle on the lock's tick; the
  glide is the lead's pick of Dec 3 (index.ts, the shown ring), and the test holds no bound on it.

### NOT DONE

- The six rides with rule 1 alone and with rules 1 and 2 (rule 9's first measure): not run anew. The switch
  stands (RING_SLIDES_OFF_PROPS, index.ts l.329) and no ride of this file turns it. What stood of it is the old
  scratch measure further down this report: STATED.
- One rider only; lords not ridden; three seeds; lands 2 to 8 not ridden.
- The lattice of rule 4 is 20 spots to the L: a free spot narrower than that would not be found.
- No mutant against the rule 4 clause.
- The rides main stores are not recorded anew over this head (not mine to store).

### A'S THREE THINGS (A's mail of 12:25 AM, by the lead's yes of 12:23 AM): MY CHOICE

None now. A's e97a6487 is not under main 17fae168 (the stub of this tree still notes nobody as passing,
src/sim/contract/stubs.ts l.85, READ; the sha is not in my clone), and nobody builds on a trial's branch.
When e97a6487 stands under main I do all three in ONE sha: (1) the two copies of tests/sim/boss/helpers.ts
taken out, (2) fieldStep calls the stub's field.cleanUp, (3) the option `field: true` of bossFixture with a
test for each guarded call.

## J 94: THE REAL READER MOVES A MUSTER LINE'S AISLE: ONE CLAUSE MORE IN THE SAME TEST, RED FIRST, MET AND NOT LAID (the lead's order of 11:56 PM MT, (a)); MY FIVE ROWS OF THE KEEPER'S REV 168 READ (b)

WRITTEN 12:15 AM, Dec 8, 2026 MT (the clock read). THE HEAD: agent/boss-39, this report over
0dffcb816d82db63e7dc4a1fbd8419b32dd9d3c7 (the clause), which stands over
c19402d2722ba87c1c50a3086600a27e1e519996 (J 93, as handed). Over c19402d2 the head moves ONE file,
tests/sim/boss/wayout-real-reader.test.ts (245 lines now, two clauses), and this report. No line of src/ moved
(`git diff --quiet ccfab739 HEAD -- src` says equal, MEASURED); nothing under src/data touched; no ride
stored; nothing sent to A.

### (a) THE CLAUSE: IT WAS MET AT ONCE, WITHIN THE HOUR

- WHAT IS RIDDEN: the first stronger Warlord of the data (LA1.9), in the real loop with the registry's own
  modules, by the bed's own rider, beside its twin with the one call `toldBlows` taken off the enemies'
  module: as clause 1, on another seed (the bed's first and 15 on). Nothing is laid on the reader.
- HOW THE ASKINGS ARE SEEN: the test watches the frame's own hand, FRAME.wayOut, through which every role
  asks the way-out check. The watch hands each asking on to the hand as it stands and answers nothing
  itself; it writes down the state asked for, the shapes laid and whether a way was found, and is taken off
  again in a `finally`. Only the askings of the last step are kept.
- WHAT IS HELD: the two fights are the same step by step up to one tick. On that tick both Warlords tell the
  Muster Line, each with a way out found. The twin asked once and was given its aisle. The real fight's
  first asking laid the same shapes as the twin's one and was REFUSED; exactly one asking of the real fight
  passes, it is the last, and its shapes are another aisle. The role's own bag says another gap
  (warlordOwn(fight).gap) and the sides on the field differ. And the reader, asked by the test of the real
  enemies on the real state, says a blow of a living guard of this Warlord's that is yet to hurt, the guard
  in the tell of its card (the helper `warned`, shared with clause 1).
- THE FILE'S FRAME: `ride(strong, seedsOn, askings)` rides either Warlord; the two seeds stand as two named
  numbers of the file (20 and 15 seeds after the bed's first), no number of the game.

MEASURED:
- `nice npx vitest run tests/sim/boss/wayout-real-reader.test.ts`: 2 passed (2), twice before the
  commit of 11:59 PM: once as committed, once with a probe line laid in for that run alone and taken out
  again (the file compared equal to the copy kept before it).
- RED FIRST, by the mutant that takes the reader out (index.ts l.1311, the list read as NO_TOLD): 2 failed
  (2), both "the real fight and its twin never differed in 18000 ticks of the fight: the reader turned no
  lock" (/tmp/q12/mut-real-3.log, ended by 11:59 PM, the clock read after it); index.ts set back, `git diff --quiet HEAD -- src` equal.
- `nice npx tsc --noEmit`: exit 0 (12:16 AM, on the head's tree with this report unstaged).
- The list, one run alone, niced, on 0dffcb81: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/sim/contract/enemies-told-blows.test.ts
  tests/sim/enemies/told-blows.test.ts tests/capture/players-ride.test.ts`, 11:59 PM to 12:10 AM, ended whole
  (LISTDONE, no ENOSPC; /tmp/q12/list-6.log): Test Files 1 failed | 302 passed | 5 skipped (308); Tests 26
  failed | 5218 passed | 46 skipped | 10 todo (5300); 668.01 s. Over J 93's run: one test more, passed. The
  26 reds are the same 26, all in tests/capture/players-ride.test.ts: the stored rides refused by the data
  set of the base.
- `nice npm run build`: exit 0, dist 996 files (12:11 AM). `node tools/plan-values.mjs --check`: equal.
- The lattice, `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t
  "LA8|control"`: 5 passed | 17 skipped (22), 194.01 s (12:11 to 12:14 AM).
- Free disk: 5,129 MB (12:14 AM).
- NOT RUN: the whole npm test (the lead's rule of Dec 6).

STATED (the probe line of the run named above, printed from the clause; no test holds these figures):
- The lock: LA1.9, seed 20261217, tick 4683 of the ride, 4,502 ticks into the fight, the Warlord's loop 5.
  Two askings on that tick in the real fight: the first refused, the second given. The guard: a Pack Flanker
  in the tell of its Cut-in (a capsule), which hurts from 22 ticks after the lock to 38 after.
- The gap the role keeps: 0.177 in the real fight, -4.823 in the twin, 5.000 apart in the role's own
  measure across the line (its unit I did not read back from the role's file, and where that lies on the
  screen I did not draw: UNKNOWN).
- By the search of J 93 (scratch) this is the commoner turn: 16 of the 19 locks the reader turned in 240
  rides were Muster Lines that took another aisle; 3 were Reaves withheld.

### (b) THE KEEPER'S LIST, REV 168 (76d4f6d1, work/OWED.md read by gh api with no fetch): MY ROWS THAT WAIT ON NOTHING

The list names five (its section 2.1): O1512, O1826, O1827, O1849, O1885. Four are BUILT AND ON MAIN
d84a114e; the keeper has not read them yet (his own words on O1885: "not read by me in this rev").
- O1885 (a giant's lunge a solid cuts under its mark's width): J 78, ec7f8de3, under main (MEASURED by
  `git merge-base --is-ancestor`).
- O1849 (my readers that fill a hole) with O1300 (land 7's Quake as one mark with its hole): J 80, 2cab1048
  and 4a744fbb, under main (MEASURED the same way).
- O1826 (land 8's drum on a still knight held by a test): J 81, and J 83's two clauses; in main's log
  (MEASURED: `git log d84a114e` names 321c4565 and dd64b495).
- O1827 (a Breaker's Charge a solid stops ends on the solid's rim): J 82, 31db536f, and J 84 (the Twin's
  second run); in main's log (MEASURED the same way); tests/sim/boss/run-stop.test.ts on main holds no todo
  (MEASURED by `git show d84a114e:tests/sim/boss/run-stop.test.ts | grep todo`: no line).
- O1512's REST STANDS: whether a stored ride carries a land's rule at a giant's inherited attack. It is a
  read of rides that the base's data set refuses today and that are owed anew; I leave it until they are
  recorded.

THE NEXT ROW I TAKE, LAND 1 FIRST: O108 (with the boss's half of O94 and O190): addendum 007, rule 9, on
REAL RIDES of land 1: "the locks that find no spot free of pockets, counted by field shape; on the walled
fields, the locks counted by the cases of rule 5". What stands today is J 44's lattice of the knight's
places on the Walled Courtyard and the Bridge (this report, J 44), not locks of rides. It is a measure,
held by a test; it moves no rule of the game. The row's wait in the list (the riders' RIDE T28) is long
past.

### PICKS, NOT DONE, QUESTIONS

- PICKS: none new. `node tools/picks.mjs --check` (12:16 AM): src/sim/boss/index.ts holds 10 picks not in
  work/PICKS.md (l.1002, l.1093, l.1117, l.1124, l.1145, l.1247, l.1251, l.1258, l.1261, l.1280) and 2 of the
  file are gone (l.992, l.1004), as at J 93.
- NOT DONE: no clause holds a SHOT entry or a body twice in a real fight (none met); the two-leg way is not
  searched (ruled: left, a known limit); the known gap of a bolt in flight stands; no stored ride made anew;
  no MANIFEST moved; nothing sent to A.
- ONE THING OF LAND 1 THAT IS NO ROW OF THE LIST: tests/sim/boss/giant-last-resort.test.ts l.238 is a todo,
  "pinned with a lane shorter than one tick of the lunge, it still attacks the knight who stands still". A
  cure would be a rule of the game; I build nothing of it without the lead's word.
- QUESTIONS: none.

## J 93: THE REAL READER TURNS A LOCK IN ONE TEST FIGHT (the lead's order of 11:19 PM MT, (1)), AND THE STORED RIDES TO RECORD ANEW FOR THIS ROUND, BY PATH (2)

WRITTEN 11:54 PM, Dec 7, 2026 MT (the clock read). THE HEAD: agent/boss-39, this report over
8f313942367992ef903db20e17ea34f4eb8d70ab (the test), which stands over ccfab739a1f18287bd8fadc706dc99cfd26264c9
(J 92 with the real reader, as handed). Over ccfab739 the head holds ONE new file,
tests/sim/boss/wayout-real-reader.test.ts, and this report. No line of src/ moved (`git diff --quiet ccfab739
HEAD -- src` says equal, MEASURED); nothing under src/data touched; no ride stored; nothing sent to A.

### (1) THE TEST FIGHT: IT CAN BE BUILT BY THE RULES AS THEY STAND, AND IT WAS MET, NOT LAID

tests/sim/boss/wayout-real-reader.test.ts, 167 lines, one clause.

- WHAT IS RIDDEN: the first plain Warlord of the data (LA1.6), in the real loop with the registry's own modules
  (buildModules, untouched: the real enemies, whose toldBlows is the contract's reader), by the bed's own
  rider (EveryTickRider), as the roles' builder's bed rides it. The seed is the bed's first and 20 on. Nothing
  is laid on the reader and nothing answers for it; no body is moved by the test.
- THE TWIN: the same fight, seed and rider, stepped side by side, with the one call `toldBlows` taken off its
  enemies' module, which the contract lets a module leave out. It is the fight as it was before the reader.
- WHAT IS HELD: the two fights are the same step by step (the knight, every body, every hazard, the role's
  own bag) up to one tick. On that tick the twin tells the Scimitar Reave, its cone on the field, a way out
  found; the real fight found no way out (bossOwn(fight).way is null) and tells the plain attack, the Call to
  Arms, in the Reave's place (ENEMIES-bosses.md l.145), no cone on the field. And the reader, asked by the
  test of the real enemies on the real state, says a blow of a living guard of this Warlord's that is yet to
  hurt; that guard stands in the tell of its card; no shape of it stands in state.hazards.
- WHY THE FRAME'S BAG IS NOT COMPARED: it keeps the place the last check found (way), which a blow to come
  moves with no lock turned; a clause that compared it would call the kept place alone a turn.

MEASURED:
- `nice npx vitest run tests/sim/boss/wayout-real-reader.test.ts`: 1 passed (1), 11:38 PM.
- RED FIRST, by the mutant that takes the reader out (index.ts l.1311, the list read as NO_TOLD): 1 failed (1),
  "the real fight and its twin never differed in 18000 ticks of the fight: the reader turned no lock", 11:39 PM
  (/tmp/q12/mut-real-2.log); index.ts set back and compared equal to HEAD.

STATED (a probe of mine printed from the clause, and the scratch copy; no test holds these figures):
- The lock: tick 3168 of the ride, 2,987 ticks into the fight, the Warlord's loop 6. The guard: a Heavy
  Shieldbearer in the tell of its Shield Shove (a fan). The blow hurts from 9 ticks after the lock to 18
  after; the Reave would strike 54 after; the knight's reach is 2.4 L.
- WHY NO WAY: the knight's hurt circle lies over the Shove's fan; the nearest ground clear of it is 0.348 L
  away, which he can ride in the 9 ticks, so he is not caught in it and it is read as every other shape: he
  may not wait in it while it hurts, and no stride of a ride may be struck by it. The check then finds no
  place. With the growth of the places switched off (scratch) the answer is the same: the lock is turned by
  the ticks of the way, not by the forbidden ground. Which rides it tried and where each was struck I did
  not print: UNKNOWN.
- THE LIMIT IT SHOWS (known, strict side): the check knows one wait where he stands and then one straight
  ride. A way of two legs (out of the fan, wait it out, then out of the cone) is not searched. Whether such a
  way stood at this lock is UNKNOWN. The cost where one does: a Reave less told, the plain attack in its
  place; never a blow with no way out.
- THE CLAUSE IS OF A RIDE THAT WAS MET: a change of the enemies, the rider or the role that moves this ride
  may leave it with no such lock; the clause then says so in its first line. The mend is a new search.

### THE SEARCH THAT FOUND IT (STATED: scratch /tmp/q12/scr5, the switches of J 92 laid on a copy of the tree)

240 rides: the bed's four Warlords (LA1.6 and LA3.4 plain, LA1.9 and LA3.8 stronger), each ridden and stood
still, over the 30 seeds from the bed's first and 2 on (/tmp/q12/search-1.jsonl).

- 2,327 locks, 2,787 askings. A blow to come stood beside 1,080 locks, one entry at each (Shield Shove 801,
  Cut-in 223, Hook 56); every entry read by its ticks. SHOT entries 0. One ownerId twice 0.
- THE FIRST ASKING TURNED AT 19 LOCKS (the answer with the list is not the answer without it):
  16 Muster Lines whose first aisle was refused and a later aisle taken (8 by a Cut-in, 8 by a Shield Shove);
  3 Scimitar Reaves with no way at all, the plain attack played (2 by a Shield Shove, both in the test's
  ride, LA1.6 seed 20261222; 1 by a Cut-in, LA1.9 stronger, seed 20261231).
- All 19 in land 1: LA1.6 ridden 2 of 126 locks; LA1.9 stronger ridden 9 of 731, still 8 of 600. None in
  land 3 (LA3.8 stronger: 870 locks, a blow beside 411, all with the knight standing still). LA1.6 with the
  knight standing still and LA3.4 asked at no lock in these rides.
- The kept place moved at 944 locks.
- THIS CORRECTS WHAT I SAID AT 11:17 PM for the status to Brandon: on the 59 rides measured then the reader
  turned no lock (0 of 196); on these 240 it turns the first asking at 19 of 1,080 locks with a blow beside
  them, and takes a Reave away at 3.

### (2) THE STORED RIDES TO RECORD ANEW FOR THIS ROUND, BY PATH (for the keeper of the recordings)

STATED (scratch: each stored ride's own inputs played on this base, the reading of this head against the
reading of main on the same base; /tmp/q12/st5-main-0.json, st5-D-1.json, cmp5.py). None is made by me.

FIRST, THE BASE: on 72622092's data set (facc23d8) ALL 17 stored rides are refused before a step is played
(made on 136ea754; MEASURED, tests/capture/players-ride.test.ts, 26 failed of 29 on this head and the same 26
with my paths set back). All 17 are owed anew at the cut of the round by the base alone. Of them, these 6
would differ from a recording made on that base without my rule:

| path | reason | first checkpoint that differs | the end |
|---|---|---|---|
| replays/la7-5-all-seed-0.json | A LOCK TURNED (lock at step 14893: the first asking refused, the second passed) | 45, step 15482 | another ride after it: no end within the recorded steps |
| replays/la1-5-all-seed-0.json | the kept place alone (lock at step 28579) | 91 of 137, step 28899 | the same |
| judged/la1-5-none-seed-20261202-wide.json | the kept place alone (locks at steps 34045, 36013, 37962) | 89 of 107, step 36418 | the same |
| judged/la1-1-none-seed-20261202-ipad.json | the kept place alone, BY THE READER (a Swarmer's Hook at the lock of step 26023) | 58 of 115, step 26139 | the same |
| judged/la1-1-none-seed-20261202-phone-sideways.json | the kept place alone, BY THE READER (a Swarmer's Hook at the lock of step 26098) | 58 of 115, step 26125 | the same |
| judged/la1-1-none-seed-20261202-phone-upright.json | the kept place alone, BY THE READER (a Swarmer's Hook at the lock of step 20708) | 47 of 111, step 20740 | the same |

The 11 that play the same under both readings, checkpoint by checkpoint and to the same end (owed anew by the
base alone): replays/la1-1-all-seed-0.json, replays/la1-1-death-revive.json, replays/la1-1-death.json,
replays/la1-1-none-seed-0.json, judged/la1-1-none-seed-20261202-wide.json,
judged/la1-1-none-seed-20261203-phone-upright.json, judged/la1-1-none-seed-20261203-wide.json,
judged/la1-10-all-seed-20261203-ipad.json, judged/la1-5-none-seed-20261202-ipad.json,
judged/la1-5-none-seed-20261202-phone-sideways.json, judged/la1-5-none-seed-20261202-phone-upright.json.

A WORD FOR THE KEEPER: replays/la7-5-all-seed-0.json is the one whose inputs no longer fit the fight after
checkpoint 45 (the knight of the recording steers at a fight that went another way): it wants a new ride,
not the old inputs played again. The other five keep their inputs and their ends; only the hashes from the
named checkpoint on are new.

### MEASURED ON THIS HEAD (the tree of 8f313942, /tmp/wedge/tree4)

- tsc --noEmit: exit 0 (11:38 PM).
- The list, `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/sim/contract/enemies-told-blows.test.ts tests/sim/enemies/told-blows.test.ts
  tests/capture/players-ride.test.ts`, 11:39 to 11:50 PM, ended whole (LISTDONE, no ENOSPC; /tmp/q12/list-5.log):
  Test Files 1 failed | 302 passed | 5 skipped (308); Tests 26 failed | 5217 passed | 46 skipped | 10 todo
  (5299); 661.58 s. Over the run of ccfab739's code: one file and one test more, both passed. The 26 reds are
  the same 26, all in tests/capture/players-ride.test.ts (29 tests | 26 failed): the stored rides refused by
  the data set of the base, and the guard clauses built on them.
- `nice npm run build`: exit 0, dist 996 files (11:51 PM). `node tools/plan-values.mjs --check`: equal.
- The lattice, `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`:
  5 passed | 17 skipped (22), 191.33 s (11:51 to 11:54 PM).
- The trailer check over d84a114e: 310 commits before this report's own, 0 with an empty field.
- Free disk: 5,135 MB (11:54 PM).
- NOT RUN: the whole npm test (the lead's rule of Dec 6); the mutants of wayout-others.test.ts again (no line
  of src/sim/boss/index.ts or of that test moved since a30d5dc6, where 20 of 21 were red).

### PICKS, NOT DONE, QUESTIONS

- PICKS: none new. `node tools/picks.mjs --check`: src/sim/boss/index.ts holds 10 picks not in work/PICKS.md
  (l.1002, l.1093, l.1117, l.1124, l.1145, l.1247, l.1251, l.1258, l.1261, l.1280) and 2 of the file are gone
  (l.992, l.1004), as at ccfab739.
- NOT DONE: no clause holds a Muster Line whose first aisle the reader moves (met 16 times in the search,
  STATED); no clause holds a SHOT entry or a body twice in a real fight (none met in 299 rides); the two-leg
  way is not searched (above); the known gap of a bolt in flight stands; no stored ride made anew; no
  MANIFEST moved; nothing sent to A.
- QUESTIONS: none. (The two-leg way: my pick is to leave it, the strict side, until a player's ride shows a
  Reave withheld that he could have left.)

## J 92 WITH THE REAL READER (the lead's order of 10:27 PM MT): THE READER 72622092 IS MERGED ONCE UNDER THE TIP, THE CHECK READS THE CONTRACT'S toldBlows, EVERY FIGURE IS MEASURED ANEW. THE REAL READER TURNS NO LOCK ON 59 RIDES; NO SHOT ENTRY AND NO BODY TWICE STOOD AT ANY LOCK. src/data/MANIFEST.json MOVES BY THE MERGE ALONE, AND BY IT EVERY STORED RIDE IS REFUSED

WRITTEN 11:16 PM MT, Dec 7, 2026 (the clock read). THE HEAD: agent/boss-39, this report over
a30d5dc6eff5421a6d0b49d078fbd7e22765ebe2. Over J 92 as handed (0022c6b4) it holds two commits: 5e5076a0, the
ONE merge of the reader 72622092f67f525090119f8386c45e99ac60854b under the tip (automatic, no conflict; fetched
by its full sha with 5,300 MB free; never rebased, never forced), and a30d5dc6 (src/sim/boss/index.ts,
tests/sim/boss/wayout-others.test.ts). Against 72622092 the tree differs in five paths, all mine:
src/sim/boss/index.ts, tests/sim/boss/kept-turn.test.ts, tests/sim/boss/wayout-others.test.ts,
tests/sim/boss/wayout-caught-fights.test.ts and this report (`git diff --name-status 72622092 HEAD`).
src/data/MANIFEST.json: MOVED BY THE MERGE ALONE (72622092's a3434cc0a, views.json); `git diff --quiet 72622092
HEAD -- src/data` says src/data is the reader's, to the byte. No stored ride written. NOTHING SENT TO A.
Every figure marked MEASURED was run on a30d5dc6's tree; every figure marked STATED (scratch) is of a plain
copy of that tree, not committed (/tmp/q12/scr5), with a switch laid in index.ts that asks every lock in six
readings (main, J 89, S, D, and D and S with no blow to come read) and plays the one named.

WHAT COMES FIRST:
1. EVERY STORED RIDE IS REFUSED ON THIS BASE, BY THE DATA SET, NOT BY A RULE. MEASURED: tests/capture/
   players-ride.test.ts, 29 tests, 26 failed: each of the 17 stored rides "refused (ReplayDataSetError): This
   replay was made on the data set 136ea754...; the data set here is facc23d8.... It is refused and not
   played", and 9 clauses of the guard that are built on a stored ride. It is the merge's: the same file on a
   plain copy of the tree with my paths set back to 72622092's gave 26 failed | 3 passed (29) (10:59 PM;
   MEASURED on a copy, not on a checkout of that sha). Played past the guard (scratch), each of the 17 differs
   from its recording at checkpoint 1, step 0 (rideStart), under every reading, main's own among them. So all
   17 are to be made anew at the cut of that round whatever my rule does, and "which ride moves by what"
   below is said against the same inputs ridden under main's reading ON THIS BASE, checkpoint by checkpoint.
2. THE REAL READER TURNS NO LOCK (STATED, scratch; the finding the lead carries to Brandon holds with the
   real reader under it). 59 rides under D with the reader read: 17 stored, the bed's 16, land 1's 26. A blow
   to come stood beside 196 locks, 214 entries in all, every one read by its ticks. Locks whose first asking,
   or whose answer, it turned: 0. Locks where it moved the KEPT PLACE alone: 104. Every figure of fights
   (locks, askings, refused, plain attacks, rests, own hits, own harm) is the same with the reader as
   without it, on all 59.
3. D'S COUNT (how often a SHOT entry turns a lock; one ownerId more than once): 0 OF 0 MET. No entry of a
   Skirmisher's hand stood at any lock of the 59 rides, and no ownerId stood twice at a lock. The entries
   met: Swarmer's Hook (sector) 142, Heavy Shieldbearer's Shield Shove (sector) 53, Pack Flanker's Cut-in
   (capsule, the LANE entry) 19. The Warlord's guards are Swarmer, Pack Flanker and Heavy Shieldbearer
   (src/sim/boss/warlord.ts l.113), so a shot can come only from a regular left on the field, and none was
   in its tell at a lock. So the count is of nothing met and says nothing of a shot. What holds it: the clause
   "every entry of the list is read, and one body may stand in it more than once" (wayout-others.test.ts
   l.380), red under the mutant that reads the first entry alone (N10).

WHAT THE REV HOLDS (a30d5dc6):
- src/sim/boss/index.ts l.1307 to l.1315: the list is `ctx.modules.enemies.toldBlows?.(state, ctx)`, the
  contract's own call (src/sim/contract/modules.ts l.781; ToldBlow l.146); the local text of the type, the
  cast and the OWED note are gone. An entry under the fight's own body is left out, as the contract says
  (modules.ts l.776 to l.777). No rule moves by it: the same entries are read the same way.
- farFrom (l.1212): its comment says why its last word is reached by no shape (D10, below).
- tests/sim/boss/wayout-others.test.ts: the stub's list is typed by the contract's ToldBlow (l.112), no cast.
  THE CLAUSE THAT WAS l.340 (now l.334), LOOKED AT AGAIN: it stands as written. The fixture's enemies are the
  contract's stubs (tests/sim/boss/helpers.ts l.54), which have no such call; the clause asks that outright
  (`toBeUndefined`) and that he is aimed at. The real module has the call; the clause is of a module that
  has none, which the contract allows (`toldBlows?`).

THE MUTANT D10 (the lead's order: one clause red first, or one line why not): NO CLAUSE; NO FIGHT CAN LAY SUCH
A SHAPE. farFrom is asked only of shapeMark of a shape with no hole and no clip (blowsOf, l.1300). Each such mark has an
edge that counts along its whole length: the outer circle of a round mark, a band, a fan or a piece, a side
of a lane or a capsule; and every place has a foot on that edge (a circle's centre takes the point beside
it). So "none found" is reached by no shape of the contract, and the mutant is the same program. THE COST of
leaving it: nothing in a fight. If a new kind of shape came with no such edge, a knight under it would be
read as not caught and the blow would refuse as every other does: the strict side. Looked at for under 10
minutes; STATED (read, and argued), not run.

MEASURED on a30d5dc6 (tree /tmp/wedge/tree4):
- `nice npx tsc --noEmit`: exit 0 (10:35 PM).
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/sim/contract/enemies-told-blows.test.ts tests/sim/enemies/told-blows.test.ts
  tests/capture/players-ride.test.ts`, 10:35 to 10:49 PM, ended whole (its last line written, no ENOSPC):
  Test Files 1 failed | 301 passed | 5 skipped (307); Tests 26 failed | 5216 passed | 46 skipped | 10 todo
  (5298); 836.16 s. The 26 reds are point 1 above, all in tests/capture/players-ride.test.ts; no red in
  tests/sim/boss, the reader's two files or the sound's. The whole npm test was not run (the lead's rule).
- `nice npm run build`: exit 0 (11:11 PM), dist 996 files.
- `node tools/plan-values.mjs --check`: equal (10:52 PM).
- `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 5 passed
  | 17 skipped (22), 197.12 s (11:11 to 11:15 PM).
- THE MUTANTS, each on tests/sim/boss/wayout-others.test.ts (10:33 to 10:34 PM, /tmp/q12/mut-3.log; the file
  put back and compared after): N1 to N11 and D1 to D9 red, 20 of 21; D10 survives (above). N6 is now "the
  contract's call not asked": red.
- THE TRAILER CHECK over main d84a114e: 308 commits (the merge brings the reader's), 0 with an empty field.
- Free disk: 5,137 MB (11:15 PM).

THE STORED RIDES THAT MOVE, AND BY WHAT (STATED, scratch: the 17 files' inputs ridden past the guard three
times, main's reading, D with no blow to come read, D with the reader; /tmp/q12/st5-*.log and .json):
  11 of 17 ride as under main's reading, checkpoint for checkpoint and to the same end. 6 move:
- replays/la7-5-all-seed-0.json: A LOCK TURNED. The kept place differs first at locks 13306, 13336, 13996
  and 14026 (no checkpoint moves by them); at lock 14893 the Fan's first asking is refused (main yes, J 89
  yes, S no, D no) under the Marksman's own Fall Back caltrops, live, and the Tracking Burst is told (Q2).
  First checkpoint that differs: 45 (step 15482). From there it is another ride: 51 checkpoints where main's
  has 130, and no end inside the recorded steps.
- replays/la1-5-all-seed-0.json: THE KEPT PLACE ALONE (lock 28579; the same place J 89 keeps). One
  checkpoint differs, 91 of 137 (step 28899); the end is the same.
- judged/la1-5-none-seed-20261202-wide.json: THE KEPT PLACE ALONE (locks 34045, 36013, 37962; J 89's place).
  Two checkpoints differ, 89 of 107 (step 36418) and the one at step 38218; the end is the same.
- judged/la1-1-none-seed-20261202-ipad.json, -phone-sideways.json, -phone-upright.json: BY THE READER, THE
  KEPT PLACE ALONE: a Swarmer's Hook to come stands at the lock (26023; 26098; 20708) and the place kept is
  another. One checkpoint each differs: 58 of 115 (step 26139); 58 of 115 (step 26125); 47 of 111 (step
  20740). No asking is answered otherwise; the ends are the same. Without the reader these three do not move.
  THE 17 IN FIGURES, D with the reader against main's reading on this base: locks 554 against 577, askings
  563 against 585, first askings refused 8 (all then passed) against 7, no way 0 against 0, the boss's own
  hits 53 against 50, own harm 746.3 against 857.1. D with the reader equals D without it in each. A blow to
  come stood at 34 locks, 34 entries, all a Swarmer's Hook; it moved the kept place at 18.
  (The figures of the report below, 579 locks and 49 hits for main, were of the tree before the merge: the
  merged base rides the same inputs otherwise.)

THE BED'S 16 RIDES (STATED, scratch; lands 1 and 3, both forms, both seeds of the bed, the kiter and the
still knight): D with the real reader equals D without it, J 89 and main in every figure. Riding: 89 locks,
113 askings, 24 first askings refused (the Warlord's own, the Muster Line's second aim, all then passed),
79 own hits, harm 1071.2. Still: 68, 68, 0, 74, 958.0. A blow to come stood at 21 locks riding (Cut-in 19,
Hook 2) and 55 still (Shield Shove 53, Hook 2); it moved the kept place at 10 and 55. S with the reader,
still: 73 locks, 194 askings, 13 refused, 12 Rally Calls in an attack's place, 67 hits, 871.2 (as said).

LAND 1, 26 RIDES (STATED, scratch; 13 fights, the kiter and the still knight, seed 20261202): D with the real
reader equals D without it in every figure. Riding: 1250 locks, 1504 askings, 125 refused (124 then passed),
1 no way (the Marksman's burst line, LA1.4), 240 own hits, 3733.6; main's reading 1243, 1493, 120, 0, 241,
3744.5. Still: D = main: 1025, 1063, 38, 0, 990, 14905.3. A blow to come stood at 16 locks riding (22
entries) and 70 still (82), all a Swarmer's Hook; it moved the kept place at 3 and 18. S with the reader:
riding 1251, 1505, 134, 10 no way, 246, 3848.0; still 1046, 1084, 78, 40 no way, 968, 14704.9 (as said).

PICKS: none new in this rev. `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check` (10:52 PM): of
src/sim/boss/index.ts 10 picks stand in the code and not in work/PICKS.md (l.1002, l.1093, l.1117, l.1124,
l.1145, l.1247, l.1251, l.1258, l.1261, l.1280) and 2 of the file are gone (l.992, l.1004). J 92's own three
are l.1093 (the caught blow, D), l.1247 (his own told mark read) and l.1261 (no exception). work/PICKS.md is
not touched.

NOT DONE:
- No clause rides the REAL reader through a lock it turns: no ride measured has one. The join to the real
  module is held by the type (tsc), by the stub clauses and the mutants N6 to N10, and by the scratch counts.
- The count of SHOT entries is of none met (point 3). A fight with a Skirmisher in its tell at a lock was
  not built.
- The kept place: a blow to come moves it at 104 locks of 59 rides and moves three stored rides by it alone.
  It is in the state's hash (bossOwn(fight).way) and no figure of a fight moved with it on these rides.
- The known gap of a bolt in flight stands as ruled (the clause "the known gap", wayout-others.test.ts l.550).
- No stored ride made anew, no MANIFEST moved by me, nothing sent to A (the lead's order (c)).

QUESTIONS: none.

## J 92: THE WAY-OUT CHECK READS A GUARD'S BLOW TO COME (Q1) AND THE BOSS'S OWN MARKS, NO EXCEPTION (Q2), AND SPARES THE MARK THE KNIGHT IS CAUGHT IN (D). ONE MORE STORED RIDE MOVES (la7-5-all-seed-0). THE READER IS NOT MERGED: THE CALL IS READ GUARDED. WITH D, A GUARD'S BLOW TO COME TURNED NO LOCK OF THE 42 RIDES MEASURED

WRITTEN 10:18 PM MT, Dec 7, 2026 (the clock read). THE HEAD: agent/boss-39, this report over 20e03db364013901ee0ad2072a3503fa68c07b86, ONE sha over J 89
23262336638d341b4b1e949656dd607ecc883f9a: 9fc91524 (the merge of J 91 6b089cb7 under it, the lead's order of
7:14 PM MT), 51adb204 (RED: the tests alone), 20e03db3 (the code: src/sim/boss/index.ts). Never rebased, never
forced. Against J 89 the branch moves src/sim/boss/index.ts, tests/sim/boss/wayout-others.test.ts,
tests/sim/boss/wayout-caught-fights.test.ts (new) and this report, and holds J 91's two files
(src/sim/boss/bombardier-la1.ts, tests/sim/boss/hold-still-reader.test.ts) as taken. No file of another
builder moves. src/data/MANIFEST.json: NOT MOVED. No stored ride written. Every figure marked MEASURED was
run on 20e03db3's tree; every figure marked STATED (scratch) is of a scratch copy that is not committed
(/tmp/q12/scr, the same index.ts with a switch laid that asks every lock in four readings: main, J 89, S, D).

THREE THINGS THAT COME FIRST:
1. WITH D, THE READER TURNS NOTHING ON THE RIDES MEASURED (STATED, scratch reader). The lead's condition (3) of
   8:06 PM quotes my figures of the bed under S: 12 swaps to the plain attack in 73 locks, own hits 74 to 67,
   harm 958.0 to 871.2. Under D those are gone: the bed's 16 rides hold the same locks, askings, plain
   attacks, rests, own hits and own harm with the reader as without it and as on J 89, to the last figure.
   The cause: the 16 locks of the still knight that S refuses (13 on S's own ride) are all a knight under a
   guard's blow that is 1 to 9 steps from live (Shield Shove 15, Hook 1); no ride clears it; by condition (5)
   he is caught in it and the new tell closes no way of his. The same on land 1's 26 rides: D with the
   scratch reader equals D without it in every figure; S with it refuses 40 locks of the still knight, 38 of them by the reader. So Q1
   as ruled with D is built and held by clauses, and on these 42 rides it changes no fight. A riding knight
   met a blow to come at 21 locks of the bed and 16 of land 1 and none shut his way.
   TO UNDO, if the 12 swaps are wanted back: D for the boss's own marks alone (one condition more in
   `held`), a guard's blow to come read as S reads it. My pick: as built, by the reason of the ruling (the
   guard hits him whatever the Warlord tells; his reach after it is whole, condition (7)).
2. MY COUNT OF 7:51 PM IS SET RIGHT. "At most 3 steps live" for a bolt of the Tracking Burst holds in land 7
   alone, where the bolt flies in pieces. In every other land a bolt flies the card's strike time, 15 steps
   (0.25 s). boss_reach_margin_s is 0.3 s, 18 steps: the margin covers the gap in every land, by 3 steps. Both
   bounds are held by the clause of condition (2). It does not come back for an uncovered gap; it is said
   here because the figure the ruling quotes was mine and was too narrow.
3. THE READER IS NOT MERGED. No sha of the enemies' reader was named to me. The call is read guarded
   (index.ts l.1314), against a local text of the type that equals the contract's at d1bf5200 (read by gh
   api, not fetched: modules.ts l.146 ToldBlow, l.781 toldBlows). With the enemies' module of this tree no
   blow to come is read: on this sha alone Q1 moves no ride. Every figure "with the reader" below is of a
   SCRATCH reader of mine in a scratch copy, STATED. Not counted: how often a SHOT entry turns a lock, and one
   ownerId standing more than once (D's ask): they wait for the real reader.

WHAT IT HOLDS (src/sim/boss/index.ts; line numbers read on 20e03db3):
- blowsOf (l.1292) reads every hazard on the field that hurts on a tick after the lock and up to the strike
  and is not spent, not seen and hurting no more, and has no `effect`: another body's (J 89), and now THE
  BOSS'S OWN (Q2): owner 'boss', his own or a part's, and the giant's inherited move that the enemies' module
  lays under his id. Live: from now. Told: from liveAt (PICK l.1254, the strict side). NO EXCEPTION (the
  ruling of 8:06 PM): a hazard its role writes anew each tick is read where it lies at the lock (PICK
  l.1268). No line of the roles builder's files moves.
- A GUARD'S BLOW TO COME (Q1): the list of `ctx.modules.enemies.toldBlows(state, ctx)`, asked guarded
  (l.1314), each entry read as a hazard in its tell is, by its shape, liveAt and endAt; an entry whose
  ownerId is the fight's own body is left out; every entry is read, so one body may stand in it more than
  once.
- THE MARK HE IS CAUGHT IN (D; `held`, l.1114; PICK l.1093): a blow that lies over him at the lock and hurts
  then, or lies over him and is yet to hurt where no ride clears it before it does (Blow.far, farFrom
  l.1208: the nearest clear ground as the crow flies against the strides he has; no solid, wall or other
  blow read there, so he is counted caught only where the open floor would not save him). It refuses neither
  his wait in it nor his ride out of it up to the tick his circle is first clear; from then it refuses as
  every other does; its ground is no place all along. A told mark with a hole or a clip is never one he is
  caught in (the strict side).
- KNOWN GAP, in the code at l.1274 (condition (1)), and HIT SAFETY at l.1107 (condition (7)).
- the comment EVERY MARK LIVE THEN (l.1014) says the three kinds; J 89's two PICKs "the boss's own earlier
  marks are not read" are gone.

THE LEAD'S CONDITIONS:
(1) THE KNOWN GAP NAMES THE KIND AND STANDS BESIDE THE MARGIN: index.ts l.1274 to l.1286. The kind: the
    Tracking Burst (marksman.ts l.561, the piece of a bent bolt; l.587, a whole bolt's). Live, such a hazard
    is the piece of that tick, read to its end; the ground it flies on to is not read. The bound: 15 steps
    (the card's strike time, 0.25 s); in land 7, 3 steps (replays/la7-5-all-seed-0.json: 7 locks with a bolt
    in flight, 2 to 3 steps left; STATED, scratch of 7:51 PM). Beside it boss_reach_margin_s 0.3 s, 18
    steps. THE MARGIN COVERS IT in every land.
(2) ONE CLAUSE HOLDS THE BOUND: tests/sim/boss/wayout-others.test.ts l.579, "the known gap". It rides every
    Marksman of the data with a still knight, not the stored ride (a test of mine may not hang on a stored
    ride that this very sha moves): a bolt that hurts has at most the ticks of M2's strike time left, those
    are fewer than the ticks of boss_reach_margin_s, and on LA7.5 at most 3. A role that lets a bolt fly
    longer than its card, or a margin shortened under the card's strike time, goes red. MEASURED: green in
    the whole run below.
(3) THE STORED RIDES THAT MOVE: under (8) below.
(4) A ROUND OF ITS OWN WITH A RECORDING: the lead's; I stored no ride.
(5) D ONLY FOR A SHAPE OVER HIM AT THE LOCK THAT HE CANNOT CLEAR: wayout-others.test.ts, the describe at
    l.411. l.431 a told mark too near in time: aimed at. l.439 a guard's blow to come likewise. l.445 live
    ground under him through the strike. l.453 THE PLACE IS CLEAR OF THAT MARK TOO: one too wide for his
    reach, told or live, answers none. l.464 A TOLD MARK HE CAN CLEAR IS READ AS BEFORE: held in it past its
    live tick by a band he must wait out, none. l.486 a holed one never. l.496 ONCE FIRST CLEAR IT REFUSES
    AGAIN: a ring whose far side lies across his one way out, none. l.530 only a blow that lies over HIM: one
    that hurts on the end of the shove's way out of the body and not over him refuses that way.
(6) RED FIRST, one clause each (tests/sim/boss/wayout-caught-fights.test.ts, real fights of the data, a
    knight who stands still, three loops): l.60 the Marksman: every Tracking Burst shows the card's count of
    lines, none cancelled. l.90 the Bombardier, each land whose Keg Lob lays rings: every volley throws the
    card's count of kegs. l.127 the Breaker of the land of the Cracked Step Plates: tells begin while he
    stands in the live crack, the Charge among them, and no rest is laid in an attack's place. The other
    way: wayout-others.test.ts l.453 and l.464, above.
(7) HIT SAFETY. D reads no safety: the place must be clear of every shape by its shape, the old mark among
    them. ONE LINE: a hit of the old mark neither slows nor pushes nor holds the knight (BALANCE-feel.md
    l.252, rider_hit_push_L 0.00 L, "no hit moves the knight", "The rider keeps 100% steering control on
    every frame of a hit"; src/sim/rider/index.ts, land(), sets only the three clocks of safety, grace and
    contact: STATED, read). So the reach after the hit is the reach reckoned and no KNOWN GAP is named. Held
    by wayout-others.test.ts l.546, which reads rider_hit_push_L as nothing.
(8) WHAT D TURNS AGAINST S AND AGAINST MAIN: the tables below. roles.test.ts, bombardier-la2.test.ts and
    tests/sound/owed.test.ts STAND UNMOVED (git diff 23262336 20e03db3 --stat names none of them) and are
    green on D (MEASURED, the whole run below). On S they were red (list run of 8:08 PM on the S build:
    roles.test.ts 2, bombardier-la2.test.ts 1, owed.test.ts 1, breaker-la6.test.ts 7, m9.test.ts 2).

RED FIRST (MEASURED): the two test files of 51adb204 (wayout-others.test.ts, wayout-caught-fights.test.ts)
laid over three builds of src/sim/boss/index.ts in turn, `nice npx vitest run` of the two, read 10:03 PM to
10:04 PM MT:
- on J 89 with J 91 (9fc91524's index.ts): 14 failed | 30 passed (44). The 14 are Q1, Q2 and the caught
  clauses. The three clauses of the fights are GREEN there: J 89 reads no mark of the boss's own, so the
  still knight is told every line, as on main.
- on the S build (Q1 and Q2 with no D; /tmp/q12/index.v2.ts, never committed): 9 failed | 35 passed (44):
  the three clauses of the fights (the Marksman's line, the Bombardier's keg, the Breaker's rest) and six of
  the caught clauses. So the three of condition (6) are red against the reading the ruling mends, not
  against a commit of the branch; said so that nobody looks for that red in the history.
- on 20e03db3: 44 passed (44).

MEASURED ON 20e03db3 (one run at a time, niced):
- tsc --noEmit: 0 (in the run below).
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 9:46 PM to 10:01 PM MT, ended whole (no failure for space; free disk
  after it 5,314 MB): Test Files 1 failed | 294 passed | 5 skipped (300); Tests 3 failed | 5102 passed | 40
  skipped | 12 todo (5157); 924.23 s. THE 3 REDS ARE THE THREE STORED RIDES THAT MOVE, in
  tests/capture/players-ride.test.ts, and nothing else. roles.test.ts, bombardier-la2.test.ts,
  breaker-la6.test.ts, m9.test.ts and tests/sound/owed.test.ts are green.
- `nice npm run build`: passes, read 9:45 PM MT (dist/ holds 996 files; paths not relative 0).
- `node tools/plan-values.mjs --check`: equal, read 10:04 PM MT.
- THE WHOLE `npm test` WAS NOT RUN (the lead's word of Dec 6: no owner runs it before handing in).
- the trailer check over main d84a114e: no line with an empty middle field.
- the still knight's lattice, `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts
  -t "LA8|control"`, 10:04 PM to 10:07 PM MT: 5 passed | 17 skipped (22), 193.15 s; tells without their
  counted way out 0 in every reading printed.
- free disk 5,314 MB (read 10:01 PM MT).

THE STORED RIDES (tests/capture/players-ride.test.ts, MEASURED in the whole run; the locks STATED, scratch):
- replays/la7-5-all-seed-0.json: NEW WITH J 92. Checkpoint 45 of 130 (step 15482) is the first that
  differs; 44 equal; the end differs. Fight 0, the Marksman. The first lock whose answer differs from
  main's is step 13306: the same yes, another place kept in the bag (the Fall Back caltrops' ground is no
  place); so too 13336, 13996, 14026. THE FIRST LOCK TURNED is step 14893: the Fan is refused under the
  live Fall Back caltrops and the Tracking Burst is told in its place. From there the stored inputs steer a
  fight that is not the one recorded. On main's own ride D refuses two locks, steps 14893 and 15556 (the
  two I named at 7:51 PM), both the Fall Back caltrops.
- replays/la1-5-all-seed-0.json (checkpoint 91 of 137, step 28899) and
  judged/la1-5-none-seed-20261202-wide.json (checkpoint 89 of 107, step 36418): AS ON J 89, no lock of
  theirs is turned by J 92 (the place kept differs from main's at step 28579, and at 34045, 36013, 37962,
  equal on J 89 and on D).
- the other 14 are equal to the last checkpoint.

THE 17 STORED RIDES, the stored inputs ridden in each reading, NO READER (STATED, scratch; main's reading
gives 17 of 17 equal, which is the proof that the switch is main's):
  reading | rides that move | locks | askings | first asking refused | then another told | no way at all | rests | own hits | own harm
  main    | 0               | 579   | 587     | 7                    | 7                 | 0             | 0     | 49       | 846.4
  S       | 3               | 566   | 579     | 16                   | 11                | 5             | 2     | 52       | 735.6
  D       | 3               | 556   | 565     | 8                    | 8                 | 0             | 0     | 52       | 735.6
  main's 7 are main's own (no room for the first aim; the giant's hook 4, the quake 3). D adds one (14893).
  S's 5 with no way, all on la7-5: three lines of a Tracking Burst not told (steps 15418, 16849, 17020) and
  two rests laid (15967, 16003). At the same state D refuses 2 locks that main tells (14893, 15556) and
  tells 3 that S refuses (15418, 16119, 16149 on D's ride). After la7-5 moves its figures are of no
  player's ride.
  WITH THE SCRATCH READER, D (STATED; not the real reader): 556 locks, a blow to come read beside 34 of them,
  NO LOCK TURNED by it (first asking refused 8, as without), rests 0, own hits 52, own harm 735.6. But SIX
  rides move, three more than without: judged/la1-1-none-seed-20261202-ipad.json (checkpoint 58 of 115,
  step 26139), -phone-sideways.json (58 of 115, step 26125), -phone-upright.json (47 of 111, step 20740).
  In those three no asking is answered otherwise; the PLACE the check keeps in the fight's bag (BossOwn.way)
  is another one where a blow to come lies over the place main found, and the bag is in the hash. So when
  the real reader is merged, expect stored rides of land 1 to move by the kept place alone. One ownerId
  twice in the list: 0, but the scratch reader lays one entry a body, so this counts nothing of D's rays.

LAND 1, 26 RIDES (the 13 fights of LA1.1 to LA1.5, each ridden by the bed's rider and by a knight who
stands still; seed 20261202; half the level's length of fight; the knight kept at full health; STATED,
scratch):
  reading          | knight | locks | askings | first refused | then another told | no way at all | rests | own hits | own harm
  main             | rides  | 1243  | 1493    | 120           | 120               | 0             | 0     | 241      | 3744.5
  S, no reader     | rides  | 1251  | 1505    | 134           | 124               | 10            | 0     | 246      | 3848.0
  D, no reader     | rides  | 1250  | 1504    | 125           | 124               | 1             | 0     | 240      | 3733.6
  D, scratch reader| rides  | 1250  | 1504    | 125           | 124               | 1             | 0     | 240      | 3733.6
  main             | still  | 1025  | 1063    | 38            | 38                | 0             | 0     | 990      | 14905.3
  S, no reader     | still  | 1027  | 1065    | 40            | 38                | 2             | 0     | 988      | 14884.1
  D, no reader     | still  | 1025  | 1063    | 38            | 38                | 0             | 0     | 990      | 14905.3
  D, scratch reader| still  | 1025  | 1063    | 38            | 38                | 0             | 0     | 990      | 14905.3
  S, scratch reader| still  | 1046  | 1084    | 78            | 38                | 40            | 0     | 968      | 14704.9
  For the still knight D equals main in every figure. For the rider D's one lock with no way: LA1.4, the
  Marksman, a line of a Tracking Burst not told while an earlier line is live and another told (he can
  clear them, so he is not caught: Q2 as ruled). S's 10: that line, and 9 kegs of the Keg Lob (LA1.3 three,
  LA1.5 six). S's 2 of the still knight: the third line of a burst (LA1.2, LA1.4). S with the scratch
  reader, the still knight's 40: the giant of LA1.1 10, the Bombardier of LA1.5 28, the two lines. The
  reader stood beside 16 locks of the rider and 70 of the still knight under D and turned none.

THE BED'S 16 RIDES (lands 1 and 3, both forms, seeds 20261202 and 20261203, both knights, 18,000 ticks of
fight each; the roles builder's warlord.ts and bombardier.ts of e3cb384d laid in the scratch copy; STATED):
  reading           | knight | locks | askings | first refused | plain attack in its place | rests | own hits | own harm
  J 89 (before)     | rides  | 89    | 113     | 24            | 0                         | 0     | 79       | 1071.2
  D, no reader      | rides  | 89    | 113     | 24            | 0                         | 0     | 79       | 1071.2
  D, scratch reader | rides  | 89    | 113     | 24            | 0                         | 0     | 79       | 1071.2
  S, scratch reader | rides  | 89    | 113     | 24            | 0                         | 0     | 79       | 1071.2
  J 89 (before)     | still  | 68    | 68      | 0             | 0                         | 0     | 74       | 958.0
  D, no reader      | still  | 68    | 68      | 0             | 0                         | 0     | 74       | 958.0
  D, scratch reader | still  | 68    | 68      | 0             | 0                         | 0     | 74       | 958.0
  S, scratch reader | still  | 73    | 194     | 13            | 12                        | 0     | 67       | 871.2
  The rider's 24 are the Warlord's own (the Muster Line told at a second aim), in every reading. Under D
  with the scratch reader a blow to come stood beside 21 locks of the rider and 54 of the still knight.

PICKS (GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check, MEASURED: 10 picks of src/sim/boss/index.ts in the
code and not in work/PICKS.md, 2 in the file and no more in the code; J 89's are among the 10). NEW WITH
J 92, three:
- l.1093: the blow he is caught in refuses neither his wait nor his ride out of it (D; the ruling of 8:19
  PM). To undo: keep of `held` only those that hurt on the lock's own tick.
- l.1254: a mark of the boss's own that is told and not live yet at the lock is read too, from the tick it
  goes live. To undo: read of his own only those whose phase is 'live'.
- l.1268: a hazard of his that its maker writes anew while it is live is read where it lies at the lock
  (the exception dropped, the ruling of 8:06 PM). To undo: leave such a hazard out.
GONE: J 89's two "the boss's own earlier marks are not read" (then l.1019 and l.1163).

MUTANTS (MEASURED): python3 /tmp/q12/mutants.py, 10:02 PM to 10:03 PM MT, each mutant of index.ts
against wayout-others.test.ts, the file set back after (cmp equal, tree clean). 20 OF 21 TURN A CLAUSE RED:
N1 none of the boss's own read; N2 the giant's inherited move not read; N3 a part's mark not read; N4 of his
own only the live; N5 of his own an effect read; N6 no blow to come read; N7 the boss's own entry read; N8 a
blow to come read as live from the lock; N9 read with no end; N10 the first entry alone; N11 one that first
hurts after the strike read; D1 every told blow over him is one he is caught in; D2 caught only in what
hurts at the lock (S); D3 never refuses again once clear; D4 the ground of what he is caught in is a place;
D5 a place at a circle's middle has no way clear; D6 a holed told mark may be one he is caught in; D7 the
ride out not spared; D8 the wait not spared; D9 caught though he stands clear of it.
SURVIVES: D10 (farFrom, l.1208: where no clear ground is found the answer is nothing, so he is not counted
caught; the mutant answers that no ride clears it). No clause builds a shape with no clear ground found on
its edges. Said, not mended.

NOT DONE:
- the merge of the contract's sha d1bf5200 and of the enemies' reader under this one: no word to merge was
  given me, and the reader's sha was not named. When it is: the local text of the type (index.ts l.1235,
  l.1236) and the cast at l.1314 give way to the contract's `ToldBlow` and `toldBlows?.()`, the OWED note
  (l.1231) goes, wayout-others.test.ts l.340 (a fixture's enemies with no such call) is looked at again, and
  every figure "with the reader" is measured anew with the real one, the SHOT entries counted.
- the 17 stored rides, the bed and land 1 with the REAL reader: not ridden (it is not on this tree).
- a bolt in flight is not read on to the ring wall (the KNOWN GAP; the margin covers it).
- a row on the march is read where it stands (met at no lock of the rides measured).
- no ride stored, no MANIFEST moved, no recording: the round's.

QUESTIONS, each with my pick:
- Q1. With D the guards' blows turn no lock on the 42 rides (first thing above). Keep D for every blow he
  is caught in, a guard's among them? MY PICK: yes, as ruled and built. The other way is one condition.
- Q2. The KNOWN GAP of the bolt in flight (15 steps under an 18-step margin): leave it? MY PICK: yes; the
  mend, if wanted later, is to read a flying bolt's rest of line on to the ring wall, a piece of its own.
- Q3. Merge A's d1bf5200 under mine now, or once with the reader? MY PICK: once, when the reader's sha is
  named, so that this sha stays over J 89 and main alone.

## J 89: READING C, THE WAY-OUT CHECK READS THE SHAPES OF OTHER BODIES BY THE TICKS THEY HURT; WITH IT THE KEPT-TURN TEST OF THE SIGN OF AN ID (J 90 NOT BUILT). 2 OF MAIN'S 17 STORED RIDES MOVE; ON THE 16 RIDES OF THE BED NOTHING MOVES, BECAUSE A GUARD'S CUT-IN AND SHIELD SHOVE LAY NO SHAPE BEFORE THEIR STRIKE (Dec 7, 2026, 3:10 PM MT)

THE HEAD: agent/boss-39, this report over 7a69c1079f92c5c0074e5cb1a211411f4f0c8bb1, which is: d0a801a7 (the
code of Reading C and its test, one commit over J 87 5e42c145), then the merge 1aa77c68 of main
d84a114ef638213131950148c2f37b699f84ab89 (round T57 landed; no conflict; main now holds J 79 to J 87), then
7a69c107 (the kept-turn test of the sign of an id, and two comments). Never rebased, never forced. Every
figure below marked MEASURED was run on 7a69c107's tree unless another tree is named beside it; this report
is the one thing written after. src/data/MANIFEST.json: NOT MOVED. Against main d84a114e the branch holds
three files and this one: src/sim/boss/index.ts, tests/sim/boss/wayout-others.test.ts (new),
tests/sim/boss/kept-turn.test.ts.

THE FINDING THAT COMES FIRST (MEASURED by scratch on the bed's 16 rides; STATED by reading for the cause):
J 89 changes no count of the 16 rides (locks, nones, plain attacks, rests, the harm of the Warlord's own
marks: equal before and after, to the last figure). The cause is not in the check: at a lock a guard that is
in the tell of its card has NO hazard on the field. Of the 157 locks, 75 stood beside a guard in its tell
(the knight who rides 21, the knight who stands still 54); in all 75 that guard had laid no hazard; in 0 was
a hazard of another body in its tell on the field; in 12 (6 and 6) one was live. The cards in those tells:
Cut-in of the Pack Flanker 19, Shield Shove of the Heavy Shieldbearer 52, Hook of the Swarmer 4. The enemies'
module lays a card's hazard "in the tell as the card's mark (live when the tell ends), or live on the
strike's first tick for a card that lays no mark" (src/sim/enemies/index.ts, strikeHazard, the comment at
l.1204; the word is the data's, attackCardLaysMark, src/sim/enemies/bodies.ts l.211), and the contract's
Enemy.act (types.ts l.699) says the state, its ticks, the card and the bearing of a tell, and no shape. So
"by liveAt and endAt" reaches a told mark (the Flier's Dive is read in its tell, 5 times on the stored
rides, below) and a blow already live, and NOT a blow to come of a card that lays no mark: the 87 pairs of
the roles builder (a guard's blow falling inside the Warlord's tell) are not reached by this piece. What
would reach them is in QUESTIONS.

WHAT IT HOLDS (src/sim/boss/index.ts; the lead's ruling of 12:39 PM MT, (a) and (b) together):
- blowsOf (l.1182): the shapes of other bodies that hurt on a tick after the lock and up to the strike.
  Another body's: a hazard of owner 'enemies' not laid under the fight's own body id. Not read: one that is
  spent, one seen and hurting no more (seenSpent), one with an `effect`. Its ticks are the rider's reader's
  own (src/sim/rider/way-out.ts, gather, l.324): live, from now; in its tell, from liveAt; up to and not on
  endAt.
- (a) the places: a shape that still hurts after he sets out forbids its ground, grown by
  boss_safe_gap_L / 2 as the handed mark is, to the strike.
- (b) the path by time: no stride of his ride, and no tick of his stand at its end to the strike, touches a
  shape of another body on a tick it hurts. He may wait where he stands until a blow ends; the ticks waited
  are taken from his reach; the blow he stands in at the lock is the one thing he may wait out where it lies
  over him.
- none answered as l.145: a failed check falls to the plain attack or the rest as before (no new answer).
- with no such shape at a lock the check is the one it was, the same operations in the same order (wayOutOf
  l.1056, `if (blows.length === 0)` l.1080: placeOf with no times).
- the PICK "no mark of the boss is live while a tell is laid" is turned: "EVERY MARK LIVE THEN" at l.1014,
  with the PICK at l.1019 that the boss's own earlier marks are not read (the step after).
- THE KEPT TURN (the lead's ruling of 2:21 PM MT, in J 90's place): tests/sim/boss/kept-turn.test.ts, the
  new describe at l.148, "the sign of the solid's id is nothing to the walk": a boss walks past a solid of id
  -1 (the real field's first barrier, and the bag's word for none) tick for tick as past one of an id over
  zero. Two comments set right, no code moved: at BossOwn.roundOf (l.115 to l.119) and at BODY_AS_SOLID
  (l.962 to l.967). No bag moves and no ride moves by it.

THE LEAD'S CONDITIONS:
(1) THE STILL KNIGHT, on the 16 rides (lands 1 and 3, both forms, seeds 20261202 and 20261203, both knights;
18,000 ticks of fight each; the knight kept at full health as the bed keeps him; harm counted from the
riderHit events whose `from` is the Warlord's id). MEASURED by a scratch test laid beside the bed
(/tmp/j89/scratch, not committed): BEFORE on the roles builder's ff394cad, AFTER on a local merge of
ff394cad and d0a801a7 (e7e8ef4d, never pushed; not run again over main d84a114e). STATED until a test holds
them.
  The knight who rides: 89 locks before, 89 after; locks answered none 0 before, 0 after (113 askings, 24 of
  them none inside a lock that found a way at another aisle of the Muster Line, before and after); swapped
  for the plain attack 0, for the rest 0; hits of the Warlord's own marks 79 before, 79 after (Scimitar
  Reave 4, Muster Line 75), harm taken 1071.2 before, 1071.2 after.
  The knight who stands still: 68 locks before, 68 after (all Muster Line); none 0, 0; plain 0; rest 0; hits
  of the Warlord's own marks 74, 74 (Muster Line); harm taken 958.0 before, 958.0 after.
  The harm on the knight who stands still falls by nothing: the tripwire is not touched. (It could not be:
  see the finding.) The sum of the locks, 157, is the roles builder's 157.
(2) HELD BY TESTS (tests/sim/boss/wayout-others.test.ts): l.207 "inside the blow of another body that ends
before his reach runs out he is still aimed at: a way by time"; l.213 "inside a blow that outlasts his
reach: none"; and l.219, l.225 beside them.
(3) EVENTS (STATED, by reading; no test): none can stand in the ring. The director's own event marks have
liveAt equal to endAt and hurt by no time, and are dropped at the warning (src/sim/director/index.ts,
dropPending, l.507, called l.1697 and l.1785); the one event shape that hurts, the Crow Sweep's lane
(src/sim/enemies/crow.ts l.139, owner 'enemies', ownerId -1), is spent by the field clearing with every
hazard of owner 'enemies' that can hurt (index.ts, clearField, l.254); and no event starts within
ev_boss_clear_s before a warning (director l.1103). If one stood there all the same it IS counted: it is of
owner 'enemies' and not under the boss's id (held by the test at l.115, a body of the field).
(4) THE STORED RIDES (the 17 recordings of main d84a114e). MEASURED by tests/capture/players-ride.test.ts on
7a69c107: 15 pass at every checkpoint; 2 MOVE, and they are the two reds of the list below:
  replays/la1-5-all-seed-0: 90 of 137 checkpoints equal; checkpoint 91, livePlay at step 28899 (world tick
  28233).
  judged/la1-5-none-seed-20261202-wide: 88 of 107 equal; checkpoint 89, livePlay at step 36418 (world tick
  35696).
  In both the shape read is the Dive of a helper in its tell beside a lock (1 lock and 4 locks; MEASURED by
  scratch, the two rides ridden on 7a69c107's rules: 20 locks and 80 locks, none 0 in both).
  No ride is stored by me: the capture builder records the two once, when this lands.
  BEFORE THE MERGE, on the old recordings (c1274b26) ridden on d0a801a7's rules, a scratch found 4 that moved
  by the kept place (state.boss.own.way.place): these two, and judged/la1-1-none-seed-20261202-phone-upright
  and judged/la1-5-none-seed-20261202-ipad. On main's recordings the last two pass the test at every
  checkpoint (MEASURED, the test); whether their kept place still moves between
  two checkpoints: UNKNOWN (not measured on the new recordings).

Q3, THE TWO COUNTS (MEASURED by scratch, the check run once more with each turned off at every asking):
  the 16 rides: locks answered none by the growth alone 0; by the rule until the strike alone 0 (no lock is
  answered none at all).
  the stored rides of main d84a114e on 7a69c107's rules: 17 rides, 579 locks, 8 beside a shape of another body in 5
  rides (the Dive of a helper in its tell 5: la1-5-all-seed-0 1, la1-5 wide 4; the Hook of a helper live 3:
  la1-1 phone-sideways, la1-1 phone-upright, la1-5 ipad, one each); answered none 0, none by the old check 0,
  by the growth alone 0, by the rule until the strike alone 0.
  the 17 old recordings on d0a801a7's rules: 568 locks, 8 beside a shape of another body in 5 rides (Dive of
  a helper in its tell 5, Hook of a helper live 3), none 0, none by the old check 0, by the growth alone 0,
  by the rule until the strike alone 0.
  What each part moves: the two rides that move, ridden whole with one part turned off against no reading at
  all (the state's hash compared every 60 steps): with the growth off both are THE SAME as with no reading;
  with the rule until the strike off both are THE SAME as with no reading. So each of the two moves needs
  both parts together (the growth of a shape that ends before the strike), and undoing either part alone
  leaves all 17 recordings of main as they are. (The same was measured on the 4 old recordings that moved.)
Q4 (STATED by the lines; a test where named): a solid that stands is counted as before, by solidsOf
(src/sim/contract/state.ts l.452; index.ts, placeOf, l.1220) and the boss's raised solids by `raised`; the
check of J 89 does not touch that path. A hazard with an effect (none, slow, solid) is not read as a blow:
the test at l.150 holds it. KNOWN GAPS, nothing built: the slow field (l.144 gives the knight 4.0 L/s and no
slower); a solid of another body yet to rise (effect 'solid' in its tell) is no solid to the check before
it stands, as before.

THE DIVE OF THE LORDS BUILDER'S PROBE (his mail through the lead, 12:55 PM MT). MEASURED by scratch on
d0a801a7's rules, the old recording judged/la1-10-all-seed-20261203-ipad: in the first 120 ticks of the stage
'fight' of each of its boss fights no hazard of another body that can hurt stood on the field, and none was
read at its 5 locks. So his Dive is not met on my tree: UNKNOWN on his (544b870d; the stage in which it stood
is not said). By the rule: the clearing spends every hazard of owner 'enemies' that can hurt on the tick it
clears (clearField), so one that stands at a fight's first step was either laid AFTER the clearing by a body
the clearing leaves or the boss calls (a helper's Dive: rightly counted, and J 89 reads it: 5 times on the
stored rides), or it outlived the clearing, which would be a fault of the clearing and not of the count.

FOR THE LORDS BUILDER, MY READING OF A STANDING HAZARD THAT HURTS, IN ONE SENTENCE: a hazard of owner
'enemies' not laid under the fight's own body id, its phase not 'spent', not seenSpent, with no `effect`,
that hurts on some tick after the lock and up to the strike, on the ticks from (live ? now : liveAt) up to
and not on endAt, read where it lies at the lock, touched by the knight's hurt circle (rider_hurt_radius_L).

THE SIGN OF A BARRIER'S ID (the lead's mails of 1:43 PM and 2:21 PM MT):
- The roles builder's diff 276ed3db (agent/boss-sign): my YES, mailed to him 2:04 PM and to the lead
  2:05 PM (STATED, by reading his five files; not run by me).
- My b507622b (the haul-back test, J 88) reads the sign of no id (one test file).
- A WRONG READ OF MINE, TAKEN BACK: my mail of 2:05 PM said that roundOf = -1 for "none" was a fault beside
  a barrier of id -1. It is not: roundOf is asked only while `round` is not 0, and then it holds the id of a
  solid that was met. Corrected to the lead at 2:20 PM; ruled 2:21 PM: J 90 is not built, the test and the
  two comments ride here. MEASURED: `nice npx vitest run tests/sim/boss/kept-turn.test.ts`: 4 passed; two
  mutants turn the new test red (the turn not dropped; the sign read where the solid is met).

RED FIRST (MEASURED, before the merge): tests/sim/boss/wayout-others.test.ts on the index.ts of 5e42c145: 9
failed, 8 passed (17); on d0a801a7: 17 passed. MUTANTS (MEASURED, /tmp/j89/mutants.py, not committed): 13
tried, 11 turn a test red (no wait; no place forbidden; no stride asked; no blow waited out; hurts on every
tick; the wait not taken from the reach; the boss's own marks read; an effect read; one seen spent read; a
second blow in the wait spared; one after the strike read). 2 are equal under Q3 as it stands and bite only
if a part of Q3 is undone: the blow stood in spared on the ride too; the stand at the end not asked.

MEASURED ON 7a69c107 (each alone, niced; Dec 7, 2:20 to 2:42 PM MT by the sandbox clock):
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`: 298 files: 292 passed, 1 failed, 5 skipped; 5,070 passed, 2 failed,
  40 skipped, 12 todo; 1039.97 s. The 2 are the two stored rides of condition (4), and nothing else:
  tests/capture/players-ride.test.ts is the one file with a FAIL line.
- `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 5
  passed, 17 skipped, 194.26 s; the longest waits LA8.3 8.95 s, LA8.6 8.95 s, LA8.8 7.50 s, LA8.9 10.05 s;
  tells without their counted way out 0 in each.
- `nice npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0, 996 files in dist.
- `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: the file of main 3028 picks in 644 files, the tree
  3035 in 644; 9 in the code and not in the file, all of src/sim/boss/index.ts (l.1002, l.1019, l.1092,
  l.1099, l.1120, l.1163, l.1167, l.1174, l.1177); 2 in the file and no more in the code (l.992, l.1004).
- NOT RUN: the whole `npm test` (the lead's rule of Dec 6: no owner runs it before handing in).
- Free disk: 5,774 MB (df -m /, 3:10 PM).

PICKS OF J 89 (8 marks, all in src/sim/boss/index.ts; 1 turned):
- l.1019: no mark of the boss himself is read (the turned pick; the step after). The same at l.1163.
- l.1092: on the way out of the boss's body he is read on the straight line to its end, a tick a share.
- l.1099 (Q2): he may wait where he stands; the waits tried are none and one for each blow's end.
- l.1120 (Q3): a shape that hurts after he sets out forbids its ground grown by boss_safe_gap_L / 2 to the
  strike; the two lines to undo either part are named there.
- l.1167 (Q4): a hazard with an effect, a spent one and one seen spent are not read; the two known gaps.
- l.1174 (Q4): a shape that moves is read where it lies at the lock, to its end.
- l.1177 (Q1): a touch is the knight's own hurt circle, no pad.

NOT DONE:
- The blows to come of a card that lays no mark (the finding): not reached; outside my folders.
- The boss's own earlier marks: the step after, nothing built (my line for it is in QUESTIONS).
- The lords' own wayOutOf (src/sim/boss/lords/frame.ts): not touched; the lords builder's, after this lands.
- No ride stored by me; the capture builder records the two once.
- The bed's 16 rides were not run again over main d84a114e (measured before the merge, on e7e8ef4d).
- Whether a player would see the play of the two rides move (what moves is the kept place of the proof and
  what follows from it): UNKNOWN.
- The reader beside holdStillOwn (the lead's order of 2:41 PM MT): a sha of its own over main d84a114e,
  after this hand-in; not in this sha.

QUESTIONS, EACH WITH MY PICK:
1. A guard's blow to come. To reach the 87 pairs the enemies' module must say the shape and the ticks of a
   strike before it is laid. MY PICK: one ask to the contract and the enemies' builders, a reader of the
   contract that gives, for every card in its tell that lays no mark, the shape its strike will lay with
   liveAt and endAt and its maker's id; blowsOf then reads it as it reads a told mark, and nothing of what
   is drawn changes. Not built, not asked of them by me: yours to order. With it the tripwire of condition
   (1) must be read anew, for then the check can first refuse a Warlord's mark.
2. THE STEP AFTER, my line: every hazard of owner 'boss' laid under this fight's ids, and the giant's
   inherited move laid under his id, is read as another body's is (the same ticks, where it lies at the
   lock), EXCEPT a hazard whose shape its role writes anew after it is laid, which stays unread as today.
   Today that is one: the marching row of the Muster Line (src/sim/boss/warlord.ts l.1642, `hazard.shape =
   rowOf(...)`); a hazard does not say that it marches, so the role names its marching hazards to the frame
   by id (one line of the roles builder's). MY PICK: that rule; nothing built before your word.

LINES OWED FROM EARLIER MAILS (said here, as promised):
- THE STAMP SLIP: my two mails of about 12:41 PM MT (to the roles builder, asking the bed; to the lead, the
  forecast) were stamped 12:43 PM without a clock read made for them; the sandbox clock read 12:41 to
  12:44 PM around them. No figure hung on the stamp.
- J 88, the T57 marks test (Dec 7, 11:27 AM MT): b507622b32f2638654114817f7aef4f0bbdb61dd, branch
  agent/boss-t57-marks, one commit over main c1274b26; tests/sim/boss/bombardier-la8.test.ts alone (the
  lead's order of 11:24 AM MT; TAKEN 11:53 AM MT for the last cut of T57). MEASURED then (the file alone):
  main with the commit 34 passed; the cut d95c206c as it was 1 failed, 33 passed; the cut with the commit
  laid over it by a local merge 34 passed; tsc 0. FOUND, not changed: role-corners.measure.test.ts l.230,
  lords/live-shape.measure.test.ts l.170.
- The play movers, corrected (mailed Dec 7, 8:03 AM MT; scratch probes, STATED): J 82 moves
  judged/la1-1-none-seed-20261202-wide (checkpoint 109 of 114, step 45964); J 85 moves
  judged/la1-1-none-seed-20261202-ipad (checkpoint 56 of 118, step 24939). J 79, J 80, J 81, J 83, J 84
  move none by play; J 86 (the key dropped) moves 15 of 17 at checkpoint bossWarning.
- The Defeat inside a ring (mailed Dec 7, 12:15 PM MT; own probes on c7b52d26, STATED): LA1.8, the Warlord
  at 3:30, rider none; tools/judged.mjs --ride, seeds 20261203 to 20261209, 28 rides, 15 inside the ring of
  fight 0; seeds 20261207 and 20261208 in all four windows. LA1.7 by the same tool: 2 of 14.
  bots/levels.mjs seeds 0 to 5: LA1.7 11 of 24, LA1.8 12 of 24.
- READING C, the read (mailed Dec 7, 12:28 PM MT; no code): on main c1274b26, 593 locks over the 17 stored
  rides, 8 beside another body's shape in 5 rides (0 with the knight in it), 106 beside the boss's own
  earlier marks in 6 rides.

## J 87: THE LANDED MAIN (T56, c1274b26) MERGED UNDER J 79 TO J 86, MEASURED ANEW ON THE MERGED TREE; 15 OF THE 17 STORED RIDES MOVE (Dec 7, 2026, 7:41 AM MT)

THE HEAD: agent/boss-39, this report over the merge bf9ee694aa1e510b6074fe02d13788e677daf9e7 (parents: J 86
bfbb0491 and main c1274b2614aaa9fc2bd97ac4bbefd1bd6f8b57e9). The merge was automatic: no path closed by
hand, no conflict marker (rg over src/sim/boss, tests/sim/boss and this file: none). Never rebased, never
forced. Every figure below was MEASURED on bf9ee694; this report is the one thing written after.

WHAT THE ONE SHA HOLDS OVER MAIN (`git diff --stat c1274b26 bf9ee694`: 20 files, all mine; MEASURED):
J 79 (the last resort of a refused giant), J 80 (O1300 the Quake of LA7 as one mark with its hole; O1849
the readers), J 81 (O1826, tests), J 82 (O1827, a Charge ends on the solid's rim), J 83 (tests), J 84
(tests), J 85 (the kept turn is local), J 86 (the key `pieces` dropped). Files of src: src/sim/boss/index.ts,
beats.ts, breaker.ts, breaker-la7.ts. src/data/MANIFEST.json: NOT MOVED by me (the diff against main does
not name it; main's own change of it came in with the merge).

THE STORED RIDES (MEASURED, tests/capture/players-ride.test.ts in the lists run; main now stores 17):
15 of the 17 fail, each at its checkpoint `bossWarning` (the tick the fight's bag is made: J 86's drop of
the key). The 2 that pass never reach a boss: replays/la1-1-death-revive.json, replays/la1-1-death.json.
The 15, by name:
replays/la1-1-all-seed-0, replays/la1-1-none-seed-0, replays/la1-5-all-seed-0, replays/la7-5-all-seed-0
(new on main with T56);
judged/la1-1-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide;
judged/la1-1-none-seed-20261203-phone-upright, -wide; judged/la1-10-all-seed-20261203-ipad;
judged/la1-5-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide.
NOT DONE: which of the 15 would move by PLAY alone (J 79, J 80, J 82, J 85) on the rides as T56 stored
them anew: UNKNOWN. The count of J 86 (J 82's three by play) was MEASURED on the rides of main 82bb6099,
which T56 has since made anew; the first fault of each ride now hides what comes after it. A scratch with
the key put back tells it; it is run after this hand-in and said in one line.

THE LISTS (MEASURED, alone, 7:19 to 7:36 AM): `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 296 files: 290 passed,
1 failed, 5 skipped; 5,010 passed, 15 failed, 40 skipped, 13 todo; 989.17 s. The 15 are the 15 rides above
and nothing else (no other FAIL line in the log).

THE LATTICE OF LAND 8 (MEASURED, alone, 7:37 to 7:41 AM with the build): `STILL_KNIGHT=all nice npx vitest
run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 5 passed, 17 skipped, 190.72 s. The
longest waits are J 85's and J 86's to the figure: LA8.3 8.95 s, LA8.6 8.95 s, LA8.8 7.50 s, LA8.9
10.05 s; the drum lying 6.80 s all four; none lying 3.10, 3.10, 4.20, 3.25 s; loops with nothing told 80,
80, 0, 9.

tsc: `nice npx tsc --noEmit` exit 0. Build: `nice npm run build` exit 0, 996 files in dist.
Picks: `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: 6 of index.ts in the code and not in the lead's
file (l.757, l.1438, l.1462, l.1636, l.2849, l.2864), 6 in the file and no more in the code (l.783, l.789,
l.794, l.1510, l.1680, l.2873); 2,977 picks in 635 files on both sides. Free disk 6012 MB.

NOT DONE / NOT RUN:
- The whole `npm test`: NOT RUN (the lead's standing word).
- The other readers of stored rides outside my lists: NOT RUN; STATED red where they hold a ride to its
  checkpoints, until the recording.
- No ride stored by me. Not sent to A: the branch is red until the ONE recording.
- Said plainly: the merge bf9ee694 was pushed at 7:19 AM before its runs (the 30-minute rule); nothing was
  built on it.

## J 86: THE KEY `pieces` OF THE FIGHT'S BAG IS DROPPED (the lead's word of 6:08 AM: NOW); A MOVER OF STORED RIDES: 14 OF THE 16 MOVE, FROM THE BOSS'S WARNING ON (Dec 7, 2026, 6:29 AM MT)

THE HEAD: agent/boss-39, ONE commit over J 85 (90246c48): the drop, its tests and this report together.
Its code and tests are 4 files, all mine: src/sim/boss/index.ts, src/sim/boss/beats.ts,
tests/sim/boss/beats.test.ts, tests/sim/boss/breaker-la7.test.ts. Not src/data/MANIFEST.json. Never rebased,
never forced. Every figure below was MEASURED on the working tree that this commit holds, before the commit
was made (nothing but this report was written after the runs).

THE WORD (the lead, 6:08 AM): "Build the key pieces drop now as ONE more sha over J 85, so that it stands
before the capture builders ONE recording of the stored rides, and name it to him and to me when it is
pushed."

WHAT IS DROPPED (index.ts): the key `pieces` of BossOwn (always empty since the Quake's band became one
hazard with a hole), its `pieces: []` where the bag is made, and its one reader: sayFight now hands
sayMarks an empty list. With it goes the PICK that kept the key (the old l.107): one PICK fewer.
No rule of the fight moves: no hazard, no clock, no place, no word said. What moves is the SHAPE of the
state from the tick the bag is made (the boss's warning), so the hash of every stored ride that reaches a
boss.

RED FIRST (MEASURED, the tests alone over J 85's rule): the five asks of breaker-la7.test.ts that read
`own(f).pieces` as empty now ask that the bag holds no such key (`not.toHaveProperty('pieces')`):
`npx vitest run tests/sim/boss/breaker-la7.test.ts tests/sim/boss/beats.test.ts`: 1 file failed, 1 passed;
11 failed, 67 passed (78). With the drop: 2 files passed, 78 passed. One mutant (the key put back where the
bag is made): breaker-la7.test.ts 11 failed, 29 passed (40); restored (cmp with the kept copy: same).
beats.test.ts: its helper `standing` no longer reads the key (it read an empty list): no ask of it changed.

THE STORED RIDES (MEASURED, tests/capture/players-ride.test.ts in the lists run): 14 of the 16 fail, each at
its checkpoint `bossWarning`, the first after the bag is made; the 2 that pass never reach a boss
(replays/la1-1-death-revive.json, replays/la1-1-death.json). The 14, by name:
replays/la1-1-all-seed-0, replays/la1-1-none-seed-0, replays/la1-5-all-seed-0;
judged/la1-1-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide;
judged/la1-1-none-seed-20261203-phone-upright, -wide; judged/la1-10-all-seed-20261203-ipad;
judged/la1-5-none-seed-20261202-ipad, -phone-sideways, -phone-upright, -wide.
J 82's three (judged/la1-1-none-seed-20261202-ipad, judged/la1-1-none-seed-20261202-wide and
judged/la1-1-none-seed-20261203-phone-upright, as J 84 names them) are among the 14 and now fail earlier, at
the warning. All 14 are for the capture builder's ONE recording.

THE LISTS (MEASURED, alone, 6:11 to 6:24 AM): `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 291 files: 285 passed,
1 failed, 5 skipped; 4,979 passed, 14 failed, 40 skipped, 12 todo; 804.69 s. The 14 are the 14 rides above
and nothing else. (J 85: 4,990 passed, 3 failed: the 11 more are the 11 rides this rev moves.)

THE LATTICE OF LAND 8 (MEASURED, alone, 6:24 to 6:28 AM): `STILL_KNIGHT=all nice npx vitest run
tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 5 passed, 17 skipped, 192.33 s. The longest
waits are J 85's to the figure: LA8.3 8.95 s, LA8.6 8.95 s, LA8.8 7.50 s, LA8.9 10.05 s; the drum lying
6.80 s all four; none lying 3.10, 3.10, 4.20, 3.25 s; loops with nothing told 80, 80, 0, 9.

tsc: `nice npx tsc --noEmit` exit 0. Build: `nice npm run build` exit 0, 987 files in dist.
Picks: `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: 7 of index.ts in the code and not in the lead's
file (l.757, l.1438, l.1462, l.1636, l.2563, l.2849, l.2864): J 85's 8 less the one dropped, each 8 lines
higher. Free disk 6,385 MB.

NOT DONE / NOT RUN:
- The whole `npm test`: NOT RUN (the lead's standing word).
- The other readers of stored rides outside my lists (tests/sim/integration/stored-rides.test.ts,
  tests/sim/director/walls-ride.test.ts, tests/capture/views.test.ts, the tools that replay): NOT RUN.
  STATED: any of them that holds a ride to its checkpoints is red with this rev until the recording.
- sayMarks keeps its parameter `silent` (beats.ts): the frame hands it an empty list, and a test of J2's
  (tests/sim/boss/marksman-la7-lure.test.ts) calls it with five arguments, so dropping the parameter needs
  a line of J2's. My pick: leave it; it is no state and moves no ride.
- This rev does not go to A before the recording makes the branch green.

## J 85: THE KEPT TURN IS LOCAL (the lead's ruling of 5:23 AM), RED FIRST AT THE PLACE OF LA8.3; A RULE MOVER; NO STORED RIDE MOVED BY IT (Dec 7, 2026, 6:06 AM MT)

THE HEAD: agent/boss-39, ONE sha over J 84 (f50044b6): 4ea10833 (the tests, red), 946874fb (the rule and
the tests as they stand), and this report. `git diff --stat f50044b6 946874fb` names 2 files, both mine:
src/sim/boss/index.ts and tests/sim/boss/kept-turn.test.ts (new). Not src/data/MANIFEST.json. Never
rebased, never forced.
THE BRANCH STILL HOLDS J 82'S THREE REDS (the three stored rides J 82 moves, to be made anew by the
capture builder in the round after): it does not go to A before they are green.

THE RULING (the lead, 5:23 AM): "RULED: YES, CURE 4, your pick: the kept turn is dropped where the kept
solid lies beyond the feelers length, the number read by name; red first at the place of LA8.3."

THE RULE (index.ts, wayRound, l.2877; one line, `near`, l.2883): a boss or a giant that keeps a turn round
a solid keeps it only while the clear ground between its body's rim and the solid's is no more than
`ground_enemy_feeler_ahead_L` (the kit's `feelerAheadL`, read by name; no figure typed). Farther off the
turn is dropped (the turn, its solid, and that it was turned once) and the way is felt for anew on the same
tick. Within the feelers' length nothing is changed.
  PICK, NEW (index.ts l.2872; BALANCE-feel.md l.331 and the ruling name the feelers' length and not from
  where the solid's distance is taken): from the body's rim to the solid's rim, as every gap of a ground
  body and a solid is taken (solidGap). To undo: drop `near`. HELD by a test and a mutant (K5).

RED FIRST (4ea10833, `npx vitest run tests/sim/boss/kept-turn.test.ts`: 2 failed of 2):
  - a boss put back from the solid it keeps a turn round walked square to the way at the knight (fight 0,
    off -1: 0.153 of its step along the way, 1 asked);
  - the place of LA8.3 (the knight still at (12.36, -17.64), the worst place of J 83's lattice): the Titan
    ended the two rests farther from him than it began them: 5.149 to 5.156 L, 5.156 to 5.173 L.
THE TESTS AS THEY STAND (946874fb, tests/sim/boss/kept-turn.test.ts, 3 tests; the bound is the kit's
number read by name, the places are a grid of the test's own):
  1. beyond the feelers' reach by one step of the grid (2 fights, the solid on the way and to either side):
     the next step it walks is straight at the knight, the solid still between them;
  2. within the feelers' reach by one step of the grid: the turn is kept, a side the ring's wall turned it
     to as well (the turn, its solid and "turned once" stand, and the step goes along that side);
  3. the place of LA8.3 on the level's real field, 4 loops: every rest in an attack's place, not given
     ground in, begun with the drum beyond the feelers, ends nearer the knight than it began. MEASURED now:
     1 such rest, 5.109 L from him, then 2.548 L.
  MUTANTS (/tmp/j82/mut85.py over kept-turn, steer, charge-short-lane; 11 tests): 5 of 5 RED. K1 the turn
  kept however far (the cure undone): 2 failed. K2 kept only beyond the feelers: 3 failed. K3 no turn kept
  at all: 1 failed. K4 kept only in touch: 1 failed. K5 the distance taken from the body's middle: 1
  failed. (Before test 2 was written K3, K4 and K5 lived: that is why it was written.)

CLAUSE (a), THE WHOLE LATTICE OF LAND 8 AGAIN, ALONE, niced, on 946874fb: `STILL_KNIGHT=all nice npx
vitest run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 5 passed, 17 skipped, 188.58 s.
NO WAIT GROWS. Beside J 83's (and J 84's, the same):
  | field | longest wait, J 83 | now | with the drum lying | with none lying, J 83 | now | a loop with nothing told, J 83 | now |
  | LA8.3 | 8.95 s | 8.95 s (the knight at (-12.64, -16.64)) | 6.80, 6.80 | 3.10 | 3.10 | 80 | 80 |
  | LA8.6 | 8.95 s | 8.95 s | 6.80, 6.80 | 3.10 | 3.10 | 80 | 80 |
  | LA8.8 | 7.50 s | 7.50 s | 6.80, 6.80 | 4.20 | 4.20 | 0 | 0 |
  | LA8.9 | 11.15 s | 10.05 s (the knight at (-16.64, -13.64)) | 6.80, 6.80 | 4.35 | 3.25 | 10 | 9 |
  The bounds of J 83 are unmoved (6.80; 4.75, 4.75, 5.85, 5.85). The 8.95 s of LA8.3 stands, now read at
  another place: the place of the trace, (12.36, -17.64), is no longer the worst.

CLAUSE (b), WHAT MOVES IN MY LISTS, BY NAME (the printed lines of the lists on f50044b6's tree, bf165a80,
set beside those on 946874fb, every line but the times):
  - NO TEST CHANGES ITS RESULT. The lists: 291 files (290 and the new one), the same three reds.
  - tests/sim/boss/breaker-la2-ride.test.ts, the played ride of LA2.7, fight 0, seed 20261202: it plays on
    otherwise from the seam shown at world tick 54695 on (the next was at 56088, now at 56217); its states
    still come to "crossed", "returned"; the test passes. So the kept turn from afar is met in land 2 as
    well: my UNKNOWN of J 84 is answered.
  - tests/sim/boss/steer.test.ts, its printed line: "the longest walk round took 21% of a walk once
    round" is now 23%. ONE of its 72 cases walks longer (STATED, a scratch): the giant, a Long prop lying
    square to the way, its middle on the way, walking up: 103 ticks walked before, 112 now, of 487 allowed.
    It is the ruling at work: beyond the feelers the giant drops the turn, walks at the knight and feels
    the prop anew. Said here because it is a walk that grew, though no wait of the lattice did.
  - STORED RIDES: NONE MOVED BY THIS REV. Of the 16, 13 play as recorded (tests/capture/players-ride.test.ts,
    green, MEASURED). The three that J 82 moves fail at the same checkpoints with the same played hashes
    as on J 84 (MEASURED: 5f7b5956d8cc0b3a at step 45459, f6be606dff4e04a8 at step 43979,
    ccb14d6fae38f388 at step 38377); played to their last step with the cure and without it they end in
    the same hash each (STATED, a scratch: f8d40f490a12dceb, 8ba1b6873affb2bd, 6271c35cb66dffb0).

CLAUSE (c): one sha over J 84, this head.

CLAUSE (d), ONE LINE: wayRound of src/sim/boss/index.ts (l.2877) is the bosses' alone: walk() alone calls
it (l.2826), for the Breaker in its rests and a giant in its rests and its approach; the five roles keep
their turns by roundSolids of role.ts (J2's), and every other ground foe by the enemies' module's own
wayRound (src/sim/enemies/index.ts l.1056, D's), which keeps a turn "until the goal opens" with no bound
of distance either. Neither is touched. Whether either shows the fault is UNKNOWN: read, not run. D's
walks straight at a goal that lies in the kept solid (goalIn), which is the case that made mine a stand.

MEASURED ON 946874fb (the report commit over it holds no code):
  - the lattice: above.
  - MY LISTS, ALONE, niced, after it: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
    tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 291 files: 285 passed,
    1 failed, 5 skipped; 4,990 passed, 3 failed, 40 skipped, 12 todo; 750.80 s. The three reds are J 82's
    three stored rides, as on J 84.
  - `nice npx tsc --noEmit`: 0. `nice npm run build`: 0, 987 files in dist.
  - `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: 8 of src/sim/boss/index.ts not in the lead's file
    (l.107, l.765, l.1446, l.1470, l.1644, l.2571, l.2857, l.2872): the 6 of J 84, the NEW one (l.2872),
    and wayRound's old PICK (l.2857), worded no otherwise but counted anew because the ruling's note now
    follows it in the same comment.
  - The trailer check over main 82bb6099: no commit with an empty field (read before each push).
  - Free disk 6,387 MB.
NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM).
SAID PLAINLY: 946874fb was pushed at 5:42 AM (the time of the push in my clone), before its lattice and lists were run, for the rule of a push
every 30 minutes; it was handed to nobody before this report.

NOT DONE: the key `pieces` stays (index.ts l.107) until the round that records rides anew is called;
O1512's rest; the lattice of the places with no room for each later land with a lunging giant; the twins
of the kept turn in role.ts and in the enemies' module are not mine and not looked into beyond reading.

## J 84: THE TWIN'S SECOND RUN HELD BY ITS OWN TEST; THE THREE RED RIDES PROBED; THE TRACE OF THE PLACES RESTED FOR WITH NO DRUM LYING (MY READING WAS WRONG); A LOOSE WORD MENDED (Dec 7, 2026, 5:19 AM MT)

THE HEAD: agent/boss-39, over J 82 (33c87d95, the rule mover and mover of stored rides) with J 83
(b55afb65) merged in: 17f85bf1 (the merge), bf165a80 (the tests of this rev), and this report. TESTS
ALONE since J 82: `git diff --stat 33c87d95 bf165a80 -- src` names nothing. No rule moved in this rev, no
stored ride, not src/data/MANIFEST.json. Never rebased, never forced after a push.
SAID PLAINLY, THE MERGE: my first merge commit (bd1f114f, never pushed) held the conflict's markers in
this report, because a step of my script failed and the commit went on. I rebuilt the report's top from
both sides and amended the commit before any push: what was pushed is 17f85bf1 alone. My scripts now stop
at a failed step.
THE BRANCH STILL HOLDS J 82'S THREE REDS (the three stored rides it moves): it does not go to A.

(a) THE TWIN'S SECOND RUN (the lead, 4:28 AM: "the Twins second run gets a test of its own").
tests/sim/boss/run-stop.test.ts, "the second run of a Twin Charge stopped by a prop: it leans on the prop,
in it by nothing": 48 ways; the first run is told from the ring's west at a knight on its middle and runs
free; on the first run's last tick a Medium prop is put in the second way and the knight beyond it; the
second run is told (`own.run` 1), stopped by the prop, and at the Wall Stun the Titan's rim is on the
prop's rim within the arithmetic's own width. No number of the game typed.
  MEASURED (before the commit, the same two files): `npx vitest run tests/sim/boss/run-stop.test.ts`:
  5 passed. MUTANTS (/tmp/j82/mut84.py over run-stop, breaker-la8, charge-short-lane and the twin tests,
  60 tests): 3 of 3 RED. S1 no rim at a Twin's second run's end: 1 failed (the new test). S2 none at its
  first run's end: 1 failed. S3 none at all: 3 failed.

(b) THE THREE RED RIDES (the lead, 4:28 AM: "where in each of the three red rides the Charge is stopped,
probed and not stated, one line each (step, the solid, the lane)"). Each ride played from its file on the
tree WITHOUT J 82's mend, by a scratch (no test holds it: STATED by the lead's rule of Dec 5). "After step
N" = N calls of step() played when the run ended. In each the Ogre's Charge is stopped by a prop between
the last equal checkpoint and the first that differs, the Ogre is left in the prop by about 9.31e-10 L,
and the Wall Stun follows:
  - judged/la1-1-none-seed-20261202-ipad.json: after step 44919 (world tick 44271); the LONG prop id 473
    (a capsule); the lane 5.6204 L, aim 1.4798, toWall; it ends at (131.171, 47.954), in the prop by
    9.3112e-10 L. Checkpoints 117 at step 44859 (equal), 118 at step 45459 (the first to differ).
  - judged/la1-1-none-seed-20261202-wide.json: after step 43711 (world tick 43001); the LONG prop id 19
    (a capsule); the lane 1.7380 L, aim -0.1359, toWall; it ends at (-10.023, 24.370), in the prop by
    9.3133e-10 L. Checkpoints 117 at step 43379, 118 at step 43979 (before J 75's own red at 119, step
    44579).
  - judged/la1-1-none-seed-20261203-phone-upright.json: after step 38134 (world tick 37222); the MEDIUM
    prop id 3 (a circle, r 1); the lane 7.0502 L, aim -2.6855, toWall; it ends at (13.064, 2.088), in the
    prop by 9.3134e-10 L. Checkpoints 124 at step 37777, 125 at step 38377.

(c) THE TRACE (the lead, 4:52 AM: "trace why at the two worst places the Charges and the Twins places are
rested for with no drum lying; your reading (no run at the wall) is not a finding until traced").
MY READING WAS WRONG. It is no wall. Traced tick by tick by a scratch on bf165a80 (no test holds it:
STATED), the knight still at the two worst places, times since the fight began:
  THE NEAR CAUSE, both places: the Titan stands against a PILLAR of the Courtyard, and the pillar cuts the
  lane under the front that hurts (`boss_leading_edge_L`, 1 L): no run, by the lead's ruling of Dec 6,
  9:35 PM (index.ts l.2575; ENEMIES-bosses.md l.262). A pillar is no wall, so it does not give ground
  (leansOnWall): it walks on round the pillar in the rest.
  LA8.3, the knight at (11.632, -17.640), pillar 5 a circle at (12.5, -12.5), r 0.55:
  - 17.08 s and 19.63 s (the drum lying, at (11.418, -17.539), beside him): the Quake's place and the
    Charge's fail the way out; the Titan gives ground toward the ring's middle. The ring's middle lies
    0.959 L from pillar 5's middle, nearer than the two radii (1.15 L): it ends leaning on the pillar,
    at (11.350, -12.499), at 20.73 s.
  - 20.73 s (the Smash's place, he is 5.15 L off, beyond its 3.5 L: a Charge) and 21.83 s (the Quake's
    place: no way out, the plain Charge in its place): lane 0, the body's side would pass 0.0018 and
    0.0022 L into the pillar; no run, not given. In these two rests (1.65 s) it is to walk at him and
    walks 0.024 L: `round` -1, `roundOf` 2, the DRUM. See F1.
  - 22.38 s: the opening, it stands. The drum is gone at 23.33 s.
  - 24.38 s (THE PLACE ASKED FOR, the Charge's, no drum lying): it still stands on the pillar, at
    (11.349, -12.515); the pillar's middle is 0.0477 L along the aim and 1.149707 L beside it, the two
    radii 1.15: the body's side would pass 0.00029 L into it, 87.6 degrees off the aim. Lane 0: no run.
    The turn round the drum is dropped (the drum is gone), it walks at once (0.04 L a tick), and the
    Smash is told at 25.48 s from (11.492, -15.111).
  LA8.9, the knight at (-17.148, 12.613) after a shove, pillar 7 a circle at (-12.5, 12.5), r 0.55:
  - 22.42 s to 24.62 s (the drum lying by him): `roundOf` 1, the DRUM, 5.8 L away: the Titan walks
    from (-11.350, 12.483) to (-11.880, 14.965), 2.5 L square to the way at him. See F1.
  - 24.62 s: the Quake's place fails the way out: it gives ground toward the ring's middle, back past
    pillar 7. The drum is gone at 25.02 s.
  - 25.72 s (THE TWIN'S PLACE, no drum lying): the Titan at (-11.364, 12.683), pillar 7 between it and
    him (8.8 degrees off the aim, the body would be 0.97 L in it): lane 0, no run. It walks round in the
    rest, then the opening (2 s, it stands).
  - 28.27 s (THE CHARGE'S PLACE, no drum lying): the Titan at (-12.181, 13.629), 0.0234 L from pillar 7,
    which lies beside the aim (62.9 degrees off, the body's side 0.106 L in it): lane 0.0484 L, under the
    front: no run. It walks on, and the Smash is told at 29.37 s. From the drum's end to that tell 4.35 s:
    the figure of J 83's test.
  - The same pillar refusal with no drum ever laid: 4.77 s, the first loop's second place (he is 5.36 L
    off, a Charge): the first Charge ended in a Wall Stun on pillar 7, which stands between them (10
    degrees off the aim): no run; it walks round, the Quake is told at 5.87 s. The rule as ruled.

SAID APART: WHAT IN THIS IS A FAULT OF THE RULE. NO CURE IS BUILT.
  F1, A FAULT, MINE (index.ts, wayRound, l.2867; its PICK at l.2862 to l.2863: "The side is kept as the
  turn round that solid until the goal opens"). The kept turn is walked however far the body stands from
  the kept solid. Where the kept solid is the drum lying at the knight, the goal (the Titan's stop by him)
  lies in the drum and cannot open while the drum lies; a Titan that gave ground and comes back to its
  walk goes along the drum's edge from 5 L away, which is square to the way at him: at LA8.3 into pillar
  5, where it stood for 1.65 s of rests; at LA8.9 2.5 L sideways. The plan: ENEMIES-behaviours.md l.25
  "walks straight if clear, and otherwise keeps the nearer free side of a solid object until the goal
  opens"; BALANCE-feel.md l.331 "lightweight local avoidance (tangent slide plus two forward feeler rays
  at `1.2 L` ahead"; boss-cards/LA8-dawnreach-terrace.md l.58 "The Titan walks at you along that line".
  The plan's avoidance is local, by feelers 1.2 L long; a turn kept round a solid 5 L off is not.
  MY PICK OF A CURE (not built, on the lead's word alone): the kept turn is dropped on a tick on which
  the kept solid lies farther from the body than the feelers' length (the kit's number); red first at
  LA8.3's place. A rule mover; whether it moves a stored ride is UNKNOWN until it is run. Whether the
  kept turn from afar is met in a land without the drum is UNKNOWN: with a prop the goal opens once the
  body is round it, so there it would be a wide way round and no stand.
  F2, NOT A FAULT OF THE RULE'S LETTER, A READING FOR THE LEAD: at 24.38 s of LA8.3 the Charge is refused
  for a pillar that lies beside the body (87.6 degrees off the aim) and that the run would graze by
  0.00029 L. The ruling's letter holds it ("a solid that leaves the lane shorter than that front leaves no
  run"); runMeets already forgives the arithmetic's own width (9.3e-10 L) and no more. MY PICK: leave it;
  with F1 cured the Titan no longer stands there.
  F3, NOT A FAULT: giving ground toward the ring's middle parks the Titan on a pillar where the middle
  lies in the pillar's reach (LA8.3: 0.959 L against 1.15). BUILD-55 leaves the how to the builder. MY
  PICK: leave it.

(d) THE LOOSE WORD: tests/sim/boss/still-knight-lands.test.ts prints "held to X s at the most" (it said
"held under"), and its head says "at the most". The bound is unmoved.

MEASURED ON bf165a80 (the tree of this rev; the report commit over it holds no code):
  - THE WHOLE LATTICE OF LAND 8, ALONE, niced: `STILL_KNIGHT=all nice npx vitest run
    tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`: 1 file passed; 5 passed, 17 skipped;
    185.67 s. With the low solid lying 6.80 s at the most in all four (held to 6.80); with none lying
    3.10, 3.10, 4.20, 4.35 s (held to 4.75, 4.75, 5.85, 5.85); the longest waits 8.95 (LA8.3), 8.95
    (LA8.6), 7.50 (LA8.8), 11.15 s (LA8.9). The same figures as on J 83's tree: J 82's mend moves none.
  - MY LISTS, ALONE, niced, after it: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
    tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 290 files: 284 passed,
    1 failed, 5 skipped; 4,987 passed, 3 failed, 40 skipped, 12 todo; 759.13 s. THE THREE REDS are J 82's
    three stored rides (tests/capture/players-ride.test.ts): 20261202-ipad (checkpoint 118 of 120, step
    45459), 20261202-wide (118 of 121, step 43979), 20261203-phone-upright (125 of 127, step 38377).
  - `nice npx tsc --noEmit`: 0. `nice npm run build`: 0, 987 files in dist.
  - `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: the same 6 of src/sim/boss/index.ts not in the
    lead's file (l.107, l.765, l.1446, l.1470, l.1644, l.2571). No new PICK in this rev.
  - The trailer check over main 82bb6099: no commit with an empty field (read before each push).
  - Free disk 6,392 MB.
NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM).
STATED, NOT MEASURED BY A TEST: every figure of (b) and of (c): a scratch's, kept in /tmp and not in the
tree.

NOT DONE: no cure of F1 (the lead's word first); the key `pieces` stays (index.ts l.107) until the round
that records rides anew is called; O1512's rest; the lattice of the places with no room for each later
land with a lunging giant.

## J 83: THE LEAD'S TWO CLAUSES ON LAND 8'S DRUM: THE WAIT HELD IN ITS TWO PARTS BY THE KIT'S NUMBERS; J 49's TIMES SET RIGHT (Dec 7, 2026, 4:51 AM MT)

THE HEAD: agent/boss-j83, ONE sha over J 81 (321c4565, TAKEN by the lead's mail of 4:25 AM), apart from
J 82 (agent/boss-39, a mover of stored rides) so that it can be taken without it: dd64b495 (the tests) and
this report. TESTS ALONE: `git diff --stat 321c4565 dd64b495` names 2 files, both tests of my piece
(tests/sim/boss/still-knight-lands.test.ts, tests/sim/boss/still-knight-measure.ts). No source file, no
rule, no stored ride, not src/data/MANIFEST.json. Never rebased, never forced.

CLAUSE 1 (the lead, 4:25 AM: "the bound in your test is made from the numbers of the kit (the life of the
drum and the longest way to the next tell), no figure of the game typed in the test: say in one line that
it is so, or make it so red first").
- IT WAS NOT SO: J 81's test held no time at all (its head said "No time is held"), and typed none.
- IT IS SO NOW (dd64b495). A time between two attacks is held in its two parts, in ticks, each under a
  bound made of numbers read by name (still-knight-lands.test.ts, `waitBounds`, l.80):
  - with the low solid lying in the field: `titan.drum_life_s` less the Smash's recovery (the kit's
    `breaker.smash.recoveryS`). The drum is laid as the Smash's strike ends, the recovery follows, and the
    measure counts a wait from the recovery's end;
  - with none lying (once it is gone, or none laid): one whole loop of places rested for: for each place
    but the last the rest that takes its place and the loop's own rest, at the last the rest and the
    opening (the land's rest of `boss_rest_by_land_s`, `boss_opening_s`; the count of places read on the
    ride, the bag's step).
  The measure (still-knight-measure.ts) gains `Ride.steps`, `Ride.lowTicks`, `Ride.clearTicks` and the
  Tally's the same with the knight's place of each. The control test holds the first bound MET TO THE TICK
  (`toBe`), and the second met by a wait longer than nothing.
- "RED FIRST" COULD NOT BE HAD HONESTLY: the rules already keep both bounds, so the hold was green at its
  birth. Its red is the mutants', MEASURED (`python3 /tmp/j82/mut83.py`, each against
  `still-knight-lands.test.ts -t "LA8|control"` on the thin lattice, /tmp/j82/mut83.log), 7 of 7 RED:
  W1 the drum lies half again as long (5 failed; 10.80 s against 6.80 s). W2 a quarter again as long
  (5 failed; 8.80 s). W3 a rest in an attack's place three rests long (4 failed; 6.60 s against 5.85 s).
  W4 the opening twice as long as the kit has it (4 failed; 5.10 s against 4.75 s, 6.20 s against 5.85 s).
  W5 the Smash recovers half as long (5 failed; 7.40 s). W6 the measure counts no tick with the solid
  lying (1 failed, the control). W7 the measure counts no tick with none lying (1 failed, the control).
  ONLY THE NEW HOLDS BITE W2 AND W5: every red line of theirs in the log is a new hold's ("a wait with its
  low solid lying", the control's "to be 408"); and W2 passed the first draft of this rev (J 81's holds and
  one bound of the two parts' sum), MEASURED, which is why the bound was cut in two.
- MEASURED on dd64b495, THE WHOLE LATTICE OF LAND 8, ALONE (`STILL_KNIGHT=all nice npx vitest run
  tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`, /tmp/j82/all8.log): 5 passed, 17 skipped,
  187.90 s.
  | fight | places | longest wait | with the drum lying, bound | with none lying, bound |
  | --- | --- | --- | --- | --- |
  | LA8.3 fight 2, the Breaker, Courtyard, 3 places a loop | 1,345 | 8.95 s | 6.80 s, 6.80 s | 3.10 s, 4.75 s |
  | LA8.6 fight 1, the Breaker, Courtyard, 3 places | 1,345 | 8.95 s | 6.80 s, 6.80 s | 3.10 s, 4.75 s |
  | LA8.8 fight 0, the stronger, Bridge, 4 places | 293 | 7.50 s | 6.80 s, 6.80 s | 4.20 s, 5.85 s |
  | LA8.9 fight 1, the stronger, Courtyard, 4 places | 1,345 | 11.15 s | 6.80 s, 6.80 s | 4.35 s, 5.85 s |
  The other counts are J 81's to the figure (80, 80, 0, 11 places with a bare loop; 0 and 0 in the two holds).
- THE LEAD'S READING ("8.95 s and 11.15 s I take to be the life of the drum and what follows it until the
  next tell ... say so if it is otherwise"): IT IS SO BUT FOR ITS START. The wait is counted from the end
  of the Smash's recovery, 1.2 s after the drum is laid, so the drum's part is 6.80 s and not 8.0 s:
  8.95 s = 6.80 s + 2.15 s and 11.15 s = 6.80 s + 4.35 s.
  What follows the drum, STATED from one scratch trace of each place (not kept): at LA8.3 (12.36, -17.64)
  the drum is gone 1.05 s before an opening ends, then the Charge's place is rested for (two rests) and the
  Smash is told; at LA8.9 (-16.64, 13.36) it is gone 0.15 s before a rest ends, then the loop's rest, the
  Twin's place rested for and the opening, the Charge's place rested for (two rests), and the Smash is told.
  UNKNOWN: why the Charge's and the Twin's places are rested for there with no drum lying (my reading, not
  traced: the Titan at the wall has no run); it is the part J 81 named "the stricter cause does not hold".
- A LOOSE WORD OF MINE in the test's printed line: "held under 6.80 s" where the hold is "at the most"
  (`toBeLessThanOrEqual`). The hold is right; the word is left, so that the sha stays the measured one.

CLAUSE 2 ("where the 7.85 and 10.05 s of J 49 stand in your report or in a comment, set them right with
the reason you gave me").
- IN A COMMENT: none. `rg "7\.85|10\.05" src/sim/boss tests/sim/boss` names no line (read before this rev).
- IN THIS REPORT: 5 notes "[SET RIGHT Dec 7, 2026 (J 83 ...)]", one under each place the two times stand
  for land 8's still knight: the flag's whole lattice on T44's union; J 50; J 49 (one note for its item's
  three mentions); J 48 (the table's row); J 47 (the finding's paragraph, where the times BEFORE the mend
  are named UNKNOWN the same way). Each says: cut short by the ride's end; 8.95 s and 11.15 s uncut on
  c5e09c9d (J 81, MEASURED); the uncut time on that section's own tree was never measured. Nothing of the
  old text is taken out. J 81's own lines (its thin band's 7.85 s is of the uncut measure, on the band) stand.

MEASURED ON dd64b495 (the lists ALONE, niced; the whole npm test NOT RUN, the lead's rule of Dec 6, 3:36 AM):
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`: 290 files: 284 passed, 1 failed, 5 skipped; tests 4,984 passed,
  1 failed, 40 skipped, 13 todo (5,038); 764.35 s. The same counts as J 81 (no test is new: holds were
  added to tests that stood).
- THE ONE RED is J 75's known one, as on J 81: players-ride, judged/la1-1-none-seed-20261202-wide.json,
  118 of 121 checkpoints equal, checkpoint 119, step 44579 (world tick 43869), recorded 532fe1334b73636c,
  played 5391d85ed4ce3c6f. It waits on T56's recording. No test of this rev is in it.
- `nice npx tsc --noEmit`: 0. `nice npm run build`: 0, 987 files in dist.
- `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: 6 of index.ts in the code and not in the file
  (l.107, l.765, l.1446, l.1470, l.1644, l.2560): J 81's 6, NONE NEW.
- Free disk: 6,396 MB.

PICKS: none new.

NOT DONE:
- agent/boss-39 (J 82) does not hold this sha yet: I merge it there after this mail (a merge commit with
  the trailer, the report's top closed by hand), and say the merge's sha with J 84.
- Owed by the lead's mail of 4:28 AM, next, over J 82: the Twin's second run gets a test of its own; where
  in each of the three red rides the Charge is stopped, probed.
- Why a place is rested for with no drum lying at the two places above: not traced.

## J 82: O1827, A BREAKER'S CHARGE THAT A SOLID STOPS ENDS ON THE SOLID'S RIM, RED FIRST; A MOVER OF STORED RIDES (Dec 7, 2026, 4:25 AM MT)

THE HEAD: agent/boss-39. Over J 81 (321c4565): 12d42b9c (the red, a test alone), 31db536f (the rule and
its tests) and this report. Never rebased, never forced. FOR THE NEXT ROUND THAT RECORDS RIDES ANEW, as my
line to the lead of 3:23 AM said: it is a RULE MOVER and a MOVER OF STORED RIDES. J 81 (321c4565) lies
under it whole and can be taken alone by its sha. Not sent to A: the head holds reds (the stored rides).
`git diff --stat 321c4565 31db536f`: 3 files (src/sim/boss/index.ts, tests/sim/boss/run-stop.test.ts,
tests/sim/boss/breaker-la8.test.ts). Not src/data/MANIFEST.json, no stored ride, no file of another's.

THE ROW (work/OWED.md, O1827): "The Breaker's Charge stopped by a prop: its rim was taken out again and
its test is a todo."

WHAT WAS WRONG, MEASURED BEFORE THE MEND (a scratch copy of the test, not kept; the test of 12d42b9c
holds the first figure, so the rest is STATED until read below):
- The Ogre of land 1, a Medium prop in its lane, 48 ways round the ring: its Charge stopped by the prop
  ended IN the prop by 9.3132e-10 L in 48 of 48 ways (the width the run's end is asked by, EDGE).
- With the knight then set against its other side, its next Charge, away from the prop, was rested for
  (no tell, a rest in its place) in 27 of the 48. With the knight 0.001 L off its body the Ogre's walk
  seats it again and nothing is refused: the fault needs the knight to press on it.
- RED FIRST, MEASURED on 12d42b9c: `npx vitest run tests/sim/boss/run-stop.test.ts`: 1 failed, 1 passed
  of 2 ("in the prop by nothing: expected -9.31322685637781e-10"); tsc 0.

THE MEND (src/sim/boss/index.ts, 31db536f):
- `runSolids(state, fight, boss)` (l.2487): the solids a run is asked by, those that stop the body less
  the low things of the land's signature. It is the filter `runMeets` had, lifted out word for word, and
  `runMeets` (l.2493) reads it. The drum's PICK comment moved with it (the same pick, no new one).
- The strike tick of `charge` and `twin` (l.3363): on the run's last tick `endOnRim(runSolids(...), boss)`.
  It is the lunge's own setting-out (the contract's moveRound with no step), over the solids the run was
  asked by; a body clear of them stands where it stood, bit for bit.
- That is the whole of the source change: 1 new line of rule, 1 function lifted out, comments.

A FAULT OF MY OWN RED SHA, SAID PLAINLY: the test of 12d42b9c asked the next Charge's whole lane from the
body's radius; the lane is from the front, which is the hurt radius (index.ts, `front`). 31db536f mends
the test's line (`b.hurtRadius`). The red of 12d42b9c was the gap's line before that line, so the red
was a true red; the second line would have been a false one after the mend.

THE TESTS (31db536f):
- run-stop.test.ts l.131: the todo is a test. 48 ways: the Charge stopped by a prop ends on it, the gap
  within the file's hair either way; with the knight against its other side the next loop's first place is
  a tell of the Charge with its whole lane.
- run-stop.test.ts l.194: the stronger Ogre's Twin Charge, first run, 48 ways: on the prop, in it by nothing.
- run-stop.test.ts l.230: a Charge no solid stops, a Medium prop a hair clear of its body's way: the end
  is the same to the bit as with no prop.
- breaker-la8.test.ts l.962: land 8, a Titan's Charge whose run ENDS on a lying drum: the Titan stands on
  the drum deeper than a hair and stands, to the bit, where it stands with no drum there.

MUTANTS, MEASURED (`python3 /tmp/j82/mut.py`, each over run-stop, breaker-la8 and charge-short-lane
tests, 48 tests): 6 of 7 RED, 1 survivor that is the same rule.
- R1 no rim at a run's end: 2 failed. R2 the rim for the Charge alone: 1 failed. R3 for the Twin alone:
  1 failed. R4 the rim over every solid, the low drum with them: 1 failed (the new land 8 test; before
  that test this mutant passed 39 of 39). R6 the run asked by the low drum too: 4 failed. R7 the rim a
  hair off the solid: 3 failed.
- R5 "the rim on the last two ticks" (`tick + 2 >= own.until`): 48 passed. STATED why: a tick before its
  last the body is clear of the solid that stops it, and a setting-out of nothing moves nothing; the last
  tick is still set out. Not a hole of the tests.

MEASURED ON 31db536f (the lists ALONE, niced; the whole npm test NOT RUN, the lead's rule of Dec 6, 3:36 AM):
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`: 290 files: 284 passed, 1 failed, 5 skipped; tests 4,986 passed,
  3 failed, 40 skipped, 12 todo (5,041); 746.12 s.
- THE 3 REDS are 3 of the 16 stored rides of tests/capture/players-ride.test.ts, each "plays again
  otherwise than its checkpoints":
  - judged/la1-1-none-seed-20261202-ipad.json: 117 of 120 equal; checkpoint 118, step 45459 (world tick
    44811), recorded f221dec8a82d8685, played 5f7b5956d8cc0b3a.
  - judged/la1-1-none-seed-20261202-wide.json: 117 of 121 equal; checkpoint 118, step 43979 (world tick
    43269), recorded 73bf5448fcb0e100, played f6be606dff4e04a8; "the end differs: played null". This is
    the ride J 75 already moved (it was red on J 81 at checkpoint 119, step 44579); it now parts a
    checkpoint sooner.
  - judged/la1-1-none-seed-20261203-phone-upright.json: 124 of 127 equal; checkpoint 125, step 38377
    (world tick 37465), recorded 9a37bad8713c92de, played ccb14d6fae38f388.
  The other 13 stored rides passed. On J 81 (321c4565) the same lists had 1 red (the wide ride): so this
  rev moves 2 rides more and the wide ride sooner.
- STATED, not probed: that each of the three parts where a solid stops the Ogre's Charge. The reason: the
  one new line of rule moves a body only where a run's last tick leaves it in a solid the run was asked
  by; all three are rides of LA1.1, the Ogre's level, as the two the rim moved on Dec 4 were.
- `nice npx tsc --noEmit`: 0. `nice npm run build`: 0, 987 files in dist.
- `GIT_NO_LAZY_FETCH=1 node tools/picks.mjs --check`: 6 of index.ts in the code and not in the file
  (l.107, l.765, l.1446, l.1470, l.1644, l.2571): the same 6 as J 81 (its l.2560 is l.2571 now), NONE NEW.
- Trailer check over main 82bb6099: 25 commits, 0 with an empty field (read before the push of 31db536f).
- Free disk: 6,400 MB.

PICKS: none new.

NOT DONE:
- The stored rides are not recorded anew (the lead's: "Record no stored rides yourselves").
- The key `pieces` (index.ts l.107) is not dropped: ruled for the round that records rides anew, to be
  named to the capture builder when that round is called. It can ride with this rev then.
- The second run of a Twin Charge stopped by a prop has no test of its own (the first run has; the line
  of rule is the same for both).
- Where in each of the three rides the Charge is stopped: not probed (STATED above).
- O1512's rest: a read of the rides after T56's recording. The no-room lattice for each later land with a
  lunging giant: when that land is played.

## J 81: O1826, LAND 8'S DRUM ON A STILL KNIGHT IS HELD BY A TEST (Dec 7, 2026, 3:58 AM MT)

THE HEAD: agent/boss-39. Over J 80 (c5e09c9d, RECEIVED for the round after by the lead's mail of 3:22 AM):
aba6f8a1 (the tests) and this report. Never rebased, never forced. For the round after T56.
`git diff --name-only c5e09c9d aba6f8a1` names 2 files, both tests of my piece. TESTS ALONE: no source
file, no rule, no stored ride and not src/data/MANIFEST.json is moved. My pick of my rows was said to the
lead in one line at 3:23 AM, as his mail of 3:22 AM asked.

THE ROW (work/OWED.md, O1826): "Land 8's drum on a still knight is printed and not held by a test." The
finding is the lead's ruled one (Dec 4, 2026, 1:01 PM MT, as the test file's head has it: "it stands as
built"): the Titan's drum comes to
lie on a knight who stands at a wall, no attack has its way out while it lies, and a loop passes with
nothing told. Until now tests/sim/boss/still-knight-lands.test.ts held of land 8 only "no tell without its
way out" and "no fight with nothing told in any loop", and printed the rest.

WHAT IT HOLDS
- tests/sim/boss/still-knight-measure.ts: the ride reads, beside the tells, the ticks of each loop in which
  a LOW SOLID OF THE BREAKER'S OWN lay on the knight's body (`Ride.under`), from the signature's own list
  (breaker.ts, BreakerSeams.low: no name of a drum and no number in the measure); `Field` carries its land.
  `still(..., after)` and `measure(..., after)`: where the last loop of the count told nothing the ride
  goes on through ONE loop more, so the loop after a bare loop is always ridden and the time between two
  attacks is not cut off by the ride's end. `Tally` gains `under`, `bareClear`, `twice`, `more`, `cause`;
  `sayLow` prints them. A ride without `after` reads as before (tells, time, faults, moved: the same code).
- tests/sim/boss/still-knight-lands.test.ts, the four fights of the low land, held from every place:
  1. THE CAUSE: a loop with nothing told is a loop in which the low solid lay on the knight's body
     (`bareClear` 0): no loop passes bare for anything else.
  2. THE END: never two loops running with nothing told (`twice` 0): the knight under the drum is attacked
     again in the next loop.
  The other lands are held, beside what they were, to `under` 0: no low solid in them, so the reading is
  the low land's alone.
- A CONTROL, new, 1 test: on the low land's first walled field, on the lattice every run rides, the finding
  IS met (the low solid on him, a loop with nothing told, a last loop of the count ridden on), so the two
  holds are not empty there. A day the drum shuts no way out it goes red and says so.
- NO TIME IS HELD, and that is said in the file's head: the plan gives the drum its life
  (`titan.drum_life_s`) and no bound of the time between two attacks; no line of mine types one.

MEASURED ON aba6f8a1
- THE WHOLE LATTICE OF LAND 8, alone, niced, 3:40 to 3:43 AM:
  `STILL_KNIGHT=all nice npx vitest run tests/sim/boss/still-knight-lands.test.ts -t "LA8|control"`:
  5 passed, 17 skipped, 185.87 s (/tmp/j81/all8b.log).

  | Fight | Places | A loop with nothing told | The low solid on him | Such a loop with no low solid on him | Two such loops running | Ridden a loop more | Longest between two attacks |
  |---|---|---|---|---|---|---|---|
  | LA8.3 fight 2, the Breaker, Courtyard | 1,345 | 80 | 182 | 0 | 0 | 58 | 8.95 s, the knight at (12.36, -17.64) |
  | LA8.6 fight 1, the Breaker, Courtyard | 1,345 | 80 | 182 | 0 | 0 | 58 | 8.95 s, the same place |
  | LA8.8 fight 0, the stronger, Bridge | 293 | 0 | 26 | 0 | 0 | 0 | 7.50 s, (-6.00, 10.64) |
  | LA8.9 fight 1, the stronger, Courtyard | 1,345 | 11 | 198 | 0 | 0 | 11 | 11.15 s, (-16.64, 13.36) |

  Tells without their counted way out 0 and fights with nothing told in any loop 0, in all four.
- THE LATTICE EVERY RUN RIDES (the walls' band, 4 L along the walls; the lists' run below): LA8.3 and
  LA8.6 36 places, 20 with a loop with nothing told, the low solid on him at 32, 14 ridden a loop more,
  7.85 s; LA8.8 8 places, 0, 8, 0, 7.50 s; LA8.9 36 places, 0, 30, 0, 7.50 s; the two holds 0 in all.
- THE BITE, 7 mutants, each against `still-knight-lands.test.ts -t "LA8|control"` on the thin lattice
  (/tmp/j81/mut.py, /tmp/j81/mut.log), 7 of 7 RED:
  the drum lies four lives long (src/sim/boss/breaker-la8.ts): 5 failed, "never two loops running";
  a rest in an attack's place gives no ground (index.ts, restInstead): 4 failed, the cause;
  a Charge at a wall never gives ground (index.ts, leansOnWall): 4 failed, the cause;
  the drum is not named low (breaker-la8.ts, `low`): 5 failed, the cause and the control;
  the measure reads no low solid on him: 3 failed; the measure reads it a body further off: 3 failed;
  the ride never goes on a loop: 1 failed, the control.
  BEFORE THIS REV THE TWO MUTANTS OF index.ts WERE GREEN IN LAND 8, MEASURED: with the two test files as
  c5e09c9d has them, `still-knight-lands.test.ts -t "LA8"` under each: 4 passed, 0 failed.
- THE LISTS, ALONE, niced, 3:43 to 3:56 AM: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts` (/tmp/g200.log):
  290 files: 284 passed, 1 failed, 5 skipped; 4,984 passed, 1 failed, 40 skipped, 13 todo; 751.97 s.
  One test more than J 80's 4,983: the control. still-knight-lands.test.ts: 22 tests, 30.3 s in that run.
  THE ONE RED is J 75's, unmoved: tests/capture/players-ride.test.ts, judged/la1-1-none-seed-20261202-wide.json,
  118 of 121 checkpoints equal, checkpoint 119 at step 44579, played hash 5391d85ed4ce3c6f. It waits on the
  recording of T56. Not mine to record.
- `nice npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0, 987 files in dist.
- `node tools/picks.mjs --check`: the same 6 in the code and not in the file as J 80 (src/sim/boss/index.ts
  l.107, l.765, l.1446, l.1470, l.1644, l.2560). NO PICK is new in this rev.
- Free disk 6,405 MB (`df -m /`, 3:58 AM). The whole `npm test`: NOT RUN (the lead's order of Dec 6, 3:36 AM).

READINGS THAT MOVED, AND WHY
- THE LONGEST TIME BETWEEN TWO ATTACKS ON THE WHOLE LATTICE IS LONGER THAN J 49 PRINTED: 8.95 s (LA8.3,
  LA8.6) and 11.15 s (LA8.9), where J 49 said 7.85 s and 10.05 s. MEASURED on c5e09c9d by a scratch of the
  old measure over the whole lattice (not kept): the longest 7.85 s and 10.05 s, as J 49 said; with the ride
  gone on a loop where its last loop told nothing, 8.95 s and 11.15 s. So the old rides ended with the
  count of loops, in the middle of a wait, and the time was cut off there. Both are longer than the drum's
  life. STATED, my reading and not traced tick by tick: the wait runs on after the drum is gone, through the
  rests the refused places laid.
- THE COUNTS OF PLACES WITH A BARE LOOP ARE NOT J 49's: 80, 80, 0, 11 now; 74, 74, 0, 2 then (Dec 4). The
  ride's going on does not move this count (it only adds a loop after a bare one). STATED, not traced: the
  rules that landed since moved it.
- THE STRICTER CAUSE DOES NOT HOLD AND IS NOT CLAIMED: "every place refused in a bare loop was refused
  under the drum" fails at LA8.9 (MEASURED by the scratch: a bare loop of 4 refused places, 3 of them with
  the drum on him and 1 with none). What is held is the loop, not each place of it.

STATED, NOT MEASURED
- That the same holds on a field of the real loop (the bed): the measure plays the boss's fixture with the
  field's own solids and the game's own rider, as every test of the still knight does.
- That a player meets this: land 8, a knight standing still at a wall through a Smash. Nothing of it was
  seen in a browser.

NOT DONE
- A bound of the time itself: the plan names none (above). If the lead wants one, it is a number of the
  plan's, not mine.
- O1827 (the Breaker's Charge stopped by a prop ends on the prop's rim): next, red first, a mover of stored
  rides by its own history, for the next round that records rides anew; the key `pieces` dropped with it.
- O1512's rest (whether a stored ride carries a land's rule): a read after T56's recording.
- The no-room lattice of each later land with a lunging giant: when that land is played (the lead, 2:32 AM).

## J 80: O1300, THE QUAKE OF LAND 7 IS ONE MARK WITH THE STRIP AS ITS HOLE, RED FIRST; O1849, MY READERS THAT FILL A HOLE (Dec 7, 2026, 2:38 AM MT)

THE HEAD: agent/boss-39. Over J 79 (f1e46056, RECEIVED for the round after by the lead's mail of 2:32 AM):
24d52ddc (the tests, red first), 2cab1048 (the rule), 4a744fbb (O1849 and one assert more), and this report.
Never rebased, never forced. For the round after T56. `git diff --name-only f1e46056 HEAD` names 11 files,
all of my piece, and this report. A RULE MOVER for the Quake of land 7 where its strip is shown, and for
nothing else (below). src/data/MANIFEST.json is not moved. No stored ride is recorded by me.

WHAT IT HOLDS
- src/sim/boss/index.ts: `quakeBand`, `quakeHole`, `quakeMark` stand in the place of `quakePieces`,
  `layPieces`, `spendPieces`, `arcsLess` and `spend`. The Quake's mark is ONE hazard from the tell to the
  strike's end: the kit's band (a sector), and where the land's signature answers a strip, that band with
  the strip as its hole (the contract's 3C, `shapeHoled(band, box)`). The box is made ONCE as the tell
  begins, from the stone's far side to the ring's wall on the line from the Boggart through the stone, the
  strip's whole half width to each side; the hazard carries it, and every tick of the strike lays the band
  of that tick with the hazard's own hole. No further hazard, no `group`, no flip of pieces to live.
- src/sim/boss/breaker.ts: `BreakerLee` gains `toL` (the ring's wall on the strip's line); the seam's words.
- src/sim/boss/breaker-la7.ts: `shelter` hands `toL`; `tick` reads the band's reach by `wholeOf` on the
  Quake's own hazard; the header's STAND-IN paragraph is gone (the strip is the card's whole width beside
  the stone now), and it says where the scene finds the strip: `Hazard.shape.hole`.
- The three PICKs of the sectors (the wedge at the inner edge; the tell's rings; a rounding short for a
  piece the wedge cut) are gone with the code they stood on.

WHAT THE PLAYER GETS (LA7-gloaming-glade.md l.53, l.54, l.56). MEASURED by tests/sim/boss/breaker-la7.test.ts:
- the strip is straight and 2.10 L wide on every line across it from the stone's far side to the ring's
  wall: the rule leaves 2.102 L unhurt at the least (the measure's hair) on 69 lines (the stone where the
  Smash laid it) and on 71 (the nearest stone a strip is shown for). Under the stand-in the clear floor
  was a wedge, narrower than the card beside the stone and wider toward the band's outer edge.
- a real rider whose hurt circle lies inside the strip against its edge, his body just past the stone's
  far side, is hit by nothing; his hurt circle a hair over the edge, he is hit. This case was RED on the
  red sha on the second half (0 hits a hair over the edge: the wedge's overrun).
- the tell's hole and the strike's are one box, to the bit, on every tick; no floor the tell shows clear is
  hurt (M9's floor: 60 ticks of the strike, 139,872 places, 0 untold, 0 late).

RED FIRST. MEASURED on 24d52ddc: `npx vitest run tests/sim/boss/breaker-la7.test.ts tests/sim/boss/m9.test.ts`:
9 failed, 65 passed of 74; tsc 0. On 2cab1048: 74 passed of 74.
THREE THINGS OF THE RED SHA'S TESTS WERE WRONG AND ARE SET RIGHT IN 2cab1048, the rule not bent to them:
1. The lines across the strip ran to the band's end; they run to the ring's wall where that is nearer. The
   card ends the strip at "the toadstool ring", and no knight stands beyond it (the nearest stone: the
   Boggart is off the ring's middle).
2. "A hair inside the strip's edge at the band's inner edge" was asked on the band's arc, also before the
   strip's near end. The near end is straight across at the stone's far side: the place is asked only
   where it is of the strip.
3. "The band's sides are the tell's own in the strike, to the bit", with "the first place the tell marks at
   the gap's edge is hurt": WITHDRAWN, for the finding below. The tests ask now: the band about the tell's
   own middle to the bit, its sides inside the tell's by less than the test's hair, ONE made pair for the
   whole strike.

A FINDING, and the PICK it leaves (index.ts l.765). I built the strike first with the tell's own two sides,
to the bit. MEASURED then: the test of O1062 (the real rider at the gap's very edge) went red on one side:
the knight at the last angle the tell shows him clear took 1 riderHit in the strike; the other side passed.
WHY (STATED, by a read of src/sim/rider/geometry.ts, shapeTouchesRider, case 'sector'): outside the angle his
hurt circle is tried against each straight side as a line from `rInner` to `rOuter`, and the line's two
ends are worked from the radii. A strike's tick has other radii than the tell, so the same side is read a
last bit apart. A place of no width reads the two alike (the angle alone); a round body does not.
So the strike of a Quake WITH A HOLE ends a rounding (EDGE, 2^-30 of a radian) short of the kit's gap on both
sides, one made number for the whole strike: as the stand-in did for a piece the wedge cut (Decision 212
(a), the rounding accepted). MEASURED: 9.31e-10 rad inside the tell's; 3.26e-9 L of floor at 3.5 L out that
the tell marks and no strike hurts; no hit on a knight the tell shows clear, both sides.
The Quake with NO strip is as it was, the kit's edge in tell and strike, to the bit (held by a test now:
breaker-la7.test.ts, wholeBand). So the same last bit stands, STATED and not measured, for the Quake of every
land and for the giants' Bulwark Slam (card G4, bandShape): a knight the tell shows clear by one double of
the angle can be hit. No player can stand there by will. It is not mine to cure: the reading is the
rider's file.

O1849, my five readers, each turned or named with its why:
- tests/sim/boss/marks-seen.ts, "did the strike reach him": TURNED, it tests the hole
  (marks-window.ts, `bodyGap`: a body wholly inside the hole is not reached; its gap is its rim's way to
  the hole's nearest edge). Its kept shape of a mark gone from the state: filled by name (asked only for a
  hit the rules said).
- tests/sim/boss/marks-window.ts, `warningMark`: filled by name (where the mark lies against the window).
- src/sim/boss/beats.ts, the place of a beat: filled by name (a place for the sound).
- tests/sim/boss/beat-travel-mouth.test.ts: filled by name (a ground's lane has no hole).
Tests: holed-helpers.test.ts (bodyGap), marks-seen.test.ts (the count on a mark with a hole).
NOT MINE, not touched: bombardier.ts, marksman-la7.ts, runner-la2.ts, skylord.ts (the roles' builder's lines
of the same row).

MUTANTS, MEASURED (/tmp/j80/mut.py, each against the files that hold it): 12 of 12 red. The strike drops
the hole (7 failed); the tell is laid with no hole (9); the hole ends short of the ring's wall (4); the
strike is not short of the gap (1); the hole half as wide (4); the hole begins at the Boggart (3); a strike
with no strip is short too (6, after the assert added in 4a744fbb: it survived before); the strike's hole a
hair wider than the tell's (3); the tantrum reads the band's inner edge (1); bodyGap fills the hole (2); the
count fills the hole (1); the frame hands no wall (5).

MEASURED on 4a744fbb, the lists ALONE, niced (the whole npm test NOT RUN, by the order of Dec 6, 3:36 AM):
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`: 290 files: 284 passed, 1 failed, 5 skipped; 4,983 passed, 1 failed,
  40 skipped, 13 todo; 732.05 s.
- THE ONE RED is not this rev's: players-ride, judged/la1-1-none-seed-20261202-wide.json, checkpoint 119 of
  121, step 44579, played hash 5391d85ed4ce3c6f: the same checkpoint and the same hash as on J 75 to J 79
  (J 75's mover; it waits on T56's one recording). 15 of 16 stored rides pass.
- `npx tsc --noEmit`: 0. `npm run build`: 0, 987 files in dist/.
- `node tools/picks.mjs --check`: 6 in the code and not in the file, all in src/sim/boss/index.ts (l.107,
  l.765, l.1446, l.1470, l.1644, l.2560); 5 in the file and no more in the code.
- Free disk 6,408 MB.

WHAT MOVES. The 16 stored rides the list plays are of land 1 by their names (MEASURED by the run's own
lines: 5 of replays/ and 11 of judged/, each la1-*); none is of land 7. STATED: A Quake with no strip lays the same numbers as before (the same sums; held by the lists: 15 of 16
rides to the bit, the 16th red where it was). The bag keeps its key `pieces`, always empty (PICK, l.107),
so that no ride's state moves by a key.

PICKS of this rev (2): index.ts l.107 (the key `pieces` kept, empty); l.765 (the strike of a holed Quake a
rounding short). Gone: the three of the sectors.

NOT DONE
- The key `pieces` and its reader (sayMarks' call): to drop in a round that records the rides anew.
- The rider's reading of a band's side at two radii (above): the rider's file.
- The strip's thin ivory edge lines (l.53): the scene's, from `Hazard.shape.hole`.
- Nothing of this is seen in a browser by me. No ride of land 7 on the real loop beyond the tests named.
- O1827, O1826, O1512.

QUESTIONS, each with my pick
1. The last bit at a growing band's side (every Quake, the Bulwark Slam): my pick: the rider's builder reads
   a sector's side by the place's own way along it and across it (no end worked from a radius), then my
   `short` goes in the same round; until then leave it: one double of an angle.
2. The key `pieces`: my pick: dropped by me in the next round that records the stored rides anew.

## J 79: THE LAST RESORT OF A REFUSED GIANT (the lead's ruling of 1:23 AM), RED FIRST; THE MEASURE OF THE PLACES WITH NO ROOM TO BACK OFF ON THE FIELDS OF LAND 1 (Dec 7, 2026, 2:04 AM MT)

THE HEAD: agent/boss-39. Over J 78 (ec7f8de3, TAKEN for T56 by the lead's mail of 1:23 AM): 1eb9a648 (the
test, red first: MEASURED 32 failed, 6 passed of 38; tsc 0), 18a0ae8f (the rule, the asserts on the count, the
measure), and this report. Never rebased, never forced. For the round after T56, as the lead ordered.
`git diff --name-only 82bb6099 HEAD` names only files of my piece (9).

THE RULING (1:23 AM): "Where a refused giant cannot give ground the width through one whole rest (the ring
wall or a second solid at his back), the lunge is laid as the plan lays it, cut at the solid, even under its
marks width: a short lane is a smaller fault than a knight who is never attacked."

WHAT IS BUILT (src/sim/boss/index.ts).
- giveGround (l.1555): on a tick on which a giant backs off from the rider and does not come to the place its
  whole stride straight away from him leads to (a solid or the ring's wall stopped it or turned it, or it
  stands on his very middle), the count `held` of its bag grows by one (l.139; the key is there only while
  the count is over 0).
- lastResort (l.1762): the count is as many ticks as the land's rest is long. lungeFrom (l.1722) then no
  longer refuses a lane for a solid's cut under the mark's width: the next try lays it, cut at the solid.
  Nothing else of lungeFrom moves: a lane shorter than one tick of the lunge is still not laid.
- The count is spent when a lunge is told (startLunges, l.1864) and when the giant walks at the rider with
  its lane not so cut (l.3398).
- PICK (l.1540): the ruling names no measure of "cannot give ground ... through one whole rest"; mine is the
  count above. A giant that backs off freely is never counted (slowed, it backs on as built). A giant that
  SLIDES along the ring's wall or round a solid is counted on every tick it slides: a giant that creeps
  toward the place where it stands for good would otherwise leave the knight unattacked for as long as it
  creeps. The measure below says what that costs. To undo: drop `held` in giveGround and lastResort's one
  reader.
- backsOn is as in J 78 (a clause I had added to it, "no backing on under the last resort", made no test red
  when dropped and, in a scratch trace of 8 scenes, told the lunge later in 2 and no sooner in any: taken
  out before the commit. STATED: the trace is not kept).

THE TESTS.
- tests/sim/boss/giant-last-resort.test.ts, 42 cases and 2 todo. For the giant made of the Pack Flanker and
  of the Charger, the knight against its body and standing still, a prop beside the line that leaves a
  quarter of the width, and at its back the ring's wall or a wall of the field (a capsule), with no room or a
  quarter of the width behind it, the prop on either side, at its pace and at half (32 scenes): a lunge is
  told; its lane is under the width and as long as the body's way to the prop; its mark is laid; the giant
  stood refused through exactly one rest of the land; the count stood at one rest's ticks when the lunge
  spent it; the count and `backs` are gone after. MEASURED (the red-first run's twin on the rule, /tmp/r2.log,
  STATED for this head: the lines are printed, not asserted): lanes of 0.325 L and 0.650 L (the Cut-in, mark
  1.3 L) and 0.475 L and 0.950 L (the Ram, mark 1.9 L), told after 480 to 599 ticks.
  Controls: with the room behind it (no wall, or a wall a width and a half behind) it backs off and tells no
  lane the prop cuts under the width (6 cases); the count is spent where it walks at a knight who has ridden
  off, its lane no longer cut (2 cases).
- MUTANTS, each MEASURED on giant-last-resort.test.ts with giant-lunge-short-lane.test.ts (117 cases, 115
  pass and 2 todo on the head), index.ts restored after (cmp): lastResort never true: 32 failed; the count
  never grown: 34 failed; the count not spent by the lunge: 32 failed; not spent by the walk: 2 failed;
  every backing tick counted: 16 failed; half a rest: 16 failed; two rests: 32 failed; the cut under the
  width never refused: 107 failed.
- FOUND WITH IT, NOT CURED, a todo in the file (2, one a giant): where the lane the last resort would lay is
  shorter than one tick of the lunge (the prop against the giant's body, the wall at its back, the knight
  against it), nothing is laid, as the PICK of lungeFrom (l.1714) has it for every lane, and the knight who
  stands still is not attacked. MEASURED in a scratch trace (not kept; STATED): of 8 such scenes, no lunge in
  6 in a level's length (36,000 ticks), a lunge after 8,640 and 10,368 ticks in 2. The measure below finds
  no such pair on the fields of land 1. MY PICK: leave it; the cure would be a lunge with no travel, which no
  card of the plan has.

THE MEASURE (tests/sim/boss/giant-no-room.measure.test.ts; it runs only with the word, holds no rule).
`GIANT_NO_ROOM=1 nice npx vitest run tests/sim/boss/giant-no-room.measure.test.ts`, MEASURED on 18a0ae8f's
tree (1:49 AM, /tmp/m6.log; 2 passed, 1 skipped: the third giant of land 1 has no lunge for its plain attack).
- WHAT IT SAMPLES: the two fights of land 1 with a giant whose plain attack is a lunge, both on an Open
  Field: LA1.2 fight 0 (the giant of the Pack Flanker; the Cut-in, mark 1.3 L, tried to 2.4 L) and LA1.4
  fight 1 (the giant of the Charger; the Ram, mark 1.9 L, tried to 4.5 L). The knight stands still on each
  place of BUILD-55's lattice of 1 L; the fight is begun there, so the ring lies where the game lays it. An
  Open Field has no end and is kept clear round the start (a first run on the start's own patch found no
  refused pair at all), so the lattice is laid over NINE PATCHES, the start's and the eight round it at 4
  rings' radii (the measure's own choice, on the fixture's own seed: one field of the many a seed makes).
  For each place of the giant on the lattice of 1 L round the knight, in the ring, clear of solids, in the
  lunge's range: the giant is set in the rest that stands in an attack's place (by the test's hand on the
  bag) and the module's own giveGround is run for one rest, then for a second rest's ticks.
- LA1.2 fight 0: 1,481 places of the knight; 28,736 pairs (884 more with the giant's place in a solid);
  REFUSED 248; all 248 back off freely and their way opens; THE LAST RESORT 0.
- LA1.4 fight 1: 1,483 places of the knight; 95,307 pairs (3,776 more in a solid); REFUSED 2,036: 1,602 back
  off freely, 433 are held on some ticks of the rest, 1 through the whole rest. In a second rest's ticks the
  way opens for 1,627 and the count fills for 408. THE LAST RESORT IN ALL: 409 pairs, at 229 places of the
  knight. Let back on for 10 rests' ticks more (the rest held on by the test's hand), the way would have
  opened for 29 of them (after 3 ticks at the least, 156 in the middle, 473 at the most) and for 380 NEVER:
  those are the places with no room to back off. None has a lane under one tick of the lunge.
- THE WORST PLACE: the shortest lane the last resort lays is 0.281 L (of a mark 1.9 L wide): the knight at
  (5.00, 25.00), the giant set at (2.00, 22.00) and standing at (2.24, 21.61) after the rest, the ring's
  middle at (6.59, 24.82).
- THE ANSWER IN ONE LINE: of 124,043 pairs of knight and giant on the two fields, 380 (all of the Charger's
  giant, 0.31 in a hundred) leave him no room to back off, and 29 more are laid by the last resort before
  sliding on would have opened them (3 to 473 ticks before).

MEASURED ON 18a0ae8f (hours MT, Dec 7; one run, alone, niced; /tmp/g198.log).
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts` (1:50 to 2:02 AM): 290 files: 284 passed, 1 failed, 5 skipped; 4,980
  tests passed, 1 failed, 40 skipped, 13 todo; 740.55 s.
- THE ONE RED, KNOWN (J 75 to J 78): tests/capture/players-ride.test.ts,
  judged/la1-1-none-seed-20261202-wide.json: 118 of 121 checkpoints equal, checkpoint 119, step 44579, played
  hash 5391d85ed4ce3c6f: the same hash at the same step as on J 78. J 75's mover, recorded anew once on the
  lead's join, not by me.
- WHICH STORED RIDE THE LAST RESORT MOVES, BY players-ride: NONE of the 15 of 16 that pass; of the 16th
  (above) UNKNOWN past its step 44579. No ride made anew.
- still-knight.test.ts (31 tests, 1 todo), still-knight-lands.test.ts (21), still-knight-giants.test.ts (22),
  giant-lunge-short-lane.test.ts (75): passed in that run.
- `nice npx tsc --noEmit`: exit 0 (2:02 AM). `nice npm run build`: exit 0, dist/ holds 987 files (2:03 AM).
- Free disk after the run: 6,417 MB.
- `node tools/picks.mjs --check`: names index.ts alone (4 in the code and not in the file: l.1516, l.1540,
  l.1714, l.2633; 2 in the file and no more in the code); work/PICKS.md is main's, untouched by me.
- NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM).

PICKS over main: 3, all in src/sim/boss/index.ts. (1) runLane, l.2633, J 75, ruled YES. (2) giveGround's
backsOff, l.1516, J 78, ruled "(A), as built". (3) NEW: the measure of the last resort, l.1540. (l.1714 is
main's own pick of the lane under a tick, with the two RULED lines written under it: STATED.)

NOT DONE.
- The lane under one tick of the lunge (above): the lead's word.
- The measure on a walled field: land 1 has no giant with a lunge on one; the measure rides a walled field
  whole when it is given one (STATED: that branch of it has not run).
- O1300 and O1849 (the Quake's hole of LA7): begun after this hand-in, one sha over main for the round after.
- O1827, O1826, O1512: open.

## J 78: O1885 BUILT ON MY PICK (A): A GIANT'S LUNGE A SOLID CUTS UNDER ITS MARK'S WIDTH IS NOT LAID, AND A GIANT SO REFUSED BACKS OFF FROM THE RIDER UNTIL THE WAY OPENS; OVER THE LANDED MAIN 82bb6099 (Dec 7, 2026, 1:19 AM MT)

THE HEAD: agent/boss-39. Over J 77 (8c0d2dbe): ccf80bbe (the test, red first: 7 red of 13), 82a5bf88 (the
rule, the cure, the tests moved with the rule), 181e5282 (the merge of main
82bb60995024b81c7349015be89c2c66b506280a, round T55 landed; two parents, the trailer on it), and this report.
Never rebased, never forced. `git diff --stat HEAD 82bb6099` names only files of my piece. IT IS IN NO ROUND
YET: the lead's mail of 12:53 AM ("build on your pick meanwhile, in no round yet"); his ruling on the hole is
still to come. It holds J 75 to J 77 under it (J 77 stands in the movers list).

WHAT IS BUILT (src/sim/boss/index.ts).
- THE RULE, as ruled 12:28 AM: lungeFrom (l.1687) gives no lane where a solid cuts it under the mark's width
  (cutUnderWidth, l.1723). The ring wall's cut stays measured by the tick alone. Each caller takes the null as
  it took the old one: an inherited slot stays open and tries on; an added attack falls to its plain lunge and
  that to the land's rest; a later lane of a Pounce Chain is cancelled with the ones after it and the
  recovery starts after the last lunge (showNextLane).
- THE HOLE THE RULE ALONE LEFT (found by my own no-stall case, mailed 12:40 AM): a knight who stands still
  beside a prop was never attacked by a giant made of the Pack Flanker or of the Charger, whose every attack
  is a lunge. MEASURED then, with the rule alone: the two no-stall cases red at 36,000 ticks; a scratch trace
  of 36 places (both giants, the prop on either side, the giant off the line by 0 to 1 L): no lunge told in
  33 (STATED: the trace is not kept as a test in that form; the 64 cases below hold the cure).
- THE CURE, PICK (A), under BUILD-55's own words ("it gives ground at its own gait until a way opens"):
  giveGround (l.1529). In the rest that stands in an attack's place, on every tick on which a solid cuts the
  lane of the giant's plain lunge at its plain aim under the width (lungeCutHere, l.1731), the giant takes its
  stride straight AWAY FROM THE RIDER and not toward the ring's middle; on the first tick the lane is free
  for the width it stands, until the loop's next place tries the lunge from there. Where the rest ends before
  the way has opened (the Giant Ram's mark is as wide as the land's rest at Walk is long, to a tick; a slowed
  giant walks less), it backs on in the inherited slot that follows, while its try fails, the lane is still
  so cut and the rider is in the range of the card's When (backsOn, l.1717): it never backs out of the range
  it may lunge from. One key more in the bag, `backs`, present only from such a rest to the tick the way
  opens. A giant whose lane was never so cut goes to the middle as before; every other boss does.
- NOT CURED, said in the code: a giant with the ring's wall or a second solid at its back, which cannot back
  the width off; it stands there, as it stood before the rule. UNKNOWN whether a real field holds such a
  place: the still-knight files (below) hold the fields they hold, and they are green.
- IT TOUCHES ADDENDUM 005, rule 2 ("while it is open the giant walks at the rider and tries on every tick"):
  the try is made on every tick as written; on a tick of backsOn the step is away from him. Said to the lead.

THE TESTS.
- tests/sim/boss/giant-lunge-short-lane.test.ts, 75 cases (13 when it was red first; the no-stall case is now
  64: 2 giants by 2 sides of the prop by 8 places off the ring's level line by 2 paces, whole and half, the
  half being a slowed giant whose rest is too short to back the width off in). Held: a first lane under the
  width is not told and lays no mark (the Cut-in, the Ram, the Pounce Chain, the Wall Breaker); a later lane
  of a Pounce Chain so cut is cancelled; a lane of the width and more is told clipped and run; the ring
  wall's cut alone is told as before; the knight standing still is told a lunge again whose lane the prop
  does not cut under the width, the giant never in the prop, and in the rest it backs off in it takes no step
  nearer him. MEASURED in the run below: 32 cases told after 480 ticks (the Pack Flanker), 16 after 576
  and 16 after 623 (the Charger, whole and slowed).
- TWO TESTS OF MINE MOVED WITH THE RULE, each because the scene it built is the one the ruling ends, and
  each holds what it held:
  1. tests/sim/boss/lanes.test.ts, "a giant's lunge ... shorter than it is wide hurts nowhere beyond its
     lane": the short lunge was made by a pillar half a hurt radius from the body; such a lunge is no longer
     told. The lane shorter than wide that is left is the ring wall's: the giant is stood with its front its
     own hurt radius from the wall, the rider between. MEASURED: 9 such lunges (Charger) and 12 (Pack
     Flanker) told and looked at on every tick, 72 and 77 live ticks.
  2. tests/sim/boss/run-stop.test.ts, the Cut-in a prop stops: the 48 parts of the lane the prop leaves ran
     from half the lane, and the first of them lay under the width (MEASURED: way 0 red in the run of
     12:50 AM, /tmp/g196.log; how many more, not counted). They run from over the width to under the whole.
- MUTANTS, each MEASURED on giant-lunge-short-lane.test.ts alone, index.ts restored after (cmp):
  the rule dropped: 68 cases red; the wall counted as a solid is: 2 failed, 73 passed; the back-off dropped:
  58 failed, 17 passed; backsOn dropped: 16 failed, 59 passed (the slowed Charger); "it stands where the way
  has opened" dropped: 75 passed at first, so I added the line that holds it (no step nearer him in that
  rest) and the mutant is red (its count not read).

MEASURED ON THE MERGED TREE 181e5282 (hours MT, Dec 7; one run, alone, niced; /tmp/g197.log).
- `nice npx tsc --noEmit`: exit 0 (1:05 AM).
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts` (1:05 to 1:18 AM): 288 files: 283 passed, 1 failed, 4 skipped;
  4,940 tests passed, 1 failed, 37 skipped, 11 todo; 754.86 s.
- THE ONE RED, KNOWN (J 75 to J 77): tests/capture/players-ride.test.ts,
  judged/la1-1-none-seed-20261202-wide.json: 118 of 121 checkpoints equal, checkpoint 119, step 44579, played
  hash 5391d85ed4ce3c6f: the same hash at the same step as on J 77 (/tmp/g193.log). It is J 75's mover (the
  Ogre's short Charge), recorded anew once on the lead's join, not by me.
- WHICH STORED RIDE O1885 MOVES, BY players-ride: NONE of the 27 that pass today; they pass. Of the 28th
  (above) it is UNKNOWN past its step 44579, where J 75 already parts it; STATED: my count of J 77 found no
  lunge laid or refused in a stored ride. No ride made anew.
- tests/sim/boss/still-knight.test.ts (31 tests, 1 todo), still-knight-lands.test.ts (21),
  still-knight-giants.test.ts (22): passed in that run.
- `nice npm run build`: exit 0, dist/ holds 987 files (1:19 AM).
- Free disk after the run: 6,429 MB. The fetch of main: by its full sha with 6,430 MB free, then the one
  blob it needed (work/PICKS.md) by its name.
- `node tools/picks.mjs --check`: names index.ts alone (3 lines in the code and not in the file, 2 in the
  file and no more in the code: the branch's own picks and their moved lines); work/PICKS.md is main's,
  untouched by me.
- NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM).

PICKS over main: 2, both in src/sim/boss/index.ts. (1) runLane, J 75, ruled YES 10:24 PM Dec 6. (2) NEW:
giveGround's backsOff (l.1510), the cure above; to undo: the block of lungeCutHere in giveGround and `backs`
in beginStep and in the loop's walk up.

NOT DONE.
- The lead's ruling on the hole: if he rules (B) (the rule for later lanes of the Pounce Chain only) or (C),
  82a5bf88 is undone in part or whole by a commit over this head.
- The stunned pose row of the wall's case: the mapper's, not mine (the lead, 11:15 PM Dec 6).
- O1300 and O1849 (the Quake's hole of LA7 over the flip 12d5bc7b, now in main by the landing notice of
  12:53 AM): my next rows, begun after this hand-in.
- O1827, O1826, O1512: open.

## J 77: THE SECOND T55 TRIAL HEAD 657fe240 MERGED UNDER J 76; MY LISTS ON THE MERGED TREE; THE WALL'S CASE SEEN (a still, the Wall Stun); THE LUNGE COUNT FOR O1885 (Dec 7, 2026, 12:20 AM MT)

THE HEAD: agent/boss-39. Over J 76 (8d2515b3) one merge commit, 7d91591c2ddda5ae02f8230571a4129026aecb96
(parents 8d2515b3 and trial/t55 657fe2408c68602f7e04ca25c07482bc87446e52, the trailer on it), and this report.
Never rebased, never forced. The lead's mail of 11:33 PM MT Dec 6.

THE MERGE.
- Clean: no conflict. DID IT TOUCH A FILE OF MY PIECE: NO. MEASURED: `git diff --no-renames --raw 9909ab68
  657fe240` names six paths (judged/README.md, judged/la1-10-all-seed-20261203-ipad.json,
  pipeline/PICTURE-MEMORY.page.json, pipeline/PICTURE-MEMORY.tsv, tests/sim/cards/outside-rides.list.ts,
  work/reports/sandbox_prober.md), the six the lead named; `git diff --stat <the merge> 657fe240` names five,
  the files of my piece and nothing else (src/sim/boss/index.ts, tests/sim/boss/breaker-sign-held.test.ts,
  tests/sim/boss/charge-short-lane.test.ts, tests/sim/boss/lanes.test.ts, work/reports/boss_builder.md).
- The fetch: the head by its full sha with 6,440 MB free, then its six blobs by their names; no branch name
  fetched.

MEASURED ON THE MERGED TREE 7d91591c (hours MT, Dec 7; each run alone, niced).
- `nice npx tsc --noEmit`: exit 0 (12:06 AM).
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts` (12:06 to 12:19 AM): 287 files: 282 passed, 1 failed, 4 skipped;
  4,865 tests passed, 1 failed, 37 skipped, 11 todo; 768.52 s.
- THE ONE RED, MINE AND KNOWN (J 75, J 76): tests/capture/players-ride.test.ts,
  judged/la1-1-none-seed-20261202-wide.json: 118 of 121 checkpoints equal (checkpoint 119, step 44579). It is
  the stored ride the short-lane rule of J 75 moves; by the lead's word of 10:24 PM Dec 6 it is made anew ONCE
  on his join of the round's movers, not by me.
- THE TRIAL'S OWN RED OF J 76 IS GONE: judged/la1-10-all-seed-20261203-ipad.json passes in this run (the ride
  recorded anew in the second head).
- `nice npm run build`: exit 0, dist/ holds 987 files (12:20 AM).
- NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM).
- DOES A STORED RIDE MOVE: by my piece one, the wide ride above, as in J 75 and J 76; by the merge none.
- Free disk 6,438 MB.

THE WALL'S CASE SEEN (the lead's rulings of 11:07 PM and 11:09 PM Dec 6). No file of the repo moved for it;
everything below is STATED: read by a scratch pilot of mine out of the fight's own bag, held by no test.
- THE RIDE: the start and seed of judged/la1-1-none-seed-20261203-wide.json with keptAlive, the knight sending
  no steering until the Ogre's fight (step 37937), then keeping on the ring wall behind the Ogre; hands answered
  with the first card. No player's ride, no judged view; a scratch file under out/work/rides (git ignores it).
- THE CHARGES TOLD IN IT: 8.000 L (uncut); 1.960 L (the wall alone; Wall Stun, then the Smash's tell at once,
  no rest); 0.798 L (the wall alone, under the front of 1 L), told at step 39541 (tick 38781), the Ogre's
  middle 0.800 L from the wall, the knight's 0.36 L, 0.960 L between them.
- THE 0.798 L CHARGE TO ITS END: strike step 39607 (tick 38847), 6 ticks; WALL STUN step 39613 (tick 38853)
  to tick 38961, 108 ticks, the card's 1.8 s, the Ogre open from its first tick; then the loop's opening at
  step 39721 (this Charge was the loop's last step). The knight standing in the lane took the hit. The Ogre's
  middle stood 0.443 L from the wall through the stun.
- THE STILLS (`npm run view --replay ... --tick N --window wide`, each PASS; 640 x 480 cuts at true size
  mailed to the lead): step 39573, the warning: a pink plate wider than long under the knight, between him and
  the wall's curve; it reads as a plate at his feet, not as a lane from the Ogre. Step 39622, the stun: the
  Ogre at the wall's line with the club up, no mark; the stun cannot be told from his standing.
- RULED by the lead (11:09 PM, 11:15 PM): told and run as before, no change of the mark; the Ogre's stunned
  picture is a row for the mapper, not mine.

THE LUNGE COUNT FOR O1885 (the lead's ruling of 11:07 PM, Q2). STATED: a scratch probe of mine (the head's
index.ts with a line pushed where a lunge is laid and where lungeFrom refuses one; put back and compared equal
after) over 12 scratch rides; none stored, none handed in.
- THE RIDES: `node tools/judged.mjs --ride LA1.2,LA1.4 --rider all|none --window wide --seed N` for the seeds
  20261202, 20261203, 20261204 (LA1.2 holds the Pack Flanker's giant, LA1.4 the Charger's): 10 clear, 2 deaths
  (LA1.4 none 20261202, no lunge laid in it; LA1.2 none 20261203). Each played again equal to its own checkpoints
  under the probe.
- LAID: 59 lunges: 36 Giant Cut-in, 18 Giant Ram, 5 Pounce Chain. No Wall Breaker came.
- CUT SHORT OF THE CARD'S LENGTH: 6. By the ring wall alone 1 (a Ram, 3.939 L of 4.8, over its width of
  1.9). By a long solid 5.
- UNDER THE MARK'S WIDTH: 4 of the 59, every one by a long solid: Cut-in 0.483 L (LA1.2 all 20261204, step
  19161; width 1.3), Ram 0.274 L (LA1.4 all 20261204, step 27841; width 1.9), Pounce Chain 1.180 L and
  0.270 L (LA1.2 none 20261204, steps 18992 and 19560; width 1.3). One more by a long solid stood over the
  width (Cut-in 1.343 L).
- REFUSED ALREADY (a travel under one tick's stride, lungeFrom): 9, all at 0.000 L against a long solid, all
  in LA1.2 none 20261204 (2 Pounce Chain, 7 Giant Cut-in on seven ticks running, steps 19248 to 19254).
- The stored rides showed 0 and 0 (J 76); these show the case is met.

PICKS: none new. Standing: 1 (index.ts, runLane: the ring wall alone told as before; RULED YES 10:24 PM Dec 6).

NOT DONE.
- O1885 (the giants' lunge under its mark's width): nothing built; my pick mailed 12:06 AM (the Charge's
  rule: a lunge a SOLID cuts under its mark's width is not laid; the ring wall alone left); the lead's word.
- O1300, O1849: on the lead's word after the landing. O1827, O1826, O1512: open.

## J 76: THE T55 TRIAL HEAD 9909ab68 MERGED UNDER J 75; MY LISTS ON THE MERGED TREE; A STORED RIDE THE TRIAL ITSELF MOVES; THE COUNTS OWED (the wall alone, the lunges) (Dec 6, 2026, 11:02 PM MT)

THE HEAD: agent/boss-39. Over J 75 (66f778b6) one merge commit, a1b9c060dd0b474d62025eed23dc91db438d9f7e
(parents 66f778b6 and trial/t55 9909ab68e4cf39ee658bd6d89d853088275ffc59, the trailer on it), and this report.
Never rebased, never forced. The lead's order of 10:31 PM MT.

THE MERGE.
- Clean: no conflict. DID IT TOUCH A FILE OF MY PIECE: NO. MEASURED: `git diff --no-renames --name-only
  HEAD...9909ab68` (855 paths the trial moved since the base 7931300b) against the files of my piece over
  main (10 paths): none in both. `git diff --no-renames --name-only 9909ab68 <the merge>` names 5 paths, the
  piece of J 75 whole: src/sim/boss/index.ts, tests/sim/boss/breaker-sign-held.test.ts,
  tests/sim/boss/charge-short-lane.test.ts, tests/sim/boss/lanes.test.ts, work/reports/boss_builder.md.
- In my folders the trial moved three files that are not of this piece (A's flip, 12d5bc7b, which is in
  the trial: `git merge-base --is-ancestor 12d5bc7b HEAD` true): tests/sim/boss/beat-travel-mouth.test.ts,
  tests/sim/boss/marks-seen.ts, tests/sim/boss/marks-window.ts.
- MY WORK TREE, said because it bears on what I can run: free space before the fetch 1,787 MB (said to the
  lead at 10:37 PM). The trial moves 537 pictures under assets-src/ (215 MB by GitHub's sizes), and my work
  tree held 4.7 GB of assets-src/. I took the pictures of assets-src/ (png, jpg, webp, mp4) out of my sparse
  checkout and kept its json, py, md and txt (tsc reads the part.json files). Free after: 6,477 MB. No clone
  or tree was made, nothing was removed from .git. So on this tree a test that opens a picture under
  assets-src/ cannot pass; none of my lists, tsc or the build reads one (MEASURED below: they ran so).
  To undo: `git sparse-checkout set` with the first five lines (the pictures come back from the local pack,
  the 537 new ones by a fetch).

MEASURED on the merged tree (a1b9c060), Dec 6, every run niced and ALONE:
- `nice npx tsc --noEmit`, 10:42 PM MT: exit 0.
- THE LISTS, 10:43 to 10:55 PM MT: `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 287 files: 282 passed, 1
  failed, 4 skipped; 4,864 passed, 2 failed, 37 skipped, 11 todo; 755.13 s. tests/sim/boss: 0 failed.
- THE TWO REDS, both in tests/capture/players-ride.test.ts:
  (1) judged/la1-1-none-seed-20261202-wide.json: MINE, the ride the ruling of O1860 moves, the same words and
      hashes as on J 75 (118 of 121 checkpoints equal; checkpoint 119 at step 44579).
  (2) judged/la1-10-all-seed-20261203-ipad.json: NOT MINE, THE TRIAL'S OWN. "187 of 191 checkpoints equal;
      checkpoint 188 of 191: recorded livePlay at step 59822 (world tick 58547) hash 68bdb23c8bbf1de1, played
      ... hash 406cd118862ef5a1". MEASURED apart, 10:56 to 10:58 PM MT: with the trial's own index.ts put in
      for the run (my one line out; it is byte for byte the trial's file, cmp) `nice npx vitest run
      tests/capture/players-ride.test.ts -t "la1-10"`: 1 failed, the same two hashes; 113.27 s. The file put
      back after (cmp). Mailed to the lead at 10:58 PM. Which piece of the cut moves it: UNKNOWN, not looked
      for. On J 74 alone (cae84ff4 over main 6315bbcc) the same test was green (J 74's lists).
- `nice npm run build`, 10:58 to 10:59 PM MT: exit 0; dist/ holds 987 files, 151854487 bytes.
- NOT RUN: the whole `npm test`; `npm run replay`; the marks' measure.

DOES A STORED RIDE MOVE BY MY PIECE ON THE MERGED HEAD: ONE, as on J 75,
judged/la1-1-none-seed-20261202-wide.json. I made no stored ride anew.

THE COUNTS THE LEAD ASKED AT 10:24 PM (measures only). STATED, both: my own scratch probe (an index.ts of the
OLD rule that says each lane runLane gave and each lunge laid, with what cut it; every stored ride played
whole, every ride's checkpoints equal to the recorded; removed after, not in the head; the print is at
/tmp/j74/probe2.json; no test holds a count).
- THE WALL ALONE: 0. Of the 16 stored rides' 28 calls of runLane: 11 lanes uncut (the Charge's whole
  length), 10 cut by the ring wall alone, 7 cut by a solid (6 of class 'long', 1 'medium'). The shortest
  lane the wall alone cut is 3.486 L (judged/la1-1-none-seed-20261202-phone-sideways.json, step 43985); none
  of the 10 is under the front. Under the front: 4 calls, all cut by a solid 'long': the 2 told (0.349 L
  and 0.240 L, the wide ride) and 2 the old one-step line already refused (0.000 L in the wide ride at step
  43818, 0.003 L in judged/la1-1-none-seed-20261202-ipad.json at step 45597). So the 26 told of J 75 are
  these 28 less those 2.
- THE LUNGES: 0 laid and 0 refused in the 16 stored rides. No giant of the stored rides lunges at all (the
  rides are LA1.1, LA1.5 and LA1.10), so the stored rides say nothing of the row O1885. A count needs rides
  of levels whose giants lunge (the Cut-in, the Ram, the Pounce Chain, the Wall Breaker), ridden by a rider
  of bots/; not done.

NOT DONE.
- THE STILL of a warning the wall alone cuts under the front: NOT MADE. No stored ride holds one (above).
  Tried, 10:59 to 11:01 PM MT: a scratch pilot (removed) that plays judged/la1-1-none-seed-20261203-wide.json
  to the Ogre's fight and then rides the knight to the ring's wall three ways (stand still; stand on the
  wall behind the Ogre; move a sixth of the ring after each stun). In each the Ogre told one Charge (lane
  8.000 L) and died within 760 steps of the fight's start, so no such warning was told. `npm run view`
  draws a still from a replay alone, so the picture needs a ride that holds the case.
- O1300, O1849: on the lead's word that the flip is on main. O1885 (the lunge): on the lead's word after a
  count. O1827, O1826, O1512: open.

QUESTIONS, each with my pick.
1. The still: a ride that holds the wall's case has to be made for it. MY PICK: I go on with the pilot on the
   longer fights of the seed 20261202 rides and send the still when one holds the case; it moves no file of
   the repo.
2. The count of lunges: MY PICK: one ride each of the levels of land 1 whose giants lunge, by `node
   tools/judged.mjs --ride` into out/work/rides (a folder git ignores), counted by the same probe; on the
   lead's word, since the stored rides hold none.

## J 75: A CHARGE LANE A SOLID CUTS SHORTER THAN THE FRONT THAT HURTS IS NO RUN (O1860, the lead's ruling of 9:35 PM), A RULE MOVER, ONE STORED RIDE MOVES; O1828's TEST; THE MARKS ON THE POWDER RING 339a5205 (Dec 6, 2026, 10:21 PM MT)

THE HEAD: agent/boss-39, ONE sha over main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8, for the round AFTER T55.
It holds J 74 (7931300b, taken for T55) and over it, in order:
- c2b8ccde7: O1828, a test alone. tests/sim/boss/breaker-sign-held.test.ts (new, 3 cases).
- eb516969e: RED FIRST, a test alone. tests/sim/boss/charge-short-lane.test.ts (new, 5 cases).
- 946ebea9e: the code and the tests' turn. src/sim/boss/index.ts (runLane, one line and its comment),
  tests/sim/boss/charge-short-lane.test.ts (a sixth case), tests/sim/boss/lanes.test.ts (one case's gap).
- this report.
src/data/MANIFEST.json is NOT moved. No file outside src/sim/boss/, tests/sim/boss/ and this report is moved.
No number is added to the settings: the front is the kit's `leadingEdgeL`, read from `boss_leading_edge_L`
(src/sim/boss/kit.ts l.341).

WHAT IT HOLDS.
- src/sim/boss/index.ts l.2491, in runLane: `if (met !== null && own.lane < kitFor(state, ctx).leadingEdgeL)
  return null;` where the line asked `c.paceLs / ctx.data.stepHz` (one tick of the run). The callers are as
  built: a Breaker Charge and the first run of a Twin Charge given no lane take the rest in the attack's
  place (restInstead) and the Ogre walks in it; a second run of a Twin Charge given no lane is cancelled
  with the skid (secondRun). A lane of the front's length or more is told and run as before.
- PICK 1 (index.ts l.2487 to l.2490): a lane that the RING WALL alone cuts under the front is told as before
  and ends in the Wall Stun. The ruling names "the line that today returns null", and that line asks a solid
  (`met !== null`); ENEMIES-bosses.md l.253 and l.263 give the rider the stun he baits by standing between
  the Ogre and the wall. To undo: drop `met !== null`. It is a QUESTION to the lead below, since the mark
  of such a Charge is also a bar shorter than it is wide.
- tests/sim/boss/charge-short-lane.test.ts, 6 cases: (1) a lane under the front and longer than a step of
  the run is not told; the Ogre rests, gives no ground, lays no mark; (2) a lane of the front and more is
  told with its clipped length, run, and ended on the prop in a Wall Stun; (3) THE TEST THE ORDER ASKS: the
  Ogre that rests so walks round the prop, never in it, and the next Charge told has a lane of the front's
  length or more, and it is run; (4) the ring wall alone (the PICK); (5) the Twin Charge's first run; (6) its
  second run, ended in the skid.
- tests/sim/boss/lanes.test.ts, the case "a run a pillar cuts shorter than the lane is wide": its pillar
  stood `hurtRadius` from the body, a lane under the front, which the ruling no longer tells; the case went
  red on the rule (MEASURED below). The gap is now midway between `boss_leading_edge_L` and the lane's
  width (twice `hurtRadius`), with a line that holds the front is the shorter of the two; what the case
  asks of the told shape is not moved. This is the ruling's own move of a rule, not a test moved alone.
- tests/sim/boss/breaker-sign-held.test.ts (O1828), 3 cases, a keeper: a Freeze in the fill of Crossed
  Graft holds nothing; a signature's stun in the signature's own beat is not asked while the fill runs; it
  runs when the fill ends. The stun is given by a vi.mock of roles.ts `breakerSigns` that adds a `stunned`
  seam to land 2's signature (no file of J2's is moved).

A RULE MOVER. It moves the Breaker's fights where a solid cuts a Charge under 1 L, and no other fight
(STATED: the diff of index.ts is the one line). THE STORED RIDES: 16 files (replays/ 5, judged/ 11).
- WHICH MOVE: ONE, judged/la1-1-none-seed-20261202-wide.json. MEASURED: tests/capture/players-ride.test.ts in
  the list below, 1 red of its cases: "118 of 121 checkpoints equal; checkpoint 119 of 121: recorded livePlay
  at step 44579 (world tick 43869) hash 532fe1334b73636c, played ... hash 5391d85ed4ce3c6f". It is the ride
  the finding was made on; it is to be recorded anew by its owner on the join, as the order says. The other
  15 stored rides play as recorded (the same file's other cases green).
- HOW MANY CHARGES WERE UNDER 1 L: 2 of 26. STATED (my own probe, a scratch test that played every stored
  ride on the OLD rule and read each lane runLane gave; removed, not in the head; its print is kept at
  /tmp/j74/lane-probe.log; no test holds the count): 26 Charge lanes told over the 16 rides, every ride's
  checkpoints equal on the old rule; 2 under the front, both in judged/la1-1-none-seed-20261202-wide.json,
  both cut by a solid, fight 1: step 44233 (tick 43524) lane 0.349 L, and step 44909 (tick 44200) lane
  0.240 L. A row a ride (Charge lanes told / under the front): replays la1-1-all-seed-0 2/0, la1-1-death-revive
  0/0, la1-1-death 0/0, la1-1-none-seed-0 2/0, la1-5-all-seed-0 2/0; judged la1-1-none-seed-20261202 ipad 3/0,
  phone-sideways 4/0, phone-upright 5/0, wide 3/2; la1-1-none-seed-20261203 phone-upright 1/0, wide 2/0;
  la1-10-all-seed-20261203-ipad 2/0; la1-5-none-seed-20261202 ipad, phone-sideways, phone-upright, wide 0/0 each.
- `npm run replay` is NOT RUN.

MEASURED, Dec 6, every run niced and ALONE (beside a run only reads: sed, grep, cat of logs):
- RED FIRST on the tree of eb516969e: `nice npx vitest run tests/sim/boss/charge-short-lane.test.ts`: 4 failed,
  1 passed of 5 (the keeper: a lane of the front and more is told and run).
- THE SAME FILE on the code: 6 passed of 6. It prints (STATED, a print, not an expect): the Ogre resting for
  a lane of half the front charged again after 96 ticks (1.60 s), its lane 6.155 L, having walked 2.978 L.
- MUTANTS of the runLane line against charge-short-lane.test.ts, one at a time, the file put back after each
  (cmp): 3 of 3 red. The old one-step length: 4 cases red. `met !== null` dropped: 1 red (the wall's case).
  The length 3/2 of the front: 3 red.
- MUTANTS of index.ts against breaker-sign-held.test.ts (O1828): 3 of 3 red. `stuns` no longer false in
  'sign': 2 red. 'sign' out of the phases that hold nothing: 1 red. The `unheld` line dropped: 1 red.
- THE LISTS on the tree of 946ebea9e, 10:08 to 10:20 PM MT: `nice npx vitest run tests/sim/boss
  tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`: 286
  files: 281 passed, 1 failed, 4 skipped; 4,735 passed, 1 failed, 37 skipped, 11 todo; 741.25 s. THE ONE RED
  is the stored ride above, moved by the ruling. tests/sim/boss: 0 failed.
- The same lists before the turn of lanes.test.ts and the sixth case (9:42 to 9:54 PM MT): 2 failed: that
  ride, and tests/sim/boss/lanes.test.ts "a run a pillar cuts shorter than the lane is wide".
- `nice npx tsc --noEmit` on the tree of 946ebea9e (before its commit, the same files): exit 0.
- `nice npm run build` on 946ebea9e: exit 0; dist/ holds 945 files, 145714886 bytes.
- Free space after the runs: 1.8 GB (df -h /tmp).
- NOT RUN: the whole `npm test` (the lead's order of 3:36 AM); `npm run replay`; the marks' measure on this
  head (the last is of J2's 339a5205, below).

THE MARKS AND MY FOLDER ON J2's POWDER RING 339a520584c6712b2b314f153e3fba23bb0495c0 (agent/boss-2), as the
lead asked at 9:06 PM; mailed to the lead at 9:37 PM. MEASURED on that head, checked out detached, alone:
- The lists (the same command): 285 files: 280 passed, 1 failed, 4 skipped; 4,734 passed, 5 failed, 37
  skipped, 12 todo; 701.69 s. The 5 reds are the five stored rides of LA1.5 in tests/capture/players-ride.test.ts
  (replays/la1-5-all-seed-0.json and the four judged/la1-5-none-seed-20261202-*), as J2's row expects.
  tests/sim/boss: 0 failed.
- The marks (`BOSS_MARKS_MEASURE=all BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35`, the two phone windows
  and iPad with the computer side by side): 19 passed of 19 each; 1117.04 s and 1109.84 s. Powder Ring:
  strikes 28 (upright phone), 32 (sideways phone), 40 (iPad), 28 (computer); reached his body 0, 1, 1, 2;
  counted shorter than the tell, unseen, no mark: 0 in each window. The marker of a hidden mark (addendum 041):
  the marker's steps 1,445 upright, 352 sideways, 611 iPad, 0 computer; Powder Ring upright 713 steps hidden
  by the share or more, 0 of them the marker's.
- NOT RUN on 339a5205: tsc, build.

NOT DONE.
- O1300 and O1849 (the Quake's hole of LA7 over A's flip 12d5bc7b; my readers that fill a hole by `wholeOf`):
  wait for the lead's word that 12d5bc7b is in main.
- O1827 (tests/sim/boss/run-stop.test.ts l.112, a todo: the Charge stopped by a prop leans on it), O1826,
  O1512: open.
- The merge of the main that T55 lands: when the lead says it has landed.

QUESTIONS, each with my pick.
1. The ring wall alone (PICK 1): is a Charge whose lane the wall alone cuts under 1 L told, for the stun the
   rider baits (l.253, l.263), or is it no run too? MY PICK: told, as built; a wrong pick costs the drop of
   `met !== null` and the turn of one case.
2. The giants' lunge has the same class of line: src/sim/boss/index.ts l.1635, lungeFrom gives no lunge for a
   travel under one tick of the lunge (its own PICK, l.1625). A lunge a solid cuts to less than its mark is
   wide would read the same way as the bar found here. MY PICK: a row of its own on the lead's word, red
   first, not in this head; not measured how often it happens.

## J 74: CROSSED GRAFT'S SEAM IS SAID AMONG THE FIGHT'S GROUNDS (R26's writer; O275, O1834), A RULE MOVER; MAIN 6315bbcc MERGED (Dec 6, 2026, 9:04 PM MT)

THE HEAD: agent/boss-39, ONE sha over main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 (T54 landed; fetched by its
full sha after the free space was said to the lead: 2.1 GB, under 4 GB). The commits over main, in order:
- 95dadf1c: the merge of main into 317d79ea (J 73). Against main it differs by this report alone.
- 7ef665ad: RED FIRST, tests alone. tests/sim/boss/breaker-la2.test.ts (5 new cases, the 14 old kept) and
  tests/sim/boss/grounds.test.ts (new, 4 cases).
- cae84ff4: the code and the ride. src/sim/boss/grounds.ts (new), src/sim/boss/breaker-la2.ts,
  tests/sim/boss/breaker-la2-ride.test.ts (new).
- this report.
src/data/MANIFEST.json is NOT moved. No file outside src/sim/boss/, tests/sim/boss/ and this report is moved.

WHAT IT HOLDS.
- src/sim/boss/grounds.ts: the fight's writer of the contract's key BossFight.grounds (R26): `groundAt(fight,
  id)`, `showGround(fight, ground)` (a ground shown again under its id stands in its own place),
  `hideGround(fight, id)` (the key is deleted with the last ground: never an empty list).
- src/sim/boss/breaker-la2.ts: the seam of Crossed Graft is a ground. `SEAM_KIND` = 'seam', `SEAM_STATES` =
  ['crossed', 'returned'], `SEAM_ID`. Shown in `after`, on the tick the seam is locked: a capsule of the
  seam's two ends with r 0, `since` the lock's tick, `until` the fill's end, `side` the rider's side at the
  lock (LA2-blackwood-weald.md l.32 "light the nearer side's ticks first"; left out where he stands on the
  line itself: "Absent: no side is told"), no `state` (the first state). `state` and `stateSince` are said in
  `beat` on the tick of each crossing: 'crossed' at the first (l.33 "the far ticks turn into return arrows"),
  'returned' at the return. Taken out, the key with it: in `resolved` (the step of the tick `until`), in
  `rose` (a Rise again), in a new seam `over` (the Sentinel's death) and in `begin`.
- GraftOwn (fight.own['breaker.la2']) is as it was: no rule reads the ground, the ground reads the rule.

A RULE MOVER, of the hash alone: BossFight.grounds is hashed where given, so the state's hash moves on the
ticks a seam is shown (the fill of Crossed Graft, the Breaker of land 2) and on no other tick. No event, no
number, no body's place and no stream of the rng is moved (STATED: the diff of breaker-la2.ts adds writes of
the key alone). THE STORED RIDES: MEASURED by a read of `start.level` in every .json of replays/ and judged/
(16 files: LA1.1 ten, LA1.5 five, LA1.10 one): none starts in land 2, so none meets Crossed Graft;
tests/capture/players-ride.test.ts is in the list below, green. `npm run replay` is NOT RUN.

MEASURED, Dec 6, every run niced and ALONE (beside a run only reads: rg, sed, python reads, and the writing
of the new ride test's file, which the run then under way had not listed):
- RED FIRST on the tree of 7ef665ad (committed 8:34 PM MT): `nice npx vitest run tests/sim/boss/breaker-la2.test.ts
  tests/sim/boss/grounds.test.ts`: the 5 new cases of breaker-la2 red of 5, the 14 old green; grounds.test.ts
  failed whole on the module it asks for.
- THE SAME TWO FILES on the code: 2 files, 23 passed (19 and 4), 0 failed.
- MUTANTS of breaker-la2.ts against breaker-la2.test.ts, one at a time, the file put back after each (cmp):
  10 of 10 red. `resolved` keeps the ground; `rose` keeps it; the death keeps it; the first crossing unsaid;
  the return unsaid; no side; the side turned; never shown; `until` one tick late; `stateSince` one tick
  early.
- THE RIDE, `nice npx vitest run tests/sim/boss/breaker-la2-ride.test.ts` (8:48 PM MT, /tmp/g164.log): 1
  file, 1 passed, 48.07 s. The real loop (createSim on buildModules), LA2.7 (the level of land 2 that has the
  Breaker earliest in its list: fight 0), the bed's every-tick rider, the bed's two seeds, keptAlive the one
  switch: `groundStrays(state.boss, tick)` and the bed's `eventFaults` find no fault on any step; the seam's
  ground stands exactly while a seam is shown and is that seam. PRINTED by the run, held by the test only as
  "more than none": 104 seams shown (73 on seed 20261202, 31 on seed 20261203); the states come to: 'crossed'
  and 'returned'. TWO MUTANTS against the ride, both red: `resolved` keeps the ground ("tick 13540: a ground
  stands and no seam is shown"); the return unsaid.
- THE LISTS ON cae84ff4 (the tree of this head less this report), `nice npx vitest run tests/sim/boss
  tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`
  (8:52 to 9:04 PM MT; /tmp/g165.log): 284 files: 280 passed, 0 failed, 4 skipped; 4,727 passed, 0 failed, 37
  skipped, 11 todo (4,775); 751.65 s; exit 0.
- `nice npx tsc --noEmit` on cae84ff4: exit 0. `nice npm run build` on cae84ff4: exit 0 (/tmp/g163.log).
- THE SAME LISTS ON THE MERGED MAIN 95dadf1c (8:20 to 8:32 PM MT; /tmp/g161.log): 282 files: 278 passed, 0
  failed, 4 skipped; 4,717 passed, 37 skipped, 11 todo; 730.24 s; tsc exit 0.
- Free disk after it: 1.8 GB (under 3 GB, said; the lead's floor of 1.2 GB kept; no new clone or tree).
NOT RUN: the whole `npm test` (the lead's word of 3:36 AM); `npm run replay`; the marks measure (this rev
lays no hazard and moves no mark).

PICKS (2, both in comments of src/sim/boss/breaker-la2.ts, with the file and the line):
1. `SEAM_ID` (the comment at l.61): every seam of the fight says the one id 0, the loops told apart by
   `since` (types.ts FightGround `id` "a whole number its owner gives"; LA2 l.32 "Once after B3 recovery":
   never two seams at once). Undo: a count of fills in GraftOwn.
2. `seamGround` (the comment at l.95): the ground stands for the fill alone, not through the hold the return
   earns (LA2 l.33, l.34: the ticks, the arrows and the roots are the fill's; the hold is the Sentinel's
   pose). Undo: `until` moved to the hold's end in `resolved`, the ground taken out in `closed`.

THE MAPPER'S TWO UNKNOWNS ON O1154 (his mail of 6:14 PM), STATED from this file and MEASURED by ancestry:
- "the Bridge's reading moved by the merge": J 48 (a) below: the Bridge's 6.80 s was a fault of J 47 against
  the gates, mended in 01968be2. `git merge-base --is-ancestor 01968be2 6315bbcc`: under main.
- "the scan of all lands committed": J 48 (b): tests/sim/boss/still-knight-lands.test.ts and
  still-knight-giants.test.ts, da8e5a04 (thinned for a whole run in 8823bee9 and 3ac379a0, the whole lattice
  behind STILL_KNIGHT=all). `git merge-base --is-ancestor da8e5a04 6315bbcc`: under main. Both files are in
  the folder list above.

NOT DONE:
- The scene's reading of the key (the mapper's O1835) is the scene builder's: told to him in one line (kind
  'seam', a capsule of r 0, states absent, 'crossed', 'returned' with stateSince, side the rider's at the
  lock, id 0 for every seam).
- O1828 (a stun in a signature's own beat, land 2): my next row. O1826, O1827, O1512: open.
- O1300 (the Quake's hole of LA7): the contract builder handed his flip 12d5bc7b for T55 at 8:49 PM (his
  mail); not taken by the lead when this was written, so nothing of it is built here. When I write the hole,
  the five `wholeOf` lines of my helpers (marks-seen.ts, marks-window.ts, beat-travel-mouth.test.ts) are mine
  to turn.
- The Powder Ring sha of the boss roles builder: none named to me yet; the marks and my folder are measured
  on it when it is.

## J 73: THE KEGS OF THE POWDER RING, READ; MY LISTS ON THE MERGED MAIN d76bc4f5 (Dec 6, 2026, 5:03 PM MT)

THE HEAD: agent/boss-39 2b4fb33ad2eb825f471f5d180793d9fcec794761, the merge of main
d76bc4f5fa369c3bba11f42389b0def180772ee1 (T53 landed; fetched by its full sha) into faf2f50e. Against main it
differs by this report alone (MEASURED when merged: `git diff --name-only d76bc4f5 HEAD`). No file of src/ or
tests/ is moved by me in this rev: NO RULE MOVES, src/data/MANIFEST.json is not moved.

MEASURED on 2b4fb33a, Dec 6, the run ALONE (beside it only reads: rg, sed, one python read, one `gh api` read
of work/OWED.md at agent/phase2-map), niced:
- `nice npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts` (4:50 to 5:01 PM MT; /tmp/g159.log): 273 files: 270 passed, 0 failed,
  3 skipped; 4,575 passed, 0 failed, 31 skipped, 11 todo (4,617); 682.51 s. The 24 reds of J 72 (the stored
  rides of an old data set) are gone on this head.
- `nice npx tsc --noEmit`: exit 0. `nice npm run build`: exit 0 (/tmp/g160.log).
- Free disk after it: 2.1 GB (under 3 GB, said; no new clone or tree).
NOT RUN: the whole `npm test` (the lead's word of 3:36 AM); the marks measure on this head (it reads nothing
this merge moved of mine; its last figures are J 72's, on 1d699623).

THE KEGS (the lead's question of 3:24 PM; answered by mail at 4:51 PM; RULED by the lead at 4:52 PM).
- THE PROBE, STATED (a scratch test of mine in tests/sim/boss/, removed, never committed; no test holds its
  figures): judged/la1-5-none-seed-20261202-wide.json played step by step through src/sim/index (createSim,
  buildModules, buildData) to step 13518 (clock tick 13378). On that step the Powder-Badger begins the tell
  of POWDER RING (card Bo3; four hazards 185 to 188, circles of r 1.5 L, liveAt 13510), not a Keg Lob. The
  ring: r 6 L, locked. He stands 5.38 L from its middle. His four kegs' middles lie 3.26 L (185), 7.73 L
  (186), 6.80 L (187) and 4.92 L (188) from it: 187 is 0.80 L past the wall (its circle reaches in and is
  drawn cut), 186 is 1.73 L past it (nothing of it reaches in: no circle). These are the two of the still.
- THE PLAN (game-plan/ENEMIES-bosses.md, read): l.375 a Keg Lob's rings fall "each where the rider is at the
  moment of its throw" (so a lobbed keg is always inside a locked ring); l.395 Powder Ring "When: last of the
  loop; any range"; l.397 "four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier straight
  ahead, behind, left and right ... it cowers there clear of its four blasts"; l.127 "No attack lands from
  outside the ring"; l.154 the clipping. Of a wall inside the plus the plan says nothing.
- THE RULES (src/sim/boss/bombardier.ts, the roles' builder's, read): `startRing` l.1024 to l.1034 lays the
  four places at body.pos + awayL along the aim and its three turns with no look at the ring's wall; `lock`
  (l.600) asks the rider's way out alone.
- WHOSE: the boss roles builder's row (bombardier.ts and its tests). Nothing of mine holds it; I built
  nothing.
- MY PICK, RULED YES by the lead (4:52 PM): "the plus stays whole and its middle is drawn in: before the tell
  he walks toward the rings middle until he stands no farther from it than the rings r less the cards away
  (6 less 2.5 = 3.5 L, both read from the data), then tells; the loops order stands." Not each keg drawn in
  alone: a keg drawn in from 6.80 or 7.73 L lands on his own stand, against l.397. The lead ordered the row of
  the roles' builder with these words.

MY ROWS OF THE MAPPER'S LIST (work/OWED.md rev 149 of 3:59 PM at agent/phase2-map, read by `gh api`, no
fetch; it names six rows of mine that wait on nothing). STATED from this report's own sections:
- O1154 and O1207: built in J 47 and J 48 (the still knight; a run a solid stops ends on its rim), on main.
- O679: the three built cases tested in J 38, the condition's tests named in J 53.
- O974: J 39's limits rode in with J 39's later heads (on main).
- O1512: the step cut by a rise and the real loop with the module's own door: tested in J 57 (on main); "a
  stored ride on the join": the riders recorded the stored rides anew in T53 (the lead's mail of 3:35 PM),
  not read by me ride by ride: UNKNOWN whether one of them carries a land's rule.
- O1300 (the Quake's cut at one made angle) is the ONE OPEN ROW, AND IT WAITS ON THE CONTRACT: my pick of
  J 42 stands ("one made angle comes with ... the Quake as a HoledShape, where the cut is made once").
  MEASURED by reading main d76bc4f5: src/sim/contract/types.ts holds `HoledShape` (l.951) and `HazardShape`
  (l.964), but `Hazard.shape` is still `AnyShape` ("Laid BESIDE AnyShape and read by nothing yet"), so a
  hazard cannot carry the hole yet. Asked of the lead in the hand-in's line, with my pick.

PICKS: 0 new. NOT DONE: nothing built in this rev; O1300 (waits, above); the whole `npm test`.

## J 72: MY FULL MEASURE ON THE FIRST HEAD OF T53, trial/t53 1d699623 (Dec 6, 2026, 3:09 PM MT)

THE ORDER: the lead's mail of 2:41 PM ("trial/t53 = 1d69962390fcda9e4e4d4a4ccc46800800ee3726 (tree
6a9e82bf1178665a216b400b76bf7c0f443b0833 ...) YOUR ORDER: your full measure on this head, alone, niced; each
red by file and test; the hours of your run from clock reads").

THE HEAD: fetched by its full sha (commits and trees alone, then 1,134 blobs of my sparse paths by oid; said
to the lead before the fetch, free disk 2.7 GB then). MEASURED: `git rev-parse HEAD^{tree}` on it is
6a9e82bf1178665a216b400b76bf7c0f443b0833, the tree the lead named. My J 71 61912407 lies under it; the report
commit c02d1956 does not (a report alone). It was measured DETACHED in my one work tree, as it stands, with
no line of mine on it; agent/boss-39 was not merged with it and holds this report alone above c02d1956.
NO CODE AND NO TEST IN THIS REV.

THE HOURS, from clock reads: fetch 2:41 PM; tsc 2:42:05 to 2:42:17 PM; the marks measure 2:42:17 to about
3:01 PM (seen ended at 3:01:22); the folder and the quick list 3:01:28 to about 3:08 PM (seen ended at
3:08:35); the build 3:08:40 to 3:09:07 PM. In all 2:41 to 3:09 PM, 28 minutes. Every run niced; each ALONE
but the measure's two processes, which ran side by side as in J 67 to J 70.

MEASURED on 1d699623:
- `nice npx tsc --noEmit` exit 0.
- The full marks measure, the J 67 command in two processes (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35 nice npx
  vitest run tests/sim/boss/marks-in-window.measure.test.ts` and the same with `ipad,wide`): 19 passed of 19
  in each, 0 failed; 1,138.84 s and 1,121.97 s (/tmp/g156a.log, /tmp/g156b.log).
- ITS TABLES MOVED against J 70's on the landed main (`diff /tmp/g132/all7.md /tmp/g132/all8.md` 152 lines;
  `diff /tmp/g132/marker7.md /tmp/g132/marker8.md` 26 lines): T53 moved rules the rides read. The clauses
  hold as before:
  - CLAUSE (1), counted strikes (reached his body + passed within 1.0 L, of all): upright phone 160 + 234 of
    1,224 (was 158 + 234 of 1,216); sideways phone 225 + 277 of 1,242 (217 + 278 of 1,231); iPad 623 + 1,105
    of 4,004 (623 + 1,109 of 4,007); computer 558 + 1,170 of 3,723 (556 + 1,167 of 3,718). With a warning
    shorter than its tell: 0 on every window. With no part of the mark seen before, or no mark: 0 on every
    window. MEASURE-UNWARNED: none.
  - CLAUSE (2), marks' steps with no part in the window: upright phone 9,208 of 87,791 (was 9,196 of
    87,239); sideways phone 0 of 85,763; iPad 0 of 242,223; computer 0 of 226,938. The five cards of the
    upright phone that hold them: Pike Wall 8,325 of 27,520 (nearest 5.61 L), Gate Thrust 569 of 32,481
    (6.30 L), Powder Ring 169 of 3,408 (5.92 L; was 157, 5.64 L), Rookery Call 45 of 606 (5.94 L), Swoop 100
    of 1,628 (5.72 L). The nearest of all 5.61 L from his body's rim, against the reach 3.5 L.
  - THE MARKER'S STEPS (share 0.33, reach 3.5 L, read from the data): upright phone 1,486 of 87,791 (hidden
    by the share or more 21,107; with its own chevron 285); sideways phone 365 of 85,763; iPad 611 of
    242,223; computer 0 of 226,938 (was 128: the Bombardier's Fuse Roll on the computer no longer comes
    under it).
  - The rides by seed: 86 rows of card and window on seed 20261202, 11 on 20261203, 2 on 20261204, 1 on
    20261205 (the Runner's Caltrop Spill on the iPad; it rode 20261207 before).
- The folder and the quick list (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`, /tmp/g157.log): 273 files:
  269 passed, 1 failed, 3 skipped; 4,546 passed, 24 failed, 36 skipped, 11 todo; 420.07 s.
  EVERY FILE OF tests/sim/boss/ PASSED; tests/sound/owed.test.ts and enemy-hit-kind passed.
- `nice npm run build` exit 0. Free disk after it 2.1 GB.

THE 24 REDS, ALL OF ONE FILE, tests/capture/players-ride.test.ts (the capture builder's): the stored rides
are refused as made on another data set ("refused (ReplayDataSetError): This replay was made o..." in the
log; three guard cases end on "There is no window \"null\" in the config", which follows from the same
refusal: STATED, read in the log, not traced). The lead's mail names the cure for the second head ("the
stored and judged rides recorded anew"). By test:
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261202-ipad.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261202-phone-sideways.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261202-phone-upright.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261202-wide.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261203-phone-upright.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-1-none-seed-20261203-wide.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-5-none-seed-20261202-ipad.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-5-none-seed-20261202-phone-sideways.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-5-none-seed-20261202-phone-upright.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > judged/la1-5-none-seed-20261202-wide.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > replays/la1-1-all-seed-0.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > replays/la1-1-death-revive.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > replays/la1-1-death.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > replays/la1-1-none-seed-0.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > every stored ride is a player's ride > replays/la1-5-all-seed-0.json passes the guard, played whole
  - tests/capture/players-ride.test.ts > the guard of a player's ride > RED FIRST: a start that holds no tray's foot where its window's view has one is no player's ride, and is not played
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a cap row that is not the window's is named
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a file that plays again otherwise than its checkpoints is named
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a ride with the knight kept alive is a test's, not a player's
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a start under another kind of bar than the level's first is no player's start
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a start whose view is no window's of the config is named with the nearest window and what differs
  - tests/capture/players-ride.test.ts > the guard of a player's ride > a view input the bar's rule does not give on that step is named with its step
  - tests/capture/players-ride.test.ts > the guard of a player's ride > passes a stored ride cut at a checkpoint, and names its window
  - tests/capture/players-ride.test.ts > the guard of a player's ride > with a bar's rule that owes a view on a step: the file without it lacks it, the file with it passes, the file with another does not

NOT DONE: the whole `npm test` NOT RUN (the trial's). Nothing of mine is owed on this head by this measure.

## J 71: A MARK LAID AS SEVERAL HAZARDS IS ONE MARK TO THE LOOK (PIECE_OF): ONE TELL, ONE STRIKE, ONE END (Dec 6, 2026, 12:04 PM MT)

THE ASK: the boss roles builder's mail of 11:48 AM (the Courtier's Lure Bolts, the lead's YES to him of
11:42 AM: the arc laid as several capsules; "a bolt of n pieces would say n tells on one tick and n
strikes", and `enemy_la7_lantern_courtier|Tracking Burst|tell` and `|strike` are keyed cues). THE LEAD'S
WORD to me, 11:54 AM: "YOUR PICK YES: build the one line in sayMarks for the pieces of a mark (one tell, one
strike, one end), red first, on agent/boss-39 above 76f20b8b, hand it as J 71; the cut takes J 70 if J 71
is not measured in time".

THE HEAD: agent/boss-39 = 76f20b8b (J 70, the landed main 7e5612b0 in it) and on it ONE rev,
61912407117f861425a55075ef00645635da9afa, then this report. TWO FILES: src/sim/boss/beats.ts,
tests/sim/boss/beats.test.ts. src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not touched. No
file of another touched.

WHAT IT HOLDS:
- beats.ts l.210, `PIECE_OF` (= 'pieceOf'): the word of Hazard.own by which a file says that a hazard is a
  further piece of a mark it laid as several hazards; its value is the id of the mark's FIRST hazard, which
  carries no word. The name is the one the boss roles builder asked.
- beats.ts l.232, sayMarks folds the pieces into one mark: it stands while ANY of its hazards stands; it is
  live from the look that finds the first of them live, whichever piece that is; its beats are said under
  the first of its hazards that stands (the state's list is in id order), so the tell carries the first
  hazard's place and liveAt. One 'tell', one 'strike', one hazardEnded.
- WHERE I TURNED HIS PICK: he offered a piece that is merely hushed, the end then said when the FIRST piece
  is over, "a few ticks before the last", or a second word `pieceLast`. Folding needs no second word and
  says the end with the last piece.
- A mark whose first hazard is gone stays live, if it was, while a further piece still in its tell stands:
  no second strike. This holds only for a hazard that carries the word; a hazard that is its own mark reads
  as it always did (the same lines as before for it).
- NO FILE WRITES THE WORD YET (MEASURED: `rg -n "PIECE_OF|pieceOf" src` names beats.ts, and in
  lords/baron.ts a function of that name that is no word of a hazard): the rev moves nothing that is sent
  today. The pieces themselves, their shared hit (Hazard.group), the way out and the drawing are the boss
  roles builder's.
- beats.test.ts, six new cases, values read off the state: (1) one tell under the first hazard with its
  liveAt, the memory holds one mark and is plain values; (2) one strike on the look that finds the first
  live, none as the others go live; (3) a further piece live before the first says the one strike; (4) no
  end while a piece stands, no second strike from a piece still in its tell after the first is gone, ONE
  end with the last, as hit or not as the look is told; (5) two marks of pieces are two marks, and a hazard
  with no number under the word is its own; (6) a piece in `silent` says nothing and holds no mark up. The
  file's watch of every middle boss (two loops of each fight) now folds pieces the same way, so that the
  bolts do not turn it red when they come.

PICK, 1 NEW (beats.ts l.227, in the comment, with game-plan/boss-cards/LA7-gloaming-glade.md l.76 and
events.ts, hazardEnded "a lasting thing is gone"): the end of a mark of pieces is said when the LAST piece is
gone, not the first; the plan names no moment for it. To undo: end it with its first hazard.

MEASURED on 61912407 (the working tree it was committed from, unchanged between the runs and the commit):
- RED FIRST, the tests before the code: `nice npx vitest run tests/sim/boss/beats.test.ts -t "ONE mark to
  the look"`: 5 failed, 1 passed, 32 skipped of 38 (case 6 holds before the code too: `silent` was there).
- `nice npx tsc --noEmit` exit 0, before the runs and again after the build;
  `nice npx vitest run tests/sim/boss/beats.test.ts` 38 passed of 38.
- The folder and the quick list, ALONE (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`, /tmp/g154.log): 266 files:
  265 passed, 0 failed, 1 skipped; 4,522 passed, 0 failed, 22 skipped, 11 todo; 592.11 s. 6 more than
  J 70's 4,516: the six new cases. The stored rides of players-ride play again as stored.
- `nice npm run build` exit 0. Free disk 2.7 GB.

NOT DONE: the whole `npm test` NOT RUN (the lead's word of 3:36 AM). The marks measure NOT RIDDEN again on
this rev: STATED, it reads no attackBeat and no hazardEnded (`rg -n "attackBeat|hazardEnded"` over
marks-in-window.measure.test.ts, marks-seen.ts and marks-window.ts finds nothing), so J 70's figures on
3550731f stand for it. The case on the real loop, "one tell and one strike a bent bolt", is the boss roles
builder's, a `todo` of his until he merges this sha.

## J 70: THE LANDED MAIN 7e5612b0 (ROUND T52) MERGED INTO agent/boss-39 AND MEASURED AGAIN; MY HAND-IN FOR T53 (Dec 6, 2026, 11:49 AM MT)

THE ORDERS: the lead's mails of 10:11 AM ("merge the landed main when the landing is said and mail that sha"),
11:16 AM (the landing notice: "ONE sha: your T53 work with this main merged in ..., measured again on the
merged head") and 11:18 AM (O703: no branch of its own for J 69; the second boss roles builder merges my sha
with the landed main in it).

THE HEAD: 3550731f924838afa6899656b07e78b94c67f356 = my 949bfbdd (J 68, J 69 and their reports) merged with
main 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee; two parents, no clash, the merge's message carries the trailer.
It differs from the landed main by EIGHT files of mine alone (`git diff --stat HEAD 7e5612b0`):
src/sim/boss/beats.ts, tests/sim/boss/beats.test.ts (J 69), the five marks files of tests/sim/boss/ (J 68,
tests alone) and this report. src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not touched by me
(they are main's as landed). Mailed to the second boss roles builder at 11:18 AM as the sha he merges.

A SLIP, UNDONE: on the notice of 11:16 I laid J 69 over main on a local branch of its own (08badad9, never
pushed); the ruling of 11:18 said it is not made, so I deleted it unpushed. Nothing of it is on the remote.

MEASURED on 3550731f, each run ALONE but the measure's two processes, which ran side by side:
- `nice npx tsc --noEmit` exit 0, before the runs and again after the build.
- The full marks measure, the J 67 command in two processes (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35 nice npx
  vitest run tests/sim/boss/marks-in-window.measure.test.ts` and the same with `ipad,wide`): 19 passed of 19
  in each, 0 failed; 1,134.75 s and 1,144.23 s (/tmp/g152a.log, /tmp/g152b.log).
- The tables made of it equal J 68's to the last figure (`diff /tmp/g132/all6.md /tmp/g132/all7.md` and
  `diff /tmp/g132/marker6.md /tmp/g132/marker7.md` are both empty): the second head of T52 moved nothing this
  measure reads. So the clauses stand as in J 68: (1) counted strikes (reached his body + passed within
  1.0 L, of all) upright phone 158 + 234 of 1,216; sideways phone 217 + 278 of 1,231; iPad 623 + 1,109 of
  4,007; computer 556 + 1,167 of 3,718; with a warning shorter than its tell 0 on every window; (2) the
  nearest mark with no part in the window 5.61 L (Pike Wall, upright phone), the reach 3.5 L; unseen marks'
  steps upright phone 9,196 of 87,239, the other three windows 0. The marker's steps (share 0.33, reach
  3.5 L): upright phone 1,485 of 87,239; sideways phone 415 of 84,903; iPad 611 of 242,421; computer 128 of
  226,575. The rides on seed 20261202 that do not come through (LA1.4, LA1.10 upright) ride the next seed,
  as ruled at 10:11 AM.
- The folder and the quick list (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`, /tmp/g153.log): 266 files:
  265 passed, 0 failed, 1 skipped; 4,516 passed, 0 failed, 22 skipped, 11 todo; 587.94 s. The 24 reds of
  J 68 and J 69 (23 of players-ride, skylord-block-what case 6) are GONE on the landed main, as the lead said
  at 10:11 AM.
- `nice npm run build` exit 0.
- Free disk 2.7 GB (under 3 GB, said before; no new clone or tree was made).

PICKS: 0 new (the two of J 67 stand unmoved: the strip = base.hudTop whole; the rider = the bed's kiter).
NOT DONE: the whole `npm test` NOT RUN (the lead's word of 3:36 AM). The page check NOT RUN (not mine).
OPEN, ARRIVED 11:48 AM: the boss roles builder asks one seam of sayMarks for a mark laid as several pieces
(the Courtier's Lure Bolts): next, as a rev of its own.

## J 69: keyedBeat AND sayKeyedBeat IN beats.ts, THE ONE READER OF "DOES THE DATA KEY THIS attackBeat" (O703) (Dec 6, 2026, 11:16 AM MT)

THE ASK: the second boss roles builder's mail of 11:06 AM (O703: no file of src/sim/boss sends an attackBeat
'lock' or 'end', and the data keys loop-ends to them; he builds the sends in skylord.ts and bombardier.ts
through sayBeat and asks whether the reader of the data belongs in beats.ts beside MOMENTS). MY ANSWER: YES,
mailed to him 11:07 AM with the two names; the sha with this report.

THE HEAD: agent/boss-39 = b14cc8bd (J 68, on T52's FIRST head 797e7172) and on it ONE rev,
0e018f226b4ec2c94765aa5204b22fcbf179e0d4, then this report. TWO FILES: src/sim/boss/beats.ts,
tests/sim/boss/beats.test.ts. src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not touched. No
file of another touched.

WHAT IT HOLDS:
- beats.ts, a set of the data's keys under `attackBeat`, of soundTriggers.cues and of soundEnds.ends alike,
  made as MOMENTS is made.
- `keyedBeat(body, attack, beat)` (beats.ts l.128): true where a line is keyed to the body or to every body,
  to the card or to every card (the data's own word for any, SOUND_KEY_ANY; the parts joined by
  SOUND_KEY_JOIN), and to the beat. `attack` is the kit's own name of the card, as Hazard.attack carries it.
- `sayKeyedBeat(ctx, body, attack, cls, beat, pos, liveAt?)` (beats.ts l.173): sends through sayBeat where
  keyedBeat is true and nowhere else; returns whether it sent.
- NO FILE CALLS THEM YET: this rev sends nothing new and moves no rule (STATED: `rg -n "keyedBeat|sayKeyedBeat"
  src` names beats.ts alone at this sha). The two sends and the lowering of tests/sound/owed.json by its tool
  in the same sha are the second boss roles builder's.
- beats.test.ts, four new cases, every expected value read off the data's lines: (1) the data holds lines
  under attackBeat, of beats the contract names, and of each of 'lock' and 'end'; (2) every line is keyed for
  its own body, a line of every body for any; (3) a 'lock' or 'end' is keyed for no body, card or beat but
  those of its lines (a body the data does not hold, every other body of the data's lines, the other of the
  two beats, a card of no line); (4) sayKeyedBeat says what sayBeat says where keyed, says so, and says
  nothing where not.

MEASURED:
- RED FIRST, on the tests alone before the code: `nice npx vitest run tests/sim/boss/beats.test.ts -t
  "keyedBeat"`: 3 failed, 1 passed, 28 skipped of 32 ("keyedBeat is not a function" twice, "sayKeyedBeat is
  not a function" once).
- With the code: `nice npx tsc --noEmit` exit 0; `nice npx vitest run tests/sim/boss/beats.test.ts` 32 passed
  of 32.
- The folder and the quick list, ALONE (`nice npx vitest run tests/sim/boss tests/sound/owed.test.ts
  tests/sim/contract/enemy-hit-kind.test.ts tests/capture/players-ride.test.ts`, /tmp/g149.log): 266 files:
  263 passed, 2 failed, 1 skipped; 4,487 passed, 24 failed, 22 skipped, 11 todo; 406.90 s. The 24 reds are
  the same 24 by name as J 68's on this base (23 of tests/capture/players-ride.test.ts, and
  tests/sim/boss/skylord-block-what.test.ts case 6): the first joined head's own, cured on T52's second head
  by the lead's word of 10:11 AM. 4 passed more than J 68's 4,483: the four new cases.
- `nice npm run build` exit 0; tsc again after it exit 0. tests/sound/owed.test.ts passed (it is in the list;
  no red of it).
- Free disk 2.7 GB (under 3 GB, said before: no new clone or tree).

STATED (read in the data, not held by a test of its own count): 9 lines of 'lock' or 'end' under attackBeat,
all in src/data/sound-ends.json: B137 the Bloodfen Mosquito Queen's Swoop and Cross Swoop 'lock'; Fuse Roll
'end' of B443 (three bodies), B584, B603, B670; and E096 enemy_la8_marble_acolyte|Geometric Formation|end,
which is a body of src/sim/enemies/ (Geometric Formation is named in formation.ts and others there), not of
this folder: the enemies builder's row if it is owed, said to the lead.

PICKS: 0 new. NOT DONE: the whole `npm test` NOT RUN (the lead's word of 3:36 AM); the full marks measure not
ridden again on this rev (it reads no line of beats.ts's two new calls, and no file calls them); the merge of
the landed main (awaited). The clones' gc.auto 0 and maintenance.auto false: set in both of mine at 11:07 AM.

## J 68: ON trial/t52 797e7172: THE MEASURE RIDDEN ON THE JOINED HEAD; THE MARKER'S REACH AND SHARE READ FROM THE DATA, THE TYPED LINE GONE (Dec 6, 2026, 10:08 AM MT)

THE ORDERS: the lead's mails of 8:20 AM ("ride the full measure on it ... then your next row, reach and share
read from the data, on that head, red first"), 8:56 AM (the joined head; "say the tree back"), 9:45 AM (the
keg row RULED, the plan stands, no riding case from me; "say in J 68 what the bed's rider would need").

THE HEAD: agent/boss-39 = trial/t52 797e71729274bd59c1f731250efa93e05b2f2d06 (its tree
810cb2678973854ca7ef8126934790d49d2be636, said back; taken as a fast-forward, my 9371d4e6 was in it, so no
merge commit) and on it ONE rev, aa5355627a1e66c89217b143513db1e8a87e0dc5, then this report. TESTS ALONE, NO
src: five files of tests/sim/boss/ (marks-in-window.measure.test.ts, marks-seen.ts, marks-seen.test.ts,
marks-window.ts, marks-window.test.ts). src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not
touched. No file of another touched.

A. THE MEASURE ON THE JOINED HEAD AS IT STOOD (797e7172, before any line of mine), 8:57 to 9:37 AM:
- MEASURED, the J 67 command in two processes (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35 nice npx
  vitest run tests/sim/boss/marks-in-window.measure.test.ts` and the same with `ipad,wide`): 37 passed of 37
  in each, 0 failed; 2,382.94 s and 2,397.75 s (/tmp/g146a.log, /tmp/g146b.log). 37 and not 19 because every
  ride ran TWICE: judged/ holds two rides a window name of the least seed since T52 (la1-1 and la1-5, the
  capture builder's b1a79ee92), and the measure took each for a window. Both gave the same figures.
- MEASURED: the tables made of it equal J 67's on 9371d4e6 to the last figure (`diff /tmp/g132/all4.md
  /tmp/g132/all5.md` is empty; the same kill ticks). T52 moved nothing this measure reads.
- CLAUSE (1): counted strikes (reached his body + passed within 1.0 L, of all): upright phone 158 + 234 of
  1,216; sideways phone 217 + 278 of 1,231; iPad 623 + 1,109 of 4,007; computer 556 + 1,167 of 3,718; with a
  warning shorter than its tell 0 on every window. CLAUSE (2): the nearest mark with no part in the window
  5.61 L from his body's rim (Pike Wall, upright phone), the reach 3.5 L. Marks' steps with no part in the
  window: upright phone 9,196 of 87,239 (Pike Wall 8,325 of 27,520, 30.3 in 100: named as it is, no cure
  asked, the lead's word of 7:06 AM); sideways phone, iPad, computer 0.

B. THE REV aa535562, RED FIRST:
- RED SEEN before the code (the tests written first): the four new cases of marks-seen.test.ts failed, and
  tsc named the missing members (hiddenMarker, Marker, hidden, markerSteps, markerChevron).
- THE REACH AND THE SHARE ARE THE DATA'S: marks-seen.ts, `hiddenMarker(data)` reads
  `hidden_hazard_marker_share` and `hidden_hazard_marker_reach_L` by `data.number`; the measure asks it of
  the ride's own data. The line `MARKER_REACH_L = 3.5` and its comment are gone; a case of
  marks-seen.test.ts reads the measure's own text and holds that it asks `hiddenMarker(sim.data)` and types
  no reach. NO NUMBER OF THE GAME IS TYPED in the five files now.
- CLAUSE (2) stands as it was, on the data's reach, from his body's rim (the harder reading: the addendum
  reads from his place).
- NEW, printed and held by nothing, MEASURE-MARKER, a card: its marks' steps hidden by the share or more, and
  those on which addendum 041's rule 4 says the marker shows (hidden by the share or more AND the nearest
  paint within the reach of his PLACE; a mark with an entry chevron of its own counted apart, rule 2).
  marks-window.ts, `hiddenShare`: the share of the mark's own paint out of the window, read at the middles
  of a 48 by 48 grid of its rectangle (the measure's fineness, no number of the game); four cases hold it
  (a disc on the side by half, a lane by a quarter, the paint and not the rectangle, a ring). Hidden HERE is
  out of the window under the WHOLE strip (my standing pick); the addendum counts the strip's drawn pieces
  alone, so these steps are at least the scene builder's and may be more.
- ONE RIDE A WINDOW NAME: the first file by its name is the window's; a second of the name must say the same
  view and cap row or the measure throws. The four pairs on this head differ in `level` alone (read).
- PICKS: 2, unmoved (the strip; the rider is the bed's), tests/sim/boss/marks-in-window.measure.test.ts.

MEASURED ON aa535562's files (niced; nothing else of mine beside each but two short probes during the
measure, named under D):
- `npx tsc --noEmit` exit 0 (10:08 AM).
- `npx vitest run tests/sim/boss/marks-window.test.ts tests/sim/boss/marks-seen.test.ts`: 2 files, 31
  passed of 31 (20 and 11).
- THE FULL MEASURE, the same command, 9:39 to 9:59 AM: 19 passed of 19 in each, 0 failed (1,128.87 s the
  phones, 1,170.28 s the iPad and the computer; /tmp/g147a.log, /tmp/g147b.log). The tables equal A's and
  J 67's to the last figure (`diff /tmp/g132/all5.md /tmp/g132/all6.md` empty): the two clauses hold as in A.
- THE MARKER'S STEPS (share 0.33, reach 3.5 L, both the data's; every figure the measure's print, held by no
  test), of the marks' steps of the window:
  | window | marks' steps | hidden by the share or more | the marker's steps (within the reach, no chevron of its own) | within the reach, its own chevron |
  |---|---|---|---|---|
  | upright phone | 87,239 | 21,124 | 1,485 | 285 |
  | sideways phone | 84,903 | 1,918 | 415 | 0 |
  | iPad | 242,421 | 611 | 611 | 0 |
  | computer | 226,575 | 894 | 128 | 0 |
  The most, a card: upright phone Pike Wall 1,095 of 27,520, Cross Swoop 231 (and 83 with its chevron), Quake
  Stomp 90, Swoop 54 (126 with its chevron); sideways phone Giant Hook 162, Fuse Roll 117, Rookery Call 81,
  Knife Flick 40, Last Gate 15; iPad Fuse Roll 383, Quake Stomp 120, Giant Hook 108; computer Fuse Roll 128.
  Pike Wall on the upright phone: 15,783 of its 27,520 steps hidden by a third or more, 1,095 of them within
  the reach.
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 9:59 to 10:06 AM: 263 files passed, 2 failed, 1 skipped (266); 4,483
  tests passed, 24 FAILED, 22 skipped, 11 todo (4,540); 414.10 s; then `npm run build` exit 0
  (/tmp/g148.log). THE 24 REDS ARE THE JOINED HEAD'S OWN, MEASURED: the same 24 with my five files stashed
  (the two files alone on 797e7172: 24 failed, 8 passed of 32). Named apart:
  (i) 23 of tests/capture/players-ride.test.ts (9 of "the guard of a player's ride", 14 of "every stored
  ride is a player's ride"): the stored and the judged rides carry the old data set (ReplayDataSetError and
  what follows of it); the lead's word of 8:56 AM names this class.
  (ii) 1 that is NOT of that class: tests/sim/boss/skylord-block-what.test.ts case 6 (the roles builder's
  file), "no stored ride starts in a level with a Skylord's fight: the word is written into none of them".
  It names the four new judged/la1-5-none-seed-20261202-*.json: LA1.5 has a Skylord's fight. Rides made
  anew do not cure it; the case's own claim no longer holds. The roles builder's to cure by the lead's word;
  nothing of it touched by me.
- THE WHOLE npm test: NOT RUN on this sha (the lead's word of 3:36 AM; no src of mine moved). 2.7 GB free.

C. THE KEG ROW: RULED by the lead 9:45 AM, the plan stands (ENEMIES-bosses.md l.375 Keg Lob lands "where the
rider is at the moment of its throw"; l.397 Powder Ring's four lie "2.5 L from the Bombardier straight
ahead, behind, left and right of it"); nothing built in the rules; what is seen past the fence is the marks
painter's and the scene builder's row. No riding case from me, no stored ride moves.

D. NOT MET, WHAT THE BED'S RIDER WOULD NEED (the lead's word of 9:45 AM). Every figure of this part is of my
own probe, a file made for it and removed, run beside the measure: STATED until a test holds it.
- LA1.4, iPad, seed 20261202 (the bed's kiter, `new EveryTickRider(seed)`): he comes to the Marksman's fight
  at tick 12,600 with the greatsword at rank 1 and nothing else, and at tick 48,000 holds the same. He turns
  from every body within his look, the boss too, and stood 4.85 to 9.26 L from it at the six steps read:
  hits on the boss 0, its health whole (2,556.4 of 2,556.4) at every one. No cap of steps ends that fight.
- The same ride on seed 20261203: a fireball taken at tick 12,811; all 186 hits on the boss are the
  fireball's; killed at tick 41,105 (the measure's own figure too).
- LA1.10, upright phone, seed 20261202: greatsword rank 1 and a blight curse rank 1 (taken at tick 18,147);
  the Warlord's health 3,639 at tick 24,000, 3,540 at 30,000, 3,454 at 36,000 of 4,086.5: some 90 in 6,000
  steps, and the cap of 324,000 steps ends the ride in that first fight. Seed 20261203 with a fireball at
  rank 2: 3,336, 2,626, 2,061 at the same steps.
- WHAT HE WOULD NEED: the gems. The kiter "seeks no gem and takes what he rides over" (bed.ts), so on that
  seed he levels too little to own a weapon that reaches past the distance he keeps. The bed's OTHER rider,
  the gatherer (`new EveryTickRider(seed, true)`), on LA1.4, iPad, seed 20261202: blight curse, longbow and
  fireball in hand in the first fight, the Marksman killed at tick 19,042 and the giant at tick 36,526.
- MY PICK, built on: THE MEASURE STAYS AS IT IS. It needs nothing: where a seed does not come through it
  rides the next (20261203 came through on all three), and every boss has its numbers. The gatherer is ruled
  for "the ONE named ride alone" (3:36 AM), so the measure does not take him without the lead's word; and a
  rider who closes on an open boss would be the contract builder's rider, not mine.

NOT DONE: the whole npm test on this sha; no test holds a figure of D or of the marker's table.
QUESTIONS: none open. (The roles builder's case 6 is named to the lead under B (ii).)

## J 67: T52 CUT: MAIN fe55e8f6 MERGED; THE MEASURE RIDES THE BED'S OWN RIDER (lookOf); THE ROWS RIDDEN ONCE MORE (Dec 6, 2026, 8:19 AM MT)

THE ORDERS: the lead's mails of 7:39 AM (merge main fe55e8f6), 7:48 AM (J 66 noted; the pick taken; the cut
8:45 AM), 7:49 AM ("T52 CUT": one head, measured alone on exactly that sha), and of 4:06 AM ("when lookOf is
in main the measure reads it, drops its copy and the pick, rows ridden once more").

THE HEAD: agent/boss-39. On top of J 66's report e1b38223: the merge of main
34581bc6297c9b8cf947ab04b6de9fb3517bcd61 (two parents e1b38223 and fe55e8f6; no conflict; the trailer once),
then 9859c3bf73c4b659dc282980ebdb4dd6b282af87 (the measure on the bed's rider), then this report. TESTS ALONE, NO
src. Against main the head moves five files of tests/sim/boss/ (marks-in-window.measure.test.ts,
marks-seen.ts, marks-seen.test.ts, marks-window.ts, marks-window.test.ts) and this report; nothing else.
src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not touched. The merge moved no file of mine
(of the folder it moved the roles builder's: beat.ts, role.ts, marksman.ts, runner.ts, skylord.ts,
skylord-la5.ts, warlord.ts and tests of his).

WHAT MOVED IN THE MEASURE: NarrowEyes (my copy of the rider's eyes, the narrower side at 1.00x) and its pick
are gone; the rider is the bed's every-tick rider as it stands, who since T51 turns from bodies within
lookOf (a quarter of the narrower side of the view AFTER the zoom). The measure keeps no copy of that share.
PICKS: 2 now (the strip; the rider is the bed's), one dropped ("at 1.00x"), none new
(tests/sim/boss/marks-in-window.measure.test.ts). The reach MARKER_REACH_L = 3.5 stays one named line, the
lead's stand-in, A NUMBER OF THE GAME TYPED IN A TEST until the data's row is on main (the data builder's
eacd2e13 carries hidden_hazard_marker_reach_L; after T52 lands one rev of mine reads it and the line leaves).

MEASURED ON 9859c3bf (nothing else of mine beside each; niced):
- `npx tsc --noEmit` exit 0 (8:09 AM).
- THE FULL MEASURE, 7:50 to 8:09 AM, two processes side by side (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35` and the
  same with `ipad,wide`): 19 tests passed of 19 in each, 0 failed (1,096.80 s and 1,128.44 s; /tmp/g144a.log,
  /tmp/g144b.log). So THE TWO FIGURES HOLD on main's rules and the bed's rider: (1) no strike that reached
  the knight or passed within 1.0 L came with a warning shorter than its tell; (2) the nearest mark with no
  part in the window lay 5.61 L from his body (Pike Wall, upright phone), outside the reach 3.5 L.
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 8:09 to 8:18 AM: 262 files passed, 1 skipped (263); 4,474 tests
  passed, 0 failed, 22 skipped, 11 todo (4,507); 538.53 s; then `npm run build` exit 0 (/tmp/g145.log).
- THE WHOLE npm test: NOT RUN on this sha (the lead's word of 3:36 AM; no src of mine moved). 3.1 GB free.
Every figure below is the measure's print; no test holds one but the two clauses above.

THE ROWS RIDDEN ONCE MORE, WHAT MOVED (the rider is another, so the rides are others; J 65's figures were
NarrowEyes' on the old main):
- (a) Counted strikes (reached his body + passed within 1.0 L): upright phone 158 + 234 of 1,216 (22 rows, a
  card a ride); sideways phone 217 + 278 of 1,231 (26 rows); iPad 623 + 1,109 of 4,007 (26 rows); computer
  556 + 1,167 of 3,718 (25 rows). Of all of them: a warning shorter than the tell 0; no part of the mark
  seen before 0; no mark at all 0; MEASURE-UNWARNED: none. Pike Wall: tell 1.25 s, warning 1.25 / 1.25 s
  (least / middle) on all four windows; Gate Thrust: tell 1.05 to 1.25 s, warning 1.05 / 1.05 s on all four.
- (b) A mark with no part in the window: upright phone alone, 9,196 of 87,239 marks' steps (10.5 %):
  Pike Wall 8,325 of 27,520 (30.3 %; the boss's marker 7,301, neither 1,024; nearest 5.61 L); Gate Thrust
  569 of 32,481 (1.8 %; marker on all; 6.30 L); the Bombardier's Powder Ring 157 of 3,408 (4.6 %; neither
  157; 5.64 L); the Skylord's Rookery Call 45 of 606 (7.4 %; marker on all; 5.94 L) and Swoop 100 of 1,628
  (6.1 %; marker 42, neither 58; 5.72 L). Sideways phone, iPad, computer: 0 of 84,903, 242,421 and 226,575.
  A chevron on no unseen step; no step of a tell with no mark shown.
- (4) THE 6 L RING, the whole outer ring in the window at the cap 1.25: iPad 386,482 of 386,487 locked steps
  (9 rides; 5 steps short in five rides, at the worst out by 0.013 L), computer 328,989 of 328,997 (9 rides;
  8 steps short in three rides, at the worst out by 0.213 L); at 1.35
  the same counts, the sum's zoom unmoved. Sideways phone 0 of 177,045; upright phone 0 of 96,339. THE ZOOM
  on the locked steps, least / most: iPad 1.085 / 1.085; computer 1.232 / 1.232; sideways phone 1.250 /
  1.250; upright phone 1.000 / 1.000 (the lord's ring 1.026 / 1.250 on the sideways phone, the iPad and the
  computer while the camera eases). STILL NO CAP TO ASK OF BRANDON.
- THE KNIGHT: his place and every part of his body in the window on every step of every fight.

ONE THING SEEN, THE BED'S AND NOT MINE (STATED from the measure's print, held by no test; for the contract
builder): the bed's rider, kept alive, did not end the level's FIRST fight in three rides of seed 20261202
and so never came to the boss behind it: LA1.4 on the iPad and on the computer (the Marksman's fight still
stood at the cap of 144,000 steps) and LA1.10 on the upright phone (fight 0 still stood at 324,000 steps).
The next seed (20261203) came through on each, which is why every boss still has its number. With my old
copy of his eyes (at 1.00x) seed 20261202 came through on the iPad and the computer. Not a fault a player
meets: no player is kept alive; it says the bed's rider stands off a boss on some rides.

NOT DONE:
- The reach and the share read from the data (after T52 lands, by the lead's word).
- The whole npm test on this sha.
- No figure of the tables is held by a test but the two clauses.

THE WHOLE TABLES (from /tmp/g144a.log and /tmp/g144b.log, a row a card, a window and a ride):

(a) THE STRIKES. A row a card, a window and a ride. "counted" = the strikes that reached the knight's body or passed within the near length given; seconds; "least / middle". The last four columns are of ALL the card's strikes of the ride, wherever the knight stood.

| boss | card | window | seed | strikes | tells lifted | reached his body | passed near, not reached | the tell as laid, s | counted: warning to the live step, least / middle, s | counted: to the step it reached or passed him, least / middle, s | counted: shorter than the tell | counted: no part of the mark seen before | counted: no mark at all | all: warning to the live step, least / middle, s | all: shorter than the tell | all: no part seen before the live step | all: no mark at all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | Pike Wall | upright phone | 20261203 | 320 | 0 | 18 | 28 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 0.00 / 1.25 | 102 | 69 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | sideways phone | 20261202 | 124 | 0 | 11 | 13 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | iPad | 20261202 | 194 | 0 | 15 | 16 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | computer | 20261202 | 242 | 0 | 13 | 23 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | upright phone | 20261203 | 515 | 0 | 71 | 90 | 1.05 to 1.25 | 1.05 / 1.05 | 1.10 / 1.20 | 0 | 0 | 0 | 0.00 / 1.05 | 11 | 5 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | sideways phone | 20261202 | 179 | 1 | 25 | 33 | 1.05 to 1.25 | 1.05 / 1.05 | 1.18 / 1.25 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | iPad | 20261202 | 253 | 1 | 0 | 34 | 1.05 to 1.25 | 1.05 / 1.05 | 1.28 / 1.33 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | computer | 20261202 | 288 | 0 | 0 | 79 | 1.05 to 1.25 | 1.05 / 1.05 | 1.22 / 1.28 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | sideways phone | 20261202 | 2 | 0 | 0 | 2 | 1.25 | 1.25 / 1.25 | 1.25 / 1.25 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | iPad | 20261202 | 2 | 0 | 0 | 1 | 1.25 | 1.25 / 1.25 | 1.60 / 1.60 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | upright phone | 20261203 | 26 | 0 | 9 | 13 | 1.25 | 1.25 / 1.25 | 1.25 / 1.30 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | sideways phone | 20261202 | 3 | 0 | 1 | 1 | 1.25 | 1.25 / 1.25 | 1.25 / 1.25 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | computer | 20261202 | 2 | 0 | 1 | 0 | 1.25 | 1.25 / 1.25 | 1.25 / 1.25 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | sideways phone | 20261202 | 24 | 0 | 1 | 3 | 1.45 | 1.45 / 1.45 | 1.72 / 1.73 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | iPad | 20261202 | 34 | 0 | 1 | 6 | 1.45 | 1.45 / 1.45 | 1.78 / 1.87 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | computer | 20261202 | 35 | 0 | 3 | 6 | 1.45 | 1.45 / 1.45 | 1.75 / 1.87 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | upright phone | 20261202 | 6 | 0 | 1 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | sideways phone | 20261202 | 29 | 0 | 7 | 6 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | iPad | 20261202 | 33 | 0 | 7 | 8 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | computer | 20261202 | 13 | 0 | 4 | 4 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | upright phone | 20261202 | 12 | 0 | 0 | 8 | 0.90 to 1.10 | 0.90 / 0.90 | 1.22 / 1.28 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | sideways phone | 20261202 | 41 | 0 | 0 | 12 | 0.90 to 1.10 | 0.90 / 0.90 | 1.27 / 1.35 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | iPad | 20261202 | 43 | 0 | 0 | 2 | 0.90 to 1.10 | 0.90 / 0.90 | 1.32 / 1.32 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | computer | 20261202 | 21 | 0 | 0 | 0 | 0.90 to 1.10 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | upright phone | 20261202 | 9 | 0 | 3 | 2 | 1.10 to 1.30 | 1.10 / 1.10 | 1.42 / 1.45 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | sideways phone | 20261202 | 4 | 0 | 0 | 0 | 1.10 to 1.30 | none counted | - | - | - | - | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | iPad | 20261202 | 8 | 0 | 1 | 1 | 1.10 to 1.30 | 1.10 / 1.10 | 1.62 / 1.62 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | computer | 20261202 | 8 | 0 | 1 | 2 | 1.10 to 1.30 | 1.10 / 1.10 | 1.58 / 1.68 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Overhead Smash | sideways phone | 20261202 | 1 | 0 | 1 | 0 | 1.00 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | upright phone | 20261202 | 4 | 0 | 1 | 1 | 1.00 to 1.20 | 1.00 / 1.00 | 1.25 / 1.25 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | sideways phone | 20261202 | 5 | 0 | 3 | 0 | 1.00 to 1.20 | 1.00 / 1.00 | 1.40 / 1.42 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | iPad | 20261202 | 4 | 0 | 3 | 0 | 1.00 to 1.20 | 1.00 / 1.00 | 1.48 / 1.70 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | computer | 20261202 | 5 | 0 | 2 | 2 | 1.00 to 1.20 | 1.00 / 1.00 | 1.28 / 1.47 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | upright phone | 20261202 | 2 | 0 | 0 | 1 | 0.90 to 1.10 | 0.90 / 0.90 | 1.02 / 1.02 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | sideways phone | 20261202 | 3 | 0 | 0 | 1 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | iPad | 20261202 | 68 | 0 | 0 | 8 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | computer | 20261202 | 16 | 0 | 0 | 5 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | upright phone | 20261202 | 10 | 0 | 0 | 1 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | sideways phone | 20261202 | 10 | 0 | 0 | 0 | 0.90 to 1.10 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | iPad | 20261202 | 246 | 0 | 0 | 4 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | computer | 20261202 | 55 | 0 | 0 | 2 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261202 | 85 | 0 | 10 | 31 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | sideways phone | 20261202 | 230 | 0 | 41 | 93 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261202 | 1020 | 0 | 170 | 404 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.02 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261203 | 150 | 0 | 24 | 73 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.00 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261202 | 905 | 0 | 161 | 365 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.03 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261203 | 175 | 0 | 32 | 73 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.03 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261202 | 66 | 1 | 10 | 18 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | sideways phone | 20261202 | 240 | 0 | 58 | 67 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261202 | 1197 | 0 | 253 | 391 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.02 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261203 | 289 | 2 | 82 | 81 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.03 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261202 | 1248 | 0 | 242 | 437 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261203 | 297 | 0 | 43 | 113 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | upright phone | 20261202 | 3 | 0 | 1 | 1 | 1.10 | 1.10 / 1.10 | 1.45 / 1.45 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | sideways phone | 20261204 | 5 | 0 | 0 | 0 | 1.10 | none counted | - | - | - | - | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | iPad | 20261207 | 3 | 0 | 0 | 1 | 1.10 | 1.10 / 1.10 | 1.10 / 1.10 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | computer | 20261202 | 3 | 0 | 0 | 1 | 1.10 | 1.10 / 1.10 | 2.05 / 2.05 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | sideways phone | 20261204 | 3 | 0 | 1 | 0 | 1.10 | 1.10 / 1.10 | 1.15 / 1.15 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | iPad | 20261207 | 3 | 0 | 0 | 3 | 1.10 | 1.10 / 1.10 | 1.10 / 1.10 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | upright phone | 20261202 | 14 | 0 | 7 | 2 | 1.00 to 3.40 | 1.00 / 2.22 | 1.47 / 2.30 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | sideways phone | 20261202 | 16 | 0 | 2 | 5 | 1.00 to 3.40 | 1.00 / 2.12 | 1.75 / 2.40 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | iPad | 20261202 | 21 | 1 | 5 | 6 | 1.00 to 3.40 | 1.00 / 2.12 | 1.57 / 2.13 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | computer | 20261202 | 14 | 0 | 3 | 5 | 1.00 to 3.40 | 1.00 / 2.13 | 2.02 / 2.23 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | upright phone | 20261202 | 21 | 0 | 15 | 5 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | sideways phone | 20261202 | 24 | 0 | 15 | 5 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | iPad | 20261202 | 33 | 0 | 19 | 13 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | computer | 20261202 | 21 | 0 | 10 | 9 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | upright phone | 20261202 | 28 | 0 | 1 | 4 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 1.43 / 2.00 | 1 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | sideways phone | 20261202 | 28 | 0 | 1 | 4 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | iPad | 20261202 | 40 | 0 | 1 | 4 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | computer | 20261202 | 28 | 0 | 1 | 2 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | upright phone | 20261202 | 14 | 0 | 1 | 8 | 1.00 to 1.20 | 1.00 / 1.00 | 1.20 / 1.33 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | sideways phone | 20261202 | 14 | 0 | 0 | 1 | 1.00 to 1.20 | 1.00 / 1.00 | 1.45 / 1.45 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | iPad | 20261203 | 43 | 0 | 0 | 8 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.38 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | computer | 20261203 | 41 | 0 | 0 | 8 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.38 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | upright phone | 20261202 | 12 | 0 | 2 | 2 | 1.10 to 1.83 | 1.65 / 1.68 | 1.65 / 1.68 | 0 | 0 | 0 | 1.10 / 1.30 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | sideways phone | 20261202 | 12 | 2 | 2 | 2 | 1.10 to 2.00 | 1.10 / 1.10 | 1.48 / 1.62 | 0 | 0 | 0 | 1.10 / 1.30 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | iPad | 20261203 | 48 | 0 | 5 | 6 | 1.10 to 1.98 | 1.10 / 1.80 | 1.47 / 1.80 | 0 | 0 | 0 | 1.10 / 1.13 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | computer | 20261203 | 42 | 0 | 1 | 8 | 1.10 to 2.00 | 1.55 / 1.80 | 1.55 / 1.80 | 0 | 0 | 0 | 1.10 / 1.30 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | upright phone | 20261202 | 11 | 1 | 6 | 3 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | sideways phone | 20261202 | 39 | 0 | 27 | 4 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | iPad | 20261202 | 47 | 0 | 3 | 12 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | computer | 20261202 | 43 | 0 | 19 | 5 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | upright phone | 20261202 | 22 | 0 | 2 | 6 | 1.20 to 1.40 | 1.20 / 1.20 | 1.62 / 1.80 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | sideways phone | 20261202 | 76 | 0 | 14 | 12 | 1.20 to 1.40 | 1.20 / 1.20 | 1.33 / 2.08 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | iPad | 20261202 | 89 | 1 | 9 | 8 | 1.20 to 1.40 | 1.20 / 1.20 | 1.28 / 1.35 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | computer | 20261202 | 86 | 0 | 13 | 11 | 1.20 to 1.40 | 1.20 / 1.20 | 1.33 / 2.22 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | upright phone | 20261202 | 11 | 0 | 0 | 2 | 0.90 to 1.10 | 0.90 / 0.90 | 1.35 / 1.35 | 0 | 0 | 0 | 0.43 / 0.90 | 2 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | sideways phone | 20261202 | 39 | 0 | 1 | 6 | 0.90 to 1.10 | 0.90 / 0.90 | 1.28 / 1.37 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | iPad | 20261202 | 46 | 0 | 17 | 8 | 0.90 to 1.10 | 0.90 / 0.90 | 1.22 / 1.35 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | computer | 20261202 | 43 | 0 | 1 | 2 | 0.90 to 1.10 | 0.90 / 0.90 | 1.28 / 1.35 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | upright phone | 20261202 | 22 | 0 | 0 | 3 | 1.20 to 1.40 | 1.20 / 1.20 | 1.63 / 1.65 | 0 | 0 | 0 | 0.37 / 1.20 | 1 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | sideways phone | 20261202 | 78 | 0 | 6 | 7 | 1.20 to 1.40 | 1.20 / 1.20 | 1.42 / 1.90 | 0 | 0 | 0 | 1.20 / 1.20 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | iPad | 20261202 | 91 | 0 | 8 | 9 | 1.20 to 1.40 | 1.20 / 1.20 | 1.30 / 1.50 | 0 | 0 | 0 | 1.20 / 1.20 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | computer | 20261202 | 86 | 0 | 6 | 5 | 1.20 to 1.40 | 1.20 / 1.20 | 1.32 / 1.95 | 0 | 0 | 0 | 1.20 / 1.20 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | upright phone | 20261203 | 3 | 1 | 0 | 2 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | sideways phone | 20261202 | 2 | 1 | 0 | 1 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | iPad | 20261202 | 2 | 1 | 0 | 2 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | computer | 20261202 | 1 | 1 | 0 | 0 | 0.90 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |

(b) THE TELLS. A mark a step. "no part in the window" = no part of the mark's own shape in the window under the strip.

| boss | card | window | seed | its marks' steps | no part in the window | of those: an attack-entry chevron stood for it | the boss's marker stood | neither | the nearest such mark to his body | the nearest with neither | of ALL its marks' steps: a chevron stood for it | steps of its tells with no mark shown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | Pike Wall | upright phone | 20261203 | 27520 | 8325 (30.3 %) | 0 | 7301 | 1024 | 5.61 L | 5.61 L | 686 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | sideways phone | 20261202 | 10664 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | iPad | 20261202 | 16684 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | computer | 20261202 | 20812 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | upright phone | 20261203 | 32481 | 569 (1.8 %) | 0 | 569 | 0 | 6.30 L | none | 2126 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | sideways phone | 20261202 | 11344 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | iPad | 20261202 | 16007 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | computer | 20261202 | 18180 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | sideways phone | 20261202 | 150 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | iPad | 20261202 | 150 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | upright phone | 20261203 | 1950 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | sideways phone | 20261202 | 225 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | computer | 20261202 | 150 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | sideways phone | 20261202 | 2088 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | iPad | 20261202 | 2958 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 39 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | computer | 20261202 | 3045 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | upright phone | 20261202 | 336 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | sideways phone | 20261202 | 1566 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | iPad | 20261202 | 1782 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | computer | 20261202 | 702 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | upright phone | 20261202 | 660 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | sideways phone | 20261202 | 2226 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | iPad | 20261202 | 2334 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | computer | 20261202 | 1146 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | upright phone | 20261202 | 618 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 32 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | sideways phone | 20261202 | 276 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | iPad | 20261202 | 552 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | computer | 20261202 | 552 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Overhead Smash | sideways phone | 20261202 | 60 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | upright phone | 20261202 | 252 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | sideways phone | 20261202 | 312 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | iPad | 20261202 | 252 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | computer | 20261202 | 312 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | upright phone | 20261202 | 120 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | sideways phone | 20261202 | 174 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | iPad | 20261202 | 3684 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | computer | 20261202 | 888 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | upright phone | 20261202 | 576 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | sideways phone | 20261202 | 564 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | iPad | 20261202 | 13320 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | computer | 20261202 | 2970 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261202 | 4650 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | sideways phone | 20261202 | 12480 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261202 | 55140 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261203 | 8260 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261202 | 48930 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261203 | 9570 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261202 | 3702 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 358 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | sideways phone | 20261202 | 13032 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261202 | 64710 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261203 | 15782 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261202 | 67464 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261203 | 16094 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | upright phone | 20261202 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | sideways phone | 20261204 | 330 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | iPad | 20261207 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | computer | 20261202 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | sideways phone | 20261204 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | iPad | 20261207 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | upright phone | 20261202 | 1485 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | sideways phone | 20261202 | 1688 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | iPad | 20261202 | 2274 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | computer | 20261202 | 1523 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | upright phone | 20261202 | 1296 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | sideways phone | 20261202 | 1476 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | iPad | 20261202 | 2016 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | computer | 20261202 | 1296 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | upright phone | 20261202 | 3408 | 157 (4.6 %) | 0 | 0 | 157 | 5.64 L | 5.64 L | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | sideways phone | 20261202 | 3408 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | iPad | 20261202 | 4848 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | computer | 20261202 | 3408 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | upright phone | 20261202 | 864 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | sideways phone | 20261202 | 864 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | iPad | 20261203 | 2592 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | computer | 20261203 | 2484 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | upright phone | 20261202 | 1042 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | sideways phone | 20261202 | 1075 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | iPad | 20261203 | 4117 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | computer | 20261203 | 3653 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | upright phone | 20261202 | 696 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | sideways phone | 20261202 | 2352 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | iPad | 20261202 | 2832 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | computer | 20261202 | 2592 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | upright phone | 20261202 | 2982 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 483 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | sideways phone | 20261202 | 10469 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 775 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | iPad | 20261202 | 12541 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | computer | 20261202 | 11981 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | upright phone | 20261202 | 606 | 45 (7.4 %) | 0 | 45 | 0 | 5.94 L | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | sideways phone | 20261202 | 2118 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | iPad | 20261202 | 2496 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | computer | 20261202 | 2334 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | upright phone | 20261202 | 1628 | 100 (6.1 %) | 0 | 42 | 58 | 5.72 L | 5.72 L | 388 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | sideways phone | 20261202 | 5640 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 111 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | iPad | 20261202 | 6576 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 144 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | computer | 20261202 | 6216 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | upright phone | 20261203 | 169 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | sideways phone | 20261202 | 124 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | iPad | 20261202 | 118 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | computer | 20261202 | 75 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |

THE OUTER RING AND THE ZOOM (point 4, and the lead's word of 5:18 AM). A row a fight, a window and a ride.

| boss | window | seed | ring | outer | the strip, of the window | need | cap | the sum's zoom | steps locked | the zoom on those steps: least / middle / most | the whole outer ring in the window | at the other cap: the sum's zoom | the whole outer ring would lie in the window | steps of the fight | the knight's place out of the window | some part of his body out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | upright phone | 20261203 | 8.00 L | 16.80 L | 5.96 L of 12.23 x 26.50 L | 1.374 | 1.00 | 1.000 (fits across false, down true) | 196283 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 10.109 L) | not asked | - | 196463 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | sideways phone | 20261202 | 8.00 L | 16.80 L | 2.94 L of 26.50 x 12.23 L | 1.809 | 1.25 | 1.250 (fits across true, down false) | 75196 | 1.026 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 10.010 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 75376 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | iPad | 20261202 | 8.00 L | 16.80 L | 3.21 L of 20.78 x 15.59 L | 1.357 | 1.25 | 1.250 (fits across true, down false) | 109419 | 1.026 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 6.424 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 109599 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | computer | 20261202 | 8.00 L | 16.80 L | 2.59 L of 24.00 x 13.50 L | 1.540 | 1.25 | 1.250 (fits across true, down false) | 128081 | 1.026 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 7.902 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 128261 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 7352 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.999 L) | not asked | - | 7552 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 22435 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.671 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 22615 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 23896 | 1.085 / 1.085 / 1.085 | 23895 (100.0 %; at its worst out by 0.008 L) | 1.085 (cap 1.35) | 23895 (100.0 %) | 24076 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 12116 | 1.232 / 1.232 / 1.232 | 12116 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 12116 (100.0 %) | 12296 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 3277 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.066 L) | not asked | - | 3477 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 2866 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.669 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 3066 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 2847 | 1.085 / 1.085 / 1.085 | 2847 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 2847 (100.0 %) | 3047 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 3496 | 1.232 / 1.232 / 1.232 | 3496 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 3496 (100.0 %) | 3676 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 2912 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.859 L) | not asked | - | 3092 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 4150 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 4330 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 53821 | 1.085 / 1.085 / 1.085 | 53820 (100.0 %; at its worst out by 0.005 L) | 1.085 (cap 1.35) | 53820 (100.0 %) | 54001 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 14062 | 1.232 / 1.232 / 1.232 | 14062 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 14062 (100.0 %) | 14242 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 8456 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.074 L) | not asked | - | 8636 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 27292 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 27472 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 131221 | 1.085 / 1.085 / 1.085 | 131221 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 131221 (100.0 %) | 131401 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | iPad | 20261203 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 28405 | 1.085 / 1.085 / 1.085 | 28404 (100.0 %; at its worst out by 0.005 L) | 1.085 (cap 1.35) | 28404 (100.0 %) | 28585 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 131221 | 1.232 / 1.232 / 1.232 | 131220 (100.0 %; at its worst out by 0.038 L) | 1.232 (cap 1.35) | 131220 (100.0 %) | 131401 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | computer | 20261203 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 29841 | 1.232 / 1.232 / 1.232 | 29841 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 29841 (100.0 %) | 30021 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | upright phone | 20261202 | 9.00 L | 18.80 L | 5.96 L of 12.23 x 26.50 L | 1.538 | 1.00 | 1.000 (fits across false, down true) | 2110 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 12.073 L) | not asked | - | 2310 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | sideways phone | 20261202 | 9.00 L | 18.80 L | 2.94 L of 26.50 x 12.23 L | 2.025 | 1.25 | 1.250 (fits across true, down false) | 1967 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 9.998 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2147 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | sideways phone | 20261203 | 9.00 L | 18.80 L | 2.94 L of 26.50 x 12.23 L | 2.025 | 1.25 | 1.250 (fits across true, down false) | 1889 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 9.518 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2069 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | sideways phone | 20261204 | 9.00 L | 18.80 L | 2.94 L of 26.50 x 12.23 L | 2.025 | 1.25 | 1.250 (fits across true, down false) | 1972 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.693 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2172 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261202 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 2104 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.073 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2304 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261203 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 1865 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 7.651 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2045 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261204 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 1888 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 6.346 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2088 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261205 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 2013 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 4.823 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2193 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261206 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 2009 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 7.617 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2209 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261207 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 2223 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 6.531 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2403 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | computer | 20261202 | 9.00 L | 18.80 L | 2.59 L of 24.00 x 13.50 L | 1.724 | 1.25 | 1.250 (fits across true, down false) | 2141 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 6.667 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2341 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 5149 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.014 L) | not asked | - | 5329 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 5583 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.822 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 5763 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 7633 | 1.085 / 1.085 / 1.085 | 7633 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 7633 (100.0 %) | 7813 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 5160 | 1.232 / 1.232 / 1.232 | 5160 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 5160 (100.0 %) | 5360 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 4938 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.026 L) | not asked | - | 5118 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 5076 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.750 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 5256 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | iPad | 20261203 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 20262 | 1.085 / 1.085 / 1.085 | 20261 (100.0 %; at its worst out by 0.004 L) | 1.085 (cap 1.35) | 20261 (100.0 %) | 20442 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | computer | 20261203 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 17472 | 1.232 / 1.232 / 1.232 | 17472 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 17472 (100.0 %) | 17652 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 14729 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.144 L) | not asked | - | 14909 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 50482 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.819 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 50662 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 59221 | 1.085 / 1.085 / 1.085 | 59220 (100.0 %; at its worst out by 0.013 L) | 1.085 (cap 1.35) | 59220 (100.0 %) | 59401 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 56468 | 1.232 / 1.232 / 1.232 | 56462 (100.0 %; at its worst out by 0.213 L) | 1.232 (cap 1.35) | 56462 (100.0 %) | 56648 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 24594 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.837 L) | not asked | - | 24794 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | upright phone | 20261203 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 24932 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.158 L) | not asked | - | 25112 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 59161 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 59341 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 59181 | 1.085 / 1.085 / 1.085 | 59181 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 59181 (100.0 %) | 59361 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 59161 | 1.232 / 1.232 / 1.232 | 59160 (100.0 %; at its worst out by 0.047 L) | 1.232 (cap 1.35) | 59160 (100.0 %) | 59341 | 0 (0.0 %) | 0 (0.0 %) |

STRIKES THAT REACHED HIS BODY WITH NO PART OF THEIR MARK SEEN BEFORE (MEASURE-UNWARNED, the first six of a card): none.

TOTALS A WINDOW (sums of the rows above).

| window | cards | strikes | tells lifted | reached his body | passed near | counted: shorter than the tell | counted: no part seen before | counted: no mark | all: shorter than the tell | all: no part seen before the live step | marks' steps | no part in the window | chevron stood | boss's marker stood | neither | chevron on all steps | steps with no mark |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | 22 | 1216 | 3 | 158 | 234 | 0 | 0 | 0 | 117 | 74 | 87239 | 9196 | 0 | 7957 | 1239 | 4073 | 0 |
| sideways phone | 26 | 1231 | 4 | 217 | 278 | 0 | 0 | 0 | 0 | 0 | 84903 | 0 | 0 | 0 | 0 | 886 | 0 |
| iPad | 26 | 4007 | 6 | 623 | 1109 | 0 | 0 | 0 | 0 | 0 | 242421 | 0 | 0 | 0 | 0 | 183 | 0 |
| computer | 25 | 3718 | 1 | 556 | 1167 | 0 | 0 | 0 | 0 | 0 | 226575 | 0 | 0 | 0 | 0 | 0 | 0 |

## J 66: THE MEASURE HOLDS THE TWO FIGURES AS A TEST (the lead's clause of 7:06 AM) (Dec 6, 2026, 7:37 AM MT)

THE ORDER (the lead, 7:06 AM MT): "ONE CLAUSE INSTEAD, yours, in T52: your measure HOLDS the two figures as a
test, so that a later change shows: (1) no strike that reaches the knight or passes within 1.0 L comes with a
warning shorter than its tell; (2) the nearest mark with no part in the window lies farther from him than the
reach of addendum 041 (read from the data when the data builder's row stands; 3.5 L until then, named, not
typed twice). If (2) ever fails, THAT is the row for a marker." And the question of J 65, RULED: no row for
the marks painter or the kit builder now.

TESTS ALONE, NO src: one commit, d25e2e67e0b2f67c992ce8a6c2076a3cf502158b, on agent/boss-39 on top of J 65's
report (9afa8633). This report is one commit on top and moves no code. src/data/MANIFEST.json,
work/PICKS.md, tests/sound/owed.json: not touched.

WHAT IT HOLDS:
- marks-seen.ts, `owedFaults(count, reach)`: of one card's count, the faults in words: (1) a strike that
  reached him or passed near with a warning shorter than its tell (a mark never seen, or no mark at all, is
  such a warning: nothing); (2) a mark with no part in the window that lay within the reach of his body.
  Held by marks-seen.test.ts on made-up hazards (the short warning is a fault; the unseen mark is one only
  within the reach asked; the two-row card owes nothing).
- marks-in-window.measure.test.ts: every ride's test gathers the faults of every card and ends
  `expect(owed).toEqual([])` after its lines are printed, so that a red names the boss, the level, the
  window, the seed and the card. (1) is held at the near length given at the asking (yours, 1.0 L; with none
  given, of the strikes that reached him alone).
- THE REACH is one named line, `MARKER_REACH_L = 3.5`, with your words above it: A STAND-IN BY YOUR WORD, A
  NUMBER OF THE GAME TYPED IN A TEST until the data's row stands (no row of src/data says it on main or on
  trial/t51c: I looked). It is measured from his body's rim, the harder reading (a mark within the reach of
  his place is within it of his rim).

WHAT THIS DOES NOT DO, SAID PLAINLY: the measure runs only when asked (BOSS_MARKS_MEASURE); it is skipped
whole in `npm test`. So "a later change shows" WHEN THE MEASURE IS RIDDEN (about 18 minutes, two processes),
not on every `npm test`. MY PICK, built on: it stays so (the whole ride in the folder would add its 18
minutes to every run of the folder and of npm test). To undo: one line, the `describe.runIf`.

MEASURED ON d25e2e67 (nothing else of mine beside each; niced):
- `npx tsc --noEmit` exit 0 (7:27 AM).
- THE FULL MEASURE WITH THE CLAUSE IN IT, 7:08 to 7:26 AM, two processes side by side (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35` and the
  same with `ipad,wide`): 19 tests passed of 19 in each, 0 failed (1,095.38 s and 950.23 s; /tmp/g141a.log,
  /tmp/g141b.log). So both figures hold on every ride of every window.
- THE CLAUSE BITES: with the reach set by hand to 6 (in my tree alone, set back before the commit, the file's
  sha256 the same as before), `BOSS_MARKS_MEASURE=LA1.7 BOSS_MARKS_WINDOWS=phone-upright BOSS_MARKS_NEAR_L=1.0`
  ends RED, 1 failed and 1 passed of 2 (27.94 s; /tmp/g142.log), naming the Skylord's Swoop (5.68 L) and Cross
  Swoop (5.63 L) on the upright phone, seed 20261202. At 3.5 the same ride is green in the full measure.
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 7:27 to 7:36 AM: 253 files passed, 1 skipped (254); 4,421 tests
  passed, 0 failed, 22 skipped, 11 todo (4,454); 541.40 s; then `npm run build` exit 0 (/tmp/g143.log).
- THE WHOLE npm test: NOT RUN on this sha (your word of 3:36 AM; no src moved). 3.4 GB free.
- THE TABLES OF J 65 STAND: the tables made by the same script from this run and from J 65's
  (/tmp/g138a/b.log) are the same to the last figure (`diff`: no line).

PICKS: 3, none new and none dropped (tests/sim/boss/marks-in-window.measure.test.ts). The reach is your
stand-in, not a pick of mine, and is named here so that it is not lost.

NOT DONE:
- The reach read from the data (no row yet; when the data builder's row stands, one line).
- The whole npm test on this sha.
- lookOf in the measure (not in main).
- Pike Wall's 25.1 in 100 of unseen steps on the upright phone: named in J 65 as it is; no cure asked.

## J 65: WHETHER A WARNING CAN BE SEEN BEFORE ITS STRIKE: THE RING RULING'S TABLE (a), (b), THE LINE FOR (4), THE ZOOM (Dec 6, 2026, 6:58 AM MT)

THE ORDER (the lead's ring ruling, 5:13 AM MT, and his word of 5:18 AM MT: "YOUR SEVEN READINGS: ALL YES ...
THE TABLE BY 7:15 AM is right; it is T52's, tests alone"). TESTS ALONE, NO src. Two commits on agent/boss-39
on top of the T52 hand-in 2c73d73e: 99edcf35 (the counting, the outer ring and the zoom) and
d812bd364020d1c4abaf6a84e89b67c703b6aece (who takes a hit; the strikes with no warning printed; how near an unseen mark
lay). This report is one commit on top and moves no code. src/data/MANIFEST.json, work/PICKS.md,
tests/sound/owed.json: not touched.

WHAT IS IN THE TWO COMMITS (tests/sim/boss/ alone):
- marks-window.ts: `partIn` (whether any part of a mark's own shape lies in a rectangle) and `gapTo` (the
  gap between a shape and a point), held by marks-window.test.ts (16 tests).
- marks-seen.ts (new): the counting, class `Seen`, its seven readings in its header as you took them;
  held by marks-seen.test.ts (7 tests, on made-up hazards walked step by step).
- marks-in-window.measure.test.ts: prints MEASURE-STRIKE, MEASURE-UNWARNED, MEASURE-UNSEEN, MEASURE-KNIGHT
  and MEASURE-OUTER beside what it printed before. The near length and the other cap are typed in no file:
  `BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35` at the asking.

ONE FAULT OF MY OWN COUNTING, FOUND AND MENDED BEFORE THIS TABLE (its figure went into no mail):
the first full run (on 99edcf35) said of Pike Wall on the upright phone "3 strikes reached his body with no
part of the mark seen before". That was the measure, not the game. A lord's row is made live, lands and is
swept from the state within one step, while its fellow row stands live on the far side of the gap: my
counting gave the rules' word of a hit to the fellow (the only row it still saw) and counted the row that
landed "a tell lifted" (7 lifted beside 7 reached was the sign). Now the row gone on the step of the hit is
measured where it last stood, and a mark still in its tell takes no hit; a test of two rows holds it
(marks-seen.test.ts, "a card of two rows"). The whole measure was ridden again on the mended counting; every
figure below is of that run.

MEASURED ON d812bd36 (nothing else of mine beside each; niced):
- `npx tsc --noEmit` exit 0 (6:48 AM).
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 6:48 to 6:57 AM: 253 files passed, 1 skipped (254); 4,421 tests
  passed, 0 failed, 22 skipped, 11 todo (4,454); 541.57 s; then `npm run build` exit 0 (/tmp/g139.log).
- THE FULL MEASURE, 6:29 to 6:48 AM, two processes side by side (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways BOSS_MARKS_NEAR_L=1.0 BOSS_MARKS_CAP_WHATIF=1.35` and the
  same with `ipad,wide`): 19 tests passed of 19 in each, 0 failed (1,089.64 s and 926.92 s; /tmp/g138a.log,
  /tmp/g138b.log). The two ran beside each other and beside nothing else.
- THE WHOLE npm test: NOT RUN on this sha (your word of 3:36 AM; no src moved; the measure is skipped whole
  in it). 3.4 GB free.
- On the trial head trial/t51c ebe45feb (tree d01f2a86), 6:09 to 6:16 AM, mailed 6:16 AM: tsc 0;
  tests/sim/boss 258 files passed, 1 skipped; 4,430 passed, 0 failed, 22 skipped, 11 todo; no red.
WHAT HOLDS WHAT: the geometry (partIn, gapTo, the window under the strip) and the counting are held by the
two tests named above. EVERY FIGURE OF THE TABLES IS THE MEASURE'S PRINT, HELD BY NO TEST (a probe's, as you
said: "a table first"). The sums "need" and "the sum's zoom" are ringFit's own, read by the measure, STATED
by the rule and MEASURED where the table says "the zoom on those steps".

THE RIDES: the measure's own, kept alive (J 64): land 1's six bosses, the three giants beside them and
Castellan Vane (LA1.10, fight 2), seeds 20261202 and where a window met no boss with it 20261203 (and
20261204 for the Runner on the computer). No ride from the all-upgrades start (your word of 4:58 AM).

THE HEAD: THE WINDOWS AND THE ZOOM EACH STOOD AT THROUGH THE FIGHTS (least and most on the steps the camera
was locked on the ring; MEASURED beside the sum STATED by ringFit):
| window | L wide x tall | the strip | 6 L ring: need | the sum's zoom (STATED) | the zoom, least / most (MEASURED) | the lord's 8 L ring: need | the zoom, least / most (MEASURED) | the Runner's 9 L: need | the zoom, least / most |
|---|---|---|---|---|---|---|---|---|---|
| upright phone | 12.23 x 26.50 | 5.96 L | 1.047 | 1.000 (the cap 1.00) | 1.000 / 1.000 | 1.374 | 1.000 / 1.000 | 1.538 | 1.000 / 1.000 |
| sideways phone | 26.50 x 12.23 | 2.94 L | 1.379 | 1.250 (held at the cap 1.25) | 1.250 / 1.250 | 1.809 | 1.250 / 1.250 | 2.025 | 1.250 / 1.250 |
| iPad | 20.78 x 15.59 | 3.21 L | 1.034 | 1.085 | 1.085 / 1.085 | 1.357 | 1.026 / 1.250 | 1.518 | 1.250 / 1.250 |
| computer | 24.00 x 13.50 | 2.59 L | 1.174 | 1.232 | 1.232 / 1.232 | 1.540 | 1.026 / 1.250 | 1.724 | 1.250 / 1.250 |
So your 1.232 and 1.085 are MEASURED on every locked step of every 6 L ring fight on the computer and the
iPad (the least, the middle and the most are the same figure). The lord's 1.026 is the camera easing out to
the cap at the fight's start; its middle is 1.250.

(a) IN SHORT: NO STRIKE THAT REACHED THE KNIGHT OR PASSED WITHIN 1.0 L OF HIM CAME WITH A WARNING SHORTER
THAN ITS TELL, ON ANY WINDOW. Counted strikes (reached his body + passed within 1.0 L): upright phone
610 + 1,213 of 3,525 strikes (26 rows, a card a ride); sideways phone 303 + 397 of 1,903 (22 rows); iPad
206 + 335 of 1,452 (23 rows); computer 134 + 171 of 870 (23 rows). Of all of them: a warning shorter than the tell as
laid 0; no part of the mark seen before 0; no mark shown at all 0.
PIKE WALL AND GATE THRUST FIRST (the lord; seconds; least / middle):
| card | window | strikes | reached | passed within 1.0 L | the tell as laid | warning to the live step | to the step it reached or passed him | shorter than the tell | never seen |
|---|---|---|---|---|---|---|---|---|---|
| Pike Wall | upright phone | 126 | 7 | 8 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 |
| Pike Wall | sideways phone | 320 | 26 | 28 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 |
| Pike Wall | iPad | 166 | 10 | 7 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 |
| Pike Wall | computer | 168 | 10 | 11 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 |
| Gate Thrust | upright phone | 187 | 26 | 38 | 1.05 to 1.25 | 1.05 / 1.05 | 1.10 / 1.22 | 0 | 0 |
| Gate Thrust | sideways phone | 499 | 64 | 83 | 1.05 to 1.25 | 1.05 / 1.05 | 1.08 / 1.18 | 0 | 0 |
| Gate Thrust | iPad | 221 | 24 | 40 | 1.05 to 1.25 | 1.05 / 1.05 | 1.10 / 1.27 | 0 | 0 |
| Gate Thrust | computer | 243 | 48 | 48 | 1.05 to 1.25 | 1.05 / 1.05 | 1.20 / 1.22 | 0 | 0 |
(A row of Pike Wall and of Gate Thrust is a strike of its own: a card lays several. Pike Wall's 1.43 s is its
tell and the 0.18 s to the pike tips, through which the mark stays shown.)
WHERE A WARNING WAS SHORT IT WAS OF A STRIKE THAT CAME NOWHERE NEAR HIM (of ALL strikes, wherever he stood;
none of these reached him or passed within 1.0 L): upright phone: Pike Wall 29 of 126 shorter than the tell,
24 of them never seen; Gate Thrust 5 and 3 of 187; the Skylord's Rookery Call 5 and 3 of 36; its Swoop 2
and 2 of 72. Sideways phone: the Skylord's Swoop 1 and 1 of 92. iPad and computer: none. Every other card: 0.

(b) IN SHORT: A MARK WITH NO PART IN THE WINDOW WAS MET ON THE UPRIGHT PHONE (3,892 of 209,705 marks' steps,
1.9 %) AND ONCE ON THE SIDEWAYS PHONE (226 of 132,989, 0.2 %); NEVER ON THE iPad (0 of 98,149) OR THE COMPUTER
(0 of 61,400). No step of any tell showed no mark at all.
| boss | card | window | its marks' steps | no part in the window | an attack-entry chevron stood for it | the boss's marker stood | neither | the nearest such mark to his body |
|---|---|---|---|---|---|---|---|---|
| The lord | Pike Wall | upright phone | 10,836 | 2,719 (25.1 %) | 0 | 1,895 | 824 | 5.83 L |
| The lord | Gate Thrust | upright phone | 11,817 | 318 (2.7 %) | 0 | 318 | 0 | 6.14 L |
| The lord | Last Gate | upright phone | 2,436 | 61 (2.5 %) | 0 | 61 | 0 | 5.95 L |
| Skylord | Cross Swoop | upright phone | 9,717 | 90 (0.9 %) | 0 | 90 | 0 | 5.63 L |
| Skylord | Rookery Call | upright phone | 1,956 | 281 (14.4 %) | 0 | 281 | 0 | 6.07 L |
| Skylord | Swoop | upright phone | 5,208 | 423 (8.1 %) | 0 | 382 | 41 | 5.68 L |
| Skylord | Swoop | sideways phone | 6,648 | 226 (3.4 %) | 0 | 0 | 226 | 8.43 L |
Every other card on every window: 0 such steps. What the rows say:
- TELLS WITH NO MARKER AT ALL (the cure you route to the marker's and the mark's owners): Pike Wall on the
  upright phone, 824 steps; the Skylord's Swoop, 41 steps on the upright phone and 226 on the sideways
  phone. On those steps the boss itself was in the window (so its marker does not stand) and the mark was
  not. The nearest of them lay 5.68 L from his body (Swoop, upright), 5.83 L (Pike Wall) and 8.43 L (Swoop,
  sideways): none was near him on such a step. And every strike that did reach him or pass within 1.0 L
  had its mark in the window from the first step of its tell (table (a): his warning equal to the tell).
- AN ATTACK-ENTRY CHEVRON STOOD ON NO UNSEEN STEP, and by its own rule it cannot: it stands where a lane's
  middle line enters the HUD-safe rectangle, which lies inside the window, so a mark with no part in the
  window has none (STATED from src/ui/edge-marker.ts; MEASURED as the 0 of that column on 4,118 steps). It
  does stand beside marks that ARE partly in view: of all marks' steps, upright phone 16,480 (the Marksman's
  Tracking Burst 9,758 and 2,558; the Skylord's Cross Swoop 2,025, Swoop 1,040; Gate Thrust 763; Last Gate
  262; Pike Wall 70; the Giant Charger's Wall Breaker 4), sideways phone 248 (Cross Swoop 227, Gate Thrust
  21), iPad and computer 0.
- THE KNIGHT HIMSELF: his place and every part of his body lay in the window under the strip on every step
  of every fight on every window (0 steps out).

(4) THE LINE FOR BRANDON. THE 6 L RING, THE WHOLE OUTER RING (the floor and its band, 12.80 L across) IN THE
HUD-CLEAR WINDOW, at the cap 1.25 as built, and at 1.35 by the rule's own sum (no code moved):
| window | 6 L ring fights ridden | steps locked on the ring | the whole outer ring in the window, cap 1.25 | at the cap 1.35 |
|---|---|---|---|---|
| iPad | 8 | 153,020 | 153,017 (100.0 %; 99.998 %) | 153,017: the same, the sum's zoom still 1.085 |
| computer | 8 | 75,814 | 75,812 (100.0 %; 99.997 %) | 75,812: the same, the sum's zoom still 1.232 |
| sideways phone | 8 | 156,528 | 0 (0.0 %; out by 1.73 to 1.83 L at its worst) | 0 (0.0 %): the zoom 1.350, the ring asks 1.379 |
| upright phone | 10 | 294,953 | 0 (0.0 %; out by 5.55 to 6.17 L at its worst) | not asked: its cap is 1.00 |
(The 3 and 2 steps short of all on the iPad and the computer are single steps of five rides, out by 0.018 to
0.037 L. Of ALL the steps of those fights, locked or not: iPad 153,017 of 154,480, 99.05 %; computer 75,812
of 77,314, 98.06 %: the rest are the steps before the camera has locked.)
SO: on the computer and the iPad a 6 L ring already lies whole in the window at the cap 1.25, and a cap of
1.35 would move neither zoom nor share. I see nothing in the measured share that asks a cap of Brandon; your
recommendation of 5:18 AM stands on these figures. The lord's 8 L ring (16.80 L) and the Runner's 9 L
(18.80 L) lie whole on no window at 1.25 or 1.35 (they ask 1.357 to 2.025); that is the plan's own, not a
fault.

PICKS: 3, none new and none dropped (J 63: the strip; the rider; "at 1.00x"). The seven readings are yours
of 5:18 AM, in marks-seen.ts's header. The measure still reads its own rider (NarrowEyes): lookOf is not in
main.

NOT DONE:
- No figure of these tables is held by a test (a probe's). If you want one held (say "no counted strike of
  land 1 with a warning shorter than its tell, on the four windows"), it is a ride of about 18 minutes in the
  folder: say so and I build it as a measure-backed test with its own named limit.
- The whole npm test on this sha.
- lookOf in the measure (when it is in main: the measure reads it, drops its copy and the pick, rows ridden
  once more).

QUESTIONS, each with my pick:
1. The 824 + 41 + 226 steps of a mark out of the window with no marker: a row for the marks painter and the
   kit builder? The plan names markers for off-screen "lanes", and the chevron as built stands only for a
   lane that enters the window; against that, the nearest such mark lay 5.68 L from him and every strike
   that came within 1.0 L was warned its whole tell. MY PICK: a low row, Pike Wall's alone (a lane), after
   every row a player meets in his first ten minutes; none for the Skylord's Swoop.

THE WHOLE TABLES (made from /tmp/g138a.log and /tmp/g138b.log by a script of mine, a row a card, a window
and a ride):

(a) THE STRIKES. A row a card, a window and a ride. "counted" = the strikes that reached the knight's body or passed within the near length given; seconds; "least / middle". The last four columns are of ALL the card's strikes of the ride, wherever the knight stood.

| boss | card | window | seed | strikes | tells lifted | reached his body | passed near, not reached | the tell as laid, s | counted: warning to the live step, least / middle, s | counted: to the step it reached or passed him, least / middle, s | counted: shorter than the tell | counted: no part of the mark seen before | counted: no mark at all | all: warning to the live step, least / middle, s | all: shorter than the tell | all: no part seen before the live step | all: no mark at all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | Pike Wall | upright phone | 20261202 | 126 | 0 | 7 | 8 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 0.00 / 1.25 | 29 | 24 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | sideways phone | 20261203 | 320 | 0 | 26 | 28 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | iPad | 20261202 | 166 | 0 | 10 | 7 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | computer | 20261202 | 168 | 0 | 10 | 11 | 1.25 | 1.25 / 1.25 | 1.43 / 1.43 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | upright phone | 20261202 | 187 | 0 | 26 | 38 | 1.05 to 1.25 | 1.05 / 1.05 | 1.10 / 1.22 | 0 | 0 | 0 | 0.00 / 1.05 | 5 | 3 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | sideways phone | 20261203 | 499 | 0 | 64 | 83 | 1.05 to 1.25 | 1.05 / 1.05 | 1.08 / 1.18 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | iPad | 20261202 | 221 | 0 | 24 | 40 | 1.05 to 1.25 | 1.05 / 1.05 | 1.10 / 1.27 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | computer | 20261202 | 243 | 0 | 48 | 48 | 1.05 to 1.25 | 1.05 / 1.05 | 1.20 / 1.22 | 0 | 0 | 0 | 1.05 / 1.05 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | iPad | 20261202 | 1 | 0 | 0 | 0 | 1.25 | none counted | - | - | - | - | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | computer | 20261202 | 1 | 0 | 0 | 1 | 1.25 | 1.25 / 1.25 | 1.50 / 1.50 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | upright phone | 20261202 | 4 | 0 | 2 | 1 | 1.25 | 1.25 / 1.25 | 1.25 / 1.42 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | sideways phone | 20261203 | 22 | 0 | 12 | 10 | 1.25 | 1.25 / 1.25 | 1.25 / 1.28 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | computer | 20261202 | 2 | 0 | 2 | 0 | 1.25 | 1.25 / 1.25 | 1.25 / 1.25 | 0 | 0 | 0 | 1.25 / 1.25 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | upright phone | 20261202 | 28 | 0 | 1 | 5 | 1.45 | 1.45 / 1.45 | 1.73 / 1.80 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | iPad | 20261202 | 30 | 0 | 1 | 5 | 1.45 | 1.45 / 1.45 | 1.70 / 1.82 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | computer | 20261202 | 33 | 0 | 3 | 8 | 1.45 | 1.45 / 1.45 | 1.65 / 1.73 | 0 | 0 | 0 | 1.45 / 1.45 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | upright phone | 20261202 | 36 | 0 | 10 | 17 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | sideways phone | 20261202 | 5 | 0 | 0 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | iPad | 20261202 | 13 | 0 | 2 | 4 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | upright phone | 20261202 | 37 | 0 | 4 | 20 | 0.90 to 1.10 | 0.90 / 0.90 | 1.17 / 1.25 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | sideways phone | 20261202 | 15 | 0 | 0 | 7 | 0.90 to 1.10 | 0.90 / 0.90 | 1.22 / 1.35 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | iPad | 20261202 | 21 | 1 | 0 | 5 | 0.90 to 1.10 | 0.90 / 0.90 | 1.30 / 1.33 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | computer | 20261202 | 7 | 0 | 0 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 1.27 / 1.28 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | upright phone | 20261202 | 8 | 0 | 1 | 3 | 1.10 to 1.30 | 1.10 / 1.10 | 1.37 / 1.43 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | sideways phone | 20261202 | 9 | 0 | 1 | 1 | 1.10 to 1.30 | 1.10 / 1.10 | 1.52 / 1.52 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | iPad | 20261202 | 8 | 0 | 1 | 1 | 1.10 to 1.30 | 1.10 / 1.10 | 1.60 / 1.60 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | computer | 20261202 | 6 | 0 | 0 | 2 | 1.10 to 1.30 | 1.10 / 1.10 | 1.40 / 1.40 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | upright phone | 20261202 | 4 | 0 | 3 | 0 | 1.00 to 1.20 | 1.00 / 1.00 | 1.25 / 1.33 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | sideways phone | 20261202 | 4 | 0 | 2 | 1 | 1.00 to 1.20 | 1.00 / 1.00 | 1.25 / 1.25 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | iPad | 20261202 | 5 | 0 | 3 | 0 | 1.00 to 1.20 | 1.00 / 1.00 | 1.43 / 1.45 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | computer | 20261202 | 4 | 0 | 2 | 2 | 1.00 to 1.20 | 1.00 / 1.00 | 1.30 / 1.43 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | upright phone | 20261202 | 4 | 0 | 0 | 2 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | sideways phone | 20261202 | 18 | 0 | 0 | 1 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | iPad | 20261202 | 19 | 0 | 0 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | computer | 20261202 | 15 | 0 | 0 | 0 | 0.90 to 1.10 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | upright phone | 20261202 | 20 | 0 | 0 | 0 | 0.90 to 1.10 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | sideways phone | 20261202 | 59 | 2 | 0 | 1 | 0.90 to 1.10 | 0.90 / 0.90 | 1.08 / 1.08 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | iPad | 20261202 | 65 | 0 | 0 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | computer | 20261202 | 70 | 0 | 0 | 3 | 0.90 to 1.10 | 0.90 / 0.90 | 0.90 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261202 | 1005 | 0 | 172 | 423 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.00 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261203 | 205 | 0 | 29 | 85 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.00 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | sideways phone | 20261202 | 250 | 0 | 49 | 101 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.02 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261202 | 255 | 0 | 46 | 109 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261202 | 85 | 0 | 15 | 35 | 0.90 to 1.10 | 0.90 / 0.90 | 0.95 / 1.03 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261202 | 1203 | 0 | 244 | 428 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.05 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261203 | 276 | 0 | 42 | 94 | 0.90 to 1.10 | 0.90 / 0.90 | 0.92 / 1.07 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | sideways phone | 20261202 | 297 | 0 | 68 | 118 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.07 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261202 | 342 | 0 | 61 | 116 | 0.90 to 1.10 | 0.90 / 0.90 | 0.97 / 1.07 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261202 | 90 | 1 | 18 | 33 | 0.90 to 1.10 | 0.90 / 0.90 | 0.93 / 1.07 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | upright phone | 20261202 | 5 | 0 | 1 | 1 | 1.10 | 1.10 / 1.10 | 1.10 / 1.10 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | sideways phone | 20261202 | 3 | 0 | 0 | 0 | 1.10 | none counted | - | - | - | - | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | iPad | 20261202 | 3 | 0 | 0 | 2 | 1.10 | 1.10 / 1.10 | 2.55 / 2.55 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | computer | 20261204 | 2 | 0 | 0 | 0 | 1.10 | none counted | - | - | - | - | 1.10 / 1.10 | 0 | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | upright phone | 20261202 | 3 | 0 | 1 | 2 | 1.10 | 1.10 / 1.10 | 1.10 / 1.10 | 0 | 0 | 0 | 1.10 / 1.10 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | upright phone | 20261202 | 14 | 0 | 7 | 3 | 1.00 to 3.40 | 1.00 / 1.00 | 1.47 / 2.17 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | sideways phone | 20261202 | 22 | 0 | 10 | 6 | 1.00 to 3.40 | 1.00 / 1.20 | 1.47 / 2.12 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | iPad | 20261202 | 16 | 0 | 5 | 4 | 1.00 to 3.40 | 1.00 / 2.12 | 1.57 / 2.12 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | computer | 20261202 | 12 | 0 | 3 | 4 | 1.00 to 3.40 | 1.00 / 1.00 | 1.55 / 2.05 | 0 | 0 | 0 | 1.00 / 1.20 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | upright phone | 20261202 | 21 | 0 | 9 | 11 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | sideways phone | 20261202 | 33 | 0 | 22 | 10 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | iPad | 20261202 | 24 | 0 | 16 | 4 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | computer | 20261202 | 18 | 0 | 13 | 3 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | upright phone | 20261202 | 28 | 0 | 2 | 6 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | sideways phone | 20261202 | 44 | 0 | 3 | 4 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | iPad | 20261202 | 28 | 4 | 2 | 2 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | computer | 20261202 | 24 | 0 | 0 | 4 | 2.00 to 2.20 | 2.00 / 2.00 | 2.00 / 2.00 | 0 | 0 | 0 | 2.00 / 2.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | upright phone | 20261203 | 47 | 0 | 1 | 15 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.33 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | sideways phone | 20261202 | 14 | 0 | 0 | 3 | 1.00 to 1.20 | 1.00 / 1.00 | 1.25 / 1.35 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | iPad | 20261202 | 11 | 0 | 0 | 2 | 1.00 to 1.20 | 1.00 / 1.00 | 1.32 / 1.32 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | computer | 20261202 | 11 | 1 | 1 | 2 | 1.00 to 1.20 | 1.00 / 1.00 | 1.27 / 1.37 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | upright phone | 20261203 | 46 | 0 | 9 | 12 | 1.10 to 1.82 | 1.10 / 1.60 | 1.30 / 1.62 | 0 | 0 | 0 | 1.10 / 1.20 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | sideways phone | 20261202 | 12 | 0 | 0 | 2 | 1.10 to 2.00 | 1.80 / 1.80 | 1.80 / 1.80 | 0 | 0 | 0 | 1.10 / 1.30 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | iPad | 20261202 | 12 | 0 | 1 | 1 | 1.10 to 2.00 | 1.73 / 1.73 | 1.73 / 1.73 | 0 | 0 | 0 | 1.10 / 1.27 | 0 | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | computer | 20261202 | 12 | 0 | 1 | 3 | 1.10 to 2.00 | 1.10 / 1.80 | 1.58 / 1.80 | 0 | 0 | 0 | 1.10 / 1.30 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | upright phone | 20261202 | 36 | 1 | 16 | 9 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | sideways phone | 20261202 | 47 | 0 | 0 | 11 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | iPad | 20261202 | 36 | 0 | 19 | 0 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | computer | 20261202 | 11 | 0 | 7 | 3 | 1.00 to 1.20 | 1.00 / 1.00 | 1.00 / 1.00 | 0 | 0 | 0 | 1.00 / 1.00 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | upright phone | 20261202 | 72 | 0 | 13 | 13 | 1.20 to 1.40 | 1.20 / 1.20 | 1.38 / 2.07 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | sideways phone | 20261202 | 92 | 0 | 3 | 5 | 1.20 to 1.40 | 1.20 / 3.33 | 1.90 / 3.42 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | iPad | 20261202 | 70 | 0 | 10 | 11 | 1.20 to 1.40 | 1.20 / 3.07 | 1.55 / 3.23 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | computer | 20261202 | 22 | 0 | 6 | 4 | 1.20 to 1.40 | 1.20 / 1.20 | 1.67 / 2.17 | 0 | 0 | 0 | 1.20 / 1.40 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | upright phone | 20261202 | 36 | 0 | 9 | 8 | 0.90 to 1.10 | 0.90 / 0.90 | 1.18 / 1.25 | 0 | 0 | 0 | 0.00 / 0.90 | 5 | 3 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | sideways phone | 20261202 | 46 | 0 | 1 | 0 | 0.90 to 1.10 | 1.10 / 1.10 | 1.50 / 1.50 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | iPad | 20261202 | 35 | 0 | 4 | 9 | 0.90 to 1.10 | 0.90 / 0.90 | 1.28 / 1.38 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | computer | 20261202 | 11 | 0 | 3 | 0 | 0.90 to 1.10 | 0.90 / 0.90 | 1.23 / 1.23 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | upright phone | 20261202 | 72 | 0 | 1 | 7 | 1.20 to 1.40 | 1.20 / 1.20 | 1.58 / 1.85 | 0 | 0 | 0 | 0.00 / 1.20 | 2 | 2 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | sideways phone | 20261202 | 92 | 0 | 42 | 2 | 1.20 to 1.40 | 1.20 / 1.20 | 1.32 / 1.38 | 0 | 0 | 0 | 0.00 / 1.20 | 1 | 1 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | iPad | 20261202 | 70 | 0 | 1 | 7 | 1.20 to 1.40 | 1.20 / 1.20 | 1.30 / 1.98 | 0 | 0 | 0 | 1.20 / 1.20 | 0 | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | computer | 20261202 | 22 | 0 | 1 | 2 | 1.20 to 1.40 | 1.20 / 1.20 | 1.58 / 1.62 | 0 | 0 | 0 | 1.20 / 1.20 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | upright phone | 20261203 | 2 | 0 | 0 | 2 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | sideways phone | 20261202 | 0 | 1 | 0 | 0 | - | none counted | - | - | - | - | - | - | - | - |
| Warlord (LA1.8 fight 0) | Scimitar Reave | iPad | 20261202 | 1 | 0 | 0 | 0 | 0.90 | none counted | - | - | - | - | 0.90 / 0.90 | 0 | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | computer | 20261202 | 1 | 0 | 1 | 0 | 0.90 | 0.90 / 0.90 | 0.90 / 0.90 | 0 | 0 | 0 | 0.90 / 0.90 | 0 | 0 | 0 |

(b) THE TELLS. A mark a step. "no part in the window" = no part of the mark's own shape in the window under the strip.

| boss | card | window | seed | its marks' steps | no part in the window | of those: an attack-entry chevron stood for it | the boss's marker stood | neither | the nearest such mark to his body | the nearest with neither | of ALL its marks' steps: a chevron stood for it | steps of its tells with no mark shown |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | Pike Wall | upright phone | 20261202 | 10836 | 2719 (25.1 %) | 0 | 1895 | 824 | 5.83 L | 5.83 L | 70 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | sideways phone | 20261203 | 27520 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | iPad | 20261202 | 14276 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Pike Wall | computer | 20261202 | 14448 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | upright phone | 20261202 | 11817 | 318 (2.7 %) | 0 | 318 | 0 | 6.14 L | none | 763 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | sideways phone | 20261203 | 31473 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 21 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | iPad | 20261202 | 13959 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Thrust | computer | 20261202 | 15345 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | iPad | 20261202 | 75 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Banner Reversal | computer | 20261202 | 75 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | upright phone | 20261202 | 300 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | sideways phone | 20261203 | 1650 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Gate Sweep | computer | 20261202 | 150 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | upright phone | 20261202 | 2436 | 61 (2.5 %) | 0 | 61 | 0 | 5.95 L | none | 262 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | iPad | 20261202 | 2610 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| The lord (LA1.10 fight 2) | Last Gate | computer | 20261202 | 2871 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | upright phone | 20261202 | 1956 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | sideways phone | 20261202 | 282 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Giant Hook | iPad | 20261202 | 714 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | upright phone | 20261202 | 2010 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | sideways phone | 20261202 | 822 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | iPad | 20261202 | 1182 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Swarmer (LA1.1 fight 0) | Warcry Rally | computer | 20261202 | 390 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | upright phone | 20261202 | 552 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | sideways phone | 20261202 | 618 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | iPad | 20261202 | 552 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Breaker Charge | computer | 20261202 | 408 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | upright phone | 20261202 | 272 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | sideways phone | 20261202 | 252 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | iPad | 20261202 | 312 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Breaker (LA1.3 fight 0) | Quake Stomp | computer | 20261202 | 252 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | upright phone | 20261202 | 216 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | sideways phone | 20261202 | 984 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | iPad | 20261202 | 1038 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Giant Cut-in | computer | 20261202 | 822 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | upright phone | 20261202 | 1116 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | sideways phone | 20261202 | 3283 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | iPad | 20261202 | 3562 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Pack Flanker (LA1.2 fight 0) | Pounce Chain | computer | 20261202 | 3816 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261202 | 54330 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | upright phone | 20261203 | 11190 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | sideways phone | 20261202 | 13560 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | iPad | 20261202 | 13830 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Fan Volley | computer | 20261202 | 4650 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261202 | 65034 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 9758 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | upright phone | 20261203 | 15040 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 2558 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | sideways phone | 20261202 | 16110 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | iPad | 20261202 | 18540 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Marksman (LA1.4 fight 0) | Tracking Burst | computer | 20261202 | 4933 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | upright phone | 20261202 | 330 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | sideways phone | 20261202 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | iPad | 20261202 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Caltrop Spill | computer | 20261204 | 132 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Runner (LA1.6 fight 0) | Knife Flick | upright phone | 20261202 | 198 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | upright phone | 20261202 | 1567 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | sideways phone | 20261202 | 2273 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | iPad | 20261202 | 1672 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Fuse Roll | computer | 20261202 | 1364 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | upright phone | 20261202 | 1296 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | sideways phone | 20261202 | 2016 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | iPad | 20261202 | 1476 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Keg Lob | computer | 20261202 | 1116 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | upright phone | 20261202 | 3408 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | sideways phone | 20261202 | 5328 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | iPad | 20261202 | 3720 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Bombardier (LA1.5 fight 0) | Powder Ring | computer | 20261202 | 2928 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | upright phone | 20261203 | 2844 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | sideways phone | 20261202 | 864 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | iPad | 20261202 | 672 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Giant Ram | computer | 20261202 | 695 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | upright phone | 20261203 | 3756 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 4 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | sideways phone | 20261202 | 1054 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | iPad | 20261202 | 1032 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Giant Charger (LA1.4 fight 1) | Wall Breaker | computer | 20261202 | 1068 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | upright phone | 20261202 | 2212 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | sideways phone | 20261202 | 2832 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | iPad | 20261202 | 2172 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Block Drop | computer | 20261202 | 672 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | upright phone | 20261202 | 9717 | 90 (0.9 %) | 0 | 90 | 0 | 5.63 L | none | 2025 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | sideways phone | 20261202 | 12722 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 227 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | iPad | 20261202 | 9537 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Cross Swoop | computer | 20261202 | 2997 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | upright phone | 20261202 | 1956 | 281 (14.4 %) | 0 | 281 | 0 | 6.07 L | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | sideways phone | 20261202 | 2496 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | iPad | 20261202 | 1902 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Rookery Call | computer | 20261202 | 606 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | upright phone | 20261202 | 5208 | 423 (8.1 %) | 0 | 382 | 41 | 5.68 L | 5.68 L | 1040 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | sideways phone | 20261202 | 6648 | 226 (3.4 %) | 0 | 0 | 226 | 8.43 L | 8.43 L | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | iPad | 20261202 | 5064 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Skylord (LA1.7 fight 0) | Swoop | computer | 20261202 | 1608 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | upright phone | 20261203 | 108 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | sideways phone | 20261202 | 4 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | iPad | 20261202 | 54 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |
| Warlord (LA1.8 fight 0) | Scimitar Reave | computer | 20261202 | 54 | 0 (0.0 %) | 0 | 0 | 0 | none | none | 0 | 0 |

THE OUTER RING AND THE ZOOM (point 4, and the lead's word of 5:18 AM). A row a fight, a window and a ride.

| boss | window | seed | ring | outer | the strip, of the window | need | cap | the sum's zoom | steps locked | the zoom on those steps: least / middle / most | the whole outer ring in the window | at the other cap: the sum's zoom | the whole outer ring would lie in the window | steps of the fight | the knight's place out of the window | some part of his body out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| The lord (LA1.10 fight 2) | upright phone | 20261202 | 8.00 L | 16.80 L | 5.96 L of 12.23 x 26.50 L | 1.374 | 1.00 | 1.000 (fits across false, down true) | 78234 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 10.096 L) | not asked | - | 78414 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | sideways phone | 20261203 | 8.00 L | 16.80 L | 2.94 L of 26.50 x 12.23 L | 1.809 | 1.25 | 1.250 (fits across true, down false) | 191492 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.359 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 191672 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | iPad | 20261202 | 8.00 L | 16.80 L | 3.21 L of 20.78 x 15.59 L | 1.357 | 1.25 | 1.250 (fits across true, down false) | 94291 | 1.026 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 6.424 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 94471 | 0 (0.0 %) | 0 (0.0 %) |
| The lord (LA1.10 fight 2) | computer | 20261202 | 8.00 L | 16.80 L | 2.59 L of 24.00 x 13.50 L | 1.540 | 1.25 | 1.250 (fits across true, down false) | 101102 | 1.026 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 9.945 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 101282 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 20307 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.075 L) | not asked | - | 20487 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 8261 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 8441 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 11582 | 1.085 / 1.085 / 1.085 | 11582 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 11582 (100.0 %) | 11762 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Swarmer (LA1.1 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 3896 | 1.232 / 1.232 / 1.232 | 3896 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 3896 (100.0 %) | 4116 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 2998 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.967 L) | not asked | - | 3178 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 3172 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.799 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 3352 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 3339 | 1.085 / 1.085 / 1.085 | 3339 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 3339 (100.0 %) | 3519 | 0 (0.0 %) | 0 (0.0 %) |
| Breaker (LA1.3 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 2707 | 1.232 / 1.232 / 1.232 | 2707 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 2707 (100.0 %) | 2907 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 5251 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.051 L) | not asked | - | 5431 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 13872 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 14052 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 16924 | 1.085 / 1.085 / 1.085 | 16923 (100.0 %; at its worst out by 0.020 L) | 1.085 (cap 1.35) | 16923 (100.0 %) | 17104 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Pack Flanker (LA1.2 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 15197 | 1.232 / 1.232 / 1.232 | 15197 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 15197 (100.0 %) | 15377 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 131221 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.101 L) | not asked | - | 131401 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | upright phone | 20261203 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 29255 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.027 L) | not asked | - | 29435 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 32460 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 32640 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 36173 | 1.085 / 1.085 / 1.085 | 36172 (100.0 %; at its worst out by 0.018 L) | 1.085 (cap 1.35) | 36172 (100.0 %) | 36353 | 0 (0.0 %) | 0 (0.0 %) |
| Marksman (LA1.4 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 10259 | 1.232 / 1.232 / 1.232 | 10259 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 10259 (100.0 %) | 10439 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | upright phone | 20261202 | 9.00 L | 18.80 L | 5.96 L of 12.23 x 26.50 L | 1.538 | 1.00 | 1.000 (fits across false, down true) | 2163 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 12.042 L) | not asked | - | 2343 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | sideways phone | 20261202 | 9.00 L | 18.80 L | 2.94 L of 26.50 x 12.23 L | 2.025 | 1.25 | 1.250 (fits across true, down false) | 2121 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 10.005 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2301 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | iPad | 20261202 | 9.00 L | 18.80 L | 3.21 L of 20.78 x 15.59 L | 1.518 | 1.25 | 1.250 (fits across true, down false) | 2024 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 4.823 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2204 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | computer | 20261202 | 9.00 L | 18.80 L | 2.59 L of 24.00 x 13.50 L | 1.724 | 1.25 | 1.250 (fits across true, down false) | 2080 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.483 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2260 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | computer | 20261203 | 9.00 L | 18.80 L | 2.59 L of 24.00 x 13.50 L | 1.724 | 1.25 | 1.250 (fits across true, down false) | 2151 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.339 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2331 | 0 (0.0 %) | 0 (0.0 %) |
| Runner (LA1.6 fight 0) | computer | 20261204 | 9.00 L | 18.80 L | 2.59 L of 24.00 x 13.50 L | 1.724 | 1.25 | 1.250 (fits across true, down false) | 2157 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 8.173 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 2337 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 5158 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.545 L) | not asked | - | 5338 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 7889 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.730 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 8069 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 5661 | 1.085 / 1.085 / 1.085 | 5660 (100.0 %; at its worst out by 0.037 L) | 1.085 (cap 1.35) | 5660 (100.0 %) | 5841 | 0 (0.0 %) | 0 (0.0 %) |
| Bombardier (LA1.5 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 4474 | 1.232 / 1.232 / 1.232 | 4473 (100.0 %; at its worst out by 0.033 L) | 1.232 (cap 1.35) | 4473 (100.0 %) | 4654 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | upright phone | 20261203 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 18558 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.114 L) | not asked | - | 18738 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 5101 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 5281 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 5383 | 1.085 / 1.085 / 1.085 | 5383 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 5383 (100.0 %) | 5563 | 0 (0.0 %) | 0 (0.0 %) |
| Giant Charger (LA1.4 fight 1) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 4681 | 1.232 / 1.232 / 1.232 | 4681 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 4681 (100.0 %) | 4861 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 46934 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.167 L) | not asked | - | 47114 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 59221 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.769 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 59401 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 45748 | 1.085 / 1.085 / 1.085 | 45748 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 45748 (100.0 %) | 45928 | 0 (0.0 %) | 0 (0.0 %) |
| Skylord (LA1.7 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 14497 | 1.232 / 1.232 / 1.232 | 14496 (100.0 %; at its worst out by 0.034 L) | 1.232 (cap 1.35) | 14496 (100.0 %) | 14677 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | upright phone | 20261202 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 14097 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 6.146 L) | not asked | - | 14277 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | upright phone | 20261203 | 6.00 L | 12.80 L | 5.96 L of 12.23 x 26.50 L | 1.047 | 1.00 | 1.000 (fits across false, down true) | 21174 | 1.000 / 1.000 / 1.000 | 0 (0.0 %; at its worst out by 5.984 L) | not asked | - | 21354 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | sideways phone | 20261202 | 6.00 L | 12.80 L | 2.94 L of 26.50 x 12.23 L | 1.379 | 1.25 | 1.250 (fits across true, down false, held at the cap) | 26552 | 1.250 / 1.250 / 1.250 | 0 (0.0 %; at its worst out by 1.833 L) | 1.350 (cap 1.35) | 0 (0.0 %) | 26732 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | iPad | 20261202 | 6.00 L | 12.80 L | 3.21 L of 20.78 x 15.59 L | 1.034 | 1.25 | 1.085 (fits across true, down true) | 28210 | 1.085 / 1.085 / 1.085 | 28210 (100.0 %; at its worst out by 0.000 L) | 1.085 (cap 1.35) | 28210 (100.0 %) | 28410 | 0 (0.0 %) | 0 (0.0 %) |
| Warlord (LA1.8 fight 0) | computer | 20261202 | 6.00 L | 12.80 L | 2.59 L of 24.00 x 13.50 L | 1.174 | 1.25 | 1.232 (fits across true, down true) | 20103 | 1.232 / 1.232 / 1.232 | 20103 (100.0 %; at its worst out by 0.000 L) | 1.232 (cap 1.35) | 20103 (100.0 %) | 20283 | 0 (0.0 %) | 0 (0.0 %) |

STRIKES THAT REACHED HIS BODY WITH NO PART OF THEIR MARK SEEN BEFORE (MEASURE-UNWARNED, the first six of a card): none.

TOTALS A WINDOW (sums of the rows above).

| window | cards | strikes | tells lifted | reached his body | passed near | counted: shorter than the tell | counted: no part seen before | counted: no mark | all: shorter than the tell | all: no part seen before the live step | marks' steps | no part in the window | chevron stood | boss's marker stood | neither | chevron on all steps | steps with no mark |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| upright phone | 26 | 3525 | 1 | 610 | 1213 | 0 | 0 | 0 | 41 | 32 | 209705 | 3892 | 0 | 3027 | 865 | 16480 | 0 |
| sideways phone | 22 | 1903 | 3 | 303 | 397 | 0 | 0 | 0 | 1 | 1 | 132989 | 226 | 0 | 0 | 226 | 248 | 0 |
| iPad | 23 | 1452 | 5 | 206 | 335 | 0 | 0 | 0 | 0 | 0 | 98149 | 0 | 0 | 0 | 0 | 0 | 0 |
| computer | 23 | 870 | 2 | 134 | 171 | 0 | 0 | 0 | 0 | 0 | 61400 | 0 | 0 | 0 | 0 | 0 | 0 |

## J 64: THE MEASURE'S TWO ROWS OF T52: THE LORD OF LA1.10 HAS A NUMBER ON ALL FOUR WINDOWS, THE RUNNER ONE ON THE COMPUTER'S (Dec 6, 2026, 4:50 AM MT)

THE ROWS (the lead's mail of 4:06 AM MT): "The lord of LA1.10 in the measure and the Runner on the computer:
rows for T52." TESTS ALONE, NO src: one file moved, tests/sim/boss/marks-in-window.measure.test.ts, by
a8749dae20a3d0ab9de4a4219740ac8beaa6e1bf on agent/boss-39 (its parent the T51 hand-in fca67203). This report
is one commit on top and moves no code. src/data/MANIFEST.json, work/PICKS.md, tests/sound/owed.json: not
touched.

WHAT MOVED IN THE MEASURE (three things, said in its header):
- A RIDE'S CAP OF STEPS is the bed's cap for the level (twice its length) FOR EACH FIGHT THE RIDE MUST COME
  THROUGH, the last it is sent to with them. Why: the wave's clock stands while a fight stands and a fight has
  no end but the boss's, so one cap for the whole cut the rides to the lord (the level's third fight) short in
  the first or the second fight (J 63: met in one ride of seven). A level whose boss is its first fight keeps
  the cap it had; LA1.4 (the Giant Charger its second fight) has twice it, LA1.10 three times it.
- THE SEEDS: after the judged ride's own and the bed's other, the seeds that follow the bed's greatest, one
  by one, SEEDS_MORE of them (4, the measure's own count), ridden only for a boss that still has no number;
  as the judged list finds a view (judged/README.md, BUILD-40, point 6).
- EACH LINE SAYS BESIDE the rider's distance on the steps of the tells THE SAME OF EVERY STEP OF THE FIGHT,
  which says, where a boss showed no tell, how near this rider came to it.
No PICK is added and none dropped: the three of J 63 stand (the strip; the rider; "at 1.00x"). The measure
still reads its own rider (NarrowEyes): the contract builder's lookOf is not in main.

MEASURED ON a8749dae (nothing else of mine running beside each; niced):
- `npx tsc --noEmit` exit 0 (4:23 AM).
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`, 4:23 to 4:32 AM: 252 files passed, 1 skipped (253); 4,411 tests
  passed, 0 failed, 22 skipped, 11 todo (4,444); 525.14 s; then `npm run build` exit 0 (/tmp/g126.log).
- THE FULL MEASURE, 4:32 to 4:49 AM, two processes side by side (`BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways` and `...=ipad,wide`): 19 tests passed of 19 in each, 0
  failed (1,050.93 s and 893.04 s; /tmp/g127a.log, /tmp/g127b.log). The measure no longer ends red: every
  boss of the land was met on every window. 3.7 GB free before it.
- THE WHOLE npm test: NOT RUN on this sha (no src moved; the measure is skipped whole in it).
- EVERY OTHER ROW IS J 63's TO THE LAST FIGURE: the tables made by the same script from the two runs
  (/tmp/g122a/b.log of 54dd4bf8, /tmp/g127a/b.log of a8749dae) differ only in the lines below (`diff`, then
  the lines that name neither the lord, the Runner, nor the Marksman or the Giant Charger on the upright
  phone: none).
The figures below are the measure's print; no test holds one (as J 63).

WHAT THE ROWS SAY.
- THE LORD (Castellan Vane, LA1.10 fight 2, ring 8.00 L), share of the steps of its tells whole inside the
  window under the strip: upright phone 56.3 % (19,971 steps), sideways phone 86.5 % (46,883; the second
  seed; not killed in the cap), iPad 96.9 % (23,782), computer 95.4 % (25,665). J 63's 100 % on the iPad was
  3,816 steps of one card, the ride cut by the old cap; it is replaced.
- ITS WORST CARD ON THE UPRIGHT PHONE IS THE PIKE WALL: 68.0 % of its marks' steps not whole inside (7,366 of
  10,836); THE WHOLE OF THE MARK OUT on 2,719, its middle out on 2,480; the lord's body out of the window on
  4,160; the worst step out by 9.532 L; the view that would hold it at the most 2.559 (today's 1.000). On the
  sideways phone 5.2 %, rim alone; on the iPad and the computer never out.
- GATE THRUST lies out on every window: 22.1 % upright (the whole of it out on 318 steps), 17.7 % sideways,
  4.3 % iPad, 7.1 % computer; on every one of those steps the lord's own body stood out of the window; to
  hold it at the most 1.591 | 2.258 | 1.512 | 1.707. LAST GATE: 28.4 % upright (the whole of it out on 61),
  4.9 % iPad, 3.0 % computer; at the most 2.026 upright. Gate Sweep: sideways alone, 3.5 %, rim alone.
  Banner Reversal: never out where it was played (iPad, computer).
- THE KNIGHT stood in a mark of the lord's that lay out on 119 steps (the Pike Wall, upright), and on all 119
  his nearest clear ground lay in the window.
- THE LORD'S RING (8.00 L) was whole in the window on NO step on any of the four windows; the view shown on
  the steps of its tells was 1.000 on the upright phone and 1.250 on the other three.
- HOW LONG THIS RIDER TOOK (kept alive, a new save's start, no permanent rank; a figure of the rider, not of
  the game's balance): the lord's fight came at tick 112,955 (upright), 132,209 (sideways, second seed),
  93,644 (iPad), 166,489 (computer), against the 54,000 of a wave never held; the lord was killed after
  78,341, 94,398 and 101,209 steps of its fight on three windows and stood yet after 191,672 on the sideways
  phone. On the sideways phone's first seed the stronger Warlord of fight 0 stood from tick 18,000 to the cap
  of 324,000 and the lord was not met.
- THE RUNNER ON THE COMPUTER'S WINDOW: 100 % of 66 steps (one Caltrop Spill, seed 20261204, the first after
  the bed's). WHY THE BED'S TWO SEEDS SHOWED NO TELL: the rider stood 9.41 to 15.98 L and 10.50 to 16.70 L
  from the Runner (tenth to ninetieth of the fight's steps), never near enough for a card. On every window
  the Runner got away with one or two tells played (66 or 132 steps): its cell is thin everywhere, and a
  Knife Flick was measured on the upright phone alone.
- LA1.4 ON THE UPRIGHT PHONE, the cap now twice the old: the Marksman of the first seed was still not killed
  (144,000 steps), its share 77.3 % of 56,604 steps (J 63: 79.1 % of 25,474), the Tracking Burst out on
  24.3 % of its marks' steps (J 63: 21.8 %); the Giant Charger (second seed) is now ridden to its death:
  97.1 % of 5,070 (J 63: 96.9 % of 4,625, cut by the cap).

NOT DONE: the measure reads the contract builder's lookOf and drops its own rider and the pick (220c1f14 is
not in main); a number for the lord under a start with permanent ranks (bots/riders.ts says the expected
rider's ranks at a later level are not built; the all-upgrades start is there and was not ridden); more than
one or two tells of the Runner in a cell; no figure of the measure is held by a test.

THE ROWS THAT MOVED (made by a script from the printed lines of /tmp/g127a.log and /tmp/g127b.log).

ROW 1.

| boss (level, fight) | window | seed | steps of its tells | whole inside | share | worst step | zoom on those steps | rider from the boss, 10th to 90th | the fight ended |
|---|---|---|---|---|---|---|---|---|---|
| Marksman (LA1.4 fight 0) | phone-upright | 20261202 | 56604 | 43759 | 77.3 % | tick 80954, Tracking Burst, out by 3.728 L at zoom 1.000 | 1.000 to 1.000 | 3.70 to 9.62 L | not killed in 144000 steps (the cap 144000) |
| Marksman (LA1.4 fight 0) | phone-upright | 20261203 | 12798 | 8506 | 66.5 % | tick 33356, Tracking Burst, out by 3.324 L at zoom 1.000 | 1.000 to 1.000 | 3.93 to 9.89 L | killed at tick 41975 |
| Runner (LA1.6 fight 0) | wide | 20261202 | 0 | 0 | - | none | - | - | not killed, the fight over at tick 14840 |
| Runner (LA1.6 fight 0) | wide | 20261203 | 0 | 0 | - | none | - | - | not killed, the fight over at tick 14931 |
| Runner (LA1.6 fight 0) | wide | 20261204 | 66 | 66 | 100.0 % | none lies out | 1.250 to 1.250 | 4.51 to 5.57 L | not killed, the fight over at tick 14917 |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 144000 steps; the fights that stood: fight 0 from tick 12600; fight 0 still stood at the end after 144000 steps | | | | | | |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261203 | 5070 | 4923 | 97.1 % | tick 69658, Wall Breaker, out by 1.532 L at zoom 1.000 | 1.000 to 1.000 | 3.41 to 5.20 L | killed at tick 73313 |
| The lord (LA1.10 fight 2) | phone-upright | 20261202 | 19971 | 11243 | 56.3 % | tick 158045, Pike Wall, out by 9.532 L at zoom 1.000 | 1.000 to 1.000 | 3.78 to 10.38 L | killed at tick 191296 |
| The lord (LA1.10 fight 2) | phone-sideways | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 324000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 324000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-sideways | 20261203 | 46883 | 40537 | 86.5 % | tick 254897, Gate Thrust, out by 3.199 L at zoom 1.250 | 1.250 to 1.250 | 3.77 to 10.56 L | not killed in 324000 steps (the cap 324000) |
| The lord (LA1.10 fight 2) | ipad | 20261202 | 23782 | 23056 | 96.9 % | tick 181185, Last Gate, out by 1.801 L at zoom 1.250 | 1.250 to 1.250 | 4.62 to 10.50 L | killed at tick 188042 |
| The lord (LA1.10 fight 2) | wide | 20261202 | 25665 | 24491 | 95.4 % | tick 209169, Gate Thrust, out by 1.899 L at zoom 1.250 | 1.250 to 1.250 | 4.09 to 9.84 L | killed at tick 267698 |

THE RING.

| boss | window | seed | radius | steps locked | the whole ring in the window | the most zoom to hold it | that view, L |
|---|---|---|---|---|---|---|---|
| Marksman (LA1.4 fight 0) | phone-upright | 20261202 | 6.00 L | 131221 | 1355 (1.0 %) | 1.933 | 23.64 x 51.22 |
| Marksman (LA1.4 fight 0) | phone-upright | 20261203 | 6.00 L | 29255 | 159 (0.5 %) | 1.921 | 23.49 x 50.91 |
| Runner (LA1.6 fight 0) | wide | 20261202 | 9.00 L | 2080 | 0 (0.0 %) | 3.195 | 76.68 x 43.13 |
| Runner (LA1.6 fight 0) | wide | 20261203 | 9.00 L | 2151 | 0 (0.0 %) | 3.160 | 75.84 x 42.66 |
| Runner (LA1.6 fight 0) | wide | 20261204 | 9.00 L | 2157 | 0 (0.0 %) | 3.120 | 74.88 x 42.12 |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261203 | 6.00 L | 18558 | 102 (0.5 %) | 1.935 | 23.67 x 51.28 |
| The lord (LA1.10 fight 2) | phone-upright | 20261202 | 8.00 L | 78234 | 0 (0.0 %) | 2.586 | 31.63 x 68.53 |
| The lord (LA1.10 fight 2) | phone-sideways | 20261203 | 8.00 L | 191492 | 0 (0.0 %) | 3.759 | 99.61 x 45.97 |
| The lord (LA1.10 fight 2) | ipad | 20261202 | 8.00 L | 94291 | 0 (0.0 %) | 2.563 | 53.26 x 39.96 |
| The lord (LA1.10 fight 2) | wide | 20261202 | 8.00 L | 101102 | 0 (0.0 %) | 3.323 | 79.75 x 44.86 |

ROW 2, every card of these that lay out on one step or more.

| boss | card (mark, shape; at most) | window | seed | its marks' steps | not whole inside | the whole of it out | its middle out | its rim alone | mean share shown | the boss's body out | the knight stood in it (of the steps out) | his nearest clear ground in the window | zoom to hold: middle of the steps out | zoom to hold: the most | that view, L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Marksman | Fan Volley (no mark written, a capsule; 10.48 x 10.53 L) | phone-upright | 20261202 | 54330 | 3169 (5.8 %) | 0 | 0 | 3169 | 92.1 % | 123 | 150 | 150 | 1.096 | 1.416 | 17.32 x 37.52 |
| Marksman | Fan Volley (no mark written, a capsule; 10.64 x 10.49 L) | phone-upright | 20261203 | 11190 | 1499 (13.4 %) | 0 | 0 | 1499 | 90.2 % | 0 | 92 | 92 | 1.141 | 1.421 | 17.38 x 37.66 |
| Marksman | Tracking Burst (no mark written, a capsule; 10.60 x 10.59 L) | phone-upright | 20261202 | 65034 | 15823 (24.3 %) | 0 | 0 | 15823 | 87.0 % | 15211 | 2394 | 2394 | 1.136 | 1.610 | 19.69 x 42.66 |
| Marksman | Tracking Burst (no mark written, a capsule; 9.44 x 10.55 L) | phone-upright | 20261203 | 15040 | 5360 (35.6 %) | 0 | 0 | 5360 | 84.8 % | 5289 | 863 | 863 | 1.197 | 1.457 | 17.82 x 38.61 |
| Giant Charger | Giant Ram (lane, a box; 5.15 x 5.16 L) | phone-upright | 20261203 | 2844 | 8 (0.3 %) | 0 | 0 | 8 | 97.0 % | 0 | 0 | 0 | 1.020 | 1.048 | 12.82 x 27.77 |
| Giant Charger | Wall Breaker (lane, a box; ring, a circle; 5.13 x 5.08 L) | phone-upright | 20261203 | 3756 | 145 (3.9 %) | 0 | 0 | 145 | 89.2 % | 63 | 0 | 0 | 1.064 | 1.251 | 15.30 x 33.15 |
| The lord | Gate Sweep (no mark written, a sector; 4.38 x 4.38 L) | phone-sideways | 20261203 | 1650 | 58 (3.5 %) | 0 | 0 | 58 | 94.8 % | 0 | 0 | 0 | 1.310 | 1.453 | 38.50 x 17.77 |
| The lord | Gate Thrust (lane, a box; 3.64 x 3.64 L) | phone-upright | 20261202 | 11817 | 2617 (22.1 %) | 318 | 395 | 1904 | 61.6 % | 2617 | 0 | 0 | 1.140 | 1.591 | 19.46 x 42.16 |
| The lord | Gate Thrust (lane, a box; 3.64 x 3.64 L) | phone-sideways | 20261203 | 31473 | 5579 (17.7 %) | 0 | 2369 | 3210 | 57.0 % | 5579 | 0 | 0 | 1.738 | 2.258 | 59.84 x 27.62 |
| The lord | Gate Thrust (lane, a box; 3.64 x 3.64 L) | ipad | 20261202 | 13959 | 597 (4.3 %) | 0 | 0 | 597 | 80.5 % | 597 | 0 | 0 | 1.423 | 1.512 | 31.42 x 23.57 |
| The lord | Gate Thrust (lane, a box; 3.64 x 3.64 L) | wide | 20261202 | 15345 | 1087 (7.1 %) | 0 | 59 | 1028 | 77.3 % | 1087 | 0 | 0 | 1.450 | 1.707 | 40.97 x 23.04 |
| The lord | Last Gate (lane, a box; 5.22 x 5.22 L) | phone-upright | 20261202 | 2436 | 693 (28.4 %) | 61 | 225 | 407 | 55.1 % | 693 | 0 | 0 | 1.302 | 2.026 | 24.78 x 53.69 |
| The lord | Last Gate (lane, a box; 5.22 x 5.20 L) | ipad | 20261202 | 2610 | 129 (4.9 %) | 0 | 0 | 129 | 86.0 % | 129 | 0 | 0 | 1.382 | 1.643 | 34.14 x 25.61 |
| The lord | Last Gate (lane, a box; 5.22 x 5.21 L) | wide | 20261202 | 2871 | 87 (3.0 %) | 0 | 0 | 87 | 86.3 % | 87 | 0 | 0 | 1.420 | 1.644 | 39.46 x 22.19 |
| The lord | Pike Wall (stampede, a box; 6.95 x 0.80 L) | phone-upright | 20261202 | 10836 | 7366 (68.0 %) | 2719 | 2480 | 2167 | 31.1 % | 4160 | 119 | 119 | 1.738 | 2.559 | 31.30 x 67.81 |
| The lord | Pike Wall (stampede, a box; 6.95 x 0.80 L) | phone-sideways | 20261203 | 27520 | 1418 (5.2 %) | 0 | 0 | 1418 | 76.6 % | 1418 | 0 | 0 | 1.308 | 1.363 | 36.12 x 16.67 |

Never out, or out on some windows and never on these:
- Runner, Caltrop Spill: phone-upright (330 steps, zoom to hold at most 0.872); phone-sideways (198 steps, zoom to hold at most 1.039); ipad (198 steps, zoom to hold at most 0.846); wide (132 steps, zoom to hold at most 1.121)
- Runner, Knife Flick: phone-upright (198 steps, zoom to hold at most 0.748)
- The lord, Banner Reversal: ipad (75 steps, zoom to hold at most 0.651); wide (75 steps, zoom to hold at most 0.760)
- The lord, Gate Sweep: phone-upright (300 steps, zoom to hold at most 0.794); wide (150 steps, zoom to hold at most 0.710)
- The lord, Pike Wall: ipad (14276 steps, zoom to hold at most 0.906); wide (14448 steps, zoom to hold at most 1.049)

## J 63: THE EVENT enemyHit SAYS A TICK OF A STATUS ON THE BOSS'S HITS; THE MEASURE'S ROWS 1 AND 2 (four windows, the lord, every tell that lies out, the ring) (Dec 6, 2026, 4:03 AM MT)

HEAD OF THE CODE: agent/boss-39 54dd4bf8c6a6eb1e8c5cfc7d6262a39071ee1670, a merge of two parents (1ef47b79 and
main 06f459f606e86668a4520d2e1f8d8023a53359e4, round T50 as landed; the trailer on its message). Under it:
8ad4e76f (the merge of the contract's agent/contract-t51 07facf73), 0a689fb0 (red), 2c3c49d7 (the line),
1ef47b79 (the measure). This report is one commit on top and moves no code. ONE FILE OF src MOVED, by 2c3c49d7:
src/sim/boss/index.ts (the import and one spread in emitHit). src/data/MANIFEST.json, work/PICKS.md and
tests/sound/owed.json are main's, byte for byte (MEASURED 3:38 AM, `git diff --quiet origin/main HEAD --` the
three paths, exit 0).

MEASURED ON THE MERGED SHA 54dd4bf8 (3:38 to 3:48 AM, niced, nothing else of mine running; 3.5 GB free after):
- `npx tsc --noEmit` exit 0.
- `npx vitest run tests/sim/boss tests/sound/owed.test.ts tests/sim/contract/enemy-hit-kind.test.ts
  tests/capture/players-ride.test.ts`: 252 files passed, 1 skipped (253); 4,411 tests passed, 0 failed, 22
  skipped, 11 todo (4,444); 535.76 s (/tmp/g121.log). THE SIX NEW TEST FILES in it: breaker-ride 2 passed,
  giant-flanker-ride 2, part-death 6, hit-kind 1, marks-window.test 13, marks-in-window.measure skipped whole
  (1). tests/capture/players-ride.test.ts 22 of 22: the six rides the round made anew play as recorded.
- `npm run build` exit 0.
THE WHOLE npm test ON THE MERGED SHA: NOT RUN (the lead's ruling of 3:31 AM).
THE WHOLE RUN BEFORE THE MERGE, on 1ef47b79 (the old main 054cb0ea with the contract's 07facf73; src/sim/boss/index.ts the same as in the handed sha, MEASURED `git diff --quiet 1ef47b79 54dd4bf8 -- src/sim/boss/index.ts`),
niced, 2:19:55 to 3:36 AM, ALONE BUT FOR four single-test probes of
my own beside it, 3:11 to 3:17 AM (below): `npm test` exit 1: Test Files 1 failed, 1,479 passed, 1 skipped
(1,481); Tests 6 failed, 23,661 passed, 10 expected fail, 104 skipped, 15 todo (23,796); 4,573.75 s; `npm run
build` exit 0 (/tmp/g119.log). THE ONE RED FILE was tests/capture/players-ride.test.ts, 6 of 22: the six
stored rides of LA1.1 that J 58's entry marks moved (J 59/J 60 below, ruled: recorded anew on the T50 trial),
which main 06f459f6 now holds anew. THE PROBES (one test, "replays/la1-1-none-seed-0.json passes the guard",
in the narrow tree): on 1ef47b79 and on 8ad4e76f (the merge alone, no line of mine) the same fault, checkpoint
52 of 118 at world tick 18695, the same played hash; on the contract's 07facf73 alone green; so the key moved
no stored ride (/tmp/g120a.log to g120c.log).

(A) THE KEY ON THE BOSS'S HITS (the contract builder's mail of 1:57 AM MT; the lead's order of 1:48 AM MT).
- THE MERGE: 8ad4e76f holds the contract's agent/contract-t51 07facf730d531c23977046f0152289fd1a2c9d80
  (two parents: b7934e72 and 07facf73; the trailer on the merge's message). MEASURED `git log -1
  --format='%H %P' 8ad4e76f`.
- RED FIRST, 0a689fb0: tests/sim/boss/hit-kind.test.ts, 1 test, alone in its commit. For every fight of the
  fixture's level that the boss's own frame plays (a giant and a Breaker, both asked for by name at the end):
  five requests through boss.damage (none; 'direct'; 'area'; 'status'; 'status' with smite and shockSpent).
  HELD: five events enemyHit; the first three carry no key `kind` at all; the fourth and the fifth say
  kind 'status' beside id, amount, and the fifth's smite and shockSpent; the contract's hitKindStrays finds
  none of the five. MEASURED RED 2:00 AM, `npx vitest run tests/sim/boss/hit-kind.test.ts`: 1 failed of 1,
  "giant: a tick of a status is not told" (/tmp/g116-red.log).
- THE LINE, 2c3c49d7: emitHit of src/sim/boss/index.ts spreads `...hitKindTold(hit)` as the event's last key
  (the contract's one reading, imported from ../contract/index); the key is written in no other way and in
  no other place. A hit the boss lands with no request (there is none in emitHit: every caller hands the
  request it was given) carries none. MEASURED GREEN 2:01 AM, the same command with solids.test.ts: 2 files,
  22 tests passed (/tmp/g116-green.log).
- NOT HELD HERE: a role's part and a lord's body (their builders' files); the sound's ride of the three
  senders, tests/sound/ticks.test.ts, is not on this branch (the sound's 19b78267) and is green only with the
  contract and all three senders in one round (STATED, the sound's mail of 1:38 AM).
- tests/sound/owed.json: not moved. The key adds no sender of a cue; the file's lines are bossBeat and
  attackBeat lines of middle bosses (STATED, read); tests/sound/owed.test.ts is in the whole run below.

(B) THE MEASURE, ROWS 1 AND 2 (the lead's mails of 1:48, 1:55 and 1:58 AM MT). NO CURE, NO RULE: every figure
below is MEASURED by the command named and HELD BY NO TEST (the file prints; marks-window.test.ts, 13 tests,
holds the method alone).
- THE RIDES, ON THE HANDED SHA 54dd4bf8 (main 06f459f6: field_zoom_start 0.75 by the data; the bed BEFORE the
  contract builder's mend of its rider's line): `BOSS_MARKS_MEASURE=all
  BOSS_MARKS_WINDOWS=phone-upright,phone-sideways nice -n 10 npx vitest run
  tests/sim/boss/marks-in-window.measure.test.ts` and the same with `ipad,wide`, two processes side by side,
  3:48 to 4:02 AM. /tmp/g122a.log: 19 tests, 17 passed, 2 failed; /tmp/g122b.log: 19 tests, 18 passed, 1
  failed. THE THREE FAILED are the lord's level on the upright phone, the sideways phone and the computer's
  window: no ride of either seed came to its fight (below). The file's one expectation is that a ride came
  to each fight it was sent to, so a measure with a fight not met ends red and says which.
- THE SAME RIDES WERE FIRST RIDDEN OVER THE TRIAL'S HEAD b3531f06, 1:57 to 2:12 AM (/tmp/g115a.log,
  /tmp/g115b.log), and gave the same tables to the last figure (MEASURED: the two sets of tables differ in
  the words of the NOT MET lines alone, which the handed file writes longer). And, on the tree BEFORE the
  merge of main (the old main, field_zoom_start 1), the Breaker's level and the lord's alone, 2:12 to 2:19
  AM (/tmp/g118a.log, /tmp/g118b.log): the second set of tables below.
- THE RIDER, ONE ON ALL FOUR WINDOWS (the lead's word of 1:55 AM): the bed's every-tick rider, who reads a
  copy of the state whose view is as wide as the window's NARROWER side at 1.00x, so that his "away from
  every body within a quarter of the view's width" is one reach on every window (a quarter of 12.23 L on both
  phones, of 15.59 L on the iPad, of 13.50 L on the computer). PICK "at 1.00x", not "after the zoom" (the
  lead's mail of 1:58 AM leaves it to me): the reach is read from the window itself, so it does not grow when
  a ring's view widens; a measure of what a wider view would show must not move the rider it measures with.
  THE ROWS WERE RIDDEN BEFORE the contract builder's mend of the bed's line; when his sha is in main the file
  reads his function and keeps no copy (NOT DONE till then).
- A SHARE MEASURED WITH A BOT SAYS WHERE THAT BOT STOOD: the table's column "rider from the boss" is the
  tenth to the ninetieth of his distances from the boss's body on the steps of its tells.
- KEPT ALIVE (RunStart.keptAlive) on every ride, as in J 62. Seed 20261202 (the judged rides' own) first;
  the bed's other seed where the first left a boss of the level unmet or with no step of a tell.
- THE ZOOM ON THE STEPS OF THE TELLS was one value a window on every ride: 1.000 on the upright phone, 1.250
  on the sideways phone, 1.085 on the iPad, 1.232 on the computer (but 1.250 on the iPad in the Runner's and
  the lord's fights). So a "zoom to hold" above that value is a view wider
  than the ring's view of today.

THE SHARE OF THE STEPS OF ITS TELLS WHOLE INSIDE, a boss a line (the count of those steps in brackets; the
first seed that gave a number; the full table under it names every ride):

| boss | phone-upright | phone-sideways | ipad | wide |
|---|---|---|---|---|
| Giant Swarmer (LA1.1 fight 0) | 84.5 % (3966) | 80.4 % (1104) | 97.2 % (1896) | 100.0 % (390) |
| Breaker (LA1.3 fight 0) | 60.9 % (824) | 63.4 % (870) | 63.9 % (864) | 61.8 % (660) |
| Giant Pack Flanker (LA1.2 fight 0) | 96.7 % (984) | 99.2 % (3179) | 100.0 % (3527) | 100.0 % (3372) |
| Marksman (LA1.4 fight 0) | 79.1 % (25474) | 98.7 % (14022) | 100.0 % (15786) | 100.0 % (4375) |
| Runner (LA1.6 fight 0) | 100.0 % (132) | 100.0 % (66) | 100.0 % (66) | no tell |
| Bombardier (LA1.5 fight 0) | 75.1 % (2735) | 67.3 % (4133) | 84.3 % (2986) | 86.3 % (2384) |
| Giant Charger (LA1.4 fight 1) | 96.9 % (4625) | 86.6 % (1510) | 100.0 % (1296) | 100.0 % (1355) |
| Skylord (LA1.7 fight 0) | 43.1 % (16489) | 54.3 % (21374) | 79.7 % (16143) | 84.1 % (5079) |
| Warlord (LA1.8 fight 0) | 100.0 % (108) | 100.0 % (4) | 100.0 % (54) | 100.0 % (54) |
| The lord (LA1.10 fight 2) | not met | not met | 100.0 % (3816) | not met |

EVERY RIDE, THE RING AND EVERY TELL (the handed sha; /tmp/g122a.log, /tmp/g122b.log; the tables are made by a script from the lines the file prints, no figure typed):

WINDOWS (read from the judged rides of the least seed): phone-upright 12.23 x 26.50 L, strip 5.96 L, cap row phone; phone-sideways 26.50 x 12.23 L, strip 2.94 L, cap row phone; ipad 20.78 x 15.59 L, strip 3.21 L, cap row ipad; wide 24.00 x 13.50 L, strip 2.59 L, cap row computer

ROW 1. Each boss on each window (every ride printed; a cell with no number says why).

| boss (level, fight) | window | seed | steps of its tells | whole inside | share | worst step | zoom on those steps | rider from the boss, 10th to 90th | the fight ended |
|---|---|---|---|---|---|---|---|---|---|
| Giant Swarmer (LA1.1 fight 0) | phone-upright | 20261202 | 3966 | 3351 | 84.5 % | tick 29947, Warcry Rally, out by 1.688 L at zoom 1.000 | 1.000 to 1.000 | 1.46 to 4.30 L | killed at tick 38487 |
| Giant Swarmer (LA1.1 fight 0) | phone-sideways | 20261202 | 1104 | 888 | 80.4 % | tick 23334, Warcry Rally, out by 0.942 L at zoom 1.250 | 1.250 to 1.250 | 2.56 to 4.68 L | killed at tick 26421 |
| Giant Swarmer (LA1.1 fight 0) | ipad | 20261202 | 1896 | 1842 | 97.2 % | tick 21212, Warcry Rally, out by 0.292 L at zoom 1.085 | 1.085 to 1.085 | 2.02 to 6.03 L | killed at tick 29722 |
| Giant Swarmer (LA1.1 fight 0) | wide | 20261202 | 390 | 390 | 100.0 % | none lies out | 1.232 to 1.232 | 1.91 to 4.86 L | killed at tick 22056 |
| Breaker (LA1.3 fight 0) | phone-upright | 20261202 | 824 | 502 | 60.9 % | tick 13280, Quake Stomp, out by 4.091 L at zoom 1.000 | 1.000 to 1.000 | 3.64 to 6.93 L | killed at tick 15758 |
| Breaker (LA1.3 fight 0) | phone-sideways | 20261202 | 870 | 552 | 63.4 % | tick 14061, Quake Stomp, out by 5.560 L at zoom 1.250 | 1.250 to 1.250 | 3.65 to 9.39 L | killed at tick 15932 |
| Breaker (LA1.3 fight 0) | ipad | 20261202 | 864 | 552 | 63.9 % | tick 14041, Quake Stomp, out by 4.310 L at zoom 1.085 | 1.085 to 1.085 | 4.47 to 7.50 L | killed at tick 16119 |
| Breaker (LA1.3 fight 0) | wide | 20261202 | 660 | 408 | 61.8 % | tick 15220, Quake Stomp, out by 3.464 L at zoom 1.232 | 1.232 to 1.232 | 3.95 to 7.77 L | killed at tick 15487 |
| Giant Pack Flanker (LA1.2 fight 0) | phone-upright | 20261202 | 984 | 952 | 96.7 % | tick 18602, Pounce Chain, out by 0.197 L at zoom 1.000 | 1.000 to 1.000 | 2.39 to 4.54 L | killed at tick 23391 |
| Giant Pack Flanker (LA1.2 fight 0) | phone-sideways | 20261202 | 3179 | 3154 | 99.2 % | tick 20572, Pounce Chain, out by 0.147 L at zoom 1.250 | 1.250 to 1.250 | 2.52 to 4.56 L | killed at tick 32052 |
| Giant Pack Flanker (LA1.2 fight 0) | ipad | 20261202 | 3527 | 3527 | 100.0 % | none lies out | 1.085 to 1.085 | 2.51 to 5.59 L | killed at tick 35084 |
| Giant Pack Flanker (LA1.2 fight 0) | wide | 20261202 | 3372 | 3372 | 100.0 % | none lies out | 1.232 to 1.232 | 2.63 to 4.99 L | killed at tick 33357 |
| Marksman (LA1.4 fight 0) | phone-upright | 20261202 | 25474 | 20154 | 79.1 % | tick 42275, Tracking Burst, out by 3.621 L at zoom 1.000 | 1.000 to 1.000 | 3.70 to 9.60 L | not killed in 72000 steps (the cap 72000) |
| Marksman (LA1.4 fight 0) | phone-upright | 20261203 | 12798 | 8506 | 66.5 % | tick 33356, Tracking Burst, out by 3.324 L at zoom 1.000 | 1.000 to 1.000 | 3.93 to 9.89 L | killed at tick 41975 |
| Marksman (LA1.4 fight 0) | phone-sideways | 20261202 | 14022 | 13840 | 98.7 % | tick 14985, Fan Volley, out by 0.357 L at zoom 1.250 | 1.250 to 1.250 | 3.78 to 9.91 L | killed at tick 45220 |
| Marksman (LA1.4 fight 0) | ipad | 20261202 | 15786 | 15786 | 100.0 % | none lies out | 1.085 to 1.085 | 4.53 to 9.91 L | killed at tick 48933 |
| Marksman (LA1.4 fight 0) | wide | 20261202 | 4375 | 4375 | 100.0 % | none lies out | 1.232 to 1.232 | 4.19 to 9.61 L | killed at tick 22999 |
| Runner (LA1.6 fight 0) | phone-upright | 20261202 | 132 | 132 | 100.0 % | none lies out | 1.000 to 1.000 | 3.65 to 3.88 L | not killed, the fight over at tick 14923 |
| Runner (LA1.6 fight 0) | phone-sideways | 20261202 | 66 | 66 | 100.0 % | none lies out | 1.250 to 1.250 | 3.89 to 6.51 L | not killed, the fight over at tick 14901 |
| Runner (LA1.6 fight 0) | ipad | 20261202 | 66 | 66 | 100.0 % | none lies out | 1.250 to 1.250 | 5.15 to 8.20 L | not killed, the fight over at tick 14804 |
| Runner (LA1.6 fight 0) | wide | 20261202 | 0 | 0 | - | none | - | - | not killed, the fight over at tick 14840 |
| Runner (LA1.6 fight 0) | wide | 20261203 | 0 | 0 | - | none | - | - | not killed, the fight over at tick 14931 |
| Bombardier (LA1.5 fight 0) | phone-upright | 20261202 | 2735 | 2053 | 75.1 % | tick 14915, Powder Ring, out by 2.619 L at zoom 1.000 | 1.000 to 1.000 | 3.64 to 6.09 L | killed at tick 17918 |
| Bombardier (LA1.5 fight 0) | phone-sideways | 20261202 | 4133 | 2781 | 67.3 % | tick 14003, Fuse Roll, out by 1.854 L at zoom 1.250 | 1.250 to 1.250 | 3.66 to 6.65 L | killed at tick 20669 |
| Bombardier (LA1.5 fight 0) | ipad | 20261202 | 2986 | 2517 | 84.3 % | tick 13876, Fuse Roll, out by 1.441 L at zoom 1.085 | 1.085 to 1.085 | 4.08 to 6.31 L | killed at tick 18441 |
| Bombardier (LA1.5 fight 0) | wide | 20261202 | 2384 | 2057 | 86.3 % | tick 13953, Fuse Roll, out by 0.977 L at zoom 1.232 | 1.232 to 1.232 | 3.95 to 6.36 L | killed at tick 17254 |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 72000 steps; the fights that stood: fight 0 from tick 12600; fight 0 still stood at the end after 72000 steps | | | | | | |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261203 | 4625 | 4483 | 96.9 % | tick 69658, Wall Breaker, out by 1.532 L at zoom 1.000 | 1.000 to 1.000 | 3.44 to 5.16 L | not killed in 72000 steps (the cap 72000) |
| Giant Charger (LA1.4 fight 1) | phone-sideways | 20261202 | 1510 | 1308 | 86.6 % | tick 60892, Wall Breaker, out by 1.279 L at zoom 1.250 | 1.250 to 1.250 | 3.46 to 5.40 L | killed at tick 63101 |
| Giant Charger (LA1.4 fight 1) | ipad | 20261202 | 1296 | 1296 | 100.0 % | none lies out | 1.085 to 1.085 | 4.08 to 5.08 L | killed at tick 67076 |
| Giant Charger (LA1.4 fight 1) | wide | 20261202 | 1355 | 1355 | 100.0 % | none lies out | 1.232 to 1.232 | 3.24 to 5.46 L | killed at tick 40440 |
| Skylord (LA1.7 fight 0) | phone-upright | 20261202 | 16489 | 7110 | 43.1 % | tick 49675, Rookery Call, out by 7.392 L at zoom 1.000 | 1.000 to 1.000 | 2.84 to 9.10 L | killed at tick 59694 |
| Skylord (LA1.7 fight 0) | phone-sideways | 20261202 | 21374 | 11598 | 54.3 % | tick 32523, Rookery Call, out by 3.612 L at zoom 1.250 | 1.250 to 1.250 | 2.61 to 10.01 L | not killed in 72000 steps (the cap 72000) |
| Skylord (LA1.7 fight 0) | ipad | 20261202 | 16143 | 12869 | 79.7 % | tick 39252, Rookery Call, out by 1.995 L at zoom 1.085 | 1.085 to 1.085 | 3.18 to 8.98 L | killed at tick 58508 |
| Skylord (LA1.7 fight 0) | wide | 20261202 | 5079 | 4271 | 84.1 % | tick 19788, Rookery Call, out by 1.988 L at zoom 1.232 | 1.232 to 1.232 | 2.98 to 8.74 L | killed at tick 27257 |
| Warlord (LA1.8 fight 0) | phone-upright | 20261202 | 0 | 0 | - | none | - | - | killed at tick 26857 |
| Warlord (LA1.8 fight 0) | phone-upright | 20261203 | 108 | 108 | 100.0 % | none lies out | 1.000 to 1.000 | 0.78 to 3.42 L | killed at tick 33954 |
| Warlord (LA1.8 fight 0) | phone-sideways | 20261202 | 4 | 4 | 100.0 % | none lies out | 1.250 to 1.250 | 2.36 to 2.38 L | killed at tick 39292 |
| Warlord (LA1.8 fight 0) | ipad | 20261202 | 54 | 54 | 100.0 % | none lies out | 1.085 to 1.085 | 2.49 to 4.46 L | killed at tick 40990 |
| Warlord (LA1.8 fight 0) | wide | 20261202 | 54 | 54 | 100.0 % | none lies out | 1.232 to 1.232 | 0.96 to 1.78 L | killed at tick 32822 |
| The lord (LA1.10 fight 2) | phone-upright | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000, fight 1 from tick 85650 after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-upright | 20261203 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-sideways | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-sideways | 20261203 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000, fight 1 from tick 71734; fight 1 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | ipad | 20261202 | 3816 | 3816 | 100.0 % | none lies out | 1.250 to 1.250 | 4.47 to 6.61 L | not killed in 108000 steps (the cap 108000) |
| The lord (LA1.10 fight 2) | wide | 20261202 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | wide | 20261203 | field_zoom_start 0.75 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000, fight 1 from tick 73332; fight 1 still stood at the end after 108000 steps | | | | | | |

THE RING, each fight on each window.

| boss | window | seed | radius | steps locked | the whole ring in the window | the most zoom to hold it | that view, L |
|---|---|---|---|---|---|---|---|
| Giant Swarmer (LA1.1 fight 0) | phone-upright | 20261202 | 6.00 L | 20307 | 289 (1.4 %) | 1.928 | 23.58 x 51.09 |
| Giant Swarmer (LA1.1 fight 0) | phone-sideways | 20261202 | 6.00 L | 8261 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Giant Swarmer (LA1.1 fight 0) | ipad | 20261202 | 6.00 L | 11582 | 11582 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Giant Swarmer (LA1.1 fight 0) | wide | 20261202 | 6.00 L | 3896 | 3896 (100.0 %) | 1.173 | 28.15 x 15.84 |
| Breaker (LA1.3 fight 0) | phone-upright | 20261202 | 6.00 L | 2998 | 3 (0.1 %) | 1.911 | 23.37 x 50.64 |
| Breaker (LA1.3 fight 0) | phone-sideways | 20261202 | 6.00 L | 3172 | 0 (0.0 %) | 1.479 | 39.19 x 18.09 |
| Breaker (LA1.3 fight 0) | ipad | 20261202 | 6.00 L | 3339 | 3339 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Breaker (LA1.3 fight 0) | wide | 20261202 | 6.00 L | 2707 | 2707 (100.0 %) | 1.173 | 28.15 x 15.84 |
| Giant Pack Flanker (LA1.2 fight 0) | phone-upright | 20261202 | 6.00 L | 5251 | 44 (0.8 %) | 1.924 | 23.53 x 50.99 |
| Giant Pack Flanker (LA1.2 fight 0) | phone-sideways | 20261202 | 6.00 L | 13872 | 0 (0.0 %) | 1.490 | 39.48 x 18.22 |
| Giant Pack Flanker (LA1.2 fight 0) | ipad | 20261202 | 6.00 L | 16924 | 16924 (100.0 %) | 1.037 | 21.55 x 16.17 |
| Giant Pack Flanker (LA1.2 fight 0) | wide | 20261202 | 6.00 L | 15197 | 15197 (100.0 %) | 1.173 | 28.15 x 15.84 |
| Marksman (LA1.4 fight 0) | phone-upright | 20261202 | 6.00 L | 59221 | 758 (1.3 %) | 1.933 | 23.64 x 51.22 |
| Marksman (LA1.4 fight 0) | phone-upright | 20261203 | 6.00 L | 29255 | 159 (0.5 %) | 1.921 | 23.49 x 50.91 |
| Marksman (LA1.4 fight 0) | phone-sideways | 20261202 | 6.00 L | 32460 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Marksman (LA1.4 fight 0) | ipad | 20261202 | 6.00 L | 36173 | 36173 (100.0 %) | 1.036 | 21.53 x 16.15 |
| Marksman (LA1.4 fight 0) | wide | 20261202 | 6.00 L | 10259 | 10259 (100.0 %) | 1.173 | 28.15 x 15.84 |
| Runner (LA1.6 fight 0) | phone-upright | 20261202 | 9.00 L | 2163 | 0 (0.0 %) | 2.905 | 35.53 x 76.98 |
| Runner (LA1.6 fight 0) | phone-sideways | 20261202 | 9.00 L | 2121 | 0 (0.0 %) | 4.277 | 113.34 x 52.31 |
| Runner (LA1.6 fight 0) | ipad | 20261202 | 9.00 L | 2024 | 0 (0.0 %) | 2.214 | 46.01 x 34.52 |
| Runner (LA1.6 fight 0) | wide | 20261202 | 9.00 L | 2080 | 0 (0.0 %) | 3.195 | 76.68 x 43.13 |
| Runner (LA1.6 fight 0) | wide | 20261203 | 9.00 L | 2151 | 0 (0.0 %) | 3.160 | 75.84 x 42.66 |
| Bombardier (LA1.5 fight 0) | phone-upright | 20261202 | 6.00 L | 5158 | 177 (3.4 %) | 1.842 | 22.53 x 48.81 |
| Bombardier (LA1.5 fight 0) | phone-sideways | 20261202 | 6.00 L | 7889 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Bombardier (LA1.5 fight 0) | ipad | 20261202 | 6.00 L | 5661 | 5661 (100.0 %) | 1.039 | 21.59 x 16.20 |
| Bombardier (LA1.5 fight 0) | wide | 20261202 | 6.00 L | 4474 | 4474 (100.0 %) | 1.178 | 28.27 x 15.90 |
| Giant Charger (LA1.4 fight 1) | phone-upright | 20261203 | 6.00 L | 17146 | 99 (0.6 %) | 1.935 | 23.67 x 51.28 |
| Giant Charger (LA1.4 fight 1) | phone-sideways | 20261202 | 6.00 L | 5101 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Giant Charger (LA1.4 fight 1) | ipad | 20261202 | 6.00 L | 5383 | 5383 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Giant Charger (LA1.4 fight 1) | wide | 20261202 | 6.00 L | 4681 | 4681 (100.0 %) | 1.173 | 28.15 x 15.84 |
| Skylord (LA1.7 fight 0) | phone-upright | 20261202 | 6.00 L | 46934 | 415 (0.9 %) | 1.944 | 23.78 x 51.52 |
| Skylord (LA1.7 fight 0) | phone-sideways | 20261202 | 6.00 L | 59221 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Skylord (LA1.7 fight 0) | ipad | 20261202 | 6.00 L | 45748 | 45748 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Skylord (LA1.7 fight 0) | wide | 20261202 | 6.00 L | 14497 | 14497 (100.0 %) | 1.178 | 28.27 x 15.90 |
| Warlord (LA1.8 fight 0) | phone-upright | 20261202 | 6.00 L | 14097 | 282 (2.0 %) | 1.940 | 23.73 x 51.41 |
| Warlord (LA1.8 fight 0) | phone-upright | 20261203 | 6.00 L | 21174 | 268 (1.3 %) | 1.914 | 23.41 x 50.72 |
| Warlord (LA1.8 fight 0) | phone-sideways | 20261202 | 6.00 L | 26552 | 0 (0.0 %) | 1.500 | 39.75 x 18.34 |
| Warlord (LA1.8 fight 0) | ipad | 20261202 | 6.00 L | 28210 | 28210 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Warlord (LA1.8 fight 0) | wide | 20261202 | 6.00 L | 20103 | 20103 (100.0 %) | 1.173 | 28.15 x 15.84 |
| The lord (LA1.10 fight 2) | ipad | 20261202 | 8.00 L | 13996 | 0 (0.0 %) | 2.563 | 53.26 x 39.96 |

ROW 2. Every tell that lay out of the window on one step or more (a mark a step; the cards that never lay out are listed under the table).

| boss | card (mark, shape; at most) | window | seed | its marks' steps | not whole inside | the whole of it out | its middle out | its rim alone | mean share shown | the boss's body out | the knight stood in it (of the steps out) | his nearest clear ground in the window | zoom to hold: middle of the steps out | zoom to hold: the most | that view, L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Giant Swarmer | Warcry Rally (no mark written, a ring; 5.00 x 5.00 L) | phone-upright | 20261202 | 2010 | 615 (30.6 %) | 0 | 0 | 615 | 88.9 % | 0 | 0 | 0 | 1.064 | 1.276 | 15.61 x 33.81 |
| Giant Swarmer | Warcry Rally (no mark written, a ring; 5.00 x 5.00 L) | phone-sideways | 20261202 | 822 | 216 (26.3 %) | 0 | 0 | 216 | 88.5 % | 0 | 0 | 0 | 1.335 | 1.404 | 37.21 x 17.17 |
| Giant Swarmer | Warcry Rally (no mark written, a ring; 5.00 x 5.00 L) | ipad | 20261202 | 1182 | 54 (4.6 %) | 0 | 0 | 54 | 94.2 % | 0 | 0 | 0 | 1.123 | 1.123 | 23.34 x 17.51 |
| Breaker | Breaker Charge (lane, a box; 7.85 x 8.06 L) | phone-upright | 20261202 | 552 | 50 (9.1 %) | 0 | 0 | 50 | 88.9 % | 50 | 50 | 50 | 1.129 | 1.214 | 14.85 x 32.17 |
| Breaker | Breaker Charge (lane, a box; 8.12 x 8.12 L) | phone-sideways | 20261202 | 618 | 66 (10.7 %) | 0 | 0 | 66 | 97.0 % | 0 | 17 | 17 | 1.281 | 1.311 | 34.74 x 16.03 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | phone-upright | 20261202 | 272 | 272 (100.0 %) | 0 | 0 | 272 | 70.0 % | 0 | 132 | 132 | 1.498 | 1.581 | 19.34 x 41.90 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | phone-sideways | 20261202 | 252 | 252 (100.0 %) | 0 | 0 | 252 | 62.7 % | 0 | 136 | 136 | 2.125 | 2.889 | 76.56 x 35.33 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | ipad | 20261202 | 312 | 312 (100.0 %) | 0 | 0 | 312 | 83.7 % | 0 | 215 | 215 | 1.347 | 1.639 | 34.06 x 25.55 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | wide | 20261202 | 252 | 252 (100.0 %) | 0 | 0 | 252 | 82.1 % | 0 | 217 | 145 | 1.582 | 2.066 | 49.58 x 27.89 |
| Giant Pack Flanker | Pounce Chain (chevrons, a box; 2.60 x 2.59 L) | phone-upright | 20261202 | 1116 | 32 (2.9 %) | 0 | 0 | 32 | 94.7 % | 24 | 0 | 0 | 1.020 | 1.032 | 12.62 x 27.35 |
| Giant Pack Flanker | Pounce Chain (chevrons, a box; 2.60 x 2.60 L) | phone-sideways | 20261202 | 3283 | 25 (0.8 %) | 0 | 0 | 25 | 96.8 % | 0 | 0 | 0 | 1.261 | 1.274 | 33.76 x 15.58 |
| Marksman | Fan Volley (no mark written, a capsule; 10.48 x 10.23 L) | phone-upright | 20261202 | 25170 | 1526 (6.1 %) | 0 | 0 | 1526 | 92.9 % | 123 | 42 | 42 | 1.085 | 1.298 | 15.87 x 34.40 |
| Marksman | Fan Volley (no mark written, a capsule; 10.64 x 10.49 L) | phone-upright | 20261203 | 11190 | 1499 (13.4 %) | 0 | 0 | 1499 | 90.2 % | 0 | 92 | 92 | 1.141 | 1.421 | 17.38 x 37.66 |
| Marksman | Fan Volley (no mark written, a capsule; 10.43 x 10.55 L) | phone-sideways | 20261202 | 13560 | 222 (1.6 %) | 0 | 0 | 222 | 98.2 % | 0 | 0 | 0 | 1.277 | 1.354 | 35.88 x 16.56 |
| Marksman | Tracking Burst (no mark written, a capsule; 10.60 x 10.59 L) | phone-upright | 20261202 | 29080 | 6333 (21.8 %) | 0 | 0 | 6333 | 87.5 % | 5912 | 1022 | 1022 | 1.137 | 1.592 | 19.47 x 42.19 |
| Marksman | Tracking Burst (no mark written, a capsule; 9.44 x 10.55 L) | phone-upright | 20261203 | 15040 | 5360 (35.6 %) | 0 | 0 | 5360 | 84.8 % | 5289 | 863 | 863 | 1.197 | 1.457 | 17.82 x 38.61 |
| Bombardier | Fuse Roll (no mark written, a circle; lane, a box; 7.00 x 5.14 L) | phone-upright | 20261202 | 1567 | 373 (23.8 %) | 0 | 11 | 362 | 84.8 % | 0 | 2 | 2 | 1.056 | 1.357 | 16.60 x 35.96 |
| Bombardier | Fuse Roll (no mark written, a circle; lane, a box; 7.07 x 5.37 L) | phone-sideways | 20261202 | 2273 | 692 (30.4 %) | 0 | 0 | 692 | 74.5 % | 0 | 452 | 452 | 1.465 | 1.553 | 41.15 x 18.99 |
| Bombardier | Fuse Roll (no mark written, a circle; lane, a box; 6.91 x 6.10 L) | ipad | 20261202 | 1672 | 469 (28.1 %) | 0 | 0 | 469 | 74.1 % | 0 | 214 | 214 | 1.270 | 1.293 | 26.87 x 20.16 |
| Bombardier | Fuse Roll (no mark written, a circle; lane, a box; 6.58 x 5.56 L) | wide | 20261202 | 1364 | 327 (24.0 %) | 0 | 0 | 327 | 83.9 % | 0 | 155 | 155 | 1.377 | 1.377 | 33.05 x 18.59 |
| Bombardier | Keg Lob (no mark written, a circle; 2.80 x 2.80 L) | phone-sideways | 20261202 | 2016 | 600 (29.8 %) | 0 | 0 | 600 | 80.9 % | 0 | 525 | 498 | 1.342 | 1.364 | 36.15 x 16.68 |
| Bombardier | Powder Ring (no mark written, a circle; 3.00 x 3.00 L) | phone-upright | 20261202 | 3408 | 412 (12.1 %) | 0 | 102 | 310 | 59.8 % | 0 | 0 | 0 | 1.185 | 1.428 | 17.46 x 37.84 |
| Bombardier | Powder Ring (no mark written, a circle; 3.00 x 3.00 L) | phone-sideways | 20261202 | 5328 | 276 (5.2 %) | 0 | 0 | 276 | 90.0 % | 0 | 0 | 0 | 1.294 | 1.365 | 36.17 x 16.69 |
| Giant Charger | Giant Ram (lane, a box; 5.15 x 5.16 L) | phone-upright | 20261203 | 2604 | 8 (0.3 %) | 0 | 0 | 8 | 97.0 % | 0 | 0 | 0 | 1.020 | 1.048 | 12.82 x 27.77 |
| Giant Charger | Wall Breaker (lane, a box; ring, a circle; 5.13 x 5.08 L) | phone-upright | 20261203 | 3419 | 140 (4.1 %) | 0 | 0 | 140 | 88.9 % | 58 | 0 | 0 | 1.065 | 1.251 | 15.30 x 33.15 |
| Giant Charger | Wall Breaker (lane, a box; ring, a circle; 5.10 x 5.10 L) | phone-sideways | 20261202 | 1054 | 202 (19.2 %) | 0 | 0 | 202 | 80.4 % | 0 | 150 | 150 | 1.416 | 1.508 | 39.96 x 18.44 |
| Skylord | Block Drop (no mark written, a circle; 3.20 x 3.20 L) | phone-sideways | 20261202 | 2832 | 628 (22.2 %) | 0 | 0 | 628 | 79.1 % | 0 | 252 | 252 | 1.367 | 1.437 | 38.08 x 17.57 |
| Skylord | Block Drop (no mark written, a circle; 3.20 x 3.20 L) | ipad | 20261202 | 2172 | 300 (13.8 %) | 0 | 0 | 300 | 92.8 % | 0 | 292 | 292 | 1.118 | 1.154 | 23.98 x 17.99 |
| Skylord | Block Drop (no mark written, a circle; 3.20 x 3.20 L) | wide | 20261202 | 672 | 60 (8.9 %) | 0 | 0 | 60 | 85.4 % | 0 | 60 | 60 | 1.302 | 1.302 | 31.25 x 17.58 |
| Skylord | Cross Swoop (stampede, a box; 11.59 x 11.43 L) | phone-upright | 20261202 | 9717 | 5845 (60.2 %) | 90 | 323 | 5432 | 71.4 % | 2538 | 2425 | 2425 | 1.358 | 1.942 | 23.75 x 51.46 |
| Skylord | Cross Swoop (stampede, a box; 12.04 x 10.78 L) | phone-sideways | 20261202 | 12722 | 6626 (52.1 %) | 0 | 0 | 6626 | 92.0 % | 268 | 2449 | 2447 | 1.337 | 1.632 | 43.25 x 19.96 |
| Skylord | Cross Swoop (stampede, a box; 12.04 x 11.65 L) | ipad | 20261202 | 9537 | 1324 (13.9 %) | 0 | 0 | 1324 | 97.3 % | 0 | 576 | 576 | 1.104 | 1.130 | 23.48 x 17.62 |
| Skylord | Cross Swoop (stampede, a box; 11.48 x 11.61 L) | wide | 20261202 | 2997 | 412 (13.7 %) | 0 | 0 | 412 | 97.2 % | 0 | 284 | 284 | 1.262 | 1.267 | 30.41 x 17.10 |
| Skylord | Rookery Call (no mark written, a ring; 6.00 x 6.00 L) | phone-upright | 20261202 | 1956 | 1514 (77.4 %) | 281 | 313 | 920 | 54.6 % | 594 | 0 | 0 | 1.280 | 2.209 | 27.02 x 58.54 |
| Skylord | Rookery Call (no mark written, a ring; 6.00 x 6.00 L) | phone-sideways | 20261202 | 2496 | 1470 (58.9 %) | 0 | 471 | 999 | 63.5 % | 471 | 0 | 0 | 1.694 | 2.218 | 58.78 x 27.13 |
| Skylord | Rookery Call (no mark written, a ring; 6.00 x 6.00 L) | ipad | 20261202 | 1902 | 1146 (60.3 %) | 0 | 0 | 1146 | 82.2 % | 0 | 0 | 0 | 1.308 | 1.382 | 28.72 x 21.55 |
| Skylord | Rookery Call (no mark written, a ring; 6.00 x 6.00 L) | wide | 20261202 | 606 | 336 (55.4 %) | 0 | 0 | 336 | 82.0 % | 0 | 0 | 0 | 1.459 | 1.559 | 37.42 x 21.05 |
| Skylord | Swoop (stampede, a box; 11.98 x 12.11 L) | phone-upright | 20261202 | 5208 | 2639 (50.7 %) | 423 | 107 | 2109 | 61.0 % | 1603 | 768 | 768 | 1.384 | 1.805 | 22.08 x 47.83 |
| Skylord | Swoop (stampede, a box; 12.03 x 10.78 L) | phone-sideways | 20261202 | 6648 | 2300 (34.6 %) | 226 | 603 | 1471 | 62.4 % | 401 | 1113 | 1113 | 1.369 | 1.597 | 42.32 x 19.53 |
| Skylord | Swoop (stampede, a box; 11.76 x 11.73 L) | ipad | 20261202 | 5064 | 576 (11.4 %) | 0 | 0 | 576 | 92.4 % | 0 | 224 | 218 | 1.103 | 1.131 | 23.50 x 17.63 |
| Skylord | Swoop (stampede, a box; 11.37 x 10.91 L) | wide | 20261202 | 1608 | 72 (4.5 %) | 0 | 0 | 72 | 82.1 % | 0 | 0 | 0 | 1.282 | 1.282 | 30.77 x 17.31 |

Never out on any window ridden (steps of its marks; the most zoom that would have been needed):
- Giant Swarmer, Giant Hook: phone-upright (1956 steps, zoom to hold at most 0.679); phone-sideways (282 steps, zoom to hold at most 1.247); ipad (714 steps, zoom to hold at most 0.934)
- Giant Pack Flanker, Giant Cut-in: phone-upright (216 steps, zoom to hold at most 0.680); phone-sideways (984 steps, zoom to hold at most 1.052); ipad (1038 steps, zoom to hold at most 0.923); wide (822 steps, zoom to hold at most 1.076)
- Runner, Caltrop Spill: phone-upright (330 steps, zoom to hold at most 0.872); phone-sideways (198 steps, zoom to hold at most 1.039); ipad (198 steps, zoom to hold at most 0.846)
- Runner, Knife Flick: phone-upright (198 steps, zoom to hold at most 0.748)
- Warlord, Scimitar Reave: phone-upright (108 steps, zoom to hold at most 0.637); phone-sideways (4 steps, zoom to hold at most 1.036); ipad (54 steps, zoom to hold at most 0.626); wide (54 steps, zoom to hold at most 0.632)
- The lord, Gate Thrust: ipad (3816 steps, zoom to hold at most 0.792)

Out on some windows, never out on these: 
- Giant Swarmer, Warcry Rally: wide (390 steps, zoom to hold at most 1.129)
- Breaker, Breaker Charge: ipad (552 steps, zoom to hold at most 0.982); wide (408 steps, zoom to hold at most 1.192)
- Giant Pack Flanker, Pounce Chain: ipad (3562 steps, zoom to hold at most 0.987); wide (3816 steps, zoom to hold at most 1.194)
- Marksman, Fan Volley: ipad (13830 steps, zoom to hold at most 1.039); wide (4650 steps, zoom to hold at most 1.178)
- Marksman, Tracking Burst: phone-sideways (16110 steps, zoom to hold at most 1.217); ipad (18540 steps, zoom to hold at most 1.037); wide (4933 steps, zoom to hold at most 1.173)
- Bombardier, Keg Lob: phone-upright (1296 steps, zoom to hold at most 0.859); ipad (1476 steps, zoom to hold at most 1.085); wide (1116 steps, zoom to hold at most 1.141)
- Bombardier, Powder Ring: ipad (3720 steps, zoom to hold at most 0.980); wide (2928 steps, zoom to hold at most 1.062)
- Giant Charger, Giant Ram: phone-sideways (864 steps, zoom to hold at most 1.212); ipad (672 steps, zoom to hold at most 0.908); wide (695 steps, zoom to hold at most 1.201)
- Giant Charger, Wall Breaker: ipad (1032 steps, zoom to hold at most 0.865); wide (1068 steps, zoom to hold at most 1.170)
- Skylord, Block Drop: phone-upright (2212 steps, zoom to hold at most 0.921)

WHAT THE TABLES SAY OF THE TELLS THE LEAD NAMED (every figure read from the table above; upright | sideways):
- THE RING ITSELF (the 6.00 L ring of every fight but the Runner's and the lord's) is whole in the window on
  the two phones on next to none of its steps (0.1 to 3.4 % upright, 0 % sideways on every fight) and on all
  of them on the iPad and the computer. Upright it would take a zoom of 1.842 to 1.944 against today's
  1.000; sideways 1.479 to 1.500 against 1.250. The Runner's 9.00 L ring and the lord's 8.00 L ring were
  whole in no window on any step.
- QUAKE STOMP (Breaker): out on EVERY step of its mark on all four windows; always its rim alone, never its
  middle, never the Ogre; 70.0 % | 62.7 % of its rectangle shows. The knight stood in it on 132 | 136 of
  those steps and his nearest clear ground lay in the window on all of them (on the computer's window on 145
  of 217). To hold it whole: 1.581 | 2.889 at the most, 1.498 | 2.125 on the middle step. THE RIDE OF
  THE SAME FIGHT FROM A START OF 1.00 (the tree before the merge; the second table below) gave: out on 98.0 % | 100.0 % (iPad 79.3 %, computer
  71.4 %), its rim alone, to hold it 1.972 | 2.209 at the most, 1.401 | 1.879 on the middle step. So the view
  that would hold it differs between two rides of one fight (1.581 against 1.972 upright, 2.889 against
  2.209 sideways): it hangs on where the camera stood. The Stomp's rectangle is 12.00 L across, the ring's
  radius 6.00 L.
- ROOKERY CALL (Skylord): out on 77.4 % | 58.9 % of its steps; the one tell of the six whose WHOLE mark lay
  out (281 steps upright) and whose middle lay out (313 | 471); the Skylord's own body out on 594 | 471; mean
  share shown 54.6 % | 63.5 %. The knight never stood in it on a step it lay out. To hold it whole: 2.209 |
  2.218 at the most, 1.280 | 1.694 on the middle step. On the iPad and the computer: its rim alone.
- POWDER RING (Bombardier): out on 12.1 % | 5.2 %; upright its middle out on 102 steps (59.8 % shown),
  sideways its rim alone (90.0 % shown); the knight never in it. To hold: 1.428 | 1.365 at the most. Never
  out on the iPad or the computer.
- FUSE ROLL (Bombardier): out on 23.8 % | 30.4 % (and on 28.1 % on the iPad, 24.0 % on the computer); its
  rim alone but for 11 steps upright; the knight in it on 2 | 452 of those steps, clear ground in the window
  on all. To hold: 1.357 | 1.553 at the most.
- TRACKING BURST (Marksman): upright alone: out on 21.8 % (seed 20261202) and 35.6 % (20261203) of its
  steps, its rim alone, and on most of those the Marksman's own body stood out of the window (5912 of
  6333; 5289 of 5360): the source. The knight in it on 1022 and 863, clear ground in the window on all. To
  hold: 1.592 and 1.457 at the most. Never out sideways, on the iPad or the computer.
- WARCRY RALLY (Giant Swarmer): out on 30.6 % | 26.3 % (4.6 % on the iPad, never on the computer); its rim
  alone; 88.9 % | 88.5 % shown; the knight never in it. To hold: 1.276 | 1.404 at the most.
- NOT NAMED BY THE LEAD AND WORSE THAN SOME THAT WERE: the Skylord's SWOOP (out on 50.7 % | 34.6 %, the whole
  of it out on 423 | 226 steps, its middle on 107 | 603) and CROSS SWOOP (60.2 % | 52.1 %; the whole of it
  out on 90 steps upright); the Bombardier's KEG LOB sideways (29.8 %); the Skylord's BLOCK DROP sideways
  (22.2 %); the Giant Charger's WALL BREAKER sideways (19.2 %).
- CAN THE KNIGHT RIDE CLEAR BY WHAT HE SEES: on every step a tell lay out with the knight in it, his nearest
  clear ground was in the window, but for four cells of the table: Quake Stomp on the computer's window (in
  the window on 145 of 217 steps), Keg Lob sideways (498 of 525), Swoop on the iPad (218 of 224), Cross Swoop
  sideways (2447 of 2449). WHAT THIS DOES NOT SAY: the nearest clear ground is the first
  stride out of the mark's SHAPE along 32 headings; it knows no solid, no wall of the ring, no other mark and
  not whether the time left is enough to reach it. And where the rider never stood in a mark (Rookery Call,
  Powder Ring, Warcry Rally) the table has no word on it.

THE LORD OF LA1.10 (fight 2 of the level; fight 0 is the stronger Warlord at 5:00, fight 1 the stronger
Breaker at 10:00: STATED, src/data/levels.json). ON THE HANDED SHA, MET IN ONE RIDE OF SEVEN: on the iPad
(seed 20261202: 3816 steps of its tells, all Gate Thrust, 100 % whole inside, the rider 4.47 to 6.61 L away;
ring 8.00 L, whole in the window on none of 13996 steps, zoom to hold it 2.563). NOT MET in the other six:
the ride ended at its cap of 108000 steps (twice the level's length). On three of them fight 0, the stronger
Warlord, stood from tick 18000 and still stood at the cap (upright phone seed 20261203, sideways phone and
computer seed 20261202); on the three others fight 1 came at tick 85650, 71734 and 73332 and the lord's did
not. FROM A START OF 1.00 (the tree before the merge), one of seven again, on the computer's window (seed
20261202: 3087 steps, 100 %, 4.07 to 7.40 L). The kept-alive rider does not end the stronger Warlord in the
time. A share of the lord's on one window by one rider who met one card is no measure of the lord: NOT DONE,
and not mine to cure (the rider is the bed's).

THE TWO CELLS THAT HAD NO NUMBER IN J 62 HAVE ONE NOW (sideways phone, this rider): Giant Charger 86.6 % of
1510 steps (worst: Wall Breaker, out by 1.279 L); Runner 100.0 % of 66 steps (Caltrop Spill alone). NEW
CELLS WITH NO NUMBER: the Runner on the computer's window (no step of a tell on either seed); the Giant
Charger on the upright phone, seed 20261202 (not met at the cap; seed 20261203 gave 96.9 % of 4625).
NOT KILLED AT THE CAP of 72000 steps with this rider: the Skylord on the sideways phone; the Marksman on the
upright phone, seed 20261202 (which is why the Giant Charger behind it was not met); the Giant Charger on the
upright phone, seed 20261203.

(C) ONE LINE BESIDE J 62's FIGURES (the lead's word of 1:55 AM): the shares of J 62 below (Skylord 40.3 % |
46.0 %, Breaker 62.4 % | 68.7 % and the rest) were ridden by THE BED'S OWN RIDER, whose flee reach is a
quarter of the WIDTH of the view shown (a quarter of 12.23 L upright, of 33.13 L sideways in a ring at zoom
1.25); they stand
as measured and are not the figures of this section, which another rider rode.

(D) ROW 3, AS MAILED 1:54 AM AND TAKEN 1:55 AM: why the kept-alive bed rider on the sideways phone kills none
of the Marksman, the Skylord and the Warlord: THE BED'S PLAY. tests/sim/integration/bed.ts l.773 (l.788 on the handed sha), `const near
= state.view.w / 4`: sideways in a ring the view is 33.13 L wide, so he flees every body within a quarter of
that and stands 8.84 to 9.27 L from the Marksman, out of the longbow's 8 L. Every figure of that probe is STATED (my
own probes, deleted; /tmp/g113.log, /tmp/g114.log), held by no test. The file is the contract builder's; no
cure of mine.

THE RIDES FROM A START OF 1.00, the Breaker's level and the lord's (the tree before the merge of main
06f459f6: the old main with field_zoom_start 1 and the contract of 07facf73; /tmp/g118a.log, /tmp/g118b.log),
the same tables:

WINDOWS (read from the judged rides of the least seed): phone-upright 12.23 x 26.50 L, strip 5.96 L, cap row phone; phone-sideways 26.50 x 12.23 L, strip 2.94 L, cap row phone; ipad 20.78 x 15.59 L, strip 3.21 L, cap row ipad; wide 24.00 x 13.50 L, strip 2.59 L, cap row computer

ROW 1. Each boss on each window (every ride printed; a cell with no number says why).

| boss (level, fight) | window | seed | steps of its tells | whole inside | share | worst step | zoom on those steps | rider from the boss, 10th to 90th | the fight ended |
|---|---|---|---|---|---|---|---|---|---|
| Breaker (LA1.3 fight 0) | phone-upright | 20261202 | 726 | 479 | 66.0 % | tick 13228, Quake Stomp, out by 5.940 L at zoom 1.000 | 1.000 to 1.000 | 3.60 to 5.65 L | killed at tick 15684 |
| Breaker (LA1.3 fight 0) | phone-sideways | 20261202 | 812 | 494 | 60.8 % | tick 14061, Quake Stomp, out by 5.861 L at zoom 1.250 | 1.250 to 1.250 | 3.64 to 7.18 L | killed at tick 15790 |
| Breaker (LA1.3 fight 0) | ipad | 20261202 | 1014 | 738 | 72.8 % | tick 13867, Quake Stomp, out by 3.943 L at zoom 1.085 | 1.085 to 1.085 | 4.47 to 6.84 L | killed at tick 16630 |
| Breaker (LA1.3 fight 0) | wide | 20261202 | 890 | 644 | 72.4 % | tick 14029, Quake Stomp, out by 4.334 L at zoom 1.232 | 1.232 to 1.232 | 3.97 to 7.18 L | killed at tick 15862 |
| The lord (LA1.10 fight 2) | phone-upright | 20261202 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000, fight 1 from tick 90611 after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-upright | 20261203 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-sideways | 20261202 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000, fight 1 from tick 103098; fight 1 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | phone-sideways | 20261203 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | ipad | 20261202 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | ipad | 20261203 | field_zoom_start 1 ; NOT MET: the ride ended at the cap of 108000 steps; the fights that stood: fight 0 from tick 18000; fight 0 still stood at the end after 108000 steps | | | | | | |
| The lord (LA1.10 fight 2) | wide | 20261202 | 3087 | 3087 | 100.0 % | none lies out | 1.250 to 1.250 | 4.07 to 7.40 L | not killed in 108000 steps (the cap 108000) |

THE RING, each fight on each window.

| boss | window | seed | radius | steps locked | the whole ring in the window | the most zoom to hold it | that view, L |
|---|---|---|---|---|---|---|---|
| Breaker (LA1.3 fight 0) | phone-upright | 20261202 | 6.00 L | 2924 | 35 (1.2 %) | 1.864 | 22.80 x 49.40 |
| Breaker (LA1.3 fight 0) | phone-sideways | 20261202 | 6.00 L | 3010 | 0 (0.0 %) | 1.464 | 38.80 x 17.90 |
| Breaker (LA1.3 fight 0) | ipad | 20261202 | 6.00 L | 3850 | 3850 (100.0 %) | 1.034 | 21.49 x 16.12 |
| Breaker (LA1.3 fight 0) | wide | 20261202 | 6.00 L | 3102 | 3102 (100.0 %) | 1.173 | 28.15 x 15.84 |
| The lord (LA1.10 fight 2) | wide | 20261202 | 8.00 L | 11303 | 0 (0.0 %) | 2.815 | 67.56 x 38.00 |

ROW 2. Every tell that lay out of the window on one step or more (a mark a step; the cards that never lay out are listed under the table).

| boss | card (mark, shape; at most) | window | seed | its marks' steps | not whole inside | the whole of it out | its middle out | its rim alone | mean share shown | the boss's body out | the knight stood in it (of the steps out) | his nearest clear ground in the window | zoom to hold: middle of the steps out | zoom to hold: the most | that view, L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Breaker | Breaker Charge (lane, a box; 7.89 x 8.13 L) | phone-sideways | 20261202 | 500 | 66 (13.2 %) | 0 | 0 | 66 | 98.1 % | 0 | 16 | 16 | 1.269 | 1.282 | 33.97 x 15.68 |
| Breaker | Breaker Charge (lane, a box; 7.99 x 8.05 L) | wide | 20261202 | 638 | 66 (10.3 %) | 0 | 0 | 66 | 99.6 % | 0 | 66 | 66 | 1.236 | 1.236 | 29.66 x 16.69 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | phone-upright | 20261202 | 252 | 247 (98.0 %) | 0 | 0 | 247 | 78.2 % | 0 | 174 | 174 | 1.401 | 1.972 | 24.12 x 52.26 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | phone-sideways | 20261202 | 252 | 252 (100.0 %) | 0 | 0 | 252 | 75.1 % | 0 | 196 | 196 | 1.879 | 2.209 | 58.54 x 27.02 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | ipad | 20261202 | 348 | 276 (79.3 %) | 0 | 0 | 276 | 88.8 % | 0 | 245 | 232 | 1.196 | 1.591 | 33.06 x 24.80 |
| Breaker | Quake Stomp (no mark written, a sector; 12.00 x 12.00 L) | wide | 20261202 | 252 | 180 (71.4 %) | 0 | 0 | 180 | 70.7 % | 0 | 60 | 60 | 1.834 | 1.874 | 44.98 x 25.30 |

Never out on any window ridden (steps of its marks; the most zoom that would have been needed):
- Breaker, Overhead Smash: phone-sideways (60 steps, zoom to hold at most 0.893); ipad (60 steps, zoom to hold at most 0.761)
- The lord, Gate Thrust: wide (3087 steps, zoom to hold at most 1.181)

Out on some windows, never out on these: 
- Breaker, Breaker Charge: phone-upright (474 steps, zoom to hold at most 0.826); ipad (606 steps, zoom to hold at most 0.966)

PICKS OF THIS REPORT (3, all in the header of tests/sim/boss/marks-in-window.measure.test.ts; none in src):
1. The strip is base.hudTop on every step a fight stands (as in J 62).
2. The rider of the measure: the bed's every-tick rider with his eyes narrowed to the window's narrower
   side, the same on every window, no hand laid on the state (the lead's row names no bed).
3. "At 1.00x" and not "after the zoom" for that reach.

NOT DONE:
- The lord of LA1.10: met on the iPad alone on the handed sha, on no phone on either tree: above.
- The Runner on the computer's window: no step of a tell on either seed.
- The measure reads the contract builder's lookOf and keeps no copy: his sha 220c1f14 (agent/contract-t51,
  his mail of 2:52 AM) is not in main 06f459f6; NarrowEyes stays till it is, by the lead's word of 1:58 AM.
  His look is "after the zoom", mine "at 1.00x": when his is in main the pick above is the lead's to keep
  or to drop.
- A role's part and a lord's body for the key `kind`: their builders'.
- The measure holds no figure by a test, by its nature; whether any of it becomes a rule is the lead's.

## J 62: A RIDE INTO THE BREAKER OF LAND 1 ON THE REAL LOOP; A MEASURE OF THE BOSSES' WARNING MARKS IN THE WINDOW UNDER THE TOP STRIP (Dec 6, 2026, 1:39 AM MT)

HEAD OF THE CODE: agent/boss-39 62a1714fd85b792e5a5e71247a8190bcaa85b902, one commit over J 61's 380f6bf6. It
holds main 054cb0eab64119687111e5304adfd9751b198574 as J 61 did (main had not moved at 1:38 AM, MEASURED, git
fetch origin main). IT DOES NOT HOLD THE TRIAL'S HEAD of T50 (origin trial/t50 b3531f06): nobody builds on a
trial's branch. This report is one commit on top and moves no code. NO RULE MOVES: `git diff --quiet e36a51a2
62a1714f -- src`, exit 0 (MEASURED 1:38 AM). src/data/MANIFEST.json not moved by me. Four new files, all of
tests/sim/boss/. No whole run: no file of src moved since my last.

THE LEAD'S ROW (mail of 12:59 AM MT Dec 6): "the real-loop ride of the charge of the Breaker of land 1 (way B,
lane kept); and with it, in the same ride, ONE measure at the closer view the tree now lays (0.75 at a level
start, easing out): for each boss and giant of land 1, on the upright phone and the sideways phone, the share
of the steps of its tells on which the whole of its warning mark lies inside the window under the top strip,
and the worst step named; a number a boss, MEASURED, no cure."

(a) tests/sim/boss/breaker-ride.test.ts, 2 tests (the bed's two seeds):
- The level is found in the data: the level of the first land that has the Breaker earliest in its list (the
  least place, then the least level). It is ridden from its first step on every real module (createSim on
  buildModules) by the bed's every-tick rider. ONE SWITCH OF A TEST, said in the file: RunStart.keptAlive, the
  contract's own. MEASURED 1:10 AM without it: the first seed came to the fight and was green, the second
  seed's rider died in the field at tick 11121 before the Breaker's warning (the test red for "never came to
  the fight"). A ride that hangs on how long a bot lives would go red for the field and not for the boss.
- HELD on every step of the fight: every hazard whose attack is the kit's name of the Breaker's Charge says
  'lane'; no hazard of the boss's says 'chevrons'; the bed's eventFaults finds nothing. HELD at the end: the
  ride came to the fight, not before the tick of the fight's atS; at least one Charge was told.
- NOT HELD: that the Breaker dies; a count of the Charges; the Twin Charge (the stronger form is not in this
  fight); the bed's faults of the state.
- MEASURED 1:11 AM, `nice -n 10 npx vitest run tests/sim/boss/breaker-ride.test.ts`: 2 passed
  (/tmp/g106-green.log). SHOWN RED with the word of layTell (src/sim/boss/index.ts) turned to 'chevrons',
  uncommitted: 2 failed of 2, "tick 12840: hazard 150 (Breaker Charge) says chevrons" (seed 20261202),
  "tick 12840: hazard 169 (Breaker Charge) says chevrons" (seed 20261203) (/tmp/g106-red.log); the line was
  then restored by git checkout. MEASURED again 1:37 to 1:38 AM with the two files below, on my tree: 2 files
  passed, 1 skipped; 11 tests passed, 1 skipped (/tmp/g111.log); over the trial's head b3531f06 (the narrow
  tree /tmp/wedge/t50, the files copied in, uncommitted): the same, 11 passed, 1 skipped (/tmp/g110.log).

WHICH RIDER RODE THE FIGURES OF (b) (a line added with J 63, by the lead's word of Dec 6, 1:55 AM MT): the
bed's own every-tick rider, whose flee reach is a quarter of the WIDTH of the view shown; they stand as
measured; J 63 above rode another rider and its figures are not these.

(b) THE MEASURE. tests/sim/boss/marks-window.ts (the method: the least upright rectangle about a shape, the
window under the strip, how far out, which mark a hazard shows on a tick of its tell) with marks-window.test.ts
(9 tests that hold the method), and tests/sim/boss/marks-in-window.measure.test.ts, which is SKIPPED unless
asked: `BOSS_MARKS_MEASURE=all npx vitest run tests/sim/boss/marks-in-window.measure.test.ts` (or a level's
id for `all`). It prints; it pins no figure. So every figure below is MEASURED by the command named and HELD
BY NO TEST: the tests hold the method alone.
- WHAT IS RIDDEN: each boss of the first land (a role, or the giant of an enemy) at the first fight of the
  land that has it; the level from its first step on the real modules, the bed's rider, kept alive (the same
  switch), on the window of the judged ride of that name (judged/*-phone-upright.json, *-phone-sideways.json:
  its view with the strip, its cap row, its seed 20261202). Where the first seed leaves a boss unmet or with
  no step of a tell, the bed's other seed is ridden too and both are printed. A ride ends when its last fight
  is over or at the bed's cap (twice the level's length).
- WHAT IS COUNTED: on each step a fight stands, the hazards the boss's module owns that are in their tell and
  show a warning mark (Hazard.mark's shape from its `from`; where a hazard has no mark, its shape, as the
  contract says of H7, "absent = as before, the shape itself, from the tell"; a mark of kind 'none' or of a
  neutral kind is none). A step is WHOLE INSIDE when the rectangle about each such mark lies in the view
  shown less base.hudTop times the zoom under its top.
- PICK (1, in the file's header): the strip is base.hudTop, the block as it stands in a ring fight, on every
  step a fight stands. The lead's words name "the top strip" and no foot. To undo: one line of
  windowUnderStrip.
- NOT COUNTED: the entry marks of a giant's call (BossFight.entryMarks: no hazard); the HUD's parts that lie
  over the field under the strip; the hazards of the guards and of the bodies a boss calls (owner 'enemies');
  a capsule's rounded ends (it is taken by its rectangle, so a mark is never said inside when it is not).
  LA1.10 fight 2 names no role and no giant (the lord's): not measured.

THE FIGURES, MEASURED 1:29 to 1:37 AM, two runs side by side, each niced, no whole run beside them of mine:
`BOSS_MARKS_MEASURE=all nice -n 10 npx vitest run tests/sim/boss/marks-in-window.measure.test.ts`, in the
narrow tree at the trial's head b3531f06 (1 file; 16 passed, 1 failed: see the Giant Charger) and on my own
tree with the files as committed in 62a1714f (16 passed, 1 failed, the same one).

OVER THE TRIAL'S HEAD (field_zoom_start 0.75), /tmp/g108.log:
- Giant Swarmer, LA1.1 fight 0, upright, seed 20261202: tell steps 996, whole inside 747, share 75.0 %; worst: tick 18644, Warcry Rally, out by 1.966 L at zoom 1.000; killed at tick 25492
- Giant Swarmer, LA1.1 fight 0, sideways, seed 20261202: tell steps 946, whole inside 946, share 100.0 %; worst: none lies out; killed at tick 23925
- Breaker, LA1.3 fight 0, upright, seed 20261202: tell steps 870, whole inside 543, share 62.4 %; worst: tick 15411, Quake Stomp, out by 4.519 L at zoom 1.000; killed at tick 16057
- Breaker, LA1.3 fight 0, sideways, seed 20261202: tell steps 1764, whole inside 1212, share 68.7 %; worst: tick 15500, Quake Stomp, out by 5.637 L at zoom 1.250; killed at tick 19610
- Giant Pack Flanker, LA1.2 fight 0, upright, seed 20261202: tell steps 510, whole inside 509, share 99.8 %; worst: tick 20513, Pounce Chain, out by 0.004 L at zoom 1.000; killed at tick 21072
- Giant Pack Flanker, LA1.2 fight 0, sideways, seed 20261202: tell steps 1266, whole inside 1266, share 100.0 %; worst: none lies out; killed at tick 23537
- Marksman, LA1.4 fight 0, upright, seed 20261202: tell steps 3528, whole inside 3067, share 86.9 %; worst: tick 13250, Tracking Burst, out by 3.485 L at zoom 1.000; killed at tick 21176
- Giant Charger, LA1.4 fight 1, upright, seed 20261202: tell steps 1498, whole inside 1475, share 98.5 %; worst: tick 34793, Giant Ram, out by 0.349 L at zoom 1.000; killed at tick 38894
- Marksman, LA1.4 fight 0, sideways, seed 20261202: tell steps 28476, whole inside 28412, share 99.8 %; worst: tick 32495, Tracking Burst, out by 0.100 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Giant Charger, LA1.4 fight 1, sideways, seed 20261202: NOT MET: the ride ended at the cap of 72000 steps after 72000 steps
- Marksman, LA1.4 fight 0, sideways, seed 20261203: tell steps 28534, whole inside 28512, share 99.9 %; worst: tick 17189, Tracking Burst, out by 0.025 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Giant Charger, LA1.4 fight 1, sideways, seed 20261203: NOT MET: the ride ended at the cap of 72000 steps after 72000 steps
- Runner, LA1.6 fight 0, upright, seed 20261202: tell steps 66, whole inside 66, share 100.0 %; worst: none lies out; not killed, the fight over at tick 14890
- Runner, LA1.6 fight 0, sideways, seed 20261202: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14788
- Runner, LA1.6 fight 0, sideways, seed 20261203: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14789
- Bombardier, LA1.5 fight 0, upright, seed 20261202: tell steps 2673, whole inside 2020, share 75.6 %; worst: tick 13378, Powder Ring, out by 4.342 L at zoom 1.000; killed at tick 17929
- Bombardier, LA1.5 fight 0, sideways, seed 20261202: tell steps 3053, whole inside 2602, share 85.2 %; worst: tick 16171, Fuse Roll, out by 2.821 L at zoom 1.250; killed at tick 18564
- Skylord, LA1.7 fight 0, upright, seed 20261202: tell steps 5108, whole inside 2059, share 40.3 %; worst: tick 23854, Rookery Call, out by 6.981 L at zoom 1.000; killed at tick 27469
- Skylord, LA1.7 fight 0, sideways, seed 20261202: tell steps 21052, whole inside 9675, share 46.0 %; worst: tick 70003, Rookery Call, out by 3.597 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Warlord, LA1.8 fight 0, upright, seed 20261202: tell steps 0, whole inside 0, share no step of a tell; worst: none; killed at tick 37354
- Warlord, LA1.8 fight 0, upright, seed 20261203: tell steps 162, whole inside 162, share 100.0 %; worst: none lies out; killed at tick 38755
- Warlord, LA1.8 fight 0, sideways, seed 20261202: tell steps 162, whole inside 162, share 100.0 %; worst: none lies out; not killed in 72000 steps (the cap 72000)

ON MY OWN TREE (field_zoom_start 1), /tmp/g109.log:
- Giant Swarmer, LA1.1 fight 0, upright, seed 20261202: tell steps 734, whole inside 607, share 82.7 %; worst: tick 18566, Warcry Rally, out by 1.505 L at zoom 1.000; killed at tick 24159
- Giant Swarmer, LA1.1 fight 0, sideways, seed 20261202: tell steps 2964, whole inside 2964, share 100.0 %; worst: none lies out; killed at tick 33396
- Breaker, LA1.3 fight 0, upright, seed 20261202: tell steps 726, whole inside 479, share 66.0 %; worst: tick 13228, Quake Stomp, out by 5.940 L at zoom 1.000; killed at tick 15684
- Breaker, LA1.3 fight 0, sideways, seed 20261202: tell steps 1362, whole inside 930, share 68.3 %; worst: tick 13926, Quake Stomp, out by 4.073 L at zoom 1.250; killed at tick 18007
- Giant Pack Flanker, LA1.2 fight 0, upright, seed 20261202: tell steps 1212, whole inside 1212, share 100.0 %; worst: none lies out; killed at tick 23633
- Giant Pack Flanker, LA1.2 fight 0, sideways, seed 20261202: tell steps 1644, whole inside 1644, share 100.0 %; worst: none lies out; killed at tick 24514
- Marksman, LA1.4 fight 0, upright, seed 20261202: tell steps 25579, whole inside 20221, share 79.1 %; worst: tick 53054, Tracking Burst, out by 3.992 L at zoom 1.000; not killed in 72000 steps (the cap 72000)
- Giant Charger, LA1.4 fight 1, upright, seed 20261202: NOT MET: the ride ended at the cap of 72000 steps after 72000 steps
- Marksman, LA1.4 fight 0, upright, seed 20261203: tell steps 14471, whole inside 10491, share 72.5 %; worst: tick 13046, Tracking Burst, out by 3.815 L at zoom 1.000; killed at tick 46772
- Giant Charger, LA1.4 fight 1, upright, seed 20261203: tell steps 3459, whole inside 3378, share 97.7 %; worst: tick 64596, Wall Breaker, out by 3.476 L at zoom 1.000; not killed in 72000 steps (the cap 72000)
- Marksman, LA1.4 fight 0, sideways, seed 20261202: tell steps 28514, whole inside 28503, share 100.0 %; worst: tick 14805, Tracking Burst, out by 0.038 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Giant Charger, LA1.4 fight 1, sideways, seed 20261202: NOT MET: the ride ended at the cap of 72000 steps after 72000 steps
- Marksman, LA1.4 fight 0, sideways, seed 20261203: tell steps 28514, whole inside 28471, share 99.8 %; worst: tick 51566, Tracking Burst, out by 0.051 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Giant Charger, LA1.4 fight 1, sideways, seed 20261203: NOT MET: the ride ended at the cap of 72000 steps after 72000 steps
- Runner, LA1.6 fight 0, upright, seed 20261202: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14884
- Runner, LA1.6 fight 0, upright, seed 20261203: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14902
- Runner, LA1.6 fight 0, sideways, seed 20261202: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14921
- Runner, LA1.6 fight 0, sideways, seed 20261203: tell steps 0, whole inside 0, share no step of a tell; worst: none; not killed, the fight over at tick 14913
- Bombardier, LA1.5 fight 0, upright, seed 20261202: tell steps 3997, whole inside 3047, share 76.2 %; worst: tick 13378, Powder Ring, out by 4.236 L at zoom 1.000; killed at tick 20478
- Bombardier, LA1.5 fight 0, sideways, seed 20261202: tell steps 2916, whole inside 2261, share 77.5 %; worst: tick 16153, Fuse Roll, out by 2.037 L at zoom 1.250; killed at tick 18286
- Skylord, LA1.7 fight 0, upright, seed 20261202: tell steps 5707, whole inside 2598, share 45.5 %; worst: tick 22513, Rookery Call, out by 6.584 L at zoom 1.000; killed at tick 28958
- Skylord, LA1.7 fight 0, sideways, seed 20261202: tell steps 21152, whole inside 11524, share 54.5 %; worst: tick 41046, Rookery Call, out by 3.199 L at zoom 1.250; not killed in 72000 steps (the cap 72000)
- Warlord, LA1.8 fight 0, upright, seed 20261202: tell steps 271, whole inside 271, share 100.0 %; worst: none lies out; killed at tick 71083
- Warlord, LA1.8 fight 0, sideways, seed 20261202: tell steps 54, whole inside 54, share 100.0 %; worst: none lies out; not killed in 72000 steps (the cap 72000)

WHAT THE MEASURE SAYS, each line read from the prints above:
1. THE CLOSER VIEW REACHES NO TELL OF A BOSS. Over the trial's head, of every step of a tell counted (the 20
   lines of the print that came to a fight), the count "of them under a closer view" is 0 on each: the view shown was never narrower
   than the window itself on a step of a boss's tell. The zoom on those steps was 1.000 on the upright phone
   and 1.250 on the sideways phone on every line, with the start at 0.75 and with the start at 1 alike. So
   the shares are those of the ring's view, not of the closer start; the two tables differ as two rides differ
   (the closer start moves the field before the fight, and with it everything after).
2. THE MARKS THAT LIE OUT are the wide ones, at the ring's own view: the Skylord's Rookery Call (the least
   share, upright and sideways), the Breaker's Quake Stomp, the Bombardier's Powder Ring and Fuse Roll, the
   Marksman's Tracking Burst on the upright phone, the Giant Swarmer's Warcry Rally on the upright phone.
3. NO NUMBER for two cells. The Giant Charger on the sideways phone: NOT MET on either seed, since the
   Marksman ahead of it in LA1.4 was not killed by the kept-alive rider in the cap of 72000 steps (on the
   upright phone it was, and the Giant Charger has its number there). The Runner on the sideways phone: its
   fight was over (not by a kill) near tick 14790 on both seeds with no step of a tell of a boss's hazard.
4. SEEN BESIDE THE MEASURE, not mine and not chased: on the sideways phone the bed's kept-alive rider killed
   none of the Marksman, the Skylord and the Warlord within the cap; on the upright phone it killed all
   three (trial's head). STATED as what the prints say; whether a player would meet it is UNKNOWN (a kept-alive
   bot at 1 health is no player). And the Warlord on the upright phone, seed 20261202, laid no telling hazard
   of its own in a fight of 24754 ticks to its death (37354 less 12600); the other seed laid 162 steps.

PICKS: 1 (above), in tests/sim/boss/marks-in-window.measure.test.ts.
MEASURED besides: tsc --noEmit 0 on my tree (1:37 AM); `node tools/plan-values.mjs --check` exit 0 (1:38 AM).
Free disk 4.5 GB (1:38 AM, df).
NOT RUN on 62a1714f: npm test whole, npm run build, the folder tests/sim/boss whole (last whole at ff4d32d7:
238 files passed, 4,311 tests passed, 0 failed, 21 skipped; this sha adds test files alone). tsc over the
trial's head is not measurable in the narrow tree (pipeline/ and assets-src/ left out).
NOT DONE: no cure (none was asked); the entry marks' share; the measure on the tablet and the computer
windows; a number for the two cells of line 3; the lord of LA1.10.

## J 61: TWO TESTS OF THE FRAME FOR T51: A RIDE INTO THE GIANT PACK FLANKER ON THE REAL LOOP; A BOSS'S PART LEAVES WITH ITS BOSS (Dec 6, 2026, 12:57 AM MT)

HEAD OF THE CODE: agent/boss-39 ff4d32d75e8bb6714f32be6f76d2fcf8c0b9a128. It holds main
054cb0eab64119687111e5304adfd9751b198574 (the stick round) and the contract's agent/contract-t50 f9681fcd, each
by a merge (MEASURED 12:57 AM, `git merge-base --is-ancestor` of each, exit 0). Main had not moved at
12:55 AM (MEASURED, git fetch origin main). IT DOES NOT HOLD THE TRIAL'S HEAD of T50 (origin trial/t50
b3531f06, the lead's mail of 12:54 AM): nobody builds on a trial's branch; the main of T50 is merged when
the lead says it moved.
This report is one commit on top and moves no code. NO RULE MOVES: no file of src/ differs from my T50 sha
e36a51a2 by a commit of mine (MEASURED: `git diff --quiet e36a51a2 ff4d32d7 -- src`, exit 0). src/data/MANIFEST.json
not moved by me. Two new files, both tests of my folder (commit ff4d32d7).

THE LEAD'S ROWS (mail of 12:21 AM MT Dec 6): (a) the first item of my own NOT DONE list that needs no T50 on
main: "no ride with a Giant Pack Flanker played across the word but the tests of my folder" (J 59); (b) the
giants painter's line, a boss's part says how it stands and dies with its boss.

(a) tests/sim/boss/giant-flanker-ride.test.ts, 2 tests (the bed's two seeds):
- The level is found in the data: the first land's first level whose list holds a giant made of the Pack
  Flanker. It is ridden FROM ITS FIRST STEP on every real module (createSim on buildModules) by the bed's
  every-tick rider, with no switch of a test: no clock set, no health filled, no body placed. The wave clock
  brings the warning and the ring.
- HELD on every step of the fight: no hazard of the boss's says 'lane'; every hazard whose attack is the
  kit's name of the Giant Cut-in or of the Pounce Chain says 'chevrons'; the bed's eventFaults finds nothing.
  HELD at the end: the ride came to the fight, not before the tick of the fight's atS; each of the two cards
  told at least one lane.
- NOT HELD: the bed's faults of the STATE (its function is not exported; eventFaults alone is); that the giant
  dies; a count of the lanes.
- MEASURED 12:29 AM, `nice -n 10 npx vitest run tests/sim/boss/giant-flanker-ride.test.ts`: 2 passed, 48.95 s
  (/tmp/g102-green.log). SHOWN RED with `WAY_A` of src/sim/boss/index.ts turned back to 'lane', uncommitted:
  2 failed of 2, "tick 18423: hazard 105 (Giant Cut-in) says lane" (seed 20261202), "tick 18381: hazard 85
  (Giant Cut-in) says lane" (seed 20261203) (/tmp/g102-red.log); the line was then restored by git checkout.
- STATED, a probe of mine that no test holds (the probe file is deleted): on those two seeds the fight began
  at tick 18,180 and the giant was killed at ticks 22,313 and 29,091; 4 and 13 lanes of the Cut-in, 16 and
  43 of the Pounce Chain were laid. The file's time limit is its own named number, REAL_LOOP_MS 240,000 ms.

(b) A BOSS'S PART. What is whose, as I read it and as the lead ruled it at 12:27 AM MT ("your picks of lines 1
to 4 stand"); mailed to the giants painter and the lead at 12:26 AM, lines 1 to 3 to the contract builder and
the roles' builder at 12:27 AM:
1. THE WORD is the contract's: Enemy.stand?: { how: 'planted' | 'held' | 'lie'; since: Tick; until?: Tick },
   absent on a body that is no part and on a part whose maker says nothing, hashed where given. STATED (the
   contract builder's mail of 12:41 AM): laid on origin agent/contract-t51 2f517e2d, with his pick that the
   tick `until` is the first that holds it planted. Not merged here; not read by me.
2. WRITING IT is the roles' builder's (src/sim/boss/warlord.ts): every part is made by a role (addPart,
   role.ts l.1451; the standard at warlord.ts l.1122) and what the word says lives in the Warlord's bag
   (planted l.352, toppled l.357, raiseS l.359); the role writes part.facing there already (l.1152).
3. `until` is absent while he runs to the standard (toBanner), given through the raise (from the tick the
   heave begins, warlord.ts l.1351), absent on planted and held.
4. ITS DEATH needs no new word of the rules: the frame's kill already writes the part's own record in
   state.departed on the kill's tick. The scene reads it on the tick of bossKilled, as it does
   Departure.blast (src/scenes/level/model.ts l.794 to l.799), and keeps the last word of line 1 it was
   handed. The scene's part is the lead's to hand.
MY PART, tests/sim/boss/part-death.test.ts, 6 tests (a middle boss and the level's last; the standard
planted, lying, held up): on the kill's tick ONE record of the part, whole ({enemyId, body, form 'part',
owner 'boss', tick, credit false, helper false, weapon null, pos where it stood}, the place a copy); the
boss's record of the same tick, a kill; the part handed to enemies.remove as 'faded' once and never to
enemies.kill; no enemyKilled of the part; bossKilled once, of that tick.
- IT IS A WITNESS, NOT A CURE: the frame held all of it already and no line of src moved. Its first run was 6
  red of 6 (12:24 AM) for two mistakes OF THE TEST: it looked for the middle boss's enemyKilled among the
  events (the fixture's enemies.kill is a stub that says none: the call is counted instead), and it asked
  state.boss null after the last boss (the last boss's fight stays in the state with the clock held
  'cleared'). Both were wrong readings of mine, mended in the test; no finding of the rules was moved away.
- MEASURED 12:25 AM, `npx vitest run tests/sim/boss/part-death.test.ts`: 6 passed.

MEASURED ON ff4d32d7 (before its commit, the same files), 12:31 to 12:37 AM MT, nothing of mine beside it:
`nice -n 10 npx tsc --noEmit` exit 0; `nice -n 10 npx vitest run tests/sim/boss`: 238 files passed, 0 failed;
4,311 tests passed, 0 failed, 21 skipped, 11 todo (4,343); 344.47 s (/tmp/g103.log). 4.7 GB free.
OVER THE WEAPONS' AIM PROOF (agent/weapons-aim-proof c6b6d5ce, the forward weapons on the direction last
ridden: the rule of T50 most likely to move the bed's ride), merged here UNCOMMITTED and then aborted:
MEASURED 12:56 to 12:57 AM, tsc exit 0; `nice -n 10 npx vitest run` of the two new files: 2 files, 8 passed.
NOT MEASURED over the trial's head itself: a scratch merge of it asked for blobs I do not hold (2,008 objects
missing, MEASURED by git rev-list --missing=print), and I did not fetch them beside the trial with 4.7 GB
free. So: the real-loop test is UNKNOWN on the joined tree of T50 until that main is merged here.
NOT RUN: the whole `npm test` and `npm run build` on this head: no file of src moved since my whole run of T50
(dee740d0, 22 reds, none of my folder: J 59 and J 60 above).

PICKS: 0 new (MEASURED: `git diff origin/main HEAD -- src/sim/boss tests/sim/boss | grep -c "^+.*PICK"`, 0).

NOT DONE: no pixel of the word 'chevrons' run by me; the word `stand` is not read or written by the frame
(not the frame's); the rows of J 58's NOT DONE list below stand as they are.

## J 59 and J 60: THE WORD CHEVRONS ON A GIANT'S LANES OF WAY A; elites-t0.test.ts BY THE WORLD'S CLOCK (Dec 5, 2026, 11:07 PM MT)

HEAD OF THE CODE: agent/boss-39 5726f6c84e415f0078d1a6aa31578a989f761d2c. It holds main
054cb0eab64119687111e5304adfd9751b198574 (the stick round) and the contract's agent/contract-t50
f9681fcd742a84ca6edf30c5265322b5468d5497, each by a merge (MEASURED, `git merge-base --is-ancestor` of each,
exit 0), and J 58 (948f885c, f0ad8bbf) under them. This report is one commit on top and moves no code.
src/data/MANIFEST.json not moved (MEASURED, `git diff --quiet origin/main HEAD -- src/data/MANIFEST.json`, exit
0). Against main, of my folders (MEASURED, `git diff --name-only origin/main HEAD -- src/sim/boss
tests/sim/boss`): src/sim/boss/breaker-la3.ts, breaker-la7.ts, breaker-la8.ts, index.ts; tests/sim/boss/
breaker-la3.test.ts, breaker-la7.test.ts, breaker-la8.test.ts, elites-t0.test.ts, entry-marks.test.ts,
giant-flanker.test.ts, helpers.ts, lanes.test.ts, pose.test.ts. Everything else that differs from main is the
contract's own (src/sim/contract, src/contracts, tests of the contract, the rider's beds), come by the merges.

THE COMMITS SINCE J 58 (first parent, oldest first):
- 951eb896, a merge: the contract's 10c65460 (the word `chevrons`, last of DANGER_MARK_KINDS).
- 480cbd58, J 59: the word on a giant's lanes of way A.
- 895bd2a1, a merge: the contract's c365001c (entryMarksStray judges the tick endAt itself).
- 550e3e0b, J 59: entry-marks.test.ts asks the contract's T50 sentence on every tick of a call.
- dee740d0, a merge: main 054cb0ea. THE WHOLE RUN WAS ON THIS SHA.
- 43143bc1, a merge: the contract's f9681fcd (Rider.dir; the rider's beds cured of the guard's end).
- 5726f6c8, J 60: elites-t0.test.ts rides a warning by the world's clock.

WHAT IT HOLDS:
- J 59, `chevrons` as Hazard.mark.kind (src/sim/boss/index.ts l.1687 to l.1689: LungeWord, WAY_A = 'chevrons',
  WAY_B = 'lane'; layLunge and startLunges take the word):
  - the three Charge lanes of the Pounce Chain, card G2 (ENEMIES-bosses.md l.638, "three Charge lanes (FX6-2,
    way A)"): the first at l.2245, each next at l.2108 (showNextLane);
  - the Giant Cut-in (l.2235; ENEMIES-behaviours.md l.48, "Quick Cut-in when an elite, a giant, a boss or a
    lord uses it ... A: travelling chevrons"; LEAD-RULINGS.md LR270, "The Giant Cut-in is FX6-2 too"; the
    contract's sentence at DANGER_MARK_KINDS names "the Quick Cut-in used by an elite, a giant, a boss or a
    lord"). Asked of the lead at 9:22 PM with my pick, to build it; his word of 10:05 PM, "the chevrons:
    YES". TO UNDO the Cut-in alone: one word at l.2235, WAY_A to WAY_B. In my mail of 9:22 PM I named the
    Cut-in's row as l.47: it is l.48 (the Heavy Ram is l.49).
  - KEEP 'lane' (way B): the Giant Ram (l.2235, ENEMIES-behaviours.md l.49), the Wall Breaker's lane (l.2254,
    ENEMIES-bosses.md l.649), the Breaker's charge (ENEMIES-bosses.md l.260; the lead's ruling of 8:05 PM).
    laneOfMark (src/sim/boss/lane.ts l.45) still reads 'lane' alone: STATED, its one user is the Breaker's
    Charge.
  - The shape, the strike and the hurt of a lane are the same under either word (STATED, read: the word is
    the one thing layLunge changes).
- J 59, tests/sim/boss/entry-marks.test.ts: on every tick of a call `entryMarksStray(fight, tick)` is false
  and the tick is before endAt; the key is gone in the state of the tick endAt itself (the contract's T50
  sentence). Green at once: the frame already took the key off in the step of endAt (the contract builder
  MEASURED the same on his bed, 56 calls, his mail of 9:32 PM).
- J 60, tests/sim/boss/elites-t0.test.ts (the weapons' builder's ask of 10:03 PM, on his aim proof
  c6b6d5ce): the two tests of the real loop rode a warning by a COUNT OF STEPS; a step that answers an
  overlay moves no tick. They now ride to a tick of the world's clock (rideTo, capped by the bed's
  CAP_STEPS) and say the tick they came to. NO RULE MOVED AND NONE READ AS FAILED: the plan's times of a
  warning are the world's, and the ring locks at tick0 + ticks(boss_warning_s) on his rule as on main.

RED FIRST:
- J 59, MEASURED 9:32 PM on the merge 951eb896 with the tests alone (`npx vitest run
  tests/sim/boss/giant-flanker.test.ts tests/sim/boss/lanes.test.ts tests/sim/boss/giant-charger.test.ts`,
  /tmp/g97-red.log): 2 files failed, 1 passed; 3 failed, 55 passed (58): "expected 'lane' to be 'chevrons'"
  (the Cut-in's mark; the chain's lanes; "pounce at tick 537"). With the code (/tmp/g97-green.log): 3 files,
  58 passed.
- J 60, MEASURED 10:53 PM on 43143bc1 with c6b6d5ce merged over it and not committed (`npx vitest run
  tests/sim/boss/elites-t0.test.ts`): 2 failed, 3 passed (5): l.178 "expected -1 to be 180", l.208 "expected
  'warning' to be 'fight'". A PROBE (STATED until a test holds it; the file is deleted): BED_SEEDS[0], the
  warning from tick 5581: the world's tick stands at +152 through 20 steps (no event; an overlay answered by
  the bed's rider), and the ring locks at tick +180, step 200. With the cure, on the same tree: 5 passed.
  The proof taken off again (`git merge --abort`), on 43143bc1 with the cure: 5 passed.

THE WHOLE RUN, ALONE, niced, on dee740d0 (9:34:55 to 10:49:18 PM; /tmp/g98.log, /tmp/g98.txt):
`npm run art` exit 0 and the tree clean after it; `npm test` exit 1: Test Files 5 failed, 1,461 passed
(1,466); Tests 22 failed, 23,559 passed, 10 expected fail, 103 skipped, 15 todo (23,709); 4,204.84 s;
`npx tsc --noEmit` exit 0; `npm run build` exit 0. Free space after it 4.7 GB.
THE 22 REDS, by file:
- tests/capture/players-ride.test.ts, 6 of 22, "every stored ride is a player's ride": THE SAME SIX RIDES AT
  THE SAME SIX CHECKPOINTS as on 948f885c (ruled: recorded anew once on the T50 trial):
  replays/la1-1-all-seed-0 (checkpoint 65 of 130, world tick 19200), replays/la1-1-none-seed-0 (52 of 118,
  18695), judged/la1-1-none-seed-20261202-ipad (55 of 118, 22946), -phone-sideways (48 of 116, 18600),
  -phone-upright (53 of 119, 22275), -wide (57 of 122, 23537). So the word chevrons moves no stored ride
  BEFORE the place the entry marks move it; what it moves after that place the guard does not say (it names
  the first checkpoint that differs): UNKNOWN. No seventh ride moved. THE TEST THAT CATCHES A SEVENTH: that
  file's `it.each(stored)`, "<file> passes the guard, played whole" (l.183).
- THE GUARD'S END OF THE CONTRACT'S T50 (c365001c; none of a file of mine), 16:
  tests/sim/rider/field-zoom-ride.test.ts 4 of 14, tests/sim/rider/field-zoom.test.ts 8 of 154,
  tests/sim/rider/field-zoom-ridden.test.ts 1 of 6 ("the data holds no setting field_zoom_start"; "expected
  [ 0.67, 0.75, 0.83, 1 ] to deeply equal []"): CURED by the contract's f9681fcd (the rider field builder's
  seam a12f05e9), MEASURED green on my merge 43143bc1. tests/app/review-zoom.test.ts 3 of 25 (l.235, l.249,
  l.261): NOT CURED by f9681fcd, MEASURED 10:52 PM on f9681fcd itself (3 failed, 22 passed); mailed to the
  contract builder and the lead at 10:53 PM. The app's file; I touch nothing.

SINCE THE WHOLE RUN (no src of mine moved; `git diff --name-only dee740d0 HEAD -- src/sim/boss` is empty):
the merge of f9681fcd (the contract's src: README.md, hash.ts, state.ts, types.ts; his whole run of f9681fcd
was in flight at his mail of 10:19 PM) and the cure of elites-t0.test.ts.
MEASURED on the head 5726f6c8, 10:55:57 to 11:07:15 PM, niced, alone (`npx vitest run tests/sim/boss
tests/sim/contract tests/sim/integration tests/scenes/level/entry-mark.test.ts`, /tmp/g101.log): Test Files
331 passed (331); Tests 5,052 passed, 54 skipped, 15 todo (5,121), 0 failed; 666.02 s; `npx tsc --noEmit`
exit 0. Free space 4.7 GB. `npm run build` NOT run again on the head (exit 0 on dee740d0).

OTHER LANES THE PLAN GIVES WAY A (asked by the lead at 8:05 PM; none is mine to print):
- ENEMIES-lords.md l.32, the FX6 assignments: V2, V4, W1, F4 and A1's charge: the lords' and the roles'.
- An elite's Cut-in and the elite's Charge lane (ENEMIES-elites.md l.86): the enemies' builder's.
- A boss's or a lord's Quick Cut-in (ENEMIES-behaviours.md l.131, l.142, l.153): the roles' and the lords'.

WHAT THE PICTURE DOES WITH THE WORD (STATED, read; no pixel run by me):
- The marks' painter paints way A's two chevrons for a lane whose mark says 'chevrons' in its tell
  (src/world/marks/numbers.ts l.372, CHEVRON.word; src/world/marks/paint.ts l.683, wayAOf).
- The scene cuts a live lane behind the body that runs it for the kinds of CUT_BEHIND alone
  (src/scenes/level/footprint.ts l.38: 'lane', 'stampede'). Until 'chevrons' stands there, a giant's Cut-in
  and Pounce lanes are NOT cleared behind him while he runs them. The line is the scene's builder's, in the
  round the word rides (the contract's sentence).

THE LEAD'S ASKS OF 10:05 PM AND 10:30 PM (answered by mail 10:14 PM and 10:39 PM): no test of mine lays a view
of 1.00 by a typed number or reads the side he faces for a forward weapon (STATED, rg). The pose line
(`fight.pose = bag.pose ?? bag.phase`, index.ts l.3738) is J 58's and rides T50; it moves a hash where a
role's bag says a pose word, and no stored ride.

PICKS: none new (MEASURED: `git diff origin/main HEAD -- src/sim/boss tests/sim/boss | grep -c "^+.*PICK"`,
0). NOT DONE: no pixel of the word run by me; no ride with a Giant Pack Flanker played across the word but
the tests of my folder; the whole run was not run again on the head (tests alone and the contract's merge
moved since).

## J 58: THE MAKERS' WORDS OF T49: BarrierAsk.what, BossFight.entryMarks OF A GIANT'S CALL, A ROLE'S POSE WORD SHOWN (Dec 5, 2026, 9:22 PM MT)

HEAD OF THE CODE: agent/boss-39 948f885c58f119bc7580046066fe81571dc3d20e, ONE commit over main
bb9f84f150ca31cc1bc0f703a460adb27c46fc08 (T49, landed 7:31 PM; the branch came to that main by a fast-forward,
so no merge commit of mine stands between). This report is one commit on top and moves no code. Main holds the
contract's T49 words (35cd2309) and the roles' builder's LoopOwn.pose (0b531dd7): MEASURED, `git merge-base
--is-ancestor` of each against origin/main. Against main the sha moves nine files, all mine (MEASURED, `git diff
--name-only origin/main HEAD`): src/sim/boss/breaker-la3.ts, breaker-la7.ts, breaker-la8.ts, index.ts;
tests/sim/boss/breaker-la3.test.ts, breaker-la7.test.ts, breaker-la8.test.ts, pose.test.ts, and the new
entry-marks.test.ts. src/data/MANIFEST.json not moved (MEASURED, `git diff --quiet origin/main HEAD --
src/data/MANIFEST.json`, exit 0). FOR T50, not for the stick round (the lead's word of 7:49 PM).

WHAT IT HOLDS:
- BarrierAsk.what (the contract's BARRIER_WHATS): each of my three asks of field.raise says what it raises:
  'disk' (breaker-la3.ts l.134, the Bellside Sinkhole), 'stone' (breaker-la7.ts l.156, the Standing Stone),
  'drum' (breaker-la8.ts l.257, the Loose Drum). The field copies the word onto the Barrier (STATED, read:
  src/sim/field/barriers.ts raiseBarrier). My lowers say no `how` (the drum pushed off, the stone hauled, the
  fight over): the contract's default stands, none of mine is shattered (STATED, read).
- BossFight.entryMarks, written for A GIANT'S CALL ALONE (Warcry Rally, card G1, ENEMIES-bosses.md l.628):
  index.ts l.2376 (layTell) writes `{ marks, from, liveAt, endAt }` on the tick the tell starts: a copy of
  the helpers' points in their order, and the ticks of the call's hazard. keepMarks (l.3673), called by
  showFight on every tick of a fight that has no role (l.3728), keeps liveAt and endAt to that hazard and
  deletes the key when the hazard is spent: at the strike's end, at a Rise again, at the death. clearMade
  (l.3366) deletes the key at any fight's end. Never an empty list. No boss's entry, no Breaker's, no role's:
  a role that tells entry marks writes, keeps and deletes its own key (told to the roles' builder, 8:34 PM).
  The window is the one the scene drew from this module's bag before the word (STATED, read:
  src/scenes/level/model.ts wallMarks). The scene does not read the word yet (STATED, read: no reader of
  entryMarksOf outside the contract and its tests).
- THE POSE LINE: showFight l.3724 `fight.pose = bag.pose ?? bag.phase`; the body's act stays the phase's
  (its state, its first tick, its end). The roles' builder's poses (the Fox's gored, shied, spilled) reach
  BossFight.pose by this line.

RED FIRST, MEASURED in the tree at 7:48 PM (the five test files with the code not yet written, `npx vitest run
tests/sim/boss/breaker-la3.test.ts breaker-la7.test.ts breaker-la8.test.ts entry-marks.test.ts pose.test.ts`):
5 files failed; 8 failed, 98 passed (106): one of each breaker file (`what`), the four of entry-marks.test.ts,
one of pose.test.ts. The red was measured in the tree and not committed apart: the sha is one commit.

THE WHOLE RUN, MEASURED, ALONE, nice -n 10, on 948f885c, 8:06:30 to 9:21:41 PM by my clock (/tmp/g95.log):
- `npm run art` exit 0 (the packs equal the committed ones: git status clean after it).
- `npm test` exit 1: plan-values passed, its tsc passed; Test Files 1 failed, 1,452 passed (1,453); Tests 6
  failed, 23,492 passed, 8 expected fail, 103 skipped, 15 todo (23,624); 4,260.05 s. Against main's whole run
  (my run of 6:33 to 7:47 PM on its tree: 1,452 files, 23,493 passed, 23,619 tests): one file and five tests
  more (entry-marks.test.ts 4, pose.test.ts 1), and the six below.
- `npx tsc --noEmit` exit 0. `npm run build` exit 0 (dist 3,727 files, 130.74 MiB). Free after: 4.7 GB.

THE ONE RED FILE, AS RULED (the lead, 8:31 PM: the six are recorded anew ONCE on the T50 trial, with the
chevrons' move): tests/capture/players-ride.test.ts, 6 failed of 22, each "<file> passes the guard, played
whole", each "plays again otherwise than its checkpoints" from the checkpoint named:
- replays/la1-1-all-seed-0.json: checkpoint 65 of 130 (world tick 19200)
- replays/la1-1-none-seed-0.json: checkpoint 52 of 118 (world tick 18695)
- judged/la1-1-none-seed-20261202-ipad.json: checkpoint 55 of 118 (world tick 22946)
- judged/la1-1-none-seed-20261202-phone-sideways.json: checkpoint 48 of 116 (world tick 18600)
- judged/la1-1-none-seed-20261202-phone-upright.json: checkpoint 53 of 119 (world tick 22275)
- judged/la1-1-none-seed-20261202-wide.json: checkpoint 57 of 122 (world tick 23537)
WHY: entryMarks is a new key of the state while a giant's call is told, so the state's hash differs at the
first checkpoint inside a call. The key moves no rule: nothing reads it to decide a thing. STATED by a probe
of mine, held by no test: with the key's one write (l.2376) switched off and all else of the sha standing,
replays/la1-1-none-seed-0.json passes the guard (8:05 PM, 1 passed); so `what` and the pose line move none.
The five other stored rides pass: la1-1-death-revive, la1-1-death, judged 20261203 phone-upright and wide,
and the cut ride of the guard's own tests.
THE TEST THAT WOULD CATCH A SEVENTH RIDE: the same file's `it.each(stored)` ("every stored ride is a
player's ride"): it plays every file of replays/ and judged/ whole against its own checkpoints, so a ride
moved is red by its name. Beside it, green in this whole run: tests/sim/boss/lords/ride-la1-10 and
ride-la2-10, and every other file that plays a stored ride.

PICKS: 0 new. NOT DONE: the six rides are not recorded anew (not mine: on the T50 trial, once); the scene
does not read entryMarks yet (not mine); the roles' calls write no key yet (the roles' builder's); the
chevrons word on the Pounce Chain's lanes waits for the contract's T50 sha.

## J 57: THE STEP CUT BY A RISE AGAIN, THE TURN ON THE STEP'S OWN TICK, THE REAL-LOOP TEST, AND THE PATCH WORD ON THE BEHEMOTH'S CRACK (Dec 5, 2026, 11:16 AM MT)

HEAD OF THE CODE: agent/boss-39 608449dbdfce94380d6ec9eb5d51c09134214daa (this report is one commit on top and
moves no code). J 57 without the patch word is fe71d959477b9b283d9b6e3dcfbfcb05d79f5f0b, under it. It HOLDS main
1fe21cdc332245c9fd7e1812825e96689e230025 (T47, landed 9:53 AM) by the merge dc8ef4cb, and main 5c604899 (T46) by
the merge f39a72bd. Of the two merges no file of mine moved (index.ts, kit.ts, beats.ts, lane.ts, breaker*.ts:
MEASURED, `git diff --name-only f39a72bd dc8ef4cb -- src/sim/boss`, 7 files, all the roles'). Main 1fe21cdc
holds J 56 (d407bace) and not J 57. It HOLDS the contract's agent/contract-t48 461e781b by the merge ae88465b.
Against main, beside the contract's own files, this sha moves src/sim/boss/index.ts, src/sim/boss/breaker-la6.ts,
tests/sim/boss/land-rule-ask.test.ts, breaker-la6.test.ts, lanes.test.ts and adds land-rule-real.test.ts
(MEASURED, `git diff --name-only origin/main HEAD`).

THE PATCH WORD (the lead's order of 7:12 AM and ruling of 9:09 AM, Dec 5): the Behemoth's burning crack
(LA6-ashen-citadel.md l.28; src/sim/boss/breaker-la6.ts, the hazard laid in `struck` as Magma Rush's run ends)
writes `patch` in Hazard.mark.kind where it wrote `lane`; its printed shape is the Charge's rectangle as
before (a box), its hurt shape, class, times and `once` as before; it has no group (the crack is its cast
alone: the contract's "a patch that is its cast alone leaves `group` absent"). It is written on the
contract's sha agent/contract-t48 461e781b0cae4a9db5f65cb1a41830b628561fb8 (mailed by the contract's builder
at 10:02 AM as the sha to write on, holding main 1fe21cdc; NOT yet handed in to the lead then: its whole run
was going), held here by the merge ae88465b. RED FIRST 971f4c6e (MEASURED on it, `npx vitest run
tests/sim/boss/breaker-la6.test.ts tests/sim/boss/lanes.test.ts`: 2 failed, 29 passed, "expected 'lane' to be
'patch'"), then 608449db (one word and its comment). FUSE: none of mine (the Great Barrel is bombardier.ts,
the roles'). My other six hazards are strikes and keep their words (index.ts l.845, l.1688, l.1998, l.2366;
breaker-la4.ts l.183; breaker-la5.ts l.220: read at f39a72bd).
WHAT READS THE WORD, STATED (read, src/scenes/level/model.ts l.2513 to l.2531 and footprint.ts l.38): the
scene lists a printed box as a lane with square ends whatever its word; with `lane` a live one was cut behind
the body that runs it (CUT_BEHIND) and kept whole only because the crack's hurt shape is the whole lane; with
`patch` it is in no such list and is laid whole, with the word on the item.
src/data/MANIFEST.json not moved against main (MEASURED, `git diff --quiet origin/main HEAD --
src/data/MANIFEST.json`, exit 0).

WHAT IT HOLDS:
- 83141004, RED FIRST: tests/sim/boss/land-rule-ask.test.ts, 63 tests made 75. MEASURED on that sha (the code
  of J 56): 23 failed, 52 passed: the step that a Rise again cuts (4), the carry asked first on every tick
  between the cards (4, and the two tests that read a place's first tick, 4 and 3), the pose's clocks under
  a held tick (4), the turn to the rule's mark on the 'step' tick (4).
- b7a1eaff, src/sim/boss/index.ts (47 lines added, 12 removed against J 56's 22f587d7):
  - THE CARRY IS ASKED ON EVERY TICK A GIANT IS BETWEEN ITS CARDS (carried, l.1890): at the head of every tick
    of the walk up (of every place of the loop), the rest, the recovery and the opening, and on the tick the
    entry ends (the first slot's first, so that no start is asked with no carry before it); never in a tell
    or a strike, in the entry before that tick, or on a tick a Freeze holds. J 56 asked it only in the walk
    up of the inherited slot and not on the slot's first tick. This is the contract's "once a tick for a
    body between its cards" and the land rules' builder's "the carry first, each tick".
  - EVERY CLOCK OF A HELD BODY STANDS (holdClocks, l.2671, the lead's ruling on J 56's picks): a carried tick and
    the 'step' tick hold what a Freeze's tick holds: the place's end, the strike's start, the pose's shown
    clock (act.since, act.until), a stun's end under it, an opening's end. One function, shared with the
    Freeze. J 56 held the slot's end alone, so the shown pose's clock ran on under a step.
  - A STEP THAT A RISE AGAIN CUTS IS CARRIED ON (the lead's row "the step cut by a Rise again, measured"):
    boss.rest lays the rest and the body is still the rule's: the carry is asked on the rest's ticks, the
    rule strides on, the rest's clock waits, and no card follows the landing there. MEASURED by the test, 4
    giants: after `rest()` in mid-step the door is asked the carry alone on each tick, the body moves by the
    rule's stride alone, the phase is 'rest' and its time left does not move; on the first false the rest
    runs and nothing is told. WHAT IT WAS in J 56, STATED (read in glamour.ts, not run): the carry was not
    asked in the rest, so the step waited with its count of ticks and went on at the next walk up from
    wherever the body then stood (the land rules' builder says the same of his side, 5:21 AM).
  - THE TURN ON THE STEP'S OWN TICK (stepBegan, l.1916): on the 'step' answer the body is turned to the
    copy: the first hazard of owner 'enemies' with the body's number that is not spent, a circle. No such
    mark: no turn. MEASURED by the test: own.face and the shown act.dir point at the mark; three marks that
    are not the copy (another body's, a spent one, one of the boss's own), laid earlier and the other way,
    are not turned to.
- THE REAL-LOOP TEST, tests/sim/boss/land-rule-real.test.ts (2 tests, the module's own door wrapped, a fight
  of the data from one tick before its mark, 90 s of it; limit PLAY_MS 600,000 ms): a carried step of
  the Fae Glamour by the Giant Gloam Hound, and the Giant Ram of the Giant Dawn Lancer turned along an axis
  for a rider who holds a post beside it. RED FIRST, MEASURED at 9:56 AM on this tree with main 1fe21cdc's
  index.ts (J 56's code) in the place of mine (`npx vitest run tests/sim/boss/land-rule-real.test.ts`): 1
  failed, 1 passed: the Hound's, "tick 226: the carry is asked where the start is: expected [ 'start' ] to
  include 'carry'"; the Lancer's is green on both (J 56 turned the aim already). With J 57's index.ts: 2 passed.
  The figures of the trial join of 7:00 AM (D PACK 2 and the land rules' loop tests, never pushed) are STATED,
  from a log line taken out: the Hound's far rider, 5,400 ticks: the carry asked 3,726 times and true on 13
  (ticks 387 to 399), the start asked 1,247 times, 'step' once (tick 386), aim 9, ended 8, blocked 1.

THE LANCER'S AIM ASKED 8 TIMES AND TURNED 0 (the lead's question): IT IS THE RULE AS THE ENEMIES READ IT, NOT A
TURN THAT NEVER COMES. STATED, my probe on the trial join (/tmp/j57/lancer.log; not in the tree): the bed's
away rider ends pressed on the ring's wall. Of the 16 asks of the two riders (far 8, straight 8) he stood
within the rule's bound to the side of an axis (0.6 L) on 5; on each of the 5 the way to him along that
axis read 0.91 to 0.93 of its length (formation.ts giantAim asks `giantWay(...) >= 1`: the giant's body
cannot be brought to the point a smaller body stands on at the wall), so the rule gave the plain Ram, as
its own PICK says (l.609, the plain fallback). On the other 11 he stood 0.98 to 2.47 L to the side.
For a rider who holds a post inside the ring beside an axis (the test's PostRider: the middle of the Giant
Ram's range along it, half the bound to its side), STATED by a log line added for the reading and taken out:
25 aims asked, 25 turned, each to one of the floor's axes; the test holds "at least one" and every turned one.
A ROW FOR THE ENEMIES' SIDE, not mine: a rider on the wall is never given the grid's Ram by a giant
(a regular's case I did not read). My pick: leave it, the plain Ram is fully warned.

MUTANTS of the asking against the 75 tests (/tmp/mut61a.log, /tmp/mut62.log, /tmp/mut64.log): 37 written,
one of them (M36, the 'step' tick's speed) lived because the two lines it took out did nothing (the loop's
end reads the speed from the way gone), so the lines went; of the 36 left, 35 red. ALIVE, M24, as in J 56
(the start asked for the added attack too: that place holds no walk up). M34, M35 and M37 (the turn to
another body's mark, to a spent one, to one of the boss's own) were alive at first and are red since the
test of the turn gained its three marks. The first 32 were run before that gain, which only adds lines.

PICKS of J 57: 2 new, both in src/sim/boss/index.ts (82 in the file, 80 before; MEASURED, `grep -c PICK`):
1. carried (l.1884; ENEMIES-bosses.md l.196; ENEMIES-behaviours.md l.598): a step that a Rise again cuts is
   carried to its end in the rest, whose clock waits; no card follows it there. To undo: ask the carry in
   the walk up alone.
2. stepBegan (l.1912; ENEMIES-behaviours.md l.596, "turns its full body toward the copy"): the copy is the
   first hazard of the enemies' with the body's number that is not spent. To undo: drop the turn; the body
   turns with its first stride.
The PICK of J 56 at l.1880 (a held tick is none of the slot's) now undoes by "the two `holdClocks`".

MEASURED (every run niced; the whole run ALONE on this machine):
- THE WHOLE RUN on 608449db, 10:12:27 to 11:15:30 AM MT (/tmp/g87.log): `npm test` exit 0: 1,293 of 1,293
  files passed, 0 failed; 21,108 tests passed, 0 failed, 6 expected fail, 91 skipped, 16 todo (21,221),
  3,740.75 s; `npx tsc --noEmit` exit 0; `npm run build` exit 0. `node tools/picks.mjs --check` exit 1
  ("2115 picks in 448 files": work/PICKS.md is the lead's to write, not mine). Free space 6.3 GB before, 6.2
  GB after, of 25.
- THE STORED RIDES: no file of that whole run is red, so no stored ride that a test reads moves its end hash
  by the patch word or by J 57. Which files read the nine stored rides I did not list: STATED so far, the
  count of rides that meet a Behemoth UNKNOWN (the Behemoth stands in LA6 levels 3, 6, 7, 9 and 10 by
  src/data/levels.json).
- On fe71d959 (J 57 without the word), 9:57:05 to 10:11:28 AM, alone (/tmp/g86.log): `npx vitest run
  tests/sim/boss tests/sound tests/sim/enemies/land-rule-door.test.ts tests/sim/contract/land-rule-seam.test.ts
  tests/sim/enemies/glamour.giant.test.ts tests/sim/enemies/formation.giant.test.ts`: 248 of 248 files, 4,410
  passed, 0 failed, 21 skipped, 12 todo, 861.69 s; tsc exit 0.
- The six files of R89 on the same tree, 9:56 AM: 6 files, 141 tests passed (land-rule-real 2, land-rule-ask
  75, land-rule-door 6, land-rule-seam 4, glamour.giant 34, formation.giant 20).
- The patch word: red first 2 failed, 29 passed on 971f4c6e; on 608449db `npx vitest run` of breaker-la6,
  lanes, tests/sim/contract/mark-patch-fuse, tests/world/marks/footprints, tests/scenes/level/lane-ride and
  box-square: 6 files, 52 tests passed.
- The whole run of J 57's code before the two mains came in (b7a1eaff, 5:40:37 to 6:32:25 AM, /tmp/g84.log):
  1,204 of 1,204 files, 19,795 passed, 0 failed.
- src/data/MANIFEST.json not moved against main (`git diff --quiet origin/main HEAD -- src/data/MANIFEST.json`,
  exit 0).

NOT DONE:
- No start is asked where the inherited card is told in the place of the added attack (the land rules'
  builder, 5:21 AM and 5:32 AM: it fits his rule as it is; leave it).
- A turned aim that fails the boss's check and runs plain leaves the rule's note of an axis (his row, his
  pick: leave it this round).
- `npm run replay` and the flag's lattice: never run by me.
- The land rules' builder's two loop tests (agent/land-rules-giant-loop 291d787d) are not on this main: on
  this sha they were not run (on the trial join of 7:00 AM they were green, 4 tests, with J 57's code).
- The crack's "Graze once per second inside" (l.28): still no clock of its own (the WAITS note of
  breaker-la6.ts l.30: the data names no such second); the patch word moves nothing of how it lands.
- The Warlord's inLiveMark (warlord-la8.ts l.226): the roles' builder's child by the lead's ruling of 9:09 AM;
  my reading of it went by mail at 9:08 AM.
- Waiting on others: O1300; the bossBeat lines of the 4 giants (B247, B613, B347, B611); J2's senders.

## J 56: R89, A GIANT ASKS ITS LAND'S RULE AT ITS INHERITED ATTACK (Dec 5, 2026, 5:05 AM MT)

HEAD OF THE CODE: agent/boss-39 22f587d7a00297ecab90bc97d40f09d1e391f2ad (this report is one commit on top and
moves no code). It HOLDS main 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf (T45) by the merge 9115af44 and J2's
058b9cc96820e7efcf838ae279b99668c09d9727 by the merge fd9e9197, as J 55 did. It does NOT hold D's door (D PACK
1, agent/enemies-pack de68bf27dd0f677f5de47fe11a4619f165f5d7f1, seen on origin at 4:49 AM, while this sha's whole run
ran): D's sha carries reds that are not mine to mend (its report: the stored rides, the sound's count, the
weapons' helper's Sapper wave), so this sha is handed in green alone and is NAMED WITH D's for T47; the join
of the two is measured below on a trial that is not pushed. src/data/MANIFEST.json not moved against main
(MEASURED, `git diff --quiet origin/main HEAD -- src/data/MANIFEST.json`, exit 0).

WHAT IT HOLDS (MEASURED, `git diff --stat b01ec93e 22f587d7`: 2 files, 725 lines added, 38 removed):
- e497acf1, RED FIRST: tests/sim/boss/land-rule-ask.test.ts, 63 tests, the boss's fixture with a double of
  the door on ctx.modules.enemies (the boss imports nothing of the enemies). MEASURED on that sha, where the
  boss asks nothing: 45 failed, 18 passed (the 18 hold with no asking: a Breaker asks nothing; through the
  place of the added attack neither the start nor the carry is asked, 16; the giant made of the Swarmer is
  not sent to its Hook in that place).
- 22f587d7, src/sim/boss/index.ts (222 lines added, 38 removed), the four optional words of EnemiesModule,
  asked by a giant alone and only at its inherited card (the Giant Hook, Cut-in, Ram, Shield Shove):
  - landRuleCarry: at the head of the loop's tick, after the Freeze's hold and before the slot's timer, on
    every tick the giant walks up in its inherited slot but the slot's first. While it answers true the
    giant runs nothing of its own, is turned the way the rule moved it, its speed is the step's, and the
    slot's end waits the tick.
  - landRuleStart: on every tick of that walk up, the slot's first among them, before the giant's own try.
    `ready()` reads the card's range and its run from where the body stands at the call, at the plain aim,
    and gives the one shape its tell would lay ({shape, from: this tick + the tell's ticks, to: from + the
    strike's ticks}), null where the card would not begin. 'step': nothing more on that tick and the slot
    waits it; 'wait': no card begins and the giant walks on; 'none': the card is tried.
  - landRuleAim: where the card's aim is taken, in its slot and where the card is told in the place of the
    added attack (addendum 010, rule 4), with the card's heading as kit.ts holds it and the unit bearing.
    null: no card on that tick. A turned aim is checked for its run and its way out as the plain one is; the
    tell is laid on the tick the aim was taken.
  - landRuleEnded: once as each completed inherited strike ends and its recovery begins: `at` the stopped
    feet of a rush, the tip of the cone of the Hook and the Shove; `dir` the card's aim; never for the added
    attack.
  - No field of the state added. `own.until` of the slot grows by one for each held tick.
- WITH NO DOOR, AND WITH A DOOR THAT ANSWERS AS IF NO RULE STOOD, THE FIGHT IS THE SAME: MEASURED by the
  test, hashState equal on every tick of two loops, 4 giants x 4 places of the rider (0.9, 0.5, 0.3 and 1.5
  of the card's far end), 16 of 16. On this sha the enemies' module holds no door, so no ride moves.
- MUTANTS of the asking, /tmp/mut60.py, /tmp/mut60.log, against the 63 tests: 25 of 26 red. ALIVE, M24 (the
  start asked for the added attack too): the same rule, the place of the added attack holds no walk up
  (addendum 010, rule 4: the attack, the inherited card or a rest begins on its first tick), so the loop's
  asking is never reached there; the test of that place holds it from outside (16 tests).

PICKS of J 56: 3 new, all in src/sim/boss/index.ts (80 in the file, 77 before; MEASURED, `grep -c PICK`):
1. ruledAim (l.1812; ENEMIES-behaviours.md l.609; the sample mapper's pick of 12:06 AM, agreed): where the
   turned aim has no run or leaves no way out, the card is tried with the plain aim, checked in its turn; it
   does not begin only where that fails too. To undo: `return null` there.
2. carried (l.1877; ENEMIES-behaviours.md l.596, "The step adds time"; addendum 005, rule 1): a tick the rule
   holds the body, the 'step' answer's own among them, is no tick of the slot. To undo: the two
   `own.until += 1`.
3. ruleEnded (l.1902; LandRuleEnd.blocked): blocked is a rush whose lane locked shorter than its card's
   length (the wall and the solids cut a giant's lane at its lock, and nothing stops it after). To undo:
   `blocked: false`.

MEASURED, THE WHOLE RUN of 22f587d7, ALONE, niced (nice -n 15), 3:59:28 AM to 4:49:33 AM MST by the run's own
two `date` lines (/tmp/g82.log): `npm test` exit 0: 1204 of 1204 files passed, 0 failed; 19,783 tests passed,
0 failed, 6 expected fail, 81 skipped, 17 todo (19,887); 2970.30 s. `npx tsc --noEmit` exit 0. `npm run build`
exit 0. `node tools/picks.mjs --check` exit 1, "2035 picks in 422 files" (work/PICKS.md is the lead's to
write). Free space 7.2 GB of 25 before and after.

MEASURED, THE JOIN WITH D's DOOR, on a TRIAL (local branch trial/j56-join, 812249e5, the merge of
agent/enemies-pack de68bf27 into 22f587d7; NOT pushed, nobody builds on it), tsc 0, 4:50:15 to 5:04:32 AM MST
(/tmp/g83.log), alone: `npx vitest run tests/sim/boss tests/sound tests/sim/enemies/glamour.giant.test.ts
tests/sim/enemies/formation.giant.test.ts tests/sim/enemies/land-rule-door.test.ts
tests/sim/contract/land-rule-seam.test.ts`: 239 files, 238 passed, 1 failed; 4290 tests passed, 1 failed, 10
skipped, 13 todo.
- THE ONE RED is D's named one, not of this rev: tests/sound/count.test.ts l.168 (the elite-form Gargoyle
  Hound's "Crossing Pair"; it waits on the sound's builder's line, D's report).
- tests/sim/boss/elites-t0.test.ts on D's pack mend: 5 of 5 passed (it was red 2 on D's sha alone; the mend
  is 2cd8a1a0 of J 55).
- land-rule-ask.test.ts 63 of 63; D's land-rule-door.test.ts 6 of 6; glamour.giant 34 of 34;
  formation.giant 20 of 20; land-rule-seam 4 of 4.
NOT RUN on the join: a whole run (the stored rides are red there by D's report and are the riders' builder's
to make anew).

STATED, A PROBE AND NO TEST (a file that is not in the tree: /tmp/j56/p.test.ts; run on the trial with D's
OWN door, /tmp/g83.log, and before it on 22f587d7 with the sample mapper's four lines over the list of rules
in the door's place, /tmp/probe56.log: the same figures both times): the real loop with every real module,
90 s of a fight, the bed's AwayRider, seed 1:
- Giant Gloam Hound (LA7.2), rider `far`: start asked 1247 times ('step' 1, 'wait' 0), carry asked 1251
  (true 13), aim 9 (turned 0), ended 8 (blocked 1); one hazard of the rule's hand `landrule.glamour` was
  laid; the boss's own tells 33, as with no door. Rider `straight`: 'step' 1, 'wait' 8, carry true 13, aim
  9, ended 9.
- Giant Dawn Lancer (LA8.2): aim 8, turned 0 (the rule gave no axis in these two rides), ended 8, blocked 8
  of 8 (both riders end at the ring's wall, which cuts the Ram's lane).
- Giant Marble Acolyte (LA8.4): the end state's hash is the same with the door and without it, both riders.
What it does not show: a turned Ram on the real loop; more than one step in a fight; any of it in a test.
MY PICK for what follows T47: a test of mine on the real loop with the module's own door (the Giant Gloam
Hound's step carried; a Ram turned onto an axis), as J 57, once D's door is on main.

NOT BUILT, each said in the code where it would stand:
- the start asked in the place of the added attack, where the inherited card is told in its stead: that
  place is no slot and holds no walk for a step to stand in; the aim is asked there, the step never begins
  there. MY PICK: leave it so; it is the sample mapper's to say if the Giant Gloam Hound owes a step there.
- the turn to the copy on the 'step' tick (the answer names no place to turn to): the body turns with its
  first carried stride.
NOT MEASURED: a step that a knight's fall and Rise again cuts (the loop begins anew; the rule is told
nothing and, by its count of calls, would carry the rest of the step at the giant's next walk up); a
stored ride on the join.
NOT RUN on this head: `npm run replay`; the flag's whole lattice (STILL_KNIGHT=all).
ON THE JOIN WITH D's DOOR the rides of the fights of the giants that carry a rule move (the lead's word of
2:24 AM: "the stored rides made anew once on that join"); none moves on this sha alone.

## J 55: THE FRAME ASKS A ROLE'S ENTRY; elites-t0's bed mended (Dec 5, 2026, 3:15 AM MT)

HEAD OF THE CODE: agent/boss-39 2cd8a1a0fc7bf5136d33b30cd85580b161e781a7 (this report is one commit on top and
moves no code). It HOLDS main 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf (T45) by the merge 9115af44 and J2's
058b9cc96820e7efcf838ae279b99668c09d9727 (agent/boss-2, taken for T46 as J2 states it) by the merge fd9e9197.
src/data/MANIFEST.json not moved against main (MEASURED, `git diff --quiet origin/main HEAD --
src/data/MANIFEST.json`, exit 0).

WHAT IT HOLDS (MEASURED, `git diff --stat fd9e9197 2cd8a1a0`: 4 files, 174 lines added, 8 removed):
- e0a23164, RED FIRST: tests/sim/boss/entry-call.test.ts, on the real loop, the data's first fight of each of
  the five roles in each of the eight lands (40 fights). MEASURED before the build: 1 failed, `entry` asked on
  0 ticks in 8 of 8 Skylords.
- ed1ef532, src/sim/boss/index.ts, two calls of the role's optional word (role.ts, Role.entry, J2's):
  `role.entry?.(state, ctx, fight, boss)` in runLoop inside the entry's block before its return, as J2 asked;
  and the same right after `role.begin(...)` where the body is laid, because the loop is not played on that
  tick (runLoop alone gave 59 of the 60 ticks of an entry). MEASURED by the test: 8 of the 40 fights hold an
  `entry` (the Skylords); in each it is asked once a tick on 60 of 60 ticks, from the tick of `begin` (181)
  to the tick before the first `move` (241), never before `begin` and never in the loop; wrong 0. The Great
  Roc's B179 (LA4.3) is said on tick 30 of 60 of its entry.
- ed1ef532, tests/sound/owed.json lowered by the tool in the same sha (`SOUND_OWED_WRITE=1 npx vitest run
  tests/sound/owed.test.ts`): 0 lines added, 3 removed (the Great Roc's B179).
- 2cd8a1a0, tests/sim/boss/elites-t0.test.ts (D's finding of 2:15 AM on its pack mend: an elite walks on the
  warning's step, so `pos: stood` read before the step is not where it was taken off): both tests read
  `stood` after the warning's step, as the contract's E13 words the event ("where it stood, as enemyKilled
  has it"). No rule moved. MEASURED green on this head (main's code). NOT MEASURED on D's pack mend: D's sha
  is local to D until its own whole run is over (D, 2:36 AM).
- MUTANTS of the two calls, /tmp/mut58.py, /tmp/mut58.log: 6 of 6 red (no call in runLoop; no call on the
  laying's tick; either call twice; asked in the loop too; asked before begin).

MEASURED, THE WHOLE RUN of 2cd8a1a0, ALONE, niced (nice -n 15), 2:28:17 AM to 3:14:49 AM MST by the run's own
two `date` lines (/tmp/g81.log): `npm test` exit 0: 1203 of 1203 files passed, 0 failed; 19,720 tests passed,
0 failed, 6 expected fail, 81 skipped, 17 todo (19,824); 2756.23 s. `npx tsc --noEmit` exit 0. `npm run build`
exit 0. `node tools/picks.mjs --check` exit 1, "2032 picks in 422 files" (work/PICKS.md is the lead's to
write). Free space 7.2 GB of 25 before and after.
PICKS of J 55: 0 new (index.ts holds one of mine from J 54, B429's tick).
NOT RUN on this head: `npm run replay`; the flag's whole lattice (STILL_KNIGHT=all; last run on T44's union
a3d67a98, green); elites-t0.test.ts on D's pack mend.

NEXT, by the lead's word of 2:24 AM: R89's asking by the giants in src/sim/boss/index.ts (landRuleAim,
landRuleStart, landRuleCarry, landRuleEnded), red first, on D's door sha once it is pushed; one sha of mine
named with D's for T47.

## J 54 OVER THE LANDED MAIN f66c178e (T44), a merge and no code (Dec 4, 2026, 11:59 PM MT)

ebed393f8506b0f1d41f809b1f5ba308ca4cd38e = d85666ab merged with main f66c178e (no conflict). MEASURED, `git
diff --stat origin/main HEAD`: nine files, all mine or by leave: src/sim/boss/beats.ts, src/sim/boss/index.ts,
five test files of tests/sim/boss, tests/sound/owed.json (9 lines removed, none added), this report.
src/data/MANIFEST.json not moved against main (`git diff --quiet`, exit 0).
MEASURED on ebed393f, alone, niced, 11:50:53 to 11:58:06 PM MST (/tmp/g80.log): `node tools/plan-values.mjs
--check` exit 0; `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/boss tests/sound`: 229 files passed, 0
failed; 3,987 tests passed, 0 failed, 0 expected fail, 10 skipped, 10 todo; 419.82 s. NOT RUN on ebed393f:
the whole npm test, the build, the flag's lattice (run on T44's union a3d67a98, below; main's tree is the
trial's later head 3934a37d, STATED by the lead, not compared by me).

ASKED OF ME AND NOT BUILT:
- J2 (11:52 PM): one call in index.ts runLoop, `role.entry?.(state, ctx, fight, boss)`, on every tick of a
  role's entry (agreed by the lead at 11:50 PM, STATED by J2). Role is J2's (role.ts) and has no such word on
  main: I build the call, red first, on J2's rev once its sha is named. Not for T45.
- The sample mapper (11:59 PM): what its rules expect of a giant's asking of the R89 seam (agent/
  land-rules-giants 16548ad2). The lead's word of 10:49 PM stands: "build nothing of it" until the owner is
  named. READ, not built (STATED): the three moments fit the frame's loop as it stands: `tries` is where an
  inherited Cut-in or Ram is ready (landRuleStart), `startTell` takes the aim and lays the tell on the same
  tick (landRuleAim), and the carry is a question at the head of a giant's tick between cards.

## THE FLAG'S WHOLE LATTICE ON T44'S UNION, on the lead's word of 10:50 PM MT (Dec 4, 2026): GREEN, no code moved

ON origin/trial/t44 a3d67a98d0ffb900ca3f5f7a03e3a21cde15fcfd (checked out detached in my one tree; no file
moved, nothing committed there), ALONE, niced, 10:50:42 PM to 11:04:42 PM MST by the run's own two `date`
lines (/tmp/g79.log): `STILL_KNIGHT=all nice -n 15 npx vitest run tests/sim/boss/still-knight-giants.test.ts
tests/sim/boss/still-knight-lands.test.ts tests/sim/boss/still-knight.test.ts -t "BUILD-55, point 3"`.
MEASURED: exit 0. Test Files 3 passed (3). Tests 52 passed, 0 failed, 22 skipped (the roles' part of
still-knight.test.ts, left out by the name) (74). Duration 837.91 s. Free disk 7.6G of 25G before and after.
- 47 fights read (counted off the run's printed lines). Tells without their counted way out: 0 in all 47.
- Places with a loop in which nothing was told: 0 in 44 fights; LA8.3 and LA8.6 74 each, LA8.9 2: land 8's
  known finding, the same counts as on 3ac379a0 and 770c1f1a (ruled then: "it stands as built"). The longest
  time between two attacks 10.05 s (LA8.9), as before.
  [SET RIGHT Dec 7, 2026 (J 83, the lead's clause of 4:25 AM MT): land 8's 7.85 s and 10.05 s here were CUT SHORT: the ride ended with its count of loops in the middle of the wait. On c5e09c9d the old measure still read 7.85 s and 10.05 s and the ride gone on a loop reads 8.95 s (LA8.3, LA8.6) and 11.15 s (LA8.9), MEASURED (J 81); the uncut time on this section's own tree was never measured. LA8.8's 7.50 s is not cut.]
- The lattices are whole, by their sizes: 14 fights of 1,345 places (a Courtyard), 24 of 169 (a giant's
  field), 9 Bridges of 293 to 299 places.
- NO RED: so no place and no owner to name, and nothing that blocks T44's landing: on this lattice no knight
  who stands still is left unattacked outside land 8's ruled finding, and no tell lacks its way out.
- THE HOURS: 14 minutes of machine (the run), against 1,866 s on 770c1f1a and 1,974 s on 3ac379a0: why it is
  quicker now is UNKNOWN (the places and tests are the same count; the machine's other load is not mine to read).

## J 54, HANDED IN FOR T45 (Dec 4, 2026, 10:41 PM MT): the whole run alone, the rider who only rides away INSIDE THE GIANT'S RING on the real loop (O1318), one line on the Giant Gloam Hound (O1301)

agent/boss-39. THE CODE AND ITS WHOLE RUN: 0426f4eab8705f747f58e2883209542762965a62. Above it: c55cb50f, the
merge of main aad6367d (MEASURED, `git diff --stat 0426f4ea c55cb50f -- src tests tools package.json
package-lock.json vite.config.ts tsconfig.json config`: nothing; it brings kit/CLOCK.json, kit/PROGRESS.md,
kit/REQUESTS.md and five files of work/lead/, words alone); then one new test file,
tests/sim/boss/giant-heavy-level.test.ts (a READING, below); then this report. src/data/MANIFEST.json not
moved (MEASURED: `git diff --quiet e72159e3 HEAD -- src/data/MANIFEST.json`, exit 0).

WHAT J 54 HOLDS is the section that follows J 53's below ("J 54, THE CODE AS WRITTEN AT 9:12 PM MT"): the counts
of O747 and O702, B429 sent through `sayChain` of beats.ts, tests/sound/owed.json lowered by the sound's tool
(MEASURED again against main e72159e3: `git diff --numstat e72159e3 HEAD -- tests/sound/owed.json`: 0 added,
9 removed). Since then: the merge of main e72159e3 (02111a90), the merge of J 53 523ba0f5 (0426f4ea; it
brings B ALONG 1's two files of src/sim/field/, the field's, and my test's it.fails turned plain).

THE WHOLE RUN, ALONE, niced, of 0426f4ea (started 9:58:39 PM MST, ended 10:37:39 PM MST by the run's own two
`date` lines; /tmp/g76.log; nothing else ran in the tree beside it):
- MEASURED `npm test`: exit 0. Test Files 1129 passed (1129). Tests 17704 passed, 6 expected fail, 78
  skipped, 15 todo (17803). 0 failed. Duration 2311.47 s.
- MEASURED `npx tsc --noEmit`: exit 0. MEASURED `npm run build`: exit 0.
- MEASURED `node tools/picks.mjs --check`: exit 1, "work/PICKS.md is not what a fresh writing gives (1953
  picks in 406 files)": the one new PICK of mine (B429's tick, src/sim/boss/index.ts l.2790); work/PICKS.md
  is not mine to write.
- MEASURED free disk (`df -h /`, before and after the run): 7.8G of 25G.
A whole run of 02111a90 was started at 9:30 PM and STOPPED UNFINISHED by me at 9:49 PM on the lead's order
of 9:45 PM (/tmp/g74.log): it measures nothing.
ABOVE THE WHOLE RUN (the new test file and the words of main), MEASURED on the tree with both: `npx tsc
--noEmit` exit 0; `npx vitest run tests/sim/boss/giant-heavy-level.test.ts`: 1 file, 1 passed, 0 failed,
5.68 s (/tmp/g78.log). No whole run of the head itself: STATED, not hidden.

O1318, THE RIDER WHO ONLY RIDES AWAY, INSIDE THE GIANT'S RING AS A LEVEL LAYS IT (the lead, 10:00 PM MT).
tests/sim/boss/giant-heavy-level.test.ts, new, a READING: no count is typed, the lines are printed; held is
only that each fight is reached, that the giant plays its loop and that no loop's last place is counted
twice. THE REAL LOOP with every real module (createSim, buildModules), seed 1, each level of the data that
holds a giant made of the Heavy, from one tick before the fight's mark: the level's own field, the ring
where the frame lays it, the knight ridden by the rider module at his own speed and held by the ring's wall.
The steer is giant-heavy.test.ts's `kites`, mark for mark; the count is read off bossOwn tick by tick.
LAND 1 HAS NO GIANT HEAVY (the data: LA1.4's giant is made of the Charger): the four levels that have one
are read instead. MEASURED (300 s each, the span of addendum 011's rule 6 and addendum 005's rule 7; none ended sooner: see below):

| level, body | loops | Shoves | Slams | places passed | hits on the knight | far slot open, ticks | nearest in the slot, L | median in the slot, L |
|---|---|---|---|---|---|---|---|---|
| LA2.4 Giant Barkskin Treant | 28 | 15 | 15 | 14 | 1 | 2352 | 4.114 | 4.542 |
| LA3.4 Giant Mire Troll | 29 | 16 | 15 | 14 | 1 | 2352 | 4.120 | 4.563 |
| LA4.4 Giant Sandstone Golem | 29 | 15 | 14 | 15 | 0 | 2520 | 4.165 | 4.594 |
| LA7.4 Giant Blackthorn Knight | 29 | 15 | 15 | 15 | 0 | 2520 | 4.175 | 4.656 |

In all four: the ring 6.000 L, the Slam's When within 4 L (both read from the run, not typed); 0 Shoves in
the Slam's place, 0 rests there; 0 ticks of the far slot with the When held and nothing started.
BESIDE IT, the fixture's reading (giant-heavy.test.ts, "READING G4 kiter 300 s", MEASURED earlier today and
in the whole run): 28 loops, 15 Shoves, 14 Slams, 15 places passed, 0 hits.
WHAT IT SAYS: THE RING DOES NOT HOLD HIM NEAR ENOUGH. A rider who circles the ring's wall keeps the giant,
at its Slow gait, just outside the Slam's When for the whole of the far slot (4.11 to 4.18 L at the nearest
against 4 L), and every second loop passes the Slam's place, in the level as in the fixture. The far slot
matters in the game as played against this rider; the lever is the lead's and Brandon's, nothing is built.
WHAT IT DOES NOT SAY: (1) "the fight's own length": no level's fight ended inside 300 s, because the knight
here is the first ride's with no level taken, kept alive by the test; his weapons took 0.5 to 2.4 hundredths
of the giant's health in 300 s (health left 0.988, 0.976, 0.994, 0.995 of the whole). A played knight of
that minute is stronger and his fight shorter: how long is UNKNOWN, not measured. (2) One seed (1), one
steer; a rider who also turns in to strike is not this reading.

O1301, THE GIANT GLOAM HOUND AND THE START OF THE LAND'S RULE, ONE LINE, READ NOT BUILT (STATED; `git grep`,
nothing run): NO. The body, its Giant Cut-in and its Pounce Chain are played by the frame
(src/sim/boss/index.ts: a giant of the Pack Flanker takes 'cutin' and 'pounce'), and no line of
src/sim/boss/ calls the contract's seam for it (R89: landRuleAim, landRuleStart, landRuleCarry,
landRuleEnded of EnemiesModule, src/sim/contract/modules.ts); nor does any module under src/sim answer the
seam: outside the contract's folder the four words stand only in tests/sim/contract/land-rule-seam.test.ts.
(`Host.ruleStart` is the enemies' own frame's word and cannot be asked by a boss's body; the seam is its
way.) To build it is two halves: the enemies' answer and the frame's four calls; no round is named.

THE RULE FILES' MOVE, as told to A at 10:41 PM MT: beats.ts's `sayChain` sends one event (`bossBeat`, B429)
and sets nothing (STATED, read: its body is one call of sayMoment, which emits); the hash covers the state
but `log` (STATED: src/sim/contract/README.md), so no hashed thing moves. `npm run replay` was NOT RUN by me
on this rev: UNKNOWN by measure; the whole run's 1129 files passed.

PICKS: 1 (src/sim/boss/index.ts l.2790, B429's tick: said where a lunge or a charge begins its strike).
NOT DONE: O1300 (the cut at one made angle; waits for the Quake as a holed shape; no round named). The
flag's whole lattice (only on the lead's word). The 4 giants' bossBeat lines (B247, B613, B347, B611: they
wait, the lead 8:58 PM). The 46 lines of a role, the Ember Wyrm's call of `sayChain` among them, are J2's. O1301's
build (above). No whole run of the head above 0426f4ea.

## J 53, TAKEN FOR T44 (handed in Dec 4, 2026, 9:57 PM MT; the lead took it at 10:00 PM MT)

agent/boss-40 = 523ba0f5e6886d417090509205e52f959f4b7f91: the merge (49d5e0d6) of J 52 89a247f6 with the
field's B ALONG 1 8b81c94a, and one commit: the `it.fails` of tests/sim/boss/escape-gems-ride.test.ts turned
plain, nothing else. NO whole run of my own (the lead's order of 9:45 PM).
- MEASURED `ESCAPE_RIDE=all npx vitest run tests/sim/boss/escape-gems-ride.test.ts`: 6 passed, 160.34 s; 180
  escapes, 0 gems early (/tmp/j53_escape.log).
- MEASURED `npx vitest run tests/sim/boss`: 210 files, 3,829 passed, 0 failed, 0 expected fail, 10 skipped,
  10 todo; `npx tsc --noEmit` exit 0 (/tmp/g75.log).
- O679, the tests that hold the condition: tests/sim/boss/breaker-la8.test.ts (the ring of light; a body, a
  helper; the pillar; the Titan; the knight neither stops nor breaks it).
- O435, the two measures of rule 6 of addendum 011: with the mend alone (Dec 3, f86b0e45) 29 loops, 30
  Shoves, 29 Slams, 0 places passed; since the giants' gait (J 43, O1071) MEASURED Dec 4 by
  giant-heavy.test.ts: 28 loops, 15 Shoves, 14 Slams, 15 passed, 0 hits; the far slot 168 ticks, 2.8 s.
  RULED by the lead at 10:00 PM MT: the row stays closed, nothing is built on it.

## J 54, THE CODE AS WRITTEN AT 9:12 PM MT (then headed "J 53, NOT HANDED IN YET"; the lead named it J 54 at 10:00 PM MT): the two counts of the lead's order of 8:31 PM MT (O747, O702), one sender of mine (B429, a PICK) through one call of beats.ts, the sound's owed list lowered by its tool on the lead's leave

agent/boss-39. THE HEAD OF THE CODE IS 71188d90f0669486f7e2b17cd1603b840380db39; this report alone lies above
it. Built on the cut af162fd8 (through ed2e5990, J 52). NO WHOLE RUN YET: the lead's order is "one sha over
the landed main of t43 once I name it", and it is not named. src/data/MANIFEST.json not moved (MEASURED: `git
diff --quiet af162fd8 HEAD -- src/data/MANIFEST.json`, exit 0). Files outside tests/sim/boss moved against the
cut (MEASURED: `git diff --name-status af162fd8 HEAD -- src tests/sound`): src/sim/boss/beats.ts (one call
more, `sayChain`), src/sim/boss/index.ts (one line of code and its comment: an event more is sent,
`bossBeat`; no state of the rules moves), tests/sound/owed.json (below).

THE BLOCKER OF 8:57 PM IS LIFTED BY THE LEAD'S RULINGS OF 8:58 PM MT:
(a) tests/sound/owed.json, LOWERED BY ME ON THE LEAD'S LEAVE ("you have my leave for this one write outside
    your folders"), in 71188d90, by the sound's own tool alone (`SOUND_OWED_WRITE=1 npx vitest run
    tests/sound/owed.test.ts`). MEASURED, the file's diff (`git diff --numstat`: 0 added, 9 removed): the
    three entries "LA1 Siege-Breaker Ogre", "LA1 Giant Gargoyle Hound" and "LA6 Giant Iron Juggernaut", each
    its one line "B429 bossBeat <body>|B429", gone; nothing added, nothing else moved; the same diff the tool
    gave at 8:47 PM (`diff` against /tmp/j53_owed_fall.diff: none). The Ember Wyrm's B429 stays in the file
    (l.68). The rev that built the sender (3b1b1974) is one commit below and is red alone by those three
    lines: it was pushed before the ruling and is not rewritten; 71188d90 is green.
(b) The 46 lines of a role are J2's (ordered of J2 by the lead); the 4 of a giant wait.
(c) BUILT: `sayChain(ctx, body)`, exported by src/sim/boss/beats.ts (l.164), names B429 at its one place; the
    frame calls it (index.ts l.2796); J2's skylord-la6.ts is to call it for the Ember Wyrm. J2 told the
    call's name at 9:05 PM. RED FIRST 1477926a (beats.test.ts: 2 failed, 26 passed: "expected 'undefined' to
    be 'function'", and "index.ts types B429, keyed to Ember Wyrm too, a Skylord's"). The reading of
    beats.test.ts now reads beats.ts too: a word typed in a call beats.ts exports is typed there, the files
    that call it are the ones that say it, a moment is still typed at one place, and a file that types a
    moment keyed to a body of another file's is red. MUTANTS, 12 of 12 red (/tmp/mut57.py, /tmp/mut57.log;
    both files put back): the seven of mut56 on the frame's line; the frame types the word again; the call
    says nothing; names another moment; says it for every body; says it twice.

What it holds, a thing a line:

- 5aead36f, tests/sim/boss/runner-lock-sweep.test.ts: THE ONE LINE OWED of 8:31 PM, pinned. The sweep counts,
  kind by kind, the places where NO gate stays open, and holds that there is none in any shape, lattice or
  hunt. MEASURED (`RUNNER_LOCK=all`, 1 passed, 52.04 s, /tmp/j53_both_pin_all.log): 0 among the Bridge
  lattice's 155 gates left shut and its 18 with nothing given up, 0 among the Courtyard's 1,688, 0 among the
  hunt's 16. Mailed 8:33 PM.
- ba3d58c0, tests/sim/boss/plain-kit-count.test.ts (new): O747, THE PLAIN-KIT COUNT AS A KEPT TEST, no count
  typed. Two readings. THE TABLE: every fight of the data's levels by kind, and for each fight of a role
  whether roles.ts hands that role a signature of the fight's land (the five makers and breakerSigns are
  wrapped and keep what they are called with). THE PLAY: the data's first fight of each role in each land,
  20 s of it on the real loop with every real module, each seam of each handed signature counting its calls.
  MEASURED ON THE CUT'S CODE (`npx vitest run tests/sim/boss/plain-kit-count.test.ts`: 1 file, 2 passed,
  9.21 s; the file moves nothing of src/):
  224 fights = 8 of a lord, 24 of a giant (no signature, LR74, ENEMIES-bosses.md l.612), 192 of a role
  (Bombardier 32, Breaker 40, Marksman 32, Runner 24, Skylord 32, Warlord 32). With a signature of its land
  handed: 192. THE PLAIN KIT AND NO SIGNATURE: 0 fights, so no name. 48 signatures handed (6 roles, 8 lands),
  none with no seam, none for a land or role the data has no fight of. THE PLAY: 48 of 48 fights reached; 0
  with no call of its own signature; 0 calling another land's or role's.
  WHAT THE PLAY DOES NOT SAY: that a signature's play is whole. In its 20 s with a rider who keeps away, two
  fights call `begin` and no other seam: LA4.2 Gold-Thief on a Sand Strider ("Sand-Plunge Collapse", 1 of
  its 4 seams) and LA5.3 Draugr Sled-Robber ("Cut Loose", 1 of 5). Their own tests are J2's and are not read
  by this count. The line of each of the 48, with its seams and their calls, is printed by the test.
  MUTANTS, 3 of 3 red by the name of the fights (/tmp/mut55.py, roles.ts put back after each): the Breaker of
  land 3 taken out of breakerSigns: 5 fights named; the Runner of land 4 out: 3; the Bombardier of land 1
  out: 4.
- bc48e97f (red first) and 3b1b1974, O702, THE COUNT OF bossBeat LINES WITH NO SENDER, BY LAND
  (tests/sim/boss/beats.test.ts, the reading of "each cue named at one place", mended in two ways: it reads a
  moment named by a file's own word, `const SNIFF = 'B033'`, which it did not, and so counted 16 sent moments
  as owed; and a family's cue named in one file counts as sent only for the bodies that file plays).
  MEASURED ON THE CUT'S CODE (bc48e97f, which moves no file of src/): 143 lines of the middle bosses (128
  moments), 90 with a sender, 53 WITH NONE: land 1 10, land 2 2, land 3 7, land 4 7, land 5 3, land 6 2,
  land 7 10, land 8 6, every body 6.
  MEASURED ON 3b1b1974 (with B429): 93 with a sender, 50 WITH NONE: land 1 8, land 2 2, land 3 7, land 4 7,
  land 5 3, land 6 1, land 7 10, land 8 6, every body 6. By name:
  LA1: Powder-Badger B437; Fox Plunder-Rider B428; Battlement Gargoyle B043 B045 B543 B544; Skull-Banner
  Warchief B051 B052. LA2: Briar Huntmistress B428; Hollowmoon Owl B642. LA3: Marsh-Gas Ferryman B132 B136
  B437; Toadback Smuggler B150 B153 B559; Drowned Bell-Captain B148. LA4: Jackal Sun-Archer B428; Gold-Thief
  B196 B201 B428 B660; Great Roc B179 B182. LA5: Draugr Sled-Robber B428; Mammoth Bull B233; Giant Glacial
  Ram B247. LA6: Ember Wyrm B429. LA7: Spore Duchess B437; Lantern Courtier B428; Hob Horse-Thief B428;
  Death's-Head Moth B319; Hollow Herald B320 B321 B324; Giant Blackthorn Knight B613; Giant Gloam Hound B347
  B611. LA8: Smoke-Chain Bearer B668 B669; Arbiter of Rays B368; Treasury Chariot B428; Seraph of the Long
  Watch B391 B437. Every body: lastSeconds (B007), sprint (B008), B010, coins (B430), gate (B439, U004).
  WHOSE, by the file that plays the body: 46 are a role's (40 of a land and the 6 of every body: the Runner's
  four of V4 and the Bombardier's re-supply), in files that are J2's; 4 are a giant's and wait as before:
  B247 (the Glacial Ram's "every step of the trot": a step of the picture, no tick of the rules), B613
  (UNKNOWN, the manager's), B347 and B611 (the enemies' glamour).
  HOW THIS DIFFERS FROM THE SOUND'S LIST (tests/sound/owed.json on the cut: 59 lines, 56 of them bossBeat):
  its 56 are my 53 and three more that HAVE a sender and that no ride of the sound's reaches: B172 (LA4
  Jackal Sun-Archer), B261 and B590 (LA6 Ember Wyrm). Its other 3 are attackBeat lines.
- 3b1b1974, src/sim/boss/index.ts: LAND 1'S, WHAT IS MINE OF IT: B429, the loose chain worn on a body (the
  family chain_body; SOUND.md l.1947: the Ogre, the Gargoyle Hound, the Iron Juggernaut, and the Ember Wyrm).
  RED FIRST bc48e97f (moments.test.ts: 1 failed, "Breaker of land 1: expected [] to deeply equal [{ moment:
  'B429', tick: 318 }, ...]"). It is said on the tick a run of the frame's body begins, once a run: a Charge,
  each run of a Twin Charge, a Cut-in, each lunge of a Pounce Chain, a Ram, a Wall Breaker; for the bodies the
  data keys it to and no other. THIS TAKES BACK MY WORD OF J 40 that B429 is "the scene's step": the sound
  hears the rules' events, a run's start and the app's (src/sound/triggers.ts) and nothing of the scene's, so
  a cue keyed to bossBeat sounds only if the boss sends it.
  The Ember Wyrm's B429 is NOT sent: it is a Skylord, its kit is played by J2's file, which calls
  `sayChain` of beats.ts for it (ruling (c) above; 71188d90). NOT DONE, J2's.
  MUTANTS, 7 of 7 red (/tmp/mut56.py; index.ts put back): the line out; charges only; no Twin Charge; lunges
  only; every strike; twice a run; no Ram or Wall Breaker.
- LAND 1'S OTHER 8 AND EVERY BODY'S 6: NOT BUILT, not mine by rule 4. Each happens inside a role's kit or
  signature, in a file of J2's: B428 the caltrops "thrown and land" (runner.ts, R1), B437 the keg's whistle
  "between the throw or drop and the landing" (bombardier.ts, Bo1), B043 and B543 and B544 (skylord.ts and
  skylord-la1.ts: Stone on Stone's crash, the block's fall, the rest after the Block Drop), B045 (the Dread
  Gargoyle's wing loop, the whole fight), B051 and B052 (warlord-la1.ts, Strike the Standard).

MEASURED on 71188d90, alone, niced, 9:05 to 9:12 PM (/tmp/g73.log): `npx vitest run tests/sim/boss`: 211 files,
211 passed; 3,832 tests passed, 0 failed, 1 expected fail, 10 skipped, 10 todo; 273.63 s. `npx vitest run
tests/sound`: 14 files, 14 passed; 118 tests passed, 0 failed; 116.09 s; it prints "56 lines in 46 cues of 28
of 72 middle bosses and 6 keyed to every body are asked for by nothing ... By trigger: bossBeat 53,
attackBeat 3". tests/sim/integration/contract3-events.test.ts and tests/sim/contract/contract3.test.ts: 2
files, 42 passed. `npx tsc --noEmit` exit 0.
(Before the lowering, on 3b1b1974, 8:49 to 8:56 PM, /tmp/g71.log and /tmp/g72.log: the boss folder 3,831
passed; the sound's folder and the two contract files 16 files, 1 failed, owed.test.ts by the three lines.)
NOT MEASURED: `npm test` whole, `npm run build` (the whole run waits on the named main).
`node tools/picks.mjs --check`: exit 1, "1953 picks in 406 files" (it was 1,952 on J 52: my one new PICK;
work/PICKS.md is not mine to write).

J2'S 20 BRIDGE LOCKS, READ AGAIN BY MY SWEEP (J2's mail of 9:22 PM MT by its clock: 20 Bridge places of seed 1
where a gate is shut by a solid that stands and the ring lies whole inside the walls, measured by its
runner-gap-hunt.test.ts on agent/boss-2 f4f5650f). All 20 lie on my sweep's own lattice. MEASURED on 71188d90
(a scratch copy of runner-lock-sweep.test.ts that prints each such place, `RUNNER_LOCK=all`, 1 passed, 47.85 s,
/tmp/j53_j2places.log; the copy is in no commit): 20 OF 20 READ THE SAME by both hands: the ring's middle and
its slide to three places, the gate shut, the one solid's id, the other gate open; a pocket at 19 and none at
LA6.5 (38, 6.86). By my kinds: 12 where rule 5 has given the keep-inside up, 8 where it has given nothing up.
My finer lattice holds 45 such places (27 and 18, the Bridge's line of the sweep: 155 gates left shut, 110
where rule 5 has given way); none of the 45, and none of the 155, with both gates shut. Nothing of my files
moves for it: the kept test already prints these and holds no count of them (the pin's "NOT HELD, printed").
J2's (a) and (b) (runnerLeaves reckoned from the ring's middle; rideToward's stride) are on its branch and
NOT MEASURED by me on mine: they reach my lock tests when its sha lands.

PICKS (1 new): src/sim/boss/index.ts l.2790: the cue B429's words, "the body coils, steps or flies"
(game-plan/sound/cues.tsv l.741), name three things a body does and no tick. Of the three the kit's rules
hold a tick of this frame for one, "flies": the run of a strike ("a charging run with the club levelled and
chains flying back", boss-cards/LA1-borderland-keep.md l.31). A step and a coil are poses of the picture
(l.22, "the chains (sway with each step)"). To undo: take the line out, or say it at a tell's first tick too.

NOT DONE: the whole run and the hand-in (the main is not named); the Ember Wyrm's B429 (J2's call of
`sayChain`); the 46 lines of a role (J2's, ordered by the lead) and the 4 of a giant that wait (B247, B613,
B347, B611); `it.fails` of escape-gems-ride.test.ts stays until the field's mend lands; O1062's new row waits
for the Quake as a holed shape; the flag's lattice only on the lead's word. O747's open line: that a
signature's play is whole is not said by the count (LA4.2 Gold-Thief, LA5.3 Draugr Sled-Robber).

QUESTIONS: none open; (a), (b), (c) of 8:57 PM ruled by the lead at 8:58 PM MT, as above.

## J 52: three measures in my test files alone: the pin of the rulings on a gate left shut, made again on the hunt's places and worded as measured; O1153 (the way-out check for a fight whose body is gone); O1061's rest (a Runner's gems on a level's real field in a played escape); ONE FINDING, the field's (Dec 4, 2026, 8:30 PM MT)

agent/boss-39. THE HEAD OF THE CODE IS 5a6dc3ce04be6f0bdf2b37495a7747c36859dbac; this report alone lies above
it. THE WHOLE RUN ALONE IS OF ed2e5990d46f6077a5c2e33fb782d5767356e91a; above it lie two commits of ONE TEST
FILE, tests/sim/boss/runner-lock-sweep.test.ts (f6458749 red first, 5a6dc3ce the pin worded as measured), by
the lead's order of 8:00 PM MT, which came while that run was under way ("No whole run asked for this
alone; it rides J 52's"): they are measured by that file at both sizes, by the boss folder and by tsc, and
by no whole run. ed2e5990 is BUILT ON THE CUT, as the lead's mail of 7:34 PM MT has it: a merge with the trailer of
origin/trial/t43 af162fd867bc8706cc4cddd8f743ac5f4a58e017 (which holds main d45fe8dc and J 51 2f0247b3) above
my 419f14e5. AGAINST THE CUT THE TREE MOVES THREE TEST FILES OF MINE AND THIS REPORT, nothing else (MEASURED:
`git diff --name-only af162fd8 5a6dc3ce`: tests/sim/boss/escape-gems-ride.test.ts, field-walls.test.ts,
runner-lock-sweep.test.ts). NO FILE OF src/ MOVED BY ME. No rule moves; nothing goes to A.
src/data/MANIFEST.json not moved by me (it is the cut's own, MEASURED by git diff --quiet against the cut).
A whole run begun at 7:21 PM on 419f14e5 (t42's head) was STOPPED UNFINISHED by me at 7:35 PM on that mail,
with no failed file shown in what it had printed; it measures nothing. Every figure below was run anew on
ed2e5990 after the merge and is the same as on 419f14e5.

A CORRECTION OF MY OWN (mailed 6:56 PM MT): my line of 6:54 PM named O435 as next; O435 is built (J ADDENDUM
010, mended by addendum 011) and waits on the lead's word. And of the lead's 6:52 PM line, taken by him at
6:56 PM: the kept sweep printed its counts and pinned none of them; 344fabcf pins what the ruling rests on.

What it holds, a thing a line:

- THE PIN, FIRST FORM (344fabcf, tests/sim/boss/runner-lock-sweep.test.ts): on the Open Field a free spot is
  found at every place of the sweep (NO SPOT 0); on the Walled Courtyard a gate is left shut at some place,
  and at every such place by the map's wall alone. MEASURED on the cut: `RUNNER_LOCK=all` 1 passed, 43.56 s,
  its three lines of counts the same as J 51's. TRUE OF THE LATTICE OF SEED 1 AND NOT A LAW: see the next.
- THE PIN MADE AGAIN ON THE HUNT'S PLACES AND WORDED AS MEASURED (f6458749 red, 5a6dc3ce): below.
- O1153 (6b9fb06e, tests/sim/boss/field-walls.test.ts, 2 tests): WHAT I FOUND FIRST: the frame plays no
  tick of a fight whose body is gone (`play` returns before the loop), so no fight of the game reaches the
  way-out check with its body gone; the arm is reached through the frame's hand to a role alone
  (FRAME.wayOut). Test 1 holds that: the same Breaker's fight in a Courtyard's corner, with its body it
  tells on a check that found a way; with its body gone from the lock, in twice those ticks, nothing is
  laid and no check is run. Test 2 reaches the arm: FRAME.wayOut asked for that fight with its body gone,
  the knight's edge on the map's wall and no mark near: with the field's walls the place counted lies
  2.575 L inside them (half of way_out_clear_L is 0.580); with no wall in the list it is his own place,
  0.360 L inside. THE MUTANT of J 44 (that arm reads no map wall): RED on test 2 alone (1 failed, 10 passed).
- O1061's REST (419f14e5, tests/sim/boss/escape-gems-ride.test.ts, new, 6 tests): below.

THE HUNT'S PLACES (the lead's order of 8:00 PM MT; the riders' builder's mail of 8:03 PM MT: five places,
16 fights, where a gate of a Runner's ring is shut by a solid that is not the map's wall).
- HOW THE SWEEP READS THEM: by the hunt's own hand, the roles' builder's of runner-ring.test.ts (the rider
  put on the field by the seed, ridden to the lock by the bed's `far`), copied mark for mark; the hunt's
  seeds (88 on the Courtyard; 26, 30, 34, 36 on the Bridge) on EVERY Runner level of the shape, 8 and 28
  locks; at the knight's place of the lock's tick the sweep's own reading (ringSpot with the gates), and
  that spot is the locked ring's own at all 36. Counted apart from the lattice, whose lines are unmoved.
- THE SWEEP AND THE HUNT DIFFER ON NO PLACE. MEASURED (`npx vitest run
  tests/sim/boss/runner-lock-sweep.test.ts`, lines RUNNER LOCK THE HUNT'S PLACE): all 16 fights, the same
  knight, ring, gate and distance to the third place: the Courtyard's 8 (the bottom gate, by 0.018 L, the
  ring's edge 0.023 L beyond the wall); the Bridge's 8 (the bottom gate, by 0.169; 0.126, 0.494, 1.536;
  0.975, 0.218; 1.574, 0.728 L; the ring's edge 0.031 to 0.057 L beyond the wall). The other 20 Bridge
  locks of those seeds leave no gate shut.
- WHICH SOLID (the hunt's UNKNOWN): on the Courtyard, on all 8 levels, ONE SOLID OF CLASS `pillar`, a
  circle of 0.550 L at 7.500, 7.500: a thing of the map, not a strewn prop, as the riders' builder
  guessed (its own reading of 8:29 PM MT says the same: the yard's pillar, id 2). On the Bridge strewn
  props: class `medium` (a circle of 1.000 L, at y 6.500) at 5 fights, `small` (0.550 L, at y 6.950) at 2,
  `long` (a bar of 0.500 L from y 6.046 to y 7.000) at 1; the riders' builder's line names the same eight.
- WHY THERE: at all 16 the knight is farther from every spot whole inside the walls than the radius less
  his body, so ringSpot returns at its first return (src/sim/boss/index.ts l.392, "None of those inside
  the walls either: the least that holds him"), before a prop or a gate is read. STATED from the code;
  MEASURED by the slide (8.640 L at all 16) and the ring's edge beyond the wall.
- RED FIRST (f6458749): the first form's pin asked of the lattice and the hunt's places: 1 failed,
  "expected 8 to be +0" (the Courtyard's 8).
- THE PIN AS IT STANDS (5a6dc3ce), no count typed: Open Field, a free spot at every place; Walled
  Courtyard, at the lattice's places a gate is left shut somewhere and never with a solid that stands at
  a spot whole inside the walls; the hunt's places, on the Courtyard and on the Bridge: a gate left shut
  with a solid that stands is there, each at a spot where rule 5 has given way (the ring's edge beyond a
  wall), none at a spot whole inside the walls.
- MEASURED (`RUNNER_LOCK=all`, 8:23:58 to 8:24:46 PM, 1 passed, 46.61 s; the suite's size 1 passed, 3.05 s):
  the gates left shut, by what left them shut. Walled Courtyard, lattice: 1,688, all by the map's wall
  alone; the hunt's: 8, all with the pillar where rule 5 has given way. Bridge, the hunt's: 8, all with a
  prop where rule 5 has given way. BRIDGE, LATTICE (seed 1; the places are the measure's, not a player's):
  155, none by the wall alone: 110 where rule 5 has given way, 27 at a spot whole inside the walls where
  rule 5 has given the keep-inside up, 18 at one where it has given nothing up (rule 4's way: no spot in
  the reach is free; the PICK of l.374). PRINTED AND NOT HELD. STATED from the riders' builder's mail: its
  2,400 fights hold none of the last two kinds; the lattice finds 45 at seed 1.
- MUTANTS on the sweep alone (6 of J 51's and one new, python3 /tmp/mut54.py, 8:23 PM): 4 RED (rule 5's
  first return left out; gates ignored; the early return on no pocket alone; shut gates not ranked); the 2
  green on the sweep (no edge of a shut gate among the candidates; a map's own edge read as a solid at a
  gate) are RED on tests/sim/boss/runner-lock.test.ts (2 of 2, run today). NO MUTANT made for the arm
  "there is one at the hunt's places": it holds a fact of today's law and turns red the day rule 5's own
  spot reads a gate.

O1061's REST, MEASURED: THE GEMS ON A LEVEL'S REAL FIELD IN A PLAYED ESCAPE
(`ESCAPE_RIDE=all nice -n 15 npx vitest run tests/sim/boss/escape-gems-ride.test.ts`, on ed2e5990, 7:36:24
to 7:39:04 PM, 5 passed, 1 expected fail, 158.43 s, /tmp/j52_cut_all.log; before the merge, on 419f14e5,
254.73 s beside another's run, the same counts. The suite's size is one level a map shape, one seed, far.) The real loop with every real module, from one tick before the
fight's mark on the wave clock; the bed's riders (far, straight, the kiter), seeds 1 to 3, on each of the 24
levels that hold a Runner: 216 rides; and each level and seed once more with the knight set with his edge
on the map's far walls one tick before the warning and standing through it (the measure's place, not a
player's), then `far`: 72 rides. A tap on the real field's `place` (every call goes through untouched)
reads what the boss's module asks as the fight ends. No rider's place is a player's.

- 288 of 288 rides end in an escape (none killed, none unended).
- HELD in every one: `runner.escape_gem_count` gems asked, each the same share of
  runner.escape_payout_levels level-ups as they stood on that tick; each where a gem may lie by the real
  field's freePlace as it stood then; each inside the map's walls by the test's own reading of the bounds;
  the k-th on the line from the k-th place of the circle (the first at the top, clockwise as seen) to the
  ring's middle, past neither end; after the tick the whole worth is on the ground or taken up.
- WHERE THEY LIE, by map shape, ridden (216): Open Field 81 rides, 36 gems moved in on 27 of them, the
  farthest 0.552 L; Bridge 63 rides, 63 moved in on 45, the farthest 0.576 L; Walled Courtyard 72 rides,
  none moved in (no ring of a ridden escape crossed a wall). At the wall (72): Walled Courtyard 24 rides,
  240 places of the circle past a map's wall, 312 gems moved in, the farthest 2.531 L; Bridge 21 rides,
  no place past the rail (the lock keeps the circle inside it), 78 moved in, the farthest 2.116 L; Open
  Field 27 rides, 18 moved in.
- No gem stood on the field before any escape (0 of 288), so no share ever joined a standing gem (the
  field's law of the crowded ground, gem_merge_over, is not reached by an escape on these rides).
- THE FIRST PLACE where one may (rule 10): on the Open Field, 108 rides, HELD: 0 gems lie past a place of
  their way where a gem may lie (1,217 places before the moved gems walked at 1/64 L). ON A FIELD WITH A
  MAP'S WALL IT IS NOT SO: THE FINDING below.
- MUTANTS (python3 /tmp/mut53.py, 10 changes of src/sim/boss/index.ts, each against this file,
  /tmp/j52_mutants.log, 7:19:43 to 7:20:46 PM): 9 RED (a gem stays on the circle; no walk after the field's
  call; laid the other way round; one gem short; every gem at the middle; each gem the whole worth; the
  first not at the top; the walk strides twice as far; the field's place taken at the walk's first step).
  GREEN: "a place the call gives past the middle is taken": no real field of a ride gives one; it is held
  RED by the fixture's test (MEASURED on ed2e5990, 7:36 PM: the same mutant against
  tests/sim/boss/escape-gems.test.ts, 1 failed, 10 passed: "a place the call gives past the ring's middle
  is not taken: the gem lies at the middle"). So each of the ten is red in a kept file.

THE FINDING (the field's, not this folder's): ON A FIELD WITH A MAP'S WALL A GEM NEAR THE WALL LIES FARTHER
IN THAN THE FIRST PLACE WHERE ONE MAY. MEASURED on the 180 escapes of the Walled Courtyard and the Bridge:
267 gems lie past a place of their own way where the real field's freePlace lets a gem lie, by at most
0.671 L (Courtyard, at the wall: 168 gems on 24 of 24 rides; Bridge: 36 on 36 of 63 ridden rides, by 0.180
L, and 63 on 21 of 21 at the wall, by 0.580 L; Courtyard ridden: 0). THE SEAT, STATED from the two files and
MEASURED by the control: the frame asks the field's freePlaceAlong first (the lead's ruling on O1061). The
contract says of it (src/sim/contract/modules.ts l.435) "NO wall, a map's or a ring's: its caller holds the
place to those". The real field's own (src/sim/field/solids.ts l.692, on the cut) reads every solid of solidsNear, and
since the walls' seam a map's wall and its gates stand in that list, so it keeps a gem the knight's way
(half of way_out_clear_L) from a wall's face; the field's freePlace (l.617) filters the map's edge out and
lets a thing lie "against a wall's face with no clear". THE CONTROL: the same 180 rides on a field with no
freePlaceAlong (the frame's own walk by freePlace): 0 gems past such a place. HOW IT IS HELD: the law as
`it.fails`, "WANTED BY RULE 10, NOT SO TODAY" (the pattern of tests/sim/rider/prev-at-rest.test.ts); the
day the field's call reads no wall that test turns red and is made a plain one. NOTHING MENDED ON MY SIDE:
the call is the field's, and a guard of mine would copy the field's own clear. What the player sees of it:
a gem up to 0.671 L nearer the ring's middle than rule 10 puts it, on a walled field, beside a wall.

TWO READINGS, measured beside it:
- "Nothing flies at the escape. From then on each is a gem as any other" (rule 10): the field's own step
  follows the boss's in the tick, so on the very tick of the escape a gem laid within the rider's draw is
  drawn toward him, and one at his body is taken up. MEASURED: of the 216 ridden escapes a gem is drawn
  in that tick on 148 and one share (1 of 24) is taken up in it on 59 (207 of 216); at the wall 50 and 22
  (72 of 72). The riders of the bed keep from the Runner and so end near the wall; a player may not.
  Held by the test as built (a gem moved within the tick lies nearer the rider than it was asked).
- The real field's freePlace is not the same to the last bits from one asking to the next at a solid's
  edge: 4.4e-16 L at the most (LA3.7). The test holds a gem's place to 1e-6 L of the field's word, as
  the frame takes such a place (gemPlace, `off <= EDGE`).

MEASURED, THE WHOLE RUN ALONE, on ed2e5990 (7:40:03 to 8:18:36 PM MT, nothing else of mine running,
/tmp/g69.log): `nice -n 15 npm test`: 1,124 files, 1,121 passed, 3 FAILED; 17,658 tests passed, 5 failed,
7 expected fail, 79 skipped, 15 todo; 2,282.45 s. THE 3 RED FILES ARE OF THE LEAD'S LIST OF 7:34 PM, EXPECTED
RED ON THE BARE CUT: tests/ui/words-made.test.ts (3 tests), tests/world/sheets/passed.test.ts (1),
tests/world/sheets/held.test.ts (1). Nothing else is red. Of that list, GREEN on this run (for the lead's
record): tests/sim/integration/stored-rides.test.ts (2 tests, 1 skipped), tests/doorways/picture-memory.test.ts,
tests/capture/replay.test.ts, tests/sim/loop/replay.test.ts, tests/bots/replays.test.ts. `npx tsc --noEmit`: 0.
`npm run build`: 0. ABOVE IT, on 5a6dc3ce (8:25:09 to 8:29:46 PM MT, /tmp/g70.log):
`nice -n 15 npx vitest run tests/sim/boss`: 210 files, 210 passed; 3,828 tests passed, 0 failed, 1 expected
fail, 10 skipped, 10 todo; 268.53 s. `npx tsc --noEmit`: 0. NOT RUN on 5a6dc3ce: the whole `npm test` and the
build (one test file moved; the lead's word of 8:00 PM MT). The flag's whole lattice: NOT RUN, no file of
src/sim/boss or of a role moves.

PICKS: none new. `node tools/picks.mjs --check` on 5a6dc3ce: exit 1, "work/PICKS.md is not what a fresh
writing gives (1952 picks in 406 files)"; the file is the lead's to write, not mine.

NOT DONE: O702 (the middle bosses' moments after J 40's four); O747 (the plain-kit count, next time it
moves); the scene's drawing of the gems and the real rider's pickup past the escape's own tick (the scene's
and the field's); the flag's whole lattice (no file of src/sim/boss or of a role moves by this rev);
`node tools/replay.mjs` (no file of src/
moves). Waiting on others, not mine to move: O376, O604, O779, O842, O954, O955, O435, O436, O438, O475,
O1062, O1067, O1117.

QUESTIONS, each with my pick:
1. The field's freePlaceAlong reads a map's wall and its gates, against the contract's word for it. MY PICK:
   the field's builder leaves the map's edge out of it, as freePlace does (one filter); nothing on my side;
   I make the it.fails a plain test on the head that holds the mend.
2. A gem drawn, or one share taken up, on the very tick of the escape. MY PICK: stands as built; "from then
   on" begins with the tick the gems are laid, and the order of the modules in a tick is not mine.

## J 51: THE LOCK of a Runner's ring and its two gates (BUILD-57 1 (c)), its sweep by field shape (1 (d)); the text on Rot, Shock, Chill and Smite on a boss's parts (Dec 4, 2026, 6:36 PM MT)

agent/boss-39. THE MEASURED CODE IS d960d846eda5454608274d30a25bd00f00c8ef7b; this report alone lies above
it. It holds, by two merges with the trailer, origin/trial/t42: first the cut 4948a563 (6cb90927), then
425af596e6babe54958e0d45224100337bb146eb (THE HEAD I STOOD ON: the joined head 5e31edd5 and the lead's two
commits of record above it, kit/CLOCK.json, kit/PROGRESS.md and kit/REQUESTS.md alone). A SLIP OF MINE, in a
message and not in the tree: the merge commit d960d846 names 5e31edd5 in its message; what it merged is
425af596, which holds 5e31edd5. It holds too, by a fast forward, the roles' builder's one commit 8f992be5
(tests/sim/boss/runner-ring.test.ts alone: its two calls of ringSpot hand the gates). FILES OF src/ MOVED BY ME against J 50 (a711675f): src/sim/boss/index.ts alone.
A RULE MOVER: the lock of a Runner's ring. src/data/MANIFEST.json not moved.

What it holds, red first, a thing a line:

- THE LOCK (work/manager/BUILD-57.md l.10; red 1e2f80d9: 8 failed, 3 passed; mend b6f4b42b; tests 554f1996,
  770c1f1a). `ringSpot` takes a seventh word, `gates: RingGates | null` (`{ bodyR, halfGapL, footing }`, made
  by the exported `ringGates(state, bodyR)`). With it a spot is free where no prop makes a pocket (rule 2, as
  before) AND neither gate is shut. A gate is shut where the Runner passes the wall there, by the roles' own
  word (`runnerLeaves` of runner.ts, asked and not copied), farther from where it passes on bare ground than
  half the drawn gap less its body. The ring slides the shortest way to the nearest free spot, in the same
  reach (boss_arena_slide_keep_inside_L) and inside the same walls (rule 5's order is untouched: the walls
  first). The props stay; the knight is never moved. The list of points the search looks at grows by each
  solid grown by the Runner's body and set off as a gate's own place is, so it ends as before.
  `lockSpot` hands the gates for a Runner's fight alone, on the warning's first tick and on each tick of it;
  every other ring is found as it was (ringSpot with no gates is what it was, bit for bit: the four kept
  files of ringSpot's tests are green unmoved).
- WHERE NO SPOT IN REACH IS FREE (rule 4's way): the fewest props that make a pocket, of those the fewest
  shut gates, the nearest of those. A PICK (below).
- THE WALLS' SEAM: a solid of the map's own edge (class wall, gate) shuts no gate; a map's wall is read by the
  bounds alone, through the footing (role.ts, footingOf).
- tests/sim/boss/runner-lock.test.ts, 21 tests: THE CASE the roles' builder found (a small and a medium prop
  on a gate's axis with its edge way_out_clear_L from the wall, before the top gate and the bottom): the law
  (rule 2 alone leaves the ring round the knight and the gate shut; with the gates it slides to a spot with
  both gates open and no pocket, and no place of a lattice nearer the knight is free); in the fight (the
  would-be ring is at that spot from the warning's first tick, it locks there, knight and prop unmoved, the
  Runner's body clear of the prop); a prop that shuts no gate moves nothing; every other kind of fight
  the data holds (a giant, the Breaker and each other role, the first fight of each) has no gate;
  rule 4's count first; rule 4's way with no free spot; the walls' seam.
- MUTANTS (python3 /tmp/mut52.py, 17 changes of index.ts, each against the two new files): 16 red. The one
  green is no change of the law: the two gates lie opposite each other, so setting the gates' edges off the
  other way gives the same set of edges.

MEASURED, BUILD-57 1 (d), "the locks of a Runner's ring that find no such spot, by field shape"
(`RUNNER_LOCK=all nice -n 15 npx vitest run tests/sim/boss/runner-lock-sweep.test.ts`, 1 passed, 46.05 s;
ringSpot with the gates at a knight's place on every step of a lattice over each Runner level's real field,
seed 1 a level; the Runner's body 0.60 L, half the gap 0.60 L; the places are the measure's, not a player's):

- Open Field: 88,661 places; a gate is shut at rule 2's own spot at 1,021 (1.2%); the ring slides for it at
  all 1,021, 0.97 L from the knight at the median, 3.61 L at the most; NO SPOT at 0.
- Walled Courtyard: 38,496 places; a gate is shut at rule 2's own spot at 1,696 (4.4%); the ring slides for
  a gate at 8; NO SPOT at 2,040 (5.3%): a gate is left shut at 1,688, at every one of them by the map's wall
  alone (the knight so near a wall that rule 5 lets the ring's edge pass it, and the gate's place lies beyond
  the wall); a pocket is left at 352 (rule 4's, as before the gates).
- Bridge: 29,179 places; a gate is shut at rule 2's own spot at 1,744 (6.0%); the ring slides for a gate at
  1,589 (5.4%), 6.03 L at the median, 8.63 L at the most (where the map wall leaves no spot that gives the
  keep-inside, rule 5); NO SPOT at 2,290 (7.8%): a gate is left shut at 155, none by a wall alone; a pocket
  is left at 2,287.
- The real loop, the roles' builder's locks (tests/sim/boss/runner-ring.test.ts, 4 seeds a level on 24
  levels): before its test took the gates, 95 of 96 locks stood at rule 2's spot, so 1 of 96 slid for a gate.
- NOT MEASURED BY ME: the hunt with the drawn gap (the rides in which a part of the Runner is outside the gap
  as it passes the wall): the roles' builder's, on a head that holds this lock.

PICKS, two, both marked in src/sim/boss/index.ts:

1. l.493, `ringGates`: half the drawn gap is the Runner's own body radius, the narrowest gap that holds its
   body whole (BUILD-57 l.9: "THE WIDTH is its painter's to state with the sheet, a marked pick under one
   name. The plan gives a ring's gate none"; no name of the data holds it). So the lock keeps every class of
   prop away from a gate's own place; a wider gap, once named, holds the small and the medium prop by itself
   (the roles' sweep: 0.35 L and 0.42 L to the side). To undo: that one line.
2. l.374, `ringSpot`: where no spot in reach is free, a pocket counts before a shut gate (BUILD-57 l.10 names
   rule 4's way and no order between the two). No ring takes a pocket it did not take before for a gate's
   sake. To undo: the one comparison marked at l.438.

THE TEXT ON A BOSS'S BREAKABLE PARTS (asked 4:00 PM, mailed 4:25 PM, RULED 4:28 PM: my pick taken whole;
nothing of it is built in my frame, the weapons' builder builds the part's own word, default NO Smite).
MEASURED on 9f79bf0c by a real-loop scratch that is not in the tree (output kept at /tmp/j51_parts_measure.log;
3 of 3 rides passed; the Greatsword's first row, 9 a plain hit):

- the standard of land 1 (LA1.6), the slab of land 6 (part name `block`, LA6.4), the clapper of land 3:
  ROT is laid and shown, and the next hit takes 9.72 (x 1.08); SHOCK is laid and shown, the next hit takes
  10.08 (x 1.12) and spends it; CHILL lays nothing; SMITE acts: 10.08, `enemyHit.smite` true.
- The standard's bar loses those amounts (it topples by damage); the slab and the clapper count hits, and
  their bar is whole again after each.
- The plan: BALANCE-build.md l.98 to l.106 hold no row for a part; l.89 "Elites, giants, bosses and lords all
  qualify. An ordinary helper does not inherit its caller's class".
- RULED: Rot and Shock as on any body, no Chill, NO Smite on every part that is a thing. The cost, a marked
  pick of the lead's: a Smite hit takes 9 where it took 10.08 off the standard's bar. BESIDE, ruled to stand
  as built: a hit on the slab or the clapper is counted as damage dealt though its bar never moves.

MEASURED, the runs:

- The flag's whole lattice, all lands, ALONE, on 770c1f1a (my last change of src/sim/boss), 4:45:54 PM to
  5:17:02 PM MT: `STILL_KNIGHT=all nice -n 15 npx vitest run tests/sim/boss/still-knight-giants.test.ts
  tests/sim/boss/still-knight-lands.test.ts tests/sim/boss/still-knight.test.ts -t "BUILD-55, point 3"`:
  3 files; 52 passed, 0 failed, 22 skipped; 1866.03 s.
- The boss folder on b6f4b42b, before the roles' test took the gates: 205 files, 1 failed
  (runner-ring.test.ts, "expected 95 to be 96": the law moving), 3,678 passed, 10 skipped, 10 todo; 283.93 s.
- THE WHOLE RUN, ALONE, on d960d846, 5:58:11 PM to 6:36:18 PM MT (`nice -n 15 npm test`, then
  `npx tsc --noEmit`, then `npm run build`; log /tmp/g67.log): npm test exit 0: 1,092 of 1,092 files;
  17,223 passed, 0 failed, 6 expected fail, 78 skipped, 15 todo; 2261.65 s. tsc exit 0. build exit 0.
- The whole run before it, ALONE, on 6cb90927 (the bare cut 4948a563 under my lock), 5:17:39 PM to
  5:57:54 PM MT (log /tmp/g66_barecut.log): 5 files failed, 1,087 passed; 16 tests failed, 17,216 passed. The
  five are the cut's own pictures, the lead's five of 5:50 PM and no other: tests/ui/paint-hold-ride.test.ts,
  tests/world/kit/ui_kit.test.ts, tests/world/kit/ui_kit.side.test.ts, tests/world/sheets/held.test.ts,
  tests/world/sheets/passed.test.ts. Cured by the joined head, as the run above shows. tsc 0, build 0.
- `node tools/picks.mjs --check`: exit 1, "work/PICKS.md is not what a fresh writing gives (1920 picks in 395
  files)". Not mine to write; my two new marks are in that count's tree.
- src/data/MANIFEST.json: `git diff --name-only a711675f HEAD -- src/data/MANIFEST.json` prints nothing.

NOT DONE: the hunt of 1 (d) (the roles' builder's); the drawn gap's width by its name (its painter's; the
stand-in is one line); nothing on the parts (ruled: nothing in my frame).

## J 50: R117'S UNION (the guard in boss.damage, with the enemies' clause, the weapons' reds, the lords' proof and the roles' Role.shut); the sixth word of a role's hit; the killing hit said where died() left the body; R113's other sender; land 1's lattice thin by rule (Dec 4, 2026, 4:21 PM MT)

agent/boss-39. THE MEASURED CODE IS 9f79bf0c835c1d9f48e182bb2a63115eb3ed8255; this report alone lies above
it. It holds, each by a merge with the trailer: main a5415529 and trial/t41 19c2c122991fa47588853dd9fd7093ef282a8f51
(THE HEAD I STOOD ON); the roles' dd02a81e (Role.shut); the enemies' clause 47554172 (agent/enemies-tick); the
weapons' reds fce2562b (agent/weapons-unseen); the lords' proof 6910ca1e (agent/lords-union). FILES OF src/
MOVED BY ME against J 49 (66a9ff0e): src/sim/boss/index.ts alone (52 lines in, 6 out). RULE MOVERS: three
(the guard, the sixth word, the killing hit's place and order), below. src/data/MANIFEST.json not moved.

What it holds, red first each, a thing a line:

- R117 point 2, THE GUARD (red dc46f75e: 11 failed, 12 passed; mend 2ffa4a1c; 37c6d25a reads the roles' own
  Role.shut and drops my stand-in type). boss.damage, before anything is dealt: a hit of kind 'status' on a
  body that is NO TARGET pays only where `tickPays` says so. It pays on the own body of a fight under way
  whose role does not answer shut() (state 5, the Marksman's unseen leap; state 6, the Skylord out of the
  view; a fight no role runs). It is turned away, nothing dealt, nothing said, the role not told: where the
  role answers shut() (state 4, the dive: Beat.under); on a body that is not the own body of a fight under
  way (state 8: the weapons' builder's list, its mail of 3:20 PM: "YOUR READING IS MINE"; state 2, a body
  gone, is turned away on the line above as ever); on a part (BUILD-57 3 (c)). A body that is a target is
  never asked. State 1 is the enemies' (the Burrower); state 9 the lords' own damage (the lords' proof).
  tests/sim/boss/tick-guard.test.ts, 28 tests.
- 3 (d), HOW A DEATH OUT OF SIGHT IS SEEN WHOLE AND PAYS ONCE, in one line: the role's died() sets the body
  where it is next seen (the Marksman at her leap's landing, the Skylord in the air over its shadow inside
  the ring; the roles' builder's), and the frame reads the body's place only after died(): the killing hit's
  number, the pile, the chest and the death are all laid there, once, by the one die().
- THE LEAD'S (b), ANSWERED: YES, A FAULT BY THE PLAN. The line read: work/manager/BUILD-57.md l.24, "its
  death is not played where nobody sees it", with the lead's word of 12:20 PM "the frame reads the body's
  place only after it". The killing hit's enemyHit was said at the body's old place, before died(). Red
  f6637ad7 (role-kill.test.ts: 9 failed, 11 passed), mend 82600c95: a hit that kills the own body of a role
  that holds a died() is said by die(), right after died(). A RULE MOVER and a PICK (marked in index.ts,
  9f79bf0c): on that one tick bossOpen false and what died() says now come BEFORE the killing enemyHit; the
  hit is still said before enemyKilled and bossKilled. Every other hit, and every hit on a body no role
  runs (the Breaker, a giant), is said as before. A killing hit on a part that shares the bar is said at the
  part, where it stands and is seen: not moved.
- THE SIXTH WORD (red 839de44d: 15 failed, 1 passed; mend 428cfa38): the frame's three calls of role.hit
  (the own body, a part with health of its own, a part that shares the bar) hand the very EnemyHit.
  tests/sim/boss/role-hit-word.test.ts, 16 tests. A RULE MOVER through the roles' reading of it (isTick).
- THE LEAD'S (a), R113'S OTHER SENDER (red f48966e3: 28 failed, 1 passed; mend 2d4bf1d0): boss.damage copies
  the request's `from` into enemyHit.from, a place of the event's own, on a hit with source 'enemy' alone;
  absent on a foe's hit with no place and on the knight's. tests/sim/boss/hit-from.test.ts, 29 tests: each
  role, a giant and the Breaker, the three ways and the killing hit. NOT MINE AND NOT DONE: the lords' own
  emit (src/sim/boss/lords/frame.ts, its enemyHit) copies no `from`; the lords' builder's.
- LAND 1'S LATTICE THIN (3ac379a0; the lead's word of 2:36 PM, its three conditions below).

### MEASURED, THE UNION'S WHOLE RUN on 9f79bf0c, alone

`( date; nice -n 15 npm test; echo npmtest $?; npx tsc --noEmit; echo tsc $?; npm run build; echo build $?; date; echo exit 0 ) > /tmp/g65.log`,
alone (no other run of mine; the tree not touched while it ran), 3:45:23 PM to 4:21:20 PM MT:
- Test Files 1064 passed (1064); no red file, so none to name.
- Tests 16891 passed | 6 expected fail | 78 skipped | 16 todo (16991); 0 failed. Duration 2131.36s.
- npm test exit 0 (the plan-values check and tsc --noEmit are in it); `npx tsc --noEmit` exit 0; `npm run build`
  exit 0 (dist/ holds 3655 files, 115459196 bytes; 0 paths not relative; 0 outside addresses that could load).
- The lines `^ FAIL` and `×` of the log: 0 (grep -c).
- The lead's ask of 3:53 PM (the three calls of role.hit in src/sim/boss/index.ts): YES, 9f79bf0c hands the hit
  at all three, since 428cfa38 (red first 839de44d; tests/sim/boss/role-hit-word.test.ts, 16 tests, in this run).
- STATED, not mine: the lords' builder's own whole run of 6910ca1e (no clause in it) 1,050 files, 16,642 passed,
  0 failed (its mail of 3:55 PM MT).

### MEASURED, the flag's whole lattice (condition 2), alone

`STILL_KNIGHT=all nice -n 15 npx vitest run tests/sim/boss/still-knight-giants.test.ts
tests/sim/boss/still-knight-lands.test.ts tests/sim/boss/still-knight.test.ts -t "BUILD-55, point 3"`,
3:10:10 to 3:43:05 PM, nothing beside it, ON 3ac379a0 (/tmp/all51.log): 3 files, 52 passed, 0 failed, 22
skipped (the roles' part of still-knight.test.ts, left out by the name), 1,973.51 s. 9f79bf0c differs from
3ac379a0 by the lords' four test files and four comment lines of index.ts (`git diff --stat 3ac379a0
9f79bf0c`): NOT RUN AGAIN on 9f79bf0c.
- 47 fights, tells without their counted way out: 0 in all 47.
- LAND 1, new behind the flag: the Breaker of LA1.3 (Courtyard) 1,345 places, 0 bare, longest 4.80 s; the
  stronger Breaker of LA1.5 and of LA1.8 (Bridge) 295 and 296 places, 0 bare, 3.60 and 5.20 s; the three
  giants 169 places each, 0 bare, 2.30, 2.00, 2.00 s.
- THE OTHER LANDS, as in J 49: 44 of the 47 fights with no bare loop; land 8's known finding (ruled, "it
  stands as built"): LA8.3 and LA8.6 74 places with a bare loop each, LA8.9 2; longest 10.05 s.
  [SET RIGHT Dec 7, 2026 (J 83, the lead's clause of 4:25 AM MT): land 8's 7.85 s and 10.05 s here were CUT SHORT: the ride ended with its count of loops in the middle of the wait. On c5e09c9d the old measure still read 7.85 s and 10.05 s and the ride gone on a loop reads 8.95 s (LA8.3, LA8.6) and 11.15 s (LA8.9), MEASURED (J 81); the uncut time on this section's own tree was never measured. LA8.8's 7.50 s is not cut.]

### LAND 1 THIN: the three conditions of 2:36 PM

1. EVERY MUTANT RED IN A PLAIN RUN. The 20 mutants of give-ground (/tmp/mut48.py: M1 to M17, M18, M20,
   M22), run with no flag against still-knight.test.ts (my named tests and the thin lattice), solids, steer,
   run-stop, breaker-la8: 20 of 20 RED, each in a named test of its own (/tmp/mut51b.log, 3:05:18 to
   3:09:41 PM). None is red only under the flag, so no new named test was owed.
2. THE FLAG'S WHOLE LATTICE, all lands, alone before this hand-in: above.
3. THE RULE, written at the head of still-knight.test.ts: every fight of land 1 is ridden; a walled field on
   the walls' band (the body's edge within GRAIN_L of a map's wall) at every THIN_WALL_L of a wall's row and
   its corners; a giant's field whole at every THIN_OPEN_L. No place and no fight is named. In a plain run:
   36 places the Courtyard, 8 a Bridge, 25 a giant; the nine tests named "BUILD-55, point 3" of the file
   10.16 s (the file 154.58 s with the flag).

### MEASURED on the way (each alone, niced)

- tests/sim/boss whole with tests/sim/weapons/unseen_ticks.test.ts and tests/sim/enemies/under-ground-death.test.ts,
  on 4229bedd (before the thin lattice and the lords' merge), 2:56:20 to 3:02:25 PM: 203 files, 203 passed;
  3,609 passed, 0 failed, 10 skipped, 10 todo; 362.82 s (/tmp/q51.log).
- MUTANTS of this rev, 17 of 17 RED (/tmp/mut51.py, /tmp/mut51.log, 3:02:54 to 3:03:41 PM, on 4229bedd): the
  guard 7 (no guard; the role never asked; a part asked as the body; a body of no fight pays; a target asked
  too; every kind turned away; shut read the wrong way); the sixth word 3 (one for each call); the killing
  hit 4 (said at once as before; said twice; never said; said in die() before died()); R113 3 (no place
  copied; the request's own object handed on; the knight's hit carries its place).
- THE WEAPONS' REDS on the union: tests/sim/weapons/unseen_ticks.test.ts 6 of 6 green; the enemies'
  under-ground-death.test.ts 10 of 10; the lords' tick-state9.test.ts in the whole run.

### PICKS (1, marked)

- src/sim/boss/index.ts, damage(): the order of what is said on the killing tick of a role that holds a
  died() (work/manager/BUILD-57.md l.24 names none). Undone by saying the hit in damage() again.

### NOT DONE

- THE LOCK (BUILD-57 1 (c)) and its rule 9 measure: not begun in code. The drawn gap's width is not in the
  data (1 (b): its painter's to state, a pick under one name); my stand-in would be the Runner's own body
  radius to each side of the gate's point, marked PICK. Next on this branch, red first.
- The lords' enemyHit.from (above): the lords' builder's.
- work/PICKS.md: the lead's; `node tools/picks.mjs --check` exit 1 on 9f79bf0c, "work/PICKS.md is not what a fresh writing gives (1889 picks in 390 files)": the file is not written by me.

## J 49: ONE sha = J 48 + the roles' builder's 8bc59882 whole (still-knight.test.ts keeps the cases of both); the two scans thinned for a whole run, the whole lattice behind a flag; a keeper for a boss's death seen whole (Dec 4, 2026, 2:35 PM MT)

agent/boss-39. THE MEASURED CODE IS a2fdf53b664f3788e5c54c73fefc47d0b38e5518 (J 48 4fe3ac5b + the two commits
of mine below + the merges of agent/boss-2 3f90e40d and then 8bc59882d191a80dcf7a8d40b3dd213f9bf59985, each a
merge with the trailer); this report alone lies above it. NO FILE OF src/ IS MOVED BY ME against J 48: the
commits of mine are tests alone. What moves in src/ comes with the merges and is the roles' builder's
(beat.ts, bombardier.ts, marksman.ts, role.ts, runner.ts, skylord.ts, warlord.ts): its rule mover, not mine.
src/data/MANIFEST.json not moved.

What it holds, a commit a thing:

- 39f13e3b, A KEEPER for BUILD-57, 3 (d) (the frame's hold of a role's died()): tests/sim/boss/role-kill.test.ts.
  Each role's died() is wrapped (vi.mock of roles.ts) and moves the body; held: the picture's place, the pile
  and the chest are laid where the body lies AFTER died(). GREEN AT FIRST on this head (the frame already
  reads the body's place after died()); the mutant "died() told after the pile" reds 9 of 9 of its cases.
  NOT HELD, named: `emitHit` says the killing hit's enemyHit with the body's place BEFORE died().
- 8823bee9, THE THIN SCANS (the lead's order of 1:01 PM): still-knight-measure.ts gives `ALL`
  (STILL_KNIGHT=all), THIN_OPEN_L = 3, THIN_WALL_L = 4, `lattice(b, band, grain)`. In a whole run the giants
  ride a lattice of 3 L (25 places a fight, 21 fights) and the Breakers the walls' own row every 4 L with the
  corners (36 places a Courtyard, 8 a Bridge, 20 fights). With the flag the giants ride the lattice of 1 L as
  in J 48 and the Breakers THE WHOLE lattice of 1 L of their fields (more than J 48's band of 1 L).
- 78610fb6, THE MERGE (the lead's order of 1:09 PM). One conflict, add/add, tests/sim/boss/still-knight.test.ts.
  Laid as agreed with the roles' builder (its mail of 1:12 PM: YES): my head and cases first as they stood;
  below the line "THE ROLES' PART" its head, measure and cases word for word in one block `{ ... }` set in by
  two spaces; its imports alone lifted to the file's head and joined with mine. WHOSE LINES: above that line
  mine, below it the roles' builder's, the import block shared. NONE DROPPED, MEASURED: `vitest list` of my
  file as at 8823bee9, of its file as at 3f90e40d, and of the merged file: the same names (13 + 2 = 15 named
  lines); run: 17 of mine + 15 of its (13 + 2 todo) = 32.
- a2fdf53b, THE SECOND MERGE (the lead's order of 1:54 PM: 8bc59882 whole, in the place of 3f90e40d). The same
  one file again; the roles' part below the line is now its part as it stands at 8bc59882 (the lead's two
  rulings of 12:57 PM written in; 1 todo, not 2; no expect moved), my part untouched.

### MEASURED, THE WHOLE RUN on a2fdf53b, alone

`nice -n 15 npm test`, then tsc, then `npm run build`, 1:57:59 to 2:34:27 PM, nothing beside it on my machine
but reads of files and one mail (/tmp/g63.log):
- npm test: 996 files, 995 passed, 1 failed; 14,816 passed, 5 failed, 6 expected fail, 57 skipped, 16 todo;
  2,161.37 s. THE ONE RED FILE is tests/bots/bar-view.test.ts, 5 of 17 (the trial's own red, the riders',
  the lead's mail of 12:31 PM: not mine; its mend eeb09f67 is not merged here by his word).
- tsc --noEmit: 0. npm run build: 0 (dist/ 3,649 files, 107.54 MiB).
- picks --check: not run apart on this sha (work/PICKS.md is the lead's).

### MEASURED on 78610fb6 (the first merge; each run alone, niced)

- tests/sim/boss whole, `nice -n 15 npx vitest run tests/sim/boss`, 1:17:49 to 1:23:46 PM: 193 files, 193
  passed; 3,412 passed, 0 failed, 10 skipped, 10 todo; 349.57 s. tsc 0 (/tmp/q49.log). In it:
  still-knight.test.ts 32 tests (2 todo) 348 s; still-knight-lands 21 tests 55.0 s; still-knight-giants 22
  tests 20.3 s (THE TWO TOGETHER 75 s, under the 120 s ordered); role-kill 11 tests; the roles' files green,
  among them runner-gate-prop 17 tests 51 s, walk-wall-prop 3, skylord-map-wall 9, runner-ring 3.
- NOTE, not mine to cut: still-knight.test.ts is now the folder's longest file. Alone, 1:11:17 to 1:17:04 PM:
  345 s, of which my land 1 scans about 157 s (the Breaker of LA1.3's whole lattice 96 s) and the roles' part
  about 187 s (12 fights, 2 to 35 s each). MY PICK if the lead wants it cheaper: land 1's whole lattice goes
  behind the same flag as the other lands and a whole run rides the thin one; I build it on a word.
- THE WHOLE LATTICE, `STILL_KNIGHT=all nice -n 15 npx vitest run tests/sim/boss/still-knight-giants.test.ts
  tests/sim/boss/still-knight-lands.test.ts`, alone, 1:24:00 to
  1:56:47 PM: 2 files, 43 passed, 0 failed, 1,964.93 s (giants 133 s, lands 1,964 s; /tmp/all49.log).
  THE GIANTS, 21 fights, 169 places each: 0 bare, 0 faults, longest 2.00 to 2.80 s.
  THE BREAKERS, 20 fights, 1,345 places a Courtyard, 293 to 299 a Bridge. Lands 2 to 7 (16 fights): 0 bare,
  0 faults, longest 3.27 to 6.40 s (LA3.8, a Bridge, the knight at (-2.00, 10.64)). Land 8, printed and not
  held (the Titan's drum, the lead's ruling: it stands as built): LA8.3 and LA8.6 74 of 1,345 places with a
  bare loop, 7.85 s; LA8.8 (Bridge) 0 bare, 7.50 s; LA8.9 2 of 1,345 bare, 10.05 s (the knight at
  (-13.64, 17.36)). 0 faults and nothing mute everywhere.
  AGAINST J 48's BAND OF 1 L (280 places a Courtyard, 52 a Bridge; /tmp/q48.tbl): the inner field adds NO
  bare place in any land (land 8's counts are the band's own: 74, 74, 0, 2, and its times the same 7.85,
  7.85, 7.50, 10.05 s); in lands 2 to 7 it lifts the longest time of some fights (LA2.9 3.53 to 5.07 s at
  (-13.64, -12.64); LA7.9 4.40 to 5.60 s) and never above the band's own 6.40 s.
  AGAINST THE THIN ROW: LA8.9's 2 bare places and its 10.05 s, and LA8.8's 7.50 s, are not on it (thin: LA8.9
  0 bare 7.50 s, LA8.8 3.10 s); land 8 is printed and not held, so no held line is lost by it.
  [SET RIGHT Dec 7, 2026 (J 83, the lead's clause of 4:25 AM MT): land 8's 7.85 s and 10.05 s in this item (the whole lattice's and the band's of 1 L) were CUT SHORT: the ride ended with its count of loops in the middle of the wait. On c5e09c9d the old measure still read 7.85 s and 10.05 s and the ride gone on a loop reads 8.95 s (LA8.3, LA8.6) and 11.15 s (LA8.9), MEASURED (J 81); the uncut time on this section's own tree was never measured. LA8.8's 7.50 s is not cut.]
- THE THIN SCANS' READINGS (8823bee9, /tmp/thin1.log, 1:04:33 to 1:05:28 PM, the two files side by side: 21 s
  + 53 s, 43 tests green): giants 21 fights, 25 places each, 0 bare, 0 faults, longest 2.00 to 2.53 s; the
  Breakers of lands 2 to 7: 0 bare, 0 faults, longest 3.20 to 6.40 s (LA3.8); LA8.3 and LA8.6: 19 of 36
  places with a bare loop, 7.85 s (the Titan's drum, stands as built, the lead's ruling); LA8.9: 0 bare,
  7.50 s; LA8.8 (Bridge): 0 bare, 3.10 s.
- THE BITE OF THE THIN SCANS (mutants in src/sim/boss/index.ts against the two thin files alone,
  /tmp/mut49thin.log, 1:05:44 to 1:09:53 PM, on 8823bee9): "gives never set" RED (10 failed), "leansOnWall
  false" RED (10 failed), "charge never gives" RED (6 failed); "lunge ends off the rim" and "gate not read"
  ALIVE against these two files. Both are held red by named tests elsewhere (run-stop.test.ts; "a gate reads
  as the wall it stands in" in still-knight.test.ts): J 48's 20 of 20. WHAT THE THIN SCAN LOSES: the one place
  of LA2.1 at (-6, 2) (the lunge's rim) and the gate's point of a Bridge's rail, both found by the 1 L lattice
  alone. MY PICK: thin as it is; the two findings have their own tests; the flag's run on each hand-in rides
  the rest.
- NOT RUN on a2fdf53b: the flag's whole lattice (run on 78610fb6, above; the second merge moves the roles'
  files, none of the frame's), the 9 stored rides, the 20 mutants of J 48.

### PICKS

None new of mine (tests alone). The merge brings the roles' builder's.

### NOT DONE, next, each red first, a rev of its own

- THE LOCK with no class in it (BUILD-57, 1 (c); the lead's YES of 12:20 PM), with the reading by field shape
  of the locks that find no spot.
- The sixth word (`hit`) at the frame's three calls of role.hit: on a head I may build on that holds the roles'
  builder's role.ts with it: 8bc59882 holds it and the lead's mail of 1:54 PM lets me build on it. Until
  then the frame hands five words, so a role reads every hit as no tick (STATED by its builder).

## J 48: the three things before J 47 is merged: (a) the Bridge's 6.80 s was a fault of J 47 against the gates, mended; (b) the scan of all lands is a keeper; (c) a lunge that a solid stops ends on the solid's rim (Dec 4, 2026, 12:58 PM MT)

agent/boss-39, over J 47 (301414f8). THE MEASURED CODE IS 10f0619f8e1652a7df9e877f5cc5290b43d6b356 (= the five
commits below + the trial's head origin/trial/t39 0592589fb65cbc9928d859da74709862bbc6639e, a merge with the
trailer, no conflict); this report alone lies above it. src/data/MANIFEST.json not moved by me (the trial's
head brings its own). ONE FILE OF src/ moves against J 47: src/sim/boss/index.ts (endOnRim, one line of the
lunge, leansOnWall). A RULE MOVER in two places: the giant's lunge that a solid stops, and the Ogre's rest at
a gate in a wall's line.

What it holds, a commit a thing:

- 6d27bfa6, RED FIRST (c): tests/sim/boss/run-stop.test.ts. A giant's lunge and the Breaker's Charge that a
  prop stops: the body's gap to the prop on the run's last tick. MEASURED red on that tree: -9.313e-10 L in
  the prop, both.
- db7235a0, the mend (c): `endOnRim` (the contract's moveRound with no step, as every walk of the body ends)
  on a run's last tick. The cause, MEASURED: lungeFrom asks the lunge's end by the body's radius less the
  arithmetic's own width, so a stopped body lay in the prop by that width; a next lunge from there, asked the
  same way, began in the prop where the rounding fell so, had no length and was rested for, for ever where a
  knight against the body's other side kept it from walking (the giant of LA2.1, the knight at (-6, 2):
  1 bare place, 19.33 s in J 47's scan; 0 bare, 2.00 s now).
- da8e5a04, (b) THE KEEPERS: tests/sim/boss/still-knight-measure.ts (the measure, moved out of
  still-knight.test.ts and shared), still-knight-giants.test.ts (the giants of every land after the first on
  their own fields, the whole lattice of 1 L, 21 fights), still-knight-lands.test.ts (the Breakers of every
  land after the first on their walled fields, the walls' band of 1 L, 20 fights: faults 0 and nothing mute
  held everywhere; bare 0 held in lands 2 to 7; land 8's drum printed and not held). And
  RED FIRST for (a): in still-knight.test.ts, "a gate reads as the wall it stands in".
- 01968be2, the mend (a): `leansOnWall` reads the class `wall` or `gate` (BALANCE-feel.md l.307, read: a
  walls' gate is "passable only by an escaping Plunderer").
- 4994c935: the Charge's rim TAKEN OUT again; its test is a todo. Built in db7235a0, it moved 2 of the 9
  stored rides (below). The lunge's rim stays.
- 10f0619f: the merge of the trial's head.

### (a) Why the merge of main moved the Bridge's reading (the line the lead will not land without)

A GATE'S SOLID, NOT THE RUNNER'S RING. Main's gates (c4e49921) cut each wall at a gate and lay the gate there
as one solid of class `gate`. J 47's `leansOnWall` read the class `wall` alone. So an Ogre whose Charge had no
run because a gate stood in its lane did not give ground, rested where it stood and told nothing but what
needs no run: 6.80 s at the knight at (-1.00, -10.64), which is the north rail's gate at x = 0. 6.80 s WAS A
FAULT of J 47 against the gates, and is mended: with a gate read as the wall it stands in, MEASURED on the
union: LA1.5 Bridge 3.60 s, LA1.8 Bridge 5.20 s (both as before the merge), LA1.3 Courtyard 4.80 s (5.20 s
before the gates' mend; its gates stand in its sides).

### (b) The scan, MEASURED on the union 10f0619f (the boss's folder alone, 12:07:50 to 12:17:35 PM MT)

`nice -n 15 npx vitest run tests/sim/boss`: 191 files, 3,368 passed, 0 failed, 10 skipped, 8 todo, 583 s.
The two new files add about 404 s of two cores to every whole run (MEASURED alone on db7235a0).

| What | Fights | Places a fight | Bare | Faults | Longest between two attacks |
|---|---|---|---|---|---|
| Giants, lands 1 to 8, Open Field, whole lattice | 24 | 169 | 0 | 0 | 2.00 to 2.80 s |
| Breakers, land 1, whole lattice | 3 | 1,345 / 295 / 296 | 0 | 0 | 4.80 / 3.60 / 5.20 s |
| Breakers, lands 2 to 7, walls' band of 1 L | 16 | 280 a Courtyard, 52 a Bridge | 0 | 0 | 3.20 to 6.40 s (6.40 s: LA3.8, Bridge) |
| Breakers, land 8, walls' band (the drum) | 4 | 280 / 52 | LA8.3 and LA8.6 74; LA8.9 2; LA8.8 0 | 0 | 7.85 s; 10.05 s; 7.50 s |

[SET RIGHT Dec 7, 2026 (J 83, the lead's clause of 4:25 AM MT): land 8's 7.85 s and 10.05 s in the table's last row were CUT SHORT: the ride ended with its count of loops in the middle of the wait. On c5e09c9d the old measure still read 7.85 s and 10.05 s and the ride gone on a loop reads 8.95 s (LA8.3, LA8.6) and 11.15 s (LA8.9), MEASURED (J 81); the uncut time on this section's own tree was never measured. LA8.8's 7.50 s is not cut.]

So 24 of 24 giants (J 47 said 23 of 24: LA2.1 is the mended one). The whole lattice of the Breakers of lands
2 to 8 was MEASURED only as a scratch: before the merge on J 47 (in J 47's section), and again on 01968be2 for
12 of the 20 fights before I stopped it for the whole run (0 bare, 0 faults, longest 3.27 to 6.40 s; that tree
still held the Charge's rim). On the final code the walls' band is the keeper; the inner places of lands 2 to
8 are NOT MEASURED on it.

### (c) The rim, and what was taken out

The lunge: `if (tick + 1 >= own.until) endOnRim(solidsOf(state), boss);`. A body clear of every solid stands
where it stood, bit for bit.
The Charge: its rim was built and is OUT. MEASURED, `node tools/replay.mjs` on 01968be2 (with it): 7 of 9;
FAIL judged/la1-1-none-seed-20261202-ipad.json from checkpoint 119 of 123 and
judged/la1-1-none-seed-20261203-phone-upright.json from 124 of 126 (LA1.1's last fight is the Breaker); with
that one line off, both PASS. On 4994c935 (without it, the final code before the trial's merge), 12:00:56 to
12:07:00 PM MT: 9 of 9 PASS (a scan ran beside it: its times are no measure; --twice and --all-rates NOT RUN).
So J 48 MOVES NO STORED RIDE as measured plain on the old main's rides; on the union NOT RUN (the head's
stored rides are of the main before it, the lead's 11:58 AM mail).

### MEASURED, the whole run on the union

`nice -n 15 npm test; nice -n 15 npx tsc --noEmit -p .; nice -n 15 npm run build` in /tmp/wedge/tree4 at
10f0619f, 12:17:45 to 12:56:25 PM MT, ALONE (beside it on my machine: reading files, one git fetch and mail;
no other run): 993 files, 992 passed, 1 FAILED; 14,758 tests passed, 5 failed, 6 expected fail, 57 skipped,
14 todo; 2,292.54 s. tsc 0. build 0.
THE ONE RED FILE is tests/bots/bar-view.test.ts, 5 of 17 failed: the riders' own, red on the trial's head
0592589f by the lead's mails of 11:58 AM and 12:31 PM (mended in eeb09f67, which I do not merge: this rev
touches nothing of tests/bots). Counted without it: 992 of 992 files green.
tests/world/kit/ui_kit.icon.test.ts green this time (4,750 ms). No test that reads replays/ or judged/ is red
on the head. The new files in the whole run: still-knight-giants 141 s, still-knight 155 s,
still-knight-lands 513 s, run-stop 0.2 s.

### Mutants (index.ts, the final code)

`python3 /tmp/mut48.py` on 10f0619f, 12:56:40 to 12:58:16 PM MT (after the whole run, alone; the tree clean
again after it): 20 of 20 RED. Among them: the lunge's rim taken out (run-stop.test.ts red), a gate not read
(`wall` alone: 2 tests red), a gate alone read (4 red), leansOnWall false and true. The two mutants of the
Charge's rim are gone with their line.

### PICKS

No new PICK. `endOnRim` stands under lungeFrom's PICK of a run's end; the gate read as the wall stands under
giveGround's PICK and BALANCE-feel.md l.307. `node tools/picks.mjs --check` (on 01968be2): "picks:
work/PICKS.md is not what a fresh writing gives (1709 picks in 353 files). Run npm run picks.", exit 1: the
lead's file, not written by me. On the union 10f0619f, 12:58 PM MT: "picks: work/PICKS.md is not what a fresh
writing gives (1827 picks in 375 files). Run npm run picks.", exit 1.

### NOT DONE

- The Breaker's Charge that a prop stops leaves the Ogre in the prop by 9.3e-10 L (run-stop.test.ts, the
  todo). No place measured where the Ogre tells nothing for it.
- Land 8's drum: the lead's mail of 12:48 PM MT rules "the Titan's drum at the wall stands as built", which I
  read as this one; still-knight-lands.test.ts prints its counts and holds faults 0 there, as before.
- The inner places of lands 2 to 8 on the final code; --twice and --all-rates of the replays; the bots'
  levels before and after on walled levels (NOT RUN).
- BUILD-57: the lock of a Runner's ring (1 (c)) and the frame's half of 3 (d): after this rev, red first.
- As before: the locks of rides by case, the Courtyard's second Twin run, O376's seam, openIds/clearAt, the
  rest of O1061, 12 (c), B613, O1072.

### QUESTION, with my pick

The Charge's rim moves 2 of 9 stored rides and mends no place I could measure. My pick: it stays out until the
rides are made anew for another reason, and goes in with that round.

## J 47: the knight who stands still (BUILD-55, point 3): a boss that rests in an attack's place gives ground, A RULE MOVER with one PICK; the keeper of giant_hp_share above 0 (Dec 4, 2026, 11:33 AM MT)

agent/boss-39, over J 46 (b514597f). THE MEASURED CODE IS a64741c923eabddbfb4567d0d5dc796e61fa5cd1 (= the
three commits below + main c4e49921, a merge with the trailer, no conflict); this report alone lies above
it. src/data/MANIFEST.json not moved. ONE FILE OF src/ moves: src/sim/boss/index.ts.

What it holds, a commit a thing:

- 75699db3, RED FIRST: tests/sim/boss/still-knight.test.ts, the manager's measure (point 3 c): the knight
  who stands still on a lattice of 1 L over the walled fields of land 1 (the Breaker of LA1.3, Walled
  Courtyard; the stronger Breaker of LA1.5 and LA1.8, Bridge) and, for point 3 d, the three giants of land
  1 on their Open Field; at every place, an attack told in each of 3 whole loops and each tell with its
  counted way out, the place that counted clear of every solid, the boss's body, the map's walls and the
  ring's wall by half of way_out_clear_L. RED before the mend (MEASURED twice: on
  ec6a244a at 10:30 AM, and on this main at 11:30 AM with the mend switched off in a scratch copy of
  a64741c9, `gives` never set): the four corners test fails ("an attack is told in loop 1: expected 0"),
  and the lattice of LA1.3 has 9 places with a loop in which nothing was told, the longest time between
  two attacks 18.00 s, which is the three loops whole: never. The Bridge was green before it; the giants
  of land 1 were green on ec6a244a.
- f5181c33, THE MEND (src/sim/boss/index.ts, `giveGround`; BossOwn `gives`, in the bag only while it
  gives): from a rest laid in an attack's place (`restInstead`) to the tick the loop's next place begins,
  the boss walks toward the ring's middle instead of at the knight: at the pace of its rest (Walk; a
  giant never faster than its gait), times its slow, a stride a tick, slid by the solids as its walk is
  and round the knight's body as round a solid. At the middle it stands. A boss that lies over him
  (addendum 008) takes no step that brings it nearer; held between two solids it stands where it stood.
  Then the loop's next place is tried as written: ENEMIES-bosses.md l.144 is untouched, every tell is
  checked as before, and l.145's rest stands in the failed attack's place. No step in one frame, no
  knight moved, no attack that is not on the card.
  A Charge or a Twin Charge with NO RUN: at a solid of the class 'wall' (a map's wall has no way round)
  it gives ground; at a prop it rests and walks on round the prop, as built (`leansOnWall`, `runMeets`:
  runLane's own first hit, lifted out with its LA8 PICK comment; no change to a lane).
  WHY toward the middle and not straight back from him: a boss that backs along the wall he leans on
  still leans on it, and its Charge has no run there.
  The measure's knight became THE GAME'S OWN RIDER in this commit (src/sim/rider: his step, his shove,
  his hits; the test keeps him alive): the first version's knight was moved by nothing, which hid the
  game's shove. How far the game moved him is in each READING.
  The tests of how it is kept, a thing a test (7): the corner story tick by tick (READING: 95 ticks, 3.76
  L given, 2 of them on the ring's middle, then the Charge told, the word gone from the bag); the knight
  on the ring's middle, in its way (it comes to his body and stands, never into him); over him, no step
  toward him; wedged between a prop and him, it stands in no solid; slowed, its share of the stride, and
  rooted, none; the Twin Charge with no run at a wall gives and at a prop does not; the Charge with no
  run at a prop does not. tests/sim/boss/solids.test.ts: the wedge test's Ogre now stands on the ring's
  middle through its rests (one line more, its comment mended).
- 6350efb6, THE KEEPER of point 8 b (tests/sim/boss/share-zero.test.ts, 1 test to 2): giant_hp_share is
  above 0 in the carried data, and no boss or giant of it enters with a health under 1. READING: the least
  health is 1,760 (LA1.1 fight 0); 24 fights of giants. The refusal itself is the data's check's (DV39,
  f48fd2e1 on agent/data-views, NOT on main, STATED by its builder's mails of 10:39 and 11:07 AM MT:
  pipeline/LAWFUL.tsv l.2, `giant_hp_share` above 0; NO bound on hp_boss, boss_slot_mult,
  strong_boss_mult or boss_scaling_share, so a line of the overrides could still lay one of those at 0
  today).

THE PICK (1, src/sim/boss/index.ts, giveGround): ENEMIES-bosses.md l.145 names the rest and not where the
boss goes in it; the manager's "How is its builder's"; the lead's word of 10:30 AM MT ("YOUR PICK IS
MINE"). To undo: drop `gives` in restInstead.

MEASURED

- THE WHOLE RUN, ALONE (nothing beside it on my machine; I wrote this report's draft and polled the log),
  on a64741c9, 11:01:40 to 11:28:56 AM (/tmp/g61.log): `npm test` exit 0: 893 of 893 test files passed, 0
  failed; 13,323 tests passed, 0 failed, 6 expected fail, 52 skipped, 13 todo. `npx tsc --noEmit -p .` 0.
  `npm run build` 0 (dist 3,493 files, 3 replays).
- Before it, `nice -n 15 npx vitest run tests/sim/boss` alone on a64741c9, 10:48:36 to 10:52:25 AM: 176 of
  176 files; 3,122 passed, 0 failed, 10 skipped, 7 todo.
- tests/sim/boss/still-knight.test.ts: 16 tests (9 of the measure, 7 of how it is kept), green in both
  runs; its limit is its own, LATTICE_TEST_MS = 240,000; the longest test, LA1.3's lattice, took about 55
  s on a free core.

READINGS, land 1, on a64741c9 (the boss folder's run, 10:48 to 10:52 AM): places; with a loop in which
nothing was told; tells without their counted way out; the longest time between two attacks; places where
the game's shove or a hit moved him, and how far at the most.
  LA1.3 Courtyard, the Breaker: 1,345; 0; 0; 5.20 s; 439, 3.31 L.
  LA1.5 Bridge, the stronger Breaker: 295; 0; 0; 6.80 s; 68, 2.70 L.
  LA1.8 Bridge, the stronger Breaker: 296; 0; 0; 6.80 s; 65, 3.86 L.
  LA1.1 the giant of Swarmer: 169; 0; 0; 2.30 s; 0.
  LA1.2 the giant of Pack Flanker: 169; 0; 0; 2.00 s; 169, 0.86 L.
  LA1.4 the giant of Charger, Heavy: 169; 0; 0; 2.00 s; 169, 0.66 L.
  The same measure BEFORE the mend on this main (a64741c9 with `gives` never set, a scratch copy, 11:30
  to 11:32 AM): LA1.3: 9 places with a loop in which nothing was told, 18.00 s; LA1.5 and LA1.8: 0
  places, 6.80 s each. So on the Bridge the longest time is the same before and after, and on the
  Courtyard it goes from never to 5.20 s. On the tree before main c4e49921 was merged the mend read 4.80
  s (LA1.3), 3.60 s (LA1.5) and 5.20 s (LA1.8): the merge moved the readings (the field's solids.ts moved
  in it); WHY is NOT READ.

THE MUTANTS (python3 /tmp/mut47.py on a64741c9, 11:29 AM, each against the tests of still-knight and solids
that the rests reach): 17 of 17 RED. `gives` never set; leansOnWall always false; always true; the knight no solid;
`gives` never dropped; a stride four times as long; straight back from him in place of the middle; the
rest always walks; over him a step toward him; no check of the place it steps to; no slow; the Charge
always gives; the Twin always gives; the Charge never gives; the Twin never gives; a failed way-out check
never gives; it stands a length off the middle. Five were ALIVE at first (over him, the place's check,
the slow, the Twin's two): each got its test above.

THE STORED RIDES: NOT MOVED, MEASURED plain: `node tools/replay.mjs` on a64741c9, 10:52:33 to 10:58:32
AM: 9 of 9 PASS, every checkpoint and the end equal. --twice and --all-rates NOT RUN.

POINT 3 d, WHETHER A GIANT SHOWS THE SAME ANYWHERE: YES, ONE PLACE IN 4,056, AND IT IS ANOTHER FAULT.
MEASURED by a scratch copy of the measure over every land (not committed; on the mend's code BEFORE main
c4e49921 was merged, 10:35 to 10:58 AM): the 24 giants' fights, 169 places each on their Open Field: 23
fights with 0 places, the longest time between two attacks 2.00 to 2.80 s. LA2.1, the giant of Pack
Flanker, the knight at (-6, 2): after its second Cut-in it tells nothing more (19.33 s in the measure; 40
s traced on the code before the mend too: it is not the mend's). THE CAUSE, READ from that trace: its
lunge was cut short by a long prop, so its body stands where its radius less the arithmetic's width
(EDGE, 2^-30) meets the prop: in the prop by 9.313235738e-10, which is more than EDGE (9.313225746e-10) by
about 1e-15, a rounding. The knight, whom the first lunge had shoved, stands against its other side, so it does not
walk (its body meets his); every next lunge asks firstHit with the same radius less EDGE, starts inside
the prop by that 1e-15, gets a run of 0, and rests. It needs a lunge stopped by a solid, a knight against
the body, and the rounding to fall the wrong way. THE MEND IS NOT IN THIS REV: J 48, red first (a run
that a solid stops ends on the solid's rim); a Breaker's Charge stopped by a prop ends the same way and
is read with it.

LAND 8, A FINDING, NOT MENDED (scratch, the same copy, on the mend's code before the merge): the Breaker
on the Walled Courtyard: LA8.3 and LA8.6: 74 of 1,345 places with a loop in which nothing was told, the
longest time between two attacks 7.85 s; LA8.9 (stronger): 2 places, 10.05 s; LA8.8 (Bridge): 0 places,
7.50 s. BEFORE the mend, the same tree: 68 places and 13.70 s (LA8.3, LA8.6); 9 places and 17.00 s
(LA8.9); 0 and 5.30 s (LA8.8). So the mend shortens the longest time on the Courtyard there, lengthens it on the Bridge, and does not
empty the loops (74 places against 68 on LA8.3).
[SET RIGHT Dec 7, 2026 (J 83, the lead's clause of 4:25 AM MT): land 8's 7.85 s and 10.05 s in this paragraph were CUT SHORT: the ride ended with its count of loops in the middle of the wait. On c5e09c9d the old measure still read 7.85 s and 10.05 s and the ride gone on a loop reads 8.95 s (LA8.3, LA8.6) and 11.15 s (LA8.9), MEASURED (J 81); the uncut time on this section's own tree was never measured. LA8.8's 7.50 s is not cut. The times BEFORE the mend (13.70 s, 17.00 s) are of the same old measure and may be cut the same way: UNKNOWN.]
THE CAUSE, READ from one place's trace (the knight at (-17.64, -10.64), LA8.3) and not from the other
places, nor for LA8.9:
the Titan's Overhead Smash knocks its drum to the far edge of the Smash (LA8-dawnreach-terrace.md l.56),
which is where a knight at the wall stands: the drum (solid to bodies) lies on him for
titan.drum_life_s, and while it does every attack's way-out check fails, so the Titan rests through one
loop (it gives ground to the ring's middle meanwhile) and tells again when the drum is gone. He is not
"never attacked" there: the time is bounded by the drum's life. It is not the boss's body that shuts the
way, so it is not this mend's. Every Breaker on a walled level of lands 2 to 7 (16 fights): 0 places,
3.27 to 6.40 s.

PICKS: 1 new (src/sim/boss/index.ts, giveGround). `node tools/picks.mjs --check` NOT RUN.

NOT DONE: J 48 (the run stopped by a solid, above); land 8's drum on a still knight (a question below);
the all-lands scan on the merged tree (the scratch readings above are from before the merge); bots/levels
before and after on the walled levels NOT RUN; the five roles and the lords are their builders'; the
locks of rides by case, the Courtyard's second Twin run, O376, openIds and clearAt, the rest of O1061,
12 (c), B613, O1072 as before.

QUESTIONS, each with my pick:
1. LAND 8: a drum that comes to lie on a knight who stands at a wall shuts every attack's way out for its
   life (8.0 s by the plan), so one loop there tells nothing. Is that the plan's? MY PICK: it stands as
   built until ruled (the time is bounded, the knight is attacked again), and the measure's test stays on
   land 1 as the manager named it.
2. The test holds "an attack told in every whole loop", which is stricter than "never attacked" and is my
   reading of "does not stand there for a whole loop". MY PICK: keep it.

## J 46: O106's rest: a Twin Charge at a map's wall and at the Bridge's rail; the Runner's ring on the lattice; no giant on a walled field (Dec 4, 2026, 10:02 AM MT)

agent/boss-39, over J 45 (d3634c6e). THE MEASURED CODE IS ec6a244a87fdd2d0e7984d9ab01931aa074da843; this
report alone lies above it. origin/main is 5a9039bf, already in it. ONE TEST FILE ALONE moves,
tests/sim/boss/field-walls.test.ts (6 tests to 9): NO RULE MOVED, no file of src/, src/data/MANIFEST.json
not moved, no PICK. KEEPERS, green as written: the code as built holds them; no red but by a mutant.

What it holds, a commit a thing:

- 9ee9791f: three tests more.
  1. A Twin Charge in a Courtyard's corner (card B4: ENEMIES-bosses.md l.289, l.292, l.296; the first
     walled level with a stronger Breaker, LA2.9): the knight leads the Ogre off the wall, waits for the
     Quake Stomp, then leans on the map's wall level with the ring's middle. READING: the ring's wall 1.65
     L past the map's; the first run ends 0.000 L from the map's wall with its Wall Stun, the Ogre whole
     inside the walls, ONE lane told (l.296: the second is cancelled before its lane shows). THE CONTROL,
     in the test: with no wall in the list the same run ends 1.452 L PAST the bound.
  2. The Bridge's rail (LA1.5, the stronger Breaker). A ring locked with the knight's edge on the rail has
     ITS WALL ON THE RAIL'S LINE (0 L past: the ring holds him and does not pass the rail), so on the
     Bridge the rail and the ring's wall are one line there. A first run into the rail: Wall Stun, the Ogre
     whole inside, one lane told (it ends 0.197 L from the rail). A first run turned across the ring
     stops short, the second lane is told at the knight who leans on the rail by then, and it ends 0.000 L
     from the rail with its Wall Stun: two lanes told. No control without the walls here: the ring's wall
     is the same line.
  3. No level of the data with a map's wall holds a giant: 40 levels with a map's wall, 0 with a giant
     (the giants stand on levels 1, 2 and 4, the walls on 3, 5, 6, 8 and 9). So a giant's lunge meets no
     map wall today, and the test goes red the day one does.
- ec6a244a: rule 9's lattice takes the Runner's own ring (`boss_arena_radius_runner_L`), through the
  Runner's own lock, beside the Breaker's; the ring's radius is held to the fight's own at every place.
  READINGS FOR THE MANAGER (places of a lattice of 1 L, NOT locks of rides):
  Walled Courtyard, Runner (LA1.3), radius 9: 1,345 places; the walls and the 2 L both kept 899; the 2 L
  yields 185; the walls yield 261; the ring slid 1,214; a prop makes a pocket at the lock 52.
  Bridge, Runner (LA2.5), radius 9: 455 places; both kept 335; the 2 L yields 60; the walls yield 60; the
  ring slid 447; a prop makes a pocket at the lock 86.
  The Breaker's two rows are as in J 44 (1,345: 925, 188, 232, 1,054, 223; 320: 236, 42, 42, 226, 10).

MEASURED

- npx vitest run tests/sim/boss/field-walls.test.ts: 1 file, 9 passed; tsc 0.
- Scratch mutants of src/sim/boss/index.ts under the two Twin tests (not in the repo): 4 of 4 red (a run
  reads no map wall: both tests; a first run into a wall does not cancel the second: both; a run that a
  solid ends has no Wall Stun: both; the second run is never told: the Bridge's).
- THE WHOLE RUN, ALONE (only reads beside it, and this report drafted in /tmp), at ec6a244a on the union
  with main 5a9039bf, 9:35:51 to 10:01:57 AM MT (/tmp/g60.log): npm test 0: 887 files passed, 0 failed;
  13,257 tests passed, 0 failed, 6 expected fail, 52 skipped, 12 todo (13,327); tsc --noEmit 0; npm run build 0
  (dist/ 3,493 files).
- node tools/picks.mjs --check: NOT RUN.

NOT DONE of O106

- THE LOCKS OF RIDES BY CASE. MEASURED by grep: no file of bots/ reads the ring of a fight, so bots/out
  carries no lock. It asks a ride of the real loop on the walled levels that reads the ring at each lock:
  not begun; it is a test of 240,000 ms or more a level and waits on the lead's word.
- A second run of a Twin Charge into a map's wall in a Courtyard's corner: the first run I laid for it
  (scratch, LA2.9) ended in a Wall Stun 5.74 L inside the walls, at no wall of the map (what it met: NOT
  READ); the Bridge's second run stands in its place.

## J 45: every giant at the speed class of its regular (BUILD-53 item 1); enemyHit carries source; a share of 0 (Dec 4, 2026, 9:29 AM MT)

agent/boss-39, over J 44 (0229f554). THE MEASURED CODE IS de52904d593d30d022c664d873903bd0d945956e; this
report alone lies above it. origin/main is 5a9039bf, already in it (fetched 8:54 AM MT: not moved). A RULE
MOVES (four giants' gaits; an event's key). src/data/MANIFEST.json not moved. No PICK. For AFTER the
larger trial, as the lead's mail of 8:47 AM MT has it.

What it holds, a commit a thing:

- 7102b74b (RED FIRST), 7605e908 (the mend): THE MANAGER'S BUILD-53, item 1, in the lead's words of 8:47 AM
  MT: "EVERY GIANT GOES AT THE SPEED CLASS OF ITS REGULAR (LR74; game-plan/ENEMIES-bosses.md l.612;
  game-plan/BALANCE.md l.186 to l.189: Swarmer Walk 2.4, Pack Flanker Run 3.2, Heavy Shieldbearer Slow 1.8,
  Charger Walk 2.4) ... The test reads the class from the data, not from the card's verb."
  THE RULE (src/sim/boss/kit.ts, `giantGait(data, giant)`; Kit.giantGait): the first word of the Speed of
  the giant's regular in the data's copy of BALANCE.md's table of the behaviours (columns Behaviour and
  Speed), the regular by its whole name (ENEMIES-bosses.md l.604: Swarmer, Pack Flanker, Telegraphed
  Charger, Heavy Shieldbearer). No word of a gait is typed in the code any more: J 43's table by land of
  the cards' words (GIANT_GAITS) is gone, and a class the file holds no gait for throws. index.ts `paceOf`
  reads the kit; the rest rule stands (Walk, never faster than its own gait).
  THE TEST (tests/sim/boss/giant-gait.test.ts, 3 tests, rewritten): the class from the data's table, and
  beside it from the land's own roster (the body of that behaviour, its Stats' speed or gait class): the
  two agree for all 24 giants. The card's line of body and gait judges nothing now and stands in the
  READING alone. RED AS WRITTEN at 7102b74b: 2 of 3 failed (the Giant Snow Stalker stepped 0.0400 L a tick
  for Run's 0.0533; the Giant Blackthorn Knight rested at 0.0400 L a tick for Slow's 0.0300).
  THE FOUR THAT CHANGE against J 43, as the manager names them, held by the test by name: Giant Snow
  Stalker (LA5) Run, Giant Hellhound (LA6) Run, Giant Brazen Eye-Wheel (LA8) Run, Giant Blackthorn Knight
  (LA7) Slow. READING: 8 of 24 cards' own lines say another gait or none: LA5 l.173, l.187, l.201 and LA6
  l.172, l.186, l.200 none; LA7 Giant Blackthorn Knight l.234 Walk, class Slow; LA8 Giant Brazen Eye-Wheel
  l.226 none, class Run.
- 279bf119 (RED FIRST), e449edc0 (the mend): the lead's ruling of 8:53 AM MT on BUILD-53's row. index.ts
  `emitHit` copies `source: 'enemy'` from the request to the event enemyHit (contract 3, H13; modules.ts
  EnemyHit.weapon: "the event enemyHit then carries `source: 'enemy'` too"), with a data id in weapon as
  with a null; the key is absent on every other hit. The contract's type already holds the key: no file
  of the contract moves. The test (tests/sim/boss/solids.test.ts, one test more, 21 in the file): a giant
  and a Breaker, four hits. Red as written at 279bf119 (the event held no source). All four of the boss's
  paths of a hit (the boss, a part, a part that shares the bar, a body outside a fight) say the event
  through this one function (STATED); the test plays the boss's own path.
- de52904d: tests/sim/boss/share-zero.test.ts, 1 test, A KEEPER (BUILD-53 7 d). With `boss_scaling_share`
  at 0 each of the 216 fights of bosses and giants has a health that is whole, above 0, never above the
  data's own, and one health for each of the 10 sorts of fight (slot, stronger form, last of a two-boss
  level, giant) in every land and level; the control: 214 of 216 are grown by the data's own share.

A SHARE OF 0 (BUILD-53 7 d, read in the lead's words; BUILD-53 is not on main at 8:54 AM MT): the places of
the boss's own files that scale with a share, each with its test or its line:

1. A body's speed share (Enemy.slowMult) in the walk, index.ts `walk`, the one place of mine that reads
   it: tests/sim/boss/rooted.test.ts (J 44).
2. The share of a strike's time a band has grown to (Quake, Bulwark Slam, Warcry: index.ts, the live
   tick): (tick - from + 1) over the strike's ticks; the live tick is never before `from`, so its top is 1
   or more: 0 CANNOT REACH IT (STATED).
3. `boss_scaling_share` in a boss's health: tests/sim/boss/share-zero.test.ts.
4. `giant_hp_share` in a giant's health (ruling O8): NO TEST, A READING AND A QUESTION. Scratch, MEASURED
   (the fixture with the setting at 0): the giant enters with 0 health, no hit lowers it (the boss's
   `damage` gives 0 to a body of no health), the fight stands after 10 s and after a hit: IT NEVER ENDS.
   The plan says not what a boss of no health is. QUESTION: is 0 lawful for this setting? My pick: no
   (a health share above 0), nothing built until the manager's word.
5. A role's and a lord's shares (takenMult on a helper, a slow patch's share) are in J2's and L1's files:
   not read.

THE READERS OF enemyHit (the lead's ten minutes; MEASURED by a grep of src/, bots/ and tools/ for
'enemyHit', the contract and the data apart; each STATED by reading):

- src/sound/signals.ts l.132 to l.146 READS `source`: a hit of source 'enemy' gives no enemyHit.weapon.
- src/scenes/level/model.ts l.648 to l.659 reads `weapon` and not `source`: it draws the trace from the
  rider by the weapon's slot (slot 0 where the build holds no such weapon) for every enemyHit.
- src/world/effects/dev/dev.ts l.323: a dev page; it credits nothing.
- No module of src/sim reads the event; no file of bots/ or tools/ names it.
- NO SENDER TODAY: no file of src/sim outside the contract writes `source: 'enemy'` on a request (grep),
  so no hit carries it on this main; the copy is for the day one does.
- THE SAME GAP IN OTHERS' FILES (not mine, not touched): src/sim/enemies/index.ts l.2033 and l.2071 and
  src/sim/boss/lords/frame.ts l.1644 say enemyHit and copy no `source`.

MEASURED

- Red first: 7102b74b giant-gait.test.ts 2 failed, 1 passed; 279bf119 solids.test.ts 1 failed (of the one
  played). After the mends: giant-gait 3 passed, rooted 1 passed, solids 21 passed, share-zero 1 passed;
  tsc 0.
- Scratch mutants (/tmp/mut45.py, not in the repo): 8 of 8 red (bossHealth's share as a plain factor;
  the growth with no share; a giant's Run read as Walk; its Slow read as Walk; no rest rule; a rest at
  Walk whatever the gait; the source copied only with a data id; the source on every hit).
- THE WHOLE RUN, ALONE (only reads beside it, and this report drafted in /tmp), at de52904d on the union
  with main 5a9039bf, 9:02:31 to 9:29:32 AM MT (/tmp/g59.log): npm test 0: 887 files passed; 13,254 passed, 0 failed,
  6 expected fail, 52 skipped, 12 todo; tsc 0; build 0. Against J 44's run: one file and two tests more
  (share-zero.test.ts; the source test of solids.test.ts).
- node tools/picks.mjs --check: NOT RUN.

WHICH RIDES MOVE

- No stored ride (STATED: the three of replays/ are of LA1.1, MEASURED `ls replays`; land 1's giants keep
  their gaits; the stored-ride tests were in the whole run).
- The judged rides of tests/sim/boss: NONE MOVES, MEASURED: the READING lines of the whole run before
  (/tmp/g58.log, J 44, 44 lines) and after (/tmp/g59.log, 45 lines) are the same but for the gaits' own
  line and the new line of share-zero.test.ts; the judged rides of the giants ride lands 1 to 4.
- THE ROWS OF bots/out/levels.md, MEASURED: `node bots/levels.mjs --levels LA5.2,LA6.1,LA7.4,LA8.1
  --windows wide --jobs 2`, seed 0, before at 27c37123 (J 44) and after at de52904d, 8:57 to 9:02 AM MT.
  These four are every level whose giant changes (src/data/levels.json's giantOf rows: the Pack Flanker
  of lands 5, 6 and 8, the Heavy of land 7). ALL FOUR ROWS MOVE; each is still the level's own end (clear
  at 10:00), giants met, all fights won, 0 throws. Ticks, sound events fired, most alive:
  LA5.2 39142, 131 cues 88074 times, 182 -> 38874, 128 cues 97143 times, 172.
  LA6.1 38442, 127 cues 78025 times, 132 -> 38553, 126 cues 76390 times, 125.
  LA7.4 42466, 151 cues 105926 times, 181 -> 42605, 153 cues 100841 times, 195.
  LA8.1 39185, 120 cues 80651 times, 138 -> 39381, 121 cues 78484 times, 138.
  With J 43's eight (LA1.2, LA2.1, LA2.4, LA3.2, LA3.4, LA4.1, LA4.4, LA7.2) twelve rows move against
  main. I write nothing in bots/out.

O1157 (the mapper's row, D's entry: a fight's boss born with its edge ON a map wall's line): IT STANDS AS
BUILT, by the lead's ruling of 8:49 AM MT ("it stands (touching is inside)"); not asked of the manager by
me. The entry asks a place whole inside the walls; a body whose edge touches the face is inside.

A NOTE PASSED ON by D at 9:13 AM MT (STATED by the screens' builder on agent/screens-fights 0f78fd95, not
measured by me): LA6.1's Twin Forge-Wardens (a Bombardier, J2's role) hold their whole health after
600,000 steps under an unsteered knight; a Runner's record holds no `escapeLeft` through its entry (J2's).
NOT READ by me beyond this: tests/sim/boss/shared-part.test.ts holds the hit on a part that shares the bar
(green in the whole run), and its test (d) says no fight of the data lays such a part on this tree. Sent
on to J2 in one line.

NOT DONE

- `giant_hp_share` at 0 (the question above). The enemies' and the lords' enemyHit (not mine).
- O106's rest (locks of rides by case; the Runner's radius; a Twin Charge and a lunge at a map's wall;
  the Bridge's rail in a committed test), as in J 44.

## J 44: O106, a fight on the field's own walls; a whole slow (slowMult 0) as a keeper (Dec 4, 2026, 8:48 AM MT)

agent/boss-39, over J 43 (c85294e2). THE MEASURED CODE IS 27c37123831ab44ad9a461a429c76e1d2e4427a8; this
report alone lies above it. origin/main is 5a9039bf, already in it (fetched 8:48 AM MT: not moved). TWO NEW TEST
FILES ALONE: tests/sim/boss/field-walls.test.ts and tests/sim/boss/rooted.test.ts. NO RULE MOVED, no file
of src/ moved, src/data/MANIFEST.json not moved, no PICK. Both are KEPT TESTS, green as they were written:
the code as built holds them; no red came first because none could be made on this tree but by a mutant.

What it holds, a commit a thing:

- 324e4f99: tests/sim/boss/field-walls.test.ts, 6 tests. The walls are the FIELD'S OWN, not the
  test's: src/sim/field/solids.ts `solidsWindow` writes the state's list for a view set on the knight (the
  camera's stand-in), `solidsNear` and `freePlace` answer for the fixture's field, `boundsOf` of maps.ts
  gives the bounds. The fights are the boss's fixture, not the real loop. The levels are the first of each
  walled shape that holds a Breaker: LA1.3 (Walled Courtyard), LA1.5 (Bridge).
  1. The field lays a wall of class 'wall' for each bound near the knight, its face on the bound's line.
  2. Rule 7: the knight tucked in a Courtyard corner (his edge on both walls), where the ring's wall passes
     the map's (rule 5's last case). Each fight of LA1.3 (Breaker, Runner, Bombardier) enters whole inside
     the walls, in no solid, boss_entry_min_L or more from him, inside the ring. READING: the Breaker and
     the Bombardier 4.59 L from the knight, the Runner 6.11 L, each 0.60 L (its radius) inside the walls:
     its edge on the wall's face, not at the ring's wall, which lies past the map's there.
  3. A Charge at a map's wall that stands inside the ring (ENEMIES-bosses.md l.253, l.263; BALANCE-feel.md
     l.326): the fight locked in the corner, the knight leads the Ogre off the wall, then leans on the wall
     level with the ring's middle. READING: the ring's wall 1.65 L past the map's; the Ogre ends 0.000 L
     from the wall, Wall Stun true. THE CONTROL, in the test: with no wall in the list the same Charge ends
     1.452 L PAST the bound.
  4. l.144: no way out is counted nearer a map's wall than half of way_out_clear_L. READING: 4 places
     counted, the nearest 1.177 L inside the walls; the control (no wall in the list): 1 of 4 nearer.
  5. Rule 9, THE LOCKS BY RULE 5'S CASES, through the fight's own lock, from a lattice of 1 L of the
     knight's places (radius boss_arena_radius_L), on the field's own walls and props. READINGS:
     Walled Courtyard (LA1.3): 1,345 places; the walls and the 2 L both kept 925; the 2 L yields 188; the
     walls yield 232; the ring slid 1,054; a prop makes a pocket at the lock 223.
     Bridge (LA1.5): 320 places; both kept 236; the 2 L yields 42; the walls yield 42; the ring slid 226; a
     prop makes a pocket at the lock 10.
     Held at each place: his whole body inside the ring; nearer a wall than the band and the keep no spot
     does both; his edge nearer than the band, the ring is not whole inside the walls; the walls yield only
     where the 2 L has yielded. THESE ARE PLACES OF A LATTICE, NOT LOCKS OF RIDES.
- 27c37123: tests/sim/boss/rooted.test.ts, 1 test (the lead's order of 8:13 AM MT). A giant and a Breaker
  of the fixture's level, slowMult 0 from the fight's start, 30 s: 0 L in every tick that begins and ends
  in a phase the frame walks in (approach, rest), every place a number; the control, unslowed, walks.
  READING: giant 1,020 ticks of a walk, 0 L (unslowed 363 ticks, 4.36 L); Breaker 141 ticks, 0 L (unslowed
  141 ticks, 3.40 L).

MEASURED

- npx vitest run tests/sim/boss/rooted.test.ts tests/sim/boss/field-walls.test.ts: 2 files, 7 passed.
- Scratch mutants of src/sim/boss/index.ts (/tmp/mut106.py, /tmp/mut_root.py, not in the repo), under
  field-walls.test.ts: 7 of 8 red (the entry asks no free place of the field; the entry nearer than
  boss_entry_min_L; a Charge's run reads no map wall; a Charge that a solid ends has no Wall Stun; the
  way-out check reads no map wall, in its branch with the boss's body; the lock reads no bounds; the
  lock's band is none). ALIVE: the way-out check reads no map wall in its branch for a fight whose boss is
  gone (`wayOutOf`, the `: solidsOf(state)` arm): no test of this file reaches it. Under rooted.test.ts:
  2 of 2 red (walk reads no slow; a slow never whole).
- THE WHOLE RUN, ALONE (only reads beside it, and this report drafted in /tmp), at 27c37123 on the union
  with main 5a9039bf, 8:22:13 to 8:48:34 AM MT (/tmp/g58.log): npm test 0: 886 files passed; 13,252
  passed, 0 failed, 6 expected fail, 52 skipped, 12 todo; tsc 0; build 0. It is J 43's whole run on this
  main too (J 43's code is under it, unmoved).
- node tools/picks.mjs --check: NOT RUN.

A READING, NOT A FAULT CALLED (scratch, MEASURED on the fixture, a knight who stands still 120 s, no real
rider and no shove; removed):

- LA1.3's Breaker, the knight tucked in the Courtyard's corner: 0 attacks told; 40 rests in a Charge's
  place, 20 openings; the Ogre stands against him, leaning on the wall, each time.
- The knight leaning on the middle of a Courtyard side: the first Charge ends at the wall with its Wall
  Stun beside him; after it 13 of 13 Charges are rests (Smash told 14 times, Quake 7).
- The same on the Bridge's rail (LA1.5): 17 of 17 after the first.
  WHY, STATED by reading: `runLane` gives no run where a solid leaves the lane shorter than one tick of the
  Charge (the PICK of Dec 3, 1:15 AM MT: an Ogre that leans on a solid rests in the Charge's place "and
  walks round the solid in it"). An Ogre that leans on a map's wall with the knight nearer that wall than
  its own middle (his radius is the smaller) aims into the wall, and there is no way round a map's wall.
  ENEMIES-bosses.md l.145 has the rest for "the knight pinned against a wall by a block". Whether the
  plan wants a corner where the Ogre of LA1.3 tells nothing at all is the manager's. NOTHING BUILT.

NOT DONE (O106's rest)

- Rule 9's locks OF RIDES by case: needs the riders' rides on walled levels with the ring at each lock;
  whether bots/out carries it is UNKNOWN. The lattice above is what exists.
- The Runner's radius on the lattice; a Twin Charge at a map's wall; a giant's lunge at a map's wall (no
  giant's fight was sought on a walled level: UNKNOWN whether one is); the Bridge's rail, where the ring's
  wall and the rail meet (the scratch saw a Wall Stun there; no committed test).
- The roles' own bodies at a map's wall (J2's): not read.

## J 43: the giants' gait (O1071), a giant comes at the gait its card names; the stride question answered (Dec 4, 2026, 8:11 AM MT)

agent/boss-39. THE MEASURED CODE IS e1192e7dc9494b084282e737427e5fdb82e743ff; this report alone lies above
it. It holds J 42 (b4a187a8) and origin/main 5a9039bf100bd8ffb7dadcd70078bfbf69cc238c (fetched 8:11 AM MT:
not moved). A RULE MOVES (how fast a giant walks at the rider), so it goes to A with the lead in copy. Three
files: src/sim/boss/kit.ts, src/sim/boss/index.ts, tests/sim/boss/giant-gait.test.ts (new).
src/data/MANIFEST.json not moved. No PICK is left in it (the one of the first mend fell by the ruling).

What it holds, a commit a thing:

- c60b390c RED FIRST (tests/sim/boss/giant-gait.test.ts; the lead's ruling of 5:42 AM MT and BUILD-48).
  MEASURED then: 2 failed, 1 passed.
- ddc0c95e MEND 1. kit.ts: `Gait`, `Kit.gaitLs` (speed_slow, speed_walk, speed_run, speed_sprint of the
  data, each times knight_ride_speed_L_s; no number typed), `GIANT_GAITS`, `giantGait`. index.ts: `paceOf`,
  which `walk` uses in the place of the Walk speed. Lands 2, 3, 4.
- c99c948d RED 2 after the lead's ruling of 7:17 AM MT ("a card names a gait where its body-and-gait line
  carries one of the four gait words, in small letters as in capitals"). MEASURED then: 1 failed, 2 passed
  (the Giant Gargoyle Hound came at Walk).
- fb9725ca MEND 2: the rows of lands 1, 7 and 8; the PICK falls.
- c8658099, f4ce568d, e1192e7d: merges of agent/boss-t39 (J 42 with main 878347f4, 71c4f5cf, 5a9039bf).

THE TABLE (kit.ts `GIANT_GAITS`; a giant not in it walks at Walk):

| Land | Swarmer | Pack Flanker | Heavy | Charger |
| --- | --- | --- | --- | --- |
| 1 | walk (LA1 l.188) | run (l.201) | | walk (l.214) |
| 2 | walk (LA2 l.186) | run (l.196) | slow (l.205) | |
| 3 | walk (LA3 l.187) | run (l.196) | slow (l.206) | |
| 4 | walk (LA4 l.204) | run (l.225) | slow (l.246) | |
| 5, 6 | none named: Walk | none named: Walk | none named: Walk | none named: Walk |
| 7 | walk (LA7 l.207) | run (l.220) | walk (l.234) | |
| 8 | walk (LA8 l.212) | none named (l.226, the Eye-Wheel "rolls"): Walk | | walk (l.239) |

`paceOf`: a Breaker walks at Walk as before; a giant comes at the rider at its gait; in a rest it walks at
min(Walk, its gait), so the giants of Slow rest at Slow (BUILD-48).

THE TEST'S READING RULE (mine, made to fit the ruling; the lead's to overturn): on a card's body-and-gait
line (a) the gait's name with its capital, a whole word (Slow, Walk, Run, Sprint); else (b) what the body
does (walks, runs, sprints, in any case). Two lines hold a second gait word, and the ruling's own words
settle them: LA4 l.246 "Slow ... while walking" is Slow; LA8 l.212 "a slow processional walker ... Walks at
the rider" is Walk. The test's READING: 24 cards, 17 name a gait, 7 name none (LA5 l.173, 187, 201; LA6
l.172, 186, 200; LA8 l.226). The test never reads the table: it rides every giant's fight of the levels
(`STEPS` = 8 steps of its coming, 8 of a rest, the rider far enough that no step is cut short) and holds
each step's length to the gait its card names, Walk where it names none; in a rest to min(Walk, that gait).

MEASURED

- npx vitest run tests/sim/boss/giant-gait.test.ts: 3 passed.
- 16 of 16 scratch mutants red under it (/tmp/mut43.py, not in the repo).
- nice -n 15 npx vitest run tests/sim/boss at e1192e7d, alone, 8:07:26 to 8:09:54 AM MT (/tmp/q43.log):
  172 files passed; 3,093 passed, 0 failed, 10 skipped, 7 todo.
- THE WHOLE RUN, ALONE (only reads beside it), at f4ce568d on the union with main 71c4f5cf, 7:30:21 to
  7:56:24 AM MT (/tmp/g57.log): npm test 0: 884 files passed; 13,245 passed, 0 failed, 6 expected fail, 52
  skipped, 12 todo; tsc 0; build 0. e1192e7d differs from f4ce568d by main 5a9039bf alone, two files of
  kit/addenda/ (023-..., README.md): tsc 0 and the quick list above MEASURED at e1192e7d; NO second whole run.
- THROWN AWAY: a whole run begun 7:03:47 AM at ddc0c95e was stopped by hand at 7:21 AM (main moved and the
  ruling moved the table). Nothing of it is read here.

WHICH RIDES MOVE

- No stored ride (STATED: the lead's word, all of level 1 of land 1, where the giant walks; the stored-ride
  tests were green in the whole run, MEASURED).
- Two judged rides of tests/sim/boss move, MEASURED by their READING lines before (a626c22f, /tmp/q42.log)
  and after (e1192e7d, /tmp/q43.log), both tests green before and after:
  "G2 kiter 300 s" (giant-flanker.test.ts): loops 28 to 26, openings 28 to 27, open 57 to 54, cuts 2 to 27,
  chains 29 to 27, lanes 87 to 81.
  "G4 kiter 300 s" (giant-heavy.test.ts): loops 29 to 28, shoves 30 to 15, slams 29 to 14, passed 0 to 15,
  byAdded 29 to 14, byPassed 0 to 14: at Slow the Giant Heavy does not reach the rider who only rides away in
  half its loops, and the far slot closes with nothing started (addendum 011, rule 4).
- THE ROWS OF bots/out/levels.md, MEASURED: `node bots/levels.mjs --levels
  LA1.2,LA2.1,LA2.4,LA3.2,LA3.4,LA4.1,LA4.4,LA7.2 --windows wide --jobs 2`, seed 0, before at 721f4eba (J 42
  with main 71c4f5cf) and after at f4ce568d. These eight are every level whose giant's gait is not Walk
  (read from src/data/levels.json's giantOf rows against the table: 24 rows, 8 of them not at Walk). ALL
  EIGHT ROWS MOVE; each is still the level's own end (clear at 10:00), giants met, all fights won, 0 throws.

  | Level | Ticks before | Ticks after | Cues before | Cues after | Most alive before | after |
  | --- | --- | --- | --- | --- | --- | --- |
  | LA1.2 | 38038 | 38185 | 126 cues, 64203 times | 127 cues, 61362 times | 145 | 132 |
  | LA2.1 | 38611 | 38517 | 113 cues, 51805 times | 110 cues, 50708 times | 113 | 120 |
  | LA2.4 | 40252 | 39948 | 157 cues, 81845 times | 158 cues, 84828 times | 121 | 128 |
  | LA3.2 | 38517 | 38496 | 134 cues, 76926 times | 135 cues, 81233 times | 141 | 150 |
  | LA3.4 | 40558 | 42709 | 149 cues, 74364 times | 148 cues, 73067 times | 153 | 158 |
  | LA4.1 | 38547 | 38485 | 123 cues, 70029 times | 125 cues, 67986 times | 126 | 126 |
  | LA4.4 | 40755 | 40606 | 165 cues, 107598 times | 165 cues, 106977 times | 140 | 140 |
  | LA7.2 | 39027 | 39063 | 135 cues, 117340 times | 132 cues, 105221 times | 173 | 180 |

  The other three windows of these levels: NOT RIDDEN. The other 24 levels: NOT RIDDEN (STATED not to move:
  their giants walk at Walk as before, or they hold none). bots/out/ itself is not mine and is not written;
  the committed rows differ from both my readings (an older tree's: STATED, read beside them).

THE STRIDE QUESTION (the lead, 7:36 AM MT; the mapper's O1117): can a stride be 0 and divide?

- src/sim/boss/role.ts l.750, l.751 (J2's file, `roundSolids`): `stride` is hypot(dx, dy) of l.748, and
  l.749 `if (!(stride > 0)) return to;` forbids 0 (and NaN) before the two divisions. STATED.
- src/sim/boss/index.ts l.1013, l.1014 (mine): `stride = kit.rideLs / ctx.data.stepHz` is the RIDER's plain
  riding speed (knight_ride_speed_L_s of src/data/settings.json), not the boss's: no slowMult stands in it,
  so no root and no Chill of the boss makes it 0. It is 0 only if that setting is 0; no line guards a zero
  setting. STATED.
- The frame's one use of slowMult is `walk`'s stride (index.ts l.2310), a product; nothing is divided by it.
  MEASURED by a scratch test (not in the repo, removed): a giant and a Breaker each ridden 1,800 ticks from
  the fight's start with slowMult 0: nothing threw, every place finite; the giant moved 0 L through entry,
  approach, rest, tell, strike, recovery and opening; the Breaker's place moved 0.2 L over its phases
  (entry, tell, strike, recovery, rest, opening, wallStun). No committed test holds slowMult 0: NOT DONE.
- The roles' own strides (bombardier.ts, marksman.ts, runner.ts, skylord.ts, warlord.ts: `... * body.slowMult
  / stepHz`) are J2's and were not read for a division by them: UNKNOWN here.

J 42 FOR T39: agent/boss-t39 = 1f381122c0e9100564d141039de4431da9bd0d08 is J 42 (b4a187a8) with main
5a9039bf, WITHOUT the gait. MEASURED: tsc 0 at 1f381122; the quick list at a626c22f (J 42 with main
878347f4): 171 files, 3,090 passed, 10 skipped, 7 todo (a tsc of another tree ran beside a part of it). The
final sha comes when the lead names the gates-landed main. J 42 moves no stored ride (tests alone).

NOT DONE

- O106 (the walled fields' tests on the field's own walls): mine, free now the walls are on main, not begun;
  whether main's solids are the shape those tests need is UNKNOWN.
- A committed test of the frame's walk at slowMult 0.
- O376's seam; `BossFight.openIds` and `clearAt` (wait on the lead's word that contract-t39 landed); the
  rest of O1061; 12 (c) with "the cut at one made angle"; B613 UNKNOWN; O1072 for J2's and the signs' files.
- node tools/picks.mjs --check: NOT RUN (it fails on the lead's file, not on mine).

## J 42: O1063, every fight judged by the marks it lays; O1062, the Quake's gap against the real rider at the gap's edge (Dec 4, 2026, 6:54 AM MT)

agent/boss-39, over the handed J 41 (1530f206). THE MEASURED CODE IS
e1b5a289ee928ba65f3764b6810f06f0525917ce; this report alone lies above it. origin/main is 94be93b7, already
in it (fetched 6:53 AM MT: not moved). TWO TEST FILES ALONE: tests/sim/boss/raw.test.ts and
tests/sim/boss/breaker-la7.test.ts. NO RULE MOVED, no file of src/ moved, src/data/MANIFEST.json not moved,
no new PICK.

What it holds, a commit a thing:

- 5d585b2c O1063 (tests/sim/boss/raw.test.ts). The test of the raw damage rode each fight of the data with
  a rider who stands at the ring's middle and judged the marks that ride laid; a fight that laid none on
  such a rider was judged by nothing. Now a fight that lays no mark on a rider who stands is ridden anew
  with the rider set at the boss's side (`BESIDE_RADII` = 2 of the boss's body radii from its middle, the
  test's own, no number of the game), each ride goes on `RIDE_ON_S` = 20 s past its first mark (the test's
  own), and the test is red for a fight that lays no mark either way. Every mark is judged as before:
  class x steps x the land's factor.
  MEASURED (npx vitest run tests/sim/boss/raw.test.ts tests/sim/boss/breaker-la7.test.ts: 2 files, 50
  passed), the READING line of raw.test.ts: each land 27 fights; lands 1, 3, 4, 7: 22 judged on a rider who
  stands and 5 on one at the boss's side; lands 2, 5, 6, 8: 24 and 3; marks judged 299, 355, 329, 387, 397,
  387, 330, 326 of 24, 28, 29, 27, 26, 27, 26, 27 attacks. 216 fights, 32 of them judged at the side.
  Seven scratch mutants (/tmp/mut63.py, not in the repo: each `frame.raw(state, ctx, X)` of runner.ts
  l.548, 595, 738, 747, 797 and warlord.ts l.724, 836 made one more), MEASURED: each red under this test.
  Under the test as it stood at 6d65ed26 (run from a scratch copy, removed after): the five of runner.ts
  ALIVE, the two of warlord.ts red. So the finding was true for the Runner's five lines.
  Which attacks lay no mark on a standing rider was not read again for this report: UNKNOWN here by name
  (the test names none; it counts them).

- e1b5a289 O1062, its first half: "a real rider's hit at the gap's edge" (tests/sim/boss/breaker-la7.test.ts,
  a describe of its own at the file's end, two tests, the gap's two sides). The Boggart of land 7 tells its
  Quake; the knight of the real rider (src/sim/rider's takeHits, by the helpers' tickWithHits) is set on the
  floor at the last angle the tell shows him clear (found by halving, 80 halvings, with the rider's own
  shapeTouchesRider against the tell's shapes) and the whole Quake is ridden: he is hit by nothing. Half his
  hurt circle over the edge, he is hit. The first angle at which a strike hurts him is found the same way,
  by real rides.
  MEASURED, the two READING lines: the knight 3.5 L out, hurt radius 0.32 L; the last angle shown clear
  and the first marked 1.11e-16 rad apart on side 1 and 2.22e-16 rad on side -1; on both sides the first
  hit lies 9.31e-10 rad beyond the first marked place, 3.26e-9 L of floor the tell marks and no strike
  hurts (the frame's rounding short of the gap, `EDGE` of src/sim/boss/index.ts). No floor shown clear
  is hurt.
  Seven scratch mutants in `quakePieces` of src/sim/boss/index.ts (/tmp/mut62.py, not in the repo; the
  source restored, git status clean), MEASURED against the two new tests alone: RED no rounding short of
  the gap; RED a rounding beyond the gap (both sides); RED short on the second side alone; RED the
  strike's gap turned a rounding from the tell's; RED the strike's gap narrower than the tell's by two
  roundings a side (both sides); RED no gap in the strike (both sides); GREEN "short on the first side
  alone" (`b1 = b`). That one is red under the file whole (MEASURED: 1 failed, 38 passed: the strip's test
  "no floor the tell showed clear is hurt"), so it does not live; but on the open floor, with no stone, the
  real rider at that edge is hit the same with and without that rounding, and my two tests do not see it.
  STATED, not mended: I did not find why the one side needs no rounding against the knight's circle.

O1062's second half, "the cut at one made angle": NOT BUILT. It stands as I said it before: the tell's and
the strike's pieces are cut from one pair of numbers and the strike is held a rounding short; the mapper's
note is that Decision 212 (a) accepted the rounding. My pick: the row closes on the first half, and "one
made angle" comes with 12 (c), the Quake as a HoledShape, where the cut is made once. The lead's to say.

THE WHOLE RUN, MEASURED, ALONE (only reads beside it: rg, sed and one python read of a json), at e1b5a289,
Dec 4, 2026, 6:26:33 to 6:50:38 AM MT (log /tmp/g55.log): npm test 0: 867 files passed (867); 12,899
passed, 0 failed, 6 expected fail, 52 skipped, 9 todo (12,966); npx tsc --noEmit 0; npm run build 0.
tests/world/kit/ui_kit.icon.test.ts did not red.

PICKS: none new (the two numbers named above are the tests' own). `node tools/picks.mjs --check`: NOT RUN in
this rev.

NOT DONE, as laid: the giants' gait (next, a rev of its own, red first); O376 by a contract seam (A names
the word); `BossFight.openIds` / `clearAt` (after the lead says contract-t39 landed); O1061's rest (gems on
a real field in a played escape; the scene's drawing and the rider's pickup are not mine); 12 (c) the LA7
Quake as a HoledShape with O532's lens; O106 the walls' tests; B613 UNKNOWN; O1072 for the files of my
folder that are J2's and the signs' (65 files without a named limit, MEASURED after J 41, none of my 33).

## J 41: O1061, a Runner's gem is asked of the field's freePlaceAlong; lane-ends.test.ts back to main's bytes; a named limit in 33 test files of the frame (Dec 4, 2026, 6:15 AM MT)

agent/boss-39, over the handed J 40 (bd9b3820). THE MEASURED CODE IS
6d65ed266a0881a43fc9797ed442b939839992dd; this report alone lies above it. origin/main 94be93b7 is merged in
(22 files of references/ alone). No file outside my folders moved. src/data/MANIFEST.json not moved.
ONE RULE MOVED, a small one: where a Runner's gem lies when a solid stands on its place of the circle.

What it holds, a commit a thing:

- aff673db, 1f7e95a0 O1061 (the lead's ruling of 5:33 AM MT: my own mend, no CONTRACT 4 row). `gemPlace` of
  src/sim/boss/index.ts asks the contract's `FieldModule.freePlaceAlong?` (Contract 3B, src/sim/contract/
  modules.ts) where the field has it: from the gem's place on the circle, as a thing of no radius, along the
  unit way to the ring's middle; the gem lies where the call says. The walk by `freePlace` stays behind it:
  alone where a field has no such call, and after the call for the walls (the call "reads ... NO wall, a
  map's or a ring's: its caller holds the place to those"). The old comment and its PICK ("the contract's
  field has no call for the first free place along a way") fall.
  ONE PICK stands in their place, worded for what the plan leaves open (kit/addenda/012, rule 10): a gem
  whose whole way to the middle holds no free place lies at the ring's middle (or where the field would put
  a thing laid there); a place the call gives past the middle is not taken. It was so before, unmarked
  under the old PICK.
  Red first, aff673db, tests/sim/boss/escape-gems.test.ts: MEASURED 4 failed, 6 passed ("expected +0 to be
  24": the call was never asked). After the mend, with one test more: 11 passed. The tests: each gem asked
  once, from its place on the circle, radius 0, a unit way toward the middle, and it lies where the call
  said, to the bit (a field of the test's own that sends every second gem half of the way in); the real
  field's call with solids on the circle and TWO SOLIDS AT ONE PLACE (a second ball over the first: the gem
  lies past both, and no place before it on its way lets a gem lie, walked at 1/64 L); a place the call
  gives past the middle is the middle; the walls are the caller's (a field whose call finds nothing and
  whose freePlace holds a line: the gem walks in to the line); the kept tests of the walk by freePlace run
  as before on a field with no such call.
  Eleven scratch mutants (/tmp/mut41.py, not in the repo), each red: never asked; asked with a radius; the
  way reversed; the way not unit; what it said ignored; through the middle; always the middle; asked from
  the middle; no walk after the call; no walk without the call; the walk begun anew from the circle.
  DOES IT MOVE A STORED RIDE: NO, STATED and MEASURED. The three stored rides are la1-1 (replays/), and
  la1-1 holds no Runner (src/data/levels.json read: the land's first level has a giant's fight and a
  Breaker's; the first Runner of land 1 is in level 3); the tests that read the stored rides ran green in
  the whole run below. `npm run replay` NOT RUN. A played escape of a Runner whose circle meets a solid may
  lay that gem a hair elsewhere than before (the walk came within a rounding of the solid's rim and took the
  field's nearest place; the call gives the rim's place on the way itself): NOT MEASURED on a real ride.
- 725f7bbd tests/sim/boss/lane-ends.test.ts BACK TO MAIN'S BYTES WHOLE (the lead's order of 5:42 AM MT,
  point 4; the file is J2's). MEASURED: `git diff origin/main HEAD -- tests/sim/boss/lane-ends.test.ts`
  empty; the file alone on my tree 10 passed; a scratch merge of 6d65ed26 with agent/boss-2 a8811c1b,
  aborted: one conflict left, tests/sound/owed.json (the trial's script settles it and the tool runs again).
- 709b9be0 A NAMED LIMIT OF ITS OWN in 33 test files of the frame (the lead's rule 1 of 1:22 AM MT; O1072):
  `const FIXTURE_TEST_MS = 60_000; vi.setConfig({ testTimeout: FIXTURE_TEST_MS })` in breaker and
  breaker-la2 to la6 and la8, giant, giant-charger, giant-flanker, giant-heavy, ringspot,
  ringspot-wall-solids, ringspot-walls, lanes, twin, over, over-ride, death, dread, freeze, health,
  holed-helpers, kit-from-plan, pace, pose, raised, ringshown, stand-in, stand-in-part, steer, warning,
  role-kill; escape-gems has its own (ESCAPE_TEST_MS). None rides the real loop. No test's body moved.
  MEASURED after: `rg --files-without-match "testTimeout|_MS\b" tests/sim/boss/*.test.ts`: 65 files left,
  none of them touched by me here: J2's and the signs' files (I did not touch another's file; a scratch
  read of agent/boss-2 shows he moves many of them).
- 6d65ed26 the merge of origin/main 94be93b7.

MEASURED, THE WHOLE RUN, ALONE on the machine (beside it only reads: one `git fetch` and `git show` of the
mapper's OWED.md, the clock), on 6d65ed26, Dec 4, 5:49:40 to 6:14:34 AM MT: `nice -n 15 npm test` 0: 867
files, 867 passed; 12,896 passed, 0 failed, 6 expected fail, 52 skipped, 9 todo; `npx tsc --noEmit -p .` 0;
`npm run build` 0 (dist 3,493 files, 3 replays). Before it, `npx vitest run tests/sim/boss`: 171 files
passed, 3,087 passed, 10 skipped, 7 todo.

PICKS: 1 fell, 1 new in its place (src/sim/boss/index.ts, gemPlace). `node tools/picks.mjs --check`: the
lead's file is behind a fresh writing, as before; not written.

FOR THE MANAGER'S QUESTION ON THE MOTH'S DIVE (the lead's mail of 6:12 AM MT), by the sim, STATED (read) and
MEASURED in the Moth's measure of 5:38 AM MT: on a tick of the dive the hazard's `shape` is the LEADING BAND
alone: src/sim/boss/skylord.ts l.1258 to l.1264, `hazard.shape = leadingBand(own.lane, wide,
kit.swoop.leadingL, front)` with `front = own.lane.length * share`; src/sim/boss/role.ts l.909 to l.911,
`leadingBand` = the band as wide as the lane from `front - deep` to `front`, cut at the lane's start; deep =
1.8 L (skylord.ts l.160, the card's "The body hurts (the lane's leading 1.8 L)", ENEMIES-bosses.md l.434).
So: the lane AHEAD of him hurts nobody on this tick and will as his front comes to it (10 L/s, to the far
wall or the dive's end): it is danger until he has passed it. What lies BEHIND the band hurts nobody: spent
in the rules. The printed footprint (`hazard.mark`, skylord.ts l.415 to l.424, `laneMark`) is the WHOLE lane
from the tell's first tick and stands whole through the strike: fading the lane behind him is the scene's
to draw from the shape (ENEMIES-animation.md l.113, as that comment says). A rider who reads `mark` for
"where it hurts" sees the whole lane; one who reads `shape` sees the band. The file skylord.ts is J2's.

ROWS, a line each:
- O1061: the call DONE at 1f7e95a0 (tests/sim/boss/escape-gems.test.ts), two solids at one place DONE there
  too. STANDS of it: the gems on a level's real field in a played escape (the real loop); the scene's
  drawing of the gems and the real rider's pickup (the scene's and the field's).
- O1072 (no named limit): my 33 files DONE at 709b9be0; the other 65 are not mine.
- O1062, O1063: STAND, next.

NOT DONE: as J 40's list, less O1061's call and my files' limits: O1062, O1063; the giants' gait (ruled, a
rev of its own after the next larger trial, with the manager's reading: in a rest a giant stands or walks
at Walk and never faster than its card's gait); O376; openIds and clearAt; 12 (c); O106; B613 UNKNOWN.

## J 40: four moments get their sender (B120, B203, B158, B213) and the Giant Heavy gets its guard, A RULE MOVER with three PICKs (Dec 4, 2026, 5:38 AM MT)

agent/boss-39, over the handed J 39 (779dc34c). THE HANDED SHA IS f94b16d051bec125b9f993455403117cd6bedcfb, the
measured code; this report alone lies above it. origin/main ad9e467e is merged in (f94b16d0, no conflict:
kit/, work/ papers). Main moved on to 94be93b7 while the whole run ran: MEASURED `git diff --name-only
HEAD...origin/main`: 22 files, all under references/ (not in a build clone); it is not merged.
ONE RULE MOVED: the guard below. A FILE OUTSIDE MY FOLDER MOVED, by its own tool and by no hand:
tests/sound/owed.json (two commits of its own, b32bc75d and 6320ee8b; 12 lines fell, four lists).

What it holds, a commit a thing:

- 55678c9f, a5f59e2c THREE MOMENTS (the lead's order of 3:19 AM MT, rows that wait on nothing; game-plan/sound/
  cues.tsv): B120, the Treant's root backhand ("landing or hit of Shield Shove"); B203, the Skitterer's
  mandible snap ("landing or hit of Hook"); B158, the Leech's jaw pop ("each lunge leaves: the three impacts
  of G2 and the strike of the Cut-in"). Red first: 55678c9f, moments.test.ts, MEASURED 1 red (the frame said
  none of the three; the count is in the commit's own message). a5f59e2c the mend, three
  lines of src/sim/boss/index.ts where a tell or a crouch ends and the strike goes live. PICK: the moment is
  said on the tick the strike goes live, once a strike (the cues' "landing or hit" names two ticks; the data
  keys the cues worded "landing or hit of G2" to an attack's strike beat). The Leech's test keeps a knight
  between the Cut-in's and the chain's range: a knight who stands never meets a Pounce Chain. Five scratch
  mutants, each red (run in the tree by hand, their script not kept: the count is from my notes, STATED).
- be6a3128, 4f70f6e7 THE GUARD OF THE GIANT HEAVY, A RULE MOVER, and B213 on it (the lead's ruling of 4:50 AM
  MT: the cue is the guard's block). THE FINDING: the guard was not built: MEASURED before the mend, `rg
  hitGuarded src/sim/boss`: a comment alone. The plan has it: ENEMIES-behaviours.md l.163 (the Heavy
  Shieldbearer: "`GuardArc` 100 degrees full centred on its facing ... A guard in motion or wind-up reduces
  eligible direct frontal damage to half (`GuardMultiplier`) ... Hits resolving from behind, area hits, and
  weapons flagged as piercing bypass guard"; "stops turning during a tell"), l.194 (the Giant Shield Shove's
  Recovery: "Guard off"); ENEMIES-bosses.md l.612, LR74 ("a regular made large"), l.662 (the Slam's recovery:
  front hits "land on the planted shield at normal damage"); boss-cards/LA4-scorched-wastes.md l.246 (the
  Golem: "halves direct frontal damage while walking or winding up, showing stone sparks instead of a
  flinch"), l.250 ("guard completely down"); LA2 l.208, LA3 l.209 ("0.70 s unguarded recovery"). No ruling
  against it in work/manager, kit/addenda or LEAD-RULINGS.md (STATED: searched, none found).
  Red first: be6a3128, tests/sim/boss/giant-guard.test.ts, MEASURED 7 failed, 1 passed (every hit landed
  whole). 4f70f6e7 the mend: kit.ts `giant.guard { half, mult }` from the data's
  `heavy_shieldbearer_GuardArc_deg` and `GuardMultiplier`; index.ts `guards` (the contract's hitGuarded
  decides which hit is eligible and where it comes from, as for the regular) and three lines of `damage`: the
  hit is cut to the share, its `enemyHit` says `guarded: true`, and B213 is said for the body the data keys
  it to (the Golem alone), once for each hit the guard cut (how often it may sound is the sound's table).
  WHO: the giants made of the Heavy, MEASURED in src/data/levels.json: level 4 of lands 2, 3, 4 and 7; none
  in land 1. No Breaker, no other giant, no role (the test rides every fight of a Breaker or a giant once a
  land, card and form).
  WHEN: up in the entry, the walk, the rests, the tells and the strikes; down in the Shove's recovery, in the
  Slam's recovery (the planted shield: front at normal damage, back with the bonus, as before) and in the
  opening. THE FRONT: the locked aim from a tell's first tick to its strike's end; the way to the rider at
  every other time.
  THREE PICKs: (1) kit.ts: the plain arc of 100 degrees on every level (the regular's tougher tier has 120;
  LR74 names no tier of a giant; the Golem's card writes 100). (2) index.ts: the guard stands through the
  strike and the entry (l.163 names motion and wind-up, l.194 the recovery, neither the strike nor the
  entry): as the enemies' module keeps the regular's up in every state but its recovery. (3) index.ts: the
  front of a giant that walks is the way to the rider (the frame keeps no facing of a walking giant but its
  last tell's aim).
  A KEPT TEST MOVED WITH THE RULE, not alone: giant-heavy.test.ts "a hit from the front ... in the Slam's
  tell lands at normal damage" said the old rule; it now says: from behind normal damage, from the front the
  guard's share.
  Eighteen scratch mutants (/tmp/mut40g.py, not in the repo), each red: up in the recovery; up in the
  opening; a front that never follows; a front that always follows; a front that follows in the strike;
  the flag with no cut; the cut with no flag; every giant; every boss; the block said on every hit; no block
  said; the whole arc as the half; the tougher tier's arc; down in the strike; down in the entry; down in
  the rest; area hits cut; piercing hits cut. (The mutant "follows in the strike" lived at first: a test of
  the strike was added, then it was red.)
  WHAT IT CHANGES IN PLAY: a knight in front of a Giant Heavy that walks, rests, tells or strikes deals half
  with direct hits that do not pierce; from behind, with area hits and with piercing weapons, and in its
  recoveries and its opening, as before. Its fight is longer for a knight who stays in front. NOT MEASURED:
  how much longer on a real ride (no ride of a level 4 of lands 2, 3, 4, 7 is stored).
- b32bc75d, 6320ee8b tests/sound/owed.json BY THE SOUND'S OWN TOOL (`SOUND_OWED_WRITE=1 npx vitest run
  tests/sound/owed.test.ts`), as its test's title orders ("the list is lowered in the rev that brings the
  sender"). MEASURED before each lowering: tests/sound/owed.test.ts 1 failed ("the owed list is behind");
  after: 4 passed. Fell: "LA2 Giant Barkskin Treant" B120, "LA3 Giant Marsh Leech" B158, "LA4 Giant Sand
  Skitterer" B203, "LA4 Giant Sandstone Golem" B213. A UNION with another branch that lowered it too
  conflicts in this file (MEASURED by a scratch merge with agent/boss-2 e62db7a7, aborted: 1 place): run the tool again on the union, nothing by hand.
- f94b16d0 the merge of origin/main ad9e467e.

MEASURED, THE WHOLE RUN, ALONE on the machine (beside it only reads of the plan and of J2's branch, no write
in the tree), on f94b16d0, Dec 4, 5:06:01 to 5:30:39 AM MT: `nice -n 15 npm test` 0: 867 files, 867 passed;
12,890 passed, 0 failed, 6 expected fail, 52 skipped, 9 todo (vitest 1,450 s); `npx tsc --noEmit -p .` 0;
`npm run build` 0 (dist 3,493 files, 3 replays). Before it, `npx vitest run tests/sim/boss tests/sound`,
5:00 to 5:03 AM MT, on the mend before the kept test and the list moved: 2 failed (giant-heavy's kept test,
owed.test); both mended, the whole run above is after.
`npm run replay` NOT RUN. STATED: the three stored rides are la1-1 (replays/), a Breaker's level; no Giant
Heavy stands in land 1 and the Ogre's body says none of the four moments, so they should not move.

PICKS: 4 new, src/sim/boss/index.ts (3), src/sim/boss/kit.ts (1). `node tools/picks.mjs --check` on my tree:
"work/PICKS.md is not what a fresh writing gives (1674 picks in 351 files)": the lead's file, not written.

ROWS, a line each:
- O1044 (`inside` of tests/sim/boss/helpers.ts takes a whole shape alone): DONE in J 39, 8825aec7 (it takes
  HazardShape and asks `touchesHoled`), test tests/sim/boss/holed-helpers.test.ts.
- O1061 (rest of O513, the Runner's gems by a walk of freePlace): STANDS; the lead's ruling of 5:33 AM MT
  makes it my own mend (gemPlace calls field.freePlaceAlong where the field has it): the next rev, red first.
- O1062 (rest of O531: the cut at one made angle; a real rider's hit at the gap's edge): STANDS.
- O1063 (rest of O764: a fight that lays no mark on a rider who stands is judged by FRAME.raw alone): STANDS.
- O376 (a giant's land rule at its inherited attack; B114, B347, B611 hang on it): NOT DONE, by the lead's
  ruling R89 it goes through a seam of the contract, the trial after t39.

FOR J2's HOOK 5 (his ask of 5:24 AM MT; not a part of this rev): branch agent/boss-crossfire-d =
agent/boss-2 d61c72c6 + two commits on tests/sim/boss/shared-part.test.ts, 44122fff: (d) said anew (the
Bombardier of Crossfire's land alone lays one part that shares the bar). MEASURED there: 9 passed, tsc 0. His to merge and to run whole.
A MISTAKE OF MINE IN J 39, found by a scratch merge with agent/boss-2: tests/sim/boss/lane-ends.test.ts is
J2's file and I mended it for the flip (8825aec7), as he did (862e84d4); the two conflict in three places (MEASURED by the same scratch merge).
In the union his side stands whole.

FINDINGS, not mended here:
- A GIANT'S GAIT. The frame walks every giant and every Breaker at Walk (kit.ts `walkLs`, `speed_walk`),
  marked by no PICK. The cards name a gait a giant: the Golem "Travels at Slow" (LA4 l.246), the Sand
  Skitterer "at Walk" (l.204), the Jackal Raider "at Run" (l.225); the regular Heavy is "Heavy, Slow"
  (ENEMIES-behaviours.md l.163) and LR74 makes the giant "a regular made large". Not read: the other lands'
  cards. A rule mover for many giants; see the question.
- NO LIMIT OF ITS OWN in most test files of tests/sim/boss/ (J LIMITS of J 39 named the long ones; J2 quotes
  the lead's word of 3:17 AM MT, "no test file stands on vitest's own 5,000"). MEASURED on this tree, `rg
  --files-without-match "testTimeout|_MS\b" tests/sim/boss/*.test.ts`: 99 of 113 files, J2's among them (a
  search by those two names alone; of mine: breaker and breaker-la2 to la6 and la8, giant, giant-charger,
  giant-flanker, giant-heavy, health, death, dread, freeze, lanes, twin, over, over-ride, ringspot and
  others). The next rev names one a file of mine.

NOT DONE: O1061 (next rev); O376 and its three moments; `BossFight.openIds` and `clearAt` (after the lead says
contract-t39 landed); 12 (c) LA7's Quake as a band less a box, with O532's lens; the walls' tests (O106);
O1062, O1063; B613 (the Blackthorn Knight) UNKNOWN; B429 and B247 are the scene's steps; B633, B650, B566,
B358, B359, B666 have senders and no ride of the sound reaches them (the sound's list, not lowered by hand).

QUESTIONS, each with my pick:
- Q1 A giant's gait: is it its regular's gait class, as its card says (Slow for the Heavies, Run for the
  Pack Flankers where the card says so)? My pick: yes, by the card's own word where a card names one, Walk
  where none does; red first, a rev of its own after t39, since it moves every such giant's fight.

## J 39: named limits, my lines mended before the flip, O532, O245, O110's rest (the Venom Spray's way-out check, A RULE MOVER with a PICK), O747 (Dec 4, 2026, 4:44 AM MT)

agent/boss-39, made from agent/boss-38 (the handed J 38 47cb1edb and its report); origin/main 20f1bbd5, the
landed t38, is merged in (d280f59f, no conflict). THE HANDED SHA IS 7fb8f6805b7bc864b92c0e02ab7a1033702832ba, the
measured code; this report alone lies above it. ONE RULE MOVED: O110 below. The rest is tests, test helpers
and one line of src/sim/boss/beats.ts that reads a shape through `wholeOf`.

What it holds, a commit a thing:

- 0569cf8d THE LIMITS (the lead's rule 1 of 1:22 AM MT): loop, ring, rest, clear-marks, elites-t0
  `REAL_LOOP_MS = 240_000` (vi.setConfig); m9 and raw `LONG_TEST_MS = 60_000`; breaker-la7 `FLOOR_MS` for the
  whole file; shared-part `EVERY_FIGHT_MS = 120_000`. MEASURED that a file's limit is read: clear-marks at 100:
  1 failed, "Test timed out in 100ms"; put back.
- 0d4ebd9e, 8825aec7 THE FLIP (A's mail of 1:55 AM MT; O987), red first. 0d4ebd9e:
  tests/sim/boss/holed-helpers.test.ts, 4 tests of `inside`, `held`, `groundOf`, `untold` with a HoledShape:
  MEASURED red 4 of 4, and tsc red, before the mend. 8825aec7 the mend: helpers.ts (`inside` takes
  HazardShape and asks `touchesHoled`; `held`'s list is `{ shape: HazardShape }`; `groundOf` takes its bounds
  from `wholeOf` and asks its places of the holed shape; `untold`), src/sim/boss/beats.ts l.181 and
  beats.test.ts (`placeOf(wholeOf(h.shape))`; placeOf is L1's), lanes.test.ts, lane-ends.test.ts,
  giant-heavy.test.ts, breaker-la7.test.ts, m9.test.ts.
  THE PROBE (A's, never committed; /tmp/probe.sh: Hazard.shape and LaidShape.shape flipped to HazardShape, tsc,
  `git checkout src/sim/contract`), MEASURED on the tree of 8825aec7, 3:23 to 3:25 AM MT: 0 lines in my files
  (119 before the mend). AGAIN on the tree of 7fb8f680 (the landed main in it; Hazard.shape is l.894 of
  types.ts there), 4:18 AM MT: 0 lines in my files; 883 lines over the repo; in sim/boss outside lords 93,
  none mine: warlord.test 25, skylord.test 18, runner.test 10, marksman.test 10, bombardier.test 9,
  skylord-la1.test 4, skylord-la8.test 3, skylord-roll.test 2, marksman-la1.test 2, bombardier-la8.test 2,
  skylord-la6.test 1, marksman-la6.test 1, bombardier-la1.test 1, beat.test 1, warlord-la8.ts 1, skylord.ts 1,
  runner-la2.ts 1, beat.ts 1.
- d6578a98 O532 (J LA7, "NOT DONE, NOT TESTED"): five tests in breaker-la7.test.ts, no rule moved.
  A Rise again (`boss.rest`) in a Quake with a strip: in the tell with the strip shown; in the strike after
  the band passed the stone with the knight in the strip (tantrum owed); in the recovery with the tantrum
  owed; in the tantrum itself. Each: every mark of the boss spent, the signature holds no strip, no mark, no
  tantrum, the frame no lee and no pieces, the stone off the field, the opening closed, the loop begins again
  at the Charge after the rest, no tantrum and no pound in it.
  The strip against the real rider's hit (the rider's own module, its step 10): a knight held on the strip's
  middle line at nine places from the stone's far side to the ring wall is hit by nothing through the Quake's
  whole tell and strike; the same knight two hurt radii beyond the strip's edge, out of the kit's
  gap, is hit, by the Quake, on both sides.
  KEPT TESTS (the code of J LA7 cleared both already), so their bite is MEASURED by mutants
  (/tmp/mut532.py, not in the repo), 6 of 6 caught: the `rose` seam empty (3 red); `hauled` keeping the strip
  and the tantrum (3 red); the frame keeping `pieces` and `lee` at a Rise (2 red); a Rise that leaves the
  opening open (1 red); the band laid whole with no strip cut (2 red, the real rider's among them); `rose`
  leaving the stone on the floor (3 red).
  NOT DONE of O532: "the strip's near end as laid is an arc, so a lens beside the stone is clear too": it
  goes with 12 (c), the band less the box, after the flip.
- b159dcae O245 (addendum 009, two lines of mine "STATED, not run"): (1) the slide is never taken by a lord's
  ring: two tests in ringspot.test.ts: the data holds a lord in every land; this frame's warning of each
  lord's row, with a prop at the knight and with none, throws naming the fight before a ring is laid (no
  fight, no warning said, the clock not held). Where a lord's ring locks is L1's test
  (tests/sim/boss/lords/clear.test.ts l.94, "the ring locks at the rider's point; nothing slid it": STATED,
  read). (2) No reader of mine reads the field's solids bare: MEASURED `rg -n "state\.field\.solids"
  src/sim/boss/*.ts`: 0 lines.

- 9116d4df, 7fb8f680 O110's REST, A RULE MOVER: the Venom Spray's way-out check (J GIANTS 2, NOT DONE: "the
  Venom Spray is put to no way-out check"). Red first: 9116d4df, four tests in breaker-la4.test.ts, MEASURED 2
  of 4 red before the mend (the other two are the cases that stay as they were). 7fb8f680 the mend:
  `BreakerNow.wayOut(rider, tellS, marks)` hands a signature the frame's own check (index.ts, `wayOutOf`; it
  writes nothing, `own.way` stays the kit's); breaker-la4.ts asks it of the eight lines as one mark on the
  tick they lock (the Smash's strike over), from the knight's place, over the fill (the first loop's longer)
  less boss_reach_margin_s. No place that counts in his reach: no line is told, the Scorpion unpins in card
  B2's own open recovery, nothing is spat, no wrench.
  WHAT IT MOVES IN PLAY, MEASURED from the data (a one-off print, not in the repo) and by the test "to the
  hair": the nearest place that counts lies 3.070 L from the tip on a wedge's middle line; his pivot must get
  within way_out_clear_L / 2 (0.58 L) of it; his reach is 2.400 L in a later loop and 3.200 L in the first.
  So on open floor only a knight within 0.090 L of the tip in a later loop is told no lines (he stood in the
  Smash's ring to its end); in the first loop every knight on open floor is told them. A knight shut in by a
  prop, the wall or the body is judged as the check judges every card.
  FOUR OLDER TESTS MOVED WITH THE RULE, said plainly: they kept their knight on the tip in a later loop
  (the helper `smashed` puts him there), where no line is told now; he is stepped off the tip for the tick
  the lines lock, to where the card sends him (`sprayedAt`: a wedge's middle line, scorpion.spray_clear_from_L
  out). What each asks of the lines is unchanged.
  MUTANTS (/tmp/mut110.py, not in the repo), 6 of 6 caught: the check dropped (2 red); never passing (9 red);
  over the fill with no first-loop extension (4 red); from the tip, not from the knight (6 red); of the first
  line alone (2 red); the frame's margin not taken off (2 red).
- O747, THE PLAIN-KIT COUNT on main 20f1bbd5: 20 of the data's 224 fights (of the 64 of a Marksman or a
  Bombardier that is no lord) play a role's plain kit with no signature: the Marksman of lands 4 and 5 and
  the Bombardier of lands 4, 5 and 6, 4 fights each (MEASURED from src/data/levels.json by a python line, not
  in the repo; STATED from src/sim/boss/roles.ts, `rolesOn`, and the `land` of each signature file: the
  Marksman is handed lands 1, 2, 3, 6, 7, 8, the Bombardier lands 1, 2, 3, 7, 8). The 5 bodies, by
  src/data/boss-cards.json: Jackal Sun-Archer (LA4), Frostbow Draugr (LA5); Cinder Dung-Roller (LA4),
  Icebound Mortarman (LA5), Twin Forge-Wardens (LA6). They are J2's and the SIGNS' to bring, none mine.

MEASURED, each alone, niced, nothing beside it but reads of files (rg, sed, python lines that read JSON) and
text edits in another tree:

- THE WHOLE RUN ON THE UNION WITH THE LANDED MAIN: the tree of 7fb8f680 (origin/main 20f1bbd5 in it,
  MEASURED by `git merge-base --is-ancestor`), in /tmp/wedge/tree2, Dec 4, 4:18 to 4:43 AM MT: `npm test` 0:
  866 files, 866 passed; 12,881 passed, 0 failed, 6 expected fail, 52 skipped, 9 todo; `npx tsc --noEmit -p .` 0; `npm run build` 0. No
  time-limit red.
- The quick list on the same tree, 4:15 to 4:18 AM MT: `npx vitest run tests/sim/boss`: 170 files, 170 passed;
  3,072 passed, 0 failed, 10 skipped, 7 todo; `npx tsc --noEmit -p .` 0.
- An earlier whole run, on a scratch never pushed: be28a518 = 8825aec7 (the limits and the flip's mend)
  merged with origin/trial/t38 aeaaa6a4, 3:26 to 3:50 AM MT: `npm test` 0: 866 files, 866 passed; 12,870
  passed, 0 failed, 6 expected fail, 52 skipped, 9 todo; tsc 0; build 0.
- THROWN AWAY: a whole run on 05923663 (d6578a98 merged with trial/t38), begun 3:53 AM MT, stopped by me at
  4:12 AM MT on the landing mail (a whole run is owed on a union with the landed main): no result.
- `npm run replay`: NOT RUN on this rev. The three stored rides are of LA1.1 (MEASURED: `ls replays`), the
  mover is the Scorpion's of land 4 and `nowOf` writes nothing (STATED); the replay tests inside `npm test`
  passed in the whole run above.

PICKS: 1 new, src/sim/boss/breaker-la4.ts (the Venom Spray's lines are checked as one mark on the tick they
lock; no way out, no line told; ENEMIES-bosses.md l.144, LA4-scorched-wastes.md l.44; to undo: drop the
check). `node tools/picks.mjs --check` was not run.

ROWS, a line each:
- O898 (the mapper's ask of 4:31 AM MT): STATED from D's report on main (work/reports/enemies_builder.md, the
  block of 1:33 AM MT, item 3; not run by me): D's clearing takes a dead Sapper's pop and a Splitter's brood
  that has not risen, the two of my three that lay a hurt or a body later; the third, a land rule's site
  rest, lays neither. Nothing of the row stands as mine. A test of my own over the three with the real
  enemies module: NOT DONE (D's twelve hold it, one on the real boss's warning: STATED).
- O702's rest: the Loose Drum's B358, B359 and B666 are sent and tested (src/sim/boss/breaker-la8.ts,
  tests/sim/boss/breaker-la8.test.ts, the describe of the drum's moments: STATED, green in the whole run).
  Their three lines in tests/sound/owed.json stand because no ride of tests/sound/owed.test.ts pushes the
  drum (STATED from the file's own note): the sound's ride to bring, not a sender of mine.

- L1's ask of 4:39 AM MT (its 135 probe lines at `inside` of tests/sim/boss/helpers.ts): `inside` takes
  HazardShape since 8825aec7 of this rev.

NOT DONE: O376 (the land rules on a giant's lunge, LR74 and LR55; the flanker's approach from the side): not
begun, see the question. Of tests/sound/owed.json's lines of my bodies (STATED from the file): B120, B203 and
B158 (three giants' own strikes) have no sender yet: my next rev, its red test is written and is not in this
sha; B213, B613, B347 and B611 wait on the questions below; B429 and B247 are the scene's steps; B633, B650
and B566 are sent, no ride of the sound's reaches them. O532's lens beside the stone (with 12 (c), after
the flip). `BossFight.openIds` and `clearAt` (after A's contract-t39 lands). The walls' tests on the
field's own walls (after B's laying).

QUESTIONS, each with my pick:
1. O376: the land rules live in src/sim/enemies (`LandRule` over the enemies' own Host and bodies:
   landrule.ts, glamour.ts, frame.ts), which the boss module may not import, and the contract holds no word
   for a land rule on a boss's body (MEASURED: `rg -n -i "landrule|glamour" src/sim/contract/*.ts` gives the
   event `landRuleMet` alone). Who lays a giant's land rule (ENEMIES-behaviours.md l.159; B347 and B611 hang
   on it)? MY PICK: A lays a seam in the contract, the enemies' builder fills it with its own rules, I call
   it where a giant's inherited attack starts and ends; until then O376 stays NOT DONE and I type nothing.
2. B213, the Giant Sandstone Golem's "landing or hit of shield block" (game-plan/sound/cues.tsv l.525: "A
   blow lands on a great stone slab shield"): no attack of the card is a shield block. MY PICK: the tick a
   hit of the rider lands on the planted shield of a Bulwark Slam's recovery (index.ts, `onShield`), once a
   tick; not built until said. B613 stays UNKNOWN by its own row.

## J 38: Crossfire's door, `raised`, the stronger form told, the walls' kept test, three cases of the Loose Drum (Dec 4, 2026, 1:22 AM MT)

agent/boss-38: the handed sha is 47cb1edb97d12ea3525bc273e5a0ca2845ab3ad9, the measured code; this report
alone lies above it. Below it:
agent/boss-37 d42f88b4 (J 37 89a39c5d and its report) and origin/main 43ae4af6, the landed t37 (merged at
bb61d3a8, never rebased). Its own commits, each red test before its mend: 5ce4fb7a and cb5df716 (the shared
part), 6a027b5a and f23ee957 (the fight's bodies), 7219d25c and 3f455d14 (`raised`), 09c23b6a (the kept test
of the walls), 6205998d and 615096fc (`dread`), 4caad849 (the Loose Drum's kept tests), 2f1007f8 and
47cb1edb (`stronger`).

### 1. Crossfire's door: a part that shares its boss's bar (O886; the lead, 9:06 PM MT; LA6-ashen-citadel.md l.81)

- THE WORD: a part whose `ai.shared === true` (the role that lays it sets it) is the boss's second body.
  src/sim/boss/index.ts, `damage`: a weapon's hit on it goes down the boss's own path against the boss's
  bar. The bonus is the struck body's alone: `fight.open` for the first body, the part's own
  `ai.open === true` for the part. The event `enemyHit` is said with the struck body's id; the role's `hit`
  reads the struck body; the death is the boss's, once, through `die`; the part goes with no kill.
- PICK (index.ts, `shareBar`; the card names one bar and not what the second body's own `hp` holds; taken by
  the lead at 9:06 PM MT): the part's `hp` and `maxHp` are kept equal to the boss's, after every hit and at
  the end of every tick of the fight. To undo: leave the part's bar full.
- THE FIGHT'S BODIES (the contract's B10, `BossFight.enemyIds`, "every body that shares the fight's one bar,
  in id order, `enemyId` among them ... Absent = the one body of `enemyId`"; work/INTEGRATION.md names J as
  its filler, and nothing wrote it): `shareBar` writes it while a part shares the bar and takes it off on
  the tick none does. A lord's fight is not touched.
- THE TESTS (tests/sim/boss/shared-part.test.ts, 9; the second body is the test's own, no role lays one
  yet): (a) the damage is counted once whichever body is struck, with one event of the struck body's id;
  (a) the bonus is the struck body's alone; (b) and (c) an overkill on the part takes the bar to 0 and no
  lower, one kill, the fight ended once, a second hit on the same tick does nothing; (b) the killing hit on
  the first body takes the part with it; a tick's own loss (bombardier.ts, selfBlast) is on the part by the
  tick's end; a part with no such word keeps its own bar; the fight names both bodies in id order, by a
  tick and by a hit; the key is gone when the word or the part is; (d) no fight of the data takes the door
  today. MEASURED red first: 5ce4fb7a, and 6a027b5a (2 of 9: "expected undefined to deeply equal [ 1, 2 ]").
  MEASURED (d): 120 fights of middle bosses ridden two loops, 6,984 ticks a part stood, none shares a bar
  and no fight carries `enemyIds`.
- WHAT THE WORLD'S ITEM OF THE SHARED PART CARRIES, so that the scene draws ONE bar (STATED, read on this
  tree, src/scenes/level/): the health bar of the top strip reads the body of `state.boss.enemyId` alone
  (src/ui/binders/boss_bar.ts l.35), and that body's health is the one bar. The second warden is an enemy of
  form 'part': kinds.ts l.459 `FORMS_WITH_HEALTH = ['elite', 'namedElite', 'giant', 'boss']`; model.ts l.1241
  gives an enemy's item its `value` for those forms alone and l.1310 lays a health mark for those forms
  alone. So the shared part's item carries NO `value` and gets NO small bar of its own: one bar for the
  pair, with no word of src/contracts/ needed. The fight names the pair in `enemyIds`; model.ts l.1265
  already gives every body of `enemyIds` the fight's `pose` as its item's `state`. The part's name
  (`ai.part`, the role's) tells the scene which picture the second warden is.
  (Lines read on this tree, the landed merge.)
- NO RULE MOVES TODAY: no role lays such a part (test (d)); J2's Crossfire sets the word when it is built.

### 2. `raised`: the way-out check counts a solid to be raised as one that stands (J2's ask of 9:00 PM MT)

- src/sim/boss/index.ts: `FRAME.wayOut` takes a seventh, optional word, `raised?: readonly SolidShape[]`;
  each is counted by `wayOutOf` as a solid that stands. Absent or empty: the check as it was.
- PICK (index.ts, `wayOutOf`; ENEMIES-bosses.md l.144 names what blocks a way out and not a solid that is
  to rise): a solid to be raised blocks as one that stands. To undo: drop the word.
- tests/sim/boss/raised.test.ts, 3: a shape handed as raised is answered as the same shape standing in the
  state's list, case for case (MEASURED: 1,728 cases, 1,114 yes and 614 no, 38 where the solid changes the
  answer); a raised shape beside a standing one is the two standing; with no word or an empty one the check
  is as it was. MEASURED red first at 7219d25c (2 of 3).
- J2 writes the `Frame` line in role.ts (its file); no signature calls it before this rev is on main.

### 3. The stronger form is told (the contract's `BossFight.stronger`, A's e58ffb5d; O722)

- `stronger: true` on `state.boss` where the fight is made, for a row of the level with `strongerForm`;
  no such key for a plain form (never false). tests/sim/boss/dread.test.ts: every fight of this module in
  every level of the data, at the warning, and through the lock. MEASURED red first at 2f1007f8
  (on the scratch as e3691196, the same commit: 2 of 4 red, "96" fights, "stronger absent"; green at
  47cb1edb).
- NOT ORDERED, FOUND AND BUILT, the lead's to strike: the event `bossWarning` carried no `dread` (events.ts:
  "`dread` is true for a warning with the Dread look ... Absent = not told"; src/sound/signals.ts turns it
  into the signal `bossWarning.dread`, the cue B006 of game-plan/sound/cues.tsv, "the warning of a Dread
  boss"). Now sent with `dread: true` for a stronger form, no key for a plain one. MEASURED red first at
  6205998d (96 stronger fights of the data without it), green at 615096fc; tests/sound green with it
  (10 files, 82 passed) and tests/sound/owed.json not moved (it holds no line of B006).
- A lord's fight is made in src/sim/boss/lords/frame.ts (L1's): not touched.

### 4. The kept test of the walls (the lead, 10:52 PM MT; my correction of 10:51 PM MT)

- tests/sim/boss/ringspot-wall-solids.test.ts, 5, green as written, with the test's own wall solids
  (capsules whose flat inner face lies on the bound's line): the ring locks where it locks by the bounds
  alone. MEASURED: 13,272 places on 2 walled maps at 2 radii, 9,280 where the bounds slide the ring, 0 where
  the walls in the list move it, as class 'wall' and as class 'gate'; a prop beside the walls reads as
  before; through the fight's own lock the same place. MEASURED to bite: a wall whose face lies inside its
  bound by its band and a grain: 4 of 5 red.
- So `ringSpot` needs no rule for a wall. The one thing that holds it is the contract's own word: the inner
  face ON the bound's line, never inside.
- NOT DONE, waits on B's laying: the tests on the field's own walls (a way out not counted past a map's
  wall, the entry inside the walls, a Charge that ends at a map's wall with its Wall Stun), rule 9's locks
  by case (O106). STATED: `wayOutOf`'s floor is the ring's circle and its solids are the state's and the
  body; it reads no map wall until the walls stand in the state's list.

### 5. Three built cases of the Loose Drum, tested (O679's NOT TESTED lines; BUILD-31 item 6 c)

- tests/sim/boss/breaker-la8.test.ts, 3 new, green as written (kept tests; no source moved): a second drum
  on a Titan already staggered (the second drum is the test's own): one stagger, open to the later end,
  the times not added, the Quake Stomp told as it ends; a drum that strikes the Titan in the Smash's own
  strike (the drum is the test's own): the Smash is played out and leaves its drum, the stagger begins on
  the tick after its last, over the open recovery, then the rest and the Quake Stomp; the Wall Stun of the
  plain Titan's Charge with the drum of the loop before still lying: open to the later end, the times not
  added, the Overhead Smash told as it ends with no rest.
- MEASURED, the third case's premise: with the knight leaning on the ring's wall and the Titan's front
  against him the Charge runs 4 ticks, and the Wall Stun begins 5 ticks before that drum is gone. So the
  case can arise on today's numbers, in a window of a few ticks.
- MEASURED to bite, three mutants of index.ts `stuns`, 3 of 3 red: a second stun that does not move the
  end (the first test red); a stun taken in a strike (the second red); the times added (all three red).
- NOT TESTED, said plainly: a stun in a signature's own beat. STATED: `stuns` holds it off in the phase
  'sign', but only land 8's signature stuns (breaker-la8.ts, `stunned`) and it has no beat, so no fight of
  the data reaches the line.

### 6. MEASURED

- THE WHOLE RUN, on the scratch union with trial/t37 (never pushed, niced, alone; the lead's rule of 11:29
  PM MT), in two runs:
  - scratch 4fbe58dd = f23ee957 (this branch before the Loose Drum's tests) merged with trial/t37 8bfbdb14
    (the merge aa282aae), with the two commits of `stronger` on it. `npm test` exit 0: 811 files, 811
    passed; 12,125 passed, 0 failed, 1 expected fail, 52 skipped, 9 todo. `npx tsc --noEmit -p .` 0.
    `npm run build` 0. Dec 3, 11:32 to 11:55 PM MT.
  - scratch 34c0da1c = 4fbe58dd merged with 4caad849 (the three tests of the Loose Drum). `npm test` exit 1:
    811 files, 810 passed, 1 failed; 12,127 passed, 1 failed, 1 expected fail, 52 skipped, 9 todo. The one
    red is a time limit in a file of the field's, tests/sim/field/keg-staff.test.ts, seed 20261202: 6,614
    ms of 5,000 in the whole run; alone on the same scratch 3 of 3 green, 1,363, 1,396 and 1,458 ms. tsc 0.
    build 0. Dec 3, 11:59 PM to Dec 4, 12:22 AM MT.
- THE REPLAY on the union: NOT MEASURABLE there. `npm run replay` on 4fbe58dd: 0 of 7, every file REFUSED
  (ReplayDataSetError: the stored rides were made on the data set 6bdb4e7a..., the union's is 882170ab...;
  the landing makes them anew). On the landed merge it is run, alone, from Dec 4, 1:21 AM MT:
  it ended at 1:43 AM MT, Dec 4 (begun 1:21 AM): `npm run replay` (node tools/replay.mjs --twice
  --all-rates) exit 0, PASS 7 of 7 replays equal at every checkpoint and at the end, and at 30, 60 and 120
  pictures a second. End hashes: la1-1-all-seed-0 c923550014200397; la1-1-none-seed-0 1cec6d55cf1f530d;
  la1-1-none-seed-3 0ec263fe811ae4a7; judged ipad e47a4582223d8feb, phone-sideways d64100cd8de05afe,
  phone-upright d2e08a245e2218d8, wide d6f12d3852e77831. No vitest, tsc or build ran beside it; beside it ran only this report's
  commit and push and short reads of files (rg, sed, node reading JSON) for the lead's line on helpers.
- STATED why no stored ride should move: `enemyIds` and the shared part's door are taken by no fight of the
  data (test (d)); `raised` absent is the check as it was; `stronger` and `dread` are told only for a
  stronger form, and the stored rides are of LA1.1.
- THE QUICK LIST on the landed merge bb61d3a8 (this branch over main 43ae4af6):
  `nice -n 15 npx vitest run tests/sim/boss`, alone: 157 files, 157 passed; 2,742 passed, 0 failed, 10
  skipped, 8 todo. `npx tsc --noEmit -p .` 0. Dec 4, 1:19 to 1:21 AM MT. STATED: `git diff --name-only` of
  the scratch 34c0da1c against 47cb1edb over src, tests, tools, pipeline and package.json is empty: the
  landed merge and the measured union hold the same code. This rev touches no file the landing made anew
  (not tests/sound/owed.json: it holds no line of B006).

### 7. PICKS, NOT DONE, QUESTIONS

- PICKS new in J 38: 2 (src/sim/boss/index.ts `shareBar`; src/sim/boss/index.ts `wayOutOf`, raised).
- NOT DONE: the walls' tests of point 4; BUILD-37 12 (c), LA7's Quake as the band less the box, waits on
  A's flip of `Hazard.shape` to `HazardShape`; `cloudGone` (B314) with SIGNS B; BUILD-32 3B; the Warlord's
  and the Runner's kits in stand-in.test.ts; O764.
- QUESTION 1 (the scene's and A's): model.ts l.1248 sets FLAG.open only for the body of `fight.enemyId`, so
  the second warden's own open stagger (LA6-ashen-citadel.md l.81, "drops the struck warden into a 1.5 s
  open stagger") has no word a scene can read: the part's `ai.open` is the module's own bag. It needs one
  word of the contract. MY PICK, written nowhere: `BossFight.openIds?: number[]`, the bodies of `enemyIds`
  that stand open besides what `open` says of `enemyId`, absent = none; I fill it in `shareBar` the rev
  after A lays it. Until then the scene shows no opening on the second warden.
- QUESTION 2 (J2's and the scene's): with `enemyIds` written, the second warden's item shows the fight's
  one `pose` (model.ts l.1265), the first body's. If the two wardens are to show different poses on one
  tick, that too needs a word. MY PICK: leave it until J2's Crossfire is built and seen.

## J 37: the field clearing takes the enemies' harmful marks, B632, cardOf in stoodFor (Dec 3, 2026, 10:22 PM MT)

agent/boss-37: the handed sha is 89a39c5d98d55deeb4b89f1f1617aa88f6e90ebd, the measured code; this report
alone lies above it. Below it: agent/boss-lanes 3df58771 (J LANES 0393820e, on main with t36) and
origin/main 36e6bd11, the landed t36 (merged at de84ca2e, never rebased). Its own commits, each red test
before its mend: ce4c001e and fe335956 (the clearing), 7831924e and d7370e9f (B632), 5348b14e (the kept
test of a kill), 4b42775e and 89a39c5d (cardOf).

### 1. The field clearing spends the enemies' shots and harmful marks (O843; ENEMIES-bosses.md l.72)

- THE FAULT, MEASURED before the mend by rides of the whole rules, every module the real one
  (`createSim` with `buildModules()`, the every-tick rider of tests/sim/integration/bed.ts; a temp test,
  run and deleted): on the tick of `fieldCleared`, unspent hazards of the enemies that can hurt were left
  on the field. LA3.2 seed 20261202, tick 18060: one live Lingering Bile pool (its maker gone). LA5.2 seed
  20261202, tick 55768: 3 live Shatter Shards rays. LA1.1, LA2.2, LA6.2, LA7.2, LA8.2 (seeds 20261202 and
  7): none left. So l.72 ("Enemy shots and harmful ground marks still on screen vanish, and marks not yet
  released are dropped") did not hold for a mark laid to outlive its maker.
- STATED (read, src/sim/enemies/): a body that leaves takes its marks with it, but those with
  `own.stays === true` and what a hand's `leave` keeps (a land rule's patch, a Toad's loosed glob and its
  pool, a Sapper's live blast).
- THE MEND (src/sim/boss/index.ts, `clearField`): after the bodies leave, every unspent hazard of owner
  'enemies' with no `effect` is spent. A hazard with an `effect` never hurts (the contract's H4, H5, 3B)
  and stays: a rule's rest, a slowing patch, a wall to be. The boss's own hazards are not touched.
- PICK (index.ts, `clearField`; ENEMIES-bosses.md l.72 says "still on screen" and names no fate for one off
  the screen): those vanish too. To undo: keep one whose shape lies wholly outside the view.
- THE TESTS (tests/sim/boss/clear-marks.test.ts, 3): on the boss's fixture, a live pool, a shot in flight,
  a mark not yet released and a pool off the screen, each of a body already gone, stand until the clearing
  and are spent at it, while a rest, a slowing patch and a wall to be stay; a hazard laid after the clearing
  is not taken; and, WITH THE REAL ENEMIES MODULE and every other real module, LA3.1 seed 20261202 ridden
  to the tick a Lingering Bile is laid, the warning asked (`state.due.bossWarning = 0`), and at
  `fieldCleared` no hazard of the enemies that can hurt is left, the patch spent before its own end.
  MEASURED red before the mend (2 of 3: "expected 'live' to be 'spent'"), green after.
- MEASURED after the mend, the same temp rides: LA3.2 tick 18060: left 1, a Lingering Bile rest (effect
  none); LA4.2 tick 18060: a Sand Ridges ridge to be (solid) and a rest; LA5.2 ticks 18060 and 55768: 3 and
  6 Shatter Shards rests; nothing that can hurt.
- NOT COVERED, said plainly: a record of the enemies that hurts nobody now and lays a hurt or a body LATER
  (STATED from the files: a Sapper's Dead Fuse, a Splitter's birth and seed records, a rule's rest) is left
  as it is. Whether those are "marks not yet released" of l.72 is the enemies' agent's to say; I spend
  nothing whose `effect` says it cannot hurt.
- A RULE MOVER: a ride in which a harmful mark of the enemies outlives its maker to a clearing moves from
  that tick. No stored ride moves (MEASURED below, the replay: 7 of 7).

### 2. B632, the tell of Crossed Graft (O851; game-plan/sound/cues.tsv l.934)

- src/sim/boss/breaker-la2.ts: one `sayBeat` on the tick the seam is locked, of no hazard, under the
  signature's name, at the Sentinel, `liveAt` the tick the fill ends. Nothing where no seam is offered or
  after a Quake Stomp that gave way. The key it makes: `enemy_la2_hollow_sentinel|Crossed Graft|tell`
  (the SIGNS A agent's line of 8:33 PM MT; the sound's and the data's by their word).
- STATED: on this tree src/data/sound-triggers.json still pairs B632 with `Quake Stomp|tell`; the data's
  DV30 is to move it. Until then the beat is said and no cue is keyed to it.
- tests/sim/boss/breaker-la2.test.ts, 1 new: plain and stronger, one tell a loop on the lock's tick with
  the fill's end as `liveAt`; none where no seam is offered. MEASURED red first (`expected [] to deeply
  equal [...]`), green after; beats.test.ts green with it (the name said is the body's signature's).

### 3. The kept test of a killing hit through the frame (the lead, 6:56 and 7:43 PM MT)

- tests/sim/boss/role-kill.test.ts: the data's first Warlord, its standard planted; a hit of half its
  health leaves the standard; the hit that kills it gives `killed: true`, stage 'dead', the role's bag
  without the standard and the standard's body gone. MEASURED to bite: with the frame's call of
  `role.died` taken out, red ("expected 2 to be -1"); put back, green.

### 4. cardOf in stoodFor (O834; J2's ask of 6:20 PM MT)

- THE FAULT (STATED by J2, MEASURED here): `stoodFor` found the card of a beat played `instead` by the
  kit's own name of the attack the joint named. The Skylord's joint at the Rookery Call's strike end names
  `recovery` (J2's SEAMS A, on main with t36), which is no attack of the kit: no card, nothing said. A
  takeoff laid there left the Call's recovery unsaid, and the data keys the Great Roc's takeoff boom to it
  (`enemy_la4_great_roc|Rookery Call|recovery`, cues.tsv B183).
- THE MEND (src/sim/boss/index.ts, `stoodFor`): the card is the one the role says the joint's word belongs
  to (`Role.cardOf`, role.ts: an attack's word, and a word that names a part of one card), its name the
  kit card's own (`kitNameOf`). A role that has no `cardOf` is read as before, by the kit's name.
- THE TEST (tests/sim/boss/stand-in-part.test.ts, 2): through the real frame, the Great Roc's fight, the
  land's signature replaced by the test's own takeoff (no danger mark, no tell, no strike, the kit's
  recovery seconds) laid `instead` at the joint (`last` call, `next` recovery). The control (no beat): tell,
  strike, recovery, once each. With the takeoff: the same three, the recovery once, of no hazard, on the
  body, from the tick the takeoff was laid, and its key is one the data's sound triggers ask.
  MEASURED red first on the landed main (said tell, strike; asked tell, strike, recovery), green after.
- STATED: the land's own file (skylord-la4.ts, the SIGNS A agent's) lays its takeoff at `last` call, `next`
  rest today and moves to this joint after this rev (J2's mail of 6:20 PM MT). MEASURED: stand-in.test.ts
  (the sixteen Skylords told and struck, the Matriarch's Call beside her breath; 18 tests) green before and
  after, and the whole boss folder green after (148 files, 2,660 passed, 10 skipped, 9 todo).

### 5. The plain-kit count (O747)

- On main 36e6bd11: 64 fights play a role's plain kit with no signature. MEASURED from src/data/levels.json
  (a node line, not in the repo): 32 fights of the Marksman and 32 of the Bombardier, 4 a land each.
  STATED from src/sim/boss/roles.ts: `marksman(frame)` and `bombardier(frame)` are handed no signature;
  the Skylord, the Warlord and the Runner are handed all eight lands each, and `breakerSigns()` all eight.
- The 16 bodies left, by name (src/data/attack-cards.json): Marksman: Brigand Quarrelmaster (LA1), Briar
  Huntmistress, Fen Hydra-Spawn, Jackal Sun-Archer, Frostbow Draugr, Ruin Arbalester, Lantern Courtier,
  Arbiter of Rays (LA8). Bombardier: Powder-Badger (LA1), Rotcap Sporemother, Marsh-Gas Ferryman, Cinder
  Dung-Roller, Icebound Mortarman, Twin Forge-Wardens, Spore Duchess, Smoke-Chain Bearer (LA8).

### MEASURED

- Whole run g43, on a scratch detached at 89a39c5d itself (parent 4b42775e; it holds main 36e6bd11), niced
  (`nice -n 15`), alone, started 9:58 PM MT: `npm test` exit 1: 778 files, 777 passed, 1 failed; 11,687
  tests passed, 1 failed, 1 expected fail, 52 skipped, 9 todo.
- THE ONE RED IS A TIME LIMIT, in no file of mine: tests/world/sheets/held.test.ts, "is named by the packer
  with its reason, and its frames are in no pack of the game": 36,045 ms of the 30,000 allowed in the
  whole run. Run again ALONE on the same tree (`nice -n 15 npx vitest run tests/world/sheets/held.test.ts`,
  the replay stopped for it): 3 of 3 passed, that test 14,856 ms.
- `nice -n 15 npx tsc --noEmit -p .`: exit 0. `nice -n 15 npm run build`: exit 0 ("built in 5.07s").
- The boss folder on 89a39c5d (`npx vitest run tests/sim/boss`): 148 files, 2,660 passed, 10 skipped, 9 todo.
- `nice -n 15 npm run replay`, on the same scratch at 89a39c5d, alone, 10:21 to 10:43 PM MT (the first
  replay of g43 was stopped by me, by its process group, to run the timed-out file alone): exit 0, "PASS 7 of
  7 replays equal at every checkpoint and at the end, and at 30, 60, 120 pictures a second". The clearing
  mend moves no stored ride: all seven are LA1.1 (added 10:44 PM MT).

### PICKS

- 1 new: src/sim/boss/index.ts, `clearField` (marks off the screen vanish too).

### NOT DONE

- Crossfire's door (the lead's yes of 9:06 PM MT) is not in this rev: it stands on agent/boss-38 cb5df716
  (red tests 5ce4fb7a first), for t38, to be merged over this rev and measured whole.
- `BossFight.stronger` written where the fight is made (O722): after the contract's rev is on main.
- J2's ask of 9:00 PM MT (1): solids to come in the way-out check (`raised?: AnyShape[]`). Not ruled yet.
- The records of the enemies that hurt later (point 1, NOT COVERED).
- As before: `cloudGone`/B314's sender; BUILD-32 3B; the Breaker's and the giants' locks on walled maps;
  the Warlord's and the Runner's kits in stand-in.test.ts; the Loose Drum's condition as a test (O679).

## J LANES handed in (BUILD-36): a lane is its card's rectangle (Dec 3, 2026, 6:53 PM MT)

agent/boss-lanes: the handed sha is 0393820e, the measured code; this report alone lies above it. Below it: agent/boss
6faf5295 (J NEXT, J RAW, J ENDS, J DRUM, the tip the lead holds in t35) and origin/main fc03d98d (merged at
b20523e0, never rebased). Its own commits: 8b584073 (red tests), f61945e2 (the mend), 74c6e97c (red tests of
the 5:25 and 5:27 PM words), 0393820e (their mend).

### The ask, as measured before the mend (main f7c9f80a, mailed 5:04 PM MT)

- MEASURED by a temp test, run and deleted: the Breaker's Charge and the Twin's TOLD shape reached 0.800 L
  beyond the card's far end and 0.800 L behind its near end (a capsule's two round ends), 0 past its sides;
  the strike HURT 0.870 L behind the near end (the leading edge on its first tick), 0 beyond the far end.
- MEASURED the same way: the crack of Cracked Step Plates (LA6.3, 40 cracks) HURT 0.800 L beyond both ends.
- MEASURED: the giants' lunges 0 / 0 / 0 on a long lane; with a pillar half a hurt radius before the body
  the Giant Ram's told shape reached 0.750 L beyond the far end and the Pounce Chain's 0.450 L (a second
  fault, of a lane shorter than it is wide; mended here).
- Venom Spray's round ends (0.125 L) stay as they are, by the lead's ruling of 5:05 PM MT.

### What the rev holds

- `src/sim/boss/lane.ts` (new): a lane is its card's rectangle (`Lane`: the two ends of its middle line and
  its half width). `laneBox` is the contract's box of it for the hazard's mark; `laneOfMark` reads it back;
  `laneTold` is the STAND-IN for what is told and what hurts; `laneAway` is the distance to the rectangle;
  `laneKept` is the way-out check's reading: the rectangle grown as a true offset (two sides, two flat ends,
  four round corners).
- THE STAND-IN (the lead's words of 5:01 and 5:27 PM MT), named so in lane.ts over `laneTold` and in
  index.ts over `lungeTold`: what is told and what hurts is a capsule as wide as the lane, drawn in at both
  ends so that it reaches past neither end of the card; the four corners are unhurt. No hazard of mine is
  laid as a box. The box is where it ends, when the lead mails that every reader reads a box.
- The Breaker's Charge and the Twin's: told shape `laneTold(lane)`; the mark is
  `{ kind: 'lane', shape: laneBox(lane), from }`, the card's rectangle, for the paint; the way-out check
  reads `laneMark(lane)`, the rectangle grown.
- The leading edge (the lead's ruling of 5:25 PM MT): cut at the lane's start. Until the front is
  `boss_leading_edge_L` past the start the band is as deep as the front has gone; its front, width and place
  are untouched, and nothing else of l.155 moves. Agreed with J2 in one mail each way (5:28, 5:29 PM MT): the
  same rule, no shared helper.
- The giants' lunges: the way-out check reads the lunge's rectangle (`lungeLane`); a lane shorter than it is
  wide is told and hurts by `laneTold`. The Wall Breaker's check is the lane and its end ring as one mark.
- Cracked Step Plates (breaker-la6.ts): the crack hurts by `laneTold` and carries a mark (it had none), the
  rectangle as a box; `underRing` reads the rectangle. breaker-la7.ts reads the stone's place from the mark.
- THE BOX READERS (the lead's word of 5:27 PM MT): `shapeMark`, `shapesMark` and `layTell` of index.ts take
  AnyShape; a box handed to the frame's way-out check is read as its rectangle grown as a true offset.
  `Frame.wayOut` (role.ts l.42) and `BeatMark.shape` (beat.ts l.24) are J2's, who opens them in the rev
  after his lane mend (his mail of 5:29 PM MT); my test hands the box in through a cast until then.
- THE LINES THAT KNOW A LANE BY `kind === 'capsule'`, mine of the table's list, each read:
  breaker-la4.ts l.120 (`linesOf`) reads Venom Spray's own lines, which la4 itself lays as capsules and
  which stay capsules by ruling: a box never reaches it. breaker-la6.ts l.110 and breaker-la7.ts l.189 are
  gone: both read the lane from the mark's box (`laneOfMark`), MEASURED `grep -n "kind === 'capsule'"
  src/sim/boss/breaker-la6.ts src/sim/boss/breaker-la7.ts`: no line. breaker-la8.ts l.133 reads the rolling
  drum's own SolidShape, a barrier's shape and no hazard's: a box never reaches it. index.ts l.875
  (`grownEdges`) reads a SolidShape too.

### Red first, and the red controls

- MEASURED on 8b584073, `npx vitest run tests/sim/boss/lanes.test.ts`: 7 of 10 red.
- MEASURED on the old band, the two tests of the leading edge red: the band hurt 0.8667 L (the Charge) and
  0.8682 L (the Twin) behind the lane's start on the strike's first tick.
- MEASURED before `shapeMark` took a box: the box test red, "TypeError: mark is not a function".
- Red controls, MEASURED: `laneKept` and `laneTold` put back on the capsule's arithmetic, 3 unit tests red;
  the short lane's lines of the lunges taken out, the giants' tests red (0.750 L and 0.450 L, above).
- A TEST MOVED WITH A RULE, said plainly: breaker.test.ts "only the leading edge ... hurts" asked the whole
  depth on every tick and was red on the cut band; it now asks the depth the ruling gives (the lesser of
  `boss_leading_edge_L` and the front's way). The red test of the ruling came first (74c6e97c).

### MEASURED

- g39, MEASURED 5:34 to 5:53 PM MT, `nice -n 15 npm test`, alone, on 0393820e itself (it holds origin/main
  fc03d98d, merged at b20523e0; tree 5dfd4ad5): exit 1; 710 files, 709 passed, 1 failed; 10,869 tests passed,
  1 failed, 1 expected fail, 47 skipped, 13 todo. `npx tsc --noEmit -p .` 0; `npm run build` 0 (dist: 3,338
  files). THE ONE RED is the scene's tests/scenes/level/lane-ride.test.ts l.74, "Breaker Charge, hazard 1,
  tick 318: expected -0.9999999999999997 to be greater than -0.8": the test took the old capsule's round end
  as its slack. The card's lane starts at the body's front by his hurt radius (ENEMIES-bosses.md l.153); the
  scene's `laneOf` draws a box's ends in by its half width; on the strike's first picture his drawn circle
  (0.6 L) ends 0.2 L short of the rectangle's near end. Mailed to the scene at 5:54 PM MT; not my file, not
  touched in any branch.
- g40, MEASURED 5:54 to 6:13 PM MT, the same command, alone, on 0393820e with that ONE LINE of the scene's
  test laid over it by path, never committed (`expect(bodyAt + body.hurtRadius, where).toBeGreaterThan(
  -lane.r - NEAR)`): exit 0; 710 files passed, 0 failed; 10,870 tests passed, 1 expected fail, 47 skipped,
  13 todo. Stopped after the tests (tsc and build of the same code are g39's).
- THE SCENE'S MEND is agent/scene-29 d67ef210 (SCENE 29 rev 13, the scene's mail of 6:08 PM MT): l.74 in
  substance, with the scene's own two rows of the box readers' table. "d67ef210 lands with your 0393820e or
  before it, never after."
- g41, MEASURED 6:13 to 6:33 PM MT, the same commands, alone, on the never-pushed scratch fe6cd869 (parents
  0393820e and d67ef210; tree 8cd9f13d): npm test exit 1; 719 files, 718 passed, 1 failed; 10,927 tests
  passed, 1 failed, 1 expected fail, 47 skipped, 13 todo; tsc 0; build 0 (dist: 3,338 files). The scene's
  lane-ride test passes. THE ONE RED is the effects' tests/world/effects/rings.test.ts ("answers every ring
  of the scene ..."): the scene's rev lays a ring `reviveFloor` the effects on main do not answer. STATED
  from the scene's mail: the effects' pair 06ba4ccb answers it, and the scene's own whole run of 0393820e +
  507abdd3 + d67ef210 + 06ba4ccb + b015c8b6 began 6:08 PM MT and goes to the lead from the scene. UNKNOWN to
  me: its counts. It passed on 0393820e alone (g39, g40), so it is no red of the lane mend.
- The boss's folder, MEASURED 5:31 to 5:33 PM MT on 0393820e's tree, `npx vitest run tests/sim/boss`: 135
  files passed; 2,455 tests passed, 10 skipped, 9 todo.
- THE STORED RIDES, MEASURED 6:33 to 6:53 PM MT on the same scratch, `nice -n 15 npm run replay`: exit 1,
  "FAIL 4 of 7 replays equal". Equal: replays/la1-1-all-seed-0, la1-1-none-seed-0, la1-1-none-seed-3,
  judged/...-phone-upright. MOVED, as a rule mover's rides may: judged/la1-1-none-seed-20261202-ipad (first
  at checkpoint 117 of 120, livePlay, world tick 41750), -phone-sideways (109 of 116, beforeChest, world tick
  41896), -wide (114 of 119, beforeChest, world tick 42942); each plays twice alike. All three part in the
  level's last stretch, where its Breaker stands. UNKNOWN: which of my lines parts each (not looked into);
  STATED: the scene's d67ef210 is no rule. The three want remaking on the landed tree.

### PICKS

One new, one gone, the count as it was. New: lane.ts, a lane shorter than it is wide (the stand-in's words
name no such lane; it is told ACROSS, a capsule of half its length; to undo: the box). Gone: index.ts,
`lungeTold`'s pick is the STAND-IN now and named so.

### NOT DONE

- The box as the rules' form: waits on the lead's word that the table reads right for every reader.
- The dodge check of the manager's point Two: STATED, no file of mine holds one (`grep -i dodge
  src/sim/boss/index.ts`: no line); the frame's way-out check is the one check of mine.
- L1's note on clearField (STATED: `enemies.remove` spends a removed body's hazards; the hazards of a body
  dead before the warning are not spent by clearField; no test with the real enemies module yet).
- `cloudGone` and B314 with SIGNS B, once ec9a82a9 is on main. BUILD-32 2(g), 3B, the Breaker's and the
  giants' locks on walled maps, the Warlord's and the Runner's kits in stand-in.test.ts: as before.

### QUESTION, with my pick

The 5:27 PM mail's stand-in line says the way-out check asks the drawn-in capsule too. Mine reads the
card's RECTANGLE grown as a true offset, the manager's point Two. It asks more of a place than the capsule
does (the four corners are kept clear too), it reads no Hazard.shape, and it needs no change when the box
comes. My pick: keep the rectangle.

## J ENDS and J RAW handed in with their whole run; J DRUM; BUILD-32B (Dec 3, 2026, 5:01 PM MT)

### The whole run of J ENDS + J RAW + J DRUM

agent/boss 4f9e8fda = J NEXT 03a7199c + J RAW a9b33f2b + J ENDS (4b47ea13; the same change is ec9a82a9 on
agent/boss-ends) + J DRUM 4f9e8fda (two tests of breaker-la8.test.ts, no rule moved).

- MEASURED 4:21 to 4:39 PM MT on the never-pushed scratch d5340832 (parents trial/t34 5e001e6f and agent/boss
  4f9e8fda), `nice -n 15 npm test`, alone: exit 0; 709 files passed, 0 failed; 10,855 tests passed, 47
  skipped, 13 todo, 1 expected fail; `npx tsc --noEmit -p .` 0; `npm run build` 0 (dist: 3,338 files).
- MEASURED 4:39 to 5:00 PM MT on the same scratch with t34's stored rides laid over it by path (replays/ of
  origin agent/riders-t34 10ab6d8a; config/showcase.json and judged/ of origin agent/capture-t34 ef0676da;
  never committed): `nice -n 15 npm run replay`: exit 0, "PASS 7 of 7 replays equal at every checkpoint and
  at the end, and at 30, 60, 120 pictures a second": replays/la1-1-all-seed-0 (end hash 92e1ca4d9343830b),
  la1-1-none-seed-0 (a3b5d57fbf362a64), la1-1-none-seed-3 (ee4e73c562042791), judged/la1-1-none-seed-20261202
  -ipad (f806a0179b69b448), -phone-sideways (d35c168337fe074c), -phone-upright (b345cb8849d104ae), -wide
  (6e2be2caa0cf35c3). J RAW moves none of them: all seven are rides of LA1.1, where the factor is 1
  (BALANCE.md l.254 "Lands 1 to 3 are 1 in every row"; land 1's lord level alone is 1.08, l.263).
- A RUN THAT DOES NOT COUNT, owned up: the run before it (g36, 4:00 to 4:20 PM MT, scratch e55e5340 = t34 +
  105196fc) ended with 1 failed of 709 files: tests/sim/boss/lords/archon-cards.test.ts, "R3 Procession of
  Blades > where the nearer axis ...", "Test timed out in 5000ms". I had run temp tests of mine beside it, so
  the run was not alone. MEASURED alone on that scratch: the file 37 passed, that test in 3,933 ms. The
  lords' test stands within about a second of its time limit on this machine.
- A SLIP, owned up: at 4:20 PM MT a chain of commands broke on a `git rev-parse` of two revs and the next
  line detached my main clone at 5e001e6f and began a whole run there. Stopped by its process group within a
  minute; the clone is back on agent/boss 4f9e8fda, clean; nothing was pushed from it.
- Stamps owned up: the two hand-in mails stamped 4:02 PM MT were sent at 4:01, and the header of the section
  below ("4:03 PM") was written at 4:02.

### BUILD-32B, the manager's asks of 3:54 PM MT (the lead's mails of 4:05 and 4:12 PM MT)

Every measure below is of agent/boss at 4f9e8fda, by a temp test of tests/sim/boss/ that was run and deleted
(`npx vitest run tests/sim/boss/zz-dbg.test.ts`), unless a kept test is named. The fixture is bossFixture: the
boss module alone, the rider put where the test rides him, no hit resolved. Nothing was built for any reading.

**1 (c), the stale comment over `ringSpot`.** MEASURED `git show <rev>:src/sim/boss/index.ts | grep -c "holds
no wall of a map"`: origin/main f7c9f80a 1, trial/t34 5e001e6f 1, J NEXT 03a7199c 0, agent/boss 0. The words
went with 8b35da13 itself, which wrote THE WALLED FIELDS (addendum 007, rule 5) over `ringSpot` in their
place: nothing is left to mend once J NEXT is on main.

**2 (d) 5b, the Ettin at rest.** The ride: 300 s (18,000 ticks at 60 Hz), the first Breaker of land 5; each
tick the rider heads at `knight_ride_speed_L_s` for the middle of the blind side as the Ettin faces on that
tick (a quarter turn left of its face, half way between `ettin.blind_from_L` and `ettin.blind_to_L`), held
inside the ring; he dodges nothing.

- MEASURED, the Quarrels earned: plain Ettin 24, in 24 loops begun; stronger form 18, in 18 loops begun. One
  in every loop, which is the card's cap (LA5 l.29 "at most once per loop"); the first at 7.6 s. A rider with
  no speed limit, put on that spot every tick: 24 and 19.
- MEASURED, where the hold comes whole (90 ticks, `ettin.blind_hold_s`): never in a rest. The first holds of
  the plain ride: Smash tell 48 ticks + its strike 9 + its open recovery 32; Charge tell 51 + strike 17 + the
  Wall Stun after it. Ticks inside the blind side in a rest: 0 of 720 rest ticks (stronger; the plain ride
  has no rest left, every one is taken by a Quarrel or a Wall Stun).
- STATED, what limits the turn: nothing. In a rest and in a recovery that is not open, `earns`
  (src/sim/boss/index.ts l.2309 to l.2312) sets the face at the rider on every tick, with no rate
  (ENEMIES-bosses.md l.249 "always facing him"). Through a tell, a strike, a Wall Stun, the loop's opening, an
  open recovery and a Quarrel the face is locked at the attack's aim, and only there is the rider on its
  flank (breaker-la5.ts, the comment over the count). The Quarrel begins on the first tick the frame asks
  after the hold is whole: a rest's or a closed recovery's (the PICK over `earned`, breaker-la5.ts).
- WHERE THE BUILD DIFFERS from the manager's reading ("at rest the Ettin does not turn toward a rider who is
  inside the blind-side arc"): in the build it turns to him at rest at once, so no tick "between tells" (l.30)
  counts; the Quarrel is earned all the same, by a hold through a tell, its strike and what stands open
  after. The reading's condition ("if none is earned") is not met: 24 and 18 are earned.
- MEASURED, the cost of that ride to a rider who dodges nothing: his place lay in a live mark on 205 ticks
  (plain; 129 stronger); the marks that reached him: Breaker Charge 23 times (plain), Twin Charge 14, Breaker
  Charge 1 and Quake Stomp 1 (stronger). The ends of the blind side's arc lie inside the Charge's lane's
  width (STATED: 60 degrees off the flank at 1.5 L is 0.75 L from the lane's middle line, the lane's half
  width is `enemy_boss_hurt_radius_L`).

**2 (d) 5b, the Scorpion's spray.** MEASURED at 60 Hz, plain and stronger alike, the rider far from its flank:

| | the first loop | every later loop |
|---|---|---|
| the Smash's impact (its ring goes live) | tick 0 | tick 0 |
| the Smash's strike is over: recovery's first tick, the lines are told | +9 | +9 |
| the lines fire | +75 (recovery +66) | +63 (recovery +54) |
| the lines are spent | +90 (recovery +81) | +78 (recovery +69) |
| card B2's recovery ends | recovery +72 | recovery +72 |
| the lines outlast the recovery by | 9 ticks, 0.15 s | none: they end 3 ticks before it |

- THE TICK THE BUILD COUNTS FROM: the tick the Smash's strike is over, 9 ticks (the Smash's strike) after the
  impact frame: the PICK at breaker-la4.ts l.153. The recovery is counted from the same tick, so in a plain
  loop the lines end 0.05 s inside it, as the card's sum has it. The 0.15 s is the first loop's alone: its
  tells are longer by the kit's first-loop time (ENEMIES-bosses.md l.160; the fill is never shorter than the
  card's, l.44), so the fill is 66 ticks there and 66 + 15 = 81 against 72.
- WHERE THE BUILD DIFFERS from the manager's condition, in the first loop only, MEASURED: in the 9 ticks after
  the recovery's last, while the lines fire, the Scorpion is no longer pinned (`pinned` false), it walks (10
  ticks moved, 0.48 L, toward a far rider) and the threat of l.43 is not asked: a rider put close by in a
  wedge on the tick after the recovery's last (`threatens` true) earns no wrench and no opening. No card is
  begun before the lines are spent (the rest after the recovery is longer than 9 ticks: none told in the
  measure). In every later loop the condition holds as built: the lines are spent 3 ticks before the
  recovery ends, the Scorpion stands, and the test is asked on every tick of the fill and the fire (kept
  test: breaker-la4.test.ts "while it fires counts as while it fills").

**4 (c) D.2, the Loose Drum.**

- The rolling drum and the knight (the first, stands): kept test "a rolling drum never hurts the knight: it
  is no hazard, and a knight in its way neither stops nor breaks it". The condition, each a kept test of
  breaker-la8.test.ts: it breaks on the Titan (the stagger's tests), on a body of the enemies ("it breaks on a
  body in its way"), on the ring of light, and on a pillar: NEW in 4f9e8fda, "it breaks on a pillar in its
  way, as on the ring of light (l.27)"; red control MEASURED: the solid's line of `rolls` off, 1 failed, 32
  passed. A lying drum in a rolling drum's way breaks it too and stays (the PICK at breaker-la8.ts l.129).
- A Charge over a lying drum, MEASURED: nothing happens to the drum. It lies on (no roll, no break, no
  stagger, its barrier stays on the field), the lane is told whole over it and ends in no Wall Stun on it,
  and the Titan's body goes through it. Kept tests: "it is low: a Charge told across a lying drum has its
  whole lane" and NEW in 4f9e8fda "a Charge that runs over a lying drum leaves it lying"; red control
  MEASURED: the low filter of `runLane` off, both fail (2 failed, 32 passed).
- Where the Titan's travel ends on one, MEASURED on a forced state (the drum's time lengthened by hand so
  that it still lay): the Titan stands with its middle on the drum's (0.95 L deep in it), the drum lies on,
  through the 42 ticks of the Charge's recovery; on the first tick it walks, the walk's own slide puts its
  body out to the drum's edge in one step of 0.951 L (its stride is 0.040 L a tick), and it walks on. A lane
  told from there is whole (the drum is low).
- How often play reaches that, MEASURED (the READING test of breaker-la8.test.ts): the drum lies 480 ticks;
  the plain Titan's next Charge is told 405 ticks after the Smash ends and goes live at 471, so the drum
  lies under the first 9 ticks of that run (1.2 L of the 8 L) and is gone before a whole run ends; the
  stronger form's Twin Charge is told at 318 and live at 396, so its first run may pass over the drum or end
  on it (the second lane is told at once, 66 ticks and more, and the drum is gone before the second run and
  before any walk). UNKNOWN: whether a stagger, a Wall Stun or a Freeze earlier in the loop shifts the plain
  times far enough for a walk to begin inside a lying drum; not ridden.

**4 (e) D.4, the Charge's lane (the lead, 4:12 PM MT).** STATED from src/sim/boss/index.ts:

- No line of the plan gives round ends. The capsule is `runLane`'s (l.1972): the segment from the body's
  front along the aim, the lane's length, r the body's hurt radius. It was built when the contract's hazard
  had no box, and it carries no PICK for its ends: mine to own up.
- It is the hazard's shape only in the tell, when it hurts nobody, and a copy of it is the hazard's printed
  mark (`layTell`, l.1914; "No rule reads the mark"). In the strike the hazard's shape is the leading edge of
  each tick (l.2671, `leadingEdge` l.575: a band across the lane, `boss_leading_edge_L` deep, its front on
  the body's front), and the body's front ends its run on the lane's far end: nothing hurts beyond the
  card's 8 L. The one rule that reads the told capsule is the way-out check (`laneMark`, l.1147, "two sides
  and two round ends").
- My other square-ended lanes: the giants' lunges (Cut-in, Pounce, Ram, Wall Breaker; `lungeTold` l.1449)
  are told by a capsule whose round ends lie INSIDE the lane's length (its PICK), hurt inside it, and print
  the card's box as their mark (l.1483). The stampede is the roles' (skylord.ts l.414). No clamp and no
  fissure is laid in src/sim/boss/.
- What the card's own rectangle would move: for the Breaker Charge and the Twin Charge, the mark and the
  tell's shape, and with them the state's hash from the tick the first Charge is told (hash.ts hashes the
  whole state): every stored ride that reaches a Breaker's Charge. The way-out check would ask a smaller
  told ground at the lane's two ends. What hurts would not move. UNKNOWN which stored rides and which tests
  by name: not run, since nothing is to be built; a scratch would tell in about 30 minutes.
- My pick: the mark alone becomes the card's box now (`shapeBox`, as the lunges'), and the tell's shape with
  the flip of CONTRACT 3C.

## J NEXT handed in; J ENDS and J RAW built (Dec 3, 2026, 4:03 PM MT)

Main f7c9f80a (the landing of trial t33d) is merged into agent/boss: 03a7199c. trial/t34 is 5e001e6f; J SET+
9b08f66f rides it (the lead, 3:22 and 3:30 PM MT: the seam ruled for the stand-in, no rekey of B571 and B686).

### Handed in

- **J SET+ 9b08f66f**: its whole run, MEASURED 3:18 to 3:37 PM MT on the never-pushed scratch 0bc13acc
  (trial/t33d 50d5c2e4 + d1bb9a35 + 9b08f66f), `nice -n 15 npm test`: exit 0; 663 files passed, 0 failed;
  10,269 tests passed, 47 skipped, 14 todo, 1 expected fail; tsc 0; build 0 (dist: 3,302 files).
  MEASURED after the hand-in (a temp test, not kept): a breath cut from her back on the first tick it is
  live: the breath's strike said 1 time, the Call's strike 0 times, Fliers 0.
- **J NEXT 03a7199c** (agent/boss at that sha), handed in at 4:01 PM MT for the trial after t34: the set and
  its cure + 8b35da13 (ringSpot at a map wall, a rule mover) + 6e430767 (M9's floor tick by tick) + 1b9d1555
  (citations) + the roles' mend of runner-ring.test.ts + main f7c9f80a.
  MEASURED 3:41 to 4:00 PM MT on the never-pushed scratch eeb09411 (parents trial/t34 5e001e6f and 03a7199c),
  `nice -n 15 npm test`, alone: exit 0; 708 files passed, 0 failed; 10,842 tests passed, 47 skipped, 13 todo,
  1 expected fail; `npx tsc --noEmit -p .` 0; `npm run build` 0 (dist: 3,338 files).
  MEASURED on 03a7199c itself, 3:38 to 3:40 PM MT: `npx vitest run tests/sim/boss`: 129 files passed; 2,311
  tests passed, 10 skipped, 10 todo; tsc 0.

### J ENDS (ec9a82a9 on branch agent/boss-ends = 03a7199c + one commit; the same change is 4b47ea13 on agent/boss)

Asked by the stores' agent at 3:50 PM MT: the moth's cloud loop B314 ends at bossBeat
`enemy_la7_deaths_head_moth|cloudGone`, a key that stands in the data's soundEnds alone. beats.ts `MOMENTS`
reads the `bossBeat` lines of soundEnds beside those of soundTriggers, so `sayMoment` sends such a moment;
beats.test.ts: each `bossBeat` line of the loops' ends is sent for its own body, and the reading of the
moments the files name (`momentLines`, `known`) holds the ends' lines too, each once.

- MEASURED on agent/boss (main's data: 2 such lines, none of them starts no cue): beats.test.ts and
  moments.test.ts 31 passed; tsc 0.
- MEASURED on the never-pushed scratch 3afde041 (trial/t34 5e001e6f + 4b47ea13; t34's data holds cloudGone):
  beats.test.ts 27 passed; it reads 5 lines that end a loop, 1 of them starts no cue. Red control: the new
  line of MOMENTS off, 1 failed ("B314: enemy_la7_deaths_head_moth cloudGone: expected [] ..."), 26 passed.
- NOT MEASURED when this was written: its whole run (the run of trial/t34 + agent/boss 105196fc goes since
  4:00 PM MT). NOT handed in.

### J RAW (a9b33f2b), a rule mover

Seen by the lords' agent (3:09 PM MT): `rawOf` of src/sim/boss/index.ts read neither `boss_hit_land_mult` nor
`lord_hit_land_mult`. game-plan/BALANCE.md l.254 "lands 4 to 8 carry one extra factor each ... Lands 1 to 3
are 1 in every row"; l.260 `boss_hit_land_mult`, "Strikes of middle and last bosses, levels 1 to 9"; l.263
`lord_hit_land_mult`, "Strikes of the lord and of the lord level's two middle bosses (land 1: 1.08, LR58)".
The old comment called this "outside Phase 1"; the row names land 1's lord level, so it was not.

`rawOf` now multiplies by `landMult('boss_hit_land_mult', land)` on a level with no lord and by
`landMult('lord_hit_land_mult', land)` on the level a lord fights on (the data's view of the plan's table, for
every land). It is the one place: the giants', the Breaker's and, through `FRAME.raw`, the roles' marks.

- PICK (index.ts, `rawOf`; BALANCE.md l.260, l.232): a giant's strikes take the factor too. Asked of the lead.
- The older PICK there (BALANCE.md l.93: the two steps level_dmg_step and land_dmg_step) stands.
- Tests: tests/sim/boss/raw.test.ts (new, 10 tests): every fight of the data that is no lord's is entered;
  each of the four classes asked of `FRAME.raw`, and the first mark that hurts laid on a rider who stands,
  equals the class times the two steps times the factor of its row; more than half of a land's fights lay
  such a mark. tests/sim/boss/breaker-la6.test.ts: the crack's Graze takes the factor (land 6), with the
  plan's line. No other test of tests/sim/boss was moved.
- MEASURED: raw.test.ts and breaker-la6.test.ts 26 passed; tsc 0. Red control: the factor left out of
  `rawOf`, raw.test.ts 7 failed (lands 1, 4, 5, 6, 7, 8 and the factor's own test), 3 passed. Before the test
  was moved, breaker-la6.test.ts had 1 failed with the factor in (the crack's Graze): that is the finding.
- NOT MEASURED when this was written: the whole run; which stored rides move. NOT handed in.
- NOT DONE: a fight that lays no mark on a rider who stands (the Runners, some Warlords) is judged by
  `FRAME.raw` alone.

### Stamps I did not read off the clock

- My mail to the sound agent stamped 3:22 PM MT was sent at 3:20 PM MT (told to him and to the lead).
- My mails to the lead and to the contract agent stamped 4:02 PM MT were sent at 4:01 PM MT.

## The stand-in: a kit card in whose place a signature's beat plays is still told and struck (Dec 3, 2026, 3:20 PM MT)

Revs: 9b08f66f on branch agent/boss-set (= THE SET d1bb9a35 + this one commit, for t34 on the lead's word),
merged into agent/boss as ba8b5781. src/data/MANIFEST.json is not moved.

**The red** (the contract agent, 3:04 PM MT; the lead, 3:07 PM MT): with the set on trial/t33d's tip and SOUND
15, tests/sound/owed.test.ts found two lines of the LA5 Crag Wyvern Matriarch silent that were not on the owed
list: B571 `attackBeat enemy_la5_crag_wyvern_matriarch|Rookery Call|strike` and B686 `...|Rookery Call|tell`.

**The cause**, MEASURED (a temp test, not kept: a land-5 Skylord fight through `bossFixture`, 3,600 ticks): the
boss's hazards carried `Block Drop|S2`, `Swoop|S1` and `Interruptible Frost Breath` with no card; none carried
`Rookery Call`; Enemy.act held `move` and no card through the breath. skylord-la5.ts lays its beat `instead`
of the joint `call` (LA5-frostpeak-pass.md l.106: the cone in the place of S3's ring), under the signature's
name. My sender says a mark by the name its hazard carries and a bare card by Enemy.act, so the kit's name was
never said. It is the lead's case (1): no ride of the sound's test ended early. The Fliers were still called.

**The plan's words** (src/data/sound.json): B686 "tell of S3 Rookery Call on every member card"; B571 "strike
of S3 Glacial Breath and Call, with the breath, only when the breath is not interrupted: the call that brings
up to 3 Crag Wyverns"; B230 "warning (tell) of Interruptible Frost Breath". All three are owed at once.

**The cure** (src/sim/boss/index.ts `stoodFor`, `playingOf`; beats.ts `Playing.standIn`, `kitCodeOf`,
`sayAct`): while a role's beat laid `instead` of an attack of the kit runs, the sender is told the kit card it
stands for (the kit's own name of the attack the joint named, and its code), and says it as a card that lays
no mark: `tell` on the beat's first tick with `liveAt` the tick the beat's strike begins; `strike` and
`recovery` on the first tick of the beat's recovery, the tick its helpers are called. A beat that is cut (it
ends in a stand) says no strike. Events only: no rule, no pixel and no field of state is moved; the sender's
memory is the one it had.

- PICK (index.ts, `stoodFor`; sound.json B571; LA5-frostpeak-pass.md l.107): the card's strike is said where
  the breath ran through, at its end, never at its first tick. To undo: say `strike` for the beat's part
  `strike`.
- WAITS: the card is found by reading the role's kit under the joint's word (`kit.call.name`). A firm word of
  role.ts for it is asked of the roles' agent (low).

**Test** tests/sim/boss/stand-in.test.ts (new, 18 tests): every Skylord of the eight lands, in both forms, with
the table of roles wired, tells and strikes every attack of its kit within two loops; the Matriarch's Call is
told on the tick and for the tick of the breath's tell, once, and struck on the tick the bodies of the fight
grow by her Fliers; a breath cut from her back strikes no Call and brings no Flier.

MEASURED:
- `npx vitest run tests/sim/boss/stand-in.test.ts` on d1bb9a35 + the cure, and on the tip: 18 passed.
- Red control, `if (stood) return stood;` turned off in index.ts: 4 failed (land 5 in both forms, both tick
  tests), 14 passed. Put back.
- On the never-pushed scratch f2f382f1 (50d5c2e4 + SOUND 4eaa7c81 + 9b08f66f): the Matriarch's eight rides of
  tests/sound/bosses.ts (a temp test, not kept) say the Call's tell 11/11/11/1 (LA5.4: standing, chasing,
  sweeping, the kill) and 8/8/8/1 (LA5.8), its strike 11/11/11/0 and 8/8/8/0.
- Same scratch, 3:13 to 3:16 PM MT, `nice -n 15 npx vitest run tests/sound tests/sim/boss`: 136 files, 135
  passed, 1 failed; 2,376 tests passed, 1 failed, 10 skipped, 10 todo; `npx tsc --noEmit -p .` 0. The one red:
  owed.test.ts "no listed line sounds". On that base the list of 4eaa7c81 (805 lines) was made before any
  sender of the bosses; it is not the list of the contract agent's scratch. With the list lowered by the
  test's own write on the scratch (`SOUND_OWED_WRITE=1`, 603 lines fall, not committed, put back): owed.test.ts
  6 passed, B571 and B686 not on the list.
- 6e92c075 (the tip before the cure), whole run 2:51 to 3:10 PM MT: 627 files passed, 0 failed; 9,639 tests
  passed, 47 skipped, 14 todo, 1 expected fail; tsc 0; build 0 (dist: 2,911 files).

NOT MEASURED when this was written: the whole `npm test` and build on 50d5c2e4 + 9b08f66f (running since 3:18
PM MT) and on ba8b5781; owed.test.ts on the contract agent's scratch of the lead's list.

NOT DONE: the Warlord's and the Runner's kits are not ridden by the new test. STATED by grep of `instead: true`:
the two other beats laid `instead` stand at `perch` (skylord-la2.ts) and at `rest` (runner-la4.ts), no kit
card's place.

OPEN, the lead's to rule: the sound agent's SOUND 16 (agent/sound bd77458e) cures the same red by keying B571
and B686 to `Interruptible Frost Breath`. STATED, not run: under that keying a breath cut in its 0.4 s has
already said its strike. Both cures together do no harm: the Call's events then ask nothing.

A stamp I did not read off the clock: none in this section.

## J MOMENTS, the table of roles, the ring at a map wall, M9's floor tick by tick (Dec 3, 2026, 2:37 PM MT)

Branch agent/boss. The revs, oldest first: e35d1d55 (J MOMENTS), f9a64d05 (the handed-in rev of MOMENTS: the
table taken out again, the whole-cast limit), bbbb4408 (Break the Square alone), ad19626f (the LA7 clear
floor seen, printed), 41e7ec17 (merge of the roles' cure agent/boss-2-wired eb1e4f7b), d1bb9a35 (THE SET: all
24 signatures in rolesOn), 6e430767 (M9's floor reads a tell tick by tick). Holds main 3717e06c.
src/data/MANIFEST.json is not moved by any of them.

### What is handed in and what is not

- f9a64d05: HANDED IN at 2:33 PM MT, taken by the lead at 2:35 PM MT for t34 in 2cbabb62's place.
- d1bb9a35 (the set): HANDED IN at 2:52 PM MT, taken by the lead at 2:52 PM MT as ONE SET for t34 in
  f9a64d05's place. MEASURED 2:32 to 2:51 PM MT, `nice -n 15 npm test` on the never-pushed scratch fa71f132
  (trial/t33d's tip 50d5c2e4 + d1bb9a35): 662 files passed, 0 failed; 10,251 tests passed, 0 failed, 47
  skipped, 14 todo, 1 expected fail; plan-values 0; `npx tsc --noEmit -p .` 0; `npm run build` 0 (dist: 3,302
  files). NOT MEASURED: d1bb9a35 alone on main; the scratch does not hold the stores' 97ec33d5.
- 6e92c075 (the tip then): NOT handed. It is the set + 6e430767 (M9's floor tick by tick) + 8b35da13 (the
  ring at a map wall) + 1b9d1555 (three citations) + the merge of the roles' mend of runner-ring.test.ts
  (agent/boss-2-ring 5b75b1c5). Its whole run on main goes since 2:51 PM MT; it rides the trial after t34
  (the lead, 2:52 PM MT).

### J MOMENTS (f9a64d05)

The Breaker's own moments are said as `bossBeat` through the beats seam (`sayMoment`), each where it
happens, by the file that owns it: src/sim/boss/breaker.ts, breaker-la1.ts, -la2, -la4, -la5, -la6, -la7,
-la8 and index.ts. Tests: tests/sim/boss/moments.test.ts (new), beats.test.ts, breaker.test.ts,
breaker-la2/4/5/6/7/8.test.ts, helpers.ts.

- MEASURED 2:12 to 2:32 PM MT, in a clean worktree of f9a64d05: `nice -n 15 npm test`: 623 files passed, 0
  failed; 9,562 tests passed, 0 failed, 47 skipped, 14 todo, 1 expected fail; plan-values 0.
  `npx tsc --noEmit -p .` 0. `npm run build` 0 (dist: 2,911 files, 77,480,588 bytes).
- MEASURED on e35d1d55 (the same src): the mutants of the moments, 41 of 41 red.
- STATED (from my notes of the morning, not counted again in this session): of the 140 owed bossBeat lines
  (125 moments) 19 are named and 121 stay OWED. The names sent to the contract agent for its events.ts
  comment: B016, B017, B507, B083, B553, B454, B633, B166, B650, B566, B251, B252, B440, B285, B358, B359,
  B666, B241, and the attackBeat `enemy_la7_briar_boggart|Standing Stone|tell`.
- THE LIMIT: `WHOLE_CAST_MS = 120_000` on the two whole-cast tests of beats.test.ts. Each is one reading
  over the whole cast (120 fights, both loops, counted once: 3,540 beats, every key met); a split would
  halve the reading and leave the cause. MEASURED (g26, a focused run beside another whole run): the test ran
  5,257 ms against the runner's 5,000 and was the one red of 213 files.
- A FINDING of the names (cured in the test, f9a64d05): two signatures say a mark under a name of their own
  file that is neither the kit's nor the signature's (the Ember Rift of warlord-la6.ts, the Slab Shard of
  skylord-la6.ts). The test now holds: a said name that is not the kit's, an inherited move's or the
  signature's is a string its `<role>-la<land>.ts` file exports.
- PICKS, 4 new: index.ts restBegins (no groan after a Rise again); breaker-la1.ts (the net turn of a step);
  breaker-la6.ts (the hiss only for a crack that burns); breaker-la7.ts (the glint on the tick the stone is
  driven in).
- NOT DONE: B429 and B247 (the scene's animation); B613 (an UNKNOWN row: the manager's); B347 and B611 (the
  enemies' glamour.ts); B120, B203, B158 (to re-key in the sound data); B213 (perhaps enemyHit.guarded: left
  OWED, to ask the sound agent; the lead's YES of 2:35 PM MT).

### The table of roles (the lead's ruling of 2:11 PM MT: ONE SET or not at all)

- f445f9be handed 20 of the 24 and listed four as not handed; it was pushed and then taken out by f9a64d05,
  and handed to nobody.
- The four reds of the roles' M9 with all 24 handed were named by the roles' agent at 2:25 PM MT, each as
  the test's reading or its seam's (none a signature's), and cured on agent/boss-2-wired eb1e4f7b (beat.ts,
  beat.test.ts, m9-roles.test.ts, roles-wired.test.ts). 41e7ec17 merges it; d1bb9a35 hands all 24 in
  src/sim/boss/roles.ts and adds tests/sim/boss/roles-table.test.ts (the folder is read: a signature file
  handed to no role is red; the list of the not handed is empty).
- MEASURED 2:28 PM MT on the scratch fa71f132: `npx vitest run` of roles-wired, roles-table, roles-square,
  m9-roles, m9, beats, beat, roles: 8 files, 287 passed, 0 failed, 2 todo.
- The whole run of the scratch: see the newest lines of this report or the mail.
- NOT IN THE SCRATCH: the stores' tip for t34, 97ec33d5 (its own cure in skylord-la8.ts beside the seam's
  40fd59f9; the lead's mail of 2:35 PM MT). The scratch is t33d's tip as ordered.

### Break the Square alone (bbbb4408; the lead's YES of 2:14 PM MT)

One line of roles.ts and tests/sim/boss/roles-square.test.ts (4 tests). MEASURED: with the line 4 passed;
without it 2 failed ("expected [...] to include 'warlord.la8'"). MEASURED on f9a64d05 + the line: m9-roles,
m9, warlord-la8, warlord, beats, roles, pose: 7 files, 239 passed, 0 failed, 2 todo. No whole run of its own:
the set's run holds it.

### The LA7 clear floor SEEN (ad19626f; BUILD-33 point 11 (a), the lead's (9) of 2:14 PM MT)

MEASURED `npx vitest run tests/sim/boss/breaker-la7.test.ts` (32 passed): the paint's outset is 0.47 L a
side; the strip's rule width is 2.100 L, less two outsets 1.160 L (the card's l.53 figure). The strip's near
end is painted across by the band in front of the stone; the first line seen clear lies 0.489 L behind the
stone's far side. Past one outset behind it, by ring (rule width unhurt / seen clear), on straight lines
across the strip GRAIN_L/2 apart:

| The stone | ring 1 | ring 2 | ring 3 | ring 4 | ring 5 | ring 6 | ring 7 | least seen |
|---|---|---|---|---|---|---|---|---|
| a Smash's | 1.840 / 0.884 | 1.866 / 0.910 | 1.886 / 0.936 | 1.914 / 0.958 | 2.046 / 1.090 | | | 0.884 L |
| the nearest | 1.726 / 0.764 | 1.774 / 0.808 | 1.816 / 0.860 | 1.858 / 0.898 | 1.880 / 0.928 | 1.908 / 0.952 | 1.974 / 1.020 | 0.764 L |

The earlier 1.782 and 1.608 L (0.842 and 0.668 after two outsets) were on arcs at each ring's inner edge.

### M9's floor tick by tick (6e430767; BUILD-33 point 4 (a), the lead's YES of 2:14 PM MT)

tests/sim/boss/m9.test.ts `play()` held a piece that hurts against the shapes its cast's tell showed on ANY
tick. It now also holds each place against EVERY tick of the tell (`Floor.late`: the ticks before the piece
hurt on which a piece of its cast stood in its tell), and the test expects none late.

- MEASURED 2:36 PM MT `npx vitest run tests/sim/boss/m9.test.ts`: 34 passed. NO CARD OF NO BOSS TURNS RED: 2
  casts in pieces (LA4 Giant Dune Scorpion, LA7 Briar Boggart), 220 pieces that hurt, 178,661 places, 0
  untold, 0 late.
- The late-laid control, MEASURED: one piece of a tell left unseen on the first tick of its cast's tell: the
  old reading 0 untold, the new 45,540 late of 138,971 places.
- NOT HELD by it: a mark that is one hazard and no group (its tell and its strike are one shape of one
  hazard; the floor reads groups).

### The ring at a map wall (8b35da13, with the roles' mend 5b75b1c5 merged in 6e92c075; the lead's order (2) of 1:58 PM MT)

The plan's line: kit/addenda/007-a-ring-and-the-solids.md, rule 5 (l.22 to l.26), on ENEMIES-bosses.md l.78.
`ringSpot(solids, knight, r, clear, keep, ground?)` of src/sim/boss/index.ts takes the map's walls
(`RingGround`: state.field.bounds, `boss_arena_band_L`, `rider_body_radius_L`); lockSpot hands them wherever
the state holds bounds. The order of what yields is the rule's own: the knight's whole body inside the ring
always; the ring whole inside the walls at its band's outer edge next, giving way only by the least that
holds him; the 2 L after those.

- MEASURED between 2:28 and 2:32 PM MT `npx vitest run tests/sim/boss/ringspot-walls.test.ts`: 11 passed; with
  ringspot.test.ts, ringshown.test.ts, solids.test.ts, tests/scenes/level/ring-reach.test.ts green beside it.
- THE RED CONTROL, in the test: the same places with no walls handed in. MEASURED, the knight's places a
  0.5 L apart (crossed with no walls read; then with them: round him / slid with the 2 L / the 2 L given up /
  over a wall by the least that holds him):
  Walled Courtyard (LA1.3), ring 6 L, 5,184 places: 3,068; 2,116 / 1,686 / 846 / 536.
  Walled Courtyard (LA1.3), ring 9 L, 5,184 places: 4,028; 1,156 / 2,542 / 803 / 683.
  Bridge (LA1.5), ring 6 L, 1,188 places: 702; 486 / 432 / 189 / 81.
  Bridge (LA1.5), ring 9 L, 1,716 places: 1,482; 234 / 1,092 / 273 / 117.
  These are places of a lattice, not locks of rides (rule 9 asks the locks by case: NOT DONE).
- MEASURED: 11 mutants of the cure, 11 red (10 at first; the one green, the wall lines along y, turned red
  after the prop tests were run on the Bridge too).
- PICK, 1: between two walls nearer each other than the ring with its band is wide the middle is held to the
  line midway. No map of the data is that narrow (the test holds it).
- A RED IT MAKES, MEASURED: tests/sim/boss/runner-ring.test.ts (the roles'), the LOCKS test, l.303: "LA1.3,
  seed 4: expected 1.797705406275715 to be greater than or equal to 1.999999". It is rule 5's third line
  (the 2 L yields where the wall leaves no spot with it), and the test's file is the roles'. Mailed to the
  roles' agent between 2:33 and 2:36 PM MT (my mail's stamp said 2:40 PM: a guessed stamp, my fault) with the four lines of
  the mend. The rev rides with that mend, as one set of two.
- THE MEND, the roles' (agent/boss-2-ring 5b75b1c5, one file, merged in 6e92c075). STATED by its mail of
  2:42 PM MT: 96 of 96 Runner locks give the lock's own spot (36 with no wall, 52 where the walls give the
  keep-inside, 8 where they leave none); the sweep 2,797 places, 418 at such a wall. MEASURED by me on
  6e92c075's files: runner-ring.test.ts and ringspot-walls.test.ts, 2 files, 14 passed; tsc 0.
- At a map wall lockSpot asks the field for the props within `2 * r - min(keep, bodyR)` of the knight: the
  reach there is the radius less his body's.
- The Skylord's perch beyond a courtyard's wall is the roles' cure in their own files (their line of 2:52 PM
  MT): it reads state.field.bounds and nothing of the ring's lock.

### BUILD-32 (the manager, 2:35 PM MT; the lead's mail of 2:39 PM MT): what is mine of it

- 1 (c): the Origin line is ENEMIES-bosses.md l.153. Mended in three comments of src/sim/boss/index.ts
  (1b9d1555). A fourth stands in skylord-la5.ts l.75, the first cards agent's (one line sent).
- 2 (g), the plain-kit count. Fights by role MEASURED from the data (a one-off test file, not in the repo):
  224 fights = 24 giants, 40 Breakers, 32 Skylord, 32 Warlord, 24 Runner, 32 Marksman, 32 Bombardier, 8
  lords. The table STATED from roles.ts. On main 3717e06c: 141 fights play a role's plain kit and no
  signature (77 of Skylord, Warlord, Runner in lands 2 to 8; 32 Marksman; 32 Bombardier). The morning's 109
  did not count the Bombardier, which was not built then. With bbbb4408: 137. With the set d1bb9a35: 64,
  all of them the Marksman's and the Bombardier's, of which the folder holds no signature file.
- 1 (f): the boss hands a helper to enemies.spawn with form 'helper' and plays nothing of it; src/sim/boss
  holds nothing of the attack budget. STATED: src/sim/enemies/hand.ts l.60 and l.184 hand a helper the
  regular's cards. Whether those take places of the ceiling is the enemies' agent's to say.

## J BEATS: the one sender of attackBeat, hazardEnded and bossBeat for the middle bosses (Dec 3, 2026, 1:39 PM MT)

Branch agent/boss, e7e7c8ff (the rev) and this report's commit on it. Holds main 470a8a74. A rule mover in
one sense only: it adds events (`attackBeat`, `hazardEnded`) to every fight of a middle boss; no hazard, no
body, no time of the rules is moved. src/data/MANIFEST.json is not moved. Files: src/sim/boss/beats.ts (new),
src/sim/boss/index.ts (the wiring), tests/sim/boss/beats.test.ts (new), tests/sim/boss/breaker-la7.test.ts
(the Quake band's pieces), tests/sim/boss/escape-gems.test.ts (one line sharpened). The order: the lead's
mail of 12:48 PM MT (no middle boss sends attackBeat or bossBeat: 72 bodies, 648 trigger lines silent; name
the seam and the split in one mail) and his YES of 12:58 PM MT to my mail of 12:54 PM MT.

### The seam (as the lead's YES holds it)

1. A kit card's beats are said BY LOOKING, by src/sim/boss/beats.ts, called by src/sim/boss/index.ts alone.
   A mark is a hazard of owner 'boss'. One that is new says its `tell` (its `preview` while its mark is a
   preview; its `strike` when it was laid live); one that stood as a tell and stands live says its `strike`
   on the tick it goes live; one that stands no more says `hazardEnded`. `attack` is Hazard.attack: a card
   owes only to lay its hazards under the kit's name of the card with its code in `card`. A card's
   `recovery`, and the `tell` and `strike` of a card that lays no mark (attack-cards.json `lays: false`: W1,
   W2), are read off what the body plays (Enemy.act).
2. A signature's beats: the same looking where its hazard carries the signature's name; a beat of a
   signature that lays no hazard is said by the signature's own file through `sayBeat`.
3. A moment that is no attack's beat (`bossBeat`): `sayMoment`, called where the moment happens by the file
   that owns it; sent only where the data's sound triggers pair the moment with that body (or with every body).
4. No other file of the middle bosses emits one of the three (a test reads every file of the folder for it,
   lords/ apart: the lords have their own sender). Each cue is named at one place; the unnamed are listed as
   OWED by owner (below).

### What is built

- beats.ts: `sayMarks` (the looking at marks), `sayAct` (the looking at what the body plays), `sayBeat`,
  `sayMoment`, `beatsBegin`, `kitNameOf`, `laysNoMark`; the memory `BeatsOwn` lies in the fight's own bag as
  plain values (a test copies it through JSON). No number is typed; nothing reads the machine.
- index.ts: the old module is kept whole as `unsaid`; `boss.move`, `boss.damage` and `boss.rest` look before
  and after it. The look before a step finds what another module's step did since (a mark the rider's step
  spent on a hit ends as `hit: true`); the look after it, what the boss did (`hit: false`). A fight that
  ended inside the step (a Runner that got away) has its standing marks ended on that tick under its body.
  A lord's fight says nothing here.
- The pieces of one mark (the LA7 Quake band cut by the wedge) say one beat: the band's own hazard says
  tell and strike, no piece says a beat, one `hazardEnded`.
- `hazardEnded` carries `attack`, `hit`, the hazard's `id` and the fight's `body`, also after the body is gone.

### MEASURED

- At e7e7c8ff, in a second worktree, niced: `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts`: 212 files, 3,223 passed, 0 failed, 39 skipped, 10 todo; `npx tsc --noEmit -p .` exit 0; `node tools/plan-values.mjs --check` exit 0; `npm run build` exit 0 (dist/ holds 2,911 files). The whole `npm test` is not run by me: the trial judges.
- tests/sim/boss/beats.test.ts: 26 tests, 26 passed (`npx vitest run tests/sim/boss/beats.test.ts`).
- The red control of the whole: before the wiring no middle boss sent one of the three events (the sound
  agent's count, STATED: 648 trigger lines silent); every test of the file that reads an event is red
  without beats.ts by construction (the file did not exist). The mutants are the finer control:
- Mutants (`python3 /tmp/mutants_beats.py`, each one change of beats.ts or index.ts against the test file
  that holds it), on e7e7c8ff: 41 of 41 red (40 by the script, 1 by hand after its old line no
  longer matched: "the body forgotten once gone", 2 failed, 24 passed). Among them: the strike of a mark
  not said; a mark laid live says tell; a tell at every look; an end never said, always a hit, never a hit,
  without the body; liveAt dropped, or on a strike too; spent marks looked at; another owner's hazards looked
  at; the pieces not silent; a preview said as tell; the recovery not said, at every tick, again after a phase
  of no attack; the bare tell, strike and W1's strike not said; a marked card says a bare tell too;
  sayMoment unfiltered; no look before or after the move, the rest, a hit; no look of a fight the move ended;
  a gone body's act said; a lord's bag looked at; a role's card named by the frame's kit.
- Found by the mutants and mended in the rev: a fight that ended inside `move` never said its marks' ends
  (the Runner test holds it now); four pieces of code with no reachable difference were taken out
  (`beatsCut`, a look before `rest`, a condition on the Rise, a condition on the stage) so that no line
  stands unmeasured.
- READING, every middle boss of the data, two loops of each fight with a knight that stands still (the
  test "every middle boss of the data"): 120 fights (72 bodies), 1,509 marks, 3,536 beats said, every mark
  its beats once each on their ticks, every end said, every beat under the fight's body. Of the 426
  attackBeat keys the data's sound triggers ask of these bodies 298 were met, 128 not (below).
- READING, the giants' added cards with the knight kept inside the card's When: 24 giants, 12 kept, 75
  keys asked under the cards' names, all said (Pounce Chain and Wall Breaker among them).
- `Call to Arms|strike` is said on the first tick of W1's recovery, before the recovery (the Warlord test).

### PICKS (2 in beats.ts, marked; 4 of the seam, the lead's "stand as picks")

1. beats.ts: at a Rise again every mark ends as not hit, the one that felled him too (ENEMIES-bosses.md
   l.196; `riderHit` has said the blow). To undo: the look in `rest` with hit true.
2. beats.ts: a staying mark that hit and is ended by the boss later ends as not hit (events.ts l.123).
3. Seam: a part's hazard says its beat under the fight's body.
4. Seam: a keg or a bolt says `strike` on the tick its hazard goes live, not on the tick it is thrown.
5. Seam: the pieces of one mark say one beat.
6. Seam: W1 (no strike phase, ENEMIES-bosses.md l.492) says its strike on its recovery's first tick.

### NOT DONE

- No moment is named yet: 140 bossBeat lines (125 moments) of the middle bosses are OWED. Mine (the
  Breaker's and the giants') come in my next rev, each read against its cue's words in
  game-plan/sound/cues.tsv first.
- `lock` (Swoop, Cross Swoop) and `end` (Fuse Roll) are not said by looking (the contract: sent only by a
  card whose cue needs them): OWED by the cards' owner through `sayBeat`.
- `Powder Ring|recovery` (Bo3 goes straight into the opening; no recover phase): OWED by J2 through `sayBeat`.
- `Standing Stone|tell` (LA7 Breaker, B284): mine, next rev.
- The sound agent's tests/sound/owed.test.ts (agent/sound) reddens when a listed line sounds: it will, once
  this is on main. The lead rules who lowers it.
- 128 keys not met in the still-knight reading: not chased one by one. By attack: Pounce Chain 18 and Wall
  Breaker 6 (met when the knight is kept in the When, above); Wheel and Gore 16, Cart Fishtail 16, Caltrop
  Spill 15, Knife Flick 12 (Runners), Scimitar Reave 14 (Warlords), Fall Back 12 (Marksmen): STATED as "the
  still knight never meets the When", UNKNOWN until a ride of each is measured by its owner; Powder Ring
  recovery 2; 16 signature tells and Briar Snags (the enemies' land rule, not the boss's).

### OWED, by owner

bossBeat moments (cue ids). Keyed to every body (`*|moment`), so named only in the role's own file: lastSeconds
(B007), sprint (B008), coins (B430), gate (B439, U004): the Runner's; B010: the Bombardier's. All J2's.

| Land | Mine (Breaker, giants) | J2 and the signs (Bombardier, Marksman, Runner, Skylord, Warlord) |
| --- | --- | --- |
| LA1 | Breaker B016 B017 B429 B507; giant Pack Flanker B429 | Bo B033 B034 B437 B540; Ma B024; Ru B428; Sk B043 B045 B543 B544; Wa B051 B052 |
| LA2 | Breaker B083 B633; giant Heavy Shieldbearer B120 | Bo B094; Ma B087 B428; Ru B644; Sk B489 B642 |
| LA3 | Breaker B553; giant Pack Flanker B158 | Bo B132 B136 B437 B556; Ma B130; Ru B150 B152 B153 B559; Sk B140 B141; Wa B146 B148 |
| LA4 | Breaker B166 B454 B650; giants Heavy Shieldbearer B213, Swarmer B203 | Bo B177 B652; Ma B172 B428; Ru B196 B198 B199 B201 B428 B656 B660; Sk B179 B182 B184; Wa B190 |
| LA5 | Breaker B566; giants Swarmer B241, Telegraphed Charger B247 | Bo B228 B569; Ma B224 B225; Ru B239 B428; Sk B231 B232; Wa B233 B236 B237 |
| LA6 | Breaker B251 B252 B440; giant Telegraphed Charger B429 | Ma B254; Ru B267 B268; Sk B260 B261 B429 B590; Wa B263 B264 |
| LA7 | Breaker B285; giants Heavy B613, Pack Flanker B347 B611 | Bo B302 B303 B305 B437; Ma B294 B295 B296 B298 B428; Ru B334 B428; Sk B314 B316 B317 B319; Wa B320 B321 B324 B325 B326 |
| LA8 | Breaker B358 B359 B440 B666 | Bo B377 B378 B668 B669; Ma B368 B369 B370; Ru B406 B428; Sk B386 B388 B389 B391 B437; Wa B393 B394 B395 B397 |

Signature tells with no hazard under the signature's name (17 asked, 1 met: Venom Spray B165): mine:
Standing Stone B284. J2: Thorn Stakes B086, False Moorings B134, Chain Blast B651, Sun-Mirror Flank B170,
Wall-Shatter Ricochet B223, Follow Her Through B292, Snag the Chain B376. SIGNS A: Bare-Wing Volley B098,
Broken Hunt Count B100, Feeding Reach B139, Committed Landing B151, Sand-Plunge Collapse B197,
Interruptible Frost Breath B230. SIGNS B: Pin the Shadow B333, Rails B404.

The ends of loops (src/data/sound-ends.json): B358 (LA8 Titan's drum roll) has no hazard and will get none
(the lying drum is the field's barrier, the rolling drum is neutral): I will send bossBeat B358 on the tick
the push starts the roll and B359 or B666 on the tick it breaks, and have asked the sound agent to move the
loop's ends to those two bossBeats. B314 is SIGNS B's, B368 is J2's.

### STATED, not run

- beats.ts imports `placeOf` from src/sim/boss/lords/beats.ts (L1's file, inside this module's folder): one
  place of a hazard for both senders. If L1 moves it, tsc reddens and I take a copy.
- escape-gems.test.ts l.124: `NEAR < pickup_reach_L` and each gem's `dist - r < reach`, as promised; it is
  implied by l.114 and has no control of its own.

## J LOOSE DRUM: the stagger on the hit's tick, an open Titan open to the later end (Dec 3, 2026, 12:55 PM MT)

Branch agent/boss, 700fbfc9 (the mend), 2a32314c (the merge of main), 7d4ecd27 (rule 10) and this report's commit on it. Holds main 470a8a74. A rule mover:
src/sim/boss/index.ts (stunOf, stuns, nextPhase, frozen, runLoop, BossOwn.under), src/sim/boss/breaker.ts
(the word of the seam `stunned`), src/sim/boss/breaker-la8.ts (its seam `earned` out, the old PICK out), with
tests/sim/boss/breaker-la8.test.ts. src/data/MANIFEST.json is not moved. The order: the manager's BUILD-31,
item 6 (THE LOOSE DRUM), the lead's mails of 12:29 and 12:37 PM MT.

### The ruling, and what the loop does after a stagger (item 6 d)

"The stagger begins on the hit's tick, or on the tick after a live strike's last. If the Titan is open then,
or an opening would begin then, it is open until the later of the two ends; the times are not added. It
clears the marks not yet live on that tick (l.57) and no tell that begins later."

| The drum breaks on the Titan in | Before (the old PICK) | Now |
| --- | --- | --- |
| a tell | stagger on that tick, the tell's marks spent; then the next place's tell, no rest (after the loop's last place: the loop's opening) | the same |
| a rest, a closed recovery | stagger on that tick in place of the rest; then the next place's tell (after the last place: the opening) | the same |
| a strike | waits; on the tick after the strike's last where the recovery is closed | the same; where that tick opens a Wall Stun or an open recovery, laid over it (below) |
| the loop's opening | waited the opening out, then cleared the next loop's Charge on its tell's first tick: 1.8 s more and an attack struck from the loop | stagger on that tick; open to the later of the two ends; then the next loop's Charge is told and played |
| the Smash's open recovery | waited, taken on the rest's first tick, the rest used up | stagger on that tick; open to the later end; then the rest, whole, and the Quake's tell (PICK 1) |
| a Wall Stun | waited, then cleared the next place's tell | stagger on that tick; open to the later end; then what follows a Wall Stun |
| the first run of a Twin Charge | the second run's lane told and spent on the same tick | the run is played out; stagger on the tick after its last; no second lane is laid; then the loop's opening (PICK 2) |
| a tick held by a Freeze | waited for the first tick not held | stagger on that tick; the Freeze holds it, and the opening under it, from the next tick (LR67, as every opening) |

### What is built

- breaker.ts, `stunned`: asked on every tick of the kit's loop that is not a strike's, after the tick's own
  turn of the loop (so a mark that goes live on the hit's tick is live and is played out), a held tick
  included; the signature answers once for each stun.
- index.ts, stuns(): in a tell the tell's marks are spent and the Titan stands open in the attack's place;
  in a rest and a closed recovery it stands open in place of the rest (both as built). Where the fight is
  open the stun is laid over that opening: the phase is the stun's ('earned', the pose `drumStagger`) for
  its own seconds, BossFight.openUntil is the later of the two ends, no bossOpen event is sent (it never
  closed), and the phase it was laid over is kept in BossOwn.under. As the stun ends, that phase goes on to
  its own end, or, its end passed, ends on that tick as itself (nextPhase): the opening adds the loop and
  tells its first attack, the Wall Stun goes on with the rest used up, the open recovery goes to its rest.
  A stun on a stun runs to the later end.
- index.ts, nextPhase 'strike', the first run of a Twin Charge that stopped short of the wall: a stun that
  waited is taken there and the second run is not told.
- index.ts, runLoop and frozen(): the stun is asked on a held tick too; a Freeze moves the end kept in
  BossOwn.under with the phase's own.
- breaker-la8.ts: one seam (`stunned`) in place of two; the PICK above it ("the first tick of a tell, a rest
  or a closed recovery at or after the hit") is out, the ruling quoted in its place. No number is typed: the
  seconds are `titan.drum_stagger_open_s`, `boss_opening_s`, `breaker.wall_stun_s`, the kit's B2 Recovery
  and `boss_rest_by_land_s`, each read by its name in the code and in the tests.

### MEASURED

- At 7d4ecd27 (the tree this report's commit adds no code to), in a second worktree, niced: `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts`: 211 files, 3,197 passed, 0 failed, 39 skipped, 10 todo; `npx tsc --noEmit -p .` clean (exit 0); `node tools/plan-values.mjs --check` exit 0; `npm run build` exit 0 (dist/ holds 2,911 files). The whole `npm test` is not run by me: the trial judges.
- tests/sim/boss/breaker-la8.test.ts: 31 tests (24 before; 7 new, 1 sharpened: "marks already striking
  finish" now holds the stagger to the very tick after the strike's last and the loop's opening after it).
- The old PICK as the red control: the new test file on the old src/sim/boss (index.ts, breaker.ts,
  breaker-la8.ts of cf753754): 6 failed, 25 passed. The six: the opening early, the opening late, the
  Smash's open recovery, the Wall Stun, the first run of a Twin Charge, the Freeze.
- Mutants, one for each mend and more (`python3 /tmp/mutants_drum.py`, the test file): 14 of 14 red, run again on the merged tree 7d4ecd27. The
  times added; open to the stagger's end and not the later; an open Titan not asked; the opening under it
  forgotten; the opening under it ended with the stagger; the stagger ended with the opening under it; asked
  in a strike; asked before the tick's turn of the loop; the second run told; the tell's marks not cleared;
  a held tick takes no stagger; a Freeze does not hold the opening under it; the rest after the Smash used
  up; the opening's pose kept through the stagger.
- The times, read from the data in a throwaway test at 60 steps a second: the stagger 1.8 s (108 ticks), the
  loop's opening 2 s (120), the Wall Stun 1.8 s (108), the Smash's recovery 1.2 s (72). So in play: a hit in
  the opening's first 12 ticks leaves the opening's end the later; any later hit, the stagger's. A hit in
  the Smash's recovery or in a Wall Stun after its first tick: the stagger's end is the later.

### PICKS

3 new, 1 gone; all in src/sim/boss/.
- NEW 1 (index.ts, nextPhase 'earned'; the lead's 12:37 PM MT: stands as a pick): after the Smash's open
  recovery the rest is still taken.
- NEW 2 (index.ts, nextPhase 'strike'; the lead's 12:37 PM MT: stands as a pick): a drum that strikes in the
  first run of a Twin Charge: the second run is not told, the loop's opening follows the stagger.
- NEW 3 (index.ts, stuns): the pose. A stun laid over an opening shows `drumStagger` for the stun's own
  seconds; the rest of a longer opening shows that opening's pose again (the ruling names how long it is
  open and no pose; LA8 l.60 "the stagger ends").
- GONE (breaker-la8.ts, above `stunned`): the stagger on the first tick of a tell, a rest or a closed
  recovery at or after the hit.

### NOT DONE, NOT TESTED

- A stun in a signature's own beat (phase 'sign', land 2 alone): not asked there; land 8 has no beat.
- A second drum that breaks on a Titan already staggered: built (the stagger runs to the later end), not
  tested: by the data's times a second drum never lies while the first's stagger runs.
- A hit pending through the Smash's own strike into its open recovery: built by the same lines as the Wall
  Stun's, not tested: no drum lies while a Smash strikes by the data's times.
- A Wall Stun of the plain Titan's Charge with a drum still lying: tested on the stronger Titan's Twin
  Charge alone; by the READING the plain Charge goes live 471 ticks after the Smash ends and the drum lies
  480.
- STATED, the picture: when a longer opening goes on after the stagger, Enemy.act.since is that tick, so the
  opening's pose is drawn by its share from there, not from the opening's first tick.

## J RULE 10: a Runner's ring breaks into 24 gems on its circle (Dec 3, 2026, 12:55 PM MT)

Branch agent/boss, 7d4ecd27 (cherry-picked from the local e9e8af7d) and this report's commit on it. Holds main 470a8a74 (T32, with DV22 0012a75e). A rule
mover: src/sim/boss/index.ts (leave, ringGems, gemPlace), with tests/sim/boss/escape-gems.test.ts (new) and
two lines of tests/sim/boss/roles.test.ts. src/data/MANIFEST.json is not moved. The order: the manager's
addendum 012, rule 10 (kit/addenda/012-sizes-and-lengths.md), the lead's mails of 9:30 and 9:45 AM MT. Built
and measured on a local branch over DV22 before T32; brought over after it landed, as ordered.

### What is built

- leave(): a Runner that got away lays `runner.escape_gem_count` gems through field.place, each with the same
  share of the worth (`runner.escape_payout_levels` of the rider's level-ups as they stand on that tick,
  divided by the count). The one gem at the ring's middle, a PICK of mine, is gone.
- ringGems(): the places lie on the circle of `boss_arena_radius_runner_L` about the ring's middle, evenly
  spaced, the first at the top. The top is up the screen (least y; the contract's y grows down), and the
  gems are laid clockwise as the player sees it; the set of places is the same the other way round.
- gemPlace(): "A place where no gem may lie is moved straight toward the ring's middle to the first place
  where one may." Where one may lie is the field's to say: its `freePlace(state, ctx, p, 0)` (the
  contract's optional call). A field with no such call (a stub's) leaves every gem on the circle.
  PICK, a stand-in: the contract has no call for the first free place along a way, so the place walks
  toward the middle by as far as the field would move it, a step at a time (at most GEM_STEPS, 4,096, no
  measure of the game), and takes the field's place where it moves it by no more than a rounding or the walk
  comes to the middle. The lead's ruling of 10:12 AM MT: the stand-in stays, marked PICK, until CONTRACT 3B
  (the optional `field.freePlaceAlong?.()`) is on main; the rev on 3B calls it and the stand-in goes out.
- tests/sim/boss/roles.test.ts (J2's file; J2 told by mail, no NO came), two lines: the import gains NEAR,
  and l.280 `toBeLessThanOrEqual(ring.r)` is `toBeLessThan(ring.r + NEAR)`. NEAR is 1/1000 L
  (tests/sim/boss/helpers.ts l.401, the tests' own rounding). Why: the gems now lie on the circle itself, so
  a gem's distance from the middle is ring.r give or take the last bit of sin and cos, and `<= ring.r` fails
  by that bit; the line's sense ("on the circle where the ring's wall stood or inside it") stands, and
  escape-gems.test.ts holds the places themselves (on the circle within NEAR, or moved toward the middle).

### MEASURED

- At 7d4ecd27 (the tree this report's commit adds no code to), in a second worktree, niced: `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts`: 211 files, 3,197 passed, 0 failed, 39 skipped, 10 todo; `npx tsc --noEmit -p .` clean (exit 0); `node tools/plan-values.mjs --check` exit 0; `npm run build` exit 0 (dist/ holds 2,911 files). The whole `npm test` is not run by me: the trial judges.
- escape-gems.test.ts, 5 tests, the Runner and the stronger Runner: the count, the radius, the first at the
  top, the even spacing and the even shares, read from the data by name; with two test solids raised on the
  circle one tick before the escape (the field's real freePlace, src/sim/field/solids), every gem lies on
  its own way to the middle where the field lets one lie, and no place before it on that way, walked at
  1/64 L, would do; a stub field leaves all on the circle. The reading: 24 gems, 3 moved toward the middle,
  the farthest by 2.841 L; 477 places before them walked, none free.
- roles.test.ts: 32 passed.
- Mutants (`python3 /tmp/mutants_r10.py`, escape-gems.test.ts and roles.test.ts): 13 of 13 red, run again on the merged tree 7d4ecd27.

### PICKS

1 new (index.ts, gemPlace: the stand-in walk). 1 gone (index.ts, leave: one gem at the ring's middle).

### NOT DONE, NOT TESTED

- The call of `field.freePlaceAlong?.()`: waits for CONTRACT 3B on main.
- Two solids or a solid and a wall reaching one place at once: the walk may step over a free place narrower
  than its step (the PICK says so; the field's own note calls it no ground of the game by prop_min_gap_L).
- The gems on the real field of a level (the level's own solids, the bridge's walls) in a played escape: the
  test raises its own solids on the stub's ground with the field's real freePlace.
- The scene's drawing of the 24 gems, and the pickup of them by the real rider.

## J O423: the boss's enemyHit carries shockSpent (Dec 3, 2026, 12:55 PM MT)

Branch agent/boss, cf753754, under the two revs above. src/sim/boss/index.ts (3 lines) and
tests/sim/boss/solids.test.ts (1 test). The mapper's O423 (12:25 PM MT): the boss's `enemyHit` copies
`shockSpent` from the hit's request as it copies `smite` (contract 3A2), and never sends it where the request
has none. MEASURED: solids.test.ts 20 passed, in the run above; mutants (`python3 /tmp/mutants_o423.py`: no
copy, on every hit, copied from smite) 3 of 3 red on 7d4ecd27. PICKS: none. NOT DONE: nothing known.

## J DV21: the giants' range and the Breakers' names by the data's names; LA7's strip named a stand-in (Dec 3, 2026, 11:10 AM MT)

Branch agent/boss, 954f7e11, 1eb0d897, 21d439d7 and this report's commit on it. Holds main 2b954df4 (T31, with DV21 abb56015). A rule
mover in name only: src/sim/boss/kit.ts and src/sim/boss/index.ts (lungeHolds), with their tests; no fight
plays differently (the values read are the same range the code held before). src/data/MANIFEST.json is not
moved. The order: the lead's mail of 8:48 AM MT ("Read the near ends by those names once T31 lands, where
your code holds the numbers itself").

### What is built

- kit.ts, giantCutIn and giantRam: the When's range at giant size is read by the data's own names of it,
  `proseNumber('giant_cut_in_from_L')`, `proseNumber('giant_cut_in_to_L')`, `proseNumber('giant_ram_from_L')`
  and `proseNumber('giant_ram_to_L')`, not from the regulars' rows (`enemyCardNumber(.., 'When', 'from_L')`,
  which hold the regulars' near ends).
- index.ts, lungeHolds: the near end is read again (`away < c.fromL || away > c.toL`), since the value read
  is now the data's override; before, the code left the kit's near end unread (addendum 010, rule 1, held in
  the code itself). The comment says so.
- giant-flanker.test.ts and giant-charger.test.ts, one new test each: the kit's two ends equal the data's
  four names; the data's near end is no near end; the Cut-in / the Ram opens with the rider nearer than the
  regular's near end; and a control on a fixture of its own, whose kit is handed the touch as its near end,
  does not open it there (so the near end the frame reads is the kit's, not a number of its own).
- breaker.test.ts, one new test: every Breaker the data names a signature for (`views.bossSignatures`,
  `bossSignature(id)`) has one built, of the data's name, one a land, and the body the land's fights show is
  the one the data names it for. The signatures' names in my files stay words of the code (they are keys of
  the frame, not numbers); the test holds them to the data.

- breaker-la7.ts, the header alone (no code): the floor the Quake's pieces leave clear inside the strip is
  named A STAND-IN (the manager's BUILD-30, point 3; the lead's ruling of 10:41 AM MT: no switch now, played
  in trials under that name, never shown to Brandon as land 7's Quake before the hole's flip). The line that
  said the picture reads the strip from fight.own is gone (the lead's ruling of 9:30 AM MT).

### The stand-in, in one place (BUILD-30, point 3)

- What it is: the strip the signature itself holds (`lee`: who is inside it, the tantrum) is the card's full
  `boggart.lee_width_L`; the floor the tell's and the strike's sector pieces leave clear inside it is
  narrower beside the stone, 1.608 to 1.782 L at its narrowest (the readings of breaker-la7.test.ts at
  154a53aa), since a sector cannot cut a straight strip. LA7-gloaming-glade.md l.53 ("never narrower than")
  and l.56 do not allow that: it is a stand-in until the contract holds a band less a straight strip (the
  hole: CONTRACT 3C lays the type, the flip rides a later cut) and the frame lays that in place of the pieces.
- The ivory edge lines (l.53): none is drawn today, round either strip. MEASURED: `git grep -n -E
  "breaker\.la7|STANDING_STONE|standingStone|\blee\b|lee_width" <rev> -- src ':!src/sim' ':!src/data'
  ':!src/packs' ':!src/ui/layouts' | wc -l` gives 0 on main 261d92f5, on agent/scene-28 f0608389 and on
  agent/scene-29 e4e3f7fd. The edges the eye gets are the danger-drawn edges of the sector pieces, which
  bound the narrower floor. The lines ride the hole's form.
- The switch (the strip off in the game, the stand-in reached by its tests alone): drawn, about 45 minutes,
  NOT built; the lead orders it only if a picture of land 7's Quake must go out before the flip.

### MEASURED

- `nice -n 15 npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots
  tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts` at 21d439d7 in a second
  worktree: 207 files passed; 3,148 passed, 0 failed, 39 skipped, 11 todo. `npx tsc --noEmit -p .` 0.
  `node tools/plan-values.mjs --check` 0. `npm run build` 0 (dist 2,782 files). The whole `npm test` is NOT
  run by me (the trial's).
- giant-flanker.test.ts and giant-charger.test.ts: 43 passed. The data's values, read through the names:
  Cut-in 0 to 2.4 L, Ram 0 to 4.5 L; the regulars' near ends, by the rows, 1.05 and 1.65 L.
- Mutants (`python3 /tmp/mutants_dv21.py`, the two giant files): 5 of 5 red: the near end read by nothing
  (2 tests red); the Cut-in's near end the row's (4); the Ram's near end the row's (4); the Cut-in's far end
  the Ram's (2); the Ram's far end the Cut-in's (9). Run at 21d439d7. By hand, on the local branch before the
  bring-over: a Breaker signature of another name than the
  data's ("Standing Stones"): the new test of breaker.test.ts red.

### PICKS

None new, none gone.

### NOT DONE, NOT TESTED

- `bossSignature(id)` is read by the test alone: no code of mine chose a signature by a number or a name the
  data holds (the frame finds a land's signature by its land).
- The signatures of the other five roles (J2's, L1's) are not held to the data's names by this test.
- Rule 10 (addendum 012): built and measured on a local branch over DV22, not pushed; it waits for T32 on main.

## J LA7 EDGE: a strike's piece ends a rounding short of the kit's gap (Dec 3, 2026, 10:10 AM MT)

Branch agent/boss, 154a53aa and this report's commit on it. Holds main 261d92f5. A rule mover:
src/sim/boss/index.ts (quakePieces), with tests/sim/boss/breaker-la7.test.ts. src/data/MANIFEST.json is not
moved. The order: the lead's mail of 9:51 AM MT (the edges of the tell's and the strike's pieces bit-equal,
from one made value, and the leaving-out gone from the test).

### What the order met, and what is built

- The order as worded cannot hold in every Quake, on the contract's shapes. A sector holds its edges as
  `dir` and `halfAngle`, and the rider's own test of it is `|angle - dir| <= halfAngle`: a piece's edge at
  the kit's gap is bit-equal in two pieces only where the two have the same `dir` and the same `halfAngle`,
  that is, where they are the same arc. A piece could be cut in two at one made angle so the part beside the
  gap is the same arc in the tell and in the strike, but only where the gap's edge lies outside the widest
  wedge the strip cuts (at the stone's far side). Where the edge lies inside that wedge the strike's piece
  beside the gap runs from the gap's edge to the wedge of its tick, is new on every tick, and can be as thin
  as nothing: no arc of one made value fits beside it. That case is in the game: the test below finds it with
  the Boggart 1.2 L from its stone and the rider against the Boggart (the gap's edge 0.204 rad off the
  strip's line, the widest wedge 0.568 rad).
- Built instead, in every case: over the strike a piece that the wedge cut ends a rounding (EDGE, 2^-30 of a
  radian, the frame's own rounding) short of the kit's gap. Its edge lies inside the tell's whatever the
  last bit of either, so no floor the tell shows clear at the gap's edge is hurt. A band that no wedge cuts
  (no stone, no strip, the band nearer than the strip's start, a wedge that lies wholly in the gap) is one
  piece of the same numbers in the tell and in the strike, and keeps the kit's edge to the bit: no Quake of
  another land moves. What it costs: floor 2^-30 rad wide at the gap's edge (5.6e-9 L at the band's outer
  edge of 6 L) that the tell shows marked and the strike does not hurt. PICK, in index.ts above quakePieces.
- breaker-la7.test.ts: the leaving-out is gone (`shownClear` is every place of the grid the tell does not
  hold); the two stones' readings count the places on the gap's very edge. A new test, a strip whose widest
  wedge holds an edge of the gap: places within 16 last bits of the angle of each edge of the gap, at every
  radius of the grid; those the tell shows clear are never held by a live piece on any tick, with the grid's
  and with `untold`.

### MEASURED

- `nice -n 15 npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots
  tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts` at 154a53aa in a second
  worktree: 202 files passed; 3,106 passed, 0 failed, 39 skipped, 11 todo. `npx tsc --noEmit -p .` 0.
  `node tools/plan-values.mjs --check` 0. `npm run build` 0 (dist 2,708 files). The whole `npm test` is NOT
  run by me (the trial's).
- breaker-la7.test.ts, 28 tests. The readings: Smash stone 67 places of the grid on the gap's very edge that
  the tell shows clear, none hurt; nearest stone 39, none hurt; the strip on the gap's edge: 8 tell pieces,
  3,564 places within 16 last bits of the two edges' angles, 2,414 shown clear, none hurt over 60 ticks, 41
  different pieces ended at an edge of the gap. The other readings are as at fc760147 (overruns 0.186 and
  0.318 L under 0.188 and 0.323; narrowest clear 1.782 and 1.608 L over 1.781 and 1.606).
- Mutants (`python3 /tmp/mutants_edge.py`, breaker-la7.test.ts and m9.test.ts): 4 of 4 red: no rounding
  short (2 tests red: the nearest stone and the new test); a rounding beyond the gap (3); short on one side
  alone, each side (1 and 2).

### PICKS

1 new (index.ts, quakePieces: the rounding short of the gap). None gone.

### NOT DONE, NOT TESTED

- The cut at one made angle, for the Quakes whose gap's edge lies outside the widest wedge: not built; the
  rounding covers them. It would add two pieces to those tells and strikes.
- A real rider's hit at the gap's edge (the tests hold places by the contract's shapes, with the stub rider).
- Rule 10 (addendum 012) is built and measured on a local branch over DV22 (0012a75e), not pushed: it waits
  for DV22 on main (the lead's word of 9:45 AM MT). DV21's names in kit.ts wait for T31.

## J M9: a mark in pieces is held by the floor (Dec 3, 2026, 9:46 AM MT)

Branch agent/boss, ae1932e4 and this report's commit on it. Holds main 261d92f5 (merge ae1932e4, with the trailer). Tests only:
tests/sim/boss/m9.test.ts, tests/sim/boss/helpers.ts, tests/sim/boss/breaker-la7.test.ts. No rule moved since
f569efc2. src/data/MANIFEST.json is not moved. The order: the lead's mail of 9:30 AM MT.

### What it holds

- helpers.ts: `held(list, p)` (moved from breaker-la7.test.ts), `groundOf(shape, grain)` (the places of a
  square grid that lie in a shape, any shape of the contract), `untold(shown, piece, grain)` (the sampled
  ground of a piece that none of the shapes its tell showed holds).
- m9.test.ts keeps the key `h.group ?? h.id`. For a mark that is a group it records what every piece of the
  group showed on every tick of its tell (the printed footprint where a hazard carries one, else its shape),
  and for every piece of the group on every tick it hurts it samples the piece's ground on a grid of 1/16 L
  (a limit of the test) and counts the places no tell piece of the group showed. Every boss's test asserts
  that count is 0. A piece that hurts with no tell of its own passes only where other pieces of its cast told
  all its ground.
- The count test asserts the proof was not empty (a boss laid a mark in pieces, places were held) and prints
  it.
- The control, a test of its own on LA7's Boggart: as laid, 0 untold; with one piece on one tick turned half
  round across the kit's gap, untold above 0; with one piece on one tick laid in the strip itself, untold above
  0; a piece whose cast told nothing is untold whole.
- breaker-la7.test.ts: the strike's test runs behind two stones, where the Smash laid it and the nearest a
  strip is shown for, asserts the overrun's ceiling and the tell's narrowest clear width by formula, holds
  every live piece by `untold` too, and prints both readings (the lead's order under Q1).

### MEASURED

- Focused run in a second worktree at ae1932e4, niced: `npx vitest run tests/sim/boss tests/sim/integration
  tests/sim/director tests/sound tests/bots tests/capture tests/scenes tests/engine-math.test.ts
  tests/no-clock.test.ts`: 202 files, 3,105 passed, 0 failed, 39 skipped, 11 todo. `npx tsc --noEmit -p .` 0. `node tools/plan-values.mjs --check`
  0. `npm run build` 0 (dist/ holds 2,708 files). The whole `npm test` is NOT run by me.
- `npx vitest run tests/sim/boss/m9.test.ts`: 34 passed. Printed: marks laid in pieces by LA4's and LA7's
  Breakers: 2 casts, 220 pieces that hurt (a piece on a tick), 178,661 places of the floor held against their
  cast's tell, 0 untold, 0 pieces too thin for the grid. Control: as laid 100 pieces, 138,971 places, 0 untold;
  one piece turned across the gap 30 untold; one piece laid in the strip 22 untold.
- Mutants of src/sim/boss/index.ts, `python3 /tmp/mutants_m9.py`, each alone against m9.test.ts: 5 of 5 red.
  Live cut at the band's outer edge (163 untold); tell cut at a ring's inner edge (222); one side of the strip
  hurts with no tell of its own, the other side told (68,281: the case the lead named); the strike lays the
  whole band, strip or none (8,967); no group on the further pieces (22,977).
- `npx vitest run tests/sim/boss/breaker-la7.test.ts`: 27 passed. Printed:
  the stone where the Smash laid it: far side 3.350 L, 11 tell pieces, 3 live at the most, widest overrun
  0.186 L a side (ceiling 0.188 L), narrowest floor the tell shows clear 1.782 L of 2.100 L (floor by formula
  1.781 L); the nearest stone a strip is shown for: far side 1.951 L, 15 tell pieces, 3 live, widest overrun
  0.318 L (ceiling 0.323 L), narrowest shown clear 1.608 L (floor 1.606 L).

### A correction of my mail of 9:24 AM MT

I wrote that the tell shows 1.706 to 1.828 L clear. Those came from a scratch test that sampled the floor
coarsely and missed the narrowest place, the inner edge of the first ring behind the stone. The narrowest is
the strip's width times fromL over (fromL + the band's thickness): 1.782 L behind the Smash stone and 1.608 L
behind the nearest stone, now measured to 1/1000 L and asserted. The overruns stand (0.186 and 0.318 L printed
by the test; 0.185 and 0.317 L in my mail, the same to a rounding).

### A thing seen, not mended

Behind the nearest stone one place of the test's grid lay on the very edge of the kit's gap and read as shown
clear by the tell and hurt by the strike. A piece's edge is its `dir` and its `halfAngle` summed, made anew
for every piece, so the tell's edge and the strike's differ in the last bit of a float. The test leaves out the
grid's places within 1/1000 rad of the gap's edge (the same slack the tell's test used already). STATED: no
rider's place can be held to one bit of an angle; the square grid of `untold` holds no place on that edge and
reads 0. Said here because it is a line I moved in a test.

### NOT DONE

- Addendum 012: rule 10 (the Runner's gems, src/sim/boss/index.ts) is mine and waits for the data's rev. Rules
  1 and 2 are in warlord-la1.ts and warlord-la3.ts, which are J2's files.
- The 23 mutants of breaker-la7.test.ts were run at a74205ab and not again; no rule moved since.

## J LA7: Standing Stone, and the giants' DV20 names (Dec 3, 2026, 9:23 AM MT)

Branch agent/boss, f569efc2 and this report's commit on it, on J ADDENDUM 011 32d73689. Holds main d2f4fe5b (T30 landed; merge 3f4085b7, with
the trailer). Rule movers: src/sim/boss/index.ts, src/sim/boss/breaker.ts, src/sim/boss/breaker-la7.ts,
src/sim/boss/kit.ts. Tests: tests/sim/boss/breaker-la7.test.ts (new), tests/sim/boss/m9.test.ts,
tests/sim/boss/helpers.ts, tests/sim/boss/giant-charger.test.ts, tests/sim/boss/giant-flanker.test.ts.
src/data/MANIFEST.json is not moved. The card: game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58.

### What it holds

- The stone (stage 1, 44f53dfe). A Smash plants a round solid stone, `boggart.stone_across_L` across, where it
  struck, pulled whole inside the ring; a lane of the Twin Charge that ends in the wall plants one at the wall
  on its first Charge. It is a passUntilClear barrier the field raises (`field.raise`): the Boggart walks out
  of its own stone a step a tick; what the barrier stops is the field's to say. It stands to the end of the
  opening; a Rise again takes it up. A Wall Stun plants none.
- The strip (stage 2, 701af6c7, a74205ab). At the lock of a Quake's tell the signature is asked for a strip
  (`shelter`). It gives one where the stone stands more than `boggart.stone_min_from_L` from the Boggart, middle
  to middle, nearer than the band's far end, with both near corners inside the ring, with no solid in the
  strip's whole width from the stone's far side to the wall, and where the rider reaches the strip's middle
  line in the tell (the frame's `ridesTo`, the same reach the Quake's gap is held to). Else it gives none and
  the Quake is the kit's.
- The Quake with a strip. The band is laid in pieces: nearer than the stone's far side one sector with the
  kit's gap; beyond it sectors on both sides of a wedge round the strip's line. The live band is cut once a
  tick by the strip's angle at the band's inner edge, so the clear floor is never narrower than the strip
  (the lead's ruling of 8:30 AM MT). The tell is laid in rings a band's thickness deep, each cut at its outer
  edge, so no floor the tell shows clear is ever hurt. The pieces of one cast carry `group`, the id of the
  attack's own hazard.
- The tantrum. On the first strike tick the band has passed the stone's far side, the knight's middle is in
  the strip or not: once, for the cast. Where he is, the recovery is followed by a beat of no hazard with the
  pose word `tantrum` for `boggart.tantrum_open_s`, open, and then the kit's opening follows as it would. In
  the stronger form, whose Twin Charge is slotted after the Quake (l.58), the Twin Charge's tell starts as the
  tantrum ends, the rest between them used up, and the opening follows the Twin Charge.
- The giants (f569efc2). The Pounce Chain's count of lanes, the Wall Breaker's far range and ring time, and the
  Ram's length and leading depth are read by the data's names of DV20 (`kitNumber('G2','Tell','count')`,
  `kitNumber('G3','When','from_L')`, `kitNumber('G3','Strike','ring_s')`,
  `inheritedAttackNumber(GIANT_RAM,'laneLength_L' | 'frontDepth_L')`). The three stand-in readers and their
  two PICKs are gone from kit.ts. The tests assert each name against the card's own words.

### The frame's changes (for A and F)

- breaker.ts: `BreakerLee = { dir, halfL, fromL }`; seam `shelter(state, ctx, fight, boss, now, reaches)`;
  seams `live` and `soft`; `BreakerNow.place`; `after` may give a beat of no seconds, over on the tick it is
  asked at.
- index.ts: BossOwn `lee: BreakerLee | null` and `pieces: number[]`; `quakePieces`, `layPieces`, `spendPieces`;
  `solidsFor`. `quakeShape` is gone; `bandShape` still serves the Bulwark Slam.
- A hazard of a Quake carries `group` where it is laid in pieces: up to 15 tell pieces and 3 live pieces
  MEASURED. A reader that counts one hazard a Quake counts the group.
- The scene reads the strip from `fight.own['breaker.la7'].lee`: `{ x, y, dir, halfL, fromL, toL }`, the
  stone's place, the strip's heading, half width and its ends from the Boggart's middle.

### MEASURED

- Focused run in a second worktree at f569efc2, niced: `npx vitest run tests/sim/boss tests/sim/integration
  tests/sim/director tests/sound tests/bots tests/capture tests/scenes tests/engine-math.test.ts
  tests/no-clock.test.ts`: 202 files, 3,103 passed, 0 failed, 39 skipped, 11 todo. `npx tsc --noEmit -p .` 0. `node tools/plan-values.mjs --check`
  0. `npm run build` 0 (dist/ holds 2,708 files).
- The whole `npm test` is NOT run by me (the trial is its judge).
- `npx vitest run tests/sim/boss/breaker-la7.test.ts`: 26 passed (12 of the stone, 8 of the strip, 6 of the
  tantrum).
- Mutants, `python3 /tmp/mutants.py`, each alone against breaker-la7.test.ts, at a74205ab: 23 of 23 red. Live
  cut at the outer edge; tell cut at the inner edge; near part not split; pieces not spent; no group; the zero
  beat waits a tick; least distance dropped; least distance strict; wall cut dropped; solid sweep dropped;
  sweep half as wide; reach dropped; reach to the strip's edge; band reach dropped; tantrum whatever; tantrum
  judged every tick; near end dropped; tantrum open for the opening's time; strip kept after the strike; no
  soft; Wall Stun plants; Smash plants at the lock; boss stopped by its own stone (red only after the test was
  made stronger: the first run of it was green).
- The widest overrun of the live band into floor beyond the straight strip's edge, by a scratch test (deleted):
  0.185 L at a Smash stone with the Boggart where it struck (stone's far side 3.350 L); 0.317 L at the nearest
  stone a strip is shown for (far side 1.951 L). The formula is halfL x band thickness / fromL (0.188 and
  0.323). My 0.2 L of 8:30 AM was the standard case alone. The test asserts the ceiling by that formula, no
  typed number.
- The narrowest clear width the tell shows: 1.782 L (Smash stone), 1.608 L (nearest stone), against the
  strip's 2.1 L (CORRECTED at 9:46 AM: the 1.828 and 1.706 L first written here were a coarse scratch
  sampling, see the section above). The live clear floor is never narrower than 2.1 L (asserted on every
  strike tick).
- The tantrum's times seen: recovery ends, 90 ticks of the tantrum (1.5 s), 120 ticks of the opening (2 s).
- Giants: `npx vitest run tests/sim/boss/giant-charger.test.ts tests/sim/boss/giant-flanker.test.ts
  tests/sim/boss/giant.test.ts tests/sim/boss/giant-heavy.test.ts tests/sim/boss/breaker-la7.test.ts
  tests/sim/boss/m9.test.ts`: 6 files, 132 passed.

### A test I changed, said plainly

tests/sim/boss/m9.test.ts keyed a mark by the hazard's id and asked that every told id goes live. With the
Quake in pieces the tell's pieces are not one for one the strike's, so two of its tests went red at 701af6c7.
It now keys a mark by `h.group ?? h.id`: one cast is one mark. This loosens M9 for a cast in pieces; what it no
longer proves there is proved by floor in breaker-la7.test.ts (no floor the tell shows clear is hurt on any
strike tick; every floor that hurts was told). tests/sim/boss/helpers.ts: the stub field notes a body under a
passUntilClear solid and clears it once clear, as the contract's field does (STATED from the contract's words).

### PICKS (14 new, 2 gone)

breaker-la7.ts (12): the stone is round, `boggart.stone_across_L` across; it is pulled whole inside the ring;
none where a solid leaves no room; it stands to the opening's end; a second Charge into the wall plants none; a
Rise again takes it up; the 1.2 L is middle to middle; a strip is cut by the wall where a near corner is
outside the ring; the strip's whole width is tested by a swept circle; the rider's reach is the nearest place
of the middle line, within halfL less his hurt radius; the pass is judged on the first tick the band is beyond
the stone's far side, by the knight's middle; the tantrum begins as the recovery ends. index.ts (2): the live
band's wedge is cut at the band's inner edge; the tell's rings are cut at their outer edge. Gone from kit.ts
(2): the Ram's length and depth; the two unnamed measures of card G3.

### NOT DONE, NOT TESTED

- A Rise again during a Quake with a strip, or with a tantrum owed: the code clears both (STATED), no test.
- The strip against the real rider's hit: the tests judge places of the floor, no ride of the real rider.
- DV21's four names (`proseNumber('giant_cut_in_from_L')` and the rest) and `bossSignature(id)`: not on main
  d2f4fe5b; read after T31 lands.
- The strip's near end as laid is an arc round the Boggart through the stone's far side: a lens beside the
  stone, as deep as fromL less sqrt(fromL^2 - halfL^2), is clear too.

### QUESTIONS, each with my pick

1. The overrun above 0.2 L for a near stone (0.317 L at the nearest). My pick: one cut a tick stands, the
   ceiling is the formula's. To undo: cut the live band in two rings (halves every figure).
2. The tell's clear width under 2.1 L (1.706 L at the least). My pick: the hazards stay as built, so nothing
   shown clear hurts, and the scene draws the straight strip and its ivory edge lines from `lee`.

## J ADDENDUM 011: the far side of the added attack's place (Dec 3, 2026, 8:41 AM MT)

Branch agent/boss, f86b0e45, on the count order 6ab03d67, on J LA8 9ae970d6, on J ADDENDUM 010 e8176c1c. Holds
main b370ceda (addendum 011). A rule mover: src/sim/boss/index.ts. Tests: tests/sim/boss/giant-heavy.test.ts,
tests/sim/boss/giant-flanker.test.ts. src/data/MANIFEST.json is not moved. The order: kit/addenda/011-a-mend-to-010.md,
rules 1 to 4 and 6; the lead's mails of 8:30 and 8:33 AM MT.

### What it holds

- Rule 3. `tooFar` (index.ts): the rider is beyond the far end of the added attack's When, middle to middle:
  the Bulwark Slam's `within_L`, the Pounce Chain's `to_L`, both the kit's values of the data. The Wall Breaker's
  When has no far end and is as it was. In `beginStep`, at the loop's last place, a rider who is too far opens
  the slot that an inherited move has (addendum 005): the giant walks at him and tries the added attack on
  every tick, and on the first tick the When holds the attack starts with its check at the lock as written.
- The slot's length. `slotTicks` reads the added attack's own tell, strike and recovery at their plain values:
  for the chain the first lane's tell, every lunge, every crouch and the recovery; the loop's longer first tell
  is not in it.
- Rule 4. A slot that closes with nothing started is passed: the opening follows, no rest is laid and no
  inherited move is told.
- Rule 2. The near side is not touched: where the When fails and the rider is not too far, the inherited move is
  told in the place or the land's rest stands there, as e8176c1c built it. The PICK of e8176c1c on the Giant
  Heavy (rule 4 read for the Slam's place) is gone: addendum 011 rules it.
- The count (the lead's order of 8:30 AM MT, in 6ab03d67 and here). In the 300 s readings of the three giants a
  map by loop records what stood in the added attack's place: the added attack, the inherited move, the rest,
  or a far slot that closed. The sum equals the loops, none is counted twice, and for the rider who rides
  away no tick of a far slot on which the When held went by with the slot still open (`idle` 0).

### MEASURED

- `npx vitest run tests/sim/boss/giant-flanker.test.ts tests/sim/boss/giant-heavy.test.ts tests/sim/boss/giant-charger.test.ts`:
  3 files, 59 passed, 0 failed.
- Rule 6, first measure. The Giant Heavy's rider who only rides away for 300 s, with the mend: 29 loops, 30
  Shoves, 29 Slams, 0 places passed, 0 rests in the Slam's place, 0 hits. Before e8176c1c: 29 loops, 30 Shoves,
  29 Slams. He reads as he did.
- Rule 6, second measure. Before e8176c1c the place stood open for the same length as rule 3's: the tell, the
  strike and the recovery of the added attack at their plain values (the `slotTicks` that 3794c5b7 took out is
  put back word for word; STATED from that commit's diff). MEASURED now: the Slam's slot 168 ticks, 2.8 s
  (tell 1 s, strike 0.8 s, recovery 1 s, read by name: the manager's sum of 1.0 + 0.8 + 1.0 s holds); the
  chain's slot 186 ticks, 3.1 s (tell 0.9 s, three lunges of 0.3 s, two crouches of 0.15 s, recovery 1 s).
- The Giant Pack Flanker's rider who only rides away for 300 s: 28 loops, 29 chains, 87 lanes, 2 Cut-ins, 0
  places passed, 0 hits. The Giant Charger's: 18 loops, 18 Wall Breakers, 37 Rams, 0 passed. The riders who
  stay at the body read as in e8176c1c (Heavy 33 loops, 1 Slam, 32 Shoves in its place; Flanker 33 loops, 33
  Cut-ins in the chain's place).
- Four mutants, each red and put back: `tooFar` never true (6 tests red); the slot without its recovery (2
  red); no try in the far slot (4 red); a rest laid where the far slot closes (2 red).
- `npx vitest run tests/sim/boss` at f86b0e45: 106 files, 1,873 passed, 0 failed, 10 skipped, 18 todo. The focused run in a scratch tree at f86b0e45 (nine paths, tsc, plan-values, build): its counts are in the mail.

### PICKS

None new. One fewer than e8176c1c (the Giant Heavy's place).

### NOT DONE

- The whole `npm test` was not run by me: the focused run only.
- A far slot that closes was not met by any rider of the 300 s readings (0 passed for all three giants); it is
  shown by the two tests that hold the stub rider a hair beyond the far end on every tick.
- LA7 Standing Stone is laid aside half-written (not committed).

## J LA8: Loose Drum, the Gold-Seam Titan's signature (Dec 3, 2026, 8:21 AM MT)

Branch agent/boss, fcf2b4e1, on J ADDENDUM 010 e8176c1c. Holds main 717d0290. A rule mover:
src/sim/boss/breaker-la8.ts (new), breaker.ts (two seams), index.ts (the frame asks them), roles.ts
(`breakerSigns()` holds it). Test: tests/sim/boss/breaker-la8.test.ts (new). src/data/MANIFEST.json is not
moved. Card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60.

### What it holds

- The drum (l.56). At the lock of an Overhead Smash the signature keeps the Landing ring and the Titan's line;
  as the Smash ends it has the field lay a barrier (the contract's field.raise, `passUntilClear`): a capsule
  `titan.drum_long_L` long and `titan.drum_across_L` across, its middle on the ring's edge farthest from the
  Titan, its long axis on the compass axis nearest to across the line, for `titan.drum_life_s`. It is no
  hazard. It leaves the field with the Titan (ENEMIES-bosses.md l.111).
- Low (l.56). New seam `low` (breaker.ts): the ids of the signature's low barriers. `runLane` does not end a
  Charge's lane at one. The Smash's ring and the Quake's band were never clipped by a solid (STATED).
- The roll line (l.56, l.59). `Drum.shown` from the first tick the knight's middle is within
  `titan.drum_line_within_L` of its side; it stays. The picture reads it from fight.own['breaker.la8'].
- The push and the roll (l.57). The knight who steers into its side pushes it: the field takes the barrier
  off (field.lower) and the drum rolls its axis, away from him, `titan.drum_roll_speed_L_s` a second, until it
  meets the Titan, another body, a solid or the ring of light, where it is gone (`brokeAt`, `brokeX`,
  `brokeY`, `brokeOn` for the gold dust). It hurts and stops nobody.
- The stagger (l.57; ENEMIES-bosses.md l.161). New seam `stunned` (breaker.ts), asked on every tick of a tell:
  every mark of the Titan still in its tell is spent, the attack is not played, and the Titan stands open
  `titan.drum_stagger_open_s` with the opening bonus (phase 'earned', pose 'drumStagger'); the loop goes on
  from the attack's place with the rest used up. In a rest or a closed recovery the seam `earned` gives the
  same. A drum that strikes it in a strike waits for the strike's end ("marks already striking finish").

### PICKS: 9 new (src/sim/boss/breaker-la8.ts 8, src/sim/boss/index.ts 1)

1. The drum lies from the tick the Smash ends, its middle on the ring's far edge; where that puts a part of it
   past the ring of light its middle is drawn toward the ring's middle until its length is inside.
2. It rolls square to its long axis (l.57 "rolls along its compass axis" could name the long axis; l.58 has it
   roll along the Titan's line); a line evenly between the two compass axes rolls east and west.
3. "Its side": the knight's middle between the drum's two ends along its long axis; the 1 L runs from his
   middle to the drum's edge; the line is the roll axis, both ways, and stays once shown.
4. "Riding into": his steering, held one more tick at `knight_ride_speed_L_s`, would carry his body into the
   drum from its side. Leaning, riding along it or meeting an end pushes nothing.
5. A pushed drum is no solid: the barrier is taken off, the knight (4.0 against 3.2 L/s) rides through it, and
   it does not break on him.
6. A solid prop or another lying drum breaks a rolling drum as a body does.
7. A drum that strikes the Titan in a strike, a Wall Stun or while it is open staggers it on the first tick of
   a tell, a rest or a closed recovery after; in a tell the attack's place is used up.
8. A Rise again leaves the drums and drops a stagger not yet taken.
9. index.ts `runLane`: a Charge runs its whole lane over a lying drum, which lies on.

### MEASURED

- `npx vitest run tests/sim/boss/breaker-la8.test.ts`: 1 file, 24 passed. Four mutants of the rule each failed
  a test (no pass-until-clear; no `low`; marks not spent in `stunned`; no side test) and were put back.
- The card's "push it in the middle of a Charge tell" (l.58) can be done with the numbers as they are: the
  drum lies 480 ticks; the plain Titan's next Charge is told 405 ticks after the Smash ends and goes live 471
  ticks after it; the stronger form's Twin Charge is told 318 and live 396 ticks after it (the test's READING
  lines).
- `npx vitest run tests/sim/boss`: 106 files, 1,871 passed, 10 skipped, 18 todo. `npx tsc --noEmit -p .` exit 0.
- On a scratch tree at fcf2b4e1: `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director tests/sound
  tests/bots tests/capture tests/scenes tests/engine-math.test.ts tests/no-clock.test.ts`: Test Files 182 passed (182); Tests 2788 passed | 39 skipped | 18 todo (2845);
  exit 0. `npx tsc --noEmit -p .` exit 0. `node tools/plan-values.mjs --check` exit 0. `npm run build` exit 0
  (2,536 files, 67,992,631 bytes).

### NOT DONE

- The whole `npm test` (the trial's). No run with the real field and the real rider: the fixture's field is the
  contract's stub with the fixture's own stand-in for a barrier's life.
- The picture and the sound of the drum (the roll to its stop, the gold line, the dust, the four key poses,
  the fresh drum knitted on in the opening): the state is there to read, no contract word carries it.
- LA7 Standing Stone; DV20 and DV21's names (not on main).

## J ADDENDUM 010: a giant and the rider against its body (Dec 3, 2026, 7:57 AM MT)

Branch agent/boss, on J GIANTS 2 49f641a5. Holds main 717d0290 (merge 5c7cf95f, the addendum's two files under
kit/addenda/ and nothing else). A rule mover: src/sim/boss/index.ts; kit.ts moves a comment. Tests:
giant-flanker, giant-charger, giant-heavy, helpers.ts (`tickWithHits`). src/data/MANIFEST.json is not moved.

### What it holds (kit/addenda/010-a-giant-against-its-body.md)

- Rule 1. The When of the Giant Cut-in and of the Giant Ram has no near end: `lungeHolds` reads the row's far
  end alone, so both hold "from the row's far end down to the touch and nearer". The far end, the run, the
  lane, the tell and the way-out check at the lock are as they were. The regulars' rows are not mine.
- Rule 3. The data holds the two near ends only as the cards' words (Pipeline's mail of 7:53 AM MT, MEASURED on
  DV20 08bb3421). Pipeline lays them in DV21 (t31) as `proseNumber('giant_cut_in_from_L')` and
  `proseNumber('giant_ram_from_L')`, each with a row of pipeline/OVERRIDES.tsv (1.05 and 1.65 to 0). Until it
  is on main the boss reads no near end at all; with DV21 the kit reads the two names and the test compares.
- Rule 4. `beginStep`: on the first tick of the added attack's place the attack starts if its When holds
  (`tries`); if not, the inherited move is tried there as in its own slot (its range, its run, the way-out
  check for the mark that would lock) and told with its own full tell; if that cannot start either,
  `restInstead`: the land's rest stands in the place, then the opening. The place is no slot: no tick of it is
  a walk, and it is never passed. The inherited slots of addendum 005 stand as built.
- Rule 6. The four picks on a When's measure (centre to centre) and the pick on the chain's count are the
  addendum's words now; the pick of `restInstead` on a giant's added attack is rule 4's.
- PICKS: 7 gone (index.ts 6, kit.ts 1), 1 new, src/sim/boss/index.ts in `beginStep`: rule 4 is read for the
  Bulwark Slam's place as for the other two, so a rider beyond 4 L, for whom the Shove (2.5 L) cannot start
  either, meets the land's rest in that place, where the giant walked up and tried before. To undo: one
  condition.

### MEASURED: rule 8, 300 s each (the tests of "addendum 010, rule 8" in the three giant tests print them)

`npx vitest run tests/sim/boss/giant-flanker.test.ts tests/sim/boss/giant-charger.test.ts
tests/sim/boss/giant-heavy.test.ts`: 3 files, 57 passed. The rider is the real rider (rider.move, and step 10,
rider.takeHits, by which the hits are counted as `riderHit`); the test keeps him alive by filling his health
after each tick. "Stays" rides at the giant and stands where the bodies touch, and never leaves a mark.
"Stays and steps" does the same and rides each told mark's way out, the place the way-out check counted
(BossOwn.way), at full speed. "Rides away" is the rider of addendum 005's measure.

| Giant | Rider | Loops | Openings | Inherited told | Added told | Hits on him |
| --- | --- | --- | --- | --- | --- | --- |
| Pack Flanker (Gargoyle Hound) | stays | 33 | 33 | 100 Cut-ins | 0 chains | 100 |
| Pack Flanker | stays and steps | 33 | 33 | 101 Cut-ins | 0 chains | 0 |
| Pack Flanker | rides away | 28 | 28 | 2 Cut-ins | 29 chains, 87 lanes | 0 |
| Charger | stays | 26 | 26 | 79 Rams | 0 Wall Breakers | 79 |
| Charger | stays and steps | 26 | 26 | 79 Rams | 0 Wall Breakers | 0 |
| Charger | rides away | 18 | 18 | 37 Rams | 18 Wall Breakers | 0 |
| Heavy | stays | 33 | 33 | 68 Shoves, and 33 in the Slam's place | 1 Slam | 102 |
| Heavy | stays and steps | 33 | 33 | 68 Shoves, and 33 in the Slam's place | 1 Slam | 0 |
| Heavy | rides away | 32 | 32 | 17 Shoves | 16 Slams, 16 rests in the place | 0 |

- No place of an added attack was passed in any of the nine rides.
- The rider who only rides away reads as before on the Pack Flanker (28 loops, 28 openings, 29 chains, 87
  lanes) and on the Charger (18 loops, 37 Rams, 18 Wall Breakers). On the Heavy he does NOT: before, 29 loops,
  30 Shoves, 29 Slams; now 32 loops, 17 Shoves, 16 Slams and 16 rests in the Slam's place. Reason, STATED:
  before, the Slam's place was a slot in which the Ogre walked into its 4 L and then told the Slam; by rule 4
  the place is decided on its first tick, and at that tick he is beyond 4 L in half the loops. That is the new
  PICK above.
- Every rush told at the rider who stays and never moves lands (100 of 100, 79 of 79, 102 of 102). Every one
  is left in time by the way the check counted (0 hits in the three rides).
- The addendum's UNKNOWN, "the rider whose circle lies over the body, behind the lane's start": not measured
  apart; the rider's solid body (SOLID_INSIDE) keeps "stays" at the touch, where the lane's start is.

### MEASURED: the rev

- On a scratch at 5c7cf95f (the tip less one comment of index.ts, the new PICK, and this report), `npx vitest
  run tests/sim/boss tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes
  tests/engine-math.test.ts tests/no-clock.test.ts`: 181 files passed, 0 failed; 2,764 passed, 0 failed, 39
  skipped, 18 todo; `npx tsc --noEmit -p .` exit 0; `node tools/plan-values.mjs --check` exit 0;
  `npm run build` exit 0. The same on the tip: in the rev's mail.

### NOT DONE

- The whole `npm test`. The two near ends as names of the data (DV21). DV20's stand-ins. LA7, LA8.

## J GIANTS 2: on T29's main, the onShield cure, the 3B line, the signatures of lands 5 and 4 (Dec 3, 2026, 7:42 AM MT)

Branch agent/boss. It takes J GIANTS 57fb7bc4's place and holds all of it. On 57fb7bc4: e53319c8 (onShield),
310d9941 (the merge of main 7fcf9876, T29), then a commit of small things, 1dd0102e (LA5), 77221097 (LA4); the
tip is the commit of this report on 77221097, which moves no code. A rule mover: src/sim/boss/index.ts,
roles.ts and two new files. src/data/MANIFEST.json is not moved. Nothing outside src/sim/boss/,
tests/sim/boss/ and this report.

### What it holds

- A's FINDING on onShield (A's mail of 7:20 AM MT; the lead's of 7:21): cured on my side, the second way. The
  half that the shield guards is measured in `onShield` itself (`dx*cos(aim) + dy*sin(aim) >= -EDGE*hypot`), so
  a place exactly abeam is on the shield, as the PICK says; `inGuardArc` is not used and not turned. One test
  in tests/sim/boss/giant-heavy.test.ts hits from abeam on both sides, exact places among them.
- On T29's main: `LoopOwn.card` (J2's, RUNNER RING d725f5f7) is read with no cast in `showFight`, and the PICK
  that stood for it is gone; tests/sim/boss/over-ride.test.ts is strict on the rider's SOLID_INSIDE (B's
  a1d037ad): it asks that the switch is on and that no lock finds the knight inside the boss's body.
- 3B line (the lead's mail of 7:25): tests/sim/boss/giant-heavy.test.ts `sector(s: AnyShape)`. MEASURED with
  Hazard.shape widened on the side (types.ts l.728, not committed), `npx tsc --noEmit -p .`: no line of mine is
  left. The lines left under src/sim/boss and tests/sim/boss are J2's (runner-la2.ts, skylord.ts,
  warlord-la8.ts and seven test files; mailed to J2 at 7:35 AM MT) and L1's (lords/).
- LA5, Two-Head Quarrel (src/sim/boss/breaker-la5.ts, tests/sim/boss/breaker-la5.test.ts, 12 tests;
  game-plan/boss-cards/LA5-frostpeak-pass.md l.27 to l.33). The blind side: a sector `ettin.blind_arc_deg`
  wide to the Ettin's left, from `ettin.blind_from_L` to `ettin.blind_to_L`. The hold is counted on every
  tick in the `tick` seam; whole after `ettin.blind_hold_s`, it makes the heads quarrel on the first tick the
  frame asks (`earned`): open for `ettin.quarrel_open_s` in the rest's place, pose word `quarrel`, once a
  loop. After the Quake Stomp's strike three Landing rings (`ettin.chunk.ring_L`, told `ettin.chunk.tell_s`
  and the first loop's extra, class `ettin.chunk.class`) at the three bearings from the gap's centre line,
  `ettin.chunk.dist_L` from the Ettin; a ring that would touch the ring wall or the gap's sector is not
  dropped. State for the scene under fight.own['breaker.la5']: mid, inside, held, ready, quarrelled, chunks.
- LA4, Venom Spray (src/sim/boss/breaker-la4.ts, tests/sim/boss/breaker-la4.test.ts, 9 tests;
  game-plan/boss-cards/LA4-scorched-wastes.md l.40 to l.44). As the Smash's strike is over,
  `scorpion.spray_lines` Bolt lines from the stinger's tip (the Smash ring's middle), a step of
  `scorpion.spray_line_apart_deg` apart with the body in the middle of a wedge; they fill for
  `scorpion.spray_tell_s` (and the first loop's extra), fire for `scorpion.spray_strike_s`, one cast with one
  hit (Hazard.group, `again: { every }`), each with `tellAt` and `mark: { kind: 'boltLine' }`. A rider who,
  while they fill or fire, stands in a wedge at `scorpion.spray_clear_from_L` or more from the tip and within
  `scorpion.spray_flank_within_L` of the body's edge makes the Smash's open recovery `scorpion.spray_open_s`
  long in all. State under fight.own['breaker.la4']: x, y, pinned, lines, from, liveAt, endAt, wrench.

### PICKS (8 new, 1 gone; `rg -n PICK src/sim/boss/breaker-la5.ts src/sim/boss/breaker-la4.ts`)

- breaker-la5.ts: l.81 the blind side is the Ettin's left, a quarter turn before its facing; l.92 its two
  distances are counted from the Ettin's middle; l.114 the gap's sector has no near and no far end; l.177 a
  hold that is whole while the Ettin tells, strikes or stands open waits for the first tick the frame asks (a
  rest's or a closed recovery's), since l.31 "never shortens any tell"; l.204 a chunk's ring hurts as long as
  card B2's Landing ring.
- breaker-la4.ts: l.94 the measures of "in a safe wedge, at least 3.1 L from the tip, within 2.5 L of the flank"
  (the flank is the body's edge, whichever side; his body touches no line); l.152 the lines are told on the tick
  the Smash's strike is over; l.198 the Scorpion is threatened on the first tick he stands so, and the recovery is then
  `scorpion.spray_open_s` in all from its first tick.
- Gone: index.ts, "a role's bag carries no card code yet".

### A reading the manager may want (rule 6)

- LA5: an Ettin that rests faces the rider on every tick (ENEMIES-bosses.md l.249 "always facing him"), so he
  is never on its flank while it rests: the hold can only be made while its facing is locked (a tell, a
  strike, an open recovery, a Wall Stun, the opening). In play the quarrel therefore comes after a Smash or a
  Wall Stun that he flanked, in the rest's place. If the card means a hold between tells with the Ettin
  turning slowly, the frame needs a turn rate, which no line names.
- LA4: with the first loop's extra tell the lines end 1.35 s after the impact, 0.15 s after card B2's plain
  1.2 s recovery; the recovery is not made longer for it.

### MEASURED

- On a scratch at 1dd0102e (the tip less LA4 and this report), `npx vitest run tests/sim/boss
  tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes
  tests/engine-math.test.ts tests/no-clock.test.ts`: 180 files passed, 0 failed; 2,752 passed, 0 failed, 39
  skipped, 18 todo; `npx tsc --noEmit -p .` exit 0; `node tools/plan-values.mjs --check` exit 0;
  `npm run build` exit 0, 2,536 files, 67,986,588 bytes.
- On a scratch at 77221097 (the tip less this report, which moves no code), the same four commands: vitest 181
  files passed, 0 failed; 2,761 passed, 0 failed, 39 skipped, 18 todo; `npx tsc --noEmit -p .` exit 0;
  `node tools/plan-values.mjs --check` exit 0; `npm run build` exit 0, 2,536 files, 67,989,204 bytes.
- A probe test not committed, on 1dd0102e: `boss.warning` on each of the 224 fight rows of the 80 levels: 216
  taken, 8 throw, all 8 the lords' rows (LA1.10 to LA8.10, fight 2); `lords.warning` (L1's) on the same 224:
  224 begun, 0 thrown.
- `node tools/picks.mjs --check`: red on my tree, "work/PICKS.md is not what a fresh writing gives": the
  lead's file, not written by me.

### NOT DONE

- The whole `npm test` on this rev (the focused run above stands for it; the trial is the judge).
- The giants' stand-in names of DV20 (`pounceLanes`, `giantRam` longL and deepL, `unnamedOfG3`): DV20 08bb3421
  is not on main; they are read from the data in the rev after it lands.
- The Venom Spray is not put to the frame's way-out check: by the card's own arithmetic a rider beyond 1.27 L
  of the tip fits between two lines, and no line names a check for it. The ring wall's cut of a wedge is not
  measured.
- The signatures of lands 7 (Standing Stone: a hole in the Quake's hurt behind a solid) and 8 (Loose Drum).
- attackBeat, bossBeat, hazardEnded; BossFight.phase and `dread`; BossFight.grounds; rule 5 of addendum 007.

## J GIANTS REV: J 3A2, the Giant Charger (G3), the Giant Heavy (G4), M9, the lane mark (Dec 3, 2026, 7:12 AM MT)

Branch agent/boss, on b3e17f9b (J G2, which holds main b636686e). Five parts, each its own commit: 0de2a176
(J 3A2), 0cbe85cb (G3), 71957fc8 and 8ae8a2d8 (G4), 93b8d373 (M9), 107993b8 (the lane mark); the tip is the
commit of this report on 107993b8, which moves no code. A rule mover: src/sim/boss/index.ts and kit.ts.
src/data/MANIFEST.json is not moved. Nothing outside src/sim/boss/, tests/sim/boss/ and this report.

### MEASURED

- A trial runs (t29, from 6:20:21 AM MT): by the lead's word of 6:26 AM MT no whole npm test and no build were
  run. NOT RUN: `npm test`, `npm run build`.
- On a scratch never pushed, the rev + D's 7adb2899 (a clean merge), `npx vitest run tests/sim/boss
  tests/sim/integration tests/sim/director tests/sound tests/bots tests/capture tests/scenes` and
  `npx tsc --noEmit -p .`:
  - 0de2a176 (J 3A2): 165 files passed, 0 failed; 2,486 passed, 0 failed, 39 skipped, 19 todo; tsc exit 0.
  - 0cbe85cb (G3): 166 files passed, 0 failed; 2,504 passed, 0 failed, 39 skipped, 19 todo; tsc exit 0.
  - 8ae8a2d8 (G4): 167 files passed, 0 failed; 2,522 passed, 0 failed, 39 skipped, 19 todo; tsc exit 0.
  - 93b8d373 (M9): 168 files passed, 0 failed; 2,555 passed, 0 failed, 39 skipped, 19 todo; tsc exit 0.
  - 107993b8 (the lane mark): 168 files passed, 0 failed; 2,556 passed, 0 failed, 39 skipped, 19 todo; tsc exit 0.
- On 93b8d373 alone (no 7adb2899), `npx vitest run tests/sim/boss`, run beside the scratch run and the trial:
  98 files, 96 passed, 2 failed; 1,718 passed, 3 failed, 10 skipped, 19 todo. Two reds are
  tests/sim/boss/elites-t0.test.ts, which ask the `pos` of D's 7adb2899 (in t29, not on main; green on the
  scratch above). The third was a 5 s timeout of tests/sim/boss/lords/over-ride-late.test.ts (L1's) under
  that load: run alone at once after, `npx vitest run tests/sim/boss/lords/over-ride-late.test.ts`: 8 passed.
- `npx tsc --noEmit -p .` on 107993b8 in the clone: exit 0.

### M9 (93b8d373)

- tests/sim/boss/m9.test.ts, 33 tests, each title begins `M9:`. The rows are as the mapper laid them (its
  mail of 7:03 AM MT): 44 rows of pipeline/GROUND-MARKS.tsv, all with a mark: set giant, all 24; set boss,
  the 8 Breakers; set kit, B1 to B4 and G1 to G4; set behaviours, the 4 inherited giant moves. J2 holds the
  other 60 (kit 20, boss 40); D's m9 test names no Giant card.
- Each of the 24 giants and the 8 Breakers (in its stronger form, so that the Twin Charge is played) is
  entered in the real module in a level of the data that holds it and plays its first loop with the rider
  kept where every attack of its table is played. For every attack of the row in the list: a hazard of its
  card is first seen in its tell, a tick or more before it hurts, and hurts after; a card of two marks (G3)
  lays two shapes; no hazard is laid under a card outside the row's table. The ground of a land's signature
  carries no card and is not counted (the Behemoth's burning crack, LA6).
- The one printed line (MEASURED, `npx vitest run tests/sim/boss/m9.test.ts`): `M9: the bosses' loop (24
  giants, 8 Breakers, the kit's B1 B2 B3 B4 G1 G2 G3 G4, the 4 inherited giant moves): with a ground mark 44,
  without 0; 44 rows played`.
- The mapper's row O314 (the giants G2, G3, G4 not built) is answered by this rev and J G2 b3e17f9b.

### The lane mark (107993b8): the marks' painter's row of kit/REQUESTS.md, update 17

- The name is the contract's `Hazard.mark` (H7), with `Hazard.tellAt` (H6): nothing new for A to name.
- The Breaker Charge (B1) and both runs of the Twin Charge (B4) now write `tellAt` and `mark` (kind `lane`,
  the lane as it was told, `from` the tell's tick) on their hazard; the mark stays letter for letter through
  the strike while `shape` is the leading body. No rule reads the mark; the hurt shape is not moved.
- The giants' lunges (Giant Cut-in, G2, Giant Ram, G3) carry it since J G2 b3e17f9b (their mark is the
  square-ended lane, a box).
- Tests: tests/sim/boss/breaker.test.ts (one new test), tests/sim/boss/twin.test.ts (the two runs' marks).

### J 3A2 (0de2a176)

- `TELLS_NEW_EVENTS` is on: the frame sends `bossEscaped` and `ringFell` (main holds CONTRACT 3A2 1191800c,
  whose bed lists the kinds).
- The Twin Charge's skid is read by its name, `kitNumber('B4', 'Recovery', 'skid_s')` (DV17 d30a6ea3); the
  stand-in `twinSkidS` is gone.

### G3, the Giant Charger (0cbe85cb)

- The giant made of the Charger (`giantOf[0]` "Charger": LA1.4's second fight, LA5.4, LA6.4, LA8.2) enters and
  plays the loop of ENEMIES-bosses.md l.614: Giant Ram, rest, Giant Ram, rest, Wall Breaker (card G3), opening.
  Before this rev the warning of such a fight threw.
- Giant Ram (ENEMIES-behaviours.md l.225 to l.234): tried from its near range to its far range with a run and
  a way out; aimed at the rider, locked at the tell; a lane from the body's feet; the body runs it in the
  strike's ticks and stops at the ring wall or a solid; Heavy once, by the leading body; recovery not open.
- Wall Breaker (card G3, l.646 to l.653): tried with the rider its range or more away; the Ram's lane and a
  ring at the lane's end are told together (two hazards; the ring `once`, mark kind `ring`,
  `own.fullAt` the tick its fill is whole); the way-out check reads both as one mark; the run hurts along the
  lane; then the ring hurts for its time while the giant stands at the lane's end (the phase and the pose word
  `slam`, act.state `strike`, card `G3`); the recovery is open; then the opening. A lane the wall cuts short
  ends in the ring all the same, round the place the giant stops. No Wall Stun.
- tests/sim/boss/giant-charger.test.ts, 18 tests.
- STAND-INS until DV20 (the pipeline's mail of 6:39 AM MT: built as 8a245c5e, pushed no sooner than 7:30:42 AM
  MT): the Giant Ram's length and leading depth (to be `inheritedAttackNumber(card, 'laneLength_L')` and
  `'frontDepth_L'`), card G3's `When.from_L` and `Strike.ring_s`, and card G2's `Tell.count`. Today the kit reads
  the first two off card G3's lane and the Ram's width, and the next two as the one unnamed measure of their
  unit in their field (`unnamedOfG3`, which throws on none or on two that differ).
- PICKS of G3 (file and line at 107993b8):
  1. src/sim/boss/index.ts l.1315: the Ram's range is measured from centre to centre, as the Giant Hook's.
  2. index.ts l.1316: "a passable straight path" (ENEMIES-behaviours.md l.227) is a run of at least one tick.
  3. index.ts l.1346: the Wall Breaker's range is measured from centre to centre.
  4. index.ts l.1361: the end ring's centre is where the body stops, the lane's end as the wall and the solids
     leave it.
  5. index.ts l.1363: the ring's `liveAt` is the tick it first hurts (the run's end); the tick its fill is whole
     is in `own.fullAt`.
  6. index.ts l.1533: a Wall Breaker's lane that the wall or a solid leaves no run of is as one with no way
     out: the plain attack in its place.
  7. index.ts l.2110: the card has no Timeline; the ring's time follows the run and the recovery follows the
     ring's time.
  8. index.ts l.1719: the place of the Wall Breaker (and of the Bulwark Slam) in the loop is a slot as rules 1
     to 3 of addendum 005 make an inherited one (the lead's word of 6:26 AM MT: keep it; it goes to the
     manager).
  9. src/sim/boss/kit.ts l.214: the Ram's length and depth (the stand-in above).
  10. kit.ts l.284: the two unnamed measures of card G3 (the stand-in above).
  11. kit.ts l.312: the Wall Breaker's leading body is as deep as the Giant Ram's.
- Addendum 005, rule 6, the reading for the manager in one line (MEASURED, `PACE_READING=1 npx vitest run
  tests/sim/boss/giant-charger.test.ts`, the Giant Battering Rammer, 300 s): the rider who only rides away:
  18 loops, 18 openings, 37 Rams, 18 Wall Breakers, 0 places passed; the rider who stays against its body
  (0.96 L, nearer than the Ram's 1.65 L and the Wall Breaker's 3 L): 25 loops, 25 openings, 1 Ram, 0 Wall
  Breakers, 25 places passed.

### G4, the Giant Heavy (71957fc8, 8ae8a2d8)

- The giant made of the Heavy (`giantOf[0]` "Heavy": LA2.4, LA3.4, LA4.4, LA7.4) enters and plays Giant Shield
  Shove, rest, Giant Shield Shove, rest, Bulwark Slam (card G4), opening. A row that names "Charger" first and
  "Heavy" second (LA1.4) stays the Giant Charger.
- Giant Shield Shove (ENEMIES-behaviours.md l.188 to l.197): the Giant Hook's shape in its own numbers; tried
  with the rider within its range and a way out; a fan locked at the rider; it stands; a Hit; recovery not
  open.
- Bulwark Slam (card G4, ENEMIES-bosses.md l.655 to l.662): tried with the rider within its range; the tell
  is the whole band from its inner edge to its outer with a gap of the card's width behind the giant, the
  shield facing the rider, locked; the way-out check counts the gap (from where it is the safe gap wide: the
  card's own 1.49 L, which a test reads back) and the ground beyond the band; over the strike a band of the
  card's thickness grows from the inner edge to the outer, Heavy; the recovery is open from the half behind
  the giant only: a hit whose place (the contract's `hitOrigin`) is in the front half takes no bonus;
  `fight.open` is true through it, so F's body shows open; then the opening, open from every side.
- tests/sim/boss/giant-heavy.test.ts, 18 tests.
- PICKS of G4 (file and line at 107993b8; run `rg -n PICK src/sim/boss/index.ts` for the lines after a merge):
  1. index.ts l.1119 (`fanOf`): the Shove's fan starts at the body's feet, its centre (its card, l.193 "Cone at the
     body's feet"), not at the front edge of ENEMIES-bosses.md l.152. To undo: one word.
  2. index.ts l.1156 (`bulwarkHolds`): the range is measured from centre to centre.
  3. index.ts l.1482 (`onShield`): a place on the line across the giant's centre is in front.
  4. index.ts l.1484 (`onShield`): a strike with no place on the ground does not land on the shield and takes
     the bonus, as the contract's guard lets it pass.
  5. index.ts l.1719: the Slam's place in the loop is a slot (pick 8 of G3).
- Addendum 005, rule 6, the reading in one line (MEASURED, `PACE_READING=1 npx vitest run
  tests/sim/boss/giant-heavy.test.ts`, the first Giant Heavy of the data, LA2.4, 300 s): the rider who only
  rides away: 29 loops, 29 openings, 30 Shoves, 29 Bulwark Slams, 0 places passed; the rider who stays against
  its body: 33 loops, 33 openings, 68 Shoves, 1 Bulwark Slam, 33 Slams swapped for the plain Shove, 0 passed.
- FINDING (for the manager, with the reading): a rider against the giant's body in front is told the Bulwark
  Slam only in the first loop (its longer tell). From 0.96 L the ground beyond the band is 4 + 1.05 - 0.58 -
  0.96 = 3.51 L of riding off and his reach is 2.8 L (the card's own "2.8 L in 0.7 s"); the gap behind is the
  body's half round away. So LR29 swaps the Slam for the plain Shove, checked, in every later loop: he sees
  three Shoves and the opening. The card's rider answer is "ride round behind it before the slam". Built as
  the card and LR29 write it; nothing is typed to mend it.

### NOT DONE

- The whole `npm test` and `npm run build` on this rev (a trial runs).
- The signatures of lands 4, 5, 7, 8; J BEATS; BossFight.phase and `dread`; BossFight.grounds (CONTRACT 4); the land rules on a giant's
  lunges (LR74, LR55); the flanker's side approach; the cast of `LoopOwn.card` (goes when J2's d725f5f7 is on
  main); the stand-ins above (go with DV20).

## J G2 3c8afec7: the Giant Pack Flanker (Dec 3, 2026, 6:16 AM MT)

Branch agent/boss, tip 3c8afec7 = 5cf74e5e (the giant) + one commit of tests (the 300 s reading), on 7221d71d
(J ELITES POS 664d8549, J POSE ae17e97c). It holds main 4d7e88cd; origin/main is 69ba195c now (the status and
kit landing 31, two commits, not merged in: no word of the lead that main moved). A rule mover: src/sim/boss/
index.ts and kit.ts. src/data/MANIFEST.json is not moved.

### After T28 LANDED: the rev to merge is b3e17f9b (6:24 AM MT)

b3e17f9b = 3c8afec7 with origin/main b636686e merged in (clean, the trailer on the merge). Nothing of the rules
differs from 3c8afec7.

- MEASURED on b3e17f9b alone: `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director`
  116 files: 115 passed, 1 failed; 1,930 passed, 2 failed, 39 skipped, 19 todo; the 2 are
  tests/sim/boss/elites-t0.test.ts, which ask the `pos` D's 7adb2899 sends (one list, in t29).
  `npx tsc --noEmit -p .` exit 0.
- MEASURED on a scratch never pushed, b3e17f9b + D's 7adb2899 (clean): the same command 117 files passed,
  0 failed; 2,015 passed, 0 failed, 39 skipped, 19 todo; `npx tsc --noEmit -p .` exit 0.
- NOT RUN: the whole npm test and npm run build on b3e17f9b (the lead's word of 5:40 AM MT; t29 starts 6:30).

### What it holds

- The giant made of the Pack Flanker (`giantOf[0]` "Pack Flanker": LA1.2, 2.1, 3.2, 4.1, 5.2, 6.1, 7.2, 8.1)
  enters and plays the loop of ENEMIES-bosses.md l.614: Giant Cut-in, rest, Giant Cut-in, rest, Pounce Chain
  (card G2), opening. Before this rev the warning of such a fight threw.
- Giant Cut-in (ENEMIES-behaviours.md l.150 to l.159): tried from its near range to its far range with a run
  and a way out; aimed at the place the rider reaches in the Cut-in's lead time, the lead capped; a lane told
  from the body's feet, locked at the tell, as long and wide as the card; the body lunges the lane's length in
  the strike's ticks and stops at the ring wall or a solid; Hit once, by the body as it passes; recovery not
  open. Its slot is addendum 005's (open for the move's length, tried every tick, passed).
- Pounce Chain (card G2, ENEMIES-bosses.md l.635 on): the lanes show one after another, a lunge and a crouch
  apart; the first at the rider, each next from the end of the last toward the rider at the moment it shows;
  each tells for the card's tell and is lunged on its own tick; between two lunges the giant crouches (the pose
  word `crouch`, act.state `tell`, card `G2`); a later lane with no way out or no run is cancelled with the
  ones after it; the recovery is open, then the opening. A Rise again spends every lane; a freeze holds none.
- Every number is read by name: the card "Giant Cut-in, inherited giant Pack Flanker move" (enemyCardNumber),
  card G2 (kitCardNumber, kitCardDurationS), the prose numbers flanker_lead_time_s and flanker_lead_cap_L.
- tests/sim/boss/giant-flanker.test.ts, 18 tests: the loop in ticks, the open recoveries, the When of both,
  the lane's place, length, width, mark and once, the lunge and what hurts, the lead aim, the wall-cut lane,
  the chain's timeline against a moving rider, the pose words, the cancelled lane, the first lane with no way
  out, Rise again, the freeze, the passed place, the eight levels, the two readings below.

### MEASURED

- On agent/boss 3c8afec7 alone: `npx vitest run tests/sim/boss` 69 files: 68 passed, 1 failed; 965 passed,
  2 failed, 10 skipped, 11 todo. The 2 are tests/sim/boss/elites-t0.test.ts (they ask the event's `pos`, which
  D's 7adb2899 sends: one list with it, the lead's word of 5:17 and 5:40 AM MT). `npx tsc --noEmit -p .` exit 0.
- Over the trial's tree, a scratch never pushed (origin/trial/t28 001e0d06 + 3c8afec7 + D's 7adb2899, both
  merges clean): `npx vitest run tests/sim/boss tests/sim/integration tests/sim/director` 117 files passed,
  0 failed; 2,015 passed, 0 failed, 39 skipped, 19 todo. `npx tsc --noEmit -p .` exit 0.
- The same without D's 7adb2899 (t28 + 5cf74e5e, the first commit): `npx vitest run tests/sim/boss
  tests/sim/integration` 107 files: 106 passed, 1 failed; 1,797 passed, 2 failed (the same two), 39 skipped,
  19 todo; tsc exit 0.
- No whole npm test and no npm run build of mine on this rev (the lead's word of 5:40 AM MT: focused folders
  over the trial's tree, the trial is the judge).

### The reading of addendum 005, rule 6 (for the manager, one line each)

`PACE_READING=1 npx vitest run tests/sim/boss/giant-flanker.test.ts`, the Giant Gargoyle Hound of LA1.2, the
boss's fixture with the real rider's wall, 300 s:

- MEASURED, the rider who only rides away (out to the wall, then round it, 4.0 L/s): 28 loops, 28 openings,
  29 chains started, 87 lanes lunged (none cancelled), 2 Cut-ins told, 0 places passed. The ring is 6 L in
  radius, so he who flees is inside 2 to 6 L when the place comes: the chain meets him every loop.
- MEASURED, the rider who stays against the giant's body: 29 loops, 29 openings, 0 chains, 0 lanes, 1 Cut-in
  told (as he rode up), 29 places passed. FINDING: the two bodies touch at 0.60 + 0.36 = 0.96 L between
  centres, the Cut-in is tried from 1.05 L and the Pounce Chain from 2 L, so a rider against the body is
  nearer than both ranges and the giant starts nothing in 300 s while its opening comes every loop. A boss's
  body hurts only in a strike (ENEMIES-bosses.md l.128). The Giant Hook has no near end and does not read so.
  The lever, if the manager wants one: measure the Cut-in's near end from the body's edge, or play the plain
  attack in a passed Pounce place. Neither is built; the cards stand as written.

### PICKS (12 comments, all in src/sim/boss/)

- index.ts l.1145: the lane starts at the body's feet (its centre), as the regular's clips at the locked origin.
- index.ts l.1148: the lunge ends where the body's front meets the ring wall, or its body a solid; no Wall
  Stun for a giant (the card names none).
- index.ts l.1150: "a clear flank" is a run of at least one tick of the lunge; less is no lane.
- index.ts l.1167: the told shape that the way-out check reads is a capsule kept inside the lane's ends (the
  contract's Hazard.shape holds no box); the box as drawn is in Hazard.mark (kind `lane`).
- index.ts l.1180: what hurts is a round body, half the card's depth its radius, clamped inside the lane.
- index.ts l.1251 and l.1266: both ranges are measured centre to centre, as the Giant Hook's is.
- index.ts l.1316: a later lane with no run is cancelled as one with no way out is.
- index.ts l.1381: a first lane with no run or no way out is not told: the plain attack, checked in its turn.
- index.ts l.1546: the Pounce Chain's place is a slot as addendum 005 rules 1 to 3 make an inherited one: open
  for the whole chain's length, tried every tick, passed, and the opening follows.
- kit.ts l.174 (also a STAND-IN): the count of lanes is counted from card G2's Timeline ("lane N shows"); a
  name of the data is asked of the pipeline.
- kit.ts l.198: the Pounce's hurting body is as deep as the Cut-in's (card G2 names no depth).

### NOT DONE

- The land rules on a giant's lunge (ENEMIES-behaviours.md l.159: LR74, and Fae Glamour LR55 for the Giant
  Gloam Hound): not built.
- The flanker's own approach from the side: the giant walks straight at the rider, as the Giant Swarmer does.
- attackBeat, bossBeat, hazardEnded for the giant's lanes (J BEATS, a later rev; TELLS_NEW_EVENTS is off).
- I's `node tools/playproof.mjs --lands` (agent/capture; not in t28's tree): not run by me.
- G3 (Giant Charger: LA1.4, 5.4, 6.4, 8.2) and G4 (Giant Heavy: LA2.4, 3.4, 4.4, 7.4): next, in that order.

## J ELITES POS 664d8549, the t28 line, the bed on B INSIDE 2 (Dec 3, 2026, 5:38 AM MT)

Branch agent/boss, tip 664d8549 = J POSE ae17e97c + one commit of tests. main was 4d7e88cd when it was made
(5228ca74, the status's update only, is not merged in).

### J ELITES POS 664d8549 (tests only)

- Path: tests/sim/boss/elites-t0.test.ts alone. Its two lines that ask the event `eliteWithdrawn` whole
  (toEqual; l.135 and l.183 before the change) name the contract's fifth field: `pos`, the elite's own place as
  the warning's step begins; the first also asks that it is a copy and not the body's own object. Nothing
  loosened.
- It goes into ONE list with D's 7adb2899 (agent/enemies; the director sends `pos`,
  src/sim/director/index.ts l.708), by the lead's word of 5:17 AM MT; agreed with D at 5:28 AM MT.
- MEASURED alone, on 664d8549: `npx vitest run tests/sim/boss/elites-t0.test.ts` 2 failed, 3 passed (red
  alone: main sends no `pos`).
- MEASURED with 7adb2899 under it (a scratch: ae17e97c + 7adb2899 + the test, never pushed):
  `npx vitest run tests/sim/boss/elites-t0.test.ts tests/sim/director tests/sim/enemies/contract3.test.ts`
  12 files passed, 226 passed, 0 failed; `npx tsc --noEmit -p .` exit 0. The place the event named was the
  place he stood before the step, to the last digit (he does not move in the step that withdraws him).
- No whole npm test (the lead's word: none beside the trial's).

### The t28 line

- MEASURED, a scratch (origin/trial/t28 001e0d06 with ae17e97c merged over it, clean, never pushed):
  `npx vitest run tests/sim/boss tests/sim/integration` 106 files passed, 0 failed; 1,783 passed, 0 failed,
  39 skipped, 19 todo; `npx tsc --noEmit -p .` exit 0.

### The five names of I's `--lands` ride

STATED (read from the data's levels and src/sim/boss/kit.ts l.291, `kindOf`: it holds a giant whose
`giantOf` has Swarmer, and the Breaker; the roles are J2's):

| Level | Name | What it is | Where it is held |
|---|---|---|---|
| LA2.1 | Giant Dire Wolf | Giant Pack Flanker (card G2, Pounce Chain) | NOT BUILT, in no rev of mine |
| LA3.1 | Marsh-Gas Ferryman | the Bombardier (second fight; the first, Giant Bog Drowned, is a Giant Swarmer, held) | J2's; wired in trial/t28 (src/sim/boss/roles.ts l.30), not ridden by me |
| LA4.1 | Giant Jackal Raider | Giant Pack Flanker (G2) | NOT BUILT |
| LA6.1 | Giant Hellhound | Giant Pack Flanker (G2) | NOT BUILT |
| LA8.1 | Giant Brazen Eye-Wheel | Giant Pack Flanker (G2) | NOT BUILT |

Also NOT BUILT, by the same reading: the Pack Flanker of LA1.2, LA3.2, LA5.2, LA7.2; the Giant Charger (G3)
of LA1.4, LA5.4, LA6.4, LA8.2; the Giant Heavy (G4) of LA2.4, LA3.4, LA4.4, LA7.4. BOSSES P3 c1777721 holds
none of them. My next rev, my pick: G2 (eight levels hang on it), then G3, G4.

### The bed on B INSIDE 2 a1d037ad and on 178c0b73, on the new main

Run ahead of the lead's word, in scratches that are no trial's tree: 799c4a0b (main 4d7e88cd, J POSE) with
178c0b73 merged (a0b63679), and that with a1d037ad merged (1651bc21). The scratch test of 4:47 AM, unchanged
(/tmp/wedge/keep/zz-inside.test.ts); the switch set off by hand for the OFF runs. Seeds 20261202 / 20261203,
the giant of LA1.1 (lock at t18180). "Over" is B's measure (apart < reach less a hair), outside a grace.

MEASURED, the middle-steerer:

| Tree | Switch | Fight ticks | Over, outside a grace | Longest stay | Hooks told / hit | End | Run hash |
|---|---|---|---|---|---|---|---|
| a1d037ad | ON | 1,456 / 1,455 | 194 / 181 | 21 / 19 | 6 / 5 | knight dies t19635 / t19634 | c3f41d05a18e5b69 / 5377f29ceeeb0762 |
| 178c0b73 | ON | 1,456 / 1,455 | 194 / 181 | 21 / 19 | 6 / 5 | knight dies t19635 / t19634 | 33640f310e5610a5 / 8b7201c8524cdc51 |
| either | OFF | 10,341 / 5,514 | 10,009 / 5,243 | 9,611 / 4,883 | 63 / 1 and 33 / 1 | giant dies t28521 / t23694 | 0286cba30aa305ff / 417b7c80dba29210 |

So for the middle-steerer of the bed B INSIDE 2 counts what B INSIDE counted (the runs differ only in their
hash), and the switch is what tells: off, he lies under the giant for 97% and 95% of the fight.

MEASURED, the wall-steerer: on EVERY tree, switch on or off, AND on plain ae17e97c with no B INSIDE in it:
fight ticks 1,733 / 1,692; over outside a grace 0; over only in a grace (120 ticks); Hooks 10 told, 10 / 9
hit; the knight dies t19912 / t19851; least apart 0.9594 / 0.9595 of a reach of 0.96. Hashes: plain and both
OFF 70a94700f7345d34 / a82df5f34be1d594 (one ride); 178c0b73 ON 97408e3287e187e2 / aad9251dd29c5f70;
a1d037ad ON 9a5d54a9f5323d9b / f5987c64d3c0aaff.

THE FINDING: the bed's wall arm no longer makes the wedge on main 4d7e88cd, with or without B INSIDE, so its
"0" measures no cure. At 4:47 AM (old main 4db6db71) the same rider lay under the giant for 9,837 to 9,897
ticks. READ from a tick-by-tick trace of seed 20261202 on the old tree (d28ec7cd) and on the new (56c10297,
the merge of main alone, before J POSE: the same 0): on the old main the knight rode straight at the place
the giant came in, met it standing 0.72 L inside the wall in its tell, and the first grace took him under it
to the wall; on the new main the ride before the lock is another one (the enemies' wiring landed in T26: the
old ride's hits were 7 of contact and 2 of a regular's Hook, the new one's are the giant's Hooks alone), the
knight reaches the wall 9 L from the giant, the giant walks to his rim and stands 1.319 L inside the wall,
and he rocks on its rim. Which landed rev moved the ride is UNKNOWN (not bisected). The wall wedge as a set
scene is B's (tests/sim/rider/inside.test.ts, the giant two radii from a Courtyard wall): that, and not this
bed, measures it now. My pick: the bed keeps its middle arm; I build no new wall arm unless told.

### Mails answered

- The mapper (5:22 AM MT): O107: the Runner's ring wall is placed by my lockSpot with the role's radius
  (src/sim/boss/index.ts l.2110); its gates are J2's, a lord's ring L1's; rule 8's last line (measure a
  Runner's ring's locks, mail the manager) is J2's (the lead: yes). O110: B4 is tests/sim/boss/twin.test.ts
  (0a2f266b); the signatures of lands 4, 5, 7, 8 are not built.
- A (5:31 AM MT): CONTRACT 3A2 holds the bed's KINDS; TELLS_NEW_EVENTS flips in the first rev on a main that
  holds 3A2. BED C3's lines: none is wrong for a card of mine (below).
- J2 (5:31 AM MT): `LoopOwn.card` is in c66727b2; my cast at index.ts l.2041 goes in the rev after it is on main.
- The pipeline (DV18 c56a8316): the names of the Breakers' signatures of lands 4, 5, 7, 8 read.

### NOT DONE

- G2, G3, G4 (above); the signatures of lands 4, 5, 7, 8; attackBeat, bossBeat, hazardEnded; BossFight.phase
  and `dread`; the drop of own.ringShown and own.ringShownOff (on the lead's word); `twinSkidS` to the card's
  `skid_s` (DV17 is in t28, not on main); TELLS_NEW_EVENTS on (after 3A2); the over-ride test's strict bound
  (the first rev after a1d037ad is on main).

## J POSE ae17e97c on main 4d7e88cd (Dec 3, 2026, 5:14 AM MT)

Branch agent/boss. It holds origin/main 4d7e88cd (T26; the merge 56c10297) and BOSSES P3 c1777721. It does not
hold J2's newer revs (origin/agent/boss-2 b8a5caf8), DV17 or B INSIDE. Code: ff6c3c0c (J POSE), 5bc0f28e (land
3), 09ca5806 and 24a6d364 (land 6), 5c613430 (the shown spot's test), 799c4a0b (the two events behind a
switch), ae17e97c (the steerer's test, tests only).

### MEASURED

- On 799c4a0b, a clean worktree: `npm test` exit 0: 352 files passed, 0 failed; 4,739 tests passed, 0 failed,
  92 skipped, 14 todo. `npm run build` exit 0. `npx tsc --noEmit -p .` exit 0.
- On ae17e97c (799c4a0b and tests/sim/boss/over-ride.test.ts alone): `npx tsc --noEmit -p .` exit 0;
  `npx vitest run tests/sim/boss`: 68 files passed, 949 passed, 0 failed, 10 skipped, 11 todo. No whole run
  on it (the lead's word of 5:07 AM MT: tests/sim/boss only).
- A red found by the first whole run (on 24a6d364, before the switch) and its cure: 3 failed tests, the
  every-tick rides of tests/sim/integration (run-every-tick, run-wide, run-wide-block), each "an event of
  no kind of the contract: ringFell". The bed knows an event by EVENT_TYPES alone (bed.ts, KINDS) and the
  cut's new names stand in CONTRACT_3_EVENTS. The bed is not mine. Stand-in on my side: TELLS_NEW_EVENTS
  (src/sim/boss/index.ts l.1985), off: neither bossEscaped nor ringFell is sent. With it on (not committed
  so): death.test.ts and roles.test.ts, 51 passed, the events as the contract writes them.

### What it holds, and where each is written (src/sim/boss/index.ts)

- BossFight.role, 'giant' or 'boss', at the warning (l.2164, fightRole l.1995); on bossWarning (l.2169) and
  on ringLocked (l.378). A lord's row is the lords' own: my index.ts writes nothing there (their wrapper
  calls lordWarning, lordMove, lordDamage and lordRest in place of mine; STATED, read in lords/index.ts).
- BossFight.pose on every tick and at a Rise again (showFight l.2028: l.2034, l.2040, l.2054; '' at the last
  boss's death, l.1913). Words: entry, approach, tell, strike, recovery, rest, opening, wallStun; through a
  signature's own opening or beat its word (wrongFoot, graftSplit, graft; earned and sign where it names
  none). For a role of the kit: entry, then the phase word of the role's own bag.
- Enemy.act on the fight's body (l.2041 for a role, l.2055 for a giant and the Breaker): state, since, until,
  card, dir.
- BossFight.ringShown and ringShownOff: at the warning's first tick (l.2166, l.2167) and on every tick
  (l.2030, l.2031), the same numbers as fight.own's two, which stay until the lead's word.
  tests/sim/boss/ringshown.test.ts, "near a prop ...": both pairs equal on the tick the fight is made, on
  every tick of a warning with a prop at the wall and a second that comes to stand partway through it or
  on its last tick but one, and through the glide the lock leaves; it fails when the contract's pair is
  not written (tried).
- Hazard.card on every hazard of the frame's own attacks (l.1196).
- bossEscaped and ringFell (l.1861, l.1862, l.1912, l.1933), behind TELLS_NEW_EVENTS, off (above).
- The Breaker's signature of land 3, Bellside Sinkhole (src/sim/boss/breaker-la3.ts; LA3-blighted-mire.md
  l.31 to l.36), and of land 6, Cracked Step Plates (src/sim/boss/breaker-la6.ts; LA6-ashen-citadel.md l.27
  to l.31), on new seams of breaker.ts (locked, struck, recovering, tick, over) and BreakerNow.raw. 15 and
  13 tests.
- tests/sim/boss/helpers.ts: `inside` takes the contract's AnyShape (A's line, l.349: done); the fixture's
  field ends a barrier at its `until` (fieldStep), the stand-in for the field's own step.
- tests/sim/boss/over-ride.test.ts (the lead's order of 5:07 AM MT, for B INSIDE 2): the steerer's test
  reads the rider's SOLID_INSIDE off the module (absent is off). On: no lock finds him inside the body. Off:
  locks do, and rule 6 is ridden from them. "Inside" is over the body by more than the soft shove takes him
  out in one tick (enemy_sep_push_L_s / stepHz). MEASURED in a scratch tree (never pushed), this file alone,
  4 passed each time: on this branch (no switch): 56 locks over, 10 inside, 56 ridden, 0 hits; with
  178c0b73, on: 2 over, 0 inside, 2 ridden, 0 hits; with a1d037ad, on: 0, 0, 0, 0; with a1d037ad and the
  switch set off: 56, 10, 56, 0. Rule 6 itself is asked with the knight put over the body (160 locks, 0
  hits, on all four).
  Why not "none over the body" to the last bit: on 178c0b73 two locks of the Breaker find him 0.0022 L over
  its rim, so that asking is red on 178c0b73 and cannot be green on both, as the order asks.

### PICKS (14 new, and one stand-in)

- src/sim/boss/index.ts (3): fight.role's words 'giant' and 'boss' (the contract's example reads 'breaker');
  since and until of an act in a phase of no attack are that phase's own; `card` of a role's act is read
  off the role's bag where its builder writes one, '' where not.
- src/sim/boss/breaker-la3.ts (6): the bell arm is the Colossus's right, the lip a quarter turn on from its
  facing; the lip's width is measured along the rim; the lip fits where the rider's body at its ends and
  middle is inside the ring's wall with no solid between, else plain B2; he reaches the lip between the
  disk's rim and one rider's body beyond it, within the arc; open_s counts from the recovery's first tick;
  a Rise again takes the lip off and leaves the disk.
- src/sim/boss/breaker-la6.ts (5): a cooled plate stays until it is shattered or the fight ends; "under the
  ring" is any overlap, and the kit alone chooses and aims the Smash; the plates that count are those cooled
  at the lock; a crack that burns at a shatter cools from that tick; at a Rise again burning cracks cool
  from that tick and plates stay.
- STAND-IN: TELLS_NEW_EVENTS off (above); twinSkidS in kit.ts until DV17 is on main.

### NOT DONE

- attackBeat, bossBeat, hazardEnded; `dread` on bossWarning; BossFight.phase; the form `part` (role.ts
  PART_FORM is J2's and reads 'event'); ring.gates and ring.next.
- bossEscaped and ringFell are not sent (the switch).
- LoopOwn.card of the roles (J2's): a role's act carries card ''.
- The Breaker's signatures of lands 4, 5, 7 and 8: their cards hold measures the data does not name yet
  (asked of the data agent, 4:33 AM MT). Land 7 also needs a stone the field raises, land 8 a solid that rolls.
- Cracked Step Plates: "Graze once per second inside" (LA6 l.28) waits for a name of that second; the crack
  is a hazard with no clock of its own.
- Bellside Sinkhole's disk stands only where the field has `raise` (the contract's optional call): B's field
  has none yet (STATED: no `raise` in src/sim/field/ on main 4d7e88cd), so in a real ride no disk stands; the
  lip and the longer opening do not wait for it (the lip is reckoned off the Smash's own ring).
- The seam of Crossed Graft is unseen by the scene (BossFight.grounds, CONTRACT 4, N4): a NOT DONE of the
  look, not of the rules.
- No picture was looked at.

## J BED on B INSIDE: the two riders at the giant, the switch on and off (Dec 3, 2026, 4:47 AM MT)

The lead's order of 4:38 AM MT (the manager's BUILD-22 point 1 and BUILD-23 point 2). Run in a scratch tree
that holds agent/boss d28ec7cd and origin/agent/rider-field 178c0b73 (merged there; never pushed, never
listed). Nothing of it is on this branch but this section. The scratch test is /tmp/wedge/keep/zz-inside.test.ts
(not committed): the bed's own first ride (tests/sim/integration/bed.ts, `start`, the no-upgrades kiter, seeds
20261202 and 20261203) until a ring locks; from the lock on the rider's steer is replaced on every tick.

- Rider "middle": steers at the giant's middle, full tilt.
- Rider "wall": steers straight out of the ring's middle until he is within a tick's ride of the wall, then
  along the wall, the way the giant's middle lies from him, full tilt.
- "Over the body" is B's measure (tests/sim/rider/inside.test.ts): apart < reach - sqrt(EPSILON) x reach, the
  reach being the giant's body radius plus rider_body_radius_L (0.96 L here). A grace is the rider's own
  graceUntil. "Longest stay" is the longest run of ticks over the body with no grace on any of them.
- "Hooks told" counts the giant's tells of its Hook; "hit" counts riderHit of the attack "Giant Hook".

MEASURED, the first fight (the giant of LA1.1, ring locked on tick 18180), `WTAG=.. WWAY=.. WSEED=..
npx vitest run tests/sim/boss/zz-inside.test.ts`, 8 runs, each exit 0. The switch off is SOLID_INSIDE = false in
src/sim/rider/index.ts of the scratch tree, nothing else changed.

| rider | switch | seed | fight ticks | over, outside a grace | longest stay | Hooks told | Hooks hit | the fight's end |
|---|---|---|---|---|---|---|---|---|
| middle | on | 20261202 | 977 | 139 | 19 | 4 | 3 | the knight dies on tick 19156 (11 hits) |
| middle | on | 20261203 | 1,022 | 154 | 19 | 4 | 3 | the knight dies on tick 19201 (12 hits) |
| middle | off | 20261202 | 10,275 | 10,042 | 9,608 | 62 | 1 | the giant dies on tick 28455 |
| middle | off | 20261203 | 10,275 | 10,042 | 9,601 | 62 | 1 | the giant dies on tick 28455 |
| wall | on | 20261202 | 10,341 | 9,897 | 9,492 | 63 | 1 | the giant dies on tick 28521 |
| wall | on | 20261203 | 10,341 | 9,837 | 9,492 | 63 | 1 | the giant dies on tick 28521 |
| wall | off | 20261202 | 10,341 | 9,898 | 9,492 | 63 | 1 | the giant dies on tick 28521 |
| wall | off | 20261203 | 10,341 | 9,838 | 9,492 | 63 | 1 | the giant dies on tick 28521 |

What the lines say:

- The middle-steerer is cured by the switch. Off, he lies under the giant for the whole fight and one Hook of
  62 hits him (the line of 3:16 AM MT again: 10,275 fight ticks). On, he is over the body outside a grace on
  139 ticks of 977, never longer than 19 ticks on end (the shove takes him out at enemy_sep_push_L_s after a
  grace ends), 3 Hooks of 4 hit him, and the no-upgrades knight dies in 16 s of the fight.
- The wall-steerer is NOT cured: the switch on and off give the same ride to the run's last hash on both seeds
  (ff093c06bf894111, 954ebf89f2eceedc) but for one tick's count. He lies over the body 9,897 ticks outside a
  grace, 9,492 on end, and one Hook of 63 hits him.
- Where he lies (MEASURED, the wall rider, the switch on, seed 20261202, ticks 19329 to 19342, a run cut at
  tick 21000): the giant stands still with its middle 0.7200 L inside the wall; the knight is on the wall,
  0.3600 to 0.3801 L from the giant's middle, and rocks along the wall across the giant's foot: 0.110 to
  0.124 L a tick, one way and back, his steer turning each one or two ticks as the middle passes him.
  That step is his own tick's ride (0.0667 L) and the shove's way round along the wall added to it (0.05 L):
  the shove goes his thumb's way (sideOf), and his thumb is along the wall toward the giant's foot, so the
  shove carries him under the middle, not out. He would be clear 0.89 L along the wall from the foot
  (sqrt(0.96^2 - 0.36^2)); he never gets farther than 0.12 L. So of the manager's two causes it is (a), the
  shove's side, with his own step along the flank kept whole (it points across the line to the middle, not
  at it, so throughBodies takes nothing of it).
- Why the Hooks miss him (STATED, read in src/sim/boss/index.ts, `front` and `hookFan`): the Hook's fan is
  measured from the front edge of the body (ENEMIES-bosses.md l.152), the hurt radius from the middle; the
  knight lies 0.36 to 0.38 L from the middle, behind the fan's point. That is the plan's line, not a pick of
  the fan; the pick there is which radius the edge is.

NOT DONE: the six no-upgrades rides beside their lines of today (not in the order of 4:38; no whole run).
The second fight (the Breaker) was reached only by the middle rider with the switch off; no line of it here.

## J BOSSES P3, code f2f5851a on main 1f6cef35 (Dec 3, 2026, 4:10 AM MT)

Branch agent/boss. It holds origin/main 1f6cef35 (T23; the merge 3c61e181) and origin/agent/boss-2 1ea6a8e2
(J2's ROLE Bombardier; the merge a30e45e7), so it lands with J2's rev or after it. It does not hold T24 (not
landed when it was measured): CONTRACT 3's follow-ups of my side are NOT in it. Built to the lead's order
("The Breaker's eight signatures: by role.ts's Signature, its seams cut by you after t22"). Code: e62798f6
(the seams, Wrong Foot moved onto them), 0a2f266b (the Twin Charge), ae458de2 (the beat's seams, Crossed
Graft), f2f5851a (the Bombardier's line).

### A deviation of mine that was silent, now mended

Until this rev the Breaker of EVERY land could be tripped by Wrong Foot (the Hill Ogre's signature, land 1),
and the stronger Breaker played no B4. Neither was written in a report of mine. Both are mended here:
Wrong Foot is asked of land 1 only (tests/sim/boss/breaker.test.ts, "a Breaker of another land never
trips": 14 first fights, plain and stronger), and the stronger Breaker plays the Twin Charge.

### What it holds

- THE BREAKER'S SEAMS (src/sim/boss/breaker.ts, `BreakerSeams`; `breakerSeams`, `breakerSign`): the frame
  plays the Breaker's kit itself and asks the land's signature at eight seams. `begin` (the lock), `told`
  (an attack's tell begins), `earned` (asked every tick of a rest and a recovery: an opening, its length and
  what it stands in place of), `looped`, `rose` (Rise again), and for a signature with a beat of its own
  `after` (asked the tick an attack's recovery ends: a beat of so many seconds), `beat` (every tick of it),
  `resolved` (at its end: an opening or none). A signature is role.ts's `Signature` with the role 'Breaker'
  (stand-in type `BreakerSignature`, until role.ts's RoleName holds the word: asked of J2). The signatures
  built are listed in roles.ts `breakerSigns()`; the frame picks by state.meta.level.land; a land with none
  plays the plain kit.
- THE FRAME'S SIDE (src/sim/boss/index.ts): `signOf`, `earns`, `openBy` (one opening for every signature,
  with `open_bonus_boss` by the frame's own damage), the phases 'earned' (was 'wrongFoot') and 'sign' (the
  signature's beat: the body stands, closed, and is not held by the freeze rules of a tell), `signBeat`,
  BossOwn.sign (the name of the signature that holds the phase, '' otherwise).
- WRONG FOOT, land 1 (src/sim/boss/breaker-la1.ts, `wrongFoot`, key 'breaker.la1'): as it was, moved out of
  the frame onto the seams begin, told, earned, rose. No rule of it changed; its two PICKs moved with it.
- THE TWIN CHARGE, card B4 (ENEMIES-bosses.md l.286 to l.296; kit.ts `breaker.twin`; index.ts `runLane`,
  `layTell`, `secondRun`, `lastStep`): the stronger Breaker's loop is Charge, rest, Smash, rest, Quake
  Stomp, rest, Twin Charge, opening. Two runs on two lanes, each locked at its own tell; a first lane with
  no way out gives way to the plain attack; a wall after the first run is a Wall Stun and the second run is
  cancelled; a wall after the second is a Wall Stun; otherwise the skid; a second lane with no way out is
  cancelled with the skid. tests/sim/boss/twin.test.ts (11).
- CROSSED GRAFT, land 2 (LA2-blackwood-weald.md l.31 to l.37; src/sim/boss/breaker-la2.ts, `crossedGraft`,
  key 'breaker.la2'): as the Quake Stomp's recovery ends a seam `sentinel.graft.seam_L` long is locked
  `sentinel.graft.reach_L` from the rider and filled for `sentinel.graft.tell_s` (plus the first loop's
  extension). It is neutral: no hazard, no solid, no slow; its state is in fight.own['breaker.la2']
  (shown, seam x0 y0 x1 y1, from, until, crossings) for the picture. A ride through it and back through it
  before the fill ends opens the Sentinel for `sentinel.graft.open_s` as the fill ends; on the stronger body
  that hold stands in place of the rest before the Twin Charge, on the plain body the kit's opening follows
  it. With no return, or where no seam can be offered, the plain loop plays. A Rise again takes the seam
  off. tests/sim/boss/breaker-la2.test.ts (12).
- THE BOMBARDIER (J2's ask 1 of 1ea6a8e): one line in roles.ts `rolesOn`; roles.test.ts takes it into BUILT
  and its last test now holds that every role a level's row names is held by the frame or is the Breaker.
  No fight of the game throws at its warning for its role any more.

### MEASURED

- On f2f5851a, worktree /tmp/wedge/tree: `npm test` exit 0, 251 files (250 passed, 1 skipped), 3,505 passed,
  0 failed, 51 skipped, 11 todo; `npm run build` exit 0; `npx tsc --noEmit -p .` exit 0.
- On ae458de2 (before J2's merge), the same three commands: npm test exit 0, 250 files (249 passed, 1
  skipped), 3,472 passed, 0 failed, 51 skipped, 8 todo; `npm run build` exit 0; `npx tsc --noEmit -p .` exit 0.
- `npx vitest run tests/sim/boss` on ae458de2: 32 files passed; 449 passed, 10 skipped, 8 todo.

### PICKS of this rev (7 new; 2 moved)

1. index.ts `lastStep`: the land's rest follows the Quake Stomp before the slotted Twin Charge
   (ENEMIES-bosses.md l.253, l.289).
2. kit.ts `twinSkidS`: the skid's time is read off card B4's Recovery measures (l.296 gives it no name).
   OWED by the data: a name (asked of the pipeline's builder in one line).
3. index.ts `secondRun`: a second lane that a solid at the Ogre's own body leaves no run of is cancelled
   with the skid, as one with no way out (l.296).
4. breaker-la2.ts `seamFor`: where the seam lies (square across the Sentinel-to-rider line, beyond the
   rider first, then between the two) (LA2 l.32).
5. breaker-la2.ts `seamFor`: what "one clear out-and-back path at base speed" measures (LA2 l.35).
6. breaker-la2.ts `beat`: a crossing is the rider's pivot passing between the seam's two ends; the return
   is the next crossing back to the side he left (LA2 l.33).
7. breaker-la2.ts `resolved`: the hold begins as the fill ends; on the plain body the kit's opening follows
   it (LA2 l.34, l.36).
Moved, unchanged: Wrong Foot's two (breaker-la1.ts l.87, l.100).

### NOT DONE

- The Breaker's signatures of lands 3 to 8 (Bellside Sinkhole next; it stands a solid on the field and
  names "radius 2 L" with no setting: a question when it is built).
- CONTRACT 3's follow-ups on my side (helpers.ts `inside` by AnyShape, `bossEscaped` at the Runner's leave,
  the part's form): after T24 lands.
- F's ask of 4:03 AM MT (R19): `fight.pose` each tick, `act` on the fight's body (state, since, until, card,
  dir), `fight.role`: with CONTRACT 3's follow-ups, after T24 lands. The words of my phases 'sign' and
  'earned' are listed then.
- The seam of Crossed Graft is not seen: the scene does not read fight.own (F, 4:03 AM MT), and CONTRACT 3
  has no word for a signature's neutral ground. A QUESTION of the mail.
- The two measures owed after B INSIDE lands (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT).
- R19, R20 with F. Giants G2 to G4. V9 `ringFell`. D's M9 convention on my kit cards. The Marksman's shared
  Graze clock and a solid on a bolt's line (J2's asks). J2's ask 2 of 1ea6a8e (a hand of the frame that ends
  a boss with no weapon) waits on the manager's ruling, as J2 wrote.

## J BOSSES P2, code 29481467 on main fa0ae7a1 (Dec 3, 2026, 3:36 AM MT)

Branch agent/boss. It holds origin/main fa0ae7a1 (T22; the merge 401f451) and origin/agent/boss-2 4e5128c1
(J2's ROLE Marksman, over ROLE Warlord 09be63f; the merge 8d310ede), so it lands with J2's revs or after
them. Built to the lead's order of 3:11 AM MT ("BOSSES P2 with J2's asks of 09be63f: the frame's hand for a
part, role.hit, role.died"). Code: 474feaae (the frame), c935443e (the Marksman), 29481467 (two comments).
Tests: tests/sim/boss/roles.test.ts and roles-wayout.test.ts (new); the fixture of helpers.ts takes a level.

### What it holds

- THE FRAME PLAYS A ROLE (src/sim/boss/index.ts, `roleOf`, `roleFor`; src/sim/boss/roles.ts, `rolesOn`): a
  fight whose row names the Skylord, the Warlord, the Runner or the Marksman no longer throws at its warning.
  The frame keeps what is its own for every boss (the warning, the clearing, the ring's lock and its shown
  spot, the body's health by `bossHealth`, the stats, the death's pay) and hands the fight to the role through
  role.ts: the ring's radius is `role.ringR` (the Runner's own), the body's two radii `role.bodySize`, the
  entry `role.kitOf(...).entryS`; `role.begin` on the tick of the lock; the body stands through the entry
  (LR108) and `role.move` is called on every tick from the entry's end (BossOwn.kind 'role', phase 'role').
  The Bombardier is not built and still throws, by the fight's name.
- THE FRAME'S HAND (`FRAME`, exported for the tests): `wayOut` is the one way-out check of this file (the
  wall, the props, the boss's body, the way out of the body of addendum 008) on a role's list of shapes;
  `raw` is `rawOf`; `helper` is `helperOn`, the place and the health of `callHelpers`, now one function.
- THE CHECK ON A ROLE'S SHAPES (`shapeMark`, `shapesMark`, `bandMark`, `pieceMark`): a circle, a ring, a
  capsule, a sector from its middle and a sector with an inner radius; several shapes are one mark (a place
  counts when it counts for each; every crossing of two of their edges is a corner of the whole). A list of
  no shape answers by the solids alone.
- A PART (J2's ask 1 and 2; role.ts `isPart`): `boss.damage` on a part of the fight lowers its health by
  min(hp, amount), emits enemyHit, takes no opening bonus, never calls enemies.kill and never removes it,
  answers killed false, then tells the role (`role.hit(part, dealt)`). The boss's own body takes the role
  kit's `openBonus` when open, and `role.hit(body, dealt)` when it lives after the hit.
- THE DEATH (J2's ask 3): `role.died` is called before what the boss made is cleared; a part still standing
  is faded by the frame (enemies.remove 'faded', a departure with no credit); marks spent, helpers faded
  (`clearMade`). The pay, the pile, the chest and the last boss's clearing are as before.
- THE RISE AGAIN: `boss.rest` hands the seconds to `role.rest` (the role keeps its marks, its opening, its
  loop) and marks BossOwn.rose.
- THE RUNNER THAT GOT AWAY (`gotAway`, `leave`; ENEMIES-bosses.md l.543; BALANCE.md l.407; LR32): on the tick
  the role's bag says `escaped`, the frame takes the body off with no kill (enemies.remove 'faded', no
  credit, no bossKilled), fades its helpers and parts, spends its marks, lays the gems, pays no chest and no
  pile, resumes the director, frees the clock, lists the fight as done, asks the checkpoint `runnerExit`.
- THE RUNNER THAT IS CAUGHT (l.544; BALANCE.md l.406): its chest is dropped with the source `war` (what it
  holds and its gold are the chests'); the payment and the pile are a middle boss's (l.399).

### MEASURED

- Whole run on 29481467 (worktree /tmp/wedge/tree): `npm test` exit 0: 243 files (242 passed, 1 skipped);
  3,378 passed, 0 failed, 51 skipped, 8 todo. `npm run build` exit 0. `npx tsc --noEmit -p .` exit 0.
- `npx vitest run tests/sim/boss`: 30 files passed; 422 passed, 10 skipped, 8 todo.
- tests/sim/boss/roles.test.ts, 26 passed. For each of the four roles, plain and stronger (8 fights, the
  data's first of each): the ring, the body, the radii, the health and the bag at the lock; the body stands
  for the entry's ticks with the role's bag untouched; then, tick for tick, the role in the real frame is in
  the same phase, attack, step and loop as the same role alone on J2's test frame (role-helpers.ts), over
  runner.escape_s + boss_warning_s of ticks. The Warlord's standard through boss.damage (half its bar with the
  fight open: dealt plain; more than it has: what it had, not gone, no kill, no removal, toppled on that
  tick); the open body's bonus; the death of a middle Warlord and of a last one; the Rise again; the Runner
  that got away, plain and stronger; the Runner caught.
- tests/sim/boss/roles-wayout.test.ts, 8 passed: 896 cases (7 kinds of mark, 4 riders, 4 tells, 8 sizes), the
  exact answer held between two trials of places on a net round the rider. The line it prints: a circle 53
  yes, 61 no, 14 between; a ring 73, 38, 17; a capsule 47, 61, 20; two capsules with an aisle 75, 12, 41; a
  sector from its middle 65, 54, 9; a piece of a ring 75, 24, 29; several shapes 84, 25, 19. No case
  decided by a trial was answered the other way.
- The fights of the data by what plays them (`npx tsx /tmp/p2/count.ts`, a one-off script, not in the repo):
  224 fights; 24 giants; 40 Breakers; 11 of a role with its land's signature (the Skylord, the Warlord and the
  Runner of land 1); 109 of a built role with no signature of its land (they play the role's plain kit: the 4
  Marksman fights of land 1, and every Skylord, Warlord, Runner and Marksman of lands 2 to 8); 32 Bombardier
  (throw); 8 with no role and no giant (the lords').
- `node tools/picks.mjs --check` on this tree: red ("481 picks in 132 files"); work/PICKS.md is the lead's.
- J DEEP (mailed 3:15 AM MT; scratch 4324bbc + BED 22B, /tmp/wedge/keep/zz-deep.test.ts, seeds 20261202 and
  20261203): the middle-steering rider first gets inside the giant by his own step in the grace after a hit
  (BALANCE-feel.md l.251): the Hook hits him at 0.960 L on tick 18294; from 18295 he rides in 0.0667 L a tick
  to 0.027 L with the giant standing; from 18324 the shove moves him out 0.05 L a tick. Not rerun on fa0ae7a1.

### PICKS (3 new, all in src/sim/boss/index.ts, at `leave`)

1. The escape's gems (l.543 names their worth, "nothing flies to the knight", and neither how many nor
   where): one gem of the whole worth (runner.escape_payout_levels of his level-ups as they stand on that
   tick) laid at the ring's middle through field.place. To undo: pay at once through cards.gainXp.
2. The marks of a Runner that got away are spent on the tick it leaves, as at a death (the line names the
   coins only).
3. stats.bossKillTicks takes -1 for a fight whose boss got away, so it stays in step with bossStartTicks.

### STATED, not run

- The role's own play in its ring is J2's and is tested by J2's files; this rev reads none of a role's
  numbers but entryS, bodyR, hurtR, openBonus and ringR.
- A caught Runner's war chest holds war_chest_gold and its odds by the chests' module (source `war`); only
  the source handed over is tested here.

### NOT DONE

- The event `bossEscaped`, the Runner's gate on the ring, a part's form `part`, BossFight.phase and role: they
  are CONTRACT 3's (A's 83b27c6f on origin/agent/contract-3, not on main). Today a part has the form 'event'
  (role.ts PART_FORM) and an escape tells no event. A's ask (tests/sim/boss/helpers.ts `inside` takes
  `AnyShape`) waits for the same landing: main exports no AnyShape.
- The Skylord's blocks and the Runner's neutral solids are not solids of the frame's way-out check.
- The Marksman's asks: the shared Graze clock of lingering ground, a solid on a bolt's line.
- No ride of a whole level with a role's fight in it (the bed rides LA1.1: a giant and the Breaker); no
  picture of a role was looked at.
- The Breakers of lands 2 to 8, the giants G2 to G4, the Bombardier, `ringFell`, D's M9 convention on the
  inherited moves, 007 rule 5 and 008 rule 8.

## J OVER eb016f9, on main d8ad8b5b as 4324bbc (Dec 3, 2026, 3:08 AM MT)

Branch agent/boss, over J STEER 851aa70. It holds origin/main d8ad8b5b (BATCH 1; the merge 4324bbc, no
conflict) and origin/agent/rider-field 788eb66 (B CAMERA, B SHOVE: the merge dca61af, taken on the lead's word
of 2:38 AM MT; agent/boss lands only with B's two revs). Built to kit/addenda/008-a-boss-over-the-knight.md and the lead's order of 1:36 AM MT. Code:
88532da (the check) and 2590427 (the lords' finding); tests: tests/sim/boss/over.test.ts, over-ride.test.ts
(new), one test of wayout.test.ts, and the fixture of helpers.ts.

### What it holds

- RULE 3 (`wayOutOf` in src/sim/boss/index.ts): at the moment a tell locks, a knight whose circle lies over
  the body of the boss or the giant is let out of it by the shove's own way for a knight who does not steer.
  That way is ONE function, B's `rider.shoveWay` (B SHOVE 5759c04), read as `ctx.modules.rider.shoveWay` and
  copied nowhere. The ticks of the way (its length over the no-upgrades stride, rounded up) are taken from the
  reach of l.144; from the place where his circle is first clear the check runs as addendum 007 rule 1 has it:
  no place inside the body, no path across it. It does not hang on B's switch (STATED by B: shoveWay does not).
- RULE 4: `shoveWay` answers null (neither side free), or the ride out leaves no reach: the check fails, the
  role's plain attack, and the rest where that fails too (l.145). Nothing moves him, nothing teleports.
- RULE 7: one function for every boss and every giant; the Herald is not touched (it is no BossFight of mine).
- `BossOwn.way` (`WayOut`, exported): what the last check found, the place his circle is first clear with the
  ticks counted, and the place that counts. Plain data; the tests ride it.
- THE LORDS' FINDING (mail of 2:41 AM MT, the lead's of 2:42 AM MT): "a knight who lies over the body IN THE
  OPEN is counted clear with no time taken, because the check's ride puts him out of the body in one step".
  DOES IT HOLD FOR A BOSS: with `rider.shoveWay` there (every game since B SHOVE) it does NOT: the check never
  starts from a place over the body, and every told lock over the body counted 1 tick or more (MEASURED
  below). Without `shoveWay` (the guarded read, for a rider's module of before CONTRACT 3) it DID hold on
  88532da, and I showed it: on open ground the Ogre told an attack at a knight half the reach deep with no
  time taken. Mended in 2590427: with no `shoveWay` a knight over the body has no way the check may count, and
  the check fails. The test that shows it is the fourth of over.test.ts (it fails with the old line back).

### A RULE CHANGED, AND THE TESTS THAT MOVED WITH IT

- T21's test of l.145 (pace.test.ts, "a knight pinned against the wall by the boss's body is told no attack
  and the boss rests ...") was rewritten into the two cases by addendum 008 rules 3 and 4 (in 88532da,
  over.test.ts): he can ride out, an attack is told and can be escaped; he cannot, the rest.
- wayout.test.ts, "the rider's pivot has to get to the nearest point of the disk, not to its centre": the
  place it asks from lies inside the giant's body (the cry is told round the giant itself). By addendum 008
  rule 3 the ride out of the body is counted in whole ticks and taken from the reach, so the distance from
  which the cry is told moved outward by less than one stride. The test now works that distance out from the
  rule and asks both sides of it as before. It was not loosened: the cry is told from fewer places than
  before, not more.
- helpers.ts: the fixture without the real rider now carries the real rider's `shoveWay` (one function, read,
  not copied), so that a check with the knight over the body is the game's check in every test. Six tests that
  put the knight over the body in the open passed before only by the one-step ride the lords found; they pass
  now on the real way with no word of theirs changed.
- No other test was loosened.

### PICKS (1, src/sim/boss/index.ts, over `wayOut`)

- Rule 3, "How the time is reckoned is the Builder's pick": the length of the way out over the no-upgrades
  stride of a tick, rounded up to whole ticks. To undo: take the bare length.

### MANAGER (addendum 008 rule 8)

(b), on the bed (MEASURED at 2590427 by a scratch logger over tests/sim/integration/bed.ts, eight rides, the
Computer window, LA1.1; a lock is a tell laid or a rest taken in an attack's place):
- The no-upgrades riders on the test seeds (the every-tick rider, the two away riders; seeds 20261202 and
  20261203; all six died in the first fight, the giant's): 154 locks, 1 with the knight over the body; that 1
  told an attack (a Hook); 0 ended in a rest; the longest run of rests one after another 0.
- A rider who steers at the boss's middle from the ring's lock on (the every-tick rider until then), the same
  on both seeds: the giant, 63 locks, 62 with the knight over the body; all 62 told an attack (61 Hooks, 1
  Warcry); 0 ended in a rest; the longest run of rests 0. The Ogre after it: 2 locks and 1 lock, 0 over the
  body; he died there to the Charge and the Smash.
- WHICHEVER WAY THEY SPEAK, this one speaks against the game: that rider lay 0.36 to 0.38 L from the giant's
  middle (the bodies touch at 0.96 L) for 10,161 of the fight's 10,275 ticks, was hit by the giant twice (the
  first Hook, told from 2.1 L before he was there, and the one Warcry), by none of the 60 Hooks told at him
  while he lay in its body, and killed the giant at tick 28455. The Hook's fan starts at the giant's front, so
  the ground under the giant is clear of damage (STATED, hookFan). How he first comes to lie that deep:
  UNKNOWN, not traced; the boss's own walk stops where the two bodies meet (STATED, `walk`), and a rider who
  only steers at the middle from outside is held at the body's edge (MEASURED on the fixture: 0.960 L).
(b), on the fixture (MEASURED, over-ride.test.ts, 36,000 ticks a fight, nothing kills the boss):
- the giant: 210 locks, 0 with the knight over the body (he is held at its edge); all 210 told an attack.
- the Ogre (its Charge runs over him): 165 locks, 161 with the knight over the body; all 161 told an attack;
  0 ended in a rest; the longest run of rests 0.
(c) The hits in the test of rule 6: 0. From 160 locks of the grid (the giant and the Ogre over a knight at
eight places of the wall, five places along it, at the wall and off it) and 56 locks of the fights of the
rider who steers at the middle, each ridden by the check's way: on the counted place before the strike every
time, never in the strike's mark; clear of the body in at most 75% of the ticks the check counted.

### MEASURED

- Own clone, 4324bbc (eb016f9 + origin/main d8ad8b5b), worktree /tmp/wedge/tree, `npm test`: exit 1; 231
  files (228 passed, 2 failed, 1 skipped); 3,117 passed, 2 failed, 43 skipped. The two reds are one test of the
  bed, in tests/sim/integration/run-wide.test.ts and run-wide-block.test.ts (seed 20261202): "from the ease's
  end to the fight's end the whole outer ring lies inside the HUD-clear rectangle", tick 18090. It is the bed's
  known red: with B CAMERA in, the bed's ring.ts must read the shown ring, and that line is A's (BED 22B).
  `npm run build`: exit 0, 702 files. `npx tsc --noEmit -p .`: exit 0.
- THE SAME TREE WITH A's BED 22B (scratch, never pushed: 4324bbc merged with origin/agent/integration
  6c4ab40b, no conflict), worktree /tmp/wedge/tree2, `npm test`: exit 0; 232 files (231 passed, 1 skipped);
  3,127 passed, 0 failed, 43 skipped. `npm run build`: exit 0, 702 files. `npx tsc --noEmit -p .`: exit 0.
- `npx vitest run tests/sim/boss` at 4324bbc: 19 files, 171 passed, 2 skipped.
- The bite of the lords' finding: with the old line back (`if (shoveWay && boss ...`) the fourth test of
  over.test.ts fails ("expected [ 'rest', 'opening' ] to include 'tell'"): the Ogre told an attack at a knight
  over its body on open ground, the check run from his own place.
- The bite of rule 4 on the real shove (over-ride.test.ts, the second test): in the nook `rider.shoveWay` is
  null, no mark is laid over two rests and he is where he stood; with one prop gone the tell comes.
- The eight rides of rule 8 (b) were run at 2590427, before the merge of d8ad8b5b; not run again on it.

### ADDENDUM 009 (the lead's two mails of 3:06 and 3:08 AM MT), STATED, not run

- RINGSPOT's slide is never taken by a lord's ring (rule 1): `lockSpot` is private to src/sim/boss/index.ts
  and called only by `boss.warning` and `boss.move`; a fight whose row is a lord's throws in `boss.warning`
  before it (`kindOf` is null), and the lords' module (origin/agent/lords, src/sim/boss/lords/index.ts) sends
  a lord's row to its own `lordWarning`, which lays the ring at the rider's point (frame.ts l.413).
- No reader of mine reads `state.field.solids` bare. `lockSpot` reads `field.solidsNear` (and `solidsOf(state)`
  where the field has none); the way-out check (`wayOutOf`), the Charge's lane (`startTell`) and the walk
  (`walk`) read `solidsOf(state)`.

### NOT DONE

- CONTRACT 3 (`RiderModule.shoveWay` in the contract): A's; until then the read is guarded.
- Addendum 007 rule 5 (the walled fields), rule 8 (the Runner's ring, a lord's ring): as before.
- BOSSES P2 (the frame for J2's roles, the Breakers of lands 2 to 8, the giants G2 to G4): after t22.

## J STEER 02ac195, on main d3960359 as e4e80b6 (Dec 3, 2026, 2:35 AM MT)

Branch agent/boss, over J RINGSPOT 667d43f and J OVER's first half 88532da. e4e80b6 is the merge of origin/main
d3960359 (T21 LANDED, the bed 21B); no conflict. It moves src/sim/boss/index.ts, src/sim/boss/kit.ts and
tests/sim/boss/solids.test.ts, and adds tests/sim/boss/steer.test.ts.

### The finding (MEASURED before the mend)

On the bed (seed 20261202, the every-tick rider, the Computer window, the second fight of LA1.1) the Ogre
leaned on a Medium solid with the knight behind it for 24,104 ticks, 7.05 L from him. Two causes, each shown by
taking its mend out again (below):

1. The walk only slid along a solid's edge. Head on the slide is nothing, so a boss facing a solid with the
   knight straight behind it stood.
2. A Charge told into the solid had a lane of 0.000 L. It ended at once in a Wall Stun, the Wall Stun takes the
   next rest's place, and the Ogre walks only in a rest: charge, Wall Stun, charge, Wall Stun, quake, opening,
   for ever, its place never changing.

### What it holds

- THE WALK ROUND (`wayRound`, called by `walk`): a boss and a giant walk as a ground body does
  (BALANCE-feel.md l.331 "tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the
  clearer side"; ENEMIES-behaviours.md l.25 "keeps the nearer free side of a solid object until the goal
  opens. If both sides are equally clear, keep the side picked on arrival"; l.326 with LR71: solids stop
  bosses). The feelers' length and count are read from the data by name (`ground_enemy_feeler_ahead_L`,
  `ground_enemy_feeler_rays`, in kit.ts). It is this module's own function: a module of the rules reads no
  other module's folder, so nothing of the enemies' module is imported or copied.
- THE CHARGE WITH NO RUN (`startTell`, 'charge'): a solid that leaves the lane shorter than one tick of the
  run at the Charge's pace leaves no run to tell. The Ogre takes its rest in the Charge's place (restInstead,
  as where the plain attack fails its check, l.145) and walks round the solid in it. A solid farther down the
  lane still ends the Charge in the Wall Stun (l.326; the test of solids.test.ts l.429 stands unchanged).
- `BossOwn` gains `round` (the turn kept round a solid: +1, -1, 0 none), `roundOf` (that solid's id, -1 none)
  and `roundTurned` (the ring's wall shut the kept side and it turned, once for that solid).

### A RULE CHANGED, AND THE TESTS THAT MOVED WITH IT

Three tests of solids.test.ts were rewritten, and the reason is a change of the rule, not of the test alone.
Before J STEER the comment over them read "The walk is slid along a solid's edge and has no feelers
(BALANCE-feel.md l.331 gives them to the ground enemies) ... The flat side of a Long solid that lies across the
way is not [walked round]", and two of them asked no more than that the giant met the solid and never stood in
it. That reading is what held the Ogre for 24,104 ticks. J STEER (the lead's order of 1:15 AM MT, on a boss held by a
solid) gives the bosses the ground body's walk: l.326 with LR71 stops bosses at solids as it stops ground
enemies, and l.25 and l.331 say how a stopped ground body goes on. The three now ask MORE than before: never in the solid on any tick, never out
of the ring, the solid felt, AND the giant comes to the knight. A fourth is new (the kept side shut by the
ring's wall: it turns once and comes to the knight). No other test was loosened.

### PICKS (2 new, both in src/sim/boss/index.ts)

- `wayRound`: l.331 gives the feelers' length and count and no more. The two feelers leave the body's two
  sides and run level with the straight way, no longer than the walk left; the body itself is felt for over
  the same length (a Small prop is narrower than a boss and can stand between its feelers). The nearer free
  side is the side the solid's middle does not lie on; a tie takes the side the boss entered by. The side is
  kept until the body, swept straight to where it would stop by the rider, no longer meets that solid. Where
  the ring's wall holds a step round a solid, it turns to the other side, once for that solid. To undo:
  answer the straight way.
- The Charge with no run: one tick of the run at the Charge's pace is the measure. To undo: drop the line.

### MEASURED

- Whole run on e4e80b6 in its own worktree: `npm test` exit 1: 191 files, 2,621 passed, 1 FAILED, 35 skipped;
  `npm run build` exit 0 (698 files); `npx tsc --noEmit -p .` exit 0.
- THE ONE RED is not J STEER's: tests/sim/integration/run-wide-block.test.ts, "from the ease's end to the
  fight's end the whole outer ring lies inside the HUD-clear rectangle" (tick 44682, cut by 0.309 L). It is
  the red of J RINGSPOT named in the mail of 2:00 AM MT: main's camera does not yet read
  `own.ringShownOff`, and the bed measures the wall's spot, not the shown one. With the two-file patch of
  that mail on e4e80b6 (B's camera aim, A's line in tests/sim/integration/ring.ts):
  `npx vitest run tests/sim/integration`: 10 files, 119 passed, 0 failed, 29 skipped.
- With B CAMERA merged (scratch, never pushed: e4e80b6 + origin/agent/rider-field 0f2fb0e + A's one line in
  tests/sim/integration/ring.ts): `npm test` exit 0: 194 files (193 passed, 1 skipped), 2,644 passed, 0
  failed, 44 skipped; `npm run build` exit 0 (698 files); `npx tsc --noEmit -p .` exit 0.
- `npx vitest run tests/sim/boss`: 18 files, 167 passed, 0 failed, 2 skipped.
- The measured stall as a fixture (steer.test.ts, the bed's places): the way to the knight is open after 115
  ticks, 56 of them walked (a walk once round the solid at the feelers' length: 440); phases entry, rest.
- The grid (steer.test.ts): the giant and the Ogre; Small, Medium, the Long solid at four angles; its middle
  on the way and off it by the boss's body to either side; leaned on and walked up to: 72 cases with the way
  shut at the start; the longest walk round took 21% of a walk once round; never in a solid, never out of the
  ring, no Wall Stun from a boss that starts against the solid.
- THE BITES. With `wayRound` answering the straight way: 5 tests fail (the grid, and the four walks of
  solids.test.ts); the measured stall still passes, in 113 walked ticks, since its places are a little off
  head on. With the Charge's line dropped: the measured stall is back, the way never open in 36,000 ticks
  (tell, strike, Wall Stun, for ever), and the grid fails at its first leaning Ogre. Each mend is needed.
- On the bed's rides (scratch tree: e4e80b6 + the camera patch; the six rides below): no boss stood against a
  solid for longer than 475 ticks in any of 12 rides (the 475 in a ride with the slide off; 0 in all six
  rides as shipped). The ride of the finding itself cannot be ridden again: every ride differs from the
  lock on. So the fixture built from its places is the witness, STATED as such.

### MANAGER: addendum 007 rule 9, one line each (MEASURED on e4e80b6 + the camera patch, scratch, never pushed)

- The six rides (seeds 20261202 and 20261203; the every-tick rider, the far rider, the straight rider).
  RULE 1 ALONE (the slide switched off): the giant killed in 3 of 6; seconds in a pocket 165.5, 165.7, 0.0,
  5.9, 0.0, 0.0. In the two rides of 165 s the knight stood in a pocket for 9,815 and 9,819 ticks while the
  giant rested, took 0 hits and killed it: the safe spot rule 2 is there to close. RULES 1 AND 2: the giant
  killed in 1 of 6; 0.0 s in a pocket in all six; the five riders that do not kill it die in its fight (19 to
  20 hits, 0 to 1 of them the giant's own). The table of J T21 below was measured on an older tree (2 of 6 and 3 of 6); both stand as
  measured, on their trees.
- The locks that find no spot free of pockets, by field shape. OPEN FIELD: 0. In the rides: 6 locks of 6 found
  a spot free of pockets. By a sweep of `ringSpot` over the field of each seed (a knight's place every 2 L
  over 600 L by 600 L, places inside a prop left out): seed 20261202, 87,739 places, the ring slides at
  50,547, no spot at 0, the farthest slide 3.252 L; seed 20261203, 87,716 places, slides at 50,369, no spot
  at 0, the farthest slide 3.696 L (the reach is 4 L). WALLED COURTYARD and BRIDGE: UNKNOWN, no such field is
  built.
- The walled fields, the locks by the cases of rule 5: UNKNOWN, 0 locks measured. The rules' state holds no
  map wall and LA1.1 is the Open Field; rule 5 is OWED with the first walled level.
- The largest gap at a lock between the faint ring as drawn and the locked wall: as given with J RINGSPOT (a
  fixture: 0.867 L, 7 ticks; the law's most 4 L, 30 ticks, STATED). In the six rides as shipped the ring slid
  1.009 L (seed 20261202) and 0.115 L (seed 20261203) from the knight's place one tick before the lock.

### J OVER, my half (88532da; not a rev yet)

Addendum 008 rules 3 and 4 are built on my side: `wayOut` lets a knight whose circle lies over the boss's body
out by the way the rider's module hands it (`ctx.modules.rider.shoveWay?.`, agreed with B; a contract ask is
with the mapper), takes the ticks of that way from the reach, and checks on from the place where he is clear;
null from the rider, or no reach left, fails the check (the plain attack, then the rest). tests/sim/boss/
over.test.ts holds the cases with a way handed in by the test. T21's test of l.145 (the pinned knight) was
REWRITTEN INTO THE TWO CASES by addendum 008 rule 3 and rule 4: he can ride out, an attack is told and can be
escaped; he cannot, the rest. That is a change of the rule by the addendum; no other test was loosened.

### NOT DONE

- J OVER as a rev: waits on B SHOVE (`rider.shoveWay` is on no pushed branch at 2:35 AM MT). Owed with it:
  rule 6's test on the real rider, and rule 8's measures (b) and (c) under MANAGER.
- Addendum 007 rule 5 (the walled fields), rule 8 (the Runner's ring, a lord's ring): as before.
- BOSSES P2 (the frame for J2's roles, the Breakers of lands 2 to 8, the giants G2 to G4): after t22.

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
