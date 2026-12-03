# Report of /root/enemies_builder (D), newest on top

## Dec 3, 2026, 5:28 AM MT. ENEMIES POS: eliteWithdrawn says where the elite stood (on ENEMIES ACT 300ef162)

By the lead's answer of 5:17 AM MT and J's mail of 5:23 AM MT: one list for this rev and J's.

- `eliteWithdrawn.pos` (contract 3, E13): the elite's own place on the tick it is withdrawn, a copy and not
  the body's object. One line in src/sim/director/index.ts; tests/sim/director/elite-return.test.ts holds it.
- MEASURED on this rev's tree: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/director
  tests/sim/enemies/contract3.test.ts tests/sim/boss/elites-t0.test.ts`: 11 files passed, 1 failed; 224
  tests passed, 2 failed. The 2 are tests/sim/boss/elites-t0.test.ts (J's; the two tests that hold the
  event with toEqual to its fields of contract 2, l.135 and l.183 by J's word). This rev alone is RED on
  them until J's rev that names the fifth field lies with it. It is not a rev for a trial's list by itself.
- NOT run on this rev: the rest of tests/sim/enemies, the whole `npm test`, the build.

## Dec 3, 2026, 5:26 AM MT. ENEMIES ACT: a regular's body says what its card does (on ENEMIES 2 120d3fa2, main 4d7e88cd)

The lead's order of 5:17 AM MT, on the manager's BUILD-24, point 1: a regular's strike with `No ground
mark` came with nothing drawn before it, because nothing under src/sim/enemies wrote `Enemy.act`.

**What it holds**

- `Enemy.act` (contract 3, E15) is written for every attack card of a regular's body, the module's own
  cards and my ten hands' (Banner, Charger, Splitter, Flier, Burrower, Sapper, Crow, Plunderer, Summoner,
  Skirmisher and its Toad): `state` tell, strike or recover; `since` the tick the stage began; `until` the
  tick it ends (it moves with a held body, as the stage's own end does); `card`; `dir` the locked bearing
  (the facing for a card that locks none). It is there from the tell's first tick and absent when the body
  moves. `setAct` in src/sim/enemies/index.ts, called once a tick for each body after every body has
  thought, beside `setPose`.
- `Hand.card?(ctx, e)` in frame.ts, optional: the heading of the card under way. A hand without it (the
  second hand, the elites') is left alone: it writes its own bodies' act.
- `Hazard.card` on the hazard of the attack under way (the body's `hz`), when it has none: the same word.
- Nothing changes in when a mark is laid.

**The test** (tests/sim/enemies/act.test.ts, 10 tests)

- The cards of src/data/enemy-cards.json whose Tell opens `No ground mark`: MEASURED 7. Hook, Swarmer;
  Cut-in, Pack Flanker; Shield Shove, Heavy Shieldbearer; Single Bolt, Skirmisher; Acid Glob and Puddle,
  LA3 Venom Toad; Shell Snap, Splitter; Back Kick, Plunderer. For each, a regular of the rosters that plays
  it, in the real module: act is absent, then says 'tell' on every tick of the card's own tell (since,
  until and card checked on each tick), the strike is live on the tick the tell ends and on none before
  it (equal for all seven), then strike, recover, and absent again.
- A held body: `until` moves a tick for each tick held, `since` stands.
- A ride of LA1.1, seed 20261202, to the first elite's time, real director and enemies: every Hook and
  every Cut-in that goes live is on a body whose act said 'tell' of that card for the whole tell on the
  ticks before; both names occur.
- MEASURED the mutation: with the one call `setAct(...)` taken out, 9 of the 10 tests fail (the one that
  stands only reads the data); put back, 10 pass.

**MEASURED** on this rev's tree: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/enemies
tests/sim/director tests/engine-math.test.ts tests/no-clock.test.ts`: 57 files passed, 696 tests passed,
0 failed. The whole `npm test` and `npm run build` are NOT run on this rev, by the order.

**PICK** (1 new; 70 lines in 16 files): `act.card` and `Hazard.card` are the card's heading, as the
data's views are keyed (types.ts l.781 to l.785, H8, leaves the form of the code to the data, and the
data names no shorter code). To undo: one line in `setAct`.

**NOT DONE**

- A named elite's cards: the second hand's (D2, told by the lead). A fight's body: J's.
- A Burrower under ground and a Flier aloft are poses (`Enemy.pose`), not stages of a card: no act there
  beyond the card's own tell, strike and recover.
- `eliteWithdrawn.pos`: in the rev after this one; J names the fifth field in the same list (J's mail of
  5:23 AM: until J's rev lies with it, tests/sim/boss/elites-t0.test.ts l.135 and l.183 are red on mine).
- The rest of my CONTRACT 3 row: attackBeat, enemyBeat, hazardEnded, form 'child', facing, tellAt,
  Hazard.mark, box, landRuleMet. D2's tether finding (a tethered Sun-Priestess carried past its tether by
  my separation): my pick, an optional `Hand.settle?` after separation, not built.

## Dec 3, 2026, 5:15 AM MT. ENEMIES 2: the stand-ins are out, on DV16 (holds main 4d7e88cd)

MEASURED on this rev's tree (094b59bd; this rev adds this report alone): `npm test` (the plan-values
check, tsc --noEmit, vitest run) exit 0: 349 test files passed, 0 failed; 4,772 tests passed, 0 failed, 92 skipped, 11 todo; `npm run build` exit 0, 703 files, 18,550,147 bytes.

**What it holds**

- Merge: main 4d7e88cd (T26: CONTRACT 3, DV16 and the rest of the batch). src/data/MANIFEST.json is not
  moved by me.
- The stand-ins are out. `reads.ts` reads a measure by its name from the data alone: the view enemyAttacks,
  then the view behaviourAttacks (DV16: 24 cards, 86 names, 267 numbers). A name neither view holds throws.
  Gone: the table `STAND` and every hand's `standIns({...})` block (202 lines of measures by place or by the
  plan's words), `standInTable`, `STANDS_OVER`, the attack-card time fallback (`TIMES`, `timeOf` of reads.ts),
  `at`, `like`, `words`, `LOW`. The Fan Shot's and the Acid Glob's strike is the view's 0.14 s (the data
  agent's DV17 sets the attack cards' own to 0.14 too; no hand reads a time off an attack card any more).
  `classOf` is the data's strikeClass (a view's, then the attack card's) and throws for a card with none.
