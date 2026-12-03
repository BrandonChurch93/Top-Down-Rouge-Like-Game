# The lords (L1), agent lords_builder, branch agent/lords

Newest on top. Times in Mountain Time. MEASURED means I ran it and read the output; STATED means a line of
the plan or of a mail; UNKNOWN means neither.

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
