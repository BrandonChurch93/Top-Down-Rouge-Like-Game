# The lords (L1), agent lords_builder, branch agent/lords

Newest on top. Times in Mountain Time. MEASURED means I ran it and read the output; STATED means a line of
the plan or of a mail; UNKNOWN means neither.

## Rev 3, Dec 3, 2026: the Drowned Baron (land 3)

### MANAGER (addendum 008, rule 7: the lords' reading, one line)

A lord's body is read as addendum 008: l.28's shove "releases overlaps without blocking an escape", so a lord's body over the knight does not shut him in; the lords' way-out check today blocks him only by the part of the body his circle is not in (no place inside the body, no path across what is left of it) and takes NO time for coming clear, which rule 3 asks: that time is owed and will be read from J's wayOut and B's shove when t22 lands; the lords build no shove of their own.

### What the rev holds

- `baron.ts` (new): B1 to B6; he calls no helpers. `index.ts` registers him for land 3.
  - B1 Anchor Fall: the shared stamp, a ring 1.9 L ahead of his front foot, in range from his body's middle.
  - B2 Bog Gates: a ring of muck round the arena's middle that closes from 5.5 L to 2.0 L, one 70-degree
    wedge clear on the causeway direction nearest the rider (a tie to the gate side).
  - B3 Mire Breath: a geyser at the locked rider and one 2.6 L on along his travel line (away from the lord
    when he stands still); the near one live to 0.25 s, the far one from 0.40 s to the cutoff; Hit once.
  - B4 Undertow Mooring: two wakes of constant curvature from his flukes (left 55 degrees over 5 L, right
    35), each laid in 8 straight pieces; one moving front a wake; clipped at the wall; mirrored when the
    plan's own sides leave no way out.
  - B5 The Toll Returns: one mark round the drain seal with a 75-degree notch: a wake out to 3.0 L by
    0.35 s, harmless to 0.62 s, a crest back in to 1.05 s; Crushing once for both beats; the notch nearer
    the seal than 1.75 L is no way out.
  - B6 Empty Basin: a T from the seal, stem and crossbar, live whole from the strike's first tick.
- `frame.ts`: `answerable(c, card)` and `tellSOf` (a card's own try of a placement: B4's mirror, B5's and
  B6's "nearest legal axis", B3's "drop the second if illegal"); `LordCard.refuge?` (a card's own word on what
  counts as a way out); `endHazards` exported; the break moves a lord to his stand ONLY where his Fight order
  says "Reset in the gate-side half" (Vane, l.54). CHANGED BEHAVIOUR: the Warden no longer walks to the gate
  stand in a break (his line names no reset); his tests are unchanged and green.
- `numbers.ts`: `LordSection.resets`; `PLACE.SIXTH`.
- Tests: `baron-fight.test.ts` (8: the suite, no helpers, no reset), `baron-cards.test.ts` (19),
  `baron-answers.ts` (the rider's answer of each card, shared by the two), `ride-la3-10.test.ts` (8).
  `ride-suite.ts`: a lord without helpers has no "real helpers" test.

- For the second lords' agent (its mail of 1:44 AM MT, asks 1, 2 and 4; MEASURED faults of my reader):
  - `LordSection.entry`: a phase's one-time entry card ("II: F3 once to set the rim, then F4, F2, F6", l.377;
    "G4 once per fight on phase entry", l.555). The frame plays it once when the break ends, at slot -1: a
    full tell, its strike, its plain recovery (never open, l.40), the rest, then slot 0. A Rise again does
    not replay it (l.43), in the loop or in its own tell.
  - The reward line of lands 5 to 8 (a coat after the name, a note after the picture, no land for the last
    lord): the mount by its picture's first word and the name it begins with; `opensLand` null for land 8.
  - `Lord.tend?(c)`: every tick of the fight, after a landed strike is noted and before the step's end.
  - `sections.test.ts` (23): the eight sections against the plan's lines; an entry card played by the frame
    on a lord of plain cards made in the test.
  - NOT in this rev: ask 3 (a mark that outlives its strike into the named follow-up, l.33). It comes with
    the Pharaoh, who has the first of the five (D6 to D4).