- ONE read by the plan's words is left in reads.ts, a class and no number: `classesOf` where the attack card
  names one class (the Toad's pool, "deals Graze once", ENEMIES-behaviours.md l.268: the data names the
  glob's Hit alone). Two more of the same kind stand in their hands, as before: the Splitter's child class
  ("Children are ...", splitter.ts) and the roster's count word (summoner.ts, splitter.ts).
- Three settings of DV16, by name: `burrower_soil_travel_s` (the first travel ends at it; the second's is
  the card's `secondTravel_s`, as before); `summoner_retreat_inside_L` (inside it the Summoner walks directly
  away; between it and the band it walks out to the band, a PICK on "preferring `RitualBand`", l.362);
  `flier_orbit_L`: the orbit is BUILT. While it plays no card the Flier is its hand's to move: a stride of
  its Run a tick, as much of it straight to the ring of that distance as the ring is away, the rest along
  the ring by the body's side (l.436). The module's pursuit no longer takes a Flier.
- A rally's raise on the cards a hand plays (commit 1076f827): `strikeClass` of hand.ts is the one rule
  (BALANCE.md l.194: the next Graze strike of a linked body takes `rally_strike_class`, once); the module's
  own cards ask it, and so do the Plunderer's Back Kick, the Splitter's Shell Snap and the disk of the
  Ring-Weaver's Fairy-ring Raise (spent where the hazard is laid, as for the module's own).