- A fault of my own, found by the whole run and mended before the mail: `baron.ts` called Math.hypot,
  atan2, sin and cos (tests/engine-math.test.ts: the rules use src/core/math). MEASURED at 14c8122: npm test
  1 failed (that one), 2,343 passed. 14c8122 is pushed and is NOT a rev to try.

MEASURED, `npx vitest run tests/sim/boss/lords/`: 13 files, 153 passed, 1 skipped, 0 failed (the one skipped
is LA1.10's real Rammers, D1).

### PICKS added (6, all in `baron.ts`, each with its plan line in the code)

1. The four causeway directions (B2 l.229, B5, B6): the gate's direction and each quarter turn from it,
   from the arena's middle. The plan names them nowhere.
2. B2: the wall's inner edge travels the whole shown path (5.5 L to 2.0 L) in the strike's time, the wall
   0.8 L behind it and never outside the path's start (as a lane's head, l.28).
3. B3 "Drop the second if illegal": illegal is not whole inside the wall, or no way out with it (l.30).
4. B5 "the nearest legal axis": the causeway directions, nearest to the rider first; legal is l.30.
5. B6 "the nearest legal floor axis": the same.
6. B1 "his planted boot": his front foot (as V1's fan, l.66).

### NOT DONE, NOT PROVEN (new with this rev)

- B4's mirror and the second-nearest axis of B5 and B6 are written and NOT PROVEN by a test: in an open ring
  the rider always has a way out of the first placement (MEASURED: no test of mine reaches the second), so
  the path is first walked when solid props stand in a lord's ring (after T21).
- B4 "sinks at his feet" and the gates' pictures are the picture's; the moments (`bodySinks`, `bodyRises`)
  wait for `bossBeat` of CONTRACT 3.
- The curved wake's mark is 8 straight capsules a wake (no curved shape in the contract): the tell's picture
  is D's `Hazard.mark` to give.

## Rev 2, Dec 3, 2026: the Warden of the Oaks (land 2), the shared kinds, the suites

### What the rev holds

- `warden.ts` (new): W1 to W6 and his helpers (two Dire Wolves, read from his Helpers line; the post-call
  rest is the line's last seconds measure). `index.ts` registers him for land 2.
  - W1 Antler Rush: the strip, then the two tips; his body runs the strip; the wall cuts the run.
  - W2 Crooked Axe: the shared fan, turned the other way, with the pocket at his front foot left safe.
  - W3 Root Snare: the shared stamp, a circle at the locked rider.
  - W4 Call the Pack: the shared call; two marks 5 L from the ring's middle, turned clockwise off the rider.
  - W5 Cut Down the Trail: the shared bolt, and the wolves paced to the trail's flanks while it is told.
  - W6 Crown in the Oak: the knot at his front foot, live on the strike's first tick only, and two branches
    45 degrees apart, each spent where it arrives or where the wall cuts it.
- `cards.ts`: four kinds any lord may call: `fanCard`, `boltCard`, `stampCard`, `callCard` (Vane's sweep and
  gate call now call the first and the last; his tests are unchanged and green).
- `frame.ts`: `LordCard.tend?` (a card's own work every tick of its tell and strike), `helperBodies`,
  `paceHelper`.
- `geometry.ts`: a moving head never lies behind its lane's start (a flaw of rev 1: V2's head on its first
  tick reached back past the front foot; MEASURED by the Warden's W5 test, fixed, V2's test changed with it).
- Tests: `lord-suite.ts` (`lordSuite({land, section, name})`: the loop of each phase against the tempo table,
  his health and notches, his death with the mount and the land, the warning to the death unhurt),
  `ride-suite.ts` (`rideSuite(land)`: level 10 ridden from the lord's warning to the run's end; LA1.10 and
  LA2.10 call it), `warden-fight.test.ts` (8), `warden-cards.test.ts` (17), `ride-la2-10.test.ts` (9).

MEASURED, `npx vitest run tests/sim/boss/lords/`: 9 files, 95 passed, 1 skipped, 0 failed. LA2.10 rides with
the real Dire Wolves (the enemies read them today); LA1.10's Rammers still wait for D1.

### How a second lords' agent builds a lord (lands 5 to 8)

1. One file `src/sim/boss/lords/<lord>.ts` exporting a `LordDef` (see `warden.ts`): `cards` by code, each a
   `LordCard` made by a shared kind of `cards.ts` or written by hand with `tell`, `strike`, `tend`.
2. `registerLord(<land>, <lord>)` in `index.ts` (the one shared line; say so in the mail to J).
3. Numbers: `card(c, code)` of `numbers.ts` reads a measure by name, or by place (`PLACE.FIRST` ...) where the
   data names none. Never a typed number.
4. Tests: `lordSuite` and `rideSuite` with the land, plus one test a card (copy `warden-cards.test.ts`).
5. The seam stays `seam.ts`; do not grow it without a line here.

### PICKS added (5, all in `warden.ts`, each with its plan line in the code)

1. W6: the fork opens on the locked rider's bearing (l.191, l.196).
2. W5: the wolves' flank places are `lord_helper_clearance_L` either side of the trail, abreast of the locked
   rider (the card names the flanks and no place).
3. W2: the side the sweep begins on (l.151 names the motion, not the side to stand on).
4. W2: the fan is drawn from his front foot, as V1's is (l.66).
5. W4: the two marks are square to the line from the lord to the rider, his left first (l.161).
And one in `frame.ts`: a paced helper moves at the lord's own Walk, held inside the ring.

### NOT DONE (new with this rev)

- The wolves' own bite is the enemies' regular card; inside the post-call window the frame gives the
  reservation, the enemies' module strikes.
- W4's "nearest visible fit" is a turn clockwise in fixed steps until both marks are clear; no mirror.

## Rev 1, Dec 3, 2026: Castellan Vane whole, and the frame of the eight

### What the rev holds

New folder `src/sim/boss/lords/` (7 files) and `tests/sim/boss/lords/` (9 files). Nothing else is touched.

| File | What it is |
|---|---|
| `numbers.ts` | Every number a lord reads, by name from `src/data`: the shared settings (`lordKit`), the lord's section (order of his cards by phase, fallback, signature, mount, land opened), a card's measures, his health, the health of each gate. Holds THE SEAM OF THE DATA (`measure`). |
| `geometry.ts` | Plain arithmetic: the gate's direction, fans, lanes, moving heads, a point in a shape. No number of the game. |
| `frame.ts` | The fight every lord has (ENEMIES-lords.md l.24 to l.46): the entrance in the warning, the ring, the loop of a phase (walk up, tell, strike, recovery plain or open, rest), the way-out check, the gates and the break, the helpers, the death, the Rise again, the Freeze. No word of any one lord. |
| `cards.ts` | The card kinds lords share: a swept fan, a thrust lane, a run along a lane, a call of helpers at the gate. |
| `vane.ts` | Castellan Vane: V1 to V6 and his helpers. One file a lord. |
| `seam.ts` | THE SEAM: all that waits for CONTRACT 3 (below). |
| `index.ts` | `lords: BossModule`: takes the fights whose row has `lord: true`, hands every other fight to `boss` of `src/sim/boss/index.ts`. Registers Vane. |

Tests (MEASURED, `npx vitest run tests/sim/boss/lords/`: 6 files, 61 passed, 1 skipped, 0 failed):

- `numbers.test.ts` (15): every number of the kit and of Vane's cards against the plan's own text; the loop
  seconds of his three phases against the table "Fight tempo" (9.80, 11.22, 10.18 s).
- `vane-entrance.test.ts` (5): the warning, the march from the gate, the clearing, the lock, no hit before it.
- `vane-cards.test.ts` (13): one test a card and more, V1 to V6, each from its warning to its strike and
  recovery, with the real rider taking the hit.
- `vane-fight.test.ts` (14): the lord from his warning to his death: the order of each phase and its loop's
  time against the table, the fallback when the rider keeps out of range, the opening's bonus, his health,
  the gates (damage stops, excess discarded, his doing cancelled, unhittable and harmless in the break), his
  helpers removed at a gate without a kill, the death (victory locked, lord_death_s, the ring's end, the
  payment once, the gold, no chest, the level cleared), the Rise again (2 tests), the Freeze (2 tests), and a
  rider who stays out of every mark and wins unhurt through both gates.
- `way-out.test.ts` (6): room to answer, the lord's own body as a block.
- `ride-la1-10.test.ts` (8 and 1 skipped): level LA1.10 on the real loop, below.

### The ride of LA1.10, and what it is not

MEASURED on the real loop (`createSim`, the real rider, field, weapons, enemies, director, cards, chests;
`lords` as the boss module; seed 20261203): the lord's warning at fight 2, the field cleared, the ring
locked, phases 1, 2, 3 in order, all six cards struck, the rider hit 23 times (Gate Thrust 8, Banner Reversal
8, Last Gate 7), the lord killed once at tick 18,818 of the run (lordKilled), the run ended by the route
`clear` at tick 19,070 with phase `victory`; the same seed gives the same hash.

The ride is NOT the whole level, and four things are the test's hand. Each is named in the file's head:

1. It begins one tick before the lord's mark on the wave clock (`clock.wave`, `fightsDone` set by the test).
   MEASURED why: ridden from 0:00, LA1.10 throws at 5:00 in the Warlord's warning (no code on main; J2 has it
   on agent/boss-2), and with the wave clock near 15:00 the director asks for a body whose card throws:
   "The card "Single Bolt, Skirmisher" holds no L measure 0 in its field When" (package D1).
2. The rider is given 30 levels through the real `cards.gainXp`, each hand answered by an input. 30 is the
   test's choice: UNKNOWN what level a rider holds at 15:00 of LA1.10.
3. His health is filled before every tick, since no rider of `tests/` reads a tell. His hits are real.
4. The helpers. MEASURED: `enemies.spawn` of a Battering Rammer throws on main, "The roster body "Battering
   Rammer" holds no role, health class or gait": its Stats line gives the classes `health`, `damage`, `gait`
   where `bodyDef` (src/sim/enemies/bodies.ts l.236) reads `speed`, and its behaviour (Telegraphed Charger)
   has no code (D1). While that throws, the ride asks for land 1's first body the enemies do read, in the
   Rammer's stead. The test "the helpers of the ride are the real Battering Rammers" is skipped by a probe
   and runs by itself the day `bodyDef` reads the Rammer. This is the 1 skipped test.

### THE SEAM (`seam.ts`): what waits for CONTRACT 3

| Waits | Today | The ask as the mapper confirmed it (mails of 12:49 and 1:00 AM) |
|---|---|---|
| The phase, the count of phases, the break, the dying | In the lord's bag (`fight.own`), read by `lordView` | `BossFight.phase`, `phases`, stages 'break' and 'dying' |
| Events `lordPhase`, `lordKilled` | Written to the bag's `owed` list with their tick; read by `owedSince` | One event {fight, card, phase}; two events at the death (lordKilled at the lock, bossKilled at the ring's end) and `state.stats.lordKilled` |
| The mount won and the land opened | On `lordKilled` and in `lordView(...).won` | The same event |
| The gate's direction | `lordView(...).gate` | A field of the fight |
| Neutral marks (a helper's entry ring) | The bag's `marks`; no hazard | `Hazard.effect?: 'none'` (D's), which the rider skips in step 10 |
| V3's pikes block | The bag's `props`; THEY BLOCK NOTHING | `field.raise(state, ctx, { shape, until, owner, ownerId?, passUntilClear? }): id` (B's) |
| A helper held outside its window | `stunUntil` on the helper (stops its pacing too) | `Enemy.holdAttackUntil?: Tick` (D's) |
| One hit a card across several marks | Each mark is `once`; the frame spends the others when one lands | H2, a group on the hazard (B reads it) |
| The tell's beats for sound and scene | None | `attackBeat {id, hazard, body, attack, class, beat, pos}` and `bossBeat {id, body, moment}` |
| The longer grace after a lord's hit | Not applied (the rider's own grace) | H12: the rider reads `lord_hit_grace_s` when the hit's owner is a lord (B's) |

THE SEAM OF THE DATA (`measure` in `numbers.ts`): a measure of a card that has no name is read by its place
in its field ("the first L of When"). Asked of the data agent in my first half hour: the names, and the settings the
data lacks (the gate shares as numbers, `lord_hit_land_mult` for lands 1 to 3, the base rest by land, the
lord's order, fallback, signature, helpers, mount and land opened as fields). No answer yet.

The lords' moments for `bossBeat` (sent to the mapper 1:05 AM MT): `lordEnters`, `gateReached`, `breakEnds`,
`victoryLocked`, `ringBreaks`, `helpersCalled`, `helperReleased`, `helpersMoved` (W5), `propsRise`,
`propsSink` (V3), `bodySinks`, `bodyRises` (B4, D3), `pivot` (D7). Lands 5 to 8: UNKNOWN to me.

### How J wires it (after T21 LANDED)

A lord is not a Role of `role.ts`: the Role seam leaves the warning, the damage and the death to J's frame,
and a lord's are his own (he marches in during the warning; damage stops at a gate; a break; lord_death_s
between the victory lock and the ring's end; the payment in levels). So `lords` stands in front as a whole
BossModule. Either `buildModules` takes `lords` for `boss` (it hands on every fight that is no lord's), or
J's `index.ts` calls `lordWarning`, `lordMove`, `lordDamage`, `lordRest` where `row.row.lord === true` or
`isLordFight(fight)`: four lines.

### PICKS (25, each marked PICK in the code with its plan line)

`frame.ts` (11): the front foot is the hurt radius ahead (V1 l.66); a helper's strength is a regular's of the
level at the parked clock (l.41); the role word is the row's "the lord"; the form is 'boss'; the fight's card
is the lord's name (l.26); the way out is searched on a fixed grid round the rider (l.30); a ride stopped dead
steps aside (after the boss agent's `ridesTo`); a card aimed at the locked rider has one placement (l.30); the
reservation goes to the first-born eligible helper (l.41); he stands `to_L` gate-side and marches evenly in
the warning (l.26, l.27); he walks back to that stand in a break (l.54, l.38).
`numbers.ts` (4): the base rest is the table's cell (l.767); the hit multiplier is 1 where the data has no
column (BALANCE.md l.1042); the health scaling is the bosses' line (BALANCE.md l.269, l.232); the gates are
even shares of `lord_phases` (l.38).
`cards.ts` (4): range is measured from his body's middle (V1 l.63); a swept fan is live from the edge the
blade entered to its leading edge (l.28); V6's two points are 3 L across from the gate line, each as far
toward the gate as its whole mark stays inside the wall (l.118); the Rammers appear at the strike's first tick (l.116, l.41).
`geometry.ts` (2): a lane is a capsule inside its stated length; a moving head is a capsule (the contract
has no rectangle; l.28).
`vane.ts` (2): V3's diameter is square to the gate line with the gap on the gate line (l.85); V1's blade
goes with the state's growing angle and V5's against it (l.65, l.110).
Two PICKS of the tests: 30 levels and the orbit of the ride (`ride-la1-10.test.ts`).

### NOT DONE

- V3's pikes block nothing (waits for `field.raise`).
- `lord_hit_land_mult` 1.08 of land 1 (BALANCE.md l.1042, LR58) is not applied: the data has no cell for
  lands 1 to 3; the frame reads 1. Asked of the data agent.
- `lord_hit_grace_s` is the rider's (H12).
- The mirror and the nearest legal rotation of a placement (l.30): a failed placement goes to the fallback.
- The helpers' own attack inside the post-call window is the enemies' regular card: the Rammer's has no code.
- The whole level before the lord (D1, J2).
- The Warden, the Baron, the Pharaoh: next.

### QUESTIONS, each with my pick

1. V3 (l.85) "a broken diameter across the gate-to-back axis": is the wall square to the gate line (my pick)
   or along it?
2. The way out round the lord's body: my ride slides and steps aside, which is slower than a player who
   steers at the tangent; a place straight behind the lord needs about twice the straight time to count.
   Pick: keep (it errs to the fallback, never to an unfair card).