- CONTRACT 3, the enemies' row of "What each owner fills" (README l.447 to l.459), first cut: E1 `SpawnRequest.heading` (the director writes a stampede's and a sweep's
  heading into the request; the enemies' spawn makes the body a lane body facing that way; the two stand-ins
  by the spawn tick's velocity are out, in the director and in the enemies); E2 `SpawnRequest.parent` and
  `Enemy.parent` (a child's request names the body it broke from or was raised by; `ai.parent` stays for
  the hands); H9 `Hazard.prev` on the Skirmisher's and the Toad's travelling shots; H10 `Hazard.gapDir` and
  `gapL` on the ring event's mark (the same pair stays in `own`). E3 `Enemy.pose`, written once a tick after
  every body has thought: 'under' while a Burrower is under the soil; 'air' for a body that flies, but for a
  Flier from the tick its feet touch to its recovery's end (l.443, l.444); absent for the ground. E5
  `Enemy.rallyUntil` on every body a rally links (Host.link, so the Banner's and the Captain's), taken off
  when the link snaps. E7 (c) `holdAttackUntil`: no body starts a tell before it (Host.mayStart for every
  hand and the second hand, and the module's own cards); a card under way goes on. E7 (b) `takenMult` in
  enemies.damage, before the guard's share.

**Tests** (new or changed): `hands.test.ts` (every one of the view's numbers is what `num` gives, by the
data's own typed reader; a name the data does not hold throws; class and marks from the data's card);
`flier.test.ts` (the orbit from inside, on and outside the ring, both sides: a Run stride a tick, never
farther from the ring but by its bend, the turn by the side, facing the rider); `summoner.test.ts` (the
retreat); `rally-class.test.ts` (new: the rule, the Splitter, the Plunderer); `solids.test.ts`,
`crow.test.ts`, `sweep.test.ts` (the heading of the request in place of the velocity); `wiring.test.ts`
(`parent`); `skirmisher.test.ts` (`prev`); `stampede-ring.test.ts` (`gapDir`, `gapL`); `contract3.test.ts`
(new: the hold on a hand's body and on a body of the module's own cards, the share in damage, the rally's
end on the body, the three poses).

**PICKS**: 69 PICK lines in 16 files of src/sim/enemies and src/sim/director, the elites' folder not counted (one fell: "retreat at Walk inside 2.40 L", the data names it; one new in
summoner.ts: the ground between the retreat's distance and the band).

**NOT DONE**

- CONTRACT 3, E13 `eliteWithdrawn.pos`: built, MEASURED red in the boss owner's test and taken out again
  (tests/sim/boss/elites-t0.test.ts l.135 holds the event to its four fields by toEqual; the whole test of
  76c40c8b: 1 file failed, 2 tests failed, both there, 4,770 passed). It is one line of the director once
  that test lets a fifth field through.
- D2's finding (ELITES 2): the crowd's separation carries a tethered Sun-Priestess past her `tether_L` when a
  regular walks into her. Not mended; my pick for the next rev is an optional `Hand.settle`, called after
  the separation.
- CONTRACT 3, the rest of my row: the events `attackBeat`, `enemyBeat`, `hazardEnded` (the module sends
  no beat event of its own today, so nothing is replaced yet); the form `child` (a child is still 'regular',
  or 'helper' under a helper: the field's clearing, the director's counts, the gold carrier, the rally's
  targets and the weapons' small-body test all read 'regular', so the move is not one line); `Enemy.facing`
  and `Enemy.act`; `eliteArrived.veteran` (no setting names the veteran's level, ENEMIES-elites.md l.24);
  `landRuleMet` (the land twists are not built); H6 `tellAt`, H7 `Hazard.mark`, H8 `Hazard.card`, the shape
  'box' for the Clamp box and the strips (they stay capsules); an enemy's shot ending at the first 'wall'
  (l.246). A pose of a named elite that flies is 'air' on every tick (the second hand's landing is not asked).
- The Flier's "cannot leave the playable world or cross an arena wall" beyond the locked ring's wall.
- The ring event's gap is still read by the enemies from the director's own bag (`state.director.own.gap`);
  it could be read from the mark's `gapDir` and `gapL` now.
- As before: the card of two cuts by Tell's first word (bodies.ts PICK); "only familiar Swarmer pressure" of the
  event-only lesson; the Sapper's blast on boss-owned bodies; WarningBudget per card name; clip.ts B13; land
  twists; the Cantor's ray; the way out rule; Banner group seeking; tougher-tier health classes; the
  Plunderer's escape gates and its burst (the data names no `burstWithin_L`); pool extras.

## Dec 3, 2026, 3:43 AM MT. ENEMIES on DV15 (holds main fa0ae7a1, ELITES f2ebed5)

MEASURED on this rev's tree: on 022e0226 (this rev adds this report alone): `npm test` (the
plan-values check, tsc --noEmit, vitest run) exit 0: 266 files passed, 1 skipped; 3,494 tests passed, 0
failed, 43 skipped; `npm run build` exit 0, 702 files.

**What it holds**

- Merges: main d8ad8b5b (batch 1: DV15, the data set eaac330b), 83c5599a (addendum 009, kit alone) and
  fa0ae7a1 (T22 LANDED); origin/agent/elites 6a79cab (ELITES rev 5) and f2ebed5 (rev 6). No conflict. src/data/MANIFEST.json is not moved by me (main's
  DV15 moved it).
- `bodies.ts`: the reader's guess is out. A card's form is the data's (`attackCardForm('behaviours', ...)`):
  a cone or a lane, and a card of any other form throws ("a card with no named form throws": the data names
  a form for every card, so the throw is for a form the module's own code does not play). Its ground mark is
  `attackCardLaysMark` (for a regular or not), its class the attack card's `strikeClass`, its four times
  (tell, strike, recovery, cooldown) the attack card's. Still by place, for a card outside the view
  enemyAttacks (the Shield Shove, the Braced Shove): the range, the reach, the width, the angles (the PICK at
  the file's head, narrowed). `cardDef(card, role, regular)`.
- `reads.ts`, the hands' reader: the four times are read from the data's attack card where a hand holds no
  stand-in; 65 stand-ins of times fall (MEASURED by the edit's count; each was equal to the data's value,
  MEASURED by a one-off comparison before the edit). The class is the attack card's `strikeClass`
  (`strikeClasses` for the Deep Fuse); the marks are `marksOf(heading, regular)` by the plan's terms and
  `marked(heading, regular, term?)`; the Skirmisher asks for its Bolt line by the term.
- Stand-ins of a time that stay, each because the data's card names none (its `unclear`): Single Bolt
  strike_s; Rally tell_s and strike_s; Double Break tell_s; Turnback Ram tell_s and strike_s. And ONE that
  stands over the data (`STANDS_OVER`): the Fan Shot's strike_s. The data's card says 0.65 s, which is the
  shots' travel ("5.00 L maximum travel in 0.65 s"); the body's strike is "Source strike 0.14 s total"
  (ENEMIES-behaviours.md l.257). The same reading is in the Acid Glob's card (0.65 s, "over 0.65 s", l.268;
  no hand reads it). Told to the lead for the data.
- `m9.test.ts`: the plan's side is `attackCardLaysMark`, the stand-in is out. The line: `M9: enemies' hands:
  with a ground mark 17 (the plan's 17), without 13 (the plan's 13); 30 cards played (6 of them the module's
  own, in the real module), 0 not built; the plan's side is the data's attack cards
  (pipeline/GROUND-MARKS.tsv)` (MEASURED).
- `hands.test.ts`, 4 new tests: a stand-in of a time stands only where the data names none or in
  STANDS_OVER (where the two differ: the list falls when the data mends); a time with no stand-in is the
  data's; class and marks are the data's; the module's own six cards carry the data's form, mark, class and
  times, and a card of another form throws.

- The lead's order of 3:10 AM MT (a ride of LA1.6 threw at a Plunderer's spawn: `The card "Back Kick,
  Plunderer" holds no s measure 0 in its field When`): mended since 2bc7639 (a Plunderer's cards are its
  hand's). New `tests/sim/director/first-minute.test.ts` (83 tests): each of the 80 levels in the loop of the
  rules with the real director and the real enemies' module, to the tick the wave clock enters its next
  minute, no throw; and LA1.6 played on until a body of a hand is on the field, and as long again. MEASURED
  beside it: the first minute of every level holds bodies of the module's own three roles alone, so the
  hands' bodies in the director's run are held by the LA1.6 test and, body by body, by wiring.test.ts.
  MEASURED once by a throwaway (not in the suite: 75 to 134 s a level): LA1.6, LA3.9 and LA7.9 played for
  their whole length (36,000 ticks each) with a rider who stands, no throw; LA1.6 showed Swarmer, Plunderer,
  the Crow-Swarm's event, Pack Flanker, Heavy Shieldbearer and War Banner.
- `reads.ts` asks a card's named numbers of views.enemyAttacks, then of views.behaviourAttacks by its name
  (DV16, d79eb59 on agent/data-views, not on this tree): STATED by the data agent at 3:28 AM MT, its 267
  numbers equal my stand-in table; so every stand-in is shadowed from the tick DV16 is on main, with no
  change here. NOT MEASURED on a tree that holds DV16.
- Answered to the elites (3:07 and 3:34 AM MT), their picks: their hand keeps a named elite in its band and
  steps it away inside a ready card's least range; my pursuit is unchanged.

**Addendum 009 (the lead's two mails of 3:06 and 3:08 AM MT)**

- STATED from a search of my folders: one reader of solids, `src/sim/enemies/index.ts` l.247, through
  `solidsOf(state)` (a flying body reads none); the Host's `way` and `step` and the module's clip of bodies
  use that one. No file of mine reads `state.field.solids` bare. `spawnChild` asks `field.freePlace`. The
  director reads no solid. So a prop that `solidsOf` leaves out stops no body of mine, with no change here.

**PICKS**: none new; one falls (bodies.ts, `mark`). 69 lines in 16 files.

**NOT DONE**

- The other measures of the hands' cards (202 stand-ins by the count 267 less 65, the first STATED from my
  1:47 AM section) stand until DV16 is on main; then the tables are to be taken out of the files (they are
  shadowed, not gone), and my three settings read by their names (flier_orbit_L, burrower_soil_travel_s,
  summoner_retreat_inside_L).
- A card of two cuts is still known by its Tell's first word (bodies.ts l.166, a PICK); the attack card's
  mark count would say it, but a mark's count is not a cut's count by any line I found.
- The NOT DONE list of the 2:48 AM section stands, less its second line (the reader's guess).

## Dec 3, 2026, 2:48 AM MT. ENEMIES, the wiring rev (on main d3960359): the reader, the Host, the director's sweep, M9's mend

MEASURED on this rev's tree: `npm test` (the plan-values check, tsc --noEmit, vitest run) exit 0: 220 files,
2,845 passed, 0 failed, 35 skipped; `npm run build` exit 0. src/data/MANIFEST.json is not moved by this rev.

**What it holds**

- `src/sim/enemies/bodies.ts`, the reader. The gait is read from the classes' `speed` or, where a card has
  none, `gait` (the Rammer's fault, mended). The module's own roles are three (`OWN_ROLES`: Swarmer, Pack
  Flanker, Heavy Shieldbearer): a body of those holds its role's cards; a named elite's cards are read for
  his guard alone; every other body's cards are a hand's. No body of the roster throws at its spawn
  (MEASURED: wiring.test.ts spawns every roster body of every level in each form the data gives it and
  plays it; the 78 throws of the old reader are gone). `CardDef.kind` is 'cone' or 'lane' (the old rally
  kind is gone: the Captain is the elites' hand's); `CardDef.mark` says whether the card lays a ground mark.
- `src/sim/enemies/index.ts`, the module and the Host. One tick: hazards flip, every hand's `tick`, the bodies
  think (a hand's body through `thinkHand`, the module's own through `think`; a body gone mid-tick is
  skipped), then separate, holdGap, the solids. The Host the hands are handed: mayStart (grace over, on
  screen, elites under the land's WarningBudget), stride, raw, way and step (clipped at the solids, no slide),
  link and the optional `unlink(by, targets?)` (the elites' ask of 2:03 AM), spawnChild (cap, health, the
  Small Child, the parent's mark), hurt, perish, escape. A hand's body takes its guard pose from the hand;
  a death calls `hand.died`, then `hand.leave`; a withdrawn elite's cooldowns are handed back and run on from
  the end of its arrival grace (ENEMIES-elites.md l.19). A summon, a helper and a Small Child pay nothing
  (`isSummon`, `ai.small`). A body that perishes by a blast (the Sapper's, EB l.59) falls with no credit.
- `src/sim/director/index.ts`, the sweep. On a level whose body list holds a Crow Sweep body the stampede's
  turn forms a flock (`formSweep`): size and first edge drawn once on the stream 'spawn.event', the size under
  the event cap, the lane by `pickSweep`, each crow asked for with its heading; the first sweep of the body's
  first level opens the event-only lesson's beat; the book of sweeps is the director's own (`own.sweeps`).
  Where no flock may form the stampede of the waves stands as before.
- M9's mend of the regular Hook (the mapper's O29). A marked card lays its hazard at the tell; an unmarked
  one (EB l.81, l.130, l.168, "No ground mark for a regular") lays it live at the strike's first tick.
  `tests/sim/enemies/m9.test.ts` now plays the module's own six cards in the real module beside the hands'
  24; its console line: `M9: enemies' hands: with a ground mark 17 (the plan's 17), without 13 (the plan's
  13); 30 cards played (6 of them the module's own, in the real module), 0 not built; ...` (MEASURED).
- The mapper's O28 (the nine hands wired into the module; a summon's no XP and no loot): in this rev.
- Tests new or changed: `tests/sim/enemies/wiring.test.ts` (new, 11 tests), `m9.test.ts` (31),
  `tests/sim/director/sweep.test.ts` (11, 3 new: the stampede's turn in the director's own run),
  `cards.test.ts`, `bodies.test.ts`, `events.test.ts` (adapted to the reader and to the return's cooldowns).
- Two small mends on the way: `crow.ts` writes `e.contact = false` on every think (not only the first); a
  hand's body in its strike does not touch (the module's rule, kept for the hands).

**PICKS new in this rev (6; 70 lines in 16 files in all)**

- `bodies.ts` l.80: `CardDef.mark` is read from the card's Tell ("No ground mark") until
  pipeline/GROUND-MARKS.tsv is in src/data (DV15).
- `index.ts` l.658: the WarningBudget counts every elite attack in progress for a hand's start (BALANCE.md
  l.331).
- `index.ts` l.687: a child is held to the event cap while an event body lives, else to the ordinary cap (EB
  l.340, l.367).
- `index.ts` l.703: a child's health takes its parent's step of the minute (EB l.343, l.367).
- `index.ts` l.747: a body felled by a blast drops with no credit and counts no kill (EB l.59, l.283).
- `director/index.ts` l.481: an event is "in play" while its warning runs or a body of it lives (EB l.114).

**NOT DONE**

- The rally's Graze raise on a hand-played body (`Host.raw` is handed no body).
- The reader's guess by count of times stays for the module's own three roles' cards until DATA2 and DV15 are
  on main; m9 and `mark` switch to the data's view then.
- "Only familiar Swarmer pressure" of the event-only lesson (EB l.648): the beat alone is reserved.
- A Sapper's blast on boss-owned bodies. The WarningBudget of the old code's elite forms is counted by card
  name.
- clip.ts B13; `box`, 'wall' and `Hazard.mark` wait for CONTRACT 3.
- The earlier NOT BUILT list stands: land twists, the Cantor's ray, walls stopping shots, the way-out rule,
  the Flier's orbit, the Burrower's travel cap, the Banner's group seeking, tougher-tier health classes, the
  Plunderer's escape gates, the pool's extras; the giant moves are J's.

## Dec 3, 2026, 2:01 AM MT. WAVE 0, D1 rev 2: the Toad's card, M9 against the data's list, elites rev 3

Supersedes the two lines of the 1:47 AM section that say otherwise (Acid Glob NOT BUILT; M9 20 with, 3 without).

- **Acid Glob and Puddle, LA3 Venom Toad** (EB l.263 to l.272) is BUILT in `skirmisher.ts`; test file
  `tests/sim/enemies/toad.test.ts` (10 tests; 18 hand-made faults of the new code each fail a test, MEASURED).
  The Toad plays the Bolt's band, aim, cooldown and cap (and the Fan as an elite). At its tell it reserves a
  place under `LandRule.LingeringBileCap` (in the data; my 1:47 note that it is not was wrong): a neutral
  hazard of no size (`own.effect 'none'`, `own.hand 'skirmisher.reserve'`) that follows its glob's tip. When
  the glob stops (rider impact or maximum range) the ring is laid as a hazard of its own (`own.hand
  'skirmisher.pool'`, `own.deposit 'Lingering Bile'`, `own.stays true`): tell `poolTell_s`, circle
  `poolDiameter_L` across, live `poolLive_s`, the card's second class once. Cap full: a plain glob, no pool.
  The Toad falls in its tell: nothing is left; after the release: glob and pool stay (l.268). The pool holds
  the Toad's place of the Skirmisher cap through its last live tick. Elite: three lines, three globs, the
  centre glob's pool alone (l.270). Three new stand-ins (poolTell_s, poolDiameter_L, poolLive_s): 267 in all.
- PICKS added (skirmisher.ts, 3): the reservation is a hazard of no size, the warning place is the module's
  budget and not held here (l.266, l.268); a Toad starts no tell while its own pool is in play (l.268); a
  centre glob that stops with its group (a side glob landed) lays its pool where it was (l.270).
- NOT BUILT of the pool (named in the head of skirmisher.ts): the way-out recheck at the lock (l.266, l.39);
  the clip at solid terrain and the stop at a wall (l.266, l.267: CONTRACT 3's SolidClass 'wall'); "A boss
  boundary cancels both" (l.268); "A regular reveal teaches one pool" (l.272); the land rule's other two
  carriers (l.550: Marsh Leech, Bloat Corpse), whose deposits count under the same cap by `own.deposit`.
- **M9** (`tests/sim/enemies/m9.test.ts`): 24 cards played, 0 not built. A ground mark is a hazard first seen
  in its tell that carries no `own.effect 'none'`; the neutral cues (birth circles, a rally's outline, a dead
  fuse's spark, the pool's reservation) are no mark. The console line: `M9: enemies' hands: with a ground
  mark 14 (the plan's 14), without 10 (the plan's 10); 24 cards played, 0 not built; ...`. The plan's side
  is `attackCardLaysMark('behaviours', heading, form === 'regular')` of src/data/index as soon as this tree
  holds it (DV15, 8eb5b56 on agent/data-views; the test looks for the export by name) and a stand-in by the
  plan's mark terms until then. MEASURED by a one-off read of origin/agent/data-views
  pipeline/GROUND-MARKS.tsv: for my 24 plays the list reads 14 with, 10 without, the same cards as the hands
  lay (with: Fan Shot, Acid Glob (the regular keeps its Landing ring), Lit Fuse, Deep Fuse, Ram, Turnback
  Ram, Elite Shell Snap, the two Fairy-ring Raises, Dive, Echo Dive, Erupt, Double Break, Crow Sweep; without:
  Single Bolt, Shell Snap, Back Kick as regulars; Dead Fuse, Split, Backlog Brood, Raise, Rank Raise, Rally,
  Marching Rally). The other 17 behaviour cards of the list are the module's own six (Hook and the rest, the
  old code: M9's mend of the regular Hook's tell hazard waits for T21), the four giant moves (J's) and the
  seven land twists (not built). The 32 elites' cards are held by the elites' own tests.
- The second hand: origin/agent/elites merged at 48f87e5 (its e72a138, rev 3, with main c3d63e1).
- Asked of the data (1:47 and 1:59 AM): a view of their own for the hands' cards (not views.enemyAttacks: the
  old reader of bodies.ts l.85 to l.93 takes every card of that view as one of its six); the 267 names; the
  settings burrower_soil_travel_s, flier_orbit_L, the Summoner's retreat distance.

## Dec 3, 2026, 1:47 AM MT. WAVE 0, D1: a hand a behaviour, the event, the hands' list, M9's test

Head of agent/enemies at this note: the commit that holds it (see `git log`). New files only (T21 has not
landed): nothing of src/sim/enemies/index.ts or bodies.ts is touched, so on this branch the module still
plays the old reader; the hands are driven by their tests through `tests/sim/enemies/handbed.ts`.

### What stands (each MEASURED by its own test file, all green together)

- The frame: `src/sim/enemies/frame.ts` (Hand, Host, CardKeys), `hand.ts` (what the hands share; `linked()`),
  `reads.ts` (a card's measures by name: the data's where the view names the card, a stand-in read off the
  plan's card otherwise; `standInTable()` lists all 264 stand-ins).
- Ten hands, a file and a test each: skirmisher, sapper, charger, crow (the event) with
  `src/sim/director/sweep.ts` (the event's cap by the wave block), plunderer, splitter, summoner, banner,
  flier, burrower. `hands.ts`: the list in order, `handOf(e)`; `tests/sim/enemies/hands.test.ts` holds every
  roster body in every form against it (one hand at most; the 16 bodies of two behaviours are the second
  hand's as named elites, and nobody's otherwise).
- The second hand: origin/agent/elites merged at 40c91c7 (its 97704ab: 16 named elites, 32 cards, in
  `src/sim/enemies/elites/`, its report `work/reports/elites_builder.md`).
- M9: `tests/sim/enemies/m9.test.ts`, titles `M9:`, one line `M9: ...` on the console: 23 cards played once
  each with all hands in one bed: 20 lay a mark in their tell before anything can hurt, 3 lay none (Single
  Bolt, Shell Snap, Back Kick as regulars). THE PLAN'S SIDE IS A STAND-IN ("No ground mark" at the head of
  the Tell, for a regular) until pipeline/GROUND-MARKS.tsv; the bosses' cards are J's.

### The cards with their forms (23 played; the numbers in brackets are what the stand-in reads off the card today)

| Card | Hand | form | class | Mark laid today | The names the hand reads [value] |
|---|---|---|---|---|---|
| Single Bolt, Skirmisher | skirmisher | shot | Hit | none (regular) | rangeFrom_L [2.5], range_L [4.8], cooldown_s [3.1], tell_s [0.75], strike_s [0.14], shotReach_L [5], shotTravel_s [0.65], shotDiameter_L [0.22], recovery_s [0.54], tougher_cooldown_s [2.75], capInLessons [1], cap [2], capLater [3], capLaterFromLand [6] |
| Fan Shot, elite Skirmisher | skirmisher | shot | Hit | 3 Bolt lines | rangeFrom_L [2.5], range_L [4.8], cooldown_s [3.1], tell_s [0.92], raySpread_deg [18], rays [3], strike_s [0.14], shotReach_L [5], shotTravel_s [0.65], shotDiameter_L [0.22], recovery_s [0.54] |
| Lit Fuse, Sapper | sapper | fuse | Heavy | Landing ring | range_L [1.35], tell_s [1.05], strike_s [0.12], radius_L [1.35], tougher_radius_L [1.5], cap [1], capLater [2], capLaterFromLand [6] |
| Deep Fuse, elite Sapper | sapper | fuse | Heavy | ring + core | range_L [1.35], tell_s [1.25], radius_L [1.8], coreRadius_L [0.75], strike_s [0.12] |
| Dead Fuse, Sapper killed by the player or... | sapper | deadFuse | Heavy | neutral spark | chainDelay_s [0.1], strike_s [0.1], radius_L [1.35], tougher_radius_L [1.5], eliteRadius_L [1.8] |
| Ram, Telegraphed Charger | charger | lane | Heavy | Charge lane | rangeFrom_L [1.1], range_L [3], cooldown_s [3.8], tell_s [0.9], strike_s [0.55], laneLength_L [3.2], laneWidth_L [0.75], frontDepth_L [0.75], recovery_s [0.72], tougher_laneLength_L [3.55], tougher_strike_s [0.61], cap [1], capLater [2], capThroughLand [5] |
| Turnback Ram, elite Telegraphed Charger | charger | lane | Heavy | lane, then the return lane | rangeFrom_L [1.1], range_L [3], cooldown_s [3.8], tell_s [1], returnTell_s [0.9], laneLength_L [3.5], strike_s [0.6], returnLength_L [2.4], returnStrike_s [0.42], laneWidth_L [0.95], frontDepth_L [0.95], recovery_s [0.72] |
| Shell Snap, Splitter | splitter | box | Graze | none (regular) | range_L [0.75], cooldown_s [2.75], tell_s [0.75], strike_s [0.12], boxLength_L [0.8], boxWidth_L [0.62], recovery_s [0.45], tougher_cooldown_s [2.45], cap [1], capLater [2], capLaterFromLand [6] |
| Elite Shell Snap, elite Splitter | splitter | box | Hit | Clamp box | range_L [0.95], cooldown_s [2.75], tell_s [0.9], strike_s [0.12], boxLength_L [1], boxWidth_L [0.8], recovery_s [0.45] |
| Split, Splitter on death | splitter | split | Graze | neutral birth circles | childOffset_L [0.85], tell_s [0.6], rise_s [0.2], childGrace_s [0.5], broodCap [2] |
| Backlog Brood, elite Splitter on death | splitter | split | - | neutral birth circles, twice | secondGap_s [0.55], secondTell_s [0.75], secondChildren [1] |
| Raise, Summoner | summoner | raise | - | neutral spawn circles | rangeFrom_L [3.2], range_L [5], cooldown_s [6], tougher_cooldown_s [5.4], sideSpot_L [0.9], sideSpotAhead_L [0.45], thirdSpotAhead_L [0.7], spotFromRider_L [1.5], fileSpot1_L [0.55], fileSpot2_L [1.1], fileSpot3_L [1.65], circleRadius_L [0.35], tell_s [1], strike_s [0.18], childGrace_s [0.6], recovery_s [0.52], cap [1], capLater [2], capLaterFromLand [7] |
| Rank Raise, elite Summoner | summoner | raise | - | neutral spawn circles | sideSpot_L [0.9], sideSpotAhead_L [0.45], fileSpot1_L [0.55], fileSpot2_L [1.1], fileSpot3_L [1.65], circleRadius_L [0.35], rangeFrom_L [3.2], range_L [5], cooldown_s [6], thirdSpotAhead_L [0.7], spotFromRider_L [1.5], count [3], liveAdds [6], tell_s [1.2], strike_s [0.18], childGrace_s [0.6], recovery_s [0.52] |
| Fairy-ring Raise, LA7 Ring-Weaver | summoner | raiseRing | Graze | Landing ring + circles | sideSpot_L [0.9], sideSpotAhead_L [0.45], fileSpot1_L [0.55], fileSpot2_L [1.1], fileSpot3_L [1.65], circleRadius_L [0.35], rangeFrom_L [3.2], range_L [5], cooldown_s [6], tougher_cooldown_s [5.4], liveAdds [4], diskRadius_L [1.2], diskAhead_L [0.65], spotFromRider_L [1.5], count [2], thirdSpotAhead_L [0.7], tell_s [1.15], strike_s [0.18], childGrace_s [0.6], recovery_s [0.52] |
| Fairy-ring Rank Raise, LA7 elite Summoner | summoner | raiseRing | Graze | Landing ring + circles | sideSpot_L [0.9], sideSpotAhead_L [0.45], fileSpot1_L [0.55], fileSpot2_L [1.1], fileSpot3_L [1.65], circleRadius_L [0.35], rangeFrom_L [3.2], range_L [5], cooldown_s [6], liveAdds [6], diskAhead_L [0.65], spotFromRider_L [1.5], count [3], thirdSpotAhead_L [0.7], tell_s [1.2], diskRadius_L [1.4], strike_s [0.18], childGrace_s [0.6], recovery_s [0.52] |
| Rally, War Banner | banner | rally | Graze | neutral outline | range_L [2.4], cooldown_s [5], targets [4], tougher_targets [5], tell_s [0.7], strike_s [0.18], linkDuration_s [3], recovery_s [0.55], cap [1], capLater [2], capLaterFromLand [7] |
| Marching Rally, elite War Banner | banner | rally | Graze | neutral outline | range_L [3], cooldown_s [5], targets [6], tell_s [0.92], strike_s [0.18], linkDuration_s [4], refreshAfter_s [1.5], recovery_s [0.55] |
| Dive, Flier | flier | dive | Hit | Landing ring | rangeFrom_L [1.25], range_L [3.3], cooldown_s [3.35], lead_s [0.2], leadCap_L [0.6], tell_s [0.95], strike_s [0.28], descent_s [0.18], ringRadius_L [0.9], recovery_s [0.6], tougher_ringRadius_L [1.05], cap [1], capLater [2], capLaterFromLand [4] |
| Echo Dive, elite Flier | flier | dive | Hit | Landing ring, twice | rangeFrom_L [1.25], range_L [3.3], cooldown_s [3.35], lead_s [0.2], leadCap_L [0.6], tell_s [1.12], secondTell_s [1], strike_s [0.28], descent_s [0.18], ringRadius_L [1.15], secondRingRadius_L [0.9], recovery_s [0.6] |
| Erupt, Burrower | burrower | erupt | Hit | Fissure strip | digFrom_L [1.8], digTo_L [4], dig_s [0.24], digCooldown_s [4.3], range_L [3], seamBack_L [0.35], tell_s [0.95], strike_s [0.18], stripLength_L [1.9], stripWidth_L [0.65], recovery_s [0.68], tougher_stripLength_L [2.2], tougher_stripWidth_L [0.72], tougher_digCooldown_s [3.85], cap [1], capLater [2], capThroughLand [5], windupKeys [3] |
| Double Break, elite Burrower | burrower | erupt | Hit | Fissure strip, twice | digFrom_L [1.8], digTo_L [4], range_L [3], dig_s [0.24], seamBack_L [0.35], secondSite_L [0.65], secondTravel_s [0.45], digCooldown_s [4.3], tell_s [1.1], secondTell_s [0.9], turn_deg [90], strike_s [0.18], stripLength_L [2.4], stripWidth_L [0.8], secondStripLength_L [1.9], secondStripWidth_L [0.65], recovery_s [0.68], windupKeys [4] |
| Back Kick, Plunderer | plunderer | backCone | Graze | none (regular) | range_L [0.7], tell_s [0.7], strike_s [0.12], reach_L [0.75], cone_deg [60], recovery_s [0.42], tougher_burstRest_s [2.4] |
| Crow Sweep, Carrion Crow-Swarm event only | crow + director/sweep | sweep | Graze | Stampede lane | laneWidth_L [1.4], travelReach_L [8], travelTime_s [1.15], frontDepth_L [0.45], recovery_s [0.4], limitPerBlock [1] |
| Acid Glob and Puddle, LA3 Venom Toad | NOT BUILT (the Toad plays Single Bolt) | shotPool | Hit, pool Graze | none (regular) | the shot's; the pool's as asked at 12:40 AM |

Names not on any card, read by a stand-in off another card or absent: the Burrower's dig band, dig time and
dig cooldown (EB l.462) are read off Double Break's When (l.477); `burrower_soil_travel_s` (l.462, 1.20 s) is
on no card and in no setting: the hand reads `soilTravel_s` of Erupt when the data names it and travels with
no time cap until then. `flier_orbit_L` (l.436) is in no setting: the orbit is not built.

### PICKS (each marked PICK in the code with its plan line; EB = game-plan/ENEMIES-behaviours.md)

- skirmisher.ts: the Bolt lines of a tell are hazards that never go live (l.244); "early lessons" is the
  director's lessonUntil (l.242); a shot in flight goes with its shooter (l.246, l.257).
- sapper.ts: enemies in a blast are tested once, on the tick of the impact (l.285); the Dead Fuse's spark is
  a hazard that never hurts the rider (l.303); a blast's damage to enemies goes through the Host (BALANCE.md l.191).
- charger.ts: "non-crossing" lanes (l.205); the lane is the capsule in the rectangle; the hurtbox is the
  body's leading edge (l.207); the cooldown runs from the recovery's end (l.205, l.216).
- crow.ts: lane and band as capsules. director/sweep.ts: a wave block is one minute row (l.114, l.645); "crowded" (l.114).
- plunderer.ts: the camera edge (l.486); before it is first seen it runs at the rider (l.486); "behind" is the kick's own cone (l.490).
- splitter.ts: the order of the quarter turns (l.340); the second group's points lie midway (l.351); the
  cooldown from the recovery's end (l.317, l.329); at the brood cap the brood is none (l.340); the box as a capsule.
- summoner.ts: the ring's disk is live for one tick (l.389); the adds are born on the tell's end (l.367); the
  cooldown from the recovery's end (l.364, l.375); in its band it walks round the rider as a Skirmisher does,
  nearer it walks directly away (l.362).
- banner.ts: "air or underground units" are the behaviours Flier and Burrower (l.412); the cooldown from the recovery's end (l.412, l.423).
- flier.ts: the tell's drift is at the body's Run (l.441); the cooldown from the last recovery's end (l.440, l.449).
- burrower.ts: the strip as a capsule (l.466); a harmless emergence starts the cooldown for the regular too
  (l.462, l.477); the wind-up keys share the tell evenly, so the body turns targetable after the first key's
  share (l.468); the second site is the point `secondSite_L` from the first seam toward the rider (l.477).

### NOT BUILT (each named in the head of its file)

Acid Glob and Puddle (l.263); the seven land twists (l.537 to l.603) and the Cantor's cardinal ray; walls
that stop a shot or clip a blast, a lane, a strip (waits for CONTRACT 3's SolidClass 'wall'); the way-out
rule ("safe gap", "open route", "visible free line": l.39, BALANCE-feel.md l.326); the Charger's blind corner
(l.201); the tougher tier's health classes; the Plunderer's escape gates and the gold-runner event clock;
the Crow Sweep's "safe crossing"; the Summoner's "inner screen edge"; a summon's no XP and no loot (the
module reads `isSummon` at the wiring); the Banner's group seeking (l.410), its octagon skin and refresh
pulse; the Flier's orbit; the Burrower's 1.20 s travel cap and the strip's clip; the four giant moves (J's).

### The wiring, after T21 LANDED (files of main, untouched today)

1. index.ts: `think`, `spawn`, `kill`, `remove` call `handOf(e)`; a real Host (mayStart = grace, screen,
   WarningBudget; stride; raw; step and way by the solids; link, unlink writing `ai.rallyUntil`; spawnChild
   with the small form and `ai.parent`; hurt, perish, escape); a held body: shift `ai.until` and the `ai.hz`
   hazard, then `hand.hold`; a leaver: its links ended, then `hand.leave`; `own.stays` honoured.
2. bodies.ts: `classes.speed ?? classes.gait` (the lead's fault 1 of 1:30 AM: MEASURED not mended on this
   branch, 22 throws of 78); the reader skips a card a hand owns and throws on a card with no named form
   (after DATA2); the guess by the count of times (l.120 to l.124) goes.
3. The director calls `sweep.ts` in its events; the module copies `Enemy.act` from the frame's keys once a
   tick if E15 is in CONTRACT 3; Hazard.mark and effect 'none' replace NEUTRAL_CLASS and the never-live lines;
   `box` replaces the capsules; SolidClass 'wall' ends the enemies' shots (EB l.246).
4. The elites' notes for the wiring (its mail of 1:05 AM): its hand sets `ai.hz` -1 once a hazard is a
   loosed shot; `hold` expects the shift of `ai.until` and of the hz hazard first; a body that returns gets
   the same `ai.elite` bag back; its neutral marks are hazards with liveAt = endAt and raw 0.

### Throws today (the lead's point 3 of 1:30 AM; mailed to /root/riders_builder)

MEASURED on main f878077 and on this branch alike: bodyDef throws for 45 roster bodies as regulars and 33 as
elites: every Skirmisher (regular), Sapper, Telegraphed Charger and its mixes, Summoner and its mixes,
Plunderer, Burrower (regular), and the Crow-Swarm.

## Dec 3, 2026, 12:40 AM MT. WAVE 0: the forms asked of the data (DATA2), card by card

STATED from game-plan/ENEMIES-behaviours.md (EB) as read today; nothing of this list is built yet. Sent to
/root/pipeline_builder at 12:40 AM MT. The ask: on every card of the view `enemyAttacks` one word `form`, and
the card's measures by the names below. A value in brackets is the plan's, given so the data agent can check
his read against the line; the code never types it. `cls` = strikeClass. Every card also carries, where its
line names them: `cooldown_s`, `tell_s`, `strike_s`, `recovery_s`, `range_L`, `rangeFrom_L`, `cap`,
`capLater`, `capLaterFromLand` (the "at most N, M from LAk" of its When), `mark` (the mark's word for a
regular: `none` where the Tell says "No ground mark for a regular", else the mark's kind) and `eliteMark`.

| EB line | Card | form | Measures beyond the common ones |
|---|---|---|---|
| l.78 | Hook, Swarmer | cone | named today; add cap [2], capLater [3], capLaterFromLand [6], mark none, eliteMark cone, tougher_cooldown_s [1.85] |
| l.90 | Raking Pair, elite Swarmer | cone | named today; add mark cone |
| l.112 | Crow Sweep, Carrion Crow-Swarm event only | sweep | laneWidth_L [1.40], frontDepth_L [0.45], settings crow_sweep_travel_rate (L [8.00] per s [1.15]), crow_sweep_limit_per_block [1], ev_stampede_warn_s (there), recovery_s [0.40], cls Graze, mark stampede |
| l.127 | Cut-in, Pack Flanker | lane | named today; add frontDepth_L if the line gives one, cap, mark none |
| l.139 | Crossing Pair, elite Pack Flanker | lane | named today; add mark lane |
| l.165 | Shield Shove, Heavy Shieldbearer | cone | range_L, cooldown_s, tell_s [0.85], strike_s, reach_L, cone_deg, recovery_s, cls, cap [1], capLater [2], capLaterFromLand [6], mark none, eliteMark cone |
| l.177 | Braced Shove, elite Heavy Shieldbearer | cone | the same names |
| l.203 | Ram, Telegraphed Charger | lane | rangeFrom_L [1.10], range_L [3.00], cooldown_s [3.80], tell_s [0.90], strike_s [0.55], reach_L [3.20], laneWidth_L [0.75], frontDepth_L [0.75], recovery_s [0.72], cls Heavy, cap [1], capLater [2], capLaterFromLand [6], mark lane, tougher_reach_L [3.55], tougher_strike_s [0.61] |
| l.214 | Turnback Ram, elite Telegraphed Charger | lane | legs [2], tell_s [1.00], tell2_s [0.90], reach_L [3.50], strike_s [0.60], reach2_L [2.40], strike2_s [0.42], laneWidth_L [0.95], frontDepth_L [0.95], recovery_s [0.72], cooldown_s [3.80], cls Heavy |
| l.240 | Single Bolt, Skirmisher | shot | rangeFrom_L [2.50], range_L [4.80] (FireBand), cooldown_s [3.10], tell_s [0.75], strike_s [0.14], shotReach_L [5.00], shotTravel_s [0.65], shotDiameter_L [0.22], rays [1], recovery_s [0.54], cls Hit, cap [2], capLater [3], capLaterFromLand [6], capInLessons [1], mark none, eliteMark boltLine, tougher_cooldown_s [2.75] |
| l.252 | Fan Shot, elite Skirmisher | shot | as Single Bolt with tell_s [0.92], rays [3], raySpread_deg [18], oneHitForTheGroup |
| l.263 | Acid Glob and Puddle, LA3 Venom Toad | shotPool | the shot's names; poolTell_s [0.60], poolDiameter_L [1.00], poolLive_s [2.50], poolFade_s [0.30], poolClass Graze, cap by LandRule.LingeringBileCap |
| l.278 | Lit Fuse, Sapper | fuse | range_L [1.35], tell_s [1.05], strike_s [0.12], radius_L [1.35], recovery_s [0.35], cls Heavy, hurtsEnemies, oncePerLife, cap [1], capLater [2], capLaterFromLand [6], mark ring, tougher_radius_L [1.50] |
| l.289 | Deep Fuse, elite Sapper | fuse | range_L [1.35], tell_s [1.25], strike_s [0.12], radius_L [1.80], coreRadius_L [0.75], coreClass Heavy, cls Hit, recovery_s [0.35] |
| l.300 | Dead Fuse, Sapper killed ... | deadFuse | strike_s [0.10], radius_L [1.35], chainDelay_s [0.10], recovery_s [0.35], cls Heavy, enemiesOnly, tougher_radius_L [1.50], elite_radius_L [1.80], mark none |
| l.315 | Shell Snap, Splitter | box | range_L [0.75], cooldown_s [2.75], tell_s [0.75], strike_s [0.12], boxLength_L [0.80], boxWidth_L [0.62], recovery_s [0.45], cls Graze, cap [1], capLater [2], capLaterFromLand [6], mark none, eliteMark clamp, tougher_cooldown_s [2.45] |
| l.327 | Elite Shell Snap, elite Splitter | box | range_L [0.95], cooldown_s [2.75], tell_s [0.90], strike_s [0.12], boxLength_L [1.00], boxWidth_L [0.80], recovery_s [0.45], cls Hit |
| l.338 | Split, Splitter on death | split | setting split_child_offset_L [0.85], tell_s [0.60], strike_s [0.20], recovery_s [0.26], childGrace_s [0.50] (ChildGrace), activeBroods [2]; the count is the view splitterChildren (there) |
| l.349 | Backlog Brood, elite Splitter on death | split | the same; secondCueDelay_s [0.55], tell2_s [0.75], secondChildren [1] |
| l.364 | Raise, Summoner | raise | rangeFrom_L [3.20], range_L [5.00] (RitualBand), cooldown_s [6.00], tell_s [1.00], strike_s [0.18], recovery_s [0.52], spotRadius_L [0.35], sideOffset_L [0.90], forwardOffset_L [0.45], thirdForward_L [0.70], spotFromRider_L [1.50], fileSpacing_L [0.55], childGrace_s [0.60], cap [1], capLater [2], capLaterFromLand [7], tougher_cooldown_s [5.40]; LiveAdds = setting summoner_live_adds (there); the count = view summonerRaiseCount (there); the role's retreatInside_L [2.40] |
| l.375 | Rank Raise, elite Summoner | raise | tell_s [1.20], children [3], liveAdds [6], the rest as Raise |
| l.386 | Fairy-ring Raise, LA7 Ring-Weaver | raiseRing | Raise's names; tell_s [1.15], ringRadius_L [1.20], ringAhead_L [0.65], strike_s [0.18], cls Graze, mark ring |
| l.397 | Fairy-ring Rank Raise, LA7 elite Summoner | raiseRing | tell_s [1.20], ringRadius_L [1.40], ringAhead_L [0.65], children [3], liveAdds [6] |
| l.412 | Rally, War Banner | rally | radius_L [2.40], cooldown_s [5.00], tell_s [0.70], strike_s [0.18], recovery_s [0.55], targets (rally_targets [4]), duration_s (rally_duration_s [3.00]), tougher_targets [5], cap [1], capLater [2], capLaterFromLand [7]; the role's groupWithin_L [3.50], riderCircle_L [1.25], mark none |
| l.423 | Marching Rally, elite War Banner | rally | radius_L [3.00], tell_s [0.92], targets [6], duration_s [4.00], refreshAt_s [1.50], cooldown_s [5.00], strike_s [0.18], recovery_s [0.55] |
| l.438 | Dive, Flier | dive | rangeFrom_L [1.25], range_L [3.30], cooldown_s [3.35], tell_s [0.95], strike_s [0.28], harmless_s [0.18], radius_L [0.90], recovery_s [0.60], cls Hit, cap [1], capLater [2], capLaterFromLand [4], mark ring, tougher_radius_L [1.05]; settings dive_lead_s [0.20], dive_lead_cap_L [0.60], flier_orbit_L [3.00] |
| l.449 | Echo Dive, elite Flier | dive | legs [2], tell_s [1.12], tell2_s [1.00], radius_L [1.15], radius2_L [0.90], the rest as Dive |
| l.464 | Erupt, Burrower | erupt | emergeRange_L [3.00], stripBehind_L [0.35], tell_s [0.95], strike_s [0.18], boxLength_L [1.90], boxWidth_L [0.65], recovery_s [0.68], cls Hit, cap [1], capLater [2], capLaterFromLand [6], mark fissure, tougher_boxLength_L [2.20], tougher_boxWidth_L [0.72]; the role's digFrom_L [1.80], digTo_L [4.00], dig_s [0.24], settings burrower_dig_cooldown_s [4.30] (tougher [3.85]), burrower_soil_travel_s [1.20] |
| l.475 | Double Break, elite Burrower | erupt | legs [2], tell_s [1.10], tell2_s [0.90], boxLength_L [2.40], boxWidth_L [0.80], boxLength2_L [1.90], boxWidth2_L [0.65], secondSiteWithin_L [0.65], secondTravel_s [0.45], secondTurn_deg [90] |
| l.490 | Back Kick, Plunderer | backCone | range_L [0.70], tell_s [0.70], strike_s [0.12], reach_L [0.75], cone_deg [60], recovery_s [0.42], cls Graze, oncePerLife, mark none; the role's burstWithin_L [1.20], settings plunderer_burst_s [0.70], plunderer_burst_rest_s [2.80] (tougher [2.40]), gold_runner_escape_s (there) |
| l.537 | Briar Snags, LA2 ... | patchSlow | tell_s [0.60], diameter_L [0.90], live_s [2.00], fade_s [0.30], BriarSpeedShare [0.85]; cap LandRule.BriarSnagsCap (there) |
| l.548 | Lingering Bile, LA3 ... | patchHurt | tell_s [0.60], diameter_L [1.00], live_s [2.50], fade_s [0.30], cls Graze |
| l.559 | Sand Ridges, LA4 ... | ridge | tell_s [0.70], ridgeLength_L [1.50], ridgeThick_L [0.45], live_s [2.00], fade_s [0.30], aheadOfFeet_L [0.05], aheadOfTip_L [0.10] |
| l.570 | Shatter Shards, LA5 ... | shards | tell_s [0.75], rays [3], raySpread_deg [35], shotDiameter_L [0.18], shotReach_L [2.30], shotTravel_s [0.50], fade_s [0.30], cls Graze |
| l.581 | Cinder Fall, LA6 ... | deathPulse | tell_s [0.85], radius_L [0.70], strike_s [0.12], recovery_s [0.35], cls Graze |
| l.592 | Fae Glamour, LA7 ... | copy | GlamourOffset [0.75], GlamourClearance [0.10], GlamourAppear [0.25], GlamourStep [0.22], GlamourDissolve [0.20] |
| l.603 | Geometric Formation, LA8 ... | grid | fileBodies [3], fileSpacing_L [0.80], releaseWithin_L [2.00], cantorSide_L [0.45], lancerSide_L [0.60] |

Also asked: LandRule.SiteRest [1.50] (EB l.523) and StartGap, EscapeGap as settings if they are not; the four
inherited giant moves (EB l.101, l.150, l.188, l.225) are J's to ask.
